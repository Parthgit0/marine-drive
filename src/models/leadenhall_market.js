// Leadenhall Market, Horace Jones, 1881. Modelled in the market's own frame (u along the main avenue towards the east, v to the south),
// then turned 14.7 degrees onto the map. Four arcades meet in an octagon; each is the same shop bay stamped along both sides under a glazed barrel vault.
const TURN = -.2559, CU = .55, CV = -.15, HW = 4.15, OC = 6.85, EK = .357;            // crossing centre, half width of the avenues, crossing half depth, skew of the east arm
const toMap = ([u, v]) => [+(u * Math.cos(TURN) + v * Math.sin(TURN)).toFixed(2), +(-u * Math.sin(TURN) + v * Math.cos(TURN)).toFixed(2)];
const PLINTHS = [...[[HW, OC], [OC, HW]].flatMap(([a, b]) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([s, t]) => [CU + s * (a - .1), CV + t * (b - .1), .42]))];
export const meta = {
  id: 'leadenhall_market', name: 'Leadenhall Market',
  about: 'Horace Jones, architect of Tower Bridge and Smithfield Market, designed these arcades in 1881.',
  kind: 'landmark',
  at: [51.5128, -0.0835],
  replaces: [30454, 30455, 30456, 30457, 30458, 32740, 32741, 32742, 33037, 33038, 33040, 33042, 33043, 33045, 33046, 33047, 33048, 33049, 33050, 33051, 33052],
  open: [30454, 30458, 32740, 33048],                          // these replaced footprints are the arcades themselves: ride through them
  solid: [...PLINTHS.map(([u, v, r]) => [[u - r, v - r], [u + r, v - r], [u + r, v + r], [u - r, v + r]]),
    ...[-1, 1].flatMap(s => { const a = s * HW, b = s * (HW - .8); return [
      [[-6.6, CV + a], [-6.6, CV + b], [-55.9, -.5 + b], [-55.9, -.5 + a]], [[CU + a, 7], [CU + b, 7], [CU + b, 27.8], [CU + a, 27.8]],
      [[7.7, CV + a], [7.7, CV + b], [10.5, CV + b], [29.5, 6.6 + b], [29.5, 6.6 + a], [10.5, CV + a]], [[CU + a, -7.3], [CU + b, -7.3], [CU + b, -9.8], [CU + a, -9.8]]]; })].map(r => r.map(toMap)),
};
const MAROON = 0x6f1722, WINE = 0x4e1018, CREAM = 0xe6d9b2, IVORY = 0xf0e7cc, GREEN = 0x1e4d3c, SAGE = 0x8dab8e, GOLD = 0xd0a040, BLACK = 0x15181a, GRAN = 0x7d7976, BRICK = 0x7f4a3c, STONE = 0xcfcabd, LEAD = 0x7f868b, SLATE = 0x565c62, PANE = 0x2a343b, SILVER = 0xb4b9bc;
const SPRING = 7.6, VA = 3.85, VH = 3.05, FL = .15;               // vault: springing height, half span, rise; floor level
const TRADES = ['CHEESEMONGER', 'BUTCHER', 'OYSTER BAR', 'FLORIST', 'WINE MERCHANT', 'BAKERY', 'HATTER', 'BOOTS & SHOES', 'TEA & COFFEE', 'TAILOR', 'POULTERER', 'BOOKSELLER', 'FISHMONGER', 'CHOP HOUSE', 'STATIONER', 'CONFECTIONER'];
const SHOW = [0, 1, 2, 3, 4, 5, 7, 8, 10, 9, 1, 11, 6, 4, 11, 5];      // which painted window goes with which trade
let litMat;

