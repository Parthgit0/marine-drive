// Up Lime Street as the lights come on: Lloyd's with its pipes and lifts on the outside, and the Gherkin at the end.
const l = (x, z) => [3180.2 + x, -567.4 + z];
export default {
  id: 'lloyds', file: '09b_lloyds', beats: 4, time: [[0, 'dusk'], [2.4, 'blue']], ev: .7, take: 1, gap: 40, clock: 40, f: 2.8,
  lead: { ride: { pts: [l(4, 52), l(8, 40), l(13.4, 28), l(24.4, 1), l(27.4, -9), l(32.6, -24), l(33.4, -33), l(33.6, -42)], speed: 5, start: 16 }, acts: [[0, 'ride'], [.4, 'ride', { look: .5 }]] },
  key: { p: [1.8, 2.8, -2.6], k: 4, c: 0xffd9ac },
  empty: [[...l(22, 8), 30, 'cars', 1], [...l(20, 14), 7, 'people', 1]],
  cam: { f: 2.8, hand: .4, keys: [{ t: 0, on: 'lead', p: [1.5, .9, -5.4], look: [-3.4, 6.6, 14], mm: 17 }, { t: 2.4, on: 'lead', p: [1.6, 1.3, -6.4], look: [-2.6, 7.6, 14], mm: 17 }] },
};
