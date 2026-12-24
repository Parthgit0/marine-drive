// One storey of a canted bay window that stands out from the wall, w wide at the wall and d deep. Stack one per floor. y = 0 is the floor line; h the storey height, sill and wh where the glass is.
// kind: 'brick' (panels in the colour of the wall) | 'stone' (all in the trim colour). foot: height of the corbelled underside (0 none), cap 1: moulding and lead roof.
export const meta = { id: 'bay', name: 'Canted bay, one storey', size: { w: 2.6, h: 3, sill: .7, wh: 1.8, d: .75, kind: 'brick', foot: 0, cap: 0 } };
export function build(k, detail, { w, h, sill, wh, d, kind, foot, cap }) {
  const C = 0xffffff, wall = [], trim = [], frame = [], glass = [], lead = [], body = kind === 'stone' ? trim : wall, b = w / 2 - d * .75, P = [[-w / 2, 0], [-b, d], [b, d], [w / 2, 0]];
  // a slab on one of the three faces: from height y0 to y1, t thick, `out` proud of the face; u0..u1 is the share of its width
  const slab = (L, i, y0, y1, t, out, hex = C, u0 = 0, u1 = 1) => { const [ax, az] = P[i], [cx, cz] = P[i + 1], l = Math.hypot(cx - ax, cz - az), nx = -(cz - az) / l, nz = (cx - ax) / l, m = (u0 + u1) / 2, o = out - t / 2; L.push(k.box(l * (u1 - u0), y1 - y0, t, hex, ax + (cx - ax) * m + nx * o, (y0 + y1) / 2, az + (cz - az) * m + nz * o, 0, -Math.atan2(cz - az, cx - ax), 0)); };
  const top = sill + wh; for (let i = 0; i < 3; i++) {
    slab(body, i, 0, sill, .2, 0, kind === 'stone' ? 0xf2f2f2 : C); slab(body, i, top, h, .2, 0); slab(glass, i, sill, top, .03, -.1, 0x9aa4a8); if (detail) continue; slab(trim, i, sill - .09, sill, .16, .05);
   
    slab(trim, i, top, top + .2, .1, .025); const n = i === 1 ? Math.max(1, Math.round(b * 2 / .95)) : 1, l = i === 1 ? b * 2 : Math.hypot(w / 2 - b, d), q = .055 / l, r = .13 / l; slab(frame, i, sill + wh * .49, sill + wh * .53, .06, -.05); slab(frame, i, sill, sill + .07, .06, -.05); slab(frame, i, top - .06, top, .06, -.05);
    for (let j = 0; j <= n; j++) { const u = r + (1 - 2 * r) * j / n; if (j && j < n) slab(trim, i, sill, top, .12, 0, C, u - r * .45, u + r * .45); slab(frame, i, sill, top, .05, -.055, C, Math.max(0, u - q * (j ? 1.6 : 0)), Math.min(1, u + q * (j < n ? 1.6 : 0))); }
  }
  for (const [x, z] of P) trim.push(k.box(.17, wh, .17, C, x * .985, sill + wh / 2, Math.max(.05, z - .075), 0, x < 0 ? -.4 : .4, 0));
  const ring = (L, y, t, out, hex) => { for (let i = 0; i < 3; i++) slab(L, i, y, y + t, .2 + out, out, hex, -.03, 1.03); };
  if (!detail) ring(trim, -.06, .12, .04, 0xf0f0f0); if (cap) { if (!detail) ring(trim, h - .22, .1, .07); ring(trim, h - .12, .12, .16); const y = h, r = .34, v = [[-w / 2 - .08, 0], [-b - .06, d + .12], [b + .06, d + .12], [w / 2 + .08, 0]]; for (let i = 0; i < 3; i++) { const [ax, az] = v[i], [cx, cz] = v[i + 1], s = .55, g = new k.THREE.BufferGeometry(); const q = [[ax, y, az], [cx, y, cz], [cx * s, y + r, 0], [ax, y, az], [cx * s, y + r, 0], [ax * s, y + r, 0]]; g.setAttribute('position', new k.THREE.Float32BufferAttribute(q.flat(), 3)); g.computeVertexNormals(); lead.push(k.paint(g, 0x7d8386)); } }
  if (foot) for (let j = 0; j < (detail ? 2 : 4); j++) { const m = detail ? 2 : 4, s = 1 - (j + 1) / (m + .6); trim.push(k.box((b * 2 + (w - b * 2) * .55) * (.62 + .38 * s), foot / m + .01, d * .9 * s + .06, 0xe4e4e4, 0, -.06 - (j + .5) * foot / m, (d * .9 * s + .06) / 2)); }
  const out = { trim, glass, frame }; if (wall.length) out.wall = wall; if (lead.length) out.lead = lead; return out;
}
