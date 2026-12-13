import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Matrix4, Triangle, Vector3 } from 'three';
import { flight } from '../missions/ussr/vostok/flights/vostok-2/flight.ts';
import { readGlb } from '../tools/glb-geometry.mjs';

// The seven dated pads share the LAZ. Each outer tyre encloses a disc at its tread
// centre. Even a single large floor triangle can cross it without a vertex inside.
for (const level of ['', '.lod1', '.lod2']) {
  test(`Site 1 bus${level}: the body clears all four wheel wells`, async () => {
    const pad = flight.models.find((m) => m.id === 'pad');
    const { gltf, frames, triangles } = await readGlb(new URL(`../public/${pad.url.replace('.glb', `${level}.glb`)}`, import.meta.url));
    const body = gltf.nodes.findIndex((n) => n.name === 'Bus_Away');
    const local = new Matrix4().fromArray(frames[body]).invert();
    const point = new Vector3(),
      face = new Triangle();
    const children = gltf.nodes[body].children;
    const hubs = children
      .filter((i) => gltf.nodes[i].name.includes('Wheel'))
      .map((i) => {
        const hub = new Vector3().setFromMatrixPosition(new Matrix4().fromArray(frames[i])).applyMatrix4(local);
        if (gltf.nodes[i].name.includes('_Wheel_')) hub.z += Math.sign(hub.z) * 0.16;
        return hub;
      });
    assert.equal(hubs.length, 4);
    let checked = 0;
    for (const i of [body, ...children]) {
      if (gltf.nodes[i].name.includes('Wheel')) continue;
      const frame = new Matrix4().multiplyMatrices(local, new Matrix4().fromArray(frames[i]));
      for (const { positions, indices } of triangles(i))
        for (let k = 0; k < indices.length; k += 3) {
          face.a.fromArray(positions, 3 * indices[k]).applyMatrix4(frame);
          face.b.fromArray(positions, 3 * indices[k + 1]).applyMatrix4(frame);
          face.c.fromArray(positions, 3 * indices[k + 2]).applyMatrix4(frame);
          // Scale the axle dimension so the clearance test fits within the tyre width.
          for (const p of [face.a, face.b, face.c]) p.z *= 5;
          for (const hub of hubs) {
            const centre = hub.clone();
            centre.z *= 5;
            face.closestPointToPoint(centre, point);
            assert.ok(point.distanceTo(centre) > 0.52, `${gltf.nodes[i].name} crosses wheel at ${hub.toArray()}`);
          }
          checked++;
        }
    }
    assert.ok(checked > 0);
  });
}
