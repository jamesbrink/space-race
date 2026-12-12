import * as THREE from 'three';

/**
 * Eye-relative drawing: a floating origin.
 *
 * The GPU works in 32-bit floats, which step in 1 mm at 10 km, 3 cm at 500 km and half a metre at
 * the Earth's radius. A matrix uploaded with such a translation in it (three's `modelMatrix`, and
 * through it a shadow's lookup, a reflection's direction, any shader that wants a world position)
 * lands on a different step each frame as things move: shadows crawl and surfaces shimmer. The
 * view itself is safe (three multiplies the view and model matrices in JavaScript, in doubles),
 * but nothing else is.
 *
 * So nothing is drawn where it is. Positions live in doubles in JavaScript, in the scene's own
 * frame, which is fixed to the Earth (today a site's frame, metres; one day the Earth-centred
 * one): `position`, `matrixWorld`, a ray's hit, a box, all of it, at every moment the page's code
 * can see. Only for the draw is the whole scene moved by minus the eye, so that every matrix the
 * GPU is given is relative to the eye, where floats are fine, and then put back. The scene is not
 * turned, only moved: its axes are the Earth's, so a thing standing on the ground has the same
 * matrix every frame.
 *
 * What the draw needs besides is put right here as well: the cutaway's planes (they are in the
 * scene's frame), each shadow's lookup matrix, which three only makes when it draws the shadow
 * map, and a hemisphere light, whose position three reads as a direction from the origin. A shader that wants a position in the scene's frame adds `uOrigin` back (as surface.ts
 * does): the answer is as coarse as it always was, which is fine for grain and noise.
 *
 * Code that runs during the draw (onBeforeRender, a pass) and reads a world matrix gets an
 * eye-relative one: `absolute()` puts it back. Nothing else needs it.
 */

/**
 * The eye, in the scene's frame, for shaders: `uOrigin` in GLSL, declared in every material that
 * includes three's `common` chunk and given to all of them. Add it to `modelMatrix * position`,
 * or to `cameraPosition`, for a place in the scene's frame. It is a plain object, not a Vector3,
 * so that three's copying of each material's uniforms shares it rather than copying it.
 */
const EYE = { x: 0, y: 0, z: 0 };
export const uOrigin: THREE.IUniform<typeof EYE> = { value: EYE };
THREE.ShaderChunk.common = `${THREE.ShaderChunk.common}\nuniform vec3 uOrigin;`;
for (const lib of Object.values(THREE.ShaderLib)) lib.uniforms.uOrigin = uOrigin;
THREE.UniformsLib.fog = { ...THREE.UniformsLib.fog, uOrigin } as typeof THREE.UniformsLib.fog; // for a ShaderMaterial that takes the fog

let drawing = false;
const eye = new THREE.Vector3();
const shift = new THREE.Matrix4();

/**
 * Put a world matrix or point read during the draw (eye-relative) back into the scene's frame. At
 * any other time what is read is already there, and this leaves it alone. Returns its argument.
 */
export function absolute<T extends THREE.Matrix4 | THREE.Vector3>(m: T): T {
  if (!drawing) return m;
  if (m instanceof THREE.Matrix4) m.premultiply(shift.makeTranslation(eye));
  else m.add(eye);
  return m;
}

/** Light shadows as three keeps them: `matrix` takes a world position to the shadow map. */
type Shadowed = THREE.Light & { shadow: THREE.LightShadow };

export class Origin {
  /** Each shadow's lookup in the scene's frame, as of the last time its map was drawn. */
  private readonly shadows = new WeakMap<THREE.LightShadow, THREE.Matrix4>();
  /** Of the lights it was given, the ones lighting this draw. */
  private readonly lights: Shadowed[] = [];
  /** Of those, the ones whose maps this draw draws again. */
  private readonly fresh: Shadowed[] = [];
  private readonly skies: THREE.HemisphereLight[] = [];
  private readonly was: THREE.Vector3[] = [];
  private readonly m = new THREE.Matrix4();
  private readonly constants: number[] = [];
  /** Cached local transform snapshots + parent world generation per Object3D so unchanged subtrees skip compose() and multiplyMatrices(). */
  private readonly snapshots = new WeakMap<THREE.Object3D, Float64Array>();
  /** Monotonic generation counter per Object3D bumped whenever its matrixWorld is recomputed. */
  private readonly worldGen = new WeakMap<THREE.Object3D, number>();
  private gen = 0;
  /** Flat list of nodes whose matrixWorld translation was shifted for this draw, plus saved exact absolute xyz. */
  private readonly shifted: THREE.Object3D[] = [];
  private readonly skinned: THREE.SkinnedMesh[] = [];
  private savedXYZ = new Float64Array(4096 * 3);
  private readonly stackObj: THREE.Object3D[] = [];
  private readonly stackDirty: number[] = [];
  private readonly renderer: Pick<THREE.WebGLRenderer, 'shadowMap'>;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.Camera;
  private readonly planes: readonly THREE.Plane[];
  private readonly lit: THREE.Light[];

