import { assumed, doc, estimated } from '../../../../../src/measure.ts';
import type { DayWeather } from '../../../../../src/types.ts';
import { ALOFT, HOURS } from './aloft.ts';

const at = '1969-10-13T09:00:00Z';
const source = 'NOAA Integrated Surface Database, Zhosaly 35953099999, ' + at;
export const WEATHER: DayWeather = {
  observed: { where: 'Zhosaly · regional station, conditions at Site 31 assumed', at, source },
  middle: {
    kind: 'stratocumulus',
    cover: doc(1, source + ' · GF1 total'),
    base: doc(960, source + ' · CIG ceiling'),
    note: 'GA1 gives overcast stratocumulus at 960 m, also the CIG ceiling. GF1 reports a coarser base class.',
  },
  wind: {
    from: assumed(180, source + ' · WND direction applied at Site 31'),
    speed: assumed(9.8, source + ' · WND speed applied at Site 31'),
  },
  visibility: assumed(24000, source + ' · VIS applied at Site 31'),
  haze: estimated(1500, 'Dry steppe haze depth as for earlier Soyuz launches.'),
  aloft: ALOFT,
  hours: HOURS,
};
