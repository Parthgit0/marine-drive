// AEC Routemaster RM. The body is one parametric surface: face(s, h, off) -> point, where s runs to the right seen from outside,
// h climbs the side and over the roof, off is the depth below the skin. Panels, window frames, glass and lining are strips on it.
export const meta = {
  id: 'routemaster', name: 'Routemaster bus',
  about: 'Designed for London and in daily service from 1956 to 2005, with an open platform at the back so you could hop on and off.',
  kind: 'vehicle', demo: {},
};
const RED = 0xae1217, RED2 = 0x9c0f15, CREAM = 0xd9cda6, RUB = 0x17181a, ALU = 0xc3c7c9, BURG = 0x4a1a1c, GREEN = 0x4a5a44, SUNG = 0x85754a, DARK = 0x101113;
const W = 1.22, ZF = -4.2, ZB = 4.18, RF = .3, RB = .25, BH = -2.72, PL = 2.56, SK = .38, MID = 2.2, TOP = 3.7, AX = [-3.32, 1.81];

function prof(h) { // height along the skin -> [y, inset at sides, at front, at back]
  const u = Math.max(0, Math.min(h, TOP) - 2.86); let y = Math.min(h, TOP), d = u * .05, f = u * .115, b = u * .05;
  if (h > TOP) { const w = h - TOP, m = 1.309, R = .6, p = Math.min(w, m); let r = R * (1 - Math.cos(p)); y += R * Math.sin(p); if (w > m) { const c = Math.min(1, w - m), D = 1.178 - R * (1 - Math.cos(m)); y += D * .268 * (c - c * c / 2); r += c * D; } d += r; f += r * 1.25; b += r * 1.1; }
  return [y, d, f, b];
}
const face = n => (s, h, o = 0) => {
  const [y, d, f, b] = prof(h), a = W - d, rf = Math.max(0, Math.min(RF + d * .5, a * .9) - o), rb = Math.max(0, Math.min(RB + d * .5, a * .9) - o), zf = ZF + f + o, zb = ZB - b - o, A = Math.max(0, a - o), z0 = zf + rf, z1 = zb - rb, q = s * Math.PI / 2, C = Math.cos(q), S = Math.sin(q);
  const zAt = z => z0 + (z - ZF - RF) / (ZB - RB - ZF - RF) * (z1 - z0);
  switch (n) {
    case 'R': return [A, y, zAt(-s)]; case 'L': return [-A, y, zAt(s)];
    case 'F': return [-s / (W - RF) * (A - rf), y, zf]; case 'B': return [s / (W - RB) * (A - rb), y, zb];
    case 'RF': return [A - rf + rf * C, y, z0 - rf * S]; case 'FL': return [-(A - rf) - rf * S, y, z0 - rf * C];
    case 'LB': return [-(A - rb) - rb * C, y, z1 + rb * S]; case 'BR': return [A - rb + rb * S, y, z1 + rb * C];
  }
};
const M = Object.fromEntries(['R', 'RF', 'F', 'FL', 'L', 'LB', 'B', 'BR'].map(n => [n, face(n)]));
M.cabIn = (s, h, o = 0) => [.04 + o, h, s];          // cab wall above the bonnet, seen from the near side
M.bulk = (s, h, o = 0) => [-s, h, BH + o];           // front bulkhead of the lower saloon
const SGN = { R: -1, F: -1, L: 1, B: 1, cabIn: 1, bulk: -1 };

