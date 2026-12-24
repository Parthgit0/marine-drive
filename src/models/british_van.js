// A 1960s British delivery van on its morning round. The bodywork is Daniel Zhabotinsky's low-poly van (CC BY 4.0), shortened to the
// short-wheelbase length and sorted into real materials; paint, signwriting, wheels, trim and the scone on the roof are ours. Front faces -z.
export const meta = {
  id: 'british_van', name: 'The Flying Scone',
  about: 'An invented bakery with a real quarrel: in Devon the cream goes on a scone first, in Cornwall it is the jam.',
  kind: 'vehicle', demo: { roll: .3, speed: 0, brake: 1 },
};
const BLUE = '#5b9db4', CREAM = '#eee3c8', RED = '#a81f2b', DARK = '#1d2529', INK = '#7a1520', GOLD = '#d9a441';
const W = 2048, H = 2560, S = 455, Q = 480, FY = 1640;                       // lettering sheet: pixels, pixels a metre on the sides and on the ends
const Z = z => (z < -.28 ? z : z < .75 ? -.28 + (z + .28) * (.58 / 1.03) : z - .45) + .225;  // takes .45 m out of the load bay
const WHEEL = .33, AXF = Z(-1.63), AXR = Z(1.355), WAIST = 1.292;
const HW = [[.27, .84], [.53, .865], [.75, .9], [.95, .925], [1.15, .922], [1.2, .905], [1.28, .848], [1.32, .84], [1.7, .79], [1.86, .772]];  // half width by height
const hw = y => { for (let i = 1; i < HW.length; i++) if (y < HW[i][0]) { const [a, b] = HW[i - 1], [c, d] = HW[i]; return b + (d - b) * Math.max(0, (y - a) / (c - a)); } return HW.at(-1)[1]; };

