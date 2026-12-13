// The models' audit: every committed GLB, at every level of detail, read back from the file the page is sent and held
// to what a model must be (docs/agents/rendering.md, "What every model is held to"). It is the GLB that is drawn, so it
// is the GLB that is checked: a check made only in Blender says nothing of a file exported past it, built before the
// check was stricter, or of the coarser levels a build writes beside it.
//   node tools/model-audit.mjs                 every model: a table of what fails, exit 1 if anything does
//   node tools/model-audit.mjs <regex>         the models whose path matches
//   node tools/model-audit.mjs --json <file>   the whole finding, kept
//   node tools/model-audit.mjs --dir <dir>     the models a build wrote elsewhere (build-model.mjs --out-dir), same layout
//   node tools/model-audit.mjs --shard i/n     every n-th model from the i-th, to run n at once
// tools/model-audit-baseline.json holds, for each model not yet put right, how many findings it is allowed: the test
// fails a model with more (a model not in it is allowed none). It only goes down, and is to be empty: `--baseline <json>...`
// writes it from one or more --json results (a whole run), keeping no entry larger than it was.
// tests/models.test.mjs runs the same audit over every model in pnpm check.
import { existsSync, globSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { LAYERS } from '../src/viewer/laid.ts';
import { readGlb } from './glb-geometry.mjs';

const root = join(import.meta.dirname, '..');
/** What is still allowed while the models are being put right (see the header). */
export const BASELINE = join(root, 'tools/model-audit-baseline.json');
/** Where the models are read from: public/models, or (`--dir`) a tree of the same shape a build wrote elsewhere. */
let modelsDir = join(root, 'public/models');
export function readFrom(dir) {
  modelsDir = dir;
}
/** The layer laid.ts draws a material as (0: none): two different layers are kept apart by the GPU, whatever their gap. */
const layerOf = (name) => LAYERS.find(([re]) => re.test(name ?? ''))?.[1] ?? 0;

/** A face less high than this (metres: twice its area over its longest side) draws no pixel and its normal is noise (srlib.SLIVER). */
const SLIVER = 20e-6;
/** Parallel faces closer than this (metres) fight for the same depth (srlib.MIN_GAP: the viewer resolves a third of it). */
export const MIN_GAP = 0.001;
/** Faces this near to parallel (the cosine between their normals) are taken as parallel: srlib.check_clearance's figure. */
const PARALLEL = 0.97;
/** The materials that may be drawn see-through, by the start of their name, and why. Nothing else may blend or cut. */
export const SEE_THROUGH = {
  glass: 'a pane: a window, a visor (rendering.md, "Windows are openings"); the viewer draws it as clear glass',
  crystal: 'an instrument\'s cover (rendering.md, "An inside to sit in")',
};
/** A coarser level keeps the model's size: its box no further than this from the full level's on any side (metres, and a share of the size). */
const BOX_SLACK = { metres: 0.05, share: 0.02 };
/**
 * A coarser level is worth sending: a model of more than `THIN.over` triangles keeps at most these shares of them at
 * levels 1 and 2. A phone draws whatever is not near from them (lod.ts), and a level that keeps nine tenths of the
 * triangles costs it nearly the full model for everything across the site.
 */
export const THIN = { over: 20000, share: [0.7, 0.4] };

/** Every model's files: the full level, and its coarser levels by number. */
export function models(match = null) {
  return globSync('**/*.glb', { cwd: modelsDir })
    .map((f) => join('public/models', f))
    .filter((f) => !/\.lod\d+\.glb$/.test(f) && !f.includes('/_shared/') && (!match || match.test(f)))
    .sort()
    .map((f) => ({ file: f, levels: [f, f.replace(/\.glb$/, '.lod1.glb'), f.replace(/\.glb$/, '.lod2.glb')] }));
}

/** A model's triangles in its own frame, with what each is: its node's name, its material, whether that is drawn from both sides. */
export async function soup(file) {
  const glb = await readGlb(at(file));
  const { gltf, frames } = glb;
  const mats = gltf.materials ?? [];
  const pos = [];
  const tris = [];
  const owner = [];
  const material = [];
  const vnormal = [];
  const skinned = new Set();
  gltf.nodes.forEach((node, i) => {
    if (node.mesh === undefined) return;
    if (node.skin !== undefined) skinned.add(node.name);
    const m = frames[i];
    // a mirrored frame turns every face over, and the page draws it so (three flips its front face): so does this
    const mirrored = m[0] * (m[5] * m[10] - m[9] * m[6]) - m[4] * (m[1] * m[10] - m[9] * m[2]) + m[8] * (m[1] * m[6] - m[5] * m[2]) < 0;
    for (const prim of glb.triangles(i)) {
      const base = pos.length / 3;
      const p = prim.positions;
      for (let k = 0; k < p.length; k += 3) {
        const [x, y, z] = [p[k], p[k + 1], p[k + 2]];
        pos.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
        if (prim.normals) {
          const [a, b, c] = [prim.normals[k], prim.normals[k + 1], prim.normals[k + 2]];
          vnormal.push(m[0] * a + m[4] * b + m[8] * c, m[1] * a + m[5] * b + m[9] * c, m[2] * a + m[6] * b + m[10] * c);
        } else vnormal.push(0, 0, 0);
      }
      for (let k = 0; k < prim.indices.length; k += 3) {
        if (mirrored) tris.push(base + prim.indices[k], base + prim.indices[k + 2], base + prim.indices[k + 1]);
        else tris.push(base + prim.indices[k], base + prim.indices[k + 1], base + prim.indices[k + 2]);
        owner.push(i);
        material.push(prim.material ?? -1);
      }
    }
  });
  return {
    gltf,
    names: gltf.nodes.map((n) => n.name ?? '?'),
    mats,
    pos: Float64Array.from(pos),
    vnormal: Float64Array.from(vnormal),
    tris: Uint32Array.from(tris),
    owner: Int32Array.from(owner),
    material: Int32Array.from(material),
    skinned,
  };
}

/** A model file's path on disk (its name is always public/models/...). */
const at = (file) => join(modelsDir, relative('public/models', file));

/** A bounding-volume tree over the triangles' boxes, flat: query(p, r, visit) visits each triangle whose box, grown by r, holds p. */
function tree(pos, tris) {
  const n = tris.length / 3;
  const lo = new Float64Array(n * 3);
  const hi = new Float64Array(n * 3);
  const mid = new Float64Array(n * 3);
  for (let t = 0; t < n; t++)
    for (let a = 0; a < 3; a++) {
      const v = [pos[tris[t * 3] * 3 + a], pos[tris[t * 3 + 1] * 3 + a], pos[tris[t * 3 + 2] * 3 + a]];
      lo[t * 3 + a] = Math.min(...v);
      hi[t * 3 + a] = Math.max(...v);
      mid[t * 3 + a] = (lo[t * 3 + a] + hi[t * 3 + a]) / 2;
    }
  const order = Uint32Array.from({ length: n }, (_, i) => i);
  const nodes = []; // [lo x3, hi x3, start, count, left, right]
  const build = (start, count) => {
    const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let k = start; k < start + count; k++) {
      const t = order[k];
      for (let a = 0; a < 3; a++) {
        box[a] = Math.min(box[a], lo[t * 3 + a]);
        box[3 + a] = Math.max(box[3 + a], hi[t * 3 + a]);
      }
    }
    const id = nodes.length;
    nodes.push({ box, start, count, left: -1, right: -1 });
    if (count <= 8) return id;
    const axis = [0, 1, 2].reduce((b, a) => (box[3 + a] - box[a] > box[3 + b] - box[b] ? a : b), 0);
    const slice = Array.from(order.subarray(start, start + count)).sort((x, y) => mid[x * 3 + axis] - mid[y * 3 + axis]);
    order.set(slice, start);
    const half = count >> 1;
    nodes[id].left = build(start, half);
    nodes[id].right = build(start + half, count - half);
    return id;
  };
  if (n) build(0, n);
  const stack = [];
  return (p, r, visit) => {
    if (!n) return;
    stack.length = 0;
    stack.push(0);
    while (stack.length) {
      const node = nodes[stack.pop()];
      const b = node.box;
      if (p[0] < b[0] - r || p[1] < b[1] - r || p[2] < b[2] - r || p[0] > b[3] + r || p[1] > b[4] + r || p[2] > b[5] + r) continue;
      if (node.left < 0) {
        for (let k = node.start; k < node.start + node.count; k++) {
          const t = order[k];
          if (
            p[0] >= lo[t * 3] - r &&
            p[1] >= lo[t * 3 + 1] - r &&
            p[2] >= lo[t * 3 + 2] - r &&
            p[0] <= hi[t * 3] + r &&
            p[1] <= hi[t * 3 + 1] + r &&
            p[2] <= hi[t * 3 + 2] + r
          )
            visit(t);
        }
      } else stack.push(node.left, node.right);
    }
  };
}

