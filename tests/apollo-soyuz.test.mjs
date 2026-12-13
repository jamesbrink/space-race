import assert from 'node:assert/strict';
import { test } from 'node:test';
import { flight } from '../missions/usa/apollo/flights/apollo-soyuz/flight.ts';
import { flight as soyuz } from '../missions/ussr/soyuz/flights/soyuz-19/flight.ts';
import { lacks, plinths } from '../src/app/address.ts';
import { craftNodes, headingsOf, keyFigures } from '../src/app/lineup/row.ts';
import { assertAdapterClearance, assertEnclosureClearance } from './apollo-adapter-clearance.mjs';
import { framesOf } from './glb.mjs';

const [stack] = flight.models;
const airlock = ['DockingModule', 'DockingModuleGasSupply', 'CompatibleDockingSystem', 'DockingModuleExperiments', 'DockingModuleInterior'];
const electronics = ['ASTPExperimentControls', 'ASTPVideoRecorder'];

test('the Apollo–Soyuz Gallery gives DM-2 its own plinth and the spacecraft row shows CSM-111', () => {
  assert.equal(lacks(flight, 'gallery'), null);
  assert.equal(lacks(flight, 'site'), null);
  assert.ok(lacks(flight, 'fly'));
  assert.deepEqual(
    stack.seats.map((seat) => seat.label),
    ['Stafford’s left couch', 'Brand’s centre couch', 'Slayton’s right couch'],
  );
  const frames = framesOf(new URL(`../public/${stack.url}`, import.meta.url));
  const craft = craftNodes(headingsOf(stack), (node) => frames.box(node)?.lo[1]);
  for (const node of ['CommandModule', 'ServiceModule', 'DockingProbe', ...electronics]) assert.ok(craft.includes(node), node);
  for (const node of [...airlock, 'LaunchEscape', 'SpacecraftAdapter', 'DockingModuleCradle']) assert.ok(!craft.includes(node), node);
  const plinth = plinths(stack).find((p) => p.nodes?.includes('DockingModule'));
  for (const node of airlock) assert.ok(plinth.nodes.includes(node), node);
  assert.ok(!plinth.nodes.includes('DockingModuleCradle'));
});

test('Pad 39B opens for all three Apollo–Soyuz crew members to board CSM-111', () => {
  assert.deepEqual(flight.site.zone, { name: 'EDT', utcOffset: -4 });
  assert.equal(flight.opens.model, 'pad');
  const crew = flight.models.filter((model) => model.walker);
  assert.deepEqual(
    crew.map((model) => model.name),
    ['Stafford', 'Brand', 'Slayton'],
  );
  assert.deepEqual(
    stack.seats.map((seat) => seat.figure),
    crew.map((model) => model.id),
  );
  for (const seat of stack.seats) assert.equal(seat.open[0], flight.opens.at);
});

test('the Lineup compares the launch mass and the CSM’s own mass, excluding DM-2', () => {
  const figures = new Map(keyFigures(flight).map((figure) => [figure.slot, figure]));
  assert.equal(figures.get('liftoff').value, 600000);
  assert.equal(figures.get('craftMass').value, 12904.5);
  assert.match(figures.get('liftoff').note, /preflight/);
});

for (const level of ['', '.lod1', '.lod2']) {
  test(`SA-210's adapter clears Apollo and DM-2 throughout extraction at ${level || 'full detail'}`, async () => {
    const file = new URL(`../public/${stack.url.replace('.glb', level + '.glb')}`, import.meta.url);
    const frames = framesOf(file);
    for (const node of [...airlock, ...electronics, 'DockingModuleCradle', 'InstrumentUnitEquipment', 'HighGainAntenna'])
      assert.ok(frames.point(node), node);
    assert.ok(Math.abs(frames.box('LaunchEscape').hi[1] - 2681.859 * 0.0254) < 0.02);
    await assertAdapterClearance(stack, ['ServiceEngine', 'HighGainAntenna', ...airlock], level);
    await assertEnclosureClearance(stack, ['ServiceEngine', 'HighGainAntenna'], airlock, level);
    if (!level) {
      await assertEnclosureClearance(stack, ['DockingModule'], ['DockingModuleInterior'], level);
      await assertEnclosureClearance(stack, ['CrewCouches', 'CabinStructure', 'CabinEquipmentBays'], electronics, level);
    }
  });
}

test('both records place the two captures and releases at the same instants on different launch clocks', () => {
  const instants = (f) => new Set(f.timeline.map(({ t }) => new Date(Date.parse(f.launch) + t * 1000).toISOString()));
  for (const record of [flight, soyuz]) {
    const events = instants(record);
    for (const time of ['1975-07-17T16:09:09.000Z', '1975-07-19T12:03:20.000Z', '1975-07-19T12:33:39.000Z', '1975-07-19T15:26:12.000Z'])
      assert.ok(events.has(time), record.id + ' ' + time);
  }
  assert.equal(Date.parse(flight.launch) - Date.parse(soyuz.launch), 7.5 * 3600000);
});
