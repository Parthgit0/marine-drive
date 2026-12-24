// Elizabeth Tower. Built square to its own axes (faces +z, +x, -z, -x), then turned by YAW to sit on the real footprint.
export const meta = {
  id: 'elizabeth_tower', name: 'Elizabeth Tower (Big Ben)',
  about: 'Big Ben is really the great bell inside. The tower was renamed in 2012 for Elizabeth II’s Diamond Jubilee.',
  kind: 'landmark',
  at: [51.500701, -0.124574],           // the centre of the shaft
  replaces: [28148, 28149, 28150, 28151, 28152, 28153, 28154, 28155, 28156, 28157, 28158, 28169, 28176, 28177, 28178, 28180, 28181, 28182, 28187, 31206, 31733, 31734, 31735, 31736, 31737, 31838, 31839, 31840, 31841, 31842, 31843, 31844, 31845, 31874, 34691, 34692, 34693, 34694],
  demo: { hours: 10.15 },
};
const YAW = -0.1107, DIAL = 56, ST = 0xd8c8aa, ST2 = 0xcebd9c, DEEP = 0x9a8c70, IRON = 0x50575d, IRON2 = 0x3d4349, AU = 0xe0ad3c, BLUE = 0x0e1a30;

export function build(k, detail) {
  const { box, cyl, lathe, plate, put, copy, spire, archPts, skin, hash, THREE } = k, far = detail > 0;
  // small gilt things sit 50 m up: few-sided balls and rings
  const ball = (r, hex, ...p) => k.paint(new THREE.IcosahedronGeometry(r, 0), hex, ...p), torus = (r, t, hex) => k.paint(new THREE.TorusGeometry(r, t, 4, r > .3 ? 18 : 10), hex);
  const P = { stone: [], roof: [], gold: [], glass: [], glow: [], paint: [] };
  const one = (s, ...g) => P[s].push(...g.flat(4).filter(Boolean));
  const four = (s, ...g) => { const a = g.flat(4).filter(Boolean); for (let i = 0; i < 4; i++) P[s].push(...put(copy(a), { rot: [0, i * Math.PI / 2, 0] })); };
  const corners = (s, x, f) => { for (const a of [-1, 1]) for (const b of [-1, 1]) one(s, put([f(a, b)].flat(3).filter(Boolean), { at: [a * x, 0, b * x] })); };
  // wall panel facing +z with cheap pointed openings; z is its FRONT face
  const wall = (w, h, d, hex, holes, x, y, z, n = 3) => put(plate([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], d, hex, holes.map(o => (o.pts || archPts(o.w, o.h, o.rise || 'pointed', n)).map(([a, b]) => [a + o.x, b + o.y]))), { at: [x, y, z - d / 2] });
  const slab = (r, y0, y1, hex) => box(r * 2, y1 - y0, r * 2, hex, 0, (y0 + y1) / 2, 0);
  const cone = (r, h, hex, x, y, z, n = 4) => cyl(.006, r, h, hex, n, x, y + h / 2, z);
  const pinnacle = (s, x, z, y, w, h, hex, au = true) => { one(s, box(w, h * .42, w, hex, x, y + h * .21, z), box(w * 1.3, h * .05, w * 1.3, hex, x, y + h * .43, z), put(spire(w * .5, h * .45, h * .96, hex, 4, .02), { at: [x, y, z] })); if (!far) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) one(s, put(plate([[-w * .5, 0], [w * .5, 0], [0, w * .95]], .08, hex), { at: [x + a * w * .55, y + h * .44, z + b * w * .55], rot: [0, a ? Math.PI / 2 : 0, 0] })); if (!far && w > .4) for (let i = 1; i < 6; i++) for (const a of [-1, 1]) for (const b of [-1, 1]) { const u = i / 6, q = w * .5 * (1 - u); one(s, k.paint(new THREE.OctahedronGeometry(w * .1, 0), hex, x + a * q, y + h * (.45 + .51 * u), z + b * q)); } if (au) one('gold', ball(w * .17, AU, x, y + h * .97, z), cone(w * .09, w * .7, AU, x, y + h, z)); };

  // ---------- ground stage
  one('stone', slab(7.0, 0, .55, ST2), slab(6.84, .55, 1.0, ST), slab(5.15, 0, 48.4, DEEP), slab(6.22, 3.35, 3.75, ST));
  four('stone', box(8.9, 2.4, .5, far ? ST : DEEP, 0, 2.15, 5.5), far ? null : wall(8.9, 2.35, .28, ST, [-3, -2, -1, 0, 1, 2, 3].map(i => ({ x: i * 1.13, y: .35, w: .82, h: 1.75 })), 0, 1, 6.05));

  // ---------- shaft: nine storeys of seven panels between clasping corner buttresses
  const N = 9, Y0 = 3.75, H = (48.4 - Y0) / N, pitch = 1.13;
  for (let s = 0; s < N; s++) {
    const y = Y0 + s * H, tone = s % 2 ? ST : ST2;
    if (far) four('stone', box(8.6, .7, .5, tone, 0, y + .35, 5.25), box(8.6, .4, .5, tone, 0, y + H - .2, 5.25));
    else {
      const holes = []; for (let i = -3; i <= 3; i++) { holes.push({ x: i * pitch, y: 1.12, w: .74, h: H - 1.52 }); holes.push({ x: i * pitch, y: .3, pts: [[-.29, 0], [0, -.0], [.29, 0], [.29, .56], [0, .56], [-.29, .56]] }); }
      four('stone', wall(8.7, H, .34, tone, holes, 0, y, 5.5));
      // a transom and centre mullion inside every panel
      const inn = []; for (let i = -3; i <= 3; i++) { inn.push(box(.07, H - 1.75, .12, ST, i * pitch, y + H / 2 + .3, 5.28), box(.74, .09, .14, ST, i * pitch, y + 1.12 + (H - 1.52) * .48, 5.29)); }
      four('stone', inn);
      four('gold', s === N - 1 ? [-3, -2, -1, 0, 1, 2, 3].map(i => box(.26, .26, .05, AU, i * pitch, y + .58, 5.2, 0, 0, Math.PI / 4)) : null);
    }
    four('glass', [-2, 0, 2].map(i => box(far ? .5 : .72, H - 2, .06, 0x1d242b, i * pitch, y + H / 2 + .32, far ? 5.2 : 5.19)));
    four('stone', box(8.7, .2, .3, ST, 0, y + .02, 5.6), far ? null : box(8.7, .1, .16, ST2, 0, y + 1.0, 5.55));
  }
  four('stone', [-3.5, -2.5, -1.5, -.5, .5, 1.5, 2.5, 3.5].map(i => box(.2, 48.4 - Y0, .34, ST, i * pitch, (48.4 + Y0) / 2, 5.55)));
  // corner buttresses: heavier to 20 m, then set back
  const pier = (c, w, y0, y1, n) => corners('stone', c, (a, b) => {
    const h = y1 - y0, g = [box(w - .22, h, w - .22, DEEP, 0, y0 + h / 2, 0)], e = w / 2 - .17;
    for (const p of [-1, 1]) for (const q of [-1, 1]) g.push(box(.34, h, .34, ST, p * e, y0 + h / 2, q * e));
    for (let i = 0; i <= n; i++) g.push(box(w + .16, .24, w + .16, i % 2 ? ST2 : ST, 0, y0 + i * h / n, 0));
    for (let i = 0; i < n; i++) { const y = y0 + i * h / n, hh = h / n; for (const [sx, sz, r] of [[a, 0, a * Math.PI / 2], [0, b, b > 0 ? 0 : Math.PI]]) { const f = far ? [box(.14, hh, .1, ST, 0, y + hh / 2, w / 2 - .06), box(w - .3, .8, .1, ST, 0, y + .4, w / 2 - .08)] : [wall(w - .5, hh, .13, ST, [-1, 1].map(j => ({ x: j * (w - .5) * .245, y: .95, w: (w - .5) * .36, h: hh - 1.3 })), 0, y, w / 2 - .04, 2), box(.1, hh, .1, ST, 0, y + hh / 2, w / 2)]; g.push(put(f, { rot: [0, r, 0] })); } }
    return g; });
  pier(5.62, 2.1, 1, 20, 4); pier(5.27, 1.8, 20, 48.4, 6);
  corners('stone', 5.62, () => [put(spire(1.12, 0, .9, ST, 4, .85), { at: [0, 20.1, 0] })]);

  // ---------- corbelled out to the clock stage
  one('stone', slab(6.25, 48.3, 48.75, ST), slab(6.4, 50.75, 51.15, ST), slab(5.7, 48.7, 50.8, DEEP), slab(6.3, 51.1, 60.6, ST2), slab(6.75, 51.75, 52.0, ST));
  one('gold', slab(6.46, 50.86, 50.98, AU));
  four('stone', far ? box(12, 2.1, .3, ST2, 0, 49.75, 5.9) : wall(12.2, 2.1, .4, ST, Array.from({ length: 13 }, (_, i) => ({ x: (i - 6) * .92, y: .25, w: .66, h: 1.6 })), 0, 48.7, 6.2));
  // corner turrets of the clock stage, with pinnacles beside the belfry
  corners('stone', 5.75, (a, b) => { const g = [box(1.75, 9.6, 1.75, DEEP, 0, 55.9, 0)]; for (const p of [-1, 1]) for (const q of [-1, 1]) g.push(box(.36, 9.6, .36, ST, p * .82, 55.9, q * .82)); for (const y of [51.3, 54, 57.2, 60.5]) g.push(box(2.12, .28, 2.12, ST, 0, y, 0)); if (!far) for (const [y, h] of [[51.4, 2.5], [54.1, 3], [57.3, 3.1]]) for (const r of [a * Math.PI / 2, b > 0 ? 0 : Math.PI]) g.push(put(wall(1.35, h, .14, ST, [-.32, .32].map(x => ({ x, y: .3, w: .46, h: h - .6 })), 0, y, .97, 2), { rot: [0, r, 0] })); return g; });

  // ---------- the dials
  const circle = (r, n) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r]), sg = far ? 28 : 64, R = 3.5;
  four('stone', put(plate([[-4.3, -4.55], [4.3, -4.55], [4.3, 4.55], [-4.3, 4.55]], .8, ST, [circle(R + .12, sg)]), { at: [0, DIAL + .05, 6.6] }));
  four('gold', put(plate([[-4.36, -4.4], [4.36, -4.4], [4.36, 4.4], [-4.36, 4.4]], .16, AU, [[[-4.12, -4.16], [4.12, -4.16], [4.12, 4.16], [-4.12, 4.16]]]), { at: [0, DIAL, 7.06] }));
  const ring = (r, t, z) => k.paint(new THREE.TorusGeometry(r, t, far ? 4 : 6, sg), AU, 0, DIAL, z);
  four('gold', ring(R + .12, .13, 7.03), far ? null : ring(R + .42, .06, 7.02));
  if (!far) {
    // gilded spandrels: a rose in each corner with leaves curling along the ring
    const sp = []; for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const X = a * 3.42, Y = DIAL + b * 3.46; sp.push(put(torus(.38, .05, AU), { at: [X, Y, 7.03] }), ball(.13, AU, X, Y, 7.04)); for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2; sp.push(put(ball(.12, AU), { at: [X + Math.cos(t) * .23, Y + Math.sin(t) * .23, 7.02], scale: [1, 1, .5] })); }
      for (const [dx, dy, r] of [[-1, .22, .16], [.22, -1, .16], [-1.55, .42, .1], [.42, -1.55, .1]]) sp.push(put(torus(r, .035, AU), { at: [X + a * dx, Y + b * dy, 7.02] })), sp.push(put(ball(r * .5, AU), { at: [X + a * dx, Y + b * dy, 7.02], scale: [1, 1, .5] }));
    }
    four('gold', sp);
    // small gilt studs around the bezel
    four('gold', Array.from({ length: 48 }, (_, i) => { const t = i / 48 * Math.PI * 2; return box(.11, .11, .09, AU, Math.cos(t) * (R + .27), DIAL + Math.sin(t) * (R + .27), 7.02, 0, 0, t); }));
  }
  const discs = [], words = []; for (let i = 0; i < 4; i++) { const r = { rot: [0, i * Math.PI / 2, 0] }; discs.push(put(k.paint(new THREE.CircleGeometry(R + .06, sg), 0xffffff, 0, DIAL, 6.9), r)); words.push(put(k.card(8.5, .46, 0, 51.23, 7.012), r)); }
  four('stone', box(8.7, .56, .8, ST, 0, 51.23, 6.6));
  const span = []; { const g = new THREE.ShapeGeometry((() => { const q = new THREE.Shape([[-4.12, -4.16], [4.12, -4.16], [4.12, 4.16], [-4.12, 4.16]].map(p => new THREE.Vector2(...p))); q.holes.push(new THREE.Path(circle(R + .12, sg).map(p => new THREE.Vector2(...p)))); return q; })()), a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) / 8.32 + .5, a.getY(i) / 8.32 + .5); const q = k.paint(g, 0xffffff, 0, DIAL, 7.004); for (let i = 0; i < 4; i++) span.push(put(q.clone(), { rot: [0, i * Math.PI / 2, 0] })); }

  // ---------- frieze of St George shields, cornice, belfry
  one('stone', slab(6.9, 60.55, 60.8, ST), slab(6.55, 60.8, 61.75, ST2), slab(6.85, 61.75, 62.0, ST));
  one('gold', slab(6.95, 60.62, 60.72, AU), slab(6.9, 61.83, 61.92, AU));
  if (!far) {
    const sh = [[-.24, .32], [-.24, -.05], [-.13, -.24], [0, -.34], [.13, -.24], [.24, -.05], [.24, .32]];
    four('paint', [-2.5, -1.5, -.5, .5, 1.5, 2.5].map(i => [put(plate(sh, .08, 0xe9e6da), { at: [i * 1.36, 61.28, 6.6] }), box(.1, .6, .03, 0xa51c22, i * 1.36, 61.29, 6.65), box(.46, .1, .03, 0xa51c22, i * 1.36, 61.36, 6.651)]));
    four('gold', [-3, -2, -1, 0, 1, 2, 3].map(i => box(.24, .24, .06, AU, i * 1.36, 61.28, 6.56, 0, 0, Math.PI / 4)));
  }
  const by = 62, bh = 4.5;
  one('stone', slab(5.3, by, by + .25, ST2));
  four('stone', wall(10.6, bh, .5, ST, [-3, -2, -1, 0, 1, 2, 3].map(i => ({ x: i * 1.34, y: .55, w: 1.0, h: 3.45 })), 0, by, 5.45, far ? 2 : 5), [-3.5, -2.5, -1.5, -.5, .5, 1.5, 2.5, 3.5].map(i => box(.2, bh, .3, ST, i * 1.34, by + bh / 2, 5.55)));
  if (!far) four('gold', [-3.5, -2.5, -1.5, -.5, .5, 1.5, 2.5, 3.5].map(i => ball(.09, AU, i * 1.34, by + bh - .6, 5.72)), [-3, -2, -1, 0, 1, 2, 3].map(i => box(.2, .2, .06, AU, i * 1.34, by + 4.2, 5.45, 0, 0, Math.PI / 4)));
  // pierced parapet in front of the arches
  if (!far) four('stone', wall(9.6, .85, .14, ST, Array.from({ length: 16 }, (_, i) => ({ x: (i - 7.5) * .59, y: .16, w: .4, h: .54 })), 0, 62, 6.6, 2)); else four('stone', box(9.6, .8, .14, ST, 0, 62.4, 6.55));
  corners('stone', 5.75, () => [box(1.9, 1.5, 1.9, ST2, 0, 61.3, 0)]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { pinnacle('stone', a * 6.1, b * 6.1, 62, 1.05, 6.6, ST); if (!far) { pinnacle('stone', a * 5.05, b * 6.35, 62, .5, 3.1, ST, true); pinnacle('stone', a * 6.35, b * 5.05, 62, .5, 3.1, ST, true); } }
  // the bells: Big Ben in the middle, four quarter bells round it
  const bell = (r, x, z) => lathe([[r, 0], [r * .97, r * .1], [r * .76, r * .5], [r * .62, r * 1.05], [r * .56, r * 1.35], [r * .3, r * 1.52], [.01, r * 1.55]], 0x6b5233, far ? 8 : 20, x, 0, z).translate(0, 63.4 + (1.37 - r) * .9, 0);
  one('paint', bell(1.37, 0, 0), far ? null : [bell(.62, 2.9, 2.9), bell(.7, -2.9, 2.9), bell(.8, 2.9, -2.9), bell(.95, -2.9, -2.9), box(9.8, .3, .3, 0x2b2f33, 0, 65.8, 0), box(.3, .3, 9.8, 0x2b2f33, 0, 65.8, 0)]);
  one('roof', box(10, .1, 10, 0x2c3034, 0, 66.3, 0)); one('glow', box(7.6, .12, .5, 0xe8e2c4, 0, 66.15, 3.4), box(7.6, .12, .5, 0xe8e2c4, 0, 66.15, -3.4), box(.5, .12, 6.2, 0xe8e2c4, 3.4, 66.15, 0), box(.5, .12, 6.2, 0xe8e2c4, -3.4, 66.15, 0));
  if (!far) four('roof', [-3, -2, -1, 0, 1, 2, 3].map(i => [box(.05, 3.4, .05, IRON2, i * 1.34 - .17, 64.25, 5.15), box(.05, 3.4, .05, IRON2, i * 1.34 + .17, 64.25, 5.15), box(1, .06, .06, IRON2, i * 1.34, 63.7, 5.15), box(1, .06, .06, IRON2, i * 1.34, 64.9, 5.15)]));

  // ---------- cast-iron roof, lower stage
  const y1 = 66.95, y2 = 73.2, ra = 5.5, rb = 2.95, rad = y => ra + (rb - ra) * (y - y1) / (y2 - y1), tilt = Math.atan((ra - rb) / (y2 - y1));
  one('stone', slab(5.75, 66.4, 66.7, ST)); one('roof', slab(5.9, 66.7, 66.95, IRON2)); one('gold', slab(5.95, 66.76, 66.86, AU));
  one('roof', spire(ra, y1, y2, IRON, 4, rb));
  const hips = (r0, y0, r1, yb, t, n) => { for (const a of [-1, 1]) for (const b of [-1, 1]) { one('gold', k.rod([a * r0, y0, b * r0], [a * r1, yb, b * r1], t, AU, t, far ? 3 : 5)); if (!far) for (let i = 1; i < n; i++) { const u = i / n, r = r0 + (r1 - r0) * u; one('gold', put(cone(.1, .32, AU, 0, 0, 0), { at: [a * (r + .04), y0 + (yb - y0) * u, b * (r + .04)], rot: [b * .7, 0, -a * .7] })); } } };
  hips(ra, y1, rb, y2, .085, 14);
  if (!far) {
    four('gold', Array.from({ length: 23 }, (_, i) => cone(.09, i % 2 ? .3 : .46, AU, (i - 11) * .5, 66.95, 5.85)));
    for (let i = 1; i < 11; i++) { const y = y1 + (y2 - y1) * i / 11; four('roof', put(box(rad(y) * 2, .07, .07, IRON2), { at: [0, y, rad(y)] })); }
    // rows of cast bosses
    for (const [y, n] of [[68.65, 9], [71.35, 6]]) four('gold', Array.from({ length: n }, (_, i) => box(.15, .22, .06, AU, (i - (n - 1) / 2) * 1.05, y, rad(y) + .03, -tilt, 0, Math.PI / 4)));
  }
  const dormer = (x, y, w, h) => { const z = rad(y) + .12, d = 1.1; four('roof', box(w, h, d, IRON2, x, y + h / 2, z - d / 2), put(plate([[-w * .72, 0], [w * .72, 0], [0, w * .95]], d + .12, IRON2), { at: [x, y + h, z - d / 2] })); four('glass', put(plate(archPts(w * .62, h * .92, 'pointed', 3), .03, 0x14191e), { at: [x, y + .08, z + .012] }));
    if (!far) { const e = w * .95, l = Math.hypot(w * .72, e), an = Math.atan2(e, w * .72); four('gold', box(l, .07, .07, AU, x - w * .36, y + h + e / 2, z + .08, 0, 0, an), box(l, .07, .07, AU, x + w * .36, y + h + e / 2, z + .08, 0, 0, -an), cone(.06, .42, AU, x, y + h + e, z + .05), box(.06, h, .05, AU, x - w * .45, y + h / 2, z + .02), box(.06, h, .05, AU, x + w * .45, y + h / 2, z + .02)); } };
  for (const x of [-3, -1, 1, 3]) dormer(x, 67.2, .8, .85); for (const x of [-2.1, 0, 2.1]) dormer(x, 69.55, .72, .8);

  // ---------- lantern (the Ayrton Light)
  one('roof', slab(3.15, 73.2, 73.5, IRON2), slab(2.5, 77.35, 77.6, IRON2), slab(3.05, 77.6, 77.85, IRON2)); one('gold', slab(3.2, 73.3, 73.42, AU), slab(3.12, 77.68, 77.78, AU));
  four('gold', wall(5.1, 3.9, .16, AU, [-2, -1, 0, 1, 2].map(i => ({ x: i * .96, y: .75, w: .74, h: 2.75 })), 0, 73.5, 2.58, far ? 2 : 4));
  four('roof', wall(5.0, 3.9, .2, IRON2, [-2, -1, 0, 1, 2].map(i => ({ x: i * .96, y: .78, w: .7, h: 2.66 })), 0, 73.5, 2.41, far ? 2 : 4), [-2.5, -1.5, -.5, .5, 1.5, 2.5].map(i => box(.1, 3.9, .14, IRON2, i * .96, 75.45, 2.62)));
  one('glow', cyl(1.0, 1.0, 2.4, 0xf0ecd2, 12, 0, 75.4, 0)); one('roof', cyl(1.15, 1.25, .7, IRON2, 12, 0, 73.85, 0), cyl(1.25, 1.1, .5, IRON2, 12, 0, 76.85, 0));
  if (!far) four('gold', box(5.9, .06, .06, AU, 0, 74.25, 3.05), Array.from({ length: 17 }, (_, i) => box(.05, .75, .05, AU, (i - 8) * .36, 73.87, 3.05)), Array.from({ length: 13 }, (_, i) => cone(.08, i % 2 ? .26 : .4, AU, (i - 6) * .47, 77.85, 2.98)));
  for (const a of [-1, 1]) for (const b of [-1, 1]) pinnacle('roof', a * 2.85, b * 2.85, 73.5, .38, 6.4, IRON2);

  // ---------- spire
  const prof = [[2.75, 77.85], [2.2, 79.6], [1.72, 81.8], [1.25, 84.4], [.78, 87.4], [.42, 90], [.26, 91.4]], pr = y => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const [r0, a] = prof[i - 1], [r1, b] = prof[i]; return r0 + (r1 - r0) * (y - a) / (b - a); } return .26; };
  for (let i = 1; i < prof.length; i++) { const [r0, a] = prof[i - 1], [r1, b] = prof[i]; one('roof', spire(r0, a, b, IRON, 4, r1)); hips(r0, a, r1, b, .07, 5); if (!far) four('gold', box(r1 * 2 + .06, .08, .06, AU, 0, b, r1 + .02)); }
  if (!far) for (let y = 78.6; y < 90.5; y += .62) four('roof', box(pr(y) * 2, .05, .05, IRON2, 0, y, pr(y)));
  // tall gilded gable on each face, smaller lucarnes above
  const gable = (y, w, h, z) => { four('roof', put(plate([[-w / 2, 0], [w / 2, 0], [w / 2, h * .42], [0, h], [-w / 2, h * .42]], .9, IRON2), { at: [0, y, z - .45] })); four('glass', put(plate(archPts(w * .5, h * .55, 'pointed', 3), .03, 0x14191e), { at: [0, y + h * .06, z + .015] })); const l = Math.hypot(w / 2, h * .58), an = Math.atan2(h * .58, w / 2); four('gold', box(l, .09, .1, AU, -w / 4, y + h * .71, z + .03, 0, 0, an), box(l, .09, .1, AU, w / 4, y + h * .71, z + .03, 0, 0, -an), cone(.08, .7, AU, 0, y + h, z), far ? null : [box(.08, h * .42, .08, AU, -w / 2, y + h * .21, z + .02), box(.08, h * .42, .08, AU, w / 2, y + h * .21, z + .02)]); };
  gable(77.9, 1.9, 2.5, 2.72); gable(82.0, .8, 1.15, 1.8); if (!far) gable(85.4, .5, .8, 1.18);
  // finial: collar, orb, crown and cross to 96 m
  one('gold', lathe([[.3, 91.3], [.5, 91.5], [.3, 91.7], [.16, 91.9], [.16, 92.3], [.42, 92.5], [.55, 92.85], [.42, 93.2], [.14, 93.4], [.1, 94], [.2, 94.1], [.07, 94.25], [.05, 95.6], [.01, 96]], AU, far ? 6 : 12), box(.9, .09, .09, AU, 0, 94.95, 0), box(.09, .09, .9, AU, 0, 94.95, 0));
  if (!far) one('gold', k.around(8, .5, () => [cone(.07, .5, AU, 0, 93.0, 0)]), [[.45, 0], [-.45, 0], [0, .45], [0, -.45]].map(([x, z]) => ball(.09, AU, x, 94.95, z)));

  // ---------- weathering: soot low down and under the ledges, a little change from stone to stone
  for (const g of P.stone) { const c = k.bounds(g), h = .95 + hash(Math.round(c.min.y * 7 + c.min.x * 3), Math.round(c.min.z * 5)) * .1; k.shade(g, (x, y, z, q) => q.multiplyScalar(h * (.88 + .12 * Math.min(1, y / 9)))); }

  // ---------- hands. Drawn pointing up, pivot at 0,0. Real lengths: minute 4.2 m overall, hour 2.7 m
  const hour = () => [plate([[-.17, -.75], [.17, -.75], [.2, -.45], [.12, .3], [.13, 1.0], [.34, 1.35], [.2, 1.65], [.1, 1.75], [.07, 2.1], [0, 2.45], [-.07, 2.1], [-.1, 1.75], [-.2, 1.65], [-.34, 1.35], [-.13, 1.0], [-.12, .3], [-.2, -.45]], .07, BLUE), put(cyl(.3, .3, .08, BLUE, 16), { rot: [Math.PI / 2, 0, 0] })];
  const minute = () => [plate([[-.13, -1.0], [.13, -1.0], [.2, -.75], [.09, -.3], [.1, 0], [.085, 1.6], [.05, 2.9], [0, 3.3], [-.05, 2.9], [-.085, 1.6], [-.1, 0], [-.09, -.3], [-.2, -.75]], .06, BLUE), put(cyl(.2, .22, .12, BLUE, 16), { rot: [Math.PI / 2, 0, 0], at: [0, 0, .04] })];
  // all eight hands are one mesh (one draw call): drawn upright here, turned vertex by vertex in animate
  const flat = f => k.merge(f().map(g => g.index ? g.toNonIndexed() : g)), faces = [0, 1, 2, 3].map(i => i * Math.PI / 2 + YAW), plan = [], sets = [];
  for (const a of faces) for (const [d, f, hourly] of [[7.05, hour, 1], [7.19, minute, 0]]) { const g = flat(f); plan.push({ a, d, hourly, n: g.attributes.position.count }); sets.push(g); }
  const hands = k.merge(sets), P0 = hands.attributes.position.array.slice(), N0 = hands.attributes.normal.array.slice(); hands.attributes.position.setUsage(k.THREE.DynamicDrawUsage); // the time changes: lean.js must leave them be
  const pose = (g, h) => {
    const P = g.attributes.position.array, N = g.attributes.normal.array; let i = 0;
    for (const { a, d, hourly, n } of plan) { const w = -(hourly ? h % 12 / 12 : h % 1) * Math.PI * 2, c = Math.cos(w), q = Math.sin(w), C = Math.cos(a), S = Math.sin(a); for (const e = i + n * 3; i < e; i += 3) for (const [A, B, o] of [[P0, P, d], [N0, N, 0]]) { const x = A[i] * c - A[i + 1] * q, z = A[i + 2] + o; B[i + 1] = A[i] * q + A[i + 1] * c; B[i] = x * C + z * S; B[i + 2] = z * C - x * S; } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  pose(hands, 10.15); const joints = { hands: { at: [0, DIAL, 0], parts: { matte: hands } } };

  // ---------- turn everything onto the footprint; floodlit stone, iron and gold at night
  const turn = { rot: [0, YAW, 0] }; for (const s in P) put(P[s], turn); put(discs, turn); put(words, turn); put(span, turn);
  const M = k.materials(), flood = (slot, code) => { const b = M[slot], m = b.clone(); m.vertexColors = true; m.onBeforeCompile = s => { b.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${code}`); }; m.customProgramCacheKey = () => b.customProgramCacheKey() + 'flood-et'; m.name = 'flood-' + slot; return { geo: k.merge(P[slot].map(g => g.index ? g.toNonIndexed() : g)), mat: m }; };
  const lit = 'float up = .75 - kN.y * .45 + dot(kN.xz, vec2(-.55, -.35)) * .3;';
  const extra = [
    flood('stone', `if (uNight > .01) { ${lit} float g = .17 + .26 * exp(-kP.y / 14.) + .3 * smoothstep(46., 53., kP.y); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .54) * up * g * uNight; }`),
    flood('roof', `if (uNight > .01) { ${lit} totalEmissiveRadiance += diffuseColor.rgb * vec3(.95, .85, .62) * up * .5 * uNight; }`),
    flood('paint', `if (uNight > .01) totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .85, .62) * .5 * uNight;`),
    flood('gold', `if (uNight > .01) { ${lit} totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .78, .42) * up * .5 * uNight; }`),
    k.decal(k.merge(discs), 1024, 1024, drawDial, { glow: .85, key: 'et-dial', rough: .35 }),
    k.decal(k.merge(span), 1024, 1024, drawSpandrel, { glow: .4, key: 'et-span', rough: .42 }),
    k.decal(k.merge(words), 2048, 120, drawWords, { glow: .5, key: 'et-words', rough: .4 }),
  ];
  extra[4].mat.polygonOffset = false;   // the depth offset would pull the dial in front of its hands from afar
  return {
    parts: { glass: P.glass, glow: P.glow }, extra, joints,
    animate(J, t, s) { const h = ((s.hours ?? 10.15 + t / 900) % 24 + 24) % 24, m = J.hands.children.find(q => q.isMesh), at = Math.round(h * 7200); if (!m || m.userData.at === at) return; m.userData.at = at; pose(m.geometry, at / 7200); },
  };
}

function drawWords(c, w, h) { c.fillStyle = '#2b3448'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9a83c'; c.lineWidth = 7; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#e8b94a'; c.font = "bold 70px 'Old English Text MT', Georgia, 'Times New Roman', serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DOMINE SALVAM FAC REGINAM NOSTRAM VICTORIAM PRIMAM', w / 2, h / 2 + 5, w - 60); }

function drawDial(c, w) {
  const R = w / 2, T = Math.PI * 2, ink = '#13213d'; c.translate(R, R);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, '#fbf6e2'); g.addColorStop(.6, '#f3eeda'); g.addColorStop(1, '#e3dcc4'); c.fillStyle = g; c.fillRect(-R, -R, w, w);
  c.strokeStyle = c.fillStyle = ink; const ring = (r, l) => { c.lineWidth = l; c.beginPath(); c.arc(0, 0, r * R, 0, T); c.stroke(); }, ray = (a, r0, r1, l) => { c.lineWidth = l; c.beginPath(); c.moveTo(Math.sin(a) * r0 * R, -Math.cos(a) * r0 * R); c.lineTo(Math.sin(a) * r1 * R, -Math.cos(a) * r1 * R); c.stroke(); };
  ring(.985, 14); ring(.955, 4); ring(.865, 7); ring(.845, 2.5); ring(.585, 7); ring(.56, 2.5); ring(.13, 8);
  for (let i = 0; i < 60; i++) { ray(i / 60 * T, .865, .955, i % 5 ? 4 : 13); const a = (i + .5) / 60 * T; c.lineWidth = 2; c.beginPath(); c.arc(Math.sin(a) * .91 * R, -Math.cos(a) * .91 * R, .027 * R, 0, T); c.stroke(); }
  // numeral ring: glazing bars between the hours
  for (let i = 0; i < 12; i++) { ray((i + .5) / 12 * T, .585, .845, 3.5); }
  // centre rose: pointed petals of iron tracery
  for (let i = 0; i < 24; i++) ray(i / 24 * T, i % 2 ? .3 : .13, .56, i % 2 ? 2 : 3.5);
  c.lineWidth = 3; for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * T); c.beginPath(); c.moveTo(0, -.14 * R); c.quadraticCurveTo(.13 * R, -.34 * R, 0, -.55 * R); c.quadraticCurveTo(-.13 * R, -.34 * R, 0, -.14 * R); c.stroke(); c.beginPath(); c.arc(0, -.44 * R, .035 * R, 0, T); c.stroke(); c.restore(); } ring(.34, 2.5);
  const N = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = "bold 124px Georgia, 'Times New Roman', serif";
  N.forEach((n, i) => { c.save(); c.rotate(i / 12 * T); c.translate(0, -.625 * R); const m = c.measureText(n).width, W = Math.min(m, 118); c.scale(W / m, 1.13); c.fillText(n, 0, 0); c.restore(); });
}

// carved and gilded spandrels round the dial: gold leaf scrolls and roses on a dark ground, stone ribs between
function drawSpandrel(c, w) {
  const u = w / 8.32, gold = ['#a87420', '#d9a02f', '#f0c65a']; c.fillStyle = '#cdb98c'; c.fillRect(0, 0, w, w);
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { c.save(); c.translate(w / 2, w / 2); c.scale(sx * u, sy * u); // now metres, corner at +4.12,+4.16
    const field = () => { c.beginPath(); c.moveTo(4.0, 1.35); c.lineTo(4.0, 4.04); c.lineTo(1.35, 4.04); const a0 = Math.atan2(4.04, 1.35), a1 = Math.atan2(1.35, 4.0); c.arc(0, 0, 4.0, a0 - .12, a1 + .12, true); c.closePath(); };
    c.fillStyle = '#3a3a44'; field(); c.fill(); c.lineWidth = .09; c.strokeStyle = gold[1]; c.stroke(); c.save(); field(); c.clip(); c.lineCap = 'round';
    const curl = (x, y, r, dir, a0) => { for (const [col, lw, o] of [[gold[0], .13, .02], [gold[1], .09, 0], [gold[2], .035, -.015]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= 26; i++) { const t = i / 26, a = a0 + dir * t * 8, q = r * (1 - t * .82); c[i ? 'lineTo' : 'moveTo'](x + o + Math.cos(a) * q, y + o + Math.sin(a) * q); } c.stroke(); } for (let i = 0; i < 7; i++) { const a = a0 + dir * i * .9; c.fillStyle = gold[1 + i % 2]; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 1.12, y + Math.sin(a) * r * 1.12, .1, .045, a + .7 * dir, 0, 7); c.fill(); } };
    curl(3.42, 3.46, .52, 1, 0); for (const f of [0, 1]) { const P = (x, y) => f ? [y, x] : [x, y], d = f ? -1 : 1; curl(...P(2.55, 3.66), .3, d, 2); curl(...P(1.92, 3.82), .19, -d, 1); curl(...P(2.95, 3.0), .24, -d, 3); }
    c.restore(); c.restore(); }
}
