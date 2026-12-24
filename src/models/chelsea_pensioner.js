// A Chelsea Pensioner in ceremonial scarlets: long coat with brass buttons, five medals, white gloves, tricorne, stick. Front faces -z, so his right is +x.
// Nobody in particular. The face and hair are painted on one small canvas, the way the Yeoman Warder's are; everything else is plain geometry.
export const meta = {
  id: 'chelsea_pensioner', name: 'Chelsea Pensioner',
  about: 'Residents of the Royal Hospital are retired soldiers. The three-cornered hat comes out for ceremonies, the peaked cap for other days.',
  kind: 'person', demo: {},
};
const RED = 0xa3131b, NAVY = 0x151a2c, BLK = 0x151417, WHITE = 0xe9e6dd, GOLD = 0xd3a548, SKIN = 0xd29a80, WOOD = 0x4f2f1b;
const STICK = [.372, 0, -.185], GRIP = .93, WAIST = 1.0, CHIN = 1.522, D = Math.PI / 180; // the stick's foot, height of its handle, the pivots

// the painted sheet, 512 x 384 units: x by angle, 110 degrees either side of the nose; y .19 at the top to -.04. Hair and beard along the foot
function draw(c, W, k) {
  const { hash, lerp } = k; c.scale(W / 512, W / 512); const cs = h => '#' + h.toString(16).padStart(6, '0');
  const oval = (x, y, a, b, col, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
  const blob = (x, y, r, col, sy = 1) => { c.save(); c.translate(x, y); c.scale(1, sy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); };
  const curve = (w, col, ...p) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.stroke(); };
  c.lineCap = 'round'; c.fillStyle = cs(SKIN); c.fillRect(0, 0, 512, 512); c.translate(256, 0); const FY = y => (.19 - y) / .23 * 384;
  for (let i = 0; i < 1500; i++) { c.fillStyle = i & 1 ? 'rgba(150,55,40,.10)' : 'rgba(255,228,205,.09)'; c.fillRect(hash(i, 25) * 512 - 256, hash(i, 26) * 384, 2.6, 2.2); }
  // weather and port: red cheeks and nose, shadow under the hat
  for (const s of [-1, 1]) { blob(s * 88, FY(.09), 62, 'rgba(196,66,56,.5)', .8); blob(s * 205, FY(.1), 70, 'rgba(120,58,45,.4)', 1.6); for (let i = 0; i < 26; i++) { const x = s * (62 + hash(i, 31) * 56), y = FY(.09) + (hash(i, 32) - .5) * 44; curve(.8, 'rgba(160,40,40,.35)', x, y, x + 5, y + (hash(i, 33) - .5) * 10, x + 9, y + (hash(i, 34) - .5) * 14); } }
  blob(0, FY(.082), 30, 'rgba(200,66,56,.5)'); blob(0, FY(.18), 160, 'rgba(100,50,38,.5)', .32);
  for (const [y, w] of [[.156, 60], [.164, 78], [.173, 74]]) curve(2.2, 'rgba(118,58,44,.45)', -w, FY(y) + 2, 0, FY(y) - 7, w, FY(y) + 2);
  for (const s of [-1, 1]) curve(2, 'rgba(118,58,44,.5)', s * 9, FY(.137), s * 6, FY(.142), s * 8, FY(.151));
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * 59, FY(.1215)); c.scale(s, 1); blob(-2, -2, 46, 'rgba(115,55,46,.6)', .72); blob(2, 21, 30, 'rgba(150,72,70,.5)', .5); // outward is +x
    c.fillStyle = '#e7dfd4'; c.beginPath(); c.moveTo(-22, 4); c.quadraticCurveTo(-3, -11, 23, 3); c.quadraticCurveTo(2, 14, -22, 4); c.fill(); c.save(); c.clip(); oval(0, 0, 10, 10, '#3a2a1c'); oval(0, 0, 7.6, 7.6, '#6d4c2e'); oval(0, 0, 4.2, 4.2, '#0d0b0a'); c.fillStyle = 'rgba(30,15,15,.4)'; c.fillRect(-25, -14, 50, 8); c.restore(); oval(s * -3.2, -3.4, 2.1, 2.1, '#ffffff');
    curve(3.6, '#43241d', -22, 4, -3, -12, 25, 4); curve(2.4, 'rgba(160,78,70,.9)', -21, 6, 2, 16, 23, 5); curve(3, 'rgba(120,58,48,.7)', -20, -5, 0, -16, 30, 4); curve(2, 'rgba(125,62,52,.6)', -17, 17, 4, 29, 25, 17); curve(1.6, 'rgba(125,62,52,.45)', -12, 25, 6, 35, 24, 25);
    for (const j of [-1, 0, 1, 2]) curve(1.8, 'rgba(125,62,52,.55)', 30, 3 + j * 4, 40, 3 + j * 7, 49, 1 + j * 12); c.restore();
    oval(s * 13, FY(.0735), 6, 4, 'rgba(80,26,22,.85)'); curve(3.4, 'rgba(140,60,50,.6)', s * 25, FY(.088), s * 44, FY(.078), s * 54, FY(.056));
  }
  const strand = (x, y, len, i) => { c.strokeStyle = ['#f3f0e9', '#e2ded4', '#cbc6bb', '#aca69b', '#ebe7de'][i % 5]; c.lineWidth = 1.2 + hash(i, 8) * 1.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (hash(i, 9) - .5) * 9, y + len * .5, x + (hash(i, 10) - .5) * 8, y + len); c.stroke(); };
  for (const s of [-1, 1]) for (let i = 0; i < 420; i++) { const y = hash(i, 12) * FY(.1); strand(s * (172 + 14 * hash(i, 17) + 8 * Math.sin(y / 40) + hash(i, 11) * 80), y - 14, 24, i); }
  c.fillStyle = '#d2cdc3'; c.beginPath(); c.moveTo(-256, FY(.115)); c.lineTo(-190, FY(.115)); c.quadraticCurveTo(-120, FY(.05), -50, FY(.066)); c.lineTo(0, FY(.07)); c.lineTo(50, FY(.066)); c.quadraticCurveTo(120, FY(.05), 190, FY(.115)); c.lineTo(256, FY(.115)); c.lineTo(256, 384); c.lineTo(-256, 384); c.fill();
  for (let i = 0; i < 420; i++) { const x = (hash(i, 13) - .5) * 512, a = Math.abs(x); strand(x, FY(a > 190 ? .115 : a > 120 ? lerp(.062, .115, (a - 120) / 70) : .06) - 7 + hash(i, 14) * 20, 24, i); }
  oval(0, FY(.05), 27, 9, '#a9615a'); oval(0, FY(.0528), 27, 2.4, '#4a1c1a');
  c.fillStyle = '#d6d1c7'; c.fillRect(-256, 306, 512, 206); for (let i = 0; i < 900; i++) strand((hash(i, 15) - .5) * 512, 296 + hash(i, 16) * 62, 34, i);
}

