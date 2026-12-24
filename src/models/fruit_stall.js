// Costermonger's barrow: two big spoked wheels, handles and legs, a stepped display and a striped sheet on poles.
export const meta = {
  id: 'fruit_stall', name: "Costermonger's barrow",
  about: "Costermongers take their name from the costard, a big medieval apple, and 'monger', an old word for seller.",
  kind: 'street',
};
const GREEN = 0x1d4a33, DARK = 0x14362a, CREAM = 0xe6d9b0, RED = 0x9c2320, WOOD = 0xb08a5a, STEEL = 0xa9adb0;

/** Leaves out triangles nobody can see: hide(normal, centre) -> true. */
const trim = (list, hide) => [list].flat(9).filter(Boolean).map(g0 => { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position.array, keep = []; for (let t = 0; t < p.length; t += 9) { const u = [p[t + 3] - p[t], p[t + 4] - p[t + 1], p[t + 5] - p[t + 2]], v = [p[t + 6] - p[t], p[t + 7] - p[t + 1], p[t + 8] - p[t + 2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); if (l > 1e-10 && !hide(n.map(q => q / l), [0, 1, 2].map(i => (p[t + i] + p[t + 3 + i] + p[t + 6 + i]) / 3))) keep.push(t / 9); } if (!keep.length) return null; const o = g.clone(); for (const [k, a] of Object.entries(g.attributes)) { const w = a.itemSize * 3, A = new a.array.constructor(keep.length * w); keep.forEach((t, i) => A.set(a.array.subarray(t * w, t * w + w), i * w)); const b = a.clone(); b.array = A; b.count = keep.length * 3; o.setAttribute(k, b); } return o; }).filter(Boolean);
// ---- one canvas holds all the lettering; each card is a window on to it: [x, y, w, h] in pixels
const A = 1024, CARDS = {
  fascia: [0, 0, 1024, 76], back: [0, 80, 1024, 76], dial: [0, 420, 200, 200], blank: [900, 900, 40, 40], blankStar: [470, 420, 250, 250],
  apples: [0, 170, 200, 120], jaffas: [205, 170, 200, 120], bramley: [410, 170, 200, 120], lemons: [615, 170, 200, 120], toms: [820, 170, 200, 120],
  caulis: [0, 295, 200, 120], carrots: [205, 295, 200, 120], nanas: [410, 295, 200, 120], leeks: [615, 295, 200, 120], auberg: [820, 295, 200, 120],
  star: [210, 420, 250, 250], squeeze: [0, 680, 420, 200], melon: [430, 680, 200, 120],
};
function draw(c, FONT) {
  c.clearRect(0, 0, A, A); c.textAlign = 'center'; c.textBaseline = 'middle';
  const hand = "'Marker Felt', 'Chalkboard SE', 'Comic Sans MS', " + FONT;
  const board = (r, words, orn) => {
    const [x, y, w, h] = r; c.fillStyle = '#1d4a33'; c.fillRect(x, y, w, h); c.strokeStyle = '#d9b75a'; c.lineWidth = 3; c.strokeRect(x + 9, y + 8, w - 18, h - 16); c.lineWidth = 1; c.strokeRect(x + 14, y + 13, w - 28, h - 26);
    c.font = `700 46px ${FONT}`; try { c.letterSpacing = '5px'; } catch {} c.fillStyle = '#7c1a17'; c.fillText(words, x + w / 2 + 3, y + h / 2 + 6); c.fillStyle = '#f3e3ae'; c.fillText(words, x + w / 2, y + h / 2 + 3); try { c.letterSpacing = '0px'; } catch {}
    const half = c.measureText(words).width / 2 + orn;
    for (const s of [-1, 1]) { c.strokeStyle = '#d9b75a'; c.lineWidth = 3.5; const X = x + w / 2 + s * (half + 34), Y = y + h / 2; c.beginPath(); c.moveTo(X, Y); c.bezierCurveTo(X + s * 30, Y - 26, X + s * 50, Y + 26, X + s * 86, Y); c.arc(X + s * 86, Y - 7, 7, Math.PI / 2, Math.PI * 1.9); c.stroke(); c.fillStyle = '#c23a2c'; c.beginPath(); c.arc(X - s * 4, Y, 6, 0, 7); c.fill(); }
  };
  board(CARDS.fascia, 'FRESH FRUIT & VEG', 40); board(CARDS.back, 'ALL FRESH TODAY', 40);
  const card = (r, name, price, unit, bg, ink = '#17181a', pc = '#c3161c') => {
    const [x, y, w, h] = r; c.fillStyle = bg; c.fillRect(x, y, w, h); c.strokeStyle = ink; c.lineWidth = 4; c.strokeRect(x + 6, y + 6, w - 12, h - 12);
    c.fillStyle = ink; c.font = `700 32px ${hand}`; c.fillText(name, x + w / 2, y + 30, w - 24); c.fillStyle = pc; c.font = `700 60px ${hand}`; const pw = Math.min(c.measureText(price).width, 124), uw = unit ? 48 : 0; c.fillText(price, x + w / 2 - uw / 2, y + 78, 128);
    if (unit) { c.fillStyle = ink; c.font = `700 25px ${hand}`; c.fillText(unit, x + w / 2 + pw / 2 + 4, y + 88, 54); }
  };
  const Y = '#f7d92c', W = '#f6f1e2', G = '#b9ec4c', O = '#ff9a3a', K = '#1c2320';
  card(CARDS.apples, "COX'S", '£1.50', 'kg', W); card(CARDS.jaffas, 'JUICY ORANGES', '5 for £1', '', Y); card(CARDS.bramley, 'BRAMLEYS', '£1.80', 'kg', K, '#f4f1e6', '#ffe14a'); card(CARDS.lemons, 'LEMONS', '4 for £1', '', W); card(CARDS.toms, 'VINE TOMS', '£2', 'kg', G);
  card(CARDS.caulis, 'CAULIS', '£1.20', 'ea', Y); card(CARDS.carrots, 'CARROTS', '80p', 'kg', W); card(CARDS.nanas, 'BANANAS', '£1', 'kg', O, '#17181a', '#17181a'); card(CARDS.leeks, 'LEEKS', '3 for £1', '', K, '#f4f1e6', '#ffe14a'); card(CARDS.auberg, 'AUBERGINES', '70p', 'ea', Y); card(CARDS.melon, 'MELONS', '£2.50', '', G);
  for (const [r, words] of [[CARDS.star, 1], [CARDS.blankStar, 0]]) {
    const X = r[0] + 125, Z = r[1] + 125; c.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, q = i % 2 ? 100 : 123; c.lineTo(X + Math.cos(a) * q, Z + Math.sin(a) * q); } c.closePath(); c.fillStyle = '#ffe11f'; c.fill();
    if (words) { c.fillStyle = '#d0121b'; c.font = `700 84px ${hand}`; c.fillText('£1', X, Z - 22); c.fillStyle = '#17181a'; c.font = `700 38px ${hand}`; c.fillText('A BOWL!', X, Z + 40, 160); }
  }
  { const [x, y, w, h] = CARDS.squeeze; c.fillStyle = W; c.fillRect(x, y, w, h); c.strokeStyle = '#1d4a33'; c.lineWidth = 7; c.strokeRect(x + 9, y + 9, w - 18, h - 18); c.fillStyle = '#17181a'; c.font = `700 44px ${hand}`; c.fillText("DON'T SQUEEZE ME", x + w / 2, y + 66, w - 44); c.fillStyle = '#c3161c'; c.font = `700 52px ${hand}`; c.fillText("TILL I'M YOURS", x + w / 2, y + 134, w - 44); }
  { const [x, y, w] = CARDS.dial, X = x + w / 2, Z = y + w / 2; c.fillStyle = '#f4f1e6'; c.beginPath(); c.arc(X, Z, 99, 0, 7); c.fill(); c.strokeStyle = '#17181a'; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, q = i % 5 ? 84 : 76; c.lineWidth = i % 5 ? 2 : 4; c.beginPath(); c.moveTo(X + Math.cos(a) * q, Z + Math.sin(a) * q); c.lineTo(X + Math.cos(a) * 92, Z + Math.sin(a) * 92); c.stroke(); } c.fillStyle = '#17181a'; c.font = `700 26px ${FONT}`; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI * 2; c.fillText(String(i), X + Math.cos(a) * 60, Z + Math.sin(a) * 60); } c.strokeStyle = '#c3161c'; c.lineWidth = 6; c.beginPath(); c.moveTo(X - 14, Z + 18); c.lineTo(X + 46, Z - 58); c.stroke(); c.fillStyle = '#c3161c'; c.beginPath(); c.arc(X, Z, 9, 0, 7); c.fill(); }
  c.fillStyle = '#d8d0b8'; c.fillRect(890, 890, 60, 60);
}

