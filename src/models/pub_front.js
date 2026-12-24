// Pub front set, to hang on any pub wall: wrought-iron bracket with a swinging painted sign, two brimming flower baskets and a brass carriage lamp.
// The wall is the plane z=0; everything sticks out towards -z.
export const meta = {
  id: 'pub_front', name: 'Pub sign and hanging baskets',
  about: 'In 1393 Richard II made ale sellers hang out a sign, so that the official ale tasters could find them.',
  kind: 'street',
};

const PI = Math.PI, TAU = PI * 2, IRON = 0x17191b, BRASS = 0xc9983f, GILT = 0xe8b94e, GREEN = 0x123528;
const ARM = 4.24, MID = .64;                                   // height of the bracket arm; how far out the sign's middle hangs
const W = .84, HS = .9, RISE = .1, NOTCH = .08, EDGE = .036;   // sign board: width, shoulder height, arch rise, shoulder step, frame width

// ---------- the painted sign
function paintSign(c, w, h) {
  const gold = (y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#fff0b0'); g.addColorStop(.45, '#f3c752'); g.addColorStop(.55, '#d99a2b'); g.addColorStop(1, '#f7d675'); return g; };
  const disc = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const line = (col, lw, ...p) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  c.lineCap = c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const bg = c.createRadialGradient(w / 2, h * .45, 60, w / 2, h * .45, h * .62); bg.addColorStop(0, '#8c1a22'); bg.addColorStop(1, '#56090f'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
  const word = (s, y, size, wide) => { // gold leaf letters with a blocked shadow, squeezed or stretched to an exact width
    c.font = `900 ${size}px Georgia, 'Times New Roman', serif`; const m = c.measureText(s).width; c.save(); c.translate(w / 2, y); c.scale(wide / m, 1);
    for (let i = 7; i > 0; i--) { c.fillStyle = '#1d0406'; c.fillText(s, i, i); } c.lineWidth = 5; c.strokeStyle = '#2a0608'; c.strokeText(s, 0, 0); c.fillStyle = gold(-size * .7, 0); c.fillText(s, 0, 0); c.restore();
  };
  word('THE', 82, 66, 150); for (const s of [-1, 1]) { line('#e5b244', 5, [w / 2 + s * 108, 60], [w / 2 + s * 178, 60]); disc(w / 2 + s * 192, 60, 7, '#e5b244'); }
  word('CROWN', 236, 168, 596); word('& PEDAL', h - 54, 150, 610);

  // picture: morning over the river, a bicycle wearing the crown
  const X0 = 44, X1 = w - 44, Y0 = 268, Y1 = h - 196, R = 26, frame = () => { c.beginPath(); c.roundRect(X0, Y0, X1 - X0, Y1 - Y0, R); };
  c.save(); frame(); c.clip();
  const sky = c.createLinearGradient(0, Y0, 0, Y1); sky.addColorStop(0, '#6fb1cf'); sky.addColorStop(.5, '#cfe3d6'); sky.addColorStop(.78, '#fbe3a6'); c.fillStyle = sky; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  const cx = w / 2, by = Y1 - 142; c.save(); c.translate(cx, by - 130); for (let i = 0; i < 24; i += 2) { c.fillStyle = 'rgba(255,240,180,.42)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 520, i / 24 * TAU, (i + 1) / 24 * TAU); c.fill(); } c.restore();
  for (const [x, y, s] of [[130, Y0 + 52, 1], [630, Y0 + 74, 1.15], [560, Y0 + 40, .7]]) for (const [a, b, r] of [[-34, 6, 17], [-12, -4, 24], [16, 0, 21], [38, 8, 14]]) disc(x + a * s, y + b * s, r * s, 'rgba(255,252,240,.9)');
  c.fillStyle = '#7f9fa6'; const g = Y1 - 74; // skyline: a dome on one side, the clock tower on the other
  c.fillRect(X0, g - 34, X1 - X0, 40); for (const [x, ww, hh] of [[60, 46, 52], [250, 40, 48], [470, 60, 50], [540, 34, 64], [684, 50, 56]]) c.fillRect(x, g - hh, ww, hh);
  c.fillRect(128, g - 96, 92, 96); c.beginPath(); c.arc(174, g - 96, 40, PI, 0); c.fill(); c.fillRect(167, g - 158, 14, 30); c.fillRect(172, g - 176, 4, 24);
  c.fillRect(612, g - 150, 34, 150); c.beginPath(); c.moveTo(608, g - 150); c.lineTo(629, g - 212); c.lineTo(650, g - 150); c.fill(); disc(629, g - 130, 12, '#f6edcf');
  for (let i = 0; i < 30; i++) disc(X0 + i * 24, g + 4 + (i * 7 % 5) * 2, 21, i % 3 ? '#4f7f3e' : '#3f6d35');
  c.fillStyle = '#8fae57'; c.fillRect(X0, g + 14, X1 - X0, 200); c.fillStyle = '#c9b184'; c.fillRect(X0, Y1 - 46, X1 - X0, 60); line('#a88f62', 4, [X0, Y1 - 46], [X1, Y1 - 46]);

  // the bicycle, an upright black roadster with cream tyres
  const r = 92, A = [cx - 150, by + 18], B = [cx + 156, by + 18], bb = [cx - 14, by + 34], seat = [cx - 58, by - 92], head = [cx + 104, by - 92], K = '#15302a';
  c.fillStyle = 'rgba(60,44,20,.35)'; c.beginPath(); c.ellipse(cx, by + 112, 260, 9, 0, 0, TAU); c.fill();
  for (const [x, y] of [A, B]) { c.strokeStyle = 'rgba(40,40,40,.75)'; c.lineWidth = 2; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } c.lineWidth = 13; c.strokeStyle = '#1b1b1b'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.lineWidth = 4; c.strokeStyle = '#f0dfb4'; c.beginPath(); c.arc(x, y, r - 5, 0, TAU); c.stroke(); disc(x, y, 9, '#1b1b1b'); }
  for (const [lw, col, o] of [[15, '#0c1c18', 0], [10, '#1f6a50', -1], [3, '#7cc3a0', -4]]) { const q = p => [p[0], p[1] + o], hd = [head[0] + 8, head[1] + 34]; line(col, lw, q(A), q(bb), q([seat[0] + 5, seat[1] + 18]), q(A)); line(col, lw, q([seat[0] + 5, seat[1] + 18]), q(head)); line(col, lw, q(bb), q(hd)); line(col, lw, q([head[0] - 4, head[1] - 14]), q(hd), q([B[0] - 14, B[1] - 40]), q(B)); }
  for (const [p, s] of [[A, 1], [B, 1]]) { c.strokeStyle = K; c.lineWidth = 7; c.beginPath(); c.arc(p[0], p[1], r + 13, PI * 1.02, PI * (p === A ? 1.86 : 1.72)); c.stroke(); }
  line('#c9ccc8', 7, [seat[0] + 5, seat[1] + 14], [seat[0] - 1, seat[1] - 10]); c.fillStyle = '#7a4218'; c.beginPath(); c.moveTo(seat[0] - 42, seat[1] - 22); c.quadraticCurveTo(seat[0] - 10, seat[1] - 34, seat[0] + 38, seat[1] - 20); c.quadraticCurveTo(seat[0] + 4, seat[1] - 6, seat[0] - 34, seat[1] - 2); c.closePath(); c.fill();
  c.strokeStyle = '#d5d8d4'; c.lineWidth = 9; c.beginPath(); c.moveTo(head[0] - 4, head[1] - 14); c.lineTo(head[0] - 8, head[1] - 40); c.quadraticCurveTo(head[0] + 48, head[1] - 52, head[0] + 40, head[1] - 22); c.quadraticCurveTo(head[0] + 30, head[1] - 10, head[0] - 4, head[1] - 12); c.stroke(); line('#3a2010', 13, [head[0] + 24, head[1] - 10], [head[0] - 4, head[1] - 9]);
  c.strokeStyle = '#8c6a20'; c.lineWidth = 7; c.beginPath(); c.arc(bb[0], bb[1], 24, 0, TAU); c.stroke(); disc(bb[0], bb[1], 9, '#d8a53a'); line('#8a8f8c', 8, [bb[0] - 22, bb[1] - 34], [bb[0] + 22, bb[1] + 34]); line('#d8a53a', 15, [bb[0] + 6, bb[1] + 38], [bb[0] + 42, bb[1] + 38]); line('#d8a53a', 15, [bb[0] - 42, bb[1] - 38], [bb[0] - 6, bb[1] - 38]);

  // the crown, balanced on the crossbar
  c.save(); c.translate(cx + 22, by - 82); c.scale(1.12, 1.12); const O = '#4a2c06';
  c.fillStyle = '#7a1230'; c.strokeStyle = O; c.lineWidth = 4; c.beginPath(); c.moveTo(-66, -26); c.bezierCurveTo(-92, -96, -34, -122, 0, -104); c.bezierCurveTo(34, -122, 92, -96, 66, -26); c.closePath(); c.fill(); c.stroke();
  for (const [lw, col] of [[17, O], [11, '#f0bf45'], [4, '#fff2bd']]) { c.strokeStyle = col; c.lineWidth = lw; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 66, -30); c.bezierCurveTo(s * 100, -104, s * 34, -128, 0, -104); c.stroke(); } c.beginPath(); c.moveTo(0, -30); c.lineTo(0, -104); c.stroke(); }
  for (const s of [-1, 1]) for (let i = 1; i < 6; i++) { const t = i / 6; disc(s * (66 + Math.sin(t * PI) * 17 - t * t * 40), -34 - t * 74, 4.2, '#fff'); }
  disc(0, -122, 15, O); disc(0, -122, 11, '#f0bf45'); line(O, 13, [0, -138], [0, -166]); line(O, 13, [-13, -154], [13, -154]); line('#ffe08a', 7, [0, -138], [0, -166]); line('#ffe08a', 7, [-13, -154], [13, -154]);
  for (const x of [-62, -31, 31, 62, 0]) { const big = x === 0 || Math.abs(x) === 62; line(O, 18, [x, -30], [x, big ? -52 : -46]); if (big) { line(O, 17, [x - 11, -48], [x + 11, -48]); line('#f7cf5e', 9, [x - 11, -48], [x + 11, -48]); line('#f7cf5e', 9, [x, -34], [x, -58]); } else { disc(x, -48, 11, O); disc(x, -48, 7, '#fff'); } }
  c.fillStyle = gold(-34, -4); c.strokeStyle = O; c.beginPath(); c.roundRect(-78, -34, 156, 26, 6); c.fill(); c.stroke(); [-60, -30, 0, 30, 60].forEach((x, i) => disc(x, -21, 8, ['#1d5fae', '#c01f2c', '#1f8a55', '#c01f2c', '#1d5fae'][i]));
  c.fillStyle = '#fbf7ea'; c.beginPath(); c.roundRect(-82, -11, 164, 19, 9); c.fill(); c.stroke(); for (let i = 0; i < 9; i++) { c.fillStyle = '#222'; c.fillRect(-70 + i * 17, -5, 4, 8); }
  c.restore(); c.restore();
  frame(); c.strokeStyle = '#2a0608'; c.lineWidth = 14; c.stroke(); c.strokeStyle = '#eebf50'; c.lineWidth = 7; c.stroke();
  // age: rain streaks and faded varnish
  for (let i = 0; i < 46; i++) { const x = (i * 97.3) % w, y = (i * 211.7) % h, l = 40 + (i * 53) % 130, q = c.createLinearGradient(0, y, 0, y + l); q.addColorStop(0, 'rgba(20,8,4,0)'); q.addColorStop(.3, 'rgba(20,8,4,.08)'); q.addColorStop(1, 'rgba(20,8,4,0)'); c.fillStyle = q; c.fillRect(x, y, 3 + i % 6, l); }
}

