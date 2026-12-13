# Voskhod 1

**12 to 13 October 1964 · Vladimir Komarov, Konstantin Feoktistov, Boris Yegorov · callsign Рубин (Rubin, "Ruby") · Voskhod 3KV No. 3 · Voskhod 11A57 No. R15000-04 · Site 1, Tyuratam**

The first crew of more than one: a pilot, an engineer and a doctor in a Vostok's ball with its
ejection seat taken out and three couches put in across it. They flew without pressure suits, on a
launch vehicle with no escape system, and were the first to land inside their ship. Sixteen orbits
in one day, seventeen minutes and three seconds. The man who had ordered the flight spoke to them
on the third orbit and was out of office before they got back to Moscow. Backups: Boris Volynov,
Georgiy Katys, Aleksey Sorokin and Vasiliy Lazarev.

## What is built, and what is not

| | State |
| --- | --- |
| Spacecraft (3KV No. 3) | **built**: [spacecraft.md](spacecraft.md), [model/vehicle.py](model/vehicle.py). The Voskhod's model ([voskhod.md](../../vehicles/voskhod.md)), which is the Vostok's with what a 3KV had instead of the ejection seat and on top of the sphere: three couches a quarter turn from the seat's line, the reserve braking engine on the forward pole. No dimension of either was found: both are scaled off OKB-1's general drawing and photographs |
| Launch vehicle (11A57 No. R15000-04) | **built**: [voskhod-11a57.md](../../vehicles/voskhod-11a57.md). The Vostok launcher's core and boosters under the larger third stage, Block I, with its aft section, adapter and a fairing with a conical nose |
| Crew in the couches | **built**: three figures in what the crew flew in, a grey wool suit and the headset's white cap ([flight-suit.md](../../crew/flight-suit.md)). One build for all three: none of their heights was found |
| Launch site (Site 1 on 12 October 1964) | **built**: [pad.ts](pad.ts), [model/pad.py](model/pad.py), the site's modules at that date, with the morning's bus. The pad is built as it stood for the Vostoks: what was raised or added for a vehicle 5.8 m taller is not found, so the lift stops short of the ship's hatch ([site-1.md](../../../places/tyuratam/site-1.md), "What stood when"). The surroundings are the site's of August 1961 |
| Crew to be walked as | **built**: Komarov, the couches' figure standing ([model/crew.py](model/crew.py), [flight-suit.parts.ts](../../crew/flight-suit.parts.ts)), 1.70 m as all three are (estimated). He walks the pad in the cabin's wool suit, cap and slippers: the blue jacket and the boots he wore to the lift are not built |
| The day's weather as data | **written**: [weather.ts](weather.ts), the range's own figures as Kamanin gives them and NOAA ISD at Kazalinsk and Aralsk; the air over the pad from ERA5 ([aloft.ts](aloft.ts)) |
| Trajectory, the orbit as data, the flight as flown | **written**: [orbital.ts](orbital.ts), flown as [mission.md](mission.md) says; below |

So the flight has all three places: the Gallery, with the whole vehicle to be turned, cut open and
taken apart; the Launch site on the morning of 12 October 1964; and Fly, from the pad to the
ground.

## The flight as flown

From [mission.md](mission.md). The ascent is flown on the 11A57's figures as read (the Vostok-K's
blocks with the later engines, Block I at its maker's thrust on Brügge's load) and Kosmos 47's
instants, Block I cut by the guidance where the orbit reached has the published period: at 530 s
where the record has 523, with 0.6 t left, at 7,870 m/s, level at 177.5 km. What is shown is one
state flown from the pad to the ground (docs/agents/simulator.md, "One state"). Its period holds
(90.1 min, the guidance's) and so does its apogee (410.7 km; 409.1 from the published orbit at the
estimated injection, which the figures after this are of; flown whole it comes down 1,198 km short
and 52 km across). The burn at 10:18:58, aimed from the
Sun for the Vostok's 45 s and 136 m/s (neither found for this flight), brings the ball down
**1,066 km short and 106 km across**, in the steppe north-west of the Aral Sea, at 10:43:17, four
minutes early. The burn a minute later would land it 475 km short; Chertok's programmed 10:08:56
4,367 km short: the record cannot hold the landing to a hundred kilometres. Under two main canopies
taken as the Vostok's the ball falls 7.4 m/s, inside Kamanin's 7 to 8, and the soft-landing rocket
worked from those figures leaves it 2.1 m/s at the ground, not the design's 0.2. Every miss is
recorded in src/sim/misses.ts, nothing adjusted. The crew land in the ball: nobody ejects.

