import { plate as regPlate } from './_car.js';
export const meta = {
  id: 'ambulance', name: 'Ambulance',
  about: 'The lettering on the bonnet is back to front, so that a driver ahead reads AMBULANCE the right way round in the mirror.',
  kind: 'vehicle',
  demo: { siren: 1, speed: 0 },
};

// ---------- sizes, metres. Front is -z. 6.5 m long, 2.15 m wide without mirrors.
const FRONT = -3.25, BACK = 3.25, REAR = 3.16, BOXF = -1.02, W = 1.075, TOP = 2.74, SILL = .4;
const AX = [-2.25, 1.42], WR = .355, AR = .445, WELL = -2.83;
const YEL = '#f2dc12', GRN = '#0a7a44', INK = '#1c2220';

// ---------- the livery: one sheet for the whole body
const A = 2048, S = 315, RH = 760, B0 = RH * 2;                       // two sides on top, then rear, front, roof and brow along the bottom
const uvSide = (left, z, y) => [(left ? z - FRONT : BACK - z) * S / A, ((left ? 0 : RH) + (2.78 - y) * S) / A];
const uvRear = (x, y) => [(x + 1.1) * 220 / A, (B0 + 2 + (2.78 - y) * 220) / A];
const uvFront = (x, a) => [(510 + (1.1 - x) * 275) / A, (B0 + 522 - a * 275) / A];     // a: distance up the nose and over the bonnet
const uvRoof = (x, z) => [(1130 + (z + 1.9) * 170) / A, (B0 + 4 + (1.1 - x) * 170) / A];
const uvBrow = (x, y) => [(1130 + (1.1 - x) * 390) / A, (B0 + 390 + (2.62 - y) * 390) / A];

