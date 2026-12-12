import { prefs } from '../app/prefs.ts';
import { type Quat, turn } from '../sim/rigid.ts';
import { type EarthFrame, LIFTOFF } from '../world/earthframe.ts';
import { cross, DEG, dot, enuAxes, length, scale, sub, unit, type Vec3 } from '../world/frames.ts';
import { is, isTyping, modified } from '../util/keys.ts';
import { Scope } from '../util/scope.ts';

/**
 * The navball: the vehicle's attitude against the local horizon, and on it the directions that
 * matter to whoever is flying: where it is going (prograde) and the opposite, the orbit's radial
 * and normal directions, and where guidance wants the nose.
 *
 * The ball is the sphere of directions round the vehicle, fixed to the ground under it: north,
 * east and down at the place below (the ellipsoid's normal there, so "level" is the plumb line's
 * level). It is seen from inside, from the middle, looking along the nose: what is at the middle
 * of the disc is where the nose points, a direction to the pilot's right is to the right of it,
 * and the half of the sphere behind is not seen. So the ball turns the opposite way to the
 * vehicle, as an attitude indicator does.
 *
 * The pilot's axes are the body's (sim/vehicle.ts): forward is +X, the nose; up is +Z, which on
 * the pad points against the launch azimuth; right is -Y. So as the stack tips downrange the
 * horizon comes up from the bottom of the ball with the sky above it, and the keys read as an
 * aeroplane's do: W tips the nose toward the bottom of the ball, A swings it left.
 *
 * `ballOf` is the whole of the mathematics and draws nothing. The frame of its inputs is the
 * simulator's: Earth-centred and not turning, its axes the Earth's at liftoff, `t` seconds on.
 */

/** A direction on the ball: x to the right and y up on the disc, z toward the nose (seen when positive). A unit vector. */
export type OnBall = Vec3;

export interface Ball {
  /** The pilot's right, up and forward, in the frame that does not turn: the rows that take a direction onto the ball. */
  right: Vec3;
  up: Vec3;
  forward: Vec3;
  /** North, east and straight up at the place under the vehicle, on the ball. */
  north: OnBall;
  east: OnBall;
  zenith: OnBall;
  /** Where the nose points: degrees clockwise from north, and degrees above the level. Straight up or down, the heading is the way the nose would go if pitched forward. */
  heading: number;
  pitch: number;
  /** How far the pilot's up is rolled from the plumb line's, degrees: positive is right side down. 0 with the nose straight up or down. */
  roll: number;
  /** Through the air that turns with the Earth (Earth-fixed): the speed, m/s, and the ways it is going and coming from. Null when standing still. */
  surface: { speed: number; prograde: OnBall | null; retrograde: OnBall | null };
  /** In the frame that does not turn (space-fixed): the same, with the orbit's own directions: radial is at right angles to the motion in the orbit's plane, out away from the Earth; normal is the orbit's axis (north of an eastward orbit). */
  orbit: {
    speed: number;
    prograde: OnBall | null;
    retrograde: OnBall | null;
    radialOut: OnBall | null;
    radialIn: OnBall | null;
    normal: OnBall | null;
    antinormal: OnBall | null;
  };
  /** Where guidance wants the nose, if it was given. */
  target: OnBall | null;
}

const X: Vec3 = [1, 0, 0];
const Y: Vec3 = [0, 1, 0];
const Z: Vec3 = [0, 0, 1];
const SPIN: Vec3 = LIFTOFF.spin;
const flip = (v: OnBall | null): OnBall | null => (v ? scale(v, -1) : null);
/** What the ball reads of a vehicle that is down: nought, going nowhere. */
const STILL = { speed: 0, prograde: null, retrograde: null } as const;

/**
 * The ball for a state: position and velocity in the flight's frame (world/earthframe.ts: fixed at liftoff unless given),
 * the attitude (body to that frame) and seconds from liftoff. `target` is a direction in the same frame.
 */
