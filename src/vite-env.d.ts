/// <reference types="vite/client" />

declare module 'virtual:flight-catalog' {
  import type { Place } from './app/address.ts';
  import type { Flight } from './types.ts';

  export interface FlightSummary {
    readonly id: string;
    readonly callsign: string;
    readonly designation: string;
    readonly nation: string;
    readonly launch: string;
    readonly crew: readonly string[];
    readonly docking: boolean;
    readonly hasExhibit: boolean;
    readonly lacks: Readonly<Record<Place, string | null>>;
    readonly targets: readonly string[];
  }

  export const CATALOG: readonly FlightSummary[];
  export const LOADERS: Readonly<Record<string, () => Promise<{ flight: Flight }>>>;
}
