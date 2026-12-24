// Three towers of the City cluster on their true footprints: 22 Bishopsgate, Tower 42, The Scalpel.
// Everything glass is laid pane by pane by facade(): a flat outline in space is cut into storeys and bays, each pane a hair out of true so it catches its own bit of sky.
export const meta = {
  id: 'city_towers', name: 'Towers of the City',
  about: 'Seen from above, Tower 42’s three leaves echo the old NatWest logo; it was Britain’s tallest building from 1980 to 1990.',
  kind: 'landmark',
  at: [51.5145, -0.0830],
  replaces: [29776, 29777, 29778, 29779, 29780, 27875, 27876, 27877, 27878, 29528, 29529, 29530, 29531, 29532],
};
const FL = 3.9; // storey height; the shared curtain material draws its floor lines on the same module
// ---------- footprints from the map: [ring, from, to]
const B22 = [
  [[[-40.8, 29.7], [-29, 12.3], [-26, 10.5], [9.8, -11.4], [20.2, -4.5], [9.6, 11.8], [-27, 33.4], [-38, 31.3]], 0, 278],
  [[[-27, 33.4], [9.6, 11.8], [20.2, -4.5], [9.8, -11.4], [-26, 10.5], [-14.8, -7.4], [-11.5, -9.3], [21.3, -28.2], [23.5, -29.4], [32, -23.9], [29.7, -5.6], [19.5, 10.8], [10.8, 23.7], [-12.9, 37.3], [-24.7, 34.8]], 0, 260],
  [[[-12.9, 37.3], [10.8, 23.7], [19.5, 10.8], [16.6, 26.4], [10.6, 35.2], [-.3, 41.4], [-10.6, 39.1]], 0, 212],
  [[[-11.5, -9.3], [.9, -27], [12.8, -34.3], [21.3, -28.2]], 0, 220],
  [[[29.7, -5.6], [32, -23.9], [34.1, -25], [43, -19], [36.3, -9.1]], 11.7, 260],
];
const T42 = [
  [[[-67.8, -81], [-65.8, -85.3], [-53.5, -87.6], [-49.6, -83.7], [-44.1, -84.5], [-41.4, -80.7], [-44.9, -68], [-49.7, -67.2], [-52.9, -61.6], [-58.1, -61.5], [-66.1, -71.4], [-64.8, -75.9]], 0, 183],
  [[[-72.3, -67], [-70.1, -70.3], [-66.1, -71.4], [-58.1, -61.5], [-52.9, -61.6], [-49.7, -67.2], [-44.9, -68], [-43, -64.1], [-43.2, -62.2], [-47.8, -55], [-50.2, -52.2], [-59.4, -51.8], [-60.8, -52.7]], 25, 156],
  [[[-77.2, -81], [-77, -82.9], [-73.2, -91.1], [-71.2, -92.2], [-55.4, -95.4], [-53.6, -94.2], [-52, -91.2], [-53.5, -87.6], [-65.8, -85.3], [-67.8, -81], [-64.8, -75.9], [-66.1, -71.4], [-70.1, -70.3], [-72.8, -72.4]], 20, 168],
  [[[-53.5, -87.6], [-52, -91.2], [-49.9, -91.4], [-48.5, -92.6], [-38.4, -91.9], [-36.7, -90.9], [-32.7, -84.6], [-32.3, -82.9], [-37.6, -66], [-39.4, -64.6], [-43, -64.1], [-44.9, -68], [-41.4, -80.7], [-44.1, -84.5], [-49.6, -83.7]], 30, 162],
];
// The Scalpel: corners of a sharp convex solid; its folds are simply the edges of the hull
const SC = [[98.3, 0, 120.6], [152.7, 0, 121.6], [156.2, 0, 165], [128.4, 0, 165], [151.6, 190, 123], [122.5, 146, 133], [144.1, 152, 163.9], [155.8, 166, 163.8]];

