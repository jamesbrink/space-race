import * as THREE from 'three';
import type { SiteDef, Stood } from '../../../../src/types.ts';
import { Around } from '../../../../src/viewer/around.ts';
import type { Levelled } from '../../../../src/viewer/lod.ts';
import type { Compass } from '../../../../src/viewer/scenery/compass.ts';
import { stood } from '../../../../src/viewer/scenery/ground.ts';
import { Kit } from '../../../../src/viewer/scenery/kit.ts';
import { LC14 } from './lc-14.ts';
import { LC19 } from './lc-19.ts';
import { LC34 } from './lc-34.ts';
import { LC5 } from './lc-5.ts';

/**
 * Cape Canaveral beyond the pad a flight left from: the other launch complexes that stood on its day
 * (each drawn as it stood on 5 May 1961, and dated from then to 1965: `COMPLEXES`, `stood`), Complex 5's
 * own place where another pad is the origin, the lighthouse, and the shore, each at its real place.
 *
 * Places are documented: every position is a published coordinate (OpenStreetMap's outline of
 * the pad or its ruin, checked against Wikipedia's), put on the ground round whichever pad a flight left from
 * (viewer/scenery/compass.ts).
 * What stood there is documented in kind (the Cape Canaveral Space Force Museum's page for each
 * complex, Moonport for Complex 34, the GCAT launch log for what was in use), and in a few sizes,
 * which are given below where they are.
 *
 * The complexes a walker can reach (26, 30, 25, 29 and 17, all within 1.1 km) are not drawn here: each is
 * modelled in Blender from its own record, as the pad is (complexes/, one module a complex;
 * places/cape-canaveral/complexes.md says what is documented and what is not), built into one file and placed here (`NEIGHBOURS`).
 * The rest, 1.2 to 9 km off, are shapes made here, each a stand-in for its type, drawn so that an Atlas pad, a
 * Titan pad and a Minuteman tower can be told apart on the horizon, and no more. A complex whose structure
 * could not be verified for that day is drawn as its pad alone, or left out and listed in
 * missions/usa/places/cape-canaveral/lc-5.md.
 *
 * Everything is given in latitude and longitude, and laid out on the compass round the flight's pad: +X east, -Z north
 * (viewer/scenery/compass.ts). See docs/sources.md, "The Cape".
 */

/**
 * The Atlantic shore, south to north, as [latitude, longitude]: today's surf line from
 * OpenStreetMap, thinned. Not 1961's exactly: the Cape's point has moved and the port has grown.
 * South of the port, where the ground drawn round the pad hands over to the globe, it is the
 * globe's own shore (tools/globe-region.mjs, the same coastline) read every 0.01 degrees. From
 * 28.57 north past Complex 39 the points sample the zero crossing of the same Cape near map
 * (public/globe/cape-canaveral.json, © OpenStreetMap contributors, 39 m per texel).
 */
const ATLANTIC: [number, number][] = [
  [28.32, -80.60725],
  [28.33, -80.60663],
  [28.34, -80.60578],
  [28.35, -80.60462],
  [28.36, -80.60309],
  [28.37, -80.60129],
  [28.38, -80.59899],
  [28.39, -80.59624],
  [28.39845, -80.59374],
  [28.40794, -80.5888],
  [28.41119, -80.58372],
  [28.41566, -80.58266],
  [28.41909, -80.58066],
  [28.42716, -80.57341],
  [28.43186, -80.56805],
  [28.43736, -80.55954],
  [28.44643, -80.54111],
  [28.44669, -80.53926],
  [28.44763, -80.53454],
  [28.44923, -80.52819],
  [28.44999, -80.52679],
  [28.45118, -80.52581],
  [28.45229, -80.52545],
  [28.45907, -80.52544],
  [28.46078, -80.52602],
  [28.47547, -80.53401],
  [28.49363, -80.54278],
  [28.50059, -80.54712],
  [28.514, -80.55463],
  [28.5364, -80.56298],
  [28.56548, -80.56832],
  [28.57, -80.56959],
  [28.58, -80.573],
  [28.585, -80.57462],
  [28.59, -80.57807],
  [28.6, -80.58687],
  [28.61, -80.59582],
  [28.62, -80.60467],
  [28.63, -80.61322],
  [28.64, -80.62064],
  [28.65, -80.62763],
  [28.66, -80.63459],
  [28.67, -80.64172],
  [28.68, -80.64909],
  [28.69, -80.65732],
  [28.7, -80.66472],
  [28.71, -80.67301],
  [28.72, -80.68119],
  [28.73, -80.68916],
  [28.74, -80.69697],
];
/**
 * The Banana River's east shore, the same way and rougher. South of 28.42 it is read from
 * OpenStreetMap's Indian River Lagoon (relation 1204544) every 1.2 to 1.8 km: the main channel's
 * edge, past today's causeways (not there in 1961, and not drawn); from 28.40 to 28.4225, round the
 * made land west of the port's harbour (HARBOUR, below), it is the globe's shore every 0.0025 degrees. North of 28.52 it is
 * the globe's shore every 0.0025 to 0.01 degrees, as the Atlantic's south of the port. Beyond
 * 28.575 the single strip follows the eastern channel through the marsh to its head south of
 * 39A. Its islands, branching creeks and detached ponds are omitted from the local terrain.
 */
const BANANA_RIVER: [number, number][] = [
  [28.32573, -80.61846],
  [28.33656, -80.61846],
  [28.34739, -80.61183],
  [28.36363, -80.61489],
  [28.37446, -80.60877],
  [28.38529, -80.60877],
  [28.39612, -80.61948],
  [28.4025, -80.62287],
  [28.405, -80.62372],
  [28.4075, -80.63851],
  [28.41, -80.64095],
  [28.4125, -80.6375],
  [28.415, -80.63324],
  [28.4175, -80.63288],
  [28.4195, -80.63],
  [28.4208, -80.6045],
  [28.4225, -80.6037],
  [28.45573, -80.59621],
  [28.47555, -80.59086],
  [28.50282, -80.58444],
  [28.51653, -80.5848],
  [28.5225, -80.59122],
  [28.525, -80.599],
  [28.5275, -80.60134],
  [28.53, -80.59984],
  [28.5325, -80.60053],
  [28.535, -80.59757],
  [28.5375, -80.59266],
  [28.545, -80.59164],
  [28.555, -80.58974],
  [28.56, -80.5902],
  [28.565, -80.58723],
  [28.575, -80.58683],
  [28.5775, -80.5934],
  [28.5825, -80.59336],
  [28.585, -80.59591],
  [28.5875, -80.5976],
  [28.59, -80.59984],
  [28.5925, -80.60069],
  [28.595, -80.59929],
  [28.5975, -80.59788],
  [28.6, -80.59473],
  [28.6025, -80.59793],
  [28.605, -80.59787],
  [28.6064, -80.59816],
];
/**
 * Its west shore, Merritt Island's east: from the same relation, the far edge of the river's
 * water every 300 m of northing (across islands and causeways under 400 m), the median of five,
 * thinned to one in two; north of 28.505 the globe's shore every 0.005 degrees. The river is 5.7 km
 * wide abreast of pad 5 and narrows to 1.7 km 12 km north.
 */
