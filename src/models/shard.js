// The Shard. Eight glass planes stand on the real footprint and lean towards one point in the sky, 345 m up; each stops short of it.
// Between neighbours runs an open slot. Above the last floor (247 m) the glass carries on alone round a bare steel spire.
const CX = .5, CZ = 2, APEX = 345, DECK = 247, FL = 3.65, HEM = FL * 2;
// [name, base corner a, base corner b (clockwise from above), top at a, top at b, foot]
const SHARDS = [
  ['w', [-34.6, 12.8], [-24.9, -9], 260, 254, HEM],
  ['nw', [-26.2, -12.2], [-3.2, -32.4], 298, 305, HEM],
  ['n', [-1.7, -32.5], [16.4, -23.1], 256, 251, HEM],
  ['ne', [17, -18.7], [32.1, -5.1], 294, 301, 0],
  ['e', [32.3, 1.6], [22.1, 26.9], 292, 285, 0],
  ['s', [19.7, 29.4], [4.4, 39.2], 250, 256, HEM],
  ['sw', [2.4, 39.4], [-16.1, 27.1], 309.6, 302, HEM],
  ['sw2', [-17.4, 25.7], [-34.7, 14.6], 239, 233, HEM],
];
const TALL = [1, 3, 4, 6];
// how far each face has slid past its neighbour by the time it reaches its tip, at a and at b
const WING = { nw: [1.1, 1], ne: [.9, 1.1], e: [1, .9], sw: [1.3, .1], w: [.5, 0], n: [0, .3], s: [.3, 0], sw2: [0, .4] };
// the backpack: two lower blocks on the south-east side
const PACKS = [
  { ring: [[20.3, 29], [35.8, 42.3], [26.8, 61.5], [3.2, 40]], faces: [[0, 68, 70], [1, 71.5, 69], [2, 70, 66.5]], roof: 64.6, c: [20, 42] },
  { ring: [[29.5, 8.4], [38.7, 15.7], [26.6, 31.3], [21.7, 27.7]], faces: [[0, 73, 75], [1, 76, 72.5], [2, 73, 73]], roof: 69.4, c: [27, 21] },
];

export const meta = {
  id: 'shard', name: 'The Shard',
  about: 'Its eight glass faces never touch: they lean towards the same point in the sky and stop short, leaving the top open to the wind.',
  kind: 'landmark',
  at: [51.5045, -0.0865],
  replaces: [29621, 29622, 29627, 29628, 29629, 29630, 29631, 29632, 29633, 29634, 29635],
};