/** A shared material that also catches the warm light of this model's own lamps after dark. glsl sets float w from P (place) and N (normal). */
const lampLit = {}; function underLamps(k, slot, glsl, o = {}, name = slot) {
  if (lampLit[name]) return lampLit[name]; const base = k.materials()[slot], m = lampLit[name] = Object.assign(base.clone(), o); m.name = 'fruit-' + name;
  m.onBeforeCompile = s => { base.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n{ vec3 P = kP, N = normalize(kN)${slot === 'leaf' ? ' * (gl_FrontFacing ? 1. : -1.)' : ''}; float w = 0.; ${glsl} totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .74, .46) * w * uNight; }`); };
  m.customProgramCacheKey = () => 'fruit-' + name; return m;
}
// a string of bulbs along x at y 1.945, z -.8; the cart's own top keeps the light off the ground under it
const BULBS = 'vec2 q = vec2(1.945, -.8) - P.yz; float d = length(q), f = max(0., dot(N.yz, q / max(d, .01))), in_ = smoothstep(1.6, 1.1, abs(P.x)); w = (f * .75 + .13 * step(P.y, 1.93) * step(P.z, .6)) / (.42 + d * d * .7) * in_ * mix(.3, 1., smoothstep(.74, .84, P.y));';

export function build(k, detail) {
  const { THREE, box, rbox, cyl, lathe, rod, tube, skin, put, plate, shade, hash, card, decal, merge } = k, far = detail > 0, PI = Math.PI;
  const P = { paint: [], matte: [], cloth: [], metal: [], leaf: [], glow: [], fruit: [] }, cards = [], tone = (hex, f) => new THREE.Color(hex).multiplyScalar(f), mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
  /** drop triangles nobody can see: hide(nx, ny, nz) says which way they face */
  const cull = (g, hide) => { if (Array.isArray(g)) return g.map(q => cull(q, hide)); const p = g.attributes.position.array, keep = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); for (let t = 0; t < p.length / 9; t++) { a.fromArray(p, t * 9); b.fromArray(p, t * 9 + 3).sub(a); c.fromArray(p, t * 9 + 6).sub(a); b.cross(c); const l = b.length(); if (l < 1e-9) continue; b.divideScalar(l); if (!hide(b.x, b.y, b.z)) keep.push(t); } const o = new THREE.BufferGeometry(); for (const [n, at] of Object.entries(g.attributes)) { const w = at.itemSize * 3, A = new Float32Array(keep.length * w); keep.forEach((t, i) => A.set(at.array.subarray(t * w, t * w + w), i * w)); o.setAttribute(n, new THREE.BufferAttribute(A, at.itemSize)); } return o; };
  const under = (x, y) => y < -.4, low_ = (x, y) => y < -.3, behind = (x, y, z) => y < -.5 || (z > .4 && y < .3), inBowl = (x, y, z) => y < -.2 || (z > .5 && y < .3);
  const stick = (a, b, q, hex, q2 = q, seg = 5) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), g = new THREE.CylinderGeometry(q2, q, d.length(), seg, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); const m = A.addScaledVector(d, .5); return k.paint(g, hex, m.x, m.y, m.z); };
  const uvCard = (name, w, h) => { const g = card(w, h), [x, y, W, H] = CARDS[name], u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + u.getX(i) * W) / A, 1 - (y + (1 - u.getY(i)) * H) / A); return g; };
  /** a price card facing the customer (-z), leaning back, on a cane */
  const price = (name, w, h, x, y, z, lean = .18, yaw = 0, cane = true) => { cards.push(put(uvCard(name, w, h), { at: [x, y, z], rot: [-lean, PI + yaw, 0].map((v, i) => i === 0 ? lean : v) })); if (far) return; cards.push(put(uvCard(name === 'star' ? 'blankStar' : 'blank', w, h), { at: [x, y, z + .004], rot: [-lean, yaw, 0] })); if (cane) P.matte.push(stick([x, y - h * .5 - .09, z + .006], [x, y + h * .3, z + .012], .005, 0xc8a870, .005, 3)); };

  // ---- wheels, axle, springs, shafts, legs
  const R = .47, WX = -.42;
  const wheel = z => { const N = far ? 12 : z < 0 ? 20 : 15;
    const ring = (a, b, d, hex) => put(lathe([[b, d], [a, d], [a, -d], [b, -d]], hex, N), { rot: [PI / 2, 0, 0] }), at = { at: [WX, R, z] }, g = [ring(R - .062, R - .012, .024, RED)];
    for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * PI * 2, s = Math.sin(a), c = Math.cos(a); g.push(stick([c * .06, s * .06, 0], [c * (R - .055), s * (R - .055), 0], .0185, RED, .013, far || z > 0 ? 3 : 4)); if (!far && z < 0) g.push(stick([c * .12, s * .12, 0], [c * .15, s * .15, 0], .0215, CREAM, .0205, 4)); }
    g.push(put(lathe([[.035, -.085], [.047, -.05], [.075, -.035], [.075, .035], [.047, .05], [.035, .085]], RED, far ? 5 : 9), { rot: [PI / 2, 0, 0] })); P.paint.push(put(g, at));
    P.metal.push(put([put(lathe([[R - .013, -.027], [R, -.027], [R, .027], [R - .013, .027]], 0x6a6764, N), { rot: [PI / 2, 0, 0] }), ...(far ? [] : [put(cyl(.03, .036, .03, 0xb99a4e, 8), { at: [0, 0, z < 0 ? -.095 : .095], rot: [PI / 2, 0, 0] })])], at));
  };
  wheel(-.5); wheel(.5);
  P.metal.push(rod([WX, R, -.5], [WX, R, .5], .022, 0x4a4a4a, .022, 6));
  for (const z of [-.38, .38]) {
    P.paint.push(box(2.3, .075, .055, DARK, 0, .765, z), box(.07, .75, .06, GREEN, .86, .385, z));
    P.paint.push(tube([[1.1, .765, z], [1.3, .77, z], [1.46, .81, z * .97], [1.62, .82, z * .95]], .024, RED, far ? 3 : 4, far ? 3 : 5)); if (far) continue;
    P.matte.push(rod([1.5, .815, z * .965], [1.66, .82, z * .945], .029, 0x5b4028, .027, 6));
    P.paint.push(stick([.86, .16, z], [.45, .74, z], .014, GREEN, .014, 5), box(.1, .03, .09, DARK, .86, .015, z));
    // elliptical leaf spring over the axle
    for (let i = 0; i < 1; i++) P.metal.push(tube([[WX - .3 + i * .07, .7 - i * .014, z], [WX, .57 - i * .016, z], [WX + .3 - i * .07, .7 - i * .014, z]], .018, 0x3b3b3c, 5, 4)); P.metal.push(box(.05, .14, .06, 0x3b3b3c, WX, .52, z));
  }
  P.paint.push(box(.045, .05, .72, GREEN, .86, .3, 0), box(.05, .04, .66, RED, 1.38, .785, 0));

  // ---- body: stepped side cheeks, front board, back boards
  const prof = [[.64, .79], [-.62, .79], [-.62, 1.46], [-.4, 1.46], [-.37, 1.44], [0, 1.27], [0, 1.16], [.34, 1.02], [.38, .965], [.64, .965]];
  for (const s of [-1, 1]) P.paint.push(put(plate(prof, .035, GREEN), { at: [s * 1.2, 0, 0], rot: [0, PI / 2, 0] }));
  P.paint.push(box(2.4, .175, .03, GREEN, 0, .875, -.63), box(2.46, .022, .05, RED, 0, .972, -.635), box(2.46, .022, .05, RED, 0, .782, -.635));
  if (!far) { // cream coach line, set in from the edge all round
    const L = [[-.585, .828], [.6, .828], [.6, 1.425], [.415, 1.425], [.385, 1.408], [.032, 1.245], [.032, 1.137], [-.325, .985], [-.362, .93], [-.585, .93]];
    for (const s of [-1, 1]) L.forEach((a, i) => { const b = L[(i + 1) % L.length], dz = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dz, dy); P.paint.push(cull(put(box(.004, .011, l + .009, CREAM), { at: [s * 1.2185, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2], rot: [-Math.atan2(dy, dz), 0, 0] }), x => x * s < .5)); });
  }
  for (let i = 0; i < (far ? 1 : 5); i++) P.paint.push(cull(box(2.36, far ? .66 : .127, .025, tone(GREEN, .92 + hash(i, 3) * .16), 0, far ? 1.12 : .86 + i * .131, .615), (x, y, z) => y < -.5 || z < -.5 || Math.abs(x) > .5));
  P.matte.push(box(2.36, .02, 1.24, 0x4a3a28, 0, .80, 0));
  // artificial grass under the fruit
  const GRASS = 0x2c6a35; P.cloth.push(box(2.36, .02, .3, GRASS, 0, .945, -.475), box(2.36, .17, .012, GRASS, 0, 1.18, .012), box(2.36, .02, .22, GRASS, 0, 1.44, .5), put(box(2.36, .012, .42, 0x23522b), { at: [0, 1.04, -.17], rot: [-.39, 0, 0] }), put(box(2.36, .012, .42, 0x23522b), { at: [0, 1.33, .2], rot: [-.43, 0, 0] }));

  // ---- fruit. Only the upper part of each is made; colour darkens downwards where fruit crowd together
  const deep = (g, r, f) => shade(g, (x, y, z, c) => { c.multiplyScalar(Math.min(1, .45 + .62 * Math.max(0, (y / r + .45) / 1.1))); f?.(x / r, y / r, z / r, c); });
  const round = (r, hex, seg = 7, squash = 1, rings = 3) => { const g = new THREE.SphereGeometry(r, seg, rings, 0, PI * 2, 0, PI * .62); g.scale(1, squash, 1); return k.paint(g.toNonIndexed(), hex); };
  const kinds = {
    cox: i => { const h = hash(i, 7), g = lathe([[.88, -.2], [1, .2], [.76, .76], [.3, .92], [0, .62]].map(q => q.map(v => v * .048)), mix(0xa8161c, 0xc2331f, h), 7), a = h * 6; return deep(g, .048, (x, y, z, c) => c.lerp(new THREE.Color(0xd39a35), Math.max(0, Math.sin(Math.atan2(z, x) + a)) * .55 * (h > .35))); },
    bramley: i => deep(lathe([[.9, -.2], [1.04, .15], [.8, .68], [.3, .84], [0, .56]].map(q => q.map(v => v * .051)), mix(0x6f9d2c, 0x93b53c, hash(i, 8)), 7), .051, (x, y, z, c) => c.lerp(new THREE.Color(0xb5522e), Math.max(0, x * .6 - .25) * (hash(i, 4) > .6))),
    orange: i => deep(round(.051, mix(0xe07a12, 0xf09420, hash(i, 9)), 7), .051),
    lemon: i => put(deep(put(round(.039, mix(0xe8c422, 0xf3d83a, hash(i, 10)), 6), { scale: [1.42, 1, 1] }), .036), { rot: [0, hash(i, 2) * 3, (hash(i, 5) - .5) * .5] }),
    tom: i => deep(round(.0435, mix(0xc21d14, 0xd9391c, hash(i, 11)), 7, .88), .04),
  };
  const mound = (x, w, d, step, kind, h0, hump, seed, slot) => { // rows of fruit heaped in a crate whose front edge is v = 0
    const nv = Math.round(d / (step * .87)), out = []; for (let j = 0; j < nv; j++) { const nu = Math.floor(w / step) - (j % 2 ? 1 : 0), v = (j + .5) * d / nv; for (let i = 0; i < nu; i++) { const u = (i - (nu - 1) / 2) * w / Math.floor(w / step), q = 1 - Math.pow(Math.abs(u) / w * 2, 2.4), t = 1 - Math.pow(Math.abs(v / d * 2 - 1), 2.4), n = seed + i * 13 + j * 71; out.push(put(kinds[kind](n), { at: [x + u + (hash(n, 1) - .5) * .008, h0 + hump * Math.sqrt(Math.max(0, q * t)) + (hash(n, 2) - .5) * .008, v], rot: [(hash(n, 3) - .5) * .35 - .1, hash(n, 6) * 6, (hash(n, 4) - .5) * .35] })); } } P[slot].push(...out); return out;
  };
  const tier = (list, y, z, a, hide) => put(cull(list, hide), { at: [0, y, z], rot: [-a, 0, 0] });
  const crate = (x, w, d, hex, lining) => { const t = .012, H = .085, g = [box(w, H, t, hex, x, H / 2, 0), box(w, H, t, tone(hex, .9), x, H / 2, d), box(t, H, d, tone(hex, .95), x - w / 2 + t / 2, H / 2, d / 2), box(t, H, d, tone(hex, .95), x + w / 2 - t / 2, H / 2, d / 2)]; if (!far) g.push(box(w - .02, .045, d - .02, lining, x, .035, d / 2)); return g; };
  const T1 = [1.0, -.35, .39], T2 = [1.255, .035, .43], D = .375, low = ['cox', 'orange', 'bramley', 'lemon', 'tom'], fill = [0xa8281f, 0xd07a1c, 0x6e9430, 0xdcbb2a, 0xb3241a], step = [.092, .1, .104, .092, .085], CW = .462, cx = i => (2 - i) * .471;
  const farHeap = (x, w, hex) => skin([0, .35, 1].map(v => [1, .5, 0, -.5, -1].map(u => [x - u * w * .47, .055 + .06 * (1 - Math.abs(u) ** 2) * (v > 0 && v < 1) + .012 * hash(u * 4 + 9, v * 10), v * D])).reverse(), hex, { smooth: false });
  const WD = i => [WOOD, 0xa67f50, 0xbb976a, 0x9e7a4e, 0xb48f60][i % 5];
  for (let i = 0; i < 5; i++) {
    const m = { paint: [], matte: [], cloth: [], leaf: [], fruit: [] }; m.matte.push(...crate(cx(i), CW, D, WD(i), tone(fill[i], .5)));
    if (far) m.matte.push(farHeap(cx(i), CW, fill[i])); else { const slot = 'fruit', before = P[slot].length; mound(cx(i), CW - .03, D - .03, step[i], low[i], .072, .06, i * 401, slot); m[slot].push(...P[slot].splice(before)); if (low[i] === 'tom') for (let j = 0; j < 7; j++) m.leaf.push(put(cyl(.001, .019, .008, 0x3f7a2c, 5), { at: [cx(i) + (j % 4 - 1.5) * .09, .152 - Math.abs(j % 4 - 1.5) * .012, .1 + (j > 3) * .14], rot: [.1, j, 0] })); }
    for (const s in m) P[s].push(...tier(m[s], ...T1, behind));
  }
  // upper tier: caulis, carrots, bananas, leeks, aubergines
  const pipe = (pts, rad, hex, seg = 6) => { const V = pts.map(p => new THREE.Vector3(...p)), up = new THREE.Vector3(0, 1, 0), rows = V.map((p, i) => { const t = V[Math.min(V.length - 1, i + 1)].clone().sub(V[Math.max(0, i - 1)]).normalize(), a = Math.abs(t.y) > .95 ? new THREE.Vector3(1, 0, 0) : up.clone().cross(t).normalize(), b = t.clone().cross(a); return Array.from({ length: seg }, (_, j) => { const q = j / seg * PI * 2; return p.clone().addScaledVector(a, Math.cos(q) * rad[i]).addScaledVector(b, Math.sin(q) * rad[i]).toArray(); }); }); return skin(rows, hex, { closeU: true }); };
  const banana = (i, len = .2, bend = .055) => { const g = pipe([0, .15, .42, .75, 1].map(t => [0, Math.sin(t * PI * .92) * bend + (1 - t) * .015, len * (.5 - t)]), [.007, .01, .019, .018, .004], mix(0xe9bf1f, 0xf4d63c, hash(i, 21)), 4); return shade(g, (x, y, z, c) => { const t = .5 - z / len; if (t < .08) c.lerp(new THREE.Color(0x8a9a30), .7); if (t > .95) c.set(0x3a2c14); else if (y < bend * .45) c.multiplyScalar(.82); }); };
  const hand = (seed, n = 5) => Array.from({ length: n }, (_, i) => { const u = i - (n - 1) / 2; return put(banana(seed + i, .2 + hash(seed, i) * .015), { at: [u * .031, -Math.abs(u) * .004, 0], rot: [0, -u * .1, -u * .16] }); });
  // a hand of bananas laid on its side: four crescents nested one behind the other, stalks meeting at one end
  const bunch = seed => Array.from({ length: 4 }, (_, i) => { const L = .205 + hash(seed, i) * .012, bend = .05, g = pipe([0, .2, .42, .64, .85, 1].map(t => [L * (t - .5), (1 - Math.sin(t * PI)) * .03, -Math.sin(t * PI) * bend + (1 - t) * .012]), [.007, .016, .021, .021, .015, .005], mix(0xeec022, 0xf6d640, hash(seed + i, 21)), 4); shade(g, (x, y, z, c) => { const t = .5 + x / L; if (t < .16) c.lerp(new THREE.Color(0x93a034), .65); else if (t > .97) c.set(0x3a2c14); else { c.multiplyScalar(y < .004 + (1 - Math.sin(t * PI)) * .03 ? .66 : 1); if (hash(Math.round(x * 300) + seed, i) > .86) c.lerp(new THREE.Color(0x8a5a1c), .3); } }); return put(put(put(g, { at: [L / 2, 0, 0] }), { rot: [0, -.09 * i, 0] }), { at: [-L / 2, .008 + i * .006, -.03 + i * .032] }); });
  // a cauliflower: creamy curds in lumps, wrapped in leaves
  const curds = (r, seed) => { const L = [[0, r * .5, 0, .62]]; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + seed; L.push([Math.cos(a) * r * .56, r * (.3 + hash(seed, i) * .1), Math.sin(a) * r * .56, .46]); } return L.map(([x, y, z, q], i) => { const g = new THREE.SphereGeometry(r * q, 6, 2, seed + i, PI * 2, 0, PI * .55).toNonIndexed(); return put(cull(shade(k.paint(g, mix(0xd8ca9c, 0xe6dcb6, hash(i, seed))), (X, Y, Z, c) => c.multiplyScalar(.55 + .45 * Math.min(1, Math.max(0, Y / (r * q)) * 1.3))), low_), { at: [x, y, z] }); }); };
  const leafy = (r, core, leaf, seed, bumpy) => { // cauliflower or cabbage: a head in a collar of leaves
    const g = new THREE.SphereGeometry(r, 9, 3, 0, PI * 2, 0, PI * .52).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + bumpy * (hash(Math.round(x * 900) + seed, Math.round(z * 900)) - .5); p.setXYZ(i, x * q, y * q * .85, z * q); } const nn = g.attributes.normal; if (bumpy > .1) for (let i = 0; i < p.count; i++) { const h = q => (hash(Math.round(p.getX(i) * 700) + q, Math.round(p.getZ(i) * 700) + seed) - .5) * .9; nn.setXYZ(i, nn.getX(i) + h(1), nn.getY(i) + h(2) * .5, nn.getZ(i) + h(3)); } if (bumpy > .1) P_.matte.push(...put(curds(r * 1.05, seed), { at: P_.at })); else P_.matte.push(put(cull(shade(deep(k.paint(g, core), r), (x, y, z, c) => c.multiplyScalar(1 - (bumpy > .1 ? .3 : .12) * hash(Math.round(x * 800) + seed, Math.round(z * 800)))), low_), { at: P_.at }));
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + seed, h = r * (.45 + hash(seed, i) * .45), wd = r * .62, dir = (f, y, s) => [Math.cos(a) * f - Math.sin(a) * s, y, Math.sin(a) * f + Math.cos(a) * s]; const rows = [[dir(r * .8, -r * .35, wd * .6), dir(r * .85, -r * .35, 0), dir(r * .8, -r * .35, -wd * .6)], [dir(r * 1.08, h * .35, wd), dir(r * 1.2, h * .3, 0), dir(r * 1.08, h * .35, -wd)], [dir(r * 1.12, h, wd * .45), dir(r * 1.2, h * 1.05, 0), dir(r * 1.12, h, -wd * .45)]]; P_.leaf.push(put(skin(rows, mix(leaf, 0xa9c470, hash(i, seed) * .3)), { at: P_.at })); }
  };
  let P_ = null; const topFill = [0xe4dfc4, 0xd8701c, 0xe9c42a, 0x8fae62, 0x3a1c40];
  for (let i = 0; i < 5; i++) {
    const m = P_ = { paint: [], matte: [], leaf: [], fruit: [], at: null }, x = cx(i); m.matte.push(...crate(x, CW, D, WD(i + 2), [0x55703a, 0x4b2a14, 0x2d4f8a, 0x3c5230, 0x5a3a78][i]));
    if (far) m.matte.push(farHeap(x, CW, topFill[i]));
    else if (i === 0) for (let j = 0; j < 5; j++) { m.at = [x + (j < 3 ? (j - 1) * .142 : (j - 3.5) * .15), j < 3 ? .1 : .12, j < 3 ? .1 : .255]; leafy(.07, 0xf0ead2, 0x6d9a45, j * 3 + 1, .22); }
    else if (i === 1) for (let j = 0; j < 13; j++) { const l = j > 7, n = l ? j - 8 : j, u = (n - (l ? 2 : 3.5)) * (l ? .056 : .052), s = .3 + hash(j, 3) * .04, y = l ? .125 : .092, r = .0235 + hash(j, 5) * .004, yaw = (hash(j, 8) - .5) * .16; m.matte.push(put(pipe([[0, 0, .1], [0, .002, .085], [0, -.012, -s + .1]], [.006, r, .002], mix(0xd9641a, 0xee8428, hash(j, 6)), 6), { at: [x + u, y, .235], rot: [0, yaw, 0] })); for (let q = 0; q < 2; q++) m.leaf.push(put(stick([0, -.055, 0], [0, .055, 0], .003, mix(0x3f7d2c, 0x6da23f, hash(j, q)), .02, 3), { at: [x + u + (q - .5) * .018, y + .025 + q * .012, .355], rot: [1.1 + q * .2, 0, (q - .5) * .5] })); }
    else if (i === 2) for (const [bx, by, bz, yaw, sd] of [[-.108, .088, .085, .1, 3], [.112, .088, .1, -.06, 8], [-.1, .1, .24, -.08, 14], [.118, .1, .245, .12, 21]]) m.fruit.push(...put(bunch(sd), { at: [x + bx, by, bz], rot: [0, yaw, 0] }));
    else if (i === 3) for (let j = 0; j < 10; j++) { const l = j > 5, u = ((l ? j - 6 : j) - (l ? 1.5 : 2.5)) * .069, y = l ? .13 : .09, g = pipe([[0, 0, -.18], [0, 0, -.165], [0, .002, .09]], [.014, .029, .026], 0xf0eed8, 6); m.matte.push(put(shade(g, (a, b, z, c) => { if (z > -.06) c.lerp(new THREE.Color(0x7fa548), Math.min(1, (z + .06) * 14)); }), { at: [x + u, y, .19] })); for (const q of [-1, 0, 1]) m.leaf.push(put(skin([[[-.016, 0, 0], [.016, 0, 0]], [[-.02, .02, .06], [.02, .02, .06]], [[-.004, .01, .13], [.004, .01, .13]]], mix(0x2f5f33, 0x4f8440, hash(j, q + 2))), { at: [x + u, y + .004, .265], rot: [-.1 - .2 * Math.abs(q), q * .4, 0] })); }
    else for (let j = 0; j < 9; j++) { const l = j > 5, u = ((l ? j - 6 : j) - (l ? 1 : 2.5)) * .071, y = l ? .14 : .095, at = { at: [x + u, y, .19], rot: [0, (hash(j, 5) - .5) * .3, 0] }; m.paint.push(put(pipe([[0, 0, -.145], [0, 0, -.125], [0, 0, -.06], [0, .005, .04], [0, .008, .1]], [.004, .03, .039, .027, .014], mix(0x2c1233, 0x45204a, hash(j, 2)), 7), at)); m.leaf.push(put(pipe([[0, .008, .082], [0, .008, .108], [0, .014, .15]], [.025, .016, .006], 0x5f8a42, 5), at)); }
    for (const s of ['paint', 'matte', 'leaf', 'fruit']) P[s].push(...tier(m[s], ...T2, low_));
  }

  // ---- a pound a bowl
  const bowls = [[0x9f1f2a, .027], [0xf08a1c, .036], [0x4c2350, .03], [0x86a832, .034], [0xd42a1a, .028]];
  bowls.forEach(([hex, r], b) => {
    const x = cx(b), y = .955, z = -.485; P.metal.push(lathe(far ? [[.06, 0], [.12, .075]] : [[.055, 0], [.1, .035], [.122, .078], [.129, .079]], STEEL, far ? 6 : 9, x, y, z)); if (far) { P.matte.push(put(k.paint(new THREE.SphereGeometry(.112, 6, 2, 0, PI * 2, 0, PI / 2), tone(hex, .9)), { at: [x, y + .055, z], scale: [1, .75, 1] })); return; }
    P.matte.push(cull(cyl(.108, .1, .01, tone(hex, .45), 9, x, y + .055, z), (a, b) => b < .5)); const big = r > .03, n1 = big ? 5 : 7, ring = .113 - r * .85, n2 = 3, S = 'fruit';
    const one = i => { const g = deep(round(r, mix(hex, 0xffffff, hash(i, b) * .08), 6, b === 0 ? 1.25 : 1), r); return cull(g, inBowl); };
    for (let i = 0; i < n1; i++) { const a = i / n1 * 6.283 + b; P[S].push(put(one(i), { at: [x + Math.cos(a) * ring, y + .078, z + Math.sin(a) * ring]})); }
    for (let i = 0; i < n2; i++) { const a = i / n2 * 6.283 + b * 2; P[S].push(put(one(i + 9), { at: [x + Math.cos(a) * ring * .45, y + .078 + r * 1.15, z + Math.sin(a) * ring * .45] })); }
    if (b === 0) for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; P.leaf.push(cyl(.001, .016, .008, 0x4f8c34, 5, x + Math.cos(a) * ring * .45, y + .078 + r * 2.35, z + Math.sin(a) * ring * .45)); }
  });

  // ---- top shelf: pineapples and melons
  const pine = (x, z, i) => {
    const s = .95 + hash(i, 1) * .15, g = lathe((far ? [[.045, 0], [.068, .09], [.03, .175], [0, .18]] : [[.045, 0], [.061, .03], [.067, .06], [.068, .09], [.062, .12], [.05, .15], [.026, .175]]).map(q => q.map(v => v * s)), 0xb8842c, far ? 5 : 7); const f = g; let n = 0; if (!far) { const p = f.attributes.position; for (let t = 0; t < p.count; t++) { const X = p.getX(t), Z = p.getZ(t), a = p.getY(t) / (.03 * s) * PI / 7; p.setX(t, X * Math.cos(a) + Z * Math.sin(a)); p.setZ(t, Z * Math.cos(a) - X * Math.sin(a)); } f.computeVertexNormals(); const c = f.attributes.color, q = new THREE.Color(); for (let t = 0; t < c.count; t += 3) { q.set(mix(0x8a6420, 0xc9943a, hash(n++, i))); for (let e = 0; e < 3; e++) q.toArray(c.array, (t + e) * 3); } } P.matte.push(put(g, { at: [x, 1.45, z] }));
    for (let j = 0; j < (far ? 4 : 8); j++) { const a = j * 2.4, t = j / 8, L = (.09 + t * .07) * s, o = .5 * (1 - t) + .12; P.leaf.push(put(skin([[[-.012, 0, 0], [.012, 0, 0]], [[-.009, L * .6, L * .25], [.009, L * .6, L * .25]], [[-.001, L, L * .7], [.001, L, L * .7]]], mix(0x3c6a44, 0x7fa06a, hash(j, i))), { at: [x + Math.sin(a) * .01, 1.45 + .168 * s, z + Math.cos(a) * .01], rot: [o, a, 0], })); }
  };
  pine(1.07, .5, 1); pine(.88, .52, 2); pine(-1.09, .5, 4); pine(-.94, .52, 5);
  const RIND = (x, y, z, c) => { const w = Math.sin(Math.atan2(z, x) * 6 + y * 30) > .1; c.set(w ? 0x2c5a2a : 0x7fa552); };
  const melon = (x, r, half, yaw) => { const g = shade(k.paint(new THREE.SphereGeometry(r, far ? 6 : half ? 8 : 11, far ? 3 : 5, 0, half ? PI : PI * 2), 0xffffff), RIND); const L = [g]; if (half) for (const [q, hex, d] of [[r, 0xdfe8b8, 0], [r * .9, 0xd8343a, .002]]) L.push(put(k.paint(new THREE.CircleGeometry(q, far ? 8 : 16), hex), { at: [0, 0, -d], rot: [0, PI, 0] })); if (half && !far) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; L.push(put(k.paint(new THREE.CircleGeometry(.009, 3), 0x241410), { at: [Math.cos(a) * r * .62, Math.sin(a) * r * .62, -.004], rot: [0, PI, 0], })); } P.paint.push(...put(cull(L, (a, b) => b < -.5), { at: [x, 1.45 + r * .96, .5], rot: [0, yaw, 0] })); };
  melon(.52, .115, false, .4); melon(.25, .112, true, .12); melon(-.42, .1, true, -.15); melon(-.69, .11, false, 1.4);

  // ---- poles and striped sheet
  const top = [.12, 2.56], fe = [-.98, 2.16], be = [.74, 2.27], HW = 1.38, NS = 15, SW = HW * 2 / NS, G1 = 0x1f6b43, W1 = 0xefece0;
  const roofY = (x, z) => { const t = z < top[0] ? (top[0] - z) / (top[0] - fe[0]) : (z - top[0]) / (be[0] - top[0]), e = z < top[0] ? fe[1] : be[1]; return top[1] + (e - top[1]) * t - Math.abs(Math.sin(x / HW * PI)) * .045 * Math.sin(Math.min(1, t) * PI * .8) - .012 * Math.sin(t * PI); };
  for (const x of [-1.165, 1.165]) for (const z of [-.585, .575]) P.metal.push(stick([x, .82, z], [x, roofY(HW, z) - .02, z], .017, 0x8d9294, .017, far ? 4 : 7));
  for (const x of [-1.165, 0, 1.165]) { if (far && x === 0) continue; P.metal.push(stick([x, fe[1] - .05, fe[0] + .02], [x, top[1] - .055, top[0]], .013, 0x8d9294, .013, far ? 3 : 6), stick([x, top[1] - .055, top[0]], [x, be[1] - .05, be[0] - .02], .013, 0x8d9294, .013, far ? 3 : 6)); }
  for (const [z, y] of [[fe[0] + .02, fe[1] - .05], [top[0], top[1] - .055], [be[0] - .02, be[1] - .05]]) P.metal.push(stick([-1.34, y, z], [1.34, y, z], .013, 0x8d9294, .013, far ? 3 : 6));
  const lining = g => { for (const at of Object.values(g.attributes)) { const w = at.itemSize, B = at.array; for (let i = 0; i < at.count; i += 3) for (let q = 0; q < w; q++) { const a = (i + 1) * w + q, b = (i + 2) * w + q, t = B[a]; B[a] = B[b]; B[b] = t; } } const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) n[i] *= -1; return g; };
  const zs = far ? [be[0], top[0], fe[0]] : [be[0], .45, top[0] + .04, top[0] - .04, -.42, fe[0]], fan = [];
  for (let i = 0; i < NS; i++) {
    const x0 = -HW + i * SW, x1 = x0 + SW, hex = i % 2 ? W1 : G1, rows = zs.map(z => [[x0, roofY(x0, z), z], [x1, roofY(x1, z), z]]);
    P.cloth.push(skin(rows, tone(hex, .96 + hash(i, 1) * .06)), lining(skin(rows.map(r => r.map(p => [p[0], p[1] - .006, p[2]])), tone(hex, .8))));
  }
  const flapPts = (w, d, n = far ? 2 : 5) => { const q = [[0, 0]]; q.push([0, -d * .55]); for (let i = 1; i < n; i++) { const a = PI + i / n * PI; q.push([w / 2 + Math.cos(a) * w / 2, -d * .55 + Math.sin(a) * d * .45]); } q.push([w, -d * .55], [w, 0]); return q; };
  const flap = (a, b, d, hex) => { // scalloped flap hung from the edge a..b
    const w = Math.hypot(b[0] - a[0], b[2] - a[2]), pts = flapPts(w, d), dx = (b[0] - a[0]) / w, dz = (b[2] - a[2]) / w, sl = (b[1] - a[1]) / w; for (const side of [0, 1]) { const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))).toNonIndexed(), p = g.attributes.position; if (side) for (let i = 0; i < p.count; i += 3) { const t = [p.getX(i), p.getY(i)]; p.setXY(i, p.getX(i + 1), p.getY(i + 1)); p.setXY(i + 1, ...t); } for (let i = 0; i < p.count; i++) { const u = p.getX(i), y = p.getY(i), out = .02 * Math.sin(-y / d * 2) + .012 * Math.sin(u / w * PI) * (-y / d) + (side ? -.002 : .002); p.setXYZ(i, a[0] + dx * u - dz * out * -1 * -1, a[1] + sl * u + y, a[2] + dz * u + dx * out); } g.computeVertexNormals(); fan.push(k.paint(g, side ? tone(hex, .82) : hex)); } };
  for (let i = 0; i < NS; i++) { const x0 = -HW + i * SW, x1 = x0 + SW, hex = i % 2 ? W1 : G1; flap([x1, roofY(x1, fe[0]), fe[0]], [x0, roofY(x0, fe[0]), fe[0]], .2, hex); if (!far || i % 2 === 0) flap([x0, roofY(x0, be[0]), be[0]], [x1, roofY(x1, be[0]), be[0]], .16, hex); }
  for (const s of [-1, 1]) for (const [za, zb, n] of [[fe[0], top[0], 6], [top[0], be[0], 3]]) for (let i = 0; i < n; i++) { const a = za + (zb - za) * i / n, b = za + (zb - za) * (i + 1) / n, X = s * HW, A_ = [X, roofY(X, a), a], B_ = [X, roofY(X, b), b], hex = (i + (n === 3)) % 2 ? G1 : W1; s > 0 ? flap(B_, A_, .16, hex) : flap(A_, B_, .16, hex); }
  P.cloth.push(...fan);

  // ---- lamps on a drooping flex
  const bz = -.8; if (!far) P.matte.push(tube(Array.from({ length: 11 }, (_, i) => { const x = -1.2 + i * .24; return [x, 2.06 + (i % 2 ? -.035 : .035), bz]; }), .005, 0x1a1a1a, 10, 3));
  for (let i = 0; i < 5; i++) { const x = -.96 + i * .48; P.glow.push(k.paint(new THREE.SphereGeometry(.036, far ? 5 : 6, far ? 3 : 4), 0xffdc9a, x, 1.945, bz)); if (!far) P.matte.push(cyl(.014, .017, .05, 0x1a1a1a, 4, x, 1.997, bz)); }

  // ---- hanging scale, paper bags
  if (!far) {
    const sx = -.93, sz = -.6, dy = 1.8; P.metal.push(stick([sx, dy + .1, sz], [sx, roofY(sx, sz) - .03, sz], .005, 0x777777, .005, 4), put(cyl(.112, .112, .055, 0xb9a05a, 14), { at: [sx, dy, sz], rot: [PI / 2, 0, 0] }), lathe([[.0, .004], [.1, .01], [.146, .036], [.1, 0], [0, -.004]].reverse(), 0xc8a552, 11, sx, 1.465, sz));
    for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .5; P.metal.push(stick([sx + Math.cos(a) * .14, 1.5, sz + Math.sin(a) * .14], [sx, 1.68, sz], .003, 0xb9a05a, .003, 3)); }
    cards.push(put(uvCard('dial', .2, .2), { at: [sx, dy, sz - .0285], rot: [0, PI, 0] }));
    for (let i = 0; i < 6; i++) P.matte.push(put(box(.13, .19, .005, tone(0xb48a58, .85 + hash(i, 2) * .25)), { at: [1.05, 1.75 - i * .004, -.62 + i * .008], rot: [.04 * (i - 2), .1, (hash(i, 4) - .5) * .2] })); P.matte.push(rod([1.03, 1.82, -.6], [1.03, roofY(1.03, -.6) - .02, -.6], .003, 0xd8cfb4, .003, 3));
    P.matte.push(...put(hand(77, 6), { at: [.62, 1.86, -.86], rot: [PI * .5 + .25, 0, 0] }), rod([.62, 1.96, -.86], [.62, 2.14, -.86], .003, 0xd8cfb4, .003, 3));
  }

  // ---- on the pavement: a sack of spuds, slatted boxes, cabbages
  const slat = (x, z, w, h, d, y = 0, yaw = 0, rows = 3) => { const g = [], n = far ? 1 : rows, sh = far ? h : h / n * .76; for (let i = 0; i < n; i++) { const yy = far ? h / 2 : (i + .5) * h / n; for (const s of [-1, 1]) g.push(box(w, sh, .012, tone(WD(i + s + 2), .92), 0, yy, s * d / 2), box(.012, sh, d - .012, tone(WD(i + 2), .86), s * w / 2, yy, 0)); } if (!far) for (const a of [-1, 1]) g.push(box(.03, h, .02, 0x8c6a42, a * (w / 2 - .03), h / 2, -d / 2 + .012)); g.push(box(w - .02, .012, d - .02, 0x6b5030, 0, .02, 0)); P.matte.push(...put(cull(g, under), { at: [x, y, z], rot: [0, yaw, 0] })); };
  slat(.4, -.1, .56, .24, .4, 0, 0, 2); slat(.38, -.08, .56, .24, .4, .245, .06, 2); slat(1.32, -.2, .46, .27, .5, 0, -.05);
  if (far) P.matte.push(box(.42, .12, .44, 0x5f8a46, 1.32, .28, -.2)); else for (let j = 0; j < 4; j++) { P_ = { matte: P.matte, leaf: P.leaf, at: [1.32 + (j % 2 - .5) * .2, .27, -.2 + ((j >> 1) - .5) * .22] }; leafy(.085, 0x8fb765, 0x4d7f3c, j * 5 + 2, .07); }
  const HS = 0xa3845a, SX = -1.36, SZ = -.32; P.cloth.push(shade(lathe([[.17, 0], [.215, .07], [.22, .2], [.19, .36], [.165, .42], [.195, .47], [.2, .5], [.17, .485], [.15, .42]].slice(0, far ? 5 : 9), HS, far ? 6 : 11), (x, y, z, c) => c.multiplyScalar(.72 + Math.min(.3, y * .8) + .08 * Math.sin(Math.atan2(z, x) * 8)))); put(P.cloth.at(-1), { at: [SX, 0, SZ], rot: [0, .4, .02] });
  for (let i = 0; i < (far ? 1 : 6); i++) { const a = i * 2.4, q = far ? 0 : Math.sqrt(i / 6) * .13; P.matte.push(put(cull(round(far ? .14 : .05, mix(0xa88752, 0xc7a56b, hash(i, 1)), 6, .8), low_), { at: [SX + Math.cos(a) * q, .475 + (.13 - q) * .3 - (far ? .06 : 0), SZ + Math.sin(a) * q], rot: [0, a, 0], scale: [1.25, 1, 1] })); }

  // ---- lettering and prices
  cards.push(put(uvCard('fascia', 2.36, .165), { at: [0, .877, -.6465], rot: [0, PI, 0] }), put(uvCard('back', 2.1, .156), { at: [0, 1.25, .6285] }));
  const lows = ['apples', 'jaffas', 'bramley', 'lemons', 'toms'], tops = ['caulis', 'carrots', 'nanas', 'leeks', 'auberg'];
  for (let i = 0; i < 5; i++) { const j = hash(i, 5) - .5; price(lows[i], .2, .12, cx(i) + j * .1, 1.3, -.03, .2, j * .25); price(tops[i], .2, .12, cx(i) + j * -.12, 1.625, .37, .16, -j * .2); }
  price('star', .23, .23, .2355, 1.1, -.44, .02, 0);
  if (!far) price('squeeze', .36, .172, -.08, 1.86, .49, .05, 0, true);
  if (far) for (const s of ['paint', 'matte', 'metal']) P[s] = trim(P[s], (n, c) => (n[1] < -.9 && c[1] < 1.6) || (n[2] > .9 && c[1] > .8 && c[1] < 1.42 && c[2] < .4 && c[2] > -.4 && s !== 'metal')); // the far version drops undersides and hidden backs
  else for (const s of ['paint', 'matte']) P[s] = trim(P[s], (n, c) => (n[1] < -.9 && c[1] < 1.1 && c[1] > .02) || (s === 'matte' && n[2] > .9 && c[1] > .9 && c[1] < 1.42 && Math.abs(c[2]) < .4 && Math.abs(c[0]) < 1.18));
  const lit = ['paint', 'matte', 'cloth', 'leaf', 'fruit'].filter(s => P[s].length).map(s => ({ geo: merge(P[s].flat(9).filter(Boolean).map(g => g.index ? g.toNonIndexed() : g)), mat: s === 'fruit' ? underLamps(k, 'matte', BULBS, { roughness: .58 }, 'fruit') : underLamps(k, s, BULBS) }));
  return { parts: { metal: P.metal, glow: P.glow }, extra: [...lit, decal(merge(cards), A, A, c => draw(c, k.FONT), { clear: 1, key: 'fruit-stall', rough: .75, glow: .4 })] };
}