const BANANA_RIVER_WEST: [number, number][] = [
  [28.32573, -80.65874],
  [28.33656, -80.65976],
  [28.34739, -80.66027],
  [28.35822, -80.66078],
  [28.36363, -80.66384],
  [28.37446, -80.66486],
  [28.37987, -80.66741],
  [28.3907, -80.66792],
  [28.40965, -80.66486],
  [28.42048, -80.66013],
  [28.43131, -80.65997],
  [28.43943, -80.65833],
  [28.44484, -80.65667],
  [28.45025, -80.65452],
  [28.45567, -80.65339],
  [28.46108, -80.65092],
  [28.4665, -80.64945],
  [28.47191, -80.64726],
  [28.47732, -80.64608],
  [28.48274, -80.64327],
  [28.48815, -80.64097],
  [28.49356, -80.63818],
  [28.49898, -80.63804],
  [28.50439, -80.63575],
  [28.51, -80.62976],
  [28.515, -80.62641],
  [28.52, -80.62411],
  [28.525, -80.6204],
  [28.53, -80.61782],
  [28.535, -80.61549],
  [28.54, -80.61356],
  [28.545, -80.61259],
  [28.55, -80.61091],
  [28.555, -80.60904],
  [28.56, -80.60739],
  [28.565, -80.60682],
  [28.5725, -80.60683],
  [28.575, -80.60325],
  [28.5775, -80.60307],
  [28.5825, -80.60179],
  [28.585, -80.59934],
  [28.5875, -80.60187],
  [28.59, -80.60374],
  [28.5925, -80.60748],
  [28.595, -80.60685],
  [28.5975, -80.6025],
  [28.6, -80.60277],
  [28.6025, -80.60249],
  [28.605, -80.59979],
  [28.6064, -80.59868],
];
/**
 * The Indian River's east shore, Merritt Island's west, where it comes within reach: only in the
 * south-west corner of the ground drawn round the pad, from the same relation. North of 28.375
 * it is far to the west (the last two points only carry the line out of the way). Sykes Creek,
 * inside Merritt Island, is left out.
 */
const INDIAN_RIVER: [number, number][] = [
  [28.32573, -80.69247],
  [28.33115, -80.694],
  [28.33656, -80.70013],
  [28.34198, -80.70268],
  [28.34739, -80.7037],
  [28.3528, -80.70523],
  [28.35822, -80.70728],
  [28.36363, -80.70932],
  [28.36905, -80.71136],
  [28.37446, -80.7134],
  [28.37987, -80.74],
  [28.38529, -80.9],
];
/**
 * Newfound Harbor, between Merritt Island and the long peninsula south of it, where it reaches the
 * south-west corner of the ground: its west shore and its east, from the globe's shore every 0.005
 * degrees. Past its head at 28.371 the two lines cross, so the ground north of it is all land.
 */
const NEWFOUND_WEST: [number, number][] = [
  [28.31, -80.67469],
  [28.32, -80.67695],
  [28.33, -80.67988],
  [28.335, -80.68116],
  [28.345, -80.6837],
  [28.355, -80.68218],
  [28.36, -80.68312],
  [28.365, -80.68443],
  [28.37, -80.68042],
  [28.3715, -80.676],
];
const NEWFOUND_EAST: [number, number][] = [
  [28.31, -80.66002],
  [28.32, -80.6627],
  [28.33, -80.66412],
  [28.335, -80.66584],
  [28.345, -80.66774],
  [28.35, -80.66904],
  [28.355, -80.67141],
  [28.36, -80.67013],
  [28.365, -80.67474],
  [28.37, -80.67268],
  [28.3715, -80.678],
];
/**
 * Port Canaveral's harbour as it was in 1961, 3.3 km south of pad 5: the entrance channel cut through the
 * barrier island from the sea to the dike that then closed it from the Banana River (the lock is 1965's), and
 * the one turning basin on its north side. Each a line, [latitude, longitude] at its ends, and half its
 * breadth, metres. Read off the globe's own coast (tools/globe-region.mjs, OpenStreetMap's, with the later
 * Trident and west basins undone: places/cape-canaveral/lc-5.ts), so the two agree to a few tens of metres; that this is
 * the harbour's extent in 1961 is estimated (the port was dredged 1951 to 1955 and dedicated in 1953).
 */
const PORT: [[number, number], [number, number], number][] = [
  [[28.4093, -80.58703], [28.41014, -80.62452], 150],
  [[28.41353, -80.61002], [28.41353, -80.60818], 200],
];
/** The shores and the harbour on the compass round a pad, as the terrain wants them. */
export interface Shores {
  /** Each shore as [metres north, metres east] of the pad, northward. */
  COAST: [number, number][];
  RIVER: [number, number][];
  RIVER_WEST: [number, number][];
  INDIAN: [number, number][];
  HARBOR_WEST: [number, number][];
  HARBOR_EAST: [number, number][];
  /** The harbour: each line's ends on the compass (x east, z south of the pad) and half its breadth. */
  HARBOUR: [number, number, number, number, number][];
}
export function shoresAt(compass: Compass): Shores {
  const northing = (shore: [number, number][]): [number, number][] =>
    shore.map(([lat, lon]) => {
      const [x, z] = compass.at(lat, lon);
      return [-z, x];
    });
  return {
    COAST: northing(ATLANTIC),
    RIVER: northing(BANANA_RIVER),
    RIVER_WEST: northing(BANANA_RIVER_WEST),
    INDIAN: northing(INDIAN_RIVER),
    HARBOR_WEST: northing(NEWFOUND_WEST),
    HARBOR_EAST: northing(NEWFOUND_EAST),
    HARBOUR: PORT.map(([a, b, half]) => [...compass.at(a[0], a[1]), ...compass.at(b[0], b[1]), half]),
  };
}
/** How far east a shore is at a given northing: the same reading of the line as the shader's. */
export function shoreAt(shore: [number, number][], north: number): number {
  const n = shore.length;
  if (north < shore[0]![0]) return shore[0]![1];
  const last = shore[n - 1]!;
  if (north >= last[0]) return last[1];
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (shore[mid]![0] <= north) lo = mid;
    else hi = mid;
  }
  const [n0, x0] = shore[lo]!;
  const [n1, x1] = shore[lo + 1]!;
  return x0 + (x1 - x0) * Math.min(1, (north - n0) / (n1 - n0));
}

