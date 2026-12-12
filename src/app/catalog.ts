import { CATALOG, type FlightSummary, LOADERS } from 'virtual:flight-catalog';
import { enrol } from '../sim/roster.ts';
import type { Flight } from '../types.ts';
import { exhibit, flightFor, lacks, PLACES } from './address.ts';

export type { FlightSummary };

/**
 * The catalog of flights the browser can open, generated at build time from missions/index.ts. Each flight's full
 * module (its plan, weather, parts and models) is loaded on demand by `loadFlight`, so the front page and any single
 * flight page never download the other fifty-two missions.
 */
export const catalog: FlightSummary[] = [...CATALOG];

const loaded = new Map<string, Promise<Flight>>();
const extraLoaders = new Map<string, () => Promise<{ flight: Flight }>>();

/** Add a flight loaded at runtime (the dev-only `?fixture` flight in enter.ts). */
export function registerFlight(flight: Flight): void {
  if (catalog.some((f) => f.id === flight.id)) return;
  enrol(flight);
  const target = flight.plan?.target;
  const targets = target && typeof target === 'object' && 'flight' in target && typeof target.flight === 'string' ? [target.flight] : [];
  catalog.push({
    id: flight.id,
    callsign: flight.callsign,
    designation: flight.designation,
    nation: flight.nation,
    launch: flight.launch,
    crew: flight.crew,
    docking: Boolean(flight.docking),
    hasExhibit: Boolean(exhibit(flight)),
    lacks: Object.fromEntries(PLACES.map((p) => [p, lacks(flight, p)])) as Record<(typeof PLACES)[number], string | null>,
    targets,
  });
  loaded.set(flight.id, Promise.resolve(flight));
  extraLoaders.set(flight.id, async () => ({ flight }));
}

/** Whether `id` names a flight in the catalog. */
export const hasFlight = (id: string): boolean => catalog.some((f) => f.id === id);

/** The catalog summary an address names, falling back to the first listed flight. */
export const summaryFor = (hash: string): FlightSummary => flightFor(catalog, hash);

/**
 * Load one flight's full module (and any target flight its plan references) and enrol them with the simulator's roster.
 * Cached by id so returning to a flight costs no fetch.
 */
export function loadFlight(id: string): Promise<Flight> {
  const existing = loaded.get(id);
  if (existing) return existing;
  const load = LOADERS[id] ?? extraLoaders.get(id);
  if (!load) return Promise.reject(new Error(`unknown flight: ${id}`));
  const entry = catalog.find((f) => f.id === id);
  const pending = Promise.all([load(), ...(entry?.targets ?? []).map((t) => loadFlight(t))])
    .then(([{ flight }]) => {
      enrol(flight);
      return flight;
    })
    .catch((error) => {
      if (loaded.get(id) === pending) loaded.delete(id);
      throw error;
    });
  loaded.set(id, pending);
  return pending;
}

/** Load every flight in catalog order (for the Lineup, which stands all vehicles side by side). */
export function loadAllFlights(): Promise<Flight[]> {
  return Promise.all(catalog.map((entry) => loadFlight(entry.id)));
}
