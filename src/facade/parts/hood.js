// A flat cornice over a window or door, on two scrolled brackets. kind: 'flat' | 'pediment' | 'segment'. y = 0 is the underside of the shelf.
export const meta = { id: 'hood', name: 'Hood on brackets', size: { w: 1.6, d: .26, kind: 'flat', brackets: 1 } };
export function build(k, detail, { w, d, kind, brackets }) {
  const W = 0xffffff, o = [k.box(w - .1, .07, d * .7, W, 0, .035, d * .35), k.box(w, .07, d, W, 0, .105, d / 2)]; if (kind === 'flat') o.push(k.box(w + .06, .035, d + .03, W, 0, .157, d / 2 + .015)); if (kind === 'pediment') { const h = w * .2; o.push(k.put(k.plate([[-w / 2, 0], [w / 2, 0], [0, h]], d * .5, 0xf0f0f0), { at: [0, .14, d * .25] })); for (const s of [-1, 1]) { const L = Math.hypot(w / 2, h); o.push(k.box(L + .04, .075, d, W, s * w / 4, .14 + h / 2 + .03, d / 2, 0, 0, -s * Math.atan2(h, w / 2))); } }
  if (kind === 'segment') { const n = 7, r = w * .78, a0 = Math.asin(w / 2 / r); for (let i = 0; i < n; i++) { const a = -a0 + (i + .5) / n * 2 * a0; o.push(k.box(2 * a0 / n * r + .02, .075, d, W, Math.sin(a) * r, .16 + (Math.cos(a) - Math.cos(a0)) * r, d / 2, 0, 0, -a)); } }
  if (brackets) for (const s of [-1, 1]) { const x = s * (w / 2 - .12); o.push(k.put(k.plate([[0, 0], [d * .8, 0], [d * .8, -.07], [d * .45, -.14], [d * .3, -.26], [.05, -.34], [0, -.34]], .1, W), { at: [x, 0, 0], rot: [0, -Math.PI / 2, 0] })); } return { trim: o };
}
