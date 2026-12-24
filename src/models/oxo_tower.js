// The brick wharf on Barge House Street and its art deco tower: circle, cross, circle on all four sides, red after dark.
// Walls are built in "wall frames": x runs to the viewer's right along the wall, y up, z out towards the viewer.
export const meta = {
  id: 'oxo_tower', name: 'OXO Tower',
  about: 'Refused permission for lit adverts, the owners gave the tower windows that just happen to be a circle, a cross and a circle.',
  kind: 'landmark', at: [51.5083, -0.1085], replaces: [27879, 27880, 27881, 27976, 34688, 34689],
  demo: {},
  solid: [[49.5, -20.45], [44.5, -20.4], [39.0, -20.35], [33.5, -20.3], [27.84, -20.23], [22.77, -19.67], [17.5, -19.08], [8.96, -18.14], [3.27, -17.51], [-2.42, -16.87], [-8.1, -16.24], [-13.79, -15.61], [-19.48, -14.98], [-24.66, -14.41]].map(([x, z]) => [[x - .45, z - .45], [x + .45, z - .45], [x + .45, z + .45], [x - .45, z + .45]]), // the arcade is open to ride through, its columns are not
};
const BRICK = 0x87675a, BRICK2 = 0x8f7060, DARK = 0x6b5047, CREAM = 0xd3cab5, CREAM2 = 0xc4baa4, FRAME = 0xd9d8cf, STEEL = 0x3a4247, RED = 0x9c0008;
const F0 = 4.3, FH = 3.65, TOP = F0 + 6 * FH, PAR = 27.3; // arcade height, storey height, cornice, parapet
// corners of the upper floors, anticlockwise on the map, so that every wall faces out
const C = [50, -20.8], B = [28, -20.6], A = [-25.2, -14.7], W1 = [-24.4, -6.7], W2 = [-28.3, -6.3], SW = [-26.9, 6.5], S1 = [29.2, .2], SE = [52.9, .5], E1 = [52.9, -12.9], E2 = [50, -12.9];
const IC = [50, -18], IB = [28, -18], IA = [-24.9, -11.9]; // the ground floor stands back behind a riverside arcade

