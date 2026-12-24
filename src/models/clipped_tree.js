// The small trees of narrow streets. 0: upright hornbeam, a narrow flame of small pleated leaves; 1: field maple, a loose round head on a clean stem. Pruned young to lift the crown off the pavement, then left to grow.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'clipped_tree', name: 'Street hornbeam', about: 'Hornbeam wood is so hard that it was used for the cogs of windmills.', kind: 'tree' };
const KINDS = [
  { seed: 72, tiles: ['cherry', 'lime'], bark: 'smooth', barkTile: .8, tint: [.98, 1.02, .92], h: 8, girth: .095, stem: [2.1, 2.7], pole: 1, crown: { y: 4.9, r: 1.45, up: 3.1, down: 2.7 }, boughs: 23, clumps: 5, spread: .72, cards: 9, size: .62, droop: .1, up: 1.6, gap: .16, clear: 2.05, low: 1.7, lean: .04, lush: .14, thick: .22, flare: .7, knob: .3 },
  { seed: 75, tiles: ['planeC', 'lime', 'lime'], bark: 'ridged', barkTile: .9, tint: [1.02, 1, .85], h: 7, girth: .1, stem: [2.1, 2.7], crown: { y: 4.7, r: 2.1, up: 2.4, down: 1.9 }, boughs: 17, clumps: 5, spread: .85, cards: 10, size: .64, droop: .3, up: 1, gap: .24, clear: 2.1, low: 1.6, lean: .09, thick: .2, flare: .8, limbs: 4 },
];
export const green = { variants: 2, make: v => tree(KINDS[v]), pic: true };
export const build = (k, detail) => stand(green, detail);
