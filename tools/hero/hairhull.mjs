// The mass of the hair, in the head's centimetres: smooth over the crown, parted near the middle, then a dozen long clumps that fall in soft waves,
// some before each shoulder, the rest over the hood and the top of the rucksack. Loose locks are laid over it (curls.mjs).
import { clamp, lerp, sstep, gau, smin, smax, cut, ell, noise, curve } from './sdf.mjs'; import * as W from './wear.mjs'; import * as H from './head.mjs'; import { V3, HEAD } from '../../src/hero/rig.js';
const { add, sub, dot, cross, norm } = V3;
export const PART = (y, z) => 1.0 - .06 * z; // where the parting runs
/** how far round the head a strand lies, in cm: strands run across this */
export const strand = (x, y, z) => { const X = Math.abs(x); return lerp(8.6 * (Math.atan2(X, z + 1) - 1.5708), -z, sstep(3.5, 9, y)); };
/** what the hair must stay out of below the head: coat, hood, collar, bag and neck. Place in the head's centimetres, distance in cm */
export const wear = (x, y, z) => { const Y = y + HEAD[1], Z = z + HEAD[2]; return Math.min(W.jacket(x, Y, Z), W.hoodS(x, Y, Z), W.trim(x, Y, Z), W.bag(x, Y, Z), W.jumper(x, Y, Z), y < -7 ? H.neck(x, y, z) : 9); };
// ---------- the clumps. at: where the middle of the clump runs; w, h: half its width and thickness; ph: phase of its wave
const clump = (at, o) => { const s = o.s ?? 1, front = o.front, n = 44; let P = curve(at.map(p => [p[0] * s, p[1], p[2]]), n); const th = u => lerp(1.25, .62, sstep(.25, 1, u)) * (o.h ?? 1), wd = u => o.w * lerp(.8, 1, sstep(0, .25, u)) * lerp(1, .36, sstep(.45, 1, u));
  const out = front ? norm([.12 * s, .12, 1]) : norm([0, .62, -.8]), clear = () => { for (let i = 0; i <= n; i++) for (let k = 0; k < 14; k++) { if (P[i][1] > -9.5) break; const gap = th(i / n) + .4 - wear(...P[i]); if (gap <= 0) break; P[i] = add(P[i], out, Math.min(gap, 1.5) * .7 + .02); } }, soft = m => { for (let q = 0; q < m; q++) P = P.map((p, i) => i === 0 || i === n ? p : p.map((v, a) => .5 * v + .25 * (P[i - 1][a] + P[i + 1][a]))); }; clear(); soft(6); clear(); soft(2);
  const frame = () => { const F = P.map((p, i) => { const T = norm(sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)])), k = sstep(-6, -16, p[1]), r = norm([p[0], 0, p[2] + 1.2]), m = norm(add(r.map(v => v * (1 - k)), front ? norm([.3 * s, .1, 1]) : norm([.12 * s, lerp(.75, .3, sstep(-14, -20, p[1])), -.7]), k)), N = norm(add(m, T, -dot(m, T))); return { p, T, N, S: cross(T, N) }; }); return F; };
  let F = frame(), L = [0]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + Math.hypot(...sub(P[i], P[i - 1]))); const amp = o.amp ?? 1;
  P = F.map((f, i) => { const a = L[i] / (o.wl ?? 13) * 6.283 + o.ph, k = amp * sstep(1.5, 11, L[i]); return add(add(f.p, f.S, .72 * k * (Math.sin(a) + .25 * Math.sin(a * .47 + o.ph * 5))), f.N, .42 * k * (Math.cos(a) + .4)); }); clear(); soft(1); F = frame(); L = [0]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + Math.hypot(...sub(P[i], P[i - 1])));
  const lo = [0, 1, 2].map(a => Math.min(...P.map(p => p[a])) - o.w), hi = [0, 1, 2].map(a => Math.max(...P.map(p => p[a])) + o.w); return { ...o, n, P, F, L, len: L[n], th, wd, lo, hi }; };
