// Thames river bus: a 38 m passenger catamaran. y=0 is the water, bows to -z, port side -x.
export const meta = {
  id: 'river_bus', name: 'River bus',
  about: 'River buses are catamarans: two slim hulls slip through the Thames with far less wash than one fat one.',
  kind: 'boat',
  demo: { speed: 1 },
};

export function build(k, detail) {
  const { THREE, box, cyl, rod, prism, put, mirror, paint, card, lathe, clamp, lerp, hash, merge } = k, far = detail > 0;
  const WHITE = 0xe9ecec, OFF = 0xd5dadc, NAVY = 0x143a7c, DEEP = 0x0b1930, RED = 0xc4161f, SKY = 0x2f6cc0, DECK = 0x6f7b84, RUBBER = 0x17191b, STEEL = 0xb9c0c4;
  const P = { paint: [], matte: [], metal: [], glass: [], clear: [], glow: [], signal: [] }, add = (s, ...g) => P[s].push(...g.flat(4));
  const pal = (r, hex, x, y, z, a = 8, b = 6) => paint(new THREE.SphereGeometry(r, a, b), hex, x, y, z);
  // k.skin, minus the slivers where a strip pinches to nothing (their normals would be NaN)
  const skin = (rows, hex, o) => {
    const g = k.skin(rows, hex, o), p = g.attributes.position.array, n = g.attributes.normal.array, keep = [], V = i => new THREE.Vector3().fromArray(p, i * 3);
    for (let i = 0; i < p.length / 3; i += 3) { const a = V(i), f = V(i + 1).sub(a).cross(V(i + 2).sub(a)); if (f.length() < 2e-5) continue; f.normalize(); for (let j = i; j < i + 3; j++) { if (!(Math.hypot(n[j * 3], n[j * 3 + 1], n[j * 3 + 2]) > .5)) f.toArray(n, j * 3); keep.push(j); } }
    const out = new THREE.BufferGeometry(); for (const [name, a] of Object.entries(g.attributes)) out.setAttribute(name, new THREE.BufferAttribute(new Float32Array(keep.flatMap(j => Array.from(a.array.subarray(j * a.itemSize, (j + 1) * a.itemSize)))), a.itemSize)); return out;
  };
  const torus = (R, q, hex, ...at) => paint(new THREE.TorusGeometry(R, q, 4, 14), hex, ...at);
  const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
  // surface strips: S(s, y, off) is a wall seen from above, s running starboard-aft -> bow -> port-aft; each row is s => [y, off]
  const loft = (S, ss, rows, hex) => skin(rows.map(f => ss.map(s => { const [y, o] = f(s); return S(s, y, o || 0); })), hex);
  const band = (S, ss, lo, hi, hex, ny = 1, off = 0) => loft(S, ss, range(0, 1, ny).map(t => s => { const a = lo(s), b = Math.max(a, hi(s)); return [lerp(a, b, t), off]; }), hex);

  // the blue sweep: low along the bow, climbing over the cabin to the roof at the stern
  const sweep = z => .74 + Math.pow(Math.max(0, z + 5) / 13.5, 2.1) * 3.5;
  const ribbon = z => sweep(z) - Math.max(0, z + 3) / 14 * .95; // a paler blue ribbon under the red line
  const H = z => 1.75 + .55 * Math.pow(clamp((-7 - z) / 12, 0, 1), 1.6);

  // ---------- hulls
  const CX = 3.05, STERN = 18.8, BT = [[-.9, .16], [-.35, .72], [0, .92], [.5, 1.08], [1.2, 1.34], [2.4, 1.46]];
  const beam = y => { for (let i = 1; i < BT.length; i++) if (y <= BT[i][0]) return lerp(BT[i - 1][1], BT[i][1], clamp((y - BT[i - 1][0]) / (BT[i][0] - BT[i - 1][0]), 0, 1)); return BT[5][1]; };
  const stem = y => -19 + (2.3 - y) * .55, zq = q => lerp(stem(2), STERN, Math.pow(q, 1.5));
  const half = (d, y) => beam(y) * (1 - Math.pow(1 - clamp(d / lerp(12, 8, clamp(y / 1.8, 0, 1)), 0, 1), 1.9));
  const hull = cx => (s, y, o) => { const q = Math.abs(s), z0 = stem(y), z = lerp(z0, STERN, Math.pow(q, 1.5)); return [cx - Math.sign(s) * (half(z - z0, y) + o * Math.min(1, q * 12)), y, z - (q < .05 ? o : 0)]; };
  const nq = far ? 9 : 34, sides = [range(-1, -1e-6, nq), range(1e-6, 1, nq)], zs = s => zq(Math.abs(s));
  for (const cx of [-CX, CX]) {
    const S = hull(cx);
    for (const ss of sides) {
      const top = s => H(zs(s)), blue = s => Math.min(top(s), sweep(zs(s))), red = s => Math.min(top(s), sweep(zs(s)) + .15);
      add('paint', band(S, ss, () => far ? -.3 : -.9, () => .16, DEEP, far ? 1 : 3), band(S, ss, () => .16, s => clamp(ribbon(zs(s)), .16, top(s)), NAVY, far ? 1 : 3), band(S, ss, s => clamp(ribbon(zs(s)), .16, top(s)), blue, SKY), band(S, ss, blue, red, RED), band(S, ss, red, top, WHITE, far ? 1 : 2));
      if (!far || Math.sign(ss[0]) === -Math.sign(cx)) add('matte', loft(S, Math.sign(ss[0]) === Math.sign(cx) ? ss.filter(s => zs(s) < -14.6) : ss, [s => [top(s) - .2, 0], s => [top(s) - .18, .1], s => [top(s) - .03, .1], s => [top(s) + .01, -.02]], RUBBER));
    }
    const q = range(0, 1, nq).reverse(); add('matte', skin(q.map(u => { const y = H(zq(u)), z = zq(u), h = half(z - stem(y), y); return [-1, 0, 1].map(i => [cx + i * h, y, Math.max(z, stem(y))]); }), DECK));
    add('paint', skin(range(-.9, 1.75, 6).map(y => [cx - beam(y), cx + beam(y)].map(x => [x, y, STERN])), NAVY));
    if (!far) { // water jets and their steering buckets
      add('metal', cyl(.42, .5, .7, 0x3c4246, 14, cx, .18, 19.05, Math.PI / 2), box(.95, .12, .8, 0x3c4246, cx, .72, 19.1)); add('matte', cyl(.34, .34, .06, 0x0b0c0d, 14, cx, .18, 19.42, Math.PI / 2));
    }
  }
  // bridge deck between the hulls, with its arched front
  const xs = range(-2.3, 2.3, far ? 4 : 12), zf = x => -14.9 + Math.cos(clamp(x / 2.1, -1, 1) * Math.PI / 2) * 1.5;
  add('matte', skin([1, .75, .5, .3, .15, .08, 0].map(t => xs.map(x => { const z = lerp(zf(x), STERN, t); return [x, H(z) - .006, z]; })), DECK));
  add('paint', skin([[0, 0], [.12, -.1], [.3, -.34], [.55, -.7], [1, -1.9]].map(([a, b], i) => xs.map(x => { const z = zf(x); return [x, lerp(H(z), .92, a), z - (i ? b + .06 : 0)]; })), WHITE), skin([0, 1].map(t => xs.map(x => [x, .92, lerp(zf(x) + 1.84, STERN, t)])), 0x8d979e), box(4.2, .9, .12, NAVY, 0, 1.33, STERN - .05));

  // ---------- rounded, raked shells: main cabin and wheelhouse
  const shell = ({ W, zn, L, za, y0, rake, tum, p = .8 }) => {
    const pts = range(0, 1, 48).map(t => { const a = t * Math.PI / 2; return [W * Math.pow(Math.sin(a), p), zn + L - L * Math.pow(Math.max(0, Math.cos(a)), p)]; }); pts.push([W, za]);
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const S0 = len[48], end = len[49], raw = q => { let i = 1; while (i < 49 && len[i] < q) i++; const t = (q - len[i - 1]) / (len[i] - len[i - 1]); return [lerp(pts[i - 1][0], pts[i][0], t), lerp(pts[i - 1][1], pts[i][1], t)]; };
    const S = (s, y, o = 0) => { const q = Math.min(end, Math.abs(s)), sg = s < 0 ? 1 : -1, [x, z] = raw(q), A = raw(Math.max(0, q - .12)), B = raw(Math.min(end, q + .12)); let nx = B[1] - A[1], nz = -(B[0] - A[0]); if (q < .12) { nx = 0; nz = -1; } const l = Math.hypot(nx, nz), d = o - tum * (y - y0), w = clamp((zn + L - z) / L, 0, 1); return [sg * Math.max(0, x + nx / l * d), y, z + nz / l * d + w * rake * (y - y0)]; };
    const at = z => S0 + z - (zn + L), zOf = s => Math.abs(s) >= S0 ? zn + L + Math.abs(s) - S0 : zn;
    const list = (z, a = far ? 6 : 20, b = far ? 8 : 26) => { const r = [...range(0, S0, a), ...range(S0, at(z), b).slice(1)]; return [...r.slice(1).reverse().map(v => -v), ...r]; };
    return { S, at, zOf, list, S0, end };
  };
  const C = shell({ W: 4.27, zn: -12.4, L: 6.2, za: 18.7, y0: 1.7, rake: .95, tum: .07 }), all = C.list(11), z = C.zOf, WB = 2.62, WT = 3.84;
  const winLo = s => Math.min(WT, Math.max(WB, sweep(z(s)) + .15));
  add('paint', band(C.S, all, () => 1.6, s => clamp(ribbon(z(s)), 1.6, 4), NAVY, 2), band(C.S, all, s => clamp(ribbon(z(s)), 1.6, 4), s => clamp(sweep(z(s)), 1.6, 4), SKY), band(C.S, all, s => clamp(sweep(z(s)), 1.6, 4), s => clamp(sweep(z(s)) + .15, 1.6, 4), RED), band(C.S, all, s => clamp(sweep(z(s)) + .15, 1.6, 4), winLo, WHITE, 2), band(C.S, all, s => Math.max(WT, clamp(sweep(z(s)) + .15, 1.6, 4)), () => 4, WHITE));
  const wins = all.filter(s => sweep(z(s)) + .15 < WT - .02), D = .07;
  add('matte', loft(C.S, wins, [s => [winLo(s), 0], s => [winLo(s), -D]], 0x20262b), loft(C.S, wins, [() => [WT, -D], () => [WT, 0]], 0x20262b));
  if (far) add('glow', band(C.S, wins, winLo, () => WT, 0x4c4136, 1, -D)); // dim by day, a warm band by night
  else add('clear', band(C.S, wins, winLo, () => WT, 0x08131b, 1, -D));
  // window posts, leaning forward for speed
  const post = (sh, s, y0, y1, w, lean, hex, slot = 'paint') => { if (y1 - y0 < .05) return; const sg = Math.sign(s) || 1, at = (y, e, o) => sh.S(s + sg * (y - y0) * lean + e, y, o), R = [y0, (y0 + y1) / 2, y1]; add(slot, skin(R.map(y => [at(y, -w / 2, -D), at(y, -w / 2, -.012), at(y, w / 2, -.012), at(y, w / 2, -D)]), hex, { smooth: false })); };
  for (let i = 0; i < 40; i++) { const q = .85 + i * (far ? 3.4 : 1.7); if (q > C.at(9)) break; for (const sg of [-1, 1]) post(C, sg * q, winLo(q), WT, q < C.S0 ? .09 : .1, q < C.S0 ? 0 : .22, 0x1b2126, 'matte'); }

  // roof: blue brow running the full length and out over the aft deck
  const RE = 14.7, roofS = C.list(RE), YR = 4.46;
  add('paint', loft(C.S, roofS, [() => [3.98, -.06], () => [3.98, .1], () => [4.2, .13], () => [4.36, .04]], NAVY), loft(C.S, roofS, [() => [4.36, .04], () => [4.44, -.12], () => [YR, -.34]], WHITE));
  const ring = (sh, y, o, ss) => ss.map(s => { const q = sh.S(s, y, o); return [q[0], q[2]]; });
  add('paint', prism(ring(C, YR, -.33, C.list(RE, 14, 1)), YR - .06, YR, WHITE), box(8.45, .39, .1, NAVY, 0, 4.175, RE)); add('paint', box(8.2, .05, RE - 10.9, OFF, 0, 3.99, (RE + 10.9) / 2));

  // aft wing brackets and bulwark, inside and out
  const aft = [range(-C.at(18.7), -C.at(11), 14), range(C.at(11), C.at(18.7), 14)], wing = v => Math.min(4, 2.7 + Math.pow(Math.max(0, z(v) - 11) / 3.3, 1.7) * 1.3), top = v => 2.5 - clamp((z(v) - 11) / 5, 0, 1) * .12;
  for (const ss of aft) for (const [l, o, c1] of [[ss, 0, NAVY], [[...ss].reverse(), -.09, OFF]]) { add('paint', band(C.S, l, () => 1.6, top, c1, 1, o)); const w = l.filter(v => z(v) < 14.5); add('paint', band(C.S, w, wing, () => 4, c1, 2, o)); }
  for (const ss of aft) { add('paint', loft(C.S, ss, [v => [top(v), .01], v => [top(v) + .05, 0], v => [top(v) + .05, -.09], v => [top(v), -.1]], RED)); const w = ss.filter(v => z(v) < 14.5); add('paint', loft(C.S, w, [v => [wing(v), -.1], v => [wing(v) - .001, .01]], RED)); }
  add('paint', box(8.2, .75, .1, NAVY, 0, 2.05, 18.65), box(8.25, .06, .14, RED, 0, 2.45, 18.65));

  // wheelhouse
  const B = shell({ W: 2.35, zn: -8.5, L: 2.5, za: -3.5, y0: 4.4, rake: .8, tum: .13 }), bl = B.list(-3.5, far ? 5 : 14, far ? 1 : 4), b0 = 5.08, b1 = 6.05;
  add('paint', band(B.S, bl, () => 4.4, () => 4.62, NAVY), band(B.S, bl, () => 4.62, () => b0, WHITE), loft(B.S, bl, [() => [b1, -.05], () => [b1, .12], () => [b1 + .16, .14], () => [b1 + .26, -.02]], NAVY), loft(B.S, bl, [() => [b1 + .26, -.02], () => [b1 + .33, -.3]], WHITE), prism(ring(B, b1 + .33, -.29, B.list(-3.5, 10, 1)), b1 + .28, b1 + .33, WHITE));
  add(far ? 'glass' : 'clear', band(B.S, bl, () => b0, () => b1, far ? 0x16222b : 0x0d1a22, 1, -.05));
  add('paint', box(4.3, 1.98, .1, WHITE, 0, 5.4, -3.5), box(4.2, .3, .16, NAVY, 0, b1 + .13, -3.44)); add('glass', box(1.2, .62, .04, 0x18242c, -.9, 5.6, -3.43)); add('paint', box(.8, 1.62, .05, OFF, 1.1, 5.3, -3.43));
  for (const q of [.62, 1.75, 2.85, 4.1, 5.2]) if (q < B.at(-3.6)) for (const sg of [-1, 1]) post(B, sg * q, b0, b1, .08, q > B.S0 ? .15 : 0, 0x1b2126, 'matte');
  // plant casing behind it
  add('paint', prism([[-1.7, -3.45], [1.7, -3.45], [1.35, -.4], [-1.35, -.4]], YR - .02, 5.02, WHITE), box(2.8, .05, 2.6, OFF, 0, 5.04, -2));

  // mast
  add('paint', mirror(rod([.75, 6.3, -4.6], [.16, 8, -3.9], .06, WHITE, .045, far ? 4 : 8)), box(1.9, .07, .22, WHITE, 0, 7.15, -4.22), rod([0, 7.9, -3.92], [0, 9.1, -3.8], .035, WHITE, .02, 6), box(.62, .06, .5, WHITE, 0, 8, -3.95));
  add('glow', pal(.075, 0xfff6de, 0, 8.55, -3.98), pal(.07, 0xfff6de, 0, 2.85, 18.75), box(.06, .16, .26, 0xc80000, -2.42, 5.98, -5.4), box(.06, .16, .26, 0x00a04c, 2.42, 5.98, -5.4));

  // roof furniture, seen from every bridge
  for (const x of [-1, 1]) {
    for (const [i, zz] of [6.6, 8.2, 9.8].entries()) { add('paint', put(k.body([[-.72, .02], [-.69, .26], [-.6, .33], [.6, .33], [.69, .26], [.72, .02]].map(([a, r]) => ({ at: [0, 0, a], r })), 0xf0f1ee, far ? 6 : 14), { at: [x * 3.2, YR + .5, zz] })); if (!far) { add('matte', [-.35, .35].map(q => paint(new THREE.CylinderGeometry(.34, .34, .045, 14, 1, true), RUBBER, x * 3.2, YR + .5, zz + q, Math.PI / 2)), box(.5, .16, .1, 0x596068, x * 3.2, YR + .1, zz - .35), box(.5, .16, .1, 0x596068, x * 3.2, YR + .1, zz + .35)); } }
    for (const zz of [1.1, 3.5]) { add('paint', far ? box(1.5, .55, 1.7, OFF, x * 1.1, YR + .28, zz) : [box(1.5, .5, 1.7, OFF, x * 1.1, YR + .25, zz), k.spire(.75, YR + .5, YR + .58, OFF, 4, .66).translate(x * 1.1, 0, zz).scale(1, 1, 1)]); add('matte', cyl(.5, .5, .04, 0x2b3034, far ? 6 : 18, x * 1.1, YR + .6, zz)); if (!far) add('metal', torus(.5, .025, 0x8a9196, x * 1.1, YR + .62, zz, Math.PI / 2), box(.96, .02, .04, 0x8a9196, x * 1.1, YR + .63, zz), box(.04, .02, .96, 0x8a9196, x * 1.1, YR + .63, zz)); }
    // engine uptakes, raked aft
    add('paint', put(prism([[-.42, -.75], [.42, -.75], [.34, .75], [-.34, .75]], 0, .95, NAVY), { at: [x * 2.1, YR - .02, 12.6], rot: [.22, 0, 0] })); add('matte', cyl(.13, .13, .5, 0x1a1c1e, 10, x * 2.1 - .17, YR + 1.05, 12.95, .9), cyl(.13, .13, .5, 0x1a1c1e, 10, x * 2.1 + .17, YR + 1.05, 12.95, .9));
    // solar panels
    for (let i = 0; i < 4; i++) add('glass', box(1.05, .05, 1.6, 0x14264a, x * 3.05, YR + .06, -4.2 + i * 1.75));
  }
  add('matte', box(1, .02, 6.6, 0x8b949a, 0, YR + .012, 8.2));

  // ---------- extra detail for the near version
  const extra = [];
  if (!far) {
    // tinted panes: smoky by day, and filled with the cabin's warm light after dark
    { const g = band(C.S, wins, winLo, () => WT, 0xffffff, 1, -D - .02), p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = .5; uv[i * 2 + 1] = clamp((p.getY(i) - WB) / (WT - WB), .02, .98); } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      extra.push(k.decal(g, 4, 64, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#3a3226'); q.addColorStop(1, '#241d15'); c.clearRect(0, 0, w, h); c.globalAlpha = .42; c.fillStyle = q; c.fillRect(0, 0, w, h); }, { clear: 1, glow: 4.5, rough: .08, key: 'river-bus-pane' })); }
    const seatRow = (x, y, zz, w, hex, legs) => [box(w, .1, .44, hex, x, y + .42, zz), box(w, .62, .09, hex, x, y + .8, zz + .24, .12), box(w, .12, .1, 0x9a1a20, x, y + 1.1, zz + .28, .12), legs && box(w * .8, .38, .06, 0x3a4046, x, y + .2, zz)].filter(Boolean);
    const TOPS = [0x2c3e57, 0x7a2f33, 0xc9b48a, 0x3b5a45, 0x8894a0, 0x24262b, 0xd8d3c6, 0xb8662f, 0x54406b], SKIN = [0xd8a888, 0xa56f4c, 0xe6bfa2, 0x6b4430, 0xc48f6a], HAIR = [0x2a1d15, 0x5b3b22, 0x15120f, 0xa9824f, 0x8f8f8d];
    const pick = (a, i, j) => a[Math.floor(hash(i, j) * a.length)];
    const person = (x, y, zz, n, sit, yaw = 0) => { const T = pick(TOPS, n, 3), F = pick(SKIN, n, 5), h = pick(HAIR, n, 7), b = sit ? .5 : .9; if (sit === 2) return put([paint(new THREE.CylinderGeometry(.1, .23, .5, 6, 1, true), T, 0, b + .38, 0), pal(.12, F, 0, b + .8, -.02, 6, 4), pal(.125, h, 0, b + .85, .03, 6, 4)], { at: [x, y, zz] }); const g = [put(k.body([{ at: [0, 0, 0], r: [.17, .12] }, { at: [0, .3, 0], r: [.17, .12] }, { at: [0, .52, 0], r: [.21, .12] }, { at: [0, .62, 0], r: [.07, .06] }, { at: [0, .7, 0], r: [.05, .05] }], T, 7), { at: [0, b, 0] }), pal(.112, F, 0, b + .81, -.015, 7, 5), pal(.12, h, 0, b + .845, .025, 7, 5)]; for (const s of [-1, 1]) { if (sit === 1) g.push(rod([s * .1, .5, -.02], [s * .1, .5, -.42], .075, 0x2a2f3a, .065, 5), rod([s * .1, .5, -.42], [s * .1, .04, -.44], .06, 0x2a2f3a, .05, 5)); else if (!sit) g.push(rod([s * .09, .92, 0], [s * .1, .03, 0], .085, 0x2a2f3a, .06, 5), box(.1, .08, .26, 0x1c1c1e, s * .1, .04, -.05)); g.push(rod([s * .22, b + .5, 0], [s * .24, b + .22, -.1], .055, T, .045, 4), rod([s * .24, b + .22, -.1], [s * .15, b + .2, -.32], .045, F, .035, 4)); } return put(g, { at: [x, y, zz], rot: [0, yaw, 0] }); };
    // cabin inside: floor, seats, passengers, and a softly lit core that silhouettes them after dark
    add('matte', box(8, .04, 20, 0x343d45, 0, 1.8, 1), box(7.6, .04, 19, 0x59605f, 0, 3.96, 1.3));
    const core = paint(new THREE.BoxGeometry(.4, 2.1, 17, 1, 3, 12), 0x85776a, 0, 2.9, 2); k.shade(core, (x, y, zz, c) => c.multiplyScalar(lerp(.3, 1.1, clamp((y - 1.85) / 2, 0, 1)) * lerp(.12, 1, clamp((zz + 6) / 6, 0, 1)))); add('glow', core, mirror(box(.24, .05, 18, 0xffe2b0, 2.5, 3.92, 1)));
    for (let i = 0; i < 16; i++) { const zz = -7 + i * 1.02; for (const x of [-1, 1]) { const w = i < 2 ? 2 : 2.7; add('matte', seatRow(x * (.75 + w / 2), 1.8, zz, w, 0x1f3f7c)); for (let j = 0; j < 3; j++) if (hash(i * 5 + j, x + 9) > .62) add('matte', person(x * (1.1 + j * .95), 1.82, zz - .02, i * 7 + j + x, 2)); } }
    // aft bulkhead: glass doors in a red frame
    add('paint', box(8.1, 2.3, .1, OFF, 0, 2.85, 11)); add('glow', box(1.7, 1.85, .03, 0x7c6a4c, 0, 2.75, 11.06)); add('clear', box(1.8, 1.95, .02, 0x16242c, 0, 2.78, 11.1)); add('paint', box(2.1, .12, .12, RED, 0, 3.8, 11.08), box(.12, 2, .12, RED, -1, 2.8, 11.08), box(.12, 2, .12, RED, 1, 2.8, 11.08), box(.06, 1.95, .1, RED, 0, 2.78, 11.09)); add('glass', mirror(box(1.8, .85, .04, 0x17232b, 2.4, 3.2, 11.06)));
    add('glow', mirror(box(.16, .04, 2.6, 0xffe2b0, 2.4, 3.95, 12.7)));
    // aft deck
    add('matte', box(8.1, .04, 7.7, 0x55636c, 0, 1.77, 14.85)); for (const zz of [13.4, 14.9, 16.4]) for (const x of [-1, 1]) add('matte', seatRow(x * 2.15, 1.78, zz, 2.5, 0x234a8c, 1));
    [[1.4, 13.4, 1], [-2.2, 13.4, 1], [-2.9, 14.9, 1], [2.6, 14.9, 1], [3.1, 16.4, 1], [-1.3, 16.4, 1], [-3.5, 17.6, 0, 1.4], [-2.8, 17.9, 0, 2.6], [1.2, 18, 0, 3.1], [3.6, 17.5, 0, -1.5], [.3, 12.4, 0, 2.8]].forEach(([x, zz, s, r], i) => add('matte', person(x, 1.79, zz, i + 40, s, r || 0)));
    // rails: aft deck and bows
    const rail = (pts, h, levels, posts = 1) => { for (let i = 0; i < pts.length - 1; i++) for (const l of levels) add('metal', rod([pts[i][0], pts[i][1] + l, pts[i][2]], [pts[i + 1][0], pts[i + 1][1] + l, pts[i + 1][2]], l === h ? .026 : .013, STEEL, undefined, l === h ? 5 : 3)); pts.forEach((p, i) => i % posts || add('metal', rod(p, [p[0], p[1] + h, p[2]], .022, STEEL, .02, 4))); };
    const side = range(12.2, 18.6, 5).map(v => { const p = C.S(-C.at(v), 2.4, -.05); return p; }); for (const s of [1, -1]) rail(side.map(p => [p[0] * s, p[1], p[2]]), .55, [.28, .55]); rail(range(-4.1, 4.1, 6).map(x => [x, 2.45, 18.65]), .5, [.25, .5]);
    const bow = [[4.28, -7.6], [4.26, -9.4], [4.18, -11.2], [4, -13], [3.72, -14.8], [3.4, -16.6], [3.06, -18.35]]; for (const s of [1, -1]) rail(bow.map(([x, zz]) => [x * s, H(zz), zz]), .95, [.33, .64, .95]);
    rail([[3.06, -18.35], [2.72, -16.8], [2.35, -15.3], [1.5, -14.2], [.6, -13.45], [-.6, -13.45], [-1.5, -14.2], [-2.35, -15.3], [-2.72, -16.8], [-3.06, -18.35]].map(([x, zz]) => [x, H(zz), zz]), .95, [.33, .64, .95]);
    // bow deck gear
    for (const s of [-1, 1]) { add('metal', box(.5, .05, .22, 0x70777b, s * 3.1, H(-15.4) + .03, -15.4), cyl(.07, .08, .26, 0x70777b, 8, s * 3.1 - .14, H(-15.4) + .15, -15.4), cyl(.07, .08, .26, 0x70777b, 8, s * 3.1 + .14, H(-15.4) + .15, -15.4)); add('matte', torus(.26, .05, 0xc9b98e, s * 3.05, H(-14) + .06, -14, Math.PI / 2), torus(.19, .05, 0xbfae82, s * 3.05, H(-14) + .1, -14, Math.PI / 2)); add('metal', cyl(.08, .09, .3, 0x70777b, 8, s * 4.05, 1.92, 18.2)); }
    add('paint', box(1, .2, .8, OFF, 0, H(-13) + .1, -12.9));
    // boarding gates, fender pads, lifebuoys
    for (const s of [-1, 1]) { add('paint', box(.05, .7, 1.5, NAVY, s * 4.25, 2.12, 13.4), box(.07, .07, 1.6, RED, s * 4.25, 2.47, 13.4), box(.07, .07, 1.6, RED, s * 4.25, 1.82, 13.4), box(.07, .7, .07, RED, s * 4.25, 2.12, 12.63), box(.07, .7, .07, RED, s * 4.25, 2.12, 14.17)); add('matte', [11.9, 14.9, 17.4].map(zz => box(.16, .95, .34, RUBBER, s * 4.44, 1.2, zz))); add('matte', torus(.3, .065, 0xe2571f, s * 3.55, 3.15, 11.13), [0, 1, 2, 3].map(i => box(.15, .15, .15, 0xeeeeea, s * 3.55 + Math.cos(i * Math.PI / 2) * .3, 3.15 + Math.sin(i * Math.PI / 2) * .3, 11.13))); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) add('matte', box(.05, .05, 1.1, 0x0c2247, s * (C.S(-C.at(9.9), 2.5)[0] + .01), 2.1 + i * .11, 9.9, 0, 0, s * .5));
    // wheelhouse: console, screens, skipper, wipers, horns, searchlight
    add('matte', box(3.4, .7, .5, 0x23292e, 0, 4.85, -6.4), box(3.9, .04, 3.6, 0x30373c, 0, 4.5, -5.2), person(.3, 4.3, -5.5, 91, 0)); add('signal', box(.5, .28, .03, 0x1f5f7a, -.55, 5.32, -6.25, -.3), box(.5, .28, .03, 0x2a6b4c, 1.1, 5.32, -6.25, -.3));
    for (const q of [-1.2, 0, 1.2]) { const a = B.S(q, b0 + .02, .03), b = B.S(q + .32, b0 + .75, .03); add('matte', rod(a, b, .014, 0x0c0d0e, .012, 4)); }
    add('metal', mirror(cyl(.09, .035, .4, STEEL, 10, .5, 6.5, -6.2, -Math.PI / 2)), cyl(.03, .03, .3, STEEL, 6, 1.3, 6.5, -5.4), cyl(.15, .12, .24, STEEL, 12, 1.3, 6.72, -5.45, -Math.PI / 2)); add('glow', cyl(.13, .13, .02, 0xfff4d8, 12, 1.3, 6.72, -5.58, Math.PI / 2));
    add('paint', pal(.24, WHITE, -1.3, 6.62, -4.6, 14, 10), cyl(.07, .1, .2, WHITE, 8, -1.3, 6.42, -4.6)); add('metal', rod([1.5, 6.3, -3.9], [1.55, 8.8, -3.6], .015, STEEL, .006, 4), rod([-1.6, 6.3, -3.9], [-1.65, 8.3, -3.6], .015, STEEL, .006, 4));
    add('matte', range(-3, -.8, 5).map(zz => [-1, 1].map(s => box(.04, .3, .3, 0x2b3034, s * (1.7 - (zz + 3.45) / 3.05 * .35), 4.75, zz, 0, s * .115))));
    // roof grab rails and seams
    for (const s of [-1, 1]) { add('metal', rod([s * 3.85, YR + .16, -5], [s * 3.85, YR + .16, 14], .02, STEEL, .02, 5), range(-5, 14, 10).map(zz => rod([s * 3.85, YR - .02, zz], [s * 3.85, YR + .16, zz], .016, STEEL, .016, 4))); }
    add('metal', rod([0, 2.4, 18.72], [0, 5, 19.35], .03, STEEL, .02, 6));
    // lettering: navy name on the white panel, white name on the stern
    const uv = (g, a, b) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, lerp(a, b, u.getY(i))); return g; }, xw = C.S(-C.at(-3), 2.2, 0)[0] + .015;
    extra.push(k.decal(merge([uv(put(card(4.8, .6), { at: [xw, 2.17, -3.3], rot: [-.0, Math.PI / 2, 0] }), .5, 1), uv(put(card(4.8, .6), { at: [-xw, 2.17, -3.3], rot: [0, -Math.PI / 2, 0] }), .5, 1), uv(put(card(4.6, .575), { at: [0, 2.05, 18.72] }), 0, .5)]), 1024, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '14px'; c.fillStyle = '#143a7c'; c.font = `700 124px ${k.FONT}`; c.fillText('RIVER BUS', w / 2, 68); c.fillStyle = '#eef1f2'; c.font = `700 84px ${k.FONT}`; c.fillText('HERON  LONDON', w / 2, 194); }, { clear: 1, key: 'river-bus-name' }));
  }

  // ---------- foam: a curl of white water off each stem, lace along the sides, a boiling wash astern
  const waves = [], n = far ? 5 : 20;
  for (const cx of [-CX, CX]) for (const sg of [-1, 1]) {
    const inner = Math.sign(cx) !== sg, reach = inner ? .55 : 1, ds = range(.1, inner ? 7 : 10, n), prof = [[-.12, 1], [.12, 1.08], [.45, .62], [.8, .2], [1, -.12]];
    const rows = prof.map(([o, h], r) => ds.map((d, i) => { const w = (.16 + d * .2) * reach, c = .08 + .42 * Math.exp(-Math.pow((d - 1.7) / (d < 1.7 ? .95 : 2.6), 2)), j = .84 + .16 * Math.sin(d * 2.3 + r * 1.1 + cx) + .1 * hash(i, r + cx + sg), zz = stem(.2) + d; return [cx + sg * (half(d, .25) + (o < 0 ? o : o * w * j)), Math.max(-.12, h * c * (r ? j : 1)), zz + Math.max(0, o) * w * .9]; }));
    waves.push(skin(sg > 0 ? rows.map(r => [...r]) : rows.map(r => [...r].reverse()), 0xdfe9ea));
  }
  const foam = k.decal(put(card(16, 48), { at: [0, .07, 4.5], rot: [-Math.PI / 2, 0, 0] }), 512, 1536, (c, w, h) => {
    c.clearRect(0, 0, w, h); const X = x => (x + 8) / 16 * w, Z = q => (q + 19.5) / 48 * h; let i = 0; const blob = (x, q, r, a) => { c.globalAlpha = a; c.fillStyle = hash(i, 9) > .4 ? '#dfe8e8' : '#c0cfd1'; c.beginPath(); c.ellipse(X(x), Z(q), r * w / 16, r * h / 48 * 1.7, 0, 0, 7); c.fill(); };
    for (; i < 5200; i++) { const a = hash(i, 1), b = hash(i, 2), e = hash(i, 3), sg = hash(i, 4) > .5 ? 1 : -1, sd = hash(i, 5) > .28 ? 1 : -.45; if (i % 2) { const d = Math.pow(a, .8) * 34, spread = 1.05 + d * .11 * (.7 + .5 * b); if (e < d / 46) continue; blob(sg * (3.05 + sd * spread) + Math.sin(d * 1.7 + sg) * .15, -17.8 + d, .05 + b * .13 * (1 - d / 40), .75); } else { const d = Math.pow(a, 1.25) * 9.5, u = (b + e - 1) * (1.2 + d * .16); if (hash(i, 6) < d / 10.5) continue; blob(sg * 3.05 + u * 1.4, 18.9 + d, .07 + hash(i, 7) * .17, .8); } }
    c.globalAlpha = 1;
  }, { clear: 1, rough: .85, key: 'river-bus-foam' });
  const joints = {
    foam: { parts: { cloth: waves }, extra: [foam] },
    radar: { at: [0, 8.1, -3.98], parts: { paint: [box(1.7, .13, .16, WHITE, 0, .12, 0), ...(far ? [] : [cyl(.12, .14, .1, OFF, 10, 0, .02, 0)])] } },
  };
  if (!far) {
   const f = paint(new THREE.PlaneGeometry(1.7, .95, 12, 2), 0xffffff), q = f.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) + .85; q.setXYZ(i, u, q.getY(i) - u * u * .06, Math.sin(u * 4.4) * .1 * u); } f.computeVertexNormals(); put(f, { rot: [0, -Math.PI / 2, 0] });
    joints.flag = { at: [0, 4.4, 19.22], extra: [k.decal(f, 256, 144, (c, w, h) => { c.fillStyle = '#b8141c'; c.fillRect(0, 0, w, h); const a = w / 2, b = h / 2, line = (col, wd, L) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); for (const [x, y, u, v] of L) { c.moveTo(x, y); c.lineTo(u, v); } c.stroke(); }, X = [[0, 0, a, b], [a, 0, 0, b]], T = [[a / 2, 0, a / 2, b], [0, b / 2, a, b / 2]]; c.save(); c.beginPath(); c.rect(0, 0, a, b); c.clip(); c.fillStyle = '#1b2f66'; c.fillRect(0, 0, a, b); line('#eee', 14, X); line('#b8141c', 5, X); line('#eee', 24, T); line('#b8141c', 14, T); c.restore(); }, { double: 1, rough: .9, key: 'red-ensign' })] };
  }
  return {
    parts: P, extra, joints,
    animate(J, t, s) {
      const v = clamp(s.speed ?? 1, 0, 1); J.radar.rotation.y = t * 2.6;
      J.foam.position.y = -(1 - v) * .9 + Math.sin(t * 2.3) * .02 * v; J.foam.scale.set(1, .92 + .08 * Math.sin(t * 3.7), 1);
      if (J.flag) { J.flag.rotation.y = Math.sin(t * 2.1) * .12 + Math.sin(t * 5.3) * .05; J.flag.rotation.x = .1 * (1 - v) + Math.sin(t * 3.1) * .03; }
    },
  };
}
