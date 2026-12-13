import type { Flight } from '../../../../../src/types.ts';
import { TAIL, TURN } from '../../../places/tyuratam/site-1.parts.ts';
import { SITE31, site31Pad } from '../../../places/tyuratam/site-31.ts';
import { soyuzWalker } from '../../crew/walkout.ts';
import { approachEvents, OCTOBER_1969 } from '../../encounters.ts';
import { earlyGallery, independentSpecs } from '../../vehicles/early-gallery.ts';
import { CRAFT, onSoyuzPad, orbital } from '../../vehicles/gallery.ts';
import { WEATHER } from './weather.ts';

const launch = OCTOBER_1969.observerLaunch;
const elapsed = (at: string) => (Date.parse(at) - Date.parse(launch)) / 1000;
const landing = elapsed(OCTOBER_1969.observerReturn);
const vehicle = earlyGallery('soyuz-6', 'Soyuz 6', {
  joint: { kind: 'independent' },
  crew: { commander: 'Shonin', starboard: 'Kubasov' },
  room: {
    summary: 'An orbital workshop that could be opened to vacuum.',
    detail:
      'The crew took shelter in the descent module and sealed the hatch. Kubasov could then work the welding unit in the empty room by remote control.',
  },
  landing: {
    summary: 'The crew ran the welding experiment from here.',
    detail:
      'Between the two couches and the welding unit stood the upper hatch. The cosmonauts recovered the samples after restoring air to the work compartment.',
  },
  equipment: [
    {
      node: 'Vulkan',
      name: 'Vulkan welding unit',
      inside: true,
      group: CRAFT,
      order: 2,
      explode: orbital,
      summary: 'A turntable carried metal samples under the welding heads.',
      detail:
        'The apparatus had two compartments. The work chamber opened to vacuum while the power supply stayed sealed. The model shows the sample carrier exposed.',
      facts: [
        ['Mass', 'About 50 kg · Paton Welding Journal, October 2019'],
        ['Case', '368 mm across · estimated'],
      ],
    },
    {
      node: 'ObservationCamera',
      name: 'Observation camera',
      inside: true,
      group: CRAFT,
      order: 2,
      explode: orbital,
      summary: 'The crew were to film the docking from a third ship.',
      detail:
        'The two ships never touched. This camera illustrates the task, using the earlier Soyuz camera as a guide. Its mounting and field of view are uncertain.',
      facts: [
        ['Subjects', 'Soyuz 7 and 8'],
        ['Position', 'Estimated'],
      ],
    },
  ],
});
vehicle.views.push(
  { id: 'vulkan', label: 'Vulkan welding unit', nodes: ['Vulkan'], from: [0.7, 1, 0.9], isolate: true },
  { id: 'camera', label: 'Observation camera', nodes: ['ObservationCamera'], from: [-0.8, 0.4, 1], isolate: true },
);
export const flight: Flight = {
  id: 'ussr/soyuz/soyuz-6',
  nation: 'USSR',
  agency: 'TsKBEM',
  program: 'Soyuz',
  designation: 'Soyuz 6',
  callsign: 'Antey',
  spacecraft: 'Soyuz 7K-OK No. 14',
  launchVehicle: 'Soyuz 11A511 · V15000-14',
  launch,
  site: SITE31,
  weather: WEATHER,
  opens: { at: -7200, model: 'pad', view: 'platform' },
  launchSite: SITE31.name,
  crew: ['Georgiy S. Shonin', 'Valeriy N. Kubasov'],
  summary: 'Shonin and Kubasov went up first to watch two other ships attempt to dock. They also carried a welding laboratory.',
  facts: [
    { label: 'Call sign', value: 'Antey' },
    { label: 'Assignment', value: 'Observe Soyuz 7 and 8' },
    { label: 'First welds in space', value: '16 October 1969' },
  ],
  timeline: [
    { t: 0, event: 'Shonin and Kubasov leave Site 31.' },
    { t: elapsed(OCTOBER_1969.targetLaunch), event: 'Soyuz 7 lifts off from Site 1.' },
    { t: elapsed(OCTOBER_1969.chaserLaunch), event: 'Soyuz 8 leaves the pad used by Soyuz 6 two days earlier.' },
    ...approachEvents(elapsed),
    { t: landing, event: 'The observers are the first crew back on Earth.' },
  ],
  specs: [
    ...independentSpecs,
    {
      group: 'Flight',
      label: 'Duration',
      value: landing,
      unit: 's',
      confidence: 'derived',
      note: 'McDowell R-7 launch log to Spacefacts Soyuz 6 landing time, to the second.',
    },
  ],
  motors: [],
  models: [
    onSoyuzPad(vehicle, TURN, TAIL),
    site31Pad,
    soyuzWalker('crew', 'Georgiy Shonin', 'models/ussr/soyuz/soyuz-6/crew.glb', 'flight', [-48, 0, 3.5]),
    soyuzWalker('engineer', 'Valeriy Kubasov', 'models/ussr/soyuz/soyuz-6/engineer.glb', 'flight', [-50, 0, 6.5]),
  ],
};
