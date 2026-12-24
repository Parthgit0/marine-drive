// A 125 scooter on L plates, a rider in hi-vis and handlebar muffs, and a hot box of our own invention. Front faces -z.
export const meta = {
  id: 'delivery_moped', name: 'Delivery moped',
  about: 'The red L means a learner: after one day of basic training you may ride a 125 on L plates, and many takeaway riders do.',
  kind: 'vehicle', demo: { roll: .5, brake: 0 },
};
const BODY = 0xf0f0ea, BLK = 0x17191b, PLA = 0x24272a, GREY = 0x54595d, STL = 0xa9aeb1, TYRE = 0x161718, RED = 0xb81f1c, REDD = 0x8e1614, SILV = 0xd6d9d8, NAVY = 0x1d2a44, NAVY2 = 0x18233a, HIVIS = 0xd2e021, JEAN = 0x2c3646, SKIN = 0x9a6545;
const FA = [.27, -.62], RA = [.27, .60], WR = .27;

// ---------- everything printed: one 1024 sheet
const CREAM = '#f7e6bd', INK = '#8e1512', FACE = "'Arial Black', 'Gill Sans Ultra Bold', Impact, 'Arial Narrow', sans-serif";
function burger(c, x, y, s) { // about 200 wide by 170 high at s = 1, centred
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = '#3a140c';
  const f = (col, p) => { c.beginPath(); p(); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); };
  f('#d98a35', () => { c.moveTo(-88, 42); c.lineTo(88, 42); c.quadraticCurveTo(88, 78, 60, 78); c.lineTo(-60, 78); c.quadraticCurveTo(-88, 78, -88, 42); });
  f('#5d2c17', () => { c.roundRect(-98, 14, 196, 32, 15); });
  f('#ffc02e', () => { c.moveTo(-94, 4); c.lineTo(94, 4); c.lineTo(66, 18); c.lineTo(44, 40); c.lineTo(20, 18); c.lineTo(-30, 18); c.lineTo(-52, 34); c.lineTo(-72, 18); });
  f('#d5301f', () => { c.roundRect(-86, -12, 172, 17, 8); });
  f('#6fae2f', () => { c.moveTo(-104, -22); for (let i = 0; i < 8; i++) c.quadraticCurveTo(-91 + i * 26, i % 2 ? -14 : 8, -78 + i * 26, -12); c.lineTo(100, -26); });
  f('#eba04a', () => { c.moveTo(-94, -20); c.bezierCurveTo(-96, -108, 96, -108, 94, -20); c.quadraticCurveTo(0, -12, -94, -20); });
  c.strokeStyle = 'rgba(255,235,190,.75)'; c.lineWidth = 8; c.beginPath(); c.arc(-14, -14, 62, Math.PI * 1.08, Math.PI * 1.36); c.stroke();
  c.fillStyle = '#fff1cf'; for (const [a, b, r] of [[-30, -66, .5], [2, -74, 0], [34, -64, -.5], [-8, -54, .3], [58, -48, -.7], [22, -48, -.1]]) { c.save(); c.translate(a, b); c.rotate(r); c.beginPath(); c.ellipse(0, 0, 4, 7.5, 0, 0, 7); c.fill(); c.restore(); }
  c.fillStyle = '#3a140c'; for (const q of [-26, 26]) { c.beginPath(); c.ellipse(q, -34, 5.5, 8, 0, 0, 7); c.fill(); } c.strokeStyle = '#3a140c'; c.lineWidth = 5; c.beginPath(); c.arc(0, -36, 13, .35, Math.PI - .35); c.stroke();
  c.restore();
}
function word(c, t, x, y, w, px, fill, line) { c.save(); c.translate(x, y); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = `900 ${px}px ${FACE}`; const m = c.measureText(t).width; c.scale(w / m, 1); if (line) { c.lineJoin = 'round'; c.lineWidth = px * .16; c.strokeStyle = line; c.strokeText(t, 0, 0); } c.fillStyle = fill; c.fillText(t, 0, 0); c.restore(); }
function art(c) {
  c.fillStyle = CREAM; c.fillRect(0, 0, 1024, 1024);
  const panel = (x, y, dir) => { // dir: which way it is travelling on this face
    c.save(); c.beginPath(); c.rect(x, y, 512, 512); c.clip(); c.translate(x, y); c.fillStyle = CREAM; c.fillRect(0, 0, 512, 512);
    c.fillStyle = '#ffc832'; c.beginPath(); c.arc(256 + dir * 30, 158, 138, 0, 7); c.fill();
    if (dir) { c.strokeStyle = INK; c.lineCap = 'round'; for (const [a, b, l] of [[92, 6, 74], [134, -14, 98], [178, 0, 70], [216, -26, 46]]) { c.lineWidth = 11; c.beginPath(); c.moveTo(256 - dir * (118 + b), a); c.lineTo(256 - dir * (118 + b + l), a); c.stroke(); } }
    else { c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 9; for (const q of [-52, 0, 52]) { c.beginPath(); c.moveTo(256 + q, 62); c.bezierCurveTo(238 + q, 46, 274 + q, 34, 256 + q, 14); c.stroke(); } }
    c.save(); c.translate(256 + dir * 30, dir ? 160 : 172); c.rotate(dir * .09); burger(c, 0, 0, dir ? 1.32 : 1.2); c.restore();
    word(c, 'FAST PIES', 256, 392, 452, 118, '#c3201c', '#fffaf0'); c.fillStyle = INK; c.fillRect(0, 424, 512, 88); word(c, dir ? 'HOT WHEN IT LEFT US' : '020 7946 0314', 256, 484, 420, 44, CREAM); c.restore();
  };
  panel(0, 0, 1); panel(512, 0, -1); panel(0, 512, 0);
  // number plate, L plate
  c.fillStyle = '#f3c217'; c.fillRect(512, 512, 256, 200); c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; c.strokeRect(518, 518, 244, 188); c.fillStyle = '#111'; c.textAlign = 'center'; c.font = "bold 88px 'Arial Narrow', Arial, sans-serif"; c.save(); c.translate(640, 598); c.scale(.92, 1); c.fillText('LP24', 0, 0); c.fillText('PYE', 0, 88); c.restore();
  c.fillStyle = '#fbfbf7'; c.fillRect(768, 512, 200, 200); c.fillStyle = '#d0141c'; c.fillRect(817, 540, 36, 144); c.fillRect(817, 648, 104, 36);
  // jacket back
  c.fillStyle = '#d2e021'; c.fillRect(512, 712, 256, 160); word(c, 'FAST PIES', 640, 776, 226, 58, '#1d2a44'); word(c, 'PLEASE PASS NICELY', 640, 818, 226, 27, '#1d2a44');
  // dials and a phone with the route on it
  c.fillStyle = '#0c0f12'; c.fillRect(768, 712, 256, 128); c.strokeStyle = '#cfd6d8'; c.lineWidth = 5; c.beginPath(); c.arc(896, 816, 74, Math.PI, 0); c.stroke(); for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 + i / 8); c.beginPath(); c.moveTo(896 + Math.cos(a) * 60, 816 + Math.sin(a) * 60); c.lineTo(896 + Math.cos(a) * 73, 816 + Math.sin(a) * 73); c.stroke(); } c.strokeStyle = '#ff5030'; c.beginPath(); c.moveTo(896, 816); c.lineTo(868, 768); c.stroke();
  c.fillStyle = '#dfe6e2'; c.fillRect(768, 840, 100, 184); c.strokeStyle = '#fff'; c.lineWidth = 10; for (const q of [870, 930, 985]) { c.beginPath(); c.moveTo(768, q); c.lineTo(868, q - 26); c.stroke(); } c.beginPath(); c.moveTo(800, 840); c.lineTo(826, 1024); c.stroke(); c.strokeStyle = '#2468e8'; c.lineWidth = 11; c.beginPath(); c.moveTo(820, 1000); c.lineTo(812, 918); c.lineTo(848, 908); c.lineTo(842, 862); c.stroke(); c.fillStyle = '#e02020'; c.beginPath(); c.arc(842, 862, 11, 0, 7); c.fill();
  // lid
  c.fillStyle = '#b81f1c'; c.fillRect(512, 872, 256, 152); word(c, 'THIS WAY UP', 640, 966, 210, 46, CREAM);
}

