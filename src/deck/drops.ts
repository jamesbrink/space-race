import { downOf } from '../sim/descent.ts';
import { coastEvents, shipOf } from '../sim/orbital.ts';
import { clockAt, eventOf, type FlightPlan } from '../sim/plan.ts';
import { type FlownWhole, sequenceOf } from '../sim/staged.ts';
import type { StagedState } from '../sim/stagedlive.ts';
import type { SitedFlight } from '../types.ts';

/**
 * When each of a flight's drops (`Flight.flies.drops`) leaves on the flight the orbital deck flies: what the launch vehicle
 * lets go on its ascent (`leftOnAscent`), and what the spacecraft lets go once it has left it (`coastDrops`). Functions of
 * the deck's state, so that a test holds every flight to them (tests/drops.test.mjs).
 */

/**
 * When the live ascent `s` let go what a drop's `on` names (a joint, or one of several bodies it lets go after a slash):
 * the step's own instant for a drop's joint (`sequenceOf`'s `drops`, by the sequence or a hand), the stage's going for a
 * stage's. Infinity while it is aboard, and for what the ascent does not let go.
 */
export function leftOnAscent(plan: FlightPlan, s: Pick<StagedState, 'drops' | 'stages'>, on: string | undefined): number {
  const joint = on?.split('/')[0];
  if (!joint) return Infinity;
  const seq = sequenceOf(plan);
  if (seq.drops.some((d) => d.joint === joint)) return s.drops[joint] ?? Infinity;
  const stage = seq.stages.findIndex((k) => k.joint === joint);
  return stage >= 0 ? s.stages[stage]!.gone : Infinity;
}

/**
 * The joints a plan's launch vehicle lets go on its ascent: each stage's, and each drop's the record lets go before the
 * last stage parts.
 */
export function ascentJoints(plan: FlightPlan): Set<string | null> {
  const seq = sequenceOf(plan);
  return new Set([...seq.stages.map((s) => s.joint), ...seq.drops.filter((d) => d.at <= seq.stages.at(-1)!.sep).map((d) => d.joint)]);
}

/**
 * When each of the flight's drops leaves on a flight flown on with `plan` from `whole`'s parting: what the ascent let go
 * when `ascent` has it (the run on show's); what the pilot's ejection lets go at the ejection; what the modules' parting
 * lets go then, if before the landing; what rides a descent's body when its track begins; what the live ascent `live` let
 * go on the stack (by the sequence or a hand: `StagedState.drops`), then; anything else the clock lets go at its instant,
 * but not before this flight's spacecraft has left its launch vehicle (the record's let go after its parting what a hand
 * may part later) nor after the landing; and what the plan has no event for, when the record's run (`record`) has it.
 */
export function coastDrops(
  flight: SitedFlight,
  plan: FlightPlan,
  whole: FlownWhole,
  runs: { ascent: readonly number[]; record: readonly number[]; live: Readonly<Record<string, number>> | null },
): number[] {
  const parting = coastEvents(plan).parting;
  const parts = new Set(parting?.do.flatMap((a) => ('separate' in a ? [a.separate] : [])));
  const ejection = eventOf(plan, downOf(plan)?.ejection ?? '');
  const ejects = new Set(ejection?.do.flatMap((a) => ('separate' in a ? [a.separate] : [])));
  const first = downOf(plan)?.bodies[0]?.id ?? '';
  const landed = whole.down?.landed[first]?.at ?? Infinity;
  const ascent = ascentJoints(plan);
  return flight.flies!.drops.map((d, i) => {
    const joint = d.on?.split('/')[0] ?? '';
    if (d.on && ascent.has(joint)) return runs.ascent[i]!;
    if (d.on && ejects.has(d.on) && whole.down) return whole.down.ejected;
    if (d.on && parts.has(d.on)) {
      const t = shipOf(plan).parted;
      return t < landed ? t : Infinity;
    }
    if (d.rides?.length) return whole.down?.tracks[d.rides[0]!.body]?.[0]?.t ?? Infinity;
    const live = runs.live?.[joint];
    if (live !== undefined && Number.isFinite(live)) return live;
    const event = plan.events.find((e) => e.do.some((a) => 'separate' in a && a.separate === joint));
    const when = clockAt(plan, event);
    if (event) return when <= landed ? Math.max(when, whole.ascent.separation.t) : Infinity;
    return runs.record[i]!;
  });
}
