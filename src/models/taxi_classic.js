import { plate as regPlate } from './_car.js';
// The FX4 black cab (Fairway trim). One smooth lower body lofted along z, one cabin lofted upwards with real window openings.
export const meta = {
  id: 'taxi_classic', name: 'Classic black cab',
  about: 'The Austin FX4 arrived in 1958 and stayed in production, as the Fairway in its last form, until 1997.',
  kind: 'vehicle',
  demo: { color: 0x0b0c0e, roll: .35, brake: 0 },
};

const WHITE = 0xffffff, CHROME = 0xb0b5ba, RUBBER = 0x101113, DARK = 0x0a0a0b, AMBER = 0xff8a14;
const ZF = -2.17, ZR = 2.22, AF = -1.49, AR = 1.32, RW = .335, RA = .4, SILL = .27;           // nose, tail, axles, wheel, arch, sill
//            z      W     Xc    Yc    Xv    Yv    Yd     half width, wing crown, valley beside bonnet or boot, deck centre
const KEYS = [[-2.2, .835, .64, .955, .30, .885, .990], [-1.85, .855, .675, .980, .385, .908, 1.022], [-1.49, .866, .70, .990, .475, .935, 1.050], [-1.1, .872, .73, .998, .58, .980, 1.073], [-.75, .875, .765, 1.0, .69, 1.03, 1.08], [-.35, .877, .79, 1.0, .75, 1.04, 1.085], [.4, .878, .792, 1.0, .752, 1.04, 1.085], [1.1, .877, .785, .998, .74, 1.035, 1.085], [1.6, .872, .755, .99, .64, 1.0, 1.085], [1.95, .862, .73, .965, .575, .945, 1.055], [2.25, .845, .705, .94, .54, .905, 1.01]];

