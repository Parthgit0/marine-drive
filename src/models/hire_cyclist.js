// A Londoner on a hire bike: upright, bag of shopping on the hip, flowers in the tray. Front faces -z.
// The feet are fixed to the pedals: hip, knee and pedal are solved as a two-bone chain from s.crank, so nothing slides.
export const meta = {
  id: 'hire_cyclist', name: 'Hire bike rider',
  about: 'London hire bikes were made for riding upright in ordinary clothes: mudguards, a covered chain and no need for cycling kit.',
  kind: 'vehicle', demo: { roll: .4, crank: .55, speed: 0 },
};
const BLUE = 0x15418a, BLUE2 = 0x12387a, RED = 0xc01a24, BLK = 0x17191b, SIL = 0xb4b9bc, STL = 0x8d9396, TYRE = 0x1a1b1c;
const SKIN = 0xa9714f, HAIR = 0x2a1a13, DENIM = 0x2b3547, SHOE = 0xd9d6cd, HELM = 0xd8d9d4, SCARF = 0xc8952c, CANVAS = 0xd8cdb2;
const FA = [.31, -.59], RA = [.31, .56], BB = [.30, .04], ARM = .17; // axles and bottom bracket as [y, z]
const HIP = [1.005, .325], THIGH = .435, SHIN = .41, FOOT = .27;     // leg: bone lengths, and how far the ankle is cocked

