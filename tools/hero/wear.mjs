// Her clothes, bag and shoes, in the body's centimetres (src/hero/rig.js). Every garment is a solid with its hems hollowed out; what nobody can see is thrown away later.
import { clamp, lerp, sstep, gau, smin, smax, cut, ell, cap, rbox, curve, near, spline, noise, fbm, hash } from './sdf.mjs'; import { LEFT as J, HAND, V3 } from '../../src/hero/rig.js';
const ab = x => Math.sqrt(x * x + .01) - .05;
// ---------- limbs as tubes: where along (s, cm), which way round (f, -pi..pi) and how far out (r)
export const T = { s: 0, f: 0, r: 0 };
const tube = (A, B, C, ref) => { const L1 = Math.hypot(...V3.sub(B, A)), L2 = Math.hypot(...V3.sub(C, B)), d1 = V3.norm(V3.sub(B, A)), d2 = V3.norm(V3.sub(C, B)), mk = d => { const u = V3.norm(V3.add(ref, d, -V3.dot(ref, d))); return [u, V3.cross(d, u)]; }, [u1, v1] = mk(d1), [u2, v2] = mk(d2), m = V3.norm(V3.add(d1, d2));
  return (x, y, z) => { x -= B[0]; y -= B[1]; z -= B[2]; const side = x * m[0] + y * m[1] + z * m[2], w = sstep(-7, 7, side), t1 = x * d1[0] + y * d1[1] + z * d1[2], t2 = x * d2[0] + y * d2[1] + z * d2[2]; const a1 = x * u1[0] + y * u1[1] + z * u1[2], b1 = x * v1[0] + y * v1[1] + z * v1[2], a2 = x * u2[0] + y * u2[1] + z * u2[2], b2 = x * v2[0] + y * v2[1] + z * v2[2], a = a1 + (a2 - a1) * w, b = b1 + (b2 - b1) * w; T.s = L1 + t1 + (t2 - t1) * w; T.r = Math.hypot(a, b); T.f = Math.atan2(b, a); return T; }; };
