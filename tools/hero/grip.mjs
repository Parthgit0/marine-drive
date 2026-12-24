// Her right hand closed on the grip, as she sees it over the bars. Centimetres from the middle of the grip's axis (AT in src/rider.js): x outwards, y up, z back towards her.
// sdf = the clay, micro = creases, veins and pores that only the pictures carry, color = what it is painted with. tools/hero/grip-bake.mjs makes the files.
import { clamp, lerp, sstep, gau, smin, smax, cut, ell, cap, curve, near, noise, fbm, hash } from './sdf.mjs';
const D = Math.PI / 180, on = (th, r, z) => [Math.sin(th * D) * r, Math.cos(th * D) * r, z], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), mul = (c, k) => c.map(v => v * k);
export const BAR = 1.92, WR = [-.5, 4.75, -5.0], KN = [on(42, 3.95, -16.3), on(45, 4.25, -14.15), on(50, 4.12, -12.15), on(57, 3.72, -10.35)];
export const FING = [
  [KN[0], [5.75, .85, -18.5], [6.42, -1.55, -19.25], [5.75, -3.45, -19.2]], [KN[1], on(103, 3.98, -14.65), on(150, 3.12, -14.75), on(192, 2.78, -14.6)],
  [KN[2], on(105, 3.82, -12.5), on(153, 3.06, -12.6), on(194, 2.74, -12.5)], [KN[3], on(108, 3.42, -10.55), on(152, 2.86, -10.7), on(188, 2.62, -10.7)],
], FR = [[.98, .83, .74, .62], [1.0, .86, .76, .64], [.95, .81, .72, .6], [.84, .72, .63, .53]];
const CARP = [[-1.55, 4.35, -8.0], [-.55, 4.75, -7.7], [.55, 4.7, -7.3], [1.55, 4.3, -6.9]], TH = [[-1.75, 3.65, -7.6], [-3.15, 2.05, -11.4], [-3.5, .2, -14.6], [-3.12, -1.3, -17.1]], TR = [1.35, 1.12, .96, .74];
// the end joints: which way each finger points, where its nail looks, how wide
const ENDS = [...FING.map((J, i) => ({ a: J[2], b: J[3], r: FR[i][3], up: i ? norm([J[3][0], J[3][1], 0]) : norm([.75, -.62, -.2]), l: i === 3 ? .42 : .52 })), { a: TH[2], b: TH[3], r: TR[3], up: norm([-.62, .74, -.02]), l: .66 }].map(e => { const d = norm(sub(e.b, e.a)), up = norm(add(e.up, d, -dot(e.up, d))), s = cross(d, up); return { ...e, d, up, s, w: e.r * .84, at: add(add(e.b, d, -.12), up, e.r * .8) }; });
const nailAt = (e, p) => { const v = sub(p, e.at); return [dot(v, e.d), dot(v, e.s), dot(v, e.up)]; };
const limb = (x, y, z, J, R, joint = .12) => { let d = cap(x, y, z, ...J[0], ...J[1], R[0], R[1] * .97); d = smin(d, cap(x, y, z, ...J[1], ...J[2], R[1] * .95, R[2] * .97), .22); d = smin(d, cap(x, y, z, ...J[2], ...J[3], R[2] * .95, R[3]), .2);
  for (const j of [1, 2]) { const q = J[j], r = R[j]; d = smin(d, Math.hypot(x - q[0], y - q[1], z - q[2]) - r * 1.0, joint); } return d; };
