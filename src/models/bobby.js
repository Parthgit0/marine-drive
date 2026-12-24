// A police constable on his beat, front to -z. The body is stacked from the ground up (feet, shins, thighs, trunk), so
// rocking on the heels and the knees-bend need no solving; the arms are two-bone chains aimed at a wrist target.
// State: direct 0..1 (stop hand and beckoning), salute 0..1, look (head turn in radians, + to his left), calm 1 = stand still.
export const meta = {
  id: 'bobby', name: 'Bobby on the beat',
  about: 'Named after Sir Robert Peel, who founded the Metropolitan Police in 1829. The helmet replaced a top hat in the 1860s.',
  kind: 'person', demo: { look: -.35 },
};
const NAVY = 0x262d40, TROU = 0x232837, HELM = 0x171b27, BLK = 0x15171a, SKIN = 0xd49a7a, HAIR = 0x7a4324, SHIRT = 0xe9ebe8, SILVER = 0xd5d9dc;
const UP = .285, FORE = .26, TAU = Math.PI * 2, X = Math.PI / 2;
const SH = [.17, 1.39, .012], HIP = .93, KNEE = .49, ANK = .09, NECK = [0, 1.542, .002];

export function build(k, detail) {
  const { THREE, skin, rod, paint, clamp, lerp, put, shade, tube, lathe } = k, far = detail > 0, q = (a, b) => far ? b : a, V = (...a) => new THREE.Vector3(...a);
  const pw = (v, p) => Math.sign(v) * Math.abs(v) ** p;
  // stack of level rings, bottom to top: [y, half width, z front, z back, x, z of the widest point, squareness]
  const ringAt = (r, w) => { const [y, hw, f, b, x = 0, c = (f + b) / 2, e = 2] = r, C = pw(Math.cos(w), 2 / e), S = pw(Math.sin(w), 2 / e); return [x + C * hw, y, S > 0 ? c + S * (f - c) : c - S * (b - c)]; };
  const stack = (R, hex, n, { warp, cap = 3 } = {}) => { const rows = R.map(r => Array.from({ length: n }, (_, j) => { const w = (j + .5) / n * TAU, p = ringAt(r, w); if (warp && !far) warp(p, w); return p; })), mid = a => { const m = a.reduce((s, p) => s.map((v, i) => v + p[i] / n), [0, 0, 0]); return a.map(() => m); }; if (cap & 1) rows.unshift(mid(rows[0])); if (cap & 2) rows.push(mid(rows.at(-1))); return skin(rows, hex, { closeU: true }); };
  // caps and poles leave triangles of no area behind: drop them
  const lean = g => { const P = g.attributes.position, a = V(), b = V(), c = V(), keep = []; for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); c.fromBufferAttribute(P, i + 2).sub(a); if (b.cross(c).length() > 1e-9) keep.push(i, i + 1, i + 2); } if (keep.length === P.count) return g; const o = new THREE.BufferGeometry(); for (const [n, t] of Object.entries(g.attributes)) { const s = t.itemSize, A = new Float32Array(keep.length * s); keep.forEach((v, i) => { for (let j = 0; j < s; j++) A[i * s + j] = t.array[v * s + j]; }); o.setAttribute(n, new THREE.BufferAttribute(A, s)); } return o; };
  const tidy = J => { for (const j of Object.values(J)) for (const n in j.parts || {}) j.parts[n] = [j.parts[n]].flat(4).filter(Boolean).map(lean); return J; };
  const orb = (r, hex, a, b, at, rot = [0, 0, 0]) => put(paint(new THREE.SphereGeometry(1, a, b), hex), { at, rot, scale: r });
  const cham = (w, h, d, c, hex, ...p) => { const a = w / 2, b = h / 2, L = [[a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c], [-a + c, -b], [a - c, -b]], g = new THREE.ExtrudeGeometry(new THREE.Shape(L.map(v => new THREE.Vector2(...v))), { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return paint(g, hex, ...p); };
  const drop = (g, y, z = 0) => put([g].flat(3).filter(Boolean), { at: [0, -y, -z] }), two = f => [1, -1].map(f);
  const fold = (amp, fr, y0, wd) => (p, w) => { const f = amp * Math.sin(p[1] * fr + Math.cos(w) * 2.2 + Math.sin(w)) * Math.exp(-(((p[1] - y0) / wd) ** 2)); p[0] += Math.cos(w) * f; p[2] -= Math.sin(w) * f; };

  // ---- boots, bulled to a shine
  const boots = two(s => put([
    stack([[0, .043, -.2, .073, 0, -.09, 2.5], [.02, .046, -.205, .076, 0, -.09, 2.5], [.024, .041, -.198, .07, 0, -.09, 2.4], [.05, .041, -.193, .07, 0, -.09, 2.3], [.068, .036, -.165, .068, 0, -.07], [.085, .034, -.105, .064, 0, -.03], [.105, .036, -.065, .06], [.16, .042, -.052, .058]].filter((_, i) => !far || [0, 3, 5, 7].includes(i)), 0x101114, q(10, 6)),
    far ? null : [0, 1].map(i => k.box(.034, .005, .006, 0x33363c, 0, .086 + i * .015, -.106 + i * .022, -.75)),
  ].flat().filter(Boolean), { at: [s * .125, 0, 0], rot: [0, -s * .27, 0] }));

  // ---- trousers, with an ironed crease down the front
  const crease = (p, w) => { const d = Math.abs(w - X); if (d < .4) p[2] -= .005; };
  const shins = two(s => stack([[.062, .057, -.078, .067, s * .127], [.075, .059, -.08, .069, s * .127], [.15, .056, -.066, .066, s * .125], [.26, .06, -.06, .074, s * .119], [.38, .063, -.066, .072, s * .113], [.47, .065, -.071, .066, s * .109], [.53, .052, -.054, .05, s * .107]].filter((_, i) => !far || i % 2 === 0), TROU, q(8, 5), { warp: (p, w) => { crease(p, w); fold(.0045, 75, .13, .07)(p, w); } }));
  const thighs = two(s => stack([[.44, .06, -.066, .06, s * .11], [.49, .0665, -.0725, .067, s * .108], [.62, .074, -.08, .076, s * .101], [.75, .084, -.092, .09, s * .096], [.87, .09, -.1, .104, s * .09], [.95, .06, -.06, .07, s * .085]].filter((_, i) => !far || i % 2 === 0), TROU, q(8, 5), { warp: (p, w) => { crease(p, w); fold(.003, 60, .57, .05)(p, w); } }));

  // ---- trunk: seat, belt, vest
  const cloth = [], matte = [], metal = [];
  cloth.push(stack([[.82, .12, -.05, .06, 0, .01], [.865, .163, -.098, .104], [.91, .18, -.132, .128, 0, 0, 2.3], [1.0, .178, -.138, .118, 0, 0, 2.3]], TROU, q(16, 8), { cap: 1 }));
  const belt = o => [.928, .985].map(y => [y, .183 + o, -.139 - o, .13 + o, 0, 0, 2.3]);
  matte.push(stack([[.928, .175, -.13, .12, 0, 0, 2.3], ...belt(.004), [.985, .17, -.13, .11, 0, 0, 2.3]], BLK, q(18, 8), { cap: 0 }));
  // the vest: rings up to the armpit, then front and back rise to meet along the shoulder line
  const N = q(22, 10), RV = [[1.0, .183, -.146, .126], [.985, .194, -.16, .138], [1.05, .192, -.164, .134], [1.17, .196, -.162, .134], [1.31, .2, -.153, .14], [1.385, .191, -.138, .136]].filter((_, i) => !far || i !== 3 && i !== 4).map(r => [...r, 0, 0, 2.45]), last = RV.at(-1), sy = x => 1.502 - Math.max(0, Math.abs(x) - .055) * .47;
  const ang = []; { const M = 720, L = [0]; let o = ringAt(last, 0); for (let i = 1; i <= M; i++) { const p = ringAt(last, i / M * TAU); L.push(L[i - 1] + Math.hypot(p[0] - o[0], p[2] - o[2])); o = p; } for (let j = 0, i = 0; j < N; j++) { while (L[i] < L[M] * j / N) i++; ang.push(i / M * TAU); } }
  const rows = RV.map(r => ang.map(w => { const p = ringAt(r, w); if (!far && r[0] > .99 && r[0] < 1.35) { const f = .0035 * Math.sin(w * 5 + r[0] * 30); p[0] += Math.cos(w) * f; p[2] -= Math.sin(w) * f; } return p; })), vs = RV.map(r => Math.max(0, r[0] - .985) / .53);
  for (const t of q([.35, .68, .9, 1], [.6, 1])) { rows.push(ang.map(w => { const p = ringAt(last, w); return [p[0], lerp(1.385, sy(p[0]), t) - (t === 1 && Math.abs(p[0]) < .085 ? .035 : 0), lerp(.012, p[2], Math.sqrt(Math.max(0, 1 - t ** 2.4)))]; })); vs.push((.4 + .13 * t) / .53); }
  const vest = skin(rows, 0xffffff, { closeU: true }), uv = []; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < N; j++) for (const [a, b] of [[j, i], [j + 1, i], [j, i + 1], [j + 1, i], [j + 1, i + 1], [j, i + 1]]) uv.push(a / N, vs[b]); vest.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  // neck, collar, tie
  matte.push(stack([[1.47, .062, -.05, .066], [1.53, .056, -.05, .064], [1.6, .054, -.045, .066]], SKIN, q(8, 6), { cap: 0 }));
  if (!far) {
    matte.push(stack([[1.455, .083, -.07, .086], [1.54, .063, -.062, .073], [1.541, .058, -.056, .068]], SHIRT, 12, { cap: 0 }));
    for (const s of [1, -1]) { const P = [[s * .006, 1.538, -.066], [s * .05, 1.543, -.044], [s * .062, 1.492, -.083], [s * .034, 1.474, -.104]], o = s > 0 ? P : [P[1], P[0], P[3], P[2]]; matte.push(skin([[o[3], o[2]].reverse(), [o[0], o[1]].reverse()].map(r => r.reverse()), SHIRT), skin([[o[2], o[3]], [o[1], o[0]]], SHIRT)); }
    matte.push(stack([[1.482, .011, -.108, -.07], [1.5, .0175, -.1, -.06], [1.524, .019, -.086, -.05], [1.532, .012, -.078, -.05]], 0x121317, 6));
    // radio on the left breast, lead to the shoulder, camera on the right
    const on = (g, x, y, z, ry, rx = 0) => put([g].flat(), { at: [x, y, z], rot: [rx, ry, 0] });
    matte.push(...on([cham(.058, .115, .034, .008, 0x1b1d21), cham(.044, .034, .006, .004, 0x3c4a4c, 0, .026, -.019), cham(.04, .03, .005, .004, 0x2c2f34, 0, -.02, -.019), rod([-.016, .05, 0], [-.016, .145, .004], .0075, 0x101113, .005, 5), rod([.014, .05, 0], [.014, .072, 0], .008, 0x33363b, .008, 6)], -.105, 1.285, -.163, .22, -.06));
    matte.push(tube([[-.095, 1.325, -.17], [-.07, 1.365, -.162], [-.082, 1.41, -.128], [-.112, 1.45, -.085]], .0042, 0x0e0f11, 8, 3), ...on([cham(.038, .054, .022, .008, 0x1c1e22)], -.118, 1.452, -.075, .15, .85));
    matte.push(...on([cham(.05, .072, .024, .007, 0x202328), put(lathe([[0, 0], [.013, 0], [.013, .006], [0, .004]], 0x08090b, 7), { at: [0, .014, -.012], rot: [-X, 0, 0] })], .1, 1.232, -.168, -.22));
    metal.push(...on([cham(.012, .012, .004, .003, 0xc23a30, 0, -.018, -.013)], .1, 1.232, -.168, -.22));
    // belt kit: buckle, cuffs, baton, torch, pouches
    metal.push(cham(.05, .045, .008, .008, SILVER, 0, .957, -.146)); 
    matte.push(cham(.034, .026, .004, .004, BLK, 0, .957, -.151));
    for (const [x, z, ry, w, h] of [[.1, -.138, -.35, .055, .085], [-.105, -.137, .35, .06, .075], [-.183, -.03, 1.4, .05, .1]]) matte.push(...on([cham(w, h, .036, .008, 0x1d1f23), cham(w + .004, h * .4, .042, .006, 0x26292e, 0, h * .31, 0)], x, .94, z, ry));
    matte.push(rod([.2, .72, -.035], [.193, 1.0, -.025], .0125, 0x0d0e10, .0155, 6), rod([.1935, .93, -.026], [.193, .985, -.025], .021, 0x24272b, .021, 6));
    for (const [y, r] of [[.905, .2], [.875, .9]]) metal.push(put(paint(new THREE.TorusGeometry(.026, .005, 3, 11), 0xb9bec2), { at: [.165, y, -.112], rot: [0, -.95, r] }));
  } else matte.push(k.box(.056, .12, .036, BLK, -.105, 1.285, -.163, 0, .22), rod([-.12, 1.34, -.16], [-.12, 1.43, -.155], .007, BLK, .006, 3), stack([[1.455, .083, -.075, .086], [1.54, .064, -.063, .074]], SHIRT, 7, { cap: 0 }));

  // ---- arms. Local frame: bone along -y, palm (and inside of the elbow) to -z, thumb outwards
  const upper = stack([[-.325, .026, -.03, .026], [-.29, .048, -.05, .048], [-.19, .053, -.056, .054], [-.09, .058, -.062, .06], [-.01, .062, -.066, .066], [.028, .05, -.054, .055], [.046, .024, -.027, .029]].filter((_, i) => !far || i % 2 === 0), NAVY, q(8, 5), { warp: fold(.0045, 70, -.24, .09) });
  const fore = s => {
    const g = [stack([[-FORE - .004, .032, -.03, .03], [-FORE, .038, -.036, .035], [-.2, .041, -.041, .04], [-.1, .048, -.05, .048], [0, .05, -.052, .05], [.036, .03, -.034, .03]].filter((_, i) => !far || i !== 0 && i !== 2), NAVY, q(8, 5), { warp: fold(.004, 80, -.05, .08) })];
    if (far) return [...g, stack([[-.44, .025, -.02, .006], [-.35, .043, -.016, .014], [-.255, .026, -.02, .02]], SKIN, 5)];
    g.push(stack([[-.274, .03, -.026, .026], [-.255, .031, -.027, .027]], SHIRT, 8, { cap: 1 }));
    const H = [stack([[-.362, .034, -.018, .008, .001], [-.352, .042, -.018, .014, .001], [-.325, .043, -.018, .016, .003], [-.295, .034, -.018, .017, .002], [-.265, .025, -.018, .018]], SKIN, 7)];
    [[.032, .072, .0098], [.0108, .081, .0102], [-.0105, .076, .0099], [-.031, .06, .0087]].forEach(([x, l, r], i) => H.push(put(stack([[-l, r * .55, -r * .7 - .016, r * .5 - .016], [-l * .9, r * .9, -r - .013, r * .85 - .013], [-l * .48, r, -r - .003, r - .003], [.012, r, -r, r]], new THREE.Color(SKIN).multiplyScalar(.95 + (i & 1) * .07).getHex(), 4, { cap: 1 }), { at: [x * .98, -.352, -.003], rot: [0, 0, x * .9] })));
    H.push(put(stack([[-.068, .006, -.007, .006], [-.058, .0105, -.012, .009], [-.03, .0115, -.012, .011], [.012, .014, -.014, .012]], SKIN, 5, { cap: 1 }), { at: [.034, -.303, -.008], rot: [.15, 0, .5] }));
    return [...g, ...put(H, { scale: [s, 1, 1] })];
  };

  // ---- head: y from under the chin
  const F = [], HM = [];
  { const R = [[-.004, .02, -.07, -.03], [.004, .034, -.09, -.01], [.026, .054, -.0985, .035], [.052, .065, -.0975, .068], [.08, .0715, -.095, .086], [.105, .0745, -.091, .095], [.122, .0755, -.089, .097], [.14, .0765, -.0955, .099], [.175, .076, -.09, .098]].filter((_, i) => !far || [1, 3, 6, 8].includes(i)).map(r => [...r, 0, -.005, 2.25]), hair = (x, y, z) => y > .05 && (z > .018 + (y < .085 ? .02 : 0) || (y > .13 && Math.abs(x) > .06 && z > -.02));
    const g = stack(R, SKIN, q(15, 8), { cap: 1 }), p = g.attributes.position, c = g.attributes.color, C = new THREE.Color();
    if (!far) shade(g, (x, y, z, c) => { const d = Math.hypot((Math.abs(x) - .046) / .024, (y - .072) / .02); if (z < 0) c.lerp(C.set(0xd46a55), .55 * Math.exp(-d * d)); });
    for (let i = 0; i < p.count; i += 3) { let x = 0, y = 0, z = 0; for (let j = 0; j < 3; j++) { x += p.getX(i + j) / 3; y += p.getY(i + j) / 3; z += p.getZ(i + j) / 3; } if (hair(x, y, z)) { C.set(HAIR); for (let j = 0; j < 3; j++) C.toArray(c.array, (i + j) * 3); } } F.push(g);
    if (!far) {
      F.push(stack([[.074, .010, -.1, -.08], [.08, .0155, -.114, -.08], [.0885, .0155, -.12, -.08], [.098, .0115, -.112, -.08], [.115, .008, -.1, -.08], [.13, .0085, -.096, -.08]], 0xd8957a, 8)); // nose
      for (const s of [1, -1]) {
        F.push(orb([.0135, .0088, .008], 0xe8e4da, 6, 4, [s * .031, .1095, -.0828]), orb([.0064, .0072, .004], 0x2c4a5e, 6, 3, [s * .0305, .1095, -.0892]), orb([.0032, .0036, .002], 0x0a0a0c, 4, 2, [s * .0305, .1098, -.0926]));
        F.push(orb([.0158, .0062, .0095], 0xc98a6c, 6, 3, [s * .031, .1178, -.0835], [0, 0, -s * .1]), orb([.0175, .0046, .006], HAIR, 5, 3, [s * .032, .1318, -.0935], [0, s * -.25, -s * .16]));
        F.push(orb([.0205, .0085, .009], HAIR, 7, 4, [s * .016, .0655, -.1005], [0, -s * .28, -s * .2]), orb([.0115, .0042, .005], HAIR, 5, 3, [s * .037, .0655, -.0905], [0, -s * .6, s * .75])); // a proper moustache
        F.push(orb([.0085, .026, .0155], 0xd58f73, 5, 4, [s * .0785, .1, .006], [.15, -s * .4, 0]));
      }
      F.push(tube([[-.03, .0575, -.0855], [-.017, .0485, -.0965], [0, .0455, -.1], [.017, .0485, -.0965], [.03, .0575, -.0855]], .0032, 0x93453c, 8, 4), orb([.016, .0125, .009], 0xdba284, 6, 3, [0, .02, -.0905]));
    } else F.push(orb([.034, .01, .012], HAIR, 5, 3, [0, .062, -.098]), orb([.012, .02, .02], SKIN, 4, 3, [0, .09, -.1]));
    // the custodian helmet: cork under navy cloth, dipping peak front and back, silver plate, rose on top
    const by = .149, n = q(16, 8), dip = (p, w) => { const S = Math.sin(w); p[1] -= .018 * S * S * clamp((.02 - (p[1] - by)) / .02 + .2, 0, 1) * (S > 0 ? 1 : 1.2); };
    const brim = [[by - .004, .068, -.08, .085], [by - .003, .112, -.158, .16], [by + .002, .1145, -.161, .163], [by + .006, .111, -.155, .158], [by + .016, .0985, -.127, .13]].filter((_, i) => !far || i !== 1 && i !== 3);
    { const g = stack(brim, HELM, n, { cap: 0, warp: dip }); shade(g, (x, y, z, c) => { if (Math.hypot(x / .113, z / .16) > .985) c.set(0x0b0c0f); }); HM.push(g); }
    const D = [[-.014, .0965, -.122, .126], [.05, .0995, -.1265, .1295], [.085, .0965, -.121, .1255], [.12, .0885, -.108, .1155], [.15, .0755, -.089, .099], [.175, .057, -.0645, .0765], [.192, .035, -.036, .0495], [.2, .014, -.01, .024]];
    HM.push(stack(D.filter((_, i) => !far || [0, 2, 4, 6].includes(i)).map(r => [by + r[0], ...r.slice(1)]), HELM, n, { cap: 2 }));
    if (!far) {
      HM.push(stack([[by + .002, .1025, -.1305, .1335], [by + .034, .1025, -.1305, .1335], [by + .036, .099, -.126, .129]], 0x0c0e14, n, { cap: 0 }));
      HM.push(tube([[.0985, by + .004, .012], [.088, .095, -.018], [.066, .03, -.05], [.03, -.004, -.082], [0, -.009, -.09], [-.03, -.004, -.082], [-.066, .03, -.05], [-.088, .095, -.018], [-.0985, by + .004, .012]], .0045, 0x0c0d0f, 14, 3));
    }
  }
  const HMet = [];
  { // plate: a faceted star, a ring, a crown; and the rose
    const bp = [0, .236, -.128], star = (n, R, r, z, hex) => { const P = []; for (let i = 0; i < n * 2; i++) { const a = i / n / 2 * TAU, b = (i + 1) / n / 2 * TAU, ra = i & 1 ? r : R, rb = i & 1 ? R : r; P.push(0, 0, z, Math.sin(a) * ra, Math.cos(a) * ra, 0, Math.sin(b) * rb, Math.cos(b) * rb, 0); } for (let i = 0; i < P.length; i += 9) for (let j = 0; j < 3; j++) { const t = P[i + 3 + j]; P[i + 3 + j] = P[i + 6 + j]; P[i + 6 + j] = t; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return paint(g, hex); };
    const B = [star(8, .037, .022, .009, 0xe2e5e8)];
    if (!far) B.push(cham(.027, .027, .004, .008, 0x23345c, 0, 0, .008), star(6, .009, .005, .0125, 0xf0f1f2), k.plate([[-.012, .034], [.012, .034], [.0165, .053], [.008, .047], [0, .058], [-.008, .047], [-.0165, .053]], .007, 0xe2e5e8, [], 0));
    HMet.push(...put(B, { at: bp, rot: [.4, Math.PI, 0] }));
    if (!far) HMet.push(put(lathe([[.021, 0], [.019, .005], [.011, .007], [.0125, .013], [.007, .02], [0, .0215]], 0xb9bec4, 8), { at: [0, .347, .007] }));
  }

  if (far) { matte.push(...cloth.splice(0)); }
  const arms = {}; two(s => { const n = s > 0 ? 'R' : 'L', sl = far ? 'matte' : 'cloth'; arms['arm' + n] = { at: [s * SH[0], SH[1] - HIP, SH[2]], parent: 'trunk', parts: { [sl]: s > 0 ? upper : k.copy(upper) } }; arms['fore' + n] = { at: [s * .25, 1.13 - HIP, .06], parent: 'trunk', parts: { [sl]: fore(s) } }; });
  const legSlot = far ? 'matte' : 'cloth', art = k.decal(vest, 1024, 512, paintVest(k), { key: 'bobby-vest', glow: .06, rough: .7 }); art.geo.translate(0, -HIP, 0);

  // ---- arm solver, in trunk space
  const a = V(), b = V(), c = V(), d = V(), e = V(), m4 = new THREE.Matrix4();
  const aim = (o, from, to, palm) => { b.subVectors(from, to).normalize(); c.copy(palm).negate(); c.addScaledVector(b, -c.dot(b)).normalize(); a.crossVectors(b, c); m4.makeBasis(a, b, c); o.quaternion.setFromRotationMatrix(m4); };
  const S0 = V(), W = V(), E = V(), pal = V(), pole = V(), v3 = V();
  const reach = (J, s, w, pl, pm) => { // w wrist, pl which way the elbow points, pm palm; x is mirrored for the left arm
    S0.set(s * SH[0], SH[1] - HIP, SH[2]); W.set(s * w[0], w[1] - HIP, w[2]); pole.set(s * pl[0], pl[1], pl[2]); pal.set(s * pm[0], pm[1], pm[2]);
    d.subVectors(W, S0); const D = Math.min(d.length(), (UP + FORE) * .998); d.normalize(); W.copy(S0).addScaledVector(d, D); const x = (UP * UP + D * D - FORE * FORE) / (2 * D), h = Math.sqrt(Math.max(0, UP * UP - x * x)); pole.addScaledVector(d, -pole.dot(d)).normalize(); E.copy(S0).addScaledVector(d, x).addScaledVector(pole, h);
    const n = s > 0 ? 'R' : 'L', A = J['arm' + n], B = J['fore' + n]; aim(A, S0, E, v3.copy(pole).negate()); B.position.copy(E); e.copy(pal); aim(B, E, W, e);
  };
  const mix = (A, B, C, t) => A.map((_, i) => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * B[i] + t * t * C[i]), ease = t => t * t * (3 - 2 * t), bump = (t, a, b, r) => ease(clamp((t - a) / r, 0, 1)) * ease(clamp((b - t) / r, 0, 1));
  const SIDE = [[.34, 1.02, -.02], [.6, -.1, .6], [-.6, 0, -.6]];

  return {
    parts: {}, extra: [],
    joints: tidy({
      feet: { at: [0, 0, 0], parts: { [far ? 'matte' : 'paint']: boots.flat() } },
      shins: { at: [0, ANK, 0], parent: 'feet', parts: { [legSlot]: drop(shins, ANK) } },
      thighs: { at: [0, KNEE - ANK, 0], parent: 'shins', parts: { [legSlot]: drop(thighs, KNEE) } },
      trunk: { at: [0, HIP - KNEE, 0], parent: 'thighs', parts: { cloth: drop(cloth, HIP), matte: drop(matte, HIP), metal: drop(metal, HIP) }, extra: [art] },
      head: { at: [NECK[0], NECK[1] - HIP, NECK[2]], parent: 'trunk', parts: { matte: [...F, ...HM, ...(far ? HMet : [])], metal: far ? [] : HMet } },
      ...arms,
    }),
    animate(J, t, s) {
      const dir = ease(clamp(s.direct ?? 0, 0, 1)), sal = ease(clamp(s.salute ?? 0, 0, 1)), live = 1 - (s.calm ?? 0), u = ((t % 19) + 19) % 19;
      // rock: up on the toes, back on the heels, then a rest; once in a while, knees bend (evenin' all)
      const dipK = Math.max(bump(u, 13.2, 15.4, .75), s.knees ?? 0) * live * (1 - dir), r = (Math.sin(t * 2.3) * bump(u, .1, 12.4, 1.2) * (1 - dir * .85)) * live, th = r > 0 ? r * .085 : r * .125, pz = th > 0 ? .06 : -.125;
      J.feet.position.set(0, pz * Math.sin(th), pz * (1 - Math.cos(th))); J.feet.rotation.x = th;
      const ka = dipK * .62, kb = Math.asin((KNEE - ANK) * Math.sin(ka) / (HIP - KNEE)), sway = -th * .62;
      J.shins.rotation.x = -ka + sway; J.thighs.rotation.x = ka + kb; J.trunk.rotation.set(-kb - th * .3, 0, 0);
      const w = .5 + .5 * Math.sin(t * 3.1), g = Math.sin(t * .37) * Math.sin(t * .23 + 1.3); // beckoning; where he is looking
      J.trunk.rotation.y = dir * .1 * Math.sin(t * .5);
      J.head.rotation.set(-.02 + dipK * .1 - th * .3, s.look ?? live * (.62 * Math.sign(g) * ease(clamp(Math.abs(g) * 2.2 - .15, 0, 1)) * (1 - dir) + dir * .5 * Math.sin(t * .5)), dipK * -.05);
      const R = Math.max(dir, sal), k1 = dir / (dir + sal || 1), T = (A, B) => A.map((v, i) => lerp(B[i], v, k1)); // right arm: stop, or a salute
      reach(J, 1, mix([.052, .985, .212], SIDE[0], T([.29, 1.585 + .008 * w, -.4], [.215, 1.675, -.1]), R), mix([.8, .1, .55], SIDE[1], T([.75, -.75, .2], [.9, -.3, .1]), R), mix([-.2, 0, 1], SIDE[2], T([0, .1, -1], [-.3, -.6, -.7]), R));
      const wv = ease(w); reach(J, -1, mix([.045, 1.0, .182], SIDE[0], [lerp(.69, .2, wv), lerp(1.33, 1.3, wv), lerp(-.14, -.4, wv)], dir), mix([.8, .1, .55], SIDE[1], [.75, -.75, .25], dir), mix([-.2, 0, 1], SIDE[2], [lerp(.1, -.35, wv), lerp(.6, .1, wv), lerp(-.8, .9, wv)], dir));
    },
  };
}

// the vest laid flat: across = once round the body from his right side by way of the front, up = hem to shoulder. 512 px = .53 m
const paintVest = k => (c, w, h) => {
  const PX = 1024 / 1.085, Y = y => h - (y - .985) / .53 * h, H = m => m / .53 * h, F = .25 * w, B = .75 * w, X = Math.PI / 2; // metres to pixels
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d9ec1e'); g.addColorStop(.7, '#d2e61a'); g.addColorStop(1, '#bccf1c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.globalAlpha = .1; for (let i = 0; i < 46; i++) { const x = k.hash(i, 1) * w, y = k.hash(i, 2) * h, l = 30 + k.hash(i, 3) * 80; c.strokeStyle = i & 1 ? '#6d7a00' : '#ffffe0'; c.lineWidth = 3 + k.hash(i, 4) * 6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l * .3, y + l * .4, x + (k.hash(i, 5) - .5) * 60, y + l); c.stroke(); } c.globalAlpha = 1;
  const silver = (x, y, a, b) => { c.fillStyle = '#c9ced1'; c.fillRect(x, y, a, b); c.fillStyle = 'rgba(255,255,255,.28)'; if (a > b) for (let i = 0; i < a; i += 7) c.fillRect(x + i, y + 2, 3, b - 4); else for (let i = 0; i < b; i += 7) c.fillRect(x + 2, y + i, a - 4, 3); c.strokeStyle = 'rgba(70,80,20,.45)'; c.lineWidth = 1.5; c.strokeRect(x, y, a, b); };
  for (const m of [F, B]) for (const s of [-1, 1]) silver(m + s * .112 * PX - .022 * PX, -4, .044 * PX, Y(1.19) + 6);
  silver(-4, Y(1.082), w + 8, H(.046)); silver(-4, Y(1.192), w + 8, H(.046));
  const n = 52, cw = w / n, ch = H(.0285); for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { c.fillStyle = (i + r) & 1 ? '#f1f3f3' : '#1c3f94'; c.fillRect(i * cw, Y(1.1425) + r * ch, cw + 1, ch + 1); }
  c.fillStyle = '#22262c'; c.fillRect(0, h - H(.009), w, H(.009)); // bound hem
  for (const x of [-.014 * PX, w / 2 + .014 * PX, w - .014 * PX]) { c.fillStyle = '#262d40'; c.beginPath(); c.ellipse(x, Y(1.41), .084 * PX, H(.115), 0, 0, 7); c.fill(); c.strokeStyle = '#22262c'; c.lineWidth = 7; c.stroke(); }
  // open neck: shirt and tie
  const nx = .066 * PX; c.fillStyle = '#1d2331'; c.beginPath(); c.moveTo(F - nx * 1.25, 0); c.lineTo(F, Y(1.335)); c.lineTo(F + nx * 1.25, 0); c.fill(); c.strokeStyle = '#22262c'; c.lineWidth = 7; c.stroke(); c.fillStyle = '#e9ebe8'; c.beginPath(); c.moveTo(F - nx * .95, 0); c.lineTo(F, Y(1.37)); c.lineTo(F + nx * .95, 0); c.fill(); c.fillStyle = '#121317'; c.beginPath(); c.moveTo(F - 9, 0); c.lineTo(F - 17, Y(1.4)); c.lineTo(F, Y(1.35)); c.lineTo(F + 17, Y(1.4)); c.lineTo(F + 9, 0); c.fill();
  c.fillStyle = '#2a2e33'; c.fillRect(F - 4, Y(1.338), 8, h); c.fillStyle = '#9aa0a4'; for (let y = Y(1.335); y < h; y += 7) c.fillRect(F - 2, y, 4, 3);
  const panel = (x, y, a, b, f) => { c.fillStyle = '#17356f'; c.beginPath(); c.roundRect(x - a / 2, y - b / 2, a, b, 6); c.fill(); c.strokeStyle = '#e8ebec'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x - a / 2 + 4, y - b / 2 + 4, a - 8, b - 8, 4); c.stroke(); c.fillStyle = '#ffffff'; c.font = `700 ${f}px Arial, Helvetica, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('POLICE', x, y + f * .05, a - 22); };
  panel(F - .097 * PX, Y(1.312), .142 * PX, H(.05), 38); panel(B, Y(1.33), .31 * PX, H(.098), 82);
};
