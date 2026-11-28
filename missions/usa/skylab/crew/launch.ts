import type { ModelDef } from '../../../../src/types.ts';
import { lc39Crew, lc39SaturnIBRampStart } from '../../apollo/crew/lc39.ts';

const ids = ['crew', 'science-pilot', 'pilot'] as const;

export function skylabCrew(names: [string, string, string], suits: readonly (Pick<ModelDef, 'url' | 'scale'> & { torso: string })[]) {
  return lc39Crew(names, false, suits).map((model, i) => ({
    ...model,
    id: ids[i]!,
    position: lc39SaturnIBRampStart(i),
  }));
}
