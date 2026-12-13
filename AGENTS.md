# Working notes for agents in this repo

SPACE RACE: every crewed spacecraft and its launch vehicle, modelled to scale in Blender and shown
in three.js. The catalog includes 53 crewed flights, the uncrewed Soyuz 2 and seven Gemini target launches. These have a Gallery and a Launch site. The uncrewed Skylab 1 launch is in the Gallery and Lineup. The last three Apollo flights also have drivable lunar rovers, and the six landings' crews can go out of their LM on to the Moon and back in. The six Mercury, six Vostok and two Voskhod flights, Gemini 3, 4, 5, 6A and 7, Soyuz 1, 3, 4, 10, 12, 16 and T-2 (Soyuz 1 as the record had its parachutes fail), Apollo 7, Skylab 2 (to the workshop, its stay coasted beside it, and home), Apollo 8 (to the Pacific, by way of ten revolutions of the Moon), Apollo 10 to 17 (through the translunar injection) and the seven Gemini targets (the two lost ones as the record had them fail) can be flown from launch.
The goal is a
simulator in which you fly the USA's, the USSR's and later programmes from the historical record to the present, so **the models and the
numbers have to be right, and where they are not yet right the repo has to say so**.

Where it is going: an orbital space programme for our own solar system, with the on-foot presence of
a military simulator and none of the combat: you are a person in a real place as well as a pilot. The Earth to scale (true
continents, detail at the places that matter, not everywhere), the Moon and lunar orbit, the Sun,
the other planets as placeholders at first; sites you can walk and drive round, vehicles you can
board, launch and fly. Build each piece so the next can stand on it: `src/world/` holds the
bodies, frames and ephemeris; a site is a local frame placed on the Earth.

Accuracy is half of it. The other half is **being there**: you should feel the size of the vehicle
and of the place it stands in. A person is 1.8 m tall and a Redstone is fourteen of them; the work
is done when that is felt, not when it is stated. See "Being there" below.

This file is `AGENTS.md`; `CLAUDE.md` is a symlink to it. Sibling project `../lunar-lift` is the
earlier, single-mission take on the same idea (vanilla JS, toon-shaded, real orbital mechanics).

## Run it

