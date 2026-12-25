// Spruce, larch, grass and flowers for the mountain. They use the town's own way of drawing green things (src/green); only the needles and the shapes are new.
import { hash, clamp, lerp } from '../data.js';
import { Green, TILE } from '../green/grow.js';
import { PAINT, load } from '../green/mat.js';
import { Forest } from '../green/forest.js';
import { Grid } from '../streets.js';
import * as R from './route.js';
import { fbm, height, slope, wood } from './land.js';
const NEEDLE = TILE.chestnut, TAU = Math.PI * 2, { smooth } = R; // no chestnuts up here: their place on the leaf sheet is painted over

// ---------- one flat spray of spruce, stem at the bottom, drawn needle by needle
const canvasOf = im => { const c = new OffscreenCanvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); return [c, g, im.width / 4]; };
PAINT.leaf = im => {
  const [c, g, S] = canvasOf(im), X = NEEDLE % 4 * S, Y = (NEEDLE >> 2) * S, u = S / 512; g.save(); g.beginPath(); g.rect(X, Y, S, S); g.clip(); g.clearRect(X, Y, S, S); g.translate(X, Y); g.scale(u, u); g.lineCap = 'round'; let n = 0; const r = (a = 0, b = 1) => a + hash(n++, 977) * (b - a);
  const twig = (x, y, a, len, w, fresh) => { const steps = Math.ceil(len / 3.1), px = Math.cos(a), py = Math.sin(a); g.strokeStyle = '#4a3a26'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + px * len, y + py * len); g.stroke();
    for (let i = 0; i < steps; i++) { const t = i / steps, qx = x + px * len * t, qy = y + py * len * t, k = r(.75, 1.1) * (t > .88 ? 1.15 - (t - .88) * 3.5 : 1); for (const s of [-1, 1]) { const b = a + s * r(.55, 1.05), l = 15 * k, v = r(-15, 13) + fresh * t * 20; g.strokeStyle = `rgb(${46 + v * .9 | 0},${68 + v | 0},${46 + v * .6 | 0})`; g.lineWidth = r(1.7, 2.6); g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + Math.cos(b) * l, qy + Math.sin(b) * l); g.stroke(); } } };
  const up = -Math.PI / 2; for (let i = 0; i < 11; i++) { const t = i / 11, y = lerp(462, 70, t); for (const s of [-1, 1]) { const len = lerp(225, 40, t ** .85) * r(.6, 1.12), a = up + s * r(.7, 1.05); twig(256, y + r(-14, 14), a, len, 3.4, 1); if (len > 80) for (const f of [.4, .66]) twig(256 + Math.cos(a) * len * f, y + Math.sin(a) * len * f, a - s * r(.5, .75), len * (1 - f) * .75, 2.4, 1); } } twig(256, 508, up, 480, 6, .6); g.restore(); return c;
};
PAINT.tilt = im => { const [c, g, S] = canvasOf(im); g.fillStyle = 'rgb(128,128,70)'; g.fillRect(NEEDLE % 4 * S, (NEEDLE >> 2) * S, S, S); return c; };

