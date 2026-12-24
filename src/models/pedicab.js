// A West End pedicab in full Saturday night dress: pink fur hood, fairy lights, bunting, a loud speaker and a driver in a pink cowboy hat.
// Front faces -z. State: roll (wheel angle, radians); the crank follows it, or give crank yourself.
export const meta = {
  id: 'pedicab', name: 'West End pedicab',
  about: 'Fur, fairy lights and loud pop. Only since the Pedicabs (London) Act 2024 has anyone had the power to license them.',
  kind: 'vehicle', demo: { roll: 1.1 },
};
const BLK = 0x17181b, RUB = 0x1b1c1d, STL = 0xb9bec2, TEAL = 0x12989c, TEAL2 = 0x0c6f76, CREAM = 0xf0e6d6, PINK = 0xe8338c, ROOT = 0xc42672, PALE = 0xe9b4cb;
const JEAN = 0x2b3a57, SKIN = 0x9a6642, SHIRT = 0xe0a11c, HAT = 0xf05aa6, WARM = 0xffa83e;
const RW = .33, FA = [.33, -1.02], RA = [.33, .72], BB = [.36, -.44], CR = .165, HIP = [1.0, -.215], THIGH = .42, SHIN = .5, PX = .135; // axles, crank and hip as [y, z]

// knee and pedal seen from the hip, as [y, z], for a crank angle
const limb = c => { const p = [BB[0] + Math.cos(c) * CR - HIP[0], BB[1] - Math.sin(c) * CR - HIP[1]]; return [kneeTo(p), p]; };
const kneeTo = p => { const d = Math.hypot(...p), u = [p[0] / d, p[1] / d], q = Math.acos(Math.max(-1, Math.min(1, (THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d)))), c = Math.cos(q) * THIGH, s = Math.sin(q) * THIGH; return [u[0] * c - u[1] * s, u[1] * c + u[0] * s]; };
const P0 = [BB[0] - HIP[0], BB[1] - HIP[1]], K0 = kneeTo(P0), DET = K0[0] * P0[1] - P0[0] * K0[1];