export function build(k, detail) {
  const { THREE, skin, rod, cyl, lathe, box, paint, clamp, lerp, decal, merge } = k, far = detail > 0, X = Math.PI / 2, H = (a, b) => far ? b : a;
  const tint = [], paintP = [], matte = [], cloth = [], metal = [], signal = [], dec = [], tau = Math.PI * 2, pw = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  // smooth values between knots [[t, a, b, ...], ...]
  const at = (K, t) => { const n = K.length; if (t <= K[0][0]) return K[0].slice(1); if (t >= K[n - 1][0]) return K[n - 1].slice(1); let i = 0; while (K[i + 1][0] < t) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, m = (j, q) => { const p = K[Math.max(0, j - 1)], r = K[Math.min(n - 1, j + 1)]; return (r[q] - p[q]) / (r[0] - p[0]); }; return a.slice(1).map((_, q) => { q++; const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[q] + (u3 - 2 * u2 + u) * h * m(i, q) + (3 * u2 - 2 * u3) * b[q] + (u3 - u2) * h * m(i + 1, q); }); };
  const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
  // closed skin through rings, capped, always facing out
  const hull = (rings, hex) => { const mid = r => { const c = [0, 0, 0]; for (const p of r) for (let i = 0; i < 3; i++) c[i] += p[i] / r.length; return r.map(() => c); }, R = [mid(rings[0]), ...rings, mid(rings[rings.length - 1])]; let v = 0; for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < R[0].length; j++) { const n = (j + 1) % R[0].length, T = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]); v += T(R[i][j], R[i][n], R[i + 1][j]) + T(R[i][n], R[i + 1][n], R[i + 1][j]); } return skin(v < 0 ? R.reverse() : R, hex, { closeU: true }); };
  const ringXY = (z, yc, hw, hh, e, seg) => Array.from({ length: seg }, (_, j) => { const a = (j + .5) / seg * tau; return [pw(Math.cos(a), 2 / e) * hw, yc + pw(Math.sin(a), 2 / e) * hh, z]; });
  // tube of changing section through [x, y, z, rx, ry]
  const sweep = (c, hex, { seg = 10, n = 12, e = 2, ref = [1, 0, 0], puff = 0 } = {}) => {
    if (far) { seg = 5; n = Math.min(n, Math.max(2, c.length - 2)); puff = 0; }
    const cu = new THREE.CatmullRomCurve3(c.map(q => new THREE.Vector3(q[0], q[1], q[2])), false, 'centripetal'), F = new THREE.Vector3(...ref), m = c.length - 1, rings = [];
    for (let i = 0; i <= n; i++) { const u = i / n, p = cu.getPoint(u), t = cu.getTangent(u), sx = F.clone().addScaledVector(t, -F.dot(t)).normalize(), sy = t.clone().cross(sx), a = Math.min(m - 1, Math.floor(u * m)), f = u * m - a, g = f * f * (3 - 2 * f), w = 1 + puff * (i % 2 ? 1 : -1), rx = lerp(c[a][3], c[a + 1][3], g) * w, ry = lerp(c[a][4] ?? c[a][3], c[a + 1][4] ?? c[a + 1][3], g) * w; rings.push(Array.from({ length: seg }, (_, j) => { const q = (j + .5) / seg * tau; return p.clone().addScaledVector(sx, pw(Math.cos(q), 2 / e) * rx).addScaledVector(sy, pw(Math.sin(q), 2 / e) * ry).toArray(); })); }
    return hull(rings, hex);
  };
  const quads = (g, f) => { const p = g.attributes.position, c = g.attributes.color, q = new THREE.Color(); for (let i = 0; i < p.count; i += 6) { const m = a => (p['get' + a](i) + p['get' + a](i + 1) + p['get' + a](i + 2) + p['get' + a](i + 4)) / 4, h = f(m('X'), m('Y'), m('Z')); if (h === undefined) continue; q.set(h); for (let j = 0; j < 6; j++) q.toArray(c.array, (i + j) * 3); } return g; };
  // bevelled box, cheap
  const bbox = (w, h, d, b, hex, ...p) => { if (far) return box(w, h, d, hex, ...p); const a = w / 2, c = h / 2, s = new THREE.Shape([[a, -c + b], [a, c - b], [a - b, c], [-a + b, c], [-a, c - b], [-a, -c + b], [-a + b, -c], [a - b, -c]].map(q => new THREE.Vector2(...q))), g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1 }); g.translate(0, 0, -d / 2 + b); return paint(g, hex, ...p); };
  // open sheet f(u, v): u in reading direction, v up. reg = [x, y, w, h] on the printed sheet
  const sheet = (f, nu, nv, hex, reg) => { if (far) { nu = Math.max(1, nu >> 1); nv = Math.max(1, nv >> 1); } const g = skin(span(0, 1, nv).map(v => span(0, 1, nu).map(u => f(u, v))), hex); if (!reg) return g; reg = [reg[0] + 3, reg[1] + 3, reg[2] - 6, reg[3] - 6]; const uv = new Float32Array(nu * nv * 12); let o = 0; for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) for (const [a, b] of [[j, i], [j + 1, i], [j, i + 1], [j + 1, i], [j + 1, i + 1], [j, i + 1]]) { uv[o++] = (reg[0] + a / nu * reg[2]) / 1024; uv[o++] = 1 - (reg[1] + (1 - b / nv) * reg[3]) / 1024; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; };
  const inn = q => [q[0] + 3, q[1] + 3, q[2] - 6, q[3] - 6], print = (w, h, reg, ...p) => { reg = inn(reg); const g = new THREE.PlaneGeometry(w, h), a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, (reg[0] + a.getX(i) * reg[2]) / 1024, 1 - (reg[1] + (1 - a.getY(i)) * reg[3]) / 1024); return paint(g, 0xffffff, ...p); };
  const both = f => [-1, 1].flatMap(s => [f(s)].flat());

  // ---------- wheels, about their axles
  const wheel = front => { const seg = H(28, 9), t = [], m = []; t.push(lathe(H([[.2, -.045], [.235, -.056], [.258, -.045], [.268, -.022], [WR, 0], [.268, .022], [.258, .045], [.235, .056], [.2, .045]], [[.2, -.05], [.255, -.05], [WR, 0], [.255, .05], [.2, .05]]), TYRE, seg).rotateZ(X));
    m.push(lathe([[.186, -.03], [.206, -.046], [.206, .046], [.186, .03], ...(far ? [] : [[.186, -.03]])], 0x3d4144, seg).rotateZ(X)); if (far) { m.push(cyl(.19, .19, .03, 0x2a2d2f, 10, 0, 0, 0, 0, 0, X)); return { matte: t, metal: m }; }
    for (let i = 0; i < 5; i++) { const a = i / 5 * tau; for (const q of [-.13, .13]) m.push(box(.026, .155, .02, 0x4a4e51, 0, .115, 0).rotateX(a + q)); } m.push(cyl(.04, .04, .1, 0x5b6063, 10, 0, 0, 0, 0, 0, X)); if (front) m.push(lathe([[.075, -.002], [.11, -.002], [.11, .002], [.075, .002]], STL, 20, 0, 0, 0, 0, 0, 0).rotateZ(X).translate(.056, 0, 0)); return { matte: t, metal: m }; };

  // ---------- front end
  const guard = (A, a0, a1, R, hw, hex, n) => { const prof = [[1, -.045], [.98, -.012], [.72, .012], [0, .024], [-.72, .012], [-.98, -.012], [-1, -.045]], surf = (d, back) => skin(span(a0, a1, n).map(a => { const tap = 1 - .25 * Math.abs((a - a0) / (a1 - a0) * 2 - 1) ** 3, r = prof.map(([x, q]) => [x * (hw - d) * tap, A[0] + Math.cos(a) * (R + q - d), A[1] + Math.sin(a) * (R + q - d)]); return back ? r.reverse() : r; }), back ? 0x1a1b1c : hex); return far ? [surf(0)] : [surf(0), surf(.006, 1)]; }; // angle from straight up toward +z
  { const g = guard(FA, -1.15, 1.25, .295, .078, BODY, H(12, 5)); tint.push(g[0]); if (g[1]) matte.push(g[1]); }
  for (const s of [-1, 1]) { metal.push(rod([s * .083, .25, -.625], [s * .083, .5, -.53], .021, 0x6b7073, .021, H(8, 5)), rod([s * .083, .48, -.538], [s * .083, .68, -.462], .015, STL, .015, H(8, 4))); if (!far) metal.push(box(.03, .06, .06, 0x5b6063, s * .083, .27, -.62)); }
  if (!far) metal.push(box(.035, .07, .05, 0x8d2a20, .075, .35, -.55, .4)); // caliper
  // fairing: y -> front, sweep-back, half width
  const FK = [[.33, -.27, .06, .11], [.42, -.315, .07, .165], [.52, -.37, .09, .2], [.62, -.505, .15, .222], [.72, -.575, .2, .235], [.82, -.575, .19, .228], [.92, -.52, .14, .19], [1.0, -.445, .09, .135]];
  const fz = (x, y) => { const [z, d, w] = at(FK, y), q = clamp(Math.abs(x) / w, 0, 1); return z + d * q ** 2.3; }, fw = y => at(FK, y)[2];
  tint.push(hull(span(.33, 1, H(16, 5)).map(y => { const [z, d, w] = at(FK, y), m = H(9, 5), f = span(-1, 1, m).map(u => { const x = Math.sin(u * X) * w; return [x, y, fz(x, y)]; }); return [...f, [w * .93, y, z + d + .035], [-w * .93, y, z + d + .035]]; }), BODY));
  matte.push(hull(span(.32, .985, H(8, 3)).map(y => { const [z, d, w] = at(FK, y); return span(0, 1, H(13, 7)).slice(0, -1).map(t => { const a = t * tau; return [pw(Math.cos(a), .6) * w * .9, y, z + d + .05 + pw(Math.sin(a), .6) * .035]; }); }), PLA)); // inner panel by the knees
  const onF = (x0, x1, ya, yb, lift, s = 1) => (u, v) => { if (far) lift = .022; const x = s * lerp(x0, x1, s > 0 ? u : 1 - u), y = lerp(ya(Math.abs(x)), yb(Math.abs(x)), v); return [x, y, fz(x, y) - lift]; };
  for (const s of [-1, 1]) { // a pair of cat's-eye lamps in black sockets
    const lo = x => .715 + x * .38, hi = x => .76 + x * .48; matte.push(sheet(onF(.198, .012, x => lo(x) - .014, x => hi(x) + .014, .004, s), 6, 1, 0x0d0e0f)); signal.push(sheet((q => far ? (u, v) => { const p = q(u, v); p[2] -= .008; return p; } : q)(onF(.186, .024, lo, hi, .008, s)), 6, 1, 0xe8eef2));
    if (!far) { matte.push(sheet(onF(.18, .1, x => .66 + x * .3, x => .69 + x * .3, .006, s), 3, 1, 0xd9761a)); }
  }
  matte.push(sheet(onF(.075, -.075, () => .565, x => .69 - x * .5, .004), H(6, 2), H(3, 1), 0x141618)); // nose vent
  if (!far) for (let i = 0; i < 3; i++) matte.push(sheet(onF(.055 - i * .006, -.055 + i * .006, () => .583 + i * .03, () => .593 + i * .03, .012), 4, 1, GREY));
  // front L plate, tied on not quite straight
  { const c = Math.cos(.07), q = Math.sin(.07), f = (d, g = 1) => (u, v) => { const a = (.5 - u) * .165 * g, b = (v - .5) * .165 * g, x = .0 + a * c - b * q, y = .905 + a * q + b * c; return [x, y, -.578 + (y - .82) * .62 + x * x * 1.6 - d]; }; dec.push(sheet(f(.004), 4, 1, 0xffffff, [768, 512, 200, 200])); if (!far) matte.push(sheet((u, v) => f(.002, 1.06)(u, v), 4, 1, 0x222426)); }
  // screen, bar cowl, dials
  paintP.push(hull(span(.97, 1.2, H(4, 1)).map(y => { const t = (y - .97) / .23, w = lerp(.15, .1, t * t), z = -.47 + t * .1; const n = H(6, 3), a = span(-1, 1, n).map(u => [u * w, y, z + u * u * .05]); return [...a, ...a.map(p => [p[0] * .97, p[1], p[2] + .008]).reverse()]; }), 0x23292e));
  matte.push(sweep([[0, 1.0, -.44, .1, .05], [0, 1.025, -.37, .15, .055], [0, 1.03, -.29, .1, .035]], PLA, { n: 5, e: 2.6 })); if (!far) dec.push(print(.12, .06, [768, 712, 256, 128], -.045, 1.0975, -.2965, -.6, 0, 0));
  for (const s of [-1, 1]) {
    metal.push(rod([s * .1, 1.03, -.35], [s * .31, 1.01, -.29], .012, 0x3a3e41, .012, H(7, 4)));
    // muffs: the winter uniform of the London delivery rider
    cloth.push(sweep([[s * .165, 1.02, -.36, .035, .045], [s * .22, 1.01, -.36, .075, .08], [s * .3, 1.0, -.325, .088, .098], [s * .355, .995, -.235, .078, .088], [s * .365, .995, -.17, .062, .072]], 0x1b1d20, { seg: 14, n: 9, ref: [0, 1, 0], e: 2.2 }));
    if (!far) { matte.push(sheet((u, v) => { const x = s * lerp(.2, .33, s < 0 ? u : 1 - u); return [x, 1.0 + v * .018, -.462 + Math.max(0, Math.abs(x) - .24) * .55]; }, 3, 1, SILV)); }
    metal.push(rod([s * .17, 1.05, -.36], [s * .27, 1.23, -.34], .0065, 0x2a2d30, .0065, H(6, 3)));
    paintP.push(sweep([[s * .3, 1.265, -.352, .03, .02], [s * .3, 1.265, -.342, .072, .042], [s * .3, 1.265, -.322, .075, .045]], BLK, { seg: 12, n: 4 })); if (!far) metal.push(cyl(.001, .066, .002, 0xb8c4cc, 14).scale(1, 1, .6).rotateX(X).translate(s * .3, 1.265, -.321));
  }
  if (!far) { matte.push(bbox(.085, .155, .014, .005, 0x0d0e10, .075, 1.125, -.285, -.5), rod([.07, 1.04, -.31], [.075, 1.11, -.295], .012, BLK), bbox(.135, .07, .03, .01, PLA, -.045, 1.088, -.31, -.6)); signal.push(box(.076, .144, .002, 0x3d4a48, .075, 1.1285, -.2775, -.5)); dec.push(print(.074, .14, [768, 840, 100, 184], .075, 1.13, -.2755, -.5)); }

  // ---------- floor, engine, tail
  const BK = [[-.34, .255, .15, .05], [-.2, .245, .19, .055], [0, .245, .195, .06], [.08, .3, .17, .11], [.18, .46, .155, .24], [.3, .585, .17, .16], [.45, .655, .168, .105], [.62, .69, .14, .075], [.76, .715, .09, .045], [.82, .725, .05, .022]]; // z -> centre height, half width, half height
  const EB = 2.8, bx = (z, y) => { const [c, w, h] = at(BK, z), q = clamp(Math.abs(y - c) / h, 0, .999); return w * (1 - q ** EB) ** (1 / EB); };
  tint.push(hull(span(-.34, .82, H(20, 7)).map(z => ringXY(z, ...at(BK, z), EB, H(15, 7))), BODY));
  matte.push(bbox(.355, .022, .37, .008, BLK, 0, .305, -.14)); if (!far) for (let i = 0; i < 5; i++) for (const s of [-1, 1]) matte.push(box(.1, .006, .014, 0x34383b, s * .1, .318, -.28 + i * .055));
  for (const s of [-1, 1]) { // dark lower flash and a red stripe along each flank
    const fl = (za, zb, ya, yb, hex, d, L = matte) => L.push(sheet((u, v) => { const z = lerp(za, zb, s > 0 ? 1 - u : u), y = lerp(ya(z), yb(z), v); return [s * (bx(z, y) + d + (far ? .01 : 0)), y, z]; }, 10, 2, hex));
    const c = z => at(BK, z)[0], h = z => at(BK, z)[2]; fl(.14, .5, z => c(z) - h(z) * .72, z => c(z) - h(z) * .25, 0x26292c, .004); fl(.12, .72, z => c(z) + h(z) * .12, z => c(z) + h(z) * .34, RED, .004); 
    if (!far) metal.push(rod([s * .15, .245, .12], [s * .215, .25, .14], .012, 0x6b7073), rod([s * .215, .25, .12], [s * .215, .25, .19], .013, BLK));
  }
  // seat
  cloth.push(sweep([[0, .72, -.07, .06, .035], [0, .745, 0, .11, .05], [0, .755, .15, .15, .05], [0, .76, .3, .16, .045], [0, .785, .42, .14, .04], [0, .785, .7, .1, .03]], 0x1c1e20, { seg: 12, n: 12, e: 2.8 }));
  // engine, belt case on the left, silencer on the right
  matte.push(bbox(.17, .17, .3, .04, 0x2d3033, 0, .27, .3)); metal.push(sweep([[-.115, .285, .2, .035, .075], [-.13, .28, .3, .04, .09], [-.13, .275, .46, .036, .07], [-.125, .27, .62, .035, .085], [-.12, .27, .69, .03, .05]], 0x4b5053, { n: 10, e: 3 }));
  if (!far) { for (let i = 0; i < 4; i++) metal.push(box(.008, .012, .13, 0x6d7276, -.172, .245 + i * .025, .32)); metal.push(cyl(.045, .045, .012, 0x777c80, 14, -.165, .27, .61, 0, 0, X)); metal.push(k.tube([[.05, .24, .16], [.12, .17, .22], [.14, .17, .34], [.15, .22, .42]], .017, 0x6a625a, 10, 7)); metal.push(rod([-.09, .165, .1], [-.13, .13, .28], .011, GREY), rod([.09, .165, .1], [.13, .13, .28], .011, GREY)); }
  metal.push(sweep([[.15, .235, .4, .03, .03], [.158, .25, .44, .05, .062], [.165, .3, .7, .052, .066], [.168, .325, .82, .04, .05]], 0x35383b, { n: 7, seg: 12 })); if (!far) { metal.push(sheet((u, v) => { const z = lerp(.74, .5, u), y = lerp(.262, .335, v) + (z - .6) * .2; return [.218 - ((v - .5) * 2) ** 2 * .008, y, z]; }, 3, 3, 0xaeb3b5), cyl(.02, .02, .03, 0x0c0c0c, 10, .168, .328, .822, X)); }
  for (const s of far ? [-1] : [-1, 1]) { metal.push(rod([s * .115, .3, .6], [s * .115, .62, .53], .009, STL)); if (!far) { const pts = []; for (let i = 0; i <= 36; i++) { const t = i / 36, a = t * 6 * tau; pts.push([s * .115 + Math.cos(a) * .024, lerp(.37, .57, t), lerp(.586, .54, t) + Math.sin(a) * .024]); } metal.push(k.tube(pts, .0045, 0xb5241c, 38, 3)); } }
  matte.push(guard(RA, -.35, 1.2, .29, .07, BLK, H(8, 4)));
  // plate hanger, number plate, rear L, lamps
  matte.push(hull([[.71, .77, .06], [.6, .85, .05], [.42, .885, .09]].map(([y, z, w]) => [[-w, y, z - .006], [w, y, z - .006], [w, y, z + .006], [-w, y, z + .006]]), BLK));
  matte.push(box(.236, .185, .005, 0x4a4d50, .02, .5, .884, -.12)); dec.push(print(.229, .178, [512, 512, 256, 200], .02, .5, .8875, -.12));
  matte.push(box(.186, .186, .003, 0x4a4d50, -.175, .565, .872, -.1, 0, .09)); dec.push(print(.178, .178, [768, 512, 200, 200], -.175, .565, .8745, -.1, 0, .09));
  signal.push(bbox(.17, .042, .03, .01, 0x7a0a0a, 0, .705, .815, -.2)); const brake = [box(.15, .026, .012, 0xff2214, 0, .705, .832, -.2)];
  for (const s of [-1, 1]) if (!far) { matte.push(rod([s * .06, .68, .79], [s * .15, .675, .8], .008, BLK), bbox(.05, .034, .04, .008, 0xd9761a, s * .165, .675, .805)); }
  // rack
  for (const s of [-1, 1]) metal.push(rod([s * .12, .815, .33], [s * .12, .815, .8], .011, 0x2e3134, .011, H(6, 3))); if (!far) for (const z of [.36, .58, .79]) metal.push(rod([-.17, .817, z], [.17, .817, z], .009, 0x2e3134, .009, 6)); if (!far) for (const s of [-1, 1]) metal.push(rod([s * .12, .815, .74], [s * .07, .73, .68], .01, 0x2e3134, .01, 6));

  // ---------- the hot box
  const BY = .828, BH = .43, BW = .45, BZ = .595, my = BY + BH / 2 - .015;
  matte.push(bbox(BW, BH - .06, BW, .018, RED, 0, BY + (BH - .06) / 2, BZ)); matte.push(bbox(BW + .022, .075, BW + .022, .02, REDD, 0, BY + BH - .035, BZ)); matte.push(bbox(BW + .012, .035, BW + .012, .012, BLK, 0, BY + .012, BZ));
  const E = BW / 2, ph = .325, pw2 = .395, py = BY + .035 + ph / 2;
  dec.push(print(pw2, ph, [0, 0, 512, 512], E + .003, py, BZ, 0, X, 0), print(pw2, ph, [512, 0, 512, 512], -E - .003, py, BZ, 0, -X, 0), print(pw2, ph, [0, 512, 512, 512], 0, py, BZ + E + .003), print(.3, .178, [512, 872, 256, 152], 0, BY + BH + .0035, BZ, -X));
  if (!far) {
    for (const [a, r] of [[0, 0], [X, 1], [-X, 2]]) for (const s of [-1, 1]) { const g = box(.012, ph + .02, .004, SILV, s * (pw2 / 2 + .007), py, E + .002); g.rotateY(a); g.translate(0, 0, BZ); matte.push(g); } // reflective piping
    for (const s of [-1, 1]) { matte.push(box(.03, .006, BW + .036, 0x15171a, s * .18, BY + BH + .004, BZ), box(.03, .11, .006, 0x15171a, s * .18, BY + BH - .05, BZ + E + .0145), box(.03, .11, .006, 0x15171a, s * .18, BY + BH - .05, BZ - E - .0145), box(.042, .026, .01, 0x2c3034, s * .18, BY + BH - .092, BZ + E + .016)); }
    matte.push(k.tube([[-.07, BY + BH - .02, BZ + E + .012], [-.05, BY + BH - .035, BZ + E + .035], [.05, BY + BH - .035, BZ + E + .035], [.07, BY + BH - .02, BZ + E + .012]], .008, 0x15171a, 8, 5));
  }

  // ---------- the rider
  const torso = [[0, .8, .14, .165, .135], [0, .92, .165, .178, .14], [0, 1.08, .155, .188, .145], [0, 1.22, .115, .205, .142], [0, 1.33, .07, .195, .115], [0, 1.4, .045, .11, .085], [0, 1.44, .035, .078, .075]];
  const jn = H(20, 7), J = sweep(torso, NAVY, { seg: 16, n: jn, e: 2.35, puff: .012 }); cloth.push(quads(J, (x, y) => y > 1.18 ? HIVIS : undefined));
  const band = (y0, y1, z0, z1, a, b, d, hex, L = matte) => { const s = H(20, 8), r = (y, z) => Array.from({ length: s }, (_, j) => { const q = (j + .5) / s * tau; return [pw(Math.cos(q), .85) * (a + d), y - Math.sin(q) * 0, z + pw(Math.sin(q), .85) * (b + d)]; }); L.push(hull([r(y0, z0), r(y1, z1)], hex)); };
  band(1.005, 1.055, .162, .158, .19, .147, .003, SILV); if (!far) { band(.8, .835, .14, .145, .176, .143, .006, 0x12192a, cloth); }
  { const P = J.attributes.position, back = (x, y) => { let z = 0; for (let i = 0; i < P.count; i += 3) { const [a, b, c, d, e, f] = [0, 1, 2].flatMap(q => [P.getX(i + q) - x, P.getY(i + q) - y]), A = c * f - d * e, B = e * b - f * a, C = a * d - b * c, S = A + B + C; if (S && A * S >= -1e-12 && B * S >= -1e-12 && C * S >= -1e-12) z = Math.max(z, (A * P.getZ(i) + B * P.getZ(i + 1) + C * P.getZ(i + 2)) / S); } return z; };
    dec.push(sheet((u, v) => { const x = (u - .5) * .21, y = 1.232 + v * .1; return [x, y, back(x, y) + .006]; }, 8, 6, 0xffffff, [512, 712, 256, 122])); }
  if (!far) { cloth.push(paint(new THREE.TorusGeometry(.077, .024, 6, 18), 0x7e2320).rotateX(X + .15).scale(1, .9, 1).translate(0, 1.44, .03)); matte.push(sheet((u, v) => { const y = lerp(.86, 1.36, v), z = lerp(.02, -.045, v) + Math.sin(v * 3.1) * -.018; return [(.5 - u) * .014, y, z - .004]; }, 1, 6, 0x9ba0a2)); }
  for (const s of [-1, 1]) {
    cloth.push(sweep([[s * .1, 1.325, .07, .06, .05], [s * .165, 1.318, .068, .078, .064], [s * .225, 1.285, .057, .079, .071], [s * .285, 1.19, .02, .067, .066], [s * .33, 1.085, -.03, .06, .062]], HIVIS, { seg: 11, n: 13, ref: [0, 0, 1], puff: .02 }));
    quads(cloth[cloth.length - 1], (x, y, z) => { const t = (x * s - .285) * .36 - (y - 1.19) * .87 - (z - .02) * .33; return Math.abs(t + .01) < .018 ? SILV : undefined; });
    cloth.push(sweep([[s * .322, 1.105, .0, .058, .06], [s * .336, 1.062, -.045, .063, .063], [s * .348, 1.03, -.12, .054, .056], [s * .355, 1.005, -.21, .044, .046]], NAVY, { seg: 11, n: 9, ref: [0, 1, 0], puff: .03 }));
    cloth.push(sweep([[s * .07, .815, .17, .1, .09], [s * .1, .825, .06, .092, .085], [s * .145, .82, -.12, .076, .075], [s * .165, .785, -.245, .066, .066], [s * .165, .68, -.268, .062, .06], [s * .16, .52, -.225, .062, .062], [s * .155, .405, -.2, .053, .055]], JEAN, { seg: 11, n: 14, ref: [1, 0, 0] }));
    matte.push(sweep([[s * .155, .355, -.135, .032, .03], [s * .155, .372, -.175, .042, .05], [s * .157, .365, -.25, .046, .042], [s * .162, .347, -.335, .046, .027], [s * .164, .34, -.375, .03, .016]], 0x2f3338, { seg: 10, n: 8, e: 2.5 }), sweep([[s * .155, .327, -.125, .034, .012], [s * .157, .327, -.22, .046, .013], [s * .163, .327, -.33, .049, .013], [s * .164, .33, -.387, .032, .01]], 0xf2f0ea, { seg: 8, n: 6, e: 4 }));
    if (!far) cloth.push(cyl(.05, .05, .05, 0xd8d4c8, 10, s * .155, .4, -.185));
  }
  // head: open-face helmet, dark visor half down
  const HC = [0, 1.6, .005], el = d => d * Math.PI / 180, sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const ell = (az, e, r, sx = .126, sy = .137, sz = .15) => [HC[0] + Math.sin(az) * Math.cos(e) * sx * r, HC[1] + Math.sin(e) * sy * r, HC[2] - Math.cos(az) * Math.cos(e) * sz * r]; // az 0 looks along -z
  const open = e => lerp(el(66), 0, sm(el(8), el(30), e)) , nh = H(24, 18), shell = (r, hex, fl, nx = nh, ny = H(11, 10)) => sheet((u, v) => { const e = lerp(el(-48), X, v), o = open(e) , a = lerp(o, tau - o, fl ? 1 - u : u); return ell(-a, e, r * (1 + .05 * sm(0, el(-48), e))); }, nx, ny, hex);
  paintP.push(shell(1.03, 0xe9e7e0));
  if (!far) matte.push(shell(.98, 0x1a1b1d, 1, 14, 5)); matte.push(sheet((u, v) => ell(lerp(-.13, .13, 1 - u) , 0, 1).map((q, i) => { const e = lerp(el(33), el(212), v), R = 1.045 * (1 + .05 * sm(0, el(-48), el(180) - e)), w = (.5 - u) * .05; return [w, HC[1] + Math.sin(e) * .137 * R, HC[2] - Math.cos(e) * .15 * R][i]; }), 2, 14, RED));
  matte.push(sweep([[0, 1.45, .02, .052, .055], [0, 1.5, -.025, .062, .078], [0, 1.545, -.03, .078, .095], [0, 1.61, -.02, .09, .108], [0, 1.68, -.01, .07, .09]], SKIN, { seg: 14, n: 9 }));
  if (!far) { const HK = [[1.45, .02, .052, .055], [1.5, -.025, .062, .078], [1.545, -.03, .078, .095], [1.61, -.02, .09, .108]]; matte.push(sheet((u, v) => { const a = lerp(1.35, -1.35, u), y = lerp(1.482 + .03 * (a / 1.35) ** 2, 1.532 + .058 * (a / 1.35) ** 4, v), [z, b, c] = at(HK, y); return [Math.sin(a) * (b + .008), y, z - Math.cos(a) * (c + .008)]; }, 14, 3, 0x4a2f21)); }
  if (!far) { matte.push(sweep([[0, 1.6, -.122, .011, .01], [0, 1.572, -.14, .014, .014], [0, 1.557, -.134, .017, .012]], SKIN, { seg: 6, n: 3 }), sheet((u, v) => { const a = lerp(-.24, .24, 1 - u); return [Math.sin(a) * .1, 1.526 + v * .008 + a * a * .1, -.028 - Math.cos(a) * .1005]; }, 4, 1, 0x7a4034)); }
  paintP.push(sheet((u, v) => ell(lerp(el(-74), el(74), 1 - u), lerp(el(-1), el(40), v), 1.075 + (far ? .05 : 0)), H(12, 8), H(5, 4), 0x15191d)); if (!far) { matte.push(sheet((u, v) => ell(lerp(el(-74), el(74), u), lerp(el(-1), el(40), v), 1.065), 10, 3, 0x0c0d0e)); for (const s of [-1, 1]) metal.push(cyl(.02, .02, .012, 0x3a3e41, 10, s * .136, 1.62, -.03, 0, 0, X)); }
  for (const s of [-1, 1]) if (!far) matte.push(sheet((u, v) => { const t = v, w = (u - .5) * .018 * -s; return [s * lerp(.03, .104, t), lerp(1.475, 1.535, t), -.05 + w + lerp(-.03, 0, t)]; }, 1, 3, 0x101113));

  const f = wheel(1), r = wheel(0); // far away the wheels need not turn: fold them into the body and save four draws
  if (far) for (const [w, a] of [[f, FA], [r, RA]]) { matte.push(...w.matte.map(g => g.translate(0, ...a))); metal.push(...w.metal.map(g => g.translate(0, ...a))); }
  return {
    parts: { tint, paint: paintP, matte, cloth, metal, signal },
    extra: [decal(merge(dec.map(g => g.index ? g.toNonIndexed() : g)), 1024, 1024, art, { key: 'delivery-moped', rough: .55 })],
    joints: { ...(far ? {} : { front: { at: [0, ...FA], parts: f }, rear: { at: [0, ...RA], parts: r } }), brake: { at: [0, 0, 0], parts: { signal: brake } } },
    animate(J, t, s) { if (J.front) J.front.rotation.x = J.rear.rotation.x = -(s.roll || 0); J.brake.scale.setScalar((s.brake || 0) > .05 ? 1 : 1e-4); },
  };
}