const FT = 0.3048;
/** A pad's concrete: a slab whose top is `top` above the ground it is sunk in (never close above the terrain: see AGENTS.md, No flicker). */
const slab = (k: Kit, w: number, d: number, top = 0.45, x = 0, z = 0) => k.box('concrete', w, top + SUNK, d, x, -SUNK, z);
/** How far a pad's concrete goes down into the ground, metres: further than the land falls away across the widest pad, so no slab's foot shows. */
const SUNK = 5;

/**
 * The kinds of thing that stood on a pad. Each draws itself in the frame its complex was given:
 * origin on the pad's centre, on the ground.
 */
const KINDS = {
  /** Minuteman flat pads, Complexes 31 and 32: a 65 ft roll-back service tower on rails and a 35 ft umbilical tower (both documented, the museum). */
  minuteman(k: Kit) {
    slab(k, 44, 44);
    k.box('white', 8, 65 * FT - 4, 8, 0, 4.45, -9).lattice('red', 8.4, 8.4, 4.2, 0, 0.45, -9, 4.2, 0.6); // the tower, enclosed above its trucks
    k.box('red', 9, 0.8, 9, 0, 65 * FT + 0.45, -9);
    k.lattice('steel', 2, 2, 35 * FT, 4.5, 0.45, 0, 3.6, 0.3);
  },
  /** Navaho, Complex 9: its two-storey concrete launch pedestal, 66 ft 8 in by 30 ft (documented). Whether the erector still stood is not established, so it is not drawn. */
  navaho(k: Kit) {
    slab(k, 50, 34);
    k.box('concrete', 66.67 * FT, 7.5, 30 * FT, 0, 0.45, 0);
  },
  /** Mace, Complex 21: a hardened concrete launch building with two cells (documented, finished February 1960). Size estimated. */
  mace(k: Kit) {
    slab(k, 46, 30);
    k.box('concrete', 30, 6, 16, 0, 0.45, 0).box('dark', 9, 4.4, 0.6, -7.5, 0.45, 8.1).box('dark', 9, 4.4, 0.6, 7.5, 0.45, 8.1);
  },
  /** A pad whose structure on that day is not established: Complex 18's two, Complex 12 without a tower. Its concrete only. */
  bare(k: Kit) {
    slab(k, 50, 50);
  },
  /**
   * An Atlas pad, Complexes 11 to 14. Complex 14's figures are the only ones published and are used for all four (HAER
   * FL-8-7, pp. 20 to 22): a ramp and stand 432 ft long, the stand 60 by 78 ft at the north end, the ramp 24 ft wide in
   * eleven bays, its southernmost 170 ft on fill and rising to 22 ft over the northern six; an umbilical mast 84 ft 6 in
   * above the stand; a service structure 154 ft 8 in tall, which left the stand on rails onto a transfer table that
   * carried it 300 ft east. (The museum's "92 ft" ramp is not the ramp's length: HAER's and OpenStreetMap's agree.)
   * Where each tower stood that day is not known: it is drawn part of the way off the stand. Complex 14's was red;
   * the others are taken to be. `mast`: the umbilical mast's or tower's height above the stand, feet (Complex 14's 101 ft
   * tower of 1964 for Atlas-Agena replaced the 84 ft 6 in mast: HAER FL-8-7, pp. 27 and 28).
   */
  atlas(k: Kit, tower = true, mast = 84.5) {
    const up = 22 * FT,
      w = 60 * FT,
      d = 78 * FT,
      bay = (432 - 78 - 170) / 10; // ft: the ten bays on steel north of the fill
    slab(k, 46, 150, 0.45, 0, -40);
    k.box('concrete', w, up, d, 0, 0.45, 0); // the stand
    // the ramp, stepped: up over its northern six bays, then low over the rest and the fill
    for (let i = 0; i < 6; i++) k.box('concrete', 24 * FT, (up * (6 - i)) / 7, bay * FT, 0, 0.45, d / 2 + bay * FT * (i + 0.5));
    const low = (432 - 78 - 6 * bay) * FT;
    slab(k, 24 * FT + 4, low + 6 * bay * FT, 0.45, 0, d / 2 + (6 * bay * FT + low) / 2); // (its foot, under the steps too)
    k.box('concrete', 24 * FT, up / 7, low, 0, 0.45, d / 2 + 6 * bay * FT + low / 2);
    k.lattice('steel', 2.4, 2.4, mast * FT, w / 2 - 2, up + 0.45, -d / 4, 5.2, 0.35);
    if (!tower) return;
    const h = 154.67 * FT,
      back = -60; // drawn back along its rails, short of the full 300 ft
    for (const s of [-1, 1]) {
      k.bar('red', [s * 9, 0.45, back - 7], [s * 5, h, back - 2], 1.1).bar('red', [s * 9, 0.45, back + 7], [s * 5, h, back + 2], 1.1);
      for (let y = 8; y < h - 4; y += 8) {
        const t = y / h;
        k.bar('red', [s * (9 - 4 * t), y, back - 7 + 5 * t], [s * (9 - 4 * t), y, back + 7 - 5 * t], 0.45);
      }
    }
    for (let y = 8; y < h; y += 8) {
      const t = y / h;
      k.bar('red', [-(9 - 4 * t), y, back - 7 + 5 * t], [9 - 4 * t, y, back - 7 + 5 * t], 0.45);
      if (y > 14 && y < h - 8) k.box('white', 2 * (9 - 4 * t) - 1, 0.5, 14 - 10 * t - 0.4, 0, y, back); // its work levels
    }
    k.box('red', 12, 2.4, 6, 0, h, back);
  },
  /**
   * A Titan I pad, Complexes 15, 16, 19 and 20: an umbilical tower beside the launch stand, and the erector that
   * raised the missile and lay back flat before launch (the museum, Complex 19). No size is published for either:
   * 33 m and 30 m, for a 30 m missile (estimated). With no missile on the pad the erector lies down.
   */
  titan(k: Kit) {
    slab(k, 60, 90, 0.45, 0, 14);
    k.box('concrete', 14, 5, 14, 0, 0.45, 0);
    k.lattice('red', 4, 4, 33, -9, 0.45, 0, 5.5, 0.45);
    for (const y of [11, 22, 33]) k.box('white', 7, 0.5, 5, -6.5, y, 0);
    for (const s of [-1, 1]) k.bar('white', [s * 2.6, 5.4, 6], [s * 2.6, 7, 36], 0.7); // the erector, lowered
    for (let z = 8; z < 36; z += 5) k.bar('white', [-2.6, 5.4 + (z - 6) * 0.053, z], [2.6, 5.4 + (z - 6) * 0.053, z], 0.4);
    k.box('concrete', 7, 5, 4, 0, 0.45, 36);
  },
  /**
   * Complex 34, for Saturn, five months before its first launch (Moonport, ch. 2): the service structure, an inverted U
   * 310 ft high on a base 70 by 130 ft, standing 185 m west of the pad (it first moved on its rails on 26 March 1961);
   * the launch pedestal, 42 ft square and 27 ft high; and the umbilical tower, stopped at 27 ft. All documented. Without
   * `stub`, the umbilical tower is left out: its stub gave way to a new tower from May 1962 whose height is not established.
   */
  saturn(k: Kit, stub = true) {
    slab(k, 130, 130);
    const p = 42 * FT;
    for (const [sx, sz] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ] as const)
      k.box('concrete', 2.4, 27 * FT, 2.4, (sx * p) / 2, 0.45, (sz * p) / 2);
    k.box('concrete', p + 2.4, 2, p + 2.4, 0, 27 * FT - 1.55, 0);
    if (stub) k.lattice('red', 7, 7, 27 * FT, 16, 0.45, 0, 4.1, 0.5); // the umbilical tower's first 27 ft
    const h = 310 * FT,
      bw = 130 * FT,
      bd = 70 * FT,
      x = -185;
    slab(k, 30, 190, 0.45, x / 2, 0); // its track
    for (const s of [-1, 1]) {
      k.lattice('red', 9, bd, h - 14, x, 0.45, (s * (bw - 9)) / 2, 9.4, 0.9);
      k.box('red', 10, 4, bd + 2, x, 0.45, (s * (bw - 9)) / 2);
    }
    k.lattice('red', 9, bw, 14, x, h - 13.55, 0, 7, 0.9); // the bridge across the top
    k.box('white', 7, 30, bw - 22, x, h - 60, 0); // enclosed levels under it
  },
};