## What happened

All times are Moscow time (UTC+3) unless they say otherwise. Kamanin's diary keeps the range's
clock at the pad, two hours ahead of Moscow, and says so: his times there are converted here.

The ship came out of a decision of early 1964 to fly three men at once before the Americans flew
two. There was no new spacecraft to do it with, so OKB-1 altered the Vostok: the draft plan was
finished in August, and what it removed was the ejection seat with its parachute and survival kit,
the pressure suit and its air conditioning, the film camera and the biological experiments. In went
three couches, a reserve braking engine, a second main parachute with a rocket in its lines, an
orientation system that worked in the dark, a new radio and television. The escape tower meant for
the next ship was not ready, and the flight went without one. The plan itself said rescue would be
"difficult" for the first 25 to 44 seconds.

The whole landing system was dropped once from an aircraft at Feodosiya on 6 September, in the ball
Titov had flown, and the parachute hatch did not blow: the ball was destroyed. More drops followed
and worked, the last of them watched by Korolev from a helicopter. On 6 October a ship of the same
kind, 3KV No. 2, went up with dummies as Kosmos 47, flew a day and came down whole, dragged 160 m
by the wind; its third stage's thrust had sagged by a tenth for three seconds, for no reason anyone
found before the crew flew.

The crew had been argued over since the spring. Komarov was a cosmonaut of the first group.
Feoktistov was one of the ship's own designers and Yegorov a doctor, both on a much shortened
training.
On 9 October the State Commission confirmed them and set the launch for 10:30 on the 12th; the same
day they lay in their couches in the assembly building while the Commission's members climbed to
the hatch in pairs to look. "Very cramped," Kamanin wrote, "their poses are uncomfortable, it is
hard to change position, there is perhaps a fifth of the living room there was in the Vostoks."

The 12th was still and frosty. Without suits to put on, the morning was short: up at 06:30 by the
range's clock, breakfast, sensors, and ready by nine. The bus reached the pad at 08:15 Moscow time.
Komarov reported to the chairman as an engineer lieutenant colonel; they rode up in the lift,
Feoktistov and Yegorov first; at the top they took off their jackets and boots, put on slippers
and went in, Yegorov first, then Feoktistov, Komarov last, and by 08:35 they were checking the
ship. Korolev, by Kamanin's account, was shaking. Liftoff was at 10:30:01. "An agonising 523
seconds," Kamanin wrote, "and a sigh of relief: the ship was in orbit."

The orbit was 177.5 by 408 km. An hour and a half after liftoff the control post saw the crew by
television and spoke to them; on the third orbit Khrushchev and Mikoyan, on holiday at Pitsunda,
spoke to them by radio. On the sixth orbit Komarov turned the ship by hand against the stars, and
Feoktistov took star sights; on the sixth and seventh Komarov ran the ion engines fitted outside.
Yegorov took blood, measured blood pressure and tested reflexes. Feoktistov and Yegorov were both
disoriented within two or three hours, and stayed so: Feoktistov felt he was upside down, Yegorov
that he was kneeling head down. On the seventh orbit Yegorov's pulse read 46 on the telemetry while
he slept; Komarov took it by hand, and it was 68. The cabin warmed from 15 °C to 21 °C over six
orbits. Voice by VHF was good, short wave was poor, and from the eighth orbit to the thirteenth,
when the ship did not pass over the Soviet Union, nothing was heard at all. Contact came back at
04:28 on the 13th.

