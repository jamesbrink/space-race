# Site 1, Tyuratam ("Gagarin's Start")

The R-7's first launch complex at NIIP-5, the range later called the Baikonur Cosmodrome: Sputnik,
Vostok 1 and every crewed Vostok left from it. Model: [site_1.py](site_1.py), which puts together
one module per piece in [site1/](site1/); built for a flight by its `model/pad.py` (the pad, with
what stood on it that morning) and by [site1/model/](site1/model/) (the place round it, by date).
Its position on the Earth is [site-1.ts](site-1.ts) (`SiteDef`); the ground round it, its sky and
its air are [missions/ussr/places/tyuratam/ground.ts](ground.ts) ("The land", below).

**Status.** The first stage is built and opens as Vostok 1's launch site
(`#ussr/vostok/vostok-1/site`): the platform on its pylons, the flame pit to its mapped rim, the
launch system with the rocket hanging in it, the steppe round it with the tracks that came onto
the platform, and the sky of the morning. What served the rocket that morning and was taken away
before it left is built too, and leaves on the pad's slider at the transcript's times: the erector
with its lift to the hatch, the two service trusses, the upper cable mast ("What served the
rocket", below). The place round the pad is built as well ("The place round the pad", below). What was fixed on
the deck and in the pit is built: the rails in the deck, the mast 110 ft tall (its twin had gone by 1961), the small building,
the flame deflector, the pit base with its two trenches and the sump, the road down the pit and the
cut in its north rim ("The platform", "The flame pit", below). The launch system lets go: the four
supports fall back as the rocket leaves, on the flight's clock ("Moving parts", below). The land has its
relief: the pad on the brow of a scarp, the bunker and the buildings on the steppe 8 m under it ("The land",
below). Still to come: the place for later Vostoks. Each section below says what of it is in the
model, and the last lists what is left out.

The place round the pad is built as it stood that April (`site1/model/1961-04.py`, `pnpm model site-1`,
the flight's `surroundings`): the command bunker, the storage bunker, the buildings by the pad, the
positions round the pit's rim, the spoil heap, the cable conduit, the double fence with its lights and
towers, and the roads painted on the land. "The place round the pad", below.

**Nobody has published a drawing of this place.** Its plan and heights are what the CIA's
photographic interpreters measured off U-2 photographs of 1957 to 1959, the launch system's are a
Soviet technical description of the system as it was later, and the rest is today's map and the
film of the morning. Each figure says which, and how sure it is.

## The site's frame

Origin: the rocket's axis at the platform's deck, the "zero mark" (нулевая отметка) from which
the Soviet description measures every height. Metres in the scene; each figure is kept in the
units of whoever measured it (feet for the CIA, millimetres for the Soviet description, metres off
the map) and multiplied once ([site1/site.py](site1/site.py): `FT`, `MM`).

| Axis | Points | Basis |
| --- | --- | --- |
| +X | due east, 090° true: along the centre track as it comes onto the platform, and out over the flame pit | derived: the centre track's last 60 m run on 090.1° (OpenStreetMap way 37547653); HTA/JR-4/58: the pit "is oriented along a west-east axis" |
| +Y | due north, toward the command bunker | the same |
| Origin | 45.92025° N, 63.34225° E (WGS 84), 78 m above the ellipsoid | position documented: OpenStreetMap way 172571408, the middle of its outline (a few metres); height estimated from SRTM and the EGM96 geoid (below) |

**The centre track is on the axis, and the map does not have it there.** The origin is the middle of
the map's outline of the pad, and the map's centre track comes on 3.0 m north of that. The erector
carried the rocket along that track to the axis, so one of the two is out by 3 m (the outline is a
loose rectangle 47.8 by 42.5 m; the track is a line traced along rails). The track is put on the axis
for its last 160 m; everything else from the map stays where the map has it against its outline, so
the pit, the bunker and the buildings may all lie some 3 m north of where they were against the
rocket. Not resolved: the imagery read is 0.8 m a pixel.

**The launch azimuth is not this bearing.** The platform, the pit and the tracks lie east and west.
The rocket was aimed by turning the launch system's ring in the platform's opening, so the rocket,
its four supports and everything on the ring stand turned. No launch azimuth for Vostok 1 has been
found in anything read; the flight's README derives about 37.5° from the orbit's 64.95° inclination
(sin Az = cos i / cos φ), before the Earth's turning. Which of the rocket's planes lay along it is
not recorded either: booster B's is taken (`site.TURN`, estimated). That choice puts the
spacecraft's hatch at 187.5° round from +X, 7.5° south of due west, facing the erector that came
in along the centre track; the two agree, which is the only check there is.

## Where it is

| Item | Value | Confidence | Basis |
| --- | --- | --- | --- |
| Latitude | 45.92025° N | documented | OpenStreetMap way 172571408, «Гагаринский старт»: the middle of its outline, traced from imagery (a few metres). Wikipedia gives 45°55′13″N |
| Longitude | 63.34225° E | documented | as the latitude; Wikipedia gives 63°20′32″E |
| Height above the ellipsoid | 78 m | estimated | SRTM reads 112 m above the geoid at the point; the EGM96 geoid there is -33.7 m (GeographicLib GeoidEval). Good to some ten metres |
| Mean sea level | -34 m | estimated | the same geoid figure |
| Bearing of the frame's +X | 090° | derived | the centre track's bearing onto the platform (above) |
| Clock | Moscow time, UTC+3 | documented | every report of the flight is in Moscow time: liftoff 09:06:59.7 |

No surveyed coordinate has been found in anything read.

## The flame pit's depth: the sources disagree

| Figure | Says | Confidence | Source |
| --- | --- | --- | --- |
| about 43 m (140 ft) | the new cable conduit "connects with the launching structure at a point about 80 feet above the base of the pit or about 60 feet below the top of the launching platform": 80 + 60 ft | derived (two CIA figures summed) | PIC/JR-2/60, "Control Bunker" |
| 45 m; "almost 50 m" | the pit's depth in Russian print | documented, but not traced to a drawing | Russian print as quoted at second hand (the TsKBTM history quoted on the Novosti Kosmonavtiki forum); the originals not seen |
| "fire trough 42 m below" | an eyewitness's figure | documented | Baturin, as quoted |
| 25 m | the SRTM profile through the pit | not used | a 30 m grid smooths a 60 m slot to half its depth |

**43 m is modelled** (`site.PIT_DEPTH`). The CIA's own figure for the depth is redacted in every
copy read.

## The pieces

What stood there on 12 April 1961, and which module builds it. The pad (`pad.glb`) is what the
flight's slider moves; the place (`site1/model/1961-04.glb`) is everything else.

| Node | Module | What | In the model |
| --- | --- | --- | --- |
| Platform | platform.py | the slab on its four pylons, its lip and its cut corner, the abutment, the retaining walls, the fence; in its top, the flangeways beside the rails | yes |
| StairHead (under Platform) | deck.py | the small building on the platform's west side | yes; its door shut |
| DeckRails | deck.py | the rails in the deck: the centre track, the north and south tracks, the short spur, the two gantry rails | yes |
| Masts (`Mast_NE`; `Mast_SW` for a date before July 1959) | deck.py | the mast 110 ft tall at the north-east corner, with its head, its lamps and its ladder; its twin at the south-west corner, which had gone by 12 April 1961 | yes: the form estimated; the south-west one dated and left out |
| DeckFittings | deck_fittings.py | what a photograph of the day shows on the deck: the railing at its edge, two cabinets, a horn loudspeaker; the joints between its slabs | yes: sizes off the photograph, forms estimated |
| FlamePit | platform.py | the pit's lining and its own ground out to the rim, and a skirt under the land past it; the pit base, the two trenches, the sump's face and roof, the road down the floor, the cut in the north rim | yes |
| FlameDeflector | platform.py | the curved chute under the opening | yes: its form off a scale model, its sizes estimated |
| LaunchRing | launch_system.py | the turning ring, with `Support_1..4` and `Guide_1..4` | yes |
| ServiceTrusses | service_trusses.py | the two service trusses, `ServiceTruss_North` and `ServiceTruss_South`, with their half-ring platforms and ladders | yes: two of each one's three platforms |
| UpperCableMast | cable_mast.py | the cable mast to the third stage | yes; the two lower cable masts are not |
| Erector | erector.py | the erector on the centre track, with `Erector_Boom` (the platforms, the stair's landing) and `Erector_Lift` | yes: its form estimated |
| TankCars | tank_cars.py | the railway fillers beside the rocket: `TankCar_Oxygen` (8G117) on the north track and `TankCar_Kerosene` (8G119) on the south, each with `..._Wheel_1..8` (a wheel set on its axle) and `..._Bogie_1` and `_2` (east and west: a four-axle bogie's frame, its origin on its pivot at the axles' height, which the viewer swings over its wheel sets as the car is drawn off) | yes: one of each; their form estimated |
| (the land) | missions/ussr/places/tyuratam/ground.ts | the steppe, the tracks and the roads painted on it, the pit cut out of it | yes |
| Tracks | deck.py | the rails where they come up to the platform over the land: the centre track's last 140 m, the others' last 80 m; over the apron, as far as 90 m west, flush in a band of concrete laid with them (1.2 m either side of each track's middle), a flangeway cut in it beside each rail; each rail's west end square, a flange's depth over the land | yes (the place) |
| CommandBunker | bunker.py | the mound over the firing room, its four periscopes, three corner vents, the entrance, the smoking place | yes (the place); the rooms below are not |
| StorageBunker | storage.py | three concrete bays with earth between, their gates, roof vents and aprons | yes (the place); gates shut |
| PropellantShed | buildings.py | the shed over the northern spur's end, open to the north on six supports | yes (the place) |
| CascadeFacility | buildings.py | the gas receivers: for April 1961 the low terracotta building with a flat roof and a frame of floodlights that the film has in their place (for an earlier date, two banks of nine vessels on cradles in the open) | yes (the place); doors shut |
| Bus, Saloon, Truck | road_vehicles.py | the cosmonauts' bus (`Bus_In`, `Bus_Back`, `Bus_Away` under it, a node a drive), a saloon car (`Saloon_Car`), a box-bodied truck (`Truck_Lorry`) | yes (the pad): the bus's type documented, the others' estimated |
| StateCommission, Escort, SendOff, BusDoorParty, StairParty, PadCrew, TrussCrew, HatchCrew; Erector_Crew under Erector | morning.py, with [ground_party.py](../../vostok/crew/ground_party.py) | 49 people in nine groups on 12 April | the five parties on the apron walk; the crews at their posts stand until they leave |
| PumpHouse, WorkShop, SupportBuilding, CheckoutShop, SecurityBuilding | buildings.py | the buildings the U-2's photographs show; doors shut, windows dark | yes (the place) |
| ObservationPosts (`ObservationPost_A` to `_I`) | rim.py | the nine earth-covered positions round the pit, g with its covered way from the road | yes (the place) |
| SpoilHeap | rim.py | the earth from the pit, north-east of it | yes (the place) |
| CableConduit | rim.py | the conduit from the rim to the structure on its piers, and the old tray beside it | yes (the place) |
| FloodlightTower | rim.py | the 60 ft tower west of the platform | yes (the place) |
| OuterFence…, InnerFence… (North, East, South, West), LightPoles…, GuardTowers (`GuardTower_NW` …) | perimeter.py | the double fence, the light poles inside it, six guard towers | yes (the place) |
| SouthBuilding_1, SouthStore_2, PumpHut_3, SouthTanks, VehicleShed_6, SouthBuilding_7, Tents_11, FencedYard_12 | south.py | what one photograph of July 1959 shows south of the embankment and outside the south fence, the CIA's item numbers in their names: two gable-roofed buildings, a pump hut, two pairs of tanks, a vehicle shed, a building with a mast, six tents, a boarded yard; doors shut, windows dark | yes (the place) |
| Site51 | site51.py | the R-9's pad 415 m north-north-west, outside the north fence: an octagonal pad on its bank, a square building, the end of a rail spur; no rocket | yes (the place) |
| AssemblyBuilding, Yard… | [site2/mik.py](site2/mik.py), [site2/yard.py](site2/yard.py) | Site 2's assembly and test building, 2 km west-south-west, and the buildings of its yard | built as a model of its own (`places/tyuratam/site2/<date>.glb`), drawn round the site as scenery (`NEIGHBOURS` in ground.ts) |
| Measuring…, Tracking… | [ip1/centre.py](ip1/centre.py) | the measuring point IP-1, 1.4 km south-west, and the tracking station south-east of it | the same (`places/tyuratam/ip1/<date>.glb`): "Beyond the fences" |
| (the vehicle) | the flight's vehicle.glb | hung in the supports: `position` and `rotationY` in flight.ts | yes |
| (the cosmonaut) | the flight's crew.glb | on the deck's west edge, 19.5 m west and 6.5 m south of the axis: on his way from the bus to the foot of the erector's stair; where he is stood is estimated | yes |

In flight.ts the vehicle's origin (the spacecraft's braking nozzle) is 30.53 m above its nozzles'
exits, so it stands at 30.53 - 6.75 = 23.78 m over the deck, turned 52.5° (90 - 37.5) about the
vertical: the numbers live in [site1/site.py](site1/site.py) (`TAIL_Z`, `TURN`) and are quoted there.

## Dimensions

### The platform

| Item | Value | Confidence | Source |
| --- | --- | --- | --- |
| Platform | 135 ft square (41.15 m) | documented (measured off photographs) | PIC/JR-2/60: "revised to 135 feet square"; RussianSpaceWeb: "40 by 40 m" |
| Its thickness | 10 ft | estimated | the front elevation (PIC/JR-2/61 Figure 1) draws it about so; HTA/JR-4/58 thought "at least 50 feet", with working levels below, which the later reports did not repeat. Zak (RussianSpaceWeb) has the platform as "a giant steel square 40 by 40 meters and three-story high" of sixteen railway bridge trusses: three storeys is more than 10 ft, and is not modelled |
| Pylons | four, 30 ft wide (east-west) and 10 ft thick, 55 ft apart in each row, 115 ft over the four both ways | documented (measured) | PIC/JR-2/60 (30 ft wide; "believed to be 115 feet square"); PIC/JR-2/61 text and Figure 1 (10 ft thick; 30 and 55 ft east to west; 115 ft dimensioned north to south over the rows' outer faces) |
| Pylon rows | their middles 52.5 ft north and south of the axis | derived | half of 115 ft, less half a pylon's 10 ft. (They were first built 5 ft further out, under the platform's edges.) |
| Abutment | 25 ft deep, the platform's west side resting on it at grade | documented (measured) | PIC/JR-2/60: the rail embankment "terminates at an abutment measuring ... by 25 feet" |
| The opening | a dark circle 65 ft across (19.81 m) | documented (measured) | PIC/JR-2/60; PIC/JR-2/61 found it "semi-opaque", perhaps grated |
| Fence | low, wire, set in 15 ft from the edge on the three sides over the pit | documented | PIC/JR-2/61 |
| The north-east corner | extended 10 ft out over the pit, for one of the two masts | documented | HTA/JR-4/58 ("a concrete lip which protrudes 10 feet"); PIC/JR-2/61 |
| The lip's breadth and end | 8 ft along the north edge, its end rounded | estimated | scaled off PIC/JR-2/61 Figure 1 (4.73 px a foot at 500 dpi) |
| The south-east corner | cut off, 10 ft along each edge | estimated | Figure 1 draws it so, and Figure 2 (the perspective); not in the text |
| Small building | "on the west side of the launching platform, about 60 feet northwest of the servicing tower"; perhaps "a covered entryway for a stairway leading below the surface" | documented | PIC/JR-2/61 |
| Its place and size | its middle 60.4 ft west and 25.6 ft north of the axis; 16 by 8.5 ft, 8 ft high | estimated | scaled off Figure 1's plan and front view: its dimensions are redacted |
| Tracks on the platform | "served by four rail spurs": one "centered on the platform" leading "into the blackened launching area", one onto its northern section, one onto its southern, and a fourth between the centre and the southern that "extends onto the platform for only a short distance" | documented | HTA/JR-4/58; PIC/JR-2/61 Figure 1 draws all four |
| The north track's end | "extended 10 feet farther east" between the two coverages | documented | PIC/JR-2/61 (PIC/JR-2/60 had thought it removed) |
| Where each lies | centre: on the axis, to the opening's edge. North: 44.5 ft north, to 49 ft east of the axis. South: 40.6 ft south, to 35.8 ft east. Short spur: 27.3 ft south, ending 4.6 ft onto the abutment | derived | scaled off Figure 1, good to a foot or two. Today's map, measured from its own centre track, has 14.6 m, 13.8 m and 9.4 m (against 13.6, 12.4 and 8.3) and the same ends for the south track and the spur to 3 m |
| Gantry tracks | "a gantry-crane track ... leads from the edge of the launching platform eastward toward the center of the servicing tower"; "the standard-gauge rail line ... passes between the gantry tracks" | documented | HTA/JR-4/58; PIC/JR-2/61 |
| Their separation and length | two rails 23 ft apart, from 11 ft short of the abutment to the opening | estimated | scaled off Figure 1: the figure is redacted. **What rode them is not said in anything read**, and nothing is put on them |
| Gauge | 1,524 mm between the rails' inner faces | documented (the standard) | the Soviet gauge was 5 ft (1,524 mm) until it was made 1,520 mm in 1970; that this track was laid to it is assumed. The CIA calls it "standard-gauge" |
| The rails | heads flush with the concrete | documented (a photograph) | the pilot walking to the rocket, 12 April 1961 (RussianSpaceWeb): rails lying in the deck in the foreground |
| Their section; how they are drawn | a flat-bottomed rail 146 mm high, head 70 mm (a Soviet R-50 was 152 mm, head 70 mm); the head 9 mm proud of the deck, a flangeway 60 mm wide and 45 mm deep on the gauge side of each running rail | estimated | sitelib's section; 9 mm keeps head and concrete apart in depth |
| Masts | "two towers ... one at the northeast and the other at the southwest corner ... 110 feet high and have a large array on top at least 5 feet wide and 10 feet high" | documented (measured off shadows) | HTA/JR-4/58; "no change" in PIC/JR-2/60; 110 ft again on PIC/JR-2/61 Figure 1 |
| Where they stand | the north-east one 4.9 ft past the platform's east edge and 3.9 ft in from its north edge, on the lip; the south-west one its mirror through the axis, which is on the abutment: each 29.4 m from the axis | derived | the first scaled off Figure 1; the second from PIC/JR-2/61: "positioned precisely equidistant from the center of the launching platform", "a line drawn between the two masts passes through the center of the servicing tower" (Figure 1 itself draws the south-west one at the abutment's corner, 5 m further out: a diagram) |
| What they were | "probable collimation towers" (1958); "it is now felt that their function cannot be determined" (1961), neither collimation nor floodlights seeming sound to the interpreters | documented (that it was not known) | HTA/JR-4/58; PIC/JR-2/61 |
| **The south-west one: gone by 12 April 1961** | stood in August 1957 and July 1959; absent on the day | documented (photographs of the day) | the two mirror each other through the axis, so from anywhere the south-west one is as far to one side of the rocket as the north-east one is to the other. Three photographs of 12 April 1961 taken from the south (before liftoff; the liftoff in colour; the cover of a booklet of 1961 lettered "12 IV 61", which reads the right way round) have the north-east mast at the right and clear sky where its twin would stand. PIC/JR-2/61 (March 1961) repeats the photographs of 1959. When it was taken down is not known: `stood(until="1959-07")`, the last date it is known standing |
| That those photographs look north | from south of the pit, 240 m or more from the rocket, through the fence | derived | under the north-east corner the lip's bracket is seen side on, projecting to the right, and the lip projects east; the light on the rocket comes from the camera's right (the Sun stood at 142°); a row of fence posts crosses the foot of the frame. Mirrored copies of these photographs circulate |
| Its form | a slender square lattice, cross-braced, 1.2 m across at the foot and 0.64 m under its head; a railed head 2.4 m square, 100 ft up, a lamp at each corner of its rail turned down to the launch system; the lattice going on above the head, slighter, to 110 ft; a rod 4 m above; a ladder up the side toward the slab | estimated, but the head's breadth (some 2.9 m over its lamps: measured off the photograph of the day taken before liftoff, 28 px a metre) | that photograph: a slender cross-braced lattice, a box of rails at its head with a dark lamp at each end of it, the lattice going on above. That the lamps are floodlights and the rod a lightning rod is our reading; a scale model of the pad as in 1957 has a short lattice with a box on it at each of the same two corners. It was first drawn with a frame of six floodlights on the head |
| Its foot | four raking struts from 4.5 m up the legs out to plates 1.7 m apart | estimated | a photograph of a later launch (which is not known) shows struts splayed to some 4.5 m at its foot. The lip it stands on is 8 ft broad as scaled off the CIA's figure and cannot hold that: the struts are as wide as it does hold. In the photograph of the day the lip is carried on a steel bracket that reaches some 5.5 m east of the platform's edge, which is not built: the lip's real plan in 1961 is not known |
| A ring of floodlights two fifths of the way up | not built | documented for 1961 to 1963 (two photographs, neither of 12 April) | the photograph of the day does not show it clearly |

What stood on the deck on the day ([site1/deck_fittings.py](site1/deck_fittings.py)): from one photograph, taken from
beyond the south fence before liftoff, the rocket venting and the erector gone (28 px a metre at the rocket, so good to
some half a metre), and the film of the morning («Первый рейс к звёздам», ЦСДФ 1961).

| Item | Value | Confidence | Source |
| --- | --- | --- | --- |
| Edge railing | posts and wires along the platform's edge, about 1.1 m high: along the north, east and south sides and on west along the abutment's south side | documented (the photograph: it runs to the south-east corner, which a fence set in 15 ft could not, and on west past the south-west one); its height measured to 0.2 m | the photograph of the day |
| Its posts and wires | posts 2.5 m apart, four wires, 0.3 m in from the edge; open at the lip, for the mast's ladder; along the north and east sides as along the south | estimated | only the south side is seen |
| The fence 15 ft in from the edge | kept, with the railing | documented for 1957 and 1959 (PIC/JR-2/61); assumed for 1961 | whether both stood in 1961 is not known: from the south a fence 4.6 m in cannot be told from one at the edge except at the corner |
| Cabinets | two, dark, some 2.2 m high: one 2.7 m broad, its middle 20.4 m west of the axis; one 1.1 m broad, 16.7 m west | documented (measured off the photograph, to half a metre) | the photograph of the day |
| How far north of the edge they stood | 2 m | estimated | cannot be seen from the south |
| What they held; their doors, caps, plinths | not recorded; ours | estimated | |
| Loudspeaker | a horn on the narrower cabinet's east side | documented (the horn); estimated (that it was a loudspeaker) | the photograph; Ivanovsky: "the loudspeakers announce the operational time"; a readiness report of March 1961 has the "loud-speaking communication" checked («Первый пилотируемый полёт», 2011, doc 85) |
| Slabs | rectangular concrete slabs, the rails flush in them | documented | the film, looking down from the erector's head |
| Their size on the platform | 6 m east to west by 3 m | estimated | the film shows the apron west of the platform, not the deck |

### The flame pit

| Item | Value | Confidence | Source |
| --- | --- | --- | --- |
| Rim | 880 by 550 ft, pear-shaped, its wide end under the platform | documented (measured) | HTA/JR-4/58; PIC/JR-2/60 |
| Outline | 265 by 184 m (OpenStreetMap way 172441917, `flame_trench`), placed in the frame | derived | the map agrees with the CIA's figures to a few per cent |
| The cut in the north rim | a tongue some 15 m wide narrowing to 8 m, from the rim to 114 m north of the axis, the old tray and the new conduit leaving the rim beside its mouth | derived | PIC/JR-2/60 Figure 5 (1959), scaled: good to some five metres. Filled today: not on the map. Its sides are the pit's own slope, 1 in 1, easing to 1 in 2 round its head; its head is shallow (a step under the land) as far as 103 m north, and from there its floor goes down 1 in 3 until the sides meet under it (estimated: a head as steep as its sides could not be walked, and what the cut was for is not recorded) |
| Depth | 43 m under the deck | derived | above |
| Section | a slot between retaining walls under the platform and beyond it, its floor 43 m down; outside it two terraces (15 and 30 m under the deck's level) up to the rim, which lies at the land's height (0 to 8 m down: "The lie of the land"), each break eased over 3 m either way; from the sump the floor rising east to the pit's point, 1 in 5.6 | estimated | HTA/JR-4/58: "excavated along two terrace levels"; PIC/JR-2/61 Figure 1, front elevation (terraces, retaining walls, pit base) |
| Retaining walls | 110 ft apart | documented (measured) | PIC/JR-2/61 Figure 1 dimensions 110 ft across the pit base, both trenches and both shelves. Their thickness is redacted (1 m: estimated) |
| Pit base | 60 ft wide, from the foot of the structure 60 ft east to the sump | documented (measured) | PIC/JR-2/60: what had been called the deflector plate "now appears to be part of the pit base construction. It is 60 feet wide"; Figure 1 |
| Trenches | two, concrete, 60 ft long, "separated by a distance of at least 60 feet", from "the base of the launching structure to the two end compartments" of the sump | documented (measured) | PIC/JR-2/60; they had been "drainage sumps" in 1958 |
| Their width | 17.5 ft: from the pit base's edge to the line of the pylons' inner faces | derived | PIC/JR-2/61: the north-east pylon's south side "appears to nearly coincide with the north side of the northernmost of the two trenches". Figure 1 draws a shelf between each trench and the retaining wall |
| Their depth | 15 ft below the pit base | estimated | redacted; Figure 1's front view draws them about as deep as wide |
| Sump | "underground", at the base of the pit; 75 ft wide; perhaps three compartments; its face toward the structure "rises vertically from the top of the trenches for at least 10 feet"; its roof with an "upward slope from west to east" | documented (measured) | PIC/JR-2/60 ("unidentified concrete structure" in 1958); 110 ft north to south on PIC/JR-2/61 Figure 1 |
| As drawn | 75 ft east to west and as wide as the slot; its face 10 ft high; its roof the floor's own climb; each trench running on into the dark under its face | estimated (the roof's slope is redacted; what was inside is not recorded) | |
| Road into the pit | "a road enters the pit from the raised eastern terminus and leads to the base of the pit near the foot of the launching structure" | documented | HTA/JR-4/58 |
| Its line, width, surface | down the middle of the floor from the road round the pit's tip to the sump's roof; 6 m; rolled gravel | estimated | no drawing shows its line |
| Flame deflector | not seen by the CIA: "possible base of flame deflector" on Figure 1, and "it is probable that a flame deflector is at a higher level than the top of the sump"; at the second pad, under construction in 1959, "a portion of a curved flame deflector plate ... in the center of the launching structure" and "no evidence to indicate it will protrude beyond the front" | documented (that there was one, curved, at the sister pad) | PIC/JR-2/60; PIC/JR-2/61 |
| Its form | a curved chute from the back wall under the opening, down and forward to the pit's floor, between the two sides | documented (a model) | a scale model "of the original R-7 pad in Tyuratam circa 1957", photographed by A. Zak (RussianSpaceWeb, Site 1); which museum is not said |
| As drawn | an arc from the abutment's face 16 m under the deck to the pit base at the platform's east edge, where it lies level: 44.9 m radius; as wide as the slot | estimated (the 16 m, off the model); derived (the radius) | |
| Ladders | one out of each trench, one up the sump's face at the pit base's south edge | estimated | not recorded: the way on foot from the road's end to the pit base |
| Where the exhaust goes (`SITE1.exhaust`, drawn by trail.ts `pitBlast`) | down through the opening onto the deflector, east along the floor between the retaining walls, and up out of the pit past the slot's end (38.9 m east of the axis), on the side away from the rocket; little comes back over the deck | derived (the geometry: the rows above); estimated (the cloud's sizes and growth, read off photographs of the launch of 12 April 1961 from across the pit and later film from this pad) | rendering.md, "Where the exhaust goes is the site's" |
| Lining | the west part surfaced "with a crude spray, possibly gunite"; the slot concrete, blackened | documented (west part); estimated (the rest) | HTA/JR-4/58; the 1957 photograph |

### The launch system

From a Soviet technical description of the R-7 launch system as it was for Soyuz (17P32-6),
later than 1961: a cross-check that the CIA's 65 ft circle agrees with, not a drawing of the 1961
system.

| Item | Value | Confidence | Source |
| --- | --- | --- | --- |
| Rotating ring | 14,920 mm inside, 19,350 mm over its corners | documented (for the later system) | the Soviet description |
| The turning part | 20,352 mm above the zero mark, 6,750 mm below it | documented (for the later system) | the same |
| The rocket's tail | 6.75 m under the deck, level with the foot of the turning part | derived | "about 7 m below" in print; the description's 6,750 |
| Where it hangs | the four supports' heads under the strap-ons' tips, 19,759 mm above the tail (13.01 m above the deck) | derived | the vehicle model ([vostok-8k72k.md](../../vostok/vehicles/vostok-8k72k.md)) |
| Supports | four trusses between the strap-ons, hinged on the ring, leaning in to the waist, counterweighted to fall back as the rocket rises | documented (that there are four and how they let go) | Siddiqi pp. 273-276; Chertok vol. 2 |
| Their shape, members, platforms, counterweights | as built | estimated | the film of April 1961; the structure as it stands today |
| Guides | four arms at the tail | documented (that there are four); estimated (their shape) | the Soviet description |
| How far a support falls back | 45°: from 28° in of upright, holding the rocket, to 17° out | estimated (read off a photograph) | a photograph of the launch of 12 April 1961 taken from across the pit, the rocket's tail some 20 m over the deck (RussianSpaceWeb, the launch of Vostok 1): three of the four are seen, open, their booms 14°, 16° and 21° out of upright in projection, their heads some 12 m over the deck. The model's boom, fallen 45°, stands 17° out with its head 13.4 m up |
| How long it takes | 1.9 s, beginning 0.7 s after the rocket moves | estimated (read off film of the later system) | not recorded for 1961. Film of a Soyuz leaving this same pad (Soyuz MS-13, 20 July 2019: NASA's video file of the launch, measured frame by frame) has the trusses first move 0.6 to 0.9 s after the rocket does, swing for 1.7 to 2.0 s and stand at rest about 2.6 s after it first moved, the rocket then some 14 m up: the same system, since modified, used here for the manner of the motion. The photograph of 1961 allows it: the rocket's tail has risen some 21 m, about 3.2 s at the 4.2 m/s² its thrust and mass give, and the supports are back |
| How far the rocket rises before they are free | not modelled | documented for the later system, by one account | "when the rocket rises 49 millimetres at the start, the fangs of the support trusses leave their pockets" (a visitor's account of the launch system at Vostochny, Habr, 2021). Nothing read gives it for 1961 |
| Whether the four go together | together | estimated | in the trials of 1956 they did not: "after each boom pulled out, the total vertical reaction on the missile decreased, it hovered, then after several tenths of a second, the next boom pulled out" (Chertok vol. 2 pp. 298-299, quoting Rubaylo), where the documents asked for "a strictly simultaneous separation of all four trusses" |
| What checks their fall | not modelled | documented for the later system | "a buffer and a hydraulic buffer are for braking the support trusses ... going back under the action of the weights" (the description of the later launch system); KBOM's own paper on it draws a hydraulic buffer at each truss's foot (Barmin and others, 2011) |
| The load ring's sectors | each 35° either side of its support, leaving 20° open at each strap-on | estimated | the gap is what the strap-ons' noses need as they come up between the heads before the trusses move ("Moving parts": the pose check) |
| Guides | four at the tail, each under its support; as the rocket leaves they drop away under their own weight, 25° about their feet, between 0.3 and 2.3 s | documented for the later system (that there are four, "evenly round the turning ring"; that "after the rocket's brackets leave the grips" they "go back under their own weight"; in trials in not more than 2.5 s); estimated (the model's arm from the cage, which is not the later system's hanging link, and its 25°) | the later launch system's description; Fabiyan, Zolin and Ukrainsky (2015). In the later system two of the four also carry the lower cable masts' brackets |

### What served the rocket

Three things stood at the rocket on the morning and were gone when it left. Between them they
reached all of it: the launch system's own two service trusses to the top of the core, where an
R-7's warhead had begun; the erector's boom above that, to the third stage and the spacecraft,
which the trusses of 1957 did not reach; the cable mast to the third stage's plugs. That division
is the record's (the CIA's interpreters, a month before the flight, of a "servicing tower" 60 ft
high: "the boom on the rail car could support servicing platforms for work at levels higher than
the top of the servicing tower"; Ivanovsky from the upper platform: "below me, several more
storeys: the service platforms from which the launch vehicle is being fuelled"; Zak: the lift
"went up along the arm of the transporter erector").

| Item | Value | Confidence | Source |
| --- | --- | --- | --- |
| Service truss (8T119), each | 21,600 mm long, 7,900 mm across, 20,000 mm high, 56 t; raised by hydraulics | documented | TsKBTM's account of the R-7's ground equipment, as quoted by militaryrussia.ru |
| Its make-up | "curved welded beams of truss type, which in their upper part run into one beam of the same section"; a lower, a middle and an upper platform; a hinge on the turning ring | documented | the same |
| Where the two stood | on the north and south sides of the ring, the way between them open east and west | documented | PIC/JR-2/61: "two parallel inner sides ... positioned on the north and south sides of the tower, with the east-west opening between them generally unobstructed" |
| Its head above the deck | 20.9 m (the upper platform's rail): 20,000 mm from a hinge 0.9 m up | derived | the published height, on the model's ring. The CIA measured the "collar" at the tower's top as 60 ft (18.3 m) from shadows, "only approximate": the real ring lay 2 m under the deck (Afanasyev), the model's is at it |
| Its platforms | half rings 1.72 to 3.95 m from the axis, floors at 17.65 and 19.80 m | derived (the outer radius, half the width); estimated (the rest) | the spacing off a photograph of a Vostok on the pad; the upper one a rail's height under the head |
| Its hinge, legs, members, ladders | hinge 8.6 m out and 0.9 m up; legs 2.9 m either side of the support | estimated | a KBOM drawing of the launch position (Afanasyev), a frame of the film of 15 May 1957 |
| How far a truss is lowered | 98°: until its single beam lies about level, 2 m over the deck | estimated | a photograph of a Vostok at ignition, from across the pit: both lie level, north and south, their half rings standing up |
| Upper cable mast, its head | 85 to 95 ft above the platform; 90 ft (27.43 m) taken | documented (the range, measured from a shadow) | PIC/JR-2/61, "Possible Umbilical Mast": base "somewhere within the darkened circular area", ending "in an oblong loop" |
| That there was one upper and two lower | "two lower and one upper cable masts for bringing in the lines" | documented | Afanasyev and Lavrenov, with KBOM's drawing of the launch system |
| Its side, legs, arm, plugs | on the east, over the support there; two lattice legs 2.7 m either side of it; an arm to 1.5 m from the axis at 24.3 m | estimated | a photograph of a Vostok being raised (two slender lattice legs with a head, beyond the tail); the east is the one place neither truss sweeps as it comes down |
| How far it swings | 40° from where it stood, once, at 09:06: to 31° out of upright | estimated | two photographs of 12 April 1961 taken from across the pit (RussianSpaceWeb). In one the rocket still stands in the closed supports and the mast leans 24.7° out of upright (in projection); in the other the rocket's tail is some 20 m over the deck and it leans 21.5°. So it had gone the whole way before ignition and did not move as the rocket left (it was first modelled swinging 4° at 09:06 and on to 22° at liftoff: a misreading of the first photograph). 34° from standing is the least those allow; 40° is taken because the support under it, falling back, crosses its legs at 34° and clears them at 38° |
| How the later mast moves | "the moving part ... can turn in the vertical plane through 40°"; "the time of the moving part's going back from the working position ... under the action of the counterweight: not more than 12 s"; 32,150 mm high, 44 t | documented for the later cable and filling mast (SM-575) | the later launch system's description: a cross-check on the 40° and the ten seconds modelled here, which were chosen before it was read. Those who have studied the films say Gagarin's rocket was served by "two cable masts and a cable and filling mast", the last of the kind made for the Molniya, its head above the Vostok's fairing, and the low cable mast "a tube with a little ladder" (the Novosti Kosmonavtiki forum: not a document) |
| Erector (8U213) | hydraulic, on rails; 87.5 t; TsKBTM, built by the Podyomnik works, accepted 1960 | documented | as quoted by militaryrussia.ru |
| The stair to the lift | 15 steps | documented | Ivanovsky: «поднялся на пятнадцать ступеней лестницы, к дверке лифта» |
| Which side the stair and the lift are on | the south | documented (film; photographs) | the film of the morning («Первый рейс к звёздам», 44:05) and the photograph of Gagarin waving from the landing (Kommersant KOG_053920) both have the boom's pierced girder at their left and the stair rising to the right, toward the rocket: seen from the south. A colour photograph (RussianSpaceWeb) has the party walking east along the wagon's south side; the film, looking down from the boom's head (43:45), has the boom to the party's north. It was first modelled on the north |
| The lift's car | a tall car of ribbed sheet with two door leaves and an oversailing roof | documented (the film, 44:07 to 44:30) | its size (1.3 by 1.16 by 2.15 m) is estimated, and its doors are built open, folded back inside it, so that it can be walked into at every stop |
| At the stair's head | a railed landing; a gate of perforated plate, held open in the film; behind the landing a booth of plate with round ports high in it, which the car stands in | documented (the film; the photograph at the stair's head) | their sizes are estimated; the gate's holes are far fewer and larger than the real plate's |
| The landing's height | 3.0 m; 3.4 ± 0.5 m measured off the photograph | estimated | fifteen risers of 0.2 m |
| On the wagon's deck | a red domed cover near its east end; a horn loudspeaker on a red-brown box further west; men standing at a rail | documented (a colour photograph of the party walking to the stair, RussianSpaceWeb); estimated (that the low dark green rail machine in it is this wagon; where on the deck each stands: where the boom, laid down, leaves room) | |
| Its riser, so the landing | 0.2 m; the lift's door 3.0 m up | estimated | |
| The lift's ride | "two or three minutes" up; "a minute" by another of his tellings | documented | Ivanovsky. The model's car goes at 0.3 m/s: 77 s |
| The upper platform | 26.12 m over the deck: the hatch's middle (27.32 m) at a standing man's chest | estimated | the film: the men at the hatch stand with it at chest height |
| Track gauge | 1,524 mm | documented (the standard) | the Soviet gauge until 1970 ("The platform", above); the wheels' treads bear on the rails' heads, 9 mm over the deck |
| Everything else of it | a wagon 22.5 m long on six axles; a boom of plate girders with round holes at its foot and a box truss above, 30.5 m over the deck at its head, leaning 14° toward the rocket from a pivot 11.3 m west of the axis; a platform round the third stage at 22.6 m | estimated, and the lean is ours | the photograph of Gagarin at the stair's head (plate girders pierced with large round holes); one of a Vostok being raised (a deep girder with a pierced web and a decked head); one of a Vostok on the pad (the boom from behind, a cluster of platforms at the third stage, a head above the fairing's opening) |

The railway fillers ([site1/tank_cars.py](site1/tank_cars.py)):

| Item | Value | Confidence | Source |
| --- | --- | --- | --- |
| Oxygen filler 8G117 | "about 25 m over the axes of its couplers, as passenger coaches are"; two vessels, a pump compartment between; "not on the usual two-axle bogies but on four-axle ones" | documented | Cheremnykh, *Tekhnicheskie gazy* 2011 No. 3 |
| Kerosene filler 8G119 | "an eight-axle car 24 metres long", two tanks of 50 m³, a pump room between; on 12 April 1961 it "took its position seven metres from the rocket" | documented (a memoir) | Mikheev, in *Baikonur. Klyuch na start!* (2014) |
| Breadth | 3,088 mm | documented for the later car | today's 8G0119: 24,820 by 3,088 by 5,265 mm (kosmonavtika.com, after Barmin) |
| From above | "Nine cars measure 80 feet in length and two are 50 feet ... appearance of standard Soviet passenger coaches" | documented (measured, August 1957) | HTA/JR-4/58. 80 ft is 24.4 m |
| That they left, and when | 08:08: "the railway cars are leaving now"; by routine a rail tractor took the fillers a kilometre off | documented | the transcript; Mikheev |
| Colour | the car on the north track pale grey, with black stencils; the other green | documented (the grey car: a colour photograph of about 07:00 on the day, RussianSpaceWeb, the party walking to the stair); estimated (the green: a drawing in Cheremnykh; the film of 1961 as others describe it) | the photograph looks north over the erector's wagon: beyond it a pale grey car, its side in panels with a joint every two and a half metres or so, its roof a low arch with a rib at each joint, a doorway at floor level with two men in it, a small window beyond the door, «ОГНЕОПАСНО» and «НЕ СПУСК…» in black stencil under a number read as 64 |
| Which car the grey one was; where it stood | built as the oxygen filler, where that stands | estimated | the stencils are the usual ones for dangerous freight, and "flammable" would sooner be said of kerosene. The photograph has the car abreast of the wagon, its middle some 20 m west of the rocket's axis: 20 m further west than the model's filler. Either it had been drawn back from the rocket by 07:00 or it is another car (the peroxide filler, a topper). Not settled |
| Which track each stood on | oxygen north, kerosene south | estimated | the shed over the northern spur was the oxygen and nitrogen toppers' shelter (8G118 and 8G128 stood "under a protective canopy" and stayed through the launch: Cheremnykh), so the oxygen is put on that side. In the model the kerosene filler's near side is 10.8 m from the rocket's axis, some 7 m from its strap-ons at the deck's level: the memoir's seven metres |
| How many; where along the track | one of each, its middle 2 to 3 m west of the rocket's axis | estimated | an artist's view in Cheremnykh has three oxygen fillers end to end on one track |
| The body | floor 1.25 m over the rails, eave 3.55 m, roof's crown 4.25 m; bogies' middles 4.2 m in from each end, axles 1.3 m apart; 950 mm wheels | estimated | an all-metal coach's; today's car is 5.27 m high |
| How far they go | the oxygen filler 196 m west along the north track, to short of its mapped end; the kerosene filler 525 m, along the south track, onto the centre track and out through the fence; both off the pad by 08:15 | estimated | |

**The erector's lean is not from the record.** The boom has to stand on the same side of the ring
as one of the four supports (the rocket lies on it with two strap-ons either side, so it always
comes up between two of them, where a support is). How the real boom and that support shared the
place is not in anything read. The model stands the boom from a pivot outside the ring and leans
it in over the support to the third stage; seen from behind, as in the one photograph of it
standing at a Vostok, such a lean would not show.

### The morning's people and vehicles

On the pad ([site1/road_vehicles.py](site1/road_vehicles.py), [site1/morning.py](site1/morning.py); the figures are
[ground-party.md](../../vostok/crew/ground-party.md)). The main source is the film «Первый рейс к звёздам» (ЦСДФ,
1961): at 43:08 the bus on the road; at 43:26, looking down from the erector's head, the bus just stopped and everyone
on the concrete; at 43:33 and 43:42 the same people at eye height; at 44:05 the stair. Places are measured off the
43:26 frame against the bus (9.19 m long, 2.5 m broad), good to two or three metres across the tracks and some eight
along them. Positions are metres east and north of the rocket's axis.

| Item | Value | Confidence | Source |
| --- | --- | --- | --- |
| The bus's type | LAZ-695B | documented | the film: the wide air scoop at the back of the roof, which that model had (made 1958 to 1964) |
| Its size | 9,190 by 2,500 by 2,980 mm, wheelbase 4,190 mm | documented (the type's published figures) | as quoted for the ЛАЗ-695 family |
| Its colours | cream above, a blue band under the windows, a blue skirt; curtains at the side windows | documented | the film; "white and blue" (Golovanov) |
| Its overhangs, wheels, fittings, inside | 2,700 mm behind the rear axle; 1,050 mm wheels in recessed wells with 82 mm nominal radial clearance, paired rear tyres and dished hubs, rolled arch trim, pleated curtains, three roof hatches, a route board, bumpers, lamps and a few seats | estimated | the film's side view. It was fitted out for the cosmonauts with armchairs and a table (the film), which are not drawn; the curved lights in the roof's edge that the type had are not drawn |
| Where it stood | its rear axle at (-51.4, -15.2), facing east: its left (north) side 0.8 m south of the south track's rail, another track 4 m beyond; its door, on its right, away from the tracks | documented (across the tracks: the film has two tracks 3.7 to 4.1 m apart beside it, which only the south track and the short spur are); derived (along them: from the film's view, to some eight metres) | the film, 43:26 |
| When | came about 06:50; here it leaves at 08:37 | documented (06:50); estimated (08:37: the roster sends "the cosmonauts and Karpov" to the measuring point at thirty minutes' readiness, and that the bus took them is ours) | Kamanin's diary; the roster |
| The saloon car | dark, three-box, a few metres off the bus's right side, at the low building's corner: its rear axle at (-47.6, -21.3), heading south-east | documented (that it stood there); estimated (its heading) | the film, 43:26 and 43:33 |
| Its type | taken for a GAZ-21 Volga: 4,830 by 1,800 by 1,620 mm, wheelbase 2,700 mm; black | estimated | a Pobeda is a fastback and a ZIM a metre longer; Korolev was driven in a Volga (Ivanovsky) |
| The truck | dark, a box body, a bonnet, two axles; north of the short spur, a metre off its rail, its tail to the rocket, white figures on its tail: its rear axle at (-43.75, -5.4), heading west | documented | the film, 43:26 |
| Its type and number | taken for a GAZ-63 (5,525 by 2,200 mm, wheelbase 3,300 mm) with a workshop body 3.45 m long; "34-55-23" on its tail | estimated | the roster lists a driver for "ГАЗ-63 №34-55-23". That it is the film's truck is not known: the film's figures cannot be read |
| When the car and the truck left | 08:05, one hour's readiness | estimated | most of the pad's people left then (the roster) |
| The State Commission | "in a tight group" some ten metres from the bus's door; the pilot reported to its chairman, Rudnev | documented | Golovanov p. 645. The film has a knot of four, one in a pale coat, 10 m east of the door: at (-36.3, -17.3) |
| Korolev's and Moskalenko's dress | a dark overcoat and a black velour hat; a marshal's service tunic, gold boards, a red-banded cap | documented | Golovanov; a colour photograph (Wikimedia Commons, "Gagarin pered poletom") |
| Who else stood in the knot, and in what | Rudnev, Kamanin, Voskresensky, one more: six in all | estimated | that Kamanin and Voskresensky walked with the pilot is Mikheev's and Chertok's |
| The send-off | 22 more on the concrete: a row of five at (-58, -27), a group of seven at (-53, -25), four at the bus's door, three by the car, one beside the bus, one at (-65, -22), one north of the tracks at (-38, -7) | documented (that figures stood in those places: the film, 43:26); estimated (who each was, and each one's dress among the kinds the film shows) | the film |
| Their dress | officers in tunics and peaked caps, no greatcoats; the launch crew in navy hooded anoraks with red armbands; a doctor in a white coat; civilians in dark coats and hats; a cameraman with a hand-held camera | documented | the film, 43:33 and 43:42; the colour photograph of the party walking |
| At the stair's foot | eleven, their backs to the camera, arms up; berets, peaked caps, a white coat | documented (about eleven, waving); estimated (which is who) | the film, 44:05; a photograph (Kommersant KOG_053920) |
| On the wagon's deck | two men at its rail | documented | the same two frames; the colour photograph |
| In the grey filler's doorway | two men | documented | the colour photograph. One stands in the doorway here and one below it: the doorway is drawn 0.9 m wide |
| At the hatch | Ivanovsky and the fitters, until the seal was checked at 08:25 | documented | Ivanovsky; the transcript. Two stand there |
| On the service trusses | the upper-belt and truss crews, until thirty minutes | documented (that they left then, for the bunker); estimated (three men on the north truss) | the roster |
| How many were on the pad | 688: 651 and 37 inspectors, 381 of them soldiers of unit 25741 | documented | the roster |
| When each left, and for where | the fuelling soldiers at 3 h 20 min, to barracks; most at 1 h or 30 min, to a point 20 km off; the upper-belt and truss crews at 30 min, to the bunker; the erector's crew at 30 min, to the bend of the road; the cosmonauts and their doctor at 30 min, to the measuring point; the fire chief and fire crews at 15 min, to the bunker; two water-washing trucks at 5 min, to the gate | documented | the roster: «Первый пилотируемый полёт» (2011), book 1, doc 104, pp. 402-423 |

**How they leave.** Three members of the Commission accompany the pilot from the bus to the erector. The other three take the apron road west. Eight people approach the stair from the bus to join the escort; after the wave they and the send-off party disperse along the road. The people by the bus and truck pass north of the parked car, and the people farther south pass its other side. The paths, pace and timings are estimated. The pad, truss, hatch and erector crews still leave their posts between frames.

### The people of 6 August 1961

On the pad for Vostok 2 ([site1/august.py](site1/august.py); the figures are [ground-party.md](../../vostok/crew/ground-party.md),
in summer dress). The source is the film «Снова к звёздам» (Моснаучфильм, 1961). The copy read (YouTube DnpzmTv9Tck,
960 by 720, an upscale of a standard-definition transfer) is mirrored (the helmet reads backward) and faded: its frames
were flipped back to read. A black-and-white copy that is not mirrored (KfUtzQ581R4, 640 by 480) has the same scenes
53 s earlier. No better transfer was found (net-film.ru has only a 1967 re-edit, unpublished; nothing on Rutube,
archive.org or Gosfilmofond's pages). Counts are read off those frames and are estimates; where each group stood is the
film's views from the erector, with the bus, the tracks and the low building for a scale, to some five metres.
Positions are metres east and north of the rocket's axis.

| Item | Value | Confidence | Source |
| --- | --- | --- | --- |
| That the pad was crowded | some 110 to 130 in view as the bus stops, with Titov's «Нас окружили десятки людей»; against it TASS's «Пустынна стартовая площадка», from the observation point 1.5 km off | documented (the film, over TASS); the count estimated | the film, 21:45; Titov (1973); TASS (Romanov) |
| Their dress | white and pale short-sleeved shirts and dark trousers for nearly all the civilians; one in five or so in a dark jacket or a uniform; officers in khaki summer shirts with ties and air force caps, one in dark glasses, one in a tunic with shoulder boards; a checked shirt (at the assembly building, 21:11); no coats | documented | the film, 21:04 to 21:11, 21:47 to 21:56, 22:00 to 22:20 |
| The body south of the bus (`Crowd`) | some fifty to sixty, a dense band beside the bus's south side and on back past its rear; 52 here in four rows along it, 1.15 m apart, from (-59.3, -18.8) to (-45.0, -22.7), facing it: clear of the bus's way in, which swings in from the south-west beside the tracks (the film has the body there as the bus stops, not how near it stood to the bus's path) | documented (that they stood there); estimated (the count, the rows, each man) | the film, 21:45 |
| A line across the apron's far end (`CrowdWest`) | some twenty to twenty-five, across the apron and the tracks at the far, western end of the view; 18 here, between (-86, -19.5) and (-84.4, 4) (an earlier reading of the same frames had a file walking in beyond the body: this reading has a line standing) | documented (that they stood there); estimated (the count, how far west: the frame is foreshortened) | the film, 21:45 |
| At the door and with him to the stair (`Escort`) | eight officers at the farewell, then some twenty-five walking east with him between the tracks and six or eight about them; thirty to thirty-five standing 2 to 12 m west and south-west of the stair's foot, faces up; 34 here, round the door (within 2.3 to 6.4 m east of it), walking at about 06:55 by (-36, -11) and (-27, -10.5) to the stair's foot, where they stand facing its landing | documented (the walk and where they stood: the film); estimated (the count, who each was, the minute) | the film, 21:47 to 22:24 |
| When they left, and for where | not recorded for this flight. Here: from 07:05, after the lift has gone up, along the road west to the fence, out of sight; the line at the apron's end just before the body south of the bus, so that it is on the road ahead of it, then the escort from the stair at 07:06 and the commission after it | estimated (as Vostok 1's send-off left about eight minutes after its pilot went up) | none |
| The bus's place | April's, taken. Set against April's frame from the same camera (43:26), the August bus has the same tilt, south of the tracks and along them, its front to the erector; across the tracks it may stand some 2 m further south (±1.5 m, the nearest rail being hard to tell from a slab joint in the copy); along them it cannot be told to better than ten metres, the low building's corner being behind the erector's bar | documented (that it stood about where April's did); its place assumed (April's) | the film, 21:45, against «Первый рейс к звёздам», 43:26 |
| Cameras | a ciné camera on a tripod with two or three men at the stair's foot (a dark oblong in the view from above); a cameraman with a camera on a tripod head high on the erector | documented | the film, 21:56 to 22:24. **Not built** |
| A dark car | one beyond the crowd at the west edge of the view, perhaps two | documented (that it stood there); its place and type not known | the film, 21:45. **Not built** |
| Smirnov (`Commission`) | the State Commission's chairman: a white buttoned jacket, dark trousers, a pale straw hat with a dark band, an armband on his left arm, its colour not known (drawn in the print's pale grey); shaking Titov's hand on the concrete with a filler on the south track behind them: here at (-13.6, -8.9), north of that track and short of the stair | documented (his dress, that he shook his hand there); estimated (where in that stretch, his stature and build, the armband's tone) | RussianSpaceWeb, `smirnov_2.jpg` (black and white, 200 px) |
| Korolev and Barmin (`Commission`) | present: "Sergey Korolev sees off German Titov ... On the lower right is ... Barmin"; here beside Smirnov. Korolev's dress on the 6th not read: the 5th's (a pale summer jacket, bare-headed, a white hat in his hand, the hat not drawn); Barmin's not known (a grey jacket, bare-headed) | documented (that they were there); estimated (where, and Barmin's dress); Korolev's dress assumed from the day before | Chertok III p. 191 (a photograph's caption); RussianSpaceWeb, `korolev_pad_meeting_2.jpg` (5 August) |
| Nikolayev (`Backup`) | the back-up, suited, got down from the bus with Titov and they touched helmets, then went back into the bus and stayed in it until thirty minutes' readiness: here a step out from the door from 06:50:20 to about 06:53, in and out through the door (which the bus does not open) | documented (Titov, 1973; RussianSpaceWeb); estimated (the minutes, where he stood) | Titov (1973): «мы с Андрияном Николаевым в летных костюмах неуклюже вышли из его дверей»; RussianSpaceWeb |
| Kamanin and Gagarin | not there: abroad from 27 April to 7 August | documented | Kamanin's diary. **Not built**, as they were not there |

