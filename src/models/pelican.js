// Great white pelican of St James's Park. Everything is laid out in standing-pose coordinates (y up, front -z), then moved to its joint.
export const meta = {
  id: 'pelican', name: "St James's Park pelican",
  about: "Pelicans have lived in St James's Park since 1664, when the Russian ambassador gave a pair to Charles II.",
  kind: 'animal',
  demo: { speed: 0 },
};
const WHITE = 0xeee3da, PINK = 0xefd3c8, BLACK = 0x24211f, SKIN = 0xe9a58c, LEG = 0xe58a68;
const HIP = [0, .37, 0], NECK = [0, .73, -.24], HEAD = [0, 1.375, -.27], JAW = [0, 1.372, -.385], WING = [.13, .77, -.2], LEGP = [.088, .30, .02];

export function build(k, detail) {
  const { THREE, skin, shade, put, hash, rod, tube, ball, lerp, clamp } = k, far = detail > 0, V = (...a) => new THREE.Vector3(...a);
  const C = h => new THREE.Color(h), white = C(WHITE), pink = C(PINK), cream = C(0xeec592), dusk = C(0xa99c98);
  const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  // smooth tube in the yz plane through stations [y, z, halfwidth, up, down]; "up" is the bird's back side
  const sample = (st, u) => { const f = u * (st.length - 1), i = Math.min(st.length - 2, Math.floor(f)), t = f - i, g = q => st[clamp(q, 0, st.length - 1)]; return st[0].map((_, c) => { const v = cr(g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c], t); return c > 1 ? Math.max(v, .001) : v; }); };
  const loft = (st, n, seg, hex, fx) => {
    const S = Array.from({ length: n + 1 }, (_, i) => sample(st, i / n)), rows = S.map((q, i) => {
      const a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ty = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l;
      return Array.from({ length: seg }, (_, j) => { const w = -j / seg * Math.PI * 2 + Math.PI / 2, c = Math.cos(w), s = Math.sin(w), m = fx ? fx(i / n, c, s, j) : [1, 1], r = s * (s > 0 ? q[3] : q[4]) * m[1]; return [c * q[2] * m[0], q[0] - tz * r, q[1] + ty * r]; });
    });
    const cap = q => Array.from({ length: seg }, () => [0, q[0], q[1]]); return skin([cap(S[0]), ...rows, cap(S[n])], hex, { closeU: true });
  };
  const loc = (g, at) => { const f = q => Array.isArray(q) ? q.map(f) : q.translate(-at[0], -at[1], -at[2]); return f(g); };
  // one feather: from p along d, lying on a surface of normal N, painted from root to tip
  const feather = (p, d, N, len, wid, c0, c1, o = {}) => {
    const P = V(...p), D = V(...d).normalize(), M = V(...N); M.addScaledVector(D, -M.dot(D)).normalize(); const W = D.clone().cross(M), T = o.t ?? [0, .5, .86, 1], Q = o.w ?? [.7, 1, .72, .12];
    const rows = T.map((t, i) => [-1, 0, 1].map(j => P.clone().addScaledVector(D, len * t * (j ? 1 - .06 * t : 1)).addScaledVector(W, j * wid / 2 * Q[i]).addScaledVector(M, (o.lift ?? .006) * t - (o.camber ?? .12) * wid * j * j + (o.curl ?? 0) * t * t).toArray()));
    const a = C(c0), b = C(c1), paintIt = g => { const n = g.attributes.position; for (let i = 0; i < n.count; i++) { const t = clamp(V(n.getX(i), n.getY(i), n.getZ(i)).sub(P).dot(D) / len, 0, 1); a.clone().lerp(b, ss(.1, .85, t)).toArray(g.attributes.color.array, i * 3); } return g; };
    const out = [paintIt(skin(rows, c0))]; if (o.two) out.push(paintIt(skin(rows.map(r => r.map((_, j) => r[2 - j])), c0)).translate(M.x * -.0012, M.y * -.0012, M.z * -.0012)); return out;
  };

  // ---------- body
  const BODY = [[.535, .47, .03, .040, .025], [.545, .38, .09, .145, .082], [.555, .25, .152, .208, .15], [.58, .10, .195, .238, .215], [.60, -.05, .207, .228, .235], [.63, -.18, .186, .194, .215], [.675, -.295, .135, .13, .16], [.715, -.37, .055, .06, .075]];
  const body = shade(loft(BODY, far ? 6 : 12, far ? 8 : 14, WHITE, far ? null : (u, c, s, j) => { const h = 1 + (hash(j * 3 + 1, Math.round(u * 12)) - .5) * .035; return [h, h]; }), (x, y, z, c) => {
    c.lerp(pink, ss(.68, .43, y) * .6); c.lerp(dusk, ss(.47, .34, y) * .4); c.lerp(cream, ss(-.27, -.38, z) * ss(.5, .62, y) * .4); });
  const parts = [body];
  for (const s of [-1, 1]) parts.push(shade(loft([[.50, -.01, .050, .08, .07], [.40, .0, .076, .10, .09], [.31, .018, .052, .062, .058], [.245, .036, .030, .034, .032], [.215, .042, .021, .022, .021]], far ? 2 : 6, far ? 5 : 9, WHITE).translate(s * .092, 0, 0), (x, y, z, c) => { c.lerp(pink, .5); c.lerp(dusk, ss(.42, .26, y) * .4); }));
  // tail: a short, broad fan
  const nt = far ? 3 : 8; for (let i = 0; i < nt; i++) { const a = (i / (nt - 1) - .5) * 2; parts.push(feather([a * .055, .545 - a * a * .02, .36], [a * .42, -.10 - a * a * .06, 1], [a * .35, 1, .1], .235 - Math.abs(a) * .03, far ? .15 : .058, 0xcfc2ba, i % 2 ? WHITE : 0xf2e9e2, { two: 1, lift: .004 + (i % 2) * .006, t: [0, .7, 1], w: [.6, 1, .5] })); }
  // long loose breast feathers with the yellow stain
  if (!far) for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - (r & 1); i++) {
    const n = 5 - (r & 1), a = (i - (n - 1) / 2) * .42, y = .745 - r * .058, R = .108 + r * .020, z = -.278 + r * .008; parts.push(feather([Math.sin(a) * R, y, z - Math.cos(a) * R * (1.02 - r * .02)], [Math.sin(a) * .25, -1, -.02 + r * .24], [Math.sin(a), .1, -Math.cos(a)], .10, .055, [0xecd6bd, 0xe9cda6, 0xe9d3b8][r], [0xecca97, 0xeed3a9, 0xf0e2d5][r], { lift: .010, t: [0, .55, 1], w: [.6, 1, .12] }));
  }

  // ---------- wings: a shell that hugs the body, with rows of feathers laid over it (built on the right, mirrored for the left)
  const WG = [[.695, -.29, .130, .10], [.67, -.20, .206, .165], [.645, -.05, .233, .185], [.632, .10, .220, .185], [.615, .24, .176, .155], [.595, .36, .115, .110], [.575, .47, .062, .066], [.555, .575, .018, .022]];
  const wp = (u, th, off = 0) => { const q = sample(WG.map(w => [w[0], w[1], w[2], w[3], 0]), u), a = th * Math.PI / 180, n = V(Math.sin(a) / q[2], Math.cos(a) / q[3], 0).normalize(); return V(Math.sin(a) * q[2], q[0] + Math.cos(a) * q[3], q[1]).addScaledVector(n, off); };
  const lo = u => 124 - 18 * u - 26 * ss(.25, 0, u), hi = u => 9 + 9 * ss(.2, 0, u); // bottom and top edges, degrees from the spine
  const wn = (u, th) => { const e = .02, a = wp(Math.min(1, u + e), th).sub(wp(Math.max(0, u - e), th)), b = wp(u, th + 2).sub(wp(u, th - 2)); return a.cross(b).normalize(); };
  const wingTone = (u, v) => C(BLACK).lerp(white, 1 - ss(.80, .86, v + (u - .5) * .45));
  // a covert that follows the curve of the wing: its root is tucked under the feather in front, its tip lies on the one behind
  const lying = (u, v, len, wid, off, c0, c1, o) => {
    const T = o.t ?? [0, .6, .86, 1], Q = o.w ?? [.8, 1, .82, .22], du = len / .855, a = C(c0), b = C(c1), at = (t, l) => { const q = Math.min(1, u + du * t); return wp(q, lerp(hi(q), lo(q), v + .02 * t), l); };
    const rows = T.map((t, i) => { const p = at(t, off + (t ? .003 * t : -.010)), D = at(t + .03, 0).sub(at(t - .03, 0)).normalize(), M = wn(Math.min(.97, u + du * t), lerp(hi(u), lo(u), v)), W = D.cross(M); return [-1, 0, 1].map(j => p.clone().addScaledVector(W, j * wid / 2 * Q[i]).addScaledVector(M, -.05 * wid * j * j).toArray()); });
    const g = skin(rows, c0), P = g.attributes.position; let near = V(...rows[0][1]), end = V(...rows[rows.length - 1][1]).sub(near), L = end.lengthSq();
    for (let i = 0; i < P.count; i++) a.clone().lerp(b, ss(.1, .85, V(P.getX(i), P.getY(i), P.getZ(i)).sub(near).dot(end) / L)).toArray(g.attributes.color.array, i * 3);
    return o.both ? [g, k.paint(skin(rows.map(r => [...r].reverse()), c0), 0xe6dcd4).translate(-.0005, -.0025, 0)] : g; // the top row is seen from inside as well, across the back
  };
  const buildWing = () => {
    const nu = far ? 5 : 8, nv = far ? 5 : 4, g = [], grid = off => Array.from({ length: nu + 1 }, (_, i) => { const u = i / nu; return Array.from({ length: nv + 1 }, (_, j) => wp(u, lerp(hi(u), lo(u), j / nv), j === 0 || j === nv || i === 0 || i === nu ? 0 : off).toArray()); });
    const A = grid(.012), B = grid(-.012); const top = skin(A.map(r => [...r].reverse()), WHITE), under = shade(skin(B, 0x39332f), (x, y, z, c) => c.lerp(C(0xe6dcd4), ss(-.03, .01, y - sample(WG, clamp((z + .285) / .855, 0, 1))[0])));
    const paintBy = (geo, f) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) f(p.getX(i), p.getY(i), p.getZ(i)).toArray(geo.attributes.color.array, i * 3); return geo; };
    paintBy(top, (x, y, z) => { const u = clamp((z + .285) / .855, 0, 1), q = sample(WG.map(w => [w[0], w[1], w[2], w[3], 0]), u), th = Math.atan2(x / q[2], (y - q[0]) / q[3]) * 180 / Math.PI, v = clamp((th - hi(u)) / (lo(u) - hi(u)), 0, 1); return far ? wingTone(u, v).multiplyScalar(.97) : C(v + (u - .5) * .45 > .86 ? 0x3a3532 : 0xd2c6be); });
    g.push(top, under); if (far) return g;
    // rows: [n, u from, u to, v from, v to, length, width, root, tip, offset, options]
    const rowsOf = [
      [7, .36, .74, .93, .84, .28, .054, 0x2d2927, BLACK, .012, { two: 1, t: [0, .5, .85, 1], w: [.8, 1, .8, .25] }],   // primaries and secondaries, black
      [7, .22, .66, .86, .72, .22, .058, 0x3a3432, 0x57504c, .016, { t: [0, .66, 1], w: [.8, 1, .3] }],                            // silvered secondaries
      [7, .04, .60, .80, .62, .19, .074, 0xb9aca5, 0xf1e8e1, .018, {}],                                            // greater coverts
      [8, .02, .66, .58, .44, .15, .074, 0xc4b7af, 0xf4ebe4, .022, {}],
      [7, .02, .62, .36, .30, .15, .074, 0xc8bbb3, 0xf3eae3, .026, {}],
      [6, .08, .70, .17, .13, .20, .060, 0xc6bab2, 0xf5ede7, .018, { t: [0, .66, 1], w: [.7, 1, .2], both: 1 }],                              // long scapulars along the back
    ];
    for (const [n, u0, u1, v0, v1, len, wid, c0, c1, off, o] of rowsOf) for (let i = n - 1; i >= 0; i--) {
      const f = i / (n - 1), h = hash(i, n + Math.round(v0 * 50)), u = lerp(u0, u1, f), v = lerp(v0, v1, f), th = lerp(hi(u), lo(u), v), p = wp(u, th, off), u2 = Math.min(1, u + len / .855 * .8), d = wp(u2, lerp(hi(u2), lo(u2), Math.min(1, v + .02)), off - .004).sub(p), t = C(c1).multiplyScalar(.95 + h * .08);
      g.push(o.two ? feather(p.toArray(), d.toArray(), wn(u, th).toArray(), len * (.94 + h * .12), wid * (1 - .25 * f), c0, t, { lift: .002, camber: .1, ...o }) : lying(u, v, len * (.94 + h * .12), wid * (1 - .25 * f), off, c0, t, o));
    }
    return g;
  };
  const wingR = loc(buildWing(), WING).flat(3), wingL = put(k.copy(wingR), { scale: [-1, 1, 1] });

  // ---------- neck: the S bend
  const NK = [[.68, -.16, .10, .10, .10], [.76, -.28, .116, .105, .10], [.86, -.36, .096, .088, .084], [.965, -.378, .075, .070, .068], [1.07, -.335, .061, .058, .057], [1.165, -.270, .052, .050, .050], [1.26, -.224, .047, .046, .047], [1.335, -.224, .045, .044, .046], [1.382, -.264, .044, .042, .046]];
  const neck = shade(loft(NK, far ? 7 : 14, far ? 6 : 10, WHITE, far ? null : (u, c, s, j) => { const h = 1 + (hash(j * 5 + 2, Math.round(u * 14)) - .5) * .05; return [h, h]; }), (x, y, z, c) => { c.lerp(pink, .35); c.lerp(cream, ss(.98, .78, y) * ss(-.30, -.42, z) * .55); });

  // ---------- head
  const HD = [[1.352, -.226, .030, .030, .034], [1.383, -.262, .049, .046, .054], [1.402, -.31, .057, .052, .056], [1.400, -.36, .051, .046, .046], [1.386, -.41, .035, .031, .032], [1.368, -.47, .022, .013, .018]];
  const skull = shade(loft(HD, far ? 4 : 9, far ? 6 : 12, WHITE), (x, y, z, c) => { c.lerp(pink, .3); c.lerp(C(0xe8a08c), ss(-.362, -.382, z)); });
  const headCloth = [skull], headShine = [];
  if (!far) for (let i = 0; i < 9; i++) { const a = (i % 3 - 1) * .5, r = Math.floor(i / 3); headCloth.push(feather([a * .055, 1.436 - r * .024 - Math.abs(a) * .012, -.272 + r * .022], [a * .55, -.28 - r * .32, 1], [a, 1, .35], .085 + hash(i, 4) * .035, .020, 0xe6d8cc, 0xf4e9df, { two: 1, curl: -.022, lift: .012, t: [0, .5, 1], w: [.8, 1, .08] })); }
  // bare pink face round the eye, running to a point at the bill
  const hx = (y, z) => { let u = .5; for (let i = 0; i < 12; i++) u += (sample(HD, clamp(u, 0, 1))[1] - z) * 4; const q = sample(HD, clamp(u, 0, 1)), h = y - q[0]; return q[2] * Math.sqrt(Math.max(.02, 1 - (h / (h > 0 ? q[3] : q[4])) ** 2)); };
  const EYE = [1.411, -.342], ea = far ? 6 : 14, patch = [0, .55, 1, 1.08].map((r, i) => Array.from({ length: ea + 1 }, (_, j) => { const a = -j / ea * Math.PI * 2, c = Math.cos(a), R = [.026 + (c > 0 ? c ** 3 * .046 : 0), .021 - (c > 0 ? c * .006 : 0)], z = EYE[1] - c * R[0] * r, y = EYE[0] - .001 + Math.sin(a) * R[1] * r - Math.max(0, c) * .016 * r; return [hx(y, z) + [.005, .0045, .0025, -.003][i], y, z]; }));
  const face = [shade(skin(patch, 0xe8a08c), (x, y, z, c) => c.lerp(C(0xf0bda0), ss(.02, .0, Math.hypot(y - EYE[0], z - EYE[1])) * .8)), k.paint(new THREE.SphereGeometry(1, 8, 6), 0x2e0d08).scale(.0065, .0098, .0098).translate(hx(...EYE) + .0045, ...EYE)];
  headShine.push(...face, ...put(k.copy(face), { scale: [-1, 1, 1] }));
  const UB = [[1.393, -.385, .042, .036, .012], [1.372, -.445, .035, .027, .010], [1.336, -.56, .025, .014, .008], [1.303, -.67, .024, .010, .008], [1.277, -.76, .030, .010, .008], [1.257, -.825, .028, .010, .008], [1.247, -.858, .013, .007, .006]];
  const bill = shade(loft(UB, far ? 5 : 11, far ? 6 : 10, 0x97a0a8), (x, y, z, c) => { const e = Math.abs(x) / .027; c.lerp(C(0xdf9a8c), ss(.45, .95, e) * .9); c.lerp(C(0xe0b169), ss(-.62, -.8, z) * ss(.4, .95, e) * .8); c.lerp(C(SKIN), ss(-.46, -.39, z) * .8); });
  headShine.push(bill, loft([[1.260, -.822, .006, .006, .003], [1.254, -.842, .012, .008, .004], [1.240, -.866, .010, .006, .010], [1.219, -.872, .003, .003, .003]], far ? 2 : 4, far ? 4 : 6, 0xc8452f));

  // ---------- lower bill and pouch
  const PC = [[1.335, -.300, .026, .010, .020], [1.352, -.345, .036, .006, .070], [1.358, -.425, .036, .006, .122], [1.336, -.52, .031, .006, .142], [1.306, -.62, .026, .006, .112], [1.279, -.715, .025, .005, .064], [1.255, -.80, .022, .005, .026], [1.243, -.85, .010, .003, .008]];
  const pouch = shade(loft(PC, far ? 5 : 12, far ? 6 : 12, 0xe9a63c, (u, c, s, j) => { const b = 1 + .3 * Math.max(0, -s) * (1 - Math.abs(s) * .4), r = far ? 1 : 1 + ((j % 2) - .5) * .035 * Math.max(0, -s); return [b * r, r]; }), (x, y, z, c) => {
    const line = 1.372 - (-.385 - z) * .278, d = (line - y) / .14; c.lerp(C(0xf0bd58), ss(.55, 1, d) * .55); c.lerp(C(0xdf8a52), ss(.35, 0, d) * .55); c.lerp(C(SKIN), ss(-.40, -.30, z) * .75); c.lerp(C(0xb9664a), ss(.02, -.05, d) * .6); });
  const jaw = [pouch]; if (!far) for (const s of [-1, 1]) jaw.push(tube([[s * .037, 1.368, -.385], [s * .0335, 1.350, -.46], [s * .027, 1.322, -.565], [s * .0255, 1.292, -.67], [s * .026, 1.262, -.775], [s * .011, 1.243, -.848]], .0062, 0xb99c92, 6, 4));

  // ---------- legs
  const leg = s => {
    const g = [], foot = [], O = [0, 0, -.035], L = LEGP;
    const lum = (r, y, z, sx) => k.paint(new THREE.SphereGeometry(r, 7, 5), LEG).scale(sx, 1, 1).translate(0, y, z);
    g.push(rod([0, .25, .036], [0, .15, .050], .022, LEG, .018, far ? 4 : 7), rod([0, .15, .050], [0, .032, O[2]], .018, LEG, .018, far ? 4 : 7)); if (!far) g.push(lum(.0255, .15, .050, .9), lum(.024, .032, O[2], .95));
    // toes: hind (turned inward), inner, middle, outer; x outward
    const T = [[-1.95, .085], [-.52, .150], [.06, .185], [.60, .165]], m = far ? 1 : 4, nr = far ? 1 : 3, cols = (T.length - 1) * m, at = j => { const f = j / m, i = Math.min(T.length - 2, Math.floor(f)), t = f - i, w = Math.sin(t * Math.PI); return [lerp(T[i][0], T[i + 1][0], t), lerp(T[i][1], T[i + 1][1], t) * (1 - w * (i ? .13 : .22)), 1 - w]; };
    const pt = (j, r) => { const [a, R, rg] = at(j); return [Math.sin(a) * R * r, r === 0 ? .034 : .010 + .022 * (1 - r) ** 1.4 + rg ** 3 * .010 * (1 - r * .4), O[2] - Math.cos(a) * R * r]; };
    const rows = Array.from({ length: nr + 1 }, (_, i) => Array.from({ length: cols + 1 }, (_, j) => pt(j, i / nr))); rows.push(rows[nr].map(p => [p[0], .001, p[2]]), rows[nr].map(() => [0, .001, O[2]]));
    foot.push(shade(skin(rows, 0xe88f5e), (x, y, z, c) => { const r = Math.hypot(x, z - O[2]), a = Math.atan2(x, -(z - O[2])), n = Math.min(...T.map(q => Math.abs(a - q[0]))) * r; c.lerp(C(0xeda28c), ss(.012, .002, n) * .7); c.multiplyScalar(.82 + .18 * ss(.0, .012, y)); }));
    if (!far) for (const [a, R] of T.slice(1)) { const q = r => [Math.sin(a) * r, 0, O[2] - Math.cos(a) * r], b = q(R - .012), e = q(R + .014); g.push(rod([b[0], .016, b[2]], [e[0], .004, e[2]], .006, 0x57423a, .001, 4)); const u0 = q(.0), u1 = q(R - .006); g.push(rod([u0[0], .034, u0[2]], [u1[0], .014, u1[2]], .011, 0xea9a7e, .0065, 4)); }
    const F = put([...g, ...foot], { rot: [0, -.16, 0] }); if (s < 0) put(F, { scale: [-1, 1, 1] }); return F.map(q => q.translate(0, -L[1], -L[2]));
  };

  const rel = (a, b) => a.map((v, i) => v - b[i]);
  return {
    parts: {},
    joints: {
      body: { at: HIP, parts: { cloth: loc(parts, HIP) } },
      wingR: { at: rel(WING, HIP), parent: 'body', parts: { cloth: wingR } },
      wingL: { at: [-WING[0], WING[1] - HIP[1], WING[2] - HIP[2]], parent: 'body', parts: { cloth: wingL } },
      neck: { at: rel(NECK, HIP), parent: 'body', parts: { cloth: loc([neck], NECK) } },
      head: { at: rel(HEAD, NECK), parent: 'neck', parts: { cloth: loc(headCloth, HEAD), paint: loc(headShine, HEAD) } },
      jaw: { at: rel(JAW, HEAD), parent: 'head', parts: { matte: loc(jaw, JAW) } },
      legR: { at: LEGP, parts: { matte: leg(1) } },
      legL: { at: [-LEGP[0], LEGP[1], LEGP[2]], parts: { matte: leg(-1) } },
    },
    // state: speed (m/s, waddles above 0.05), wings 0..1 (hold them open)
    animate(J, t, s) {
      const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, pulse = (T, o, a, b) => { const c = (((t + o) % T) + T) % T; return sm(c / a) * sm((b - c) / a); };
      const v = s.speed ?? 0, go = clamp(v / .3, 0, 1), w = t * (3.2 + v * 4), st = Math.sin(w), look = i => (hash(i, 7) - .5) * 1.5, q = t / 3.4, qi = Math.floor(q), yaw = lerp(look(qi), look(qi + 1), sm((q - qi) * 3.2)) * (1 - go * .7);
      const open = Math.max(s.wings ?? 0, pulse(17, 4, .9, 4.2) * (1 - go)), flap = open * Math.sin(t * 7) * .10, clap = pulse(9, 2, .25, 1.6) * (.5 + .5 * Math.sin(t * 11)), breath = Math.sin(t * 1.5);
      J.body.position.set(0, HIP[1] + go * Math.abs(Math.cos(w)) * .012, 0); J.body.rotation.set(breath * .006 + open * .10, go * st * .05, go * st * .085);
      J.wingR.rotation.set(open * .12, open * .42 + flap * .4, open * .72 + flap + breath * .008); J.wingL.rotation.set(open * .12, -open * .42 - flap * .4, -open * .72 - flap - breath * .008);
      const nod = Math.sin(t * .8) * .025 + go * Math.sin(w * 2) * .04 - open * .10; J.neck.rotation.set(nod, yaw * .22, -go * st * .04); J.head.rotation.set(-nod * .9 + Math.sin(t * .53) * .05, yaw * .62, -go * st * .04);
      J.jaw.rotation.set(-(.015 + clap * .16), 0, 0);
      for (const [l, d] of [[J.legR, 1], [J.legL, -1]]) { l.position.y = LEGP[1] + go * Math.max(0, Math.cos(w) * d) * .035; l.rotation.set(go * st * d * .34, 0, 0); }
    },
  };
}
