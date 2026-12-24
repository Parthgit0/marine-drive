// The metalwork of a front door: knocker, letter plate, knob and bell. Placed at the foot of the door leaf.
export const meta = { id: 'doorset', name: 'Door brass', size: { w: 1 } };
export function build(k, detail, { w }) { const G = 0xd8ad52; return { gold: [k.box(.26, .075, .012, G, 0, 1.02, .006), k.box(.2, .03, .012, 0x8a6a2c, 0, 1.02, .014), k.ball(.035, G, 0, 1.25, .035), k.torus(.05, .011, G, 5, 10, 0, 1.55, .025), k.ball(.02, G, 0, 1.61, .025)] }; }