function livery(c) {
  const FN = "'Helvetica Neue', Helvetica, Arial, sans-serif"; c.fillStyle = YEL; c.fillRect(0, 0, A, A);
  const word = (t, x, y, h, w, fill, mirror) => { c.save(); c.translate(x, y); if (mirror) c.scale(-1, 1); c.font = `900 ${h / .72}px ${FN}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.scale(w / c.measureText(t).width, 1); c.fillStyle = fill; c.fillText(t, 0, h / 2); c.restore(); };
  for (const left of [true, false]) {
    const o = left ? 0 : RH, X = z => (left ? z - FRONT : BACK - z) * S, Y = y => o + (2.78 - y) * S;
    c.save(); c.beginPath(); c.rect(0, o, A, RH); c.clip();
    const R = (z0, z1, y0, y1, f) => { c.fillStyle = f; c.fillRect(Math.min(X(z0), X(z1)), Y(y1), Math.abs(X(z1) - X(z0)), (y1 - y0) * S); };
    const L = (pts, col = 'rgba(30,28,8,.75)', w = 2.4) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([z, y], i) => c[i ? 'lineTo' : 'moveTo'](X(z), Y(y))); c.stroke(); };
    const seam = pts => { L(pts.map(([z, y]) => [z + (left ? .006 : -.006), y - .006]), 'rgba(255,250,190,.5)', 2); L(pts); };
    const door = (z0, z1, y0, y1) => seam([[z0, y0], [z0, y1], [z1, y1], [z1, y0], [z0, y0]]);
    // Battenburg: two rows of blocks, 60 cm by 30
    for (let i = 0; i < 11; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) R(-2.94 + i * .588, -2.94 + (i + 1) * .588, .81 + j * .3, 1.11 + j * .3, GRN);
    L([[-3, 1.415], [3.3, 1.415]], 'rgba(20,60,30,.35)', 2);
    // reflective tape makes the green sheet a hair lighter at block edges
    for (let i = 0; i < 11; i++) L([[-2.94 + i * .588, .81], [-2.94 + i * .588, 1.41]], 'rgba(255,255,255,.12)', 1.5);
    // words
    word('AMBULANCE', X(left ? 1.62 : 1.44), Y(1.98), .35 * S, 2.6 * S, GRN);
    word('IN AN EMERGENCY DIAL 999', X(left ? 1.62 : 1.44), Y(1.63), .085 * S, 1.75 * S, GRN);
    word('734', X(2.83), Y(2.45), .13 * S, .28 * S, INK);
    // cab door, bonnet cut
    seam([[-1.1, .47], [-1.1, 2.2]]); seam([[-1.1, .47], [-1.78, .47], [-1.80, .62], [-1.86, .82], [-1.96, .95], [-2.03, 1.12], [-2.05, 1.40]]); seam([[-2.86, 1.13], [-2.45, 1.26], [-2.06, 1.4]]); seam([[-2.62, .83], [-2.70, 1.10]]);
    // box joints and doors
    seam([[-.93, .4], [-.93, 2.74]]); seam([[-.93, 2.6], [3.2, 2.6]]); seam([[3.08, .4], [3.08, 2.74]]);
    if (left) { door(-.82, .16, .5, 2.42); door(.34, .82, .5, .8); door(2.02, 2.92, .5, .8); }
    else { door(-.82, -.16, .5, 2.42); door(-.04, .82, .5, .8); door(2.02, 2.92, .5, .8); }
    // road dirt
    const g = c.createLinearGradient(0, Y(1.15), 0, Y(.4)); g.addColorStop(0, 'rgba(84,72,46,0)'); g.addColorStop(.6, 'rgba(84,72,46,.1)'); g.addColorStop(1, 'rgba(70,60,42,.42)'); c.fillStyle = g; c.fillRect(0, Y(1.15), A, .8 * S);
    for (const a of AX) { const q = c.createRadialGradient(X(a + .22), Y(.55), .3 * S, X(a + .15), Y(.5), .62 * S); q.addColorStop(0, 'rgba(66,58,42,.38)'); q.addColorStop(1, 'rgba(66,58,42,0)'); c.fillStyle = q; c.fillRect(X(a) - 1.4 * S, Y(1.3), 2.8 * S, 1 * S); }
    const u = c.createLinearGradient(0, Y(2.74), 0, Y(2.5)); u.addColorStop(0, 'rgba(90,84,40,.28)'); u.addColorStop(1, 'rgba(90,84,40,0)'); c.fillStyle = u; c.fillRect(0, Y(2.74), A, .24 * S);
    c.restore();
  }
  { // rear: red and yellow chevrons, twin doors
    const X = x => (x + 1.1) * 220, Y = y => B0 + 2 + (2.78 - y) * 220, Q = 220; c.save(); c.beginPath(); c.rect(0, B0, 484, 528); c.clip(); c.fillStyle = YEL; c.fillRect(0, B0, 484, 528);
    c.save(); c.beginPath(); c.rect(X(-1.02), Y(1.52), 2.04 * Q, (1.52 - .5) * Q); c.rect(X(-1.1), Y(2.3), .13 * Q, 1.9 * Q); c.rect(X(.97), Y(2.3), .13 * Q, 1.9 * Q); c.clip(); c.fillStyle = '#c4161c'; for (const s of [-1, 1]) { c.save(); c.beginPath(); c.rect(s < 0 ? 0 : X(0), B0, X(0), 528); c.clip(); for (let i = -4; i < 9; i++) { const y = .3 + i * .4; c.beginPath(); c.moveTo(X(0), Y(y + 1.0)); c.lineTo(X(0), Y(y + 1.2)); c.lineTo(X(s * 1.2), Y(y)); c.lineTo(X(s * 1.2), Y(y - .2)); c.fill(); } c.restore(); } c.restore();
    word('AMBULANCE', X(0), Y(2.47), .17 * Q, 1.18 * Q, GRN);
    c.strokeStyle = 'rgba(25,24,10,.85)'; c.lineWidth = 2.4; c.strokeRect(X(-.94), Y(2.31), 1.88 * Q, 1.79 * Q); c.lineWidth = 3.4; c.beginPath(); c.moveTo(X(0), Y(2.31)); c.lineTo(X(0), Y(.52)); c.stroke();
    const g = c.createLinearGradient(0, Y(1.4), 0, Y(.45)); g.addColorStop(0, 'rgba(70,60,40,0)'); g.addColorStop(1, 'rgba(62,54,38,.55)'); c.fillStyle = g; c.fillRect(0, Y(1.4), 484, .95 * Q + 60); c.restore();
  }
  { // nose and bonnet, seen from in front, so words are written backwards
    const X = x => 510 + (1.1 - x) * 275, Y = a => B0 + 522 - a * 275; word('AMBULANCE', X(0), Y(1.245), .3 * 275, 1.42 * 275, GRN, true);
    c.strokeStyle = 'rgba(30,28,8,.7)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X(-.86), Y(1.5)); c.lineTo(X(-.8), Y(.86)); c.lineTo(X(.8), Y(.86)); c.lineTo(X(.86), Y(1.5)); c.stroke();
    c.strokeStyle = 'rgba(80,70,10,.28)'; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(s * .76), Y(1.5)); c.lineTo(X(s * .7), Y(.9)); c.stroke(); }
  }
  { // roof number for the helicopter, and the brow over the cab
    c.save(); c.translate(1130 + 3.0 * 170, B0 + 4 + 1.1 * 170); c.rotate(-Math.PI / 2); word('A 734', 0, 0, 80, 250, INK); c.restore(); c.strokeStyle = 'rgba(40,36,10,.35)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(1130 + (.4 + i * 1.1 + 1.0) * 170, B0 + 4); c.lineTo(1130 + (.4 + i * 1.1 + 1.0) * 170, B0 + 378); c.stroke(); }
    word('AMBULANCE', 1130 + 1.1 * 390, B0 + 390 + .155 * 390, .125 * 390, .8 * 390, GRN, true);
  }
}
let sheet = null;
function sheetMat(k) { // glossy vinyl; at night the reflective film throws a little light back
  if (sheet) return sheet; const T = k.decal(null, A, A, livery, { key: 'ambulance-livery' }).mat.map, m = sheet = new k.THREE.MeshPhysicalMaterial({ map: T, emissiveMap: T, emissive: 0xffffff, roughness: .34, clearcoat: .55, clearcoatRoughness: .16 });
  m.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= .045 * uNight;'); }; m.customProgramCacheKey = () => 'ambulance'; m.name = 'ambulance'; return m;
}
let bloomMat = null;
function bloom(k) { // soft blue glow round each lit lamp, stronger after dark
  if (bloomMat) return bloomMat; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(110,155,255,1)'); g.addColorStop(.18, 'rgba(45,95,255,.6)'); g.addColorStop(.5, 'rgba(20,55,255,.16)'); g.addColorStop(1, 'rgba(0,20,255,0)'); x.fillStyle = '#000'; x.fillRect(0, 0, 64, 64); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new k.THREE.CanvasTexture(c); t.colorSpace = k.THREE.SRGBColorSpace; const m = bloomMat = new k.THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: k.THREE.AdditiveBlending, fog: false }); m.name = 'ambulance bloom'; m.userData.noShadow = true;
  m.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= mix(.4, 1.1, uNight);'); }; m.customProgramCacheKey = () => 'ambulance-bloom'; return m;
}
function windscreen(c, w, h) { // a hint of the crew behind tinted glass: driver on the right-hand side, so on the left seen from the front
  c.scale(w / 512, h / 300); w = 512; h = 300;
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0c1013'); g.addColorStop(.12, '#1b2328'); g.addColorStop(.6, '#20292d'); g.addColorStop(1, '#0d1012'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  // true size: the glass is about 1.5 m across and .87 m up its slope, so a head is 60 wide and 105 tall on this sheet
  for (const [x, skin, dark, hair, long] of [[.27, '#a87c60', '#7c5642', '#4a3222', 0], [.73, '#7a523c', '#573828', '#1d1613', 1]]) {
    const X = x * w, F = (col, f) => { c.fillStyle = col; c.beginPath(); f(); c.fill(); }, E = (cx, cy, rx, ry, col) => F(col, () => c.ellipse(X + cx, cy, rx, ry, 0, 0, 7));
    F('#0b0f11', () => c.roundRect(X - 56, 34, 112, 300, 30)); F('#12181b', () => c.roundRect(X - 46, 44, 92, 90, 22));                    // seat and headrest
    F('#17503a', () => { c.moveTo(X - 88, 300); c.bezierCurveTo(X - 88, 222, X - 74, 196, X - 24, 180); c.lineTo(X + 24, 180); c.bezierCurveTo(X + 74, 196, X + 88, 222, X + 88, 300); });
    F('#0f3a29', () => { c.moveTo(X - 24, 180); c.lineTo(X, 214); c.lineTo(X + 24, 180); c.lineTo(X + 15, 174); c.lineTo(X - 15, 174); }); c.fillStyle = '#93a243'; c.fillRect(X - 86, 246, 172, 9); c.fillStyle = '#0a0d0e'; c.save(); c.translate(X, 0); c.beginPath(); c.moveTo(48, 190); c.lineTo(58, 194); c.lineTo(-44, 300); c.lineTo(-58, 300); c.fill(); c.restore(); // collar, reflective band, belt
    if (long) E(0, 112, 35, 60, hair); F(dark, () => { c.moveTo(X - 15, 140); c.lineTo(X + 15, 140); c.lineTo(X + 17, 178); c.lineTo(X, 200); c.lineTo(X - 17, 178); });
    E(-29, 112, 5, 11, dark); E(29, 112, 5, 11, dark); F(skin, () => { c.moveTo(X - 28, 92); c.bezierCurveTo(X - 30, 136, X - 20, 160, X, 162); c.bezierCurveTo(X + 20, 160, X + 30, 136, X + 28, 92); c.bezierCurveTo(X + 24, 60, X - 24, 60, X - 28, 92); });
    F(hair, () => { c.moveTo(X - 31, 104); c.bezierCurveTo(X - 38, 44, X + 38, 44, X + 31, 104); c.bezierCurveTo(X + 27, 84, X + 14, 80, X + (long ? 0 : 8), 80); c.bezierCurveTo(X - 14, 82, X - 26, 86, X - 31, 104); });
    for (const q of [-1, 1]) { E(q * 11.5, 109, 5, 3, '#d9d2c8'); E(q * 11.5, 109, 2.6, 3, '#1a1210'); c.fillStyle = hair; c.fillRect(X + q * 11.5 - 7, 100, 14, 3); } E(0, 124, 4.5, 7, dark); E(0, 142, 9, 2.4, '#6a3029');
  }
  c.fillStyle = 'rgba(12,18,22,.3)'; c.fillRect(0, 0, w, h);                                                                              // tint
  c.strokeStyle = '#07090a'; c.lineWidth = 9; c.beginPath(); c.ellipse(w * .27, h * .97, 62, 46, 0, 0, 7); c.stroke(); c.fillStyle = '#0a0d0e'; c.fillRect(0, h * .92, w, h * .08); c.fillStyle = '#0b0e10'; c.beginPath(); c.roundRect(w * .5 - 26, h * .06, 52, 20, 6); c.fill();
  const s = c.createLinearGradient(0, 0, w, h); s.addColorStop(.32, 'rgba(190,214,226,0)'); s.addColorStop(.36, 'rgba(190,214,226,.1)'); s.addColorStop(.5, 'rgba(190,214,226,.05)'); s.addColorStop(.53, 'rgba(190,214,226,0)'); c.fillStyle = s; c.fillRect(0, 0, w, h);
}

// ---------- the pressed-steel cab, as a stack of plan outlines: [height, front, half width, depth of the rounded front, squareness]
const CAB = [[.36, -3.15, .955], [.44, -3.225, .985], [.6, -3.25, 1], [.84, -3.24, 1.005], [.98, -3.21, 1.005], [1.05, -3.165, 1.003], [1.1, -3.09, 1.002], [1.15, -2.96, 1, .3, 3.1], [1.3, -2.58, .993, .36, 2.9], [1.385, -2.42, .985, .34, 2.8], [1.43, -2.37, .978, .31, 2.7], [1.64, -2.19, .952, .26, 2.6], [2.08, -1.81, .885, .21, 2.6], [2.2, -1.69, .855, .2, 2.6], [2.27, -1.58, .81, .2, 2.6]].map(([y, f, w, d, e]) => [y, f, w, d ?? WELL - f, e ?? 3.2]);
const BROW = [[2.15, -1.60, .82], [2.17, -1.76, .945], [2.2, -1.81, .97], [2.28, -1.85, .985], [2.4, -1.79, 1.005], [2.52, -1.67, 1.03], [2.62, -1.52, 1.045], [2.69, -1.34, 1.04], [2.73, -1.14, 1.02]].map(([y, f, w]) => [y, f, w, Math.min(.5, BOXF - f - .02), 2.7]);
function at(T, y) { let i = 0; while (i < T.length - 2 && T[i + 1][0] < y) i++; const a = T[i], b = T[i + 1], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return a.map((v, n) => v + (b[n] - v) * t); }
/** q: -1..1 round the front (0 = middle, + is the right-hand side), 1..2 back along the side */
function surf(T, q, y, back, off = 0) { const [, f, w, d, e] = at(T, y), s = Math.sign(q) || 1, a = Math.min(1, Math.abs(q)) * Math.PI / 2, x = s * w * Math.sin(a) ** (2 / e), z = f + d * (1 - Math.max(0, Math.cos(a)) ** (2 / e)); return [x, y, Math.abs(q) > 1 ? z + (back - z) * (Math.abs(q) - 1) : z].map((v, i) => off ? v + off * nrm(T, q, y, back)[i] : v); }
function nrm(T, q, y, back) { const e = .012, h = T[T.length - 1][0], a = surf(T, q + e, y, back), b = surf(T, q - e, y, back), y1 = Math.min(h, y + e), y0 = Math.max(T[0][0], y - e), c = surf(T, q, y1, back), d = surf(T, q, y0, back), u = a.map((v, i) => b[i] - v), w = c.map((v, i) => v - d[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; return n.map(v => v / l); }
const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

export function build(k, detail) {
  const far = detail > 0, { THREE } = k, P = { paint: [], matte: [], metal: [], glass: [], glow: [], signal: [] }, body = [], fl = [[], []], stop = [], { box, cyl, rod, tube } = k;
  // a small box with cut-off corners, its +z face bevelled: 44 triangles where kit's rounded one takes 400
  const rbox = (w, h, d, r, hex, ...p) => {
    const bv = Math.min(r * .5, d * .3), o = i => { const a = w / 2 - i, b = h / 2 - i, c = r * .8 - i * .6; return [[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]]; }, R = [[o(0), -d / 2], [o(0), d / 2 - bv], [o(bv), d / 2]], T = [], v = (i, n) => [...R[i][0][n % 8], R[i][1]];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 8; j++) T.push(v(i, j), v(i, j + 1), v(i + 1, j), v(i, j + 1), v(i + 1, j + 1), v(i + 1, j)); for (let j = 1; j < 7; j++) T.push(v(2, 0), v(2, j), v(2, j + 1), v(0, 0), v(0, j + 1), v(0, j));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.flat(), 3)); g.computeVertexNormals(); return k.paint(g, hex, ...p);
  };
  const both = f => [-1, 1].forEach(f);
  // cut a smooth skin into triangles and lay each on the right part of the livery sheet
  const arc = CAB.reduce((a, r, i) => [...a, i ? a[i - 1] + Math.hypot(r[0] - CAB[i - 1][0], r[1] - CAB[i - 1][1]) : 0], []), arcAt = y => { let i = 0; while (i < CAB.length - 2 && CAB[i + 1][0] < y) i++; return arc[i] + (arc[i + 1] - arc[i]) * Math.min(1, Math.max(0, (y - CAB[i][0]) / (CAB[i + 1][0] - CAB[i][0]))); };
  const wrap = (g, kind) => {
    g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i += 3) {
      const nx = n.getX(i) + n.getX(i + 1) + n.getX(i + 2), ny = n.getY(i) + n.getY(i + 1) + n.getY(i + 2), nz = n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2), ax = Math.abs(nx);
      for (let j = i; j < i + 3; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j); let q = ax > 1.75 ? uvSide(nx < 0, z, y) : kind === 'cab' ? uvFront(x, arcAt(y)) : kind === 'brow' && ny < 2.3 ? uvBrow(x, Math.min(2.6, Math.max(2.2, y))) : nz > 1.8 ? uvRear(x, y) : ny > 1 ? uvRoof(x, z) : [2030 / A, 2030 / A]; uv[j * 2] = q[0]; uv[j * 2 + 1] = 1 - q[1]; }
    } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); body.push(g);
  };
  /** a panel lying on the cab or brow; dome swells the middle */
  const patch = (T, q0, q1, y0, y1, nq, ny, off, hex, { back = BOXF, dome = 0, uv = false } = {}) => { const Q = span(q1, q0, nq), Yy = span(y0, y1, ny), g = k.skin(Yy.map((y, i) => Q.map((q, j) => { const a = 2 * i / ny - 1, b = 2 * j / nq - 1; return surf(T, q, y, back, off + dome * (1 - a ** 4) * (1 - b ** 4)); })), hex); if (uv) { const U = []; for (let i = 0; i < ny; i++) for (let j = 0; j < nq; j++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) U.push((j + a) / nq, (i + b) / ny); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); } return g; };

  // ---- cab skin, wheel arches cut out of the lower edge
  const archY = (z, sill, zw) => { const d = Math.abs(z - zw); return d < AR ? Math.max(sill, WR + Math.sqrt(AR * AR - d * d)) : sill; };
  const archZ = zw => Array.from({ length: 11 }, (_, i) => zw - Math.cos(i / 10 * Math.PI) * (AR - .002));
  const qs = far ? span(0, 1, 4) : span(0, 1, 10), zq = z => 1 + (z - WELL) / (BOXF - WELL), side = far ? [2] : [zq(-2.76), zq(AX[0] - AR - .004), ...archZ(AX[0]).map(zq), zq(AX[0] + AR + .004), 2], half = [...qs, ...side], cols = [...half.slice(1).reverse(), ...half.map(v => -v)];
  const rows = far ? [0, 2, 5, 7, 9, 12, 14].map(i => CAB[i]) : CAB;
  wrap(k.skin(rows.map(r => cols.map(q => { let y = r[0]; const a = Math.abs(q); if (a > 1 && !far) { const z = WELL + (BOXF - WELL) * (a - 1), b = archY(z, r[0] < .98 ? .36 : 0, AX[0]); if (y < .98) y = b + (y - .36) * (.98 - b) / .62; } return surf(CAB, q, y, BOXF); })), 0xffffff), 'cab');
  // ---- brow over the cab
  { const q = far ? span(0, 1, 3) : span(0, 1, 10), h = [...q, 2], c = [...h.slice(1).reverse(), ...h.map(v => -v)], R = far ? [0, 3, 6, 8].map(i => BROW[i]) : BROW; wrap(k.skin([...R.map(r => c.map(v => surf(BROW, v, r[0], BOXF + .06))), c.map(v => [Math.sign(v) * Math.min(1, Math.abs(v)) * .95, 2.74, BOXF + .06])], 0xffffff), 'brow'); }
  // ---- box body
  const ring = (z, g, sill = SILL) => { const r = .085, w = W - g, t = TOP - g, a = []; const yb = far ? sill : archY(z, sill, AX[1]); a.push([w, yb, z], [w, Math.max(1.4, yb), z]); const n = far ? 1 : 4; for (let i = 0; i <= n; i++) { const b = i / n * Math.PI / 2; a.push([w - r + Math.cos(b) * r, t - r + Math.sin(b) * r, z]); } a.push([0, t + .012, z]); return [...a, ...a.slice(0, -1).reverse().map(([x, y, q]) => [-x, y, q])]; };
  { const zs = far ? [[BOXF, .06], [BOXF + .07, 0], [REAR, 0]] : [[BOXF, .065], [BOXF + .02, .03], [BOXF + .07, 0], [AX[1] - AR - .004, 0], ...archZ(AX[1]).map(z => [z, 0]), [AX[1] + AR + .004, 0], [REAR - .045, 0], [REAR - .015, .012], [REAR, .035]];
    wrap(k.skin(zs.map(([z, g]) => ring(z, g)), 0xffffff), 'box');
    for (const [z, g, s] of [[REAR, far ? 0 : .035, 1], [BOXF, .065, -1]]) { const pts = ring(z, g).map(([x, y]) => [x, y]), f = new THREE.ShapeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(...q)))); if (s < 0) f.rotateY(Math.PI); f.translate(0, 0, z); wrap(k.paint(f, 0xffffff), 'box'); } }

  // ---- windows
  const dark = 0x0a0c0d, glaze = 0x131a1e, screen = patch(CAB, -.76, .76, 1.44, 2.13, far ? 4 : 16, far ? 1 : 4, .02, 0xffffff, { uv: true });
  P.paint.push(patch(CAB, -.82, .82, 1.4, 2.17, far ? 4 : 16, far ? 1 : 4, .013, dark));
  const win = (s, z0, z1, grow, off, hex) => { const n = far ? 1 : 3, r = []; for (const t of span(0, 1, n)) { const y = 1.43 - grow + t * (.68 + grow * 2), [, f, w, d] = at(CAB, y), a = Math.max(f + d + z0 - grow, -9), x = s * (w + off); r.push(span(0, 1, 2).map(u => [x, y, a + (z1 + grow - a) * u])); } if (s > 0) r.forEach(q => q.reverse()); return k.skin(r, hex); };
  both(s => { P.paint.push(win(s, .06, -1.17, .022, .004, dark)); P.glass.push(win(s, .08, -1.17, 0, .009, glaze)); if (!far) P.matte.push(box(.012, .7, .022, dark, s * .944, 1.77, -1.62, 0, 0, s * .1)); });
  const pane = (x, y, z, w, h, ry) => { P.matte.push(k.put(rbox(w + .07, h + .07, .03, .06, dark), { at: [x, y, z], rot: [0, ry, 0] })); P.glass.push(k.put(rbox(w, h, .036, .04, 0x1b2428), { at: [x, y, z], rot: [0, ry, 0] })); }, wn = far ? (x, y, z, w, h, ry) => { const g = k.put(k.card(w, h), { at: [x + Math.sin(ry) * .015, y, z + Math.cos(ry) * .015], rot: [0, ry, 0] }); k.shade(g, (a, b, c, q) => q.set(glaze)); P.glass.push(g); } : pane;
  wn(-W, 1.93, -.33, .56, .56, -Math.PI / 2); wn(W, 1.93, -.49, .4, .56, Math.PI / 2); both(s => wn(s * .47, 1.93, REAR, .58, .5, 0));

  // ---- blue lamps: dark lenses always there; lit shells that the siren switches on
  const LENS = 0x0b2c9e, LIT = 0x1f55ff, CORE = 0x9cc0ff;
  const lit = g => k.shade(g, (x, y, z, c) => c.set(LIT));
  both(s => { const [a, b] = s > 0 ? [.34, .93] : [-.93, -.34], n = far ? 2 : 10, m = far ? 1 : 5, side = s > 0 ? 0 : 1;
    if (!far) P.matte.push(patch(BROW, a - .025, b + .025, 2.29, 2.56, 10, 3, .005, 0x111315));
    P.glass.push(patch(BROW, a, b, 2.31, 2.54, n, m, far ? .02 : .002, LENS, { dome: far ? 0 : .05 }));
    const g = patch(BROW, a, b, 2.31, 2.54, n, m, far ? .035 : .008, LIT, { dome: far ? 0 : .056 }); if (!far) { const p = g.attributes.color, C = new THREE.Color(); for (let i = 0; i < p.count; i += 6) { const cell = i / 6, col = cell % 10, rw = Math.floor(cell / 10); C.set(rw >= 1 && rw <= 3 && col % 3 !== 0 ? CORE : LIT); for (let j = i; j < i + 6; j++) C.toArray(p.array, j * 3); } } fl[side].push(g);
    // corners at the back, sides, grille
    const lamp = (w, h, d, x, y, z, ry, f) => { if (!far) P.matte.push(k.put(rbox(w + .03, h + .03, .03, .02, 0x111315), { at: [x, y, z], rot: [0, ry, 0] })); const g = far ? box(w, h, d, LENS) : rbox(w, h, d, .02, LENS), o = far ? box(w + .01, h + .01, d + .02, LIT) : rbox(w + .006, h + .006, d + .012, .02, LIT); P.glass.push(k.put(g, { at: [x, y, z], rot: [0, ry, 0] })); fl[f].push(k.put(o, { at: [x, y, z], rot: [0, ry, 0] })); if (!far) for (let i = -1; i <= 1; i++) fl[f].push(k.put(box(w * .2, h * .5, d + .018, CORE, w * .29 * i), { at: [x, y, z], rot: [0, ry, 0] })); };
    lamp(.34, .13, .08, s * .8, 2.6, REAR, 0, 1 - side); lamp(.3, .11, .07, s * W, 2.66 - .05, 2.72, s * Math.PI / 2, side);
    if (!far) { lamp(.26, .09, .06, s * W, 2.61, .0, s * Math.PI / 2, 1 - side); const p = surf(CAB, s * .2, .9, BOXF, .03); lamp(.17, .055, .05, p[0], p[1], p[2], Math.PI, 1 - side); }
  });

  // ---- lights and nose
  if (far) { both(s => { P.glow.push(patch(CAB, s > 0 ? .5 : -.86, s > 0 ? .86 : -.5, .88, 1.07, 1, 1, .012, 0xe8e4d6)); P.glow.push(box(.12, .4, .03, 0xa01210, s * .97, .82, REAR + .01)); }); P.matte.push(patch(CAB, -.5, .5, .66, 1.03, 4, 1, .02, 0x101213), patch(CAB, -1, 1, .36, .6, 8, 1, .022, 0x202325), box(2.05, .16, .1, 0x1b1d1f, 0, .46, 3.2)); }
  else {
    both(s => {
      const r = (a, b) => s > 0 ? [a, b] : [-b, -a];
      P.paint.push(patch(CAB, ...r(.46, .93), .84, 1.085, 10, 5, .004, 0x0e1012, { dome: .012 }));                 // black headlamp housing
      for (const [q, rad] of [[.575, .06], [.70, .052]]) { const n = nrm(CAB, s * q, .955, BOXF), p = surf(CAB, s * q, .955, BOXF, .012), e = p.map((v, i) => v + n[i] * .022); P.metal.push(rod(p, e, rad + .012, 0xc4c9cc, rad + .004, 14)); P.glow.push(rod(p, p.map((v, i) => v + n[i] * .028), rad - .004, 0xe6e6dc, rad * .7, 14)); }
      P.signal.push(patch(CAB, ...r(.5, .84), 1.045, 1.064, 8, 1, .021, 0xcfd6da)); P.glow.push(patch(CAB, ...r(.82, .9), .88, 1.03, 2, 2, .012, 0xd87a14, { dome: .01 }));
      { const p = surf(CAB, s * .53, .47, BOXF, .012), n = nrm(CAB, s * .53, .47, BOXF); P.metal.push(rod(p, p.map((v, i) => v + n[i] * .02), .055, 0x8d9396, .05, 14)); P.glow.push(rod(p, p.map((v, i) => v + n[i] * .025), .04, 0xe9e6da, .03, 12)); }
      // rear clusters
      P.matte.push(rbox(.15, .56, .05, .03, 0x141618, s * .955, .86, REAR)); [[.24, 0xa80f0d, .17], [.06, 0xc96a10, .11], [-.08, 0xa80f0d, .13], [-.2, 0xd6d8d4, .08]].forEach(([y, c, h]) => P.glow.push(rbox(.115, h, .06, .015, c, s * .955, .84 + y - .02, REAR + .008))); stop.push(rbox(.12, .175, .066, .015, 0xff1a10, s * .955, 1.06, REAR + .008));
      P.glow.push(rbox(.1, .04, .03, .01, 0xa80f0d, s * .98, 2.42, REAR));
      for (const z of [-.6, .68, 2.2, 2.95]) P.glow.push(box(.03, .035, .09, 0xd98216, s * (W + .004), .455, z));
      P.glow.push(rbox(.3, .07, .04, .015, 0xdfe2df, s * W, 2.46, .62, 0, Math.PI / 2, 0));                                         // scene lamp
    });
    stop.push(rbox(.42, .035, .03, .01, 0xff1a10, 0, 2.655, REAR + .004)); P.glow.push(rbox(.41, .034, .026, .01, 0x8a0d0b, 0, 2.655, REAR + .002));
    P.matte.push(patch(CAB, -.44, .44, .66, 1.035, 14, 4, .014, 0x0b0c0d), patch(CAB, -1, 1, .365, .6, 24, 3, .006, 0x24282a, { dome: .016 }));
    for (const y of [.72, .8, .985]) P.matte.push(tube(span(-.42, .42, 8).map(q => surf(CAB, q, y, BOXF, .02)), .013, 0x3b4043, 10, 4));
    { const p = span(-.44, .44, 10); P.metal.push(tube([...p.map(q => surf(CAB, q, 1.03, BOXF, .016)), ...p.reverse().map(q => surf(CAB, q, .665, BOXF, .016)), surf(CAB, -.44, 1.03, BOXF, .016)], .011, 0x7c8285, 28, 4)); }
    P.matte.push(patch(CAB, -.8, .8, 1.385, 1.43, 16, 1, .014, 0x0d0f10));
    // wipers, both parked to the nearside
    for (const [a, b] of [[.62, -.02], [-.12, -.62]]) { const f = x => surf(CAB, Math.sign(x) * (Math.abs(x) / .97) ** 1.35 / 1.5, 1.46 + Math.abs(x - a) * .05, BOXF, .024), p = [f(a), f((a + b) / 2), f(b)]; P.matte.push(tube(p, .009, 0x08090a, 8, 4), rod(surf(CAB, a * .55, 1.41, BOXF, .02), p[1], .01, 0x0c0d0e)); }
  }

  // ---- below: chassis, wheel wells, trims
  P.matte.push(box(1.24, .42, 6, 0x0b0c0d, 0, .56, 0), box(2 * W - .16, .06, REAR - BOXF - .1, 0x0b0c0d, 0, SILL + (far ? .02 : .03), (REAR + BOXF) / 2 - (far ? 0 : 5)));
  if (!far) {
    P.matte.pop(); for (const [a, b] of [[BOXF, AX[1] - AR], [AX[1] + AR, REAR - .02]]) P.matte.push(box(2 * W - .06, .05, b - a, 0x0b0c0d, 0, SILL + .03, (a + b) / 2)); P.matte.push(box(1.9, .05, .7, 0x0b0c0d, 0, .385, -1.4), box(1.7, .05, .45, 0x0b0c0d, 0, .38, -2.92));
    both(s => {
      AX.forEach((zw, i) => {
        const x = s * (i ? W : 1.003), a = Array.from({ length: 13 }, (_, j) => { const b = Math.PI * (j / 12) * 1.06 - .03 * Math.PI; return [-Math.cos(b) * AR + zw, Math.sin(b) * AR + WR]; });
        const r = [a.map(([z, y]) => [x * .999, y, z]), a.map(([z, y]) => [s * .55, y, z])]; if (s < 0) r.reverse(); P.matte.push(k.skin(r, 0x0c0d0e));
        P.matte.push(tube(a.slice(1, -1).map(([z, y]) => [x + s * .002, y, z]), .021, 0x191c1e, 14, 4)); P.matte.push(box(.24, .3, .012, 0x0f1112, s * .92, .33, zw + AR + .03));
      });
      for (const [a, b] of [[BOXF + .05, AX[1] - AR - .02], [AX[1] + AR + .02, REAR - .02]]) P.matte.push(rbox(.035, .1, b - a, .012, 0x2a2e30, s * (W - .003), SILL + .03, (a + b) / 2));
      P.matte.push(rbox(.04, .07, .72, .015, 0x24282a, s * 1.0, .405, -1.44));                                                     // sill
      P.metal.push(box(.012, .012, REAR - BOXF - .16, 0x9a9f9f, s * (W + .003), 2.655 - .165 + .1, 1.08));                           // gutter rail
      // door handles, mirrors
      P.matte.push(rbox(.03, .035, .19, .012, 0x101214, s * 1.0, 1.3, -1.25), rbox(.03, .22, .05, .012, 0x101214, s * (W + .006), 1.52, s < 0 ? .1 : -.24));
      const m = s * 1.2, tilt = -s * .12; P.matte.push(k.put(rbox(.23, .4, .13, .035, 0x131516), { at: [m, 1.68, -2.02], rot: [0, tilt, 0] }), rod([s * .97, 1.52, -1.98], [m - s * .05, 1.56, -2.02], .028, 0x101214), rod([s * .95, 1.8, -1.96], [m - s * .05, 1.8, -2.02], .02, 0x101214)); const gl = k.put(k.card(.19, .24), { at: [m, 1.75, -1.956], rot: [0, tilt, 0] }), g2 = k.put(k.card(.19, .1), { at: [m, 1.555, -1.956], rot: [0, tilt, 0] }); for (const g of [gl, g2]) { k.shade(g, (a, b, c, q) => q.set(0x9fb0b8)); P.metal.push(g); } P.glow.push(k.put(rbox(.13, .025, .02, .008, 0xd98216), { at: [m, 1.6, -2.085], rot: [0, tilt, 0] }));
      // rear doors: hinges, grab bars
      for (const y of [.72, 1.4, 2.18]) P.metal.push(box(.03, .1, .026, 0x8f9596, s * .945, y, REAR + .012)); P.metal.push(tube([[s * .1, 1.25, REAR], [s * .1, 1.27, REAR + .05], [s * .1, 1.55, REAR + .05], [s * .1, 1.57, REAR]], .012, 0xb4b9ba, 8, 5));
    });
    P.matte.push(rbox(.1, .16, .035, .012, 0x111314, .1, 1.1, REAR + .005), box(.03, 1.72, .012, 0x15181a, 0, 1.42, REAR + .003));
    // sliding door rail and step on the nearside, filler flap on the offside
    P.metal.push(box(.022, .035, 1.2, 0x7d8384, -(W + .006), 1.47, .78), rbox(.2, .045, .95, .015, 0x8b9192, -(W - .02), .33, -.33)); P.matte.push(box(.16, .006, .88, 0x17191a, -(W - .005), .356, -.33)); P.matte.push(rbox(.02, .15, .15, .03, 0x20242a, W + .002, .65, .62));
    for (let i = 0; i < 5; i++) P.matte.push(box(.014, .014, .34, 0x1a1d1f, W + .003, .57 + i * .035, 2.47));
    // back step and tow eye
    P.matte.push(rbox(2.06, .17, .13, .03, 0x1b1e20, 0, .43, BACK - .065)); P.metal.push(box(1.5, .008, .11, 0x8a8f90, 0, .518, BACK - .06)); P.glow.push(...[-1, 1].map(s => rbox(.12, .04, .02, .008, 0xa80f0d, s * .8, .43, BACK - .005))); P.metal.push(cyl(.03, .03, .2, 0x5d6163, 10, -.62, .29, 3.02, Math.PI / 2));
    // roof: cooler, hatch, aerials
    P.paint.push(rbox(.86, .8, .15, .09, 0xdcdcd4, 0, TOP + .07, .1, Math.PI / 2, 0, 0), rbox(.5, .5, .06, .05, 0xcfd0c9, 0, TOP + .03, 2.5, Math.PI / 2, 0, 0)); for (let i = 0; i < 5; i++) P.matte.push(box(.5, .012, .03, 0x2a2d2e, 0, TOP + .146, -.1 + i * .08)); P.matte.push(rod([.6, TOP, -.4], [.62, TOP + .42, -.33], .007, 0x101010, .003, 5), rod([-.6, TOP, -.4], [-.61, TOP + .28, -.36], .007, 0x101010, .003, 5), rbox(.09, .16, .05, .03, 0x15181a, .3, TOP + .03, 1.7, Math.PI / 2, 0, 0));
  }

  // ---- wheels
  const wheel = (s, rear) => { const x = s * (rear ? .93 : .87), g = [];
    if (far) return [cyl(WR, WR, .16, 0x121314, 12, s * (rear ? 1.005 : .935), WR, 0, 0, 0, Math.PI / 2), cyl(.2, .2, .17, 0x8f9495, 8, s * (rear ? 1.008 : .94), WR, 0, 0, 0, Math.PI / 2)];
    const T = (p, hex, n) => { const l = k.lathe(p, hex, n); l.rotateZ(-s * Math.PI / 2); l.translate(x, 0, 0); g.push(l); };
    T([[.33, -.11], [WR, -.07], [WR, .07], [.335, .106], [.27, .112], [.215, .1]], 0x151617, 22);
    T(rear ? [[.216, .1], [.2, .085], [.185, -.03], [.12, -.05], [.1, -.02], [.09, .05], [0, .055]] : [[.216, .1], [.2, .09], [.185, .03], [.14, .07], [.1, .082], [.07, .085], [.062, .11], [0, .115]], 0xa3a8a9, 16);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, r = rear ? .105 : .118; g.push(cyl(.012, .013, .03, 0x5b6062, 4, x + s * (rear ? -.02 : .085), Math.cos(a) * r, Math.sin(a) * r, 0, 0, Math.PI / 2)); const h = a + Math.PI / 6; g.push(k.paint(new THREE.CircleGeometry(.021, 8), 0x1a1c1d, x + s * (rear ? -.03 : .066), Math.cos(h) * .158, Math.sin(h) * .158, 0, s * Math.PI / 2, 0)); } return g; };
  const extra = [{ geo: k.merge(body.map(g => { g.deleteAttribute('color'); return g; })), mat: sheetMat(k) }];
  extra.push(k.decal(screen, 1024, 600, windscreen, { key: 'ambulance-screen', rough: .09 }));
  if (!far) { // number plates: front white, back yellow
    const plate = (c, w, h) => { regPlate(c, 'N33 NAW', 0, 1, w / 520, 0); regPlate(c, 'N33 NAW', 0, h / 2 + 1, w / 520, 1); };
    const f = k.put(k.card(.52, .112), { rot: [0, Math.PI, 0], at: [0, .52, FRONT - .034] }), r = k.put(k.card(.52, .112), { at: [0, .43, BACK + .004] }); for (const [g, o] of [[f, .5], [r, 0]]) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) / 2 + o); } P.matte.push(rbox(.55, .14, .02, .01, 0x101112, 0, .52, FRONT - .023)); extra.push(k.decal(k.merge([f, r]), 512, 224, plate, { key: 'ambulance-plate' }));
  } else both(s => AX.forEach((z, i) => P.matte.push(...wheel(s, i).map(g => k.put(g, { at: [0, 0, z] })))));

  const glare = s => { const f = s > 0 ? 0 : 1, c = (w, h, x, y, z, ry) => k.card(w, h, x, y, z, 0, ry); return { f, front: [c(1.5, 1.1, s * .8, 2.43, -1.92, Math.PI), c(1.1, .9, s * 1.16, 2.43, -1.5, s * Math.PI / 2), c(.9, .7, s * (W + .06), 2.61, 2.72, s * Math.PI / 2)], back: [c(1.3, .95, s * .8, 2.6, REAR + .07, 0), ...(far ? [] : [c(.55, .4, s * .48, .9, -3.33, Math.PI)])] }; }, gl = [[], []];
  both(s => { const g = glare(s); gl[g.f].push(...g.front); gl[1 - g.f].push(...g.back); }); // front and flank lamps of one side answer the back ones of the other
  const joints = Object.fromEntries(['flashA', 'flashB'].map((n, i) => [n, { at: [0, 0, 0], parts: { signal: fl[i] }, extra: [{ geo: k.merge(gl[i]), mat: bloom(k) }] }]));
  if (!far) { joints.brake = { at: [0, 0, 0], parts: { signal: stop } }; AX.forEach((z, i) => joints['wheel' + i] = { at: [0, WR, z], parts: { matte: [wheel(-1, i), wheel(1, i)].flat() } }); }
  return {
    parts: P, extra, joints,
    animate(J, t, s) { // LED pattern: each half gives two quick blinks, then the other half answers
      const p = (t * 1.7 + .1) % 1, on = h => { const q = (p + h) % 1; return s.siren && (q < .17 || (q > .24 && q < .44)) ? 1 : 1e-4; };
      J.flashA.scale.setScalar(on(0)); J.flashB.scale.setScalar(on(.5)); if (J.brake) { J.brake.scale.setScalar(s.brake > .1 ? 1 : 1e-4); J.wheel0.rotation.x = J.wheel1.rotation.x = -(s.roll ?? 0) * .32 / WR; }
    },
  };
}
