import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Flight as FlightData, ModelDef } from '../types.ts';
import { lodUrl } from './lod.ts';

/** A staged model owns its scene graph, including the pose of every joint, even when another figure wears the same GLB. */
export function modelKey(model: ModelDef, level = 0): string {
  return `${model.id}:${lodUrl(model.url, level)}`;
}

/** Put every part of a model back where it was built. */
export function rest(object: THREE.Object3D): void {
  object.traverse((o) => o.userData.home && o.position.copy(o.userData.home as THREE.Vector3));
}

/** Take out of a model's scene the nodes its def says are not drawn where it stands (`ModelDef.absent`). */
export function absent(scene: THREE.Object3D, def: ModelDef): void {
  for (const name of def.absent ?? []) scene.getObjectByName(name)?.removeFromParent();
}

/**
 * Collect every node name referenced by a flight and model definition (parts, moves, absent, seats, cabin, docking,
 * walker, drops, fires, chutes, jets, craft bodies) so static geometry merging never collapses a referenced node.
 */
export function protectedNames(flight: FlightData, def?: ModelDef): Set<string> {
  const out = new Set<string>();
  const add = (v: unknown): void => {
    if (typeof v === 'string' && v) out.add(v);
  };
  const walkStrings = (x: unknown): void => {
    if (typeof x === 'string' && x) out.add(x);
    else if (Array.isArray(x)) for (const v of x) walkStrings(v);
    else if (x && typeof x === 'object') for (const v of Object.values(x)) walkStrings(v);
  };
  if (def) {
    // every name a part gives (its node, its slider's moves, its clocked ones, its functions and actions) is a node
    // something looks up by name, so the whole part is walked rather than a list of its fields that can fall behind
    for (const p of def.parts) walkStrings(p);
    for (const n of def.absent ?? []) add(n);
    for (const s of def.seats ?? []) walkStrings(s);
    for (const d of def.dockingPorts ?? []) walkStrings(d);
    for (const v of def.views) for (const n of v.nodes ?? []) add(n);
    if (def.mechanisms) walkStrings(def.mechanisms);
    if (def.walker) {
      add(def.walker.eyes);
      for (const h of def.walker.hide ?? []) add(h);
      if (def.walker.carries) walkStrings(def.walker.carries);
    }
    if (def.cabin) walkStrings(def.cabin);
  }
  if (flight.flies) walkStrings(flight.flies);
  if (flight.swimmer) {
    add(flight.swimmer.seat);
    for (const n of flight.swimmer.without ?? []) add(n);
  }
  for (const r of flight.recovery ?? []) if (r.line) add(r.line.to);
  for (const a of flight.plan?.record?.aborts ?? []) {
    for (const o of a.escape?.tower?.hull?.obstacles ?? []) add(o.node);
  }
  for (const craft of flight.plan?.craft ?? []) {
    for (const b of craft.bodies) for (const n of b.nodes ?? []) add(n);
    for (const s of craft.sheds ?? []) for (const n of (s as unknown as { nodes?: string[] }).nodes ?? []) add(n);
  }
  if (flight.docking?.carrier) {
    for (const n of flight.docking.carrier.nodes) add(n);
    for (const n of flight.docking.carrier.jettisoned) add(n);
  }
  return out;
}

/** Collect every node name referenced by a recovery craft definition (rotors, hoist, line) so merging preserves them. */
export function recoveryProtectedNames(r: NonNullable<FlightData['recovery']>[number]): Set<string> {
  const out = new Set<string>();
  const walk = (x: unknown): void => {
    if (typeof x === 'string' && x) out.add(x);
    else if (Array.isArray(x)) for (const v of x) walk(v);
    else if (x && typeof x === 'object') for (const v of Object.values(x)) walk(v);
  };
  if (r.rotors) walk(r.rotors);
  if (r.hoist) walk(r.hoist);
  if (r.line) walk(r.line);
  return out;
}

/**
 * Node names that viewer subsystems (lamps, cabin instruments, doors, wheels, ladders, rigging) look up by prefix or
 * pattern and must never be collapsed into a merged mesh.
 */
