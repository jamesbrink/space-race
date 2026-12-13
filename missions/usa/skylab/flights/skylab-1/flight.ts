import type { Flight, ModelDef, Part } from '../../../../../src/types.ts';
import { insideWorkshop } from '../../vehicles/inside.ts';
import { workshopModel } from '../../vehicles/workshop-gallery.ts';

const parts: Part[] = [];
function add(
  node: string,
  name: string,
  detail: string,
  group = 'Spacecraft',
  explode: Part['explode'] = [0, 0, 0],
  order = 0,
  inside = false,
) {
  parts.push({
    node,
    name,
    group,
    summary: detail.split('. ')[0] + (detail.includes('. ') ? '.' : ''),
    detail,
    facts: [],
    explode,
    order,
    inside,
  });
}
const rocket = 'Saturn V';
add('FirstStageEngines', 'Five F-1 engines', 'The five engines under the S-IC lifted the last Saturn V to fly.', rocket, [0, -16, 0], 3);
add('SaturnFirstStage', 'S-IC-13', 'The first stage carried liquid oxygen above kerosene.', rocket, [0, -16, 0], 3);
add('FirstStageTankStructure', 'First-stage tanks', 'Separate tanks met across an intertank structure.', rocket, [0, -16, 0], 3, true);
for (const fin of 'ABCD')
  add('FirstStageRetros' + fin, 'Retro pair ' + fin, 'A pair in each fairing helped pull the spent stage away.', rocket, [0, -16, 0], 3);
