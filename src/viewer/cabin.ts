import * as THREE from 'three';
import { hasLeft } from '../sim/craft.ts';
import { ballisticOf, type Sample } from '../sim/fly.ts';
import { travelAt } from '../sim/mechanism.ts';
import { heightsBall } from '../sim/orbital.ts';
import { spacecraft } from '../sim/fliers.ts';
import { elements, propagate } from '../sim/predict.ts';
import { byHand, givenUp } from '../sim/staged.ts';
import type { LiveSample, VehicleState } from '../sim/vehicle.ts';
import type { CabinDef, CabinLamp, Flight, MechanismDef, ModelDef, Signal } from '../types.ts';
import { siteFrame, type Vec3 } from '../world/frames.ts';
import { frameOf } from '../world/earthframe.ts';
import { bearingOf, recordOf, recordTimes, shownAt, signalsOf } from '../sim/run.ts';
import { attitudeOf, drumAt, globeTurn, type Readings, ratesOf, type Signals, scaleAt, signalsAt } from './gauges.ts';
import { insideBy, type Shading, shadeAll, sharesOf } from './shade.ts';
import { tier } from './tier.ts';

/**
 * A model's inside as somewhere to be (`ModelDef.cabin`): its instruments read the flight at the clock's instant,
 * its lamps tell what has happened, its controls can be worked, its lights light it, and its periscope shows what
 * is outside. All of it is the flight's data and the model's own nodes; nothing here knows a spacecraft.
 *
 * Instruments. A needle is a node of the model with its origin on its pivot. Its scale is in its extras, written by
 * the script that drew its face (gauges.ts reads it); the flight says which quantity it shows. It is turned from
 * where it was built (`rest`, the value its face was drawn pointing at) and eased, so a figure that steps does not
 * make a needle jump. The readings come from the run on show: the flight being flown (the flight deck hands every
 * sample over: `fly`), or the record's (sim/fly.ts flownOnce) at the clock's instant. Attitude is read off the model
 * itself as the scene has it, so the needles and the view out of the window cannot disagree.
 *
 * Light. The meshes under `within` are indoors: the sky's light and its reflection are taken off them (all but what
 * would come in at the windows), and the model's own lamps
 * (`ModelDef.lights`) are held at a strength that reads the same whatever the exposure outside. The Sun is not
 * faked: what comes through a window is the scene's own light and shadow.
 *
 * The periscope. Its objective's whole field (most of a hemisphere) is drawn into a cube map from where the
 * objective is, a face or two a frame and only while someone is aboard, and laid on the screen through a fisheye:
 * the angle off the axis is the distance from the middle of the screen. The clouds' volume and the ink line are not
 * in it: it is the scene's geometry and sky only.
 */

/** What the stage gives a cabin to work with. */
export interface CabinHost {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** Draw from the eye, wherever the camera has been put (viewer/origin.ts). */
  draw(render: () => void): void;
  /** The sky: its own scene and camera, drawn first. */
  sky(): { scene: THREE.Scene; camera: THREE.PerspectiveCamera };
  /** The plumb line at a place in the scene. */
  upAt(p: THREE.Vector3, out: THREE.Vector3): THREE.Vector3;
  /** The globe's map of land and sea (viewer/globe.ts `uGlobeMaps`), once there is one: what a globe in the cabin is painted from. */
  earth?(): THREE.Texture | null;
  /** What is drawn over the flight and is no part of it (the predicted path): not seen through a periscope. */
  overlays?(): readonly THREE.Object3D[];
  /** Where a descent begun at an instant would come down (`LandingFinder`): for a globe's landing-place mode. Left out: the simulator's own (`burnNow`). */
  landing?: LandingFinder | null;
  /** Something on screen has changed. */
  redraw(): void;
  /** What casts a shadow has changed: the shadow maps are to be drawn again. */
  reshade(): void;
}

/** Something in the cabin the pointer can be on: what it is called, what is said of it, and the node. */
export interface CabinThing {
  label: string;
  about: string | null;
  object: THREE.Object3D;
  /** What working it asks of the flight deck (CabinDef.controls[].does), if it is a control that does something. */
  does?: string;
  /** The mechanism of the model it works by hand (CabinDef.controls[].works), if it is the control of one. */
  works?: string;
  /** It is a switch (a thrown control, or the lights'): worked, it goes to its next position (`Cabin.throwSwitch`, by this index). */
  thrown?: number;
  /** It is something to look out through: a window's pane or the periscope's screen. */
  lookout?: 'pane' | 'screen';
  /** For a pane: where on it, and the way it faces (toward whoever looks). */
  point?: THREE.Vector3;
  normal?: THREE.Vector3;
}

interface Needle {
  node: THREE.Object3D;
  home: THREE.Quaternion;
  at: THREE.Vector3;
  turn?: number[];
  slide?: number[];
  drum?: number;
  place: number;
  wrap: number;
  rest: number;
  reads?: string;
  per: number;
  value?: number;
  history?: { at: number; from?: string; value: number }[];
  /** Where it is, in its scale's own units of position, and where it is going. */
  now: number;
  goal: number;
}

interface Lamp {
  meshes: THREE.Mesh[];
  shows?: Signal | `event:${string}`;
  until?: string;
  colour: THREE.Color;
  lit: number;
  /** Lit while the globe is in this mode (CabinDef.globe.modes[].lamp). */
  mode?: number;
}

/**
 * A switch: a thrown control of the model (a node with `throw` in its extras: CabinDef.controls), or the cabin's lights'
 * when the model has none built for them (`node` null: thrown from the page alone). One mechanism for all of them.
 */
interface Switch {
  name: string;
  about: string;
  node: THREE.Object3D | null;
  /** Its lever as built, and the turn about its own X for each of its positions. */
  home: THREE.Quaternion;
  throws: number[];
  /** What each of its positions reads. */
  says: string[];
  /** Where a hand last threw it, and the turn its lever stands at now. */
  at: number;
  now: number;
  /** What of the cabin it switches, if anything: the lights' ways, the globe's modes; and what that is called, which the bar and the notes call it. */
  sets?: 'lighting' | 'globe';
  title?: string;
  /** The flight deck's command it gives when thrown, and the deck's state it stands as while flown (CabinDef.controls). */
  does?: string;
  holds?: string;
}

/** What a switch says when it has been thrown: its name, the position it is now at and what that reads, and the deck's command it gives. */
export interface Thrown {
  name: string;
  at: number;
  says: string;
  does?: string;
}

/**
 * Where a descent begun at `start` (an instant of the flight, in its frame: world/earthframe.ts `frameOf`) would come down: the
 * instant, place and velocity where it reaches the ground (or the height at which the pilot leaves), or null if it would
 * not come down. The globe's landing-place mode (CabinDef.globe.modes) asks it. The answer is given at once, or as a job
 * to be worked out in slices across frames (`LandingJob`: the simulator's own, `burnNow`, is a flight flown down).
 */
export type LandingFinder = (start: { t: number; r: Vec3; v: Vec3 }) => Landing | LandingJob | null;
/** A landing being worked out: `run` it with a budget, ms, until it says it is done; then `result` is the answer. */
export interface LandingJob {
  run(budget?: number): boolean;
  readonly result: Landing | null;
}
/** Where a descent comes down (`LandingFinder`); `begun`, the descent was under way already, and its place does not move on with the clock. */
export interface Landing {
  t: number;
  r: Vec3;
  v: Vec3;
  begun?: boolean;
}

/**
 * The simulator's answer for "fire the braking engine now" on a flight into orbit (a plan whose record has `manual`, the
 * burn a hand can fire): the record's flight with its burn moved to a second from `start`, the engine pushing straight
 * against the way the spacecraft goes (as it was turned to fire), flown on from `start` by the one coast the record and
 * the predicted path are flown by (sim/predict.ts `propagate` on sim/fliers.ts `spacecraft`; sim/staged.ts `byHand`). Where the orbit already
 * reaches down into the air (a burn under way or done, the climb before orbit) the descent is begun already: it is flown
 * on as it is, with no burn added. Null for a flight with no such record.
 */
export function burnNow(flight: Flight): LandingFinder | null {
  const orbit = flight.plan?.record?.orbit;
  const site = flight.site;
  if (!flight.plan?.record?.manual || !orbit || !site) return null;
  // (the states, and the aim by hand, are in the flight's frame)
  const shown = frameOf(flight);
  const where = siteFrame(site);
  const never = givenUp(flight.plan!);
  const ball = heightsBall(flight.plan!, where);
  return (start) => {
    const el = elements(start.r, start.v, ball);
    const down = !(el.periapsisHeight > LANDING_AIR);
    let plan = never;
    if (!down) {
      // (against the way it goes)
      const n = Math.hypot(...start.v);
      plan = byHand(flight.plan!, start.t + 1, [-start.v[0] / n, -start.v[1] / n, -start.v[2] / n]);
    }
    const sea = site.seaLevel.value;
    const flown = propagate(spacecraft(plan, shown, where, sea, start), start, { site: where, seaLevel: sea, frame: shown });
    return {
      run: (budget) => flown.run(budget),
      get result() {
        const p = flown.result;
        const end = p.outcome === 'impact' ? p.points[p.points.length - 1] : undefined;
        return end ? { t: end.t, r: end.r, v: end.v, ...(down ? { begun: true } : {}) } : null;
      },
    };
  };
}
/** Below this perigee, m, the orbit reaches into the air: a descent is under way and no burn is added (`burnNow`). */
const LANDING_AIR = 100_000;

/**
 * What a flight deck that flies no vehicle of sim/vehicle.ts (orbitdeck.ts) tells the cabin with each sample, beyond
 * it: when each event of the flight's record happens on the run on show, which way the hand controller is pushed, and
 * which of its states hold (CabinDef.controls[].holds).
 */
export interface DeckNews {
  times?: Readonly<Record<string, number>>;
  hand?: { pitch: number; yaw: number; roll: number };
  holds?: ReadonlySet<string>;
}

