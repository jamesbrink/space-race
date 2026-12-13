// Where a flight's models stand together: the per-model audit (tools/model-audit.mjs) holds each GLB to itself, and
// cannot see two models fighting for depth where the page stands them at once: a vehicle on its pad, the pad inside its
// place's own model (Flight.surroundings), the place's neighbours round it (viewer/around.ts: the Cape's other
// complexes, Tyuratam's Site 2), a crew figure on the apron. For every flight with a site this assembles every model the
// page puts in the site's scene, each at its level 0, posed as the page poses it when the site opens (ModelDef.position,
// rotationY, attitude; the flight's absent nodes; its moves on the slider and the clock at the opening instant), and
// reports the faces that fight BETWEEN two models (model-audit.mjs `fights`, across). What is not here: the procedural
// land and plants (land.ts, flora.ts; laid.ts's layers are kept apart by the GPU in any case), a place's procedural
// scenery (the Cape's far complexes and lighthouse, drawn from boxes in code), a figure seated in its couch, and the
// Moon's surface (its ground is a height grid, not a GLB, and the LM and the crew stand metres apart on it).
//   node tools/site-audit.mjs                 every flight with a site: a line each, then each fight; exit 1 if any
//   node tools/site-audit.mjs <regex>         the flights whose id matches
//   node tools/site-audit.mjs --json <file>   the whole finding, kept
//   node tools/site-audit.mjs --shard i/n     every n-th flight from the i-th, to run n at once
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { readGlb } from './glb-geometry.mjs';
import { fights, MIN_GAP } from './model-audit.mjs';

const root = join(import.meta.dirname, '..');

/** A GLB's nodes as three.js objects named as the page's loader names them (collision-bake.mjs `hierarchy`): what explode.ts moves. */
function hierarchy(gltf) {
  const used = new Set();
  const objects = [];
  const named = (raw) => {
    const name = THREE.PropertyBinding.sanitizeNodeName(raw ?? '');
    if (!used.has(name)) {
      used.add(name);
      return name;
    }
    for (let i = 1; ; i++)
      if (!used.has(`${name}_${i}`)) {
        used.add(`${name}_${i}`);
        return `${name}_${i}`;
      }
  };
  const read = (index) => {
    const node = gltf.nodes[index];
    const object = new THREE.Group();
    object.name = named(node.name);
    if (node.matrix) object.matrix.fromArray(node.matrix).decompose(object.position, object.quaternion, object.scale);
    else {
      if (node.translation) object.position.fromArray(node.translation);
      if (node.rotation) object.quaternion.fromArray(node.rotation);
      if (node.scale) object.scale.fromArray(node.scale);
    }
    Object.assign(object.userData, node.extras ?? {});
    objects[index] = object;
    for (const child of node.children ?? []) object.add(read(child));
    return object;
  };
  const scene = new THREE.Group();
  for (const index of gltf.scenes[gltf.scene ?? 0].nodes) scene.add(read(index));
  return { scene, objects };
}

/** One model's GLB, read once a run (a place's GLB stands at many of its flights). */
const glbs = new Map();
const glbOf = (url) => {
  if (!glbs.has(url)) glbs.set(url, readGlb(join(root, 'public', url)));
  return glbs.get(url);
};

/** Triangles of many models in one frame, which `fights` takes as one model's with `model` saying whose each is. */
class Soup {
  pos = [];
  tris = [];
  owner = [];
  material = [];
  model = [];
  names = [];
  mats = [];
  /** Each model's label, and its box in the site's frame. */
  labels = [];
  boxes = [];
  /** Each drawn node's box in the site's frame, and whose it is. */
  nodeBoxes = [];