**How they walk.** Each man is a node of his own, `<group>_Person_<n>`, under his group's skeleton `<group>_People`,
jointed to the crew's joints (srlib.FIGURE) with his number after each (`Hips_3`); the viewer walks him on the clock
along his group's way (the flight's `going`: viewer/onfoot/crowd.ts), the nearest to the way first, each setting off when
he will come onto it a moment after the one before him (`plan`), three abreast on it, his legs the gait's for the distance gone, and at the way's end out of sight. Standing, every joint is as
built. A group's meshes are one a colour, so the hundred are 52 draws (each group's skeleton has some 18 joints a man).

### The place round the pad

Its plan is one drawing and one map. The drawing is **Figure 5 of PIC/JR-2/60** (CIA, February 1960):
a line drawing of "Launch Area A" with a scale bar and a north arrow, from the U-2's photographs of
August 1957 and of a second overflight in **July 1959** (documented: NPIC/B-24/61, 9 September 1961, whose
Figure 1 is one of those photographs, captioned "LAUNCH AREA AT LAUNCH COMPLEX A (July 1959)"; the date is
redacted in the other reports read, and is written "1959" in places in this file and the scripts), agreeing
with the plan in HTA/JR-4/58. These are the last photographs of the place taken before the
flight; PIC/JR-2/61 (March 1961) measured some of them again. The map is today's (OpenStreetMap and
satellite imagery of the 2020s), on which much of that plan still stands. **Where a thing is on both,
its place is the map's (a few metres) and its size the CIA's; where it is only on the drawing, its
place is scaled off the drawing (1.065 px a foot in the copy read: good to some ten metres).** No
photograph of any of these things from the ground in 1961 has been read: every wall, door, window
and colour is estimated, and what was inside them is not recorded, so doors are built shut and
windows dark. Positions are metres east and north of the rocket's axis.

