import type { Flight } from '../../../../../src/types.ts';
import { TAIL, TURN } from '../../../places/tyuratam/site-1.parts.ts';
import { SITE1 } from '../../../places/tyuratam/site-1.ts';
import { soyuzPad } from '../../../places/tyuratam/soyuz-pad.ts';
import { OCTOBER_1968 } from '../../encounters.ts';
import { earlyGallery, passiveSpecs } from '../../vehicles/early-gallery.ts';
import { onSoyuzPad } from '../../vehicles/gallery.ts';
import { WEATHER } from './weather.ts';

const launch = '1968-10-25T09:00:00Z';
const elapsed = (at: string) => (Date.parse(at) - Date.parse(launch)) / 1000;
const landing = elapsed('1968-10-28T07:51:00Z');
const vehicle = earlyGallery('soyuz-2', 'Soyuz 2', {
  joint: { kind: 'passive', partner: 'Soyuz 3' },
  room: {
    summary: 'An empty living compartment behind the receiving cone.',
    detail:
      'The side hatch gave access to the cabin on the ground. No one could enter through the docking joint, even if the two ships had locked together.',
  },
  landing: {
    summary: 'The capsule returned to Earth without a pilot.',
    detail: 'The automatic return brought the descent module down on 28 October. Beregovoy continued his own mission for two more days.',
  },
});

export const flight: Flight = {
  id: 'ussr/soyuz/soyuz-2',
  nation: 'USSR',
  agency: 'TsKBEM',
  program: 'Soyuz',
  designation: 'Soyuz 2',
  callsign: 'Soyuz 2',
  spacecraft: 'Soyuz 7K-OK(P) No. 11',
  launchVehicle: 'Soyuz 11A511 · Ya15000-008',
  launch,
  site: SITE1,
  weather: WEATHER,
  opens: { at: -7200, model: 'pad', view: 'towers' },
  launchSite: SITE1.name,
  crew: [],
  summary: 'Soyuz 2 waited in orbit for Beregovoy. He brought Soyuz 3 close in darkness, but the two ships never docked.',
  facts: [
    { label: 'Role', value: 'Uncrewed rendezvous target' },
    { label: 'Approaching spacecraft', value: 'Soyuz 3' },
  ],
  timeline: [
    { t: 0, event: 'The uncrewed target leaves Site 1.' },
    { t: elapsed(OCTOBER_1968.chaserLaunch), event: 'Beregovoy launches from Site 31 for a rendezvous on his first orbit.' },
    {
      t: elapsed(OCTOBER_1968.approach),
      event: 'Mishin records the two ships about 80 m apart. Beregovoy closes further but cannot dock.',
    },
    { t: landing, event: 'Automatic return brings the empty capsule down in Kazakhstan.' },
  ],
  specs: [
    ...passiveSpecs,
    {
      group: 'Flight',
      label: 'Duration',
      value: landing,
      unit: 's',
      confidence: 'derived',
      note: 'McDowell R-7 launch log 1968-093 to The Path to the Salyut Space Stations, Soyuz 2 landing time to the minute.',
    },
  ],
  motors: [],
  models: [onSoyuzPad(vehicle, TURN, TAIL), soyuzPad],
};
