/**
 * The clouds' two tiles of noise, as numbers: no three, no page, so that a worker can make them while the page loads
 * (cloudnoise.worker.ts) and the page itself can where there is no worker, or it is wanted this instant (clouds.ts).
 * The same code either way, so the same bytes: tests/cloudnoise.test.mjs holds their digests.
 */
import { hash2 } from './field.ts';

/** Texels a side of the billows' tile. */
export const NOISE = 64;
/** Texels a side of the detail's tile. */
export const DETAIL_SIDE = 64;

/**
 * Evaluate one 3D tiling Worley octave of `cells` cells across an `n^3` grid, writing each voxel's ball value
 * (`sqrt(max(0, 1 - best * 2.2))`) through `put(index, value)` and yielding every 8 slices so the page can breathe.
 */
function* worleyOctave(n: number, cells: number, seed: number, put: (index: number, value: number) => void): Generator<void, void> {
  const c2 = cells * cells;
  const points = new Float32Array(c2 * cells * 3);
  for (let i = 0; i < cells; i++)
    for (let j = 0; j < cells; j++)
      for (let k = 0; k < cells; k++) {
        const at = ((i * cells + j) * cells + k) * 3;
        points[at] = hash2(i * cells + j, k, seed);
        points[at + 1] = hash2(i * cells + j, k, seed + 1);
        points[at + 2] = hash2(i * cells + j, k, seed + 2);
      }
  const per = n / cells;
  const coord = new Float64Array(n);
  const cellIdx = new Int32Array(n);
  const wx = new Int32Array(n * 3);
  const wy = new Int32Array(n * 3);
  const wz = new Int32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const p = (i + 0.5) / per;
    coord[i] = p;
    const c = Math.floor(p);
    cellIdx[i] = c;
    const w0 = (((c - 1) % cells) + cells) % cells;
    const w1 = ((c % cells) + cells) % cells;
    const w2 = (((c + 1) % cells) + cells) % cells;
    const o = i * 3;
    wx[o] = w0 * c2;
    wx[o + 1] = w1 * c2;
    wx[o + 2] = w2 * c2;
    wy[o] = w0 * cells;
    wy[o + 1] = w1 * cells;
    wy[o + 2] = w2 * cells;
    wz[o] = w0;
    wz[o + 1] = w1;
    wz[o + 2] = w2;
  }
  for (let z = 0; z < n; z++) {
    const pz = coord[z]!;
    const cz = cellIdx[z]!;
    const wz0 = wz[z * 3]!,
      wz1 = wz[z * 3 + 1]!,
      wz2 = wz[z * 3 + 2]!;
    const zOff = z * n;
    for (let y = 0; y < n; y++) {
      const py = coord[y]!;
      const cy = cellIdx[y]!;
      const wy0 = wy[y * 3]!,
        wy1 = wy[y * 3 + 1]!,
        wy2 = wy[y * 3 + 2]!;
      const zyOff = (zOff + y) * n;
      for (let x = 0; x < n; x++) {
        const px = coord[x]!;
        const cx = cellIdx[x]!;
        const wx0 = wx[x * 3]!,
          wx1 = wx[x * 3 + 1]!,
          wx2 = wx[x * 3 + 2]!;
        let best = 9;
        for (let dz = -1; dz <= 1; dz++) {
          const zIdx = dz === -1 ? wz0 : dz === 0 ? wz1 : wz2;
          const bcz = cz + dz - pz;
          for (let dy = -1; dy <= 1; dy++) {
            const yz = (dy === -1 ? wy0 : dy === 0 ? wy1 : wy2) + zIdx;
            const bcy = cy + dy - py;
            const a0 = (wx0 + yz) * 3;
            const ex0 = cx - 1 + points[a0]! - px,
              ey0 = bcy + points[a0 + 1]!,
              ez0 = bcz + points[a0 + 2]!;
            const d0 = ex0 * ex0 + ey0 * ey0 + ez0 * ez0;
            if (d0 < best) best = d0;
            const a1 = (wx1 + yz) * 3;
            const ex1 = cx + points[a1]! - px,
              ey1 = bcy + points[a1 + 1]!,
              ez1 = bcz + points[a1 + 2]!;
            const d1 = ex1 * ex1 + ey1 * ey1 + ez1 * ez1;
            if (d1 < best) best = d1;
            const a2 = (wx2 + yz) * 3;
            const ex2 = cx + 1 + points[a2]! - px,
              ey2 = bcy + points[a2 + 1]!,
              ez2 = bcz + points[a2 + 2]!;
            const d2 = ex2 * ex2 + ey2 * ey2 + ez2 * ez2;
            if (d2 < best) best = d2;
          }
        }
        const v = 1 - best * 2.2;
        put(zyOff + x, v > 0 ? Math.sqrt(v) : 0);
      }
    }
    if (z % 8 === 7) yield;
  }
}

/**
 * The billows: three octaves of round lumps (cellular noise made into balls: 1 at a lump's heart,
 * falling to 0 in the creases between), 5, 11 and 23 to a tile, in red, green and blue; each has a
 * mean of 0.54 (LUMPS). It repeats every NOISE texels. Made a few slices at a time:
 * `CloudPass.warm` has it made before anyone is looking. RGBA, a texel after another, x fastest.
 */
export function* billowsData(): Generator<void, Uint8Array<ArrayBuffer>> {
  const n = NOISE;
  const data = new Uint8Array(n * n * n * 4);
  for (const [channel, cells] of [5, 11, 23].entries()) {
    yield* worleyOctave(n, cells, 700 + channel * 3, (idx, v) => {
      data[idx * 4 + channel] = Math.round(255 * v);
    });
  }
  for (let i = 3; i < data.length; i += 4) data[i] = 255;
  return data;
}

/**
 * The detail that wears a cloud's skin: the same round lumps, finer (4, 8 and 16 to a tile of DETAIL_TILE metres:
 * 64, 32 and 16 m), added into one value, 1 at a lump's heart and 0 in a crease; its mean is about 0.54 too. It
 * repeats every DETAIL_SIDE texels. Made a few slices at a time, as the billows are. One byte a texel.
 */
export function* detailData(): Generator<void, Uint8Array<ArrayBuffer>> {
  const n = DETAIL_SIDE;
  const sum = new Float32Array(n * n * n);
  for (const [octave, [cells, weight]] of (
    [
      [4, 0.42],
      [8, 0.33],
      [16, 0.25],
    ] as const
  ).entries()) {
    yield* worleyOctave(n, cells, 900 + octave * 3, (idx, v) => {
      sum[idx]! += weight * v;
    });
  }
  const data = new Uint8Array(n * n * n);
  for (let i = 0; i < data.length; i++) data[i] = Math.round(255 * sum[i]!);
  return data;
}