  /** A model's meshes, each node carried by `frames[i]` (a THREE.Matrix4 into the site's frame; none: not drawn). */
  add(label, glb, frames) {
    const m = this.labels.length;
    this.labels.push(label);
    const box = new THREE.Box3();
    const nodeBase = this.names.length;
    const matBase = this.mats.length;
    this.names.push(...glb.gltf.nodes.map((n) => `${label}/${n.name ?? '?'}`));
    this.mats.push(...(glb.gltf.materials ?? []));
    const v = new THREE.Vector3();
    glb.gltf.nodes.forEach((node, i) => {
      const frame = frames[i];
      if (node.mesh === undefined || !frame) return;
      const mirrored = frame.determinant() < 0;
      const own = new THREE.Box3();
      this.nodeBoxes.push({ box: own, model: m, node: nodeBase + i });
      for (const prim of glb.triangles(i)) {
        const base = this.pos.length / 3;
        const p = prim.positions;
        for (let k = 0; k < p.length; k += 3) {
          v.set(p[k], p[k + 1], p[k + 2]).applyMatrix4(frame);
          this.pos.push(v.x, v.y, v.z);
          box.expandByPoint(v);
          own.expandByPoint(v);
        }
        for (let k = 0; k < prim.indices.length; k += 3) {
          const [a, b, c] = [prim.indices[k], prim.indices[k + 1], prim.indices[k + 2]];
          this.tris.push(base + a, base + (mirrored ? c : b), base + (mirrored ? b : c));
          this.owner.push(nodeBase + i);
          this.material.push(prim.material === undefined ? -1 : matBase + prim.material);
          this.model.push(m);
        }
      }
    });
    this.boxes.push(box);
  }

  /**
   * What `fights` is given: only the triangles that reach into a node of another model (its box, a millimetre more), so
   * a pad's thousands of faces away from the vehicle, and a place's buildings away from the pad, are not asked at all.
   */
  near() {
    const pos = Float64Array.from(this.pos);
    // each node's boxes of other models' nodes that it meets: swept along x
    const boxes = this.nodeBoxes.filter((b) => !b.box.isEmpty()).sort((a, b) => a.box.min.x - b.box.min.x);
    const partners = new Map();
    for (let i = 0; i < boxes.length; i++) {
      const a = boxes[i];
      for (let j = i + 1; j < boxes.length && boxes[j].box.min.x <= a.box.max.x + MIN_GAP; j++) {
        const b = boxes[j];
        if (a.model === b.model || !a.box.clone().expandByScalar(MIN_GAP).intersectsBox(b.box)) continue;
        for (const [x, y] of [
          [a, b],
          [b, a],
        ]) {
          if (!partners.has(x.node)) partners.set(x.node, []);
          partners.get(x.node).push(y.box.clone().expandByScalar(MIN_GAP));
        }
      }
    }
    const keep = [];
    const lo = [0, 0, 0];
    const hi = [0, 0, 0];
    for (let t = 0; t < this.tris.length / 3; t++) {
      const near = partners.get(this.owner[t]);
      if (!near) continue;
      for (let a = 0; a < 3; a++) {
        const x = pos[this.tris[t * 3] * 3 + a];
        const y = pos[this.tris[t * 3 + 1] * 3 + a];
        const z = pos[this.tris[t * 3 + 2] * 3 + a];
        lo[a] = Math.min(x, y, z);
        hi[a] = Math.max(x, y, z);
      }
      if (
        near.some(
          (b) => lo[0] <= b.max.x && hi[0] >= b.min.x && lo[1] <= b.max.y && hi[1] >= b.min.y && lo[2] <= b.max.z && hi[2] >= b.min.z,
        )
      )
        keep.push(t);
    }
    const pick = (from, Type) => Type.from(keep, (t) => from[t]);
    const tris = new Uint32Array(keep.length * 3);
    keep.forEach((t, i) => tris.set([this.tris[t * 3], this.tris[t * 3 + 1], this.tris[t * 3 + 2]], i * 3));
    return {
      pos,
      tris,
      owner: pick(this.owner, Int32Array),
      material: pick(this.material, Int32Array),
      model: pick(this.model, Int32Array),
      names: this.names,
      mats: this.mats,
    };
  }
}