/** Each triangle's unit normal by its winding (null for one with no area), and its area. */
function faceNormals(pos, tris) {
  const n = tris.length / 3;
  const normal = new Float64Array(n * 3);
  const area = new Float64Array(n);
  for (let t = 0; t < n; t++) {
    const [a, b, c] = [tris[t * 3] * 3, tris[t * 3 + 1] * 3, tris[t * 3 + 2] * 3];
    const ux = pos[b] - pos[a];
    const uy = pos[b + 1] - pos[a + 1];
    const uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a];
    const vy = pos[c + 1] - pos[a + 1];
    const vz = pos[c + 2] - pos[a + 2];
    const x = uy * vz - uz * vy;
    const y = uz * vx - ux * vz;
    const z = ux * vy - uy * vx;
    const l = Math.hypot(x, y, z);
    area[t] = l / 2;
    const longest = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(vx - ux, vy - uy, vz - uz));
    // (a sliver has no normal: fights neither asks it nor meets it)
    if (l > 1e-12 && l / longest > SLIVER) normal.set([x / l, y / l, z / l], t * 3);
  }
  return { normal, area };
}

/** Whether point q lies inside triangle t (by its barycentric coordinates, each at least -tol of the whole). */
function inside(pos, tris, t, q, tol) {
  const [a, b, c] = [tris[t * 3] * 3, tris[t * 3 + 1] * 3, tris[t * 3 + 2] * 3];
  const v0 = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]];
  const v1 = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]];
  const v2 = [q[0] - pos[a], q[1] - pos[a + 1], q[2] - pos[a + 2]];
  const dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  const d00 = dot(v0, v0);
  const d01 = dot(v0, v1);
  const d02 = dot(v0, v2);
  const d11 = dot(v1, v1);
  const d12 = dot(v1, v2);
  const den = d00 * d11 - d01 * d01;
  if (den <= 0) return false;
  const u = (d11 * d02 - d01 * d12) / den;
  const v = (d00 * d12 - d01 * d02) / den;
  return u >= -tol && v >= -tol && u + v <= 1 + tol;
}

