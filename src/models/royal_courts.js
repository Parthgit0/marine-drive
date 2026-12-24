// Royal Courts of Justice, Strand. Built square to its own street front (+z), then turned by YAW onto the real footprint.
export const meta = {
  id: 'royal_courts', name: 'Royal Courts of Justice',
  about: 'G. E. Street won the job of designing these law courts, but died a year before Queen Victoria opened them in 1882.',
  kind: 'landmark',
  at: [51.5136, -0.1132],
  replaces: [33210,33211,33212,33213,33214,33215,33216,33217,33218,33219,33220,33221,33222,33223,33224,33225,33226,33227,33228,33229,33230,33231,33232,33233,33234,33235,33236,33237,33238,33239,33240,33241,33242,33243,33244,33245,33246,33247,33248,33249,33250,33251,33252,33253,33254,33255,33256,33257,33258,33259,33260,33261,33262,33263,33264,33265,33266,33267,33268,33269,33270,33271,33272,33273,33274,33275,33276,33277,33278,33279,33280,33281,33282,33283,33284,33285,33286,33287,33288,33289,33290,33291,33292,33293,33294,33295,33296,33319,33320,33321,33322,33323,33324,33325,33326,33327,33328,33329,33330,33331,33332,33341,33342,33343,33344,33345,33346,33347,33353,33354,33355,33356,33357,33358,33359,33364,33365,33366,33367,33368,33369,33370,33371,33372,33373,33374,33375,33376,33377,33378,33379,33380,33381,33382,33383,33384,33385,33386,33387,33388,33389,33390,33391,33392,33393,33394,33395,33396,33397,33398,33489,33490,33491,33492,33493,33494,33495,33496,33497,33498,33499,33500,33501,33502,33503,33504],
};
const YAW = .318, ST = 0xd5cfc1, ST2 = 0xcbc4b4, DEEP = 0x9b9484, SOOT = 0xb3ac9c, SLATE = 0x59616a, SLATE2 = 0x4d555d, LEAD = 0x858c90, BRICK = 0x8d5a49, AU = 0xd9a63a, IRON = 0x17191b, OAK = 0x4b3423;

