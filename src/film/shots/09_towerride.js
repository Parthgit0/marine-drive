// Across Tower Bridge at sunset, filtering past a cab whose driver knows a quicker way.
const b = (s, o) => [3605.6 + .391 * s + .92 * o, 395 - .92 * s + .391 * o]; // s metres north over the bridge, o metres to her right
export default {
  id: 'towerride', file: '09_towerride', beats: 4, time: [[0, 'sunset']], ev: .45, take: 1, f: 2.8,
  lead: { ride: { pts: [b(0, -.75), b(30, -.75), b(60, -.75), b(75, -.75), b(95, -.75), b(130, -.75), b(170, -.75)], speed: 6, start: 92 }, acts: [[0, 'ride'], [.5, 'ride', { look: -.7 }], [1.9, 'ride', { look: -.1 }]] },
  key: { p: [.4, 1.5, 3.6], k: 4, c: 0xffcfa0, angle: .3 },
  empty: [[...b(100, 1.5), 26, 'cars', 1], [...b(104, -1.5), 13, 'people', 1]],
  cues: [{ kind: 'cab_open', color: 0x0b0c0e, pts: [b(20, -2.75), b(60, -2.75), b(100, -2.75), b(130, -2.75), b(170, -2.75)], speed: 4.6, start: 74.2 },
    { who: 'old_man', pal: 1, seed: 7, stoop: 0, sit: .42, cut: 1.16, scale: 1.02, in: { cue: 0, p: [.3, .1, -.02], yaw: 14 }, R: 'table', L: 'pocket', do: t => ({ roll: -.22, look: -.75, nod: .06 * Math.sin(t * 6), tilt: .12 }) }], // "That's not the quick way, love."
  cam: { f: 2.8, hand: .5, keys: [{ t: 0, on: 'lead', p: [1.5, 1.2, 4.3], look: [-.75, 1.2, 0], mm: 31 }, { t: 2.4, on: 'lead', p: [1.1, 1.3, 4.6], look: [-.8, 1.22, 0], mm: 31 }] },
};
