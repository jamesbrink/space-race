import { assumed, doc, estimated } from '../../../../../src/measure.ts';
import type { DayWeather } from '../../../../../src/types.ts';
import { ALOFT, HOURS } from './aloft.ts';

const at = '1971-06-06T06:00:00Z';
const source = 'NOAA Integrated Surface Database, Zhosaly 35953099999, ' + at;
export const WEATHER: DayWeather = {
  observed: { where: 'Zhosaly · regional station, conditions at Site 1 assumed', at, source },
  high: {
    kind: 'cirrus',
    cover: doc(0.625, source + ' · five oktas, CH 2 with no lower cloud'),
    base: estimated(9000, 'High cloud as for Soyuz 5. No measured high base.'),
    depth: estimated(0.2, 'Optical depth as for Soyuz 4.'),
  },
  wind: {
    from: assumed(50, source + ' · station direction applied at Site 1'),
    speed: assumed(8.2, source + ' · station speed applied at Site 1'),
  },
  visibility: assumed(50000, source + ' · station visibility applied at Site 1'),
  haze: estimated(1500, 'Dry steppe haze depth as for earlier Soyuz launches.'),
  aloft: ALOFT,
  hours: HOURS,
};
