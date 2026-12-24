// Horse chestnut in a royal park: a broad heavy dome of palmate leaves, low limbs that sweep down and turn up again at the ends.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'park_tree', name: 'Horse chestnut', about: 'Its white blossom candles open in May, and its conkers drop in September.', kind: 'tree' };
const R = { seed: 33, tiles: ['chestnut'], bark: 'scaly', barkTile: 1.5, tint: [.98, .9, .95], h: 16.5, girth: .44, stem: [2.2, 4.6], crown: { y: 8.6, r: 7, up: 7.6, down: 6 }, boughs: 26, clumps: 6, spread: 2.4, cards: 15, size: 1.2, droop: .6, gap: .15, clear: 2.1, low: 1.68, lush: .16, limbs: 6 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
