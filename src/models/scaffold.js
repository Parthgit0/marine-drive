// One bay of scaffolding, 2.4 m along the wall, 1.25 m deep, 11.4 m tall: steel tubes, boards, ladders and white sheeting from the first lift up.
// Bays stand side by side until the whole house front is covered (place.fill), and are stretched a little to reach the roof (place.fit).
export const meta = {
  id: 'scaffold', name: 'Scaffolding', kind: 'street',
  about: 'Each tube is a little over 48 mm across, and has been since long before the metric system. The kettle is always on the second lift.',
  place: { at: 'front', chance: .024, high: [8.6, 15.5], fit: 11.4, size: [2.4, 1.3], tall: 11, walk: .5, apart: 90, solid: 0, order: 10, near: 26, far: 230, maxNear: 8, maxFar: 34, farShadow: true },
};
export function build(k, detail) {
  const far = !!detail, { box, rod, hash } = k, W = 2.4, T = 0x9a9f9f, F = -.55, B = .5, LIFT = 2.2, N = 5, metal = [], matte = [], n = far ? 3 : 6, t = (a, b, c = T) => metal.push(rod(a, b, .0245, c, .0245, n)), low = far ? 1 : N;
  for (const x of far ? [-1.19] : [-1.19, 1.19]) for (const z of [F, B]) { t([x, .03, z], [x, 11.4, z], x < 0 ? T : 0x8b9190); if (!far) { metal.push(box(.15, .008, .15, 0x74797a, x, .046, z)); matte.push(box(.26, .04, .5, 0x8a6a45, x, .02, z)); if (z === F) metal.push(k.cyl(.036, .036, 1.7, 0xd8d23a, 8, x, 1.25, z), ...[.7, 1.1, 1.5, 1.9].map(y => k.cyl(.0368, .0368, .16, 0x202020, 8, x, y, z))); } }
  for (let i = 1; i <= low; i++) { const y = i * LIFT; for (const z of [F, B]) t([-1.2, y, z], [1.2, y, z]); if (far) break; t([-1.2, y + 1, F], [1.2, y + 1, F]); t([-1.2, y + .5, F], [1.2, y + .5, F]); for (const x of [-1.1, 0, 1.1]) t([x, y + .05, F - .12], [x, y + .05, B + .06]); }
  for (let i = 1; i <= N; i++) { const y = i * LIFT + .095; if (far) { if (i === 1) matte.push(box(2.4, .04, 1.05, 0x7b5c3a, 0, y, -.02)); continue; } for (let j = 0; j < 5; j++) matte.push(box(2.38, .038, .218, [0xa98457, 0x8f6f48, 0xb8935f, 0x7e6342, 0x9d7a50][Math.floor(hash(i, j) * 5)], 0, y, -.44 + j * .225)); matte.push(box(2.4, .2, .035, i % 2 ? 0xa07c50 : 0x8a6b45, 0, y + .11, F + .05)); }
  if (!far) { t([-1.19, .2, F - .05], [1.19, 2.2, F - .05]); for (const y of [2.2, 4.4, 6.6, 8.8]) for (const x of [-1.19, 1.19]) metal.push(box(.09, .07, .09, 0x6d7273, x, y, F)); }
  // sheeting: laced to the tubes, blown in between them, grey where a tube or a deck lies behind it
  const nx = far ? 2 : 12, ny = far ? 5 : 44, y0 = 2.35, y1 = 11.55, rows = []; for (let j = 0; j <= ny; j++) { const v = j / ny, y = y0 + v * (y1 - y0), row = []; for (let i = 0; i <= nx; i++) { const u = i / nx, x = (u - .5) * W, tied = Math.abs(Math.sin(u * Math.PI)) * (.35 + .65 * Math.abs(Math.sin((y / 2.2) * Math.PI))), w = far ? 0 : tied * (.075 * Math.sin(u * 5 + y * 1.7) + .05 * Math.sin(y * 4.3 + u * 9)) + (hash(i, j) - .5) * .014 * tied; row.push([-x, y, F - .155 - w]); } rows.push(row); }
  const sheet = k.skin(rows, 0xc9cdca), P = sheet.attributes.position, c = sheet.attributes.color, col = new k.THREE.Color(), dk = new k.THREE.Color(0x7d8585), dirt = new k.THREE.Color(0x8f8c80); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); col.set(0xc9cdca).multiplyScalar(.93 + .1 * hash(Math.floor((x + 2) * 5), Math.floor(y * 3))); if (Math.abs(Math.abs(x) - 1.2) < .06) col.lerp(dk, .4); const f = ((y - .09) % 2.2 + 2.2) % 2.2; if (f < .22) col.lerp(dk, .55); if (y < 3.4) col.lerp(dirt, .5 * (3.4 - y)); col.toArray(c.array, i * 3); } 
  const back = k.skin(rows.map(r => r.map(([x, y, z]) => [x, y, z + .012])).reverse(), 0x9aa09e);
  return { parts: { metal, matte, cloth: [sheet, ...(far ? [] : [back])] } };
}
