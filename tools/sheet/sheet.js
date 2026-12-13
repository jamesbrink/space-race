// The model sheet's page: one model's levels of detail drawn side by side from five directions, in up to three ways
// (tools/model-sheet.mjs drives it, one model at a time, and keeps the pictures). It loads a GLB as the page does (the
// same GLTFLoader, Draco from public/draco) and draws it in a plain studio light on a flat ground colour, nothing of the
// viewer's own: what is seen is what the file holds.
//   drawn     the file's own materials, glass and all
//   back      every surface drawn from both sides, a grey front and a coloured back: red where the file's material is
//             single-sided (the page draws nothing there: a face turned over, a piece inside out, a hole in a skin),
//             orange where it is double-sided (drawn, but lit from behind)
//   findings  the model in grey, the nodes model-audit.mjs names in magenta, a yellow mark at each depth fight's place
import * as THREE from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/** The directions each level is drawn from: azimuth and elevation in degrees (glTF's frame: Y up; the top view has -Z up). */
const VIEWS = [
  { az: 30, el: 18 },
  { az: 120, el: 18 },
  { az: 210, el: 18 },
  { az: 300, el: 18 },
  { az: 0, el: 90 },
];
const LEVELS = ['full', 'lod1', 'lod2'];
const ROWS = { drawn: 'as drawn', back: 'back faces', findings: 'findings' };
const GROUND = { drawn: 0x8c9198, back: 0x2c3036, findings: 0x2c3036 };
/** The height of the strip over each level's block and the width of the column of row names (px). */
const HEAD = 20;
const SIDE = 84;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.autoClear = false;
const out = document.createElement('canvas');
document.body.append(out);

const scene = new THREE.Scene();
scene.environment = studio();
scene.add(new THREE.HemisphereLight(0xffffff, 0x6a6a6a, 0.6));
const key = new THREE.DirectionalLight(0xffffff, 1.6);
scene.add(key, key.target);
const camera = new THREE.OrthographicCamera();

const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath(`${import.meta.env.BASE_URL}draco/`).preload());

