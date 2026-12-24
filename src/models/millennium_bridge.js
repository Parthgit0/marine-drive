// Millennium Bridge, Bankside to St Paul's. Modelled along a local axis (x = across the deck, z = along it, south positive), then turned onto the map.
// The map gives the deck line, the banks and a deck at y = 0 (paving at .12), so the 4 m above-water height is less than life; plan and spans are true.
export const meta = {
  id: 'millennium_bridge', name: 'Millennium Bridge', kind: 'landmark',
  about: 'It swayed so much on opening day in June 2000 that it soon shut; hidden dampers cured the wobble by 2002.',
  at: [51.5099, -0.0985], replaces: [],
  // Inside this outline (relative to the origin) the map should not draw its own stone parapets or bridge underside; their collision walls stay.
  opens: [[-.6, -92], [7.4, -91], [-.6, 160], [-13.4, 160]],
};
const TURN = { at: [-.378, 0, 0], rot: [0, -.04063, 0] };
const PIERS = [-14, 130], ENDS = [-89.6, 158.4], DECK = .155;
const WEST = [[-2.35, -90.3], [-2.36, 143.9], [-3.82, 147.4], [-4.5, 158.1]], EAST = [[2.33, -89.3], [2.36, 140], [2.54, 144.3], [3.77, 147.8], [4.51, 158.8]];
const STEEL = 0x9fa7ab, STEEL2 = 0x929a9f, CABLE = 0x9aa1a6, ALU = 0xb3b8bb, INOX = 0xc6cbce, CONC = 0xb4afa3;

// the cables: three shallow parabolas. Height and half-spread at a point along the bridge
const TOP = 1.72, FOOT = -.62;
function cable(s) {
  const [a, b] = PIERS, [n, e] = ENDS, span = (p, q, yp, yq, f) => { const t = (s - p) / (q - p); return yp + (yq - yp) * t - 4 * f * t * (1 - t); };
  const y = s < a ? span(n, a, FOOT, TOP, .66) : s > b ? span(b, e, TOP, FOOT, .1) : span(a, b, TOP, TOP, 2.3);
  const near = Math.max(0, 1 - Math.min(Math.abs(s - a), Math.abs(s - b)) / 72); return { y, v: 4.85 + 1.15 * near * near + (s > b ? .1 : 0) };
}
const LOW = -.53, IN = 1.9; // outrigger: level under the deck, then rising to the cables
const armY = (v, c) => { const t = Math.max(0, (Math.abs(v) - IN) / (c.v - IN)); return LOW + (c.y - .2 - LOW) * t ** 1.45; };
const tilt = c => Math.atan(1.45 * (c.y - .2 - LOW) / (c.v - IN));

