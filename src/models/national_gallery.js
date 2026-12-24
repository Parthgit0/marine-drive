// The National Gallery, William Wilkins 1838. Built in its own frame (x along the front, +z out towards Trafalgar Square,
// 0,0 on the wall line under the dome), then turned 14.8 degrees onto the map.
const A = Math.atan2(5.3, 20.1), CA = Math.cos(A), SA = Math.sin(A), OX = -1.15, OZ = 25.55;
const toMap = ([x, z]) => [+(x * CA + z * SA + OX).toFixed(2), +(-x * SA + z * CA + OZ).toFixed(2)];
const STAIR = [[10.2, 2.4], [18, 2.4], [18, 10.4], [10.2, 10.4]];

export const meta = {
  id: 'national_gallery', name: 'The National Gallery',
  about: 'Its dome and turrets were mocked as a mustard pot and pepper castors when it opened on Trafalgar Square in 1838.',
  kind: 'landmark',
  at: [51.5089, -0.1283],
  replaces: [32102, 32088, 32089, 32090, 32091, 32092, 32093, 32094, 32095, 32096, 32097, 32098, 32099, 32100],
  solid: [STAIR.map(toMap), STAIR.map(([x, z]) => toMap([-x, z]))],
};

/** A shared material with warm floodlights that come up after dark; glsl sets float f from kP (place) and kN (facing). */
const floodMats = {}; function flood(src, key, glsl) {
  if (floodMats[key]) return floodMats[key]; const m = src.clone(); m.name = key; m.customProgramCacheKey = () => key;
  m.onBeforeCompile = s => { src.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif (uNight > .02) { float f = 0.; ${glsl} totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .58) * f * uNight; }`); };
  return floodMats[key] = m;
}

export function build(k, detail) {
  const { box, cyl, lathe, plate, wallWith, prism, put, copy, mirror, merge, shade, skin, hash, card, around, ball, archPts } = k;
  const far = detail > 0, PI = Math.PI;
  const P = { stone: [], plain: [], roof: [], window: [], paint: [], glow: [], cloth: [], metal: [], glass: [] };
  const M = { stone: [], plain: [], roof: [], window: [], paint: [], glow: [], cloth: [], metal: [], glass: [] };     // mirrored about the centre line
  const S0 = 0xcdc7b8, S1 = 0xd6d1c4, S2 = 0xc2bcad, S3 = 0xada797, DARK = 0x5b5850, PAVE = 0xb5b0a4;
  const tone = i => [S0, 0xd0cabc, 0xc8c2b3, 0xd3cdbf][Math.floor(hash(i, 7) * 4)];
  // heights: basement, gallery floor, order, entablature, parapet
  const Y1 = 3, YC = 12.9, YE = 15, YP = 16.35;

  /** Drop triangles nobody can see: ax 2 = backs (facing -z), 1 = tops. */
  const strip = (g, ax = 2) => { if (g.index) g = g.toNonIndexed(); const N = g.attributes.normal.array, keep = []; for (let i = 0; i < N.length / 9; i++) { const a = i * 9, v = N[a + ax] + N[a + 3 + ax] + N[a + 6 + ax]; if (ax === 1 ? v < 2.9 : v > -2.9) keep.push(i); } if (keep.length === N.length / 9) return g; for (const n of Object.keys(g.attributes)) { const at = g.attributes[n], s = at.itemSize * 3, o = new Float32Array(keep.length * s); keep.forEach((i, j) => { for (let q = 0; q < s; q++) o[j * s + q] = at.array[i * s + q]; }); g.setAttribute(n, new k.THREE.BufferAttribute(o, at.itemSize)); } return g; };
  // ---------- the order
  const leaf = (w, h, r, out) => skin([[-1, 0, 1].map(s => [s * w * .8, 0, r - Math.abs(s) * .03]), [-1, 0, 1].map(s => [s * w, h * .62, r + .03 - Math.abs(s) * .05]), [-1, 0, 1].map(s => [s * w * .75, h, r + out * .7 - Math.abs(s) * .04]), [-1, 0, 1].map(s => [s * w * .35, h * .86, r + out])], S1, { smooth: false });
  const capital = (r, h) => {                                                     // round Corinthian capital, base at y=0
    if (far) return [lathe([[r * .86, 0], [r * .95, h * .4], [r * 1.3, h * .88]], S2, 8), box(r * 2.9, h * .13, r * 2.9, S1, 0, h * .935)];
    const g = [lathe([[r * .96, 0], [r * .96, .07], [r * .84, .09], [r * .84, h * .5], [r * .98, h * .72], [r * 1.22, h * .87]], 0x8f897c, 12)];
    g.push(...around(8, 0, () => leaf(r * .31, h * .4, r * .88, r * .34)), ...around(8, 0, () => leaf(r * .3, h * .68, r * .87, r * .42), PI / 8));
    g.push(...around(4, 0, () => [cyl(r * .23, r * .23, r * .2, S1, 9, 0, h * .76, r * 1.42, 0, 0, PI / 2), box(r * .16, h * .24, r * .3, S2, 0, h * .66, r * 1.2, .5)], PI / 4));
    const q = [], R = r * 1.46, n = 4; for (let s = 0; s < 4; s++) for (let i = 0; i < n; i++) { const t = i / n * 2 - 1, d = R * (.84 + .16 * t * t), a = s * PI / 2, x = t * R, c = Math.cos(a), e = Math.sin(a); q.push([x * c + d * e, -x * e + d * c]); }
    g.push(prism(q, h * .87, h, S1), ...around(4, 0, () => box(r * .3, h * .16, r * .16, S1, 0, h * .93, r * 1.27)));
    return g;
  };
  const shaft = (r, h, flutes) => {                                               // entasis, and flutes cut as real grooves
    if (!flutes || far) return lathe([[r, 0], [r * .985, h * .35], [r * .86, h]], S0, far ? 9 : 16);
    const rows = [], m = flutes * 3; for (const [t, w, f] of [[0, 1.05, 0], [.018, 1, 0], [.03, 1, 1], [.4, .98, 1], [.965, .865, 1], [.98, .86, 0], [1, .86, 0]]) { const o = []; for (let j = 0; j < m; j++) { const a = -j / m * PI * 2, d = r * w * (1 - f * [0, .085, .085][j % 3]); o.push([Math.cos(a) * d, t * h, Math.sin(a) * d]); } rows.push(o); }
    const g = skin(rows, S0, { closeU: true, smooth: false }); return g;
  };
  const base = r => far ? [box(r * 2.7, r * .8, r * 2.7, S2, 0, r * .4)] : [box(r * 2.75, r * .36, r * 2.75, S2, 0, r * .18), lathe([[r * 1.3, r * .36], [r * 1.37, r * .48], [r * 1.28, r * .6], [r * 1.1, r * .66], [r * 1.22, r * .82], [r * 1.02, r]], S1, 16)];
  const columnAt = (r, h, fl) => { const ch = r * 2.35; return merge([...base(r), put(shaft(r, h - r - ch, fl), { at: [0, r, 0] }), ...put(capital(r, ch), { at: [0, h - ch, 0] })]); };
  const pilasterAt = (w, h, d = .2) => {                                          // flat pilaster facing +z, back at z=0
    const ch = w * 1.15, b = w * .42; if (far) return merge([strip(box(w, h - ch, d, tone(3), 0, (h - ch) / 2, d / 2)), strip(box(w * 1.2, ch, d + .1, S2, 0, h - ch / 2, d / 2 + .04))]); const g = [box(w * 1.28, b * .5, d + .14, S2, 0, b * .25, d / 2 + .05), box(w * 1.16, b * .5, d + .07, S1, 0, b * .75, d / 2 + .03), box(w, h - ch - b, d, tone(3), 0, b + (h - ch - b) / 2, d / 2), box(w * .96, ch * .86, d, 0x979183, 0, h - ch * .57, d / 2), box(w * 1.36, ch * .14, d + .2, S1, 0, h - ch * .07, d / 2 + .08)];
    if (!far) { for (const i of [-1, 0, 1]) g.push(put(leaf(w * .16, ch * .4, d, .16), { at: [i * w * .34, h - ch, 0] })); for (const i of [-.5, .5]) g.push(put(leaf(w * .16, ch * .66, d, .2), { at: [i * w * .62, h - ch, -.005] })); for (const i of [-1, 1]) g.push(cyl(w * .12, w * .12, .22, S1, 7, i * w * .53, h - ch * .25, d + .06, PI / 2)); g.push(box(w * .15, ch * .16, .1, S1, 0, h - ch * .07, d + .2)); }
    return merge(g);
  };

  // ---------- windows, all facing +z with the wall face at z=0, base centre at the sill
  const sash = (w, h, cols, rows, z = -.34) => { if (far) return [box(w, .1, .06, 0xd9d6cc, 0, h / 2, z), box(.08, h, .06, 0xd9d6cc, 0, h / 2, z)]; const g = [box(w, .09, .07, 0xd9d6cc, 0, .045, z), box(w, .09, .07, 0xd9d6cc, 0, h - .045, z), box(w, .08, .09, 0xd9d6cc, 0, h / 2, z)]; for (const s of [-1, 1]) g.push(box(.09, h, .07, 0xd9d6cc, s * (w / 2 - .045), h / 2, z)); if (!far) { for (let i = 1; i < cols; i++) g.push(box(.035, h, .05, 0xd9d6cc, (i / cols - .5) * w, h / 2, z)); for (let i = 1; i < rows; i++) if (i !== rows / 2) g.push(box(w, .035, .05, 0xd9d6cc, 0, i / rows * h, z)); } return g; };
  const pane = (w, h, z = -.38) => put(card(w, h, 0, h / 2, z), {});
  const glassHex = g => shade(g, (x, y, z, c) => c.set(0x222a30));
  const surround = (w, h, head) => {
    if (far) return [box(w + .5, .22, .2, S1, 0, h + .11, .08), box(w + .6, .16, .3, S1, 0, -.08, .1), ...(head ? [box(w + .9, .16, .4, S1, 0, h + .55, .16)] : [])]; const f = .2, g = [box(f, h + f, .13, S1, -(w / 2 + f / 2), h / 2 + f / 2, .06), box(f, h + f, .13, S1, w / 2 + f / 2, h / 2 + f / 2, .06), box(w, f, .13, S1, 0, h + f / 2, .06), box(w + .8, .16, .34, S1, 0, -.08, .1)];
    if (head) { g.push(box(w + .5, .26, .1, S0, 0, h + f + .13, .05), box(w + .85, .1, .36, S1, 0, h + f + .31, .16), box(w + 1, .09, .46, S1, 0, h + f + .405, .2)); if (!far) for (const s of [-1, 1]) g.push(box(.17, .42, .22, S2, s * (w / 2 + f + .1), h + f + .05, .11), box(.17, .15, .28, S1, s * (w / 2 + f + .1), h + f + .2, .14)); }
    if (head === 2) g.push(put(k.pediment(w + .9, .62, .4, S1, S2), { at: [0, h + f + .45, .2] }));
    return g;
  };

  /** One stretch of front, width w, wall face at z=0, centre x=0. wins [{x,w,h,y,kind}], pil [x], doors [{x,w,h}] at ground level, lights [x] basement windows. */
  function stretch(w, { wins = [], pil = [], doors = [], lights = [], id = 0, base: hasBase = true, back = false, pw = .92 } = {}) {
    const o = { stone: [], plain: [], window: [], paint: [], glass: [] };
    const open = [...wins.map(q => ({ x: q.x, y: q.y, w: q.w, h: q.h, rise: 'flat' })), ...doors.map(q => ({ x: q.x, y: 0, w: q.w, h: q.h, rise: 'flat' })), ...lights.map(x => ({ x, y: .95, w: 1.15, h: 1.25, rise: 'flat' }))];
    const wall = put(wallWith(w, YC + .1, .5, tone(id), open), { at: [0, 0, -.25] });
    o.stone.push(shade(wall, (x, y, z, c) => { const t = y < .7 ? .8 : y > YC - .3 ? .84 : 1; c.multiplyScalar(t * (z < -.2 ? .8 : 1)); }));
    if (hasBase && !far) {                                                        // channelled rustication: courses stand proud between the openings
      const holes = [...doors.map(q => [q.x - q.w / 2, q.x + q.w / 2, 0, q.h]), ...lights.map(x => [x - .575, x + .575, .95, 2.2])], ch = .47;
      for (let c = 0; c < 5; c++) { const a = .5 + c * ch, b = a + ch - .055; let runs = [[-w / 2, w / 2]]; for (const q of holes) if (q[2] < b - .06 && q[3] > a + .06) runs = runs.flatMap(r => q[1] <= r[0] || q[0] >= r[1] ? [r] : [[r[0], q[0]], [q[1], r[1]]]).filter(r => r[1] - r[0] > .05); for (const r of runs) o.stone.push(box(r[1] - r[0], b - a, .14, tone(id * 9 + c), (r[0] + r[1]) / 2, (a + b) / 2, .01)); }
    }
    if (hasBase && !(far && back)) { let runs = [[-w / 2, w / 2]]; for (const q of doors) runs = runs.flatMap(r => [[r[0], q.x - q.w / 2], [q.x + q.w / 2, r[1]]]); for (const r of runs) o.plain.push(box(r[1] - r[0], .46, .3, S3, (r[0] + r[1]) / 2, .23, .05)); o.plain.push(box(w, .24, .5, S1, 0, Y1 - .06, .03), box(w, .1, .36, S2, 0, Y1 + .1, .02)); }
    for (const x of lights) { o.window.push(glassHex(put(pane(1.15, 1.25), { at: [x, .95, 0] }))); o.paint.push(...put(sash(1.15, 1.25, 2, 2), { at: [x, .95, 0] })); o.plain.push(box(1.45, .1, .3, S1, x, .92, .06)); }
    for (const q of wins) {
      const at = [q.x, q.y, 0]; if (q.kind === 'blind') { o.plain.push(box(q.w, q.h, .1, S2, q.x, q.y + q.h / 2, -.3), box(q.w * .7, q.h * .7, .08, S0, q.x, q.y + q.h / 2, -.24), ...put(surround(q.w, q.h, 0), { at })); continue; }
      if (q.kind === 'niche') { o.plain.push(box(q.w, q.h, .1, S3, q.x, q.y + q.h / 2, -.45), ...put(surround(q.w, q.h, 1), { at })); continue; }
      o.window.push(glassHex(put(pane(q.w, q.h), { at }))); o.paint.push(...put(sash(q.w, q.h, 3, 6), { at })); o.plain.push(...put(surround(q.w, q.h, q.head ?? 1), { at }));
    }
    for (const x of pil) o.plain.push(put(pilasterAt(pw, YC - Y1 - .1), { at: [x, Y1 + .12, 0] }));
    for (const s in o) if (s !== 'window') o[s] = o[s].flat(3).map(g => strip(g));
    return o;
  }
  const place = (o, dst, t) => { for (const s in o) if (o[s].length) dst[s].push(...put(o[s], t)); };
  const G = (x, w = 1.7) => [{ x, y: 4.35, w, h: 3.7 }, { x, y: 9.75, w, h: 1.7, kind: 'blind' }];

  // ---------- the long front: right half, mirrored to the left
  place(stretch(6.3, { id: 1, pil: [-2.35, 2.55] }), M, { at: [13.45, 0, 2.5] });                                                     // beside the portico, where the banners hang
  place(stretch(9, { id: 2, wins: [...G(-2.35), ...G(1.95)], lights: [-2.35, 1.95], pil: [-4.02, -.2, 3.95] }), M, { at: [21.1, 0, 0] });      // wing
  place(stretch(12.4, { id: 3, wins: [...G(0, 2.1), ...G(-4.1, 1.2), ...G(4.1, 1.2)], doors: [{ x: 0, w: 2.6, h: 2.55 }] }), M, { at: [31.8, 0, 0] });   // behind the side portico
  place(stretch(9.1, { id: 4, wins: [...G(-1.95), ...G(2.35)], lights: [-1.95, 2.35], pil: [-3.95, .2, 4.02] }), M, { at: [42.55, 0, 0] });
  place(stretch(9.2, { id: 5, wins: [{ x: 0, y: 4.35, w: 2, h: 4, head: 2 }, { x: 0, y: 10.1, w: 2, h: 1.5, kind: 'blind' }], lights: [0], pil: [-4.05, -2.35, 2.35, 4.05] }), M, { at: [51.7, 0, 1.8] });       // end pavilion under the pepper-pot
  place(stretch(14.7, { id: 6, wins: [...G(-4.6), ...G(0), ...G(4.6)], lights: [-4.6, 0, 4.6], pil: [-6.75, -2.3, 2.3, 6.75] }), M, { at: [63.65, 0, -3.4] });
  // returns
  place(stretch(5.2, { id: 7, pil: [-.0] }), M, { at: [56.3, 0, -.8], rot: [0, PI / 2, 0] });
  place(stretch(16.9, { id: 8, wins: [...G(-5.4), ...G(0), ...G(5.4)], lights: [-5.4, 0, 5.4], pil: [-7.9, -2.7, 2.7, 7.9] }), M, { at: [71, 0, -11.85], rot: [0, PI / 2, 0] });
  place(stretch(2.5, { id: 9 }), M, { at: [16.6, 0, 1.25], rot: [0, PI / 2, 0] }); place(stretch(1.8, { id: 9 }), M, { at: [47.1, 0, .9], rot: [0, -PI / 2, 0] });
  // wall behind the great portico
  const wd = [...[-6.65, 6.65].flatMap(x => G(x, 1.7)), { x: -3.4, y: 9.75, w: 1.5, h: 1.7, kind: 'blind' }, { x: 3.4, y: 9.75, w: 1.5, h: 1.7, kind: 'blind' }, { x: 0, y: 3, w: 2.5, h: 5.2, kind: 'niche' }, { x: -3.4, y: 3, w: 1.6, h: 3.6, kind: 'niche' }, { x: 3.4, y: 3, w: 1.6, h: 3.6, kind: 'niche' }];
  place(stretch(20.7, { id: 11, base: false, wins: wd, pil: [-9.7, -8.1, -5.1, 5.1, 8.1, 9.7], pw: .8 }), P, { at: [0, 0, 2.5] });
  for (const [x, w, h] of [[0, 2.5, 5.2], [-3.4, 1.6, 3.6], [3.4, 1.6, 3.6]]) { P.window.push(glassHex(card(w, h, x, 3 + h / 2, 2.16))); const D = 0x3a2c20; for (const s of [-1, 0, 1]) P.paint.push(box(.12, h, .1, D, x + s * (w / 2 - .06), 3 + h / 2, 2.2)); for (const y of [.35, 2.3, h - .06]) P.paint.push(box(w, y < 1 ? .7 : .12, .09, D, x, 3 + y, 2.2)); }

  // ---------- body, entablature and roof
  const RING = [[16.6, 2.5], [16.6, 0], [47.1, 0], [47.1, 1.8], [56.3, 1.8], [56.3, -3.4], [71, -3.4], [71, -20.3], [63.4, -20.3], [63.4, -63.6], [-71.5, -63.6], [-71.5, -46.9], [-68, -46.9], [-68, -20.3], [-71, -20.3], [-71, -3.4], [-56.3, -3.4], [-56.3, 1.8], [-47.1, 1.8], [-47.1, 0], [-16.6, 0], [-16.6, 2.5]];
  const NORTH = [[8, -63.6], [8, -73.2], [-8.5, -73.2], [-8.5, -75], [-16.5, -75], [-16.5, -76.6], [-34, -76.6], [-34, -80.3], [-35, -80.3], [-35, -106.4], [-79.3, -106.4], [-79.3, -66.8], [-68.8, -66.8], [-68.8, -63.6]];
  const grow = (R, d) => { const n = R.length; let ar = 0; R.forEach((p, i) => { const q = R[(i + 1) % n]; ar += p[0] * q[1] - q[0] * p[1]; }); const s = ar > 0 ? 1 : -1; return R.map((p, i) => { const a = R[(i + n - 1) % n], b = R[(i + 1) % n], nx = (u, v) => { const x = v[0] - u[0], z = v[1] - u[1], l = Math.hypot(x, z); return [z / l * s, -x / l * s]; }, m = nx(a, p), q = nx(p, b), c = 1 + m[0] * q[0] + m[1] * q[1]; return [p[0] + (m[0] + q[0]) / c * d, p[1] + (m[1] + q[1]) / c * d]; }); };
  const core = prism(grow(RING, -.5), 0, YC, 0x8d8778); P.stone.push(core);
  // the side and back walls: plain stone with shallow strips
  const sideWall = (p, q, h, dst = P.stone, hex = S0, strips = true) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ry = Math.atan2(-(q[1] - p[1]), q[0] - p[0]), at = [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], g = [box(L, h, .5, hex, 0, h / 2, -.25)]; if (strips) { g.push(box(L, .9, .2, S3, 0, .45, .02), box(L, .22, .24, S1, 0, Y1, .02)); const n = Math.max(1, Math.round(L / 6)); for (let i = 0; i <= n; i++) g.push(box(.9, h - Y1, .12, S1, (i / n - .5) * (L - .9), Y1 + (h - Y1) / 2, .05)); if (!far) for (let i = 0; i < n; i++) g.push(box(2.2, 3.6, .1, S2, ((i + .5) / n - .5) * (L - .9), 6.6, .0), box(2.6, .18, .24, S1, ((i + .5) / n - .5) * (L - .9), 8.5, .06), box(2.6, .14, .24, S1, ((i + .5) / n - .5) * (L - .9), 4.7, .06)); } dst.push(...put(g, { at, rot: [0, ry, 0] })); };
  for (const [i, j] of [[8, 7], [9, 8], [10, 9], [11, 10], [12, 11], [13, 12], [14, 13]]) sideWall(RING[i], RING[j], YC);
  // entablature: architrave in two faces, frieze, bed mould, cornice
  const band = (R, d, a, b, h) => P.plain.push(prism(grow(R, d), a, b, h));
  band(RING, .22, YC, 13.3, S0); band(RING, .27, 13.3, 13.62, S1); band(RING, .35, 13.62, 13.72, S1); band(RING, .2, 13.72, 14.28, 0xc9c3b4); band(RING, .32, 14.28, 14.4, S2); band(RING, .72, 14.6, 14.84, S1); band(RING, .84, 14.84, YE, S2);
  if (!far) band(RING, .36, 14.4, 14.6, S3); else band(RING, .45, 14.4, 14.6, S3);
  const dentils = (x0, x1, z) => { if (far) return []; const n = Math.round((x1 - x0) / .46), g = [], d = strip(strip(box(.24, .19, .3, S1)), 1); for (let i = 0; i < n; i++) g.push(d.clone().translate(x0 + (i + .5) / n * (x1 - x0), 14.5, z + .45)); return g; };
  M.plain.push(...dentils(10.9, 16.9, 2.5), ...dentils(17, 25.4, 0), ...dentils(38.2, 46.7, 0), ...dentils(46.8, 56.7, 1.8), ...dentils(56.8, 71.4, -3.4), ...put(dentils(-8.6, 8.9, 0), { at: [71, 0, -11.85], rot: [0, PI / 2, 0] }));
  P.roof.push(prism(grow(RING, -.6), YE, YE + .06, 0x7c8286));

  // ---------- parapet: balusters between solid dies
  let one = null; const para = (x0, x1, z, dies) => {
    const g = [], L = x1 - x0, c = (x0 + x1) / 2; g.push(box(L, .26, .46, S2, c, YE + .13, z), box(L, .2, .5, S1, c, YP - .1, z)); if (far) { g.push(box(L, .9, .2, S3, c, YE + .7, z)); return g; }
    const xs = [x0 + .45, ...dies, x1 - .45]; for (const x of xs) g.push(box(.9, YP - YE - .3, .48, S0, x, (YE + YP) / 2 + .02, z)); one ??= lathe([[.08, 0], [.055, .1], [.115, .3], [.05, .64], [.08, .89]], S1, 5);
    for (let i = 0; i < xs.length - 1; i++) { const a = xs[i] + .45, b = xs[i + 1] - .45, n = Math.floor((b - a) / .43); for (let j = 0; j < n; j++) g.push(one.clone().translate(a + (j + .5) / n * (b - a), YE + .26, z)); } return g;
  };
  M.plain.push(...para(10.4, 16.9, 2.35, []), ...para(16.6, 25.6, -.15, [21]), ...para(38, 47.2, -.15, [42.8]), ...para(46.9, 56.5, 1.65, [49.35, 54.05]), ...para(56.5, 71.2, -3.55, [61.3, 66]), ...put(para(-8.3, 8.45, 0, [-2.7, 2.7]), { at: [70.85, 0, -11.85], rot: [0, PI / 2, 0] }), ...put(para(-2.6, 2.6, 0, []), { at: [56.15, 0, -.9], rot: [0, PI / 2, 0] }));
  for (const [i, j] of [[8, 7], [9, 8], [10, 9], [11, 10], [12, 11], [13, 12], [14, 13]]) { const p = RING[i], q = RING[j], L = Math.hypot(q[0] - p[0], q[1] - p[1]); P.plain.push(put(box(L, 1.1, .5, S2, 0, YE + .55, -.25), { at: [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], rot: [0, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), 0] })); }

  // ---------- side porticoes: two pairs of columns on piers, plain attic
  { const col = columnAt(.47, YC - Y1 - .15, 20), x = 31.8;
    for (const s of [-1, 1]) { M.stone.push(box(4.4, Y1 - .3, 3.2, S0, x + s * 4, (Y1 - .3) / 2, 1.6)); M.plain.push(box(4.6, .4, 3.35, S3, x + s * 4, .2, 1.62), box(4.6, .24, 3.4, S1, x + s * 4, Y1 - .16, 1.62), box(4.5, .22, 3.3, S2, x + s * 4, Y1 + .04, 1.6)); for (const d of [2.85, 5.25]) M.plain.push(put(col.clone(), { at: [x + s * d, Y1 + .15, 2.35] }), put(pilasterAt(.86, YC - Y1 - .1), { at: [x + s * d, Y1 + .12, 0] })); if (!far) for (let c = 0; c < 5; c++) M.stone.push(box(4.52, .415, 3.32, tone(40 + c), x + s * 4, .5 + c * .47 + .2, 1.6)); }
    M.plain.push(box(12.3, .42, 3.1, S0, x, YC + .2, 1.5), box(12.4, .32, 3.2, S1, x, 13.46, 1.5), box(12.55, .1, 3.35, S1, x, 13.67, 1.5), box(12.3, .56, 3.1, 0xc9c3b4, x, 14, 1.5), box(12.5, .32, 3.3, S2, x, 14.44, 1.5), box(13.3, .24, 3.75, S1, x, 14.72, 1.5), box(13.55, .16, 3.9, S2, x, 14.92, 1.5), ...dentils(x - 6.4, x + 6.4, 2.95));
    M.plain.push(box(12.2, .3, 3, S2, x, 15.15, 1.35), box(11.9, 1.5, 2.6, S0, x, 16, 1.25), box(12.3, .22, 3, S1, x, 16.85, 1.25), ...(far ? [] : [-4.1, 0, 4.1].map(d => box(3.2, .9, .1, S2, x + d, 16, 2.56)))); M.plain.push(box(12, .25, 2.9, S3, x, YC - .05, 1.5));
    M.plain.push(box(3.6, .1, 3.2, PAVE, x, .05, 1.7)); M.window.push(glassHex(card(2.6, 2.55, x, 1.27, -.3))); for (const s of [-1, 0, 1]) M.paint.push(box(.1, 2.55, .1, 0x2b2622, x + s * 1.25, 1.27, -.26)); M.paint.push(box(2.6, .1, .1, 0x2b2622, x, 2.1, -.26), box(2.6, .1, .1, 0x2b2622, x, 2.5, -.26)); for (const s of [-1, 1]) { M.glow.push(cyl(.13, .09, .36, 0xffdca0, 6, x + s * 1.56, 2.02, .3)); M.metal.push(cyl(.03, .17, .14, 0x2b2a26, 6, x + s * 1.56, 2.27, .3), cyl(.1, .06, .08, 0x2b2a26, 6, x + s * 1.56, 1.8, .3), box(.05, .05, .3, 0x2b2a26, x + s * 1.56, 1.76, .16)); } }

  // ---------- the great portico
  { const F = 9.72, col = columnAt(.54, YC - Y1 - .1, 20), xs = Array.from({ length: 8 }, (_, i) => (i - 3.5) * 2.66);
    P.stone.push(box(20.7, Y1 - .3, 8.1, S0, 0, (Y1 - .3) / 2, 6.55)); P.plain.push(box(20.95, .5, 8.3, S3, 0, .25, 6.58), box(21, .26, 8.3, S1, 0, Y1 - .15, 6.6), box(20.7, .1, 8.1, PAVE, 0, Y1, 6.55), box(20.7, .1, 1.5, S2, 0, Y1 + .05, F));
    if (!far) for (let c = 0; c < 5; c++) P.stone.push(box(20.82, .415, 8.22, tone(50 + c), 0, .5 + c * .47 + .2, 6.55));
    for (const x of xs) P.plain.push(put(col.clone(), { at: [x, Y1 + .1, F] })); for (const x of [xs[0], xs[7]]) P.plain.push(put(col.clone(), { at: [x, Y1 + .1, 6.35] })); for (const x of [xs[2], xs[5]]) P.plain.push(put(col.clone(), { at: [x, Y1 + .1, 5.6] }));
    for (let i = 0; i < 7; i++) { const b = far ? box(1.4, .85, .2, S1, 0, .42) : k.balustrade(1.35, .92, S1, .27); P.plain.push(put(b, { at: [(i - 3) * 2.66, Y1 + .1, F + .1] })); }
    const e = (w, y0, y1, z1, h) => P.plain.push(box(w, y1 - y0, z1 - 2.4, h, 0, (y0 + y1) / 2, (z1 + 2.4) / 2));
    // beams on the columns, coffered ceiling between
    const X = 9.31 + .5; for (const [y0, y1, d, h] of [[YC, 13.3, 0, S0], [13.3, 13.62, .05, S1]]) { P.plain.push(box(X * 2 + d * 2, y1 - y0, 1 + d * 2, h, 0, (y0 + y1) / 2, F), box(1 + d * 2, y1 - y0, F - 2.4, h, X - .5, (y0 + y1) / 2, (F + 2.4) / 2), box(1 + d * 2, y1 - y0, F - 2.4, h, -X + .5, (y0 + y1) / 2, (F + 2.4) / 2)); }
    e(19, 13.45, 13.6, F, S1); if (!far) { for (let i = 0; i < 8; i++) P.plain.push(box(.3, .3, 6.8, S2, xs[i], 13.34, 6)); for (let i = 0; i < 4; i++) P.plain.push(box(18.6, .3, .3, S2, 0, 13.34, 3 + i * 1.75)); }
    e(X * 2 + .26, 13.62, 13.72, F + .63, S1); e(X * 2, 13.72, 14.28, F + .5, 0xc9c3b4); e(X * 2 + .24, 14.28, 14.6, F + .62, S2); e(X * 2 + 1.1, 14.6, 14.84, F + 1.05, S1); e(X * 2 + 1.35, 14.84, YE, F + 1.17, S2); P.plain.push(...dentils(-X, X, F + .5), ...mirror(put(dentils(-3.6, 3.4, 0), { at: [X, 0, 6.6], rot: [0, PI / 2, 0] })));
    // pediment: tympanum set back, raking cornice with dentils
    const W = X + .67, H = 3.55, an = Math.atan2(H, W), L = Math.hypot(W, H); P.stone.push(plate([[-W + .4, 0], [W - .4, 0], [0, H - .15]], .5, 0xcbc5b6).translate(0, YE, F + .1)); 
    P.plain.push(...mirror(put(box(L + .05, .22, 1.15, S1, -L / 2, .03, 0), { at: [0, YE + H, F + .6], rot: [0, 0, an] })));
    P.plain.push(...mirror([put([box(L, .2, .75, S2, -L / 2, -.22, 0), box(L - .3, .1, .55, S3, -L / 2, -.37, 0), ...(far ? [] : Array.from({ length: 22 }, (_, i) => box(.24, .17, .3, S1, -.35 - i * .46, -.4, .3)))], { at: [0, YE + H, F + .4], rot: [0, 0, an] })].flat()));
    P.roof.push(put(plate([[-W, 0], [W, 0], [0, H]], 8.6, 0x868c8f), { at: [0, YE, F - 4.2] }));
    P.plain.push(box(1.1, .5, 1, S1, 0, YE + H + .2, F + .5)); M.plain.push(box(1, .6, 1.1, S1, X + .1, YE + .28, F + .5));
    // hanging lanterns
    for (const x of [-5.32, 0, 5.32]) { P.metal.push(box(.04, 4, .04, 0x3b3126, x, 11.3, 6.6), cyl(.05, .34, .3, 0x3b3126, 8, x, 9.35, 6.6), cyl(.3, .22, .07, 0x3b3126, 8, x, 8.35, 6.6)); P.glow.push(cyl(.27, .22, .8, 0xffdca0, 8, x, 8.8, 6.6)); } }

  // ---------- flights of steps, climbing to the portico from both sides
  { const N = far ? 6 : 18, x0 = 10.3, run = 6.5 / N, rise = Y1 / N; for (let i = 0; i < N; i++) { const h = Y1 - i * rise - (i ? 0 : .0); M.plain.push(box(run + .03, h, 6.5, i % 2 ? 0xbdb7aa : 0xc3bdb0, x0 + (i + .5) * run, h / 2, 5.78)); }
    const ck = plate([[10.35, 0], [17.1, 0], [17.1, 1.1], [16.7, 1.1], [10.35, 4]], .55, S0).translate(0, 0, 9.3); M.stone.push(ck); M.plain.push(put(box(7.05, .16, .75, S1, 0, 0, 0), { at: [13.55, 2.62, 9.3], rot: [0, 0, -Math.atan2(2.9, 6.35)] }));
    M.stone.push(box(1.1, 4, .95, S1, 10.55, 2, 9.35)); M.plain.push(box(1.3, .16, 1.15, S1, 10.55, 4.06, 9.35), box(1.25, .5, 1.1, S3, 10.55, .25, 9.35));
    M.stone.push(box(1.15, 1.75, 1.15, S1, 17.25, .88, 9.3)); M.plain.push(box(1.35, .3, 1.35, S3, 17.25, .15, 9.3), box(1.38, .16, 1.38, S1, 17.25, 1.82, 9.3));
    M.metal.push(lathe([[.3, 0], [.3, .1], [.12, .25], [.17, .45], [.07, .7], [.055, 2], [.12, 2.1], [.05, 2.2], [.2, 2.3]], 0x3a3f3a, 10, 17.25, 1.9, 9.3), lathe([[.3, 0], [.12, .18], [.05, .22], [.05, .34], [0, .4]], 0x3a3f3a, 8, 17.25, 4.72, 9.3)); M.glow.push(lathe([[.17, 0], [.29, .5], [.29, .54]], 0xffe2ae, 8, 17.25, 4.2, 9.3)); }

  // ---------- the dome
  { const z = -3.2, D = [], R = [], n = 16; D.push(box(13.5, 1.5, 11.5, S2, 0, 15.75, z), box(11.6, 1.7, 10.6, S0, 0, 17, z), box(12, .22, 11, S1, 0, 17.9, z), cyl(5.15, 5.3, .5, S2, 32, 0, 18.2, z), cyl(4.95, 5.05, .3, S1, 32, 0, 18.6, z), cyl(4.35, 4.35, 3.1, S0, 32, 0, 20.2, z));
    D.push(...put(around(n, 4.33, (i) => far ? [box(.5, 2.7, .36, S1, 0, 20.05, .06)] : [box(.55, 2.35, .3, S1, 0, 20.05, .08), box(.68, .22, .42, S1, 0, 18.86, .09), box(.7, .26, .44, S1, 0, 21.33, .1)], PI / n), { at: [0, 0, z] }));
    P.glass.push(...put(around(n, 4.36, () => card(.62, 1.3, 0, 20.15, .02).translate(0, 0, 0)), { at: [0, 0, z] }).map(glassHex)); if (!far) D.push(...put(around(n, 4.36, () => [box(.12, 1.5, .12, S1, -.37, 20.15, .03), box(.12, 1.5, .12, S1, .37, 20.15, .03), box(.86, .13, .16, S1, 0, 20.87, .04), box(.92, .13, .2, S1, 0, 19.42, .06)]), { at: [0, 0, z] }));
    D.push(lathe([[4.4, 21.45], [4.72, 21.5], [4.72, 21.75], [4.62, 21.8], [4.62, 22], [5.05, 22.15], [5.12, 22.35], [4.75, 22.42], [4.75, 22.8], [4.5, 22.85], [4.5, 23.05], [4.2, 23.05]], S1, far ? 16 : 36, 0, 0, z));
    const pr = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 1.42; return [Math.cos(a) * 4.3, 23 + Math.sin(a) * 4.35]; }); R.push(lathe(pr, 0xa9aca8, far ? 20 : 32, 0, 0, z)); if (!far) R.push(...put(around(16, 0, () => skin([...pr.map(([r, y]) => [[-.1, y + .0, r - .02], [-.07, y + .035, r + .07], [.07, y + .035, r + .07], [.1, y, r - .02]])], 0xb6b8b2, { smooth: false }), PI / 16), { at: [0, 0, z] }));
    D.push(lathe([[1.05, 27.2], [1.05, 27.45], [.8, 27.5], [.72, 27.6], [.72, 28.5], [.95, 28.6], [.95, 28.75], [.7, 28.85], [.55, 29.15], [.25, 29.4], [.1, 29.5], [.16, 29.65], [.2, 29.8], [.12, 29.98], [0, 30.05]], S1, 14, 0, 0, z)); if (!far) P.glass.push(...put(around(8, .725, () => card(.26, .62, 0, 28.05, .01)), { at: [0, 0, z] }).map(glassHex));
    P.plain.push(...D); P.roof.push(...R); }

  // ---------- pepper-pots
  { const x = 51.65, z = -2.1, g = [box(5, 1.6, 5, S0, 0, 15.8, 0), box(5.3, .2, 5.3, S1, 0, 16.6, 0), cyl(2.05, 2.15, .45, S2, 24, 0, 16.9, 0), cyl(1.1, 1.1, 2.7, 0x77736a, 12, 0, 18.4, 0)];
    g.push(...around(8, 1.62, () => [cyl(.17, .2, 2.05, S1, far ? 6 : 10, 0, 18.35, 0), box(.5, .22, .5, S1, 0, 17.23, 0), box(.46, .26, .46, S1, 0, 19.5, 0)], PI / 8)); if (!far) g.push(...around(8, 1.2, () => [box(.5, 2.3, .5, S0, 0, 18.35, 0)], PI / 8), ...around(8, 1.62, () => plate([[-.44, 0], [-.44, .55], [.44, .55], [.44, 0], ...Array.from({ length: 7 }, (_, i) => [Math.cos(i / 6 * PI) * .42, Math.sin(i / 6 * PI) * .38])], .2, S0).translate(0, 19.1, -.12)));
    g.push(lathe([[1.5, 19.6], [1.88, 19.62], [1.88, 19.85], [2.15, 20], [2.18, 20.15], [1.85, 20.22], [1.85, 20.5], [1.7, 20.55]], S1, far ? 10 : 24)); M.roof.push(lathe(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * 1.45; return [Math.cos(a) * 1.68, 20.5 + Math.sin(a) * 1.8]; }), 0xa9aca8, far ? 12 : 24, x, 0, z)); g.push(lathe([[.32, 22.2], [.32, 22.35], [.14, 22.45], [.12, 22.6], [.24, 22.75], [.26, 22.9], [.14, 23.08], [.04, 23.2], [0, 23.6]], S1, 10)); M.plain.push(...put(g, { at: [x, 0, z] })); }

  // ---------- roofscape: glazed lanterns over the picture rooms, Barry's octagon
  const lantern = (x, z, w, d, h = 1.7) => { P.plain.push(box(w + .5, 1.5, d + .5, S2, x, YE + .75, z)); const g = w > d ? k.roof(w, d, h, 0x5f6e76, 'hip', YE + 1.5) : put(k.roof(d, w, h, 0x5f6e76, 'hip', YE + 1.5), { rot: [0, PI / 2, 0] }); P.glass.push(g.translate(x, 0, z)); if (!far) { const n = Math.round(Math.max(w, d) / 2.4); for (let i = 0; i <= n; i++) { const t = (i / n - .5) * Math.max(w, d); P.paint.push(w > d ? box(.1, .1, d, 0xb9beb9, x + t, YE + 1.55, z) : box(w, .1, .1, 0xb9beb9, x, YE + 1.55, z + t)); } P.paint.push(w > d ? box(w - d, .12, .16, 0xb9beb9, x, YE + 1.5 + h, z) : box(.16, .12, d - w, 0xb9beb9, x, YE + 1.5 + h, z)); } };
  for (const s of [-1, 1]) { lantern(s * 28, -9, 27, 6); lantern(s * 62.5, -11.5, 9, 9, 2.2); lantern(s * 50, -30, 7, 36); lantern(s * 28, -22, 26, 6.5); lantern(s * 28, -38, 26, 7); lantern(s * 28, -54, 26, 7); lantern(s * 11, -52, 6, 13); }
  lantern(0, -17.5, 8, 11); P.plain.push(cyl(7.2, 7.4, 2.4, S2, 8, 0, 16.2, -35, 0, PI / 8), cyl(7.6, 7.6, .25, S1, 8, 0, 17.45, -35, 0, PI / 8)); P.roof.push(lathe([[7, 17.5], [6.2, 19], [4.6, 20.3], [2.6, 21.1]], 0x83898b, 8, 0, 0, -35, 0, PI / 8)); P.glass.push(lathe([[2.6, 21.1], [2.2, 21.9], [0, 22.6]], 0x5f6e76, 8, 0, 0, -35, 0, PI / 8));
  // the 1975 northern extension: blank, pale, with deep vertical slots
  P.stone.push(shade(prism(NORTH, 0, 13.2, 0xb9b3a5), (x, y, z, c) => { if (y < 1) c.multiplyScalar(.8); })); P.plain.push(prism(NORTH, 13.2, 14.2, S2)); P.roof.push(prism(grow(NORTH, -.5), 14.2, 14.26, 0x70767a)); for (const [x, z] of [[-66, -86], [-48, -86], [-57, -99]]) { P.plain.push(box(13, 1, 8, S3, x, 14.7, z)); P.glass.push(k.roof(12.5, 7.5, 1.5, 0x5f6e76, 'hip', 15.2).translate(x, 0, z)); }
  if (!far) for (let i = 0; i < 9; i++) P.glass.push(put(box(.7, 7, .1, 0x222a30, 0, 7.5, 0), { at: [-74.5 + i * 4.4, 0, -106.42] })), i < 7 && P.glass.push(put(box(.1, 7, .7, 0x222a30, 0, 7.5, 0), { at: [-79.32, 0, -71 - i * 5] }));

  // ---------- lawns behind low rails; James II and George Washington have their gap at x = +-51.4
  for (const [a, b] of [[19.6, 24.6], [39.2, 57.6]]) { const w = b - a, c = (a + b) / 2, z0 = 4.4, z1 = 10.4, zc = (z0 + z1) / 2; M.plain.push(box(w, .2, .3, S3, c, .1, z0), box(w, .2, .3, S3, c, .1, z1), box(.3, .2, z1 - z0, S3, a, .1, zc), box(.3, .2, z1 - z0, S3, b, .1, zc)); M.cloth.push(box(w - .3, .1, z1 - z0 - .3, 0x44562c, c, .07, zc)); if (far) continue;
    const rail = (L, at, ry) => { const g = [box(L, .035, .04, 0x15171a, 0, .85, 0), box(L, .03, .03, 0x15171a, 0, .32, 0)], n = Math.round(L / .36), pk = put(strip(put(strip(box(.024, .72, .024, 0x15171a), 1), { rot: [PI, 0, 0] }), 1), { at: [0, .56, 0] }); for (let i = 0; i <= n; i++) g.push(pk.clone().translate((i / n - .5) * L, 0, 0)); M.paint.push(...put(g, { at, rot: [0, ry, 0] })); }; rail(w, [c, 0, z1], 0); rail(z1 - z0, [a, 0, zc], PI / 2); rail(z1 - z0, [b, 0, zc], PI / 2); }

  // ---------- banners either side of the portico: two of the pictures inside, as bold posters
  const lettering = (c, w, h, ink) => { c.fillStyle = ink; c.textAlign = 'center'; c.font = `600 ${w * .165}px ${k.FONT}`; c.fillText('NATIONAL', w / 2, h * .735); c.fillText('GALLERY', w / 2, h * .8); c.font = `500 ${w * .094}px ${k.FONT}`; c.fillText('ADMISSION FREE', w / 2, h * .92); };
  const sunflowers = (c, w, h) => { c.fillStyle = '#e2b437'; c.fillRect(0, 0, w, h); c.fillStyle = '#cf9a2a'; c.fillRect(0, h * .52, w, h * .12); c.fillStyle = '#7a3d1c'; c.fillRect(0, h * .64, w, h); c.strokeStyle = '#5c6a26'; c.lineWidth = w * .02; const F = [[.3, .13, .13], [.66, .1, .12], [.5, .24, .15], [.2, .29, .12], [.8, .25, .13], [.36, .38, .12], [.67, .38, .13]]; for (const f of F) { c.beginPath(); c.moveTo(w * f[0], h * f[1]); c.quadraticCurveTo(w * f[0], h * .42, w * .5, h * .5); c.stroke(); } c.fillStyle = '#c98a24'; c.beginPath(); c.ellipse(w * .5, h * .53, w * .2, h * .085, 0, 0, 7); c.fill(); c.fillStyle = '#e8c868'; c.beginPath(); c.ellipse(w * .5, h * .49, w * .195, h * .05, 0, 0, 7); c.fill(); F.forEach((f, n) => { const X = w * f[0], Y = h * f[1], r = w * f[2]; for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + ring * .17 + n, l = r * (ring ? .85 : 1.15) * (.85 + hash(i, n + ring * 9) * .3); c.fillStyle = ['#d98a17', '#c9720f', '#e9a51f'][(i + n + ring) % 3]; c.save(); c.translate(X, Y); c.rotate(a); c.beginPath(); c.ellipse(l * .6, 0, l * .45, r * .15, 0, 0, 7); c.fill(); c.restore(); } c.fillStyle = '#6b3b12'; c.beginPath(); c.arc(X, Y, r * .45, 0, 7); c.fill(); c.fillStyle = '#9a6a22'; c.beginPath(); c.arc(X, Y, r * .22, 0, 7); c.fill(); }); lettering(c, w, h, '#f7ead0'); };
  const temeraire = (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h * .42); g.addColorStop(0, '#5f86a6'); g.addColorStop(.45, '#d9c48c'); g.addColorStop(.8, '#e58a3a'); g.addColorStop(1, '#b8431f'); c.fillStyle = g; c.fillRect(0, 0, w, h * .42); const q = c.createLinearGradient(0, h * .42, 0, h * .64); q.addColorStop(0, '#d98645'); q.addColorStop(1, '#46525c'); c.fillStyle = q; c.fillRect(0, h * .42, w, h * .23); const s = c.createRadialGradient(w * .76, h * .37, 0, w * .76, h * .37, w * .42); s.addColorStop(0, '#fff3c4'); s.addColorStop(.18, '#ffd062'); s.addColorStop(1, 'rgba(230,120,40,0)'); c.fillStyle = s; c.fillRect(0, 0, w, h * .64); c.fillStyle = 'rgba(255,214,130,.55)'; for (let i = 0; i < 16; i++) c.fillRect(w * (.76 - .05 - hash(i, 3) * .06), h * (.425 + i * .013), w * (.08 + hash(i, 5) * .12), h * .004); c.fillStyle = '#e9ddbd'; c.beginPath(); c.moveTo(w * .1, h * .43); c.lineTo(w * .52, h * .43); c.lineTo(w * .55, h * .385); c.lineTo(w * .08, h * .375); c.fill(); c.strokeStyle = '#efe3c4'; c.lineWidth = w * .013; for (const [x, t] of [[.17, .19], [.3, .13], [.43, .18]]) { c.beginPath(); c.moveTo(w * x, h * .38); c.lineTo(w * x, h * t); c.stroke(); for (const y of [.25, .55]) { c.beginPath(); c.moveTo(w * (x - .06), h * (t + (.38 - t) * y)); c.lineTo(w * (x + .06), h * (t + (.38 - t) * y)); c.stroke(); } } c.fillStyle = '#2a201c'; c.fillRect(w * .4, h * .415, w * .24, h * .022); c.fillRect(w * .53, h * .335, w * .025, h * .09); c.fillStyle = 'rgba(150,62,26,.75)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(w * (.53 - i * .034), h * (.33 - i * .007), w * (.02 + i * .006), 0, 7); c.fill(); } c.fillStyle = '#1f3347'; c.fillRect(0, h * .64, w, h); lettering(c, w, h, '#f4ead6'); };
  const ban = [[-13.55, sunflowers, 'ng-sun'], [13.55, temeraire, 'ng-tem']].map(([x, f, key]) => { const g = card(2.5, 6.6, x, 8.35, 2.88); P.metal.push(box(2.7, .07, .07, 0x3b3126, x, 11.68, 2.86), box(2.7, .07, .07, 0x3b3126, x, 5.03, 2.86), box(.06, .06, .4, 0x3b3126, x - 1.2, 11.68, 2.66), box(.06, .06, .4, 0x3b3126, x + 1.2, 11.68, 2.66), box(.06, .06, .4, 0x3b3126, x - 1.2, 5.03, 2.66), box(.06, .06, .4, 0x3b3126, x + 1.2, 5.03, 2.66)); return k.decal(g, 384, 1014, f, { key, rough: .85 }); });

  // ---------- mirror, turn onto the map
  const T = { at: [OX, 0, OZ], rot: [0, A, 0] }, parts = {};
  const weather = g => { const N = g.attributes.normal; let i = 0; return shade(g, (x, y, z, c) => { const ny = N.getY(i++); let f = .9; if (ny < -.5) f *= .74; else if (ny > .7 && y > 3.5) f *= .86; if (y < .8) f *= .86 + y * .15; if (y > 9 && y < 12.9) f *= 1 - (y - 9) * .022; if (y > 14.9) f *= .95; c.multiplyScalar(f); c.r *= .985; c.b *= 1.03; }); };
  for (const s in P) { const a = [...P[s].flat(3), ...mirror(M[s].flat(3))]; if (a.length) { const g = merge(a); parts[s] = put(s === 'stone' || s === 'plain' ? weather(g) : g, T); } }
  for (const b of ban) put(b.geo, T);
  // floodlights: up the south front from the terrace, and round the drum, dome and pepper-pots
  const L = k.materials(), lit = ['stone', 'plain', 'roof'].map(s => { const geo = parts[s]; delete parts[s]; return { geo, mat: flood(L[s], 'ng-' + s, `vec2 q = kP.xz - vec2(${OX.toFixed(3)}, ${OZ.toFixed(3)}); float zf = q.x * ${SA.toFixed(5)} + q.y * ${CA.toFixed(5)}, xf = q.x * ${CA.toFixed(5)} - q.y * ${SA.toFixed(5)}, face = kN.x * ${SA.toFixed(5)} + kN.z * ${CA.toFixed(5)}, y = kP.y;
    f = smoothstep(-5., -1.5, zf) * step(y, 17.2) * smoothstep(-1., 3.6, y) * (.17 + .3 * exp(-max(y - 3., 0.) * .13)) * (.45 + .55 * max(face, 0.));
    float dome = length(vec2(xf, zf + 6.)) < 11. || length(vec2(abs(xf) - 51.65, zf + 2.1)) < 3.4 ? 1. : 0.; f = max(f, dome * smoothstep(16.4, 17.4, y) * (.16 + .26 * exp(-max(y - 17., 0.) * .12)) * (.6 + .4 * max(face, 0.)));
    f *= 1. - smoothstep(.5, 1., kN.y) * .8 * (1. - dome); f += smoothstep(.4, 1., -kN.y) * .1 * smoothstep(-5., -1.5, zf);`) }; });
  return { parts, extra: [...lit, ...ban] };
}
