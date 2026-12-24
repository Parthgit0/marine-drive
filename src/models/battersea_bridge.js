// Battersea Bridge (Sir Joseph Bazalgette, 1890): five low iron arches in dark green and gold on rusticated granite piers.
// Worked in the bridge's own axes: u (x) along the deck from Chelsea to Battersea, v (z) across it (+ is upstream, west), y up; turned to the map at the end.
// The game already draws the deck (y = 0), its underside (-1.5), a plain wall along each span and low walls round the pier heads: all of them are wrapped here.
const DX = .48926, DZ = .87214, TURN = -Math.atan2(DZ, DX);
// each span, on the map's own parapet line, so that x along it always has the river on +z
const WEST = [[-109.13, 1.61, -73.02, 1.53], [-67.36, 1.52, -26.21, 1.43], [-21.1, 1.42, 27.71, 1.32], [32.85, 1.31, 75.44, 1.22], [79.83, 1.21, 116.85, 1.14]];
const EAST = [[-72.45, -14.07, -108.7, -14.6], [-25.54, -14.17, -67.73, -14.08], [28.5, -14.28, -21.03, -14.18], [75.68, -14.38, 33.56, -14.29], [116.18, -14.46, 79.71, -14.39]];
const RISE = [[-3.95, -1.95], [-4.6, -1.82], [-5.1, -1.7], [-4.6, -1.82], [-3.95, -1.95]]; // springing and crown: the middle arch is the widest and the highest
const NOSE = { 1: [2.4, 2.45, 2.5, 3.0], '-1': [2.55, 2.65, 2.1, 2.3] }; // how far the map's pier heads stand out
export const meta = {
  id: 'battersea_bridge', name: 'Battersea Bridge',
  about: 'Whistler painted the wooden bridge that stood here before. Ships kept hitting it, so Bazalgette built this one in iron.',
  kind: 'landmark',
  at: [51.4811, -0.1726],
};
const G = 0x2f5142, G2 = 0x3d6552, G3 = 0x233e33, DARK = 0x131d19, AU = 0xd0a345, LEAF = 0xe0b352, GRAN = 0x98938a, GRAN2 = 0xaaa59a, GRAN3 = 0x827d74, LAMP = 0xffe2b0;