interface Complex {
  name: string;
  lat: number;
  lon: number;
  /** Which way the pad is turned, degrees clockwise from north. Not published for any of them: Complex 26 lies on pad 5's rail line; Complexes 14 and 19 lie along their stands' axes on OpenStreetMap (derived); the rest are set square to their stretch of shore (estimated). */
  heading: number;
  /** A far one: the stand-in drawn here. */
  draw?: (k: Kit) => void;
  /** A near one: the name of its node in the neighbours' model, built in its own frame (its +Y along `heading`). */
  node?: string;
  /** A pad with a model of its own place (`pad`'s, in its frame): drawn whole where its frame lies round the origin, at its own grade. */
  own?: { model: string; nodes: string[]; wears: string[] };
  /** How much ground is kept clear and level round it, metres: a pad's own 45 m unless said. */
  clear?: number;
  /** How far from its middle its concrete and buildings reach, metres: nothing grows there (a near one's). */
  paved?: number;
  /**
   * When it stood as drawn (`Stood`: ISO dates, how sure and on what): from when, if known, until when it changed, if
   * known. Each far one is drawn as it stood on 5 May 1961: a flight on another day shows it only where this says it
   * stood so then, and where nothing says it changed it is drawn so and the confidence says that was assumed.
   */
  stood: Stood;
  /** The pad's own record, where it has one (lc-14.ts, lc-19.ts): round that pad it is not drawn, its own model stands there. */
  pad?: SiteDef;
}

/**
 * Complex 5/6 seen from another pad: its place's own model in its last dated state (lc5/model/1961-07.py; lc-5.md, "The
 * rest of the complex"): the blockhouse and ready rooms, pad 6 with its launch ring and gantry, the track, the road, the
 * cable trenches, the yard, the poles and the outbuildings, in Complex 5's frame. July 1961's cars are left out. Pad 5's
 * own hardware (the hardstand, the launcher, the service structure) is in each flight's pad model, not the place's, and
 * is not drawn: that it be is a modeller's to do (lc-5.md).
 */
const LC5_PLACE = {
  model: 'models/usa/places/cape-canaveral/lc5/1961-07.glb',
  nodes: [
    'Blockhouse',
    'ReadyRoom',
    'Pad6',
    'Pad6Launcher',
    'Pad6Gantry',
    'Track',
    'Road',
    'CableTrenches',
    'Yard',
    'Poles',
    'Outbuildings',
  ],
  // every material those nodes wear (the model's own names: lc5/site.py)
  wears: [
    'ballast-gravel',
    'cable',
    'canvas-sandbag',
    'chrome',
    'concrete',
    'concrete-block-painted',
    'concrete-joint',
    'concrete-painted',
    'concrete-scorched',
    'concrete-stained',
    'galvanised-corrugated',
    'galvanised-deck',
    'galvanised-mesh',
    'galvanised-steel',
    'glass',
    'interior-dark',
    'lamp',
    'lamp-amber',
    'lamp-green',
    'lamp-red',
    'lamp-room',
    'paint-console-green',
    'paint-launcher-black',
    'paint-panel-grey',
    'paint-sign-red',
    'paint-sign-white',
    'paint-structure-grey',
    'paint-structure-red',
    'paint-structure-white',
    'paint-trailer-white',
    'roof-tar',
    'shell-gravel',
    'steel-blast-door',
    'steel-chassis',
    'steel-rail',
    'steel-scorched',
    'steel-window-frame',
    'timber-plank',
    'timber-pole',
    'timber-tie',
    'window-void',
  ],
};