At about 08:00 Korolev asked Khrushchev's leave to land, and got it. About an hour later, when he
asked the crew whether they were ready, Komarov answered that they would like to go on: they had
seen many interesting things. The press of the day printed Korolev's reply as a line of *Hamlet*
(«Много есть, о друг Горацио, чудес на свете») followed by "We shall work to the programme".
The flight was planned for one day and the stores and air would have stretched to two or three.

The descent was heard badly. The ship turned itself at 09:55:39 and fired its braking engine over
the Gulf of Guinea at 10:18:58 (by the one account that gives seconds); ships off Africa reported
the engine's start and stop late. At 10:22:30 Moscow heard the ball's own beacon, which meant the
engine had run and the ball had parted from the instrument module. Direction finders followed it
over the Caspian and the Aral Sea. Then the report that the parachute hatch had blown, and nothing:
the aerial in the parachute lines was silent. A search pilot, Mikhaylov in an Il-14, saw it in the
air 40 km east of Maryevka. Korolev took the microphone from the operator: one parachute or two?
Two. Minutes later the same pilot saw the ball on the ground and three people beside it, waving.
It was 10:47, 312 km north-east of Kustanay.

They were flown by helicopter to Kokchetav and on to Kustanay, where a telephone call with
Khrushchev had been arranged. Word came from Moscow not to wait for it. They reached Tyuratam that
evening and reported to some two hundred people the next morning. That night the Central Committee
met; on the morning of the 15th it was announced that Khrushchev had been relieved. The crew were
received in Moscow on the 19th by his successors.

## Timeline

Moscow time. An hour given for an orbit's number is reckoned from the period and says "about".

| Moscow time | Event | Source |
| --- | --- | --- |
| 12 October, 06:00 | The State Commission meets 200 m from the rocket | Kamanin (08:00 local) |
| 08:15 | The bus reaches the pad | Kamanin (10:15 local); Siddiqi p. 423 |
| 08:35 | All three aboard: Yegorov, Feoktistov, Komarov | Kamanin (10:35 local) |
| 10:30:01 | Liftoff | Siddiqi p. 423 and launch log; McDowell |
| +523 s | Third stage cut off: in orbit | Kamanin; Siddiqi p. 423. Chertok: separation called "after 525 seconds" |
| about 11:30 | The orbit reported "almost as calculated" | Kamanin |
| about 12:00 | First television and voice | Kamanin |
| third orbit, about 13:30 to 15:00 | Khrushchev and Mikoyan speak to the crew | TASS, *Заря Востока*, 13 October |
| sixth orbit, about 18:00 to 19:30 | Komarov orients the ship by hand against the stars; Feoktistov's star sights; television | TASS; Kamanin |
| seventh orbit | Television again; Yegorov's pulse of 46; supper | Kamanin; TASS |
| orbits 8 (or 9) to 13 | No pass over the Soviet Union; no contact | Kamanin (8th to 13th); TASS (9th to 13th) |
| 13 October, 04:28 | Contact resumes on the 13th orbit | TASS |
| about 08:00 | Korolev asks Khrushchev's permission to land | Chertok, p. 240 |
| about 09:00 | The crew asks to go on; refused | TASS, 15 October; Kamanin; Chertok; Siddiqi p. 425 |
| 09:55:39 | Automatic orientation begins | RussianSpaceWeb |
| 10:18:58 | Braking engine fires, over the Gulf of Guinea | RussianSpaceWeb. Chertok, p. 241, has 10:08:56 as the programmed time |
| 10:22:30 | Moscow hears the descent module's beacon | Kamanin |
| 10:25 | The ships *Dolinsk* and *Krasnodar* confirm engine start and cutoff | Chertok, p. 241 |
| 10:47 (10:47:04 by the duration) | Landing | TASS, 13 October; 10:30:01 plus 24:17:03 |
| 16:30 | The crew lands at Tyuratam in an Il-18 | Kamanin (18:30 local) |
| 14 October, 10:00 | The crew reports to the State Commission | Kamanin |
| 15 October, morning | Khrushchev's removal announced | Kamanin |
| 19 October | Moscow: Vnukovo 12:30, Red Square 14:00 | Kamanin |

