// Covent Garden market building (Charles Fowler, 1830) in the middle of the Piazza. The id is historical.
// Built in the building's own frame (+x = along the halls towards Russell Street, +z = Jubilee Market side), then turned 35.6 degrees onto the map.
// Three ranges of shops with two iron-and-glass halls between them, granite colonnades outside, lodges at the corners, and a terrace at the east end.
const TURN = .6213, COS = Math.cos(TURN), SIN = Math.sin(TURN), map = (x, z) => [+(x * COS + z * SIN).toFixed(2), +(-x * SIN + z * COS).toFixed(2)];
const STALLS = [-23.5, -17, -10.5, 0, 6.5, 13, 19.5, 26].flatMap(x => [[x, -11.6], [x, -19.4]]);
const foot = (x, z, a, b) => [map(x - a, z - b), map(x + a, z - b), map(x + a, z + b), map(x - a, z + b)];
const PILLARS = [...Array.from({ length: 12 }, (_, i) => 5.6 + 3.136 * i).flatMap(x => [[x, 32.15], [-x, 32.15], [x, -32.15], [-x, -32.15]]), ...[39.95, 37.3, 34.65].flatMap((x, r) => Array.from({ length: 16 }, (_, i) => [x, (i - 7.5) * 2.95]).filter(p => !r || Math.abs(p[1]) > 2)), ...[-7.2, -4.9, -2.2, 2.2, 4.9, 7.2].map(z => [-35.25, z]), ...[-32.7, 32.7].flatMap(x => [-19, -12.2, 12.2, 19].map(z => [x, z]))];
export const meta = {
  id: 'royal_opera_house', name: 'Covent Garden Market',
  about: 'Fruit, vegetables and flowers were sold here for some 300 years, until the traders moved to Nine Elms in 1974.',
  kind: 'landmark',
  at: [51.511978, -0.12274],
  replaces: [27330, ...Array.from({ length: 40 }, (_, i) => 29462 + i), 32273, 32274, 32275, 32276, 32277, 32278, 32279],
  solid: [...STALLS.map(([x, z]) => foot(x, z, 1.35, .75)), ...PILLARS.map(([x, z]) => foot(x, z, .4, .4)), foot(-32.2, -4.7, .8, 3), foot(-32.2, 4.7, .8, 3)],
};
const BRICK = 0xb39d78, STONE = 0xcdc6b5, TRIM = 0xd6d0c1, SOOT = 0x9d9788, GRANITE = 0xa9a29a, SLATE = 0x586067, LEAD = 0x858c90, IRON = 0x2f4740, IRON2 = 0x43605a, WHITE = 0xe4e2d8, GLASS = 0xb4cdd0, BLACK = 0x15181a, RED = 0xa8121c, GOLD = 0xd9ab4c, SILVER = 0xd5dade, LAMP = 0xffd08a;
const SHOP = [0x1f3b31, 0x1d2a3e, 0x4a1a20, 0x1b1d1f, 0x2f4a3f, 0x3b3226];