/**
 * When each was drawn from and until, and how sure: complexes.md (the near ones), lc-5.md "Beyond the complex" (the far
 * ones: what each was on 5 May 1961, and what changed before the later flights' days, with each source). GCAT is Jonathan
 * McDowell's launch list (planet4589.org), read for the first and last launch from each pad; CCSFM the Cape Canaveral
 * Space Force Museum's page for the complex.
 */
const known = (from: string, until: string | undefined, confidence: Stood['confidence'], source: string): Stood => ({
  from,
  ...(until ? { until } : {}),
  confidence,
  source,
});
/** A far one drawn as it stood on 5 May 1961, where nothing read says it changed before the last flight drawn here (March 1965). */
const UNCHANGED = (what: string): Stood =>
  known(
    '1961-05-05',
    undefined,
    'estimated',
    `drawn as it stood on 5 May 1961; ${what}: not known to have changed by a later flight's day`,
  );

/**
 * What stood round the pads from 5 May 1961 to March 1965, nearest Complex 5 first, each drawn as it stood on its days
 * (`stood`). Coordinates: OpenStreetMap (the way or relation of each pad). Left out because nothing above the ground can
 * be shown for 5 May 1961: Complexes 1 to 4 (flat pads, inactive), 10 (demolished 1959), 22 (a revetment), the two
 * Minuteman silos, 37, 43 and the Polaris pads 25C/D (not begun). Stood and not drawn, for want of a stand-in of their
 * form: Complex 36A (completed February 1961: CCSFM), 36B (1963 to 1964), 37 (its service structure from 1963: Moonport,
 * ch. 10), the Titan III complexes 40 and 41 and their buildings (from 1963), Complex 13's new tower (1962 to 1963),
 * Complex 19 as rebuilt for Gemini and Complex 20 as rebuilt for Titan IIIA, Complex 34's second umbilical tower, the
 * Vehicle Assembly Building's frame across the Banana River (to its full height by March 1965: Moonport, ch. 12): lc-5.md.
 */
