import { plate as regPlate } from './_car.js';
// A London pump: crew cab with four firefighters, roller-shutter lockers, chequered flanks and a nested ladder on the roof. Front faces -z, driver on +x.
export const meta = {
  id: 'fire_engine', name: 'Fire engine', kind: 'vehicle',
  about: 'After the Great Fire of 1666 insurance firms ran London\'s fire brigades. They only became a public service in 1866.',
  demo: { siren: 1, speed: 0, brake: 0, roll: .3 },
};
const RED = 0xb01016, DEEP = 0x8a0d12, YEL = 0xfaf31c, ORANGE = 0xc7201a, BLACK = 0x15171a, RUB = 0x1b1c1e, ALU = 0xb9bec2, STEEL = 0x8c9296, BLUE = 0x0a2c9c, LIT = 0x2f6bff;
const FA = -2.62, RA = 1.36, WR = .47, SQ = .25, Y0 = 1.2; // axles, wheel radius, chequer square and its lower edge

// ---------- the cab's outline: front line, half width and corner radius at each height
const mix = (y, t) => { let i = 1; while (i < t.length - 1 && y > t[i][0]) i++; const [a, b] = [t[i - 1], t[i]], f = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * f; };
const front = y => mix(y, [[.4, -3.85], [1.1, -3.87], [1.66, -3.85], [2.44, -3.62], [2.7, -3.5]]), wide = y => mix(y, [[.4, 1.2], [1.68, 1.2], [2.44, 1.15], [2.7, 1.12]]), CR = .27, BOW = .05;
const face = (x, y, o = 0) => { const a = wide(y) - CR; return [x, y, front(y) - BOW * Math.max(0, 1 - (x / a) ** 2) - o]; };   // a point on the cab's front
const flank = (z, y, s = 1, o = 0) => [s * (wide(y) + o), y, z];                                                              // a point on its side

/** Collects flat-coloured faces; every face is turned to look along `out`. */
function Mesh(k) {
  const P = [], C = [], U = [], c = new k.THREE.Color(), self = {
    tri(a, b, d, hex, out, uv) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], bad = n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0; if (bad) { [b, d] = [d, b]; if (uv) uv = [uv[0], uv[2], uv[1]]; } P.push(...a, ...b, ...d); c.set(hex); for (let i = 0; i < 3; i++) { C.push(c.r, c.g, c.b); U.push(...(uv ? uv[i] : [0, 0])); } return self; },
    quad(a, b, d, e, hex, out, uv) { self.tri(a, b, d, hex, out, uv && [uv[0], uv[1], uv[2]]); return self.tri(a, d, e, hex, out, uv && [uv[0], uv[2], uv[3]]); },
    /** strip through a list of point pairs */
    band(A, B, hex, out) { for (let i = 0; i < A.length - 1; i++) self.quad(A[i], A[i + 1], B[i + 1], B[i], hex, typeof out === 'function' ? out(i) : out); return self; },
    get empty() { return !P.length; },
    geo() { const g = new k.THREE.BufferGeometry(), f = (a, n) => new k.THREE.Float32BufferAttribute(a, n); g.setAttribute('position', f(P, 3)); g.setAttribute('color', f(C, 3)); g.setAttribute('uv', f(U, 2)); g.computeVertexNormals(); return g; },
  }; return self;
}

/** A light rounded box: cut corners, and with `soft` a chamfer round the front and back too. */
function chip(k, w, h, d, r, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, soft = 0) {
  const G = Mesh(k), a = w / 2, b = h / 2, ring = (e, zz) => { const q = r * .42, A = a - e, B = b - e; return [[A, B - r], [A - q * .7, B - q * .7], [A - r, B], [-A + r, B], [-A + q * .7, B - q * .7], [-A, B - r], [-A, -B + r], [-A + q * .7, -B + q * .7], [-A + r, -B], [A - r, -B], [A - q * .7, -B + q * .7], [A, -B + r]].map(p => [...p, zz]); };
  const c = soft ? Math.min(r * .5, d * .3) : 0, L = soft ? [ring(c, -d / 2), ring(0, -d / 2 + c), ring(0, d / 2 - c), ring(c, d / 2)] : [ring(0, -d / 2), ring(0, d / 2)], n = 12;
  for (let i = 0; i < L.length - 1; i++) for (let j = 0; j < n; j++) { const p = L[i][j], q = L[i][(j + 1) % n], o = [p[0] + q[0], p[1] + q[1], 0]; if (Math.abs(o[0]) < w * .6 && Math.abs(p[1] - q[1]) < 1e-6) o[0] = 0; G.quad(p, q, L[i + 1][(j + 1) % n], L[i + 1][j], hex, o); }
  for (const [R, s] of [[L[0], -1], [L[L.length - 1], 1]]) for (let j = 1; j < n - 1; j++) G.tri(R[0], R[j], R[j + 1], hex, [0, 0, s]);
  return k.paint(G.geo(), hex, x, y, z, rx, ry, rz);
}

