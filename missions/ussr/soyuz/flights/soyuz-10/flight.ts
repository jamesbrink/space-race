import type { Flight } from '../../../../../src/types.ts';
import { TAIL, TURN } from '../../../places/tyuratam/site-1.parts.ts';
import { SITE1 } from '../../../places/tyuratam/site-1.ts';
import { soyuzPad } from '../../../places/tyuratam/soyuz-pad.ts';
import { soyuzWalker } from '../../crew/walkout.ts';
import { ferrySpecs, stationFerry } from '../../vehicles/ferry-gallery.ts';
import { CRAFT, onSoyuzPad } from '../../vehicles/gallery.ts';
import { salyut } from '../../vehicles/salyut.ts';
import { AREAS } from '../../vehicles/soyuz-7kok-flown.ts';
import { commanded, soyuzChuteLooks, soyuzCommands, soyuzFlies } from '../../vehicles/soyuz-flies.ts';
import { soyuzPlan } from '../../vehicles/soyuz-plan.ts';
import { orbital as ORBITAL } from './orbital.ts';
import { WEATHER } from './weather.ts';

const FLIGHT_LOG = 'Igor Afanasyev and Dmitry Vorontsov, The First Soyuz Spacecraft, “Soyuz 10: Failure of the First Expedition”';
const ORBIT = 'Asif A. Siddiqi, Challenge to Apollo, NASA SP-2000-4408, appendix Table IB, p. 877, Soyuz 10 row.';

const launch = '1971-04-22T23:54:06Z';
const capture = '1971-04-24T01:47:00Z';
const separation = '1971-04-24T07:17:00Z';
const landing = '1971-04-24T23:40:00Z';
const elapsed = (utc: string) => (Date.parse(utc) - Date.parse(launch)) / 1000;

const vehicle = stationFerry(10, ORBITAL.ejection.altitude);
// what a hand can ask of each part in flight, said with what did each thing on the day (vehicles/soyuz-flies.ts)
vehicle.parts = commanded(
  vehicle.parts,
  soyuzCommands({
    parted: 'the sequence did, minutes after the burn',
    crew: 'The crew',
    cover: `its barometric switch, ${(ORBITAL.ejection.altitude.value / 1000).toFixed(1)} km`,
  }),
);
/** The descent module's parachutes as drawn, at their areas as the record has them. */
const CHUTES = soyuzChuteLooks([
  { name: 'drogue parachute', area: AREAS.drogue },
  { name: 'main parachute', area: AREAS.main },
]);

export const flight: Flight = {
  id: 'ussr/soyuz/soyuz-10',
  nation: 'USSR',
  agency: 'TsKBEM',
  program: 'Soyuz',
  designation: 'Soyuz 10',
  callsign: 'Granit',
  spacecraft: 'Soyuz 7K-OKS No. 31 · 11F615A8',
  launchVehicle: 'Soyuz 11A511 · Kh15000-025',
  launch,
  site: SITE1,
  weather: WEATHER,
  opens: { at: -7200, model: 'pad', view: 'towers' },
  launchSite: 'Tyuratam (Baikonur), Site 1',
  crew: ['Vladimir A. Shatalov', 'Aleksey S. Yeliseyev', 'Nikolay N. Rukavishnikov'],
  summary:
    'The first crew sent to Salyut 1 captured the station with a new docking probe. The joint failed to seal, and all three returned without entering.',
  facts: [
    { label: 'Call sign', value: 'Granit (Гранит)' },
    { label: 'Commander', value: 'Vladimir Shatalov' },
    { label: 'Flight engineer', value: 'Aleksey Yeliseyev' },
    { label: 'Test engineer', value: 'Nikolay Rukavishnikov' },
  ],
  timeline: [
    { t: 0, event: 'Soyuz 10 lifts off from Site 1 with Shatalov, Yeliseyev and Rukavishnikov.' },
    { t: elapsed('1971-04-24T00:00:00Z'), event: 'Around this time Soyuz begins its automatic approach to Salyut 1.' },
    { t: elapsed(capture), event: 'Shatalov guides the docking probe into Salyut 1. The collars stop short of sealing.' },
    { t: elapsed(separation), event: 'Soyuz 10 separates from Salyut 1 after hours of troubleshooting.' },
    { t: elapsed('1971-04-24T22:59:00Z'), event: 'Soyuz 10 fires its main engine to brake for entry.' },
    { t: elapsed(landing), event: 'All three cosmonauts land near Karaganda in Kazakhstan.' },
  ],
  specs: [
    ...ferrySpecs,
    { group: CRAFT, label: 'Mass in orbit', value: 6575, unit: 'kg', confidence: 'documented', note: ORBIT },
    { group: 'Flight', label: 'Perigee', value: 209600, unit: 'm', confidence: 'documented', note: ORBIT },
    { group: 'Flight', label: 'Apogee', value: 248400, unit: 'm', confidence: 'documented', note: ORBIT },
    { group: 'Flight', label: 'Inclination', value: 51.6, unit: 'deg', confidence: 'documented', note: ORBIT },
    { group: 'Flight', label: 'Orbits', value: 32, unit: 'orbits', confidence: 'documented', note: ORBIT },
    {
      group: 'Flight',
      label: 'Time in soft capture',
      value: elapsed(separation) - elapsed(capture),
      unit: 's',
      confidence: 'derived',
      note: 'TASS completion report, published 26 April 1971, gives contact at 04:47 Moscow time and 5 h 30 min together. Chertok gives a different release time.',
    },
    {
      group: 'Flight',
      label: 'Duration',
      value: elapsed(landing),
      unit: 's',
      confidence: 'derived',
      note: `${FLIGHT_LOG}, 02:54:06 Moscow time on 23 April to 02:40 on 25 April.`,
    },
  ],
  motors: [],
  // the flight as flown from its record: the 11A511's ascent on its steering law, the record's burns in orbit, the braking
  // burn, the guided entry and the descent (orbital.ts; mission.md), through the day's air over the pad
  plan: { ...soyuzPlan(ORBITAL), aloft: WEATHER.aloft },
  flownNote:
    'The ascent is flown on the 11A511 type’s instants to the orbit Siddiqi’s table gives. The rendezvous and soft docking with Salyut 1 are not flown: the ship goes round alone, the main engine fired as the record has it at 01:34 on 24 April, to the braking burn at 01:59 on 25 April, and the crew come down in the dark in the descent module on its own lift (mission.md).',
  flies: soyuzFlies(ORBITAL, CHUTES, {
    orbital: ['OrbitalModule', 'DockingCollar', 'DockingProbe', 'Igla'],
    instrument: ['ServiceModule', 'InfraredVertical', 'SolarLeft', 'SolarRight'],
  }),
  models: [
    onSoyuzPad(vehicle, TURN, TAIL),
    soyuzPad,
    soyuzWalker('crew', 'Vladimir Shatalov', 'models/ussr/soyuz/soyuz-10/crew.glb', 'flight', [-23, 0, 8]),
    soyuzWalker('engineer', 'Aleksey Yeliseyev', 'models/ussr/soyuz/soyuz-10/engineer.glb', 'flight', [-26, 0, 5]),
    soyuzWalker('researcher', 'Nikolay Rukavishnikov', 'models/ussr/soyuz/soyuz-10/researcher.glb', 'flight', [-26, 0, 11]),
    salyut(10),
  ],
};
