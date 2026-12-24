// Yeoman Warder in state dress: scarlet and gold tunic, white ruff, Tudor bonnet, rosettes, sword and partisan. Front faces -z.
// Tunic, sleeves and face are painted on one shared canvas; everything else is plain geometry.
export const meta = {
  id: 'beefeater', name: 'Yeoman Warder',
  about: 'Beefeaters are all former senior servicemen and women with at least 22 years behind them, and they live inside the Tower of London.',
  kind: 'person', demo: {},
};
const RED = 0xa8121b, RED2 = 0x9a1019, BLK = 0x17161a, WHITE = 0xebe7dc, BLUE = 0x1f3473, GOLD = 0xd0a044, SKIN = 0xd09a7c;
const POLE = [.4, 0, -.235], GRIP = 1.19, WAIST = 1.0, CHIN = 1.522; // the partisan's foot, the height it is held at, the pivots
const D = Math.PI / 180;

// ---------------------------------------------------------------- the painted sheet, 1024 x 1024 units
// torso front 0..512 and back 512..1024 (flat projections, .5 m each) x 0..400 | skirt 400..640 | sleeve 0..512 x 640..1024 | face 512..1024 x 640..1024
function draw(c, W, k) {
  const { hash, lerp } = k; c.scale(W / 1024, W / 1024); const cs = h => '#' + h.toString(16).padStart(6, '0');
  const line = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
  const oval = (x, y, a, b, col, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
  const blob = (x, y, r, col, sy = 1) => { c.save(); c.translate(x, y); c.scale(1, sy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); };
  c.lineCap = 'butt'; c.lineJoin = 'round'; c.fillStyle = cs(RED); c.fillRect(0, 0, 1024, 1024);
  // wool: a fine weave and some slow unevenness
  for (let i = 0; i < 5200; i++) { c.fillStyle = i & 1 ? 'rgba(40,0,4,.10)' : 'rgba(255,120,100,.07)'; c.fillRect(hash(i, 1) * 1024, hash(i, 2) * 1024, 2 + hash(i, 3) * 5, 1.2); }
  // gold lace on black velvet, with a twisted cord down the middle
  const lace = (pts, w = 24) => { line(pts, w + 3, 'rgba(50,0,5,.45)'); line(pts, w, '#c9983c'); line(pts, w * .56, '#17141a'); line(pts, w * .2, '#dcb154'); c.setLineDash([2, 3]); line(pts, w, 'rgba(90,55,10,.35)'); line(pts, w * .2, '#8a5f1e'); c.setLineDash([]); };
  const X = x => 256 - x * 1024, Y = y => 400 - (y - 1.0) / .5 * 400; // metres to front sheet; his right (+x) is on the left
  const emblem = (ox, y0) => {
    c.save(); c.translate(ox, y0); c.scale(.93, .93); const G = '#e0b450', G2 = '#8d611c', O = '#3a1206';
    // crown
    c.save(); c.translate(0, -74); c.lineWidth = 2; c.strokeStyle = O; c.fillStyle = '#6d0f2c'; c.beginPath(); c.moveTo(-27, 14); c.bezierCurveTo(-42, -18, -14, -26, 0, -17); c.bezierCurveTo(14, -26, 42, -18, 27, 14); c.fill(); c.stroke();
    for (const s of [-1, 1]) { c.strokeStyle = G; c.lineWidth = 6; c.beginPath(); c.moveTo(s * 27, 13); c.bezierCurveTo(s * 41, -18, s * 14, -25, 0, -17); c.stroke(); for (let i = 1; i < 6; i++) { const t = i / 6, a = 1 - t; oval(s * (a * a * a * 27 + 3 * a * a * t * 41 + 3 * a * t * t * 14), a * a * a * 13 + 3 * a * a * t * -18 + 3 * a * t * t * -25 + t * t * t * -17, 2.2, 2.2, '#f4efe0'); } }
    line([[0, 12], [0, -17]], 6, G); oval(0, -24, 5, 5, G); line([[0, -40], [0, -27]], 4, G); line([[-6, -34], [6, -34]], 4, G);
    c.fillStyle = G; c.fillRect(-30, 11, 60, 12); c.strokeRect(-30, 11, 60, 12); for (let i = -2; i <= 2; i++) oval(i * 12, 17, 3.2, 3.2, i & 1 ? '#1d4f8c' : '#a3121b'); c.fillStyle = '#f2eee2'; c.fillRect(-30, 23, 60, 6); for (const x of [-20, 0, 20]) { line([[x, 0], [x, 11]], 6, G); line([[x - 6, 5], [x + 6, 5]], 5, G); } c.restore();
    // cypher
    c.font = '700 46px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [t, x] of [['C', -57], ['R', 57]]) { c.lineWidth = 5; c.strokeStyle = O; c.strokeText(t, x, -56); c.fillStyle = G; c.fillText(t, x, -56); }
    // stems, leaves, thistle and shamrock
    for (const s of [-1, 1]) { c.strokeStyle = '#3f7a35'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 62); c.quadraticCurveTo(s * 40, 58, s * 54, 12); c.stroke(); oval(s * 34, 52, 15, 7, '#4b8a3c', -s * .5); oval(s * 52, 38, 13, 6, '#3d7432', -s * 1.1); }
    oval(-55, 6, 11, 12, '#4f8a43'); c.fillStyle = '#8a4fa0'; c.beginPath(); c.moveTo(-63, 0); c.lineTo(-69, -18); c.lineTo(-60, -13); c.lineTo(-55, -21); c.lineTo(-50, -13); c.lineTo(-41, -18); c.lineTo(-47, 0); c.fill(); for (const [x, y] of [[47, 2], [63, 2], [55, -10]]) oval(x, y, 9.5, 9, '#57a04a');
    // Tudor rose
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.571 + .628; oval(Math.cos(a) * 30, Math.sin(a) * 30 + 14, 6, 10, '#3f7a35', a + 1.57); } for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.571; oval(Math.cos(a) * 20, Math.sin(a) * 20 + 14, 15.5, 15.5, O); oval(Math.cos(a) * 20, Math.sin(a) * 20 + 14, 13.5, 13.5, '#cf2a35'); } for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.571; oval(Math.cos(a) * 11, Math.sin(a) * 11 + 14, 8.5, 8.5, '#f0ebdf'); } oval(0, 14, 6.5, 6.5, G);
    // scroll
    c.strokeStyle = O; c.lineWidth = 21; c.beginPath(); c.moveTo(-72, 72); c.quadraticCurveTo(0, 100, 72, 72); c.stroke(); c.strokeStyle = G; c.lineWidth = 17; c.beginPath(); c.moveTo(-71, 72); c.quadraticCurveTo(0, 100, 71, 72); c.stroke();
    c.font = '700 13px Georgia, serif'; c.fillStyle = '#2a1206'; const T = 'DIEU ET MON DROIT'; for (let i = 0; i < T.length; i++) { const t = (i + .75) / (T.length + .5), x = -71 + 142 * t; c.save(); c.translate(x, 72 + 56 * t * (1 - t)); c.rotate((.5 - t) * .75); c.fillText(T[i], 0, 0); c.restore(); }
    c.restore();
  };
  for (const ox of [0, 512]) {
    for (const s of [-1, 1]) lace([[ox + 256 + s * 112, 0], [ox + 256 + s * 112, 402]], 25);
    emblem(ox + 256, Y(1.255));
  }
  // three medals on his left breast
  { const F = [['#5a1a6a', '#d8d2c4', '#5a1a6a'], ['#1f3473', '#d8d2c4', '#b3141d'], ['#2f6b3a', '#c9a25a', '#2f6b3a']], y = Y(1.352); c.fillStyle = 'rgba(40,0,4,.45)'; c.fillRect(X(-.1215), y + 2, 60, 32); F.forEach((f, i) => { const x = X(-.1215) + i * 19; f.forEach((h, j) => { c.fillStyle = h; c.fillRect(x + j * 6, y, 6, 30); }); oval(x + 10, y + 39, 9.5, 9.5, 'rgba(40,0,4,.5)'); oval(x + 9, y + 37, 8.5, 8.5, i === 1 ? '#8e9296' : '#9a6c22'); oval(x + 8.3, y + 36.3, 7, 7, i === 1 ? '#d5d8da' : '#dcae50'); oval(x + 9, y + 37, 3.2, 3.6, i === 1 ? '#8e9296' : '#9a6c22'); }); c.fillStyle = '#d8b25a'; c.fillRect(X(-.1215) - 1, y - 3, 58, 4); }
  // skirt: bands run on down the front and back, two rows round the hem
  { const y0 = 400, y1 = 640; for (const m of [512, 0, 1024]) for (const s of [-1, 1]) lace([[m + s * 100, y0], [m + s * 100, y1]], 24); lace([[0, y1 - 20], [1024, y1 - 20]], 25); lace([[0, y1 - 62], [1024, y1 - 62]], 14); }
  // sleeve: 0 = shoulder at the top, cuff at the bottom
  { for (const y of [676, 700]) lace([[0, y], [512, y]], 15); lace([[0, 990], [512, 990]], 30); lace([[0, 952], [512, 952]], 14); for (const x of [128, 384]) lace([[x, 700], [x, 952]], 20); }
  // ---- face: x by angle, 110 degrees either side; y .19 at the top to -.04
  c.save(); c.beginPath(); c.rect(513, 641, 511, 383); c.clip(); c.fillStyle = cs(SKIN); c.fillRect(512, 640, 512, 384); c.translate(768, 640);
  const FY = y => (.19 - y) / .23 * 384, FX = d => -d / 110 * 256;
  for (let i = 0; i < 1400; i++) { c.fillStyle = i & 1 ? 'rgba(150,60,40,.09)' : 'rgba(255,225,200,.09)'; c.fillRect(hash(i, 5) * 512 - 256, hash(i, 6) * 384, 2.5, 2.5); }
  for (const s of [-1, 1]) { blob(s * 84, FY(.088), 58, 'rgba(192,78,62,.38)', .8); blob(s * 200, FY(.1), 70, 'rgba(120,60,45,.4)', 1.6); }
  blob(0, FY(.086), 28, 'rgba(196,80,62,.42)'); blob(0, FY(.18), 150, 'rgba(110,55,40,.4)', .3);
  for (const y of [.163, .172]) { c.strokeStyle = 'rgba(120,62,46,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-70, FY(y)); c.quadraticCurveTo(0, FY(y) - 7, 70, FY(y)); c.stroke(); }
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * 60, FY(.1215)); c.scale(s, 1); // outward is +x
    blob(-2, 0, 44, 'rgba(120,58,46,.6)', .75); blob(0, 20, 30, 'rgba(140,70,62,.4)', .45);
    c.fillStyle = '#e9e2d8'; c.beginPath(); c.moveTo(-23, 4); c.quadraticCurveTo(-4, -16, 23, 1); c.quadraticCurveTo(2, 15, -23, 4); c.fill(); c.save(); c.clip(); oval(-s * 0, -1, 10.5, 10.5, '#33506a'); oval(0, -1, 8, 8, '#5d86a3'); oval(0, -1, 4.6, 4.6, '#0d0e12'); c.fillStyle = 'rgba(30,15,15,.35)'; c.fillRect(-25, -16, 50, 9); c.restore(); oval(s * -3.5, -5, 2.3, 2.3, '#ffffff');
    c.strokeStyle = '#3a1f1a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-23, 4); c.quadraticCurveTo(-4, -17, 25, 2); c.stroke(); c.strokeStyle = 'rgba(150,72,62,.9)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-22, 6); c.quadraticCurveTo(2, 17, 24, 3); c.stroke(); c.strokeStyle = 'rgba(110,55,45,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-22, -6); c.quadraticCurveTo(-2, -23, 27, -4); c.stroke();
    c.strokeStyle = 'rgba(125,65,52,.55)'; c.beginPath(); c.moveTo(-16, 21); c.quadraticCurveTo(4, 29, 24, 17); c.stroke(); for (const j of [-1, 0, 1]) { c.beginPath(); c.moveTo(30, 2 + j * 4); c.lineTo(45, 1 + j * 10); c.stroke(); }
    c.restore();
    oval(s * 13, FY(.0735), 6, 4, 'rgba(70,24,20,.8)'); c.strokeStyle = 'rgba(140,62,50,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(s * 25, FY(.086)); c.quadraticCurveTo(s * 40, FY(.075), s * 50, FY(.058)); c.stroke();
  }
  const strand = (x, y, len, i) => { c.strokeStyle = ['#e4e0d6', '#cbc6bb', '#a9a397', '#8b8479', '#d8d3c8'][i % 5]; c.lineWidth = 1.2 + hash(i, 8) * 1.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (hash(i, 9) - .5) * 9, y + len * .5, x + (hash(i, 10) - .5) * 8, y + len); c.stroke(); };
  for (const s of [-1, 1]) for (let i = 0; i < 420; i++) { const y = hash(i, 12) * FY(.1); strand(s * (168 + 14 * hash(i, 17) + 10 * Math.sin(y / 40) + hash(i, 11) * 80), y - 14, 24, i); }
  // whiskers under the beard, and a mouth in the middle of them
  c.fillStyle = '#b5aea2'; c.beginPath(); c.moveTo(-256, FY(.115)); c.lineTo(-190, FY(.115)); c.quadraticCurveTo(-120, FY(.05), -50, FY(.066)); c.lineTo(0, FY(.07)); c.lineTo(50, FY(.066)); c.quadraticCurveTo(120, FY(.05), 190, FY(.115)); c.lineTo(256, FY(.115)); c.lineTo(256, 384); c.lineTo(-256, 384); c.fill();
  for (let i = 0; i < 420; i++) { const x = (hash(i, 13) - .5) * 512, a = Math.abs(x); strand(x, FY(a > 190 ? .115 : a > 120 ? lerp(.062, .115, (a - 120) / 70) : .06) - 7 + hash(i, 14) * 20, 24, i); }
  oval(0, FY(.05), 27, 9, '#a85f58'); oval(0, FY(.0528), 27, 2.4, '#4a1c1a');
  // the beard's own strip of hair along the foot of the sheet
  c.fillStyle = '#b9b3a8'; c.fillRect(-256, 306, 512, 78); for (let i = 0; i < 700; i++) strand((hash(i, 15) - .5) * 512, 296 + hash(i, 16) * 62, 34, i); c.restore();
}

