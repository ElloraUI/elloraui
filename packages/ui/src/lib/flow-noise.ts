/**
 * Small dependency-free 2D simplex noise used by the flow-field and halftone
 * backgrounds. The permutation table is seeded deterministically so a static
 * frame looks identical across renders and server/client hydration.
 */

const F2 = 0.5 * (Math.sqrt(3) - 1);
const G2 = (3 - Math.sqrt(3)) / 6;

const GRAD = new Float32Array([
  1, 1, -1, 1, 1, -1, -1, -1, 1, 0, -1, 0, 0, 1, 0, -1,
]);

const PERM = new Uint8Array(512);

{
  const base = new Uint8Array(256);
  for (let i = 0; i < 256; i += 1) base[i] = i;

  let seed = 0x2f6e2b1;
  for (let i = 255; i > 0; i -= 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const value = base[i];
    base[i] = base[j];
    base[j] = value;
  }

  for (let i = 0; i < 512; i += 1) PERM[i] = base[i & 255];
}

function corner(gi: number, x: number, y: number): number {
  const g = (gi & 7) * 2;
  let t = 0.5 - x * x - y * y;
  if (t < 0) return 0;
  t *= t;
  return t * t * (GRAD[g] * x + GRAD[g + 1] * y);
}

/** Returns smooth 2D simplex noise in roughly `[-1, 1]`. */
export function simplex2(x: number, y: number): number {
  const s = (x + y) * F2;
  const i = Math.floor(x + s);
  const j = Math.floor(y + s);
  const t = (i + j) * G2;
  const x0 = x - (i - t);
  const y0 = y - (j - t);

  const i1 = x0 > y0 ? 1 : 0;
  const j1 = x0 > y0 ? 0 : 1;

  const x1 = x0 - i1 + G2;
  const y1 = y0 - j1 + G2;
  const x2 = x0 - 1 + 2 * G2;
  const y2 = y0 - 1 + 2 * G2;

  const ii = i & 255;
  const jj = j & 255;

  const gi0 = PERM[ii + PERM[jj]];
  const gi1 = PERM[ii + i1 + PERM[jj + j1]];
  const gi2 = PERM[ii + 1 + PERM[jj + 1]];

  const n0 = corner(gi0, x0, y0);
  const n1 = corner(gi1, x1, y1);
  const n2 = corner(gi2, x2, y2);

  return 70 * (n0 + n1 + n2);
}
