// Over the handlebars through the gate and under the lanterns, past a waiter with a menu.
export default {
  id: 'lanterns', file: '10_lanterns', beats: 6, time: [[0, 'dusk'], [3.6, 'blue']], take: 1, ev: [[0, .7], [3.6, .75]], empty: [[-252, -318, 78, 'cars', 1], [-262, -341, 7, 'people', 1]],
  lead: { ride: { pts: [[-239.2, -282.5], [-247.7, -304.3], [-256.2, -326], [-259.6, -334], [-264.2, -348], [-270.5, -364], [-280, -388], [-286, -402]], speed: [[0, 6.4], [3.6, 7]], start: 38 }, acts: [[0, 'ride']] },
  crowd: [{ at: [-271, -364], r: 16, n: 24 }, { at: [-285, -396], r: 12, n: 14 }],
  cues: [{ who: 'suit_man', pal: 2, seed: 6, tone: { 4: 0x6e1a22 }, at: [-264.6, -341.2, 128], R: 'usher', L: 'offer', hold: [['menu', 'L']], do: t => ({ R: ['usher', 'wide', .5 - .5 * Math.cos(t * 2.6)], look: .35 - t * .2, nod: .14, lean: .08 }) }], // "Table for two?"
  cam: { hand: .4, bank: .45, keys: [{ t: 0, on: 'bars', p: [0, 1.72, -.5], look: [0, -1.4, 14], mm: 14.5 }, { t: 3.6, on: 'bars', p: [0, 1.72, -.5], look: [0, -.6, 14], mm: 14.5 }] },
};