const RESERVED_NAME =
  /^(Light_|Flood_|Beacon_|Lamp_|Seat_|Gauge_|Tele_|Ctl_|Periscope|Screen|Window|Hatch|Door|Wheel|Harness|Rover|Ladder|Stair|Step|Person|Crew|Pilot|Grip|Fingers|Hips|Spine|Head|UpperArm|LowerArm|Hand|UpperLeg|LowerLeg|Foot|HipHalf)|_(Steer)?Wheel(?:_|\d|$)|_Knuckle_\d+$|_SteeringWheel$|_Door_\d+$|_(Seat|Stand)_|_Pilot_/i;

/**
 * Custom userData keys that carry per-node semantics (animation, driving, climbing, lighting, shading, LOD) and
 * prevent collapsing a node into an anonymous merged mesh.
 */
const RESERVED_DATA = [
  'vehicle',
  'climb',
  'walks',
  'ghost',
  'run',
  'home',
  'lod_above',
  'candela',
  'spread',
  'intensity',
  'reach',
  'lens_out',
  'steer',
  'steering',
  'seat',
  'stand',
  'door',
  'wheel',
  'hang_joints',
  'hang',
  'shade_lamps',
  'lift',
  'stops',
  'stop_names',
  'swing',
  'axis',
  'rest',
  'lever',
  'label',
  'about',
  'hose_length',
  'hose_radius',
  'throw',
  'pull',
  'press',
  'screen_radius',
] as const;

/** Keep merged geometries within 16-bit index range so GPU index buffers stay compact (pictures.ts `fitIndices`). */
const MAX_VERTS = 60_000;
/** Spatial bucket size (metres) for very large rigid units so frustum culling stays tight. */
const CHUNK_SPAN = 80;

/** Material names that carry per-flight or mutable state (lamps, glass, scorch marks) and must never be pooled. */
const UNSHARED_MAT = /^(lamp($|-flood)|glass|concrete-(scorch|stain))/;

function materialKey(m: THREE.MeshStandardMaterial): string {
  const d = m.defines ? Object.entries(m.defines).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)) : [];
  return [
    m.name,
    m.color.r,
    m.color.g,
    m.color.b,
    m.roughness,
    m.metalness,
    m.emissive.r,
    m.emissive.g,
    m.emissive.b,
    m.emissiveIntensity,
    m.opacity,
    m.side,
    m.shadowSide ?? '',
    m.flatShading ? 1 : 0,
    m.vertexColors ? 1 : 0,
    m.alphaTest,
    m.depthTest ? 1 : 0,
    m.depthWrite ? 1 : 0,
    m.blending,
    m.colorWrite ? 1 : 0,
    m.envMapIntensity,
    m.fog ? 1 : 0,
    m.toneMapped ? 1 : 0,
    m.polygonOffset ? `${m.polygonOffsetFactor},${m.polygonOffsetUnits}` : '0',
    m.map?.uuid ?? '',
    m.normalMap?.uuid ?? '',
    m.normalScale.x,
    m.normalScale.y,
    m.roughnessMap?.uuid ?? '',
    m.metalnessMap?.uuid ?? '',
    m.bumpMap?.uuid ?? '',
    m.bumpScale,
    m.emissiveMap?.uuid ?? '',
    m.alphaMap?.uuid ?? '',
    m.aoMap?.uuid ?? '',
    m.aoMapIntensity,
    m.userData.grained ? 1 : 0,
    m.userData.laid ? 1 : 0,
    m.userData.plainWhenDrawn ? 1 : 0,
    d.map(([k, v]) => `${k}=${v}`).join(','),
  ].join('|');
}

/**
 * Deduplicate identical static opaque `MeshStandardMaterial` instances within a single GLB `root` so meshes inside
 * that model wearing the same paint/concrete/steel share one material object without creating cross-GLB ownership
 * issues when models are evicted on flight switch.
 */
