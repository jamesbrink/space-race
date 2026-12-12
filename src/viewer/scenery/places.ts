import type { GroundSpec } from './ground.ts';

const LOADERS: Record<string, () => Promise<GroundSpec>> = {
  'cape-canaveral': () => import('../../../missions/usa/places/cape-canaveral/ground.ts').then((m) => m.CAPE_GROUND),
  tyuratam: () => import('../../../missions/ussr/places/tyuratam/ground.ts').then((m) => m.TYURATAM_GROUND),
};

/** Each place's ground, populated on demand by `ensureGround` so a flight loads only its own launch site's ground. */
export const GROUNDS: Record<string, GroundSpec> = {};

/** Load `name`'s ground module once and register it in `GROUNDS`. */
export async function ensureGround(name: string): Promise<GroundSpec | undefined> {
  if (GROUNDS[name]) return GROUNDS[name];
  const load = LOADERS[name];
  if (!load) return undefined;
  const spec = await load();
  GROUNDS[name] = spec;
  return spec;
}