```sh
pnpm install
pnpm dev              # Vite with hot reload, http://localhost:5180
pnpm check            # typecheck, lint, format check, hygiene, tests: must pass before a commit
pnpm hygiene          # the mechanical code-hygiene rules over the tree (docs/agents/hygiene.md; the git hooks run them too)
pnpm test             # node --test tests/: the world, both simulators, the gait, the walk, every flight.ts against its GLBs
pnpm lint             # Biome (TS, JS, CSS, JSON) and Ruff (Python)
pnpm format           # rewrite files in place: Biome and Ruff (`nix fmt` does the same, plus Nix)
pnpm typecheck        # tsc --noEmit, strict
pnpm build            # typecheck, then a production bundle in dist/
pnpm model <id>       # rebuild one flight's or site's GLBs from its Blender scripts (mr-3, vostok-2, lc-5, site-1 ...; no id lists them)
pnpm models           # rebuild every flight's and site's GLBs
pnpm models:sheet     # every model's levels from five sides, as drawn and back faces in red, a PNG each and an index.html in node_modules/.sheet/ (`--audit <json>` paints model-audit.mjs's findings; 217 models in about 20 s on hal9000)
pnpm collision        # bake what is solid to the simulator for each sited flight (public/models/<flight>/*.solid.bin), in node from the GLBs, no Blender: after any model is rebuilt or a pad's moves change
pnpm globe            # bake public/globe/ again; pnpm globe:region every site's region; pnpm globe:weather every flight's day's weather map
pnpm lunar:earth      # bake the Earth's cloud over each Apollo landing site at the hour its LM landed (public/lunar/<site>.earth.*, ERA5)
pnpm ephemeris        # bake public/ephemeris/de440.bin from JPL's DE440 (fetches de440s.bsp, 31 MB, once into ~/.cache)
pnpm ut1              # bake src/world/ut1.ts, UT1 - TAI, from the IERS's EOP C01 (fetched once into ~/.cache)
pnpm era5:aloft       # bake each flight's aloft.ts: ERA5's air over its pad at liftoff and the surface's hours round it
pnpm lunar:sites      # write src/world/lunar-sites.json from the landing sites' modules (missions/usa/places/moon/): after a site's figure changes
pnpm lunar:terrain    # bake each landing site's ground (public/lunar/<site>.terrain.bin, .descent.bin) from LROC's NAC stereo, LOLA and SLDEM2015 (7 GB fetched once into ~/.cache; run on hal9000)
pnpm front:earth      # bake the front page's Earth (public/front/earth.*) from public/globe/ and the hour's cloud; pnpm front:moon its Moon
pnpm preview          # serve the production bundle
pnpm test:flicker     # needs `pnpm dev` running: z-fighting check in a real browser
pnpm test:spacelight  # needs `pnpm dev` running: the light on a vehicle above the air does not flicker (Apollo 11 flown past the cloud, at 8x and 1x)
pnpm bench            # what a frame costs, what the page weighs, how long it takes to open (docs/agents/rendering.md)
pnpm figures          # the simulators' figures to the last digit against tests/fixtures/figures.json (run on hal9000; --write blesses)
pnpm test:camera      # needs `pnpm dev` running: the camera driven with real input, its promises checked every frame
pnpm test:studio      # needs `pnpm dev` running: each gallery view of a cabin's inside (read from the flights) opens the cutaway, and what it is of is on the screen and lit, both looks, 1280, 820 and 390
pnpm test:frozen      # needs `pnpm dev` running: a frozen stage draws the same frame twice, in both looks: the first flight, then a flight at each other complex
pnpm test:places      # needs `pnpm dev` running: going between a flight's places with slow loads and real keys
pnpm test:separation  # needs `pnpm dev` running: every drop of every flight on the record's clock: on the vehicle until it leaves, then off it at every level and farther at each look, or, overtaken by a stack still under thrust, farther off its axis and clear of it (`--flight`, `--from`)
pnpm test:fires       # needs `pnpm dev` running: every engine burning on the record's flight has its fire, hung where it should be
pnpm test:chute       # needs `pnpm dev` running: a parachute's lines drawn over the land, the sea and the cloud behind them, both looks, 1280 and 390
pnpm test:clouds      # needs `pnpm dev` running: the clouds stand in the air, not round the eye: a camera flown up through each flight's layers at a vehicle's speed, both looks; and far from the site, from orbit round the Earth, they are clouds and not streaks
pnpm test:glow        # needs `pnpm dev` running: the glow of entry from the chase view at 5, 9 and 20 m and inside its box, no box edge, both looks, 1280 and 390
pnpm test:winds       # needs `pnpm dev` running: the wind drawn follows each flight's hours with the clock, the record's at liftoff
pnpm test:history     # needs `pnpm dev` running: Back and Forward between the front page, flights and places, with real clicks
pnpm test:seat        # needs `pnpm dev` running: every seat of every flight sat in from the gallery, by the control and by C, at 1280 and 390
pnpm test:mem         # needs `pnpm dev` running: what the page holds on the GPU as a phone, against a budget (rendering.md, "Memory")
pnpm test:wheels      # needs `pnpm dev` running: every slide and drive at each site, each wheel on what it runs on, within 5 mm
pnpm test:path        # needs `pnpm dev` running: the predicted path flown live through each flight and by scripted hands, seen from each rig, from far out and in the map, its line, the line flown and chips checked (four pages at once); `-- --deep`: the coasts to the Moon alone, at a million times
pnpm test:impact      # needs pnpm dev: a glancing strike spins a capsule, a hard strike releases visible pieces, and a vehicle pushed into its pad strikes what stands there, both looks
pnpm test:deck        # needs `pnpm dev` running: both flights' decks at 1280, 820 and 390 wide, their promises checked, Vostok 1 taken over by key
pnpm test:sheet       # needs `pnpm dev` running: a phone's sheet under a finger on the gallery, the site and the Lineup at 390 and 820: every button in its View pane reached by swiping its line, the sheet and the page left still
pnpm test:lunar       # needs `pnpm dev` running: a flight stood on the Moon at its landing site (sr.onMoon): the light through sunrise and the day with no step, frozen frames, the 2.4 m hop, back to the pad with nothing of the setting held
pnpm test:soyuz-boarding # needs the dev server: walk every Soyuz crew member from their starting place to their assigned couch via the pad lift
pnpm test:crew-start   # needs the dev server: each crew member at every built site has clear ground, a view of the vehicle and a walkable approach
pnpm test:walk        # needs `pnpm dev` running: Site 1 walked on foot with the real W key, every way a person could have gone, and the first Escape freeing the mouse without ending the walk (walking.md)
pnpm test:operate     # needs `pnpm dev` running: something worked by hand on foot at each site, in view and read out, through the eyes and over the shoulder, at 1280 and 390
pnpm test:sound       # needs `pnpm dev` running: what is heard driving a car, working a machine by hand and on the clock, read off sr.sound.voices
pnpm test:drive       # needs `pnpm dev` running: every vehicle at every site goes forward a car's length from where it stands, or the test names what holds it
pnpm test:front       # needs `pnpm dev` running: the front page: what it shows, going into a flight and back out, what it draws and holds
pnpm test:lineup      # needs `pnpm dev` running: the Lineup: every flight in the row to scale, the card, its gallery and back, the levels of detail, what it holds as a phone
pnpm test:model-eviction # needs the dev server: switching Apollo sites releases departed suits and late loads while retaining shared models
pnpm test:flights     # needs `pnpm dev` running: flight to flight and back with no reload: the right flight each time, memory and listeners back to their level
pnpm test:night       # needs `pnpm dev` running: both sites by night (stills with --shots), the light through dusk and dawn without a jump, the eye off a floodlit apron and back
```