add(
  'LowerInterstage',
  'S-IC to S-II interstage',
  'The ring surrounded the second-stage engines until after ignition.',
  rocket,
  [0, -10, 0],
  2,
);
add(
  'SaturnSecondStage',
  'S-II-13',
  'The second stage took the workshop all the way into orbit. Its separation motors struck the loosened wing.',
  rocket,
  [0, -6, 0],
  1,
);
add('SecondStageTankStructure', 'Second-stage tanks', 'Liquid oxygen and hydrogen shared a common bulkhead.', rocket, [0, -6, 0], 1, true);
add('PogoAccumulator', 'Accumulator', 'An accumulator damped pressure fluctuations in the oxygen feed.', rocket, [0, -6, 0], 1);
add(
  'SecondStageEngines',
  'Five J-2 engines',
  'The five hydrogen engines flew with no powered third stage above them.',
  rocket,
  [0, -6, 0],
  1,
);
add(
  'SaturnInterstage',
  'Workshop adapter',
  'The tapered adapter brought the ten-metre stage down to the workshop diameter.',
  rocket,
  [0, -6, 0],
  1,
);
add(
  'OrbitalWorkshop',
  'Orbital workshop',
  'A Saturn hydrogen tank became a two-level laboratory. The interior was fitted out before launch.',
);
add(
  'MeteoroidShield',
  'Meteoroid and thermal shield',
  'The wrap tore away about 63 seconds after launch. In orbit the exposed workshop overheated.',
);
add('WorkshopSolarWing', 'Folded wing 1', 'A strip of the shield trapped this wing until Conrad and Kerwin freed it on 7 June.');
add(
  'SecondWing',
  'Folded wing 2',
  'The shield tore its restraints at 63 seconds. The second-stage retro exhaust tore away the partly extended wing at 593 seconds.',
);
add('InstrumentUnit', 'Instrument unit', 'The Saturn guidance ring flew just forward of the workshop.');
add('FixedAirlockShroud', 'Fixed shroud', 'The lower shroud stayed with the workshop when the four upper panels came off.');
add('AirlockModule', 'Airlock module', 'This narrow connecting tunnel doubled as an airlock for maintenance outside.');
add(
  'DockingAdapter',
  'Multiple docking adapter',
  'The crews arrived through the axial port. A second port on the side could receive a rescue Apollo.',
);
add(
  'TelescopeMount',
  'Stowed solar observatory',
  'The telescope rode above the docking port. Once free of the shroud it swung through a right angle to clear the approach.',
);
for (let i = 0; i < 4; i++) {
  const angle = ((i + 0.5) * Math.PI) / 2;
  add(
    'Shroud' + (i + 1),
    'Payload shroud ' + (i + 1),
    'One of four panels released in orbit. The slider spreads the panels for inspection.',
    'Payload shroud',
    [9 * Math.cos(angle), 2, -9 * Math.sin(angle)],
  );
}
const vehicle: ModelDef = {
  id: 'vehicle',
  name: 'Skylab 1 · Saturn V',
  url: 'models/usa/skylab/skylab-1/vehicle.glb',
  scale: '333.7 ft · 101.71 m',
  backdrop: 'studio',
  cutaway: true,
  parts,
  slider: ['At launch', 'Stages apart'],
  specGroups: ['Saturn V'],
  motorNames: [],
  views: [
    {
      id: 'wrapped',
      label: 'Intact shield and wings',
      nodes: ['OrbitalWorkshop', 'MeteoroidShield', 'WorkshopSolarWing', 'SecondWing'],
      from: [0.3, 0.2, -1],
    },
    {
      id: 'rack',
      label: 'Under the shroud',
      nodes: ['TelescopeMount', 'DockingAdapter', 'AirlockModule', 'FixedAirlockShroud'],
      isolate: true,
      from: [0.5, 0.15, 1],
    },
    { id: 'stage', label: 'S-II and adapter', nodes: ['SaturnSecondStage', 'SaturnInterstage', 'SecondStageEngines'] },
    { id: 'base', label: 'F-1 engines', nodes: ['FirstStageEngines'], from: [0.3, -1, 0.4] },
  ],
};
const launch = '1973-05-14T17:30:00Z';
const elapsed = (date: string) => (Date.parse(date) - Date.parse(launch)) / 1000;
export const flight: Flight = {
  id: 'usa/skylab/skylab-1',
  nation: 'USA',
  agency: 'NASA',
  program: 'Skylab',
  designation: 'Skylab 1 · SL-1',
  callsign: 'Skylab 1',
  launchVehicle: 'Saturn V · SA-513',
  spacecraft: 'Saturn Workshop',
  launch,
  launchSite: 'Launch Complex 39A, Kennedy Space Center',
  crew: [],
  summary: 'The last Saturn V launched the first American space station. Its first crew would have to cool the workshop and restore power.',
  facts: [
    { label: 'Launch', value: 'Uncrewed' },
    { label: 'Station', value: 'Orbital workshop · S-IVB conversion' },
  ],
  timeline: [
    { t: 0, event: 'SA-513 lifts off from Pad 39A.' },
    { t: 63, event: 'The meteoroid shield tears away, breaking the restraints on workshop wing 2.' },
    { t: 593, event: 'The S-II retro plume tears off the partly deployed wing. Wing 1 remains held down by debris.' },
    { t: elapsed('1973-05-26T00:00Z'), event: 'The first crew deploys a parasol on 26 May (date only).' },
    { t: elapsed('1973-06-07T00:00Z'), event: 'Conrad and Kerwin free wing 1 on 7 June (date only).' },
    { t: elapsed('1973-08-06T00:00Z'), event: 'The second crew rigs a twin-pole sunshade on 6 August (date only).' },
  ],
  specs: [
    {
      group: 'Spacecraft',
      label: 'Length to the axial port in orbit',
      value: 86 * 0.3048,
      unit: 'm',
      confidence: 'documented',
      note: 'TM X-64814, fig. 2-1. Workshop aft end to axial port, 86 ft.',
    },
    {
      group: rocket,
      label: 'Height on the pad',
      value: 333.7 * 0.3048,
      unit: 'm',
      confidence: 'documented',
      note: 'Saturn Workshop Internal Configuration, Skylab launch configuration, SL-1, 333.7 ft.',
    },
  ],
  motors: [],
  models: [
    vehicle,
    insideWorkshop(),
    ...([2, 3, 4] as const).map((visit) => ({
      ...workshopModel(visit),
      id: 'visit-' + visit,
      galleryCraft: { 2: 'May · damage', 3: 'July · parasol', 4: 'November · sail' }[visit],
    })),
  ],
};
