// A two metre length of clipped hedge. 0: knee-high box edging; 1: chest-high privet, as round the garden squares; 2: tall yew screen.
import { Green, stand } from '../green/grow.js';
export const meta = { id: 'hedge', name: 'Clipped hedge', about: 'Garden squares were hedged so that the houses could look in but the street could not.', kind: 'street' };
const KINDS = [{ h: .42, w: .44, n: 260, size: .2, tiles: ['box'], tint: [1, 1.04, .9], core: [.045, .08, .02] }, { h: 1.15, w: .8, n: 430, size: .29, tiles: ['box'], tint: [1.08, 1.06, .92], core: [.04, .07, .02] }, { h: 1.75, w: .95, n: 430, size: .35, tiles: ['box'], tint: [.78, .86, .74], core: [.024, .042, .015] }];
const make = v => { const K = KINDS[v], b = new Green(101 + v), L = 2.06; b.box(L * .99, K.h * .95, K.w * .9, 0, 0, 0, K.core, { foot: .55, kind: 'leafy' }).mass({ at: [0, K.h / 2, 0], r: [L / 2, K.h / 2, K.w / 2], n: K.n, size: K.size, tiles: K.tiles, box: 1, skin: .16, lump: .012, inside: 0, from: .06, tint: K.tint, sway: .12 }); return b.done({ h: K.h, girth: K.w / 2 }); };
export const green = { variants: 3, make, see: 95, max: 90, maxMid: 420 };
export const build = (k, detail) => stand(green, detail);