export function build(k, detail) {
  const { THREE, hash, lerp } = k, far = detail > 0, V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), col = new THREE.Color();
  const lean = ([x, z], y, f = 1) => { const s = (1 - y / APEX) * f; return V(CX + (x - CX) * s, y, CZ + (z - CZ) * s); };
  const sheet = () => ({ p: [], n: [], c: [], m: [] });
  // four corners seen from outside, anticlockwise from bottom left; `dir` puts the winding right
  const poly = (S, pts, hex, dir, mode = 0, seed = 0, both = false) => {
    let n = pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])); if (n.lengthSq() < 1e-9) n = pts[2].clone().sub(pts[0]).cross(pts[3].clone().sub(pts[0])); n.normalize();
    if (n.dot(dir) < 0) { pts = [...pts].reverse(); n.negate(); } col.set(hex);
    for (let i = 1; i < pts.length - 1; i++) for (const q of [pts[0], pts[i], pts[i + 1]]) { S.p.push(q.x, q.y, q.z); S.n.push(n.x, n.y, n.z); S.c.push(col.r, col.g, col.b); S.m.push(mode, seed); }
    if (both) poly(S, pts, hex, dir.clone().negate(), mode, seed);
  };
  const done = S => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(S.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(S.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(S.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(S.m, 2)); return g; };
  const glass = sheet(), open = sheet(), trim = sheet(), steel = sheet();
  // flat bar from A to B lying on a plane with normal n: w wide, standing d proud
  const bar = (S, A, B, n, w, d, hex, back = .05) => {
    const t = B.clone().sub(A).normalize().cross(n).normalize().multiplyScalar(w / 2), o = n.clone().multiplyScalar(d), b = n.clone().multiplyScalar(-back), P = (q, s, e) => q.clone().addScaledVector(t, s).add(e);
    poly(S, [P(A, -1, o), P(A, 1, o), P(B, 1, o), P(B, -1, o)], hex, n); if (far) return;
    poly(S, [P(A, 1, o), P(A, 1, b), P(B, 1, b), P(B, 1, o)], hex, t); poly(S, [P(A, -1, o), P(A, -1, b), P(B, -1, b), P(B, -1, o)], hex, t.clone().negate());
  };
  const GLASS = 0xa9bac4, parts = { metal: [], paint: [], plain: [], matte: [], glow: [], signal: [] }, extra = [];

  // ---------- the eight shards
  const F = SHARDS.map(([id, a, b, ha, hb, y0], i) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, pt = (e, y) => { const w = (e ? WING[id][1] / hb : -WING[id][0] / ha) * y, q = lean(e ? b : a, y); q.x += tx * w; q.z += tz * w; return q; };
    const A = pt(0, y0), B = pt(1, y0), T = pt(0, ha), U = pt(1, hb), n = B.clone().sub(A).cross(T.clone().sub(A)).normalize(); if (n.dot(V(A.x + B.x - 2 * CX, 0, A.z + B.z - 2 * CZ)) < 0) n.negate();
    return { id, pt, a, b, ha, hb, y0, A, B, T, U, n, nh: V(n.x, 0, n.z).normalize(), t: B.clone().sub(A).normalize(), i };
  });
  for (const f of F) {
    const m0 = f.pt(0, Math.min(DECK, f.ha)), m1 = f.pt(1, Math.min(DECK, f.hb)); poly(glass, [f.A, f.B, m1, m0], [0xa9bac4, 0xa2b5c0, 0xb1c0c8, 0xa6b7c2, 0xafbfc9, 0xa4b6bf, 0xadbec8, 0xa3b4be][f.i], f.n, 0, f.i);
    if (f.ha > DECK) poly(open, [m0, m1, f.U, f.T], 0xb7cad6, f.n, 0, f.i);
    // bright edges, and the thickness of the double skin behind them
    const E = 0xdfe6ea; for (const [p, h, s] of [[0, f.ha, -1], [1, f.hb, 1]]) {
      const lo = f.pt(p, f.y0), hi = f.pt(p, h), e = f.t.clone().multiplyScalar(-s * .14); bar(trim, lo.clone().add(e), hi.clone().add(e), f.n, .28, .1, E);
      const mid = f.pt(p, Math.min(h, DECK)), dp = q => q.clone().addScaledVector(f.nh, -1.9 * (1 - q.y / APEX) - .5); poly(trim, [lo, mid, dp(mid), dp(lo)], 0x8d9aa2, f.t.clone().multiplyScalar(s));
    }
    bar(trim, f.T, f.U, f.n, .22, .1, E); if (f.y0) bar(trim, f.A, f.B, f.n, .5, .16, 0xc9d0d3);
  }
  // slots between shards: a set-back wall of louvres and winter gardens; and whatever shows above the shorter shards
  const inset = (f, p, y) => lean(p, y).addScaledVector(f.nh, -1.9 * (1 - y / APEX) - .5);
  F.forEach((f, i) => {
    const g = F[(i + 1) % 8], d = f.nh.clone().add(g.nh), y0 = f.y0 && g.y0 ? HEM : 0; poly(glass, [inset(f, f.b, y0), inset(g, g.a, y0), inset(g, g.a, DECK), inset(f, f.b, DECK)], 0x5b666e, d, 2, i + 10);
    const lo = Math.min(f.ha, f.hb) - 1; if (lo < DECK) poly(glass, [inset(f, f.a, lo), inset(f, f.b, lo), inset(f, f.b, DECK), inset(f, f.a, DECK)], GLASS, f.n, 0, i + 20);
    if (!far) for (let y = Math.max(y0, FL) + FL; y < 60; y += FL) bar(trim, inset(f, f.b, y), inset(g, g.a, y), d.clone().normalize(), .3, .35, 0xb4bcc0);
  });

  // ---------- close to the street the frames are real: a mullion every metre and a half, a sill at every floor
  const mull = (A, B, C, D, n, y1) => { // face corners: foot a, foot b, top b, top a
    const L = B.clone().sub(A), len = L.length(), t = L.clone().normalize(), up = UP.clone().addScaledVector(n, -n.y).normalize(), g0 = up.y, ea = D.clone().sub(A), eb = C.clone().sub(B), sa = y => ea.dot(t) / ea.y * (y - A.y), sb = y => len + eb.dot(t) / eb.y * (y - A.y), at = (s, y) => A.clone().addScaledVector(t, s).addScaledVector(up, (y - A.y) / g0);
    const T = V(-n.z, 0, n.x).normalize(), sg = Math.sign(T.dot(t)), s0 = A.dot(T) * sg; // same grid as the shader
    for (let j = Math.ceil(s0 / 1.5); j * 1.5 < s0 + len; j++) { const s = j * 1.5 - s0; if (s < .4 || s > len - .4) continue; let top = y1; const ka = ea.dot(t) / ea.y, kb = eb.dot(t) / eb.y; if (ka > 0) top = Math.min(top, A.y + s / ka); if (kb < 0) top = Math.min(top, A.y + (s - len) / kb); if (top > A.y + 1) bar(trim, at(s, A.y), at(s, top), n, .07, .1, 0xaab4b9); }
    for (let y = Math.ceil(A.y / FL + .01) * FL; y < y1; y += FL) bar(trim, at(sa(y) + .2, y), at(sb(y) - .2, y), n, .2, .14, 0xc2cacd);
  };
  if (!far) for (const f of F) if (f.id !== 'e' && f.id !== 's') mull(f.A, f.B, f.pt(1, 200), f.pt(0, 200), f.n, HEM + FL * 9);

  // ---------- the backpack
  const roofs = [];
  for (const [pi, p] of PACKS.entries()) {
    const top = (q, y, g = 0) => { const s = 1 - y / 70 * .075 - g; return V(p.c[0] + (q[0] - p.c[0]) * s, y, p.c[1] + (q[1] - p.c[1]) * s); }, R = p.ring, edge = i => [R[i], R[(i + 1) % 4]];
    for (const [i, ha, hb] of p.faces) {
      const [a, b] = edge(i), sh = (u, v, w) => [lerp(u[0], v[0], w), lerp(u[1], v[1], w)], W = Math.hypot(b[0] - a[0], b[1] - a[1]), c = sh(a, b, .55 / W), d = sh(a, b, 1 - .55 / W), foot = pi === 0 && i === 2 ? HEM : 0;
      const A = top(c, foot), B = top(d, foot), C = top(d, hb), D = top(c, ha), n = B.clone().sub(A).cross(D.clone().sub(A)).normalize(); if (n.dot(V((a[0] + b[0]) / 2 - p.c[0], 0, (a[1] + b[1]) / 2 - p.c[1])) < 0) n.negate();
      poly(glass, [A, B, C, D], 0xa3b3bc, n, 0, 30 + pi * 4 + i); const nh = V(n.x, 0, n.z).normalize(), t = B.clone().sub(A).normalize(), bk = nh.clone().multiplyScalar(-.35), bb = q => q.clone().add(bk);
      if (!far) { poly(trim, [bb(top(c, p.roof)), bb(top(d, p.roof)), bb(C), bb(D)], 0x87939a, nh.clone().negate()); mull(A, B, C, D, n, HEM + FL * 9); }
      for (const [lo, hi, s] of [[A, D, -1], [B, C, 1]]) { poly(trim, [lo, hi, bb(hi), bb(lo)], 0x9aa5ab, t.clone().multiplyScalar(s)); const e = t.clone().multiplyScalar(-s * .12); bar(trim, lo.clone().add(e), hi.clone().add(e), n, .24, .1, 0xdfe6ea); }
      bar(trim, D, C, n, .22, .1, 0xdfe6ea); if (foot) bar(trim, A, B, n, .5, .16, 0xc9d0d3);
    }
    for (let i = 0; i < 4; i++) { const [a, b] = edge(i), d = V((a[0] + b[0]) / 2 - p.c[0], 0, (a[1] + b[1]) / 2 - p.c[1]), y0 = pi === 0 && i === 2 ? HEM : 0; poly(glass, [top(a, y0, .035), top(b, y0, .035), top(b, p.roof, .035), top(a, p.roof, .035)], 0x5b666e, d, 2, 40 + i); }
    poly(steel, R.map(q => top(q, p.roof, .034)), 0x83878a, UP);
    // plant on the roof: louvred boxes and cooling fans
    const [x, z] = p.c, a = pi ? .55 : -.74, w = pi ? 7 : 13; parts.metal.push(k.box(w, 3, w * .55, 0x8c9598, x, p.roof + 1.5, z, 0, a, 0));
    if (!far) { for (let j = 0; j < 6; j++) parts.metal.push(k.box(w + .16, .12, w * .55 + .16, 0xb0b8ba, x, p.roof + .35 + j * .5, z, 0, a, 0)); for (let j = 0; j < 3; j++) { const q = (j - 1) * w * .3; parts.matte.push(k.cyl(w * .11, w * .12, .5, 0x4a5054, 14, x + Math.cos(a) * q, p.roof + 3.2, z - Math.sin(a) * q)); } }
  }

  // ---------- the open spire: bare floors, raking columns, a lift core, all in pale grey steel
  poly(steel, F.flatMap(f => [inset(f, f.a, DECK), inset(f, f.b, DECK)]), 0x9fa5a6, UP);
  const TR = TALL.flatMap(i => [F[i].a, F[i].b]), cols = TR.map(([x, z]) => [CX + (x - CX) * .8, CZ + (z - CZ) * .8]), G = [0xb4bdc2, 0xa9b3b8, 0xbcc5c9];
  const levels = []; for (let y = DECK + FL; y < 298; y += FL) levels.push(y);
  const spr = far ? 5 : 8, xyz = v => [v.x, v.y, v.z];
  cols.forEach((c, i) => parts.paint.push(k.rod(xyz(lean(c, DECK)), xyz(lean(c, Math.min(SHARDS[TALL[i >> 1]][3 + i % 2] - 2, 303))), .2, G[i % 3], .13, spr)));
  levels.forEach((y, j) => {
    const ring = cols.map(c => { const q = lean(c, y, 1.05); return [q.x, q.z]; }); if (!(far && j % 2)) parts.paint.push(k.prism(ring, y - .34, y, G[j % 3]));
    if (far) return; const r2 = cols.map(c => xyz(lean(c, y, 1.03)));
    for (let i = 0; i < 8; i++) {
      const a = r2[i], b = r2[(i + 1) % 8], up = (q, h) => [q[0], q[1] + h, q[2]]; for (const h of [.55, 1.1]) parts.paint.push(k.rod(up(a, h), up(b, h), .035, 0xe4e7e6, .035, 4));
      const y1 = levels[j + 1]; if (y1 && i % 4 === (j % 2) * 2 + 1) parts.paint.push(k.rod(xyz(lean(cols[i], y)), xyz(lean(cols[(i + 1) % 8], y1)), .085, G[(i + j) % 3], .085, 5));
      // arms that hold the free-standing glass
      const f = F[TALL[i >> 1]], p = i % 2 ? f.b : f.a, h = i % 2 ? f.hb : f.ha; if (y < h - 2) parts.paint.push(k.rod(xyz(lean(cols[i], y)), xyz(lean([lerp(p[0], (f.a[0] + f.b[0]) / 2, .12), lerp(p[1], (f.a[1] + f.b[1]) / 2, .12)], y)), .07, 0xd9dddc, .07, 5));
    }
  });
  for (let j = 0; j < 12; j++) { const y = DECK + j * 4, s = 3.6 - j * .19; parts.metal.push(k.box(s, 3.9, s, j % 2 ? 0x9aa2a5 : 0xa7afb1, CX, y + 1.95, CZ, 0, .72, 0)); }
  parts.metal.push(k.cyl(.12, .3, 13, 0xb9c0c2, 8, CX, 300, CZ));
  // lamps: a soft white wash at each bare floor, red ones for aircraft at the tips
  levels.forEach((y, j) => { if (j % 2) return; for (let i = 1; i < 8; i += 2) { const a = lean(cols[i], y - .42, .97), b = lean(cols[(i + 1) % 8], y - .42, .97); parts.glow.push(k.rod(xyz(a), xyz(b), .06, 0xa9c4dd, .06, 4)); } });
  for (const [i, e, h] of [[6, 'a', 'ha'], [1, 'b', 'hb'], [3, 'b', 'hb']]) { const q = lean(F[i][e], F[i][h] - .6, .9); parts.signal.push(k.ball(.22, 0xd4180f, q.x, q.y, q.z)); }

  // ---------- street level: a tall lobby set back under the glass, raking white columns, canopies
  const LOB = F.filter(f => f.y0 && f.id !== 's');
  const PF = PACKS[0], pn = V(-21.5, 0, 23.6).normalize(), runs = LOB.map(f => ({ a: lean(f.a, 0), b: lean(f.b, 0), n: f.nh, id: f.id, hem: f.n })); runs.push({ a: V(26.4, 0, 61.1), b: V(3.6, 0, 40.4), n: pn, id: 'bay', hem: pn });
  const FOOT = [...F.flatMap(f => [f.a, f.b])];
  parts.plain.push(k.prism(FOOT.map(p => { const q = lean(p, 0); return [q.x, q.z]; }), -.05, .06, 0x8f8e89), k.prism(PF.ring, -.05, .055, 0x8f8e89));
  parts.plain.push(k.prism(FOOT.map((p, i) => { const q = inset(F[i >> 1], p, HEM); q.addScaledVector(F[i >> 1].nh, 2.3); return [q.x, q.z]; }), HEM - .3, HEM - .05, 0xd9dad6));
  parts.plain.push(k.prism(PF.ring.map(q => [PF.c[0] + (q[0] - PF.c[0]) * .991, PF.c[1] + (q[1] - PF.c[1]) * .991]), HEM - .3, HEM - .05, 0xd9dad6));
  const signs = { nw: '32 LONDON BRIDGE STREET', sw: 'ST THOMAS STREET' };
  const NEXT = { w: 'nw', nw: 'n', bay: 'sw', sw: 'sw2', sw2: 'w' }, ends = (r, len) => [r.id === 'bay' ? -.3 : r.id === 'sw' ? .3 : 1, r.id === 'n' ? len + .4 : r.id === 'bay' ? len - .3 : r.id === 'sw' ? len - .3 : len - 1];
  runs.forEach((r, ri) => {
    const L = r.b.clone().sub(r.a), len = L.length(), t = L.clone().normalize(), at = (s, y, o) => r.a.clone().addScaledVector(t, s).addScaledVector(r.n, o).setY(y), in0 = -1.75, yaw = Math.atan2(r.n.x, r.n.z);
    const [s0, s1] = ends(r, len); poly(glass, [at(s0, 0, in0), at(s1, 0, in0), at(s1, HEM, in0), at(s0, HEM, in0)], 0x8a979d, r.n, r.id === 'bay' ? 0 : 1, 50 + ri);
    // a chamfered pane and a post turn the corner to the next face
    const nx = runs.find(q => q.id === NEXT[r.id]); if (nx) { const M = nx.b.clone().sub(nx.a), P = at(s1, 0, in0), Q = nx.a.clone().addScaledVector(M.clone().normalize(), ends(nx, M.length())[0]).addScaledVector(nx.n, in0).setY(0), d = r.n.clone().add(nx.n).normalize(); poly(glass, [P, Q, Q.clone().setY(HEM), P.clone().setY(HEM)], 0x8a979d, d, 1, 60 + ri); if (!far) for (const q of [P, Q]) parts.metal.push(k.cyl(.09, .09, HEM - .2, 0x7d878b, 8, q.x, HEM / 2 - .05, q.z)); }
    if (far) { for (let s = 3; s < len; s += 6) parts.paint.push(k.rod(xyz(at(s, 0, -.6)), xyz(at(s + 1.2, HEM, -.9)), .3, 0xe6e8e5, .3, 5)); return; }
    for (let s = s0 + .5; s < s1 - .3; s += 1.5) bar(trim, at(s, .1, in0), at(s, HEM - .3, in0), r.n, .08, .16, 0x747e83);
    for (const y of [.18, 2.7, 5]) bar(trim, at(s0, y, in0), at(s1, y, in0), r.n, y < 1 ? .3 : .12, .14, 0x7d878b);
    // columns lean along the wall in pairs, as the frame above does
    const m = Math.max(2, Math.round(len / 5.6)); for (let j = 0; j < m; j++) { const s = (j + .5) / m * len, e = j % 2 ? -1 : 1; if (signs[r.id] && Math.abs(s - len / 2) < 4.7) continue; parts.paint.push(k.rod(xyz(at(s - e * .75, .05, -.62)), xyz(at(s + e * .75, HEM - .25, -.95)), .36, 0xe9eae6, .3, 14), k.cyl(.52, .56, .22, 0x6f7577, 16, ...xyz(at(s - e * .75, .16, -.62)))); }
    for (let s = 1.9; s < len - 1; s += 2.8) { const q = at(s, HEM - .33, -1.2); parts.glow.push(k.cyl(.13, .13, .05, 0xffe9c6, 10, q.x, q.y, q.z)); }
    const seat = g => k.put(g, { at: xyz(at(len / 2, 0, 0)), rot: [0, yaw, 0] });
    if (r.id === 'nw' || r.id === 'sw') { // the two main doors: steel and glass canopy, revolving doors, address
      const W = r.id === 'nw' ? 13 : 11, D = 3.3, y = 4.7, c = [];
      c.push(k.box(W, .16, .22, 0xe3e6e4, 0, y + .22, D), k.box(W, .3, .2, 0xe3e6e4, 0, y + .5, -.2)); for (let j = 0; j <= 8; j++) { const x = (j / 8 - .5) * (W - .14); c.push(k.rod([x, y + .5, -.4], [x, y + .2, D], .07, 0xe3e6e4, .045, 6)); }
      for (const x of [-W * .32, W * .32]) c.push(k.rod([x, HEM + 1.6, -.25], [x, y + .3, D - .4], .045, 0xcfd4d4, .045, 6));
      const pane = [k.box(W + .3, .035, D + .5, 0xb9d3d8, 0, y + .5, D / 2 - .1, .085, 0, 0)]; (parts.clear ||= []).push(...seat(pane)); parts.paint.push(...seat(c).flat());
      const dr = []; for (const x of [-2.6, 2.6]) { dr.push(k.cyl(1.45, 1.45, .4, 0xc9cfcf, 26, x, 2.75, -1.35), k.cyl(1.5, 1.5, .05, 0x54595a, 26, x, .09, -1.35)); for (let q = 0; q < 8; q++) { const e = q / 8 * Math.PI * 2 + .4; dr.push(k.box(.06, 2.5, .06, 0xb0b7b8, x + Math.cos(e) * 1.4, 1.3, -1.35 + Math.sin(e) * 1.4)); } for (const e of [.6, .6 + Math.PI / 2]) dr.push(k.box(2.6, .07, .05, 0xb0b7b8, x, 1.05, -1.35, 0, e, 0), k.box(2.6, .1, .05, 0xb0b7b8, x, .2, -1.35, 0, e, 0)); parts.clear.push(...seat([k.paint(new THREE.CylinderGeometry(1.36, 1.36, 2.45, 24, 1, true), 0xa9bcc0, x, 1.32, -1.35)])); }
      for (const x of [-.75, .75]) dr.push(k.box(.09, 2.55, .12, 0xc4cbcc, x, 1.35, -1.55)); dr.push(k.rod([.08, .8, -1.5], [.08, 1.6, -1.5], .02, 0xe1e5e5, .02, 6), k.rod([-.08, .8, -1.5], [-.08, 1.6, -1.5], .02, 0xe1e5e5, .02, 6)); parts.metal.push(...seat(dr));
      const sg = k.card(W * .72, .5, 0, y - .03, D + .13), tx = signs[r.id]; parts.metal.push(...seat([k.box(W * .72 + .1, .56, .08, 0x394247, 0, y - .03, D + .07)])); extra.push(k.decal(seat([sg])[0], 1024, 56, (g, w, h) => { g.fillStyle = '#394247'; g.fillRect(0, 0, w, h); g.fillStyle = '#f0f2ef'; g.font = `600 36px ${k.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '9px'; g.fillText(tx, w / 2, h / 2 + 2); }, { glow: 1, key: 'shard-' + r.id }));
      parts.glow.push(...seat([k.box(W - 1, .05, .06, 0xffe2b4, 0, y + .1, D - .2)]));
    }
    if (r.id === 'bay') { const b = []; for (const x of [-9.2, -4.4]) { b.push(k.box(4.2, .3, .3, 0x5a6468, x, 4.65, -1.5)); for (let j = 0; j < 22; j++) b.push(k.box(4, .17, .1, j % 2 ? 0x8d979a : 0x99a2a4, x, .15 + j * .2, -1.52)); } parts.metal.push(...seat(b)); }
  });

  // ---------- the glass. uv.x = kind of wall (0 office glass, 1 lobby, 2 slot of louvres), uv.y = a number for each face
  const shader = (mat, name, clear) => {
    mat.name = name; mat.onBeforeCompile = s => {
      s.uniforms.uNight = k.U.uNight;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG; varying vec3 vP, vD, vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = uv; vP = position; vF = normal; vD = position - (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec2 vG; varying vec3 vP, vD, vF; uniform float uNight; float gh(vec2 p) { p = fract(p * vec2(.1031, .1130) + 7.13); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 17.); }
        float ln(float x, float p, float w) { float f = fwidth(x), d = abs(fract(x / p + .5) - .5) * p, a = 1. - smoothstep(max(0., w - f) * .5, (w + f) * .5 + .002, d); return mix(a, w / p, clamp(f / p * 2.2 - .5, 0., 1.)); }
        const float FL = ${FL}, HEMY = ${HEM - .4};`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 nn = normalize(vF), nh = normalize(vec3(nn.x, 0., nn.z)), tt = vec3(-nh.z, 0., nh.x); float S = dot(vP, tt), Y = vP.y;
        float fw = max(fwidth(S) / 1.5, fwidth(Y) / FL), near = clamp(1.25 - fw * 2.2, 0., 1.); vec2 cell = vec2(floor(S / 1.5) + vG.y * 57., floor(Y / FL)); float h = gh(cell), h2 = gh(cell.yx + 19.);
        float mu = ln(S, 1.5, .075), sp = ln(Y, FL, .42), md = ln(Y - FL * .27, FL, .05);
        ${clear ? `float frame = max(mu, max(ln(Y, FL, .16), md)); diffuseColor.rgb = mix(diffuseColor.rgb * (.88 + .24 * h * near), vec3(.66, .73, .78), frame); diffuseColor.a = mix(.66 + .16 * h * near, .97, frame);` : `
        float room = 0., lit = 0.; float slot = step(1.5, vG.x), lob = step(.5, vG.x) - slot;
        { // look through the pane into a room: follow the eye's ray to ceiling, floor, side or back wall
          vec3 d = normalize(vD); float H = mix(FL, FL * 2., lob), y0 = floor(Y / H) * H, wd = mix(6., 18., lob), dp = mix(6.5, 12., lob), rm = floor(S / wd), ds = dot(d, tt), dz = max(.02, -dot(d, nh));
          float up = step(0., d.y), ty = (y0 + up * (H - .35) - Y) / (abs(d.y) < .001 ? .001 : d.y), ts = ((rm + step(0., ds)) * wd - S) / (abs(ds) < .001 ? .001 : ds), tz = dp / dz, t = max(0., min(ty, min(ts, tz)));
          float qs = S + ds * t, qz = dz * t, r = gh(vec2(rm + vG.y * 31., floor(Y / H))), r2 = gh(vec2(floor(Y / H), vG.y + 3.));
          float strips = smoothstep(.36, .4, abs(fract(qz / 2.2) - .5)) * step(.18, fract(qs / 1.5));
          float c = t == tz ? .30 + .25 * gh(vec2(floor(qs / 1.1), rm)) : t == ts ? .42 : up > .5 ? .40 + 1.4 * strips * near : .14 + .1 * gh(floor(vec2(qs, qz)));
          room = mix(.46, c * mix(1., exp(-t * .05), .7), near);
          float storey = floor(Y / FL), offices = step(storey, 27.), pub = step(30., storey) * step(storey, 33.), top = step(63., storey);
          float on = step(mix(.66, .46, offices), r * .65 + r2 * .35); lit = max(max(on * (.3 + .7 * r2 * r2 + .25 * r), lob * .8), max(pub * .6, top * .55)) + .025;
        }
        float blind = step(.62, h2) * step(1. - fract(Y / FL), .12 + h * .7) * near + (1. - near) * .2; blind *= (1. - lob) * (1. - slot);
        float louv = mix(1., .72 + .5 * smoothstep(.3, .5, abs(fract(Y / .3) - .5)), clamp(1.3 - fwidth(Y) / .3 * 2., 0., 1.));
        float frame = max(mu, sp) * (1. - lob); vec3 g0 = diffuseColor.rgb;
        diffuseColor.rgb = g0 * (1. + (h - .5) * .2 * near); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .66, .68), blind * .55);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.40, .46, .50), frame * mix(.52, .8, near)); diffuseColor.rgb = mix(diffuseColor.rgb, g0 * louv * mix(1., 1.5, sp), slot);`}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(normal + (vec3(h, h2, gh(cell + 5.)) - .5) * .022 * (.35 + .65 * near));`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .45, ${clear ? 'frame' : 'max(max(frame, blind * .3), slot)'});`)
        .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${clear ? 'metalnessFactor *= 1. - frame * .8;' : 'metalnessFactor = mix(mix(metalnessFactor, .3, max(blind, lob * .5)), .35, max(slot, frame * .6));'}`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${clear ? 'totalEmissiveRadiance += vec3(.50, .64, .82) * uNight * (.025 + .13 * exp(-(Y - 247.) * .035) + .05 * h + .07 * frame) ;' : `float win = (1. - frame * .85) * (1. - slot * .75) * (1. - blind * .4);
        totalEmissiveRadiance += win * mix(room * mix(vec3(.10, .115, .12), vec3(.27, .235, .20), lob), mix(room * room * 1.7 + .08, .5, blind) * lit * mix(vec3(1., .80, .54), vec3(1., .88, .68), step(HEMY, Y) * step(Y, 100.)) * .62, uNight);`}`);
    }; mat.customProgramCacheKey = () => name; return mat;
  };
  extra.push({ geo: done(glass), mat: shader(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .07, metalness: .72 }), 'shard-glass', false) });
  const om = shader(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .1, metalness: .5, transparent: true, side: THREE.DoubleSide, depthWrite: false }), 'shard-open', true); om.userData.noShadow = true; extra.push({ geo: done(open), mat: om });
  parts.paint.push(done(trim)); parts.plain.push(done(steel));
  for (const n of Object.keys(parts)) if (!parts[n].length) delete parts[n];
  return { parts, extra };
}