export function build(k, detail) {
  const far = !!detail, near = !far, { THREE, box, cyl, rod, ball, plate, prism, spire, torus, hash } = k;
  const S = {}, G = {}, col = new Map(), v = new THREE.Vector3(); let mx = new THREE.Matrix4(), seed = 1;
  const rnd = () => hash(seed++, 29), lin = h => { let c = col.get(h); if (!c) col.set(h, c = new THREE.Color(h)); return c; };
  /** Four corners, anticlockwise from outside. f: brightness, or one per corner. */
  function quad(slot, a, b, c, d, hex, f = 1) {
    const o = S[slot] ||= { p: [], c: [] }, q = lin(hex), P = [a, b, c, d].map(p => v.set(p[0], p[1], p[2]).applyMatrix4(mx).toArray());
    for (const i of [0, 1, 2, 0, 2, 3]) { const m = Array.isArray(f) ? f[i] : f; o.p.push(...P[i]); o.c.push(q.r * m, q.g * m, q.b * m); }
  }
  const add = (slot, g) => { for (const q of [g].flat(4)) { if (!q) continue; const n = q.index ? q.toNonIndexed() : q; n.applyMatrix4(mx); (G[slot] ||= []).push(n); } };
  const within = (m, f) => { const old = mx; mx = old.clone().multiply(m); f(); mx = old; };
  const at = (x, y, z, ry, f) => within(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z), f);
  const wall = (a, b, f) => { const dx = b[0] - a[0], dz = b[1] - a[1]; at(a[0], 0, a[1], Math.atan2(-dz, dx), () => f(Math.hypot(dx, dz))); };
  const face = (slot, x0, x1, y0, y1, z, hex, f0 = 1, f1 = f0) => quad(slot, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], hex, [f0, f0, f1, f1]);
  /** A bar standing on the wall from z0 out to z1: only the sides that can be seen. t: also top and bottom */
  function bar(slot, x0, x1, y0, y1, z0, z1, hex, t = true, s = true, f = 1) {
    face(slot, x0, x1, y0, y1, z1, hex, f);
    if (s) { quad(slot, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], hex, f); quad(slot, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], hex, f); }
    if (t) { quad(slot, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], hex, f); quad(slot, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], hex, f * .7); }
  }
  // --- steel window set back in the wall. nx, ny: panes; each light its own shade of grey sky
  function win(x, y, w, h, z, nx, ny, o = {}) {
    const g = z - (o.deep ?? .32), fr = o.frame ?? FRAME, sl = o.reveal ?? 'brick', rc = o.hex ?? DARK, x1 = x + w, y1 = y + h;
    if (far) { face('window', x, x1, y, y1, z - .02, 0x5a666c); if (nx > 3) { face('paint', x + w / 2 - .09, x + w / 2 + .09, y, y1, z, fr); face('plain', x - .2, x1 + .2, y1, y1 + .3, z + .03, CREAM2); } return; }
    quad(sl, [x, y, z], [x, y, g], [x, y1, g], [x, y1, z], rc, .8); quad(sl, [x1, y, g], [x1, y, z], [x1, y1, z], [x1, y1, g], rc, .8); quad(sl, [x, y1, z], [x, y1, g], [x1, y1, g], [x1, y1, z], rc, .5);
    const n = Math.max(1, Math.round(w / 1.4)); for (let i = 0; i < n; i++) { const t = rnd(), a = x + i * w / n; face('window', a, a + w / n, y, y1, g, t > .72 ? 0x5a6a72 : t > .35 ? 0x3f4d55 : 0x2f3a41, .85, 1.1); if (o.blind !== false && rnd() > .74) face('matte', a + .05, a + w / n - .05, y1 - h * (.25 + rnd() * .4), y1, g + .012, 0xc9c0ab, .8, .6); }
    const st = nx > 5 ? 2 : 0; for (let i = 1; i < nx; i++) { const q = x + i * w / nx, b = st && i % st === 0 ? .045 : .02; bar('paint', q - b, q + b, y, y1, g, g + (b > .03 ? .09 : .045), fr, false, b > .03); }
    for (let j = 1; j < ny; j++) { const q = y + j * h / ny, b = j === ny - 1 ? .045 : .02; bar('paint', x, x1, q - b, q + b, g, g + (b > .03 ? .1 : .05), fr, b > .03, false); }
    for (const q of [x, x1 - .08]) bar('paint', q, q + .08, y, y1, g, g + .11, fr, false); for (const q of [y, y1 - .08]) bar('paint', x, x1, q, q + .08, g, g + .11, fr, true, false);
    if (o.sill !== false) bar('plain', x - .15, x1 + .15, y - .16, y + .01, z - .3, z + .13, CREAM2);
  }
  /** Wall from x0 to x1, y0 to y1 with one hole. */
  function holed(slot, x0, x1, y0, y1, z, hx, hy, hw, hh, hex, f0 = 1, f1 = 1) {
    const X = hx + hw, Y = hy + hh; face(slot, x0, hx, y0, y1, z, hex, f0, f1); face(slot, X, x1, y0, y1, z, hex, f0, f1); face(slot, hx, X, y0, hy, z, hex, f0); face(slot, hx, X, Y, y1, z, hex, f1);
  }
  // --- one structural bay of the upper floors. x0..x1 between pilaster centres
  function bay(x0, x1, o = {}) {
    const m = (x0 + x1) / 2, w = x1 - x0 - 1.7, n = w > 3 ? 8 : w > 2 ? 4 : 3, br = hash(Math.round(x0 * 7), 3) > .5 ? BRICK : BRICK2;
    for (let i = 0; i < 6; i++) {
      const y = F0 + i * FH, last = i === 5, slot = last ? 'plain' : 'brick', c = last ? CREAM : br, sill = i === 0 ? .55 : .85, h = i === 0 ? 2.65 : last ? 2.05 : 2.3;
      holed(slot, x0, x1, y, y + FH, 0, m - w / 2, y + sill, w, h, c, 1, i === 4 || last ? .8 : .95);
      win(m - w / 2, y + sill, w, h, 0, n, i === 0 ? 5 : 4, last ? { reveal: 'plain', hex: CREAM2 } : {});
      if (near && !last) bar('plain', m - w / 2 - .22, m + w / 2 + .22, y + sill + h, y + sill + h + .3, 0, .06, i === 0 ? CREAM : CREAM2); // concrete lintel
      if (near && i > 0 && !last) { bar('brick', m - w / 2, m + w / 2, y + .02, y + .5, 0, .07, DARK); } // darker spandrel panel
    }
    if (near && last5(o)) for (const s of [-1, 1]) bar('plain', m + s * w / 6 - .12, m + s * w / 6 + .12, TOP - FH + .85, TOP - .75, -.3, .05, CREAM2, false);
  }
  const last5 = o => o.mull !== false;
  const pilaster = (x, hw, y0, y1, d = .3, hex = BRICK2) => { if (y0 < 1 && near) { bar('brick', x - hw, x + hw, 1.3, y1, 0, d, hex, false); face('brick', x - hw, x + hw, .5, 1.3, d, hex, .72, 1); for (const s of [-1, 1]) { const q = x + s * hw, z0 = s < 0 ? 0 : d, z1 = d - z0; quad('brick', [q, .5, z0], [q, .5, z1], [q, 1.3, z1], [q, 1.3, z0], hex, [.72, .72, 1, 1]); } bar('stone', x - hw - .05, x + hw + .05, 0, .55, 0, d + .06, 0x8d877a, true, true, .85); } else bar('brick', x - hw, x + hw, y0, y1, 0, d, hex, false); if (near) { bar('plain', x - hw - .06, x + hw + .06, y1 - .55, y1 - .02, 0, d + .1, CREAM); bar('plain', x - hw * .45, x + hw * .45, y1 - 1.55, y1 - .55, 0, d + .06, CREAM2); } };
  /** Everything that runs along the wall: string courses, cornice, parapet with its coping. */
  function courses(L, h = PAR) {
    bar('plain', -.1, L + .1, F0 - .12, F0 + .3, 0, .42, CREAM); bar('plain', 0, L, F0 + FH - .1, F0 + FH + .16, 0, .38, CREAM2);
    bar('plain', 0, L, TOP - FH - .22, TOP - FH + .08, 0, .46, CREAM, true, true); bar('plain', -.3, L + .3, TOP - .05, TOP + .22, 0, .62, CREAM); bar('plain', -.2, L + .2, TOP + .22, TOP + .42, 0, .45, CREAM2);
    face('brick', 0, L, TOP + .42, h, .1, BRICK2, .9, 1); bar('plain', -.15, L + .15, h, h + .16, -.4, .22, CREAM); quad('brick', [L, TOP, -.35], [0, TOP, -.35], [0, h, -.35], [L, h, -.35], DARK, .8);
  }
  /** Splits a wall into bays from a list of widths, or n equal ones. */
  function elevation(L, list, o = {}) { let x = 0; const xs = [0]; for (const w of list) { bay(x, x + w, o); x += w; xs.push(x); } xs.forEach((q, i) => { const end = i === 0 || i === xs.length - 1; pilaster(i === 0 ? q + .55 : end ? q - .55 : q, .55, o.y0 ?? F0, TOP - FH - .2); }); courses(L); return xs; }
  const even = (L, n) => Array(n).fill(L / n);
  // --- shopfront between two piers at ground level
  function shop(x0, x1, z = 0, o = {}) {
    const a = x0 + .5, b = x1 - .5, H = 3.35, w = b - a; bar('brick', x0, a, 0, F0, z - .3, z, BRICK, false, true, .85); bar('brick', b, x1, 0, F0, z - .3, z, BRICK, false, true, .85); face('plain', a, b, H, F0, z - .06, CREAM2, .85, .6);
    if (near) for (const q of [x0, b]) bar('stone', q - (q === x0 ? 0 : .03), q + .53, 0, .55, z, z + .05, 0x8d877a, true, true, .8);
    if (far) { face('window', a, b, 0, H, z - .1, 0x333d42); return; }
    const door = o.door ?? hash(Math.round(x0 * 3), 8) > .55, n = Math.max(2, Math.round(w / 1.25)), s = w / n, g = z - .28; bar('stone', a, b, 0, .38, g - .1, z - .06, 0x6b6660); face('plain', a, b, H - .12, H, g, 0x8d877a, .6);
    for (let i = 0; i < n; i++) { const p = a + i * s, d = door && i === (n >> 1); face('window', p, p + s, d ? .02 : .38, H, g + (d ? .16 : 0), [0x41515a, 0x35434b, 0x4d5d64][i % 3], .8, 1.1); if (d) { bar('paint', p + .05, p + .13, 0, 2.4, g, g + .24, STEEL); bar('paint', p + s - .13, p + s - .05, 0, 2.4, g, g + .24, STEEL); bar('paint', p, p + s, 2.35, 2.47, g, g + .26, STEEL); bar('metal', p + s - .3, p + s - .26, .85, 1.55, g + .16, g + .28, 0xb8bcbc); } }
    for (let i = 0; i <= n; i++) bar('paint', a + i * s - .04, a + i * s + .04, .3, H, g, g + .12, STEEL, false); bar('paint', a, b, 2.5, 2.58, g, g + .13, STEEL, true, false); bar('paint', a, b, H - .1, H + .16, g, z - .02, STEEL, true, false);
    if (o.awning) { const y = 3.2, hx = o.awning; quad('cloth', [a, y - .75, z + 1.25], [b, y - .75, z + 1.25], [b, y, z + .02], [a, y, z + .02], hx); quad('cloth', [b, y - .77, z + 1.25], [a, y - .77, z + 1.25], [a, y - .02, z + .02], [b, y - .02, z + .02], hx, .55); bar('cloth', a, b, y - .97, y - .75, z + 1.23, z + 1.26, hx, false); }
  }
  // ================= river front
  let cx = 0; // where the tower stands along the front
  wall(C, B, L => elevation(L, even(L, 4)));
  wall(B, A, L => {
    cx = 14.9; const c0 = cx - 4.3, c1 = cx + 4.3, a = even(c0, 2), b = even(L - c1, 6); let x = 0;
    for (const w of a) { bay(x, x + w); x += w; } x = c1; for (const w of b) { bay(x, x + w); x += w; }
    for (const q of [.55, c0 / 2]) pilaster(q, .55, F0, TOP - FH - .2); for (let i = 1; i < 6; i++) pilaster(c1 + i * b[0], .55, F0, TOP - FH - .2); pilaster(L - .55, .55, F0, TOP - FH - .2);
    courses(L);
    // the bay under the tower: tall stone piers running up past the parapet, long windows between
    const P = 1.05, z = .55, pw = .62, iw = (c1 - c0 - pw * 2 - .9 * 2) / 3; bar('brick', c0 - .9, c1 + .9, F0 + .3, PAR + 1.2, 0, .3, BRICK2, true); bar('plain', c0 - 1, c1 + 1, PAR + 1.2, PAR + 1.4, -.3, .42, CREAM);
    for (const s of [0, 1, 2, 3]) { const q = c0 + .45 + s * (iw + pw + .0) + (s ? .0 : 0), e = s === 0 || s === 3 ? P : P * .8; bar('stone', q - .33, q + .33, F0 + .3, PAR + (s === 1 || s === 2 ? 3 : 2.1), .3, z + e * .25, CREAM); if (near) bar('stone', q - .16, q + .16, F0 + .9, PAR + (s === 1 || s === 2 ? 3.35 : 2.45), .3, z + e * .25 + .12, CREAM2); }
    for (let s = 0; s < 3; s++) { const x0 = c0 + .45 + s * (iw + pw) + .33, x1 = c0 + .45 + (s + 1) * (iw + pw) - .33; for (let i = 0; i < 6; i++) { const y = F0 + i * FH; win(x0 + .02, y + .85, x1 - x0 - .04, 2.55, .62, 3, 5, { deep: .3, reveal: 'plain', hex: CREAM2, sill: false }); bar('plain', x0, x1, y + (i ? -.25 : .3), y + .85, .3, .62, CREAM2); if (near) for (let q = 0; q < 3; q++) bar('plain', x0 + .15, x1 - .15, y + .02 + q * .24, y + .12 + q * .24, .62, .68, CREAM); } bar('plain', x0, x1, TOP - .25, PAR + 1.7 + (s === 1 ? 1 : 0), -.2, .62, CREAM); }
    // gallery one floor up, for looking at the river
    if (near) { bar('metal', 1, c0 - 1.1, F0 + FH - .02, F0 + FH + .14, .3, 1.5, 0x82898c); }
  });
  // steel balconies in front of alternate bays
  const balcony = (x0, x1, y) => { const d = 1.35; bar('metal', x0, x1, y - .14, y, 0, d, 0x7d8487); if (far) return; bar('metal', x0, x1, y + 1.02, y + 1.08, d - .06, d, 0xaab0b2); for (const q of [x0, x1 - .05]) { bar('metal', q, q + .05, y + 1.02, y + 1.08, 0, d, 0xaab0b2); bar('metal', q, q + .05, y, y + 1.05, d - .05, d, 0xaab0b2); }
    const n = Math.round((x1 - x0) / .26); for (let i = 1; i < n; i++) { const q = x0 + i * (x1 - x0) / n; bar('metal', q - .011, q + .011, y, y + 1.03, d - .04, d - .015, 0x9aa1a3, false); } for (const q of [x0 + .3, x1 - .3]) add('metal', rod([q, y - .1, d - .15], [q, y - 1.1, .02], .035, 0x7d8487, .035, 5)); };
  wall(B, A, L => { const c1 = cx + 4.3, w = (L - c1) / 6; for (const i of [1, 3, 5]) for (const f of [2, 4]) balcony(c1 + (i - 1) * w + .75, c1 + i * w - .75, F0 + f * FH + .5); });
  wall(C, B, L => { for (const f of [2, 4]) for (const i of [0, 2]) balcony(L / 4 * i + .85, L / 4 * (i + 1) - .75, F0 + f * FH + .5); });
  // riverside arcade: columns under the outer wall, shops behind, lamps in the ceiling
  const soffit = [C, B, A, IA, IB, IC]; add('plain', prism(soffit, F0 - .3, F0 - .05, 0xb9b1a0));
  for (const [a, b, list] of [[C, B, even(22, 4)], [B, A, null]]) wall(a, b, L => { const c0 = cx - 4.3, c1 = cx + 4.3, xs = list ? [.5, 5.5, 11, 16.5] : [.2, c0 / 2, c0, c1, ...[1, 2, 3, 4, 5].map(i => c1 + i * (L - c1) / 6), L - .5]; for (const q of xs) { add('stone', box(.8, F0 - .3, .8, CREAM, q, (F0 - .3) / 2, -.35)); if (near) { add('stone', [box(.98, .5, .98, 0xa39b8a, q, .25, -.35), box(1, .28, 1, CREAM2, q, F0 - .72, -.35), box(1.15, .16, 1.15, CREAM, q, F0 - .5, -.35)]); } } if (near) xs.slice(1).forEach((q, i) => { const m = (q + xs[i]) / 2; add('glow', cyl(.16, .16, .05, 0xffd9a0, 12, m, F0 - .32, -1.4)); add('metal', torus(.17, .025, 0x50565a, m, F0 - .32, -1.4, Math.PI / 2)); }); });
  wall(IC, IB, L => { for (let i = 0; i < 4; i++) shop(i * L / 4, (i + 1) * L / 4); }); wall(IB, IA, L => { for (let i = 0; i < 10; i++) shop(i * L / 10, (i + 1) * L / 10); });
  // ================= ends
  const end = (a, b, n, o) => wall(a, b, L => { elevation(L, even(L, n), { y0: 0 }); if (o) for (let i = 0; i < n; i++) shop(i * L / n, (i + 1) * L / n, 0, { door: false }); });
  end(A, W1, 2); end(W2, SW, 3, 1); end(SE, E1, 3, 1); end(E2, C, 2); wall(IA, W1, L => shop(0, L)); wall(E2, IC, L => shop(0, L));
  for (const [a, b] of [[W1, W2], [E1, E2]]) wall(a, b, L => { face('brick', 0, L, 0, TOP, 0, BRICK, .85, .95); courses(L); });
  // ================= Barge House Street side
  const cloth = [0x7d2b26, 0x2f4a43, 0x37455c, 0x8a7340];
  wall(SW, S1, L => {
    const n = 10, w = L / n; elevation(L, even(L, n), { y0: 0 });
    for (let i = 0; i < n; i++) if (i !== 6) shop(i * w, (i + 1) * w, 0, { awning: [1, 3, 8].includes(i) ? cloth[i % 4] : 0 });
    // main entrance: cream portal, glazed doors, canopy and a lit sign
    const x0 = 6 * w, x1 = 7 * w, m = (x0 + x1) / 2; bar('stone', x0 + .3, x0 + 1.05, 0, F0 + .9, 0, .75, CREAM); bar('stone', x1 - 1.05, x1 - .3, 0, F0 + .9, 0, .75, CREAM); bar('stone', x0 + .3, x1 - .3, 3.5, F0 + .9, 0, .6, CREAM2); bar('stone', x0 + .15, x1 - .15, F0 + .9, F0 + 1.15, 0, .95, CREAM);
    face('window', x0 + 1, x1 - 1, 0, 3.5, .06, 0x3a4a52); if (near) { const a = x0 + 1.05, e = x1 - 1.05, s = (e - a) / 4; for (let i = 0; i <= 4; i++) bar('paint', a + i * s - .04, a + i * s + .04, 0, 3.5, .06, .2, STEEL, false); bar('paint', a, e, 2.4, 2.52, .06, .22, STEEL, true, false); bar('paint', a, e, 0, .22, .06, .18, STEEL, true, false); for (const q of [m - .12, m + .08]) bar('metal', q, q + .04, .8, 1.6, .2, .27, 0xc8cccc); for (const q of [x0 + .67, x1 - .67]) { add('metal', box(.2, .6, .1, STEEL, q, 2.6, .8)); add('glow', box(.13, .46, .12, 0xffd39a, q, 2.6, .83)); } }
  });
  wall(S1, SE, L => { elevation(L, even(L, 4), { y0: 0 }); for (let i = 0; i < 4; i++) shop(i * L / 4, (i + 1) * L / 4, 0, { awning: i === 1 ? cloth[2] : 0 }); });
  if (near) for (const [a, b, xs] of [[SW, S1, [11.8, 28.8, 45.6]], [S1, SE, [6.5, 18.4]]]) wall(a, b, () => { for (const q of xs) { const y0 = a === SW || a === S1 ? .1 : F0; add('metal', [cyl(.06, .06, TOP - y0 - .2, 0x5a504a, 8, q, (TOP + y0) / 2, .4), box(.34, .3, .24, 0x5a504a, q, TOP - .35, .5)]); } });
  // street lamps on brackets along the back
  if (near) for (const [a, b, xs] of [[SW, S1, [5.64, 16.9, 28.2, 45.1]], [S1, SE, [5.92, 17.8]]]) wall(a, b, () => { for (const q of xs) { add('metal', [rod([q, 3.9, .3], [q, 4.05, .95], .03, STEEL, .03, 6), cyl(.05, .24, .2, STEEL, 12, q, 3.94, 1)]); add('glow', ball(.1, 0xffcf94, q, 3.83, 1)); } });

  // ================= roof: terrace, glass restaurant, and the wing that hangs over it
  add('plain', prism([C, B, A, W1, W2, SW, S1, SE, E1, E2].map(p => p), TOP + .1, TOP + .5, 0x8f8b82));
  const RN = [[-26.4, -5.7], [-8, -8.1], [9, -10.4], [27.4, -12.8], [40, -12.5], [51.6, -12.2]], RS = [[-25.6, 5], [-8, 3.1], [9, 1.2], [28.9, -1], [40, -.9], [51.6, -.7]], Y = TOP + .5, H = 31.4;
  const glaze = (a, b) => wall(a, b, L => { face('window', 0, L, Y, H, 0, 0x4b5d66, .9, 1.15); const n = Math.max(1, Math.round(L / (far ? 6 : 1.8))); for (let i = 0; i <= n; i++) bar('paint', i * L / n - .035, i * L / n + .035, Y, H, 0, .1, 0xdfe2e0, false, near); if (near) { bar('paint', 0, L, Y, Y + .2, 0, .1, 0xc9cdcb, true, false); bar('paint', 0, L, Y + 2.5, Y + 2.58, 0, .1, 0xdfe2e0, true, false); } });
  for (let i = 5; i > 0; i--) glaze(RN[i], RN[i - 1]); glaze(RN[0], RS[0]); for (let i = 0; i < 5; i++) glaze(RS[i], RS[i + 1]); glaze(RS[5], RN[5]);
  { // wing section: [part of the way from the back edge to the glass front (1 = glass), underside, top]
    const sec = [[-.13, 31.75, 31.9], [0, 31.4, 32.15], [.35, 31.4, 32.75], [.75, 31.45, 32.95], [1, 31.55, 32.9], [1.22, 31.95, 32.85], [1.42, 32.5, 32.72]], P = (i, t) => { const a = RS[i], b = RN[i], e = i === 0 ? -1.6 : i === 5 ? 1.2 : 0; return [a[0] + (b[0] - a[0]) * t + e, a[1] + (b[1] - a[1]) * t]; };
    for (let i = 0; i < 5; i++) for (let j = 0; j < sec.length - 1; j++) { const [t0, u0, v0] = sec[j], [t1, u1, v1] = sec[j + 1], a = P(i, t0), b = P(i + 1, t0), c = P(i + 1, t1), d = P(i, t1); quad('roof', [a[0], v0, a[1]], [b[0], v0, b[1]], [c[0], v1, c[1]], [d[0], v1, d[1]], 0xb4bcbf); quad('paint', [d[0], u1, d[1]], [c[0], u1, c[1]], [b[0], u0, b[1]], [a[0], u0, a[1]], 0xdadfdf, .92); }
    for (const [t, u, w, f] of [[-.13, 31.75, 31.9, 1], [1.42, 32.5, 32.72, 0]]) for (let i = 0; i < 5; i++) { const a = P(i, t), b = P(i + 1, t); if (f) quad('paint', [a[0], u, a[1]], [b[0], u, b[1]], [b[0], w, b[1]], [a[0], w, a[1]], 0xe4e7e6); else quad('paint', [b[0], u, b[1]], [a[0], u, a[1]], [a[0], w, a[1]], [b[0], w, b[1]], 0xe4e7e6); }
    for (const i of [0, 5]) for (let j = 0; j < sec.length - 1; j++) { const [t0, u0, v0] = sec[j], [t1, u1, v1] = sec[j + 1], a = P(i, t0), d = P(i, t1); if (i) quad('paint', [a[0], u0, a[1]], [d[0], u1, d[1]], [d[0], v1, d[1]], [a[0], v0, a[1]], 0xdadfdf); else quad('paint', [d[0], u1, d[1]], [a[0], u0, a[1]], [a[0], v0, a[1]], [d[0], v1, d[1]], 0xdadfdf); }
    // raking steel props and the blue lights tucked under the wing
    if (near) for (let i = 0; i < 5; i++) for (let s = 0; s < 3; s++) { const f = (s + .5) / 3, l = (p, q) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], a = l(P(i, 1.02), P(i + 1, 1.02)), b = l(P(i, 1.3), P(i + 1, 1.3)), r = l(P(i, 1.12), P(i + 1, 1.12)); add('metal', rod([a[0], 28.6, a[1]], [b[0], 32.2, b[1]], .05, 0xc4c9ca, .05, 6)); add('glow', box(3, .05, .09, 0x4f7fd0, r[0], 31.72, r[1], 0, i < 3 ? .135 : 0)); }
  }
  // terrace rail, tables and parasols
  if (near) {
    for (const [a, b] of [[C, B], [B, A]]) wall(a, b, L => { bar('metal', 0, L, PAR + .75, PAR + .8, -.2, -.14, 0xb4babb); const n = Math.round(L / 1.9); for (let i = 0; i <= n; i++) { const x = i * L / n; if (a === B && Math.abs(x - cx) < 5.4) continue; bar('metal', x - .02, x + .02, PAR + .1, PAR + .78, -.2, -.16, 0xb4babb, false); } });
    wall(B, A, L => { for (const q of [3, 7, 24, 28.5, 33, 37.5, 42, 46.5]) { add('cloth', cyl(.06, 1.35, .5, 0xe6dfcd, 8, q, Y + 2.35, -2.3)); add('metal', cyl(.03, .03, 2.4, 0x8a9094, 6, q, Y + 1.2, -2.3)); add('matte', [cyl(.42, .42, .04, 0xb9a585, 12, q, Y + .74, -2.3), box(.4, .8, .4, 0x4a5157, q - .8, Y + .4, -2.3), box(.4, .8, .4, 0x4a5157, q + .8, Y + .4, -2.3)]); } });
    for (const [x, z, w] of [[-18, 0, 5], [34, -6, 6], [44, -6, 4]]) add('metal', [box(w, 1.1, 2.6, 0x8d9497, x, 33.3, z), box(w * .8, .1, 2, 0x5c6366, x, 33.88, z)]);
  }

  // ================= the tower
  const circle = (r, y, n = far ? 20 : 40, x = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  const cross = (w, R, y) => [[w, w], [w, R], [-w, R], [-w, w], [-R, w], [-R, -w], [-w, -w], [-w, -R], [w, -R], [w, -w], [R, -w], [R, w]].map(([a, b]) => [(a - b) * Math.SQRT1_2, y + (a + b) * Math.SQRT1_2]);
  at(13.15, 0, -8, .128, () => {
    const Y0 = 31.5, LO = 37.9, HI = 51.2, R = 1.72, r = .93, ys = [40.25, 44.55, 48.85], cw = .4, cr = 2.0;
    add('brick', [box(6.5, LO - Y0, 6.5, BRICK2, 0, (LO + Y0) / 2, 0)]); add('plain', box(5.9, HI - LO, 5.9, 0x6b645a, 0, (LO + HI) / 2, 0));
    for (const s of [-1, 1]) for (const t of [-1, 1]) { // corner piers, notched like folded paper
      const q = s * 2.95, p = t * 2.95; add('brick', box(1.3, 51.6 - Y0, 1.3, BRICK, q, (51.6 + Y0) / 2, p)); if (near) add('brick', box(.7, 51.6 - Y0, 1.5, BRICK2, q, (51.6 + Y0) / 2, p), 0), add('brick', box(1.5, 51.6 - Y0, .7, BRICK2, q, (51.6 + Y0) / 2, p)); add('plain', [box(1.62, .5, 1.62, CREAM, q, 51.85, p), box(1.2, 1.3, 1.2, CREAM, q, 52.75, p), box(.75, .7, .75, CREAM2, q, 53.75, p)]);
    }
    add('plain', [box(7.5, .35, 7.5, CREAM, 0, 33.9, 0), box(7.7, .4, 7.7, CREAM, 0, LO - .3, 0), box(6.9, .5, 6.9, CREAM2, 0, LO - .75, 0), box(6.7, .9, 6.7, CREAM, 0, HI + .35, 0), box(7, .22, 7, CREAM2, 0, HI + .85, 0)]);
    for (let i = 0; i < 4; i++) within(new THREE.Matrix4().makeRotationY(i * Math.PI / 2), () => {
      // cream screen pierced by circle, cross, circle; the glass glows behind
      const put = (g, z) => { g.translate(0, 0, z); return g; }, a = 2.32;
      add('plain', put(plate([[-a, LO - .1], [a, LO - .1], [a, HI], [-a, HI]], .5, CREAM, [circle(R, ys[0]), cross(cw, cr, ys[1]), circle(R, ys[2])]), 3.22));
      for (const y of [ys[0], ys[2]]) { add('plain', put(plate(circle(r, y), .5, CREAM), 3.22)); add('glow', put(plate(circle(R + .05, y), .04, RED), 2.99)); }
      add('glow', put(plate(cross(cw + .05, cr + .05, ys[1]), .04, RED), 2.99));
      if (near) {
        for (const y of [ys[0], ys[2]]) { add('plain', put(plate(circle(R + .17, y), .14, 0xe2dac8, [circle(R, y)]), 3.52)); add('plain', put(plate(circle(r, y), .14, 0xe2dac8, [circle(r - .15, y, 28)]), 3.52)); for (let j = 0; j < 12; j++) { const t = j / 12 * Math.PI * 2; add('paint', rod([Math.cos(t) * r, y + Math.sin(t) * r, 3.06], [Math.cos(t) * R, y + Math.sin(t) * R, 3.06], .028, 0x2a2523, .028, 4)); } add('paint', torus((R + r) / 2, .025, 0x2a2523, 0, y, 3.06)); }
        add('plain', put(plate(cross(cw + .15, cr + .15, ys[1]), .14, 0xe2dac8, [cross(cw, cr, ys[1])]), 3.52));
        for (const s of [-1, 1]) { add('paint', rod([-1.41, ys[1] - s * 1.41, 3.06], [1.41, ys[1] + s * 1.41, 3.06], .028, 0x2a2523, .028, 4)); for (const d of [-1.5, -1, -.5, .5, 1, 1.5]) { const c = d * Math.SQRT1_2, w = cw * Math.SQRT1_2; add('paint', rod([c - s * w, ys[1] + s * c + w, 3.06], [c + s * w, ys[1] + s * c - w, 3.06], .024, 0x2a2523, .024, 4)); } }
        for (const y of [42.4, 46.7]) add('plain', box(4.64, .16, .12, CREAM2, 0, y, 3.5));
        // three slit windows low on the shaft and stone ribs between
        for (const x of [-1.15, 0, 1.15]) { add('window', box(.5, 2.1, .1, 0x35424a, x, 35.6, 3.24)); add('plain', [box(.66, .14, .3, CREAM, x, 34.48, 3.32), box(.66, .2, .24, CREAM, x, 36.72, 3.3)]); }
      }
      // stage two: fluted parapet
      if (near) for (let j = -3; j <= 3; j++) add('plain', box(.34, 2.2 - Math.abs(j) * .22, .3, j % 2 ? CREAM : CREAM2, j * .66, 53.4 - Math.abs(j) * .11, 2.6));
      // stage three: louvred lantern
      add('matte', box(1.5, 2.1, .06, 0x2d3032, 0, 56.6, 1.33)); if (near) for (let j = 0; j < 8; j++) add('plain', box(1.5, .06, .16, CREAM2, 0, 55.7 + j * .26, 1.4, .5)); add('plain', box(.4, 3.4, .4, CREAM, 1.32, 56.5, 1.32));
    });
    add('plain', [box(5.2, 2.7, 5.2, CREAM2, 0, 53.2, 0), box(4.5, .5, 4.5, CREAM, 0, 54.75, 0), box(3.5, .4, 3.5, CREAM2, 0, 55.1, 0), box(2.6, 3.2, 2.6, CREAM, 0, 56.6, 0), box(3.4, .3, 3.4, CREAM, 0, 58.3, 0), box(2.6, .45, 2.6, CREAM2, 0, 58.65, 0), box(1.8, .45, 1.8, CREAM, 0, 59.05, 0)]);
    add('roof', spire(.75, 59.27, 60.4, 0x8a9094)); add('metal', cyl(.04, .07, 4, 0xb9bebf, 8, 0, 62.3, 0)); add('glow', ball(.12, 0xe02a1c, 0, 64.35, 0));
  });

  // ================= together
  const parts = {}; for (const [n, o] of Object.entries(S)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(o.p.length / 3 * 2), 2)); g.computeVertexNormals(); parts[n] = [g]; } for (const [n, l] of Object.entries(G)) (parts[n] ||= []).push(...l);
  const extra = [], sign = (a, b, x, y, z, w, h, text, o) => { const dx = b[0] - a[0], dz = b[1] - a[1], g = k.card(w, h, x, y, z); g.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.atan2(-dz, dx)).setPosition(a[0], 0, a[1])); extra.push(k.decal(g, 1024, Math.round(1024 * h / w), (c, W, Hh) => { c.fillStyle = o.bg; c.fillRect(0, 0, W, Hh); c.fillStyle = o.fg; c.font = `600 ${Hh * .62}px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = `${Hh * .12}px`; c.fillText(text, W / 2, Hh * .54, W * .92); }, { key: o.key, glow: .7 })); };
  if (near) { const L = Math.hypot(S1[0] - SW[0], S1[1] - SW[1]); sign(SW, S1, L * .65, 4.35, .62, 3.5, .8, 'TOWER WHARF', { bg: '#2c3337', fg: '#efe6d0', key: 'oxo-door' }); }
  return { parts, extra };
}
