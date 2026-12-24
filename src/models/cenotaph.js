// The Cenotaph, Whitehall (Edwin Lutyens, 1920). x = east, z = south; the long sides, with the flags, face the traffic.
export const meta = {
  id: 'cenotaph', name: 'The Cenotaph',
  about: 'Hardly a straight line in it: Lutyens curved the stone so its upright edges would meet about 1,000 feet above the ground.',
  kind: 'landmark',
  at: [51.50270, -0.12610],
  replaces: [],
  solid: [[[-1.95, -2.9], [1.95, -2.9], [1.95, 2.9], [-1.95, 2.9]]],
};

const STONE = 0xd3cec0, PALE = 0xdad5c8, LEAF = 0xc6c0b0;
// [height, half width east-west, half length north-south]; equal heights make a ledge, which must step in on all four sides (a zero-width ledge gives black specks)
const STEPS = [[.1, 1.95, 2.9], [.27, 1.95, 2.9], [.27, 1.73, 2.68], [.44, 1.73, 2.68], [.44, 1.51, 2.46], [.61, 1.51, 2.46], [.61, 1.33, 2.28]];
const BODY = [
  [.61, 1.33, 2.28], [1.2, 1.325, 2.275], [1.2, 1.25, 2.2], [1.72, 1.245, 2.195],
  [1.72, 1.2, 2.15], [1.745, 1.232, 2.182], [1.79, 1.246, 2.196], [1.835, 1.232, 2.182], [1.86, 1.2, 2.15],                // torus
  [1.88, 1.2, 2.15], [1.91, 1.192, 2.14], [1.95, 1.165, 2.11], [1.99, 1.125, 2.065], [2.03, 1.105, 2.045], [2.05, 1.1, 2.04],   // cyma reversa
  [2.07, 1.1, 2.04], [2.1, 1.07, 2.005], [2.15, 1.048, 1.98], [2.21, 1.04, 1.97],                                         // cavetto
  [5.35, 1.02, 1.93], [5.35, 1.015, 1.79], [5.95, 1.011, 1.782], [5.95, .945, 1.777], [8.02, .93, 1.752],
  [8.02, .925, 1.63], [8.42, .922, 1.624], [8.42, .865, 1.619], [8.78, .862, 1.618],
  [8.79, .9, 1.655], [8.82, .92, 1.675], [8.86, .92, 1.675], [8.89, .9, 1.655], [8.9, .86, 1.615], [9.02, .86, 1.615], [9.02, .81, 1.565], [9.14, .81, 1.565],
  [9.14, .755, 1.5], [9.98, .765, 1.51],                                                                              // the empty tomb
  [10.0, .79, 1.535], [10.05, .83, 1.575], [10.09, .85, 1.595], [10.1, .9, 1.65], [10.23, .905, 1.655], [10.25, .885, 1.635], [10.25, .82, 1.57], [10.38, .8, 1.55], [10.42, .76, 1.51]];
const LEDGES = [1.2, 1.72, 5.35, 5.95, 8.02, 8.42, 8.79, 9.14, 10.1];

const COURSES = [.61, 1.2, 1.72, 2.21, 2.84, 3.47, 4.1, 4.73, 5.35, 5.95, 6.47, 6.99, 7.51, 8.02, 8.42, 8.78], SKIP = [0, 1, 2, 3, 8, 9, 13, 14, 15];
const sizeAt = y => { for (let i = 0; i < BODY.length - 1; i++) { const p = BODY[i], q = BODY[i + 1]; if (y >= p[0] && y < q[0]) return [1, 2].map(a => p[a] + (q[a] - p[a]) * (y - p[0]) / (q[0] - p[0])); } return [0, 0]; };

