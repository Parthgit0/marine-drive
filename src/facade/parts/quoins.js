// Corner stones, alternately long and short, h high. side: -1 the left end of a wall, 1 the right end; x is the corner itself.
export const meta = { id: 'quoins', name: 'Quoins', size: { h: 9, side: -1, t: .36, long: .62, short: .4, d: .04 } };
export function build(k, detail, { h, side, t, long, short, d }) { if (detail) t *= 2; const n = Math.floor(h / t); return { trim: Array.from({ length: n }, (_, i) => { const w = detail || !(i & 1) ? long : short; return k.box(w, detail ? t / 2 : t - .025, d, [0xffffff, 0xf0f0f0, 0xe6e6e6][i % 3], -side * w / 2, (i + .5) * t, d / 2); }) }; }
