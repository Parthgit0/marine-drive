// The everyday Victorian gas lamp of Westminster: fluted cast-iron post, ladder bar, and a four-sided Windsor lantern with a cluster of gas mantles.
// There are very many copies, so every triangle has to earn its place: about 2100 near, 88 far.
export const meta = {
  id: 'street_lamp', name: 'Gas street lamp',
  about: 'The little crossbar under the lantern was put there for the lamplighter to lean his ladder on.',
  kind: 'street',
};
const BLACK = 0x1b1d1f, EDGE = 0x282a2c, DEEP = 0x121314, WORN = 0x3a3c3d, BRASS = 0x6b5836, MANTLE = 0xffdfa6, ENAMEL = 0xa8946a, OPAL = 0x8d8468, GLASS = 0xe4ecea;
// lantern: half-widths and heights of the glass
const L = { y0: 3.13, a: .122, y1: 3.57, b: .208, y2: 3.62, c: .212, y3: 3.8, d: .08 };

export function build(k, detail) {
  const { lathe, skin, put, around, shade } = k, PI = Math.PI, T = PI * 2;
  /** Turned work with crisp edges: each run of points is smooth in itself and breaks sharply from the next. */
  const turn = (runs, hex, n) => runs.map(r => lathe(r, hex, n));
  /** Four-sided moulding: [half width, height] going up the outside; flat faces. */
  const square = (pts, hex) => skin(pts.map(([r, y]) => [[-r, y, r], [r, y, r], [r, y, -r], [-r, y, -r]]), hex, { closeU: true, smooth: false });
  /** Glazing bar between two points, square in plan. */
  const bar = (a, b, w, hex, v = w) => skin([[a, w], [b, v]].map(([p, q]) => [[p[0] - q, p[1], p[2] + q], [p[0] + q, p[1], p[2] + q], [p[0] + q, p[1], p[2] - q], [p[0] - q, p[1], p[2] - q]]), hex, { closeU: true, smooth: false });
  const square8 = (pts, hex) => skin(pts.map(([r, y]) => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * T; return [Math.sin(a) * r, y, Math.cos(a) * r]; })), hex, { closeU: true, smooth: false });
  const corners = f => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([x, z]) => f(x, z)).flat();
  const dusty = g => shade(g, (x, y, z, c) => { const d = Math.max(0, 1 - y / .5) ** 2; c.r += .03 * d; c.g += .026 * d; c.b += .02 * d; });

  if (detail > 0) {
    const blade = (y, w) => [1, -1].map(q => skin([[[-w * q, y - .014, 0], [w * q, y - .014, 0]], [[-w * q, y + .014, 0], [w * q, y + .014, 0]]], BLACK)); // the ladder bar, seen from both sides
    // corner bars are an L of two outward faces, so the lantern keeps its cage from every bearing, the diagonals too
    const post = ([[r0, y0], [r1, y1]]) => (x, z) => { const w = .028, q = x * z, X = (r, y) => [[r * x, y, (r - w) * z], [r * x, y, r * z]], Z = (r, y) => [[r * x, y, r * z], [(r - w) * x, y, r * z]], o = f => [f(r0, y0), f(r1, y1)].map(e => q > 0 ? e.reverse() : e); return [skin(o(X), BLACK), skin(o(Z), BLACK)]; };
    const cap = (r, y0, y1) => k.spire(r, y0, y1, BLACK);
    const P = [
      square([[.155, 0], [.094, .3]], DEEP), square([[.094, .29], [.07, .76]], DEEP), square([[.05, .7], [.03, 3.1]], DEEP), blade(2.845, .3),
      square([[.05, 3.03], [L.a + .014, L.y0 + .012]], BLACK), corners(post([[L.a, L.y0], [L.b, L.y1]])), corners(post([[L.c, L.y2], [L.d, L.y3 + .07]])),
      square([[L.b + .02, L.y1 - .01], [L.c + .03, L.y2]], EDGE), cap(.1, L.y3 + .06, 4.08),
    ];
    return { parts: { paint: P, glow: shade(k.paint(new k.THREE.ConeGeometry(.175 * Math.SQRT2, .1, 4, 1, true).rotateX(PI).rotateY(PI / 4), 0xc4b083, 0, L.y1 - .06, 0), (x, y, z, c) => { if (y > L.y1 - .05) c.set(ENAMEL); }) } };
  }

  const P = [], G = [], C = [];
  /** Hollow flutes round a tapering shaft; every arris stays sharp. */
  const flutes = (n, r0, y0, r1, y1, deep, hex) => Array.from({ length: n }, (_, i) => skin([[r0, y0], [r1, y1]].map(([r, y]) => [0, .3, .7, 1].map(u => { const a = (i + u) / n * T, q = r * (1 - (u % 1 ? deep : 0)); return [Math.sin(a) * q, y, Math.cos(a) * q]; })), hex)).map(g => shade(g, (x, y, z, c) => { const u = (Math.atan2(x, z) / T * n + n * 2) % 1; if (u < .02 || u > .98) c.multiplyScalar(2.1); else c.multiplyScalar(.8); })); // the arrises are rubbed a little grey
  /** Cast leaf standing on +z, bending outwards at the tip: [height, reach, half width]. */
  const leaf = (rows, hex) => skin(rows.map(([y, z, w]) => [[-w, y, z - w * .5], [0, y, z], [w, y, z - w * .5]]), hex);

  // ---- foot: octagonal plinth, bell base, panelled drum
  P.push(square8([[.19, -.03], [.19, .08], [.168, .105], [.12, .107]], BLACK));
  P.push(...turn([[[.158, .1], [.163, .125], [.15, .15], [.138, .152]], [[.138, .152], [.132, .19], [.114, .24], [.107, .275]], [[.107, .275], [.118, .278], [.118, .3], [.096, .306]]], BLACK, 12));
  P.push(...flutes(10, .107, .3, .096, .64, .11, BLACK));
  P.push(...turn([[[.088, .63], [.112, .648], [.114, .668], [.098, .69]], [[.098, .69], [.09, .725], [.064, .78], [.056, .79]]], EDGE, 12));
  P.push(...around(8, 0, () => leaf([[.765, .066, .025], [.82, .066, .026], [.868, .069, .019], [.89, .078, .004]], EDGE), PI / 8));
  // ---- shaft
  P.push(...flutes(12, .061, .76, .038, 2.66, .13, BLACK));
  // ---- capital and the boss that carries the ladder bar
  P.push(...turn([[[.04, 2.64], [.054, 2.655], [.04, 2.675]], [[.038, 2.675], [.043, 2.72], [.064, 2.775]], [[.07, 2.775], [.07, 2.795]], [[.07, 2.795], [.046, 2.803]], [[.043, 2.8], [.05, 2.845], [.043, 2.89]], [[.043, 2.89], [.056, 2.905], [.03, 2.935], [.022, 3.0], [.02, L.y0]]], EDGE, 10));
  { const half = turn([[[.02, .035], [.0125, .06], [.0125, .255]], [[.0125, .255], [.021, .262], [.021, .272], [.013, .28]], [[.013, .28], [.025, .295], [.025, .312], [.0001, .33]]], EDGE, 6);
    P.push(...put(k.copy(half), { at: [0, 2.845, 0], rot: [0, 0, -PI / 2] }), ...put(half, { at: [0, 2.845, 0], rot: [0, 0, PI / 2] })); }
  // ---- the "frog": four curled arms that cup the lantern
  { const c = new k.THREE.CatmullRomCurve3([[.025, 2.94], [.08, 2.93], [.122, 2.968], [.137, 3.04], [L.a * Math.SQRT2 - .002, L.y0 + .012]].map(([z, y]) => new k.THREE.Vector3(0, y, z))), n = 8;
    const arm = () => skin(Array.from({ length: n + 1 }, (_, i) => { const p = c.getPoint(i / n), t = c.getTangent(i / n), w = .0095, h = .011 - .003 * i / n, nz = t.y, ny = -t.z; return [[-w, 1], [w, 1], [w, -1], [-w, -1]].map(([x, s]) => [x, p.y + ny * h * s, p.z + nz * h * s]); }), EDGE, { closeU: true, smooth: false });
    P.push(...around(4, 0, arm, PI / 4)); }
  // ---- lantern frame
  const { y0, a, y1, b, y2, c, y3, d } = L;
  P.push(square([[.02, y0 - .02], [a + .012, y0 - .012], [a + .012, y0 + .014], [a - .012, y0 + .014], [.03, y0 + .006]], EDGE));
  P.push(...corners((x, z) => bar([a * x, y0, a * z], [b * x, y1 + .004, b * z], .0095, BLACK)));
  P.push(square([[b - .014, y1 + .004], [b - .014, y1 - .006], [b + .014, y1 - .006], [b + .014, y1 + .014], [c + .032, y1 + .034], [c + .032, y2 - .004], [c - .012, y2 + .008], [b - .014, y1 + .004]], EDGE));
  P.push(...corners((x, z) => [bar([c * x, y2, c * z], [d * x, y3, d * z], .0095, BLACK),
    lathe([[.014, 0], [.008, .012], [.018, .032], [.0001, .066]], EDGE, 5, (c + .018) * x, y2 - .002, (c + .018) * z)]));
  // ---- chimney, cap and finial
  P.push(square([[d + .014, y3 - .012], [d + .014, y3 + .01], [d - .006, y3 + .014], [d - .006, y3 + .066]], BLACK), square([[.105, y3 + .062], [.105, y3 + .074], [.045, y3 + .112], [.022, y3 + .15]], EDGE), square([[.06, y3 + .062], [.105, y3 + .062]], DEEP),
    square([[.0001, y3 - .002], [d + .014, y3 - .012]], DEEP)); // seen from the saddle, the chimney is a dark mouth above the glass, not a hole to the sky
  P.push(...around(4, d - .005, () => [-.036, 0, .036].map(x => k.card(.02, .034, x, y3 + .04, 0)).map(g => k.shade(g, (_x, _y, _z, q) => q.set(0x050505)))));
  P.push(...turn([[[.022, y3 + .148], [.034, y3 + .158], [.016, y3 + .172]], [[.014, y3 + .172], [.03, y3 + .195], [.026, y3 + .215], [.009, y3 + .238], [.0001, y3 + .3]]], EDGE, 7));
  // ---- glass
  C.push(square([[a, y0 + .012], [b, y1]], GLASS), square([[c, y2], [d, y3]], GLASS));
  // ---- the light: enamel reflector, burner and four mantles
  G.push(square([[.0001, y1 + .012], [.06, y1 + .01], [b - .02, y1 - .004]], ENAMEL), square([[b - .02, y1 - .003], [.05, y1 + .05], [.0001, y1 + .055]], OPAL));
  P.push(...turn([[[.011, y0], [.008, y1 + .01]]], BRASS, 5), square([[.012, y1 - .035], [.05, y1 - .03], [.05, y1 - .018], [.012, y1 - .014]], BRASS));
  G.push(...around(4, .047, () => lathe([[.0001, y1 - .118], [.014, y1 - .112], [.02, y1 - .09], [.019, y1 - .06], [.013, y1 - .042]], MANTLE, 6), PI / 4));
  P.push(...around(4, .047, () => lathe([[.017, y1 - .046], [.012, y1 - .018]], BRASS, 6), PI / 4));
  return { parts: { paint: P.map(dusty), glow: G, clear: C } };
}
