# Soyuz 9 · Sokol

**1 Jun 1970 · Andriyan Nikolayev, Vitaliy Sevastyanov · [Site 31](../../../places/tyuratam/site-31.md)**

Nikolayev and Sevastyanov stayed up for 17 days, 16 hours, 58 minutes and 55 seconds. On 9 June they played chess against a team on Earth that included Soyuz 7’s Gorbatko. The game ended in a draw. On landing both men needed help out of the capsule. [FIDE Chess Museum](https://museum.fide.com/thematic_collections/5-chess-sets-you-definitely-havent-seen) · [Siddiqi, pp. 724–728](https://www.nasa.gov/wp-content/uploads/static/history/SP-4408pt2.pdf#page=225)

The [launch log, 1970-041](https://www.planet4589.org/space/gcat/data/launch/R-7.html) gives 19:00:00 UTC. The [Spacefacts mission table](https://spacefacts.de/mission/english/soyuz-9.htm) gives touchdown on 19 Jun 1970 11:58:55 UTC. The Gallery shows the [spacecraft](spacecraft.md) and the Launch site lets each crew member walk to the lift and board. Fly is unavailable.

## At the pad

At liftoff the Sun was at 349.20°, −21.22° and the Moon at 19.70°, −22.51° (DE440, true azimuth then geometric elevation). [Zhosaly at 18:00 UTC](https://noaa-global-hourly-pds.s3.amazonaws.com/1970/35953099999.csv) reported six eighths of cloud, a ceiling at 240 m, wind from 050° at 11.8 m/s and 50 km visibility. The single deck uses that ceiling. The middle and high cloud codes do not explain its low height. Conditions at the pad are assumed from this regional observation. ERA5 supplies the air aloft and the hourly variations.

## Duration check

Run `node --expose-gc --test tests/soyuz-endurance.test.mjs` on Hal 9000. The test advances the existing gravity model, including Earth’s oblateness, for 1,529,935 seconds. It uses the 208 × 220.6 km insertion orbit at 51.7° in [Siddiqi, p. 724](https://www.nasa.gov/wp-content/uploads/static/history/SP-4408pt2.pdf#page=225), with arbitrary orientation and phase for the exercise. The maximum increase in retained JavaScript heap after collection at six-hour intervals was 43,360 bytes in one run. The regression limit is 4 MiB.

This measures the numerical coast only. The actual mission changed orbit. A flight replay still needs the launch, manoeuvres, drag and return, with a separate browser memory check.
