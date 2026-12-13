import assert from 'node:assert/strict';
import { test } from 'node:test';
import { flight } from '../missions/usa/skylab/flights/skylab-1/flight.ts';
import { framesOf } from './glb.mjs';

test('SA-513 separates shield failure from the later wing loss and shows the repairs in order', () => {
  assert.deepEqual(flight.crew, []);
  assert.deepEqual(
    flight.timeline.slice(1, 3).map((e) => e.t),
    [63, 593],
  );
  const has = (visit, node) => flight.models.find((m) => m.id === 'visit-' + visit).parts.some((p) => p.node === node);
  for (const visit of [2, 3, 4]) {
    assert.equal(has(visit, 'Parasol'), visit >= 3);
    assert.equal(has(visit, 'TwinPoleSail'), visit === 4);
  }
});
for (const level of ['', '.lod1', '.lod2']) {
  test('SA-513 carries two stowed workshop wings and an axial telescope ' + level, () => {
    const frames = (m) => framesOf(new URL('../public/' + m.url.replace('.glb', level + '.glb'), import.meta.url));
    const stack = frames(flight.models[0]);
    assert.equal(stack.point('SaturnThirdStage'), null);
    const tip = 333.7 * 0.3048;
    for (let i = 1; i <= 4; i++) assert.ok(Math.abs(stack.box('Shroud' + i).hi[1] - tip) < 0.001);
    assert.ok(stack.box('WorkshopSolarWing').hi[0] < 0);
    assert.ok(stack.box('SecondWing').lo[0] > 0);
    assert.ok(stack.box('TelescopeMount').lo[1] > stack.box('DockingAdapter').hi[1]);
    assert.ok(stack.box('TelescopeMount').hi[1] < tip);
    const route = flight.models.find((m) => m.id === 'interior');
    const inside = frames(route);
    const [x, y, z] = inside.point('TransferEyes', [0, 0, route.seats[0].passage.length]);
    const room = inside.box('CrewQuarters');
    assert.ok(Math.hypot(x, z) < 0.001 && y > room.lo[1] && y < room.hi[1]);
  });
}
