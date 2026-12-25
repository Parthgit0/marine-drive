// The road: a line across the hillside with two hairpins, and how steep it is all the way along. No drawing here, so it also runs in Node.
// World: x = metres east, z = metres south, y = metres up from the start line.
export const HALF = 3.1, SHOULDER = 4.3, RAIL = 3.95; // half the tarmac, where the gravel ends, where the barrier stands
export const BASE = 1420; // metres above the sea at the start line
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

const bend = (x, z, r, side) => [0, 30, 60, 90, 120, 150, 180].map(a => [x + side * Math.sin(a * Math.PI / 180) * r, z + Math.cos(a * Math.PI / 180) * r]);
const LINE = [
  [-208, 67], [-186, 65], [-165, 62], [-110, 50], [-50, 50], [10, 36], [70, 34], [125, 22],
  ...bend(158, 4, 16, 1),
  [128, -15], [80, -14], [30, -30], [-30, -32], [-85, -47], [-118, -51],
  ...bend(-140, -67, 16, -1),
  [-112, -86], [-60, -86], [-5, -104], [50, -104], [100, -120], [140, -124], [176, -127],
];
const LEAD = 43; // metres of road before the start line

// steepness in per cent at metres past the start line; straight lines in between
const STEEP = [[-60, 0], [-8, 0], [30, 6.5], [150, 8.5], [215, 10.5], [280, 8], [325, 5], [385, 5], [425, 8.5], [520, 9.5], [560, 12.5], [610, 9], [675, 5.5], [735, 5.5], [775, 9], [870, 10.5], [930, 7], [985, 1.5], [1000, 0], [1100, 0]];
const steepAt = s => { let i = 1; while (i < STEEP.length - 1 && STEEP[i][0] < s) i++; const [a, p] = STEEP[i - 1], [b, q] = STEEP[i]; return (p + (q - p) * Math.max(0, Math.min(1, (s - a) / (b - a)))) / 100; };

function line() { // centripetal Catmull-Rom, then points one metre apart
  const P = LINE, out = [], at = (p0, p1, p2, p3, u) => {
    const k = (a, b) => Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1e-3, t0 = 0, t1 = k(p0, p1), t2 = t1 + k(p1, p2), t3 = t2 + k(p2, p3), t = t1 + (t2 - t1) * u;
    const L = (a, b, ta, tb) => [0, 1].map(i => (a[i] * (tb - t) + b[i] * (t - ta)) / (tb - ta));
    const A = L(p0, p1, t0, t1), B = L(p1, p2, t1, t2), C = L(p2, p3, t2, t3);
    return L(L(A, B, t0, t2), L(B, C, t1, t3), t1, t2);
  };
  const end = (a, b) => [2 * a[0] - b[0], 2 * a[1] - b[1]], Q = [end(P[0], P[1]), ...P, end(P.at(-1), P.at(-2))];
  for (let i = 1; i < Q.length - 2; i++) for (let k = 0; k < 40; k++) out.push(at(Q[i - 1], Q[i], Q[i + 1], Q[i + 2], k / 40));
  out.push(P.at(-1));
  const pts = [out[0]]; let need = 1;
  for (let i = 1, a = out[0]; i < out.length;) { const b = out[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < need) { need -= d; a = b; i++; } else { a = [a[0] + (b[0] - a[0]) * need / d, a[1] + (b[1] - a[1]) * need / d]; pts.push(a); need = 1; } }
  return pts;
}

const pts = line(), n = pts.length;
/** One point a metre: X, Z, Y and the unit direction DX, DZ. s runs from -LEAD; index = s + LEAD. */
export const X = new Float64Array(n), Z = new Float64Array(n), Y = new Float64Array(n), DX = new Float64Array(n), DZ = new Float64Array(n), G = new Float64Array(n);
pts.forEach(([x, z], i) => { X[i] = x; Z[i] = z; const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); DX[i] = (b[0] - a[0]) / l; DZ[i] = (b[1] - a[1]) / l; G[i] = steepAt(i - LEAD); });
Y[LEAD] = 0; for (let i = LEAD + 1; i < n; i++) Y[i] = Y[i - 1] + (G[i] + G[i - 1]) / 2; for (let i = LEAD - 1; i >= 0; i--) Y[i] = Y[i + 1] - (G[i] + G[i + 1]) / 2;
export const N = n, S0 = -LEAD, S1 = n - 1 - LEAD;
export const FINISH = 1000 <= S1 - 20 ? 1000 : S1 - 25;
export const TOP = Y[FINISH + LEAD];
/** Level gravel at both ends, with room to turn round. */
export const PADS = [{ x: X[8], z: Z[8], y: Y[8], r: 15 }, { x: X[n - 8], z: Z[n - 8], y: Y[n - 8], r: 25 }];
/** The hairpins: where they start and end, and their middle. */
export const HAIRPINS = [[158, 4], [-140, -67]].map(([x, z], i) => { const near = [...X.keys()].filter(k => Math.hypot(X[k] - x, Z[k] - z) < 17.5); return { n: 2 - i, x, z, r: 16, side: i ? -1 : 1, s0: near[0] - LEAD, s1: near.at(-1) - LEAD }; });

/** The road at s metres past the start line. */
export function at(s, o = {}) { const f = Math.max(0, Math.min(n - 1.001, s + LEAD)), i = Math.floor(f), t = f - i, m = A => A[i] + (A[i + 1] - A[i]) * t; o.x = m(X); o.z = m(Z); o.y = m(Y); o.dx = m(DX); o.dz = m(DZ); o.grade = m(G); return o; }
/** The nearest point of the road. o: metres to the right of it, when riding up. hint: index near which to look first. */
export function locate(x, z, out = {}) {
  let b = 0, bd = 1e18; for (let i = 0; i < n; i += 4) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < bd) { bd = d; b = i; } }
  for (let i = Math.max(0, b - 4), e = Math.min(n - 1, b + 4); i <= e; i++) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < bd) { bd = d; b = i; } }
  const along = (x - X[b]) * DX[b] + (z - Z[b]) * DZ[b], f = Math.max(0, Math.min(n - 1, b + along)), i = Math.min(n - 2, Math.floor(f)), t = f - i, px = X[i] + (X[i + 1] - X[i]) * t, pz = Z[i] + (Z[i + 1] - Z[i]) * t, qx = x - px, qz = z - pz;
  out.s = f - LEAD; out.y = Y[i] + (Y[i + 1] - Y[i]) * t; out.d = Math.hypot(qx, qz); out.dx = DX[b]; out.dz = DZ[b]; out.x = px; out.z = pz; out.o = Math.sign(qx * -DZ[b] + qz * DX[b]) * out.d || 0; return out;
}
export { smooth };