| Item | Value | Confidence | Source |
| --- | --- | --- | --- |
| Command bunker, where | its middle 3.6 m east, 206.6 m north | documented | OpenStreetMap way 668506431 (`military=bunker`, underground); HTA/JR-4/58: "approximately 600 feet north of the launching platform", "in line with the servicing tower"; Chertok vol. 2 p. 326: "two hundred meters from the launch facility" |
| Its size | 145 by 110 ft, long side north to south | documented (measured) | HTA/JR-4/58; PIC/JR-2/60. The map's outline is 40 by 30 m |
| What shows above ground | "earth-covered"; a bowl dug, the bunker built, "a concrete-encased hill ... built upon it" | documented | HTA/JR-4/58; Chertok vol. 2 p. 326 |
| The mound's height and batter | 3.0 m, 1 in 1.5; faced in slabs 3 m square | estimated | the CIA's figure for its top against the platform is redacted |
| Periscopes | four: "two periscopes in the console room and two in the guest room", "from old submarines" | documented | Chertok vol. 2 p. 330, vol. 3 p. 429 |
| Where they stand | four objects south of the roof's middle | documented (drawn) | PIC/JR-2/60 Figure 5 ("possibly periscopes": HTA/JR-4/58); that the four objects are the four periscopes is our reading |
| Their heads | a tube on an upstand, the window 2 m over the roof, toward the rocket | estimated | |
| Corner vents | three: north-east, south-east, south-west; the north-west one gone by 1959 | documented | HTA/JR-4/58 ("one unidentified object or vent ... at each corner"); PIC/JR-2/60 |
| Entrance | in the north-west corner; some sixty steep steps down; five rooms | documented | PIC/JR-2/60; Chertok vol. 2 pp. 329-330 |
| Its form and facing | a concrete head in the mound's west side, a steel door | estimated | |
| Smoking place | "not far from the entrance" | documented (1957); its form and place estimated | Chertok vol. 2 p. 360 |
| Storage bunker | three bays 35 ft square, two earth fills 35 ft wide between, a roof vent and a drive to each | documented (measured) | PIC/JR-2/60; HTA/JR-4/58 ("approximately 100 feet west of the control bunker") |
| Where | bays' west face 53.75 m west; the middle bay 207.4 m north | documented | OpenStreetMap ways 172571561, 172571527, 172571558: three buildings 11 by 12 m, 21 to 22 m apart |
| Its height, walls, gates | 4.5 m; walls 1 m; gates 3.4 m square, two steel leaves | estimated | the height is redacted; "at some points, walls are estimated to be 10 feet thick" |
| Propellant shed | 105 ft long, open to the north on six equal supports, earth against its east end, a spur into it | documented (measured) | PIC/JR-2/60; PIC/JR-2/61 |
| Where | over the end of the northern spur (39.8 m west, 28.9 m north), along it | documented | OpenStreetMap way 172441879; Figure 5 |
| Its width and height | 9 m; roof's underside 5.2 m | estimated (the width, redacted); derived (the height, to about a metre) | the colour photograph of the liftoff of 12 April 1961, taken from the south, has a long white box at the deck's level from 43 m west of the axis to the frame's edge at 57 m, where this shed's south wall is seen from there: some 4.8 m of it over the deck's line, its foot hidden. A tank car stands 4.7 m. It was first drawn 6.5 m |
| Its colour | white | documented | the same photograph: the one wall colour of the place seen on the day |
| Cascade | a plot 55 by 40 ft; two banks of "8 to 10 tanks" each "approximately 40 by [redacted]" | documented (measured) | PIC/JR-2/60; PIC/JR-2/61 |
| Where | its middle 34.9 m west, 27.0 m south (44 m from the axis): against the pit's south-west rim | derived | Figure 5 (45 m from the axis); the text says "approximately 135 feet from the servicing tower" (41 m): good to ten metres. Within that it is put where the film of 12 April 1961 leaves the concrete clear: a low building's north-west corner lies some 5 m south and a metre or two east of the bus's door, and south of the bus is open concrete with people on it. It was first put at (-38.6, -23.3), where the bus's party stood |
| What stood there in April 1961 | a low building with terracotta walls, some 2.8 m high, a flat roof laid in strips with an upstand round it, a frame of at least six floodlights at a corner of the roof | documented (the film, 43:26 from above and 43:42 from the ground, a man standing on its roof; a colour photograph of Gagarin, Korolev and Moskalenko with the lamps on their white frame behind them) | that it is the gas receivers' enclosure is estimated: it stands where the CIA had them and is their plot's size. Its height is estimated off the film; its doors, plinth and cornice are ours; which corner the lamps stood at and where they pointed are estimated |
| The vessels | nine a bank, 37 ft long, 0.7 m across, on three cradles | estimated | what they held (the pad's compressed gas) is the interpreters' reading |
| Booster pump house | 40 by 35 ft | documented (measured) | PIC/JR-2/60; placed from Figure 5 (its middle 40.7 m west, 61.5 m north) |
| Work shop | 24 by 35 ft | estimated (scaled off Figure 5; its size is redacted) | HTA/JR-4/58; PIC/JR-2/60 |
| Support building | 70 by 35 ft, 20 ft high | documented (measured) | PIC/JR-2/60 Figure 5 ("70' x 35' x 20' h"), "400 feet northwest of the launching platform"; OpenStreetMap way 172571597 (10 by 22 m) for its place |
| Component check-out shop | a centre section 50 ft long, a south section 35 ft, both ends lower | documented (measured) | PIC/JR-2/60; OpenStreetMap way 172571590 (11.6 by 32.4 m) for its place and width |
| Its heights | centre 7.6 m, ends 4.4 m | estimated | redacted |
| Security building | 75 by 35 ft, "along the fence line near the main rail and road entrances" | documented (measured) | HTA/JR-4/58; OpenStreetMap way 172571623 for its place |
| Two buildings new by August 1961 (`NewShopLong`, `NewShopShort`) | 150 by 50 ft and 75 by 50 ft, their long sides east and west, "in its vicinity" (the "Hi-Hat" building's, which is the CIA's name for the component check-out shop, read so from pp. 29-30), served by the road from the rail embankment | documented (their sizes: Figure 3's labels; the text gives none) | PIC/JR-8/61, p. 14 and Figure 3 |
| Where they stand | the larger's middle at (-162.0, 186.0), the smaller's at (-225.2, 190.0): each on a building of today's map (OpenStreetMap ways 172571635, 48.1 by 15.9 m, and 172571423, 30.0 by 10.4 m), 63 m apart as Figure 3 draws them (63.5 m) | derived (Figure 3 registered on nine points of the repo's own, an affine fit, 17 m root mean square: each within its error of the map's building); the smaller's identification estimated (the map's is not the CIA's size) | PIC/JR-8/61 Figure 3; OpenStreetMap |
| Their heights, walls, doors, windows | one storey, 4.4 m to the eaves, plastered, a door at each end | estimated | not recorded |
| The double fence carried north | "The double fence, which originally enclosed an area 2,925 by 1,620 feet, has been extended 1,300 feet north to include an additional area of about 87 acres": its north side 699.6 m north of the axis (303.4 m plus 396.2 m), the inner 160 ft inside; the sides carried straight north at full width; the old north side taken down; gaps where the spur and the road to Site 51 come through the west side | documented (the 1,300 ft, and that it is double); derived (the full width: 87 acres over 1,300 ft is the old breadth, and Figure 3 draws it so); assumed (160 ft between the two, 1957's); estimated (that the old north side went: Figure 3 draws none there) | PIC/JR-8/61, p. 12 and Figure 3 (which draws the extension some 1,394 ft at its scale bar: a drawing, good to some 20 m) |
| Its lights and towers | none drawn along the extension; the old north side's light poles and its two corner towers left standing | not recorded either way: the poles and towers on the old line assumed to have stayed | |
| Observation positions | nine round the pit, facing the structure, "generally heavily earth-covered": six small (a to f), three observation bunkers (g, h, i) | documented | HTA/JR-4/58; "remain unchanged" in PIC/JR-2/60 |
| Where each stands | scaled off Figure 5; those on the north rim set 8 m outside the mapped rim; i set east of the road round the pit's tip | derived | on the south side the drawing's rim lies 10 to 30 m outside the map's, and the positions keep the drawing's places |
| g | on the rim "300 feet south of the launching structure", with "a covered personnel passageway from the road" | documented | HTA/JR-4/58 |
| h | "a long linear bunker ... southeast of the launching structure": 41 m long on the drawing | documented; the length scaled | HTA/JR-4/58; Figure 5 |
| Their forms | concrete, slits toward the structure, earth over the roof and against the ends, a steel door behind | estimated | |
| Spoil heap | "a large pile some 800 feet to the northeast" | documented | HTA/JR-4/58; "spoil bank" on Figure 5; stands today |
| Its outline | Figure 5's, fitted to its extent on today's imagery: 181 to 381 m east, 72 to 292 m north; its corners rounded | derived | the U-2's photograph of July 1959 (NPIC/B-24/61 Figure 1, some 2.7 px a metre as scanned) agrees: a rounded white mass from 200 to 384 m east and 45 to 313 m north, between two lines (ditches or tracks) that meet south of it |
| Its height | 9 m at its middle | estimated | SRTM (2000) reads 114 m at its top against 105 to 107 m round it; a 30 m grid rounds a top off |
| Its edge | fourteen lobes, 29 to 67 m broad, the bays between them bitten back 3.5 to 8.5 m on the west side and 1 to 2.5 m on the east | documented (that the west side is scalloped, some five bays in 230 m, and the east side nearly straight along its ditch: the U-2's photograph, where a dark band 30 to 40 m broad with a scalloped inner edge lies along the west side); estimated (each lobe's place and breadth, the bays' depths, the lobes on the north and south sides) | the print cannot place a single lobe: its scallops are a few pixels each |
| Its face | 1 in 1.5 at its steepest, its foot eased over 3 m and its brow rounded over 4 m: 14.9 m from edge to brow | estimated | earth tipped from trucks lies at its angle of repose (30 to 37°). The U-2's print is burnt out to white all over the heap and the CORONA frames of 7 December 1960 and 30 May 1962 are 4 m a pixel as kept: neither shows a face. Whether the dark band along the west side is the face in shadow, its shadow on the ground or stained ground cannot be told |
| Its gullies | one down each bay, 1 m deep and 5 m across at the face's middle; a rill 0.5 m deep down each flank of a lobe | estimated | what rain cuts in a bare clay bank in four years. None can be seen on anything read |
| Its top | nearly level: a swell of 0.35 m either way, falling 1.2 m from the middle to the brow over the last 40 m | estimated | where the trucks ran and tipped from |
| How it is built | a mesh that follows its form: a station every 2.5 m round the edge and a line from each up the face and over the top to the middle, every station one vertex (site1/rim.py `heap`); the inner fence's north side, which crosses it, rides it | | 9,800 triangles (2,660 at the coarsest level, a station every 5 m and no rills). `rim.heap_height` is the same surface for whatever stands on it |
| Cable conduit | built between 1957 and 1959: out of the pit's edge, two turns, to the structure "about 60 feet below the top of the launching platform", "supported by several small vertical pillars" | documented | PIC/JR-2/60 |
| Its line | (8, 84), (8, 67), (-5, 58), then south to the structure | derived | Figure 5; today's concrete channel on the same slope follows it within a few metres |
| Its section; where it arrives | 2.0 by 2.2 m; it leaves the land at the north rim 10 m under the deck's level and its middle arrives 12.5 m under the deck, not the CIA's 18.3 m (60 ft) | estimated | the diameter is redacted; the pit model's terraces (estimated) stand higher there than the CIA's level |
| Old cable tray | straight, "unsupported", "some 200 feet across the open pit" from the north rim to the platform | documented | HTA/JR-4/58; PIC/JR-2/60; Figure 5 |
| Its section | a tube 0.9 m across | estimated | redacted |
| Floodlight tower | 60 ft high, "approximately 400 feet west of the servicing tower" | documented (measured) | HTA/JR-4/58 (as a collimation tower, in line with the pad on 090°/270°); PIC/JR-2/61 ("probably supports floodlights") |
| Its place across the tracks; its form | between the centre track and the spur north of it; a lattice, four floods toward the pad | estimated | |
| Fences | two, 160 ft apart | documented (measured) | HTA/JR-4/58 |
| The outer fence | 1,622 ft north to south; 2,925 ft east to west | documented (measured) | HTA/JR-4/58 and Figure 5 |
| Where it runs | south side 191 m south, east side 435 m east, west side 484 m west, north side 303 m north | derived | its line is on today's imagery (south, east, north) and the map (west: the security building stands on it). North to south agrees with the CIA to 2 m; east to west is 919 m against their 891.5 m: the map is taken |
| Light poles | "just inside the outer fence line ... spaced 120 feet apart" | documented | HTA/JR-4/58 |
| How far inside; their height | 25 ft; 7.5 m | estimated | a dimension on the 1958 drawing read as 25 ft |
| Guard towers | "at the four corners of the installation and at intervals along the outer fence": six on both drawings | documented | HTA/JR-4/58; Figure 5 |
| The fence's posts | pale (white, or bare concrete in the sun), some 0.2 m thick, their tops pointed, 3.5 m apart | documented (that they were pale and pointed); derived (the spacing: 3.3 to 3.8 m if they are the inner fence's) | the photograph of 12 April 1961 taken through the fence from the south before liftoff: a row of them crosses its foot. No wire can be made out |
| What wire, pole and tower were | seven strands of wire; a timber pole on a concrete stub with an enamel shade; a timber tower | estimated | no close view has been read |
| Roads | the road in from the south-west; the road round the pit and past the bunker; the road from the storage bunker to the propellant shed ("probably the best in the Complex") | documented (their lines) | Figure 5; OpenStreetMap ways 54570611, 172571827, 172441909 |
| Their surface and width | concrete slabs, 6 m | estimated | |

How the pit's ground is drawn: a 2 m grid (4 m at the coarsest level of detail), each cell cut
along whichever diagonal lies nearer the true surface at its middle. Past the rim it runs on for
8 m as a skirt 0.25 m under the land, then down into the ground, and the land is cut away 3 m inside
the rim: the rim is a crest, a cell that crosses it is lower than the land by up to a metre or two,
and without the overlap and the skirt a line of sight out of the pit passed under the land's edge to
the sky. The 3 m is inside what the map's outline is good for.

### South of the embankment

[site1/south.py](site1/south.py). One source: **NPIC/B-24/61**, "Search for underground entrances, Launch Area of
Launch Complex A" (CIA, 9 September 1961). Its Figure 1 is a vertical U-2 photograph of July 1959 with twelve items
numbered, and its text describes each from the photographs of August 1957 and July 1959. **Documented for 1959,
assumed for April 1961**: nothing later shows this ground before the flight. Places are measured off the figure's
native scan (0.445 m a pixel, fixed by two of the model's own roads; the double fence's spacing measures 47.6 m
on it against the documented 160 ft): good to ten metres. Metres east and north of the rocket's axis.

| Item | What the report says | Where | Size | Confidence |
| --- | --- | --- | --- | --- |
| 1 | inside the inner fence, south of the embankment: one storey, gable roof, "light construction and possibly ... tar-paper-roofed, with no vents" | (-170, -66) | 29 by 9.5 m, eave 3.2 m | place derived; kind documented; size read off the print (redacted), eave estimated |
| 2 | "similar to those used for food or grain storage": one storey, shallow gable, "five extensions spaced 10 feet apart on each side" | (-161, -96) | 29 by 9 m, eave 3.0 m; the extensions as buttresses 1.6 m broad | as item 1; what the extensions were is not said |
| 3 | a possible pump house on a pipe line: one storey, flat roof | (-117, -139) | 20 by 15 ft | size documented |
| 4, 5 | each "a structure or 2 horizontal tanks", at the ends of two pipes or paths from the embankment | (-163.5, -151) and (-174.2, -151) | 35 ft apart; each a pair of tanks 6 m long and 2.2 m across | the 35 ft documented (the print measures 28 m between them: the figure is trusted, about the measured middle); the tanks estimated |
| 6 | outside the fence, "possibly a vehicle shed or storage building": one storey, gable roof, long axis east and west, a low flat-roofed extension square to it at its east end | (-92, -257) | 135 by 35 ft; the extension 40 by 20 ft | sizes documented; eave 3.6 m and its doors estimated |
| 7 | outside the fence: one storey, gable roof, "a mast or tower ... along the south side" | (-100, -283) | 30 by 8 m; the mast 12 m | size read off the print; the mast's height estimated |
| 11 | six ribbed tents in a staggered line; added after 1957; "not permanent" | (-98, -318) to (-98, -347) | each 12 by 4.6 m | size read off the print; that they stood in 1961 is the weakest assumption here |
| 12 | a solid-fenced area, dark objects in its north-west corner; added after 1957 | (-120, -470), to thirty metres | 325 by 130 ft, long axis north and south | size documented; the fence as boards on posts, 2.2 m, estimated |
| 8, 9, 10 | a semi-buried store, a building, a covered bunker | | | gone by 1959: not built |

### On the horizon

| Item | Value | Confidence | Source |
| --- | --- | --- | --- |
| Site 51, the R-9's first pad (the CIA's "Launch Site 2-A") | its middle at (-101, 403): 415 m on bearing 346° | documented | PIC/JR-8/61 (August 1961), pp. 13-14; today's map |
| Its pad | octagonal, about 190 by 120 ft, long axis north-west and south-east | documented (measured) | PIC/JR-8/61 |
| What else is described | a road from the west; a rail spur ending at a building 50 ft square south of the pad; road and rail on a fan-shaped bank some 1,000 ft long and 350 ft wide at its east end | documented | the same. Built: the pad on a metre of bank (its height estimated), the building (47 m south of the pad's middle, clear of its bank, 4.5 m to its roof: estimated), the spur's last 40 m ([site1/site51.py](site1/site51.py)) |
| Whether it stood on 12 April 1961 | yes: the first R-9 left it on 9 April 1961 (and failed), the next on 21 April | documented | ru.wikipedia, Р-9А; Zak, RussianSpaceWeb. No rocket stood on it on the 12th |
| The assembly and test building of Site 2 (МИК 2-1; the CIA's "Missile Assembly and Checkout Facility No 1") | 395 by 105 ft, 70 ft high (120.4 by 32.0 by 21.3 m), a shed 30 ft broad along its west side, three tracks through it; its middle at (-1905, -574): 1.99 km on bearing 253°, long axis on 028° | documented (the size: measured, PIC/JR-2/60 p. 16; the place: OpenStreetMap way 173526300 less its extension, which is at the south-south-west end: a KH-7 photograph of 24 September 1964) | accepted 11 May 1957. **It was first built 77 m too far south-south-west, at the other end of today's outline** (site2/mik.py has the three things that say which end was added). Across its axis it is on today's centre line, which the photograph leaves open by some 9 m |
| Its shed | along the whole of its west side, 30 ft broad | documented (measured: the breadth; drawn: its length) | PIC/JR-2/60 p. 16 and Figure 8, the CIA's plan of the place, which draws it as a strip from end to end. Its roof (8.0 m at the wall, 5.5 m at its eave), doors and windows are estimated. It was first built a bay short of each end |
| Its gates | three in each end, a track through each, 40 ft apart, the middle one on the building's axis; the middle one 11.5 m broad and 10.5 m high, the two beside it 4.8 by 6.5 m | documented (three tracks through it); derived (their spacing: scaled off Figure 8, some 1.3 ft a pixel, where the middle one lies within 5 ft of the axis; that the middle one is on the axis: today's map has one track through the building, on its axis, OpenStreetMap way 676662204, the line the rocket was rolled out on; the middle gate's breadth: the rocket on its erector is 10.3 m across its four boosters); estimated (the gates' heights, the side gates' breadth, that the two ends are alike) | they were first three alike, 4.8 by 7.5 m and 8 m apart, which the assembled rocket could not have left by |
| Its roof, walls, colour | a low double-pitched roof, pale render, a band of windows under the eaves, pilasters between twenty bays | estimated | no photograph of it from 1957 to 1961 was found |
| On the plan and not built | a rectangle some 53 by 31 ft inside its outline, on its axis, 59 ft from its north-north-east end | | Figure 8 draws it and does not name it: something on the roof, or a part that stood higher. The KH-7 photograph of 1964 has a paler rectangle on the dark roof there: on the roof, then; what it was is not known |
| Where it is built | a model of its own, `public/models/ussr/places/tyuratam/site2/1961-04.glb` ([site2/mik.py](site2/mik.py), `pnpm model site2`), in Site 1's frame, with the buildings of its yard ("Beyond the fences"): by itself 2,380 triangles in full; 1,276 without the windows' mullions and the gates' frames; 772 without the pilasters either. Its outline, windows, gates and the shed's doors are the same at all three | | drawn as scenery: ground.ts `NEIGHBOURS` names each model, its nodes and what they wear; viewer/around.ts fetches it with the scene and sets each thing on the highest of the land under it (the land's swell there is under half a metre), out of the pad's shadow maps, which are fitted to the place's models |
| The line it was rolled out on | from its north gate round to the centre track 1.32 km west of the pad: drawn on the land as the other tracks are | derived (that this was the line out in 1961: it is the one line from the gate toward the pad); its course is today's map's | OpenStreetMap way 676662205 (`railway=abandoned`), which begins at the north-north-east end of today's building: the hall's own gable in 1961. Rolled out to the pad on 11 April 1961 |
| Left out | the building 75 ft square 1.43 km north-west (not dated to April 1961); Site 2's housing and the cottages (hidden by some 30 m of land); Site 31, 19 km off | | the research's sight lines (SRTM, eye 1.7 m over the deck) |

### Beyond the fences

Site 2's yard and the measuring point IP-1, the buildings that stood round the assembly building and 1.4 km south-west of
the pad. Nothing of them was built until three sources were laid over one another; each alone settles too little.

| Source | What it gives | What it does not |
| --- | --- | --- |
| PIC/JR-2/60 (February 1960), **Figure 8** (p. 19) and **Figure 27** (p. 40): the CIA's line drawings of the launch support area and of the instrumentation control centre, from the U-2's photographs of July 1959 | every building's outline to scale (1.49 and 2.13 ft a pixel as scanned), a scale bar and a north arrow on each; five buildings dimensioned or measured in the text; which roofs were gabled | heights (only the assembly building's); what most of the buildings were |
| NPIC/R-1440/63 (September 1963), pp. 9 and 35 to 37, Figures 6 and 24: the same places as of 1962 to 1963 | the yard's two shop buildings again, with their roofs ("hip-roofed", "gable-roofed"); the centre "1,160 by 640 feet" with "eight major buildings", "approximately doubled" | every date in it is blacked out; its drawings are a third the scale of 1960's |
| CIA/PID memorandum M/EB 524/64 (10 November 1964) | the tracking station south-east of the centre: its buildings' sizes and **height**, the radome, the tower | its dates are blacked out too |
| OpenStreetMap, today | where the buildings that survive stand, to a few metres, and the bearing of each | when anything was built |
| KH-7 mission 4011, 24 September 1964, frame DZB00401100008H009001 (the copy on Wikimedia Commons, 21,700 by 12,945 px, some 0.65 m a pixel here) | what stood eighteen days before Voskhod 1 flew; shadows for heights | the copy is reduced from the USGS's scan |

**How they were laid together.** The photograph was laid on Site 1's frame twice, by four buildings each time that are
on it and on today's map: round the assembly building (to a metre or so) and round the measuring point (to some 3 m;
30 m by the time the tracking station is reached, where today's map is used instead). The Sun stood some 44° up: the
assembly building's shadow is 22 m long where the CIA measured it 70 ft high, so a shadow is 1.03 of a height, and every
height below that is not the CIA's is read off a shadow that way, good to some 2 m.

| Thing | Value | Confidence | Source |
| --- | --- | --- | --- |
| Workshop west of the assembly building (`YardWorkshop`) | 160 by 55 ft, hip-roofed, parallel to the hall across the tracks; at (-1955, -546); some 7 m to its ridge | documented (size, roof, place); derived (height) | Figure 8: "160' x 55'"; R-1440/63 p. 9; OpenStreetMap way 173526232 (159 by 55 ft); the photograph |
| Store north-east of it (`YardStore`) | 125 by 35 ft, gable-roofed; at (-1814, -511); some 5 m | documented; derived (height) | Figure 8: "125' x 35'"; R-1440/63 p. 9; way 173526192 (133 by 33 ft) |
| Tall building east of it (`YardTallBuilding`) | some 88 by 55 ft; at (-1834, -557); 12 m | derived (size: scaled off Figure 8, which gives no figure; height: its 13 m shadow) | Figure 8; the photograph; way 173526445 is larger today. What it was is not recorded; its flat roof is estimated |
| Shop east of it (`YardShop`) | some 82 by 36 ft; at (-1880, -637) | derived (size: scaled off Figure 8); estimated (roof, height) | Figure 8; way 173526256 (108 by 37 ft today) |
| Long building north of it (`YardLongBuilding`) | 64.4 by 15.5 m; at (-1906, -452); from September 1964 | documented (the photograph; today's map) | way 173526251. Not on Figure 8 nor on R-1440/63's Figure 6: built between 1963 and September 1964, when is not known |
| The yard's fence | 770 by 545 ft, a tower at each corner | documented | R-1440/63 p. 9; Figure 8. **Not built** |
| Headquarters building of IP-1 (`MeasuringHeadquarters`) | 32.4 by 15.3 m; at (-868, -1153), its length on 126°; two storeys, some 8.5 m | documented (place and outline: today's map, which agree with the drawing's 105 by 52 ft); derived (height) | Figure 27: "probable headquarters building"; way 172576987 |
| Item 14 (`MeasuringBuilding14`) | 105 by 55 ft, gable-roofed; at (-689, -1333) | documented | PIC/JR-2/60 p. 40; way 172576984 (100 by 45 ft): where the drawing puts it from the headquarters building, within a metre |
| Item 15 (`MeasuringBuilding15`) | 145 by 40 ft, gable-roofed, lying across the compound; at (-624, -1360) | documented (size); derived (place: its roof on the photograph) | p. 40; a larger building stands there today (way 172577013) |
| Item 13 (`MeasuringBuilding13`) | 35 ft square, gable-roofed; at (-728, -1304) | documented (size); derived (place: off the drawing) | p. 40; a small roof there on the photograph |
| Instrumentation building, generator building, building with a dome | some 52 by 31, 38 by 30 and 42 by 25 ft; the dome 20 ft across | derived (scaled off Figure 27, which names them and gives no size); documented (the dome's breadth) | Figure 27. Their heights and the dome's are estimated |
| The centre's fence | 1,160 by 640 ft | documented | Figure 27; R-1440/63. **Not built** |
| Tracking station: two instrumentation buildings (`TrackingBuildingWest`, `East`) | 24.6 by 19.9 and 25.4 by 19.0 m, **25 ft high**, 267 m apart on 125.5°; from September 1963 | documented (height: the CIA; outlines and places: today's map, which the photograph's roofs fit) | M/EB 524/64; NPIC/R-227/63 (September 1963): "two new identical structures"; ways 172576995 and 172576988. **The CIA made them 105 by 75 ft and 795 ft apart** from small-scale photographs: not used |
| The radome on the western one, and the base for one on the eastern | 60 ft across; 55 to 60 ft; from September 1964 | documented | M/EB 524/64; the dome's shadow on the photograph. How much of a ball it was, and the base's height, are estimated |
| Its support building (`TrackingSupportBuilding`) | one storey, 95 by 40 ft, midway between them; from September 1964 | documented | M/EB 524/64; way 172577009 (105 by 54 ft) |
| Its lattice tower (`TrackingTower`) | "roughly 200 feet in height"; at (117, -1603), good to some 15 m | documented (height); derived (place: its shadow, 56 m long, on the photograph; the CIA: "approximately 600 feet northeast of the easternmost building") | M/EB 524/64. Its breadth and bracing are estimated |

The walls, windows, plinths and doors of all of them are ours ([site2/blocks.py](site2/blocks.py)): no photograph of any
of them from the ground in those years was found. Each is drawn at its coarsest level as its mass and roof alone.

**Not built, and why.** In the yard: the "tall tower" in its south-east corner (a water tower: its diameter is blacked
out; the photograph has something tall at (-1857, -662)), a building some 55 by 60 ft beyond the hall's south-south-west
end, half a dozen huts. At IP-1: the "large probable bunker" (33 by 31 m on today's map, height not known), the
"possible tracking antenna" (item 19), the stick masts, the mounded tanks, the interferometer 1,140 ft west-north-west
(six radomes on a circle 1,000 ft across), and the dozen roofs the centre had gained by 1964 that no report measures.
**The rest of Site 2** (the CIA's technical facilities, some thirty buildings on 20 acres, the headquarters, the
barracks, the cottages, the transloading point, the construction camp): Figure 8 draws every one to scale and
dimensions a dozen (150 by 45, 120 by 45, 80 by 55, 85 by 55 ft ...), and the same photograph has them all. They are
not built because they were not got to, not because the sources fail: the method above carries over as it is.

## The land

[missions/ussr/places/tyuratam/ground.ts](ground.ts): the land's frame is the site's (+X east, -Z north).

| Item | Value | Confidence | Basis |
| --- | --- | --- | --- |
| The ground | the pad on the brow of a scarp: level with the tracks south of them, some 8 m down north of them, some 5.5 m down east of the pit ("The lie of the land", below); beyond 400 m a swell of half a metre; from 0.7 to 1.5 km out it goes over to SRTM's country: the swell the pad stands on, Kilinshek 20 m up 1.8 km south-west, the hollow 12 m down to the north, the Takyrsai's valley 16 m down to the south | derived (the levels, from SRTM); estimated (the brow's line, the fall's breadth and section, the swell) | below |
| Cover | the steppe in the second week of April: a clay crust over grey-brown loam, wormwood and biyurgun over a third of it, the spring's short green over half, takyrs and salt crusts in the hollows, sand on the rises ("The ground and what grows", below) | documented (the kinds of ground and the species, and that the steppe was green and the tulips out that April); estimated (where each lies, how big, how thick) | below |
| Colours | grey-buff crust, paler cooler takyr, white salt, warmer sand, pale dust in the ruts, grey-green wormwood, fresh spring green, tulips yellow to scarlet | estimated (the tulips' range documented) | read off colour photographs of the cosmodrome's steppe in spring, then cleaned as the look asks (missions/ussr/places/tyuratam/steppe.ts) |
| Plants | eight species as designed forms ("The ground and what grows") | documented (the species); estimated (shares, colours) | below |
| Made ground | the apron on the platform's landward side (70 m), the tracks' beds, a margin round the rim: graded, nothing growing; inside the outer fence the ground worn in patches, and turned round the spoil heap's foot (35 m) | estimated | the 1957 photograph shows bare ground round the pad and pit |
| The worked ground | from 4 km west to 1 km east and 3 km south of the pad, the ground the range had worked over by December 1960: pale dust with tracks fanning over it, bare yards, the main line and the spur to Site 51, three roads, eight dirt tracks out to 6 km ("The worked ground", below) | documented (where each is: the Corona frames of December 1960 and May 1962); estimated (what a pale area was, each fan track's own line, the ways' surfaces and sections) | tyuratam-works.ts |
| The apron | concrete slabs from the abutment's west face to 90 m west of the axis, 21 m south and 20 m north of the centre track; each 1.5 m along the tracks by 3 m across, in rows along them, a shade apart, darker in the middle than at the margins, the joints pale with sand; a pale band along each track with the rails flush in it and a flangeway inside each rail; the outer slabs under drifted dust, then bare trodden earth with wheel tracks | documented (slabs, rails flush, the bands, the stains, earth beyond: the film, 43:26 to 43:29, from the erector's head); derived (the south edge, 4 to 5 m beyond the bus's side, the bus's 2.5 m for a scale); estimated (the slabs' size, the west end, the north edge, which the frame does not reach) | ground.ts `SLABS`. The CIA's photographs are too coarse to show it. The slabs are the land's paint; the band along each track is the place's model, and the land is left open for it (next row) |
| The rails over the apron | their heads 9 mm over the band of concrete each track lies in, the rest of each rail under it; no sleepers, no ballast. From the abutment's west face each comes down 0.12 m in 3 m (the land lies that far under the deck); the centre track's keep the deck's level to 31 m west, under the erector's wagon, whose last axle stands 30.4 m west until 08:37, and come down from there. Over the apron's last 3 m each head rises a flange's depth (27.6 mm) out of the band while its flangeway shallows to nothing; from the apron's west end the centre track's climb on in 3 m to the deck's level, onto the painted sleepers, where they stand as before to 160 m west (the erector is left on them), and the three spurs' keep a flange's depth over the land to where the paint takes over, 110 m west. The gantry tracks' two rails come down as the others do and end flush, 11 ft out from the abutment | documented (flush in the slabs, with a flangeway inside each rail: the film); estimated (the 9 mm: as on the deck, what keeps a head and the surface it lies in apart in depth; the 3 m: the real apron was level with the deck, and no rail came down to it or climbed off it; the band's breadth, 1.2 m either side of the track's middle: read off the film at the bus's scale; the flangeway, 60 mm wide from the rail's inner face and 45 mm deep: the usual, as on the platform) | site1/deck.py `land_rails` (`APRON_WEST`, `DIP`, `CENTRE_HELD`). **The band and its flangeways** are the place's model (deck.py `_band`, `STRIP`, `SHOULDER`; in the node `Tracks`, material `concrete-apron-band`, the tone the land painted the band in), along each of the four tracks from the abutment to the apron's west end, its top at the land's level; where the rails come down from the deck's level it comes down with them, from the abutment's top (3 cm under the deck) to the land's in the same 3 m, a ramp of concrete 9 cm high with a kerb's face either side (ours: the real apron was level with the deck), so that no rail's foot shows and a flange is over a groove all the way. The land is the viewer's surface in cells of half a metre and cannot be grooved, so it is left open over the band (ground.ts `STRIP`: it is not drawn within 1.2 m of a track's middle line over the apron; its height is still answered there, as the band's top), and the band goes on 60 mm under the land's edge either side and at its west end, 30 mm down, its flat top stopping 2 mm inside that edge, so that no crack shows and the two are never one plane (ours). A flange, 27.6 mm under its tread, then runs 18.6 mm under the band's top with 26 mm of groove under it, where it used to hang that far into the land. The gantry tracks' two rails have no band and no flangeway: nothing rides them, and they lie in the land's painted slabs as before. **Where the land's painted rails take over** (the centre track 170 m west, the spurs 110 m) each rail ends square with its head 27.6 mm over the land, a flange's depth, at the foot of its 10 or 20 m ramp (`SLEEPER`: derived from the wheels' section; that a rail ends so is ours). Beyond the modelled rails a wagon runs on the land, which has no flangeway, and so on its flanges: a wheel whose tread leaves a head that high comes onto its flange at the same height. At 15 mm, as it was, the fillers' wheels climbed 13 mm coming off the rails' ends (`pnpm test:wheels`); a head taken down under the land (tried) left them 28 to 38 mm over it. **The bends** of the tracks' lines within the modelled rails (0.49° at 160 m west on the centre track; 0.61°, 0.96° and 1.37° at 60 m west on the north, short and south spurs) are arcs of 200 m radius (estimated: a yard's curve; what radius the real track had cannot be read off anything, and bends so slight leave the map's corner by 14 mm at the most), each tangent to the line either side of it and cut into chords of a metre at the most (2, 3, 4 and 5 of them: each within 0.6 mm of its arc and turning the rail by under 0.3°). The three things that have to agree are one list of points: the model's rails (site1/tracks.py `curved`, which deck.py lays them along), the land's painted rails and bands (tracks.ts `RAILS`, the same arithmetic: `tests/tyuratam.test.mjs` holds the two together point for point) and the fillers' ways (tracks.ts `wayWest`, which site-1.parts.ts `alongTrack` cuts every 4 m; the same test holds the drive's curve through them within 2 mm of the chords). With the rails alone curved, as was tried first, the kerosene filler's fifth wheel set stood 25 mm into the south spur's rail at its bend (`pnpm test:wheels`). West of the modelled rails the lines are paint and keep the map's corners: the south spur's at 155 m (3.5°) and where it meets the centre track at 286 m (4.4°, a turnout's) |
| Ruts | bands of braided wheel ruts in pale dust beside the road in from the south-west (70 m each side, fading) and along the centre track to the west (35 m) | documented (that the builders' trucks ground the crust to dust and "the dusty roads ... got to be two to three kilometers wide": Chertok, *Rockets and People* vol. II p. 314, of 1955 to 1957); estimated (that they were still worn in 1961, their lines and breadths) | `RUTS` in ground.ts |
| Tracks | the centre track from the west (its last 2.6 km) and the four spurs beside it, onto the platform; ballast, sleepers 0.55 m apart, two rails at the Soviet gauge (1,524 mm in 1961) | documented (their lines: OpenStreetMap ways 37547653, 172441851, 172441854, 172441876, 172441879; HTA/JR-4/58 counts five spurs in 1957; the gauge); estimated (the bed's width, the sleepers); near the platform the centre track is put on the axis and the three beside it brought to the CIA's plan ("The site's frame", "The platform") | painted on the land; where they come up to the platform the rails are modelled (`Tracks`) |
| Roads | the road in from the south-west (its last 2 km), the road round the pit and back past the command bunker, the road from the storage bunker to the propellant shed, and short drives to the storage bays, the check-out shop's gate and the gas receivers; concrete in slabs, 6 m wide | documented (the three roads' lines: PIC/JR-2/60 Figure 5 and OpenStreetMap ways 54570611, 172571827, 172441909); estimated (the drives, the surface, the width; that the way round the pit's east end was a made road and not only the track beside its ditch) | painted on the land, not modelled: they lay flush with it |
| The sky | no low or middle cloud; high cloud over seven eighths of the sky: cirrus in fibres at 9 km, seen through, the Sun dimmed by a fifth under it (0.81 at liftoff) | derived (the cover and that nothing lay under it: the two weather stations either side of the range, below); estimated (its height, how thick it is, how its fibres lie) | **No observation at the range has been read.** NOAA's Integrated Surface Database has the three-hourly reports of the stations along the same railway: Kazalinsk (Kazaly, 97 km west) at 06:00 UTC, seven minutes before liftoff: seven oktas covered, no low or middle cloud, high cloud of type 2 ("dense cirrus, in patches or entangled sheaves"), wind from 140° at 2.1 m/s, 12.2 °C; Dzhusaly (Zhosaly, 74 km south-east) at 03:00, its only report of the morning: seven oktas, the same type, calm; Kzyl-Orda (214 km south-east) at 06:00: eight oktas of cirrostratus. The film of the morning was read, when the site was first drawn, as a sharp horizon under a clear sky, and the site was drawn clear; the stations are taken over that reading, with the cirrus thin enough to see the Sun through. The flight's `weather.ts` has each figure |
| The wind | from 140° at 2.1 m/s: the plants barely stir | estimated | Kazalinsk's at 06:00 UTC (documented there, 97 km away); Kzyl-Orda had 4.1 m/s from 020°. At the site it is not known |
| Visibility | 50 km, the haze thinning over 1.5 km of height | estimated | 50 km at Dzhusaly (03:00 UTC) and Kzyl-Orda (06:00); Kazalinsk reports 20 km at every hour, which reads as its furthest mark. The haze's profile is not recorded |
| The light | the Sun 142.1° and 46.9° up, the Moon 193.3° and 35.0° up, 12 % lit, at 06:06:59.7 UTC | derived | `src/world` from site-1.ts and the launch instant (the flight's README; tests/world.test.mjs) |
| The land beyond, on the globe | the region's maps ("The country round, from height", below); round the site the steppe's own tone, kept until the eye is well up | documented (the maps' sources); estimated (the tone) | below |

The other lines on today's map round the site (the railway's loop to the north, the lines and roads
north-west of Site 2, the buildings) are not drawn: they are not on the frames of 1960 and 1962. Those
that are on both are ("The worked ground").

### The lie of the land

The land is one function of place, written three times and held together by a test: [site1/relief.py](site1/relief.py)
(what the place's models are built on), and [missions/ussr/places/tyuratam/relief.ts](relief.ts)
in JavaScript (what the walker and the plants stand on) and GLSL (the land's mesh). `tests/tyuratam.test.mjs` holds the
JavaScript to the Python's own figures at 486 points, to a tenth of a millimetre. Heights are metres from the level of
the tracks and the platform's deck.

| Part of it | In the model | Confidence | What it rests on |
| --- | --- | --- | --- |
| The embankment: the tracks, the apron, the platform's landward side, everything south of the tracks to the fence | level, at the deck's level (0) | documented (that the track "approaches the launching structure on a man-made embankment": HTA/JR-4/58; its height redacted); derived (that the ground south of it is at its level) | SRTM 1 arc-second, read on its own grid (30.9 m north to south, 21.5 m east to west) for 560 m round the pad: 113 to 114 m along the centre track from 450 m west to the pad; 112 to 117 m from 60 to 180 m south |
| The fall north of the tracks | from the brow down 8 m in 40 m (1 in 3.3 at its steepest), a smooth S | derived (8 m); estimated (40 m, the S) | SRTM: 104 to 107 m from 65 m north of the tracks out to 400 m north, between 100 m west and 170 m east (the bunker's and the storage bunker's own mounds stand 2 to 3 m over that). The CIA: "the north side of the rail embankment near the Probable Liquid Propellant Handling Shed" (PIC/JR-2/60); Figure 5 draws the embankment's sides in hachures along the tracks |
| The brow's line | 5 to 7 m north of the northernmost track's bed; north of the propellant shed (which stood on the embankment: the spur ran into it); across the pit to its south rim at 166 m east; then south-east | estimated | where the tracks, the shed and the positions on the pit's south rim have to stand. SRTM cannot place it to better than a cell: at 34 m north it reads 107 to 110 m west of the shed, part way down |
| North-west | 12 m down past 450 m west, the fall there spent over 120 m | derived | SRTM: 99 to 103 m north-west of the fence's corner, and a gentler fall (112, 108, 106, 105, 102 m at 3, 34, 65, 96 and 127 m north, 475 m west) |
| East of the pit | 5.5 m down, the fall there spent over 100 m; the pit's point comes up to it | derived | SRTM: 107 to 109 m from the pit's point east to the fence. HTA/JR-4/58 has the road enter the pit "from the raised eastern terminus" |
| The road's ramp | the road from the storage bunker comes up the fall on a bank of its own, 1 in 14 over 110 m, level for 5 m either side of its middle | documented (that there was one: a pipeline "runs under the road embankment", PIC/JR-2/60); estimated (its grade, length and section) | a road cannot climb 1 in 3 |
| The pump house's plot | level, 4.15 m down, cut into the fall | estimated | a building stands on level ground; where the pump house is (from Figure 5, good to ten metres) is on the fall as modelled |
| The pit's rim | at the land's height all the way round: 0 on the west and south, 3 to 8 m down along the north, 5.5 m down at the point | derived | the same function. The pit's sides go down from the rim to terraces that are level, so a side that starts lower is shorter. The floor's climb east of the sump is 1 in 5.6, to meet the land at the point (it was 1 in 4.8 to a rim at the deck's level) |
| Beyond 700 m | the land goes over, between 0.7 and 1.5 km from the pad, to SRTM's (tyuratam-heights.ts): heights every 80 m laid on a cubic B-spline, so the ground's light has no crease along the grid. What the place's models stand on, all inside 700 m, has not moved. From 5.2 to 6.4 km out (along the land's square edge) it comes back to the tracks' level, before the land bends onto the globe's surface over its last 1.5 km: left at SRTM's heights there, the horizon's line hung on which of the land's cells were drawn (`pnpm test:frozen`, the pad by night) | derived (SRTM); estimated (the way back to level) | SRTM resampled on the site's frame; every bump or pit under some 120 m across, and every compact mound standing 5 m over its surroundings (buildings, banks of later lines), taken out as made; smoothed over 35 m. Kilinshek comes out 131.8 m (the sheet: 132.6 m); the steppe 400 m north of the pad 7.1 m below the deck; the closed hollow 5.5 km north 12.5 m down; the Takyrsai 4 km south 16 m down. The deck's level is taken as the cleaned ground's along the centre track, 111.7 m, under the embankment's 113 to 114 |

What stands on the land is set down on it when the place is built (`place.settle`): a building, a bunker, a tower
or a position goes down as it is, by the land's height at the middle of its plan; the fences, their light poles
and the spoil heap go down vertex by vertex, so posts stay upright and the wire follows the ground. The tracks stay
on the embankment. The cable conduit is built from the pit's rim as it lies, 8 m down: it leaves the land some 10 m
under the deck's level and falls only 2 m to the structure.

| Thing | Its ground, m from the deck's level |
| --- | --- |
| Command bunker, storage bunker, check-out shop, work shop, support building, the positions d, e and f on the north rim | -8.0 |
| Pump house | -4.15 (its plot) |
| Propellant shed, cascade, floodlight tower, security building, positions a, b, g and h | 0 |
| Position c | -7.7 |
| Position i, east of the pit's point | -5.8 |
| Spoil heap | -5.5 to -7.2, its top 9 m over that: some 3 m over the deck's level |
| Guard towers | south-west 0, south 0, south-east -2.7; north-west -12.0, north -8.0, north-east -5.5 |

**What SRTM is, and is not.** The Shuttle Radar Topography Mission's 1 arc-second heights (tile N45E063, February 2000),
above the EGM96 geoid. Each figure is a mean over some 30 m and is good to several metres; it is the ground of 2000,
with that year's buildings in it (118 to 133 m where large ones stand north-west and south-east of the pad: left
out of every figure above), and the pit itself reads 89 m at its deepest, half its depth, because a cell is as wide
as its floor. Between 1961 and 2000 ground was moved here. The levels above are therefore good to some 2 m, and the
brow's line to a cell.

**Not built.** South of the fence SRTM has the ground rising about 3 m in 100 (116 m at 180 m south, 121 m at
300 m, 125 m at 500 m): the model is level there. The ditches, the drainage basin and the "possible fuel burn-off
pit" of the CIA's Figure 5 are not cut into the land: the land's mesh is half a metre a cell beside the walker and
4 m a cell 300 m off, and a ditch 2 m wide would come and go with distance, which is worse than its absence. The
embankment's south side, which Figure 5 hachures west of where the spurs part, is not built: SRTM has the ground
south of the track at the track's level.

### The ground and what grows

The steppe as a kind of country is [missions/ussr/places/tyuratam/steppe.ts](steppe.ts), and supplies the regional ground for both Site 1 and [Site 31](site-31.md); [ground.ts](ground.ts) says where on it the ground lies low and what the
builders made of it. Every form is designed (clean masses, no blades or leaf cards); the plants thin with distance as the
Cape's do (flora.ts) and the ground carries their tones to the horizon. Sources: docs/sources.md, "The steppe at Tyuratam".

| Item | In the model | Confidence | Source |
| --- | --- | --- | --- |
| The soils | grey-brown desert loam under a clay crust; takyrs and solonchaks "widespread"; small sand massifs | documented (of the Syr Darya's desert valley) | Veselova and others 2017, pp. 3-4 |
| The crust | pale; ground by wheels to dust | documented (memoir) | Chertok vol. II p. 314: tulips "on the thick clay crust", the trucks' "steppe asphalt" |
| Takyrs | bare clay floors with crisp rims, ringed with biyurgun, where the maps and photographs have them ([tyuratam-ground.ts](tyuratam-ground.ts): 289 pans and a hollow, 5 to 125 ha, and the closed hollow 4 to 7 km north, one pale flat 6 km long). Round the pad there are almost none: 0.5 % of the ground within 2 km, 6.5 % from 2 to 4 km, 8 % beyond, in a belt 3 to 8.5 km south (the Takyrsai), a cluster 2 to 7 km east and the far north-east; cracked into polygons 0.42 m across | documented (71, by the sign on the 1:100 000 sheet L-41-79, their outlines off the photographs); estimated (218 and the hollow, read off the Corona frames of December 1960 and May 1962 as pale pans still pale today; the polygons' size) | the sheet; Corona KH-2 and KH-4; Krechetov 2015; docs/sources.md |
| Salt crusts | none drawn: no map or photograph of 1960 to 1962 shows one within 8 km of the pad (the one white crust today, on the north hollow's floor, was dark in 1960) | documented (that none is known) | as above |
| Sand | none drawn: no sand sign on the sheets; Krechetov's sandy soils on the square's west edge are a soil under the steppe, placed to a kilometre, not bare sand | documented (that none is known) | as above |
| Old channels | five, as gullies 15 to 20 m broad: greener beds where the thaw lies longest | documented (three: the sheet's gully sign); estimated (two, off today's imagery) | as above |
| Growth by the lie of the land | in ground lying 0.4 to 2.2 m below what is round it within 250 m (SRTM), up to 0.3 more of the spring's growth and a quarter more shrubs, more biyurgun and saltwort; on the rises 0.18 less growth and a fifth fewer shrubs, more crust showing | estimated (how much); that water gathers in the steppe's hollows is Krechetov 2015, p. 17 | ground.ts `SITE_COVER` |
| Growth by the soils | west of 5.3 km west, Krechetov's sandy and sandy-loam soils: more teresken and sedge; east of 2 km east and south of 2.5 km south, his takyrs' complexes: more biyurgun and saltwort, thinner growth | documented (the units, placed to a kilometre); estimated (what each does to the cover) | Krechetov 2015, Fig. 1 |
| Cover | shrubs about 0.36 of the loam, the spring sward about half of it | derived: total cover 40 to 45 %, wormwood 24 to 40 %, the spring aspect 60 to 70 % in a desert of the same kind 200 km north-west | Dimeeva and Salmukhanbetova 2025 |
| White-earth wormwood (*Artemisia terrae-albae*) | a low grey-green felted cushion, 0.12 to 0.3 m, on the loam | documented (species, 8 to 30 cm, grey-white felt; communities on the cosmodrome's land) | Jin and others 2025; Lednev 2017 |
| Biyurgun (*Anabasis salsa*) | small dark grey-green clumps, 0.08 to 0.2 m, with the wormwood and round the pans | documented (species, in complexes with the wormwood); estimated (height) | Lednev; Dimeeva 2025 |
| Teresken (*Krascheninnikovia ceratoides*) | a taller silvery shrub, 0.35 to 0.7 m, here and there | documented (species); estimated (height, share) | Lednev 2017 |
| Saltwort (*Salsola*) | yellow-green, round the pans | documented (*S. incanescens* in hollows); estimated (form) | Lednev |
| Bulbous meadow grass and the ephemerals | low fresh tufts and the ground's green tone | documented (the spring aspect; "the almost green steppe of springtime", April 1957) | Dimeeva 2025; Chertok vol. II p. 335 |
| Sedge (*Carex physodes*) | low tufts on the sand | documented | Lednev |
| Borszczow's tulip (*Tulipa borszczowii*) | a closed cup 0.12 to 0.2 m above the ground on two or three leaves, yellow through orange to scarlet, scattered | documented (collected by Tyuratam station in 1930; flowering on the cosmodrome's land; its colours; and that in April 1961 the steppe "had burst into bloom with the stubby tulips earlier than usual"); estimated (how many) | Akhataeva and others 2024; Chertok vol. III p. 57 |
| Wild rhubarb (*Rheum tataricum*) | two to four broad leaves flat on the clay, 0.35 to 0.6 m across, few | documented (in the spring aspect of the same desert); estimated (here) | Dimeeva 2025 |
| Not drawn | camel thorn, tamarisk, saxaul and the river's tugai and reeds: recorded on the left bank and the floodplain, 30 km south, not on the pad's terrace; *Tulipa buhseana* (its colour here not confirmed) | | Danilevsky, plantarium.ru |

#### The seasons

The ground and its plants are the flight's day's (steppe.ts `SEASONS`, chosen by `seasonOf` from the date; each says
what it rests on). The ground itself does not change: the sward, the plants that stand and their colours do, and at the
end of the winter snow and mud lie on it (`snow`: how much of the ground, in patches; `wet`: how dark the mud). A season
without snow or mud writes nothing of them into the shaders, so the spring's and the summer's ground are what they
were before there were four (their GLSL compared as text, November 2026).

| Season | From | Its flights | As drawn | Confidence | Source |
| --- | --- | --- | --- | --- | --- |
| The thaw | 1 March | Voskhod 2 (18 March 1965) | old snow, dirtied, in patches over 0.3 of the open ground, longest against the shrubs and gone from the worked ground and the ruts; the rest of the crust wet, a third darker and smoother; last year's sward grey and flat; the wormwood, biyurgun, teresken and saltworts dormant grey and grey-brown; none of the spring's plants up | the weather documented (patches of "dirty snow living out its last days" in early March, low cloud and drizzle on the 18th; snow on the ground on 12 and 17 March and under half of it on the 19th at the nearest stations); the share at Site 1 (0.3), its colour, the mud's tone and the plants' colours estimated; the season's start estimated (the median last day with snow at Kazalinsk today is about 1 March) | Chertok vol. III pp. 262-263; Kamanin, «Скрытый космос», 12 and 16 March 1965; NOAA ISD 35849099999 (Kazalinsk), 35756099999 (Kara-Kum); GHCN-Daily KZ000035849, KZ000035953 |
| The spring | 1 April | Vostok 1 (12 April 1961) | the ephemerals' flush, the tulips out | documented (the flush and the tulips that April); the colours estimated | as above |
| The summer | 1 June | Vostoks 2 to 6 (August 1961 to June 1963) | the sward dried to straw, the steppe reddish grey; the tulips and rhubarb below ground | documented in words (Chertok); the colours estimated | Chertok vol. II p. 357, vol. III p. 387; Mikheev; the film of 6 August 1961 |
| The autumn | 15 September | Voskhod 1 (12 October 1964) | the summer's straw greyer and paler; the wormwood past flowering, grey-green to grey with straw-coloured stems; the biyurgun reddish brown with its dried fruits; the saltworts rusty pink-brown; the teresken's hairs rufous; no snow, the ground dry | the day documented (a still, frosty, clear morning, minus 8, no snow; the stations dry after rain on 4 to 7 October); what each plant is in autumn documented in kind; the colours and the season's start estimated | Kamanin, 12 October 1964; Chertok vol. III pp. 238-239; NOAA ISD and GHCN-Daily at Kazalinsk, Kara-Kum and Aralsk; Flora of the USSR, vols. VI and XXVI |
| The winter | 1 December | Soyuz 16 at Site 1, Soyuz 4 at Site 31 | Dormant grey shrubs and flattened sward. The ground appears bare for Soyuz 16 on 2 December 1974. Thick snow covered the Soyuz 4 launch area on 14 January 1969. | December cover assumed from Dzhusaly and Aralsk. January snow documented by witnesses, its 95% coverage estimated. Winter start and vegetation estimated. | NOAA ISD 35953099999 and 35746099999, IA1 on 2 December 1974. NASA SP-4408, p. 670. |

What is not drawn of them: the hoar frost of 12 October's dawn (gone by liftoff at about +7 °C: estimated); a fresh dusting from the snow showers of 17 and
18 March (possible, not drawn); snow on the shrubs, the roads, the apron and the platform (the land's alone carries
it); the globe beyond the land, which keeps its April colours (`RegionSurface.month`) whatever the season, so that seen
from height the steppe round Site 1 in March is the land's snow and mud inside its square and April's brown beyond. No
photograph or film of either Voskhod morning that shows the steppe has been found (the crew on the apron in October;
greatcoats under an overcast in March).

### The worked ground

By April 1961 the range had been building round the pad for four years, and the two Corona frames that bracket the
flight (KH-2, 7 December 1960; KH-4, 30 May 1962: "The ground and what grows") show it: a field of pale ground from Site
2 to a kilometre east of the pad and three kilometres south of it, streaked with tracks, the railways and roads dark
or pale across it, and straight dirt tracks running out over the steppe. The frames were laid on the site's frame
again, at 2 m a pixel, from the second pass's fits (good to 10 to 30 m), and what is on both is drawn
([tyuratam-works.ts](tyuratam-works.ts); [missions/ussr/places/tyuratam/works.ts](works.ts)). What
is on the 1962 frame alone (a track north-north-west from Site 2's north, a second track west from Site 2, more of the
tracks east of the camp) is left out: as far as anything here can tell it was made after the flight.

| Kind | Drawn | How many | Dated by | Confidence | Source |
| --- | --- | --- | --- | --- | --- |
| Worn ground | the steppe's crust ground to pale dust (STEPPE.dust), three quarters of the wormwood and four fifths of the spring growth gone, in patches; from height it keeps its own tone over the globe's | 15 areas, 1,760 ha | pale on both frames by more than 0.8 of the steppe's spread | documented (where, the outline smoothed to some 20 m); estimated (that it was worked ground, how much grew on it) | the frames |
| Bare ground | yards and the ways' own beds, the palest: nothing grows | 11 areas, 280 ha (within the worn) | pale on both by more than 1.6 | documented (where); estimated (that it was graded) | the frames |
| Tracks fanning over the worn ground | a track is 3 to 9 m of dust with two wheels' ruts in it and a paler halo; they run from four places (the pad's apron, where the road from Site 2 meets the pad's line, Site 2's station, the camp south of the pad), come and go, and fade out within 220 to 520 m of each place and inside the pad's fence | 120 to a place | the frames show the streaks and which way they run | estimated (each track's line is drawn, not traced) | the frames |
| Railways | a bed of ballast, sleepers and two rails where they can be made out, on an embankment of bare earth 4 m broad each side down to its toe (painted, not raised) | 4: the main line from the station to Site 2 (7.4 km in the land), the spur to Site 51 (1.5 km), two of Site 2's yard | dark on both frames | documented (the line: today's, within 20 m of the frames'); estimated (the embankment's breadth) | OpenStreetMap ways 37547653, 172441857, 172441864, 172441871, 172441872 |
| Roads | graded earth: a pale crown 6 to 7 m broad, a windrow along each edge, two wheel tracks, a margin of dust | 3: from Site 2 south-east past IP-1 (2.8 km), to Site 51 and back (1.7 km), from the station beside the main line (6.8 km in the land) | pale on both frames (the station road faint on the 1960 one) | documented (the line); estimated (the surface: none is recorded) | OpenStreetMap ways 54569454, 172441909, 173082916 |
| Dirt tracks | a band of dust 6 to 12 m broad, its edge wandering, wheel ruts braided across it | 8: two north from west of Site 51 (to 5 km), north-east off the worked ground, dead straight east-north-east for 6 km and more (where it went is not known), along the worked ground's east edge, west from Site 2's north end, west from its south end, east along the Takyrsai's pans | pale on both frames | documented (traced by eye, good to some 50 m) | the frames |
| A graded strip | bare ground 60 m broad in an L, 430 m and 330 m long, 3.2 km west-north-west of the pad | 1 | white on both frames | documented (where); what it was is not known | the frames |

The ways are drawn per pixel from a table (`uWorks`), sharp at any distance and down to their tone once under a pixel,
so a track is a line from 12 km and a band with ruts in it underfoot. The worked areas are in the cover's maps (2 m a
texel within a kilometre, 16 m out to 8 km), which the plants read too: nothing grows on a way, little on worn ground.

**Not drawn.** Buildings: Site 2's, the camp's, IP-1's and the settlement's footprints are on both frames, and their
ground is drawn as worked; a dozen of Site 2's and IP-1's now stand on it as models ("Beyond the fences"), and no mass stands for the rest. Borrow pits and
quarries: none could be told apart on the frames from the dark patches of damp ground (the 15 m sand pit the 1970s sheet
has 1.2 km east and 1.6 km south is not dark on either frame). The strips along the fences and the cable trenches: not
seen at 2 m a pixel (the double fences 48 m apart show on the U-2 photograph of 1959, not their ploughed strips).
Firebreaks: none on either frame.

### The country round, from height

From 3 km up the site's own ground gives way to the globe, and what is seen is the region's maps (`region` in
[site-1.ts](site-1.ts); `public/globe/tyuratam.*`, baked by `pnpm globe:region`, `pnpm globe:surface` and `pnpm globe:weather`):
the Syr Darya 30 km south with its green floodplain and old channels, the railway's town on its north bank as Blue Marble
shows it, the river down past Kazalinsk to its delta, the Aral Sea 140 km west at its nearest, the Aral Karakum's sands to the
north-west, takyrs and salt pans in the hollows, and the relief. Sources and licences: docs/sources.md, "The Earth and the sky"
and "The Earth's surface from orbit".

| What | Of 1961, or of today | Source |
| --- | --- | --- |
| Where the water is | the Aral as it stood in the late 1950s (level 53.4 m, 67,500 km²) put back over today's remnant; the rest is today's map | Natural Earth, Historic Lakes; OpenStreetMap's named waters (November 2026) |
| The Syr Darya's channel | today's course, 150 m wide (estimated) where the map has no water area | OpenStreetMap's middle line |
| The land's colour | April **2004** at 500 m | Blue Marble Next Generation |
| The relief | today's (ETOPO 2022), 450 m a texel | NOAA NCEI |
| The day's cloud over it | 12 April 1961: the record's cirrus over the site and as far as the stations saw it, estimated beyond | the flight's `weather.ts`; viewer/weather.ts |

**What the region gets wrong.** The colours are 2004's: the irrigated rice of the Syr Darya's valley (expanded after 1961:
when, not found), the later cosmodrome's sites and the town of Baikonur, grown since 1961, are in them as specks at 500 m; the
Aral's dry floor is under the 1961 water and is not seen. The river's course has moved since 1961 in places; the Chardara
reservoir (1965) and the dam above Kazalinsk (1974) are outside the region or under a pixel. The Aral of 1961 has no islands and
its shore is good to a kilometre or two. Sarygamysh, a lake that filled from irrigation drainage after 1961, lies south of the
region's own maps and is drawn by the globe's (Natural Earth's today's). The railway and the roads are not drawn from height: at
450 m a texel they are under a pixel, and no line map of them is baked. The day's weather map takes its land and sea from the
globe's cube, which has today's Aral: it matters only to how cumulus would organise, and there was none that morning.

## Moving parts

Each moving piece is its own node with its origin on its pivot.

Angles round the site are from due east (+X), anticlockwise from above; the launch system stands turned
52.5° (`site.TURN`), so the piece at the rocket's own 45° is at 97.5°. Every swing is about a level axis through
the piece's own origin, square to the way from the rocket's axis out to its hinge, the piece's top going outward:
at a hinge on bearing *a* the axis is (-sin *a*, cos *a*, 0) in Blender and (-sin *a*, 0, -cos *a*) in the viewer
(`outward` in flight.ts). Slider motions (`moves`) are eased between two readings of the pad's slider, which is
the morning's clock ("The morning at the pad"); clocked motions (`clocked`) are in seconds from launch
(09:06:59.7 Moscow time, 06:06:59.7 UTC) and are eased the same way (3u² - 2u³).

| Node | Parent | Hinge (origin), metres from the axis and over the deck | Axis: its hinge's bearing | Angle | Starts | Takes | How it is played | Confidence and source |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Support_1` | `LaunchRing` | 8.3 out, 1.6 up, at 97.5° (north): Blender (-1.083, 8.229, 1.6) | 97.5° | +45° | T+0.7 s | 1.9 s | `clocked` on the part `LaunchRing` | that it falls back as the rocket rises: documented (Siddiqi pp. 273-276; Chertok vol. 2). The angle: estimated, read off the photograph of the launch ("The launch system"). The times: estimated, read off film of the later system |
| `Support_2` | `LaunchRing` | the same, at 187.5° (west): (-8.229, -1.083, 1.6) | 187.5° | +45° | T+0.7 s | 1.9 s | `clocked` | as Support_1 |
| `Support_3` | `LaunchRing` | the same, at 277.5° (south): (1.083, -8.229, 1.6) | 277.5° | +45° | T+0.7 s | 1.9 s | `clocked` | as Support_1 |
| `Support_4` | `LaunchRing` | the same, at 7.5° (east): (8.229, 1.083, 1.6) | 7.5° | +45° | T+0.7 s | 1.9 s | `clocked` | as Support_1 |
| `Guide_1..4` | `LaunchRing` | each on its foot on the turning cage, 7.66 out, 5.45 under the deck, at its support's bearing (97.5°, 187.5°, 277.5°, 7.5°) | its support's bearing | -25°: its tip goes down and back from the tail | T+0.3 s | 2.0 s | `clocked` on the part `LaunchRing` | that they go back under their own weight once the rocket has left them, in 2.5 s at most: documented for the later system. The angle: estimated |
| `TankCar_Oxygen` (and `TankCar_Oxygen_Wheel_1..8`, each about its axle) | `TankCars` | the rails under the middle of its east bogie: Blender (6.3, 13.564, 0.009) | follows the north track west (a `drive` with `bogies`: both bogies on the track's line, each wheel set on its rails, the model's where they are modelled and the land beyond, each bogie's frame swung over its sets: `runs`) | 196 m | 08:08 | to 08:15 | `moves`: slider 0.118 to 0.136 | that the cars left, and when: documented. How far, how fast, and that this one stood here: estimated |
| `TankCar_Kerosene` (and its eight wheels) | `TankCars` | the same: (4.8, -12.375, 0.009) | follows the south track west, onto the centre track and out through the fence | 525 m | 08:08 | to 08:15 | `moves`: slider 0.118 to 0.136 | as the oxygen filler |
| `UpperCableMast` | (top level) | its hinge line on the ring: 8.75 out, 0.7 up, at 7.5° (east): (8.675, 1.142, 0.7) | 7.5° | +40° | 09:06:00 (T-59.7 s) | 10 s | `moves`: slider 0.82 to 0.874 | the minute: documented (the transcript). That it went the whole way then: read off the two photographs. The angle and the ten seconds: estimated |
| `ServiceTruss_North` | `ServiceTrusses` | its hinge line on the ring: 8.6 out, 0.9 up, at 97.5° | 97.5° | +98° | 08:40 | to about 08:44 | `moves`: slider 0.505 to 0.703 | that they were lowered and when it began: documented. The angle, the order and how long: estimated |
| `ServiceTruss_South` | `ServiceTrusses` | the same, at 277.5° | 277.5° | +98° | a little after the north one | to 08:45 | `moves`: slider 0.559 to 0.775 | as the north one |
| `Erector_Boom` | `Erector` | its trunnion on the wagon's nose, 11.3 m west of the axis, 3.0 up, its axis across the track | 180° (it goes down to the west) | +20°, then +84° (104° in all) | 08:35; then 08:37 | 2 min; then to 08:42 | `moves`: slider 0.19 to 0.37, then to 0.595 | the two minutes and that it "leaned over little by little and laid itself down": documented. The angles and how long the second took: estimated |
| `Erector` (and `Erector_Wheel_1..6`, each about its axle) | (top level) | | slides west (-X) on the model's rails (`runs`: DeckRails, Tracks), its wheels rolling and each axle on its rails | 30 m, then on to 120 m | 08:37; then 08:42 | to 08:42; to 08:45 | `moves`: slider 0.37 to 0.595, then to 0.775 | that it rode away along the rails and was drawn off by a locomotive: documented. How far and how fast: estimated |
| `Erector_Lift` | `Erector_Boom` | the car's floor, at the stair's landing (on the wagon's south side) | a lift: stops 19.60 and 23.12 m up the boom, each 0.2493 of its height nearer the rocket | | by hand | 0.3 m/s | an `action` of the part, not the slider | the stops' places estimated |
| `Bus_In` (wheels `Bus_In_Wheel_1..2`, `Bus_In_SteerWheel_1..2`) | `Bus` | the ground under the middle of its rear axle, where the model first has it on the road: Blender (-230.0, -23.35, -0.12) | a `drive`: in along the road and onto the apron, 179 m, to (-51.39, -15.2) facing east | | 06:49 | to 06:50 | `clocked` on the part `Bus` | that it came by the concrete road and stopped there at about 06:50: documented (the film; Kamanin's diary). Its line on the road and the minute it takes: estimated |
| `Bus_Back` (wheels `Bus_Back_Wheel_n`, `Bus_Back_SteerWheel_n`) | `Bus_In` | the same axle | a `drive`, backing: west and round into the road round the pit, 43 m, to (-84, -42) facing north | | 08:37 | 45 s | `clocked` | estimated: that the bus took the cosmonauts off at thirty minutes' readiness (the roster has them leave then for the measuring point), and how it turned |
| `Bus_Away` (wheels `Bus_Away_Wheel_n`, `Bus_Away_SteerWheel_n`) | `Bus_Back` | the same axle | a `drive`: north to the road, west along it and out through the fences, 440 m, to (-512, -25), 28 m outside the outer fence, where the model leaves it | | 08:37:50 | to 08:40 | `clocked` | estimated |
| `Saloon_Car` (tools/blender/vehicles.py's nodes under it) | `Saloon` | the ground under its rear axle: (-47.59, -21.31, -0.12), heading 315° | a `drive`: round to its right and out by the road, to (-540, -25) | | 08:05 | to 08:07 | `clocked` on the part `Saloon` | estimated throughout (the car is seen at 06:50 only) |
| `Truck_Lorry` (wheels `Truck_Lorry_Wheel_n`, `Truck_Lorry_SteerWheel_n`) | `Truck` | the same: (-43.75, -5.4, -0.12), heading 180° | a `drive`: west between the tracks, over them where they are painted on the land, and out by the road, to (-528, -25) | | 08:05:20 | to 08:08 | `clocked` on the part `Truck` | estimated throughout |
| StateCommission, Escort, SendOff, BusDoorParty, StairParty | each group’s walking rig | the people where they stand | walk across the apron or along the road | | about 06:58 to 07:08 | individual, staggered starts | `going` | film sequence; paths and minutes estimated |
| `PadCrew_People`, `TrussCrew_People`, `HatchCrew_People`, `Erector_Crew` | each under its part | the middle of the group | out of sight below the deck | | 08:05; 08:37; 08:28; 08:37 | 0.1 s | `clocked` | crew readinesses from the roster |

**What the simulator can rely on.** At launch (T+0) the four supports stand closed with the rocket's weight on
their heads, the four guides stand at its tail, the cable mast is back, the service trusses are down and the
erector and the fillers are gone; the deck and the apron are empty: every group of people has left (the last at
08:37) and the bus, the car and the truck have driven out through the fences, where the model leaves them standing on
the road just outside the west gate, 510 to 540 m west. From T+0.3 s to T+2.3 s each `Guide_n` turns 25° down about its foot, and from
T+0.7 s to T+2.6 s each `Support_n` turns 45° out about its hinge, both eased; nothing else on the pad moves
after launch. They are played wherever the flight's clock runs (the launch site, the flight), at every level of
detail, and they are solid as posed (the walker's `Solids` ask the meshes where they are). In the gallery, which
has no clock, they stand closed. A vehicle that rises from T+0 at between 3 and 6 m/s² passes them without
touching (the pose check); one that sits on the pad past T+0.7 s is let go of all the same.

**The pose check.** The pad and the flight's vehicle were put together in Blender (the two GLBs as published,
the vehicle hung at 23.78 m and turned 52.5°), what was taken away before launch posed as it was left, and every
moving piece (the four supports, the four guides, the cable mast) taken through its motion in steps of a tenth of a second from T-1 s to T+3.1 s, with a triangle
against triangle test (a BVH of each) of every moving piece against the vehicle, against every other mesh of
the pad (the ring, the platform and the edge of its opening, the lowered trusses, the deck's rails and masts)
and against each other moving piece; with the vehicle standing throughout, and with it rising from T+0 at 3,
4.2 and 6 m/s² (its thrust and mass give 4.2). Nothing crosses anything, but each hinge pin in its own lug and
the mast's feet in their pedestals, which cross as built. The vehicle rising alone crosses nothing that does not
move (the ring, the opening). It was run first with the supports falling from T+0.1 s over 2.5 s and the guides
standing, and held; then with the film's times (from T+0.7 s over 1.9 s), which it holds only with the load
ring's sectors cut back from 44° to 35° either side of each support: with sectors that all but closed the ring
the strap-ons' noses struck them from T+0.4 s, before the trusses had begun to move. With the supports left
closed the strap-ons strike their heads at once: the motion is not decoration. The
script is not in the repository (it needs both GLBs and Blender); the model's own clearance check
(`check_clearance`) is of parallel faces as built, a different thing.

The pad's slider is the morning from 06:49, the bus on the road, to four seconds after liftoff. Its first
tenth is the pilot's arrival (to 07:10, when the transcript begins with him in his seat); the hardware's
motions keep the places they had on the old slider, which began at 07:10, each at 0.1 + 0.9 of its old reading.
The people and the road vehicles are not on the slider but on the clock (`clocked`, in seconds from launch),
which the slider reads: so they cannot be worked by hand as the hardware can. At 08:15 the transcript has
"they are lowering the service platforms; all the work on the trusses is finished": what was lowered is not
known, the model's platforms are rigid on their trusses, and nothing moves for it.

## The morning at the pad

Moscow time. From 07:10, from the record of the exchanges between Gagarin (Кедр) and the pad (Заря-1) that
was sent to the Central Committee on 25 April 1961 (*Izvestiya TsK KPSS*, 1991 No. 5), with
Ivanovsky's account where it is his. Before it, from the film, the memoirs and Kamanin's diary. **The range's
clock ran two hours ahead of Moscow's**, and the memoirs keep it: Kamanin's "bus at 8:50" is 06:50 Moscow
(Mikheev: "it was nine in the morning, seven by Moscow time"). The Sun rose at about 04:05 Moscow time: the
whole of this is in daylight, the Sun 27° up when the bus came.

| Time | What | Who says |
| --- | --- | --- |
| about 06:50 | The bus comes up the concrete road and stops west of the rocket, facing it. The cameramen jump down first; a doctor in a white coat hands the pilot down. He reports to the chairman of the State Commission, which stands "in a tight group" ten metres off | Kamanin's diary (8:50 by the range's clock); Golovanov p. 645; the film |
| about 06:58 (not timed) | Korolev, Moskalenko and Kamanin walk him along the erector's wagon to the stair | Mikheev; Chertok vol. 3 p. 71; the film; a colour photograph |
| about 07:01 (not timed) | Fifteen steps up, he turns on the landing and waves; a dozen people at the stair's foot wave back. The lift takes him up with Ivanovsky | Ivanovsky; the film; a photograph |
| 07:10 | The first call from the seat | the transcript begins |
| 07:44 | "Now they will close hatch No. 1" | Gagarin |
| 07:58 | One contact did not show closed: the hatch is taken off and put back | Korolev |
| 08:05 | One hour's readiness | Kamanin |
| 08:08 | "The railway cars are leaving now" (the fillers beside the rocket are drawn off west: "What served the rocket") | Kamanin |
| 08:13 | The hatch's cover is being screwed down | Gagarin |
| 08:15 | "They are lowering the service platforms. All the work on the trusses is finished"; Gagarin feels the rocket sway | Korolev |
| 08:25 | The hatch's seal is checked and holds | Korolev |
| after it | The hatch's crew take the lift down, "a minute" | Ivanovsky |
| 08:35 | "Now they will draw the erector off" | Kamanin |
| 08:37 | "The erector's boom has come away normally" | Kamanin |
| | "From the rocket, along the rails, slowly rides away the tall metal truss with the platforms and the lift ... leaning over little by little, lays itself down on a special wagon, and a motor locomotive draws it off the launch pad" | Ivanovsky |
| 08:40 | The talking point moves to the bunker; "now we are drawing the trusses off" | Korolev |
| 08:45, 08:55, 08:56 | Fifteen, ten and five minutes' readiness | Kamanin |
| 09:02 | One minute's readiness | Korolev |
| 09:03 | "Key to start. The purge is on" | Korolev |
| 09:04, 09:05 | Key to drain; the drain valves have closed | Korolev |
| 09:06 | "The pressurisation is going, the cable mast is away" (the mast swings back the whole way: the photographs) | Korolev |
| 09:07 | Ignition; preliminary, intermediate, main; liftoff (09:06:59.7 by the launch log) | Korolev |

In his report the next day Gagarin said of it: "Before that I could hear the trusses being drawn
apart. There are soft blows through the rocket's structure. The rocket seemed to sway a little."

## Getting about on foot

Walked in the running page with the real W key, by `pnpm test:walk` (tools/walk-test.mjs), which keeps it so: eight
ways, every leg arriving with the feet where the floor or the ground is said to be.

| Way | How it goes | What was found |
| --- | --- | --- |
| The erector, to the hatch | from the deck south of the centre track up the fifteen steps of the stair (0.2 m risers) to the landing at the lift's door, 3.0 m up; into the car between its open doors; the lift to the upper platform, 26.12 m, in 83 s; out to the south onto the walk, across the boom's face and along the platform to the fairing's opening | nothing to mend (walked again with the stair on the south side) |
| Round the deck, at 08:20 | from where the pilot stands at the deck's west edge, round the south side inside the fence, between the opening and the east fence, back along the north side over its track, and over the abutment | nothing to mend. Before 08:08 the fillers stand on the north and south tracks: there is 2.1 m between the oxygen filler and the opening and 0.9 m between the kerosene filler and it, and 0.9 and 2.1 m between each and the fence |
| Down the road into the pit | off the road round the pit's point, 170 m down the middle of the floor (1 in 5.6) to the sump's roof; across it to its face; down the ladder on the face (10 ft) to the pit base; along the pit base to the foot of the launching structure; down the ladder into the north trench (15 ft), along it and up again | **the sump's ladder led nowhere**: it stood on the shelf beyond the south trench, from which the only way to the pit base was a 15 ft drop into the trench and its ladder out. It now comes down at the pit base's south edge. The road's grade changed with the land (it was 1 in 4.8) |
| The cut in the north rim | from the steppe 8 m under the deck's level into the cut's head, down it and out of its mouth onto the pit's upper terrace, and back | **the head could not be climbed**: it was the pit's own 1 in 1 slope on three sides, which goes down on foot and not up. Its head is now a step under the land for its first 11 m, from where its floor goes down 1 in 3, and its sides there are 1 in 2 (platform.py: `CUT_RAMP`, `CUT_GRADE`, `CUT_EASY`; estimated). The land is stood on for 3 m inside the rim, which at the cut's narrow head is all of it: a floor further under it than a step was a wall |
| To the bunker and the buildings | west along the apron between the spurs, down the road's ramp (1 in 14) to the steppe, to the storage bunker's middle gate, the command bunker's door, the check-out shop's gate, the support building's door, the work shop's door, up to the pump house's door on its plot, and up the fall to the propellant shed's open side | nothing to mend. The propellant shed's earth bank at its east end can be walked up, and ends at the shed's wall |
| The pilot's own way, at 06:55 | from the bus's door east past the State Commission's knot, over the tracks onto the abutment and the deck, to the foot of the fifteen steps | nothing to mend: it goes round the Commission's knot, between it and the south track |
| South of the embankment | south-west off the apron to the gable-roofed building's north wall, round its west end, between it and the store clear of the store's extensions, to the door in the store's east end, to the pump hut's door with the inner fence behind it | nothing to mend: the ground is level there |
| Outside the south fence | along the vehicle shed's doors, round its west end, along the building with a mast and round its east end past the mast's stays, down the line of tents, through the gap in the yard's fence and in | nothing to mend. It starts outside the fences: the south side has no gate, and the way round by the west gate is not walked |

Not walked by the test, and what is known of each: the service trusses' ladders and half rings (built with
ladders of ours: "What the model gets wrong"); the ladders up the two masts 110 ft tall and the floodlight tower;
the supports' head platforms, which nothing leads to; the guard towers; the cable conduit, which is a closed
box; the pit's sides, which can be gone down and, below the rim, up, but not crossed at the rim itself but by the
road and the cut ("What the model gets wrong"). No door of the place
opens: what was behind each is not recorded.

## What stood when

| Thing | From | Until | Confidence | Source |
| --- | --- | --- | --- | --- |
| Platform, pit, launch system | 1957 | today | documented | the U-2 photograph of 5 August 1957; the site was in use until 2019 |
| The centre track and the four spurs onto the platform | 1957 | today | documented (five spurs in 1957: HTA/JR-4/58); their lines today's | OpenStreetMap |
| Rails on the platform: centre track, north and south tracks, short spur, gantry tracks | 1957 | not known (the platform has been rebuilt) | documented for 1957 and 1959; the centre track's flush rails in a photograph of 12 April 1961 | HTA/JR-4/58; PIC/JR-2/61 Figure 1 |
| The north track's last 10 ft | between August 1957 and 1959 | not known | documented | PIC/JR-2/61. Built as in 1959 for every date |
| The north-east mast 110 ft tall | 1957 | not known | documented for 1957 and 1959, and in the photographs of the launch of 12 April 1961 | HTA/JR-4/58; PIC/JR-2/60; PIC/JR-2/61 |
| The south-west mast 110 ft tall | 1957 | between July 1959 and 12 April 1961 (`until="1959-07"`: the last date it is known standing) | documented | HTA/JR-4/58; PIC/JR-2/60; absent from three photographs of 12 April 1961 taken from the south ("The platform") |
| The deck's edge railing, two cabinets, a loudspeaker | not known (not on the CIA's plans from the photographs of 1957 and 1959) | not known | documented for 12 April 1961 (`since="1961-04-12"`: for an earlier date they are left out) | a photograph of the day |
| The stair and lift on the erector's south side; the lift's car, booth and gate | not known | not known | documented for 12 April 1961 | the film of the morning; two photographs |
| Small building on the platform | between August 1957 and 1959 | not known | documented for 1959 (not reported in 1957); assumed for 1961 | PIC/JR-2/61 |
| Flame deflector, pit base, trenches, sump | 1957 | not known | documented for 1957 and 1959 (the deflector itself never seen); assumed for 1961 | HTA/JR-4/58; PIC/JR-2/60; PIC/JR-2/61 |
| Road down into the pit | 1957 | not known | documented for 1957; assumed for 1961 | HTA/JR-4/58 |
| The cut in the pit's north rim | by 1959 | filled by today | documented for 1959; assumed for 1961 | PIC/JR-2/60 Figure 5. Built for every date: whether it was there in 1957 was not checked against the 1958 drawing |
| Service trusses 8T119 (the first pair) | 1957 | not known | documented (that they were there from the first launch: the film of 15 May 1957); when the pair with lift columns replaced them is not in anything read | TsKBTM, as quoted by militaryrussia.ru |
| Upper cable mast | 1957 | not known | documented (1957: KBOM's drawing; 1959 to 1960: PIC/JR-2/61; 1961: the transcript) | |
| Railway fillers beside the rocket (oxygen 8G117, kerosene 8G119) | with each rocket, for its fuelling | drawn off before each launch: 08:08 on 12 April 1961 | documented | the transcript; Cheremnykh; Mikheev. In `stood` they are of the day itself |
| Erector 8U213, at the rocket with its boom up | with each rocket | drawn off before each launch: 08:35 on 12 April 1961 | documented | Ivanovsky; the transcript. The 8U213 was accepted into service in 1960; an R-7 was stood up by an erector from its first launch in 1957 |
| Command bunker | 1957 | today | documented | HTA/JR-4/58 (August 1957); Chertok vol. 2 pp. 326-330; OpenStreetMap |
| Its north-west corner vent | 1957 | before 1959 | documented | PIC/JR-2/60: "removed". Not built for any date yet |
| The smoking place by its entrance | June 1957 | not known | estimated | Chertok vol. 2 p. 360; assumed for 1961 |
| Storage bunker of three bays | 1957 | today | documented | HTA/JR-4/58; PIC/JR-2/60; OpenStreetMap |
| Propellant shed, pump house, work shop | 1957 | not known | documented for 1957 and 1959; assumed for 1961 | HTA/JR-4/58; PIC/JR-2/60; the shed again in PIC/JR-2/61 (March 1961), from the same photographs. None is on today's map where the drawing has it |
| Cascade (gas receivers) | between August 1957 and 1959 | not known | documented for 1959; assumed for 1961 | PIC/JR-2/60 ("the physical plant ... has been enlarged to include a probable cascade facility"); no longer "probable" in PIC/JR-2/61 |
| Walls and a flat roof over the gas receivers, floodlights on the roof | between July 1959 and 12 April 1961 (`since="1961-04-12"`: for an earlier date the vessels stand in the open) | not known | documented for 12 April 1961 (that the low terracotta building stood there); estimated (that it is the receivers' enclosure) | the film of the morning; a colour photograph |
| The cosmonauts' bus, a saloon car, a box-bodied truck on the apron | 12 April 1961, from about 06:50 | the car and the truck 08:05, the bus 08:37 (estimated) | documented that they stood there at 06:50 | the film. In `stood` they are of the day itself. The same bus brought every Vostok's pilot: a later flight builds it for its own morning |
| The bus on 6 August 1961 | about 06:50 (the plan's 06:45 to 07:00 for the drive and the farewell) | 08:30, thirty minutes' readiness, with Nikolayev (RussianSpaceWeb; that it drove then is estimated) | documented (the film «Снова к звёздам», 21:04 to 21:45); its place April's, taken (not measured off the film) | road_vehicles.py builds it for each launch morning (`bus_days`); the car and the truck are April's alone (a dark car stood beyond the crowd in August, where is not known) |
| The railway fillers on 6 August 1961 | with the rocket | not recorded for this flight (Vostok 1's interval before liftoff is taken: estimated) | documented that a filler stood on the south track at the farewell | RussianSpaceWeb's photographs of Smirnov and Titov, and of Korolev; tank_cars.py `DAYS` |
| The people: the State Commission, the send-off, the launch crews | 12 April 1961 | each at its own time ("The morning's people and vehicles") | documented | the film; the roster. Of the day itself |
| The people of 6 August 1961: some hundred at the bus, forty with him to the stair, in summer dress | 6 August 1961, from before the bus came (06:50) | not recorded: from 07:05 here, walking off west (estimated) | documented (the film; Titov, 1973), the counts estimated | august.py ("The people of 6 August 1961") |
| Smirnov (now chairman) in a white jacket and straw hat; Korolev, Barmin; Nikolayev suited | 6 August 1961 | not recorded (from 07:06 here, west: estimated); Nikolayev back into the bus at about 06:53 (estimated) | documented (a photograph; Chertok; Titov, 1973) | august.py (`Commission`, `Backup`) |
| The bus on 11 August 1962 (Vostok 3) | 09:30 Moscow time (11:30 by the range's clock), with Nikolayev and Bykovskiy suited | not recorded (estimated: at thirty minutes' readiness, as on 6 August 1961) | documented that it came («специальный автобус», Kamanin, 12 August 1962; the film «Звёздные братья»); assumed that it was the same LAZ-695B (Kamanin had the cosmonauts carried that summer in the «Львов», a LAZ: 3 August 1962), and its place April's | road_vehicles.py `bus_days` |
| The bus on 12 August 1962 (Vostok 4) | not recorded (Kamanin: the morning "differed little" from the day before) | not recorded | documented that a bus brought him (the film «Звёздные братья», as read for docs/sources.md); its type and place as the 11th's, assumed | road_vehicles.py `bus_days` |
| The railway fillers on 11 and 12 August 1962 | with each rocket, for its fuelling | not recorded for either morning | not built: no photograph or account of either morning has them, and when they left is not recorded | tank_cars.py `DAYS` (left as it was) |
| The bus on 14 June 1963 (Vostok 5) | 09:45 Moscow time, "2 hours 15 minutes before the launch" set for 14:00 by the range's clock (converted) | not recorded (Vostok 5's pad.ts: 11:30, estimated) | documented that it came; its place April 1961's, taken | Kamanin, 14 June 1963: «За 2 часа 15 минут до старта автобус с космонавтами прибыл к ракете»; road_vehicles.py `bus_days` |
| The bus on 16 June 1963 (Vostok 6) | 10:15 Moscow time («Ровно в 12 часов 15 минут» by the range's clock: converted) | not recorded | documented that it came; its place April 1961's, taken | Kamanin, 16 June 1963; road_vehicles.py `bus_days` |
| The railway fillers on 14 and 16 June 1963 | not recorded | not recorded | **not found** | nothing read has a filler beside the rocket on either day: not built (tank_cars.py `DAYS` is unchanged) |
| The cable mast on 14 June 1963 | as every day | swung back only as the preliminary stage lit, seconds before liftoff: the ground-to-board command had not passed | documented (secondary) | Golovanov, «Королёв: факты и мифы»: «кабель-мачта не откинулась … едва включилась предварительная ступень и ракета задрожала … штеккер выскочил и кабель-мачта откинулась». A flight's data, not the model's: Vostok 5's pad.ts times the swing |
| The people of 14 and 16 June 1963: the State Commission at the pad, the farewells, the back-ups suited (Volynov; Solovyeva) | each morning | not recorded | documented that they were there (Kamanin) | **not built**: the figures have no summer dress |
| The bus on 12 October 1964 (Voskhod 1) | 08:15 Moscow time (10:15 by the range's clock: converted), with Komarov, Feoktistov and Yegorov in wool suits | not recorded (Voskhod 1's pad.ts: 10:00, estimated) | documented that it came; assumed that it was the same LAZ-695B; its place April 1961's, taken | Kamanin, 12 October 1964; road_vehicles.py `bus_days` |
| The railway fillers on 12 October 1964 | not recorded | not recorded | **not found** | nothing read has a filler beside the rocket that morning: not built (tank_cars.py `DAYS` is unchanged) |
| The service trusses, the erector and its lift, the cable mast, for the 11A57 (Voskhod 1, 12 October 1964) | not known | not known | **not found** | the 11A57 stood 44.16 m, 5.8 m taller than the 8K72K, its hatch and its third stage's connections as much higher. What was raised or added at Site 1 to serve it (the trusses' upper platforms, the lift's height, the cable mast's) is in nothing read. **The CIA asked the same question and could not answer it**: CIA/PIR 61029 (September 1965) made isodensity traces of the "service tower at Pad A-1 ... to determine if the tower had been modified in 1964", and "the results ... were inconclusive ... due to the variations in photography and sun angles plus the complexity inherent in the design of the tower". Built for 12 October 1964 as for the Vostoks: the lift stops short of the ship's hatch, which the model says ("What the model gets wrong or leaves out") |
| The people of 12 October 1964: the State Commission 200 m from the rocket at 08:00 by the range's clock, the crew's report, Korolev | that morning | not recorded | documented that they were there (Kamanin) | **not built**: the figures cannot be dressed as they were (no grey wool suits, no winter coats) |
| What else had changed round the pad between June 1963 and October 1964 | | | **not looked for** beyond the above | Voskhod 1's surroundings are the site's model of August 1961 (`1961-08.glb`), as the Vostoks' |
| The bus on 18 March 1965 (Voskhod 2) | | | **not found**: the crew's report has them suited by 07:00 and aboard by about 07:30, and says nothing of how they came | not built (road_vehicles.py `bus_days` ends on 12 October 1964) |
| The night's snow of 17 to 18 March 1965 | the night before | | documented: «Снег лежит на вершине корабля, на фермах обслуживания» (Borisenko, p. 77) | **not built**: the site has no snow |
| The launch system after the fire of 1 June 1962 | repaired within about a month: Vostok 3's rocket was brought out to it at 21:00 on 9 August 1962 (Kamanin, 10 August) | | documented that it was damaged and repaired; **what was replaced is not recorded** | Kamanin, 22 June 1962: «В результате пожара сильно пострадала стартовая установка, и ее восстановление займет около месяца» (issue #15); Siddiqi, *Challenge to Apollo*, p. 355: a Zenit-2's rocket "landed 300 meters from the launch site, while one of the strap-ons remained at the pad, seriously damaging the structure as a result of a fire". Looked for again in the CIA's reports of 1963 ("Site 1 in 1962, looked for again", below): they say only that the pad "appears to have undergone very little change". Built for 1962 and 1963 as it stood in 1961 |
| The gas receivers (the CIA's "probable cascade building") gone, and "a newly identified bunkered building ... just southwest of its former position" | between a photograph whose date is blacked out and the KEYHOLE photographs of late 1963 | not known | documented that it had changed by December 1963; **when, and so whether before Vostok 3 or after Vostok 6, is not recorded**, nor the new building's size | NPIC/R-315/63 (December 1963), p. 2. **Not built, and nothing taken away**: the receivers and their house stand for every date, as in 1961 (buildings.py `cascade`). Whether this was the repair of June 1962 is a guess no source makes |
| A new room beside the bunker, where the State Commission met | by 11 August 1962 | not known | documented that it stood; where and how big, not | Kamanin, 12 August 1962: «в новом помещении по соседству с бункером». Not in the CIA's reports of 1963 and 1964, which describe the bunker as in 1959. **Not built** |
| Korolev's post under a small concrete canopy, 10 m from the rocket | by 11 August 1962 (whether it stood in 1961 is not said) | not known | documented | Kamanin, 12 August 1962 (issue #15). Nothing 10 m from the rocket is in any CIA report or can be made out on the KH-7 photographs of 1963 and 1964, on which the platform is in shadow. **Not built** |
| Support building | between August 1957 and 1959 | today | documented | PIC/JR-2/60 ("has been added"); OpenStreetMap |
| Check-out shop, security building | 1957 | today | documented | HTA/JR-4/58; OpenStreetMap |
| South of the embankment: two gable-roofed buildings, a pump hut, two pairs of tanks; outside the south fence: a vehicle shed, a building with a mast (items 1 to 7) | 1957 | not known | documented for 1957 and 1959; assumed for 1961 | NPIC/B-24/61 |
| Six tents; a solid-fenced yard (items 11, 12) | between August 1957 and July 1959 | not known (the tents "not permanent") | documented for July 1959; assumed for 1961, the tents least surely | NPIC/B-24/61 |
| Site 51: its pad, a building 50 ft square, its spur | by 9 April 1961 (new on the photographs of 1961) | 3 August 1961, burnt out when an R-9 fell back on it (`until="1961-08-02"`); rebuilt later | documented | PIC/JR-8/61 pp. 13-14; the first R-9's launch; Chertok, vol. 3, pp. 131 and 187 ("the last launch from Site No. 51"). How it looked after the fire is not recorded: nothing is built there from August 1961 |
| Assembly and test building of Site 2 | 11 May 1957 | today (extended at its south-south-west end after 1964) | documented | PIC/JR-2/60 p. 16; OpenStreetMap; KH-7 mission 4011, 24 September 1964, which has the hall alone |
| The yard's workshop (160 by 55 ft), store (125 by 35 ft), tall building and shop | between August 1957 and July 1959 (`since="1959-07"`: the two measured ones are "added" in NPIC/R-1440/63, its dates blacked out) | today | documented for July 1959 and September 1964; assumed for 1961 to 1963 | PIC/JR-2/60 Figure 8; KH-7 mission 4011, 24 September 1964; OpenStreetMap ("Beyond the fences") |
| The long building north of the assembly building | between 1963 and September 1964 (`since="1964-09"`) | today | documented | KH-7 mission 4011, 24 September 1964; not on NPIC/R-1440/63 Figure 6 |
| IP-1: the headquarters building, items 13, 14 and 15, the instrumentation, generator and domed buildings | by July 1959 (the centre "expanded to four times its original area" between August 1957 and then) | the headquarters building and item 14 today; the rest not known | documented for July 1959; assumed for 1961 to 1963; those the photograph has, documented for September 1964 | PIC/JR-2/60 Figure 27 and p. 40; KH-7 mission 4011, 24 September 1964 |
| The tracking station's two instrumentation buildings | by September 1963 (`since="1963-09"`) | today | documented | NPIC/R-227/63 (September 1963): "two new identical structures", "probably added sometime between" two dates that are blacked out; M/EB 524/64 |
| Its radome, the base for a second, its support building and its lattice tower | by 24 September 1964 (`since="1964-09"`: the support building was "under construction" and the tower's footings were in on an earlier, undated photograph) | not known | documented | M/EB 524/64; their shadows on KH-7 mission 4011, 24 September 1964 |
| Observation positions a to i | 1957 | not known | documented for 1957 and 1959; assumed for 1961 | HTA/JR-4/58; "remain unchanged" in PIC/JR-2/60 |
| Spoil heap | 1957 | today | documented | HTA/JR-4/58; today's imagery; SRTM |
| Cable conduit to the bunker | between August 1957 and 1959 | today (its line) | documented | PIC/JR-2/60 |
| Old cable tray | 1957 | not known | documented for 1957 and 1959; assumed for 1961 | HTA/JR-4/58; PIC/JR-2/60 |
| Floodlight tower 400 ft west | 1957 | not known | documented for 1957 and 1959; assumed for 1961 | HTA/JR-4/58; Figure 5; PIC/JR-2/61 |
| Double fence, light poles, guard towers | 1957 | not known (gone today; the line remains) | documented for 1957 and 1959; assumed for 1961 | HTA/JR-4/58; Figure 5 |
| The double fence taken 1,300 ft north round Site 51; two new buildings by the check-out shop | by August 1961 (`since="1961-08"`: whether by April turns on which KEYHOLE mission PIC/JR-8/61 used, and its date is redacted: nothing in the report says) | not known | documented for August 1961 | PIC/JR-8/61 pp. 12-14 and its Figure 3 ("The place round the pad"). Built for August 1961 and after; April 1961 keeps the old fence. Inside it Site 51 is not built: it had burnt out three days before |
| Roads | 1957 | today | documented | HTA/JR-4/58; Figure 5; OpenStreetMap |

"Assumed for 1961" is the honest state of it: the photographs the CIA's three reports rest on are
the last taken before the flight (the U-2's overflights ended in May 1960), and nothing read shows
these things in 1961 or says they had gone. In the scripts each
is `stood(..., since="1957")` with no end; a later flight that finds one gone gives it an `until`.

The site's builders ask `sitelib.stood` of each of these, so a state of the place without a
rocket can leave the erector out by its date.

### Site 1 in 1962, and the cable masts, looked for again

What issue #21 left open at the pad itself was looked for in November 2026 in two kinds of source not read before, and
is still open. This is what was read, so that it is not read again, and what would settle each.

| Looked for | Read | Found | Would settle it |
| --- | --- | --- | --- |
| Which side of the ring the cable masts stood on, and how the tall one shared it with the erector's boom | The CIA's later reports of the pad: NPIC/R-1440/63 (pp. 5 to 9, Figures 3 to 5), R-227/63, R-315/63, CIA/PIR 61029 (September 1965, eleven pages of isodensity traces of the "service tower"), NPIC/R-920/64 (KH-4A mission 1012-1, October 1964). Two KH-7 photographs of the pad, 7 September 1963 (mission 4002, frame DZB00400200008H014001) and 24 September 1964 (mission 4011, frame DZB00401100008H009001), from Wikimedia Commons, laid on the site's frame and enlarged | **Nothing.** R-1440/63 repeats 1961's reanalysis; R-227/63: "shadow and poor image quality have precluded determination of additional details"; R-315/63: "additional details of the launch tower at pad A1 cannot be determined because of shadow"; the 1965 traces "inconclusive". On both photographs the platform is a bright slab with the pit's shadow across it at some 0.65 m a pixel: no mast, and no shadow that can be told from the trusses', is made out. No rocket stood on the pad on either day | (1) The USGS's own scans of those two frames, of which the Commons copies are reductions (2.77 and 2.31 GB against 208 and 201 MB), or of a KH-7 frame with a rocket standing (missions 4002 to 4038, 1963 to 1967; EarthExplorer, "Declass 2", needs a login). (2) KBOM's drawing of the launch system with the masts named, of which Afanasyev and Lavrenov reproduce one small view. (3) A photograph of a Vostok on the pad taken from the north or the east |
| The new room beside the command bunker (Kamanin, 12 August 1962) | the same reports' descriptions of the control bunker; the two photographs | the bunker is described in 1963 in the words of 1960 (145 by 110 ft, the corner vents, the conduit). Nothing new beside it is reported, and at 0.65 m a pixel a room of a few metres beside a mound cannot be told from the mound's own works | a ground photograph of the bunker's entrance of 1962 to 1965; Chertok's and Kamanin's texts were searched for it before (issue #15) |
| Korolev's canopied post 10 m from the rocket | the same | nothing: 10 m from the axis is on the platform itself, in its shadow on both photographs | a film of a launch of 1962 to 1965 that shows the deck's west or south side (the reels read for the flights do not) |
| What the repair after 1 June 1962 changed | the same; R-315/63's list of changes | "Launch pad A1 ... appears to have undergone very little change"; the one change it names beside the pad is the gas receivers' building gone and a "bunkered building" south-west of where it stood ("What stood when"), undated and unmeasured | the State Commission's or Barmin's report on the fire of 1 June 1962 (RGANTD; not published that we found); or the two photographs' full scans, on which a building of 55 by 40 ft and its absence would show |


## What the model gets wrong or leaves out

- **6 August 1961** (Vostok 2's morning, `site1/model/1961-08.py`, `flights/vostok-2/model/pad.py`): the crowd is 104
  of the hundred or more the film has, their counts and each man's place, dress and stance estimated within what the
  film shows; when they left and by which way are not recorded (from 07:05, west along the road: ours). Nobody stands
  inside the bus (the officer, the doctor). Nikolayev is drawn as the ground party's figures are, not as the crew figure is,
  and walks in and out of the bus through its shut door. Smirnov's armband is the print's grey. The cine camera on its tripod at the stair's foot, the cameraman on the erector and the dark car beyond the
  crowd are not built. The fence's extension north and the two new buildings by the check-out shop (PIC/JR-8/61) are
  built from a drawing good to twenty metres and today's map ("The place round the pad"); the ground worn inside the fence
  is still painted inside the old line, and the extension has no lights or towers. Site 51's burnt pad is left out, its
  look not recorded: the fence round it encloses nothing there. The bus stands
  in April's place (the film agrees to some ten metres, "The people of 6 August 1961"); the fillers' and the erector's
  times are Vostok 1's intervals before liftoff.
- **The people of 6 August walk as the gait has a man walk on flat ground**: they turn to their way over their first
  metre and from it over their last, their feet the stride's and not planted through the turn (a few centimetres of
  slide); they are lifted or let down as the land rises or falls from where they stood, but a rail they cross is not
  stepped over. Nobody walks through another: each sets off when his way is clear (viewer/onfoot/crowd.ts `plan`, at
  least 0.58 m between any two men's middles from 06:45 to 07:13 at every level of detail, measured), but that is
  bought by waiting, not by stepping aside, and the groups' times are set so that their streams do not meet on the road
  (estimated, as all their times are). The walker walks through them (a skinned figure is not solid to him: it would be
  solid where it was built). Their arms swing from however they were built.

- **11 and 12 August 1962** (Vostoks 3 and 4, `flights/vostok-3/model/pad.py`, `flights/vostok-4/model/pad.py`): the
  launching structure is built as it stood in 1961, although it burnt on 1 June 1962 and was repaired: what the repair
  changed is not in anything read. Not built: Korolev's post under its small concrete canopy 10 m from the rocket and the
  new room beside the bunker (both documented that morning, neither placed nor measured). The railway fillers are unrecorded on either morning. Seventeen people at the bus represent the four who greeted Nikolayev and the more than a dozen others in Kamanin’s account. Dress follows the August 1961 film, and individual positions and appearances are estimates. The following morning’s gathering is assumed from Kamanin’s comparison. The bus stands in April's place; the erector's, the trusses'
  and the cable mast's times are Vostok 1's intervals before liftoff. The place round the pad is August 1961's
  (`site1/model/1961-08.glb`): what the CIA found added by then is not built, and nothing later has been looked for.

- **14 and 16 June 1963** (Vostok 5's and Vostok 6's mornings, `flights/vostok-5/model/pad.py`, `flights/vostok-6/model/pad.py`):
  built as the modules have Site 1 for 1961, with the bus in April's place. Nothing modelled is known to have changed
  in two years, so each flight's surroundings are `site1/model/1961-08.py`'s, said so in its flight.ts; what is known to
  have changed is not built: what the repairs after the fire of 1 June 1962 replaced (not recorded), the new room beside
  the bunker and Korolev's post under its canopy (unmeasured). The crowds, the State Commission and the back-ups in summer
  dress are not built. The erector's and the trusses' times are Vostok 1's intervals before liftoff on both days, which
  leaves out what Vostok 5's hold of two and a half hours did to them.

- The pit's section is not published: its terraces, slot and floor are drawn from the CIA's front
  elevation, which is itself an interpretation of shadows.
- The flame deflector is a form taken from a photograph of a scale model and sized by eye: its top
  16 m under the deck, its arc, its breadth and its blackened concrete are all ours. What it was
  faced with is not known. The CIA's "possible base of flame deflector", a block 19 ft high between
  the pylons on Figure 1, is not built: the model's chute comes down to the pit base instead.
- The service level under the platform (the niche in the back wall above the deflector, the steel
  galleries either side of it that the scale model shows, whatever the cable conduit ran into) is
  not built: nothing read gives it.
- The trenches' depth, the sump's roof and what was inside the sump are estimated or not recorded:
  the sump is its face and its roof, and each trench ends in the dark under it. The "two objects
  which could be the ends of two sluiceways" at the trenches' west ends are not built. The three
  ladders in the pit are ours.
- The pit can be entered on foot at two places: by the road at its point and by the cut in the north rim.
  Everywhere else the land is drawn, and stood on, for 3 m inside the rim at the rim's own height while the
  pit's side falls away under it (that overlap is what keeps a crack from opening between the two: "The
  place round the pad", how the pit's ground is drawn), so whoever walks in over the rim drops up to 3 m
  where the land ends and cannot climb back there. The cut's head is shallow for the same reason.
- The road into the pit is a band of the floor in another material, straight down the middle: its
  real line, width and surface are not recorded, and how vehicles got from it to the pit base past
  the sump's face is not known (a ladder stands there).
- Under the platform the slot's sides are walls up to the slab between the pylons, where the CIA's
  figures show open bays between pylons and the scale model solid sides: not resolved.
- The platform is a solid slab: whatever rooms the CIA suspected inside it are not known.
- The launch system is the later system's ring and heights, with trusses drawn from film: the
  members, the platforms and the counterweights are not the real ones.
- Which of the rocket's planes lay along the launch azimuth is chosen (booster B's).
- The supports fall back on the clock, not by the rocket: each begins 0.7 s after launch and takes 1.9 s
  whatever the vehicle is doing, where the real ones were let go by the rocket's own rise (49 mm of it, by
  one account of the later system) and fell at a rate nothing read gives for 1961: the times are a launch
  of 2019's. All four go together, where in the trials of 1956 they went one after another. Their rests
  and the buffers that checked their fall are not modelled: they stop where the photograph has them.
- The guides are arms from the turning cage in to the tail, ours; the later system's hang from hinges at
  the deck's level, some 20° from upright, and fall back to a stop 2.6 to 2.7 m under it. They drop 25°
  about their feet, which is a motion of the right kind and not the real one. Their grip on the tail is
  not modelled.
- **The cable mast is on the wrong side: it stood on the west, and the model has it on the east.** Both
  photographs of 12 April 1961 that show it have it, swung back, on the rocket's left, with the 110 ft mast of
  the north-east lip at their right. Those photographs were first read as looking west (which would put the
  cable mast on the south); they look north, from beyond the south fence ("The platform": the lip's bracket seen
  side on, the light from the camera's right), and a third thing in them says so independently: the long white
  building at the deck's level 43 to 57 m to the rocket's left in the colour one is the propellant shed, which
  from the south is seen at 40 to 72 m west and from the east would be seen 24 to 34 m to the rocket's right.
  So the tall mast's foot is some 9.8 m west of the axis and it leans some 22° west in them, swung perhaps 25°
  from where it stood and not the model's 40°, with the short mast beside it (foot 7.6 m west, 15° out, some
  14 m long). **It is left where it is.** A check against a third view was wanted before rebuilding and none
  was had. The film's launch reel has no shot of the masts: it cuts from the cabin to the rocket already clear of
  the dust. The one KH-7 frame of the range found on Wikimedia Commons (mission 4018 of 1 June 1965, frame 11,
  14,310 by 14,504 px, from the category "PD US NRO") was fetched and read at full size: it shows a rail yard, a
  barracks grid and small pads, none with the three tracks and the great pit: Site 1 is not on it. The KH-4A frames of 1965 in
  the same category are at some 2.7 m a pixel, on which a mast 1.5 m broad cannot be told from its shadow. Two more KH-7 frames in that category do have the pad
  (7 September 1963 and 24 September 1964) and were read for the masts in November 2026: nothing of them is made out ("Site 1 in 1962, and
  the cable masts, looked for again"). And on the west the mast shares its side of the ring
  with the erector: a mast of two legs 2.7 m either side of the support there would have the boom between its
  legs, the lift's car within a hand's breadth of one leg and the walk beside the car through it. How the real
  mast and the real boom shared that side is not in anything read; moving the mast means rebuilding the mast,
  the erector's upper works and the pose check with it, and the table in "Moving parts" stands as it was.
- **The hatch may face south-south-west, not west.** In the photograph taken before liftoff the fairing's
  opening is seen 0.51 of its radius to the left of the rocket's middle line, from the south: so it faces some
  31° west of south, bearing about 211° (± 10°). The model has it at 187.5° round from east, which is bearing
  262.5°, 7.5° south of west: some 50° further round. (The two figures are in different conventions; set side by
  side as "211 against 187.5" they look 24° apart, and are not.) That would put booster B's plane somewhere
  other than along the launch azimuth, or the azimuth elsewhere than 37.5°. It agrees with the stair and the
  lift being on the erector's south side. Open: the vehicle is not turned.
- A second, shorter mast stands beside the cable mast in both those photographs: some 17 m long, a head on
  its top, 12° out of upright before the rocket left and after. It is not built. Those who have studied
  the films have Gagarin's rocket served by two cable masts and a cable and filling mast, the tall one of
  the kind made for the Molniya (which would make the model's "upper cable mast", 29 to 31 m long in the
  photographs, that mast, and the CIA's 85 to 95 ft its head leaning back), the low one "a tube with a
  little ladder": a forum, not a document. What the short one carried and where it met the rocket are not
  known, and in the model its place is taken by the service trusses' half rings.
- The north-east mast's lip is the CIA's of 1957 and 1959, a concrete tongue 10 ft out and 8 ft broad (the breadth
  scaled off a drawing). The photograph of 12 April 1961 taken from the south shows it carried on a steel bracket
  that reaches some 5.5 m east of the platform's edge, with a raking strut under it: not built. So the mast's foot
  struts, splayed to 4.5 m in a photograph of a later launch, are only as wide as the model's lip holds (1.7 m), and
  the ring of floodlights two fifths of the way up that mast in photographs of 1961 to 1963 is left out.
- The deck's cabinets are where one photograph taken from the south puts them east to west; how far from the edge
  they stood, what they held and every fitting of them are ours. The edge railing is seen along the south side
  only, and is built the same along the north and east. Both it and the CIA's fence 15 ft in are built: whether
  both stood in 1961 is not known. The slabs' size on the platform is ours.
- Two things on the deck in photographs of the day are not built, because what they were is not known: a
  terracotta block with a frame of at least six floodlights on it, beside the group that saw the pilot off; and
  a pole some 8 m high seen 34 m west of the rocket's axis from the south in the colour photograph of the liftoff.
- The counterweights are three stacked iron slabs a side, their number and size estimated (the film shows a dark mass);
  the supports' hinges, pins and the ring's drive are not modelled.
- The erector's form is drawn from three photographs, and its boom's lean is ours ("What served
  the rocket"). Not modelled on it: the rams that raised the boom, the cradles the rocket lay in,
  its jacks, whatever folded the platforms before it left (they go down with the boom as they
  stood), the locomotive that drew it off. Its wheels run on the rails' heads all the way: in the deck's
  flangeways on the slab, and on the modelled rails of the centre track to where it is left, down the 12 cm into the
  apron and up again at its west end, pitched between its axles (its `runs`: src/viewer/runs.ts).
- The fillers are drawn off with both bogies on their tracks (`bogies`), the body on the line between them, each wheel
  set put on its rails across and turned to them (src/viewer/runs.ts). Each has its two bogies' frames as nodes
  (`TankCar_<which>_Bogie_1`, `_2`), and each frame swings over its four wheel sets (the drive's `runs.bogies`:
  src/viewer/runs.ts `swing`): moved with their middle, turned to the line through them, which is the track under it,
  and pitched with them over a change of grade. It is the frame that follows the wheel sets, where a real bogie holds
  its sets square in its frame: the sets stay the car's own children and each is put on the track by itself
  (explode.ts `onRails`), so on a bend each lies along the track where it stands and the four are not parallel. Held
  square in a frame 3.9 m between its end axles, the two inner sets would stand 8.5 mm off the rails of a 200 m arc,
  and a flange is modelled 9 mm from its rail's face. A set behind the bogie that follows the route as the car
  stands, or past the route's end when the car has been drawn off, keeps its place along the car: the track is taken
  to go on straight both ways. The tracks' bends are arcs where the rails are modelled ("The rails over the apron") and the map's corners beyond, where a real track curves. Over the apron each wheel's flange
  runs in a flangeway cut in the band of concrete its track lies in, which is the place's model and not the land's
  paint ("The rails over the apron"): the land is left open along each track for it. The band meets the land's painted
  slabs at the same height but is another surface, with the model's grain and not the land's stains, and the slabs'
  joints do not run on across it. Beyond the modelled rails the wagons run on the land the track is painted on, the
  flanges on it.
- The erector is drawn with its stair, landing and lift to the north and mirrored to the south, where the film has
  them: everything else of it that was not symmetrical (the ladder to its deck, the gaps in its rails) went over
  with them. The lift's car has its two door leaves built open, folded back inside it against its ends, which is
  not how they stood open (the film does not show them open): a shut door could not be walked through. The gate at
  the landing is pierced with 32 holes, where the real plate had hundreds. The booth the car stands in is carried
  on the boom and goes down with it. The red dome and the loudspeaker on the wagon's deck are where the boom, laid
  down, leaves room for them, not where the photograph (which shows the wagon's side) could place them across it.
- The service trusses have two of their three platforms: where the lower one stood against an
  8K72K is not known, and the supports' own head platforms stand where it may have been. What was
  "lowered" at 08:15 is not known and nothing moves for it. Their ladders and landings are ours:
  nothing read shows how men went up them. Whether the pair had been altered for the three-stage
  rocket by 1961 is not known (they "were considerably reworked" before they were replaced).
- The cable mast's side of the ring is chosen, and its plugs stop short of the third stage, whose
  plate is not modelled. Its cables down to the ring are straight runs.
- The two lower cable masts (KBOM's drawing shows them under the ring) are not built: one small
  reproduction of that drawing is all that shows them, and not where round the ring they were.
- The service cabin (8U216: 16.92 by 19.06 m, 7.785 m high with its platforms down, 144 t, a
  turning ring of platforms under the rocket's tail that was run back into a niche before launch)
  is not built: it lived inside the platform, which is a solid slab here.
- Of the railway cars one oxygen filler and one kerosene filler are built, as coaches on eight axles: their
  lengths, their axles and their going at 08:08 are the record; which track each stood on, how many there were
  (a drawing has three oxygen fillers end to end), their height and every fitting but the grey car's are ours,
  and they have no hoses to the rocket. The car on the north track is the pale grey one of the colour
  photograph (its panels, ribs, doorway, window and stencils); that it is the oxygen filler and that it stood
  beside the rocket are not the photograph's, which has it some 20 m further west ("What served the rocket").
  The compartment behind its doorway is bare: what stood in it is not recorded. The other car's green is a
  drawing's. Not built: the hydrogen peroxide filler (made to look
  like a passenger coach; no size is published), the oxygen and nitrogen toppers 8G118 and 8G128, which
  stood under the propellant shed (their "protective canopy") through the launch and are the 45 ft cars of
  the CIA's Figure 5 as likely as not, the transport tanks behind them, and the rail tractor that drew the
  fillers off: the fillers go by themselves.
- The two masts are a height, an array's size and two places from the CIA, and a silhouette from one
  photograph: the lattice, the six floodlights, the rod and the ladder are ours, and so is the
  reading that they were floodlight masts at all, which the CIA's interpreters doubted. The
  south-west one stands where the text's symmetry puts it, not where Figure 1 draws it.
- The rails stand 9 mm proud of the deck, where the photograph has them flush. The gantry rails have
  no flangeways and nothing rides them: what they were for is not known. No buffer stops, no
  points: none is recorded. The rail's section is not a Soviet one.
- The small building on the platform is a plain concrete box with a shut door in its east end: which
  end the door was in, and the stair the CIA supposed under it, are not recorded.
- The platform's south edge has a small projection at its middle on Figure 1, and the fence's
  corners are cut on it: neither is built. The slab is 10 ft thick, where a Russian account has
  three storeys.
- The place round the pad is a plan with estimated faces. Of every building the plan is the CIA's
  and the walls, doors, windows, roofs and colours are ours; their insides are not recorded, so
  every door is built shut and every window dark. The command bunker's five rooms and its stair of
  sixty steps are not modelled (their plan is not published, and the land is not cut for them), nor
  are the ramps down into the storage bunker's bays: its gates stand at grade.
- The cable conduit meets the structure some 6 m higher than the CIA's "60 feet below the top of the
  launching platform", because the pit model's terraces (estimated) stand higher there, and since it leaves
  the land at the north rim, 8 m down, it runs nearly level; and the
  cut in the pit's north rim that it and the old tray came out beside is the pit's own 1 in 1 slope
  between two edges scaled off Figure 5: its floor, and whatever lay in it, are not recorded.
- The observation positions on the pit's south side stand where Figure 5 has them, 10 to 30 m
  outside the mapped rim; position i is moved east of the road round the pit's tip, since the
  drawing has it where the pit model's floor comes up to the land.
- The fences' gates are gaps between taller posts where the road and the centre track cross them:
  no leaf is modelled, and whether they stood open is not recorded. The wire is drawn only at the
  finest level of detail. The fence's east-west extent is today's map's, 27 m more than the CIA's.
- On the CIA's drawing and not built: the ditches round the pit and the spoil, the drainage basin
  and the "possible fuel burn-off pit" to the west (cuts in the land, narrower than the land's mesh can
  hold at a distance: "The lie of the land"), the buried water lines and
  cables, the vehicles by the check-out shop and the ten rail cars on the spurs as they stood in 1959 (which
  moved: two fillers are built where they stood on the morning).
- South of the embankment and outside the south fence ("South of the embankment"), everything is a place good to
  ten metres, a kind ("one storey, gable roof, light construction") and for three of them a size, from one
  photograph of July 1959: assumed for April 1961. The sizes of five are read off a half-tone print, to a few
  metres. Every wall, door, window and colour is ours; the tents are "not permanent" and may have gone; the yard is
  a fence and nothing in it; the two pipes or paths from the embankment to the tanks, the "dark objects" in the
  yard's corner and the mast's height are not built or are guessed. Not built from the same report: the covered
  passage or cable line from the bunker south to the embankment (seen; its form unknown), the open pit 15 ft
  square "90 feet southwest of the new support building", and the six camera stations within 450 ft of the
  platform beyond those the rim's positions stand for.
- Not built for April, because they are new on photographs of 1961 whose date is redacted: the two buildings
  near the check-out shop and the double fence's extension 1,300 ft north (built from August 1961). The building
  75 ft square with six small ones 1.43 km to the north-west is not Site 1's: PIC/JR-8/61 has it in the launch
  support area.
- Site 51 is its pad, a square building and forty metres of rail: what stood on the pad (a launch table, a
  mast, an erector) is not described and is not built, the bank is drawn only under the pad, and its road and
  the rest of its spur are not drawn. The building's distance from the pad is ours.
- **The assembly and test building of Site 2 has the viewer's own thresholds.** Its three levels are built and
  measured ("On the horizon"; `tyuratam/model/1961-04.lod.json`: at 2.5 px a metre, the largest size measured that is
  under its own whole, 112 pixels differ between the first two and 419 between the last two, so its thresholds are
  the viewer's own, 8 and 2 px a metre), and its GLB carries them; it is drawn at the level its size on screen calls
  for and changes level by the place's own fade (viewer/around.ts). From the pad it is 0.5 px a metre: the coarsest.
  They were measured by putting each level's geometry into the page by hand, since `lod-thresholds.mjs --measure`
  knows only models and the place's pieces. Its form beyond its size, its shed and its gates' places is estimated. The other lines and roads of Site 2
  round it are not drawn. The camera cannot be taken to it: its pivot is held within reach of the place. **The yard's buildings, IP-1's and
  the tracking station's have not been measured so**: each takes the viewer's own thresholds unmeasured, and the state of September 1964
  (`site2/model/1964-09.py`, `ip1/model/*.py`) has no record of its levels.
- The four crews at their posts leave between frames. The 12 April film establishes the escort’s walk and the wave at the stair. The paths away from the apron, individual stances and most identifications are estimates. The pilot’s path from the bus and up the steps can be walked by the visitor. Of the 688 people on the pad the model shows 49. The soldiers, fire crews and guards are omitted.
- **After 07:10 the Commission is not drawn.** Korolev spoke to the pilot from a point on the pad until 08:40, when
  "the talking point moves to the bunker": where that point was is not recorded, and nobody stands for it.
- Not built, because the roster names them and gives no place: the fire engines (crews of two are listed, ten
  engines and five washing trucks stood by for the launch of March 1961), the two water-washing trucks that left
  last, at five minutes, for the gate, the ambulance that left at thirty minutes for the bend of the road, the
  doctors' field car that came at dawn, the rail tractor that drew the erector and the fillers off, the evacuation
  trains. The film crews' places (the upper platform, "a hillock", "a dugout") are named and not located.
- The bus, the car and the truck run on the land (their `runs`: the roads and the apron are painted on it), each
  wheel on it at every instant and the body pitched and rolled between them (src/viewer/runs.ts), and on a modelled
  rail where a tyre is over one (the truck crosses two tracks where they are paint on the land), and when they have gone they
  stand on the road just outside the west gate, 510 to 540 m from the pad, for as long as the clock runs (no further, so that the place's coarse shadow map stays over the pad): they went to
  the measuring point and to 20 km, beyond what is modelled. The bus's three drives are a way of turning it round
  that is ours. The saloon car is `tools/blender/vehicles.py`'s kind and can be got into and driven; the bus and
  the truck cannot.
- **The apron is painted on the land** ("The apron", above), flat at the land's level, 12 cm under the deck's, all but
  the band of concrete along each track, which is modelled so that its flangeways can be cut. Its
  slabs' size, its west and north ends and the stain of each slab are estimated. The rails lie flush in it ("The
  rails over the apron"), and so have to come down 12 cm from the deck west of the abutment, in 3 m, where the real
  ones ran level; the centre track's do it 3 m further west than the others, clear of the erector's wagon. Over the
  apron's last 3 m each rail rises a flange's depth out of its band and the flangeway shallows to nothing, which no
  rail in a pavement does: west of the apron there is no slab to cut, and a flange has to leave the groove at the
  land's height.
- **What rolls off over the apron goes down 12 cm onto it.** The land lies that far under the deck, where the real
  apron was level with it, so from where the rails come down (31 to 34 m west) the erector and the two fillers pitch
  down onto the apron, each wheel on the rail under it (their `runs`: src/viewer/runs.ts; `pnpm test:wheels` holds
  every wheel within 5 mm of what it runs on), and the erector climbs again past the apron's west end onto the
  standing rails, where it is left. No wagon did either.
- **The film's frame from the erector does not agree with the clock.** Its shadows lie some 40° clockwise of the
  rails, as a Sun at azimuth 130° would throw them: that is about 08:15 Moscow time, not 06:55, when the Sun stood
  at 108°. Either the frame was shot later that morning (the pilot's suit in it argues not) or the rails in it run
  some 20° off east and west, which no map has. Not resolved; the bus is placed by the rails, not by the shadows.
- The spoil heap is one tone: the ditches round it are not drawn, and the steppe's cover does not grow on it. Its
  lobes, its face's slope, its gullies and its level top are a tipped heap's as we suppose one, drawn clean ("The
  place round the pad": its edge, its face, its gullies, its top): only its outline, its height and the scallops of
  its west side are from anything read. Its lobes are as regular as their rule; a real heap's are not. Both CORONA
  frames and today's imagery have a bright mound some 60 by 110 m on the pit's north-east rim, from 110 to 185 m east
  and 25 to 150 m north, which casts a shadow in 1960 and 1962 and is bare red earth today: it is not built, and what
  it is has not been worked out.
- The pit's earth, its lining and the heap are shaded smooth (each grid point one vertex: `site.Welded`), with an edge
  kept wherever two faces meet at more than 30°: the slot's walls, the trenches, a bay of the heap. A break the grid
  does not run along (the foot of the pit's sides where they meet its floor, the rim's lip under the land's edge,
  each terrace's eased edge) is a band a cell or two broad (2 m; 4 m at the coarsest level) and not a line. Where
  the lining ends and the clay begins (70 m east) the two are two meshes, each shaded to its own edge.
- The fall's rills, its darker toe and the way worn along its brow are drawn on the land (ground.ts `fall`,
  `RUTS`): estimated, as wear a bare clay earthwork four springs old has. No photograph close enough to show them
  has been read; the U-2 photograph of July 1959 (NPIC/B-24/61 Figure 1) shows wheel tracks all over the bare ground
  round the pit, at a scale that cannot show a rill.
- From 1.5 to 5.2 km the land is SRTM's of 2000, cleaned of what was built and smoothed ("The lie of the land"); by
  6.4 km it is back at the tracks' level, which the country is not (the Takyrsai lies 16 m down), so that the land's
  edge meets the globe level: the ground
  moved between 1961 and 2000 (later lines' banks, quarries, the sites' plots) is taken out only where it is narrow or
  stands as a mound, and the country's form is good to some 2 m. Between 0.7 and 1.5 km the place's own lie and SRTM's
  are blended, so the centre track and the road in go down some 4 m to the west there, as paint on the ground; the real
  embankment that carried them is not built.
- Inside 1.5 km the land's relief is three levels and the falls between them, from a radar survey of 2000 on a 30 m grid
  ("The lie of the land"): good to some 2 m in height and 30 m in plan. The brow's line, the fall's breadth and
  section, the road's ramp and the pump house's plot are ours. The rise south of the fence is not built, nor the
  embankment's south side west of the spurs. A building on the fall stands on its own level plot or is set down
  by the land's height at its middle, so the ground meets its walls a little high on one side and low on the
  other (under 0.3 m everywhere but the pump house, which has a plot).
- The tracks are paint on the land, flat, beyond 170 m (the centre track) and 110 m (the others)
  from the axis. Nearer, the centre track's rails are real ones standing on painted sleepers and ballast from
  the apron's west end, where they climb onto them in 3 m, to 160 m, and their heads come down to the paint over
  the last 10 m: no rail did either. The three spurs' rails stand a flange's depth (27.6 mm) over the land from the apron to the paint, their
  heads all that shows, over ballast and sleepers that are painted there. The centre track is moved 3 m
  from where the map has it, and the three beside it by up to 4 m ("The site's frame").
- **The sky is the neighbouring stations', not the range's own** ("The land", above: the sky), and against an
  earlier reading of the film as clear. The cirrus is drawn as fibres lying one way over seven eighths of the sky, the
  same everywhere, along the wind at their height in the day's ERA5 column (day.ts `highToward`: derived, not seen); how
  thick they were and whether there were gaps over the pad are not recorded.
  They dim the Sun evenly (their own streaks cast no shadows). In the cel look, from under them, they are one flat paler tone over the
  sky. From height the record's cirrus holds over the site as far as the stations saw it (60 km, gone by 90: day.ts
  `reportReach`) and the day's map, estimated, lies beyond ("The country round, from height"). Where the report gives
  way is a lobed line 40 to 135 km out (weather.ts `heldDistance`), so from 150 km the cirrus is a patch with a ragged
  edge, not a disc; its shape is estimated. In the cel look, from above, it is its fibres cut into two flat tones (clouds.ts), thinning out in sheaves where the report gives way: no line is drawn round it.
- The pans are where the maps and the Corona frames put them, as rings simplified to some 30 m; each rim wanders a few metres that are ours, and anything under some 80 m across is not drawn. Neither frame is of April 1961 and the sheet is of the 1970s: the outlines are good to some 30 m and their kind (takyr, not salt crust) is, for 218 of them, a reading of black-and-white photographs. No pan is mapped inside the ground the range had turned by December 1960 (from 4.3 km west to 0.7 km east, 1.3 km north to 2.7 km south, and a patch 6.5 to 8.6 km east), nor north-east of the 1962 frame's edge but by the 1960 frame; that ground is drawn as worked ("The worked ground"), and the works 6.5 to 8.6 km east are not drawn at all. The ruts' lines, the worn ground's patches and the takyr's polygons are estimated.
- **The worked ground is what is pale on two black-and-white frames** ("The worked ground"): that a pale area was crust
  ground to dust, and a palest one graded, is a reading. The tracks fanning over it run from four places read off the
  frames, but each one's line, breadth and length is drawn, not traced; the ways' surfaces (graded earth for every road
  but the concrete road in) and the railways' embankments (4 m of bank each side, painted flat) are estimated. The
  dirt tracks are traced by eye to some 50 m and stop where the tracing stopped, 5 to 6 km out. Not drawn: borrow pits,
  quarries, the ploughed strips along the fences, the buried cables' scars and firebreaks (none could be made out), and
  the works 6.5 to 8.6 km east.
- **Buildings beyond the fences, built and not** ("Beyond the fences"): of Site 2, the assembly building and five buildings of its yard
  are built, and of IP-1 seven buildings of 1959 and the tracking station of 1963 to 1964. Not built, though the CIA's drawings of 1959
  (PIC/JR-2/60 Figures 8, 9 and 27) have each to scale and a KH-7 photograph of 1964 shows them: Site 2's technical facilities, headquarters
  and barracks (some thirty buildings west of the assembly building, from (-2500, -1100) to (-2000, -800)), with Gagarin's and Korolev's
  cottages at (-2074, -1282) (each 9.8 m square: OpenStreetMap ways 172441886 and 172441887); the transloading point and the construction camp
  north of it; the personnel and storage area round (-550, -2050), which Figure 9 dimensions (prefabricated buildings 105 by 50 ft in rows);
  the fences, the water tower, IP-1's bunker, antennas and interferometer. Their ground is drawn as worked; nothing stands on it. Every
  building that is built wears walls, windows and doors that are ours; the buildings' own are not known.
- **The models beyond the fences are of two days, and the flights between take the earlier**: July 1959 (for every flight to Vostok 6) and 24
  September 1964 (for the Voskhods and after). What the CIA reports standing by September 1963 (the tracking station's two buildings) is in
  the model's dates (`stood`) and is first drawn for Voskhod 1; no crewed flight left Site 1 between those days. For the Soyuz flights from
  1967 the model of 1964 is still drawn: the assembly building's extension and what else was built after 1964 are not.
- The plants are eight species as designed forms in three variants each; the river's floodplain plants (tamarisk,
  reeds, the tugai) are not drawn, being 30 km off and on the region's map from height. How many tulips stood to a
  square metre is not recorded.
- The land is given in Site 1's own frame (ground.ts: the rim, the tracks, the apron, the relief and the worked
  ground at Site 1's figures). Round another pad at Tyuratam it is put where Site 1 lies from that pad (ground.ts
  `inSite1`, `standsInSite1`: the compass through world/frames.ts, as the Cape's are from Complex 5), with SRTM's lie
  let down to that pad's ground and faded to the edge of its own land; the meridians' convergence between the two
  (0.02 degrees over 3 km) is left out. Soyuz 3, 4, 6, 8 and 9 launch from [Site 31](site-31.md), whose rail approach, deck and excavation stand in its own frame.
  The ground tests check that excavation and its transition to regional relief, as well as the registration of Site 1's terrain and Site 2's building viewed from another pad.

- **Coarser levels leave out more of the place.** Under detail 1 a fence post's point is square, a lamp pole has no
  lashings and no stay, the spoil heap has fewer lines up its face and the flame pit's ground a grid half as fine again;
  under 0.5 a pole's lamp has no holder, its shade is a dish of six sides and the pit's grid is three times as coarse. Under detail 1 a girder's lightening holes have eight sides and no wall, and the erector's wheels a plainer section (the flange and the tread as they are). The grey filler's stencils stand 8 mm proud of its ribs, the lift car's rails
  stop a centimetre short of its sheets' ends, and the truss legs' heads are open inside the knee: so that no two faces
  lie in one plane, not from any record.

## Soyuz crews at Site 1, 1967–1980

Soyuz 1, 2, 5, 7, 10, 11, 12, 16, 19 and T-2 used the same launch axis. The deck, pits, four support arms, northeast mast, approach rails, command bunker and three storage bays use the Site 1 geometry and dimensions above. The rail approach includes the inset flangeways through the concrete platform. The surrounding steppe uses the site's relief. The permanent works are assumed to retain their earlier dimensions through these launches. The gallery stacks share the reconstructed 35.695 m from the nozzle plane to the spacecraft aft face. Placing that face 28.945 m above the deck hangs their nozzles 6.750 m below it. The ring's turn relative to the deck is carried over from the existing reconstruction and is an estimate for these launches.

Soyuz 1 already had tall access steelwork beside its shroud. In the photograph reproduced as figure 7.1-2 in NASA/TM-2020-220573, successive platforms flank the spacecraft almost to the escape tower. NASA photograph S75-32339 shows the towers part-way open in 1974, with the separate low support arms holding the rocket. The model takes the tower shape from these photographs. Its two halves carry eight half-round work platforms each, the lowest at 17.1 m above the deck and the highest at 36.0 m. Platform count, height, spacing, tower cross-sections, ladders, colours, and the 86° swing are estimated. Detailed drawings and individual modification dates between the launches remain unverified. [Soyuz 1 on its pad, fig. 7.1-2](https://ntrs.nasa.gov/api/citations/20200003165/downloads/20200003165.pdf) · [Soyuz installation, NASA S75-32339](https://www.nasa.gov/missions/apollo-soyuz/the-apollo-soyuz-mission/)

The site opens with the towers upright. The clock and the pad slider can lower them to view the cleared pad. The times assigned to these working positions are illustrative. Each mission uses its own launch timestamp for the Sun and Moon and its own day's weather (the flight's weather.ts). A crew lift carries a walker from the apron to the fairing access cover at the 33.3 m level. The lift is assumed from the Soyuz 3 film at Site 31. Its position, cage, guide inclination, stops and speed are estimated. Boarding represents passage through the shroud and spacecraft hatches to the selected couch. [Space Test Pilot, reel 4](https://www.net-film.ru/en/film-57387/)

As the rocket rises the four support arms fall back and the guides at its tail drop away, at the times and angles the Vostoks' system has here (`launchSystemFalls`, site-1.parts.ts; Site 31 the same): the same launch system, its moves estimated as above. The collision bakes of the Soyuz pads carry them, so nothing rising strikes an arm.

Auxiliary cable masts, the erector and rolling stock, support personnel, and changes to buildings outside the pad between 1967 and 1980 are omitted.
