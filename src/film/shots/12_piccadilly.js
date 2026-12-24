// Into Piccadilly Circus under the big screens, Eros drawing his bow on the right.
export default {
  id: 'piccadilly', file: '12_piccadilly', beats: 4, time: [[-1.2, 'dusk'], [1.6, 'blue']], take: 1, f: 2.8, ev: .45, dogs: 0,
  lead: { ride: { pts: [[-466, -168], [-466, -180], [-465, -190], [-461.8, -203], [-456, -217], [-447, -232]], speed: 6.2, start: 20 }, acts: [[0, 'ride']] },
  key: { p: [-1.8, 2.6, -2.2], k: 5, c: 0xffcf9a },
  build: [['shine', -455, -205, 120, .022, .8]],
  empty: [[-465, -198, 24, 'cars', 1], [-466, -188, 9, 'people', 1], [-471, -203, 13, 'people', 1]], crowd: [{ at: [-442, -205], r: 14, n: 22 }],
  cues: [{ kind: 'taxi_classic', pts: [[-472, -160], [-471.5, -185], [-469.5, -205], [-465, -222], [-456, -238]], speed: 6.6, start: 36 }, { kind: 'routemaster', pts: [[-420, -226], [-436, -222], [-452, -216], [-470, -212], [-492, -210]], speed: 5.2, start: 4 }],
  cam: { f: 2.8, hand: .5, keys: [{ t: 0, p: [-468.6, 1.0, -183.6], look: [-452, 6.3, -232], mm: 24 }, { t: 2.4, p: [-466.6, 1.25, -197], look: [-446, 7.2, -236], mm: 24 }] },
};
