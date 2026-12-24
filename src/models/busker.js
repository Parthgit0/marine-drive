// A busker on an old market crate: flat cap, ginger beard, fingerless gloves, steel-string guitar. Front faces -z.
// He is right handed: his right is +x, so the guitar's neck points to -x. The guitar has its own frame, G(x, y, z):
// x from tail to headstock, y up across the strings, z out of the soundboard. Both hands are placed in that frame.
export const meta = {
  id: 'busker', name: 'Busker',
  about: 'Buskers have worked Covent Garden for centuries: in 1662 Samuel Pepys watched an Italian puppet play there and wrote it in his diary.',
  kind: 'person', demo: {},
};
const SKIN = 0xc98f6f, GINGER = 0x8e4a22, GLOVE = 0x4b4f55, COAT = 0x39493a, COAT2 = 0x2d3a2f, KNIT = 0xcabd9c, DENIM = 0x2f3b52, BOOT = 0x7a4a28, TWEED = 0x75624a;
const SCARF = 0xa8322c, WOOD = 0xb08a5a, PLUSH = 0x86202f, BLK = 0x1a1b1d, STEEL = 0xb6babd, BRASS = 0xc49a45;
const OFF = [.13, 0, .47]; // everything is laid out round the crate, then moved so that the whole pitch is centred
const BEAT = 1.8;          // beats per second

