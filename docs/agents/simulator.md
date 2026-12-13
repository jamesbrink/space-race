# The simulator

Part of the agent notes: start at [AGENTS.md](../../AGENTS.md).

`src/sim/` flies a flight from the record, in doubles, with no three.js. `Flight.plan` (sim/plan.ts:
`FlightPlan`, below) is the input: masses, the engines' thrust, specific impulse, exit area and
cutoff, the tilt programme, drag against Mach number, separation, retrofire, the parachutes, each a
`Measure` with its confidence and source, in SI with the source's own units in `source`.
`fly(plan, site, seaLevel)` integrates its plan (`Flight.plan`, below; RK4 at 0.05 s, every step cut to end on the next
event, so one input gives one flight to the last bit; within a step what burns and what is attached are as they are
from the step's start, so a burn that ends on a step's end is pushed through all of it and one that lights there is
not felt in it: every integrator here, batch, live and predicting, keeps that rule, and a live tick that holds a burn's
end inside it is flown in two there) in an Earth-centred frame that does not turn (the flight's,
`world/earthframe.ts` `frameOf`: the inertial frame of date, the Sun's and the published elements', which every simulator,
predictor, deck and view of a run shares; world.md),
under J2 gravity, the day's air (the column over the pad where its flight carries one, the 1976 standard
atmosphere elsewhere: air.ts `skyOf`) and drag through air that turns with the Earth and blows as the day's wind, and
returns samples and `Results`. Attitude is prescribed, not flown: the gyros' tilt going up, heat
shield first coming down. `from` starts it at separation from a given state, so the capsule's half
can be flown from what the report says separation was, whatever the booster did.

`Flight.checks` (types.ts: `FlightCheck`) are the figures the reports give (apogee, range,
speeds and climb angles at separation, loads, event times), each with an `id` that names a field of
`Results` and a `tolerance` **set before the simulator was run**. Nothing is fitted: an input is
never adjusted to bring a check in.

## One state, changed only by what pushes it

In every mode (as flown, on guidance, by hand) a craft has one state, integrated from liftoff to recovery and changed only
by forces the simulator models: thrust from the engines' data at the throttle and attitude held, gravity, the air, lift
and drag in entry, parachutes, a joint's push at a separation, a docking joint. The record (tracking points, a published
orbit, a landing) is what a run is **compared with**: the difference is a residual, recorded (src/sim/misses.ts, the
flight's mission.md), and it is never written into the state or into samples already flown. No run is put on a published
orbit, joined to a tracking fix or handed a state it did not fly to.

"As flown" is therefore the record's sequence and commands (ignitions, cutoffs or their conditions, staging, the attitude
programme, each burn's instant, attitude and length) carried out by guidance on that one state. Where a command given by
the clock alone would drift from what the hardware did, the guidance closes the loop on the state, as the real one did:

- **The last cutoff is the guidance's where the record's was** (sim/plan.ts: a trigger `{ orbit: 'published' }`). The stage
  is cut when the orbit the state is on has the record's period (world/meanelements.ts `shortOfPublished`, the published
  figures read as the coast reads them: staged.ts `orbitShort`), not at the recorded instant, which becomes a figure the run
  is held to. A stage let go so long after such a cut is let go that long after it stops (`sequenceOf`'s `wait`), cut or dry.
  A cutoff the record gives as a hardware setting is flown as that setting: a Mercury-Atlas's sustainer on its recorded
  speed, Vostok's Block E on its integrator's apparent velocity. Which it is, is the plan's data; a flight that failed keeps
  the cut it had.
- **The law steers to the orbit** (staged.ts `steer`, `lawOf`). Its unknowns are solved for the height (over the orbit's
  reference ball, or over the ellipsoid under the cutoff where the record's figure is a trajectory table's:
  `Guidance.target.over`), climb and inclination at the last cutoff. With the aiming azimuth
  given the launch plane is the record's, and the third unknown is the yaw the tangent holds out of that plane
  (`Solved.yaw`), so the inclination is reached and not left to the pad's eastward motion. A stored programme
  (`Guidance.programme`) is the first part of the law only, flown open as the gyros flew it; from `turn` the tangent takes
  over, from an angle the law solves for (`Solved.kick` is then the step in the axis there: Apollo 7's S-IVB steps 7.3
  degrees up as its closed loop begins, where the report's figure shows 8).
- **A separation is an impulse** (staged.ts `partedOff`, forces.ts `keptShare`): the spacecraft leaves with its share of
  the speed its joint pushes the two apart at, along the long axis, on the record's run as on a flight flown by hand.

- **A manoeuvre made on another craft is solved on the two as they are** (sim/pursuit.ts). The target is a craft of its
  own (`FlightPlan.target`, plan.ts `TargetDef`, one of three; staged.ts `targetOf`). `joint`: a stage the spacecraft
  let go, flown on from the parting with its side of the joint's push, by gravity and the air on its own mass and drag
  area (orbital.ts `targetFrom`). `flight`: another flight's own vehicle, by that flight's id, where that flight's
  record run has it at the same instant (staged.ts `flightTarget`, `recordWhole`: the states its run flew, and
  between two kept states what the run itself reads there, a quiet stretch of its coast flown again as `Run.at` flies it,
  sim/rails.ts, or a cubic across a step): the two clocks are set apart by the difference of the two liftoffs, to the millisecond
  (world/earthframe.ts `sinceLiftoff`), and the state is turned from that flight's frame to the ICRF and into this
  one's (`toIcrf`, `fromIcrf`: each frame is of its own liftoff's date, a third of a metre apart at the Earth's radius
  for two liftoffs 101 minutes apart). Nothing is fitted and nothing is flown that the run did not fly, so what the target's own run misses
  its record by, the flight that goes up to it inherits. The flights are known to the simulator by id through
  sim/roster.ts: missions/index.ts enrols them all, and a flight built to be met enrols itself as it is built
  (vehicles/target-flight.ts), so a test that loads the flights' files has them; a target that names a flight nobody
  enrolled is an error, not a missing target. `orbit`: a craft the record gives only an orbit for (Gemini X's second
  Agena, four months up; a workshop): a tracking vector or an element set as published, at an instant counted from a
  stated `epoch`, laid in the flight's frame (pursuit.ts `fixState`, `elementsState`: osculating or Kozai's mean
  elements, of the true equator and equinox of their own date or of the ICRF) and flown on from there, and back from
  there for an instant before it, by gravity and the air on its stated mass and drag area (orbital.ts `orbitTarget`).
  How far such a craft then is from where the record later has it is the published orbit's error and the air's, and is
  the run's finding. A target that stays up is flown as far as its plan's record says (`PlanRecord.coastUntil`: the
  Gemini targets, three days from their own liftoff, which covers the flight that went up to each;
  tests/pursuit.test.mjs), three days where it says nothing. Which form a flight uses is a matter of how near the
  target's own run is to where the record has the target when it is met, and the same test holds what the Gemini
  targets' runs miss their reports' insertion vectors by: an Agena's is on the record's orbit (it is flown to the
  table's height, speed and climb) but 20 to 39 km ahead along it and 0.13 to 0.63 degrees out of its plane, and the
  ATDA's orbit is 9.5 km of axis long, 2,700 km along by the first rendezvous. Until their ascents are held to the
  vector's place and plane, the flights that went up to them are to name the report's orbit (`orbit`), not the flight. Nothing the
  spacecraft does moves it, and no observation of the record's is written into it. A burn made on it says what it was for
  (`Action.ignite.toward`, plan.ts `Pursuit`): `reach`, the target at a stated place from the craft at a stated instant
  and in its plane (a corrective combination, a terminal phase); `level`, along the level motion, forward or back, sized so
  that at a stated instant the target stands so far ahead of the craft (a phasing burn: the Skylab profile's NC1) or so far
  above it (a height adjustment: its NC2), the one figure for the burn's one unknown, where a `reach` half a revolution on
  would ask the impossible of the plane (sim/pursuit.ts `level`); `coelliptic`, an orbit of the target's shape, and with
  `planar` in its plane as well, the wedge taken out where the burn before it brought the craft to that plane (the
  Skylab profile's NSR after its corrective combination); `station`,
  braked to rest at a stated place by the record's end of the braking and held there. As the burn lights, guidance solves
  its line and its length from the state the run is in, by flying it ahead on the run's own forces (`flyOrbit`'s
  `flyAhead`) until it does that; a braking's thrust is commanded step by step from the range and its rate, within what
  the engine gives. The firing pushes as hard as the record's did and ends when it has given what was solved
  (`OrbitFlown.burns`, `BurnFlown`). The record's impulse, and the ranges it has, are checks (`<event>.velocity`,
  `<name>.range`: `CheckWhen` `reading: 'range'`), and tools/residuals.mjs prints both. Without the target (the coast
  flown alone from the published orbit; a flight flown by hand that never let the stage go) a burn is the record's
  impulse along the record's attitude. Apollo 7's rendezvous with its S-IVB is flown so. The predicted path
  (fliers.ts `spacecraft`) does not yet solve these burns: it shows the record's.

- **A burn made for an end is solved on the run's own state and steered as the computer steered it** (sim/pursuit.ts
  `solveBurn`, sim/steering.ts; R-577 §5.3.3). Six more `Pursuit` kinds say what a burn was for: `orbit` (apoapsis and
  periapsis about the body the craft is about as the burn ends: LOI, DOI), `pericynthion` (its nearest to the Moon and when:
  a midcourse correction), `entry` (the space-fixed flight-path angle through the interface, and its instant where given:
  TEI, a return correction), `phase` (CSI: level along the motion, so that after the coelliptic burn at the next apsis the
  target stands at the terminal phase's elevation at its instant), `plane` (into the target's plane where the two cross),
  and `elevation` (TPI: lit as the target rises through the angle, looked for within a window of the record's lighting, and
  aimed to meet it once it has gone so far round). The first three need no target. As the burn lights (`flyOrbit` `light`),
  the first five are solved as External ΔV: an impulse in the local vertical, flown out ahead on the run's own forces under
  its steering (`flyBurn`, one step of `flyOrbit`'s integrator each: `flyStep`, the coast ahead on steps of a two-hundredth
  of a radian of the motion) and corrected by what the flight ahead missed by (`solveImpulse`: Gauss and Newton, damped, and
  where there are fewer conditions than components, on to the least impulse that meets them, as the ground's targeting
  sought). `elevation` is a Lambert aim point, offset twice by what the coast ahead misses it by (P34's offset target). In
  the run the burn is then flown by `Steering`: every 2 s the velocity to be gained is brought up to date (External ΔV: less
  what was sensed; Lambert: solved again, with its b term and the oblateness allowance), the thrust turned to it by the
  cross-product condition, its size the engine's thrust over the ship's mass as its propellant goes, and the engine cut at
  the instant the time to go gives once it is under four seconds (`endAt`). Its account (`BurnFlown`) carries what it was
  for (`aim`) and what the burn flown ahead reached (`reached`); its impulse is `<event>.velocity`, which a check of the
  record's holds, and tools/residuals.mjs prints both. The figures a kind is given are what the burn was aimed at; the
  impulse the record has is never an input, nor a first guess. Apollo 8's plan flies `pericynthion`, `orbit` and `entry`
  (below, "A Saturn V flies to the Moon and home"). A Newton step that only just shrinks the misses has gone past the bottom
  of a long valley and comes back over it on the next: it is halved while halving helps. A `pericynthion` can be given the
  plane the orbit about the Moon is to be in (`inclination` to the Moon's equator, its principal axes'): sought once the
  height and the time are met, along what they leave free (`Condition.nearest`, in place of the least impulse), met where
  it can be and otherwise brought as near as it goes, since an approach comes in at its own angle to the equator and no orbit
  from it is tilted less. An `orbit` whose heights the craft is not between (heights over a sphere the record was not quite
  flown about) takes the nearer where the craft is; one given `lit` is lit not by the clock but at the craft's own
  periapsis about the body it is about, looked for within a window either side of the record's instant (a circularization,
  which the ground timed so). tests/pursuit.test.mjs holds each against a closed form (Hohmann's first burn, 2 v sin(Δi/2), an entry from
  apogee by the conic, an intercept met under J2) and against Apollo 8's Mission Report (LOI solved from Table 5-II's
  ignition for its 168.5 by 60.0 n. mi.: 2990 ft/s in 246.6 s for the record's 2997 in 246.9; the first midcourse
  correction solved for the pericynthion it reached: 16.6 ft/s for the 20.4 achieved). Simplified: the attitude is where
  steering commands it, with no autopilot lag; no tail-off after the cut; the time to go by the rocket equation; the
  ground's targeting is the flight ahead on the run's own forces, not the RTCC's. The live deck's lever (with G on) is to
  take its line and its cut from the same `Steering`: not yet wired.

- **A terminal phase lit on its elevation carries its corrections and its braking with it** (sim/plan.ts `Arrival`). A
  `reach` or a `station` given `arrival: { of, at }` finishes the terminal phase the event `of` lights on an elevation,
  whose transfer the record had arrive at `at`. It waits for that burn, and once it is lit (`flyOrbit` `retime`) is lit
  as long before the arrival the burn solved (`reached.meetAt`) as the record's lighting was before `at`: a `reach`
  aimed at that arrival, a `station` come to rest by its firing's end moved as much (and held to `until`, or to that end
  where it is later), as the crew made their corrections at so many degrees to go. Where the terminal phase was not
  solved, they are lit at the record's instants. The trigger's crossing is found within the step and the state flown to
  it before the clock is set back there. A coast begun after a trigger's window opened (`from`, as the landing's aim
  flies the rest again from a later state) takes that burn as already the run's before it and never looks for it, so it
  is not lit a second time at once at the window's end. tests/pursuit.test.mjs holds Gemini VIII's terminal phase to
  this. Gemini VIII and XII keep theirs on the clock (`reach`): flown on the elevation, the record's checks hold no
  better (their mission.md files say by how much).