export function base(x, y, z) {
  let palm = 99; for (let i = 0; i < 4; i++) palm = smin(palm, cap(x, y, z, ...CARP[i], ...FING[i][0], 1.32, [1.08, 1.12, 1.06, .96][i]), .95);
  palm = smin(palm, ell(x, y, z, -.4, 3.1, -11.6, 1.9, 1.35, 4.2), 1.6); // the ball of the hand on the grip
  { const c = Math.cos(.12), s = Math.sin(.12), u = x + .5 + (z + 5) * .06, v = y - 4.7 - (z + 5) * .02, a = u * c + v * s, b = v * c - u * s; const w = (Math.hypot(a / 2.62, b / 1.85) - 1) * 1.85; palm = smin(palm, smax(w, -z - 8.4, 2.4), 2.4); } // wrist
  let th = limb(x, y, z, TH, TR, .16); th = smin(th, ell(x, y, z, -3.25, -.9, -16.4, .82, .8, 1.0), .5); palm = smin(palm, th, 1.0);
  palm = smin(palm, cap(x, y, z, -1.7, 3.1, -11.2, .9, 3.1, -14.4, .92, .55), 1.5); // the muscle and the web between thumb and first finger
  let f = 99; for (let i = 0; i < 4; i++) { let d = limb(x, y, z, FING[i], FR[i]); if (i) { const J = FING[i], m = mix(J[0], J[1], .55); d = smin(d, ell(x, y, z, m[0] * .93, m[1] * .93, m[2], .9, .95, .86), .4); } f = i === 0 ? d : smin(f, d, .1); }
  palm = smin(palm, f, .62);
  for (let i = 0; i < 4; i++) { const k = KN[i], u = norm([k[0], k[1] + 1.2, 0]), q = add(k, u, .38); palm = smin(palm, Math.hypot(x - q[0], y - q[1], z - q[2]) - [.76, .8, .74, .66][i], .7); } // the four heads of the knuckles, tight when the hand is closed
  for (let i = 0; i < 3; i++) { const q = mix(KN[i], KN[i + 1], .5), u = norm([q[0], q[1] + 1.2, 0]), c = add(q, u, 1.95); palm = cut(palm, ell(x, y, z, ...c, .5, .5, .42), .7); } // and the dents between them
  return palm;
}
const nails = (x, y, z, d) => { for (const e of ENDS) { const [l, w, h] = nailAt(e, [x, y, z]); if (Math.abs(l) > 1.3 || Math.abs(w) > 1.1 || h < -.7 || h > .7) continue; const o = Math.max(Math.abs(w) - e.w, Math.abs(l) - e.l), k = 1 - sstep(-.06, .07, o + .16 * Math.max(0, Math.abs(l) / e.l + Math.abs(w) / e.w - 1.25)); d = lerp(d, h - .1 + .52 * w * w / e.w + .05 * l * l, .92 * k); d -= .025 * gau(o - .08, .09) * sstep(-.35, 0, h) * (l < e.l ? 1 : 0); } return d; };
export const nail = (x, y, z) => { let k = 0, L = 0; for (const e of ENDS) { const [l, w, h] = nailAt(e, [x, y, z]); if (h < -.4) continue; const o = Math.max(Math.abs(w) - e.w, Math.abs(l) - e.l) + .16 * Math.max(0, Math.abs(l) / e.l + Math.abs(w) / e.w - 1.25), q = 1 - sstep(-.05, .02, o); if (q > k) { k = q; L = l / e.l; } } return [k, L]; };
export const sdf = (x, y, z) => nails(x, y, z, base(x, y, z));
// ---- lines that lie on the skin: points are dropped onto the clay from above
const G = (f, p, e = .03) => norm([f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)]), lay = L => curve(L, L.length * 7).map(p => { let q = p; for (let i = 0; i < 9; i++) q = add(q, G(base, q), -base(...q) * .85); return q; });
const TEND = KN.map((k, i) => lay([[[-.75, 6.4, -7.4], [-.35, 6.5, -7.3], [.1, 6.5, -7.1], [.5, 6.3, -6.8]][i], add(mix([-.2, 6.3, -7.3], k, .55), [0, .9, 0]), add(k, norm([k[0], k[1] + 1.5, 0]), 1.2)])), THT = lay([[-2.2, 5.2, -7.8], [-3.5, 3.6, -11.2], [-4.4, 1.2, -14.4]]);
const VEIN = [ // she is fair, and holding on: a few soft blue lines over the back of the hand, joining on the way to the wrist
  [[2.6, 4.6, -15.2], [1.7, 5.4, -13.2], [1.35, 5.8, -11.3], [.5, 6.2, -9.4], [.2, 6.4, -7.4], [.5, 6.4, -4.5]], [[3.2, 4.2, -13.1], [2.5, 4.9, -12.2], [1.35, 5.8, -11.3]], [[3.1, 3.8, -11.1], [2.6, 4.8, -10.1], [2.0, 5.4, -9.0], [1.35, 5.9, -7.6], [.5, 6.4, -6.0]], [[1.0, 5.0, -15.4], [-.2, 5.2, -13.8], [-.9, 5.3, -11.8], [-.6, 5.8, -9.9], [.5, 6.2, -9.4]], [[-2.2, 4.0, -13.0], [-1.5, 4.8, -11.9], [-.9, 5.3, -11.8]],
].map(lay);
const dist = (L, x, y, z) => near(L, x, y, z)[0];
/** creases across a joint: centre, direction along the finger, side they lie on, depth */
const FOLD = [...FING.flatMap((J, i) => [[1, .036, i], [2, .022, i]].map(([j, a]) => { const t = norm(add(norm(sub(J[j], J[j - 1])), norm(sub(J[j + 1], J[j])))); return { p: J[j], t, up: i ? norm([J[j][0], J[j][1], 0]) : norm([.95, .25, -.1]), a, r: FR[i][j], n: j === 1 ? 5 : 3 }; })), { p: TH[2], t: norm(sub(TH[3], TH[1])), up: norm([-.7, .7, 0]), a: .032, r: TR[2], n: 5 }, { p: TH[1], t: norm(sub(TH[2], TH[0])), up: norm([-.6, .75, 0]), a: .02, r: TR[1], n: 5 }];
const creases = (x, y, z) => { let s = 0; for (const f of FOLD) { const v = [x - f.p[0], y - f.p[1], z - f.p[2]], r2 = dot(v, v); if (r2 > f.r * f.r * 3.4) continue; const l = dot(v, f.t), u = dot(v, f.up), b = v[0] * 2.1 + v[1] * 1.7 + v[2] * 1.3; if (u < 0) continue; const w = .1 * noise(b, f.p[0], 3) + .13 * (r2 - l * l - u * u); let q = 0; for (let k = 0; k < f.n; k++) { const c = (k - (f.n - 1) / 2) * .17 * (1 + .25 * noise(k * 3.1, f.p[1], 5)); q += gau(l - c - w * (1 + .4 * Math.sin(k * 2.1)), .032) * (.55 + .45 * noise(k * 7.7, f.p[2], b * .6)); } s += f.a * q * sstep(.1, .55, u / f.r); } return s; };
const wristFold = (x, y, z) => { const w = .25 * Math.sin(x * .9 + 1) + .12 * noise(x, y, z); const k = sstep(4.6, 6, y) * (.6 + .5 * noise(x * 1.3, z, 8)); return k * (.016 * gau(z + 7.0 + w, .075) + .012 * gau(z + 6.35 + w * .4 + .1 * x, .06) + .009 * gau(z + 7.75 + w * 1.5 - .12 * x, .08)); };
/** the fine net of lines on the back of a hand: cells a millimetre across, drawn out across the hand */
const cells = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = 9, b = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const h = (X + i) * 7919 + (Y + j) * 104729, m = Z + k, q = Math.hypot(X + i + hash(h, m) - x, Y + j + hash(h + 1, m + 311) - y, Z + k + hash(h + 2, m + 719) - z); if (q < a) { b = a; a = q; } else if (q < b) b = q; } return b - a; };
export const dorsal = (x, y, z) => { // 1 on the back of hand and fingers, 0 on the side that holds
  const g = G(base, [x, y, z], .15), r = [x, y, 0], l = Math.hypot(x, y) || 1; return sstep(-.15, .45, (g[0] * r[0] + g[1] * r[1]) / l); };