export function shareMaterials(root: THREE.Object3D): void {
  const pool = new Map<string, THREE.MeshStandardMaterial>();
  const drop = new Set<THREE.Material>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || Array.isArray(mesh.material) || !mesh.material) return;
    if (mesh.userData.shell) return;
    const mat = mesh.material as THREE.MeshStandardMaterial;
    if (!mat.isMeshStandardMaterial || mat.transparent || UNSHARED_MAT.test(mat.name)) return;
    // Skip any material carrying non-standard per-instance userData (e.g., cabin shade, custom tags).
    for (const k of Object.keys(mat.userData)) {
      if (k !== 'grained' && k !== 'laid' && k !== 'plainWhenDrawn') return;
    }
    const key = materialKey(mat);
    const kept = pool.get(key);
    if (kept) {
      if (kept !== mat) {
        mesh.material = kept;
        drop.add(mat);
      }
    } else {
      pool.set(key, mat);
    }
  });
  if (!drop.size) return;
  // Guard against disposing a material still referenced by a skipped mesh (e.g. a multi-material or shell mesh).
  root.traverse((o) => {
    const mat = (o as THREE.Mesh).material;
    if (!mat) return;
    if (Array.isArray(mat)) for (const m of mat) drop.delete(m);
    else drop.delete(mat);
  });
  for (const m of drop) m.dispose();
}

function hasReservedData(o: THREE.Object3D): boolean {
  const d = o.userData;
  if (!d) return false;
  for (let i = 0; i < RESERVED_DATA.length; i++) if (d[RESERVED_DATA[i]!] !== undefined) return true;
  return false;
}

function isProtected(o: THREE.Object3D, root: THREE.Object3D, keepNames: ReadonlySet<string>, protectDepth2: boolean): boolean {
  if (o === root || o.parent === root) return true;
  if (protectDepth2 && o.parent?.parent === root && o.name && !(o as THREE.Mesh).isMesh) return true;
  if (o.name && (keepNames.has(o.name) || RESERVED_NAME.test(o.name))) return true;
  if (hasReservedData(o)) return true;
  if ((o as THREE.SkinnedMesh).isSkinnedMesh || (o as THREE.InstancedMesh).isInstancedMesh) return true;
  if ((o as THREE.Bone).isBone || (o as THREE.Light).isLight || (o as THREE.Camera).isCamera) return true;
  if ((o as THREE.Mesh).morphTargetInfluences?.length) return true;
  return false;
}