export function build(k, detail) {
  const far = detail > 0, { clamp, lerp, skin } = k, mirror = g => k.mirror([g].flat(3)), D = Math.PI / 180, lin = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
  const P = { tint: [], clear: [], glass: [], metal: [], matte: [], glow: [] }, extra = [], joints = {};

  // cheap rounded slab facing +z (or -z when turned): bevelled front, open back
  const slab = (w, h, d, r, hex, x, y, z, turn = false, b = Math.min(d * .35, r * .8), c = 2) => { const o = (i, zz) => { const p = []; for (let q = 0; q < 4; q++) for (let a = 0; a <= c; a++) { const t = (q + a / c) * Math.PI / 2, sx = q === 0 || q === 3 ? 1 : -1, sy = q < 2 ? 1 : -1; p.push([sx * (w / 2 - r) + Math.cos(t) * (r - i), sy * (h / 2 - r) + Math.sin(t) * (r - i), zz]); } return p; }, m = o(b, d / 2), A = skin([o(0, -d / 2), o(0, d / 2 - b), m], hex, { closeU: true }), B = skin([m, m.map(() => [0, 0, d / 2])], hex, { closeU: true }); return k.put([A, B], { at: [x, y, z], rot: turn ? [0, Math.PI, 0] : [0, 0, 0] }); };
  const spun = (r, hex, x, y, z, sx, sy, sz) => k.put(k.lathe([[.0001, -1], [.6, -.8], [.95, -.3], [.95, .3], [.6, .8], [.0001, 1]].map(([a, b]) => [a * r, b * r]), hex, 10), { at: [x, y, z], scale: [sx, sy, sz] });

  // ---------- lower body
  const keyed = z => { let i = 0; while (i < KEYS.length - 2 && z > KEYS[i + 1][0]) i++; const a = KEYS[Math.max(0, i - 1)], b = KEYS[i], c = KEYS[i + 1], d = KEYS[Math.min(KEYS.length - 1, i + 2)], t = clamp((z - b[0]) / (c[0] - b[0]), 0, 1), h = c[0] - b[0]; return b.map((v, q) => { if (!q) return z; const m0 = (c[q] - a[q]) / (c[0] - a[0]) * h, m1 = (d[q] - b[q]) / (d[0] - b[0]) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[q] + (t3 - t2) * m1; }); };
  const RF = .24, RB = .27;
  const sec = z => { // the section at z, drawn in towards the ends like a rounded box
    let [, W, Xc, Yc, Xv, Yv, Yd] = keyed(z); let e = 0, R = 0;
    if (z < ZF + RF) { const s = (ZF + RF - z) / RF; e = 1 - Math.sqrt(Math.max(0, 1 - s * s)); R = .15; W -= e * .13; Xc -= e * .02; Yc -= e * .11; Yv -= e * .09; Yd -= e * .05; }
    if (z > ZR - RB) { const s = (z - ZR + RB) / RB; e = 1 - Math.sqrt(Math.max(0, 1 - s * s)); R = .15; W -= e * .11; Xc -= e * .02; Yc -= e * .16; Yv -= e * .17; Yd -= e * .2; }
    return { W, Xc, Yc, Xv, Yv, Yd, e };
  };
  const arch = z => { for (const c of [AF, AR]) { const d = Math.abs(z - c); if (d < RA) return Math.max(SILL, RW + Math.sqrt(RA * RA - d * d)); } return SILL; };
  const YB = .6, side = (s, y) => { if (y < YB) return s.W - .055 * ((YB - y) / .33) ** 2; const h = clamp((y - YB) / (s.Yc - YB), 0, 1); return s.Xc + (s.W - s.Xc) * Math.pow(1 - Math.pow(h, 2.7), 1 / 2.2); };
  const nS = far ? 3 : 8, nV = far ? 1 : 3;
  const flank = z => { const s = sec(z), y0 = arch(z), r = []; for (let j = 0; j <= nS; j++) { const y = lerp(y0, s.Yc, Math.sin(j / nS * Math.PI / 2)); r.push([side(s, y), y, z]); } for (let j = 1; j <= nV; j++) { const t = j / nV, u = t * t * (3 - 2 * t); r.push([lerp(s.Xc, s.Xv, t), lerp(s.Yc, s.Yv, u), z]); } return r; };
  const nD = far ? 2 : 8, deck = z => { const s = sec(z); return lin(1, -1, nD).map(t => Math.abs(t) === 1 ? [(s.Xv + .014) * t, s.Yv - .008, z] : [s.Xv * t, s.Yv + (s.Yd - s.Yv) * (1 - Math.abs(t) ** 2.6), z]); };
  const ends = (n, a, r, dir) => lin(0, 90, n).map(q => a + dir * r * (1 - Math.sin(q * D)));      // finer towards the very end
  const nose = ends(far ? 1 : 6, ZF, RF, 1).reverse(), tail = ends(far ? 1 : 6, ZR, RB, -1), round = c => far ? [-RA, -.25, .25, RA].map(d => c + d) : [-RA - .002, ...lin(-90, 90, 12).map(q => Math.sin(q * D) * RA * .9999), RA + .002].map(d => c + d);
  const zs = [...nose, ...round(AF), ...(far ? [] : lin(-.8, .6, 3)), ...round(AR), ...tail].sort((a, b) => a - b).filter((z, i, a) => !i || z - a[i - 1] > .0005);
  // the wheel arches bunch the rows up, so the wings take their normals from the shape itself
  const smooth = (g, rows) => { const n = g.attributes.normal, N = rows.map(r => r.map(([, y, z], j) => { const e = .004, at = w => { const q = sec(w); if (j < nS) { const v = y * q.Yc / sec(z).Yc; return [side(q, v), v, w]; } const t = (j - nS) / nV, u = t * t * (3 - 2 * t); return [lerp(q.Xc, q.Xv, t), lerp(q.Yc, q.Yv, u), w]; }, A = at(Math.max(ZF, z - e)), B = at(Math.min(ZR, z + e)), q = sec(z), t = (j - nS) / nV, J = j < nS ? [side(q, y + .002) - side(q, y - .002), .004, 0] : [q.Xv - q.Xc, (q.Yv - q.Yc) * 6 * t * (1 - t), 0]; return new k.THREE.Vector3(...J).cross(new k.THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2])).normalize(); })); let c = 0;
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < rows[0].length - 1; j++) for (const [y, x] of [[i, j], [i, j + 1], [i + 1, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]]) { const v = N[y][x]; n.setXYZ(c++, v.x, v.y, v.z); } return g; };
  { const rows = zs.map(flank), g = skin(rows, WHITE); P.tint.push(...mirror(far ? g : smooth(g, rows))); }
  P.tint.push(skin([...nose, ...(far ? [-.7] : lin(-1.8, -.72, 6))].map(deck), WHITE), skin([...(far ? [1.5] : lin(1.45, 1.9, 4)), ...tail].map(deck), WHITE));
  const face = (z, y1) => { const f = flank(z).slice(1), top = [...f, ...deck(z).slice(1, -1), ...f.map(([x, y, q]) => [-x, y, q]).reverse()], bot = top.map(([x, , q]) => [x, y1, q]); return z < 0 ? [bot, top] : [top, bot]; };
  P.tint.push(skin(face(ZF, SILL), WHITE), skin(face(ZR, SILL), WHITE));

  // ---------- cabin: P(s, y). s runs round the plan: 0 screen centre, 1 corner, 2..4 side, 5 corner, 6 back centre; negative = right-hand side
  const Y0 = .97, Y1 = 1.56, ZC = .45;
  const plan = (y, i) => { const t = (y - 1.04) / .52, w = .772 - .06 * t - .05 * t * t - i; return { w, zf: -.80 + .27 * t + .04 * t * t + i, zb: 1.72 - .20 * t - .13 * t * t - i, b: .075, r: .13, b2: .09, r2: .27 }; };
  const Q = (s, y, i = 0) => {
    const p = plan(y, i), a = Math.abs(s), q = s < 0 ? 1 : -1, f0 = p.zf + p.b, r0 = p.zb - p.b2; let x, z;
    if (a <= 1) { x = (p.w - p.r) * a; z = p.zf + p.b * a * a; } else if (a < 2) { const t = a - 1, u = 1 - t; x = u * u * (p.w - p.r) + 2 * u * t * p.w + t * t * p.w; z = u * u * f0 + 2 * u * t * (f0 + .025) + t * t * (f0 + p.r); }
    else if (a <= 4) { x = p.w; z = lerp(f0 + p.r, r0 - p.r2, (a - 2) / 2); } else if (a < 5) { const t = a - 4, u = 1 - t; x = u * u * p.w + 2 * u * t * p.w + t * t * (p.w - p.r2); z = u * u * (r0 - p.r2) + 2 * u * t * (r0 - .02) + t * t * r0; } else { const v = 6 - a; x = (p.w - p.r2) * v; z = p.zb - p.b2 * v * v; }
    return [q * x * (1 - .045 * ((z - .3) / 1.2) ** 2), y, z];
  };
  const sAt = (z, y) => { const p = plan(y, 0), a = p.zf + p.b + p.r, b = p.zb - p.b2 - p.r2; return 2 + 2 * (z - a) / (b - a); };
  // windows on the left half and the two screens: left and right edge in s, bottom, top, corner radius in s and in metres
  const WB = 1.095, WT = 1.525, ez = (a, b) => y => sAt(lerp(a, b, (y - WB) / (WT - WB)), y);
  const W = { front: { l: y => -.94, r: y => .94, y0: WB, y1: WT, rs: .1, r: 0 }, door: { l: ez(-.565, -.285), r: ez(.135, .135), y0: WB, y1: WT, rs: .085 }, rear: { l: ez(.235, .235), r: ez(1.05, .995), y0: WB, y1: WT, rs: .12 }, back: { l: () => 5.05, r: () => 6.95, y0: 1.145, y1: 1.485, rs: .2 } };
  W.front.right = () => .94; W.front.left = () => -.94; W.door.left = W.door.l; W.door.right = W.door.r; W.rear.left = W.rear.l; W.rear.right = W.rear.r; W.back.left = W.back.l; W.back.right = W.back.r;
  const RY = .075, edge = (w, y, which) => { const dy = Math.min(y - w.y0, w.y1 - y), c = dy >= RY ? 0 : far ? 0 : dy <= 0 ? 1 : 1 - Math.sqrt(1 - (1 - dy / RY) ** 2); return which < 0 ? w.left(y) + w.rs * c : w.right(y) - w.rs * c; };
  const QQ = (s, y, i) => s > 6 ? Q(s - 12, y, i) : s < -6 ? Q(s + 12, y, i) : Q(s, y, i);                                         // lets the back window cross the seam
  const ys = w => far ? [w.y0, w.y1] : [...[0, .14, .45, 1].map(t => w.y0 + RY * t), (w.y0 + w.y1) / 2, ...[1, .45, .14, 0].map(t => w.y1 - RY * t)];
  const exact = (F, U, hex) => { const g = skin(U.map(r => r.map(([a, b]) => F(a, b))), hex), p = g.attributes.position, n = g.attributes.normal, v = (q, w) => new k.THREE.Vector3(...q).sub(new k.THREE.Vector3(...w)); let c = 0;
    for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < U[0].length - 1; j++) for (const [y, x] of [[i, j], [i, j + 1], [i + 1, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]]) { const [a, b] = U[y][x], N = v(F(a + .02, b), F(a - .02, b)).cross(v(F(a, b + .004), F(a, b - .004))); if (N.lengthSq() > 1e-16) { N.normalize(); n.setXYZ(c, N.x, N.y, N.z); } c++; } return g; };
  const patch = (sl, sr, yy, n, hex, i = 0, back = false) => !back && !i && !far ? exact((s, y) => QQ(s, y, 0), yy.map(y => lin(sl(y), sr(y), n).map(s => [s, y])), hex) : skin(yy.map(y => { const r = lin(sl(y), sr(y), n).map(s => QQ(s, y, i)); return back ? r.reverse() : r; }), hex);
  const LIN = 0x5b554c, shell = (sl, sr, yy, n) => { P.tint.push(patch(sl, sr, yy, n, WHITE)); if (!far) P.matte.push(patch(sl, sr, yy.length < 3 ? yy : yy.filter(y => [WB, WB + RY, W.back.y0, W.back.y1, WT - RY, WT].some(v => Math.abs(v - y) < 1e-6)), Math.max(1, Math.ceil(n / 2)), LIN, .022, true)); };
  const f = v => () => v, n6 = far ? 12 : 40, all = [];
  P.tint.push(patch(f(-6), f(6), far ? [Y0, WB] : [Y0, WB], n6, WHITE), patch(f(-6), f(6), [WT, Y1], n6, WHITE));
  { const yy = far ? [WB, WT] : [...new Set([...ys(W.front), ...ys(W.back)])].sort((a, b) => a - b), base = ys(W.front), pil = (sl, sr, yy, n) => { shell(sl, sr, yy, n); shell(y => -sr(y), y => -sl(y), yy, n); };
    pil(y => edge(W.front, y, 1), y => edge(W.door, y, -1), base, far ? 1 : 6); pil(y => edge(W.door, y, 1), y => edge(W.rear, y, -1), base, far ? 1 : 2);
    pil(y => edge(W.rear, y, 1), y => far ? 5.05 : y <= W.back.y0 || y >= W.back.y1 ? 5.05 + W.back.rs : edge(W.back, y, -1), yy, far ? 3 : 10);
    const bl = far ? 5.05 : 5.05 + W.back.rs; shell(f(bl), f(12 - bl), [WB, W.back.y0], far ? 1 : 6); shell(f(bl), f(12 - bl), [W.back.y1, WT], far ? 1 : 6); }
  if (!far) P.matte.push(patch(f(-6), f(6), [.98, WB], 16, 0x1b1b1c, .02, true), patch(f(-6), f(6), [WT, Y1], 16, 0x8d877b, .02, true), k.box(1.46, .04, 2.1, DARK, 0, .955, .42), k.box(1.0, .03, .4, 0x1c1b1a, 0, 1.075, 1.36));
  // roof: rings shrinking to the crown
  const ROOF = .185, ring = (i, up) => (s, q) => { const kk = Math.pow(Math.max(0, Math.cos(q * D)), .78), h = Math.sin(q * D), p = QQ(s, Y1, i), a = s / 6 * Math.PI, m = (1 - kk) ** 1.5; return [lerp(p[0], -Math.sin(a) * .66, m) * kk, Y1 + up * h, ZC + lerp(p[2] - ZC, -Math.cos(a) * .92, m) * kk]; };
  const dome = (i, up, hex, m, n) => { const F = ring(i, up), U = lin(0, 90, m).map(q => lin(-6, 6, n).map(s => [s, q])); if (up !== ROOF) return skin(U.map(r => r.map(([a, b]) => F(a, b)).reverse()), hex); const g = exact(F, U, hex), y = g.attributes.position, n0 = g.attributes.normal; for (let c = 0; c < y.count; c++) if (y.getY(c) > Y1 + ROOF * .9999) n0.setXYZ(c, 0, 1, 0); return g; };
  P.tint.push(dome(0, ROOF, WHITE, far ? 2 : 7, n6)); if (!far) P.matte.push(dome(.03, .14, 0x8d877b, 3, 20));
  // glass, rubber reveals and bright beads
  const loop = (w, n) => { const yy = ys(w), o = []; for (const s of lin(edge(w, w.y0, -1), edge(w, w.y0, 1), n)) o.push([s, w.y0]); for (const y of yy.slice(1, -1)) o.push([edge(w, y, 1), y]); for (const s of lin(edge(w, w.y1, 1), edge(w, w.y1, -1), n)) o.push([s, w.y1]); for (const y of yy.slice(1, -1).reverse()) o.push([edge(w, y, -1), y]); return o; };
  const bead = (o, r, hex) => { const V3 = k.THREE.Vector3, p = o.map(([s, y]) => new V3(...QQ(s, y, 0))), m = p.length, rows = p.map((v, i) => { const T = p[(i + 1) % m].clone().sub(p[(i + m - 1) % m]).normalize(), N = new V3(...QQ(...o[i], -.01)).sub(new V3(...QQ(...o[i], .01))).normalize(), B = T.clone().cross(N).normalize(); return [0, 2.09, 4.19].map(a => v.clone().addScaledVector(N, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r).toArray()); }); return skin([...rows, rows[0]], hex, { closeU: true }); };
  const right = w => ({ ...w, left: y => -w.right(y), right: y => -w.left(y) });
  for (const [name, w] of [['front', W.front], ['back', W.back], ['door', W.door], ['rear', W.rear], ['door', right(W.door)], ['rear', right(W.rear)]]) {
    const wide = name === 'front' || name === 'back', n = wide ? 8 : 1; if (far) { P.glass.push(patch(y => edge(w, y, -1), y => edge(w, y, 1), ys(w), wide ? 2 : 1, 0x1c2226, .006)); continue; }
    P.clear.push(patch(y => edge(w, y, -1), y => edge(w, y, 1), ys(w), n, 0x1a2f1a, .014)); const o = loop(w, wide ? 8 : 1);
    P.matte.push(skin([o.map(([s, y]) => QQ(s, y, .016)), o.map(([s, y]) => QQ(s, y, 0))], RUBBER, { closeU: true }));
    P[wide ? 'matte' : 'metal'].push(bead(o, wide ? .012 : .0075, wide ? RUBBER : CHROME));
  }

  const plates = (c, w, h) => { // one small sheet: front plate, rear plate, licence plate
    c.fillStyle = '#111'; c.fillRect(0, 0, w, h);
    regPlate(c, 'F448 CAB', 0, 1, 512 / 520, 0); regPlate(c, 'F448 CAB', 0, 113, 512 / 520, 1); c.fillStyle = '#e9e9e4'; c.fillRect(0, 224, 256, 160); c.fillStyle = '#1a1a1a'; c.textAlign = 'center'; c.font = `700 25px ${k.FONT}`; c.fillText('LICENSED TAXI', 128, 250, 236); c.font = `700 66px ${k.FONT}`; c.fillText('24817', 128, 306); c.font = `600 19px ${k.FONT}`; c.fillText('TO CARRY 5 PERSONS', 128, 360, 236);
  };
  const cut = (w, h, u0, v0, u1, v1, at, rot) => { const g = k.card(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, lerp(u0, u1, u.getX(i)), lerp(1 - v1, 1 - v0, u.getY(i))); return k.put(g, { at, rot }); };
  const taxi = (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ff9a1c'); g.addColorStop(.5, '#ffae35'); g.addColorStop(1, '#f07f0c'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#140a04'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${h * .86}px ${k.FONT}`; if ('letterSpacing' in c) c.letterSpacing = '14px'; c.fillText('TAXI', w / 2 + 6, h * .55, w * .84); };
  const TURN = [0, Math.PI, 0], signAt = [0, 1.765, -.335];
  extra.push(k.decal(k.card(.47, .112, ...[signAt[0], signAt[1], signAt[2] - .062], 0, Math.PI, 0), 512, 122, taxi, { glow: .62, key: 'fx4-taxi', rough: .3 }));
  if (far) P.matte.push(k.box(.52, .15, .11, RUBBER, ...signAt)); else P.matte.push(slab(.535, .15, .10, .055, 0x0d0d0e, signAt[0], signAt[1], signAt[2] - .008, true, .02, 4), slab(.535, .15, .06, .055, 0x0d0d0e, signAt[0], signAt[1], signAt[2] + .07, false, .03, 4), k.box(.42, .08, .13, 0x0d0d0e, 0, 1.69, -.31));

  // ---------- running gear and lamps
  const wheel = seg => { const L = [k.lathe(far ? [[.335, -.08], [.335, .08], [.2, .085]] : [[.24, -.088], [.325, -.07], [.335, .045], [.322, .077], [.285, .09], [.212, .078]], 0x17181a, seg)], M = [];
    if (far) M.push(k.lathe([[.2, .088], [.0001, .092]], 0x8b9094, seg)); else { L.push(k.lathe([[.196, .062], [.183, .03], [.12, .05]], 0x3a3e42, 14)); M.push(k.lathe([[.215, .07], [.208, .086], [.192, .05]], CHROME, seg), k.lathe([[.128, .042], [.122, .068], [.088, .08], [.04, .088], [.0001, .09]], CHROME, 16)); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; L.push(k.box(.016, .006, .03, 0x050505, Math.cos(a) * .155, .04, Math.sin(a) * .155, 0, -a, 0)); } }
    const f = g => k.put(g, { rot: [0, 0, -Math.PI / 2] }).map(q => k.put(q, { at: [.725, 0, 0] })); return { matte: mirror(f(L)), metal: mirror(f(M)) }; };
  if (far) for (const z of [AF, AR]) { const w = wheel(7); P.matte.push(k.put(w.matte, { at: [0, RW, z] })); P.metal.push(k.put(w.metal, { at: [0, RW, z] })); }
  else { joints.front = { at: [0, RW, AF], parts: wheel(20) }; joints.rear = { at: [0, RW, AR], parts: wheel(20) }; }
  P.matte.push(k.box(1.08, .5, far ? 4.2 : 4.24, DARK, 0, .52, .02));
  // bumpers: a section swept round the ends
  const sweep = (path, prof, hex) => { const rows = path.map(([x, z], i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = dz / l, nz = dx / l; return prof.map(([o, y]) => [x - nx * o, y, z + nz * o]); }), cap = r => { const c = [0, 1, 2].map(q => r.reduce((a, v) => a + v[q], 0) / r.length); return r.map(() => c); }; return skin([cap(rows[0]), ...rows, cap(rows[rows.length - 1])], hex, { closeU: true }); };
  const bumper = (zz, back) => { const n = far ? 1 : 4, p = [[.86, zz + back], ...lin(0, 90, n).map(a => [.72 + .14 * Math.cos(a * D), zz + .15 - .12 * Math.sin(a * D)]), [.35, zz + .004], [0, zz]]; return [...p, ...p.slice(0, -1).reverse().map(([x, z]) => [-x, z])]; };
  const prof = (far ? [[0, .505], [.03, .43], [0, .355]] : [[-.012, .492], [.008, .494], [.026, .472], [.033, .43], [.026, .388], [.008, .366], [-.012, .368]]);
  const fb = sweep(bumper(-2.257, .38), prof, CHROME), rb = k.put(sweep(bumper(-2.257, .42), prof, CHROME), { rot: TURN }); P.metal.push(fb, rb);
  const LX = .645, LY = .725, LZ = ZF - .012;
  if (far) { P.glow.push(...mirror(k.cyl(.1, .1, .05, 0xe8e6da, 8, LX, LY, LZ - .02, Math.PI / 2)), ...mirror(k.box(.07, .2, .04, 0xb01210, .70, .73, ZR))); P.metal.push(k.box(.57, .455, .05, CHROME, 0, .747, ZF - .02), k.box(.49, .38, .07, 0x3a3d40, 0, .742, ZF - .02)); }
  else {
    const q = (g) => mirror(g), fw = (pts, hex, x, y, z, seg = 20) => k.lathe(pts, hex, seg, x, y, z, -Math.PI / 2);
    // headlamps in body-coloured cowls
    P.tint.push(...q(fw([[.15, -.1], [.137, -.01], [.12, .034]], WHITE, LX, LY, LZ)));
    P.metal.push(...q(fw([[.12, .02], [.115, .044], [.103, .05], [.09, .03]], CHROME, LX, LY, LZ)));
    const lens = fw([[.095, .034], [.068, .056], [.034, .067], [.0001, .07]], 0xffffff, LX, LY, LZ); k.shade(lens, (x, y, z, c) => { const r = Math.hypot(x - LX, y - LY) / .095; const u = r > .9 ? .5 : r > .6 ? .42 : r > .3 ? .62 : .95; c.setRGB(u, u * 1.02, u * 1.03); }); P.glow.push(...q(lens));
    // indicators and side lamps below
    P.matte.push(...q(fw([[.036, .03], [.026, .048], [.0001, .055]], 0xd9640c, LX + .035, .565, ZF - .012, 10))); P.glow.push(...q(fw([[.03, .03], [.02, .044], [.0001, .05]], 0xd8d8d0, LX - .055, .565, ZF - .012, 10)));
    P.metal.push(...q(fw([[.046, 0], [.046, .032], [.036, .036]], CHROME, LX + .035, .565, ZF - .012, 10)), ...q(fw([[.039, 0], [.039, .032], [.03, .036]], CHROME, LX - .055, .565, ZF - .012, 10)));
    // grille: upright, shoulders rounded, waterfall of slats
    const gw = .285, go = (w, y0, y1, r) => { const o = [[-w * .93, y0], [w * .93, y0]]; for (const a of lin(0, 90, 4)) o.push([w - r + Math.cos(a * D) * r, y1 - r + Math.sin(a * D) * r]); for (const a of lin(90, 180, 4)) o.push([-w + r + Math.cos(a * D) * r, y1 - r + Math.sin(a * D) * r]); return o; };
    const GZ = ZF - .02; P.metal.push(k.put(k.plate(go(gw, .52, .975, .10), .10, CHROME, [go(gw - .034, .548, .935, .075)], 0), { at: [0, 0, GZ], rot: TURN })); P.matte.push(k.box(.5, .39, .02, 0x060607, 0, .74, GZ + .01));
    for (let i = 0; i < 11; i++) { const y = .572 + i * .0325, w = y > .87 ? .235 - (y - .87) * .55 : .238; P.metal.push(k.box(w * 2, .009, .03, 0xa9adb1, 0, y, GZ - .02, .25)); }
    P.metal.push(k.box(.02, .4, .035, CHROME, 0, .742, GZ - .03));
    // overriders, bonnet strip, badges left off
    P.metal.push(...q(slab(.05, .2, .06, .02, CHROME, .37, .435, -2.275, true)), ...q(slab(.05, .2, .06, .02, CHROME, .40, .435, 2.275)));
    P.metal.push(k.tube(lin(-2.12, -.86, 8).map(z => [0, sec(z).Yd + .002, z]), .007, CHROME, 8, 4));
    // tail lamps: upright clusters on the wing ends
    const tz = ZR + .008; P.metal.push(...q(slab(.092, .25, .05, .035, CHROME, .665, .70, tz - .012))); P.glow.push(...q(slab(.07, .115, .05, .025, 0xa80d0c, .665, .643, tz + .004))); P.matte.push(...q(slab(.07, .09, .05, .025, 0xd9640c, .665, .762, tz + .004)));
    joints.brake = { at: [0, 0, 0], parts: { signal: q(slab(.056, .1, .05, .02, 0xff1c10, .665, .643, tz + .008)) } };
    // boot: lid line, handle, plates
    const seam = (p, r = .0045, n = 30) => P.matte.push(k.tube(p, r, 0x020202, n, 3)), bz = ZR + .001;
    seam([[-.5, .82, bz - .004], [-.5, .5, bz], [-.47, .46, bz], [.47, .46, bz], [.5, .5, bz], [.5, .82, bz - .004]], .004, 14);
    P.metal.push(slab(.14, .03, .035, .012, CHROME, 0, .79, ZR + .012), k.box(.32, .02, .045, CHROME, 0, .712, ZR + .02)); P.matte.push(k.box(.535, .125, .012, 0x111214, 0, .635, ZR + .006), k.box(.535, .125, .014, 0x111214, 0, .40, -2.297));
    extra.push(k.decal(k.merge([cut(.52, .112, 0, 0, 1, .2917, [0, .40, -2.306], TURN), cut(.52, .112, 0, .2917, 1, .5833, [0, .635, ZR + .014], [0, 0, 0]), cut(.19, .12, 0, .5833, .5, 1, [-.37, .635, ZR + .004], [0, 0, 0])]), 512, 384, plates, { key: 'fx4-plates' }));
    // doors
    const on = (z, y, o = .0005) => [side(sec(z), y) + o, y, z], line = p => mirror(k.tube(p.map(([z, y]) => on(z, y)), .0042, 0x020202, 12, 3)), dl = [];
    dl.push(...line([[-.70, .30], [-.71, .5], [-.71, .7], [-.70, .85], [-.68, .95], [-.665, .99]]), ...line([[.185, .29], ...lin(.35, .99, 7).map(y => [.185, y])]), ...line([[.80, .3], [.815, .42], [.86, .57], [.95, .72], [1.045, .82], [1.075, .92], [1.075, .99]]), ...line([[-.69, .302], [0, .302], [.4, .302], [.80, .302]])); P.matte.push(...dl);
    const up = (z, y) => { const p = Q(-sAt(z, y), y, -.001); return p; }; P.matte.push(...mirror(k.tube([1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.555].map(y => up(.185, y)), .004, 0x020202, 6, 3)), ...mirror(k.tube([1.0, 1.1, 1.2, 1.3, 1.4, 1.48, 1.54].map((y, i) => up(1.085 - .012 * i, y)), .004, 0x020202, 6, 3)));
    for (const z of [.06, .32]) { const [x] = on(z, .865); P.metal.push(...mirror([k.box(.014, .024, .14, CHROME, x + .028, .865, z), k.box(.03, .02, .1, 0x8a8e92, x + .01, .865, z)])); }
    // drip rail over the doors and round the screen
    P.tint.push(k.tube(lin(-4.05, 4.05, 36).map(s => Q(s, 1.553, -.010)), .011, WHITE, 36, 3));
    // arches: rolled lip and dark well
    for (const c of [AF, AR]) { const a = lin(-8, 188, 14), pt = q => { const z = c - Math.cos(q * D) * RA, y = Math.max(SILL, RW + Math.sin(q * D) * RA); return [side(sec(z), y) + .002, y, z]; }; P.tint.push(...mirror(k.tube(a.map(pt), .012, WHITE, 14, 3))); P.matte.push(...mirror(skin([a.map(q => { const p = pt(q); return [p[0] - .005, p[1], p[2]]; }), a.map(q => [.5, RW + Math.sin(q * D) * RA, c - Math.cos(q * D) * RA])], DARK))); }
    P.matte.push(...mirror(k.box(.05, .05, 1.95, 0x0c0c0d, .80, .265, -.08)));
    // mirrors, wipers, aerial, exhaust, number-plate light
    P.matte.push(...mirror([k.rod([.78, 1.05, -.56], [.90, 1.10, -.585], .009, RUBBER, .009, 5), slab(.16, .11, .06, .04, 0x0e0f10, .925, 1.125, -.60, true, .03)])); P.metal.push(...mirror(slab(.145, .095, .012, .03, 0xb9c2c8, .925, 1.125, -.567)));
    const sp = (s, y) => Q(s, y, -.02); for (const [a, b] of [[-.04, -.74], [.72, .02]]) { const m = (a + b) / 2; P.matte.push(k.rod(sp(a, 1.07), sp(m, 1.122), .006, RUBBER, .005, 4), k.rod(sp(a - .02, 1.135), sp(m, 1.125), .007, RUBBER, .007, 4), k.rod(sp(m, 1.125), sp(b, 1.118), .007, RUBBER, .007, 4)); } // parked
    P.metal.push(k.rod([-.60, 1.0, -.92], [-.62, 1.62, -.80], .0035, CHROME, .002, 5)); P.metal.push(k.cyl(.024, .024, .12, 0x77716a, 6, -.45, .27, 2.2, Math.PI / 2));

    // ---------- inside: back seat, partition, driver on the right in a flat cap
    const SEAT = 0x33302d, J = 0x3a4350, SK = 0xb98468; P.matte.push(k.box(1.22, .1, .34, 0x18191a, 0, 1.03, -.53), slab(1.22, .5, .16, .06, SEAT, 0, .98, 1.12, true), k.box(1.2, .46, .02, SEAT, 0, .98, 1.2), slab(.46, .5, .12, .05, SEAT, .36, .96, .1, true), k.box(.44, .46, .03, SEAT, .36, .96, .17), k.box(1.32, .10, .03, 0x202122, 0, 1.06, .27), k.box(.03, .5, .03, 0x202122, 0, 1.3, .27));
    P.matte.push(k.paint(new k.THREE.TorusGeometry(.19, .012, 6, 24), 0x101010, .36, 1.06, -.30, -1.05)); { const him = k.crew(k, { head: [.36, 1.4, -.045], low: .86, wheel: [.36, 1.1, -.32, .15], coat: J, hair: 0x8a8378, skin: SK, hat: 'flat', hatHex: 0x55493c }); for (const n in him) (P[n] ||= []).push(him[n]); }
  }
  // drop the empty triangles that points and closed caps leave behind
  const tidy = g => { const p = g.attributes.position.array, keep = []; for (let i = 0; i < p.length; i += 9) { const a = p[i + 3] - p[i], b = p[i + 4] - p[i + 1], c = p[i + 5] - p[i + 2], d = p[i + 6] - p[i], e = p[i + 7] - p[i + 1], h = p[i + 8] - p[i + 2]; if (Math.hypot(b * h - c * e, c * d - a * h, a * e - b * d) > 1e-8) keep.push(i / 3); } if (keep.length * 9 === p.length) return g; for (const n of Object.keys(g.attributes)) { const t = g.attributes[n], m = t.itemSize, o = new Float32Array(keep.length * 3 * m); keep.forEach((v, j) => o.set(t.array.subarray(v * m, (v + 3) * m), j * 3 * m)); g.setAttribute(n, new k.THREE.BufferAttribute(o, m)); } return g; };
  if (!far) for (const o of [P, joints.front.parts, joints.rear.parts]) { o.gold = o.metal; delete o.metal; }      // the polished slot: chrome should gleam
  for (const o of [P, ...Object.values(joints).map(j => j.parts)]) for (const n in o) o[n] = [o[n]].flat(4).map(tidy);
  return { parts: P, extra, joints, animate(J, t, s) { if (!J.front) return; J.front.rotation.x = J.rear.rotation.x = -(s.roll || 0); const b = clamp(s.brake || 0, 0, 1); J.brake.position.z = -.04 + .04 * b; J.brake.visible = b > .02; } };
}