export const COMPLEXES: Complex[] = [
  // The near ones: each a model in a frame of its own (places/cape-canaveral/complexes/<complex>.py says where its origin is and which way its +Y runs).
  // A complex's other pad and its blockhouse are listed for the ground kept clear round them; the blockhouses' places are
  // OpenStreetMap's outlines of what survives.
  ...[
    { name: 'LC-26B', lat: 28.443346, lon: -80.571204, heading: 25, node: 'LC26', clear: 72, paved: 46 },
    { name: 'LC-26A', lat: 28.44464, lon: -80.570521, heading: 25, clear: 72, paved: 46 },
    { name: 'LC-26 blockhouse', lat: 28.444422, lon: -80.571863, heading: 25, clear: 34, paved: 24 },
  ].map((c) => ({
    ...c,
    stood: known(
      '1957-08-28',
      undefined,
      'documented',
      'first launch 28 August 1957; the pads, track, blockhouse and gantry stand today, the museum’s since 20 November 1964 (CCSFM; ' +
        'complexes.md). Where the gantry stood on any day is estimated',
    ),
  })),
  ...[
    { name: 'LC-30A', lat: 28.439738, lon: -80.579498, heading: 202, node: 'LC30', clear: 60, paved: 44 },
    { name: 'LC-30B', lat: 28.438427, lon: -80.580212, heading: 202, clear: 60, paved: 44 },
    { name: 'LC-30 blockhouse', lat: 28.439487, lon: -80.58086, heading: 202, clear: 34, paved: 24 },
  ].map((c) => ({
    ...c,
    stood: known(
      '1960-02-10',
      '1968-02-14',
      'documented',
      'accepted by the Army 10 February 1960; the mobile service tower taken down 14 February 1968 (CCSFM; Spaceline: complexes.md); ' +
        'its last Pershing 24 April 1963 (GCAT). Where the tower stood on any day is estimated',
    ),
  })),
  {
    name: 'LC-25A',
    lat: 28.432267,
    lon: -80.575857,
    heading: 213,
    node: 'LC25',
    clear: 50,
    paved: 34,
    stood: known(
      '1957-12',
      '1969-09',
      'documented',
      'complete December 1957, Polaris to 5 March 1965 (the museum; GCAT); both pads dismantled September 1969 (CCSFM). Its closed tower is as photographed in 1960 and about 1963',
    ),
  },
  {
    name: 'LC-25B',
    lat: 28.431423,
    lon: -80.576437,
    heading: 213,
    clear: 45,
    paved: 28,
    stood: known(
      '1959-08-14',
      '1969-09',
      'documented',
      'the ship motion simulator, first used 14 August 1959 and mothballed October 1961 (Spaceline), its pit head covered as drawn; dismantled September 1969 (CCSFM)',
    ),
  },
  {
    name: 'LC-25 blockhouse',
    lat: 28.432062,
    lon: -80.576976,
    heading: 213,
    clear: 34,
    paved: 24,
    stood: known('1957-12', undefined, 'documented', 'with the pads (the museum, Launch Complex 25)'),
  },
  {
    name: 'LC-17B',
    lat: 28.44589,
    lon: -80.565898,
    heading: 24,
    node: 'LC17',
    clear: 80,
    paved: 62,
    stood: known(
      '1956-09',
      '1968',
      'documented',
      '17B accepted September 1956, 17A April 1957 (the museum); Thor-Delta and ASSET flew on through 1965 with no change to what stood ' +
        'found (CCSFM; Cleary, ch. IV §2); the towers were raised 14 ft 6 in in 1968 (HAER FL-8-5, p. 27), so drawn as before until then',
    ),
  },
  {
    name: 'LC-29A',
    lat: 28.429859,
    lon: -80.577142,
    heading: 203,
    node: 'LC29',
    clear: 50,
    paved: 34,
    stood: known(
      '1959',
      undefined,
      'estimated',
      'built 1958 to 1959 (the museum); Polaris to 14 April 1965 (GCAT). A closed tower of its own is first seen about 1963 (complexes.md: ' +
        'a caption only, not established) and is not drawn: so after 1962 it is drawn as in 1961, not known to be right',
    ),
  },
  {
    name: 'LC-29 blockhouse',
    lat: 28.429512,
    lon: -80.578231,
    heading: 203,
    clear: 34,
    paved: 24,
    stood: known('1959', undefined, 'documented', 'with the pad (the museum, Launch Complex 29)'),
  },
  {
    name: 'LC-17A',
    lat: 28.447223,
    lon: -80.565274,
    heading: 24,
    clear: 80,
    paved: 62,
    stood: known('1957-04', '1968', 'documented', 'accepted April 1957 (the museum); unchanged to 1965 and raised in 1968, as LC-17B'),
  },
  {
    name: 'LC-17 blockhouse',
    lat: 28.447197,
    lon: -80.566933,
    heading: 24,
    clear: 34,
    paved: 24,
    stood: known('1956-09', undefined, 'documented', 'with pad 17B (HAER FL-8-5); its earth bank of 1964 is not built'),
  },
  {
    name: 'LC-18B',
    lat: 28.449016,
    lon: -80.561774,
    heading: 115,
    draw: KINDS.bare,
    stood: UNCHANGED('its concrete; its last launch 12 April 1962 (GCAT)'),
  },
  {
    name: 'LC-18A',
    lat: 28.450785,
    lon: -80.562232,
    heading: 115,
    draw: KINDS.bare,
    stood: UNCHANGED(
      'its concrete; modified for Blue Scout Junior by June 1963, and two buildings beside it accepted 13 March 1963, not drawn (Cleary, ch. IV §2)',
    ),
  },
  {
    name: 'LC-9',
    lat: 28.452227,
    lon: -80.559383,
    heading: 115,
    draw: KINDS.navaho,
    stood: UNCHANGED('its pedestal; no launch from it after 1959 (GCAT)'),
  },
  {
    name: 'LC-31A',
    lat: 28.45184,
    lon: -80.556222,
    heading: 115,
    draw: KINDS.minuteman,
    stood: UNCHANGED('its towers; its last launch 27 July 1961 (GCAT)'),
  },
  {
    name: 'LC-32A',
    lat: 28.453741,
    lon: -80.555625,
    heading: 115,
    draw: KINDS.minuteman,
    stood: UNCHANGED('its towers; no launch from it (GCAT)'),
  },
  {
    name: 'LC-21',
    lat: 28.460544,
    lon: -80.540238,
    heading: 115,
    draw: KINDS.mace,
    stood: UNCHANGED('its launch building; Mace to 17 July 1963 (GCAT)'),
  },
  {
    name: 'LC-11',
    lat: 28.475282,
    lon: -80.539523,
    heading: 60,
    draw: (k) => KINDS.atlas(k),
    stood: known(
      '1961-05-05',
      '1967-06-13',
      'documented',
      'drawn as it stood on 5 May 1961; its last launch 1 April 1964, deactivated 1964, its tower sold for salvage 13 June 1967 (GCAT; Cleary, ch. IV; CCSFM)',
    ),
  },
  {
    name: 'LC-12',
    lat: 28.480713,
    lon: -80.541926,
    heading: 60,
    draw: (k) => KINDS.atlas(k, false),
    // its tower burned in September 1959; what replaced it by May 1961 is not established
    stood: known(
      '1961-05-05',
      '1961-08-23',
      'estimated',
      'its tower burned on 24 September 1959; Ranger 1 left it on an Atlas-Agena on 23 August 1961 (GCAT), by when it very probably had a tower again (complexes.md)',
    ),
  },
  {
    name: 'LC-12, a tower again',
    lat: 28.480713,
    lon: -80.541926,
    heading: 60,
    draw: (k) => KINDS.atlas(k),
    stood: known(
      '1961-08-23',
      undefined,
      'estimated',
      'Atlas-Agenas from 23 August 1961 (GCAT), and a mobile service tower photographed there on 3 October 1966 (CCSFM): that one stood ' +
        'from the first is estimated, and when it was built is not found; its form is the Atlas stand-in’s',
    ),
  },
  {
    name: 'LC-13',
    lat: 28.485852,
    lon: -80.544441,
    heading: 60,
    draw: (k) => KINDS.atlas(k),
    stood: known(
      '1961-05-05',
      '1962-07-24',
      'derived',
      'its A-frame tower’s last launch 13 February 1962 (GCAT); a larger square tower photographed under construction on 24 July 1962 ' +
        '(CCSFM), so the old one was gone by then. When it came down after 13 February is not found: drawn until the photograph, estimated for MA-6 and MA-7',
    ),
  },
  {
    name: 'LC-13, its new tower building',
    lat: 28.485852,
    lon: -80.544441,
    heading: 60,
    draw: (k) => KINDS.atlas(k, false),
    stood: known(
      '1962-07-24',
      undefined,
      'derived',
      'the stand and ramp stood on; the new square tower (under construction 24 July 1962 and 14 February 1963, CCSFM; in use by the first ' +
        'Atlas-Agena from it, 17 October 1963, GCAT) has no stand-in of its form and is not drawn',
    ),
  },
  // Complexes 14 and 19 where their own records put them (lc-14.ts, lc-19.ts), each turned to the long axis of its stand
  // and ramp on OpenStreetMap, the ramp to the south (issue #25: derived)
  {
    name: 'LC-14',
    lat: LC14.latitude.value,
    lon: LC14.longitude.value,
    heading: 15,
    draw: (k) => KINDS.atlas(k),
    stood: known(
      '1957-01',
      '1964-01-01',
      'estimated',
      'in use from January 1957 (HAER FL-8-7, pp. 13 and 19), drawn as it was for Mercury, unchanged to Faith 7 (issue #25). The Atlas-Agena ' +
        'work was to begin on 1 January 1964 (NASA SP-4002, entry of 27 April 1963): its real start is not found',
    ),
    pad: LC14,
  },
  {
    name: 'LC-14 for Atlas-Agena',
    lat: LC14.latitude.value,
    lon: LC14.longitude.value,
    heading: 15,
    draw: (k) => KINDS.atlas(k, true, 101),
    stood: known(
      '1964-06-24',
      undefined,
      'documented',
      '"Construction of Gemini-Agena facilities at complex 14 was completed" on 24 June 1964 (NASA SP-4002, Part II(B)): the egress tower ' +
        'gone and a 101 ft umbilical tower in the mast’s place (HAER FL-8-7, pp. 27 and 28; the NHL nomination, Item 7)',
    ),
    pad: LC14,
  },
  {
    name: 'LC-15',
    lat: 28.496278,
    lon: -80.549362,
    heading: 60,
    draw: KINDS.titan,
    stood: known(
      '1961-05-05',
      '1967-06',
      'estimated',
      'converted for Titan II from 1961, which flew from it 7 June 1962 to 9 April 1964; dismantled June 1967 (CCSFM; GCAT). What the conversion changed of what stood is not found: drawn as on 5 May 1961',
    ),
  },
  {
    name: 'LC-16',
    lat: 28.501676,
    lon: -80.551796,
    heading: 60,
    draw: KINDS.titan,
    stood: known(
      '1961-05-05',
      undefined,
      'estimated',
      'Titan II from 16 March 1962 to 29 May 1963; NASA’s for static firing from January 1965, when a test stand was built, its date not found ' +
        '(CCSFM; GCAT). Drawn as on 5 May 1961 throughout: not known to be right after 1961',
    ),
  },
  {
    name: 'LC-19',
    lat: LC19.latitude.value,
    lon: LC19.longitude.value,
    heading: 355,
    draw: KINDS.titan,
    stood: known(
      '1959-06-16',
      '1962-09',
      'documented',
      'accepted 16 June 1959 (CCSFM); its last Titan I 29 January 1962 (GCAT); the Gemini erector’s construction began in September 1962 ' +
        'and was complete on 17 October 1963 (NASA SP-4002, entry of 21 May 1962; Cleary, ch. IV §3, has the remodelling done in August 1963). ' +
        'Rebuilt, it has no stand-in: lc-19.md',
    ),
    pad: LC19,
  },
  {
    name: 'LC-20',
    lat: 28.512176,
    lon: -80.556704,
    heading: 60,
    draw: KINDS.titan,
    stood: known(
      '1961-05-05',
      '1963-09',
      'estimated',
      'its last Titan I 14 December 1961 (GCAT); modified for Titan IIIA, beneficially occupied September 1963, first Titan IIIA 1 September 1964 ' +
        '(Cleary, ch. IV §4). When the work began is not found: drawn as on 5 May 1961 until the occupancy, and the rebuilt complex has no stand-in',
    ),
  },
  {
    name: 'LC-34',
    lat: 28.521839,
    lon: -80.561182,
    heading: 0,
    draw: KINDS.saturn,
    stood: known(
      '1961-05-05',
      '1962-05-09',
      'derived',
      'its umbilical tower stopped at 27 ft (Moonport, ch. 2), through SA-1 and SA-2; a new one begun two weeks after SA-2 of 25 April 1962 ' +
        '(Moonport, ch. 2-7): so until about 9 May 1962',
    ),
  },
  {
    name: 'LC-34, its new umbilical tower',
    lat: LC34.latitude.value,
    lon: LC34.longitude.value,
    pad: LC34,
    heading: 0,
    draw: (k) => KINDS.saturn(k, false),
    clear: 110, // (as the first's: the service structure's track and base)
    stood: known(
      '1962-05-09',
      undefined,
      'estimated',
      'the service structure and pedestal stood on (Saturn I to 28 March 1963, then rebuilt for Saturn IB through 1965: CCSFM; Moonport, ch. 17); ' +
        'the new umbilical tower, its arm in use by SA-3 on 16 November 1962, is not drawn: its height is not established',
    ),
  },
  // Complex 5/6 itself, seen from another pad: its place's own model in its last dated state (`LC5_PLACE`)
  {
    name: 'LC-5',
    lat: LC5.latitude.value,
    lon: LC5.longitude.value,
    heading: 25,
    stood: known(
      '1961-07-21',
      undefined,
      'estimated',
      'its place as built for 21 July 1961 (lc5/model/1961-07.py), its last launch (GCAT). Deactivated in 1962, when a gantry of the complex was ' +
        'scrapped (CCSFM: which is not said; pad 5’s own is not drawn here), and the Air Force Space Museum’s from 31 January 1964 (CCSFM). ' +
        'The blockhouse and pad 6’s slab stand today (lc-5.md); the rest is not known to have changed',
    ),
    own: LC5_PLACE,
    pad: LC5,
  },
];