// ---------- leaves, blooms and chain on one sheet, 4 x 4 cells of 128
const ZONAL = 0, ZONAL2 = 1, IVY = 2, SPRIG = 3, SCARLET = 4, PINK = 5, WHITE = 6, LOBELIA = 7, PETUNIA = 8, CHAIN = 12;
function paintPlants(c) {
  const S = 128, cell = (n, base, f) => { c.save(); c.beginPath(); c.rect(n % 4 * S, (n >> 2) * S, S, S); c.clip(); c.translate(n % 4 * S + S / 2, (n >> 2) * S + S / 2); c.globalAlpha = .07; c.fillStyle = base; c.fillRect(-S, -S, S * 2, S * 2); c.globalAlpha = 1; f(); c.restore(); };
  const H = (i, j = 0) => { const v = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return v - Math.floor(v); };
  const zonal = (n, a, b, ring) => cell(n, a, () => { // pelargonium leaf: round, scalloped, with a dark band
    const out = q => { c.beginPath(); for (let i = 0; i <= 96; i++) { const t = -PI / 2 + PI * .04 + i / 96 * TAU * .96, rr = q * (.9 + .07 * Math.abs(Math.cos(t * 4.5)) + .03 * Math.cos(t * 9)); const x = Math.cos(t + PI) * rr, y = Math.sin(t + PI) * rr; i ? c.lineTo(x, y) : c.moveTo(0, q * .12); if (!i) c.lineTo(x, y); } c.closePath(); };
    const g = c.createRadialGradient(0, 8, 4, 0, 0, 62); g.addColorStop(0, b); g.addColorStop(.42, a); g.addColorStop(.55, ring); g.addColorStop(.7, a); g.addColorStop(1, b); c.fillStyle = g; out(62); c.fill();
    c.strokeStyle = 'rgba(205,225,140,.5)'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { const t = PI / 2 + .5 + i / 6 * (TAU - 1); c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(Math.cos(t) * 26, 8 + Math.sin(t) * 24, Math.cos(t + .1) * 52, Math.sin(t + .1) * 52); c.stroke(); }
  });
  zonal(ZONAL, '#4f8a34', '#74ab48', '#2f5a24'); zonal(ZONAL2, '#3f7a30', '#5b9640', '#33602a');
  cell(IVY, '#4b8a3a', () => { c.fillStyle = '#5c9a40'; c.beginPath(); const p = [[0, 58], [-20, 40], [-52, 34], [-42, 8], [-58, -20], [-24, -22], [0, -60], [24, -22], [58, -20], [42, 8], [52, 34], [20, 40]]; p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % p.length]; if (!i) c.moveTo((x + p[11][0]) / 2, (y + p[11][1]) / 2); c.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); }); c.fill(); c.strokeStyle = '#d3e39a'; c.lineWidth = 3; for (const [x, y] of [[0, -44], [-40, -14], [40, -14], [-34, 26], [34, 26]]) { c.beginPath(); c.moveTo(0, 46); c.lineTo(x, y); c.stroke(); } });
  cell(SPRIG, '#7fa53a', () => { c.strokeStyle = '#6d8f35'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -64); c.lineTo(0, 64); c.stroke(); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { c.fillStyle = (i + s) % 2 ? '#93b846' : '#759f36'; c.beginPath(); c.ellipse(s * 27, -50 + i * 25, 26, 15, s * -.35, 0, TAU); c.fill(); } });
  const florets = (n, base, lite, dark, eye, m = 6) => cell(n, base, () => { for (let i = 0; i < m; i++) { const a = i / 5 * TAU + n, d = i === m - 1 ? 0 : 35 + H(i, n) * 6, x = Math.cos(a) * d, y = Math.sin(a) * d, r = 14; for (let j = 0; j < 5; j++) { const t = j / 5 * TAU + H(i, 3) * 6, g = c.createRadialGradient(x, y, 2, x, y, 28); g.addColorStop(0, dark); g.addColorStop(.35, base); g.addColorStop(1, lite); c.fillStyle = g; c.strokeStyle = dark; c.globalAlpha = 1; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x + Math.cos(t) * r, y + Math.sin(t) * r, 14, 10.5, t, 0, TAU); c.fill(); c.stroke(); } c.fillStyle = eye; c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); } });
  florets(SCARLET, '#d81a1e', '#f4483c', '#8d0a12', '#ffd9a0'); florets(PINK, '#e8579a', '#ff9cc6', '#a82464', '#fff3f8'); florets(WHITE, '#f4efe8', '#ffffff', '#c9beb4', '#e9d25c');
  cell(LOBELIA, '#4a50c4', () => { for (let i = 0; i < 9; i++) { const x = Math.cos(i * 2.4) * (i ? 40 : 0), y = Math.sin(i * 2.4) * (i ? 40 : 0); c.fillStyle = i % 3 ? '#4a4fd0' : '#6d62e0'; for (const t of [-.5, .5, 1.57, 2.6, 3.7]) { c.beginPath(); c.ellipse(x + Math.cos(t) * 10, y + Math.sin(t) * 10, 11, 6.5, t, 0, TAU); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y + 2, 4, 0, TAU); c.fill(); } });
  cell(PETUNIA, '#7c2a9a', () => { const g = c.createRadialGradient(0, 0, 3, 0, 0, 62); g.addColorStop(0, '#f6e9a8'); g.addColorStop(.12, '#3d0f5e'); g.addColorStop(.5, '#7d2ba6'); g.addColorStop(1, '#b06ad0'); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 100; i++) { const t = i / 100 * TAU, r = 56 + 6 * Math.cos(t * 5); c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } c.fill(); c.strokeStyle = 'rgba(50,8,80,.6)'; c.lineWidth = 2.5; for (let j = 0; j < 5; j++) { const t = j / 5 * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(t) * 50, Math.sin(t) * 50); c.stroke(); } });
  c.save(); c.translate(0, 384); c.globalAlpha = .07; c.fillStyle = '#333'; c.fillRect(0, 0, 512, 128); c.globalAlpha = 1; for (let i = 0; i < 9; i++) { c.lineCap = 'round'; c.strokeStyle = '#2a2d30'; c.lineWidth = 13; if (i % 2) { c.beginPath(); c.moveTo(i * 57 - 8, 32); c.lineTo(i * 57 + 62, 32); c.stroke(); } else { c.beginPath(); c.ellipse(i * 57 + 28, 32, 36, 19, 0, 0, TAU); c.stroke(); } } c.restore();
}
let plantMat = null;
const plants = k => plantMat ??= (() => { const t = k.decal(k.card(1, 1), 512, 512, paintPlants, { key: 'pub-front-plants', clear: 1 }).mat.map; return new k.THREE.MeshStandardMaterial({ map: t, alphaTest: .42, side: k.THREE.DoubleSide, vertexColors: true, roughness: .72, emissive: 0x141414, emissiveMap: t, name: 'leaf' }); })();

