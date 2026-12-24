// The hut in the middle of Soho Square (c. 1925-6). The tiled roof is a cleaned-up scan; the timber frame below it is modelled from the same scan.
// Built in the hut's own frame (gabled doorways at +x and -x, arcades at +z and -z), then turned so that +x looks north up the garden.
const TURN = 113.7 * Math.PI / 180, W = 2.72, R = 3.2;            // W: length of each of the eight sides, R: middle of a side from the centre
export const meta = {
  id: 'soho_hut', name: 'Soho Square hut',
  about: 'It looks like a Tudor gardener\'s hut, but it was built in the 1920s to disguise an electricity substation under the square.',
  kind: 'landmark',
  at: [51.515292, -0.132198],
  replaces: [745],
};
const OAK = 0x2a2521, WHITE = 0xe4dfd2, TILE = 0x5e483d, PI = Math.PI;

const mats = new Map();
function finish(m) { if (!mats.has(m.uuid)) { const q = m.clone(); q.roughness = .9; q.side = 2; q.vertexColors = true; q.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(.05, .036, .028);'); }; q.customProgramCacheKey = () => 'soho-hut-roof'; mats.set(m.uuid, q); } return mats.get(m.uuid); }

export async function build(k, detail) {
  const far = detail > 0, { hash, put, plate, box, shade } = k, parts = { matte: [], plain: [], window: [], paint: [], gold: [], stone: [], glow: [], metal: [], leaf: [] };
  const orb = (r, hex, ...p) => k.paint(new k.THREE.IcosahedronGeometry(r, r > .2 ? 2 : r > .045 ? 1 : 0), hex, ...p);
  const ringlet = (R, r, hex, ...p) => k.paint(new k.THREE.TorusGeometry(R, r, 5, 18), hex, ...p);
  let seq = 0; const dye = (hex, a = .16) => new k.THREE.Color(hex).multiplyScalar(1 - a / 2 + hash(++seq, 7) * a).getHex();
  /** a timber: centre, size, and turn in the plane of the wall */
  const T = (w, h, d, x, y, z, rz = 0) => { const c = dye(OAK, .5); return far ? box(w, h, d, c, x, y, z, 0, 0, rz) : put(plate([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d, c, [], Math.min(.014, w / 5, h / 5)), { at: [x, y, z], rot: [0, 0, rz + (hash(seq, 3) - .5) * .006] }); };
  const brace = (a, b, w, d, z) => T(w, Math.hypot(b[0] - a[0], b[1] - a[1]), d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, Math.atan2(b[1] - a[1], b[0] - a[0]) - PI / 2);
  const place = (o, a, r, out = parts) => { for (const s in o) for (const g of [o[s]].flat(3)) out[s].push(put(g, { at: [Math.sin(a) * r, 0, Math.cos(a) * r], rot: [0, a, 0] })); };
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

  // ---- a leaded window with trefoil heads: n lights in w by h, sill at y, wall face at z = 0
  const trefoil = (w, h) => { const r = w / 2, s = h - w * .86, p = [[-r, 0], [r, 0]], q = w * .27; const lobe = (cx, cy, a0, a1) => { for (let i = 0; i <= 5; i++) { const a = a0 + (a1 - a0) * i / 5; p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); } }; lobe(r - q, s + q * .2, 0, PI * .62); lobe(0, s + w * .56, -PI * .12, PI * 1.12); lobe(-r + q, s + q * .2, PI * .38, PI); return p; };
  function windowRow(n, w, h, x, y) {
    const o = { matte: [], window: [], metal: [] }, p = w / n, lw = p - .055;
    o.window.push(box(w, h, .02, 0x20262a, x, y + h / 2, -.085));
    if (far) { for (let i = 0; i <= n; i++) o.matte.push(T(.06, h, .08, x - w / 2 + i * p, y + h / 2, 0)); return o; }
    o.matte.push(put(plate(rect(-w / 2, 0, w / 2, h), .07, OAK, Array.from({ length: n }, (_, i) => trefoil(lw, h - .075).map(([a, b]) => [a + (i - (n - 1) / 2) * p, b + .03]))), { at: [x, y, -.02] }));
    for (let i = 0; i < n; i++) { const cx = x + (i - (n - 1) / 2) * p; for (let j = 1; j < 3; j++) o.metal.push(box(.007, h - .06, .007, 0x5d6062, cx - lw / 2 + j * lw / 3, y + h / 2, -.068)); for (let j = 1; j < 5; j++) o.metal.push(box(lw, .007, .007, 0x5d6062, cx, y + j * h / 5, -.068)); }
    o.matte.push(T(w + .1, .06, .16, x, y - .01, .03)); return o;
  }
  const plaster = (pts, y0, holes = [], hex = WHITE) => shade(plate(pts, .06, hex, holes), (x, y, z, c) => { const top = Math.max(0, 1 - Math.abs(y - y0) / .3); c.multiplyScalar(1 - .1 * top); });

  // ---- upper storey: eight sides between bressummer (2.42..2.66) and eaves
  const Y0 = 2.42, Y1 = 2.67, Y2 = 4.12;
  function side(kind) {
    const o = { matte: [], plain: [], window: [], metal: [] }, add = q => { for (const s in q) (o[s] ??= []).push(...[q[s]].flat()); }, h = Y2 - Y1;
    o.matte.push(T(W + .14, Y1 - Y0, .24, 0, (Y0 + Y1) / 2, 0), T(W + .06, .05, .3, 0, Y1 + .01, .02), T(W + .1, .16, .2, 0, Y2 - .06, 0)); // bressummer, its moulding, wall plate
    const ww = 1.12, wy = 3.32, wh = .62;
    o.plain.push(put(plaster(rect(-W / 2, 0, W / 2, h), h, [rect(-ww / 2, wy - Y1, ww / 2, wy - Y1 + wh)]), { at: [0, Y1, 0] }));
    add(windowRow(3, ww, wh, 0, wy));
    for (const s of [-1, 1]) o.matte.push(T(.1, h, .14, s * (ww / 2 + .05), Y1 + h / 2, .01));
    o.matte.push(T(ww, .09, .13, 0, wy - .05, .01));
    if (kind === 'fan') { const b = [0, Y1 + .02], t = wy - .09; o.matte.push(T(.1, t - Y1, .13, 0, (t + Y1) / 2, .006)); for (const s of [-1, 1]) o.matte.push(brace([s * .06, b[1]], [s * .5, t], .095, .12, .004)); }
    else for (const x of [-.28, 0, .28]) o.matte.push(T(.085, wy - Y1, .13, x, (wy + Y1) / 2, .006));
    return o;
  }
  for (let i = 0; i < 8; i++) if (i % 4 !== 2) place(side(i % 2 ? 'studs' : 'fan'), i * PI / 4, R + .03);
  // corner posts of the upper storey, turned to the corner
  const at8 = (i, r = R) => { const a = (i + .5) * PI / 4, q = r / Math.cos(PI / 8); return [Math.sin(a) * q, Math.cos(a) * q, a]; };
  for (let i = 0; i < 8; i++) { const [x, z, a] = at8(i, R + .02); parts.matte.push(put(T(.2, Y2 - Y0, .2, 0, (Y0 + Y2) / 2, 0), { at: [x, 0, z], rot: [0, a, 0] })); }

  // ---- arcades: posts and round arches with carved spandrels
  const SP = 1.62, half = W / 2 - .06;
  function arch(w) {
    const n = far ? 8 : 20, s = w / 2, rise = Y0 - SP - .1, e = t => [Math.cos(t) * s * .97, SP + Math.sin(t) * rise], pts = [[-s, Y0], [-s, SP], ...Array.from({ length: n + 1 }, (_, i) => e(PI - i / n * PI)), [s, SP], [s, Y0]], o = { matte: [plate(pts.reverse(), .11, dye(OAK, .2))] };
    if (far) return o;
    for (let i = 0; i < n; i++) { const a = e(i / n * PI), b = e((i + 1) / n * PI); o.matte.push(k.rod([a[0], a[1], .06], [b[0], b[1], .06], .026, 0x3b342d, .026, 6)); }
    for (const m of [-1, 1]) { // a carved leaf and roundel in each corner
      const cx = m * (s - .19), cy = Y0 - .19; for (const z of [.055]) { o.matte.push(ringlet(.105, .016, 0x51473d, cx, cy, z)); for (let j = 0; j < 4; j++) { const a = j * PI / 2 + PI / 4; o.matte.push(put(orb(.04, 0x5a4f43), { scale: [1, 1, .5], at: [cx + Math.cos(a) * .045, cy + Math.sin(a) * .045, z] })); } }
      for (let j = 0; j < 3; j++) { const q = put(orb(.05, 0x4d4339), { scale: [.55, 1.5, .4], rot: [0, 0, m * (-.15 + j * .16)], at: [m * (s - .07 - j * .025), Y0 - .42 - j * .115, .055] }); o.matte.push(q); }
    }
    return o;
  }
  for (const i of [0, 1, 3, 4, 5, 7]) place(arch(W - .2), i * PI / 4, R - .02);
  const post = (x, z, a) => { const o = [T(.21, SP, .21, 0, SP / 2, 0), T(.2, Y0 - SP, .2, 0, (SP + Y0) / 2, 0), T(.27, .07, .27, 0, SP + .02, 0), T(.24, .04, .24, 0, SP - .05, 0), T(.26, .16, .26, 0, .08 + .045, 0)]; parts.matte.push(...o.map(g => put(g, { at: [x, 0, z], rot: [0, a, 0] }))); parts.stone.push(put(box(.34, .09, .34, 0x9a958a, 0, .05, 0), { at: [x, 0, z], rot: [0, a, 0] })); };
  for (const i of [0, 3, 4, 7]) { const [x, z, a] = at8(i, R - .04); post(x, z, a); }

  // ---- the closed core: two long rendered walls under the arcades
  const CX = 3.24, CZ = 1.4, H = 2.56;
  for (const s of [0, 1]) {
    const o = { plain: [shade(plate(rect(-CX, 0, CX, H), .06, WHITE), (x, y, z, c) => c.multiplyScalar(y < .4 ? .78 : y > 2.4 ? .8 : 1))], matte: [T(CX * 2, .14, .14, 0, .115, .02), T(CX * 2, .12, .13, 0, H - .08, .02)] };
    for (let i = -3; i <= 3; i++) if (!far || i % 2) o.matte.push(T(.1, H, .12, i * .84, H / 2, .02));
    if (!far) o.plain.push(...Array.from({ length: 8 }, (_, i) => { const g = plate(rect(-.35, .2, .35, H - .15), .012, WHITE); return put(shade(g, (x, y, z, c) => { const d = Math.max(0, 1 - y / .75); c.multiplyScalar((1 - .3 * d * d) * (.96 + hash(i, s) * .06)); c.g *= 1 - .02 * d; c.b *= 1 - .08 * d; }), { at: [(i - 3.5) * .84, 0, .031] }); }));
    if (!far) for (const x of [-1.68, 0, 1.68]) { const y = 1.86; o.matte.push(T(.17, .5, .1, x, 2.2, .1), T(.21, .06, .15, x, y + .07, .1)); }
    place(o, s * PI, CZ);
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { parts.matte.push(put(T(.24, H + .1, .24, 0, H / 2 + .05, 0), { at: [x * (CX + .06), 0, z * CZ] }), put(T(.31, .07, .31, 0, SP + .02, 0), { at: [x * (CX + .06), 0, z * CZ] }), put(T(.3, .2, .3, 0, .145, 0), { at: [x * (CX + .06), 0, z * CZ] })); }
  // ceiling over the walk, with joists
  const ring8 = r => Array.from({ length: 8 }, (_, i) => at8(i, r).slice(0, 2));
  parts.plain.push(k.prism(ring8(R), H - .02, H + .04, 0xc9c2b2)); if (!far) for (const z of [-1, 1]) for (let i = -3; i <= 3; i++) { const x = i * .62, len = 1.65 - Math.max(0, Math.abs(x) - 1.3) * .9; parts.matte.push(box(.09, .11, len, dye(OAK, .3), x, H - .06, z * (CZ + len / 2))); }

  // ---- doorways and the gabled bays above them
  const DW = 1.62, DH = 2.12;
  const four = (w, h, y = 0) => { const r = w / 2, s = h - w * .2, p = [[-r, y], [r, y]]; for (let i = 0; i <= 12; i++) { const t = i / 12 * 2 - 1, u = Math.abs(t); p.push([-t * r, s + w * .2 * (1 - (u < .8 ? u * .62 : .496 + .504 * (1 - Math.sqrt(1 - ((u - .8) / .2) ** 2))))]); } return p; };
  const BZ = .98, BY = .8;                                        // half-width of the bay and how far it stands out
  const line = up => [[0, 5.66 + up], [.2, 5.41 + up], [.4, 5.12 + up], [.6, 4.86 + up], [.8, 4.62 + up], [1, 4.43 + up], [1.2, 4.29 + up], [1.42, 4.19 + up]];
  for (const s of [0, 1]) {
    const o = { matte: [], plain: [], window: [], metal: [], paint: [], gold: [], stone: [], glow: [] }, add = q => { for (const t in q) o[t].push(...[q[t]].flat()); }, up = s ? .05 : 0;
    // ground floor, wall face at z = 0
    o.plain.push(shade(plate(rect(-CZ, 0, CZ, H), .06, WHITE, [rect(-DW / 2 - .02, .001, DW / 2 + .02, DH + .2)]), (x, y, z, c) => c.multiplyScalar(y < .3 ? .8 : 1)));
    for (const m of [-1, 1]) o.matte.push(T(.17, H, .2, m * (DW / 2 + .085), H / 2, .05));
    o.matte.push(plate([...rect(-DW / 2, DH - .4, DW / 2, DH + .34)], .12, OAK, [four(DW - .02, DH, DH - .39)]));
    o.paint.push(plate(four(DW, DH - .02, .05), .05, 0x1c1916)); 
    if (!far) {
      for (const m of [-1, 1]) for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const pw = .29, ph = [.62, .5, .42][r], y = [.2, .95, 1.55][r] - (r === 2 && (c === 1) ? 0 : 0), h2 = r === 2 && c === 1 ? ph - .1 : ph; const x = m * (.215 + c * .355); o.paint.push(put(plate(rect(-pw / 2, 0, pw / 2, h2), .03, 0x2a2521, [], .012), { at: [x, y, .03] })); }
      o.paint.push(box(.05, DH - .1, .03, 0x2b2622, 0, DH / 2 + .02, .035)); for (const y of [.36, 1.5]) for (const m of [-1, 1]) o.metal.push(box(.5, .045, .012, 0x26282a, m * .54, y + .5, .052));
      o.gold.push(orb(.032, 0x9a7a3c, .1, 1.06, .075), k.cyl(.034, .034, .01, 0x8a6c34, 12, .1, 1.06, .03, PI / 2)); o.metal.push(k.rbox(.07, .09, .03, .012, 0x777a7c, -.1, 1.04, .05), k.torus(.025, .006, 0x9a9da0, -.1, 1.1, .05));
    }
    o.stone.push(box(DW + .3, .1, .42, 0x8f8a80, 0, .05, .12));
    // curved brackets carrying the bay
    for (const m of [-1, 1]) { const n = far ? 4 : 10, p = [[0, 1.72], [.1, 1.72]]; for (let i = 0; i <= n; i++) { const a = i / n * PI / 2; p.push([.1 + (1 - Math.cos(a)) * (BY - .12), 1.72 + Math.sin(a) * .62]); } p.push([BY, 2.44], [0, 2.44]); o.matte.push(put(plate(p, .13, dye(OAK, .2), [], far ? 0 : .01), { at: [m * (BZ - .02), 0, .06], rot: [0, -PI / 2, 0] })); }
    // the bay: floor, cheeks, front
    const z = BY + .08, yT = 4.2; o.matte.push(T(BZ * 2 + .12, .26, .2, 0, 2.55, z), T(BZ * 2 + .2, .05, .26, 0, 2.69, z + .01), box(BZ * 2, .05, BY, 0x2a2622, 0, 2.5, BY / 2 + .05));
    for (const m of [-1, 1]) {
      const c = { matte: [T(BY + .1, .24, .16, 0, 2.55, 0), T(BY, .1, .12, 0, 3.24, .01), T(BY, .14, .13, 0, yT - .1, .01)], plain: [put(plaster(rect(-BY / 2, 0, BY / 2, yT - 2.6), yT - 2.6), { at: [0, 2.6, 0] })] };
      for (const t in c) for (const g of c[t]) o[t].push(put(g, { at: [m * (BZ - .02), 0, BY / 2 + .05], rot: [0, m * PI / 2, 0] }));
      o.matte.push(T(.15, yT - 2.45, .17, m * (BZ - .02), (yT + 2.45) / 2, z));
      // strip of octagon wall beside the bay
      o.plain.push(put(plaster(rect(-.2, 0, .2, Y2 - 2.5), Y2 - 2.5), { at: [m * (BZ + .2), 2.5, .02] })); o.matte.push(T(.4, .22, .2, m * (BZ + .2), 2.55, .03));
    }
    const wy = 3.3, wh = .64, ww = BZ * 2 - .17; o.plain.push(put(plaster(rect(-ww / 2, 0, ww / 2, wy - 2.68), .7), { at: [0, 2.68, z] }));
    for (let i = -1.5; i <= 1.5; i++) o.matte.push(T(.09, wy - 2.68, .12, i * ww / 4 * 1 + (i > 0 ? .0 : 0), (wy + 2.68) / 2, z + .01));
    o.matte.push(T(ww + .1, .09, .14, 0, wy - .04, z + .01)); { const q = windowRow(4, ww, wh, 0, wy); for (const t in q) q[t].forEach(g => put(g, { at: [0, 0, z] })); add(q); }
    o.matte.push(T(BZ * 2 + .16, .16, .22, 0, 4.02, z + .02));
    // gable: plaster, king post, fan of braces, then shaped bargeboards
    const L = line(up); o.plain.push(put(plate([[-.95, 4.06], [.95, 4.06], [.95, 4.3 + up], [.7, 4.58 + up], [.36, 5.02 + up], [0, 5.46 + up], [-.36, 5.02 + up], [-.7, 4.58 + up], [-.95, 4.3 + up]], .05, 0xddd6c4), { at: [0, 0, z] }));
    o.matte.push(T(.1, 1.3, .12, 0, 4.73, z + .02)); for (const m of [-1, 1]) o.matte.push(brace([m * .05, 4.12], [m * .5, 4.86], .09, .11, z + .015));
    const low = L.map(([x, y], i) => [Math.max(0, x - (i > 5 ? -.0 : .13)), y - (i === 7 ? .2 : .235)]), zB = z + .29;
    for (const m of [-1, 1]) {
      const pts = [...L.map(([x, y]) => [m * x, y - .015]), ...low.slice().reverse().map(([x, y]) => [m * x, y])]; o.matte.push(put(plate(m > 0 ? pts.reverse() : pts, .06, 0x2a2521, [], far ? 0 : .01), { at: [0, 0, zB] }));
      if (!far) for (let i = 0; i < 7; i++) { const [a, b] = [L[i], L[i + 1]]; o.matte.push(k.rod([m * a[0], a[1] - .05, zB + .035], [m * b[0], b[1] - .05, zB + .035], .02, 0x342e28, .02, 6)); const c = [m * (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .145, zB + .032]; o.matte.push(put(orb(.034, 0x3b342d), { at: c, scale: [1, 1, .5] })); }
      // verge tiles, and the soffit under them
      for (let i = 0; i < 7; i++) { const a = L[i], b = L[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(b[1] - a[1], (b[0] - a[0])), nn = far ? 1 : 2; for (let j = 0; j < nn; j++) { const u = (j + .5) / nn; o.matte.push(put(box(len / nn + .03, .03, .27, dye(TILE, .5)), { at: [m * (a[0] + (b[0] - a[0]) * u), a[1] + (b[1] - a[1]) * u + .008, zB - .075], rot: [0, 0, m * t + m * .03] })); } o.matte.push(put(box(len + .02, .03, 1.2, 0x241f1b), { at: [m * (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .085, z - .29], rot: [0, 0, m * t] }), put(box(len + .02, .02, 1.7, 0x4b4335), { at: [m * (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .06, z - .55], rot: [0, 0, m * t] })); }
    }
    for (const m of [-1, 1]) for (let j = 0; j < (far ? 1 : 6); j++) { const w = far ? .95 : .165; o.matte.push(put(box(w - .006, .028, .3, dye(hash(j, s) > .75 ? 0x55533c : TILE, .5)), { at: [m * 1.33, 4.225 + up, far ? z - .28 : z + .12 - j * .165], rot: [0, m * PI / 2, 0] })); const g = o.matte[o.matte.length - 1]; put(g, { at: [-m * 1.33, -4.225 - up, 0] }); put(g, { rot: [0, 0, -m * .42] }); put(g, { at: [m * 1.33, 4.225 + up, 0] }); }
    if (!far) o.matte.push(put(k.lathe([[.001, -.16], [.03, -.13], [.045, -.08], [.02, -.03], [.05, 0], [.05, .3]], 0x2a2521, 10), { at: [0, 5.36 + up, zB + .02] }));
    // lantern over the door
    if (!far) { const y = 2.2, lz = .5; o.metal.push(k.rod([0, 2.48, lz], [0, y + .13, lz], .01, 0x1a1a1a), k.spire(.1, y + .06, y + .15, 0x1c1d1e, 6), k.cyl(.07, .06, .02, 0x1c1d1e, 6, 0, y - .13, lz)); put(o.metal[o.metal.length - 2], { at: [0, 0, lz] }); o.glow.push(k.cyl(.07, .052, .17, 0xffd79a, 6, 0, y - .03, lz)); }
    place(o, s ? -PI / 2 : PI / 2, CX + .1);
  }

  // ---- eaves: a clean course of tiles under the scan's worn edge, rafter feet and soffit
  const EAVE = [3.78, 3.87, 3.9, 3.95, 3.76, 3.79, 3.9, 3.93], ye = 4.05, sl = .56;
  const crn = (r0) => Array.from({ length: 8 }, (_, i) => { const a = i * PI / 4, b = (i + 1) * PI / 4, p = r0(i), q = r0((i + 1) % 8), d = Math.sin(b - a); return [(p * Math.cos(b) - q * Math.cos(a)) / -d, (q * Math.sin(a) - p * Math.sin(b)) / -d]; });
  const outer = crn(i => EAVE[i]), inn = crn(() => R - .05);
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4, A = outer[(i + 7) % 8], B = outer[i], len = Math.hypot(B[0] - A[0], B[1] - A[1]), mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], tn = [Math.cos(a), -Math.sin(a)], off = mid[0] * tn[0] + mid[1] * tn[1], g = [], n = far ? 1 : Math.round(len / .17), w = len / n;
    for (let j = 0; j < n; j++) g.push(put(box(w - (far ? 0 : .006), .028, .4, dye(hash(i, j) > .72 ? 0x5d5a40 : TILE, .5)), { at: [off + (j - (n - 1) / 2) * w, ye + .4 * .5 * sl - .035 + (far ? 0 : (hash(j, i) - .5) * .012), EAVE[i] - .185], rot: [.51, 0, (far ? 0 : hash(i, j + 40) - .5) * .02] }));
    if (i % 4 !== 2) parts.matte.push(...g.map(q => put(q, { rot: [0, a, 0] })));
    if (!far && i % 4 !== 2) for (let j = 0; j < 7; j++) { const x = off * .5 + (j - 3) * .42; parts.matte.push(put(put(box(.075, .1, EAVE[i] - R + .1, dye(OAK, .3)), { at: [x, 4.09, (EAVE[i] + R) / 2 - .05], rot: [.5, 0, 0] }), { rot: [0, a, 0] })); }
    const C = inn[(i + 7) % 8], D = inn[i]; parts.matte.push(k.skin([[[C[0], 4.36, C[1]], [D[0], 4.36, D[1]]], [[A[0] * .985, ye - .012, A[1] * .985], [B[0] * .985, ye - .012, B[1] * .985]]], 0x453a30));
  }

  // ---- the roof itself, from the scan
  const verge = z => { const L = line(0); for (let i = 0; i < 7; i++) if (z <= L[i + 1][0]) return k.lerp(L[i][1], L[i + 1][1], (z - L[i][0]) / (L[i + 1][0] - L[i][0])); return 4.19; };
  const extra = (await k.scan(far ? 'soho_hut_far' : 'soho_hut')).map(p => {
    const g = p.geo.clone(); g.rotateY(.03); const P = g.attributes.position, ix = g.index.array, o = [], a = new k.THREE.Vector3(), b = a.clone(), c = a.clone();
    for (let i = 0; i < ix.length; i += 3) {
      a.fromBufferAttribute(P, ix[i]); b.fromBufferAttribute(P, ix[i + 1]); c.fromBufferAttribute(P, ix[i + 2]); const lo = Math.min(a.y, b.y, c.y), x = Math.abs(a.x + b.x + c.x) / 3, y = (a.y + b.y + c.y) / 3, z = Math.abs(a.z + b.z + c.z) / 3; if (lo < 3.9 || (lo < 4.26 && Math.hypot((a.x + b.x + c.x) / 3 + 1.4, (a.z + b.z + c.z) / 3 - 3.4) < .5) || (x > 3.75 && y < verge(z) - .15)) continue;
      const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(), over = n.y < 0 && y > 4.3, oct = Math.max(x, z, (x + z) * Math.SQRT1_2); if (over) n.negate(); if (n.y < .12 && y < 4.35 && !far) continue; if (y < 4.16 && oct < 3.45 && x < 3.5) continue; if (x > 3.7 && n.y < (far ? .2 : .42)) continue; if (Math.max(Math.abs(a.x), Math.abs(b.x), Math.abs(c.x)) > (far ? 4.6 : 4.43)) continue; o.push(ix[i], ix[i + (over ? 2 : 1)], ix[i + (over ? 1 : 2)]);
    }
    g.setIndex(o); const C = new Float32Array(P.count * 3); // even out the sunlight the photographs were taken in, and calm the one pale new ridge tile
    for (let i = 0; i < P.count; i++) { a.fromBufferAttribute(P, i); const t = a.z / (Math.hypot(a.x, a.z) + .3), s = 1.32 - .3 * t, w = Math.hypot(a.x + 1.35, a.y - 4.35, a.z - 3.35) < .5 ? k.lerp(.3, 1, k.clamp((Math.hypot(a.x + 1.35, a.y - 4.35, a.z - 3.35) - .3) / .2, 0, 1)) : 1; C.set([s * w * 1.02, s * w, s * w * .97], i * 3); }
    g.setAttribute('color', new k.THREE.BufferAttribute(C, 3)); return { geo: g, mat: finish(p.mat), tag: 'roof' };
  });
  { // boarding just under the scan, ruled into tile courses, so that a gap shows neither daylight nor a bald patch
    const prof = [[3.7, 4.05], [3.45, 4.2], [2.9, 4.6], [2, 5.62], [1, 6.88], [.2, 7.86]], rows = []; if (far) rows.push(...prof); else for (let i = 0; i < 5; i++) { const m = 2 * Math.round(Math.hypot(prof[i + 1][0] - prof[i][0], prof[i + 1][1] - prof[i][1]) / .1); for (let j = 0; j < m; j++) { const u = (j % 2 ? j + .8 : j) / m; rows.push([0, 1].map(q => k.lerp(prof[i][q], prof[i + 1][q], u))); } } if (!far) rows.push(prof[5]);
    const g = k.skin(rows.map(([q, y]) => ring8(q).map(([x, z]) => [x, y, z])), 0x5c4a41, { closeU: true, smooth: false }), at = new Map(rows.map(([, y], i) => [Math.round(y * 1e3), i % 2])); parts.matte.push(far ? g : k.shade(g, (x, y, z, c) => c.multiplyScalar(at.get(Math.round(y * 1e3)) ? 1.1 : .5)));
  }
  parts.matte.push(k.lathe([[.3, 7.86], [.26, 7.98], [.15, 8.12], [.06, 8.2], [.001, 8.21]], 0x7d7a70, far ? 8 : 16)); // mortar cap

  // ---- York stone apron, cut to an octagon
  const clip = (poly, r) => { for (let i = 0; i < 8; i++) { const nx = Math.sin(i * PI / 4), nz = Math.cos(i * PI / 4), o = []; for (let j = 0; j < poly.length; j++) { const p = poly[j], q = poly[(j + 1) % poly.length], a = p[0] * nx + p[1] * nz - r, b = q[0] * nx + q[1] * nz - r; if (a <= 0) o.push(p); if (a * b < 0) { const t = a / (a - b); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } poly = o; if (poly.length < 3) return null; } return poly; };
  const AP = 4.9; parts.plain.push(k.prism(ring8(AP).reverse(), -.12, .03, 0x6b665c));
  if (!far) { let z = -AP; for (let r = 0; z < AP; r++) { const d = .5 + hash(r, 1) * .22; let x = -AP - hash(r, 2) * .6; for (let c = 0; x < AP; c++) { const w = .55 + hash(r, c + 9) * .5, g = .007, q = clip([[x + g, z + g], [x + g, z + d - g], [x + w - g, z + d - g], [x + w - g, z + g]], AP - .03); if (q) parts.plain.push(k.prism(q, .02, .043 + hash(c, r) * .005, dye(hash(r, c) > .8 ? 0x7f786b : 0x938a7a, .26))); x += w; } z += d; } }

  // ---- the gardener has just popped inside
  if (!far) {
    const M = (s, g, at, ry = 0, rx = 0, rz = 0) => parts[s].push(put(k.merge([g].flat()), { at, rot: [rx, ry, rz] }));
    { const G = 0x2f5a3c, S = 0x4a4d4f, rim = [[[-.36, .3, -.2], [.3, .3, -.17], [.3, .3, .17], [-.36, .3, .2]], [[-.5, .58, -.31], [.52, .62, -.27], [.52, .62, .27], [-.5, .58, .31]]], tray = k.merge([rim, rim.map(q => q.slice().reverse())].map(q => k.skin(q, G, { closeU: true, smooth: false }))), at = [.45, .045, 2.12], ry = .35;
      M('matte', [tray, box(.66, .015, .36, G, -.03, .3, 0)], at, ry); M('leaf', k.shade(put(orb(.3, 0x6b4a22), { scale: [1.4, .5, .8], at: [.01, .53, 0] }), (x, y, z, c) => { const v = .6 + hash(Math.round(x * 40), Math.round(z * 40)) * .8; c.setRGB(c.r * v * 1.4, c.g * v * (.7 + v * .4), c.b * v); }), at, ry);
      for (let i = 0; i < 26; i++) { const a = hash(i, 50) * 6.28, r = hash(i, 51) * .38; M('leaf', k.card(.09, .07, 0, 0, 0), [at[0] + Math.cos(ry) * Math.cos(a) * r * 1.05 + Math.sin(ry) * Math.sin(a) * r * .5, .045 + .675 - r * .24, at[2] - Math.sin(ry) * Math.cos(a) * r * 1.05 + Math.cos(ry) * Math.sin(a) * r * .5], a, -1.2 + hash(i, 52) * .7, a); const g = parts.leaf[parts.leaf.length - 1]; shade(g, (x, y, z, c) => c.set([0xa8691f, 0x8a4a1c, 0xb98a2c, 0x6e6a2c][i % 4])); }
      M('metal', [...[-1, 1].map(s => k.tube([[.78, .2, s * .05], [.3, .27, s * .16], [-.4, .33, s * .22], [-.95, .55, s * .27]], .017, S, 14, 6)), ...[-1, 1].map(s => k.tube([[-.15, .3, s * .2], [-.32, .02, s * .23], [-.45, .02, s * .23], [-.42, .33, s * .22]], .014, S, 12, 6))], at, ry);
      M('matte', [k.torus(.155, .042, 0x17181a, .78, .2, 0), k.cyl(.1, .1, .04, 0xa8322a, 14, .78, .2, 0, PI / 2), ...[-1, 1].map(s => k.rod([-.86, .52, s * .262], [-.99, .57, s * .273], .024, 0x17181a))], at, ry); }
    // besom broom, spade and pots along the wall
    M('matte', [k.rod([0, .3, 0], [0, 1.6, 0], .014, 0x9a7a4c), k.lathe([[.09, 0], [.075, .15], [.03, .42], [.012, .46]], 0x6a4a2a, 9), k.torus(.05, .008, 0xb09a6a, 0, .3, 0, PI / 2)], [-.66, .045, 1.78], 0, -.17); M('matte', k.rod([0, .28, 0], [0, 1.02, 0], .016, 0x9a7a4c), [-.36, .045, 1.75], 0, -.2); M('metal', [plate([[-.09, .3], [-.09, .06], [0, 0], [.09, .06], [.09, .3]], .008, 0x85898c), k.rod([-.06, 1.03, 0], [.06, 1.03, 0], .014, 0x85898c)], [-.36, .045, 1.75], 0, -.2);
    const pot = (x, z, s, plant) => { M('matte', k.lathe([[.001, 0], [.1, 0], [.14, .2], [.16, .2], [.16, .26], [.135, .26], [.125, .2], [.001, .2]].map(([a, b]) => [a * s, b * s]), dye(0xa85a3a, .2), 14), [x, .045, z]); if (plant) for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .1 * s; M('leaf', put(orb(.055 * s, i % 3 ? 0x3f6a34 : plant), { scale: [1, .6, 1] }), [x + Math.cos(a) * r * (.3 + hash(i, 1)), .045 + (.27 + hash(i, 2) * .13) * s, z + Math.sin(a) * r * (.3 + hash(i, 3))], a); } };
    pot(1.55, 1.78, 1.05, 0xc23a4a); pot(1.93, 1.72, .85, 0xe0c23c); pot(-1.5, 1.72, .9); put(parts.matte[parts.matte.length - 1], {}); pot(-1.0, -1.78, 1, 0xd8d4e8); pot(-1.36, -1.72, .8, 0xc23a4a);
    // Soho's regulars: two pigeons on the flags and one on the ridge
    const bird = (x, y, z, ry, peck) => { const G = 0x7d838c, h = peck ? [[.13, .11], [.17, .06]] : [[.1, .2], [.125, .245]]; M('cloth', [k.body([{ at: [-.13, .1, 0], r: [.02, .008] }, { at: [-.06, .115, 0], r: .04 }, { at: [.02, .12, 0], r: .056 }, { at: [.075, .14, 0], r: .044 }, { at: [h[0][0], h[0][1], 0], r: .025 }], G, 10), orb(.026, 0x5a636c, h[1][0], h[1][1], 0), orb(.034, 0x4a6a5e, .088, .155, 0), ...[-1, 1].map(s => put(orb(.05, 0x6c727b), { scale: [1.7, .7, .35], at: [-.02, .125, s * .045] })), k.cyl(.002, .007, .03, 0x3a3a3a, 6, h[1][0] + .032, h[1][1] - .004, 0, 0, 0, -PI / 2)], [x, y, z], ry); M('matte', [-1, 1].map(s => k.rod([.01, .08, s * .02], [.015, 0, s * .022], .005, 0xb0564a, .005, 5)), [x, y, z], ry); };
    parts.cloth = []; bird(2.9, .045, 3.3, .6, true); bird(3.35, .045, 2.85, 2.4, false); bird(-3.5, 5.62, 0, 1.2, false);
  }
  for (const s in parts) if (!parts[s].length) delete parts[s];
  return { joints: { hut: { at: [0, 0, 0], rot: [0, TURN, 0], parts, extra } } };
}