export function micro(x, y, z) {
  let h = 0; for (let i = 0; i < 4; i++) { const [d, u] = near(TEND[i], x, y, z); h += .075 * gau(d, .3) * sstep(0, .25, u) * (1 - .6 * sstep(.8, 1, u)); } h += .05 * gau(dist(THT, x, y, z), .3); for (const v of VEIN) h += .034 * gau(dist(v, x, y, z), .19);
  h -= creases(x, y, z) + wristFold(x, y, z); const wx = x + .12 * noise(x * 2.2, y * 2.2, z * 2.2), n1 = cells(wx * 7.2, y * 7.2, z * 10.5), n2 = cells(wx * 14 + 5, y * 14, z * 14); h -= .0062 * sstep(.24, .0, n1) + .003 * sstep(.25, 0, n2); h += .012 * fbm(x * 2.6, y * 2.6, z * 2.6, 3); return h;
}
export const SKIN = [214 / 255, 167 / 255, 142 / 255];
export function color(x, y, z, g) {
  const f = fbm(x * .7, y * .7, z * .7, 3), m = noise(x * 2.4 + 4, y * 2.4, z * 2.4), s = noise(x * 6.5, y * 6.5, z * 6.5); let c = mul(mix([.868, .672, .572], SKIN, .5), 1 + .05 * f + .02 * s), ro = .5 + .05 * m, up = dorsal(x, y, z);
  c = mix(c, [.86, .58, .5], .55 * (1 - up)); // the holding side is pinker
  let k = 0, w = 0; for (const q of KN) { const u = norm([q[0], q[1] + 1.2, 0]), t = add(q, u, 1.1), d = Math.hypot(x - t[0], y - t[1], z - t[2]); k += gau(d - .75, .55); w = Math.max(w, gau(d, .5)); } c = mix(c, [.83, .5, .43], .34 * Math.min(1, k) * (1 + .5 * m)); c = mix(c, [.93, .77, .68], .4 * w); // red round the knuckles, pale where the bone presses
  let j = 0; for (const F of FOLD) { const d = Math.hypot(x - F.p[0], y - F.p[1], z - F.p[2]); j = Math.max(j, gau(d, F.r * 1.25)); } c = mix(c, [.82, .5, .43], .38 * j * (1 + .4 * m)); for (const e of ENDS) c = mix(c, [.86, .53, .46], .45 * gau(Math.hypot(x - e.b[0], y - e.b[1], z - e.b[2]), .9));
  let v = 0; for (const L of VEIN) v = Math.max(v, gau(dist(L, x, y, z), .24)); c = mix(c, [.66, .61, .59], .17 * v * up); let t = 0; for (let i = 0; i < 4; i++) t = Math.max(t, gau(dist(TEND[i], x, y, z), .22)); c = mix(c, [.93, .76, .65], .22 * t);
  const cr = Math.min(1, (creases(x, y, z) + wristFold(x, y, z)) * 16); c = mix(c, [.6, .33, .26], .42 * cr); c = mul(c, 1 - .05 * sstep(.2, 0, cells(x * 7.2, y * 7.2, z * 10.5))); // mottling: blood close under fair skin
  c = mix(c, [.88, .55, .48], .22 * sstep(.05, .5, fbm(x * 1.5 + 9, y * 1.5, z * 1.5, 3)));
  for (let i = 0; i < 26; i++) { const q = [(hash(i, 71) - .4) * 6, 5.6 + hash(i, 72) * 1.4 - .9, -6 - hash(i, 73) * 10], d = Math.hypot(x - q[0], (y - q[1]) * .5, z - q[2]); c = mix(c, [.62, .4, .28], .3 * hash(i, 75) * sstep(.1, .03, d) * up); }
  const [n, l] = nail(x, y, z); if (n > 0) { let q = mix([.9, .66, .6], [.93, .74, .68], sstep(-.2, .5, l)); q = mix(q, [.95, .85, .8], .6 * sstep(-.55, -.8, l)); q = mix(q, [.93, .82, .75], sstep(.8, .92, l)); c = mix(c, q, n); ro = lerp(ro, .3, n); c = mix(c, [.78, .5, .43], .4 * gau(n - .5, .25)); }
  return [c, ro - .06 * w, 1];
}
export const occ = (x, y, z) => Math.min(sdf(x, y, z), Math.max(Math.hypot(x, y) - BAR, z + .3 > 0 ? z : -z - 21), z > -5.6 ? Math.abs(Math.hypot(x - .3, y - 4.95) - 3.3) - .15 : 9);
export const clay = (x, y, z) => Math.min(sdf(x, y, z) - micro(x, y, z), Math.max(Math.hypot(x, y) - BAR, z, -z - 30)), tint = (x, y, z, N) => Math.hypot(x, y) < BAR + .02 && sdf(x, y, z) > .1 ? [.05, .05, .05] : color(x, y, z, N)[0].map(v => v ** 2.2);
export const views = [[-37, 41, 9, 0, 1.5, -12], [-37, 60, 9, 0, 1.5, -12], [60, 30, 9, 1, 1, -13], [-100, 15, 9, 0, 1, -12]];