function isEligibleLeaf(o: THREE.Object3D, keepNames: ReadonlySet<string>): o is THREE.Mesh {
  const m = o as THREE.Mesh;
  if (!m.isMesh || m.children.length > 0 || !m.visible) return false;
  if ((m as THREE.SkinnedMesh).isSkinnedMesh || (m as THREE.InstancedMesh).isInstancedMesh) return false;
  if (m.morphTargetInfluences?.length) return false;
  if (m.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) return false;
  if (m.name && (keepNames.has(m.name) || RESERVED_NAME.test(m.name))) return false;
  if (hasReservedData(m)) return false;
  if (Array.isArray(m.material) || !m.material || m.material.transparent) return false;
  const g = m.geometry;
  if (!g?.getAttribute('position')) return false;
  for (const attr of Object.values(g.attributes)) {
    if ((attr as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute) return false;
  }
  return true;
}

function attrSignature(g: THREE.BufferGeometry): string {
  const names = Object.keys(g.attributes).sort();
  let sig = g.index ? 'I|' : 'N|';
  for (let i = 0; i < names.length; i++) {
    const name = names[i]!;
    const a = g.attributes[name] as THREE.BufferAttribute;
    sig += `${name}:${a.itemSize}:${a.normalized ? 1 : 0}:${a.array.constructor.name};`;
  }
  return sig;
}

function flipWinding(g: THREE.BufferGeometry): void {
  const idx = g.index;
  if (idx) {
    const arr = idx.array;
    for (let i = 0; i < arr.length; i += 3) {
      const tmp = arr[i + 1]!;
      (arr as Uint16Array | Uint32Array)[i + 1] = arr[i + 2]!;
      (arr as Uint16Array | Uint32Array)[i + 2] = tmp;
    }
    idx.needsUpdate = true;
    return;
  }
  for (const attr of Object.values(g.attributes)) {
    const a = attr as THREE.BufferAttribute;
    const item = a.itemSize;
    const arr = a.array as Float32Array;
    for (let i = 0; i < a.count; i += 3) {
      const o1 = (i + 1) * item;
      const o2 = (i + 2) * item;
      for (let k = 0; k < item; k++) {
        const tmp = arr[o1 + k]!;
        arr[o1 + k] = arr[o2 + k]!;
        arr[o2 + k] = tmp;
      }
    }
    a.needsUpdate = true;
  }
}

function mergeGroup(chunk: THREE.Mesh[], unitInv: THREE.Matrix4, rel: THREE.Matrix4): THREE.Mesh | null {
  const sample = chunk[0]!;
  const geoms: THREE.BufferGeometry[] = [];
  for (const m of chunk) {
    const g = m.geometry.clone();
    rel.multiplyMatrices(unitInv, m.matrixWorld);
    g.applyMatrix4(rel);
    if (rel.determinant() < 0) flipWinding(g);
    geoms.push(g);
  }
  const merged = mergeGeometries(geoms, false);
  for (const g of geoms) g.dispose();
  if (!merged) return null;
  if (merged.index && merged.getAttribute('position').count <= 65535 && merged.index.array instanceof Uint32Array) {
    merged.setIndex(new THREE.BufferAttribute(new Uint16Array(merged.index.array), 1));
  }
  merged.computeBoundingBox();
  merged.computeBoundingSphere();

  const mesh = new THREE.Mesh(merged, sample.material);
  mesh.castShadow = sample.castShadow;
  mesh.receiveShadow = sample.receiveShadow;
  mesh.renderOrder = sample.renderOrder;
  mesh.frustumCulled = sample.frustumCulled;
  mesh.layers.mask = sample.layers.mask;
  if (sample.userData.shell) mesh.userData.shell = sample.userData.shell;
  if (typeof sample.userData.label === 'string') mesh.userData.label = sample.userData.label;
  if (typeof sample.userData.about === 'string') mesh.userData.about = sample.userData.about;
  return mesh;
}

function splitByVerts(group: THREE.Mesh[]): THREE.Mesh[][] {
  const chunks: THREE.Mesh[][] = [];
  let cur: THREE.Mesh[] = [];
  let curVerts = 0;
  for (const m of group) {
    const v = m.geometry.getAttribute('position').count;
    if (cur.length && curVerts + v > MAX_VERTS) {
      chunks.push(cur);
      cur = [];
      curVerts = 0;
    }
    cur.push(m);
    curVerts += v;
  }
  if (cur.length) chunks.push(cur);
  return chunks;
}

function bucketKey(m: THREE.Mesh, cx: number, cy: number, cz: number, chunked: boolean): string {
  const mat = m.material as THREE.Material;
  const label = typeof m.userData.label === 'string' ? m.userData.label : '';
  const about = typeof m.userData.about === 'string' ? m.userData.about : '';
  const cell = chunked ? `${Math.floor(cx / CHUNK_SPAN)},${Math.floor(cy / CHUNK_SPAN)},${Math.floor(cz / CHUNK_SPAN)}` : '';
  return `${mat.id}|${m.castShadow ? 1 : 0}${m.receiveShadow ? 1 : 0}|${m.renderOrder}|${m.frustumCulled ? 1 : 0}|${m.layers.mask}|${m.userData.shell ? 1 : 0}|${label}|${about}|${cell}|${attrSignature(m.geometry)}`;
}

/**
 * Statically merge opaque leaf meshes that share the exact same material, rendering flags and metadata inside each
 * independent rigid unit of `root`. Preserves every protected node (top-level parts/pieces, animated/move/drop/seat/
 * lamp/cabin/drive targets, skinned/instanced meshes, transparent panes) and uses the exact same materials and shaders
 * so pixels are unchanged while draw calls drop dramatically.
 */
export function mergeStaticSubtrees(root: THREE.Object3D, keepNames: ReadonlySet<string> = new Set(), protectDepth2 = false): void {
  root.updateMatrixWorld(true);
  const units: THREE.Object3D[] = [];
  const collectUnits = (o: THREE.Object3D): void => {
    if (isProtected(o, root, keepNames, protectDepth2)) units.push(o);
    for (let i = 0; i < o.children.length; i++) collectUnits(o.children[i]!);
  };
  collectUnits(root);

  const unitInv = new THREE.Matrix4();
  const rel = new THREE.Matrix4();
  const center = new THREE.Vector3();
  const unitBox = new THREE.Box3();
  const unitSize = new THREE.Vector3();

  const retiredGeos = new Set<THREE.BufferGeometry>();

  for (const unit of units) {
    // Gather eligible static leaves belonging directly to `unit` (stopping at any nested protected unit).
    const leaves: THREE.Mesh[] = [];
    const gather = (parent: THREE.Object3D): void => {
      for (let i = 0; i < parent.children.length; i++) {
        const child = parent.children[i]!;
        if (isProtected(child, root, keepNames, protectDepth2)) continue;
        if (isEligibleLeaf(child, keepNames)) leaves.push(child);
        else if (child.visible) gather(child);
      }
    };
    gather(unit);
    if (leaves.length < 2) continue;

    unitInv.copy(unit.matrixWorld).invert();
    unitBox.setFromObject(unit);
    unitBox.getSize(unitSize);
    const chunked = Math.max(unitSize.x, unitSize.y, unitSize.z) > CHUNK_SPAN * 1.5;

    const buckets = new Map<string, THREE.Mesh[]>();
    for (const m of leaves) {
      m.geometry.boundingSphere ?? m.geometry.computeBoundingSphere();
      center.copy(m.geometry.boundingSphere!.center).applyMatrix4(m.matrixWorld);
      const key = bucketKey(m, center.x, center.y, center.z, chunked);
      const list = buckets.get(key);
      if (list) list.push(m);
      else buckets.set(key, [m]);
    }

    const removedParents = new Set<THREE.Object3D>();
    for (const group of buckets.values()) {
      if (group.length < 2) continue;
      for (const chunk of splitByVerts(group)) {
        if (chunk.length < 2) continue;
        const mesh = mergeGroup(chunk, unitInv, rel);
        if (!mesh) continue;
        unit.add(mesh);
        for (const m of chunk) {
          if (m.parent && m.parent !== unit) removedParents.add(m.parent);
          m.removeFromParent();
          retiredGeos.add(m.geometry);
        }
      }
    }

    // Prune any non-protected intermediate groups left empty after merging their leaves.
    for (const p of removedParents) {
      let cur: THREE.Object3D | null = p;
      while (cur && cur !== unit && cur.children.length === 0 && !isProtected(cur, root, keepNames, protectDepth2)) {
        const next: THREE.Object3D | null = cur.parent;
        cur.removeFromParent();
        cur = next;
      }
    }
  }
  if (retiredGeos.size) {
    // Only dispose retired geometries not still referenced by any remaining mesh under `root`.
    root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) retiredGeos.delete((o as THREE.Mesh).geometry);
    });
    for (const g of retiredGeos) g.dispose();
  }
}

