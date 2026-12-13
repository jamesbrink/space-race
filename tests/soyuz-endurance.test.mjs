// Run with node --expose-gc --test tests/soyuz-endurance.test.mjs for retained heap measurements.
// Exercise the integrator for the entire elapsed time. No trajectory, drag or manoeuvres are inferred.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { flight } from '../missions/ussr/soyuz/flights/soyuz-9/flight.ts';
import { WGS84_A } from '../src/world/bodies.ts';
import { DEG } from '../src/world/frames.ts';
import { coast, energy, stateOf } from '../src/world/orbit.ts';

test('Soyuz 9 duration fits a continuous J2 coast without retaining a trajectory', (t) => {
  const duration = flight.specs.find((s) => s.label === 'Duration').value;
  assert.equal(duration, flight.timeline.at(-1).t);
  assert.equal(Date.parse(flight.launch) + 1000 * duration, Date.UTC(1970, 5, 19, 11, 58, 55));
  // Siddiqi, Challenge to Apollo, p. 724. Treat the insertion heights as osculating
  // above the equatorial radius. Orientation and phase are arbitrary for this stress test.
  const rp = WGS84_A + 208000;
  const ra = WGS84_A + 220600;
  const initial = stateOf({ a: (rp + ra) / 2, e: (ra - rp) / (ra + rp), i: 51.7 * DEG, node: 0, argp: 0, nu: 0 });
  const start = energy(initial);
  const sample = () => {
    globalThis.gc?.();
    return process.memoryUsage().heapUsed;
  };
  coast(initial, 3600); // warm the integrator before measuring
  let state = initial;
  const baseline = sample();
  let high = baseline;
  for (let time = 0; time < duration; ) {
    const interval = Math.min(6 * 3600, duration - time);
    state = coast(state, interval);
    time += interval;
    assert.ok(Math.abs(energy(state) / start - 1) < 1e-7, `energy drift at ${time} s`);
    if (globalThis.gc) high = Math.max(high, sample());
  }
  if (globalThis.gc) {
    t.diagnostic(`Maximum retained heap increase at six-hour samples over ${duration} s: ${high - baseline} bytes`);
    assert.ok(high - baseline < 4 * 1024 * 1024, 'retained heap grew by 4 MiB');
  }
});