export function build(k, detail) {
  const { THREE, rod, cyl, box, lathe, paint, put, plate, body, skin, tube, hash, mirror, lerp } = k, far = detail > 0, X = Math.PI / 2, P = {}, add = (s, ...g) => (P[s] ??= []).push(...g.flat(3));
  const blob = (r, hex, x, y, z, sc = [1, 1, 1], a = 8, b = 6) => put(paint(new THREE.SphereGeometry(r, a, b), hex), { at: [x, y, z], scale: sc });
  const cbox = (w, h, d, c, hex) => { const a = w / 2, b = h / 2; return plate([[a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c], [-a + c, -b], [a - c, -b]], d, hex, [], Math.min(c * .5, d * .25)); };
  const pipe = (a, b, r, hex, n = 3) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const m = A.add(B).multiplyScalar(.5); return paint(g, hex, m.x, m.y, m.z); };
  const wire = (pts, r, hex, n, rs = 3) => tube(pts, r, hex, n, rs);
  const spl = pts => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); return t => c.getPointAt(t).toArray(); };
  const side = (o, d, hex, x, b = 0) => put(plate(o, d, hex, [], b), { at: [x, 0, 0], rot: [0, -X, 0] }); // outline given as [z, y]

  // ---------- fur: a cloth skin under see-through shells whose strands get thinner outward
  const LAY = far ? 0 : 5, fur = [];
  const grid = (n, m, f) => { // points and outward normals; f(s, u) -> [x,y,z]
    const G = [], e = .002; for (let i = 0; i <= n; i++) { const r = []; for (let j = 0; j <= m; j++) { const s = i / n, u = j / m, s0 = Math.max(0, s - e), s1 = Math.min(1, s + e), u0 = Math.max(0, u - e), u1 = Math.min(1, u + e), V = q => new THREE.Vector3(...q), N = V(f(s1, u)).sub(V(f(s0, u))).cross(V(f(s, u1)).sub(V(f(s, u0)))).normalize(); r.push({ p: V(f(s, u)), n: N }); } G.push(r); } return G;
  };
  const cloth = (G, hex, off = 0, inside = false) => { const p = [], n = []; for (let i = 0; i < G.length - 1; i++) for (let j = 0; j < G[0].length - 1; j++) { const a = G[i][j], b = G[i][j + 1], c = G[i + 1][j], d = G[i + 1][j + 1]; for (const q of inside ? [a, b, c, b, d, c] : [a, c, b, b, c, d]) { const w = q.p.clone().addScaledVector(q.n, off); p.push(w.x, w.y, w.z); const s = inside ? -1 : 1; n.push(q.n.x * s, q.n.y * s, q.n.z * s); } } return raw(p, n, null, hex); };
  const raw = (p, n, uv, hex) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv || new Array(p.length / 3 * 2).fill(0), 2)); return paint(g, hex); };
  const cell = (tile, u, v) => [(tile % 4 + .004 + u * .992) / 4, 1 - (Math.floor(tile / 4) + .004 + v * .992) / 4];
  const shells = (G, len, pale = 0) => { for (let L = 0; L < LAY; L++) { const p = [], n = [], uv = [], t = (L + 1) / LAY; for (let i = 0; i < G.length - 1; i++) for (let j = 0; j < G[0].length - 1; j++) { const Q = [[G[i][j], 0, 0], [G[i][j + 1], 1, 0], [G[i + 1][j], 0, 1], [G[i + 1][j + 1], 1, 1]]; for (const h of [0, 2, 1, 1, 2, 3]) { const [q, a, b] = Q[h], w = q.p.clone().addScaledVector(q.n, len * t); p.push(w.x, w.y - len * t * t * .35, w.z); n.push(q.n.x, q.n.y, q.n.z); uv.push(...cell(pale * 8 + L, a, b)); } } fur.push(raw(p, n, uv, 0xffffff)); } };
  const fringe = (pts, out, len, pale = 0) => { // strands hanging from an edge
    const p = [], n = [], uv = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], o = out(a), q = out(b), A2 = [a[0] + o[0] * len * .45, a[1] - len, a[2] + o[2] * len * .45], B2 = [b[0] + q[0] * len * .45, b[1] - len, b[2] + q[2] * len * .45]; const Q = [[a, 0, 0, o], [b, 1, 0, q], [A2, 0, 1, o], [B2, 1, 1, q]]; for (const h of [0, 2, 1, 1, 2, 3]) { p.push(...Q[h][0]); const w = Q[h][3], l = Math.hypot(w[0], .7, w[2]); n.push(w[0] / l, .7 / l, w[2] / l); uv.push(...cell(pale * 8 + 6, Q[h][1], Q[h][2])); } } fur.push(raw(p, n, uv, 0xffffff));
  };
  const furTex = (c, w) => { const T = w / 4, mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
    for (const [row, lo, hi] of [[0, [150, 14, 84], [255, 112, 184]], [2, [232, 168, 194], [255, 238, 244]]]) {
      for (let L = 0; L < 5; L++) { const t = (L + 1) / 5, x0 = (L % 4) * T, y0 = (row + Math.floor(L / 4)) * T; c.save(); c.beginPath(); c.rect(x0, y0, T, T); c.clip(); c.fillStyle = `rgba(${mix(lo, hi, t * .7)},.08)`; c.fillRect(x0, y0, T, T);
        for (let i = 0; i < 150; i++) { const top = .5 + hash(i, 5 + row) * .55; if (t > top) continue; const an = hash(i, 9) * 6.283, x = hash(i, 1 + row) * T + Math.cos(an) * t * 15, y = hash(i, 2 + row) * T + Math.sin(an) * t * 9 + t * 8, r = T * .052 * (1 - .78 * (t / top) ** 1.4) + 1.6; c.fillStyle = `rgb(${mix(lo, hi, Math.min(1, t * .8 + hash(i, 3) * .3))})`; for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) { c.beginPath(); c.ellipse(x0 + x + dx, y0 + y + dy, r * 1.25, r * .8, an, 0, 7); c.fill(); } } c.restore(); }
      const x0 = 2 * T, y0 = (row + 1) * T; c.save(); c.beginPath(); c.rect(x0, y0, T, T); c.clip(); c.fillStyle = `rgba(${mix(lo, hi, .5)},.08)`; c.fillRect(x0, y0, T, T); c.fillStyle = `rgb(${mix(lo, hi, .35)})`; c.fillRect(x0, y0, T, T * .3);
      for (let i = 0; i < 90; i++) { const x = hash(i, 21) * T, l = T * (.5 + hash(i, 22) * .48), r = T * (.018 + hash(i, 23) * .022), b = (hash(i, 24) - .5) * T * .16; c.fillStyle = `rgb(${mix(lo, hi, .25 + hash(i, 25) * .75)})`; for (const dx of [-T, 0, T]) { c.beginPath(); c.moveTo(x0 + x + dx - r, y0); c.quadraticCurveTo(x0 + x + dx - r, y0 + l * .6, x0 + x + dx + b, y0 + l); c.quadraticCurveTo(x0 + x + dx + r, y0 + l * .6, x0 + x + dx + r, y0); c.fill(); } } c.restore();
    } };

  // ---------- the hood
  const prof = spl([[0, 1.84, .10], [0, 1.96, .20], [0, 2.035, .48], [0, 2.02, .78], [0, 1.90, 1.02], [0, 1.68, 1.13], [0, 1.40, 1.16], [0, 1.08, 1.14]]), HW = .55;
  const hood = (s, u) => { const e = .004, a = prof(Math.max(0, s - e)), b = prof(Math.min(1, s + e)), l = Math.hypot(b[1] - a[1], b[2] - a[2]), n = [(b[2] - a[2]) / l, -(b[1] - a[1]) / l], v = u * 2 - 1, th = v * 1.35, x = Math.sin(th) / Math.sin(1.35), dr = .19 * Math.abs(v) ** 3.2 + .02 * v * v, p = prof(s); return [x * HW, p[1] - n[0] * dr, p[2] - n[1] * dr]; };
  const HG = grid(far ? 7 : 13, far ? 6 : 10, hood); add('cloth', cloth(HG, far ? 0xd63084 : ROOT)); shells(HG, .05); add('glow', k.shade(cloth(far ? HG : grid(9, 8, hood), 0x8a3058, -.025, true), (x, y, z, c) => c.multiplyScalar(.05 + .42 * Math.max(0, Math.min(1, (y - 1.05) / .85)) ** 2.6)));
  if (!far) {
    const L = 24, edge = u => Array.from({ length: L + 1 }, (_, i) => hood(i / L, u)).filter((_, i) => i % 2 === 0); for (const u of [0, 1]) fringe(edge(u).slice(0, 10), () => [u ? 1 : -1, 0, 0], .11);
    fringe(Array.from({ length: 9 }, (_, j) => hood(0, j / 8)), () => [0, 0, -1], .1); fringe(Array.from({ length: 9 }, (_, j) => hood(1, j / 8)), () => [0, 0, 1], .09);
  }

  // ---------- the seat for two
  const sp = spl([[0, .52, .375], [0, .68, .35], [0, .76, .42], [0, .745, .62], [0, .76, .82], [0, .90, .91], [0, 1.12, .96], [0, 1.32, 1.0], [0, 1.37, 1.06]]);
  const seat = (s, u) => { const p = sp(s), v = u * 2 - 1, dip = .022 * Math.cos(v * Math.PI * 2) - .03 * v ** 8; return [v * .402, p[1] - (s < .55 ? dip : 0) - .02 * v ** 6, p[2] + (s >= .55 ? dip : 0)]; };
  const SG = grid(far ? 4 : 9, far ? 2 : 7, seat); add('cloth', cloth(SG, far ? PALE : 0xdc9ab6)); shells(SG, .032, 1);
  if (!far) { // a heart cushion each
    const HR = [[.55, .035], [.9, .025], [1, 0], [.85, -.036], [.02, -.055]], n = 18; for (const [x, r, h] of [[-.2, .16, 0xc4122f], [.21, -.2, 0x6a2a94]]) add('cloth', put(skin(HR.map(([q, z]) => Array.from({ length: n }, (_, i) => { const a = -i / n * Math.PI * 2; return [16 * Math.sin(a) ** 3 * .0105 * q, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * .0105 * q, z]; })).reverse(), h, { closeU: true }), { at: [x, .97, .77], rot: [.25, 0, r] }));
  }

  // ---------- body tub
  const S = [[.36, .30], [.345, .60], [.30, .82], [.33, .91], [.42, .945], [.62, .93], [.80, .96], [.96, 1.08], [1.08, 1.17], [1.13, 1.12], [1.12, .62], [1.05, .32]];
  for (const s of [-1, 1]) { add('paint', side(S, .04, TEAL, s * .455, far ? 0 : .012)); if (!far) add('gold', wire(S.slice(1, 9).map(([z, y]) => [s * .455, y + .012, z - (y < .9 ? .012 : 0)]), .013, 0xd9a441, 16, 4)); }
  add('paint', box(.87, .84, .03, TEAL2, 0, .74, 1.085), box(.87, .035, 1.06, BLK, 0, .295, .55), box(.86, .28, .03, TEAL2, 0, .45, far ? .46 : .40));
  { const F = [[-.02, .28], [-.055, .42], [-.07, .60], [-.045, .605], [-.025, .44], [.02, .31]]; add('paint', put(side(F, .86, TEAL, 0), {})); if (!far) add('gold', rod([-.44, .607, -.057], [.44, .607, -.057], .013, 0xd9a441, .013, 6)); }
  if (!far) { add('matte', box(.8, .012, .36, 0x3a3d40, 0, .318, .19)); for (let i = 0; i < 6; i++) add('metal', box(.76, .006, .012, STL, 0, .327, .05 + i * .055)); }
  // mudguards
  for (const s of [-1, 1]) { const n = far ? 5 : 11, R = [], pr = far ? [[-.07, 0], [.07, 0]] : [[-.072, -.03], [-.066, 0], [0, .012], [.066, 0], [.072, -.03]]; for (let i = 0; i <= n; i++) { const a = -1.45 + i / n * 2.9; R.push(pr.map(([x, r]) => [s * .565 + x, RA[0] + Math.cos(a) * (.375 + r), RA[1] + Math.sin(a) * (.375 + r)])); } const up = skin(R.slice().reverse(), PINK), dn = far ? [] : skin(R.map(r => r.map(([x, y, z]) => [x, y - (y - RA[0]) * .015, z - (z - RA[1]) * .015])), 0x5a1236); add('paint', up, dn); }

  // ---------- frame, forks, bars
  const f8 = far ? 3 : 7, T = (a, b, r, h = BLK) => add('paint', pipe(a, b, r, h, f8));
  T([0, 1.0, -.855], [0, .74, -.915], .028, PINK); T([0, .79, -.905], [0, BB[0], BB[1]], .026, PINK); T([0, .90, -.878], [0, .62, -.35], .022, PINK); T([0, BB[0], BB[1]], [0, .80, -.252], .023, PINK);
  for (const s of [-1, 1]) { T([s * .03, BB[0], BB[1]], [s * .3, .27, .02], .02); T([s * .3, .27, .0], [s * .3, .27, 1.1], .02); T([s * .045, .71, -.922], [s * .05, FA[0], FA[1]], .015); T([s * .46, .93, .40], [s * .485, 1.80, .2], .015, 0xd8dadc); }
  T([-.62, RA[0], RA[1]], [.62, RA[0], RA[1]], .016); add('matte', put(cbox(.17, .25, .07, .05, 0x1c1c1f), { at: [0, .915, -.2], rot: [X - .06, 0, 0] }));
  if (!far) {
    T([-.06, .715, -.921], [.06, .715, -.921], .022, PINK); T([0, .78, -.26], [0, .91, -.205], .015, STL); add('paint', cyl(.028, .024, .02, 0xd8dadc, 7, 0, .80, -.252, .4, 0, 0), cyl(.03, .03, .018, 0xd8dadc, 8, 0, 1.0, -.855, -.23, 0, 0));
    add('metal', tube([[-.285, 1.105, -.66], [-.28, 1.115, -.79], [-.13, 1.10, -.875], [0, 1.06, -.875], [.13, 1.10, -.875], [.28, 1.115, -.79], [.285, 1.105, -.66]], .012, STL, 18, 5), rod([0, .98, -.858], [0, 1.065, -.875], .015, STL));
    for (const s of [-1, 1]) { add('matte', rod([s * .2855, 1.104, -.64], [s * .283, 1.112, -.75], .018, 0x26262a)); add('metal', rod([s * .272, 1.095, -.775], [s * .30, 1.075, -.70], .005, STL, .005, 5)); add('metal', blob(.012, STL, s * .2, 1.12, -.85), rod([s * .2, 1.11, -.85], [s * .3, 1.27, -.86], .005, BLK, .005, 4)); add('metal', put(cyl(.05, .05, .012, 0x9fb0b8, 12), { at: [s * .33, 1.31, -.86], rot: [X, 0, 0] })); }
    { const n = 9, R = []; for (let i = 0; i <= n; i++) { const a = -1.15 + i / n * 2.7; R.push([[-.04, -.02], [-.03, .003], [.03, .003], [.04, -.02]].map(([x, r]) => [x, FA[0] + Math.cos(a) * (.37 + r), FA[1] + Math.sin(a) * (.37 + r)])); } add('paint', skin(R.slice().reverse(), PINK), skin(R.map(r => r.map(([x, y, z]) => [x, y - .004, z])), 0x5a1236)); }
    add('metal', box(.014, .012, .62, 0x55585c, .075, .415, -.12, .08), box(.014, .012, .62, 0x55585c, .075, .30, -.12, .03)); // chain
    // lamps, horn, phone
    add('paint', put(cyl(.05, .032, .07, BLK, 12), { at: [0, .90, -.955], rot: [-X, 0, 0] })); add('signal', put(cyl(.042, .042, .01, 0xfff3d8, 12), { at: [0, .90, -.994], rot: [X, 0, 0] })); for (const s of [-1, 1]) add('signal', put(cyl(.032, .032, .016, 0xe01212, 10), { at: [s * .39, .50, 1.108], rot: [X, 0, 0] }), put(cyl(.022, .022, .016, 0xff8a10, 8), { at: [s * .39, .43, 1.108], rot: [X, 0, 0] }));
    add('gold', put(lathe([[.004, 0], [.008, .09], [.02, .12], [.042, .14]], 0xd9a441, 10), { at: [-.16, 1.13, -.83], rot: [-X, 0, .15] })); add('matte', blob(.028, 0x151515, -.16, 1.13, -.80));
    // basket of plastic flowers
    const B = [[.115, .80], [.15, .985]]; add('matte', put(skin(B.map(([r, y]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * r * 1.15, y, b * r * .8])).reverse(), 0xb08a55, { closeU: true, smooth: false }), { at: [0, .03, -1.09] }), box(.27, .012, .2, 0x7d5c33, 0, .84, -1.09), box(.36, .02, .26, 0x9a7444, 0, 1.008, -1.09)); add('metal', rod([0, .86, -.98], [0, .88, -.88], .012, BLK));
    for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .037 * Math.sqrt(i), c = [0xffffff, 0xf2c21a, 0xe33a3a, 0xf58ac0, 0x8b4bc0][i % 5], q = .046 + hash(i, 3) * .012, A = { at: [Math.cos(a) * r * 1.25, 1.075 - r * .4 + hash(i, 4) * .02, -1.09 + Math.sin(a) * r], rot: [Math.sin(a) * r * 4, a, -Math.cos(a) * r * 4] };
      add('cloth', put(skin([[1.0, -.022, .3], [.62, .004, .12], [.05, -.006, 0]].map(([f, y, w]) => Array.from({ length: 10 }, (_, j) => { const b = j / 10 * 6.283, R = q * f * (1 + w * (j % 2 ? -1 : .35)); return [Math.sin(b) * R, y - (j % 2 ? .006 : 0), Math.cos(b) * R]; })), c, { closeU: true }), A), put(paint(new THREE.SphereGeometry(.014, 4, 2), i % 5 === 1 ? 0x7a4a1a : 0xf6c92a), A)); } for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; add('cloth', blob(.04, 0x3f7a34, Math.cos(a) * .15, 1.02, -1.09 + Math.sin(a) * .1, [1.2, .4, .8], 5, 3)); }
  }

  // ---------- the speaker on the back
  add('matte', far ? box(.62, .28, .2, 0x202125, 0, .50, 1.21) : put(cbox(.62, .29, .2, .03, 0x202125), { at: [0, .50, 1.215] }));
  if (!far) { for (const s of [-1, 1]) { const F = (g, z = 0) => put(g, { at: [s * .165, .50, 1.315 + z], rot: [X, 0, 0] }); add('matte', F(lathe([[0, -.03], [.03, -.022], [.045, -.045], [.095, 0], [.108, .012], [.118, .004]].map(([r, y]) => [r, y + .002]).reverse(), 0x34363b, 12))); add('metal', F(lathe([[.034, -.025], [.022, -.008], [0, -.002]], STL, 10))); add('signal', put(paint(new THREE.TorusGeometry(.12, .008, 3, 16), s < 0 ? 0x18c8ff : 0xff2fb0), { at: [s * .165, .50, 1.318] })); } add('metal', put(cyl(.022, .022, .01, STL, 10), { at: [0, .56, 1.317], rot: [X, 0, 0] }), put(cyl(.022, .022, .01, STL, 10), { at: [0, .44, 1.317], rot: [X, 0, 0] })); }

  // ---------- fairy lights and bunting
  const COL = [WARM, 0xff9a3c, 0xff3f9a, WARM, 0x2fb4ff, WARM, 0xffc81e], bulbs = []; let bi = 0; const bulb = (x, y, z, h, r = .015) => add('glow', put(paint(new THREE.SphereGeometry(r, 3, 2), h ?? COL[bi++ % COL.length]), { at: [x, y, z], scale: [1, 1.35, 1] }));
  const out = (s, u, o) => { const e = .01, V = q => new THREE.Vector3(...q), n = V(hood(Math.min(1, s + e), u)).sub(V(hood(Math.max(0, s - e), u))).cross(V(hood(s, Math.min(1, u + e))).sub(V(hood(s, Math.max(0, u - e))))).normalize(); return V(hood(s, u)).addScaledVector(n, o).toArray(); };
  if (far) { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const p = out(i / 6, s < 0 ? .06 : .94, .01); bulb(...p, null, .03); } for (let j = 1; j < 5; j++) bulb(...out(.02, j / 5, .01), null, .03);
    add('cloth', put(paint(new THREE.ShapeGeometry(new THREE.Shape([[0, -.2], [.19, .04], [.17, .15], [.09, .18], [0, .1], [-.09, .18], [-.17, .15], [-.19, .04]].map(q => new THREE.Vector2(...q)))), 0xf3d9e2), { at: [0, 1.62, 1.185], rot: [-.12, 0, 0] }), box(.34, .06, .24, 0xe2705e, 0, 1.03, -1.09));
    add('matte', box(.33, .18, .23, 0xa67d4b, 0, .92, -1.09), box(.57, .025, .03, STL, 0, 1.11, -.76), box(.5, .09, .01, 0x3a1c4e, 0, .84, 1.108)); add('paint', box(.07, .012, .3, PINK, 0, FA[0] + .37, FA[1] + .02)); add('glow', box(.8, .02, .02, 0xff2fb0, 0, .27, -.02)); }
  else {
    const HEART = () => { // plush heart sewn on the back, following the hood
      const at = (x, y, o) => { let z = 1.2; for (let s = .5; s < 1; s += .01) { const p = out(s, .5 + x / 1.25, o); if (p[1] <= y) { z = p[2]; break; } } return [x, y, z]; }, n = 26, K = [1, .93, .6, 0], H = [.028, .062, .075, .078];
      add('cloth', skin(K.map((q, r) => Array.from({ length: n }, (_, i) => { const a = -i / n * Math.PI * 2, f = .0128 * q; return at(16 * Math.sin(a) ** 3 * f, 1.615 + (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * f, H[r]); })), 0xf3d9e2, { closeU: true })); };
    const lines = [...[.06, .94].map(u => i => out(i * .97, u, .036)), i => out(.02, i, .035), i => out(.20, .06 + i * .88, .038), i => out(.40, .06 + i * .88, .038)], cnt = [20, 20, 13, 11, 11];
    lines.forEach((f, q) => { add('matte', wire(Array.from({ length: 13 }, (_, i) => f(i / 12)), .003, 0x2a3a2a, 11)); for (let i = 0; i < cnt[q]; i++) bulb(...f((i + .5) / cnt[q])); });
    for (const s of [-1, 1]) { const f = t => { const a = t * 6 * 6.283; return [s * (.46 + .025 * t) + Math.cos(a) * .022, .95 + t * .84, .40 - t * .2 + Math.sin(a) * .022]; }; for (let i = 0; i < 12; i++) bulb(...f((i + .5) / 12).map((v, j) => j === 0 ? v + s * .008 : v)); }
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, x = 16 * Math.sin(a) ** 3 * .0145, y = 1.63 + (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * .0145; let z = 1.2; for (let s = .5; s < 1; s += .01) { const p = out(s, .5 + x / 1.25, .055); if (p[1] <= y) { z = p[2]; break; } } bulb(x, y, z + .012, 0xffb04a, .017); } // the heart
    HEART();
    for (const s of [-1, 1]) add('glow', box(.012, .014, .74, 0xff2fb0, s * .44, .272, .57)); add('glow', box(.8, .014, .012, 0xff2fb0, 0, .272, -.02));
    const FL = [0xc8202c, 0xf2efe8, 0x23408e], bunt = (A, B, sag, n, face) => { const at = t => [lerp(A[0], B[0], t), lerp(A[1], B[1], t) - sag * 4 * t * (1 - t), lerp(A[2], B[2], t)]; add('matte', wire(Array.from({ length: 9 }, (_, i) => at(i / 8)), .0035, 0xf2efe8, 8)); const p = [], q = []; for (let i = 0; i < n; i++) { const a = at((i + .08) / n), b = at((i + .92) / n), sw = (hash(i, n) - .5) * .03, c = [(a[0] + b[0]) / 2 + face[0] * (.012 + sw), (a[1] + b[1]) / 2 - .115, (a[2] + b[2]) / 2 + face[2] * (.012 + sw)]; const N = face; add('cloth', raw([...a, ...c, ...b], [...N, ...N, ...N], null, FL[i % 3]), raw([...a, ...b, ...c], [...N, ...N, ...N].map(v => -v), null, FL[i % 3])); } };
    bunt([-.60, 1.80, .19], [-.60, 1.78, .98], .10, 7, [-1, 0, 0]); bunt([.60, 1.78, .98], [.60, 1.80, .19], .10, 7, [1, 0, 0]); bunt([-.47, 1.42, 1.225], [.47, 1.42, 1.225], .09, 9, [0, 0, 1]);
  }

  // ---------- the driver
  const seg = far ? 5 : 12, sl = far ? 5 : 8;
  add('cloth', body([{ at: [0, .985, -.19], r: [.17, .13] }, { at: [0, 1.0, -.195], r: [.186, .15] }, { at: [0, 1.10, -.225], r: [.168, .124] }, { at: [0, 1.25, -.285], r: [.172, .115] }, { at: [0, 1.38, -.35], r: [.198, .112] }, { at: [0, 1.455, -.395], r: [.165, .085] }, { at: [0, 1.51, -.425], r: [.07, .065] }].filter((_, i) => !far || i % 2 === 0), SHIRT, seg));
  add('cloth', blob(.14, JEAN, 0, .975, -.18, [1.16, .62, .92], far ? 6 : 10, far ? 4 : 6));
  for (const s of [-1, 1]) { add('cloth', body([{ at: [s * .10, 1.425, -.37], r: .04 }, { at: [s * .155, 1.428, -.378], r: .058 }, { at: [s * .205, 1.40, -.395], r: .066 }, { at: [s * .285, 1.215, -.475], r: .052 }, { at: [s * .295, 1.185, -.505], r: .05 }, { at: [s * .288, 1.14, -.635], r: .038 }], SHIRT, sl)); if (!far) add('matte', body([{ at: [s * .288, 1.142, -.63], r: .027 }, { at: [s * .286, 1.135, -.665], r: [.036, .03] }, { at: [s * .284, 1.13, -.715], r: [.038, .032] }, { at: [s * .283, 1.118, -.735], r: [.028, .022] }], SKIN, 7)); }
  const hx = far ? [7, 5] : [12, 9]; add('matte', rod([0, 1.48, -.41], [0, 1.60, -.465], .052, SKIN, .05, sl), blob(.1, SKIN, 0, 1.665, -.495, [.8, 1.12, .96], ...hx));
  if (!far) {
    add('matte', blob(.1, 0x1d1512, 0, 1.685, -.476, [.86, 1.02, .98], 12, 8), blob(.08, SKIN, 0, 1.605, -.53, [.74, .6, .66], 8, 6), put(cyl(.008, .017, .05, SKIN, 6), { at: [0, 1.665, -.598], rot: [-.35, 0, 0] })); // hair, jaw, nose
    add('matte', blob(.08, 0x1d1512, 0, 1.600, -.526, [.84, .62, .80], 10, 6), blob(.034, SKIN, 0, 1.622, -.578, [1.15, .62, .55], 8, 5), blob(.018, 0xf4efe6, 0, 1.617, -.594, [1.35, .5, .4], 8, 4)); // beard and a grin
    for (const s of [-1, 1]) add('matte', put(blob(.017, 0x1d1512, 0, 0, 0, [1.5, .5, .6], 6, 4), { at: [s * .019, 1.636, -.597], rot: [0, 0, -s * .3] }));
    for (const [r, y, l] of [[.075, 1.535, .10], [.095, 1.515, .11]]) fringe(Array.from({ length: 9 }, (_, i) => { const a = -i / 8 * Math.PI * 2; return [Math.sin(a) * r, y - Math.cos(a) * .012, -.435 - Math.cos(a) * r]; }), p => { const l = Math.hypot(p[0], p[2] + .435); return [p[0] / l * 1.9, 0, (p[2] + .435) / l * 1.9]; }, l, 1); // feather boa
    for (const s of [-1, 1]) { add('glass', blob(.026, 0x101216, s * .034, 1.683, -.585, [1.05, .78, .4], 8, 4)); add('matte', blob(.02, SKIN, s * .084, 1.655, -.485, [.4, 1.2, .8], 6, 5)); } add('gold', rod([-.075, 1.69, -.575], [.075, 1.69, -.575], .004, 0xd9a441, .004, 5));
    for (const s of [-1, 1]) add('gold', rod([s * .075, 1.69, -.575], [s * .088, 1.68, -.49], .003, 0xd9a441, .003, 4));
    // backpack-free, but with a bumbag and a hi-vis sash
    add('matte', put(cbox(.20, .10, .06, .03, 0x6a2a94), { at: [0, 1.06, -.362], rot: [.3, 0, 0] }));
  }
  { // pink cowboy hat
    const n = far ? 7 : 18, C = [0, 1.735, -.50], ring = (r, y, curl, ov = 1.18, pinch = 0) => Array.from({ length: n }, (_, j) => { const a = j / n * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r * ov; return [x * (1 - pinch * Math.max(0, -Math.cos(a))), y + curl * Math.sin(a) ** 2 - curl * .28 * Math.cos(a) ** 2 - pinch * .12 * (1 - Math.abs(Math.sin(a))) * r * 4, z]; });
    const R = far ? [ring(.17, 0, .06), ring(.09, .01, 0), ring(.06, .12, 0)] : [ring(.085, -.006, 0), ring(.165, -.006, .06), ring(.178, .003, .07), ring(.163, .008, .06), ring(.098, .008, .004), ring(.094, .045, 0), ring(.088, .09, 0, 1.18, .12), ring(.074, .122, .012, 1.18, .25), ring(.045, .115, .01, 1.2, .3), ring(.002, .095, 0)];
    add('cloth', put(skin(R, HAT, { closeU: true }), { at: C, rot: [-.10, 0, 0] })); if (!far) { add('gold', put(skin([ring(.1035, .010, 0), ring(.1, .038, 0)], 0xf6d27a, { closeU: true }), { at: C, rot: [-.10, 0, 0] })); }
  }
  // legs hang from the hip; one sheared matrix per leg moves knee and foot together
  const leg = s => { const [ky, kz] = K0, [py, pz] = P0, dx = s * (PX - .09), a = [dx * .9, py + .1, pz + .085], r = far ? 5 : 9, g = [body([{ at: [-s * .01, .045, .05], r: .06 }, { at: [0, 0, 0], r: .09 }, { at: [dx * .25, ky * .5, kz * .5], r: .08 }, { at: [dx * .5, ky, kz], r: .061 }], JEAN, r), body([{ at: [dx * .5, ky, kz], r: .059 }, { at: [dx * .65, lerp(ky, a[1], .35), lerp(kz, a[2], .3) + .012], r: .056 }, { at: [a[0], a[1] + .02, a[2]], r: .046 }], JEAN, r), blob(.0605, JEAN, dx * .5, ky, kz, [1, 1, 1], r, far ? 3 : 6)];
    if (!far) g.push(rod([a[0], a[1] + .03, a[2]], [a[0], a[1] - .03, a[2]], .034, 0xf2efe8, .034, 8)); g.push(blob(.05, 0xf4f1ea, dx, py + .05, pz + .02, [.86, .8, 2.5], far ? 5 : 8, far ? 3 : 5), box(.078, .022, .25, PINK, dx, py + .022, pz + .02)); if (!far) g.push(box(.085, .02, .075, 0x2a2b2e, dx + s * .005, py, pz)); return g; };
  const wheel = x => { const n = far ? 10 : 24, r = far ? 3 : 4, M = [put(paint(new THREE.TorusGeometry(RW - .024, .024, r, n), RUB), { at: [x, 0, 0], rot: [0, X, 0] })], S = []; if (far) { for (let i = 0; i < 3; i++) M.push(box(.01, .6, .012, STL, x, 0, 0, i * Math.PI / 3)); return [M, S]; }
    S.push(put(paint(new THREE.TorusGeometry(RW - .052, .011, 3, n), STL), { at: [x, 0, 0], rot: [0, X, 0] }), cyl(.026, .026, .075, STL, 9, x, 0, 0, 0, 0, X)); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, b = a + (i % 2 ? .5 : -.5), e = i % 4 < 2 ? .025 : -.025; S.push(pipe([x + e, Math.cos(b) * .022, Math.sin(b) * .022], [x, Math.cos(a) * (RW - .06), Math.sin(a) * (RW - .06)], .0024, 0xc8ccd0)); } M.push(put(blob(.02, 0xff7a10, 0, .19, 0, [.4, 1.5, 1], 6, 4), { at: [x, 0, 0] })); return [M, S]; };
  const crank = [lathe([[.0, -.006], [.088, -.006], [.092, 0], [.088, .006], [0, .006]], 0x6d7276, far ? 6 : 14, .075, 0, 0, 0, 0, X)]; if (!far) for (const s of [-1, 1]) crank.push(rod([s * .09, 0, 0], [s * .1, s * CR, 0], .012, STL, .01, 6), rod([s * .1, s * CR, 0], [s * PX, s * CR, 0], .008, STL, .008, 5)); if (!far) crank.push(rod([-.095, 0, 0], [.095, 0, 0], .016, STL, .016, 8));
  const extra = [];
  if (!far) {
    extra.push(k.decal(k.merge(fur), 1024, 1024, furTex, { clear: 1, double: 1, rough: .95, key: 'pedicab-fur' }));
    const uvs = (g, u0, v0, u1, v1) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, lerp(u0, u1, a.getX(i)), 1 - lerp(v1, v0, a.getY(i))); return g; };
    const cards = [uvs(k.card(.80, .20, 0, .82, 1.103), 0, 0, 1, .5), uvs(k.card(.62, .155, 0, .455, -.072, 0, Math.PI, 0), 0, .5, 1, 1)];
    extra.push(k.decal(k.merge(cards), 1024, 512, (c, w, h) => { const H = h / 2, tx = (s, y, z, col, x = w / 2) => { c.fillStyle = col; c.font = `700 ${z}px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
      c.fillStyle = '#1a0d2b'; c.fillRect(0, 0, w, H); c.strokeStyle = '#ff5fae'; c.lineWidth = 8; c.strokeRect(12, 12, w - 24, H - 24); tx('WEST END PEDICAB', 92, 88, '#ffe9b0'); tx('SOHO  \u2665  THEATRES  \u2665  HOME', 187, 54, '#ff8ac8');
      c.fillStyle = '#0c6f76'; c.fillRect(0, H, w, H); c.strokeStyle = '#e6b95c'; c.lineWidth = 6; c.strokeRect(14, H + 14, w - 28, H - 28); tx('ALL ABOARD', H + 88, 100, '#fff2d2'); tx('ask the fare before you sing', H + 188, 56, '#ffc0dd'); }, { glow: .8, key: 'pedicab-signs' }));
  }

  if (far) { const c0 = .9; for (const s of [-1, 1]) { const g = leg(s), [K, Q] = limb(s > 0 ? c0 : c0 + Math.PI); add('cloth', g.map(q => q.applyMatrix4(legMat(new THREE.Matrix4(), s, K, Q)))); } add('matte', ...[[0, FA], [-.565, RA], [.565, RA]].map(([x, a]) => put(wheel(x)[0], { at: [0, ...a] }))); P.matte = P.matte.flat(3); add('matte', put(crank, { at: [0, ...BB] })); return { parts: P }; }
  const [fm, fs] = wheel(0), [am, as] = wheel(-.565), [bm, bs] = wheel(.565);
  return { contact: [.36, 1.15, .45, .55], parts: P, extra, joints: { front: { at: [0, ...FA], parts: { matte: fm, metal: fs } }, rear: { at: [0, ...RA], parts: { matte: [am, bm], metal: [as, bs] } }, crank: { at: [0, ...BB], parts: { metal: crank } }, legL: { at: [-.09, ...HIP], parts: { cloth: leg(-1) } }, legR: { at: [.09, ...HIP], parts: { cloth: leg(1) } } },
    animate(J, t, s) { const r = s.roll || 0, c = s.crank ?? r * .62; J.front.rotation.x = J.rear.rotation.x = -r; J.crank.rotation.x = -c; for (const [o, a, e] of [[J.legR, c, 1], [J.legL, c + Math.PI, -1]]) { o.matrixAutoUpdate = false; legMat(o.matrix, e, ...limb(a)); o.matrixWorldNeedsUpdate = true; } } };
}
/** Takes the drawn leg (knee K0, pedal P0) to a new knee and pedal; the hip stays put. */
function legMat(m, s, K, Q) { const a = (K[0] * P0[1] - Q[0] * K0[1]) / DET, b = (Q[0] * K0[0] - K[0] * P0[0]) / DET, c = (K[1] * P0[1] - Q[1] * K0[1]) / DET, d = (Q[1] * K0[0] - K[1] * P0[0]) / DET; return m.set(1, 0, 0, s * .09, 0, a, b, HIP[0], 0, c, d, HIP[1], 0, 0, 0, 1); }