export function build(k, detail) {
  const { THREE, hash } = k, full = !detail, V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t;
  const iron = [], gold = [], moss = [], clear = [], glow = [];

  // ---- a sheet of loose triangles: foliage cards, and flat wrought-iron bar
  const soup = () => { const P = [], N = [], T = [], C = [], c = new THREE.Color(); return {
    tri(a, b, d, na, nb, nd, ua, ub, ud, hex) { const s = b.clone().sub(a).cross(d.clone().sub(a)).dot(na) < 0; if (s) [b, d, nb, nd, ub, ud] = [d, b, nd, nb, ud, ub]; for (const v of [a, b, d]) P.push(v.x, v.y, v.z); for (const v of [na, nb, nd]) N.push(v.x, v.y, v.z); for (const v of [ua, ub, ud]) T.push(...v); c.set(hex); for (const q of [a, b, d]) C.push(c.r, c.g, c.b); },
    geo() { const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', T, 2], ['color', C, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); return g; } }; };
  // flat bar bent to a line of [out from wall, height] points: w across (x), t thick
  const O2 = [0, 0], bar = (pts, w, t, hex = IRON, x = 0) => {
    const s = soup(), n = pts.length, q = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; const e = f => [-1, 1].map(X => V(x + X * w / 2, p[1] + ny * t / 2 * f, -(p[0] + nx * t / 2 * f))); return { u: e(1), d: e(-1), n: V(0, ny, -nx) }; });
    const quad = (a, b, c, d, na, nb) => { s.tri(a, b, c, na, na, nb, O2, O2, O2, hex); s.tri(b, d, c, na, nb, nb, O2, O2, O2, hex); };
    for (let i = 0; i < n - 1; i++) { const A = q[i], B = q[i + 1]; quad(A.u[0], A.u[1], B.u[0], B.u[1], A.n, B.n); quad(A.d[0], A.d[1], B.d[0], B.d[1], A.n.clone().negate(), B.n.clone().negate()); for (const X of [0, 1]) { const m = V(X * 2 - 1, 0, 0); quad(A.u[X], A.d[X], B.u[X], B.d[X], m, m); } }
    for (const [e, f] of [[q[0], 1], [q[n - 1], -1]]) { const m = V(0, -e.n.z, e.n.y).multiplyScalar(f), a = e.u[0].clone().sub(e.d[0]); if (a.lengthSq()) quad(e.u[0], e.u[1], e.d[0], e.d[1], m, m); }
    return s.geo();
  };
  // a smith's scroll: tight curls at both ends. turn = radians of curl at each end, bow = turn along the middle; s flips the second curl to make an S
  const scroll = (A, B, turn, bow, sgn = 1, n = full ? 52 : 14, pw = 3) => {
    const p = [[0, 0]], M = 240; let th = 0, x = 0, y = 0; for (let i = 0; i < M; i++) { const t = (i + .5) / M * 2 - 1, kk = (Math.abs(t) ** pw * (pw + 1) * turn + bow * .5) * (t > 0 ? sgn : 1); th += kk * 2 / M; x += Math.cos(th) / M; y += Math.sin(th) / M; p.push([x, y]); }
    const e = p[M], l = Math.hypot(...e), s = Math.hypot(B[0] - A[0], B[1] - A[1]) / l, a = Math.atan2(B[1] - A[1], B[0] - A[0]) - Math.atan2(e[1], e[0]), ca = Math.cos(a) * s, sa = Math.sin(a) * s;
    return Array.from({ length: n + 1 }, (_, i) => { const f = i / n, g = p[Math.round((f + Math.sin(f * TAU) * -.085) * M)]; return [A[0] + g[0] * ca - g[1] * sa, A[1] + g[0] * sa + g[1] * ca]; });
  };
  const eye = (r, hex, u, y, x = 0) => k.paint(new THREE.IcosahedronGeometry(r, full ? 1 : 0), hex, x, y, -u);
  const ring = (R, r, hex, x, y, z, ry = 0, seg = full ? 12 : 6, rs = full ? 4 : 3) => k.paint(new THREE.TorusGeometry(R, r, rs, seg), hex, x, y, z, 0, ry, 0);

  // ---- the sign bracket: arm, smith's scrolls, a gilded penny-farthing riding along it and a crown on the end
  const plateOn = (x, y, w, h) => { iron.push(k.put(full ? k.plate([[-w / 2, -h / 2 + .02], [0, -h / 2], [w / 2, -h / 2 + .02], [w / 2, h / 2 - .02], [0, h / 2], [-w / 2, h / 2 - .02]], .018, IRON, [], .004) : k.box(w, h, .018, IRON), { at: [x, y, -.009] })); if (full) for (const s of [-1, 1]) iron.push(k.cyl(.013, .011, .012, 0x2a2d30, 6, x, y + s * (h / 2 - .03), -.022, PI / 2)); };
  plateOn(0, 4.32, .075, .54);
  iron.push(k.box(.03, .034, 1.13, IRON, 0, ARM, -.565));
  iron.push(bar(scroll([.066, 4.50], [.345, 4.300], 6.4, .5, -1, full ? 44 : 10), .028, .011));
  iron.push(bar(scroll([.052, 4.095], [.07, 4.195], 5, 1.5, 1, full ? 30 : 6), .024, .009));
  iron.push(bar(scroll([.888, 4.296], [.988, 4.296], 5.6, 1.1, 1, full ? 30 : 5), .022, .008));
  { const y0 = ARM + .017, R = .128, r = .044, B = [.70, y0 + R], S = [.475, y0 + r], q = PI / 2;
    gold.push(ring(R, .0075, GILT, 0, B[1], -B[0], q, full ? 28 : 12), ring(r, .0065, GILT, 0, S[1], -S[0], q, full ? 14 : 6));
    if (full) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; gold.push(k.rod([0, B[1], -B[0]], [0, B[1] + Math.sin(a) * R, -B[0] - Math.cos(a) * R], .0025, GILT, .0025, 3)); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; gold.push(k.rod([0, S[1], -S[0]], [0, S[1] + Math.sin(a) * r, -S[0] - Math.cos(a) * r], .0025, GILT, .0025, 3)); } gold.push(eye(.012, GILT, ...B), eye(.009, GILT, ...S)); }
    gold.push(bar([[.70, B[1] + R + .022], [.655, B[1] + R + .012], [.60, B[1] + R * .72], [.553, B[1] + .02], [.52, B[1] - .045], S], .012, .011, GILT), k.rod([0, B[1], -.70], [0, B[1] + R + .05, -.712], .006, GILT, .006, 5), k.rod([-.045, B[1] + R + .05, -.70], [.045, B[1] + R + .05, -.70], .006, GILT, .006, 5), k.put(eye(.02, 0x6b3d1c, 0, 0), { at: [0, B[1] + R + .034, -.645], scale: [.7, .4, 1.4] }));
  }
  { const y = ARM + .017, u = 1.09, at = { at: [0, y, -u] }, C = [k.lathe([[.030, 0], [.046, .004], [.046, .012], [.042, .016], [.044, .034], [.048, .038], [.040, .038]], GILT, full ? 12 : 5)];
    if (full) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; C.push(k.cyl(.011, .005, .026, GILT, 5, Math.sin(a) * .045, .05, Math.cos(a) * .045)); } for (let i = 0; i < 4; i++) { const a = i * PI / 2, s = Math.sin(a), c = Math.cos(a); C.push(k.tube([[s * .046, .05, c * .046], [s * .052, .085, c * .052], [s * .03, .107, c * .03], [0, .098, 0]], .0055, GILT, 6, 4)); } }
    C.push(k.box(.007, .032, .007, GILT, 0, .13, 0), k.box(.007, .008, .024, GILT, 0, .133, 0), k.paint(new THREE.IcosahedronGeometry(.012, 1), GILT, 0, .108, 0)); gold.push(...k.put(C, at));
    iron.push(k.put(k.paint(new THREE.SphereGeometry(.041, full ? 10 : 6, full ? 6 : 4), 0x8c1024), { at: [0, y + .058, -u], scale: [1, .92, 1] }), eye(.024, IRON, 1.135, ARM)); }

  // ---- the sign
  const outline = b => { const w = W / 2 - b, c = w - NOTCH, h = HS - b, y = h + .02, R = (c * c + RISE * RISE) / (2 * RISE), a0 = Math.asin(c / R), p = [[-w, b], [w, b], [w, h], [c, h]], n = full ? 12 : 5; for (let i = 0; i <= n; i++) { const a = a0 - i / n * 2 * a0; p.push([Math.sin(a) * R, y + RISE - R + Math.cos(a) * R]); } p.push([-c, h], [-w, h]); return p; };
  const DROP = -1.10, turn = (g, s = 1) => k.put(g, { at: [0, DROP, 0], rot: [0, s * PI / 2, 0] });
  const sPaint = [turn(k.plate(outline(0), .072, GREEN, [outline(EDGE)], full ? .009 : 0)), turn(k.plate(outline(EDGE - .003), .026, 0x3a0a0e))], sGold = [turn(k.plate(outline(EDGE - .010), .054, GILT, [outline(EDGE + .003)]))];
  for (const s of [-1, 1]) { const z = s * (W / 2 - NOTCH / 2); sPaint.push(ring(.021, .006, IRON, 0, -.034, z, PI / 2, full ? 12 : 5, 3), ring(.027, .006, IRON, 0, -.075, z, 0, full ? 12 : 5, 3), ring(.021, .006, IRON, 0, -.115, z, PI / 2, full ? 12 : 5, 3), k.rod([0, -.135, z], [0, DROP + HS - .03, z], .007, IRON, .007, 6), k.cyl(.018, .018, .008, IRON, 8, 0, DROP + HS + .004, z)); if (full) iron.push(k.box(.040, .046, .035, 0x22262a, 0, ARM, -MID + z)); }
  const board = s => { const x = W / 2 - EDGE, y0 = EDGE, y1 = HS - EDGE + .02 + RISE, g = new THREE.ShapeGeometry(new THREE.Shape(outline(EDGE).map(p => new THREE.Vector2(...p)))).toNonIndexed(), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + x) / (2 * x), (p.getY(i) - y0) / (y1 - y0)); g.translate(0, 0, .0135); return turn(k.paint(g, 0xffffff), s); };
  const sign = k.decal(k.merge([board(1), board(-1)]), 768, 932, paintSign, { key: 'pub-front-sign', rough: .46, glow: .42 });

  // ---- hanging baskets
  const G = soup(), UP = V(0, 1, 0);
  const uvOf = (n, a, b) => [(n % 4 + a) / 4, 1 - ((n >> 2) + 1 - b) / 4];
  // one leaf or bloom: middle, the way it faces, roll, size, cell, tint, cup (depth of the dish), outward direction for soft light
  const leaf = (m, face, roll, w, h, n, hex, cup, out) => {
    const f = face.clone().normalize(); let sx = UP.clone().cross(f); if (sx.lengthSq() < 1e-3) sx = V(1, 0, 0); sx.normalize(); const sy = f.clone().cross(sx), c = Math.cos(roll), s = Math.sin(roll), X = sx.clone().multiplyScalar(c).addScaledVector(sy, s), Y = sy.clone().multiplyScalar(c).addScaledVector(sx, -s);
    const at = (a, b) => { const q = m.clone().addScaledVector(X, a * w / 2).addScaledVector(Y, b * h / 2); if (q.z > -.02) q.z = -.02; return q; }, N = (a, b) => f.clone().multiplyScalar(.55).add(out).addScaledVector(X, -a * cup * 3).addScaledVector(Y, -b * cup * 3).normalize();
    const p = [[-1, -1], [1, -1], [1, 1], [-1, 1]], P = p.map(q => at(...q)), M = p.map(q => N(...q)), T = p.map(q => uvOf(n, (q[0] + 1) / 2, (q[1] + 1) / 2));
    if (!cup) { G.tri(P[0], P[1], P[2], M[0], M[1], M[2], T[0], T[1], T[2], hex); G.tri(P[0], P[2], P[3], M[0], M[2], M[3], T[0], T[2], T[3], hex); return; }
    const o = m.clone().addScaledVector(f, -cup * w); if (o.z > -.02) o.z = -.02; const no = N(0, 0), to = uvOf(n, .5, .5); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; G.tri(P[i], P[j], o, M[i], M[j], no, T[i], T[j], to, hex); }
  };
  const grey = v => { const q = Math.round(k.clamp(v, 0, 1) * 255); return q << 16 | q << 8 | q; };
  const basket = (cx, e, blooms) => {
    const U = .52, RIM = 3.07, R = .2, C = V(cx, RIM, -U), rnd = (i, j) => hash(i + e * 131, j + e * 17), TOP = 3.72;
    // wall bracket
    plateOn(cx, 3.6, .055, .36); iron.push(bar([[.01, TOP], [.40, TOP], [.50, TOP], [.545, TOP + .006], [.575, TOP + .03], [.572, TOP + .06], [.545, TOP + .066], [.532, TOP + .045]], .022, .012, IRON, cx), bar(scroll([.062, 3.53], [.33, 3.678], 5.6, .5, -1, full ? 36 : 8), .02, .009, IRON, cx));
    iron.push(ring(.022, .0045, IRON, cx, TOP - .026, -U, PI / 2, 10, 4));
    // moss-lined wire bowl
    const bowl = (r, n) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * PI / 2; return [Math.sin(a) * r + 1e-4, -Math.cos(a) * r * .92]; });
    moss.push(k.shade(k.lathe(bowl(R, full ? 5 : 3), 0x6b6a35, full ? 14 : 7, cx, RIM, -U), (x, y, z, c) => c.multiplyScalar(.75 + .5 * hash(Math.round(x * 60) + Math.round(z * 60) * 7, Math.round(y * 60)))), k.put(k.paint(new THREE.SphereGeometry(.235, full ? 9 : 7, full ? 5 : 4), 0x1e3316), { at: [cx, RIM + .03, -U], scale: [1, .72, 1] }));
    if (full) { for (const a of [.45, .95, 1.57]) iron.push(k.put(ring(Math.sin(a) * (R + .004), .0038, 0x22352a, 0, 0, 0, 0, 14, 3), { at: [cx, RIM - Math.cos(a) * R * .92, -U], rot: [PI / 2, 0, 0] })); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; iron.push(k.tube(bowl(R + .004, 4).map(([r, y]) => [cx + Math.sin(a) * r, RIM + y, -U + Math.cos(a) * r]), .0032, 0x22352a, 5, 3)); } }
    // chains
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5 + e, A = V(cx, TOP - .045, -U), B = V(cx + Math.sin(a) * R, RIM + .02, -U + Math.cos(a) * R), d = B.clone().sub(A), s0 = d.clone().cross(UP).normalize(), s1 = d.clone().cross(s0).normalize(); for (const w of full ? [s0, s1] : [s0]) for (let j = 0; j < 2; j++) { const p = A.clone().addScaledVector(d, j / 2), q = A.clone().addScaledVector(d, (j + 1) / 2), o = w.clone().multiplyScalar(.0165), n = w === s0 ? s1 : s0, a0 = [0, .25], a1 = [0, .125], b0 = [1, .25], b1 = [1, .125], P = [p.clone().add(o), p.clone().sub(o), q.clone().add(o), q.clone().sub(o)]; G.tri(P[0], P[1], P[2], n, n, n, a0, a1, b0, 0xffffff); G.tri(P[1], P[3], P[2], n, n, n, a1, b1, b0, 0xffffff); } }
    // the mound of leaves
    const nl = full ? 131 : 34, big = full ? 1 : 2; for (let i = 0; i < nl; i++) { const y = 1 - (i + .5) / nl * 1.42, a = i * 2.39996 + rnd(i, 1) * .5, r = Math.sqrt(Math.max(0, 1 - y * y)), d = V(Math.sin(a) * r, y, Math.cos(a) * r), q = .86 + rnd(i, 2) * .24, m = C.clone().add(V(d.x * .315 * q, d.y * .235 * q + .035, d.z * .315 * q)), s = (.088 + rnd(i, 3) * .05) * big; leaf(m, d.clone().add(V((rnd(i, 4) - .5) * .9, .35 + (rnd(i, 5) - .5) * .7, (rnd(i, 6) - .5) * .9)), rnd(i, 7) * TAU, s, s, i % 3 ? ZONAL : ZONAL2, grey(lerp(.5, 1, k.clamp((q - .84) * 3.4, 0, 1)) * (y < -.1 ? .8 : 1)), full ? .14 : 0, d); }
    // geranium heads: a ball of florets on each stalk
    const nh = full ? 40 : 32; for (let i = 0; i < nh; i++) { const y = .97 - (i + .5) / nh * 1.2, a = i * 2.39996 + 1 + rnd(i, 11) * .6, r = Math.sqrt(1 - y * y), d = V(Math.sin(a) * r, y, Math.cos(a) * r), q = 1.02 + rnd(i, 12) * .2, h = C.clone().add(V(d.x * .325 * q, d.y * .25 * q + .045, d.z * .325 * q)), kind = blooms[i % blooms.length], R2 = .029 + rnd(i, 13) * .017; if (h.z > -.09) h.z = -.09;
      const t1 = d.clone().cross(Math.abs(d.y) > .9 ? V(1, 0, 0) : UP).normalize(), t2 = d.clone().cross(t1), tint = .84 + rnd(i, 14) * .16; if (!full) { leaf(h, d, i, .125, .125, kind, grey(tint * .95), 0, d); continue; }
      leaf(h.clone().addScaledVector(d, R2 * .8), d, i, R2 * 2.1, R2 * 2.1, kind, grey(tint), -.12, d); for (let j = 0; j < 5; j++) { const b = j / 5 * TAU + i + rnd(i, j + 15) * .5, v = d.clone().multiplyScalar(.1 + rnd(j, i + 16) * .55).addScaledVector(t1, Math.cos(b)).addScaledVector(t2, Math.sin(b)).normalize(); leaf(h.clone().addScaledVector(v, R2 * (.6 + rnd(i, j + 17) * .4)), v, b, R2 * 2, R2 * 2, kind, grey(tint * (.72 + .2 * (v.y + 1) / 2)), 0, v); }
      const w = t1.clone().multiplyScalar(.004), f = C.clone().lerp(h, .55); G.tri(f.clone().add(w), f.clone().sub(w), h, d, d, d, uvOf(SPRIG, .49, .1), uvOf(SPRIG, .51, .1), uvOf(SPRIG, .5, .9), 0x9fb070); }
    // petunias and lobelia round the edge
    const np = full ? 11 : 4; for (let i = 0; i < np; i++) { const a = i / np * TAU + .3, d = V(Math.sin(a), -.12 + rnd(i, 21) * .3, Math.cos(a)).normalize(), s = (.085 + rnd(i, 22) * .02) * (full ? 1 : 1.4); leaf(C.clone().add(V(d.x * .36, -.03 + rnd(i, 23) * .1, d.z * .36)), d.clone().add(V(0, .25, 0)), i, s, s, PETUNIA, grey(.85 + rnd(i, 24) * .15), .2, d); }
    const nb = full ? 38 : 14; for (let i = 0; i < nb; i++) { const a = i * 2.39996 + e, d = V(Math.sin(a), -.35, Math.cos(a)).normalize(), s = (.062 + rnd(i, 31) * .03) * big; leaf(C.clone().add(V(d.x * (.29 + rnd(i, 32) * .05), -.01 - rnd(i, 33) * .24, d.z * (.29 + rnd(i, 32) * .05))), d.clone().add(V(0, rnd(i, 34) - .3, 0)), i, s, s, LOBELIA, grey(.75 + rnd(i, 35) * .25), 0, d); }
    // trailing green: ivy, and lime creeping jenny
    const nt = full ? 26 : 18; for (let i = 0; i < nt; i++) { const a = i / nt * TAU + rnd(i, 41) * .2, jenny = !full || i % 2, len = .26 + rnd(i, 42) * .16 + (Math.cos(a * 3 + e) + 1) * .03, d = V(Math.sin(a), 0, Math.cos(a)), side = V(d.z, 0, -d.x), sway = (rnd(i, 43) - .5) * .12, at = t => C.clone().addScaledVector(d, .24 + .1 * Math.sin(Math.min(1, t * 1.7) * PI / 2) - .03 * t).addScaledVector(side, Math.sin(t * 5 + i) * .02 + sway * t).add(V(0, .03 - len * t ** 1.25, 0)), n = full ? (jenny ? 6 : 11) : 2;
      if (full && !jenny) for (let j = 0; j < 4; j++) { const A = at(j / 4), B = at((j + 1) / 4), w = side.clone().multiplyScalar(.0035), u = [uvOf(SPRIG, .49, .1), uvOf(SPRIG, .51, .1), uvOf(SPRIG, .5, .9)]; for (const q of [A, B]) q.z = Math.min(q.z, -.02); G.tri(A.clone().add(w), A.clone().sub(w), B.clone().add(w), d, d, d, ...u, 0x9aa860); G.tri(A.clone().sub(w), B.clone().sub(w), B.clone().add(w), d, d, d, ...u, 0x9aa860); }
     
      for (let j = 0; j < n; j++) { const t = (j + .6) / n, m = at(t), s = full ? 1 : 1.5; if (jenny) leaf(m, d.clone().add(V((rnd(i, j + 50) - .5) * .8, .15, (rnd(j, i + 50) - .5) * .8)), (rnd(i, j + 60) - .5) * .6, .062 * s, len / n * 1.5, SPRIG, grey(.72 + .28 * rnd(j, i)), full ? .1 : 0, d); else { const q = (.062 - t * .018 + rnd(i, j + 70) * .012) * s * (full ? 1 : 1.6); leaf(m.addScaledVector(side, (j % 2 ? 1 : -1) * .018), d.clone().addScaledVector(side, (j % 2 ? 1 : -1) * .5).add(V(0, .3, 0)), PI + (rnd(i, j + 80) - .5), q, q, IVY, grey(.7 + .3 * rnd(j, i + 9)), full ? .08 : 0, d); } } }
  };
  basket(-1.38, 0, [SCARLET, SCARLET, PINK, SCARLET, WHITE]); basket(1.38, 1, [SCARLET, PINK, SCARLET, SCARLET, WHITE]);

  // ---- brass carriage lamp, below the sign
  { const L = [0, 0, -.215], at = g => gold.push(...[k.put([g].flat(), { at: L })].flat()), n = full ? 11 : 5, y0 = 2.775, y1 = 2.985, a = .062, b = .083;
    gold.push(k.put(k.lathe([[0, .026], [.03, .024], [.05, .014], [.062, .010], [.066, 0]], BRASS, n), { at: [0, 2.80, 0], rot: [-PI / 2, 0, 0], scale: [1, 1, 1.7] }));
    gold.push(k.tube([[0, 2.76, -.02], [0, 2.725, -.07], [0, 2.665, -.12], [0, 2.655, -.18], [0, 2.70, -.213]], .0105, BRASS, full ? 14 : 5, full ? 7 : 4), k.tube([[0, 2.85, -.02], [0, 2.875, -.06], [0, 2.87, -.10], [0, 2.845, -.135]], .008, BRASS, full ? 8 : 3, full ? 6 : 3));
    at(k.lathe([[0, 2.60], [.011, 2.608], [.014, 2.62], [.008, 2.634], [.016, 2.646], [.026, 2.67], [.028, 2.695], [.018, 2.722], [.022, 2.735], [.052, 2.752], [.060, 2.757]], BRASS, n)); at([k.spire(.074, 2.755, y0, BRASS, 4, .074), k.spire(.092, y1, y1 + .016, BRASS, 4, .096), k.spire(.096, y1 + .016, y1 + .055, BRASS, 4, .044)]);
    at(k.lathe([[.040, y1 + .05], [.038, y1 + .078], [.058, y1 + .080], [.060, y1 + .086], [.044, y1 + .104], [.018, y1 + .118], [.008, y1 + .122], [.014, y1 + .134], [.009, y1 + .146], [0, y1 + .149]], BRASS, n));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) at(k.rod([sx * a, y0, sz * a], [sx * b, y1, sz * b], .0075, BRASS, .0075, 4));
    if (full) { for (let i = 0; i < 4; i++) at(k.put(k.box(.004, .2, .005, BRASS), { at: [Math.sin(i * PI / 2) * .073, 2.88, Math.cos(i * PI / 2) * .073], rot: [Math.cos(i * PI / 2) * .1, 0, -Math.sin(i * PI / 2) * .1] })); }
    clear.push(k.put(k.spire(a, y0, y1, 0xfff2d0, 4, b), { at: L }));
    { const g = k.put(k.spire(a - .003, y0 + .002, y1 - .002, 0x8a5a20, 4, b - .003), { at: L }); for (const n of ['position', 'normal', 'uv', 'color']) { const t = g.attributes[n], m = t.itemSize, A = t.array; if (n === 'normal') for (let i = 0; i < A.length; i++) A[i] *= -1; for (let i = 0; i < t.count; i += 3) for (let c = 0; c < m; c++) { const p = (i + 1) * m + c, q = (i + 2) * m + c; [A[p], A[q]] = [A[q], A[p]]; } } glow.push(g); } // the far panes, lit from within
    glow.push(k.put(k.lathe([[0, 0], [.020, .010], [.031, .04], [.026, .075], [.010, .110], [0, .135]], 0xffc873, full ? 10 : 6), { at: [0, y0 + .035, L[2]] })); at(k.cyl(.02, .024, .035, BRASS, 8, 0, y0 + .018, 0));
  }

  return {
    parts: { paint: iron, gold, cloth: moss, clear, glow }, extra: [{ geo: G.geo(), mat: plants(k) }],
    joints: { sign: { at: [0, ARM, -MID], parts: { paint: sPaint, gold: sGold }, extra: [sign] } },
    animate(J, t) { J.sign.rotation.z = .045 * Math.sin(t * 1.7) + .02 * Math.sin(t * 2.63 + 1); },
  };
}
