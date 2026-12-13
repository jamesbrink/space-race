import { assumed, doc, estimated } from '../../../../../src/measure.ts';
import type { DayWeather } from '../../../../../src/types.ts';
import { ALOFT, HOURS } from './aloft.ts';

const at = '1969-10-11T12:00:00Z';
const source = 'NOAA Integrated Surface Database, Zhosaly 35953099999, ' + at;
export const WEATHER: DayWeather = {
  observed: { where: 'Zhosaly · regional station, conditions at Site 31 assumed', at, source },
  middle: {
    kind: 'altocumulus',
    cover: doc(0.75, source + ' · GF1 total'),
    base: doc(3600, source + ' · CIG ceiling'),
    note: 'Six oktas total, CM 9. Two oktas of lower fragments around 450 m are folded into the one deck.',
  },
  wind: {
    from: assumed(230, source + ' · WND direction applied at Site 31'),
    speed: assumed(9.8, source + ' · WND speed applied at Site 31'),
  },
  visibility: assumed(45000, source + ' · VIS applied at Site 31'),
  haze: estimated(1500, 'Dry steppe haze depth as for earlier Soyuz launches.'),
  aloft: ALOFT,
  hours: HOURS,
};