export function build(k, detail) {
  const { THREE, box, plate, paint, shade, prism } = k, far = detail > 0, S = {}, extra = [], V = p => new THREE.Vector3(...p), put = (g, o) => k.put(Array.isArray(g) ? g.flat(5).filter(Boolean) : g, o);
  const add = (s, ...g) => { (S[s] ??= []).push(...g.flat(5).filter(Boolean)); };
  const tris = (T, hex) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.computeVertexNormals(); return paint(g, hex); };
  const quads = (Q, hex) => { const T = []; for (const [a, b, c, d] of Q) T.push(...a, ...b, ...c, ...a, ...c, ...d); return tris(T, hex); };
  const oct = (pts, hex, x = 0, y = 0, z = 0, n = 8) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n).toNonIndexed(); g.rotateY(Math.PI / n); g.computeVertexNormals(); return paint(g, hex, x, y, z); };
  const bar = (a, b, r, hex, n = 5, r2 = r) => { const A = V(a), B = V(b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r2, r, d.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V([0, 1, 0]), d.normalize())); const m = A.add(B).multiplyScalar(.5); return paint(g, hex, m.x, m.y, m.z); };
  const ext = (prof, L, hex) => put(plate(prof.map(([w, y]) => [-w, y]), L, hex), { rot: [0, Math.PI / 2, 0] }); // section [outward, up] run along x
  const face = (pts, hex, x = 0, y = 0, z = 0) => { const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))); return paint(g, hex, x, y, z); };
  const strip = (w, h, d, hex, x, y, z, s = 1) => { const a = w / 2, b = h / 2, g = quads([[[-a, -b, d], [a, -b, d], [a, b, d], [-a, b, d]], [[a, -b, d], [a, -b, 0], [a, b, 0], [a, b, d]], [[-a, -b, 0], [-a, -b, d], [-a, b, d], [-a, b, 0]]], hex); if (s < 0) g.rotateY(Math.PI); return g.translate(x, y, z); }; // a raised strip: front and two sides only
  const ring = (n, r, x = 0, y = 0, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  const mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t), at = (g, x, y, z, ry = 0) => put(g, { at: [x, y, z], rot: [0, ry, 0] }), css = x => '#' + x.toString(16).padStart(6, '0');
  const tide = g => shade(g, (x, y, z, c) => { if (y < -4.3) c.multiply(new THREE.Color(.5, .55, .42)); else if (y < -3.6) c.multiplyScalar(.82); });
  const cards = [], Y0 = .14, Y1 = 1.02;
  const drawLattice = (c, w, h) => { // paired little columns, stilted Moorish arches, and interlacing above
    c.fillStyle = css(DARK); c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(120,150,150,.28)'); g.addColorStop(1, 'rgba(120,150,150,.08)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.lineCap = 'round';
    const n = 4, p = w / n, draw = (col, lw, d) => { c.strokeStyle = col; c.lineWidth = lw; for (let i = -1; i <= n; i++) { const x = i * p + p / 2; for (const e of [-.4, .4]) { c.beginPath(); c.moveTo(x + e * p + d, h); c.lineTo(x + e * p + d, h * .5 + d); c.stroke(); } c.beginPath(); c.arc(x + d, h * .42 + d, p * .41, Math.PI * .84, Math.PI * 2.16); c.stroke(); c.beginPath(); c.arc(x + p / 2 + d, h * .2 + d, p * .36, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(x + d, h * .24 + d); c.lineTo(x + d, d); c.stroke(); } c.beginPath(); c.moveTo(0, h * .53 + d); c.lineTo(w, h * .53 + d); };
    draw(css(G3), 17, 4); draw(css(G), 14, 0); draw(css(G2), 5, -3);
    for (let i = 0; i <= n; i++) { const x = i * p; c.fillStyle = css(AU); c.beginPath(); c.arc(x, h * .2, 9, 0, 7); c.fill(); c.fillRect(x - p * .16, h * .5, p * .32, 9); c.beginPath(); c.moveTo(x + p / 2, h * .33); c.lineTo(x + p / 2 + 9, h * .4); c.lineTo(x + p / 2, h * .47); c.lineTo(x + p / 2 - 9, h * .4); c.fill(); } c.fillStyle = css(G2); c.fillRect(0, h - 16, w, 16); c.fillStyle = css(G3); c.fillRect(0, 0, w, 10);
  };

  // ---------- one span, side on: parapet, cornice and coving above, arch ring and gilded spandrels below. z points out over the river
  function span(L, [SPR, CROWN]) {
    const P = [], A = [], E = L + .1, a = L / 2 + .05, lo = x => CROWN - (CROWN - SPR) * (Math.abs(x) / a) ** 2.15, D = .72, hi = x => Math.min(lo(x) + D, -.98);
    const n = Math.max(1, Math.round(L / 1.92)), p = L / n;
    if (far) P.push(box(E, .2, .66, G2, 0, 1.17, 0), box(E, .95, .42, G, 0, .55, 0), ext([[.1, -1.1], [.25, -1], [.72, -.3], [.72, .02], [.1, .02]], E, G2)), A.push(box(E, .05, .03, AU, 0, -.1, .73)), P.push(...Array.from({ length: Math.round(n / 2) + 1 }, (_, i) => box(.25, .9, .52, G2, -L / 2 + i * L / Math.round(n / 2), .55, 0)));
    else {
      P.push(ext([[-.29, 1.02], [-.35, 1.1], [-.35, 1.2], [-.2, 1.29], [.2, 1.29], [.35, 1.2], [.35, 1.1], [.29, 1.02]], E, G2), ext([[-.16, 0], [-.35, 0], [-.35, .1], [-.24, .15], [-.16, .15]], E, G), ext([[.16, 0], [.35, 0], [.35, .1], [.24, .15], [.16, .15]], E, G));
      for (const s of [1, -1]) { const g = k.card(L, Y1 - Y0, 0, (Y0 + Y1) / 2, .185), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * n * 2); if (s < 0) put(g, { rot: [0, Math.PI, 0] }); cards.push(g); g.side = s; P.push(g);
        for (let i = 0; i <= n; i++) { const x = (-L / 2 + i * p) * (1 - .5 / L); P.push(strip(.2, .88, .06, G, x, .58, s * .18, s)); for (const e of [-.055, .055]) P.push(bar([x + e, .2, s * .26], [x + e, .92, s * .26], .034, G2, 5)); P.push(box(.24, .07, .14, G2, x, .95, s * .25), box(.24, .07, .14, G2, x, .18, s * .25)); A.push(box(.225, .03, .125, AU, x, .895, s * .25)); } }
      // cornice, and the dished coving that hides the brackets of the footway
      P.push(ext([[.1, .02], [.74, .02], [.8, -.05], [.8, -.13], [.72, -.2], [.72, -.3], [.6, -.36], [.45, -.52], [.35, -.74], [.31, -1.0], [.1, -1.0]], E, G2)); A.push(box(E, .035, .03, AU, 0, -.25, .725));
      const m = Math.round(L / .96), q = L / m; for (let i = 0; i <= m; i++) { const x = -L / 2 + i * q, w = .045, C = [[.64, -.35], [.5, -.52], [.4, -.74], [.355, -.99]], Q = []; for (let j = 0; j < 3; j++) { const [z0, y0] = C[j], [z1, y1] = C[j + 1]; Q.push([[x - w, y1, z1 + .03], [x + w, y1, z1 + .03], [x + w, y0, z0 + .03], [x - w, y0, z0 + .03]]); } P.push(quads(Q, G)); if (i < m) P.push(face(ring(4, .075), LEAF, x + q / 2, -.09, .805)); }
      P.push(box(E, .1, .2, G2, 0, -1.02, .3));
    }
    // arch ring: a web with a flange above and below
    const N = far ? 14 : 26, X = Array.from({ length: N + 1 }, (_, i) => -a + 2 * a * i / N), R = [], F = [], W = [];
    for (let i = 0; i < N; i++) { const [x, y] = [X[i], X[i + 1]], [b, c, t, u] = [lo(x), lo(y), hi(x), hi(y)], f = .1; F.push([[x, b, .42], [y, c, .42], [y, c + f, .42], [x, b + f, .42]], [[x, b, -.3], [y, c, -.3], [y, c, .42], [x, b, .42]], [[x, t - f, .42], [y, u - f, .42], [y, u, .42], [x, t, .42]]); if (!far) F.push([[x, b + f, .42], [y, c + f, .42], [y, c + f, .32], [x, b + f, .32]], [[x, t, .42], [y, u, .42], [y, u, .22], [x, t, .22]]); R.push([[x, b + (far ? 0 : f), .32], [y, c + (far ? 0 : f), .32], [y, u, .32], [x, t, .32]]); W.push([[y, c, -.3], [x, b, -.3], [x, -1.45, -.3], [y, -1.45, -.3]], [[x, t, .2], [y, u, .2], [y, -.98, .2], [x, -.98, .2]]); }
    P.push(quads(F, G2), quads(R, G), quads(W, G3)); if (!far) for (let i = 0; i <= N; i++) { const x = X[i] * .995, b = lo(x), t = hi(x); if (t - b > .3) P.push(face(ring(4, .07), LEAF, x, (b + t) / 2, .33)); }
    // spandrels: framed openings that shrink towards the crown, each filled with gilded scrollwork, and a shield by the pier
    const step = far ? 3.3 : 2.2, cnt = Math.floor(a / step); for (const s of [-1, 1]) for (let i = 0; i < cnt; i++) {
      const x1 = a - .25 - i * step, x0 = x1 - step, y0 = hi(x0), y1 = hi(x1), top = -1.07, h = top - (y0 + y1) / 2; if (h < .28) break; const pts = [[x0 + .12, y0 + .12], [x1 - .12, y1 + .12], [x1 - .12, top - .08], [x0 + .12, top - .08]].map(([x, y]) => [x * s, y]); if (s < 0) pts.reverse();
      P.push(face(pts, DARK, 0, 0, .215)); if (far) { if (h > .7) P.push(face(ring(6, h * .33), LEAF, s * (x0 + x1) / 2, top - .04 - h * .5, .24)); continue; }
      P.push(strip(.14, top - y1 + .05, .1, G2, s * x1, (top + y1) / 2, .22)); if (h < .5) continue;
      const cx = s * (x0 + x1) / 2, cy = top - .05 - (top - (y0 + y1) / 2) * .5, r = Math.min(h * .4, .82), hoop = (r0, r1, x, y, m, z = .25) => { const Q = [], f = (q, t) => [x + Math.cos(t) * q, y + Math.sin(t) * q, z]; for (let j = 0; j < m; j++) { const t = j / m * 6.28319, u = (j + 1) / m * 6.28319; Q.push([f(r0, t), f(r1, t), f(r1, u), f(r0, u)]); } return quads(Q, LEAF); };
      P.push(hoop(r * .86, r, cx, cy, 16)); if (i === 0) { const sh = [[0, -.72], [.5, -.35], [.6, .12], [.6, .66], [-.6, .66], [-.6, .12], [-.5, -.35]]; P.push(face(sh.map(q => q.map(t => t * r * .92)), LEAF, cx, cy, .26)); P.push(face(sh.map(q => q.map(t => t * r * .76)), G2, cx, cy, .27)); P.push(face([[-.08, -.4], [.08, -.4], [.08, .5], [-.08, .5]].map(q => q.map(t => t * r)), LEAF, cx, cy, .28), face([[-.42, .05], [.42, .05], [.42, .2], [-.42, .2]].map(q => q.map(t => t * r)), LEAF, cx, cy, .28)); }
      else for (let j = 0; j < 8; j++) { const t = j * Math.PI / 4, q = j % 2 ? .5 : .74, c = Math.cos(t), d = Math.sin(t), w = .13; P.push(face([[c * .12, d * .12], [c * q * .55 + d * w, d * q * .55 - c * w], [c * q, d * q], [c * q * .55 - d * w, d * q * .55 + c * w]].map(z => z.map(e => e * r)), LEAF, cx, cy, .25)); }
      // small curls that fill the corners of the opening
      if (h > .95) for (const [ex, ey] of [[-1, 1], [1, 1], [s, -1]]) { const rx = Math.min(.24, h * .13), px = cx + ex * (step / 2 - .3 - rx), py = ey > 0 ? top - .16 - rx : hi(Math.abs(px)) + .22 + rx; if (Math.hypot(px - cx, py - cy) > r + rx) P.push(hoop(rx * .6, rx, px, py, 8)); }
    }
    return { paint: P, gold: A };
  }
  const spans = [WEST.map((l, i) => [l, i]), EAST.map((l, i) => [l, i])].flat();
  for (const [[u0, v0, u1, v1], i] of spans) { const o = span(Math.hypot(u1 - u0, v1 - v0), RISE[i]); for (const s in o) add(s, put(o[s], { at: [(u0 + u1) / 2, 0, (v0 + v1) / 2], rot: [0, -Math.atan2(v1 - v0, u1 - u0), 0] }).filter(g => g.side === undefined)); }

  // ---------- inner ribs and the granite walls under the deck
  const VM = -6.4; for (const [i, [u0, , u1]] of WEST.entries()) { const L = u1 - u0, a = L / 2, um = (u0 + u1) / 2, [SPR, CROWN] = RISE[i], n = far ? 8 : 12; for (const o of far ? [-3, 3] : [-5.4, -2.7, 0, 2.7, 5.4]) { const Q = []; for (let j = 0; j < n; j++) { const x = -a + L * j / n, y = -a + L * (j + 1) / n, f = q => CROWN - (CROWN - SPR) * (Math.abs(q) / a) ** 2.15, b = f(x), c = f(y), w = .16; Q.push([[x, b, -w], [y, c, -w], [y, c, w], [x, b, w]], [[x, b, w], [y, c, w], [y, -1.4, w], [x, -1.4, w]], [[y, c, -w], [x, b, -w], [x, -1.4, -w], [y, -1.4, -w]]); } add('paint', quads(Q, G3).translate(um, 0, VM + o)); } }

  // ---------- piers: rounded heads in channelled granite, carried up as a low wall round each refuge, with a lamp on the outermost stone
  const lamp = (u, v) => {
    if (far) { add('paint', oct([[.2, 1.3], [.08, 4.6]], G, u, 0, v, 4)); add('glow', oct([[.14, 4.6], [.27, 5.2], [0, 5.6]], LAMP, u, 0, v, 4)); return; }
    add('paint', oct([[.36, 1.38], [.36, 1.5], [.29, 1.56], [.27, 2.0], [.33, 2.08], [.33, 2.16], [.2, 2.28], [.15, 2.5]], G, u, 0, v), oct([[.15, 2.48], [.09, 2.7], [.075, 3.9], [.13, 3.98], [.13, 4.08], [.06, 4.18], [.06, 4.36], [.17, 4.56], [.19, 4.6]], G2, u, 0, v), bar([u - .42, 4.0, v], [u + .42, 4.0, v], .025, G2, 5));
    add('gold', oct([[.335, 2.09], [.35, 2.12], [.335, 2.15]], AU, u, 0, v), oct([[.155, 2.48], [.17, 2.52], [.14, 2.56]], AU, u, 0, v), oct([[.135, 3.99], [.15, 4.03], [.135, 4.07]], AU, u, 0, v), box(.07, .07, .07, AU, u - .43, 4, v), box(.07, .07, .07, AU, u + .43, 4, v)); for (let i = 0; i < 4; i++) add('gold', at(face([[0, -.16], [.09, 0], [0, .16], [-.09, 0]], AU), u + Math.sin(i * Math.PI / 2) * .272, 1.78, v + Math.cos(i * Math.PI / 2) * .272, i * Math.PI / 2));
    add('glow', oct([[.165, 4.6], [.28, 5.2]], LAMP, u, 0, v, 6)); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; add('paint', bar([u + Math.sin(a + Math.PI / 6) * .17, 4.59, v + Math.cos(a + Math.PI / 6) * .17], [u + Math.sin(a + Math.PI / 6) * .285, 5.21, v + Math.cos(a + Math.PI / 6) * .285], .014, G3, 3)); }
    add('paint', oct([[.285, 5.19], [.34, 5.25], [.24, 5.36], [.12, 5.52], [.08, 5.6], [.1, 5.68], [0, 5.72]], G, u, 0, v, 6)); add('gold', oct([[.05, 5.68], [.08, 5.76], [.03, 5.84], [0, 6.05]], AU, u, 0, v, 6), oct([[.335, 5.23], [.35, 5.26], [.33, 5.28]], AU, u, 0, v, 6));
  };
  for (let i = 0; i < 4; i++) {
    const uw = [WEST[i][2], WEST[i + 1][0]], ue = [EAST[i][0], EAST[i + 1][2]], n = far ? 6 : 12, arc = (s, o) => { const [p, q] = s > 0 ? uw : ue, v0 = (s > 0 ? WEST[i][3] : EAST[i][1]), c = (p + q) / 2, h = (q - p) / 2 + .22 + o, e = NOSE[s][i] + .34 + o; return Array.from({ length: n + 1 }, (_, j) => { const t = Math.PI * j / n; return [c - Math.cos(t) * h, v0 + s * (Math.sin(t) * e)]; }); };
    const all = o => [...arc(1, o), ...arc(-1, o).reverse()], f = far ? 3.4 : .62;
    add('stone', tide(prism(all(.45), -7, -5.0, GRAN3))); for (let y = -5.0; y < -.75; y += f) { const t = Math.min(y + f, -.72); add('stone', tide(prism(all(0), y, far ? t : t - .07, GRAN))); if (!far) add('stone', tide(prism(all(-.06), t - .07, t, GRAN3))); }
    add('stone', prism(all(.14), -.74, -.5, GRAN2), prism(all(.24), -.5, -.3, GRAN2), prism(all(.06), -.3, -.03, GRAN));
    for (const s of [1, -1]) {
      const wall = (o, w) => { const A = arc(s, o), B = arc(s, o - w).reverse(), d = [0, -s * .42], ex = q => [q[0], q[1] + d[1]]; return [ex(A[0]), ...A, ex(A[n]), ex(B[0]), ...B, ex(B[n])]; }; add('stone', prism(wall(0, .68), -.04, 1.1, GRAN), prism(wall(.1, .88), 1.08, 1.3, GRAN2)); if (!far) add('stone', prism(wall(.05, .78), 0, .2, GRAN3));
      const tip = arc(s, -.36)[n / 2], x = (s > 0 ? uw[0] + uw[1] : ue[0] + ue[1]) / 2, z = tip[1]; add('stone', box(.9, .12, .9, GRAN2, x, 1.34, z)); lamp(x, z);
    }
  }
  // ends of the bridge
  for (const [u, v] of [[-109.7, 1.65], [117.5, 1.15], [-109.4, -14.65], [116.85, -14.5]]) { add('stone', tide(box(1.5, 8.2, 1.7, GRAN, u, -2.95, v)), box(1.72, .24, 1.92, GRAN2, u, 1.24, v), box(1.7, .3, 1.9, GRAN3, u, .14, v), box(.95, .14, .95, GRAN2, u, 1.4, v)); lamp(u, v); }

  if (cards.length) { const d = k.decal(k.merge(cards), 512, 470, drawLattice, { key: 'battersea-lattice', rough: .45 }); d.mat.map.wrapS = THREE.RepeatWrapping; extra.push(d); }
  for (const s in S) put(S[s], { rot: [0, TURN, 0] }); for (const e of extra) put(e.geo, { rot: [0, TURN, 0] });
  return { parts: S, extra };
}