/** GLSL: the Mercury periscope's reticle laid over the picture (`p` on the screen, `r` from its middle, `colour`): a cross at the middle, the drift lines, and the square the Earth's disc is fitted in for height. */
const RETICLE = /* glsl */ `
            float mark = max(line(p.x, 0.004), line(p.y, 0.004)) * step(r, 0.09);
            for (int i = -2; i <= 2; i++) mark = max(mark, line(p.x - float(i) * 0.16, 0.0025) * step(abs(p.y), 0.72) * step(0.12, abs(p.y) + abs(float(i))));
            vec2 sq = abs(p) - 0.56;
            mark = max(mark, line(max(sq.x, sq.y), 0.003) * step(0.42, min(abs(p.x), abs(p.y))) * step(max(abs(p.x), abs(p.y)), 0.6));
            colour = mix(colour, vec3(1.0, 0.82, 0.5) * (0.35 + 0.65 * uOn), mark * 0.55);`;

/**
 * GLSL: a ring of ports round a periscope's screen (CabinDef.periscope.ring). Each fragment sees the cube toward the
 * bearing it stands at on the ring and the angle off the axis its distance from the middle gives, from the inner edge
 * (`uAngles.x`) to the outer (`uAngles.y`).
 */
const RING = /* glsl */ `
  uniform samplerCube uCube;
  uniform vec3 uMiddle, uTop, uAcross;
  uniform vec2 uSpan, uAngles;
  uniform float uOn;
  varying vec3 vAt;
  void main() {
    vec2 p = vec2(dot(vAt - uMiddle, uAcross), dot(vAt - uMiddle, uTop));
    float r = length(p);
    float k = clamp((r - uSpan.x) / max(uSpan.y - uSpan.x, 1e-6), 0.0, 1.0);
    float angle = mix(uAngles.x, uAngles.y, k);
    vec2 round = r > 1e-6 ? p / r : vec2(0.0, 1.0);
    vec3 colour = textureCube(uCube, vec3(round * sin(angle), -cos(angle))).rgb * uOn;
    colour *= 1.0 - 0.3 * (1.0 - 4.0 * k * (1.0 - k)); // each port darkens toward its rims
    gl_FragColor = vec4(colour + vec3(0.004, 0.005, 0.006), 1.0);
  }`;

/**
 * A reading the record gives at instants (CabinDef.instruments[].history) at `t`: each reading's instant from liftoff or
 * after its event (`events`, by id; one not yet come is never), straight between them in order of time, held beyond.
 */
export function historyAt(
  history: readonly { at: number; from?: string; value: number }[],
  events: Readonly<Record<string, number>>,
  t: number,
): number {
  const points = history
    .map((h) => [h.from === undefined ? h.at : (events[h.from] ?? Infinity) + h.at, h.value] as const)
    .filter(([at]) => Number.isFinite(at))
    .sort((a, b) => a[0] - b[0]);
  if (!points.length) return history[0]?.value ?? 0;
  if (t <= points[0]![0]) return points[0]![1];
  for (let i = 1; i < points.length; i++) {
    const [t1, v1] = points[i]!;
    const [t0, v0] = points[i - 1]!;
    if (t <= t1) return t1 > t0 ? v0 + ((v1 - v0) * (t - t0)) / (t1 - t0) : v1;
  }
  return points[points.length - 1]![1];
}

/**
 * The globe's surface for a globe in the cabin (CabinDef.globe): its own colour for the sea and a buff for the land, read
 * off the globe's map toward the direction each point of the ball stands in from its middle, which in the node's own
 * axes is +Y north and +Z the meridian of Greenwich (so the Earth-fixed direction is those axes taken round: x from +Z,
 * y from +X, z from +Y). The shore is the map's (red above half is land: globe.ts `globeField`), one pixel soft.
 */
const LAND = new THREE.Color(0xc9b483);

const LIGHTER = tier().lighter;
const FACE = tier().periscope; // pixels along a face of the periscope's cube (1024; half that on the lighter tier, tier.ts)
const NEEDLE_TAU = 0.12; // seconds: how quickly a needle follows its reading
const AXIS_Y = new THREE.Vector3(0, 1, 0);
const AXIS_X = new THREE.Vector3(1, 0, 0);
const q = new THREE.Quaternion();
const v = new THREE.Vector3();
const m4 = new THREE.Matrix4();
const TINT = new THREE.Color();
const TINT_TO = new THREE.Color();
const SHARES = new THREE.Vector3();

export class Cabin {
  private readonly def: CabinDef;
  private readonly host: CabinHost;
  /** The flight whose cabin it is. With no site (the gallery's exhibit) there is no flight to read: it stands as built, its lamps dark. */
  private readonly flight: Flight;
  /** The model as it stands in the scene, and its full level of detail (the only one with an inside). */
  private readonly group: THREE.Object3D;
  private readonly attitudeBalls: { node: THREE.Object3D; home: THREE.Quaternion }[] = [];
  private readonly indicatorTurn = new THREE.Quaternion();
  private readonly indicatorAngles = new THREE.Euler();
  private readonly needles: Needle[] = [];
  private readonly lamps: Lamp[] = [];
  private readonly things: { thing: CabinThing; reach: number; at: THREE.Vector3 }[] = [];
  /**
   * The cabin's own lamps: each light, its strength and colour as the flight's data gives them, how far it is lit (a
   * share of its strength, eased to `goal`), and the colour its position of the switch lights it in.
   */
  private readonly lights: { light: THREE.PointLight; base: number; colour: THREE.Color; lit: number; goal: number; tint: THREE.Color }[];
  /** What glows with each lamp (its tube): its materials, how brightly each glowed as built, and in what colour. */
  private readonly fittings: { of: number; material: THREE.MeshStandardMaterial; glow: number; colour: THREE.Color }[] = [];
  /** Every switch of the cabin (`Switch`), and which of them is the lights' and which the globe's mode's. */
  private readonly switches: Switch[] = [];
  private lightsSwitch: Switch | null = null;
  private globeSwitch: Switch | null = null;
  /**
   * How much of the cabin's own light there is, 0 to 1, and each lamp's share of what is lit, as every surface the build
   * shaded reads them (shade.ts: the shade baked at its vertices is a figure for each lamp alone and one with them all
   * out); and the colour of what is lit.
   */
  private readonly shading: Shading;
  private get lit(): { value: number } {
    return this.shading.lit;
  }
  private stick: { node: THREE.Object3D; home: THREE.Quaternion; now: THREE.Vector3 } | null = null;
  /**
   * The globe (CabinDef.globe): its node as built, the turn it was last given, its modes, and (in its landing-place mode)
   * the last answer of where a descent begun would come down: the instant it was asked for, and its answer.
   */
  private globe: {
    node: THREE.Object3D;
    home: THREE.Quaternion;
    turn: THREE.Quaternion;
    modes: NonNullable<NonNullable<CabinDef['globe']>['modes']>;
    lands: { from: { t: number; r: Vec3; v: Vec3 }; to: Landing | null; wall: number } | null;
    /** A landing being worked out, a slice a frame, and where from: it replaces `lands` when it is done. */
    working?: { from: { t: number; r: Vec3; v: Vec3 }; job: LandingJob; wall: number } | null;
  } | null = null;
  /** The globe's landing-place mode's answer (CabinHost.landing, or the simulator's: `burnNow`), made when first wanted. */
  private landing: LandingFinder | null | undefined;
  /** Seconds of the page's time since the cabin was made: how often the landing place is worked out again is in these. */
  private wall = 0;
  /** The globe's map of land and sea, shared by the cabin's globe (CabinHost.earth). */
  private readonly earth: { value: THREE.Texture | null } = { value: null };
  /** On a flight into orbit flown on its deck: when each event of the run on show happens, and which of the deck's states hold. */
  private events: Readonly<Record<string, number>> = {};
  private holding: ReadonlySet<string> = new Set();
  private readonly worked: { node: THREE.Object3D; home: THREE.Vector3; by: THREE.Vector3; t: number }[] = [];

  private readings: Readings = {};
  private signals: Signals = { ready: true };
  private hand = { pitch: 0, yaw: 0, roll: 0 };
  /** When each thing happened on the flight being flown, as its states said so. */
  private times: Partial<Record<Signal, number>> = {};
  private live = false;
  private sample: Sample | LiveSample | null = null;
  private readonly last = { q: new THREE.Quaternion(), t: Number.NaN };
  private readonly rates = new THREE.Vector3();
  private aboard = false;

  private scope: {
    screen: THREE.Mesh;
    material: THREE.ShaderMaterial;
    target: THREE.WebGLCubeRenderTarget;
    cube: THREE.CubeCamera;
    at: THREE.Vector3;
    axis: THREE.Vector3;
    up: THREE.Vector3;
    next: number;
    owed: number;
    power: number;
    /** The mechanism that puts the objective out, if it has one; how far a hand has it out (null: on its programme); and how much of the outside the screen shows for it, 0 to 1. */
    mechanism: MechanismDef | null;
    held: number | null;
    sees: number;
    /** The ring of ports round the screen, if it has one (CabinDef.periscope.ring). */
    ring: THREE.ShaderMaterial | null;
    /** How the vehicle was turned when its faces were last asked for, and how many frames more are wanted to draw them all again since it turned. */
    turned: THREE.Quaternion;
    stale: number;
  } | null = null;