export const armT = tube(J.arm, J.fore, J.hand, HAND.n), legT = tube(J.thigh, J.shin, J.foot, [0, 0, 1]); // f = 0: the inside of the arm; the front of the leg
export const ARM = 54, LEG = 86;
// ---------- creases: short curved folds drawn one by one on a tube or a panel. Each has a valley and a soft swell on both sides.
const crease = (L, per) => (s, f) => { let d = 0; for (const c of L) { let df = f - c.f; if (per) df -= Math.round(df / per) * per; const x = s - c.s; if (Math.abs(x) > c.R || Math.abs(df) > c.R) continue; let u = x * c.cs + df * c.sn; const v0 = -x * c.sn + df * c.cs, v = v0 - c.k * u * u; u /= c.l; if (u > 1 || u < -1) continue; const t = v / c.w, e = (1 - u * u) ** 2; if (t < 5 && t > -5) d += c.d * e * (Math.exp(-t * t) - .72 * Math.exp(-((t - 1.9) ** 2) * .55) - .38 * Math.exp(-((t + 1.9) ** 2) * .55)); } return d; };
const C = (s, f, ang, l, w, d, k = 0) => ({ s, f, cs: Math.cos(ang), sn: Math.sin(ang), l, w, d, k, R: l + w * 5 });
const scatter = (n, seed, g) => Array.from({ length: n }, (_, i) => g((k = 0) => hash(i * 7 + k, seed), i));
// sleeve: f is turned into cm round the arm (x6)
const slv = crease([...scatter(15, 11, h => { const o = (h(1) - .5) * 15; return C(27.5 + o, -1 + (h(2) - .5) * 9 , Math.PI / 2 + o * .055 + (h(3) - .5) * .35, 4.5 + h(4) * 4.5, .42 + h(5) * .32, .3 + h(6) * .32, (h(7) - .5) * .05); }), ...scatter(16, 12, h => C(33 + h(1) * 17, (h(2) - .5) * 36, Math.PI / 2 + (h(3) - .5) * 1.1, 4 + h(4) * 5, .4 + h(5) * .4, .16 + h(6) * .26, (h(7) - .5) * .06)), ...scatter(10, 13, h => C(3 + h(1) * 19, (h(2) - .5) * 36, (h(3) - .5) * 1.1, 5 + h(4) * 6, .6 + h(5) * .6, .14 + h(6) * .22, (h(7) - .5) * .05)), ...scatter(5, 14, (h, i) => C(46 + i * 1.3, (h(2) - .5) * 36, Math.PI / 2 + (h(3) - .5) * .5, 6 + h(4) * 5, .45, .22 + h(6) * .14, (h(7) - .5) * .04))], 37.7);
const Rarm = spline([[-6, 1], [-2, 3.1], [2, 5.4], [7, 6.1], [18, 5.75], [29, 5.45], [40, 5.0], [48, 4.75], [51, 4.5], [55, 4.5]]);
// torso: f in cm from the middle of the front, s = height
const trs = crease([...scatter(12, 21, (h, i) => { const m = i & 1 ? 1 : -1; return C(95 + h(1) * 9, m * (6 + h(2) * 42), Math.PI / 2 + (h(3) - .5) * .7, 5 + h(4) * 8, .6 + h(5) * .5, .22 + h(6) * .28, (h(7) - .5) * .03); }), ...scatter(10, 22, (h, i) => { const m = i & 1 ? 1 : -1; return C(121 + h(1) * 13, m * (12 + h(2) * 9), m * (.55 + h(3) * .5), 6 + h(4) * 6, .55 + h(5) * .5, .2 + h(6) * .3, m * .02); }), ...scatter(12, 23, (h, i) => { const m = i & 1 ? 1 : -1; return C(104 + h(1) * 18, m * (8 + h(2) * 40), Math.PI / 2 + m * (h(3) * .8 - .2), 5 + h(4) * 8, .7 + h(5) * .6, .14 + h(6) * .2, (h(7) - .5) * .03); })], 105);
// leg: whiskers at the hip, folds behind and round the knee, stacks above the shoe
const lgs = crease([...scatter(7, 31, (h, i) => C(-1 + i * 2.6 + h(1), -7 + h(2) * 9, Math.PI / 2 - .35 - h(3) * .3, 6 + h(4) * 4, .42, .15 + h(6) * .13, .02)), ...scatter(12, 32, (h, i) => C(37 + h(1) * 13, (h(2) > .5 ? 1 : -1) * (13 + h(3) * 8), Math.PI / 2 + (h(4) - .5) * .9, 5 + h(5) * 5, .42 + h(6) * .3, .2 + h(7) * .26, (h(8) - .5) * .05)), ...scatter(6, 33, h => C(38 + h(1) * 11, (h(2) - .5) * 13, Math.PI / 2 + (h(4) - .5) * .5, 3.5 + h(5) * 3, .4, .1 + h(7) * .12, (h(8) - .5) * .08)), ...scatter(13, 34, h => C(58 + h(1) * 18, (h(2) - .5) * 40, Math.PI / 2 + (h(4) - .5) * .8, 5 + h(5) * 6, .45 + h(6) * .35, .16 + h(7) * .24, (h(8) - .5) * .05)), ...scatter(8, 35, h => C(12 + h(1) * 20, (h(2) - .5) * 40, (h(4) - .5) * .9, 6 + h(5) * 7, .6, .08 + h(7) * .13, .01))], 41);
const Rleg = spline([[-10, 10.4], [0, 9.9], [12, 9.2], [26, 7.9], [40, 6.95], [46, 6.75], [56, 6.8], [66, 6.55], [78, 6.4], [84, 6.45]]);
// ---------- jacket
const W = spline([[88, 19.3], [94, 19.0], [98, 18.9], [108, 16.8], [118, 16.1], [130, 17.4], [137, 17.5], [142, 15], [146, 10.6], [150, 7]]), Dp = spline([[88, 14.1], [94, 13.8], [98, 13.8], [108, 12.5], [118, 12.5], [130, 12.6], [137, 11.4], [142, 9.8], [146, 8.2], [150, 6.6]]), Zc = spline([[88, -.6], [100, -.8], [115, -1.2], [130, -1.7], [140, -2.6], [150, -3]]);
export const HEM = 91.5, ZIP = 126; export const vw = y => y < ZIP ? 0 : 6.6 * (sstep(0, 1, (y - ZIP) / 27) * .45 + .55 * (y - ZIP) / 27); // how far the open front stands from the middle
const form = (x, y, z) => { const yy = clamp(y, 88, 150), w = W(yy), d = Dp(yy), zz = z - Zc(yy), n = 2.45, q = ((Math.abs(x) / w) ** n + (Math.abs(zz) / d) ** n) ** (1 / n), l = Math.hypot(x, zz); let e = l < .5 ? -Math.min(w, d) : (1 - 1 / q) * l; if (y > 150) e = Math.max(e, (y - 150)); if (y < 88) e = Math.max(e, 88 - y); return e * .92; };
export const round = (x, y, z) => { const yy = clamp(y, 88, 150); return Math.atan2(x / W(yy), (z - Zc(yy)) / Dp(yy)) * 16.7; }; // cm round the body from the zip
export function trunk(X, y, z) { const x = ab(X); let d = form(x, y, z); d = smin(d, cap(x, y, z, 6, 146.3, -3.2, J.arm[0] - 1.4, J.arm[1] - 2.7, J.arm[2], 3.4, 4.8), 5); return smin(d, ell(x, y, z, 7.6, 126.5, 5.8, 7, 8, 6.2), 5); }
const hood = curve([[5.7, 146.0, 3.5], [7.7, 147.4, 1.6], [9.5, 149.2, -1.8], [9.9, 150.6, -7], [6, 150.6, -12.2], [0, 150.2, -14.2]], 22), hoodIn = curve([[7.8, 151, 3], [8.8, 152.8, -2], [8, 154, -7.4], [4.6, 154.4, -10.6], [0, 154.2, -11.8]], 14);
export const hoodAt = (X, y, z) => { const h = near(hood, Math.abs(X), y, z); return h[0] - hoodR(h[1]); }; const hoodR = t => lerp(.6, 3.4, sstep(0, .7, t));
/** the hood lying on her back, a piece of its own: a roll that thins out towards the zip, a sack hanging behind, an opening */
export function hoodS(X, y, z) { const x = ab(X); let h = near(hood, x, y, z); const t = h[1]; let e = (h[0] - hoodR(t) + (.22 * Math.sin(t * 21 + y * .8) + .1 * Math.sin(t * 47 - y * 1.7)) * t) * .9; e = smin(e, ell(x, y, z, 0, 145.8, -15.0, 10.2, 5.4, 3.3) + .16 * Math.sin((y - 143 + x * x * .035) * 1.7), 3.6); h = near(hoodIn, x, y, z); return cut(e, h[0] - lerp(1.0, 2.8, h[1]), 1.1) * .9; }
const sleeve = (x, y, z) => { armT(x, y, z); const { s, r, f } = T, g = 6 * f, R = Rarm(s); let d = r - R * (1 + .05 * Math.cos(2 * f)) + slv(s, g) * sstep(1, 6, s); d -= .16 * sstep(49.0, 49.8, s) * (1 - sstep(52.2, 52.9, s)) ; // cuff
  d = smax(d * .9, Math.max(s - 53.6, -5 - s), .5); return s > 46 ? cut(d, Math.max(r - (Math.min(R, 4.9) - .62), 48 - s), .2) : d; };
