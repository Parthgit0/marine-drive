// The Natural History Museum, Alfred Waterhouse 1873-81. Built in its own frame (x along the front, +z out towards Cromwell Road,
// 0,0 on the wing wall line under the central gable), then turned 7.1 degrees onto the map.
const A = .1237, CA = Math.cos(A), SA = Math.sin(A), OX = -.1, OZ = 1.2;
const toMap = ([x, z]) => [+(x * CA + z * SA + OX).toFixed(2), +(-x * SA + z * CA + OZ).toFixed(2)];
const RZ = 40.2;                                                                    // the line of the railings along Cromwell Road
const RUNS = [[-150, -42.9], [-35.5, -8.1], [8.1, 37.8], [45.2, 160]];              // railings, with gaps for the two carriage gates and the middle gate
const bar = (x0, x1, h = .4) => [[x0, RZ - h], [x1, RZ - h], [x1, RZ + h], [x0, RZ + h]].map(toMap);

export const meta = {
  id: 'natural_history_museum', name: 'The Natural History Museum',
  about: 'Alfred Waterhouse gave its terracotta east wing extinct creatures and its west wing living ones. It opened in 1881.',
  kind: 'landmark',
  at: [51.4960, -0.1764],
  replaces: [35511],
  solid: [...RUNS.map(([a, b]) => bar(a, b)), bar(-3.1, -2.1), bar(2.1, 3.1)],
};