CI (`.github/workflows/pages.yml`) runs `pnpm check` (so a part whose node is missing from its GLB
fails the build; its tests are split over nine runners, the flights of `tests/staged.test.mjs` and `tests/drops.test.mjs` dealt out by `SR_PART`) and builds every push and pull request, and
deploys `main` to GitHub Pages at https://jamesbrink.online/space-race/. Pages serves from a sub-path, so
asset URLs are relative and go through `import.meta.env.BASE_URL`; never write a leading-slash URL
in `flight.ts`. A push that touches only documents (Markdown, `docs/`) since the commit last deployed (a pull
request: since its base) runs `tests/layout.test.mjs` and nothing else: no test run, no build, no deploy; one that
follows a code push whose run it cancelled builds and deploys that code. The GLBs are committed, so CI needs no Blender.

Models need Blender 5.x: `$BLENDER`, then `/Applications/Blender.app`, then `blender` on PATH.
It runs headless (`blender -b -P`); no Blender MCP or GUI is involved. Useful flags on
`pnpm model <id>`: `--only pad` builds one model, `--preview <dir>` also writes
EEVEE stills (the quick way to look at geometry without the browser), `--detail 0.3 --out-dir <dir>`
builds a lower level of detail somewhere else. Blender runs with `--factory-startup`, so no user
add-on or preference reaches a model. Lettering and panel legends are set in the font kept in the repo
(`tools/blender/fonts/LiberationSans-Bold.ttf`, SIL OFL; `srlib.load_font`), so a model reads the same wherever it is
built; one built before that font was added keeps Arial Bold until it is next rebuilt.

`window.sr` is the debug handle (`src/app/debug.ts` says what each page puts on it): `sr.show('pad')` switches model; `sr.stage.shot(view, azimuth)`
frames a named view from a direction; `sr.stage.pose(az, el, dist, y)` places the camera exactly;
`sr.stage.setCutaway(true)` opens the cutaway. The address bar's `#<flight id>/<model>` (or just `#vehicle` / `#pad` / `#crew` for the first flight)
selects the model. To look at a change, `node tools/shot.mjs out.png pad "sr.stage.pose(215, 9, 150, 14)"`
takes one screenshot from its own headless browser (`--ui` keeps the panels, `--hover x,y` moves
the mouse first); read the PNG.