const colR = (y, a) => { const open = sstep(1.7, .5, a); return 6.95 + (y - 147) * (.05 + .3 * open) + .55 * open; }, colZ = y => -2.6 + (y - 148) * .28;
let band = null; const bandAt = () => { if (band) return band; const Y = []; for (let y = ZIP - 1.2; y < 153.4; y += 1.33) Y.push(y); const pt = y => { const x = Math.max(.42, vw(y) + .42); let z = 20; for (let i = 0; i < 90; i++) z -= Math.max(.004, trunk(x, y, z) * .7); const r = colR(y, .8), zc = colZ(y) + Math.sqrt(Math.max(.1, r * r - x * x)); return [x, y, y > 150 || z < 0 ? zc : -smin(-z - .1, -zc, 1)]; }, P = Y.map(pt), N = P.map(([x, y, z]) => { const e = .3, g = V3.norm([trunk(x + e, y, z) - trunk(x - e, y, z), trunk(x, y + e, z) - trunk(x, y - e, z), trunk(x, y, z + e) - trunk(x, y, z - e)]), c = V3.norm([x, 0, z - colZ(y)]), k = sstep(141.5, 148.5, y); return V3.norm(g.map((v, i) => lerp(v, c[i], k))); }); return band = { P, N, n: P.length - 1 }; };
/** place on the zip band: how far, along (cm), across (towards the arm +), out of the cloth */
export const Z4 = { d: 0, s: 0, w: 0, n: 0 }; export const onBand = (X, y, z) => { const b = bandAt(), p = [Math.abs(X), y, z], h = near(b.P, ...p), u = h[1] * b.n, i = Math.min(b.n - 1, Math.floor(u)), t = u - i, m = (A, k) => lerp(A[i][k], A[i + 1][k], t), N = [m(b.N, 0), m(b.N, 1), m(b.N, 2)], tg = V3.norm(V3.sub(b.P[i + 1], b.P[i])), sd = V3.norm(V3.cross(tg, N)), v = [p[0] - m(b.P, 0), p[1] - m(b.P, 1), p[2] - m(b.P, 2)]; Z4.n = V3.dot(v, N); Z4.w = V3.dot(v, sd) * (sd[0] < 0 ? -1 : 1); Z4.s = u * 1.36; const over = V3.dot(v, tg); let e = Math.hypot(Math.max(Math.abs(Z4.w - .12) - .5, 0), Math.max(Math.abs(Z4.n) - .1, 0), Math.max(0, Math.abs(over) - .05)) - .17; e = Math.min(e, Math.hypot(Z4.w + .62, Z4.n - .06, Math.max(0, Math.abs(over) - .05)) - .16); return Z4.d = e; };
export const colAt = (X, y, z) => { const a = Math.abs(Math.atan2(X, z - colZ(y))); return Math.hypot(X, z - colZ(y)) - colR(y, a); };
export function trim(X, y, z) { const x = Math.abs(X), a = Math.atan2(x, z - colZ(y)), r = colAt(X, y, z), top = 154.4 - .75 * sstep(1.7, .3, a); let d = Math.max(Math.abs(r) - .1, 0), e = Math.max(y - top + .2, 144.6 - y, z > colZ(y) ? vw(y) + .55 - x : -9); d = (e > 0 ? Math.hypot(d, e) : d) - .2; return (y > ZIP - 4 && z > -3 ? smin(d, onBand(X, y, z), .3) : d) * .85; }
export function jacket(X, y, z) {
  const x = ab(X); let d = trunk(X, y, z); if (d > 9) return smin(d, sleeve(x, y, z), 3.4) * .8; const g = d > -4 && d < 4 ? round(X, y, z) : 0;
  if (d < 4) { d += trs(y, g) * sstep(144, 134, y); d -= .24 * sstep(HEM + 3.7, HEM + 2.6, y) + .12 * gau(y - HEM - 6, 1.6); }
  
  const s = sleeve(x, y, z); d = smin(d, s, 3.4);
  if (z > 0 || y > 140) { // the open front, cut to the layer below
    const v = vw(y); if (y > ZIP - 3 && z > -4) { const o = Math.max(x - v - .35, ZIP - y, -z - 2), ins = -(trunk(X, y, z) + 1.5); d = cut(d, Math.max(o, ins), .2); }
    if (y < ZIP + 1 && z > 5) d -= (.2 * (1 - sstep(1.35, 1.55, x)) - .24 * (1 - sstep(.2, .42, x))) * sstep(ZIP + 1, ZIP - .2, y); }
  if (y > 143) d = cut(d, Math.max(Math.hypot(x, z + 2.6 - (y - 148) * .28) - 6.75, 145.5 - y), .4); // the neck hole
    { const h = 1 - sstep(HEM + 4, HEM + 6, y); if (h > 0) d = cut(d, form(x, Math.max(y, 92), z) + .75, .3); d = smax(d, HEM - y, .5); }
  return d * .9;
}
/** the welt of a slant pocket: distance from its edge, minus inside. Drawn in the relief and the paint only */
export const pocket = (X, y, z) => { if (y > 112 || z < 0) return 9; const x = Math.abs(X), u = (x - 10.6) * .94 + (y - 102.5) * .34, w = (y - 102.5) * .94 - (x - 10.6) * .34; return Math.max(Math.abs(u) - 1.1, Math.abs(w) - 6.6); };
/** seams as distance to the nearest line of stitching, for the paint and the fine relief */
export const seamJ = (X, y, z) => { const x = Math.abs(X), g = Math.abs(round(X, y, z)); armT(x, y, z); const s = T.s, inArm = s > 1.4 && x > 14; let q = inArm ? Math.min(Math.abs(s - 49.2), Math.abs(Math.abs(T.f) - .25) * T.r + (s < 49 ? 0 : 9)) : Math.min(Math.abs(y - HEM - 3.1), z > 2 && y < 140 && y > 120 ? Math.abs(y - 135.5) : 9, z < 0 ? Math.abs(y - 134) : 9, Math.abs(g - 25.5) + (y > 128 ? 9 : 0)); return Math.min(q, x > 10 && y > 126 ? Math.abs(s - 1.4) : 9); };
export function jumper(X, y, z) { // seen in the open front, round the neck and at the wrists
  const x = ab(X), cz = -2.35 + (y - 148) * .24; let d = smax(trunk(X, y, z) + 1.05, 118 - y, .5) + .1 * noise(X * .3, y * .22, z * .3); d = smin(d, Math.max(Math.hypot(x, z - cz) - 5.95, y - 147.5, 138 - y), 1.6); d = cut(d, Math.max(Math.hypot(x, z - cz) - 4.3, 144 - y), .3); const rr = Math.hypot(x, (z - cz) * 1.0) - 5.05, yy = y - 148.1 - (z - cz) * -.05; d = smin(d, Math.hypot(Math.max(Math.abs(rr) - .2, 0), Math.max(Math.abs(yy) - .85, 0)) - .38, .25);
  if (x > 25) { armT(x, y, z); d = Math.min(d, smax(Math.abs(T.r - 3.62) - .33, Math.max(T.s - 55.2, 47 - T.s), .4)); } return d * .9;
}
// ---------- jeans
export const CUFF = 14.2;
export function jeans(X, y, z) {
  const x = ab(X); legT(x, y, z); const { s, r, f } = T, g = f * 6.5; let hip = 99; if (y > 74) { const w = spline0(y), q = Math.hypot(x / w[0], (z + 1.2) / w[1]), l = Math.hypot(x, z + 1.2); hip = l < .5 ? -10 : (1 - 1 / q) * l; hip = smax(hip * .93, 86 - y, 5); hip = smin(hip, ell(x, y, z, 7.9, 92.5, -5.6, 8.3, 8.8, 7.1), 4); hip = smax(hip, y - 106, .6); hip += .75 * sstep(92.5, 95.5, y); }
  let d = (r - Rleg(s) * (1 + .035 * Math.cos(2 * f) * sstep(20, 0, s))) * .95; d = smax(d, y - 100, 5); d += lgs(s, g); d = smin(d, hip, 4.4); d = smax(d, -(x) + (y < 84 ? .55 : -1), .5 + 1.5 * sstep(80, 88, y)); // the legs keep apart below the crotch
  d -= .34 * sstep(CUFF + 4.1, CUFF + 3.7, y); if (y < 24) d = cut(d, Math.max(r - (Rleg(s) - .55), y - 21), .25); d = smax(d, CUFF - y, .35);
  if (y > 84) d = smax(d, form(x, Math.max(y, 91), z) + 1.25 - .55 * Math.max(0, 91.5 - y), 1.2); // room under the hem of the jacket
  if (z < -4 && y > 82 && y < 99) { const u = x - 8.1 - (y - 90) * .02, v = y - 91, e = Math.max(Math.abs(u) - 6.2, v - 6.6, -v - 6.4 + Math.abs(u) * .32); d -= .16 * sstep(.12, -.05, e); } // back pockets
  return d * .9;
}
const wA = spline([[70, 15], [84, 17.6], [92, 18], [100, 16.8], [107, 15.6]]), wB = spline([[70, 9], [84, 11], [92, 11.6], [100, 11.4], [107, 11]]); const sp0 = [0, 0], spline0 = y => { sp0[0] = wA(y); sp0[1] = wB(y); return sp0; };
export const seamD = (X, y, z) => { const x = Math.abs(X); legT(x, y, z); const { s, r, f } = T; let q = Math.min(Math.abs(f - 1.62) * r, Math.abs(f + 1.62) * r + (s < 10 ? 9 : 0)); if (y < CUFF + 5) q = Math.min(9, Math.abs(y - CUFF - .5)); if (z < -4 && y > 80 && y < 102) { const u = x - 8.1 - (y - 90) * .02, v = y - 91, e = Math.max(Math.abs(u) - 6.2, v - 6.6, -v - 6.4 + Math.abs(u) * .32); q = Math.min(q, Math.abs(e + .35), e < -.4 ? Math.abs(v - 1.2 + Math.abs(u) * .5 - 1.6) : 9, x < 1.5 ? x : 9, e > 0 ? Math.abs(y - 98.8 + x * .22) : 9); } return q; };
// ---------- socks and trainers (left foot; the right one is its mirror)
export const sock = (x, y, z) => { const c = lerp(-1.2, -.4, clamp((y - 8) / 12, 0, 1)), a = Math.atan2(x - 10.1, z - c), r = Math.hypot(x - 10.05, (z - c) * .86); return smax(r - (3.75 + .25 * sstep(12, 19, y)) - .06 * Math.cos(a * 46) - .07 * Math.sin(y * 1.9 + Math.sin(a * 2)) * sstep(16, 10, y), Math.max(y - 21, 5 - y), .4) * .85; };
const mid = z => 10.75 + .018 * z + .35 * Math.sin(clamp((z + 7) / 28, 0, 1) * Math.PI) - .5 * sstep(12, 21, z), half = spline([[-3, 3.66], [0, 3.66], [3.5, 3.7], [7, 4.2], [10, 4.7], [12, 4.85]]);
const spring = z => .9 * sstep(12, 21, z) ** 1.4 + .25 * sstep(-4, -8, z);
const sole2 = (x, z) => { const u = Math.abs(x - mid(z)); if (z > 12) { const w = z - 12, q = Math.hypot(u / 4.85, w / 8.5), l = Math.hypot(u, w); return l < .1 ? -4 : (1 - 1 / q) * l * .95; } if (z < -3) { const w = z + 3, q = Math.hypot(u / 3.66, w / 4.5), l = Math.hypot(u, w); return l < .1 ? -3 : (1 - 1 / q) * l * .95; } return (u - half(z)) * .95; };
export function shoe(x, y, z) {
  const m = mid(z), u = x - m, yy = y - spring(z), th = lerp(2.9, 2.35, sstep(-4, 12, z)); let so = smax(sole2(x, z) - .16 - .08 * Math.sin(clamp(yy / th, 0, 1) * Math.PI), Math.max(yy - th, -yy), .55); so += .05 * gau(yy - th * .52, .12) * sstep(0, 1, z + 9);
  let up = ell(x, yy, z, m, 2.2, -2.6, 3.75, 7.6, 5.0); up = smin(up, cap(x, yy, z, m, 7.0, 1.0, m, 4.0, 11, 3.15, 2.7), 2.2); up = smin(up, ell(x, yy, z, m, 3.2, 3.2, 3.95, 4.4, 5.5), 1.5); up = smin(up, ell(x, yy, z, m, 2.4, 11.2, 4.75, 3.6, 7.0), 2.0); up = smin(up, ell(x, yy, z, m - .1, 2.4, 14.6, 4.2, 3.05, 5.5), 1.2); up = smin(up, cap(x, yy, z, m, 3, -3.4, m, 9.4, -3.6, 3.55, 3.35), 1.5);
  up = smax(up, Math.max(sole2(x, z) + .02 + .05 * Math.max(0, yy - 3), .6 - yy), 1.1); up = smax(up, yy - 10.3 + .5 * gau(z + 1, 3), .7);
  up = cut(up, ell(x, yy, z, m, 10.8, -1.7, 2.95, 5.2, 4.3), .55); // the foot goes in here
  const sl = .455, ty = yy - 8.75, tz = z - 4.4, tt = tz * Math.cos(sl) - ty * Math.sin(sl), th2 = ty * Math.cos(sl) + tz * Math.sin(sl); // along and out of the slope of the laces
  up += .42 * sstep(1.75, 1.35, Math.abs(u) + .05 * tt) * sstep(-5, -4, tt) * sstep(6.2, 5.2, tt) * sstep(-1.5, -.6, th2); // the slot under them
  up = smin(up, rbox(u, th2 + .12 - .012 * tt * tt + .05 * u * u, tt - .2, 2.1, .3, 5.6, .28), .15);
  up -= .13 * sstep(.35, 0, Math.max(z + (yy - 6) * .5 + 2.6, yy - 7.5)) + .12 * sstep(12.6, 13.1, z - .06 * u * u) + .1 * sstep(.25, 0, Math.max(Math.abs(u) - 1.3, z + 5)); // heel patch, toe cap, tab
  if (th2 > -1.5 && th2 < 2 && Math.abs(tt) < 6) for (let i = 0; i < 6; i++) { const lt = -3.6 + i * 1.6, h = i & 1 ? 1 : -1; if (Math.abs(tt - lt) < 1.6) up = smin(up, Math.min(cap(u, th2, tt, -2.35, -.35, lt - h * .4, 0, .42, lt, .22), cap(u, th2, tt, 0, .42, lt, 2.35, -.35, lt + h * .4, .22)), .08); }
  if (th2 > -2 && tt < 0) up = smin(up, Math.min(near(bowA, u, th2, tt)[0], near(bowB, u, th2, tt)[0]) - .2, .06);
  return smin(so, up, .12) * .8;
}
const bowA = curve([[0, .6, -3.4], [1.2, 1.2, -3.0], [2.9, .6, -2.2], [3.3, -.5, -2.6], [2.2, .2, -3.4], [.2, .6, -3.5]], 18), bowB = curve([[0, .6, -3.4], [-1.4, 1.15, -3.5], [-3.0, .4, -3.2], [-3.4, -.8, -2.4], [-2.0, .1, -2.4], [-.1, .5, -3.3]], 18);
// ---------- rucksack: canvas, a flap with two leather straps, a pocket, shoulder straps that lie on the jacket
export const BAG = [0, 122.5, -20.6]; const strap = curve([[6.2, 143, -13.5], [7.8, 150, -8.5], [9.4, 151.5, -2.5], [10.6, 146, 5], [12.2, 136, 9.3], [14.2, 126, 8.6], [16.4, 119, 4], [16.4, 113, -5], [12.8, 108, -13.2]], 34);
export function bag(X, y, z) {
  const x = ab(X), bx = x, by = y - BAG[1], bz = z - BAG[2] - .02 * by; let d = rbox(bx, by, bz, 13.2 + .6 * Math.cos(by * .09), 17.6, 5.6 + .9 * Math.cos(by * .1) - .02 * by, 4.4); d += .6 * noise(X * .13, y * .11, z * .13) + .22 * noise(X * .4 + 9, y * .22, z * .35) + .5 * gau(by + 1.5 + .4 * Math.sin(X * .3), 1.1) * sstep(4, 10, Math.abs(bz) + Math.abs(bx) * .5) * .4;
  const pk = rbox(bx, by + 8.6, bz + 6.6, 8.6, 6.6, 2.0, 1.5); d = smin(d, pk, .4); // front pocket
  const fl = smax(rbox(bx, by - 9.6 + .0, bz, 13.7, 9.6, 6.9, 4.8) , -(by - 1.6 + .035 * bx * bx - (bz < -5 ? 0 : 6 * sstep(-5.5, -2, bz))), .5); d = smin(d, fl, .12);
  { const o = Math.max(Math.abs(bx - 6.4) - 1.15, by - 13, -by - 6.2), sh = Math.min(d, 99); d = Math.min(d, smax(sh - .28, Math.max(o, bz + 2), .15)); d = Math.min(d, rbox(bx - 6.4, by + 3.0, bz + 8.0 - 0 * by, 1.6, 1.15, .95, .3)); } // leather straps, buckles
  d = smin(d, smax(near(hdl, x, y, z)[0] - .55, -9, .2), .2);
  const h = near(strap, x, y, z), w = lerp(2.9, 1.9, sstep(.52, .62, h[1])); if (h[0] < 7) { if (y > 146 && Math.hypot(x, z + 2.6) < 7.9) return d * .85; const t = Math.max(trunk(X, y, z), 0) + trunk(X, y, z) * 0 + Math.min(0, trunk(X, y, z)), th = lerp(1.0, .35, sstep(.5, .62, h[1])); d = Math.min(d, smax(Math.max(t - th - .35, -t + .1), h[0] - w, .5)); } else d = Math.min(d, h[0] - 4);
  d = Math.min(d, cap(x, y, z, 15.0, 111, -8.6, 12.0, 108.6, -16.5, .8, .7)); // the webbing from the strap to the foot of the bag
  return d * .85;
}
const hdl = curve([[2.8, 140.4, -17.6], [2.4, 143.6, -17.9], [0, 144.6, -18]], 10);
export const strapAt = (x, y, z) => near(strap, Math.abs(x), y, z);
// ---------- everything together, for looking at
const all = (x, y, z) => Math.min(jacket(x, y, z), jeans(x, y, z), jumper(x, y, z), y < 26 ? Math.min(shoe(Math.abs(x), y, z), sock(Math.abs(x), y, z)) : 9, bag(x, y, z));
const part = globalThis.process?.env.PART, one = { jacket, jumper, jeans, shoe, bag, sock, all }[part] || all; export const clay = one;
export const views = part === 'shoe' ? [[60, 15, 16, 10, 6, 6], [-60, 15, 16, 10, 6, 6], [0, 10, 16, 10, 6, 6], [20, 80, 16, 10, 6, 6]] : [[0, 0, 80, 0, 80, 0], [40, 5, 80, 0, 80, 0], [90, 0, 80, 0, 80, 0], [180, 5, 80, 0, 80, 0], [0, 0, 32, 0, 128, 0], [40, 10, 32, 10, 128, 0], [150, 10, 34, 0, 128, 0], [30, 5, 40, 8, 50, 0]];
export function tint(x, y, z) { const v = { jacket: jacket(x, y, z), jeans: jeans(x, y, z), jumper: jumper(x, y, z), shoe: shoe(Math.abs(x), y, z), sock: sock(Math.abs(x), y, z), bag: bag(x, y, z) }, k = Object.entries(v).sort((a, b) => a[1] - b[1])[0][0]; return { jacket: [.78, .5, .06], jeans: [.1, .14, .25], jumper: [.03, .05, .12], shoe: [.8, .79, .76], sock: [.6, .14, .08], bag: [.3, .32, .2] }[k]; }