const SAMPLES = [
  [1 / 3, 1 / 3, 1 / 3],
  [0.6, 0.2, 0.2],
  [0.2, 0.6, 0.2],
  [0.2, 0.2, 0.6],
];

/**
 * Faces that fight for depth: parallel (to within srlib's 14 degrees), overlapping, and under MIN_GAP apart along the
 * normal, at ANY distance under it, nought included. Two faces facing apart, each drawn from one side only, never both
 * show; any other pair does. This is srlib.check_clearance read from the file, with the one case it misses: its rays
 * start a hair off the face and go away from it, so a face lying exactly in another (a duplicate, two boxes sharing a
 * side) is behind both rays and passes. Returns the pairs of nodes, worst first.
 */
export function fights(s, { across = false } = {}) {
  const { pos, tris, owner, material, mats, names } = s;
  // (`across`: only between two models put together, `s.model` saying whose each triangle is: tools/site-audit.mjs)
  const model = s.model;
  const { normal } = faceNormals(pos, tris);
  const query = tree(pos, tris);
  const twoSided = (t) => material[t] >= 0 && mats[material[t]]?.doubleSided === true;
  const found = new Map();
  const p = [0, 0, 0];
  const q = [0, 0, 0];
  const n = tris.length / 3;
  for (let t = 0; t < n; t++) {
    const nx = normal[t * 3];
    const ny = normal[t * 3 + 1];
    const nz = normal[t * 3 + 2];
    if (nx === 0 && ny === 0 && nz === 0) continue;
    const [a, b, c] = [tris[t * 3] * 3, tris[t * 3 + 1] * 3, tris[t * 3 + 2] * 3];
    for (const [wa, wb, wc] of SAMPLES) {
      for (let k = 0; k < 3; k++) p[k] = pos[a + k] * wa + pos[b + k] * wb + pos[c + k] * wc;
      query(p, MIN_GAP, (u) => {
        if (u === t || (across && model[u] === model[t])) return;
        const mx = normal[u * 3];
        const my = normal[u * 3 + 1];
        const mz = normal[u * 3 + 2];
        const d = nx * mx + ny * my + nz * mz;
        if (Math.abs(d) < PARALLEL) return;
        if (d < 0 && !twoSided(t) && !twoSided(u)) return;
        if (layerOf(mats[material[t]]?.name) !== layerOf(mats[material[u]]?.name)) return;
        // along t's normal from p to u's plane
        const o = tris[u * 3] * 3;
        const s = (mx * (pos[o] - p[0]) + my * (pos[o + 1] - p[1]) + mz * (pos[o + 2] - p[2])) / d;
        if (Math.abs(s) >= MIN_GAP) return;
        q[0] = p[0] + nx * s;
        q[1] = p[1] + ny * s;
        q[2] = p[2] + nz * s;
        if (!inside(pos, tris, u, q, 1e-6)) return;
        const pair = [names[owner[t]], names[owner[u]]].sort();
        const mat = [mats[material[t]]?.name ?? '-', mats[material[u]]?.name ?? '-'].sort();
        const key = pair.join(' / ') + ' (' + mat.join(' / ') + ')';
        const was = found.get(key);
        const gap = Math.abs(s);
        if (!was) found.set(key, { pair, materials: mat, samples: 1, gap, at: p.map((v) => +v.toFixed(3)) });
        else {
          was.samples++;
          if (gap < was.gap) Object.assign(was, { gap, at: p.map((v) => +v.toFixed(3)) });
        }
      });
    }
  }
  return [...found.values()].sort((x, y) => x.gap - y.gap || y.samples - x.samples);
}