## The flight in numbers

| | Value | Source |
| --- | --- | --- |
| Liftoff | 12 October 1964, 07:30:01 UTC (10:30:01 Moscow time) | Siddiqi p. 423: "exactly 1030 hours, 1 second Moscow Time", and his launch log; McDowell's log |
| Orbit as announced | 178 × 409 km, "about 65°", 90.1 min, "by preliminary data" | TASS, 12 October 1964 (*Заря Востока* No. 241). The registration at the United Nations (A/AC.105/INF.83) has 178 × 409 km and 65°, and no period |
| Orbit as reached | 177.5 × 408 km, 64.9° | Siddiqi p. 423; the Soviet encyclopedia (177.5 × 408) |
| Orbits | 16; braking on the 16th, landing at the start of the 17th | Siddiqi, Table IB; Chertok; Kamanin |
| Duration | 1 d 0 h 17 min 3 s | Siddiqi p. 425 and Table IB |
| Mass in orbit | 5,320 kg | Siddiqi p. 412 |
| Landing | 13 October, 10:47 Moscow time; 312 km north-east of Kustanay | TASS; the Soviet encyclopedia; Siddiqi p. 425 |
| Frequencies | voice 143.625, 17.365 and 18.035 MHz; the Signal beacon 19.9944 MHz | TASS, 12 October 1964 |

## The weather

Now data ([weather.ts](weather.ts)). For the launch, Kamanin's diary of 12 October: «Тихое морозное утро, температура — минус 8
градусов ... Метеоусловия для старта идеальные: ветер — 3–4 метра в секунду, видимость — более
20 километров, высокие перистые облака.» A still, frosty morning, −8 °C at six by the range's
clock; wind 3 to 4 m/s, visibility over 20 km, high cirrus. Chertok has the night clear and still
and down to −10 °C; TASS's correspondent has the pad "flooded with a sparing autumn sun". No wind
direction and no cloud height were found at the range. NOAA ISD has two stations that morning:
Kazalinsk, 97 km west, with two oktas of cirrus in filaments at 09:00 UTC and nothing lower, the
wind 020° at 3.1 m/s and 7.2 °C; and Aralsk, with one okta of dense cirrus at 06:00 and the wind 050°
at 3.1 m/s. Dzhusaly has no report for 1964. For the landing
there is only the forecast of the 11th for both places, "clear, wind 5 m/s". Six days earlier, for
Kosmos 47: seven tenths of cloud, wind 8 to 10 m/s gusting to 15, 9 to 12 °C.

## Where the sources disagree

- **The orbit.** 178 by 409 km and 90.1 min (TASS) against 177.5 by 408 (Siddiqi; the Soviet
  encyclopedia). Read as a period node to node, 90.1 min agrees with the heights only over a ball
  of 6,363 km, as the Vostoks' published orbits do (the heights are not said to be over the mean
  Earth: TASS has «минимальное удаление от поверхности Земли»), and that is how it is flown.
  Later catalogues give 336 to 377 km for the apogee (McDowell's launch log 371, his catalogue
  177 × 336 at 64.72° for an epoch of 12 October; Orbital Focus 377; Encyclopedia Astronautica
  178 × 336 at 64.70° and 89.60 min): other fits, on another model of the Earth (Siddiqi, p. 878).
  The inclination is 64.9° in Siddiqi's text; his Table IB gives none for this flight (its 64.77
  is Kosmos 47's and Kosmos 57's).