### Code quality

- `pnpm check` must pass before a commit. It needs `ruff` on PATH: the Nix devshell provides it
  (and `biome`); the pinned `@biomejs/biome` in `package.json` is the one the scripts run.
- Formatting is the tools' job. Run `pnpm format`; do not hand-align or argue with the result.
- TypeScript, JS, JSON: Biome, configured in `biome.jsonc` (140 columns, single quotes). CSS is
  linted but not formatted, so `style.css` keeps one rule per line. Markdown is left alone.
- Python: Ruff, configured in `pyproject.toml` (150 columns, double quotes). The scripts run inside
  Blender, so `bpy`, `bmesh` and `mathutils` cannot be installed and there is no type checker for
  them. Imports that follow the `sys.path` setup carry `# noqa: E402`; a lambda given a name
  carries `# noqa: E731`.
- A rule is switched off only with a one-line reason beside it in the config. Prefer fixing the
  code.

## Read before you touch

Detail lives in `docs/agents/`. Read the one for what you are about to change; each states its rules once.

| Before touching | Read | The rules in one line |
|---|---|---|
| Any file you cannot place | [layout.md](docs/agents/layout.md) | every file and what it is for; a flight's id is its path under `missions/`, `public/models/` and `pnpm model:*` |
| Models, materials, the renderer, the weather | [rendering.md](docs/agents/rendering.md) | the sky over a site is its flight's own day (`Flight.weather`), never a constant in a place's file; no two parallel faces within 1 mm (`check_clearance` fails the build), never a fixed near plane (`Stage.fitDepth`), positions are doubles drawn from the eye (`uOrigin`), anything that changes the screen sets `dirty`, anything put in the scene goes through `Looks.add`, a lower level of detail is a rebuild and never hand-edited; a change of level fades, never cuts; the Sun has two shadow maps and its depth bias is a length; nothing within the near plane is cut |
| `src/world/`, the sky, the clock | [world.md](docs/agents/world.md) | pure TypeScript in doubles, tested against published values; nothing in the sky is placed by hand; time comes from the clock; light must never step |
| `src/sim/`, the flight deck, flight effects | [simulator.md](docs/agents/simulator.md) | inputs are `Measure`s with confidence; nothing is fitted; a miss against the record is recorded in `MISSES`; the live simulator is the same physics, steered; the scene shows what was flown |
| The camera | [camera.md](docs/agents/camera.md) | one camera, a set of rigs; zoom never surprises; once the user takes the camera only an explicit act moves it |
| On foot: walk, gait, ragdoll, driving, actions | [walking.md](docs/agents/walking.md) | nothing there knows a flight; motion follows the gait and never a timer; a planted foot is planted; loose things tick at a fixed rate; a mission adds a verb as data |
| The gallery, a flight's places, the address bar, the front page, the Lineup | [gallery.md](docs/agents/gallery.md) | every flight has the same three places (Gallery, Launch site, Fly) and opens in its gallery; one it lacks is shown and says why, never hidden; the gallery is a second stage that shares nothing with the site's, which sleeps as it stands; only `address.ts` reads or writes an address; going to another flight or place is a step in the history, anything else rewrites the one it is on; old `#pad` links still land on the site; the front page is no flight's, picks none for the visitor, and holds nothing of a flight nor a flight of it; the Lineup reads only the flights' data and the history, writes no word of its own, and holds the coarsest level of every vehicle and the finest only of what is looked at |
| Any change at all: hooks, hygiene rules, code patterns | [hygiene.md](docs/agents/hygiene.md) | one rule in one place, proved on every flight; every reachable state handled; a bug fix carries the test that would have caught it; no conflict markers, scratch files, `console.log`, `@ts-ignore` or `.only`; a TODO names its issue; files in `src/` past 1,500 lines and lint suppressions only ever go down (tools/hygiene-baseline.json); the git hooks run it |
| Sound | [sound.md](docs/agents/sound.md) | synthesised, no files; follows the clock; levels and timbres are estimated and say so |

