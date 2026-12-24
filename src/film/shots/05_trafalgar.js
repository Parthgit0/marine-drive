// Two beats of wings: the lead scatters the pigeons of Trafalgar Square.
export default {
  id: 'trafalgar', file: '05_trafalgar', beats: 2, time: [[0, 'late']], sun: { az: 212, el: 19, si: 7.4, exp: 1.4 }, take: 1, f: 2.8,
  lead: { ride: { pts: [[1, -50], [3, -38], [5, -26], [6.5, -12], [7, 2]], speed: 6.5, start: 23 }, acts: [[0, 'ride']] }, empty: [[4, -28, 6, 'people', 1]],
  build: [['grade', { con: 1.72, sat: 1.18, cool: 1.4, warm: 1, bloom: .04, key: .5 }], // "Oi! Mind the pigeons!"
    ['folk', [{ who: 'sweeper', at: [2.6, -25.6], yaw: 60, L: 'call', R: 'shoo', wear: { hair: 0x4a4440 }, see: t => [3.6 + 1.8 * t, -29 + 6.4 * t] }, { who: 'old_woman', at: [9.7, -26.4], yaw: 245, R: 'offer', L: 'bag', has: ['carrier'], nod: .35 }]]],
  crowd: [{ at: [4, -52], r: 24, n: 34 }, { at: [-22, -20], r: 16, n: 12 }, { at: [30, -20], r: 16, n: 12 }],
  pigeons: [{ at: [5.0, -24.5], n: 34, r: 3.2, t: .12, to: 175 }, { at: [6.6, -20], n: 26, r: 2.2, t: .4, to: 160 }],
  cam: { f: 2.8, hand: .8, keys: [{ t: 0, p: [7.4, .45, -16.6], look: [0, 1.25, 0], lk: 1, mm: 26 }, { t: 1.2, p: [7.8, .5, -15.6], look: [0, 1.2, 0], lk: 1, mm: 26 }] },
};