export function build(k, detail) {
  const { THREE, cyl, lathe, plate, prism, put, card, paint, hash, body, roof, merge, tube } = k, far = detail > 0, PI = Math.PI, box = k.box, ball = (r, hex, ...p) => paint(new THREE.SphereGeometry(r, 6, 3), hex, ...p);
  // open-ended rods and discs without backs: nobody sees the ends, and there are thousands
  const V = p => new THREE.Vector3(...p), UP = V([0, 1, 0]), pipe = (r1, r2, h, hex, n, x, y, z) => paint(new THREE.CylinderGeometry(r1, r2, h, n, 1, true), hex, x, y, z), dot = (r, hex, n, x, y, z) => paint(new THREE.CircleGeometry(r, n), hex, x, y, z);
  const rod = (a, b, r, hex, r2 = r, n = 6) => { const A = V(a), D = V(b).sub(A), g = new THREE.CylinderGeometry(r2, r, D.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, D.clone().normalize())); A.addScaledVector(D, .5); return paint(g, hex, A.x, A.y, A.z); };
  const noBack = g => { const N = g.attributes.normal, ok = []; for (let i = 0; i < N.count; i += 3) if (N.getZ(i) > -.9) ok.push(i); const n = new THREE.BufferGeometry(); for (const [a, b] of Object.entries(g.attributes)) { const t = b.itemSize, o = new Float32Array(ok.length * 3 * t); ok.forEach((q, i) => o.set(b.array.subarray(q * t, (q + 3) * t), i * 3 * t)); n.setAttribute(a, new THREE.BufferAttribute(o, t)); } return n; };
  const all = {}, M4 = THREE.Matrix4, root = new M4().makeRotationY(TURN);
  const T = (x, y, z, ry = 0) => new M4().makeRotationY(ry).setPosition(x, y, z);
  const keep = (g, f) => { const n = new THREE.BufferGeometry(); for (const [a, b] of Object.entries(g.attributes)) { const t = b.itemSize, o = new Float32Array(f.length * 6 * t); f.forEach((q, i) => o.set(b.array.subarray(q * 6 * t, (q + 1) * 6 * t), i * 6 * t)); n.setAttribute(a, new THREE.BufferAttribute(o, t)); } return n; };
  const slab = (...a) => keep(box(...a), [0, 1, 2, 3, 4]), bar = (w, h, d, c, x, y, z) => keep(box(w, h, d, c, x, y, z), [0, 1, 4]), leaf = (w, h, c, x, y, z) => paint(card(w, h), c, x, y, z);
  const bag = () => { const p = {}; const add = (slot, ...g) => { (p[slot] ||= []).push(...g.flat(4).filter(Boolean)); }; return { p, add }; };
  const seal = b => { for (const s in b.p) b.p[s] = b.p[s].length ? [merge(b.p[s])] : []; return b; };
  const stamp = (b, m) => { const q = root.clone().multiply(m); for (const s in b.p) for (const g of b.p[s]) (all[s] ||= []).push(g.clone().applyMatrix4(q)); };
  const quad = (a, b, c, d, hex) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); return paint(g, hex); };
  const tone = (hex, i, j = 0, a = .08) => { const m = 1 + (hash(i, j) - .5) * a, f = s => Math.min(255, Math.round((hex >> s & 255) * m)); return f(16) << 16 | f(8) << 8 | f(0); };
  // ---- one sheet of artwork: fascias, shop windows, the great sign
  const AW = 2048, art = (px, py, pw, ph, w, h, x, y, z) => { const g = card(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (px + u.getX(i) * pw) / AW, 1 - (py + (1 - u.getY(i)) * ph) / AW); return paint(g, 0xffffff, x, y, z); };
  const signArt = (i, ...a) => art((i % 4) * 512 + 2, 204 + (i >> 2) * 96 + 2, 508, 92, ...a), showArt = (i, ...a) => art((i % 4) * 512 + 4, 604 + Math.floor(i / 4) * 440 + 4, 504, 432, ...a);
  // arches: points of the vault's ellipse, and a band that follows it
  const el = (a, h, f) => [Math.cos(f) * a, Math.sin(f) * h], arcP = (a, h, n, y = 0) => Array.from({ length: n + 1 }, (_, i) => { const p = el(a, h, i / n * PI); return [p[0], p[1] + y]; });
  const band = (a, h, t, d, n, hex, y = 0) => plate([...arcP(a, h, n, y), ...arcP(a - t, h - t, n, y).reverse()], d, hex);

  // ---------- column with foliate capital: base at 0, total height h
  const shaft = (B, x, z, h, r, seg = 7, pl = .75) => {
    B.add('stone', slab(r * 3.3, pl, r * 3.3, GRAN, x, pl / 2, z)); if (far) { B.add('lit', bar(r * 2, h - pl, r * 2, MAROON, x, (h + pl) / 2, z)); return; }
    const c = h - r * 3.4, m = pl + (h - pl) * .36;
    B.add('lit', lathe([[r * 1.55, pl], [r * 1.55, pl + r * .4], [r * 1.12, pl + r * .8], [r * 1.05, m]], MAROON, seg, x, 0, z), lathe([[r * .92, m + r * .6], [r * .84, c]], MAROON, seg, x, 0, z), slab(r * 3.4, r * .5, r * 3.4, CREAM, x, h - r * .25, z), lathe([[r * .9, c - r * 1.5], [r * 1.0, c - r * 1.45], [r * 1.0, c - r * .55], [r * .9, c - r * .5]], CREAM, seg, x, 0, z));
    B.add('gold', lathe([[r * 1.05, m], [r * 1.3, m + r * .18], [r * 1.3, m + r * .42], [r * .92, m + r * .6]], GOLD, seg, x, 0, z), lathe([[r * .84, c], [r * 1.15, c + r * .25], [r * .95, c + r * .5], [r * 1.12, c + r * 1.5], [r * 1.65, c + r * 2.8]], GOLD, seg, x, 0, z));
  };

  // ---------- one shop bay, facing +z, wall at z = 0, centred on x = 0; a column stands at its left end
  const bays = new Map();
  const bay = (W, kind, art1, name) => {
    const key = [W, kind, art1, name].join(); if (bays.has(key)) return bays.get(key); const B = bag(), b = W - .46, d = .36, door = kind === 1, wx = door ? -b / 2 + (b - 1.15) / 2 : 0, ww = door ? b - 1.15 : b; bays.set(key, B);
    if (far) { B.add('art', showArt(art1, W, 2.4, 0, 1.8, .3)); B.add('lit', leaf(W, .7, GREEN, 0, .4, .3), leaf(W, 1.1, GREEN, 0, 3.55, .4), leaf(W, 3.9, CREAM, 0, 5.7, .3)); B.add('window', leaf(W * .74, 1.9, PANE, 0, 5.6, .34)); B.add('lit', leaf(.4, 7.5, MAROON, -W / 2, 3.8, .5)); return seal(B); }
    // pier and column
    B.add('lit', bar(.5, SPRING, d - .04, CREAM, -W / 2, SPRING / 2, d / 2)); shaft(B, -W / 2, .5, SPRING, .15, 7, .8 + FL);
    // shop front
    B.add('art', showArt(art1, ww, 2.42, wx, 1.86, .1)); B.add('clear', leaf(ww, 2.3, 0x1c2426, wx, 1.9, d - .06));
    B.add('lit', slab(ww, .55, d, GREEN, wx, FL + .27, d / 2)); const np = Math.round(ww / .95); for (let i = 0; i < np; i++) { const x = wx + (i - (np - 1) / 2) * ww / np; B.add('lit', leaf(ww / np - .2, .3, MAROON, x, FL + .29, d + .012)); }
    const nl = door ? 3 : 4, lw = ww / nl; for (let i = 0; i <= nl; i++) B.add('lit', bar(.075, 2.4, .12, MAROON, wx - ww / 2 + i * lw * .998 + (i ? 0 : .03), 1.9, d - .03));
    B.add('lit', noBack(plate([[-ww / 2, 0], [ww / 2, 0], [ww / 2, .62], [-ww / 2, .62]], .07, GREEN, Array.from({ length: nl }, (_, i) => k.archPts(lw - .12, .5, 'round', 5).map(([x, y]) => [x + (i - (nl - 1) / 2) * lw, y * 1.02 + .03])))).translate(wx, 2.48, d - .03));
    B.add('gold', bar(ww, .03, .03, GOLD, wx, 2.46, d + .03), bar(ww, .035, .03, GOLD, wx, FL + .57, d + .02));
    if (door) { const x = b / 2 - .575; B.add('lit', leaf(1.15, 3.1, 0x2a1a14, x, 1.6, .06), slab(.98, 2.35, .06, MAROON, x, FL + 1.2, .14), bar(.09, 3, .3, GREEN, x + .53, 1.6, d - .13), bar(1.15, .1, .14, GREEN, x, 2.52, d - .06)); B.add('art', showArt(art1, .66, 1.3, x, 1.75, .18), showArt(art1, .95, .42, x, 2.8, .1)); B.add('gold', rod([x - .39, 1.05, .22], [x - .39, 1.45, .22], .018, GOLD, .018, 5), leaf(.7, .2, GOLD, x, .4, .175)); B.add('stone', slab(1.15, .1, .5, STONE, x, FL + .03, .25)); }
    // fascia, name board, sloping cornice
    B.add('lit', bar(b + .1, .72, .4, GREEN, 0, 3.42, .2)); B.add('art', signArt(name, b - .24, .5, 0, 3.42, .412)); B.add('gold', bar(b, .035, .06, GOLD, 0, 3.12, .4), bar(b, .035, .06, GOLD, 0, 3.725, .4));
    B.add('lit', keep(box(W, .12, .66, CREAM, 0, 3.84, .33), [0, 1, 2, 3, 4]), slab(W - .1, .1, .54, MAROON, 0, 3.95, .27)); for (const s of [-1, 1]) B.add('lit', slab(.16, .62, .2, MAROON, s * (b / 2 - .02), 3.45, .48)), B.add('gold', ball(.07, GOLD, s * (b / 2 - .02), 3.42, .59).scale(1, 1, 1));
    // first floor: apron, three arched lights, colonnettes
    B.add('lit', bar(b, .6, .3, SAGE, 0, 4.3, .15)); for (let i = 0; i < 3; i++) B.add('lit', leaf(b / 3 - .16, .36, CREAM, (i - 1) * b / 3, 4.3, .31)), B.add('gold', dot(.1, GOLD, 8, (i - 1) * b / 3, 4.3, .322));
    B.add('lit', slab(b, .09, .42, IVORY, 0, 4.64, .2)); const lx = b / 3, wd = lx - .3;
    B.add('window', leaf(b - .1, 2, PANE, 0, 5.65, .08)); B.add('lit', noBack(plate([[-b / 2, 0], [b / 2, 0], [b / 2, 2.2], [-b / 2, 2.2]], .16, CREAM, [-1, 0, 1].map(i => k.archPts(wd, 1.88, 'round', 7).map(([x, y]) => [x + i * lx, y + .012])))).translate(0, 4.68, .22));
    for (const i of [-1, 0, 1]) { B.add('lit', bar(.05, 1.8, .05, IVORY, i * lx, 5.6, .13), bar(wd, .05, .05, IVORY, i * lx, 5.45, .13)); }
    for (const x of [-1.5, -.5, .5, 1.5]) { const X = x * lx * (Math.abs(x) > 1 ? .965 : 1); B.add('lit', pipe(.045, .055, 1.3, MAROON, 6, X, 5.34, .35)); B.add('gold', pipe(.1, .05, .14, GOLD, 6, X, 6.05, .35)); }
    // frieze and main cornice
    B.add('lit', bar(b + .1, .4, .34, GREEN, 0, 6.98, .17)); for (let i = 0; i < 5; i++) B.add('gold', dot(.09, GOLD, 8, (i - 2) * b / 5, 6.98, .352)); B.add('gold', bar(b, .03, .03, GOLD, 0, 6.8, .36));
    B.add('lit', slab(b, .12, .46, CREAM, 0, 7.22, .23), slab(W, .13, .66, CREAM, 0, 7.44, .33), bar(b, .05, .4, MAROON, 0, 7.33, .22)); const nd = Math.round(b / .3); for (let i = 0; i < nd; i++) B.add('lit', keep(box(.12, .1, .14, IVORY, (i - (nd - 1) / 2) * b / nd, 7.33, .49), [0, 1, 4]));
    return seal(B);
  };

  // ---------- lantern hanging from height y
  const lamp = (B, x, y, z, s, up) => {
    const L = []; B.add('glow', put(cyl(.21, .13, .42, 0xffd89a, far ? 4 : 6), { at: [x, y, z], scale: s })); if (far) return;
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, c = Math.sin(a), e = Math.cos(a); L.push(rod([c * .14, -.22, e * .14], [c * .225, .22, e * .225], .014, BLACK, .014, 4)); }
    L.push(lathe([[.02, -.36], [.06, -.3], [.15, -.21], [.15, -.19]], MAROON, 6), lathe([[.27, .2], [.25, .25], [.12, .42], [.13, .46], [.03, .56]], MAROON, 6)); B.add('lit', put(L, { at: [x, y, z], scale: s }), rod([x, y + .5 * s, z], [x, up, z], .018, BLACK, .018, 4)); B.add('gold', put([lathe([[.235, .19], [.285, .2], [.285, .24], [.235, .26]], GOLD, 6), ball(.045, GOLD, 0, -.38, 0), lathe([[.13, .42], [.15, .44], [.13, .47]], GOLD, 6)], { at: [x, y, z], scale: s }));
  };
  // ---------- the great arched rib over an avenue, in the xy plane at z = 0
  const rib = bag(); if (!far) {
    rib.add('lit', band(VA, VH, .16, .2, 14, MAROON, SPRING), band(VA - .15, VH - .15, .07, .3, 14, CREAM, SPRING)); for (const s of [-1, 1]) { const q = f => el(VA - .22, VH - .22, f), P = [[VA - .25, SPRING - 1.2]]; const c = [q(.18), q(.36), q(.55), q(.74)].map(([x, y]) => [x, y + SPRING]);
      const curve = [[VA - .1, SPRING - 1.35], [VA - .3, SPRING - .55], [VA - .72, SPRING + .35], c[3]]; for (let i = 0; i < 3; i++) rib.add('lit', rod([s * curve[i][0], curve[i][1], 0], [s * curve[i + 1][0], curve[i + 1][1], 0], .05, GREEN, .05, 5));
      for (const [x, y, r] of [[3.42, SPRING + .28, .19], [3.2, SPRING + .82, .15]]) rib.add('gold', paint(new THREE.TorusGeometry(r, .026, 3, 9), GOLD, s * x, y, 0)); } rib.add('gold', [.25, .37, .5, .63, .75].map(f => { const [x, y] = el(VA - .24, VH - .24, f * PI); return ball(.055, GOLD, x, y + SPRING, 0).scale(1, 1, 1); }).filter((_, i) => i % 2 === 0), cyl(.2, .2, .1, GOLD, 8, 0, SPRING + VH - .24, 0, PI / 2)); seal(rib); } else { rib.add('lit', band(VA, VH, .22, .22, 8, MAROON, SPRING)); seal(rib); }
  const thin = bag(); { thin.add('lit', band(VA + .02, VH + .02, .09, .06, far ? 6 : 10, IVORY, SPRING)); seal(thin); }
  const ribLamp = bag(); lamp(ribLamp, 0, 5.15, 0, 1.45, SPRING + VH - .3); seal(ribLamp);

  /** Glazed barrel vault of length L along +z: boarded haunches in cream, glass above, purlins, ridge vent, gutters. */
  const vault = L => {
    const B = bag(), S = .52, n = far ? 2 : 4, m = far ? 4 : 10, pt = (a, h, f, z) => { const p = el(a, h, f); return [p[0], p[1] + SPRING, z]; };
    for (let i = 0; i < n; i++) for (const s of [0, 1]) { const f0 = S * i / n, f1 = S * (i + 1) / n, a = s ? PI - f1 : f0, b = s ? PI - f0 : f1; B.add('lit', quad(pt(VA, VH, a, 0), pt(VA, VH, a, L), pt(VA, VH, b, L), pt(VA, VH, b, 0), i % 2 ? CREAM : tone(CREAM, 3, 1, .16))); B.add('roof', quad(pt(VA + .1, VH + .1, a, L), pt(VA + .1, VH + .1, a, 0), pt(VA + .1, VH + .1, b, 0), pt(VA + .1, VH + .1, b, L), LEAD)); }
    for (let i = 0; i < m; i++) { const a = S + (PI - 2 * S) * i / m, b = S + (PI - 2 * S) * (i + 1) / m; B.add('clear', quad(pt(VA + .04, VH + .04, a, L), pt(VA + .04, VH + .04, a, 0), pt(VA + .04, VH + .04, b, 0), pt(VA + .04, VH + .04, b, L), 0xd6e4e4)); }
    if (!far) for (let i = 0; i <= m; i += 2) { const f = S + (PI - 2 * S) * i / m, [x, y] = el(VA, VH, f); B.add('lit', box(.07, i === 0 || i === m ? .16 : .07, L, i === 0 || i === m ? MAROON : IVORY, x, y + SPRING, L / 2)); } if (!far) for (const s of [-1, 1]) B.add('gold', box(.03, .04, L, GOLD, s * (el(VA, VH, S)[0] - .05), el(VA, VH, S)[1] + SPRING - .08, L / 2));
    B.add('roof', box(.7, .3, L, LEAD, 0, SPRING + VH + .12, L / 2), ...[-1, 1].map(s => box(.5, .16, L, LEAD, s * (HW - .12), SPRING + .02, L / 2)));
    return B;
  };
  const floorQ = [], floor = (m, pts) => { const q = root.clone().multiply(m), g = paint(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1])))).rotateX(-PI / 2).translate(0, FL, 0), 0xffffff), p = g.attributes.position; g.applyMatrix4(m); const u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 1.6, p.getZ(i) / 1.6); floorQ.push(g.applyMatrix4(root)); };
  let sn = 0;
  /** An avenue: m puts its mouth at the origin, running to +z. n bays each side; skip(i, side) leaves one out. */
  const arm = (m, L, n, skip = () => false, closeAt = 1) => {
    const W = L / n, Wr = +W.toFixed(2); for (let i = 0; i < n; i++) for (const s of [-1, 1]) if (!skip(i, s)) { const id = sn++; stamp(bay(Wr, W > 3 ? id % 2 : 0, SHOW[(id * 7) % 16], (id * 7) % 16), m.clone().multiply(T(s * HW, 0, (i + .5) * W, -s * PI / 2))); }
    stamp(vault(L), m); floor(m, [[-HW, 0], [HW, 0], [HW, L], [-HW, L]]); const F = bag(); for (const s of [-1, 1]) F.add('lit', box(1.15, .05, L, 0x8f8b82, s * (HW - .57), FL + .005, L / 2)); stamp(F, m);
    if (far) { for (let i = 0; i <= n; i++) { stamp(rib, m.clone().multiply(T(0, 0, Math.min(L - .12, Math.max(.12, i * W))))); if (i < n && W > 3) { stamp(thin, m.clone().multiply(T(0, 0, (i + .5) * W))); if (i % 2) stamp(ribLamp, m.clone().multiply(T(0, 0, i * W))); } } return; }
    for (let i = 0; i <= n; i++) { stamp(rib, m.clone().multiply(T(0, 0, i === 0 ? .12 : i === n ? L - .12 : i * W))); if (i < n && W > 3) { for (const f of [.333, .667]) stamp(thin, m.clone().multiply(T(0, 0, (i + f) * W))); if (i % 2 === 0) stamp(ribLamp, m.clone().multiply(T(0, 0, i * W + W))); } }
  };
  const armW = T(CU - OC, 0, CV, -PI / 2), armS = T(CU, 0, CV + OC), armN = T(CU, 0, CV - OC, PI), armE1 = T(CU + OC, 0, CV, PI / 2), LE = 18.7;
  armW.multiply(new M4().makeShear(0, 0, 0, 0, 0, 0)); { const e = armW.elements; e[8] = -1; e[10] = -.0071; }                 // the main avenue drifts a hair northwards
  const armE = new M4().set(0, 0, 1, 10.5, 0, 1, 0, 0, -1, 0, EK, CV, 0, 0, 0, 1);                                                // the skewed avenue to Leadenhall Place
  arm(armW, 49.3, 12, (i, s) => i === 11 && s === 1); arm(armS, 20.8, 5); arm(armN, 2.4, 1); arm(armE1, 3.1, 1); arm(armE, LE, 5);

  // ---------- the crossing
  const C = T(CU, 0, CV), oct = (r, e = 0) => { const a = HW + r * .42 - e * 0, b = OC + r; return [[a, b], [b, a], [b, -a], [a, -b], [-a, -b], [-b, -a], [-b, a], [-a, b]]; }, TOP = 11.7, X = bag();
  floor(C, oct(0));
  for (let i = 0; i < 4; i++) { const q = T(0, 0, 0, i * PI / 2), A = bag(), D = bag(), cx = (HW + OC) / 2, cl = Math.hypot(OC - HW, OC - HW);
    // big arch over the mouth of each avenue
    const hole = arcP(VA - .02, VH - .02, far ? 8 : 16, SPRING); A.add('lit', plate([[-HW, SPRING - .02], [-VA + .02, SPRING - .02], ...hole.slice().reverse(), [VA - .02, SPRING - .02], [HW, SPRING - .02], [HW, TOP], [-HW, TOP]].filter((p, j, a) => !j || Math.hypot(p[0] - a[j - 1][0], p[1] - a[j - 1][1]) > .001), .3, CREAM).translate(0, 0, OC));
    if (!far) { A.add('lit', band(VA + .22, VH + .22, .3, .5, 16, MAROON, SPRING).translate(0, 0, OC - .02)); A.add('gold', band(VA + .28, VH + .28, .06, .42, 16, GOLD, SPRING).translate(0, 0, OC - .04));
      for (const s of [-1, 1]) { A.add('lit', plate(k.archPts(.62, .74, 'flat').map(([x, y]) => [x + s * 3.42, y + 10.55]).map(([x, y]) => [x, y]), .06, IVORY).translate(0, 0, OC - .19)); A.add('lit', box(.62, .16, .02, 0xb0202a, s * 3.42, 10.92, OC - .23), box(.16, .74, .02, 0xb0202a, s * 3.42, 10.92, OC - .23)); }
      A.add('gold', put(lathe([[.05, -.5], [.24, -.2], [.32, .15], [.12, .42]], GOLD, 8), { at: [0, SPRING + VH + .1, OC - .3], scale: [1, 1, .6] })); }
    stamp(A, C.clone().multiply(q));
    // cut-off corners: a shop, then a lunette
    const ch = C.clone().multiply(T(0, 0, 0, i * PI / 2 + PI / 4)).multiply(T(0, 0, cx * Math.SQRT2, PI)); stamp(bay(+(cl).toFixed(2), i % 2, SHOW[[4, 0, 8, 6][i]], [4, 0, 8, 6][i]), ch);
    D.add('lit', slab(cl, TOP - SPRING, .2, CREAM, 0, (TOP + SPRING) / 2, .1)); D.add('window', leaf(2.3, 2.4, PANE, 0, 9.45, .22)); if (!far) { D.add('lit', plate([[-cl / 2, 0], [cl / 2, 0], [cl / 2, 4], [-cl / 2, 4]], .18, SAGE, [k.archPts(2.2, 2.6, 'round', 12).map(([x, y]) => [x, y + .7])]).translate(0, SPRING + .05, .34), bar(.08, 2.6, .06, IVORY, -.37, 9.5, .3), bar(.08, 2.6, .06, IVORY, .37, 9.5, .3), bar(2.2, .08, .06, IVORY, 0, 9.35, .3), slab(2.6, .12, .3, IVORY, 0, 8.28, .45)); D.add('gold', put(band(1.24, 1.24, .1, .1, 12, GOLD), { at: [0, 9.85, .44] })); }
    stamp(D, ch);
  }
  { const col = bag(); shaft(col, 0, 0, SPRING, .27, 12, 1.05 + FL); if (!far) { col.add('stone', box(1.05, .3, 1.05, 0x6b6764, 0, .3, 0)); // upper shaft to the drum cornice
      col.add('lit', lathe([[.17, SPRING], [.15, TOP - .5], [.26, TOP - .15]], MAROON, 10)); col.add('gold', lathe([[.2, 9.4], [.25, 9.5], [.2, 9.6]], GOLD, 10), lathe([[.17, TOP - .75], [.26, TOP - .4], [.34, TOP - .2]], GOLD, 10)); }
    // the City's silver dragon, wings up, holding a shield
    if (!far) { const y = 3.72, G = [body([{ at: [0, 0, -.04], r: [.05, .05] }, { at: [0, .14, -.03], r: [.15, .13] }, { at: [0, .34, .0], r: [.13, .12] }, { at: [0, .52, .06], r: [.12, .12] }, { at: [0, .7, .06], r: [.07, .075] }, { at: [0, .87, .09], r: [.07, .075] }, { at: [0, .93, .17], r: [.085, .075] }, { at: [0, .92, .27], r: [.06, .05] }, { at: [0, .91, .4], r: [.045, .032] }, { at: [0, .93, .45], r: [.04, .034] }], SILVER, 7), body([{ at: [0, .86, .16], r: [.05, .03] }, { at: [0, .82, .28], r: [.04, .022] }, { at: [0, .8, .38], r: [.026, .016] }], 0x9da3a6, 5), rod([0, .86, .3], [0, .83, .5], .014, 0xb0202a, .004, 4), ...[0, 1, 2, 3, 4].map(i => cyl(0, .035, .11, 0xc9cdcf, 4, 0, .3 + i * .15, -.15 + i * .03, -.9))];
      // bat wings: scalloped membrane between spread fingers, red on the inside as in the City's arms
      const tips = [[.4, 1.3], [.68, 1.12], [.8, .8], [.74, .5]], wrist = [.2, .86], mem = [[.05, .3], wrist, tips[0], [.46, 1.08], tips[1], [.6, .84], tips[2], [.62, .6], tips[3], [.46, .42], [.12, .16]];
      const wing = merge([put(plate(mem, .02, 0x99a0a4), {}), plate(mem.map(([x, y]) => [.36 + (x - .36) * .86, .66 + (y - .66) * .86]), .012, 0xa3323a).translate(0, 0, .012), rod([.05, .34, .01], [...wrist, .02], .035, SILVER, .028, 5), ...tips.map(q => rod([...wrist, .02], [...q, .01], .022, 0xc9cdcf, .008, 4))].map(g => g.index ? g.toNonIndexed() : g)); put(wing, { at: [0, 0, -.07], rot: [0, .42, 0] }); for (const s of [1, -1]) { G.push(put(k.copy(wing), { scale: [s, 1, 1] }), rod([s * .1, .42, .08], [s * .13, .3, .27], .035, SILVER, .025, 5), rod([s * .13, .1, .02], [s * .14, -.02, .2], .06, SILVER, .035, 5), rod([s * .045, .98, .13], [s * .09, 1.14, -.02], .026, 0xc9cdcf, .005, 5), rod([s * .07, .93, .12], [s * .17, .99, .04], .03, SILVER, .006, 4)); }
      G.push(tube([[0, .02, -.1], [.12, -.1, -.1], [.26, .02, -.04], [.2, .16, 0]], .025, SILVER, 6, 4)); const sh = [[-.13, .4], [.13, .4], [.13, .2], [0, .04], [-.13, .2]], P = { at: [0, y, .33], scale: 1.25 };
      col.add('lit', put(G, P)); col.add('lit', put([plate(sh, .03, IVORY).translate(0, 0, .3), box(.05, .33, .02, 0xb0202a, 0, .235, .315), box(.25, .05, .02, 0xb0202a, 0, .28, .315)], P), slab(.62, .1, .6, CREAM, 0, y - .1, .2)); col.add('gold', put(lathe([[.03, -.5], [.12, -.3], [.27, -.02], [.3, 0]], GOLD, 8), { at: [0, y - .15, .22] })); }
    seal(col); for (const [u, v] of oct(-.12)) stamp(col, C.clone().multiply(T(u, 0, v, Math.atan2(-u, -v)))); }
  { const ring = (r0, r1, y0, y1, hex) => prism(oct(r1), y0, y1, hex, [oct(r0)]); const Z = X.add;
    Z('lit', ring(-.55, .1, TOP - .1, TOP + .08, CREAM), ring(-.42, .1, TOP - .38, TOP - .1, MAROON), ring(-.7, .1, TOP + .08, TOP + .22, IVORY)); if (!far) Z('gold', ring(-.46, 0, TOP - .2, TOP - .14, GOLD));
    Z('stone', ring(-.1, .16, SPRING + 2.6, 12.0, STONE)); Z('roof', ring(-.3, .45, 12.0, 12.16, LEAD), ring(-.3, .3, 11.85, 12.0, LEAD));
    const N = far ? 4 : 7, RT = 1.95, Y0 = 12.1, Y1 = 15.5, A = 1.25, low = oct(-.4), top = low.map((_, j) => { const a = PI / 8 + j * PI / 4; return [Math.sin(a) * RT, Math.cos(a) * RT]; });
    const P = (j, t, o = 0) => { j = (j + 8) % 8; const f = (Math.cos(t * A) - Math.cos(A)) / (1 - Math.cos(A)), y = Y0 + (Y1 - Y0) * Math.sin(t * A) / Math.sin(A), u = low[j][0] * f + top[j][0] * (1 - f), v = low[j][1] * f + top[j][1] * (1 - f), l = Math.hypot(u, v); return [u * (1 + o / l), y + o * .8, v * (1 + o / l)]; };
    const mid = (a, b, t = .5) => a.map((q, i) => q + (b[i] - q) * t), solidTo = far ? 1 : 2;
    for (let j = 0; j < 8; j++) { for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N, a = P(j, t0), b = P(j + 1, t0), c = P(j + 1, t1), d = P(j, t1); if (i < solidTo) { Z('lit', quad(b, a, d, c, i % 2 ? 0x24564a : 0x1d4940)); Z('roof', quad(P(j, t0, .12), P(j + 1, t0, .12), P(j + 1, t1, .12), P(j, t1, .12), LEAD));
          if (!far) { const n = j % 2 ? 7 : 4; for (let s = 0; s < n; s++) { const w = (s + .5) / n, q = mid(mid(a, b, w), mid(d, c, w), .5), l = Math.hypot(q[0], q[2]); Z('gold', put(dot(.11, GOLD, 5), { at: [q[0] * (1 - .06 / l), q[1] - .04, q[2] * (1 - .06 / l)], rot: [.75, Math.atan2(-q[0], -q[2]), 0, 'YXZ'].slice(0, 3) })); } } }
        else Z('clear', quad(a, b, c, d, 0xd6e4e4));
        if (far) { Z('lit', rod(P(j, t0, -.05), P(j, t1, -.05), .12, MAROON, .12, 3)); if (i >= solidTo) { Z('lit', rod(a, b, .05, IVORY, .05, 3), rod(mid(a, b), mid(d, c), .05, IVORY, .05, 3)); } }
        if (!far) { Z('lit', rod(P(j, t0, -.05), P(j, t1, -.05), .1, MAROON, .1, 6)); Z('roof', rod(P(j, t0, .1), P(j, t1, .1), .07, LEAD, .07, 5)); const n = j % 2 ? 5 : 3; if (i >= solidTo) for (let s = 1; s < n; s++) Z('lit', rod(mid(a, b, s / n), mid(d, c, s / n), .03, IVORY, .03, 4)); if (i >= solidTo) Z(i === solidTo ? 'gold' : 'lit', rod(a, b, i === solidTo ? .06 : .035, i === solidTo ? GOLD : IVORY, i === solidTo ? .06 : .035, 4)); } } }
    // lantern
    const R8 = r => Array.from({ length: 8 }, (_, j) => { const a = PI / 8 + j * PI / 4; return [Math.sin(a) * r, Math.cos(a) * r]; }), hoop = (r0, r1, y0, y1, hex) => prism(R8(r1), y0, y1, hex, [R8(r0)]);
    Z('lit', hoop(1.72, 2.1, 15.4, 15.75, MAROON), hoop(1.72, 2.25, 17.15, 17.45, CREAM)); Z('gold', hoop(1.7, 2.14, 15.75, 15.8, GOLD)); const S8 = R8(1.9); for (let j = 0; j < 8; j++) { const [a, b] = S8[j], [c, d] = S8[(j + 1) % 8]; Z('clear', quad([a, 15.7, b], [c, 15.7, d], [c, 17.2, d], [a, 17.2, b], 0xd6e4e4)); Z('lit', rod([a, 15.7, b], [a, 17.2, b], .075, CREAM, .075, far ? 4 : 6)); if (!far) { Z('lit', rod([(a + c) / 2, 15.7, (b + d) / 2], [(a + c) / 2, 17.2, (b + d) / 2], .035, IVORY, .035, 4), rod([a, 16.75, b], [c, 16.75, d], .035, IVORY, .035, 4)); Z('gold', ball(.1, GOLD, a * 1.13, 17.6, b * 1.13)); } }
    Z('roof', lathe([[2.3, 17.42], [2.28, 17.52], [1.75, 17.75], [1.05, 18.15], [.5, 18.8], [.22, 19.3], [.12, 19.4]], LEAD, 8).rotateY(PI / 8)); Z('lit', lathe([[.01, 17.75], [1.0, 17.7], [1.75, 17.45]], CREAM, 8).rotateY(PI / 8)); Z('gold', lathe([[.1, 19.3], [.2, 19.42], [.24, 19.55], [.16, 19.7], [.05, 19.8], [.03, 20.9], [.0, 21]], GOLD, 8)); if (!far) Z('gold', plate([[-.55, 20.35], [.15, 20.35], [.15, 20.22], [.5, 20.42], [.15, 20.62], [.15, 20.49], [-.4, 20.49], [-.6, 20.65]], .03, GOLD));
    // the big central lantern in its gilded hoop
    lamp(X, 0, 7.2, 0, 2.8, 17.6); if (!far) { Z('gold', paint(new THREE.TorusGeometry(1.0, .035, 5, 24), GOLD, 0, 6.9, 0, PI / 2)); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, x = Math.sin(a), z = Math.cos(a); Z('gold', rod([x * .3, 7.0, z * .3], [x, 6.9, z], .022, GOLD, .022, 4)); Z('glow', ball(.13, 0xffe0a8, x, 7.08, z)); } }
    seal(X); stamp(X, C); }

  // ---------- an entrance screen across the end of an avenue, facing +z
  const portal = (m, hi = 0, sign = 1) => {
    const B = bag(), y = SPRING - .25, E = y + 1.45, w = HW, R = 2.75, G = E + R + 1.0 + hi;
    for (const s of [-1, 1]) for (const z of far ? [.35] : [-.35, .5]) shaft(B, s * (w - .42), z, y, .23, 10, 1.1 + FL);
    B.add('lit', box(w * 2, .4, 1.3, MAROON, 0, y + .2, .08), box(w * 2, .8, 1.16, WINE, 0, y + .8, .08), box(w * 2 + .1, .14, 1.6, CREAM, 0, E - .18, .08), box(w * 2 + .3, .14, 1.9, IVORY, 0, E - .04, .08)); B.add('art', art(2, 2, 2044, 196, 7.7, .74, 0, y + .8, .672)); if (!far) { const b = art(2, 2, 2044, 196, 7.7, .74, 0, y + .8, .52); B.add('art', b.rotateY(PI)); }
    if (!far) { B.add('gold', box(w * 2 + .02, .045, 1.36, GOLD, 0, y + .42, .08), box(w * 2 + .02, .045, 1.3, GOLD, 0, y + 1.19, .08)); for (let i = 0; i < 27; i++) B.add('lit', box(.14, .1, 1.44, IVORY, (i - 13) * .305, E - .29, .08)); for (let i = 0; i < 9; i++) B.add('gold', dot(.12, GOLD, 8, (i - 4) * .92, y + .2, .742)); for (const s of [-1, 1]) { B.add('lit', rod([s * (w - .55), y - 1.1, .1], [s * (w - 1.0), y - .35, .1], .06, GREEN, .06, 5), rod([s * (w - 1.0), y - .35, .1], [s * (w - 1.8), y, .1], .06, GREEN, .06, 5)); B.add('gold', paint(new THREE.TorusGeometry(.24, .03, 5, 14), GOLD, s * (w - .82), y - .26, .1)); } }
    // gable with a glazed fan
    const fan = arcP(R, R, far ? 8 : 18, E + .25), out = [[-w, E], [w, E], [w, E + 1.15], [w - .75, E + 1.3], [w - .95, E + 2.0], [2.35, E + 2.75], [1.25, G], [-1.25, G], [-2.35, E + 2.75], [-w + .95, E + 2.0], [-w + .75, E + 1.3], [-w, E + 1.15]];
    B.add('lit', plate(out, .5, CREAM, [[...fan]]).translate(0, 0, .1)); B.add('clear', plate([...arcP(R, R, far ? 6 : 12, E + .25)], .02, 0xd6e4e4).translate(0, 0, .05));
    if (!far) { B.add('lit', band(R + .3, R + .3, .32, .2, 18, MAROON, E + .25).translate(0, 0, .4), band(R * .45, R * .45, .09, .12, 10, IVORY, E + .25).translate(0, 0, .08), box(R * 2, .1, .16, IVORY, 0, E + .27, .08)); B.add('gold', band(R + .38, R + .38, .07, .16, 18, GOLD, E + .25).translate(0, 0, .4)); for (let i = 1; i < 10; i++) { const a = i / 10 * PI, c = Math.cos(a), s = Math.sin(a), r0 = i % 2 ? R * .43 : .05; B.add('lit', rod([c * r0, E + .25 + s * r0, .08], [c * R, E + .25 + s * R, .08], .035, IVORY, .035, 4)); }
      // moulded edge of the gable, urns, crest
      for (let i = 2; i < out.length - 1; i++) { const [a, b] = out[i], [c, d] = out[i + 1]; B.add('lit', put(box(Math.hypot(c - a, d - b) + .12, .16, .78, i === 6 ? IVORY : MAROON), { at: [(a + c) / 2, (b + d) / 2 + .05, .1], rot: [0, 0, Math.atan2(d - b, c - a) + PI] })); }
      for (const s of [-1, 1]) { B.add('gold', lathe([[.16, 0], [.08, .12], [.24, .4], [.2, .55], [.07, .7], [.09, .8], [0, .98]], GOLD, 8, s * (w - .38), E + 1.32, .1)); }
      B.add('gold', lathe([[.24, 0], [.1, .16], [.3, .5], [.3, .62], [.1, .85], [.05, 1.5], [0, 1.7]], GOLD, 10, 0, G + .12, .1)); for (const s of [-1, 1]) lamp(B, s * (w - 1.35), 5.0, .3, 1.15, y); }
    else { B.add('lit', box(2.6, .2, .8, MAROON, 0, G, .1), band(R + .3, R + .3, .32, .2, 8, MAROON, E + .25).translate(0, 0, .4)); for (let i = 1; i < 6; i++) { const a = i / 6 * PI; B.add('lit', rod([0, E + .25, .08], [Math.cos(a) * R, E + .25 + Math.sin(a) * R, .08], .05, IVORY, .05, 3)); } }
    B.add('art', art(4, 1930, 500, 110, 1.75, .385, 0, G - .28, .37)); stamp(seal(B), m); };
  const step = bag(); step.add('stone', box(2 * HW, .3, .4, 0xa9a59b, 0, .005, .12)); for (const q of [armW.clone().multiply(T(0, 0, 49.3)), armS.clone().multiply(T(0, 0, 20.8)), armN.clone().multiply(T(0, 0, 2.4)), armE.clone().multiply(T(0, 0, LE))]) stamp(step, q);
  portal(armW.clone().multiply(T(0, 0, 49.3)), .5); portal(armS.clone().multiply(T(0, 0, 20.8))); portal(armN.clone().multiply(T(0, 0, 2.4)), .5); portal(armE.clone().multiply(T(0, 0, LE)));

  // ---------- the brick ranges behind the shops, and the two gabled houses on Gracechurch Street
  const E = bag(), out = (p, q, h) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return T((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, Math.atan2(-(q[1] - p[1]), q[0] - p[0])); };
  const grow = (r, d) => { const n = r.length; return r.map((p, i) => { const a = r[(i + n - 1) % n], b = r[(i + 1) % n], e = (s, t) => { const l = Math.hypot(t[0] - s[0], t[1] - s[1]); return [-(t[1] - s[1]) / l, (t[0] - s[0]) / l]; }, u = e(a, p), v = e(p, b), k1 = 1 + u[0] * v[0] + u[1] * v[1]; return [p[0] + (u[0] + v[0]) / k1 * d, p[1] + (u[1] + v[1]) / k1 * d]; }); };
  // rings run so that the outside is on the left of p -> q rotated into +z (counter-clockwise seen from below)
  const range = (ring, h, col, { y0 = 0 } = {}) => { E.add('brick', prism(ring, y0, h, col)); E.add('stone', prism(grow(ring, .16), h - .62, h - .3, STONE), prism(grow(ring, .07), h, h + .14, STONE)); E.add('roof', prism(grow(ring, -.3), h, h + .17, LEAD)); if (!far) E.add('stone', prism(grow(ring, .07), 3.75, 3.95, STONE)); };
  const sash = (w, h) => { const B = bag(); B.add('window', leaf(w, h, PANE, 0, h / 2, .03)); if (far) B.add('stone', leaf(w + .34, h + .4, STONE, 0, h / 2, .015)); else B.add('stone', slab(w + .5, .16, .2, STONE, 0, -.08, .08), slab(w + .56, .26, .13, STONE, 0, h + .13, .06), bar(.16, h, .1, STONE, -w / 2 - .08, h / 2, .05), bar(.16, h, .1, STONE, w / 2 + .08, h / 2, .05), leaf(w, .06, IVORY, 0, h / 2, .05), leaf(.04, h, IVORY, 0, h / 2, .05)); return seal(B); };
  const S1 = sash(1.1, 1.9), S0 = sash(1.5, 2.2);
  const windows = (p, q, ys, gap = 2.7) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.floor((l - .8) / gap)), m = out(p, q); ys.forEach((y, r) => { for (let i = 0; i < n; i++) stamp(y < 2 ? S0 : S1, m.clone().multiply(T((i - (n - 1) / 2) * l / n, y, 0))); }); };
  const NW = [[-50.9, -9.7], [-10.3, -9.7], [-10.3, -11.8], [-3.6, -11.8], [-3.6, -7], [-6.3, -4.3], [-50.9, -4.62]].reverse(), SW = [[-34.3, 3.8], [-6.3, 4], [-3.6, 6.7], [-3.6, 27.5], [-11.9, 27.3], [-14.5, 9.8], [-34.3, 9.8]].reverse();
  const NE = [[4.7, -7], [4.87, -11.3], [18.5, -11.1], [18.5, -7.94], [27.5, -7.9], [27.5, 1.77], [10.5, -4.3], [7.4, -4.3]].reverse(), NE2 = [[27.5, -7.9], [32.2, -7.9], [32.2, 2.3], [29.2, 2.38], [27.5, 1.77]].reverse(), NE3 = [[18.5, -11.1], [32.1, -11.1], [32.1, -7.9], [18.5, -7.94]].reverse();
  const SE = [[4.7, 6.7], [7.4, 4], [10.5, 4], [29.15, 10.66], [30.7, 11.1], [30.8, 27.5], [4.7, 27.5]].reverse(), PS = [[-58.1, 4.66], [-56.7, 3.65], [-34.3, 3.8], [-34.3, 9.8], [-45, 10.6], [-58.1, 9.8]].reverse(), PN = [[-57.9, -9.85], [-50.9, -9.75], [-50.9, -4.7], [-57, -4.7], [-57.9, -5.7]].reverse();
  range(NW, 12, BRICK); range(SW, 12, tone(BRICK, 2, 2, .2)); range(NE, 13.4, 0x774438); range(NE2, 8.6, BRICK); range(NE3, 4, BRICK); range(SE, 13.6, tone(BRICK, 5, 1, .2)); range(PS, 15.2, BRICK); range(PN, 15.2, BRICK, { y0: 4 });
  windows([-34.3, 9.8], [-14.5, 9.8], [1, 4.9, 8.2]); windows([-14.5, 9.8], [-11.9, 27.3], [1, 4.9, 8.2]); windows([-11.9, 27.3], [-3.6, 27.5], [1, 4.9, 8.2]); windows([-58.1, 9.8], [-45, 10.6], [1, 4.9, 8.2, 11.4]); windows([-45, 10.6], [-34.3, 9.8], [1, 4.9, 8.2, 11.4]);
  windows([18.5, -7.94], [18.5, -11.1], [4.9, 8.6]); windows([27.5, -7.9], [18.5, -7.94], [4.9, 8.6]); windows([32.2, 2.3], [32.2, -7.9], [1, 5]); windows([30.8, 27.5], [30.7, 11.1], [9.9]); windows([4.7, 27.5], [30.8, 27.5], [9.9]); windows([4.87, -11.3], [4.7, -7], [9.2]); windows([-3.6, -7], [-3.6, -11.8], [8.2]); windows([-3.6, -11.8], [-10.3, -11.8], [1, 4.9, 8.2]);
  const hip = (u, v, w, d, y, h, ry = 0) => E.add('roof', put(roof(w, d, h, SLATE, 'hip'), { at: [u, y, v], rot: [0, ry, 0] })); const stack = (u, v, y, w = 1.6) => { E.add('brick', box(w, 1.9, .7, BRICK, u, y + .95, v)); E.add('stone', box(w + .16, .18, .86, STONE, u, y + 1.95, v)); if (!far) for (const s of [-1, 0, 1]) E.add('brick', cyl(.13, .16, .5, 0xa8603f, 6, u + s * w * .3, y + 2.28, v)); };
  hip(-30.5, -7.15, 39.6, 4.2, 12.1, 2); hip(-20.6, 6.85, 26.5, 5, 12.1, 2.3); hip(-8.6, 18.5, 16.5, 7.2, 12.1, 2.8, PI / 2); hip(-46.4, 6.8, 22.4, 5.4, 15.3, 3); hip(-54.4, -7.3, 6.2, 4.6, 15.3, 2.8); hip(11.4, -7.75, 12.6, 6, 13.5, 2.6); hip(17.7, 19.6, 25, 14.6, 13.7, 4.2); hip(29.9, -3, 9.6, 4.2, 8.7, 1.6, PI / 2); hip(23, -4.6, 8, 5.6, 13.5, 2.2);
  stack(-44, -7.2, 13.2); stack(-28, -7.2, 13.2); stack(-14, -7.2, 13.2); stack(-26, 6.9, 13.6); stack(-10, 13, 13.6); stack(-38, 6.8, 17); stack(16.5, -7.8, 15); stack(9, 20, 15.6); stack(26, 20, 15.6);
  // Gracechurch Street house fronts
  const front = (w, open) => { const B = bag(), H = 15.2; for (const y of open ? [4.05, 7.7, 11] : [3.95, 7.7, 11]) B.add('stone', slab(w + .1, .3, .22, STONE, 0, y, .1)); for (const s of [-1, 1]) B.add('stone', bar(.55, H - 4, .14, STONE, s * (w / 2 - .27), (H + 4) / 2, .07));
    for (const y of [4.9, 8.6, 11.9]) for (const s of [-1, 1]) for (const g of ['window', 'stone']) if (S1.p[g]) B.add(g, S1.p[g].map(q => q.clone().translate(s * w * .2, y, .02)));
    // shaped gable
    const g = [[-w / 2, 0], [w / 2, 0], [w / 2, .7], [w * .36, 1.0], [w * .33, 2.0], [w * .2, 2.5], [w * .16, 3.2], [-w * .16, 3.2], [-w * .2, 2.5], [-w * .33, 2.0], [-w * .36, 1.0], [-w / 2, .7]]; B.add('brick', plate(g, .5, BRICK).translate(0, H, -.24)); if (!far) { for (let i = 1; i < g.length - 1; i++) if (i !== 6 || 1) { const [a, b] = g[i], [c, d] = g[i + 1] ?? g[0]; if (i > 1) B.add('stone', put(box(Math.hypot(c - a, d - b) + .1, .16, .7, STONE), { at: [(a + c) / 2, H + (b + d) / 2, -.24], rot: [0, 0, Math.atan2(d - b, c - a) + PI] })); } B.add('stone', plate([[-.95, 3.2], [.95, 3.2], [0, 4]], .6, STONE).translate(0, H, -.24), ball(.24, STONE, 0, H + 4.15, -.24)); } B.add('window', k.paint(new THREE.CircleGeometry(.5, 14), PANE, 0, H + 1.5, .04)); if (!far) B.add('stone', put(paint(new THREE.TorusGeometry(.55, .1, 5, 16), STONE), { at: [0, H + 1.5, .03] }));
    if (open) { for (const s of [-1, 1]) B.add('stone', box(.7, 4, .7, STONE, s * (w / 2 - .35), 2, -.35)); } return seal(B); };
  stamp(front(5.1, false), out([-58.1, 4.66], [-58.1, 9.8])); stamp(bay(4.7, 1, 4, 13), out([-58.1, 4.66], [-58.1, 9.8]).multiply(T(.1, 0, 0))); stamp(front(4.15, true), out([-57.9, -9.85], [-57.9, -5.7]));
  { E.add('stone', box(.7, 4, .7, STONE, -51.5, 2, -5.1), box(.7, 4, .7, STONE, -51.5, 2, -9.3)); E.add('stone', box(.4, .3, 4, 0xa9a59b, -57.7, .005, -7.7)); floor(new M4(), [[-57.9, -4.6], [-50.9, -4.6], [-50.9, -9.7], [-57.9, -9.8]].reverse()); stamp(bay(4.6, 0, 9, 9), out([-50.9, -9.7], [-50.9, -4.7])); lamp(E, -54.4, 3.1, -7.2, 1, 4); }
  // things outside the shops
  if (!far) { const cask = (u, v) => E.add('matte', lathe([[.22, FL], [.29, FL + .3], [.3, FL + .5], [.29, FL + .7], [.22, FL + 1]], 0x6d4a2c, 10, u, 0, v), cyl(.42, .42, .05, 0x3d2718, 12, u, FL + 1.04, v), ...[.22, .78].map(y => cyl(.29, .29, .05, 0x2a2c2e, 10, u, FL + y, v)));
    const crates = (u, v, col, i) => { for (let r = 0; r < 2; r++) { E.add('matte', box(.62, .22, .42, 0xa07a4a, u, FL + .3 + r * .3, v + r * 0)); if (r) for (let j = 0; j < 8; j++) E.add('matte', ball(.085, tone(col, j, i, .4), u - .22 + (j % 4) * .15, FL + .44 + r * .3, v - .09 + (j >> 2) * .18).scale(1, 1, 1)); } };
    cask(-18.2, 2.75); cask(-20, 2.7); cask(-34.5, -3.2); cask(3.3, 15); cask(3.3, 17.2); crates(-13.2, -3.2, 0xc8432c, 1); crates(-12.4, -3.2, 0xd9a02c, 2); crates(-27, 2.7, 0x5f8a3a, 3); crates(-26.2, 2.7, 0xd06a2a, 4); }
  stamp(E, new M4());

  // ---------- finish
  if (!litMat) { // paint under lamplight: no real lights inside, so warm it by height, brightest where the lanterns hang
    litMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42 }); litMat.name = 'leadenhall-lamplit';
    litMat.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 lP, lN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nlP = position; lN = normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 lP, lN; uniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float d = (lP.y - 4.9) / 4.2, pool = .22 + .95 * exp(-d * d * 1.6), face = .72 + .28 * dot(normalize(lN), normalize(vec3(.35, lP.y > 5. ? -.8 : .5, .25))); vec3 c = mix(vColor.rgb, vec3(dot(vColor.rgb, vec3(.3, .5, .2))), .12); totalEmissiveRadiance += c * mix(vec3(.07, .068, .062), vec3(.44, .3, .16) * pool * face, uNight); }'); };
    litMat.customProgramCacheKey = () => 'leadenhall-lit'; }
  const { lit, art: pics, ...parts } = all, setts = k.decal(merge(floorQ), 512, 512, drawSetts(k), { key: 'leadenhall-setts', rough: .8 }); setts.mat.map.wrapS = setts.mat.map.wrapT = THREE.RepeatWrapping;
  setts.mat.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.3, .2, .1) * uNight;'); }; setts.mat.customProgramCacheKey = () => 'leadenhall-setts';
  return { parts, extra: [{ geo: merge(lit), mat: litMat }, k.decal(merge(pics), AW, AW, drawArt(k), { glow: .85, key: 'leadenhall-art', rough: .4 }), setts] };
}

