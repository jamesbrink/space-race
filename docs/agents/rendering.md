# Rendering — what keeps the picture right

Part of the agent notes: start at [AGENTS.md](../../AGENTS.md).

## Cutaway and what is inside

The vehicle can be sliced open. A model script lists the meshes that enclose something in
`SHELLS` and calls `srlib.mark_shells`; the viewer clips those (one quadrant, facing the default
camera) and leaves everything else whole. So when you add an interior, build it as its own mesh
and do not list it; when you add skin, list it. A part marked `inside: true` in `flight.ts` opens
the cutaway when selected. Interiors are built only at detail 0.75 and above (`srlib.interior()`),
so a distant level of detail does not carry a pilot and plumbing nobody can see.

## Windows are openings

A window is glass over a hole, with the real thing behind it. `srlib.bore` cuts a round hole
through skins (it divides the faces round the hole and removes those inside; a boolean would treat
a lathe with bulkheads as a solid). Frame the hole with a bezel or sleeve that overlaps its rim.
Name the pane's material `glass...` and the viewer makes it a clear pane. Only where nothing is
modelled behind (a lower level of detail, a distant building) does a dark `window-void` stand in.
A helmet's visor is `glass-visor`: drawn as dark smoked glass (`VISOR`, half seen) where the model's own material is
opaque (the Mark IV's, the SK-1's, the Berkut's), and as a clear pane at the model's own opacity where the model blends
it (the G3C's, 0.14: `visorOf`), so the face, the earphones and the microphones are seen through it.

## An inside to sit in

A model whose inside is somewhere to be (`ModelDef.cabin`) keeps to a few names so the viewer can work it without
knowing it: a `Seat_...` empty at the eyes, `Gauge_...` needles with their origins on their pivots and their scales
in their extras, `Tele_...` lamps each with a material of its own, `Ctl_...` controls, a screen for a periscope
(the table is in `missions/usa/mercury/vehicles/mercury-cabin.md`). A face is drawn by the script that builds the
dial, from the same scale the needle is given. Things stacked on a panel (face, needle, hub, glass, bezel lip) are
each 0.05 in or more apart: the clearance rule is 1 mm, and a needle's material is single-sided so only its front
is held to it. An instrument's cover is the blended material `crystal`, not `glass...`: a `glass` pane is a window,
and is offered to be looked through. What is under a `within` node is lit as indoors (simulator.md). The viewer's
lights inside a model cast no shadows, and cannot: every shadow map is one more texture for every lit surface in the
scene, and the ground and the globe are at the GPU's sixteen already (a shadow-casting cabin lamp stopped both from
compiling). A cabin's shadow is therefore the build's: `tools/blender/cabin_shade.py` casts rays in Blender (each
cabin says what is shaded, by which lamps and through which openings: `mercury_cabin.shade`, `vostok_3ka.shade_cabin`,
`voskhod.shade`) and keeps the result at the vertices in a colour attribute named `Shade`, the only one
`srlib.export_glb` exports. It is a figure for each lamp alone and one with them all out, in one colour: red, green and
blue a lamp each in the order of `ModelDef.lights` (one lamp: its figure in all three; two: their mean in the blue),
alpha with them all out (how open the point is, and how much of what lets light in it sees); each shaded mesh names its
lamps in its extras (`shade_lamps`), and tests/flights.test.mjs holds them to the lights' fittings in order. Read as a
colour it would tint, so it is read so wherever such a model is drawn (`viewer/shade.ts` `shadeBy`: the cabin, and the
Lineup as built): `mix(shade.a, dot(shade.rgb, uCabinLamps), uCabinLit)`, with `uCabinLamps` each lamp's share of the
strength that is lit (they sum to one) and `uCabinLit` the share of the whole that is lit, which the lights' switch
moves (`CabinDef.lighting`); and the indirect light (the sky's tenth left indoors, what metal mirrors) is taken toward
the lit lamps' colour by `uCabinTint` (white for lamps lit as built). The figure is the lamps' reach (and, with them
out, the openings'), so it scales the lamps' light and the indirect light, diffuse and mirrored, after the light is
summed (the indirect by none of it while the model is cut open: how open a point is was cast with the hull whole, and
with the hull cut away it is the wrong figure for the room's light, `uCabinKept`), and never the Sun's direct light, which has its own shadow maps:
`shadows.ts` keeps the Sun's turn of the light loop apart for a material that defines `CABIN_SHADE`. Darkening the
colour itself, as it once did, darkened the Sun's light with it: a console in full sun in the Gallery's cutaway was
near black, and the Sun's shadow there measured twice as grainy (`pnpm test:seat`), the darker frame's own rounding.
So three things light a cabin's inside: its own lamps, shaded by the bake; the Sun, shaded by its own maps; and,
only while it is cut open, the room's light: the indirect, and the room's own lights (the studio's rim, kickers, fill
and the lamp over the viewer's shoulder), which have no shadow map, so that nothing but this rule stops them at the
hull. That holds for every material a `Cabin` dresses as indoors, baked or not (`shade.ts` `insideBy`; the light
loop keeps those lights apart for a material that defines `CABIN_INSIDE`): closed, the room's lights give it nothing;
cut open, all of their light, as the indirect keeps none of the shade then (`uCabinOpen`, `uCabinKept`). A
closed cabin in the Gallery was otherwise lit grey through its hull by the rim and the kicker. tests/cabin.test.mjs
holds the shader text to all of this. So switching the lamps, to red, to one of them, or to a dim duty
light, is uniforms and the lamps' strength and colour: each lamp's shadow is its own, no light is
added or taken away, and no shader is built. The channel costs nothing: the colour had four parts already. Another
bulb in the same fitting (Gemini's red) is shaded as its fitting is; a cabin of more than three lamps would need a
second attribute.
A mesh that is seen through (`glass...`, `crystal`) is not shaded: its alpha is its own. What carries the shade is
indoors wherever it hangs in the model (a hatch's inner face), and everything seen from inside carries it unless it
is a lamp, a gauge's lit face, a pane or something named: a mesh left out of it is lit as outdoors, because its
material is no longer the one the shaded meshes share (a colour of four parts is another variant of it), and in a
dark cabin it is a bright line (Gemini's cone frame seen past the hatch sills). What is narrow and hangs on something
else (a curtain a third of an inch off its wall) takes its figures from what it hangs on (`cabin_shade.bake`
`joined`): asked from itself it came out lit along a wall in shadow. A shadow's edge is as fine as the vertices are: broad
surfaces are cut every inch and a half, shaded from every part of a lamp and evened between neighbours, and a ray
from one starts clear of what is fastened to it, or a vertex under a clip is a blot. To look at a cabin without the
browser, a model's stills can be taken from its seat (`srlib.render_preview`: `seat`, `look`, `lens`, `lamps`, `hide`).

## No flicker

Two faces in the same place flicker: the depth buffer cannot tell them apart and picks a
different one per pixel per frame. Three things stop it, and all three must stay true.

- **`srlib.check_clearance` runs on every model build and fails it** if two parallel,
  same-facing faces are under 1 mm apart, nought included, printing the two meshes and where. (Until December 2026
  it cast its rays from a hair off each face and away from it, and so never saw a face lying exactly in another: a
  duplicate, two boxes sharing a side. Over a thousand such pairs had been built into the committed models.) Fix the geometry:
  sink a fitting through the skin (so its hidden face is well inside) or stand it off by more
  than a millimetre. Do not pass `--allow-clashes`. Faces that cross at an angle are fine, and so
  are single-sided faces back to back; double-sided materials are held to the stricter rule, so
  use `double_sided=True` only where both sides are really seen.
- **`Stage.fitDepth` fits the near plane to what is there, every frame, whatever the rig**: it stands at half the
  way to the nearest thing drawn in the scene's depth, so depth resolution stays under a third of a millimetre across
  the pad and is millimetres at the ground from 20 km up (with the plane 15 m from a free camera up there, one step
  was 1.6 m and the pad's slab fought the ground under it). Do not give the camera a fixed near plane, and do not
  guess it from what the camera turns about. What is asked: the ground or the sea under the eye; the flown vehicle,
  what it has shed and its parachutes; and, in `Pipeline.uncut` (stage/pipeline.ts), the nearest solid surface (the walker's `Solids`) and
  the nearest plant (`Setting.plantsClear`), with the plane's corner kept short of them, so what the camera passes
  is not sliced (`pnpm test:camera`, "the near plane cuts nothing"); a mesh with no hierarchy yet is taken as its box
  and its hierarchy is made in time to spare (`growTrees`), never in the frame that first comes near it (the capsule's
  were once made as the chase view came in on it at separation). It comes in at once and goes out over a quarter
  of a second. Anything new that is drawn in the scene's depth and is in none of those (not a model, not the
  place, not a plant) must be asked there too. Following a vehicle the plane cannot go out (the vehicle is 30 m
  off), and the site far below is drawn in steps of centimetres to decimetres.
- **Nothing lies close above the terrain.** Depth interpolated across a triangle kilometres long
  is coarse: concrete 6 cm above such terrain flickered. So the terrain is finely divided (`land.ts`:
  half-metre cells near the eye, never more than 64 m), it sits 12 cm below the pad's surface (the pad's `grade`, SiteDef, and `GROUND` in
  the site's builders: the pads and roads were at grade; a pad on a stand has its deck's height there instead), and anything standing on the ground goes down past that (`FOOTING`
  in `site.py`). Change the two together and rebuild the pad and the place.
- **A mesh without a `normal` attribute is flat-shaded.** Three decides that by the geometry, whatever the shader
  writes: the land's patches have none, so each triangle is lit by its own plane unless the site's `LandSpec` asks
  `smooth`. Both sites do: Tyuratam's graded slopes showed every cell as a facet, and the Cape's thickets' roofs were
  lit triangle by triangle, a hard-edged facet in each crown near the eye; smooth, they are domes, and nothing the
  facets gave is missed (the stills of November 2026, at eye height among the thickets and from 300 m, in both looks).

- **Far off, parallel faces need centimetres, not a millimetre.** Seen from 150 m while the
  camera is close to something else, faces under about 5 cm apart fight. Scenery that is looked at
  from across the site (another pad's slab and its joints, a far track's rails) keeps that much
  between parallel faces, or sinks one through the other.

- **Laid on the ground: layers are told apart by name, at any distance** (`viewer/laid.ts`). Where the near plane
  cannot go out (a vehicle followed 30 m off, the site kilometres below) one step of depth is more than the 12 cm
  between a slab and the ground, and far more than the millimetres between a slab and what is marked or painted on
  it. So those are drawn a fixed number of depth steps apart by the GPU's polygon offset: the setting's floor 4
  steps further, and 2, 4 and 6 steps nearer a material named `concrete-stain…`, `concrete-scorch…` (surface.ts's
  marks), and `…-joint` or `paint-line-…` (what is laid or painted over slab and marks alike). No vertex moves, so
  nothing shifts or gaps; close to, the allowance is a fraction of a millimetre. **A model that lays something flat
  on a surface names its material by that rule** (or the list in laid.ts grows by a class, never by a flight).
  Measured with the near plane pinned at 16 m, straight down, eye moved 2 cm a frame, pixels a frame that change
  and change back: from 20 km 74 to 2, from 40 km 41 to 0.4, from 10 km 45 to 5 (cel: 46 to 3, 18 to 0.4, 54 to 7).
  `sr.stage.layered = false` draws them where they are, for measuring. The offset is the frame's alone: three draws
  a shadow map with a depth material of its own, which takes nothing of the surface's offset (counted: of the 1000 to
  1200 draws into each of the Sun's three maps none is under a polygon offset, layers on or off; the eight that are,
  are the frame's), so a shadow is cast from where the surface is and the maps are the same either way.

`pnpm test:flicker` checks the result in a real browser: every model, every view, six
directions, looking for patches of pixels that swap when the camera turns 0.005 degrees.
`--shots <dir>` writes a map of any it finds. Run it after changing a model or the renderer.

## What every model is held to

The GLB is what is drawn, so the GLB is what is checked: `tools/model-audit.mjs` reads every committed model at
every level of detail back from its file (`pnpm models:audit [regex]`; `--dir` for a build written elsewhere,
`--json` to keep the finding), `tests/models.test.mjs` fails `pnpm check` and CI's `models` job on any finding,
and `build-model.mjs` runs it on what it has just built. Nothing is let through by a list: a model is fixed in its
script.

- **No two faces fight** (`z-fight`): the clearance rule above, read from the file and so after the export, the
  join and every coarser level. Two faces on different layers of `laid.ts` are the GPU's to keep apart and pass.
- **No face is turned over, no piece inside out** (`winding`). A single-sided material draws a face from its front
  only, so a face turned over is a hole and a closed piece inside out is seen through: within each mesh, welded at
  10 microns, every edge two faces share is walked one way by one and the other way by the other, a closed piece
  encloses a positive volume, and no face's normals all point against its winding (lit from behind). A mirrored
  node is read as the page draws it.
- **Nothing is see-through but glass** (`see-through`): a material that blends, cuts by alpha or is less than opaque
  is a `glass…` pane or an instrument's `crystal` (`SEE_THROUGH` in the audit), or it is a fault. A clear thing is
  named as glass, and drawn as glass.
- **Every level is there, the same size, and worth sending** (`missing-level`, `level-box`, `level-not-coarser`,
  `level-thin`): `.lod1` and `.lod2` beside every model, each with no more triangles than the level above, its
  box within 5 cm or 2 % of the full model's, and a model of more than 20,000 triangles keeping at most 70 % of them
  at level 1 and 45 % at level 2 (`THIN`; a pad's handrails stay at level 2 as a top rail: a rail against the sky is the
  one thin thing an outline shows, and dropping it measured over the levels' pixel allowance). A phone draws everything not near from those levels: a level that kept
  nine tenths of a pad's triangles cost it nearly the whole pad from across the site.
- **No NaN, no empty mesh.**
- **No two models fight where they stand together** (`tools/site-audit.mjs`, `tests/sites.test.mjs`): each sited
  flight's models put together as the page stands them when the site opens (the vehicle on its pad, the pad in its
  place, the neighbouring complexes), and the per-model rule held between them.

`pnpm models:sheet` (`tools/model-sheet.mjs`) puts every model on one page to be looked at: each level from
several sides as drawn, again with every back face painted red (a turned face, an inside-out piece and a hole in a
single-sided skin show at a glance), and, given an audit's `--json`, what it found marked on the model.

## Drawn from the eye

The GPU's floats step in 1 mm at 10 km and half a metre at the Earth's radius, so nothing is drawn
where it is (`viewer/origin.ts`). Positions live in doubles in JavaScript, in the scene's frame,
which is fixed to the Earth (today the site's): `position`, `matrixWorld`, a ray's hit, a box, at
every moment the page's code can see them. `Origin.draw` moves the whole scene by minus the eye for
the draw only, so every matrix uploaded is relative to the eye, then puts it back; it also moves
what three keeps in the scene's frame between draws (the cutaway's planes, each shadow's lookup,
a hemisphere light's direction). So:

- Read and write positions as they are; nothing outside the draw needs converting.
- Code that runs during the draw (`onBeforeRender`, a pass) sees eye-relative world matrices: put
  them back with `absolute()`.
- A shader that wants a position in the scene's frame from `modelMatrix` or `cameraPosition` adds
  `uOrigin` (as `surface.ts`'s grain and `air.ts`'s fog do); a position in an object's own frame
  needs nothing. `uOrigin` is declared in three's `common` chunk and given to every built-in
  material, so a shader patch uses it without declaring it (a second declaration will not compile).
- `sr.stage.pipe.origin.enabled = false` draws the old way: the two must look the same (checked from
  fixed views, frozen: a few dozen pixels in 640,000 differ, by one level, from rounding).

## Drawn last

**A line held at a least width in pixels (a parachute's lines) and an instrument's line drawn over the scene (the
predicted path) are in no buffer the frame is made from**: they write no depth and are drawn after everything, over the
fire and smoke, the clouds, the air, the outline and the glow, into the canvas (overlay.ts `drawLast`), hidden by the
scene's depth and by as much of the march's cloud as lies in front of them (the cloud pass's `laid()`). In the scene the
parachute's lines wrote depth while they let most of the pixel through, so the clouds and the air laid over the frame
were left out under them and they came through cloud as threads of bare sea (GitHub issue #1); drawn under the clouds as
a veil, the path had the cloud behind it cut by as much as it let through, so its faint edge and glow over cloud let the
ground through in dashes (#7). Whatever is drawn last is tone-mapped by its own material (`tonemapping_fragment`,
`colorspace_fragment`) and built for the canvas in `Stage.warm` (overlay.ts `compileLast`). `pnpm test:chute` and
`pnpm test:path` hold it.

## The predicted path

The path (`viewer/path.ts`, its numbers in `viewer/pathline.ts`) is an instrument's line drawn over the scene, and its
rules are the screen's, the same for every path, never tuned to a flight:

- **Sampled for the eye.** The prediction is a curve (points with velocities, the cubic between them); each time the eye,
  the instant or the prediction moves it is cut into chords until none strays more than `ERROR_PX` (0.35 px) from the
  curve as seen from the eye, starting from multiples of a power of two seconds so the chords stay put as the clock runs.
  A piece is halved 24 times at most, or to an eight-thousandth of a second where that is more (`FINEST`): a line of days
  begins in pieces of hours, and the chord by the eye in the seat, which on a line of six hours was cut to that, was left
  at 3 ms, 24 m, and strayed 1.2 px.
- **A width on the screen, narrower with depth and never thin**: each chord is a quad pushed out across its own
  direction as projected (never a direction in the world, which near the eye projects to anything) and mitred to the
  next. At the vehicle it is its full width and strength; the deeper into the view it goes the narrower and fainter it
  is drawn (pathline.ts `depthOf`: by the logarithm of the distance from the eye, from the vehicle's to the furthest the
  line goes, down to half the width and six tenths of the strength, `DEPTH_THIN`, `DEPTH_DIM`), its core never under a
  pixel across: a line under a pixel wide breaks into dots. One width and strength from the vehicle to the limb gave the
  curve no depth. A path seen from near its own plane (an orbit from the chase view pulled back, a lob from behind) is a
  line that goes away, turns within a few dozen pixels and drops into the horizon; with nothing to say that the leg
  going down is the far side of the curve, thousands of kilometres off and going over the Earth's shoulder, it read as
  a line taking a right-angle turn at the horizon (its owner's words). The geometry was right, and is unchanged.
- **Never at the eye**: each chord is cut at a plane just past the near plane in the vertex shader, and fades in over the
  next doubling of the distance; nothing behind the eye is ever a vertex.
- **Behind the Earth to a pixel**: the globe's ellipsoid (WGS 84) is tested for every pixel of the ribbon in the view's
  own frame, worked out in doubles (stretched along the pole it is a sphere, pathline.ts `limbPx`), so the line ends at
  the limb however long its chords; it is faded over the pixel and a half before the limb, so a line that comes down
  to the ground behind it is gone before the globe's depth, which there is nearer than the line by little more than the
  1 % the line is drawn nearer by, can cut it in steps.
- **Over everything, hidden by what is in front of it**: drawn last (above), tested against the scene's depth in its
  fragment shader, under the march's cloud in front of it and over all cloud behind it. The smoke is marched as far as
  the scene's depth, which the line does not write: drawn with the scene, the line lay under the smoke behind it, and
  through the pad's dust and the trail it came out pale and in pieces.
- **Ahead of the vehicle, never behind it**: the line starts at the vehicle every frame, laid out in the frame it is
  drawn in from where that frame has the vehicle (`Stage.beforeDraw`: laid after the draw, it started where the
  vehicle had been a frame before, 130 m behind a ship in orbit), whatever the age of the prediction under it (an orbit the clock has outrun is drawn from the same curve whole turns on, pathline.ts
  `turnsPast`); a path once round stops short of coming back to the vehicle, below both horizons (`overHorizon`,
  `tailOf`), and goes out before it stops; no end is cut square but one that meets the ground at its ring. The line
  flown is not drawn from near the vehicle, and from far out is a thin cool grey with no glow, named beside the
  path's figures.
- **Clear of the vehicle by the screen**: nothing within a gap of its middle (a little more than half its length, and
  3 px), then in from nothing over the vehicle's length, or 40 px as seen at it where that is more: the
  same at every zoom, so it is seen to leave the vehicle and is never a hole round it.
- **Carried with the flight between predictions**: under thrust the flight leaves the curve on show within a frame or
  two, and a prediction comes three or four times a second. So each frame the curve on show, and the one it is eased
  from, is drawn moved by how far the flight has left it (pathline.ts `departure`, `carried`: by its place's part, and
  by its velocity's part for every second on, which is where a coast begun again from the flight lies to the first
  order), its markers and its ring with it. The line then goes with the vehicle continuously, and a new prediction
  moves it only by what the first order leaves out. Drawn where it was predicted until the next came, and eased to
  that, the line stood and lunged with every prediction, and from a camera that goes with the vehicle it shook back and
  forth along itself: a point of it a minute ahead turned back on the screen 19 times in four seconds of Friendship 7's
  sustainer burn at life's rate, and 28 times at T+100 (none, carried). A path flown under guidance to its cutoff (K) is
  held to its programme instead and is not carried. The first order holds only near the curve: a flight that has left a
  coast on show by more than `PIN_FAR` (20 km) is on another path (a burn the clock ran through within a frame at hours a
  second: Apollo 10's injection to the Moon, passed in one frame at 100,000 times, left the parking orbit's curve 16,000 km
  and 3 km/s behind, and carried, the line bent as that orbit does and 295 px of it lay behind the vehicle), so that curve
  goes and nothing is drawn ahead until the next prediction is made (path.ts `leftBy`). Far out that is a thousandth of
  the vehicle's distance from the Earth's centre where it is more (`PIN_SHARE`, `pinFar`: 150 km at 150,000 km): on rails at
  a million times a prediction is hours of flight old before the next, and the run's physics and the predictor's part by
  tens of kilometres over that on a coast to the Moon, the same path; at 20 km the line was let go of the vehicle and drawn
  35 km off it, behind it from the chase view (`test:path --deep`, Apollo 8 and 10 at a million times). A line drawn as it lies among the
  stars is turned with the Earth to the scene's instant, the sample's (path.ts `turnAt`), as the vehicle and the globe
  are, and never to the instant on the line the vehicle was found at, which the search for it moves: that search took its
  slope with the Earth's turn held and its place with it turned, so each step went further off, and the line swung about
  the Earth's axis by the Earth's turn in the seconds it was off (21 km a second of it at 300,000 km). On Apollo 8 past
  T+140000 it lay 30 to 254 km off the vehicle, swinging with the day as the small difference between the stage's own
  placing of the vehicle and the path's (up to 166 m, with the day's period: what the pin takes up) set the search off;
  turned to the sample's instant it lies within that 166 m (measured in the page at 100,000 times from T+120000).
- **The frame is the path's own** (pathline.ts `drawnIn`, path.ts `frameFor`), never a flight's or a phase's. A path
  that comes down before the Earth has turned an eighth of a turn under it (`WOUND`, three hours, estimated: a lob, an
  ascent cut short and a return from a low orbit are well within it) is drawn over the ground, where it comes down, with
  its ring. Any other (it goes round, runs out its time, passes the Moon, leaves the Earth, or comes down days from now)
  is drawn in the navball's frame (O), but as it lies among the stars on the map and wherever it reaches beyond the
  stationary radius (`STATIONARY`, 42,164 km, derived from the Earth's GM and its turning): out there the ground turns
  under a path faster than the path goes round, and a line drawn over the ground is the Earth's turning and not the path.
  (Drawn over the ground whenever it was not once round, as it was, a coast to the Moon and the record's line beside it
  were three rings spiralling round the Earth, one for each day.) A path drawn among the stars that comes down has no
  ring on the ground: the Earth will have turned under it by then, and its mark says how far from the pad. The record's
  line and the line flown lie in the frame the prediction on show is drawn in; drawn over the ground, the record's line
  stops at the stationary radius, going out before it, for the same reason (`layRef`, `leavesAt`); with nothing
  predicted, on the map, what is drawn is drawn among the stars if any of it reaches beyond that radius (`bareHigh`).
  Simplified: the frame changes at once where the path crosses either rule (a fall from far out, three hours before it
  comes down), eased over the 0.3 s any new prediction is, not turned continuously from one to the other.
- **On the map** (the `map` rig, camera.md; `PathHost.map`): the same lines by the same rules, with what a view of the
  whole Earth needs. The path is drawn whatever its switch (J) says. An orbit is drawn as it lies among the stars
  whatever the navball's frame (only a path that comes down soon is still drawn over the ground, where it comes down:
  above), and
  whole: on past the curve's end along the stretch already flown, a revolution later, moved by what the curve's two
  ends differ by (the Earth's bulge turns the orbit a little each time round), less and less of it toward the vehicle,
  so the line neither steps where the curve ends nor misses the vehicle where it closes. What the Earth hides is drawn
  at three tenths (`BEHIND`: the Earth's own depth is not asked there) instead of ending at the limb. The line flown is
  drawn from any distance. The vehicle has a marker of its own, by the flight's callsign, and so has everything else
  that flies in the run (viewer/ascent.ts `others`: what the vehicle has let go that flies as a body of its own, and
  the flight's target), each with a line in a blue-white of its own: the way it came (replayed from its own flight, the
  last revolution or so) and, from above `OTHER_AIR` (120 km, estimated), the way it goes, a coast under gravity alone
  to where it comes down to that height, once round, or two hours. Lower, the air decides where it goes, which is its
  own flight's to say (sim/shed.ts) and is not predicted here: it has no line ahead. The Earth's outline is drawn
  (`LIMB`: the circle in which the cone from the eye touches a ball 40 km over the equatorial radius), because its
  night side is black on a black sky and an orbit over it otherwise reads as a line hung in space beside a crescent.
  The map's own markers are places: their glyphs are drawn wherever they are in view, their names where the layout has
  room for them. With nothing predicted (down, or on the pad with guidance off) the map still shows the Earth and its
  outline, the vehicle's marker, the line flown and the record's line: none of them needs a prediction (path.ts
  `layBare`; standing on the pad the stage has no vehicle that flies to give, and the marker stands where the flight is).
  **The Moon is on the map where it is** (`layBodies`), for every flight, once the eye is far enough out for it to be a
  place on the map and not a direction (from 0.3 of the Moon's own distance from the Earth's centre, wholly from 0.4:
  `BODY_FROM`, `BODY_FULL`, estimated): its marker by its name and its outline to scale, in the pale grey of its own
  ground, at the place the prediction's gravity takes it to be (core/gravity.ts: DE440's where it is loaded, else Meeus's,
  40 km of it). Where the path on show passes it (sim/predict.ts `Pass`) the passing is marked on the line by the Moon's
  name with the height over its surface and the time to it (a chip when it is off the window; the path's figures have a
  row for it), and the Moon's own way from now to then is drawn with its outline where it will be, so the path is seen
  to go to where the Moon is going and not to where it is. Once the Moon itself is drawn there (the flight scene's body:
  "The Moon in the flight scene") and is more than 4 to 8 pixels across, its outline where it is now gives way to it
  (`PathHost.moonCovers`); the marker, the outline where the path passes it and its way there stay. **Near the Moon the line is drawn about the Moon** (path.ts `Lunar`, `aboutOf`,
  `aboutShift`; pathline.ts `aboutWeight`, `Knotted`, `crossingsOf`), for any flight whose vehicle is in the Moon's
  sphere: the plan's own where its gravity changes centre there (`GravityDef.sphere`, the guidance computer's
  `RSPHERE`), else Laplace's (sim/predict.ts `sphereOf`), the sphere the warp names. The stretch of the line inside it,
  from where the line flown came in to where the line ahead goes out, is drawn where it is from the Moon as the Moon is
  now (each point moved by the Moon's way from its instant to the scene's), so an orbit of the Moon closes round the drawn
  Moon and a pass of it is a curve round it, where drawn about the Earth among the stars the one was a coil along the
  Moon's way and the other a swing beside where the Moon will be; outside it, the line is drawn about the Earth as before,
  eased from the one to the other over `ABOUT_EASE` (six hours, chosen) either side of the crossing, so it bends and never
  breaks. The line flown and the record's line are drawn by the same rule, the record's cut again as the Moon moves. Its
  apsides there are the Moon's (`apolune`, `perilune`: heights over its mean sphere, the Earth's apsides inside the
  sphere let go, and a pass that is a perilune marked as that), and the line ends short of coming round as an orbit's
  does, by the sweep round the Moon's centre (`relativeTo`, `endOf`). Where the path crosses the sphere it is marked
  ("Into the Moon's sphere", "Out of the Moon's sphere"), and a path that comes down from beyond the stationary radius is
  marked where it comes down through the mission's entry interface where its record names one (`PathSource.entry`), with
  the speed there. The Moon hides what of every line is behind it (`uMoon`: the ray from the eye passes inside its
  sphere first, by the Earth's rule, faint on the map where the Earth's is), its own outlines excepted. The Moon's place
  for all of it is the prediction's gravity's, kept as knots an hour apart (within a centimetre of it: tests/pathline).
  On the map about the Earth, a path that passes the Moon is fitted with the Moon taken in, where it is and where the path
  passes it. Simplified: the other things that fly are still drawn about the Earth near the Moon; the flown line inside
  the sphere is drawn about the Moon only as far back as it is kept (`FLOWN_SPAN`); an entry interface is marked only where
  the record gives one (Apollo 7's today, whose orbit never reaches the stationary radius, so no flight shows it yet).
- **The record's flight is a line of reference, there from the pad** (`viewer/pathref.ts`, path.ts `layRef`): the run
  the record itself makes of the flight (sim/run.ts `recordOf`, or the deck's own, `PathSource.intended`), for a flight
  flown by hand to be held to. One rule for any flight, from the run's samples and events alone.
  - *Its look*: a thin core (`REF_CORE`, 0.9 px against the prediction's 1.3) in a magenta of its own (`plan`: the
    colour a flight plan's course has on a navigation display, and nothing like the amber, the grey, the blue-white or
    the Earth under it), cased in ink so it reads over cloud and sea, with no glow, and dashed; in the cel look a flat
    core with an ink edge. The dashes are cut in the record's own seconds, a power of two of them chosen at each pixel
    so a dash and its gap are about `REF_DASH` pixels wherever they are seen from, each octave faded into the next: they
    stand in the world, never crawl along the line as the eye moves, and never cut or leap as it zooms.
  - *Where*: in the frame the prediction on show is drawn in, so the two lie against each other (an orbit as the
    prediction's is drawn: among the stars on the map); with nothing predicted, over the turning ground. From
    `REF_BACK` (40 degrees round the Earth) behind the instant on show, which is all of a lob or an ascent and an arc of
    an orbit, to where the record ends or has gone once round less what the prediction's own line stops short by
    (pathref.ts `windowOf`), going out before that. What the flight has passed is drawn only from far out and on the
    map, as the line flown is. The depth rule and the map's are the path's own (narrower and fainter with depth, by a
    depth of its own so the prediction beside it does not change it; three tenths where the Earth hides it); the
    vehicle's clearance is the path's too. It is nearer than it is by 5 cm at most, not a hundredth: standing on the pad
    it runs up through the vehicle from its middle, where no clearance applies (nothing flies), and the vehicle's own
    skin must hide it.
  - *It does not move*: its curve is made once (a few hundred points kept by curvature, `referenceCurve`: where the way
    turns 3 degrees or the speed changes a tenth, at every engine event, and wherever a sample let go would lie over
    2 m off; at most 4,096, 1,024 chords drawn), its chords are cut between instants on a 64 s grid and again only when
    the eye moves (or, among the stars, the Earth turns), and how much of it is drawn follows the clock in its shader.
    Nothing of the live flight or its prediction reaches it (`pnpm test:path` holds it to the millimetre from the pad
    into a flight by hand).
  - *Its events, sparingly* (`recordMarks`): only what lights or stops an engine, taken together within 20 s and named
    by what the run does there (under the launch vehicle's power before and after: Staging; before and not after:
    Cutoff; lit in a coast: Retrofire if the run then comes down, else Burn, and where such a burn ends is not
    marked), the next highest point ahead (`apsesOf`) and where it came down. A small open diamond and thin words in
    the line's magenta, never a chip, laid out after everything of the prediction's and round it (path.ts `layout`:
    what is laid already is in their way as a panel is), and fewer the smaller the record's line is on the screen, by
    the same ranks as the prediction's own.
  - *Its switch* is the path's (J), and on the map it is drawn whatever that says, as the path is. The key beside the
    navball names it while it is drawn.
  - Simplified: a strap-on or a tower let go with no engine event of its own is not marked; `REF_AIR` (120 km) and
    `REF_AFTER` (60 s), by which a burn is called a retrofire, are estimated; a record whose own run misses the
    published figures (sim/misses.ts) is drawn where the run goes, not where the flight went.
- **Predicted again only when it would be seen to move**: a prediction is worked in slices of 1.5 ms a frame, the path
  put at its own instants in a slice of its own; the curve on show stands while a prediction made again from the
  flight would lie within half a pixel of it wherever it is drawn (path.ts `holds`: the flight's departure from the
  curve, its place and three times its velocity's over the time ahead), so a coast is not worked again and a burn is.
- `tools/path-test.mjs` (`pnpm test:path`) holds it in the page, at 1280, 820 and 390 wide: from the vehicle, no chord
  over 1 px off (the line ahead and the line flown), no dots or fragments, no sheet, nothing jumping between frames;
  the line first drawn ahead of the vehicle along its motion, within its clearance, nothing of it seen drawn behind
  the vehicle from near it (from far out, nothing behind it nearer than 1,000 km), no far end cut square, every frame
  of a run at life's rate and at ten and a hundred thousand times it, in Surface and in Orbit; the line flown never
  drawn from near the vehicle, and owed from far out behind every flight that has flown a minute (an orbital deck's
  from its run's own samples, `PathSource.track`), chips off the panels and pointing at their places, the apsides where the path's radial speed
  changes sign; the map taken from the chase view at every third instant (the map's view, all of the line ahead in the
  window, the path drawn with its switch off, an orbit among the stars and whole, closing on the vehicle, the vehicle's
  marker on the vehicle, a line and a marker for every other thing that flies, the Earth's outline, and the chase view
  given back); the instants are the record's flight's, flown with guidance and the sequencer thrown on by the deck's own
  G and B before the ignition (Fly is taken by hand, deck.ts `START`), and one the flight has not reached, short of
  where it comes down, fails; and each flight taken over at seeded instants and flown by scripted hands (G and B thrown
  off again), then run on to its end against where the path said (one that breaks up is held to where the path had it
  as it broke up, and must then show no path; one that stays up, to where the path has it as far ahead as it goes; a
  stage lit again in orbit is cut after its minute, as a spacecraft's burn ends by itself). It is deterministic, and is never
  made looser to pass: each instant is reached exactly (the clock put forward a deck's five seconds at a time, or a
  frame's worth of the rate asked for, never by the wall's clock; the deck flies in whole ticks, so the flight there
  is the same however it got there); every view is taken up from the far one, so what was looked at before does not
  carry into it (a rig takes up a view near it as it stands); what is drawn is measured with the stage frozen
  (`Stage.frozen`: the vehicle drawn where the flight is, nothing kept of an earlier frame, the camera where it is going
  at once as with motion off, the sky drawn but its stars held back, since a pixel-wide point moves from pixel to pixel
  at a nudge of the camera) once the prediction on
  show is the one for that instant, its ease over and the line sampled for the camera as it stands; and the line's
  motion as the clock runs is measured on a page clock that gives every frame a sixtieth of a second
  (`performance.now` and the frames' times, switched on round the measure), so a loaded machine sees the frames a fast
  one does. Its pages run four at once (`--jobs`). The line flown is measured drawn in the line ahead's colour and
  strength (`FlightPath.flownAsAhead`): the same geometry and rules, told from a bright scene by the same threshold,
  which its own thin grey, half-strength drawing over white cloud is not; the markers' glyphs are hidden with the page
  while the line's own pixels are counted, since over the line they cut it into pieces.

## Drawing only what changed

`Stage.frame` skips the draw when nothing has changed: the camera has not moved and nothing set
`dirty`. Scenery that moves by itself (surf) is redrawn twelve times a second. So anything new that
changes what is on screen must set `this.dirty = true`, or it will show up late. The shadow map is
likewise drawn on demand (`shadowMap.needsUpdate`): set it when something that casts a shadow moves.

## Nothing that is not a number

The frame is half floats and the bloom reads every pixel of it, so one pixel that is not a number
is a black frame: the bloom spreads it over the whole picture. A shader that writes to the frame
must not be able to make one. The frame is multisampled, so a varying is extrapolated past the edge
of its triangle at a pixel the triangle only partly covers: `1.0 - vT` is a hair under nothing
there, and `pow` of a negative number is not a number (this was the attitude jets, jets.ts). So:
clamp what goes into `pow`, `sqrt` and `log`; write a square as a product, not `pow(x, 2.0)`
(undefined for a negative `x`, and on some GPUs not a number); never `normalize` what can be
nothing, nor divide by what can be; and let a march that cannot say what it found `discard`. An
object scaled to nothing draws no pixels and is safe. To check, read the frame before the bloom
(`renderer.readRenderTargetPixels` on the composer's `readBuffer`, from a pass put in before it)
and count half floats whose exponent is all ones (`& 0x7c00`): none, through a whole flight, an
abort and a break-up, in both looks.

## A volume marched in a box

The glow of entry (entry.ts `ShockGlow`) is light marched through a box from the eye, and no wall of the box may ever
be seen (GitHub issue #33: within 9 m of Vostok 2 the chase view showed a large translucent square). So: the light goes
to nothing inside the box, before its side walls and its far end; the box is drawn over the whole screen, each pixel
marching its own ray, while the eye is in it or nearer its walls than twice the near plane, which would otherwise cut
them; the march stops at the body's own profile, read once from the model's skin (`profileOf`: a sphere is a sphere, a
whip aerial is not body), turned as the body is and stood where it meets the air first, not at a cone as long as its
aerials; its steps are fine by the body and longer down the wake, each pixel begun a fixed share of a step on from the
next so they do not line up into rings; and faint light is let go over a span, not cut at a level. `pnpm test:glow`
looks for a straight-edged step in what the glow adds, from the chase view at 5, 9 and 20 m and from inside the box.

## Two looks

The stage draws in one of two looks (`viewer/look.ts`), switched by the Cel shading button or T
and remembered: `real`, the physically based one every model is built for, and `cel`, the same
scene as a drawing. Nothing is authored twice. `Looks` derives a toon twin from each real material
the first time it is needed (same name, colour, map and shader patches) and swaps meshes between
the two; `InkPass` draws the line from the frame's depth buffer. So anything put in the scene must
be handed to `Looks.add` (models are, in `dress`; a setting's floor and scenery are, in
`applySetting`), and code that changes a real material after it is made (the cutaway) calls
`Looks.sync`. Keep reading materials by name: the twin has the same one. What is made again and
again (a flight's parachutes) is given to `Looks.remove` before it is disposed of, or every one
ever made is kept.

`Stage.root` holds the flight's models, and with them what a flight leaves in the air (what it
shed, in its holders; the glow of entry; the ice). Only the models are measured (`modelsBox`): the
place's bounds, and so the depth range and how far a view pulls back, are theirs.

## Every engine its own fire

Every engine that burns draws its fire (`viewer/fires.ts` decides which and how hard, `viewer/plume.ts` holds each,
`viewer/exhaust.ts` marches them), so a flight lists each engine in `flies.fires`, never one standing for a cluster. An
engine of several chambers names a node holding only its bells; its chambers are found in that geometry (each bell a
piece apart from the others seen from below, its exit its lowest ring; a bell under 0.6 of the largest's radius is a
steering chamber), so the nozzles are measured once, in the model script. The march takes up to six fires (`JETS`)
and 32 chambers among them in one loop along each ray: a step works only the jets it lies in, and clear air between
jets is crossed in strides, so a pixel that sees one jet costs what it did when there was one. A cluster is one jet
(its main chambers' summed area) whose own chambers are drawn at its exit, each with its white core, merging into it
over the stretch where their jets have widened to touch (`mergeOf`: a metre down at sea level, at once in vacuum); its
steering chambers are small jets of their own beside it, and alone when its stage is throttled to their share (the
RD-108's final stage). Drawing every chamber as a jet of its own was not chosen: twenty overlapping volumes near the
exit cost several times the march for what reads, from the pad camera and the chase, as the five broad flames of the
films with the steering chambers' thin jets beside them. The uniforms (five vectors a fire, two chambers a vector) keep
the march under the 224 fragment uniform vectors WebGL 2 promises. The fires share one light at their middle (each
light would be another shader variant for everything lit), as strong as one fire as large as all of them by the
square root of the area (`LIGHT_BY_AREA`: estimated), and the trail leaves from the middle of the fires lit at liftoff,
as broad as they are spread.

**Each fire is drawn from its engine's own nozzle** (`EngineDef.nozzle`: the chamber's pressure, the area ratio and the
pressure the gas leaves at, each a Measure in the data with its source; or the fire's own `flies.fires[].nozzle`, where
its chambers are flown as part of another engine, as the Atlas's verniers are with its sustainer). The Redstone's A-7,
the R-7's engines, the Mercury-Atlas's MA-2 (booster, sustainer, verniers) and the Gemini-Titan's LR87 and LR91 have
one. Where none is recorded (solid motors, the Gemini's thrusters, Apollo 7's engines for now) the fire uses a neutral
exit matched to sea-level air (`plumeExit`) and the A-7's length; `tests/exhaust.test.mjs` lists those and fails on a
new one. The flight dynamics read none of it.

**The fire's length is one rule for every engine** (`plumeLength`): as many times its own supersonic core as the
A-7's fire was on film. The core is NASA SP-8072's fit (Figure 11), x/d = 3.45 (1 + 0.38 M)^2, M the jet's Mach number
expanded from its chamber to sea-level air (gamma 1.2, estimated); the one judged figure is the A-7's 38 exit radii
(`LENGTH`, estimated, from film), which Freedom 7's fire keeps to the bit. A harder chamber blows a longer core: an
RD-107 at 5.85 MPa is drawn 46 radii, the Titan's first stage 45, the Atlas's boosters 43. An engine with no chamber
pressure on record is drawn at the A-7's.

**A fire looks as what it burns** (`viewer/flames.ts`, `flies.fires[].burns`, `flies.burns`). The shape is the air's and
the nozzle's (the pressure the engine's gas leaves at, `EngineDef.nozzle` in its plan, read by the fire's engine id: under
the air's a column, over it a balloon; documented where it was found, estimated in the data where not, never in
plume.ts); the colours, the light given and how much of what is behind it a fire hides are the chemistry's, one entry
a propellant pair: kerosene and oxygen glow with soot (yellow-white, opaque for their first lengths, far brighter than
the alcohol flame), the hydrazines and nitrogen tetroxide hardly at all (peach, seen through), alcohol and oxygen as the
Redstone's fire was first drawn, which is the unit and is unchanged. Each fire carries its entry to the march
(`uJetF`: its light, its opacity, how much its body glows, and its row in the colour tables built from the file), and the
fires' one light takes the colour and strength of what burns, by area. The temperatures in the table are the reason the
entries differ and are cited; every look is estimated and says what film or photograph it was judged on.

**What is not a fire is a jet of its own** (`ModelDef.jets`; viewer/jets.ts, exhaust.ts `gasLayer`). A tank's vent, a
turbine's exhaust and a solid's burst leave from nodes the model gives them, each with its origin on the jet's axis in
the mouth's plane and its own +Z (the file's +Y) the way it pushes: the jet is hung on the node and goes along its -Y in
the viewer at every instant, so a strap-on tumbling away carries its vent's jet with it. When it blows is the plan's
(`JetDef.when`): `with` an engine, as hard as that engine works (fires.ts `engineWork`); from a shed body's leaving, as
long and as hard as the simulator flies that body's motor (sim/shed.ts; fires.ts `shedLevel`), so a vent is drawn
exactly while its push is flown; or as an engine of its own, which with no run to fire it (the Voskhods' reserve engine)
is drawn only in the gallery, while its part is chosen, as it would have burned in orbit. A gas gives no light: it is
marched with the smoke, up to ten jets (`GAS_JETS`, the strongest first) in the same pass and the same layer, lit as the
smoke is and cut in the cel look as it is, cold vapour white and thinning to nothing, a turbine's steam clear for a few
widths and then a thin veil (flames.ts `GASES`, every look estimated). It opens by its own mouth's exit pressure against
the air's, by the plume's rule (`plumeShape`): a column at the sea, a fan at separation. A solid's burst is a fire
(`Plume`, its look by what it burns) and lights nothing. Each mouth of a node with no `radius` is found in its geometry
as an engine's nozzles are (`exitsOf`). What it costs: nothing with none blowing; with some, at most twenty steps through
each one's own cylinder at the pixels it covers. The uniforms stay under WebGL 2's 224 vectors by keeping the trail's
second vector two nodes to a vector. Not drawn: a jet's push on anything (the simulator's), the gas left behind once a
body has moved on, a jet striking what is in its way (a vent's on the core's skin before the strap-on has swung out),
and the heat's shimmer.

**Where the exhaust goes is the site's** (`SiteDef.exhaust`, trail.ts `blast`). Left out, it strikes a deflector under
the stand and is thrown out over the concrete (LC-5's cloud, read off its photographs). Site 1's is a flame pit: the
fires go down through the opening in the deck, along the pit's floor between its retaining walls and up out of its open
eastern side, so the cloud (`pitBlast`) starts in the pit past the slot's end, rises out of it within three seconds and
spreads only on the side away from the rocket (`uBlastE`: where its middle is, the fan it fills, how deep it reaches),
with a fifth of LC-5's puff on the deck. Its sizes are estimated from photographs and film of R-7s leaving the pad.

## Levels of detail

Models are generated, so a lower level of detail is a rebuild, not a remodel:
`blender ... -- --out x.glb --detail 0.3`. `srlib.DETAIL` thins every curve and, under 0.5, drops
fasteners; eight sides or fewer is a shape, not a curve, and is kept. The inventory uses 1.0.
The clearance check runs at every level, and coarser curves sit differently against each other,
so a fitting that clears at 1.0 can land on its neighbour at 0.3.
A wheel that rolls is the exception to plain thinning: it asks for `sitelib.wheel_sides(n)` sides, a multiple
of four at every level, its corners on its tread's circle, so that one corner is straight under its axle as built
and its box is its true diameter about its axle (the viewer stands a wheel on what it runs on by its own shape:
viewer/runs.ts; thirty-two sides thinned to nineteen read 7 mm out).

A site's steel is thinned by one rule (`tools/blender/sitelib.py`: `SLIM`, `STOUT`, `WIRY`, `TWIG`). A straight
member (`beam`, `pipe`, a `Parts` mesh's `tube`) is a prism with each end one face, not a fan about its middle.
Under 1.0 the ends of one slimmer than 0.2 m are open and it has three sides if it was square, four if round (three
under 85 mm), a handrail is its top rail on every third post, a ladder has a rung every 0.6 m and a stair's treads have
no ends; under 0.5 the same goes for one slimmer than 0.5 m, a wire under 3 cm is left out, handrails are left out (an
inch and a half of rail is a tenth of a pixel there), a ladder is its stringers and a rung every 3 m, a window is its
pane and a door its leaf without their frames, a stair one plate between its stringers, a lattice one diagonal a bay.
One under three times as long as it is wide is a block (a hub, a wheel) and is left whole. A three-sided member is
turned so that one side lies as a side of the square did; a mesh marked `square` keeps four sides (where its members
run past another mesh's all but face to face). The build fails a model of more than 20,000 triangles whose levels 1
and 2 keep more than 70% and 40% of them (model-audit.mjs `THIN`). A brace's end is on its chord's axis, inside the chord, and is closed only at the truss's own ends: two
members that end at one point nearly in line share one end face (`_prism`). A box that stands in the ground
(`box(..., bottom=False)`: paving, ballast, a plinth) has no underside to lie in its neighbour's.

Every model build writes three files: `<name>.glb`, and `<name>.lod1.glb` and `.lod2.glb` at detail
0.6 and 0.3. The viewer draws whichever suits the thing's size on screen (`viewer/lod.ts`), in
pixels per metre at the nearest point of the box round it (`distanceTo`: never its middle, or the
far end of a long thing is coarse with the eye beside it), through the lens and on the screen
there is (`fitDetail`: the canvas's real height and the camera's field of view, so a narrow lens
or a dense screen keeps the fine level further). A model that is cut open is always drawn in full. The place round the pad (`Flight.surroundings`)
is chosen piece by piece (`Scenery` in lod.ts): each top-level node, a building or the track, at
the level its own size on screen calls for, so the building beside the walker is always the finest;
level 0 is the one picked, walked on, lit and worked, and anything driven is always drawn from it. What stands round
a place beyond its own model (`SiteAround` in its ground.ts, dated; the Cape's neighbouring complexes) is chosen by the same `Scenery`
(viewer/around.ts `Around`: each thing a piece, its meshes joined a material a level, its coarser levels `ghost`s the
walker does not stand on), and the stage asks every `Levelled` alike: the place's, and the setting's `levels`.
When the simulator needs distant LODs, add them to `build-model.mjs` as extra outputs per
script and a threshold to `LOD_ABOVE` (the choosing takes any number); do not hand-edit geometry for them.

**A change of level is never a cut.** The levels are not the same shape with fewer sides: below
1.0 the scripts leave out what stands behind a window, rail spikes, door furniture; below 0.5,
fasteners, a truss's lighter bracing, panel lines. Measured (the same view drawn at each level and
compared pixel by pixel), two levels of a building differ at any size at which it can be seen, by
a number of pixels that falls with its area on screen and no faster: no distance hides the change.
So (1) the thresholds (`LOD_ABOVE`: 8 and 2 px/m) are where what changes is tens of pixels in a
million, a few hundred at worst; (2) `chooseLevel` has a margin each way, so an eye resting on a
boundary does not flutter; and (3) the two levels are drawn together for `FADE` seconds
(`Crossfade`): each pixel of the screen has a fixed threshold (no pattern, the same every frame),
the level coming in is drawn where the fade has passed it and the level going out where it has
not, in the view and in the shadow map alike, so a shadow is handed over as its caster is. A
fading mesh wears its material's twin (`Fading.twin`: the material itself, by prototype, with
`LOD_FADE` defined and its own id), so nothing else carries the test and nothing has to be told
about it; `Stage.warm` builds those shaders with the rest. A test (`stage.frozen`) gets the cut,
and the level its size calls for with no margin kept (`chooseLevel` with nothing on show): with the margin, a thing
standing inside it was at whichever level the eye had come with, and a pose drawn after a step of the eye and back was
not the pose drawn before (Complex 14's fuel storage, 6.6 px/m against its threshold of 7: `pnpm test:frozen`, "step").
A level that arrives after the scene is shown, for a thing already wanted that coarse, comes in the
same way (`add(level, object, true)`); under the curtain, asleep, frozen or forced it is a cut. A
change of look in the middle of a fade leaves it going, in the look's materials (`relook`).
To measure a change to any of this: `Staged.forced` and `Scenery.forced` draw a level whatever
the distance (for the place, a level for each piece named), so the same view can be drawn at two levels and
compared.

**Each thing has its own thresholds, measured.** 8 and 2 are what the worst things need (a gantry
whose bracing goes, the pad). Most differ far less from level to level (a road and a cable trench
not at all), and holding them all fine until 8 px/m cost frames on the pad for nothing seen.
So `node tools/lod-thresholds.mjs --measure` (needs `pnpm dev`; `--only <regex>` for some of them) draws every
model, and every piece of the place, at each pair of levels from the same eye at a range
of sizes, in both looks, and counts the pixels that differ in the worse of the two (the first level is drawn again
after the second as a control: it must be the same picture, `pnpm test:frozen`); a thing's threshold is the largest size at and under which no more than 100
(level 0 to 1) or 350 (1 to 2) pixels of 1280 x 800 differ, never under 8 and 2, the second kept a
size under the first so that nothing goes from 0 straight to 2, and never over the size at which the whole thing
is still in the window (nearer than that the picture is of a part of it: a gantry's two levels came out alike from
16 m with its bracing out of the frame). The figures and what was measured
are kept in `<name>.lod.json` beside the model's script and carried in the GLB's extras
(`lod_above`: the scene's for a model, a top-level node's for a piece), which lod.ts reads
(`thresholdsOf`); `build-model.mjs` puts them back after a rebuild and a test fails a GLB that has
lost them. **After changing what a level leaves out, measure again.** A thing with no record
has 8 and 2.

**Shadows reach as far as the place does.** The Sun has two maps. Its own (stage/shadows.ts: `fitShadows`,
`fitWalkShadows`) is fine and spent where it is looked at: the section's model, 52 m of ground
round the walker, or in the gallery what is looked at closely (below). The far one (`viewer/shadows.ts`: `FarShadow`) covers everything that stands at
the place, coarsely, and is fitted once, so it never shifts under a walker; the shader's
directional light reads the fine map and, over its outer part and beyond, the far one, mixed
across the band. (Before, nothing past the fine map's edge had a shadow, and on foot that edge
was 26 m away and jumped every 9 m walked.) The far map belongs to a second directional light
that gives no light; it is drawn only when something it would show asked for the shadows again
(every `shadowMap.needsUpdate = true` is heard), not for the walked figure's own motion
(`FarShadow.nearOnly`), and on foot in a frame of its own with that figure's shadow off, or it
would keep his shadow where he had been. Two directional lights with shadows mean exactly this
pair to the shader: a third would need the patch widened.

**In the gallery the fine map goes where the eye is close** (`Shadows.focusWanted`, `steerFocus`: stage/shadows.ts). The far map holds the
whole exhibit (as far apart as the slider goes, while it is taken apart): a centimetre a texel for a 34 m Gemini-Titan,
the grain one map over the whole vehicle had, which stepped across a cabin's walls in blocks when it was cut open and
looked at from a few metres. The fine map is spent on a square round the camera's pivot wide enough to hold all that is
in view at the pivot's distance (inside the band where the far map takes over), in steps of a root of two down from the
section's reach, or, from a seat, on the cabin: so the floor keeps the whole vehicle's shadow from the far map while the
cabin's are as fine as the view (cut open on Gemini 3's crew station from 5 m, 2.1 mm a texel for 8.4, a pixel there being
4 mm). It never moves in a cut: it fades out (`uShadowFade`, shadows.ts: the far map read in its place everywhere, the
grain the gallery had before), waits until the camera is at rest and the wish has held still, is fitted again and fades
back in; a frozen stage moves it at once. Its depth still runs back over the whole section, so what stands between a part
and the Sun casts into it. The floor reads the two maps as the lit surfaces do (`CASCADED_MASK`), not three's product of
every map, which counted a shadow twice and would draw the fine map's square on the floor. No map is added: the gallery's
stage always had the far map and drew it over the same vehicle. At a site the fine map stays on the section, since there
the far map is 16 cm a texel and what stands round a part looked at closely (the gantry, the pad) is in view.
`tools/seat-test.mjs` holds it, cut open on each seat's part: the map's texel at the pivot no coarser than a pixel there,
and on Gemini 3's cabin the shadow's own grain (its departure from its 3 x 3 mean where the shadowless picture is smooth:
stepped edges, blotches, acne) at most 7 (8.8 with one map over the vehicle, 5.5 now). What is left of the grain in a cut
cabin is the sky's map over what is under a roof (`skyOpen`), 3 cm a texel over a Gemini-Titan, which this does not touch.

**A shadow's depth bias is a length** (`depthBias` in shadows.ts: 2.5 texels of its map, at least
2 cm), never a share of the shadow camera's depth: as a share it came to 29 cm on foot and 60 cm
orbiting, and sunlight came through every roof slab along the tops of the walls inside. And
**model surfaces cast from both faces** (`shadowSide` in `Stage.dress`): three's default casts
from the faces turned from the light, a wall's inside, so its shadow began at the very surface a
room's walls meet and light crept in along each joint. A grazing surface is `normalBias`'s work.

**Indoors the eye adapts.** On foot `Stage.adapt` asks how enclosed the eye is (nine rays) and
takes the exposure over a second to the one a room has (`expose`: the one place the exposure is set;
`INDOORS_EXPOSURE`), up from the sunlit ground's by day and down from the night's, which is an eye
among floodlights: so a room's lamps (`Light_<room>`, on at every hour, their strength in fittings:
`interiors.ceiling_light`) look the same at noon, dusk and midnight, and the fittings' own glow is
told the exposure it is seen at (`Lamps.exposed`). In the cel look a point light falls square
on what it reaches (lamps.ts), or a room's lamp draws rings on its walls. A building whose inside
is not recorded is not offered empty: its door is built shut and its windows dark (sitelib
`door(works=False)`, building kinds "shut" and "blind").

**The night is the light there is, and the eye adapts to what it looks at.** From sunset on, daysky.ts puts the light
on level ground in lux (USNO Circular 171's twilight, the Moon by Krisciunas and Schaefer's phase law, the night sky's
own 0.8 millilux: docs/sources.md, "The light at night") into the scene in its true proportions, land, sea and sky
alike, and the eye's law (`opening`: it makes up all but `NIGHT_KEEP` of each tenfold fall, down to the rods' limit,
`EYE_LEAST`, under which it opens no more) says how bright that is drawn. The tone mapping's exposure takes that as far
as eightfold; what more the eye has opened is put into the natural light's own levels (`DayLight.lifted`), so a night's
light is not lost in the frame's half floats. Above the horizon the day is the tuned day, to the bit. The lamps are on
the scene's own scale, far dimmer against the night than they are (a pad 10^5 times the steppe round it would be white
on black), and come on by the place's data (`SiteDef.lamps`, lamps.ts `lampsLit`: switched on as the Sun goes down
past a height, warming up over minutes, as a function of the instant). **The eye** (eye.ts) measures, every frame and
on the CPU (no frame is read back), what the lamps in view add to the sky's light: rays over the view to the ground,
each lit as three's spotlights light it, their log-mean, and the lamps in view as a veil of glare (Stiles and
Holladay). It follows that quickly into more light (`LIGHT_SECONDS`, the rods' 0.4 s) and slowly into less
(`DARK_SECONDS`, the cones' 110 s), in the world's time (the clock's rate, at least the frame's), and multiplies the
exposure by what it has come to (`VIEW_KEEP`); a frozen stage, a jump of the clock, another place and going on or off
foot settle it at once, and `warm`, which lights the floods to build their shaders, is not seen by it (left to adapt
from that, a day's first minutes were drawn a per cent dark). It measures the camera as the frame draws it. What is set in the scene's light for the day's exposure follows the exposure as it goes
(Pipeline.night): the glow's threshold under any day's exposure, the ink over twilight's (and never lighter than what
it is drawn on), and the Moon's disc and the stars by the eye's factor (Setting.eye); and what is held against the
exposure is told it as it is set (`Stage.expose`: the lamps' lenses, `Lamps.exposed`; a cabin's lamps, `Cabin.exposed`),
never read as the frame begins, which is the frame before's (a cabin read it so, and by night a frame drawn from a pose
after a step of the eye had the white room round the capsule lit for the step's exposure: test:frozen, "step"). By night the output draws what
nothing lights but the night toward what the rods see (scotopic luminance and Hunt's blue, by the mesopic range): what
it draws is judged on each pixel's brightest channel against a white surface's light under the night's own sky and Moon
(none of the rods' over two and a half times that), so whatever a lamp lights keeps its colour whatever its paint (judged on
luminance against the land, a red structure in the floods went grey and dark from over the pad; `pnpm test:night`,
"lit"). How far toward the rods is for the look (`RODS_MOST`). Indoors the room's exposure still
wins. `pnpm test:night` takes the stills (two sites, deep night, dusk and a quarter Moon, both looks, over, across and
on foot), runs the clock through dusk and dawn checking nothing jumps, and walks off the floodlit apron and back.

A mesh is a draw call, and another in every shadow-map redraw, so each build joins meshes nobody
can tell apart before it exports (`srlib.merge_static`, at every level, after the clearance
check). The node tree is never changed: every empty keeps its name, transform and extras. Only
sibling meshes are joined, when they share a parent and a material and each is static and
anonymous: no transform of its own (an origin is a pivot), no children, skin or shared mesh data,
no custom property (but `shell`, joined with like), a name no flight's data and no viewer
contract asks for (`build-model.mjs` evaluates every `flight.ts` and passes its strings as
`--named`; without that list nothing is joined), and a material the viewer does not treat mesh by
mesh (`glass...`, `lamp...`, `concrete-scorch/stain...`, anything blended). A join spans at most
12 m, so Draco's step stays under 0.05 mm. The build compares every triangle before and after and
fails if one differs. So a mesh the viewer must find gets a name in `flight.ts`, a custom
property, or its own origin, and a new per-mesh material goes in `_PER_MESH_MATERIAL`.

**The names kept are those of the day the model was built.** A GLB built before a flight's data came to name one of
its meshes has that mesh joined into its neighbours: the name is gone (the Soyuz's parachute cover was dropped by a
name no GLB had, and never left), or it is still there on the joined mesh (its main engine's bell was all three
outlets, and the fire hung 14 cm off the bell). When a flight's data starts to name something of a model, build that
model again (`pnpm model <id>`, then `pnpm collision`). `tests/flights.test.mjs` fails a drop, a fire, a hinge or a
parachute's fastening that names no node of the flown model; it cannot tell a mesh that carries its neighbours. What
leaves the vehicle, or must be found whatever the data says, is a node of its own (`srlib.group`: a cover, a hatch),
which no join touches.

## Performance: measured, and never bought with quality

Nothing visible is made coarser, blurrier, later or different for speed. Time is won from wasted
work, and a saving is only a saving once `pnpm bench` (`tools/bench.mjs`) has shown it.

The benchmark builds the production bundle into `node_modules/.bench/dist`, serves it on a free
port of its own (never the dev server) and drives it in Chrome with vsync off. The page knows
nothing of it: the script stops the page's loop through `window.sr` and turns it over by hand with
a fixed step of 1/60 s, so the clock, the camera and the walk are the same on every run. A frame's
cost is from calling `Stage.frame()` to the GPU having finished (a pixel read back; `gl.finish()`
does not wait in Chrome). Scenarios: the pad still, drawn and orbiting; each section with a part
selected and cut open; on foot standing, on the apron and on the gantry; the record's flight in
the chase view and the flight deck with navball and path at T+1 to T+700; a cold load (local and
at 20 Mbit/s: first frame, models on stage, ready, bytes by kind as GitHub Pages serves them,
programs, compile time, heap); a 60 s soak on the page's own loop (hitches, collections). Each at
1440x900@1, 1440x900@2 and 390x800@3 in both looks, `--reps` times: the table gives medians and
spread, draw calls, triangles, programs, textures, the cost of a shadow redraw and of each pass.
`--only <regex>`, `--sizes`, `--looks`, `--profile` (top self-time functions, from an unminified
build) narrow it; the header of the file lists the rest.

- **Two runs made at different times say little**: other work on the machine moves every figure by
  tens of per cent. Compare within one run. `--b-dist <dir>` or `--b-query <search>` measures a
  second build, or the same build with a switch in its address, turn about with the first, and
  ends with what moved by more than the noise. `--toggle "<script>" --toggle-off "<script>"`
  throws a switch inside one page and times blocks of frames each way, turn about, which is the
  closest comparison there is. `--compare old.json new.json` does the same for two kept results.
- **Another machine is another baseline.** Every browser tool launches through `tools/browser.mjs`, which reads
  `SR_CHROME`, `SR_ANGLE`, `SR_HEADLESS`, `SR_ARGS` and `SR_URL` (its header; with none set, the installed Chrome on
  Metal on macOS, and on Linux the first Chrome on PATH on ANGLE's Vulkan, headless, which draws the page on an NVIDIA
  card). What a check decides from what is drawn (frozen, flicker, levels, wheels, memory as the page counts it) holds
  on either; frame and load times are each machine's own and are compared only on the one machine.
- **Pictures prove nothing across page loads** (cloud, surf and reflections go by the time since
  the page opened). What proves a change leaves the picture alone is `--shots <dir>` with
  `--toggle`: each scenario frozen (no time passes at all), drawn with the switch off, on, and off
  again, and the pixels that differ counted. Off against off again is the floor: most views are
  identical to the last bit, a few (cloud from above) wander by a level or two.
- **A frozen stage draws the same frame twice** (`stage.frozen`; `pnpm test:frozen` checks it in both looks, still
  and with every level of detail thrown to another and back). Every tool that compares pictures stands on it, so
  nothing may reach a frozen frame from the wall's clock or from an earlier frame (the eye's adaptation is settled at once
  there: eye.ts). What did, and is now cut while
  frozen: a room's lamp handed from one room to the next over 0.6 s of `performance.now()` (lamps.ts `atOnce`: a lit
  room changed for frames after every move of the eye); the clouds' blend with their last frames (clouds.ts `frozen`); and the Sun's maps, kept from
  whenever something last asked (a plant's shadow in the form the eye was then near enough for), which a frozen
  frame draws with itself; and the reflections' bake, faded in over up to six seconds of the wall's clock
  (backdrops.ts `Reflections`): coming down from orbit to the pad one ran on under the frozen frames that followed
  (`Setting.at`'s `atOnce`: a bake owed is made at once, a fade under way is finished). Anything
  new that eases over time takes its time from `dt` and is cut by `frozen`. Nor may a choice made with a margin each
  way keep what the eye came with: a level of detail and which rooms' lamps are lit are chosen frozen from where the eye
  is alone (lod.ts `chooseLevel`, lamps.ts `near`), or a frame after a step of the eye and back is another frame.
  Nor may where something stands depend on how it got there: the box the chase camera and the Sun's map go by is
  taken in the vehicle's own frame through its nodes' own placings (taken in the scene's frame it was a different
  box for every attitude), and
  a pivot or a light that follows is put where its subject is, not moved by how far it went (a sum of moves comes
  back a last bit out). And the frame leaves for the canvas opaque (`Bloom.adopt`): where something is blended into
  it (the air from above) its alpha is under one, and a copy of the canvas (`drawImage`, which every such tool
  uses) laid that over the copy before: a little of the last picture, at the edges of things.
  The page goes on arriving for seconds after the curtain lifts (coarser levels, trees, maps): a tool waits for
  a frame drawn again to be the same frame before its first picture.
- So **anything that changes how the scene is drawn keeps a switch** for as long as it is being
  judged: `?plain` in the address does everything the old way (the load as well), and each has its
  own flag on the stage (`sr.stage.glazing.enabled`).

What has been found, so it is not found again:

- **A clear two-sided material costs a shader lookup twice a draw.** Three draws a transparent
  `DoubleSide` mesh as back faces then front faces by changing the one material's `side` and
  marking it changed, and a changed material has its whole description rebuilt to find its
  program: with 120 panes on show, a tenth to a sixth of the pad's frame. `viewer/panes.ts` gives
  each pane a twin instead (back faces, drawn straight before it by `paneOrder`), with materials
  that never change: the same two draws, the same shaders, the same pixels. Anything new that is
  clear and two-sided and stands in numbers goes through `Panes.add`; a material that will be
  changed after it is made (a shell's, which the cutaway opens) is left to three.
- **Never draw the scene through a camera that cannot see its lights.** Three keeps one lighting state for each
  scene object it draws. The clouds' veil pass drew the scene on a layer of its own, where there are no lights:
  the state went from the frame's lights to none and back every frame, and each change sent every lit material of
  the frame to have its shader looked up again, in every view. Such a draw is given a scene of its own that holds the same children (`CloudPass.veiled`, as
  `outline.ts`'s list scenes are): same objects, same picture, its own state.
- **A shader is built for the buffer it draws into.** `renderer.compileAsync` builds what it is asked for off the
  main thread, but for whatever render target is set when it is called: with none set it built every shader for
  the canvas (tone-mapped, in the screen's colours), and the scene is drawn into the composer's buffer, so the
  first frame built them all again, one at a time, with the page stopped (`onFirstUse`).
  `Stage.warm` sets the frame's own target for the call. And nothing is drawn while the page opens (`Stage.held`)
  until `warm` has had them built: a draw that needs a shader not yet built waits for it there and then. Anything new that draws a scene into the frame's buffer is covered by
  `warm`; a pass with a shader of its own (a full-screen quad) is still built at its first draw.
- **Three builds only for what is shown.** `compileAsync` walks the visible scene, and a mesh's buffers go to the GPU
  the first time it is drawn: what the flight keeps hidden until its moment was built in front of whoever was flying.
  The attitude jets' shader and the cabin's 93 inside meshes (drawn only from within 30 m) went in the frame the capsule
  left its booster, the parachutes' three shaders as the drogue came out. `Stage.uncover` shows
  them for `warm`'s passes and `prebuild`'s; and the jets and parachutes are the flight's, kept when a run is flown
  (`flyRun`), not made again with shaders nobody built. Anything new that is hidden until an event goes in `uncover`.
- **One shader for every twin that can share one.** A cel twin (`look.ts`) had a program key of its own, so two
  hundred toon shaders were built, one after another, the first time T was pressed, with the page stopped. Twins now share a shader unless their materials are patched differently (the material's own
  `customProgramCacheKey` says so), and `Stage.prebuild` asks for the other look's
  at the end of `warm`, to be built behind what is on show: the first change of look is one frame.
- **On foot the fine shadow map is kept between steps** (`shadowcache.ts`). The walker's own shadow is in the 8192
  map, so every frame he moved three drew every caster in reach again for one figure's shadow. A second depth map holds everything but the figure; a frame in which nothing else changed copies
  its texels back over where the figure's shadow was and draws the figure on top. The condition was that the map be the same to the last texel, and
  it was checked that way: at stopped instants of seven walks (standing, walking, running a curve, first person,
  low Sun, the gantry rolling, the clock fast) the map was drawn both ways and compared depth for depth, none
  different. What that took is the lesson: nothing may be assumed to have told you it changed. Levels of
  detail change with the eye and ask nobody, so the cache reads every caster the light can see, every frame (which,
  where, what shape); the figure is skinned, so its bounds as built say nothing about where its shadow fell, and the
  texels to put back are found from spheres round its bones; and during the draw every matrix is relative to the
  eye (origin.ts), so a place is read with the scene's own shift taken off. Where a caster's shadow moves with the
  time alone (plants in the wind, a level of detail fading) nothing is kept and the map is drawn whole as before: so
  among plants, and on the gantry above them, it buys nothing. Its second map is held while someone is on foot, freed with
  the 8192 map half a minute after.
- **A net under the frame rate, for a weak machine only** (`quality.ts`, the "Hold frame rate" switch, pref
  `resolutionAuto`, off unless chosen). Everything is drawn at the screen's own pixels. With the switch on, while
  frames drawn one after another stay under 30 a second for four seconds the drawing's pixel ratio is taken down a
  tenth, never under 0.6 of full nor one pixel a CSS pixel, and never the page's own panels; at 40 or better it is
  tried a step up again, and a try that fails waits twice as long before the next. A view that is still is always
  drawn at full. A hitch (a frame over a quarter of a second) and the seconds after a load, a resize or a change of
  look are not counted. If two steps running buy no frames (the pace is the processor's) the pixels are given back
  and left alone four minutes. The diagnostics line shows a lamp while it is acting. It is never a way to make a
  scene affordable on a capable machine: a slow frame there is that scene's fault and is to be fixed there. `pnpm bench`
  switches it off while it drives frames and its soak reports the least resolution drawn at.
  Changing the canvas size clears its WebGL buffer. Both viewport and adaptive resolution changes take effect
  at the start of the next draw. `pnpm test:flight-pixels` samples the presented canvas through both changes in
  the Vostok 1 and Gemini 3 chase and onboard views.

- **A pass over the multisampled frame is the dear thing, not what it draws.** The frame is 4x multisampled half
  floats; a full-screen quad blended into it reads every sample back, writes every sample and has the whole frame
  resolved again. The glow did that to add itself (three's UnrealBloomPass ends by blending over the frame), as the
  clouds once did. It is now added in the output's own pass, under the clouds (`bloom.ts`: `Bloom.adopt`): cheaper
  in every view, with the same picture (no pixel by more than one level).
  Its blurs are sized in CSS pixels, so the glow is as wide on any screen (it was half as wide on a dense one as on a
  plain one; the dense screen's is the one kept). Halving the finest blur's size as well bought nothing that could
  be measured and was up to 6 levels out, so it was not kept. GPU timer queries round each pass (scratch `gpu.mjs`)
  put the glow at a fifth to two fifths of the frame and did not move when its work was quartered: on this GPU
  (tile-based) they charge a pass with the loading and storing of whatever target it leaves, and are no guide to
  what a pass's own drawing costs. `sr.stage.pipe.bloomOld = true` (and `?plain`) draws it three's way, for measuring.
  Anything new that wants to lay something over the whole frame does it in the output's pass too.
- **The Cape's coarser levels are built and not drawn, and are not worth drawing.** The near complexes
  (`missions/usa/places/cape-canaveral/scenery.ts`, `1961-05.glb`) lose a few per cent of their triangles between levels (LC-17 none), and they
  are drawn as fourteen meshes, one a material, all five complexes joined.
  To choose a level a complex they would have to be drawn a complex, a material and a level apart: some seventy
  draws in place of fourteen, in a frame that is bound by its draws, to save a few thousand triangles of millions.
- **Tried and taken out: the pad choosing its level of detail piece by piece.** The pad is one model 160 m across,
  so on foot it is always in full. Split as the place is (`Scenery`: 41 pieces, each with measured thresholds and a
  fade of its own), it took a few per cent off the pad's draws and triangles and nothing off the frame (`pnpm bench
  --toggle`), because **what is dear is what the walker stands beside** (the gantry, the cherry picker, the trucks)
  and the pieces that can go coarse are the cheap ones. And the picture paid: 37 pieces each inside its own
  allowance added up to a change where the pad in full drew none. (Cut the fades before timing a change of level:
  each throw of the switch started 37 cross-fades, which the timed frames then drew.) Do not build it again for a
  pad; a model would have to be dear in its far parts.
- **Tried and taken out: drawing every mesh of a material in one multi-draw.** The pad's frame is bound by the CPU
  (three's work per draw call), so a batch per material per file was built, the meshes left in the scene unseen so
  that everything else still asked them. It halved the pad's calls and took an eighth off its frame, and it lost:
  slower in 15 of 50 scenario-looks (every instance was looked at every frame, in view or not), and never the same
  picture, because the GPU's compiler rounds the batched shader's vertices one bit apart (`invariant gl_Position`
  made them agree but moved today's picture). What it taught is worth keeping: a texture written every frame must
  not be the one the last frame drew from (the driver waits for the GPU); an object three is left to walk past
  costs time in every pass; where two faces are at one depth the later draw is the one seen, so draw order is part
  of the picture; and two shader variants of one material do not round alike. Do not build it again without a
  per-batch bound and a ruling on those pixels.

## Memory: what a phone can hold

A phone's browser kills a tab that holds too much and says nothing: the page reloads, then "a problem repeatedly
occurred". It happened (an iPhone, the launch site: drawn, then gone), and the cause was not one thing: at a phone's
size the page held 838 MiB of the GPU's with the curtain up, 1011 half a minute later when the globe's colours had
arrived, and 1091 on foot, most of it for things not on show (the globe's maps, a fifth of a gigabyte blank; the
cabin's panels; shadow maps sized for a desk's screen; three levels of detail of everything), beside 300 MB of
JavaScript heap and 125 MB of decoded pictures.

- **It is counted, not guessed.** `?mem` in the address (src/app/mem.ts) wraps every call that allocates on every WebGL
  context before one exists, and `srMem.report()` is every live texture, renderbuffer and buffer by bytes and by who
  asked (the page's own frames of the stack); `?mem=show` writes the totals in a corner, for a phone with no console.
  `pnpm test:mem` (tools/mem-test.mjs, `--table` for the list) opens the launch site as a phone (390x844 at 3, touch)
  and **fails over a budget** (MiB): 350 with the curtain up and half a minute later, 400 on foot, 450 in flight,
  500 from the couch and at any moment between (`--table` gives today's figures). The reasoning: the phone that was killed held between 838 and 1011 accounted, with
  some 430 MB more on the page's side, so a tab on a 4 GB iPhone dies near 1.3 to 1.4 GB all told. 400 with the
  340 the lighter tier holds on the page's side is a little over half of that: room for what the count does not see
  (a driver's own copies, the compositor's), and for the next flight. A desktop browser will not reproduce the
  kill: the account is the evidence. **Anything new that allocates is run through it**, and a figure is raised only
  with a reason written here. The JavaScript heap is held too where the browser says what it is (Chromium): 450 MB in
  flight and aboard (`HEAP` in tools/mem-test.mjs). A flight of days set it (issue #173): Gemini VII's fourteen-day
  record run held 530 MB in flight when it kept every step of its coast, and holds 369 (388 aboard) now that a quiet
  coast keeps only the samples its motion changed between (simulator.md, "The core"; `--flight usa/gemini/gt-7`).
- **Two tiers, decided once as the page opens** (`viewer/tier.ts`; `sr.stage.tier`). `full` is every size as it was
  made, and a desktop's picture is not touched by any of this (main against the branch, frozen, 1440x900: the pixels
  that differ are the clouds' and the sea's, which go by the time since the page opened, and as many differ between
  two loads of main). `lighter` is for a device that says it is constrained (its first pointer is a finger, as on
  every phone and tablet, whose Safari reports no memory; or it reports 4 GB or less; or its GPU takes no texture or
  renderbuffer of 8192), never by the browser's name; "Lighter graphics" in the controls chooses or refuses it on any
  machine (prefs `lighter`, `lighterOff`; it reloads, since what a tier allocates is allocated at the start), and
  `?lighter` / `?lighter=0` do it for one visit.
- **On every device:** the cabin's pictures (its panels) are not sent as the page
  opens but by the cabin, a picture a frame, as the eye comes within 60 m of the vehicle (cabin.ts, `send`); three
  sends a picture whole, so the largest is one long frame, once. A picture two of a flight's models wear (the NASA
  insignia, the pilot's name: on the suit, the spacecraft and its cabin, each file with its own copy) is held once
  (`Stage.sharePictures`, by its name, size and how it is read): Liberty Bell 7's site held three of each, and was 402
  MiB on foot, over the 400; 398 with one.
- **What the lighter tier changes, and what of it can be seen:**
  - *Nothing made that is not on show (no loss).* Only the levels of detail in view are sent to the GPU as the page
    opens (every level's shaders are still built: `warm`); another level is sent when first drawn. Which levels are in
    view is judged at the drawing's own size: `warm` sizes the canvas first (`Pipeline.fit`). Since the canvas came to
    be sized as a frame begins (88e7892d), `warm` drew before any frame had, at three's default 300 by 150, and sent
    buffers the frames that followed did not use: Freedom 7's site as a phone held 7 to 9 MiB more of them, 401 to 403
    MiB on foot, over the 400 (394 before that commit, 395 with the canvas sized first). The whole Earth's
    cube is made from 150 m up, the relief and colours when the eye passes 1500 m and never by the timer (later.ts);
    each picture is decoded, copied in and let go before the next is fetched, not six decoded faces at once. A model's pictures are sent when first drawn, not all at the start; the cabin's only once the inside is
    drawn, and let go again when it is not. The other look's shaders are built at the first T, which then takes a
    moment. On foot there is no second fine shadow map (shadowcache.ts off: the same picture, more drawing), the
    walk's map is let go two seconds after a walk and not thirty, and only one of the Sun's fine maps is held at a
    time. Triangles are listed in two bytes a corner where a mesh has under 65,536 vertices (the same triangles).
  - *Sizes (seen, if looked for).* The Sun's fine map 2048 for 4096: a texel on the ground is twice the full tier's, so a shadow's edge in a close view is softer. The
    far map 2048 for 4096: the soft shadows of things past the fine map's edge are softer still.
    The sky's map 1024 for 2048. On foot the fine map is 3072 over 36 m (a desk has 8192 over 52 m). A model's picture of 2048 a side or more is sent at half size each way
    (the cabin's main panel 2048 for 4096: 0.27 mm a texel, where a phone's pixel at the couch's distance is 0.6 mm;
    with the lens zoomed in past twice it is the picture that gives out first). The periscope's cube 512 a face for
    1024. The region's flat maps 2048 a layer for 4096 (the near map's coast 78 m a texel for 39, kept as a distance,
    so it is a smooth line either way, and from the ground at the horizon). The whole Earth's cube 1024 a face for
    2048 and its colours and relief at half size each way (globe.ts `small`, which was meant for this and never true
    on a phone: it compared device pixels): past the region's own maps coasts are rounder and the land's tones
    softer. Drawing pixels stay 1.5 a CSS pixel, as a finger's screen had already.
  - *Not changed:* the frame's 4x multisampling and half floats, the clouds' field (4096) and the ground's
    cover maps (two of 2048), anything's shape. Those are the next to weigh if the budget must come down;
    each is somebody's picture. The shadow maps' colour attachments, which nothing reads, stay: three's
    WebGLRenderer makes no target without one (a `count` of 0 is WebGPURenderer's only), and they are one byte a
    texel (R8), a quarter of the depth's.
- **The front page holds its own picture and nothing of a flight** (app/front/scene.ts: the Earth's three cubes, the Moon's
  maps and mesh, the canvas), where it had been Freedom 7's launch site behind a veil. `pnpm test:front` holds it
  to 90 MiB as a phone (74 with the Moon's apron and blocks; 71 before them), and the most at any moment while a flight's gallery arrives over it to 350: the picture is let go only when the flight is there to be seen, so for those
  seconds the page holds both. A context that has been
  let go is counted as holding nothing (mem.ts), which is what losing it means.
- **The Lineup holds every vehicle, coarsest first** (app/lineup/scene.ts; gallery.md, "The Lineup"). Every level is
  drawn joined by paint (app/lineup/merge.ts): a corner in ten bytes where the GLB's took thirty-two (the position in
  shorts across its piece's box, the normal in bytes, its paint's number in one), triangles listed in two bytes, and each
  file fetched and joined once and shared by every vehicle on it (shelf.ts: Vostok 3 to 6 are one coarsest file). As a
  phone, with nineteen vehicles: 149 MiB with the row up, of which the row's own share, which grows with every flight,
  is 1.55 MiB a vehicle (its coarsest level and its shadow; 3.60 before the levels were joined, and 1.66 for 4.18 at
  1280); the rest is the frame (34), the hall's room, and up to 96 of finer levels (`ALLOWANCE`, given to what is looked
  at: `allot`). A level that is let go is released whole, its pictures closed, once no vehicle has it. A vehicle's pictures
  are sent no larger than 1024 a side there, on every device (a cabin's panel is read from its couch, not from across a
  hall: with them whole, six Mercury vehicles in full were 890 MiB). `pnpm test:lineup` holds it to 180 with the row up,
  190 with one framed and 200 at any moment while the row is stepped through (measured: 149, 169, 169; with twenty-one
  vehicles, two of them with a docking target beside them, 152, 173, 173, the row in 210 draw calls of the 220 it is held to), and the row's
  share to 1.8 a vehicle: at 1.55 the 240 it was held to would hold some seventy-eight vehicles (twenty-six before), and
  the launch site's 350 some hundred and forty-nine.
  With Apollo 13, the 45-vehicle overview takes 217 draw calls at 1280 px. Small transparent panes submit their back faces before their front faces in a single draw, preserving the blend order where the panes overlap.
  With Apollo 14, the 46-vehicle overview takes 218 draw calls at 1280 px. Constant emissive colours, including the Apollo docking target’s green, share the paint draw in both looks. Materials with emission textures keep their own draws.
  With Apollo 17, the 49-vehicle overview takes 218 draw calls at 1280 px. Opaque paint shared by identical coarsest
  levels is instanced across visible stands. During a level change each fading vehicle draws its own materials.
- **Another flight lets the last one go** (app/main.ts, session.ts; gallery.md, "Back and Forward"). The page is not
  loaded again: the site's stage is loaded again (`Stage.load`), and lets go of every model the next flight has not
  got and the place round its pad if the next is at another place or on another day (`Settings.drop`: the place's
  trees, its own uniforms' maps and bakes, its reflections, its weather's map and whoever listened for it;
  viewer/dispose.ts). What every place reads alike (the atmosphere's tables, the clouds' march) stays with whoever
  made it. A place's air and weather are its setting's (`Setting.air`: air.ts `PlaceAir`, its clouds' drift and
  churn; `Setting.weather`: weathermap.ts `WeatherMap`, whose listeners stop with the function `onArrive` returns or
  all at once when it goes). The globe reads its setting’s weather uniforms directly. The cloud pass binds that same map
  when its stage changes settings. Three’s uniform library shares `uCloudDrift` and its fellows by reference. The air a place
  installs in three's chunks is that day's, put in place of the last's. `pnpm test:flights` holds each place, after the
  first round, to what it held the round before.
- **A lost context is not a dead page** (`viewer/lost.ts`). `webglcontextlost` on a stage's canvas stops its loop for
  good and puts up a word with "Reload with lighter graphics" (which chooses the lighter tier and remembers it) and
  "Reload"; nothing reloads by itself, so there is no loop for the browser to give up on. An allocation the GPU
  refused while the page opened (out of memory, or the frame's target incomplete: asked once, at the end of `warm`)
  puts up the same word. A context given back (`webglcontextrestored`) is not taken up: what was drawn into targets
  once (packed maps, baked ground, the clouds' field) went with the old one, and the word says so.

## The Earth from height

What is seen from above the air is meant to stand beside photographs from orbit (the owner's word: clouds,
air and flight effects real, the ground near the eye designed). What keeps it so:

- **Above the air the light is where the eye is, not the site's hour.** A ground setting is used all the way up, and
  its light, exposure, fill and reflections are handed over by the air left above the eye (`airAbove`) from the
  day at the site to the light above the air (backdrops.ts `space`): the Sun's beam as it reaches the eye (through
  what air is left, gone behind the Earth's edge seen from the eye's own plumb line and height), the sunlit ground's
  exposure while the Sun shows and the night's in the Earth's shadow, and for fill the sunlit Earth's light by its
  share of the sky and its phase. So a vehicle over the night at the Cape is in sunlight and drawn at a day's
  exposure, and the Earth beside it is not washed out. Each is a smooth function of the eye's height and of the Sun
  over its horizon (asked again as the Sun crosses the edge, a hundredth of its disc at a time), and on the ground the
  day is given back to the bit.
- **The stars are seen by an eye.** Every star is drawn from the faintest the eye sees (heavens.ts `pointsMaterial`):
  a blur a pixel or so across, more light in it the brighter the star, spreading only past what its middle holds, in
  its black body's colour (paler the fainter). Above the air that limit is the eye's own for what is lit in view
  (eye.ts `StarEye`, stepped each frame by `Stage.seeStars`, settled at once on a frozen stage), so beside a sunlit
  vehicle or Earth the faint stars go and the rest dim, and looking away they come back over minutes. The Milky Way is
  drawn in proportion to the map's light (no lift of the faint ground), faint, dimmed with the stars. What the Earth
  hides is the cap under the eye's own horizon (`Heavens.horizon`), never the site's horizon plane: from 100,000 km
  that was a straight edge across the sky. The cel look draws the same stars as flat dots in five sizes and the band as
  two flat tones (`Heavens.cel`, through `Setting.simplify`).
- **Data is baked, cited and dated.** Relief and the sea's bed are ETOPO 2022, the land's colours Blue Marble
  (May 2004), on the globe's cube and, finer, on a plane over the site's region (`pnpm globe:surface`; needs
  GDAL; downloads stay outside the repo; `--region <name>` bakes one region and leaves the others' files as they
  were). The colours are 2004's land, not 1961's: say so where it matters. A region may take another month of 2004
  for the season of its flights (Tyuratam's is April's: the steppe's short green).
  A region is its place's (`PlaceDef.region`, with the bounds, month and `banks` the surface bake reads in
  `region.surface`: pale sand under clear water): the sea's colour is worked from depth (`globeWater`), bright only there.
- **A place's ground is data, laid round the flight's pad.** Each place's `ground.ts` (`GroundSpec`) gives its land,
  plants and what stood round it (dated: drawn only on a day it stood); `groundPlace` lays it on the compass
  round whichever pad is the origin, at that pad's `grade` under its model's zero (SiteDef: a hand's breadth at a pad laid
  at grade, the deck's 22 ft at Complex 14) (`compass.ts`: latitude and longitude through `frames.ts`) and the setting is kept
  by place, pad and day. The globe leaves each place's ground its square (`Hole`, one for each ground there is, each at
  its own height): the site's first.
- **The weather is a day's, and the day is the flight's.** A flight's `weather` (types.ts: `DayWeather`; a
  `weather.ts` beside its `flight.ts`) is what was observed at or nearest its site at the hour nearest liftoff:
  the low cloud, the middle deck, the high cloud, the wind, how far one could see, each figure a `Measure`, and
  `beyond` for what a report says of a stretch of country. `viewer/day.ts` turns it once into what is drawn
  (`dayOf`), and nothing else in the viewer holds a figure of any day's sky: not a place's `ground.ts`, not `weather.ts`. A
  flight with none stands under its place's (`PlaceDef.weather`), and then under a clear sky: both estimates.
  - A station reporting ten tenths stratocumulus, as Kennedy did for Apollo 12, gives the pad diffuse daylight. The direct solar beam, sky colour and reflections recover as the eye crosses the layer or leaves the station’s coverage. The optical response and the rendered sheet’s 300 m thickness are estimates.
  - **A day is written into the shaders, not handed to them.** A setting has one day (one for each pad and day): its
    figures are text in the shaders that draw it (`sheetsGlsl`, `weatherGlsl`, `overGlsl`, the shared chunk in
    air.ts, the globe's shade), and what a day does not have is not in the text at all (weather.ts: `highOf`).
    So on a day whose record has no high cloud every shader is, comments aside, what it was before a flight
    could give its day, and so is every pixel: tests/weather.test.mjs pins the sheets' and the map's text for
    Freedom 7's day, and the two builds were compared program by program and frame by frame when this was made
    (288 programs the same text; the sky from the pad and from 3, 8, 12 and 150 km the same to the last bit, in
    both looks). Two page loads can be compared so, whatever `pnpm bench` says of them, once what goes by the
    time since the page opened is put to one instant in each: freeze the stage, then `setting.tick(120 - e)`
    with `e` the seconds ticked so far, which the billows' rise gives (`stage.clouds.uniforms.uRise.value / 0.4`):
    the clouds' drift, the surf and the plants' sway are all the setting's tick. Handed over as uniforms instead, with every new term nothing on such a day, five pixels in a
    million came out a level different: the compiler orders and fuses arithmetic by the whole expression, not by
    what its terms come to. The cloud pass's shader is therefore made when the day is known (`CloudPass.dress`:
    the first time there is air with clouds or sheets in it, under the curtain), not when the stage is.
  - **The record holds at the site, layer by layer, whatever lies round it**: the cumulus within 12 km
    (`coverNear`), the deck within 40 km (`deckCoverAt`), the high cloud as far as an observer under it sees it
    (`reportReach`, `highCoverAt`; for fibres, not a veil, out to a lobed line, `heldDistance`, in the map and the
    shaders alike: along a circle it was a disc from height, with an edge in the cel look), and before the map has
    come in, everywhere. A record's stretch of country
    holds all over it (`weatherAt`: `MapDay.beyond`; tests/weather.test.mjs holds 21 July's).
  - **Everything else is estimated and says so**: `viewer/weather.ts` builds a plausible morning from the land
    map, the relief and the day's wind; no chart or reanalysis of any day has been read.
  - **One map is baked for each region and day** (`public/globe/<region>.<date>.weather.png`, `pnpm
    globe:weather`, every flight with a weather.ts): not one map with the record blended in as it is drawn, and not
    parameters to the shaders. weather.ts says why: a day's weather is not another's with a number changed, a
    stretch of country is a shape on a map, and a map a day leaves every shader as it was (one texture, nothing
    more for each pixel), so the first day's file and its pictures are what they were. Bake again after changing
    weather.ts, a flight's weather, the land map or the relief.
  - **High cloud is fibres or a veil.** Cirrus is `cirrusAt`'s fibres, never more than half opaque. Cirrostratus
    over the whole sky is `veilAt`: a smooth sheet as deep as the record's optical depth, the Sun's disc and a
    glow through it, whiter toward the horizon, a white sheet from above, one flat paler tone in the cel look from under it and its fibres in two flat tones from above it.
    It is lit by the Sun at its own height and from the Sun's own direction (`highSun`, `uTrueSun`: lit before
    sunrise on the ground; the scene's one light is the Moon by night and points nowhere in between, and a veil
    lit by it stepped at sunrise). What is under it has
    the Sun through it by one rule (`veilShade`, day.ts and weather.ts: half the depth along the slant, since
    ice sends half of what it scatters on beside the beam) in four places that must agree: the shared chunk
    (air.ts: `veilLightUniform`, one number set with the light, for what is below the veil's height), the
    marched cumulus (`sunUnder`), the far cumulus and the deck (clouds.ts), the globe (`sheetsShade`). What it
    takes it mostly gives back as the sky's light (`VEIL_DOWN`): to the clouds under it (`veilGlow`) and to the
    scene through the reflections' sky, which has the veil in it (backdrops.ts); the haze and the horizon lose
    their blue under it. Shadows under it are softer (`Setting.shadowRadius`). All of it follows the Sun's
    height smoothly: light must never step (world.md). Its opacity, its light and the half are estimated.
  - **A day without cumulus still has its sheets** (Vostok 1: cirrus and nothing under it): nothing is marched,
    the sheets are laid over the frame, and the chunk and the globe carry only the veil's shade.
  - A new figure of a day goes in the flight's `weather.ts` with its source; a new way of drawing one goes in
    day.ts as a stated rule. Never a constant in a place's file.
  - **The air over the pad is a day's too.** `DayWeather.aloft` is a column (pressure, height, temperature and wind at
    each level) and `DayWeather.hours` the surface hour by hour round liftoff: a sounding from the record where one has
    been read (`documented`), else ERA5's at the hour nearest liftoff (`derived`: `aloft.ts` beside weather.ts, baked by
    `pnpm era5:aloft`). They are for the simulator (world.md, "The air aloft"), and the hours move the wind drawn.
  - **The wind follows the clock through the day's hours** (day.ts `windsOf`, given the clock's instant by `Setting.at`
    every frame). The record's wind is the liftoff hour's; the hours' wind (ERA5's cell, not the station) is turned and
    scaled once into it at liftoff, and the wind drawn at any instant is the hours' then, so turned and scaled: the
    plants lean in it (flora.ts `blow`, through `breeze`), the low cloud drifts on its own wind turned alike
    (`PlaceAir.blow`), and the sea's waves and glint are its (`Globe.seaWind`: `uGlobeSea`, a uniform, not text, since it
    changes by the frame, each figure rounded as the text had it). It is a function of the instant, straight between the
    hours, so it never steps as the clock runs and a jump of the clock is shown at once; at liftoff it is the record's to
    the bit, so the picture at T-0 is what it was. Outside the hours the nearest holds (`Setting.blowing.held`). The hours
    give no cloud: the cover, the decks and the high cloud stay the record's all day, and the map's streets lie along the
    liftoff hour's wind. `pnpm test:winds` reads the plants', the cloud's and the sea's uniforms at the first hour,
    liftoff and the last for every flight with hours, against day.ts worked outside the page.
- **The sea where a flight comes down moves, and is the simulator's.** Round the point the run on show came down at,
  a square of the sea 4 km across (`viewer/swell.ts`, laid by `Globe.swell` from `Ascent.down`) is drawn by the globe's
  own shading with the day's waves on it (`DayWeather.sea`, sim/sea.ts: the same function of the instant and the place
  that floats the capsule), written into its shader as text. Its points are raised by every train the mesh is fine
  enough to carry (a sixth of its length), each pixel lit by the slope of every train larger than it, and short waves
  drawn in the light only, which nothing rides: in the real look the chop (`chopOf`), 40 sines spread in length from
  most of the shortest train's down to a few centimetres and in heading round it, so that no pattern repeats, each faded out before it nears a pixel (a few
  sines crossing the trains made a checkerboard of the glitter; `tests/swell.test.mjs` holds the slopes to no lattice),
  their slope together what Cox and Munk give for the hour's wind less what the trains carry (`uSwellChop`, estimated);
  in the cel look a few (`RIPPLES`, estimated), which its flat tones draw as bands. All of them die away by the square's edge, where it is the globe's level sea in the same light; the
  globe leaves the square to it (its last `Hole`, a metre or two inside, so the two overlap and never part). A body
  afloat is drawn at its height over still water, heeled as the run has it, so it rides the swell that is drawn and its
  waterline is the sea's; the sea in its cabin is a level surface where the run has it (viewer/flooding.ts), translucent
  in both looks, drawn after what is opaque; the camera stays over the drawn waves (`Globe.swellHeight` in the stage's `clearance`), and the chase view's pivot
  stays on the surface when what it follows goes under, so a sinking capsule is watched going from above. A day
  without a sea (Vostok's steppe) has no square.
- **One field, three readers.** The cumulus's noise, cut where the weather says (`cumulusBias`), is read by
  the march's bake, the far cover (`farCumulus`) and the globe's shadows (`globeShade`): change one, change
  all. The far cover is slices of the same heap the volume marches, then the field averaged along a pixel's
  length, then cover alone: each fades into the next by the pixel's footprint, so nothing ends in a circle
  and nothing under a pixel is drawn.
- **From far above, cumulus are cells.** Where a pixel takes in 45 to 90 m of the field and more, the far cover and
  the globe's shadows read the field through `cumulusCells` (weather.ts: rounded, lobed domes where the noise is
  over its cut) instead of the noise cut at a level, which is a torn shape. Nearer, it is the noise, which the
  volume is heaped on: a cloud between the two is taken apart, 55 to 110 km off, never cross-faded
  (`cellsBlend`: first what of it is not a cell goes, then the cells where it had none come up; a mean of the two was
  both pictures at once). The cells are many and small (300 m
  apart, 150 to 700 m across, most of them small and low, so grey and half seen through) with a few broad heaps;
  a cell under a few pixels is lit evenly. What they cover is measured against the cover asked for (the figures
  are in weather.ts: `SCATTER` spreads the cells between the clumps and `SCATTER_SHIFT` keeps their cover; `MORPH` keeps
  the cover half way through the morph): change a cell's breadth or how many stand and measure again. Whether a cell stands is worked out at
  the cell's own middle from the coarse octaves' corners, read once a pixel (`cellsCorners`): not from the value and
  slope at the pixel (the same cell then stood for one pixel and not the next, and specks came and went), and not by
  reading the noise at each middle (nine cells, up to five times a pixel: dear in flight). A cell comes
  up from nothing as the field passes its cut, and one under three pixels across is spread over the pixels round it
  (`gHaze`) instead of being drawn as a dot that is there or not by where a pixel's middle falls; the veil between
  cells has an edge as soft as the pixel. Flips a frame on the climb, straight down: 47 to 13 from 187 km, 21 to 12
  from 150.
- **The middle deck is cloudlets of its own size, not tiles or puddles.** Round the site it is the day's record, at
  the record's height (written into the shaders: `sheetsGlsl`): on 5 May 1961 an eighth of altocumulus at 3,600 m (Patrick, 10:00 EST, NOAA ISD),
  which is patches over 0.30 of the sky, their cloudlets covering some 0.45 of a patch; on 21 July two eighths at
  5,400 m, patches over 0.43 (day.ts: `deckPatches`, measured: `DECK_SHARE`). Near to, `deckAt` (weather.ts) draws domes on a scatter of points `DECK_CELL` (120 m)
  apart, 70 to 220 m across (an altocumulus element is 1 to 5 degrees wide from under it: 60 to 300 m at that height),
  each heaped of puffs and frayed at its rim, standing apart where a patch is thin and packed with dark creases where
  it is thick: so from 7 to 25 km up a patch is a fine grain. Every figure of its detail was made on a plane where the
  cloudlets are 250 m apart and is read through it (`xs`, `fs`). Its slope is handed to clouds.ts (`gDeckSlope`), which
  lights its top by how it faces the Sun, and what lies in the shadow of the cloudlet beside it toward the Sun is
  darker (`gDeckShade`, `gDeckSun`). How many stand is what makes them cover the patch's share (`DECK_PRESENCE`,
  measured: change a dome's breadth, the puffs or the opacity and measure again), and each stands by the share at its
  own middle. It had been cells that each filled their ground with pixel-soft lanes between (a Voronoi mosaic, white
  plates with ruled cracks: the owner's ice floes, tuned by flips a frame and never set beside a photograph), and then
  domes 250 m apart that ran together into puddles a kilometre across. It is judged against photographs from
  airliners (docs/sources.md) as well as by its flicker. What keeps a field of small cloudlets still as the eye climbs:
  two run together over five pixels' worth at the least and a rim is as soft as two (a crease or an edge of one pixel
  between cloudlets 2 pixels a frame apart is what flipped); how many stand is read for the pixel (`DECK_PRESENCE` has
  a row a pixel size), since the broader union covers more; and in the cel look, which cuts each sharp, the cloudlets
  go to their mean at three and a half times the pixel, and one under three pixels across is not drawn (`gDeckCel`:
  softening the cut flickered more, not less). In the cel look the union is three pixels' worth, not five (cut at half,
  so broad a union ran the cloudlets into one white sheet with the sea in round holes), each cloudlet shrinks away flat
  as it goes to the mean (faded, they were a band of ghosts), and the mean is not cut but added as light, the sky's at
  an eighth over each patch with an edge (`gDeckBody`, `gDeckMean`, `gDeckNear`): near, separate cloudlets with the sea
  between; far, the same sea a tone lighter. (In the flip count every hard edge of the cel look scores, along the sides of
  each cloudlet, as if the count's chase view swayed a little between its frames: fewer, larger shapes lower it.)
- **The clouds stand in the air, not round the eye.** A cloud moves with the day's wind and with nothing else: what is
  drawn of it may depend on how far off it is only through what a pixel can show (each level of detail by the pixel's
  footprint), never through a distance from the eye. The sheets are layers the eye climbs into and out of the top of
  (clouds.ts `SHEET_DEPTH`: the deck 300 m deep from the record's base, the high cloud 800 m about its height, as the
  shared chunk's veil steps the Sun's light; both estimated): a ray is given as much of a layer as it passes through
  (`layerThrough`), all of it from outside, from inside what is left of it that way, and is drawn half way through
  that part (from outside the layer's middle, so the deck 150 m over its base, while its shadow is still cast from
  the base: 400 m off in a dapple 3 km across at a low Sun; from inside, half way to where the ray
  leaves it), so what is drawn where does not jump as the eye goes in or out; a ray a little under level from inside
  or over a layer meets it whole again far off, over the Earth's curve, behind. In the cel look a sheet's tones are cut from the
  whole layer and laid on by the share passed through (cut from the share, each flat tone swept over the view at
  once). They had been faded out within 3 km (the deck) and 8 km (the high cloud) of the eye: on Liberty Bell 7's
  climb a hole went up with the vehicle, the marched cumulus showing through it round the ship as if they followed it,
  and the veil overhead was clear within 8 km of it all the way up to it. The march itself was measured world-fixed
  then and is held so: `pnpm test:clouds` flies a held camera up through each flight's layers at 250 m/s, carries every
  point of cloud surface the march finds into the next frame by the world and the wind (97 % at least where the next
  frame's march has it, 0.5 % at most drawn unchanged for three frames at the pixel it was at), looks at each sheet
  from 300 m and 2 km off (the same), and crosses each layer looking level and down (a change from one frame to the
  next must shrink as the climb between them is halved: a step does not). It also looks straight down from 300 m to 25 km over each layer
  and moves the eye two ways by a hundredth of its height: under 1 % of the frame's edges may stay where they were (the
  cel look's veil from above was cut from its opacity aslant, so a flat tone ended in a circle round the view straight
  down; it is cut from the veil's own opacity now, and only thickened aslant).
- **A glow hides nothing.** What writes no depth and stands in front of cloud (fire, smoke, glass, the glow of entry:
  clouds.ts `veils`) is drawn again on its own, writing how much of what is behind it it hides and, apart, the light it
  adds (`CloudPass.split`). Cloud behind it is laid over the frame through what it hides, and its light is given back
  over that cloud (`cloudsOver`): its light as the frame has it, so the air seen from above (globe.ts), which the frame
  draws over them, is drawn over them there as well (given back whole, it laid a bright line along the limb wherever
  cloud was there: Vostok 2 at T+90400 from beside). Fire, smoke and glass hide as they cover and give nothing back; a glow is light only.
  Taken as hiding up to six tenths of what was behind it, the glow of entry took the cloud behind it out of the frame
  and left the sea under it: from Freedom 7's wake at T+510 a disc round the view with the cloud cut away (tools/glow-test.mjs's
  failing pose). `pnpm test:clouds` holds that no pixel is darker with the glow than without it, there and beside it.
- **The deck's shadow is its patches', on everything, from above.** `deckShadeAt` (weather.ts) is the deck where the
  ray to the Sun crosses it, as its patches with the share of each that is cloud, not its cloudlets (whose shadows the
  Sun's disc blurs by 33 m): a soft grey dapple 3 km from each patch away from the Sun at liftoff (Sun at 50 degrees).
  The globe has it in `globeShade`, and every material that takes the haze in the shared chunk (air.ts), by
  `deckShadeUniform`: none while the eye is under 1 km, all of it from 3 km up, so it costs nothing on foot.
- **Nothing above a layer is in its shadow.** The cumulus's shadow (air.ts `cloudShade`) and the deck's (`deckShadeHere`)
  are each read where the ray toward the Sun crosses the layer's height, which for a point above the layer is behind it:
  a vehicle in space read the clouds it had left below, sweeping over them at kilometres a second, and dimmed by up to
  12 levels for a frame or three, again and again (Apollo 11 from the chase view, T+160 to T+760: 446 reversals in
  4,187 frames). Each fades out over the upper part of its layer (`underLayer`), by the point's height above the sea
  along the Earth's curve (`airHeight`: the scene's frame is flat, and 2,000 km downrange the sea is 300 km under it).
  `pnpm test:spacelight` flies the record's flight past the cloud and counts the vehicle's flickers at 8x and 1x.
- **The field is organised by where it is.** The weather map's alpha is land (`pnpm globe:weather` bakes it):
  over land the streets are straight and strong; over the sea they are weak and bend, and clusters and arcs
  (`cumulusArcs`) are most of the pattern. All of it is in `cumulusBias`, which the bake, the far cover and the
  globe's shadows all read.
- **A marched cloud's light is taken over a pixel, not at a point of it.** Whatever the march reads to light a
  step (which way the skin faces, clouds.ts `FACING`) is read across the pixel's own breadth on the cloud: read over
  4.5 m from 20 km, where a pixel is 14 m, a far cloud's face was lit as by chance and 15 pixels a frame flipped on
  the climb. And every marched pixel says where its cloud is (its near side, and its far side if it never hides half
  of what is behind): thin cloud left at the empty pixel's 60 km was laid over nothing nearer than that, so from
  above every cloud was cut at half opacity in a hard stair that jumped as the eye moved (another 15).
- **Far cloud is its mean over the pixel's whole footprint.** Looked along, a pixel takes in kilometres of a layer
  one way and metres the other. The far cumulus and the sheets are read with the footprint's true length (never a
  clamped cosine): each size of their noise is left at its mean as that length passes it, and the spread of what was
  left out softens the cut (`cloudNoiseKept`, deckAt's `left`), so the cover is kept and a row far aslant is a soft
  band. Point-sampled, each row was another place: dashes along the horizon from the pad, and 1,700 pixels a frame
  flipping in the chase view at T+20 (now 6 over the scene's own). Measure the chase view with the clouds on.
- **The clouds' plane goes with the eye, and past the site's map the weather is the far weather's.** A layer of cloud
  is a field on a plane (noise in metres, a map, streets along a wind), and for as far as a flight could be seen from
  its pad that plane was the site's own: a point of the Earth put straight down onto the scene's x and z. No plane is
  a map of a sphere. A quarter of the way round, the ground stands on edge to the site's plane and the field on it was
  drawn out fifty times along the way there, in streaks running to the horizon; further, the far side was laid back
  over the near; and past the map's edge, 2,048 km from the site, its last texels were ruled across the sea in bands
  (the owner's Apollo, coasting at T+28:34 after a time lapse; the lapse had nothing to do with it but to carry the
  eye there: the clouds drift by the frame's seconds, and the clock put on eight hours at a site leaves them as they
  were). Three things, each stated once:
  - **The frame** (`viewer/cloudframe.ts`, the place's air: air.ts `PlaceAir.follow`, asked by the setting's
    `attend` before anything of a frame is drawn). Within 300 km of the site it is the scene's, to the bit: every
    picture of a site is what it was. Past that it is rolled after the eye over the Earth without slipping or
    twisting, so the ground under the eye keeps its place on the plane and everything in view is within a few degrees
    of the frame's pole. The cloud pass turns the eye, the camera and the ways to the Sun into the frame and its
    shaders are told nothing; what is drawn in the scene's own frame (the globe's shadows, the shared chunk's) goes
    through `cloudWorld`. A cloud and its shadow are read through the one frame, so they go together.
  - **What it costs.** Away from under the eye the field slips over the ground as the eye goes: by 1 - cos of how far
    round from the eye a place is, of the eye's speed (3 % at the horizon from 190 km). Which cloud stands where far
    from the site depends on the way there. And the roll is put back before a float loses the metre (`SOFT`, `HARD`):
    unseen if it can be (a cut, a time lapse, too far out for cloud), else in one frame, which small cloud stands
    where changing while the weather they make up stays; at life's pace in a low orbit once in fifty minutes at the
    most. All said in cloudframe.ts; `tests/cloudframe.test.mjs` holds the arithmetic.
  - **The weather is not read through the roll.** How much cloud there is at a place is the place's: the map is read
    at the place's own x and z from the site (`siteAt`), every distance from the site likewise (`fromSite`: the
    record holds round the site and not again on the far side, whose x and z are a near place's), and from 40 % of
    the map's breadth out it gives way to the **far weather** (`weather.ts farWeatherAt`, `tWeatherFar`): a cube read
    along the way from the Earth's middle, made in the page from noise in space, which has no edge and no pole. It is
    what the map takes the open sea to have (clusters and lanes, decks of cells, a front's band and its cirrus here
    and there), a day's own, and **estimated, all of it**: nobody here has read any day's weather past its site, and
    it knows no land. The day's own cloud all round the Earth (ERA5's, as the front page's Earth has one hour of it)
    would go in the same cube: not done.
  `pnpm test:clouds` (`--part far`) puts the eye 190 km over the site and over 17 places round the Earth from it,
  straight down, and holds that the frame's pole is under the eye at each and that what the clouds add to the frame is
  nowhere drawn out more than 12 to 1 (cirrus is fibres, to 6 to 1; the site's plane gave 50 and the map's edge ruled lines).
- **From far out the day's cloud is let go.** The weather is the place's and its day's: layers over the ground round
  the site, which from a few hundred kilometres up is the sky as it was. From where the whole Earth is in the frame it
  is a few layers wrapped round a globe whose weather that day nobody here has read, on a plane that serves the part
  of the Earth round the eye and no more (above: a third of the way to the horizon's 44 degrees it is already drawn
  out by a tenth). So it is drawn in full to an eye 1,000 km up and not at all from 2,500 km, by the height's
  logarithm between (clouds.ts `CLOUDS_FROM`, `CLOUDS_TO`, estimated; air.ts `uCloudsLeft`): one number for the clouds
  laid over the frame, for what is drawn under them (overlay.ts `cloudAhead`) and for their shadows on the globe
  (globe.ts), so a cloud and its shadow go together and nothing is cut. No view of a flight reaches that height (the
  chase view backs off 400 km at most); the map (camera.md) and a camera taken out by hand do.
- **Far cloud is not hidden by the depth buffer's steps.** Hundreds of kilometres off one step is
  kilometres: far cloud is hidden only by what is nearer by a quarter of the way (`hidden`).
- **The air is one model.** `atmosphere.ts` makes two tables once (transmittance, multiple scattering) and
  `atmScatter` walks a ray with them: the ball, the far clouds (`throughAir`) and the globe's sunlight
  (`atmSunAt`) all use it. From the ground the sky is still daysky.ts's and the haze the scene's fog; both
  go out, and the air comes in, with `airAbove`, so nothing steps on the way up. The Sun's light above the
  air is derived from the scene's own at 50 degrees, so sunlit ground, cloud and sky keep their true ratios.
- **The air is drawn whatever the near plane.** The ball is a mesh round the eye, and `fitDepth` moves the near
  plane out to whatever is nearest: looking straight down from 150 km with nothing near, the plane stood at 100 km,
  the ball was cut away whole and the sea had no air over it (every straight-down picture before this was taken so).
  The ball's vertices are pushed out past the near plane's corners where that is further than the ball (globe.ts);
  it stays nearer than the sea because the near plane is kept inside nine tenths of the eye's height. A vehicle
  further off than the ball has the whole air's light over it: a known flaw, small. **What the ball draws is the
  eye's ray, not the way from the ball's middle** (`vDir`): the ball was placed as the frame began, before the rig
  moved the eye, so in flight it was a frame's travel off-centre (30 m in 8 km), and the limb stood 4 px out and
  jumped 4 more on every long frame (the owner's "constantly changing, flickery" horizon; chase T+150 with uneven
  frames: the row profile's frame-to-frame jerk 0.36 to 0.024, the same as with even frames). The camera's shake
  still moves the eye after it is placed. So nothing it draws may depend on where it sits, how big it is or where
  the near plane is (`pnpm test:frozen`: "ball", the ball moved and resized; "near", the near plane at half).
  **Nothing on the ground reaches into the ball.** What is inside it has none of its light and what is beyond has the
  whole ray's, so ground or a structure within its radius (300 m at the least) stepped there: at Site 1, 100 m above
  the sea, it was drawn on the pad at a weight of 0.015 and made a ring 300 m out of one or two levels (Voskhod 2's
  hazy day). It is drawn only from 450 m over the ground under the eye (a place's own ground; elsewhere the sea),
  coming in by 900 m (globe.ts `AIR_CLEAR`); under that the sky and the fog are the air, and the little of the air
  from above they have already given up (a weight of 0.11 at most, at 900 m) is drawn in part or not at all.
- **The setting is told the instant and where the eye is after the camera has moved** (`Stage.attend`, just before
  `fitDepth`), never as the frame begins: the sky, haze and stars for the eye's height (`Setting.at`), what is made or
  chosen round the eye (the globe's mesh and the air's ball, the land's cells, each plant's form and how far through
  its fade by `uEye`, flora.ts) and the rooms whose lamps are lit were otherwise a frame's travel behind it. A fast
  wheel zoom from the pad at liftoff, each frame against the same pose drawn at rest: mean difference 0.29 levels
  (worst frame 0.69, 0.7 % of 4x4 cells brighter by 8 levels or more, the plants' fading bands and the haze) to 0.14
  (0.35, none). `pnpm test:frozen`, "step": a pose drawn from 8 % further and put back must be the picture on its
  first frame (it was 117,000 pixels out, by up to 182 levels).
- **The Sun's glint is Cox and Munk's.** From above the air the sea's highlight is not the material's lobe (GGX,
  whose tail put a pale glare over the whole sea) but a Gaussian spread of wave slopes for the day's wind at the ground
  (`seaSlopes`, `globeGlint`): a bounded patch round the mirror point, at its heart a quarter as bright as a white surface in the same Sun. From
  the ground the Cape's water keeps the look it was tuned to; the two are mixed by `uGlobeAbove`. The site's own
  water (land.ts) takes the same glint by the same height through `Beyond` (`beyondGlint`, `beyondGlinting`), and its
  waves and polish give way to the globe's sea at that rate, so the highlight is one patch across the edge of the
  site's ground at every height: change the glint in `glintGlsl` (globe.ts) and both follow.
- **One coast from every height.** The globe's region map (tools/globe-region.mjs, with the works built since the
  site's day undone: `region.later`, along a line or, for a sea that has shrunk, over a `ring` from a source of the
  time; a region with no coastline in it is land, and its `rivers` are drawn as channels along their middle lines) is the coast seen from above; the site's own ground has its own, finer, from the
  ground. Where the ground is handed over to the globe (by height, globe.ts `LIFT`, 3 to 20 km, its tones
  going on to the map's by 40 km, `LIFT_TONE`; and across the last of its square) the shore is one line moved from the one to the other: the land gives
  its own distance to its shore (`LandSpec.shore`) and the globe colours with the two mixed (`beyondShore`,
  `globeShoreOther`), within 300 m. Never two shores seen through each other: a site's water must be given as that
  distance, and what the site draws and the globe has must be the same things (the port's harbour is in both).
- **MODIS's true colour is not what an eye sees.** Its corrected reflectance has Rayleigh's scattering taken out,
  so its sea is navy and its land dark green; a photograph from orbit, and ours, has the air's blue over both (the
  sea straight down sends back about 3, 7 and 16 per cent of red, green and blue, most of it the air's). Compare
  cloud shapes and sizes with MODIS; compare colours with astronauts' photographs.
- **Nothing costs on the ground that is not seen there.** The ball and the globe are not drawn until the eye
  can see past the site; the sheets and far cumulus are worked out only for pixels that meet their shells.

## The Moon in the flight scene

Above the air a flight's scene draws the Moon as a body (`viewer/flightmoon.ts` `FlightMoon`, held by the ground setting as
`Setting.moon`), the front page's own (`viewer/moon.ts` `MoonBody` in its flight mode), from a dot beside the Earth to the
ground under a spacecraft 15 km over a landing site. What keeps it right:

- **Where the flight's gravity has it.** Its centre is sim/core/gravity.ts's place (DE440's where it is loaded, Meeus's of
  date otherwise), taken over the turning Earth and into the site's frame as the vehicle is (`EarthFrame.toFixed`,
  `ecefToSite`), so what the run has 110 km over the Moon is drawn 110 km over it. It is turned to its mean-Earth frame
  (world/moon.ts `meanEarthAxes`), the frame its maps and the landing sites are in. Placed for the instant in `Setting.at`
  and seen from the eye after the camera has moved (`Stage.attend`), never a frame behind: in the Earth's frame the Moon
  goes 28 km a second.
- **Drawn from the eye.** The shader is given the eye in the Moon's own frame, worked out in doubles, and the turn from that
  frame to the scene's (`uTurn`); every vertex is placed from the eye, so no float holds 384,000 km and a metre together.
- **Fine where the eye is.** Its rings are made about +Z and turned each frame to be about the point under the eye
  (`uCentre`): from low orbit the mesh is finest below and across to the horizon wherever the eye has gone round. From
  beyond 40,000 km a coarse mesh (40,000 triangles) is drawn instead: from there the most its relief can lift its edge is a
  quarter of a pixel, so the change is not seen.
- **A landing site's maps where it is near.** The whole Moon's maps are the front page's (public/front/moon.whole.jpg and
  moon.colour.jpg). Within 4,000 km of the ground the nearest Apollo landing site's finest map (481 m a texel, 728 km
  across, centred 200 km back along the way its LM came in: tools/front-moon.mjs `--sites`, public/lunar/<site>.near.*) is
  fetched and faded in with the made craters on it, and its ground whole round the LM (the apron, from
  world/lunar-ground.ts `LandingGround`: LROC's stereo and SLDEM2015); another site's fade in for it as the eye comes to be
  over that one (`MoonBody.detail`: out over 0.8 s, in over as long). A site's cast shadows are worked out toward the east
  at every texel, the lunar morning every LM came down in, and believed only while the Sun's bearing over its map is within
  3 to 8 degrees of that.
- **Nothing held on the ground.** Nothing of it is made or fetched until the eye is out of the air (as a phone, `pnpm
  test:mem` counts 426 MiB in flight against the budget's 450 with it: Freedom 7 at T+150 s is out of the air, and holds the
  whole Moon's maps at 1024 and the coarse mesh); from 24 to 48 km up
  (the setting's `space` from 0.95 to 1) it is laid over the sky's disc of the Moon by its alpha, and the disc is let go by
  as much (`Setting.eye`'s Moon, backdrops.ts), so nothing steps. The disc's sunlit radiance (heavens.ts, 0.16) and the
  body's (an albedo of 0.12 in the Sun's light above the air, 0.17) are within a few per cent.
- **Its depth.** It writes depth like the globe, and is drawn after it, so whichever is nearer covers the other (the Earth
  rising over its limb). The near plane is never past its highest ground (`HIGHEST`, 10,786 m over its sphere) and the far
  plane takes in its far side (pipeline.ts `fitDepth`); the eye stays over that ground too (`World.clearance`).
- **Its light, and the light it makes.** It is lit by the Sun's light above the air, the globe's figure, whatever the eye's
  own light (the eye in its shadow still sees its sunlit ground). It hides the Sun from an eye behind it (`sunShown`: the
  two discs' overlap, which dims the beam, sends the exposure toward the night's and takes the vehicle's light), lends the
  fill its sunlit share of the sky as the Earth does (backdrops.ts `MOONSHINE`: the Earth's figure times 0.12 over 0.3),
  and lays its light over the stars (stage.ts `seeStars`, its Bond albedo 0.11). Each is a smooth function of where the eye
  is; the sky is taken up again as either changes by a two-hundredth.
- **The cel look** draws its light in the toon ramp's flat tones (`uCel`).
- **The reflections hold the Sun far out.** The reflections are baked at a day's brightness (backdrops.ts: the gain is one
  over the light round the eye), which far from the Earth, with nothing round the eye, put the Sun's patch at 24,000: its
  blur overflowed the bake's half floats, the reflection on the vehicle was not a number, and the glow spread that over
  the frame, so every frame from some 76,000 km out was black. The gain is now held so that the patch is at most
  `BAKE_MOST` (4,000) and `environmentIntensity` undoes it, so what is seen is the same and nothing nearer the Earth
  changes.

What is simplified: only the six landing sites have maps finer than the whole Moon's 5.3 km a texel, so most of the Moon,
the far side among it, is soft from low orbit and has no made craters; away from a site's apron the near plane and the eye
are kept over the Moon's highest ground, not the ground under them; it casts no shadow on the vehicle (its eclipse dims the
Sun's light at the eye instead). The page loads DE440 before a flight whose gravity names the Moon (app/main.ts:
`wantsEphemeris`), so it and the flight's gravity are both DE440's (world.md, "Who asks").
To look at it: `sr.stage.moonPose(latitude, longitude, height, azimuth, elevation)` after setting the clock.

## The Moon as a place

Once a run is on the Moon's surface the stage stands at the landing site, in the lunar setting
(`viewer/lunar/setting.ts`, BackdropKind `moon`): the flight is loaded again there as another flight would be
(app/surface.ts `lunarStay`: the flight's own LM, its `lander` model, turned and tipped as its site says it came to rest and its pads set on the ground, `ModelDef.attitude`; the crew who went out, in what they wore there; `Stage.load`), and
the pad's place again at lift-off. The surface is a phase of Fly, not a fourth place. Until the LM lands in a run it is
asked for by hand: `sr.onMoon(site, seconds)`, `sr.offMoon()`. What keeps it right:

- **Three grounds, each where it is the best there is.** Near at hand the nested grids of LROC's stereo
  (`viewer/lunar/ground.ts` `LunarNear`: 2 m a square round the LM, out to 32.8 km), as meshes that take the Sun's
  shadows and are walked and driven on (`Setting.groundAt`); past them, for the horizon, the whole Moon (`MoonBody` in its
  flight mode with the site's finest map, held as `Setting.selfDrawn`: it draws itself in both looks), undrawn over the
  grids' square (`MoonBody.hole`) with the seam under a skirt hung 400 m from the grids' edge. From a mare the horizon is
  two or three kilometres off and all of it is the grids'; the massifs round Hadley and Taurus-Littrow beyond 33 km are the
  whole Moon's.
- **The sky is the front page's.** The Sun, the Earth and the stars are where world/moonsky.ts `skyAt` has them from the
  site at the clock's instant: the Sun's disc at its size (`OrbitBackdrop`), the Earth the front page's ball
  (`viewer/farearth.ts`) turned to the hour with its phase, its cloud ERA5's at the hour the LM landed
  (public/lunar/<site>.earth.day.jpg, `pnpm lunar:earth`), the stars those an eye adapted to the sunlit ground sees
  (`limitUnder`, the front page's rule).
- **Light never steps.** Everything is a smooth function of the instant, worked out whenever the clock moves: the Sun's
  light by the share of its disc over the level horizon (`light.ts` `disc`), the light the sunlit ground throws into a
  shadow as `environmentIntensity` over one bake of a black sky above ground of one radiance (made once: it does not
  change with the Sun's place), the exposure by the square root of how much darker the sunlit regolith is than the Earth's
  land by day (`exposureFor`, estimated, up to the night's eight times). `pnpm test:lunar` puts the clock through a
  site's sunrise and the day after its landing and holds every step of the picture's brightness under 3 levels or 8 per cent.
- **Its depth.** The near plane is the eye's height over the grids as on the Earth's ground; the far plane takes in 300 km
  (`horizon`), so a peak beyond the grids is seen over the horizon. The grids' levels lie in holes of each other and the
  whole Moon in a hole of them: no two surfaces share a place.
- **The rover's gallery scene is the same setting with a state of its own** (`viewer/lunar-driving-ground.ts`, ui/rover.ts:
  its own scene and passes, the instant the rover-site table gives), so the two share code and nothing else (gallery.md).

What is simplified: the near ground is lit as a matte surface of one colour (the far body has the Moon's own photometry:
moonground.ts `LIGHT_GLSL`), its albedo set a little above the Moon's normal one for that (ground.ts `SOIL`, estimated); the
light thrown into a shadow is level ground's, not the slopes' round it; the Earth's cloud is one hour's for the whole stay;
before sunrise the earthlit ground is near black (the eye opens no further than the night's eight times); the LM stands on
the plane its pads were measured on, not on the grids under each pad.

## The front page's picture

The Earth from out by the Moon (`src/app/front/`, its Moon `viewer/moon.ts`) is a scene of its own, on its own canvas and renderer, and not a
`Stage`: it has no models, no looks, no picking, no post-processing. What it keeps of this file's rules, in its own
terms:

- **The same Earth.** The ball's figure is the one body the globe under a flight is drawn on (`EARTH` in
  world/bodies.ts, WGS 84's radii: app/front/earth.ts and viewer/globemesh.ts both read it); `EARTH_SPHERE` is
  the sphere taken where a sphere will do, never a second figure for the ball.
- **Drawn from the eye.** Positions are doubles in the Moon's frame (view.ts). The camera stays at the origin and
  only turns; the Earth is placed by where it is from the eye and the Moon's ground by the eye's place over it, so a
  float never holds 370,000 km and a metre together. The Earth's own arithmetic (where a pixel's ray meets its air
  and its sea) is done in the Earth's frame, where every number is a few thousand kilometres.
- **No fixed near plane.** The Moon's ground and the blocks on it are the only things with depth: the near plane is
  0.4 of the least distance from the camera to any ground, which the Moon's bake works out along the path from the
  altimeter's heights (`site.clear` in moon.json: 16 m at the start; the bake fails if the path meets the ground), the
  far one past the Earth. The Earth is drawn without depth, before the Moon,
  which is in front of it wherever both are; the stars before both, on a camera of their own (heavens.ts).
- **Drawn only when the picture changes.** Every frame while the camera is on its way (six minutes and a third); settled, when
  the Earth has turned a quarter of a drawn pixel at its middle (two to five frames a second at a minute of the
  world a second), when a map is coming in, when the window changes or the Earth is being eased to another place in the
  picture. A still picture (less motion) is drawn once.
- **A lower level of detail is a rebuild.** The Earth is the globe's own maps baked small, never the globe's full
  maps (`pnpm front:earth`); the Moon's relief is baked at three sizes and each is faded in over the coarser
  from its edge (`pnpm front:moon`). Both bakes follow from view.ts's figures (the instant, the place the camera
  starts from) and tests/front.test.mjs fails until they are run again after those change.
- **A change of level fades.** A map that arrives comes up over 1.2 s; the canvas fades up when the first whole
  picture is drawn and out as a flight's fades in over it; the Moon's cast shadows, worked out for the Sun as it
  stood at the instant, are let go as the Sun moves on (gone by 8 degrees, sixteen hours of the world).
- **Near the ground it is placed from the ground.** Within 30 km of where the camera starts the Moon is a mesh of its
  own (the apron: viewer/moon.ts), its heights the altimeter's read whole in doubles (moonsite.ts: `moon.site.bin`,
  made smooth between its points) and its vertices, the blocks and the eye all given from the site's ground, not from
  the Moon's centre: from 40 m a float measured from the centre is a quarter of a metre out, and the relief maps'
  bytes are 52 m a step. The sphere is not drawn where the apron is, and the apron's outer rings take the sphere's
  heights, so the two meet; both are shaded by one function of the place, so where they overlap neither shows.
- **Below the altimeter the ground is made, and fades by its size on the screen** (moonground.ts). On the finest
  map's ground each pixel works out the craters under 2 km (thirteen octaves, one crater to a hashed cell: slope, the
  shadow in the bowl from the bowl's shape and the Sun's height, the part the near rim hides from the eye) and the
  soil's grain. An octave is drawn in full where its craters are a few pixels tall and not at all under about one,
  with a smooth step between (a shadow goes sooner than its crater), so nothing pops as the camera rises and nothing
  shimmers at the horizon; the grain is drawn by how squarely the ground is seen and not at all along itself, where it
  was streaks across the picture; from far only the altimeter's ground is left. It is fixed to the ground and hashed from
  whole numbers: the same every frame and every visit. A lighter machine leaves out the two finest octaves.
- **The blocks are real shapes with real shadows** (moonrocks.ts): up to 26,000 instanced blocks from 0.3 m up (4,000
  on the lighter tier, from 0.7 m) at four levels of detail chosen once, by each block's size over its distance from
  the site (the camera only ever goes away from them, so a level is never changed on show). A shadow is the block's
  own mesh laid on the ground's plane along the Sun's rays and multiplied over what is under it, after the ground and
  before the blocks. It is brought a 250th of the way toward the eye in the vertex shader, which moves it nowhere in
  the picture and clear of the ground in depth: on a polygon offset alone a long shadow seen along the ground was a
  row of dashes. They are drawn while the camera is under 2.5 km: above that every one is below the frame, which
  looks at the horizon, so their going is not seen.
- **One exposure for both worlds**, as a photograph has: the Sun's light is the figure the globe is lit by above the
  air, the Moon's ground is scaled to the Moon's albedo and dimmed by its phase, and the exposure is set by the
  cloud. So the Moon is asphalt beside the Earth, as it is. Nothing is made larger or brighter to fill the frame:
  the lens is a stated one (500 mm on 70 mm film, 6.3 degrees) and the Earth is a third of the frame across.
- **What is simplified** is listed in earth.ts and viewer/moon.ts (the Moon is a body of its own, `MoonBody`, which
  the front page shows): the cloud is a reanalysis's and has no detail under a quarter of a degree; the night side has
  no lights; nothing on the Moon finer than 481 m is the Moon's own (the craters, grain and blocks are made:
  `estimated`), the made craters are light and shadow with no depth (they lift no horizon and shadow neither each
  other nor a block), a block's shadow falls on the ground only, and only the finest map casts the altimeter's
  shadows; from 100 to 1,000 km up the ground is the altimeter's alone and is soft (its 481 m texel is a few pixels);
  the mid part of the path (10,000 to 20,000 km out) is drawn from the 3.7 km map and is soft. The stars are the bright
  table's 518, to the limit an eye adapted to the sunlit lunar ground in front of it sees (eye.ts `limitUnder` for that
  ground's luminance: about the fifth magnitude), drawn with the exposure undone as a flight's sky is: through six
  degrees of lens none is in the picture until the camera has settled, when one of magnitude 3.9 is, so the sky is all
  but black. Fetching the whole catalogue for a dozen faint points was weighed and left.
- **A lost context there is not the page's end**: the picture is taken away and the list of flights stays, over
  black. No word is put up (lost.ts's is a stage's).

What a frame costs, `pnpm test:front` says each run (3.6 M triangles in eleven draw calls while the blocks are in sight,
2.1 M in three after; on the lighter tier 1.3 M and 0.5 M). Measured before and after the made ground went in, the same
way on the same Apple laptop within minutes (the least of five runs of 40 frames, twice; the machine under other load,
so roughly): 1440x900 at 1, 1.2 to 1.5 ms a frame at the start before and 2.1 to 2.2 after, 0.9 to 1.3 settled before
and 1.1 to 1.4 after; as a phone (390x844 at 3, lighter tier) 0.6 to 1.3 at the start before and 1.2 to 1.4 after, 0.7
settled before and 0.7 to 1.1 after. What it holds: "Memory", above.
`pnpm bench` does not measure it (its harness turns a `Stage` over by hand). It has not been run on a real phone.

## Texture units

A fragment shader reads sixteen textures at once and no more (all WebGL 2 promises: `MAX_TEXTURE_IMAGE_UNITS`), and
one over fails to compile, on some machines only. The budget: **a lit material keeps three units free for lights**
(`UNITS_FREE` in `viewer/units.ts`), counted with the Sun's three shadow maps (near, far, and the sky's:
shadows.ts), the reflections and three's own table already in. Each shadow-casting point or spot light a material
is under takes one. Today the site's ground reads 13 and the globe 11; a model's materials far fewer.

- A development build warns in the console, a few seconds after the scene is up, of any program over the budget
  (`checkUnits`); `samplerCounts(renderer)` lists every program's samplers.
- One-channel maps are packed, not given a unit each (`viewer/pack.ts`): maps of a size as the channels of one cube
  (`packCube`: the globe's land, ice and relief are red, green and blue of `uGlobeMaps`), flat maps as the layers of
  one array texture, each in its layer's corner (`packLayer`: the region's near, wide and relief maps are layers 0 to
  2 of `uGlobeFlat`). They are copied in on the GPU texel for texel as they arrive, so what is read is the file's own
  bytes; a map that has not arrived reads 0. A new one-channel map goes into a spare channel or layer, not a new sampler.
- A site whose ground reads a table of its own bakes the land's cover maps in pairs (`LandSpec.paired`: A and B side
  by side in one texture, each read half a texel inside its own half), so the land reads two maps where it would read
  four. Tyuratam does, for its one table of heights and ways (`uWorks`, missions/ussr/places/tyuratam/works.ts): 12 units. The Cape reads 13.
- The output pass reads 13 (the clouds' composite 12, the glow 1) and is not lit: it is outside the budget, but is not to grow past 16.

In a Lineup exhibit, a top-level group marked `lineup_enclosed` stays completely enclosed in both the launch vehicle and spacecraft-only configurations. The Lineup omits its meshes when building its GPU geometry. The Gallery retains those parts, including the folded LM-3 in its adapter, at the normal inspection detail.

A vehicle whose fairing fully encloses the spacecraft sets `enclosedSpacecraft`. The Lineup skips those spacecraft draws while the closed launch vehicle stands in the row, and restores them when the visitor chooses spacecraft alone.
