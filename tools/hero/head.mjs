// The head, neck and ears, in centimetres: x to her left, y up from the line of the eyes, z forward. Symmetrical; her crooked smile comes later.
import { clamp, lerp, sstep, gau, smin, smax, cut, ell, cap, curve, near, noise } from './sdf.mjs';
export const EYE = [3.12, 0, 6.72], ER = 1.35, EW = 1.6; // the eyeball
const lip = curve([[0, -6.98, 9.6], [.9, -7.02, 9.45], [1.75, -6.99, 8.95], [2.5, -6.86, 8.1]], 14), ag = curve([[.8, -2.85, 9.5], [1.08, -2.8, 9.0], [1.46, -3.05, 8.5], [1.6, -3.6, 8.3]], 10), nl = curve([[1.5, -3.6, 8.6], [2.2, -4.6, 8.5], [2.9, -5.9, 8.1], [3.2, -7.0, 7.5]], 10);
// upper and lower edge of the eye opening at u = -1 (nose side) .. 1
export const lidUp = u => .04 + .13 * u + .53 * (1 - Math.abs(u) ** 2.2) - .05 * u * (1 - u * u), lidLo = u => .04 + .13 * u - .6 * (1 - Math.abs(u) ** 2.1) - .06 * u * (1 - u * u);
const helix = curve([[7.0, -1.1, .15], [7.35, .25, .0], [7.95, 1.25, -.75], [8.45, 1.35, -1.75], [8.6, .5, -2.6], [8.45, -.9, -2.75], [8.0, -2.3, -2.2], [7.55, -3.4, -1.35]], 26), anti = curve([[7.75, .55, -1.2], [7.95, -.3, -1.75], [7.85, -1.3, -1.75], [7.55, -2.2, -1.2], [7.3, -2.5, -.55]], 14);
function ear(x, y, z) {
  if (x < 5.5 || y > 3 || y < -5.5 || z > 2 || z < -4.5) return 9; // a bent plate, rolled at the rim, with a bowl, a ridge and a lobe
  const u = (y + 1.0) / 2.75, v = (z + 1.25) / 1.75, mid = 7.2 + .36 * clamp(-(z + .2) / 2.4, -.3, 1.2) + .1 * u, rim = Math.sqrt(u * u + v * v * (1 + .25 * u)) - 1; let d = smax(Math.abs(x - mid) - .11, rim * 1.7, .22);
  let h = near(helix, x, y, z); d = smin(d, h[0] - lerp(.21, .17, h[1]), .2); h = near(anti, x, y, z); d = smin(d, h[0] - .17 * (1 - .4 * h[1]), .32);
  d = smin(d, ell(x, y, z, 7.35, -3.55, -.75, .3, .85, .72), .4); d = smin(d, ell(x, y, z, 7.15, -1.15, .25, .3, .55, .3), .3); d = smin(d, ell(x, y, z, 7.4, -2.45, -.35, .3, .3, .35), .25);
  d = smin(d, ell(x, y, z, 6.75, -1.0, -1.35, .75, 2.1, 1.0), .5); return cut(d, ell(x, y, z, 7.75, -1.15, -.72, .75, .85, .72), .3);
}
export function skull(X, y, z) { // the head without eyes, mouth or ears
  const x = Math.abs(X); let d = ell(x, y, z, 0, 3.15, -.8, 7.1, 7.9, 9.0);
  d = smin(d, ell(x, y, z, 0, 3.9, 2.2, 6.0, 5.4, 6.5), 2.6); // forehead
  d = smin(d, ell(x, y, z, 0, -2.6, 2.6, 5.2, 7.0, 5.75), 2.4); // face
  d = smin(d, ell(x, y, z, 4.1, -2.3, 4.75, 1.95, 1.4, 2.3), 2.7); // cheekbone
  d = smin(d, ell(x, y, z, 2.85, -4.5, 5.75, 2.2, 2.4, 2.4), 2.6); // cheek
  d = smin(d, cap(x, y, z, 3.05, -6.3, 1.2, .8, -9.25, 6.3, 1.1, .95), 3.6); // jaw
  d = smin(d, ell(x, y, z, 0, -9.3, 7.4, 1.15, 1.2, 1.3), 2.0); // chin
  d = smin(d, ell(x, y, z, 0, -6.5, 6.55, 2.7, 2.4, 2.75), 1.8); // muzzle
  d = smin(d, ell(x, y, z, 0, 2.6, 5.2, 3.6, 2.6, 3.05), 2.6); d = smin(d, cap(Math.sqrt(X * X + .5), y, z, .7, 1.75, 7.55, 4.1, 1.9, 6.05, .55, .5), 2.6); // brow: calm and even, no dent over the nose
  return cut(d, ell(x, y, z, 2.95, .1, 10.15, 1.9, 1.2, 1.95), 1.9); // socket
}
export function neck(X, y, z) {
  const x = Math.abs(X); let d = cap(x, y, z, 0, -4, -2.4, 0, -17.5, -4.2, 4.0, 4.05); d = smin(d, cap(x, y, z, 4.2, -5.2, -2.6, 1.2, -18.4, .1, .55, .6), 2.4); d = smin(d, ell(x, y, z, 0, -12.6, -.1, .8, 1.4, .8), 2.0);
  d = smin(d, cap(x, y, z, 1.2, -11, -5.2, 11, -23, -6.0, 1.3, 2.7), 4); d = smin(d, ell(x, y, z, 0, -24, -3.6, 15, 6.4, 7.2), 2.4); // slope to the shoulders, top of the chest
  d = smin(d, cap(x, y, z, 1.8, -19.2, 1.9, 9.5, -18.6, .2, .6, .7), 1.6); return cut(d, ell(x, y, z, 0, -18.6, 3.5, 1.0, 1.0, 1.2), 1);
}
const nose = (x, y, z, d) => {
  d = smin(d, cap(x, y, z, .55, -.3, 7.3, .85, -3.0, 8.3, .48, .52), 1.4); // the slopes beside it
  d = smin(d, cap(x, y, z, 0, 1.1, 7.75, 0, -2.4, 9.45, .5, .54), 1.6); d = smin(d, ell(x, y, z, 0, -2.98, 9.74, .57, .56, .8), 1.0); // bridge and tip
  d = smin(d, ell(x, y, z, .84, -3.55, 8.75, .4, .45, .85), .8); d = smin(d, cap(x, y, z, 0, -3.72, 9.75, 0, -4.2, 8.8, .25, .3), .7); d += .045 * gau(near(ag, x, y, z)[0], .28); // wings, middle
  { const h = near(nl, x, y, z); d += .025 * gau(h[0], .6) * (1 - h[1]) ** .8; } // the fold beside the nose
  return cut(d, nostril(x, y, z), .2);
};
/** the gap between the lips, and the row of teeth behind it */
export const part = x => -6.98 + .02 * x * x, gapAt = x => .15 * Math.max(0, 1 - (x / 2.0) ** 2) ** .7; const slit = (x, y, z) => Math.max(Math.abs(y - part(x)) - gapAt(x), Math.abs(x) - 1.95, 7.2 - z, z - 11);
export const teeth = (X, y, z) => { const x = Math.abs(X), w = [0, .86, 1.52, 2.2, 2.9], q = Math.hypot(x / 2.25, (z - 6.3) / 2.6), a = Math.atan2(x, z - 6.3) * 2.4; let g = 9; for (const v of w) g = Math.min(g, Math.abs(a - v)); const i = a < .86 ? 0 : a < 1.52 ? 1 : a < 2.2 ? 2 : 3, edge = -7.42 + [0, .07, -.02, .08][i] + .04 * sstep(.12, 0, g); let d = smax((q - 1) * 2.25, -(q - .82) * 2.25, .1); d = smax(d, edge - y, .1); d = smax(d, y + 5.9, .1); return Math.max(d + .035 * gau(g, .06), 6.4 - z); };
const mouth = (X, y, z, d) => {
  const x = Math.sqrt(X * X + .07) - .05 * gau(X, 1);   const h = near(lip, x, y, z), zl = 9.62 - .13 * x * x - .01 * x ** 4;
  d = cut(d, cap(x, y, z, 0, -4.95, 9.75, 0, -5.95, 9.75, .16, .24), .6); // the groove above the lip
  const Uu = smin(ell(x, y, z, .55, -6.52, zl - .82, 1.15, .42, .7), cap(x, y, z, .5, -6.62, 8.82, 2.35, -6.86, 7.95, .35, .13), .5), L = smin(cap(x, y, z, 0, -7.45, 8.86, 1.0, -7.37, 8.64, .6, .5), cap(x, y, z, 1.0, -7.37, 8.64, 2.25, -6.97, 7.95, .47, .11), .6);
  d = cut(d, ell(x, y, z, 0, -8.55, 9.5, 1.6, .4, .8), 1.0); // hollow under the lower lip
  d = smin(d, Uu, .38); d = smin(d, L, .4); d = cut(d, h[0] - lerp(.03, -.05, h[1]), .24); return cut(d, Math.min(slit(X, y, z), ell(X, y, z, 0, -7.0, 6.4, 2.45, 1.25, 2.4)), .07);
};
const eyes = (x, y, z, d) => {
  const ex = x - EYE[0], ey = y - EYE[1], ez = z - EYE[2], r = Math.sqrt(ex * ex + ey * ey + ez * ez); if (r > 4.5) return d; const win = 1 - sstep(2.2, 3.6, r);
  const u = clamp(ex / EW, -1, 1), a = lidUp(u), b = lidLo(u); let lid = smax(r - ER - lerp(.13, .17, sstep(-.5, .5, ey)), -(ez - .2), .4); d = smin(d, lid, lerp(.95, .5, sstep(-.5, .4, ey)));
  { const f = sstep(0, .5, ez), fold = Math.abs(ey - (a + .3 + .06 * u)) + Math.max(0, Math.abs(ex) - 1.46) * .6; d += (.1 * gau(fold, .1) * sstep(-1.5, -.9, ex) - .1 * gau(ey - a - .58, .28) * gau(ex, 1.9)) * f * win; }
  if (ez > -.2) { let o = Math.max(ey - a, b - ey, Math.abs(ex) - EW) * .8; const tear = Math.hypot(ex + EW + .02, (ey + .1) * 1.6) - .13; o = Math.min(o, tear * .8); d = cut(d, o, .08); d = Math.min(d, ell(ex, ey, ez, 0, 0, -.42, 1.74, .95, 1.05)); /* flesh behind the ball, or one looks past it; the rosy corner by the nose is part of the eyes' own mesh (skin.js) */ }
  return Math.max(d, -(r - ER - .012));
};
export function sdf(X, y, z) { const x = Math.sqrt(X * X + .004) - .02; let d = skull(x, y, z); if (z > 3 && y > -10 && y < 4) { d = nose(x, y, z, d); d = mouth(x, y, z, d); d = eyes(x, y, z, d); } d = smin(d, neck(x, y, z), 1.9); return smin(d, ear(x, y, z), .35); }
/** the ear ring: a small hoop through the lobe with a pearl on it */
const HP = [7.45, -4.75, -.55], hc = Math.cos(.6), hs = Math.sin(.6); export const pearl = (X, y, z) => Math.hypot(Math.abs(X) - HP[0], y - HP[1] + 1.02, z - HP[2]) - .25; export const hoop = (X, y, z) => { const x = Math.abs(X) - HP[0], v = y - HP[1], w = z - HP[2], a = x * hs + w * hc, b = x * hc - w * hs; return Math.min(Math.hypot(Math.hypot(a, v) - .72, b) - .085, pearl(X, y, z)); };
export const views = [[0, 0, 13, 0, -1, 0], [38, 4, 13, 0, -1, 0], [90, 0, 13, 0, -1, 0], [150, 8, 13, 0, -1, 0], [0, 0, 4.6, 0, -2.6, 8], [35, -8, 4.6, 0, -4.6, 8], [60, 0, 4.6, 1, 0, 7], [90, 0, 4, 7, -1, -1]];
const ball = (x, y, z) => Math.hypot(Math.abs(x) - EYE[0], y - EYE[1], z - EYE[2]) - ER;
export function tint(x, y, z) { const X = Math.abs(x), u = (X - EYE[0]) / EW; if (X > 1.4 && X < 4.8 && ball(x, y, z) < .03) { const r = Math.hypot(X - EYE[0], y); return r < .22 ? [.02, .02, .02] : r < .58 ? [.2, .11, .06] : [.8, .78, .75]; } return [.62, .42, .31]; }
export const clay = (x, y, z) => Math.min(sdf(x, y, z), Math.hypot(Math.abs(x) - EYE[0], y - EYE[1], z - EYE[2]) - ER, teeth(x, y, z));
export const earAt = (x, y, z) => x > 6.2 && y < 2.8 && y > -5.2 && z < 1.4 && z > -4.6 && ear(x, y, z) < skull(x, y, z) - .1;
export function nostril(X, y, z) { const x = Math.abs(X); return ell(x * .92 + (z - 9.2) * .4, y - (x - .55) * .2, z, .5, -4.3, 8.85, .15, .15, .3); }