// ---------- the painted sheet
const F1 = "Georgia, 'Times New Roman', serif";
function fit(c, s, w, h, font) { c.font = font.replace('$', 100); const m = c.measureText(s), k = Math.min(w / m.width, h / 72); c.font = font.replace('$', 100 * k); return k * 72; }
/** signwriter's letters: a drop shade, a fine outline, then the face; centred on x, standing on y */
function sign(c, s, x, y, w, h, { face = RED, shade = GOLD, line = null, d = .05, font = `bold $px ${F1}` } = {}) {
  c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; const k = fit(c, s, w, h, font);
  if (shade) { c.fillStyle = shade; for (let i = 6; i > 0; i--) c.fillText(s, x + k * d * i / 6 * 1.4, y + k * d * i / 6 * 1.4); }
  if (line) { c.strokeStyle = line; c.lineWidth = k * .07; c.strokeText(s, x, y); } c.fillStyle = face; c.fillText(s, x, y); c.restore();
}
function wing(c, x, y, s, r) { // one spread wing, s = 1 right or -1 left, r = length
  c.save(); c.translate(x, y); c.scale(s * r, r); c.lineWidth = .018; c.strokeStyle = INK; c.lineJoin = 'round';
  for (const [n, len, y0, wd, col] of [[7, 1, .0, .085, '#fffaf0'], [6, .7, -.03, .08, '#fbeed4'], [4, .42, -.06, .075, '#f3d9a4']]) for (let i = 0; i < n; i++) {
    const u = i / (n - 1), a = -.52 + u * .95, L = len * (1 - u * .52), bx = .02 + .1 * (1 - u), by = y0 - .1 + u * .2; c.save(); c.translate(bx, by); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, -wd * .6); c.quadraticCurveTo(L * .7, -wd * 1.5, L, -wd * .1); c.quadraticCurveTo(L * .8, wd * 1.1, 0, wd * .8); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  c.restore();
}
function scone(c, x, y, r) { // cut scone with jam and cream, r = half width
  c.save(); c.translate(x, y); c.scale(r, r); c.lineWidth = .06; c.strokeStyle = INK; c.lineJoin = 'round';
  c.fillStyle = '#d9a35a'; c.beginPath(); c.moveTo(-.86, .16); c.lineTo(-.8, .62); c.quadraticCurveTo(0, .78, .8, .62); c.lineTo(.86, .16); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#c4202e'; c.beginPath(); c.moveTo(-.95, .02); c.lineTo(-.97, .2); c.bezierCurveTo(-.95, .34, -.8, .32, -.72, .24); c.bezierCurveTo(-.6, .2, -.6, .5, -.48, .5); c.bezierCurveTo(-.36, .5, -.38, .24, -.2, .24); c.bezierCurveTo(.1, .24, .1, .36, .22, .36); c.bezierCurveTo(.34, .36, .36, .22, .52, .24); c.bezierCurveTo(.7, .26, .8, .34, .97, .2); c.lineTo(.95, .02); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#fffdf4'; c.beginPath(); c.moveTo(-.86, .12); c.bezierCurveTo(-1.18, .1, -1.16, -.26, -.86, -.26); c.bezierCurveTo(-.8, -.5, -.42, -.52, -.3, -.36); c.bezierCurveTo(-.16, -.58, .22, -.58, .32, -.38); c.bezierCurveTo(.5, -.54, .84, -.46, .86, -.24); c.bezierCurveTo(1.16, -.24, 1.16, .1, .86, .12); c.quadraticCurveTo(0, .24, -.86, .12); c.closePath(); c.fill(); c.stroke();
  c.lineWidth = .035; c.strokeStyle = '#d9c9a0'; for (const x of [-.5, .02, .52]) { c.beginPath(); c.arc(x, -.12, .17, .5, 2.6); c.stroke(); } c.lineWidth = .06; c.strokeStyle = INK;
  c.save(); c.translate(.05, -.42); c.rotate(-.2); c.fillStyle = '#e3b36c'; c.beginPath(); c.moveTo(-.8, .06); c.lineTo(-.84, -.3); c.quadraticCurveTo(-.78, -.52, -.5, -.54); c.quadraticCurveTo(0, -.62, .5, -.54); c.quadraticCurveTo(.8, -.5, .84, -.3); c.lineTo(.8, .06); c.quadraticCurveTo(0, .2, -.8, .06); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#b97733'; c.beginPath(); c.ellipse(0, -.42, .62, .1, 0, 0, 7); c.fill(); c.strokeStyle = '#c08a45'; c.lineWidth = .04; c.beginPath(); c.moveTo(-.7, -.12); c.quadraticCurveTo(-.2, -.04, .1, -.13); c.quadraticCurveTo(.4, -.2, .72, -.1); c.stroke(); c.restore();
  c.restore();
}
function sheet(c) {
  const poly = (p, X, Y) => { c.beginPath(); p.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](X(a), Y(b))); };
  const seam = (p, X, Y, s) => { poly(p, X, Y); c.strokeStyle = 'rgba(20,24,26,.8)'; c.lineWidth = s * .009; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = s * .003; c.save(); c.translate(s * .006, s * .004); c.stroke(); c.restore(); };
  const grime = (x, y, w, h, Y) => { const g = c.createLinearGradient(0, Y(.8), 0, Y(.27)); g.addColorStop(0, 'rgba(88,76,58,0)'); g.addColorStop(.6, 'rgba(88,76,58,.16)'); g.addColorStop(1, 'rgba(70,60,48,.5)'); c.fillStyle = g; c.fillRect(x, y, w, h); };
  const base = (x, y, w, h, Y, s) => { c.fillStyle = CREAM; c.fillRect(x, y, w, h); c.fillStyle = BLUE; c.fillRect(x, Y(WAIST), w, y + h - Y(WAIST)); c.fillStyle = RED; c.fillRect(x, Y(WAIST + .009), w, s * .02); c.fillStyle = CREAM; c.fillRect(x, Y(WAIST - .024), w, s * .006); };
  for (const sd of [-1, 1]) {
    const oy = sd < 0 ? 0 : 820, X = z => (sd < 0 ? z + 2.25 : 2.25 - z) * S, Y = y => oy + (2.05 - y) * S; c.save(); c.beginPath(); c.rect(0, oy, W, 820); c.clip(); base(0, oy, W, 820, Y, S);
    // door, bonnet edge, side loading panel
    seam([[Z(-.3), 1.86], [Z(-.302), .33], [Z(-1.095), .33], [Z(-1.17), .525], [Z(-1.23), .675], [Z(-1.275), .9], [Z(-1.288), 1.27], [Z(-.96), 1.86]], X, Y, S);
    c.fillStyle = DARK; poly([[Z(-1.19), 1.33], [Z(-.38), 1.33], [Z(-.38), 1.81], [Z(-.86), 1.81], [Z(-.93), 1.79]], X, Y); c.fill();
    seam([[Z(.76), .3], [Z(.76), .3]], X, Y, S); c.fillStyle = 'rgba(30,34,36,.75)'; for (let i = 0; i < 7; i++) c.fillRect(X(Z(1.72)) - 26, Y(1.72 - i * .04), 52, 6); c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 7; i++) c.fillRect(X(Z(1.72)) - 26, Y(1.72 - i * .04) + 6, 52, 3);
    // the name on the cream
    const m = X(.66); sign(c, 'THE FLYING', m, Y(1.68), S * .8, S * .092, { shade: null, face: '#2f6f88' }); sign(c, 'SCONE', m, Y(1.375), S * 1.2, S * .262, { line: INK, d: .06 });
    for (const q of [-1, 1]) { c.strokeStyle = GOLD; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(m + q * S * .43, Y(1.725)); c.bezierCurveTo(m + q * S * .48, Y(1.77), m + q * S * .53, Y(1.68), m + q * S * .62, Y(1.725)); c.stroke(); c.fillStyle = GOLD; c.beginPath(); c.arc(m + q * S * .62, Y(1.725), 7, 0, 7); c.fill(); }
    // crest on the door
    const dx = X(Z(-.77)); wing(c, dx + 34, Y(.885), 1, 134); wing(c, dx - 34, Y(.885), -1, 134); scone(c, dx, Y(.885), 64); sign(c, 'BAKED BEFORE', dx, Y(.655), S * .52, S * .055, { shade: null, face: CREAM }); sign(c, 'BREAKFAST', dx, Y(.575), S * .52, S * .055, { shade: null, face: CREAM });
    // what is on board
    const it = `italic bold $px ${F1}`; sign(c, 'Buns, Crumpets & Cream Teas', X(.98), Y(1.02), S * 1.86, S * .13, { face: CREAM, shade: '#2b5f75', font: it }); c.fillStyle = CREAM; c.fillRect(X(.98) - S * .9, Y(.945), S * 1.8, 3);
    sign(c, 'STILL', X(.27), Y(.76), S * .4, S * .1, { shade: '#2b5f75', face: '#fff3cf' }); sign(c, 'WARM', X(.27), Y(.62), S * .44, S * .1, { shade: '#2b5f75', face: '#fff3cf' });
    c.fillStyle = '#131415'; for (const a of [AXF, AXR]) { c.beginPath(); c.arc(X(a), Y(WHEEL), S * .372, 0, 7); c.fill(); }
    grime(0, oy, W, 820, Y); for (const a of [AXF, AXR]) { const g = c.createRadialGradient(X(a), Y(WHEEL), S * .4, X(a), Y(WHEEL), S * .62); g.addColorStop(0, 'rgba(50,46,40,.55)'); g.addColorStop(1, 'rgba(50,46,40,0)'); c.fillStyle = g; c.fillRect(X(a) - S * .65, Y(1), S * 1.3, S * .75); }
    c.restore();
  }
  for (const back of [0, 1]) {
    const ox = back ? 912 : 0, X = x => ox + (back ? .95 + x : .95 - x) * Q, Y = y => FY + (2.05 - y) * Q; c.save(); c.beginPath(); c.rect(ox, FY, 912, H - FY); c.clip(); base(ox, FY, 912, H - FY, Y, Q);
    if (back) {
      c.fillStyle = DARK; for (const q of [-1, 1]) { poly([[q * .12, 1.39], [q * .53, 1.39], [q * .5, 1.73], [q * .1, 1.73]], X, Y); c.fill(); }
      seam([[0, 1.86], [0, .53]], X, Y, Q); for (const q of [-1, 1]) seam([[q * .615, 1.86], [q * .67, 1.2], [q * .675, .54]], X, Y, Q);
      for (const [q, a] of [[-1, 'JAM'], [1, 'CREAM']]) { const m = X(q * .335); sign(c, a, m, Y(1.0), Q * .5, Q * .13, { face: q < 0 ? RED : '#fffdf2', line: q < 0 ? '#fff3dc' : null, shade: q < 0 ? null : '#2b5f75' }); sign(c, 'FIRST?', m, Y(.86), Q * .4, Q * .068, { face: CREAM, shade: null }); }
      for (const q of [-1, 1]) { c.fillStyle = '#a01414'; c.fillRect(X(q * .765) - 20, Y(1.13), 40, 110); }
    } else {
      c.fillStyle = DARK; poly([[-.82, 1.35], [.82, 1.35], [.76, 1.74], [.6, 1.79], [-.6, 1.79], [-.76, 1.74]], X, Y); c.fill();
      seam([[-.6, 1.27], [-.565, .87], [.565, .87], [.6, 1.27]], X, Y, Q);
      for (const q of [-1, 1]) { c.fillStyle = '#d8d6cc'; c.beginPath(); c.arc(X(q * .765), Y(.99), 44, 0, 7); c.fill(); } c.fillStyle = '#c4c8ca'; c.fillRect(X(.66), Y(.79), 1.32 * Q, .2 * Q); c.fillStyle = '#15181a'; c.fillRect(X(.6), Y(.77), 1.2 * Q, .14 * Q);
    }
    grime(ox, FY, 912, H - FY, Y); c.restore();
  }
  c.fillStyle = CREAM; c.fillRect(1824, FY, 224, 920); const g = c.createLinearGradient(0, FY, 0, FY + 600); g.addColorStop(0, 'rgba(120,110,90,.0)'); g.addColorStop(1, 'rgba(120,110,90,.18)'); c.fillStyle = g; c.fillRect(1824, FY, 224, 600);
  c.fillStyle = '#101112'; c.fillRect(1824, 2500, 224, 60); c.strokeStyle = '#c9ccce'; c.lineWidth = 3; c.strokeRect(1829, 2505, 214, 50); sign(c, 'BUN 57D', 1936, 2546, 190, 34, { face: '#e4e6e6', shade: null, font: "bold $px 'Arial Narrow', Arial, sans-serif" });
}
let skinMat = null;
function bodyMat(THREE) {
  if (skinMat) return skinMat; const e = document.createElement('canvas'); e.width = W; e.height = H; sheet(e.getContext('2d')); const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  skinMat = new THREE.MeshPhysicalMaterial({ map: t, roughness: .36, clearcoat: .7, clearcoatRoughness: .14 }); skinMat.name = 'british_van'; return skinMat;
}
/** Lays the painted sheet on by position: sides, front, back and roof each take their own part. */
function project(THREE, g) {
  const P = g.attributes.position, n = P.count, uv = new Float32Array(n * 2), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); d.fromBufferAttribute(P, i + 2).sub(a); const m = b.cross(d).normalize(), cz = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3, cy = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3;
    const k = (m.y > .55 && cy > 1.87) || (m.y > .25 && cy > 1.8 && cz < -.5) ? 'roof' : Math.abs(m.x) > .62 || (Math.abs(m.x) > Math.abs(m.z) && cz > -1.6) ? 'side' : cz < 0 ? 'front' : 'back';
    for (let j = i; j < i + 3; j++) { const x = P.getX(j), y = P.getY(j), z = P.getZ(j); let u, v;
      if (k === 'roof') { u = 1936 + x * 90; v = FY + 60 + (z + 2) * 120; } else if (k === 'side') { const s = a.x < 0 ? -1 : 1; u = (s < 0 ? z + 2.25 : 2.25 - z) * S; v = (s < 0 ? 0 : 820) + (2.05 - y) * S; } else { u = k === 'back' ? 912 + (.95 + x) * Q : (.95 - x) * Q; v = FY + (2.05 - y) * Q; }
      uv[j * 2] = u / W; uv[j * 2 + 1] = 1 - v / H; }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}