  constructor(host: CabinHost, flight: Flight, model: ModelDef, group: THREE.Object3D, full: THREE.Object3D, lights: THREE.PointLight[]) {
    this.host = host;
    this.flight = flight;
    this.def = model.cabin!;
    this.group = group;
    this.shading = {
      lit: { value: 1 },
      lamps: { value: sharesOf(model.lights) },
      tint: { value: new THREE.Color(1, 1, 1) },
      kept: { value: 1 },
      open: { value: 0 },
    };
    // (a floodlight's reflector spreads its light: it falls off with distance, not its square, or what is near it burns)
    for (const light of lights) light.decay = 1;
    this.lights = lights.map((light) => ({
      light,
      base: light.intensity,
      colour: light.color.clone(),
      lit: 1,
      goal: 1,
      tint: light.color.clone(),
    }));
    // What comes in at each window, and off the periscope's screen: a light apiece, there from the start (a light
    // added later would have every shader in the scene built again) and dark until someone is aboard to see by it.
    const glow = (from: THREE.Vector3, out: THREE.Vector3, across: number, lamp: THREE.Vector3, screen = false): void => {
      // (well inside the pane and falling off with distance, not its square, as the lamps do: the wall round a port is not to burn)
      const light = new THREE.PointLight(0x000000, 1, 2.5, 1);
      light.position.copy(lamp);
      group.add(light);
      this.glows.push({ light, from, out, area: (Math.PI * across * across) / 4, goal: new THREE.Color(0, 0, 0), screen });
    };
    for (const w of this.def.windows ?? []) {
      const at = new THREE.Vector3(...w.at);
      const out = new THREE.Vector3(...w.out).normalize();
      glow(at.clone().addScaledVector(out, 0.15), out, w.across, at.clone().addScaledVector(out, -0.3));
    }
    full.updateWorldMatrix(true, true);
    const toModel = new THREE.Matrix4().copy(group.matrixWorld).invert();
    const find = (name: string): THREE.Object3D | null => full.getObjectByName(name) ?? null;
    /** Where a node is, in the model's frame: its own origin if it has one, else the middle of what it is. */
    const where = (node: THREE.Object3D): THREE.Vector3 => {
      const own = node.position.lengthSq() > 1e-10;
      const p = own ? node.getWorldPosition(new THREE.Vector3()) : new THREE.Box3().setFromObject(node).getCenter(new THREE.Vector3());
      return p.applyMatrix4(toModel);
    };
    const name = (node: THREE.Object3D, label: string, about: string, more: Partial<CabinThing> = {}): void => {
      const reach = typeof node.userData.reach === 'number' ? node.userData.reach : 0.03;
      this.things.push({ thing: { label, about, object: node, ...more }, reach: Math.max(0.012, reach), at: where(node) });
    };

    for (const id of this.def.attitudeBalls ?? []) {
      const node = find(id);
      if (node) this.attitudeBalls.push({ node, home: node.quaternion.clone() });
    }
    for (const i of this.def.instruments) {
      const node = find(i.node);
      if (!node) continue;
      const u = node.userData as { turn?: number[]; slide?: number[]; drum?: number; place?: number; wrap?: number; rest?: number };
      const needle: Needle = {
        node,
        home: node.quaternion.clone(),
        at: node.position.clone(),
        place: u.place ?? 0,
        wrap: u.wrap ?? 0,
        rest: u.rest ?? 0,
        per: i.per ?? 1,
        now: Number.NaN,
        goal: 0,
        ...(u.turn ? { turn: [...u.turn] } : {}),
        ...(u.slide ? { slide: [...u.slide] } : {}),
        ...(u.drum ? { drum: u.drum } : {}),
        ...(i.reads ? { reads: i.reads } : {}),
        ...(i.value !== undefined ? { value: i.value } : {}),
        ...(i.history ? { history: i.history } : {}),
      };
      this.needles.push(needle);
      name(node, i.name, i.about);
    }
    for (const l of this.def.lamps ?? []) {
      const node = find(l.node);
      if (!node) continue;
      const meshes: THREE.Mesh[] = [];
      node.traverse((o) => (o as THREE.Mesh).isMesh && meshes.push(o as THREE.Mesh));
      const mode = this.def.globe?.modes?.findIndex((m) => m.lamp === l.node) ?? -1;
      this.lamps.push({
        meshes,
        colour: new THREE.Color(l.colour ?? 0x7dff9a),
        lit: -1,
        ...(l.shows ? { shows: l.shows } : {}),
        ...(l.until ? { until: l.until } : {}),
        ...(mode >= 0 ? { mode } : {}),
      });
      name(node, l.name, l.about);
    }
    // The switches: every thrown control (a node with `throw` in its extras), each told to what it switches by what names
    // it its control (the lights, the globe's mode); and the lights' switch thrown from the page where the model has none.
    const lighting = this.def.lighting;
    const g = this.def.globe;
    const modes = g?.modes?.length ? g.modes : [];
    const switchOf = (node: THREE.Object3D | null, name: string, about: string): Switch => {
      const throws = node && Array.isArray(node.userData.throw) ? (node.userData.throw as number[]) : [0];
      const s: Switch = { name, about, node, home: node?.quaternion.clone() ?? new THREE.Quaternion(), throws, says: [], at: 0, now: 0 };
      this.switches.push(s);
      return s;
    };
    const lever = lighting?.control ? find(lighting.control) : null;
    if (lighting?.ways.length && (lever || !lighting.control)) {
      this.lightsSwitch = switchOf(lever, lighting.name, lighting.about);
      Object.assign(this.lightsSwitch, { sets: 'lighting', title: lighting.name, says: lighting.ways.map((w) => w.says) });
    }
    const tumbler = g?.control && modes.length ? find(g.control) : null;
    if (g && tumbler && Array.isArray(tumbler.userData.throw)) {
      this.globeSwitch = switchOf(tumbler, g.name, g.about);
      Object.assign(this.globeSwitch, { sets: 'globe', title: g.name, says: modes.map((m) => m.says) });
    }
    for (const c of this.def.controls ?? []) {
      const node = find(c.node);
      if (!node) continue;
      // (a control the lights or the globe name as theirs is their switch: this says what it is called and what more it does)
      const theirs = this.switches.find((s) => s.node === node);
      const s = theirs ?? (Array.isArray(node.userData.throw) ? switchOf(node, c.name, c.about) : null);
      if (s) {
        Object.assign(s, { name: c.name, about: c.about, ...(c.does ? { does: c.does } : {}), ...(c.holds ? { holds: c.holds } : {}) });
        if (!theirs) s.says = c.says ?? s.throws.map((_, i) => `${i + 1} of ${s.throws.length}`);
      } else name(node, c.name, c.about, c.does ? { does: c.does } : c.works ? { works: c.works } : {});
    }
    for (const [i, s] of this.switches.entries()) if (s.node) name(s.node, s.name, s.about, { thrown: i });
    const globe = g && find(g.node);
    if (g && globe) {
      this.globe = { node: globe, home: globe.quaternion.clone(), turn: new THREE.Quaternion(), modes, lands: null };
      name(globe, g.name, g.about);
      if ((globe as THREE.Mesh).isMesh) this.paint(globe as THREE.Mesh);
    }
    if (this.lightsSwitch) {
      (lighting?.fittings ?? []).forEach((fitting, of) => {
        find(fitting)?.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          for (const material of new Set([mesh.userData.real, mesh.material] as (THREE.MeshStandardMaterial | undefined)[]))
            if (material?.emissive)
              this.fittings.push({ of, material, glow: material.emissiveIntensity, colour: material.emissive.clone() });
        });
      });
    }
    const stick = this.def.stick && find(this.def.stick.node);
    if (stick) this.stick = { node: stick, home: stick.quaternion.clone(), now: new THREE.Vector3() };

    // indoors: the open sky is not mirrored in what is inside
    const inside = new Set<THREE.MeshStandardMaterial>();
    for (const n of this.def.within)
      find(n)?.traverse((o) => {
        const mesh = o as THREE.Mesh;
        const material = (mesh.userData.real ?? mesh.material) as THREE.MeshStandardMaterial | undefined;
        if (mesh.isMesh && material?.isMeshStandardMaterial && !material.name.startsWith('glass')) inside.add(material);
      });
    // What the build shaded as indoors is indoors, wherever in the model it hangs (a hatch's inner face is the hatch's
    // node, not the cabin's): its shade is a colour of four parts, each lamp alone and the lamps out (shade.ts).
    for (const material of shadeAll(full, this.shading))
      if ((material as THREE.MeshStandardMaterial).isMeshStandardMaterial) inside.add(material as THREE.MeshStandardMaterial);
    // (an occlusion map of one shade: it takes the sky's light and its reflection off, and leaves every lamp and the Sun alone)
    const shade = new THREE.DataTexture(new Uint8Array([255 * INDOORS, 255 * INDOORS, 255 * INDOORS, 255]), 1, 1);
    shade.needsUpdate = true;
    for (const m of inside) {
      // (and the room's own lights, which have no shadow map, kept out of it while it is closed: shade.ts `insideBy`)
      insideBy(m, this.shading);
      m.aoMap = shade;
      m.aoMapIntensity = shaded(m, false, 1);
      m.needsUpdate = true;
    }
    this.inside = [...inside];
    // What is inside and not part of the shell: drawn only when it can be seen (`seen`). What the seat itself hides
    // from the eyes (the pilot's own helmet) is the stage's to show and hide, and is left to it.
    const kept = new Set((model.seats ?? []).flatMap((seat) => seat.hide ?? []));
    for (const n of this.def.within)
      find(n)?.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh && !mesh.userData.shell && !kept.has(mesh.name)) this.interior.push({ mesh, casts: mesh.castShadow });
      });
    // the pictures only the inside wears (`pictures`), and of them the ones still to be sent
    const outside = new Set<THREE.Texture>();
    const ins = new Set(this.interior.map(({ mesh }) => mesh));
    group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) for (const t of picturesOf(mesh)) (ins.has(mesh) ? this.pictures : outside).add(t);
    });
    for (const t of outside) this.pictures.delete(t);
    this.unsent = [...this.pictures];

    const p = this.def.periscope;
    const screen = p && (find(p.screen) as THREE.Mesh | null);
    if (p && screen?.isMesh) {
      const target = new THREE.WebGLCubeRenderTarget(FACE, { type: THREE.HalfFloatType, generateMipmaps: false });
      const cube = new THREE.CubeCamera(0.3, 1000, target);
      const axis = new THREE.Vector3(...p.axis).normalize();
      const up = new THREE.Vector3(...p.up).addScaledVector(axis, -axis.dot(new THREE.Vector3(...p.up))).normalize();
      // the screen's own frame, from the mesh: its middle, and which way on it is the top of the picture
      screen.geometry.computeBoundingBox();
      const middle = screen.geometry.boundingBox!.getCenter(new THREE.Vector3());
      const normal = new THREE.Vector3().fromBufferAttribute(screen.geometry.getAttribute('normal'), 0);
      // (the top is given in the model's frame: into the screen's own, which for a node turned as it was built is not the same)
      const topOf = (node: THREE.Object3D, n: THREE.Vector3): THREE.Vector3 => {
        const into = new THREE.Matrix4().copy(node.matrixWorld).invert().multiply(group.matrixWorld);
        const t = new THREE.Vector3(...(p.top ?? p.up)).transformDirection(into);
        return t.addScaledVector(n, -n.dot(t)).normalize();
      };
      const top = topOf(screen, normal);
      const radius = typeof screen.userData.screen_radius === 'number' ? screen.userData.screen_radius : 0.1;
      const reticle = p.reticle !== false;
      const material = new THREE.ShaderMaterial({
        name: 'periscope-screen',
        uniforms: {
          uCube: { value: target.texture },
          uMiddle: { value: middle },
          uTop: { value: top },
          uAcross: { value: new THREE.Vector3().crossVectors(top, normal).normalize() },
          uRadius: { value: radius },
          uHalf: { value: THREE.MathUtils.degToRad((p.fields[0] ?? 170) / 2) },
          uOn: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec3 vAt;
          void main() { vAt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform samplerCube uCube;
          uniform vec3 uMiddle, uTop, uAcross;
          uniform float uRadius, uHalf, uOn;
          varying vec3 vAt;
          // a line of the reticle: 1 on it, falling off over a pixel
          float line(float d, float w) { return 1.0 - smoothstep(w, w + fwidth(d) * 1.5, abs(d)); }
          void main() {
            vec2 p = vec2(dot(vAt - uMiddle, uAcross), dot(vAt - uMiddle, uTop)) / uRadius;
            float r = length(p);
            // the fisheye: the angle off the axis grows with the distance from the middle
            float angle = r * uHalf;
            vec2 round = r > 1e-5 ? p / r : vec2(0.0, 1.0);
            // (the cube is laid along the periscope: its right and its top across, the axis into its far face)
            vec3 colour = textureCube(uCube, vec3(round * sin(angle), -cos(angle))).rgb * uOn;
            colour *= 1.0 - 0.35 * smoothstep(0.75, 1.0, r); // the field darkens toward its edge
            ${reticle ? RETICLE : ''}
            gl_FragColor = vec4(colour + vec3(0.004, 0.005, 0.006), 1.0);
          }`,
      });
      screen.material = material;
      screen.userData.real = material;
      // the ring of ports round it, if it has one: the same cube, in the ring node's own frame (coaxial with the screen)
      const ringMesh = p.ring ? (find(p.ring.mesh) as THREE.Mesh | null) : null;
      let ring: THREE.ShaderMaterial | null = null;
      if (p.ring && ringMesh?.isMesh) {
        ringMesh.geometry.computeBoundingBox();
        const middle = ringMesh.geometry.boundingBox!.getCenter(new THREE.Vector3());
        const n = new THREE.Vector3().fromBufferAttribute(ringMesh.geometry.getAttribute('normal'), 0);
        const top = topOf(ringMesh, n);
        const pos = ringMesh.geometry.getAttribute('position');
        const span = new THREE.Vector2(Infinity, 0);
        for (let i = 0; i < pos.count; i++) {
          const d = v.fromBufferAttribute(pos, i).sub(middle);
          const radial = Math.sqrt(Math.max(0, d.lengthSq() - d.dot(n) ** 2));
          span.set(Math.min(span.x, radial), Math.max(span.y, radial));
        }
        ring = new THREE.ShaderMaterial({
          name: 'periscope-ring',
          uniforms: {
            uCube: material.uniforms.uCube!,
            uOn: material.uniforms.uOn!,
            uMiddle: { value: middle },
            uTop: { value: top },
            uAcross: { value: new THREE.Vector3().crossVectors(top, n).normalize() },
            uSpan: { value: span },
            uAngles: { value: new THREE.Vector2(THREE.MathUtils.degToRad(p.ring.from), THREE.MathUtils.degToRad(p.ring.to)) },
          },
          vertexShader: material.vertexShader,
          fragmentShader: RING,
        });
        ringMesh.material = ring;
        ringMesh.userData.real = ring;
      }
      const mechanism = model.mechanisms?.find((m) => m.id === p.mechanism) ?? null;
      this.scope = {
        screen,
        material,
        target,
        cube,
        at: new THREE.Vector3(...p.at),
        axis,
        up,
        next: 0,
        owed: 1,
        power: 0,
        mechanism,
        held: null,
        sees: 1,
        ring,
        turned: new THREE.Quaternion(),
        stale: 0,
      };
      // (the screen gives back into the cabin what its objective sees: lit from just in front of the glass)
      const front = middle.clone().applyMatrix4(screen.matrixWorld).applyMatrix4(toModel);
      const facing = new THREE.Vector3()
        .crossVectors(material.uniforms.uAcross!.value, top)
        .transformDirection(screen.matrixWorld)
        .transformDirection(toModel);
      glow(new THREE.Vector3(...p.at), axis, 2 * radius, front.addScaledVector(facing, 0.06), true);
      name(screen, p.name, p.about, { lookout: 'screen' });
    }
  }

  /**
   * The cabin's globe is painted from the globe's map (`LAND` on its own colour), on its real material and its cel twin
   * alike: each its own copy, so nothing else that shares its material is painted.
   */
  private paint(mesh: THREE.Mesh): void {
    const real = (mesh.userData.real ?? mesh.material) as THREE.MeshStandardMaterial;
    if (!real?.isMaterial) return;
    const patch = (m: THREE.Material): THREE.Material => {
      const own = m.clone();
      const prior = own.onBeforeCompile;
      own.onBeforeCompile = (shader, renderer) => {
        prior.call(own, shader, renderer);
        shader.uniforms.uCabinEarth = this.earth;
        shader.uniforms.uCabinLand = { value: LAND };
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vCabinGlobe;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCabinGlobe = position;');
        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            '#include <common>\nuniform samplerCube uCabinEarth;\nuniform vec3 uCabinLand;\nvarying vec3 vCabinGlobe;',
          )
          .replace(
            '#include <color_fragment>',
            /* glsl */ `#include <color_fragment>
            {
              vec3 d = normalize(vCabinGlobe);
              float field = texture(uCabinEarth, vec3(d.z, d.x, d.y)).r - 0.502;
              diffuseColor.rgb = mix(diffuseColor.rgb, uCabinLand, smoothstep(-0.5, 0.5, field / (fwidth(field) + 1e-4)));
            }`,
          );
      };
      own.customProgramCacheKey = () => `${m.customProgramCacheKey()}|cabin-globe`;
      return own;
    };
    const painted = patch(real);
    const twin = mesh.material !== real ? patch(mesh.material as THREE.Material) : null;
    mesh.userData.real = painted;
    mesh.material = twin ?? painted;
  }

  /**
   * The cabin's lights' switch is thrown to its next position (or to `to`): the lamps that position names are lit and
   * the rest put out. Says what the switch now reads, or null if the cabin has no such switch.
   */
  light(to?: number): string | null {
    const s = this.lightsSwitch;
    return s ? (this.throwSwitch(this.switches.indexOf(s), to)?.says ?? null) : null;
  }
  /** The lights' switch as it stands: which position, and what that position is called. Null: the cabin has none. */
  get lighting(): { way: number; says: string; name: string; built: boolean } | null {
    const s = this.lightsSwitch;
    return s ? { way: s.at, says: s.says[s.at] ?? '', name: s.title ?? s.name, built: s.node !== null } : null;
  }

  /**
   * A switch is thrown (`CabinThing.thrown`): to its next position, round to the first after the last, or to `to`; and
   * what it switches is told. One that stands as the flight deck's state has it, while the flight is flown by hand, is
   * left to the deck, which its command (`does`) asks. Says what it now reads.
   */
  throwSwitch(i: number, to?: number): Thrown | null {
    const s = this.switches[i];
    if (!s) return null;
    const n = Math.max(1, s.says.length);
    if (!(s.holds && this.live)) s.at = (((to ?? s.at + 1) % n) + n) % n;
    if (s.sets === 'lighting') this.lightWay(s.at);
    if (s.sets === 'globe' && this.globe) this.globe.lands = this.globe.working = null;
    this.host.redraw();
    const at = this.standing(s);
    // (one the deck holds goes over when the deck says so: what it is for is said meanwhile)
    const says = s.holds && this.live ? s.about : (s.says[at] ?? '');
    return { name: s.title ?? s.name, at, says, ...(s.does ? { does: s.does } : {}) };
  }

  /** Every switch that switches something of the cabin's, as the seat's bar shows it: its index (`throwSwitch`), name, position and what it reads, and whether it is in the model to be clicked. */
  get switched(): { index: number; name: string; at: number; says: string; built: boolean }[] {
    return this.switches.flatMap((s, index) =>
      s.sets
        ? [{ index, name: s.title ?? s.name, at: this.standing(s), says: s.says[this.standing(s)] ?? '', built: s.node !== null }]
        : [],
    );
  }

  /** The globe's mode as it stands (CabinDef.globe.modes): which, what it reads, and what it shows. Null: no globe of modes. */
  get globeMode(): { mode: number; says: string; shows: 'place' | 'landing' } | null {
    const gl = this.globe;
    const mode = this.globeSwitch?.at ?? 0;
    const m = gl?.modes[mode];
    return m ? { mode, says: m.says, shows: m.shows } : null;
  }

  /** Where a switch's lever stands: the deck's state, for one that holds it while the flight is flown; where the hand put it, otherwise. */
  private standing(s: Switch): number {
    return s.holds && this.live ? (this.holding.has(s.holds) ? 1 : 0) : s.at;
  }

  /** The lamps a position of the lights' switch names (CabinDef.lighting.ways) are lit, in their colours and as brightly; the rest put out. */
  private lightWay(way: number): void {
    const lit = this.def.lighting?.ways[way]?.lit ?? [];
    const of = (l: CabinLamp) => (typeof l === 'number' ? { light: l } : l);
    this.lights.forEach((l, i) => {
      const lamp = lit.map(of).find((x) => x.light === i);
      l.goal = lamp ? (lamp.level ?? 1) : 0;
      if (lamp?.colour !== undefined) l.tint.setHex(lamp.colour);
      else l.tint.copy(l.colour);
      l.light.color.copy(l.tint);
    });
    // (the tubes glow in their lamp's colour: their own as built, or the colour asked for)
    for (const f of this.fittings) {
      const lamp = lit.map(of).find((x) => x.light === f.of);
      f.material.emissive.copy(lamp?.colour !== undefined ? new THREE.Color(lamp.colour) : f.colour);
    }
  }

  /** The periscope's screen, for whoever wants to look into it: its middle and the way it faces, in the scene. */
  get screen(): { point: THREE.Vector3; normal: THREE.Vector3; radius: number } | null {
    const s = this.scope;
    if (!s) return null;
    const u = s.material.uniforms;
    s.screen.updateWorldMatrix(true, false); // (in flight the vehicle has moved since it was last drawn)
    const point = (u.uMiddle!.value as THREE.Vector3).clone().applyMatrix4(s.screen.matrixWorld);
    const normal = new THREE.Vector3()
      .crossVectors(u.uAcross!.value as THREE.Vector3, u.uTop!.value as THREE.Vector3)
      .transformDirection(s.screen.matrixWorld);
    return { point, normal, radius: u.uRadius!.value as number };
  }

  /** The periscope's power: 0 the wide field, 1 the next. Asked for one past the last, it goes back to the first. */
  power(to?: number): number {
    const s = this.scope;
    const fields = this.def.periscope?.fields ?? [];
    if (!s || !fields.length) return 0;
    s.power = (to ?? s.power + 1) % fields.length;
    s.owed = 1; // (the faces round the far one have not been drawn while the high power was on)
    s.material.uniforms.uHalf!.value = THREE.MathUtils.degToRad(fields[s.power]! / 2);
    this.host.redraw();
    return s.power;
  }

  /** The model has been cut open, or closed again: daylight comes in at the cut, so the inside is shaded less. */
  opened(on: boolean): void {
    for (const m of this.inside) m.aoMapIntensity = shaded(m, on, this.lit.value);
    // (and the room's light that comes in at the cut keeps none of the baked shade, cast with the hull whole: shade.ts `kept`)
    this.shading.kept.value = on ? 0 : 1;
    this.shading.open.value = on ? 1 : 0;
    this.open = on;
    this.host.redraw();
  }
  private open = false;
  /** What comes in at each window and off the periscope's screen (`screen`: it gives back only what its objective sees). */
  private readonly glows: {
    light: THREE.PointLight;
    from: THREE.Vector3;
    out: THREE.Vector3;
    area: number;
    goal: THREE.Color;
    screen: boolean;
  }[] = [];
  private readonly probe = {
    target: new THREE.WebGLRenderTarget(PROBE, PROBE, { type: THREE.HalfFloatType }),
    camera: new THREE.PerspectiveCamera(110, 1, 0.2, 1000),
    pixels: new Uint16Array(PROBE * PROBE * 4),
    turn: 0,
    /** Windows still to be looked out of for the first time since boarding: one a frame, and frames are asked for until it is done. */
    owed: 0,
  };
  private readonly interior: { mesh: THREE.Mesh; casts: boolean }[] = [];
  private shown = true;
  /**
   * The pictures only the inside wears: its panels, 155 MiB with their mip levels at full size. They are not sent to
   * the GPU as the page opens (Stage.warm leaves them out) but as the eye comes toward the inside (`send`): nobody may
   * go there, and on a phone that was memory the page did not have.
   */
  readonly pictures = new Set<THREE.Texture>();
  private unsent: THREE.Texture[] = [];
  private casting = true;
  private all = false;

  /**
   * All of the inside drawn and casting, wherever the eye is (`Stage.warm`, under the curtain), or (false) as `seen`
   * has it. A mesh's buffers go to the GPU the first time it is drawn, and its shadow's shader is built the first time
   * it casts one: the inside's 93 meshes (5.4 MB) went in the frame the chase view first came within `NEAR`, as the
   * capsule left its booster.
   */
  everything(on: boolean): void {
    this.all = on;
    for (const { mesh, casts } of this.interior) {
      const out = !within(mesh, this.group);
      mesh.visible = on || this.shown || out;
      mesh.castShadow = casts && (on || this.casting || out);
    }
    // (drawn for that, the inside's pictures went to the GPU with it: on the lighter tier they are let go again, as when
    // the inside goes out of sight, or a phone would hold them from the moment the page opened; tier.ts)
    if (!on && LIGHTER && !this.shown) this.release();
  }

  /** Let the inside's pictures go from the GPU (the pictures themselves are kept: sent again when next drawn). */
  private release(): void {
    for (const t of this.pictures) t.dispose();
    this.unsent = [...this.pictures];
  }

  /**
   * The inside is drawn only when it can be seen: from on board, with the model cut open, or from near enough
   * that a window is more than a few pixels across (`NEAR`). From further off it is half the vehicle's triangles
   * behind a closed shell. It throws a shadow only for someone inside it: its light comes in at two ports, and its
   * own shade is the build's.
   */
  private seen(): void {
    const far = this.host.camera.position.distanceToSquared(this.group.getWorldPosition(v));
    const near = far < NEAR * NEAR;
    const shown = this.aboard || this.open || near;
    // (sent ahead as the eye comes; on the lighter tier only once it is drawn, and let go again when it is not: tier.ts)
    if (this.unsent.length && (shown || (!LIGHTER && far < COMING * COMING))) this.send();
    const casting = this.aboard || this.open;
    // what has left the model (the seat, out of the ball at the ejection height: carried off in a holder of the stage's) is
    // no longer inside anything, and is drawn as anything outside is
    let away = 0;
    for (const { mesh } of this.interior) if (!within(mesh, this.group)) away++;
    if (shown === this.shown && casting === this.casting && away === this.away) return;
    this.away = away;
    for (const { mesh, casts } of this.interior) {
      const out = away > 0 && !within(mesh, this.group);
      mesh.visible = shown || this.all || out;
      mesh.castShadow = casts && (casting || this.all || out);
    }
    if (LIGHTER && !shown && this.shown) this.release();
    if (casting !== this.casting || (shown !== this.shown && casting)) this.host.reshade();
    this.shown = shown;
    this.casting = casting;
    this.host.redraw();
  }
  private inside: THREE.MeshStandardMaterial[] = [];
  /** How many of the inside's meshes have left the model (`seen`). */
  private away = 0;

  /**
   * Send the next of the inside's pictures to the GPU: one a frame, so the inside is ready by the time it is drawn and
   * no frame takes them all. (Three sends a picture whole: on a desk the largest is some tens of milliseconds, once.)
   */
  private send(): void {
    const t = this.unsent.shift();
    if (t && !(this.host.renderer.properties.get(t) as { __webglTexture?: unknown }).__webglTexture) this.host.renderer.initTexture(t);
  }

  /** The periscope's screen is being looked into, filling the view (it is then drawn in full every frame), or only glanced at. */
  watched = false;

  /** Someone is in the seat (the camera is on board), or has left it: the periscope is drawn only then. */
  board(on: boolean): void {
    if (on === this.aboard) return;
    this.aboard = on;
    this.probe.owed = on ? this.glows.length : 0;
    if (this.scope) {
      this.scope.owed = 1;
      this.scope.material.uniforms.uOn!.value = on ? this.scope.sees : 0;
    }
    this.host.redraw();
  }

  /**
   * A mechanism of the model is worked by hand and stands `travel` of the way out (null: back on its programme). If
   * it is the periscope's, what the screen shows goes with it.
   */
  setMechanism(id: string, travel: number | null): void {
    if (this.scope?.mechanism?.id === id) this.scope.held = travel;
  }

  /** The flight deck has taken the flight (every sample will come through `fly`), or given it back to the record. */
  piloted(on: boolean): void {
    this.live = on;
    if (this.globe) this.globe.lands = this.globe.working = null;
    this.times = {};
    this.events = {};
    this.holding = new Set();
    this.sample = null;
    this.hand = { pitch: 0, yaw: 0, roll: 0 };
  }

  /** A sample of the flight being flown, with its state when it is the flight's own instant (not a look back). */
  fly(sample: LiveSample, state: VehicleState | null, news?: DeckNews): void {
    this.sample = sample;
    if (news) {
      if (news.times) this.events = news.times;
      if (news.hand) this.hand = { ...news.hand };
      if (news.holds) this.holding = news.holds;
    }
    if (!state) return;
    // (what has left, on the machine: the plan's tower, booster and pack by what each is; only a ballistic deck has a state)
    const roles = ballisticOf(this.flight.plan!);
    const mark = (key: Signal, at: number | null | false): void => {
      if (at === null || at === false) delete this.times[key];
      else if (this.times[key] === undefined || at < this.times[key]) this.times[key] = at;
    };
    mark('tower', hasLeft(state.craft, roles.tower) && state.t);
    mark('separated', hasLeft(state.craft, roles.booster.id) && state.t);
    mark('retro', state.retroAt);
    mark('retropack', hasLeft(state.craft, roles.pack) && state.t);
    mark('entry', state.enteredAt);
    mark('drogue', state.drogueAt);
    mark('main', state.mainAt);
    mark('abort', state.abortAt);
    this.hand = { pitch: state.controls.pitch, yaw: state.controls.yaw, roll: state.controls.roll };
  }

  /** The record's run: when each thing happened, once. */
  private recorded: {
    samples: readonly Sample[];
    times: Partial<Record<Signal, number>>;
    events?: Readonly<Record<string, number>>;
  } | null = null;
  private record(): {
    samples: readonly Sample[];
    times: Partial<Record<Signal, number>>;
    events?: Readonly<Record<string, number>>;
  } | null {
    // the record's run (sim/run.ts `recordOf`, the same run the scene shows): its samples, when each signal came on, and the
    // instants of the record's events
    if (!this.recorded && this.flight.site) {
      const sited = { ...this.flight, site: this.flight.site };
      const run = recordOf(sited);
      if (run && this.flight.plan)
        this.recorded = { samples: run.samples, times: signalsOf(this.flight.plan, run), events: recordTimes(run.events) };
    }
    return this.recorded;
  }

  /** The exposure the frame is drawn at, which the lights are held against (`exposed`). */
  private exposure = DAY_EXPOSURE;

  /**
   * The frame is drawn at `exposure` (Stage.expose, whenever it changes): the cabin's own lamps are held against it at
   * once. Read in `step` as the frame began, it was the frame before's, and the eye adapts to what is in view: a frame
   * drawn from a pose after a step of the eye had the lamps of the step's exposure (test:frozen, "step", by night, the
   * white room round the capsule a level out).
   */
  exposed(exposure: number): void {
    if (exposure === this.exposure) return;
    this.exposure = exposure;
    const held = this.held();
    for (const l of this.lights) l.light.intensity = l.base * held * l.lit;
  }

  /**
   * The cabin's own lamps read the same whatever the exposure outside has gone to: turned down as the eye opens at
   * dusk, and up when it has closed against sunlit cloud or the Earth from space.
   */
  private held(): number {
    return THREE.MathUtils.clamp(DAY_EXPOSURE / Math.max(this.exposure, 1e-3), 0.15, 8);
  }

  /**
   * Once a frame: read the flight at the clock's instant (`t` seconds from liftoff, `jdUT` the day), move what moves
   * toward it over `dt` seconds of the page's time, and hold the lights against the exposure (`exposed`).
   */
  step(dt: number, t: number, jdUT: number): void {
    const record = this.live ? null : this.record();
    const sample = this.live ? this.sample : record ? shownAt(record.samples, t) : null;
    const lifted = sample ? sample.t > 0 && (this.live || t > 0) : false;
    const r: Readings = {};
    if (sample) {
      r.altitude = sample.altitude;
      r.descent = Math.max(0, -sample.groundSpeed * Math.sin(THREE.MathUtils.degToRad(sample.groundClimb)));
      r.g = sample.g;
    }
    r.elapsed = Math.max(0, sample && this.live ? sample.t : t);
    const site = this.flight.site;
    if (site) r.timeOfDay = ((((jdUT + 0.5 + site.zone.utcOffset / 24) % 1) + 1) % 1) * 86400;
    this.attitude(r, sample?.t ?? t);
    const left = (sample as LiveSample | null)?.rcs?.left;
    const supplies = this.flight.plan?.craft[0]?.rigid?.capsule.rcs?.supplies ?? [];
    supplies.forEach((s, i) => {
      r[`supply${i}`] = left?.[i] !== undefined ? left[i]! / s.propellant.value : 1;
    });
    this.readings = r;
    // (an exhibit is not powered: nothing it would tell has happened, and it is not on a pad waiting to go)
    this.signals = site ? signalsAt(this.live ? this.times : (record?.times ?? {}), sample?.t ?? t, lifted) : {};

    // (an orbital flight's events: the deck's run's while it is flown, the record's otherwise)
    const events = this.live ? this.events : (record?.events ?? {});
    const at = sample?.t ?? t;
    let moved = false;
    if (site && this.attitudeBalls.length && r.pitch !== undefined && r.roll !== undefined && r.yaw !== undefined) {
      const rad = Math.PI / 180;
      this.indicatorAngles.set(-r.pitch * rad, -r.yaw * rad, -r.roll * rad, 'ZYX');
      for (const ball of this.attitudeBalls) {
        this.indicatorTurn.setFromEuler(this.indicatorAngles).premultiply(ball.home);
        if (1 - Math.abs(ball.node.quaternion.dot(this.indicatorTurn)) > 1e-10) {
          ball.node.quaternion.copy(this.indicatorTurn);
          moved = true;
        }
      }
    }
    const k = dt > 0 ? 1 - Math.exp(-dt / NEEDLE_TAU) : 1;
    for (const n of this.needles) {
      const reading = n.reads ? r[n.reads as keyof Readings] : n.history ? historyAt(n.history, events, at) : n.value;
      const value = reading === undefined ? n.rest : n.reads ? reading / n.per : reading;
      n.goal = n.drum ? drumAt(value, n.place, n.drum) : scaleAt(n.turn ?? n.slide ?? [], value, n.wrap);
      // (the first reading is stood on, not eased to: and the node is put there, or it stays where it was built)
      const first = Number.isNaN(n.now);
      if (first) n.now = n.goal;
      // (what goes round goes the short way: a heading through north, a wheel from nine to nought)
      const round = n.drum ?? (n.turn && n.wrap ? 2 * Math.PI : 0);
      let by = n.goal - n.now;
      if (round) by -= Math.round(by / round) * round;
      if (!first && Math.abs(by) < 1e-5) continue;
      n.now += n.drum ? by : by * k;
      moved = true;
      if (n.drum) n.node.quaternion.copy(n.home).multiply(q.setFromAxisAngle(AXIS_X, (n.now / n.drum) * 2 * Math.PI));
      else if (n.turn) n.node.quaternion.copy(n.home).multiply(q.setFromAxisAngle(AXIS_Y, n.now - scaleAt(n.turn, n.rest, n.wrap)));
      else if (n.slide) n.node.position.copy(n.at).add(v.set(n.now - scaleAt(n.slide, n.rest), 0, 0).applyQuaternion(n.home));
    }
    const happened = (id: string | undefined): boolean => id !== undefined && at >= (events[id] ?? Infinity);
    // (a lamp of the globe's mode is lit while its mode is on, if the instrument is powered: an exhibit's is not)
    const mode = this.globeSwitch?.at ?? 0;
    for (const lamp of this.lamps) {
      // (a lamp that shows nothing simulated stays dark)
      const lit =
        lamp.mode !== undefined && site && lamp.mode === mode
          ? 1
          : !lamp.shows
            ? 0
            : lamp.shows.startsWith('event:')
              ? happened(lamp.shows.slice(6)) && !happened(lamp.until)
                ? 1
                : 0
              : this.signals[lamp.shows as Signal]
                ? 1
                : 0;
      if (lit === lamp.lit) continue;
      lamp.lit = lit;
      moved = true;
      for (const mesh of lamp.meshes)
        for (const material of new Set([mesh.userData.real, mesh.material] as (THREE.MeshStandardMaterial | undefined)[])) {
          if (!material?.emissive) continue;
          material.emissive.copy(lamp.colour);
          material.emissiveMap = material.map;
          material.emissiveIntensity = lit ? LAMP_LIT : 0;
          material.needsUpdate = true;
        }
    }
    const s = this.stick;
    const sd = this.def.stick;
    if (s && sd) {
      v.set(this.hand.pitch, this.hand.roll, this.hand.yaw);
      if (v.distanceToSquared(s.now) > 1e-8) {
        s.now.lerp(v, dt > 0 ? 1 - Math.exp(-dt / 0.06) : 1);
        s.node.quaternion.copy(s.home);
        for (const [axis, amount] of [
          [sd.pitch, s.now.x],
          [sd.roll, s.now.y],
          [sd.yaw, s.now.z],
        ] as const)
          s.node.quaternion.multiply(q.setFromAxisAngle(v.set(...axis).normalize(), amount * sd.throw));
        moved = true;
      }
    }
    // the switches' levers go over to where each stands: where a hand threw it, or as the flight deck's state has it (the
    // manual orientation's switch thrown once the hands are free)
    for (const s of this.switches) {
      if (!s.node) continue;
      const goal = s.throws[this.standing(s)] ?? 0;
      if (Math.abs(goal - s.now) < 1e-4) continue;
      s.now += (goal - s.now) * (dt > 0 ? 1 - Math.exp(-dt / SWITCH_TAU) : 1);
      if (Math.abs(goal - s.now) < 1e-3) s.now = goal;
      s.node.quaternion.copy(s.home).multiply(q.setFromAxisAngle(AXIS_X, s.now));
      moved = true;
    }
    // the globe: the point its mode shows under its cross, the way the spacecraft goes over it up the board (gauges.ts
    // globeTurn): the point under it now, or where a descent begun now would bring it down (`landed`)
    this.wall += dt;
    const gl = this.globe;
    if (gl && sample) {
      const shown = gl.modes[mode]?.shows === 'landing' ? (this.landed(sample) ?? sample) : sample;
      const turn = globeTurn(shown.r, shown.v, shown.t, frameOf(this.flight));
      if (turn) {
        q.set(...turn);
        if (1 - Math.abs(q.dot(gl.turn)) > 1e-12) {
          gl.turn.copy(q);
          gl.node.quaternion.copy(gl.home).multiply(q);
          moved = true;
        }
      }
    }
    const earth = this.host.earth?.() ?? null;
    if (earth !== this.earth.value) {
      this.earth.value = earth;
      moved = true;
    }
    for (let i = this.worked.length - 1; i >= 0; i--) {
      const w = this.worked[i]!;
      w.t += dt / WORK_SECONDS;
      // out and back: a ring pulled and let go, a button pressed and released
      w.node.position.copy(w.home).addScaledVector(w.by, Math.sin(Math.PI * Math.min(1, w.t)));
      if (w.t >= 1) this.worked.splice(i, 1);
      moved = true;
    }
    const held = this.held();
    // (a tube strikes and dies in a few hundredths of a second: quick, and still no step)
    const strike = dt > 0 ? 1 - Math.exp(-dt / LAMP_TAU) : 1;
    // (how much of the lamps' strength is lit, each lamp's share of it, and in what colour, as the shaded surfaces read them: shade.ts)
    let all = 0;
    let power = 0;
    v.set(0, 0, 0);
    for (const l of this.lights) {
      if (l.lit !== l.goal) {
        l.lit += (l.goal - l.lit) * strike;
        if (Math.abs(l.goal - l.lit) < 1e-3) l.lit = l.goal;
        moved = true;
      }
      l.light.intensity = l.base * held * l.lit;
      all += l.base * l.lit;
      power += l.base;
      // (as a change from the lamp's own colour: lamps lit as built tint nothing)
      v.x += (l.base * l.lit * l.tint.r) / Math.max(l.colour.r, 1e-3);
      v.y += (l.base * l.lit * l.tint.g) / Math.max(l.colour.g, 1e-3);
      v.z += (l.base * l.lit * l.tint.b) / Math.max(l.colour.b, 1e-3);
    }
    const lit = power > 0 ? all / power : 1;
    // each lamp's share of the strength lit, by its channel of the shade (with none lit, of the whole: it is not read then)
    const shares = SHARES.set(0, 0, 0);
    this.lights.slice(0, 3).forEach((l, i) => shares.setComponent(i, l.base * (all > 0 ? l.lit : 1)));
    const sum = shares.x + shares.y + shares.z;
    if (sum > 0) shares.divideScalar(sum);
    else shares.set(1 / 3, 1 / 3, 1 / 3);
    // the lit lamps' colour, brightest channel at one, taken as far toward it as they are lit; white with none lit
    const brightest = Math.max(v.x, v.y, v.z, 1e-9);
    const tint = TINT.setRGB(1, 1, 1);
    if (all > 0) tint.lerp(TINT_TO.setRGB(v.x / brightest, v.y / brightest, v.z / brightest), lit);
    const sh = this.shading;
    if (lit !== sh.lit.value || !tint.equals(sh.tint.value) || !shares.equals(sh.lamps.value)) {
      sh.lit.value = lit;
      sh.tint.value.copy(tint);
      sh.lamps.value.copy(shares);
      for (const m of this.inside) m.aoMapIntensity = shaded(m, this.open, lit);
      for (const f of this.fittings) f.material.emissiveIntensity = f.glow * (this.lights[f.of]?.lit ?? lit);
    }
    // The periscope shows the outside as far as its objective is out: nothing until the lens is clear of its door,
    // all of it from a little before it stands out. Drawn in, the objective looks at the dark behind its door.
    const sc = this.scope;
    if (sc?.mechanism) {
      const out = sc.held ?? travelAt(sc.mechanism, sample?.t ?? t);
      const sees = THREE.MathUtils.smoothstep(out, SCOPE_CLEAR, SCOPE_OUT);
      if (sees !== sc.sees) {
        if (sees > 0 && sc.sees === 0) sc.owed = 1; // (its faces were not drawn while it saw nothing)
        sc.sees = sees;
        if (this.aboard) sc.material.uniforms.uOn!.value = sees;
        moved = true;
      }
    }
    this.seen();
    if (this.aboard && this.probe.owed > 0) moved = true; // (a frame, so the next window is looked out of)
    // (the vehicle has turned since its faces were drawn: frames are asked for until each has been drawn again, so a
    // picture is not left half from the old attitude while the clock is stopped)
    if (sc && this.aboard && sc.sees) {
      if (1 - Math.abs(sc.turned.dot(this.group.quaternion)) > 1e-12) {
        sc.turned.copy(this.group.quaternion);
        sc.stale = 2 * AROUND.length + 1;
      }
      if (sc.stale > 0) moved = true;
    }
    // the windows' light and the screen's: toward what was last seen outside each, and out when nobody is aboard
    const ease = dt > 0 ? 1 - Math.exp(-dt / 0.35) : 1;
    for (const g of this.glows) {
      if (!this.aboard) g.goal.setRGB(0, 0, 0);
      if (Math.abs(g.light.color.r - g.goal.r) + Math.abs(g.light.color.g - g.goal.g) + Math.abs(g.light.color.b - g.goal.b) > 1e-4) {
        g.light.color.lerp(g.goal, ease);
        moved = true;
      }
    }
    if (moved) this.host.redraw();
  }

  /**
   * Where a descent begun at the sample's instant would come down (`LandingFinder`), for the globe's landing-place mode.
   * Working it out is a flight flown down (some 20 ms), so it is done again only every `LAND_EVERY` seconds of the flight
   * and at most every `LAND_WAIT` of the page's (at once when the clock jumps); between, the last answer is carried round
   * by the arc the spacecraft has flown since it was asked for, and later by as long: what the instrument itself did, by a
   * fixed arc, all the time. Null: nothing to show (no finder, or it would not come down).
   */
  private landed(s: { t: number; r: Vec3; v: Vec3 }): { t: number; r: Vec3; v: Vec3 } | null {
    const gl = this.globe!;
    if (this.landing === undefined) this.landing = this.host.landing !== undefined ? this.host.landing : burnNow(this.flight);
    if (!this.landing) return null;
    let c = gl.lands;
    const since = c ? s.t - c.from.t : Infinity;
    const due = !c || since < 0 || since > LAND_EVERY;
    if (due && !gl.working && (!c || Math.abs(since) > LAND_JUMP || this.wall - c.wall > LAND_WAIT)) {
      const from = { t: s.t, r: [...s.r] as Vec3, v: [...s.v] as Vec3 };
      let to: Landing | LandingJob | null = null;
      try {
        to = this.landing(from);
      } catch (e) {
        console.warn('cabin.ts: where a descent begun now would come down could not be worked out:', e);
      }
      if (to && 'run' in to) gl.working = { from, job: to, wall: this.wall };
      else c = gl.lands = { from, to, wall: this.wall };
    }
    // a landing being worked out: a slice of it a frame (sim/predict.ts `Predictor.run`), the last answer shown meanwhile
    const working = gl.working;
    if (working) {
      let done = true;
      let to: Landing | null = null;
      try {
        done = working.job.run(LAND_SLICE);
        if (done) to = working.job.result;
      } catch (e) {
        console.warn('cabin.ts: where a descent begun now would come down could not be worked out:', e);
      }
      if (done) {
        c = gl.lands = { from: working.from, to, wall: working.wall };
        gl.working = null;
      } else this.host.redraw();
    }
    const to = c?.to;
    if (!c || !to) return null;
    if (to.begun) return to;
    // the arc flown since: about the orbit's pole, from where it was asked for to where it is
    const r0 = v.set(...c.from.r);
    const pole = new THREE.Vector3(...c.from.v).cross(r0).negate().normalize();
    const r1 = new THREE.Vector3(...s.r);
    const arc = Math.atan2(r0.clone().cross(r1).dot(pole), r0.dot(r1));
    const turned = (p: Vec3): Vec3 => new THREE.Vector3(...p).applyAxisAngle(pole, arc).toArray() as Vec3;
    return { t: to.t + (s.t - c.from.t), r: turned(to.r), v: turned(to.v) };
  }

  /** The three angles and their rates, read off the model as the scene has it. */
  private attitude(r: Readings, t: number): void {
    const g = this.group;
    const nose = v.set(0, 1, 0).applyQuaternion(g.quaternion).toArray();
    const head = v
      .set(...(this.def.overhead ?? [0, 0, 1]))
      .applyQuaternion(g.quaternion)
      .toArray();
    const up = this.host.upAt(g.position, new THREE.Vector3());
    // level along the bearing flown: the site's +X is its stated bearing, +Z a quarter turn clockwise of it
    const bearing = THREE.MathUtils.degToRad(
      bearingOf(this.flight.plan, this.flight.site?.latitude?.value) - (this.flight.site?.bearingX.value ?? 0),
    );
    const a = attitudeOf(nose, head, up.toArray(), [Math.cos(bearing), 0, Math.sin(bearing)]);
    Object.assign(r, a);
    const dt = t - this.last.t;
    if (dt > 1e-4 && dt < 1) {
      const [x, y, z] = ratesOf(
        this.last.q.toArray() as [number, number, number, number],
        g.quaternion.toArray() as [number, number, number, number],
        dt,
      );
      this.rates.set(x, y, z);
    } else if (dt !== 0) this.rates.set(0, 0, 0);
    if (dt !== 0) {
      this.last.q.copy(g.quaternion);
      this.last.t = t;
    }
    // in the model's axes: the nose is +Y, the pilot's right +X, the top of his head +Z
    r.rollRate = this.rates.y;
    r.pitchRate = this.rates.x;
    r.yawRate = this.rates.z;
  }

  /** What the instruments read now: for a test, or a page that wants to say it. */
  get reading(): { readings: Readings; signals: Signals } {
    return { readings: this.readings, signals: this.signals };
  }

  /** What in the cabin a point of the scene is on (a pick's hit), if anything named. */
  thingAt(point: THREE.Vector3): CabinThing | null {
    const p = this.group.worldToLocal(v.copy(point));
    let best: CabinThing | null = null;
    let least = Infinity;
    for (const { thing, reach, at } of this.things) {
      const d = at.distanceTo(p) / reach;
      if (d < 1 && d < least) {
        least = d;
        best = thing;
      }
    }
    return best;
  }

  /** A control has been worked: it moves as its extras say (`pull` or `press`, metres along its own axis), out and back. */
  work(node: THREE.Object3D): void {
    const u = node.userData as { pull?: number; press?: number };
    const by = u.pull ?? (u.press !== undefined ? -u.press : 0);
    if (!by || this.worked.some((w) => w.node === node)) return;
    this.worked.push({ node, home: node.position.clone(), by: new THREE.Vector3(0, by, 0).applyQuaternion(node.quaternion), t: 0 });
  }

  /**
   * Draw what the periscope sees, as much of it as this frame is given: called when the scene is about to be drawn.
   * The camera is put where the objective is for it, so everything that is drawn round the eye (the ground's mesh,
   * the globe's) is drawn round the periscope's, two metres away.
   */
  see(): void {
    const s = this.scope;
    if (!s || !this.aboard) return;
    const { renderer, camera, scene } = this.host;
    const sky = this.host.sky();
    this.group.updateWorldMatrix(true, false);
    const eye = s.at.clone().applyMatrix4(this.group.matrixWorld);
    // the cube is laid along the periscope, whichever way the vehicle has turned: its far face looks down the axis,
    // which is all the high power needs, and the four round it are the rest of the field
    const axis = s.axis.clone().transformDirection(this.group.matrixWorld);
    const up = s.up.clone().transformDirection(this.group.matrixWorld);
    s.cube.quaternion.setFromRotationMatrix(m4.makeBasis(v.crossVectors(axis, up), up, axis.clone().negate()));
    const faces = s.cube.children as THREE.PerspectiveCamera[];
    if (s.cube.coordinateSystem !== renderer.coordinateSystem) {
      s.cube.coordinateSystem = renderer.coordinateSystem;
      s.cube.updateCoordinateSystem();
    }
    s.cube.position.set(0, 0, 0);
    s.cube.updateMatrixWorld(true);
    // which faces: all five when it is first looked through; then the far one every frame, and at the wide power one
    // of the four round it as well, in turn. The one behind the objective is never wanted.
    // Glanced at from the couch, where the screen is a hand's breadth on the page, it is one face a frame.
    s.next++;
    const round = AROUND[(s.next >> (this.watched ? 0 : 1)) % AROUND.length]!;
    // (drawn in, the objective sees nothing: no face is drawn for it)
    const todo: number[] = !s.sees
      ? []
      : s.owed
        ? [...AROUND, AHEAD]
        : this.watched
          ? s.power
            ? [AHEAD]
            : [AHEAD, round]
          : [s.next % 2 ? AHEAD : round];
    if (s.sees) s.owed = 0;
    if (s.stale > 0) s.stale--;
    const kept = {
      position: camera.position.clone(),
      target: renderer.getRenderTarget(),
      auto: renderer.autoClear,
      sky: { q: sky.camera.quaternion.clone(), fov: sky.camera.fov, aspect: sky.camera.aspect },
    };
    camera.position.copy(eye);
    renderer.autoClear = false;
    sky.camera.fov = 90;
    sky.camera.aspect = 1;
    sky.camera.updateProjectionMatrix();
    for (const f of faces) {
      // seen as far as the main view sees, and from an arm's length out (the capsule's own skin is nearer than that only at the door)
      f.near = Math.max(0.2, camera.near);
      f.far = Math.max(camera.far, 100);
      f.updateProjectionMatrix();
    }
    s.screen.visible = false; // (it shows the cube it would be drawn into)
    // (nor is the deck's predicted path out there to be seen through it)
    const over = (this.host.overlays?.() ?? []).filter((o) => o.visible);
    for (const o of over) o.visible = false;
    // every few frames one window (or the objective) is looked out of as well, very small, for the light it lets in
    const pr = this.probe;
    const due =
      pr.owed > 0
        ? this.glows[--pr.owed]!
        : this.glows.length && ++pr.turn % PROBE_EVERY === 0
          ? this.glows[(pr.turn / PROBE_EVERY) % this.glows.length]!
          : null;
    const dueFrom = due ? due.from.clone().applyMatrix4(this.group.matrixWorld) : null;
    const dueOut = due ? due.out.clone().transformDirection(this.group.matrixWorld) : null;
    this.host.draw(() => {
      if (due && dueFrom && dueOut) {
        pr.camera.position.copy(dueFrom).sub(eye);
        pr.camera.near = Math.max(0.2, camera.near);
        pr.camera.far = Math.max(camera.far, 100);
        pr.camera.updateProjectionMatrix();
        pr.camera.lookAt(v.copy(pr.camera.position).add(dueOut));
        pr.camera.updateMatrixWorld();
        const was = { fov: sky.camera.fov };
        sky.camera.fov = pr.camera.fov;
        sky.camera.updateProjectionMatrix();
        sky.camera.quaternion.copy(pr.camera.quaternion);
        sky.camera.updateMatrixWorld();
        renderer.setRenderTarget(pr.target);
        renderer.clear();
        renderer.render(sky.scene, sky.camera);
        renderer.clearDepth();
        renderer.render(scene, pr.camera);
        renderer.readRenderTargetPixels(pr.target, 0, 0, PROBE, PROBE, pr.pixels);
        let r = 0;
        let g = 0;
        let b = 0;
        for (let i = 0; i < pr.pixels.length; i += 4) {
          // (the Sun's own disc in a window would be a searchlight: what is this bright is taken for sky)
          r += Math.min(BRIGHTEST, THREE.DataUtils.fromHalfFloat(pr.pixels[i]!));
          g += Math.min(BRIGHTEST, THREE.DataUtils.fromHalfFloat(pr.pixels[i + 1]!));
          b += Math.min(BRIGHTEST, THREE.DataUtils.fromHalfFloat(pr.pixels[i + 2]!));
        }
        const k = ((due.screen ? s.sees : 1) * (WINDOW_GAIN * due.area)) / (PROBE * PROBE);
        due.goal.setRGB(r * k, g * k, b * k);
        sky.camera.fov = was.fov;
        sky.camera.updateProjectionMatrix();
      }
      for (const i of todo) {
        const face = faces[i]!;
        renderer.setRenderTarget(s.target, i);
        renderer.clear();
        sky.camera.quaternion.copy(face.getWorldQuaternion(q));
        sky.camera.updateMatrixWorld();
        renderer.render(sky.scene, sky.camera);
        renderer.clearDepth();
        renderer.render(scene, face);
      }
    });
    s.screen.visible = true;
    for (const o of over) o.visible = true;
    camera.position.copy(kept.position);
    camera.updateMatrixWorld();
    sky.camera.quaternion.copy(kept.sky.q);
    sky.camera.fov = kept.sky.fov;
    sky.camera.aspect = kept.sky.aspect;
    sky.camera.updateProjectionMatrix();
    renderer.autoClear = kept.auto;
    renderer.setRenderTarget(kept.target);
  }

  dispose(): void {
    this.probe.target.dispose();
    this.scope?.target.dispose();
    this.scope?.material.dispose();
    this.scope?.ring?.dispose();
  }
}

/** A cube camera's faces, as three orders them: the one that looks along its -Z, and the four round that. */
const AHEAD = 5;
const AROUND = [0, 1, 2, 3];

/** How much of the sky's light and reflection is left on what is indoors: a little comes in at the windows. */
const INDOORS = 0.1;
/** How much of that shading is kept while the model is cut open to the day. */
const OPENED = 0.45;
/**
 * How far a material indoors is shaded. Metal is shaded less: it is seen by what it mirrors, and with nothing left to
 * mirror an aluminised suit is black. (What it mirrors is the sky, dimmed, standing in for a cabin it cannot see: so
 * with the cabin's own lights out, `lit` 0, it is shaded nearly as far as paint is, or every lever shines in the dark.)
 */
function shaded(m: THREE.MeshStandardMaterial, opened: boolean, lit: number): number {
  return (opened ? OPENED : 1) * (m.metalness > 0.3 ? 0.55 + 0.37 * (1 - lit) : 1);
}
/** How near the eye must be for the inside to be drawn through a closed shell, metres: a 25 cm port is then a dozen pixels and more. */
const NEAR = 30;
/** From how near the inside's pictures are sent to the GPU (`send`), metres: a second or two of flying in before NEAR. */
const COMING = 60;

/** The pictures a mesh's materials carry. */
function picturesOf(mesh: THREE.Mesh): THREE.Texture[] {
  const found: THREE.Texture[] = [];
  for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
    for (const value of Object.values(m)) {
      const t = value as THREE.Texture | null;
      if (t?.isTexture && (t.image as { width?: number } | null)?.width) found.push(t);
    }
  return found;
}
/**
 * How much a window's light is made of: the radiance seen through it times its area would be its strength if the
 * cabin's own lamps were as dim beside daylight as real ones are. They are not (they are set by eye to read at the
 * day's exposure), so the windows are raised by as much: chosen by eye, like the lamps.
 */
const WINDOW_GAIN = 9;
/** Pixels along the little picture taken out of each window for its light, how many drawn frames between one and the next, and the brightest a pixel of it counts for. */
const PROBE = 8;
const PROBE_EVERY = 8;
const BRIGHTEST = 1;
/** A lit lamp's own brightness (emissive, against the scene's exposure). */
const LAMP_LIT = 1.6;
/** The exposure the cabin's lights are set for: a day's on the pad. Away from it they are turned down or up by as much, so the cabin reads the same. */
const DAY_EXPOSURE = 1;
/** How far out a periscope's objective must be before its screen shows anything (its lens is then clear of its door), and to show it all. */
const SCOPE_CLEAR = 0.45;
const SCOPE_OUT = 0.85;
/** How quickly a lamp comes on or goes out, and how quickly a switch's lever goes over, seconds. */
const LAMP_TAU = 0.035;
const SWITCH_TAU = 0.03;
/** How long a worked control takes to go out and come back, seconds. */
const WORK_SECONDS = 0.45;
/**
 * The globe's landing place (`Cabin.landed`) is worked out again after this many seconds of the flight, waiting at least
 * this many of the page's between one and the next, unless the clock has jumped by more than the last, seconds.
 */
const LAND_EVERY = 30;
/** How long a frame works at it, ms (Predictor.run's budget: a phone's frame keeps room for everything else). */
const LAND_SLICE = 1.5;
const LAND_WAIT = 0.5;
const LAND_JUMP = 600;

/** Whether `o` is still under `root`. */
function within(o: THREE.Object3D, root: THREE.Object3D): boolean {
  for (let p: THREE.Object3D | null = o; p; p = p.parent) if (p === root) return true;
  return false;
}