const drawSetts = k => (c, w, h) => { c.fillStyle = '#3f3d3a'; c.fillRect(0, 0, w, h); for (let r = 0; r < 12; r++) for (let i = -1; i < 9; i++) { const y = r * h / 12, x = (i + (r % 2) * .5) * 64, q = k.hash((i + 8) % 8, r), g = 108 + q * 52; c.fillStyle = `rgb(${g + 4 | 0},${g | 0},${g - 7 | 0})`; c.beginPath(); c.roundRect(x + 3, y + 3, 58, h / 12 - 6, 9); c.fill(); c.fillStyle = 'rgba(255,255,255,.10)'; c.beginPath(); c.roundRect(x + 9, y + 7, 40, 12, 6); c.fill(); } };
const drawArt = k => (c, w) => {
  const H = k.hash, F = (s, sp = 0) => { c.font = `700 ${s}px Georgia, 'Times New Roman', serif`; c.letterSpacing = sp + 'px'; }, gild = (x, y, h) => { const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#fbe6a4'); g.addColorStop(.5, '#e0ad45'); g.addColorStop(1, '#a9742a'); return g; };
  c.fillStyle = '#4a0d16'; c.fillRect(0, 0, w, w); c.textAlign = 'center'; c.textBaseline = 'middle';
  // the great sign
  c.strokeStyle = '#d6a648'; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, 172); F(142, 18); c.fillStyle = '#1c0508'; c.fillText('LEADENHALL MARKET', w / 2 + 14, 112, 1860); c.fillStyle = gild(0, 104, 120); c.fillText('LEADENHALL MARKET', w / 2 + 9, 106, 1860);
  TRADES.forEach((t, i) => { const x = (i % 4) * 512, y = 204 + (i >> 2) * 96; c.fillStyle = '#101513'; c.fillRect(x, y, 512, 96); c.strokeStyle = '#b98a37'; c.lineWidth = 3; c.strokeRect(x + 10, y + 9, 492, 78); F(50, 5); c.fillStyle = gild(0, y + 48, 48); c.fillText(t, x + 258, y + 51, 450); });
  for (let i = 0; i < 12; i++) { const X = (i % 4) * 512, Y = 604 + Math.floor(i / 4) * 440, W = 512, Q = 440; c.save(); c.beginPath(); c.rect(X, Y, W, Q); c.clip(); c.translate(X, Y);
    const g = c.createLinearGradient(0, 0, 0, Q); g.addColorStop(0, '#d9a860'); g.addColorStop(.35, '#a87238'); g.addColorStop(1, '#4a2a15'); c.fillStyle = g; c.fillRect(0, 0, W, Q); for (const x of [90, 256, 422]) { const l = c.createRadialGradient(x, 26, 4, x, 26, 130); l.addColorStop(0, 'rgba(255,240,190,.95)'); l.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = l; c.fillRect(0, 0, W, 200); }
    const shelf = y => { c.fillStyle = '#3a2010'; c.fillRect(0, y, W, 10); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, y + 10, W, 9); }, disc = (x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }, pick = (a, q) => a[Math.floor(q * a.length)], lay = [170, 290, 420];
    if (i === 0) for (const y of lay) { shelf(y); for (let j = 0; j < 7; j++) { const hh = 34 + H(j, y) * 38, x = 38 + j * 72; c.fillStyle = pick(['#e2b04a', '#efd88e', '#c9772e', '#f1e6c0', '#8e3b22'], H(j, y + 1)); c.fillRect(x - 30, y - hh, 60, hh); disc(x, y - hh, 30, 9, '#f6e6ae'); } }
    if (i === 1) { c.fillStyle = '#d8d3c6'; c.fillRect(0, 30, W, 8); for (let j = 0; j < 9; j++) { const x = 32 + j * 56, l = 100 + H(j, 1) * 60; c.strokeStyle = '#ddd'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 34); c.lineTo(x, 60); c.stroke(); disc(x, 60 + l / 2, 21, l / 2, j % 3 ? '#9e3a2c' : '#c98a5a'); disc(x - 6, 50 + l / 2, 6, l / 3, 'rgba(255,220,190,.35)'); } c.fillStyle = '#e8e4da'; c.fillRect(0, 330, W, 110); for (let j = 0; j < 10; j++) disc(30 + j * 50, 330, 26, 15, j % 2 ? '#b4473a' : '#d98270'); }
    if (i === 2 || i === 6) { c.fillStyle = '#e4eef0'; c.fillRect(0, 250, W, 190); for (let j = 0; j < 60; j++) disc(H(j, 3) * W, 260 + H(j, 4) * 170, 14, 9, j % 2 ? '#f6fbfc' : '#c4d6db'); for (let j = 0; j < 16; j++) i === 2 ? disc(30 + (j % 8) * 64, 290 + (j >> 3) * 80, 24, 16, '#8d9186') || disc(30 + (j % 8) * 64, 288 + (j >> 3) * 80, 17, 10, '#e9e4d4') : j < 15 && ((x, y, col) => { disc(x, y, 36, 11, col); c.beginPath(); c.moveTo(x + 28, y); c.lineTo(x + 50, y - 12); c.lineTo(x + 50, y + 12); c.fill(); disc(x - 4, y + 4, 28, 5, 'rgba(240,245,246,.6)'); disc(x - 26, y - 3, 3, 3, '#111'); })(54 + (j % 5) * 100, 285 + Math.floor(j / 5) * 50, pick(['#7d919b', '#c98d78', '#5d7480'], H(j, 9))); for (let j = 0; j < 5; j++) disc(70 + j * 95, 262, 13, 11, '#f0c931'); }
    if (i === 3) { for (let j = 0; j < 150; j++) { const y = 130 + H(j, 5) * 280; disc(H(j, 6) * W, y, 17, 15, '#2f5a2c'); } for (let j = 0; j < 130; j++) { const x = H(j, 7) * W, y = 110 + H(j, 8) * 290; disc(x, y, 12, 11, pick(['#d8436a', '#f3d14a', '#f5efe6', '#b8302c', '#8a5ab5', '#ef8a3a'], H(j, 9))); disc(x, y, 4, 4, '#ffe9a0'); } }
    if (i === 10) for (const y of lay) { shelf(y); for (let j = 0; j < 9; j++) { const x = 28 + j * 57, col = pick(['#23402f', '#7a1f26', '#c79a3c', '#27334f', '#1b1b1b'], H(j, y)); c.fillStyle = col; c.fillRect(x - 21, y - 66, 42, 66); c.fillStyle = '#d9b25a'; c.fillRect(x - 21, y - 58, 42, 4); c.fillRect(x - 21, y - 10, 42, 4); disc(x, y - 33, 13, 13, '#efe0b4'); c.fillStyle = col; c.fillRect(x - 12, y - 78, 24, 13); } }
    if (i === 4) for (const y of [150, 285, 420]) { shelf(y); for (let j = 0; j < 17; j++) { const x = 16 + j * 30; c.fillStyle = pick(['#1f3b24', '#3a1218', '#2c3f1a', '#6e3a14', '#c9b45a'], H(j, y)); c.fillRect(x - 10, y - 72, 20, 72); c.fillRect(x - 4, y - 104, 8, 34); c.fillStyle = '#efe5c8'; c.fillRect(x - 9, y - 48, 18, 24); } }
    if (i === 5) for (const y of lay) { shelf(y); for (let j = 0; j < 9; j++) { disc(30 + j * 56, y - 20, 28, 20, pick(['#c98a42', '#a8632a', '#dfae66'], H(j, y))); c.strokeStyle = '#efcf94'; c.lineWidth = 4; for (const s of [-10, 0, 10]) { c.beginPath(); c.moveTo(26 + j * 56 + s, y - 32); c.lineTo(34 + j * 56 + s, y - 14); c.stroke(); } } }
    if (i === 7) for (const y of lay) { shelf(y); for (let j = 0; j < 5; j++) { const x = 54 + j * 101, col = pick(['#1c1a1a', '#5a4632', '#6d6a66', '#273248'], H(j, y)); disc(x, y - 6, 44, 8, col); c.fillStyle = col; c.beginPath(); c.roundRect(x - 25, y - 56, 50, 50, 10); c.fill(); c.fillStyle = '#8c2430'; c.fillRect(x - 25, y - 20, 50, 9); } }
    if (i === 8) for (const y of lay) { shelf(y); for (let j = 0; j < 7; j++) { const x = 20 + j * 72; c.fillStyle = pick(['#2a1610', '#6d3a1c', '#8a5426'], H(j, y)); c.beginPath(); c.moveTo(x, y - 62); c.lineTo(x + 22, y - 62); c.lineTo(x + 25, y - 28); c.lineTo(x + 56, y - 14); c.lineTo(x + 56, y); c.lineTo(x, y); c.fill(); } }
    if (i === 9) { for (let j = 0; j < 4; j++) { const x = 66 + j * 127; c.fillStyle = ['#273043', '#5b5f66', '#3d2c24', '#22352d'][j]; c.beginPath(); c.moveTo(x - 20, 110); c.lineTo(x + 20, 110); c.lineTo(x + 52, 145); c.lineTo(x + 42, 370); c.lineTo(x - 42, 370); c.lineTo(x - 52, 145); c.fill(); c.fillStyle = '#efe9de'; c.beginPath(); c.moveTo(x - 14, 110); c.lineTo(x + 14, 110); c.lineTo(x, 215); c.fill(); c.fillStyle = '#9a2532'; c.fillRect(x - 5, 125, 10, 72); disc(x, 86, 17, 22, '#caa178'); } shelf(410); }
    if (i === 11) for (const y of lay) { shelf(y); for (let j = 0; j < 26; j++) { const hh = 58 + H(j, y) * 34; c.fillStyle = pick(['#7a2326', '#28465a', '#355a3a', '#b28a44', '#4a3324', '#d9cba6'], H(j, y + 2)); c.fillRect(4 + j * 19.6, y - hh, 17, hh); c.fillStyle = 'rgba(240,210,130,.8)'; c.fillRect(6 + j * 19.6, y - hh * .75, 13, 4); } }
    c.fillStyle = 'rgba(20,10,4,.22)'; c.fillRect(0, 0, 14, Q); c.fillRect(W - 14, 0, 14, Q); c.restore(); }
  F(92, 14); c.fillStyle = '#5a111b'; c.fillRect(0, 1926, 512, 122); c.fillStyle = gild(0, 1986, 80); c.fillText('· 1881 ·', 262, 1990);
};
