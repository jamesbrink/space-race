import type { Flight } from '../../../../../src/types.ts';
import { TAIL, TURN } from '../../../places/tyuratam/site-1.parts.ts';
import { SITE1 } from '../../../places/tyuratam/site-1.ts';
import { soyuzPad } from '../../../places/tyuratam/soyuz-pad.ts';
import { soyuzWalker } from '../../crew/walkout.ts';
import { astpGallery } from '../../vehicles/astp-gallery.ts';
import { CRAFT, onSoyuzPad, soyuzGallerySpecs } from '../../vehicles/gallery.ts';
import { AREAS } from '../../vehicles/soyuz-7kok-flown.ts';
import { commanded, soyuzChuteLooks, soyuzCommands, soyuzFlies } from '../../vehicles/soyuz-flies.ts';
import { soyuzPlan } from '../../vehicles/soyuz-plan.ts';
import { orbital as ORBITAL } from './orbital.ts';
import { WEATHER } from './weather.ts';

const HARDWARE = 'David S. F. Portree, Mir Hardware Heritage, NASA RP-1357, §1.9';
const CATALOG = 'Czech Academy of Sciences Space Catalogue, 1974-096A.';
const ORBIT = 'TASS mission reports reproduced in NASA’s Astronautics and Aeronautics, 1974, pp. 207–208.';
const LOG = 'Afanasyev and Vorontsov, The First Soyuz Spacecraft, flight chronology, Soyuz 16 row.';

const launch = '1974-12-02T09:40:00Z';
const landing = '1974-12-08T08:03:35Z';
const duration = (Date.parse(landing) - Date.parse(launch)) / 1000;

const vehicle = astpGallery('soyuz-16', 'Soyuz 16', 'Filipchenko', 'Rukavishnikov', ORBITAL.ejection.altitude, true);

// what a hand can ask of each part in flight, said with what did each thing on the day (vehicles/soyuz-flies.ts)
vehicle.parts = commanded(
  vehicle.parts,
  soyuzCommands({
    parted: 'the sequence did, minutes after the burn',
    crew: 'Filipchenko and Rukavishnikov',
    cover: `its barometric switch, ${(ORBITAL.ejection.altitude.value / 1000).toFixed(0)} km`,
  }),
);
/** The descent module's parachutes as drawn, at their areas as the record has them. */
const CHUTES = soyuzChuteLooks([
  { name: 'drogue parachute', area: AREAS.drogue },
  { name: 'main parachute', area: AREAS.main },
]);