export function build(k, detail) {
  const { THREE, skin, rod, cyl, lathe, box, paint, plate, put, shade, hash, lerp, clamp, merge, decal, tube } = k, far = detail > 0, q = (a, b) => far ? b : a, V = (...a) => new THREE.Vector3(...a);
  const mix = (T, y, n) => { let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], f = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return lerp(a[n], b[n], f); };
  const gauss = (x, y, x0, y0, sx, sy) => Math.exp(-(((x - x0) / sx) ** 2) - ((y - y0) / sy) ** 2);
  // grid of points with a place on the sheet for each: uv(i, j) in sheet units
  const grid = (rows, uv, hex = 0xffffff, o = {}) => { const g = skin(rows, hex, o), n = rows.length, m = rows[0].length, A = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < (o.closeU ? m : m - 1); j++) for (const [a, b] of [[i, j], [i, j + 1], [i + 1, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]]) { const [x, y] = uv ? uv(a, b) : [0, 0]; A.push(x / 1024, 1 - y / 1024); } g.setAttribute('uv', new THREE.Float32BufferAttribute(A, 2)); return g; };
  const smooth = g => { const p = g.attributes.position, n = g.attributes.normal, M = new Map(), key = i => `${Math.round(p.getX(i) * 5e3)},${Math.round(p.getY(i) * 5e3)},${Math.round(p.getZ(i) * 5e3)}`; for (let i = 0; i < p.count; i++) { const K = key(i), v = M.get(K) || V(0, 0, 0); v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); M.set(K, v); } for (const v of M.values()) v.normalize(); for (let i = 0; i < p.count; i++) { const v = M.get(key(i)); n.setXYZ(i, v.x, v.y, v.z); } return g; };
  // tube of changing section through [x, y, z, r, r2]
  const loft = (c, seg, n, hex, { ref = [1, 0, 0], cap = false, uv } = {}) => {
    const cu = new THREE.CatmullRomCurve3(c.map(p => V(p[0], p[1], p[2])), false, 'centripetal'), F = V(...ref), m = c.length - 1, rows = [];
    for (let i = 0; i <= n; i++) { const u = i / n, p = cu.getPoint(u), t = cu.getTangent(u), sx = F.clone().addScaledVector(t, -F.dot(t)).normalize(), sy = t.clone().cross(sx), a = Math.min(m - 1, Math.floor(u * m)), f = u * m - a, ff = f * f * (3 - 2 * f), r = lerp(c[a][3], c[a + 1][3], ff), s = lerp(c[a][4] ?? c[a][3], c[a + 1][4] ?? c[a + 1][3], ff); rows.push(Array.from({ length: seg }, (_, j) => { const w = j / seg * Math.PI * 2; return p.clone().addScaledVector(sx, Math.cos(w) * r).addScaledVector(sy, Math.sin(w) * s).toArray(); })); }
    if (cap) { const mid = r => r.reduce((s, p) => s.map((v, x) => v + p[x] / seg), [0, 0, 0]), a = mid(rows[0]), b = mid(rows.at(-1)); rows.unshift(rows[0].map(() => a)); rows.push(rows[1].map(() => b)); }
    return grid(rows, uv && ((i, j) => uv(i / n, j / seg)), hex, { closeU: true });
  };
  const orb = (r, hex, a, b, at, rot = [0, 0, 0]) => put(paint(new THREE.SphereGeometry(1, a, b), hex), { at, rot, scale: r });
  const R = { cloth: [], matte: [] }, B = { cloth: [], gold: [], metal: [] }, H = { cloth: [] }, P = { matte: [], metal: [], cloth: [], gold: [] }, tunic = [], face = [];
  if (far) { P.metal = P.matte; P.gold = P.matte; B.gold = B.cloth; B.metal = B.cloth; R.matte = R.cloth; P.cloth = P.matte; }

  // ================================================================ torso and skirt
  const TB = [[.98, .178, .158, .128], [1.06, .187, .173, .133], [1.15, .196, .174, .142], [1.25, .204, .16, .15], [1.34, .206, .14, .146], [1.4, .19, .115, .126], [1.445, .14, .09, .098], [1.48, .072, .068, .07]];
  const torso = (a, y, o = 0) => { const S = Math.sin(a), C = Math.cos(a), e = .88; return [Math.sign(S) * Math.abs(S) ** e * (mix(TB, y, 1) + o), y, -Math.sign(C) * Math.abs(C) ** e * (mix(TB, y, C > 0 ? 2 : 3) + o)]; };
  { const ys = far ? [.98, 1.15, 1.34, 1.4, 1.48] : TB.map(r => r[0]), n = q(9, 5);
    for (const side of [0, 1]) { const rows = ys.map(y => Array.from({ length: n + 1 }, (_, j) => torso(Math.PI * (.5 - j / n + side), y))); tunic.push(grid(rows, (i, j) => { const p = rows[i][j]; return [side * 512 + 256 + (side ? 1 : -1) * p[0] * 1024, 400 - (p[1] - 1) * 800]; })); }
    shade(tunic[0], (x, y, z, c) => c.multiplyScalar(1 - .35 * clamp((Math.abs(x) - .15) / .05, 0, 1) * clamp((1.36 - y) / .1, 0, 1))); shade(tunic[1], (x, y, z, c) => c.multiplyScalar(1 - .35 * clamp((Math.abs(x) - .15) / .05, 0, 1) * clamp((1.36 - y) / .1, 0, 1))); }
  { const N = 15, m = q(N * 4, 12), Q = [[1.0, .178, .158, .13, 0], [.94, .21, .19, .165, .007], [.78, .25, .221, .209, .013], [.585, .28, .242, .24, .018]].filter((_, i) => !far || i !== 1), n = Q.length - 1;
    const w = j => far ? 0 : [0, .55, 1, .45][j % 4], rows = Q.map(r => Array.from({ length: m + 1 }, (_, j) => { const a = -Math.PI - .04 + (1 - j / m) * Math.PI * 2 + (far ? 0 : ([0, .25, 0, -.2][j % 4]) * .05), d = (w(j) - .5) * r[4] * 2, C = Math.cos(a); return [Math.sin(a) * (r[1] + d), r[0], -C * ((C > 0 ? r[2] : r[3]) + d)]; })).reverse();
    const g = grid(rows, (i, j) => [j / m * 1024, 640 - i / n * 240]), c = g.attributes.color; if (!far) { let o = 0; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const b of [j, j + 1, j, j + 1, j + 1, j]) { const f = .58 + .5 * w(b); c.setXYZ(o++, f, f, f); } }
    tunic.push(g); if (!far) B.cloth.push(put(paint(new THREE.CircleGeometry(1, 16), 0x3a070b, 0, .62, 0, Math.PI / 2), { scale: [.258, 1, .222] })); }
  // belt and buckle
  { const ring = (o, y) => Array.from({ length: q(18, 8) }, (_, j) => { const [x, , z] = torso(-j / q(18, 8) * Math.PI * 2, y, o); return [x, y, z]; }); B.cloth.push(far ? skin([ring(.012, .98), ring(.012, 1.03)], BLK, { closeU: true }) : skin([ring(.0135, .984), ring(.0135, 1.022)], BLK, { closeU: true }));
    if (!far) { for (const [a, b, y, z] of [[.004, .0135, .975, .984], [.0135, .004, 1.022, 1.031]]) B.gold.push(skin([ring(a, y), ring(b, z)], GOLD, { closeU: true })); B.gold.push(plate([[-.034, -.031], [.034, -.031], [.034, .031], [-.034, .031]], .012, GOLD, [[[-.02, -.017], [-.02, .017], [.02, .017], [.02, -.017]]]).translate(0, 1.003, -.183), box(.009, .05, .012, GOLD, 0, 1.003, -.184)); } }

  // ================================================================ ruff
  { const N = q(14, 8), K = q(6, 1), m = N * K, at = (j, r, dy, A) => { const a0 = 0, w = far ? 0 : [0, .95, .95, 0, -.95, -.95][j % 6], ox = far ? 0 : [0, -.35, .35, 0, -.35, .35][j % 6] * (r > .1 ? 1 : 0), a = a0 - (j + ox) / m * Math.PI * 2, C = Math.cos(a); return [Math.sin(a) * r, 1.497 - .017 * C * (r / .15) + w * A + dy, -C * r * 1.02 + .004]; }, ring = (r, dy, A) => Array.from({ length: m }, (_, j) => at(j, r, dy, A));
    const g = skin([ring(.06, -.022, .004), ring(.15, -.005, .017), ring(.152, .005, .017), ring(.062, .016, .005)], WHITE, { closeU: true }); if (!far) { const p = g.attributes.position; shade(g, (x, y, z, c) => { const r = Math.hypot(x, z), a = Math.atan2(x, -z), w = Math.sin(-a * N); c.multiplyScalar((.74 + .26 * clamp((r - .06) / .06, 0, 1)) * (.88 + .12 * w)); }); } B.cloth.push(g); }

  // ================================================================ arms: sleeve, white glove
  const sleeve = pts => tunic.push(shade(loft(pts, q(12, 6), q(14, 4), 0xffffff, { ref: [0, 0, 1], uv: (u, w) => [4 + w * 504, 1022 - (1 - u) * 380] }), (x, y, z, c) => c.multiplyScalar(1 - .3 * clamp((.24 - Math.abs(x)) / .06, 0, 1) * clamp((1.36 - y) / .08, 0, 1))));
  const G = [POLE[0], GRIP, POLE[2]];
  sleeve([[.1, 1.4, .004, .03, .03], [.165, 1.385, .006, .066, .066], [.25, 1.31, .018, .079, .076], [.312, 1.2, .032, .07, .068], [.36, 1.145, -.018, .066, .064], [.405, 1.155, -.09, .062, .058], [.43, 1.174, -.15, .055, .051], [.4305, 1.175, -.153, .032, .03]]);
  sleeve([[-.1, 1.4, .004, .03, .03], [-.165, 1.385, .006, .066, .066], [-.255, 1.31, .02, .079, .076], [-.326, 1.2, .044, .07, .068], [-.354, 1.138, .018, .066, .064], [-.33, 1.085, -.045, .06, .056], [-.302, 1.053, -.083, .054, .05], [-.3005, 1.052, -.086, .032, .03]]);
  // a gloved hand closed round an upright grip; the back of the hand is on +x, the wrist behind (+z)
  const fist = () => { const L = [orb([.0205, .046, .04], WHITE, q(8, 5), q(4, 3), [.027, 0, .012])]; if (!far) { for (let i = 0; i < 4; i++) { const y = -.034 + i * .0225, r = .0275 - (i ? 0 : .002); L.push(tube([-10, 60, 130, 200, 235].map(d => [Math.cos(d * D) * r, y + d * .00002, -Math.sin(d * D) * r]), 0.0122, WHITE, 4, 4)); } L.push(tube([[.024, .02, .04], [.004, .036, .037], [-.018, .044, .026], [-.03, .046, .004]], .0135, WHITE, 4, 4)); } return L; };
  B.cloth.push(...put(fist(), { at: G }), loft([[.4325, 1.172, -.145, .036, .032], [.431, 1.183, -.19, .03, .026], [.427, 1.19, -.225, .034, .02]], q(6, 4), q(2, 1), WHITE, { ref: [0, 1, 0] }));
  // sword at the left hip, his left hand resting on it
  const m0 = V(-.268, .945, -.07), tip = V(-.365, .3, .32), up = m0.clone().sub(tip).normalize(), on = d => m0.clone().addScaledVector(up, d).toArray(), qu = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), up), er = new THREE.Euler().setFromQuaternion(qu), rot = [er.x, er.y, er.z];
  B.cloth.push(...put(put(fist(), { scale: [-1, 1, 1] }), { at: on(.085), rot }), loft([[-.302, 1.056, -.075, .034, .03], [-.294, 1.036, -.1, .03, .024], [-.29, 1.02, -.115, .034, .02]], q(6, 4), q(2, 1), WHITE, { ref: [0, 1, 0] }));
  B.cloth.push(rod(tip.toArray(), on(0), .011, BLK, .017, q(6, 4)));
  if (!far) B.gold.push(rod(on(-.06), on(.004), .0185, GOLD, .0185, 6), rod(tip.toArray(), tip.clone().addScaledVector(up, .09).toArray(), .009, GOLD, .0135, 6), rod(on(.012), on(.16), .011, GOLD, .011, 5), orb([.021, .021, .021], GOLD, 7, 5, on(.165)), ...put([box(.018, .012, .15, GOLD), orb([.012, .012, .012], GOLD, 5, 3, [0, 0, .077]), orb([.012, .012, .012], GOLD, 5, 3, [0, 0, -.077])], { at: on(.014), rot }));

  // ================================================================ head, about the pivot at the chin
  const HT = [[-.05, .052, .05, .06], [-.012, .05, .066, .062], [.004, .055, .083, .068], [.03, .063, .09, .08], [.06, .069, .091, .09], [.09, .0735, .091, .098], [.12, .0765, .0905, .101], [.15, .0775, .094, .101], [.19, .075, .088, .098]];
  const head = (a, y) => { const S = Math.sin(a), C = Math.cos(a), x = S * mix(HT, y, 1), ax = Math.abs(x); let f = mix(HT, y, C > 0 ? 2 : 3); if (C > 0) { const nh = y > .083 ? lerp(.032, .007, clamp((y - .083) / .05, 0, 1)) : .032 * clamp((y - .068) / .015, 0, 1), nw = y > .083 ? lerp(.0165, .009, clamp((y - .083) / .04, 0, 1)) : .0175; f += nh * Math.exp(-((x / nw) ** 2)) - .0085 * gauss(ax, y, .03, .122, .016, .011) + .006 * gauss(ax, y, .026, .141, .03, .009) + .005 * gauss(ax, y, .04, .097, .018, .014) + .004 * gauss(x, y, 0, .052, .022, .012); } return [x, y, -C * f]; };
  { const as = far ? [110, 70, 35, 12, 0, -12, -35, -70, -110] : [110, 82, 60, 44, 33, 24, 16, 10, 5, 0, -5, -10, -16, -24, -33, -44, -60, -82, -110], ys = far ? [-.03, .03, .083, .12, .19] : [-.045, .0, .035, .055, .066, .073, .083, .095, .108, .118, .128, .14, .155, .188], rows = ys.map(y => as.map(d => head(d * D, y)));
    face.push(grid(rows, (i, j) => [768 - as[j] / 110 * 255, 640 + (.19 - ys[i]) / .23 * 384]));
    // back of the head: grey hair down to the collar, over the ears a little
    const bs = far ? [-90, -180, -270] : [-86, -102, -125, -152, -180, -208, -235, -258, -274], hy = far ? [-.02, .19] : [-.012, .02, .06, .1, .14, .19]; face.push(shade(grid(hy.map((y, i) => bs.map((d, j) => { const [x, , z] = head(d * D, y), e = j && j < bs.length - 1 ? 1.07 : .99; return [x * e, y, z * e + (i === 0 ? -.006 : 0)]; })), (i, j) => [516 + j / (bs.length - 1) * 504, 1020 - i / (hy.length - 1) * 66]), (x, y, z, c) => c.multiplyScalar(.72 + .25 * clamp(y / .12, 0, 1))));
    if (!far) for (const s of [-1, 1]) H.cloth.push(shade(orb([.0085, .03, .018], 0xc88a6e, 7, 5, [s * .083, .108, .008], [.15, s * .35, 0]), (x, y, z, c) => c.multiplyScalar(Math.abs(x) > .088 ? .72 : 1))); }
  // beard, moustache, eyebrows
  { const n = q(16, 6), m = q(5, 2), rows = []; for (let i = 0; i <= m; i++) rows.push(Array.from({ length: n + 1 }, (_, j) => { const d = lerp(98, -98, j / n), a = d * D, e = Math.abs(d) / 98, w = 1 - i / m, yu = e > .5 ? lerp(.058, .125, ((e - .5) / .5) ** 1.3) : lerp(.041, .058, clamp((e - .2) / .25, 0, 1)), yb = lerp(-.036, .035, e ** 1.7), U = head(a, yu), C = Math.cos(a), S = Math.sin(a), bot = [S * lerp(.05, .078, e), yb, -C * .078 + .004], bu = Math.sin(Math.PI * Math.min(1, w * .82 + .02)) * lerp(.027, .011, e) + (j % 2 ? .0022 : 0) * Math.sin(Math.PI * w); return [lerp(U[0], bot[0], w) + S * bu, lerp(U[1], bot[1], w) - (w > .99 && j % 2 ? .006 : 0), lerp(U[2], bot[2], w ** 1.6) - C * bu - .0005]; }));
    face.push(shade(grid(rows, (i, j) => [514 + j / n * 508, 952 + (1 - i / m) * 70]), (x, y, z, c) => c.multiplyScalar(1.08 - .25 * clamp((.02 - y) / .05, 0, 1))));
    for (const s of [-1, 1]) { face.push(shade(loft([[s * -.002, .0675, -.097, .006, .0075], [s * .016, .065, -.0985, .009, .010], [s * .034, .056, -.0885, .0075, .008], [s * .049, .043, -.0775, .002, .002]], q(5, 3), q(4, 2), 0xffffff, { ref: [0, 1, 0], uv: (u, w) => [600 + w * 120, 954 + u * 66] }), (x, y, z, c) => c.multiplyScalar(y > .062 ? 1.15 : .9)));
      if (!far) H.cloth.push(loft([[8, .1355, .0012], [18, .1395, .0046], [33, .141, .0046], [49, .133, .001]].map(([d, y, r]) => { const p = head(d * D, y); return [s * p[0], y, p[2] + .0005, r, r]; }), 4, 3, 0xb5afa4, { ref: [0, 1, 0] })); } }
  // Tudor bonnet: stiff round brim, crown gathered in pleats, a garland of red, white and blue ribbon
  { const y = .158, tilt = g => put(g, { at: [0, y, .002], rot: [.05, 0, .03] }), n = q(22, 8), L = [];
    L.push(put(lathe(far ? [[.07, -.004], [.142, -.002], [.142, .006], [.09, .012]] : [[.07, -.004], [.141, -.006], [.1455, -.001], [.141, .005], [.085, .012]], BLK, n), { scale: [1, 1, 1.06] }));
    const cr = [[.086, .008, 0], [.104, .05, 1], [.113, .076, 1.2], [.101, .093, .9], [.0, .1, 0]].filter((_, i) => !far || i !== 1), c = skin(cr.map(([r, h, p]) => Array.from({ length: n }, (_, j) => { const a = -j / n * Math.PI * 2, rr = r * (1 + (far ? 0 : (j % 2 ? .035 : -.035) * p)); return [Math.sin(a) * rr, h, -Math.cos(a) * rr * 1.06]; })), 0x1d1c21, { closeU: true }); L.push(c);
    const N = q(18, 9), m = N * q(4, 2), C3 = [0xb8131f, WHITE, BLUE], w = j => far ? j % 2 : [0, 1, 1, .1][j % 4]; // gathered ribbon loops
    const rb = skin([[.094, .008, 0], [.107, .026, .02], [.099, .047, .004]].map(([r, h, d]) => Array.from({ length: m }, (_, j) => { const a = -j / m * Math.PI * 2, i = Math.floor(j / q(4, 2)), rr = r + d * w(j); return [Math.sin(a) * rr, h + (h > .01 ? (hash(i, 21) - .5) * .012 : 0), -Math.cos(a) * rr * 1.05]; })), WHITE, { closeU: true, smooth: false }), kc = new THREE.Color(), ca = rb.attributes.color; let o = 0;
    for (let i = 0; i < 2; i++) for (let j = 0; j < m; j++) { kc.set(C3[Math.floor(j / q(4, 2)) % 3]); for (const b of [j, j + 1, j, j + 1, j + 1, j]) { const f = .55 + .45 * w(b); ca.setXYZ(o++, kc.r * f, kc.g * f, kc.b * f); } } L.push(rb);
    H.cloth.push(...tilt(L)); }

  // ================================================================ legs, stockings, shoes, rosettes
  const rosette = (at, rot, r) => { const o = [], n = 8; for (const [a, h, c] of [[1, 0, BLUE], [.72, .006, WHITE], [.4, .011, 0xb8131f]]) o.push(shade(put(paint(new THREE.CylinderGeometry(.25, 1, .5, n, 1, true), c), { scale: [r * a, .009, r * a], at: [0, h, 0] }), (x, y, z, k2) => k2.multiplyScalar(Math.round(Math.atan2(x, z) / Math.PI / 2 * n) % 2 ? .7 : 1.05))); return put(o, { at, rot }); };
  for (const s of [-1, 1]) {
    const L = [], x = 0; L.push(loft([[x, .72, .0, .09], [x, .6, -.004, .088], [x, .515, -.008, .082], [x, .462, -.006, .06]], q(8, 4), q(3, 1), RED2), loft([[x, .47, -.006, .056], [x, .4, .004, .055], [x, .33, .012, .0585], [x, .22, .012, .046], [x, .12, .006, .036], [x, .07, .004, .04]], q(8, 4), q(5, 2), RED, {}));
    if (!far) L.push(paint(new THREE.CylinderGeometry(.069, .068, .022, 9, 1, true), BLK, 0, .462, -.006), ...rosette([s * .052, .462, -.043], [0, s * .6, -s * Math.PI / 2], .04), ...rosette([0, .088, -.088], [-.95, 0, 0], .038));
    const M = []; M.push(shade(loft([[0, .042, .078, .028, .03], [0, .045, .045, .041, .045], [0, .05, 0, .043, .05], [0, .043, -.075, .047, .036], [0, .035, -.14, .046, .026], [0, .03, -.185, .03, .018]], q(8, 5), q(5, 3), 0x1b1a1c, { cap: true }), () => { }), ...(far ? [] : [box(.062, .014, .05, 0x0f0f10, 0, .007, .052)]));
    const pos = { at: [s * .098, 0, s * -.012], rot: [0, -s * .2, 0] }; R.cloth.push(...put(L, pos)); R.matte.push(...put(M, pos).map(g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < .012 && p.getZ(i) < .03) p.setY(i, .003); return g; }));
  }

  // ================================================================ the partisan, about its foot
  { const top = 2.02; P.matte.push(rod([0, .05, 0], [0, top, 0], .0165, 0x5a3320, .015, q(7, 4))); P.metal.push(rod([0, 0, 0], [0, .07, 0], .008, 0x8f9498, .018, q(6, 4)), rod([0, top - .05, 0], [0, top + .07, 0], .018, 0xa9aeb2, .014, q(6, 4)));
    // blade: outline to a raised spine, both faces
    const O = [[.012, .05], [.028, .1], [.034, .135], [.05, .19], [.042, .3], [.022, .41], [0, .48]], W = [[.02, .055], [.056, .07], [.088, .1], [.106, .145], [.108, .2], [.09, .162], [.066, .137], [.02, .128]], T = []; for (let i = 0; i < O.length - 1; i++) for (const s of [-1, 1]) for (const f of [-1, 1]) { const a = O[i], b = O[i + 1], sp = p => [0, clamp(p[1], .05, .47), f * lerp(.011, .003, (p[1] - .05) / .42)], A = [s * a[0], a[1], 0], Bb = [s * b[0], b[1], 0], C = sp(a), E = sp(b); s * f > 0 ? T.push(...A, ...Bb, ...C, ...Bb, ...E, ...C) : T.push(...A, ...C, ...Bb, ...Bb, ...C, ...E); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.computeVertexNormals(); P.metal.push(paint(g, 0xc3c8cc, 0, top, 0));
    P.metal.push(plate([...W, ...W.map(([x, y]) => [-x, y]).reverse()], .007, 0xb4babe).translate(0, top, 0));
    P.gold.push(lathe([[.017, .0], [.03, .012], [.032, .026], [.02, .04], [.015, .05]], GOLD, q(8, 5), 0, top - .075, 0));
    P.cloth.push(shade(skin([[.041, -.15], [.043, -.145], [.036, -.07], [.028, -.012], [.012, .01]].filter((_, i) => !far || i !== 1).map(([r, y]) => Array.from({ length: q(16, 6) }, (_, j) => { const n = q(16, 6), a = -j / n * Math.PI * 2, w = r * (1 + (j % 2 ? .09 : -.05)); return [Math.sin(a) * w, top - .07 + y + (y < -.14 && j % 2 ? -.008 : 0), -Math.cos(a) * w]; })), 0xb8131f, { closeU: true }), (x, y, z, c) => { if (!far && Math.round(Math.atan2(x, -z) / Math.PI * 8 + 16) % 4 === 0) c.set(GOLD); }));
    if (!far) P.gold.push(lathe([[.031, 0], [.034, .006], [.031, .012]], GOLD, 7, 0, top - .098, 0)); }

  const S = q(1024, 1024), dec = list => { const d = decal(smooth(merge(list)), S, S, (c, w) => draw(c, w, k), { key: 'beefeater-sheet', rough: .92 }); d.mat.vertexColors = true; d.mat.polygonOffset = false; d.mat.userData.noShadow = false; return d; };
  const off = (o, y) => { for (const l of Object.values(o)) for (const g of new Set(l)) g.translate(0, -y, 0); return o; }, tidy = o => { const seen = new Set(), r = {}; for (const [n, l] of Object.entries(o)) if (l.length && !seen.has(l)) { seen.add(l); r[n] = l; } return r; };
  const body = tidy(B); off(body, WAIST); for (const g of tunic) g.translate(0, -WAIST, 0);
  const v = V(0, 0, 0), e = new THREE.Euler();
  return {
    parts: tidy(R),
    joints: {
      body: { at: [0, WAIST, 0], parts: body, extra: [dec(tunic)] },
      head: { at: [0, CHIN - WAIST, -.006], parent: 'body', parts: tidy(H), extra: [dec(face)] },
      pole: { at: POLE, parts: tidy(P) },
    },
    animate(J, t) {
      const b = Math.sin(t * 1.45), b2 = b * .5 + .5;
      J.body.scale.set(1 + .008 * b2, 1 + .004 * b2, 1 + .016 * b2); J.body.rotation.set(.004 * b, .05 * Math.sin(t * .33), .007 * Math.sin(t * .47));
      const look = Math.tanh(1.6 * (Math.sin(t * .41) + .55 * Math.sin(t * .97 + 1))); // looks one way, waits, looks the other
      J.head.rotation.set(-.02 + .035 * Math.sin(t * .63), .42 * look, .03 * Math.sin(t * .41)); 
      // the partisan's foot stays put and its shaft follows the hand
      v.set(POLE[0], GRIP - WAIST, POLE[2]).multiply(J.body.scale).applyEuler(e.copy(J.body.rotation)); const dy = v.y + WAIST; J.pole.rotation.set(Math.atan2(v.z - POLE[2], dy), 0, -Math.atan2(v.x - POLE[0], dy));
    },
  };
}