export function build(k, detail) {
  const { THREE, box, rbox, cyl, rod, put, skin, body, prism, shade, plate, merge, hash } = k, far = detail > 0, P = { paint: [], metal: [], plain: [], stone: [], glow: [], matte: [] }, extra = [];
  const both = f => [-1, 1].flatMap(d => [f(d)].flat());
  /** Bar of size w by h following a line, moved outward by o. */
  const bar = (line, o, y, w, h, hex, round) => line.slice(1).map((q, i) => { const p = line[i], d = Math.sign(p[0]), x0 = p[0] + d * o, x1 = q[0] + d * o, l = Math.hypot(x1 - x0, q[1] - p[1]), a = Math.atan2(x1 - x0, q[1] - p[1]), g = round ? k.paint(new THREE.CylinderGeometry(.5, .5, 1, round, 1, true).rotateX(Math.PI / 2).scale(w, h, l + .02), hex) : box(w, h, l + .02, hex); return put(g, { at: [(x0 + x1) / 2, y, (p[1] + q[1]) / 2], rot: [0, a, 0] }); });
  const ring = [...WEST, ...EAST.slice().reverse()];

  // ---- deck
  P.metal.push(prism(ring, -.06, .148, ALU));
  { const at = (L, s) => { let i = 0; while (i < L.length - 2 && L[i + 1][1] < s) i++; const [a, b] = [L[i], L[i + 1]]; return a[0] + (b[0] - a[0]) * (s - a[1]) / (b[1] - a[1]); }; // the pattern widens with the deck where it meets Bankside
    const Q = [0, .5, .9235, .9424, .9428, .9568, .9573, 1], rows = Q.slice(0, 1); for (let i = 1; i < Q.length; i++) { const n = i < 3 || far ? 1 : Math.ceil((Q[i] - Q[i - 1]) / .005); for (let j = 1; j <= n; j++) rows.push(Q[i - 1] + (Q[i] - Q[i - 1]) * j / n); } const nc = far ? 4 : 8, pos = [], uv = [], V = (q, j) => { const c = j / nc, s0 = WEST[0][1] + (WEST[3][1] - WEST[0][1]) * q, s1 = EAST[0][1] + (EAST[4][1] - EAST[0][1]) * q, x0 = at(WEST, s0), x1 = at(EAST, s1), s = s0 + (s1 - s0) * c; pos.push(x0 + (x1 - x0) * c, DECK, s); uv.push(.5 + (c - .5) * 1.17, -s / 2); };
    for (let i = 1; i < rows.length; i++) for (let j = 0; j < nc; j++) for (const [r, c] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) V(rows[i - 1 + r], j + c);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    const D = k.decal(put(g, TURN), 512, 1024, (c, w, h) => { // transverse ribbed aluminium planks, 250 mm each
      const X = v => (v / 4 + .5) * w; c.fillStyle = '#8f9294'; c.fillRect(0, 0, w, h); const n = 8, q = h / n;
      for (let i = 0; i < n; i++) { const t = 138 + hash(i, 3) * 16 | 0; c.fillStyle = `rgb(${t},${t + 2},${t + 3})`; c.fillRect(0, i * q, w, q); for (let j = 0; j < 10; j++) { const y = i * q + (j + .5) * q / 10; c.fillStyle = 'rgba(40,43,46,.5)'; c.fillRect(0, y + 2, w, 4); c.fillStyle = 'rgba(232,236,238,.42)'; c.fillRect(0, y - 3, w, 3); } c.fillStyle = 'rgba(22,24,26,.85)'; c.fillRect(0, i * q - 2, w, 4); }
      for (let i = 0; i < 90; i++) { const x = hash(i, 7) * w, y = hash(i, 8) * h, r = 6 + hash(i, 9) * 34, g = c.createRadialGradient(x, y, 0, x, y, r), d = hash(i, 10) < .6; g.addColorStop(0, d ? 'rgba(52,50,46,.2)' : 'rgba(225,228,228,.14)'); g.addColorStop(1, 'rgba(90,90,88,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
      const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(45,43,38,.42)'); g.addColorStop(.1, 'rgba(60,58,52,.1)'); g.addColorStop(.5, 'rgba(215,216,214,.12)'); g.addColorStop(.9, 'rgba(60,58,52,.1)'); g.addColorStop(1, 'rgba(45,43,38,.42)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (const v of [-1.94, 1.94]) for (let i = 0; i < n; i++) { c.fillStyle = '#4c5053'; c.beginPath(); c.ellipse(X(v), (i + .5) * q, 2.2, 8, 0, 0, 7); c.fill(); }
    }, { key: 'millennium-deck', rough: .5 });
    D.mat.map.wrapS = D.mat.map.wrapT = THREE.RepeatWrapping; D.mat.map.anisotropy = 16; D.mat.metalness = .35;
    D.mat.onBeforeCompile = q => { q.uniforms.uNight = k.U.uNight; q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(.72, .87, 1.) * uNight * (.07 + .95 * exp(-abs(2.15 - abs(vMapUv.x - .5) * 4.) * 1.9));'); }; D.mat.customProgramCacheKey = () => 'millennium-deck'; // the edge lights wash over the ribs
    extra.push(D); }
  for (const L of [WEST, EAST]) {
    P.metal.push(bar(L, .02, .035, .07, .3, 0xa9afb2)); // edge extrusion
    P.paint.push(bar(L, -.24, -.2, .3, .3, STEEL2, far ? 6 : 12)); // edge tube the arms carry
    P.glow.push(bar(L, -.185, .215, .035, .04, 0x9dbbe0), bar(L, .062, far ? .02 : -.03, .02, far ? .16 : .05, far ? 0x4f6680 : 0x8fb0d6)); P.metal.push(bar(L, -.14, .2, .07, .1, 0x8f969a)); // light line along the deck edge
    P.metal.push(bar(L, -.17, DECK + 1.12, .1, .055, INOX, far ? 4 : 10)); // handrail
    if (!far) for (let i = 0; i < 6; i++) P.metal.push(bar(L, -.095 - i * .012, DECK + .2 + i * .145, .013, .013, INOX));
    let s = L[0][1] + .6; const end = L[L.length - 1][1]; const at = z => { let i = 0; while (i < L.length - 2 && L[i + 1][1] < z) i++; const [a, b] = [L[i], L[i + 1]]; return [a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]), Math.atan2(b[0] - a[0], b[1] - a[1])]; };
    if (!far) for (; s < end; s += 2) { const [x, a] = at(s), d = Math.sign(x); for (const e of [-1, 1]) P.metal.push(put(plate([[-.1, 0], [.02, 0], [-.05, .7], [-.13, 1.1], [-.2, 1.1], [-.135, .7]].map(p => d > 0 ? p : [-p[0], p[1]]).slice()[d > 0 ? 'slice' : 'reverse'](), .012, 0xb9bfc2), { at: [x - d * .02, DECK, s + e * .022], rot: [0, a, 0] })); }
  }
  for (const [a, b] of [[WEST[0], EAST[0]], [WEST[3], EAST[4]]]) P.metal.push(rod([a[0], DECK - .02, a[1]], [b[0], DECK - .02, b[1]], .035, 0x7f868a, .035, 6)); // threshold bars

  // ---- outriggers every 8 m
  const sect = far ? [[1, 1], [-1, 1], [-1, -1], [1, -1]] : [[1, .45], [.62, 1], [-.62, 1], [-1, .45], [-1, -.45], [-.62, -1], [.62, -1], [1, -.45]];
  const beam = (pts, wid, thk, hex) => { // pts [[v,y]], widths along the bridge and depths
    const n = pts.length, rows = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; return sect.map(([q, r]) => [p[0] + nx * r * thk[i] / 2, p[1] + ny * r * thk[i] / 2, q * wid[i] / 2]); }), cap = i => sect.map(() => [pts[i][0], pts[i][1], 0]);
    return skin([cap(0), ...rows, cap(n - 1)].reverse(), hex, { closeU: true, smooth: !far }); };
  const arm = s => { const c = cable(s), R = c.v + .56, N = far ? 6 : 16, p = [], w = [], t = []; for (let i = 0; i <= N; i++) { const v = -R + 2 * R * i / N, q = Math.min(1, Math.max(0, (Math.abs(v) - 1.2) / (R - 1.2))); p.push([v, armY(v, c)]); w.push(.52 - .3 * q); t.push(.36 - .2 * q); } return put(beam(p, w, t, STEEL), { at: [0, 0, s] }); };
  const stops = []; for (let s = -86; s < 157; s += 8) if (!PIERS.includes(s)) stops.push(s);
  for (const s of stops) P.paint.push(arm(s));
  // the four cables a side lie in the slope of the arms
  const lay = (s, d, i) => { const c = cable(s), a = tilt(c), o = (i - 1.5) * .255; return [d * (c.v + Math.cos(a) * o), c.y + Math.sin(a) * o, s]; };
  const S = [ENDS[0] - 1.3]; for (let s = -86; s < 158; s += far ? 8 : 4) S.push(s); S.push(ENDS[1] + .6);
  const hose = (path, r, n, hex, flat) => { const rows = path.map((p, i) => { const a = flat ? flat[i] : 0; return Array.from({ length: n }, (_, j) => { const t = j / n * Math.PI * 2, x = Math.cos(t) * (flat ? .46 : r), y = Math.sin(t) * r; return [p[0] + x * Math.cos(a) - y * Math.sin(a), p[1] + x * Math.sin(a) + y * Math.cos(a), p[2]]; }); }); return skin(rows, hex, { closeU: true }); };
  for (const d of [-1, 1]) if (far) P.metal.push(hose(S.map(s => { const c = cable(s); return [d * c.v, c.y, s]; }), .07, 6, CABLE, S.map(s => d * tilt(cable(s))))); else for (let i = 0; i < 4; i++) P.metal.push(hose(S.map(s => lay(s, d, i)), .06, 8, CABLE));
  if (!far) for (const s of stops) both(d => { const c = cable(s), a = tilt(c) * d; for (let i = 0; i < 4; i++) { const p = lay(s, d, i); P.metal.push(cyl(.088, .088, .34, INOX, 10, p[0], p[1], s, Math.PI / 2)); } P.paint.push(put(box(1.06, .05, .3, STEEL2, 0, -.105, 0), { at: [d * c.v, c.y, s], rot: [0, 0, a] }), put(box(1.02, .035, .12, STEEL2, 0, .1, 0), { at: [d * c.v, c.y, s], rot: [0, 0, a] })); return []; });

  // ---- river piers: a lens of concrete and two steel arms spread wide
  for (const s of PIERS) {
    const c = cable(s), a = tilt(c), n = far ? 12 : 40, lens = (rv, rs, y) => Array.from({ length: n }, (_, j) => { const t = -j / n * Math.PI * 2; return [Math.cos(t) * rv, y, Math.sin(t) * rs * (1 - .12 * Math.cos(t) ** 2)]; });
    const con = skin([lens(5.5, 2.35, -6.8), lens(5.15, 2.15, -5.2), lens(4.98, 2.06, -4.45), lens(4.86, 2, -4.1), lens(4.75, 1.95, -3.75), lens(4.55, 1.85, -3.2), lens(4.42, 1.76, -3.05), lens(4.2, 1.6, -2.98), lens(1.8, .8, -2.86), lens(0, 0, -2.84)], CONC, { closeU: true });
    P.plain.push(put(shade(con, (x, y, z, q) => { if (y < -4) q.lerp(new THREE.Color(0x45452f), y < -4.3 ? .92 : .35); else if (Math.abs(z) < 1.2 && Math.abs(x) < 1.9) q.multiplyScalar(.86); }), { at: [0, 0, s] }));
    for (const d of [-1, 1]) {
      const base = [.62, -3.35], top = [c.v - .02, c.y - .34], N = far ? 3 : 10, rings = []; for (let i = 0; i <= N; i++) { const t = i / N, sag = Math.sin(t * Math.PI) * .2; rings.push({ at: [d * (base[0] + (top[0] - base[0]) * t + sag * .7), base[1] + (top[1] - base[1]) * t - sag, s], r: [.98 - .56 * t ** .8, .52 - .29 * t ** .8] }); }
      P.paint.push(body(rings, STEEL, far ? 8 : 20));
      const T = { at: [d * c.v, c.y, s], rot: [0, 0, d * a] };
      P.paint.push(...put([put(plate([[-1.15, -.02], [-1.1, -.1], [-.42, -.42], [.42, -.42], [1.1, -.1], [1.15, -.02]], 1.18, STEEL2, [], far ? 0 : .02), { rot: [0, Math.PI / 2, 0] }), ...(far ? [] : [-.72, 0, .72].map(z => rbox(1.12, .09, .26, .03, STEEL2, 0, .1, z)))], T));
      if (!far) { P.metal.push(...put([-.72, 0, .72].flatMap(z => [-.5, -.255 / 1, 0, .255, .5].map(x => cyl(.026, .026, .07, INOX, 6, x, .16, z))), T));
        const w = rings[1].at, w0 = rings[0].at, m = t => w0.map((q, i) => q + (w[i] - q) * t); P.metal.push(body([{ at: m(.98), r: [1.0, .56] }, { at: m(1), r: [1.03, .58] }, { at: m(1.16), r: [1.0, .56] }], INOX, 20)); } // collar where steel leaves concrete
    }
    // cross beam between the arms, and short props up to the deck tubes
    P.paint.push(put(beam([[-3.95, -.5], [-2.2, -.62], [0, -.66], [2.2, -.62], [3.95, -.5]], [.34, .5, .56, .5, .34], [.26, .4, .46, .4, .26], STEEL), { at: [0, 0, s] }));
    if (!far) for (const d of [-1, 1]) for (const e of [-1, 1]) P.paint.push(rod([d * 1.75, -2.35, s + e * .2], [d * 2.1, -.3, s + e * 2.6], .085, STEEL, .065, 10));
    if (!far) for (const d of [-1, 1]) P.glow.push(cyl(.13, .13, .06, 0xeaf2ff, 12, d * 2.7, -2.86, s)), P.matte.push(cyl(.17, .19, .12, 0x33373a, 12, d * 2.7, -2.92, s)); // uplights on the plinth
  }

  if (!far) {
    for (let s = -88; s < 143; s += 2) if (Math.abs(s % 8 - 2) > .1) P.metal.push(box(4.1, .1, .09, 0x9ba1a5, 0, -.11, s)); // joists under the planks
    // the cure for the wobble: braces and dampers under the middle span
    for (let s = -6; s < 118; s += 16) for (const d of [-1, 1]) { const A = [d * 1.95, -.42, s + .15], B = [d * .1, -.72, s + 7.8], m = t => A.map((q, i) => q + (B[i] - q) * t); P.paint.push(rod(A, B, .05, STEEL2, .05, 8)); P.metal.push(rod(m(.72), m(.9), .095, 0x6d7478, .095, 10)); }
    // amber marks for the boats, and the bundle of straw that the river by-laws ask for when headroom is short
    for (const d of [-1, 1]) { for (const e of [-.45, .45]) P.glow.push(cyl(.11, .11, .16, 0xff9a2a, 12, d * 2.62, -.62, 58 + e)); P.matte.push(box(.2, .08, 1.3, 0x2b2f31, d * 2.62, -.49, 58)); }
    { const x = 2.75, z = 42.7, y = -2.35, g = [rbox(.5, .46, .95, .07, 0x94835a, x, y, z), ...Array.from({ length: 190 }, (_, i) => { const a = i * .7549 % 1 * 6.283, u = (i * .5698 % 1 - .5) * .9, q = 1 / Math.max(Math.abs(Math.cos(a)) / .25, Math.abs(Math.sin(a)) / .23), side = Math.abs(Math.cos(a)) / .25 > Math.abs(Math.sin(a)) / .23 ? 0 : Math.PI / 2; return put(box(.016, .19, .016, [0xb8a676, 0xa3905c, 0x7d6c44, 0xc4b688][i % 4], 0, 0, 0), { at: [x + Math.cos(a) * q, y + Math.sin(a) * q, z + u], rot: [hash(i, 24) * 1.6 - .8, 0, side + (hash(i, 25) - .5) * .35] }); })];
      P.matte.push(g, ...[-.26, .26].flatMap(e => [box(.53, .49, .022, 0x2f5f8f, x, y, z + e), rod([x, y + .24, z + e], [x - .3, -.32, z + e * .2], .012, 0xb8a888, .012, 5)])); }
    // painted chewing gum, trodden into the ribs, as the gum artist leaves it
    const n = 96, pos = [], uv = []; for (let i = 0; i < n; i++) { const s = -84 + (i + hash(i, 1)) / n * 236, v = (hash(i, 2) - .5) * 3.5, r = .042 + hash(i, 3) * .045, a = (hash(i, 4) < .5 ? 0 : Math.PI) + (hash(i, 5) - .5) * .8, c = i * 7 % 16, u0 = (c % 4) / 4, v0 = Math.floor(c / 4) / 4, q = [[-1, 1], [1, 1], [1, -1], [-1, 1], [1, -1], [-1, -1]]; for (const [x, z] of q) { pos.push(v + (x * Math.cos(a) + z * Math.sin(a)) * r, DECK + .005, s + (-x * Math.sin(a) + z * Math.cos(a)) * r); uv.push(u0 + (x + 1) / 8, v0 + (1 - z) / 8); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    const D = k.decal(put(g, TURN), 512, 512, (c, w) => { const q = w / 4, sky = ['#3f8fd0', '#e8b93a', '#d6483b', '#4fa36a', '#7a56a8', '#e87fa0', '#223a6b', '#f0e6cf'];
      for (let i = 0; i < 16; i++) { const X = (i % 4 + .5) * q, Y = (Math.floor(i / 4) + .5) * q; c.save(); c.translate(X, Y); c.beginPath(); for (let j = 0; j <= 14; j++) { const a = j / 14 * 6.283, r = q * (.37 + hash(i, j % 14) * .09); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fillStyle = '#d9d2c2'; c.fill(); c.clip(); c.scale(.92, .92); c.fillStyle = sky[i % 8]; c.beginPath(); c.arc(0, 0, q * .4, 0, 7); c.fill(); const F = (h, f) => { c.fillStyle = h; c.beginPath(); f(); c.fill(); };
        if (i % 5 === 0) { F('#f4efe2', () => { c.arc(0, 2, 20, Math.PI, 0); c.rect(-24, 2, 48, 8); c.rect(-30, 10, 60, 24); c.rect(-2, -34, 4, 18); }); } // the dome up the road
        else if (i % 5 === 1) F('#e23b4e', () => { c.moveTo(0, 30); c.bezierCurveTo(-52, -6, -22, -40, 0, -14); c.bezierCurveTo(22, -40, 52, -6, 0, 30); });
        else if (i % 5 === 2) { F('#2b5f93', () => c.rect(-60, 12, 120, 50)); F('#ffe27a', () => c.arc(14, -14, 13, 0, 7)); c.strokeStyle = '#eceff0'; c.lineWidth = 5; c.beginPath(); c.moveTo(-50, 4); c.quadraticCurveTo(0, 18, 50, 4); c.stroke(); }
        else if (i % 5 === 3) { for (let j = 0; j < 6; j++) F('#fff3f6', () => c.arc(Math.cos(j * 1.047) * 18, Math.sin(j * 1.047) * 18, 11, 0, 7)); F('#f0b429', () => c.arc(0, 0, 10, 0, 7)); }
        else { F('#26282b', () => { c.ellipse(0, 12, 17, 22, 0, 0, 7); c.arc(0, -16, 14, 0, 7); c.moveTo(-13, -22); c.lineTo(-9, -38); c.lineTo(-2, -28); c.moveTo(13, -22); c.lineTo(9, -38); c.lineTo(2, -28); }); F('#ffe27a', () => { c.arc(-5, -17, 2.6, 0, 7); c.arc(5, -17, 2.6, 0, 7); }); }
        c.restore(); } }, { key: 'millennium-gum', clear: 1, rough: .35 }); D.mat.map.anisotropy = 16; D.mat.polygonOffsetFactor = -4; D.mat.polygonOffsetUnits = -4; extra.push(D);
  }

  for (const [s, g] of Object.entries(P)) P[s] = put(g.flat(4), TURN);

  // ---- abutments, in map coordinates: they close the river wall under the deck
  const tide = g => shade(g, (x, y, z, q) => { if (y < -3) q.lerp(new THREE.Color(0x3f4230), Math.min(.8, (-3 - y) * .5)); }), face = (ring) => [-6.4, -4.4, -3, .0].slice(1).map((y, i) => tide(prism(ring, [-6.4, -4.4, -3][i], y, 0xb7ae9d)));
  P.stone.push(face([[.5, -89.66], [6.1, -88.52], [5.9, -92], [.3, -93]]), face([[-11.7, 157.58], [-2, 158.2], [-2.1, 161], [-11.8, 161]]));
  if (!far) { for (const [x, z] of [[.36, -89.95], [6.26, -88.7], [-11.86, 157.8], [-1.74, 158.5]]) P.stone.push(box(.66, 1.3, .74, 0xc3bbab, x, .56, z), rbox(.8, .14, .88, .03, 0xcfc8b9, x, 1.27, z));
    for (const [x, z, a] of [[-2.35, -90.12, -.18], [9.05, -87.9, -.2], [-12.35, 157.5, -.07], [-1.15, 158.25, -.07]]) P.paint.push(put([rbox(1.7, .95, .16, .06, STEEL2), rbox(1.36, .5, .34, .06, STEEL, 0, 0, z < 0 ? .16 : -.16)], { at: [x, -.55, z], rot: [0, a, 0] })); }
  else for (const s in P) if (!P[s].length) delete P[s];
  return { parts: P, extra };
}