/** The complexes that stood on a day (ISO date), round a pad: each but the pad itself. */
const standing = (compass: Compass, date: string): Complex[] => COMPLEXES.filter((c) => c.pad !== compass.origin && stood(c.stood, date));

/** What stands round a pad on a day, by name, as `standing` has it: for a test to hold to the data. */
export const neighboursOn = (compass: Compass, date: string): string[] => standing(compass, date).map((c) => c.name);

/** Ground the near complexes' models stand on, where nothing grows: [x, z, radius], compass metres from the pad. */
export const pavedAt = (compass: Compass, date: string): [number, number, number][] =>
  standing(compass, date)
    .filter((c) => c.paved)
    .map((c) => [...compass.at(c.lat, c.lon), c.paved!]);

/** Cape Canaveral Light: OpenStreetMap way 1219644136; 3.73 km from pad 5 on 051 degrees. */
const LIGHTHOUSE = { lat: 28.46036, lon: -80.543454 };

/** Where each complex and the lighthouse stand, for keeping the ground round the near ones clear: [x, z, radius]. */
export const clearingsAt = (compass: Compass, date: string): [number, number, number][] => [
  ...standing(compass, date).map((c): [number, number, number] => [
    ...compass.at(c.lat, c.lon),
    c.clear ?? (c.draw === KINDS.saturn ? 110 : 45),
  ]),
  [...compass.at(LIGHTHOUSE.lat, LIGHTHOUSE.lon), 30],
];

/**
 * The complexes a walker can reach, as built by missions/usa/places/cape-canaveral/complexes/model/1961-05.py: one node a complex,
 * each in its own frame. It is small (places/cape-canaveral/complexes.md gives its size), so it is fetched with the scene.
 */