/** Copies of the shared finishes that also show the lamplight after dark: warm in the halls, the avenue and the colonnades, a soft wash up the west front. */
const LIT = {}; function lamplit(k, slot) {
  if (LIT[slot]) return LIT[slot]; const base = k.materials()[slot], m = LIT[slot] = base.clone();
  m.onBeforeCompile = (s, r) => { base.onBeforeCompile(s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  if (uNight > .02) { float X = kP.x * ${COS.toFixed(5)} - kP.z * ${SIN.toFixed(5)}, Z = abs(kP.x * ${SIN.toFixed(5)} + kP.z * ${COS.toFixed(5)}), y = kP.y, up = normalize(kN).y, len = 1. - smoothstep(32.4, 33.4, abs(X));
    float hall = smoothstep(7.25, 7.4, Z) * (1. - smoothstep(23.5, 23.65, Z)) * len * (.72 + .28 * cos((X - 2.5) * 1.2566)) * (1. - .7 * smoothstep(5., 9.5, y)) * (up > .5 ? 1. - .4 * abs(Z - 15.6) / 8. : 1.);
    float walk = (1. - smoothstep(2.05, 2.2, Z)) * len * .85 * (1. - .7 * smoothstep(4.5, 8.5, y));
    float col = max(smoothstep(29.7, 29.9, Z) * (1. - smoothstep(32.4, 32.8, Z)) * (1. - smoothstep(36.5, 37., abs(X))), smoothstep(32.5, 33.2, X) * (1. - smoothstep(39.9, 40.4, X)) * (1. - smoothstep(22., 23.4, Z))) * .6 * (1. - smoothstep(4.9, 5.2, y));
    float west = smoothstep(32.5, 32.7, -X) * (1. - smoothstep(7.8, 8.6, Z)) * .55 * exp(-y * .07) * (up > .5 ? .5 : 1.);
    totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .74, .45) * uNight * .5 * max(max(hall, walk), max(col, west)); }`); };
  m.customProgramCacheKey = () => 'covent-lit-' + slot; m.name = slot; return m;
}

export function build(k, detail) {
  const { THREE, cyl, lathe, plate, archPts, wallWith, put, roof, balustrade, column, body, hash, decal } = k, far = detail > 0, PI = Math.PI;
  // ---- a fast bag: triangles go straight into arrays, through the current placement
  const bags = {}, M0 = new THREE.Matrix4().makeRotationY(TURN); let X = M0.clone(), flip = false; const cc = new Map(), tc = new THREE.Color();
  const lin = h => { let c = cc.get(h); if (!c) { tc.set(h); cc.set(h, c = [tc.r, tc.g, tc.b]); } return c; }, bag = s => bags[s] ||= { p: [], n: [], c: [], u: [] };
  const vert = (b, x, y, z, nx, ny, nz, r, g, bl, u, v) => { const e = X.elements; b.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); b.n.push(e[0] * nx + e[4] * ny + e[8] * nz, e[1] * nx + e[5] * ny + e[9] * nz, e[2] * nx + e[6] * ny + e[10] * nz); b.c.push(r, g, bl); b.u.push(u, v); };
  /** Do f() with things placed at x,y,z, turned by ry; mz = -1 mirrors front to back, mx = -1 left to right. */
  const at = (x, y, z, ry, f, mx = 1, mz = 1) => { const X0 = X, f0 = flip; X = X0.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)).multiply(new THREE.Matrix4().makeRotationY(ry)).multiply(new THREE.Matrix4().makeScale(mx, 1, mz)); if (mx * mz < 0) flip = !flip; f(); X = X0; flip = f0; };
  const both = f => { f(1); at(0, 0, 0, 0, () => f(-1), 1, -1); };          // south side, then the same mirrored to the north
  const G = (slot, g, x = 0, y = 0, z = 0) => { for (const q of [g].flat(3)) { if (!q) continue; const b = bag(slot), P = q.attributes.position.array, N = q.attributes.normal.array, C = q.attributes.color.array, n = P.length / 9; for (let t = 0; t < n; t++) for (const j of flip ? [0, 2, 1] : [0, 1, 2]) { const i = t * 9 + j * 3; vert(b, P[i] + x, P[i + 1] + y, P[i + 2] + z, N[i], N[i + 1], N[i + 2], C[i], C[i + 1], C[i + 2], 0, 0); } } };
  const quad = (slot, a, b, c, d, hex, uv = [0, 0, 0, 0], two = false) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l); const [r, g, bl] = lin(hex), B = bag(slot), T = [uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]], V = [a, b, c, d]; for (const s of two ? [1, -1] : [1]) for (const i of (s > 0) !== flip ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) vert(B, ...V[i], n[0] * s, n[1] * s, n[2] * s, r, g, bl, T[i * 2], T[i * 2 + 1]); };
  /** Box from its centre. skip: faces nobody sees, letters of LRTBFK (left right top bottom front back) */
  const box = (slot, w, h, d, hex, x = 0, y = 0, z = 0, skip = '') => { const a = x - w / 2, b = x + w / 2, c = y - h / 2, e = y + h / 2, f = z - d / 2, g = z + d / 2, q = (s, ...p) => skip.includes(s) || quad(slot, ...p, hex); q('F', [a, c, g], [b, c, g], [b, e, g], [a, e, g]); q('K', [b, c, f], [a, c, f], [a, e, f], [b, e, f]); q('R', [b, c, g], [b, c, f], [b, e, f], [b, e, g]); q('L', [a, c, f], [a, c, g], [a, e, g], [a, e, f]); q('T', [a, e, g], [b, e, g], [b, e, f], [a, e, f]); q('B', [a, c, f], [b, c, f], [b, c, g], [a, c, g]); };
  /** Square bar between two points: glazing bars, rafters, wires. */
  const bar = (slot, a, b, w, hex, h = w) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), s = Math.abs(d[1]) / L > .99 ? [1, 0, 0] : [d[2], 0, -d[0]], sl = Math.hypot(...s), S = s.map(q => q / sl * w / 2), D = d.map(q => q / L), U = [S[1] * D[2] - S[2] * D[1], S[2] * D[0] - S[0] * D[2], S[0] * D[1] - S[1] * D[0]].map(q => q / (w / 2) * h / 2), p = (o, i, j) => [0, 1, 2].map(q => o[q] + S[q] * i + U[q] * j), R = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; for (let i = 0; i < 4; i++) { const m = R[i], n = R[(i + 1) % 4]; quad(slot, p(a, ...m), p(b, ...m), p(b, ...n), p(a, ...n), hex); } };
  const tone = (hex, i, j = 0, a = .1) => { const m = 1 + (hash(i, j) - .5) * a, f = s => Math.min(255, Math.round((hex >> s & 255) * m)); return f(16) << 16 | f(8) << 8 | f(0); };
  const pane = (a, b, c, d) => quad('clear', a, b, c, d, GLASS, undefined, !far);

  // ---- lettering and shop windows, one picture for all of them: 8 displays (512 x 384) over 16 signs (512 x 64)
  const cell = i => [(i % 4) / 4 + .001, 1 - (Math.floor(i / 4) + 1) * .375 + .001, (i % 4 + 1) / 4 - .001, 1 - Math.floor(i / 4) * .375 - .001], word = i => [(i % 4) / 4 + .001, .25 - (Math.floor(i / 4) + 1) / 16 + .001, (i % 4 + 1) / 4 - .001, .25 - Math.floor(i / 4) / 16 - .001];
  const pic = (uv, w, h, x, y, z) => quad('atlas', [x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], 0xffffff, flip ? [uv[2], uv[1], uv[0], uv[3]] : uv);
  const carve = (i, w, h, x, y, z) => quad('carved', [x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], 0xffffff, flip ? [1, 1 - (i + 1) / 3, 0, 1 - i / 3] : [0, 1 - (i + 1) / 3, 1, 1 - i / 3]);
  const KIND = [[4, 0], [5, 1], [6, 2], [7, 3], [8, 4], [9, 5], [10, 6], [11, 7], [12, 7], [13, 3]];

  // ---- stock parts
  const ring = (R, r, hex, d = r * 2, n = 14) => { const c = q => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 2 * PI) * q, Math.sin(i / n * 2 * PI) * q]); return plate(c(R + r), d, hex, [c(R - r)]); };
  const CH = 4.4, tuscan = far ? cyl(.27, .33, CH, GRANITE, 6, 0, CH / 2) : [lathe([[.43, .16], [.43, .27], [.33, .36], [.32, 1.5], [.275, CH - .48], [.32, CH - .45], [.28, CH - .4], [.28, CH - .28], [.39, CH - .16]], GRANITE, 10)], tuscan2 = far ? null : lathe([[.43, .16], [.43, .27], [.32, .36], [.275, CH - .48], [.32, CH - .44], [.28, CH - .28], [.39, CH - .16]], GRANITE, 8);
  const col = (x, z, i = 0, inner = false) => { if (!far) { box('plain', .9, .17, .9, SOOT, x, .085, z, 'B'); box('plain', .86, .17, .86, tone(GRANITE, i, 4), x, CH - .085, z); } G('plain', inner ? tuscan2 : tuscan, x, 0, z); };
  const orb = far ? null : [new THREE.SphereGeometry(1, 12, 9).toNonIndexed(), new THREE.SphereGeometry(1, 8, 6).toNonIndexed()], orbs = {};
  const bauble = (slot, hex, r, x, y, z, top) => { if (far) return; const g = orbs[slot + hex + r] ||= k.paint(orb[r > .45 ? 0 : 1].clone().scale(r, r, r), hex); G(slot, g, x, y, z); box('gold', r * .24, r * .2, r * .24, GOLD, x, y + r * 1.05, z, 'BT'); bar('paint', [x, y + r, z], [x, top, z], .018, BLACK); };
  const BULB = far ? null : k.paint(new THREE.TetrahedronGeometry(.1), LAMP), bulbs = (a, b, n) => { for (let i = 0; i <= n && !far; i++) G('glow', BULB, ...a.map((v, q) => v + (b[q] - v) * i / n)); };
  const HUES = [['paint', RED], ['gold', GOLD], ['metal', SILVER]];
  const lantern = (x, y, z, drop = .5) => { if (far) return; at(x, y, z, 0, () => { G('glow', LANT); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) bar('paint', [a * .12, -.26, b * .12], [a * .18, .2, b * .18], .03, BLACK); G('paint', HAT); bar('paint', [0, .3, 0], [0, .3 + drop, 0], .03, BLACK); }); };
  const LANT = far ? null : k.spire(.11, -.25, .2, LAMP, 4, .165), HAT = far ? null : k.spire(.22, .2, .4, BLACK, 4, .05);

  /** One shop, facing +z, w wide between pier centres, standing on a wall face at z = 0. */
  const bay = (w, seed, { h = CH, pier = BRICK, slot = 'brick', sign = true, deep = .34, lite = false } = {}) => {
    const i = Math.floor(hash(seed, 7) * 9.99), [s, v] = KIND[i], hue = SHOP[Math.floor(hash(seed, 3) * 5.99)], c = w - .56, left = hash(seed, 5) > .5 ? 1 : -1;
    box(slot, .56, h, deep, tone(pier, seed, 1), -w / 2, h / 2, deep / 2, 'KB'); if (far) { quad('window', [-c / 2, .5, .03], [c / 2, .5, .03], [c / 2, 3, .03], [-c / 2, 3, .03], 0x2a2a28); box('paint', c, .55, .2, hue, 0, 3.3, .1, 'KLRB'); return; }
    box('plain', .64, .3, deep + .08, SOOT, -w / 2, .15, deep / 2 + .02, 'KB'); box('plain', .66, .14, deep + .1, TRIM, -w / 2, h - .6, deep / 2 + .02, 'K');
    const dw = .95, ww = c - dw, wx = -left * dw / 2, dx = left * (c - dw) / 2;
    box('paint', ww, .62, .2, hue, wx, .31, .1, 'KB'); if (!lite) box('paint', ww - .3, .34, .03, tone(hue, seed, 2, .5), wx, .32, .21, 'KBLR'); pic(cell(v), ww, 1.98, wx, 1.62, .05);
    for (let j = 0; j <= 2; j++) if (!lite || j === 1) box('paint', .06, 2.1, .12, hue, wx + (j / 2 - .5) * (ww - .06), 1.66, .1, 'KTB'); box('paint', ww, .07, .1, hue, wx, 2.62, .1, 'K');
    box('paint', dw, 2.05, .05, tone(hue, seed, 9, .3), dx, 1.05, .03, 'KB'); quad('window', [dx - .32, .95, .062], [dx + .32, .95, .062], [dx + .32, 1.95, .062], [dx - .32, 1.95, .062], 0x55432c); if (!lite) box('gold', .05, .16, .06, GOLD, dx - left * .37, 1.05, .08, 'KTB'); for (const q of lite ? [-left] : [-1, 1]) box('paint', .07, 2.6, .14, hue, dx + q * (dw / 2 - .035), 1.3, .08, 'KB'); box('paint', dw, .07, .12, hue, dx, 2.1, .08, 'K');
    quad('window', [-c / 2, 2.12, .045], [c / 2, 2.12, .045], [c / 2, 3.05, .045], [-c / 2, 3.05, .045], 0x6d5a3c); for (let j = 1; j < 4 && !lite; j++) box('paint', .04, .4, .06, hue, (j / 4 - .5) * c, 2.84, .07, 'KTB');
    box('paint', c, .52, .22, hue, 0, 3.3, .11, 'KLR'); box('paint', c + .06, .09, .34, tone(hue, seed, 4, .4), 0, 3.6, .17, 'K'); if (sign) pic(word(s), Math.min(c - .2, 2.6), .33, 0, 3.3, .226);
  };
  /** Sash window on a flat wall face at z = 0. */
  const sash = (x, y, w, h, lite = false, frame = WHITE, sur = TRIM) => { quad('window', [x - w / 2, y, .02], [x + w / 2, y, .02], [x + w / 2, y + h, .02], [x - w / 2, y + h, .02], 0x2b333a); if (far) return; for (const s of [-1, 1]) box('plain', .16, h + .16, .16, sur, x + s * (w / 2 + .08), y + h / 2 + .08, .08, 'KB'); box('plain', w + .32, .2, .2, sur, x, y + h + .1, .1, 'K'); box('plain', w + .5, .12, .26, sur, x, y - .06, .13, 'K'); for (const f of [-.5, 0, .5]) box('paint', f ? .06 : .035, h, .05, frame, x + f * (w - .06), y + h / 2, .045, 'KTB'); for (const f of lite ? [0, .5, 1] : [0, .25, .5, .75, 1]) box('paint', w, f === .5 ? .06 : .035, .05, frame, x, y + .03 + f * (h - .06), .045, 'KLR'); };
  /** Classical beam along x, front face at z = 0, from y0 up: architrave, frieze, cornice. */
  const beam = (L, y0, h, d, hex = STONE, x = 0) => { box('plain', L, h * .36, d, tone(hex, 3, y0), x, y0 + h * .18, -d / 2); box('plain', L, h * .36, d - .06, tone(hex, 5, y0), x, y0 + h * .54, -d / 2 - .03); if (!far) box('plain', L + .1, .05, d, SOOT, x, y0 + h * .7, -d / 2 + .05); box('plain', L + .3, h * .16, d + .1, TRIM, x, y0 + h * .8, -d / 2 + .1); box('plain', L + .5, h * .12, d + .2, TRIM, x, y0 + h * .94, -d / 2 + .15); };
  const gable = (w, h, d, relief) => { G('plain', plate([[-w / 2, 0], [w / 2, 0], [0, h]], d, 0xbdb6a6), 0, 0, -d / 2); const s = Math.atan2(h, w / 2), L = Math.hypot(w / 2, h) + .35; for (const m of [-1, 1]) for (const [t, o, q, c] of [[.2, .12, .22, STONE], [.14, .29, .36, TRIM]]) G('plain', put(k.box(L, t, d + q, c, 0, o, 0), { rot: [0, 0, -m * s], at: [m * w / 4 + 0, h / 2, -d / 2 + q / 2] })); box('plain', w + .5, .18, d + .3, TRIM, 0, .05, -d / 2 + .15); relief?.(); };

  // ================= outer ranges with their colonnades, north and south alike
  const P0 = 5.6, STEP = 3.136;
  both(side => {
    const sd = side * 50;
    for (const m of [-1, 1]) for (let i = 0; i < 12; i++) col(m * (P0 + STEP * i), 32.15, i + sd);
    at(0, 0, 32.7, 0, () => { for (const m of [-1, 1]) beam(35.9, CH, 1, .95, STONE, m * 22.6); });
    for (const m of [-1, 1]) at(m * 40.55, 0, 31.3, m * PI / 2, () => beam(2.8, CH, 1, .9));
    box('plain', 81, .08, 3, 0xc9c4b6, 0, 4.75, 31, 'LRFK');                              // colonnade ceiling
    for (const [a, b] of [[-36.9, -7.3], [-4.6, 36.9]]) { box('brick', b - a, 5.3, 6.3, BRICK, (a + b) / 2, 2.65, 26.7, 'B'); }
    G('roof', put(roof(73.7, 9.7, 2.7, SLATE), { at: [0, 5.35, 27.95] })); box('roof', 73.7, .12, .34, LEAD, 0, 8.06, 27.95, 'B');
    for (const m of [-1, 1]) for (let i = 0; i < 10; i++) { const x = m * (P0 + STEP * (i + .5)); if (m < 0 && !i) continue; at(x, 0, 29.85, 0, () => bay(STEP, i + (m > 0 ? 20 : 40) + sd)); if (i % 2) lantern(x, 3.75, 31.1, .65); }
    // the cross passage
    at(-6.6, 0, 30.2, 0, () => { G('brick', wallWith(4.2, 4.7, .35, BRICK, [{ x: .65, y: 0, w: 2.5, h: 3.5 }]), 0, 0, -.18); }); at(-6.6, 0, 23.2, PI, () => G('brick', wallWith(4.2, 5.3, .35, BRICK, [{ x: -.65, y: 0, w: 2.5, h: 3.5 }]), 0, 0, -.18));
    // shops looking into the hall
    if (!far) { for (let i = 0; i < 20; i++) { const x = -30.4 + i * 3.2; if (x > -9 && x < -3) continue; at(x, 0, 23.55, PI, () => bay(3.2, i + 70 + sd, { lite: true })); } }
    // seen from afar: dark shopfronts under one fascia down both sides of the hall
    if (far) for (const [z, r, a, b] of [[23.55, PI, -32, 32], [7.35, 0, -31.5, 32]]) at(0, 0, z, r, () => { const n = 10, w = (b - a) / n; box('paint', b - a, .55, .2, SHOP[4], 0, 3.3, .1, 'KLRB'); for (let i = 0; i < n; i++) { const x = a + (i + .5) * w; quad('window', [x - w * .43, .5, .04], [x + w * .43, .5, .04], [x + w * .43, 3, .04], [x - w * .43, 3, .04], 0x2a2a28); } });
    if (!far) box('plain', 66, .3, .5, TRIM, 0, 4.7, 23.35, 'K'); box('brick', 66, .8, .4, BRICK, 0, 5.2, 23.4, 'B');
    // middle pavilion with its pediment
    at(0, 0, 33.8, 0, () => {
      G('stone', wallWith(9.2, 7.6, .7, STONE, [{ x: 0, y: 0, w: 5.2, h: 4.35, rise: 'segment' }]), 0, 0, -.35); beam(9.2, CH, .9, .12); beam(9.2, 7.25, .75, .8); at(0, 8, 0, 0, () => gable(9.2, 1.95, .7));
      if (!far) { for (const x of [-4.2, -3.1, 3.1, 4.2]) { box('plain', .6, 4.1, .14, TRIM, x, 2.2, .07, 'K'); box('plain', .74, .2, .24, TRIM, x, 4.26, .1, 'K'); box('plain', .74, .34, .22, SOOT, x, .17, .1, 'KB'); } G('plain', put(cyl(.6, .6, .1, 0x8f897b, 20), { rot: [PI / 2, 0, 0], at: [0, 8.8, -.06] })); G('plain', put(ring(.64, .08, TRIM, .16, 20), { at: [0, 8.8, -.02] })); }
      for (const x of [-2.7, 0, 2.7]) sash(x, 5.55, 1.15, 1.45); carve(0, 5.6, .42, 0, 4.88, .1);
      if (!far) for (const [x, i] of [[-1.5, 0], [0, 1], [1.5, 2]]) bauble(...HUES[i], i === 1 ? .42 : .3, x, i === 1 ? 3.5 : 3.75, -.35, 4.4);
    });
    for (const m of [-1, 1]) at(m * 4.6, 0, 28.5, m * PI / 2, () => { box('brick', 9.8, 2.9, .3, BRICK, 0, 6.4, -.15); beam(9.9, 7.25, .75, .3); }); G('roof', put(roof(8.2, 9.7, 1.95, SLATE), { rot: [0, PI / 2, 0], at: [0, 8, 29.55] })); box('roof', 9.2, .1, 2.6, LEAD, 0, 7.98, 24.4);
    at(0, 0, 29.85, 0, () => { bay(4.4, sd + 91, { sign: true }); at(-3, 0, 0, 0, () => box('brick', 1.8, 4.4, .3, BRICK, 0, 2.2, .15)); at(3.2, 0, 0, 0, () => box('brick', 1.8, 4.4, .3, BRICK, 0, 2.2, .15)); });
    // corner lodges
    for (const m of [-1, 1]) at(m * 40.25, 0, 26.6, 0, () => {
      const W = 6.75; for (const [r, a] of [[0, 1], [PI, 2], [PI / 2, 3], [-PI / 2, 4]]) at(0, 0, 0, r, () => at(0, 0, W / 2, 0, () => {
        const out = (r === PI / 2 && m > 0) || (r === -PI / 2 && m < 0);
        G('brick', wallWith(W, 8.6, .4, BRICK, far ? [] : [{ x: 0, y: 0, w: 3, h: 3.75 }]), 0, 0, -.2);
        if (far) { quad('window', [-1.4, .4, .02], [1.4, .4, .02], [1.4, 3.3, .02], [-1.4, 3.3, .02], 0x2b333a); } else {
          at(0, 0, -.42, 0, () => { const [s, v] = KIND[(a * 3 + (m > 0) + (side > 0) * 4) % 9]; pic(cell(v), 3.1, 2.05, 0, 1.65, .06); quad('window', [-1.6, 2.65, .06], [1.6, 2.65, .06], [1.6, 3.9, .06], [-1.6, 3.9, .06], 0x6d5a3c); box('paint', 3, .65, .16, SHOP[0], 0, .32, .1, 'KB'); for (let j = -2; j <= 2; j++) box('paint', .06, j ? 2 : 2, .1, SHOP[0], j * .74, 1.6, .1, 'KTB'); box('paint', 3, .4, .16, SHOP[0], 0, 2.72, .12); pic(word(s), 2.5, .31, 0, 2.72, .206); for (let j = 1; j < 6; j++) { const t = j / 6 * PI; bar('paint', [Math.cos(t) * .4, 2.95, .1], [Math.cos(t) * 1.5, 2.7 + Math.sin(t) * 1.1, .1], .045, SHOP[0]); } });
          G('plain', plate([...archPts(3.6, 4.05, 'round', 14).slice(2), [-1.8, 0], [-1.5, 0], ...archPts(3, 3.75, 'round', 14).slice(2).reverse(), [1.5, 0], [1.8, 0]], .14, TRIM), 0, 0, .06); box('plain', .42, .6, .26, TRIM, 0, 3.98, .1);
          for (const s of [-1, 1]) for (let j = 0; j < 15; j++) { if (j === 8) continue; const L = j % 2 ? .52 : .78; box('stone', L, .5, .1, tone(STONE, j + a * 9, s + 2), s * (W / 2 - L / 2 + .05), .32 + j * .56, .03, 'K'); }
          if (out) lantern(0, 4.02, .55, .2);
        }
        box('plain', W + .3, .3, .22, TRIM, 0, 4.75, .1, 'K'); for (const x of [-1.9, 0, 1.9]) sash(x, 5.75, 1.05, 1.75); box('plain', W + .2, .35, .2, STONE, 0, 8.3, .05); box('plain', W + .7, .16, .6, TRIM, 0, 8.55, .1); box('plain', W + 1, .16, .8, TRIM, 0, 8.7, .1);
      }));
      G('roof', k.spire(3.75, 8.76, 10.4, SLATE)); if (!far) { box('brick', .9, 1.7, .9, BRICK, -m * 2.2, 9.9, 0); box('plain', 1.05, .16, 1.05, TRIM, -m * 2.2, 10.75, 0); for (const z of [-.22, .22]) G('matte', cyl(.13, .16, .5, 0xa86a48, 8, -m * 2.2, 11.05, z)); }
    });
  });

  // ================= the two halls: iron, glass, baubles
  const HC = 15.6, prof = [[9.7, 8.5, 32.7], [5.7, 11, 28.8], [3.4, 12.5, 26]], roofAt = o => o > 5.7 ? 11 - (o - 5.7) * .625 : 12.5 - (o - 3.4) * .652;
  both(side => at(0, 0, HC * 1, 0, () => {
    for (let j = 0; j < 2; j++) { const [a, y, u] = prof[j], [b, v, w] = prof[j + 1]; for (const s of [-1, 1]) { const q = [[-u, y, a], [u, y, a], [w, v, b], [-w, v, b]]; at(0, 0, 0, s > 0 ? 0 : PI, () => pane(...q)); at(0, 0, 0, s > 0 ? 0 : PI, () => pane([u, y, a], [u, y, -a], [w, v, -b], [w, v, b])); } }
    for (const s of [0, PI]) at(0, 0, 0, s, () => { pane([-26, 12.5, 3.4], [26, 12.5, 3.4], [26, 14, 3.4], [-26, 14, 3.4]); pane([-26.3, 14, 3.8], [26.3, 14, 3.8], [23.6, 16, 0], [-23.6, 16, 0]); pane([26, 12.5, 3.4], [26, 12.5, -3.4], [26, 14, -3.4], [26, 14, 3.4]); quad('clear', [26.3, 14, 3.8], [26.3, 14, -3.8], [23.6, 16, 0], [23.6, 16, 0], GLASS);
      // frame
      for (const [a, y, u, t] of [[9.7, 8.5, 32.7, .26], [5.7, 11, 28.8, .16], [3.4, 12.5, 26, .2], [3.8, 14, 26.3, .24]]) { bar('paint', [-u, y, a], [u, y, a], t, IRON2); bar('paint', [u, y, a], [u, y, -a], t, IRON2); }
      const n = far ? 13 : 40, tk = far ? .12 : .06; for (let i = 0; i <= n; i++) { const x = (i / n - .5) * 2, big = !far && i % 5 === 0 ? .13 : tk, L = [[x * 32.7, 8.5, 9.7], [x * 26, 12.5, 3.4]]; bar('paint', L[0], L[1], big, IRON2); if (i % 2 === 0 || far) { bar('paint', [x * 26, 12.5, 3.4], [x * 26, 14, 3.4], tk, IRON2); } bar('paint', [x * 26.3, 14, 3.8], [x * 23.6, 16, 0], big, IRON2); }
      const e = far ? 4 : 12; for (let i = 1; i < e; i++) { const f = i / e * 2 - 1; bar('paint', [32.7, 8.5, f * 9.7], [26, 12.5, f * 3.4], tk, IRON2); if (i % 2 === 0) bar('paint', [26, 12.5, f * 3.4], [26, 14, f * 3.4], tk, IRON2); if (i % 2 === 0) bar('paint', [26.3, 14, f * 3.8], [23.6, 16, 0], tk, IRON2); }
    });
    bar('paint', [-23.7, 16.05, 0], [23.7, 16.05, 0], .3, IRON2);
    if (far) return;
    box('stone', 65.4, .06, 15.4, 0xa49c8c, 0, .03, 0, 'BLRFK');
    // ribs on iron columns
    const N = 10, E = (t, a, b) => [Math.cos(t) * a, 6.6 + Math.sin(t) * b], rib = [...Array.from({ length: N + 1 }, (_, i) => E(i / N * PI, 7.55, 5.3)), ...Array.from({ length: N + 1 }, (_, i) => E((1 - i / N) * PI, 7.25, 5)) ], RIB = plate(rib, .16, IRON), RIBLOW = plate(rib.map(([u, y]) => [u, 6.6 + (y - 6.6) * .58]), .16, IRON), RING = plate(archPts(.01, .01).slice(0, 0).concat(Array.from({ length: 9 }, (_, i) => [Math.cos(i / 4.5 * PI) * .5, Math.sin(i / 4.5 * PI) * .5])), .08, IRON2, [Array.from({ length: 9 }, (_, i) => [Math.cos(i / 4.5 * PI) * .4, Math.sin(i / 4.5 * PI) * .4])]), POST = lathe([[.24, 0], [.24, .3], [.14, .5], [.11, 4.4], [.17, 4.5], [.11, 4.65], [.2, 6.6]], IRON, 6);
    for (let i = 0; i < 13; i++) { const x = -30 + i * 5, low = i % 12 === 0, f = low ? .58 : 1; at(x, 0, 0, PI / 2, () => {
      G('paint', low ? RIBLOW : RIB); for (const s of [-1, 1]) { G('paint', POST, s * 7.4, 0, 0); if (!low) G('paint', RING, s * 7.0, 9.05, 0); bar('paint', [s * 7.45, 6.6, 0], [s * 7.45, roofAt(7.45), 0], .12, IRON); if (!low) bar('paint', [s * 5.7, 10.2, 0], [s * 5.7, 11, 0], .1, IRON); }
      if (!low) { bar('paint', [0, 11.9, 0], [0, 14, 0], .08, IRON); bar('paint', [-3.4, 12.4, 0], [3.4, 12.4, 0], .14, IRON); }
      for (let j = 1; j < 11; j++) { const [u, y] = E(j / 11 * PI, 7.2, 4.95); G('glow', BULB, u, 6.6 + (y - 6.6) * f, .1); }
    }); }
    for (let i = 0; i < 12; i++) { const x = -27.5 + i * 5, h = HUES[i % 3], h2 = HUES[(i + 1) % 3], h3 = HUES[(i + 2) % 3], top = i % 11 ? 12.4 : 11; bauble(...h, .85, x, 8.2 + (i % 2) * .5, 0, top); bauble(...h2, .42, x + .9, 7.1 + (i % 3) * .3, -3.3, top); bauble(...h3, .42, x - .9, 7.4 - (i % 2) * .4, 3.3, top); if (i % 2) lantern(x, 6.1, 0, 1.2 + (i % 2) * .5); }
    for (const s of [-1, 1]) { pane([-32.5, 5.6, s * 7.7], [32.5, 5.6, s * 7.7], [32.5, 8.5, s * 7.7], [-32.5, 8.5, s * 7.7]); if (s > 0) for (let i = 0; i <= 26; i++) bar('paint', [-32.5 + i * 2.5, 5.6, 7.7], [-32.5 + i * 2.5, 8.5, 7.7], .07, IRON2); }
  }));
  // hall ends: a great iron fan over each entrance
  both(side => { for (const m of [-1, 1]) at(m * 32.7, 0, HC, m * PI / 2, () => {
    const w = 15.6, a = 7.1, b = 3.15, y0 = 4.95, n = far ? 10 : 24, el = (t, f = 1) => [Math.cos(t) * a * f, y0 + Math.sin(t) * b * f], ring = Array.from({ length: n + 1 }, (_, i) => el(i / n * PI));
    G('paint', plate([[-w / 2, 4.5], [w / 2, 4.5], [w / 2, 8.6], [-w / 2, 8.6]], .22, IRON, [ring])); for (let i = 0; i < n; i++) { const p = ring[i], q = ring[i + 1]; quad('clear', [0, y0, 0], [p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], 0], GLASS, undefined, true); }
    for (const f of far ? [1.02] : [1.02, .66, .3]) for (let i = 0; i < n; i++) bar('paint', [...el(i / n * PI, f), .1], [...el((i + 1) / n * PI, f), .1], f > 1 ? .16 : .09, f > 1 ? WHITE : IRON2); const r = far ? 6 : 14; for (let i = 0; i <= r; i++) { const t = i / r * PI; bar('paint', [...el(t, .3), .06], [...el(t, 1), .06], .075, WHITE); }
    box('paint', w, .5, .4, IRON, 0, 4.72, 0); box('paint', w + .1, .1, .52, IRON2, 0, 5.0, 0); box('paint', w + .5, .22, .5, IRON2, 0, 8.6, 0);
    for (const s of [-1, 1]) { box('stone', .95, 8.5, 1, STONE, s * 7.5, 4.25, 0, 'B'); box('plain', 1.15, .4, 1.2, SOOT, s * 7.5, .2, 0, 'B'); box('plain', 1.15, .24, 1.2, TRIM, s * 7.5, 4.6, 0); box('plain', 1.2, .24, 1.25, TRIM, s * 7.5, 8.6, 0); }
    if (far) return; if (m < 0) for (let i = 0; i < 23; i++) { const [x, y] = el(i / 22 * PI, 1.02); G('glow', BULB, x, y, .24); }
    if (m < 0) box('paint', 5.6, .62, .1, SHOP[0], 0, 4.72, .24); const sg = m < 0 ? (side > 0 ? 3 : 1) : (side > 0 ? 3 : 1); pic(word(sg), 5, .5, 0, 4.72, .3);
    for (const s of [-1, 1]) { G('paint', cyl(.1, .13, 4.5, IRON, 10, s * 3.4, 2.25, 0)); G('paint', cyl(.24, .24, .3, IRON, 10, s * 3.4, .15, 0)); for (const q of [-1, 1]) bar('paint', [s * 3.4, 3.6, 0], [s * 3.4 + q * .8, 4.5, 0], .09, IRON); lantern(s * 5.3, 3.9, .1, .3); }
    if (m < 0) for (const [x, i, R] of [[0, 0, .62], [-1.9, 1, .42], [1.9, 2, .42]]) bauble(...HUES[i], R, x, 3.75 - R * .6 + Math.abs(x) * .1, .2, 4.5);
  }); });

  // ================= central range and its avenue
  both(side => {
    for (const [a, b] of [[-32.35, -7.3], [-4.7, 32.5]]) box('brick', b - a, 8.5, 5.3, BRICK, (a + b) / 2, 4.25, 4.7, 'B'); box('brick', 2.8, 4.6, 5.3, BRICK, -6, 6.2, 4.7); box('roof', 64, .12, 6.3, LEAD, 0, 8.55, 4.7, 'B');
    if (!far) for (let i = 0; i < 20; i++) { const x = -29.9 + i * 3.2; if (x > -9 && x < -3) { continue; } at(x, 0, 7.35, 0, () => bay(3.2, i + 170 + side * 50, { lite: true })); at(x, 0, 2.05, PI, () => bay(3.2, i + 330 + side * 50, { lite: true })); at(x, 0, 7.4, 0, () => sash(0, 5.7, 1.2, 1.7, true)); if (i % 2) at(x, 0, 2.0, PI, () => sash(0, 5.7, 1.1, 1.7, true)); }
    if (!far) for (const [z, d] of [[7.6, .6], [1.85, .5]]) { box('plain', 64, .3, d, TRIM, 0, 4.62, z); box('plain', 64, .24, d, TRIM, 0, 8.35, z); }
    // glass roof of the avenue
    const x0 = -25.6, x1 = 30.6; pane([x0, 8.6, 3.2], [x1, 8.6, 3.2], [x1, 10.7, 3.2], [x0, 10.7, 3.2]); pane([x0, 10.7, 3.5], [x1, 10.7, 3.5], [x1, 12.5, 0], [x0, 12.5, 0]); bar('paint', [x0, 10.7, 3.4], [x1, 10.7, 3.4], .22, IRON2); bar('paint', [x0, 8.75, 3.2], [x1, 8.75, 3.2], .3, IRON2);
    const n = far ? 12 : 44; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; bar('paint', [x, 10.75, 3.5], [x, 12.5, 0], far ? .12 : i % 4 ? .05 : .12, IRON2); if (i % 2 === 0) bar('paint', [x, 8.6, 3.2], [x, 10.7, 3.2], .08, IRON2); }
  });
  bar('paint', [-25.6, 12.55, 0], [30.6, 12.55, 0], .26, IRON2);
  if (!far) { box('stone', 64, .05, 3.6, 0xa39a89, 0, .025, 0, 'BLRFK'); for (let i = 0; i < 10; i++) { const x = -24 + i * 5.6; bauble(...HUES[i % 3], .5, x, 6.6 + (i % 2) * .7, 0, 11.6); bauble(...HUES[(i + 1) % 3], .26, x + .6, 5.7 + (i % 3) * .3, .5, 11.4); bauble(...HUES[(i + 2) % 3], .26, x - .6, 6 - (i % 2) * .3, -.5, 11.4); lantern(x + 2.8, 4.9, 0, 3); bar('paint', [x + 2.8, 8.2, -1.8], [x + 2.8, 8.2, 1.8], .1, IRON); } }

  // ---- west front: portico, balcony and the big pediment
  at(-32.9, 0, 0, -PI / 2, () => {
    const W = 15.4, ops = [{ x: 0, y: 0, w: 3.2, h: 4 }, ...[-5.1, 5.1].map(x => ({ x, y: .5, w: 2.7, h: 3.2 })), ...[-5.6, -2.9, 2.9, 5.6].map(x => ({ x, y: 5.9, w: 1.35, h: 2.7 })), { x: 0, y: 5.5, w: 1.9, h: 3.15 }];
    G('stone', wallWith(W, 9.1, .5, STONE, far ? ops.slice(0, 1) : ops), 0, 0, -.25);
    for (const o of ops.slice(1)) { quad('window', [o.x - o.w / 2, o.y, far ? .02 : -.34], [o.x + o.w / 2, o.y, far ? .02 : -.34], [o.x + o.w / 2, o.y + o.h, far ? .02 : -.34], [o.x - o.w / 2, o.y + o.h, far ? .02 : -.34], 0x30363a); if (far) continue; const nb = o.w > 2 ? 4 : 2; for (let j = 0; j <= nb; j++) box('paint', .06, o.h, .08, WHITE, o.x + (j / nb - .5) * (o.w - .06), o.y + o.h / 2, -.28, 'K'); for (let j = 0; j < 5; j++) box('paint', o.w, .05, .07, WHITE, o.x, o.y + .03 + j * (o.h - o.w / 2) / 4, -.28, 'K'); G('plain', plate([...archPts(o.w + .5, o.h + .25, 'round', 12).slice(2), [-o.w / 2 - .25, 0], [-o.w / 2, 0], ...archPts(o.w, o.h, 'round', 12).slice(2).reverse(), [o.w / 2, 0], [o.w / 2 + .25, 0]], .12, TRIM), o.x, o.y, .05); box('plain', o.w + .7, .16, .28, TRIM, o.x, o.y - .08, .1); box('plain', .26, .42, .24, TRIM, o.x, o.y + o.h + .12, .1); }
    for (const x of [-7.25, -4.25, -1.45, 1.45, 4.25, 7.25]) { box('plain', .62, 3.5, .2, TRIM, x, 7.3, .08, 'K'); box('plain', .8, .24, .32, TRIM, x, 9, .1, 'K'); box('plain', .8, .3, .3, TRIM, x, 5.6, .1, 'K'); }
    at(0, 0, .12, 0, () => beam(W + .1, 9.1, .95, .6)); at(0, 10.05, .12, 0, () => gable(W + .1, 2.75, .6, far ? null : () => {
      G('plain', plate([[-.55, .6], [-.62, 0], [-.4, -.45], [0, -.8], [.4, -.45], [.62, 0], [.55, .6]], .22, TRIM), 0, 1.15, .08); G('plain', cyl(.42, .36, .22, TRIM, 10, 0, 1.92, .08)); for (let j = -2; j <= 2; j++) G('plain', k.paint(new THREE.IcosahedronGeometry(.07, 0), TRIM, j * .16, 2.09, .16));
      for (const s of [-1, 1]) { G('plain', body([{ at: [s * 2.7, .38, .06], r: .14 }, { at: [s * 2.1, .55, .1], r: .27 }, { at: [s * 1.45, .85, .1], r: .25 }, { at: [s * 1.05, 1.3, .1], r: .2 }, { at: [s * .95, 1.6, .12], r: .16 }], TRIM, 8)); for (let j = 0; j < 4; j++) G('plain', k.paint(new THREE.IcosahedronGeometry(.24 - j * .035, 1), STONE, s * (3.2 + j * .55), .34 - j * .02, .05)); }
    }));
    if (!far) { for (const q of [-1, 1]) { bulbs([q * 7.8, 10.3, .3], [q * .3, 13.05, .3], 16); bulbs([q * 7.5, 4.36, 2.9], [q * .4, 4.36, 2.9], 13); } carve(0, 6.4, .42, 0, 9.62, .13); const urn = lathe([[.3, 0], [.3, .12], [.12, .2], [.12, .34], [.38, .6], [.42, .85], [.3, .95], [.34, 1.02], [.12, 1.12], [.05, 1.35]], TRIM, 12); G('plain', urn, 0, 12.95, -.2); for (const s of [-1, 1]) { box('plain', .8, .45, .8, STONE, s * 7.5, 10.4, -.2); G('plain', urn, s * 7.5, 10.6, -.2); } }
    // portico
    for (const x of [-7.2, -4.9, -2.2, 2.2, 4.9, 7.2]) col(x, 2.35, x * 3); at(0, 0, 2.85, 0, () => beam(15.4, CH, 1, 1)); box('plain', 15.4, .5, 2, STONE, 0, 5.1, 1); for (const s of [-1, 1]) at(s * 7.7, 0, 1.4, s * PI / 2, () => beam(2.8, CH, 1, .6));
    if (!far) { G('plain', balustrade(15.2, .98, STONE, .34), 0, 5.36, 2.62); for (const x of [-7.5, -2.5, 2.5, 7.5]) { box('plain', .46, 1.12, .46, TRIM, x, 5.92, 2.62); } for (const s of [-1, 1]) G('plain', put(balustrade(2.2, .98, STONE, .34), { rot: [0, PI / 2, 0], at: [s * 7.5, 5.36, 1.3] })); for (const x of [-6, -3.55, 3.55, 6]) lantern(x, 3.75, 1.4, .6); carve(1, 4.6, .36, 0, 4.92, 2.87); bauble(...HUES[0], .5, 0, 3.55, 2.35, 4.4); for (const s of [-1, 1]) bauble(...HUES[1], .3, s * .95, 3.8, 2.35, 4.4); }
    else box('plain', 15.2, .9, .3, STONE, 0, 5.8, 2.62);
  });
  for (const s of [-1, 1]) at(-29, 0, s * 7.7, s > 0 ? 0 : PI, () => { box('stone', 6.9, 1.6, .3, STONE, 0, 9.3, -.15); box('plain', 7, .25, .5, TRIM, 0, 9.98, 0); }); G('roof', put(roof(6.9, 15.7, 2.72, SLATE), { at: [-29.05, 10.05, 0] })); at(-25.6, 0, 0, PI / 2, () => box('brick', 15.2, 1.7, .3, BRICK, 0, 9.3, 0));

  // ---- east end: granite colonnade, terrace, conservatories, and the avenue's gable
  for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) { if (far && r) continue; const z = (i - 7.5) * 2.95; if (r && Math.abs(z) < 2) continue; col([39.95, 37.3, 34.65][r], z, i + r * 20, r > 0); }
  at(40.5, 0, 0, PI / 2, () => { beam(46.6, CH, 1, .95); if (!far) { carve(2, 5, .42, 0, 4.93, .02); } });
  box('plain', 7.2, .55, 46.6, 0xbfb9aa, 36.4, 5.1, 0);
  if (far) box('plain', .3, .9, 46.6, STONE, 40.2, 5.85, 0); else { at(40.2, 5.38, 0, PI / 2, () => { G('plain', balustrade(46, .98, STONE, .52)); for (let i = 0; i <= 8; i++) box('plain', .46, 1.12, .5, TRIM, (i / 8 - .5) * 46, .55, 0); }); for (let i = 0; i < 7; i++) lantern(38.6, 3.8, (i - 3) * 5.9, .55); }
  both(() => { const z0 = 4.2, z1 = 22.9, a = 33, b = 39.3, mid = 36.1, y0 = 5.38, y1 = 7.7, y2 = 9.2, W = 0xe9e7de, h = 2.2;
    pane([b, y0, z1], [b, y0, z0], [b, y1, z0], [b, y1, z1]); pane([a, y0, z1], [b, y0, z1], [b, y1, z1], [a, y1, z1]); pane([b, y0, z0], [a, y0, z0], [a, y1, z0], [b, y1, z0]); pane([b, y1, z1], [b, y1, z0], [mid, y2, z0 + h], [mid, y2, z1 - h]); pane([a, y1, z0], [a, y1, z1], [mid, y2, z1 - h], [mid, y2, z0 + h]); for (const [z, q] of [[z1, z1 - h], [z0, z0 + h]]) quad('clear', [a, y1, z], [b, y1, z], [mid, y2, q], [mid, y2, q], GLASS, undefined, true);
    const n = far ? 5 : 16; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n, t = Math.min(z1 - h, Math.max(z0 + h, z)), w = far ? .12 : i % 4 ? .06 : .13; bar('paint', [b, y0, z], [b, y1, z], w, W); bar('paint', [b, y1, z], [mid, y2, t], w, W); bar('paint', [a, y1, z], [mid, y2, t], w, W); } for (let i = 1; i < 6 && !far; i++) for (const z of [z0, z1]) { const x = a + (b - a) * i / 6; bar('paint', [x, y0, z], [x, y1, z], .06, W); bar('paint', [x, y1, z], [mid, y2, z === z0 ? z0 + h : z1 - h], .06, W); }
    for (const [y, t] of [[y0 + .3, .5], [y1, .2]]) { bar('paint', [b, y, z0], [b, y, z1], .16, W, t); for (const z of [z0, z1]) bar('paint', [a, y, z], [b, y, z], .16, W, t); } bar('paint', [mid, y2 + .03, z0 + h], [mid, y2 + .03, z1 - h], .2, W);
    if (!far) { bar('paint', [b, 7.1, z0], [b, 7.1, z1], .06, W); for (let i = 0; i < 7; i++) { const z = 6 + i * 2.6; G('leaf', k.paint(new THREE.IcosahedronGeometry(.6 + hash(i, 2) * .25, 1), [0x3f5e34, 0x4c6d3c, 0x365230][i % 3], 34.2 + hash(i, 1) * .6, 6.5, z)); G('matte', cyl(.3, .22, .5, 0x9c5f42, 10, 34.4, 5.65, z)); if (i % 2) lantern(37, 7.5, z + 1, .8); } }
  });
  at(32.4, 0, 0, PI / 2, () => { G('stone', wallWith(8, 11, .7, STONE, [{ x: 0, y: 0, w: 3.2, h: 4 }, { x: 0, y: 6, w: 3, h: 4.1 }]), 0, 0, -.35); quad('window', [-1.5, 6, -.3], [1.5, 6, -.3], [1.5, 10.2, -.3], [-1.5, 10.2, -.3], 0x39424a); at(0, 0, .1, 0, () => { beam(8.1, 10.4, .8, .8); at(0, 11.2, 0, 0, () => gable(8.1, 1.7, .8)); }); if (far) return; for (const j of [-1, 0, 1]) box('paint', .07, 4, .08, WHITE, j * .75, 8, -.24); for (let j = 0; j < 4; j++) box('paint', 3, .06, .08, WHITE, 0, 6.05 + j * .85, -.24); for (const s of [-1, 1]) for (const x of [2, 3.6]) { box('plain', .55, 4.7, .16, TRIM, s * x, 7.9, .07, 'K'); box('plain', .7, .22, .28, TRIM, s * x, 10.3, .1); } G('plain', plate([...archPts(3.5, 4.35, 'round', 14).slice(2), [-1.75, 0], [-1.5, 0], ...archPts(3, 4.1, 'round', 14).slice(2).reverse(), [1.5, 0], [1.75, 0]], .14, TRIM), 0, 6, .06); });
  if (!far) for (const z of [-5, 5]) at(32.45, 0, z, PI / 2, () => { bay(5.2, 501 + z); box('brick', .56, CH, .34, BRICK, 2.6, CH / 2, .17); });
  at(0, 0, 0, 0, () => box('plain', 7.6, .05, 46, 0xa49c8c, 36.6, .025, 0, 'B'));

  // ================= the Apple Market barrows in the north hall
  if (!far) STALLS.forEach(([x, z], i) => at(x, 0, z, z < -15 ? 0 : PI, () => {
    const c = [0x7c1f26, 0x24503f, 0x2a3f66, 0xb98a3a][i % 4], c2 = 0xe6dfcb; box('matte', 2.5, .1, 1.2, 0x7a5a3a, 0, .86, 0); box('matte', 2.4, .5, 1.1, tone(0x3b5145, i, 1), 0, .56, 0); for (const s of [-1, 1]) { for (const q of [-1, 1]) bar('paint', [s * 1.2, 0, q * .55], [s * 1.2, 2.25, q * .55], .07, IRON); G('paint', put(ring(.36, .035, IRON), { at: [s * .8, .38, .64] })); for (let j = 0; j < 4; j++) { const t = j / 4 * PI; bar('paint', [s * .8 - Math.cos(t) * .35, .38 - Math.sin(t) * .35, .64], [s * .8 + Math.cos(t) * .35, .38 + Math.sin(t) * .35, .64], .035, IRON); } }
    for (let j = 0; j < 9; j++) { const u = -1.35 + j * .3, v = u + .3, h = j % 2 ? c2 : c; quad('cloth', [u, 2.2, .95], [v, 2.2, .95], [v, 2.65, 0], [u, 2.65, 0], h, undefined, true); quad('cloth', [v, 2.2, -.95], [u, 2.2, -.95], [u, 2.65, 0], [v, 2.65, 0], h, undefined, true); quad('cloth', [u, 1.98, .96], [v, 1.98, .96], [v, 2.2, .95], [u, 2.2, .95], h, undefined, true); }
    for (let j = 0; j < 8; j++) { const q = hash(i * 9 + j, 6), h = [0xb8322c, 0xd0a03c, 0x5c7f3f, 0xcbbfa5, 0x4d6890, 0x9c5a7c][Math.floor(q * 5.99)]; box('matte', .22, .1 + q * .28, .3, h, -1.05 + j * .3, .96 + q * .14, (hash(j, i) - .5) * .5, 'B'); }
  }));

  // ================= hand over
  const geo = b => { const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', b.p, 3], ['normal', b.n, 3], ['color', b.c, 3], ['uv', b.u, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); return g; }, { atlas, carved, ...rest } = bags;
  const lamps = far ? [] : ['stone', 'plain', 'brick', 'paint', 'matte', 'cloth', 'gold'].filter(s => rest[s]).map(s => { const g = geo(rest[s]); delete rest[s]; return { geo: g, mat: lamplit(k, s) }; });
  return { parts: Object.fromEntries(Object.entries(rest).map(([s, b]) => [s, geo(b)])), extra: [...lamps, atlas && decal(geo(atlas), 2048, 1024, (c, w, h) => paintAtlas(c, k), { glow: .9, key: 'covent-atlas', rough: .4 }), carved && decal(geo(carved), 1024, 240, (c, w, h) => { c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 60px ${k.FONT}`; c.fillStyle = '#4b453a'; if ('letterSpacing' in c) c.letterSpacing = '7px'; ['COVENT GARDEN MARKET', 'CENTRAL AVENUE', 'EAST COLONNADE'].forEach((t, i) => c.fillText(t, w / 2, 42 + i * 80, w - 20)); }, { clear: 1, key: 'covent-carved', rough: .9 })] };
}