// ---------- sorting the scanned mesh: its texture layout says what every triangle is made of (numbers are sheet positions, 0..1932)
const inside = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
const SCREEN = [[137, 676], [300, 715], [310, 790], [310, 1290], [298, 1326], [150, 1390], [66, 1200], [53, 1020], [66, 850]], DOOR = [[474, 1019], [777, 1019], [777, 1203], [604, 1203], [562, 1183]];
function kindOf(u, v, y, z, x) {
  if (u < 362 && v < 580 && y < .75) return 'drop';
  if (inside(SCREEN, u, v) || inside(DOOR, u, v)) return 'glass'; if (v > 345 && v < 474 && ((u > 1484 && u < 1622) || (u > 1706 && u < 1850))) return 'glass';
  if (Math.hypot(u - 1403, v - 1767) < 50) return 'head'; if (Math.hypot((u - 1460) / 42, (v - 1683) / 30) < 1) return 'tail'; if (Math.hypot((u - 1478) / 27, (v - 1760) / 44) < 1) return 'amber';
  if ((v > 1545 && u > 1310) || (u > 1765 && v > 1232)) return 'metal'; if ((v > 1505 && u < 884) || (v > 1690 && u < 1110)) return 'dark'; return 'body';
}

function sconeOnTop(k, far) { // tall, craggy and pale at the sides, egg-washed on top: a scone and not a burger
  const { THREE, lathe, shade, hash, paint } = k, seg = far ? 9 : 16, wob = (g, a) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), t = Math.atan2(z, x), f = 1 + a * (Math.sin(t * 3 + y * 11) + .7 * Math.sin(t * 5 - y * 19)); p.setX(i, x * f); p.setZ(i, z * f); p.setY(i, y + a * .5 * Math.sin(t * 2 + 1) * (y > .3 ? 1 : 0)); } return g; };
  const blob = (hex, sx, sy, sz, x, y, z) => { const g = new THREE.IcosahedronGeometry(1, 1); g.scale(sx, sy, sz); const n = g.attributes.normal, p = g.attributes.position; for (let i = 0; i < n.count; i++) { const v = new THREE.Vector3(p.getX(i) / sx, p.getY(i) / sy, p.getZ(i) / sz).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return paint(g, hex, x, y, z); };
  const bake = g => shade(g, (x, y, z, c) => { const t = Math.atan2(z, x), r = Math.hypot(x, z), n = .5 + .5 * Math.sin(t * 5 + y * 40) * Math.sin(x * 31 + z * 23), top = Math.min(1, Math.max(0, (y - .42) / .05)); c.lerp(new THREE.Color(0xb06a28), top * (.75 + n * .25) * (r < .29 ? 1 : .5)); c.multiplyScalar(.88 + n * .16); });
  const low = bake(wob(lathe([[.24, .0], [.268, .02], [.276, .07], [.262, .1], [.274, .15], [.25, .17], [0, .17]], 0xe3bd80, seg), .02)), top = bake(wob(lathe([[0, .255], [.25, .25], [.274, .275], [.262, .33], [.275, .37], [.268, .43], [.22, .475], [.11, .5], [.001, .505]], 0xe3bd80, seg), .02));
  k.put(top, { at: [.012, .065, 0], rot: [.03, 0, -.17] }); const jam = [wob(lathe([[.2, .165], [.29, .165], [.302, .18], [.29, .197], [.2, .2]], 0xa30f1e, seg), .03)], cream = [wob(lathe([[.2, .19], [.282, .192], [.308, .235], [.292, .29], [.2, .325], [0, .33]], 0xfbf6e6, seg), .03)], fruit = [];
  if (!far) { for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .3; jam.push(blob(0xa30f1e, .05, .022, .03, Math.cos(a) * .278, .172, Math.sin(a) * .278)); } for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .1, h = -Math.cos(a) * .035; cream.push(blob(0xfdf9ec, .085, .062 + h * .5, .085, Math.cos(a) * .25, .265 + h, Math.sin(a) * .25)); } for (let i = 0; i < 7; i++) { const a = i * 2.4, u = i % 2; fruit.push(paint(new THREE.IcosahedronGeometry(.013, 0), 0x5b3420, Math.cos(a) * .272, u ? .3 + hash(i, 1) * .1 : .04 + hash(i, 1) * .1, Math.sin(a) * .272)); } }
  return { matte: [low, top, ...fruit], paint: [...jam, ...cream] };
}
/** a wing reaching out along +x, leading edge forward (-z), hinged at the origin */
function wing3d(k, far) {
  const { THREE, plate, put } = k, out = [], leaf = (L, w, hex) => { const p = [[0, -w * .3], [L * .45, -w * .52], [L * .86, -w * .42], [L, -w * .02], [L * .9, w * .3], [L * .5, w * .5], [0, w * .32]]; return far ? put(k.box(L, .012, w * .8, hex), { at: [L / 2, 0, 0] }) : put(plate(p, .011, hex), { rot: [Math.PI / 2, 0, 0] }); };
  for (const [n, len, y, w, hex, x0, x1] of far ? [[4, .5, 0, .15, 0xf4efe2, .05, .3]] : [[7, .56, 0, .125, 0xf6f2e8, .03, .33], [6, .36, .013, .11, 0xe9dfca, .02, .31], [4, .2, .026, .11, 0xfaf7ef, .02, .29]]) for (let i = 0; i < n; i++) { const u = i / (n - 1), a = 1.28 - u * 1.12, L = len * (.62 + u * .38); out.push(put(leaf(L, w, i % 2 ? hex : hex - 0x060606), { at: [x0 + (x1 - x0) * u, y - i * .0012, -.03 - u * .03], rot: [0, -a, 0] })); }
  if (!far) out.push(k.rod([-.02, .012, -.05], [.36, .016, -.09], .032, 0xfaf7ef, .02, 6)); return out;
}
function wheels(k, far) {
  const { lathe, cyl, box, put } = k, seg = far ? 10 : 24, tyre = [], rim = [], R = WHEEL, turn = s => ({ at: [s * (far ? .82 : .755), 0, 0], rot: [0, 0, -s * Math.PI / 2] });
  for (const s of [-1, 1]) {
    tyre.push(put(lathe(far ? [[.2, -.09], [R, -.08], [R, .08], [.2, .095]] : [[.26, -.1], [R - .012, -.088], [R, -.066], [R, .066], [R - .012, .088], [.27, .1], [.262, .096], [.215, .094], [.2, .08]], 0x1b1c1d, seg), turn(s)));
    rim.push(put(lathe(far ? [[.2, .09], [.12, .05], [.001, .09]] : [[.212, .09], [.203, .1], [.185, .07], [.175, .045], [.108, .066]], 0xe6dcc2, seg), turn(s))); if (far) continue;
    rim.push(put(lathe([[.112, .062], [.106, .08], [.07, .1], [.001, .11]], 0xc6cacd, 16), turn(s)), put(lathe([[.045, .1], [.036, .114], [.001, .116]], 0xa81f2b, 10), turn(s)));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; tyre.push(put(put(box(.03, .004, .014, 0x0c0c0d), { at: [0, .0545, .148], rot: [.3, 0, 0] }), { rot: [0, a, 0] })); put(tyre.at(-1), turn(s)); }
  }
  return { matte: tyre, paint: rim };
}

