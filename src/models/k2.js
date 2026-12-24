// K2 telephone kiosk, Giles Gilbert Scott, 1926. Cast iron on a stepped plinth; teak door on -z, glazed on three sides,
// solid cast back (+z) that carries the telephone. Each side is built facing +z and turned into place.
export const meta = {
  id: 'k2', name: 'K2 telephone box', kind: 'street',
  about: 'Giles Gilbert Scott gave the first red phone box a dome like the one on Sir John Soane\'s tomb. Its pierced crowns let the air in.',
};
const RED = 0xa8121a, B = .487;                       // half-width of the body
const OP = { a: .3375, y0: .15, y1: 2.02 };           // the opening inside the fluted surround
const GL = { a: .303, y0: .42, y1: 1.95 }, BAR = .018; // the glazed area, 3 by 6 panes
const R0 = .637, CY = 1.918;                          // circle of the segmental pediments

export function build(k, detail) {
  const { THREE } = k, far = !!detail, PI = Math.PI;
  const paint = [], matte = [], metal = [], gold = [], glow = [], clear = [], pics = [], signs = [];

  // ---- surfaces with creased normals: smooth along curves, sharp at arrises
  const surf = (rows, hex) => { const T = []; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < rows[0].length - 1; j++) { const a = rows[i][j], b = rows[i][j + 1], c = rows[i + 1][j], d = rows[i + 1][j + 1]; T.push(...a, ...b, ...c, ...b, ...d, ...c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.computeVertexNormals(); return k.paint(g, hex); };
  const crease = (g, deg = 38) => {
    const p = g.attributes.position.array, n = p.length / 3, F = new Float32Array(n), m = new Map(), cos = Math.cos(deg * PI / 180), keys = new Array(n), N = new Float32Array(n * 3);
    for (let t = 0; t < n; t += 3) { const o = t * 3, ux = p[o + 3] - p[o], uy = p[o + 4] - p[o + 1], uz = p[o + 5] - p[o + 2], vx = p[o + 6] - p[o], vy = p[o + 7] - p[o + 1], vz = p[o + 8] - p[o + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; for (let q = 0; q < 3; q++) { N.set([x / l, y / l, z / l], (t + q) * 3); F[t + q] = l; } }
    for (let i = 0; i < n; i++) { const q = Math.round(p[i * 3] * 5e3 + 9e3) * 4e9 + Math.round(p[i * 3 + 1] * 5e3 + 9e3) * 6e4 + Math.round(p[i * 3 + 2] * 5e3 + 9e3); keys[i] = q; const l = m.get(q); l ? l.push(i) : m.set(q, [i]); }
    const A = g.attributes.normal.array; for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; const a = i * 3; for (const j of m.get(keys[i])) { const b = j * 3; if (N[a] * N[b] + N[a + 1] * N[b + 1] + N[a + 2] * N[b + 2] > cos) { x += N[b] * F[j]; y += N[b + 1] * F[j]; z += N[b + 2] * F[j]; } } const l = Math.hypot(x, y, z) || 1; A[a] = x / l; A[a + 1] = y / l; A[a + 2] = z / l; } return g;
  };
  /** Moulding mitred round a rectangle in the xy plane. prof: [outward offset, z], outer to inner. sides: bottom right top left */
  const frame = (x0, x1, y0, y1, prof, hex = RED, sides = [1, 1, 1, 1]) => { const C = o => { const b = sides[0] ? y0 - o : y0; return [[x0 - o, b], [x1 + o, b], [x1 + o, y1 + o], [x0 - o, y1 + o]]; }; return [0, 1, 2, 3].filter(s => sides[s]).map(s => surf(prof.map(([o, z]) => { const c = C(o); return [[...c[s], z], [...c[(s + 1) % 4], z]]; }), hex)); };
  /** Moulding run round the whole square kiosk. prof: [half-width, y] from the bottom up */
  const ring = (prof, r, hex, seg = far ? 1 : 2) => surf(prof.map(([h, y]) => { const o = []; for (let q = 0; q < 4; q++) for (let i = 0; i <= seg; i++) { const a = (q + i / seg) * PI / 2, m = q * PI / 2 + PI / 4, c = (h - r) * Math.SQRT2; o.push([Math.sin(m) * c + Math.sin(a) * r, y, Math.cos(m) * c + Math.cos(a) * r]); } o.push(o[0]); return o; }), hex);
  const slab = (x0, x1, y0, y1, z0, z1, hex) => k.box(x1 - x0, y1 - y0, z1 - z0, hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  /** Block with a chamfered front, no back. Faces -z when dir is -1, +z when 1; z is the front face. */
  const block = (w, h, d, c, hex, x, y, z, dir = -1) => { const R = (a, b, q) => [[-a, -b, q], [a, -b, q], [a, b, q], [-a, b, q], [-a, -b, q]], g = surf([R(w / 2, h / 2, -d), R(w / 2, h / 2, -c), R(w / 2 - c, h / 2 - c, 0)], hex), f = k.card(w - 2 * c, h - 2 * c); f.deleteAttribute('uv'); g.deleteAttribute('uv'); return k.put(k.merge([g, k.paint(f, hex)]), { at: [x, y, z], rot: [0, dir < 0 ? PI : 0, 0] }); };
  const front = (g, min = -.5) => { const N = g.attributes.normal, keep = []; for (let i = 0; i < N.count; i += 3) if (N.getZ(i) > min) keep.push(i, i + 1, i + 2); const o = new THREE.BufferGeometry(); for (const q of ['position', 'normal', 'color']) { const A = g.attributes[q].array, B2 = new Float32Array(keep.length * 3); keep.forEach((v, i) => { B2[i * 3] = A[v * 3]; B2[i * 3 + 1] = A[v * 3 + 1]; B2[i * 3 + 2] = A[v * 3 + 2]; }); o.setAttribute(q, new THREE.BufferAttribute(B2, 3)); } return o; };

  // ---- plinth, corner posts, entablature, dome
  const iron = [];
  iron.push(ring(far ? [[.51, 0], [.51, .1], [.46, .135]] : [[.51, 0], [.51, .078], [.507, .086], [.499, .092], [.499, .114], [.488, .127], [.42, .13]], .016, RED));
  for (let q = 0; q < 4; q++) { const s = .3925, r = .02, n = far ? 1 : 3, P = [[s, s], [s, B]]; for (let i = 0; i <= n; i++) { const a = i / n * PI / 2; P.push([B - r + Math.sin(a) * r, B - r + Math.cos(a) * r]); } P.push([B, s]); iron.push(k.prism(P.map(([x, z]) => { for (let i = 0; i < q; i++) [x, z] = [z, -x]; return [x, z]; }), .125, 2.076, RED)); }
  iron.push(ring(far ? [[B, 2.07], [B, 2.118], [.5, 2.13], [.478, 2.152], [.478, 2.3], [.496, 2.315], [.468, 2.334]]
    : [[B, 2.074], [B, 2.112], [.496, 2.116], [.502, 2.129], [.496, 2.142], [.484, 2.146], [.478, 2.156], [.478, 2.296], [.49, 2.302], [.502, 2.308], [.502, 2.323], [.462, 2.334]], .018, RED));
  const D = x => .645 - Math.sqrt(.645 * .645 - x * x), n = far ? 4 : 12, s = .425, dome = [];
  for (let i = -1; i <= n + 1; i++) { const row = []; for (let j = -1; j <= n + 1; j++) { const u = (k.clamp(j / n, 0, 1) * 2 - 1) * s, v = (k.clamp(i / n, 0, 1) * 2 - 1) * s, edge = i < 0 || j < 0 || i > n || j > n; row.push([u, 2.74 - (D(u) + D(v)) - (edge ? .06 : 0), -v]); } dome.push(row); }
  iron.push(surf(dome, RED));

  // ---- one side: 0 back (+z), 1 right (+x), 2 door (-z), 3 left (-x)
  const flutes = [[.055, B], [.0545, B]]; { const w = .0155, f = .002; for (let i = 0; i < 3; i++) { const o = .0535 - i * (w + f); for (let j = 0; j <= 5; j++) flutes.push([o - j / 5 * w, B - Math.sin(j / 5 * PI) * .0095]); } } flutes.push([0, B - .003], [0, .405]);
  const crownHoles = [], crown = ([x, y]) => [x * 1.24, y * 1.1 + 2.354];
  if (!far) { // the crown is drawn by its holes: jewelled band, four openings between the arches, orb and cross
    const blob = (x, y, rx, ry, m = 6) => Array.from({ length: m }, (_, i) => { const a = i / m * 2 * PI; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; }), pt = p => p.map(crown);
    for (let i = -2; i <= 2; i++) crownHoles.push(pt(blob(i * .0245, .0085 - Math.abs(i) ** 2 * .0004, .0088, .0062)));
    const arch = (x, t) => [x * (1 + .3 * Math.sin(t * PI * .85)) * (t > .62 ? 1 - ((t - .62) / .38) ** 2 * .72 : 1), .022 + t * .062]; // rib shapes, base to top
    for (const sg of [-1, 1]) for (const [xa, xb] of [[.004, .0265], [.034, .058]]) { const L = [], Rr = []; for (let i = 0; i <= 4; i++) { const t = i / 4; L.push(arch(xa, t * (xa < .01 ? .98 : .93))); Rr.push(arch(xb, t * (xa < .01 ? .9 : .84))); } const p = [...L, ...Rr.reverse()].map(([x, y]) => [x * sg, y]); crownHoles.push(pt(sg > 0 ? p : p.reverse())); }
    crownHoles.push(pt(blob(0, .097, .0072, .0072)));
    const c = .0042, e = .0105; crownHoles.push(pt([[-c, .108], [c, .108], [c * .7, .1145], [e, .1125], [e, .1215], [c * .7, .1195], [c, .1275], [-c, .1275], [-c * .7, .1195], [-e, .1215], [-e, .1125], [-c * .7, .1145]]));
  }
  const crownEdge = [[-.066, -.004], [.066, -.004], [.066, .02], [.0815, .05], [.078, .069], [.052, .085], [.02, .089], [.015, .1], [.016, .13], [-.016, .13], [-.015, .1], [-.02, .089], [-.052, .085], [-.078, .069], [-.0815, .05], [-.066, .02]].map(crown);
  const fluted = [], RIB = 0x4c1813;
  const side = i => {
    const P = [], back = i === 0, door = i === 2;
    // pediment: pierced tympanum, then the hood moulding mitred to its neighbours
    const e = .467, T = [[-e, 2.325], [e, 2.325]], m = far ? 6 : 16; for (let j = 0; j <= m; j++) { const a = Math.asin(e / R0) * (1 - 2 * j / m); T.push([Math.sin(a) * R0, CY + Math.cos(a) * R0]); }
    P.push(k.put(front(k.plate(T, .05, RED, far ? [] : [crownEdge]), far ? -.5 : .5), { at: [0, 0, e - .025] }));
    if (!far) { P.push(k.put(k.shade(front(k.plate(crownEdge, .03, RED, crownHoles)), (x, y, z, c) => { if (z < 0) c.multiplyScalar(.08); }), { at: [0, 0, e - .009] })); glow.push(k.put([k.shade(k.card(.24, .19, 0, 2.43, .43), (x, y, z, c) => c.set(0x2e1606))], { rot: [0, i * PI / 2, 0] })); }
    else P.push(k.put(front(k.plate(crownEdge, .01, 0x6a0d12), .5), { at: [0, 0, e - .003] }));
    const hood = far ? [[-.045, e], [-.03, .492], [.008, .494], [.008, .4]] : [[-.052, e], [-.05, .477], [-.036, .481], [-.034, .49], [-.02, .493], [-.018, .503], [.008, .503], [.008, .4]];
    P.push(surf(hood.map(([o, z]) => { const r = R0 + o, a = Math.min(Math.asin(Math.min(1, z / r)), Math.acos((2.329 - CY) / r)); return Array.from({ length: m + 1 }, (_, j) => { const b = a * (2 * j / m - 1); return [Math.sin(b) * r, CY + Math.cos(b) * r, z]; }); }), RED));
    // opal sign in its raised frame
    P.push(...frame(-.33, .33, 2.176, 2.279, far ? [[.012, .488], [0, .478]] : [[.0145, .477], [.0125, .49], [.004, .49], [0, .478]]));
    signs.push(k.put(k.card(.66, .103, 0, 2.2275, .4795), { rot: [0, i * PI / 2, 0] }));
    // fluted surround on little plinth blocks
    const fl = frame(-OP.a, OP.a, far ? .13 : .195, OP.y1, far ? [[.055, B], [.05, .476], [0, .474], [0, .405]] : flutes, RED, [0, 1, 1, 1]); fluted.push(...k.put(fl, { rot: [0, i * PI / 2, 0] }));
    if (!far) for (const x of [-1, 1]) P.push(block(.056, .074, .05, .003, RED, x * .3655, .161, .4905, 1));
    P.push(slab(-OP.a, OP.a, .125, OP.y0, .4, .472, RED));
    if (back) { // solid cast back
      P.push(slab(-OP.a, OP.a, OP.y0, OP.y1, .4, .45, RED));
      if (!far) { const mo = [[.03, .4495], [.022, .4605], [.01, .4605], [0, .4495]]; P.push(...frame(-.27, .27, .52, 1.935, mo), ...frame(-.27, .27, .235, .42, mo), block(.2, .1, .01, .003, RED, 0, .328, .457, 1)); }
      return P;
    }
    // sash or door: stiles, rails, sunk kick panel, moulded glazing bars
    const f = door ? .452 : .448, g = door ? .0035 : 0, a = OP.a - g, b = .409;
    for (const x of [-1, 1]) P.push(slab(Math.min(x * a, x * GL.a), Math.max(x * a, x * GL.a), OP.y0 + g, OP.y1 - g, b, f, RED));
    P.push(slab(-GL.a, GL.a, GL.y1, OP.y1 - g, b, f, RED), slab(-GL.a, GL.a, OP.y0 + g, GL.y0, b, f, RED));
    if (door) matte.push(k.put([slab(-OP.a, OP.a, OP.y1 - .004, OP.y1, b, .449, 0x120404), slab(-OP.a, -OP.a + .004, OP.y0, OP.y1, b, .449, 0x120404), slab(OP.a - .004, OP.a, OP.y0, OP.y1, b, .449, 0x120404)], { rot: [0, i * PI / 2, 0] }));
    const pw = (GL.a * 2 - 2 * BAR) / 3, ph = (GL.y1 - GL.y0 - 5 * BAR) / 6, h = BAR / 2;
      // moulded bars run the full length and pass through each other, which mitres every crossing for free
      const lit = [], F = .4465, E = far ? [[h, .419], [h, F], [-h, F], [-h, .419], [h, .419]] : [[h, .419], [h, .4375], [.0055, F], [-.0055, F], [-h, .4375], [-h, .419], [h, .419]];
      const vert = (x, q, hex) => surf(q.map(([o, z]) => [[x + o, GL.y0, z], [x + o, GL.y1, z]]), hex), horiz = (y, q, hex) => surf(q.map(([o, z]) => [[-GL.a, y - o, z - .0004], [GL.a, y - o, z - .0004]]), hex);
      const bars = [...[-1, 1].map(c => [vert, c * (pw + BAR) / 2]), ...[1, 2, 3, 4, 5].map(r => [horiz, GL.y0 + r * (ph + BAR) - h])];
      for (const [f2, c] of bars) { if (far) { P.push(f2(c, E.slice(0, 4), RED)); lit.push(f2(c, E.slice(3), RIB)); } else { P.push(f2(c, E.slice(1, 5), RED)); lit.push(f2(c, E.slice(0, 2), RIB), f2(c, E.slice(4), RIB)); } }
      if (!far) P.push(...frame(-GL.a, GL.a, GL.y0, GL.y1, [[.011, f - .0005], [.008, f + .0035], [.003, f + .0035], [0, f - .003]]));
      if (!far) for (let c = 0; c < 3; c++) for (let r = 0; r < 6; r++) { const x = -GL.a + c * (pw + BAR), y = GL.y0 + r * (ph + BAR); clear.push(k.put(k.card(pw, ph, x + pw / 2, y + ph / 2, .4315), { rot: [0, i * PI / 2, 0] })); k.shade(clear.at(-1), (_x, _y, _z, q) => q.set(0x9fb2ae).multiplyScalar(.7 + k.hash(c + i * 3, r) * .5)); }
      if (!far) P.push(...frame(-.255, .255, .215, .368, [[.022, f - .0005], [.015, f + .008], [.007, f + .008], [0, f - .0005]]));
      // inner faces catch the lamp: they live in the glow slot so the ironwork reads warm from outside at night
      const liner = (x0, x1, y0, y1, n = 1) => k.put(k.paint(new THREE.PlaneGeometry(x1 - x0, y1 - y0, 1, far ? 1 : n), RIB), { at: [(x0 + x1) / 2, (y0 + y1) / 2, .405], rot: [0, PI, 0] });
      lit.push(liner(-.3925, -GL.a, .13, 2.03, 3), liner(GL.a, .3925, .13, 2.03, 3), liner(-GL.a, GL.a, .13, GL.y0), liner(-GL.a, GL.a, GL.y1, 2.03)); for (const q of lit) k.shade(q, (x, y, z, c) => c.multiplyScalar(.45 + .75 * k.clamp((y - .2) / 1.8, 0, 1)));
      glow.push(k.put(lit, { rot: [0, i * PI / 2, 0] }));
    if (far) { const q = k.card(GL.a * 2, GL.y1 - GL.y0, 0, (GL.y0 + GL.y1) / 2, .4315); clear.push(k.put(k.shade(q, (x, y, z, c) => c.set(0x8d9c99)), { rot: [0, i * PI / 2, 0] })); }
    if (door && !far) { // pull handle on one stile, hinge knuckles on the other
      const X = .32, F = f, o = [block(.026, .15, .005, .001, 0x8a7242, X, 1.12, F + .005, 1), k.tube([[X, 1.175, F], [X, 1.172, F + .03], [X, 1.15, F + .038], [X, 1.09, F + .038], [X, 1.068, F + .03], [X, 1.065, F]], .0065, 0x9a804c, 9, 6)];
      gold.push(k.put(o, { rot: [0, PI, 0] })); for (const y of [.36, 1.1, 1.85]) paint.push(k.put(k.cyl(.0075, .0075, .1, RED, 6, -OP.a - .001, y, F + .004), { rot: [0, PI, 0] }));
    }
    return P;
  };
  for (let i = 0; i < 4; i++) iron.push(...k.put(side(i), { rot: [0, i * PI / 2, 0] }));
  paint.push(crease(k.merge(iron)), crease(k.merge(fluted), 52));
  // weather: street dirt low down, soot under ledges, a little chalky bloom on the dome
  const soot = new THREE.Color(0x2a0a0a), chalk = new THREE.Color(0xc23a3a);
  for (const g of paint) k.shade(g, (x, y, z, c) => {
    const w = k.hash(Math.round(x * 7), Math.round(z * 7) + Math.round(y * 3) * 5); let d = k.clamp(1 - y / .34, 0, 1) ** 1.5 * .7 + w * .035;
    if (y > 2.085 && y < 2.112 || y > 2.283 && y < 2.3) d += .16; c.lerp(soot, d); if (y > 2.6) c.lerp(chalk, (y - 2.6) * .9);
  });

  // ---- inside: floor, ceiling and lamp, backboard with notices, shelf and the A and B button telephone
  glow.push(slab(-.404, .404, .1, .132, -.404, .404, 0x35302a), slab(-.404, .404, 2.03, 2.076, -.404, .404, 0x5d5138));
  glow.push(k.put(far ? k.box(.16, .04, .16, 0xffdfa6) : k.lathe([[0, -.045], [.045, -.035], [.07, 0]], 0xffdfa6, 10), { at: [0, 2.03, 0] }));
  const AW = 1024, AH = 1440; // one printed sheet for everything flat inside
  const pic = (w, h, x, y, z, [px, py, pw, ph], geo) => { const g = k.paint(geo ?? new THREE.PlaneGeometry(w, h), 0xffffff), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (px + u.getX(i) * pw) / AW, 1 - (py + (1 - u.getY(i)) * ph) / AH); return k.put(g, { at: [x, y, z], rot: [0, PI, 0] }); };
  pics.push(pic(.785, 1.9, 0, 1.08, .396, [0, 0, 595, 1440]));
  if (far) matte.push(k.box(.24, .54, .13, 0x1c1d20, -.045, 1.36, .31), k.box(.74, .03, .2, 0x5a3820, 0, 1.055, .285));
  if (!far) {
    const BL = 0x17181a, at = (x, y, z, ...g) => k.put(g, { at: [x, y, z] });
    // (seen from the door, +x is on the left)
    matte.push(at(0, 0, 0, block(.4, .66, .018, .005, 0x7a5532, 0, 1.4, .376)));
    metal.push(at(0, 0, 0, block(.245, .3, .15, .012, 0x3b3d40, -.045, 1.235, .23), block(.215, .014, .1, .003, 0x56585b, -.045, 1.392, .265)));
    matte.push(at(0, 0, 0, block(.2, .2, .085, .022, BL, -.045, 1.545, .293), k.cyl(.074, .082, .022, BL, 16, -.045, 1.545, .284, PI / 2)));
    pics.push(pic(0, 0, -.045, 1.545, .2725, [620, 20, 380, 380], new THREE.CircleGeometry(.072, 16)));
    metal.push(k.cyl(.024, .026, .006, 0xc9cbcc, 10, -.045, 1.545, .27, PI / 2));
    for (const [x, u] of [[.03, 0], [-.12, 1]]) { metal.push(k.cyl(.021, .023, .022, 0xc4c6c8, 8, x, 1.29, .222, PI / 2)); pics.push(pic(0, 0, x, 1.29, .2105, [620 + u * 130, 420, 120, 120], new THREE.CircleGeometry(.0165, 8))); }
    pics.push(pic(.1, .036, -.045, 1.352, .229, [620, 560, 360, 130]));
    matte.push(block(.07, .05, .012, .001, 0x08090a, -.045, 1.14, .2245)); metal.push(block(.084, .064, .006, .002, 0x9a9c9e, -.045, 1.14, .226));
    // handset on its hook, with a plaited cord
    const hx = .13; matte.push(k.tube([[hx, 1.47, .325], [hx, 1.5, .302], [hx, 1.56, .296], [hx, 1.62, .302], [hx, 1.65, .325]], .0135, BL, 7, 6), k.cyl(.03, .024, .036, BL, 9, hx, 1.462, .338, PI / 2 - .25), k.cyl(.028, .022, .034, BL, 9, hx, 1.658, .338, PI / 2 + .25));
    metal.push(k.box(.05, .012, .06, 0xb9bbbd, hx - .012, 1.605, .345)); matte.push(k.tube([[hx, 1.45, .34], [hx + .03, 1.33, .32], [hx + .02, 1.18, .31], [hx - .02, 1.12, .32], [.07, 1.16, .33]], .0055, 0x4a3220, 9, 3));
    // shelf with the directories below it
    matte.push(block(.74, .026, .2, .004, 0x6a4326, 0, 1.055, .185), k.box(.02, .1, .16, 0x5a3820, .3, .995, .31), k.box(.02, .1, .16, 0x5a3820, -.3, .995, .31));
    [[0x9b2f2a, .05], [0x2f5a4a, .044], [0xc9a23c, .052], [0x2d4870, .046]].forEach(([c, w], i) => { const x = .17 - i * .108; matte.push(k.box(w, .27, .19, c, x, .895, .3), k.box(w - .008, .262, .18, 0xd8cfb8, x, .888, .301)); pics.push(pic(w * .9, .2, x, .9, .2045, [620 + i * 90, 720, 80, 300])); });
    metal.push(k.box(.46, .012, .012, 0x6c6e70, .008, .755, .22), k.box(.46, .012, .012, 0x6c6e70, .008, .755, .37));
  }
  const sheet = k.decal(k.merge(pics), AW, AH, c => {
    const font = (s, w = 700) => `${w} ${s}px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineCap = 'round';
    const wall = c.createLinearGradient(0, 0, 0, 1440); wall.addColorStop(0, '#e8cf98'); wall.addColorStop(.3, '#c9ac74'); wall.addColorStop(.58, '#947a4e'); wall.addColorStop(.581, '#5a4630'); wall.addColorStop(1, '#2c2118'); c.fillStyle = wall; c.fillRect(0, 0, 1024, 1440);
    c.fillStyle = '#3b2a1c'; c.fillRect(0, 836, 595, 10); for (let i = 1; i < 6; i++) { c.fillStyle = 'rgba(20,12,6,.5)'; c.fillRect(i * 99, 846, 3, 600); }
    const note = (x, y, w, h, bg, head, ink, lines, hd = '#fff', hb = ink) => { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + 3, y + 4, w, h); c.fillStyle = bg; c.fillRect(x, y, w, h); c.fillStyle = hb; c.fillRect(x, y, w, h * .22); c.fillStyle = hd; c.font = font(h * .13); c.fillText(head, x + w / 2, y + h * .115, w * .92); c.fillStyle = ink; for (let i = 0; i < lines; i++) c.fillRect(x + w * .1, y + h * (.32 + i * .6 / lines), w * (.8 - k.hash(i, x) * .35), Math.max(2, h * .022)); };
    note(170, 40, 255, 130, '#efe8d2', 'EMERGENCY CALLS', '#a3161c', 0); c.fillStyle = '#a3161c'; c.font = font(76); c.fillText('999', 297, 122);
    note(20, 215, 112, 190, '#efe8d2', 'HOW TO CALL', '#23372f', 7); note(466, 215, 112, 160, '#e8dfc4', 'CHARGES', '#2b3550', 6); note(470, 420, 104, 140, '#e6c95a', 'TAXIS', '#1a1a1a', 4); note(24, 450, 104, 110, '#f2eee2', 'LOST CAT', '#333', 3);
    c.fillStyle = '#0d0e10'; c.beginPath(); c.arc(810, 210, 190, 0, 7); c.fill(); // dial
    c.strokeStyle = '#4b4e52'; c.lineWidth = 5; c.beginPath(); c.arc(810, 210, 180, 0, 7); c.stroke();
    '1234567890'.split('').forEach((q, i) => { const a = -PI * .28 - i * PI * .163, x = 810 + Math.cos(a) * 134, y = 210 + Math.sin(a) * 134; c.fillStyle = '#f2ede0'; c.beginPath(); c.arc(x, y, 31, 0, 7); c.fill(); c.fillStyle = '#15161a'; c.font = font(38); c.fillText(q, x, y + 2); });
    c.fillStyle = '#e9e2cf'; c.beginPath(); c.arc(810, 210, 68, 0, 7); c.fill(); ['A', 'B'].forEach((q, i) => { c.fillStyle = '#d9d9d6'; c.fillRect(620 + i * 130, 420, 120, 120); c.fillStyle = '#111'; c.font = font(92); c.fillText(q, 680 + i * 130, 484); });
    c.fillStyle = '#0f1012'; c.fillRect(620, 560, 360, 130); c.fillStyle = '#e8e2d0'; c.font = font(40); c.fillText('INSERT COINS', 800, 598); c.fillText('1d   6d   1/-', 800, 652);
    ['#9b2f2a', '#2f5a4a', '#c9a23c', '#2d4870'].forEach((q, i) => { const x = 620 + i * 90; c.fillStyle = q; c.fillRect(x, 720, 80, 300); c.save(); c.translate(x + 40, 870); c.rotate(PI / 2); c.fillStyle = i === 2 ? '#1c1a14' : '#f0e8d2'; c.font = font(46); c.fillText(['A - D', 'E - K', 'L - R', 'S - Z'][i], 0, 2); c.restore(); });
  }, { glow: .8, key: 'k2-inside', rough: .7 });
  const sign = k.decal(k.merge(signs), 1024, 160, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#eee0bd'); g.addColorStop(.5, '#fff3d6'); g.addColorStop(1, '#ecdcb4'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#15110f'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = "600 116px 'Times New Roman', Times, Georgia, serif"; const t = 'TELEPHONE', W = [...t].map(q => c.measureText(q).width), gap = (w * .88 - W.reduce((p, q) => p + q, 0)) / 8; let x = w * .06; [...t].forEach((q, i) => { c.fillText(q, x + W[i] / 2, h * .54); x += W[i] + gap; });
    const e = c.createLinearGradient(0, 0, 0, 14); e.addColorStop(0, 'rgba(60,30,10,.5)'); e.addColorStop(1, 'rgba(60,30,10,0)'); c.fillStyle = e; c.fillRect(0, 0, w, 14);
  }, { glow: 1.5, key: 'k2-sign', rough: .25 });
  return { parts: { paint, clear, glow, matte, metal, gold }, extra: [sheet, sign] };
}