export function build(k, detail) {
  const { THREE, box, cyl, archPts, spire, hash, paint } = k, far = detail > 0, GL = far ? 0x3a444d : 0x1b232b, PI = Math.PI, CX = 2.3; // CX: the centre line of the Great Hall
  const P = { stone: [], plain: [], brick: [], roof: [], window: [], gold: [], paint: [], matte: [], glow: [] }, extra = [];
  // everything is built square to the Strand front (+z), then a stack of transforms sets it down; YAW turns it to the map
  let T = new THREE.Matrix4().makeRotationY(YAW);
  const at = (x, y, z, ry, f) => { const o = T; T = o.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); f(); T = o; };
  const emit = (s, ...g) => { for (const q of g.flat(4)) if (q) { q.applyMatrix4(T); P[s].push(q); } };
  const tris = (p, hex) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return paint(g, hex); };
  const V2 = p => new THREE.Vector2(p[0], p[1]);

  // ---------- the mason's kit
  /** Flat face at z=0 with holes cut in it and darker reveals running back d: no wasted back faces. */
  const wall = (outline, holes, d, hex, deep = DEEP) => {
    const s = new THREE.Shape(outline.map(V2)); for (const h of holes) s.holes.push(new THREE.Path(h.map(V2)));
    const g = [paint(new THREE.ShapeGeometry(s), hex)], q = []; for (const h of holes) for (let i = 0; i < h.length; i++) { const [a, b] = h[i], [c, e] = h[(i + 1) % h.length]; if (Math.hypot(a - c, b - e) < 1e-4) continue; q.push(a, b, 0, c, e, 0, c, e, -d, a, b, 0, c, e, -d, a, b, -d); }
    if (q.length) g.push(tris(q, deep)); return g;
  };
  const rect = (w, h, y = 0, x = 0) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
  const shift = (p, x, y) => p.map(q => [q[0] + x, q[1] + y]);
  const circ = (r, x, y, n = 10) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 2 * PI) * r, y + Math.sin(i / n * 2 * PI) * r]);
  const foil = (r, x, y, n = 4, m = 3, a0 = 0) => { const p = []; for (let i = 0; i < n; i++) { const c = a0 + i / n * 2 * PI, q = r * .52; for (let j = 0; j <= m; j++) { const a = c + (j / m - .5) * PI * 1.05; p.push([x + Math.cos(c) * r * .5 + Math.cos(a) * q, y + Math.sin(c) * r * .5 + Math.sin(a) * q]); } } return p; };
  const face = (pts, z, hex) => { const g = paint(new THREE.ShapeGeometry(new THREE.Shape(pts.map(V2))), hex); g.translate(0, 0, z); return g; };
  /** Raised moulding of width t following the arch of an opening. */
  const hood = (w, h, t, d, hex, n = 4, from = 0, thin = 0) => {
    const a = archPts(w, h, 'pointed', n).slice(2), q = [], out = a.map(([x, y], i) => { const c = a[Math.max(0, i - 1)], e = a[Math.min(a.length - 1, i + 1)], l = Math.hypot(e[0] - c[0], e[1] - c[1]) || 1, m = i === n ? 1.25 : 1; return [x + (e[1] - c[1]) / l * t * m, y - (e[0] - c[0]) / l * t * m]; });
    if (from !== null) { a.unshift([w / 2, from]); out.unshift([w / 2 + t, from]); a.push([-w / 2, from]); out.push([-w / 2 - t, from]); }
    for (let i = 0; i < a.length - 1; i++) { const [ax, ay] = a[i], [bx, by] = a[i + 1], [Ax, Ay] = out[i], [Bx, By] = out[i + 1]; q.push(Ax, Ay, d, Bx, By, d, bx, by, d, Ax, Ay, d, bx, by, d, ax, ay, d); if (thin < 2) q.push(Bx, By, d, Ax, Ay, d, Ax, Ay, 0, Bx, By, d, Ax, Ay, 0, Bx, By, 0); if (!thin) q.push(ax, ay, d, bx, by, d, bx, by, 0, ax, ay, d, bx, by, 0, ax, ay, 0); }
    return tris(q, hex);
  };
  const shaft = (r, h, hex, x, y, z, n = 5) => paint(new THREE.CylinderGeometry(r, r, h, n, 1, true), hex, x, y + h / 2, z);
  const FACES = { r: 0, l: 1, t: 2, b: 3, f: 4, k: 5 };
  /** A box with only the named faces (r l t b f k): mullions, sills and strings hide the rest in the wall. */
  const bar = (faces, w, h, d, hex, x = 0, y = 0, z = 0) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), o = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) { const a = g.attributes[n], m = a.itemSize * 6; const v = []; for (const c of faces) v.push(...a.array.subarray(FACES[c] * m, FACES[c] * m + m)); o.setAttribute(n, new THREE.Float32BufferAttribute(v, a.itemSize)); } return paint(o, hex, x, y, z); };
  const ring = (R, r, hex, ...p) => paint(new THREE.TorusGeometry(R, r, 5, 26), hex, ...p);
  const cone = (r, h, hex, x, y, z, n = 4) => paint(new THREE.CylinderGeometry(0.01, r, h, n, 1, true), hex, x, y + h / 2, z, 0, n === 4 ? PI / 4 : 0);
  /** Traceried stone screen inside an opening: lights with an eye above. */
  const tracery = (w, h, lights, hex, n = 3) => {
    const sp = h - w * .866, b = Math.min(.13, w * .06), lw = (w - b * (lights + 1)) / lights, H = [];
    for (let i = 0; i < lights; i++) { const x = (i - (lights - 1) / 2) * (lw + b), lh = sp + (lights === 2 ? w * .12 : w * (.3 - .1 * Math.abs(i - (lights - 1) / 2))); H.push(shift(archPts(lw, lh - b, 'pointed', 2), x, b)); }
    H.push(lights === 2 ? foil(w * .22, 0, sp + w * .42, 4, 3, PI / 4) : foil(w * .15, 0, sp + w * .6, 4, 2));
    return wall(archPts(w - .01, h - .005, 'pointed', n), H, .14, hex);
  };
  /** One storey, w wide and h tall, with n windows. win: {w, h, y, kind: two|three|lancets|square, m}. lod 0 rich, 1 plain cut, 2 painted on. */
  const storey = (w, h, n, win, lod, hex = ST, slot = 'stone') => {
    const pitch = w / n, xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * pitch), kind = win.kind || 'two', m = win.m || 3; if (far) { lod = 2; win = { ...win, w: win.w * .82 }; }
    if (lod > 1) { emit(slot, face(rect(w, h), 0, hex)); for (const x of xs) { if (kind === 'lancets' && !far) for (let j = 0; j < m; j++) emit('window', face(shift(archPts(win.w, win.h, 'pointed', 1), x + (j - (m - 1) / 2) * win.w * 1.45, win.y), .03, GL)); else { const ww = kind === 'lancets' ? win.w * m * 1.2 : win.w; emit('window', face(kind === 'square' || kind === 'lancets' ? rect(ww, win.h, win.y, x) : shift(archPts(ww, win.h, 'pointed', 1), x, win.y), .03, GL)); if (!far) emit(slot === 'brick' ? 'stone' : 'plain', bar('ftb', ww + .5, .18, .2, ST2, x, win.y - .09, .08), bar('f', .12, win.h * .8, .08, ST2, x, win.y + win.h * .4, .05)); } } return; }
    const holes = [], seg = lod ? 2 : 4;
    for (const x of xs) if (kind === 'lancets') for (let j = 0; j < m; j++) holes.push(shift(archPts(win.w, win.h, 'pointed', lod ? 1 : 2), x + (j - (m - 1) / 2) * win.w * 1.45, win.y)); else holes.push(kind === 'square' ? rect(win.w, win.h, win.y, x) : shift(archPts(win.w, win.h, 'pointed', seg), x, win.y));
    emit(slot, wall(rect(w, h), holes, .5, hex, slot === 'brick' ? ST2 : DEEP).map((g, i) => i ? g : k.shade(g, (x, y, z, c) => c.multiplyScalar(y > h - .01 ? .7 : y < .01 ? .88 : 1.02))));
    const dress = slot === 'brick' ? 'stone' : 'plain';
    for (const x of xs) at(x, win.y, 0, 0, () => {
      const W = kind === 'lancets' ? win.w * 1.45 * m : win.w; emit('window', face(rect(W, win.h), -.42, GL)); emit(dress, bar('ftb', W + .34, .16, .3, ST2, 0, -.08, .08));
      if (kind === 'lancets') { if (!lod) for (let j = 0; j <= m; j++) emit(dress, shaft(.085, win.h - win.w * .8, ST, (j - m / 2) * win.w * 1.45, 0, .06, 4), bar('frlb', .3, .13, .22, ST2, (j - m / 2) * win.w * 1.45, win.h - win.w * .8, .06)); if (!lod) for (let j = 0; j < m; j++) at((j - (m - 1) / 2) * win.w * 1.45, 0, 0, 0, () => emit(dress, hood(win.w, win.h, .13, .1, ST2, 2, null, 2))); return; }
      if (kind === 'square') { const c = win.m || 2; for (let j = 1; j < c; j++) emit(dress, bar('frl', .13, win.h, .16, ST, (j / c - .5) * win.w, win.h / 2, -.26)); emit(dress, box(win.w, .12, .16, ST, 0, win.h * .62, -.26), box(win.w + .5, .2, .22, ST2, 0, win.h + .1, .06)); return; }
      if (lod) { emit(dress, bar('frl', .13, win.h * .92, .14, ST, 0, win.h * .46, -.26), bar('fb', win.w, .12, .12, ST, 0, win.h - win.w * .8, -.26)); if (slot === 'brick') emit(dress, hood(win.w, win.h, .2, .07, ST2, 2, win.h * .5, 2)); return; }
      at(0, 0, -.22, 0, () => emit('plain', tracery(win.w, win.h, kind === 'three' ? 3 : 2, ST, 3))); emit('plain', hood(win.w, win.h, .17, .16, ST2, 4, null, 1));
      const sp = win.h - win.w * .866; for (const s of [-1, 1]) emit('plain', shaft(.09, sp - .2, ST, s * (win.w / 2 + .09), .1, .05, 5), bar('frlb', .3, .17, .28, ST2, s * (win.w / 2 + .1), sp, .06));
    });
  };
  const string = (w, y, d = .22, h = .24, hex = ST2, slot = 'plain') => emit(slot, bar('ftb', w + d, h, d * 2, hex, 0, y, 0));
  /** Corbel table, cornice and pierced parapet along the top of a wall, base at y. */
  const parapet = (w, y, lod, H = 1.25) => {
    emit('plain', bar('ftb', w + .5, .3, .9, ST2, 0, y + .15, .02), bar('ftk', w + .4, .2, .5, ST, 0, y + .3 + H, .1)); if (far) { emit('stone', bar('fk', w, H, .3, ST, 0, y + .3 + H / 2, .1)); return; }
    if (lod > 1) { emit('stone', bar('fk', w, H, .3, ST, 0, y + .3 + H / 2, .1)); return; }
    const n = Math.max(2, Math.round(w / (lod ? 2 : .95))), p = w / n, hs = []; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * p; hs.push(lod ? rect(p * .5, H * .5, H * .25, x) : foil(.36, x, H * .5, 4, 2)); if (!lod) emit('plain', bar('frl', .24, .4, .3, SOOT, x, y - .18, .16)); }
    at(0, y + .3, .22, 0, () => emit('stone', wall(rect(w, H), hs, .24, ST), face(rect(w, H), -.25, DEEP)));
    at(0, y + .3, -.06, PI, () => emit('stone', face(rect(w, H), 0, ST2)));
  };
  const finial = (x, y, z, h, hex = ST2, slot = 'plain') => emit(slot, cone(h * .12, h, hex, x, y, z), far ? null : box(h * .42, h * .1, h * .1, hex, x, y + h * .62, z), far ? null : box(h * .1, h * .1, h * .42, hex, x, y + h * .62, z));
  const pinnacle = (x, y, z, w, h) => { emit('stone', box(w, h * .45, w, ST, x, y + h * .225, z)); emit('plain', box(w * 1.3, h * .05, w * 1.3, ST2, x, y + h * .45, z), cone(w * .74, h * .55, ST2, x, y + h * .47, z)); if (!far) for (let i = 0; i < 4; i++) at(x, y + h * .47, z, i * PI / 2, () => emit('plain', tris([-w * .5, 0, w * .56, w * .5, 0, w * .56, 0, h * .16, w * .5], ST))); };
  /** Gabled top of a wall: w wide from y to apex, with coping, crockets, finial. fill(): what goes in it. */
  const gable = (w, y, H, lod, hex = ST, slot = 'stone', holes = []) => {
    const o = [[-w / 2, 0], [w / 2, 0], [0, H]]; at(0, y, 0, 0, () => {
      emit(slot, wall(o, holes, .45, hex), tris([w / 2, 0, -.6, -w / 2, 0, -.6, 0, H, -.6], hex)); if (holes.length) emit('window', face([[-w * .4, .1], [w * .4, .1], [0, H * .8]], -.42, GL));
      const L = Math.hypot(w / 2, H), a = Math.atan2(H, w / 2); for (const s of [-1, 1]) { emit('plain', box(L + .3, .32, 1, ST2, s * w / 4, H / 2 + .14, -.22, 0, 0, -s * a)); if (!lod && !far) { const c = Math.round(L / 1.15); for (let i = 1; i < c; i++) emit('plain', cone(.2, .5, ST, s * w / 2 * (1 - i / c) + s * .22, H * i / c + .2, -.15)); } if (!far) emit('plain', box(.8, .7, 1.1, ST2, s * (w / 2 + .05), -.05, -.15)); }
      finial(0, H + .1, -.2, lod ? 1.2 : 1.9);
    });
  };
  const pitched = (x0, x1, z0, z1, y, h, axis, hex = SLATE) => { const w = x1 - x0, d = z1 - z0; at((x0 + x1) / 2, y, (z0 + z1) / 2, axis === 'x' ? 0 : PI / 2, () => { const L = axis === 'x' ? w : d; emit('roof', k.roof(L, (axis === 'x' ? d : w) + .1, h, hex)); emit('roof', box(L, .25, .3, LEAD, 0, h, 0)); }); };
  const hip = (x0, x1, z0, z1, y, h, hex = SLATE) => { const w = x1 - x0, d = z1 - z0, a = w >= d; at((x0 + x1) / 2, y, (z0 + z1) / 2, a ? 0 : PI / 2, () => emit('roof', k.roof(a ? w : d, a ? d : w, h, hex, 'hip'))); };
  /** Dormer standing on the eaves of a slope that faces +z. slope: run/rise */
  const dormer = (x, y, z, w, h, slope, lod) => at(x, y, z, 0, () => {
    const g = w * .75, D = (h + g) * slope; if (lod || far) { emit('stone', face([[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + g], [-w / 2, h]], 0, ST)); emit('window', face(shift(archPts(w * .5, h * .95, 'pointed', 1), 0, .35), .03, GL)); }
    else { emit('stone', wall([[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + g], [-w / 2, h]], [-1, 1].map(s => shift(archPts(w * .27, h * .9, 'pointed', 2), s * w * .18, .4)).concat([foil(w * .11, 0, h * .9 + .55, 3, 2, PI / 2)]), .3, ST)); emit('window', face(rect(w * .8, h + .4, .3), -.25, GL)); for (const s of [-1, 1]) emit('plain', box(Math.hypot(w / 2, g) + .3, .18, .5, ST2, s * w / 4, h + g / 2 + .06, -.08, 0, 0, -s * Math.atan2(g, w / 2))); finial(0, h + g, -.1, 1); }
    const a = w / 2; emit('stone', tris([a, 0, 0, a, 0, -.01, a, h, -h * slope, a, 0, 0, a, h, -h * slope, a, h, 0, -a, 0, 0, -a, h, 0, -a, h, -h * slope, -a, 0, 0, -a, h, -h * slope, -a, 0, -.01], ST2));
    emit('roof', tris([a, h, 0, a, h, -h * slope, 0, h + g, -D, a, h, 0, 0, h + g, -D, 0, h + g, 0, -a, h, 0, 0, h + g, 0, 0, h + g, -D, -a, h, 0, 0, h + g, -D, -a, h, -h * slope], SLATE2));
  });
  const chimney = (x, y, z, h, wx = 1.9, wz = 1.1, hex = ST2, slot = 'stone') => { emit(slot, box(wx, h, wz, hex, x, y + h / 2, z)); emit('plain', box(wx * 1.16, .3, wz * 1.24, ST, x, y + h * .84, z), box(wx * 1.2, .35, wz * 1.3, ST2, x, y + h, z)); if (!far) for (const s of [-1, 0, 1]) emit('matte', cyl(.15, .2, .9, 0x9a5a40, 5, wx > wz ? x + s * wx * .3 : x, y + h + .6, wx > wz ? z : z + s * wz * .3)); };

  /** A full elevation, w wide, ground to eaves E: plinth, three storeys, strings, parapet, buttress strips between bays. */
  const elevation = (w, E, n, lod, o = {}) => {
    const hex = o.hex || ST, slot = o.slot || 'stone', y0 = 1, a = (E - 1) * .34, b = (E - 1) * .38, c = (E - 1) * .28, p = w / n, ww = Math.min(p * .52, 2.1);
    if (!o.open) emit('stone', bar('f', w + .5, 1, .5, SOOT, 0, .5, .03), far ? null : bar('ft', w + .7, .16, .7, ST2, 0, 1.02, .03));
    if (!o.open) at(0, y0, 0, 0, () => storey(w, a, n, { kind: o.ground || 'two', w: ww, h: a - 1.25, y: .6, m: 2 }, lod, hex, slot));
    at(0, y0 + a, 0, 0, () => storey(w, b, n, { kind: o.first || 'two', w: ww * 1.04, h: b - 1.35, y: .75, m: 2 }, lod, hex, slot));
    at(0, y0 + a + b, 0, 0, () => storey(w, c, n, { kind: 'lancets', w: Math.min(.62, p / 6), h: c - 1.35, y: .75, m: 3 }, lod, slot === 'brick' ? hex : ST2, slot));
    string(w, y0 + a); string(w, y0 + a + b); if (!far && lod < 2) string(w, y0 + a + b + .5, .12, .12);
    if (slot === 'brick' && !far) for (const y of [.35, .7]) emit('stone', bar('f', w, .3, .06, ST2, 0, y0 + a + b * y, .02));
    if (!far && lod < 2 && !o.flat) for (let i = 0; i <= n; i++) { if (lod && i % 2) continue; const x = (i - n / 2) * p, top = y0 + a + b + .4, ew = i === 0 || i === n ? .4 : .5; emit('stone', bar('frl', ew + .16, y0 + a, .62, ST2, x, (y0 + a) / 2, .2), bar('frl', ew, b, .42, ST, x, y0 + a + b / 2, .14)); emit('plain', cone(ew * .75, 1.1, ST, x, top, .16), bar('frlt', ew + .2, .16, .7, ST2, x, y0 + a + .1, .22)); }
    if (o.top !== false) parapet(w, E, lod);
  };
  const SIDE = (r, s) => ({ S: [(r.x0 + r.x1) / 2, r.z1, 0, r.x1 - r.x0], N: [(r.x0 + r.x1) / 2, r.z0, PI, r.x1 - r.x0], E: [r.x1, (r.z0 + r.z1) / 2, PI / 2, r.z1 - r.z0], W: [r.x0, (r.z0 + r.z1) / 2, -PI / 2, r.z1 - r.z0] }[s]);
  /** A wing with a pitched roof. sides: {S: lod...}; sides across the ridge get gables. */
  const wing = (x0, x1, z0, z1, E, R, axis, sides, o = {}) => {
    const r = { x0, x1, z0, z1 }; for (const [s, lod] of Object.entries(sides)) { const [x, z, a, w] = SIDE(r, s), end = axis === 'x' ? 'EW'.includes(s) : 'NS'.includes(s); at(x, 0, z, a, () => {
      const n = o.n?.[s] || Math.max(1, Math.round(w / (lod ? 5 : 3.7))); elevation(w, E, n, lod, { ...o, top: end ? false : undefined });
      if (end) { const H = R - E + .8, hs = lod < 2 && !far ? [-1, 0, 1].map(j => shift(archPts(w * .085, H * (j ? .3 : .4), 'pointed', 2), j * w * .125, .9)).concat([foil(w * .055, 0, .9 + H * .52, 3, 3, PI / 2)]) : []; string(w, E, .3, .3); gable(w, E, H, lod, o.hex || ST, o.slot || 'stone', hs); }
      else if (!o.nodorm && !far) { const m = Math.max(1, Math.round(w / (lod ? 9 : 6))), run = (axis === 'x' ? z1 - z0 : x1 - x0) / 2 / (R - E); for (let i = 0; i < m; i++) if (lod < 2) dormer((i - (m - 1) / 2) * w / m, E + .5, -.75, lod ? 1.7 : 2.1, lod ? 1.7 : 2.2, run, lod); }
    }); }
    pitched(x0 + .25, x1 - .25, z0 + .25, z1 - .25, E + .25, R - E - .2, axis);
  };
  /** Eight-sided turret. stages: [[y0, y1, window|null]...]; faces: which of the eight are detailed */
  const turret = (x, z, r, stages, tip, o = {}) => at(x, 0, z, 0, () => {
    const ap = r * Math.cos(PI / 8), fw = 2 * r * Math.sin(PI / 8), hide = o.hide || [];
    for (const [y0, y1, win] of stages) { for (let i = 0; i < 8; i++) if (!hide.includes(i)) { const a = i * PI / 4; at(Math.sin(a) * ap, y0, Math.cos(a) * ap, a, () => { if (win && !far) storey(fw + .01, y1 - y0, 1, win, o.lod ?? 0, i % 2 ? ST : ST2); else { emit('stone', face(rect(fw + .01, y1 - y0), 0, ST)); if (win) emit('window', face(shift(archPts(fw * .4, win.h, 'pointed', 1), 0, win.y), .03, GL)); } }); } emit('plain', k.spire(r + .16, y1 - .14, y1 + .14, ST2, 8, r + .2)); }
    const top = stages.at(-1)[1], bot = stages[0][0]; if (!far) for (let i = 0; i < 8; i++) { if (hide.includes(i) && hide.includes((i + 1) % 8)) continue; const a = (i + .5) * PI / 4; emit('plain', shaft(o.s || .13, top - bot, ST2, Math.sin(a) * r, bot, Math.cos(a) * r, 4)); if (o.pins) pinnacle(Math.sin(a) * (r + .02), top, Math.cos(a) * (r + .02), o.pins * .22, o.pins); }
    emit(o.slate ? 'roof' : 'stone', k.spire(r + (o.eave ?? .12), top, tip, o.slate ? SLATE : ST, 8)); if (o.slate) for (let i = 0; i < 8 && !far; i++) { const a = (i + .5) * PI / 4, R = r + .12; emit('roof', k.rod([Math.sin(a) * R, top, Math.cos(a) * R], [0, tip, 0], .09, LEAD, .05, 3)); }
    if (!far && o.gab) for (let i = 0; i < 8; i++) at(Math.sin(i * PI / 4) * (ap + .1), top, Math.cos(i * PI / 4) * (ap + .1), i * PI / 4, () => { emit('stone', face([[-fw * .42, 0], [fw * .42, 0], [0, o.gab]], .05, ST), tris([fw * .42, 0, .05, 0, o.gab * .8, -o.gab * .55, 0, o.gab, .05, -fw * .42, 0, .05, 0, o.gab, .05, 0, o.gab * .8, -o.gab * .55], ST2)); emit('window', face(foil(fw * .13, 0, o.gab * .36, 3, 2, PI / 2), .08, DEEP)); });
    emit('gold', cone(.13, 1.5, AU, 0, tip - .3, 0, 5), far ? null : k.paint(new THREE.IcosahedronGeometry(.2, 0), AU, 0, tip + .2, 0));
  });
  /** Corbelled corner turret on the pavilions, 13 m to 29 m. */
  const bartizan = (x, z, tip = 29, lod = 0) => { at(x, 0, z, 0, () => { emit('stone', k.spire(.3, 10.3, 12, SOOT, 8, .95), k.spire(1, 12, 13, ST2, 8, 1.4)); if (!far) emit('plain', k.spire(1.1, 11.9, 12.15, ST2, 8, 1.1), k.spire(1.5, 12.9, 13.2, ST2, 8, 1.5)); }); turret(x, z, 1.32, [[13, 17.4, null], [17.4, 21.9, { kind: 'two', w: .5, h: 3.2, y: .6 }]], tip, { lod: 2, s: .09, gab: 1.1 }); };

  // ---------- the Great Hall: 72 m long under one steep roof
  const hz = [-26, -33.9, -41.7, -49.5, -57.3, -65.1, -73, -80.8, -89];
  for (const s of [-1, 1]) at(CX + s * 9.3, 0, -53.8, s * PI / 2, () => { emit('stone', face(rect(72.5, 14), 0, ST2)); at(0, 14, 0, 0, () => storey(72.5, 13, 9, { kind: 'three', w: 3.6, h: 9.4, y: 1.6 }, 2)); parapet(72.5, 27, 2); });
  for (const z of hz) for (const s of [-1, 1]) { emit('stone', box(1.8, 24, 1.5, ST2, CX + s * 10.2, 12, z)); pinnacle(CX + s * 10.2, 24, z, 1.2, 6.5); }
  pitched(CX - 9.3, CX + 9.3, -90, -17, 27.2, 12.8, 'z'); at(CX, 0, -90.1, PI, () => { emit('stone', face(rect(18.8, 27), 0, ST2)); gable(18.8, 27, 13.6, 1, ST); });
  for (const s of [-1, 1]) turret(CX + s * 8.2, -89.6, 1.5, [[7, 28, null]], 34, { lod: 2, gab: 1.1 });
  // its south gable: arcade, a rose over five lancets, a niche above
  at(CX, 0, -15.75, 0, () => {
    const W = 18.4, big = shift(archPts(10.4, 15.2, 'pointed', far ? 3 : 9), 0, 17), sp = 15.2 - 10.4 * .866;
    emit('stone', wall([[-W / 2, 12], [W / 2, 12], [W / 2, 27.5], [0, 41], [-W / 2, 27.5]], [big], 1.1, ST), tris([W / 2, 27.5, -1, -W / 2, 27.5, -1, 0, 41, -1], ST2));
    emit('window', face(rect(10.6, 15.4, 17), far ? -.1 : -1.15, GL));
    if (!far) {
      at(0, 17, 0, 0, () => { for (const [i, w] of [[0, 10.4], [1, 9.5]]) at(0, 0, -i * .45, 0, () => emit('plain', hood(w, 15.2 - i * .75, .42, .24, i ? ST : ST2, 9, 0))); for (const s of [-1, 1]) emit('plain', shaft(.2, sp, ST, s * 5.45, 0, .22, 6), box(.65, .35, .6, ST2, s * 5.45, sp, .2)); });
      // tracery: wheel of twelve petals above five lights
      const ry = 7.9, R = 3.45, H = [circ(.62, 0, ry, 12)]; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, c = Math.cos(a), s = Math.sin(a), q = []; for (const [u, v] of [[1.0, -.1], [1.0, .1], [1.9, .33], [2.5, .43], [2.95, .3], [3.12, 0], [2.95, -.3], [2.5, -.43], [1.9, -.33]].reverse()) q.push([c * u - s * v, ry + s * u + c * v]); H.push(q.reverse()); }
      for (let i = -2; i <= 2; i++) H.push(shift(archPts(1.5, 4 - (Math.abs(i) === 2 ? -.9 : Math.abs(i) * .1), 'pointed', 4), i * 1.86, .3)); H.push(foil(.42, 0, 12.7, 3, 3, PI / 2)); for (const s of [-1, 1]) H.push(foil(.3, s * 3.75, 5.85, 3, 2, PI / 2));
      at(0, 17, -.55, 0, () => { emit('plain', wall(archPts(10.3, 15.1, 'pointed', 9), H, .35, ST)); emit('plain', ring(R, .17, ST2, 0, ry, .02), ring(.8, .11, ST2, 0, ry, .02)); for (let i = -2; i <= 2; i++) at(i * 1.86, .3, 0, 0, () => emit('plain', hood(1.5, 4 - (Math.abs(i) === 2 ? -.9 : Math.abs(i) * .1), .12, .1, ST2, 4, 0))); });
      // blind arcade below, stepped niches in the gable
      at(0, 13.4, .25, 0, () => { storey(W - 3.6, 3.1, 7, { kind: 'lancets', w: .5, h: 2.3, y: .4, m: 3 }, 0, ST); }); emit('plain', box(W - 3.2, .3, .9, ST2, 0, 16.6, .2));
      for (const [x, h] of [[-1.3, 2.4], [0, 3.6], [1.3, 2.4]]) at(x, 33.4, 0, 0, () => { emit('matte', face(archPts(.9, h, 'pointed', 3), .03, DEEP)); emit('plain', hood(.9, h, .16, .2, ST2, 3, 0)); });
    }
    if (far) at(0, 17, .15, 0, () => emit('plain', wall(archPts(10.4, 15.2, 'pointed', 4), [circ(3, 0, 7.9, 10), ...[-2, -1, 0, 1, 2].map(i => rect(1.35, 3.7, .4, i * 1.9))], .2, ST), ...[0, 1, 2, 3].map(i => box(.4, 6.2, .1, ST, 0, 0, 0).applyMatrix4(new THREE.Matrix4().makeRotationZ(i * PI / 4).setPosition(0, 7.9, -.05)))));
    const L = Math.hypot(W / 2, 13.5), a = Math.atan2(13.5, W / 2); for (const s of [-1, 1]) { emit('plain', box(L + .4, .5, 1.5, ST2, s * W / 4, 34.35, -.35, 0, 0, -s * a)); if (!far) for (let i = 1; i < 11; i++) emit('plain', cone(.26, .75, ST, s * W / 2 * (1 - i / 11) + s * .3, 27.5 + 13.5 * i / 11 + .3, -.3)); }
    // the figure on the apex
    emit('plain', box(1, 1, 1, ST2, 0, 41.2, -.35), k.lathe([[.42, 0], [.36, .6], [.3, 1.3], [.34, 1.75], [.12, 2.02], [.17, 2.2], [.13, 2.42], [0, 2.5]], ST, far ? 4 : 8, 0, 41.7, -.35)); if (!far) for (const s of [-1, 1]) emit('plain', k.rod([s * .28, 43.4, -.35], [s * .72, 43.0, .02], .1, ST, .07, 5));
  });
  for (const s of [-1, 1]) turret(CX + s * 9.15, -16.3, 2.15, [[12, 18, { kind: 'two', w: .7, h: 4, y: 1 }], [18, 25, { kind: 'two', w: .7, h: 5, y: 1 }], [25, 31.5, { kind: 'two', w: .95, h: 5, y: .8 }]], 41.5, { gab: 2, pins: 3.4, s: .16, hide: [] , lod: 1 });
  // the fleche: lead and oak, 65 m
  at(CX, 0, -26.05, 0, () => {
    const O = (r, y0, y1, r2 = r, hex = LEAD) => emit('roof', k.spire(r, y0, y1, hex, 8, r2)); O(3.1, 35.4, 38.3, 2.7); O(2.95, 38.3, 38.7, 2.95); O(1.75, 38.7, 43.4, 1.75, 0x3c4348); O(2.6, 43.2, 43.7, 2.6); O(2.45, 43.7, 45, 1.7); O(1.15, 45, 48.4, 1.15, 0x3c4348); O(1.75, 48.2, 48.6, 1.75); O(1.5, 48.6, 64.4, .05);
    for (let i = 0; i < 8; i++) { const a = (i + .5) * PI / 4, b = i * PI / 4, c = Math.cos(a), s = Math.sin(a); emit('roof', shaft(.2, 4.7, LEAD, s * 2.42, 38.7, c * 2.42, 4), shaft(.14, 3.3, LEAD, s * 1.55, 45, c * 1.55, 4)); if (far) continue; emit('roof', cone(.3, 2.9, LEAD, s * 2.55, 43.7, c * 2.55), cone(.2, 2, LEAD, s * 1.68, 48.6, c * 1.68)); at(Math.sin(b) * 2.3, 0, Math.cos(b) * 2.3, b, () => { const w = 1.62; at(0, 38.7, 0, 0, () => { emit('roof', wall(rect(w, 4.6), [shift(archPts(1.15, 3.9, 'pointed', 3), 0, .3)], .2, LEAD, 0x596166)); emit('roof', hood(1.15, 4.2, .12, .12, 0x9aa1a4, 3, .3)); }); emit('roof', face([[-.85, 43.6], [.85, 43.6], [0, 45.6]], .22, 0x9aa1a4)); }); for (let j = 0; j < 5; j++) emit('gold', cone(.13, .4, AU, s * (1.42 - j * .27), 50 + j * 2.7, c * (1.42 - j * .27), 3)); }
    emit('gold', cone(.16, 2.4, AU, 0, 63.6, 0, 6)); if (!far) emit('gold', box(.95, .12, .12, AU, 0, 65.1, 0), k.paint(new THREE.IcosahedronGeometry(.28, 0), AU, 0, 64.2, 0));
  });

  // ---------- the great entrance on the Strand
  at(CX, 0, -.8, 0, () => {
    const W = 14.8, N = far ? 1 : 6, order = i => [8.6 - i * .78, 11.3 - i * .58];
    emit('stone', wall([[-W / 2, 0], [W / 2, 0], [W / 2, 13.6], [-W / 2, 13.6]], [archPts(...order(0), 'pointed', far ? 3 : 9)], .5, ST));
    for (let i = 0; i < N; i++) { const [w, h] = order(i), [w2, h2] = order(i + 1), z = -.5 - i * .52, s = h - w * .866; at(0, 0, z, 0, () => { emit('stone', wall(archPts(w, h, 'pointed', 9), [archPts(w2, h2, 'pointed', 9).map(([x, y], j) => [x, Math.max(y, .001)])], .52, i % 2 ? ST2 : ST, i % 2 ? SOOT : DEEP)); if (!far) { emit('plain', hood(w2, h2, .16, .14, i % 2 ? ST : ST2, 9, s)); for (const e of [-1, 1]) emit('plain', shaft(.13, s - .9, i % 2 ? 0x8d8478 : ST, e * (w2 / 2 + .2), .7, .12, 6), box(.36, .7, .34, ST2, e * (w2 / 2 + .2), .35, .1), cyl(.24, .14, .4, ST2, 6, e * (w2 / 2 + .2), s, .12)); } }); }
    const [dw, dh] = order(N), dz = -.5 - N * .52; // inner doorway: a pair of doors under a carved tympanum
    at(0, 0, dz, 0, () => {
      const ds = 4.5, H = [-1, 1].map(s => shift(archPts(dw * .42, ds + .1, 'pointed', 4), s * dw * .245, .001)); H.push(foil(.62, 0, ds + 1, 4, 4, PI / 4)); for (const s of [-1, 1]) H.push(foil(.28, s * 1.05, ds + .55, 3, 3, PI / 2));
      emit('plain', wall(archPts(dw, dh, 'pointed', far ? 3 : 9), far ? [] : H, .4, ST)); emit('glow', face(rect(1.9, 1.6, ds + .2), -.38, 0xffcf8a)); if (far) { emit('matte', face(rect(dw * .8, ds), .05, OAK)); return; }
      for (const s of [-1, 1]) at(s * dw * .245, 0, 0, 0, () => { emit('plain', hood(dw * .42, ds + .1, .12, .12, ST2, 4, 0)); emit('window', face(rect(dw * .44, ds, .1), -.4, 0x2a2017)); for (const e of [-1, 1]) emit('matte', box(dw * .2, 2.6, .1, OAK, e * dw * .103, 1.3, -.32), box(.05, 2.6, .16, 0x35261a, e * dw * .103, 1.3, -.32), box(dw * .19, .06, .15, IRON, e * dw * .103, .7, -.31), box(dw * .19, .06, .15, IRON, e * dw * .103, 1.9, -.31)); emit('matte', box(dw * .42, .16, .2, OAK, 0, 2.68, -.3)); });
      for (let i = 0; i < 11; i++) { const a = (i + .5) / 11 * PI; emit('plain', k.paint(new THREE.IcosahedronGeometry(.1, 0), ST2, Math.cos(a) * 1, ds + 1 + Math.sin(a) * 1, .02)); }
      emit('plain', shaft(.16, 3, ST, 0, .2, .1, 8), box(.45, .3, .4, ST2, 0, 3.2, .1));
    });
    // crocketed gable over the arch, roundel, pinnacles, then the gallery
    at(0, 0, .02, 0, () => {
      emit('plain', hood(8.6, 11.3, .4, .34, ST2, far ? 3 : 9, 0)); const sp = 11.3 - 8.6 * .866;
      const gw = 10.4, y = 8.6, H = 11; at(0, 0, .72, 0, () => {
        const L = Math.hypot(gw / 2, H), a = Math.atan2(H, gw / 2); for (const s of [-1, 1]) { emit('plain', box(L, .42, .7, ST2, s * gw / 4, y + H / 2, -.1, 0, 0, -s * a)); if (!far) for (let i = 1; i < 10; i++) emit('plain', cone(.24, .66, ST, s * gw / 2 * (1 - i / 10) + s * .3, y + H * i / 10, .1)); }
        emit('stone', face([[-2.75, 13.6], [2.75, 13.6], [0, y + H]], -.15, ST2), tris([2.75, 13.6, -.3, -2.75, 13.6, -.3, 0, y + H, -.3], ST2)); if (!far) { emit('matte', face(foil(.95, 0, 14.75, 3, 5, PI / 2), -.1, DEEP)); at(0, 14.75, -.12, 0, () => emit('plain', ring(1.12, .13, ST))); } finial(0, y + H, -.1, 2.2);
        if (!far) for (const s of [-1, 1]) emit('plain', face(foil(.45, s * 3.7, 10.3, 4, 3), -.68, SOOT));
      });
    });
    for (const s of [-1, 1]) { emit('stone', box(1.05, 9, 1.2, ST, s * 5.75, 4.5, .3)); emit('plain', box(1.35, .25, 1.5, ST2, s * 5.75, 1.1, .3), box(1.35, .25, 1.5, ST2, s * 5.75, 9, .3), box(1.3, .25, 1.4, ST2, s * 5.75, 5.2, .3)); pinnacle(s * 5.75, 9.1, .3, .95, 7.6); if (!far) at(s * 5.75, 5.7, .92, 0, () => { emit('matte', face(archPts(.6, 2.6, 'pointed', 3), .01, DEEP)); emit('plain', hood(.6, 2.6, .12, .14, ST2, 3, 0), k.lathe([[.22, 0], [.17, .45], [.16, .95], [.21, 1.3], [.19, 1.42], [.06, 1.48], [.07, 1.53], [.12, 1.64], [.1, 1.76], [0, 1.82]], SOOT, 7, 0, .1, .12), k.rod([-.2, 1.42, .14], [.06, 1.05, .32], .05, SOOT, .04, 4), k.rod([.2, 1.42, .14], [.1, 1.12, .32], .05, SOOT, .04, 4), box(.6, .14, .4, ST2, 0, .05, .1)); }); }
    parapet(W, 13.6, 0, 1.3); emit('stone', box(W, .3, 15, ST2, 0, 13.4, -7.7));
    emit('plain', box(8.6, .3, 4.4, ST2, 0, .15, -2)); // porch floor and steps
    for (let i = 0; i < 3; i++) emit('plain', box(10.6 - i * .4, .15, 2.6 - i * .42, i % 2 ? ST2 : SOOT, 0, .075 + i * .15 - .15, .9 - i * .2));
    // lanterns on iron standards
    for (const s of [-1, 1]) at(s * 6.7, 0, 1.7, 0, () => { emit('paint', cyl(.16, .24, .8, IRON, 8, 0, .4), cyl(.055, .08, 2.9, IRON, 6, 0, 2.2), cyl(.2, .12, .12, IRON, 6, 0, 3.7), cyl(.05, .33, .3, IRON, 6, 0, 4.52), cone(.06, .35, IRON, 0, 4.65, 0)); emit('glow', cyl(.27, .17, .62, 0xffe2ae, 6, 0, 4.06)); });
  });
  // blocks either side of the porch, with stair turrets, then the two big round-roofed towers
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -16.1 : 9.7, x1 = s < 0 ? -5.1 : 20.2; wing(x0, x1, -14.5, 2, 18.4, 24.5, 'z', { S: 0, [s < 0 ? 'E' : 'W']: 1, [s < 0 ? 'W' : 'E']: 2 }, { n: { S: 4 }, nodorm: 1, flat: 1 });
    turret(CX + s * 12.85, 2.75, 2.1, [[1, 6.3, { kind: 'two', w: .75, h: 3.4, y: .9 }], [6.3, 12.4, { kind: 'two', w: .75, h: 4, y: 1 }], [12.4, 17, { kind: 'two', w: .8, h: 3.2, y: .7 }]], 23.5, { gab: 1.6, s: .14, hide: [3, 4, 5] }); at(CX + s * 12.85, 0, 2.75, 0, () => emit('stone', k.spire(2.35, 0, 1, SOOT, 8, 2.25)));
    turret(CX + s * 17.55, 5, 4.15, [[1.2, 6.6, { kind: 'two', w: 1.6, h: 3.9, y: .8 }], [6.6, 13, { kind: 'two', w: 1.6, h: 4.7, y: .9 }], [13, 17.4, { kind: 'lancets', w: .5, h: 2.7, y: .9, m: 3 }], [17.4, 21.6, { kind: 'lancets', w: .5, h: 2.6, y: .7, m: 3 }]], 32.5, { slate: 1, eave: .45, s: .2, hide: [4] }); at(CX + s * 17.55, 0, 5, 0, () => emit('stone', k.spire(4.5, 0, 1.2, SOOT, 8, 4.35)));
    if (!far) for (let i = 0; i < 8; i += 2) { const a = i * PI / 4; at(CX + s * 17.55, 0, 5, a, () => dormer(0, 22, 3.7, 1.5, 1.5, .34, 0)); }
  }

  // ---------- the Strand front, west to east
  wing(-32.5, -15, -3.8, 5.9, 17, 25, 'x', { S: 0, N: 2 }, { n: { S: 4 } });
  wing(20.5, 37, -3.8, 5.7, 17, 25, 'x', { S: 0, N: 2 }, { n: { S: 4 } });
  const pav = (x0, x1, z0, z1, sides, zb = z1) => { wing(x0, x1, z0, z1, 19, 28, 'z', sides, { n: { S: 3 }, ground: 'three', nodorm: 1 }); };
  pav(-41.5, -31.3, -3.8, 6.1, { S: 0, W: 1, E: 2 }); pav(36.4, 46.7, -3.8, 5.8, { S: 0, E: 1, W: 2 }); pav(59.8, 68.5, -14.1, 5.6, { S: 0, W: 1, E: 2, N: 2 });
  for (const [x, z] of [[-41.4, 5.6], [-31.5, 5.6], [36.6, 5.3], [46.8, 5.3], [59.8, 5.3], [68.6, 5.3], [106, 5.3], [106.1, -5.1]]) bartizan(x, z);
  // carriage arch into the quadrangle: the real road runs through it
  const gate = (w, h, n = 5) => { const r = w / 2, s = h - 2.3, p = [[-r, .001], [r, .001], [r, s]]; for (let i = 1; i <= n; i++) { const a = i / n; p.push([r * (1 - a) + .0 + Math.sin(a * PI) * r * .13, s + 2.3 * (a * .45 + Math.sin(a * PI / 2) * .55) ** .85]); } for (let i = n - 1; i >= 1; i--) { const a = i / n; p.push([-(r * (1 - a) + Math.sin(a * PI) * r * .13), s + 2.3 * (a * .45 + Math.sin(a * PI / 2) * .55) ** .85]); } p.push([-r, s]); return p; };
  const gateband = (w, h, t, z, hex) => { const o = gate(w + t * 2, h + t), i = gate(w, h); o[0][1] = o[1][1] = 0; return [paint(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(o.map(V2)); s.holes.push(new THREE.Path(i.map(V2))); return s; })()), hex, 0, 0, z)]; };
  const tunnel = (w, h, d) => wall(gate(w, h).map(([x, y]) => [x * 1.0001, y]).slice(0, 3), [gate(w, h)], d, ST2, SOOT).slice(1);
  at(53.2, 0, 3.5, 0, () => {
    for (const f of [0, 1]) at(0, 0, f ? -15.3 : 0, f * PI, () => { emit('stone', wall(rect(13.2, 7.2), [gate(5.7, 6)], .5, ST)); if (!far) { emit('plain', gateband(5.7, 6, .32, .1, ST2)); if (!f) emit('plain', gateband(6.5, 6.45, .2, .2, ST)); } string(13.2, 7.2); at(0, 7.2, 0, 0, () => storey(13.2, 4.6, far ? 3 : 5, { kind: 'two', w: 1.3, h: 3.2, y: .7 }, f ? 2 : 0, ST)); parapet(13.2, 11.8, f ? 2 : 0); });
    emit('stone', tunnel(5.7, 6, 15.3)); for (const s of [-1, 1]) at(s * 6.6, 0, -7.65, s * PI / 2, () => emit('stone', face(rect(15.3, 11.8), 0, ST2)));
    at(-53.2, 0, -3.5, 0, () => pitched(46.7, 59.7, -11.6, 3.3, 12, 4.4, 'x'));
    at(0, 11.8, .15, 0, () => { storey(6.4, 5.6, 1, { kind: 'three', w: 3, h: 4.6, y: .6 }, 0, ST); gable(6.4, 5.6, 5.2, 0, ST); for (const s of [-1, 1]) emit('stone', box(.05, 5.6, 7, ST2, s * 3.2, 2.8, -3.5)); }); at(-53.2, 0, -3.5, 0, () => pitched(50.1, 56.3, -4, 3.4, 17.3, 5, 'z')); for (const s of [-1, 1]) pinnacle(s * 3.5, 10, .3, .9, 9.5);
  });
  // long east range, with the clock tower standing across Bell Yard's arch
  wing(68.4, 89.6, -5, 5.4, 19, 28, 'x', { S: 0, N: 2 }, { n: { S: 6 } });
  wing(99.4, 106.2, -5, 5.4, 19, 28, 'x', { S: 0, E: 1, N: 2 }, { n: { S: 2, E: 3 }, nodorm: 1 });
  at(94.5, 0, 0, 0, () => {
    const R = 5, zf = 8.1, zc = 2.6, zb = -7.6;
    for (const f of [0, 1]) at(0, 0, f ? zb : zf, f * PI, () => { emit('stone', wall(rect(10, 7.4), [gate(5.7, 6)], .5, ST)); if (!far) { emit('plain', gateband(5.7, 6, .35, .1, ST2)); if (!f) emit('plain', gateband(6.6, 6.5, .2, .22, ST)); } }); at(0, 0, zf, 0, () => emit('stone', tunnel(5.7, 6, zf - zb)));
    emit('stone', box(10, 11.6, 5, ST2, 0, 13.2, -5)); for (const s of [-1, 1]) emit('stone', box(.1, 7.4, 15.6, ST2, s * 4.95, 3.7, .25)); hip(-5, 5, -7.6, -2, 19, 5);
    const st = [[7.4, 13.4, { kind: 'two', w: 2, h: 4.4, y: .8 }, 2], [13.4, 20.4, { kind: 'two', w: 2, h: 5, y: 1 }, 2], [20.4, 26.6, { kind: 'lancets', w: .75, h: 4, y: 1, m: 3 }, 2], [26.6, 36, { kind: 'two', w: 2.5, h: 7.4, y: 1 }, 2]];
    for (let i = 0; i < 4; i++) at(0, 0, zc, i * PI / 2, () => at(0, 0, i === 0 ? zf - zc : i === 2 ? 5.5 : 5, 0, () => { for (const [a, b, w, n] of st) { if (i && b < 20) { emit('stone', face(rect(10, b - a, a), 0, ST2)); continue; } at(0, a, 0, 0, () => storey(i % 2 ? 11 : 10, b - a, n, w, i === 2 ? 2 : i ? 1 : 0, ST)); string(i % 2 ? 11 : 10, b, .3, .3); } parapet(i % 2 ? 11.2 : 10.2, 36, i === 2 ? 1 : 0, 1.5); gable(4, 38, 4.4, 1, ST); }));
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = a * 5, z = zc + b * 5.5; emit('stone', box(1.5, 36.5, 1.5, ST2, x, 18.25 + (a > -9 ? 0 : 0), z)); for (const y of [7.4, 13.4, 20.4, 26.6, 36.4]) emit('plain', box(1.8, .3, 1.8, ST, x, y, z)); pinnacle(x, 36.5, z, 1.45, 8.2); }
    at(0, 37.4, zc, 0, () => { emit('roof', k.spire(4.75, 0, 11, SLATE, 4, .55)); if (!far) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) emit('roof', k.rod([a * 4.75, 0, b * 4.75], [a * .55, 11, b * .55], .13, LEAD, .1, 4)); emit('roof', box(1.5, .4, 1.5, LEAD, 0, 11.1, 0)); emit('gold', cone(.2, 3, AU, 0, 11.2, 0, 6), k.paint(new THREE.IcosahedronGeometry(.3, 0), AU, 0, 12.1, 0)); if (!far) for (const i of [-1, 1]) for (const j of [-1, 1]) emit('gold', cone(.07, .7, AU, i * .66, 11.3, j * .66, 4)); });
    // the famous clock, hung out over the pavement on a bracket
    at(0, 15.6, zf, 0, () => {
      const cz = 2.35; emit('paint', box(.7, .4, 2.6, 0x23282b, 0, -1.95, 1.2), box(.3, .3, 2.4, 0x23282b, 0, 2.05, 1.1), k.rod([0, -4, .1], [0, -2, 2.2], .16, 0x23282b, .12, 6));
      emit('plain', box(1, 3.5, 3.1, 0xb9b09c, 0, 0, cz), box(1.3, .3, 3.5, ST2, 0, 1.85, cz), box(1.3, .3, 3.5, ST2, 0, -1.8, cz)); emit('roof', k.put(k.spire(1.5, 0, 2.6, SLATE2, 4, .12), { at: [0, 2, cz], scale: [.42, 1, 1.05] }), k.put(k.spire(1.1, 0, 1.5, SLATE2, 4, .1), { at: [0, -1.9, cz], scale: [.4, -1, 1.1] }));
      emit('gold', cone(.13, 1.3, AU, 0, 4.4, cz, 5), k.paint(new THREE.IcosahedronGeometry(.2, 0), AU, 0, -3.5, cz)); for (const s of [-1, 1]) for (const e of [-1, 1]) emit('gold', cone(.13, 1, AU, s * .5, 2, cz + e * 1.55, 4));
      for (const s of [-1, 1]) { if (!far) emit('gold', k.put(ring(1.33, .1, AU), { at: [s * .53, 0, cz], rot: [0, PI / 2, 0] })); const g = k.card(2.66, 2.66); g.applyMatrix4(new THREE.Matrix4().makeRotationY(s * PI / 2).setPosition(s * .52, 0, cz)); g.applyMatrix4(T);
        extra.push(k.decal(g, 256, 256, (c, w) => { const r = w / 2; c.fillStyle = '#b9b09c'; c.fillRect(0, 0, w, w); c.translate(r, r); c.fillStyle = '#f3ead2'; c.beginPath(); c.arc(0, 0, r * .97, 0, 7); c.fill(); c.strokeStyle = '#1c2a4a'; c.lineWidth = 3; for (const q of [.94, .66]) { c.beginPath(); c.arc(0, 0, r * q, 0, 7); c.stroke(); } c.fillStyle = '#1c2a4a'; c.font = `bold ${w * .1}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { c.save(); c.rotate(i * PI / 6); c.translate(0, -r * .8); c.fillText(t, 0, 0); c.restore(); }); c.strokeStyle = '#111'; c.lineCap = 'round'; for (const [a, l, q] of [[10.15 / 12 * 2 * PI, .48, 9], [.15 * 2 * PI, .74, 6]]) { c.lineWidth = q; c.beginPath(); c.moveTo(-Math.sin(a) * r * .12, Math.cos(a) * r * .12); c.lineTo(Math.sin(a) * r * l, -Math.cos(a) * r * l); c.stroke(); } c.fillStyle = '#b58a2a'; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); }, { glow: 1, key: 'rcj-clock' })); }
    });
  });
  turret(100, 4, 2.45, [[1, 7.4, { kind: 'two', w: .8, h: 4, y: 1 }], [7.4, 13.4, { kind: 'two', w: .8, h: 4.2, y: .9 }], [13.4, 20.4, { kind: 'two', w: .8, h: 5, y: 1 }], [20.4, 29, { kind: 'two', w: .9, h: 6.4, y: 1 }]], 39, { gab: 1.7, s: .15, lod: 1, hide: [6, 5] }); at(100, 0, 4, 0, () => emit('stone', k.spire(2.7, 0, 1, SOOT, 8, 2.6)));

  // ---------- behind the front: court ranges, quadrangle, Carey Street
  const L1 = far ? 2 : 1, BR = { slot: 'brick', hex: BRICK };
  const tower = (x0, x1, z0, z1, E, R, out, o = {}) => { const r = { x0, x1, z0, z1 }; for (const s of 'NSEW') { const lod = s === out ? L1 : 2, [x, z, a, w] = SIDE(r, s); at(x, 0, z, a, () => { const h = (E - 8) / 3; for (let i = 0; i < 3; i++) { at(0, 1 + i * h, 0, 0, () => storey(w, h, 2, { kind: 'two', w: Math.min(1.5, w * .17), h: h - 1.9, y: .9 }, lod, o.hex || ST, o.slot || 'stone')); if (lod < 2) string(w, 1 + i * h); }
    emit('stone', bar('f', w + .4, 1, .4, SOOT, 0, .5, .05)); at(0, E - 7, 0, 0, () => storey(w, 7, 2, { kind: 'two', w: Math.min(2, w * .22), h: 4.8, y: 1 }, lod, o.hex || ST, o.slot || 'stone')); string(w, E - 7, .3, .3); parapet(w, E, 2); }); } hip(x0 + .3, x1 - .3, z0 + .3, z1 - .3, E + .3, R - E, SLATE2); for (const a of [x0, x1]) for (const b of [z0, z1]) pinnacle(a, E, b, .8, 4); };
  wing(-41.6, -31.1, -52.5, -3.8, 19, 28, 'z', { W: L1, E: 2 }); wing(-43.3, -31, -85.1, -52.5, 19, 28, 'z', { W: L1, E: 2, N: 2, S: 2 }); wing(-41.7, -31, -123.3, -85.1, 19, 28, 'z', { W: L1, E: 2 });
  tower(-42.6, -34, -36.8, -26, 26, 35, 'W'); tower(-45, -36.5, -75.3, -62.4, 27, 36, 'W'); tower(-43.5, -34, -108.6, -101.2, 26, 35, 'W');
  wing(36.2, 46.7, -53, -3.8, 19, 28, 'z', { E: 2, W: 2 }); wing(36.2, 47.8, -85.1, -53, 19, 29, 'z', { E: 2, W: 2, N: 2, S: 2 }); wing(36.3, 46.7, -123.3, -85.1, 19, 28, 'z', { E: 2, W: 2 }); tower(39.1, 50.1, -75.4, -62.6, 24, 31, '');
  wing(-41.8, 46.7, -134.7, -123.3, 19, 28, 'x', { N: L1, S: 2, E: 2, W: L1 }, BR); wing(-2.4, 6.6, -135.6, -129.2, 20, 29, 'z', { N: L1 }, { ...BR, n: { N: 2 } }); for (const [a, b] of [[-41.9, -28.6], [33.7, 46.8]]) wing(a, b, -135.4, -128.5, 20, 28.5, 'z', { N: L1 }, { ...BR, n: { N: 3 }, nodorm: 1 });
  wing(74.9, 83.4, -126, -5, 20, 28, 'z', { W: L1 }, BR); wing(83.4, 93.8, -135.5, -19, 20, 29, 'z', { E: L1, S: 2, N: L1 }, BR); wing(83.4, 85.5, -19, -4.9, 20, 21, 'z', { E: 2 }, BR);
  tower(75.2, 83.9, -135.5, -125.9, 29, 39, 'N', BR); tower(88.8, 98.3, -59.4, -51.3, 26, 34, 'E', BR); for (const [a, b] of [[-72, -58.5], [-124.5, -108.8]]) wing(90, 96.4, a, b, 19, 26, 'z', { E: L1, N: 2, S: 2 }, { ...BR, nodorm: 1 }); wing(74.4, 82, -78, -58.2, 20, 28.5, 'x', { W: L1 }, { ...BR, n: { W: 4 } });
  wing(46.6, 75.8, -120.3, -108.7, 19, 27, 'x', { S: 2, N: 2 }, BR); wing(57.1, 67.5, -124.6, -119, 17, 24, 'z', { N: 2, E: 2, W: 2 }, { ...BR, nodorm: 1 });
  // courtrooms and lobbies packed between the hall and the corridors: only ever seen from above
  for (const [a, b] of [[-31.1, -14.2], [19.3, 36.3]]) for (const [z0, z1] of [[-21.2, -9.3], [-35.1, -23.1], [-52.7, -40.6], [-66.3, -54.3], [-83.9, -71.9], [-102, -85], [-120.3, -108.3]]) { emit('stone', box(b - a, 13, z1 - z0, ST2, (a + b) / 2, 6.5, (z0 + z1) / 2)); hip(a, b, z0, z1, 13, 3.4, SLATE2); }
  for (const s of [-1, 1]) { emit('stone', box(5.2, 12.6, 99, ST2, CX + s * 19, 6.3, -64.6)); at(CX + s * 19, 0, -64.6, 0, () => pitched(-2.6, 2.6, -49.5, 49.5, 12.6, 1.6, 'z')); emit('roof', box(8, 7.4, 70, LEAD, CX + s * 13, 3.7, -54)); }
  emit('stone', box(43, 7.7, 33, ST2, CX - .2, 3.85, -106.6)); for (const x of [-6, 10.2]) { emit('stone', box(11, 14, 12.4, ST2, x, 7, -110.5)); hip(x - 5.5, x + 5.5, -116.7, -104.3, 14, 3.4, SLATE2); }
  // chimney stacks along the ridges
  for (const [x, z, y, h] of [[-26, -.5, 21, 8], [-19.5, 1.2, 22, 7], [26, .9, 22, 7], [32, -.6, 21, 8], [73.5, .2, 23, 9], [84, .2, 23, 9]]) chimney(x, y, z, h);
  for (const [x, z] of [[-36.4, -14], [-36.4, -45], [-37, -58], [-37, -80], [-36.4, -92], [-36.4, -115], [41.4, -14], [41.4, -30], [41.4, -45], [42, -58], [42, -80], [41.4, -100]]) chimney(x, 25, z, 6.5, 1.1, 2);
  for (const [x, z] of [[79, -20], [79, -42], [79, -92], [79, -112], [88.6, -30], [88.6, -46], [88.6, -78], [88.6, -100], [-25, -129], [-12, -129], [17, -129], [28, -129], [60, -114.5], [70, -114.5]]) chimney(x, 24.5, z, 7, 1.1, 2, BRICK, 'brick');
  // railings along the Strand front
  if (!far) for (const [a, b, z] of [[-41, -20.6, 7.9], [24.8, 46.4, 7.7], [60.2, 88.8, 7.6]]) { const n = Math.round((b - a) / .33); emit('paint', box(b - a, .05, .06, IRON, (a + b) / 2, 1.05, z), box(b - a, .05, .06, IRON, (a + b) / 2, .28, z)); emit('plain', box(b - a, .16, .3, SOOT, (a + b) / 2, .08, z)); for (let i = 0; i <= n; i++) emit('paint', cone(.035, 1.3, IRON, a + (b - a) * i / n, .12, z, 3)); for (const x of [a, (a + b) / 2, b]) emit('paint', box(.09, 1.4, .09, IRON, x, .7, z), k.paint(new THREE.IcosahedronGeometry(.1, 0), IRON, x, 1.48, z)); }
  // weather: undersides stay dark, the rain washes the faces
  for (const g of [...P.stone, ...P.plain]) { const n = g.attributes.normal, c = g.attributes.color.array; for (let i = 0; i < n.count; i++) { const f = n.getY(i) < -.4 ? .62 : n.getY(i) > .8 ? .84 : 1; if (f < 1) for (let j = 0; j < 3; j++) c[i * 3 + j] *= f; } }
  return { parts: P, extra };
}
