// Himalayan or silver birch: white pole to the top, thin dark branches, small leaves that let the sky through.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'birch_tree', name: 'Silver birch', about: 'Birches were among the first trees back in Britain after the last ice age.', kind: 'tree' };
const R = { seed: 52, tiles: ['birch'], bark: 'birch', barkTile: .9, tint: [1.02, 1.02, .95], h: 12, girth: .13, stem: [2.4, 5], pole: 1, crown: { y: 6.8, r: 2.7, up: 5.2, down: 4 }, boughs: 18, clumps: 4, spread: 1.2, cards: 11, size: .85, droop: .85, gap: .28, clear: 2.4, lean: .05, knob: .3, moss: .05, lush: .3, thick: .09 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
