// Albert Bridge (R. M. Ordish, 1873): iron towers, straight stays, Bazalgette's chains, tollbooths, and bulbs that draw it at night.
// Worked in the bridge's own axes: u (x) along the deck from Chelsea to Battersea, v (z) across it (+ is upstream, west), y up; turned to the map at the end.
// The game already draws the deck (y = 0), its underside (-1.5) and a plain parapet wall on the lines WEST and EAST: the ironwork wraps that wall.
const DX = .29779, DZ = .95463, TURN = -Math.atan2(DZ, DX), map = (u, v) => [u * DX - v * DZ, u * DZ + v * DX];
// both run so that the river is on the left hand of the wall's own +z
const WEST = [[-103.18, 8.41], [-86.72, 8.5], [-58.18, 9.74], [-58.16, 10.32], [-56.95, 11.6], [-54.61, 11.58], [-53.43, 10.07], [-53.44, 9.6], [-32.02, 8.8], [-10.08, 8.75], [-10.08, 9.94], [1.98, 9.98], [1.97, 11.15], [3.46, 12.83], [5.7, 12.73], [7.21, 11.32], [7.27, 10], [63.2, 10.17], [64.74, 11.85], [66.79, 11.89], [68.12, 10.6], [68.14, 10.1], [111.44, 9.13]];
const EAST = [[114.15, -8.13], [71.16, -7.17], [67.99, -7.3], [67.93, -8.39], [66.71, -9.41], [64.76, -9.39], [63.46, -8.29], [63.43, -7.25], [7.27, -7.2], [7.34, -9.24], [5.56, -10.65], [3.35, -10.59], [2.05, -9.37], [1.99, -7.22], [-10.03, -7.26], [-10.03, -6.34], [-27.49, -6.37], [-54.09, -7.65], [-54.08, -8.38], [-55.26, -9.53], [-57.45, -9.58], [-58.48, -8.31], [-58.49, -7.52], [-76.16, -6.93], [-101.91, -7.45]];
const UN = -56, US = 65.7, MID = (UN + US) / 2, TV = { 1: [10.45, 10.75], '-1': [-8.15, -7.95] }; // the four towers stand in the bays of the parapet
const BOOTHS = [[25.4, 111], [39.75, 107.8], [-39.4, -98.1], [-24.8, -101.6]];
const oct8 = (x, z, r) => Array.from({ length: 8 }, (_, i) => [x + Math.cos(i * Math.PI / 4) * r, z + Math.sin(i * Math.PI / 4) * r]);
export const meta = {
  id: 'albert_bridge', name: 'Albert Bridge',
  about: 'Londoners call it the Trembling Lady. Signs still ask troops to break step when they march across.',
  kind: 'landmark',
  at: [51.4823, -0.1667],
  replaces: [37874, 37875, 38155, 38156],
  solid: [1, -1].flatMap(s => [UN, US].map((u, i) => oct8(...map(u, TV[s][i]), 1.02))),
};
const PINK = 0xe4b4ac, PINK2 = 0xecccc2, CREAM = 0xeae3cf, CREAM2 = 0xd9d1b9, BLUE = 0xa2c3d0, BLUE2 = 0x86aebf, GREEN = 0x9cbca6, GREEN2 = 0x769b84, AU = 0xd0a548, LAMP = 0xffe0ac, BULB = 0xffd9a0, WIRE = 0xb08d5e, IRON = 0x9aa79d, LEAD = 0x767d80, CONC = 0xa39f95, DARK = 0x3a4442;