  /**
   * `camera` must have no parent: its position is the eye. `planes` are clipping planes in the scene's frame.
   * `lit` is every light in the scene that casts a shadow and every hemisphere light, handed over when they are
   * made (the scene is not searched for them each draw): one added later is given to `light`.
   */
  constructor(
    renderer: Pick<THREE.WebGLRenderer, 'shadowMap'>,
    scene: THREE.Scene,
    camera: THREE.Camera,
    planes: readonly THREE.Plane[],
    lit: THREE.Light[] = [],
  ) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.planes = planes;
    this.lit = lit;
  }

  /** A light added to the scene after this was made: one that casts a shadow, or a hemisphere light. */
  light(light: THREE.Light): void {
    if (!this.lit.includes(light)) this.lit.push(light);
  }

  /** Whether a light is lighting the scene now: in it, and shown all the way up. */
  private lighting(light: THREE.Object3D): boolean {
    let o: THREE.Object3D | null = light;
    for (; o && o !== this.scene; o = o.parent) if (!o.visible) return false;
    return o === this.scene;
  }

  /** Off: draw where things are, as three does by default (for comparing the two: they must look the same). */
  enabled = true;

  /**
   * Bring every Object3D under `scene` up to date in absolute scene coordinates, skipping compose() and
   * multiplyMatrices() for any node whose local transform and parent have not changed since the previous draw,
   * and collect all nodes whose world matrices will be shifted by `-eye`.
   */
  private syncAndCollect(scene: THREE.Scene): number {
    const snaps = this.snapshots;
    const gens = this.worldGen;
    const shifted = this.shifted;
    const skinned = this.skinned;
    skinned.length = 0;
    const stackObj = this.stackObj;
    const stackDirty = this.stackDirty;
    let count = 0;
    let top = 1;
    stackObj[0] = scene;
    stackDirty[0] = 0;
    while (top > 0) {
      top--;
      const o = stackObj[top]!;
      let dirty = stackDirty[top]! !== 0 || o.matrixWorldNeedsUpdate;
      const parent = o.parent;
      const pid = parent ? parent.id : -1;
      const pgen = parent ? (gens.get(parent) ?? 0) : 0;
      if (o.matrixAutoUpdate) {
        let s = snaps.get(o);
        const p = o.position;
        const q = o.quaternion;
        const sc = o.scale;
        if (
          s?.length !== 12 ||
          s[0] !== p.x ||
          s[1] !== p.y ||
          s[2] !== p.z ||
          s[3] !== q.x ||
          s[4] !== q.y ||
          s[5] !== q.z ||
          s[6] !== q.w ||
          s[7] !== sc.x ||
          s[8] !== sc.y ||
          s[9] !== sc.z ||
          s[10] !== pid ||
          s[11] !== pgen
        ) {
          o.updateMatrix();
          if (s?.length !== 12) {
            s = new Float64Array(12);
            snaps.set(o, s);
          }
          s[0] = p.x;
          s[1] = p.y;
          s[2] = p.z;
          s[3] = q.x;
          s[4] = q.y;
          s[5] = q.z;
          s[6] = q.w;
          s[7] = sc.x;
          s[8] = sc.y;
          s[9] = sc.z;
          s[10] = pid;
          s[11] = pgen;
          dirty = true;
        }
      } else {
        let s = snaps.get(o);
        const me = o.matrix.elements;
        let same = Boolean(s?.length === 18 && s[16] === pid && s[17] === pgen);
        if (same && s) {
          for (let i = 0; i < 16; i++) {
            if (s[i] !== me[i]) {
              same = false;
              break;
            }
          }
        }
        if (!same) {
          if (s?.length !== 18) {
            s = new Float64Array(18);
            snaps.set(o, s);
          }
          s.set(me, 0);
          s[16] = pid;
          s[17] = pgen;
          dirty = true;
        }
      }
      if (dirty) {
        if (o.matrixWorldAutoUpdate) {
          if (parent === null) o.matrixWorld.copy(o.matrix);
          else o.matrixWorld.multiplyMatrices(parent.matrixWorld, o.matrix);
        }
        o.matrixWorldNeedsUpdate = false;
        gens.set(o, ++this.gen);
      }
      if (o.matrixWorldAutoUpdate) {
        if (count * 3 + 3 > this.savedXYZ.length) {
          const grown = new Float64Array(this.savedXYZ.length * 2);
          grown.set(this.savedXYZ);
          this.savedXYZ = grown;
        }
        const e = o.matrixWorld.elements;
        const base = count * 3;
        this.savedXYZ[base] = e[12]!;
        this.savedXYZ[base + 1] = e[13]!;
        this.savedXYZ[base + 2] = e[14]!;
        shifted[count++] = o;
        if ((o as THREE.SkinnedMesh).isSkinnedMesh && (o as THREE.SkinnedMesh).bindMode === THREE.AttachedBindMode)
          skinned.push(o as THREE.SkinnedMesh);
      }
      const children = o.children;
      const dFlag = dirty ? 1 : 0;
      for (let i = children.length - 1; i >= 0; i--) {
        stackObj[top] = children[i]!;
        stackDirty[top] = dFlag;
        top++;
      }
    }
    return count;
  }

  /** Draw (`render` draws the scene through the camera, in as many passes as it likes) from the eye. */
  draw(render: () => void): void {
    if (!this.enabled) {
      Object.assign(EYE, { x: 0, y: 0, z: 0 });
      render();
      return;
    }
    const { scene, camera } = this;
    eye.copy(camera.position);
    Object.assign(EYE, { x: eye.x, y: eye.y, z: eye.z });
    this.lights.length = 0;
    this.skies.length = 0;
    for (const o of this.lit) {
      if (!this.lighting(o)) continue;
      if (o.castShadow && (o as Shadowed).shadow) this.lights.push(o as Shadowed);
      if ((o as THREE.HemisphereLight).isHemisphereLight) {
        (this.was[this.skies.length] ??= new THREE.Vector3()).copy(o.position);
        this.skies.push(o as THREE.HemisphereLight);
      }
    }
    // (a light may sit a redraw out: one whose own map is drawn only when it asks, shadows.ts)
    const redrawing = this.renderer.shadowMap.needsUpdate || this.renderer.shadowMap.autoUpdate;
    const redrawn = (light: Shadowed) => redrawing && (light.shadow.autoUpdate || light.shadow.needsUpdate);
    this.fresh.length = 0;
    for (const light of this.lights) if (redrawn(light)) this.fresh.push(light);
    // Bring dirty transforms up to date in absolute space once, then shift every matrixWorld translation by `-eye`
    // directly instead of forcing Three.js to recompute all 4x4 matrices twice per frame.
    const count = this.syncAndCollect(scene);
    const ex = eye.x;
    const ey = eye.y;
    const ez = eye.z;
    const shifted = this.shifted;
    const saved = this.savedXYZ;
    for (let i = 0; i < count; i++) {
      const e = shifted[i]!.matrixWorld.elements;
      e[12] = saved[i * 3]! - ex;
      e[13] = saved[i * 3 + 1]! - ey;
      e[14] = saved[i * 3 + 2]! - ez;
    }
    // Attached SkinnedMeshes compute bindMatrixInverse from their world matrix during updateMatrixWorld().
    for (const sm of this.skinned) sm.bindMatrixInverse.copy(sm.matrixWorld).invert();
    // Hemisphere lights encode direction in their position: keep their world direction invariant under `-eye`.
    for (const light of this.skies) {
      light.position.add(eye);
      const e = light.matrixWorld.elements;
      e[12] = e[12]! + ex;
      e[13] = e[13]! + ey;
      e[14] = e[14]! + ez;
    }
    camera.position.sub(eye);
    camera.updateMatrixWorld();
    this.planes.forEach((p, i) => {
      this.constants[i] = p.constant;
      p.constant += p.normal.dot(eye);
    });
    // a shadow map not drawn this frame was drawn from another eye: its lookup is moved to this one
    for (const light of this.lights) if (!this.fresh.includes(light)) this.lookup(light.shadow);
    const prevAuto = scene.matrixWorldAutoUpdate;
    scene.matrixWorldAutoUpdate = false;
    drawing = true;
    try {
      render();
    } finally {
      drawing = false;
      scene.matrixWorldAutoUpdate = prevAuto;
      for (let i = 0; i < count; i++) {
        const e = shifted[i]!.matrixWorld.elements;
        e[12] = saved[i * 3]!;
        e[13] = saved[i * 3 + 1]!;
        e[14] = saved[i * 3 + 2]!;
      }
      for (const sm of this.skinned) sm.bindMatrixInverse.copy(sm.matrixWorld).invert();
      shifted.length = 0;
      this.skinned.length = 0;
      this.stackObj.length = 0;
      camera.position.add(eye);
      camera.updateMatrixWorld();
      this.planes.forEach((p, i) => (p.constant = this.constants[i]!)); // as they were to the last bit, not shifted back
      this.skies.forEach((light, i) => light.position.copy(this.was[i]!));
      // a shadow map drawn just now: remember its lookup in the scene's frame
      for (const light of this.fresh) {
        const kept = this.shadows.get(light.shadow) ?? new THREE.Matrix4();
        this.shadows.set(light.shadow, kept.copy(light.shadow.matrix).multiply(this.m.makeTranslation(-ex, -ey, -ez)));
      }
    }
  }

  /** Point a shadow's lookup, kept in the scene's frame, at positions relative to the eye. */
  private lookup(shadow: THREE.LightShadow): void {
    const kept = this.shadows.get(shadow);
    if (kept) shadow.matrix.copy(kept).multiply(this.m.makeTranslation(eye.x, eye.y, eye.z));
  }
}
