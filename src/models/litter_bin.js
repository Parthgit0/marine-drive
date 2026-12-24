// Westminster litter bin: black cast iron with a fluted drum, gold bands and a domed hood with a slot front (-z) and back (+z). 1.1 m tall.
// Every ring is one strip of quads with hand-set normals, so mouldings look round and flutes look sharp for very few triangles.
export const meta = {
  id: 'litter_bin', name: 'Westminster litter bin', kind: 'street',
  about: 'Many London stations took their litter bins away in the 1990s, after bombs were hidden in them. This one is still on duty.',
};
const IRON = 0x1b1d1f, DEEP = 0x0b0c0d, GOLD = 0xdcb45a, TAU = Math.PI * 2;
export function build(k, detail) {
  const { THREE } = k, far = !!detail, N = far ? 12 : 24; // the lettering follows the same facets, so keep these two in step
  // quads: a list of [A, B, C, D], counter-clockwise from outside, each corner [angle, radius, height, normal angle, normal out, normal up, colour]
  const quads = Q => {
    const P = [], M = [], C = [], c = new THREE.Color(), n = new THREE.Vector3();
    for (const q of Q) for (const i of [0, 1, 2, 0, 2, 3]) { const [a, r, y, na, no, nu, h] = q[i]; P.push(Math.sin(a) * r, y, Math.cos(a) * r); n.set(Math.sin(na) * no, nu, Math.cos(na) * no).normalize(); M.push(n.x, n.y, n.z); c.set(h); C.push(c.r, c.g, c.b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(M, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return g;
  };
  // one ring from (r0, y0) up to (r1, y1); normals [out, up] at each edge
  const ring = (r0, y0, n0, r1, y1, n1, h0, h1 = h0, n = N) => quads(Array.from({ length: n }, (_, i) => { const a = i / n * TAU, b = (i + 1) / n * TAU; return [[a, r0, y0, a, ...n0, h0], [b, r0, y0, b, ...n0, h0], [b, r1, y1, b, ...n1, h1], [a, r1, y1, a, ...n1, h1]]; }));
  const paint = [], gold = [], matte = [], out = [1, 0];

  // foot
  if (far) paint.push(ring(.262, 0, out, .236, .09, [1, .6], 0x2c2b29, 0x17191b));
  else paint.push(ring(.262, 0, out, .262, .05, [1, .35], 0x35332f, 0x1d1f21), ring(.262, .05, [.5, 1], .212, .094, [.6, 1], 0x232527, 0x0c0d0e));
  // drum: 24 flutes, each a flat fillet and a hollow of two facets shaded as one curve
  const Y0 = .085, Y1 = .612, R = .236;
  if (far) paint.push(ring(R - .004, Y0, out, R - .004, Y1, out, 0x191a1b, 0x141516));
  else { const Q = [], F = 24, w = TAU / F; for (let i = 0; i < F; i++) { const a = (i - .15) * w, b = (i + .15) * w, m = (i + .5) * w, e = (i + .85) * w, v = (x, r, na, hb, ht) => [[x, r, Y0, na, 1, 0, hb], [x, r, Y1, na, 1, 0, ht]];
    const strip = (p, q) => Q.push([p[0], q[0], q[1], p[1]]); const r = R - .017;
    strip(v(a, R, a - .12, 0x37383a, 0x282b2e), v(b, R, b + .12, 0x37383a, 0x282b2e)); strip(v(b, R, b + 1.05, 0x1b1b1b, 0x101213), v(m, r, m, 0x0f0f0f, 0x050606)); strip(v(m, r, m, 0x0f0f0f, 0x050606), v(e, R, e - 1.05, 0x1b1b1b, 0x101213)); }
    paint.push(quads(Q)); }
  // gold band, belt for the lettering, gold band
  gold.push(ring(.251, .604, [1, -.7], .2425, .63, [.7, 1], GOLD)); paint.push(ring(.243, .626, out, .243, .748, out, IRON)); gold.push(ring(.251, .744, [1, -.7], .2395, .77, [.7, 1], GOLD));

  // hood wall with a round-cornered slot front and back, and two solid cheeks
  const W = .24, B = .762, T = .925, S0 = .795, S1 = .905, A = Math.PI / 3, G = Math.PI / 12, Q = [], edge = [], IN = W - .022, H = 0x1e2022;
  const wall = (a, b, p, q, r, s) => Q.push([[a, W, p, a, 1, 0, H], [b, W, q, b, 1, 0, H], [b, W, s, b, 1, 0, H], [a, W, r, a, 1, 0, H]]);
  if (far) { // slots are only black patches laid on a plain wall
    const K = []; for (let i = 0; i < 12; i++) { const a = i * G * 2, b = a + G * 2; wall(a, b, B, B, T, T); }
    const pane = (L, i, p, q, h) => { const a = i * G * 2, b = a + G * 2; L.push([[a, W + .002, p, a, 1, 0, h], [b, W + .002, p, b, 1, 0, h], [b, W + .002, q, b, 1, 0, h], [a, W + .002, q, a, 1, 0, h]]); };
    for (let i = -2; i < 10; i++) if ((i + 6) % 6 !== 2 && (i + 6) % 6 !== 3) pane(K, i, S0, S1, 0x040405);
    matte.push(quads(K));
  } else for (const c of [0, Math.PI]) {
    // half-heights of a round-cornered opening at each angle: corner, straight, corner
    const mid = (S0 + S1) / 2, H2 = (S1 - S0) / 2, cr = .044, side = [[A, H2 - cr], [A - .075, H2 - .013]], E = [...side.map(([x, y]) => [-x, y]), ...[-3, -2, -1, 0, 1, 2, 3].map(i => [i * G, H2]), ...side.reverse()], n = E.length - 1, u = i => E[i][0], h = i => E[i][1];
    for (let i = 0; i < n; i++) { const a = c + u(i), b = c + u(i + 1), p = h(i), q = h(i + 1);
      wall(a, b, B, B, mid - p, mid - q); wall(a, b, mid + p, mid + q, T, T);
      { // the thickness of the iron, square to the edge of the slot
        const t = Math.abs(q - p), dx = (b - a) * W, f = (x, ra, y, up, c1) => [x, ra, y, x + Math.sign(q - p) * Math.PI / 2, t, up * dx, c1], L = 0x222527;
        edge.push([f(a, W, mid - p, 1, L), f(b, W, mid - q, 1, L), f(b, IN, mid - q, 1, DEEP), f(a, IN, mid - p, 1, DEEP)]); if (t > 0) edge.push([f(a, IN, mid + p, -1, DEEP), f(b, IN, mid + q, -1, DEEP), f(b, W, mid + q, -1, L), f(a, W, mid + p, -1, L)]);
      }
    }
    for (const d of [-1, 1]) { const a = c + A * d, y0 = mid - H2 + cr, y1 = mid + H2 - cr, t = a - d * 1.57, I = [[a, IN, y0, t, 1, 0, DEEP], [a, IN, y1, t, 1, 0, DEEP]], O = [[a, W, y0, t, 1, 0, 0x26292b], [a, W, y1, t, 1, 0, 0x26292b]]; edge.push(d < 0 ? [O[0], I[0], I[1], O[1]] : [I[0], O[0], O[1], I[1]]); }
    const e = 4; for (let i = 0; i < e; i++) { const a = c + A + (Math.PI - 2 * A) * i / e, b = c + A + (Math.PI - 2 * A) * (i + 1) / e; wall(a, b, B, B, T, T); }
  }
  paint.push(quads(Q)); if (!far) matte.push(quads(edge));
  // the dark inside: a black partition so you cannot look straight through, and the backs of the cheeks
  if (!far) matte.push(...[0, Math.PI].map(a => k.paint(new THREE.PlaneGeometry(.46, .155), 0x040405, 0, .848, 0, 0, a, 0)));
  if (!far) matte.push(quads([1, -1].flatMap(d => [0, 1, 2].map(i => { const a = d * Math.PI / 2 + .56 - i * .373, b = a - .373; return [[a, IN, .77, a, -1, 0, 0x060607], [b, IN, .77, b, -1, 0, 0x060607], [b, IN, .925, b, -1, 0, 0x020202], [a, IN, .925, a, -1, 0, 0x020202]]; }))));
  if (!far) matte.push(k.paint(new THREE.ConeGeometry(.226, .03, 12, 1, true), 0x0d0d0e, 0, .785, 0)); // the bag

  // brim, dome and knob
  gold.push(ring(.265, .914, [1, -.7], .254, .941, [.7, 1], GOLD));
  if (!far) matte.push(k.paint(new THREE.CircleGeometry(.262, 12), 0x0a0a0b, 0, .9145, 0, Math.PI / 2, 0, 0)); // underside, seen by small dogs
  const dome = [0, .33, .78, 1.44].map(t => [Math.cos(t) * .255, .936 + Math.sin(t) * .118, [Math.cos(t) * .118, Math.sin(t) * .255]]), D = far ? [dome[0], dome[2], dome[3]] : dome;
  for (let i = 0; i < D.length - 1; i++) paint.push(ring(...D[i], ...D[i + 1], 0x1f2123));
  gold.push(...(far ? [k.paint(new THREE.ConeGeometry(.036, .06, 4, 1, true), GOLD, 0, 1.07, 0)] : [k.lathe([[.041, 1.05], [.02, 1.062], [.026, 1.082], [0, 1.1]], GOLD, 8)]));

  // what people leave: a paper cup and yesterday's pink newspaper
  const print = [];
  if (!far) {
    const cup = k.put([k.paint(new THREE.CylinderGeometry(.036, .027, .085, 6, 1, true), 0x94744f), k.lathe([[.039, .041], [.036, .053], [0, .05]], 0xdedbd2, 6)], { at: [-.075, .822, -.15], rot: [-.5, 0, .35] });
    matte.push(cup);
    for (const [z, a, h] of [[0, 0, 0xd3a98f], [-.013, .16, 0xdfb79c]]) { const to = { at: [.075, .83, -.125 + z], rot: [.42, .25, a - .12] }; if (!z) { matte.push(k.put(k.paint(new THREE.PlaneGeometry(.15, .105), h, 0, 0, 0, 0, Math.PI, 0), to)); continue; } const f = k.card(.148, .103, 0, 0, -.0052, 0, Math.PI, 0), u = f.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * .5, u.getY(i) * .5); print.push(k.put(f, to)); }
  }

  // lettering, bent round the belt
  const word = c => { const m = far ? 4 : 8, w = Math.PI / 3, g = new THREE.PlaneGeometry(1, .116, m, 1), p = g.attributes.position, q = g.attributes.normal; for (let i = 0; i < p.count; i++) { const a = c + p.getX(i) * 2 * w; q.setXYZ(i, Math.sin(a), 0, Math.cos(a)); p.setXYZ(i, Math.sin(a) * .2442, .687 + p.getY(i), Math.cos(a) * .2442); } const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, .5 + (u.getX(i) - .5) * w / .98, .5 + u.getY(i) * .5); return k.paint(g, 0xffffff); };
  const sign = k.decal(k.merge([word(0), word(Math.PI), ...print]), 1024, 512, (c, w) => {
    const h = 256;
    const g = c.createLinearGradient(0, 30, 0, h - 30); g.addColorStop(0, '#f1cf79'); g.addColorStop(.5, '#d9a93f'); g.addColorStop(1, '#a87a26');
    c.fillStyle = g; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = '700 196px "Times New Roman", Georgia, serif';
    const s = [...'LITTER'], gap = 26, wd = s.map(l => c.measureText(l).width), tot = wd.reduce((a, b) => a + b, 0) + gap * 5; let x = (w - tot) / 2; s.forEach((l, i) => { c.fillText(l, x, 194); x += wd[i] + gap; });
    for (const X of [70, w - 70]) { c.beginPath(); c.moveTo(X - 30, 128); c.lineTo(X, 92); c.lineTo(X + 30, 128); c.lineTo(X, 164); c.fill(); }
    // the front page, lower left of the sheet
    c.fillStyle = '#dcb59b'; c.fillRect(0, h, 520, h); c.fillStyle = '#2a211e'; c.textAlign = 'center'; c.font = '700 84px "Times New Roman", Georgia, serif'; c.fillText('MORE RAIN', 256, h + 84, 480); c.fillRect(16, h + 100, 480, 4);
    c.fillStyle = '#6f625c'; c.fillRect(16, h + 116, 190, 124); c.fillStyle = '#8c7365'; for (let i = 0; i < 9; i++) for (const X of [222, 364]) c.fillRect(X, h + 118 + i * 14, 132 - k.hash(i, X) * 26, 6);
  }, { key: 'litter-bin', clear: 1, rough: .32 });
  return { parts: { paint, gold, matte }, extra: [sign] };
}
