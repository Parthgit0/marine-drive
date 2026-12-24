// Soho after rain: shop windows, headlamps, the lead coming at us, and two umbrellas that meet head on.
const c = (s, o) => [-350 + .857 * s + .515 * o, -497 - .515 * s + .857 * o]; // s metres up the street, o metres to her right
const hit = 1.05, jolt = t => t < hit ? 0 : Math.exp(-(t - hit) * 2.4) * Math.sin(Math.min(1.57, (t - hit) * 11)) , meet = (v, d) => [[0, v], [hit - .12, v], [hit + .1, 0], [2.4, 0]];
export default {
  id: 'soho', file: '13_soho', beats: 4, time: [[0, 'blue']], wet: .85, ev: 1.25, take: 1, f: 2.8,
  lead: { ride: { pts: [c(0, 0), c(20, -.3), c(40, -.3), c(60, -.3), c(85, -.3)], speed: 5.2, start: 26 }, acts: [[0, 'ride'], [1.1, 'ride', { look: .5 }]] },
  key: { p: [-1.6, 2.6, 2.4], k: 7, c: 0xffd7a6 },
  tow: [[...c(37, -1.8), 3], [...c(43, -1.8), 3]], build: [['shine', -308, -522, 110]], empty: [[...c(33, -3.4), 6, 'people', 1]],
  cues: [{ kind: 'taxi_classic', pts: [c(-20, 0), c(0, .1), c(30, .1), c(60, .1), c(100, .1)], speed: 5.2, start: 31 },
    { who: 'trench_woman', pal: 0, seed: 2, walk: { pts: [c(26, -3.15), c(33, -3.1), c(40, -3.1)], speed: meet(1.4), start: 5.25 }, R: 'umbrella', L: 'pocket', hold: [['umbrella', 'R', { color: 0xb8322c }]], do: t => ({ lean: .1 - .24 * jolt(t), look: -.35 * jolt(t), nod: t > hit ? .1 : .16, turn: { R: [.2 + .55 * jolt(t), 0, -.06] } }) },
    { who: 'suit_man', pal: 0, seed: 5, walk: { pts: [c(42, -3.0), c(34, -3.05), c(27, -3.05)], speed: meet(1.5), start: 6.6 }, R: 'umbrella', L: 'phone', hold: [['umbrella', 'R', { color: 0x2b3650 }], ['phoneL', 'L']], do: t => ({ lean: .08 - .22 * jolt(t), nod: t < hit ? .5 : .05, look: .3 * jolt(t), turn: { R: [.12 + .5 * jolt(t), 0, .05] }, L: t < hit ? 'phone' : ['phone', 'pocket', Math.min(1, (t - hit) * 2)] }) }], // "Sorry!" "Sorry!"
  cam: { f: 2.8, hand: .5, keys: [{ t: 0, on: 'lead', p: [1.5, .85, 6.6], look: [-1.1, 1.3, 0], mm: 34 }, { t: 2.4, on: 'lead', p: [1.6, 1.1, 5.8], look: [-1.0, 1.35, 0], mm: 34 }] },
};
