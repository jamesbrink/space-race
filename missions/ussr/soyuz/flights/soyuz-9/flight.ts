import type { Flight } from '../../../../../src/types.ts';
import { TAIL, TURN } from '../../../places/tyuratam/site-1.parts.ts';
import { SITE31, site31Pad } from '../../../places/tyuratam/site-31.ts';
import { soyuzWalker } from '../../crew/walkout.ts';
import { earlyGallery, independentSpecs } from '../../vehicles/early-gallery.ts';
import { CRAFT, onSoyuzPad, orbital } from '../../vehicles/gallery.ts';
import { WEATHER } from './weather.ts';

const launch = '1970-06-01T19:00:00Z';
const elapsed = (at: string) => (Date.parse(at) - Date.parse(launch)) / 1000;
const landing = elapsed('1970-06-19T11:58:55Z');
const vehicle = earlyGallery('soyuz-9', 'Soyuz 9', {
  joint: { kind: 'independent' },
  crew: { commander: 'Nikolayev', starboard: 'Sevastyanov' },
  room: {
    summary: 'Two men lived here for nearly eighteen days.',
    detail:
      'The crew exercised twice daily. On 9 June they played chess against the ground, calling the moves over the radio. The pieces slid along grooves in the board.',
  },
  landing: {
    summary: 'Even after exercise twice a day the crew needed help to get out.',
    detail: 'The long stay in weightlessness made it hard for Nikolayev and Sevastyanov to stand when the capsule came to rest.',
  },
  equipment: [
    {
      node: 'Chessboard',
      name: 'Captive chess set',
      inside: true,
      group: CRAFT,
      order: 2,
      explode: orbital,
      summary: 'A piece could slide across the board without floating away.',
      detail:
        'Grooves held the pieces without magnets. The crew played the ground team to a draw. The exhibit resets the pieces to their opening squares.',
      facts: [
        ['Game', '9 June 1970'],
        ['Case', '288 × 280 mm · estimated'],
      ],
    },
  ],
});
vehicle.views.push({ id: 'chess', label: 'Chess against Earth', nodes: ['Chessboard'], from: [0.1, 1, 0.55], isolate: true });
export const flight: Flight = {
  id: 'ussr/soyuz/soyuz-9',
  nation: 'USSR',
  agency: 'TsKBEM',
  program: 'Soyuz',
  designation: 'Soyuz 9',
  callsign: 'Sokol',
  spacecraft: 'Soyuz 7K-OK No. 17',
  launchVehicle: 'Soyuz 11A511 · Yu15000-021S',
  launch,
  site: SITE31,
  weather: WEATHER,
  opens: { at: -7200, model: 'pad', view: 'platform' },
  launchSite: SITE31.name,
  crew: ['Andriyan G. Nikolayev', 'Vitaliy I. Sevastyanov'],
  summary: 'Nikolayev and Sevastyanov spent nearly eighteen days in a single ship, breaking the endurance record set by Gemini 7.',
  facts: [
    { label: 'Call sign', value: 'Sokol' },
    { label: 'Flight', value: 'Independent endurance mission' },
    { label: 'Chess against Earth', value: '9 June 1970 · draw' },
  ],
  timeline: [
    { t: 0, event: 'Nikolayev and Sevastyanov lift off from Site 31.' },
    { t: landing, event: 'Recovery crews help both men out of the capsule.' },
  ],
  specs: [
    ...independentSpecs,
    {
      group: 'Flight',
      label: 'Duration',
      value: landing,
      unit: 's',
      confidence: 'derived',
      note: 'McDowell R-7 launch log to Spacefacts Soyuz 9 landing time, to the second.',
    },
  ],
  motors: [],
  models: [
    onSoyuzPad(vehicle, TURN, TAIL),
    site31Pad,
    soyuzWalker('crew', 'Andriyan Nikolayev', 'models/ussr/soyuz/soyuz-9/crew.glb', 'flight', [-48, 0, 3.5]),
    soyuzWalker('engineer', 'Vitaliy Sevastyanov', 'models/ussr/soyuz/soyuz-9/engineer.glb', 'flight', [-50, 0, 6.5]),
  ],
};