const NEIGHBOURS: Stood & { model: string } = {
  model: 'models/usa/places/cape-canaveral/complexes/1961-05.glb',
  from: '1961-05-05',
  confidence: 'estimated',
  source:
    'the model is of 5 May 1961 (complexes.md); for 21 July 1961 nothing read says anything permanent on those complexes changed ' +
    '("The neighbours on 21 July 1961"), and for the later flights, 6 km and more away at Complexes 14 and 19, it is drawn the same, ' +
    'not known to have changed: where each movable tower stood on those days is not known',
};
/**
 * The materials that model may wear, by the names its script gives them (the pad's own: places/cape-canaveral/lc5/site.py). Each is
 * one mesh here from the start, empty until the model arrives, so that the look in force (look.ts) and the walker
 * (walk.ts: what is solid) have them before there is anything to see; an unknown name is reported and not drawn.
 */
const WORN_BY_NEIGHBOURS = [
  'concrete',
  'concrete-painted',
  'concrete-block-painted',
  'paint-structure-red',
  'paint-structure-white',
  'paint-structure-grey',
  'paint-launcher-black',
  'galvanised-steel',
  'galvanised-deck',
  'steel-rail',
  'steel-blast-door',
  'roof-tar',
  'shell-gravel',
  'window-void',
];
/**
 * How far above the terrain a near complex's zero stands: the pad's surface over the ground round it, Complex 5's, which
 * their models are built on (complexes/site.py takes lc5/site.py's GROUND; lc-5.ts `grade`).
 */
const PAD_OVER_GROUND = -LC5.grade.value;

/**
 * The near complexes, each where it stood on its own ground and at the level of detail its size on screen calls for
 * (around.ts: the same scenery as what stands round any place). `arrived()` is true once, when something of it has.
 */
function neighbours(groundAt: (x: number, z: number) => number, compass: Compass, date: string): Around | null {
  if (!stood(NEIGHBOURS, date)) return null;
  const things = standing(compass, date).flatMap((c) =>
    c.node
      ? [
          {
            node: c.node,
            place: (node: THREE.Object3D) => {
              const [x, z] = compass.at(c.lat, c.lon);
              node.rotation.y = -THREE.MathUtils.degToRad(c.heading);
              node.position.set(x, groundAt(x, z) + PAD_OVER_GROUND, z);
            },
          },
        ]
      : [],
  );
  return new Around(NEIGHBOURS.model, things, WORN_BY_NEIGHBOURS, 'cape-canaveral/scenery.ts');
}

/**
 * The complexes and the lighthouse that stood on a day (ISO date), as a handful of meshes on the compass round the
 * flight's pad. `groundAt` is the terrain's height at a place (compass metres from the pad). Each far one stands on the highest ground within its pad's reach, its concrete
 * sunk well below that; a near one stands as the pad does, its zero 12 cm over the ground, which is level round it
 * (ground.ts: the clearings). `arrived()` is true once when something of it has arrived late.
 */
export function buildScenery(
  groundAt: (x: number, z: number) => number,
  compass: Compass,
  date: string,
): { objects: THREE.Object3D[]; levels: Levelled[]; arrived: () => boolean } {
  const k = new Kit();
  const stands = (x: number, z: number, reach: number) =>
    Math.max(...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => groundAt(x + ((i % 3) - 1) * reach, z + (Math.floor(i / 3) - 1) * reach)));
  for (const c of standing(compass, date)) {
    if (!c.draw) continue;
    const [x, z] = compass.at(c.lat, c.lon);
    c.draw(k.at(x, stands(x, z, 30), z, c.heading));
  }
  const [lx, lz] = compass.at(LIGHTHOUSE.lat, LIGHTHOUSE.lon);
  const groundY = stands(lx, lz, 5);
  // The lighthouse: a cast-iron tower 151 ft tall, three black and three white bands from the foot, a black lantern
  // (documented); its taper and the brick oil house beside it are drawn by eye.
  k.at(lx, groundY, lz);
  const tower = 151 * FT - 6,
    bands = 6;
  for (let i = 0; i < bands; i++)
    k.drum(i % 2 ? 'white' : 'black', 4.1 - (2.0 * i) / bands, 4.1 - (2.0 * (i + 1)) / bands, tower / bands, 0, (tower * i) / bands, 0, 20);
  k.drum('black', 2.9, 2.9, 0.4, 0, tower, 0, 20)
    .drum('dark', 1.6, 1.6, 3.2, 0, tower + 0.4, 0, 12)
    .drum('black', 1.9, 0.2, 2.2, 0, tower + 3.6, 0, 12);
  k.box('red', 4, 3, 6, 9, 0, 0).box('dark', 4.4, 0.5, 6.4, 9, 3, 0); // the oil house
  const near = neighbours(groundAt, compass, date);
  const pads = standing(compass, date).flatMap((c) => (c.own && c.pad ? [ownPlace(c.own, c.pad, groundAt, compass)] : []));
  const around = [...(near ? [near] : []), ...pads];
  return {
    objects: [...k.meshes(), ...around.map((a) => a.group)],
    levels: around,
    arrived: () => around.map((a) => a.arrived()).some(Boolean),
  };
}

/**
 * Another pad's own place, seen from the origin: its model (built in its frame, feet and all, as its flights stand in it)
 * put where that frame lies round the origin (compass.ts `frame`): turned from its frame to the compass, and its zero at
 * its own grade over the land there, read off its clearing beside the pad, which the land keeps level (ground.ts).
 */
function ownPlace(own: NonNullable<Complex['own']>, pad: SiteDef, groundAt: (x: number, z: number) => number, compass: Compass): Around {
  const frame = ownFrame(pad, groundAt, compass);
  const things = own.nodes.map((node) => ({ node, place: (o: THREE.Object3D) => o.applyMatrix4(frame) }));
  return new Around(own.model, things, own.wears, 'cape-canaveral/scenery.ts');
}

/** Where another pad's frame lies round the origin: its frame turned to the compass, its zero at its grade over the land there. */
export function ownFrame(pad: SiteDef, groundAt: (x: number, z: number) => number, compass: Compass): THREE.Matrix4 {
  const at = compass.frame(pad);
  // (its frame's +X on the compass, 25 m along which the land is the clearing's, off the track that runs under the pad)
  const level = groundAt(at.x + 25 * Math.cos(at.turn), at.z + 25 * Math.sin(at.turn)) - pad.grade.value;
  return new THREE.Matrix4().makeRotationY(-at.turn).setPosition(at.x, level, at.z);
}
