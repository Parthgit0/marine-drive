// Garden shrubs as they really grow behind square railings: loose, uneven, a few leaning out. 0: laurel; 1: small-leaved evergreen; 2: hydrangea in flower; 3: low spreading cover.
import { Green, stand } from '../green/grow.js';
export const meta = { id: 'shrub', name: 'Garden shrub', about: 'Laurel stood up to coal smoke, so the Victorians planted it all over London.', kind: 'street' };
const KINDS = [{ h: 2.1, r: 1.05, n: 120, size: .5, tiles: ['laurel'], tint: [1.05, 1.05, 1] }, { h: 1.5, r: .85, n: 130, size: .36, tiles: ['box', 'cherry'], tint: [.95, .98, .85] }, { h: 1.25, r: .85, n: 95, size: .42, tiles: ['lime', 'chestnut'], tint: [1.1, 1.1, .95], bloom: [[.95, .62, .8], [.62, .66, 1.1], [1.15, 1.12, 1.05]] }, { h: .7, r: .8, n: 85, size: .34, tiles: ['ivy', 'box'], tint: [1, 1, .9] }];
const make = v => { const K = KINDS[v], b = new Green(131 + v), C = [[0, 0, 1], [.48, .2, .72], [-.42, .34, .78], [.1, -.5, .66]];
  for (let i = 0; i < 6; i++) { const a = i * 1.05, r = K.r * .55; b.tube([[Math.cos(a) * .08, -.05, Math.sin(a) * .08], [Math.cos(a) * r * .5, K.h * .35, Math.sin(a) * r * .5], [Math.cos(a) * r, K.h * .7, Math.sin(a) * r]], [.025, .018, .006], { seg: 3, bark: 'ridged', tile: .5, tint: () => [.6, .6, .55, .3] }); }
  C.forEach(([x, z, k], i) => { b.mass({ at: [x * K.r, K.h * k * .52, z * K.r], r: [K.r * .62 * (k + .1), K.h * k * .5, K.r * .62 * (k + .1)], n: Math.round(K.n * k / 3.1), size: K.size, tiles: K.tiles, out: .5, lump: .24, inside: .25, tint: K.tint, sway: .3, from: .05, droop: .25 }); if (K.bloom) b.mass({ at: [x * K.r, K.h * k * .56, z * K.r], r: [K.r * .66 * (k + .1), K.h * k * .52, K.r * .66 * (k + .1)], n: 13, size: .24, tiles: ['flowerA'], tint: K.bloom[i % 3], out: .5, lump: .2, inside: 0, sway: .3, from: .25, vary: .06 }); });
  return b.done({ h: K.h, girth: K.r * .5 }); };
export const green = { variants: 4, make, see: 95, max: 70, maxMid: 320 };
export const build = (k, detail) => stand(green, detail);