## Being there

Immersion is a requirement, weighed with accuracy and never traded against it. Judge a change by
standing in it: on foot at eye height beside the thing, and from across the pad.

- **Scale is felt from the ground.** Everything can be walked up to, round and, where the real
  thing allowed, into and up: a structure has its stairs, ladders, doors and lift, and a route on
  foot from the ground to its top. If something can be seen it can be gone to.
- **A body, not a camera.** On foot the view moves as a person does (stride, weight, landing,
  breath) and the figure is animated, carrying what he carried. Motion follows the gait, never a
  timer, and can be reduced or switched off.
- **The place is real.** What stands round the pad is what stood there that day, at its real
  distance and bearing, lit by the Sun where it was. No stand-ins that are there only to fill space:
  either the real thing, labelled with how sure we are, or nothing.
- **Designed, not photographic.** The look is lunar-lift's (../lunar-lift): clean, deliberate
  forms with a strong silhouette, drawn so they read at any distance, then given real shading,
  shadow and surface grain in the real look and flat tones with ink in the cel look. Accuracy is
  in sizes, places, proportions and colours, not in imitating a photograph: no leaf cards, grass
  blades or noise standing in for detail. A tree is a designed crown on a trunk, a shrub a few
  clean masses. The clouds are the exception: in the real look the cumulus are to look as fair-weather
  cumulus photographed (crisp knobbled tops, white toward the Sun, grey-blue flat bases, frayed where
  they are going), still on the record's cover, base and wind; the cel look draws the same field in
  two flat tones with an edge (clouds.ts).
- **Nothing breaks the spell.** No flicker, no clipping through walls or ground, no pops between
  levels of detail or between poses, no object that is a flat box up close. A lower level of detail
  is for distance only.
- **Performance is won without giving up quality.** What is near is drawn at the highest detail
  there is; frames are saved on what is far, hidden or unchanged (levels of detail, drawing only
  what changed, culling), never by making the thing in front of the viewer coarser.
- **The page gets out of the way.** Panels tuck, H clears them, and the world is the full window
  when walking.

## Rules that keep the numbers honest

- **Every number carries a confidence** (`src/measure.ts`): `documented` (a published figure),
  `assumed` (the type's or a sister vehicle's documented figure, taken for this unit; say whose),
  `derived` (computed from documented ones; say how), `estimated` (read off photographs, or chosen
  to look right). Never promote an estimate by rewording it. The simulator will refuse to depend on
  `estimated` values, so the label is load-bearing.
