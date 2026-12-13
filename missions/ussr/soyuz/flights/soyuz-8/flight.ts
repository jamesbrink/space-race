import type { Flight } from '../../../../../src/types.ts';
import { TAIL, TURN } from '../../../places/tyuratam/site-1.parts.ts';
import { SITE31, site31Pad } from '../../../places/tyuratam/site-31.ts';
import { soyuzWalker } from '../../crew/walkout.ts';
import { approachEvents, OCTOBER_1969 } from '../../encounters.ts';
import { activeSpecs, earlyGallery } from '../../vehicles/early-gallery.ts';
import { onSoyuzPad } from '../../vehicles/gallery.ts';
import { WEATHER } from './weather.ts';

const launch = OCTOBER_1969.chaserLaunch;
const elapsed = (at: string) => (Date.parse(at) - Date.parse(launch)) / 1000;
const landing = elapsed(OCTOBER_1969.chaserReturn);
const vehicle = earlyGallery('soyuz-8', 'Soyuz 8', {
  joint: { kind: 'active', partner: 'Soyuz 7' },
  crew: { commander: 'Shatalov', starboard: 'Yeliseyev' },
  headset: true,
  room: {
    summary: 'The probe projected ahead of the forward room.',
    detail:
      'Shatalov had made a successful docking in January. This time the automatic approach failed before the ship was close enough to judge distance by eye.',
  },
  landing: {
    summary: 'Both crew members had been in a Soyuz together before.',
    detail: 'In January Yeliseyev crossed to Shatalov’s ship in a spacesuit. On this flight they rode together both ways.',
  },
});

export const flight: Flight = {
  id: 'ussr/soyuz/soyuz-8',
  nation: 'USSR',
  agency: 'TsKBEM',
  program: 'Soyuz',
  designation: 'Soyuz 8',
  callsign: 'Granit',
  spacecraft: 'Soyuz 7K-OK(A) No. 16',
  launchVehicle: 'Soyuz 11A511 · Yu15000-18',
  launch,
  site: SITE31,
  weather: WEATHER,
  opens: { at: -7200, model: 'pad', view: 'platform' },
  launchSite: SITE31.name,
  crew: ['Vladimir A. Shatalov', 'Aleksey S. Yeliseyev'],
  summary:
    'Shatalov and Yeliseyev tried to reach Soyuz 7 as Soyuz 6 watched. At their closest the ships were still about half a kilometre apart.',
  facts: [
    { label: 'Call sign', value: 'Granit' },
    { label: 'Role', value: 'Active approach to Soyuz 7' },
    { label: 'Outcome', value: 'No contact' },
  ],
  timeline: [
    { t: 0, event: 'Seven people are bound for orbit together as Soyuz 8 lifts off.' },
    ...approachEvents(elapsed),
    { t: elapsed(OCTOBER_1969.observerReturn), event: 'The observers in Soyuz 6 land.' },
    { t: elapsed(OCTOBER_1969.targetReturn), event: 'Soyuz 7 lands, leaving Soyuz 8 alone in orbit.' },
    { t: landing, event: 'Shatalov and Yeliseyev complete the group flight.' },
  ],
  specs: [
    ...activeSpecs,
    {
      group: 'Flight',
      label: 'Duration',
      value: landing,
      unit: 's',
      confidence: 'derived',
      note: 'McDowell R-7 launch log to Spacefacts Soyuz 8 landing time, to the second.',
    },
  ],
  motors: [],
  models: [
    onSoyuzPad(vehicle, TURN, TAIL),
    site31Pad,
    soyuzWalker('crew', 'Vladimir Shatalov', 'models/ussr/soyuz/soyuz-8/crew.glb', 'flight', [-48, 0, 3.5]),
    soyuzWalker('engineer', 'Aleksey Yeliseyev', 'models/ussr/soyuz/soyuz-8/engineer.glb', 'flight', [-50, 0, 6.5]),
  ],
};