function loft(k, prof, hex, nx, nz, dy, top = true) {
  const { THREE } = k, R = [], T = [], ch = .014;
  for (let i = 0; i < prof.length; i++) { const p = prof[i], q = prof[i + 1]; R.push(p); if (q) { const n = Math.floor((q[0] - p[0]) / dy); for (let j = 1; j < n; j++) R.push(p.map((v, a) => v + (q[a] - v) * j / n)); } }
  const ring = ([y, a, b]) => { const o = [], side = (x0, z0, x1, z1, n) => { for (let i = 0; i <= n; i++) o.push([x0 + (x1 - x0) * i / n, y, z0 + (z1 - z0) * i / n]); }; side(-a + ch, b, a - ch, b, nx); side(a, b - ch, a, -b + ch, nz); side(a - ch, -b, -a + ch, -b, nx); side(-a, -b + ch, -a, b - ch, nz); return o; };
  const rs = R.map(ring), m = rs[0].length;
  for (let i = 0; i < rs.length - 1; i++) for (let j = 0; j < m; j++) { const e = (j + 1) % m, a = rs[i][j], b = rs[i][e], c = rs[i + 1][e], d = rs[i + 1][j]; T.push(...a, ...b, ...c, ...a, ...c, ...d); }
  if (top) { const l = rs[rs.length - 1], c = [0, l[0][1] + .015, 0]; for (let j = 0; j < m; j++) T.push(...l[j], ...l[(j + 1) % m], ...c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.computeVertexNormals(); return k.paint(g, hex);
}
/** Laurel wreath in the xy plane facing +z, centre at the origin; leaves climb both sides from the tie at the bottom. */
function laurel(k, R, fat, hex, detail, tints) {
  const { THREE } = k, out = [k.paint(new THREE.TorusGeometry(R, fat * .62, detail ? 4 : 7, detail ? 18 : 40), hex)]; if (detail) { out[0] = k.paint(new THREE.TorusGeometry(R, fat, 4, 18), hex); return out; }
  const n = Math.round(9 + R * 9), L = R * .4, W = L * .19;
  const one = c => { const y = L * .42, h = L * .12, T = [[0, 0, 0], [W, y, 0], [0, y, h], [W, y, 0], [0, L, h * .4], [0, y, h], [0, L, h * .4], [-W, y, 0], [0, y, h], [-W, y, 0], [0, 0, 0], [0, y, h]]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.flat(), 3)); g.computeVertexNormals(); return k.paint(g, c); };
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) for (let r = 0; r < 5; r++) {
    const f = (i + (r % 2) * .5) / n, a = -Math.PI / 2 + s * f * Math.PI * .985, roll = (r - 2) * .62, h = k.hash(i * 7 + r, s + 3), g = one(tints[Math.floor(h * tints.length)]);
    k.put(g, { rot: [.2 + h * .12, 0, (r - 2) * -.27 + (h - .5) * .22] }); k.put(g, { at: [Math.sin(roll) * fat * .85, 0, Math.cos(roll) * fat * .72], rot: [0, roll, 0] });
    k.put(g, { at: [Math.cos(a) * R, Math.sin(a) * R, 0], rot: [0, 0, s > 0 ? a : a + Math.PI] }); out.push(g);
  }
  return out;
}
/** Carved ribbon following [x,y] points, folding a little as it goes. */
function ribbon(k, pts, w, hex, lift = .03) {
  const c = new k.THREE.CatmullRomCurve3(pts.map(p => new k.THREE.Vector3(p[0], p[1], 0))), n = 18, A = [], B = [];
  for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), t = c.getTangent(i / n), u = [-t.y, t.x], z = lift + Math.sin(i / n * 11) * .014, q = w * (.75 + .25 * Math.cos(i / n * 9)); A.push(p, u, z, q); }
  for (const [o, d] of [[-1, -.04], [-1, 0], [-.4, .012], [.4, .004], [1, .006], [1, -.04]]) { const r = []; for (let i = 0; i <= n; i++) { const [p, u, z, q] = A.slice(i * 4, i * 4 + 4); r.push([p.x + u[0] * o * q / 2, p.y + u[1] * o * q / 2, z + d]); } B.push(r); }
  return k.skin(B, hex, { smooth: false });
}
/** A poppy wreath, 45 cm across, lying in the xy plane facing +z. */
function poppies(k, seed, detail) {
  const cloth = [k.paint(new k.THREE.TorusGeometry(.165, .045, 5, detail ? 10 : 18), 0x24361f)]; if (detail) { cloth.push(k.paint(new k.THREE.TorusGeometry(.165, .04, 4, 10), 0xa8141a, 0, 0, .02)); return cloth; }
  for (let i = 0; i < 26; i++) { const inner = i >= 15, m = inner ? 11 : 15, a = (i % 15) / m * Math.PI * 2 + seed + (inner ? .2 : 0), r = inner ? .125 : .198, h = k.hash(i, seed * 9 + 2), red = [0x9a1018, 0xa8151c, 0x860c14][Math.floor(h * 3)], q = [k.cyl(.047, .014, .018, red, 7, 0, .012, 0), k.cyl(.013, .013, .01, 0x121212, 5, 0, .021, 0)];
    cloth.push(...q.map(g => { k.put(g, { rot: [Math.PI / 2 + (h - .5) * .5, 0, 0] }); return k.put(g, { at: [Math.cos(a) * r, Math.sin(a) * r, .034 + (inner ? .008 : 0)], rot: [Math.sin(a) * -.45, Math.cos(a) * .45, 0] }); })); }
  cloth.push(k.cyl(.075, .075, .012, 0xe9e6dc, 14, 0, 0, .01, Math.PI / 2)); return cloth;
}

