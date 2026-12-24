// Two: a builder's tea held out over the kerb on Worship Street with her name on it, and its owner on her way.
const c = (s, o) => [2934.3 + .998 * s + .06 * o, -1572.9 + .058 * s - .998 * o]; // s metres east along the road, o metres to her left
const at = (s, o, y) => { const [x, z] = c(s, o); return [x, y, z]; };
export default {
  id: 'worship', file: '06c_worship', beats: 4, time: [[0, 'gold']], sun: { az: 246, el: 15 }, ev: .75, take: 2, f: 5.6,
  lead: { ride: { pts: [c(-20, 1.1), c(0, 1.1), c(20, 1.1), c(40, 1.1), c(60, 1.1), c(90, 1.1)], speed: [[0, 6.6], [2.4, 5.4]], start: 48 }, acts: [[0, 'ride'], [.9, 'ride', { look: -.5 }]] },
  key: { p: [-.9, 1.1, 3.6], k: 5, c: 0xffd9ac, angle: .22 },
  empty: [[...c(46, 5), 7, 'people', 1]],
  dress: [['k6', c(33, 5.6), 184], ['k6', c(31.6, 5.6), 184], ['pillar_box', c(38.5, 4.9), 184]],
  cues: [{ who: 'hoodie_man', tone: { 3: 0x2c4a3c }, pal: 1, seed: 3, at: [...c(45.9, 3.8), 188, 0], R: 'offer', L: 'pocket', hold: [['cup', 'R', { text: 'Rosie', tea: 1, size: 1.08, face: -.36 }]], do: t => ({ look: .6 - .4 * Math.min(1, t), nod: .05, lean: .1 }) }], // "Rosie Lee for Rosie!"
  cam: { hand: .3, keys: [{ t: 0, p: at(47.0, 2.7, 1.36), look: at(30, 4.3, 2.95), mm: 28, focus: 1.7 }, { t: 1, p: at(46.97, 2.7, 1.36), look: at(30, 4.2, 2.9), mm: 28, focus: 4 }, { t: 2.4, p: at(46.92, 2.72, 1.36), look: at(30, 4.0, 2.75), mm: 28, focus: 4 }] },
};