/** Cab shell with real window openings, a dark lining, rubber reveals and see-through glass. */
function cab(k, far) {
  const A = far ? 2 : 5, G = Mesh(k), rub = Mesh(k), glass = Mesh(k), fill = Mesh(k), ys = far ? [1.08, 1.72, 2.4, 2.58, 2.69] : [1.08, 1.4, 1.72, 2.06, 2.4, 2.5, 2.58, 2.64, 2.68, 2.7];
  const inset = y => y < 2.5 ? 0 : [[2.58, .025], [2.64, .07], [2.68, .14], [2.69, .16], [2.7, .3]].find(q => y <= q[0] + 1e-6)[1];
  const side = [-.85, -1.12, -2.18, -2.42], nx = far ? [0] : [.45, 0, -.45];
  const cols = [...side.map(z => ({ z })), { w: 1 }, ...Array.from({ length: A + 1 }, (_, i) => ({ a: i / A * Math.PI / 2 })), ...nx.map(x => ({ x }))], right = cols.length - nx.length, all = [...cols, ...cols.slice(0, right).reverse().map(c => ({ ...c, m: 1 }))];
  const pt = (c, y) => {
    const d = inset(y), w = wide(y) - d, f = front(y) + d, R = CR, s = c.m ? -1 : 1, yy = (c.a !== undefined || c.x !== undefined) && y < 1.1 ? .98 : y;
    if (c.x !== undefined) { const q = c.x / .45 * (w - R) * .5; return [q, yy, f - BOW * (1 - (q / (w - R)) ** 2)]; }
    if (c.a !== undefined) return [s * (w - R + Math.cos(c.a) * R), yy, f + R - Math.sin(c.a) * R];
    if (c.w) return [s * w, y, f + R + .1]; return [s * w, y, c.z];
  };
  const m = all.length, n = ys.length, pos = [], id = (i, j) => i * m + j, at = (i, j) => pos.slice(id(i, j) * 3, id(i, j) * 3 + 3); for (const y of ys) for (const c of all) pos.push(...pt(c, y));
  const lo = ys.indexOf(1.72), hi = ys.indexOf(2.4), wins = [[1, 2], [3, 4], [m - 3, m - 2], [m - 5, m - 4], [5 + A - (far ? 1 : 2), m - 6 - A + (far ? 1 : 2)]].map(([a, b]) => [Math.min(a, b), Math.max(a, b)]);
  const open = (i, j) => i >= lo && i < hi && wins.some(([a, b]) => j >= a && j < b);
  const shell = (off, hex, flip) => { const p = pos.slice(); if (off) for (let q = 0; q < p.length; q += 3) { p[q] *= 1 - off / 1.2; p[q + 2] += p[q + 2] < -3 ? off : 0; p[q + 1] -= p[q + 1] > 2.5 ? off : 0; } const ix = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) if (!open(i, j)) { const a = id(i, j), b = a + 1, c = a + m, d = c + 1; flip ? ix.push(a, c, b, b, c, d) : ix.push(a, b, c, b, d, c); } let g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); g = k.paint(g, hex); return g; };
  // roof: from the last ring to the centre line
  for (let j = 0; j < m - 1; j++) { const a = at(n - 1, j), b = at(n - 1, j + 1), z = q => Math.min(-.85, Math.max(-3.0, q[2])); G.quad(a, b, [0, 2.715, z(b)], [0, 2.715, z(a)], RED, [0, 1, 0]); }
  const rear = Mesh(k); rear.quad([-1.18, 1.08, -.85], [1.18, 1.08, -.85], [1.12, 2.69, -.85], [-1.12, 2.69, -.85], DEEP, [0, 0, 1]); if (!far) rub.quad([-1.18, 1.08, -.875], [1.18, 1.08, -.875], [1.12, 2.69, -.875], [-1.12, 2.69, -.875], 0x26282b, [0, 0, -1]);
  for (const [a, b] of wins) {
    const ring = []; for (let j = a; j < b; j++) ring.push(at(lo, j)); for (let i = lo; i < hi; i++) ring.push(at(i, b)); for (let j = b; j > a; j--) ring.push(at(hi, j)); for (let i = hi; i > lo; i--) ring.push(at(i, a));
    const mid = ring.reduce((s, q) => [s[0] + q[0] / ring.length, s[1] + q[1] / ring.length, s[2] + q[2] / ring.length], [0, 0, 0]), isF = b - a > 1 || Math.abs(mid[0]) < .1, dir = isF ? [0, 0, 1] : [-Math.sign(mid[0]), 0, 0], out = dir.map(v => -v), push = (q, d) => isF ? [q[0] * (1 - d / 1.2), q[1], q[2] + d] : [q[0] + dir[0] * d, q[1], q[2]], toMid = (q, d) => { const v = [mid[0] - q[0], mid[1] - q[1], mid[2] - q[2]]; return [q[0] + Math.sign(v[0]) * Math.min(d, Math.abs(v[0])) * (isF ? 1 : 0), q[1] + Math.sign(v[1]) * Math.min(d, Math.abs(v[1])), q[2] + Math.sign(v[2]) * Math.min(d, Math.abs(v[2])) * (isF ? 0 : 1)]; };
    for (let i = lo; i < hi; i++) for (let j = a; j < b; j++) { const q = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)].map(v => push(v, far ? 0 : .02)); glass.quad(...q, far ? 0x10161b : 0x1a311a, [q[0][0], 0, q[0][2] + 2.2]); }
    if (far) continue;
    for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length], c = [mid[0] - (p[0] + q[0]) / 2, mid[1] - (p[1] + q[1]) / 2, mid[2] - (p[2] + q[2]) / 2]; rub.quad(p, q, push(q, .05), push(p, .05), RUB, c); }
    // black ceramic border on the glass, and rounded corners
    for (let i = 0; i < ring.length; i++) { const p = push(ring[i], .016), q = push(ring[(i + 1) % ring.length], .016); if (isF && Math.abs(p[1] - q[1]) < .01) { const w = p[1] < 2 ? .05 : .09, s = p[1] < 2 ? 1 : -1; rub.quad(p, q, [q[0], q[1] + s * w, q[2] + s * w * .3], [p[0], p[1] + s * w, p[2] + s * w * .3], RUB, out); } }
    if (!isF) for (const [y, zi] of [[lo, a], [lo, b], [hi, a], [hi, b]]) { const p = at(y, zi), e = at(y, zi === a ? b : a), v = at(y === lo ? hi : lo, zi), t = (q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); return p.map((w, i) => w + (q[i] - w) * d / l); }, o = q => [q[0] - dir[0] * .0015, q[1], q[2]]; const r = .085, E = t(e, r), W = t(v, r), M = p.map((w, i) => w + ((E[i] - w) + (W[i] - w)) * .3); fill.tri(o(p), o(E), o(M), RED, out).tri(o(p), o(M), o(W), RED, out); }
  }
  return { paint: [shell(0, RED), G.geo(), rear.geo(), ...(fill.empty ? [] : [fill.geo()])], matte: far ? [] : [shell(.05, 0x26282b, true), rub.geo()], glass: glass.geo() };
}

