// The static merging (src/viewer/merge.ts) keeps every node a flight names: a node merged away cannot move, so a part's
// slider moves, its clocked ones (the launch ring's supports and guides falling back at liftoff), its functions and its
// actions must all be among `protectedNames`, on every model of every flight.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { flights } from '../missions/index.ts';
import { protectedNames } from '../src/viewer/merge.ts';

test('every node a part moves, on the slider or on the clock, is kept from merging, on every flight', () => {
  const lost = [];
  let checked = 0;
  for (const flight of flights)
    for (const model of flight.models) {
      const keep = protectedNames(flight, model);
      for (const part of model.parts) {
        const named = [part.node, ...[...(part.moves ?? []), ...(part.clocked ?? [])].map((m) => m.node).filter(Boolean)];
        for (const node of named) {
          checked++;
          if (!keep.has(node)) lost.push(`${flight.id} ${model.id}/${part.node}: ${node}`);
        }
      }
    }
  assert.ok(checked > 0);
  assert.deepEqual(lost, [], `merged away: ${lost.slice(0, 20).join('; ')}`);
});
