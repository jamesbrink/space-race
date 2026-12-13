import { doc } from '../../../src/measure.ts';

/** UTC shared by the ships’ records. These events describe the encounter in the Gallery only. */
// Afanasyev and Vorontsov, The First Soyuz Spacecraft, Soyuz 2/3. Approach time from Mishin's diary, 26 October.
export const OCTOBER_1968 = {
  chaserLaunch: '1968-10-26T08:34:18Z',
  approach: '1968-10-26T09:15:00Z',
};

// Soyuz 4/5 crew press conference, pp. 4–7, and the Spacefacts Soyuz 5 flight table, to the minute.
export const JANUARY_1969 = {
  dock: '1969-01-16T08:20:00Z',
  separate: '1969-01-16T12:55:00Z',
};

// McDowell, R-7 launch log, and Spacefacts, Soyuz 6–8 mission tables.
export const OCTOBER_1969 = {
  observerLaunch: '1969-10-11T11:10:00Z',
  targetLaunch: '1969-10-12T10:44:42Z',
  chaserLaunch: '1969-10-13T10:19:09Z',
  observerReturn: '1969-10-16T09:52:47Z',
  targetReturn: '1969-10-17T09:25:05Z',
  chaserReturn: '1969-10-18T09:09:58Z',
};

// Zak, Soyuz-8 completes orbital armada, 15 October. Moscow time was three hours ahead of UTC.
// The three reports give scalar distances only. Do not interpolate them into a relative orbit.
const report = 'Zak, RussianSpaceWeb, Soyuz-8 completes orbital armada, 15 October 1969';
export const groupApproach = {
  observer: 'Soyuz 6',
  target: 'Soyuz 7',
  chaser: 'Soyuz 8',
  programme: 'ussr/soyuz',
  reports: [
    { utc: '1969-10-15T09:10:00Z', metres: doc(10000, report + ' · 12:10 Moscow, approximate') },
    { utc: '1969-10-15T09:20:00Z', metres: doc(4000, report + ' · 12:20 Moscow') },
    { utc: '1969-10-15T09:40:00Z', metres: doc(1700, report + ' · Kamanin, by 12:40 Moscow') },
  ],
  outcome:
    'The crews tried to close by hand and drifted apart. Across the attempts, the closest reported gap was about 500 m. They never docked.',
  source: 'Zak, RussianSpaceWeb, 15 October manoeuvres · Siddiqi, Challenge to Apollo, pp. 707–708',
};

export function approachEvents(elapsed: (utc: string) => number) {
  return groupApproach.reports.map(({ utc, metres }) => ({
    t: elapsed(utc),
    event: `Soyuz 7 and 8 are reported about ${metres.value / 1000} km apart.`,
  }));
}