export const flight: Flight = {
  id: 'ussr/soyuz/soyuz-16',
  nation: 'USSR',
  agency: 'NPO Energia',
  program: 'Soyuz',
  designation: 'Soyuz 16',
  callsign: 'Buran',
  spacecraft: 'Soyuz 7K-TM No. 73-EPSA · 11F615A12',
  launchVehicle: 'Soyuz-U 11A511U · K 15000-014',
  launch,
  site: SITE1,
  weather: WEATHER,
  opens: { at: -7200, model: 'pad', view: 'towers' },
  launchSite: 'Tyuratam (Baikonur), Site 1',
  crew: ['Anatoliy V. Filipchenko', 'Nikolay N. Rukavishnikov'],
  summary:
    'Filipchenko and Rukavishnikov rehearsed the Soviet side of Apollo–Soyuz. During nearly six days in orbit they tested the cabin atmosphere and worked the new docking mechanism against a ring carried on their own spacecraft.',
  facts: [
    { label: 'Call sign', value: 'Buran (Буран)' },
    { label: 'Commander', value: 'Anatoly Filipchenko' },
    { label: 'Flight engineer', value: 'Nikolai Rukavishnikov' },
  ],
  timeline: [
    { t: 0, event: 'The first crewed 7K-TM lifts off from Site 1 aboard a Soyuz-U.' },
    { t: (6 * 60 + 43) * 60, event: 'The crew starts testing the reduced-pressure cabin atmosphere during its first day in orbit.' },
    { t: 26 * 3600, event: 'Around this point orbit corrections bring Soyuz into a near-circular orbit about 225 km high.' },
    { t: 2 * 86400, event: 'Around this point the crew starts testing docking and undocking with the simulator ring.' },
    { t: (119 * 60 + 20) * 60, event: 'The emergency release sends the Apollo simulator ring away on 7 December.' },
    { t: duration, event: 'The descent capsule lands safely on the steppe north of Dzhezkazgan.' },
  ],
  specs: [
    {
      group: 'Launch vehicle',
      label: 'Height on the pad',
      value: 49.3,
      unit: 'm',
      confidence: 'assumed',
      note: 'NASA Apollo–Soyuz mission gallery, S75-32339. The caption gives 49.3 m for an earlier Soyuz stack illustrating the approximate ASTP configuration.',
    },
    ...soyuzGallerySpecs.filter((spec) => ['Span across the booster rudders', 'Orbital module side hatch'].includes(spec.label)),
    {
      group: CRAFT,
      label: 'Length with simulator ring as modelled',
      value: 7.6,
      unit: 'm',
      confidence: 'estimated',
      note: `${HARDWARE}.1 gives 7.48 m for sister spacecraft Soyuz 19. The model takes that from the aft plane to the native APAS guides and adds the reconstructed Soyuz 16 test ring.`,
    },
    {
      group: CRAFT,
      label: 'Reported spacecraft mass',
      value: 6680,
      unit: 'kg',
      confidence: 'documented',
      note: `${CATALOG} Siddiqi, Challenge to Apollo, appendix Table IB, gives 6,760 kg.`,
    },
    { group: CRAFT, label: 'Maximum diameter', value: 2.72, unit: 'm', confidence: 'documented', note: CATALOG },
    { group: CRAFT, label: 'Descent module length', value: 2.16, unit: 'm', confidence: 'documented', note: CATALOG },
    { group: CRAFT, label: 'Descent module diameter', value: 2.2, unit: 'm', confidence: 'documented', note: CATALOG },
    {
      group: CRAFT,
      label: 'Deployed solar array span',
      value: 8.37,
      unit: 'm',
      confidence: 'documented',
      note: `${CATALOG} ${HARDWARE}.1.`,
    },
    { group: 'Flight', label: 'Reported early perigee', value: 194000, unit: 'm', confidence: 'documented', note: ORBIT },
    { group: 'Flight', label: 'Reported early apogee', value: 280000, unit: 'm', confidence: 'documented', note: ORBIT },
    { group: 'Flight', label: 'Circularized orbit altitude', value: 225000, unit: 'm', confidence: 'documented', note: ORBIT },
    { group: 'Flight', label: 'Reported orbital inclination', value: 51.8, unit: 'deg', confidence: 'documented', note: ORBIT },
    {
      group: 'Flight',
      label: 'Duration',
      value: duration,
      unit: 's',
      confidence: 'derived',
      note: `${LOG} 09:40:00 UTC on 2 December to 08:03:35 UTC on 8 December.`,
    },
  ],
  motors: [],
  // the flight as flown from its record: the 11A511U's ascent on its steering law, the record's corrections in orbit, the
  // docking ring let go, the braking burn, the guided entry and the descent (orbital.ts; mission.md), through the day's air
  plan: { ...soyuzPlan(ORBITAL), aloft: WEATHER.aloft },
  flownNote:
    'The ascent is flown on the Soyuz-U’s own engines to the orbit Siddiqi’s table gives. The orbit is made the 225 km circle of the joint flight in two burns on the 17th and 18th revolutions, the docking ring is shot off on 7 December, and Filipchenko and Rukavishnikov come down in their Sokol-K suits in the descent module on its own lift (mission.md). Flown live through the day’s winter jet, the stack breaks up at T+57: its bending load passes the R-7’s estimated limit by a per cent. Soyuz 16 did not; the estimate, not the flight, is believed short.',
  flies: soyuzFlies(ORBITAL, CHUTES, {
    orbital: ['OrbitalModule', 'ApasCollar', 'ApasCaptureRing', 'RendezvousTarget', 'VhfAntennas'],
    instrument: ['ServiceModule', 'InfraredVertical', 'SolarLeft', 'SolarRight'],
    jettisoned: [{ id: 'test-ring', nodes: ['TestDockingRing'] }],
  }),
  models: [
    onSoyuzPad(vehicle, TURN, TAIL),
    soyuzPad,
    soyuzWalker('crew', 'Anatoly Filipchenko', 'models/ussr/soyuz/soyuz-16/crew.glb', 'sokol-k', [-23, 0, 8]),
    soyuzWalker('engineer', 'Nikolay Rukavishnikov', 'models/ussr/soyuz/soyuz-16/engineer.glb', 'sokol-k', [-26, 0, 5]),
  ],
};