export function build(k, detail) {
  const { THREE, box, cyl, rod, lathe, rbox, paint, prism, plate, skin, merge, put } = k;
  const P = { paint: [], matte: [], metal: [], clear: [], glow: [], cloth: [] }, extra = [];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); };
  const nrm = (m, s, h, o) => { const e = .004; if (h > 5.98) return [0, 1, 0]; return unit(cross(sub(m(s + e, h, o), m(s - e, h, o)), sub(m(s, h + e, o), m(s, h - e, o)))); };
  const soup = (pos, nor, hex) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); else g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return paint(g, hex); };
  // band between two point lists on a face; oa, ob are their depths
  function strip(m, a, b, hex, { oa = 0, ob = oa, flip = false, closed = true } = {}) {
    const pos = [], nor = [], n = a.length, same = oa === ob, v = (p, o) => { const q = m(p[0], p[1], o); return { q, n: same ? nrm(m, p[0], p[1], o) : null }; }, A = a.map(p => v(p, oa)), B = b.map(p => v(p, ob));
    for (let i = 0; i < (closed ? n : n - 1); i++) { const j = (i + 1) % n, Q = [A[i], B[i], B[j], A[i], B[j], A[j]]; if (flip) Q.reverse(); for (const e of Q) { pos.push(...e.q); if (same) nor.push(...(flip ? e.n.map(c => -c) : e.n)); } }
    return soup(pos, same ? nor : null, hex);
  }
  const fan = (m, c, pts, hex, o, closed = true) => { const pos = [], nor = [], n = pts.length; for (let i = 0; i < (closed ? n : n - 1); i++) for (const p of [c, pts[i], pts[(i + 1) % n]]) { pos.push(...m(p[0], p[1], o)); nor.push(...nrm(m, p[0], p[1], o)); } return soup(pos, nor, hex); };
  function grid(m, ss, hs, hex, { o = 0, flip = false } = {}) { return hs.slice(1).map((h, i) => strip(m, ss.map(s => [s, h]), ss.map(s => [s, hs[i]]), hex, { oa: o, flip, closed: false })); }
  const span = (f, a, b) => SGN[f] < 0 ? [-b, -a] : [a, b], seg = (n, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
  // plain panel from q0 to q1 (metres along x or z)
  const pan = (f, q0, q1, hs, hex, o) => grid(M[f], span(f, q0, q1), hs, hex, o);
  const rr = (s0, s1, h0, h1, r, n = 4) => { const p = []; for (const [cx, cy, a0] of [[s1 - r, h1 - r, 0], [s0 + r, h1 - r, 1], [s0 + r, h0 + r, 2], [s1 - r, h0 + r, 3]]) for (let i = 0; i <= n; i++) { const a = (a0 + i / n) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; };
  const outer = (hole, s0, s1, h0, h1, n = 4) => hole.map((p, i) => { const c = Math.floor(i / (n + 1)), j = i % (n + 1), H = n / 2, S = [s1, s0, s0, s1][c], Y = [h1, h1, h0, h0][c], first = j <= H, t = first ? j / H : (j - H) / H, a = hole[c * (n + 1)], b = hole[c * (n + 1) + n], vert = c % 2 === 0; return first ? (vert ? [S, a[1] + (Y - a[1]) * t] : [a[0] + (S - a[0]) * t, Y]) : (vert ? [S + (b[0] - S) * t, Y] : [S, Y + (b[1] - Y) * t]); });
  // panel with a round-cornered window let into it
  function win(f, q0, q1, h0, h1, w, { r = .09, hex = RED, lining = GREEN, bar = 0, mull = [], slot = 'paint', tint = 0x1a2f1a } = {}) {
    const m = M[f], [s0, s1] = span(f, q0, q1), [a, b] = span(f, w[0], w[1]), hole = rr(a, b, w[2], w[3], r), out = outer(hole, s0, s1, h0, h1), fat = rr(a - .016, b + .016, w[2] - .016, w[3] + .016, r + .016);
    P[slot].push(strip(m, hole, out, hex)); P.matte.push(strip(m, hole, fat, RUB, { oa: -.006 }), strip(m, hole, hole, RUB, { oa: .05, ob: -.006 }));
    if (lining) { const h2 = rr(a, b, w[2], w[3], r, 2); P[lining === GREEN ? 'glow' : 'matte'].push(strip(m, h2, outer(h2, s0, s1, h0, h1, 2), lining, { oa: .05, flip: true })); }
    const mid = [(a + b) / 2, (w[2] + w[3]) / 2]; P.clear.push(fan(m, mid, rr(a, b, w[2], w[3], r, 2), tint, .03));
    const rail = (sa, sb, ha, hb) => { P.metal.push(grid(m, [sa, sb], [ha, hb], ALU, { o: .012 }), strip(m, [[sa, ha], [sb, ha]], [[sa, ha], [sb, ha]], 0x6c7072, { oa: .012, ob: .036, closed: false })); };
    if (bar) { const y = w[2] + (w[3] - w[2]) * bar; rail(a + .004, b - .004, y - .011, y + .011); } for (const q of mull) { const s = q * SGN[f]; rail(s - .014, s + .014, w[2] + .004, w[3] - .004); }
  }
  // panel with a wheel arch
  function arch(f, q0, q1, h0, h1, zc, R, hex, yc = .5) {
    const m = M[f], [s0, s1] = span(f, q0, q1), sc = zc * SGN[f], a0 = Math.asin((h0 - yc) / R), as = [...seg(15, a0, Math.PI - a0), Math.atan2(h1 - yc, s1 - sc), Math.atan2(h1 - yc, s0 - sc)].sort((a, b) => a - b), at = r => as.map(a => [sc + Math.cos(a) * r, Math.max(h0, yc + Math.sin(a) * r)]), hole = at(R);
    const out = as.map(a => { const c = Math.cos(a), s = Math.sin(a), t = Math.min(c > 1e-6 ? (s1 - sc) / c : c < -1e-6 ? (s0 - sc) / c : 9, s > 1e-6 ? (h1 - yc) / s : 9); return [sc + c * t, Math.max(h0, yc + s * t)]; });
    P.paint.push(strip(m, hole, out, hex, { closed: false }), strip(m, hole, at(R + .035), hex, { oa: -.014, closed: false }), strip(m, at(R + .035), at(R + .035), hex, { oa: -.014, ob: .002, closed: false }));
    P.matte.push(strip(m, hole, hole, 0x0c0c0d, { oa: .5, ob: -.014, closed: false }), fan(m, [sc, yc - .1], hole, 0x0c0c0d, .48, false));
  }
  const RING = (o, h, n = 5) => ['RF', 'FL', 'LB', 'BR'].flatMap(f => seg(n).map(s => { const p = M[f](s, h, o); return [p[0], p[2]]; }));
  const clip = (ring, z, keep) => { const o = []; ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], A = keep * (a[1] - z) >= 0, B = keep * (b[1] - z) >= 0; if (A) o.push(a); if (A !== B) { const t = (z - a[1]) / (b[1] - a[1]); o.push([a[0] + (b[0] - a[0]) * t, z]); } }); return o; };
  const roofH = n => n ? [TOP, 4.0, 4.35, 4.7, TOP + 1.309, 6.009] : [TOP, 3.9, 4.12, 4.35, 4.6, 4.82, TOP + 1.309, 5.35, 6.009], CORN = ['RF', 'FL', 'LB', 'BR'];
  const FLAT = { R: [-ZB + RB, -ZF - RF], F: [-W + RF, W - RF], L: [ZF + RF, ZB - RB], B: [-W + RB, W - RB] };

  // ---------- lettering
  const uvCard = (w, h, r, cw, ch, at, rot = [0, 0, 0]) => { const g = k.card(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (r[0] + u.getX(i) * r[2]) / cw, 1 - (r[1] + (1 - u.getY(i)) * r[3]) / ch); return put(g, { at, rot }); };
  const BLIND = (w, h, r, at, rot) => uvCard(w, h, r, 1024, 512, at, rot), SIGN = (w, h, r, at, rot) => uvCard(w, h, r, 2048, 640, at, rot), F = [0, Math.PI, 0], L = [0, -Math.PI / 2, 0], R = [0, Math.PI / 2, 0];
  const VIA = [0, 0, 640, 256], NUM = [640, 0, 384, 256], ULT = [0, 256, 1024, 128], SIDE = [0, 384, 1024, 128];
  const drawBlind = (c, w, h) => {
    c.fillStyle = '#0b0b0c'; c.fillRect(0, 0, w, h); c.fillStyle = '#f3ecd6'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const T = (t, x, y, size, max, wt = 700) => { c.font = `${wt} ${size}px ${k.FONT}`; c.fillText(t, x, y, max); };
    ['VICTORIA', 'WESTMINSTER', 'STRAND', "ST PAUL'S  BANK"].forEach((t, i) => T(t, 320, 38 + i * 60, 54, 590)); T('11', 832, 138, 262, 350); T('LIVERPOOL STREET', 512, 324, 112, 960); T('11', 96, 452, 118, 170); T('LIVERPOOL STREET', 600, 452, 92, 800);
    c.fillStyle = '#3a3a3c'; c.fillRect(636, 0, 6, 256); c.fillRect(0, 254, w, 4); c.fillRect(0, 382, w, 4);
  };
  const AD1 = [0, 0, 2048, 220], AD2 = [0, 220, 2048, 220], PLATE = [0, 450, 420, 90], NAME = [440, 450, 700, 110], FLEET = [1160, 450, 330, 70], NOTE = [1510, 450, 500, 180];
  const drawSign = (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textBaseline = 'middle'; c.textAlign = 'center'; const T = (t, x, y, size, col, max, wt = 700) => { c.fillStyle = col; c.font = `${wt} ${size}px ${k.FONT}`; c.fillText(t, x, y, max); };
    c.fillStyle = '#e9ddb4'; c.fillRect(0, 0, 2048, 220); c.fillStyle = '#1d3f6e'; c.fillRect(0, 0, 2048, 14); c.fillRect(0, 206, 2048, 14);
    T('SEE LONDON FROM THE TOP DECK', 1150, 114, 118, '#1d3f6e', 1640); c.fillStyle = '#d9a127'; c.beginPath(); c.arc(170, 200, 120, Math.PI, 0); c.fill(); for (let i = 0; i < 9; i++) { const a = Math.PI + (i + .5) / 9 * Math.PI; c.save(); c.translate(170 + Math.cos(a) * 150, 200 + Math.sin(a) * 150); c.rotate(a); c.fillRect(-14, -5, 34, 10); c.restore(); } c.fillStyle = '#1d3f6e'; c.fillRect(0, 200, 330, 20);
    c.fillStyle = '#1f4a3a'; c.fillRect(0, 220, 2048, 220); c.strokeStyle = '#e6d8a8'; c.lineWidth = 7; c.strokeRect(16, 236, 2016, 188); T('MIND THE PIGEONS', 860, 334, 136, '#f0e4bb', 1400); T('they were here first', 1780, 338, 50, '#e2b54a', 420, 500);
    c.fillStyle = '#0c0c0d'; c.fillRect(0, 450, 420, 90); c.strokeStyle = '#8d8f91'; c.lineWidth = 4; c.strokeRect(5, 455, 410, 80); T('LDN 11', 210, 497, 84, '#e8e8e4', 380);
    T('LONDON', 790, 496, 92, '#f0c65a', 620); c.fillRect(480, 542, 620, 9); T('RM 1111', 1325, 486, 64, '#e6d9ae', 310);
    c.fillStyle = '#ece4c8'; c.fillRect(1510, 450, 500, 180); T('HOLD TIGHT', 1760, 512, 78, '#8f1016', 460); T('please, as the bus moves off', 1760, 586, 36, '#222', 460, 500);
  };
  const by = 2.71, blinds = [BLIND(.8, .32, VIA, [.24, by, ZF - .026], F), BLIND(.48, .32, NUM, [-.4, by, ZF - .026], F), BLIND(1.28, .16, ULT, [0, 2.445, ZF - .026], F), BLIND(.48, .32, NUM, [-.62, by - .06, ZB + .022]), BLIND(1.0, .125, ULT, [.16, by - .06, ZB + .022]), BLIND(1.0, .125, SIDE, [-W - .02, 2.4, 3.28], L)];
  const signs = [SIGN(4.4, .4726, AD1, [-W - .012, 2.585, -.36], L), SIGN(4.4, .4726, AD2, [W + .012, 2.585, -.36], R), SIGN(.42, .09, PLATE, [-.36, .53, ZF - .055], F)];
  const nameAt = [SIGN(1.3, .204, NAME, [-W - .008, 1.16, -.95], L), SIGN(1.3, .204, NAME, [W + .008, 1.16, -.95], R), SIGN(.33, .07, FLEET, [-W - .008, 1.0, -2.45], L), SIGN(.33, .07, FLEET, [W + .008, 1.2, -2.45], R), SIGN(.42, .09, PLATE, [.42, 1.18, ZB + .012])];
  const decals = (b, s) => extra.push(k.decal(merge(b), 1024, 512, drawBlind, { glow: 1, key: 'rm-blind', rough: .35 }), k.decal(merge(s), 2048, 640, drawSign, { clear: 1, key: 'rm-sign', rough: .42 }));

  // window bays, shared by both versions: [face, tile q0, q1, h0, h1, glass]
  const bays = [0, 1, 2, 3].map(i => [BH + i * 1.32, BH + (i + 1) * 1.32]), up = [], low = [];
  for (const f of ['L', 'R']) { up.push([f, ZF + RF, BH, 2.86, TOP, [-3.86, BH - .07, 2.95, 3.6]]); for (const [a, b] of bays) { up.push([f, a, b, 2.86, TOP, [a + .07, b - .07, 2.95, 3.6]]); low.push([f, a, b, 1.33, MID, [a + .07, b - .07, 1.43, 2.1]]); } up.push([f, PL, ZB - RB, 2.86, TOP, [PL + .07, 3.72, 2.95, 3.6]]); }

  // bonnet and near-side wing, one pressed sheet
  const nose = far => {
    const sec = [[-1.22, 1.1], [-1.205, 1.17], [-1.15, 1.225], [-1.04, 1.25], [-.9, 1.255], [-.82, 1.27], [-.785, 1.32], [-.77, 1.41], [-.74, 1.475], [-.67, 1.515], [-.5, 1.54], [-.2, 1.55], [.05, 1.55]], rows = [], zs = far ? [BH, -3.9, -4.1, ZF] : [BH, -3.3, -3.9, -4.0, -4.08, -4.13, -4.17, -4.193, ZF], pts = far ? sec.filter((_, i) => [0, 3, 5, 9, 12].includes(i)) : sec;
    zs.forEach(z => { const e = z > ZF + RF ? W : W - RF + Math.sqrt(Math.max(0, RF * RF - (ZF + RF - z) ** 2)), q = Math.max(0, Math.min(1, (-4.02 - z) / .18)), dr = 1 - Math.sqrt(Math.max(0, 1 - q * q)); rows.push(pts.map(([x, y]) => [x < -.7 ? -.7 + (x + .7) * (e - .7) / (W - .7) : x, y - dr * (y - 1.1) * (y > 1.3 ? .3 : .55) - (BH - z) * .02 * (y > 1.3 ? 1 : 0), z])); });
    const last = rows.at(-1); for (const t of far ? [1] : [.25, 1]) rows.push(last.map(([x, y]) => [x, y + (.4 - y) * t, ZF])); return skin(rows, RED);
  };

  // ================= far version
  if (detail) {
    const all = (hs, hex, o = 0) => [...Object.entries(FLAT).flatMap(([f, s]) => grid(M[f], s, hs, hex, { o })), ...CORN.flatMap(f => grid(M[f], seg(2), hs, hex, { o }))];
    P.paint.push(all([MID, 2.86, TOP, 4.15, 4.6, TOP + 1.309, 6.009], RED), pan('L', BH, PL, [SK, MID], RED), pan('R', ZF + RF, ZB - RB, [SK, MID], RED), grid(M.RF, seg(2), [SK, MID], RED), pan('F', .04, W - RF, [SK, MID], RED), grid(M.BR, seg(2), [SK, MID], RED), pan('B', -.15, W - RB, [SK, MID], RED), nose(1), grid(M.FL, seg(2), [SK, 1.1], RED), pan('L', ZF + RF, BH, [SK, 1.1], RED), box(.06, .8, 1.44, RED2, .04, 1.8, -3.45));
    P.matte.push(all([2.235, 2.315], CREAM, -.012), box(1.2, .06, 1.6, 0x5a4a38, -.58, .39, 3.36), box(1.1, 1.8, .04, 0x2b1a16, -.6, 1.3, PL), box(.04, 1.8, 1.6, 0x3a2018, .2, 1.3, 3.34), box(2.36, .04, 8.2, 0x2a1a14, 0, MID, 0), box(2.1, .3, 7.6, DARK, 0, .55, 0));
    P.glow.push(...up.concat(low).map(([f, , , , , w]) => pan(f, w[0], w[1], [w[2], w[3]], 0x453e2e, { o: -.006 })), pan('F', .03, .86, [2.97, 3.58], 0x453e2e, { o: -.006 }), pan('F', -.86, -.03, [2.97, 3.58], 0x453e2e, { o: -.006 }), pan('B', -.7, .7, [2.95, 3.6], 0x453e2e, { o: -.006 })); P.matte.push(pan('F', .12, .88, [1.42, 2.08], 0x1a2023, { o: -.006 }), pan('B', .02, .85, [1.45, 2.05], 0x1a2023, { o: -.006 }), pan('R', -3.84, -2.9, [1.43, 2.08], 0x1a2023, { o: -.006 }), box(1.24, 1.1, .02, 0x1a2023, -.59, 1.65, BH - .02));
    P.metal.push(box(.62, .74, .04, 0x8e9294, -.36, 1.02, ZF - .02));
    for (const s of [-1, 1]) { for (const z of AX) P.matte.push(cyl(.5, .5, .28, 0x17181a, 12, s * 1.1, .5, z, 0, 0, Math.PI / 2)), P.paint.push(cyl(.29, .29, .02, RED2, 8, s * 1.245, .5, z, 0, 0, Math.PI / 2)); P.glow.push(cyl(.1, .1, .05, 0xf2ead2, 6, s * .96 + .03, .93, ZF - .02, Math.PI / 2), box(.1, .1, .03, 0x8a1010, .6 + s * .3, .8, ZB + .01)); }
    P.metal.push(box(.04, 1.78, .04, 0xd9d3bd, -1.1, 1.3, 3.62)); decals(blinds, signs);
    delete P.cloth; return { parts: P, extra };
  }

  // ================= the skin
  const lin = (f, q0, q1, hs, hex) => P[hex === BURG ? 'matte' : 'glow'].push(pan(f, q0, q1, hs, hex, { o: .05, flip: true }));
  up.forEach(b => win(...b.slice(0, 5), b[5], { bar: .62 })); low.forEach(b => win(...b.slice(0, 5), b[5], { bar: .62 }));
  for (const [a, b] of [[-W + RF, 0], [0, W - RF]]) win('F', a, b, 2.86, TOP, [a ? a + .03 : .035, b ? b - .03 : -.035, 2.96, 3.59], { r: .12, bar: .66 });
  win('B', -W + RB, W - RB, 2.86, TOP, [-.74, .74, 2.95, 3.6], { r: .12, mull: [0] });
  for (const [f, s] of Object.entries(FLAT)) { P.paint.push(grid(M[f], s, [MID, 2.86], RED), grid(M[f], s, roofH(), RED)); P.matte.push(grid(M[f], s, [2.42, 2.86], BURG, { o: .05, flip: true })); P.glow.push(grid(M[f], s, roofH(1), SUNG, { o: .05, flip: true })); }
  for (const f of CORN) { P.paint.push(grid(M[f], seg(5), [MID, 2.86, TOP], RED), grid(M[f], seg(5), roofH(), RED)); P.matte.push(grid(M[f], seg(3), [2.42, 2.86], BURG, { o: .05, flip: true })); P.glow.push(grid(M[f], seg(3), [2.86, TOP], GREEN, { o: .05, flip: true }), grid(M[f], seg(3), roofH(1), SUNG, { o: .05, flip: true })); }
  // raised mouldings: cream band between the decks, red beads elsewhere
  const bead = (list, h0, h1, out, hex, slot) => { for (const [m, ss] of list) { const a = ss.map(s => [s, h1]), b = ss.map(s => [s, h0]); P[slot].push(strip(m, a, b, hex, { oa: -out, closed: false })); if (hex === CREAM || slot === 'matte') P[slot].push(strip(m, a, a, hex, { oa: 0, ob: -out, closed: false }), strip(m, b, b, hex, { oa: -out, ob: 0, closed: false })); } };
  const ringOf = [...Object.entries(FLAT).map(([f, s]) => [M[f], s]), ...CORN.map(f => [M[f], seg(5)])];
  bead(ringOf, 2.235, 2.315, .014, CREAM, 'paint'); bead(ringOf, 3.665, 3.69, .004, 0x780a10, 'paint'); bead(ringOf, 2.205, 2.222, .004, 0x780a10, 'paint');
  bead([[M.L, [BH, PL]], [M.R, FLAT.R], [M.BR, seg(5)], [M.B, [-.15, W - RB]], [M.RF, seg(5)], [M.F, [-W + RF, -.04]]], 1.335, 1.36, .004, 0x780a10, 'paint');
  bead([[M.L, [BH, AX[1] - .62]], [M.R, [-AX[1] + .62, -AX[0] - .58]], [M.R, [-ZB + RB, -AX[1] - .62]], [M.BR, seg(5)], [M.B, [-.15, W - RB]]], .66, .68, .004, 0x780a10, 'paint');
  // lower saloon sides, wheel arches
  for (const f of ['L', 'R']) { arch(f, 1.1, PL, SK, 1.33, AX[1], .57, RED); P.paint.push(pan(f, BH, 1.1, [SK, 1.33], RED)); lin(f, BH, PL, [.7, 1.33], BURG); }
  arch('R', ZF + RF, BH, SK, 1.33, AX[0], .54, RED); arch('L', ZF + RF, BH, SK, 1.1, AX[0], .54, RED);
  // cab
  win('R', ZF + RF, BH, 1.33, MID, [-3.84, -2.86, 1.43, 2.1], { lining: 0x2a1715, mull: [-3.32], bar: 0 }); win('F', .04, W - RF, 1.33, MID, [.1, .9, 1.42, 2.09], { r: .12, lining: 0x2a1715, bar: .56 });
  P.paint.push(pan('F', .04, W - RF, [SK, 1.33], RED), grid(M.RF, seg(5), [SK, 1.33, MID], RED)); win('cabIn', ZF + .03, BH, 1.4, MID, [ZF + .22, BH - .16, 1.62, 2.1], { lining: 0x2a1715 }); win('bulk', -1.21, .04, 1.4, MID, [-1.12, -.06, 1.62, 2.1], { lining: GREEN });
  P.matte.push(pan('F', .04, W - RF, [.6, 1.33], 0x1c1413, { o: .05, flip: true }), grid(M.RF, seg(3), [.6, MID], 0x1c1413, { o: .05, flip: true }), box(1.09, .04, 1.32, 0x161616, .6, .8, -3.38), box(1.14, 1.5, .03, 0x241614, .62, 1.45, BH - .02), box(.94, .14, .3, 0x1a1a1a, .53, 1.3, -3.95));
  P.paint.push(box(.02, .7, .012, 0x7d0c13, W + .004, 1.0, -2.79), box(.05, .8, .05, RED, .045, 1.8, ZF + .03)); P.metal.push(box(.02, .03, .13, ALU, W + .02, 1.22, -2.86));
  // rear corner and staircase panel
  P.paint.push(pan('R', PL, ZB - RB, [SK, 1.33, MID], RED), grid(M.BR, seg(5), [SK, 1.33, MID], RED), pan('B', -.15, W - RB, [SK, 1.33], RED)); win('B', -.15, W - RB, 1.33, MID, [-.02, .86, 1.44, 2.08], { r: .11, lining: 0x7d7352 });
  lin('R', PL, ZB - RB, [.42, MID], 0x7d7352); lin('B', -.15, W - RB, [.42, 1.33], BURG); P.glow.push(grid(M.BR, seg(3), [.42, MID], 0x7d7352, { o: .05, flip: true })); P.paint.push(box(.07, 1.83, .075, RED, -.15, 1.295, ZB - .03), box(.075, 1.83, .07, RED, -W + .034, 1.295, PL));

  // ================= bonnet fittings and grille
  {
    P.paint.push(nose(0)); P.paint.push(grid(M.FL, seg(5), [SK, 1.1], RED));
    P.paint.push(box(.012, .012, 1.32, 0x6e0b11, -.2, 1.537, -3.42, .02)); for (const z of [-3.9, -3.0]) P.metal.push(box(.05, .1, .03, ALU, -.785, 1.36, z));
    // radiator grille
    const gx = -.36, gy = 1.03, out = [[-.3, -.38], [.3, -.38], [.3, .26], [.27, .33], [.2, .37], [0, .385], [-.2, .37], [-.27, .33], [-.3, .26]], ins = out.map(([x, y]) => [x * .85, y * .88]);
    P.metal.push(put(plate(out, .06, ALU, [ins], .012), { at: [gx, gy, ZF - .025], rot: F }), box(.045, .66, .04, ALU, gx, gy, ZF - .03)); P.matte.push(box(.53, .68, .01, 0x0d0e0f, gx, gy, ZF - .006)); for (let i = 0; i < 14; i++) { const x = (i - 6.5) * .036; P.metal.push(box(.011, .67 - Math.abs(x) * .16, .02, 0x9da2a5, gx + x, gy - Math.abs(x) * .06, ZF - .02)); }
    P.metal.push(cyl(.034, .044, .045, ALU, 10, gx, 1.435, ZF - .02), cyl(.02, .03, .018, ALU, 10, gx, 1.466, ZF - .02));
  }
  // lamps
  const lamp = (x, y, r, z = ZF) => { P.metal.push(lathe([[r * 1.15, -.02], [r * 1.18, .03], [r, .055]], 0xd3d6d8, r > .08 ? 18 : 12, x, y, z, -Math.PI / 2)); P.glow.push(lathe([[r, .045], [r * .6, .07], [0, .08]], 0xf6eed8, r > .08 ? 18 : 12, x, y, z, -Math.PI / 2)); };
  lamp(.84, .95, .098); lamp(-.86, .95, .098); lamp(.84, .67, .062); lamp(-.86, .67, .062);
  for (const s of [-1, 1]) { P.metal.push(cyl(.034, .034, .05, ALU, 10, s * .97, s > 0 ? 1.24 : 1.2, ZF + (s > 0 ? .0 : .02), Math.PI / 2)); P.glow.push(cyl(.028, .028, .02, 0xf6eed8, 10, s * .97, s > 0 ? 1.24 : 1.2, ZF - (s > 0 ? .03 : .01), Math.PI / 2)); P.paint.push(box(.03, .07, .15, 0xc05a10, s * (W + .012), 2.55, -3.72)); }
  for (const [x, y, c, r] of [[.93, .92, 0x9a0d0d, .05], [-.03, .92, 0x9a0d0d, .05], [.93, .78, 0xb8560f, .04], [-.03, .78, 0xb8560f, .04]]) { P.metal.push(cyl(r * 1.25, r * 1.25, .03, ALU, 12, x, y, ZB + .008, Math.PI / 2)); P[r > .045 ? 'glow' : 'paint'].push(cyl(r, r * 1.05, .03, c, 12, x, y, ZB + .022, Math.PI / 2)); }
  // blind boxes
  P.matte.push(put(plate(rr(-.69, .69, -.28, .28, .04, 3), .034, DARK), { at: [0, 2.62, ZF - .006] }), put(plate(rr(-.87, .87, -.185, .185, .04, 3), .034, DARK), { at: [0, by - .06, ZB + .003] }), box(.03, .16, 1.06, DARK, -W - .003, 2.4, 3.28)); P.paint.push(box(1.42, .02, .07, RED2, 0, 2.905, ZF - .02));

  // ================= between the decks, floors, platform
  const plan = RING(.004, 2.3), back = clip(plan, PL, 1), fr = clip(plan, BH, -1); P.paint.push(prism(fr, MID + .002, 2.3, 0x7d0c13)); P.glow.push(prism(back, MID + .002, 2.3, 0x8f8258), box(2.34, .1, PL - BH, SUNG, 0, MID + .05, (PL + BH) / 2)); P.matte.push(prism(RING(.06, 2.5, 3), 2.38, 2.42, 0x2c2320));
  P.matte.push(box(2.36, .06, PL - BH, 0x3c3026, 0, .68, (PL + BH) / 2), prism(back, .382, .42, 0x4a3b2c), box(1.5, .3, 6.4, DARK, 0, .5, -.85), box(2.2, .1, 2.0, DARK, 0, .56, -.7), box(2.2, .02, 1.5, DARK, .0, .36, 3.35)); for (let i = 0; i < 9; i++) P.matte.push(box(.022, .012, 1.42, 0x8a7a5c, -1.02 + i * .16, .424, 3.3));
  bead([[M.L, [PL, ZB - RB]], [M.LB, seg(5)], [M.B, [-W + RB, -.15]]], .335, .425, .01, 0xd8d2bd, 'matte');
  P.matte.push(box(.8, .28, .03, 0x3c3026, -.02, .56, PL + .01), box(.8, .03, .05, 0xd8d2bd, -.02, .705, PL + .02));
  for (const [x0, x1] of [[-1.17, -.42], [.38, 1.17]]) { const w = x1 - x0, x = (x0 + x1) / 2; P.matte.push(box(w, .92, .04, BURG, x, .88, PL)); P.glow.push(box(w, .1, .04, GREEN, x, 2.15, PL)); P.clear.push(box(w - .06, .74, .01, 0x1a2f1a, x, 1.72, PL)); P.glow.push(box(.05, .8, .045, GREEN, x < 0 ? x1 - .02 : x0 + .02, 1.74, PL)); }
  // stairs up the off side
  for (let i = 0; i < 8; i++) { const y = .42 + .222 * (i + 1), z = 3.86 - .168 * i; P.matte.push(box(.66, .2, .26, 0x4b2422, .82, y - .12, z), box(.66, .025, .27, 0xc9c2a8, .82, y - .01, z + .002)); }
  P.glow.push(put(plate([[-4.06, .42], [-4.06, 1.0], [-3.9, 1.12], [-3.7, 1.2], [-2.72, 2.2], [-2.58, 2.2], [-2.58, .42]], .03, 0x726742), { at: [.47, 0, 0], rot: R })); P.glow.push(put(plate([[-4.0, .43], [-4.0, .62], [-2.6, .62], [-2.6, .43]], .034, BURG), { at: [.469, 0, 0], rot: R })); P.metal.push(rod([.43, 1.3, 3.86], [.43, 2.15, 3.0], .016, ALU, .016, 6));
  // poles
  const pole = (x, z, y0, y1, r = .019) => { P.matte.push(cyl(r, r, y1 - y0, 0xe2dcc6, 8, x, (y0 + y1) / 2, z)); P.metal.push(cyl(r * 1.9, r * 1.9, .025, ALU, 8, x, y0 + .012, z), cyl(r * 1.9, r * 1.9, .025, ALU, 8, x, y1 - .012, z)); };
  pole(-1.1, 3.58, .42, MID, .021); pole(-.4, PL + .07, .72, MID); P.matte.push(rod([-W - .035, .95, PL + .02], [-W - .035, 1.95, PL + .02], .016, 0xe2dcc6, .016, 8), rod([-.2, 1.0, ZB + .0], [-.2, 1.95, ZB + .0], .016, 0xe2dcc6, .016, 8));

  // ================= seats, people, bulbs
  const seat = (x, y, z, w = .84) => { P.cloth.push(box(w, .11, .4, 0x6a2b28, x, y + .42, z), put(box(w, .46, .07, 0x74302b, 0, .23, 0), { at: [x, y + .46, z + .2], rot: [.14, 0, 0] })); P.matte.push(box(w, .035, .05, 0xb9b096, x, y + .93, z + .27)); };
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) seat(s * .72, .7, -2.2 + i * .72); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) seat(s * .72, 2.42, -3.45 + i * .72);
  for (const s of [-1, 1]) P.cloth.push(box(.42, .36, 1.05, 0x6a2b28, s * .94, .92, 1.95), box(.08, .42, 1.05, 0x74302b, s * 1.12, 1.3, 1.95));
  const sitter = (x, y, z, coat, hair, o = {}) => { const him = k.crew(k, { head: [x, y + .75, z - .02], low: y + .08, coat, hair, wide: .185, lite: true, skin: [0xb98468, 0x7a5238, 0xc99b80][P.cloth.length % 3], turn: ((x * 7 + z * 3) % 1) * .8, ...o }); for (const n in him) (P[n] ||= []).push(...him[n]); };
  sitter(.88, 2.86, -3.47, 0x2f4058, 0x2a1d14); sitter(-.9, 2.86, -3.47, 0x7a6a3a, 0x7a5a34); sitter(-.55, 2.86, -1.31, 0x3c4a3a, 0x1b1512); sitter(-.9, 2.86, .85, 0x6b2f3a, 0xb9b2a4); sitter(.9, 2.86, -.59, 0x50545c, 0x201712); sitter(.9, 1.14, -1.5, 0x4a3a52, 0x8a8078); sitter(-.9, 1.14, -.06, 0x33486a, 0x2a1d14);
  sitter(.6, 1.12, -3.14, 0x1b2230, 0x2a2420, { lite: false, turn: 0, hat: 'cap', hatHex: 0x14171d, wheel: [.6, 1.46, -3.6, .14] }); P.matte.push(box(.5, .5, .08, 0x1a1a1a, .6, 1.3, -2.9), paint(new THREE.TorusGeometry(.23, .016, 4, 16), 0x0e0e0f, .6, 1.42, -3.62, -.95), rod([.6, .9, -3.8], [.6, 1.41, -3.62], .02, 0x0e0e0f, .02, 6));
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) P.glow.push(cyl(.036, 0, .045, 0xffe2a6, 4, s * .62, MID - .02, -2.2 + i * 1.05)); for (let i = 0; i < 6; i++) P.glow.push(cyl(.036, 0, .045, 0xffe2a6, 4, s * .66, 4.13, -3.0 + i * 1.12)); } P.glow.push(cyl(.05, .04, .04, 0xffe2a6, 8, -.55, MID - .015, 3.3));

  // ================= wheels
  const Q = Math.PI / 2; for (const s of [-1, 1]) AX.forEach((z, i) => {
    const w = [lathe([[.44, -.14], [.496, -.09], [.496, .09], [.44, .14], [.3, .13]], 0x1f2022, 22)], h = i ? [0, [.305, .138], [.28, .0], [.17, -.02], [.15, .09], [.1, .12], [0, .13]] : [0, [.305, .143], [.265, .085], [.17, .085], [.13, .115], [.085, .12], [.075, .165], [0, .175]], hub = [lathe(h.slice(1), RED2, 16)], trim = [lathe([[.32, .125], [.303, .146]], ALU, 20)];
    for (let n = 0; n < 8; n++) { const a = n / 8 * 6.283; trim.push(cyl(0, .02, .035, 0xa9adaf, 4, Math.cos(a) * .215, i ? -.01 : .095, Math.sin(a) * .215)); }
    const at = [s * 1.055, .5, z], rot = [0, 0, -s * Q]; P.matte.push(put(w, { at, rot })); P.paint.push(put(hub, { at, rot })); P.metal.push(put(trim, { at, rot })); P.matte.push(i ? cyl(.49, .49, .24, 0x151617, 10, s * .74, .5, z, 0, 0, Q) : cyl(.46, .46, .2, 0x151617, 12, s * .99, .5, z, 0, 0, Q));
  });
  // ================= bits a spotter looks for
  for (const s of [-1, 1]) for (const y of [.24, .32]) P.matte.push(box(.03, .045, 3.0, 0x2a2a2a, s * 1.12, y, -1.0)); for (const s of [-1, 1]) for (const z of [-2.2, .2]) P.matte.push(box(.03, .24, .04, 0x2a2a2a, s * 1.1, .34, z));
  const mirror = (x, y, z, from) => { P.metal.push(rod(from, [x, y, z], .009, 0x2a2b2d, .009, 6)); P.matte.push(cyl(.085, .085, .03, 0x161718, 12, x, y, z, Q)); P.metal.push(cyl(.076, .076, .006, 0xe8ecee, 12, x, y, z + .017, Q)); }; mirror(W + .16, 1.86, -4.1, [W - .1, 2.0, -4.12]); mirror(-W - .12, 1.92, -4.16, [-W + .1, 2.24, -4.1]);
  P.matte.push(rod([.42, 1.44, ZF - .012], [.62, 1.8, ZF - .012], .007, 0x0e0e0f, .007, 5), rod([.56, 1.62, ZF - .016], [.7, 1.98, ZF - .016], .01, 0x0e0e0f, .006, 5));
  P.metal.push(box(.05, .012, 1.4, ALU, -W - .005, 2.215, 3.24), box(.12, .05, .05, 0x222325, -.36, .455, ZF - .02)); P.paint.push(box(.74, .14, .04, RED2, -.36, .53, ZF - .02));
  decals(blinds, signs.concat(nameAt, [SIGN(.36, .13, NOTE, [.446, 1.5, 3.0 + .3], L)]));
  return { parts: P, extra };
}