/** Yellow and red squares over z0..z1 on the flank; `xy(y)` gives the surface. Squares keep one phase the whole length of the engine. */
function chequer(G, z0, z1, X, off = .004) {
  const e = []; for (let z = z0; z < z1 - 1e-6; z = Math.min(z1, (Math.floor(z / SQ + 1e-4) + 1) * SQ)) e.push(z); e.push(z1);
  for (const s of [-1, 1]) for (let i = 0; i < e.length - 1; i++) for (let r = 0; r < 2; r++) { const on = (Math.floor((e[i] + e[i + 1]) / 2 / SQ) + r) & 1, a = Y0 + r * SQ, b = a + SQ; G.quad([s * (X + off), a, e[i]], [s * (X + off), a, e[i + 1]], [s * (X + off), b, e[i + 1]], [s * (X + off), b, e[i]], on ? YEL : ORANGE, [s, 0, 0]); }
}
/** Roller shutter on both flanks, slats 50 mm; the chequer runs across it. */
function shutter(alu, col, z0, z1, y0, y1, X, far) {
  const p = .05, e = [z0]; for (let z = (Math.floor(z0 / SQ + 1e-4) + 1) * SQ; z < z1 - 1e-6; z += SQ) e.push(z); e.push(z1);
  for (const s of [-1, 1]) {
    const q = (G, a, b, za, zb, xa, xb, hex) => G.quad([s * xa, a, za], [s * xa, a, zb], [s * xb, b, zb], [s * xb, b, za], hex, [s, .01, 0]);
    if (far) { q(alu, y0, y1, z0, z1, X, X, 0xaab0b4); continue; }
    for (let y = y0; y < y1 - .01; y += p) { const inBand = y > Y0 - .01 && y < Y0 + 2 * SQ - .01, r = y > Y0 + SQ - .01 ? 1 : 0, t = Math.min(y1, y + p), h = Math.min(y1, y + p * .24);
      if (inBand) { q(col, y, h, z0, z1, X, X + .013, 0x5e1a10); for (let i = 0; i < e.length - 1; i++) { const on = (Math.floor((e[i] + e[i + 1]) / 2 / SQ) + r) & 1; q(col, h, t, e[i], e[i + 1], X + .013, X + .008, on ? YEL : ORANGE); } }
      else { q(alu, y, h, z0, z1, X, X + .013, 0x6e7478); q(alu, h, t, z0, z1, X + .013, X + .008, 0xc3c8cb); } }
  }
}

function wheel(k, x, dish, far) { // tyre and rim turned about the axle, facing +x
  const { lathe, put, cyl } = k, n = far ? 8 : 20, turn = g => put(g, { at: [x, 0, 0], rot: [0, 0, -Math.PI / 2] });
  const tyre = lathe(far ? [[WR, -.12], [WR, .1], [.28, .12]] : [[.43, -.13], [WR, -.09], [WR, .09], [.445, .125], [.4, .137], [.285, .125]], RUB, n);
  if (far) return { matte: [turn(tyre)], paint: [turn(lathe([[.285, .12], [.1, dish ? -.02 : .1], [0, dish ? 0 : .12]], 0x9a9ea0, n))] };
  const rim = lathe(dish ? [[.292, .122], [.275, .128], [.255, .06], [.235, -.02], [.15, -.04], [.125, .05], [.085, .07], [0, .072]] : [[.292, .122], [.275, .13], [.25, .085], [.215, .1], [.16, .115], [.12, .118], [.09, .165], [0, .17]], 0xaeb2b4, n);
  k.shade(rim, (a, y, b, c) => { const r = Math.hypot(a, b); if (r < .127) c.set(r < .1 ? 0x9d1016 : 0x6d7275); });
  const nuts = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2, r = .188; return k.paint(new k.THREE.CylinderGeometry(.007, .019, .045, 5, 1, true), i & 1 ? 0x565b5e : 0x7a7f82, Math.cos(a) * r, dish ? -.012 : .122, Math.sin(a) * r); }), holes = Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * Math.PI * 2, r = .243; return k.paint(new k.THREE.CircleGeometry(.022, 6), 0x17181a, Math.cos(a) * r, dish ? .05 : .098, Math.sin(a) * r, -Math.PI / 2); });
  return { matte: [turn(tyre), ...holes.map(turn)], paint: [turn(rim), ...nuts.map(turn)] };
}
function axle(k, dish, far) {
  const w = wheel(k, 1.05, dish, far), m = k.mirror(w.matte), p = k.mirror(w.paint);
  if (dish && !far) m.push(...k.mirror(k.put(k.lathe([[.3, -.13], [WR, -.09], [WR, .09], [.4, .13]], RUB, 14), { at: [.74, 0, 0], rot: [0, 0, -Math.PI / 2] })));
  if (!far) m.push(k.cyl(.07, .07, 1.7, 0x222426, 6, 0, 0, 0, 0, 0, Math.PI / 2)); return { matte: m, paint: p };
}

function firefighter(k, x, z, helmet, o = {}) { // seated, from the hips up; tan tunic with reflective bands
  const { lathe, put, rod } = k, KIT = 0xa98f58, skin = [0xd09a74, 0x7d4e33, 0xdcae8c, 0xa96b47][o.i || 0], turned = (pts, hex, n, y, sx, sz, dz = 0) => put(lathe(pts, hex, n), { at: [x, y, z + dz], scale: [sx, 1, sz] });
  const coat = turned([[.17, 0], [.18, .2], [.205, .36], [.19, .47], [.1, .53], [.065, .545]], KIT, 8, 1.4, 1.05, .66), g = [coat, turned([[.196, .19], [.203, .245]], 0xe2e23a, 8, 1.4, 1.05, .68)];
  g.push(turned([[.05, 0], [.052, .06], [.078, .1], [.086, .18], [.08, .26], [.045, .31], [0, .325]], skin, 8, 1.92, .92, 1.1, -.015), k.box(.022, .035, .03, skin, x, 2.085, z - .112), ...[-1, 1].map(s => k.box(.02, .011, .02, 0x17110e, x + s * .032, 2.108, z - .1)), k.box(.042, .009, .02, 0x6e382c, x, 2.028, z - .093));
  g.push(helmet ? turned([[.15, 0], [.142, .025], [.128, .04], [.12, .1], [.08, .155], [0, .175]], 0xe8c91a, 9, 2.13, .95, 1.15, .005) : turned([[.088, 0], [.092, .06], [.066, .11], [0, .125]], o.i ? 0x17110e : 0x4a2f1c, 8, 2.135, .95, 1.1, .008));
  for (const s of [-1, 1]) { const e = [x + s * .25, 1.62, z - (o.drive ? .2 : .06)], h = o.drive ? [x + s * .15, 1.78, z - .44] : [x + s * .12, 1.5, z - .24]; g.push(rod([x + s * .19, 1.83, z], e, .058, KIT, .048, 5)); if (o.drive) g.push(rod(e, h, .046, KIT, .036, 5), k.box(.07, .07, .08, skin, ...h)); } return g;
}

