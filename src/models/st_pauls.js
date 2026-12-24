// St Paul's Cathedral, Christopher Wren 1675-1710. Built in its own frame: u east along the nave, v south, 0,0 under the dome,
// then turned 6.05 degrees onto the map. Footprint, stage heights and column positions follow the mapped building parts.
const A = Math.atan2(12.6, 118.8), CA = Math.cos(A), SA = Math.sin(A), OX = 6.15, OZ = 1.45;
const toMap = ([u, v]) => [+(u * CA + v * SA + OX).toFixed(2), +(-u * SA + v * CA + OZ).toFixed(2)];
const ids = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const disc = (u, v, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [u + Math.sin(a) * r, v + Math.cos(a) * r]; });
const STEP_V = 37.2, STEP_R = 10.9;

export const meta = {
  id: 'st_pauls', name: "St Paul's Cathedral",
  about: 'The dome is three in one: a lead-covered timber shell, a hidden brick cone holding up the lantern, and a painted dome inside.',
  kind: 'landmark',
  at: [51.5138, -0.0984],
  replaces: [27352, ...ids(28313, 28319), 29406, ...ids(29543, 29617)],
  solid: [[[-84, -19], [-95.2, -19], [-95.2, 19], [-84, 19]].map(toMap), disc(0, STEP_V, STEP_R, -1.45, 1.45, 14).map(toMap), disc(0, -STEP_V, STEP_R, Math.PI - 1.45, Math.PI + 1.45, 14).map(toMap)],
};