export function build(k, detail) {
  const { THREE, skin, rod, box, paint, clamp, lerp, put, shade, lathe, hash } = k, far = detail > 0, X = Math.PI / 2, TAU = Math.PI * 2, V = (...a) => new THREE.Vector3(...a);
  const q = (a, b) => far ? b : a, cr = (a, b, c, d, f) => b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
  // tube of changing section through [x, y, z, rx, ry]; at(u, w, off) gives any point of its surface
  const loft = (c, { e = 2, ref = [1, 0, 0], warp } = {}) => {
    const cu = new THREE.CatmullRomCurve3(c.map(p => V(p[0], p[1], p[2])), false, 'centripetal'), F = V(...ref), m = c.length - 1, g = i => c[clamp(i, 0, m)];
    const at = (u, w, off = 0) => { const p = cu.getPoint(u), t = cu.getTangent(u), sx = F.clone().addScaledVector(t, -F.dot(t)).normalize(), sy = t.clone().cross(sx), a = Math.min(m - 1, Math.floor(u * m)), f = u * m - a, R = n => cr(g(a - 1)[n] ?? g(a - 1)[3], g(a)[n] ?? g(a)[3], g(a + 1)[n] ?? g(a + 1)[3], g(a + 2)[n] ?? g(a + 2)[3], f) + off, C = Math.cos(w), S = Math.sin(w); p.addScaledVector(sx, Math.sign(C) * Math.abs(C) ** (2 / e) * R(3)).addScaledVector(sy, Math.sign(S) * Math.abs(S) ** (2 / e) * R(4)); if (warp && !far) warp(p, u, w, off); return p; };
    const mesh = (hex, seg = 8, n = 6, cap = true) => { const rows = []; for (let i = 0; i <= n; i++) { const r = Array.from({ length: seg }, (_, j) => at(i / n, (j + .5) / seg * TAU).toArray()); rows.push(r); if (cap && (i === 0 || i === n)) { const m0 = r.reduce((s, p) => s.map((v, x) => v + p[x] / seg), [0, 0, 0]), z = r.map(() => m0); i ? rows.push(z) : rows.unshift(z); } } return skin(rows, hex, { closeU: true }); };
    return { at, mesh };
  };
  const sweep = (c, hex, seg, n, o = {}) => loft(c, o).mesh(hex, seg, n, o.cap ?? true);
  const orb = (r, hex, seg, rings, at = [0, 0, 0], rot = [0, 0, 0]) => put(paint(new THREE.SphereGeometry(1, seg, rings), hex), { at, rot, scale: r });
  // sheet f(u, v): u along the reading direction, v up. reg = [x, y, w, h] on the 1024 x 512 sheet of lettering
  const sheet = (f, nu, nv, hex = 0xffffff, reg) => {
    const rows = []; for (let i = 0; i <= nv; i++) rows.push(Array.from({ length: nu + 1 }, (_, j) => { const p = f(j / nu, i / nv); return p.toArray ? p.toArray() : p; })); const g = skin(rows, hex); if (!reg) return g;
    const uv = []; for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) for (const [a, b] of [[j, i], [j + 1, i], [j, i + 1], [j + 1, i], [j + 1, i + 1], [j, i + 1]]) uv.push((reg[0] + a / nu * reg[2]) / 1024, 1 - (reg[1] + (1 - b / nv) * reg[3]) / 512);
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g;
  };
  const wire = (a, b, r, hex) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 3, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); return paint(g, hex, ...A.add(B).multiplyScalar(.5).toArray()); };
  // closed outline from a half profile [[x, half width], ...] tail to head; counter-clockwise in the xy plane
  const outline = (H, n) => { const L = [...H.map(([x, y]) => V(x, -y, 0)), ...H.slice(1, -1).reverse().map(([x, y]) => V(x, y, 0))], c = new THREE.CatmullRomCurve3(L, true, 'centripetal'); return Array.from({ length: n }, (_, i) => { const p = c.getPointAt(i / n); return [p.x, p.y]; }); };
  const inset = (R, t) => R.map((p, i) => { const a = R[(i + R.length - 1) % R.length], b = R[(i + 1) % R.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * t, p[1] + dx / l * t]; });
  const lift = (R, z) => R.map(([x, y]) => [x, y, z]), ringed = (rows, hex) => skin(rows, hex, { closeU: true });
  const cham = (w, h, d, c, hex, ...p) => { const a = w / 2, b = h / 2, L = [[a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c], [-a + c, -b], [a - c, -b]], g = new THREE.ExtrudeGeometry(new THREE.Shape(L.map(v => new THREE.Vector2(...v))), { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return paint(g, hex, ...p); };
  const tone = (hex, f) => new THREE.Color(hex).multiplyScalar(f).getHex();
  const P = { cloth: [], matte: [], paint: [], metal: [], glow: [] }, D = [], fore = { matte: [] }, foot = { matte: [] }, head = [], jaw = [];

  // ================================================================ the guitar
  const nx = V(-Math.cos(.36) * Math.cos(.17), Math.sin(.36), -Math.sin(.17) * Math.cos(.36)).normalize(), nz = V(0, .13, -1); nz.addScaledVector(nx, -nz.dot(nx)).normalize(); const ny = nz.clone().cross(nx), O = V(.155, .785, -.15).addScaledVector(nx, -.33);
  const GM = new THREE.Matrix4().makeBasis(nx, ny, nz).setPosition(O), G = (x, y, z) => V(x, y, z).applyMatrix4(GM), Ga = (...a) => G(...a).toArray(), onG = g => [g].flat(3).map(m => { m.applyMatrix4(GM); return m; });
  {
    const R = outline([[0, 0], [.004, .075], [.03, .145], [.085, .188], [.145, .198], [.21, .184], [.275, .15], [.325, .138], [.375, .143], [.43, .15], [.475, .135], [.5, .085], [.506, 0]], q(30, 12)), hole = [.352, 0], f = .056, b = -.05, W = [], Mt = [];
    const toHole = (r, t) => R.map(p => { const a = Math.atan2(p[1] - hole[1], p[0] - hole[0]), h = [hole[0] + Math.cos(a) * r, hole[1] + Math.sin(a) * r]; return [lerp(p[0], h[0], t), lerp(p[1], h[1], t)]; }), I = inset(R, .005);
    const burst = shade(ringed([lift(far ? R : I, f), ...q([.14, .45], [.5]).map(t => lift(toHole(.05, t), f)), lift(toHole(.05, 1), f)], 0xd99a4a), (x, y, z, c) => { const h = Math.hypot(x - hole[0] + .06, y * 1.25), e = clamp((h - .1) / .16, 0, 1); c.lerp(new THREE.Color(0x4a1a0a), e * e * .92); });
    W.push(burst); Mt.push(ringed([R.map(() => [.25, 0, b]), lift(R, b)], 0x5a2e1a), ringed([lift(R, b), lift(R, f)], 0x5e3019));
    Mt.push(paint(new THREE.CircleGeometry(q(.0505, .057), q(16, 9)), 0x120a06, hole[0], 0, q(f - .001, f + .001)));
    if (!far) {
      Mt.push(ringed([lift(inset(R, -.0012), f - .005), lift(inset(R, -.0012), f + .0008), lift(I, f + .0006)], 0xd9c9a2)); // cream binding
      W.push(paint(new THREE.RingGeometry(.0525, .062, 18), 0xe9dcbc, hole[0], 0, f + .001), paint(new THREE.RingGeometry(.055, .0592, 18), 0x24140c, hole[0], 0, f + .0018));
      W.push(paint(new THREE.ShapeGeometry(new THREE.Shape([[.40, -.036], [.372, -.058], [.33, -.06], [.297, -.036], [.285, -.03], [.262, -.07], [.262, -.112], [.3, -.12], [.35, -.1], [.405, -.092]].reverse().map(p => new THREE.Vector2(...p)))), 0x2a120c, 0, 0, f + .001)); // scratchplate
      Mt.push(cham(.032, .15, .009, .008, 0x24140d, .205, 0, f + .004)); Mt.push(box(.003, .076, .005, 0xeee6d2, .212, 0, f + .01)); for (let i = 0; i < 6; i++) Mt.push(box(.005, .005, .004, 0xefe8d8, .196, (i - 2.5) * .0115, f + .01));
      for (let i = 0; i < 6; i++) { const y = (i - 2.5); P.metal.push(...onG(wire([.212, y * .0105, f + .0125], [.862, y * .0072, f + .0165], .0008 + .00012 * i, i > 2 ? 0x9a7644 : 0xa9abab))); }
    }
    // neck, fingerboard, headstock
    W.push(sweep([[.49, 0, .028, .03, .03], [.53, 0, .045, .027, .016], [.7, 0, .046, .0245, .0135], [.86, 0, .046, .0215, .012]], 0x6b3a1e, q(6, 4), q(4, 1), { ref: [0, 1, 0] }), box(.448, .052, .008, 0x1f120c, .637, 0, f + .009));
    const hs = [[.858, -.0225], [.885, -.031], [1.03, -.037], [1.046, -.02], [1.04, 0], [1.046, .02], [1.03, .037], [.885, .031], [.858, .0225]]; W.push(put(k.plate(hs.map(([x, y]) => [x - .858, y]), .015, 0x2b150c), { at: [.858, 0, .05], rot: [0, .2, 0] }));
    if (!far) {
      Mt.push(box(.005, .045, .012, 0xece4d0, .861, 0, f + .01));
      for (let i = 1; i <= 12; i++) { const x = .86 - .645 * (1 - 2 ** (-i / 12)); P.metal.push(...onG(paint(new THREE.PlaneGeometry(.0026, .05), 0x8f9190, x, 0, f + .0138))); if ([3, 5, 7, 9].includes(i)) W.push(paint(new THREE.CircleGeometry(.0042, 6), 0xefe9da, x + .018, 0, f + .0136)); }
      for (let i = 0; i < 6; i++) { const s = i < 3 ? 1 : -1, x = .9 + (i % 3) * .047, z = .05 - (x - .858) * .2; P.metal.push(...onG([cylX([x, s * .03, z], [x, s * .054, z], .0028, STEEL), box(.017, .014, .008, STEEL, x, s * .06, z)])); }
      P.metal.push(...onG(k.cyl(.007, .007, .014, STEEL, 6, -.006, 0, 0, 0, 0, X)));
    }
    P.paint.push(...onG(W)); P.matte.push(...onG(Mt));
  }
  function cylX(a, b, r, hex) { return wire(a, b, r, hex); }

  // ================================================================ the man
  const crease = (amp, fq, c0, wd) => (p, u, w) => { const f = amp * Math.sin(u * fq + Math.cos(w) * 2.2 + Math.sin(w)) * Math.exp(-(((u - c0) / wd) ** 2)) + amp * .4 * Math.sin(u * 23 + w * 2); p.x += Math.cos(w) * f; p.z -= Math.sin(w) * f; };
  const half = (g, f, hex) => { const p = g.attributes.position, c = g.attributes.color, h = new THREE.Color(hex); for (let i = 0; i < p.count; i += 3) if (f((p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3)) for (let j = 0; j < 3; j++) h.toArray(c.array, (i + j) * 3); return g; };
  const spine = [[0, .47, .07, .17, .135], [0, .57, .085, .172, .14], [0, .74, .085, .162, .125], [0, .9, .06, .178, .125], [0, 1.0, .035, .178, .115], [0, 1.065, .018, .135, .092], [0, 1.115, .008, .07, .066]];
  const torso = loft(spine, { e: 2.3 }), coat = loft(spine, { e: 2.3, warp: crease(.006, 30, .22, .2) });
  P.cloth.push(half(sheet((a, b) => torso.at(b, X + lerp(-1, 1, a)), q(5, 4), q(7, 4), KNIT), y => y < .6, DENIM));
  if (!far) { // the coat hangs open at the front; its edge is turned back
    const g = u => lerp(.62, .42, clamp(u * 1.3, 0, 1)), w0 = u => X + g(u), w1 = u => X + TAU - g(u), n = 12;
    P.cloth.push(shade(sheet((a, b) => { const u = lerp(.02, .96, b), e = Math.min(a, 1 - a) * n; return coat.at(u, lerp(w0(u), w1(u), a), e < .5 ? .004 : .017 + .012 * (1 - b) ** 2); }, n, 8, COAT), (x, y, z, c) => c.multiplyScalar(.8 + .2 * clamp((y - .47) / .25, 0, 1))));
    for (const s of [-1, 1]) P.cloth.push(sheet((a, b) => { const u = lerp(.52, .93, b), t = s > 0 ? 1 - a : a, w = X + s * -1 * (g(u) - .06 + t * lerp(.12, .55, b)); return coat.at(u, w, .023 + .006 * t); }, 2, 4, COAT2)); // lapels
    P.cloth.push(sweep(Array.from({ length: 7 }, (_, i) => { const a = -2.1 + i / 6 * 4.2; return [Math.sin(a) * .106, 1.087 + .026 * Math.cos(a), .016 + Math.cos(a) * .1, .034, .013]; }), COAT2, 5, 8, { ref: [0, 1, 0] })); // collar
    P.cloth.push(sheet((a, b) => coat.at(lerp(.03, .34, b), X + Math.PI + (a - .5) * .035, .0315), 1, 3, 0x1d271f)); // vent
  } else P.cloth.push(sheet((a, b) => coat.at(lerp(.02, .96, b), lerp(X + .5, X + TAU - .5, a), .022), 8, 4, COAT));

  // ---- arms: shoulder and wrist are given, the elbow is worked out
  const elbow = (S, W, l1, l2, n) => { const d = W.clone().sub(S), L = Math.min(d.length(), l1 + l2 - .002), u = d.normalize(), a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); n = n.clone().addScaledVector(u, -n.dot(u)).normalize(); return S.clone().addScaledVector(u, a).addScaledVector(n, h); };
  const mix = (A, B, t, ...r) => [...A.clone().lerp(B, t).toArray(), ...r], SR = V(.172, 1.015, .035), SL = V(-.172, 1.015, .035);
  const WR = G(.236, .112, .135), WL = G(.705, -.1, .005), ER = elbow(SR, WR, .285, .255, V(1, .12, .5)), EL = elbow(SL, WL, .285, .255, V(-.55, -.8, .15));
  const cuffs = crease(.005, 60, .75, .2), sleeve = crease(.005, 34, .75, .3);
  const upper = (S, E, s) => sweep([[s * .1, 1.045, .03, .045, .05], [...mix(S, E, .06), .062, .066], [...mix(S, E, .5), .056, .06], [...mix(S, E, .92), .05, .053], [...mix(S, E, 1.05), .038, .04]], COAT, q(8, 5), q(6, 3), { ref: [0, 0, 1], warp: sleeve });
  const lower = (E, W) => [sweep([[...mix(E, W, -.08), .034, .036], [...mix(E, W, .06), .05, .052], [...mix(E, W, .5), .046, .048], [...mix(E, W, .88), .04, .041], [...mix(E, W, .93), .043, .044]], COAT, q(8, 5), q(5, 2), { ref: [0, 0, 1], warp: cuffs }), ...q([sweep([[...mix(E, W, .86), .036, .036], [...mix(E, W, 1.05), .029, .031]], GLOVE, 7, 1, { ref: [0, 0, 1] })], [])];
  P.cloth.push(upper(SR, ER, 1), upper(SL, EL, -1), ...lower(EL, WL)); fore.matte.push(...lower(ER, WR));
  // a finger: glove to the first joint, then bare
  const finger = (L, r, bare = .5) => { const pts = L.map((p, i) => [...Ga(...p), r * (i === L.length - 1 ? .72 : 1)]), n = L.length - 1, l = loft(pts, { ref: [.3, 1, .2] }), g = l.mesh(SKIN, 4, n), c = g.attributes.color, gl = new THREE.Color(GLOVE), tri = c.count / 3; for (let i = 0; i < tri; i++) if (i / tri < bare * .75) for (let j = 0; j < 3; j++) gl.toArray(c.array, (i * 3 + j) * 3); return g; };
  if (far) { fore.matte.push(orb([.04, .045, .04], SKIN, 5, 3, Ga(.29, .03, .12))); P.matte.push(orb([.05, .045, .04], SKIN, 5, 3, Ga(.76, -.02, .05))); }
  else {
    // strumming hand, palm to the soundboard, plectrum between finger and thumb. d along the fingers, s towards the thumb
    const d = [.6, -.8], s = [.8, .6], H = (a, b, z) => [.29 + d[0] * a + s[0] * b, .045 + d[1] * a + s[1] * b, z], bn = nz.toArray();
    fore.matte.push(sweep([[...WR.toArray(), .029, .022], [...Ga(...H(-.05, .002, .136)), .036, .018], [...Ga(...H(-.015, 0, .137)), .042, .017], [...Ga(...H(.006, 0, .132)), .038, .012]], GLOVE, 8, 4, { ref: ny.clone().multiplyScalar(.6).addScaledVector(nx, .8).toArray() }));
    for (let i = 0; i < 4; i++) { const b = .029 - i * .0195, c = i * .004; fore.matte.push(finger([H(-.005, b, .134), H(.028 - c, b, .135), H(.044 - c, b * .95, .114), H(.026 - c, b * .85 + (i ? 0 : .004), .098)], [.0098, .0102, .0098, .0085][i], .42)); }
    fore.matte.push(finger([H(-.055, .026, .128), H(-.018, .047, .118), H(.014, .043, .104), H(.032, .034, .099)], .0115, .42));
    { const a = Ga(...H(.02, .038, .1)), b = Ga(...H(.042, .024, .1)), c = Ga(...H(.043, .036, .076)); fore.matte.push(skin([[a, b], [c, c]], 0xf0e6d0), skin([[b, a], [c, c]], 0xf0e6d0)); }
    // fretting hand: thumb behind the neck, three fingers down on a C chord, the little one in the air
    P.matte.push(sweep([[...WL.toArray(), .028, .022], [...Ga(.722, -.074, .022), .034, .02], [...Ga(.738, -.05, .034), .043, .018], [...Ga(.744, -.036, .046), .04, .013]], GLOVE, 8, 4, { ref: nx.toArray() }));
    for (const [i, x0, x1, y] of [[0, .778, .806, .008], [1, .755, .777, .0165], [2, .733, .752, .024], [3, .711, .722, -.012]]) P.matte.push(finger([[x0, -.044, .044], [lerp(x0, x1, .4), -.054, .076 + (i === 3 ? .012 : 0)], [lerp(x0, x1, .8), lerp(-.054, y, .55), .104 + (i === 3 ? .01 : 0)], [x1, y, i === 3 ? .094 : .078]], i === 3 ? .0082 : .0094, .42));
    P.matte.push(finger([[.752, -.05, .026], [.775, -.012, .02], [.785, .018, .03], [.785, .033, .046]], .011, .42));
  }

  // ---- legs in turned-up jeans, boots
  const leg = (H, K, A) => { const s = Math.sign(K[0]), l = loft([[H[0] * .7, H[1], H[2] + .05, .085, .09], [...H, .098, .094], [...mix(V(...H), V(...K), .5), .083, .08], [...mix(V(...H), V(...K), .88), .069, .066], [K[0] + s * .002, K[1] - .025, K[2] - .012, .063, .066], [...mix(V(...K), V(...A), .28), .064, .064], [...mix(V(...K), V(...A), .65), .061, .064], [...mix(V(...K), V(...A), .9), .056, .062]], { e: 2.2, warp: (p, u, w) => { const f = .005 * Math.sin(u * 46 + Math.cos(w) * 2) * Math.exp(-(((u - .58) / .1) ** 2)) + .004 * Math.sin(u * 40 + w) * clamp((u - .7) * 5, 0, 1) + .003 * Math.sin(u * 17 + w * 2); p.x += Math.cos(w) * f; p.y += Math.sin(w) * f * .5; p.z += Math.sin(w) * f * .5; } });
    P.cloth.push(shade(l.mesh(DENIM, q(8, 5), q(12, 5)), (x, y, z, c) => { if (Math.abs(z - K[2]) < .1 && y > .5) c.lerp(new THREE.Color(0x5a6a86), .35); })); // worn knees
    if (!far) P.cloth.push(sheet((a, b) => l.at(lerp(.935, 1, 1 - b), -a * TAU, .006), 10, 1, 0x6b7a94)); };
  const boot = s => { const g = [sweep([[0, .185, .012, .046, .054], [0, .125, .008, .045, .052], [0, .078, -.02, .042, .058], [0, .066, -.075, .043, .044], [0, .055, -.13, .052, .036], [0, .052, -.175, .049, .034], [0, .046, -.21, .029, .025]], BOOT, q(8, 5), q(7, 3), { e: 2.3 })];
    const so = (y0, y1, hex, L) => k.prism(L.slice().reverse(), y0, y1, hex); g.push(so(0, .026, 0x2a1c14, [[-.034, .066], [.034, .066], [.042, .03], [.036, -.03], [.052, -.11], [.052, -.17], [.03, -.215], [0, -.225], [-.03, -.215], [-.052, -.17], [-.052, -.11], [-.036, -.03], [-.042, .03]].map(([x, z]) => [x * .93, z * .95 - .002]).filter((_, i) => !far || i % 2 === 0)));
    if (!far) { for (let i = 0; i < 3; i++) g.push(box(.05 - i * .003, .005, .006, 0xd9b25a, 0, .102 + i * .013 - (i === 0 ? .004 : 0), -.075 + i * .0105, -.75)); g.push(orb([.034, .009, .022], tone(BOOT, .75), 6, 3, [0, .083, -.158], [.25, 0, 0])); } return put(g, { rot: [0, -s * .2, 0] }); };
  const AR = [.215, .09, -.44], AL = [-.225, .09, -.245];
  leg([.09, .555, .05], [.185, .575, -.345], AR); leg([-.09, .55, .05], [-.2, .535, -.335], AL);
  P.matte.push(...put(boot(-1), { at: [AL[0], 0, AL[2]], rot: [0, .15, 0] })); foot.matte.push(...put(boot(1), { at: [0, 0, -.05] })); const heel = [AR[0], .002, AR[2] + .05];

  // ---- neck and scarf
  P.matte.push(rod([0, 1.08, .015], [0, 1.2, .004], .052, tone(SKIN, .92), .05, q(8, 5)));
  const stripes = g => { const c = g.attributes.color, w = new THREE.Color(0xd9ccae); for (let i = 0; i < c.count; i++) if ((Math.floor(i / 24) - 1) % 3 === 2) w.toArray(c.array, i * 3); return g; }; // one ring of the sweep is 24 corners
  P.cloth.push(sweep(Array.from({ length: 9 }, (_, i) => { const a = 2.7 + i / 8 * 6.7; return [Math.sin(a) * .083, 1.118 - .014 * Math.cos(a) * -1, .012 - Math.cos(a + Math.PI) * -.08, .025, .034]; }), SCARF, q(5, 4), q(12, 6), { ref: [0, 1, 0], cap: false }));
  if (!far) {
    P.cloth.push(sweep(Array.from({ length: 9 }, (_, i) => { const a = .3 + i / 8 * 6.5; return [Math.sin(a) * .07, 1.15 + .008 * Math.sin(a * 2), .01 + Math.cos(a) * .072, .016, .026]; }), 0x8f2a26, 4, 11, { ref: [0, 1, 0], cap: false }));
    P.cloth.push(stripes(sweep([[-.03, 1.115, -.085, .022, .02], [-.05, 1.075, -.112, .034, .013], [-.062, 1.0, -.118, .04, .01], [-.066, .92, -.102, .043, .009], [-.066, .86, -.095, .044, .009]], SCARF, 4, 14, { e: 3 })), sweep([[.0, 1.12, -.09, .03, .02], [-.03, 1.09, -.108, .034, .022], [-.055, 1.1, -.1, .02, .02]], 0x9a2d28, 6, 3));
  } else P.cloth.push(sweep([[-.04, 1.1, -.1, .034, .013], [-.066, .88, -.1, .043, .009]], SCARF, 4, 1));

  // ---- head. y = 0 is the chin; surf(w, y, off) is any point of the skull, w = 90 degrees is the nose
  const HR = [[0, .02, -.08, -.045], [.008, .036, -.093, -.02], [.03, .05, -.097, .02], [.055, .0585, -.094, .052], [.08, .0655, -.091, .076], [.105, .07, -.0885, .09], [.125, .0735, -.085, .096], [.145, .0755, -.09, .098], [.175, .072, -.085, .092], [.2, .05, -.05, .06]];
  const hp = y => { let i = 0; while (i < HR.length - 2 && HR[i + 1][0] < y) i++; const a = HR[i], b = HR[i + 1], f = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3].map(n => lerp(a[n], b[n], f)); };
  const surf = (w, y, off = 0) => { const [hw, zf, zb] = hp(y), C = Math.cos(w), S = Math.sin(w); return [Math.sign(C) * Math.abs(C) ** .9 * (hw + off), y, Math.abs(S) ** .9 * (S > 0 ? zf - off : zb + off)]; };
  {
    const n = q(15, 7), ys = HR.map(r => r[0]).filter((_, i) => far ? i % 3 === 0 : i < 9 && i !== 6), isHair = (w, y) => y > .03 && Math.sin(w) < (y > .12 ? .12 : -.1), rows = ys.map(y => Array.from({ length: n }, (_, j) => { const w = (j + .5) / n * TAU; return surf(w, y, !far && isHair(w, y) && Math.sin(w) < 0 ? .011 + .004 * hash(j, 3) : 0); }));
    rows.unshift(rows[0].map(() => [0, -.002, -.06])); rows.push(rows.at(-1).map(() => [0, .205, .004])); const g = ringed(rows, SKIN), p = g.attributes.position, c = g.attributes.color, hair = new THREE.Color(GINGER);
    for (let i = 0; i < p.count; i += 3) { let x = 0, y = 0, z = 0; for (let j = 0; j < 3; j++) { x += p.getX(i + j) / 3; y += p.getY(i + j) / 3; z += p.getZ(i + j) / 3; } if (isHair(Math.atan2(-z, x), y)) for (let j = 0; j < 3; j++) hair.toArray(c.array, (i + j) * 3); }
    if (!far) shade(g, (x, y, z, c2) => { if (z < -.06 && y > .07 && y < .1 && Math.abs(x) > .02 && c2.r > .45) c2.lerp(new THREE.Color(0xc0604a), .35); }); head.push(g); // wind-pink cheeks
    // the beard, on the jaw: from ear to ear, tucked in under the chin
    const nb = q(14, 6), bw = u => lerp(-.18, Math.PI + .18, u), rowsB = q([0, 1, 2, 3, 4], [0, 2, 4]).map(r => Array.from({ length: nb + 1 }, (_, j) => { const w = bw(1 - j / nb), S = Math.max(0, Math.sin(w)), F = S ** 1.6, h = far ? 0 : (hash(j, r) - .5), top = lerp(.112, .046, clamp(S * 1.7, 0, 1) ** 1.5) + (S > .9 ? -.002 : 0); const [y, o] = [[.022 - .012 * F, -.028], [.03 - .062 * F + h * .012, .0 + .006 * F], [.042 - .05 * F, .013 + .012 * F + h * .004], [lerp(top, .012, .45), .012 + .012 * F + h * .004], [top, -.004]][r], q2 = surf(w, Math.max(.012, y), o); q2[1] = y; return q2; }));
    jaw.push(skin(rowsB.map(r => r.slice().reverse()), GINGER));
    if (!far) {
      jaw.push(sweep([[-.021, .05, -.093, .002, .002], [-.008, .0475, -.103, .0052, .0045], [.008, .0475, -.103, .0052, .0045], [.021, .05, -.093, .002, .002]], 0xa85a4c, 5, 5, { ref: [0, 1, 0] }));
      head.push(orb([.0215, .0125, .01], 0x2a0d0b, 8, 4, [0, .055, -.0895]), box(.024, .0055, .004, 0xe8e0d0, 0, .0625, -.0975)); // singing
      for (const s of [-1, 1]) { // moustache, eyes, brows, ears, sideburns
        head.push(sweep([[0, .0755, -.103, .007, .008], [s * .014, .0735, -.1045, .0085, .008], [s * .029, .066, -.097, .0065, .007], [s * .042, .058, -.086, .002, .002]], tone(GINGER, 1.12), 5, 5, { ref: [0, 1, 0] }));
        const disc = (r, hex, z, y = .119) => put(paint(new THREE.CircleGeometry(r, 7), hex), { at: [s * .0305, y, z], rot: [0, Math.PI + s * -.12, 0] });
        head.push(orb([.0138, .0086, .008], 0xdcd6ca, 7, 4, [s * .031, .119, -.0785]), disc(.0068, 0x2f5560, -.0868), disc(.0034, 0x0c0c0d, -.0872), orb([.0162, .0086, .0112], tone(SKIN, .86), 7, 4, [s * .031, .1268, -.0782], [0, 0, s * .1]), orb([.0155, .0048, .0095], tone(SKIN, .94), 5, 3, [s * .031, .1108, -.0785]));
        head.push(sweep([[s * .012, .1385, -.0935, .0042, .004], [s * .031, .1445, -.0925, .0052, .0045], [s * .051, .1375, -.0795, .0025, .0025]], tone(GINGER, .9), 4, 3, { ref: [0, 1, 0] }));
        head.push(orb([.009, .028, .017], tone(SKIN, .95), 6, 4, [s * .079, .112, .008], [.15, s * -.4, 0]));
      }
      head.push(sweep([[0, .132, -.0855, .0065, .006], [0, .112, -.096, .0085, .009], [0, .094, -.108, .0125, .0115], [0, .084, -.1035, .0105, .008]], tone(SKIN, 1.03), 6, 5), orb([.007, .006, .008], tone(SKIN, .97), 5, 3, [.011, .0885, -.097]), orb([.007, .006, .008], tone(SKIN, .97), 5, 3, [-.011, .0885, -.097]));
    } else head.push(box(.02, .035, .03, SKIN, 0, .1, -.095), orb([.083, .03, .096], tone(TWEED, .6), 7, 3, [0, .15, .004]));
    // flat cap: full at the back, sloping down on to a stiff peak
    const nc = q(16, 7), ring = [[.98, .15, .128], [1.09, .156, .145], [1.17, .168, .178], [1.12, .183, .208], [.82, .202, .226], [.42, .218, .23]].filter((_, i) => !far || i % 2 === 0), ch = ring.map(([s, yf, yb], i) => Array.from({ length: nc }, (_, j) => { const w = (j + .5) / nc * TAU, C = Math.cos(w), S = Math.sin(w), t = (S + 1) / 2, wob = far || !i ? 0 : (hash(j, i) - .5) * .004; return [C * .085 * s, lerp(yb, yf, t) + wob, S > 0 ? -S * (.1 * s + (i > 0 && i < 4 ? .012 : 0)) : -S * .11 * s]; })); ch.push(ch[0].map(() => [0, .229, .02]));
    const cap = ringed(ch, TWEED); if (!far) { const c3 = cap.attributes.color; for (let i = 0; i < c3.count; i += 6) { const j = (i / 6) % nc, f = 1 + ((j >> 1) % 2 ? .1 : -.06) + (hash(i, 5) - .5) * .16; for (let m = 0; m < 6; m++) for (let a = 0; a < 3; a++) c3.array[(i + m) * 3 + a] *= f; } } head.push(cap);
    const peak = (o, fl) => sheet((u, v) => { const w = lerp(.42, Math.PI - .42, fl ? u : 1 - u), S = Math.sin(w), r = v * .058 * Math.max(0, Math.sin((w - .42) / (Math.PI - .84) * Math.PI)) ** .7; return [Math.cos(w) * (.087 + r * .3), .156 - o - r * .42 - .012 * (1 - S), -S * .1 - r]; }, q(10, 4), q(2, 1), fl ? tone(TWEED, .5) : tone(TWEED, .9));
    head.push(peak(0, true), peak(-.007, false)); if (!far) head.push(sheet((u, v) => { const w = lerp(Math.PI - .42, .42, u), r = .058 * Math.max(0, Math.sin((w - .42) / (Math.PI - .84) * Math.PI)) ** .7; return [Math.cos(w) * (.087 + r * .3), .156 - r * .42 - .012 * (1 - Math.sin(w)) + v * .007, -Math.sin(w) * .1 - r]; }, 10, 1, tone(TWEED, .7)), orb([.009, .005, .009], tone(TWEED, .8), 6, 3, [0, .231, .02]));
  }

  // ================================================================ the pitch
  // ---- crate, on its end: posts and slats
  { const w = .42, d = .32, h = .458, z0 = .09, L = [];
    if (far) L.push(box(w, h, d, WOOD, 0, h / 2, z0)); else {
      for (const a of [-1, 1]) for (const b of [-1, 1]) L.push(box(.034, h - .014, .034, tone(WOOD, .8), a * (w / 2 - .03), h / 2 - .007, z0 + b * (d / 2 - .03)));
      const S = [[.045, .07], [.225, .2], [.405, .07]].map(([y, t], i) => [y, t, i]);
      for (const [y, t, i] of S) { for (const b of [-1, 1]) { L.push(box(w, t, .012, tone(WOOD, .86 + .24 * hash(i, b + 2)), 0, y, z0 + b * (d / 2 - .006))); L.push(box(.012, t, d - .026, tone(WOOD, .82 + .24 * hash(i, b + 7)), b * (w / 2 - .007), y, z0)); } }
      for (let i = 0; i < 3; i++) L.push(box(w + .006, .014, .102, tone(WOOD, .95 + .15 * hash(i, 4)), 0, h - .007, z0 + (i - 1) * .108));
      for (const L2 of L) shade(L2, (x, y, z, c) => c.multiplyScalar(.68 + .32 * clamp(y / .2, 0, 1)));
      const T = [580, 316, 436, 96]; for (const s of [1, -1]) D.push(sheet((u, v) => [s * (w / 2 + .0008), .14 + v * .17, z0 + s * (.5 - u) * .3], 1, 1, 0xffffff, [580, 316, 436, 180])); D.push(sheet((u, v) => [(u - .5) * .4, .14 + v * .17, z0 + d / 2 + .0008], 1, 1, 0xffffff, [580, 316, 436, 180]));
    } P.matte.push(...L); }

  // ---- little amplifier, leaning back; a lead runs to the guitar
  { const w = .34, h = .31, d = .19, at = [.63, 0, -.02], rot = [.17, -.28, 0], A = [], Mm = [], Dd = [];
    if (far) A.push(box(w * .88, h * .68, .01, 0x8a744c, 0, h * .4, -d / 2)); A.push(far ? box(w, h, d, 0x5a3f28, 0, h / 2, 0) : cham(w, h, d, .022, 0x5a3f28, 0, h / 2, 0));
    if (!far) {
      const zf = -d / 2; A.push(box(w - .03, .012, .012, 0xd8c69a, 0, .222, zf), box(w - .03, .012, .012, 0xd8c69a, 0, .02, zf)); for (const s of [-1, 1]) A.push(box(.012, .21, .012, 0xd8c69a, s * (w / 2 - .02), .121, zf));
      Dd.push(sheet((u, v) => [(.5 - u) * (w - .044), .022 + v * .2, zf - .002], 1, 1, 0xffffff, [580, 0, 330, 220]), sheet((u, v) => [(.5 - u) * (w - .044), .236 + v * .05, zf - .001], 1, 1, 0xffffff, [580, 230, 330, 60]));
      for (let i = 0; i < 5; i++) A.push(lathe([[.0115, 0], [.0095, .013], [0, .0135]], 0xe9e0c6, 6, .06 - i * .036, .258, zf - .001, -X));
      A.push(sweep([[-.08, h - .002, 0, .013, .005], [-.066, h + .022, 0, .013, .005], [.066, h + .022, 0, .013, .005], [.08, h - .002, 0, .013, .005]], 0x2a1b12, 4, 7, { ref: [0, 0, 1] }));
      for (const a of [-1, 1]) { Mm.push(box(.02, .006, .02, BRASS, a * .08, h + .002, 0)); for (const y of [.012, h - .012]) Mm.push(box(.026, .026, .012, BRASS, a * (w / 2 - .012), y, d / 2 - .004)); }
      A.push(box(w - .04, h - .06, .004, 0x20160f, 0, h / 2, d / 2 + .001));
    }
    const pose = g => put(g, { at: [at[0], .018, at[2]], rot }); P.matte.push(...pose(A)); P.metal.push(...pose(Mm)); D.push(...pose(Dd)); P.glow.push(...pose([orb([.0065, .0065, .004], 0xff2a18, 5, 3, [.112, .258, -d / 2 - .002])]));
    P.matte.push(box(.24, .03, .03, 0x33241a, at[0], .015, at[2] - .07, 0, -.28, 0));
    if (!far) { P.matte.push(k.tube([Ga(-.012, 0, 0), Ga(-.05, -.05, 0), [.45, .4, -.1], [.38, .1, -.12], [.37, .0095, -.24], [.5, .0095, -.4], [.68, .0095, -.36], [.6, .0095, -.25], [.76, .0095, -.3], [.87, .0095, -.1], [.84, .1, .06], [.72, .22, .085]], .0042, 0x17181a, 24, 3)); } }

  // ---- guitar case, open for business. Built flat with z up, hinge on the -y side
  { const prof = [[0, 0], [.004, .09], [.035, .165], [.1, .212], [.17, .222], [.245, .207], [.32, .186], [.38, .181], [.45, .184], [.51, .168], [.565, .12], [.64, .094], [.8, .09], [.95, .094], [1.06, .088], [1.09, .045], [1.095, 0]], R = outline(prof, q(28, 14)), I = inset(R, .012), h = .1, C = [], In = [], Mm = [], Dd = [], Gl = [];
    const spine2 = (A, z) => A.map(([x]) => [clamp(x, .1, 1.05), 0, z]);
    const out = ringed([lift(inset(R, .006), 0), lift(R, h)], 0x24211f), rim = ringed([lift(R, h), lift(I, h)], 0x4a3b2c), tray = ringed([lift(I, h), lift(I, .02), spine2(I, .02)], PLUSH);
    C.push(out, rim); In.push(shade(tray, (x, y, z, c) => c.multiplyScalar(z > .05 ? 1.1 : .8)));
    const lid = [ringed([lift(R, h + .002), lift(inset(R, .006), h + .045), spine2(R, h + .055)], 0x24211f)], lidIn = [ringed([spine2(I, h + .038), lift(I, h + .038), lift(I, h + .002)], tone(PLUSH, 1.08)), ringed([lift(I, h + .002), lift(R, h + .002)], 0x4a3b2c)], open = g => put(put([g].flat(), { at: [0, .203, -h] }), { at: [0, -.203, h], rot: [1.98, 0, 0] });
    if (!far) {
      C.push(box(.1, .05, .02, 0x3a2718, .17, -.212, h), box(.07, .05, .02, 0x3a2718, .44, -.196, h)); // leather hinges
      In.push(box(.085, .15, .055, tone(PLUSH, .8), .62, 0, .047), box(.05, .15, .03, tone(PLUSH, .9), .93, 0, .035));
      for (const [x, y] of [[.17, .222], [.45, .184], [.95, .094]]) Mm.push(box(.034, .008, .034, BRASS, x, y + .003, h - .026)); C.push(sweep([[.27, .19, .05, .008, .008], [.28, .222, .05, .009, .008], [.38, .222, .05, .009, .008], [.39, .18, .05, .008, .008]], 0x3a2718, 5, 6, { ref: [0, 0, 1] }));
      // the sign, in the lid
      const sg = sheet((u, v) => [.18 + (.5 - u) * .335 + (v - .5) * .01, -.005 + (v - .5) * .235, h - .004 + .004 * Math.sin(u * 5)], 3, 1, 0xffffff, [0, 0, 560, 392]); Dd.push(...open(sg));
      // coins: a painted scatter with real ones on top, a fiver and a tenner
      Dd.push(sheet((u, v) => [.045 + u * .3, .165 - (1 - v) * .33, .0225], 1, 1, 0xffffff, [0, 400, 300, 112]));
      const coin = (x, y, z, r, hex, tx, ty) => { const n = 6, t = .0028, a = Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r]); return put([ringed([lift(a, 0), lift(a, t)], hex), paint(new THREE.CircleGeometry(r, n), hex, 0, 0, t)], { at: [x, y, z], rot: [tx, ty, 0] }); };
      for (let i = 0; i < 13; i++) { const a = i * 2.4, r = .125 * Math.sqrt((i + .5) / 14), g = i % 5; Mm.push(...coin(.175 + Math.cos(a) * r, .01 + Math.sin(a) * r * .95, .024 + .003 * hash(i, 1) + (i < 5 ? .004 : 0), [.0142, .0117, .0123, .0137, .013][g], [0xd9b25c, 0xc9ccce, 0xb8703f, 0xd0d2d2, 0xd9b25c][g], (hash(i, 2) - .5) * .5, (hash(i, 3) - .5) * .5)); }
      for (const [x, y, a, reg] of [[.3, .055, .5, [310, 400, 130, 66]], [.09, -.07, -.7, [446, 400, 130, 66]]]) { const n = sheet((u, v) => [(u - .5) * .128, (v - .5) * .066, .012 * Math.sin(u * 7) + .004], 5, 1, 0xffffff, reg); Dd.push(put(n, { at: [x, y, .03], rot: [0, 0, a + Math.PI] })); }
      // fairy lights round the lid
      const E = inset(R, .006).filter(([, y]) => y > .004), pts = E.map(([x, y], i) => [x, y, h - .004 - .004 * (i & 1)]); lid.push(k.tube(pts, .0017, 0x2c4a34, pts.length + 2, 3)); const cs = [0xffc36a, 0xffd9a0, 0xff9a4a]; pts.forEach((p, i) => Gl.push(orb([.0062, .0062, .008], cs[i % 3], 4, 2, [p[0], p[1], p[2] - .005])));
    } else lidIn.push(sheet((u, v) => [.2 + (.5 - u) * .26, (v - .5) * .2, h - .002], 1, 1, 0xb58a5a)), Mm.push(orb([.12, .11, .012], 0xb89a58, 6, 2, [.17, 0, .022]));
    const pose = g => put([g].flat(3), { at: [-1.0, 0, -1.02], rot: [-X, 0, 0] }).map(m => put(put(m, { at: [1.0, 0, 1.02] }), { at: [-1.0, 0, -1.02], rot: [0, -.2, 0] }));
    P.matte.push(...pose([C, open(lid)])); P.cloth.push(...pose([In, open(lidIn)])); P.metal.push(...pose(Mm)); D.push(...pose(Dd)); if (Gl.length) P.glow.push(...pose(open(Gl))); }

  // ---- a paper cup of tea by the crate
  if (!far) P.matte.push(lathe([[.026, 0], [.034, .092], [.0365, .095], [.033, .1], [.032, .106], [0, .106]], 0xeeeae0, 8, -.37, 0, .17), k.cyl(.0335, .0296, .045, 0x9a7146, 8, -.37, .05, .17));

  // ================================================================ hand over
  if (far) for (const s of ['cloth', 'paint', 'metal']) { P.matte.push(...P[s]); delete P[s]; }
  const lean = (g, _, __, floor) => { const p = g.attributes.position, keep = [], a = V(), b = V(), c = V(); for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const y = Math.max(p.getY(i), p.getY(i + 1), p.getY(i + 2)); if (b.cross(c).lengthSq() > 1e-16 && !(floor && y < .05 && b.normalize().y < -.9)) keep.push(i, i + 1, i + 2); } if (keep.length === p.count) return g; for (const n in g.attributes) { const A = g.attributes[n], m = A.itemSize, o = new Float32Array(keep.length * m); keep.forEach((k2, i) => { for (let j = 0; j < m; j++) o[i * m + j] = A.array[k2 * m + j]; }); g.setAttribute(n, new THREE.BufferAttribute(o, m)); } return g; }; // caps and points leave empty triangles behind; floor: nor does anyone see the undersides that rest on the pavement
  const flat = a => a.flat(4).filter(Boolean).map(lean), rel = (g, at) => put(flat(g), { at: at.map(v => -v) }), mv = at => at.map((v, i) => v + OFF[i]);
  for (const s in P) P[s] = put(P[s].flat(4).filter(Boolean).map(g => lean(g, 0, 0, true)), { at: OFF }); const Er = ER.toArray(), hinge = [0, .095, .0];
  const ax = nz.clone(), Q = new THREE.Quaternion(), tw = nx.clone(), Q2 = new THREE.Quaternion();
  return {
    parts: P, extra: D.length ? [k.decal(k.merge(put(flat(D), { at: OFF })), 1024, 512, art(k), { key: 'busker', clear: 1, rough: .8 })] : [],
    joints: {
      fore: { at: mv(Er), parts: { matte: rel(fore.matte, Er) } }, foot: { at: mv(heel), parts: { matte: flat(foot.matte) } },
      head: { at: mv([0, 1.158, .0]), parts: { matte: flat(head) } }, jaw: { at: hinge, parent: 'head', parts: { matte: rel(jaw, hinge) } },
    },
    animate(J, t) {
      const b = t * BEAT, f = b - Math.floor(b), bar = Math.floor(b / 4), a = b * TAU; // down on the beat, up on the off beat, a small rest at the end of each bar
      const soft = 1 - .55 * clamp((b % 4 - 3.4) * 5, 0, 1), st = Math.sin(a) * .15 * soft - .02;
      J.fore.quaternion.copy(Q.setFromAxisAngle(ax, st)).multiply(Q2.setFromAxisAngle(tw, .05 * Math.cos(a) * soft));
      const up = f < .3 ? 0 : f < .72 ? k.lerp(0, 1, ((f - .3) / .42) ** .7) : 1 - ((f - .72) / .28) ** 2; J.foot.rotation.set(.3 * up, 0, 0);
      const verse = Math.sin(t * .37) > -.55 ? 1 : 0, sing = verse * clamp(.5 + .5 * Math.sin(t * 7.1) * Math.sin(t * 2.3 + bar) + .25 * Math.sin(t * 11.3), 0, 1);
      J.jaw.rotation.set(-.03 - .2 * sing, 0, 0);
      J.head.rotation.set(.05 + .035 * Math.cos(a) + .03 * Math.sin(t * .8), .12 * Math.sin(t * .45) + .1, .05 * Math.sin(a / 4));
    },
  };
}

