// A burglar alarm box. lit: a small light on its foot.
export const meta = { id: 'alarm', name: 'Burglar alarm box', size: { w: .3, h: .24 } };
export function build(k, detail, { w, h }) { return { tint: [k.box(w, h, .09, 0xffffff, 0, h / 2, .045), k.box(w * .7, h * .28, .1, 0xc4c4c4, 0, h * .55, .047)], glow: k.box(.035, .02, .02, 0x3a86ff, 0, -.005, .06) }; }