- **What a stopped stage lets out is a force, and its attitude is the law's** (`Craft.vents`, plan.ts `VentDef`;
  staged.ts `stackOf` `vent`, `lawOf` `attachedAt`). A stage still joined after its engine has stopped (an S-IVB in orbit
  with the spacecraft on it) pushes the stack along its long axis by its vents' curves, N against seconds from liftoff,
  in all three integrators of the ascent: `ascend`'s `forces`, the live vehicle's `accel` (stagedlive.ts) and the path
  under guidance (fliers.ts `guided`). The axis it pushes along is the attitude programme the record gives for the
  attached vehicle (`Guidance.attached`), which is part of the law's `axisAt` and no longer drawn onto the samples
  afterwards: level along the motion, pitched as the programme says, and from its freeze held among the stars (worked
  from the stack's turning rate, so the law keeps no memory and every run has the same axis). Apollo 7's vent and oxygen
  dump are the velocities the flight evaluation's platform measured, as forces.
- **A first stage's base pushes or holds back by its own pressure** (`DragDef.base`; staged.ts `stackOf` `base`). Where the
  record gives the base's force apart from the forebody's (the Saturn V: AS-503's evaluation, §20.2), the drag piece's
  curve is the forebody's axial force coefficient on the dynamic pressure, and its `base` the base's pressure over the air's
  against the height: times its factor and the piece's area it acts along the long axis, as the thrust does, in all three
  integrators (`ascend`'s `forces`, stagedlive.ts `accel`, fliers.ts `guided`), until the stage whose base it is stops.
  The fire pumps the base above the ambient between some 9 and 40 km, which no coefficient on q follows.
- **A solved burn draws what it gave** (`BurnFlown.fuel`, orbital.ts `fuelFor`; `coastEngineState` takes a run's burns).
- **The braking burn is timed for the landing place where the ground timed it so** (`PlanRecord.landing.aimed`, plan.ts
  `LandingAim`; orbital.ts `flyOrbit`, `delayed`). The ground worked every retrofire's instant from where the ship then
  was, to bring it down at a planned place. So after its last manoeuvre, and at most 3,000 s before the recorded command,
  guidance flies the run ahead with the burn's command sooner or later (in its recorded attitude, with its recorded
  impulse) until the run comes down level with the record's landing place along its own track, and the rest of the
  coast and the descent are flown on that plan (`OrbitFlown.plan`, `FlownWhole.plan`: the flight's plan with the command
  and all the clock sets off after it moved together). The recorded instant is a figure the run is held to
  (`OrbitResults.retroLate`), and the events' instants on the run follow (run.ts `orbitalEvents`). What is left is the
  miss across the track, which no timing can take off, and the time. A flight whose burn was not timed for the place it
  came down at says so beside its landing and is flown by the clock at its recorded instant: Vostok 1, Voskhod 2 (fired
  by hand a revolution late), Aurora 7 (late and yawed, 250 miles long) and Gemini 3 (short of its planned place, which
  is not in its record). A plan a hand has changed is not aimed again. The flight deck asks the plan as flown for the record's instants (run.ts `flownPlan`, deck/orbitdeck.ts `recordPlan`).
- **An entry is steered to its place on its own events** (`Hold.entry`, sim/entry.ts `EntryDef`; orbital.ts `flyOrbit`,
  `flyEntry`). A lifting entry whose record has a computer steering it to a target is not flown on the record's banks by
  the clock: from the event that sets the hold (the modules' parting) its bank is whoever has it, commanded from the state
  the run is in. Three things, kept apart. **The law** (`EntryLaw`: one command each cycle from what the computer
  navigates, `EntryNav`): the Apollo command module computer's entry programs P63 to P67 (`apolloLaw`), equation for
  equation from Colossus 2A's listing (Comanche 055, REENTRY CONTROL, with the GSOP R-577 section 5.7's flowcharts and
  names, Morth's R-532 and TN D-6725 for what each part is for), in the program's own units, its constants and the final
  phase's stored reference trajectory descaled from the listing (`CMC`, `REFERENCE`): the first attitude to 0.05 g and to
  a load KAT, constant drag, HUNTEST's range prediction and the up-control reference it finds, the ballistic arc, the
  final phase on the stored reference, the load limiter, and the lateral logic that reverses the bank's side. **The
  pilot** (`entryPilot`): who has the bank (the record's crew on a backup bank until they give the autopilot the
  commands, `EntryDef.backup`; the computer; a hand's stick while the guidance switch is off, `EntryHands`), and the
  roll that takes the capsule there, the autopilot's at its limits (its greatest rate and its two-jet acceleration; its
  dead zones are not modelled), by the shorter way unless the law says over the top. **The data** (`EntryDef`): the
  target, the banks the crew held, the computer's pad loads (LAD, LOD) and whose program its constants are taken to be,
  the roll's limits, each a `Measure`. The computer navigates on the run's own state: no platform or accelerometer error
  is modelled, so a run ends nearer its target than the flights did (Apollo 7's at 1.2 km where the reconstruction had 2.2
  nautical miles). Nothing is fitted. The run keeps what it flew (`OrbitFlown.entry`: the banks, and when each thing
  came), its results are the entry's own events as so long after the interface (`entry.sensed`, `.backup`, `.takeover`,
  `.final`, `.ended`, `.takeoverHeight`, `.reversals`, `.miss`), and the record's bank trace is held as checks of those and
  no longer flown. The attitude drawn (staged.ts `recordSamples`, `bankOn`) and the predicted path (fliers.ts
  `spacecraft`, given the run's `banks`; without them a pilot of its own from the start, which is where guidance would
  take it from there) follow the banks flown. Where the braking burn is timed for the landing place the trial flights
  are flown open (`openLoop`: no computer, the crew's backup bank to the end), since the backup bank is the one the
  ground worked to reach the place with nothing steering, and a steered entry's landing does not move with the burn's
  instant; an escape from the launch vehicle flies its entry with the lift up and nothing steering (`openLoop(plan,
  false)`). Apollo 7 is flown so (its entryG miss, 5.66 g for 3.33 with the banks by the clock, is closed: 3.33 g, the
  autopilot given the commands 233 s after the interface for the record's 238, and every `entry.*` check held);
  tests/entryguidance.test.mjs holds the law to a return from the Moon before any flight flies one (Apollo 10's entry
  from its tracked state: the first peak 6.84 g for 6.78, the final phase's 4.55 for 4.6, steering ended at 450 s for
  438.6, 0.75 nautical miles from the target; and Apollo 11's corridor, up control entered on the 1,500 mile range and
  not on the 1,285). A Gemini's computer is a second `EntryComputer` kind with a law of its own on the same pilot and
  plumbing (the pilot takes any `EntryLaw`, and a command may ask a steady roll in place of a bank,
  `EntryCommand.rolling`: the test flies a stand-in so); it is not written.
- **A body in orbit with no recorded attitude presents the mean of every attitude** (`Craft.rarefied.area`,
  `TargetDef.dragArea`): a quarter of its outside, as a convex body (Cauchy), derived from the model's own sizes, the
  attitude assumed random and said so. Apollo 7's command and service modules and its S-IVB are flown so. Where the
  record gives the attitude held (a Mercury capsule in orbit attitude, Gemini 3) the area is that attitude's.

What a run misses the record by is its finding. A flight that comes out badly wrong wants its guidance or its data put
right; a fix written into the state is not one.

## Separation and recontact

At the spacecraft's separation a run has two samples at one instant: the stack's state as it parts, and the spacecraft's a
joint's push later (above). Interpolation on either side uses the velocity for that side. Both the spacecraft and its
detached stage use the outgoing trajectory as their reference, each with its share of the joint's relative speed by the
two masses. A piece on a rotating vehicle also inherits its station's velocity and the stack's rotation.

On a hand-flown flight, `sim/contact.ts` sweeps rounded collision shapes between physics samples.
`Sheds.meet` resolves a detached part against the assembly still aboard; `Sheds.siblings` resolves
detached parts against each other. Each impact changes both outgoing trajectories. The flight deck
reports closing speed and absorbed kinetic energy. The contact impulse acts at the point of impact.
An off-centre impulse can exchange spin and translation. A centred impulse on bodies initially
without spin leaves them without spin. The response assumes frictionless, perfectly inelastic normal
contact. The rounded shapes and the moments of inertia inferred from them approximate the hardware.

A sufficiently hard impact can release visible parts. The breakup threshold is a game estimate
shared by all missions. A struck Mercury-Redstone capsule carrying its retropack can lose it through
the same joint as a commanded jettison. Its mass and centre of mass change, and the pack flies and
can collide as a separate body. Other visible fragments are pieces of the model on independent
gravity trajectories. These visual pieces neither transfer simulated mass nor produce secondary
contact impulses. The simulation does not predict material failure or crew injury.
`pnpm test:impact` flies a controlled glancing encounter and a hard encounter through the live
deck and checks the rendered flight going forward and back over the impact.

An orbital replan carries the history up to separation and rebuilds later releases on the new coast.
Nearby bodies use shorter steps. The broad phase also sweeps distant bodies, so a later return can
produce another impact. `tests/contact.test.mjs` checks momentum, absorbed energy, a fast crossing,
a near miss, and leaving and returning. `tests/separation.test.mjs` checks clearance on the historical
runs. `pnpm test:separation` checks every drop of every flight in the running viewer: on the vehicle before it leaves,
off it at every level of detail after, and moving away.

## Several craft in one run

A run can carry several craft (plan item A3; the batch half). **A craft is a connected set of a plan's bodies under the
joints that hold now** (sim/components.ts `componentsOf`): two bodies are apart once a joint has parted that lets the
one go and not the other (`JointDef.gone`); the bodies of each of `FlightPlan.craft` (what leaves the pad, then any the
plan meets in flight) are apart from the others' from the start; and a **joint made in flight** (`JointDef.formed`:
its two `PortDef`s, the mechanism's `CaptureDef`, the record crew's `ApproachDef`; its `gone` empty) joins the craft
its ports are on from its capture to its parting. A craft is named by the last of its bodies in the plan's order, and
found by any body in it (`craftHolding`, `Run.craft(body).at(t)`).

- **One machine, a view for each craft.** The hardware and the record's events are the machine's (sim/craft.ts
  `CraftState`: `joints[id].made` for a formed joint, Infinity until it is captured; `crew`, where each crew member is;
  `docking`, the approaches being flown): no two craft hold the same engine, joint or parachute. Each craft has its own
  view of it (`viewOf`: its own bodies aboard, its own attitude held), and **an event is done by the craft that holds
  what it names** (`holderOf`: an engine's body, a joint's side, a parachute's, a crew member's; an event that names no
  hardware, an attitude or an arming, by `EventDef.craft` or the commander's).
- **The crew.** `BodyDef.crew` seats them at liftoff, by ids of the plan's own (tests/names.test.mjs holds them out of
  the code); `Action.board` moves one to a body of the craft they are in, and is refused across craft (`'apart'`). The
  commander is the first named, reading the bodies from the last back (`commanderOf`); the followed craft is theirs
  (`followedOf`), and the run's `samples` stay that craft's.
- **A parting splits a craft** as a rigid body (proximity.ts `splitRigid`, forces.ts `part`): each piece keeps the
  velocity it had as part of the turning whole, and the joint's push is shared by the masses (`keptShare`).
- **A formed joint is captured by the physics.** `Action.dock` starts the record crew's approach on the craft holding
  the approach's thrusters (`ApproachDef.by`, whose `push` and `torque` are the most they give); the two craft are a
  sim/docking.ts `DockPair` (each a docking body: +Y out of its port, +Z its key, its moments the diagonal of its
  bodies' along its axis, `BodyDef.rigid`), flown on the run's own field (`DockPair.stepper`); `attempt` each step
  captures within the mechanism's limits, the machine records it (`form`), and once the probe has drawn them hard the
  two are one craft at the pair's centre of mass with its momentum, the active craft's bodies laid along the passive's
  axis (`joined`). The approach (`approachInput`) is sim/approach.ts's transposition controller made general: backed
  away at `departing`, turned end for end `turnAfter` after it began, held `standOff` off the port, then closed at
  `closing` so as to reach the port at the record's `contact`; its gains are estimated (decision 7: a record crew is
  estimated behaviour), its figures the record's, and the run's own capture is a figure held to the record's instant.
- **The batch run** (staged.ts `flyWhole`): a plan with a formed joint (`formsJoints`) is flown as several craft from
  the spacecraft's parting (`flySeveral`): the machine as the ascent left it (`machineAt`), the stack split there as a
  rigid body, every craft the plan meets in flight where its target (`TargetDef.body`) has it, all flown together
  (sim/proximity.ts `flyProximity`: steps of a quarter second while a pair is flown or two craft are within 2 km, 5 s
  otherwise, each cut to end on the clock's next event) through every docking and every parting the clock sets off
  within three hours of the last contact that is not the coast's own (`severalUntil`); then the followed craft is the
  coast's (flyOrbit from where it was left, its samples there the coast's first) and every other flies on by gravity
  alone. `FlownWhole.crafts` (`Crafts`) holds every craft's track; `Run.craft` reads it, and a run with no formed joint
  answers for the bodies aboard its one craft. `TargetDef.craft` names a craft of the same run by a body of it; a
  `joint` target is then the craft that joint let go. **A plan without a formed joint takes none of this path**, so
  every flight's figures are what they were.
- Held in tests/components.test.mjs (the craft as joints part and are made, events done by their holders, boarding
  within a craft; Apollo 9's transposition and docking flown from its first tracking fix, tests/transposition.mjs: the
  probe captured at 3:01:59.5 for the record's 3:01:59.3 at 0.300 ft/s, hard 10 s later, the extraction at 4:08:06;
  each split and the merge keep the mass to a microgram and the momentum to a part in 10^12; Apollo 7's plan, changed for
  the test to dock with its S-IVB and undock, flown from the pad through the docking to its splashdown) and in
  tests/onestate.test.mjs (every craft's track one state).
- Simplified: the moments of inertia are the diagonal along each craft's axis (no products of inertia, no centre off the
  axis); the thrusters' propellant is not taken off; no engine is lit while craft are flown together (one that is
  throws: it is the coast's to fly); no air among them; the record crew fly with no error, so the capture is as near the
  axis as the controller holds it. Not yet: the live half (the followed craft flown live and the others on their
  records, the crew switch and its key, a craft nobody flies flown by its record crew with G and B on, its burns solved
  on the live state), and an engine or a solved burn on a craft other than the followed.

## What is solid at a site

The simulator has no three.js and no GLB loader, so what stands at a site is baked for it. `pnpm collision`
(tools/collision-bake.mjs) reads the committed GLBs in node (Draco, by the page's own decoder; no Blender) and writes
`models/<flight id>/<model id>.solid.bin` for each model of every flight that has a site. The file is the flight's,
not the GLB's: a pad that is one GLB for several flights is posed by each flight's own moves and clock (Complex 39's
Pad A by Apollo 8 and by Apollo 9), so each flight has its own. Nothing is written by hand for a site: a new
flight or pad is baked by being in `missions/index.ts`, and `tests/collision.test.mjs` fails until the files are
current with their GLBs and with the flight's moves (run `pnpm collision` after `pnpm model`). A file's digest knows
its GLB and its flight's data, not the tool: change what the bake makes and bake everything again
(`pnpm collision --force`); the same test bakes one flight again and holds the committed bytes to it.

- **A structure** (a model that stands at the site and is neither a person nor what flies) is `pieces` (sim/solids.ts).
  A piece is a node that is rigid by itself: a part's top-level node, or a node inside it that a move names (an arm, a
  boom, a wagon). Its shape is axis-aligned boxes in its own frame: the model is cut into cells of 0.25 m and each cell
  that holds surface keeps the box round what is in it, so a wall or a deck is exactly where the model has it and only
  what crosses a cell at an angle is squared off, by no more than a cell. Cells that line up are joined.
- **Where a piece stands** is its pose at liftoff and, where it moves after, a track on the flight's clock. The bake
  plays the viewer's own moves (viewer/explode.ts) against the GLB's nodes, so a piece is where the page draws it: a
  structure rolled back before liftoff is baked rolled back, a support arm falling away is tracked as it falls.
- **A vehicle** (the model `flies.model` names) has `hulls`: for each top-level node, and for each node the flight
  sheds (`flies.drops`: a fairing's half), a string of spheres up the stack. A node is cut into slices; a slice's
  radius is the distance within which 95% of its surface lies. A node shorter than it is wide is a layer of spheres
  across it instead.
- **The world** (sim/siteworld.ts `SiteWorld`) places each structure as its flight does and answers, in the site's
  frame at an instant: the first thing a swept sphere meets (by conservative advancement, so no speed passes through
  a sheet), what a sphere touches, and what is under a point. A piece's boxes are in a tree built when first asked.
  What a sphere starts in is not met: a vehicle stands in its launcher until it has left it.

**A vehicle flown by hand strikes them** (sim/sitecontact.ts `SiteContact`). Each tick the decks fly is put to the
site after the tick's own contacts with what the vehicle has shed (deck/cockpit.ts `atSite`, deck/orbitdeck.ts): the
hull's spheres still aboard are swept from where the tick began to where it ended, as the page draws the vehicle (on
its launcher's support for the first seconds, viewer/ascent.ts `stood`), and the first meeting is answered by an
impulse on the tick's outcome: along the surface's normal, perfectly inelastic, at the sphere that struck, about the
centre of mass, so a blow off the axis turns the vehicle (contact.ts `strike`). Then whichever sphere is left deepest
is answered, until none is in what it met. Each answer is to the state as the answers before it left it (the sphere's
own velocity as the body goes and turns, less the ground's), so a body lying on several spheres is stopped once and
not once a sphere. Nothing is written into the state from data: the tick is the integrator's, changed by an impulse. A contact at 1 m/s or more is said on the deck as any impact is
(closing speed, energy), and the game's breakup rule is the same one (breakup.ts); slower, it is answered and not
said (`REPORTED`, estimated: a vehicle lying on a deck touches it every tick). The page fetches a flight's solids
with its models (app/session.ts) and a kept flight is stamped with them (deck/tape.ts `stampOf`, vite.config.ts
`SOLID_STAMPS`), so it is not flown again on other shapes.

**A surface drags on what slides over it** (contact.ts `strike`, `rub`): Coulomb's law at the sphere's point of
contact, the drag at most `FRICTION` of the push between them and no more than stops the point, so a body sliding
over a deck slows at that share of its weight and something round rolls. One coefficient, 0.5, for every pair of
surfaces: estimated (dry steel or aluminium on steel or concrete is given from 0.4 to 0.8; nothing here knows what a
surface is made of). A body's turning is resisted where it touches too (`ROLLING`: the push taken as lying a tenth of
the body's radius from the point of contact, against the turning, about each of the body's axes by that axis's
moment): estimated, and ours, so that a tank does not roll for ever nor a capsule rock on one sphere of its hull.

**The land is a surface too** (`SiteSurfaces`, `Ground`): where the page has the place's land (viewer: the setting's
`groundAt`, with its relief, out to the furthest thing placed there; `Stage.land`), a sphere meets it where its foot
goes under it, along the land's own slope. Land under the sea's level is the sea's bed and is not met: what comes
down there comes down in the sea, by the simulator's own floor. The live simulators' floor follows the land
(`floorOver`: the ballistic vehicle's, the staged vehicle's and each shed body's): the simulator's own level (the
pad's within a kilometre, the sea beyond) lowered to the land where the land lies lower, so nothing lands in the air
beside Complex 14's stand or over Site 1's pit; within the vehicle's own width of where it stood it is left alone,
that level being what the vehicle stood on. For what is shed the floor is put a metre under the land: the land
itself is met by contact, and the floor is only what is under it. With no land given (a test, a flight flown with no
page) only what stands at the site is met and the floor is the simulator's own, as before.

**What a vehicle has shed strikes the site as the vehicle does** (shed.ts `ShedRun`, `ShedOptions.site`): each tick of
a spent stage, a tower or a fairing's half is put to the same surfaces by the spheres its contacts with the vehicle
and its siblings use (`Hull`), however the tick was asked for (the deck's, or the scene looking ahead), so its flight
is the same however it is asked for. A falling stage lands on what is under it, is turned and slowed by it, and lies
there. What it struck is said on the deck as an impact between the two by name, and a blow by the game's rule breaks
it (`brokenAt`, as a blow from the vehicle does).

**Lying still, a body is down where it lies** (`Lying`): touching something, with no point of it gone further than
`STILL` (0.1 m) from where it was for `RESTS` (1 s). Stillness is read from where it is and not from its speed: a
body answered sphere by sphere is never without a tremor. A shed body's landing is then where it lies; the
vehicle's flight ends there (`VehicleState.landing` with `lies`, `StagedState.landed`), and it came down as fast as
the hardest it struck on the way to lying there, which is what its verdict is given on. A flight that ends lying at
its site is not put afloat. Both figures are estimated. While it lies down it knocks on what it struck again and
again, its far end at a metre a second: a body already touching, struck again under `SETTLING` (3 m/s, estimated), is
not said to strike. And for the cost of it: a sphere that came within a cell (`NEARBY`, 0.25 m) of nothing is not
asked again in that tick unless the answers have moved the body that far, since most of a hull lying on a site
touches nothing (Freedom 7 fallen back on its pad: 4 s of computing for 11 s of flight, where asking every sphere
every time took 15).

**A hard strike on the site breaks parts free**, by the path a blow from something shed takes: the first blow that
meets the game's rule sets `Sheds.activeBrokenAt` (`Sheds.broke`), the scene frees its visual fragments from that
instant, and a Mercury-Redstone capsule alone loses its retropack through the joint a commanded jettison uses
(`vehicle.impactRelease`). **Nothing at a site moves or is damaged**: a tower, a deck, the land take any impulse and
stand. That is a simplification and it is all of what the site does: no structure bends, falls or burns.

`tests/siterest.test.mjs` holds these on sites made for it: the drag is against the sliding and within friction's
share; a capsule that comes down on a deck going sideways stops within metres and is down there after a second; the
land is met where the land is and along its slope, and the sea's bed is not; a spent stage let fall on a deck lands
on it, lies on its side and stays, where with no site it falls to the floor; one that comes down fast is broken and
the deck is where it was; one let fall over open land lies on the land; the floor follows the land.

`tests/sitecontact.test.mjs` flies **every flight as flown, by the live simulator, through its own site** for its
first 30 s and holds that it touches nothing: a flight that strikes its site has a shape's fault or the model's, and
the test names the piece and the hull. Four were found and settled so:

- Gemini 3 struck the umbilical tower's top line a second after liftoff. The model's fault, in an estimate: the lines
  were given 2.4 to 3.6 s to fall where the record has only that they let go at liftoff; a line let go with a
  dropweight is down in a second or so (places/cape-canaveral/lc-19.parts.ts, for every Gemini flight).
- Then its second stage struck the tower itself, and its engine the thrust mount. The shapes' fault, both: a hull
  sphere wider than its stage (a slice's middle taken from a conduit down one side), and an engine of two chambers
  side by side taken for round. A slice's middle is now the middle of where its surface spans, no sphere reaches
  beyond its node's sides, a triangle's surface is put to every slice it passes through, and a slice much longer one
  way than the other is a row of spheres.
- Mercury-Atlas's booster engines stand in the launcher at liftoff and Apollo 7's instrument unit against service arm
  3: neither is a strike. What a sphere starts in is not met, and each rises clear (the arms swing away in the data).
- Each Gemini target's Atlas struck Complex 14's umbilical boom 1.9 s up. The model's fault: the boom was part of
  its tower and stood still with its tip beside the Agena, 3 ft from the axis, where the Atlas, 5 ft in radius, comes
  up. It is its own node now and is drawn back in the first second (gemini/vehicles/target-pad.ts, lc-14.md:
  estimated, nothing read says how it went).

It also holds, on sites made for it: a drift into a tower at liftoff strikes it and ends with no sphere in it; a
blow takes the motion into the surface and, of the motion along it, no more than friction's share; ten kilometres in
one tick does not pass a deck; a blow off the axis turns the vehicle; a capsule alone comes down on a deck and, on a
slope, is turned along it; a structure that has swung away is not struck. And on a real one, **the vehicle as it is
drawn**: Friendship 7 pushed into its egress tower strikes it at 8 m/s, and through the blow and the second after no
vertex of its model (every triangle of the GLB, placed as the page places it) is more than a hand's breadth inside
the tower's boxes (`SiteWorld.depth`; 1.6 cm when it was written). The hull's spheres leave out what lies beyond 95%
of a slice's radius and a box is squared to its cell, which is what that hand's breadth is for.

`pnpm test:impact` does it in the page: Freedom 7, a second and a half up, is pushed at 40 m/s toward whatever of
its pad stands nearest, the page's own deck flies it on the solids the page fetched, and the deck says what was
struck; in both looks. And what is shed: Freedom 7 is aborted six seconds up, the escape rocket takes the capsule,
and the booster goes on up, falls back and is down eleven seconds later lying across its launch pedestal, on the
solids and the land the page has; the deck says what it struck, and the booster as it is drawn is on the ground and
not in it, in both looks.

Not yet, and a vehicle flown by hand shows it:

- **A vehicle that touches the open ground base first ends its flight at once**, as it always has (vehicle.ts: the
  stack's base under the floor while it is falling; stagedlive.ts a metre under it): it does not go on to fall over.
  Tipped over, it meets the land by its hull and lies down. What it sheds always lies down.
- **What a hand-flown flight frees by a hard strike is the retropack and the scene's fragments** (above): the
  fragments carry no mass and strike nothing, at a site as anywhere.
- **The land is not stamped into a kept flight**: its solids are (`SOLID_STAMPS`), the place's land is code and data
  of the viewer, and a kept flight flown again after the land has been changed comes down on the new land.
- The Apollo escape's own pad sweep (`launchescape.ts`, viewer-backed) is not on this world.
- The recorded flights (the batch simulators, `pnpm figures`) know no site and are unchanged.
- A flight replayed from its tape before its solids have arrived would not be struck: the page waits for them before
  the curtain lifts.

Simplified, and to be kept in mind by whoever uses it:

- Shapes are as fine as a cell. Where a vehicle is, that is always 0.25 m: within 50 m of the launch axis and no more
  than 6 m under the model's zero (the towers, the launcher, the umbilicals, a flame pit's rim). The rest of a piece
  is cut twice as coarse, and again, until it is within a budget, and the piece records its coarsest
  (`SolidPiece.cell`): 16,000 boxes for what is near but deeper (a stand's legs under its deck fit; Site 1's flame
  pit does not, and is 4 m in its depths), 4,000 for what is further out (Complex 34's roads 2 m, its blockhouse 1 m,
  a service structure parked far from its pad 1 m, Complex 39's hardstand beyond 50 m 0.5 m). The 50 m, the 6 m and
  the budgets are ours, chosen for the files' size (28 MB in 84 files for the 42 flights there are; unbounded, over
  250 MB).
- A closed volume is a shell: nothing is inside it.
- Before liftoff nothing is right: the simulator does not fly then, and no pose before it is kept.
- What a hand has worked out of its programme on foot (a platform held open, a truck driven somewhere else) is not
  known here: the simulator's world is the baked one, on the flight's clock. So a vehicle or a stage comes down
  through a car that has been driven under it, and through people, who are not solid. On foot and at the wheel it is
  the other way about and it holds: the walker's and the driver's world is the meshes as they are drawn, the flown
  vehicle and what it has shed among them (walking.md, "The world is solid as posed").
- People are not solid: a part whose people walk (`going`), and a node put out of sight by no machine.
- A hull's spheres leave out what lies beyond its 95% radius (fins, aerials) and do not fill a cone to its rim. A
  ring is filled across: it has no hole. A node that is not round is a round one of its 95% radius.
- The place's own models round the pad (a neighbouring complex, a blockhouse of the place's model) and its land are
  not baked: they are set down by the place's code in the viewer.
- A vehicle that no `flies` names (a flight with a launch site and no Fly) is baked as a structure standing there.

## The core

The rules every simulator, predictor and deck keeps. Each names the one place it lives; a second copy is a bug.

- **One plan for every kind of flight** (`sim/plan.ts`). A `FlightPlan` is `{ kind, craft[], events[], attitude[], gravity?,
  winds?, checks[], record? }`.
  - `Craft`: `bodies`, the `joints` between them, `engines`, `tanks`, `thrusters`, `chutes`, `limits` and the stack's `drag`.
    - A joint carries its `push`, the bodies it lets go (`gone`), what it `covers` and the joints it `holds` (a fairing
      over the spacecraft), any `hot` staging, and the record's mass after it parts (`after`) and of what leaves (`leaves`).
    - An engine draws on tanks and carries a throttle, a gimbal and a number of `starts`. A thruster set does rotation,
      translation or both.
  - `EventDef`: `{ id, label, when: Trigger[], do: Action[], automatic, at?, record?, source, armed? }`.
    - Every trigger in `when` must hold: `time`, `after` another event (+`wait`), `height` going up or down, `speed`
      (space-fixed, or an engine's `apparent` velocity), `g`, a hand's `command`, `falling`.
    - `do` lists the actions, in order: `ignite`, `cut`, `throttle`, `separate`, `deploy`, `release`, `attitude`, `arm`,
      `board` (a crew member to a body of their craft) and `dock` (the record crew fly a formed joint's approach: "Several craft in one run").
    - `at` is the record's instant; `record` names the record's own event at that instant (set on every timed event at one),
      or the one it is where the record gives it no instant of the clock's (the pilot set loose at a height).
    - An event marked `armed: false` waits for an `arm`.
    - `clockAt(plan, event)` is when the clock sets it off: its `time`, or so long after the event it follows, down the chain.
  - `record.marks` are the record's instants that set nothing off. An instant counts as an event's only where the clock sets
    that event off (at a time, or after another), so a stage cut on its velocity leaves its record instant a mark. A mark
    that `lands` a body is that body's landing: a run has its own instant for it.
  - What the record's sequence did is said as events, never as a list of the record's ids in code: a Vostok's braking burn
    is commanded at its instant, lit, cut and the modules parted each so long `after` the one before (the record's
    instants again, to the bit), and the timer that shut the engine down (Vostok 1's) is an event the command `arm`s.
    orbital.ts `coastEvents` finds them by what they do: the coast's burn, its lighting and cut, the command the lighting
    follows, what that command arms, and the parting of the burn's body. The command is set off by its `time`, not by a
    `command` trigger: every trigger of an event must hold, so one that only a hand's command could set off would never be
    set off by the record's pilot. A hand's burn (staged.ts `byHand`) is that chain re-timed instead: commanded and lit at
    its instant, cut by its integrator, the modules parting after, and no timer started. Flown live on the deck (below,
    "A spacecraft's own engines are lit by hand") it is written so once it has stopped (`byHand`'s `made`): cut at the
    instant it stopped, its impulse the one it gave and the ship's mass as it lit, so the plan's account of the tank draws
    what the burn drew.
  - `PlanCheck.when` says where a figure is read: an instant, the most while some bodies are aboard, the most while an
    engine burns.
  - `problems(plan)` says in words what is wrong with a plan. A plan is checked before it is flown.
  - A flight of a kind already flown is a new plan, not new code. tests/plan.test.mjs holds a Gemini shape in it, with
    figures of 1.
- **Each flight that flies carries its plan** (`Flight.plan`), written by its launch vehicle's module from the flight's own
  figures.
  - A Mercury-Redstone's: mercury-redstone.ts `plan(day, checks, body, hw)`, from the flight's `Day` (flight.ts `DAY`) and
    the stack's own figures (`HARDWARE`: the A-7's exit area, the tilt programme, the drag curves, the retrorockets, the
    parachutes). Where the plan wants a figure the record does not give, it is `derived` and says how: the booster's and
    tower's masses at the pad, the retropack's, a vacuum specific impulse. tests/plan.test.mjs holds the plan to the day's
    and the hardware's figures; tests/sim.test.mjs weighs each undocumented one by writing the plan again from a changed copy.
  - A Vostok's: missions/ussr/vostok/vehicles/vostok-plan.ts `vostokPlan`, from its record (the flight's orbital.ts: a `VostokRecord`, vostok-record.ts, which only the Vostok modules read), which says
    the braking burn's command, timer and chain as events of their own; tests/plan.test.mjs holds it to the record's
    figures and instants, and tests that fly a changed record fly `vostokPlan` of it.
  - A Mercury-Atlas's: missions/usa/mercury/vehicles/mercury-atlas-plan.ts `mercuryAtlasPlan`, from its record (the flight's
    orbital.ts: a `MercuryAtlasRecord`). The Atlas is a stage and a half: one tank, on the tank section, drawn on by the
    booster engines on the booster section and by the sustainer (its verniers flown as part of it), the booster section let
    go by a joint of its own after its engines are cut. Its coast's burn is the retropack's three solids as one engine of
    three, spent and not cut (`coastOf`: a solid nothing cuts burns for its `burn`, here the first's lighting to the third's
    burning out), pushing against the motion pitched down by the record's attitude (`Hold.aim.below`) and, where the record
    has it flown off its line, turned in the level by its yaw first (`Hold.aim.yaw`, to the left of the motion: Aurora 7's
    27°, orbital.ts `aimOf`; tests/orbital.test.mjs); the pack goes so
    long after retrofire (the coast's parting), and what comes down is let loose at its drogue's height (`Down.ejection`
    is then a parachute's own event). tests/plan.test.mjs holds it to the record.
  - `EngineDef.flown` is the impulse the record's coast flies.
  - A Gemini-Titan's: missions/usa/gemini/vehicles/gemini-titan-plan.ts `geminiTitanPlan`, from its record (the flight's
    orbital.ts: a `GeminiTitanRecord`). The Titan is two stages on their own loads, the first's two chambers one engine (a
    plan's engine count is its body's units); the second is lit at the first's cutoff with the stages joined (`JointDef.hot`)
    and the first let go a moment after. In orbit the crew's burns are **manoeuvres** (orbital.ts `movesOf`): each automatic
    lighting on the clock of an engine that is neither a stage (no tank) nor the coast's burn (no `flown`), to its next cut,
    pushing its lighting's own impulse (`Action.flown`, the velocity indicator's) evenly over that time, or its chambers'
    thrust over the ship's mass, along the aim held as it lit (`Hold.aim`, `velocity` or the orbit's `normal`, fixed as it
    lights), against it for a pair that pushes toward the tail (`EngineDef.astern`). flyOrbit and the predicted path
    (fliers.ts `spacecraft`) fly them alike, and a check of the orbit at an instant reads what each left. Where the record
    names the craft the flight went up to meet (`GeminiTitanRecord.target`, a `TargetDef`), a manoeuvre made on it says what
    it was for (`Manoeuvre.toward`, a `Pursuit`): guidance solves it on the two states as it lights, and its attitude,
    impulse and cut stay the record's to hold the solved burn against (a check `<burn>.velocity`; how far the target is at
    an instant, `at-<s>.range`). Gemini VIII's is the first (gt-8/orbital.ts, mission.md): GATV-5003 from its insertion
    vector (`TargetDef.orbit`), the four burns before the coelliptic flown as recorded, the coelliptic burn `coelliptic`,
    the terminal phase and its two corrections `reach` at the transfer's arrival, the braking `station` to the docking.
    Gemini XII's adds burns the target's engine made with the pair docked (`Manoeuvre.thrusters: 'docked'`,
    `oams.docked`): flown on the spacecraft at the pair's measured impulse, toward its tail, with no fire drawn; the target
    in the run is not moved by them, and nothing after them is made on it. A record whose period is not its heights' orbit
    gives no period (`orbit.period`): Gemini XII's 88.87 min is some 6 km of axis from its heights, and cut on it the
    rendezvous closed on the wrong phase. Gemini IX-A's makes three rendezvous on one target (gt-9a/orbital.ts, mission.md):
    the ATDA from its insertion vector two days before the Titan flew, the first terminal phase lit on the ATDA's elevation
    (`Pursuit.elevation`, its corrections and braking on the `arrival` it solves), the equi-period one from a radial
    separation flown as recorded, the one from above on the clock. Its ascent is steered into the target's plane
    (`Guidance.target.plane: 'target'`, staged.ts `solve`): the yaw (or, with no azimuth, the launch plane) is solved for
    the node of the target's orbit at the cutoff in place of the inclination, which is then a result and a check, as the
    radio guidance's yaw steering put the ship into its target's plane. Cut near the top of its latitude, where the yaw
    turns the node and hardly the inclination, aimed at the inclination alone Gemini IX-A came out 23° of node from the
    ATDA's. Gemini XI's flies on after its docked burns (gt-11/orbital.ts, mission.md): the
    pair joined, docked and then tethered, to the separation, where the target is begun again where the spacecraft is
    (`FlightPlan.parted`, orbital.ts `flyOrbit`), so it has the docked burns (the climb to 741.5 nautical miles and back)
    and the coincident-orbit rendezvous after them is made on where the pair was. The entry body
    lifts (`AeroDef.lift`, lift over drag against Mach number) while a bank is held (`Hold.bank`, from the event that sets
    it; or the bank an entry steered to a place is flying, `Hold.entry`, "An entry is steered" above): orbital.ts `liftOf`, square to the motion through the air in the plane of the plumb line, turned about the motion by
    the bank. Mercury's and the Vostoks' plans have neither, and fly what they flew before to the last bit. Given up
    (staged.ts `givenUp`, the hands free) the manoeuvres are too; a hand lights the engine of the record's next one along the
    long axis (on the deck, Space before the coast's burn), flies it live and cuts it, and the burn is written in the record
    manoeuvre's place as it was made (`madeBy`: lit and cut at the hand's instants, its impulse what it gave, `Action.flown`,
    from the ship's mass as it lit, `massAtIgnition`). `movedTo` (the record's impulse and length, lit when a hand says)
    is what `madeBy` writes over.
  - A Soyuz's: missions/ussr/soyuz/vehicles/soyuz-plan.ts `soyuzPlan`, from its record (the flight's orbital.ts: a
    `SoyuzRecord`, soyuz-record.ts, an R-7 flight's record with the ship's own). It is `vostokPlan` of the record in the R-7
    flights' shape (the 11A511's stages, the sequence, the braking burn's chain, the descent's bodies), with the ship laid on
    as data: the orbital module a body of its own, let go with the instrument and propulsion module as the modules part;
    the main engine (`skd`) on the instrument module with a tank, so every burn in orbit (`burns`, flown as manoeuvres,
    orbital.ts `movesOf`, each with its impulse) and then the braking burn draw on one load; and the descent module's lift at
    its trim, held at the record's bank from its instant (`Hold.bank`); an entry the record has flown ballistic (Soyuz 1's)
    gives no bank and holds none, so its lift is never flown. A rendezvous is flown as burns (the target is not in
    the plan). Where the record lets the orbital module go in orbit before the braking burn (`modules.parted`), it is its own
    event at that instant and the braking burn is made without it. The 7K-T flights fly the 11A511 of their era
    (soyuz-11a511-flown.ts `BLOCK_I_7KT`: an uprating MPK records, sized from the 7K-T's documented 6,700 kg to the type's
    planned insertion, never from a flight's own orbit; tests/soyuz-uprating.test.mjs). tests/plan.test.mjs holds it to the record as a Vostok's and as a Soyuz's; tests that fly a changed record fly
    `soyuzPlan` of it (`'modules' in record`).
  - A stage's body, engine, tank and joint are `stage:<i>` in a Vostok's plan; a descent parachute is `<body>/<name>`.
  - `BodyDef` and `TankDef` figures are one unit's; a body of `count` units is `count` times them, as the batch flies it (a dropped stage is `count * (mass - burned)`).
  - Several stages can draw on one tank (staged.ts `Stage.shares`, the tank on its own body, `holder`): it runs dry for all of
    them at once on their summed flows (`schedule`, stagedlive.ts), and a body let go takes what it weighs less what has been
    drawn from any tank on it (`drawnFrom`: an Atlas's booster section leaves empty). A stage on a tank of its own is flown by
    the same arithmetic as before, to the bit.
  - Every simulator, deck and view flies `flight.plan`; a plan changed by a hand is an edit of it.
- **One machine** (`sim/craft.ts`). `CraftState` holds what is lit and out, what is let go and gone, which parachute is out,
  which events have happened and which are armed, and the attitude held. It is never changed in place.
  - `act` does one action if the hardware lets it, and otherwise returns a `Refusal` for the simulator to word: an engine
    starts only `starts.count` times, some only on the ground; a solid cannot be cut or throttled; what is gone cannot act.
  - `due` gives the events whose triggers all hold; `fire` sets one off.
  - `part` parts a joint once the simulator's physics lets it go. Whether what is let go is still pressed on
    (staging.ts `pressed`) is physics, not the machine's. `heldBy` is a joint held on by another.
  - The live staged vehicle's `stages` and `drops` are the machine's state as its forces read them. The live ballistic
    vehicle's `ignited`, `cutoff`, `starts`, `throttle` and `retroAt` are the same, and what has left it is asked of the
    machine (`hasLeft(craft, body)`, the body found by what it is): its engine is lit, throttled
    and cut on the machine (`act`; `burnOut` where it is spent or leaves with the booster), its motors lit by the plan's
    events, each after the first by its own timer (`chainedAt`) at its instant, whatever the switches say.
  - A hand's commands are the plan's actions and events (`Controls.do`, `Controls.events`; `StagedControls.events`).
  - What a run's sample says it is doing is the machine's state, never a phase (fly.ts `Doing`): on its launch vehicle
    (`riding`) and an engine of it burning (`powered`), pulled clear on the escape rocket (`escaping`), the 0.05 g felt
    (`entered`), the parachute out by its plan id (`out`), down (`landed`); `free` is the spacecraft alone with nothing out.
    The predictor starts from the same fields (predict.ts `Start`), and the decks word them, a parachute by its plan label.
- **A record's run is its plan flown by the record's pilot.**
  - `fly` flies the plan: the craft on the machine, every automatic event set off as it comes due (by the clock, or at a
    height coming down). Each instant one is due at, and each solid motor's burning out, ends a step.
    - What burns is what is lit and still aboard, along the attitude held: the tilt programme (`programmeAxis`), or the
      retro attitude.
    - The air meets the stack's drag while the body it stood on is aboard, and the last body's `aero` with its parachutes
      after.
    - The mass is the record's at a parting that gives one (`after`); otherwise it is less what leaves.
  - The orbital batch reads what happens when from the plan's events: staged.ts `sequenceOf` and orbital.ts `coastOf`.
    - `sequenceOf`: each stage lit, cut (at an instant, on a speed, on its apparent velocity) and let go by the joint that
      first lets its body go; the drops (each body no engine flies let go by a joint of its own, and each joint that lets
      go only what the plan gives no body for, Gemini's fairings: a step of the live vehicle all the same, which takes no
      mass off); the record's instants by id. What leaves the scene when, on every flight the deck flies, is deck/drops.ts:
      the live ascent's own steps, then the coast's clock, never before the spacecraft has parted (tests/drops.test.mjs).
    - `coastOf`: the burn the coast flies, the parting of the body it is on (each at its `clockAt`, chained or not), and
      the height what comes down is let loose at.
    - Its stack and coast are flown from the plan: staged.ts `stagesOf` (each stage an engine that draws on a tank, its body and tank, one unit's figures) and `guidanceOf` (the attitude held by a stated law); orbital.ts `shipOf` (the published orbit, the coast's burn, the body that comes down); descent.ts `downOf` (the bodies with their own air, what sets each loose, their parachutes and the events that put them out, the event that sets the pilot loose). The batch (`ascend`, `steer`, `flyWhole`, `flyOn`, `flyOrbit`, `decay`, `recordSamples`, `held`) takes the plan; its drops are the bodies with no engine and no air of their own, each let go by a joint of its own (`sequenceOf(plan).drops`). The live staged vehicle (`stagedVehicle(plan, …)`) and its fliers (`guided`, `stack`, `apparentBy`) take it too: each stage's engine, body and joint by the ids the plan gives them, its hot staging from the joint below's `hot`, the structure's limits from `Craft.limits`, the steering from the thruster set with an `authority`; a stage with no cut of its own is shut down as it is let go. The ballistic side takes the plan too: `fly`, `flownOnce`, `axisOf`, `dragArea`, `thrustIn`, the live vehicle (`vehicle(plan, …)`), its autopilot and `verdict`, the `ballistic` flier and `predict`, and what is shed (`Sheds`, `shedder`, `recordRelease`: the stack's drag area, the winds and `Craft.sheds`). Each finds its hardware by what it is, once per plan (fly.ts `ballisticOf`): the booster is the first body and its engine the lever's; the separation the joint that lets the booster go; the abort the event a hand's command sets off and the escape rocket the motor it lights; the retrorockets every other solid with a burn, begun by the event that lights the first and chained by their `after` triggers; the tower and pack the bodies of those motors and the joints that let them go; the main parachute the one with `instead`, each parachute's height its deploying event's; masses at the partings their joints' `after`. A live sample's `burning` names each engine by its plan id. Only vostok-plan.ts and the consumers outside src/sim read an orbital record.
  - No code that flies, shows or sounds a flight names a part, a stage or an event id of its data: tests/names.test.mjs
    holds every id of every flight's plan and scene (bodies, joints, engines, tanks, thrusters, parachutes, attitudes,
    events, the record's instants, what drops and fires go by) to never being a literal in src/sim, src/deck, src/sound or
    viewer/{ascent,path,effects,cabin}.ts. A data id is the hardware's or the event's own name (`adapter-clamp`,
    `main-chute`, `retrofire`, `tdu-1`), never a word the code uses for its own ends; the code finds each by what it is.
- **One run for every consumer** (`sim/run.ts` `Run`). What the scene, the sound, the cabin, the effects and the Flown
  panel show of a flight is a `Run`: the record's (`recordOf(flight)`, made once a flight, whichever kind it is: a
  ballistic plan as fly.ts flies it, an orbital one as staged.ts flies it with its samples' own attitude), or a deck's live
  one as it grows. A consumer asks it, not the kind of flight.
  - Every run says the same things: its `frame`; its sample at an instant (`at`); what happened on it (`events`: the plan's
    events by id, each with the record's own event at it, and the record's marks); when each body left (`bodies`, by the
    plan's id); its burns (`fires`, one for each of `flies.fires`); what it gave for each of the record's checks (`results`;
    a run flown by hand gives `held`); its line flown (`track`). `runOf` makes one from its fields.
  - A deck's run grows from its vehicle's machine (`grown`): an event fired, or one the machine shows done (every deed it
    reads there done: the live ballistic vehicle's sequence works the actions itself), at the last of its deeds; never one
    only a command sets off unless it was. tests/flightrun.test.mjs holds the autopilot's to the record's.
  - Nothing outside src/sim and the deck registry (src/deck/decks.ts, which picks a flight's deck by `plan.kind`) asks what
    kind of flight it has: tests/kinds.test.mjs holds that. What a consumer needs of a plan that differs by kind src/sim
    answers for any plan: run.ts `liftoffOf` (the engines lit on the ground, as one), `brakingOf` (the spacecraft's braking
    burn on a run), `partingOf` (what a joint's parting lets go, for a drop's sound), `signalsOf` (when a cabin's signals
    came on), `chuteOf` (which of a run's two parachutes one is), `bearingOf` (the bearing flown); plan.ts `flownByHand`
    (whether a plan can be flown on its deck). A path whose deck predicts its own (`PathSource.predict`) is drawn from it.
- **One body of a descent is one object** (`sim/descent.ts` `Descent`). It holds a body's mass, drag, parachutes and
  their tearing, and its motors, and holds no position: `push`, `events`, `wear`, `heights`, `snapshot`/`restore`.
  - A motor is a solid engine of the plan on the body, lit by an event set off by height once a parachute of the body is
    out (`DownMotor`: a soft-landing rocket fired by its probe); it pushes against the motion through the air while it
    burns, as it was at the step's start. flyDown cuts a step to come down through its height and to end at its burnout;
    the path ahead has both as its instants.
  - A crew that lands in the ship (`DescentCrew.alone` left out) leaves at no height: the event the coast hands over at is
    then the descent's own first (the parachute container's cover), and the verdict holds the landing aboard alone.
  - `flyDown` flies one per body. `DescentFlown.states` keeps each body's snapshot at every change.
  - fliers.ts `descending` flies the same object for the path ahead, handing over to the followed body as it is let loose,
    and begins part-way down from the run's `states`. `spacecraft` with `descend` goes on into it; without it the
    spacecraft stops at the ejection height.
  - tests/descending.test.mjs holds the predicted landings to flyDown's.
- **One frame** (`world/earthframe.ts`). `frameOf(flight)` is the inertial frame of date: the Sun's, the Moon's and the
  published elements'. Every simulator, predictor, deck and view of a run shares it.
  - `toFixed`/`toInertial`/`place`/`up`/`upOver` take an instant. `LIFTOFF` is the liftoff-fixed frame, kept for tests:
    tests/frame.test.mjs holds the two within a millimetre.
  - Level is the ellipsoid's (`up`), never the line to the centre.
- **One body of flight physics.** One function each, which every flier calls:
  - the air at a point: air.ts `airAt` (place, height, the plan's air, the motion through it with the day's wind) in the plan's
    `Sky` (`skyOf`): the day's column over the pad (`FlightPlan.aloft`, the flight's `DayWeather.aloft`) within it, the 1976
    standard scaled to meet it below its ground and above its top (eased to the standard's own by `COLUMN_EASED`, 70 km), the
    record's sounding where it has one, else the column's wind; the standard and the sounding (or calm) for a plan with no
    column, and for everything with `DAY_AIR.on` false. A ballistic flight flies it to its splash; a flight into orbit only
    in its ascent (its coast and descent come down hours later, far from the pad, in the standard air and calm). An ascent's
    steering law turns along the motion over the ground, the programme made for calm air, so the wind sets its angle of attack;
  - drag: air.ts `airDrag`, -1/2 rho |w| w CdA;
  - thrust in air: thrust.ts `nozzleThrust`, n (throttle Fvac - Ae p). A sea-level figure's vacuum one is `vacuumOf`,
    labelled derived;
  - the fixed step: core/rk4.ts `rk4` (a point) and `rk4Body` (a rigid body), and `acceleration`, gravity plus the push.
    The error-controlled step, Dormand and Prince's 5(4) pair, is core/dp45.ts `dp45`, the predictor's and a coast on
    rails', each keeping its own rule for a step's error and size; it takes the same `acceleration`;
  - gravity as terms: core/gravity.ts. The Earth with J2 is the default; a third body is a point mass; the central body
    can be switched; the Moon and Sun are DE440's (derived) when it is loaded before the terms are made
    (world/ephemeris.ts `loadEphemeris`), Meeus's (estimated) otherwise (no flight's plan names a third body yet, so
    nothing waits for DE440);
  - gravity as an integrator takes it: core/gravity.ts `Field` (`fieldFor(plan.gravity, frame)`), the central body's own
    gravity and the other bodies' pull kept apart, and `stepIn(field, state, t, h, push)`, which sums them as every
    simulator always has (the central body's, plus the push with the others' pull in it): a plan that names nothing is
    `EARTH_FIELD`, world/orbit.ts `gravity` to the bit, and the figures do not move. Every integrator takes it: fly.ts,
    vehicle.ts, staged.ts, stagedlive.ts, orbital.ts (the coast, the descent, the orbit's decay, a target's flight),
    pursuit.ts, and shed.ts and loose.ts by an option (what a vehicle sheds is still flown under the Earth alone, as it
    was: giving it the plan's field moves figures, and is left for the change that gives a Saturn V's plan its sphere);
  - the central body changed at the Moon: a plan whose gravity gives a sphere (`GravityDef.sphere`: `RSPHERE`,
    64,373.76 km, the Apollo guidance computer's own constant, documented from the flown listing) is flown about the
    Earth outside it and about the Moon inside. The same bodies are summed on both sides: the Earth with J2, the Moon's
    whole field (world/lunargravity.ts, GRGM900C to degree 30, turned by its principal axes, world/moon.ts), the Sun
    where it is named, each other body as its pull where the craft is less its pull on the centre; only the centre the
    step is taken about changes (`stepAbout`: the state recentred by DE440's Moon, stepped, brought back). flyOrbit
    ends a step on the instant the sphere is crossed (rails.ts `crossing`, bisection to a microsecond), keeps a sample
    there, says so (`OrbitFlown.crossings`, `Run.crossings`: the deck's clock is held on each, `due`) and marks every
    sample flown about the Moon (`OrbitSample.central`). **Samples stay from the Earth's centre in the flight's frame**;
    `Run.centred(t)` is the state about whichever body it is then flown about. A coast about the Moon gives its nearest
    approach (`results.pericynthion`, `pericynthionAt`: found within the step by the same bisection) and ends where it
    would strike the Moon (`moonImpactAt`; its pericynthion then the orbit's it was on, under the ground). Held in
    tests/lunargravity.test.mjs: the two sides differ by DE440's own acceleration of the Moon within 2e-8 m/s^2; a step
    about either centre is the same step within a millimetre; Apollo 8's injection as the run reaches it, coasted 39
    hours through the sphere and past the Moon, ends within 2 m of the same coast on rails about the Earth throughout;
    and its pericynthion against the Mission Report's is a recorded miss (`lunar`: the injection is not the record's,
    and nothing after it is flown). No flight's own plan gives a sphere yet. Not done: the Moon's shadow, the Earth's
    higher harmonics, the planets, the pressure of sunlight; the predictor flies a sphere's field about the Earth
    throughout (`termsOf`), which is the same gravity;
  - a coast faster than an hour a second: rails.ts. `coast(state, t0, t1, gravity, push)` flies it by an adaptive
    Dormand-Prince 5(4) pair ending exactly on `t1`, the same in one span or in a fast clock's frames; tests/rails.test.mjs
    holds Vostok 1's coast to flyOrbit's within 10 cm and 0.1 mm/s over 3,400 s, in under a hundred steps. `onRails` (nothing
    burning, above `RAILS_FLOOR`, 120 km, nothing asked of the hands; `offRails` says why not) lets the clock go as fast as
    `railsRate` lets it (world.md, "Faster than an hour a second": by the vehicle's distance from the body it goes round
    quickest, to ten million times far out, and easing toward what is due), and `due` holds it at the next of the run's
    events and the record's instants (orbitdeck.ts `rails`, `dues`). The orbital deck's coast after the parting is a run
    flown ahead (flyOrbit), so on rails it is played, not flown frame by frame;
  - the live launch vehicle on rails: a stack that is never parted from (a Saturn V's after its injection) is the deck's
    live vehicle to the end, ticked a hundred times a second, five seconds of flight a frame at most (deck.ts `MOST`),
    which held a translunar coast to 300 times life's. So from the first tick at which it coasts with nothing to do
    (stagedlive.ts `coasts`: nothing burning nor dying away, no staging owed or set off, its rates under `RAILS_STILL`,
    a hundredth of a degree a second, above the rails' floor) and no hand on its controls (orbitdeck.ts `handsOff`), it
    rides a railway (rails.ts `Railway`, stagedlive.ts `rails`): the adaptive pair's own steps from that state on every
    force a tick has but the steering's (its gravity, the air at the attitude held, a stopped stage's vent), taken as they
    are needed and kept, with the quintic between two; its state at a tick is the railway's there, its attitude held as
    its jets held it. The railway runs to the next instant it must be ticked (`mustTick`: what its plan or its sequencer
    sets off at a time), or ends where it comes down to the rails' floor, and the clock is held at that end; a hand on the
    controls takes it off at the tick the clock is at. However the railway is asked (a frame at a time, or a tape flown
    again in five-second steps, deck/tape.ts) its steps are the same, so a kept run comes back to the bit
    (tests/stagedlive.test.mjs: ten minutes of Apollo 8's parking orbit on rails against its ticks, and one railway asked
    two ways). The samples it leaves are kept by `passed`, each reading the railway to the next (`Railed`);
  - where a warp goes (sim/warp.ts): on a `Track` (a run, `trackOf`, or the live vehicle's railway), the lead-in of
    each burn ahead (`LEAD_IN`, five minutes, chosen), whatever is due, the crossings of a sphere, the next apsides
    (where the motion about the body it is flown about turns, by bisection to a millisecond; one of a path not bound to
    that body is a pass, `once`), and where it comes down to the entry interface (`PlanRecord.entryInterface`, where
    it is above the rails' floor) or the floor; `nextWarp` is the soonest but an apsis of an orbit that goes round, and
    `warpStop` stops any warp sooner at whatever is due or a lead-in on its way (tests/warp.test.mjs);
  - a long coast's samples, kept by how fast its motion changes (issue #173): flyOrbit flies every step as ever, and its
    results are its steps' own, but of the samples that fall due while nothing happens (the long step above 150 km,
    nothing burning or near, before the braking burn) it keeps one only where the velocity has changed by a fifth of
    itself since the last kept (rails.ts `KEPT_TURN`: 31 a revolution of a low orbit, hours apart far out), at every
    mark, and all of them within 20 s of every instant the plan's clock or the record names and of every turn the drawn
    attitude makes (orbital.ts `attendedOf`). The sample such a stretch begins at carries what flies it again (its
    `rails`, a `Railed`): rails.ts `stretches` coasts from it on the coast's own gravity and push by the adaptive pair,
    keeps the pair's steps for the stretches in use, and gives a state between them by the quintic through two steps'
    places, velocities and accelerations, with the end's miss (the pair against the fixed step: hundredths of a
    millimetre) let in evenly so that it is the kept sample at each end exactly. **Nothing reads a run straight across
    two samples any more**: `between` and `Run.at` (sim/run.ts) ask the stretch, `filled` puts points back for what draws
    a line through the samples (the record's line), and `attend` makes samples again round instants something writes on
    them at (a hand turning the ship: orbitdeck.ts `handSamples`). The samples kept are ones the run kept before, to the
    bit, so what is read at an event is read between the same two; `KEPT.quiet` off keeps every one, which
    tests/rails.test.mjs holds the kept run against (Vostok 1's, read at every step let go: 0.016 mm in place, the
    record's run's centre of mass 0.025 mm). Gemini VII's fourteen days are 8,916 samples and 13 MiB where they were
    120,998 and 156 (tests/longrun.test.mjs holds them under 12,000 and 30). A run kept less often than its long step
    (`every` over 10 s: guidance's trial flights, read at their ends) lets nothing go;
  - G0, J2 and P0: world/bodies.ts;
  - the tear rule: loads.ts `tearOf`; the 0.05 g mark: `ENTRY_G`; a parachute's filling: `chuteArea`;
  - the apparent-velocity integrator: apparent.ts; when a load is spent: `spentAt`; one separation, along the joint's
    axis: forces.ts `keptShare`;
  - the predictor's horizons: predict.ts `Horizons`, and how much further the orbit it is on asks it to look (`lookAhead`); what holds a path and what it passes (`EARTH_HOLDS`, `sphereOf`, `Pass`), and what a state's ellipse runs into (`reaches`). Its work is resumable in slices (`Predictor.run(budget)`, `Flier.prepare`).
  - Different physics, and kept so: forces.ts `airForces` on a rigid body against a point's drag; flyDown's several canopies
    against a capsule's one; shed.ts `apart`; leaving the pad (vehicle.ts balances every force, stagedlive.ts thrust
    against weight).
- **A refactor moves no figure unexplained.** `pnpm figures` (tools/figures.mjs) flies every run the tests fly and holds 3,329
  frame-free figures (heights, speeds, times, places, elements), as doubles, against `tests/fixtures/figures.json`.
  - Exact doubles differ between machines. So the capture is made and compared on hal9000 only, and it is not part of
    `pnpm check`. (On a Mac, compare a tree against a capture of its own base: `--write --against <file>`, then `--against <file>`.)
  - "Bit for bit" means all of them equal to the last bit.
  - A commit that moves any figure says why, proves the cause where it can (e.g. the move gone with the one change undone),
    quotes the `pnpm figures` diff in its body, blesses the capture again on hal9000 (`--write`) in the same commit, and
    restates any README or mission.md figure whose rounding shows the move.
- **A miss is recorded, not hidden.** One table, `src/sim/misses.ts` `MISSES`, by flight (or fixture), run and check. One
  rule holds every run to it: tests/misses.mjs `holdChecks`.
  - A check outside its tolerance must be in the table, with how far out it is (`by`, or `absolute`; give or take
    `slack`) and why.
  - The test fails on a miss nobody recorded, on one that has moved past its slack, on one that has come within
    tolerance, and on one that names no check.
  - Tolerances are set before a run; nothing is fitted.

## Every flight

- **The inputs that are not documented are listed and weighed.** The last test names every
  `assumed`, `derived` and `estimated` input and prints how far a 5 % change in each moves the results; a
  new input that is not documented must be added there. An `assumed` input (the type's or a sister vehicle's
  documented figure, taken for this unit) is flown as a documented one would be, but is weighed, since the unit's own
  may differ. Keep the label honest: the simulator may come to refuse `estimated` inputs, never `assumed` ones.
- **Space-fixed is not Earth-fixed.** Speeds and climb angles come in both (`speed`,
  `groundSpeed`); the reports quote both, and the larger, space-fixed one includes the pad's own
  eastward motion. Say which in any label.
- **Level is the ellipsoid's.** Climb angles, the retro attitude and a landing's vertical speed
  are measured from the geodetic normal (the flight frame's `up`, world/earthframe.ts), not from the line to the Earth's
  centre, which leans a sixth of a degree from it at the Cape.
- **The flight is shown as flown.** `Flight.flies` names the model the run carries off the
  pad and the nodes it sheds on the way (tower, booster, retropack) at their times;
  `viewer/ascent.ts` puts that model where the run has it at the clock's instant (a cubic between
  the run's samples, in the Earth's turning axes, in the site's frame) and points it as the run
  does (the gyros' tilt going up, heat shield first after the turnaround). What it sheds is
  flown (`sim/shed.ts`, `Ascent.shed`, `FlightShow.fall` in stage/flightshow.ts): each thing in `Craft.sheds` is a
  rigid body of its own from the instant it leaves, and the full level's own node is carried by it,
  turned about its own centre of mass, until the clock goes back. It is drawn while within 40 km
  of the eye or the vehicle and flown on to the sea regardless. Before liftoff it stands on
  its pad, whole: the inventory, which the idle show tours; once the record's run has ended it is not in the scene at all
  (ascent.ts `gone`: the booster in the sea, the spacecraft recovered; not back on its pad hours later), and the idle
  show passes over its shots (demo.ts `absent`). A flight flown by hand stays where it came down (`Run.kept`). While an engine burns its fire stands
  under its nozzles (a ballistic flight's one engine under the node `flies.engine` names; every other in `flies.fires`, each by
  the plan's engine it is, `on`, and burning while the run has that engine burn; a cluster's main and steering chambers found in its bells' geometry, viewer/fires.ts), carried by the part that holds
  it, so a strap-on's dying fire swings away with it; the fires and their smoke are the one thing here meant to look
  real, not designed: volumes, marched in one pass (`viewer/exhaust.ts`: after the ink, before the
  clouds, at a quarter of the pixels and only in the part of the frame they can be in; nothing
  when no flight shows any). `viewer/plume.ts` says what the fire is (an alcohol and oxygen flame:
  pale, seen through, shock diamonds while there is air to stand them up, opening into a wide faint
  balloon as the air thins) and carries its light, one point light for every fire at once (at their middle, by the area burning: `lightFires`),
  kept in the scene at no strength while the engine is out; `viewer/trail.ts` says what smoke there is: the cloud over the pad at
  liftoff (a puff of steam round the stand, a ring rolled up at the front of the jet thrown out over
  the concrete, a low tan haze of dust: the sizes and how long it hung are read off MR-2, MR-3 and
  MR-4's photographs, and by T+6 the apron is clear but for wisps drifting downwind) and the trail
  along the path flown (steam low down, soon gone; a contrail from 7 to 13 km; nothing above),
  ending where the clock is. The smoke is lit by the Sun through itself, and
  shades what three's lights light (`smokeShade`, worked out in the lights chunk as the clouds'
  shadow is, so it has no texels to crawl). All of it moves by the clock's seconds only, and all
  of its sizes and amounts are estimated, from film. In the cel look the same volumes are cut
  into flat tones: the smoke at two fifths opaque, and what is thinner but still seen (from 0.15) as a wash of the same
  tones a third opaque, so a thin trail low over the pad is drawn down to its cloud as the real look draws it. The rigs that are about the vehicle (chase, locked, on board, pad: "The camera") go
  with it or follow it, and the Sun's shadow map goes with it under them (`Shadows.shadeCraft`, stage/shadows.ts). The sky darkens with the
  eye's height as the air above it thins (`airAbove` in backdrops.ts: black by 50 km). Under it
  all is the Earth (`viewer/globe.ts`): the WGS 84 ellipsoid at the site's `seaLevel`, drawn in
  the site's frame, which is exact anywhere (frames.ts), so the vehicle, placed from the run
  where it truly is, comes down on the globe's sea 18.6 km below the pad's level. The globe is a
  mesh made in doubles round the point under the eye and remade as the eye moves (rings spaced
  so each triangle looks the same size, out past the horizon); land, lakes and ice are signed
  distances to the shore on a cube map (tools/globe.mjs, Natural Earth), so the shore is a clean
  line at any height; over it the land has its own colours (NASA's Blue Marble for May) and is
  shaded by its relief under the true Sun, and the sea is coloured by its depth (NOAA's ETOPO
  2022: a bank of pale sand is turquoise, the deep near black), with the Sun's glint on it
  (tools/globe-surface.mjs bakes both; "The Earth from height" in rendering.md). The air seen
  from above (`Globe.air`, a ball round the eye; `viewer/atmosphere.ts`: Rayleigh, haze, ozone
  and light scattered many times) makes the limb, the blue over the Earth and the pale band
  along the horizon, and comes in as the sky (backdrops.ts) and the scene's own haze go out.
  Cloud goes on to the limb at every height: the cumulus as the day's weather has them (a map
  for the flight's own day, `viewer/weather.ts`: the flight's record where it speaks, estimated
  elsewhere), a middle deck and the high cloud on their own shells, all casting shadows on the globe. The site's ground (land.ts)
  keeps the middle: the globe leaves a hole for it, and across its last kilometre and a
  half, inside its cover maps, the ground bends onto the curve and takes the globe's colours
  (`Land.meet`); from 3 km up all of it takes them, but for its made ground, wholly by 20 km
  (`LIFT` in land.ts), so from height the site is not a square of another tone; so where they overlap
  they are one surface and which one the depth buffer picks cannot be seen. Downrange, up is
  the plumb line where it is, not the site's +Y: the sky's (at the eye) and the orbiting
  camera's (at what it turns about, `World.upAt`), so the horizon there is level. Away from the
  site the globe is lit by the true Sun through the air over each place (`chapman`), so the
  terminator reddens and the night side is dark whatever the site's hour; near it, by the scene's
  light, so the two agree where they meet. Round the site the coast is finer: a place's
  `region` (types.ts: RegionDef) names the country its flights see, and tools/globe-region.mjs
  bakes it from OpenStreetMap's coastline and larger lakes onto two gnomonic planes
  (world/region.ts): `near`, 160 km square at 39 m a texel, and `wide`, the region (for the
  Cape, Flagler Beach to Miami and out past Abaco to the landing) at 155 m. The globe
  reads them where they cover, each faded in over the map under it by mixing distances, not
  colours, so a shore that two maps put apart moves across the fade and is never doubled. The
  region is dated (`asOf`): each work in `later` (a causeway, a canal) built after it is undone
  along its line, so the Cape's lagoons are 1961's. Where the ground drawn round the pad hands
  over, its shore lines (missions/usa/places/cape-canaveral/scenery.ts) follow the same coastline, so the two agree to tens of
  metres there; change one, change the other, and rebake (`pnpm globe:region`).
- **The air is seen and felt.** `sim/heating.ts` works the heat flux at the stagnation point from a
  sample's height and airspeed and carries each surface in `Craft.heating` (a `Measure` for
  every figure) through the flight as a lump; nothing is held against it until a measured
  temperature is read, and the flight's README says so. `viewer/effects.ts` shows it at the clock's
  instant, from the run on show, record or live: surfaces glow by black-body colour on the real
  material and its cel twin (nothing under about 800 K), the shock layer's glow is a marched volume
  whose brightness is the heat flux over 250 kW/m2 (`entry.ts`: so a suborbital entry is a faint
  wake), a collar of cloud forms at Mach 1 low down, ice falls from the frosted tank at liftoff;
  which nodes and materials is the flight's (`flies.air`). How each looks is `estimated` and says how
  it is scaled. The camera is shaken (`shake.ts`) by the engine's sound where the eye is (late by
  the distance over the speed of sound, weaker as the air thins) and, for an eye that rides with the
  vehicle, by buffet, load and the jolts of events: a function of the clock's time alone, never
  more than 0.6 degrees and 4 cm, nothing with the clock above three times life, scaled by the
  Motion setting to nothing. It is laid on the camera for the draw only (`Stage.shaker`), so
  nothing else sees it. A new effect of the air goes in `effects.ts` and takes its numbers from
  the sample; it does not keep time or name a flight.

## Ballistic flights

- **Getting it right is the work.** What each flight misses, by how much and why, is `src/sim/misses.ts`; the
  flight's README ("The flight as flown") states the numbers. An input made better moves them, and the list with it.
- **A launch vehicle's flight data is said once** (`missions/<nation>/<programme>/vehicles/<stack>.ts`: the Mercury-Redstone's
  is mercury-redstone.ts, `plan(day, checks)`): the hardware's figures with their confidence (`HARDWARE`, the stack's rigid body), and each flight its own day
  (`Day`: winds, azimuth, the booster's measured thrust and weights, the spacecraft's weights, its events). A new flight of
  the stack is data; tests/ballistic.mjs finds every flight with a ballistic plan (and its `Day`, `dayOf`), and tests/sim.test.mjs, vehicle, predict,
  turnaround, ascent, verdict, abort, shed, heating, chute and sound hold each as they hold Freedom 7 (its misses in `MISSES`,
  its undocumented inputs listed; Freedom 7's own record figures are held on Freedom 7 alone). Every flight into orbit is
  held likewise by orbital, staged, shed (the strap-ons), chute (the descent's parachutes) and sound.
- **The live simulator is the same flight, steered.** `vehicle(plan, site, seaLevel)`
  (`sim/vehicle.ts`) is stepped by the frame (`step(state, controls, dt)`: whole ticks of 0.01 s,
  the remainder kept, so a flight is the same at any frame rate) and takes `Controls`: the engine's
  lever, pitch, yaw and roll from -1 to 1, and the plan's actions and events as commands (`do`,
  `events`: each event its actions, but for the abort and the motors' sequence, which it does whole;
  it finds its tower, booster, retropack and parachutes in the plan by what they are). To fly.ts's forces it adds the body's turning: thrust turned by the
  vanes, the air's push on nose and fins (so it weathercocks, lifts and damps), the spacecraft's
  jets, a parachute pulling at its attachment, with mass, centre of mass and inertia following the
  propellant down the tanks (`sim/rigid.ts`). What it needs beyond fly.ts's inputs is
  `Craft.rigid`, each figure with its confidence; most are `estimated`, and
  `tests/vehicle.test.mjs` lists them. The body's +X is the nose; on the pad +Z points against
  the azimuth, so positive pitch tips it downrange. `sim/autopilot.ts` is not physics: it returns
  the same `Controls` a hand does (the tilt programme held by `steer`, the one control law; the
  plan's events that the record's clock sets off, each as it comes due on the machine, craft.ts `due`;
  the engine by its lever, lit at the launch and brought to nothing at the record's cutoff) and any
  axis of it can be switched off or overridden, a hand's events added to its own (`blend`), or its
  programme leaned by a pilot's `trim`. It is held
  to fly.ts, not fitted to it: with the air's sideways push off the two agree to 0.05 per cent, and
  with it on the live flight is 0.5 per cent higher at apogee by its lift, which the test states.
  A new force goes in `forces`; a new event goes in the plan, and what the vehicle does with a new kind of action in `command`.
- **Staging is physics, and so is what is shed.** One force model flies everything
  (`sim/forces.ts`): drag along the body's axis by whichever end leads, falling off as the cosine
  and nothing broadside; each `AeroSurface`'s normal force; and the cross-flow on the body's side
  (`Broadside`), as the sine squared, which is the drag broadside and what damps a tumble. When
  something leaves, `part` makes two bodies of one: both centres of mass where they were on the
  stack, each with the velocity that place had (v + w x r), the push shared by the actual masses,
  so linear and angular momentum are kept to rounding, and the vehicle puts a `Release` in
  `VehicleState.released`. `sim/shed.ts` flies each from there under the same gravity and air (on
  the rockets of its own the data gives it, `ShedBody.motors`, all lit as it leaves: the tower's escape and
  jettison rockets both, as the record has a good flight, and the jettison rocket alone after an abort has
  spent the other: `unless: 'abort'`, `Release.aborted`), to the sea, on the vehicle's tick (five ticks at a time
  above the air). The cockpit steps them beside the vehicle
  (`Sheds.follow`); the record's are flown from fly.ts's run, lazily, as far as the clock asks. A
  new thing to shed is a `ShedBody` in the flight's data and an `on` in `flies.drops`, the plan's id of the joint that
  lets it go (or of the parachute that pulls it off as it comes out): generic code names no part. Every drag area in
  them today is `estimated`, and says so. Several bodies let go by one joint each have their own `on`, the joint's and a
  name after a slash (`stage:0/B`: the strap-on B, let go by the strap-ons' joint). A body that stood beside the stack and not on its axis says how it left (`ShedBody.apart`, shed.ts `apart`):
  a strap-on starts on its own axis, its +Z away from the stack, with the turn and the speed its swing about the ball
  at its tip gave it (the stage's tail-off, or what it burned at if it was let go burning, through a few degrees); a
  motor with a `station` turns it (the strap-on's oxidizer vent, back and out at 45 degrees from under its cone). So the
  four strap-ons fall back as a cross, each tumbling under the air on its own track, and the core flies exactly as it
  did: what leaves takes only its own mass, as before.
- **The air moves.** `FlightPlan.winds` (types.ts: `Winds`) is the day's sounding over the pad,
  each level's speed and bearing a `Measure`; `blowOf` (air.ts) turns it into the air's motion
  east and north at a height, straight lines between levels in those parts (so a swing through
  north is not a spin through south), the lowest held to the surface, falling evenly to nothing
  from the highest to `calmAbove`. Every flier (fly.ts, vehicle.ts, shed.ts, predict.ts) takes its
  drag and lift from the motion through that air and its speeds over the ground from the motion
  over the ground: `Wind.wind` and `Wind.ground` are different things once there is wind. One
  sounding stands for the whole flight; no gusts. A flight without `winds` is flown in air that
  turns with the Earth and no more, and a test that asks something of the vehicle rather than
  of the day (a static margin, an abort against another day's record) says so and flies still air.
- **The air can break it.** `sim/loads.ts`: the stack's bending load is dynamic pressure times
  angle of attack against `body.limits.qAlpha`; caution from 80 per cent, and over the limit for
  half a second (or at 150 per cent at once) it breaks at `limits.joint`: the engine stops, the
  booster becomes a shed body, and a spacecraft with its escape rocket aboard is pulled clear on
  it. A parachute is held to what it can take for as long as it is out, not only as it is let out:
  in more dynamic pressure than `limits.drogue`/`main` its cloth tears, and where `limits.pull` gives
  one, so do its lines when the pressure times the area it has filled to passes that (a main let out
  above the air and carried full into it goes at 340 Pa); `limits.torn` of its drag area is left, it
  is drawn streaming (`Run.torn`, `chute.ts` `tornMouth`), and the path ahead tears it likewise
  (`predict.ts`). `VehicleState.tore` says when and by which. The limits are `estimated` (no structural figure has been
  read); the constants of consequence are chosen and say so. On the record's programme the load
  stays well inside the limit; hands off, the stack as estimated diverges and breaks up, sooner in
  the day's wind than in still air, so it has to be flown.
- **Controls are hardware, and run out.** The spacecraft's jets are `body.capsule.rcs`: supplies
  (usable propellant, specific impulse, automatic or manual) and thrusters (place and line of push
  in the body's axes, thrust, supply, the axis and sense that opens each). A chamber is open or
  shut for a whole tick (`RCS_DEAD`, `RCS_HIGH`: under the first nothing opens, under the second the
  axis's small chamber, above it the big one; a manual chamber with a `least` is throttled by the
  hand), pushes at its own nozzle (so it shoves as well as turns), burns thrust over g0 Isp from
  its supply, and a supply that cannot feed a tick's burning feeds nothing. `VehicleState.rcs` and
  every `LiveSample` carry what is left and what is firing. The autopilot works the automatic
  system; an axis a hand has (`Controls.manual`) goes through the manual one. The booster's two
  propellants are separate where the body gives `mixture`: liquids marked `propellant` drain at the
  ratio and the engine stops when either is empty. An engine is what its `body.engine` says
  (liquid or solid, how many starts, a throttle range or none): `Controls.throttle` is 0 to 1 and
  the vehicle allows what the engine does (below a throttle's least it is off; a solid hears
  nothing; no lag, there being no figure for one). Every liquid engine has a hand's range
  (sim/lever.ts `handRange`, which the machine holds an action's `throttle` to, craft.ts): its own
  where the plan gives one, and where it gives none the game's, `HAND_LEAST` (60 per cent, the
  RD-107's first intermediate stage, taken: estimated) to full, said as such on the deck: "real:
  fixed thrust" where the engine ran at one thrust, "range: the game's" where only its control
  system's programme throttled it (a `throttle.curve`: the R-7's). Solids (escape, retro) burn out once lit.
- **An abort is flown.** `Controls.abort`, while the tower is aboard: the engine is shut down, the
  spacecraft leaves on `body.escape` (its curve of thrust against time where one has been read, else
  thrust, burn and total impulse; its propellant leaving as it burns) with its tower on as one body
  through `ascentDrag`, the tower goes when the rocket is out and the climb is over. The rocket's
  line passes `escape.offset` from the centre of mass, toward `escape.toward`: a torque, which is
  what carries the spacecraft clear of its booster (it tumbles; nothing steers it until the tower
  has gone). What follows is the flight's `escape.sequence` (retropack dropped at once, parachutes
  by the clock after the tower for an abort begun under its `ceiling`) or, without one, the usual
  descent. Its samples say `escaping` (fly.ts `Doing`); `Tally.abort` has the greatest load. `escape.record` and
  `tests/fixtures/pad-abort` (a trial flown from its own weights off its own leaning launcher:
  `VehicleOptions.elevation`) are what `tests/abort.test.mjs` holds it to, its misses under `abort:<test>`.
- **Manual means manual.** `Controls.automatic: false` switches off the spacecraft's own sequence
  (parachutes by height, the tower after an abort); the cockpit sends it with the sequencer off,
  so then nothing happens that is not commanded, and what follows is the physics: no parachute,
  82 m/s into the sea. `sim/verdict.ts` says how it ended and holds it to `capsule.limits`
  (a landing speed and a load, with their confidence). Nothing rescues the pilot; nothing is scored.
- **What a capsule had that another did not is data, not deck code.** A rate command mode (`rcs.rate`: the deck's Rate
  command switch, autopilot.ts `rateCommand`: the stick asks for a rate and the manual chambers fire full on an axis while
  its rate is more than the deadband from it); an explosive hatch (`flies.hatch`: `Command` 'hatch', Space once down, a
  cabin control's `does`: it leaves as a body of its own, and afloat its opening lets the sea in: below, "In the sea";
  blown in flight the flight flies on as if the cabin were closed and the debrief says what it meant).
- **Turned round, the spacecraft is rolled periscope side down.** `Craft.rigid.capsule.earthward` names the side the
  automatic control keeps toward the Earth from the turnaround until the air is felt (degrees about the long axis from
  the body's +Z); `autopilot` rolls to it with the same law as the other axes. Freedom 7's is 180: the side that lay
  down range on the pad, since the launcher was turned until the vehicle's pitch plane lay on the azimuth and the
  capsule rode feet down range (derived: places/cape-canaveral/lc-5.md, "Which way round the vehicle stood"; tests/launcher.test.mjs
  holds the vehicle's turn in the scene, the pad's and this to one another). tests/turnaround.test.mjs holds it to
  three degrees going up and through the top of the flight, and to ten through the turnaround. With a side named
  the control makes one turn to the whole attitude (`turnBoth`: the long axis to where it is wanted and the keel
  down together), which end for end is a half turn about the plumb line: a yaw, as the record's turnaround was
  ("yawed 180 degrees"), the periscope toward the Earth throughout. A flight
  that names no side still turns the long axis the short way and keeps the roll it had. The scene turns the record's
  own flight round the same way (`viewer/ascent.ts` `place`, `keel`): to the attitude with that side underneath, which
  from how it rode the booster is the yaw. tests/ascent.test.mjs holds both runs to it.

## In the sea

- **A spacecraft down in the sea is a body afloat** (`sim/afloat.ts` `floatOn`, from `Flight.flies.afloat`: types.ts
  `AfloatDef`), floated from its run's landing by `run.ts` `afterwards` (the record's run in `recordOf`, a deck's at its
  landing and again when its hatch is blown) into `Run.afloat`. Its outside a solid of revolution (`Profile`), held up by
  the sea it puts aside and pulled down by its weight and every drop of water in its spaces (`SpaceDef`: each a solid of
  revolution's share, with its openings, `OpeningDef`, each shut until an instant the caller gives by its id or open from
  the first, each on the axis or an arc of the hull, `arc`). It rises and falls, and where it says how (`AfloatDef.heel`,
  `HeelDef`: the centre of what stays aboard, its gyration, its rolling's damping) it heels in the vertical plane of its
  +X (the hatch's; `facing`, its bearing), turning about that centre: the sea it puts aside pushes up through that
  volume's centre, what is aboard (`leaves[].at`, a pilot going to the sill over his last seconds, `through`) and the
  water in it press down at theirs, each worked for the heel by slicing the solid across its axis into discs cut by the
  level plane (`Heeled`: a row a degree, worked as first needed). Water with a surface stands level at once and runs to the
  low side, so a part-flooded body loses its stiffness and lies over; a full space's water turns with it. The sea's slope
  in that plane tips the level all its water stands to (`slant`, sim/sea.ts `tiltAt`). Water goes through an opening as
  through a sharp orifice, band by band and column by column across its arc, on the difference of the sea's pressure and
  the space's; a space's air goes out through any opening not wholly under both the sea and its water, or reaching its top,
  and is trapped and squeezed otherwise (the water then stands where the air presses as the sea does). Its rise and fall and
  its rolling are damped by a share of critical (`heave`, `heel.damping`, estimated) and its motion through the water by
  its drag. A line from above (`HoistDef`: the record's helicopter) pulls at its top once taut, up at its rate toward
  lifting it clear, never more than its capacity, until it is let go. What leaves it (the crew, the hatch) is a mass at an
  instant. It ends `sight` m under, out of sight. RK4 at 0.05 s, every step ending on the instants given. The water in a
  space that can be seen into (`afloat.seen`: the cabin) is drawn where the run has it (viewer/flooding.ts).
- **The sea it floats on is the day's** (`sim/sea.ts`, from `DayWeather.sea`: each train of waves a sine of its
  significant height over 2 root 2, its period and the bearing it comes from, on deep water), one function of the instant
  and the place for the physics and the drawing.
- **A part thrown off with no plan of its own is a loose body** (`sim/loose.ts`, `LooseDef`: the hatch): thrown along its
  outward normal by its impulse over its mass, flown as a point under gravity and the day's air to the sea, and lying
  there fixed to the Earth (`Run.loose`, by drop). Blown afloat it leaves from where the hatch is on the capsule as it
  floats (`afterwards`); blown in flight from the live sample, square to the long axis (`blownAloft`).
- **What came to it is flown on the record's clock** (`Flight.recovery`, types `RecoveryCraft`; viewer/recovery.ts):
  the helicopter's track about where the record's run came down (each point an instant, metres east and north, a height
  and a heading; the record's order of events, its places between them estimated), its rotors at their rates, and its
  line from its hook to the capsule's top, straight while the run's line pulls (`Ascent.pull`), holding the helicopter its
  length over the capsule, and sagging while slack. Only on the record's run: a run flown by hand comes down where
  nobody was waiting. It is drawn, not simulated: the hoist's pull is `afloat.hoist`'s. So is whoever was in the sea
  (`Flight.swimmer`, viewer/swimmer.ts: a figure of the flight's on a track of the record's events, his shoulders over the
  day's drawn surface, posed in the water and on the hoist by his joints) and a craft's rescue hoist that lifts him
  (`RecoveryCraft.hoist`: its boom swung out, its cable to the sea and then to his collar). The figure in the cabin is
  not drawn once the crew is out (`swimmer.seat`, from the run afloat's own instant).
- **Held to the record**: tests/afloat.test.mjs holds the pieces to their arithmetic (Archimedes, a terminal speed, an
  opening filling to the sea's level, a cylinder cut by a tipped plane, a drum lying over to where a weight off its axis is
  balanced, the sea's four sigma, a throw) and Liberty Bell 7's run afloat to `afloat.checks`
  under `MISSES[...].afloat`, and to what the record says in words: the helicopter's 4,000 lbf never had it out, and let
  go it went out of sight within a minute and a half.

## Into orbit

- **An orbital flight has its own record and its own coast.** The flight's orbital.ts (a Vostok's `VostokRecord`,
  missions/ussr/vostok/vehicles/vostok-record.ts) is what its plan is written from: stages and events as the record has them, the orbit as published, the braking burn, the entry body,
  and `checks` with tolerances set first. `flyOrbit` flies from the published orbit (read as mean elements with the kind of period the record says, `orbit.kind`, nodal where none is said: Friendship 7's and Aurora 7's nodal, Sigma 7's and Faith 7's Kepler, Gemini 3's anomalistic, each held to its own figures or a sister's by tests/periods.test.mjs: world.md, "NASA's published orbits"; orbital.ts `publishedOf`) round to the burn (aimed as the record
  says: for Vostok, from the Sun, computed) and a sphere with no lift down to the height the pilot left at, in the flight's
  frame (of date, as every run's) on `world/orbit.ts`'s gravity. `tests/orbital.test.mjs` keeps its misses (src/sim/misses.ts) by the same rule as
  below and prints what each undocumented input is worth. The flight's `mission.md` is the plan. A check can read the orbit at a
  stated instant (vostok-record.ts `OrbitCheck.at`, the plan's `when: { at, reading: 'orbit' }`; ids `<name>.perigee`, `.apogee`,
  `.period`), as a later published orbit gives it: the coast's state then read as mean elements (`meanOf`), the heights over
  the ball the published orbit's are over (orbital.ts `heightsBall`: the WGS 84 ellipsoid under the apsis for a Soviet record, the oblate earth as flown apsides for Gemini 3's, world.md) and the nodal period, off a state stepped to the instant from its step's start, so
  the run is flown as it is without it.
- **The ascent to orbit is flown from the pad** (`sim/staged.ts`), from the plan's stages and steering law: stages
  burning together and in turn (each `count` alike; its throttle of its vacuum thrust less exit area times the air's pressure, the exit area
  derived from the two published thrusts unless given; flow from the vacuum figures; a `throttle` curve where one is
  known; stopped at its cutoff or when its `usable` load is gone), each dropped at its `separation` as what it weighed
  fuelled less what it burned, other drops (a fairing) by mass, drag on `ascent.drag`'s areas and curves. Attitude is a
  **stated law** (the turn's tilt measured between the plumb line in the launch plane and the level square to it, so its
  axis is a unit vector: tests/staged.test.mjs), not a stored programme, because none has been found: `Guidance` (orbital.ts) says it, and `steer`
  solves its three unknowns (launch plane, pitch-over, the linear tangent's rate) for the design conditions at the last
  cutoff (height, climb, inclination), so those three are targets and not checks. `flyWhole` hands the spacecraft at
  separation to `flyOrbit` (`from`), and `flyDown` (orbital.ts) brings each of the plan's descent bodies (a module, a
  pilot) down from the ejection height on its own parachutes, each body one `Descent` (sim/descent.ts: its mass, its
  drag, what it puts out and when, the air's tearing) which the path ahead flies too (fliers.ts `descending`;
  tests/descending.test.mjs holds the predicted landings to flyDown's). `tests/staged.test.mjs` holds the ascent's, the coast's and
  the descent's checks against their misses (src/sim/misses.ts), lists every input that is not documented and prints what each moves, the
  law solved afresh each time. A new orbital flight flies on this with its own data: nothing in staged.ts names a stage. What happens when is read from the plan's events ("The core").
  A stage with `velocity` is cut as its integrator cut it, when its speed (or with `apparent`, the acceleration it has
  sensed since its ignition) reaches the setting (found within the step by the secant, so the instant is smooth in the
  inputs), and its recorded `cutoff` becomes a check (Vostok 1's Block E, on the flight task's apparent velocity). How
  the ascent compares with the record, and why the documents' own staging times for the core cannot be flown on the
  blocks' secondary masses, is in the flight's mission.md ("What the ascent gives", "The 2011 documents").
- **An uncrewed target stays up, or falls as it did** (missions/usa/gemini/vehicles/target-plan.ts). A Gemini target's
  launch is the Atlas SLV-3 (mercury-atlas-plan.ts `atlasPieces`, the Mercury-Atlas flights' Atlas, its two verniers an engine
  of their own burning twenty seconds alone) and what it carried: an Agena let go after the verniers' cutoff, coasting a
  minute and lighting its own engine, or the ATDA put in orbit by the Atlas alone (its sustainer cut by the guidance at
  the planned speed). Its masses are the mission report's weight table (the booster section and the chambers' flow are
  derived from it: what the weights leave once the sustainer's flow at its impulse is taken out), its instants the report's
  sequence, its checks the report's trajectory table. A last stage that is itself the spacecraft (the Agena) is let go of
  by nothing: the ascent ends as its engine stops (staged.ts `ascend`), cut by the guidance at the planned insertion speed,
  and a tank several stages share is scheduled again once one of them is cut on its speed. Its coast has no burn of the
  record's (orbital.ts `shipOf`: no aim, no landing): it is flown round for six hours and stays up, or, short of an orbit,
  comes down where it meets the sea (`floor`, the sea's height), its impact the run's `ejection*` figures. A flight that went
  otherwise than planned carries the plan as planned (`FlightPlan.planned`): its law is solved on that (`steer`), as the
  guidance was set, and it is flown on that solution, never on the published orbit (`published`). GATV-5002's engine is
  cut 0.91 s after its start, as the record has it; GATV-5004's Atlas follows the record's pitch once control is lost
  (`Guidance.lost`: the tilt in the launch plane against time, in place of the law). The failures are the hardware's, not the sequence's: flown by hand with the guidance and the sequencer off, GATV-5002's engine still shuts down 0.91 s after whoever lights it (plan.ts `EngineDef.fails`), and GATV-5004's stack turns as the record has it until control was regained at 150 s whatever the hands do (`Guidance.lost.until`; sim/stagedlive.ts `stagedPilot`; tests/target-failures.test.mjs). What the records do not give is said
  in each flight's orbital.ts and README, not flown: 5002's breakup and pieces, 5004's turn to the north.
- **A Saturn IB flies to the sea** (missions/usa/apollo/vehicles/saturn-ib-plan.ts `saturnIBPlan`, written from each flight's
  record, `SaturnIBRecord`, as Apollo 7's orbital.ts is). The vehicle is the builder's (the bodies and what each sheds, the
  H-1s and the J-2, saturn-v-plan.ts's `j2` with its mixture-ratio shift, the service module's engine and thrusters, the
  parachutes, the heat shield); the flight is the record's: its masses, loads and engines' figures, its sequence, its firings
  in orbit (`Burn`: each in its own attitude, held to the record's impulse, made on another craft where it says so), the
  craft they are made on (`target`), its entry as flown and its landing system's instants. A Skylab visit is another record
  on it (missions/usa/skylab/vehicles/skylab-plan.ts for what the visits share): Skylab 2's (skylab-2/orbital.ts, mission.md)
  is SA-206 from Pad 39B's milkstool to its flight evaluation, and the workshop its target, given by its orbit
  (`TargetDef.orbit`: on the plane of the spacecraft's tracked insertion, as far downrange as the launch commentary put it,
  `workshopInPlane`). The rendezvous is the visits' shared profile (JSC-63400, chapter 5), each burn a purpose: NC1 `level`
  for the workshop's place at NC2, NC2 `level` for its height at the corrective combination, NCC `reach` for its place at
  the coelliptic burn, NSR `coelliptic` and `planar`, TPI `elevation` at 27°, the braking `station` to the first soft
  docking; the profile's figures this flight's record does not give are the second visit's plan's and say so. The docked
  stay is not flown docked (no joint is formed yet): the spacecraft coasts on alone beside the workshop for 27 days, the
  stand-up EVA, the failed captures and the hard dock are marks, and the two deorbit firings are flown at the record's
  minutes, the entry steered to the landing place (`Hold.entry`).
- **A Saturn V leaves its orbit for the Moon** (missions/usa/apollo/vehicles/saturn-v-plan.ts, written from each flight's
  record, `SaturnVRecord`). Its ascent is a stated law as every flight's: the S-IC's tilt programme flown open (each flight's
  read off a figure of its own flight evaluation), then the linear tangent from the instant the iterative guidance began,
  solved for the parking orbit's cutoff, which is the law's target stage and not the last (staged.ts `targetStageOf`,
  `Guidance.target.at`). The S-IVB is lit again in orbit as a stage of its own on the tank its first burn drew on
  (`EngineDef.again`: one J-2, which sim/craft.ts will not light while it burns), so what it burns is worked from its own
  lighting, and the run's crossing of the first cut reschedules what the tank has left for it. Its steering is a law of its
  own (`Guidance.injection`, `Solved.injection`): a linear tangent in the plane of the motion from its lighting (the run's,
  or the live vehicle's own), held out of it by a yaw, the three solved after the ascent's (`steer`) for the injection's
  height, climb and inclination, the stack turned to it `align` seconds before the record's lighting; the stage is cut by
  its guidance on its speed, and `Ascended.injected` is what the checks read (`injection.<field>`). In orbit the stack is
  held by the upper stage's own attitude jets (`ThrusterSet.coasting`: they turn it with nothing burning, at their own
  authority; stagedlive.ts `steering`), and the coast and the stack between its burns fly the Moon as a third body
  (`FlightPlan.gravity`, core/gravity.ts `thirdOf`, added to the step and not to what an accelerometer reads). On a
  flight whose record stops at the injection nothing after it is flown: the stack coasts on whole, three days, as a coast
  with no burn does. Where a record has the S-II's
  four outboard engines cut by its oxygen depletion sensors (`sii.outboard.spent`: Apollo 13's, whose centre engine shut
  itself down 132 s early, and 14's), the plan cuts them when the run has spent the stage's usable propellant
  (saturn-v-plan.ts `siiSpent`, the instant `schedule` finds the tank dry) and times the separation and the S-IVB's start
  from that cutoff at the record's intervals, as the instrument unit's time base 4 did: those events' instants are the
  run's, derived, and the record's are figures in their sources and checks. An ascent check `<event>.stop` holds when the
  run itself stopped the engine an event cuts (staged.ts `stopOf`). The S-II's J-2s' figures are the reconstruction's
  at its time slice times the trajectory match's adjustment (`sii.match`: AS-503's own, Table 6-3, and taken for every
  later S-II, saturn-v-plan.ts `siiFigures`). Their start's rising thrust is not flown: a throttle curve is against the
  clock, and an engine a hand lights at another time would light into it; a start counted from the engine's own lighting
  is still to be given to the plan. A start the stack comes
  down from before its cutoff (eight degrees of pitch-over on a heavy first stage) is halved and bisected to one in the
  air before Newton's method (`steer`); every earlier flight's start is in the air and is not touched.
- **A Saturn V flies to the Moon and home** (missions/usa/apollo/vehicles/apollo-lunar-plan.ts `apolloLunarPlan`, written
  from each flight's `ApolloLunarRecord`, apollo-lunar-record.ts, as Apollo 8's orbital.ts is). The plan is the Saturn V's
  to the injection (`saturnVPlan`, the ascent the same to the last figure: tests/plan.test.mjs) and the command and service
  modules' after it, from csm-plan.ts, which the Saturn IB's plan writes its own from too (`csmBodies`, `csmJoints`,
  `csmEngines`, `csmSheds`, `burnEvents`, `elsEvents`: Apollo 7's plan is the same object to the key). The spacecraft parts
  from the S-IVB at the record's instant, which ends the ascent (staged.ts `ascend`: the S-IVB's joint is the spacecraft's
  parting), and the S-IVB with the instrument unit, the adapter and what rode in it is let go as a body of its own
  (sim/shed.ts), pushed by nothing (its evasive manoeuvre and the slingshot its dump gave it are not flown). Each firing
  after it is lit by the clock at the record's instant, in its own attitude, and solved as it lights for what it reached on
  the day (`Burn.toward`): the separation manoeuvres flown as the record's impulse along the attitude the air-to-ground
  gives, the midcourse corrections for a pericynthion (the first for the plan's lunar orbit's plane too), the insertion and
  the circularization for an orbit about the Moon (the circularization at the run's own periapsis), the transearth
  injection and the return's correction for the entry interface's angle and instant. The service propulsion system's last
  firing is solved for an end, so the coast has no braking burn (orbital.ts `coastEvents`: the engine's last lighting is
  the braking burn only where it is not solved, `toward`): it comes down from the modules' parting as it falls, in orbit
  until then (`phaseAt`), its entry's figures read from the parting (`OrbitResults.interfaceAt`, `entryG`), steered by the
  command module computer to its target (`Hold.entry`), and the Earth landing system to the sea. The whole flight is flown
  under the Earth with J2, the Moon's field and the Sun, the centre changed at the guidance computer's sphere
  (`GravityDef.sphere`), and by JPL's ephemeris: the page loads it before a flight that names a sphere is flown
  (app/session.ts `ephemerisArrives`), and the tests and the figures fly such a flight by it (useEphemeris), every other as
  before. A plan whose last stage is lit again after its orbit is reached cuts the parking orbit for itself (staged.ts
  `pushAhead`: the parting's push is the injection's orbit's business). The record's impulse is each firing's check
  (`<id>.velocity`), the entry's events are checks as Apollo 7's are, and tests/apollo-8-flight.test.mjs holds the run to
  the recovery forces' place: Apollo 8 comes down 0.5 n. mi. from it, 12 s after 147:00:42. A lunar module rides in the
  adapter as the Saturn V record's `sivb.payload` and stays with the S-IVB: its transposition, docking and extraction need
  joints formed by docking (A3), and a flight that carried one is not yet written from this record. tests/longrun.test.mjs
  holds the six-day run to its samples and heap.
- **The descent can be given by hand** (orbital.ts `DescentHands`, staged.ts `flyOn`). Its events are the record's data:
  the modules' parting (`entry.separation`), the ejection (`ejection.altitude`), and each body's parachutes; a body other
  than the first (the entry body, which carries the pilot until the ejection and the instrument module until the modules
  part) leaves it at the first of its `with` events. The automatic sequence (the timer, the barometric switches) acts only
  while the sequencer is on (`switched`); what a hand gives (`given`, at the clock's instant) acts whatever it is. flyOrbit
  hands over to flyDown at a hand's first event if that comes before the ejection height, and the modules' parting ends a
  braking burn (the engine is on the instrument module). The entry body flies the coast's drag above the ejection height
  and its own figure below. **The coast's drag** (orbital.ts `orbitDrag`, `ORBIT_DRAG`): in the free-molecule flow of the
  orbit the joined ship's figure (`Craft.rarefied`: Vostok's 2.2, assumed, on the 7.17 m² a ship turning every way shows,
  estimated: vostok-3ka.ts `SHIP_RAREFIED`) until the modules part and the entry body's (`AeroDef.rarefied`) after; in the
  continuum the entry body's curve on its disc, joined or not (no figure for the joined ship's there, nor for the heat that
  burned its cables through on the day); between, bridged by the Knudsen number on the standard's mean free path
  (atmosphere.ts `meanFreePath`, `rarefaction`: Wilmoth, Mitcheltree and Moss 1999, continuum below Kn 0.001,
  free-molecular above 10). In orbit the air is the standard's by the day's Sun (`solarAt`, `SOLAR_AIR`: world/thermosphere.ts,
  Jacchia 1971 on the days flown's 10.7 cm flux and Kp, at the place and instant), in the coast, the predicted path, `decay`
  and the descent's bodies. Every parachute is held
  to the tear rule while out (`strength`, `pull`, `descent.torn`), and fills over its `fills`, so one let out too low does
  not fill; a fault of the hardware's the record has is the parachute's data, flown whatever a hand gives (plan.ts
  `ChuteDef`, descent.ts `letOut`): one that `stays` in its container is given and nothing comes out (no drag, nothing let
  go for it, never out for what waits on it, `never came out` in the verdict), and one that `fouls` on others of its body
  still out comes out in their shadow and streams with `descent.torn` of its drag (a `DescentTear` `by: 'fouled'`, drawn
  as a torn canopy; Soyuz 1's main and reserve); `downVerdict` (sim/verdict.ts) holds the pilot to `descent.crew` (a landing aboard, a landing under his canopy,
  the air's blast and the fastest he can be out in it, each estimated: the heat of the air on a man is not modelled), and
  a flight that stays up to `decay` (the orbit's life in the standard air on the coast's own drag, `orbitDrag`, against
  `supplies.days`). What the crew came down in and on is the flight's data (`Craft.lands`: `on`, the land or the sea of the
  record's landing, and `ship`, 'the descent module', 'the capsule', 'the spacecraft'; verdict.ts `landsOf`), as their words
  are (`DescentCrew.words`), and neither the verdict nor a deck's card has a word of its own for either: a run's landing is
  said as a landing, the record's place in its own phrase (`record.landing.near`) in the sea or near a place on land, and a
  flight that holds its crew to no limits is said down in its ship's name with no verdict on them (tests/verdict.test.mjs).
  Nothing given, it is the record's run to the last bit (tests/descent.test.mjs). On the deck
  (orbitdeck.ts) each event is `descent:<id>` (`can`, `ask`, `Part.commands`, offered on what is let go as well as on the
  vehicle), Space gives the next in the record's order once no burn is to come (before it, the burn itself where a hand
  could fire it: the lock opened, or a spacecraft whose hand controls had no lock, `PlanRecord.manual` without a `code`,
  so a Mercury capsule's Space in orbit is "Fire the retrorockets", the retrofire event's `asked`, and only after it the
  pack's jettison: deck/phases/burn.ts `burnNext`), and B with the spacecraft alone and no
  burn to come is the descent's sequencer (before the timer's burn it gives that burn up too); each override's label says
  what did it on the day (`descent.automatic`: he could do none of it). The shock layer's glow takes the plan's `Craft.heating` (a `round` body is blunt at any attitude): the flux on the
  documented radius, no surface without its figures. The deck runs on until the last body is down. The smoke is laid no higher than 80 km
  (`TRAIL_TOP` in stage/flightshow.ts): laid round the Earth, its marched volume stalled the page.
- **A staged vehicle is flown live on the same physics** (`sim/stagedlive.ts`, `stagedVehicle`): staged.ts's stages,
  engines, throttle curves, propellant, drops and drag (`stackOf`), air (air.ts `airAt`), gravity and integrator (world/orbit.ts
  `step`), in the same frame, stepped by sim/vehicle.ts's TICK. What it adds is the body's turning, a rigid body whose
  steering gives `ascent.steering.authority` (estimated) about each axis at full throw while an engine aboard burns (no
  inertia, no aerodynamic moment: none read; drag acts along the motion, as in the batch run; its structure held to
  `ascent.limits`, below), and the hands' say over every event (`StagedControls.steps`): nothing happens that is not asked for, a stage let go takes every
  stage below it still on, its propellant and its thrust, once nothing presses it on (below), an engine is started once and stops when cut or dry. The
  record's flight is a pilot (`stagedPilot`): the law's axis held by a critically damped turn (`OMEGA`, chosen) with the
  law's own turning fed forward, the steps at the record's times and a stage with `velocity` cut on its integrator's sum,
  read every tick from switches the deck throws; guidance on, W S A D lean the law as a ballistic deck's trim does. With
  the attitude placed as the law's (`prescribed`, a test's) it is the batch run; steered at the stated acceleration it
  is fast and low at the last cutoff, the loop's lag carried on by the gravity turn and going as the loop's stiffness: a
  recorded miss (src/sim/misses.ts, `live`) held by `tests/stagedlive.test.mjs`, which also holds a stage let go early and an engine cut by hand to their consequences.
  Steered as well as the law steers it, a hand-flown ascent falls short of an orbit as the record's run does: no input
  is changed to bring it in.
- **Staging by hand is physics** (`sim/staging.ts`, the rules every vehicle is held to; the figures are the flight's).
  *Pressed*: two bodies let go of each other part only once the one behind stops pushing the one in front (its thrust
  over its mass against the other's; drag left out, no figure dividing it): a stage, or a spacecraft, let go under
  thrust stays pressed on and pushes on until its push falls (stagedlive.ts `settle`, `loose` and `gone`; vehicle.ts
  `loose`, so Freedom 7's capsule let go at T+100 rides the Redstone to its cutoff and its engine is not cut by it). A
  stage's own separation command shuts its engines where the record has them stop at its separation (the strap-ons'
  integrator command, the core's), and a hand's letting go of a stage under another always does, as both staging
  signals did (the Titan's first stage, which the record cuts on its own before it lets it go: the hardware could not
  let one go burning); what it takes along below it keeps burning, and the spacecraft's own joint is as above. A drop that `covers` the spacecraft (the
  fairing) keeps it in until it has gone. *Hot staging* (`StageRecord.hot`, `hotStage`): an engine lit while the stage it
  stands on is joined fires into its top; only what escapes the joint's open side pushes, by its sine below the level
  (Block E's from the model's estimated geometry), and each second at full thrust is counted against what the top
  stands (`endures`, estimated); past it the tank
  under it fails and the stack breaks up (`Broke`, by `scorch`). Where the hardware's staging was one command (the
  R-7's «Наддув», the Titan's staging signal), a hand lighting the upper stage sets off the rest of it: the stage below
  cut and let go at the record's own intervals from the lighting (`StagedVehicle.setsOff`, pending in
  `StagedState.chain`: Vostok 1's record has all three at 300 s, Gemini 3's the cut at once and the separation 0.68 s
  on), early or not; the other steps can still be asked out of order (a part's menu), with what follows. While a jet
  plays on a joined stage (`StagedVehicle.firing`) the deck's prompt says what is due now and the seconds the top has
  left, and Space is not held back by its guard, which is a finger's in real time while the top burns in flight time.
  *A closed joint* (`JointDef.closed`, staging.ts `CLOSED_ENDURES`): an engine over a joint that was not hot-staged (the
  Saturn V's S-II on the S-IC and S-IVB on the S-II, the Saturn IB's S-IVB on the S-IB, an Agena on its Atlas) lit by a
  hand while the joint holds fires into an interstage with no open side: none of its push reaches the stack, it stands
  next to nothing of the jet (a tenth of a second at full thrust, estimated) and the stack breaks up (`Broke`, by
  `closed`). Nothing refuses the lighting: the note and the card say what the record's sequence did (how long after the
  joint's parting it lit the engine), and that no interlock that barred it sooner has been read. *The structure* (`ascent.limits`, by loads.ts's rule,
  as `body.limits` on a ballistic flight): bending (q alpha) and the load along the axis, both
  estimated; past either for half a second or at half again at once, it breaks up. Broken up, every engine stops and
  every stage comes apart, the deck's card says by what figure against which limit and its confidence, and what the
  record says the spacecraft's escape did at that instant (`ascent.aborts`, Molodtsov 2001), which is flown only when it is
asked for (X twice: "What a hand can do").
  *Starts* (`StageRecord.start`): how many and whether only on the pad (the R-7's 32 chambers each lit by a pyrotechnic
  igniter on a wooden stand from the pad); a start asked for that the hardware could not make is refused and said. A
  drop let go in more than its `q` is said, and what its pieces struck is not modelled. What the vehicle made of each
  thing asked is in `StagedState.said`, which the deck says once each; the step that lights a stage hot says so where
  it is offered ("hot staging, as it flew"). tests/stagedlive.test.mjs and tests/vehicle.test.mjs hold each rule.

## What a hand can do

Flown by script against stagedlive.ts and vehicle.ts: the record's law and sequence with one thing done by hand.
Before is what it did ahead of `sim/staging.ts`.

| Vostok 1 (stagedlive.ts) | Allowed | Before | The hardware | Now, and from what |
| --- | --- | --- | --- | --- |
| Light the third stage on the pad | any time | 54.5 kN more for 379 s, with nothing to pay: perigee -2,933 km | jet into the core's top under its deflector | 27 % of its push reaches the stack; the one command cuts the core and lets it go, but the strap-ons press it on: its top burns through at 5 s and it breaks up (estimated: `hot`) |
| Light it with the strap-ons on (100 s) | any time | (before November 2026) breaks up at T+105 s however soon the strap-ons were dropped: Space waited 1.5 s of real time, six of flight at 4x | «Наддув» could not come before the strap-ons went | the core cut and let go but pressed on by the strap-ons; the prompt says their drop is due now and the seconds the core's top has left, and Space is heard at once. Dropped at 102 s the core goes with them, 2.0 s on its top; left, it breaks up at T+105 s |
| Light it a minute early (240 s) | any time | free extra thrust: perigee -590 km; (before November 2026) broke up at T+245 s, the core's cut and separation left to the record's 300 s | one command: the third stage lit, the core cut and let go | the core cut and let go with it at once, as Vostok 1's record has the three; the third stage flies on alone, a minute early |
| Light it a second before the core goes (299 s) | any time | perigee -206 km | hot staging, as planned (start 311.74, the core's main command 312.74) | the core cut and let go with it at once (the record's three are at one instant), no harm; said where offered |
| Relight a stage once cut (any, 10 and 12 s) | any time | ignored, said nothing | one-shot pyrotechnics; the first two only from the pad | refused and said (`start`: documented for the first two, estimated for Block E) |
| Cut every engine at T+10 | any time | falls back, lands at 81 m/s | falls back, tumbles | breaks up at 19.5 s falling tail first, q alpha 4.1 kPa rad (estimated limit) |
| Drop the strap-ons at 60 s | any time | thrust and mass leave; it flies on and lands at 1,367 m/s | the separation command shuts them | the same; it breaks up by bending at 131 s as it falls. Each leaves at what it weighs then (24 t at 60 s; until November 2026 the record's 5.3 t leftover, whenever it went), and in that air they meet each other within seconds (at 80 s up to 12 m/s): said as detached hardware's contact, not the spacecraft's |
| Drop the core with the strap-ons on (60 s) | any time | everything below Block E gone at once, thrust and all | the strap-ons still burning push the lot against Block E | the core shuts, the strap-ons keep it pressed on until they go at 119.5 s (`pressed`) |
| Drop the fairing at max q (60 s) or on the pad | any time | no consequence: 800 kg less carried, perigee -171 km | two hinged halves made to open in thin air | the same flight, and said: 48 kPa against 1 kPa (estimated); where the halves went: not modelled |
| Separate the spacecraft at 60, 140 or 400 s | any time | parted at once, inside the fairing or under thrust | held in by the fairing; pressed on by Block E | held while the fairing is on and while anything pushes; parts at Block E's cutoff, 676.4 s |
| Turn across the wind at max q (hands, 50 s) | any time | no limit: 310 kPa rad, flew on to the ground | breaks up | breaks up at 51.9 s, 151 % of 3.34 kPa rad (estimated) |
| Never stage (sequencer off) | any time | down at 620 s at 263 m/s, 17 g | falls back, breaks up | breaks up by bending at 533 s, coming back down |
| Ask a step twice | any time | heard once | heard once | heard once |
| Throttle the stages by hand (the lever) | any time | not offered | the strap-ons and core throttled only by the control system's programme (their intermediate and final stages) | every stage held under the lever, the record's setting under it, each within the game's range (60 to 100 per cent, estimated: the engines' own is not read) and cut under it; held at 70 per cent from 20 s the stack flies its programme's angles low in thick air and breaks up by bending at 83 s |
| Braking engine before parting | not offered | | its nozzle in Block E's adapter | not offered: the hot-staging rule would be its case, no figure read |
| An abort, 150 to 730 s (X twice) | on the launch vehicle | not offered ("not simulated") | Molodtsov 2001: to 700 s every engine shut down and the spacecraft separated, its descent module at once, to come down as from orbit; to 730 s the third stage shut down and the whole spacecraft separated | the deck asks the live vehicle to cut every stage burning and let the last go (deck/phases/ascent.ts `abort`, as the mode's `AbortMode.escape` says), so the spacecraft parts as the hardware lets it (held while the fairing covers it, pressed on until the push falls); from 150 to 700 s the modules part as it does, and the module comes down on its own sequence: aborted at 200 s it parts at 87 km, 10.3 g at most, the pilot down at 4.5 m/s. How the module left through the fairing before 154.6 s: not read |
| An abort, to 40 s (X twice) | on the launch vehicle | not offered | Molodtsov: the pilot ejected on a radio command from the ground; the first 15 to 20 s had no satisfactory answer | he is ejected at once from the stack's state (the spacecraft's point up the stack, `StagedVehicle.aboard`) and flown down as the descent flies him from the ball (orbital.ts `flyEjected`: the seat thrown 20 m/s against its motion through the air, its parachute, the main canopy at 4 km falling, the reserve), to the ground under him (`floorAt`); the stack flies on, empty: aborted at 5 s (0.2 km) he is down at 4.5 m/s at T+25 s, at 35 s (3.3 km) at T+742 s. The card holds him to the descent's limits (`ejectedVerdict`). His seat's way out through the fairing's opening (the hatch's bearing round the stack is the model's own), and what the stack did near him: not read |
| An abort, 40 to 150 s (X twice) | on the launch vehicle | not offered | Molodtsov: every engine shut down, the pilot ejected as the falling stack came down through 7 km | every stage burning is cut, and the seat waits for the spacecraft's point to come down through 7 km falling (`StagedVehicle.fell`). Falling as it was left, with no moment of the air on it (none read), the stack turns across the wind and breaks up by bending first: cut at 41 s it breaks at 69.8 s, 7.4 km up; at 60 s at 102.7 s, 16.3 km; at 120 s at 284.4 s, 44.3 km. The seat never fires, and the flight ends at the breakup, which is not modelled; the card says so. With no structure to break (a test's), cut at 60 s it comes down through 7 km at T+140 s at 498 m/s through the air, and he is ejected into 74 kPa |
| An abort with no seats (the Voskhods) | on the launch vehicle | | Kamanin: to 27 s nothing could save the crew; 27 to 44 s the ship cut loose, "difficult but possible"; to 523 s the engines shut down and the ship separated | the first two said and not flown (their modes have no `escape`: the first had no seat, no tower and no suits to fly, the second has no record of how the ship was cut loose); from 44 s as Vostok's from 150 s. A mode that ejects a crew with no `DescentCrew.alone` is refused and said |

| Freedom 7 (vehicle.ts) | Allowed | Before | The hardware | Now, and from what |
| --- | --- | --- | --- | --- |
| Separate under thrust (100 s) | in flight | the Redstone's engine cut by it and the capsule off at once | the booster's push holds the capsule on its adapter | rides on to the cutoff, 141.8 s, and parts then (`pressed`) |
| Tower let go on the pad | any time | not offered, ignored | MR-1's left its pad on both rockets (21 November 1960; Hammack and Heberlig, p. 15: both fire at the clamp ring's release) | it goes on both, 1.5 km up in 5 s, and the stack stands; the rockets start the clock as an abort's do, and lit later the programme and sequence run from the lighting, the programme held to the vertical there (autopilot.ts `since`) |
| Tower let go at max q | in flight | leaves; the flight goes on | as that | the same |
| Retrofire before separation (145 s) | any time | not offered, ignored | the motors on the heat shield, their nozzles into the adapter; no interlock read | they fire, and their push is on the whole stack through the clamp ring: 4.011 m/s in 5 s, their impulse over its mass; spent there, it lands 14.1 km beyond the record's; said. What the jets do to the adapter: not modelled |
| Retropack before separation | not offered, ignored | | it sits inside the adapter (redstone-mrlv.md) | held there until the spacecraft has left it: still not offered |
| Retrofire in the air | once alone | fires; the physics | as that | the same |
| A parachute at every regime | once alone, the tower gone | torn by pressure (13.5 kPa at 101 s) or by pull meeting the air full (main above the air: 35.8 m/s down) | as that | the same (`limits`, estimated) |
| Cut at T+10, relight at 12 | any time; one start | breaks at 17.1 s, the escape rocket pulls it clear, 8.8 m/s under the main | as that | the same |
| Throttle the A-7 (the lever) | any time | not offered: fixed thrust, no lever | ran at one thrust | the game's range, 60 to 100 per cent (estimated, said on the deck); under it the engine is cut, and raised again it is refused and said (one start) |
| Turn across the wind at max q | any time | breaks at 51.5 s, 17.6 degrees off the wind; abort | as that | the same |
| Liberty Bell 7's hatch blown in flight (200 s) | in flight, with the spacecraft alone | it goes and the flight flies on as if closed; down, it floats | 23 lb of hatch made to blow on the water (Results, Hammack); afloat with it gone the capsule filled and sank | it flies off on its own (sim/loose.ts) and the flight flies on as if closed (its 23 lb, 0.8 per cent, left aboard; the open cabin's entry not read); down in the sea the open sill takes the sea at once and it goes under (sim/afloat.ts), and the card says so |

The two kinds no longer differ in what a hand may do for no physical reason: what is said and not flown is what no source
read gives enough of to fly (issue #10).

## The deck

- **Every flight is flown on the one deck** (`src/deck/deck.ts`: its three panels, keys and buttons, stick and roll, tucking,
  notes and card), with a flight kind's code behind it: `cockpit.ts` for a ballistic plan, `orbitdeck.ts` for
  one into orbit (an orbital plan; chosen by its plan's kind, src/deck/decks.ts `DECKS`; `lacks` in address.ts lights Fly for it). What
  differs is data the kind supplies (`DeckSpec`): the middle panel's figures (a flight into orbit shows a ballistic
  flight's five going up and height, speed, apogee, perigee and period once alone), the readings, the systems strip (each
  stage's propellant as a bar, the braking engine, the lock's lamps), the steps Space walks through and the keys beyond the
  deck's own (a lock's digits). G and B are guidance and the sequencer on both, W S A D Q E steer on
  both, Space is the next thing on both, and the throttle is the deck's own on both (below, "The throttle").
- **The orbital deck goes through phases** (`src/deck/phases/`). One deck flies the whole flight; what it shows changes
  with the phase the flight is in, chosen from the run's state at the clock's instant (phase.ts `phaseOf`): down is
  `surface`; on the launch vehicle (or struck on the pad) `ascent`; the spacecraft alone is in a `burn` while anything of
  it burns, in `entry` once it has entered or its coast has handed over to the descent, and otherwise in `coast`. Each is
  an entry in `PHASES` that gives the middle panel's figures (`Phase.figures`: going up the five a ballistic flight
  shows, above 60 km the orbit it would be on, alone the orbit, down the five at rest: as before there were phases). What
  each phase does is a module beside it, a set of functions of the deck's state (`OrbitDeck`, whose fields they read and
  write): ascent.ts the steps, the taking over, the lever's cuts, the drops, the aborts and their escapes and the parting;
  coast.ts the lock, the hands freed and the attitude by hand; burn.ts the braking burn and the record's manoeuvres;
  entry.ts the descent's events by hand; surface.ts the end and its card (on the Moon the surface phase is the stage stood at a landing site, where the deck offers Go out and Lift off, deck.ts `onSurface`: Lift off says it is not flown yet). orbitdeck.ts keeps the deck's contract
  (`Deck`), the run, the samples, the path, the clock's following and the instruments (`show`). The seam for the phases
  to come (`PhaseId`: `rendezvous`, `dock` and `descent` are named and not yet chosen; `coast` and `surface` about the
  Earth or the Moon): a phase is an id, a branch of `phaseOf` on what the run's state says (a joint formed, the surface
  below, the central body), an entry in `PHASES` and a module of its own, never a second deck. The readings, the systems
  strip, the steps Space walks and the extra keys are still the kind's (`DeckSpec`, `OrbitDeck.systems`, `show`), the
  same in every phase today; a phase that differs in them gets them as fields of `Phase`, drawn on a change as
  `Deck.figures` draws the figures. The docking deck (dockdeck.ts, a `Deck` of its own) stays as it is until the dock
  phase takes it in.
- **A figure fits its cell at every magnitude** (deck/fit.ts `fit`, deck.ts `Deck.figure`): at most five digits (a minus
  sign counted, the point not), the decimals the deck asks for while they fit, fewer as the number grows, and past the
  last whole number that fits the next larger unit, as KSP's: km, Mm, Gm; m/s, km/s; min, h, d. Far from the Earth a height
  of 110,169.7 km reads 110.17 Mm and an apogee of 681,478 km 681.48 Mm, at 1280, 820 and 390 wide alike; a cell clips what
  could still not fit rather than let it run into the next (`pnpm test:deck` fills every cell at the widest it can be given,
  8888.8 km/s, and holds it inside its cell: at 1280, 820 and 390, and in `SR_ONLY=fit` on a phone 360 wide, a phone on its
  side and with the deck opened by More). The phone's compact line (name, figure and unit on one line, a third of 390 px)
  is sized in cockpit.css for that widest figure, not for the ones a flight usually shows.
- **Fly is taken by hand** (deck.ts `START`). Every entry to Fly stands the flight on its pad with guidance (G) and the
  sequencer (B) off, on every kind (the ballistic, the orbital and the docking deck alike; nothing remembers it): the player
  lights the engines, steers, throttles, stages, cuts, fires the retrorockets and puts out the parachutes, each with its
  physical consequence ("What a hand can do"). Either switch thrown on has the record's guidance or its sequence fly that
  part, and the mode line says so; both on is the flight as flown. Hold (deck.ts `START.hold`, on; the key Enter, every letter
  being taken; one switch on every deck but the docking deck's, whose guidance is already its attitude hold) is the
  vehicle's own stabilisation, as every real autopilot gave it under its programme: with guidance off the control system
  keeps the attitude it was last left at and damps its rates (autopilot.ts `hold` on the booster and the spacecraft alone,
  stagedlive.ts `StagedPilotOptions.hold` on a staged launch vehicle), through the same steering and within the same
  authority as the programme, so wind shear can overpower it and with nothing burning (or no gas) it does nothing, which
  the mode line says; the keys turn the held attitude at `HOLD_TURN` (3 degrees a second, as they lean guidance's
  programme). A first-time player who lights the engine and touches nothing rises straight and whole (Freedom 7: 93 km
  and 2.3 km/s at T+150 s, 0.4 km downrange) and misses the mission by not flying the programme; Hold off, the keys are the
  controls at `FINE` and nothing holds the nose into the wind (the Redstone breaks up by bending at T+36 s). A kept run resumes with the switches it had (the tape's
  `setup`); starting over (N) stands it on the pad by hand again. A run is at stake once it is flown (`Deck.stake`: by hand
  and with ticks flown), not while it stands untouched on its pad. What the mission intended is shown and not done, all of it
  from the plan: the navball's target mark is a flight director (`Deck.director`: the ballistic deck's tilt programme,
  predict.ts `programmeAxis`; the orbital deck's steering law, staged.ts `lawOf`, `axisAt`; each leaned by the trim while
  guidance flies it), on the pad and while the launch vehicle burns; with the sequencer off the prompt names the next step
  with the record's instant and its condition ("Next: engine cutoff at T+00:02:21"; a stage cut on a speed or on the
  record's orbit says so, with that speed or that orbit); the throttle row marks where the record had the lever
  (`ThrottleView.record`); above 60 km the middle figures are the orbit it would be on were it cut now (apogee, perigee,
  the space-fixed speed: deck/phases/phase.ts `CLIMBING`). The end's card compares what was flown with the record (the ballistic
  card's figures against the reports'; the orbital card's held checks and the landing's distance), as before. A key steers a
  launch vehicle flown by hand at `FINE` of full throw, a tenth (estimated: KSP's fine controls, the game's and no vehicle's;
  a simulated pilot holding the director on keys with a degree's deadband and 0.15 s to react breaks the Redstone up by its
  bending load at T+49 s at full throw, and flies it whole to its cutoff, 60 km up at 2.0 km/s at T+140 s, at a tenth: with Hold off); the
  finger's stick asks as far as it is pushed, and a spacecraft's jets are worked at their own throw. The launch site's own
  clock, the idle show, every batch run and every figure are the record's still. In an entry steered to a place
  (`Hold.entry`), with the spacecraft alone and no burn to come, G is the entry's computer (orbitdeck.ts `switchEntry`):
  off (as it is on a flight of one's own), the bank is the stick's roll (`rollTo`: each change of the roll keys and of Hold
  is written at the clock's instant and the rest of the entry flown again, sim/entry.ts `EntryHands`): with Hold the stick
  asks a roll rate, the autopilot's greatest at full throw, and the bank stays where it is left; without it the keys are
  the roll jets and nothing stops the roll but the stick. The lift is always there (the capsule trims itself); only its
  direction is the pilot's.
- **The deck is an instrument, not a page.** What is always there: the navball and the path in the left corner; the
  phase and the two switches, the five figures, the throttle and the one action with its abort in the middle; the supplies
  as bars and the lamps (braking, lock, jets, what burns) on the right. Secondary detail is folded: the readings (the air,
  where it is, how it points) under Details in the systems panel (prefs `deckDetails`, remembered), and every other key
  behind Keys (More on a phone), Flight first, then Show, Camera and Clock. The foot line holds the six that steer and the
  time's pace (`[` `]`, the rate beside them); Leave is the clock's (Esc). The prompt beside the action is a line or two,
  the whole of what there is to know in its title (a hot staging's note), and the next action's label wraps in its button
  rather than squeeze the prompt to nothing. What the engine is doing is the throttle row's, not a row of the systems'.
  The page's diagnostics line is away while the deck is flown.
- **The throttle is one lever for every flight** (deck.ts `lever`, sim/lever.ts): the up and down arrows a notch, Z full,
  Cut nothing, its slider in a row of the middle panel under the figures, the same on every flight and at every width. It
  starts full, which is the record's setting, so a flight nobody touches is the record's to the bit. Moving it takes a
  flight over as G, B or Space does. Each kind gives it to what burns (`levered`) and says what it works (`throttled`, a
  `ThrottleView`: the engines, their thrust, the hand's range, the propellant left to them, their flow at this setting and
  specific impulse, the mass), from which the deck draws the burn's time left at this setting and the speed it can still
  give (the rocket equation on the live mass, at the vacuum impulse). A range that is the game's says so ("real: fixed
  thrust", the source in its title); a solid's row says it burns until spent. Under an engine's least the lever cuts it,
  and up again it is asked to start, which the machine allows only as often as the engine starts (said when it cannot).
  On a ballistic flight it is `Controls.throttle` on the booster's engine (vehicle.ts). On the staged vehicle
  (stagedlive.ts) it is `StagedControls.lever`, the same figure for every stage, as KSP's one throttle: each stage's
  setting is the record's held under it (`min(Stage.throttle, lever)`), clamped to the stage's hand range, and kept as a
  schedule in the state (`StagedState.hand`) from which what each stage burns is integrated exactly; a lever at full and
  never moved writes nothing, and the run is the record's (tests/stagedlive.test.mjs). Under a stage's least the deck
  asks for it to be cut (deck/phases/ascent.ts `leverCuts`), whenever it is lit. Each sample of a run flown so carries the
  settings (`LiveSample.throttles`), and the fires burn at them (`Ascent.fireLevels`). In orbit it is `CraftControls.lever`
  on the spacecraft's own engine lit by hand (sim/craftlive.ts, below): the engine at the lever's share of its rated thrust,
  its flow with it; under its least cut, and raised to it again in the same burn lit once more on a start of its own.
  Not lit, the row names the engine Space lights next ("Space lights it"). Not reached by it: a solid (a retropack, a
  Gemini's retrorockets), which Space fires whole, and the docking deck's thrusters, which are on or off. The arrows are the deck's while it is flown, not the camera's (viewer/camera/input.ts `SPOKEN`): the
  view tilts by dragging there.
- **A run flown by hand is never lost by leaving it** (`Deck.leave`, `deck/leaving.ts`; gallery.md has the ways out). Within
  the flight the deck parks it as data (state, run, samples), the clock reset for the site and put back on Resume, which waits
  for a touch. It is also written to the browser's storage (`app/runs.ts`, one run a flight, a second flight's not putting out
  the first) as the deck is left, every five seconds while it is flown (in an idle moment), and as the page is hidden or
  goes: a reload, a closed tab, another flight or the front page loses at most a moment of it. What is written is not the
  run but what was done to it (`deck/tape.ts`): each call into the deck that can change the flight (a command, a key of the
  kind's, a cabin's or a part's order, a mechanism, the throttle's slider, a hand going to the controls, the keys and stick
  held as they change), with the clock's instant, the simulator's tick count and the page's time for the deck's own guards;
  and, where the kind's flight depends on the frames themselves (`Deck.framed`: the orbital deck's attitude turned by hand,
  integrated frame by frame), each frame's instant while it does. A few kilobytes, where the run's samples are megabytes.
  Taken up (Fly, on any later visit) the deck flies it again from the pad through its own code on a clock of its own, with
  nothing told to the page (`clock`, `host`, `watchers` and `now` are the replay's), in slices so the page keeps drawing,
  and checks each entry's tick count and, at the end, the state (`print`, `tape.ts` `pack`, every double as it was): one
  that does not come out the same is not restored at all but said to be unresumable and let go, as is one stamped
  (`stampOf`: the version of what is written, a hash of the simulator's and decks' code made by the build, and a hash of the
  flight's plan, site, day, sheds and mechanisms) by another. Nothing in it is per flight: a kind supplies `byHand`,
  `runOver`, `restore`, `fresh` (which calls `started`), `ticks`, `print`, `switches` and, if its run depends on frames,
  `framed`; its commands go through `command`, `obey`, `worked`, `extraKey` and `setLever`, which the deck writes down.
  tests/resume.test.mjs flies Freedom 7 and Vostok 1 by hand, writes them at several instants (powered, coasting, after a
  staging, the retrorockets or the braking burn, the entry), flies them again from what was written and on beside the run
  never left, to the last bit, on the same machine; tools/deck-test.mjs does it through the decks in a browser. A run that
  has ended is not kept (its result is read as before); `end` drops it, `shelve` (the page letting the flight go) keeps it.
- **The flight can be flown by hand.** Launch (the site's way on a wide page, gallery.ts `nextStep`; on a narrow one the
  button by the clock, which a wide page folds into it), or L, takes the flight
  deck (`src/deck/cockpit.ts`): the vehicle on its pad, the clock stopped at liftoff, the view the chase
  camera's, the page out of the way. Space lights the engine and after that sets off the next
  event; the clock runs the flight (stopped, so is the flight; faster, so is the flight, up to
  five seconds of it a frame), and each time it moves the cockpit steps the vehicle up to it.
  With guidance on (G) the autopilot flies the programme and W S A D lean it, three degrees a
  second (the vanes at full throw turn the stack end over end in four seconds); with it off, and
  on the spacecraft alone, the keys are the controls themselves; Q E roll. The sequencer (B)
  sets events off at the record's times. The scene shows it through the same `Ascent`, given the
  live run (`FlightShow.flyRun`, sim/run.ts `Run`), at the clock's instant (the last tick carried on by its own motion for the
  part of a tick the clock is past it, as what it has shed is flown to that instant): placed by each sample's own attitude, the spacecraft
  turning about its centre of mass (on the record's run too: the model's origin is `flies.datum` up
  the stack and the centre of mass `capsule.centre`, and `tests/ascent.test.mjs` holds the model's
  own landmark to the simulator's), what it sheds leaving when it is let go
  (`Flight.flies.drops[].on`), the plume out when the engine really stops (an engine never lit, in
  an abort off the pad, never shows one: `Run.cutoff` is then -Infinity), and after the landing
  it stays where it came down beside a card of the flight against the reports' figures; the clock
  runs on twelve seconds at life's pace, for the parachute to lie down, and stops. Every tick goes
  through `Cockpit.tick`, which notes it: none is flown unseen. The simulator starts the stack's
  base on the site's origin and the model stands on the launcher's support above it: that height
  is eased out of where the model is drawn over the first five seconds (`Ascent.stood`), so what
  comes down meets the surface itself. `FlightShow.flyRun` stands the model whole on its pad before
  anything is hung on it again. Put the
  clock back and it shows what was flown; the record's own run is untouched and comes back on
  leaving. An abort is X twice within two seconds (the first press arms it and says so). Under the
  gauges a strip made from the flight's data shows the engine's kind and state ("fixed thrust: no
  throttle" in the real engine; the lever is the deck's own, above: `sim/lever.ts`, which `tests/lever.test.mjs` drives against a fixture with a range of its own and against Freedom 7's A-7 on the game's), each tank and each jet
  supply in per cent and kilograms (amber under a fifth, "Empty" when it is), which jets are
  firing and every motor burning; a prompt line gives the cues (0.05 g, the next parachute's
  height) and, sequencer off, what is due in amber. On a touch screen a stick (pitch, yaw: as far
  as it is pushed) and two roll buttons stand above the instruments. The parachutes are drawn
  (`flies.chutes`, `viewer/chute.ts`, by way of `Ascent.chute` and `Run.out`), a drop can leave
  `under` one (`drops[].on` and `under` the plan's parachutes), and the jets are seen (`viewer/jets.ts`, `Ascent.jets`,
  live runs only). The Flown panel draws the run in amber over the record's as it grows
  (`Flown.fly`). The cockpit reads only the flight's data: a new flight with a `Craft.rigid` and
  `flies` can be flown without being told how.
- **A spacecraft's own engines are lit by hand** (sim/craftlive.ts `craftVehicle`; #148). Alone in orbit with the hands
  free, Space lights the engine of the record's next manoeuvre (or, after them, the coast's braking engine), and the burn
  is flown a tick at a time (vehicle.ts `TICK`) up to the clock, no more than `MOST` a frame, as the ascent is
  (deck/phases/burn.ts `light`, `burnOn`): the coast's forces (the plan's gravity, `fieldFor`, about the Moon within its
  sphere; the coast's drag on the joined ship, orbital.ts `shipPush`), and the engine's thrust along the long axis as the
  hand holds it then (the coast's `turnTo`: the keys turn it while it burns), against it for one that pushes toward the
  tail. The engine is the plan's (`craftEngines`: every engine of the first craft that is not a stage), at its rated
  vacuum thrust times the lever's share; where it draws on a tank of the plan's and has a specific impulse, what it draws
  is its thrust over g0 Isp, taken from that tank and from the ship (orbital.ts `craftAt` gives both as the plan has them
  at the lighting), so the impulse it gives is the rocket equation's on what it drew, and it stops on the instant the tank
  is empty, within the tick. One with no tank in the plan (a Gemini's OAMS, a Vostok's TDU) draws nothing, as the coast's
  manoeuvres are flown. It starts as often as `EngineDef.starts` says, then is not lit and the deck says why. The braking
  engine is flown with its integrator (`EngineDef.deltaV`): cut when it has sensed that impulse, as `byHand` has it; a
  manoeuvre has none (the hand cuts it). A solid, lit, cannot be cut and burns its `burn`, pushing the record's impulse
  (`EngineDef.flown`) evenly over it, as the coast flies it. Stopped, the burn is written into the plan as what happened
  (`madeBy`, `byHand`'s `made`) and the rest of the flight is flown again from the state it stopped in (orbitdeck.ts
  `burnt`: `whole` flies on from there, `samplesOf` keeps the samples flown live before it), so the plan's account of
  starts and propellant (orbital.ts `coastEngineState`, `movesOf`) is the burn's own: it draws, by the rocket equation from
  the mass as it lit, what the burn drew. While it burns the path is "if cut now", the coast from there with nothing lit.
  A kept run flies it again from what the hands did (tape.ts): its ticks are the deck's (`craftTicks`), and the frames
  are written while the hand turns it. With B on the record's burns are lit at their instants as before (the plan's own
  events, flown whole by the coast); B in the coast keeps what it did. With G on as a burn is lit (with the hands free G
  is the computer's one switch, for the burns and, on a flight whose entry is steered, for the entry too: orbitdeck.ts
  `guidesBurns`, `toggle`, phases/entry.ts `switchEntry`), the computer flies it (phases/burn.ts `steerOf`,
  `tickBurn`; sim/craftlive.ts `guide`, sim/steering.ts `Steering`, R-577 §5.3.3): what the record's manoeuvre was for
  is solved on the state as it lights (sim/pursuit.ts `solveBurn`, on the craft's own forces) where it needs no target,
  else External ΔV of the record's impulse along the line the record's attitude gives there (the braking burn: its
  integrator's impulse along the coast's aim); each tick its thrust line is where the axis is pointed (through the
  autopilot on a rigid body, at once on a craft turned by hand), what the burn gave is fed back as the accelerometers'
  sensing, and the engine stops at its `cutAt` within the tick (`CraftControls.stop`, 'guidance'). Before the burn,
  G on turns the craft to the next burn's line (`burnAim`), as the computer turned it to its burn attitude before ignition,
  and on a craft its jets turn Space lights the burn only within 5 degrees of it (`ALIGNED`, the game's; until then the
  deck says how far it has to go).
  G thrown off during a burn gives it to the hands; thrown on, it takes the next burn lit. The axis each tick is the
  attitude's: the rigid body's, stepped with the burn's own ticks, where the jets are hardware ("The attitude in orbit is
  a rigid body on its jets", below); the hand's, as before, where not. Not modelled: ullage (the engine is taken to start),
  the engine's start and shutdown transients, its gimbal (the jets hold the attitude through a burn, where the service
  propulsion engine's thrust vector control held pitch and yaw), and any limit on a burn's length.
- **The attitude in orbit is a rigid body on its jets** (sim/attitude.ts; #148's second half). Where the plan gives the
  hand's thruster set as hardware (`ThrusterSet.chambers` with its `supplies` and `inertia`: Apollo 7's service module
  RCS, apollo/vehicles/sm-rcs.ts; every Gemini's orbit attitude and manoeuvre system, gemini/vehicles/oams-attitude.ts),
  the spacecraft alone with its hands free is a rigid body (orientation and body rates; Euler's equations on the record's
  principal moments at its mass, `inertiaAt` between the record's rows) turned by each chamber's own torque (where it
  stands crossed with the way it pushes, so a chamber's cross-coupling is the hardware's: the CSM's quads stand 7.25
  degrees off the axes and its pitch pair yaws it by that angle's tangent), each burning its thrust over g0 Isp from its
  supply until it is empty. Hold (on at every entry) is the craft's own autopilot, axis by axis: it keeps the attitude it
  holds within `deadband` and damps the rate to within `rateband` of what it wants, the rate it wants being the keys'
  (`rate` at full throw: the held attitude turned at that rate, so it is held where the keys let go) less, outside the
  deadband, sqrt(α e) to bring it back without passing (α the axis's own acceleration on its chambers, no more than the
  hand's rate); a chamber fires for as long as it takes to close the rate and never less than `minimum`, so it limit-cycles
  in the deadband in pulses. Hold off, the keys open the hand's chambers direct and nothing damps: a tumble begun goes on,
  its angular momentum kept (tests/attitude.test.mjs). The figures: the CSM's 16 chambers at R-547's quad places, 100 lbf
  (the News Reference, assumed), 280 s (estimated), the SCS's 15 ms one-shot, its 0.2 degree deadband at the low rate
  (Apollo 7's Table 5.16-V) and 0.2 deg/s rate deadband, Table A.5-I's moments, the 1,341.7 lb the quads were loaded with;
  a Gemini's eight attitude chambers as SEDR 300's Figure 8-72 numbers them (their places on the rim read off the figure,
  estimated), 23 lb at 258 s (SP-121), the 18 ms minimum pulse, the 0.2 deg/s rate damping and the horizon scan mode's 5
  degree deadband; its load and moments estimated (none read). The deck: the systems' Attitude jets bar and the navball's
  RCS figure are the supplies left (`OrbitDeck.rcsAt`); the run's samples are drawn from the states kept in the hand's
  log (one each half degree turned, `logged`), between them as they lie. Time: steps of the TICK while anything fires or
  is asked, free steps (at most a fiftieth of a radian, short of where the deadband could next be met) while quiet, each
  chosen from the state alone, so a kept run flies again the same without its frames being written
  (tests/resume.test.mjs); the clock (and its time-lapse) is held to 6,400 of its steps a second (`paceFor`: 64 times while
  the jets work, some thousands of times as a slow drift's free steps lengthen, no limit while it is still), and a warp
  to the next is not offered while the jets work. Where the plan gives no chambers (the Vostoks, Voskhods and Soyuzes, the Mercury-Atlas
  capsules), the keys turn the attitude at the hand controller's rate, as before: no jets, no gas, no tumble. Not modelled:
  the products of inertia (the principal axes are the body's), a chamber's own place in its quad and its start and
  shutdown, what the jets push the craft along (translation) and what their propellant takes off its mass, anything else
  that turns it (gravity gradient, the air, slosh), and the propellant the record's own flight drew before the hands took
  the attitude (the supply is as loaded).
  tests/stagedlive.test.mjs holds an SPS burn by hand to the rocket equation on what it drew, against its motion and the
  plan's account; the lever, the starts and a tank run dry; a Gemini's thrusters each way and its retrorockets; a Vostok's
  TDU to its integrator and a Soyuz's SKD on its tank. tests/resume.test.mjs flies an SPS burn by hand, throttled, cut and
  lit again, written and flown again to the bit.
- **The lunar module, and its legs on the ground** (Architecture 5; missions/usa/apollo/vehicles/lm-plan.ts, lm-record.ts,
  lm-rcs.ts; sim/surface.ts). The lunar module is a plan of its own (`lmPlan(record)`, from a flight's `LmRecord`: Apollo
  11's is apollo-11/lm.ts), the craft alone from its separation from the command and service module (the undocking is
  the several-craft run's, Architecture 3): the descent stage with the descent engine (DPS) and its legs, the ascent stage
  with the ascent engine (APS) and the sixteen attitude thrusters, held by the staging joint. Its axes are its own (R-567:
  +X up the thrust axis, +Y right, +Z forward out of the hatch), its datum LM coordinates' origin. Gravity is the Moon's
  whole field with the Earth's and the Sun's on both sides (`central: 'moon'`, `RSPHERE`). The DPS: 10,500 lbf rated
  (R-567's FMAX; TN D-7143), throttled 10 to 65 per cent with its full throttle position at 92.5 (`EngineDef.throttle.detent`:
  past the range's top the lever is at it, sim/lever.ts `onLever`, as the handbook has automatic commands above 65 per cent
  give full throttle), drawing at R-567's specific impulse for its setting (`isp.throttled`, 289.7 s at 11 per cent to 303
  at full throttle). The APS: 15,568.8 N at 309 s, one thrust (the lever's game range, as every fixed-thrust engine's). The
  RCS (lm-rcs.ts): each thruster at R-567's RCPOS, 444.82 N at 281.7 s (derived from R-567's mass flow), the 13 ms minimum
  pulse, the 0.3° narrow deadband, 5°/s at full throw; the eight firing up or down listed for pitch and for the turn about Z,
  the eight firing level for the turn about X (the type's roll is the lunar module's yaw); systems A and B as the handbook
  names them. Flown live by sim/craftlive.ts (named by `engines: ['dps', 'aps']`: both are stages to `stagesOf`), whose
  craft carries the one machine's state (`CraftState.parts`, sim/craft.ts): a hand's `separate` lets the joint go (what it
  holds leaves with what is left in its tanks, its engines stop); an engine lit over a joint that still holds (`JointDef.hot`,
  the APS over the descent stage, "fire in the hole") pushes only what escapes the joint (staging.ts `hotStage`, 0.8 open
  at 10° below the level: 13.9 per cent, estimated) and what is below stands it `endures` seconds at full thrust, past which
  the craft breaks up (`CraftState.broke`); Abort Stage is the joint's one command (`hot.sequence`, `CraftControls.stage`):
  the stages part 0.447 s after it and the APS comes up 0.687 s after it (R-567 §6.4.8), so it fires into nothing. A craft
  with no orbit about the Earth in its plan (no `record.orbit`) flies in no air. Near the ground the lunar module is a
  lander (sim/surface.ts): a rigid body in the Moon's fixed frame (the mean-Earth/polar-axis frame its maps are in; Coriolis
  and centrifugal in the motion of its centre of mass) under gravity, the DPS along +X, its jets' torque (`stepWithJets`:
  sim/attitude.ts `jetsFor`, the autopilot or the hand) and its four legs on a `Ground` (a landing site's `LandingGround`
  through `bodyGround`). Each leg is a footpad on a primary strut that crushes in stages (TN D-6850 fig. 7: 4,500 lbf to
  about 10 in, then 9,500 lbf to 32 in): the ground pushes the pad along its normal through the leg's spring and damper
  (estimated) in series with the honeycomb, which gives as soon as their push reaches its load along the strut and keeps
  the stroke; sideways the pad is held where it touched until that asks more than friction (0.4, TN D-6850) times its load,
  then slides. The work crushed, damped and held in the springs is kept, and accounts for the energy a touchdown brought to
  2 per cent (tests/lunarlanding.test.mjs: at 9.9 ft/s each strut strokes 12.5 in, as the loads give). The probes (5.6 ft,
  on the flight's legs: not the forward one from LM-5 on) light the contact lamp as a tip reaches the ground (`lamp`, at the
  instant within the step). Tip-over is the rigid body on its pads (`toppled` past 60°); at rest (`STILL` for `RESTS`) it has
  `landed`, and is held where it stands on the Moon, turning with it (`moonFixed`'s `toFlight`: the state an ascent
  starts from) until a push over its weight lifts it. What it touched with (`Touch`) is held to the gear's limits by
  sim/verdict.ts `landingVerdict`: TN D-6850's envelope (10 ft/s down; 4 ft/s across up to 7 down, to none at 10), its 12°
  slope, and the 3σ attitude and rates its stability was shown for (5.69°, 6°/s). The hooks for what follows: the lever and
  `stage` for the deck's descent and surface phases (B1b), `lamp` and `landed` for opening the lunar setting
  (session.ts `surface(site)`) once a flight carries the lunar module, and the lander's state for P63/P64/P66 (A6a).
  Not modelled: the leg's push other than along the ground's normal (the secondary struts' share, the pad's penetration of
  the soil), the footpad as more than a point, the DPS gimbal's trim (thrust through the centre of mass), thrust
  amplification near the ground, the +X thrusters' plumes on the descent stage (R-567 §6.4.5.3), the APS/RCS interconnect,
  the Moon's own turn in Euler's equations, and the jets' plumes on the ground.
- **An orbital flight is as flown until it is taken over.** As flown (the default, "As flown: automatic"), the run is the
  record's (`flyWhole`), shown through `Ascent` as a run that carries its own attitude (`recordSamples`, sim/run.ts
  `orbitalRecord`, from the plan); what it drops is flown from the plan's `Craft.sheds`, each released from the outgoing trajectory at the joint's instant. The departing body's velocity is the retained body's less their relative separation speed (`orbitalRelease`), from the joint or the shed body's own push. After a burn by hand the attitude drawn is the hand's: as it was left until the modules part, then turning to lie along the motion through the air. Its pilot had no controls going up, and the deck says
  so where the override is offered (a hand on the keys in the ascent says it in a note). Once the spacecraft is alone the
  code on the lock (its digits) frees the hand controls, as the envelope did: W S A D Q E turn the spacecraft at
  `manual.rate`, the timer's burn is given up, Space lights the braking engine along the long axis and it is flown live
  until it stops (cut by the lever or Cut, by its integrator, dry, or a solid spent: "A spacecraft's own engines are lit
  by hand", below), and the rest is flown again from where it stopped. A spacecraft whose hand controls had no lock (`PlanRecord.manual` without a `code`: Mercury's
  fly-by-wire and manual proportional) is the hand's as soon as a key turns it once alone, its coast's burn then Space and
  called by its plan label (`Retrorockets`); a descent event's `asked` is what the deck calls it. Each is an edit of the plan (staged.ts `byHand`, `givenUp`, `partingAt`): the coast's
  events set off at other instants (their `time` triggers; `at`, the record's instant, kept), the burn's impulse and its
  aim, and nothing else. G, B or Space in the ascent (or either switch thrown on the pad) takes the flight over:
  from that instant it is the user's ("Not the record's"), the live staged vehicle (below) is caught up to the record at
  that instant (flown from the pad with its attitude placed as the law's: the two agree to a hundredth of a metre a
  second) and flown on by the switches and the hands, Space sets off the record's steps in turn whenever it is pressed
  (each stage lit, cut, let go; the fairing; the spacecraft parted), and once parted the spacecraft coasts from where that
  ascent left it (`flyOrbit` from `parted`), short of an orbit or not, as the record's own run does from its own. Its hand controls are the user's without the lock. The turning in orbit is a rigid body's on its jets where the
  plan gives them as hardware, and a hand's on the attitude where not ("The attitude in orbit is a rigid body on its jets"). The deck predicts the path from every instant of the flight by the one
  propagator (below, "The flight deck has a navball and a predicted path"; orbitdeck.ts `predict`, given to path.ts as the
  source's `predict`): on the launch vehicle, under guidance or by hand, where it goes if the engines stopped now ("if cut now" beside
  the figures: fliers.ts `guided`, `stopped`: every engine cut at the instant on show and none lit again, what it still
  carries on the drag of the shape it has, and what the vehicle then does by itself, as the live one does: what has been
  let go but is still pressed on parts at once, and while the sequencer is on each of its steps that lights nothing lets
  its stage or drop go at the instant its triggers give (`firings`, from what has fired: a cut its guidance was to make on the orbit is made by the stop, and what follows a cut follows from it); from the parting, pushed
  along the axis the stack has, which nothing turns once no engine burns, the spacecraft as the deck then flies it, the
  timer's burn given up for the hands, down or once round; tests/cutnow.test.mjs holds it to the live vehicle cut by
  hand at generated instants, the sequencer and guidance on and off), or, under guidance with the last cutoff to come, where guidance would take it, chosen by the same control
  as a ballistic flight's (To cutoff / Cut now, K: path.ts asks the deck's `guidable`): fliers.ts `guided`, the stated law's
  axis leaned by the trim, the record's steps at their times while the sequencer is on (Block E cut where its integrator's
  sum reaches its setting, found ahead in one sweep, `apparentBy` giving the record's run the sum the live vehicle keeps),
  each stage dry when its load is gone, drawn dashed to the last cutoff, and from the parting the spacecraft as planned,
  round the orbit or down (tests/staged.test.mjs holds where it parts to the batch run); alone, its coast as planned (`spacecraft`: flyOrbit's forces), once round with Ap and Pe,
  or down with the burn, its end, the modules' parting and the entry marked (begun within the burn, the burn goes on
  along the line it lit on, from the run's own state then: `lit`), and from the ejection height on down the descent
  (`descend`: fliers.ts `descending`, the descent module the run on show follows, with what the hands gave) to where it
  lands, its parachutes marked; begun part-way down, each body is as the run had it (flyDown's `states`). Without
  `descend` the spacecraft stops at the ejection height, as flyOrbit does (the cabin's `burnNow` asks for that). The Flown panel holds every check the orbital record sets (staged.ts `held`) against the record's run;
  the deck's card holds the coast's and the descent's against the flight on show, and on the user's own flight the
  ascent's too (`StagedTally`). Sound and shake take the first stages lit at liftoff as one engine (`liftoffEngine`); the
  braking engine is heard when the run on show burns it (its `fires`), as one burn of its length. Every engine burns
  from its own nozzles (`flies.fires`: each strap-on's RD-107 and the core's RD-108 as well as Block E and the braking
  engine), between its stage's instants on the run on show and at its stage's throttle (`Ascent.fireLevels`, the
  arithmetic in viewer/fires.ts, tests/fires.test.mjs): the strap-ons at their intermediate stage before they part and
  gone with them, the core on its steering chambers alone through its final stage; a cabin control's `does` of `code:` and a numeral is a key of the deck's lock, and the
  deck hands the cabin, with each sample, the instants of the record's events on the run on show (`DeckNews`; sim/run.ts
  `orbitalEvents`, moved by a burn by hand), the hands' push and whether they have the attitude, so its lamps light on those
  events, its gauges with a `history` follow the record's readings, the manual orientation's switch stands as the hands are
  and the hand controller moves with the keys. What the record's
  run shows from separation is the coast flown on from the state its own ascent left the spacecraft in ("One state", above):
  the tests hold the ascent and the coast to the record, and what each misses it by is in src/sim/misses.ts.
  The descent is drawn from the run's own `descent` (staged.ts `descentOf`: flyDown's tracks in the scene's frame, when
  each parachute came out and went): a drop that `rides` the descent's bodies is carried along each body's track in turn
  and turned to hang against its motion through the air; a body's parachute (`ChuteDef.body`) is drawn by chute.ts from
  flyDown's instants and streams against the air of what carries it; a parachute that `replaces` a body's drag can leave
  what was left behind as a body of its own (`leaves`: the seat), and one `instead` of another lets that one go; a figure
  of the flight's `hangs` from its harness under its body's canopy in the pose the figure carries; the run's own body
  turns to hang from where its parachute is made fast (`Ascent.hangsFrom`). How each hangs is drawn; the tracks are
  points. The globe is drawn at the sea's height, not the ground's, so each body's last kilometre is drawn lowered evenly
  by the descent's `ground` until it rests on the drawn surface (staged.ts `settled`); the figures, and the card's height
  of the landing place, are the flight's own.
- **The Flown panel** (`src/deck/flown.ts`) flies the flight once, after the page has opened, and draws
  height, range, space-fixed speed and load against time with the reports' figures as dashed
  lines, the clock's instant as a cursor (dragging a trace moves the clock), and the checks as a
  table, amber where out of tolerance. It reads the clock; it keeps no time of its own.
- **A right click on the vehicle in flight is the part's own menu** (main.ts `stage.onSpot`): what that part can be told
  to do now, from the flight's data (`Part.commands`, types.ts `Command`: a step `Cockpit.ask` sets off, offered only
  while `Cockpit.can` says the simulator would hear it), and a look at the spot, which is kept in the vehicle's own frame
  and goes with it (`Stage.lookAtCraft`: the chase view aimed there; 0 centres the vehicle again). Off the vehicle
  nothing is offered but, on a stage that has left, to follow it down (camera.md): nobody gets out and walks, and the
  view is not sent to a place the vehicle has left. On a flight into orbit a part's commands are the launch vehicle's
  steps (`step:<ignite|cut|separate>:<stage>`, `step:drop:<id>`: orbitdeck.ts `can` while the step is still to come or
  undone, `ask` taking the flight over as Space does, the live vehicle doing what it does with it at that instant) and the
  braking engine (`retro`, once the hands are free); each label says what the pilot could not do. The Flown panel sets a
  flight flown by hand beside the record's run, check by check ("You": `Run.held`). A mechanism the pilot
  can work (the periscope) is a `Command` on its part too: `work:<its id>`, offered as putting it out or drawing it in
  by where it is headed (below).
  The same menu, and **Y** anywhere, takes the vehicle's skin off and puts it back: the cutaway (`ModelDef.cutaway`,
  `Stage.setCutaway`), which on a pad or in the gallery cuts a quarter of every shell away and on the vehicle in flight
  takes the shells off whole (their materials not drawn; the cut's planes stand in the place and a vehicle that has
  left is not between them), from outside or from the seat. Choosing an `inside` part opens it as it always has.
- **The cabin is the flight deck too** (`ModelDef.cabin`, types.ts: `CabinDef`; `viewer/cabin.ts`; `viewer/gauges.ts`
  for the arithmetic, tested). The model's own needles, counter wheels and lamps read the run on show at the clock's
  instant: the flight being flown (the cockpit hands every sample over, `cockpit.listen`) or the record's
  (`flownOnce`). A needle's scale is written into its node's extras by the script that drew its face, so the face and
  the reading cannot disagree; the flight's data says only which quantity it shows. Attitude is read off the model
  as the scene has it, by a convention stated in gauges.ts. What is not simulated has no `reads`, stands where its
  face was drawn, and says "not simulated" when pointed at (the test insists). A control with `does` calls
  `Cockpit.ask`: a pull ring sets off its own event, whatever is next in order; 'abort' is the key's, asked twice.
  From the couch the deck's strip is put away (`#ui.panel-only`), P brings it back, and that is remembered
  (`deckAboard`). The periscope's screen shows what its objective sees: a cube map drawn from where the objective
  is, laid along its axis, a face or two a frame and only while someone is aboard, shown through a fisheye of the
  documented field, with Mercury's reticle on it unless `reticle: false` (a screen whose rulings are the model's); a
  `ring` of ports round it shows a band of angles off the axis on the same cube, the nearer the axis the nearer the
  middle, so the horizon stands evenly in it only with the axis on the Earth's centre (the Vzor). The deck's predicted
  path is not seen through it, and after the vehicle turns with the clock stopped frames are asked for until every face
  is drawn again. A `globe` (the Globus) turns its node so the point under the spacecraft is under its cross and the
  way it goes over the ground runs up the board (gauges.ts `globeTurn`), painted from the globe's land map
  (`CabinHost.earth`). A lamp can show an orbital record's event (`event:<id>`, out at `until`'s); a gauge can follow
  a `history` of readings, each at an instant from liftoff or after an event. Indoors (`CabinDef.within`) the sky's light and reflection are cut to a tenth by an occlusion
  map of one shade, the model's lights fall off with distance, not its square, and are held against the exposure;
  the Sun through a window is the scene's own. Each window (`CabinDef.windows`) and the periscope's screen is besides a small light whose colour is what is outside it, looked at through an 8 px picture every few frames while someone is aboard (`Cabin.see`); the lights are there from the load, dark, because a light added later rebuilds every shader. Every thrown control is one mechanism (`CabinDef.controls`: a node whose extras carry `throw`, a turn for each position; `Cabin.throwSwitch`): a click on it from the seat, or its button under the lookouts if it switches something, throws it to its next position and it stays there (none has a key: none is free on the flight deck); what it switches names it as its `control` and is told; one with `does` asks the deck; one that `holds` stands as the deck's state has it while flown. The cabin's own lamps have such a switch (`CabinDef.lighting`: what each position lights, each lamp in its colour and at its share of its strength, `CabinLamp`, and each lamp's tube): the lamps it names come on or go out in a few hundredths of a second, in their colours (Gemini's red, Vostok's dim duty light), their tubes glow so, and every surface the build shaded goes over toward its lamps-out figure by the share of the lamps' strength that is lit, its fill (the sky's tenth, what metal mirrors) taking the lamps' colour as far (rendering.md, "An inside to sit in"), so with them out the cabin is lit by its windows, its periscope's screen and its telelights. A globe with `modes` has its mode on such a switch: in `landing` it turns to where a braking burn fired now would bring the ship down (`burnNow`: the record's burn moved to now and flown down by the one propagator, sim/predict.ts `propagate` on sim/fliers.ts `spacecraft`; worked out every 30 s of the flight, in slices of 1.5 ms a frame, and carried round with the ship between), and its mode's `lamp` is lit. It opens as the model was built (as flown) and is not remembered: nothing else in a cabin is. What is inside and not shell is drawn only when it can be seen (on board, cut open, or within 30 m) and casts a shadow only on board or cut open (`Cabin.seen`): from the chase view it was half the vehicle's triangles behind a closed hull. Nothing in cabin.ts or gauges.ts names a spacecraft.
- **A mechanism runs to its programme, and a hand can take it** (`ModelDef.mechanisms`, types.ts: `MechanismDef`;
  `sim/mechanism.ts`, pure and tested). A periscope and its door: one motion with one figure, its travel. Its motion
  is the model's own: each node that moves carries it in its extras, written by the script that built the linkage
  (types.ts: `Move`, `run`), and the flight's `clocked` moves say only when it is played, out or back; so wherever
  there is a clock it follows its programme at the record's instants. In a flight flown by hand `Cockpit.work` (its
  control in the cabin, `CabinDef.controls[].works`; its switch among the deck's keys; a `Command` on its part, `work:<id>`,
  in the part's right-click menu; no key, every letter being taken) sends it the other way from
  where it is headed, and `Cockpit.travel` says how far out it is at any instant of that flight: the programme's
  events while the sequencer is on, the hands' commands, and the sequencer's being switched back on (it then goes to
  where the programme has it), each heard in order, a motor running between them. The stage holds the mechanism's
  nodes at that travel (`Stage.setMechanism`: the clocked moves played at the instant that shows it) and gives them
  back to the clock when the deck is left; the cabin's periscope shows the outside only as far as its objective is out
  (`CabinDef.periscope.mechanism`). Nothing of it reaches the physics: no drag or heating figure for a periscope left
  out has been read.
- **The flight deck has a navball and a predicted path.** The path is off until it is asked for (J, or its switch) and is then as it was
  left (`prefs` `pathOn`): a new visitor sees the vehicle and the sky first. M (its switch
  beside the path's, and among the deck's keys) is the map: the camera pulled out to the whole path and the Earth it goes
  round, the deck still at hand under it (camera.md, "The map is M's"; what is drawn there, rendering.md, "On the map"). Both read what the cockpit shows
  (`Cockpit.listen`: every sample put on the instruments, with the live state, or null when the
  clock has been put back) and nothing else of it. The navball (`src/deck/navball.ts`, I tucks it; it is the deck's left-hand panel, the path's figures beside it) is
  the sphere of directions fixed to north, east and down at the place under the vehicle, seen
  from inside along the nose (body +X forward, +Z up, -Y right: sim/vehicle.ts), so the launch
  azimuth is at the bottom of the ball on the pad and W takes the nose toward it. O changes its
  frame, and the path's with it: Surface (velocity through the air that turns with the Earth) or
  Orbit (space-fixed, with radial and normal). `ballOf(r, v, attitude, t, target)` is all of its
  mathematics and is tested; the canvas is redrawn only when the attitude has moved a twentieth
  of a degree, and not at all while tucked. The path (`src/sim/predict.ts`, drawn by
  `viewer/path.ts`, J; M is the map) is where the centre of mass goes from the instant on show if the pilot
  does nothing more. **One propagator for every vehicle** (`propagate`): it is given the vehicle as a `Flier`
  (`sim/fliers.ts`: what pushes it at a state, with its own simulator's force functions; the next instant it has
  scheduled; the height it next acts at coming down; what it does at each, as data: events to mark, a new velocity, an
  end), adds gravity with J2, and steps them all alike: Dormand and Prince's 5(4) pair, each step's error held to a
  millimetre and a hundredth of a millimetre a second, no step turning the motion by more than a degree (so the cubic
  between two steps, which is what is drawn, keeps to the integrator's path within a centimetre), every step ending on
  the flier's next instant (nothing a flier is changes within a step), each step a rung of a ladder of quarter octaves
  so that two starts a hair apart take the same steps, each height and the ground found by flying the step again to the
  last bit of the instant it crosses them. It starts from the point the vehicle's own simulator flies, which is where
  the live state is: on the launch vehicle the stack's datum, not the spacecraft's centre up its axis where it is drawn
  (path.ts `PathSample.flies`, orbitdeck.ts `show`; started 90 m up a Saturn V, a stack cut in orbit came down 9 km
  from where its path said, issue #186). A prediction moves with its start as the physics does and no more: nothing it
  counts changes, and a figure moves by under a part in 1e9 or smoothly (tests/perturbed.test.mjs, each captured
  prediction from a start six micrometres out either way and in a frame turned a nanoradian; issue #30). The air's two marks are its own and every vehicle's: the first 0.05 g felt
  coming down once nothing burns and no burn is to come (placed between the steps either side of it), and the greatest
  load from there before a parachute (at the vertex through the steps round the most). The
  vehicles: `ballistic` (a ballistic plan's: Freedom 7), `spacecraft` (an orbital spacecraft alone: flyOrbit's
  `shipPush` and `aimOf`), `stack` (a staged launch vehicle with its engines stopped, nothing more done: its forces, which tests/forces.test.mjs holds to the ascent's; the deck flies `guided`'s `stopped` on the same forces, with the sequencer's own steps). The differences between them are
  the vehicles': drag curves and areas, what is scheduled, the retrorockets' line (against the motion over the ground)
  against the braking engine's (fixed as it lights), parachutes. Each is a point mass with the attitude its forces need
  prescribed: the Redstone's rigid body (vehicle.ts: its moments, its autopilot's lag behind its programme, under a
  degree) is not stepped, nor the staged vehicle's turning. Freedom 7's prediction: the one gravity (world/orbit.ts) and fly.ts's drag curves (`dragArea`, `chuteArea`, `thrustIn`), and what the sequencer
  will do by itself (`Sequence`, from the live state and the plan, path.ts `sequence`: one rule, the plan's events in its order, each the sequencer sets off on the clock read by what it does, unless what it acts on has left the machine already: separation and its push along the joint's axis, as every simulator parts two bodies (`Sequence.axis`: the programme's under guidance, the axis it has otherwise), the retrorockets as fly.ts fires them,
  the pack, the parachutes at their heights; with the sequencer off, nothing, not even the parachutes, as the live
  simulator has it), until it meets the sea, has gone round (then it is an orbit, with its osculating elements) or
  its horizons say (predict.ts `Horizons`: six hours, once round and 60,000 steps unless a plan says otherwise). **How far
  ahead it looks follows from the orbit it is on, never from a flight or a phase of one** (`lookAhead`): six hours is the
  least; an orbit that takes longer to go round is followed once round and a twentieth more (`ROUND`, estimated: the Earth's
  bulge and the Moon change the time a little), read from the osculating ellipse about the Earth at the start and again
  wherever a burn ends; one that does not close, or whose far end is beyond what the Earth holds (`EARTH_HOLDS`: its sphere
  of influence against the Sun by Laplace's rule, 924,600 km, derived), for as long as anything is followed (`FARTHEST`:
  once round the largest orbit that sphere holds, 36.2 days, derived). A time a caller gives is the time looked ahead,
  whatever the path. So a parking orbit is looked six hours along, a transfer to the stationary height its ten and a half,
  and a coast to the Moon the days it takes to go there and come back, by one rule. It ends besides where it leaves the
  Earth's sphere (`outcome` 'escape') and where it meets another body. **What it passes**: each term of gravity that is
  another body's pull says what body it is (core/gravity.ts `GravityTerm.body`, a `Passed`: its GM, its radius, where it
  is); the propagator finds the nearest the path comes to each within that body's own sphere of influence (`sphereOf`:
  Laplace's rule again, 66,000 km of the Moon), where the distance stops closing, to the last bit of the instant on the
  step's cubic (`Prediction.passes`: the height over its sphere, the speed past it), takes no step more than a quarter of
  the way to a body's centre (`NEAR`), and where the path meets the surface ends it there (`outcome` 'strike', the step
  flown again to the instant it meets it). The Moon is a point mass pulling on a path about the Earth, but for a plan whose
  gravity has a sphere (issue A1): its whole field is given the predictor as one term (core/gravity.ts `termsOf`), the
  Moon's own about its centre within the sphere, and that term names the Moon too, so the passing is found under it (no
  flight's plan gives a sphere yet; tests/cislunar.test.mjs flies Apollo 10's under one and finds the same passing to the
  kilometre). The path near the Moon is still drawn about the Earth (measured: Apollo 10's record predicted on from after its injection
  passes 2,240 km over the Moon at 79.1 h, 3.2 h after the record's lunar orbit insertion, and comes back to the Earth at
  171.8 h: tests/cislunar.test.mjs; some 750 steps and 70 ms, spread over frames). The path's own points are laid out
  for its length (`sampled`: a path too long to fit at sixteen seconds a piece begins with longer pieces where it is
  straight, and keeps its bend). The deck's own figures of the orbit, Apogee and Period, are the state's ellipse about the
  Earth, which is not what a state bound for the Moon will do: where that ellipse reaches another body's sphere the far
  end names the body instead of a height it never comes to, and there is no period (`reaches`; '—' where it does not
  close or leaves); the path's own rows say what happens (Ap, the Moon and how near, how it ends). Predicted from before separation it is the landing the live simulator then flies, within half
  a per cent (tests/predict.test.mjs). While the engine burns under guidance K chooses between "to cutoff" (thrust
  along `programmeAxis`, the tilt programme with the pilot's trim: attitude prescribed, as fly.ts's is, not the rigid
  body stepped), drawn dashed up to the cutoff, and "cut now"; the choice is a two-way control beside the figures,
  shown only then (K does nothing otherwise, and says nothing it cannot do). On the pad the plan is the only path.
  Besides the path it names what happens on it (`events`: cutoff, tower, separation, retrofire, the pack, the first
  0.05 g after retrofire, the greatest load before a parachute, drogue, main) and returns the path at instants of its
  own, multiples of a power-of-two step its bend allows (`gridStep`), so two predictions of the same flight share their
  points. A prediction is begun at most five times a second and worked in slices of 1.5 ms a frame, for every vehicle (a guided stack's steps ahead swept in the first of them, `Flier.prepare`)
  (`Predictor.run(budget)`, the path put at its own instants in a slice of its own; `sr.path.cost` says what the last
  one took): sliced, not a worker, because a vehicle is closures over its flight's data (a programme's axis, a plan)
  that a worker would have to rebuild for every state. Nothing of it may make one long frame: a path that does not fit its points is laid out again
  in a slice of its own (`sampled`), and a place on the curve is found by halving (pathline.ts `pieceOf`), not from its
  first piece. It is worked out only when it is
  wanted: while a prediction made again from the flight would lie within half a pixel of the curve on show wherever that
  is drawn (its departure from the curve, its place and three times its velocity's over the time ahead: a coast's
  departure grows no faster), the plan unchanged, and a path that comes round still reaching most of the way round,
  that curve is its future and nothing is worked out again (path.ts `holds`); under thrust the flight leaves it within
  a frame or two and it is worked again (on the launch vehicle of a flight into orbit the path is "if cut now" unless the
  guided future is chosen: the deck says which beside its figures); nothing is predicted while the path is off, nor on the
  pad with guidance off and nothing lit, nor once down. What is drawn then needs no prediction: the line flown, and **the
  record's own run as a line of reference** (`viewer/pathref.ts`; rendering.md, "The predicted path"), which is there from the
  pad for a flight flown by hand. It is the record's run and no second simulation: `PathSource.intended` if the deck gives
  one (the run's samples in the form `track` gives the line flown in), else sim/run.ts `recordOf`, made once a flight;
  its events are the run's (`Run.events`) read against what the plan says each does, and nothing of it is fitted or
  moved by the live flight. Where the run misses the record (`MISSES`) the line is the run's. Whichever deck predicts (the ballistic deck's path.ts itself, the orbital deck's `predict`), path.ts
  is given one `Predictor` and one `Prediction` and knows nothing of which it was. A path that comes down soon is drawn over
  the ground (each point where it will be over the ground at its own instant); the frame of any other is the path's own
  (rendering.md, "The frame is the path's own": among the stars on the map and beyond the stationary radius); one that goes round is drawn in the
  navball's frame (O), in Orbit as it lies in the frame that does not turn. It is an instrument's line, and lunar-lift's
  (../lunar-lift, js/predictor.js) is its model, with KSP's for what it shows: one clean line from the vehicle to where
  the path ends, always ahead of the vehicle and never behind it (its owner's rule), an orbit most of the way round.
  Its rules are the screen's and the path's own, the same
  for every path (`viewer/pathline.ts`, path.ts's header): the prediction is a curve (its points with their velocities,
  the cubic between them), cut each frame into chords until none strays more than 0.35 px from it as seen from the eye,
  wherever the eye is, at multiples of a power of two seconds so the chords stay put as the clock runs; it starts at the
  instant on the curve nearest the vehicle as drawn, every frame (laid out in the frame it is drawn in, `Stage.beforeDraw`),
  whatever the age of the prediction under it, and is taken onto the vehicle there; an orbit the clock has outrun (hours a second, on rails) before a prediction from where
  the vehicle is can be made is drawn from the same curve whole turns on (pathline.ts `turnsPast`), taken onto the
  vehicle, so at every rate the line starts at it. A path once round comes back to where it began, which is behind the
  vehicle (seen in Orbit, its square end was the line its owner saw behind his ship): the line stops short of that by
  the angle beyond both horizons, the vehicle's and the path's highest point's (pathline.ts `overHorizon`), and 12° more,
  turned round from where the vehicle is now (`sweepOf`, `tailOf`), so nothing near the vehicle sees its end, and goes
  out over the 30° before; one cut off by its horizon of time goes out over its last stretch; only one that meets the
  ground ends there, at its ring. It is a ribbon whose
  width is in pixels (each chord pushed out across its own direction on the screen and mitred to the next; narrower and
  fainter the deeper into the view it goes, so the curve has depth, and never under a pixel: rendering.md) with a soft core (in the cel look a flat line with an ink edge), drawn over the finished frame (viewer/overlay.ts
  `drawLast`), against the scene's depth and writing none, so the vehicle, the ground and the cabin's walls hide it and
  the smoke behind it does not, and under as much cloud as lies in front of it; the Earth hides it by its ellipsoid
  tested for every pixel, so it ends at the limb to a pixel; it starts a gap from the vehicle (a little more than half
  its length, and 3 px) and comes in over the vehicle's length, or 40 px as seen at the vehicle where that is
  more (lunar-lift's stops), a rule of the screen, the same at every zoom, so it is seen to leave the vehicle and is
  never a hole round it; it is kept off the vehicle's outline on the screen only where it passes in front
  of the vehicle, and each chord is cut at a plane just past the near plane and fades in over the next doubling of the
  distance, so nothing is drawn behind the eye. A new prediction is eased in over 0.3 s from where the line was, instant
  by instant, its end with it, and a prediction made again of the same flight lies on the same curve, so nothing moves.
  Between two predictions the curve on show is carried with the flight (by how far the flight has left it, and how fast:
  rendering.md), so under thrust the line goes with the vehicle and does not stand and lunge three times a second.
  The line flown is not the path: from near the vehicle it is not drawn (a line behind the vehicle is read as the way it
  goes, whatever it is drawn in); from 300 km out it comes in, all of it from 1,500 km (the whole flight seen from
  space), a thin cool grey core with no casing or glow at half strength, the last revolution or so (points more than
  6,000 s old let go when a thousand are kept, so a flight of days keeps its points close), its far end coming in from
  nothing, and the path's figures say what it is while it is drawn (Flown). Its markers are glyphs on the line with a name, a figure
  and the time to it (the next apoapsis and periapsis, found in the path itself where its radial speed changes sign
  (predict.ts `apsides`), whatever it is; the events; where it comes down, with a ring on the surface there; one behind
  the Earth is laid on its place, dimmed), laid out together by
  rank, off the panels, the vehicle and each other, keeping their places (`viewer/pathmarks.ts`); not drawn from the
  seat. The few that matter now (the apogee ahead, the next event, where it ends) have besides a chip at the edge of
  the clear part of the view, on the bearing to them, with a pointer, for when their place is off the window, under a
  panel or behind the eye (`layChips`: the bearing of one behind the eye is its place across the line of sight, never
  mirrored through the middle, and it agrees with the one in front where the two meet). A chip keeps off the panels
  (brought in along a corner panel's inner edges), the vehicle, the markers on the line and the other chips; it is
  drawn where it is laid, fades in as the marker on the line fades out and the other way about, and where its place
  leaps it fades out and in again rather than glide across the page. A place in view is one on the window and on no panel,
  wherever that is: one seen between two of the deck's panels, below the clear part, has no chip. A chip is laid against
  the panels as they stand (path.ts reads them again the moment one changes size: a row of the path's own shown, the deck's
  words wrapping, a note), and its pointer stands on its edge toward its place and is aimed at it from there. The layout
  keeps a chip's way round from one frame to the next, so where a chip is depends on where it was; what holds whatever came
  before is the rules, and the path test measures a chip only once it has settled (`chipsSettled`). From the seat there are only the chips, with the
  deck on show. In the real look the line has a thin dark casing under its core, which is what reads against a bright
  sky, cloud and sea, and from inside the vehicle nothing of it within the vehicle's radius is drawn. It is given to
  the stage through `Stage.overlay`, which builds its shaders in `Stage.warm`.

## Orbital docking

**Not yet under the one-state rule.** The docking deck's chapters (sim/approach.ts, transfer.ts, rendezvous.ts,
flyby.ts) begin from navigation fixes in the mission reports, and some then place a craft from an observation
(`startTransfer`'s radar range, `startRendezvous`'s line of sight, `startVisit`'s optical range, `startTether`'s
extended strap). Gemini X and Apollo 9 have no flight from the pad (no `Flight.plan`), so there is no state
of their own for a chapter to begin from, and their targets' launches are separate flights. Gemini VIII, IX-A and XII have
their plans (each rendezvous made on its target as a published orbit, then what followed to the landing),
held by the tests and the figures; their Fly still opens on the chapter until the docking is a phase of the same run. What they need is each
flight's ascent and coast as a plan, its target named as a craft (`FlightPlan.target`: the target's own flight, by its
id, `TargetDef.flight`, which the simulator now resolves, or a published orbit, `TargetDef.orbit`), and
the record's manoeuvres given their purposes (`Pursuit`), as Apollo 7's are: then a chapter is a place in that one run.
Until then what follows describes chapters that start at the record. They are at least in the flown runs' frame: each
fix is laid in the flight's own (world/earthframe.ts `frameOf`: approach.ts `orbitalFix`, the place over the Earth turned
by the Earth's angle in that frame at the fix's instant) and coasted under the gravity the runs fly by (world/orbit.ts,
the Earth with J2), so a craft of a chapter and a craft of a run can be set side by side with no turn between them.

The terminal approaches start around a navigation fix from the flight report. Each spacecraft has an independent inertial state, body attitude and principal moments. The capture calculation evaluates velocity at the moving port, including its rotational velocity. Capture draws the rings together and corrects their relative attitude while preserving total linear and angular momentum. At hard dock, forces and torques act about the coupled centre, with the rotated inertia tensors and parallel-axis terms of both vehicles. The throttle remains with the firing body. Opening the joint preserves both outgoing states. Translation provides separation.

Gemini X and XI have chapters for the three measured docked maneuvers. Advancing to one propagates the actual orbit with J2, selects its reported pointing and replays its measured change of speed over the burn. The flight deck shows instantaneous osculating apogee above the equatorial radius. Gemini XI's rotational exercise begins with the strap extended to its documented length and the first measured spin rate. The integrator applies a unilateral impulse at the two attachment points. Slack webbing is drawn straight between the endpoints. The folded strap, its deployment snags, bending and material damping are omitted.

Apollo 9's first encounter carries Spider bolted to the S-IVB. Four forward-firing service module jets back the docked pair away after extraction. The LM-active encounter uses Spider's ascent stage after staging, with the second set of measured masses and inertias. Crew transfer requires a hard dock and is a separate cockpit operation.

### Gemini first rendezvous

In Gemini VIII, IX-A, X, XI and XII the **Orbital rendezvous** chapter starts at the crew's orbital tracking fix. **Coast to maneuver** advances the free spacecraft together through quiet intervals. Each OAMS maneuver uses the mission report's three impulse components and elapsed interval. Gemini IX-A's separation uses an equivalent paired-jet duration. At terminal braking the individual crew valve timings are unavailable. The pilot model uses bounded feedback to approach the reported stand-off, then moves along the target axis at the final closure rate. Capture is decided by the moving ports.

The target normally starts at its independent orbital fix. Propagating that fix alone misses the VIII and IX-A terminal encounters. These chapters reconstruct the target position from the reported terminal range and elevation with zero cross-track displacement, preserve its tracked local velocity components and integrate back to the start. The simulator uses that continuous trajectory throughout the chapter. This gives initial ranges of about 926 and 569 nautical miles respectively, compared with the reports' 1,060 and 570. The X, XI and XII chapters give about 999, 233 and 508 nautical miles. Gemini XI reported 232. These are simulated centre-to-centre ranges. The resulting timing of the final contacts depends on the historical station and closure schedule. Gemini IX-A holds outside its obstructed adapter. Its subsequent rendezvous exercises are outside this chapter.

The primary rendezvous browser run is `pnpm test:docking --primary`. It opens each flight through its Fly deck, advances the coasts and flies the recorded approaches through docking or blocked stand-off.

### Attitude of the Soviet descent sphere

Vostok and Voskhod discard their orbital attitude jets and braking engine with the instrument module. At separation their spherical descent cabin keeps its inertial attitude. A collision can leave it spinning. Its offset centre of mass brings its heavy side into the airflow as drag builds. This display approximation follows the largest entry load reached, starting at the simulator’s 0.05 g entry marker with full alignment called for at one g. A thirty-second display response keeps the pose continuous when release happens under load. It preserves roll about the airflow axis and holds the last supported pose once the sphere comes to rest. The mass offset, damping, individual flights’ oscillations and parachute suspension attitude are unresolved. Cabin, camera, navball and detached parts use the same recorded attitude. The early Soyuz exhibits currently have no Fly deck. [NASA SP-4408, chapter 8](https://www.nasa.gov/wp-content/uploads/static/history/SP-4408pt1.pdf)
