// St Mary-le-Bow, Cheapside (Christopher Wren, 1670-1680). Built square to its own axes: +z faces Cheapside (north), +x faces Bow Churchyard (west),
// then everything is turned onto the map at the end.
export const meta = {
  id: 'st_mary_le_bow', name: 'St Mary-le-Bow',
  about: 'By tradition a true Cockney is someone born within the sound of Bow Bells, which hang in this tower.',
  kind: 'landmark', at: [51.5137, -0.0935], replaces: [2414],
  solid: [[[-25, -12.5], [-23.2, -12.5], [-23.2, -10.7], [-25, -10.7]]],
};
const PI = Math.PI, S = 0xcfcabd, S2 = 0xc3bdae, S3 = 0xb0aa9b, SOOT = 0x8f897c, BRICK = 0x84594a, BRICK2 = 0x8b604f, LEAD = 0x868d91, IRON = 0x15181a, GILT = 0xe2ae3a, GRANITE = 0x958a84, WOOD = 0x3a281c, BRONZE = 0x625543;
const YAW = PI - .25, TX = 9.95, TZ = 19.2; // turn onto the map; middle of the tower

export function build(k, detail) {
  const { THREE, box, cyl, lathe, plate, put, copy, around, prism, skin, wallWith, archPts, rod, ball, paint, tube, body, torus } = k, hi = !detail;
  const B = {}, add = (slot, ...g) => (B[slot] ??= []).push(...g.flat(5).filter(Boolean));

  // ---------- tools
  const bag = () => { const T = {}; return { T, add: (slot, ...g) => (T[slot] ??= []).push(...g.flat(5).filter(Boolean)) }; };
  const drop = (b, tf) => { for (const [s, l] of Object.entries(b.T)) add(s, put(l, tf)); };
  /** Local +z of a face list looks out of side i: 0 Cheapside, 1 churchyard, 2 back, 3 east. */
  const side = (i, a, y = 0, x = 0) => { const t = i * PI / 2; return { at: [Math.sin(t) * a + Math.cos(t) * x, y, Math.cos(t) * a - Math.sin(t) * x], rot: [0, t, 0] }; };
  const b3 = (x0, x1, y0, y1, z0, z1, hex) => box(x1 - x0, y1 - y0, z1 - z0, hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const sq = (a, b = a) => [[a, b], [a, -b], [-a, -b], [-a, b]];
  /** A moulding [[out, y], ...] carried round a ring [[x, z], ...] with mitred corners. */
  const sweep = (ring, prof, hex) => {
    let R = ring, A = 0; const n = R.length; R.forEach((p, i) => { const q = R[(i + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; }); if (A < 0) R = [...R].reverse();
    const N = R.map((p, i) => { const q = R[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; }), T = [];
    const M = R.map((_, i) => { const b = N[i], a = N[(i + n - 1) % n], f = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[0] + b[0]) / f, (a[1] + b[1]) / f]; }), at = (i, [o, y]) => [R[i][0] + M[i][0] * o, y, R[i][1] + M[i][1] * o];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (let q = 0; q < prof.length - 1; q++) { const a = at(i, prof[q]), b = at(j, prof[q]), c = at(j, prof[q + 1]), d = at(i, prof[q + 1]); T.push(...a, ...d, ...c, ...a, ...c, ...b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.computeVertexNormals(); return paint(g, hex);
  };
  /** Cornice profile: starts flush at o, height h, sticks out p, closes back to `back`. */
  const corn = (o, y, h, p, back = o - .3) => hi ? [[o, y], [o + p * .12, y + h * .04], [o + p * .2, y + h * .24], [o + p * .34, y + h * .32], [o + p * .82, y + h * .38], [o + p * .84, y + h * .64], [o + p * .92, y + h * .76], [o + p, y + h * .94], [o + p, y + h], [back, y + h + .04]] : [[o, y], [o + p * .3, y + h * .3], [o + p, y + h * .4], [o + p, y + h], [back, y + h]];
  const urn = (h, hex = S) => lathe([[.3, 0], [.3, .05], [.12, .1], [.09, .2], [.15, .27], [.29, .45], [.32, .6], [.3, .68], [.15, .74], [.17, .78], [.19, .82], [.06, .92], [.05, .97], [0, 1]].map(([r, y]) => [r * h, y * h]), hex, hi ? 12 : 6);
  const leaf = (w, h, curl, z0, lean) => { const R = []; for (let i = 0; i <= 4; i++) { const wd = w / 2 * [.8, 1, .95, .7, .3][i], y = h * [0, .45, .82, 1, .9][i], z = z0 + lean * i / 4 + curl * [0, .06, .32, .85, 1.15][i]; R.push([[-wd, y, z - w * .1], [0, y, z + w * .12], [wd, y, z - w * .1]]); } return k.shade(skin(R, 0xd6d1c4, { smooth: false }), (x, y, z, c) => c.multiplyScalar(.45 + .55 * Math.min(1, Math.max(0, y / h)))); };
  const corinth = (h, r) => {
    const ch = r * 2.4, b = r * 1.36, t = r * .87;
    if (!hi) return [cyl(t, r, h - ch, S, 6, 0, (h - ch) / 2), cyl(t * 1.6, t, ch, S2, 6, 0, h - ch / 2)];
    const p = [box(b * 2, r * .4, b * 2, S2, 0, r * .2), lathe([[b, r * .4], [b * 1.02, r * .55], [b * .96, r * .7], [r * 1.1, r * .8], [r * 1.22, r * .98], [r * 1.02, r * 1.12], [r, h * .35], [t, h - ch], [t * 1.14, h - ch + .03], [t, h - ch + .1], [t * 1.02, h - ch * .5], [t * 1.35, h - r * .35]], S, 16)];
    const L = [...around(8, 0, () => leaf(t * .78, ch * .42, t * .5, t * 1.02, t * .08)), ...around(4, 0, () => leaf(t * .7, ch * .72, t * .55, t, t * .14), PI / 4)]; for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; L.push(...put([cyl(t * .24, t * .24, t * .24, S, 7, 0, ch * .77, t * 1.5, 0, 0, PI / 2)], { rot: [0, a, 0] })); }
    const ab = []; for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; ab.push([Math.sin(a) * t * 1.98, Math.cos(a) * t * 1.98], [Math.sin(a + PI / 4) * t * 1.2, Math.cos(a + PI / 4) * t * 1.2]); }
    return [...p, ...put(L, { at: [0, h - ch, 0] }), prism(ab, h - ch * .13, h, S)];
  };
  const doric = (h, r, hex = S) => hi ? [box(r * 2.8, r * .4, r * 2.8, S2, 0, r * .2), lathe([[r * 1.36, r * .4], [r * 1.4, r * .6], [r * 1.3, r * .8], [r * 1.04, r * .95], [r, h * .35], [r * .85, h - r * 1.15], [r * .98, h - r * 1.08], [r * .86, h - r * .98], [r * .88, h - r * .7], [r * 1.2, h - r * .4]], hex, 20), box(r * 2.6, r * .4, r * 2.6, S, 0, h - r * .2)] : [cyl(r * .9, r, h, hex, 8, 0, h / 2)];
  /** Ionic pilaster on the plane z=0. */
  const ionic = (h, w, d) => hi ? [b3(-w * .64, w * .64, 0, w * .22, -.05, d + .1, S2), b3(-w * .57, w * .57, w * .22, w * .42, -.05, d + .05, S), b3(-w / 2, w / 2, w * .42, h - w * .5, -.05, d, S), b3(-w * .62, w * .62, h - w * .14, h, -.05, d + .1, S), b3(-w * .5, w * .5, h - w * .52, h - w * .14, -.05, d + .05, S2), ...[-1, 1].map(s => cyl(w * .23, w * .23, d + .2, S, 12, s * w * .53, h - w * .38, d / 2, PI / 2)), ...[-1, 1].map(s => cyl(w * .09, w * .09, .06, S3, 8, s * w * .53, h - w * .38, d + .12, PI / 2))] : [b3(-w / 2, w / 2, 0, h, -.05, d, S)];
  /** Balustrade: solid dies between runs; centred, along x, base at y=0. */
  const rails = (len, h, gap = .36) => { const p = [box(len, h * .17, .42, S2, 0, h * .085), box(len, h * .14, .44, S, 0, h * .93)]; if (!hi) return [...p, box(len, h * .7, .08, S3, 0, h * .5)]; const n = Math.floor(len / gap); for (let i = 0; i < n; i++) p.push(lathe([[.09, 0], [.1, .12], [.055, .2], [.13, .42], [.05, .8], [.09, .9], [.09, 1]].map(([r, y]) => [r, y * h * .7]), S, 6, (i - (n - 1) / 2) * len / n, h * .17)); return p; };
  const swag = (w, d, z, r = .07) => hi ? [tube([[-w / 2, 0, z], [-w * .28, -d * .8, z + r], [0, -d, z + r * 1.6], [w * .28, -d * .8, z + r], [w / 2, 0, z]], r, S, 12, 6), ball(r * 1.6, S, -w / 2, 0, z), ball(r * 1.6, S, w / 2, 0, z)] : [];

  // ---------- windows: a moulded stone frame and panes set back in the wall, on the plane z=0
  const win = (T, x, y, w, h, o = {}) => {
    const rise = o.rise ?? 'round', n = hi ? 9 : 4, a = o.a ?? .24, G = [], put1 = (s, g) => T.add(s, put([g].flat(5).filter(Boolean), { at: [x, y, 0] })), sp = rise === 'round' ? h - w / 2 : h;
    G.push(plate(archPts(w + a * 2, h + a, rise, n), .3, S, [archPts(w, h, rise, n).map(([q, v]) => [q, Math.max(v, .001)])]).translate(0, 0, -.03)); G.push(b3(-w / 2 - a - .12, w / 2 + a + .12, -.24, 0, -.1, .3, S));
    if (hi) { for (const s of [-1, 1]) G.push(b3(s * (w / 2 + a * .5) - .13, s * (w / 2 + a * .5) + .13, -.52, -.24, -.1, .2, S2)); if (rise === 'round') { G.push(put(plate([[-.13, 0], [.13, 0], [.2, a + .22], [-.2, a + .22]], .5, S), { at: [0, h - .03, .02] })); for (const s of [-1, 1]) G.push(b3(s * (w / 2 + a / 2) - a * .62, s * (w / 2 + a / 2) + a * .62, sp - .11, sp + .07, -.1, .19, S)); } }
    put1(o.slot ?? 'plain', G); if (o.louvre) return;
    put1('window', plate(archPts(w + .1, h + .04, rise, n), .05, 0x222c33).translate(0, 0, -.32));
    if (hi) { const bars = [], nx = o.nx ?? 4, ny = o.ny ?? Math.round(sp / .6); for (let i = 1; i < nx; i++) { const u = -w / 2 + w * i / nx; bars.push(b3(u - .022, u + .022, 0, rise === 'round' ? sp + Math.sqrt((w / 2) ** 2 - u * u) : h, -.3, -.24, 0xc9c5b8)); } for (let i = 1; i <= ny; i++) bars.push(b3(-w / 2, w / 2, sp * i / ny - .022, sp * i / ny + .022, -.3, -.24, 0xc9c5b8)); put1('plain', bars); }
  };
  const oculus = (T, x, y, r, slot = 'plain') => { const C = q => Array.from({ length: hi ? 20 : 8 }, (_, i, n = hi ? 20 : 8) => [Math.cos(i / n * 2 * PI) * q, Math.sin(i / n * 2 * PI) * q]); T.add(slot, plate(C(r + .26), .3, S, [C(r)]).translate(x, y, -.02)); T.add('window', plate(C(r + .05), .05, 0x222c33).translate(x, y, -.3)); if (hi) { T.add(slot, b3(x - .025, x + .025, y - r, y + r, -.27, -.2, 0xc9c5b8), b3(x - r, x + r, y - .025, y + .025, -.27, -.2, 0xc9c5b8)); for (let i = 0; i < 4; i++) { const a = i * PI / 2; T.add(slot, put(plate([[-.11, 0], [.11, 0], [.16, .42], [-.16, .42]], .44, S), { at: [x + Math.sin(a) * (r - .02), y + Math.cos(a) * (r - .02), 0], rot: [0, 0, -a] })); } } };
  const holeO = (x, y, r) => { const n = hi ? 20 : 8; return Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 2 * PI) * r, y + Math.sin(i / n * 2 * PI) * r]); };
  const wall = (pts, d, hex, op) => plate(pts, d, hex, op.map(o => o.r ? holeO(o.x, o.y, o.r) : archPts(o.w, o.h, o.rise ?? 'round', hi ? 9 : 4).map(([q, v]) => [q + o.x, v + Math.max(o.y, .001)]))).translate(0, 0, -d / 2);

  // ================= THE TOWER (own origin at its middle)
  const W0 = B; const TW = bag(), t = TW.add, A = 4.72;
  const Y1 = 11.4, Y2 = 16.2, Y3 = 20.6, Y4 = 30.6; // ground stage, square window stage, round window stage, belfry
  // ground stage: two great rusticated niches, on Cheapside and on the churchyard
  const RW = 5.1, RS = 6.75, RR = RW / 2, RH = RS + RR, ND = 1.35;
  const base = (f, x0, x1, z) => f('stone', b3(x0, x1, 0, .8, z - .3, z + .34, S3), b3(x0, x1, .8, .98, z - .3, z + .26, S), b3(x0, x1, .98, 1.3, z - .3, z + .12, S2));
  const portal = i => {
    const F = bag(), f = F.add; base(f, -A - .34, -RR - 1.42, 0); base(f, RR + 1.42, A + .34, 0); f('stone', wall([[-A, 0], [A, 0], [A, Y1 - 1.3], [-A, Y1 - 1.3]], .5, S2, [{ x: 0, y: 0, w: RW, h: RH }]));
    // channelled jambs and voussoirs, long and short
    const nJ = 10, bh = RS / nJ, dz = .2, g = hi ? .045 : 0;
    if (hi) for (let j = 0; j < nJ; j++) for (const s of [-1, 1]) { const w = j % 2 ? 1.0 : 1.42; f('plain', b3(Math.min(s * RR, s * (RR + w)), Math.max(s * RR, s * (RR + w)), j * bh + g, (j + 1) * bh - g, -ND, dz, j < 2 ? S3 : j % 3 ? S : S2)); }
    else for (const s of [-1, 1]) f('plain', b3(Math.min(s * RR, s * (RR + 1.2)), Math.max(s * RR, s * (RR + 1.2)), 0, RS, -ND, dz, S));
    const nV = hi ? 13 : 5; for (let v = 0; v < nV; v++) { const a0 = v / nV * PI + (hi ? .012 : 0), a1 = (v + 1) / nV * PI - (hi ? .012 : 0), key = v === (nV - 1) / 2, ro = RR + (key ? 1.36 : v % 2 ? 1.36 : 1.0), P = []; for (let q = 0; q <= 3; q++) { const a = a0 + (a1 - a0) * q / 3; P.push([Math.cos(a) * RR, RS + Math.sin(a) * RR]); } for (let q = 3; q >= 0; q--) { const a = a0 + (a1 - a0) * q / 3; P.push([Math.cos(a) * ro, RS + Math.sin(a) * ro]); } P.reverse(); f('plain', plate(P, key ? ND + dz + .22 : ND + dz, v % 3 ? S : S2).translate(0, 0, (dz - ND) / 2 + (key ? .11 : 0))); }
    // back of the niche, door, oval window with its two angels
    const DW = 2.0, DH = 3.9; f('stone', wall([[-RR - .1, 0], [RR + .1, 0], ...archPts(RW + .2, RH + .1, 'round', 12).slice(2)], .3, S3, [{ x: 0, y: .3, w: DW, h: DH, rise: 'flat' }, { x: 0, y: 7.15, r: .62 }]).translate(0, 0, -ND + .1));
    const Z = -ND + .1; f('plain', b3(-RR, RR, 0, .3, Z - .3, .45, S3), b3(-1.9, 1.9, 0, .15, .45, .8, S3));
    f('matte', b3(-DW / 2, DW / 2, .3, .3 + DH, Z - .28, Z - .2, WOOD)); if (hi) { for (const s of [-1, 1]) for (let j = 0; j < 3; j++) f('matte', b3(s * .5 - .37, s * .5 + .37, .52 + j * 1.24, .52 + j * 1.24 + 1.02, Z - .2, Z - .15, 0x4a3323)); f('matte', b3(-.015, .015, .3, .3 + DH, Z - .2, Z - .14, 0x1a120c)); f('gold', ball(.05, GILT, .12, 1.45, Z - .1), ball(.05, GILT, -.12, 1.45, Z - .1)); }
    if (hi) f('plain', plate([[-1.28, 0], [1.28, 0], [1.28, 4.2], [-1.28, 4.2]], .22, S, [[[-1, .001], [1, .001], [1, 3.92], [-1, 3.92]]]).translate(0, .3, Z + .06));
    for (const s of [-1, 1]) { f('plain', put(doric(4.35, .29), { at: [s * 1.72, .3, Z + .55] })); if (hi) f('plain', b3(s * 1.72 - .28, s * 1.72 + .28, .3, 4.65, Z - .05, Z + .1, S2)); }
    // Doric entablature
    f('plain', b3(-2.24, 2.24, 4.65, 4.92, Z - .1, Z + .84, S), b3(-2.2, 2.2, 4.92, 5.34, Z - .1, Z + .78, S2), b3(-2.48, 2.48, 5.44, 5.6, Z - .1, Z + 1.12, S), b3(-2.38, 2.38, 5.34, 5.44, Z - .1, Z + .95, S)); if (hi) for (let j = 0; j < 9; j++) { const x = (j - 4) * .5; for (const q of [-.09, 0, .09]) f('plain', b3(x + q - .032, x + q + .032, 4.94, 5.34, Z + .7, Z + .83, S)); }
    if (!hi) f('matte', b3(-.7, .7, 6.4, 7.9, Z - .25, Z - .2, 0x222c33));
    if (hi) {
      const E = r => Array.from({ length: 22 }, (_, q) => [Math.cos(q / 22 * 2 * PI) * r * .86, Math.sin(q / 22 * 2 * PI) * r * 1.12]); f('plain', plate(E(.86), .34, S, [E(.6)]).translate(0, 7.15, Z + .06)); f('window', plate(E(.68), .05, 0x222c33).translate(0, 7.15, Z - .16)); f('plain', put(plate([[-.13, 0], [.13, 0], [.2, .4], [-.2, .4]], .44, S), { at: [0, 7.98, Z + .12] }));
      for (const s of [-1, 1]) { const z = Z + .42, m = l => l.map(([x, y, q, r]) => ({ at: [s * x, y, z + q], r })); f('plain', body(m([[1.12, 5.62, 0, .2], [1.16, 5.95, .02, .25], [1.2, 6.3, .04, .2], [1.2, 6.62, .04, .23], [1.18, 6.84, .03, .1]]), S, 9), ball(.15, S, s * 1.16, 7.02, z + .06), body(m([[1.14, 5.86, .06, .15], [1.62, 5.95, .2, .12], [1.8, 5.68, .22, .08]]), S, 7), body(m([[1.2, 6.7, .1, .08], [1.02, 6.6, .22, .065], [.78, 6.9, .12, .05]]), S, 6)); f('plain', put(plate([[0, 0], [.3, .55], [.38, 1.05], [.16, .85], [.02, .5]], .1, S2), { at: [s * 1.32, 6.35, z - .2], rot: [0, s > 0 ? 0 : PI, 0] })); }
      f('plain', put(swag(1.4, .32, Z + .2, .06), { at: [0, 8.72, 0] })); f('glow', cyl(.15, .1, .34, 0xffdca0, 6, 0, 8.3, .1)); f('paint', rod([0, 8.5, .1], [0, 9.3, .1], .02, IRON), cyl(.05, .19, .12, IRON, 6, 0, 8.53, .1));
    }
    return F;
  };
  // plain ashlar on the two sides nobody can enter; the building next door hides the lower part of one
  for (let i = 0; i < 2; i++) { const F = portal(i); for (const [s, l] of Object.entries(F.T)) t(s, put(l, side(i, A))); }
  t('stone', b3(-A, A, 0, Y1 - 1.3, -A, -A + .4, S2), b3(-A, -A + .4, 0, Y1 - 1.3, -A, A, S2));
  for (const i of [2, 3]) { const F = bag(); base(F.add, -A - .34, A + .34, 0); t('stone', put(F.T.stone, side(i, A))); }
  t('plain', sweep(sq(A), [[0, Y1 - 1.3], [.1, Y1 - 1.3], [.1, Y1 - 1.05], [.05, Y1 - 1.05], ...corn(.05, Y1 - .55, .55, .6, -.12)], S));
  // two upper window stages
  const A2 = A - .12;
  const upper = i => {
    const F = bag(), f = F.add, y0 = Y1, op = [{ x: 0, y: .5, w: 1.9, h: 3.1, rise: 'flat' }, { x: 0, y: Y2 - Y1 + .75, w: 1.9, h: 2.75 }], blind = i > 1; f('stone', put(wall([[-A2, 0], [A2, 0], [A2, Y3 - Y1], [-A2, Y3 - Y1]], .4, S, blind ? [] : op), { at: [0, y0, 0] })); if (blind) return F;
    win(F, 0, y0 + .5, 1.9, 3.1, { rise: 'flat', nx: 4, ny: 5 }); f('plain', b3(-1.6, 1.6, y0 + 3.86, y0 + 4.02, -.1, .42, S), b3(-1.4, 1.4, y0 + 3.7, y0 + 3.86, -.1, .24, S2));
    if (!(i === 0)) win(F, 0, Y2 + .75, 1.9, 2.75, { ny: 3 }); else win(F, 0, Y2 + .75, 1.9, 2.75, { ny: 3 });
    if (i === 0) { // the balcony that remembers the royal grandstand of the Cheapside tournaments
      f('plain', b3(-2.1, 2.1, y0 + .1, y0 + .32, -.1, 1.25, S), b3(-1.95, 1.95, y0 - .12, y0 + .1, -.1, 1.05, S2)); if (hi) for (const x of [-1.6, -.55, .55, 1.6]) f('plain', b3(x - .14, x + .14, y0 - .5, y0 - .1, -.1, .85, S));
      const y = y0 + .32, run = (a, b, n) => { f('paint', rod([a[0], y + 1.02, a[1]], [b[0], y + 1.02, b[1]], .035, IRON, .035, 6), rod([a[0], y + .1, a[1]], [b[0], y + .1, b[1]], .022, IRON, .022, 5)); if (hi) for (let q = 0; q <= n; q++) { const u = q / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; f('paint', rod([x, y, z], [x, y + 1.02, z], .016, IRON, .016, 4)); if (q < n && q % 2 === 0 && n > 8) f('gold', ball(.045, GILT, x + (b[0] - a[0]) / n / 2, y + .56, z)); } };
      run([-2, 1.12], [2, 1.12], 26); run([-2, .1], [-2, 1.12], 6); run([2, .1], [2, 1.12], 6);
    }
    return F;
  };
  for (let i = 0; i < 4; i++) for (const [s, l] of Object.entries(upper(i).T)) t(s, put(l, side(i, A2)));
  t('plain', sweep(sq(A2), [[0, Y2 - .02], [.1, Y2], [.16, Y2 + .16], [.24, Y2 + .2], [.24, Y2 + .32], [0, Y2 + .42]], S), sweep(sq(A2), [[0, Y3 - .72], [.08, Y3 - .7], ...corn(.08, Y3 - .5, .5, .42, -.2)], S));
  // belfry: paired Ionic pilasters, tall louvred openings
  const A3 = A - .24, PH = 1.05, BH = 7.0, OW = 2.9, OH = 6.0; t('stone', sweep(sq(A3), [[.24, Y3], [.24, Y3 + PH - .2], [.34, Y3 + PH - .14], [.34, Y3 + PH], [-.2, Y3 + PH]], S2));
  const bel = i => {
    const F = bag(), f = F.add, y = Y3 + PH; f('stone', put(wall([[-A3, 0], [A3, 0], [A3, BH], [-A3, BH]], .5, S2, [{ x: 0, y: .3, w: OW, h: OH }]), { at: [0, y, 0] })); win(F, 0, y + .3, OW, OH, { a: .3, louvre: 1 });
    for (const s of [-1, 1]) for (const x of [2.36, 3.86]) f('plain', put(ionic(BH, .74, .22), { at: [s * x, y, 0] }));
    const n = hi ? 17 : 5; for (let j = 0; j < n; j++) { const ly = .55 + j * 5.5 / n, r = OW / 2, sp = OH - r, hw = ly > sp ? Math.sqrt(Math.max(.04, r * r - (ly - sp) ** 2)) : r; f('matte', put(box(hw * 2, hi ? .34 : 1, .05, 0x6d675c), { at: [0, y + .3 + ly, -.4], rot: [.75, 0, 0] })); }
    f('matte', plate(archPts(OW + .1, OH, 'round', 8), .05, 0x17181a).translate(0, y + .3, -.62)); if (hi) for (const x of [-.5, .5]) f('plain', b3(x - .09, x + .09, y + .3, y + .3 + OH - .1, -.42, -.12, S));
    return F;
  };
  for (let i = 0; i < 4; i++) for (const [s, l] of Object.entries(bel(i).T)) t(s, put(l, side(i, A3)));
  const YE = Y3 + PH + BH; t('plain', sweep(sq(A3), [[-.2, YE], [.24, YE], [.24, YE + .28], [.29, YE + .3], [.29, YE + .48], [.24, YE + .5], [.24, YE + .95], ...corn(.26, YE + .95, .85, .78, -4)], S));
  if (hi) for (let i = 0; i < 4; i++) for (let j = 0; j < 17; j++) t('plain', put(b3(-.12, .12, 0, .2, 0, .5, S2), side(i, A3 + .24, YE + 1.08, (j - 8) * .555)));
  const YB = YE + 1.82; // top of the square tower
  for (let i = 0; i < 4; i++) { t('plain', put(rails(6.3, 1.45), side(i, A3 + .2, YB))); }
  // corner pinnacles: four bows meeting under a vase
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const P = [b3(-.78, .78, 0, 1.45, -.78, .78, S2), b3(-.88, .88, 1.36, 1.56, -.88, .88, S), box(.42, .3, .42, S, 0, 3.52)];
    const bow = [[.74, 1.56], [.8, 1.8], [.72, 2.2], [.46, 2.66], [.3, 3.1], [.28, 3.42], [.04, 3.42], [.05, 3.0], [.18, 2.55], [.38, 2.1], [.44, 1.8], [.4, 1.56]];
    if (hi) for (let q = 0; q < 4; q++) P.push(put(plate(bow.slice().reverse(), .3, S), { rot: [0, q * PI / 2 + PI / 4, 0] }), put(cyl(.17, .17, .36, S, 10, .66, 1.76, 0, PI / 2), { rot: [0, q * PI / 2 + PI / 4, 0] })); else P.push(k.spire(.55, 1.5, 3.5, S, 4, .2));
    P.push(urn(1.75).translate(0, 3.66, 0)); t('plain', put(P, { at: [x * (A3 - .12), YB, z * (A3 - .12)] }));
  }

  // ================= THE STEEPLE: round temple, twelve bows, granite lantern, obelisk
  const seg = hi ? 48 : 12, L = (pts, hex, n = seg) => lathe(pts, hex, n);
  const c0 = YB, CB = c0 + 3.1, CH = 6.6, CR = 3.42; t('stone', L([[4.02, c0], [4.02, c0 + .5], [3.9, c0 + .6], [3.9, c0 + 2.5], [4.02, c0 + 2.6], [4.12, c0 + 2.9], [4.12, CB], [2, CB]], S2), L([[2.42, CB], [2.42, CB + CH]], S3));
  const col = corinth(CH, .33); t('plain', around(12, CR, () => copy(col), PI / 12).map(g => g.translate(0, CB, 0)));
  if (hi) t('window', around(6, 2.44, () => plate(archPts(.8, 3.4, 'round', 6), .06, 0x1d2529).translate(0, CB + 1, 0), PI / 6)), t('plain', around(6, 2.44, () => plate(archPts(1.14, 3.6, 'round', 6), .1, S, [archPts(.8, 3.4, 'round', 6).map(([x, y]) => [x, Math.max(y, .001)])]).translate(0, CB + 1, .02), PI / 6));
  const c1 = CB + CH; t('plain', L([[2.3, c1], [3.08, c1], [3.74, c1], [3.74, c1 + .22], [3.79, c1 + .24], [3.79, c1 + .42], [3.7, c1 + .46], [3.7, c1 + .82], [3.86, c1 + .92], [4.2, c1 + .98], [4.22, c1 + 1.16], [4.36, c1 + 1.34], [4.36, c1 + 1.4], [2, c1 + 1.46]], S)); if (hi) t('plain', around(48, 3.7, () => b3(-.09, .09, c1 + .84, c1 + .98, 0, .42, S2)));
  const c2 = c1 + 1.44, BR = 3.72; t('plain', L([[BR - .18, c2], [BR + .18, c2], [BR + .18, c2 + .2], [BR - .18, c2 + .2]], S2), L([[BR - .2, c2 + 1.08], [BR + .2, c2 + 1.08], [BR + .2, c2 + 1.26], [BR - .2, c2 + 1.26], [BR - .2, c2 + 1.08]], S));
  if (hi) t('plain', around(12, BR, () => b3(-.24, .24, c2, c2 + 1.2, -.2, .22, S2), PI / 12), around(60, BR, i => i % 5 === 2 ? [] : lathe([[.075, .2], [.05, .32], [.105, .5], [.045, .85], [.075, 1.08]], S, 6).translate(0, c2, 0), PI / 12 - PI / 30 * 2)); else t('plain', L([[BR, c2 + .2], [BR, c2 + 1.08]], S3));
  // the bows
  const c3 = c2 + 5.55, bo = [], bi = [], nb = hi ? 12 : 4; for (let q = 0; q <= nb; q++) { const a = q / nb, r = 1.72 + 1.42 * (1 - a) ** .5 * (1 + .55 * a * (1 - a)) - .1 * Math.sin(a * PI) , y = .5 + a * 4.7; bo.push([r, y]); bi.push([r - .42 + .1 * a, y - .1]); }
  const bowR = put(plate([...bo.map(([r, y]) => [r, y]), ...bi.reverse().map(([r, y]) => [Math.max(.9, r), y])].reverse().reverse(), .27, S), { rot: [0, -PI / 2, 0] });
  t('plain', around(12, 0, () => [bowR.clone(), ...(hi ? [cyl(.34, .34, .42, S, 12, 0, .52, 2.86, 0, 0, PI / 2), cyl(.13, .13, .48, S3, 8, 0, .52, 2.86, 0, 0, PI / 2), cyl(.24, .24, .4, S, 10, 0, 5.0, 1.6, 0, 0, PI / 2)] : [])], PI / 12).map(g => g.translate(0, c2, 0)));
  t('plain', L([[3.2, c2], [3.2, c2 + .3], [0, c2 + .34]], S2, hi ? 32 : 8), L([[.62, c2], [.62, c3]], S3, 12));
  t('plain', L([[.5, c3 - .4], [1.62, c3 - .4], [1.74, c3 - .3], [1.74, c3 - .05], [1.95, c3 + .02], [2.12, c3 + .2], [2.12, c3 + .3], [0, c3 + .36]], S));
  // square lantern with granite columns in threes at the corners
  const c4 = c3 + .3, GH = 3.7; t('plain', b3(-1.52, 1.52, c4, c4 + .5, -1.52, 1.52, S2), b3(-1.6, 1.6, c4 + .5, c4 + .62, -1.6, 1.6, S), b3(-.62, .62, c4 + .6, c4 + 4.4, -.62, .62, S3));
  for (const x of [-1, 1]) for (const z of [-1, 1]) for (const [a, b] of [[1.28, 1.28], [.78, 1.28], [1.28, .78]]) { t('plain', put(doric(GH, .17, GRANITE), { at: [x * a, c4 + .62, z * b] })); }
  if (hi) for (let i = 0; i < 4; i++) t('matte', put(plate(archPts(.6, 2.5, 'round', 6), .05, 0x202427), side(i, .63, c4 + 1)));
  const c5 = c4 + .62 + GH, X = (a, b) => [[a, b], [a, a], [b, a]], cross = (a, b) => [[b, a], [b, b + .001], [a, b], [a, -b], [b, -b], [b, -a], [-b, -a], [-b, -b], [-a, -b], [-a, b], [-b, b], [-b, a]];
  t('plain', sweep(sq(1.44), [[-.6, c5], [0, c5], [0, c5 + .2], [.05, c5 + .22], [.05, c5 + .5], ...corn(.02, c5 + .5, .4, .4, -1.44)], S));
  const c6 = c5 + .94; t('plain', b3(-1.02, 1.02, c6, c6 + .8, -1.02, 1.02, S2), sweep(sq(1.02), corn(0, c6 + .72, .2, .14, -1), S));
  if (hi) for (let q = 0; q < 4; q++) t('plain', put([plate([[.62, 0], [1.72, 0], [1.76, .26], [1.5, .5], [1.2, .72], [1.02, 1.1], [.98, 1.55], [.62, 1.55]], .28, S), cyl(.17, .17, .34, S, 10, 1.6, .2, 0, PI / 2), cyl(.13, .13, .34, S, 8, .92, 1.5, 0, PI / 2)], { at: [0, c6, 0], rot: [0, q * PI / 2 + PI / 4, 0] }));
  const c7 = c6 + .9, OBT = 63.9; t('plain', k.spire(.84, c7, OBT, S, 4, .2)); if (hi) for (let i = 0; i < 4; i++) for (const u of [.12, .34, .56]) { const r = .84 - .64 * u, y = c7 + (OBT - c7) * u; t('matte', put(plate(holeO(0, 0, r * .26).map(([x, y]) => [x, y * 1.6]), .05, 0x24272a), side(i, r - .012, y))); }
  t('plain', sweep(sq(.2), [[0, OBT - .1], [.12, OBT], [.12, OBT + .1], [-.2, OBT + .16]], S)); t('gold', ball(.36, GILT, 0, OBT + .5, 0), rod([0, OBT + .1, 0], [0, 66.15, 0], .05, GILT));
  drop(TW, { at: [TX, 0, TZ] });

  // ================= THE CLOCK, held out over Cheapside
  const CK = bag(), ck = CK.add, CY = 15.55, CZ = 3.0, CD = .98, extra = [];
  const disc = (r, d, hex, n = hi ? 32 : 12) => cyl(r, r, d, hex, n, 0, 0, 0, 0, 0, PI / 2);
  ck('paint', put(disc(CD + .12, .52, IRON), { at: [0, CY, CZ] }), b3(-.24, .24, CY - 1.32, CY - .9, CZ - .62, CZ + .62, IRON), b3(-.16, .16, CY + .98, CY + 1.2, CZ - .5, CZ + .5, IRON), rod([0, CY + 1.62, 0], [0, CY + 1.62, CZ + .5], .07, IRON), rod([0, CY + 1.62, CZ], [0, CY + 1.1, CZ], .06, IRON), rod([0, CY - .9, .0], [0, CY - .62, CZ - .9], .05, IRON));
  for (const s of [-1, 1]) { ck('gold', put(paint(new THREE.TorusGeometry(CD + .05, .07, hi ? 8 : 4, hi ? 36 : 12), GILT), { at: [s * .27, CY, CZ], rot: [0, PI / 2, 0] })); }
  if (hi) {
    const scr = (pts, r = .035) => tube(pts.map(([z, y]) => [0, CY + y, z]), r, IRON, 26, 6), spiral = (z, y, r, turn, a0, dir) => Array.from({ length: 13 }, (_, i) => { const u = i / 12, a = a0 + dir * u * turn, q = r * (1 - u * .8); return [z + Math.cos(a) * q, y + Math.sin(a) * q]; });
    ck('paint', scr([[-.05, 0], [.45, 1.05], [1.15, 1.62]]), scr(spiral(.62, 1.02, .5, 8, .6, -1)), scr(spiral(1.5, 1.24, .34, 8, 1.6, 1)), scr(spiral(.5, -.2, .42, 8, -1.2, 1)), scr(spiral(1.25, .1, .3, 8, 2.2, 1)), scr([[-.05, -.88], [.7, -.3], [1.3, .5], [1.98, .75]]));
    ck('gold', ball(.1, GILT, 0, CY + 1.62, CZ + .56), lathe([[.05, 0], [.16, .1], [.07, .2], [.14, .34], [.03, .52], [0, .62]], GILT, 10, 0, CY + 1.68, CZ), ball(.07, GILT, 0, CY + 1.02, .62), ball(.06, GILT, 0, CY + 1.24, 1.5), ball(.06, GILT, 0, CY - .2, .5), b3(-.26, .26, CY - .98, CY - .92, CZ - .64, CZ + .64, GILT), lathe([[0, 0], [.09, .08], [.17, .26], [.2, .34]], GILT, 10, 0, CY - 1.66, CZ));
    for (const s of [-1, 1]) for (const z of [-1, 1]) ck('gold', put(plate([[0, 0], [.42, 0], [.3, .16], [.12, .3], [0, .5]], .3, GILT), { at: [0, CY + 1.0, CZ + z * .05], rot: [0, z * -PI / 2, 0] }));
  }
  drop(CK, { at: [TX, 0, TZ + A2] });
  const dial = (c, w) => { const m = w / 2; c.fillStyle = '#10131a'; c.fillRect(0, 0, w, w); c.translate(m, m); const g = '#e8bd55'; c.strokeStyle = g; c.fillStyle = g; for (const [r, l] of [[.485, .012], [.42, .006], [.27, .006]]) { c.lineWidth = w * l; c.beginPath(); c.arc(0, 0, w * r, 0, 7); c.stroke(); } for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * PI / 30); c.fillRect(-w * (i % 5 ? .003 : .008), -w * .47, w * (i % 5 ? .006 : .016), w * .04); c.restore(); }
    c.font = `bold ${w * .115}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { c.save(); c.rotate(i * PI / 6); c.translate(0, -w * .345); c.scale(.72, 1.05); c.fillText(n, 0, 0); c.restore(); });
    for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * PI / 6); c.beginPath(); c.moveTo(0, -w * .24); c.lineTo(w * .02, -w * .1); c.lineTo(-w * .02, -w * .1); c.globalAlpha = .4; c.fill(); c.restore(); }
    const hand = (a, l, b) => { c.save(); c.rotate(a); c.fillStyle = '#fff0c0'; c.beginPath(); c.moveTo(-b, w * .07); c.lineTo(-b * 1.7, -l * .55); c.lineTo(0, -l); c.lineTo(b * 1.7, -l * .55); c.lineTo(b, w * .07); c.fill(); c.restore(); }; hand((10 + 9 / 60) * PI / 6, w * .25, w * .014); hand(9 * PI / 30, w * .41, w * .01); c.beginPath(); c.arc(0, 0, w * .028, 0, 7); c.fill(); };
  for (const s of [-1, 1]) extra.push(k.decal(put(paint(new THREE.CircleGeometry(CD, hi ? 36 : 14), 0xffffff), { at: [TX + s * .275, CY, TZ + A2 + CZ], rot: [0, s * PI / 2, 0] }), 512, 512, dial, { glow: .9, key: 'bow-clock' }));

  // ================= THE CHURCH: red brick, stone dressings
  const NX = 3.05, NZ = -1.6, HX = 12.2, HZ = 12.55, EV = 11, body0 = bag(), n = body0.add, CW = 6.9, GT = 15.6, PJ = .32;
  const facade = (half, o) => {
    const F = bag(), f = F.add, op = [], op2 = [], sx = (half + CW) / 2 + .1, full = !o.plain, y0 = o.door ? 5.5 : 3.4;
    if (full) { op.push({ x: 0, y: y0, w: 2.5, h: o.door ? 4.9 : 6.6 }); for (const s of [-1, 1]) { op.push({ x: s * 3.7, y: o.door ? 5.5 : 3.4, w: 1.75, h: o.door ? 3.9 : 5.6 }); op2.push({ x: s * sx, y: 4.6, w: 1.75, h: 3.7 }); } if (o.door) op.push({ x: 0, y: .3, w: 2, h: 3.4, rise: 'flat' }); op.push({ x: 0, y: 12.7, r: .8 }); }
    f('brick', wall([[-CW, 0], [CW, 0], [CW, EV], [0, GT - .5], [-CW, EV]], .5, BRICK2, op).translate(0, 0, PJ)); for (const s of [-1, 1]) { const w = half - CW + .1, x0 = s * (CW + w / 2 - .1); f('brick', wall([[-w / 2, 0], [w / 2, 0], [w / 2, EV + 1.1], [-w / 2, EV + 1.1]], .5, BRICK, op2.filter(q => q.x * s > 0).map(q => ({ ...q, x: q.x - x0 }))).translate(x0, 0, 0)); }
    for (const q of op) { const G = bag(); if (q.r) oculus(G, q.x, q.y, q.r); else if (q.rise !== 'flat') win(G, q.x, q.y, q.w, q.h, { nx: q.w > 2 ? 5 : 4, a: .28 }); for (const [s, l] of Object.entries(G.T)) f(s, put(l, { at: [0, 0, PJ] })); } for (const q of op2) { win(F, q.x, q.y, q.w, q.h, { a: .28 }); if (hi && !o.door) f('plain', b3(q.x - 1.1, q.x + 1.1, 2.0, 3.6, -.1, .08, S2)); if (o.door) sidedoor(f, q.x); }
    // stone: plinth of the centre, quoins, cornices, raking gable
    const sill = (x0, x1, z) => f('stone', b3(x0, x1, 0, 1, z - .4, z, S3), b3(x0, x1, 1, 1.12, z - .4, z - .05, S)), D = o.door ? 1.02 : 0;
    for (const s of [-1, 1]) { const q = (a, b, z) => sill(Math.min(s * a, s * b), Math.max(s * a, s * b), z); q(D, CW + .1, PJ + .12); if (o.door) { q(CW + .1, sx - .9, .18); q(sx + .9, half + .18, .18); } else q(CW + .1, half + .18, .18); }
    if (hi) for (const [x, z, y1] of [[CW, PJ, EV - .5], [half, 0, EV - .4]]) for (const s of [-1, 1]) for (let j = 0, y = 1.12; y < y1 - .3; j++, y += .46) { const w = j % 2 ? .5 : .84, a = s * x, b = s * (x - w); f('plain', b3(Math.min(a, b) - (s < 0 ? .05 : 0), Math.max(a, b) + (s > 0 ? .05 : 0), y + .012, y + .448, z - .2, z + .06, j % 3 ? S : S2)); }
    for (const s of [-1, 1]) f('plain', b3(Math.min(s * CW, s * half), Math.max(s * CW, s * half), EV - .45, EV - .12, -.1, .28, S), b3(Math.min(s * CW, s * half), Math.max(s * CW, s * half), EV - .12, EV, -.1, .45, S), b3(Math.min(s * CW, s * (half + .08)), Math.max(s * CW, s * (half + .08)), EV + 1.1, EV + 1.26, -.55, .1, S));
    f('plain', b3(-CW - .1, CW + .1, EV - .45, EV - .12, -.1, PJ + .28, S), b3(-CW - .3, CW + .3, EV - .12, EV + .06, -.1, PJ + .5, S)); const an = Math.atan2(GT - EV - .5, CW), len = Math.hypot(CW, GT - EV - .5) + .35; for (const s of [-1, 1]) f('plain', put([b3(-len / 2, len / 2, -.12, .18, -.3, PJ + .3, S), b3(-len / 2, len / 2, .18, .34, -.5, PJ + .52, S)], { at: [s * CW / 2 * 1.02, (EV + GT - .5) / 2 + .05, 0], rot: [0, 0, -s * an] }));
    if (o.door) { f('matte', b3(-1, 1, .3, 3.7, PJ - .3, PJ - .22, WOOD)); f('plain', b3(-1.7, 1.7, 0, .3, 0, 1.3, S3), b3(-1.9, 1.9, 0, .15, 1.3, 1.65, S3)); for (const s of [-1, 1]) f('plain', put(doric(3.5, .22), { at: [s * 1.36, .3, PJ + .42] }), b3(s * 1.15 - .15, s * 1.15 + .15, .3, 3.8, PJ - .3, PJ + .1, S2)); f('plain', b3(-1.72, 1.72, 3.8, 4.3, PJ - .1, PJ + .72, S), b3(-1.95, 1.95, 4.3, 4.45, PJ - .1, PJ + .95, S), plate([...archPts(3.9, .95, 'segment', 8).slice(2), [-1.95, .05], [1.95, .05]], .9, S).translate(0, 4.4, PJ + .4)); if (hi) for (const s of [-1, 1]) for (let j = 0; j < 3; j++) f('matte', b3(s * .5 - .37, s * .5 + .37, .5 + j * 1.06, 1.36 + j * 1.06, PJ - .22, PJ - .18, 0x4a3323)); }
    return F;
  };
  const sidedoor = (f, x) => { f('matte', b3(x - .62, x + .62, .2, 2.6, .0, .05, WOOD)); f('plain', plate([[-.92, 0], [.92, 0], [.92, 2.9], [-.92, 2.9]], .3, S, [[[-.62, .001], [.62, .001], [.62, 2.6], [-.62, 2.6]]]).translate(x, .2, .05), b3(x - 1.15, x + 1.15, 3.1, 3.3, -.1, .42, S), b3(x - 1, x + 1, 0, .2, 0, .7, S3)); if (hi) f('matte', b3(x - .5, x + .5, .35, 1.25, .05, .08, 0x4a3323), b3(x - .5, x + .5, 1.4, 2.45, .05, .08, 0x4a3323)); };
  const put4 = (F, i) => { const a = i % 2 ? HX : HZ; for (const [s, l] of Object.entries(F.T)) n(s, put(l, side(i, a))); };
  put4(facade(HX, { plain: 1 }), 0); put4(facade(HZ, { door: 1 }), 1); put4(facade(HX, {}), 2); put4(facade(HZ, {}), 3);
  // lead roofs: a cross of gables above flat aisles
  n('roof', b3(-HX + .3, HX - .3, EV + .1, EV + .3, -HZ + .3, HZ - .3, LEAD), k.roof((HX + .1) * 2, CW * 2, GT - EV - .55, LEAD, 'gable', EV + .1), put(k.roof((HZ + .1) * 2, CW * 2, GT - EV - .55, 0x7d8488, 'gable', EV + .1), { rot: [0, PI / 2, 0] }));
  drop(body0, { at: [NX, 0, NZ] });
  // the lobby between tower and church
  { const F = bag(), f = F.add, D = TZ - A - (NZ + HZ), zc = (TZ - A + NZ + HZ) / 2; f('brick', b3(-A + .25, A - .85, 0, 9.4, -D / 2 - .1, D / 2 + .2, BRICK), put(wall([[-D / 2 - .2, 0], [D / 2 + .2, 0], [D / 2 + .2, 9.4], [-D / 2 - .2, 9.4]], .5, BRICK, [{ x: 0, y: 5.2, w: 1.1, h: 2.6 }]), { at: [A - .13, 0, 0], rot: [0, PI / 2, 0] })); f('stone', b3(A - .6, A + .04, 0, 1.1, -D / 2, D / 2, S3)); f('plain', b3(-A + .1, A + .02, 9.4, 9.75, -D / 2, D / 2, S)); f('roof', b3(-A + .4, A - .4, 9.7, 9.9, -D / 2, D / 2, LEAD)); const w = bag(); win(w, 0, 5.2, 1.1, 2.6, { nx: 3, a: .2 }); if (D > 1) for (const [s, l] of Object.entries(w.T)) f(s, put(l, { at: [A - .13, 0, 0], rot: [0, PI / 2, 0] })); drop(F, { at: [TX, 0, zc] }); }

  // weather: soot stays where rain never reaches, under every ledge and in the lower courses; tops go grey
  for (const slot of ['stone', 'plain']) for (const g of B[slot]) { const N = g.attributes.normal, P = g.attributes.position, C = g.attributes.color; for (let i = 0; i < N.count; i++) { const ny = N.getY(i), y = P.getY(i), m = (ny < -.35 ? .6 : ny > .6 ? .86 : 1) * (.86 + .14 * Math.min(1, y / 9)); C.setXYZ(i, C.getX(i) * m, C.getY(i) * m * .995, C.getZ(i) * m * .98); } }

  // ================= turn it all onto the map
  for (const l of Object.values(B)) put(l, { rot: [0, YAW, 0] }); for (const e of extra) put(e.geo, { rot: [0, YAW, 0] });

  // Captain John Smith (statue of 1960), who sailed for Virginia, stands in the churchyard
  { const H = 1.75, tf = { at: [-24.1, 0, -11.6], rot: [0, 1.1, 0] }, sg = hi ? 20 : 6, G = [], P = [b3(-.8, .8, 0, .28, -.8, .8, S3), b3(-.5, .5, .28, 1.55, -.5, .5, S2), b3(-.6, .6, 1.55, 1.75, -.6, .6, S)];
    const m = l => l.map(([x, y, z, r]) => ({ at: [x, H + y, z], r })), oval = (x, y, z, rx, ry, rz, rot = [0, 0, 0], hex = BRONZE) => put(ball(1, hex), { at: [x, H + y, z], scale: [rx, ry, rz], rot });
    /** level ovals [y, x, z, rx, rz] bottom to top; f(angle, y) swells the cloth, angle 0 is his front */
    const form = (rows, f = () => 0, n = sg) => skin([...rows, [rows.at(-1)[0] + .001, rows.at(-1)[1], rows.at(-1)[2], .001, .001]].map(([y, x, z, rx, rz]) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * PI * 2, q = 1 + f(a, y); return [x + Math.sin(a) * rx * q, H + y, z + Math.cos(a) * rz * q]; })), BRONZE);
    for (const s of [-1, 1]) { const x = s * .115, z = s * .05; // bucket-topped boots, full breeches
      G.push(form([[.02, x, z, .062, .07], [.14, x, z, .066, .072], [.34, x, z - .01, .088, .092], [.46, x, z, .08, .084], [.5, x, z, .118, .118], [.6, x, z, .13, .128], [.61, x, z, .1, .1]], a => .03 * Math.sin(a * 3)), form([[.56, x, z, .1, .1], [.62, x, z, .13, .135], [.76, x * 1.02, z * .8, .15, .16], [.94, x * .95, z * .4, .145, .15], [1.08, x * .7, 0, .13, .13]], (a, y) => .045 * Math.sin(a * 7 + y * 4)), oval(x * 1.12, .045, z + .09, .062, .05, .15, [0, s * .22, 0]), b3(x - .045, x + .045, H, H + .05, z - .07, z + .0, BRONZE)); }
    G.push(form([[.93, 0, 0, .24, .19], [.98, 0, 0, .225, .178], [1.1, 0, 0, .178, .14], [1.14, 0, 0, .172, .136], [1.22, 0, .008, .19, .155], [1.36, 0, .014, .222, .166], [1.48, 0, .005, .25, .152], [1.555, 0, 0, .245, .128], [1.61, 0, 0, .17, .1], [1.66, 0, 0, .08, .08], [1.8, 0, .01, .066, .07]], (a, y) => y < 1.08 ? .05 * Math.sin(a * 6) : 0)); // doublet with its skirts
    G.push(form([[1.105, 0, 0, .19, .152], [1.15, 0, 0, .19, .152], [1.151, 0, 0, .1, .1]]), form([[1.575, 0, .01, .225, .165], [1.585, 0, .01, .225, .165], [1.67, 0, .005, .12, .11], [1.7, 0, .005, .08, .085]], a => .03 * Math.cos(a * 2))); // belt and falling collar
    G.push(body(m([[-.2, 1.53, 0, .085], [-.29, 1.44, .0, .09], [-.355, 1.31, .015, .078], [-.375, 1.24, .035, .064], [-.365, 1.14, .1, .052], [-.352, 1.07, .16, .042]]), BRONZE, hi ? 12 : 5), body(m([[.2, 1.53, 0, .085], [.29, 1.44, .0, .09], [.35, 1.3, .02, .078], [.352, 1.23, .06, .064], [.27, 1.2, .16, .052], [.17, 1.19, .225, .042]]), BRONZE, hi ? 12 : 5));
    for (const s of [-1, 1]) G.push(oval(s * .222, 1.505, 0, .098, .085, .092)); G.push(oval(-.35, 1.045, .185, .042, .05, .05), oval(.14, 1.2, .245, .055, .032, .04), box(.17, .23, .045, BRONZE, .1, H + 1.31, .245, -.15), rod([-.35, H + 1.03, .2], [-.4, H + .02, .28], .013, BRONZE), rod([-.42, H + 1.015, .17], [-.28, H + 1.015, .225], .012, BRONZE));
    // the head: bald brow, hair over the ears, moustache and spade beard
    const neck = G.length; G.push(form([[1.775, 0, .045, .035, .04], [1.79, 0, .042, .054, .06], [1.83, 0, .034, .07, .082], [1.88, 0, .026, .079, .097], [1.93, 0, .02, .084, .102], [1.975, 0, .014, .079, .097], [2.01, 0, .01, .06, .076], [2.03, 0, .006, .034, .044], [2.037, 0, .004, .01, .014]]));
    if (hi) { const D = 0x33291d; G.push(oval(0, 1.875, -.035, .09, .1, .085)); for (const s of [-1, 1]) G.push(oval(s * .078, 1.86, -.005, .02, .062, .045), oval(s * .032, 1.918, .104, .019, .0085, .014, [0, 0, 0], D), oval(s * .033, 1.94, .112, .029, .009, .015, [0, s * .3, s * .12]), oval(s * .024, 1.846, .115, .03, .0095, .014, [0, s * .35, s * -.35]), oval(s * .045, 1.88, .09, .022, .026, .018));
      G.push(rod([0, H + 1.936, .117], [0, H + 1.876, .139], .0095, BRONZE, .0155, 8), oval(0, 1.872, .13, .018, .011, .014), oval(0, 1.822, .108, .02, .007, .012), oval(0, 1.79, .092, .042, .042, .034), oval(0, 1.755, .1, .024, .045, .022)); for (const g of G.slice(neck).flat()) g.translate(0, -.05, .012); for (let i = 0; i < 6; i++) G.push(ball(.011, BRONZE, 0, H + 1.2 + i * .055, [.163, .172, .179, .181, .177, .168][i])); G.push(box(.05, .055, .02, BRONZE, 0, H + 1.128, .158));
      const cl = Array.from({ length: 9 }, (_, i) => Array.from({ length: 19 }, (_, j) => { const u = i / 8, a = PI + (j / 18 - .5) * (3.0 - .2 * u), w = 1 + (1 - u) * .07 * Math.cos(j * 1.75); return [Math.sin(a) * (.36 - .13 * u ** 2) * w, H + .5 + u * 1.1, -.03 + Math.cos(a) * (.27 - .14 * u ** 2) * w]; })); G.push(skin(cl, BRONZE), skin([...cl].reverse().map(r => r.map(([x, y, z]) => [x * .96, y, z * .96 + .004])), BRONZE)); // the cloak, lined
      extra.push(k.decal(put(k.card(.9, .72, 0, .93, .506), tf), 512, 410, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#4a443b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "bold 58px Georgia, 'Times New Roman', serif"; c.fillText('CAPTAIN', w / 2, h * .22, w * .92); c.fillText('JOHN SMITH', w / 2, h * .42, w * .92); c.font = "bold 40px Georgia, 'Times New Roman', serif"; c.fillText('1580 – 1631', w / 2, h * .68); }, { clear: true, rough: .8, key: 'bow-smith' })); }
    for (const g of G.flat()) { const N = g.attributes.normal, C = g.attributes.color; for (let i = 0; i < N.count; i++) { const n = N.getY(i), q = 1.12 + .42 * n; C.setXYZ(i, C.getX(i) * q, C.getY(i) * q * (1 + Math.max(0, n) * .1), C.getZ(i) * q * (1 + Math.max(0, n) * .18)); } } // rubbed and weathered above, dark below
    add('plain', put(P, tf)); add('matte', put(G, tf)); }

  // ================= the dragon: gilt copper, nearly three metres long, with the City's red crosses under its wings
  const dr = [], red = [], p = l => { if (!hi) return l.map(([x, y, r]) => ({ at: [x, y, 0], r })); const c = new THREE.CatmullRomCurve3(l.map(q => new THREE.Vector3(q[0], q[1], q[2])), false, 'centripetal'); return c.getPoints(30).map(v => ({ at: [v.x, v.y, 0], r: Math.max(.01, v.z) })); };
  dr.push(body(p([[-1.42, .74, .02], [-1.28, .98, .04], [-1.02, 1.0, .06], [-.86, .76, .08], [-.66, .52, .11], [-.36, .5, .17], [-.02, .58, .23], [.3, .72, .24], [.54, .98, .17], [.68, 1.26, .12], [.86, 1.42, .12], [1.0, 1.42, .14], [1.14, 1.36, .1], [1.34, 1.3, .06], [1.4, 1.3, .02]]), GILT, hi ? 10 : 5));
  dr.push(put(plate([[0, 0], [-.12, .16], [-.36, .26], [-.2, 0], [-.36, -.26], [-.12, -.16]], .05, GILT), { at: [-1.4, .74, 0], rot: [0, 0, -.9] }));
  for (const s of [-1, 1]) {
    dr.push(put(plate([[.36, .0], [.3, .5], [.02, 1.0], [-.34, 1.3], [-.42, 1.02], [-.68, .98], [-.66, .7], [-.88, .54], [-.72, .34], [-.8, .1], [-.4, .04]], .035, GILT), { at: [.1, .72, s * .16], rot: [s * .5, 0, 0] }));
    if (hi) { red.push(...put([b3(-.52, .1, .42, .54, -.03, .03, 0xa81c1c), b3(-.27, -.15, .2, .8, -.03, .03, 0xa81c1c)], { at: [.1, .72, s * .16], rot: [s * .5, 0, 0] })); for (const [x, y] of [[-.34, 1.3], [-.68, .98], [-.88, .54]]) dr.push(...put([rod([.3, .04, 0], [x, y, 0], .03, GILT, .012, 5)], { at: [.1, .72, s * .16], rot: [s * .5, 0, 0] }));
      dr.push(body([{ at: [.34, .62, s * .14], r: .1 }, { at: [.5, .36, s * .16], r: .065 }, { at: [.4, .14, s * .16], r: .04 }, { at: [.6, .06, s * .16], r: .025 }], GILT, 7), body([{ at: [-.36, .5, s * .1], r: .12 }, { at: [-.2, .24, s * .16], r: .07 }, { at: [-.4, .06, s * .16], r: .04 }, { at: [-.16, .0, s * .16], r: .025 }], GILT, 7), rod([.94, 1.5, s * .06], [.78, 1.74, s * .1], .035, GILT, .006, 5)); }
  }
  if (hi) { for (let i = 0; i < 7; i++) dr.push(put(plate([[-.07, 0], [.07, 0], [-.05, .15]], .03, GILT), { at: [[-.7, .62], [-.45, .64], [-.18, .72], [.08, .82], [.3, 1.0], [.46, 1.2], [.62, 1.42]][i].concat(0), rot: [0, 0, i * .12] })); dr.push(rod([1.3, 1.28, 0], [1.56, 1.2, 0], .018, GILT, .006, 5)); }
  const c = Math.cos(YAW), s = Math.sin(YAW), VX = c * TX + s * TZ, VZ = -s * TX + c * TZ, M = k.materials(), one = l => k.merge(l.map(g => g.index ? g.toNonIndexed() : g));
  // floodlights on every ledge of the tower after dark, and rain streaks by day
  const flood = (slot, night, day = '') => flood[slot] ??= (() => { const b = M[slot], m = b.clone(); m.onBeforeCompile = q => { b.onBeforeCompile(q); q.fragmentShader = q.fragmentShader.replace('#include <roughnessmap_fragment>', `${day}\n#include <roughnessmap_fragment>`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif (uNight > .02) { ${night} }`); }; m.customProgramCacheKey = () => b.customProgramCacheKey() + 'bow'; m.name = 'bow-' + slot; return m; })();
  const up = (y, a, d) => `f += ${a} * exp(-max(y - ${y.toFixed(1)}, 0.) * ${d}) * step(${y.toFixed(1)}, y);`;
  const NIGHT = `float y = kP.y, f = .05, tw = 1. - smoothstep(7.2, 7.8, length(kP.xz - vec2(${VX.toFixed(2)}, ${VZ.toFixed(2)}))); f += tw * .3 * exp(-y * .1); if (tw > .5) { ${up(11.4, '.34', '.2')} ${up(20.6, '.42', '.13')} ${up(YB, '.5', '.16')} ${up(c2, '.62', '.18')} ${up(c4, '.6', '.2')} ${up(c6, '.62', '.07')} } f *= .7 + .3 * abs(kN.x) + smoothstep(.3, 1., -kN.y) * .3; f *= 1. - smoothstep(.5, 1., kN.y) * .7; totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .56) * f * .75 * uNight;`;
  const DAY = `{ vec2 q = wallUv(); float st = texture2D(tNz, vec2(q.x * .31, q.y * .018)).r * .6 + texture2D(tNz, vec2(q.x * .9, q.y * .05)).g * .4; diffuseColor.rgb *= mix(1., .7 + st * .52, .75 * step(abs(kN.y), .6)); }`;
  for (const slot of ['stone', 'plain']) { extra.push({ geo: one(B[slot]), mat: flood(slot, NIGHT, DAY) }); delete B[slot]; }
  const vane = { at: [VX, 65.85, VZ], parts: red.length ? { matte: put(red, { scale: 1.02 }) } : {}, extra: [{ geo: one(put(dr, { scale: 1.02 })), mat: flood('gold', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .45) * .5 * uNight;') }] };
  return { parts: B, extra, joints: { vane }, animate(J, time) { J.vane.rotation.y = .35 + Math.sin(time * .23) * .22 + Math.sin(time * .61) * .07; } };
}
