// Over the handlebars across Westminster Bridge as a red bus comes the other way.
const z = (x, o) => [x, 787.4 + (x - 290) * .062 + o];
export default {
  id: 'bridge', file: '04_bridge', beats: 4, time: [[0, 'gold']], sun: { si: 7, exp: 1.45 }, take: 1, gap: 45, clock: 40,
  lead: { ride: { pts: [z(480, 3), z(440, 3), z(400, 3), z(360, 3), z(320, 3), z(300, 3)], speed: [[0, 7.6], [3, 8.2]] }, acts: [[0, 'ride']] },
  cues: [{ kind: 'routemaster', pts: [z(330, -2.9), z(380, -2.9), z(440, -2.9), z(520, -2.9)], speed: 9, start: 126 }, { kind: 'taxi_classic', pts: [z(300, -2.9), z(360, -2.9), z(440, -2.9), z(520, -2.9)], speed: 9, start: 122 }],
  build: [['grade', { con: 1.72, sat: 1.1, cool: 2, warm: .7, bloom: .04, key: .5 }], // "Look, Big Ben!" - "That's the bell, actually."
    ['folk', [{ who: 'tourist_woman', at: z(467.2, 7.1), yaw: 262, R: 'up', nod: -.15 }, { who: 'suit_man', at: z(464.9, 7.3), yaw: 70, R: 'offer', L: 'bag', has: ['tulips'], see: z(467.2, 7.1) }, { who: 'student_m', at: z(468.6, 8.1), yaw: 300, R: 'camera', has: ['camera'] }, { who: 'office_woman', at: z(456, 7.4), yaw: 86, v: 1.4, L: 'coffee', has: ['coffeeL'] }, { who: 'old_man', at: z(450, 8), yaw: 265, v: .9 }, { who: 'dad', at: z(441, 7.2), yaw: 86, v: 1.3, R: 'call', has: ['phone'] }]],
    ['gulls', [[470, 4.4, 786, 262, 8, .1], [458, 6.4, 799, 285, 8, -.1], [452, 4.2, 802, 300, 8, .2], [440, 7.6, 793, 240, 9, 0], [430, 6, 805, 80, 7, .1], [436, 9, 780, 200, 8, -.2]]],
    ['shine', 400, 794, 200, .022, .6]], // the shower has just passed
  cam: { hand: .35, bank: .45, keys: [{ t: 0, on: 'bars', p: [0, 1.72, -.5], look: [.7, -1.8, 14], mm: 14.7 }, { t: 2.4, on: 'bars', p: [0, 1.72, -.5], look: [-.3, -1.3, 14], mm: 14.7 }] },
};
