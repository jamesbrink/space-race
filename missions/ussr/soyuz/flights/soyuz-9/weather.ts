import { assumed, doc, estimated } from '../../../../../src/measure.ts';
import type { DayWeather } from '../../../../../src/types.ts';
import { ALOFT, HOURS } from './aloft.ts';

const at = '1970-06-01T18:00:00Z';
const source = 'NOAA Integrated Surface Database, Zhosaly 35953099999, ' + at;
export const WEATHER: DayWeather = {
  observed: { where: 'Zhosaly · regional station, conditions at Site 31 assumed', at, source },
  middle: {
    kind: 'altocumulus',
    cover: doc(0.75, source + ' · GF1 total'),
    base: doc(240, source + ' · CIG ceiling'),
    note: 'Six oktas total, CM 9 and CH 2. One sheet at the low reported ceiling represents the mixed layers. The reported genus and height are unusual together.',
  },
  wind: {
    from: assumed(50, source + ' · WND direction applied at Site 31'),
    speed: assumed(11.8, source + ' · WND speed applied at Site 31'),
  },
  visibility: assumed(50000, source + ' · VIS applied at Site 31'),
  haze: estimated(1500, 'Dry steppe haze depth as for earlier Soyuz launches.'),
  aloft: ALOFT,
  hours: HOURS,
};
