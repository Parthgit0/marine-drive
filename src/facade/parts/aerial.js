// A television aerial on a pole, for chimney tops. y = 0 is its foot.
export const meta = { id: 'aerial', name: 'Television aerial', size: { h: 1.8 } };
export function build(k, detail, { h }) { const M = 0x9a9d9e, o = [k.bar([0, 0, 0], [0, h, 0], .016, M), k.bar([-.6, h - .1, 0], [.6, h - .1, 0], .011, M)]; for (let i = 0; i < 9; i++) o.push(k.bar([-.55 + i * .13, h - .1, -.12 - i * .012], [-.55 + i * .13, h - .1, .12 + i * .012], .006, M, 3)); return { sheet: o }; }