export async function build(k, detail) {
  const { THREE, box, cyl, torus: _t, put, mirror, skin, paint, card } = k, far = detail > 0, X = Math.PI / 2, CH = 0xc3c7ca, rod = (a, b, r, hex) => k.rod(a, b, r, hex, r, 5), rbox = (w, h, d, r, hex, ...p) => paint(k.plate([[-w / 2, -h / 2 + r], [-w / 2 + r, -h / 2], [w / 2 - r, -h / 2], [w / 2, -h / 2 + r], [w / 2, h / 2 - r], [w / 2 - r, h / 2], [-w / 2 + r, h / 2], [-w / 2, h / 2 - r]], d, hex), hex, ...p), torus = (R, r, hex) => paint(new THREE.TorusGeometry(R, r, 5, 20), hex);
  const parts = { glass: [], clear: [], metal: [], matte: [], glow: [], paint: [] }, bodies = [], anim = (J, t, s) => { const r = -(s.roll ?? 0); J.front.rotation.x = r; J.rear.rotation.x = r; const v = Math.min(1, (s.speed ?? 0) / 6), a = .62 + Math.sin(t * (2)) * .05 + Math.sin(t * 9) * .3 * v; J.wingR.rotation.z = a; J.wingL.rotation.z = -a; const b = s.brake > .1 ? 1 : 1e-4; J.brake.scale.set(b, b, b); };
  const w = wheels(k, far), wing = wing3d(k, far), top = sconeOnTop(k, far), ST = [0, 2.045, .15], lens = [];
  const joints = { front: { at: [0, WHEEL, AXF], parts: w }, rear: { at: [0, WHEEL, AXR], parts: k.copy([w.matte].flat()) && { matte: k.copy(w.matte), paint: k.copy(w.paint) } }, wingR: { at: [.27, ST[1] + .2, ST[2]], parts: { matte: wing } }, wingL: { at: [-.27, ST[1] + .2, ST[2]], parts: { matte: put(k.copy(wing), { scale: [-1, 1, 1] }) } }, brake: { at: [0, 0, 0], parts: { signal: lens } } };
  parts.matte.push(...put(top.matte, { at: ST })); parts.paint.push(...put(top.paint, { at: ST }));
  if (far) { // a plain loft in the same paint, windows and lamps painted on
    const ys = [.27, .75, 1.15, 1.29, 1.86], st = [[-2.4, 1.1], [-2.3, 1.14], [-1.72, 1.3], [-1.18, 1.82], [-.85, 1.98], [.75, 2], [2.0, 1.97], [2.13, 1.87]], rows = st.map(([z, top], i) => { const last = i === st.length - 1, e = i === 0, half = ys.map(y => { const Y = Math.min(y, top - .01); return [hw(Y) * (e ? .93 : 1), Y, Z(last ? 2.13 + (1.86 - Math.max(1.15, Y)) * .34 : e && Y < 1 ? -2.33 : z)]; }), cr = [.6, .2].map((x, j) => [x, Math.min(top - .02 + j * .02, 2), Z(z)]); const r = [...half, ...cr]; return [...r, ...r.slice().reverse().map(([x, y, q]) => [-x, y, q])]; });
    const cap = r => { const n = r.length, p = []; for (let j = 0; j < n / 2 - 1; j++) p.push([r[j], r[j + 1], r[n - 2 - j], r[n - 1 - j]]); return p; }, T = []; for (const [a, b, c, d] of cap(rows[0])) T.push(...a, ...c, ...b, ...a, ...d, ...c); for (const [a, b, c, d] of cap(rows.at(-1))) T.push(...a, ...b, ...c, ...a, ...c, ...d); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.computeVertexNormals();
    bodies.push(paint(skin(rows, 0xffffff, { smooth: false }), 0xffffff), paint(g, 0xffffff));
    parts.matte.push(box(1.7, .25, 4.0, 0x141516, 0, .36, 0));
    parts.metal.push(box(1.76, .12, .14, CH, 0, .45, Z(-2.38)), box(1.72, .12, .12, CH, 0, .46, Z(2.38))); parts.glow.push(...mirror(cyl(.09, .09, .02, 0xfff0cf, 10, .765, .99, Z(-2.4), X)), ...mirror(box(.09, .22, .03, 0x86100f, .765, 1.02, Z(2.4)))); lens.push(...mirror(box(.09, .1, .02, 0xff2418, .765, 1.01, Z(2.42)))); delete parts.glass; delete parts.clear;
  } else {
    const [src] = await k.scan('british_van'), g = src.geo, P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, ix = g.index.array, B = {}, box3 = {}, c = new THREE.Color();
    for (let i = 0; i < ix.length; i += 3) {
      const t = [ix[i], ix[i + 1], ix[i + 2]], m = f => (f(t[0]) + f(t[1]) + f(t[2])) / 3, u = m(j => UV.getX(j)) * 1932, v = m(j => UV.getY(j)) * 1932, y = m(j => P.getY(j)), z = m(j => P.getZ(j)), x = m(j => P.getX(j)), kd = kindOf(u, v, y, z, x); 
      let q = kd === 'glass' && z < 0 ? 'cab' : kd; if (kd === 'drop' || (kd === 'dark' && y < .47 && Math.abs(x) > .4 && z > -2)) continue; if (kd === 'tail') q = 'amber'; if (kd === 'amber') q = y > 1.06 ? 'amberTail' : y < .96 ? 'clear' : 'red'; const o = B[q] ??= { p: [], n: [] }; for (const j of t) { o.p.push(P.getX(j), P.getY(j), Z(P.getZ(j))); o.n.push(N.getX(j), N.getY(j), N.getZ(j)); }
      if (kd === 'head' && x > 0) (box3.head ??= new THREE.Box3()).expandByPoint(new THREE.Vector3(x, y, Z(z)));
    }
    const geo = (o, hex) => { const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); return paint(r, hex); };
    for (const [q, slot, hex] of [['glass', 'glass', 0x1a2226], ['cab', 'clear', 0x1a2b1a], ['metal', 'metal', CH], ['dark', 'matte', 0x1c1d1e], ['head', 'glow', 0xfff0cf], ['amber', 'paint', 0xe08a1c], ['amberTail', 'paint', 0xd9801a], ['clear', 'paint', 0xd9d6cc], ['red', 'glow', 0x86100f]]) if (B[q]) parts[slot].push(geo(B[q], hex));
    bodies.push(geo(B.body, 0xffffff));
    { // the cab: the shell seen from inside, bulkhead, dash, seats, and the baker on the right in his tall hat
      const o = { p: [], n: [] }, p = B.body.p, n = B.body.n, X0 = .37, Z0 = -.4, SKIN = 0xd2a183, COAT = 0xe9e6dc, orb = (r, hex, at, sc = 1) => put(paint(new THREE.SphereGeometry(r, ...(r > .05 ? [10, 7] : [6, 4])), hex), { at, scale: sc });
      for (let i = 0; i < p.length; i += 9) { const y = (p[i + 1] + p[i + 4] + p[i + 7]) / 3, z = (p[i + 2] + p[i + 5] + p[i + 8]) / 3; if (z > .1 || y < 1.27 || (z < -1.5 && y < 1.34)) continue; for (const j of [i, i + 6, i + 3]) { o.p.push(...[0, 1, 2].map(c => p[j + c] - n[j + c] * .014)); o.n.push(-n[j], -n[j + 1], -n[j + 2]); } }
      const wall = [[-.86, .8], [.86, .8], [.835, 1.3], [.785, 1.7], [.74, 1.85], [.52, 1.945], [0, 1.968], [-.52, 1.945], [-.74, 1.85], [-.785, 1.7], [-.835, 1.3]];
      parts.matte.push(geo(o, 0x8d8877), put(k.plate(wall, .02, 0x6d6a5f), { at: [0, 0, -.03] }), box(1.6, .02, 1.3, 0x1c1d1e, 0, .82, -.7), box(1.5, .2, .2, 0x23282b, 0, 1.2, -.98), box(1.02, .2, .28, 0x2c3336, 0, 1.2, -1.2),
        rbox(.52, .62, .1, .05, 0x3b2a24, X0, 1.18, -.2), rbox(.78, .62, .1, .05, 0x3b2a24, -.36, 1.18, -.2), put(torus(.2, .014, 0x111213), { at: [X0, 1.3, -.83], rot: [-.75, 0, 0] }), rod([X0, 1.29, -.84], [X0, 1.12, -1.1], .022, 0x15181a),
        k.lathe([[.086, 0], [.086, .07], [.112, .11], [.11, .16], [.07, .185], [0, .19]], 0xf6f3ea, 12, X0, 1.6, Z0 - .01));
      const him = k.crew(k, { head: [X0, 1.55, Z0 - .02], low: .95, wheel: [X0, 1.32, Z0 - .43, .165], coat: COAT, skin: SKIN, hair: 0x6b4a33, shirt: 0xa81f2b, beard: .6 }); for (const n in him) (parts[n] ||= []).push(...him[n]);
    }
    // trim
    const hz = box3.head.min.z; parts.metal.push(...mirror(put(torus(.096, .012, 0xd4d7d9), { at: [.765, .99, hz + .012] })));
    for (const s of [-1, 1]) {
      const at = (y, z, o = 0) => [s * (hw(y) + o), y, Z(z)];
      parts.metal.push(rbox(.018, .022, .13, .008, 0xd0d3d5, ...at(1.12, -.42, .03)), box(.03, .02, .02, CH, ...at(1.12, -.475, .012)), box(.03, .02, .02, CH, ...at(1.12, -.37, .012)));                         // door handles
      const m = [s * .83, 1.14, Z(-1.72)], e = [s * .9, 1.36, Z(-1.75)]; parts.metal.push(rod(m, e, .009, CH), cyl(.02, .026, .014, CH, 8, m[0], m[1] + .008, m[2]), put(k.lathe([[.001, -.035], [.05, -.028], [.078, 0], [.078, .008]], 0xd0d3d5, 14), { at: e, rot: [X + .05, 0, 0] })); parts.glass.push(put(cyl(.074, .074, .004, 0x8b979c, 14), { at: [e[0], e[1], e[2] + .009], rot: [X + .05, 0, 0] })); // wing mirrors
      const scr = (x, y) => [x, y, Z(-1.67 + (y - 1.34) * 1.03 + .34 * (x / .83) ** 2 - .05)], a0 = s < 0 ? -.52 : .12, p0 = scr(a0 + .2, 1.335); p0[1] += .012; parts.matte.push(rod(scr(a0 - .02, 1.40), scr(a0 + .4, 1.385), .008, 0x111213), rod(p0, scr(a0 + .2, 1.40), .006, 0x222425));   // wipers
      parts.metal.push(rbox(.05, .13, .06, .012, CH, s * .36, .455, Z(-2.42)), rbox(.05, .13, .05, .012, CH, s * .36, .46, Z(2.42)));                                                      // overriders
      parts.matte.push(rbox(.02, .16, .2, .006, 0x18191a, s * .77, .27, AXR + .42)); for (const y of [.72, 1.2, 1.62]) parts.paint.push(cyl(.013, .013, .07, y > 1.29 ? 0xe4d9be : 0x5490a6, 8, s * (y > 1.29 ? .635 : .68), y, Z(y > 1.29 ? 2.17 + (1.86 - y) * .33 : 2.385)));  // mud flaps, hinges
    }
    parts.metal.push(rbox(.022, .1, .03, .008, CH, .05, 1.17, Z(2.40)), cyl(.034, .038, .02, CH, 16, -hw(.78) - .006, .78, 1.84, 0, 0, X), cyl(.022, .022, .2, 0x6d6a66, 8, .5, .3, Z(2.24), X)); // rear handle, filler cap, exhaust
    parts.paint.push(cyl(.038, .038, .002, 0xe9dfa8, 16, 0, 0, 0)); put(parts.paint.at(-1), { at: [-.6, 1.43, Z(-1.67 + .09 * 1.03 + .34 * (.6 / .83) ** 2 - .014)], rot: [-.76, .5, 0] });      // tax disc
    lens.push(...mirror(box(.075, .085, .006, 0xff2418, .764, 1.01, Z(2.412))));
  }
  // scone's mounting and the number plates
  parts.paint.push(cyl(.24, .25, .05, 0xe6dabd, far ? 9 : 22, 0, 2.02, ST[2]));
  const plates = [put(card(.52, .125), { at: [0, .455, Z(-2.462)], rot: [0, Math.PI, 0] }), put(card(.52, .125), { at: [0, .64, Z(2.425)] })]; for (const p of plates) { const q = p.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, (1824 + q.getX(i) * 224) / W, (60 * q.getY(i)) / H); }
  parts.matte.push(box(.54, .14, .02, 0x101112, 0, .455, Z(-2.45)), box(.54, .14, .02, 0x101112, 0, .64, Z(2.413)));
  const skinGeo = k.merge([project(THREE, k.merge(bodies)), ...plates]); return { parts, extra: [{ geo: skinGeo, mat: bodyMat(THREE) }], joints, animate: anim };
}