export function ballOf(r: Vec3, v: Vec3, attitude: Quat, t: number, target?: Vec3 | null, frame: EarthFrame = LIFTOFF): Ball {
  const forward = turn(attitude, X);
  const right = scale(turn(attitude, Y), -1);
  const up = turn(attitude, Z);
  const on = (d: Vec3): OnBall => [dot(d, right), dot(d, up), dot(d, forward)];
  // the ground's axes under the vehicle, carried into the frame that does not turn
  const axes = enuAxes(frame.place(r, t));
  const north = on(frame.toInertial(axes.north, t));
  const east = on(frame.toInertial(axes.east, t));
  const zenith = on(frame.toInertial(axes.up, t));

  const pitch = Math.asin(Math.max(-1, Math.min(1, zenith[2]))) / DEG;
  // the nose's bearing; straight up or down it has none, and the way the pilot's feet point (where pitching forward takes it) stands in
  const level = Math.hypot(north[2], east[2]);
  const bearing = level > 2e-3 ? Math.atan2(east[2], north[2]) : Math.atan2(-east[1], -north[1]);
  const heading = (((bearing / DEG) % 360) + 360) % 360;
  const roll = Math.hypot(zenith[0], zenith[1]) > 1e-6 ? Math.atan2(-zenith[0], zenith[1]) / DEG : 0;

  const going = (velocity: Vec3): OnBall | null => (length(velocity) > 0.5 ? on(unit(velocity)) : null);
  const wind = sub(v, cross(SPIN, r));
  const prograde = going(v);
  // the orbit's axis, and what is left of "away from the Earth" at right angles to the motion
  const h = cross(r, v);
  const turning = length(h) > 1e-3 * length(r) && prograde !== null;
  const normal = turning ? on(unit(h)) : null;
  const radialOut = turning ? on(unit(cross(v, h))) : null;
  return {
    right,
    up,
    forward,
    north,
    east,
    zenith,
    heading,
    pitch,
    roll,
    surface: { speed: length(wind), prograde: going(wind), retrograde: flip(going(wind)) },
    orbit: {
      speed: length(v),
      prograde,
      retrograde: flip(prograde),
      radialOut,
      radialIn: flip(radialOut),
      normal,
      antinormal: flip(normal),
    },
    target: target ? on(unit(target)) : null,
  };
}

/** The point of the ball at a bearing and a height above the level, radians. */
export function ballPoint(ball: Pick<Ball, 'north' | 'east' | 'zenith'>, bearing: number, elevation: number): OnBall {
  const [c, s] = [Math.cos(elevation), Math.sin(elevation)];
  const [n, e] = [c * Math.cos(bearing), c * Math.sin(bearing)];
  return [
    n * ball.north[0] + e * ball.east[0] + s * ball.zenith[0],
    n * ball.north[1] + e * ball.east[1] + s * ball.zenith[1],
    n * ball.north[2] + e * ball.east[2] + s * ball.zenith[2],
  ];
}

// ---------------------------------------------------------------------------------------------
// The instrument: a canvas for the ball (an orthographic drawing of its lines, at the screen's own
// density) with the markers laid over it as elements, each with its name. It is drawn only when
// the attitude has changed by enough to see, and not at all while it is tucked away or the flight
// deck is empty.

export type Frame = 'surface' | 'orbit';

/** What the instrument reads: the flight deck (cockpit.ts), or anything that shows samples the same way. */
export interface NavSource {
  readonly active: boolean;
  /** The frame its samples are in (world/earthframe.ts). */
  readonly frame: EarthFrame;
  listen(fn: (sample: NavSample, live: unknown) => void): void;
}
export interface NavSample {
  t: number;
  r: Vec3;
  v: Vec3;
  attitude: Quat;
  centre?: Vec3;
  /** At the run's end, on the ground or in the sea: standing still on the turning Earth, in no orbit (the orbital deck says so; a ballistic sample is `landed`). */
  down?: boolean;
  landed?: boolean;
  /** Its launch vehicle's engines burning (fly.ts `Doing`): what guidance has to steer with. */
  powered?: boolean;
  /** The attitude jets' propellant, kg, where they are hardware (sim/attitude.ts): what is left of what they held. */
  gas?: { left: number; full: number };
}

