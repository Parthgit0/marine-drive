// Door steps: n shallow stone steps. y = 0 is the pavement. They stay within 0.35 m of the wall.
export const meta = { id: 'steps', name: 'Door steps', size: { w: 1.3, n: 1 } };
export function build(k, detail, { w, n }) { return { stone: Array.from({ length: n }, (_, i) => k.box(w + (n - 1 - i) * .16, .13, .33 - i * .16, [0xa9a497, 0xb5b0a3][i & 1], 0, .065 + i * .13, (.33 - i * .16) / 2)) }; }