// ---------- lettering, all on one sheet of canvas
const AT = { fire: [0, 0, 900, 260], nose: [900, 0, 900, 200], call: [0, 260, 420, 200], soho: [440, 260, 440, 200], plateF: [900, 226, 520, 112], plateR: [900, 352, 520, 112], roof: [1440, 210, 460, 230], chevL: [0, 480, 512, 544], chevR: [512, 480, 512, 544], dash: [1024, 660, 1024, 120] };
const SW = 2048, SH = 1024, uvOf = (n, u, v) => { const [x, y, w, h] = AT[n]; return [(x + u * w) / SW, 1 - (y + (1 - v) * h) / SH]; };
function sheet(k) { return c => {
  const T = (n, s, size, fill, o = {}) => { const [x, y, w, h] = AT[n]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); if (o.bg) { c.fillStyle = o.bg; c.fillRect(x, y, w, h); } c.font = `${o.w || 700} ${size}px ${o.font || k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = (o.sp || 0) + 'px'; c.translate(x + w / 2 + (o.sp || 0) / 2, y + h / 2 + size * .04); const m = c.measureText(s).width, f = Math.min(1, w * .97 / m); c.scale(f * (o.sx || 1), 1); if (o.line) { c.lineWidth = o.line; c.strokeStyle = o.edge; c.lineJoin = 'round'; c.strokeText(s, 0, 0); } c.fillStyle = fill; c.fillText(s, 0, 0); c.restore(); };
  c.clearRect(0, 0, SW, SH);
  T('fire', 'FIRE', 270, '#f7f5ee', { sp: 46 }); T('nose', 'FIRE', 205, '#f7f5ee', { sp: 60 }); T('call', 'A241', 150, '#f7f5ee', { sp: 6 }); T('soho', 'SOHO', 130, '#f7f5ee', { sp: 14 }); T('roof', 'A241', 200, '#f7f5ee', {});
  regPlate(c, 'LN26 QJE', 900, 226, 1, 0); regPlate(c, 'LN26 QJE', 900, 352, 1, 1); T('dash', 'KEEP CLEAR OF LADDER', 84, '#f0e21c', { sp: 4 });
  for (const [n, d] of [['chevL', 1], ['chevR', -1]]) { const [x, y, w, h] = AT[n]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#c21c17'; c.fillRect(x, y, w, h); c.fillStyle = '#e9e01c'; const b = 112; for (let i = -8; i < 12; i++) { const q = y + i * b * 2 + 40; c.beginPath(); if (d > 0) { c.moveTo(x, q + w); c.lineTo(x + w, q); c.lineTo(x + w, q + b); c.lineTo(x, q + w + b); } else { c.moveTo(x, q); c.lineTo(x + w, q + w); c.lineTo(x + w, q + w + b); c.lineTo(x, q + b); } c.fill(); } c.restore(); }
}; }
let HALO = null;
function halo(k) { if (HALO) return HALO; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(190,215,255,1)'); g.addColorStop(.18, 'rgba(70,120,255,.65)'); g.addColorStop(.5, 'rgba(20,60,255,.18)'); g.addColorStop(1, 'rgba(0,20,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new k.THREE.CanvasTexture(c); t.colorSpace = k.THREE.SRGBColorSpace; HALO = new k.THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: k.THREE.AdditiveBlending, side: k.THREE.DoubleSide }); HALO.userData.noShadow = true; return HALO; }

export function build(k, detail) {
  const rbox = (...a) => chip(k, ...a), soft = (w, h, d, r, hex, x, y, z) => chip(k, w, h, d, r, hex, x, y, z, 0, 0, 0, 1), { box, cyl, rod, lathe, plate, put, mirror, decal, clamp } = k, far = detail > 0, P = { paint: [], matte: [], metal: [], glass: [], glow: [], clear: [] }, chk = Mesh(k), alu = Mesh(k), art = Mesh(k), blk = Mesh(k);
  const { paint, matte, metal, glass, glow } = P, flat = pts => k.paint(new k.THREE.ShapeGeometry(new k.THREE.Shape(pts.map(p => new k.THREE.Vector2(...p)))), RED), side = (pts, x, d, hex, holes = [], bevel = 0) => far ? put(flat(pts.map(([z, y]) => [-z, y])), { at: [x + d / 2, 0, 0], rot: [0, Math.PI / 2, 0] }) : put(plate(pts.map(([z, y]) => [-z, y]), d, hex, holes.map(h => h.map(([z, y]) => [-z, y])), bevel), { at: [x, 0, 0], rot: [0, Math.PI / 2, 0] });
  const arch = (z, r, n = far ? 4 : 12) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [z + Math.cos(a) * r, WR + Math.sin(a) * r]; }), rect = (z0, z1, y0, y1) => [[z0, y0], [z1, y0], [z1, y1], [z0, y1]];
  const label = (n, a, b, c, d, out) => art.quad(a, b, c, d, 0xffffff, out, [uvOf(n, 0, 0), uvOf(n, 1, 0), uvOf(n, 1, 1), uvOf(n, 0, 1)]);
  const flankLabel = (n, z, y, w, h, X) => { for (const s of [-1, 1]) { const x = s * X, l = z + s * w / 2, r = z - s * w / 2; label(n, [x, y - h / 2, l], [x, y - h / 2, r], [x, y + h / 2, r], [x, y + h / 2, l], [s, 0, 0]); } };

  // ================= cab
  const shell = cab(k, far); paint.push(...shell.paint); matte.push(...shell.matte); (far ? glass : P.clear).push(shell.glass);
  const AR = .575, lowSide = [[-3.6, .5], [FA - AR, .5], ...arch(FA, AR), [FA + AR, .5], [-.85, .5], [-.85, 1.081], [-3.6, 1.081]];
  paint.push(...mirror(side(lowSide, 1.175, .05, RED, far ? [] : [rect(-1.88, -1.12, .55, .84)])));
  // bumper and lower front: one moulding wrapped round the corners
  { const A = far ? 2 : 5, prof = far ? [[.4, .0], [.5, .04], [.96, .04], [1.0, 0]] : [[.38, -.05], [.4, .02], [.5, .04], [.52, .045], [.9, .045], [.965, .035], [.99, 0]], line = (y, o) => { const w = wide(y) - CR, f = front(y), R = CR + o, r = [[w + R, y, -3.24], ...Array.from({ length: A + 1 }, (_, i) => { const a = i / A * Math.PI / 2; return [w + Math.cos(a) * R, y, f + CR - Math.sin(a) * R]; }), ...(far ? [0] : [.45, 0]).map(x => face(x, y, o))]; return [...r, ...r.slice(0, -1).reverse().map(q => [-q[0], q[1], q[2]])]; };
    const g = k.skin(prof.map(([y, o]) => line(y, o)), RED); k.shade(g, (x, y, z, c) => { if (y < .515) c.set(0x2a2c2f); }); paint.push(g); }
  matte.push(box(2.3, .5, 2.0, 0x101113, 0, .74, -1.9), box(1.3, .5, 1.4, 0x101113, 0, .74, -3.05), box(2.2, .3, .3, 0x101113, 0, .6, -3.5));
  const strip = (G, x0, x1, y0, y1, o, hex, n = 8) => { for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n; G.quad(face(a, y0, o), face(b, y0, o), face(b, y1, o), face(a, y1, o), hex, [0, 0, -1]); } };
  strip(blk, -.8, .8, .985, 1.36, .008, 0x0f1012, far ? 2 : 8);
  if (!far) { for (let s = 0; s < 3; s++) { const y = 1.055 + s * .108, n = 6; for (let i = 0; i < n; i++) { const a = -.78 + 1.56 * i / n, b = a + 1.56 / n, q = (x, yy, o) => face(x, yy, o); chk.quad(q(a, y - .004, .03), q(b, y - .004, .03), q(b, y + .04, .02), q(a, y + .04, .02), 0x9d1016, [0, 0, -1]).quad(q(a, y + .04, .02), q(b, y + .04, .02), q(b, y + .055, .006), q(a, y + .055, .006), 0x7c0c11, [0, 1, 0]).quad(q(a, y - .004, .03), q(b, y - .004, .03), q(b, y - .012, .006), q(a, y - .012, .006), 0x4d080b, [0, -1, 0]); } } }
  // lettering under the windscreen
  { const n = far ? 2 : 8, w = .98, y0 = 1.415, y1 = 1.625; for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, a = w / 2 - w * u0, b = w / 2 - w * u1; art.quad(face(a, y0, .006), face(b, y0, .006), face(b, y1, .006), face(a, y1, .006), 0xffffff, [0, 0, -1], [uvOf('nose', u0, 0), uvOf('nose', u1, 0), uvOf('nose', u1, 1), uvOf('nose', u0, 1)]); } }
  label('plateF', [.26, .575, -3.952], [-.26, .575, -3.952], [-.26, .69, -3.952], [.26, .69, -3.952], [0, 0, -1]);
  // headlamps
  for (const s of [-1, 1]) {
    const x = s * .73; if (far) { glow.push(box(.32, .16, .03, 0xfff2d8, x, .76, -3.925)); continue; }
    matte.push(rbox(.44, .25, .05, .05, 0x0c0d0e, x, .755, -3.915)); for (const [dx, r] of [[-.1, .083], [.09, .07]]) { metal.push(k.paint(new k.THREE.RingGeometry(r, r + .016, 16, 1), 0xd5d8da, x + s * dx, .765, -3.946, 0, Math.PI)); const lx = x + s * dx, face = k.paint(new k.THREE.RingGeometry(0, r, 16, 2), 0xfff3dc, lx, .765, -3.945, 0, Math.PI); glow.push(k.shade(face, (a, b, c, q) => { const d = Math.hypot(a - lx, b - .765) / r; if (d > .3) q.set(d > .8 ? 0x83898c : 0xd8d4c4); })); }
    glow.push(rbox(.1, .16, .03, .02, 0xff8a10, s * 1.135, .765, -3.838, 0, -s * .72, 0)); matte.push(rbox(.13, .19, .03, .025, 0x0c0d0e, s * 1.13, .765, -3.832, 0, -s * .72, 0)); glow.push(cyl(.04, .04, .012, 0xe8e2c8, 10, x, .46, -3.905, Math.PI / 2)); matte.push(cyl(.055, .055, .02, 0x0c0d0e, 10, x, .46, -3.895, Math.PI / 2));
  }
  if (!far) {
    // interior: floor, dash, seats, crew
    matte.push(box(2.2, .05, 2.75, 0x202224, 0, 1.3, -2.3), box(2.1, .32, .34, 0x1b1d1f, 0, 1.5, -3.42), box(2.05, .05, .4, 0x25282a, 0, 1.68, -3.42));
    for (const x of [-.6, .6]) matte.push(rbox(.5, .72, .14, .06, 0x2c3138, x, 1.72, -2.44)); matte.push(rbox(2.0, .7, .14, .05, 0x2c3138, 0, 1.72, -1.14));
    matte.push(put(k.paint(new k.THREE.TorusGeometry(.2, .018, 5, 16), 0x0d0e0f), { at: [.6, 1.76, -3.14], rot: [-.95, 0, 0] }));
    matte.push(...firefighter(k, .6, -2.66, false, { drive: 1, i: 0 }), ...firefighter(k, -.6, -2.66, false, { i: 1 }), ...firefighter(k, .62, -1.4, true, { i: 2 }), ...firefighter(k, -.62, -1.4, true, { i: 3 }));
    // door seams, handles, grab rails, steps
    const seam = (pts, s) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], v = Math.abs(a[0] - b[0]) < .02, d = .006, q = (p, e) => v ? flank(p[0] + e, p[1], s, .0025) : flank(p[0], p[1] + e, s, .0025); blk.quad(q(a, -d), q(b, -d), q(b, d), q(a, d), 0x2a0507, [s, 0, 0]); } };
    for (const s of [-1, 1]) {
      seam([[-3.5, 1.1], [-3.5, 1.68], [-3.36, 2.1], [-3.25, 2.47]], s); seam([[-3.25, 2.47], [-2.34, 2.47]], s); seam([[-2.34, 2.47], [-2.34, 1.68], [-2.34, 1.1]], s); seam([[-2.26, 1.1], [-2.26, 1.68], [-2.26, 2.47]], s); seam([[-2.26, 2.47], [-1.02, 2.47]], s); seam([[-1.02, 2.47], [-1.02, 1.68], [-1.02, .9]], s); seam([[-1.98, .9], [-1.02, .9]], s);
      for (const z of [-2.5, -1.18]) { matte.push(rbox(.03, .045, .2, .014, 0x0e0f10, s * 1.213, 1.6, z)); blk.quad(flank(z - .11, 1.565, s, .0028), flank(z + .11, 1.565, s, .0028), flank(z + .11, 1.635, s, .0028), flank(z - .11, 1.635, s, .0028), 0x3a080b, [s, 0, 0]); }
      for (const z of [-2.3, -.94]) { const x = s * 1.245; paint.push(rod([x, 1.02, z], [x, 2.2, z], .015, YEL, .015, 6)); for (const y of [1.03, 2.19]) matte.push(box(.06, .05, .035, 0x111, s * 1.215, y, z)); }
      matte.push(box(.02, .29, .76, 0x0b0c0d, s * 1.14, .695, -1.5)); metal.push(box(.12, .03, .74, STEEL, s * 1.15, .565, -1.5), box(.1, .03, .74, STEEL, s * 1.14, .77, -1.5)); paint.push(box(.012, .03, .74, YEL, s * 1.207, .565, -1.5));
      // front step cut into the corner of the bumper
      matte.push(box(.012, .15, .2, 0x0b0c0d, s * 1.241, .74, -3.4)); metal.push(box(.03, .022, .2, STEEL, s * 1.247, .665, -3.4));
      // mirrors: main glass, wide angle, and arms
      matte.push(soft(.21, .44, .12, .04, 0x131416, s * 1.4, 2.0, -3.66), rbox(.21, .2, .12, .04, 0x131416, s * 1.4, 1.65, -3.66), rod([s * 1.12, 2.3, -3.42], [s * 1.38, 2.24, -3.66], .016, 0x131416, .016, 6), rod([s * 1.18, 1.56, -3.5], [s * 1.38, 1.62, -3.66], .016, 0x131416, .016, 6)); metal.push(box(.17, .37, .008, 0xdfe6ea, s * 1.4, 2.0, -3.598), box(.17, .15, .008, 0xdfe6ea, s * 1.4, 1.65, -3.598));
      // side repeater and arch lip
      glow.push(box(.02, .05, .1, 0xff8a10, s * 1.207, 1.14, -3.36));
    }
    matte.push(rod([-.62, 2.57, -3.56], [-.62, 2.43, -3.9], .014, 0x131416, .014, 5), rbox(.28, .14, .06, .03, 0x131416, -.62, 2.36, -3.91)); // kerb mirror over the nearside
    const wipe = (x0, x1) => { const a = face(x0, 1.7, .012), b = face(x1, 1.76, .03), c = face(x1 - .33, 1.79, .022), d = face(x1 + .36, 1.79, .022); matte.push(rod(a, b, .011, 0x0c0d0e, .008, 5), rod(c, [x1, 1.785, b[2]], .009, 0x0c0d0e, .009, 4), rod([x1, 1.785, b[2]], d, .009, 0x0c0d0e, .009, 4)); }; wipe(.1, .5); wipe(-.78, -.38);
  }
  chequer(chk, -3.48, -.852, 1.2);

  // ================= body
  const X = 1.21, B0 = -.74, B1 = 3.88, TOP = 2.86, L = [[-.62, .52, .68], [.66, 2.06, 1.2], [2.2, 3.76, .68]], ST = 2.35;
  paint.push(...mirror(side([[B0, .46], [RA - AR, .46], ...arch(RA, AR), [RA + AR, .46], [B1, .46], [B1, TOP], [B0, TOP]], X - .03, .06, RED, far ? [] : L.map(([a, b, y]) => rect(a, b, y, ST)), 0)));
  for (const [a, b, y] of L) { shutter(alu, chk, a, b, y, ST, far ? X + .004 : X - .045, far);
    if (!far) { for (const s of [-1, 1]) { metal.push(box(.035, ST - y, .03, 0xa4aaae, s * (X - .012), (ST + y) / 2, a + .013), box(.035, ST - y, .03, 0xa4aaae, s * (X - .012), (ST + y) / 2, b - .013)); metal.push(box(.05, .06, b - a - .05, 0x8d9397, s * (X - .022), y + .03, (a + b) / 2)); matte.push(box(.03, .035, .26, 0x101112, s * (X + .012), y + .032, (a + b) / 2)); metal.push(box(.05, .03, b - a, 0xd0d4d6, s * (X - .004), ST + .005, (a + b) / 2)); } } }
  if (far) chequer(chk, B0, B1, X + .004); else for (const [a, b] of [[B0, -.62], [.52, .66], [2.06, 2.2], [3.76, B1]]) chequer(chk, a, b, X);
  // ends, roof deck and dark insides
  paint.push(box(2.36, 2.36, .05, DEEP, 0, 1.66, B0 + .025), box(2.42, .12, .05, RED, 0, 2.8, B1 - .02));
  metal.push(box(2.32, .03, B1 - B0 - .06, 0x858b8f, 0, 2.8, (B0 + B1) / 2)); matte.push(far ? box(1.8, .75, 6.6, 0x131416, 0, .83, .5) : box(1.2, .4, 6.2, 0x131416, 0, .62, .5), box(2.2, 1.0, 4.4, 0x0e0f10, 0, 1.75, 1.55));
  if (!far) { matte.push(box(2.24, .4, 1.35, 0x131416, 0, .72, -.04), box(2.24, .4, 1.6, 0x131416, 0, .72, 3.0), box(2.0, .9, .1, 0x17181a, 0, 1.6, -.8)); for (const [z] of [[FA], [RA]]) for (const s of [-1, 1]) { const pts = arch(z, AR), pin = q => [s * .82, q[1], q[0]], pout = q => [s * 1.2, q[1], q[0]]; blk.band(pts.map(pin), pts.map(pout), 0x0e0f10, i => [0, WR - pts[i][1], z - pts[i][0]]);
    const a = arch(z, AR - .012), b = arch(z, AR + .04), x = s * (z === FA ? 1.232 : 1.24), xi = s * 1.18, v = (q, xx) => [xx, q[1], q[0]]; blk.band(a.map(q => v(q, x)), b.map(q => v(q, x)), 0x1d1f21, [s, 0, 0]).band(b.map(q => v(q, x)), b.map(q => v(q, xi)), 0x1d1f21, i => [0, b[i][1] - WR + .01, b[i][0] - z]).band(a.map(q => v(q, x)), a.map(q => v(q, xi)), 0x141517, i => [0, WR - a[i][1], z - a[i][0]]); } }
  // yellow line along skirt and header, marker lamps, scene lamps
  for (const s of [-1, 1]) {
    const line = (z0, z1, y, h, hex, x = X) => chk.quad([s * (x + .003), y, z0], [s * (x + .003), y, z1], [s * (x + .003), y + h, z1], [s * (x + .003), y + h, z0], hex, [s, 0, 0]);
    line(B0, RA - AR - .04, .5, .05, YEL); line(RA + AR + .04, B1, .5, .05, YEL); line(B0, B1, 2.8, .035, YEL);
    if (far) continue; line(FA + AR + .05, -1.9, .51, .04, YEL, 1.2);
    for (const z of [-.3, 2.3, 3.6]) glow.push(box(.024, .04, .1, 0xff8a10, s * (X + .01), .62, z)); for (const z of [-.02, 3.42]) { matte.push(box(.05, .13, .4, 0x15171a, s * (X + .02), 2.58, z)); glow.push(box(.012, .085, .35, 0xf4f8ff, s * (X + .048), 2.58, z)); }
    paint.push(rod([s * 1.17, TOP + .012, B0], [s * 1.17, TOP + .012, B1], .03, RED, .03, 6));
  }
  flankLabel('fire', 1.36, 2.58, 1.25, .34, X + .005);
  if (!far) { flankLabel('soho', -1.5, 1.0, .5, .17, 1.2); const a = .08, b = 1.0, y = x => 2.7225 - .015 * x / .82; label('roof', [-b, y(b), -1.35], [-a, y(a), -1.35], [-a, y(a), -1.8], [-b, y(b), -1.8], [0, 1, 0]); }
  // rear: chevrons, pump-bay shutter, lamps
  const Z = B1 + .002; paint.push(far ? k.paint(new k.THREE.PlaneGeometry(2.4, 2.4), RED, 0, 1.66, B1 + .001) : put(plate([[-1.2, .46], [1.2, .46], [1.2, 2.86], [-1.2, 2.86]], .05, RED, far ? [] : [[[-.56, .92], [.56, .92], [.56, 2.3], [-.56, 2.3]]]), { at: [0, 0, B1 - .024] }));
  label('chevL', [-1.2, .92, Z + .002], [-.58, .92, Z + .002], [-.58, 2.3, Z + .002], [-1.2, 2.3, Z + .002], [0, 0, 1]); label('chevR', [.58, .92, Z + .002], [1.2, .92, Z + .002], [1.2, 2.3, Z + .002], [.58, 2.3, Z + .002], [0, 0, 1]);
  if (far) alu.quad([-.56, .92, Z], [.56, .92, Z], [.56, 2.3, Z], [-.56, 2.3, Z], 0xaab0b4, [0, 0, 1]);
  else { for (let y = .92; y < 2.29; y += .05) { const z = B1 - .04, t = Math.min(2.3, y + .05); alu.quad([-.56, y, z], [.56, y, z], [.56, y + .012, z + .013], [-.56, y + .012, z + .013], 0x6e7478, [0, 0, 1]).quad([-.56, y + .012, z + .013], [.56, y + .012, z + .013], [.56, t, z + .008], [-.56, t, z + .008], 0xc3c8cb, [0, 0, 1]); }
    metal.push(box(1.1, .06, .04, 0x8d9397, 0, .95, B1 - .012), box(.03, 1.38, .035, 0xa4aaae, -.547, 1.61, B1 - .008), box(.03, 1.38, .035, 0xa4aaae, .547, 1.61, B1 - .008)); matte.push(box(.3, .035, .03, 0x101112, 0, .955, B1 + .02));
    label('dash', [-.5, .775, Z + .002], [.5, .775, Z + .002], [.5, .885, Z + .002], [-.5, .885, Z + .002], [0, 0, 1]); }
  label('fire', [-.6, 2.4, Z + .002], [.6, 2.4, Z + .002], [.6, 2.75, Z + .002], [-.6, 2.75, Z + .002], [0, 0, 1]); label('plateR', [-.26, .6, Z + .004], [.26, .6, Z + .004], [.26, .72, Z + .004], [-.26, .72, Z + .004], [0, 0, 1]);
  metal.push(box(2.36, .07, .2, STEEL, 0, .47, B1 - .03));
  for (const s of [-1, 1]) { if (!far) matte.push(rbox(.42, .2, .03, .02, 0x111214, s * .93, .72, B1 + .008)); [[.07, 0xff8a10], [-.06, 0xd01208], [-.17, 0x4a4a48]].forEach(([d, h], i) => { if (!far || i < 2) glow.push(far ? box(.13, .13, .02, h, s * (.93 + d), .72, B1 + .02) : cyl(.052, .052, .02, h, 12, s * (.94 + d), .72, B1 + .026, Math.PI / 2)); }); if (!far) glow.push(box(.05, .1, .02, 0xd01208, s * 1.14, 2.42, B1 + .012)); }

  // ================= ladders on the roof
  { const T0 = 0xc6cbce, lad = (x, y, w, z0, z1, h, hex, step = .3) => { for (const s of [-1, 1]) metal.push(box(.035, h, z1 - z0, hex, x + s * w / 2, y, (z0 + z1) / 2)); const n = Math.floor((z1 - z0 - .2) / step), G = Mesh(k), q = .017; if (far) { if (h > .095) { for (let i = 1; i < n; i += 3) { const z = z0 + .12 + i * step; G.quad([x - w / 2, y, z - .03], [x + w / 2, y, z - .03], [x + w / 2, y, z + .03], [x - w / 2, y, z + .03], hex, [0, 1, 0]); } metal.push(G.geo()); } return; } for (let i = 0; i <= n; i++) { const z = z0 + .12 + i * step, c = [0, 1, 2, 3].map(j => [Math.cos(j / 4 * 6.2832) * q, Math.sin(j / 4 * 6.2832) * q]); for (let j = 0; j < 4; j++) { const a = c[j], b = c[(j + 1) % 4]; G.quad([x - w / 2, y + a[0], z + a[1]], [x + w / 2, y + a[0], z + a[1]], [x + w / 2, y + b[0], z + b[1]], [x - w / 2, y + b[0], z + b[1]], hex, [0, a[0] + b[0], a[1] + b[1]]); } } metal.push(G.geo()); };
    lad(.42, 3.06, .8, -2.42, 3.9, .1, T0); lad(.42, 3.14, .69, -2.52, 3.55, .09, 0xb4babe); lad(.42, 3.215, .59, -2.62, 3.4, .08, 0xcdd2d5); lad(-.62, 3.05, .44, -.4, 3.5, .075, 0xc2c7ca, .28);
    for (const s of [-1, 1]) { paint.push(box(.042, .108, .34, YEL, .42 + s * .4, 3.06, 3.7), ...(far ? [] : [box(.042, .108, .14, ORANGE, .42 + s * .4, 3.06, 3.48), box(.04, .09, .22, ORANGE, .42 + s * .295, 3.215, -2.5)])); if (!far) matte.push(rbox(.06, .13, .06, .015, 0x0e0f10, .42 + s * .4, 3.06, 3.91), cyl(.07, .07, .04, 0x0e0f10, 10, .42 + s * .335, 3.2, -2.62, 0, 0, Math.PI / 2)); }
    for (const z of far ? [] : [-.45, 1.5, 3.3]) { paint.push(box(1.95, .05, .06, 0x2a2d30, 0, 2.98, z)); for (const x of [-.92, -.05, .9]) paint.push(box(.05, .2, .05, 0x2a2d30, x, 2.88, z)); }
    if (!far) { // hard suction hose, deck lockers, monitor of rolled hose
      for (const [x, z0, z1] of [[-1.0, -.5, 2.4]]) { matte.push(cyl(.062, .062, z1 - z0, 0x202326, 8, x, 2.94, (z0 + z1) / 2, Math.PI / 2)); for (const z of [z0, z1]) metal.push(cyl(.078, .078, .1, 0xc9a24a, 8, x, 2.94, z, Math.PI / 2)); }
      metal.push(rbox(.5, .16, 1.1, .03, 0x9aa0a4, -.6, 2.9, 2.9)); } }

  // ================= blue lights
  const barZ = -3.05, barY = 2.80; matte.push(box(1.86, .05, .26, 0x15171a, 0, 2.735, barZ)); paint.push((far ? (w, h, d, q, ...a) => box(w, h, d, ...a) : soft)(.56, .15, .24, .03, 0xe9e9e4, 0, barY + .03, barZ));
  const lens = (hex, slot, s, g) => { slot.push(far ? box(.6 + g, .13 + g, .25 + g, hex, s * .61, barY + .025, barZ) : (g ? rbox : soft)(.6 + g, .13 + g, .25 + g, .05, hex, s * .61, barY + .025, barZ)); slot.push(cyl(.085 + g / 2, .1 + g / 2, .13 + g, hex, far ? 5 : 10, s * 1.06, 2.935, 3.74)); if (far) return; slot.push(rbox(.17 + g, .06 + g, .03 + g, .02, hex, s * .62, 1.43, -3.905)); slot.push(rbox(.03 + g, .06 + g, .18 + g, .02, hex, s * 1.225, 2.6, 2.42)); };
  for (const s of [-1, 1]) { lens(BLUE, glass, s, 0); if (!far) matte.push(cyl(.115, .115, .03, 0x15171a, 12, s * 1.06, 2.865, 3.74)); }
  const joints = {}; for (const [n, s] of [['blueL', -1], ['blueR', 1]]) {
    const a = []; lens(LIT, a, s, .008); if (!far) a.push(box(.5, .05, .262, 0xbfd4ff, s * .61, barY + .025, barZ)); const h = Mesh(k), c = [[0, 0], [1, 0], [1, 1], [0, 1]], hx = (x, y, z, r, q = r) => h.quad([x - r, y - q, z], [x + r, y - q, z], [x + r, y + q, z], [x - r, y + q, z], 0xffffff, [0, 0, -1], c), hz = (x, y, z, r, q = r) => h.quad([x, y - q, z - r], [x, y - q, z + r], [x, y + q, z + r], [x, y + q, z - r], 0xffffff, [s, 0, 0], c);
    hx(s * .61, barY + .02, barZ - .15, .95, .62); hz(s * .93, barY + .02, barZ, .6); hx(s * 1.06, 2.93, 3.86, .5); hz(s * 1.18, 2.93, 3.74, .5); if (!far) hx(s * .62, 1.43, -3.96, .22);
    joints[n] = { at: [0, 0, 0], parts: { signal: a }, extra: [{ geo: h.geo(), mat: halo(k) }] };
  }
  const stop = [box(.15, .13, .012, 0xe00600, -.88, .72, B1 + .042), box(.15, .13, .012, 0xe00600, .88, .72, B1 + .042)]; if (!far) joints.brake = { parts: { signal: stop } };
  // the lit FIRE box on the roof
  const box2 = (z, d) => put(k.card(.52, .125), { at: [0, barY + .03, z], rot: [0, d, 0] }), sign = decal(k.merge([box2(barZ - .123, Math.PI), box2(barZ + .123, 0)]), 512, 124, (c, w, h) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, w, h); c.fillStyle = '#c0141a'; c.font = `700 122px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '26px'; c.fillText('FIRE', w / 2 + 13, h / 2 + 7); }, { glow: 1, key: 'fire_engine-roof' });

  // ================= wheels
  if (far) for (const [z, d] of [[FA, 0], [RA, 1]]) { const w = axle(k, d, true); for (const n of ['matte', 'paint']) P[n].push(...put(w[n], { at: [0, WR, z] })); }
  else { joints.front = { at: [0, WR, FA], parts: axle(k, 0, false) }; joints.rear = { at: [0, WR, RA], parts: axle(k, 1, false) }; }

  paint.push(chk.geo()); metal.push(alu.geo()); matte.push(blk.geo());
  // road dirt low down
  for (const g of paint) if (!far) k.shade(g, (x, y, z, c) => { if (y < .95) c.multiplyScalar(.8 + .2 * clamp((y - .4) / .55, 0, 1)); });
  return {
    parts: P, extra: [decal(art.geo(), SW, SH, sheet(k), { clear: 1, key: 'fire_engine-sheet', rough: .45 }), sign], joints,
    animate(J, t, s) {
      const on = p => { const q = ((t / .84 + p) % 1 + 1) % 1; return s.siren && (q < .17 || (q > .25 && q < .42)) ? 1 : 1e-4; }; J.blueL.scale.setScalar(on(0)); J.blueR.scale.setScalar(on(.5));
      if (J.brake) J.brake.scale.setScalar((s.brake || 0) > .05 ? 1 : 1e-4); if (J.front) J.front.rotation.x = J.rear.rotation.x = -(s.roll ?? (s.speed || 0) * t / WR);
    },
  };
}