/**
 * The instant the site opens at, and how far along its slider each model without a sequence stands then: the flight's
 * `opens` (liftoff where it says none), and what the section it opens on asks of the others (`ModelDef.with`: stage.ts
 * `section`), a sequence's instant putting the clock there.
 */
function opening(flight) {
  let t = flight.opens?.at ?? 0;
  const on = flight.models.find((m) => m.id === flight.opens?.model) ?? flight.models[0];
  const apart = new Map();
  for (const w of on?.with ?? []) {
    const other = flight.models.find((m) => m.id === w.model);
    if (!other) continue;
    if ('at' in w && other.sequence) t = w.at;
    if ('exploded' in w && !other.sequence) apart.set(other.id, w.exploded);
  }
  return { t, apart };
}

/** A model of the flight posed as the page has it at `t`: each node's matrix into the site's frame, null where not drawn. */
async function posed(def, t, apart) {
  const glb = await glbOf(def.url);
  const { scene, objects } = hierarchy(glb.gltf);
  // where the flight stands it (stage.ts `load`): placed, turned, and tipped as it came to rest
  const place = new THREE.Group();
  place.position.set(...(def.position ?? [0, 0, 0]));
  place.rotation.y = def.rotationY ?? 0;
  if (def.attitude) place.rotation.set(def.attitude.roll, def.rotationY ?? 0, def.attitude.pitch, 'YZX');
  place.add(scene);
  // what is not drawn where it stands (merge.ts `absent`)
  const gone = new Set(def.absent ?? []);
  const { Exploder } = await import('../src/viewer/explode.ts');
  const { sliderAt } = await import('../src/world/sequence.ts');
  const quiet = console.warn;
  console.warn = () => {};
  try {
    const exploder = new Exploder(scene, def.parts);
    exploder.set(def.sequence ? sliderAt(def.sequence, t) : (apart.get(def.id) ?? 0));
    exploder.clock(t);
  } finally {
    console.warn = quiet;
  }
  place.updateMatrixWorld(true);
  const drawn = (i) => {
    for (let j = i; j >= 0; j = glb.parents[j]) if (gone.has(objects[j].name)) return false;
    return true;
  };
  return { glb, frames: objects.map((o, i) => (drawn(i) ? o.matrixWorld.clone() : null)) };
}

/**
 * What stands round the place beyond its own model (around.ts), each thing where the place's ground puts it on the
 * flight's day (viewer/scenery/ground.ts `groundPlace`): laid out on the compass round the pad, on the land's relief,
 * and turned as one to lie round the pad model. Each is a model of its own: [label, glb, frames].
 */
async function round(flight) {
  const { ensureGround } = await import('../src/viewer/scenery/places.ts');
  const spec = await ensureGround(flight.site.place.name);
  if (!spec?.scenery) return [];
  const { compassAt } = await import('../src/viewer/scenery/compass.ts');
  const { dayOf } = await import('../src/viewer/day.ts');
  const day = dayOf({ site: flight.site, launch: flight.launch, weather: flight.weather });
  const compass = compassAt(flight.site);
  const land = spec.land(day, compass);
  const heightAt = (x, z) => land.relief(x, z);
  const groundY = flight.site.grade.value;
  const built = spec.scenery({ compass, day, land: { heightAt }, groundAt: (x, z) => groundY + heightAt(x, z) });
  const turn = new THREE.Matrix4().makeRotationY(compass.turn);
  const out = [];
  for (const around of built.levels) {
    if (!around.made) continue;
    const { url, things } = around.made;
    const glb = await glbOf(url);
    const { scene, objects } = hierarchy(glb.gltf);
    scene.updateMatrixWorld(true);
    around.group.updateMatrixWorld(true);
    const into = new THREE.Matrix4().multiplyMatrices(turn, around.group.matrixWorld);
    const frames = objects.map(() => null);
    for (const thing of things) {
      const node = scene.getObjectByName(thing.node);
      if (!node) continue;
      thing.place?.(node);
      node.updateWorldMatrix(true, true);
      node.traverse((o) => {
        const i = objects.indexOf(o);
        if (i >= 0) frames[i] = new THREE.Matrix4().multiplyMatrices(into, o.matrixWorld);
      });
    }
    out.push([`around:${url.replace(/^models\//, '')}`, glb, frames]);
  }
  return out;
}