// ---------- shapes
/** A conifer: a straight stem with rings of drooping boughs. h height, r reach of the lowest boughs, rings, arms per ring, clear: bare stem, droop, tile, tint, size of a spray */
function conifer(O) {
  const b = new Green(O.seed), trunk = [], rad = [], lean = b.r(-.02, .02); for (let i = 0; i <= 8; i++) { const t = i / 8; trunk.push([lean * t * O.h + b.r(-.03, .03), lerp(-.7, O.h * .97, t), b.r(-.03, .03)]); rad.push(Math.max(.012, O.girth * (1 - t) ** .85 * (i ? 1 : 1.35))); }
  const bark = { bark: O.bark, tile: 1.1, tint: p => { const k = lerp(.95, .55, smooth(p[1] / O.h * 2)); return [k, k * .92, k * .86, .6]; } }; b.tube(trunk, rad, { ...bark, seg: 9, round: 1 }).tube(trunk.filter((_, i) => i % 4 === 0), rad.filter((_, i) => i % 4 === 0), { ...bark, seg: 5, round: 1, far: 1 });
  for (let i = 0; i < O.rings; i++) { const t = (i + b.r(-.25, .25)) / (O.rings - 1), y = lerp(O.clear, O.h * .965, clamp(t, 0, 1) ** .93), up = clamp((y - O.clear) / (O.h - O.clear), 0, 1), reach = O.r * (1 - up) ** .82 * b.r(.86, 1.1) + .16, n = Math.max(3, Math.round(O.arms * (1 - up * .45))), turn = b.r(0, TAU), hue = b.r(-.07, .07);
    for (let k = 0; k < n; k++) { const a = turn + (k + b.r(-.22, .22)) / n * TAU, L = reach * b.r(.78, 1.1), ox = Math.cos(a), oz = Math.sin(a), rise = lerp(-O.droop, .55, up ** 1.6), y0 = y + b.r(-.18, .18), P = f => [lean * y0 + ox * L * f, y0 + L * (rise * f + O.sag * (f * f - f)), oz * L * f];
      if (L > 1.1 && b.r() < .7) b.tube([P(0), P(.5), P(.85)], [.028 * L ** .5, .018, .006], { bark: 'scaly', seg: 3, tint: () => [.42, .36, .3, .4] });
      const z = Math.min(O.size, .45 + L * .62), cards = Math.max(1, Math.round(L / (z * .42))); for (let c = 0; c < cards; c++) { const f = cards > 1 ? lerp(.14, 1, c / (cards - 1)) : .6, p = P(Math.max(0, f - z * .55 / L)), e = P(f), sky = clamp(lerp(.22, 1, f ** 1.3) * lerp(.62, 1, up), 0, 1), fan = cards > 1 && c < cards - 1 ? (c & 1 ? 1 : -1) * b.r(.35, .95) : b.r(-.15, .15), dx = Math.cos(a + fan), dz = Math.sin(a + fan), tip = b.r(-.2, .06) + rise * .8, m = b.r(.86, 1.14) * (1 + hue), T = O.tint;
        const N = (() => { const v = [ox * .75, .62, oz * .75], l = Math.hypot(...v); return v.map(q => q / l); })(), o = { tile: O.tile, wide: O.wide ?? 1, n: N, tint: [T[0] * m * lerp(.8, 1.08, f), T[1] * m * lerp(.8, 1.06, f), T[2] * m], sky, sway: .12 + up * .5, flutter: .35 };
        b.card(p, [dx, tip, dz], [b.r(-.3, .3) - dx * tip, 1, b.r(-.3, .3) - dz * tip], z * b.r(.9, 1.15), o); // lying flat ...
        if (b.r() < .62) b.card([e[0] - dx * z * .5, e[1] + .05, e[2] - dz * z * .5], [dx, tip - .55, dz], [-dz, b.r(-.2, .2), dx], z * b.r(.7, .95), { ...o, sky: sky * .85, rank: b.r(.3, 1) }); // ... and hanging below, so that the tree is as full from the side
      } } }
  b.card([lean * O.h, O.h * .9, 0], [0, 1, 0], [1, 0, .3], O.h * .1 + .25, { tile: O.tile, wide: .4, tint: O.tint, sky: 1, rank: 0 }); b.card([lean * O.h, O.h * .9, 0], [0, 1, 0], [-.3, 0, 1], O.h * .1 + .25, { tile: O.tile, wide: .4, tint: O.tint, sky: 1, rank: .1 });
  return b.done({ h: O.h, crown: { y: O.h * .4, r: O.r * .8, up: O.h * .6, down: O.h * .35 }, girth: O.girth });
}
const DARK = [.92, 1, .95], SPRUCE = { bark: 'scaly', tile: NEEDLE, tint: DARK, droop: .34, sag: .42, size: 1.15, arms: 8 };
const KINDS = [
  { ...SPRUCE, seed: 11, h: 19, r: 3.5, rings: 27, clear: 1.5, girth: .25 }, { ...SPRUCE, seed: 12, h: 15.5, r: 2.5, rings: 25, clear: .7, girth: .19, droop: .45, tint: [.85, .96, .98] }, { ...SPRUCE, seed: 13, h: 6.5, r: 1.8, rings: 15, clear: .25, girth: .08, droop: .1, size: 1.05, tint: [1.02, 1.1, .9] },
  { ...SPRUCE, seed: 14, h: 14, r: 3.1, rings: 17, clear: 2.4, girth: .2, droop: .12, sag: .3, arms: 6, bark: 'ridged', tint: [1.7, 1.75, .95], size: 1.05 }, // larch: open and light green
];
const cone = { variants: 4, pic: true, max: 44, maxMid: 240, make: v => conifer(KINDS[v]) };
/** A square metre of mountain meadow. 0 grass, 1 taller with seed heads, 2 yellow, 3 white and violet flowers */
const meadow = { variants: 4, see: 44, max: 1300, maxMid: 1300, shadow: false, make(v) { const b = new Green(500 + v), n = v === 1 ? 15 : 12; for (let i = 0; i < n; i++) { const a = b.r(0, TAU), d = Math.sqrt(b.r()) * .75, f = b.r(0, TAU), dry = b.r(), h = b.r(.12, .25) * (v === 1 ? 1.8 : 1); b.card([Math.cos(a) * d, -.05, Math.sin(a) * d], [b.r(-.25, .25), 1, b.r(-.25, .25)], [Math.cos(f), .15, Math.sin(f)], h, { tile: TILE.tall, wide: 1.3, n: [Math.cos(f) * .12, 1, Math.sin(f) * .12], tint: [lerp(.8, 1.2, dry), lerp(.88, 1.03, dry), lerp(.55, .75, dry)], sky: .9, sway: .12, flutter: .6 }); }
  if (v > 1) for (let i = 0; i < 9; i++) { const a = b.r(0, TAU), d = Math.sqrt(b.r()) * .7, x = Math.cos(a) * d, z = Math.sin(a) * d, h = b.r(.12, .3), violet = v === 3 && b.r() < .55; for (const f of [0, 1.57]) b.card([x - Math.cos(f) * .035, h, z - Math.sin(f) * .035], [Math.cos(f), .35, Math.sin(f)], [0, 1, .3], .075, { tile: TILE.lawn, part: [.51, .76, .74, .99], n: [0, 1, 0], tint: v === 2 ? [1.9, 1.35, .12] : violet ? [.7, .35, 1.6] : [1.5, 1.5, 1.5], sky: 1, sway: .2, flutter: .5 }); }
  return b.done({ h: .5, girth: 0 }); } };

