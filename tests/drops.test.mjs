// What each flight lets go (`Flight.flies.drops`), on every flight flown on the orbital deck (src/deck/drops.ts): the record's
// run, the deck's flight from the record's parting, and the live ascent flown by its sequence and by a hand agree on when
// each piece leaves, and nothing the record lets go on the way stays on for want of a step to let it go. One rule, every
// flight: none is named here.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { flights } from '../missions/index.ts';
import { ascentJoints, coastDrops, leftOnAscent } from '../src/deck/drops.ts';
import { clockAt } from '../src/sim/plan.ts';
import { orbitalFlown, orbitalRecord } from '../src/sim/run.ts';
import { sequenceOf } from '../src/sim/staged.ts';
import { stagedPilot, stagedVehicle } from '../src/sim/stagedlive.ts';
import { frameOf } from '../src/world/earthframe.ts';
import { useEphemeris } from '../src/world/ephemeris.ts';
import { siteFrame } from '../src/world/frames.ts';
import { missesOf } from './misses.mjs';
import { part } from './part.mjs';

const DE440 = new Uint8Array(readFileSync(new URL('../public/ephemeris/de440.bin', import.meta.url))).slice().buffer;
const flown = flights.filter((f) => f.plan?.kind === 'orbital' && f.flies && f.site);
assert.ok(flown.length > 30, `only ${flown.length} flights into orbit`);

/** The joint a drop's `on` names (one of several bodies it lets go comes after a slash). */
const jointOf = (d) => d.on?.split('/')[0] ?? '';
/** Two instants the same: both the same number, or both never. */
const same = (a, b) => a === b || (!Number.isFinite(a) && !Number.isFinite(b));

