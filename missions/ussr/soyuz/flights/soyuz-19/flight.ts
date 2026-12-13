import { assumed } from '../../../../../src/measure.ts';
import type { Flight } from '../../../../../src/types.ts';
import { ASTP } from '../../../../astp.ts';
import { TAIL, TURN } from '../../../places/tyuratam/site-1.parts.ts';
import { SITE1 } from '../../../places/tyuratam/site-1.ts';
import { soyuzPad } from '../../../places/tyuratam/soyuz-pad.ts';
import { soyuzWalker } from '../../crew/walkout.ts';
import { astpGallery } from '../../vehicles/astp-gallery.ts';
import { CRAFT, onSoyuzPad, soyuzGallerySpecs } from '../../vehicles/gallery.ts';
import { SOYUZ11 } from '../../vehicles/soyuz-7koks-flown.ts';
import { WEATHER } from './weather.ts';

const launch = ASTP.soyuzLaunch;
const elapsed = (at: string) => (Date.parse(at) - Date.parse(launch)) / 1000;
const vehicle = astpGallery('soyuz-19', 'Soyuz 19', 'Leonov', 'Kubasov', assumed(SOYUZ11.chutes.value, SOYUZ11.chutes.source), false);
const hardware = 'Portree, Mir Hardware Heritage, §1.9.1';

export const flight: Flight = {
  id: 'ussr/soyuz/soyuz-19',
  nation: 'USSR',
  agency: 'NPO Energia',
  program: 'Soyuz',
  designation: 'Soyuz 19',
  callsign: 'Soyuz',
  spacecraft: 'Soyuz 7K-TM No. 75',
  launchVehicle: 'Soyuz-U 11A511U · F 15000-017',
  launch,
  site: SITE1,
  weather: WEATHER,
  opens: { at: -7200, model: 'pad', view: 'towers' },
  launchSite: SITE1.name,
  crew: ['Aleksey A. Leonov', 'Valeriy N. Kubasov'],
  summary: 'Leonov and Kubasov met Apollo in orbit. The two crews docked twice, taking turns operating the capture mechanism.',
  facts: [
    { label: 'Call sign', value: 'Soyuz' },
    { label: 'Partner', value: 'Apollo CSM-111 and docking module DM-2' },
    { label: 'Docking system', value: 'APAS-75' },
  ],
  timeline: [
    { t: 0, event: 'Soyuz 19 lifts off from Site 1.' },
    { t: elapsed(ASTP.apolloLaunch), event: 'Apollo begins its launch from Pad 39B.' },
    { t: elapsed(ASTP.capture), event: 'Apollo’s extended ring captures the Soyuz collar.' },
    { t: elapsed(ASTP.handshake), event: 'Stafford and Leonov shake hands at the hatch.' },
    { t: elapsed(ASTP.undock), event: 'Apollo moves between Soyuz and the Sun for the eclipse experiment.' },
    { t: elapsed(ASTP.redock), event: 'The crews dock again, this time with Soyuz active.' },
    { t: elapsed(ASTP.separate), event: 'The two spacecraft separate for the last time.' },
    { t: elapsed(ASTP.soyuzLanding), event: 'Leonov and Kubasov land in Kazakhstan.' },
  ],
  specs: [
    {
      group: 'Launch vehicle',
      label: 'Height on the pad',
      value: 49.3,
      unit: 'm',
      confidence: 'assumed',
      note: 'NASA S75-32339, reference stack used for the joint flight.',
    },
    ...soyuzGallerySpecs.filter((s) =>
      [
        'Span across the booster rudders',
        'Orbital module side hatch',
        'Descent module length',
        'Descent module diameter',
        'Maximum diameter',
      ].includes(s.label),
    ),
    {
      group: CRAFT,
      label: 'Length',
      value: 7.48,
      unit: 'm',
      confidence: 'documented',
      note: hardware + ' (guide tip as end datum estimated).',
    },
    { group: CRAFT, label: 'Deployed solar array span', value: 8.37, unit: 'm', confidence: 'documented', note: hardware },
    {
      group: 'Flight',
      label: 'Duration',
      value: elapsed(ASTP.soyuzLanding),
      unit: 's',
      confidence: 'derived',
      note: 'JSC-10607, table 3-II, Soyuz touchdown less Soyuz launch.',
    },
  ],
  motors: [],
  models: [
    onSoyuzPad(vehicle, TURN, TAIL),
    soyuzPad,
    soyuzWalker('crew', 'Aleksey Leonov', 'models/ussr/soyuz/soyuz-19/crew.glb', 'sokol-k', [-23, 0, 8]),
    soyuzWalker('engineer', 'Valeriy Kubasov', 'models/ussr/soyuz/soyuz-19/engineer.glb', 'sokol-k', [-26, 0, 5]),
  ],
};