/**
 * Surfaces turned the wrong way, which a single-sided material does not draw, so that one sees through them: within
 * each mesh the corners are welded by place (10 microns) and each edge two faces share must be walked one way by one
 * and the other way by the other (a face that walks it the same way as its neighbour is turned over), and a piece that
 * is closed must enclose a positive volume (a closed piece with a negative one is inside out). A face whose corners'
 * normals all point against its own winding is lit from behind. Returns, per node, what is wrong and how much.
 */
export function windings(s) {
  const { pos, tris, owner, material, mats, names, vnormal } = s;
  const { normal, area } = faceNormals(pos, tris);
  const twoSided = (t) => material[t] >= 0 && mats[material[t]]?.doubleSided === true;
  const byNode = new Map();
  for (let t = 0; t < tris.length / 3; t++) {
    if (!byNode.has(owner[t])) byNode.set(owner[t], []);
    byNode.get(owner[t]).push(t);
  }
  const out = [];
  for (const [node, list] of byNode) {
    const single = list.filter((t) => !twoSided(t) && area[t] > 1e-12);
    if (!single.length) continue;
    // weld
    const id = new Map();
    const weld = (v) => {
      const key = Math.round(pos[v * 3] * 1e5) + ',' + Math.round(pos[v * 3 + 1] * 1e5) + ',' + Math.round(pos[v * 3 + 2] * 1e5);
      let w = id.get(key);
      if (w === undefined) id.set(key, (w = id.size));
      return w;
    };
    const corner = single.map((t) => [weld(tris[t * 3]), weld(tris[t * 3 + 1]), weld(tris[t * 3 + 2])]);
    const edges = new Map();
    corner.forEach((c, f) => {
      for (let k = 0; k < 3; k++) {
        const [i, j] = [c[k], c[(k + 1) % 3]];
        if (i === j) continue;
        const key = i < j ? i * 4294967296 + j : j * 4294967296 + i;
        let e = edges.get(key);
        if (!e) edges.set(key, (e = []));
        e.push([f, i < j ? 1 : -1]);
      }
    });
    // pieces joined across edges walked both ways by exactly two faces
    const parent = Int32Array.from(single, (_, i) => i);
    const find = (x) => {
      while (parent[x] !== x) x = parent[x] = parent[parent[x]];
      return x;
    };
    let turned = 0;
    let turnedArea = 0;
    const open = new Set();
    for (const e of edges.values()) {
      if (e.length !== 2) {
        for (const [f] of e) open.add(find(f));
        continue;
      }
      if (e[0][1] === e[1][1]) {
        turned++;
        turnedArea += Math.min(area[single[e[0][0]]], area[single[e[1][0]]]);
        open.add(find(e[0][0]));
        open.add(find(e[1][0]));
        continue;
      }
      parent[find(e[0][0])] = find(e[1][0]);
    }
    // (open was gathered before every union: settle it on the final roots)
    const openRoots = new Set();
    for (const e of edges.values()) if (e.length !== 2 || e[0][1] === e[1][1]) for (const [f] of e) openRoots.add(find(f));
    const volume = new Map();
    const pieceArea = new Map();
    corner.forEach((c, f) => {
      const r = find(f);
      const t = single[f];
      const [a, b, d] = [tris[t * 3] * 3, tris[t * 3 + 1] * 3, tris[t * 3 + 2] * 3];
      // signed volume of the tetrahedron from the origin
      const v =
        (pos[a] * (pos[b + 1] * pos[d + 2] - pos[b + 2] * pos[d + 1]) -
          pos[a + 1] * (pos[b] * pos[d + 2] - pos[b + 2] * pos[d]) +
          pos[a + 2] * (pos[b] * pos[d + 1] - pos[b + 1] * pos[d])) /
        6;
      volume.set(r, (volume.get(r) ?? 0) + v);
      pieceArea.set(r, (pieceArea.get(r) ?? 0) + area[t]);
    });
    let insideOut = 0;
    let insideOutArea = 0;
    for (const [r, v] of volume) {
      if (openRoots.has(r)) continue;
      if (v < -1e-9) {
        insideOut++;
        insideOutArea += pieceArea.get(r);
      }
    }
    let backlit = 0;
    let backlitArea = 0;
    for (const t of single) {
      let against = 0;
      for (let k = 0; k < 3; k++) {
        const v = tris[t * 3 + k] * 3;
        const dot = vnormal[v] * normal[t * 3] + vnormal[v + 1] * normal[t * 3 + 1] + vnormal[v + 2] * normal[t * 3 + 2];
        if (dot < -0.2) against++;
      }
      if (against === 3 && area[t] > 1e-7) {
        backlit++;
        backlitArea += area[t];
      }
    }
    if (turned || insideOut || backlitArea > 1e-5)
      out.push({
        node: names[node],
        turned,
        turnedArea: +turnedArea.toFixed(4),
        insideOut,
        insideOutArea: +insideOutArea.toFixed(4),
        backlit,
        backlitArea: +backlitArea.toFixed(4),
      });
  }
  return out;
}

