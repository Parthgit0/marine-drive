// A stone window sill with a sloping top and a drip groove. Its top is at y = 0, the foot of the opening.
export const meta = { id: 'sill', name: 'Window sill', size: { w: 1.3, h: .1, d: .1 } };
export function build(k, detail, { w, h, d }) { const g = k.box(w, h, d + .02, 0xffffff, 0, -h / 2, d / 2 - .01); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > -.01 && p.getZ(i) > d * .5) p.setY(i, -.025); g.computeVertexNormals(); return { trim: g }; }