export function build(k, detail) {
  const { THREE, skin, rod, cyl, lathe, box, paint, clamp, lerp, mirror, put, shade, tube } = k, far = detail > 0, X = Math.PI / 2, V = (...a) => new THREE.Vector3(...a);
  const q = (a, b) => far ? b : a, cr = (a, b, c, d, f) => b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
  // ---- a tube of changing section through [x, y, z, rx, ry]. at(u, w, off) gives any point of its surface; warp(p, u, w) bends it
  const loft = (c, { e = 2, ref = [1, 0, 0], warp } = {}) => {
    const cu = new THREE.CatmullRomCurve3(c.map(p => V(p[0], p[1], p[2])), false, 'centripetal'), F = V(...ref), m = c.length - 1, g = i => c[clamp(i, 0, m)];
    const at = (u, w, off = 0) => { const p = cu.getPoint(u), t = cu.getTangent(u), sx = F.clone().addScaledVector(t, -F.dot(t)).normalize(), sy = t.clone().cross(sx), a = Math.min(m - 1, Math.floor(u * m)), f = u * m - a, R = n => cr(g(a - 1)[n] ?? g(a - 1)[3], g(a)[n] ?? g(a)[3], g(a + 1)[n] ?? g(a + 1)[3], g(a + 2)[n] ?? g(a + 2)[3], f) + off, C = Math.cos(w), S = Math.sin(w); p.addScaledVector(sx, Math.sign(C) * Math.abs(C) ** (2 / e) * R(3)).addScaledVector(sy, Math.sign(S) * Math.abs(S) ** (2 / e) * R(4)); if (warp) warp(p, u, w, off); return p; };
    const mesh = (hex, seg = 8, n = 6, cap = true, h = .5) => { const rows = []; for (let i = 0; i <= n; i++) { const r = Array.from({ length: seg }, (_, j) => at(i / n, (j + h) / seg * Math.PI * 2).toArray()); rows.push(r); if (cap && (i === 0 || i === n)) { const m0 = r.reduce((s, p) => s.map((v, x) => v + p[x] / seg), [0, 0, 0]), z = r.map(() => m0); i ? rows.push(z) : rows.unshift(z); } } return skin(rows, hex, { closeU: true }); };
    return { at, mesh };
  };
  const sweep = (c, hex, seg, n, o = {}) => loft(c, o).mesh(hex, seg, n, o.cap ?? true);
  const orb = (r, hex, seg, rings, at = [0, 0, 0], rot = [0, 0, 0]) => put(paint(new THREE.SphereGeometry(1, seg, rings), hex), { at, rot, scale: r });
  // sheet f(u, v): u along the reading direction, v up. reg = [x, y, w, h] on the 512 sheet of lettering
  const sheet = (f, nu, nv, hex = 0xffffff, reg) => {
    const rows = []; for (let i = 0; i <= nv; i++) rows.push(Array.from({ length: nu + 1 }, (_, j) => { const p = f(j / nu, i / nv); return p.toArray ? p.toArray() : p; })); const g = skin(rows, hex); if (!reg) return g;
    const uv = []; for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) for (const [a, b] of [[j, i], [j + 1, i], [j, i + 1], [j + 1, i], [j + 1, i + 1], [j, i + 1]]) uv.push((reg[0] + a / nu * reg[2]) / 512, 1 - (reg[1] + (1 - b / nv) * reg[3]) / 512);
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g;
  };
  const rod3 = (a, b, r, hex) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 3, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); return paint(g, hex, ...A.add(B).multiplyScalar(.5).toArray()); };
  const cham = (w, h, d, c, hex, ...p) => { const a = w / 2, b = h / 2, L = [[a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c], [-a + c, -b], [a - c, -b]], g = new THREE.ExtrudeGeometry(new THREE.Shape(L.map(v => new THREE.Vector2(...v))), { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return paint(g, hex, ...p); };
  const pol = (A, r, a) => [A[0] + Math.sin(a) * r, A[1] - Math.cos(a) * r]; // angle from straight ahead, up and over

  const P = { paint: [], matte: [], metal: [], cloth: [], tint: [], signal: [], glow: [] }, D = [];
  if (far) { P.metal = P.matte; P.cloth = P.matte; }

  // ================================================================ the bike
  P.paint.push(sweep([[0, .845, -.412, .034, .046], [0, .735, -.366, .04, .052], [0, .56, -.262, .043, .054], [0, .4, -.135, .046, .056], [0, .312, -.012, .05, .056], [0, .3, .075, .046, .048]], BLUE, q(9, 4), q(9, 4), { e: 2.6 }),
    sweep([[0, .3, .052, .036, .038], [0, .5, .124, .031, .033], [0, .688, .191, .029, .031]], BLUE, q(8, 4), q(2, 1)), rod([0, .703, -.45], [0, .89, -.402], .037, BLUE, .037, q(12, 5)));
  if (!far) P.paint.push(...mirror(sweep([[.03, .3, .08, .012, .02], [.062, .303, .3, .011, .016], [.066, .31, .56, .012, .02]], BLUE2, 4, 2)), ...mirror(sweep([[.02, .655, .185, .011, .013], [.044, .52, .345, .009, .013], [.067, .32, .553, .01, .013]], BLUE2, 4, 3)));
  // mudguards: outside and a darker inside
  const guard = (A, a0, a1, rin, hw, ro, n) => {
    const surf = (d, back) => { const rows = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), o = ro - d, w = hw - d, L = back || far ? [[w, rin(a)], [w * .8, o - .008]] : [[w, rin(a)], [w, o - .036], [w * .78, o - .009]], p = [...L, ...(back || far ? [] : [[0, o]]), ...L.map(([x, r]) => [-x, r]).reverse()].map(([x, r]) => { const [y, z] = pol(A, r, a); return [x, y, z]; }); rows.push(back ? p.reverse() : p); } return skin(rows, back ? 0x0a1c3c : BLUE); };
    return far ? [surf(0)] : [surf(0), surf(.004, true)];
  };
  const rinF = a => .285 - .03 * Math.sin(clamp((a - .1) / 3.1, 0, 1) * Math.PI), rinR = a => { const b = Math.sin(clamp((a - .2) / 2.95, 0, 1) * Math.PI); return .312 - .2 * (1 - (1 - b * b) ** 2.2); };
  P.paint.push(guard(FA, .22, 3.3, rinF, .048, .345, q(12, 6)), guard(RA, .28, 3.42, rinR, .056, .347, q(14, 7)));
  if (!far) for (const [A, a0, a1, r, x] of [[RA, .34, 3.05, rinR, .0572], [FA, .28, 3.25, rinF, .0492]]) for (const s of [-1, 1]) P.paint.push(sheet((u, v) => { const a = s > 0 ? lerp(a1, a0, u) : lerp(a0, a1, u), [y, z] = pol(A, r(a) - .001 + v * .008, a); return [s * x, y, z]; }, 14, 1, RED)); // red edging
  // fork, crown, stem, bars, grips
  for (const s of [-1, 1]) P.metal.push(sweep([[s * .045, .705, -.45, .022, .02], [s * .066, .6, -.485, .0145, .022], [s * .067, .305, -.592, .012, .018]], 0x9ea4a8, q(6, 3), q(4, 1), { cap: !far }));
  if (!far) P.metal.push(cham(.13, .036, .05, .012, 0x9ea4a8, 0, .704, -.45, .25), cyl(.0405, .0405, .012, STL, 10, 0, .885, -.403, .25));
  P.matte.push(sweep([[0, .885, -.404, .038, .036], [0, .97, -.388, .036, .034], [0, 1.045, -.386, .05, .03]], BLK, q(8, 4), q(3, 1)));
  const bar = [[.334, 1.0935, -.068], [.333, 1.1, -.19], [.329, 1.104, -.262], [.3, 1.108, -.322], [.235, 1.1, -.362], [.15, 1.078, -.38], [0, 1.056, -.387]];
  P.metal.push(sweep([...bar, ...bar.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])].map(p => [...p, .0125]), 0xb9bec1, q(6, 3), q(16, 10), { ref: [0, 1, 0], cap: false }));
  if (!far) {
    P.matte.push(cham(.15, .05, .085, .014, 0x1d2022, 0, 1.066, -.386, .2));
    for (const s of [-1, 1]) {
      P.matte.push(rod([s * .334, 1.0935, -.056], [s * .333, 1.1, -.19], .0185, 0x1c1d1f, .0185, 8), rod([s * .333, 1.1, -.2], [s * .331, 1.103, -.24], .024, 0x25282a, .024, 8));
      P.metal.push(sweep([[s * .345, 1.092, -.29, .008, .006], [s * .378, 1.077, -.262, .008, .005], [s * .388, 1.066, -.19, .008, .004], [s * .39, 1.06, -.09, .006, .005]], SIL, 4, 4, { ref: [0, 1, 0], cap: false }));
      P.matte.push(tube([[s * .336, 1.094, -.31], [s * .22, 1.092, -.415], [s * .055, 1.05, -.41]], .003, 0x0f1011, 6, 3));
    }
    P.metal.push(put(lathe([[.0275, 0], [.0305, .001], [.0265, .015], [.0155, .024], [0, .027]], 0xd2a24a, 10), { at: [-.158, 1.095, -.379], rot: [.2, 0, .1] }));
  }
  // seat post and saddle, set for a rider of ordinary height
  P.metal.push(rod([0, .69, .192], [0, .885, .262], .0165, SIL, .0165, q(8, 4)));
  if (!far) P.metal.push(rod([0, .672, .186], [0, .706, .1975], .0355, STL, .0355, 10));
  { const st = [[.13, .02, -.006], [.18, .028, 0], [.235, .04, -.004], [.295, .08, -.004], [.35, .1, .003], [.395, .09, .008], [.412, .05, -.004]].filter((_, i) => !far || i % 2 === 0), nn = q(8, 5), top = .927, rows = st.map(([z, w, dy]) => Array.from({ length: nn }, (_, j) => { const a = (j + .5) / nn * Math.PI * 2, S = Math.sin(a); return [Math.cos(a) * w, top + dy + (S > 0 ? S ** .75 * .02 : -((-S) ** .6) * (.03 + w * .16)), z]; })); rows.unshift(rows[0].map(() => [0, top - .018, .125])); rows.push(rows.at(-1).map(() => [0, top - .02, .416])); P.matte.push(skin(rows, 0x1b1c1e, { closeU: true })); }
  // chain case, hub cover, rear lamp, plate
  { const cc = (ra, rb, x, d, hex) => { const d0 = RA[1] - BB[1], al = Math.asin((ra - rb) / d0), L = [], m = q(5, 2); for (let i = 0; i <= m; i++) { const t = lerp(X - al, Math.PI * 1.5 + al, i / m); L.push([Math.cos(t) * ra, Math.sin(t) * ra]); } for (let i = 0; i <= m; i++) { const t = lerp(-X + al, X - al, i / m); L.push([d0 + Math.cos(t) * rb, RA[0] - BB[0] + Math.sin(t) * rb]); } const b = far ? 0 : .006, s = new THREE.Shape(L.map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1 }); g.rotateY(-X); g.translate(x + d / 2, BB[0], BB[1]); return paint(g, hex); };
    P.matte.push(cc(.097, .062, .079, .028, 0x26292c)); if (!far) P.metal.push(cyl(.05, .05, .02, STL, 12, -.066, BB[0], BB[1], 0, 0, X)); }
  { const on = (a, g, out = 0) => { const [y, z] = pol(RA, .347 + out, a); g.rotateX(a - Math.PI); g.translate(0, y, z); return g; };
    if (!far) { P.matte.push(on(2.42, cham(.07, .06, .03, .014, BLK), .012), on(2.8, cham(.142, .08, .006, .01, BLK), .02)); D.push(on(2.8, sheet((u, v) => [(u - .5) * .132, (v - .5) * .07, .0036], 1, 1, 0xffffff, [386, 134, 124, 62]), .02)); }
    P.signal.push(on(2.42, box(.052, .042, .012, 0xe0121a), far ? .004 : .026)); }
  // the tray and its red front
  const zT = u => lerp(-.462, -.738, u), tw = (u, s) => { const a = lerp(.17, .2, u) - s, b = lerp(.135, .155, u) - s, t = lerp(1.128, 1.118, u) - .012 * Math.sin(u * Math.PI); return [[a, t], [b, .975 + s], [b - .025, .962 + s], [-b + .025, .962 + s], [-b, .975 + s], [-a, t]]; }, tray = (s, back) => { const n = q(3, 1); return Array.from({ length: n + 1 }, (_, i) => { const u = back ? 1 - i / n : i / n; return tw(u, s).map(([x, y]) => [x, y, zT(u)]); }); };
  P.matte.push(skin(tray(0), 0x212426), skin(tray(.008, true), 0x2b2f32));
  const pf = (u, v, o = 0) => { const a = u * 2 - 1, w = lerp(.105, .2, Math.min(1, v / .5) ** .7) + .006 * v, h = .307 - .04 * Math.abs(a) ** 5 + .012 * (1 - a * a), low = .03 * Math.abs(a) ** 4 * (1 - v); return [-a * w, .83 + low + v * (h - low), -.752 - .02 * (1 - a * a) - .022 * v - o]; };
  P.paint.push(sheet((u, v) => pf(u, v), q(8, 2), q(5, 2), RED), sheet((u, v) => pf(1 - u, v, -.013), q(6, 2), q(3, 2), 0x9c141d));
  if (!far) {
    const E = []; for (let i = 0; i <= 6; i++) E.push(pf(i / 6, 1)); for (let i = 1; i <= 4; i++) E.push(pf(1, 1 - i / 4)); for (let i = 1; i <= 4; i++) E.push(pf(1 - i / 4, 0)); for (let i = 1; i <= 4; i++) E.push(pf(0, i / 4)); P.matte.push(sweep(E.map(([x, y, z]) => [x, y, z + .007, .0085]), BLK, 4, 18, { ref: [0, 0, 1], cap: false }));
    D.push(sheet((u, v) => pf(lerp(.1, .9, u), lerp(.44, .93, v), .0014), 8, 3, 0xffffff, [0, 134, 250, 112]));
    for (const s of [-1, 1]) { P.matte.push(sweep([0, .5, 1].map(u => { const [x, y] = tw(u, 0)[0]; return [s * (x - .003), y, zT(u), .0085]; }), 0x1c1f21, 4, 3)); P.metal.push(sweep([[s * .026, .885, -.43, .012, .009], [s * .075, .944, -.53, .012, .007], [s * .075, .952, -.7, .012, .006]], STL, 4, 3)); }
    P.matte.push(lathe([[0, 0], [.038, 0], [.043, .03], [.036, .044]], 0x1b1d1f, 12, 0, .884, -.75, -X));
    for (const s of [1, -1]) D.push(sheet((u, v) => [s * .0574, .448 + v * .108, RA[1] - s * (u - .5) * .37], 1, 1, 0xffffff, [0, 0, 512, 132]));
  }
  P.glow.push(lathe([[.0355, .037], [.024, .046], [0, .048]], 0xfff1cf, q(10, 5), 0, .884, -.75, -X));

  // ---- wheels (one slot each)
  const wheel = () => {
    if (far) return { matte: [cyl(.31, .31, .046, TYRE, 12, 0, 0, 0, 0, 0, X), cyl(.258, .258, .05, 0x77787a, 10, 0, 0, 0, 0, 0, X)] };
    const M = [], n = 26, ring = (sec, hex) => { const rows = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; rows.push(sec.map(([x, r]) => [x, Math.sin(a) * r, -Math.cos(a) * r])); } return skin(rows, hex); };
    M.push(ring([[.0125, .262], [.0255, .284], [0, .311], [-.0255, .284], [-.0125, .262]], TYRE), ring([[-.013, .265], [0, .238], [.013, .265]], 0xa4a9ac));
    for (let i = 0; i < 16; i++) { const s = i & 1 ? 1 : -1, a = i / 16 * Math.PI * 2, b = a + ((i >> 1) & 1 ? .5 : -.5); M.push(rod3([s * .028, Math.sin(b) * .046, Math.cos(b) * .046], [s * .004, Math.sin(a) * .245, Math.cos(a) * .245], .0015, 0xb4b8ba)); }
    M.push(lathe([[.012, -.07], [.05, -.046], [.04, 0], [.05, .046], [.012, .07]], 0x9da2a5, 8, 0, 0, 0, 0, 0, -X)); for (const a of [.6, .6 + Math.PI]) M.push(put(box(.022, .024, .062, 0xe58a12), { at: [0, Math.cos(a) * .185, Math.sin(a) * .185], rot: [a, 0, 0] }));
    return { matte: M };
  };
  // ---- crank arms only: each pedal belongs to its foot, so it always lies flat under the sole
  const C = []; for (const s of [-1, 1]) C.push(far ? box(.012, .02, .17, STL, s * .108, 0, -s * .085) : sweep([[s * .1, 0, s * .014, .008, .018], [s * .108, 0, -s * .06, .008, .014], [s * .111, 0, -s * .183, .007, .013]], 0xa6acaf, 6, 3), rod([s * .1, 0, -s * ARM], [s * .13, 0, -s * ARM], .008, SIL, .008, 6));

  // ================================================================ the rider
  // ---- coat: hem to collar, with creases; w 90 degrees is the chest, 270 the back
  const body = loft([[0, .945, .345, .182, .15], [0, 1.06, .335, .168, .132], [0, 1.19, .3, .172, .13], [0, 1.32, .258, .183, .13], [0, 1.41, .222, .18, .108], [0, 1.462, .2, .136, .084], [0, 1.52, .178, .064, .062]], { e: 2.25, warp: (p, u, w, o) => {
    const S = Math.sin(w), C = Math.cos(w), lo = clamp(1 - u / .22, 0, 1); p.y += lo * (S > 0 ? .055 * S : .02 * S); // the hem rides up over the lap and drops behind
    if (!far && u < .85) { const f = .006 * Math.sin(u * 34 + C * 2.2 + S) * Math.exp(-(((u - .24) / .16) ** 2)) + .004 * Math.sin(w * 7 + u * 9) * clamp(1 - u * 1.6, 0, 1); p.x += C * f; p.z -= S * f; }
  } });
  const coat = body.mesh(0xf4f4f4, q(16, 8), q(14, 5));
  if (!far) shade(coat, (x, y, z, c) => { c.multiplyScalar(.86 + .14 * clamp((y - .93) / .2, 0, 1)); });
  P.tint.push(coat);
  if (!far) {
    const band = (u0, u1, w0, w1, off, hex, n) => sheet((a, b) => body.at(lerp(u0, u1, b), lerp(w0, w1, a), off), n, 1, hex);
    P.tint.push(band(.0, .035, 0, Math.PI * 2, .006, 0xc4c4c4, 16), band(.655, .668, Math.PI * 1.06, Math.PI * 1.94, .0035, 0x9a9a9a, 10)); // hem and back yoke seam
    P.matte.push(sheet((a, b) => { const p = body.at(lerp(.03, .93, b), X, .004); p.x = (.5 - a) * .013; return p; }, 1, 10, 0x25272a)); // zip
    for (const s of [-1, 1]) P.tint.push(sheet((a, b) => body.at(lerp(.17, .215, b) - .03 * (s > 0 ? 1 - a : a), X + s * lerp(-.95, -.4, s > 0 ? a : 1 - a), .006), 4, 1, 0xcfcfcf)); // pocket flaps
    // hood lying on the shoulders
    P.tint.push(loft([[-.105, 1.475, .205, .02, .03], [-.09, 1.462, .275, .034, .05], [-.04, 1.44, .318, .045, .064], [.04, 1.44, .318, .045, .064], [.09, 1.462, .275, .034, .05], [.105, 1.475, .205, .02, .03]], { ref: [0, .35, 1] }).mesh(0xe6e6e6, 7, 8));
  }
  // ---- seat of the trousers
  P.cloth.push(sweep([[0, .925, .34, .13, .1], [0, .96, .335, .165, .135], [0, 1.03, .33, .16, .12]], DENIM, q(12, 6), q(3, 1), { e: 2.4 }));
  // ---- arms and hands on the grips
  for (const s of [-1, 1]) {
    const Sh = V(s * .158, 1.408, .222), Wr = V(s * .343, 1.142, -.038), ch = Wr.clone().sub(Sh), L = ch.length(), h = Math.sqrt(.285 ** 2 - (L * .52) ** 2), n = V(s * .6, -.7, .4), dn = ch.clone().normalize(); n.addScaledVector(dn, -n.dot(dn)).normalize(); const E = Sh.clone().addScaledVector(ch, .52).addScaledVector(n, h), mix = (A, B, t) => A.clone().lerp(B, t).toArray();
    const arm = loft([[s * .1, 1.428, .222, .036, .046], [...mix(Sh, E, .07), .054, .061], [...mix(Sh, E, .5), .05, .054], [...mix(Sh, E, .93), .047, .051], [...mix(E, Wr, .16), .046, .05], [...mix(E, Wr, .55), .042, .044], [...Wr.toArray(), .037, .037]], { ref: [0, 0, 1], warp: (p, u, w) => { if (far) return; const f = .0045 * Math.sin(u * 62 + Math.cos(w) * 2) * Math.exp(-(((u - .58) / .16) ** 2)) + .003 * Math.sin(u * 40 + w); p.x += Math.cos(w) * f; p.z += Math.sin(w) * f; } });
    P.tint.push(arm.mesh(0xf0f0f0, q(9, 5), q(13, 4)));
    if (!far) P.tint.push(sheet((a, b) => arm.at(lerp(.94, .995, b), a * Math.PI * 2, .003), 10, 1, 0xc4c4c4));
    // a fist round the grip: back of the hand above and outside, fingers curling under, thumb inside
    const gy = 1.097, gx = .3335, G = (a, r, z) => [s * (gx + Math.cos(a) * r), gy + Math.sin(a) * r, z];
    if (far) { P.matte.push(orb([.036, .034, .05], SKIN, 5, 3, [s * .34, 1.112, -.1])); continue; }
    P.matte.push(sweep([[Wr.x, Wr.y, Wr.z + .02, .024, .02], [s * .344, 1.139, -.055, .027, .019], [s * .347, 1.13, -.09, .03, .02], [s * .35, 1.122, -.135, .028, .018], [s * .35, 1.118, -.158, .014, .01]], SKIN, 6, 5, { ref: [.8, -.6 * s, 0] }));
    for (let i = 0; i < 4; i++) { const z = -.084 - i * .0215, r = [.0092, .0098, .0098, .0086][i]; P.matte.push(sweep([1.0, .2, -.7, -1.7, -2.5].map((a, j) => [...G(a, j === 0 ? .034 : j === 1 ? .037 : .0305, z - .003 * j), r * (j === 4 ? .8 : 1)]), new THREE.Color(SKIN).multiplyScalar(.96 + (i & 1) * .06).getHex(), 4, 4, { ref: [0, 0, 1] })); }
    P.matte.push(sweep([[s * .33, 1.135, -.075, .012], [s * .31, 1.125, -.1, .0115], [s * .303, 1.108, -.128, .01], [s * .307, 1.095, -.146, .008]], SKIN, 5, 3, { ref: [0, 0, 1] }));
  }
  // ---- scarf: a fat double loop with one end over the shoulder
  { const knit = (g, f) => far ? g : shade(g, (x, y, z, c) => { if (f(x, y, z)) c.set(0x6d2327); });
    P.cloth.push(sweep(Array.from({ length: 9 }, (_, i) => { const a = 2.8 + i / 8 * 6.75; return [Math.sin(a) * .078, 1.512 - .012 * Math.cos(a), .176 - Math.cos(a) * .078, .027, .036]; }), SCARF, q(6, 4), q(14, 6), { ref: [0, 1, 0], cap: false }));
    if (!far) P.cloth.push(sweep(Array.from({ length: 9 }, (_, i) => { const a = 3.3 + i / 8 * 6.6; return [Math.sin(a) * .068, 1.548 + .01 * Math.cos(a * 2), .17 - Math.cos(a) * .07, .017, .027]; }), 0xb98422, 5, 13, { ref: [0, 1, 0], cap: false }));
    P.cloth.push(knit(sweep([[-.05, 1.51, .245, .03, .014], [-.085, 1.5, .325, .044, .012], [-.1, 1.455, .405, .05, .009], [-.092, 1.42, .49, .054, .008], [-.105, 1.405, .575, .057, .007]], SCARF, q(5, 4), q(15, 3), { e: 3 }), (x, y, z) => (z > .5 && z < .52) || (z > .54 && z < .56))); 
    if (!far) for (let i = 0; i < 7; i++) { const x = -.105 + (i - 3) * .0165; P.cloth.push(rod3([x, 1.405, .572], [x + .004 * Math.sin(i * 3), 1.396 + .004 * (i & 1), .61], .004, SCARF)); } }
  // neck
  P.matte.push(rod([0, 1.46, .19], [0, 1.6, .165], .052, SKIN, .05, q(8, 5)));

  // ---- the tote: strap round the body, bag on the right hip, bread and a leek
  const line = x => 1.0 + (.17 - x) * 1.86, strapU = w => { let a = .02, b = .97; for (let i = 0; i < 18; i++) { const m = (a + b) / 2, p = body.at(m, w); p.y < line(p.x) ? a = m : b = m; } return a; };
  { const n = q(26, 8); P.cloth.push(sheet((a, b) => { const w = a * Math.PI * 2, u = strapU(w); return body.at(clamp(u + (b - .5) * .055, 0, .99), w, q(.0075, .012)); }, n, 1, 0xc3b796));
    const N = V(.74, 0, .67), T = V(.67, 0, -.74), c = V(.196, .93, .442), bag = (u, v, s, o = 0) => { const a = u * 2 - 1, b = v * 2 - 1, puff = ((1 - a ** 4) * (1 - Math.max(0, -b) ** 5)) ** .6 * (.03 + .018 * (1 - v)) * (v > .9 ? .8 : 1) + (far ? 0 : .003 * Math.sin(u * 13 + v * 5) * (1 - a * a)); return c.clone().addScaledVector(T, s * a * (.165 + .006 * b)).addScaledVector(N, s * (puff + o) + .012 * b * b).add(V(0, b * .175 - .012 * (1 - a * a) * v, 0)); };
    const tint = g => far ? g : shade(g, (x, y, z, k2) => k2.multiplyScalar(.82 + .18 * clamp((y - .76) / .2, 0, 1)));
    P.cloth.push(tint(sheet((u, v) => bag(u, v, 1), q(7, 2), q(6, 2), CANVAS)), tint(sheet((u, v) => bag(u, v, -1), q(5, 2), q(4, 1), CANVAS)));
    if (!far) {
      P.cloth.push(sheet((u, v) => bag(1 - u, lerp(1, .93, v), 1, -.004), 6, 1, 0x9d9276), sheet((u, v) => bag(u, .97, v * 2 - 1, -.004), 6, 1, 0x4c4637)); // dark mouth
      D.push(sheet((u, v) => bag(lerp(.13, .87, u), lerp(.13, .87, v), 1, .0022), 7, 6, 0xffffff, [0, 250, 250, 262]));
      for (const e of [-1, 1]) P.cloth.push(sheet((u, v) => { const p = bag(.5 + e * .27 + (u - .5) * .09, .86, 1, .002), t = body.at(.36, -.72 - e * .16, .012); return p.lerp(t, v).add(V(.0, .012 * Math.sin(v * 3.14), 0)); }, 1, 4, 0xc3b796));
    }
    const B0 = c.clone().addScaledVector(T, -.06).addScaledVector(N, -.012), B1 = B0.clone().addScaledVector(T, -.13).addScaledVector(N, .02).add(V(0, .42, 0)), bg = t => B0.clone().lerp(B1, t).toArray();
    const loaf = sweep([[...bg(.2), .026], [...bg(.45), .032], [...bg(.8), .031], [...bg(.95), .023], [...bg(1), .008]], 0xb9793a, q(6, 5), q(11, 3)); if (!far) { const up = B1.clone().sub(B0).normalize(); shade(loaf, (x, y, z, c2) => { const t = up.dot(V(x, y, z).sub(B0)); if (Math.sin(t * 95) > .55) c2.set(0xe2bd80); }); } P.cloth.push(loaf);
    if (!far) { const L0 = c.clone().addScaledVector(T, .06).addScaledVector(N, -.012), l = (t, o = 0, r = 0) => L0.clone().add(V(.02 + o, .32 * t, .05 * t + r)).toArray(); P.cloth.push(sweep([[...l(.4), .016], [...l(.75), .017], [...l(.95), .021, .017]], 0xdfe3c4, 6, 3)); for (const [o, r, h] of [[.045, .03, 1.42], [-.02, .06, 1.5], [.02, -.025, 1.35], [.06, .075, 1.2]]) P.cloth.push(sweep([[...l(.88), .012, .012], [...l(1.08, o * .3, r * .3), .02, .006], [...l(h, o, r), .013, .003], [...l(h + .06, o * 1.7, r * 1.9), .003, .002]], o > .03 ? 0x4c7a3c : 0x376331, 4, 3)); }
  }
  // ---- tulips in brown paper, across the tray
  { const A = V(-.11, 1.0, -.53), B = V(.12, 1.13, -.66), dir = B.clone().sub(A).normalize(), a1 = dir.clone().cross(V(0, 1, 0)).normalize(), a2 = a1.clone().cross(dir), pt = (t, r, w) => A.clone().lerp(B, t).addScaledVector(a1, Math.cos(w) * r).addScaledVector(a2, Math.sin(w) * r);
    const cone = back => sheet((a, b) => { const w = (back ? a : -a) * Math.PI * 2; return pt(b * (1 + .1 * Math.sin(w * 3)), lerp(.028, back ? .072 : .076, b), w); }, q(10, 5), 1, back ? 0x8a6a45 : 0xb48d5e); P.cloth.push(cone(false), cone(true));
    const F = [[0, 0, 1.24, 0xe8b31e], [.045, .6, 1.2, 0xd8432f], [.045, 1.9, 1.26, 0xe8b31e], [.046, 3.1, 1.15, 0xe06a86], [.044, 4.3, 1.22, 0xd8432f], [.044, 5.4, 1.16, 0xe8b31e]];
    for (const [r, w, h, hex] of far ? F.slice(1, 5) : F) { const p = pt(h, r, w), g = far ? orb([.026, .03, .026], hex, 4, 2) : lathe([[0, -.004], [.016, 0], [.0225, .016], [.016, .038], [0, .041]], hex, 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().addScaledVector(a1, Math.cos(w) * r * 7).addScaledVector(a2, Math.sin(w) * r * 7).normalize())); g.translate(...p.toArray()); P.cloth.push(g); if (!far) P.cloth.push(rod3(pt(.7, r * .6, w).toArray(), p.toArray(), .0035, 0x5b8a3f)); }
    if (!far) for (let i = 0; i < 4; i++) { const w = i * 1.571 + .3; P.cloth.push(sweep([[...pt(.8, .04, w).toArray(), .012, .003], [...pt(1.1, .058, w).toArray(), .014, .003], [...pt(1.32, .085, w).toArray(), .002, .002]], 0x4d7f3c, 4, 2)); } }

  // ---- head: rows from chin to crown [y, half width, front, back]; the back of it is hair
  const H = []; const headJ = [0, 1.555, .165];
  { const R = [[0, .02, -.08, -.045], [.008, .036, -.093, -.02], [.03, .049, -.097, .02], [.055, .058, -.093, .052], [.08, .065, -.09, .076], [.105, .07, -.0885, .09], [.125, .0735, -.084, .096], [.145, .0755, -.091, .098], [.175, .072, -.085, .092], [.2, .05, -.05, .06]].filter((_, i) => !far || i % 3 === 0), n = q(16, 7);
    const hairAt = (w, y) => Math.sin(w) < -.12 + (y > .13 ? .4 : 0) && y > .035, rows = R.map(([y, hw, zf, zb]) => Array.from({ length: n }, (_, j) => { const w = (j + .5) / n * Math.PI * 2, C = Math.cos(w), S = Math.sin(w), h = !far && hairAt(w, y) ? .009 : 0; return [Math.sign(C) * Math.abs(C) ** .9 * (hw + h), y, Math.abs(S) ** .9 * (S > 0 ? zf : zb + h)]; }));
    rows.unshift(rows[0].map(() => [0, -.002, -.06])); rows.push(rows.at(-1).map(() => [0, .21, .004])); const g = skin(rows, SKIN, { closeU: true }), p = g.attributes.position, c = g.attributes.color, hair = new THREE.Color(HAIR), lip = new THREE.Color(0x8d4a3e);
    for (let i = 0; i < p.count; i += 3) { let y = 0, x = 0, z = 0; for (let j = 0; j < 3; j++) { x += p.getX(i + j) / 3; y += p.getY(i + j) / 3; z += p.getZ(i + j) / 3; } const w = Math.atan2(-z, x); if (hairAt(w, y)) for (let j = 0; j < 3; j++) hair.toArray(c.array, (i + j) * 3); } H.push(g);
    if (!far) {
      // nose, lips, brows, eyes behind round glasses, ears, bun
      H.push(skin([[.012, .082, -.086, -.101], [.0145, .0905, -.086, -.1145], [.0095, .109, -.086, -.104], [.0075, .131, -.082, -.092]].map(([w, y, z0, z1]) => [[w, y, z0], [w * .45, y - .001, z1], [-w * .45, y - .001, z1], [-w, y, z0]]), SKIN));
      H.push(sweep([[-.026, .065, -.084, .002, .002], [-.009, .06, -.0945, .0055, .004], [.009, .06, -.0945, .0055, .004], [.026, .065, -.084, .002, .002]], 0x8f4c40, 5, 5, { ref: [0, 1, 0] }));
      for (const s of [-1, 1]) {
        H.push(orb([.0135, .0085, .008], 0xdcd6ca, 6, 4, [s * .031, .1195, -.0785]), orb([.0072, .0078, .004], 0x23150e, 6, 3, [s * .0303, .1195, -.0845]), orb([.0155, .0075, .0105], 0x9a6546, 6, 4, [s * .031, .1275, -.078]), sweep([[s * .013, .138, -.0915, .0032, .003], [s * .032, .1435, -.0895, .004, .003], [s * .05, .138, -.0785, .002, .002]], HAIR, 4, 3, { ref: [0, 1, 0] }));
        H.push(put(paint(new THREE.TorusGeometry(.0235, .0019, 3, 14), 0x1b1712), { at: [s * .031, .1195, -.0985], rot: [0, s * .16, 0] }), rod3([s * .0535, .124, -.093], [s * .08, .126, .004], .0021, 0x1b1712));
        H.push(orb([.009, .027, .016], SKIN, 5, 4, [s * .077, .112, .008], [.15, s * -.35, 0]));
      }
      H.push(rod3([-.009, .123, -.101], [.009, .123, -.101], .002, 0x1b1712));
      H.push(orb([.038, .036, .032], HAIR, 8, 5, [0, .062, .122]), lathe([[.02, 0], [.024, .005], [.02, .01]], 0x9c2f35, 8, 0, .069, .088, X));
      // chin strap
      for (const s of [-1, 1]) H.push(sweep([[s * .079, .16, -.03, .006, .0015], [s * .077, .09, -.018, .006, .0015], [s * .052, .02, -.045, .006, .0015], [s * .012, -.004, -.07, .006, .0015]], 0x1c1d1f, 3, 5, { ref: [0, 0, 1], cap: false }), sweep([[s * .083, .15, .05, .0055, .0015], [s * .0775, .09, -.015, .0055, .0015]], 0x1c1d1f, 3, 1, { ref: [0, 0, 1], cap: false }));
    }
    // helmet: rows across from right to left, columns front to back; vents are sunk and dark
    const deg = far ? [0, 30, 65, 97] : [0, 6, 17, 23, 29, 41, 46.5, 52, 68, 83, 98], A = [...deg.slice(1).reverse().map(a => -a), ...deg], vent = a => { const d = Math.abs(a); return d < 5.9 || (d > 17.1 && d < 28.9) || (d > 41.1 && d < 51.9); }, cols = far ? [0, .33, .67, 1] : [0, .06, .16, .32, .48, .58, .72, .86, 1], open = v => (v > .17 && v < .47) || (v > .59 && v < .85);
    const he = (a, v, o) => { const t = a * Math.PI / 180, f = lerp(-X, X, v), sc = Math.cos(f) ** .8, r = o - (vent(a) && open(v) ? .016 : 0), nz = Math.sin(f); return [Math.sin(t) * (.094 + r) * Math.max(sc, .18), .15 + (Math.cos(t) * .112 + r) * Math.max(Math.cos(f), .0) - .016 * nz * (nz > 0 ? 1.4 : -.2), .006 + nz * (.126 + r) - Math.cos(t) * .0]; };
    const hr = A.map(a => cols.map(v => he(a, v, 0))), hg = skin(hr, HELM); 
    if (!far) { let t = 0; const cc = hg.attributes.color, dk = new THREE.Color(0x15171a), rim = new THREE.Color(0x2b3036); for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < cols.length - 1; j++) { const am = (A[i] + A[i + 1]) / 2, vm = (cols[j] + cols[j + 1]) / 2 + 1e-6, dark = vent(am) && open(vm), low = Math.abs(am) > 82; for (let m = 0; m < 6; m++, t++) if (dark || low) (dark ? dk : rim).toArray(cc.array, t * 3); } }
    H.push(hg, skin([-98, -50, 0, 50, 98].reverse().map(a => [0, .1, .3, .7, .9, 1].map(v => he(a, v, -.012))), 0x1a1c1f));
  }

  // ---- legs: modelled hanging straight down from the hip and the knee; sideways offsets are built in, so all turns are about x
  const PED = V(0, -.1, -.105).applyAxisAngle(V(1, 0, 0), FOOT).add(V(0, -SHIN, 0)), LOW = Math.hypot(PED.y, PED.z), PHI = Math.atan2(-PED.z, -PED.y);
  const leg = s => {
    const ko = .03, fo = .072, cr2 = (p, u, w) => { if (far) return; const f = .004 * Math.sin(u * 30 + Math.cos(w) * 2) * Math.exp(-(((u - .85) / .2) ** 2)) + .003 * Math.sin(u * 22 + w); p.x += Math.cos(w) * f; p.z += Math.sin(w) * f; };
    const T = [loft([[0, .03, .01, .07, .075], [s * .004, -.06, .004, .084, .088], [s * .014, -.21, 0, .074, .077], [s * .025, -.36, 0, .06, .063], [s * ko, -THIGH, -.002, .054, .06], [s * ko, -THIGH - .042, .0, .036, .042]], { warp: cr2 }).mesh(DENIM, q(10, 5), q(9, 3))];
    const x = t => s * lerp(0, fo - ko, t), tuck = s > 0; // the trouser leg on the chain side is held by a clip
    const S = [loft([[0, .045, .002, .034, .038], [0, .0, -.004, .054, .058], [x(.25), -.1, .012, .054, .06], [x(.55), -.21, .014, .05, .055], [x(.8), -.32, .006, tuck ? .037 : .048, tuck ? .041 : .054], [x(.9), -.365, .002, tuck ? .042 : .05, tuck ? .047 : .057]], { warp: far ? null : (p, u, w) => { const f = .0035 * Math.sin(u * 26 + Math.sin(w) * 2) * (u > .5 ? 1 : .5); p.x += Math.cos(w) * f; p.z += Math.sin(w) * f; } }).mesh(DENIM, q(9, 5), q(9, 3))];
    const f0 = [], X0 = s * (fo - ko);
    if (!far) { if (tuck) S.push(rod([x(.79), -.312, .006], [x(.82), -.338, .005], .0455, 0xd7e23a, .0455, 10)); else S.push(rod([x(.9), -.358, .002], [x(.91), -.373, .002], .056, 0x3d495d, .056, 10)); S.push(rod([x(.9), -.35, .002], [X0, -SHIN - .02, .0], .033, 0xb3262c, .031, 8)); }
    // trainer, sole at -.088 below the ankle, and its pedal
    f0.push(sweep([[0, -.045, .062, .022, .03], [0, -.04, .045, .034, .042], [0, -.03, .01, .037, .05], [0, -.046, -.05, .039, .034], [0, -.058, -.115, .044, .024], [0, -.064, -.16, .038, .018], [0, -.068, -.186, .02, .011]], SHOE, q(8, 4), q(9, 3), { e: 2.3 }));
    if (!far) {
      const so = (y0, hex, g) => { const L = [[-.03, .07], [.03, .07], [.038, .04], [.034, -.02], [.047, -.1], [.044, -.155], [.024, -.195], [-.02, -.198], [-.043, -.16], [-.045, -.1], [-.033, -.02], [-.038, .04]].map(([a, b]) => [a * g, b * g]); return k.prism(L.reverse(), y0, y0 + .02, hex); };
      f0.push(so(-.09, 0xf0eee8, 1), rod([0, .012, .006], [0, -.004, .004], .034, 0x2b2d31, .035, 8)); for (let i = 0; i < 2; i++) f0.push(box(.036, .005, .007, 0x3a3d42, 0, -.007 - i * .0115 + .004, -.034 - i * .018, -.55)); for (const e of [s]) f0.push(put(box(.002, .034, .012, 0x2e6fb0), { at: [e * .0405, -.055, -.03], rot: [.5, 0, 0] }));
      for (const e of [-1, 1]) f0.push(cham(.092, .024, .022, .006, BLK, 0, -.1, -.105 + e * .034), box(.05, .012, .004, 0xe58a12, 0, -.1, -.105 + e * .0465), box(.012, .022, .07, BLK, e * .042, -.1, -.105));
    } else f0.push(box(.09, .022, .08, BLK, 0, -.1, -.105));
    S.push(...put(f0, { at: [X0, -SHIN, 0], rot: [FOOT, 0, 0] })); return [T, S];
  };
  const [tL, sL] = leg(-1), [tR, sR] = leg(1), hx = .093, ko = .03;

  const D2 = D.length ? [k.decal(k.merge(D), 512, 512, art(k), { key: 'hire-cyclist', clear: 1, rough: .75 })] : [];
  if (far) { delete P.metal; delete P.cloth; }
  return {
    parts: P, extra: D2,
    joints: {
      front: { at: [0, ...FA], parts: wheel() }, rear: { at: [0, ...RA], parts: wheel() }, crank: { at: [0, ...BB], parts: { [far ? 'matte' : 'metal']: C } },
      head: { at: headJ, parts: { matte: H } },
      thighL: { at: [-hx, ...HIP], parts: { cloth: tL } }, shinL: { at: [-ko, -THIGH, 0], parent: 'thighL', parts: { cloth: sL } },
      thighR: { at: [hx, ...HIP], parts: { cloth: tR } }, shinR: { at: [ko, -THIGH, 0], parent: 'thighR', parts: { cloth: sR } },
    },
    animate(J, t, s) {
      const roll = s.roll ?? t * (s.speed || 0) / .31, c = s.crank ?? roll * .31 / 1.05; J.front.rotation.x = J.rear.rotation.x = -roll; J.crank.rotation.x = -c;
      for (const [T, S, a] of [[J.thighR, J.shinR, c], [J.thighL, J.shinL, c + Math.PI]]) { // pedal, then knee, then shin
        const dy = BB[0] - ARM * Math.sin(a) - HIP[0], dz = BB[1] - ARM * Math.cos(a) - HIP[1], d = Math.hypot(dy, dz), th = Math.atan2(-dz, -dy) + Math.acos(clamp((THIGH * THIGH + d * d - LOW * LOW) / (2 * THIGH * d), -1, 1)), ky = -Math.cos(th) * THIGH, kz = -Math.sin(th) * THIGH;
        T.rotation.x = th; S.rotation.x = Math.atan2(-(dz - kz), -(dy - ky)) - PHI - th;
      }
      const g = Math.sin(t * .43) * Math.sin(t * .27 + 1); J.head.rotation.set(-.03 + .02 * Math.sin(2 * c), -.75 * Math.sign(g) * clamp((Math.abs(g) - .45) * 3, 0, 1) ** 2, .025 * Math.sin(c)); // now and then a look over the shoulder
    },
  };
}

