// K6 "Jubilee" kiosk, 1935. Each side is drawn once facing +z and turned to its place; mouldings are real profiles swept round the openings.
export const meta = {
  id: 'k6', name: 'K6 telephone box',
  about: 'Sir Giles Gilbert Scott designed the K6 in 1935 to mark the Silver Jubilee of King George V.',
  kind: 'street',
};

const RED = 0xb0121b, INNER = 0x8c1018, GOLD = 0xd6a23c;
const H = .45;                       // half the width of the box
const SPRING = 2.115, R = .7856, CY = SPRING - Math.sqrt(R * R - 2 * H * H);  // sail dome: one sphere over a square plan
const EDGE = Math.sqrt(R * R - H * H);                                      // radius of the arch on each face
const GX = .302, GY0 = .385, GY1 = 1.818, MX = .206, ROWS = 8, PANE = (GY1 - GY0) / ROWS;
const SERIF = "'Trajan Pro', Palatino, 'Palatino Linotype', 'Book Antiqua', Georgia, 'Times New Roman', serif";

/** Collects triangles with their own normals and tones. */
function mesher(k, hex) {
  const P = [], N = [], C = [], base = new k.THREE.Color(hex);
  const tri = (v, n, t) => {
    const [a, b, c] = v, u = [0, 1, 2].map(i => b[i] - a[i]), w = [0, 1, 2].map(i => c[i] - a[i]);
    const f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (Math.hypot(...f) < 1e-10) return;
    const m = [0, 1, 2].map(i => n[0][i] + n[1][i] + n[2][i]), o = f[0] * m[0] + f[1] * m[1] + f[2] * m[2] < 0 ? [0, 2, 1] : [0, 1, 2];
    for (const i of o) { P.push(...v[i]); N.push(...n[i]); C.push(base.r * t[i], base.g * t[i], base.b * t[i]); }
  };
  const quad = (v, n, t = [1, 1, 1, 1]) => { if (typeof n[0] === 'number') n = [n, n, n, n]; tri([v[0], v[1], v[2]], [n[0], n[1], n[2]], [t[0], t[1], t[2]]); tri([v[0], v[2], v[3]], [n[0], n[2], n[3]], [t[0], t[2], t[3]]); };
  const done = () => { const g = new k.THREE.BufferGeometry(), F = k.THREE.Float32BufferAttribute; g.setAttribute('position', new F(P, 3)); g.setAttribute('normal', new F(N, 3)); g.setAttribute('uv', new F(new Float32Array(P.length / 3 * 2), 2)); g.setAttribute('color', new F(C, 3)); return g; };
  return { quad, done };
}
/** Normals of a moulding profile [[inset, z, tone]...], rounded where the bend is gentle. */
function profileNormals(prof) {
  const seg = []; for (let i = 0; i < prof.length - 1; i++) { const du = prof[i + 1][0] - prof[i][0], dz = prof[i + 1][1] - prof[i][1], l = Math.hypot(du, dz); seg.push([-dz / l, du / l]); }
  const join = (a, b) => { if (!b || a[0] * b[0] + a[1] * b[1] < .6) return a; const l = Math.hypot(a[0] + b[0], a[1] + b[1]); return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; };
  return seg.map((s, i) => [join(s, seg[i - 1]), join(s, seg[i + 1])]);
}
/** Sweeps a profile along a path of {p:[x,y], m:[mitre x,y], n0, n1}: n0 and n1 are the in-plane directions of the runs before and after the point. */
function sweep(M, path, prof) {
  const NN = profileNormals(prof);
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1], na = a.n1, nb = b.n0;
    for (let j = 0; j < prof.length - 1; j++) {
      const [u, z, t = 1] = prof[j], [v, w, s = 1] = prof[j + 1], at = (q, d, h) => [q.p[0] + q.m[0] * d, q.p[1] + q.m[1] * d, h], nn = (n, e) => [n[0] * e[0], n[1] * e[0], e[1]];
      M.quad([at(a, u, z), at(b, u, z), at(b, v, w), at(a, v, w)], [nn(na, NN[j][0]), nn(nb, NN[j][0]), nn(nb, NN[j][1]), nn(na, NN[j][1])], [t, t, s, s]);
    }
  }
}
const corner = (x, y, n0, n1) => ({ p: [x, y], m: [n0[0] + n1[0], n0[1] + n1[1]], n0, n1 });
const L = [1, 0], T = [0, -1], Rt = [-1, 0], B = [0, 1];
const ring = (x, y0, y1) => [corner(-x, y0, B, L), corner(-x, y1, L, T), corner(x, y1, T, Rt), corner(x, y0, Rt, B), corner(-x, y0, B, L)];
const end = (x, y, n) => ({ p: [x, y], m: n, n0: n, n1: n });
/** Mouldings that run right round the box: profile [[half width, y, tone]...] from the bottom up. */
function belt(M, prof) {
  const seg = prof.slice(1).map((q, i) => { const a = prof[i], dr = q[0] - a[0], dy = q[1] - a[1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; });
  for (let j = 0; j < prof.length - 1; j++) for (let s = 0; s < 4; s++) { const c = [1, 0, -1, 0][s], d = [0, 1, 0, -1][s], f = (r, y, e) => [c * r - d * r * e, y, d * r + c * r * e], [r0, y0, t0 = 1] = prof[j], [r1, y1, t1 = 1] = prof[j + 1], n = [c * seg[j][0], seg[j][1], d * seg[j][0]]; M.quad([f(r0, y0, -1), f(r0, y0, 1), f(r1, y1, 1), f(r1, y1, -1)], n, [t0, t0, t1, t1]); }
}

const signKey = (k, geo) => k.decal(geo, 1024, 160, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d9d5c4'); g.addColorStop(.2, '#f1eee0'); g.addColorStop(.8, '#efebdb'); g.addColorStop(1, '#d6d0bc'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#15130f'; c.font = `600 116px ${SERIF}`; c.textBaseline = 'alphabetic'; c.textAlign = 'center';
  const s = 'TELEPHONE', ws = [...s].map(q => c.measureText(q).width), tot = ws.reduce((a, b) => a + b, 0), gap = Math.max(4, (w * .87 - tot) / (s.length - 1)), sc = Math.min(1, w * .87 / (tot + gap * (s.length - 1)));
  c.save(); c.translate(w / 2, h / 2 + 40); c.scale(sc, 1); let x = -(tot + gap * (s.length - 1)) / 2; for (let i = 0; i < s.length; i++) { c.fillText(s[i], x + ws[i] / 2, 0); x += ws[i] + gap; } c.restore();
  const e = c.createLinearGradient(0, 0, 0, 14); e.addColorStop(0, 'rgba(40,20,10,.55)'); e.addColorStop(1, 'rgba(40,20,10,0)'); c.fillStyle = e; c.fillRect(0, 0, w, 14);
}, { glow: .95, key: 'k6-sign', rough: .22 });

