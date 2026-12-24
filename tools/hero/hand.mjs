// Her left hand and wrist, in the hand's own axes: a along the fingers, b towards the thumb, c up from the back. Fingers stand apart so each can bend.
import { clamp, lerp, sstep, gau, smin, smax, cut, ell, cap, along, noise } from './sdf.mjs'; import { FINGERS, HAND, V3 } from '../../src/hero/rig.js';
const F = Object.entries(FINGERS), R = { thumb: [1.12, .93, .92, .72], index: [.86, .8, .7, .56], middle: [.88, .82, .72, .58], ring: [.84, .77, .68, .55], little: [.74, .66, .58, .47] };
const nails = {}, B = {}; for (const [n, P] of F) { const d = V3.norm(V3.sub(P[3], P[2])), up0 = n === 'thumb' ? V3.norm([.1, .55, .8]) : [0, 0, 1], up = V3.norm(V3.add(up0, d, -V3.dot(up0, d))), s = V3.cross(d, up); B[n] = { d, up, s }; nails[n] = { at: V3.add(V3.add(P[3], d, -.42), up, R[n][3] * .8), w: R[n][3] * .8, l: n === 'little' ? .5 : n === 'thumb' ? .72 : .62 }; }
export function sdf(a, b, c) {
  let palm = ell(a, b, c, 5.2, -.2, -.05, 5.2, 3.9, 1.35); palm = smin(palm, cap(a, b, c, 2.5, 2.2, -.7, 7.9, 2.2, .05, 1.05, .95), 1.4); palm = smin(palm, cap(a, b, c, 1.8, -1.9, -.4, 7.2, -2.8, -.15, 1.05, .86), 1.4); palm = smin(palm, cap(a, b, c, 1.8, .3, .1, 8.6, .55, .3, 1.0, .9), 1.2); palm = smin(palm, cap(a, b, c, 2, -.8, 0, 8.2, -1.2, .1, 1.0, .86), 1.2);
  palm = smin(palm, ell(a, b, c, 3.9, 2.0, -1.3, 2.5, 1.35, 1.0), 1.2); palm = smin(palm, ell(a, b, c, 3.9, -2.2, -1.05, 2.6, 1.0, .85), 1.0); // heel of the hand
  { const w = Math.hypot(b / 2.7, (c - .05) / 1.9), wr = smax(Math.max((w - 1) * 1.9, -a - 9), a - 1.2, 2.5); palm = smin(palm, wr, 2.6); } palm = smin(palm, ell(a, b, c, -1.1, -1.95, .85, .9, .7, .8), 1.1);
  let far = 99, all = palm;
  for (const [n, P] of F) { const r = R[n]; let d = cap(a, b, c, ...P[0], ...P[1], r[0], r[1]); if (d > 9) { far = Math.min(far, d - 6); continue; }
    d = smin(d, cap(a, b, c, ...P[1], ...P[2], r[1] * .98, r[2]), .15); d = smin(d, cap(a, b, c, ...P[2], ...V3.add(P[3], B[n].d, -r[3] * .9), r[2] * .99, r[3]), .15);
    d = smin(d, ell(a, b, c, ...V3.add(P[1], B[n].up, .12), r[1] * 1.02, r[1] * 1.03, r[1] * 1.0), .3); // knuckle
    const q = nails[n], v = V3.sub([a, b, c], q.at), l = V3.dot(v, B[n].d), w = V3.dot(v, B[n].s), h = V3.dot(v, B[n].up); if (Math.abs(l) < 1.6 && h > -.6) { const e = Math.max(Math.abs(w) - q.w, Math.abs(l) - q.l), k = 1 - sstep(-.09, .06, e); d = lerp(d, Math.max(d, h - .12 + .34 * w * w / q.w + .06 * l * l), .9 * (1 - sstep(-.02, .05, e))); d += .035 * gau(e - .03, .06) * sstep(-.3, 0, h); }
    { const u = along(a, b, c, P[1], P[2]) * 0 + 0; const v1 = V3.sub([a, b, c], P[1]), h1 = V3.dot(v1, B[n].up), l1 = V3.dot(v1, B[n].d); if (n !== 'thumb' && h1 > .3) d += .025 * (gau(l1 - .22, .06) + gau(l1 + .02, .06) + gau(l1 + .26, .06)) * sstep(.3, .7, h1); if (n !== 'thumb' && h1 < -.3) d += .05 * gau(l1, .1); const v2 = V3.sub([a, b, c], P[2]), h2 = V3.dot(v2, B[n].up), l2 = V3.dot(v2, B[n].d); d += (h2 > .2 ? .018 * (gau(l2 - .1, .05) + gau(l2 + .12, .05)) : h2 < -.2 ? .045 * gau(l2, .09) : 0); }
    const web = n === 'thumb' ? 1.5 : .55; all = smin(all, d, web); }
  all = Math.min(all, far);
  // tendons and knuckle row
  if (c > 0 && a > 1.5 && a < 10) { let t = 0; for (const [, P] of F.slice(0, 4)) { const m = P[0], bb = lerp(m[1] * .45, m[1], clamp((a - 1.5) / (m[0] - 1.5), 0, 1)); t += gau(b - bb, .28) * sstep(2.5, 6, a) * (1 - sstep(m[0] - .6, m[0] + .4, a)) * .045 + Math.exp(-((a - m[0]) ** 2 + (b - m[1]) ** 2) / .55) * .12; } all -= t * sstep(0, .6, c); }
  if (c < 0) { all += sstep(0, -.6, c) * (.06 * gau((b - .6) - (a - 5) * -.35 - .06 * (a - 5) ** 2, .13) * sstep(1.5, 3, a) * (1 - sstep(7, 8.2, a)) + .05 * gau(a - 6.9 - .12 * b - .06 * b * b, .11) * (1 - sstep(1.5, 2.6, Math.abs(b)))); }
  return all;
}
/** 1 on a fingernail */
export const nail = (a, b, c) => { let k = 0; for (const [n] of F) { const q = nails[n], v = V3.sub([a, b, c], q.at), l = V3.dot(v, B[n].d), w = V3.dot(v, B[n].s), h = V3.dot(v, B[n].up); if (h > -.45) k = Math.max(k, 1 - sstep(-.05, .0, Math.max(Math.abs(w) - q.w, Math.abs(l) - q.l))); } return k; };
export const clay = (x, y, z) => sdf(y, x, z); export const views = [[0, 0, 11, 0, 7, 0], [180, 0, 11, 0, 7, 0], [90, 10, 11, 0, 7, 0], [40, 30, 11, 0, 7, 0], [0, 0, 5, 1, 13, 0], [180, 0, 5, 2, 5, 0], [60, 20, 5, 4, 9, 0], [-50, 20, 6, -1, 9, 0]];
