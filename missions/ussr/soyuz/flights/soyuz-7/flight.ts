import type { Flight } from '../../../../../src/types.ts';
import { TAIL, TURN } from '../../../places/tyuratam/site-1.parts.ts';
import { SITE1 } from '../../../places/tyuratam/site-1.ts';
import { soyuzPad } from '../../../places/tyuratam/soyuz-pad.ts';
import { soyuzWalker } from '../../crew/walkout.ts';
import { approachEvents, OCTOBER_1969 } from '../../encounters.ts';
import { earlyGallery, passiveSpecs } from '../../vehicles/early-gallery.ts';
import { onSoyuzPad } from '../../vehicles/gallery.ts';
import { WEATHER } from './weather.ts';

const launch = OCTOBER_1969.targetLaunch;
const elapsed = (at: string) => (Date.parse(at) - Date.parse(launch)) / 1000;
const landing = elapsed(OCTOBER_1969.targetReturn);
const vehicle = earlyGallery('soyuz-7', 'Soyuz 7', {
  joint: { kind: 'passive', partner: 'Soyuz 8' },
  crew: { commander: 'Filipchenko', starboard: 'Volkov', port: 'Gorbatko' },
  room: {
    summary: 'The forward room carried a receiving cone.',
    detail: 'Even if the docking had worked, the two crews would have stayed in their own ships. There was no passage through this joint.',
  },
  landing: {
    summary: 'All three men came back in the same capsule.',
    detail:
      'Gorbatko occupied the third place on this research flight. In January two crew had left the passive ship through its side hatch.',
  },
});

export const flight: Flight = {
  id: 'ussr/soyuz/soyuz-7',
  nation: 'USSR',
  agency: 'TsKBEM',
  program: 'Soyuz',
  designation: 'Soyuz 7',
  callsign: 'Buran',
  spacecraft: 'Soyuz 7K-OK(P) No. 15',
  launchVehicle: 'Soyuz 11A511 · Yu15000-19',
  launch,
  site: SITE1,
  weather: WEATHER,
  opens: { at: -7200, model: 'pad', view: 'towers' },
  launchSite: SITE1.name,
  crew: ['Anatoliy V. Filipchenko', 'Vladislav N. Volkov', 'Viktor V. Gorbatko'],
  summary: 'Filipchenko, Volkov and Gorbatko waited for Soyuz 8. The two ships never got close enough to dock.',
  facts: [
    { label: 'Call sign', value: 'Buran' },
    { label: 'Role', value: 'Passive target for Soyuz 8' },
    { label: 'Crew on return', value: 'All three' },
  ],
  timeline: [
    { t: 0, event: 'Filipchenko, Volkov and Gorbatko join Soyuz 6 in orbit after launch from Site 1.' },
    { t: elapsed(OCTOBER_1969.chaserLaunch), event: 'The approaching ship launches from Site 31.' },
    ...approachEvents(elapsed),
    { t: elapsed(OCTOBER_1969.observerReturn), event: 'Soyuz 6 returns without seeing a docking.' },
    { t: landing, event: 'The three men land together.' },
  ],
  specs: [
    ...passiveSpecs,
    {
      group: 'Flight',
      label: 'Duration',
      value: landing,
      unit: 's',
      confidence: 'derived',
      note: 'McDowell R-7 launch log to Spacefacts Soyuz 7 landing time, to the second.',
    },
  ],
  motors: [],
  models: [
    onSoyuzPad(vehicle, TURN, TAIL),
    soyuzPad,
    soyuzWalker('crew', 'Anatoliy Filipchenko', 'models/ussr/soyuz/soyuz-7/crew.glb', 'flight', [-23, 0, 8]),
    soyuzWalker('engineer', 'Vladislav Volkov', 'models/ussr/soyuz/soyuz-7/engineer.glb', 'flight', [-26, 0, 5]),
    soyuzWalker('researcher', 'Viktor Gorbatko', 'models/ussr/soyuz/soyuz-7/researcher.glb', 'flight', [-26, 0, 11]),
  ],
};