// one sheet: the cardboard sign, loose change, two notes, the amplifier's cloth and panel, the stencil on the crate
const art = k => c => {
  c.clearRect(0, 0, 1024, 512); const h = k.hash;
  const T = (t, x, y, f, col, w = 700, fam = k.FONT) => { c.font = `${w} ${f}px ${fam}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); };
  // cardboard
  c.fillStyle = '#b98d5b'; c.beginPath(); c.moveTo(6, 10); c.lineTo(180, 4); c.lineTo(552, 8); c.lineTo(556, 210); c.lineTo(550, 386); c.lineTo(300, 390); c.lineTo(4, 384); c.fill(); c.globalAlpha = .12; for (let i = 0; i < 40; i++) { c.fillStyle = i & 1 ? '#5a3c1c' : '#f0d0a0'; c.fillRect(14, 12 + i * 9.3, 530, 2); } c.globalAlpha = 1;
  const hand = "'Marker Felt', 'Chalkboard SE', 'Comic Sans MS', " + k.FONT; c.save(); c.translate(280, 0); c.rotate(-.02); T('ANY SONG', -62, 84, 82, '#1d1a18', 700, hand); T('£1', 196, 84, 92, '#1d1a18', 700, hand); T('WONDERWALL', 0, 208, 78, '#9c1f1f', 700, hand); T('£20', 0, 314, 116, '#9c1f1f', 700, hand); c.restore();
  // loose change
  for (let i = 0; i < 46; i++) { const x = 16 + h(i, 1) * 268, y = 412 + h(i, 2) * 88, r = 8 + h(i, 3) * 3, g = i % 4; c.fillStyle = '#2a0a10'; c.beginPath(); c.ellipse(x + 1.5, y + 1, r, r * .36 * 2.6 / 2.4, 0, 0, 7); c.fill(); c.fillStyle = ['#c89f4e', '#b9bcbe', '#a5623a', '#c8caca'][g]; c.beginPath(); c.ellipse(x, y, r, r * .36, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1; c.stroke(); }
  for (const [x, a, b, n] of [[310, '#7fb0b4', '#2f5f6c', '5'], [446, '#d99a62', '#8a4a20', '10']]) { c.fillStyle = a; c.fillRect(x, 400, 130, 66); c.strokeStyle = b; c.lineWidth = 3; c.strokeRect(x + 4, 404, 122, 58); c.fillStyle = b; c.globalAlpha = .5; c.beginPath(); c.ellipse(x + 88, 434, 17, 22, 0, 0, 7); c.fill(); c.globalAlpha = 1; T('£' + n, x + 34, 432, 30, b); }
  // speaker cloth and control panel
  c.fillStyle = '#a58a5c'; c.fillRect(580, 0, 330, 220); for (let y = 0; y < 220; y += 5) for (let x = 0; x < 330; x += 5) { c.fillStyle = (x + y) % 10 ? '#8a7048' : '#c4aa78'; c.fillRect(580 + x, y, 4, 3); } const gr = c.createRadialGradient(745, 110, 20, 745, 110, 105); gr.addColorStop(0, 'rgba(20,12,6,.35)'); gr.addColorStop(.86, 'rgba(20,12,6,.28)'); gr.addColorStop(1, 'rgba(20,12,6,0)'); c.fillStyle = gr; c.fillRect(580, 0, 330, 220);
  c.fillStyle = '#2a2420'; c.fillRect(580, 230, 330, 60); c.fillStyle = '#d8c69a'; for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) { const a = 2.4 + j * .56, x = 580 + 165 - (.06 - i * .036) / .296 * 330 * 1, y = 263; c.fillRect(x + Math.cos(a) * 17 - 1, y + Math.sin(a) * 17 - 1, 2.5, 2.5); }
  // stencil, broken by the brush
  T('COVENT', 798, 362, 84, '#3a2a1c'); T('GARDEN', 798, 446, 84, '#3a2a1c'); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 16; i++) c.fillRect(600 + i * 27, 318, 3, 178); for (let i = 0; i < 90; i++) { c.beginPath(); c.arc(584 + h(i, 7) * 430, 320 + h(i, 8) * 172, 1 + h(i, 9) * 2, 0, 7); c.fill(); } c.globalCompositeOperation = 'source-over';
};