// ---------- where they stand
const q = {}, onPad = (x, z, m) => R.PADS.some(p => Math.hypot(x - p.x, z - p.z) < p.r + m);
/** Trees down the slope must not hide the valley from the road above. */
function hides(x, z, top) { for (let i = 0; i < R.N; i += 6) { const dx = x - R.X[i], dz = z - R.Z[i], d = Math.hypot(dx, dz); if (d < 75 && dz > Math.abs(dx) * .35 && top > R.Y[i] + .5 + d * .02) return true; } return false; }
export async function plant(scene, taken = []) {
  await load(); const F = new Forest(scene), C = F.add('conifer', { green: cone }), M = F.add('meadow', { green: meadow }), all = [], posts = new Grid(12); let n = 0; const rnd = (a = 0, b = 1) => a + hash(n++, 4441) * (b - a);
  const tree = (x, z, big) => { const v = big ?? (rnd() < .16 ? 3 : rnd() < .45 ? 0 : rnd() < .8 ? 1 : 2), s = rnd(.72, 1.18), y = height(x, z); all.push({ x, y: y - .25, z, yaw: rnd(0, TAU), sx: s * rnd(.92, 1.1), sy: s, tint: rnd(), phase: rnd(), kind: C[v] }); return KINDS[v].girth * s; };
  // the woods, close together by the road and thinner beyond, where nobody can tell
  for (let gx = -940; gx < 940; gx += 6.4) for (let gz = -760; gz < 620; gz += 6.4) { const x = gx + rnd(-2.9, 2.9), z = gz + rnd(-2.9, 2.9), out = Math.hypot(x, z + 40), keep = rnd(); if (out > 860 || (out > 330 && keep > .42)) continue; const y0 = height(x, z), w = wood(x, z, y0); if (w < .12 || rnd() > w * .95) continue; R.locate(x, z, q); if (q.d < 8.5 || onPad(x, z, 5) || (q.d < 80 && hides(x, z, y0 + 15)) || taken.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] + 4) || slope(x, z) > .95) continue; const g = tree(x, z); if (q.d < 30) posts.add([x, z, g + .1], x, z, x, z); }
  // single trees and groups in the open, young ones mostly
  for (let i = 0; i < 520; i++) { const x = rnd(-320, 320), z = rnd(-280, 250); R.locate(x, z, q); if (q.d < 8.5 || onPad(x, z, 4) || fbm(x / 60, z / 60, 2, 91) < .5 || slope(x, z) > .8 || taken.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] + 4)) continue; const y = height(x, z), small = hides(x, z, y + 14); if (small && hides(x, z, y + 5)) continue; const g = tree(x, z, small ? 2 : undefined); if (q.d < 30) posts.add([x, z, g + .1], x, z, x, z); }
  const trees = all.length;
  // meadow along the road, thick by the verge
  for (let i = 0; i < R.N * 62; i++) { const s = rnd(R.S0, R.S1), side = rnd() < .5 ? -1 : 1, o = 4.35 + rnd() ** 1.7 * 21, p = R.at(s), x = p.x - p.dz * o * side, z = p.z + p.dx * o * side; R.locate(x, z, q); if (q.d < 4.3 || onPad(x, z, -.6) || slope(x, z) > .85) continue; const y = height(x, z), w = wood(x, z, y); if (rnd() < w * .75) continue; const bloom = fbm(x / 14, z / 14, 2, 63), v = bloom > .6 ? (fbm(x / 40, z / 40, 1, 64) > .5 ? 2 : 3) : rnd() < .3 ? 1 : 0, k = rnd(.8, 1.35) * (q.d < 5 ? .7 : 1); all.push({ x, y: y - .02, z, yaw: rnd(0, TAU), sx: k, sy: k, tint: fbm(x / 30, z / 30, 2, 65), phase: rnd(), kind: M[v] }); }
  F.plant(all); return { forest: F, posts, trees, tufts: all.length - trees };
}
