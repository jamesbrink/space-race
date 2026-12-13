import type { Flight } from '../../../../../src/types.ts';
import { JANUARY_1969 } from '../../encounters.ts';
import { TAIL, TURN } from '../../../places/tyuratam/site-1.parts.ts';
import { SITE1 } from '../../../places/tyuratam/site-1.ts';
import { soyuzPad } from '../../../places/tyuratam/soyuz-pad.ts';
import { soyuzWalker } from '../../crew/walkout.ts';
import { onSoyuzPad } from '../../vehicles/gallery.ts';
import { passiveGallery, passiveSpecs } from '../../vehicles/passive-gallery.ts';
import { WEATHER } from './weather.ts';

const launch = '1969-01-15T07:04:57Z';
const elapsed = (at: string) => (Date.parse(at) - Date.parse(launch)) / 1000;
const landing = elapsed('1969-01-18T07:59:12Z');
const vehicle = passiveGallery('soyuz-5', 'Soyuz 5', 'Soyuz 4', { commander: 'Volynov', port: 'Khrunov', starboard: 'Yeliseyev' });

export const flight: Flight = {
  id: 'ussr/soyuz/soyuz-5',
  nation: 'USSR',
  agency: 'TsKBEM',
  program: 'Soyuz',
  designation: 'Soyuz 5',
  callsign: 'Baikal',
  spacecraft: 'Soyuz 7K-OK(P) No. 13',
  launchVehicle: 'Soyuz 11A511 · Ya15000-011',
  launch,
  site: SITE1,
  weather: WEATHER,
  opens: { at: -7200, model: 'pad', view: 'towers' },
  launchSite: SITE1.name,
  crew: ['Boris V. Volynov', 'Aleksey S. Yeliseyev', 'Yevgeniy V. Khrunov'],
  summary: 'Three men left Earth in Soyuz 5. Two walked across to Soyuz 4 in orbit, leaving Volynov to face a nose-first entry alone.',
  facts: [
    { label: 'Call sign', value: 'Baikal' },
    { label: 'Docking partner', value: 'Soyuz 4 · active probe' },
    { label: 'Return crew', value: 'Boris Volynov' },
  ],
  timeline: [
    { t: 0, event: 'Volynov, Yeliseyev and Khrunov lift off from Site 1.' },
    { t: elapsed(JANUARY_1969.dock), event: 'Shatalov guides Soyuz 4’s probe into the cone on Soyuz 5.' },
    { t: elapsed(JANUARY_1969.separate), event: 'The ships separate with Khrunov and Yeliseyev now aboard Soyuz 4.' },
    { t: landing, event: 'Volynov lands alone after the service module separates late during entry.' },
  ],
  specs: [
    ...passiveSpecs,
    {
      group: 'Flight',
      label: 'Duration',
      value: landing,
      unit: 's',
      confidence: 'derived',
      note: 'McDowell R-7 launch log 1969-005 to Spacefacts Soyuz 5 landing time, rounded to seconds.',
    },
  ],
  motors: [],
  models: [
    onSoyuzPad(vehicle, TURN, TAIL),
    soyuzPad,
    soyuzWalker('crew', 'Boris Volynov', 'models/ussr/soyuz/soyuz-5/crew.glb', 'flight', [-23, 0, 8]),
    soyuzWalker('engineer', 'Aleksey Yeliseyev', 'models/ussr/soyuz/soyuz-5/engineer.glb', 'flight', [-26, 0, 5]),
    soyuzWalker('researcher', 'Yevgeniy Khrunov', 'models/ussr/soyuz/soyuz-5/researcher.glb', 'flight', [-26, 0, 11]),
  ],
};