export function build(k, detail) {
  const { THREE, box, plate, paint, shade, merge, prism } = k, far = detail > 0, put = (g, o) => k.put(Array.isArray(g) ? g.flat(5).filter(Boolean) : g, o), S = {}, extra = [], V = p => new THREE.Vector3(...p);
  const add = (s, ...g) => { (S[s] ??= []).push(...g.flat(5).filter(Boolean)); };
  const tris = (T, hex) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.computeVertexNormals(); return paint(g, hex); };
  const quads = (Q, hex) => { const T = []; for (const [a, b, c, d] of Q) T.push(...a, ...b, ...c, ...a, ...c, ...d); return tris(T, hex); };
  const oct = (pts, hex, x = 0, y = 0, z = 0, n = 8) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n).toNonIndexed(); g.rotateY(Math.PI / n); g.computeVertexNormals(); return paint(g, hex, x, y, z); };
  const bar = (a, b, r, hex, n = 5, r2 = r) => { const A = V(a), B = V(b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r2, r, d.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V([0, 1, 0]), d.normalize())); const m = A.add(B).multiplyScalar(.5); return paint(g, hex, m.x, m.y, m.z); };
  const beam = (a, b, w, h, hex) => { const A = V(a), B = V(b), d = B.clone().sub(A), L = d.length(); d.normalize(); let sx = V([0, 1, 0]).cross(d); if (sx.lengthSq() < 1e-3) sx.set(1, 0, 0); sx.normalize(); const sy = d.clone().cross(sx), g = new THREE.BoxGeometry(w, h, L); g.applyMatrix4(new THREE.Matrix4().makeBasis(sx, sy, d).setPosition(A.add(B).multiplyScalar(.5))); return paint(g, hex); };
  const ext = (prof, L, hex) => put(plate(prof.map(([w, y]) => [-w, y]), L, hex), { rot: [0, Math.PI / 2, 0] }); // section [outward, up] run along x
  const ring = (n, r, x = 0, y = 0, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  const foil = (n, R, seg, x = 0, y = 0, a0 = Math.PI / 2) => { const r = R * (n === 3 ? .47 : .42), d = R - r, h = Math.PI / n, c = d * Math.cos(h) + Math.sqrt(r * r - (d * Math.sin(h)) ** 2), e = Math.atan2(c * Math.sin(h), c * Math.cos(h) - d), p = []; for (let i = 0; i < n; i++) { const a = a0 + i * 2 * h; for (let j = 0; j < seg; j++) { const b = a - e + j / seg * 2 * e; p.push([x + Math.cos(a) * d + Math.cos(b) * r, y + Math.sin(a) * d + Math.sin(b) * r]); } } return p; };
  const face = (pts, hex, x, y, z) => { const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))); return paint(g, hex, x, y, z); }, strip = (w, h, d, hex, x, y, z, s = 1) => { const a = w / 2, b = h / 2, Q = [[[-a, -b, d], [a, -b, d], [a, b, d], [-a, b, d]], [[a, -b, d], [a, -b, 0], [a, b, 0], [a, b, d]], [[-a, -b, 0], [-a, -b, d], [-a, b, d], [-a, b, 0]]], g = quads(Q, hex); if (s < 0) g.rotateY(Math.PI); return g.translate(x, y, z); }; // a raised strip: front and two sides only
  const mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t), at = (g, x, y, z, ry = 0) => put(g, { at: [x, y, z], rot: [0, ry, 0] });
  // bulbs: one little diamond each, all in a single mesh. Far away a thin thread of light stands in for a string of them
  const B = []; const bulb = (x, y, z) => B.push(x, y, z);
  const string = (a, b, gap) => { add('glow', bar(a, b, far ? .04 : .018, far ? BULB : WIRE, 3)); if (far) return; const n = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / gap)); for (let i = 0; i < n; i++) bulb(...mix(a, b, (i + .5) / n)); };

  // ---------- parapet, both faces, and the plate girder below it. Drawn once per segment of the map's wall: x along, z out over the river
  const css = x => '#' + x.toString(16).padStart(6, '0');
  const drawPanel = (c, w, h) => { // one casting: an open roundel with flowering tracery
    const X = w / 2, Y = h * .5, R = h * .41; c.fillStyle = css(BLUE); c.fillRect(0, 0, w, h); c.strokeStyle = css(BLUE2); c.lineWidth = 10; c.strokeRect(12, 12, w - 24, h - 24);
    for (const [a, b] of [[0, 0], [w, 0], [0, h], [w, h]]) { c.fillStyle = css(PINK2); c.beginPath(); c.arc(a + (a ? -40 : 40), b + (b ? -40 : 40), 17, 0, 7); c.fill(); }
    c.fillStyle = '#46565a'; c.beginPath(); c.arc(X, Y, R, 0, 7); c.fill(); const T = (col, lw, dy) => { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(X, Y + dy); c.lineTo(X + Math.cos(a) * R, Y + Math.sin(a) * R + dy); c.stroke(); const m = R * .6, u = X + Math.cos(a + .39) * m, v = Y + Math.sin(a + .39) * m + dy; c.beginPath(); c.arc(u, v, R * .22, 0, 7); c.stroke(); } c.beginPath(); c.arc(X, Y + dy, R * .97, 0, 7); c.stroke(); };
    T('#6d8587', 17, 5); T(css(CREAM), 13, 0); c.fillStyle = css(PINK); c.beginPath(); c.arc(X, Y, R * .2, 0, 7); c.fill(); c.fillStyle = css(AU); c.beginPath(); c.arc(X, Y, R * .09, 0, 7); c.fill();
  };
  const cards = [], Y0 = .15, Y1 = 1.0;
  function wall(L, long) { // returns { slot: geometry[] } in the segment's own axes
    const P = [], n = Math.max(1, Math.round(L / 1.04)), p = L / n, E = L + .06;
    if (far) { P.push(box(E, .2, .56, CREAM, 0, 1.12, 0), box(E, .85, .4, BLUE, 0, .57, 0), box(E, 1.55, .22, PINK, 0, -.95, .24), box(E, .2, .5, CREAM, 0, -.05, .1), box(E, .16, .5, CREAM2, 0, -1.76, .2)); if (L > 5) { const m = Math.round(L / 4.2), q = L / m; for (let i = 0; i < m; i++) { P.push(face(ring(6, .45), GREEN, -L / 2 + (i + .5) * q, -.95, .37)); for (const s of [1, -1]) P.push(...[-.25, .25].map(o => { const g = face(ring(6, .36), 0x5d7177, 0, 0, 0); return put(g, { at: [-L / 2 + (i + .5 + o) * q, .57, s * .215], rot: [0, s < 0 ? Math.PI : 0, 0] }); })); } } return P; }
    P.push(ext([[-.26, 1.0], [-.31, 1.07], [-.31, 1.13], [-.18, 1.21], [.18, 1.21], [.31, 1.13], [.31, 1.07], [.26, 1.0]], E, CREAM));
    P.push(ext([[-.16, 0], [-.36, 0], [-.36, .09], [-.27, .16], [-.16, .16]], E, GREEN), ext([[.16, -.2], [.46, -.2], [.46, -.06], [.3, .1], [.3, .16], [.16, .16]], E, CREAM));
    for (const s of [1, -1]) { const g = k.card(L, Y1 - Y0, 0, (Y0 + Y1) / 2, .19), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * n); if (s < 0) put(g, { rot: [0, Math.PI, 0] }); g.side = s; cards.push(g); P.push(g); }
    for (let i = 0; i <= n; i++) { const x = -L / 2 + i * p; for (const s of [-1, 1]) if (s < 0 || i % 2 === 0) P.push(strip(.075, Y1 - Y0, .07, i % 4 ? GREEN : PINK, x, (Y0 + Y1) / 2, s * .188, s)); }
    if (long) for (let i = 0; i < n; i++) { const T = [], x = -L / 2 + (i + .5) * p, m = 8, q = (rr, t, z) => [Math.cos(t) * rr, .575 + Math.sin(t) * rr, z]; for (let j = 0; j < m; j++) { const a = j / m * 6.28319, b = (j + 1) / m * 6.28319; T.push([q(.325, a, -.235), q(.375, a, -.188), q(.375, b, -.188), q(.325, b, -.235)], [q(.29, a, -.188), q(.325, a, -.235), q(.325, b, -.235), q(.29, b, -.188)]); } P.push(quads(T, CREAM).translate(x, 0, 0)); } // raised rims on the rider's side
    // girder: pink plates, cream flanges, pale panels
    P.push(box(E, 1.5, .1, PINK, 0, -.95, .23), ext([[.16, -1.68], [.5, -1.68], [.5, -1.8], [-.2, -1.8], [-.2, -1.68]], E, CREAM), box(E, .07, .1, CREAM2, 0, -.33, .29), box(E, .07, .1, CREAM2, 0, -1.56, .29));
    const m = Math.max(1, Math.round(L / 2.08)), q = L / m; for (let i = 0; i <= m; i++) P.push(strip(.13, 1.18, .08, CREAM, -L / 2 + i * q, -.95, .28)); if (q > 1) for (let i = 0; i < m; i++) { const x = -L / 2 + (i + .5) * q; P.push(face(ring(12, .43), GREEN, x, -.95, .3), face(foil(4, .33, 3), CREAM, x, -.95, .32), face(ring(5, .1), PINK, x, -.95, .335)); for (const s of [-1, 1]) if (q > 1.5) P.push(face([[-.05, -.47], [.05, -.47], [.05, .47], [-.05, .47]], BLUE, x + s * .62, -.95, .295)); }
    return P;
  }
  for (const line of [WEST, EAST]) for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05) continue; const yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    const g = put(wall(L, true), { at: [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], rot: [0, yaw, 0] }); add('paint', g.filter(q => q.side === undefined));
    if (far) continue; const s = Math.sign(a[1]); for (const e of [-.9, 0]) { const o = [Math.sin(-yaw) * -.33, Math.cos(yaw) * .33]; if (e) string([a[0] + o[0], -.12, a[1] + o[1]], [b[0] + o[0], -.12, b[1] + o[1]], 1.6); }
    if (i) add('paint', oct([[.3, -1.8], [.27, 0], [.27, 1.18], [.33, 1.25], [0, 1.42]], CREAM, a[0], 0, a[1])); // a post at every turn
  }

  // ---------- towers: a fluted core inside a ring of eight thin columns, tied by collars, crowned with a lantern
  const TOP = 12.55, tower = {}, ta = (s, ...g) => { (tower[s] ??= []).push(...g.flat(4).filter(Boolean)); };
  if (far) {
    ta('paint', oct([[1.05, -.1], [1, 1.1], [.78, 1.4], [.74, 11.6], [1.15, 12.4], [1.15, 12.9], [.75, 13], [.55, 14.6], [.2, 15.4], [0, 16.9]], PINK2, 0, 0, 0, 6)); for (const y of [4.7, 8.2, 11.6]) ta('paint', oct([[.75, y - .2], [.95, y], [.75, y + .2]], y > 9 ? BLUE : PINK, 0, 0, 0, 6)); for (const [x, z] of [[.72, .72], [-.72, .72], [.72, -.72], [-.72, -.72]]) ta('glow', bar([x, 1.5, z], [x, 12.2, z], .035, BULB, 3));
  } else {
    ta('paint', oct([[1.02, -.05], [1.02, .28], [.95, .36], [.93, .95], [1.0, 1.04], [1.0, 1.16], [.86, 1.3], [.4, 1.36]], PINK), oct([[1.045, .05], [1.045, .2]], GREEN), oct([[1.03, 1.05], [1.03, 1.14]], CREAM));
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ta('paint', at([plate(foil(4, .24, 3), .04, CREAM), plate(ring(6, .08), .06, AU)], Math.sin(a) * .87, .66, Math.cos(a) * .87, a)); }
    const star = (r, r2) => Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, q = i % 2 ? r2 : r; return [Math.cos(a) * q, Math.sin(a) * q]; }); ta('paint', prism(star(.42, .3), 1.3, 12.3, PINK2));
    const col = [[.13, 1.3], [.085, 1.5]], C = 8; for (let i = 0; i < C; i++) { const a = (i + .5) * Math.PI / 4, x = Math.cos(a) * .72, z = Math.sin(a) * .72; ta('paint', oct([...col, [.085, 11.75], [.14, 12.0]], CREAM, x, 0, z)); }
    for (const [y, h1, h2] of [[4.7, BLUE, PINK], [8.2, GREEN, PINK]]) ta('paint', oct([[.5, y - .34], [.86, y - .24], [.9, y - .12], [.9, y + .12], [.86, y + .24], [.5, y + .34]], h1), oct([[.925, y - .07], [.925, y + .07]], h2), oct([[.875, y - .235], [.9, y - .19]], CREAM), oct([[.9, y + .19], [.875, y + .235]], CREAM));
    // little pointed arches between the columns, under each collar and under the crown
    for (const y of [4.42, 7.92, 11.75]) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, w = .5, T = [[-w / 2, 0], [-w / 2, -.55], [-w / 2 + .05, -.55], [-.12, -.2], [0, -.08], [.12, -.2], [w / 2 - .05, -.55], [w / 2, -.55], [w / 2, 0]]; ta('paint', at(plate(T, .05, y > 9 ? PINK : BLUE), Math.sin(a) * .68, y, Math.cos(a) * .68, a)); }
    // crown
    ta('paint', oct([[.78, 11.75], [.86, 11.95], [1.12, 12.2], [1.2, 12.34], [1.2, 12.62], [1.12, 12.7], [.3, 12.74]], PINK), oct([[1.215, 12.38], [1.215, 12.56]], BLUE), oct([[1.15, 12.215], [1.215, 12.33]], CREAM));
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = a + Math.PI / 8; ta('paint', at([plate([[-.4, 0], [.4, 0], [.4, .2], [0, .74], [-.4, .2]], .06, CREAM, [foil(3, .15, 3, 0, .28)])], Math.sin(a) * 1.02, 12.68, Math.cos(a) * 1.02, a), oct([[.085, 12.6], [.085, 13.3], [.13, 13.36], [.13, 13.42], [0, 13.95]], PINK2, Math.sin(b) * 1.1, 0, Math.cos(b) * 1.1, 4)); }
    ta('paint', oct([[.62, 12.7], [.62, 13.0], [.5, 13.08], [.5, 14.35], [.68, 14.52], [.68, 14.66], [.56, 14.72]], BLUE), oct([[.6, 14.7], [.44, 14.98], [.2, 15.5], [.09, 16.1], [.05, 16.35]], GREEN), oct([[.69, 14.55], [.69, 14.64]], CREAM)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ta('paint', at(plate(k.archPts(.26, .95, 'pointed', 4), .05, CREAM), Math.sin(a) * .475, 13.22, Math.cos(a) * .475, a)); ta('gold', at(plate(k.archPts(.15, .74, 'pointed', 3), .05, AU), Math.sin(a) * .49, 13.3, Math.cos(a) * .49, a)); }
    ta('gold', oct([[.05, 16.3], [.13, 16.42], [.05, 16.54], [.03, 16.6], [0, 17.15]], AU));
  }
  for (const s in tower) tower[s] = merge(tower[s]);
  for (const [i, u] of [UN, US].entries()) for (const s of [1, -1]) {
    const v = TV[s][i]; for (const q in tower) add(q, tower[q].clone().translate(u, 0, v));
    if (!far) { for (let j = 0; j < 8; j++) { const a = (j + .5) * Math.PI / 4, x = Math.cos(a) * .83, z = Math.sin(a) * .83; add('glow', bar([u + x, 1.5, v + z], [u + x, 11.8, v + z], .014, WIRE, 3)); for (let y = 1.7; y < 11.7; y += 1.05) if (Math.abs(y - 4.7) > .35 && Math.abs(y - 8.2) > .35) bulb(u + x, y, v + z); } for (let j = 0; j < 16; j++) { const a = j * Math.PI / 8; bulb(u + Math.cos(a) * 1.23, 12.47, v + Math.sin(a) * 1.23); if (j % 2) { bulb(u + Math.cos(a) * .72, 14.6, v + Math.sin(a) * .72); bulb(u + Math.cos(a) * .35, 15.25, v + Math.sin(a) * .35); } } }
    // cast-iron cylinder in the river
    add('paint', shade(oct([[2.75, -7], [2.75, -5.0], [2.45, -4.8], [2.3, -4.6], [2.3, -2.5], [2.42, -2.4], [2.42, -2.15], [2.3, -2.05], [2.3, -1.75], [2.62, -1.5], [2.62, -1.2]], IRON, u, 0, v - s * .45, far ? 8 : 18), (x, y, z, c) => { if (y < -4.4) c.multiply(new THREE.Color(.5, .55, .42)); }));
  }

  // ---------- portal over the road at each pair of towers: a girder of roundels on a wide pointed arch
  for (const [i, u] of [UN, US].entries()) {
    const v0 = TV[-1][i] + .7, v1 = TV[1][i] - .7, W = v1 - v0, a = W / 2, vm = (v0 + v1) / 2, lo = x => 9 + 1.75 * Math.pow(Math.max(0, 1 - (Math.abs(x) / a) ** 1.9), .62), n = far ? 10 : 24, X = Array.from({ length: n + 1 }, (_, j) => -a + W * j / n), G = [], top = 11.55, side = g => put(g, { at: [u, 0, vm], rot: [0, Math.PI / 2, 0] });
    const poly = [...X.map(x => [x, lo(x)]), [a, top], [-a, top]], C = [];
    { let x = a - .12; while (x > .3 && C.length < 14) { let r = 1.2; for (; r > .1; r -= .02) { const cx = x - r, cy = top - .1 - r; if (ring(20, r + .09, cx, cy).every(q => q[1] > lo(q[0]))) break; } if (r < .16) break; C.push([x - r, top - .1 - r, r]); x -= r * 2 + .09; } }
    const all = C.flatMap(([x, y, r]) => [[x, y, r], [-x, y, r]]);
    G.push(plate(poly, .22, PINK, all.map(([x, y, r]) => ring(far ? 6 : r > .5 ? 16 : 10, r, x, y)))); for (const [x, y, r] of all) if (r > .28 && !far) G.push(plate(ring(r > .5 ? 16 : 10, r * 1.02, x, y), .1, CREAM, [foil(4, r * .82, r > .5 ? 5 : 3, x, y, Math.PI / 4)]));
    const m = Math.round(W / 1.02), p = W / m; G.push(plate([[-a, 11.72], [a, 11.72], [a, 12.72], [-a, 12.72]], .16, BLUE, Array.from({ length: m }, (_, j) => far ? ring(4, .42, -a + (j + .5) * p, 12.22) : foil(4, .39, 4, -a + (j + .5) * p, 12.22, 0))));
    G.push(box(W, .2, .46, CREAM, 0, 11.63, 0), box(W, .2, .5, CREAM, 0, 12.8, 0)); if (!far) { G.push(box(W, .09, .56, GREEN, 0, 12.94, 0)); for (let j = 0; j <= m; j++) G.push(box(.1, 1, .26, PINK2, -a + j * p, 12.22, 0)); for (let j = 1; j < m; j++) G.push(oct([[.1, 12.95], [.05, 13.15], [.11, 13.26], [0, 13.55]], j % 2 ? CREAM : PINK, -a + j * p, 0, 0, 4)); }
    // arch rib, and a cartouche at the crown
    const rib = []; for (let j = 0; j < n; j++) { const x = X[j], q = X[j + 1], b = lo(x), c = lo(q), h = .17; rib.push([[x, b - h, .24], [q, c - h, .24], [q, c, .24], [x, b, .24]], [[q, c - h, -.24], [x, b - h, -.24], [x, b, -.24], [q, c, -.24]], [[x, b - h, -.24], [q, c - h, -.24], [q, c - h, .24], [x, b - h, .24]]); if (!far) for (const z of [-.27, .27]) { const [Y, Z] = [vm - (x + q) / 2, u + z]; bulb(Z, (b + c) / 2 - h / 2, Y); } } G.push(quads(rib, CREAM));
    if (!far) { for (const s of [0, Math.PI]) G.push(at([plate([[0, -.62], [.42, -.28], [.5, .3], [.34, .55], [0, .46], [-.34, .55], [-.5, .3], [-.42, -.28]], .1, CREAM), plate([[0, -.48], [.32, -.2], [.38, .28], [-.38, .28], [-.32, -.2]], .16, BLUE2)], 0, 11.62, s ? -.28 : .28, s)); for (let j = 0; j < W / .75; j++) for (const z of [-.28, .28]) bulb(u + z, 12.8, v0 + (j + .5) * .75); }
    else for (const z of [-.3, .3]) add('glow', bar([u + z, 12.8, v0], [u + z, 12.8, v1], .04, BULB, 3), X.slice(1).map((x, j) => bar([u + z, lo(X[j]) - .08, vm - X[j]], [u + z, lo(x) - .08, vm - x], .04, BULB, 3)));
    add('paint', side(G));
  }

  // ---------- chains and stays, in the plane of the towers just outside the parapet
  const N = far ? 12 : 22, SN = far ? 4 : 8, ENDN = -101, ENDS = 110.5, LOWY = 1.75;
  for (const s of [1, -1]) {
    const pv = u => { const t = (u - UN) / (US - UN); return TV[s][0] + (TV[s][1] - TV[s][0]) * t; };
    const vAt = u => u < UN ? pv(UN) + ((s > 0 ? 9.05 : -8) - pv(UN)) * (UN - u) / (UN - ENDN) : u > US ? pv(US) + ((s > 0 ? 9.75 : -8.6) - pv(US)) * (u - US) / (ENDS - US) : pv(u);
    const main = u => [u, LOWY + (TOP - LOWY) * ((u - MID) / (US - MID)) ** 2, vAt(u)], sideY = (u, end, tw) => { const t = (u - end) / (tw - end); return [u, 1.3 + (TOP - 1.3) * (t * .55 + t * t * .45), vAt(u)]; };
    const runs = [Array.from({ length: N + 1 }, (_, i) => main(UN + (US - UN) * i / N)), Array.from({ length: SN + 1 }, (_, i) => sideY(ENDN + (UN - ENDN) * i / SN, ENDN, UN)), Array.from({ length: SN + 1 }, (_, i) => sideY(ENDS + (US - ENDS) * i / SN, ENDS, US))];
    for (const P of runs) for (let i = 0; i < P.length - 1; i++) {
      const [a, b] = [P[i], P[i + 1]]; string(a.map((q, j) => j === 1 ? q + .13 : q), b.map((q, j) => j === 1 ? q + .13 : q), .95);
      if (far) { add('paint', bar(a, b, .09, BLUE2, 3)); if (i) add('paint', bar([a[0], -.2, a[2]], a, .035, CREAM, 3)); continue; }
      for (const o of [-.07, .07]) add('paint', beam([a[0], a[1], a[2] + o], [b[0], b[1], b[2] + o], .035, .17, BLUE2)); add('paint', put(k.cyl(.12, .12, .24, CREAM, 5, 0, 0, 0, Math.PI / 2), { at: a }));
      if (i && a[1] > 1.5) { add('paint', bar([a[0], -.25, a[2]], [a[0], a[1], a[2]], .028, CREAM, 5), box(.16, .3, .22, PINK2, a[0], -.3, a[2]), beam([a[0], -.42, a[2]], [a[0], -.42, a[2] - s * .5], .1, .14, CREAM2)); }
    }
    for (const [tw, dir, D] of [[UN, 1, [13.5, 26, 38.5, 51]], [US, -1, [13.5, 26, 38.5, 51]], [UN, -1, [11.5, 21.5, 31.5, 41.5]], [US, 1, [11.5, 21.5, 31.5, 41]]]) D.forEach((d, i) => {
      const a = [tw + dir * .5, 12.15 - i * .16, pv(tw)], b = [tw + dir * d, -.25, vAt(tw + dir * d)]; if (far) { add('glow', bar(a, b, .045, BULB, 3)); return; }
      add('paint', beam(a, b, .05, .15, CREAM), box(.5, .3, .26, BLUE, b[0], -.3, b[2])); string(a.map((q, j) => j === 1 ? q + .1 : q), b.map((q, j) => j === 1 ? q + .1 : q), 1.3);
    });
  }

  // ---------- eight lamp standards on each parapet
  const lineV = (L, u) => { for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]]; if ((a[0] - u) * (b[0] - u) <= 0 && Math.abs(a[0] - b[0]) > 1) return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); } return 0; };
  for (const L of [WEST, EAST]) for (const u of [-92, -74, -38, -20, 24, 44, 84, 101]) {
    const v = lineV(L, u); if (far) { add('paint', oct([[.16, 1.1], [.07, 3.7]], GREEN, u, 0, v, 4)); add('glow', oct([[.12, 3.7], [.22, 4.25], [0, 4.6]], LAMP, u, 0, v, 4)); continue; }
    add('paint', box(.56, .34, .56, CREAM, u, 1.36, v), oct([[.24, 1.5], [.24, 1.62], [.15, 1.74], [.13, 2.2], [.19, 2.26], [.19, 2.34], [.085, 2.46], [.065, 3.3], [.13, 3.42], [.13, 3.5], [.06, 3.58], [.15, 3.72], [.17, 3.76]], GREEN, u, 0, v), oct([[.195, 2.27], [.195, 2.33]], PINK, u, 0, v));
    add('glow', oct([[.15, 3.76], [.235, 4.28]], LAMP, u, 0, v)); add('paint', oct([[.24, 4.27], [.29, 4.33], [.2, 4.43], [.1, 4.56], [.05, 4.62], [.09, 4.7], [0, 4.84]], GREEN2, u, 0, v)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; add('paint', bar([u + Math.cos(a) * .155, 3.75, v + Math.sin(a) * .155], [u + Math.cos(a) * .24, 4.29, v + Math.sin(a) * .24], .012, GREEN2, 3)); if (i % 2) add('gold', oct([[.03, 4.32], [0, 4.5]], AU, u + Math.cos(a) * .26, 0, v + Math.sin(a) * .26, 4)); }
  }

  // ---------- below the deck: girders across, and the two concrete piers of 1973 at midspan
  for (let u = -96; u < 110; u += far ? 24 : 6.1) add('paint', box(.35, .5, 15, GREEN2, u, -1.72, 1.4 + (u < -20 ? -.4 : 0)));
  for (const v of [8.9, -6.4]) add('plain', shade(oct([[1.5, -7], [1.5, -2.6], [1.7, -2.2], [1.7, -1.55]], CONC, 4.6, 0, v, far ? 6 : 14), (x, y, z, c) => { if (y < -4.4) c.multiplyScalar(.55); })); add('plain', box(1.6, .7, 15, CONC, 4.6, -1.95, 1.2));

  // ---------- tollbooths, two at each end, with the notice to soldiers
  const signs = [], inv = (x, z) => [x * DX + z * DZ, -x * DZ + z * DX];
  for (const [x, z] of BOOTHS) {
    const [u, v] = inv(x, z), out = Math.sign(u), F = [], R = 1.72, face = R * Math.cos(Math.PI / 8), w = 2 * R * Math.sin(Math.PI / 8);
    if (far) { add('paint', oct([[1.85, 0], [1.85, 3]], CREAM, u, 0, v)); add('roof', oct([[2.45, 2.95], [1.7, 3.5], [.3, 4.4], [0, 5]], LEAD, u, 0, v)); continue; }
    F.push(oct([[1.95, 0], [1.95, .3], [1.82, .38]], CREAM2), oct([[1.68, .3], [1.68, 3.05]], CREAM), oct([[1.72, 2.72], [1.88, 2.8], [1.88, 2.94], [1.72, 3.02]], GREEN));
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = a + Math.PI / 8, f = (g, o = 0) => at(g, Math.sin(a) * (face + o), 0, Math.cos(a) * (face + o), a), door = i === (v > 0 ? 4 : 0);
      F.push(oct([[.13, .3], [.13, .5], [.085, .58], [.085, 2.4], [.16, 2.56], [.16, 2.66]], GREEN2, Math.sin(b) * 1.75, 0, Math.cos(b) * 1.75));
      F.push(at(plate([[0, 0], [.62, 0], [.62, -.07], [.2, -.2], [.08, -.62], [0, -.62]], .06, GREEN2), Math.sin(b) * 1.72, 2.98, Math.cos(b) * 1.72, b - Math.PI / 2)); // bracket under the eaves
      const isSign = out > 0 ? i === 2 : i === 6; if (isSign) { signs.push(put(k.card(1.02, 1.36), { at: [u + Math.sin(a) * (face + .1), 1.72, v + Math.cos(a) * (face + .1)], rot: [0, a, 0] })); F.push(f(plate([[-.56, .99], [.56, .99], [.56, 2.45], [-.56, 2.45]], .08, GREEN2), .05)); continue; }
      if (door) F.push(f(plate([[-.44, .1], [.44, .1], [.44, 2.35], [-.44, 2.35]], .07, GREEN2, [[[-.3, 1.3], [.3, 1.3], [.3, 2.2], [-.3, 2.2]]]), .02), f(plate([[-.3, .35], [.3, .35], [.3, 1.1], [-.3, 1.1]], .05, GREEN), .06));
      else F.push(f(plate([[-w / 2 + .1, .45], [w / 2 - .1, .45], [w / 2 - .1, 1.12], [-w / 2 + .1, 1.12]], .06, CREAM2, [[[-.4, .56], [.4, .56], [.4, 1.01], [-.4, 1.01]]]), .02), f(plate([[-w / 2 + .1, 1.2], [w / 2 - .1, 1.2], [w / 2 - .1, 2.55], [-w / 2 + .1, 2.55]], .07, CREAM, [[[-.42, 1.32], [-.03, 1.32], [-.03, 2.42], [-.42, 2.42]], [[.03, 1.32], [.42, 1.32], [.42, 2.42], [.03, 2.42]]]), .02));
      add('window', put(plate([[-.43, 1.3], [.43, 1.3], [.43, 2.43], [-.43, 2.43]], .02, 0x2a3438), { at: [u + Math.sin(a) * (face - .0), 0, v + Math.cos(a) * (face - .0)], rot: [0, a, 0] }));
    }
    add('paint', at(F, u, 0, v)); add('roof', oct([[1.7, 2.92], [2.42, 2.96], [2.46, 3.08], [1.95, 3.36], [1.2, 3.72], [.55, 4.12], [.3, 4.3]], LEAD, u, 0, v)); add('paint', oct([[.3, 4.26], [.34, 4.34], [.2, 4.42], [.1, 4.6], [0, 5.05]], GREEN2, u, 0, v));
  }
  if (signs.length) extra.push(k.decal(merge(signs), 384, 512, (c, w, h) => {
    c.fillStyle = '#ece7d8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#23302b'; c.lineWidth = 7; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#1b2422'; c.textAlign = 'center';
    for (const [t, y, s] of [['ALBERT BRIDGE', 78, 40], ['NOTICE', 146, 48], ['ALL TROOPS', 222, 46], ['MUST BREAK STEP', 288, 37], ['WHEN MARCHING', 352, 39], ['OVER THIS', 412, 42], ['BRIDGE', 470, 42]]) { c.font = `bold ${s}px Georgia, serif`; c.fillText(t, w / 2, y, w - 48); }
  }, { key: 'albert-notice', rough: .5 }));

  if (cards.length) { const d = k.decal(merge(cards), 512, 474, drawPanel, { key: 'albert-panel', rough: .42 }); d.mat.map.wrapS = THREE.RepeatWrapping; extra.push(d); }
  if (B.length) { const n = B.length / 3, T = new Float32Array(n * 36), r = .082, F = [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]].map(q => q.map(c => c * r * .72)), I = [0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3]; let o = 0; for (let i = 0; i < n; i++) for (const j of I) for (let c = 0; c < 3; c++) T[o++] = B[i * 3 + c] + F[j][c]; add('glow', tris(T, BULB)); } // four faces are enough for a bulb
  for (const s in S) put(S[s], { rot: [0, TURN, 0] }); for (const e of extra) put(e.geo, { rot: [0, TURN, 0] });
  return { parts: S, extra };
}
