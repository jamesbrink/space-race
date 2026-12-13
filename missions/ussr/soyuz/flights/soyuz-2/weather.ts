import { assumed, doc, estimated } from '../../../../../src/measure.ts';
import type { DayWeather } from '../../../../../src/types.ts';
import { ALOFT, HOURS } from './aloft.ts';

const at = '1968-10-25T09:00:00Z';
const source = 'NOAA Integrated Surface Database, Kazaly 35849099999, ' + at;
export const WEATHER: DayWeather = {
  observed: { where: 'Kazaly · regional station, conditions at Site 1 assumed', at, source },
  middle: {
    kind: 'altocumulus',
    cover: doc(0.875, source + ' · seven oktas, CM 3'),
    base: doc(2400, source + ' · CIG 02400, reported ceiling class'),
  },
  wind: {
    from: assumed(140, source + ' · station direction applied at Site 1'),
    speed: assumed(5.1, source + ' · station speed applied at Site 1'),
  },
  visibility: assumed(20000, source + ' · station visibility applied at Site 1'),
  haze: estimated(1500, 'Dry steppe haze depth as for earlier Soyuz launches.'),
  aloft: ALOFT,
  hours: HOURS,
};
