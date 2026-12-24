// A visitor doing London properly: straw hat, loud shirt, socks with sandals, rucksack, map. Front faces -z, his right hand is at +x.
// A nine second loop from t: camera up and flash, a look at the screen, then the map. Arms are two-bone chains solved to the hands,
// and the hands belong to the camera and the map, so nothing slips.
export const meta = {
  id: 'tourist', name: 'Tourist with a camera',
  about: 'On many central London crossings the words LOOK RIGHT are painted on the road, a help to visitors used to traffic from the left.',
  kind: 'person', demo: {},
};
const SKIN = 0xd39c7e, PINK = 0xcf7f69, HAIR = 0x9b948a, STRAW = 0xd9bd84, SHIRT = 0x1f8790, KHAKI = 0xb29a72, PACK = 0xb8402c, DARK = 0x2a2d31, SOCK = 0xe6e3da, TAN = 0x6b452c;
const HIP = .93, SHO = [.178, 1.392 - .93, .004], UP = .275, LO = .25, NECK = [0, 1.492 - .93, .004]; // torso joint sits at the hips; everything above is relative to it
const WR = [.108, -.082, .062], WL = [0, -.108, .02]; // wrists, in the space of the camera and of the map

export function build(k, detail) {
  const { THREE, skin, rod, lathe, box, paint, clamp, lerp, put, shade, prism } = k, far = detail > 0, X = Math.PI / 2, TAU = Math.PI * 2, V = (...a) => new THREE.Vector3(...a), q = (a, b) => far ? b : a;
  // tube of changing section through [x, y, z, rx, ry]; at(u, w, off) is any point of its surface, w = 90 degrees is the front of an upright one
  const loft = (c, { e = 2, ref = [1, 0, 0], warp } = {}) => {
    const cu = new THREE.CatmullRomCurve3(c.map(p => V(p[0], p[1], p[2])), false, 'centripetal'), F = V(...ref), m = c.length - 1;
    const at = (u, w, off = 0) => {
      const p = cu.getPoint(u), t = cu.getTangent(u), sx = F.clone().addScaledVector(t, -F.dot(t)).normalize(), sy = t.clone().cross(sx), a = Math.min(m - 1, Math.floor(u * m)), f = u * m - a, g = f * f * (3 - 2 * f) * .5 + f * .5, R = n => lerp(c[a][n] ?? c[a][3], c[a + 1][n] ?? c[a + 1][3], g) + off, C = Math.cos(w), S = Math.sin(w);
      p.addScaledVector(sx, Math.sign(C) * Math.abs(C) ** (2 / e) * R(3)).addScaledVector(sy, Math.sign(S) * Math.abs(S) ** (2 / e) * R(4)); warp?.(p, u, w); return p;
    };
    const mesh = (hex, seg = 8, n = 6, cap = true) => { const rows = []; for (let i = 0; i <= n; i++) { const r = Array.from({ length: seg }, (_, j) => at(i / n, (j + .5) / seg * TAU).toArray()); rows.push(r); if (cap && (i === 0 || i === n)) { const o = r.reduce((s, p) => s.map((v, x) => v + p[x] / seg), [0, 0, 0]), z = r.map(() => o); i ? rows.push(z) : rows.unshift(z); } } return skin(rows, hex, { closeU: true }); };
    return { at, mesh };
  };
  const sweep = (c, hex, seg, n, o = {}) => loft(c, o).mesh(hex, seg, n, o.cap ?? true);
  const orb = (r, hex, seg, rings, at = [0, 0, 0], rot = [0, 0, 0]) => put(paint(new THREE.SphereGeometry(1, seg, rings), hex), { at, rot, scale: r });
  const sheet = (f, nu, nv, hex) => skin(Array.from({ length: nv + 1 }, (_, i) => Array.from({ length: nu + 1 }, (_, j) => { const p = f(j / nu, i / nv); return p.toArray ? p.toArray() : p; })), hex);
  const faces = (g, f) => { const p = g.attributes.position, c = g.attributes.color, C = new THREE.Color(); for (let i = 0; i < p.count; i += 3) { let x = 0, y = 0, z = 0; for (let j = 0; j < 3; j++) { x += p.getX(i + j) / 3; y += p.getY(i + j) / 3; z += p.getZ(i + j) / 3; } const h = f(x, y, z, i / 3); if (h !== undefined) for (let j = 0; j < 3; j++) C.set(h).toArray(c.array, (i + j) * 3); } return g; };
  const cham = (w, h, d, c, hex, ...p) => { const a = w / 2, b = h / 2, g = new THREE.ExtrudeGeometry(new THREE.Shape([[a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c], [-a + c, -b], [a - c, -b]].map(v => new THREE.Vector2(...v))), { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return paint(g, hex, ...p); };
  // hibiscus print: petals and leaves laid on a loft
  const bloom = (L, u, w, r, su, sw, a0, hex, leaf = 0x0f5a52) => {
    const P = [], C = [], K = new THREE.Color(), pt = (a, d, o) => L.at(clamp(u + Math.sin(a) * d * su, .01, .99), w + Math.cos(a) * d * sw, o), tri = (a, b, c, h) => { P.push(...a.toArray(), ...b.toArray(), ...c.toArray()); K.set(h); for (let i = 0; i < 3; i++) C.push(K.r, K.g, K.b); };
    for (const l of [a0 % 2 > 1 ? .5 : 2.9]) tri(pt(a0 + l - .3, r * .8, .0022), pt(a0 + l, r * 1.75, .003), pt(a0 + l + .3, r * .8, .0022), leaf);
    for (let i = 0; i < 5; i++) { const a = a0 + i / 5 * TAU, o = pt(0, 0, .005), x = pt(a - .5, r * .85, .004), y = pt(a + .5, r * .85, .004), z = pt(a, r * 1.08, .004); tri(o, x, y, hex); tri(x, z, y, hex); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const n = paint(g, 0xffffff); n.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return n;
  };
  const CREAM = 0xf3e6c8, CORAL = 0xe2705a, GOLD = 0xe6ac3c;

  // ================================================================ legs, shorts, socks and sandals (never move)
  const legs = [];
  for (const s of [-1, 1]) {
    const zf = s < 0 ? -.075 : .045, ax = s * .135, turn = s * -.22, kn = [s * .118, .495, zf * .5 - .004], an = [ax, .085, zf + .012];
    const mid = (t, dx = 0, dz = 0) => [lerp(kn[0], an[0], t) + s * dx, lerp(kn[1], an[1], t), lerp(kn[2], an[2], t) + dz];
    legs.push(sweep([[...kn.map((v, i) => i === 1 ? .545 : v), .06, .064], [kn[0], kn[1], kn[2] - .004, .053, .058], [...mid(.14), .047, .051], [...mid(.38, .004, .014), .054, .06], [...mid(.55, .002, .01), .049, .053]], SKIN, q(8, 5), q(5, 2), { cap: false }));
    if (!far) shade(legs.at(-1), (x, y, z, c) => { const d = Math.hypot((x - kn[0]) / .05, (y - kn[1] - .005) / .05, (z - kn[2] + .06) / .05); c.lerp(new THREE.Color(PINK), clamp(1.4 - d, 0, 1) * .8); });
    const SK = loft([[...mid(.45, .003, .012), .0565, .062], [...mid(.5, .003, .012), .0565, .061], [...mid(.54, .002, .01), .0545, .058], [...mid(.8, 0, .002), .04, .043], [...mid(1), .037, .043], [ax, .055, zf + .02, .036, .05]]), sock = SK.mesh(SOCK, q(8, 5), q(5, 2), false);
    if (!far) for (const [a, h] of [[.03, 0xb23a30], [.115, 0x2c4f86]]) legs.push(sheet((u, v) => SK.at(a + v * .045, (u + .0625) * TAU, .0045), 8, 1, h));
    legs.push(sock);
    const foot = [sweep([[0, .05, .062, .02, .02], [0, .055, .045, .034, .034], [0, .06, .0, .036, .04], [0, .055, -.06, .042, .032], [0, .046, -.12, .046, .024], [0, .042, -.155, .038, .018], [0, .04, -.178, .02, .01]], SOCK, q(7, 4), q(4, 2)), prism([[-.03, .08], [.03, .08], [.041, .05], [.037, -.03], [.052, -.1], [.05, -.155], [.03, -.192], [-.018, -.196], [-.044, -.165], [-.048, -.1], [-.036, -.03], [-.041, .05]].filter((_, i) => !far || i % 2 === 0).reverse(), 0, .026, 0x3a2b20)];
    if (!far) {
      const band = (z, w, tilt, h) => sheet((u, v) => { const a = lerp(Math.PI + .3, -.3, u), r = w; return [Math.cos(a) * r, .024 + Math.max(0, Math.sin(a)) ** .75 * h, z + (v - .5) * -.034 + tilt * Math.cos(a)]; }, 7, 1, TAN);
      foot.push(band(-.118, .05, .006 * s, .05), band(-.05, .044, 0, .071), sheet((u, v) => { const a = lerp(Math.PI + .2, -.2, u); return [Math.cos(a) * .042, .062 + v * .024, .03 + Math.sin(a) * .04]; }, 6, 1, TAN), box(.012, .018, .004, 0xb9a25a, s * .034, .068, -.068, 0, s * .9, 0));
    }
    legs.push(...put(foot, { at: [ax, 0, zf], rot: [0, turn, 0] }));
    // leg of the shorts, with a turn-up and a cargo pocket
    const SL = loft([[s * .068, .925, -.004, .092, .112], [s * .083, .82, zf * .12, .1, .115], [s * .1, .68, zf * .28, .095, .102], [s * .116, .54, zf * .42, .092, .096]], { warp: far ? null : (p, u, w) => { const f = .0045 * Math.sin(u * 19 + w * 2 + s) * Math.sin(u * 3); p.x += Math.cos(w) * f; p.z -= Math.sin(w) * f; } });
    legs.push(shade(SL.mesh(KHAKI, q(10, 6), q(4, 1), false), (x, y, z, c) => c.multiplyScalar(.8 + .2 * clamp((y - .5) / .2, 0, 1) - (Math.abs(x) < .03 ? .25 : 0))));
    if (!far) legs.push(sheet((u, v) => SL.at(lerp(.999, .9, v), -u * TAU, .004), 10, 1, 0xa28a62), sheet((u, v) => SL.at(lerp(.78, .46, v), (s > 0 ? 0 : Math.PI) + lerp(.5, -.5, u), .013), 3, 1, 0xa8906a), sheet((u, v) => SL.at(lerp(.55, .44, v), (s > 0 ? 0 : Math.PI) + lerp(.58, -.58, u), .018), 3, 1, 0x9a8259));
  }
  legs.push(shade(sweep([[0, .82, .0, .1, .09], [0, .9, 0, .16, .118], [0, .95, -.01, .16, .125]], KHAKI, q(8, 5), 2), (x, y, z, c) => c.multiplyScalar(.85)));

  // ================================================================ torso: the shirt, worn loose over a good lunch
  const cl = [], mt = [], Y = y => y - HIP;
  const T = loft([[0, Y(.835), -.014, .2, .164], [0, Y(.95), -.022, .19, .163], [0, Y(1.07), -.026, .183, .16], [0, Y(1.2), -.016, .182, .143], [0, Y(1.32), .0, .183, .122], [0, Y(1.405), .006, .158, .098], [0, Y(1.45), .008, .106, .078], [0, Y(1.485), .004, .064, .062]], { e: 2.25, warp: far ? null : (p, u, w) => { const f = (.006 * Math.sin(w * 5 + u * 7) * clamp(1 - u * 2.2, 0, 1) + .003 * Math.sin(u * 40 + Math.cos(w) * 3) * clamp(1 - u * 1.3, 0, 1)); p.x += Math.cos(w) * f; p.z -= Math.sin(w) * f; } });
  const shirt = T.mesh(SHIRT, q(14, 8), q(7, 4), false); if (!far) shade(shirt, (x, y, z, c) => c.multiplyScalar(.82 + .18 * clamp((y + .08) / .2, 0, 1))); cl.push(shirt);
  { const F = [[.12, .75], [.1, 1.95], [.1, 2.75], [.27, 1.2], [.28, 2.3], [.3, .25], [.42, .72], [.44, 1.85], [.42, 2.8], [.56, 1.15], [.59, 2.35], [.57, .15], [.7, .75], [.15, -.1], [.14, 3.5], [.36, 3.4], [.12, 4.7]];
    F.forEach(([u, w], i) => { cl.push(far ? sheet((a, b) => T.at(u + (b - .5) * .085, w + (a - .5) * .3, .012), 1, 1, [CREAM, CORAL, CREAM, GOLD][i % 4]) : bloom(T, u, w, 1, .056, .2, i * 1.3, [CREAM, CORAL, CREAM, GOLD][i % 4])); }); }
  if (!far) {
    cl.push(sheet((a, b) => { const p = T.at(lerp(.005, .87, b), X, .0055); p.x = (.5 - a) * .034; return p; }, 1, 7, 0x2b9aa1)); // button band
    for (const u of [.12, .34, .56, .77]) mt.push(lathe([[.0072, 0], [0, .0045]], 0xefe6d0, 6, ...T.at(u, X, .006).toArray(), -X));
    for (const s of [-1, 1]) cl.push(sheet((a, b) => { const w = s > 0 ? lerp(-.9, X - .16, a) : lerp(X + .16, Math.PI + .9, a), f = s > 0 ? a : 1 - a; return T.at(lerp(.845 - .07 * f ** 2, .975, b), w, lerp(.02, .009, b)); }, 4, 1, 0x36a5ab)); // open collar
    mt.push(sheet((a, b) => { const p = T.at(lerp(.83, .985, b), X, .0075); p.x = (.5 - a) * .07 * b ** .8; return p; }, 1, 3, PINK)); // sunburnt V
  }
  mt.push(sweep([[0, Y(1.45), .008, .058, .06], [0, Y(1.5), .004, .052, .055], [0, Y(1.56), -.002, .05, .054]], 0xcb8c70, q(8, 5), 2, { cap: false }));
  // camera strap where it lies round the neck
  const NS = [.071, Y(1.452), -.052]; mt.push(sweep([[-NS[0], NS[1], NS[2]], [-.076, Y(1.482), .0], [-.055, Y(1.497), .058], [0, Y(1.5), .076], [.055, Y(1.497), .058], [.076, Y(1.482), .0], [...NS]].map(p => [...p, .0035, .013]), 0x24262a, 3, q(9, 3), { ref: [0, 0, 1], cap: false }));

  // ---- rucksack
  { const B = loft([[0, Y(.985), .205, .13, .062], [0, Y(1.01), .212, .152, .082], [0, Y(1.15), .216, .158, .092], [0, Y(1.3), .206, .15, .084], [0, Y(1.4), .196, .134, .068], [0, Y(1.44), .19, .1, .042]], { e: 3.2 });
    const bag = B.mesh(PACK, q(12, 7), q(6, 2)); if (!far) faces(bag, (x, y, z, i) => i < 48 ? 0x31343a : undefined); cl.push(bag);
    cl.push(sweep([[0, Y(1.03), .29, .1, .02], [0, Y(1.05), .298, .115, .036], [0, Y(1.17), .3, .115, .036], [0, Y(1.21), .292, .1, .018]], 0x9c3323, q(8, 5), q(3, 2), { e: 3.4 }));
    if (!far) {
      for (const [y, u, r] of [[1.196, .0, .117], [1.33, .0, .145]]) mt.push(sheet((a, b) => { const w = lerp(Math.PI + .5, TAU - .5, a), L = y < 1.3 ? null : B; const p = L ? L.at(.77, w, .003) : V(Math.cos(w) * r, 0, .3 - Math.sin(w) * .032); p.y = Y(y) + (b - .5) * .009; return p; }, 6, 1, 0x1d1f22)); // zips
      mt.push(box(.01, .032, .006, 0xd9c08a, .07, Y(1.175), .336, 0, 0, .2), rod([-.028, Y(1.435), .2], [-.02, Y(1.47), .2], .006, DARK, .006, 3), rod([.028, Y(1.435), .2], [.02, Y(1.47), .2], .006, DARK, .006, 3), rod([-.021, Y(1.47), .2], [.021, Y(1.47), .2], .006, DARK, .006, 3));
      // side pockets, with a bottle and, this being London, an umbrella
      for (const s of [-1, 1]) cl.push(sweep([[s * .166, Y(1.0), .205, .03, .042], [s * .176, Y(1.05), .205, .04, .052], [s * .176, Y(1.13), .205, .043, .054]], 0x31343a, 6, 2));
      mt.push(lathe([[.031, 0], [.033, .13], [.026, .152], [.014, .168]], 0x7fb4cc, 7, .18, Y(1.05), .205), lathe([[.0165, .168], [.0165, .19], [0, .192]], 0x2c5f9c, 6, .18, Y(1.05), .205));
      mt.push(lathe([[.026, .02], [.03, .2], [.022, .228], [.007, .27]], 0x1c1e24, 6, -.182, Y(1.06), .205), sweep([[-.182, Y(1.32), .205], [-.182, Y(1.36), .205], [-.186, Y(1.385), .222], [-.19, Y(1.378), .245], [-.19, Y(1.357), .25]].map(p => [...p, .0085]), 0x8c5a30, 4, 5));
    } else mt.push(rod([-.182, Y(1.02), .205], [-.182, Y(1.33), .205], .032, 0x1c1e24, .02, 4));
    // shoulder straps: over the top, down the front, back under the arms
    for (const s of [-1, 1]) {
      const c = [[.09, 1.425, .13], [.097, 1.449, .06], [.103, 1.445, -.01], [.112, 1.405, -.072], [.121, 1.31, -.112], [.135, 1.21, -.126], [.165, 1.13, -.095], [.193, 1.08, .02], [.165, 1.05, .15]].map(([x, y, z]) => [s * x, Y(y), z]);
      cl.push(sweep(c.map((p, i) => [...p, .0085, i > 5 ? .011 : .022]), DARK, q(4, 3), q(8, 5), { ref: [0, .62, -.78], cap: false }));
      if (!far) mt.push(box(.03, .022, .01, 0x15171a, s * .131, Y(1.235), -.134, .1, s * -.35, 0));
    }
    // a souvenir flag on a stick
    { const F = [], A = V(-.085, Y(1.39), .2), rot = [.3, .3, .3]; F.push(rod([0, 0, 0], [0, .31, 0], .0045, 0xcdb88c, .0045, q(5, 3)));
      const W = .17, H = .1, ND = q(3, 1), wave = (x, z) => z + .012 * Math.sin(x * 34) * (x / W), slab = (pts, z, hex) => { for (const e of [1, -1]) { const L = pts.map(([x, y]) => [x, .305 - H + y, wave(x, z * e)]); F.push(skin(e > 0 ? [[L[0], L[1]], [L[3], L[2]]] : [[L[1], L[0]], [L[2], L[3]]], hex)); } };
      const strips = (x0, x1, y0, y1, z, hex, n) => { for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n); slab([[a, y0], [b, y0], [b, y1], [a, y1]], z, hex); } };
      const diag = (w, z, hex) => { for (const [a, b] of [[0, H], [H, 0]]) for (let i = 0; i < ND; i++) { const y = t => lerp(a, b, t), t0 = i / ND, t1 = (i + 1) / ND, c = (t, o) => clamp(y(t) + o, 0, H); slab([[t0 * W, c(t0, -w)], [t1 * W, c(t1, -w)], [t1 * W, c(t1, w)], [t0 * W, c(t0, w)]], z, hex); } };
      strips(0, W, 0, H, .0006, 0x1d2f6b, q(3, 1)); diag(.013, .0014, 0xeeeae0); if (!far) { diag(.0045, .0022, 0xb3202c); }
      strips(0, W, H * .33, H * .67, .003, 0xeeeae0, q(3, 1)); strips(W * .4, W * .6, 0, H, .003, 0xeeeae0, 1); strips(0, W, H * .4, H * .6, .0042, 0xb3202c, q(3, 1)); strips(W * .44, W * .56, 0, H, .0042, 0xb3202c, 1);
      mt.push(...put(F, { at: A.toArray(), rot })); }
  }

  // ================================================================ head, about the base of the skull; hat
  const H = [];
  { const R = [[.012, .024, -.082, -.04], [.02, .04, -.096, -.01], [.045, .054, -.1, .03], [.07, .063, -.098, .06], [.095, .07, -.095, .08], [.12, .074, -.093, .09], [.142, .0755, -.088, .095], [.172, .073, -.083, .09]].filter((_, i) => !far || [0, 3, 5, 7].includes(i)), n = q(12, 6);
    const rows = R.map(([y, hw, zf, zb]) => Array.from({ length: n }, (_, j) => { const w = (j + .5) / n * TAU, C = Math.cos(w), S = Math.sin(w); return [Math.sign(C) * Math.abs(C) ** .9 * hw, y, Math.abs(S) ** .9 * (S > 0 ? zf : zb)]; }));
    rows.unshift(rows[0].map(() => [0, .008, -.055])); H.push(faces(skin(rows, SKIN, { closeU: true }), (x, y, z) => (z > .012 && y > .075) || (z > .04 && y > .03) ? HAIR : undefined));
    // a big moustache, a pink nose, sun-caught cheeks
    H.push(sweep([[-.046, .052, -.083, .003, .003], [-.034, .053, -.096, .0085, .008], [-.014, .063, -.106, .0115, .01], [0, .063, -.107, .009, .009], [.014, .063, -.106, .0115, .01], [.034, .053, -.096, .0085, .008], [.046, .052, -.083, .003, .003]], 0x8b8379, q(5, 3), q(6, 3), { ref: [0, 1, 0] }));
    H.push(sweep([[0, .126, -.09, .008, .006], [0, .105, -.102, .0095, .01], [0, .086, -.111, .0145, .0135], [0, .076, -.108, .009, .006]], SKIN, q(6, 4), q(4, 2))); if (!far) shade(H.at(-1), (x, y, z, c) => c.lerp(new THREE.Color(0xc9705a), clamp((.118 - y) / .03, 0, 1) * .75)); else shade(H.at(-1), (x, y, z, c) => c.lerp(new THREE.Color(0xc9705a), .5));
    if (!far) {
      H.push(sheet((u, v) => { const a = u * 2 - 1; return [a * -.024, .048 - (1 - a * a) * .013 * (1 - v) + a * a * .003, -.1005 + a * a * .009]; }, 6, 1, 0x7d2f2a), sheet((u, v) => { const a = u * 2 - 1; return [a * -.02, .049 - (1 - a * a) * .006 * (1 - v) + a * a * .002, -.1018 + a * a * .009]; }, 4, 1, 0xf0ebe0)); // a grin
      for (const s of [-1, 1]) {
        H.push(orb([.022, .015, .0085], 0xd2967c, 6, 4, [s * .041, .086, -.0785], [0, s * -.45, 0]));
        H.push(orb([.0135, .0095, .008], 0xefeae0, 6, 3, [s * .031, .1185, -.0842]), orb([.0068, .0076, .004], 0x2f4a5c, 6, 2, [s * .0303, .1185, -.0908]), orb([.0036, .0042, .003], 0x101418, 4, 2, [s * .0301, .1185, -.0932]), orb([.0155, .007, .0095], 0xc28b6e, 6, 3, [s * .031, .1265, -.0835]));
        H.push(sweep([[s * .012, .1395, -.0945, .0035, .004], [s * .03, .1465, -.0945, .005, .0045], [s * .05, .1385, -.0795, .002, .002]], 0x8b8379, 3, 3, { ref: [0, 1, 0] }));
        H.push(orb([.009, .029, .018], 0xd08a72, 6, 3, [s * .078, .108, .006], [.12, s * -.35, 0]));
      }
    }
    // straw hat: oval crown with a pinch, floppy brim with a lighter edge
    const n2 = q(18, 9), hat = [], P = (r, y, w) => [Math.cos(w) * r * .93, y, -Math.sin(w) * r * 1.06], loop = f => Array.from({ length: n2 }, (_, j) => f(j / n2 * TAU));
    const brim = (t, w, o = 0) => { const r = lerp(.086, .2, t), p = P(r, 0, w); p[1] = o - .034 * t ** 1.6 * (.75 - .75 * Math.sin(w)) + .007 * t * Math.sin(w * 3 + .8) + .01 * t * t * Math.abs(Math.cos(w)) + .004 * t; return p; };
    const crown = [[.086, 0], [.087, .036], [.083, .068], [.074, .094], [.05, .105]].filter((_, i) => !far || i !== 2).map(([r, y]) => loop(w => P(r, y + (y > .09 ? -.008 * Math.sin(w) ** 2 : 0), w))); crown.push(crown.at(-1).map(() => [0, far ? .1 : .096, 0]));
    const BR = far ? [1, 0] : [1, .93, .48, 0], top = skin([...BR.map(t => loop(w => brim(t, w))), ...crown.slice(1)], STRAW, { closeU: true });
    hat.push(faces(top, (x, y, z) => { const r = Math.hypot(x / .93, z / 1.06); if (y > -.002 && y < .037 && r < .09) return 0x23406e; const i = far ? 0 : r > .19 ? 3 : r > .14 || (r < .09 && y < .07) ? 1 : 0; return [STRAW, 0xcbad72, STRAW, 0xb8965a][i]; }));
    hat.push(skin([loop(w => P(.05, -.006, w)), loop(w => brim(1, w, -.004))], 0xa3854f, { closeU: true }));
    H.push(...put(hat, { at: [0, .172, .004], rot: [.1, 0, -.05] })); }

  // ================================================================ arms, hanging down -y from the shoulder and from the elbow
  const sleeve = s => { const L = loft([[0, .034, 0, .024, .03], [0, .016, 0, .048, .055], [0, -.036, 0, .063, .068], [0, -.12, 0, .063, .067], [0, -.228, 0, .066, .07]].reverse(), { warp: far ? null : (p, u, w) => { const f = .003 * Math.sin(u * 24 + w * 2); p.x += Math.cos(w) * f; p.z -= Math.sin(w) * f; } }), o = [L.mesh(SHIRT, q(9, 5), q(4, 2)), sweep([[0, -UP, 0, .038, .04], [0, -.2, 0, .042, .044]], SKIN, q(7, 4), 1, { cap: false })]; if (!far) { [[.24, .5], [.27, 2.6], [.3, 4.6], [.6, 1.9]].forEach(([u, w], i) => o.push(bloom(L, u, w, 1, .11, .5, i * 1.7, [CORAL, CREAM, GOLD][(i + (s > 0)) % 3]))); o.push(sheet((a, b) => L.at(b * .09, a * TAU, .0035), 9, 1, 0x2b9aa1)); } return o; };
  const fore = () => sweep([[0, -LO - .012, 0, .0235, .029], [0, -LO + .03, 0, .026, .031], [0, -LO * .6, 0, .036, .038], [0, -LO * .25, 0, .043, .044], [0, .0, 0, .042, .044], [0, .028, 0, .034, .036], [0, .044, 0, .016, .017]], SKIN, q(8, 4), q(5, 2));
  const finger = (pts, r, i = 0, n = 3) => sweep(pts.map((p, j) => [...p, r * (j === pts.length - 1 ? .75 : 1)]), i & 1 ? 0xd9a486 : 0xcd9577, 4, n, { ref: [.3, 1, .2] });

  // ---- camera, silver and black, lens to -z; his right hand is part of it
  const cam = [box(.128, .05, .04, 0x1b1c1f, 0, -.012, 0), cham(.134, .022, .044, .006, 0xb9bbbb, 0, .024, 0), lathe([[.036, 0], [.036, .014], [.034, .06], [.025, .064]].slice(0, q(4, 3)), 0x191a1c, q(12, 6), 0, -.007, -.018, -X)], hand = [];
  if (!far) cam.push(cham(.134, .01, .044, .003, 0x9fa1a2, 0, -.041, 0), k.prism([[-.026, .018], [.026, .018], [.018, -.026], [-.018, -.026]].reverse(), .03, .054, 0xb0b2b3), cham(.03, .016, .012, .004, 0x111214, 0, .043, .02), lathe([[.0365, .0], [.0365, .005]], 0xc6c8c8, 11, 0, -.007, -.058, -X), lathe([[.011, 0], [.011, .009], [0, .009]], 0x8d8f91, 6, -.045, .034, .002), lathe([[.008, 0], [.008, .008], [0, .008]], 0x33363a, 5, .045, .034, -.006), box(.062, .036, .003, 0x27465e, -.012, -.012, .021), box(.02, .011, .003, 0xf2efe4, 0, .042, -.0275));
  if (far) hand.push(orb([.028, .045, .035], SKIN, 5, 3, [.085, -.02, .01]));
  else {
    hand.push(sweep([[...WR, .024, .021], [.104, -.045, .04, .026, .02], [.094, -.012, .016, .031, .018], [.086, .014, -.004, .025, .015]], SKIN, 7, 3, { ref: [.35, 0, 1] }));
    for (let i = 0; i < 3; i++) { const y = .006 - i * .0195; hand.push(finger([[.09, y, -.008], [.087, y, -.032], [.062, y - .001, -.036], [.047, y - .002, -.031]], .0098 - (i === 2) * .001, i)); }
    hand.push(finger([[.094, .012, .0], [.088, .038, -.004], [.066, .05, -.006], [.046, .046, -.006]], .009, 1), finger([[.102, -.03, .036], [.085, -.004, .036], [.06, .012, .031]], .0105, 0));
  }
  const lens = lathe([[0, .062], [.0265, .055]].reverse(), 0x24324a, q(12, 6), 0, -.007, -.018, -X);
  const star = []; for (let i = 0; i < 2; i++) star.push(put(lathe([[.02, 0], [.0, .12]], 0xffffff, 4), { at: [0, 0, 0], rot: [0, 0, i * Math.PI + .3] }), put(lathe([[.014, 0], [.0, .085]], 0xffffff, 4), { rot: [0, 0, i * Math.PI + .3 + X] })); star.push(orb([.034, .034, .016], 0xffffff, 6, 3));

  // ---- strap: unit length down -y, sag of 1 along +z; stretched to fit in animate
  const strap = [-1, 1].map(s => sweep([0, .2, .4, .6, .8, 1].map(u => [s * lerp(NS[0], .067, u), -u, 4 * u * (1 - u), .0095, .001]), 0x24262a, 3, q(6, 2), { cap: false }));

  // ---- map, gripped at the middle of its lower edge; cover to -z, streets towards the reader
  const MW = .37, MH = .27, N = q(4, 2), rowsN = q(2, 1), leafAt = (u, v, o) => { const f = u * 4, z = (far ? 0 : (Math.abs((f % 2) - 1) - .5) * -.03); return [(u - .5) * MW, -.012 + v * MH, z - .05 * v * v * (.4 + Math.abs(u - .5)) + o]; };
  const page = back => { const P = [], UV = []; for (let i = 0; i < rowsN; i++) for (let j = 0; j < N; j++) for (const [a, b] of [[j, i], [j + 1, i], [j, i + 1], [j + 1, i], [j + 1, i + 1], [j, i + 1]]) { const u = a / N, v = b / rowsN; P.push(...leafAt(back ? 1 - u : u, v, back ? -.0008 : .0008)); UV.push((back ? 0 : .5) + u * .5, v); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.computeVertexNormals(); return paint(g, 0xffffff); };
  const mhand = far ? [orb([.036, .045, .026], SKIN, 5, 3, [0, -.045, .0])] : [sweep([[...WL, .024, .02], [0, -.075, .017, .031, .019], [0, -.04, .01, .037, .0175], [0, -.014, .002, .035, .012]], SKIN, 7, 3), ...[0, 1, 2, 3].map(i => finger([[-.028 + i * .019, -.03, -.004], [-.028 + i * .019, -.006, -.024], [-.027 + i * .0185, .03, -.025], [-.026 + i * .018, .046 + (i === 1 || i === 2) * .008, -.021]], .0093, i, 2)), finger([[.03, -.055, .022], [.026, -.02, .03], [.012, .016, .026]], .0108, 1, 2)];

  // ================================================================ movement
  const S = (a, b, x) => { const f = clamp((x - a) / (b - a), 0, 1); return f * f * (3 - 2 * f); }, D = V(0, -1, 0), v1 = V(), v2 = V(), v3 = V(), v4 = V(), wr = V(), E = new THREE.Euler();
  const aim = (o, from, to) => { o.position.copy(from); v4.copy(to).sub(from).normalize(); o.quaternion.setFromUnitVectors(D, v4); };
  const arm = (J, up, lo, s, wrist, px, py, pz) => { v1.set(s * SHO[0], SHO[1], SHO[2]); v2.copy(wrist).sub(v1); const d = clamp(v2.length(), .06, UP + LO - .002); v2.normalize(); const a = (UP * UP - LO * LO + d * d) / (2 * d), h = Math.sqrt(Math.max(0, UP * UP - a * a)); v3.set(px, py, pz); v3.addScaledVector(v2, -v3.dot(v2)).normalize(); v3.multiplyScalar(h).addScaledVector(v2, a).add(v1); aim(up, v1, v3); v1.copy(v3); aim(lo, v1, wrist); };
  const animate = (J, t) => {
    const n = Math.floor(t / 9), c = t - n * 9, up = S(0, .85, c) * (1 - S(2.8, 3.6, c)), scr = S(2.9, 3.7, c) * (1 - S(5.1, 5.8, c)), map = S(5.2, 6.1, c) * (1 - S(8.25, 9, c)), look = S(6.9, 7.3, c) * (1 - S(8.1, 8.6, c)), br = Math.sin(t * 1.4) * .006;
    const yaw = Math.sin(n * 2.4 + .6) * .22, lift = .1 + .08 * Math.sin(n * 1.7);
    J.torso.rotation.set(-.015 + .075 * up - .03 * map + br, yaw * .5 * up - .06 * map, .02 * Math.sin(t * .45));
    J.head.rotation.set(lift * up - .42 * scr - .34 * map * (1 - look) + .1 * look, yaw * .5 * up + .26 * map * (1 - look) - .5 * look * Math.sin(n * 2 + 1), -.03 * up + .05 * look);
    // the camera: at the chest, up to the eye with the head, or held off to see the screen
    v1.set(.022, 1.225 - HIP, -.262).lerp(v2.set(.02, 1.33 - HIP, -.27), scr); v2.set(.018, .108, -.165).applyEuler(J.head.rotation); v2.x += NECK[0]; v2.y += NECK[1]; v2.z += NECK[2];
    J.cam.position.copy(v1).lerp(v2, up); J.cam.position.z -= .09 * Math.sin(up * Math.PI) * (up < 1 ? 1 : 0); J.cam.rotation.set(lerp(-.34 - .12 * scr, J.head.rotation.x, up), J.head.rotation.y * up, lerp(.06, J.head.rotation.z, up));
    const f = clamp(1 - Math.abs(c - 1.98) / .09, 0, 1); J.flash.scale.setScalar(.001 + f);
    wr.set(...WR).applyEuler(J.cam.rotation).add(J.cam.position); arm(J, J.upR, J.loR, 1, wr, .8, -1.5, .3);
    v1.set(...NS); v1.x = 0; v2.set(0, .024, .0).applyEuler(J.cam.rotation).add(J.cam.position); const L = v1.distanceTo(v2); aim(J.strap, v1, v2); J.strap.scale.set(1, L, Math.sqrt(.375 * L * Math.max(0, .33 - L)) + .002);
    // the map: down by his side, or up to be frowned at
    J.map.position.set(lerp(-.335, -.17, map), lerp(1.075, 1.17, map) - HIP, lerp(-.27, -.36, map) - .05 * Math.sin(map * Math.PI)); J.map.rotation.set(lerp(-.42, -.5, map) + .015 * Math.sin(t * 2.3), lerp(.3, .12, map), lerp(.72, .04, map) + .02 * Math.sin(t * 1.7));
    wr.set(...WL).applyEuler(J.map.rotation).add(J.map.position); arm(J, J.upL, J.loL, -1, wr, -.7, -.8, .75);
  };

  const all = (a, b) => far ? { matte: [a, b] } : { cloth: a, matte: b };
  return {
    parts: { matte: legs },
    joints: {
      torso: { at: [0, HIP, 0], parts: all(cl, mt) }, head: { at: NECK, parent: 'torso', parts: { matte: H } },
      upR: { at: [SHO[0], SHO[1], SHO[2]], parent: 'torso', parts: { cloth: sleeve(1) } }, loR: { parent: 'torso', parts: { matte: fore() } },
      upL: { at: [-SHO[0], SHO[1], SHO[2]], parent: 'torso', parts: { cloth: sleeve(-1) } }, loL: { parent: 'torso', parts: { matte: fore() } },
      cam: { parent: 'torso', parts: far ? { matte: [cam, hand] } : { matte: [cam, hand], glass: lens } }, flash: { at: [0, .045, -.05], parent: 'cam', parts: { signal: star } },
      strap: { parent: 'torso', parts: { matte: strap } },
      map: { parent: 'torso', parts: { matte: mhand }, extra: [k.decal(k.merge([page(true), page(false)]), 1024, 384, art, { key: 'tourist-map', rough: .8 })] },
    },
    animate,
  };
}

// left half: the cover, seen by everyone else; right half: the streets, seen by him
function art(c, W, H) {
  const h = W / 2, F = (px, w = 700) => `${w} ${px}px Cabin, 'Gill Sans', 'Gill Sans MT', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ece6d6'; c.fillRect(0, 0, W, H); c.fillStyle = '#b3242c'; c.fillRect(0, 0, h, 172); c.fillStyle = '#f6f1e4'; c.font = F(124); c.fillText('LONDON', h / 2, 82, h - 40); c.font = F(30, 600); c.fillText('300 SIGHTS IN ONE DAY', h / 2, 150, h - 60);
  c.fillStyle = '#a9cbd6'; c.fillRect(0, 172, h, 150); c.fillStyle = '#24406e'; const b = (x, y, w, t) => c.fillRect(x, y, w, t), p = L => { c.beginPath(); L.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); };
  b(56, 214, 26, 108); p([[52, 214], [69, 180], [86, 214]]); c.fillStyle = '#f6f1e4'; c.beginPath(); c.arc(69, 228, 9, 0, 7); c.fill(); c.fillStyle = '#24406e'; b(82, 278, 76, 44); for (let i = 0; i < 6; i++) b(86 + i * 12, 270, 5, 10);
  c.lineWidth = 5; c.strokeStyle = '#24406e'; c.beginPath(); c.arc(214, 262, 48, 0, 7); c.stroke(); c.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; c.beginPath(); c.moveTo(214, 262); c.lineTo(214 + Math.cos(a) * 48, 262 + Math.sin(a) * 48); c.stroke(); } p([[196, 322], [214, 262], [232, 322]]);
  for (const x of [300, 384]) { b(x, 212, 28, 110); p([[x - 3, 212], [x + 14, 184], [x + 31, 212]]); } b(268, 292, 176, 12); b(326, 222, 60, 7); c.lineWidth = 5; for (const [x, s] of [[300, -1], [412, 1]]) { c.beginPath(); c.moveTo(x, 220); c.quadraticCurveTo(x + s * 14, 280, x + s * 44, 292); c.stroke(); }
  p([[462, 322], [476, 184], [490, 322]]); c.fillStyle = '#24406e'; c.fillRect(0, 322, h, 62); c.fillStyle = '#e8b84a'; c.font = F(34); c.fillText('POCKET MAP', h / 2, 354, h - 50);
  c.save(); c.beginPath(); c.rect(h, 0, h, H); c.clip(); c.translate(h, 0); c.fillStyle = '#efe8d4'; c.fillRect(0, 0, h, H); c.fillStyle = '#b9cf9c'; for (const [x, y, w, t] of [[20, 120, 110, 70], [150, 190, 90, 34], [60, 20, 90, 60], [400, 300, 70, 50]]) c.fillRect(x, y, w, t);
  c.strokeStyle = '#d2c7aa'; c.lineWidth = 3; for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(i * 21, -10); c.lineTo(i * 21 + (i % 5 - 2) * 26, H); c.stroke(); } for (let i = 0; i < 18; i++) { c.beginPath(); c.moveTo(0, i * 23); c.lineTo(h, i * 23 + (i % 4 - 1.5) * 24); c.stroke(); }
  c.strokeStyle = '#e3a84c'; c.lineWidth = 7; for (const L of [[0, 100, 512, 70], [130, 0, 220, 384], [330, 0, 390, 384], [0, 250, 300, 160]]) { c.beginPath(); c.moveTo(L[0], L[1]); c.lineTo(L[2], L[3]); c.stroke(); }
  c.strokeStyle = '#7fb3cf'; c.lineWidth = 30; c.beginPath(); c.moveTo(-20, 350); c.bezierCurveTo(120, 370, 250, 390, 262, 280); c.bezierCurveTo(270, 170, 330, 200, 400, 215); c.bezierCurveTo(460, 228, 480, 200, 540, 205); c.stroke();
  c.fillStyle = '#c0272d'; for (const [x, y] of [[245, 250], [250, 130], [380, 170], [440, 190], [90, 150], [190, 90]]) { c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); } c.strokeStyle = '#c0272d'; c.lineWidth = 6; c.beginPath(); c.arc(245, 130, 34, 0, 7); c.stroke(); c.fillStyle = '#24406e'; c.font = F(26); c.fillText('WHERE ARE WE?', 330, 40); c.restore();
  c.strokeStyle = 'rgba(60,50,30,.22)'; c.lineWidth = 3; for (let i = 1; i < 8; i++) if (i !== 4) { c.beginPath(); c.moveTo(i * W / 8, 0); c.lineTo(i * W / 8, H); c.stroke(); } for (const y of [H / 3, H * 2 / 3]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
}