/** A merged static proxy for a group of parked drivable vehicles (e.g. `Vehicles` at a launch complex). */
export interface VehicleProxy {
  group: THREE.Object3D;
  proxy: THREE.Group;
  originals: THREE.Object3D[];
  /** Drawable leaf meshes hidden while `proxy` stands in for them (keeping each vehicle node itself `visible = true`). */
  leaves: THREE.Mesh[];
  /** World-space poses at rest so exiting walk mode only re-enables the proxy if every vehicle stayed parked. */
  rest: { pos: THREE.Vector3; quat: THREE.Quaternion }[];
  active: boolean;
}

/**
 * For any container holding >= 2 parked `userData.vehicle` children (none animated by `keepNames`), build a single
 * merged static proxy (combining all opaque meshes and glass panes across the parked cars by material). While the
 * viewer is not on foot and none of those vehicles has been driven, showing `proxy` instead of `originals` draws
 * an entire parking lot (~450 meshes) in ~18 draw calls with identical triangles, materials, and pixels.
 */
export function buildVehicleProxies(
  root: THREE.Object3D,
  keepNames: ReadonlySet<string>,
  clear: THREE.Mesh[],
  veils: THREE.Object3D[],
): VehicleProxy[] {
  root.updateMatrixWorld(true);
  const proxies: VehicleProxy[] = [];
  const unitInv = new THREE.Matrix4();
  const rel = new THREE.Matrix4();

  root.traverse((group) => {
    if (group.children.length < 2) return;
    const cars = group.children.filter((c) => c.userData?.vehicle !== undefined && !keepNames.has(c.name) && c.visible);
    if (cars.length < 2) return;

    // Collect every visible drawable non-ghost leaf mesh across the parked cars (skipping hidden subtrees).
    const leaves: THREE.Mesh[] = [];
    const walkCar = (o: THREE.Object3D): void => {
      if (!o.visible || o.userData.ghost || keepNames.has(o.name)) return;
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        if (
          !(m as THREE.SkinnedMesh).isSkinnedMesh &&
          !(m as THREE.InstancedMesh).isInstancedMesh &&
          !Array.isArray(m.material) &&
          m.material &&
          m.geometry?.getAttribute('position')
        ) {
          const mat = m.material as THREE.Material;
          const ok =
            (!mat.transparent || mat.name.startsWith('glass')) &&
            Object.values(m.geometry.attributes).every((a) => !(a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute);
          if (ok) leaves.push(m);
        }
      }
      for (let i = 0; i < o.children.length; i++) walkCar(o.children[i]!);
    };
    for (const car of cars) walkCar(car);
    if (leaves.length < 10) return;

    unitInv.copy(group.matrixWorld).invert();
    const buckets = new Map<string, THREE.Mesh[]>();
    for (const m of leaves) {
      const mat = m.material as THREE.Material;
      const key = `${mat.id}|${m.castShadow ? 1 : 0}${m.receiveShadow ? 1 : 0}|${m.renderOrder}|${m.layers.mask}|${attrSignature(m.geometry)}`;
      const list = buckets.get(key);
      if (list) list.push(m);
      else buckets.set(key, [m]);
    }

    const proxy = new THREE.Group();
    proxy.name = `${group.name}__proxy`;
    proxy.userData.ghost = true; // never solid on foot (originals are shown on foot instead)
    // Compute each car's bounding box in `group` (= `proxy`) local space so picking stays accurate after placement/rotation.
    const boxes: { box: THREE.Box3; object: THREE.Object3D }[] = [];
    const corner = new THREE.Vector3();
    for (const car of cars) {
      const worldBox = new THREE.Box3().setFromObject(car);
      const localBox = new THREE.Box3();
      if (!worldBox.isEmpty()) {
        const { min, max } = worldBox;
        for (const x of [min.x, max.x])
          for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) localBox.expandByPoint(corner.set(x, y, z).applyMatrix4(unitInv));
      }
      boxes.push({ box: localBox, object: car });
    }
    proxy.userData.proxyBoxes = boxes;

    const glassMeshes: THREE.Mesh[] = [];
    for (const list of buckets.values()) {
      for (const chunk of splitByVerts(list)) {
        const mesh = mergeGroup(chunk, unitInv, rel);
        if (!mesh) continue;
        mesh.userData.ghost = true;
        delete mesh.userData.label;
        delete mesh.userData.about;
        const mat = mesh.material as THREE.Material;
        if (mat.name.startsWith('glass')) glassMeshes.push(mesh);
        proxy.add(mesh);
      }
    }
    if (proxy.children.length === 0 || proxy.children.length >= leaves.length / 2) {
      proxy.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry.dispose();
      });
      return;
    }
    for (const mesh of glassMeshes) {
      clear.push(mesh);
      veils.push(mesh);
    }

    group.add(proxy);
    const rest = cars.map((c) => ({ pos: c.position.clone(), quat: c.quaternion.clone() }));
    // Keep vehicle nodes themselves visible so tools/scripts inspecting parked cars see them; hide only the exact merged leaves.
    const entry: VehicleProxy = { group, proxy, originals: cars, leaves, rest, active: false };
    setVehicleProxy(entry, true);
    proxies.push(entry);
  });

  return proxies;
}

/** Toggle a parked-vehicle proxy on (collapsed draw calls) or off (individual interactive vehicles). */
export function setVehicleProxy(entry: VehicleProxy, on: boolean): void {
  let useProxy = on;
  if (useProxy) {
    // Only collapse if every car is still parked at its rest pose.
    for (let i = 0; i < entry.originals.length; i++) {
      const c = entry.originals[i]!;
      const r = entry.rest[i]!;
      if (c.position.distanceToSquared(r.pos) > 1e-6 || c.quaternion.angleTo(r.quat) > 1e-4) {
        useProxy = false;
        break;
      }
    }
  }
  entry.active = useProxy;
  entry.proxy.visible = useProxy;
  for (const m of entry.leaves) m.visible = !useProxy;
}
