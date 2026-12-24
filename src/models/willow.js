// Weeping willow by the park lakes: a short leaning trunk, arching limbs, and curtains of yellow-green hair almost to the water.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'willow', name: 'Weeping willow', about: 'Bark from willows like this one gave us salicin, the bitter cousin of aspirin.', kind: 'tree' };
const R = { seed: 81, tiles: ['willow'], bark: 'ridged', barkTile: 1.8, tint: [.9, .98, .84], h: 12.5, girth: .42, stem: [2, 3.6], crown: { y: 7, r: 5.6, up: 5, down: 1.6 }, boughs: 17, clumps: 6, spread: 1.7, cards: 10, size: 1, hang: 4.2, droop: .2, up: 1.4, gap: .3, clear: 3.6, low: 1.25, lean: .12, lush: .2, thick: .11, limbs: 5 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