/** The materials drawn see-through (blended, cut by alpha, or less than opaque), with the nodes that wear them. */
export function seeThrough(s) {
  const { gltf, mats } = s;
  const worn = new Map();
  gltf.nodes.forEach((node) => {
    if (node.mesh === undefined) return;
    for (const p of gltf.meshes[node.mesh].primitives) {
      const m = mats[p.material];
      if (!m) continue;
      const alpha = m.pbrMetallicRoughness?.baseColorFactor?.[3] ?? 1;
      if (m.alphaMode === 'BLEND' || m.alphaMode === 'MASK' || alpha < 1) {
        if (!worn.has(m.name)) worn.set(m.name, { material: m.name, mode: m.alphaMode ?? 'OPAQUE', alpha, nodes: new Set() });
        worn.get(m.name).nodes.add(node.name);
      }
    }
  });
  return [...worn.values()].map((w) => ({
    ...w,
    nodes: [...w.nodes].sort(),
    allowed: Object.keys(SEE_THROUGH).find((k) => w.material.startsWith(k)) ?? null,
  }));
}

/** Triangles, the box, the named nodes, the degenerate faces and anything not a number, of one level. */
export function shape(s) {
  const { pos, tris, names, gltf } = s;
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  let nan = 0;
  for (let k = 0; k < pos.length; k += 3) {
    if (!Number.isFinite(pos[k]) || !Number.isFinite(pos[k + 1]) || !Number.isFinite(pos[k + 2])) {
      nan++;
      continue;
    }
    for (let a = 0; a < 3; a++) {
      lo[a] = Math.min(lo[a], pos[k + a]);
      hi[a] = Math.max(hi[a], pos[k + a]);
    }
  }
  const { area } = faceNormals(pos, tris);
  let degenerate = 0;
  for (const a of area) if (a <= 1e-12) degenerate++;
  const empty = gltf.nodes.filter((n) => n.mesh !== undefined && !gltf.meshes[n.mesh].primitives.length).map((n) => n.name);
  return { triangles: tris.length / 3, lo, hi, names: new Set(names), nan, degenerate, empty };
}