export const CLUMPS = [
  // before her left shoulder
  clump([[5.6, 6, 1.9], [7.0, 2, 2.2], [8.1, -2.5, 2.5], [8.9, -7, 2.8], [8.9, -12, 4.4], [8.7, -17, 7], [8.1, -23, 9], [7.3, -29, 10.5], [6.9, -33.5, 11.4]], { front: 1, w: 3.1, ph: .3 }),
  clump([[6.2, 6, -.8], [7.8, 2, -.7], [9.0, -3, -.5], [10, -8, -.2], [10.9, -13, 1.6], [11.6, -17.5, 4.8], [11.4, -23, 7.2], [10.9, -28.5, 8.6]], { front: 1, w: 2.9, ph: 1.0, wl: 12.2 }),
  // before her right one: fewer
  clump([[5.7, 6, 1.7], [7.1, 2, 2.0], [8.2, -2.5, 2.4], [9.0, -7, 2.7], [9.2, -12, 4.2], [9.1, -17, 6.8], [8.8, -23, 8.8], [8.4, -31, 10.4]], { s: -1, front: 1, w: 3.1, ph: 1.4, wl: 13.5 }),
  clump([[6.2, 6, -1], [7.8, 2, -.9], [9.1, -3, -.7], [10.2, -8, -.3], [11.3, -13, 1.4], [12.1, -17.5, 4.4], [12.2, -25, 7]], { s: -1, front: 1, w: 2.1, h: .85, ph: 2.1, wl: 12.4 }),
  // behind: over the hood, down to the top of the bag
  ...[[8.8, 1, -29.5, 3.0, .4], [5.0, 1, -34, 3.7, 1.5], [1.4, 1, -31.5, 3.1, .1], [2.2, -1, -35, 3.7, .5 + Math.PI], [5.8, -1, -30.5, 3.1, 2.4], [9.1, -1, -33, 3.3, 3.3]].map(([x, s, tip, w, ph]) => { const e = x > 8 ? 1 : 0, z0 = -Math.sqrt(Math.max(4, 104 - x * x * 1.02)) - .2; return clump([[x * .72, 6, z0 + 3], [x * .9, 1.5, z0 + 1], [x, -3, z0 - .1], [x * 1.05, -6.5, z0 - 1.4 - e], [x * 1.08, -10.2, z0 - 3.4 - 2 * e], [x * 1.08, -12.6, -15.6], [x * 1.05, -15.4, -19.0], [x * 1.02, -19.8, -22], [x, -23.6, -26], [x * .98, -27.4, -29.4], [x * .96, (tip - 27.4) / 2, -30.6], [x * .94, tip, -30.8]], { s, w, ph, wl: 13.5 + (tip % 3), amp: 1 + .16 * (tip % 3) }); }),
];
const N0 = { d: 0, i: 0, t: 0 }; const nearest = (c, x, y, z) => { const { P, n } = c; let b = 1e9; for (let i = 0; i < n; i++) { const a = P[i], q = P[i + 1], ux = q[0] - a[0], uy = q[1] - a[1], uz = q[2] - a[2], vx = x - a[0], vy = y - a[1], vz = z - a[2], t = clamp((vx * ux + vy * uy + vz * uz) / (ux * ux + uy * uy + uz * uz), 0, 1), dx = vx - ux * t, dy = vy - uy * t, dz = vz - uz * t, d = dx * dx + dy * dy + dz * dz; if (d < b) { b = d; N0.i = i; N0.t = t; } } N0.d = Math.sqrt(b); return N0; };
/** the clump at u (0 root .. 1 tip): place, way it runs, side, outward, half width and thickness */
export const along = (c, u) => { const v = clamp(u, 0, 1) * c.n, i = Math.min(c.n - 1, Math.floor(v)), t = v - i, a = c.F[i], b = c.F[i + 1], m = k => a[k].map((q, j) => lerp(q, b[k][j], t)); return { p: m('p'), T: norm(m('T')), S: norm(m('S')), N: norm(m('N')), w: c.wd(u), h: c.th(u) }; };
/** where a point lies in a clump: u along it, a across (-1..1), b outward (-1..1) */
export const within = (c, x, y, z) => { const q = nearest(c, x, y, z), u = (q.i + q.t) / c.n, f = along(c, u), v = [x - f.p[0], y - f.p[1], z - f.p[2]]; return { u, a: dot(v, f.S) / f.w, b: dot(v, f.N) / f.h }; };
const END = .93; // the bed stops short: only loose locks reach the tips
function fall(c, x, y, z) { const bx = Math.max(c.lo[0] - x, x - c.hi[0], 0), by = Math.max(c.lo[1] - y, y - c.hi[1], 0), bz = Math.max(c.lo[2] - z, z - c.hi[2], 0), far = Math.hypot(bx, by, bz); if (far > 2.5) return far; const q = nearest(c, x, y, z); let i = q.i, t = q.t; if (q.d > 5) return q.d - 2.7; const u = Math.min(END, (i + t) / c.n); i = Math.min(c.n - 1, Math.floor(u * c.n)); t = u * c.n - i; const A = c.F[i], B = c.F[i + 1], g = (k, j) => A[k][j] + (B[k][j] - A[k][j]) * t, vx = x - g('p', 0), vy = y - g('p', 1), vz = z - g('p', 2), a = vx * g('S', 0) + vy * g('S', 1) + vz * g('S', 2), b = vx * g('N', 0) + vy * g('N', 1) + vz * g('N', 2), o = u >= END ? Math.max(0, vx * g('T', 0) + vy * g('T', 1) + vz * g('T', 2)) : 0, w = c.wd(u) * .94, h = c.th(u) * .9, k0 = Math.hypot(a / w, b / h), k1 = Math.hypot(a / w / w, b / h / h), d = k0 < 1e-4 ? -h : k0 * (k0 - 1) / k1; return o ? Math.hypot(Math.max(d, -.0), o) + Math.min(d, 0) : d; }
export function hull(x, y, z) {
  const X = Math.abs(x); let d = ell(x, y, z, 0, 3.5, -1.0, 8.35, 9.2, 10.1);
  d = smin(d, ell(X, y, z, 6.3, -.9, -1.6, 2.7, 6.6, 4.6), 3); d = smin(d, ell(x, y, z, 0, -2.2, -6.2, 7.6, 7.2, 4.5), 3); // sides, back
  d += .3 * gau(x - PART(y, z), .5) * sstep(6, 9, y) * sstep(-7, -1, z); // the parting
  d -= .16 * noise(x * .33, y * .2, z * .33) + .1 * noise(strand(x, y, z) * .55, y * .06, x > 0 ? 3 : 8) * sstep(11, 6, y); // even and quiet: it is only the bed the locks lie on, and every ridge in it came through them as a dark spot
  if (y < 8) for (const c of CLUMPS) d = smin(d, fall(c, x, y, z) + .22 * Math.max(0, y), c.front ? lerp(1.8, 1.1, sstep(-3, -12, y)) : lerp(3.2, 1.1, sstep(-10, -16, y)));
  const f = Math.hypot((x - .25) / lerp(5.6, 6.7, sstep(4, -3, y)), (y + 1.7) / 8.25); if (y > -11 && z > 0) d = cut(d, Math.max((f - 1) * 6.2, 2.0 - z + .2 * Math.max(0, -y - 1)), .9); // the face
  return d * .8;
}
/** how far along its length a hair is at a place: 0 at the parting, 1 at the longest tips. Colours follow this */
export const grown = (x, y, z) => { const over = y > 2 ? 9 * Math.acos(clamp((y - 2) / 10.5, -1, 1)) * lerp(.35, 1, sstep(.3, 6, Math.abs(x - PART(y, z)) + Math.max(0, -z - 5))) : 14 + (2 - y); return clamp((over + .15 * Math.max(0, -z - 12)) / lerp(48, 54, sstep(-6, -14, z)), 0, 1); };
/** who carries it: the head above, the chest where it lies on the coat, the neck between */
export const carried = (x, y, z) => { const back = sstep(-1, -8, z), a = lerp(-3, -4, back), b = lerp(-19, -12.8, back), q = 2 * clamp((a - y) / (a - b), 0, 1); return q < 1 ? [['head', 1 - q], ['neck', q]] : [['neck', 2 - q], ['chest', q - 1]]; };
/** relief of the strands: [height -1..1, tint] */
const O = [0, 0]; export function curls(x, y, z) { const s = strand(x, y, z), w = noise(s * .8, y * .07, x > 0 ? 3 : 8), a = Math.sin(s * 5.2 + 5 * w), b = Math.sin(s * 14 + 7 * noise(s * 1.3, y * .1, 5)); O[0] = .55 * a + .45 * b; O[1] = .6 * w + .4 * b; return O; }
export const clay = (x, y, z) => Math.min(hull(x, y, z), wear(x, y, z), H.sdf(x, y, z)); export const sdf = hull; export const tint = (x, y, z) => { const h = hull(x, y, z), w = wear(x, y, z); return h < Math.min(w, H.sdf(x, y, z)) ? [.75, .58, .32] : w < .1 ? [.35, .4, .5] : [.7, .5, .4]; };
export const views = [[0, 0, 30, 0, -10, 0], [40, 4, 30, 0, -10, 0], [90, 0, 30, 0, -10, -6], [160, 10, 30, 0, -10, -6], [180, 20, 30, 0, -10, -6], [-40, 4, 30, 0, -10, 0]];
