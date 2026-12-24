// Chelsea Bridge (LCC, 1937): slim white towers on rockers, red six-sided cables, a deck that holds its own cables' pull, and gilded galleons at the corners.
// Worked in the bridge's own axes: u (x) along the deck from Chelsea to Battersea, v (z) across it (+ is upstream, west), y up; turned to the map at the end.
// The game already draws the deck (y = 0), its underside (-1.5) and a plain wall on the lines WEST and EAST: the steelwork wraps that wall.
const DX = .11338, DZ = .99355, TURN = -Math.atan2(DZ, DX), map = (u, v) => [u * DX - v * DZ, u * DZ + v * DX];
const WEST = [[-82.77, 2.88], [-34.54, 2.6], [-32.14, 4.55], [-30.2, 2.55], [73.3, 2.27], [75.38, 4.67], [77.8, 2.21], [122.34, 1.18]];
const EAST = [[121.76, -24.79], [78.36, -24.22], [75.72, -27.04], [72.45, -24.2], [-29.15, -23.9], [-32.15, -26.88], [-34.95, -23.88], [-69.34, -23.69], [-82.35, -26.36]];
const TU = [-32.2, 75.55], CV = { 1: -1.15, '-1': -20.45 }; // towers and cables stand between the road and the footways
export const meta = {
  id: 'chelsea_bridge', name: 'Chelsea Bridge',
  about: 'Built with materials from across the Empire, down to timbers from British Columbia. Gilded galleons sail on its corner lamp posts.',
  kind: 'landmark',
  at: [51.4847, -0.1500],
  solid: TU.flatMap(u => [1, -1].map(s => [[-1.05, -.75], [1.05, -.75], [1.05, .75], [-1.05, .75]].map(([a, b]) => map(u + a, CV[s] + b)))),
};
const WHITE = 0xe6e6e0, WHITE2 = 0xd3d5d1, RED = 0xa82a28, RED2 = 0x8c2322, BAL = 0x8499aa, BAL2 = 0x6c8294, GRAN = 0x9d978d, GRAN2 = 0xaea89d, AU = 0xd6a53f, LAMP = 0xfff0d2, LED = 0xcfd8ee;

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
  // ---------- balustrade on both faces, and the white edge of the deck
  const cards = [];
  const drawBars = (c, w, h) => { c.fillStyle = '#56636d'; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(20,28,34,.55)'); g.addColorStop(.35, 'rgba(20,28,34,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); const n = 14; for (let i = 0; i < n; i++) { const x = (i + .5) * w / n; c.fillStyle = '#3f4b55'; c.fillRect(x + 3, 0, 8, h); c.fillStyle = css(BAL2); c.fillRect(x - 6, 0, 13, h); c.fillStyle = css(BAL); c.fillRect(x - 6, 0, 8, h); } c.fillStyle = css(BAL2); c.fillRect(0, h * .17, w, 11); c.fillStyle = css(BAL); c.fillRect(0, h * .17 - 3, w, 9); };
  function wall(L) {
    const P = [], n = Math.max(1, Math.round(L / 2.15)), p = L / n, E = L + .08;
    if (far) return [box(E, .16, .5, BAL, 0, 1.14, 0), box(E, .95, .4, BAL2, 0, .55, 0), box(E, 1.5, .3, WHITE, 0, -.82, .16), box(E, .12, .4, RED, 0, -.1, .2), box(E, .12, .4, RED, 0, -1.55, .2)];
    P.push(ext([[-.27, 1.04], [-.3, 1.12], [-.24, 1.2], [.24, 1.2], [.3, 1.12], [.27, 1.04]], E, BAL), ext([[-.16, 0], [-.3, 0], [-.3, .1], [-.2, .15], [-.16, .15]], E, BAL2), ext([[.16, 0], [.3, 0], [.3, .1], [.2, .15], [.16, .15]], E, BAL2));
    for (const s of [1, -1]) { const g = k.card(L, .92, 0, .59, .18), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * n); if (s < 0) put(g, { rot: [0, Math.PI, 0] }); cards.push(g); g.side = s; P.push(g); for (let i = 0; i <= n; i++) P.push(strip(.13, .9, .1, BAL, -L / 2 + i * p, .59, s * .18, s)); }
    P.push(ext([[-.1, -1.62], [.42, -1.62], [.42, -1.48], [.3, -1.4], [.3, -.22], [.42, -.14], [.42, 0], [.1, 0]], E, WHITE), box(E, .07, .04, RED, 0, -.07, .425), box(E, .07, .04, RED, 0, -1.55, .425));
    for (let i = 0; i <= n; i++) P.push(strip(.09, 1.18, .07, WHITE2, -L / 2 + i * p, -.81, .3)); return P;
  }
  for (const line of [WEST, EAST]) for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = put(wall(L), { at: [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], rot: [0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0] }); add('paint', g.filter(q => q.side === undefined));
    if (i && !far) add('paint', oct([[.3, 0], [.3, 1.18], [.36, 1.22], [.36, 1.3], [0, 1.38]], BAL, a[0], 0, a[1]), oct([[.46, -1.64], [.46, 0]], WHITE, a[0], 0, a[1]));
  }

  // ---------- stiffening girders under the cables, brackets that carry the footways, cross beams
  const U0 = -82.5, U1 = 122, UM = (U0 + U1) / 2, UL = U1 - U0;
  for (const s of [1, -1]) {
    const v = CV[s]; add('paint', box(UL, 1.75, .5, WHITE, UM, -2.35, v), box(UL, .13, .9, RED, UM, -3.26, v), box(UL, .1, .8, RED, UM, -1.6, v)); if (far) continue;
    for (let u = U0 + 2.7; u < U1; u += 5.39) { const w = Math.abs((s > 0 ? 2.4 : -24) - v); add('paint', put(plate(s > 0 ? [[-w, -1.55], [-w, -1.75], [-.2, -2.9], [-.2, -1.55]] : [[w, -1.55], [.2, -1.55], [.2, -2.9], [w, -1.75]], .16, WHITE2), { at: [u, 0, v], rot: [0, Math.PI / 2, 0] }), box(.12, 1.6, .7, WHITE2, u + 2.7, -2.35, v)); }
  }
  for (let u = U0 + 2.7; u < U1; u += far ? 27 : 5.39) add('paint', box(.3, .9, 19, WHITE2, u, -1.95, -10.8));

  // ---------- granite piers, right across the river bed under each pair of towers
  for (const [i, u] of TU.entries()) {
    const h = 2.75, a = i ? 5.3 : 5.2, b = i ? -27.7 : -27.5, P = o => [[u - h - o, 1.6], [u - .5, a + o], [u + .5, a + o], [u + h + o, 1.6], [u + h + o, -23.4], [u + .5, b - o], [u - .5, b - o], [u - h - o, -23.4]];
    add('stone', tide(prism(P(0), -7, -2.0, GRAN)), tide(prism(P(.35), -7, -4.9, GRAN))); if (!far) add('stone', prism(P(.22), -2.3, -1.98, GRAN2), prism(P(.12), -2.0, -1.62, GRAN2)); else add('stone', prism(P(.15), -2.1, -1.62, GRAN2));
  }

  // ---------- towers. A cross-shaped steel leg, tapering, with red edges, standing on a rocker; no beam joins the pair
  const TOP = 13.7, frus = (w0, d0, y0, w1, d1, y1, hex) => { const A = [[-w0, -d0], [w0, -d0], [w0, d0], [-w0, d0]], B = [[-w1, -d1], [w1, -d1], [w1, d1], [-w1, d1]]; return quads([...A.map((p, i) => { const j = (i + 1) % 4; return [[A[j][0], y0, A[j][1]], [p[0], y0, p[1]], [B[i][0], y1, B[i][1]], [B[j][0], y1, B[j][1]]]; }), [[-w1, y1, d1], [w1, y1, d1], [w1, y1, -d1], [-w1, y1, -d1]]], hex); };
  const T = {}, ta = (s, ...g) => { (T[s] ??= []).push(...g.flat(4)); };
  if (far) { ta('stone', box(2.1, .75, 1.5, GRAN2, 0, .37, 0)); ta('paint', frus(.68, .52, .7, .46, .42, 13.2, WHITE), box(1.5, 1, 1, WHITE, 0, 13.7, 0), box(1.6, .16, 1.1, RED, 0, 13.1, 0)); ta('glow', box(.2, 12, .02, LED, 0, 7, -.54), box(.2, 12, .02, LED, 0, 7, .54)); }
  else {
    ta('stone', box(2.1, .5, 1.5, GRAN, 0, .25, 0), frus(1.05, .75, .5, .92, .62, .68, GRAN2)); ta('paint', box(1.62, .1, 1.1, RED2, 0, .73, 0), put(k.cyl(.2, .2, 1.05, RED, 12, 0, 0, 0, Math.PI / 2), { at: [0, .92, 0] }), box(1.66, .16, 1.14, RED, 0, 1.12, 0));
    ta('paint', frus(.74, .36, 1.2, .5, .29, 12.9, WHITE), frus(.44, .54, 1.2, .3, .43, 12.9, WHITE)); // cross-shaped plan
    for (const y of [1.2, 4.9, 8.8, 12.35]) { const t = (y - 1.2) / 11.7, a = .74 - .24 * t, b = .54 - .11 * t; ta('paint', box(a * 2 + .1, y > 1.3 && y < 12 ? .16 : .3, .8 - .12 * t, WHITE2, 0, y + .14, 0), box(.98 - .28 * t, y > 1.3 && y < 12 ? .16 : .3, b * 2 + .1, WHITE2, 0, y + .14, 0)); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) ta('paint', bar([x * .745, 1.3, z * .365], [x * .505, 12.8, z * .295], .028, RED, 4), bar([x * .445, 1.3, z * .545], [x * .305, 12.8, z * .435], .028, RED, 4));
    for (const z of [-1, 1]) { ta('glow', bar([0, 1.6, z * .56], [0, 12.3, z * .455], .035, LED, 4)); for (const x of [-1, 1]) ta('glow', bar([x * .52, 1.6, z * .42], [x * .37, 12.3, z * .345], .025, LED, 4)); } // light strips run up the faces and the inner corners
    // saddle housing over the cable
    ta('paint', box(1.5, .16, 1.06, RED, 0, 12.98, 0), plate([[-.68, 13.05], [.68, 13.05], [.74, 13.5], [.62, 14.05], [.36, 14.42], [0, 14.55], [-.36, 14.42], [-.62, 14.05], [-.74, 13.5]], .92, WHITE), plate([[-.5, 13.25], [.5, 13.25], [.54, 13.55], [.44, 13.95], [.24, 14.2], [0, 14.28], [-.24, 14.2], [-.44, 13.95], [-.54, 13.55]], .98, WHITE2), box(.16, 1.5, 1.02, RED, 0, 13.82, 0), box(.5, .12, 1.1, WHITE, 0, 14.6, 0));
  }
  for (const u of TU) for (const s of [1, -1]) for (const q in T) add(q, T[q].map(g => g.clone().translate(u, 0, CV[s])));

  // ---------- cables, clamps, hangers
  const MID = (TU[0] + TU[1]) / 2, HALF = (TU[1] - TU[0]) / 2, LOW = 2.45, N = far ? 12 : 20, SN = far ? 5 : 9, E0 = -79.6, E1 = 119.2;
  const side = (end, tw, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [end + (tw - end) * t, .35 + (TOP - .35) * (t * .72 + t * t * .28)]; });
  for (const s of [1, -1]) for (const P of [Array.from({ length: N + 1 }, (_, i) => { const u = TU[0] + 2 * HALF * i / N; return [u, LOW + (TOP - LOW) * ((u - MID) / HALF) ** 2]; }), side(E0, TU[0], SN), side(E1, TU[1], SN)]) for (let i = 0; i < P.length - 1; i++) {
    const a = [...P[i], CV[s]], b = [...P[i + 1], CV[s]]; add('paint', bar(a, b, far ? .2 : .165, RED, far ? 4 : 6)); if (far) add('glow', bar([a[0], a[1] + .22, a[2]], [b[0], b[1] + .22, b[2]], .03, LED, 3)); else for (const z of [-.15, .15]) add('glow', bar([a[0], a[1] - .1, a[2] + z], [b[0], b[1] - .1, b[2] + z], .024, LED, 3));
    if (!i || a[1] < 1.2) { if (!i && Math.abs(a[0] - MID) > HALF + 5 && !far) add('paint', frus(.75, .3, 0, .45, .26, .55, WHITE).translate(a[0], 0, a[2]), box(1.7, .1, .8, RED, a[0], .05, a[2])); continue; }
    if (far) { if (i % 2) add('paint', bar([a[0], 0, a[2]], a, .05, WHITE, 3)); continue; }
    const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), e = q => [a[0] + d[0] / l * q, a[1] + d[1] / l * q, a[2]]; add('paint', bar(e(-.3), e(.3), .225, WHITE, 6)); for (const x of [-.16, .16]) add('paint', bar([a[0] + x, .5, a[2]], [a[0] + x, a[1] - .1, a[2]], .032, WHITE, 5)); add('paint', box(.6, .12, .34, RED, a[0], .52, a[2]), box(.5, .46, .24, WHITE, a[0], .24, a[2]), box(.66, .06, .42, WHITE2, a[0], .03, a[2]));
  }

  // ---------- five plain lamp posts on each side, arms swooping out over the road
  for (const s of [1, -1]) for (const u of [-58.8, -5.1, 21.7, 48.5, 100.1]) {
    const v = CV[s] + s * .55, o = -s; if (far) { add('paint', bar([u, 0, v], [u, 7, v], .09, WHITE, 4)); add('glow', box(.4, .14, .7, LAMP, u, 7, v + o * 1.7)); continue; }
    const arm = [[u, 5.1, v], [u, 6.2, v + o * .35], [u, 6.95, v + o * 1.05], [u, 7.05, v + o * 1.8]], cv = new THREE.CatmullRomCurve3(arm.map(V));
    add('paint', oct([[.24, 0], [.24, .12], [.17, .2], [.15, 1.1], [.18, 1.16], [.1, 1.3], [.075, 6.2], [.1, 6.3], [.05, 6.5], [0, 6.75]], WHITE, u, 0, v), oct([[.185, 1.1], [.185, 1.18]], RED, u, 0, v), k.tube(arm, .045, WHITE, 10, 5), box(.36, .12, .86, WHITE2, u, 7.06, v + o * 2.05)); add('glow', box(.28, .05, .7, LAMP, u, 6.985, v + o * 2.05));
    for (let i = 0; i < 5; i++) { const q = cv.getPoint(.28 + i * .14); add('glow', box(.1, .07, .07, LAMP, u, q.y - .04, q.z + o * .03)); }
  }

  // ---------- the four corner posts: two lamps on arms, a shield on either face, and a golden galleon under full sail
  const shields = [], galleon = () => {
    const G = [], hull = [[-.72, .34], [-.52, 0], [.42, 0], [.62, .2], [.9, .42], [.5, .4], [.42, .27], [-.3, .27], [-.36, .5], [-.74, .56]], sail = (x, y, w, h, z = 0) => { const n = 4, Q = []; for (let i = 0; i < n; i++) { const f = t => [x + .2 * Math.sin(t * Math.PI) * h / .5, y - h / 2 + h * t], [a, b] = f(i / n), [c, d] = f((i + 1) / n), e = w / 2 * (1 - .22 * i / n), g = w / 2 * (1 - .22 * (i + 1) / n); Q.push([[a, b, z + e], [a, b, z - e], [c, d, z - g], [c, d, z + g]], [[a - .02, b, z - e], [a - .02, b, z + e], [c - .02, d, z + g], [c - .02, d, z - g]]); } return quads(Q, AU); };
    G.push(plate(hull, .3, AU), plate(hull.map(([x, y]) => [x * .94, y * .8 - .02]), .42, AU)); for (const [x, h] of [[-.42, .95], [.02, 1.35], [.42, 1.05]]) G.push(bar([x, .3, 0], [x, .3 + h, 0], .022, AU, 4), [sail(0, .3 + h * .4, .78, h * .44), sail(0, .3 + h * .8, .56, h * .32)].map(q => q.rotateY(.95).translate(x, 0, 0)), plate([[0, 0], [0, .1], [-.24, .06]], .02, AU).translate(x, .3 + h - .02, 0)); G.push(bar([.7, .36, 0], [1.12, .62, 0], .018, AU, 4));
    for (let i = 0; i < 3; i++) G.push(k.tube([[-.75 + i * .5, -.02, 0], [-.62 + i * .5, -.12, 0], [-.45 + i * .5, -.02, 0], [-.25 + i * .5, -.1, 0]], .045, AU, 5, 4)); return G; // on curling waves
  };
  for (const [u, v, own] of [[-83.25, 2.95, 1], [-82.9, -26.5, 2], [122.85, 1.1, 3], [122.3, -24.9, 3]]) {
    const o = Math.sign(u); if (far) { add('stone', box(1.2, 1.7, 1.2, GRAN2, u, .85, v)); add('paint', oct([[.28, 1.7], [.2, 5]], WHITE, u, 0, v, 4), box(.24, 1.1, .8, RED, u, 5.5, v), box(.08, .08, 2.6, WHITE, u, 4.7, v)); add('gold', plate([[-.7, 6.5], [.7, 6.4], [.4, 7.9], [-.5, 7.6]], .3, AU).translate(u, 0, v)); for (const z of [-1.2, 1.2]) add('glow', oct([[.12, 3.9], [.24, 4.5]], LAMP, u, 0, v + z, 4)); continue; }
    add('stone', tide(box(1.36, 7.2, 1.36, GRAN, u, -3.6, v)), box(1.5, .3, 1.5, GRAN, u, .15, v), box(1.24, 1.2, 1.24, GRAN2, u, .85, v), box(1.42, .18, 1.42, GRAN2, u, 1.5, v), frus(.62, .62, 1.59, .4, .4, 1.8, GRAN2).translate(u, 0, v));
    add('paint', oct([[.36, 1.78], [.36, 2.0], [.27, 2.12], [.25, 2.9], [.3, 2.96], [.3, 3.08], [.2, 3.2], [.16, 4.55], [.24, 4.7], [.24, 4.84], [.14, 4.96], [.14, 6.1], [.3, 6.24], [.36, 6.34], [.36, 6.44], [.1, 6.5]], WHITE, u, 0, v, 6), oct([[.31, 2.97], [.31, 3.07]], RED, u, 0, v, 6), oct([[.37, 6.35], [.37, 6.43]], RED, u, 0, v, 6)); add('gold', oct([[.245, 4.73], [.255, 4.77], [.245, 4.81]], AU, u, 0, v, 6));
    for (const s of [-1, 1]) { add('paint', k.tube([[u, 4.1, v + s * .1], [u, 4.35, v + s * .5], [u, 4.85, v + s * .95], [u, 4.92, v + s * 1.25]], .045, WHITE, 9, 5), k.tube([[u, 4.78, v + s * .18], [u, 4.95, v + s * .55], [u, 4.78, v + s * .75], [u, 4.62, v + s * .6]], .028, RED, 7, 4), oct([[.05, 4.95], [.12, 4.86], [.3, 4.68], [.3, 4.6]], WHITE2, u, 0, v + s * 1.25, 6)); add('glow', oct([[.02, 3.92], [.13, 3.96], [.25, 4.6]], LAMP, u, 0, v + s * 1.25, 6)); add('gold', oct([[0, 3.8], [.05, 3.87], [0, 3.95]], AU, u, 0, v + s * 1.25, 4)); }
    const sh = [[0, -.62], [.34, -.38], [.48, 0], [.48, .5], [-.48, .5], [-.48, 0], [-.34, -.38]]; add('gold', at(plate(sh.map(p => p.map(q => q * 1.12)), .34, AU), u, 5.55, v, Math.PI / 2));
    for (const [d, art] of [[o, 0], [-o, own]]) { const g = face(sh, 0xffffff), P = g.attributes.position, U = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { U[i * 2] = (art + .5 + P.getX(i) / .96 * .94) / 4; U[i * 2 + 1] = (P.getY(i) + .64) / 1.16; } g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); shields.push(put(g, { at: [u + d * .18, 5.55, v], rot: [0, d * Math.PI / 2, 0] })); }
    add('gold', put(galleon(), { at: [u, 6.6, v], rot: [0, Math.PI / 2 * (v > -10 ? -1 : 1), 0], scale: 1.25 }));
  }
  if (shields.length) extra.push(k.decal(k.merge(shields), 1024, 320, (c, w, h) => {
    const Q = w / 4, B = '#27509a', R = '#a3201f', G = '#d9a83c', W = '#eeeadf', rose = (x, y, r) => { c.fillStyle = R; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + Math.cos(i * 1.2566 - 1.57) * r * .62, y + Math.sin(i * 1.2566 - 1.57) * r * .62, r * .45, 0, 7); c.fill(); } c.fillStyle = W; c.beginPath(); c.arc(x, y, r * .5, 0, 7); c.fill(); c.fillStyle = G; c.beginPath(); c.arc(x, y, r * .2, 0, 7); c.fill(); };
    const beast = (x, y, s, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 26 * s, 13 * s, 0, 0, 7); c.fill(); c.beginPath(); c.arc(x - 26 * s, y - 13 * s, 10 * s, 0, 7); c.fill(); for (const d of [-18, -8, 10, 20]) c.fillRect(x + d * s, y, 6 * s, 28 * s); c.lineWidth = 5 * s; c.strokeStyle = col; c.beginPath(); c.moveTo(x + 24 * s, y - 2); c.quadraticCurveTo(x + 44 * s, y - 8 * s, x + 34 * s, y - 28 * s); c.stroke(); };
    // London County Council: the lion of England on St George's cross, over the waves of the Thames
    c.fillStyle = W; c.fillRect(0, 0, Q, h); c.fillStyle = R; c.fillRect(0, 48, Q, 34); c.fillRect(Q / 2 - 17, 0, 34, 130); beast(Q / 2, 60, 1, G); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? W : B; c.beginPath(); c.moveTo(0, 130 + i * 22); for (let x = 0; x <= Q; x += 8) c.lineTo(x, 130 + i * 22 + Math.sin(x / Q * 19) * 7); c.lineTo(Q, h); c.lineTo(0, h); c.fill(); }
    // Chelsea: a white cross with a crozier between four beasts
    c.save(); c.translate(Q, 0); c.fillStyle = R; c.fillRect(0, 0, Q, h); c.fillStyle = W; c.fillRect(Q / 2 - 20, 0, 40, h); c.fillRect(0, 110, Q, 40); c.strokeStyle = G; c.lineWidth = 9; c.beginPath(); c.moveTo(Q / 2, 270); c.lineTo(Q / 2, 66); c.arc(Q / 2 + 15, 66, 15, Math.PI, 7.5); c.stroke(); beast(66, 58, .95, W); beast(Q - 58, 58, .95, G); beast(76, 192, .8, G); beast(Q - 62, 192, .8, W); c.restore();
    // Westminster: portcullis under two roses
    c.save(); c.translate(Q * 2, 0); c.fillStyle = B; c.fillRect(0, 0, Q, h); c.fillStyle = G; c.fillRect(0, 0, Q, 92); rose(62, 48, 32); rose(Q - 62, 48, 32); c.fillStyle = B; c.fillRect(Q / 2 - 26, 0, 52, 92); c.strokeStyle = G; c.lineWidth = 9; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(68 + i * 30, 118); c.lineTo(68 + i * 30, 240); c.stroke(); } for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(58, 126 + i * 30); c.lineTo(Q - 58, 126 + i * 30); c.stroke(); } c.restore();
    // Battersea: the dove of peace
    c.save(); c.translate(Q * 3, 0); c.fillStyle = B; c.fillRect(0, 0, Q, h); c.fillStyle = W; c.beginPath(); c.ellipse(Q / 2, 150, 52, 27, .15, 0, 7); c.fill(); c.beginPath(); c.arc(Q / 2 - 52, 122, 18, 0, 7); c.fill(); c.beginPath(); c.moveTo(Q / 2 - 22, 136); c.quadraticCurveTo(Q / 2 - 12, 40, Q / 2 + 60, 36); c.quadraticCurveTo(Q / 2 + 40, 96, Q / 2 + 34, 142); c.fill(); c.beginPath(); c.moveTo(Q / 2 + 38, 146); c.lineTo(Q / 2 + 98, 146); c.lineTo(Q / 2 + 84, 184); c.fill(); c.strokeStyle = '#4c8a4a'; c.lineWidth = 7; c.beginPath(); c.moveTo(Q / 2 - 68, 128); c.lineTo(Q / 2 - 84, 184); c.stroke(); c.fillStyle = '#4c8a4a'; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { c.beginPath(); c.ellipse(Q / 2 - 72 - i * 4 + s * 11, 142 + i * 12, 10, 5, s * .5, 0, 7); c.fill(); } c.restore();
  }, { key: 'chelsea-shields', rough: .45 }));
  if (cards.length) { const d = k.decal(k.merge(cards), 512, 220, drawBars, { key: 'chelsea-bars', rough: .45 }); d.mat.map.wrapS = THREE.RepeatWrapping; extra.push(d); }
  for (const s in S) put(S[s], { rot: [0, TURN, 0] }); for (const e of extra) put(e.geo, { rot: [0, TURN, 0] });
  return { parts: S, extra };
}
