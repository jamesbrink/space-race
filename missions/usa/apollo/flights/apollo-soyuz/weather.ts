// Atmospheric Environment for ASTP (SA-210) Launch: https://ntrs.nasa.gov/citations/19760012583
import { derived, doc, estimated } from '../../../../../src/measure.ts';
import type { DayWeather } from '../../../../../src/types.ts';
import { ALOFT, HOURS } from './aloft.ts';
import { launchUTC } from './record.ts';

const report = 'NASA TM X-64990, Atmospheric Environment for ASTP (SA-210) Launch';
const tower = `${report}, table 2, NASA 150 m Ground Wind Tower at range zero`;
const pole = `${report}, tables 2 and 5, southeast Pad 39B light pole at 18.3 m above grade at range zero`;

export const WEATHER: DayWeather = {
  observed: {
    where: 'NASA ground wind tower and Pad 39B southeast light pole',
    at: launchUTC,
    source: `${report}, §§IV–V and tables 2 and 5`,
  },
  low: {
    kind: 'cumulus',
    cover: doc(0.2, tower),
    base: doc(884, tower),
    depth: estimated(2400, 'Estimated depth of the lower convective cloud bodies, drawn with the cumulus renderer.'),
    size: estimated(1800, 'Estimated width of the convective cloud bodies.'),
    wind: {
      from: estimated(135, `${report}, fig. 6, read near 1.5 km.`),
      speed: estimated(6.5, `${report}, fig. 5, read near 1.5 km.`),
    },
    note: 'The ground tower recorded cumulonimbus and no rain or lightning at launch. The low-layer renderer represents it with tall cumulus.',
  },
  middle: {
    kind: 'altocumulus',
    cover: doc(0.2, tower),
    base: derived(14000 * 0.3048, `${tower}, 14,000 ft converted to metres. The printed metric column drops a digit.`),
  },
  high: {
    kind: 'cirrus',
    cover: doc(0.4, tower),
    base: doc(10058, tower),
    depth: estimated(0.22, 'Estimated optical depth of the reported partial cirrus layer.'),
    note: 'The ground tower reported five tenths total sky cover, with overlap between the three layers.',
  },
  wind: { from: doc(115, pole), speed: doc(4.6, pole) },
  visibility: derived(16000, `${tower}, published 16 km converted to metres.`),
  haze: estimated(1100, 'Estimated vertical extent of the coastal haze for the observed horizontal visibility.'),
  aloft: ALOFT,
  hours: HOURS,
};