/** One picture holds the backboard and the phone's face. */
const ATLAS = { board: [0, 0, 512, 1024], face: [512, 0, 360, 560] };
function atlasCard(k, w, h, name, x, y, z, ry = 0) { const g = k.card(w, h, 0, 0, 0), [ax, ay, aw, ah] = ATLAS[name], uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (ax + uv.getX(i) * aw) / 1024, 1 - (ay + (1 - uv.getY(i)) * ah) / 1024); return k.put(g, { at: [x, y, z], rot: [0, ry, 0] }); }
function drawInside(c, k) {
  const F = k.FONT, txt = (s, x, y, size, col, w = 600, al = 'center') => { c.font = `${w} ${size}px ${F}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  c.fillStyle = '#1b1c1e'; c.fillRect(0, 0, 1024, 1024);
  { const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, '#8d8168'); g.addColorStop(.28, '#665e50'); g.addColorStop(.6, '#454241'); g.addColorStop(1, '#1f1e20'); c.fillStyle = g; c.fillRect(0, 0, 512, 1024); }
  { const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, '#96161c'); g.addColorStop(.4, '#7d1217'); g.addColorStop(.78, '#5c0d11'); g.addColorStop(1, '#3a090b'); c.fillStyle = g; c.fillRect(900, 0, 124, 1024); }
  // notices in their frames
  c.fillStyle = '#8b8d8c'; c.fillRect(36, 40, 440, 214); c.fillStyle = '#f2efe4'; c.fillRect(46, 50, 420, 194); c.fillStyle = '#b3141d'; c.fillRect(46, 50, 420, 56); txt('EMERGENCY', 256, 80, 42, '#fff', 700); txt('999', 154, 176, 104, '#b3141d', 700); txt('Fire  Police', 352, 152, 30, '#222'); txt('Ambulance', 352, 190, 30, '#222'); txt('calls are free', 352, 224, 21, '#555', 400);
  c.fillStyle = '#8b8d8c'; c.fillRect(36, 282, 128, 196); c.fillStyle = '#e9e4d2'; c.fillRect(43, 289, 114, 182); txt('HOW TO', 100, 310, 19, '#1d3a5c', 700); txt('CALL', 100, 332, 19, '#1d3a5c', 700); c.fillStyle = '#55595c'; for (let i = 0; i < 9; i++) c.fillRect(54, 352 + i * 12, 60 + k.hash(i, 2) * 32, 4);
  c.fillStyle = '#8b8d8c'; c.fillRect(356, 282, 120, 196); c.fillStyle = '#dfe6e6'; c.fillRect(363, 289, 106, 182); txt('LOCAL MAP', 416, 306, 17, '#333', 700); c.strokeStyle = '#a9b2ad'; c.lineWidth = 5; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(368 + i * 15, 322); c.lineTo(372 + i * 14 + k.hash(i, 5) * 14, 462); c.stroke(); c.beginPath(); c.moveTo(367, 330 + i * 21); c.lineTo(465, 326 + i * 20 + k.hash(i, 7) * 12); c.stroke(); } c.strokeStyle = '#7fa9c4'; c.lineWidth = 11; c.beginPath(); c.moveTo(367, 440); c.quadraticCurveTo(410, 392, 465, 424); c.stroke();
  // phone face, brushed steel
  const [x0, y0, w, h] = ATLAS.face; for (let y = 0; y < h; y++) { const v = 150 + k.hash(y, 1) * 22 + 22 * Math.sin(y / h * 3.1); c.fillStyle = `rgb(${v | 0},${v + 3 | 0},${v + 6 | 0})`; c.fillRect(x0, y0 + y, w, 1); }
  c.fillStyle = '#15171a'; c.fillRect(x0 + 118, y0 + 26, 218, 74); c.fillStyle = '#93a878'; c.fillRect(x0 + 130, y0 + 38, 194, 50); txt('INSERT COINS', x0 + 227, y0 + 64, 23, '#26331c', 700);
  for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) { const X = x0 + 124 + q * 58, Y = y0 + 126 + r * 56; c.fillStyle = '#4c5053'; c.fillRect(X - 2, Y - 2, 50, 48); c.fillStyle = '#e2e4e2'; c.fillRect(X, Y, 45, 42); txt('123456789*0#'[r * 3 + q], X + 23, Y + 23, 32, '#17191b', 700); }
  c.fillStyle = '#17191b'; c.fillRect(x0 + 312, y0 + 130, 12, 64); txt('COINS', x0 + 318, y0 + 212, 14, '#222', 700); c.fillStyle = '#2558a0'; c.fillRect(x0 + 118, y0 + 366, 218, 32); txt('999 CALLS FREE', x0 + 227, y0 + 383, 21, '#fff', 700);
  c.fillStyle = '#0e0f10'; c.fillRect(x0 + 190, y0 + 430, 120, 84); c.fillStyle = '#5d6265'; c.fillRect(x0 + 198, y0 + 438, 104, 62); txt('RETURNED COINS', x0 + 250, y0 + 532, 14, '#222', 700);
}

export function build(k, detail) {
  return make(k, !!detail);
}

const SIDES = [Math.PI, Math.PI / 2, 0, -Math.PI / 2];              // door (-z), +x, back (+z), -x
const turn = (k, g, a) => k.put(g, { rot: [0, a, 0] });
/** Rain dirt at the foot, a little fading on top. */
const weather = (k, g) => k.shade(g, (x, y, z, c) => { const d = Math.max(0, 1 - y / .5); c.multiplyScalar(1 - .42 * d * d); if (d > 0) { c.r += .012 * d; c.g += .009 * d; c.b += .005 * d; } });
const domeY = (x, z) => CY + Math.sqrt(R * R - x * x - z * z);

function dome(k, n, hex, h = H - .012) {
  const M = mesher(k, hex), at = (i, j) => { const x = -h + 2 * h * i / n, z = -h + 2 * h * j / n, y = domeY(x, z), t = .8 + .2 * Math.min(1, (h - Math.max(Math.abs(x), Math.abs(z))) / .07); return { v: [x, y, z], n: [x / R, (y - CY) / R, z / R], t }; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; M.quad(q.map(p => p.v), q.map(p => p.n), q.map(p => p.t)); }
  return M.done();
}
const archPath = (n, half = H + .008) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.asin(half / EDGE) * (1 - 2 * i / n), d = [Math.sin(a), Math.cos(a)]; return end(-d[0] * EDGE, CY + d[1] * EDGE, [d[0], -d[1]]); });

/** The arched rim: every line of the profile runs until it meets the same line of the next side, so the corners mitre cleanly. */
function rim(M, prof, n) {
  const NN = profileNormals(prof), at = ([u, z], i) => { const q = EDGE - u, a = Math.asin(z / q) * (2 * i / n - 1); return [Math.sin(a) * q, Math.max(CY + Math.cos(a) * q, SPRING + .004), z, a]; }, nn = (a, e) => [-Math.sin(a) * e[0], -Math.cos(a) * e[0], e[1]];
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) { const [, , t = 1] = prof[j], [, , s = 1] = prof[j + 1], A = at(prof[j], i), B = at(prof[j], i + 1), C = at(prof[j + 1], i + 1), D = at(prof[j + 1], i); M.quad([A, B, C, D].map(q => q.slice(0, 3)), [nn(A[3], NN[j][0]), nn(B[3], NN[j][0]), nn(C[3], NN[j][1]), nn(D[3], NN[j][1])], [t, t, s, s]); }
}

function crown(k) {
  const z = .444, q = 1.12, y = 2.129, g = [], M = mesher(k, GOLD);
  const pearl = (r, X, Y, Z, sx = 1) => { const o = new k.THREE.OctahedronGeometry(r); o.scale(sx, 1, .8); g.push(k.paint(o, GOLD, X * q, y + Y * q, z + Z)); };
  // raised tablet with sloping sides and no back
  const tab = (w, h, d, X, Y, e = .0016) => { const a = w / 2 * q, b = h / 2 * q, x = X * q, v = y + Y * q, f = z + d, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]], O = c.map(([m, n]) => [x + m * a, v + n * b, z]), I = c.map(([m, n]) => [x + m * (a - e), v + n * (b - e), f]); M.quad(I, [0, 0, 1]); for (let i = 0; i < 4; i++) { const n = [[0, -.9, .5], [.9, 0, .5], [0, .9, .5], [-.9, 0, .5]][i]; M.quad([O[i], O[(i + 1) % 4], I[(i + 1) % 4], I[i]], n, [.55, .55, 1, 1]); } };
  tab(.092, .006, .015, 0, .004); tab(.084, .010, .010, 0, .011); tab(.092, .006, .015, 0, .018); for (const x of [-.028, 0, .028]) pearl(.005, x, .011, .011, 1.5);
  for (const x of [-.040, 0, .040]) { tab(.007, .022, .013, x, .031); tab(.018, .007, .012, x, .032); }
  for (const x of [-.020, .020]) { pearl(.011, x, .030, .009, .55); pearl(.005, x, .027, .009, 1.9); }
  const arm = (p, n) => g.push(k.tube(p.map(([X, Y, Z]) => [X * q, y + Y * q, z + Z]), .0050, GOLD, n, 4));
  for (const e of [-1, 1]) { arm([[e * .040, .036, .004], [e * .052, .055, .005], [e * .044, .076, .007], [e * .022, .087, .009], [0, .084, .010]], 8); for (const [X, Y] of [[.053, .056], [.046, .075], [.027, .088]]) pearl(.0066, e * X, Y, .010); }
  arm([[0, .036, .010], [0, .06, .015], [0, .084, .010]], 3);
  g.push(k.paint(new k.THREE.SphereGeometry(.0098, 6, 5), GOLD, 0, y + .094 * q, z + .009)); tab(.006, .018, .012, 0, .108); tab(.016, .006, .011, 0, .109);
  const cap = new k.THREE.SphereGeometry(1, 8, 4); cap.scale(.050, .038, .008); return { gold: [...g, M.done()], cap: k.paint(cap, RED, 0, y + .046 * q, z) };
}

/** lo: the same box for a distance, with plain profiles, flat glazing bars and only the big things inside. */
function make(k, lo) {
  const lining = [], paint = [], gold = [], signs = [], inside = [], metal = [], matte = [], plain = [], glow = [];
  // ----- mouldings: flat margin, two reeds, a step down to the door
  const ARCH = [[0, .450], [.013, .450], [.015, .444, .55], [.018, .444, .5], [.021, .4490], [.027, .4515, 1.06], [.033, .4490], [.036, .442, .5], [.039, .441, .5], [.042, .4460], [.048, .4485, 1.06], [.054, .4460], [.057, .439, .5], [.060, .438, .5], [.063, .4420], [.069, .4440, 1.06], [.075, .4410], [.078, .433, .45], [.080, .422, .22], [.084, .421, .16]];
  const LEAF = [[0, .421, .2], [0, .427, .75], [.002, .429], [.031, .429], [.034, .4275, 1.05], [.037, .423, .85], [.040, .419, .8], [.044, .417, .75], [.044, .385, .6]];
  const BLANK = [[0, .421, .2], [0, .427, .75], [.002, .429], [.050, .429], [.054, .4275, 1.05], [.058, .421, .7], [.064, .418, .7], [.070, .421, .95], [.078, .421]];
  const FASCIA = [[0, .450], [.004, .4505], [.006, .456, 1.05], [.009, .4585, 1.05], [.014, .4585], [.017, .455, .8], [.019, .449, .6], [.023, .449, .7], [.027, .446, .8], [.030, .438, .45]];
  if (lo) { ARCH.splice(1, 99, [.036, .4495], [.042, .443, .6], [.075, .441], [.084, .421, .2]); LEAF.splice(1, 99, [.002, .429], [.037, .424, .85], [.044, .385, .5]); BLANK.splice(1, 99, [.002, .429], [.054, .427], [.064, .419, .6], [.078, .421]); FASCIA.splice(1, 99, [.012, .4585], [.019, .449, .6], [.030, .438, .45]); }
  const RIM = lo ? [[-.013, .436, .8], [-.013, .460], [.012, .459], [.018, .453, .6], [.033, .444, .7]] : [[-.013, .436, .8], [-.013, .457], [-.007, .462, 1.05], [.008, .462], [.012, .453, .5], [.015, .453, .55], [.021, .4575, 1.05], [.029, .454], [.033, .444, .6]];
  const BAR = lo ? [[-.009, .418], [.009, .418]] : [[-.009, .392, .7], [-.009, .411, .8], [-.0045, .419], [.0045, .419], [.009, .411, .8], [.009, .392, .7]], BARH = BAR.map(([u, z, t]) => [u, z - (z > .4 ? lo ? .0002 : .0012 : 0), t]);

  SIDES.forEach((a, s) => {
    const M = mesher(k, RED), W = mesher(k, INNER), n = [0, 0, -1], face = [0, 0, 1], blank = s === 2, zb = lo ? .4165 : .392;
    // the moulded surround stands on the sill and runs over the head
    sweep(M, [end(-.43, .11, L), corner(-.43, 1.945, L, T), corner(.43, 1.945, T, Rt), end(.43, .11, Rt)], ARCH);
    M.quad([[-.346, .11, .421], [.346, .11, .421], [.346, .125, .421], [-.346, .125, .421]], face, [.3, .3, .25, .25]);
    if (blank) { sweep(M, ring(.346, .125, 1.861), BLANK); M.quad([[-.268, .203, .421], [.268, .203, .421], [.268, 1.783, .421], [-.268, 1.783, .421]], face); }
    else {
      M.quad([[-.346, .127, .429], [.346, .127, .429], [.346, .3415, .429], [-.346, .3415, .429]], face);
      sweep(M, ring(.346, .341, 1.862), LEAF);
      for (const x of [-MX, MX]) { sweep(M, [end(x, GY0, L), end(x, GY1, L)], BAR); W.quad([[x - .009, GY0, zb], [x + .009, GY0, zb], [x + .009, GY1, zb], [x - .009, GY1, zb]], n, [.5, .5, .7, .7]); }
      for (let r = 1; r < ROWS; r++) { const y = GY0 + r * PANE; sweep(M, [end(-GX, y, B), end(GX, y, B)], BARH); W.quad([[-GX, y - .009, zb + .0005], [GX, y - .009, zb + .0005], [GX, y + .009, zb + .0005], [-GX, y + .009, zb + .0005]], n, [.6, .6, .6, .6]); }
      // panes, each set a hair out of true so that they catch the light one by one
      const G = mesher(k, 0x92a6a6), xs = [-GX, -MX, MX, GX];
      if (lo) G.quad([[-GX, GY0, .404], [GX, GY0, .404], [GX, GY1, .404], [-GX, GY1, .404]], face); else for (let r = 0; r < ROWS; r++) for (let q = 0; q < 3; q++) { const y = GY0 + r * PANE, i = s * 40 + r * 3 + q, nx = (k.hash(i, 1) - .5) * .035, ny = (k.hash(i, 2) - .5) * .035; G.quad([[xs[q], y, .404], [xs[q + 1], y, .404], [xs[q + 1], y + PANE, .404], [xs[q], y + PANE, .404]], [nx, ny, 1]); }
      inside.push(turn(k, G.done(), a));
      // the wall seen from within
      const q = (x0, y0, x1, y1) => W.quad([[x0, y0, .385], [x1, y0, .385], [x1, y1, .385], [x0, y1, .385]], n, [y0 < 1 ? .3 : .75, y0 < 1 ? .3 : .75, y1 > 1 ? .8 : .35, y1 > 1 ? .8 : .35]); q(-.40, .06, -GX, 1.95); q(GX, .06, .40, 1.95); q(-GX, .06, GX, GY0); q(-GX, GY1, GX, 1.95); const wg = W.done(), wp = wg.attributes.position, uv = wg.attributes.uv; for (let i = 0; i < wp.count; i++) uv.setXY(i, 960 / 1024, wp.getY(i) / 2); wg.deleteAttribute('color'); wg.setAttribute('color', new k.THREE.Float32BufferAttribute(new Float32Array(wp.count * 3).fill(1), 3)); lining.push(turn(k, wg, a));
    }
    // fascia with the lit sign, plain blocks at each end
    const x = .372, y0 = 1.945, y1 = SPRING; sweep(M, ring(x, y0, y1), FASCIA);
    for (const e of [-1, 1]) M.quad([[e * x, y0, .45], [e * .43, y0, .45], [e * .43, y1, .45], [e * x, y1, .45]], face);
    signs.push(turn(k, k.card((x - .030) * 2, y1 - y0 - .06, 0, (y0 + y1) / 2, .440), a));
    // tympanum and its arched rim
    const N = lo ? 6 : 14, pts = archPath(N); rim(M, RIM, N); for (let i = 0; i < N; i++) { const d = lo ? .006 : .03, p = q => [q.p[0] + q.m[0] * d, Math.max(q.p[1] + q.m[1] * d, lo ? SPRING - .009 : 0), .444], A = p(pts[i]), C = p(pts[i + 1]); if (A[1] > SPRING - .01 || C[1] > SPRING - .01) M.quad([[A[0], SPRING - .012, .444], [C[0], SPRING - .012, .444], C, A], face, [.86, .86, .8, .8]); }
    paint.push(turn(k, M.done(), a));
    if (lo) { const o = [[-.045, 0], [.045, 0], [.05, .03], [.058, .06], [.046, .085], [.012, .098], [.012, .13], [-.012, .13], [-.012, .098], [-.046, .085], [-.058, .06], [-.05, .03]]; const g = new k.THREE.ShapeGeometry(new k.THREE.Shape(o.map(q => new k.THREE.Vector2(q[0], q[1] + 2.127)))).toNonIndexed(); g.translate(0, 0, .448); gold.push(turn(k, k.paint(g, 0xb8862f), a)); return; }
    const c = crown(k); gold.push(turn(k, k.merge(c.gold), a)); paint.push(turn(k, c.cap, a));
  });
  // ----- rounded corners, belts and roof
  const E = mesher(k, RED), r = .02, S = lo ? 1 : 4;
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let i = 0; i < S; i++) { const f = j => { const a = j / S * Math.PI / 2; return [Math.cos(a) * sx, 0, Math.sin(a) * sz]; }, n = f(i), m = f(i + 1), at = (q, y) => [sx * .43 + q[0] * r, y, sz * .43 + q[2] * r]; E.quad([at(n, .11), at(m, .11), at(m, SPRING + .005), at(n, SPRING + .005)], [n, m, m, n]); }
  belt(E, lo ? [[.466, .035, .6], [.466, .09], [.452, .11, .8], [.40, .112, .7]] : [[.466, .035, .6], [.466, .088], [.463, .092, 1.06], [.455, .098], [.452, .106, .8], [.452, .112, .8], [.40, .112, .7]]);
  belt(E, lo ? [[.449, SPRING - .006, .5], [.4585, SPRING + .002, 1.05], [.443, SPRING + .014, .9]] : [[.449, SPRING - .006, .5], [.4545, SPRING - .003, .8], [.4585, SPRING + .002, 1.05], [.4585, SPRING + .008, 1.05], [.455, SPRING + .012], [.443, SPRING + .014, .9]]);
  paint.push(E.done(), dome(k, lo ? 6 : 14, RED));
  const F = mesher(k, 0x55524c); belt(F, lo ? [[.482, 0, .7], [.480, .034], [.45, .037, .7]] : [[.482, 0, .7], [.482, .028], [.476, .036], [.45, .037, .7]]); plain.push(F.done(), k.box(.80, .02, .80, 0x6d6a62, 0, .055, 0));

  // ----- door furniture: hinges on one side, a pull on the other
  const door = -.4295; if (lo) metal.push(k.box(.018, .16, .012, 0xb9bcbc, -.327, 1.095, door - .034)); else metal.push(k.rod([-.327, 1.02, door - .034], [-.327, 1.17, door - .034], .0075, 0xb9bcbc), ...[1.03, 1.16].map(y => k.rod([-.327, y, door], [-.327, y, door - .034], .006, 0xa9acac, .006, 6)), k.box(.026, .20, .004, 0xa4a7a6, -.327, 1.095, door - .001));
  if (!lo) for (const y of [.34, 1.02, 1.70]) paint.push(k.lathe([[0, -.046], [.008, -.036], [.008, .036], [0, .046]], 0x9a0f17, 7, .348, y, -.434));
  // ----- within: ceiling and lamp, backboard, shelf and telephone
  glow.push(k.box(.80, .015, .80, 0x8c7c5e, 0, 1.940, 0)); glow.push(k.cyl(.085, .105, .035, 0xffe3b0, lo ? 6 : 12, 0, 1.918, 0));
  matte.push(k.box(.70, 1.86, .02, 0x202124, 0, 1.01, .392)); for (const e of [-1, 1]) paint.push(k.box(.055, 1.86, .03, INNER, e * .374, 1.01, .388));
  const atlas = [...lining, atlasCard(k, .66, 1.32, 'board', 0, 1.27, .380, Math.PI)];
  const px = .0, py = 1.215, pz = .315; metal.push(lo ? k.box(.27, .42, .125, 0x8f9496, px, py, pz) : k.put(k.plate([[-.135, -.21], [.135, -.21], [.135, .21], [-.135, .21]], .125, 0x8f9496, [], .012), { at: [px, py, pz] })); atlas.push(atlasCard(k, .25, .39, 'face', px, py, pz - .064, Math.PI));
  matte.push(k.box(.62, .022, .17, 0x17181a, 0, .915, .30), k.box(.62, .035, .012, 0x2a2b2d, 0, .905, .215));
  if (!lo) for (const e of [-1, 1]) matte.push(k.box(.018, .12, .13, 0x17181a, e * .25, .85, .32));
  if (!lo) metal.push(k.box(.055, .05, .012, 0x6b7072, .095, 1.375, pz - .066));
  // handset hanging at the caller's left, on its steel cord
  const hx = .096, hz = pz - .098; if (lo) matte.push(k.box(.034, .3, .04, 0x111214, hx, 1.25, hz)); else matte.push(k.body([{ at: [hx, 1.100, hz + .012], r: [.019, .017] }, { at: [hx, 1.135, hz], r: [.017, .013] }, { at: [hx, 1.21, hz - .008], r: [.014, .012] }, { at: [hx, 1.29, hz - .008], r: [.014, .012] }, { at: [hx, 1.36, hz], r: [.017, .013] }, { at: [hx, 1.395, hz + .012], r: [.019, .017] }], 0x111214, 9), k.cyl(.027, .023, .026, 0x111214, 12, hx, 1.385, hz + .012, Math.PI / 2), k.cyl(.027, .023, .026, 0x111214, 12, hx, 1.110, hz + .012, Math.PI / 2));
  if (!lo) metal.push(k.tube([[hx, 1.09, hz + .01], [hx + .012, .99, hz - .01], [hx + .06, .945, hz - .005], [hx + .11, .99, hz + .03], [hx + .085, 1.07, pz], [hx + .03, 1.09, pz]], .0052, 0x9a9e9f, 22, 5));

  return {
    parts: { paint: paint.map(g => weather(k, g)), gold, clear: inside, metal, matte, plain, glow },
    extra: [signKey(k, k.merge(signs)), k.decal(k.merge(atlas), 1024, 1024, c => drawInside(c, k), { glow: .8, key: 'k6-inside', rough: .4 }), lo ? [] : k.decal(k.card(.044, .022, -.327, 1.222, door - .0015, 0, Math.PI), 128, 64, (c, w, h) => { c.fillStyle = '#c9a552'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6d5320'; c.lineWidth = 4; c.strokeRect(5, 5, w - 10, h - 10); c.font = `700 38px ${k.FONT}`; c.fillStyle = '#33240a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PULL', w / 2, h / 2 + 2); }, { key: 'k6-pull', rough: .35 })],
  };
}