/** Audit one model at every level: what is wrong with it, as findings with a kind each. */
export async function auditModel({ file, levels }) {
  const findings = [];
  const shapes = [];
  for (const [level, path] of levels.entries()) {
    if (!existsSync(at(path))) {
      findings.push({ kind: 'missing-level', level, detail: path + ' is not there' });
      shapes.push(null);
      continue;
    }
    const s = await soup(path);
    const sh = shape(s);
    shapes.push(sh);
    if (sh.nan) findings.push({ kind: 'not-a-number', level, detail: sh.nan + ' corners' });
    if (sh.empty.length) findings.push({ kind: 'empty-mesh', level, detail: sh.empty.join(', ') });
    for (const f of fights(s)) findings.push({ kind: 'z-fight', level, detail: f });
    for (const w of windings(s)) findings.push({ kind: 'winding', level, detail: w });
    for (const t of seeThrough(s)) if (!t.allowed) findings.push({ kind: 'see-through', level, detail: t });
  }
  const [full, ...coarse] = shapes;
  if (full)
    coarse.forEach((c, i) => {
      if (!c) return;
      const level = i + 1;
      const finer = shapes[i];
      if (finer && c.triangles > finer.triangles)
        findings.push({ kind: 'level-not-coarser', level, detail: { triangles: c.triangles, finer: finer.triangles } });
      if (full.triangles > THIN.over && c.triangles > THIN.share[i] * full.triangles)
        findings.push({
          kind: 'level-thin',
          level,
          detail: { triangles: c.triangles, full: full.triangles, most: Math.floor(THIN.share[i] * full.triangles) },
        });
      const size = Math.max(...full.hi.map((h, a) => h - full.lo[a]));
      const slack = Math.max(BOX_SLACK.metres, BOX_SLACK.share * size);
      const off = Math.max(...full.lo.map((v, a) => Math.abs(v - c.lo[a])), ...full.hi.map((v, a) => Math.abs(v - c.hi[a])));
      if (off > slack)
        findings.push({
          kind: 'level-box',
          level,
          detail: { off: +off.toFixed(3), slack: +slack.toFixed(3), full: [full.lo, full.hi], level: [c.lo, c.hi] },
        });
    });
  return {
    file,
    findings,
    triangles: shapes.map((s) => s?.triangles ?? null),
    bytes: levels.map((l) => (existsSync(at(l)) ? statSync(at(l)).size : null)),
  };
}

// A worker of the test's pool (tests/models.test.mjs): audits each model it is sent and sends back what it found.
if (!isMainThread && workerData?.audit) {
  parentPort.on('message', async (m) =>
    parentPort.postMessage(JSON.parse(JSON.stringify(await auditModel(m), (_, v) => (v instanceof Set ? [...v] : v)))),
  );
}

if (isMainThread && import.meta.url === 'file://' + process.argv[1]) {
  const args = process.argv.slice(2);
  const jsonAt = args.indexOf('--json');
  const json = jsonAt >= 0 ? args.splice(jsonAt, 2)[1] : null;
  const baseAt = args.indexOf('--baseline');
  if (baseAt >= 0) {
    const was = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : null;
    const now = {};
    for (const f of args.slice(baseAt + 1))
      for (const r of JSON.parse(readFileSync(f, 'utf8'))) if (r.findings.length) now[r.file] = r.findings.length;
    for (const [k, v] of Object.entries(now))
      if (was && !(v <= (was[k] ?? 0)))
        throw new Error(`${k}: ${v} findings, the baseline allows ${was[k] ?? 0}: fix it, the baseline only goes down`);
    writeFileSync(BASELINE, `${JSON.stringify(Object.fromEntries(Object.entries(now).sort()), null, 1)}\n`);
    process.stdout.write(`baseline: ${Object.keys(now).length} models still to put right\n`);
    process.exit(0);
  }
  const dirAt = args.indexOf('--dir');
  if (dirAt >= 0) readFrom(args.splice(dirAt, 2)[1]);
  const shardAt = args.indexOf('--shard');
  const [part, parts] = shardAt >= 0 ? args.splice(shardAt, 2)[1].split('/').map(Number) : [0, 1];
  const match = args[0] ? new RegExp(args[0]) : null;
  const all = [];
  for (const m of models(match).filter((_, i) => i % parts === part)) {
    const t0 = performance.now();
    const r = await auditModel(m);
    all.push(r);
    const kinds = {};
    for (const f of r.findings) kinds[f.kind] = (kinds[f.kind] ?? 0) + 1;
    process.stdout.write(
      relative('public/models', r.file) +
        '  ' +
        r.triangles.join('/') +
        ' tris  ' +
        (performance.now() - t0).toFixed(0) +
        ' ms  ' +
        (Object.keys(kinds).length ? JSON.stringify(kinds) : 'ok') +
        '\n',
    );
  }
  if (json)
    writeFileSync(
      json,
      JSON.stringify(all, (k, v) => (v instanceof Set ? [...v] : v), 1),
    );
  process.exitCode = all.some((r) => r.findings.length) ? 1 : 0;
}