// ---------- flags: one canvas holds all six, with their folds shaded in
const FLAGS = ['white', 'union', 'red', 'blue', 'union', 'raf'];
const fold = (u, v, s) => Math.sin(u * 19 + v * 1.6 + s * 2.1 + Math.sin(v * 3 + s) * .5);
function drawFlags(c, W, H) {
  const NAVY = '#14235a', RED = '#b5142a', WHITE = '#e6e3da';
  const line = (x0, y0, x1, y1, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  const union = (x, y, w, h) => {
    c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.fillStyle = NAVY; c.fillRect(0, 0, w, h); const e = w * .1;
    line(-e, -e / 2, w + e, h + e / 2, h * .2, WHITE); line(-e, h + e / 2, w + e, -e / 2, h * .2, WHITE);
    // St Patrick's saltire, counterchanged: each arm sits to one side of the white diagonal
    const arm = (x1, y1, side) => { const cx = w / 2, cy = h / 2, l = Math.hypot(x1 - cx, y1 - cy), nx = -(y1 - cy) / l * side * h / 30, ny = (x1 - cx) / l * side * h / 30; line(cx + nx, cy + ny, x1 + nx + (x1 - cx) * .1, y1 + ny + (y1 - cy) * .1, h / 15, RED); };
    arm(0, 0, -1); arm(w, 0, -1); arm(w, h, -1); arm(0, h, -1);
    c.fillStyle = WHITE; c.fillRect(0, h / 3, w, h / 3); c.fillRect(w / 2 - h / 6, 0, h / 3, h); c.fillStyle = RED; c.fillRect(0, h * .4, w, h * .2); c.fillRect(w / 2 - h * .1, 0, h * .2, h); c.restore();
  };
  const w = W / 2, h = H / 3;
  FLAGS.forEach((f, i) => {
    const x = (i % 2) * w, y = Math.floor(i / 2) * h; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = { white: WHITE, red: RED, blue: NAVY, raf: '#6f9fc0', union: NAVY }[f]; c.fillRect(x, y, w, h);
    if (f === 'white') { c.fillStyle = RED; c.fillRect(x, y + h * .435, w, h * .13); c.fillRect(x + w / 2 - h * .065, y, h * .13, h); }
    if (f === 'union') union(x, y, w, h); else if (f === 'white') union(x, y, w / 2 - h * .065, h * .435); else union(x, y, w / 2, h / 2);
    if (f === 'raf') for (const [r, col] of [[.2, NAVY], [.135, WHITE], [.07, RED]]) { c.fillStyle = col; c.beginPath(); c.arc(x + w * .75, y + h * .6, h * r, 0, 7); c.fill(); }
    for (let a = 0; a < 128; a++) for (let b = 0; b < 32; b++) { const d = fold(a / 128, b / 32, i); c.fillStyle = d < 0 ? `rgba(8,8,20,${(-d) ** 1.4 * .42})` : `rgba(255,250,235,${d * .07})`; c.fillRect(x + a / 128 * w, y + b / 32 * h, w / 128, h / 32); }
    c.restore();
  });
}
/** Limp flag: hoist on the pole at the local origin, wall behind (-z), fly falling away to the viewer's right. */
function flag(k, i, H, W, D, detail) {
  const nu = detail ? 14 : 56, nv = detail ? 4 : 16, P = [], uv = [], ix = [], cx = (i % 2) / 2, cy = Math.floor(i / 2) / 3, e = .004;
  for (let b = 0; b <= nv; b++) for (let a = 0; a <= nu; a++) {
    const u = a / nu, v = b / nv, s = fold(u, v, i), g = Math.min(1, u * 5), fall = D * (1 - (1 - u) ** 1.9) * (1 - v * .12), wid = W * (.62 + .38 * Math.min(1, v * .8 + u * .6));
    P.push(wid * u ** .9 + Math.cos(u * 19 + v * 1.6 + i * 2.1) * .035 * g, -v * H - fall + Math.sin(u * 9 + i) * .03 * g, s * .085 * g * (.75 + .35 * v) + .02);
    uv.push(cx + (u * (1 - 2 * e) + e) / 2, 1 - cy - (v * (1 - 2 * e) + e) / 3);
  }
  for (let b = 0; b < nv; b++) for (let a = 0; a < nu; a++) { const p = b * (nu + 1) + a, q = p + nu + 1; ix.push(p, q, p + 1, p + 1, q, q + 1); }
  let g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new k.THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return k.paint(g, 0xffffff);
}

// ---------- lettering, cut into the stone
const TEXT = [['THE', 150], ['GLORIOUS', 150], ['DEAD', 150], ['MCMXIV', 110], ['MCMXIX', 110], ['MCMXXXIX', 110], ['MCMXLV', 110]];
function drawText(c, W, H) {
  c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; const row = H / 7;
  TEXT.forEach(([t, s], i) => { c.font = `600 ${s}px 'Trajan Pro', 'Times New Roman', Times, serif`; try { c.letterSpacing = '12px'; } catch { /* older browsers */ }
    const y = (i + .53) * row; c.fillStyle = '#f0ecdf'; c.fillText(t, W / 2 + 3, y + 3); c.fillStyle = '#6d675a'; c.fillText(t, W / 2, y); });
}

export function build(k, detail) {
  const { put, box, cyl, rod, ball, shade, prism, clamp } = k, near = !detail, PI = Math.PI, stone = [], plain = [], cloth = [], metal = [], gold = [], flags = [], words = [], joints = [];

  // island: low kerb and pale paving
  const lozenge = (a, b, r) => { const o = [], n = near ? 6 : 2; for (const [sx, sz, q] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= n; i++) { const t = (q + i / n) * PI / 2; o.push([sx * (a - r) + Math.cos(t) * r, sz * (b - r) + Math.sin(t) * r]); } return o; };
  plain.push(prism(lozenge(2.75, 4.3, 1.3), 0, .09, 0x9b9890), prism(lozenge(2.6, 4.15, 1.18), .08, .1, 0xaeaaa0));

  // steps and pylon, darkened under ledges and near the ground
  const dirt = (x, y, z, c) => { let d = 0; for (const l of LEDGES) if (y < l + .001 && y > l - .5) d = Math.max(d, (1 - (l - y) / .5) * .16); const s = k.hash(Math.round(x * 5) + 40, Math.round(z * 5) + 60); d += s * .07 * clamp((y - 1) / 6, 0, 1) + .1 * clamp(1 - y / 1.4, 0, 1); c.multiplyScalar(1 - d); c.r *= 1 + d * .05; c.b *= 1 - d * .12; };
  plain.push(shade(loft(k, STEPS, 0xc9c4b7, near ? 6 : 1, near ? 9 : 1, 9, false), (x, y, z, c) => { c.multiplyScalar(.93 + k.hash(Math.round(x * 3), Math.round(z * 3)) * .09); }));
  plain.push(shade(loft(k, BODY, STONE, near ? 8 : 1, near ? 14 : 1, near ? .3 : 9), dirt));
  if (near) COURSES.forEach((y, i) => { // hair-fine joints between the big blocks
    const y1 = COURSES[i + 1], [a, b] = sizeAt(y + .01); for (const w of [a, b]) for (const q of [0, 1]) { const face = w === a ? b : a, g = [], tone = 0xaaa497; if (!SKIP.includes(i)) g.push(k.paint(new k.THREE.PlaneGeometry(w * 2 - .03, .009), tone, 0, y, face + .003));
      if (y1 && i !== 2) { const m = (y + y1) / 2, f = sizeAt(m), d = (w === a ? f[1] : f[0]) + .003, sl = Math.atan(((w === a ? sizeAt(y1 - .01)[1] - b : sizeAt(y1 - .01)[0] - a)) / (y1 - y)); for (const x of w === a ? (i % 2 ? [0] : [-.42, .42]) : (i % 2 ? [-1.02, 0, 1.02] : [-1.45, -.5, .5, 1.45])) { const e = k.paint(new k.THREE.PlaneGeometry(.007, y1 - y), tone); put(e, { rot: [sl, 0, 0] }); put(e, { at: [x, m, d] }); g.push(e); } }
      joints.push(...put(g, { rot: [0, (w === a ? 0 : PI / 2) + q * PI, 0] })); } });
  plain.push(...joints);

  // carved laurels: one at each end hung on ribbons, one lying on the tomb
  const tints = [LEAF, PALE, 0xbab4a4, 0xcdc7b8];
  const end = () => { const y = 6.98, g = [...laurel(k, .62, .15, LEAF, detail, tints)]; if (near) g.push(
    ribbon(k, [[-.05, -.6], [-.16, -.78], [-.3, -.86], [-.4, -1.0], [-.52, -1.02]], .11, PALE), ribbon(k, [[.05, -.6], [.16, -.78], [.3, -.86], [.4, -1.0], [.52, -1.02]], .11, PALE),
    ribbon(k, [[-.1, .62], [-.3, .82], [-.52, .8], [-.68, .66], [-.76, .4], [-.72, .16], [-.8, -.06]], .09, PALE), ribbon(k, [[.1, .62], [.3, .82], [.52, .8], [.68, .66], [.76, .4], [.72, .16], [.8, -.06]], .09, PALE),
    k.rbox(.2, .14, .1, .04, PALE, 0, -.64, .1), k.rbox(.2, .13, .1, .04, PALE, 0, .64, .1)); return put(g, { at: [0, y, 1.8] }); };
  for (const r of [0, PI]) plain.push(...put(end(), { rot: [0, r, 0] }));
  plain.push(...put(laurel(k, .47, .13, LEAF, detail, tints), { at: [0, 10.5, 0], rot: [-PI / 2, 0, 0] }));

  // inscriptions
  const word = (i, h, x, y, z, tilt, ry) => { const g = k.card(h * 7 * 1024 / 1022, h), u = g.attributes.uv; for (let j = 0; j < u.count; j++) u.setY(j, 1 - (i + 1 - u.getY(j)) / 7); put(g, { at: [0, y, z], rot: [-tilt, 0, 0] }); put(g, { rot: [0, ry, 0] }); words.push(g); };
  for (const [ry, date] of [[PI, 3], [0, 4]]) { [4.3, 3.96, 3.62].forEach((y, i) => word(i, .3, 0, y, 1.97 - (y - 2.21) * .0127 + .006, .0127, ry)); word(date, .29, 0, 8.22, 1.633, .01, ry); }
  word(5, .29, 0, 8.22, .935, .007, -PI / 2); word(6, .29, 0, 8.22, .935, .007, PI / 2);

  // three flags to a side, on poles stepped into the base
  for (const s of [0, 1]) for (let i = 0; i < 3; i++) {
    const n = s * 3 + i, o = (i - 1) * 1.2 - .2, ry = s ? -PI / 2 : PI / 2, z0 = 1.215, z1 = 1.36, y0 = 1.8, y1 = 5.85, at = y => z0 + (z1 - z0) * (y - y0) / (y1 - y0), T = g => put(g, { rot: [0, ry, 0] });
    metal.push(T(rod([o, y0, z0], [o, y1, z1], .034, 0x3a2f26, .026, near ? 10 : 5)));
    gold.push(...T([cyl(.045, .03, .06, 0xc79a3c, 10, o, y1 + .02, z1), cyl(.075, .055, .07, 0xd3a441, near ? 12 : 6, o, y1 + .08, z1), ball(.06, 0xd3a441, o, y1 + .15, z1), ball(.024, 0xd3a441, o, y1 + .225, z1)].slice(near ? 0 : 1, near ? 4 : 3)));
    if (near) { gold.push(...T([box(.018, .07, .018, 0xd3a441, o, y1 + .27, z1), box(.055, .018, .018, 0xd3a441, o, y1 + .275, z1)])); metal.push(...T([cyl(.055, .07, .16, 0x4a3d2e, 12, o, 1.86, z0), box(.05, .05, .26, 0x4a3d2e, o, 2.75, 1.15), cyl(.05, .05, .07, 0x4a3d2e, 10, o, 2.75, at(2.75))])); }
    flags.push(T(put(flag(k, n, 1.85, 1.08, 1.75, detail), { at: [o, y1 - .1, at(y1 - .1)], rot: [.0358, 0, 0] })));
  }

  // poppy wreaths against the plinth and on the steps
  const lay = (x, y, z, ry, s = 1) => cloth.push(...put(put(poppies(k, x * 3 + z, detail), { at: [0, .2, 0], rot: [-.32, 0, 0], scale: s }), { at: [x, y, z], rot: [0, ry, 0] }));
  for (const [r, z] of [[0, 1], [PI, -1]]) { for (const x of near ? [-.92, -.46, 0, .46, .92] : [-.8, 0, .8]) lay(x + (k.hash(x * 9, z) - .5) * .08, .62, z * 2.36, r, .92 + k.hash(z, x * 5) * .16); for (const x of [-1.12, -.28, .74]) lay(x, .28, z * 2.76, r, .9); }

  return { parts: { stone, plain, cloth, metal, gold }, extra: [
    k.decal(k.merge(flags), 1024, 768, drawFlags, { key: 'cenotaph-flags', double: true, rough: .95 }),
    k.decal(k.merge(words), 1024, 1024, drawText, { key: 'cenotaph-words', clear: true, rough: .95 })] };
}