/**
 * Every model the page stands at a flight's site, together in the site's frame (the pad model's, +Y up, metres): the
 * flight as its site has it, the opening instant, and the models' triangles as one soup (`Soup`). Null for a flight with no site.
 */
export async function assemble(whole) {
  const { atSite } = await import('../src/app/address.ts');
  const flight = atSite(whole);
  if (!flight.site) return null;
  const { t, apart } = opening(flight);
  const soup = new Soup();
  for (const def of flight.models) {
    const { glb, frames } = await posed(def, t, apart);
    soup.add(def.id, glb, frames);
  }
  if (flight.surroundings) {
    const glb = await glbOf(flight.surroundings);
    soup.add(
      'surroundings',
      glb,
      glb.frames.map((f) => new THREE.Matrix4().fromArray(f)),
    );
  }
  for (const [label, glb, frames] of await round(flight)) soup.add(label, glb, frames);
  return { flight, t, soup };
}

/** Audit one flight's site: the faces that fight between two of the models that stand there at once. Null for a flight with no site. */
export async function auditSite(whole) {
  const made = await assemble(whole);
  if (!made) return null;
  const { flight, t, soup } = made;
  const s = soup.near();
  const modelOf = (name) => name.slice(0, name.indexOf('/'));
  const findings = fights(s, { across: true }).map((f) => ({
    models: f.pair.map(modelOf),
    nodes: f.pair.map((n) => n.slice(n.indexOf('/') + 1)),
    materials: f.materials,
    gap: f.gap,
    samples: f.samples,
    at: f.at,
  }));
  return { flight: flight.id, t, models: soup.labels, triangles: soup.tris.length / 3, asked: s.tris.length / 3, findings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const jsonAt = args.indexOf('--json');
  const json = jsonAt >= 0 ? args.splice(jsonAt, 2)[1] : null;
  const shardAt = args.indexOf('--shard');
  const [part, parts] = shardAt >= 0 ? args.splice(shardAt, 2)[1].split('/').map(Number) : [0, 1];
  const match = args[0] ? new RegExp(args[0]) : null;
  const { flights } = await import(pathToFileURL(join(root, 'missions/index.ts')).href);
  const all = [];
  const sited = flights.filter((f) => f.site && (!match || match.test(f.id)));
  for (const flight of sited.filter((_, i) => i % parts === part)) {
    const t0 = performance.now();
    const r = await auditSite(flight);
    all.push(r);
    process.stdout.write(
      r.flight +
        '  ' +
        r.models.length +
        ' models, ' +
        r.asked +
        '/' +
        r.triangles +
        ' tris asked  ' +
        ((performance.now() - t0) / 1000).toFixed(1) +
        ' s  ' +
        (r.findings.length ? `${r.findings.length} fights` : 'ok') +
        '\n',
    );
    for (const f of r.findings)
      process.stdout.write(
        '    ' +
          f.models.join(' / ') +
          ': ' +
          f.nodes.join(' / ') +
          ' (' +
          f.materials.join(' / ') +
          ') gap ' +
          (f.gap * 1000).toFixed(3) +
          ' mm, ' +
          f.samples +
          ' samples, at ' +
          f.at.join(', ') +
          '\n',
      );
  }
  if (json) writeFileSync(json, JSON.stringify(all, null, 1));
  process.exitCode = all.some((r) => r.findings.length) ? 1 : 0;
}