const SVG = (body: string, box = '0 0 24 24'): string =>
  `<svg viewBox="${box}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
/** The markers: a class, what it is called, and its sign. Prograde is a circle with three ticks and retrograde a circle with a cross, as flight instruments have them. */
const MARKS = {
  prograde: [
    'Prograde: the way it is going',
    SVG('<circle cx="12" cy="12" r="5"/><path d="M12 7V2M7 12H2M17 12h5"/><circle cx="12" cy="12" r="0.6" fill="currentColor"/>'),
  ],
  retrograde: [
    'Retrograde: the way it has come from',
    SVG('<circle cx="12" cy="12" r="5"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7M12 7V2M7.7 14.5L3.3 17M16.3 14.5l4.4 2.5"/>'),
  ],
  radialOut: [
    'Radial out: away from the Earth, at right angles to the motion',
    SVG(
      '<circle cx="12" cy="12" r="4.5"/><path d="M15.2 8.8L19 5M8.8 8.8L5 5M15.2 15.2L19 19M8.8 15.2L5 19"/><circle cx="12" cy="12" r="0.6" fill="currentColor"/>',
    ),
  ],
  radialIn: [
    'Radial in: toward the Earth, at right angles to the motion',
    SVG('<circle cx="12" cy="12" r="6.5"/><path d="M7.4 7.4l2.6 2.6M16.6 7.4L14 10M7.4 16.6L10 14M16.6 16.6L14 14"/>'),
  ],
  normal: [
    "Normal: the orbit's axis, north of an eastward orbit",
    SVG('<path d="M12 4.5l7 12H5z"/><circle cx="12" cy="12.5" r="0.6" fill="currentColor"/>'),
  ],
  antinormal: [
    "Antinormal: against the orbit's axis",
    SVG(
      '<path d="M12 19.5l7-12H5z"/><path d="M12 19.5V23M5 7.5L2.5 5M19 7.5L21.5 5"/><circle cx="12" cy="11.5" r="0.6" fill="currentColor"/>',
    ),
  ],
  target: [
    'Flight director: where the record’s guidance points the nose now (with your trim while it flies): put the nose on it to fly the mission as intended',
    SVG('<path d="M5 9V5h4M15 5h4v4M19 15v4h-4M9 19H5v-4"/><path d="M12 9v6M9 12h6"/>'),
  ],
} as const;
type Mark = keyof typeof MARKS;

/** The ball's colours: the sky and the ground as flat tones, lines in the page's ink. */
const SKY = '#2f7fc4';
const GROUND = '#77502c';
const INK = '#f3efe6';
const POINTS = ['N', '30', '60', 'E', '120', '150', 'S', '210', '240', 'W', '300', '330'];

export class Navball {
  private readonly root: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly rcs: HTMLElement;
  private readonly marks = new Map<Mark, HTMLElement>();
  /** What it hangs on the window and the frame (util/scope.ts): let go of with the page it is on. */
  private readonly scope = new Scope();
  private readonly cells = new Map<string, HTMLElement>();
  private readonly source: NavSource;
  private readonly watchers: ((frame: Frame) => void)[] = [];
  private mode: Frame = prefs.get('orbitFrame') ? 'orbit' : 'surface';
  private tucked = prefs.get('navballTucked');
  /** The sample last given, and what the ball was last drawn from. */
  private last: NavSample | null = null;
  private drawn: number[] = [];
  private size = 0;
  private cssWidth = 0;
  /** Where guidance wants the nose at a sample, or null: given by the page, which knows the flight deck. */
  target: (s: NavSample) => Vec3 | null = () => null;
  /** Something of another's to show beside the ball (the predicted path's figures). */
  readonly aside: HTMLElement;

  /** `parent` is the flight deck's own panel: the ball stands on its top edge. `button` is the deck's switch for it, if it has one. */
  constructor(parent: HTMLElement, source: NavSource, button?: HTMLElement | null) {
    this.source = source;
    const root = (this.root = document.createElement('div'));
    root.className = 'navball';
    const mark = (id: Mark): string => `<i class="nav-mark nav-${id}" data-mark="${id}" title="${MARKS[id][0]}" hidden>${MARKS[id][1]}</i>`;
    root.innerHTML = `
      <button class="navball-tuck" data-nav="tuck" aria-label="Show or hide the navball" aria-expanded="true" title="Tuck the navball away, or bring it back (I)"><span>Navball</span><i class="chevron"></i></button>
      <div class="navball-side navball-read">
        <button data-nav="mode" title="Which speed the markers show: over the turning Earth (Surface) or in the frame that does not turn (Orbit) (O)"><kbd>O</kbd> <b data-cell="mode"></b></button>
        <p class="navball-speed" title="Speed in that frame"><b data-cell="speed">0</b><i>m/s</i></p>
        <p class="navball-att"><span title="Where the nose points, degrees from north">HDG <b data-cell="heading">–</b></span><span title="The nose above the level">PIT <b data-cell="pitch">–</b></span><span title="Roll: positive is right side down">ROL <b data-cell="roll">–</b></span></p>
        <p class="navball-rcs" title="The attitude jets' propellant left, of what they held" hidden>RCS <b data-cell="rcs">–</b></p>
      </div>
      <div class="navball-ball" role="img" aria-label="Attitude ball">
        <canvas></canvas>
        ${(Object.keys(MARKS) as Mark[]).map(mark).join('')}
        <i class="nav-nose" title="The nose: where the vehicle points">${SVG('<path d="M3 12h9M28 12h9M12 12l8 7 8-7"/><circle cx="20" cy="12" r="1.1" fill="currentColor"/>', '0 0 40 24')}</i>
      </div>
      <div class="navball-side navball-aside"></div>`;
    parent.append(root);
    this.canvas = root.querySelector('canvas')!;
    this.ctx = this.canvas.getContext('2d');
    this.rcs = root.querySelector<HTMLElement>('.navball-rcs')!;
    this.aside = root.querySelector('.navball-aside')!;
    for (const el of root.querySelectorAll<HTMLElement>('[data-cell]')) this.cells.set(el.dataset.cell!, el);
    for (const el of root.querySelectorAll<HTMLElement>('[data-mark]')) this.marks.set(el.dataset.mark as Mark, el);
    root.addEventListener('click', (e) => {
      const what = (e.target as HTMLElement).closest<HTMLElement>('[data-nav]')?.dataset.nav;
      if (what === 'tuck') this.tuck(!this.tucked);
      if (what === 'mode') this.setFrame(this.mode === 'surface' ? 'orbit' : 'surface');
      (document.activeElement as HTMLElement | null)?.blur?.(); // or Space, the next event's key, would press it again
    });
    button?.addEventListener('click', () => this.tuck(!this.tucked));
    this.button = button ?? null;
    this.scope.on(window, 'keydown', (e) => {
      const typing = isTyping(e);
      if (!source.active || e.repeat || modified(e) || typing) return;
      if (is(e, 'navball.show')) this.tuck(!this.tucked);
      if (is(e, 'navball.frame')) this.setFrame(this.mode === 'surface' ? 'orbit' : 'surface');
    });
    this.scope
      .observer(() => {
        this.cssWidth = this.canvas.clientWidth;
        this.draw(true);
      })
      .observe(this.canvas);
    source.listen((s) => {
      this.last = s;
      this.draw(false);
    });
    this.tuck(this.tucked, false);
    this.setFrame(this.mode, false);
  }

  private readonly button: HTMLElement | null;

  /** Surface or Orbit: which velocity the markers and the speed are of. */
  /** The page has gone to another flight: off the window. */
  dispose(): void {
    this.scope.dispose();
  }

  get frame(): Frame {
    return this.mode;
  }

  /** Told whenever the frame is changed, and once at the start. */
  onFrame(fn: (frame: Frame) => void): void {
    this.watchers.push(fn);
    fn(this.mode);
  }

  setFrame(frame: Frame, remember = true): void {
    this.mode = frame;
    if (remember) prefs.set('orbitFrame', frame === 'orbit');
    this.root.classList.toggle('orbit', frame === 'orbit');
    this.cells.get('mode')!.textContent = frame === 'orbit' ? 'Orbit' : 'Surface';
    for (const fn of this.watchers) fn(frame);
    this.draw(true);
  }

  /** Tuck the ball away (to its chevron), or bring it back. Remembered. */
  tuck(on: boolean, remember = true): void {
    this.tucked = on;
    if (remember) prefs.set('navballTucked', on);
    this.root.classList.toggle('tucked', on);
    this.root.querySelector('.navball-tuck')!.setAttribute('aria-expanded', String(!on));
    this.button?.setAttribute('aria-pressed', String(!on));
    if (!on) this.draw(true);
  }

  /** Draw the sample last given, if it would look any different. Nothing is worked out while the ball is away. */
  private draw(force: boolean): void {
    const s = this.last;
    if (!s || this.tucked || !this.source.active) return;
    const ball = ballOf(s.centre ?? s.r, s.v, s.attitude, s.t, this.target(s), this.source.frame);
    // down (the run's end: on the ground, or in the sea), standing still on the turning Earth and in no orbit, as the deck's
    // figures say: no speed in either frame and no way it is going, whatever the last moment of the descent's motion was
    const down = Boolean(s.down) || Boolean(s.landed);
    const side = down ? STILL : this.mode === 'orbit' ? ball.orbit : ball.surface;
    const set = (id: string, text: string) => {
      const el = this.cells.get(id)!;
      if (el.textContent !== text) el.textContent = text;
    };
    set('speed', side.speed.toFixed(0));
    set('heading', `${(Math.round(ball.heading) % 360).toString().padStart(3, '0')}°`);
    set('pitch', `${ball.pitch.toFixed(0)}°`);
    set('roll', `${ball.roll.toFixed(0)}°`);
    const rcs = this.rcs;
    if (rcs.hidden !== !s.gas) rcs.hidden = !s.gas;
    if (s.gas) set('rcs', `${Math.round((100 * s.gas.left) / s.gas.full)} %`);

    const css = this.cssWidth || (this.cssWidth = this.canvas.clientWidth);
    if (!css) return;
    const R = css / 2;
    const place = (id: Mark, at: OnBall | null): void => {
      const el = this.marks.get(id)!;
      // a marker on the half behind is not shown: its opposite is on this one
      const seen = at !== null && at[2] > 0.02;
      if (el.hidden === seen) el.hidden = !seen;
      if (!seen || !at) return;
      const k = R * 0.94;
      el.style.transform = `translate(${(R + at[0] * k).toFixed(1)}px, ${(R - at[1] * k).toFixed(1)}px)`;
      el.style.opacity = Math.min(1, 0.35 + at[2] * 2).toFixed(2);
    };
    const orbit = this.mode === 'orbit' && !down;
    place('prograde', side.prograde);
    place('retrograde', side.retrograde);
    place('radialOut', orbit ? ball.orbit.radialOut : null);
    place('radialIn', orbit ? ball.orbit.radialIn : null);
    place('normal', orbit ? ball.orbit.normal : null);
    place('antinormal', orbit ? ball.orbit.antinormal : null);
    place('target', ball.target);

    // the ball itself: only if it has turned by a twentieth of a degree, or changed size
    const now = [...ball.north, ...ball.east, ...ball.zenith];
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const px = Math.round(css * dpr);
    if (!force && px === this.size && this.drawn.length && now.every((x, i) => Math.abs(x - this.drawn[i]!) < 9e-4)) return;
    this.drawn = now;
    this.size = px;
    if (this.canvas.width !== px) this.canvas.width = this.canvas.height = px;
    if (this.ctx) paint(this.ctx, ball, px, dpr);
  }
}

/** Precomputed unit-sphere (north, east, up) tables for the navball's static grid lines and labels. */
interface SphereLine {
  pts: Float64Array;
}
interface SphereLabel {
  words: string;
  n: number;
  e: number;
  u: number;
  an: number;
  ae: number;
  au: number;
  weight: number;
}
const unitDir = (bDeg: number, elDeg: number): [number, number, number] => {
  const b = bDeg * DEG;
  const el = elDeg * DEG;
  const ce = Math.cos(el);
  return [ce * Math.cos(b), ce * Math.sin(b), Math.sin(el)];
};
const packLine = (coords: [number, number, number][]): SphereLine => {
  const pts = new Float64Array(coords.length * 3);
  for (let i = 0; i < coords.length; i++) {
    pts[i * 3] = coords[i]![0];
    pts[i * 3 + 1] = coords[i]![1];
    pts[i * 3 + 2] = coords[i]![2];
  }
  return { pts };
};
const BALL_MAJOR: SphereLine[] = [];
const BALL_MINOR: SphereLine[] = [];
for (let el = -80; el <= 80; el += 10) {
  if (el === 0) continue;
  const major = el % 30 === 0;
  const step = major ? 4 : 6;
  const pts: [number, number, number][] = [];
  for (let b = 0; b <= 360; b += step) pts.push(unitDir(b, el));
  (major ? BALL_MAJOR : BALL_MINOR).push(packLine(pts));
}
for (let b = 0; b < 360; b += 30) {
  const pts: [number, number, number][] = [];
  for (let el = -80; el <= 80; el += 4) pts.push(unitDir(b, el));
  (b % 90 === 0 ? BALL_MAJOR : BALL_MINOR).push(packLine(pts));
}
const BALL_HORIZON = packLine(Array.from({ length: 121 }, (_, i) => unitDir(i * 3, 0)));
const BALL_LABELS: SphereLabel[] = [];
const addLabel = (words: string, b: number, el: number, weight: number) => {
  const [n, e, u] = unitDir(b, el);
  const [an, ae, au] = unitDir(b, el + 1);
  BALL_LABELS.push({ words, n, e, u, an, ae, au, weight });
};
for (let el = 10; el <= 80; el += 10) {
  for (const b of Math.abs(el) >= 70 ? [45, 225] : [45, 135, 225, 315]) {
    addLabel(String(el), b, el, 500);
    addLabel(String(-el), b, -el, 500);
  }
}
POINTS.forEach((p, i) => addLabel(p, i * 30, 4.6, i % 3 === 0 ? 700 : 500));

/** Paint the ball on a square canvas `px` across: the sphere of directions, drawn straight on (orthographic), the nose at the middle. */
function paint(ctx: CanvasRenderingContext2D, ball: Ball, px: number, dpr: number): void {
  const c = px / 2;
  const R = c - dpr;
  const [nx, ny, nz] = ball.north;
  const [ex, ey, ez] = ball.east;
  const [ux, uy, uz] = ball.zenith;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, px, px);
  ctx.save();
  ctx.beginPath();
  ctx.arc(c, c, R, 0, 2 * Math.PI);
  ctx.clip();

  // the sky, and over it the ground: the half of the disc on the nadir's side of the horizon, which is seen as half an ellipse
  const nadirX = -ux,
    nadirY = -uy,
    nadirZ = -uz;
  ctx.fillStyle = nadirZ > 0.99999 ? GROUND : SKY;
  ctx.fillRect(0, 0, px, px);
  const flat = Math.hypot(nadirX, nadirY);
  if (flat > 1e-5 && Math.abs(nadirZ) <= 0.99999) {
    // the horizon meets the disc's edge at two opposite points: `e` is one; `m` is the horizon's nearest point to the eye
    const e0 = -nadirY / flat,
      e1 = nadirX / flat;
    let m0 = -nadirZ * e1,
      m1 = nadirZ * e0;
    const m2 = nadirX * e1 - nadirY * e0;
    if (m2 < 0) {
      m0 = -m0;
      m1 = -m1;
    }
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (Math.PI * i) / 48;
      const ca = Math.cos(a),
        sa = Math.sin(a);
      const px0 = c + (e0 * ca + m0 * sa) * R;
      const py0 = c - (e1 * ca + m1 * sa) * R;
      if (i === 0) ctx.moveTo(px0, py0);
      else ctx.lineTo(px0, py0);
    }
    // back round the edge, through the point of it nearest the nadir (in the canvas's angles, y is down)
    const from = Math.atan2(e1, -e0);
    const through = Math.atan2(-nadirY, nadirX);
    const ahead = (((through - from) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) < Math.PI;
    ctx.arc(c, c, R * 1.02, from, from + Math.PI, !ahead);
    ctx.closePath();
    ctx.fillStyle = GROUND;
    ctx.fill();
  }

  /** Draw a batch of unit-sphere polylines sharing stroke width and opacity in one canvas stroke. */
  const strokeLines = (lines: readonly SphereLine[], width: number, alpha: number): void => {
    ctx.beginPath();
    for (let li = 0; li < lines.length; li++) {
      const pts = lines[li]!.pts;
      let pen = false;
      for (let i = 0; i < pts.length; i += 3) {
        const pn = pts[i]!,
          pe = pts[i + 1]!,
          pu = pts[i + 2]!;
        if (pn * nz + pe * ez + pu * uz <= 0) {
          pen = false;
          continue;
        }
        const sx = c + (pn * nx + pe * ex + pu * ux) * R;
        const sy = c - (pn * ny + pe * ey + pu * uy) * R;
        if (pen) ctx.lineTo(sx, sy);
        else ctx.moveTo(sx, sy);
        pen = true;
      }
    }
    ctx.lineWidth = width * dpr;
    ctx.strokeStyle = INK;
    ctx.globalAlpha = alpha;
    ctx.stroke();
  };
  strokeLines(BALL_MINOR, 0.75, 0.34);
  strokeLines(BALL_MAJOR, 1, 0.6);
  strokeLines([BALL_HORIZON], 2, 1);

  const small = Math.max(7.5, (px / dpr) * 0.058);
  const font500 = `500 ${(small * dpr).toFixed(1)}px ui-monospace, 'SF Mono', Menlo, monospace`;
  const font700 = `700 ${(small * 1.25 * dpr).toFixed(1)}px ui-monospace, 'SF Mono', Menlo, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 2.5 * dpr;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillStyle = INK;
  let lastWeight = 0;
  for (let i = 0; i < BALL_LABELS.length; i++) {
    const l = BALL_LABELS[i]!;
    const pz = l.n * nz + l.e * ez + l.u * uz;
    if (pz < 0.22) continue;
    const px1 = l.n * nx + l.e * ex + l.u * ux;
    const py1 = l.n * ny + l.e * ey + l.u * uy;
    const ax1 = l.an * nx + l.ae * ex + l.au * ux;
    const ay1 = l.an * ny + l.ae * ey + l.au * uy;
    if (l.weight !== lastWeight) {
      ctx.font = l.weight === 700 ? font700 : font500;
      lastWeight = l.weight;
    }
    ctx.save();
    ctx.translate(c + px1 * R, c - py1 * R);
    ctx.rotate(Math.atan2(ax1 - px1, ay1 - py1));
    ctx.globalAlpha = Math.min(1, (pz - 0.22) * 3.2);
    ctx.strokeText(l.words, 0, 0);
    ctx.fillText(l.words, 0, 0);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  // the zenith and the nadir
  if (uz > 0) {
    ctx.beginPath();
    ctx.arc(c + ux * R, c - uy * R, 2.2 * dpr, 0, 2 * Math.PI);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  if (nadirZ > 0) {
    ctx.beginPath();
    ctx.arc(c + nadirX * R, c - nadirY * R, 2.2 * dpr, 0, 2 * Math.PI);
    ctx.fillStyle = INK;
    ctx.fill();
  }

  // a sphere, not a disc: darker toward the edge
  const shade = ctx.createRadialGradient(c - R * 0.15, c - R * 0.2, R * 0.2, c, c, R);
  shade.addColorStop(0, 'rgba(255, 255, 255, 0.07)');
  shade.addColorStop(0.62, 'rgba(0, 0, 0, 0)');
  shade.addColorStop(1, 'rgba(0, 0, 0, 0.5)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, px, px);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(c, c, R, 0, 2 * Math.PI);
  ctx.lineWidth = dpr;
  ctx.strokeStyle = 'rgba(243, 239, 230, 0.35)';
  ctx.stroke();
}