- **One place per number.** A dimension lives in a model script (in the drawing's units) and is
  quoted in `flight.ts` and the hardware's `.md`. Change all three together; each build prints the
  model's overall size, which must match what `flight.ts` says.
- **Model in the source's units.** Mercury drawings are in inches and the pad's in feet; the
  scripts keep those and multiply by `IN` or `FT` once. Soviet hardware will be in millimetres. Do not pre-convert.
- **Model the flight, not the type.** Freedom 7 is spacecraft No. 7: portholes, a latch hatch, a
  beryllium heat sink. Friendship 7 is a different model with its own folder.
- **Cite it.** A `documented` figure names its source: document and section, figure or page.
  `docs/sources.md` is the bibliography, including sources we know of but have not read.
- **Say what is simplified.** Each hardware `.md` ends with a list of what the model gets wrong or
  leaves out. Add to it when you cut a corner.

## A place is built once and dated

A site outlives a flight: Mercury-Redstone 4 flew from the same pad eleven weeks after Freedom 7,
and the Cape round it is the same Cape for a decade of flights. So a place lives under its nation,
`missions/<nation>/places/<place>/` (`cape-canaveral`, `tyuratam`): its pads' `SiteDef`s, and their hardware
as modules that know nothing of any flight, and a flight's `model/*.py` only chooses what
stood there on its day and how it was arranged. A later flight adds to the place and replaces what
had changed (a new gantry, a pad rebuilt, a car park paved); it does not copy it. When something
is built that did not stand there for every flight, record when it did (from, until, and how
sure) in the site's `.md`, so the next flight can tell what to keep.

## Adding a flight

1. Create `missions/<nation>/<programme>/flights/<flight>/` with the files above. Hardware that
   other flights will reuse (a booster, a suit) goes in the programme's `vehicles/` or `crew/`, a pad in
   its place (`missions/<nation>/places/<place>/`), each with its own `.md`; the flight's `model/*.py` imports it.
   Record where it flew from: if the site is new, add `places/<place>/<site>.ts` exporting a `SiteDef`
   (latitude and longitude in WGS 84 degrees, height above the ellipsoid, the bearing of the model
   frame's +X, the time zone kept that day, each with its confidence and source), set `site` in
   `flight.ts` from it, and state the computed Sun and Moon in the flight's README. Record the weather
   it stood under in a `weather.ts` beside `flight.ts` (types.ts: `DayWeather`: each layer of cloud, the
   wind, the visibility, at the station and hour nearest liftoff, each figure with its confidence and
   source), set `weather` from it and bake its map (`pnpm globe:weather`, which finds every flight with a weather.ts) and its air aloft (`pnpm era5:aloft`: `aloft.ts`, which weather.ts hands on as `aloft` and `hours`): the
   site's sky is drawn from it ([rendering.md](docs/agents/rendering.md), "The weather is a day's").
   Without one the flight stands under its place's default sky, which is an estimate.
2. In each model script, name every top-level node (`srlib.group`) for a part; those names are
   the `node` fields in `flight.ts`. +Z is up in Blender and becomes +Y in the viewer.
3. Give each part a `summary`, a `detail` and a few `facts`. Write for someone choosing what to
   look at: what it is, why it is the way it is, one thing they would not have guessed.
4. Append the flight to `missions/index.ts` (`pnpm model <flight>` finds its scripts by itself).
   A flight with only a vehicle (one model, `backdrop: 'studio'`) is complete enough to ship: it
   is in the Gallery, and its Launch site and Fly light up as they are built
   ([gallery.md](docs/agents/gallery.md)).
5. Add what you read to `docs/sources.md`.

## Conventions

- TypeScript strict; no framework. The UI is one class that renders from the flight's data.
- GLB materials are named in Blender (`shingle-rene41`, `tower-red`); the viewer keys on those
  names (`WORN` in `stage.ts`) rather than on mesh names.
- A setting's sky is its own scene and camera (`backdrops.ts`), drawn first, so it never shares
  depth with the model. The orbit setting (the sky from above the air, and in the reflections the Earth
  below at the flight's height, `heightOf`) draws no Earth of its own and is used by no flight at present:
  each stands at its place, whose globe is drawn all the way up. It is kept for flights shown in space.
- The page must work on a phone and a tablet: under 960 px wide (or 520 px tall) the data panel
  is a bottom sheet and the model keeps the space above it. Check 1280, 820 and 390 wide after
  changing `style.css`; nothing in the control block may be hidden at any of them.
- Parts leave as the hardware did. A part's `moves` (types.ts: `Move`) are swings, slides and
  drives, each on a named child node and each timed against the model's slider: platforms part,
  a structure rolls on its rails, a jib lowers, a truck folds its legs and drives off with its
  wheels rolling and steering. A slide or a drive that runs on something says what (`runs`: the model's rails, a
  road, the land; types.ts `Runs`) and stands on it at every instant, each wheel on what is under its tread
  (src/viewer/runs.ts; `pnpm test:wheels` holds every wheel within 5 mm of it), a rail wagon's bogies swung to the track under them (`runs.bogies`). The model builds each moving piece as its own node with its origin
  on its hinge, in the pose it has at the start of the slider or at the hatch; `lc-5.md` tabulates
  them. Say in the part's text which motions are documented and which are not. Hardware that moved
  at its own times on a model whose slider takes it apart (the periscope's door) has `clocked`
  moves instead, in seconds from launch: the model is built as it stood at liftoff, the gallery
  shows it so, and the launch site and the flight play them on the clock.
- A site has its own frame (at Complex 5, +X square to the rails on the blockhouse's side) and lies at an angle to the
  compass; a vehicle that was laid on its azimuth by turning its launcher stands turned in it (`rotationY`, worked
  from the azimuth: places/cape-canaveral/lc-5.parts.ts `launcherTurn`), and its pad is built turned to match. A place's scenery
  is given in latitude and longitude (or in the frame of the pad it was drawn round), laid out on the compass round the
  flight's pad and turned as one (`viewer/scenery/compass.ts`, `groundPlace`); the Sun is where it was: `src/world`
  computes it from the flight's `site` and `launch`.
- Every panel tucks away with the same chevron (title card, data panel, camera legend), H clears
  them all, and each of those choices, with Auto-orbit, is remembered between visits (`src/app/prefs.ts`).
  A new panel gets the same control and a `Pref`.
- A switch looks like one: `class="switch"` with `aria-pressed` puts a lamp before its name, lit while it is on. Passing
  notes (`ui.say`, "Find the vehicle") go in the one stack under the clock (`Ui.notes`), never placed by hand; what is
  drawn on the view (the path's labels) lies under the panels and keeps off them (`Ui.panels`).
- Icons, flags and emblems are drawn in `ui/icons.ts` alone: an icon beside its words and never instead of them (a switch
  keeps its lamp and has none), a flag by nation, an emblem by programme, and a Soviet programme's emblem says it is this
  site's mark, not a patch it had ([gallery.md](docs/agents/gallery.md), "Icons, flags and emblems").
- The flight deck (`deck.ts`, `cockpit.css`) is one for every flight: three panels, the navball and path in the left corner, the primary
  figures, the throttle, the G and B switches and the one action (Space) in the middle, the systems as bars and lamps on the right, their
  readings folded under Details (a chevron and a `Pref`); its keys fold to one line (steering, the time's pace and, on a coast, K, the warp to the next thing ahead: world.md), the rest behind Keys, what flies
  first. Its prompt is an instrument's line, a line or two with the whole of it in its title, not a paragraph; the diagnostics are away while it is flown. The throttle is one lever for every flight and every liquid engine (the arrows, Z full, Cut; sim/lever.ts `handRange`: the engine's
  own range, or the game's, estimated and said so, where it ran at one thrust); a solid's row says it burns until spent. Every key it shows is also a button that does what the key does (`data-do` a command, `data-hold` a key held
  while pressed, `data-press` the key itself, dispatched); only its panels take the pointer. It tells the stage how
  much of the view it covers (`Ui.covers`). A flight kind (`cockpit.ts` ballistic, `orbitdeck.ts` into orbit) supplies what differs
  as data (`DeckSpec`: figures, readings, systems, steps, extra keys); a new kind is a class on `Deck`, not a second deck.
  Fly is taken by hand: on every entry guidance (G) and the sequencer (B) are off (deck.ts `START`, one rule for every kind), and the
  player lights, steers, throttles, stages, cuts and fires; either switch, thrown on, has the record's guidance or sequence fly that part,
  and the mode line says which. Hold (Enter, on by default) is the vehicle's own stabilisation: with guidance off its control system keeps
  the attitude the hands leave it at, within its steering's authority, and the keys move it; off, the keys work the controls themselves. What the mission intended is shown, never done: the navball's flight director (the record's programme or
  steering law), the next step with the record's time and condition, the record's throttle on the lever. A key steers a launch vehicle
  flown by hand at a tenth of full throw (`FINE`, estimated: at full throw a hand on keys breaks the Redstone up). A kept run resumes with
  its own switches. The launch site's clock, the idle show and every batch run stay the record's.
- C is the camera everywhere: off foot it goes to the next rig there is as things stand ("The camera"), on foot
  between first and third person. Each has its own block in the legend. T is the look. M, on the flight deck, is the map
  (camera.md): the same camera pulled out to the whole path, the Earth turning under it; in it C chooses what it turns
  about, the vehicle or the Earth, and M again gives back the view it was taken from.
- The front page (`front.ts`; its words `title.ts`, the mark in `logo.ts`) is what an address that names
  nothing shows, and is no flight's: a main menu and the missions to choose from, over a picture of its own, the Earth seen from out by
  the Moon at the instant a person first left it, the camera going slowly out (`front/`; gallery.md, "The front
  page"). Left alone, that is the show and nothing else starts; after half a minute its words make way for the
  picture, and come back at a touch. Going in names the flight (`#<flight id>/gallery`; its launch site is
  `#<flight id>/site/<model>`, its flight deck `#<flight id>/fly`), so a refresh or a link comes straight back
  to that place, and brings the flight's page up under the picture, which is let go when the flight is there to
  be seen. The Space Race crumb goes back out by opening the page again at the address that names nothing
  (`home.ts`). V goes on foot as the crew from anywhere and back (the key that will board and leave a crew
  member in the simulator).
- Left alone inside a flight, the page shows that flight (`demo.ts`, the idle show): the clock runs the day
  round and the camera goes from one thing to the next with the panels away and a callout on each
  (`callout.ts`). Any touch ends it; a reload comes back to it. It reads only the flight's data, so a new flight is
  shown without being told how. Before any of a site is seen the scene is warmed (`Stage.warm`): every
  level of detail and both day and lamp-lit shaders are built unseen, then the canvas fades up.
- No key acts under the curtain but its own two. While something is loading and its curtain can be seen, `curtain.ts`
  takes every key at the window before any listener hears it (keys with Command, Control or Alt, and releases, pass),
  except Escape, which gives the load up and goes back to where the visitor was (its Cancel button does the same), and
  the sound's key, so sound can be put off before there is any (its switch on the curtain shows which). A new shortcut
  needs no guard of its own, and must not be given a way round this one.
- Shortcuts use only keys every keyboard has: letters, digits, arrows. No Home, End, Page Up or
  function keys (a Mac laptop has none).
- Every key is one table, `src/util/keys.ts` (`KEYS`: what it is pressed as, what it does, where): a listener asks it
  (`is`, `which`) and never compares a key itself, and the legends and the deck's buttons draw their caps and words from
  it, so the two cannot drift (`tests/keys.test.mjs` holds the page to that). A new key is an entry there first.
- The legend (bottom left, `legendMarkup` in `ui.ts`: one small table per rig) lists every key and gesture, its keys
  drawn from that table and its gestures written beside them. It is a "? Keys" tab until asked for, then the essentials, with the rest
  behind "More" by purpose; a row wraps and is never cut short. The line under it is diagnostics: loop rate, frames drawn, triangles, draw calls,
  and each model's level of detail.
- Selection has one rule: choosing a part flies to it; choosing an `inside` part also opens the
  cutaway, which closes again when the selection moves on unless the user opened it by hand;
  Escape or a click on nothing deselects and returns to the section's first view. With nothing
  selected a click on nothing does nothing: the camera is the user's.
- Views are framed in the part of the canvas the controls leave clear (`stage.framing.setInset`, fed by
  the UI's measurement): the camera tips where it stands so the pivot is in the middle of what is
  clear (`aimBelow`), and a view nobody has taken is framed again when the canvas changes shape.
- Small text uses `--faint` at the least, which is 4.5:1 on the glass. Do not go dimmer.
- `main` is protected by a ruleset: no force-pushes and no deletion. Work lands as a pull request: CI runs the check on
  it (lint, the tests, every flight, the build) in about five minutes, so nothing waits on a local run of it; rebase-merge
  when it is green. The browser suites are not in CI: run the ones the change touches, and say in the pull request which
  have and have not run. A change to the documents alone may be pushed directly.
- Conventional Commits. No AI attribution in commits.
