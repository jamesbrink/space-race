import type { FlightPlan } from './plan.ts';

/**
 * Whether a flight plan can be flown by hand: a ballistic plan needs its rigid body to be steered; an orbital one needs
 * an ascent on its steering law. Kept out of sim/plan.ts so routing code (app/address.ts) does not pull the simulator.
 */
export function flownByHand(plan: FlightPlan | undefined): boolean {
  if (!plan) return false;
  return plan.kind === 'ballistic' ? Boolean(plan.craft[0]?.rigid) : plan.attitude.some((a) => 'law' in a.hold);
}