// one sheet: mudguard lettering, tray panel, number plate, the bag's joke
const art = k => c => {
  const T = (t, x, y, f, col) => { c.font = `${f}px ${k.FONT}`; c.font = `700 ${f}px ${k.FONT}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); }; c.clearRect(0, 0, 512, 512);
  T('CYCLE HIRE', 256, 58, 68, '#f2f2ee'); c.fillStyle = '#d2202a'; c.fillRect(90, 104, 332, 9);
  T('CYCLE HIRE', 125, 222, 36, '#f4f2ec'); c.save(); c.translate(125, 176); c.strokeStyle = '#f4f2ec'; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; for (const x of [-25, 25]) { c.beginPath(); c.arc(x, 6, 15, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(-25, 6); c.lineTo(-16, -22); c.quadraticCurveTo(-8, 6, 3, 6); c.lineTo(11, -20); c.moveTo(3, 6); c.lineTo(25, 6); c.lineTo(8, -14); c.moveTo(3, -22); c.lineTo(17, -22); c.moveTo(-16, -22); c.lineTo(-18, -29); c.lineTo(-8, -30); c.stroke(); c.restore();
  c.fillStyle = '#e9c21c'; c.beginPath(); c.roundRect(386, 134, 124, 62, 8); c.fill(); T('24601', 448, 167, 42, '#16181a');
  T('MIND', 125, 284, 56, '#22314f'); T('THE EGGS', 125, 478, 48, '#22314f'); c.fillStyle = '#fdfcf6'; c.strokeStyle = '#22314f'; c.lineWidth = 5; c.beginPath(); c.moveTo(58, 384); c.bezierCurveTo(50, 338, 96, 340, 118, 328); c.bezierCurveTo(150, 312, 192, 334, 190, 366); c.bezierCurveTo(212, 400, 172, 440, 140, 428); c.bezierCurveTo(112, 452, 62, 430, 58, 384); c.fill(); c.stroke(); c.fillStyle = '#eaa21a'; c.beginPath(); c.arc(126, 380, 28, 0, 7); c.fill(); c.fillStyle = '#f8d676'; c.beginPath(); c.ellipse(116, 370, 8, 5, -.7, 0, 7); c.fill();
};
