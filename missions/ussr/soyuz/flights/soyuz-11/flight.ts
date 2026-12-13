import type { Flight } from '../../../../../src/types.ts';
import { TAIL, TURN } from '../../../places/tyuratam/site-1.parts.ts';
import { SITE1 } from '../../../places/tyuratam/site-1.ts';
import { soyuzPad } from '../../../places/tyuratam/soyuz-pad.ts';
import { soyuzWalker } from '../../crew/walkout.ts';
import { ferrySpecs, stationFerry } from '../../vehicles/ferry-gallery.ts';
import { onSoyuzPad } from '../../vehicles/gallery.ts';
import { salyut } from '../../vehicles/salyut.ts';
import { SOYUZ11 } from '../../vehicles/soyuz-7koks-flown.ts';
import { WEATHER } from './weather.ts';

const launch = '1971-06-06T04:55:09Z';
const elapsed = (at: string) => (Date.parse(at) - Date.parse(launch)) / 1000;
const dock = elapsed('1971-06-07T07:49:00Z');
const separate = elapsed('1971-06-29T18:28:00Z');
const landing = elapsed('1971-06-29T23:16:52Z');
const vehicle = stationFerry(11, SOYUZ11.chutes);
export const flight: Flight = {
  id: 'ussr/soyuz/soyuz-11',
  nation: 'USSR',
  agency: 'TsKBEM',
  program: 'Soyuz',
  designation: 'Soyuz 11',
  callsign: 'Yantar',
  spacecraft: 'Soyuz 7K-OKS No. 32 · 11F615A8',
  launchVehicle: 'Soyuz 11A511 · Kh15000-024',
  launch,
  site: SITE1,
  weather: WEATHER,
  opens: { at: -7200, model: 'pad', view: 'towers' },
  launchSite: SITE1.name,
  crew: ['Georgiy T. Dobrovolskiy', 'Vladislav N. Volkov', 'Viktor I. Patsayev'],
  summary:
    'The first crew to live aboard a space station spent more than three weeks at Salyut 1. All three died when their cabin lost pressure on the way home.',
  facts: [
    { label: 'Station', value: 'Salyut 1 · DOS-1' },
    { label: 'First aboard', value: 'Viktor Patsayev' },
    { label: 'Crew at launch', value: 'Backup crew selected days before flight' },
  ],
  timeline: [
    { t: 0, event: 'Dobrovolskiy, Volkov and Patsayev leave Site 1.' },
    { t: dock, event: 'Soyuz 11 docks with Salyut 1. After pressure checks, Patsayev leads the way inside.' },
    { t: separate, event: 'Soyuz 11 undocks, leaving the station empty.' },
    {
      t: elapsed('1971-06-29T22:47:28Z'),
      event: 'The modules separate. A ventilation valve opens and the descent capsule loses pressure.',
    },
    { t: landing, event: 'The capsule lands automatically in Kazakhstan. The recovery team finds no survivors.' },
  ],
  specs: [
    ...ferrySpecs,
    {
      group: 'Flight',
      label: 'Time docked',
      value: separate - dock,
      unit: 's',
      confidence: 'derived',
      note: 'Spacefacts, Soyuz 11 flight table, between docking and undocking to the minute.',
    },
    {
      group: 'Flight',
      label: 'Duration',
      value: landing,
      unit: 's',
      confidence: 'derived',
      note: 'McDowell 1971-053 to Spacefacts, Soyuz 11 landing.',
    },
  ],
  motors: [],
  models: [
    onSoyuzPad(vehicle, TURN, TAIL),
    soyuzPad,
    soyuzWalker('crew', 'Georgiy Dobrovolskiy', 'models/ussr/soyuz/soyuz-11/crew.glb', 'flight', [-23, 0, 8]),
    soyuzWalker('engineer', 'Vladislav Volkov', 'models/ussr/soyuz/soyuz-11/engineer.glb', 'flight', [-26, 0, 5]),
    soyuzWalker('researcher', 'Viktor Patsayev', 'models/ussr/soyuz/soyuz-11/researcher.glb', 'flight', [-26, 0, 11]),
    salyut(11),
  ],
};