export function build(k, detail) {
  const { THREE, skin, rod, lathe, box, paint, plate, put, shade, lerp, clamp, merge, decal, tube } = k, far = detail > 0, q = (a, b) => far ? b : a, V = (...a) => new THREE.Vector3(...a);
  const mix = (T, y, n) => { let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], f = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return lerp(a[n], b[n], f); };
  const gauss = (x, y, x0, y0, sx, sy) => Math.exp(-(((x - x0) / sx) ** 2) - ((y - y0) / sy) ** 2);
  const grid = (rows, uv, hex = 0xffffff, o = {}) => { const g = skin(rows, hex, o), n = rows.length, m = rows[0].length, A = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < (o.closeU ? m : m - 1); j++) for (const [a, b] of [[i, j], [i, j + 1], [i + 1, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]]) { const [x, y] = uv ? uv(a, b) : [0, 0]; A.push(x / 512, 1 - y / 512); } g.setAttribute('uv', new THREE.Float32BufferAttribute(A, 2)); return g; };
  const smooth = g => { const p = g.attributes.position, n = g.attributes.normal, M = new Map(), key = i => `${Math.round(p.getX(i) * 5e3)},${Math.round(p.getY(i) * 5e3)},${Math.round(p.getZ(i) * 5e3)}`; for (let i = 0; i < p.count; i++) { const K = key(i), v = M.get(K) || V(0, 0, 0); v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); M.set(K, v); } for (const v of M.values()) v.normalize(); for (let i = 0; i < p.count; i++) { const v = M.get(key(i)); n.setXYZ(i, v.x, v.y, v.z); } return g; };
  // tube of changing section through [x, y, z, r, r2]
  const loft = (c, seg, n, hex, { ref = [1, 0, 0], cap = false, uv } = {}) => {
    const cu = new THREE.CatmullRomCurve3(c.map(p => V(p[0], p[1], p[2])), false, 'centripetal'), F = V(...ref), m = c.length - 1, rows = [];
    for (let i = 0; i <= n; i++) { const u = i / n, p = cu.getPoint(u), t = cu.getTangent(u), sx = F.clone().addScaledVector(t, -F.dot(t)).normalize(), sy = t.clone().cross(sx), a = Math.min(m - 1, Math.floor(u * m)), f = u * m - a, ff = f * f * (3 - 2 * f), r = lerp(c[a][3], c[a + 1][3], ff), s = lerp(c[a][4] ?? c[a][3], c[a + 1][4] ?? c[a + 1][3], ff); rows.push(Array.from({ length: seg }, (_, j) => { const w = j / seg * Math.PI * 2; return p.clone().addScaledVector(sx, Math.cos(w) * r).addScaledVector(sy, Math.sin(w) * s).toArray(); })); }
    if (cap) { const mid = r => r.reduce((s, p) => s.map((v, x) => v + p[x] / seg), [0, 0, 0]), a = mid(rows[0]), b = mid(rows.at(-1)); rows.unshift(rows[0].map(() => a)); rows.push(rows[1].map(() => b)); }
    return grid(rows, uv && ((i, j) => uv(i / n, j / seg)), hex, { closeU: true });
  };
  const orb = (r, hex, a, b, at, rot = [0, 0, 0]) => put(paint(new THREE.SphereGeometry(1, a, b), hex), { at, rot, scale: r });
  const R = { cloth: [], leather: [] }, B = { cloth: [], gold: [] }, H = { cloth: [], gold: [] }, P = { matte: [], gold: [] }, face = [];
  if (far) { R.leather = R.cloth; B.gold = B.cloth; H.gold = H.cloth; P.gold = P.matte; }

  // ================================================================ the coat, neck to knee
  const TB = [[.5, .258, .222, .232], [.62, .246, .214, .22], [.76, .229, .206, .198], [.88, .212, .198, .176], [.97, .199, .19, .157], [1.06, .192, .184, .144], [1.15, .196, .178, .146], [1.25, .203, .164, .152], [1.34, .205, .143, .15], [1.4, .196, .118, .132], [1.44, .158, .095, .107], [1.462, .105, .078, .084], [1.48, .072, .068, .07]];
  const coat = (a, y, o = 0) => { const S = Math.sin(a), C = Math.cos(a), e = .88, f = far ? 0 : .021 * clamp((.95 - y) / .45, 0, 1), w = o + f * Math.cos(a * 9 + .5) * clamp(1.15 - Math.abs(C) ** 6, 0, 1); return [Math.sign(S) * Math.abs(S) ** e * (mix(TB, y, 1) + w), y, -Math.sign(C) * Math.abs(C) ** e * (mix(TB, y, C > 0 ? 2 : 3) + w)]; };
  const on = (x, y, o = 0, back = false) => { let lo = -Math.PI / 2, hi = Math.PI / 2; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; coat(m, y)[0] < x ? lo = m : hi = m; } return coat(back ? Math.PI - lo : lo, y, o); };
  { const n = q(26, 9), ys = far ? [.5, .8, 1.06, 1.34, 1.4, 1.48] : [.5, .62, .76, .88, .97, 1.06, 1.15, 1.25, 1.34, 1.4, 1.44, 1.462, 1.48], hem = ys.map(y => Array.from({ length: n }, (_, j) => coat(-j / n * Math.PI * 2, y)));
    B.cloth.push(shade(skin(hem, RED, { closeU: true }), (x, y, z, c) => { const a = Math.atan2(x, -z); let f = 1 - .32 * clamp((Math.abs(x) - .15) / .05, 0, 1) * clamp((1.36 - y) / .1, 0, 1) * clamp((y - .9) / .1, 0, 1); if (!far) { f *= 1 + .2 * clamp((.95 - y) / .4, 0, 1) * Math.cos(a * 9 + .5); if (Math.abs(y - 1.05) < .05) f *= .88; } if (y < .505) f *= .72; c.multiplyScalar(f); }));
    if (!far) B.cloth.push(put(paint(new THREE.CircleGeometry(1, 18), 0x35080c, 0, .52, 0, Math.PI / 2), { scale: [.25, 1, .218] })); }
  const strip = (x0, x1, y0, y1, o, hex, n = 6, back = false, taper = 0) => { const rows = Array.from({ length: n + 1 }, (_, i) => { const y = lerp(y0, y1, i / n), t = taper * (1 - i / n), a = on(x0 - t, y, o, back), b = on(x1 + t, y, o, back); return back ? [a, b] : [b, a]; }); return skin(rows, hex); };
  if (!far) {
    // left front laps over the right; the skirt falls open a little below the last button
    B.cloth.push(strip(.022, .0275, .87, 1.47, .0025, 0x5e0b10, 9), strip(.019, .024, .51, .88, .003, 0x4a090d, 4, false, .006), strip(.0065, .0095, 1.02, 1.46, .002, 0x860f17, 6));
    for (let i = 0; i < 9; i++) { const y = 1.445 - i * .0665, p = on(-.001, y, .002), u = on(0, y + .01)[2] - on(0, y - .01)[2]; B.gold.push(put(lathe([[.0125, 0], [.0098, .0055], [0, .0084]], GOLD, 7), { at: p, rot: [-Math.PI / 2 - Math.atan2(u, .02), 0, 0] })); }
    // pocket flaps, back seam and vent with its two buttons
    for (const s of [-1, 1]) { const rows = [[.845, .0125], [.85, .0135], [.9, .0125], [.905, .002]].map(([y, o]) => Array.from({ length: 5 }, (_, i) => { const a = (.72 + i / 4 * .62) * s; return coat(a, y + (y < .87 ? -.008 * Math.sin(i / 4 * Math.PI) : 0), o); })).map(r => s > 0 ? r.reverse() : r); B.cloth.push(shade(skin(rows, RED), (x, y, z, c) => c.multiplyScalar(y < .849 ? .45 : y > .9 ? .8 : 1.06))); const p = on(s * .04, 1.0, .002, true); B.gold.push(put(lathe([[.0115, 0], [0, .0076]], GOLD, 7), { at: p, rot: [Math.PI / 2, 0, 0] })); }
    B.cloth.push(strip(-.0035, .0035, .51, .98, .003, 0x4a090d, 5, true), strip(-.002, .002, 1.0, 1.46, .002, 0x7a0e15, 5, true));
  }
  // stand collar of dark blue with a line of gold, a small badge on either side
  { const ring = (r, y, z, n = q(20, 7)) => Array.from({ length: n }, (_, j) => { const a = -j / n * Math.PI * 2, C = Math.cos(a); return [Math.sin(a) * r, y - .013 * C, z - C * r * 1.04]; }); B.cloth.push(skin([ring(.077, 1.463, .003), ring(.072, 1.49, .002), ring(.0665, 1.516, .001), ring(.0585, 1.516, .001)], NAVY, { closeU: true }));
    if (!far) { B.gold.push(skin([ring(.0692, 1.507, .0012), ring(.0672, 1.5165, .001)], GOLD, { closeU: true })); for (const s of [-1, 1]) B.gold.push(orb([.0095, .0105, .005], GOLD, 7, 5, [s * .036, 1.481, -.062], [0, -s * .55, 0])); B.cloth.push(plate([[-.0025, -.024], [.0025, -.024], [.0025, .022], [-.0025, .022]], .003, 0x07080c).translate(0, 1.48, -.0755)); } }
  // five medals, court mounted, over the heart
  if (!far) { const RB = [[0xb3141d, 0x1f3473, 0xb3141d], [0xd8cfae, 0x2b2b2e, 0xd8cfae], [0x2f6b3a, 0xc9a25a, 0x2f6b3a], [0x5a86b8, 0xe6e2d6, 0x5a86b8], [0x6d2036, 0xd8d2c4, 0x2f3c6b]], w = .0265, y1 = 1.358, y0 = 1.316;
    RB.forEach((f, i) => { const x = -.047 - i * (w + .0012), e = [0, .3, .7, 1]; f.forEach((h, j) => { const a = x - w * e[j], b = x - w * e[j + 1]; B.cloth.push(skin([[on(a, y0, .008), on(b, y0, .008)], [on(a, y1, .006), on(b, y1, .006)]], h)); });
      const p = on(x - w / 2, y0 - .021, .0045), silver = i % 2 === 0, col = silver ? 0xd4d5d2 : 0xc08f3a, yaw = Math.atan2(on(x - w, y0)[2] - on(x, y0)[2], w) ; B.gold.push(...put([put(lathe([[.0165, -.001], [.0152, .0026], [0, .0034]], col, 9), { rot: [-Math.PI / 2, 0, 0] }), box(.018, .004, .004, col, 0, .0195, 0), orb([.0052, .0072, .0016], silver ? 0xaeb0ae : 0x9a6f28, 5, 3, [0, .0005, -.0034])], { at: p, rot: [0, yaw, 0] })); });
    B.gold.push(skin([[on(-.0455, y1, .0085), on(-.1855, y1, .0085)], [on(-.0455, y1 + .0045, .0075), on(-.1855, y1 + .0045, .0075)]], GOLD)); }

  // ================================================================ arms: scarlet sleeve, dark blue cuff edged with gold, white glove
  const sleeve = (pts, cuff) => { const f = (x, y, z, c) => c.multiplyScalar((1 - .3 * clamp((.24 - Math.abs(x)) / .06, 0, 1) * clamp((1.36 - y) / .08, 0, 1)) * (far ? 1 : 1 + .1 * Math.sin(y * 95 + x * 30) * gauss(y, 0, 1.17, 0, .09, 1))); B.cloth.push(shade(loft(pts, q(10, 6), q(10, 4), RED, { ref: [0, 0, 1] }), f), loft(cuff, q(10, 6), q(2, 1), NAVY, { ref: [0, 0, 1] }));
    if (!far) { const [a, b] = cuff, e = [0, 1, 2].map(i => lerp(a[i], b[i], .14)); B.gold.push(loft([[...a.slice(0, 3), a[3] + .0016, a[4] + .0016], [...e, a[3] + .0016, a[4] + .0016]], 10, 1, GOLD, { ref: [0, 0, 1] })); } };
  const G = [STICK[0], GRIP, STICK[2]];
  sleeve([[.1, 1.405, .004, .026, .03], [.168, 1.391, .005, .052, .058], [.238, 1.315, .016, .064, .066], [.292, 1.2, .034, .06, .061], [.338, 1.12, .0, .058, .058], [.359, 1.075, -.07, .054, .054]], [[.3585, 1.079, -.063, .0585, .0585], [.366, 1.046, -.115, .056, .055], [.3695, 1.027, -.143, .053, .051], [.3695, 1.026, -.145, .032, .03]]);
  sleeve([[-.1, 1.405, .004, .026, .03], [-.168, 1.391, .005, .052, .058], [-.234, 1.315, .014, .064, .066], [-.276, 1.2, .02, .059, .061], [-.301, 1.1, .008, .056, .057], [-.314, 1.02, -.022, .053, .053]], [[-.3155, 1.025, -.02, .0575, .0575], [-.319, .97, -.04, .0555, .054], [-.3205, .945, -.049, .052, .05], [-.3205, .944, -.0495, .032, .03]]);
  // a gloved hand closed round a bar that runs from front to back: knuckles outward (+x), wrist above, thumb to the front
  const fist = (r0 = .0275) => { const L = [orb([.0205, .046, .04], WHITE, q(8, 5), q(5, 3), [.027, 0, .012])]; if (!far && r0 < .025) L.push(orb([.022, .042, .026], 0xd5d2c8, 6, 4, [.002, 0, .004])); if (!far) { for (let i = 0; i < 4; i++) { const y = -.034 + i * .0225, r = r0 - (i ? 0 : .002); L.push(tube([-10, 60, 130, 200, 235].map(d => [Math.cos(d * D) * r, y + d * .00002, -Math.sin(d * D) * r]), .0122, i % 2 ? 0xe0ddd3 : WHITE, 4, 4)); } L.push(tube(r0 < .025 ? [[.022, .022, .036], [.012, .043, .02], [.004, .048, -.002], [-.003, .046, -.022]] : [[.024, .02, .04], [.004, .036, .037], [-.018, .044, .026], [-.03, .046, .004]], .0135, WHITE, 4, 5)); } return L; };
  B.cloth.push(...put(fist(), { at: G, rot: [-Math.PI / 2, 0, 0] }), loft([[.3695, 1.03, -.14, .033, .031], [.375, .995, -.166, .029, .027], [.392, .955, -.174, .034, .022]], q(7, 4), q(3, 1), WHITE, { ref: [0, 0, 1] }));
  B.cloth.push(...put(put(fist(.024), { scale: [-1, 1, 1] }), { at: [-.312, .845, -.07], rot: [-Math.PI / 2 + .3, .15, 0] }), loft([[-.3205, .95, -.047, .033, .031], [-.324, .915, -.056, .029, .027], [-.334, .872, -.066, .034, .022]], q(7, 4), q(3, 1), WHITE, { ref: [0, 0, 1] }));

  // ================================================================ head, about the pivot at the chin
  const HT = [[-.05, .053, .05, .06], [-.012, .053, .066, .062], [.004, .059, .083, .068], [.03, .067, .09, .08], [.06, .072, .092, .09], [.09, .0755, .0915, .098], [.12, .077, .0905, .101], [.15, .0775, .093, .101], [.19, .075, .087, .098]];
  const head = (a, y) => { const S = Math.sin(a), C = Math.cos(a), x = S * mix(HT, y, 1), ax = Math.abs(x); let f = mix(HT, y, C > 0 ? 2 : 3); if (C > 0) { const nh = y > .083 ? lerp(.03, .008, clamp((y - .083) / .05, 0, 1)) : .03 * clamp((y - .066) / .016, 0, 1), nw = y > .083 ? lerp(.019, .0095, clamp((y - .083) / .04, 0, 1)) : .02; f += nh * Math.exp(-((x / nw) ** 2)) - .009 * gauss(ax, y, .03, .122, .016, .011) + .007 * gauss(ax, y, .026, .141, .03, .009) + .0065 * gauss(ax, y, .042, .094, .019, .015) - .003 * gauss(ax, y, .031, .109, .013, .005) + .004 * gauss(x, y, 0, .052, .022, .012); } return [x, y, -C * f]; };
  { const as = far ? [110, 70, 35, 12, 0, -12, -35, -70, -110] : [110, 82, 60, 44, 33, 24, 16, 10, 5, 0, -5, -10, -16, -24, -33, -44, -60, -82, -110], ys = far ? [-.03, .03, .083, .12, .172] : [-.045, .0, .035, .055, .066, .073, .083, .095, .108, .118, .128, .14, .155, .172], rows = ys.map(y => as.map(d => head(d * D, y)));
    face.push(grid(rows, (i, j) => [256 - as[j] / 110 * 255, (.19 - ys[i]) / .23 * 384]));
    const bs = far ? [-90, -180, -270] : [-86, -102, -125, -152, -180, -208, -235, -258, -274], hy = far ? [-.02, .168] : [-.004, .02, .06, .1, .14, .168]; face.push(shade(grid(hy.map((y, i) => bs.map((d, j) => { const [x, , z] = head(d * D, y), e = j && j < bs.length - 1 ? 1.07 : .99; return [x * e, y, z * e + (i === 0 ? -.006 : 0)]; })), (i, j) => [4 + j / (bs.length - 1) * 504, 380 - i / (hy.length - 1) * 66]), (x, y, z, c) => c.multiplyScalar(.72 + .28 * clamp(y / .12, 0, 1))));
    if (!far) { H.cloth.push(...[-1, 1].map(s => shade(orb([.0085, .032, .019], 0xc98872, 7, 5, [s * .084, .104, .008], [.15, s * .35, 0]), (x, y, z, c) => c.multiplyScalar(Math.abs(x) > .089 ? .72 : 1)))); H.cloth.push(shade(skin([-.07, .0, .06].map((y, i) => Array.from({ length: 9 }, (_, j) => { const a = Math.PI - (j / 8 - .5) * 3.4; return [Math.sin(a) * .057, y, -Math.cos(a) * .062]; }).reverse()), 0xc08a72), (x, y, z, c) => c.multiplyScalar(.8))); } }
  // a full white beard, moustache, eyebrows
  { const n = q(18, 6), m = q(6, 2), rows = []; for (let i = 0; i <= m; i++) rows.push(Array.from({ length: n + 1 }, (_, j) => { const d = lerp(98, -98, j / n), a = d * D, e = Math.abs(d) / 98, w = 1 - i / m, yu = e > .5 ? lerp(.058, .125, ((e - .5) / .5) ** 1.3) : lerp(.041, .058, clamp((e - .2) / .25, 0, 1)), yb = lerp(-.058, .03, e ** 1.5), U = head(a, yu), C = Math.cos(a), S = Math.sin(a), bot = [S * lerp(.04, .08, e), yb, -C * .092 + .004], z = j % 2 ? 1 : 0, bu = Math.sin(Math.PI * Math.min(1, w * .82 + .02)) * lerp(.031, .013, e) + z * .0034 * Math.sin(Math.PI * w); return [lerp(U[0], bot[0], w) + S * bu, lerp(U[1], bot[1], w) - (w > .99 && z ? .009 : 0), lerp(U[2], bot[2], w ** 1.6) - C * bu - .0005]; }));
    rows.unshift(rows[0].map(([x, y, z]) => [x * .8, y + .012, z * .6]));
    face.push(shade(grid(rows, (i, j) => [4 + j / n * 504, 312 + (1 - i / (m + 1)) * 66]), (x, y, z, c) => c.multiplyScalar(1.1 - .3 * clamp((.01 - y) / .06, 0, 1))));
    for (const s of [-1, 1]) { face.push(shade(loft([[s * -.002, .0675, -.0975, .006, .008], [s * .017, .0645, -.0995, .0098, .0115], [s * .037, .053, -.09, .009, .0095], [s * .056, .039, -.077, .002, .002]], q(6, 3), q(5, 2), 0xffffff, { ref: [0, 1, 0], uv: (u, w) => [100 + w * 120, 314 + u * 62] }), (x, y, z, c) => c.multiplyScalar(y > .062 ? 1.18 : .92)));
      if (!far) H.cloth.push(loft([[8, .1355, .001], [18, .1395, .0042], [34, .1405, .0044], [50, .132, .001]].map(([d, y, r]) => { const p = head(d * D, y); return [s * p[0], y, p[2] - .001, r, r]; }), 5, 4, 0xc9c4ba, { ref: [0, 1, 0] })); } }
  // the tricorne: low round crown, brim turned up on three sides, one point over the nose
  { const n = q(27, 12), L = [], pt = a => ((1 + Math.cos(a * 3)) / 2) ** 1.6, ring = (r, h) => Array.from({ length: n }, (_, j) => { const a = -j / n * Math.PI * 2, p = pt(a), [R, y] = [r(p), h(p)]; return [Math.sin(a) * R, y, -Math.cos(a) * R * 1.05]; });
    const o = [ring(() => .078, () => .004), ring(p => .104 + .026 * p, p => -.002 - .004 * p), ring(p => .119 + .058 * p, p => .022 - .012 * p), ring(p => .1265 + .07 * p, p => .056 - .034 * p), ring(p => .1275 + .078 * p, p => .088 - .056 * p), ring(p => .1235 + .078 * p, p => .0895 - .056 * p), ring(p => .114 + .052 * p, p => .04 - .02 * p), ring(() => .086, () => .016)].filter((_, i) => !far || [0, 1, 4, 5, 7].includes(i));
    L.push(shade(skin(o, 0x1b1a1e, { closeU: true }), (x, y, z, c) => c.multiplyScalar(y > .025 ? 1.15 : .85)), lathe(far ? [[.09, .01], [.082, .07], [0, .088]] : [[.0905, .01], [.0885, .045], [.079, .07], [.055, .084], [0, .089]], 0x1d1c20, n / q(2, 1.5) | 0).scale(1, 1, 1.05));
    if (!far) { const e = (d, u) => ring(p => .1275 + .078 * p + d, p => .088 - .056 * p + u); L.push(skin([e(.0008, -.008), e(.0026, .0018), e(-.0046, .0034)], 0x2a292e, { closeU: true })); } // silk binding
    const tilt = g => put(g, { at: [0, .157, .004], rot: [.07, 0, .02] });
    if (!far) { // cockade over the left temple, a gold loop and button on it. Face it along its own radius
      const a = 60 * D, face1 = g => put(g, { at: [-Math.sin(a) * .1285, .062, -Math.cos(a) * .135], rot: [0, Math.PI + a, 0] }), petals = [put(paint(new THREE.CylinderGeometry(.013, .024, .005, 14, 1), 0x0e0e10), { at: [0, 0, .003], rot: [Math.PI / 2, 0, 0] })]; L.push(...face1(petals)); H.gold.push(...tilt(face1([box(.0035, .05, .003, GOLD, -.004, -.018, .0065), box(.0035, .05, .003, GOLD, .004, -.018, .0065), put(lathe([[.0085, 0], [.007, .004], [0, .006]], GOLD, 9), { at: [0, .003, .006], rot: [Math.PI / 2, 0, 0] })]))); }
    H.cloth.push(...tilt(L)); }

  // ================================================================ dark blue trousers with a scarlet welt, polished shoes
  for (const s of [-1, 1]) {
    const L = [loft([[0, .64, 0, .1, .1], [0, .5, -.004, .09, .092], [0, .36, .002, .076, .082], [0, .2, .008, .07, .08], [0, .085, .002, .069, .084], [0, .07, -.002, .062, .078]], q(10, 5), q(6, 2), NAVY)];
    if (!far) { L.push(skin(Array.from({ length: 6 }, (_, i) => { const y = .085 + i * .085, r = y < .2 ? .0705 : lerp(.0705, .0925, (y - .2) / .3); return [[s * (r + .002), y, .004 + s * .0045], [s * (r + .002), y, .004 - s * .0045]]; }), 0xa3141c)); shade(L[0], (x, y, z, c) => c.multiplyScalar(1 + .5 * gauss(x, z, 0, -.085, .016, .03) - .25 * clamp((y - .4) / .1, 0, 1))); }
    const M = [loft([[0, .042, .078, .028, .03], [0, .045, .045, .041, .045], [0, .05, 0, .043, .05], [0, .043, -.075, .047, .036], [0, .035, -.14, .046, .026], [0, .03, -.185, .03, .018]], q(8, 5), q(6, 3), 0x17161a, { cap: true }), ...(far ? [] : [box(.064, .016, .05, 0x0c0c0d, 0, .008, .052)])];
    const pos = { at: [s * .1, 0, s * -.014], rot: [0, -s * .22, 0] }; R.cloth.push(...put(L, pos)); R.leather.push(...put(M, pos).map(g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < .012 && p.getZ(i) < .03) p.setY(i, .003); return g; }));
  }

  // ================================================================ the stick, about its foot: brass collar, crook to the front
  { const c = [[0, .02, 0], [0, .45, .026], [0, .86, .05], [0, .905, .047], [0, .928, .025], [0, .931, -.01], [0, .921, -.042], [0, .892, -.06], [0, .868, -.062]]; P.matte.push(loft(c.map(([x, y, z], i) => [x, y, z, i < 1 ? .0088 : i < 2 ? .0105 : .0125]), q(7, 4), q(17, 7), WOOD, { cap: true })); if (!far) P.matte.push(lathe([[0, 0], [.0135, .001], [.0135, .03], [.0095, .034]], 0x17171a, 8)); P.gold.push(rod([0, .795, .0462], [0, .82, .0476], .0142, GOLD, .0142, q(10, 4))); }

  const dec = list => { const d = decal(smooth(merge(list)), q(1024, 1024), q(1024, 1024), (c, w) => draw(c, w, k), { key: 'pensioner-sheet', rough: .9 }); d.mat.vertexColors = true; d.mat.polygonOffset = false; d.mat.userData.noShadow = false; return d; };
  const tidy = o => { const seen = new Set(), r = {}; for (const [n, l] of Object.entries(o)) if (l.length && !seen.has(l)) { seen.add(l); r[n] = l; } return r; }, body = tidy(B); for (const l of Object.values(body)) for (const g of l) g.translate(0, -WAIST, 0);
  const v = V(0, 0, 0), e = new THREE.Euler();
  return {
    parts: tidy(R),
    joints: { body: { at: [0, WAIST, 0], parts: body }, head: { at: [0, CHIN - WAIST, -.012], parent: 'body', parts: tidy(H), extra: [dec(face)] }, stick: { at: STICK, parts: tidy(P) } },
    animate(J, t) { // he breathes, leans a little on the stick, looks one way and then the other, and nods now and then
      const b = Math.sin(t * 1.35), b2 = b * .5 + .5; J.body.scale.set(1 + .007 * b2, 1 + .003 * b2, 1 + .014 * b2); J.body.rotation.set(-.022 + .004 * b, .045 * Math.sin(t * .31), -.012 + .008 * Math.sin(t * .43));
      const look = Math.tanh(1.7 * (Math.sin(t * .37) + .55 * Math.sin(t * .91 + 2))), nod = Math.max(0, Math.sin(t * .23)) ** 24 * Math.sin(t * 5.5); J.head.rotation.set(.01 + .03 * Math.sin(t * .59) + .07 * nod, .4 * look, .03 * Math.sin(t * .39) + .02);
      v.set(STICK[0], GRIP - WAIST, STICK[2]).multiply(J.body.scale).applyEuler(e.copy(J.body.rotation)); const dy = v.y + WAIST; J.stick.rotation.set(Math.atan2(v.z - STICK[2], dy), 0, -Math.atan2(v.x - STICK[0], dy));
    },
  };
}