// (a Saturn's are a minute or two of flying: CI deals the flights to runners with tests/staged.test.mjs's, SR_PART; part.mjs)
for (const flight of part(flown)) {
  const plan = flight.plan;
  const seq = sequenceOf(plan);
  const parting = seq.stages.at(-1).sep;
  const site = siteFrame(flight.site);
  const frame = frameOf(flight);
  const sea = flight.site.seaLevel.value;
  /** The steering law the deck flies the live vehicle on: the record's run's (orbitdeck.ts `vehicleOf`). */
  const steering = () => {
    useEphemeris(plan.gravity?.sphere ? DE440 : null);
    return orbitalFlown(flight).ascent.solved;
  };

  test(`${flight.id}: what the record lets go on the launch vehicle is a step its sequence and a hand can take`, () => {
    const v = stagedVehicle(plan, site, frame, sea, steering());
    const steps = new Set(
      v.sequence.map((k) => (k.step.kind === 'drop' ? k.step.id : k.step.kind === 'separate' ? seq.stages[k.step.stage].joint : null)),
    );
    for (const d of flight.flies.drops) {
      const joint = jointOf(d);
      const event = plan.events.find((e) => e.automatic && e.do.some((a) => 'separate' in a && a.separate === joint));
      if (!event || !(clockAt(plan, event) <= parting)) continue;
      assert.ok(
        ascentJoints(plan).has(joint),
        `${d.on}, let go at T+${clockAt(plan, event)} on the launch vehicle, is no joint of its ascent`,
      );
      assert.ok(steps.has(joint), `${d.on}, let go at T+${clockAt(plan, event)} on the launch vehicle, is no step of its sequence`);
    }
  });

  test(`${flight.id}: the deck flown on from the record's parting lets each thing go when the record's run does, and what rides the descent as its body begins it`, () => {
    useEphemeris(plan.gravity?.sphere ? DE440 : null);
    const whole = orbitalFlown(flight);
    const run = orbitalRecord(flight);
    const got = coastDrops(flight, whole.plan ?? plan, whole, { ascent: run.dropped, record: run.dropped, live: null });
    flight.flies.drops.forEach((d, i) => {
      assert.ok(same(got[i], run.dropped[i]), `${d.on ?? d.nodes}: the record's run at T+${run.dropped[i]}, the deck's at T+${got[i]}`);
      if (!d.rides?.length) return;
      const begins = whole.down?.tracks[d.rides[0].body]?.[0]?.t ?? Number.POSITIVE_INFINITY;
      assert.ok(same(run.dropped[i], begins), `${d.on ?? d.nodes} leaves at T+${run.dropped[i]}, its body's descent begins at T+${begins}`);
    });
    // a spacecraft a hand parted later than the record's still lets go what its clock lets go in the coast: as it parts
    const late = { ...whole, ascent: { ...whole.ascent, separation: { ...whole.ascent.separation, t: whole.ascent.separation.t + 60 } } };
    const after = coastDrops(flight, whole.plan ?? plan, late, { ascent: run.dropped, record: run.dropped, live: null });
    flight.flies.drops.forEach((d, i) => {
      if (!Number.isFinite(run.dropped[i]) || ascentJoints(plan).has(jointOf(d))) return;
      assert.ok(Number.isFinite(after[i]), `${d.on ?? d.nodes} never leaves a spacecraft parted a minute late`);
    });
  });

  test(`${flight.id}: flown by its sequence, the live ascent reaches its parting whole and lets go all the record's launch vehicle does when the record's run does; by a hand on time, all of it`, () => {
    useEphemeris(plan.gravity?.sphere ? DE440 : null);
    const run = orbitalRecord(flight);
    const x = steering();
    const joints = ascentJoints(plan);
    for (const sequence of [true, false]) {
      const v = stagedVehicle(plan, site, frame, sea, x);
      const done = new Set();
      let asked = [];
      const pilot = stagedPilot(v, x, site, frame, sea, { guidance: true, sequence, steps: () => asked.splice(0) });
      let s = v.tick(v.start(), {
        pitch: 0,
        yaw: 0,
        roll: 0,
        steps: seq.stages.flatMap((k, i) => (k.from <= 0 ? [{ kind: 'ignite', stage: i }] : [])),
      });
      const until = Math.min(parting, 3000) + 30;
      while (!s.parted && !s.landed && !s.broke && s.t < until) {
        // (a hand on Space as each step comes due, in the sequence's order)
        if (!sequence) {
          const k = v.sequence.findIndex((step, n) => !done.has(n));
          if (k >= 0 && s.t + 1e-9 >= v.sequence[k].at) {
            done.add(k);
            asked.push(v.sequence[k].step);
          }
        }
        s = v.tick(s, pilot);
      }
      // (as flown, G and B on: the record's law and sequence take it whole to its parting, or on into the orbit it keeps it in;
      // where the record's flight went otherwise, an engine failed or control lost (`FlightPlan.planned`), as it did; a breakup
      // in the day's air the record's vehicle did not meet is a miss recorded with its reason, src/sim/misses.ts `aloft`)
      const broke = missesOf(flight.id, 'aloft').breakup;
      if (sequence && !plan.planned && !broke)
        assert.ok(
          !s.broke && !s.landed && (s.parted || parting > 3000),
          `by its sequence: ${s.broke?.text ?? (s.landed ? `down at T+${s.landed.t}` : `not parted by T+${s.t}`)}`,
        );
      if (sequence && broke) assert.ok(s.broke && Math.abs(s.broke.t - broke.by) <= broke.slack, `its recorded breakup at T+${broke.by}`);
      flight.flies.drops.forEach((d, i) => {
        if (!d.on || !joints.has(jointOf(d)) || !(run.dropped[i] <= Math.min(s.t, s.parted?.t ?? Number.POSITIVE_INFINITY))) return;
        const at = leftOnAscent(plan, s, d.on);
        // (a hand presses each step at the sequence's own instant: where the record's came on a condition, a cutoff at a
        // speed, the hand's is its own and only has to come)
        if (sequence)
          assert.ok(
            Math.abs(at - run.dropped[i]) < 2,
            `by its sequence: ${d.on} let go at T+${at}, on the record's run at T+${run.dropped[i]}`,
          );
        else assert.ok(at <= s.t, `by a hand: ${d.on}, let go on the record's run at T+${run.dropped[i]}, still aboard at T+${s.t}`);
      });
    }
  });
}