function paintAtlas(c, k) {
  const h = k.hash, R = (x, y, w, q, f) => { c.fillStyle = f; c.fillRect(x, y, w, q); }, O = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const wares = [['#8a2f2a', '#c39a4a', '#2f5a4b', '#e4dcc6', '#4b6388'], ['#7b2a25', '#2e4a3c', '#273c5e', '#c7a45a', '#e2d8c0', '#5a3a28'], ['#5a2f1e', '#b8893f', '#7d1f26', '#e8dcc4', '#3a2018'], ['#e3b7bd', '#bcd3b4', '#e9dca6', '#b9c6dd', '#f0e8dc'], ['#c23a2e', '#e2b23a', '#2f6fa0', '#3f8a55', '#e9e0cf'], ['#2b2622', '#6b4a32', '#3c4a5a', '#7e2a2a', '#c9b48c'], ['#e9e2d0', '#d8c79e', '#c2d2d6'], ['#c98a45', '#e3bd6c', '#a8632f', '#ead9a4']];
  for (let i = 0; i < 8; i++) {
    const X = i % 4 * 512, Y = Math.floor(i / 4) * 384; c.save(); c.beginPath(); c.rect(X, Y, 512, 384); c.clip(); const g = c.createLinearGradient(0, Y, 0, Y + 384); g.addColorStop(0, '#d9a866'); g.addColorStop(.35, '#8a6238'); g.addColorStop(1, '#3b2818'); R(X, Y, 512, 384, g);
    for (let j = 0; j < 4; j++) { const q = c.createRadialGradient(X + 64 + j * 128, Y + 14, 2, X + 64 + j * 128, Y + 14, 100); q.addColorStop(0, 'rgba(255,240,200,.95)'); q.addColorStop(1, 'rgba(255,220,150,0)'); R(X, Y, 512, 130, q); }
    const W = wares[i], P = j => W[Math.floor(h(j, i + 1) * W.length * .999)], shelf = y => { R(X, Y + y, 512, 9, '#c39a66'); R(X, Y + y + 9, 512, 10, 'rgba(20,10,4,.5)'); }; let j = 0;
    for (const y of [130, 235, 350]) {
      let x = 10; while (x < 500) { const s = h(++j, i + 9), f = P(j), b = Y + y; let w = 30;
        if (i === 0) { if (s > .6) { w = 64; O(X + x + 28, b - 24, 23, f); R(X + x + 50, b - 34, 14, 7, f); O(X + x + 28, b - 49, 5, '#e9d9a4'); } else { w = 38; R(X + x, b - 60, 32, 60, f); R(X + x, b - 44, 32, 20, '#efe6cd'); R(X + x + 4, b - 68, 24, 8, '#c9a24c'); } }
        else if (i === 1) { w = 11 + s * 13; const q = 52 + h(j, 4) * 30; R(X + x, b - q, w - 2, q, f); R(X + x + 2, b - q + 10, w - 6, 4, '#d9b765'); }
        else if (i === 2) { w = 62; R(X + x, b - 28, 54, 28, f); R(X + x + 24, b - 28, 7, 28, '#d9ab4c'); if (s > .4) { R(X + x + 8, b - 50, 38, 22, P(j + 40)); R(X + x + 24, b - 50, 6, 22, '#efe2c0'); } }
        else if (i === 3) { w = 44; for (let q = 0; q < 1 + s * 3; q++) { R(X + x, b - 17 - q * 18, 38, 16, P(j + q * 7)); R(X + x + 8, b - 12 - q * 18, 22, 5, 'rgba(255,255,255,.6)'); } }
        else if (i === 4) { w = 62; if (s > .66) { O(X + x + 24, b - 20, 20, f); O(X + x + 24, b - 48, 14, f); O(X + x + 14, b - 60, 6, f); O(X + x + 34, b - 60, 6, f); } else if (s > .33) { R(X + x, b - 62, 50, 62, f); R(X + x + 7, b - 52, 36, 42, '#241a2c'); R(X + x + 7, b - 52, 9, 42, '#b8232a'); R(X + x + 34, b - 52, 9, 42, '#b8232a'); } else { R(X + x + 4, b - 30, 44, 20, f); O(X + x + 14, b - 8, 8, '#222'); O(X + x + 38, b - 8, 8, '#222'); } }
        else if (i === 5) { w = 78; c.fillStyle = f; c.beginPath(); c.ellipse(X + x + 34, b - 18, 34, 7, 0, 0, 7); c.fill(); if (s > .5) R(X + x + 15, b - 62, 38, 44, f); else { c.beginPath(); c.ellipse(X + x + 34, b - 20, 21, 27, 0, Math.PI, 0); c.fill(); } R(X + x + 14, b - 30, 40, 8, '#c9a24c'); R(X + x + 31, b - 12, 6, 12, '#4a3524'); }
        else if (i === 6) { w = 84; R(X + x, b - 78, 72, 74, s > .5 ? '#2a1d14' : '#b08a45'); R(X + x + 6, b - 72, 60, 62, f); c.strokeStyle = '#5a5040'; c.lineWidth = 2; for (let q = 0; q < 4; q++) { c.beginPath(); c.moveTo(X + x + 12, b - 62 + q * 13); c.lineTo(X + x + 30 + h(j, q) * 26, b - 58 + q * 12); c.stroke(); } }
        else { w = 66; c.fillStyle = f; c.beginPath(); c.ellipse(X + x + 28, b - 14, 28, s > .5 ? 24 : 15, 0, Math.PI, 0); c.fill(); R(X + x, b - 15, 56, 14, P(j + 9)); R(X + x + 18, b - 42 - s * 10, 22, 13, '#efe6cd'); }
        x += w + 3; }
      shelf(y);
    }
    const f = c.createLinearGradient(X, Y, X + 512, Y + 384); f.addColorStop(.2, 'rgba(190,215,230,0)'); f.addColorStop(.34, 'rgba(200,220,232,.2)'); f.addColorStop(.42, 'rgba(200,220,232,0)'); R(X, Y, 512, 384, f); c.restore();
  }
  const T = ['COVENT GARDEN MARKET', 'APPLE MARKET', 'EAST COLONNADE', 'SOUTH HALL', 'TEAS & COFFEES', 'BOOKSELLER', 'CHOCOLATES', 'FINE SOAPS', 'TOY THEATRES', 'HATTER', 'PRINTS & MAPS', 'PIES & PASTIES', 'CHEESE', 'SWEETS', 'TAVERN', 'CENTRAL AVENUE'], C = ['#cbc4b3', '#1f3b31', '#cbc4b3', '#1f3b31', '#1f3b31', '#1d2a3e', '#3a1a16', '#2f4a3f', '#4a1a20', '#1b1d1f', '#1d2a3e', '#4a1a20', '#2b2f22', '#1f3b31', '#1b1d1f', '#cbc4b3'];
  c.textAlign = 'center'; c.textBaseline = 'middle'; T.forEach((t, i) => { const X = i % 4 * 512, Y = 768 + Math.floor(i / 4) * 64, st = C[i][1] === 'c'; R(X, Y, 512, 64, C[i]); if (!st) { c.strokeStyle = '#b98f3e'; c.lineWidth = 2; c.strokeRect(X + 5, Y + 5, 502, 54); } c.font = `600 ${st ? 38 : 40}px ${k.FONT}`; c.fillStyle = st ? '#2f2a22' : '#ecc873'; if ('letterSpacing' in c) c.letterSpacing = t.length > 15 ? '1px' : '5px'; c.fillText(t, X + 256, Y + 35, 480); }); if ('letterSpacing' in c) c.letterSpacing = '0px';
}