/** A grey front and a solid back of the colour given (GLSL's vec3), both sides drawn. */
function backed(colour) {
  const m = new THREE.MeshStandardMaterial({ color: 0xb4b8be, roughness: 0.75, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>\n  if (!gl_FrontFacing) gl_FragColor = vec4(${colour}, 1.0);`,
    );
  };
  m.customProgramCacheKey = () => colour;
  return m;
}
/** The back of a single-sided surface, which the page does not draw, and of a double-sided one, which it draws lit from behind. */
const backFaces = backed('1.0, 0.0, 0.0');
const backTwoSided = backed('1.0, 0.55, 0.0');
const plain = new THREE.MeshStandardMaterial({ color: 0x9a9ea4, roughness: 0.8, metalness: 0, side: THREE.DoubleSide });
const named = new THREE.MeshStandardMaterial({ color: 0xff00ff, emissive: 0x550055, roughness: 0.6, metalness: 0, side: THREE.DoubleSide });
const markMaterial = new THREE.MeshBasicMaterial({ color: 0xffee00, depthTest: false, transparent: true, opacity: 0.9 });
const markShape = new THREE.SphereGeometry(1, 12, 8);
const ours = new Set([backFaces, backTwoSided, plain, named, markMaterial]);

/** A soft studio room for the environment's light: bright above, a grey floor, so that metal is not black. */
function studio() {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new THREE.Scene();
  const ball = new THREE.SphereGeometry(10, 32, 16);
  const colours = [];
  const p = ball.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) / 10 + 1) / 2;
    const c = new THREE.Color(0x3a3836).lerp(new THREE.Color(0xf4f6fa), t * t);
    colours.push(c.r, c.g, c.b);
  }
  ball.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  room.add(new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const texture = pmrem.fromScene(room, 0.02).texture;
  ball.dispose();
  pmrem.dispose();
  return texture;
}

/** Every geometry, material and texture under `root`, given back to the GPU. */
function dispose(root) {
  const textures = new Set();
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry?.dispose();
    for (const m of [].concat(o.userData.own ?? o.material)) {
      if (!m || ours.has(m)) continue;
      for (const v of Object.values(m)) if (v?.isTexture) textures.add(v);
      m.dispose();
    }
  });
  for (const t of textures) t.dispose();
}

/** The triangles a loaded level draws. */
function triangles(root) {
  let n = 0;
  root.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry;
    n += (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  });
  return Math.round(n);
}

/** The names of the nodes a level's findings point at (glTF's own names, which GLTFLoader keeps in userData.name). */
function namedBy(findings) {
  const names = new Set();
  for (const f of findings) {
    const d = f.detail;
    if (f.kind === 'z-fight') for (const n of d.pair ?? []) names.add(n);
    else if (f.kind === 'winding') names.add(d.node);
    else if (f.kind === 'see-through') for (const n of d.nodes ?? []) names.add(n);
    else if (f.kind === 'empty-mesh') for (const n of String(d).split(', ')) names.add(n);
  }
  return names;
}

/** Each mesh dressed for a row: its own material, the back-face one, or grey with what the findings name in magenta. */
function dress(root, mode, names) {
  const flagged = new Set();
  if (mode === 'findings')
    root.traverse((o) => {
      if (names.has(o.userData.name)) o.traverse((c) => flagged.add(c));
    });
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.userData.own ??= o.material;
    o.material =
      mode === 'drawn'
        ? o.userData.own
        : mode === 'back'
          ? o.userData.own.side === THREE.DoubleSide
            ? backTwoSided
            : backFaces
          : flagged.has(o)
            ? named
            : plain;
  });
}

/** A mark at each depth fight's place (the audit's `at`, in the model's frame), sized to each view as it is drawn. */
function marks(findings) {
  const group = new THREE.Group();
  for (const f of findings.filter((x) => x.kind === 'z-fight' && x.detail?.at).slice(0, 400)) {
    const m = new THREE.Mesh(markShape, markMaterial);
    m.position.fromArray(f.detail.at);
    m.renderOrder = 10;
    group.add(m);
  }
  return group;
}

/**
 * Of what a level covers in its back-face row (every pixel not the ground), the share drawn solid red: its back faces
 * seen. The row is read back from the canvas (x, y from its lower left, in px).
 */
function redShare(x, y, w, h) {
  const gl = renderer.getContext();
  const px = new Uint8Array(w * h * 4);
  gl.readPixels(x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const [gr, gg, gb] = [(GROUND.back >> 16) & 255, (GROUND.back >> 8) & 255, GROUND.back & 255];
  let covered = 0;
  let red = 0;
  for (let i = 0; i < px.length; i += 4) {
    const [r, g, b] = [px[i], px[i + 1], px[i + 2]];
    if (Math.abs(r - gr) + Math.abs(g - gg) + Math.abs(b - gb) <= 6) continue;
    covered++;
    if (r > 240 && g < 16 && b < 16) red++;
  }
  return covered ? red / covered : 0;
}

/** The camera put on a view of `box` and fitted to it: orthographic, its frame square, the box's corners all inside. */
function frame(view, box) {
  const centre = box.getCenter(new THREE.Vector3());
  const reach = box.getSize(new THREE.Vector3()).length() || 1;
  const az = THREE.MathUtils.degToRad(view.az);
  const el = THREE.MathUtils.degToRad(view.el);
  const dir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  camera.up.set(0, 1, 0);
  if (view.el >= 89) camera.up.set(0, 0, -1);
  camera.position.copy(centre).addScaledVector(dir, reach * 2);
  camera.lookAt(centre);
  camera.updateMatrixWorld();
  const lo = new THREE.Vector3(Infinity, Infinity, Infinity);
  const hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
  const p = new THREE.Vector3();
  for (let i = 0; i < 8; i++) {
    p.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(
      camera.matrixWorldInverse,
    );
    lo.min(p);
    hi.max(p);
  }
  const half = Math.max(hi.x - lo.x, hi.y - lo.y) * 0.52 || 1;
  const [cx, cy] = [(hi.x + lo.x) / 2, (hi.y + lo.y) / 2];
  Object.assign(camera, { left: cx - half, right: cx + half, bottom: cy - half, top: cy + half });
  camera.near = Math.max(1e-4, -hi.z - reach * 0.01);
  camera.far = -lo.z + reach * 0.01;
  camera.updateProjectionMatrix();
  // the key light over the viewer's left shoulder
  key.position.copy(camera.position).add(new THREE.Vector3(-reach, reach, 0).applyQuaternion(camera.quaternion));
  key.target.position.copy(centre);
  key.target.updateMatrixWorld();
}

/**
 * One model's sheet. `levels`: each level's URL, or null where there is none; `modes`: the rows; `findings`: the
 * audit's, each with its level; `tile`: a view's side in px. Every level is framed on the full level's box, so that the
 * levels can be compared tile for tile. Returns the PNG as a data URL, each level's triangles, what failed to load and
 * how long it took.
 */
async function render({ levels, modes, findings = [], tile = 220 }) {
  const t0 = performance.now();
  const loaded = await Promise.all(
    levels.map((url) =>
      url
        ? loader.loadAsync(url).then(
            (g) => g.scene,
            (e) => String(e?.message ?? e),
          )
        : null,
    ),
  );
  const roots = loaded.map((r) => (r && typeof r !== 'string' ? r : null));
  const errors = loaded.map((r, i) => (typeof r === 'string' ? `${LEVELS[i]}: ${r}` : null)).filter(Boolean);
  const box = new THREE.Box3();
  const first = roots.find(Boolean);
  if (first) box.setFromObject(first);
  if (box.isEmpty()) box.set(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(1, 1, 1));
  const width = VIEWS.length * LEVELS.length * tile;
  const height = modes.length * tile;
  renderer.setSize(width, height, false);
  renderer.setScissorTest(true);
  const red = roots.map(() => null);
  for (const [row, mode] of modes.entries()) {
    for (const [level, root] of roots.entries()) {
      const own = findings.filter((f) => f.level === level);
      const extra = mode === 'findings' ? marks(own) : null;
      if (root) {
        dress(root, mode, namedBy(own));
        scene.add(root);
      }
      if (extra) scene.add(extra);
      for (const [v, view] of VIEWS.entries()) {
        const x = (level * VIEWS.length + v) * tile;
        const y = height - (row + 1) * tile;
        renderer.setViewport(x, y, tile, tile);
        renderer.setScissor(x, y, tile, tile);
        renderer.setClearColor(GROUND[mode]);
        renderer.clear();
        if (!root) continue;
        frame(view, box);
        // a mark a hundredth of the tile across, whatever the view's scale
        for (const m of extra?.children ?? []) m.scale.setScalar((camera.top - camera.bottom) * 0.01);
        renderer.render(scene, camera);
      }
      if (root) scene.remove(root);
      if (extra) scene.remove(extra);
      if (mode === 'back' && root) red[level] = redShare(level * VIEWS.length * tile, height - (row + 1) * tile, VIEWS.length * tile, tile);
    }
  }
  renderer.setScissorTest(false);
  // the picture with its labels: the level and its triangles over each block, the row's name down the side
  out.width = SIDE + width;
  out.height = HEAD + height;
  const g = out.getContext('2d');
  g.fillStyle = '#16181b';
  g.fillRect(0, 0, out.width, out.height);
  g.drawImage(renderer.domElement, SIDE, HEAD);
  g.font = '13px sans-serif';
  g.textBaseline = 'middle';
  const tris = roots.map((r) => (r ? triangles(r) : null));
  for (const [level, name] of LEVELS.entries()) {
    const x = SIDE + level * VIEWS.length * tile;
    g.fillStyle = '#e6e6e6';
    g.fillText(name + (tris[level] === null ? '  (none)' : `  ${tris[level].toLocaleString('en')} tris`), x + 6, HEAD / 2);
    g.fillStyle = '#16181b';
    g.fillRect(x - 1, HEAD, 2, height);
  }
  for (const [row, mode] of modes.entries()) {
    g.fillStyle = mode === 'back' ? '#ff6060' : mode === 'findings' ? '#ff60ff' : '#e6e6e6';
    g.fillText(ROWS[mode], 6, HEAD + row * tile + tile / 2);
  }
  for (const r of roots) if (r) dispose(r);
  renderer.renderLists.dispose();
  return { png: out.toDataURL('image/png'), triangles: tris, red, errors, ms: Math.round(performance.now() - t0) };
}

window.sheet = { render, ready: true };
