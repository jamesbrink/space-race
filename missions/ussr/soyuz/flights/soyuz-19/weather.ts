import { assumed, doc, estimated } from '../../../../../src/measure.ts';
import type { DayWeather } from '../../../../../src/types.ts';
import { ALOFT, HOURS } from './aloft.ts';

const at = '1975-07-15T12:00:00Z';
const source = 'NOAA Integrated Surface Database, Zhosaly 35953099999, ' + at;
export const WEATHER: DayWeather = {
  observed: { where: 'Zhosaly · regional station, conditions at Site 1 assumed', at, source },
  low: {
    kind: 'cumulus',
    cover: doc(0.375, source + ' · three oktas of CL 1'),
    base: doc(1750, source + ' · GF1 base class 1500–2000 m, encoded midpoint'),
    depth: estimated(500, 'Fair-weather cumulus, shallow tops.'),
    size: estimated(1200, 'Width estimated for small cumulus.'),
    wind: { from: estimated(50, 'Surface direction used at cloud base.'), speed: estimated(3, 'Surface speed used at cloud base.') },
  },
  wind: {
    from: assumed(50, source + ' · station direction applied at Site 1'),
    speed: assumed(3, source + ' · station speed applied at Site 1'),
  },
  visibility: assumed(50000, source + ' · station visibility applied at Site 1'),
  haze: estimated(1500, 'Dry steppe haze depth as for earlier Soyuz launches.'),
  aloft: ALOFT,
  hours: HOURS,
};