/** A shared material with coloured courses and warm floodlights after dark. `bands` lays one blue-grey course in every five. */
const mats = {}; function terra(src, key, glsl, bands) {
  if (mats[key]) return mats[key]; const m = src.clone(); m.name = key; m.customProgramCacheKey = () => key;
  m.onBeforeCompile = s => { src.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
${bands ? `if (abs(kN.y) < .5) { float u = kP.y / 2.1, w = fwidth(u) + .002, e = fract(u), b = (smoothstep(.4 - w, .4 + w, e) - smoothstep(.6 - w, .6 + w, e)) * clamp(1.4 - w * 2.5, .2, 1.); diffuseColor.rgb *= mix(vec3(1.), vec3(.47, .66, 1.32), b * .9); }` : ''}
if (uNight > .02) { float f = 0.; ${glsl} totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .54) * f * uNight; }`); };
  return mats[key] = m;
}

export function build(k, detail) {
  const { THREE, box, cyl, lathe, plate, wallWith, prism, put, copy, mirror, merge, shade, hash, card, around, archPts, spire } = k;
  const far = detail > 0, PI = Math.PI;
  const slots = () => ({ stone: [], plain: [], roof: [], window: [], paint: [], glow: [], metal: [], gold: [], cloth: [], curtain: [] });
  const P = slots(), M = slots();                                                   // M is mirrored about the centre line
  // buff terracotta, its lighter and darker firings, and the blue-grey
  const B = 0xb9a686, B1 = 0xc5b496, B2 = 0xa9967a, B3 = 0x938169, G = 0x7f8894, G1 = 0x8d95a0, G2 = 0x6d7682, SLATE = 0x59616b, GLASS = 0x222a30, BARS = 0x4b4a43, STONE = 0xc4bfb2, IRON = 0x1d2124;

  // ---------- small makers. Everything faces +z with the wall face at z = 0
  const strip = (g, ax = 2) => { if (g.index) g = g.toNonIndexed(); const N = g.attributes.normal.array, keep = []; for (let i = 0; i < N.length / 9; i++) { const a = i * 9, v = N[a + ax] + N[a + 3 + ax] + N[a + 6 + ax]; if (v > -2.9) keep.push(i); } if (keep.length === N.length / 9) return g; for (const n of Object.keys(g.attributes)) { const at = g.attributes[n], s = at.itemSize * 3, o = new Float32Array(keep.length * s); keep.forEach((i, j) => { for (let q = 0; q < s; q++) o[j * s + q] = at.array[i * s + q]; }); g.setAttribute(n, new THREE.BufferAttribute(o, at.itemSize)); } return g; };
  const bx = (...a) => strip(box(...a));                                            // a box without its back
  /** Flat quads [a,b,c,d,hex], corners counter-clockwise. */
  const quads = list => { const p = [], n = [], c = [], K = new THREE.Color(), u = new THREE.Vector3(), v = new THREE.Vector3(); for (const [a, b, e, d, hex] of list) { u.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); v.set(d[0] - a[0], d[1] - a[1], d[2] - a[2]); u.cross(v).normalize(); K.set(hex); for (const q of [a, b, e, a, e, d]) { p.push(...q); n.push(u.x, u.y, u.z); c.push(K.r, K.g, K.b); } } const g = new THREE.BufferGeometry(); for (const [k0, a] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(k0, new THREE.Float32BufferAttribute(a, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); return g; };
  /** A round arch of n wedge blocks between radii r0 and r1, from z0 out to z1, springing at cx, cy. cols alternate. */
  const arch = (r0, r1, z0, z1, n, cols, cx = 0, cy = 0, rims = 3) => { const L = []; for (let i = 0; i < n; i++) { const t = [i / n * PI, (i + 1) / n * PI], h = cols[i % cols.length], at = (r, j, z) => [cx + Math.cos(t[j]) * r, cy + Math.sin(t[j]) * r, z]; L.push([at(r0, 0, z1), at(r1, 0, z1), at(r1, 1, z1), at(r0, 1, z1), h]); if (rims & 1) L.push([at(r1, 0, z0), at(r1, 1, z0), at(r1, 1, z1), at(r1, 0, z1), h]); if (rims & 2) L.push([at(r0, 0, z1), at(r0, 1, z1), at(r0, 1, z0), at(r0, 0, z0), h]); } return quads(L); };
  const shaft = (r, h, hex, cap = B1, seg = 6) => far ? [k.paint(new THREE.CylinderGeometry(r, r, h, 4, 1, true), hex, 0, h / 2, 0)] : [k.paint(new THREE.CylinderGeometry(r, r, h - r * 2.6, seg, 1, true), hex, 0, (h - r * 2.6) / 2, 0), ...(seg < 7 ? [lathe([[r * 1.7, 0], [r, .24]], cap, seg)] : [lathe([[r * 1.7, 0], [r * 1.6, .1], [r, .24]], cap, seg)]), lathe([[r * 1.02, h - r * 2.6], [r * 1.8, h - r * .5], [r * 1.8, h]], cap, seg)];
  const dark = g => shade(g, (x, y, z, c) => c.set(0x24221f));                        // the shadow inside an open arch
  const flat = (w, h, x, y, z) => k.paint(new THREE.PlaneGeometry(w, h), BARS, x, y, z);   // a glazing bar, seen only from the front
  const pane = (x, y, w, h, z) => shade(card(w, h, x, y + h / 2, z), (a, b, c, q) => q.set(GLASS));
  const string = (w, y, h, d, hex) => bx(w, h, d + .1, hex, 0, y + h / 2, d / 2 - .05);

  /** Glazing for one arched light: one upright and cross bars. */
  const glaze = (o, x, y, w, h, z) => { o.window.push(pane(x, y, w, h, z)); if (far) { return; } o.paint.push(flat(.07, h, x, y + h / 2, z + .04)); const n = Math.max(2, Math.round((h - w / 2) / .8)); for (let i = 1; i <= n; i++) o.paint.push(flat(w, .05, x, y + i / n * (h - w / 2), z + .04)); };
  /** Plain arched light with its ring of coloured blocks and a sill. */
  const light = (o, q, z = -.42) => { const r = q.w / 2, cy = q.y + q.h - r; glaze(o, q.x, q.y, q.w, q.h, z); o.plain.push(arch(r, r + (q.t ?? .26), 0, .07, far ? 4 : 9, [G, B1], q.x, cy, far ? 0 : 1)); if (!far && !q.slim) o.plain.push(arch(r + .26, r + .36, 0, .15, 8, [B1], q.x, cy, 1)); if (!far) o.plain.push(bx(q.w + .5, .16, .24, G1, q.x, q.y - .08, .1)); };
  /** Big round-arched window holding two lights and a roundel, the pattern of the lower floors. */
  const twin = (o, q) => {
    const r = q.w / 2, cy = q.y + q.h - r, z = -.5, lw = r * .77, lh = q.h - r + .28, lx = r * .48, F = far ? 5 : 11;
    o.window.push(pane(q.x, q.y, q.w, q.h, z)); const circle = Array.from({ length: 10 }, (_, i) => [Math.cos(i / 10 * 2 * PI) * r * .27, q.h - r * .49 + Math.sin(i / 10 * 2 * PI) * r * .27]);
    if (far) o.plain.push(bx(.3, q.h, .1, B1, q.x, q.y + q.h / 2, z + .1), arch(r * .5, r, z, z + .12, 5, [B1], q.x, cy, 0));
    else { o.plain.push(strip(plate(archPts(q.w, q.h, 'round', 8), .2, B1, [...[-1, 1].map(s => archPts(lw, lh, 'round', 7).map(([x, y]) => [x + s * lx, y + .02])), circle])).translate(q.x, q.y, z + .14)); for (const s of [-1, 1]) { o.paint.push(flat(.06, lh, q.x + s * lx, q.y + lh / 2, z + .03)); for (let i = 1; i < 5; i++) o.paint.push(flat(lw, .05, q.x + s * lx, q.y + i / 4.6 * lh, z + .03)); o.plain.push(arch(lw / 2, lw / 2 + .13, z + .2, z + .3, 7, [G, B1], q.x + s * lx, q.y + lh - lw / 2, 2)); }
      for (const s of [-1, 0, 1]) o.plain.push(...put(shaft(s ? .1 : .12, lh - lw / 2, G, B1, 5), { at: [q.x + s * (r - .13), q.y, z + .3] })); }
    o.plain.push(arch(r, r + .42, 0, .1, far ? F : 13, [B1, G], q.x, cy, far ? 0 : 3)); if (!far) o.plain.push(arch(r + .42, r + .56, 0, .22, 9, [B2], q.x, cy, 1), bx(q.w + .9, .1, .34, G1, q.x, q.y - .05, .15)); o.plain.push(bx(q.w + .7, .22, .3, B2, q.x, q.y - .2, .12));
  };
  /** A wall w wide from y0 to y1 with openings cut through; twins, lights and little basement windows. */
  const wall = (w, y0, y1, { twins = [], lights = [], low = [] } = {}, d = .7) => {
    const o = slots(), n = far ? 4 : 8, holes = [...twins, ...lights].map(q => archPts(q.w, q.h, 'round', n).map(([x, y]) => [x + q.x, y + q.y])).concat((far ? [] : low).map(q => archPts(q.w, q.h, 'segment', 3).map(([x, y]) => [x + q.x, y + q.y])));
    o.stone.push(strip(plate([[-w / 2, y0], [w / 2, y0], [w / 2, y1], [-w / 2, y1]], d, B, holes)).translate(0, 0, -d / 2));
    for (const q of twins) twin(o, q); for (const q of lights) light(o, q); for (const q of low) { o.window.push(pane(q.x, q.y, q.w, q.h, far ? .03 : -.4)); if (!far) o.paint.push(flat(.06, q.h, q.x, q.y + q.h / 2, -.35), flat(q.w, .05, q.x, q.y + q.h / 2, -.35)); }
    return o;
  };
  const place = (o, dst, t) => { for (const s in o) if (o[s].length) dst[s].push(...put(o[s].flat(3), t)); };
  const lump = (rx, ry, rz, hex, x, y, z, a = 0) => put(k.paint(new THREE.SphereGeometry(1, 6, 5), hex), { scale: [rx, ry, rz], rot: [a, 0, 0], at: [x, y, z] });
  /** Beasts for the parapet, about 1.6 m tall, looking out over the road. */
  const beast = (kind, hex = B2) => { const g = [box(.95, .3, .95, B1, 0, .15, 0)]; if (far) return [bx(.6, 1.5, .7, hex, 0, .75, 0)];
    if (kind === 0) g.push(lump(.34, .42, .42, hex, 0, .62, -.2), lump(.27, .5, .27, hex, 0, .95, .06, -.25), lump(.27, .28, .3, B3, 0, 1.5, .16), box(.16, .16, .24, hex, 0, 1.44, .42), box(.13, .65, .15, hex, -.17, .6, .28), box(.13, .65, .15, hex, .17, .6, .28));       // a seated big cat
    else if (kind === 1) g.push(lump(.3, .55, .3, hex, 0, .85, 0, -.2), lump(.17, .2, .3, hex, 0, 1.52, .2, .35), box(.07, .07, .42, B3, 0, 1.45, .5), put(box(.6, .95, .07, B3, -.42, .95, -.12), { rot: [0, .5, .22] }), put(box(.6, .95, .07, B3, .42, .95, -.12), { rot: [0, -.5, -.22] }));      // wings half folded
    else g.push(lump(.3, .34, .55, hex, 0, .78, -.05), lump(.17, .42, .18, hex, 0, 1.15, .36, .45), lump(.17, .17, .32, hex, 0, 1.52, .55), ...[-1, 1].flatMap(s => [box(.13, .5, .14, hex, s * .2, .5, .3), box(.13, .5, .14, hex, s * .2, .5, -.35)]));      // on four feet
    return g; };

  const lion = h => far ? [box(.5, 1.3, .8, h, 0, .65, 0)] : [box(.62, .1, 1.15, h, 0, .05, .02), lump(.27, .3, .36, h, 0, .4, -.28), lump(.24, .5, .27, h, 0, .72, .05, -.32), lump(.34, .38, .28, h, 0, 1.15, .14, -.2), lump(.2, .22, .2, h, 0, 1.2, .32), box(.17, .15, .2, h, 0, 1.12, .5), ...[-1, 1].flatMap(s => [lump(.07, .08, .05, h, s * .19, 1.42, .22), lump(.08, .4, .09, h, s * .16, .45, .3), box(.14, .09, .26, h, s * .16, .13, .42), lump(.11, .2, .26, h, s * .26, .28, -.12), box(.13, .09, .24, h, s * .29, .13, .12)]), k.tube([[0, .16, -.55], [.3, .14, -.6], [.42, .2, -.35], [.4, .34, -.2]], .035, h, 8, 4)];

  // ---------- the wings: eleven bays each
  const Y1 = 2.75, Y2 = 9.35, Y3 = 15.5, YC = 19.6, YP = 21.7, BAY = 70.7 / 11;
  { const X0 = 16, xs = Array.from({ length: 11 }, (_, i) => (i - 5) * BAY), W = 70.8;
    const o = wall(W, 0, YC + .1, { twins: xs.flatMap(x => [{ x, y: 3.55, w: 3.9, h: 5.05 }, { x, y: 10.2, w: 3.5, h: 4.6 }]), lights: xs.flatMap(x => [-1, 1].map(s => ({ x: x + s * 1, y: 16.35, w: 1.35, h: 2.75, slim: 1 }))), low: xs.flatMap(x => [-1, 1].map(s => ({ x: x + s * 1.05, y: .75, w: 1.3, h: 1.35 }))) });
    o.plain.push(string(W, 0, .5, .3, B3), string(W, Y1 - .12, .16, .2, B1), string(W, Y1 + .04, .26, .32, G), string(W, Y2, .2, .16, G), string(W, Y2 + .2, .2, .3, B1), string(W, Y3, .18, .14, G), string(W, Y3 + .18, .18, .28, B1), string(W, YC, .3, .22, G), string(W, YC + .5, .3, .62, B1), string(W, YC + .8, .16, .74, G1));
    if (!far) { const n = 77, c = bx(.26, .24, .42, B2); for (let i = 0; i < n; i++) o.plain.push(c.clone().translate(((i + .5) / n - .5) * W, YC + .39, .2)); }
    // parapet: a run of little round arches
    if (far) o.stone.push(box(W, YP - YC - 1, .3, B2, 0, (YP + YC + .9) / 2, .1)); else { const n = 55, hs = Array.from({ length: n }, (_, i) => ({ x: ((i + .5) / n - .5) * W, y: .12, w: .72, h: .72 })); o.stone.push(plate([[-W / 2, 0], [W / 2, 0], [W / 2, 1], [-W / 2, 1]], .3, B, hs.map(q => archPts(q.w, q.h, 'round', 3).map(([x, y]) => [x + q.x, y + q.y]))).translate(0, YC + .95, .15)); } o.plain.push(box(W, .16, .5, G1, 0, YP, .15));
    // piers between the bays, each with a round shaft, and a beast on top
    for (let i = 0; i <= 11; i++) { const x = (i - 5.5) * BAY; if (i === 0 || i === 11) { o.stone.push(bx(.7, YC, .3, B, x * .994, YC / 2, .15)); continue; } o.stone.push(bx(1, YC, .34, B, x, YC / 2, .17)); o.stone.push(box(1.05, YP - YC - .8, .75, B, x, (YP + YC + .8) / 2, .2)); if (!far) o.plain.push(box(1.25, .22, .95, B1, x, YP + .1, .2), bx(1.2, .5, .62, G, x, Y1 + .1, .2), bx(1.2, .36, .55, B1, x, Y2 + .2, .2), bx(1.2, .34, .55, B1, x, Y3 + .18, .2));
      if (!far) for (const [a, b] of [[Y1 + .35, Y2 + .05], [Y2 + .4, Y3 + .02], [Y3 + .38, YC + .05]]) o.plain.push(...put(shaft(.2, b - a, G1, B1, 8), { at: [x, a, .42] })); else o.plain.push(box(.36, YC - Y1, .3, G1, x, (YC + Y1) / 2, .4)); }
    place(o, M, { at: [X0 + W / 2 - .1, 0, 0] });
    for (const s of [-1, 1]) for (let i = 1; i < 11; i++) { const kind = Math.floor(hash(i, s + 3) * 3); P.plain.push(...put(beast(kind, i % 2 ? B2 : B), { at: [s * (X0 + i * BAY), YP + .2, .2], scale: 1.12 })); }
    // steep slate roof, ridge vents, small gabled dormers and twisted chimneys
    M.stone.push(box(W, 1.6, .5, B3, X0 + W / 2, YC + .5, -14.4)); M.roof.push(k.roof(74, 15, 7.6, SLATE, 'gable', YC + 1).translate(X0 + W / 2, 0, -7.2)); M.plain.push(box(W + 2, .3, .5, G2, X0 + W / 2, YC + 8.65, -7.2));
    if (!far) for (let i = 0; i < 36; i++) M.plain.push(box(.7, .34, .08, G2, X0 + (i + .5) / 36 * W, YC + 8.95, -7.2));
    for (const i of [1, 3, 5, 7, 9]) { const g = [strip(plate([[-1.15, 0], [1.15, 0], [1.15, 1.5], [0, 2.9], [-1.15, 1.5]], .3, B, [archPts(1.1, 1.5, 'round', far ? 4 : 8).map(([x, y]) => [x, y + .3])])), pane(0, .3, 1.1, 1.5, -.1)]; M.window.push(put(g[1], { at: [X0 + (i + .5) * BAY, YC + 2.3, -1.5] })); M.plain.push(put(g[0], { at: [X0 + (i + .5) * BAY, YC + 2.3, -1.5] })); M.roof.push(put(k.roof(3.2, 2.5, 1.45, SLATE, 'gable', 1.5), { at: [X0 + (i + .5) * BAY, YC + 2.3, -3], rot: [0, PI / 2, 0] })); M.stone.push(...[-1, 1].map(s => box(.2, 1.6, 2.6, B2, X0 + (i + .5) * BAY + s * 1.02, YC + 3, -2.9))); }
    for (const x of [30, 49.3, 68.6]) { M.stone.push(box(1.6, 3, 2.6, B, x, YC + 7.6, -9.6)); M.plain.push(box(1.9, .3, 2.9, G1, x, YC + 9.2, -9.6)); for (const s of [-1, 1]) { const rows = [], n = far ? 1 : 8; if (far) { M.plain.push(cyl(.36, .42, 3, B2, 6, x, YC + 10.8, -9.6 + s * .7)); continue; } for (let j = 0; j <= n; j++) rows.push(Array.from({ length: 12 }, (_, i) => { const a = -i / 12 * 2 * PI + j * .42, r = i % 2 ? .46 : .33; return [Math.cos(a) * r, j / n * 2.8, Math.sin(a) * r]; })); M.plain.push(put(k.skin(rows, B1, { closeU: true, smooth: false }), { at: [x, YC + 9.3, -9.6 + s * .7] }), cyl(.55, .48, .35, G1, 10, x, YC + 12.2, -9.6 + s * .7)); } } }

  // ---------- the twin towers, 58.5 m to the finials
  { const W = 9.6, H = W / 2, S = slots(), TOP = 42.6;
    const face = i => { const front = i < 2, L = [], lo = []; if (front) { for (const s of [-1, 1]) { L.push({ x: s * 1.35, y: 3.55, w: 1.5, h: 4.7 }, { x: s * 1.35, y: 10.2, w: 1.5, h: 4.4 }, { x: s * 1.35, y: 16.35, w: 1.3, h: 2.75 }); lo.push({ x: s * 1.35, y: .75, w: 1.2, h: 1.35 }); } }
      for (const x of [-2.3, 0, 2.3]) L.push({ x, y: 22, w: 1.05, h: 4 }); for (const s of [-1.55, 1.55]) L.push({ x: s, y: 27.9, w: 1.5, h: 3.6 });
      const o = wall(W - .3, front ? 0 : 19, TOP, { lights: L, low: lo }), belfry = [-1.75, 1.75];
      // belfry: two tall openings in deep shadow with sloping louvres
      for (const x of belfry) { const w = 2.5, h = 7.9, y = 33.4, r = w / 2, cy = y + h - r; o.plain.push(dark(strip(plate(archPts(w, h, 'round', far ? 5 : 10), .06, 0x2a2824))).translate(x, y, .06)); if (!far) for (let j = 0; j < 9; j++) if (i < 2 || j % 2) o.plain.push(k.paint(new THREE.PlaneGeometry(w - .1 - (j > 7 ? .9 : 0), .42), B3, x, y + .5 + j * .8, .2, -.7)); if (!far) o.plain.push(bx(.18, h - .3, .3, B1, x, y + h / 2 - .1, .24));
        o.plain.push(arch(r, r + .42, 0, .5, far ? 5 : 13, [B1, G], x, cy, 3), bx(w + 1, .3, .7, G1, x, y - .15, .2)); if (!far) o.plain.push(arch(r + .42, r + .58, 0, .62, 11, [B2], x, cy, 1)); }
      if (!far && i !== 2) for (const x of [-3.5, 0, 3.5]) o.plain.push(...put(shaft(.24, 6.65, G1, B1, 8), { at: [x, 33.4, .32] }));
      if (!far) { for (let j = 0; j < 13; j++) o.plain.push(bx(.3, .5, .5, B2, (j - 6) * .62, TOP - .5, .2)); for (const s of [-1, 1]) for (const [y, h] of [[3.55, 4], [10.2, 3.7], [16.35, 2.1]]) if (front) o.plain.push(...put(shaft(.13, h, G1, B1, 6), { at: [0 + s * .28, y, .1] })); }
      return o; };
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; place(face(i), S, { at: [Math.sin(a) * H, 0, Math.cos(a) * H], rot: [0, a, 0] }); }
    const belt = (y, h, d, hex) => S.plain.push(box(W + d * 2, h, W + d * 2, hex, 0, y + h / 2, 0));
    belt(Y1 - .1, .4, .28, G); belt(Y2, .2, .14, G); belt(Y2 + .2, .2, .26, B1); belt(Y3, .18, .12, G); belt(Y3 + .18, .18, .24, B1); belt(20.4, .3, .2, G); belt(20.7, .35, .42, B1); belt(26.8, .25, .18, G); belt(27.05, .25, .32, B1); belt(32.1, .3, .2, G); belt(32.4, .4, .5, B1); belt(TOP, .35, .55, G1); belt(TOP + .35, .3, .75, B1);
    // octagonal shafts up the corners, ending in pinnacles
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const at = [x * (H - .15), 0, z * (H - .15)], g = [], q = []; g.push(put(cyl(.74, .8, TOP + .6, B, 8), { at: [0, (TOP + .6) / 2, 0], rot: [0, PI / 8, 0] })); g.push(put(cyl(.72, .76, 2.6, B, far ? 5 : 8), { at: [0, TOP + 1.8, 0], rot: [0, PI / 8, 0] }));
      for (const y of far ? [] : [Y1 - .1, Y2 + .1, Y3 + .08, 20.6, 26.95, 32.3]) q.push(put(cyl(.96, .96, .34, B1, 8), { at: [0, y + .17, 0], rot: [0, PI / 8, 0] })); q.push(put(cyl(1.25, 1, .5, G1, 8), { at: [0, TOP + .5, 0], rot: [0, PI / 8, 0] }), put(cyl(1.05, .9, .35, G1, 8), { at: [0, TOP + 3.2, 0], rot: [0, PI / 8, 0] })); if (!far) q.push(...around(8, .69, () => [dark(strip(plate(archPts(.34, 1.7, 'round', 5), .04, 0x2a2824))).translate(0, TOP + 1.1, 0)], 0));
      S.stone.push(...put(g, { at })); S.plain.push(...put(q, { at })); S.roof.push(put(spire(.95, TOP + 3.35, TOP + 7.4, 0x6b737d, 8), { at })); S.plain.push(...put([lathe([[0, 0], [.16, .12], [.16, .26], [.05, .4], [0, .8]], B1, 6)], { at: [at[0], TOP + 7.2, at[2]] })); }
    // the lantern and spire
    const Y = TOP + .6; S.stone.push(box(W - .6, 1.2, W - .6, B, 0, Y + .5, 0), put(cyl(3.25, 3.4, 5.4, B, 8), { at: [0, Y + 2.9, 0], rot: [0, PI / 8, 0] })); S.plain.push(put(cyl(3.6, 3.3, .4, G1, 8), { at: [0, Y + 5.6, 0], rot: [0, PI / 8, 0] }));
    S.plain.push(...around(far ? 4 : 8, 3.05, () => [strip(plate([[-1.15, 0], [1.15, 0], [1.15, 4], [0, 6.6], [-1.15, 4]], .3, B1)).translate(0, Y + 1.2, .02), arch(.5, .8, .1, .28, far ? 4 : 9, [G, B2], 0, Y + 4.4, 1)])); S.plain.push(...around(far ? 4 : 8, 3.27, () => [dark(strip(plate(archPts(1, 3.2, 'round', 6), .04, 0x2a2824))).translate(0, Y + 1.7, 0)]));
    S.roof.push(spire(3.45, Y + 5.7, 57.3, 0x5f6974, 8)); S.plain.push(put(cyl(1.02, 1.12, .3, G1, 8), { at: [0, 54.4, 0], rot: [0, PI / 8, 0] }), lathe([[.35, 56.6], [.42, 56.9], [.2, 57.2], [.1, 57.4], [.24, 57.6], [.24, 57.75], [.06, 57.9], [0, 58.5]], B1, 8)); if (!far) S.plain.push(...around(4, 0, i => [put(spire(.42, 0, 1.3, 0x6b737d, 4), { at: [0, 52.6, 1.9] }), box(.7, .9, .8, B1, 0, 52.2, 1.7)], PI / 8));
    place(S, M, { at: [11, 0, 7.9 - H] }); }

  // ---------- the great doorway between them, six arches deep
  { const Z = 7.35, C = 7, N = 6, R0 = 5.1, dr = .4, dz = .6, n5 = Array.from({ length: 5 }, (_, i) => ({ x: (i - 2) * 2.05, y: 14.7, w: 1.35, h: 3.5 })), up = [{ x: -2.7, y: 20.1, w: 1.7, h: 4.4 }, { x: 0, y: 20.1, w: 1.9, h: 6 }, { x: 2.7, y: 20.1, w: 1.7, h: 4.4 }], o = slots();
    const big = archPts(R0 * 2, C + R0, 'round', far ? 10 : 24).map(([x, y]) => [x, y + .001]), cut = q => archPts(q.w, q.h, 'round', far ? 5 : 10).map(([x, y]) => [x + q.x, y + q.y]);
    o.stone.push(strip(plate([[-6.3, 0], [6.3, 0], [6.3, 24.4], [0, 32], [-6.3, 24.4]], .7, B, [big, ...n5.map(cut), ...up.map(cut)])).translate(0, 0, -.35)); for (const q of [...n5, ...up]) light(o, q, -.45);
    o.plain.push(string(12.6, 13.2, .25, .2, G), string(12.6, 13.45, .3, .45, B1), string(12.6, 18.75, .25, .2, G), string(12.6, 19, .3, .45, B1), arch(R0, R0 + .4, 0, .3, far ? 9 : 25, [B1, G], 0, C, 3)); if (!far) { for (let i = 0; i < 20; i++) o.plain.push(bx(.26, .3, .36, B2, (i - 9.5) * .62, 13.05, .16)); for (let i = 0; i < 6; i++) o.plain.push(...put(shaft(.17, 2.85, G1, B1, 8), { at: [(i - 2.5) * 2.05, 14.7, .12] })); for (const x of [-4, -1.4, 1.4, 4]) o.plain.push(...put(shaft(.17, 3.6, G1, B1, 8), { at: [x, 20.1, .12] })); }
    // gable: coping, stepped corbels, roundel and finial
    const an = Math.atan2(7.6, 6.3), L = Math.hypot(6.3, 7.6); o.plain.push(...mirror([put(box(L + .3, .4, 1, B1, -L / 2, .12, 0), { at: [0, 32, -.1], rot: [0, 0, an] }), put(box(L - .4, .22, .7, G, -L / 2, -.2, 0), { at: [0, 32, -.1], rot: [0, 0, an] })].flat()), lathe([[.5, 0], [.5, .5], [.3, .7], [.22, 1.2], [.42, 1.5], [.42, 1.7], [.1, 1.95], [0, 2.7]], B1, 8, 0, 32.1, 0), ...(far ? [] : [arch(.62, .92, 0, .14, 9, [G, B1], 0, 28, 3), put(arch(.62, .92, 0, .14, 9, [G, B1], 0, 0, 3), { at: [0, 28, 0], rot: [0, 0, PI] }), cyl(.62, .62, .1, G2, 14, 0, 28, .02, PI / 2)]));
    place(o, P, { at: [0, 0, Z] });
    // the receding orders: square step, roll moulding, and a shaft in every corner
    for (let i = 0; i < N; i++) { const r = R0 - i * dr, z = Z - i * dz, col = i % 2 ? [G, G1] : [B1, B]; P.plain.push(arch(r - dr, r, z - dz * 2, z - dz, far ? 8 : 23, i % 2 ? [B1, B] : [B1, G], 0, C, 2)); if (i === 0) P.plain.push(arch(r, r + .2, z - .7, z, far ? 8 : 20, [B2], 0, C, 2));
      M.stone.push(box(dr, C - .02, dz * 1.05, B, r - dr / 2, C / 2, z - dz * 1.5 + .0)); if (!far) P.plain.push(k.paint(new THREE.TorusGeometry(r - .15, .15, 6, 26, PI), col[0], 0, C, z - dz + .15)); M.plain.push(box(.62, .55, .62, B3, r - .16, 2.2, z - dz + .14)); M.plain.push(box(.5, 2.2, .5, B2, r - .15, 1.1, z - dz + .13)); M.plain.push(...put(shaft(.15, C - 2.45, i % 2 ? B1 : G, i % 2 ? G1 : B1, 8), { at: [r - .16, 2.45, z - dz + .16] })); if (!far) for (const y of [3.9, 5.1]) M.plain.push(cyl(.19, .19, .12, i % 2 ? G : B1, 8, r - .16, y, z - dz + .16)); M.plain.push(box(.52, .2, .62, G1, r - .17, C - .06, z - dz + .1)); }
    M.stone.push(box(1.25, C, .1, B, 5.7, C / 2, Z - .1));
    // doors
    const zd = Z - N * dz - dz, D = slots(), F = 2; const dl = archPts(2.3, 4.7, 'round', far ? 5 : 10), ro = Array.from({ length: 14 }, (_, i) => [Math.cos(i / 7 * PI) * .85, 8.35 + Math.sin(i / 7 * PI) * .85]);
    D.stone.push(strip(plate([[-3.3, 0], [3.3, 0], [3.3, C + 3.2], [-3.3, C + 3.2]], .4, B, [...[-1, 1].map(s => dl.map(([x, y]) => [x + s * 1.38, y + F])), ro])).translate(0, 0, 0)); D.window.push(pane(0, F, 5.4, 7.4, -.16)); D.plain.push(...[-1, 1].map(s => arch(1.15, 1.45, .2, .32, far ? 5 : 11, [B1, G], s * 1.38, F + 4.7 - 1.15, 3)), ...[0, PI].map(a => put(arch(.85, 1.15, .2, .32, far ? 5 : 9, [G, B1], 0, 0, 3), { at: [0, 8.35, 0], rot: [0, 0, a] })), bx(6.4, .2, .4, G1, 0, 6.95, .25), ...put(shaft(.24, 3.4, G, B1, 10), { at: [0, F, .35] })); if (!far) for (const s of [-1, 1]) { const x = s * 1.38, T = 0x3b2a1c; D.paint.push(bx(.14, 4.6, .12, T, x, F + 2.3, -.05), bx(2.3, .16, .12, T, x, F + 2.9, -.05), bx(2.3, .5, .1, T, x, F + .25, -.05), ...[-1, 1].map(u => bx(.12, 3.6, .12, T, x + u * 1.08, F + 1.8, -.05)), ...[-1, 1].map(u => bx(.05, .6, .1, 0xb08d4a, x + u * .16, F + 1.15, .03))); }
    if (!far) for (let i = 0; i < 6; i++) D.paint.push(put(bx(.05, 1.7, .05, BARS, 0, 0, 0), { at: [0, 8.35, -.08], rot: [0, 0, i / 6 * PI] })); place(D, P, { at: [0, 0, zd] });
    // twelve steps up into the arch
    const n = far ? 4 : 12, z0 = 8.25, z1 = 4.4; for (let i = 0; i < n; i++) { const z = z0 - i / n * (z0 - z1), w = 2 * (R0 - dr * Math.max(0, Math.floor((Z - z) / dz))) + .1; P.plain.push(box(w, F / n, z - zd, i % 2 ? 0xb4ae9f : 0xbdb7a8, 0, (i + .5) * F / n, (z + zd) / 2)); }
    M.metal.push(k.rod([1.4, .95, 8.1], [1.4, 2.95, 4.4], .035, 0x6a5636), k.rod([1.4, 0, 8.1], [1.4, .95, 8.1], .03, 0x6a5636), k.rod([1.4, 2, 4.4], [1.4, 2.95, 4.4], .03, 0x6a5636));
    // lantern hanging in the porch, and lamps either side of the arch
    P.metal.push(box(.04, 2.6, .04, IRON, 0, 9.6, 5.6), cyl(.08, .42, .35, IRON, 8, 0, 8.3, 5.6), cyl(.36, .2, .1, IRON, 8, 0, 7.1, 5.6)); P.glow.push(cyl(.36, .28, 1, 0xffd9a0, 8, 0, 7.65, 5.6));
    // roof behind the gable and over the great hall
    const slope = (w, d, z, y, h) => put(k.roof(d, w, h, SLATE, 'gable', y), { at: [0, 0, z], rot: [0, PI / 2, 0] }); P.roof.push(slope(12.6, 16, -.9, 23.9, 7.8), slope(21, 60, -32, 20.5, 11.2)); P.stone.push(box(20.6, 21, 60, B2, 0, 10.5, -32), box(11, 23, 5, B3, 0, 11.5, -.4)); P.plain.push(box(.5, .4, 66, G2, 0, 31.8, -29)); if (!far) for (const s of [-1, 1]) for (let i = 0; i < 9; i++) P.window.push(put(box(5.6, .08, 3.2, 0x4d5a62), { at: [s * 5.2, 26.35, -7.5 - i * 6], rot: [0, 0, -s * Math.atan2(11.2, 10.5)] })); }

  // ---------- end pavilions with steep roofs
  { const W = 16.9, H = W / 2, S = slots(), YE = 21.4;
    const face = i => { const o = i > 1 ? wall(W, i === 2 ? 0 : 19.5, YE) : wall(W, 0, YE, { twins: [{ x: 0, y: 3.55, w: 4.3, h: 5.2 }, { x: 0, y: 10.2, w: 3.9, h: 4.8 }], lights: [...[-1, 1].flatMap(s => [{ x: s * 4.7, y: 3.9, w: 1.7, h: 4 }, { x: s * 4.7, y: 10.5, w: 1.7, h: 3.9 }]), ...[-2, -1, 0, 1, 2].map(j => ({ x: j * 2.35, y: 16.35, w: 1.35, h: 2.9 }))], low: [-4.7, -1.1, 1.1, 4.7].map(x => ({ x, y: .75, w: 1.3, h: 1.35 })) });
      if (i < 2) { for (const x of [-2.95, 2.95]) { o.stone.push(bx(.8, 16, .3, B, x, 8, .15)); if (!far) for (const [a, b] of [[Y1 + .3, Y2], [Y2 + .4, Y3]]) o.plain.push(...put(shaft(.19, b - a, G1, B1, 8), { at: [x, a, .4] })); } if (!far) for (let j = 0; j < 6; j++) o.plain.push(...put(shaft(.13, 2.2, G1, B1, 6), { at: [(j - 2.5) * 2.35, 16.35, .1] })); }
      if (!far) if (i !== 2) for (let j = 0; j < 18; j++) o.plain.push(bx(.3, .34, .42, B2, (j - 8.5) * .86, YE - .3, .2));
      // the gabled dormer, two storeys of small lights
      const g = slots(), ls = [{ x: -1.35, y: 2, w: 1.15, h: 2.6 }, { x: 0, y: 2, w: 1.15, h: 3.3 }, { x: 1.35, y: 2, w: 1.15, h: 2.6 }], cut = q => archPts(q.w, q.h, 'round', far ? 4 : 8).map(([x, y]) => [x + q.x, y + q.y]); g.stone.push(strip(plate([[-3, 0], [3, 0], [3, 4.4], [0, 8.4], [-3, 4.4]], .5, B, ls.map(cut)))); if (i === 2) return o; for (const q of ls) light(g, { ...q, t: .2 }, -.2); const an = Math.atan2(4, 3); g.plain.push(...mirror([put(box(5.2, .3, .8, B1, -2.6, .1, 0), { at: [0, 8.4, 0], rot: [0, 0, an] })]), lathe([[.3, 0], [.3, .3], [.14, .5], [.28, .8], [.05, 1.05], [0, 1.6]], G1, 6, 0, 8.4, 0), bx(6.3, .25, .4, G, 0, .9, .3)); g.roof.push(put(k.roof(6, 6, 4, SLATE, 'gable', 4.2), { at: [0, 0, -3.1], rot: [0, PI / 2, 0] })); g.stone.push(...[-1, 1].map(s => box(.3, 4.4, 5, B2, s * 2.85, 2.2, -2.6))); if (!far) g.plain.push(...[-1, 1].map(s => lathe([[.42, 4], [.42, 4.7], [.5, 4.8], [.5, 4.95], [0, 6.6]], B1, 6, s * 3.1, 0, .1)));
      place(g, o, { at: [0, YE + .3, -.35] }); return o; };
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; if (far && i === 2) continue; place(face(i), S, { at: [Math.sin(a) * H, 0, Math.cos(a) * H], rot: [0, a, 0] }); }
    const belt = (y, h, d, hex) => S.plain.push(box(W + d * 2, h, W + d * 2, hex, 0, y + h / 2, 0)); belt(0, .5, .28, B3); belt(Y1 - .1, .4, .28, G); belt(Y2, .2, .14, G); belt(Y2 + .2, .2, .28, B1); belt(Y3, .18, .12, G); belt(Y3 + .18, .18, .26, B1); belt(YE - .9, .3, .2, G); belt(YE, .35, .6, B1); belt(YE + .35, .2, .72, G1);
    S.stone.push(box(W - .3, 1.2, W - .3, B, 0, YE + .9, 0)); S.roof.push(spire(7.7, YE + 1, 35.2, SLATE, 4, 2.6)); S.plain.push(box(5.7, .4, 5.7, G1, 0, 35.3, 0)); if (!far) for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) S.metal.push(...put([flat(.07, .9, (i - 3.5) * .7, 35.9, 2.7), flat(.3, .3, (i - 3.5) * .7, 36, 2.7), flat(.7, .06, (i - 3.5) * .7, 35.75, 2.7)].flatMap(g => [g, put(g.clone(), { at: [0, 0, 5.4], rot: [0, PI, 0] }).translate(0, 0, 0)]), { rot: [0, j * PI / 2, 0] })); for (const x of [-1, 1]) for (const z of [-1, 1]) S.metal.push(cyl(.03, .09, 2.6, IRON, 5, x * 2.7, 36.7, z * 2.7));
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const at = [x * (H - .25), 0, z * (H - .25)], q = [put(cyl(1.35, 1.2, .5, G1, 8), { at: [0, YE + .3, 0], rot: [0, PI / 8, 0] }), put(cyl(1.3, 1.1, .4, G1, 8), { at: [0, YE + 3.9, 0], rot: [0, PI / 8, 0] }), lathe([[.12, YE + 7.9], [.22, YE + 8.1], [.05, YE + 8.4], [0, YE + 9]], B1, 6), ...(far ? [] : [Y1 - .1, Y2 + .1, Y3 + .08]).map(y => put(cyl(1.24, 1.24, .34, B1, 8), { at: [0, y + .17, 0], rot: [0, PI / 8, 0] }))]; if (!far) q.push(...around(8, .9, () => [dark(strip(plate(archPts(.42, 2.3, 'round', 5), .04, 0x2a2824))).translate(0, YE + 1, 0)]));
      S.stone.push(put(cyl(1, 1.08, YE + 3.8, B, 8), { at: [at[0], (YE + 3.8) / 2, at[2]], rot: [0, PI / 8, 0] })); S.plain.push(...put(q, { at })); S.roof.push(put(spire(1.15, YE + 4.1, YE + 8.2, 0x6b737d, 8), { at })); }
    S.stone.push(box(W - 1.6, YE, W - 1.6, 0x4a443a, 0, YE / 2, 0)); place(S, M, { at: [95.3, 0, 2.55 - H] }); }

  // ---------- the galleries behind: plain walls, rows of slate and glass roofs
  { const YB = 11, BACK = [[-101.6, -116], [-80.2, -116.2], [-80, -113.3], [-41.1, -113], [-41, -119.1], [-32.2, -119], [-32.1, -113.4], [52.7, -113.3], [52.9, -82.8], [77.4, -82.1], [77.5, -88], [101.9, -88.2], [103, -14], [-103, -14]];
    P.stone.push(prism(BACK, 0, YB, B2)); P.plain.push(prism(BACK.map(([x, z]) => [x * 1.003, z < -20 ? z - .2 : z]), YB, YB + .5, G1)); M.stone.push(prism([[15.5, -.6], [87, -.6], [87, -14.6], [15.5, -14.6]], 0, YC + .6, 0x5b5345));
    for (const x of [22, 38, 54, 70, 88]) { M.roof.push(put(k.roof(62, 14, 5.4, SLATE, 'gable', YB + .4), { at: [x, 0, -47], rot: [0, PI / 2, 0] })); if (!far) M.window.push(...[-1, 1].map(s => put(box(3.4, .08, 58, 0x55626a), { at: [x + s * 2.4, YB + 4.1, -47], rot: [0, 0, -s * Math.atan2(5.4, 7)] }))); }
    for (let i = 0; i < 9; i++) { const o = slots(); light(o, { x: 0, y: 3.8, w: 1.9, h: 4.4 }, .03); o.stone.push(bx(.9, YB, .3, B, 3.6, YB / 2, .1)); place(o, M, { at: [103.06 - i * .099, 0, -20 - i * 7.2], rot: [0, PI / 2, 0] }); } }

  // ---------- the 1970s palaeontology block on the Exhibition Road side: ribbed concrete and bronze glass
  { const R = [[104.3, -19.7], [171.4, -19.7], [171.6, -69.6], [172.3, -86.7], [101.9, -87]], RI = [[104.3, -20.3], [170.8, -20.3], [171, -69.6], [171.7, -86.1], [101.9, -86.4]], T = [[153.4, -10.3], [156.2, -7.1], [162.9, -7.2], [165.2, -10], [165, -16], [162.3, -20], [156.4, -20], [153.4, -16.4]], C1 = 0xa39c8e, C2 = 0x918a7d;
    P.curtain.push(prism(RI, 0, 22, 0x4b4238)); for (let i = 0; i < 6; i++) P.plain.push(prism(R, i * 4 + (i ? -.6 : 0), i * 4 + (i === 5 ? 3 : .9), i % 2 ? C1 : 0x9c9587)); P.plain.push(prism(T, 0, 26, C2), prism(T.map(([x, z]) => [159 + (x - 159) * 1.04, -13.5 + (z + 13.5) * 1.04]), 26, 26.6, C1)); if (!far) { for (let i = 0; i <= 33; i++) if (Math.abs(105 + i * 2 - 159.5) > 6.5) P.plain.push(box(.35, 21, .7, C1, 105 + i * 2, 11, -19.75)); for (let i = 0; i <= 32; i++) P.plain.push(box(.7, 21, .35, C1, 171.6 + i * .02, 11, -21 - i * 2)); for (let i = 0; i < 6; i++) P.curtain.push(card(2, 2.2, 159.5, 2.4 + i * 4, -7.05)); } P.plain.push(box(30, 3, 20, C2, 135, 24.4, -55)); }

  // ---------- forecourt: lawns, paved way to the doors, railings, gate piers
  const lawn = (R) => { M.cloth.push(prism(R, 0, .09, 0x47602f)); if (!far) R.forEach((p, i) => { const q = R[(i + 1) % R.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); M.plain.push(put(box(L, .16, .14, 0xa59f92, 0, .08, 0), { at: [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], rot: [0, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), 0] })); }); };
  lawn([[6, 38.6], [35.6, 38.6], [35.2, 30.5], [33, 25.3], [29.8, 21.2], [25.6, 18], [20.5, 15.8], [6, 14.6]]); lawn([[46, 38.6], [44.3, 28.5], [41.3, 21.5], [36.5, 15.6], [30.5, 11.2], [24.5, 8.6], [20, 7.4], [20, 3], [84, 3], [84, 5.5], [104, 5.5], [104, 38.6]].reverse());
  P.plain.push(box(8.4, .06, 25.5, 0xa8a294, 0, .03, 26.2));
  { const len = 6.6, H1 = 2.35, pk = k.paint(new THREE.CylinderGeometry(.013, .013, H1 - .6, 3, 1, true), IRON).translate(0, (H1 + .6) / 2, RZ), tip = far ? null : k.paint(new THREE.ConeGeometry(.032, .16, 3, 1, true), 0x8b6f33).translate(0, H1 + .06, RZ);
    const pier = x => P.plain.push(far ? cyl(.36, .36, 2.3, STONE, 5, x, 1.15, RZ) : put(lathe([[.47, 0], [.47, .4], [.36, .44], [.36, 2.2], [.46, 2.26], [.46, 2.4], [.1, 2.68], [0, 2.7]], STONE, 8), { at: [x, 0, RZ], rot: [0, PI / 8, 0] }));
    for (const [a, b] of RUNS) { const L = b - a, n = Math.round(L / len); P.plain.push(box(L, .6, .42, 0xb5b0a3, (a + b) / 2, .3, RZ), ...(far ? [] : [box(L, .1, .5, STONE, (a + b) / 2, .62, RZ)])); P.paint.push(box(L, .05, .06, IRON, (a + b) / 2, .82, RZ), box(L, .05, .06, IRON, (a + b) / 2, H1 - .22, RZ)); if (!far) P.paint.push(box(L, .035, .05, IRON, (a + b) / 2, H1 - .5, RZ)); for (let i = 0; i <= n; i++) if (!far || i % 3 === 0) pier(a + i / n * L); const m = Math.round(L / .25); if (!far) for (let i = 0; i <= m; i++) { const x = a + i / m * L; if (Math.abs(x) > 106 && i % 2) continue; P.paint.push(pk.clone().translate(x, 0, 0)); if (Math.abs(x) < 105) P.gold.push(tip.clone().translate(x, 0, 0)); } }
    // square gate piers with lanterns
    for (const x of [-42.9, -35.5, -8.1, 8.1, 37.8, 45.2]) { const g = [box(1.35, .5, 1.35, 0xaaa598, 0, .25, 0), box(1.1, 3, 1.1, STONE, 0, 1.9, 0), box(1.35, .22, 1.35, STONE, 0, 3.5, 0), box(1.15, .2, 1.15, 0xb5b0a3, 0, 3.7, 0)]; if (!far) for (let i = 0; i < 4; i++) g.push(...put([bx(.7, 1.2, .06, B1, 0, 2.3, .56), lump(.2, .32, .1, B2, 0, 2.25, .58)], { rot: [0, i * PI / 2, 0] })); P.plain.push(...put(g, { at: [x, 0, RZ] })); P.metal.push(cyl(.1, .22, .35, IRON, 8, x, 3.95, RZ), cyl(.06, .4, .32, IRON, 6, x, 5.05, RZ), cyl(.33, .2, .06, IRON, 6, x, 4.14, RZ), cyl(.02, .04, .35, IRON, 5, x, 5.35, RZ)); P.glow.push(cyl(.33, .22, .72, 0xffdca0, 6, x, 4.52, RZ)); }
    // openwork iron piers with gilded lions, and the closed side gates; the middle stands open
    for (const s of [-1, 1]) { const x = s * 2.6; P.paint.push(...[-1, 1].flatMap(a => [-1, 1].map(b => box(.07, 3, .07, IRON, x + a * .25, 1.5, RZ + b * .25)))); for (const y of [.25, 1.6, 2.95]) P.paint.push(box(.64, .1, .64, IRON, x, y, RZ)); if (!far) for (let i = 0; i < 4; i++) P.paint.push(...put([...[-.18, 0, .18].map(u => box(.03, 2.7, .03, IRON, u * .9, 1.6, .24)), ...[.92, 2.3].map(y => put(new THREE.TorusGeometry(.17, .022, 4, 12), {})).map((g, n) => k.paint(g, 0x8b6f33, 0, [.92, 2.3][n], .27))], { at: [x, 0, RZ], rot: [0, i * PI / 2, 0] })); P.gold.push(...put(lion(0xb98c36), { at: [x, 3, RZ], scale: .8 }));
      const gate = (x0, x1, z, ry, dst = P) => { const w = x1 - x0, g = [box(w, .09, .06, IRON, w / 2, .25, 0), box(w, .06, .05, IRON, w / 2, 1.1, 0), box(w, .06, .05, IRON, w / 2, 2.1, 0)]; if (!far) for (let i = 0; i <= w / .17; i++) g.push(k.paint(new THREE.CylinderGeometry(.014, .014, 2.35 + Math.sin(i * .17 / w * PI) * .35, 3, 1, true), IRON).translate(i * .17, 1.2 + Math.sin(i * .17 / w * PI) * .17, 0)); dst.paint.push(...put(g, { at: [x0, 0, z], rot: [0, ry, 0] })); }; if (s > 0) gate(3.05, 7.5, RZ, 0, M); if (s > 0) gate(2.6, 5, RZ - .4, PI / 2 + .1, M); } }
  // name boards by the gate, black on cream
  const boards = far ? [] : [-1, 1].map(s => { const x = s * 11.6; P.paint.push(box(2.5, 1.3, .08, 0x2b2f31, x, 1.75, RZ + .36)); return k.decal(card(2.4, 1.2, x, 1.75, RZ + .41), 512, 256, (c, w, h) => { c.fillStyle = '#e9e3d3'; c.fillRect(0, 0, w, h); c.fillStyle = '#23282a'; c.textAlign = 'center'; c.font = `600 ${h * .25}px ${k.FONT}`; ['NATURAL', 'HISTORY', 'MUSEUM'].forEach((t, i) => c.fillText(t, w / 2, h * (.3 + i * .27))); }, { key: 'nhm-board', rough: .6 }); });

  // ---------- mirror, weather, turn onto the map
  const T = { at: [OX, 0, OZ], rot: [0, A, 0] }, parts = {};
  const weather = g => { const N = g.attributes.normal; let i = 0; return shade(g, (x, y, z, c) => { const ny = N.getY(i++); let f = 1; if (ny < -.5) f *= .72; if (y < 1) f *= .84 + y * .14; c.multiplyScalar(f); }); };
  for (const s in P) { const a = [...P[s].flat(3), ...mirror(M[s].flat(3))]; if (a.length) { const g = merge(a); parts[s] = put(s === 'stone' || s === 'plain' ? weather(g) : g, T); } }
  for (const b of boards) put(b.geo, T);
  const L = k.materials(), glow = `vec2 q = kP.xz - vec2(${OX.toFixed(3)}, ${OZ.toFixed(3)}); float zf = q.x * ${SA.toFixed(5)} + q.y * ${CA.toFixed(5)}, xf = q.x * ${CA.toFixed(5)} - q.y * ${SA.toFixed(5)}, face = kN.x * ${SA.toFixed(5)} + kN.z * ${CA.toFixed(5)}, y = kP.y;
    f = step(zf, 9.5) * step(abs(xf), 104.5) * smoothstep(-16., -4., zf) * smoothstep(.2, 3., y) * (.1 + .3 * exp(-max(y - 2., 0.) * .1)) * (.35 + .65 * max(face, 0.));
    float tw = step(abs(abs(xf) - 11.), 6.2) * step(-3., zf); f = max(f, tw * smoothstep(19., 24., y) * (.14 + .2 * smoothstep(34., 46., y)) * (.5 + .5 * max(face, 0.))); f += step(abs(xf), 5.2) * step(3., zf) * step(zf, 8.) * step(y, 12.) * .28; f *= 1. - smoothstep(.6, 1., kN.y) * .7;`;
  const lit = ['stone', 'plain'].map(s => { const geo = parts[s]; delete parts[s]; return { geo, mat: terra(L[s], 'nhm-' + s, glow, s === 'stone') }; });
  return { parts, extra: [...lit, ...boards] };
}