// Office glass, near and far alike: the shared `curtain` cladding by day, but at night it has rooms: warm and cool lamps, brighter at the
// ceiling, some floors gone home. lob = height of the lit lobby, share = how much of the building is still at work.
let office = null;
function officeGlass(k, lob, share) {
  if (office) return office; const base = k.materials().curtain, m = office = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: base.roughness, metalness: base.metalness });
  m.onBeforeCompile = s => { base.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('float fl = fract(kP.y / 3.9)', `float fl = kP.y < ${lob.toFixed(2)} ? .5 : fract(kP.y / 3.9)`).replace('.85 + kh(', '.93 + kh(').replace('* .3 * vv', '* .14 * vv')
    .replace(/if \(uNight > \.05\) \{[^]*?uNight; \}/, `if (uNight > .05) { vec3 q = vec3(kP.x * .33, kP.y / 3.9, kP.z * .33), c = floor(q), g = floor(vec3(kP.x * .085, c.y, kP.z * .085)); float h = kh(c), v = fract(q.y), a = h * .3 + kh(vec3(c.y, 4., 1.)) * .32 + kh(g + 7.) * .38; vec3 lamp = mix(vec3(1., .74, .42), vec3(.82, .92, 1.), step(.7, kh(g + 3.)));
      if (kP.y < ${lob.toFixed(2)}) totalEmissiveRadiance += vec3(1., .74, .46) * (.1 + .24 * smoothstep(0., 1., kP.y / ${Math.max(lob, .01).toFixed(2)})) * uNight; else totalEmissiveRadiance += lamp * step(${(1 - share).toFixed(2)}, a) * (1. - smoothstep(.84, .9, v)) * (.2 + .8 * smoothstep(.1, .8, v)) * (.2 + h * .3) * uNight; }`); };
  m.customProgramCacheKey = () => 'office' + lob + '/' + share; m.name = 'office'; return m;
}

