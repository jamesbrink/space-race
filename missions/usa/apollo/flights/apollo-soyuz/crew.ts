import type { ModelDef } from '../../../../../src/types.ts';
import { lc39Crew, lc39SaturnIBRampStart } from '../../crew/lc39.ts';

const root = 'models/usa/apollo/apollo-soyuz/';
const ventilator = {
  node: 'Ventilator',
  name: 'Portable ventilator',
  summary: 'Blue suit ventilator',
  detail:
    'The portable unit circulated air through the pressure garment between the suit room and the spacecraft. The crew carried the unit by hand with its hose connected.',
  order: 0,
  explode: [0, 0, 0],
} satisfies ModelDef['parts'][number];

// ASTP Crew Biographies, pp. 23, 27, 29; JSC-10607, fig. A-21; KSC photographs 75PC-409 and 75PC-415.
export const launchCrew: ModelDef[] = lc39Crew(['Stafford', 'Brand', 'Slayton'], false, [
  {
    url: `${root}crew.glb`,
    scale: 'Stafford · 6 ft · Apollo–Soyuz A7LB',
    torso:
      'Stafford led the crew out of the transfer van in this intravehicular pressure suit. The launch-day photographs show his ventilator in his right hand. He took the left couch in CSM-111.',
  },
  {
    url: `${root}pilot.glb`,
    scale: 'Brand · 5 ft 11 in · Apollo–Soyuz A7LB',
    torso:
      'Brand took the centre couch. A Tygon tube was fitted between the restraint zipper and the pressure-sealing zipper after his suit leaked during a ground rehearsal.',
  },
  {
    url: `${root}lmp.glb`,
    scale: 'Slayton · 5 ft 10½ in · Apollo–Soyuz A7LB',
    torso:
      'Slayton took the right couch. His suit had a radiation dosimeter pocket and a connector on the right thigh for the urine transfer assembly.',
  },
]).map((model, i) => ({
  ...model,
  position: lc39SaturnIBRampStart(i),
  walker: {
    eyes: 'Helmet_Eyes',
    forward: [0, 1],
    carries: [{ node: 'Ventilator', hand: 'R', hose: { mesh: 'Ventilator_Hose', from: 'ASTPVentilatorHosePort', to: 'ASTPSuitAirInlet' } }],
  },
  parts: [...model.parts, ventilator],
  views: model.views.map((view) => ({ ...view, nodes: [...(view.nodes ?? []), 'Ventilator'] })),
}));