- **When the braking engine fired.** 10:18:58 (RussianSpaceWeb) or 10:08:56 (Chertok, as the time
  in the sequencer's programme). The beacon heard at 10:22:30 and the landing at 10:47 fit the
  first.
- **Where it landed.** 312 km north-east of Kustanay (the encyclopedia; Siddiqi). spacefacts.de
  prints "northwest" beside coordinates of 54°02′ N 68°08′ E, which are north-east; English
  Wikipedia has 52°02′ N. Kamanin has it seen 40 km east of Maryevka and down 60 km east of it.
  No survey was found.
- **How long escape was impossible.** To the 25th to 44th second "difficult" (OKB-1's plan, in
  Siddiqi); to the 27th "in fact impossible", then to the 44th "difficult but possible" (Kamanin,
  14 September); to the 20th (Kamanin, 22 August); "the first minute or so" (Siddiqi, p. 423).
- **The Hamlet line.** Printed in 1964 and in Golovanov; left unfinished in other tellings; said
  by Feoktistov and not Komarov to have been provoked, in another; and absent from Chertok, whose
  Korolev says only "But that wasn't the agreement!"
- **The margin.** Three days of resources (Kamanin, 13 October); two (Chertok). Siddiqi has the
  engineers allowing "at most one full day of safety" for the leak.
- **How soft the landing was.** "Soft" at the press conference of 21 October. Feoktistov, later:
  sparks from their eyes, and the ball rolled over and left them hanging in their straps.
- **Kosmos 47's dummies.** Two (Kamanin) or three (Siddiqi).
- **The suits' colour.** Grey (Kamanin; Siddiqi) or "dark" (TASS's correspondent).
- **The couches' travel.** 200 to 300 mm (Siddiqi) or 20 to 40 mm (Kamanin).
- **The mass.** 5,320 kg (Siddiqi) against Chertok's "5.7 metric tons".
- **The launch time.** Russian Wikipedia's box has 07:26:00 UTC from NSSDC; every other source
  read has 10:30 Moscow time, and those that give seconds, 10:30:01.

## The sky at liftoff

Computed by `src/world` from [site-1.ts](../../../places/tyuratam/site-1.ts) and the launch instant
(07:30:01 UTC), and held to these figures by `tests/world.test.mjs`:

| | Azimuth | Elevation |
| --- | --- | --- |
| Sun | 179.0° | 36.6° |
| Moon | 115.6° | 9.9° below the horizon, 38% lit: waxing, not yet at first quarter |

Within a few minutes of local noon: the Sun due south and as high as it would get that day, which
in mid-October at 46° north is not high. The Moon had not risen.

## Sources

In order of weight; full entries in [docs/sources.md](../../../../../docs/sources.md), "Voskhod".

1. Kamanin's diary, August to October 1964: the crew, the drop tests, Kosmos 47, the morning at the
   pad, the shifts at the control post, the landing as it was heard, the crew's reports.
2. Siddiqi, *Challenge to Apollo*, pp. 409 to 426, the launch log and Table IB: the design from
   Korolev's draft plan, the numbers, the flight.
3. The TASS reports of 12 to 21 October 1964 as the Tbilisi daily *Заря Востока* printed them.
4. Chertok, *Rockets and People*, vol. 3, pp. 230 to 243.
5. OKB-1's general drawing of the 3KV, 17 April 1964 (RGANTD), and the photographs of the ship in
   assembly and of its flown descent module: for the model.
6. Zak, RussianSpaceWeb, the Voskhod pages (secondary): the times of the descent, the design,
   Feoktistov's later account.
7. McDowell's launch log: the launch vehicle's number.

The instrument board follows the PD-3-3KV photographed in Tyapchenko’s figure 3. Its outline, dial spacing and 400 mm width are estimated. The orbital position indicator follows the simulated spacecraft. The other readings are illustrative.

The walking figure starts on the west side of the launch deck, on the approach to the erector stair. The standing mark (site X/Z −18.5/9 m) and heading toward the rocket are estimated: 2.7 m south-east of the Vostok pilots' mark (−19.5/6.5 m), because the launch ring, turned to this flight's azimuth, puts a support truss between that mark and the rocket.