export function build(k, detail) {
  const { THREE, box, cyl, rod, prism, hash } = k, far = detail > 0, V = (...a) => new THREE.Vector3(...a), col = new THREE.Color(), tmp = new THREE.Color();
  const B = {}, P = {}, one = (s, ...g) => (P[s] ??= []).push(...g.flat(4).filter(Boolean));
  const tri = (s, a, b, c, n, h, f = 1) => { const q = B[s] ??= { p: [], n: [], c: [] }; col.set(h).multiplyScalar(f); for (const v of [a, b, c]) { q.p.push(v.x, v.y, v.z); q.n.push(n.x, n.y, n.z); q.c.push(col.r, col.g, col.b); } };
  const quad = (s, a, b, c, d, n, h, f) => { tri(s, a, b, c, n, h, f); tri(s, a, c, d, n, h, f); };
  /** A raised strip from a to b on a surface with normal n: w wide, d proud. Front and two flanks only. */
  const strip = (s, a, b, n, w, d, h, f) => { const t = b.clone().sub(a).normalize().cross(n).normalize(), A = t.clone().multiplyScalar(w / 2), N = n.clone().multiplyScalar(d), p = [a.clone().add(A), a.clone().sub(A), b.clone().sub(A), b.clone().add(A)], q = p.map(v => v.clone().add(N)), m = t.clone().negate(); quad(s, q[0], q[3], q[2], q[1], n, h, f); quad(s, p[0], p[3], q[3], q[0], t, h, f); quad(s, q[1], q[2], p[2], p[1], m, h, f); };
  const cut = (poly, i, lim, keepLess) => { const o = [], g = p => keepLess ? lim - p[i] : p[i] - lim; for (let j = 0; j < poly.length; j++) { const a = poly[j], b = poly[(j + 1) % poly.length], x = g(a), y = g(b); if (x >= 0) o.push(a); if ((x > 0 && y < 0) || (x < 0 && y > 0)) { const t = x / (x - y); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
  /** Glaze a flat convex outline (points counter-clockwise from outside). st: {bay, hex, tone, wob, fin:{w,d,hex,every}, floor:{h,d,hex}, band(row)->{hex}, lobby} */
  const facade = (pts, st, seed) => {
    const n = V(0, 0, 0); for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; n.x += (a.y - b.y) * (a.z + b.z); n.y += (a.z - b.z) * (a.x + b.x); n.z += (a.x - b.x) * (a.y + b.y); } n.normalize();
    const u = V(0, 1, 0).cross(n).normalize(), v = n.clone().cross(u), o = pts[0], at = (a, y) => { const d = (y - o.y) / v.y; return V(o.x + u.x * a + v.x * d, y, o.z + u.z * a + v.z * d); };
    const poly = pts.map(p => [(p.x - o.x) * u.x + (p.z - o.z) * u.z, p.y]), xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const lob = st.lobby || 0, up = far ? 4 : 1, tone = st.tone ?? 1, m = V(0, 0, 0);
    const lay = (ya, yb, dy, bay, lobby) => { const w = x1 - x0, nb = Math.max(1, Math.round(w / bay)), bw = w / nb;
      for (let r = Math.floor(ya / dy + 1e-6); r * dy < yb - .01; r++) { const lo = Math.max(ya, r * dy), hi = Math.min(yb, (r + 1) * dy); if (hi - lo < .02) continue; const rowP = cut(cut(poly, 1, lo, false), 1, hi, true); if (rowP.length < 3) continue; const band = !lobby && st.band?.(r * up);
        for (let c = 0; c < nb; c++) { const cell = cut(cut(rowP, 0, x0 + c * bw, false), 0, x0 + (c + 1) * bw, true); if (cell.length < 3) continue; const h = hash(c + seed * 31, r + seed * 7), h2 = hash(r * 3 + seed, c * 5 + 2), W = far ? 0 : (st.wob ?? .02);
          m.copy(n).addScaledVector(u, (h - .5) * W).addScaledVector(v, (h2 - .5) * W).normalize(); const q = cell.map(p => at(p[0], p[1])), hex = lobby ? st.lobbyHex : band ? band : st.hex, f = lobby || band ? 1 : tone * (far ? 1 : .97 + h * .1) * (!far && h2 > .95 ? 1.18 : 1);
          for (let i = 1; i < q.length - 1; i++) tri(band ? 'matte' : st.dark === 1 ? 'glass' : 'office', q[0], q[i], q[i + 1], m, hex, f); } }
      return { nb, bw }; };
    const run = (x, ya, yb) => { const e = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; if ((a[0] <= x && b[0] > x) || (b[0] <= x && a[0] > x)) e.push(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } if (e.length < 2) return null; const lo = Math.max(ya, Math.min(...e)), hi = Math.min(yb, Math.max(...e)); return hi - lo > .3 ? [at(x, lo), at(x, hi)] : null; };
    const across = y => { const e = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) e.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } return e.length < 2 ? null : [at(Math.max(...e), y), at(Math.min(...e), y)]; };
    const fins = (g, F, ya, yb) => { const ev = F.every || 1; for (let c = 0; c <= g.nb; c += ev) { const x = Math.min(x1 - .02, Math.max(x0 + .02, x0 + c * g.bw)), s = run(x, ya, yb); if (s) strip(F.slot || 'metal', s[0], s[1], n, F.w, F.d, F.hex, .92 + hash(c, seed) * .16); } };
    const yl = Math.max(y0, lob); if (lob > y0) { const g = lay(y0, Math.min(lob, y1), lob, far ? 6 : 3, true); if (!far) { fins(g, { w: .22, d: .55, hex: st.lobbyFin || 0xb9c0c5 }, y0, lob); for (const y of [lob * .36]) { const s = across(y); if (s && y > y0) { strip('metal', s[0], s[1], n, .14, .2, 0xaab2b8); } } for (const [y, h, c] of [[lob * .36 - .42, .5, 0x6e6152], [lob - 1.15, 1.1, 0x665a4c], [lob - 2.3, .5, 0x37322c]]) { const s = across(y); if (s) strip('glow', s[0], s[1], n, h, .03, c); } } const s = across(lob); if (s) strip('metal', s[0], s[1], n, .7, .6, 0xc4cbd0); }
    if (y1 > yl) { const g = lay(yl, y1, FL * up, far ? st.farBay || 9 : st.bay, false); if (st.fin && !far) fins(g, st.fin, yl, y1); if (far && st.farFin) fins({ nb: Math.max(1, Math.round((x1 - x0) / st.farFin.p)), bw: (x1 - x0) / Math.max(1, Math.round((x1 - x0) / st.farFin.p)) }, st.farFin, yl, y1);
      if (st.floor && !far) for (let r = Math.ceil(yl / FL + .01); r * FL < y1 - .3; r++) { const s = across(r * FL); if (s && s[0].distanceTo(s[1]) > .4) strip('plain', s[0], s[1], n, st.floor.h, st.floor.d, st.floor.hex); } }
    return n;
  };
  const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  /** Glaze a cluster of adjoining prisms: only what shows, never the party walls. f(n, len, part) returns the style; done(p, q, n, lo, hi) gets each exposed wall. */
  const cluster = (parts, f, seed, done) => parts.forEach(([ring, a, b], pi) => {
    const area = ring.reduce((t, p, i) => { const q = ring[(i + 1) % ring.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0), R = area > 0 ? ring : [...ring].reverse();
    R.forEach((p, i) => { const q = R[(i + 1) % R.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = V((q[1] - p[1]) / L, 0, -(q[0] - p[0]) / L), mx = (p[0] + q[0]) / 2 + n.x * .4, mz = (p[1] + q[1]) / 2 + n.z * .4; let gaps = [[a, b]];
      parts.forEach(([r2, c, d], j) => { if (j !== pi && inside(r2, mx, mz)) gaps = gaps.flatMap(([l, h]) => [[l, Math.min(h, c)], [Math.max(l, d), h]].filter(g => g[1] - g[0] > .05)); });
      for (const [l, h] of gaps) { facade([V(q[0], l, q[1]), V(p[0], l, p[1]), V(p[0], h, p[1]), V(q[0], h, q[1])], f(n, L, pi, i), seed + pi * 17 + i); done?.(p, q, n, l, h, pi); } });
  });
  const cope = (ring, y, hex, w = .5, h = .7) => { ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); one('metal', box(L + w * .6, h, w, hex, (p[0] + q[0]) / 2, y + h * .3, (p[1] + q[1]) / 2, 0, -Math.atan2(q[1] - p[1], q[0] - p[0]))); }); };
  const beacon = (x, y, z) => one('signal', cyl(.28, .28, .6, 0xff2a18, 6, x, y + .3, z));

  // ---------- 22 Bishopsgate: broad, calm, pale blue, twenty-odd flat facets
  const edgeSeen = new Set();
  cluster(B22, (n, L, pi) => { const sky = .5 + .5 * Math.sin(Math.atan2(n.x, n.z) * 2.3 + 1.1); return { bay: 1.5, farBay: 14, hex: 0x86a3b6, tone: .84 + sky * .3, wob: .035, lobby: pi === 4 ? 0 : 11.7, lobbyHex: 0x4c5b66, dark: .3, fin: { w: .1, d: .12, hex: 0x7d929f, slot: 'plain' }, floor: { h: .4, d: .08, hex: 0x869ba8 }, band: r => [22, 23, 46, 47].includes(r) && !far ? 0x74889a : null }; }, 3, (p, q, n, l, h) => {
    // a dark shadow gap with a slim bright bead down every fold
    const key = p.map(v => v.toFixed(1)) + '|' + l; if (edgeSeen.has(key)) return; edgeSeen.add(key); one('metal', box(.42, h - l, .42, 0xb3c1c9, p[0], (l + h) / 2, p[1], 0, Math.atan2(n.x, n.z) + .4)); });
  B22.forEach(([r, a, b], i) => { one('roof', prism(r, b - .3, b - .02, 0x7b848a)); cope(r, b, 0xb7c3ca, .5, .9); if (a > 0) one('plain', prism(r, a - .35, a, 0xc9cdd0)); });
  // plant and window-cleaning cranes on the roofs
  one('metal', box(26, 3.2, 9, 0x76838c, -13, 279.4, 12.5, 0, .54), box(12, 2.4, 6, 0x848f96, 20, 261.2, -14, 0, .54));
  if (!far) { for (const [x, y, z, a] of [[-30, 278, 26, .5], [2, 278, 0, 2.2], [26, 260, -20, -.6]]) { const d = [Math.cos(a), Math.sin(a)]; one('metal', cyl(.8, 1.1, 3.4, 0xc6ccd0, 8, x, y + 1.7, z), rod([x - d[0] * 3, y + 3.4, z - d[1] * 3], [x + d[0] * 9, y + 4.2, z + d[1] * 9], .35, 0xd3d8db)); } }
  beacon(-37, 278.6, 30); beacon(17.5, 278.6, -4.5); beacon(42, 260.6, -19);
  // street edge on Bishopsgate: coloured glass wind canopies, a lit soffit, revolving doors
  if (!far) {
    const HUE = [0x2f6f9f, 0x4fa3b5, 0xd9a441, 0xc8553d, 0x7fb08a, 0x37528c, 0xe0c27a];
    for (const [a, b, s] of [[[-14.8, -7.4], [-26, 10.5], 0], [[.9, -27], [-11.5, -9.3], 1], [[-29, 12.3], [-40.8, 29.7], 2]]) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [d[1], -d[0]].map((v, i) => (i ? -d[0] : d[1])), out = n[0] < 0 ? n : n.map(v => -v), ry = -Math.atan2(d[1], d[0]), N = Math.floor(L / 1.5);
      const w = (t, o, y) => [a[0] + d[0] * t + out[0] * o, y, a[1] + d[1] * t + out[1] * o];
      for (let i = 0; i < N; i++) { const t = (i + .5) * L / N, h = hash(i, s + 4); one('paint', box(L / N - .08, .07, 2.7, HUE[Math.floor(h * 7)], ...w(t, 1.95, 5.9 + .18 * Math.sin(i * .9)), 0, ry)); if (i % 2 === 0) { const x = L / N * i + .02; one('metal', box(.1, .28, 3.1, 0xdfe4e7, ...w(x, 1.75, 5.72), 0, ry), rod(w(x, .3, 8.8), w(x, 3.1, 5.8), .035, 0xe6eaec, .035, 5)); } }
      one('glow', box(L - 1, .08, .16, 0xffe2b4, ...w(L / 2, .75, 5.5), 0, ry)); one('stone', box(L, .45, .5, 0x4b4f53, ...w(L / 2, .25, .2), 0, ry));
      for (const t of [L * .3, L * .5, L * .7]) { const c = w(t, .55, 0); one('metal', cyl(1.42, 1.42, .32, 0xd5dadd, 18, c[0], 2.75, c[2]), cyl(1.42, 1.42, .06, 0x9aa1a6, 18, c[0], .04, c[2])); one('office', cyl(1.3, 1.3, 2.5, 0x2a343b, 18, c[0], 1.35, c[2])); one('glow', cyl(.9, .9, .03, 0xffe9c8, 12, c[0], 2.57, c[2])); for (let i = 0; i < 8; i++) { const q = i / 8 * 6.283; one('metal', box(.07, 2.6, .07, 0xd5dadd, c[0] + Math.cos(q) * 1.33, 1.35, c[2] + Math.sin(q) * 1.33, 0, -q)); } }
    }
  }

  // ---------- Tower 42: bronze glass behind a pinstripe of steel, three leaves hung from one core
  const STEEL = 0xa9aba9;
  cluster(T42, (n, L, pi) => { const top = T42[pi][2]; return { bay: 1.7, farBay: 8, dark: .3, hex: pi ? 0x5a5751 : 0x625f59, tone: .85 + .3 * Math.abs(n.x), wob: .012, fin: { w: .52, d: .5, hex: STEEL }, farFin: { p: 3, w: .8, d: .5, hex: STEEL }, band: r => { const y = r * FL; return y > top - 11.5 || (pi && y < T42[pi][1] + 3) || (pi && Math.abs(y - 93) < 4) ? 0x25272a : null; } }; }, 200);
  const cx = -55, cz = -75;
  T42.forEach(([r, a, b], i) => {
    one('roof', prism(r, b - .3, b - .02, 0x6d7276)); cope(r, b, 0xd9dcde, .9, 1.5);
    if (!i) return; const lo = r.map(([x, z]) => [cx + (x - cx) * .62, cz + (z - cz) * .62]); cope(r, a - .5, 0xc9cbca, 1, 1.2); one('plain', prism(r, a - 1, a - .1, 0xb9b6ae));
    // the great concrete corbels the leaves stand on
    const ar = r.reduce((t, p, j) => { const q = r[(j + 1) % r.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0), R = ar > 0 ? r : [...r].reverse(), S = ar > 0 ? lo : [...lo].reverse();
    R.forEach((p, j) => { const j2 = (j + 1) % R.length, q = R[j2], A = V(p[0], a - 1, p[1]), C = V(q[0], a - 1, q[1]), D = V(S[j2][0], a - 11, S[j2][1]), E = V(S[j][0], a - 11, S[j][1]), nn = E.clone().sub(D).cross(C.clone().sub(D)); if (nn.length() < .1) return; nn.normalize(); if (nn.dot(V((p[1] === q[1] ? 0 : q[1] - p[1]), 0, -(q[0] - p[0]))) < 0) nn.negate(); quad('plain', D, E, A, C, nn, 0xaeaba3); });
  });
  // crown: louvred plant, lit ring, masts
  const core = T42[0][0], crown = (s, y0, y1, hex, slot) => one(slot, prism(core.map(([x, z]) => [cx + (x - cx) * s, cz + (z - cz) * s]), y0, y1, hex));
  crown(.8, 183, 187.4, 0x5d6367, 'metal'); crown(1.022, 178.2, 179.3, 0x9fd0ff, 'glow'); crown(.82, 187.4, 187.9, STEEL, 'metal');
  if (!far) { for (const [x, z, h] of [[-58, -77, 9], [-52, -73, 7], [-56, -70, 5], [-50, -80, 6]]) one('metal', rod([x, 187, z], [x, 187 + h, z], .16, 0xd8dcde, .05, 6), rod([x - .8, 190, z], [x + .8, 190, z], .05, 0xd8dcde, .05, 5)); for (let i = 0; i < 3; i++) { const [x, z, y] = [[-58, -57, 156], [-68, -88, 168], [-39, -78, 162]][i]; one('metal', box(6, 2.6, 5, 0x6a7074, x, y + 1.3, z, 0, i * 1.05)); } }
  beacon(-58, 196, -77); beacon(-34.5, 163, -83); beacon(-75, 169, -82);

  // ---------- The Scalpel: hull of nine points, a bright blade of steel along every fold
  const Q = SC.map(p => V(...p)), mid = Q.reduce((t, p) => t.add(p), V(0, 0, 0)).multiplyScalar(1 / Q.length), faces = [], known = new Set();
  for (let a = 0; a < Q.length; a++) for (let b = a + 1; b < Q.length; b++) for (let c = b + 1; c < Q.length; c++) { const n = Q[b].clone().sub(Q[a]).cross(Q[c].clone().sub(Q[a])); if (n.length() < 1) continue; n.normalize(); if (n.dot(Q[a].clone().sub(mid)) < 0) n.negate(); const ds = Q.map(p => p.clone().sub(Q[a]).dot(n)); if (ds.some(d => d > .12)) continue; const on = ds.flatMap((d, i) => d > -.12 ? [i] : []), key = on.join(); if (known.has(key)) continue; known.add(key);
    const m = on.reduce((t, i) => t.add(Q[i]), V(0, 0, 0)).multiplyScalar(1 / on.length), e1 = Q[on[0]].clone().sub(m).normalize(), e2 = n.clone().cross(e1), ang = i => { const d = Q[i].clone().sub(m); return Math.atan2(d.dot(e2), d.dot(e1)); }; faces.push({ n, ix: on.sort((i, j) => ang(i) - ang(j)) }); }
  const folds = new Map(); faces.forEach((f, fi) => { if (f.n.y < -.9) return; const steep = f.n.y < .62, tone = [.78, 1.16, .92, 1.3, .84, 1.08, 1.2, .9, 1][fi % 9];
    facade(f.ix.map(i => Q[i]), { bay: 1.5, farBay: 14, hex: steep ? 0x6d8da6 : 0x8b9aa5, tone, wob: .03, lobby: 11.7, lobbyHex: 0x46545f, lobbyFin: 0xd7dde1, dark: steep ? .3 : 1, fin: { w: .11, d: .14, hex: 0x748b9b, slot: 'plain' }, floor: { h: .34, d: .08, hex: 0x748b9b } }, 500 + fi * 13);
    f.ix.forEach((i, j) => { const l = f.ix[(j + 1) % f.ix.length], key = Math.min(i, l) + '-' + Math.max(i, l), o = folds.get(key); if (o) o.n.add(f.n); else folds.set(key, { i, l, n: f.n.clone() }); }); });
  for (const { i, l, n } of folds.values()) if (Q[i].y + Q[l].y > 1) strip('metal', Q[i], Q[l], n.normalize(), 1.5, .42, 0xf0f4f6);
  beacon(151.6, 189.9, 123);
  // its low neighbour wing
  cluster([[[[152.7, 121.6], [161.1, 122.6], [156.8, 150.8], [156.5, 157.4], [155.6, 157.4]], 0, 47]], () => ({ bay: 1.5, farBay: 10, hex: 0x6a7f8e, fin: { w: .2, d: .35, hex: 0xc3cbd0 }, lobby: 7.8, lobbyHex: 0x46545f }), 900);
  const wing = [[152.7, 121.6], [161.1, 122.6], [156.8, 150.8], [156.5, 157.4], [155.6, 157.4]]; one('roof', prism(wing, 46.7, 46.98, 0x7b848a)); cope(wing, 47, 0xc3cbd0);

  const parts = {}; for (const [s, q] of Object.entries(B)) { const g = new THREE.BufferGeometry(); for (const [n, a] of [['position', q.p], ['normal', q.n], ['color', q.c]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.p.length / 3 * 2), 2)); one(s, g); }
  const { office: glass, ...rest } = P; Object.assign(parts, rest); return { parts, extra: glass ? [{ geo: k.merge(glass), mat: officeGlass(k, 11.7, .5) }] : [] };
}