export function build(k, detail) {
  const { THREE, box, plate, wallWith, prism, put, merge, skin, hash, archPts, lathe } = k;
  const far = detail > 0, PI = Math.PI, P = { stone: [], plain: [], lead: [], dome: [], glass: [], gold: [], dark: [], glow: [] }, dials = [];
  const S0 = 0xc6c1b4, S1 = 0xd3cec2, S2 = 0xbeb8aa, S3 = 0xa29c8f, SOOT = 0x7a756a, LEAD = 0x8d959a, GLASS = 0x2c363d, IRON = 0x26292b, CAME = 0x6b7072, GILT = 0xd9a632;
  const tone = i => [S0, 0xcac5b9, 0xc0bbae, 0xcdc8bc][Math.floor(hash(i, 7) * 4)];
  // main levels: portico floor, lower order, lower cornice, upper order, upper cornice, balustrade
  const Y0 = 2.5, C1 = 14.7, F2 = 17.25, B2 = 18.7, C2 = 28, F3 = 30.6, Y3 = 32.3;

  // ---------- small tools
  const cyl = (a, b, h, hex, n, ...p) => k.cyl(a, b, h, hex, n, ...p), ball = (r, hex, x = 0, y = 0, z = 0) => k.paint(new THREE.SphereGeometry(r, far ? 5 : 8, far ? 3 : 5), hex, x, y, z);
  const rod = (a, b, r, hex, r2 = r, n = 5) => { const A3 = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A3), g = new THREE.CylinderGeometry(r2, r, d.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); const m = A3.addScaledVector(d, .5); return k.paint(g, hex, m.x, m.y, m.z); };
  const hoop = (R, r, hex, n = 24, m = 5) => k.paint(new THREE.TorusGeometry(R, r, m, n), hex), card = (w, h, x, y, z, hex = GLASS) => k.paint(new THREE.PlaneGeometry(w, h), hex, x, y, z);
  /** keep only triangles for which f(nx, ny, nz) holds */
  const only = (g, f) => { if (g.index) g = g.toNonIndexed(); const N = g.attributes.normal.array, keep = []; for (let i = 0; i < N.length / 9; i++) { const a = i * 9; if (f((N[a] + N[a + 3] + N[a + 6]) / 3, (N[a + 1] + N[a + 4] + N[a + 7]) / 3, (N[a + 2] + N[a + 5] + N[a + 8]) / 3)) keep.push(i); } for (const n of Object.keys(g.attributes)) { const t = g.attributes[n], s = t.itemSize * 3, o = new Float32Array(keep.length * s); keep.forEach((i, j) => { for (let q = 0; q < s; q++) o[j * s + q] = t.array[i * s + q]; }); g.setAttribute(n, new THREE.BufferAttribute(o, t.itemSize)); } return g; };
  const front = g => only(g, (x, y, z) => z > -.9);
  const bx = (w, h, d, hex, x, y, z) => front(box(w, h, d, hex, x, y, z));                         // a box that sits against a wall
  const noTop = g => only(g, (x, y) => y < .9), noBase = g => only(g, (x, y) => y > -.9), sides = g => only(g, (x, y) => Math.abs(y) < .9);
  const geo = (pos, nor, hex) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); else g.computeVertexNormals(); return k.paint(g, hex); };
  /** Moulding run along a plan path (outside on the right-hand side as listed here). prof [[out, y], ...] going up outside. */
  function sweep(pts, prof, hex, closed = false) {
    const n = pts.length, T = [], nx = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [-z / l, x / l]; };
    const m = pts.map((p, i) => { const a = closed || i ? nx(pts[(i + n - 1) % n], p) : null, b = closed || i < n - 1 ? nx(p, pts[(i + 1) % n]) : null, u = a || b, v = b || a, c = Math.max(.35, 1 + u[0] * v[0] + u[1] * v[1]); return [(u[0] + v[0]) / c, (u[1] + v[1]) / c]; });
    const at = (i, q) => [pts[i][0] + m[i][0] * q[0], q[1], pts[i][1] + m[i][1] * q[0]];
    for (let i = 0; i < (closed ? n : n - 1); i++) { const j = (i + 1) % n; for (let s = 0; s < prof.length - 1; s++) { const a = at(i, prof[s]), b = at(j, prof[s]), c = at(j, prof[s + 1]), d = at(i, prof[s + 1]); T.push(...a, ...b, ...c, ...a, ...c, ...d); } }
    return geo(T, null, hex);
  }
  /** Turned work with crisp mouldings: round smooth, sharp across the profile. prof [[r, y], ...] going up outside. */
  function turn(prof, seg, hex, a0 = 0, a1 = PI * 2) {
    const T = [], N = []; for (let s = 0; s < prof.length - 1; s++) { const [r, y] = prof[s], [R, Y] = prof[s + 1], l = Math.hypot(R - r, Y - y) || 1, ny = -(R - r) / l, nr = (Y - y) / l; for (let i = 0; i < seg; i++) { const a = a0 + (a1 - a0) * i / seg, b = a0 + (a1 - a0) * (i + 1) / seg, S = Math.sin(a), C = Math.cos(a), U = Math.sin(b), W = Math.cos(b), p = [[r * S, y, r * C, S, C], [r * U, y, r * W, U, W], [R * U, Y, R * W, U, W], [R * S, Y, R * C, S, C]]; for (const q of [...(r > .001 ? [0, 1, 2] : []), ...(R > .001 ? [0, 2, 3] : [])]) { T.push(...p[q].slice(0, 3)); N.push(p[q][3] * nr, ny, p[q][4] * nr); } } }
    return geo(T, N, hex);
  }
  const wallAt = (p, q, u, y = 0, out = 0) => { const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz); return { at: [(p[0] + q[0]) / 2 + dx / l * u - dz / l * out, y, (p[1] + q[1]) / 2 + dz / l * u + dx / l * out], rot: [0, Math.atan2(-dz, dx), 0] }; };
  /** set(parts, transform): clones a kit of parts {slot: [geometry]} into the building */
  const set = (kit, t) => { for (const s in kit) for (const g of kit[s]) P[s].push(put(g.clone(), t)); };
  const kit = o => { const r = {}; for (const s in o) { const l = [o[s]].flat(4).filter(Boolean); if (l.length) r[s] = [merge(l.map(g => g.index ? g.toNonIndexed() : g))]; } return r; };
  const turned = (kt, a) => { const r = {}; for (const s in kt) r[s] = kt[s].map(g => put(g.clone(), a)); return r; };
  const ringAt = (n, r, a0, f) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * PI * 2, o = f(i); if (o) set(o, { at: [Math.sin(a) * r, 0, Math.cos(a) * r], rot: [0, a, 0] }); } };

  // ---------- the orders
  const leaf = (w, h, r, out, hex) => skin([[[-w * .75, 0, r], [w * .75, 0, r]], [[-w, h * .62, r + .04], [w, h * .62, r + .04]], [[-w * .55, h, r + out], [w * .55, h, r + out]]], hex, { smooth: false });
  const capital = (r, h, rich) => {
    if (far) return [turn([[r * .86, 0], [r * 1.25, h * .86]], 6, S2), box(r * 2.7, h * .14, r * 2.7, S1, 0, h * .93)];
    const n = rich ? 8 : 5, g = [turn(rich ? [[r * .98, .0], [r * .83, .09], [r * .83, h * .5], [r * 1.2, h * .87]] : [[r * .98, 0], [r * .84, .07], [r * 1.2, h * .87]], rich ? 12 : 7, 0x8a8477)];
    for (let i = 0; i < n; i++) g.push(put(leaf(r * .34, h * .42, r * .88, r * .34, S2), { rot: [0, i / n * PI * 2, 0] }), put(leaf(r * .3, h * .72, r * .88, r * .42, S1), { rot: [0, (i + .5) / n * PI * 2, 0] }));
    for (let i = 0; i < 4; i++) g.push(put(noTop(bx(r * .32, h * .22, r * .46, S1, 0, h * .76, r * 1.3)), { rot: [0, (i + .5) * PI / 2, 0] }));
    g.push(noTop(box(r * 2.55, h * .13, r * 2.55, S1, 0, h * .935))); return g;
  };
  const column = (r, h, o = {}) => {
    if (o.lite) { const n = far ? 5 : o.seg ?? 7, ch = r * 2.2, g = [noBase(bx4(r * 2.6, r * .7, S2, r * .35)), turn([[r, r * .7], [r * .98, h * .4], [r * .86, h - ch]].filter((_, i) => !far || i !== 1), n, S0), turn([[r * .9, h - ch], [r * 1.25, h - r * .3]], n, S2), noTop(bx4(r * 2.6, r * .32, S1, h - r * .16))]; if (!far) for (let i = 0, m = o.leaves ?? 6; i < m; i++) g.push(put(leaf(r * .36, ch * .62, r * .92, r * .36, S1), { at: [0, h - ch, 0], rot: [0, (i + .5) / m * PI * 2, 0] })); return merge(g); }
    const ch = r * 2.3, seg = far ? 6 : o.seg ?? 10, g = far ? [box(r * 2.6, r * .7, r * 2.6, S2, 0, r * .35)] : [noBase(box(r * 2.7, r * .36, r * 2.7, S2, 0, r * .18)), turn(o.rich ? [[r * 1.32, r * .36], [r * 1.3, r * .6], [r * 1.1, r * .66], [r * 1.02, r]] : [[r * 1.32, r * .36], [r * 1.26, r * .66], [r * 1.02, r]], seg, S1)];
    if (o.flutes && !far) { const m = o.flutes * 2, rows = [[0, 1.0], [1, .86]].map(([t, w]) => Array.from({ length: m }, (_, j) => { const a = j / m * PI * 2, d = r * w * (j % 2 ? .87 : 1); return [Math.sin(a) * d, r + t * (h - r - ch), Math.cos(a) * d]; })); g.push(skin(rows, S1, { closeU: true, smooth: false })); }
    else g.push(turn([[r, r * .7], [r * .985, h * .38], [r * .86, h - ch]], seg, S0));
    return merge([...g, ...put(capital(r, ch, o.rich), { at: [0, h - ch, 0] })].map(q => q.index ? q.toNonIndexed() : q));
  };
  const bx4 = (w, h, hex, y) => box(w, h, w, hex, 0, y, 0);
  const pilaster = (w, h, d = .24, lite = false) => {                                               // flat, facing +z, back at z=0
    const ch = w * 1.12, b = w * .4; if (far || lite) return [sides(bx(w, h - ch, d, S1, 0, (h - ch) / 2, d / 2)), sides(bx(w * 1.2, ch, d + .12, S2, 0, h - ch / 2, d / 2 + .06)), ...(far ? [] : [noBase(bx(w * 1.25, w * .3, d + .14, S2, 0, w * .15, d / 2 + .05)), noTop(bx(w * 1.4, w * .16, d + .3, S1, 0, h - w * .08, d / 2 + .12)), ...[-1, 0, 1].map(i => put(leaf(w * .2, ch * (i ? .62 : .5), d + .12, .16, S1), { at: [i * w * .36, h - ch, 0] }))])];
    const g = [noBase(bx(w * 1.26, b * .55, d + .16, S2, 0, b * .27, d / 2 + .06)), noBase(bx(w * 1.14, b * .45, d + .08, S1, 0, b * .77, d / 2 + .04)), sides(bx(w, h - ch - b, d, S1, 0, b + (h - ch - b) / 2, d / 2)), sides(bx(w * .96, ch * .86, d, 0x8d8779, 0, h - ch * .57, d / 2)), noTop(bx(w * 1.34, ch * .14, d + .24, S1, 0, h - ch * .07, d / 2 + .1))];
    for (const i of [-1, 0, 1]) g.push(put(leaf(w * .17, ch * .42, d, .17, S2), { at: [i * w * .34, h - ch, 0] })); for (const i of [-1, 1]) g.push(put(leaf(w * .17, ch * .7, d, .2, S1), { at: [i * w * .2, h - ch, 0] }), noTop(bx(w * .24, ch * .26, .26, S1, i * w * .5, h - ch * .28, d + .06)));
    return g;
  };
  const swag = (w, drop) => { const n = 5, R = [], c = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1; c.push([t * w / 2, -drop * (1 - t * t), .1, .1 + .13 * (1 - t * t)]); } for (const [x, y, z, r] of c) R.push([[x, y + r, z], [x, y + r * .4, z + r * 1.1], [x, y - r * .6, z + r], [x, y - r, z - .05]]); const g = [skin(R.map(q => q.reverse()), S1, { smooth: false })]; for (const s of [-1, 1]) g.push(bx(.28, 1.1, .24, S2, s * w / 2, -.25, .1)); return g; };
  const archFrame = (w, h, f, d, hex) => front(plate(archPts(w + f * 2, h + f, 'round', 7), d, hex, [archPts(w, h, 'round', 7).map(([x, y]) => [x, Math.max(y, .002)])]));

  // ---------- openings. Wall face at z=0, sill or floor centre at the origin
  const pane = (w, h, z, rise = 'round') => put(only(plate(archPts(w, h, rise, 8), .04, GLASS), (x, y, q) => q > .5), { at: [0, 0, z] });
  const bars = (w, h, nx, ny, z) => { const g = []; for (let i = 1; i < nx; i++) g.push(card(.07, h - (i === nx / 2 ? 0 : w * .14), (i / nx - .5) * w, (h - (i === nx / 2 ? 0 : w * .14)) / 2, z)); for (let i = 1; i < ny; i++) { const y = i / ny * h, r = w / 2, e = y > h - r ? Math.sqrt(Math.max(0, r * r - (y - h + r) ** 2)) : r; g.push(card(e * 2, .06, 0, y, z)); } return g.map(q => k.shade(q, (x, y, zz, c) => c.set(CAME))); };
  const bigWindow = (w, h) => kit(far ? { glass: put(card(w, h, 0, h / 2, .04), {}), plain: [bx(w + 1.1, .3, .4, S1, 0, -.15, .2), bx(w + .8, .5, .3, S1, 0, h + .2, .15)] } : {
    glass: pane(w, h, -.6), dark: bars(w, h, 6, 9, -.54),
    plain: [archFrame(w, h, .46, .44, S1), bx(.62, 1.05, .5, S1, 0, h + .2, .2), bx(.42, .5, .3, S2, 0, h + .28, .5), bx(w + 1.7, .34, .56, S1, 0, -.17, .22), ...[-1, 1].map(s => bx(.36, .7, .34, S2, s * (w / 2 + .35), -.75, .14)), ...put(swag(w + .5, .62), { at: [0, h + 1.72, 0] })],
  });
  const pediT = (w, h, d, hex, inner) => [front(plate([[-w / 2, 0], [w / 2, 0], [0, h]], d * .6, inner)), ...(far ? [] : [-1, 1].map(s => { const L = Math.hypot(w / 2 + .15, h + .1), a = Math.atan2(h + .1, w / 2 + .15); return front(put(box(L, .2, d, hex), { at: [s * (w / 4 + .07), h / 2 + .1, d * .22], rot: [0, 0, -s * a] })); })), bx(w + .3, .2, d, hex, 0, -.02, d * .22)];
  const AED = 1.42, aedicule = kit(far ? { dark: [], plain: [bx(1.5, 3.7, .1, SOOT, 0, B2 + 2.1, .02), ...[-1, 1].map(s => bx(.6, 5.3, .5, S1, s * AED, B2 + 2.65, .3)), bx(4, .7, .8, S1, 0, B2 + 5.6, .4), ...put(pediT(4.1, 1.2, 1, S1, S2), { at: [0, B2 + 6.1, .3] })] } : {
    plain: [bx(4.3, B2 - F2 - .16, .62, S0, 0, (B2 + F2) / 2 - .08, .3), bx(4.5, .16, .8, S1, 0, B2 - .08, .36), ...[-1, 1].flatMap(s => [put(column(.33, 5.3, { lite: 1, seg: 6, leaves: 4 }), { at: [s * AED, B2, .5] }), bx(.72, 5.3, .16, S2, s * AED, B2 + 2.65, .08), bx(.86, .62, .92, S1, s * AED, B2 + 5.6, .44)]), bx(2.1, .56, .5, S0, 0, B2 + 5.58, .24), bx(4.05, .18, 1.16, S1, 0, B2 + 6, .56), ...put(pediT(3.9, 1.15, 1.1, S1, S2), { at: [0, B2 + 6.12, .35] }),
      put(archFrame(1.6, 3.9, .2, .2, S1), { at: [0, B2 + .5, .02] }), bx(2.2, .16, .34, S1, 0, B2 + .42, .16), put(skin([0, 1, 2, 3, 4, 5].map(i => { const a = (i / 5 - .5) * PI; return [[Math.sin(a) * .82, 0, -Math.cos(a) * .62], [Math.sin(a) * .82, 4, -Math.cos(a) * .62]]; }).reverse(), 0xa7a194), { at: [0, B2 + .5, 0] }), bx(1.7, .1, .5, S2, 0, B2 + .46, -.25)],
    glass: [card(1.3, .62, 0, F2 + .72, .625)] });
  const niche = (w, h) => kit(far ? { plain: [bx(w, h, .08, SOOT, 0, h / 2, .02)] } : { plain: [archFrame(w, h, .24, .22, S1), bx(w + .8, .18, .36, S1, 0, -.08, .14), bx(.34, .5, .34, S1, 0, h + .1, .14), put(skin([0, 1, 2, 3, 4, 5].map(i => { const a = (.5 - i / 5) * PI; return [[Math.sin(a) * w * .52, h, -Math.cos(a) * .6], [Math.sin(a) * w * .52, 0, -Math.cos(a) * .6]]; }).map(q => q.reverse()), 0xa39d90), {}), bx(w, .08, .6, S2, 0, 0, -.3)] });
  const slit = kit({ glass: [card(1.4, .9, 0, 1.45, .03)], plain: far ? [] : [bx(1.9, .2, .22, S1, 0, 2, .1), bx(.2, 1, .16, S2, -.8, 1.45, .08), bx(.2, 1, .16, S2, .8, 1.45, .08)], dark: far ? [] : [-.45, -.15, .15, .45].map(x => box(.05, .9, .05, IRON, x, 1.45, .06)) });
  const lowWin = bigWindow(3.1, 6.9), midWin = bigWindow(2.5, 6.3), NI = niche(1.55, 4), NS = niche(1.3, 3.4), pilL = kit({ plain: pilaster(1.16, C1 - Y0 - .25) }), pilU = kit({ plain: pilaster(.98, C2 - B2 - .05, .24, true) }), blind = kit({ plain: far ? [] : [bx(1.7, 1.5, .1, S1, 0, 0, .05), bx(1.25, 1.05, .1, S2, 0, 0, .1)] });

  // ---------- plan of the outer walls, south half, west to east. Each point carries what stands on the wall up to the next point.
  const west = [[-77.3, 9.6, 'x'], [-84.3, 9.6, 'flank'], [-84.3, 17.2, 'x'], [-83.7, 17.2, 'mid'], [-83.7, 24.1, 'x'], [-84.3, 24.1, 'pair'], [-84.3, 27.6, 'pair'], [-80.7, 27.6, 'x'], [-80.7, 27, 'mid'], [-73.9, 27, 'x'], [-73.9, 27.6, 'pair'], [-70.4, 27.6, 'x'], [-70.4, 27, 'chapel'], [-57.2, 27, 'x'], [-57.2, 27.6, 'pair'], [-53.4, 27.6, 'pair'], [-53.4, 23.4, 'x'], [-53.9, 23.4, 'niche'], [-53.9, 18.9, 'win'], [-46.7, 18.9, 'x'], [-46.7, 19.5, 'pair'], [-42.5, 19.5, 'x'], [-42.5, 18.9, 'win'], [-35.8, 18.9, 'x'], [-35.8, 19.5, 'pair'], [-32.4, 19.5, 'x'], [-32.4, 18.9, 'win']];
  const cross = [[-24.9, 18.9, 'x'], [-24.9, 21.9, 'x'], [-25.5, 21.9, 'pair'], [-25.5, 25.8, 'pair'], [-21.7, 25.8, 'x'], [-21.7, 25.2, 'x'], [-18.9, 25.2, 'win'], [-18.9, 32.9, 'x'], [-19.4, 32.9, 'pair'], [-19.4, 36.6, 'x'], [-18.2, 36.6, 'x'], [-18.2, 37.9, 'pair'], [-13.8, 37.9, 'x'], [-13.8, 37.3, 'niche'], [-9.4, 37.3, 'x'], [-9.4, 38.3, 'tfront']];
  const back = cross.map(([u, v], i) => [-u, v, i ? cross[i - 1][2] : 'win']).reverse();
  const east = [[32, 18.9, 'x'], [32, 19.5, 'pair'], [35.7, 19.5, 'x'], [35.7, 18.9, 'win'], [42.6, 18.9, 'x'], [42.6, 19.5, 'pair'], [46.4, 19.5, 'x'], [46.4, 18.9, 'win'], [52.8, 18.9, 'x'], [52.8, 19.5, 'pair'], [56.4, 19.5, 'x'], [56.4, 18.9, 'x'], [59.2, 18.9, 'x'], [59.2, 19.5, 'pair'], [63.6, 19.5, 'pair'], [63.6, 14.6, 'x'], [63, 14.6, 'niche'], [63, 8.8, 'pier'], [66.2, 7.6, 'apse'], [69.4, 3.2, 'apse']];
  const half = [...west, ...cross, ...back, ...east], RING = [...half, ...half.map(([u, v], i) => [u, -v, i ? half[i - 1][2] : 'porch']).reverse()];
  const xz = l => l.map(p => [p[0], p[1]]), CORN = xz(RING).filter(p => p[0] !== -77.3);
  const dirt = g => k.shade(g, (x, y, z, c) => c.multiplyScalar(y < .2 ? .72 : y < 1.2 ? .84 : 1));

  // plinth and the straight walls
  P.stone.push(dirt(sweep(xz(RING), [[.36, 0], [.36, 1.2], [.36, 1.95], [.2, 2.15], [0, 2.5]], S2, true)));
  RING.forEach((p, i) => {
    const q = RING[(i + 1) % RING.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), kind = p[2], T = (u, y = 0, o = 0) => wallAt(p, q, u, y, o), H = C2 - Y0 + .1, holes = [];
    const cut = (x, y, w, h, rise) => far || holes.push({ x, y: y - Y0, w, h, rise });
    const pil = (u, o = 0) => { set(pilL, T(u, Y0 + .1, o)); set(pilU, T(u, B2, o)); };
    if (kind === 'pair') { const e = Math.min(1, L / 2 - .72); pil(-e); pil(e); }
    else if (kind === 'pier') pil(0);
    else if (kind === 'win') { cut(0, 5.1, 3.1, 6.9); cut(0, B2 + .5, 1.6, 3.9); set(lowWin, T(0, 5.1)); set(aedicule, T(0)); set(slit, T(0, 0, .37)); }
    else if (kind === 'mid' || kind === 'apse') { cut(0, 5.1, 2.5, 6.3); cut(0, B2 + .5, 1.6, 3.9); set(midWin, T(0, 5.1)); set(aedicule, T(0)); if (kind === 'mid') set(slit, T(0, 0, .37)); }
    else if (kind === 'chapel') { cut(0, 5.1, 3.1, 6.9); cut(0, B2 + .5, 1.6, 3.9); set(lowWin, T(0, 5.1)); set(aedicule, T(0)); set(slit, T(0, 0, .37)); for (const s of [-1, 1]) { cut(s * 4.55, 5.3, 1.55, 4); cut(s * 4.55, B2 + 1.2, 1.55, 4); set(NI, T(s * 4.55, 5.3)); set(NI, T(s * 4.55, B2 + 1.2)); set(blind, T(s * 4.55, 11.6)); set(blind, T(s * 4.55, B2 + 7.2)); } }
    else if (kind === 'niche') { cut(0, 5.6, 1.3, 3.4); cut(0, B2 + 1.3, 1.3, 3.4); set(NS, T(0, 5.6)); set(NS, T(0, B2 + 1.3)); set(blind, T(0, 11.4)); set(blind, T(0, B2 + 6.6)); }
    else if (kind === 'flank') { cut(-2.1, 5.6, 1.3, 3.4); cut(-2.1, B2 + 1.3, 1.3, 3.4); set(NS, T(-2.1, 5.6)); set(NS, T(-2.1, B2 + 1.3)); set(blind, T(-2.1, 11.4)); pil(.55); pil(2.45); }
    else if (kind === 'porch') {
      cut(0, Y0, 3.4, 8.6, 'flat'); cut(0, B2 + .3, 3, 6.6);
      for (const s of [-1, 1]) { cut(s * 6.3, Y0, 2.3, 5.4, 'flat'); cut(s * 6.3, B2 + .8, 1.7, 4.4); set(niche(1.7, 4.4), T(s * 6.3, B2 + .8)); for (const u of [2.6, 4.45, 8.1]) pil(s * u); P.plain.push(...put([bx(2.7, 2, .16, S1, 0, 0, .08), bx(2.2, 1.5, .2, S3, 0, 0, .12)], T(s * 6.3, 10.6))); }
      for (const [u, w, h] of [[0, 3.4, 8.6], [-6.3, 2.3, 5.4], [6.3, 2.3, 5.4]]) {
        P.plain.push(...put([bx(.45, h + .45, .3, S1, -w / 2 - .22, h / 2 + .22, .12), bx(.45, h + .45, .3, S1, w / 2 + .22, h / 2 + .22, .12), bx(w, .45, .3, S1, 0, h + .22, .12), bx(w + 1.7, .28, .7, S1, 0, h + 1, .3), bx(w + 1.2, .5, .3, S2, 0, h + .7, .12)], T(u, Y0)));
        P.dark.push(...put([bx(w, h, .1, 0x33241a, 0, h / 2, -.55), ...[0, 1, 2, 3].flatMap(r => [-1, 1].map(s => bx(w * .36, h * .19, .1, 0x46321f, s * w * .235, h * (.13 + r * .245), -.49))), bx(.06, h, .1, 0x120c08, 0, h / 2, -.48)], T(u, Y0, far ? .62 : 0)));
      }
      set(bigWindow(3, 6.6), T(0, B2 + .3));
    }
    const hex = tone(i * 3 + 1);
    if (holes.length) P.stone.push(put(only(wallWith(L, H, .9, hex, holes), (x, y, z) => z > -.5 && Math.abs(y) < 1.1 && !(Math.abs(x) > .98 && false)), T(0, Y0, -.45))); else P.stone.push(put(card(L, H, 0, H / 2, 0), T(0, Y0)));
    if (!holes.length) k.shade(P.stone.at(-1), (x, y, z, c) => c.set(hex));
    // modillions under the great cornice, dentil blocks under the lower one, balusters between solid piers
    if (!far && kind !== 'porch' && i !== 0 && p[0] !== -77.3 && L > 1) { const n = Math.max(1, Math.round(L / 1.7)); for (let j = 0; j < n; j++) P.plain.push(put(only(box(.36, .3, .62, S1), (x, y, z) => y < .5 && z > -.5), T(((j + .5) / n - .5) * L, C2 + 1.72, .42))); }
    const mx = (p[0] + q[0]) / 2; if (mx > -70.5 && kind !== 'tfront' && kind !== 'porch') {
      if (kind === 'pair' || kind === 'pier' || L < 3.2) { if (L > 1) P.plain.push(put(box(Math.max(.6, L - .3), 1.06, .5, tone(i), 0, .52, 0), T(0, F3 + .33, -.3))); }
      else { const n = Math.round((L - .4) / .7); if (far) P.plain.push(put(bx(L, 1.6, .3, S3, 0, .5, 0), T(0, F3 + .1, -.3))); else for (let j = 0; j < n; j++) P.plain.push(put(turn([[.15, 0], [.08, 1.06]], 3, S1), T(((j + .5) / n - .5) * (L - .4), F3 + .33, -.3))); }
    }
  });

  // the two great entablatures run round everything; the upper wall is a screen, so give it an inner face
  const E1 = [[0, C1 - .15], [.3, C1 - .1], [.3, C1 + .6], [.42, C1 + .72], [.28, C1 + .85], [.28, C1 + 1.5], [.95, C1 + 1.8], [.95, C1 + 2.1], [1.1, C1 + 2.4], [0, F2 + .05]];
  const E2 = [[0, C2 - .15], [.27, C2 - .1], [.27, C2 + .6], [.4, C2 + .74], [.25, C2 + .85], [.25, C2 + 1.45], [.45, C2 + 1.55], [.45, C2 + 1.88], [1.0, C2 + 1.92], [1.0, C2 + 2.2], [1.18, F3 - .05], [0, F3 + .05]];
  const slim = e => far ? [e[0], e[1], e.at(-3), e.at(-1)] : e;
  P.plain.push(sweep(CORN, slim(E1), S1, true), sweep(CORN, slim(E2), S1, true), ...(far ? [] : [sweep(CORN, [[0, F2], [.16, F2], [.16, B2 - .3], [.26, B2 - .1], [0, B2]], S2, true)]));
  P.stone.push(sweep(CORN, [[0, F3], [-.95, F3], [-.95, 21.5]], S3, true));
  const run = (f) => { const l = CORN.filter(f); return l; };
  const RUNS = [run(p => p[1] > 0 && p[0] >= -70.4 && p[0] <= -9.4), [...run(p => p[1] > 0 && p[0] >= 9.4), ...run(p => p[1] < 0 && p[0] >= 9.4)], run(p => p[1] < 0 && p[0] >= -70.4 && p[0] <= -9.4)];
  if (!far) for (const r of RUNS) P.plain.push(sweep(r, [[-.02, F3], [-.02, F3 + .35], [-.6, F3 + .35]], S2), sweep(r, [[-.58, Y3 - .3], [-.02, Y3 - .3], [.02, Y3], [-.6, Y3], [-.58, Y3 - .3]], S1));

  // ---------- roofs and the high vessel behind the screen walls
  P.lead.push(box(116, .3, 36, 0x7d8488, 4, 21.9, 0), box(36, .3, 72, 0x7d8488, 0, 21.8, 0));
  for (const s of [-1, 1]) { P.lead.push(box(29.8, .3, 17, 0x868d91, -69, F3 - .3, s * 18.3)); for (const e of [-1, 1]) P.stone.push(box(6.5, 9, 7, S2, e * 21.4, 26, s * 21.6)); }
  P.stone.push(box(118.5, 9.4, 15.6, S2, 5.2, 26.2, 0), box(16, 9.4, 73, S2, 0, 26.2, 0), prism([[63.5, -7.8], [63.5, 7.8], [66.2, 6.6], [68.4, 3], [68.4, -3], [66.2, -6.6]], 21.5, 30.9, S2));
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const u = [-49.9, -39.1, -28.9, 28.7, 39.1, 49.6, 57.8, 0][i]; if (u) P.glass.push(put(card(3, 4.4, 0, 0, 0), { at: [u, 27.4, s * 7.83], rot: [0, s > 0 ? 0 : PI, 0] })); }
  P.lead.push(k.roof(119.5, 16.6, 4, LEAD, 'gable', 30.9).translate(5, 0, 0), put(k.roof(72.5, 16.8, 4, LEAD, 'gable', 30.9), { rot: [0, PI / 2, 0] }), put(k.roof(30.6, 19.6, 4.4, LEAD, 'gable', 30.9), { at: [-69.2, 0, 0] }), only(turn([[8.4, 30.9], [0, 34.9]], 12, LEAD, 0, PI), () => true).translate(64.7, 0, 0));

  // ---------- figures: robed, one arm raised or holding a staff
  const statue = (h, i, hex = S2) => { if (far) return [turn([[.2 * h, 0], [.13 * h, h * .5], [.07 * h, h * .85], [0, h]], 5, hex)]; const s = h / 3.6, rows = [], pr = [[.64, 0], [.56, .9], [.44, 1.9], [.52, 2.35], [.5, 2.7], [.2, 2.95], [.15, 3.05]]; for (const [r, y] of pr) rows.push(Array.from({ length: 10 }, (_, j) => { const a = j / 10 * PI * 2, f = y < 2.3 ? 1 + (j % 2 ? .13 : -.1) : 1; return [Math.sin(a) * r * f * s, y * s, Math.cos(a) * r * f * .74 * s]; })); const g = [skin(rows, hex, { closeU: true }), put(ball(.24 * s, hex), { at: [0, 3.27 * s, .04 * s], scale: [1, 1.25, 1.05] })], d = i % 2 ? -1 : 1; g.push(rod([.42 * d * s, 2.6 * s, 0], [.8 * d * s, 2.15 * s, .25 * s], .16 * s, hex, .12 * s, 6), rod([.8 * d * s, 2.15 * s, .25 * s], [.78 * d * s, (i % 3 ? 2.85 : 1.5) * s, .45 * s], .12 * s, hex, .09 * s, 6), rod([-.45 * d * s, 2.55 * s, 0], [-.35 * d * s, 1.9 * s, .4 * s], .15 * s, hex, .13 * s, 6), box(.4 * s, .5 * s, .14 * s, S1, -.3 * d * s, 1.95 * s, .48 * s)); if (i % 3) g.push(rod([.78 * d * s, .1, .5 * s], [.78 * d * s, 3.6 * s, .42 * s], .05 * s, hex, .05 * s, 5)); return g; };
  const figure = (u, v, y, ry, h, i, ped = .8) => { P.plain.push(...put([box(1.7, ped, 1.5, S1, 0, ped / 2), ...put(statue(h, i), { at: [0, ped, 0] })], { at: [u, y, v], rot: [0, ry, 0] })); };
  /** Great pediment with raking cornice, modillions, relief and figures; faces +z, base centre at the origin */
  const greatPediment = (w, h, d, rays) => {
    const o = [], a = Math.atan2(h, w / 2), L = Math.hypot(w / 2, h); o.push(plate([[-w / 2, 0], [w / 2, 0], [0, h]], d - 1, S2).translate(0, 0, -d / 2 - .1));
    for (const s of [-1, 1]) for (const [t, th, z, hex] of [[.18, .5, .2, S1], [.5, .3, .62, S1], [.74, .2, .78, S2]]) o.push(put(box(L + .9, th, d * .5 + z, hex), { at: [s * (w / 4 + .1), h / 2 + t, -d * .25 + z / 2], rot: [0, 0, -s * a] }));
    if (!far) {
      for (const s of [-1, 1]) for (let j = 0; j < Math.round(L); j++) { const t = (j + .5) / Math.round(L); o.push(put(box(.36, .24, .4, S2), { at: [s * w / 2 * (1 - t), h * t + .08, .22], rot: [0, 0, -s * a] })); }
      const D = -.6; if (rays) { // the Conversion of St Paul: riders thrown down under rays of light
        for (let j = -5; j <= 5; j++) o.push(put(box(.1, 1.7, .16, S1, 0, 1.1, 0), { at: [0, h * .5, D], rot: [0, 0, j * .3] })); o.push(ball(.42, S1, 0, h * .56, D));
        for (let j = 0; j < 9; j++) { const u = (j - 4) * 1.55, s = 1 - Math.abs(j - 4) * .1; o.push(put(ball(.62, S1), { at: [u, .85 * s, D], scale: [1.35 * s, .85 * s, .6], rot: [0, 0, (hash(j, 3) - .5) * .9] }), put(ball(.2, S1), { at: [u + .45, 1.75 * s, D + .1] }), rod([u + .1, 1.0 * s, D + .1], [u + .42, 1.7 * s, D + .1], .22 * s, S1, .14, 6), rod([u - .5, .7 * s, D + .1], [u - .75, .12, D + .15], .12, S2, .08, 5), rod([u + .5, .7 * s, D + .1], [u + .85, .15, D + .15], .12, S2, .08, 5), rod([u + .45, 1.55 * s, D + .1], [u + .95, 1.75 * s, D + .2], .09, S1, .07, 5)); }
      } else { o.push(put(ball(.85, S1), { at: [0, h * .4, D], scale: [1, 1.1, .4] })); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) o.push(put(ball(.5, S1), { at: [s * (1.4 + j * 1.35), h * .3 - j * .22, D], scale: [1.5, .7 - j * .08, .5], rot: [0, 0, s * (.4 - j * .3)] })); }
    }
    return o.map(g => g.index ? g.toNonIndexed() : g);
  };

  // ---------- west front: six pairs of columns below, four above
  const ZL = [-14.95, -9, -3.55, 3.55, 9, 14.95].flatMap(c => [c - .97, c + .97]), ZU = ZL.slice(2, 10), XC = -85.25, colL = kit({ plain: column(.63, C1 - Y0, { flutes: 16, seg: 14, rich: true }) }), colU = kit({ plain: column(.52, C2 - B2, { flutes: 14, seg: 12, rich: true }) });
  for (const z of ZL) set(colL, { at: [XC, Y0, z], rot: [0, -PI / 2, 0] }); for (const z of ZU) { set(colU, { at: [XC, B2, z], rot: [0, -PI / 2, 0] }); }
  P.stone.push(box(9.2, 2.4, 33.8, S2, -81.7, 1.28, 0)); P.plain.push(box(9.5, .14, 34, S1, -81.7, Y0 - .05, 0));
  const fr = (x, z) => [[-84.3, -z], [x, -z], [x, z], [-84.3, z]];
  P.plain.push(sweep(fr(-86, 16.75), slim(E1), S1), box(1.7, 2.4, 33.4, S1, -85.15, C1 + 1.22, 0), box(7.5, 2.4, 19.4, S2, -80.9, C1 + 1.22, 0));
  P.plain.push(sweep(fr(-85.95, 10.7), slim(E2), S1), box(1.7, 2.5, 21.3, S1, -85.1, C2 + 1.27, 0), box(7.5, 2.5, 19.4, S2, -80.9, C2 + 1.27, 0));
  for (const c of [-9, -3.55, 3.55, 9]) P.plain.push(box(1.5, B2 - F2, 3.3, S1, XC, (F2 + B2) / 2, c)); for (const s of [-1, 1]) P.plain.push(box(1.5, B2 - F2, 3.1, S1, XC, (F2 + B2) / 2, s * 15.1), box(1.6, .2, 3.3, S2, XC, B2 - .06, s * 15.1));
  for (const [c, w] of [[-6.27, 2.2], [0, 3.8], [6.27, 2.2], [-12.1, 2.9], [12.1, 2.9]]) { P.plain.push(box(.5, .2, w, S1, XC, B2 - .1, c)); const n = far ? 0 : Math.round(w / .42); for (let j = 0; j < n; j++) P.plain.push(turn([[.07, F2], [.15, F2 + .4], [.07, B2 - .2]], 3, S1).translate(XC, 0, c + ((j + .5) / n - .5) * w)); if (far) P.plain.push(box(.2, 1.3, w, S3, XC, F2 + .65, c)); }
  P.plain.push(...put(greatPediment(22.6, 5.5, 2, true), { at: [-85.95, F3 - .02, 0], rot: [0, -PI / 2, 0] }));
  figure(-85.6, 0, 36.3, -PI / 2, 3.9, 0, 1); figure(-85.6, -11, F3 + .3, -PI / 2, 3.6, 1, 1.5); figure(-85.6, 11, F3 + .3, -PI / 2, 3.6, 2, 1.5);
  for (const s of [-1, 1]) { figure(-84.1, s * 15.6, F3, -PI / 2, 3.2, 3 + s, 1.1); figure(-84.1, s * 25.8, F3, -PI / 2, 3.2, 6 + s, 1.1); }
  // steps: a wide splayed flight, a landing, then a straight flight between cheek walls
  for (let i = 0; i < 8; i++) { const e = (7 - i) * .37; P.plain.push(box(9.6 + e, .157, 32.6 + e * 2, i % 2 ? S2 : 0xbdb7a9, -87.4 - e / 2, .157 * (i + .5), 0)); } for (let i = 0; i < 8; i++) { const e = (7 - i) * .37; P.plain.push(box(3 + e, .157, 26, i % 2 ? 0xc0baac : S2, -84.9 - e / 2, .157 * (i + 8.5), 0)); }
  for (const s of [-1, 1]) { P.plain.push(box(5.2, 1.26, 1.5, S0, -86.9, 1.88, s * 13.8), box(5.4, .2, 1.7, S1, -86.9, 2.58, s * 13.8), box(1.1, 1.1, 1.1, S1, -88.9, 3.2, s * 13.8)); P.dark.push(turn([[.22, 3.75], [.07, 4.05], [.05, 6.1], [.14, 6.2]], 8, IRON).translate(-88.9, 0, s * 13.8), turn([[.3, 6.95], [.05, 7.2], [0, 7.4]], 6, IRON).translate(-88.9, 0, s * 13.8)); P.glow.push(turn([[.17, 6.2], [.28, 6.95]], 6, 0xffd9a0).translate(-88.9, 0, s * 13.8)); }
  P.glow.push(ball(.32, 0xffd39a, -81, 11.6, 0)); P.dark.push(rod([-81, 12, 0], [-81, 14.8, 0], .035, IRON));

  // ---------- transept fronts: half-round porticoes under half domes
  const colT = kit({ plain: column(.58, C1 - Y0, { seg: 10, rich: true }) }), tHalf = { stone: [], plain: [], lead: [], dark: [], glass: [] };
  const TV = STEP_V; for (let i = 0; i < 6; i++) { const a = (i - 2.5) / 2.5 * 1.29; for (const s in colT) tHalf[s].push(put(colT[s][0].clone(), { at: [Math.sin(a) * 6.2, Y0, TV + Math.cos(a) * 6.2], rot: [0, a, 0] })); }
  const arc = (r, hex, p) => turn(p.map(([o, y]) => [r + o, y]), far ? 8 : 20, hex, -PI / 2, PI / 2).translate(0, 0, TV), am = far ? 0 : 1;
  tHalf.plain.push(arc(6.75, S1, slim(E1)), arc(5.6, S2, [[0, C1 + .9], [0, C1 - .1], [1.45, C1 - .1]].reverse().map(q => q)), arc(0, S2, [[5.7, C1 - .02], [0, C1 - .02]].reverse()), arc(6.9, S1, [[0, F2], [0, F2 + .5], [-.5, F2 + .75], [-.5, F2 + 1.05], [-.85, F2 + 1.2]]));
  tHalf.lead.push(lathe([...Array(9)].map((_, i) => { const t = i / 8 * PI / 2; return [6.05 * Math.cos(t), F2 + 1.2 + 4.7 * Math.sin(t)]; }), LEAD, far ? 10 : 24, 0, 0, TV)); if (am) for (let i = -4; i <= 4; i++) { const a = i / 4.6 * PI / 2; for (let j = 0; j < 5; j++) { const f = t => [6.12 * Math.cos(t) * Math.sin(a), F2 + 1.2 + 4.77 * Math.sin(t), TV + 6.12 * Math.cos(t) * Math.cos(a)]; tHalf.lead.push(rod(f(j / 5 * PI / 2), f((j + 1) / 5 * PI / 2), .11, 0x9aa1a5, .11, 4)); } }
  for (let i = 0; i < 14; i++) if (!far || i % 4 === 1) { const t = far ? 4 : 1, y = far ? Math.min(Y0, .178 * (i + 3)) : .178 * (i + 1); tHalf.plain.push(arc(7.25 + (13 - i) * .28, i % 2 ? S2 : 0xbdb7a9, [[0, Math.max(0, y - .178 * t)], [0, y], [-.3 * t, y]])); } tHalf.plain.push(arc(0, S2, [[7.3, Y0 - .01], [0, Y0 - .01]]));
  { const h = 7.6, w = 2.9; tHalf.dark.push(...put([bx(w, h, .1, 0x33241a, 0, h / 2, 0), ...[0, 1, 2, 3].flatMap(r => [-1, 1].map(s => bx(w * .36, h * .19, .1, 0x46321f, s * w * .235, h * (.13 + r * .245), .06)))], { at: [0, Y0, 38.36] })); tHalf.plain.push(...put([bx(.5, h + .5, .3, S1, -w / 2 - .25, h / 2 + .25, .2), bx(.5, h + .5, .3, S1, w / 2 + .25, h / 2 + .25, .2), bx(w, .5, .3, S1, 0, h + .25, .2), bx(w + 1.8, .3, .8, S1, 0, h + 1.1, .4)], { at: [0, Y0, 38.3] })); }
  { const W = bigWindow(2.7, 5.4); for (const s in W) tHalf[s].push(put(W[s][0].clone(), { at: [0, B2 + 3.1, 38.95] })); tHalf.stone.push(put(only(wallWith(4.6, 9.3, .7, S0, far ? [] : [{ x: 0, y: 3.1, w: 2.7, h: 5.4 }]), (x, y, z) => z > -.5), { at: [0, B2, 38.6] })); }
  for (const u of [-8.35, -6.4, -3.3, 3.3, 6.4, 8.35]) { tHalf.plain.push(put(pilU.plain[0].clone(), { at: [u, B2, 38.3] })); if (Math.abs(u) > 6) tHalf.plain.push(put(pilL.plain[0].clone(), { at: [u, Y0 + .1, 38.3] })); }
  tHalf.plain.push(...put(greatPediment(20, 4.9, 2, false), { at: [0, F3, 38.35] }));
  for (const [i, u] of [0, -9.7, 9.7, -16, 16].entries()) tHalf.plain.push(...put([box(1.6, i > 2 ? 1.9 : 1.2, 1.4, S1, 0, i > 2 ? .95 : .6), ...put(statue(3.3, i + 2), { at: [0, i > 2 ? 1.9 : 1.2, 0] })], { at: [u, i ? F3 : 35.6, i > 2 ? 36.9 : 37.8] }));
  for (const s in tHalf) if (tHalf[s].length) { const g = merge(tHalf[s].map(q => q.index ? q.toNonIndexed() : q)); P[s].push(g, put(g.clone(), { rot: [0, PI, 0] })); }

  // ---------- west towers
  const urn = (h, hex = S1) => lathe([[.28, 0], [.12, .2], [.4, .5], [.42, .7], [.16, .84], [.2, .95], [0, 1.3]].map(([r, y]) => [r * h, y * h]), hex, far ? 5 : 8);
  const pine = h => { const g = [lathe([[.12, 0], [.3, .06], [.12, .14], [.12, .22], [.36, .36], [.44, .55], [.36, .78], [.14, .92], [.16, 1.0], [0, 1.18]].map(([r, y]) => [r * h * .62, y * h]), GILT, far ? 6 : 10)]; if (!far) for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const a = (i + r % 2 / 2) / 9 * PI * 2, R = [.4, .45, .42, .33][r] * h * .62; g.push(put(spire4(.09 * h), { at: [Math.sin(a) * R, (.4 + r * .115) * h, Math.cos(a) * R], rot: [PI / 2 - .5, 0, 0].map((q, j) => j === 1 ? a : q) })); } return g; };
  function spire4(r) { return turn([[r, 0], [0, r * 1.2]], 4, GILT); }
  const sq = (r, n) => { const c = r - n, e = .35; return [[-c, -r], [-c, -r + e], [c, -r + e], [c, -r], [r, -r], [r, -c], [r - e, -c], [r - e, c], [r, c], [r, r], [c, r], [c, r - e], [-c, r - e], [-c, r], [-r, r], [-r, c], [-r + e, c], [-r + e, -c], [-r, -c], [-r, -r]].reverse(); };
  const T = Object.fromEntries(Object.keys(P).map(s => [s, []])), tk = (s, ...g) => T[s].push(...g.flat(4).filter(Boolean)), about = (n, r, a0, f) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * PI * 2, o = f(i); for (const s in o) for (const g of [o[s]].flat(4)) T[s].push(put(g.clone(), { at: [Math.sin(a) * r, 0, Math.cos(a) * r], rot: [0, a, 0] })); } };
  { // square stage with the round openings and, on the south tower, the clock
    const R = 6.35, Y = F3, Z = 41, pts = sq(R, 2.9);
    tk('stone', sweep(pts, [[.5, Y], [.5, Y + 1.5], [.3, Y + 1.7], [0, Y + 1.75]], S2, true), box(2 * R - .7, .3, 2 * R - .7, S3, 0, Z - .4, 0));
    for (let i = 0; i < 4; i++) { const a = i * PI / 2, h = Z - Y - 1.4, hole = Array.from({ length: 20 }, (_, j) => [Math.cos(-j / 20 * PI * 2) * 2.05, 4.35 + Math.sin(-j / 20 * PI * 2) * 2.05]), t = { at: [Math.sin(a) * (R - .35), Y + 1.4, Math.cos(a) * (R - .35)], rot: [0, a, 0] };
      const w = 2 * (R - 2.9), wall = far ? card(w, h, 0, h / 2, 0) : only(plate([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], .8, S0, [hole]).translate(0, 0, -.4), (x, y, z) => z > -.5); if (far) k.shade(wall, (x, y, z, c) => c.set(S0)); tk('stone', put(wall, t));
      for (const s of [-1, 1]) { const e = put([bx(2.9, h, .1, S0, s * (R - 1.45), h / 2, .3)], t); tk('stone', e, put([bx(2.9, h, .1, S0, 0, h / 2, 0)], { at: [Math.sin(a) * R + Math.cos(a) * s * (R - 1.45), Y + 1.4, Math.cos(a) * R - Math.sin(a) * s * (R - 1.45)], rot: [0, a, 0] })); for (const d of [.62, 2.2]) { const pw = put(pilaster(.86, h - .15, .2, true), { at: [s * (R - d), 0, .35] }); tk('plain', put(pw, t)); } }
      const rim = far ? [] : [hoop(2.2, .17, S1, 24, 4).translate(0, 4.35, .06), bx(.6, .8, .5, S1, 0, 6.95, .16), ...put(swag(3.2, .5), { at: [0, 1.75, 0] })]; tk('plain', put(rim, t)); }
    const ent = [[0, Z - .1], [.2, Z - .05], [.2, Z + .4], [.35, Z + .55], [.8, Z + .65], [.8, Z + .9], [.95, Z + 1.1], [-1.6, Z + 1.3]]; tk('plain', sweep(pts, far ? [ent[0], ent[1], ent[4], ent[6], ent[7]] : ent, S1, true)); tk('lead', box(11, .2, 11, 0x8c9295, 0, Z + 1.15, 0));
    // round colonnade: a drum with four tall arches and paired columns swung out on the diagonals
    const B = Z + 1.2, CB = B + 1.3, CT = CB + 7.1; tk('stone', turn([[4.35, B], [4.35, CB], [3.75, CB], [3.75, CT + .2]], far ? 12 : 32, S0));
    about(4, 0, 0, () => ({ dark: far ? [card(1.9, 5.6, 0, CB + 2.9, 3.78)].map(g => k.shade(g, (x, y, z, c) => c.set(0x15181a))) : [pane(1.9, 5.8, 3.78).translate(0, CB + .1, 0)].map(g => k.shade(g, (x, y, z, c) => c.set(0x15181a))), plain: far ? [] : [archFrame(1.9, 5.8, .28, .5, S1).translate(0, CB + .1, 3.7), bx(.4, .6, .4, S1, 0, CB + 6.05, 3.9), ...[1.6, 2.9, 4.2].map(y => bx(1.8, .12, .1, S3, 0, CB + y, 3.82))] }));
    const cT = column(.42, CT - CB, { lite: 1 }); about(4, 0, PI / 4, () => ({ plain: [...[-1, 1].flatMap(s => [cT.clone().translate(s * 1.02, CB, 5.45)]), box(3.3, CB - B, 2.7, S0, 0, (B + CB) / 2, 4.9), box(3.4, .16, 2.8, S1, 0, CB - .06, 4.9)], stone: [box(1.5, CT - CB, 1.4, S0, 0, (CB + CT) / 2, 4.3)] }));
    const pl = []; for (let q = 0; q < 4; q++) { const a = q * PI / 2; for (const b of [-.28, 0, .28]) pl.push([Math.sin(a + b) * 4.45, Math.cos(a + b) * 4.45]); const d = a + PI / 4, sx = Math.sin(d), cz = Math.cos(d); for (const [x, z] of [[-1.55, 4.55], [-1.55, 5.95], [1.55, 5.95], [1.55, 4.55]]) pl.push([sx * z + cz * x, cz * z - sx * x]); }
    const e4 = [[0, CT - .05], [0, CT + .55], [.1, CT + .72], [-.02, CT + .8], [-.02, CT + 1.25], [.62, CT + 1.5], [.75, CT + 1.95], [-1.6, CT + 2.05]]; tk('plain', sweep(pl, far ? [e4[0], e4[4], e4[6], e4[7]] : e4, S1, true), prism(pl, CT - .04, CT + .02, S3), turn([[4.6, CT + 1.95], [0, CT + 2.05]], 16, S2));
    // upper round stage with scrolls and flaming urns, then the bell-shaped lead cap and gilt pineapple
    const D = CT + 2; about(8, 0, PI / 8, i => { const o = i % 2 ? -.08 : .08; return { plain: put([urn(1.75)], { at: [0, D, 5.35], rot: [0, 0, 0] }) }; });
    tk('stone', turn([[3.5, D], [3.5, D + .9], [2.75, D + 1.0], [2.75, D + 5.2]], far ? 10 : 24, S0)); tk('plain', turn([[2.75, D + 5.1], [2.95, D + 5.15], [2.95, D + 5.5], [3.35, D + 5.75], [3.35, D + 5.95], [3.5, D + 6.1], [2.6, D + 6.25]], far ? 10 : 28, S1));
    const scroll = far ? box(1.6, 3.6, .6, S1, 3, 1.8, 0) : plate([[2.6, 0], [4.3, 0], [4.5, .35], [4.35, .8], [3.95, .95], [3.7, 1.35], [3.55, 2.2], [3.55, 3.1], [3.75, 3.5], [3.7, 3.95], [3.4, 4.15], [2.6, 4.2]], .62, S1); about(8, 0, PI / 8, () => ({ plain: put([scroll.clone()], { at: [0, D + .85, 0], rot: [0, -PI / 2, 0] }) }));
    about(8, 0, 0, i => ({ dark: [pane(.85, i % 2 ? 1.7 : 2.9, 2.79).translate(0, D + (i % 2 ? 2.2 : 1.5), 0)].map(g => k.shade(g, (x, y, z, c) => c.set(0x1a1d1f))), plain: far || i % 2 ? [] : [archFrame(.85, i % 2 ? 1.7 : 2.9, .16, .3, S1).translate(0, D + (i % 2 ? 2.2 : 1.5), 2.78)] }));
    const E = D + 6.2; tk('dome', lathe([[2.95, 0], [2.85, .35], [2.3, .75], [2.05, 1.3], [1.98, 1.9], [1.75, 2.6], [1.3, 3.2], [.85, 3.7], [.55, 4.2], [.42, 4.7], [.5, 4.85], [.5, 5.0], [0, 5.1]].map(([r, y]) => [r, y + E]).filter((_, i) => !far || i % 2 === 0), 0x8b9397, far ? 8 : 16)); if (!far) about(8, 0, PI / 8, () => ({ dome: [skin([[2.95, 0], [2.3, .75], [2.0, 1.6], [1.75, 2.6], [.85, 3.7], [.45, 4.6]].map(([r, y]) => [[-.13, E + y, r + .08], [.13, E + y, r + .08]]), 0x9ba2a6)] })); about(4, 0, 0, () => ({ plain: far ? [] : [put(hoop(.42, .1, S1, 10, 4), { at: [0, E + 1.35, 2.12], rot: [-.15, 0, 0] })], dark: far ? [] : [cyl(.4, .4, .1, 0x1a1d1f, 10, 0, E + 1.35, 2.06, PI / 2)] }));
    tk('gold', put(pine(3), { at: [0, E + 5, 0] }));
  }
  const tower = kit(T); for (const s of [-1, 1]) { set(tower, { at: [-77.35, 0, s * 20.65] });
    for (let i = 0; i < 4; i++) { const a = i * PI / 2, r = 5.62, t = { at: [-77.35 + Math.sin(a) * r, F3 + 1.4 + 4.35, s * 20.65 + Math.cos(a) * r], rot: [0, a, 0] }; if (s > 0 && i !== 1) dials.push(put(k.paint(new THREE.CircleGeometry(2.1, 28), 0xffffff), t)); else { const g = [k.paint(new THREE.CircleGeometry(2.15, far ? 10 : 20), 0x4a4741, 0, 0, -.1)]; if (!far) for (let j = 0; j < 8; j++) g.push(put(bx(.14, 1.9, .1, S3, 0, 1, 0), { rot: [0, 0, j * PI / 4] })); P.plain.push(...put(g.concat(ball(.35, S1)), t)); } } }

  // ---------- the drum
  P.stone.push(turn([[21.1, 21.9], [21.1, 31.8], [20.7, 32.3], [20.3, 32.4], [20.3, 38.6]], far ? 24 : 64, S0)); P.plain.push(turn([[20.3, 38.5], [20.6, 38.7], [20.6, 39.1], [21.1, 39.5], [21.1, 39.9], [20.9, 40.1], [20.9, 41.1], [16, 41.15]], far ? 24 : 64, S1));
  ringAt(32, 0, PI / 32, () => kit({ plain: far ? [] : [bx(1.7, 6.1, .3, S1, 0, 35.5, 20.35)] })); ringAt(32, 0, 0, () => kit({ glass: [card(1.1, 1.5, 0, 35.8, 20.34)], plain: far ? [] : [bx(1.5, .2, .25, S1, 0, 36.65, 20.4)] }));
  P.stone.push(turn([[16.5, 41.1], [16.5, 52.2]], far ? 32 : 64, 0xc6c1b3)); const colD = kit({ plain: column(.64, 11, { lite: 1, seg: 9 }) }); ringAt(32, 19.6, PI / 32, () => turned(colD, { at: [0, 41.1, 0] }));
  const dWin = kit({ glass: [pane(1.55, 6, 0).translate(0, 43.6, 16.56)], dark: far ? [] : bars(1.55, 6, 2, 5, .05).map(g => g.translate(0, 43.6, 16.56)), plain: far ? [] : [archFrame(1.55, 6, .26, .3, S1).translate(0, 43.6, 16.55), bx(2.3, .2, .5, S1, 0, 43.5, 16.7), bx(1.5, 1, .14, S2, 0, 50.6, 16.55)] });
  // every fourth bay is walled up to stiffen the drum, with a niche in it
  const dSolid = kit({ stone: [front(plate([[-1.35, 0], [1.35, 0], [1.35, 11], [-1.35, 11]], 3.2, S0, far ? [] : [archPts(1.5, 6, 'round', 8).map(([x, y]) => [x, y + 2])])).translate(0, 41.1, 18.15)], plain: far ? [bx(1.4, 5.6, .06, SOOT, 0, 46, 19.76)] : [archFrame(1.5, 6, .2, .2, S1).translate(0, 43.1, 19.78), bx(1.6, 7, .1, 0x9e988b, 0, 46, 19), bx(1.8, 1, .16, S1, 0, 50.6, 19.78)] });
  ringAt(32, 0, 0, i => i % 4 === 2 ? dSolid : dWin);
  const e5 = [[19, 52.05], [20.25, 52.05], [20.25, 52.6], [20.42, 52.72], [20.25, 52.85], [20.25, 53.35], [20.55, 53.5], [21.2, 53.62], [21.2, 53.9], [21.4, 54.15], [16.4, 54.25]]; P.plain.push(turn(far ? e5.filter((_, i) => [0, 1, 5, 7, 9, 10].includes(i)) : e5, far ? 24 : 64, S1)); P.plain.push(turn([[19, 52.06], [16.4, 52.06]].reverse(), 32, S3));
  if (!far) ringAt(64, 0, PI / 64, () => ({ plain: [only(box(.42, .3, .7, S1, 0, 53.45, 20.55), (x, y, z) => y < .5 && z > -.5)] }));
  P.plain.push(turn([[20.45, 54.15], [20.45, 54.5], [19.95, 54.5]], far ? 32 : 64, S2), turn([[19.95, 55.35], [20.5, 55.35], [20.5, 55.65], [19.95, 55.65], [19.95, 55.35]], far ? 32 : 64, S1)); ringAt(32, 0, PI / 32, () => ({ plain: [box(.9, .9, .5, S1, 0, 54.92, 20.2)] })); if (far) P.plain.push(turn([[20.2, 54.4], [20.2, 55.4]], 32, S3)); else ringAt(128, 0, 0, i => i % 4 ? { plain: [turn([[.15, 54.48], [.08, 55.36]], 3, S1).translate(0, 0, 20.2)] } : null);
  // attic above the Stone Gallery
  P.stone.push(turn([[16.9, 54.2], [16.9, 56], [16.55, 56.2], [16.55, 63.4]], far ? 32 : 64, S0)); ringAt(32, 0, PI / 32, () => kit({ plain: [bx(1.15, 6.9, .28, S1, 0, 59.8, 16.65), ...(far ? [] : [bx(1.35, .35, .4, S2, 0, 62.9, 16.7)])] }));
  ringAt(32, 0, 0, i => kit({ glass: [card(1.25, i % 4 === 2 ? .01 : 2, 0, 60.4, 16.6)], plain: far ? [] : [bx(1.65, .18, .3, S1, 0, 61.5, 16.65), bx(1.65, .18, .35, S1, 0, 59.3, 16.65), bx(1.4, 1.1, .12, S2, 0, 57.7, 16.6)] }));
  const e6 = [[16.5, 63.3], [16.9, 63.4], [16.9, 63.8], [17.45, 64.15], [17.45, 64.45], [17.6, 64.7], [16.9, 64.8], [16.9, 65.4], [16.5, 65.5], [16.5, 66.05], [15.9, 66.15]]; P.plain.push(turn(far ? e6.filter((_, i) => i % 2 === 0) : e6, far ? 24 : 64, S1));

  // ---------- the lead dome, its 32 ribs, and the lantern
  const DH = 18.75, dm = t => [16 * Math.cos(t), 66 + DH * Math.sin(t)], TE = Math.acos(4 / 16); P.dome.push(lathe([...Array(far ? 8 : 15)].map((_, i) => dm(i / (far ? 7 : 14) * TE)), LEAD, far ? 32 : 64));
  const NR = far ? 4 : 8, rib = []; for (let i = 0; i <= NR; i++) { const t = i / NR * TE * .985, [r, y] = dm(t), w = .12 + .27 * r / 16, nx = Math.cos(t) * DH / 16, ny = Math.sin(t), l = Math.hypot(nx, ny), h = .3; rib.push([[-w, y - .05, r - .05], [-w * .72, y + h * ny / l, r + h * nx / l], [w * .72, y + h * ny / l, r + h * nx / l], [w, y - .05, r - .05]]); } const ribG = skin(rib, 0x9ca4a8, { smooth: false }); ringAt(32, 0, PI / 32, () => ({ dome: [ribG] }));
  if (!far) ringAt(8, 0, 0, () => { const t = 1.13, [r, y] = dm(t); return { dome: [put(hoop(.42, .13, 0x9ca4a8, 12, 4), { at: [0, y, r + .1], rot: [-.85, 0, 0] })], dark: [put(cyl(.4, .4, .1, 0x17191b, 10, 0, 0, 0, PI / 2), { at: [0, y, r + .06], rot: [-.85, 0, 0] })] }; });
  P.plain.push(turn([[4.05, 83.6], [4.2, 84.2], [4.2, 84.7], [4.75, 84.95], [4.75, 85.25], [3, 85.35]], far ? 12 : 32, S1)); P.gold.push(...(far ? [turn([[4.55, 86.2], [4.55, 86.4]], 12, GILT)] : [put(hoop(4.55, .055, GILT, 32, 4), { rot: [PI / 2, 0, 0], at: [0, 86.45, 0] }), put(hoop(4.55, .04, GILT, 32, 4), { rot: [PI / 2, 0, 0], at: [0, 85.9, 0] })])); if (!far) ringAt(32, 4.55, 0, () => ({ gold: [box(.06, 1.2, .06, GILT, 0, 85.85, 0)] }));
  { // lantern: a square stage with a column portico on each side, a smaller one above, lead cupola, ball and cross
    const c5 = kit({ plain: column(.27, 6, { lite: 1, seg: 6, leaves: 0 }) }), LB = 85.3; P.stone.push(box(3.4, 1.5, 3.4, S0, 0, LB + .75, 0), turn([[1.75, LB + 1.4], [1.75, LB + 8]], far ? 8 : 20, S0));
    for (let i = 0; i < 4; i++) { const t = { rot: [0, i * PI / 2, 0] }; for (const s of [-1, 1]) { set(turned(c5, { at: [s * 1.05, LB + 1.5, 2.55] }), t); set(turned(c5, { at: [s * 1.62, LB + 1.5, 1.62] }), t); } P.plain.push(...put([box(2.9, 1.5, 1.6, S1, 0, LB + .75, 2.2), box(2.8, .9, 1.5, S1, 0, LB + 7.95, 2.2), box(3.25, .3, 1.85, S1, 0, LB + 8.5, 2.25), box(3, .3, 1.6, S2, 0, LB + 8.75, 2.1)], t)); P.dark.push(put(pane(1.25, 4.9, 1.8).translate(0, LB + 1.7, 0), t)); k.shade(P.dark.at(-1), (x, y, z, c) => c.set(0x1b1f22)); if (!far) { P.plain.push(...put([archFrame(1.25, 4.9, .16, .3, S1).translate(0, LB + 1.7, 1.78)], t)); for (const s of [-1, 1]) P.plain.push(...put([put(urn(1.25), { at: [s * 1.05, LB + 8.9, 2.5] })], t)); } }
    P.plain.push(box(4, .95, 4, S1, 0, LB + 7.95, 0), box(4.3, .3, 4.3, S1, 0, LB + 8.5, 0));
    P.stone.push(turn([[1.95, LB + 8.6], [1.95, LB + 9.8], [1.4, LB + 9.9], [1.4, LB + 14]], far ? 8 : 16, S0)); if (!far) ringAt(8, 0, 0, i => i % 2 ? kit({ plain: [put(plate([[1.2, 0], [2.3, 0], [2.4, .4], [2.05, .8], [1.8, 1.5], [1.75, 2.5], [1.9, 2.8], [1.7, 3.2], [1.2, 3.3]], .42, S1), { at: [0, LB + 9.8, 0], rot: [0, -PI / 2, 0] })] }) : kit({ dark: [k.shade(pane(.75, 2.6, 1.43).translate(0, LB + 10.4, 0), (x, y, z, c) => c.set(0x1b1f22))], plain: [archFrame(.75, 2.6, .12, .2, S1).translate(0, LB + 10.4, 1.4)] }));
    P.plain.push(turn([[1.4, LB + 13.6], [1.8, LB + 13.8], [2.0, LB + 14.1], [2.0, LB + 14.3], [1.5, LB + 14.45]], far ? 8 : 24, S1)); P.dome.push(lathe([[1.75, 14.4], [1.72, 15], [1.45, 15.8], [1.0, 16.5], [.62, 17.1], [.45, 17.7], [.42, 18.1]].map(([r, y]) => [r, y + LB]), LEAD, far ? 8 : 24));
    const G = LB + 18; P.gold.push(turn([[.45, G], [.62, G + .15], [.62, G + .35], [.3, G + .5], [.3, G + .7]], far ? 6 : 16, GILT), k.paint(new THREE.SphereGeometry(.95, far ? 10 : 20, far ? 6 : 13), GILT, 0, G + 1.55, 0));
    const X = G + 2.4, H = 111.3 - X, bar = far ? [box(.3, H, .34, GILT, 0, H / 2, 0), box(.3, .34, 2.8, GILT, 0, H * .62, 0)] : [box(.3, H, .34, GILT, 0, H / 2, 0), box(.3, .34, 2.8, GILT, 0, H * .62, 0), turn([[.42, 0], [.5, .15], [.22, .5]], 12, GILT), ...[[0, H, 0], [0, H * .62, 1.4], [0, H * .62, -1.4]].flatMap(p => [ball(.24, GILT, ...p)]), put(hoop(.55, .07, GILT, 14, 4), { at: [0, H * .62, 0], rot: [0, PI / 2, 0] })]; P.gold.push(...put(bar, { at: [0, X, 0] }));
  }

  // Queen Anne stands before the west front as a model of her own: queen_anne_statue.js

  // ---------- weathering, then onto the map; the City floodlights it every night
  const turnIt = { at: [OX, 0, OZ], rot: [0, A, 0] }, M = k.materials(), out = {}, soot = g => k.shade(g, (x, y, z, c) => { let m = 1; if (y < 28 && y > 26.2) m = .9; else if (y < 14.7 && y > 13) m = .92; else if (y < 41 && y > 32 && Math.hypot(x, z) < 21.5) m = .94; else if (y > 41 && y < 52 && Math.hypot(x, z) < 17) m = .84; c.multiplyScalar(m); });
  if (far) for (const s of ['stone', 'plain']) for (const g of P[s]) k.shade(g, (x, y, z, c) => c.multiplyScalar(.92));   // stands in for the lost small shadows
  for (const s in P) if (P[s].length) { out[s] = merge(P[s].map(g => g.index ? g.toNonIndexed() : g)); if (s === 'stone' || s === 'plain') soot(out[s]); put(out[s], turnIt); }
  const LIT = 'float up = clamp(.72 - kN.y * .5, .1, 1.3), h = kP.y, r = length(kP.xz - vec2(6.15, 1.45)), core = step(r, 23.);';
  const STONE = `if (uNight > .01) { ${LIT} float g = .1 + .3 * exp(-h / 11.) + .24 * exp(-max(0., h - 17.) / 8.) * step(17., h) + core * step(31., h) * (.2 + .3 * exp(-max(0., h - 41.) / 9.) * step(40.5, h) + .34 * exp(-max(0., h - 54.) / 8.) * step(54., h) + .4 * step(84., h)) + (1. - core) * step(31., h) * .26; totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .58) * up * g * uNight; }`;
  const flood = (slot, code, key, colour = '') => { const b = M[slot], m = b.clone(); m.vertexColors = true; m.onBeforeCompile = s => { b.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${code}`).replace('#include <roughnessmap_fragment>', `${colour}\n#include <roughnessmap_fragment>`); }; m.customProgramCacheKey = () => b.customProgramCacheKey() + 'stp-' + key; m.name = 'flood-' + key; return m; };
  // rain washes the ledges white and leaves soot streaks beneath them; walls are channelled, 0.6 m courses with sunk joints
  const WASH = `{ float h = kP.y; vec2 c = kP.xz - vec2(6.15, 1.45); float r = length(c), dr = step(r, 23.) * step(31., h), s = mix(kP.x + kP.z * 1.3, atan(c.x, c.y) * 20., dr); float n = texture2D(tNz, vec2(s * .16, h * .014)).r * .75 + texture2D(tNz, vec2(s * .47, h * .02)).g * .25;
    float d = 1e3; if (h < 14.65) d = 14.65 - h; else if (h < 28.) d = 28. - h; else if (h > 31. && h < 41.) d = 41. - h; else if (h > 41. && h < 52.) d = 52. - h; else if (h > 54. && h < 64.) d = 64. - h; float k = exp(-d / 3.2) * smoothstep(.3, .75, n) + exp(-d / .8) * .35 + exp(-h / 1.6) * .35 * n; if (kN.y < -.5) k += .35; diffuseColor.rgb *= mix(vec3(1.), vec3(.6, .585, .56), clamp(k, 0., 1.)); }`;
  const COURSE = `if (abs(kN.y) < .5) { vec2 c = kP.xz - vec2(6.15, 1.45); float r = length(c), dr = step(r, 23.) * step(31., kP.y); vec2 q = vec2(mix(wallUv().x, atan(c.x, c.y) * 20., dr), kP.y - 2.5); float row = floor(q.y / .61); vec2 cell = vec2(q.x / 1.45 + mod(row, 2.) * .5, q.y / .61), f = fract(cell); float v = clamp(1. - fwidth(q.y) * 3.4, 0., 1.), up = f.y * .61, dn = (1. - f.y) * .61, sx = min(f.x, 1. - f.x) * 1.45; diffuseColor.rgb *= 1. + (kh(vec3(floor(cell), 5.)) - .5) * .13 * clamp(1. - fwidth(q.y) * 1.4, 0., 1.); diffuseColor.rgb *= 1. - .5 * v * (1. - smoothstep(.02, .045, dn)) - .34 * v * (1. - smoothstep(.012, .03, sx)) * step(.045, dn); diffuseColor.rgb *= 1. + .12 * v * (1. - smoothstep(.0, .035, up)); }`;
  const ex = (s, mat) => out[s] && { geo: out[s], mat };
  // lead sheets on the dome: lapped joints ring it, streaks run down it
  const domeMat = flood('plain', `if (uNight > .01) { float h = clamp((kP.y - 64.) / 22., 0., 1.); totalEmissiveRadiance += diffuseColor.rgb * vec3(.98, .95, .9) * (.3 - .1 * h) * uNight; }`, 'dome',
    `{ vec2 q = kP.xz - vec2(6.15, 1.45); float r = length(q); if (r < 18. && kP.y > 65.) { float a = atan(q.x, q.y), v = clamp(1. - fwidth(kP.y) * 1.6, 0., 1.), row = floor(kP.y / 1.35), f = fract(kP.y / 1.35); diffuseColor.rgb *= 1. - (1. - smoothstep(.0, .07, f)) * .2 * v; diffuseColor.rgb *= .93 + .14 * kh(vec3(floor(a * 15.28 + mod(row, 2.) * .5), row, 2.)); diffuseColor.rgb *= .84 + .32 * texture2D(tNz, vec2(a * 2.2, kP.y * .012)).g; } }`);
  domeMat.roughness = .62;
  const dial = (c, w, h) => { const r = w / 2; c.translate(r, r); c.fillStyle = '#d9d3c0'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = '#1c1d20'; c.lineWidth = r * .025; for (const q of [.97, .7]) { c.beginPath(); c.arc(0, 0, r * q, 0, 7); c.stroke(); } c.fillStyle = '#1c1d20'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${r * .26}px Georgia, 'Times New Roman', serif`; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { c.save(); c.rotate(i * PI / 6); c.save(); c.translate(0, -r * .835); c.scale(.72, 1); c.fillText(t, 0, 0); c.restore(); c.restore(); }); for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * PI / 30); c.fillRect(-r * .006, -r * .97, r * .012, r * (i % 5 ? .03 : .05)); c.restore(); } c.fillStyle = '#a9822b'; for (const [a, l, wd] of [[10 / 60 * PI * 2, .9, .045], [(10 + 10 / 60) / 12 * PI * 2, .6, .07]]) { c.save(); c.rotate(a); c.beginPath(); c.moveTo(-r * wd * .5, r * .16); c.lineTo(-r * wd, -r * l * .6); c.lineTo(0, -r * l); c.lineTo(r * wd, -r * l * .6); c.lineTo(r * wd * .5, r * .16); c.fill(); c.restore(); } c.beginPath(); c.arc(0, 0, r * .07, 0, 7); c.fill(); };
  const clock = put(merge(dials.map(g => g.index ? g.toNonIndexed() : g)), turnIt);
  return {
    parts: { matte: out.dark, glow: out.glow },
    extra: [ex('stone', flood('plain', STONE, 'wall', COURSE + WASH)), ex('plain', flood('plain', STONE, 'trim', WASH)), ex('dome', domeMat), ex('lead', flood('roof', 'if (uNight > .01) totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .9, .74) * .14 * uNight;', 'lead')), ex('glass', flood('glass', 'if (uNight > .01) totalEmissiveRadiance += vec3(1., .66, .32) * (kP.y < 30. ? .34 : .5) * step(3., kP.y) * uNight;', 'glass')), ex('gold', flood('gold', 'if (uNight > .01) totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .5) * (.62 - kN.y * .2) * uNight;', 'gilt')), k.decal(clock, 512, 512, dial, { glow: .7, key: 'stp-dial', rough: .6 })].filter(Boolean),
  };
}
