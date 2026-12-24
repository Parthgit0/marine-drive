// The Victoria and Albert Museum: Aston Webb's fronts to Cromwell Gardens and Exhibition Road, 1899-1909.
// The long front bends gently outwards, so it is built as straight stretches, each in its own frame (x to the right as
// seen from the street, +z out towards the viewer, wall face at z = 0) and then set on the real footprint.
const FRONT = [[-88.4, 73.3], [-75.3, 71.7], [-75.3, 70.8], [-43.8, 65.6], [-43.6, 66.2], [-29.9, 62.8], [-29.4, 56.6], [-3.1, 50.1], [-2.7, 51.2], [37.9, 40.2], [65.1, 31.2], [66.5, 34.3], [79.6, 28.9], [79.3, 27.7], [109, 15.8], [121.3, 10.9]];
const C0 = [(FRONT[8][0] + FRONT[9][0]) / 2, (FRONT[8][1] + FRONT[9][1]) / 2], TH = Math.atan2(FRONT[8][1] - FRONT[9][1], FRONT[9][0] - FRONT[8][0]);

export const meta = {
  id: 'victoria_albert_museum', name: 'Victoria and Albert Museum',
  about: 'Queen Victoria laid the foundation stone in 1899. Statues of British artists stand between the top windows of the long front.',
  kind: 'landmark',
  at: [51.4966, -0.1722],
  replaces: [35507, 35508, 35509, 41174],
};

/** A shared material with warm floodlights that come up after dark; glsl sets float f from kP (place) and kN (facing). */
const floodMats = {}; function flood(src, key, glsl) {
  if (floodMats[key]) return floodMats[key]; const m = src.clone(); m.name = key; m.customProgramCacheKey = () => key;
  m.onBeforeCompile = s => { src.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif (uNight > .02) { float f = 0.; ${glsl} totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .58) * f * uNight; }`); };
  return floodMats[key] = m;
}

export function build(k, detail) {
  const { box, cyl, lathe, plate, wallWith, prism, put, copy, merge, shade, hash, card, around, archPts, roof } = k;
  const far = detail > 0, PI = Math.PI;
  const P = { stone: [], plain: [], brick: [], roof: [], window: [], paint: [], glow: [], metal: [] };
  const S0 = 0xcfc8b8, S1 = 0xd8d2c5, S2 = 0xc3bcac, S3 = 0xaca595, B0 = 0x86503f, B1 = 0x7d4838, LEAD = 0x8b9296, SLATE = 0x5d646b, GLASS = 0x232c33;
  const tone = i => [S0, 0xd2cbbc, 0xcac3b3, 0xd5cec0][Math.floor(hash(i, 7) * 4)], red = i => [B0, B1, 0x8b5543, 0x824b3a][Math.floor(hash(i, 3) * 4)];
  // heights: plinth, first string, second string, cornice, parapet
  const Y0 = 1.5, Y1 = 7.3, Y2 = 13.2, Y3 = 20, YP = 21.5, BAY = 4.5;

  const strip = (g, ax = 2, lim = -2.9) => { if (g.index) g = g.toNonIndexed(); const N = g.attributes.normal.array, keep = []; for (let i = 0; i < N.length / 9; i++) { const a = i * 9, v = N[a + ax] + N[a + 3 + ax] + N[a + 6 + ax]; if (v > lim) keep.push(i); } if (keep.length === N.length / 9) return g; for (const n of Object.keys(g.attributes)) { const at = g.attributes[n], s = at.itemSize * 3, o = new Float32Array(keep.length * s); keep.forEach((i, j) => { for (let q = 0; q < s; q++) o[j * s + q] = at.array[i * s + q]; }); g.setAttribute(n, new k.THREE.BufferAttribute(o, at.itemSize)); } return g; };
  const front = o => { for (const s in o) o[s] = o[s].flat(4).map(g => strip(g, 2, -1.3)); return o; };   // for things nobody can walk behind
  const set = () => ({ stone: [], plain: [], brick: [], roof: [], window: [], paint: [], metal: [], glow: [] });
  const add = (dst, src, t) => { for (const s in src) { const l = [src[s]].flat(4); if (l.length) dst[s].push(...(t ? put(l, t) : l)); } };
  const dup = o => { const r = {}; for (const s in o) r[s] = copy([o[s]].flat(4)); return r; };
  const noTop = (g, s = 1) => { const N = g.attributes.normal.array; for (let i = 1; i < N.length; i += 3) N[i] *= -s; g = strip(g, 1); const M = g.attributes.normal.array; for (let i = 1; i < M.length; i += 3) M[i] *= -s; return g; };   // s = 1 drops tops, -1 drops undersides
  // a box whose back is against the wall; from afar the shallow ones are just their front
  const bx = (w, h, d, hex, x = 0, y = 0, z = 0) => far && d < .6 ? k.paint(new k.THREE.PlaneGeometry(w, h), hex, x, y, z + d / 2 + .02) : d <= .1 ? noTop(noTop(strip(box(w, h, d, hex, x, y, z))), -1) : strip(box(w, h, d, hex, x, y, z));
  const open4 = (w, h, hex, x, y, z) => lathe([[w * .707, 0], [w * .707, h]], hex, 4, 0, 0, 0).rotateY(PI / 4).translate(x, y - h / 2, z);   // a square post without ends
  const tubeOnly = (a, b, h, y, x = 0, z = 0, n = 5) => lathe([[b, 0], [a, h]], S1, n, x, y - h / 2, z);
  const bead = (r, hex, x, y, z, n = 7) => lathe([[0, -r], [r * .8, -r * .6], [r, 0], [r * .8, r * .6], [0, r]], hex, n, x, y, z);

  // ---------- windows. Base centre at 0,0, wall face at z=0. Stone mullions and transoms, leaded lights behind.
  const rawLight = (w, h, tops, transoms, z = far ? .05 : -.3) => {                          // a stone grid of lights filling w by h; tops: 'round' or 'flat'
    const n = Math.max(1, Math.round(w / .95)), m = .15, lw = (w - m * (n + 1)) / n, ys = [m, ...transoms, h], holes = [];
    if (far) { const g = []; for (let i = 1; i < n; i++) g.push(bx(m, h, .12, S1, -w / 2 + i * w / n, h / 2, z)); for (const y of transoms) g.push(bx(w, m, .12, S1, 0, y, z)); return g; }
    for (let i = 0; i < n; i++) for (let j = 0; j < ys.length - 1; j++) { const x = -w / 2 + m + lw / 2 + i * (lw + m), top = j === ys.length - 2, H = ys[j + 1] - ys[j] - m; holes.push(archPts(lw, H, top ? tops : 'flat', 5).map(([a, b]) => [a + x, b + ys[j]])); }
    return [strip(plate([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], .2, S1, holes)).translate(0, 0, z)];
  };
  const post = (h, r, hex, order, seg) => far ? open4(r * 1.7, h, hex, 0, h / 2, 0) : r > .25 ? k.column(h, r, hex, order, seg) : merge([lathe([[r * 1.5, 0], [r * 1.4, r], [r, r * 1.5], [r * .88, h - r * 2.6], [r * 1.1, h - r * 2.2], [r * 1.5, h - r * .4]], hex, 6), box(r * 3, r * .5, r * 3, hex, 0, h - r * .25)]);
  const pane = (w, h, z = far ? .06 : -.36) => shade(card(w, h, 0, h / 2, z), (x, y, zz, c) => c.set(GLASS));
  const surround = (w, h, hood = 1) => { const g = [bx(.2, h + .2, .12, S1, -w / 2 - .1, h / 2 + .1, .05), bx(.2, h + .2, .12, S1, w / 2 + .1, h / 2 + .1, .05), bx(w, .2, .12, S1, 0, h + .1, .05), bx(w + .7, .2, .36, S2, 0, -.1, .1)]; if (hood) g.push(bx(w + .7, .16, .34, S1, 0, h + .3, .15)); return g; };

  // ---------- a statue 2.4 m tall: coat or robe, head, arms, one of several stances
  const statue = (i, hex = 0xc9c2b2) => {
    if (far) return [lathe([[.36, 0], [.42, 1.6], [.16, 2.1], [0, 2.4]], hex, 4)];
    const a = hash(i, 11), g = [lathe([[.36, 0], [.3, .25], [.27, .7], [.31, 1.15], [.4, 1.6], [.37, 1.86], [.13, 1.99], [.12, 2.06]], hex, 7), bead(.18, hex, 0, 2.23, .03, 6), box(.14, .3, .2, hex, -.13, .13, .24), box(.14, .3, .2, hex, .14, .13, .2)];
    for (const s of [-1, 1]) { const up = s > 0 ? a > .45 : a < .25; g.push(k.rod([s * .37, 1.78, 0], [s * .47, 1.3, up ? .14 : .02], .11, hex, .09, 4), k.rod([s * .47, 1.3, up ? .14 : .02], up ? [s * .1, 1.42, .42] : [s * .36, .92, .22], .09, hex, .07, 4)); }
    if (a > .6) g.push(box(.3, .4, .1, hex, .06, 1.42, .46, -.3)); else if (a > .3) g.push(box(.62, 1.5, .1, hex, .02, .95, -.25)); return put(g, { rot: [0, (a - .5) * .7, 0] });
  };
  /** The niche between the top windows: corbel, figure, shell head, little gable. Base at Y2. */
  const niche = i => {
    const o = set(), y = Y2 + .15; o.plain.push(bx(1.42, 5.4, .16, tone(i), 0, y + 2.9, .08)); o.plain.push(...put(statue(i), { at: [0, y + 1.25, .5] }));
    if (far) { o.plain.push(bx(1.2, .4, .9, S1, 0, y + 1, .5), bx(1.3, .5, .9, S1, 0, y + 4.35, .5)); return o; }
    o.plain.push(put(plate(archPts(1.06, 3.05, 'round', 8), .02, 0x8b8474), { at: [0, y + 1.2, .165] }));
    o.plain.push(lathe([[.1, 0], [.22, .25], [.3, .5], [.54, .85], [.56, 1.1]], S1, 7, 0, y + .15, .42), bx(1.3, .16, .7, S1, 0, y + 1.17, .42));
    for (const s of [-1, 1]) o.plain.push(tubeOnly(.08, .1, 2.7, y + 2.6, s * .6, .4), bx(.26, .2, .5, S1, s * .6, y + 4.02, .3), lathe([[.1, 0], [.12, .15], [0, .7]], S1, 5, s * .6, y + 4.7, .42));
    o.plain.push(put(plate([[-.74, 0], [.74, 0], [.74, .16], [0, .95], [-.74, .16]], .66, S1, [archPts(.94, .5, 'round', 6)]), { at: [0, y + 4.1, .38] }), bead(.13, S1, 0, y + 5.15, .4, 6)); return front(o);
  };
  /** Stone stripes and a flat buttress on the pier between bays; statue above when st is a number. */
  const pier = (i, st) => {
    const o = set(); for (let c = 0; c < (far ? 0 : 5); c++) o.stone.push(bx(1.3, .3, .07, tone(i * 7 + c), 0, 2.35 + c * 1.02, .03)); for (let c = 0; c < (far ? 0 : 4); c++) o.stone.push(bx(1.3, .3, .07, tone(i * 5 + c), 0, Y1 + 1.35 + c * 1.12, .03));
    if (far) o.stone.push(bx(1.3, .8, .07, S0, 0, 4.4, .03), bx(1.3, .8, .07, S0, 0, 10.3, .03));
    o.stone.push(bx(.62, Y2 - 1.2, .22, tone(i), 0, (Y2 + 1.2) / 2, .1)); if (!far) o.plain.push(bx(.86, .32, .44, S1, 0, Y2 - .5, .2), bx(.8, .3, .36, S1, 0, Y1 - .35, .16));
    if (st !== undefined) add(o, niche(st)); else o.stone.push(bx(1.2, Y3 - Y2 - .4, .16, tone(i + 3), 0, (Y3 + Y2) / 2 - .1, .07));
    if (!far) o.plain.push(bx(.5, .5, .5, S1, 0, Y3 - .5, .22)); return o;
  };
  const W1 = { y: 2.3, w: 3.05, h: 4 }, W2 = { y: 8.2, w: 3.05, h: 3.9 }, W3 = { y: 14.1, w: 2.85, h: 4.75 };
  const winSet = (() => { const o = set(); for (const [q, tops, tr, hood] of [[W1, 'flat', [2.55], 1], [W2, 'round', [2.2], 1], [W3, 'round', [1.55, 3.05], 0]]) { o.window.push(pane(q.w, q.h).translate(0, q.y, 0)); o.plain.push(...put([...rawLight(q.w, q.h, tops, tr), ...surround(q.w, q.h, hood)], { at: [0, q.y, 0] })); if (!far && hood) o.plain.push(bx(.5, .55, .3, S2, 0, q.y + q.h + .16, .14)); } if (!far) o.stone.push(bx(3.2, .7, .1, S2, 0, Y2 - .55, .02), bx(3.2, .38, .08, S0, 0, 13.7, .03)); return front(o); })();
  const dirt = g => shade(g, (x, y, z, c) => c.multiplyScalar((y < 1.8 ? .84 : y > Y3 - .4 ? .88 : 1) * (z < -.2 ? .7 : 1)));
  const wallBay = (w, wins, i, H = Y3) => far ? k.paint(new k.THREE.PlaneGeometry(w, H), red(i), 0, H / 2, 0) : dirt(strip(put(wallWith(w, H, .5, red(i), wins.map(q => ({ x: q.x || 0, y: q.y, w: q.w, h: q.h, rise: q.rise || 'flat' }))), { at: [0, 0, -.25] })));
  /** Plinth, strings and cornice along a length; ends run on by e so that corners close. */
  const courses = (w, e = 0, y3 = Y3) => {
    const o = set(), L = w + e * 2; o.stone.push(bx(L, Y0, .5, S3, 0, Y0 / 2, 0)); o.plain.push(bx(L, .18, .62, S1, 0, Y0 + .05, .02), bx(L, .3, .5, S1, 0, Y1, .08), bx(L, .16, .7, S2, 0, Y1 + .22, .12), bx(L, .34, .56, S1, 0, Y2, .1), bx(L, .16, .8, S2, 0, Y2 + .24, .16));
    o.stone.push(bx(L, .75, .26, S0, 0, y3 - .4, .04)); o.plain.push(bx(L, .22, .8, S2, 0, y3 + .08, .2), bx(L, .24, 1.2, S1, 0, y3 + .3, .36)); if (!far) for (let i = 0, n = Math.round(L / .9); i < n; i++) o.plain.push(noTop(bx(.26, .2, .3, S1, (i + .5 - n / 2) * L / n, y3 - .1, .42))); return o;
  };
  /** Pierced parapet, with a pedestal and finial at every x in posts. */
  const parapet = (w, posts, y = Y3 + .42) => {
    const g = [bx(w, .2, .36, S2, 0, y + .1, 0), box(w, .2, .42, S1, 0, y + 1.2, 0)]; if (far) g.push(box(w, .9, .12, S3, 0, y + .65, 0)); else for (let i = 0, n = Math.round(w / .6); i < n; i++) { const x = (i + .5 - n / 2) * w / n; g.push(open4(.17, .92, S0, x, y + .65, 0)); }
    for (const x of posts) { g.push(box(.72, 1.4, .56, S0, x, y + .7, 0), box(.86, .14, .7, S1, x, y + 1.44, 0)); if (!far) g.push(lathe([[.16, 0], [.24, .2], [.13, .34], [.27, .66], [0, 1.25]], S1, 6, x, y + 1.5, 0)); } return g;
  };

  // ---------- one stretch of gallery: n bays, statues on the piers between them
  let sn = 0;
  function range(w, n, { statues = true, depth = 17 } = {}) {
    const o = set(), b = w / n, id = sn += 10;
    for (let i = 0; i < n; i++) { const x = (i + .5 - n / 2) * b; o.brick.push(wallBay(b, [W1, W2, W3], id + i).translate(x, 0, 0)); add(o, dup(winSet), { at: [x, 0, 0] }); }
    for (let i = 0; i <= n; i++) add(o, pier(id + i, statues && i > 0 && i < n ? id + i : undefined), { at: [(i - n / 2) * b, 0, 0] });
    add(o, courses(w)); o.plain.push(...parapet(w, Array.from({ length: n + 1 }, (_, i) => (i - n / 2) * b * .995)));
    o.brick.push(box(w, Y3 + .2, depth - .5, B1, 0, Y3 / 2 + .1, -depth / 2 - .3)); o.roof.push(roof(w + 1, depth - 3, 4.2, SLATE).translate(0, Y3 + .2, -depth / 2 - .6)); if (!far) o.roof.push(shade(put(card(w - 3, 3.6), { at: [0, Y3 + 2.35, -4.82], rot: [-1.03, 0, 0] }), (x, y, z, c) => c.set(0x7d8a92))); return o;
  }

  // ---------- pavilions with lead domes
  const flat = g => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g; };
  const turret = (r, y0, y1, id = 0) => {                                          // octagonal stair turret with an open stone cupola
    if (far) return [lathe([[r, y0], [r, y1], [r * 1.2, y1 + .2], [r * .8, y1 + .5], [r * .8, y1 + 2], [r, y1 + 2.3], [r * .5, y1 + 3.3], [0, y1 + 4.2]], S0, 6)];
    const band = y => put(flat(lathe([[r, -.22], [r * 1.14, -.14], [r * 1.14, .14], [r, .22]], S1, 8)), { at: [0, y, 0] }), g = [flat(lathe([[r, y0], [r, y1]], tone(id), 8)), ...(r > 1.05 ? around(8, r * .925, () => bx(.1, y1 - y0 - 1, .08, S1, 0, (y0 + y1) / 2 + .4, .02)) : []), cyl(r * 1.22, r * 1.12, .35, S1, 8, 0, y1 + .1, 0)];
    g.push(lathe([[r * .62, 0], [r * .62, 1.9]], 0x8f8878, 6, 0, y1 + .25, 0)); g.push(...around(8, r * .84, () => tubeOnly(.1, .12, 1.9, y1 + 1.2, 0, 0, 4), PI / 8)); g.push(cyl(r * 1.1, r * 1.1, .28, S1, 8, 0, y1 + 2.28, 0), lathe([[r * 1.02, 0], [r * .92, .45], [r * .55, .95], [r * .22, 1.3], [.16, 1.6], [.24, 1.75], [0, 2.4]], S2, 8, 0, y1 + 2.4, 0)); for (const y of [Y1, Y2, Y3]) if (y > y0 && y < y1) g.push(band(y)); return g;
  };
  const PH = 23.6;
  function pavFace(w, id) {                                                        // one side of a pavilion, w wide between the turrets' centres
    const o = set(), big = { y: 14, w: 6.2, h: 7.6, rise: 'round' }, a = { x: -2.5, y: 2.3, w: 1.95, h: 4 }, bb = { x: 2.5, y: 2.3, w: 1.95, h: 4 }, m = { x: 0, y: 2.3, w: 1.95, h: 4 }, c = { y: 8.2, w: 6.2, h: 3.9 };
    o.brick.push(wallBay(w, [a, m, bb, c, big], id, PH));
    for (const q of [a, m, bb]) { o.window.push(pane(q.w, q.h).translate(q.x, q.y, 0)); o.plain.push(...put([...rawLight(q.w, q.h, 'flat', [2.55]), ...surround(q.w, q.h, 1)], { at: [q.x, q.y, 0] })); }
    o.window.push(pane(c.w, c.h).translate(0, c.y, 0)); o.plain.push(...put([...rawLight(c.w, c.h, 'round', [2.2]), ...surround(c.w, c.h, 1)], { at: [0, c.y, 0] }));
    // the big arched window: a stone screen of round-headed lights under a half-round head
    const R = big.w / 2, sp = big.h - R; o.window.push(shade(put(plate(archPts(big.w, big.h, 'round', 12), .02, GLASS), { at: [0, big.y, far ? .05 : -.4] }), () => {}));
    const lw = .98, hs = []; for (let i = 0; i < 5; i++) { const x = (i - 2) * 1.2; hs.push(archPts(lw, 2, 'flat').map(([p, q]) => [p + x, q + .15])); hs.push(archPts(lw, 2.1, 'round', 6).map(([p, q]) => [p + x, q + 2.35])); } for (const i of [-1, 0, 1]) hs.push(archPts(1.15, i ? 1.35 : 2.35, 'round', 6).map(([p, q]) => [p + i * 1.55, q + 4.75]));
    if (far) o.plain.push(bx(big.w, .2, .2, S1, 0, big.y + sp, .02), bx(.2, big.h - .1, .2, S1, -1, big.y + big.h / 2 - .1, .02), bx(.2, big.h - .1, .2, S1, 1, big.y + big.h / 2 - .1, .02)); else o.plain.push(strip(put(plate(archPts(big.w, big.h, 'round', 12), .22, S1, hs), { at: [0, big.y, -.26] })));
    const ring = (r0, r1, d, z, hex) => strip(put(plate([...archPts(r1 * 2, sp + r1, 'round', far ? 8 : 12).slice(2), [-r1, 0], [-r0, 0], ...archPts(r0 * 2, sp + r0, 'round', far ? 8 : 12).slice(2).reverse(), [r0, 0], [r1, 0]], d, hex), { at: [0, big.y, z] }));
    o.plain.push(ring(R - .02, R + .42, .3, .1, S1), ring(R + .4, R + .62, .46, .16, S2), bx(.7, 1, .7, S1, 0, big.y + big.h + .35, .3));
    for (const s of [-1, 1]) { for (let i = 0; i < (far ? 4 : 11); i++) { const y = far ? 4 + i * 5.4 : 2.2 + i * 2.02; o.stone.push(bx(1.25, far ? 1 : .5, .08, tone(id + i), s * (w / 2 - 1.6), y, .03)); } if (!far) add(o, { plain: statue(id + s + 40) }, { at: [s * 4.55, 15.4, .5] }); o.plain.push(bx(1.1, .35, .8, S1, s * 4.55, 15.22, .4)); if (!far) o.plain.push(bx(1.15, .4, .8, S1, s * 4.55, 18.3, .4), lathe([[.45, 0], [.3, .5], [0, 1.1]], S1, 6, s * 4.55, 18.5, .42)); }
    add(o, courses(w, 0, PH)); o.plain.push(...parapet(w - 2, [-w / 4, w / 4], PH + .42));
    o.plain.push(put(plate([[-2.7, 0], [2.7, 0], [2.7, 1.3], [1.5, 1.6], [1.3, 2.7], [0, 3.7], [-1.3, 2.7], [-1.5, 1.6], [-2.7, 1.3]], .6, S0), { at: [0, PH + .4, .05] }), bx(5.8, .2, .9, S1, 0, PH + 1.75, .05), put(cyl(.62, .62, .2, S1, 12), { at: [0, PH + 2.5, .36], rot: [PI / 2, 0, 0] }), put(cyl(.44, .44, .22, 0x6d685c, 12), { at: [0, PH + 2.5, .37], rot: [PI / 2, 0, 0] }), bead(.24, S1, 0, PH + 4.3, .05)); return front(o);
  }
  function dome(R, y) {                                                            // eight-sided lead dome on a stone drum, with a lantern
    const o = set(), n = 8, f = PI / 8, H = R * 1.12; o.stone.push(put(cyl(R * 1.02, R * 1.02, 3, S0, n), { at: [0, y + 1.5, 0], rot: [0, f, 0] })); o.plain.push(put(cyl(R * 1.12, R * 1.06, .4, S1, n), { at: [0, y + 3.1, 0], rot: [0, f, 0] }));
    if (!far) { const ap = R * 1.02 * Math.cos(f); o.window.push(...around(n, ap + .02, () => shade(put(plate(archPts(1.3, 1.7, 'round', 6), .02, GLASS), { at: [0, y + .9, 0] }), () => {}))); o.plain.push(...around(n, ap + .06, () => [bx(.18, 1.9, .2, S1, -.75, y + 1.8, 0), bx(.18, 1.9, .2, S1, .75, y + 1.8, 0), bx(1.9, .18, .3, S1, 0, y + 2.75, .04)])); }
    const prof = Array.from({ length: far ? 5 : 6 }, (_, i, a) => { const t = i / ((far ? 5 : 6) - 1) * 1.4; return [Math.cos(t) * R * 1.03, Math.sin(t) * H]; }), sh = lathe(prof, LEAD, n); flat(sh); o.roof.push(put(sh, { at: [0, y + 3.3, 0], rot: [0, f, 0] }));
    if (!far) for (let j = 0; j < n; j++) { const a = f + j * PI / 4; for (let i = 0; i < prof.length - 1; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; o.roof.push(k.rod([Math.sin(a) * r0, y + 3.3 + y0, Math.cos(a) * r0], [Math.sin(a) * r1, y + 3.3 + y1, Math.cos(a) * r1], .13, 0x9aa1a4, .13, 3)); } }
    const t = y + 3.3 + H * .97; o.plain.push(cyl(1.15, 1.35, .4, S1, 8, 0, t + .15, 0), ...(far ? [cyl(.7, .7, 2, S2, 6, 0, t + 1.3, 0)] : around(8, .85, () => tubeOnly(.11, .12, 2, t + 1.35))), cyl(1.12, 1.12, .25, S1, 8, 0, t + 2.45, 0)); o.roof.push(lathe([[1.05, 0], [.9, .5], [.4, 1], [.12, 1.4], [.1, 1.9], [.22, 2.1], [0, 2.9]], LEAD, 8, 0, t + 2.55, 0)); return o;
  }
  function pavilion(w, d, sides, id) {                                             // front face at z=0; sides: [left, right] get the full face too, other sides are plain
    const o = set(); add(o, pavFace(w, id)); o.brick.push(box(w - 1.2, PH + .3, d - 1.2, B1, 0, PH / 2 + .15, -d / 2));
    sides.forEach((full, i) => { const s = i ? 1 : -1, t = { at: [s * w / 2, 0, -d / 2], rot: [0, s * PI / 2, 0] }; if (full) add(o, pavFace(d, id + 3 + i), t); else { const q = set(); q.brick.push(bx(d, PH, .4, red(id + i), 0, PH / 2, -.2)); add(q, courses(d, 0, PH)); q.plain.push(...parapet(d - 2, [-d / 4, d / 4], PH + .42)); if (!far) for (let c = 0; c < 10; c++) q.stone.push(bx(d, .3, .06, tone(c), 0, 2.4 + c * 2.1, .02)); add(o, q, t); } });
    { const q = set(); q.plain.push(bx(w, .24, 1.2, S1, 0, PH + .3, .2), ...parapet(w - 2, [], PH + .42)); add(o, q, { at: [0, 0, -d + .4], rot: [0, PI, 0] }); }
    for (const x of [-1, 1]) for (const z of [0, 1]) o.stone.push(...put(turret(1.12, 0, PH + 1.6, id + x + z), { at: [x * (w / 2 - .25), 0, z ? -d + .5 : -.25] }));
    add(o, dome(4.7, PH + .3), { at: [0, 0, -d / 2] }); return o;
  }

  // ---------- the entrance and the crowned lantern. Frame: x along the front, z = 0 on the wall line, 42 m wide
  function centre() {
    const o = set(), W = 42.06, side = 11.3, GZ = 1.5;
    for (const s of [-1, 1]) {                                                    // two bays of brick each side, with the King and the Queen
      const q = set(), H = Y3 + 2.2; for (const i of [-1, 1]) { q.brick.push(wallBay(side / 2, [W1, W2, W3], 200 + i + s * 3, H).translate(i * side / 4, 0, 0)); add(q, dup(winSet), { at: [i * side / 4, 0, 0] }); }
      add(q, pier(210 + s, 210 + s)); for (const e of [-1, 1]) add(q, pier(214 + e + s, undefined), { at: [e * (side / 2 - .4), 0, 0] }); add(q, courses(side, 0, H)); q.plain.push(...parapet(side, [-side / 2 + .4, 0, side / 2 - .4], H + .42)); q.brick.push(box(side, H + .2, 17, B1, 0, H / 2 + .1, -9.1)); add(o, q, { at: [s * (W / 2 - side / 2), 0, 0] });
    }
    // portal block, 19.5 m wide, all stone: a deep round arch within arches
    const PW = 19.4, AH = 27.2, R = 5.3, SP = 9.2; const hole = archPts(R * 2, SP + R, 'round', far ? 10 : 22);
    o.stone.push(shade(strip(put(plate([[-PW / 2, 0], [PW / 2, 0], [PW / 2, AH - 4.4], [6.2, AH - 4.4], [5.4, AH - 1.6], [2.6, AH], [0, AH + 1.9], [-2.6, AH], [-5.4, AH - 1.6], [-6.2, AH - 4.4], [-PW / 2, AH - 4.4]], 1, S0, [hole, ...(far ? [] : [-1, 1].map(s => archPts(1.7, 4.2, 'round', 8).map(([x, y]) => [x + s * 7.1, y + 3.2])))]), { at: [0, 0, GZ - .5] })), (x, y, z, c) => c.multiplyScalar(y < 1 ? .85 : 1)));
    o.stone.push(box(PW, 22, 15, S3, 0, 11, -10.6)); for (const s of [-1, 1]) o.stone.push(box(3.6, SP + R + 6, 4.6, S2, s * (PW / 2 - 1.75), (SP + R + 6) / 2, -1.4));
    const arc = (r0, r1, d, z, hex, y0 = 0, n = far ? 9 : 18) => strip(put(plate([...archPts(r1 * 2, SP + r1, 'round', n).slice(2), [-r1, y0], [-r0, y0], ...archPts(r0 * 2, SP + r0, 'round', n).slice(2).reverse(), [r0, y0], [r1, y0]], d, hex), { at: [0, 0, z] }));
    const orders = far ? 2 : 5; for (let i = 0; i < orders; i++) { const st = 1.75 / orders, r1 = R + .02 - i * st, z = GZ - .75 - i * (3 / orders); o.plain.push(arc(r1 - st, r1 + .05, 3 / orders + .02, z, [S1, S2, S0, S2, S1][i])); if (!far) { for (const s of [-1, 1]) o.plain.push(put(post(SP - 1.3, .13, S1, 'corinthian', 8), { at: [s * (r1 - .06), 1.1, z + .36] })); } }
    if (!far) for (let i = 0; i < 26; i++) { const a = (i + .5) / 26 * PI, r = R - .02; o.plain.push(put(box(.34, .34, .16, S1), { at: [Math.cos(a) * r * 1.075, SP + Math.sin(a) * r * 1.075, GZ + .06], rot: [0, 0, a] })); }
    o.plain.push(arc(R + .62, R + .95, .5, GZ + .12, S1, SP - .5), arc(R + .06, R + .62, .14, GZ + .03, 0xc7c0b0, SP));
    // the back of the porch: twin doors, a pier with Prince Albert, two smaller arches on thin columns, a lit window above
    const bz = GZ - 3.95, r = 3.55, T = archPts(r * 2 + .1, SP + r, 'round', far ? 8 : 18), dw = 2.35;
    o.stone.push(strip(put(plate(T, .3, S0, [-1, 1].map(s => archPts(dw, 4.6, 'flat').map(([x, y]) => [x + s * 1.75, y + 1]))), { at: [0, 0, bz] }))); for (const s of [-1, 1]) {
      const x = s * 1.75; o.window.push(shade(card(dw, 4.6, x, 3.3, bz - .3), (a, b, c, q) => q.set(0x2c2f2e))); for (const e of [-1, 0, 1]) o.paint.push(box(e ? .16 : .24, 4.6, .12, 0x3b2a1c, x + e * (dw / 2 - .08), 3.3, bz - .2)); for (const y of [1.45, 2.4, 4.2, 5.5]) o.paint.push(box(dw, y < 2 ? .9 : .16, .1, 0x43301f, x, y, bz - .2));
      o.plain.push(arcAt(x, 5.75, 1.3, 1.62, bz + .3, .35), arcAt(x, 5.75, 1.02, 1.3, bz + .24, .2), put(plate(archPts(2.1, 1.05, 'round', 8), .1, S2), { at: [x, 5.75, bz + .16] })); if (!far) o.plain.push(put(plate(archPts(1.1, .75, 'round', 6), .16, S1), { at: [x, 5.8, bz + .2] }));
      for (const e of [-1, 1]) o.plain.push(put(post(4.7, .14, S1, 'corinthian', far ? 4 : 7), { at: [x + e * 1.45, 1, bz + .36] }));
    }
    o.plain.push(box(.95, 5, .5, S1, 0, 3.5, bz + .15), box(1.3, .3, .9, S1, 0, 7.1, bz + .4), ...put(statue(300), { at: [0, 7.25, bz + .5] }), box(6.9, .3, .4, S1, 0, 5.75, bz + .2)); if (!far) { for (let i = 0; i < 9; i++) o.plain.push(box(.6, .8, .12, S1, (i - 4) * .72, 10.35 - Math.abs(i - 4) * .06, bz + .2)); o.plain.push(box(6.8, .16, .3, S1, 0, 9.8, bz + .2), box(1.7, .3, .8, S1, 0, 9.65, bz + .45)); }
    // steps, and the two foundation stones beside the arch
    for (let i = 0; i < 6; i++) o.stone.push(box(R * 2 + (i < 3 ? 3.4 - i * .7 : -.3), .17, 4.8 - i * .42 + (i < 3 ? 1.4 : 0), i % 2 ? S2 : S3, 0, .085 + i * .17, GZ - 2 - i * .2 + (i < 3 ? .7 : 0)));
    for (const s of [-1, 1]) { o.plain.push(box(1.2, .8, .08, 0xbab3a3, s * 7.1, 1.9, GZ + .03)); if (!far) { o.plain.push(put(plate(archPts(1.7, 4.2, 'round', 8), .1, 0x958e7f), { at: [s * 7.1, 3.2, GZ - .75] }), box(1.9, .3, .9, S1, s * 7.1, 3.1, GZ + .1), ...put(statue(305 + s), { at: [s * 7.1, 3.25, GZ - .1], scale: 1.12 }), box(2.3, .22, .5, S1, s * 7.1, 7.75, GZ + .15)); } }
    if (!far) { for (const s of [-1, 1]) { o.plain.push(bx(2.4, .3, .5, S1, s * 7.3, 9.6, GZ + .1), bx(2.1, 4.9, .12, S2, s * 7.1, 12.6, GZ + .03), bx(1.6, 4.4, .2, S1, s * 7.1, 12.6, GZ + .03)); o.plain.push(put(plate([[-.55, .5], [0, 0], [.55, .5], [.6, 1.6], [-.6, 1.6]], .2, S0), { at: [s * 7.1, 11.6, GZ + .16] }), put(plate([[0, 0], [1.9, .1], [1.9, 2.6], [1.3, 1.9], [.6, .9]], .14, S2), { at: [s * 3.75, 13.1, GZ + .05], scale: [s, 1, 1] })); }
      for (let i = 0; i < 24; i++) o.plain.push(noTop(bx(.34, .3, .34, S1, (i - 11.5) * .74, 15.76, GZ + .15))); o.plain.push(bx(12, .22, .5, S1, 0, 24, GZ + .05)); for (const x of [-4.4, -3.1, 3.1, 4.4]) o.plain.push(bx(.9, .72, .12, S2, x, 23.45, GZ + .03)); for (const s of [-1, 1]) o.plain.push(lathe([[.2, 0], [.3, .3], [.16, .5], [.3, .9], [0, 1.7]], S1, 7, s * 5.7, AH - 4, GZ - .4), lathe([[.18, 0], [.26, .3], [.14, .45], [.26, .8], [0, 1.5]], S1, 7, s * 2.9, AH, GZ - .4)); }
    // attic over the arch: inscription band, Queen Victoria under a canopy between St George and St Michael, small arcade
    o.plain.push(bx(PW - 1.2, .3, .7, S1, 0, 16.05, GZ + .15), bx(PW - 2.6, .85, .18, 0xc9c1b0, 0, 16.65, GZ + .04), bx(PW - 1.2, .24, .6, S1, 0, 17.2, GZ + .12)); const at = [...(far ? [-4.4, 4.4] : [-5.3, -3.6, 3.6, 5.3])]; for (const x of at) { o.window.push(shade(put(plate(archPts(1.15, 3.7, 'round', 6), .02, GLASS), { at: [x, 17.7, GZ + .02] }), () => {})); if (!far) for (const e of [-1, 1]) o.plain.push(put(post(3.1, .11, S1, 'corinthian', 6), { at: [x + e * .78, 17.5, GZ + .16] })); if (!far) o.plain.push(arcAt(x, 20.6, .6, .86, GZ + .12, .25)); }
    o.plain.push(put(plate(archPts(2.5, 5.2, 'round', 10), .12, 0x8d8676), { at: [0, 17.4, GZ + .02] }), arcAt(0, 21.35, 1.25, 1.62, GZ + .3, .7), bx(2.9, .4, 1.3, S1, 0, 17.35, GZ + .5), ...put(statue(303, S1), { at: [0, 17.55, GZ + .6], scale: 1.3 }), bx(PW - 6, .3, .7, S1, 0, 22.9, GZ + .15)); for (const s of [-1, 1]) { o.plain.push(put(post(3.8, .2, S1, 'corinthian', far ? 4 : 7), { at: [s * 1.5, 17.4, GZ + .55] }), ...put(statue(310 + s), { at: [s * 2.45, 17.4, GZ + .5], scale: .9 })); }
    if (!far) o.plain.push(put(cyl(1.05, 1.05, .3, S1, 16), { at: [0, 25, GZ + .1], rot: [PI / 2, 0, 0] }), put(cyl(.75, .75, .34, 0x77715f, 16), { at: [0, 25, GZ + .1], rot: [PI / 2, 0, 0] })); o.plain.push(...put(statue(320, S1), { at: [0, AH + 1.8, GZ - .5], scale: .9 }));
    for (const s of [-1, 1]) { o.plain.push(bx(3.2, .3, .9, S1, s * 7.9, AH - 4.3, GZ - .1)); o.stone.push(...put(turret(1.5, 0, AH - 2.2, 330 + s), { at: [s * (PW / 2 - .2), 0, GZ - .6] })); if (!far) for (const y of [4.2, 10.4, 16.1]) o.plain.push(put(cyl(1.68, 1.68, .3, S1, 8), { at: [s * (PW / 2 - .2), y, GZ - .6] })); }
    add(o, lantern(), { at: [0, 0, -8.6] });
    // bronze lamp standards either side of the steps
    if (!far) for (const s of [-1, 1]) { o.metal.push(lathe([[.42, 0], [.4, .3], [.16, .6], [.1, 1.2], [.085, 3], [.16, 3.2]], 0x3a3730, 8, s * 7.4, 0, GZ + 3)); o.glow.push(bead(.3, 0xffe2b0, s * 7.4, 3.55, GZ + 3, 8)); }
    return o;
  }
  function arcAt(x, y, r0, r1, z, d, n = far ? 5 : 10) { const out = [], inn = []; for (let i = 0; i <= n; i++) { const a = i / n * PI; out.push([x + Math.cos(a) * r1, y + Math.sin(a) * r1]); inn.push([x + Math.cos(a) * r0, y + Math.sin(a) * r0]); } return strip(put(plate([...out, ...inn.reverse()], d, S1), { at: [0, 0, z] })); }
  /** Three eight-sided stages, then flying ribs that meet under a small open lantern, with Fame on the top (56 m). */
  function lantern() {
    const o = set(), f = PI / 8, oct = (r0, r1, y0, y1, hex) => put(cyl(r1, r0, y1 - y0, hex, 8), { at: [0, (y0 + y1) / 2, 0], rot: [0, f, 0] }), ca = Math.cos(f);
    o.brick.push(box(15.4, 6, 15.4, B0, 0, 23.6, 0)); o.plain.push(box(16, .5, 16, S1, 0, 26.6, 0)); for (const x of [-1, 1]) for (const z of [-1, 1]) o.stone.push(...put(turret(1, 22, 28, x + z), { at: [x * 7.2, 0, z * 7.2] }));
    const stage = (R, y0, y1, ww, wh, wy, n) => {                                  // one octagon with n arched lights a side, corner buttresses, cornice
      const ap = R * ca, fw = 2 * R * Math.sin(f); o.brick.push(oct(R - .3, R - .3, y0, y1, B0)); o.plain.push(oct(R + .25, R + .1, y0, y0 + .5, S1), oct(R + .1, R + .55, y1 - .6, y1 - .2, S2), oct(R + .65, R + .65, y1 - .2, y1 + .1, S1));
      o.stone.push(...around(8, ap - .3, () => strip(put(plate([[-fw / 2, y0], [fw / 2, y0], [fw / 2, y1 - .4], [-fw / 2, y1 - .4]], .5, S0, Array.from({ length: n }, (_, i) => archPts(ww, wh, 'round', far ? 4 : 8).map(([x, y]) => [x + (i - (n - 1) / 2) * (ww + .4), y + wy]))), { at: [0, 0, .1] })))); o.window.push(...around(8, ap - .24, () => shade(card(fw - .7, wh + .3, 0, wy + wh / 2, 0), (x, y, z, c) => c.set(GLASS))));
      o.stone.push(...around(8, R - .05, i => [box(.85, y1 - y0, .9, tone(i), 0, (y0 + y1) / 2, 0)], f)); if (!far) { o.plain.push(...around(8, R + .05, () => [box(1.05, .3, 1.1, S1, 0, y0 + (y1 - y0) * .55, 0)], f)); o.brick.push(...around(8, ap + .01, () => [bx(fw - 1, .5, .1, B0, 0, wy + wh + .55, 0)])); }
    };
    stage(7.1, 26.8, 32.6, 1.05, 3.3, 27.9, 3); stage(6.2, 32.7, 39.6, 1.5, 4.9, 33.6, 2);
    o.stone.push(...around(8, 6.35, i => far ? [k.spire(.45, 39.6, 44, S1, 4)] : [box(.95, 2, .95, tone(i), 0, 40.6, 0), box(1.15, .2, 1.15, S1, 0, 41.6, 0), k.spire(.42, 41.7, 44.6, S1, 4), bead(.2, S1, 0, 44.6, 0, 6)], f));
    if (!far) o.plain.push(...around(8, 6 * ca, () => { const g = [box(4, .2, .3, S1, 0, 40.85, 0)]; for (let i = 0; i < 7; i++) g.push(box(.16, 1.1, .16, S0, (i - 3) * .5, 40.2, 0)); return g; }));
    // the crown
    const n = far ? 6 : 14, OUT = [], IN = [], q = t => [5.75 - 4.55 * (1 - Math.cos(t * PI / 2)), 39.7 + 9.1 * Math.sin(t * PI / 2)]; for (let i = 0; i <= n; i++) { const [a, b] = q(i / n), [c, d] = q(Math.min(1, i / n)); OUT.push([a + .35, b + .3 * i / n]); IN.push([Math.max(.7, c - .55), d - .95 * i / n]); }
    const rib = strip(put(plate([...OUT, ...IN.reverse()], .55, S1), {}), 1); o.stone.push(...around(8, 0, () => put(rib.clone(), { rot: [0, -PI / 2, 0] }), f));
    if (!far) o.plain.push(...around(8, 0, () => [3, 6, 9, 12].map(i => { const [a, b] = q(i / n); return bead(.2, S1, 0, b + .3 * i / n + .2, a + .5, 5); }), f));
    o.plain.push(cyl(1.75, 1.4, .8, S1, 8, 0, 48.9, 0), cyl(1.95, 1.95, .2, S2, 8, 0, 49.35, 0), ...(far ? [cyl(.8, .9, 2.6, S0, 8, 0, 50.7, 0)] : [cyl(.45, .45, 2.4, S3, 6, 0, 50.6, 0), ...around(8, 1.2, () => cyl(.13, .15, 2.4, S1, 6, 0, 50.6, 0), f)]), cyl(1.6, 1.5, .3, S1, 8, 0, 51.95, 0), lathe([[1.4, 0], [1.25, .5], [.7, 1.05], [.45, 1.3], [.5, 1.5]], S0, 8, 0, 52.1, 0));
    o.plain.push(...put(statue(400, S1), { at: [0, 53.5, 0] })); if (!far) for (const s of [-1, 1]) o.plain.push(put(plate([[0, 0], [.25, .1], [.75, 1], [.6, 1.25], [.1, .7]], .07, S1), { at: [s * .12, 54.7, -.2], scale: [s, 1, 1] })); return o;
  }

  // ---------- set the stretches on the map
  const G = set(), seg = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1]; return { w: Math.hypot(dx, dz), t: { at: [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], rot: [0, Math.atan2(-dz, dx), 0] } }; };
  const lay = (i, j, f) => { const s = seg(FRONT[i], FRONT[j]); add(G, f(s.w), s.t); };
  lay(0, 1, w => pavilion(w, 13.2, [true, false], 500)); lay(2, 3, w => range(w, 7)); lay(4, 5, w => pavilion(w, 13.2, [false, false], 520)); lay(6, 7, w => range(w, 6)); lay(8, 9, () => centre()); lay(9, 10, w => range(w, 6)); lay(11, 12, w => pavilion(w, 13.2, [false, false], 540)); lay(13, 14, w => range(w, 7)); lay(14, 15, w => pavilion(w, 12.4, [false, true], 560));
  // Exhibition Road: two groups of five craftsmen, a plain link between, and a pavilion at the far end
  const EX = [[-98, -12.2], [-96.4, .9], [-93.45, 27.6], [-93.05, 31.1], [-90.05, 58.1], [-89.85, 60]];
  { let s = seg(EX[0], EX[1]); add(G, pavilion(s.w, 13.2, [true, false], 580), s.t); s = seg(EX[1], EX[2]); add(G, range(s.w, 6, { depth: 15 }), s.t); s = seg(EX[3], EX[4]); add(G, range(s.w, 6, { depth: 15 }), s.t); for (const [a, b] of [[EX[2], EX[3]], [EX[4], EX[5]]]) { s = seg(a, b); const q = set(); q.brick.push(box(s.w, Y3, 8, B0, 0, Y3 / 2, -4)); add(q, courses(s.w)); q.plain.push(...parapet(s.w, [])); add(G, q, s.t); } }

  // ---------- behind the fronts: the older galleries round the garden, top-lit roofs, the Henry Cole wing and the stone screen
  const BACK = [[-80, 62], [-30, 45], [15, 33], [60, 20], [106, 2], [108.1, -6.8], [110.4, -18.3], [55.6, -138.3], [51.8, -136.6], [49.5, -142.5], [40.5, -138.4], [39.3, -141.5], [33.2, -138.7], [31.3, -142.5], [4.9, -138.4], [-11, -132.6], [-20.6, -129.6], [-74.2, -113.3], [-69.7, -88.9], [-61.9, -51.7], [-56.3, -22.7], [-86, -13]];
  const GARDEN = [[-14, -46], [38, -60], [51, -14], [-1, 0]]; G.brick.push(prism(BACK, 0, 14.6, 0x96604a, [GARDEN])); G.plain.push(prism(BACK.map(([x, z]) => [x * .999, z * .999]), 14.6, 15.1, S3, [GARDEN])); G.plain.push(prism(GARDEN, 0, .06, 0x77805a));
  { const e = [[110.4, -18.3], [55.6, -138.3]], s = seg(e[0], e[1]), n = far ? 11 : 22, o = set(); o.plain.push(bx(s.w, .5, .3, 0xc2a684, 0, 7.4, .1), bx(s.w, .7, .5, 0xc2a684, 0, 14.3, .15), bx(s.w, 1, .3, S3, 0, .5, .1)); for (let i = 0; i < n; i++) for (const y of [2, 8.6]) { const x = (i + .5 - n / 2) * s.w / n; o.window.push(put(plate(archPts(2, 4.2, 'round', 6), .04, GLASS), { at: [x, y, .06] })); if (!far) o.plain.push(arcAt(x, y + 3.2, 1, 1.35, .1, .2, 6), bx(2.5, .2, .4, S2, x, y - .1, .12), bx(.12, 4.1, .1, S1, x, y + 2, .08)); } add(G, o, s.t); }
  const sheds = [[-45, 10, 60, 12], [-45, -12, 40, 12], [-40, -75, 44, 13], [-45, -98, 40, 13], [8, -85, 34, 14], [8, -112, 46, 14], [66, -45, 13, 60], [84, -40, 13, 60], [44, -98, 26, 14], [70, 0, 30, 12]];
  for (const [x, z, w, d] of sheds) { const lay2 = d > w, g = roof(Math.max(w, d), Math.min(w, d), 3.6, SLATE, 'hip').translate(0, 15.1, 0); G.roof.push(put(g, { at: [x, 0, z], rot: [0, (lay2 ? PI / 2 : 0) + .28, 0] })); }
  { // Henry Cole wing: red brick and buff terracotta, five tiers of round-headed windows under an open arcade
    const HC = [[-108.5, -90.2], [-109.7, -99.3], [-108.4, -106.2], [-84.5, -109.4], [-81.5, -87.1], [-69.7, -88.9], [-64, -58], [-72.2, -45.8], [-73.4, -52.4], [-102.8, -48.9], [-104.9, -58.9]]; G.brick.push(prism(HC, 0, 26, 0x86503f)); G.roof.push(prism(HC.map(([x, z]) => [-88 + (x + 88) * .93, -76 + (z + 76) * .93]), 26, 27.6, SLATE));
    const TC = 0xb79b7a, tcFace = (a, b, n) => { const s = seg(a, b), o = set(), bw = s.w / n; for (const y of [.5, 5.4, 10.3, 15.2, 20.1, 25.6]) o.plain.push(bx(s.w, y < 1 ? 1 : .5, .5, y > 25 ? 0xc0a684 : TC, 0, y, .1)); for (let i = 0; i <= n; i++) o.plain.push(bx(.55, 25.6, .34, TC, (i - n / 2) * bw * .985, 12.8, .12)); for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const x = (i + .5 - n / 2) * bw, y = 1.2 + j * 4.9; if (j === 4) { for (const e of [-1, 1]) o.window.push(put(plate(archPts(bw * .3, 3.4, 'round', far ? 3 : 6), .04, GLASS), { at: [x + e * bw * .19, y + .2, .05] })); } else { o.window.push(put(plate(archPts(bw * .46, 3.5, 'round', far ? 3 : 6), .04, GLASS), { at: [x, y, .05] })); if (!far) { o.plain.push(put(arcAt(0, 0, bw * .23, bw * .3, 0, .22, 6), { at: [x, y + 3.5 - bw * .23, .12] }), bx(bw * .62, .16, .34, TC, x, y - .1, .12), bx(.1, 3.4, .1, 0xd8d0c0, x, y + 1.7, .1)); } } } o.plain.push(bx(s.w + .6, .35, 1.1, 0xc0a684, 0, 26.1, .4)); add(G, o, s.t); };
    tcFace([-108.55, -90.2], [-104.95, -58.9], far ? 4 : 7); tcFace([-109.75, -99.3], [-108.55, -90.2], 2); tcFace([-104.95, -58.9], [-102.85, -48.9], 2);
    const s = seg([-103.3, -48.2], [-98.2, -12.8]), o = set(), n = 11, bw = s.w / n; o.stone.push(box(s.w, .5, 1.1, S3, 0, .25, -.5)); for (let i = 0; i <= n; i++) o.plain.push(put(post(5.6, .3, tone(i), 'doric', 10), { at: [(i - n / 2) * bw * .985, .5, -.5] })); o.plain.push(box(s.w, .8, .9, S0, 0, 6.5, -.5), box(s.w + .3, .3, 1.4, S1, 0, 7.05, -.5), ...parapet(s.w, [], 7.2).map(g => g.translate(0, 0, -.5))); add(G, o, s.t);
  }

  // ---------- triangles without any area (the poles of turned shapes) go
  const dense = g => { if (g.index) g = g.toNonIndexed(); const p = g.attributes.position.array, keep = []; for (let i = 0; i < p.length; i += 9) { const a = p[i + 3] - p[i], b = p[i + 4] - p[i + 1], c = p[i + 5] - p[i + 2], d = p[i + 6] - p[i], e = p[i + 7] - p[i + 1], h = p[i + 8] - p[i + 2]; if (Math.hypot(b * h - c * e, c * d - a * h, a * e - b * d) > 1e-5) keep.push(i / 9); } if (keep.length * 9 === p.length) return g; for (const n of Object.keys(g.attributes)) { const at = g.attributes[n], s = at.itemSize * 3, o = new Float32Array(keep.length * s); keep.forEach((i, j) => { for (let q = 0; q < s; q++) o[j * s + q] = at.array[i * s + q]; }); g.setAttribute(n, new k.THREE.BufferAttribute(o, at.itemSize)); } return g; };
  for (const s in G) G[s] = G[s].flat(4).map(dense);

  // ---------- floodlight after dark: strongest at the entrance and on the crown
  const f = n => n.toFixed(4), parts = { window: G.window, paint: G.paint, metal: G.metal, glow: G.glow, roof: G.roof }; for (const s in parts) if (!parts[s].length) delete parts[s];
  const L = k.materials(), lit = ['stone', 'plain', 'brick'].map(s => ({ geo: merge(G[s].flat(4).map(g => g.index ? g.toNonIndexed() : g)), mat: flood(L[s], 'va-' + s, `vec2 q = kP.xz - vec2(${f(C0[0])}, ${f(C0[1])}); float x = q.x * ${f(Math.cos(TH))} - q.y * ${f(Math.sin(TH))}, z = q.x * ${f(Math.sin(TH))} + q.y * ${f(Math.cos(TH))}, y = kP.y, face = kN.x * ${f(Math.sin(TH))} + kN.z * ${f(Math.cos(TH))};
    float bend = z + x * x * .0011, front = smoothstep(-4.5, -.8, bend) * step(y, 24.5); f = front * (.07 + .22 * exp(-max(y - 1.5, 0.) * .13)) * (.4 + .6 * max(face, 0.));
    float mid = smoothstep(11.5, 8., abs(x)) * smoothstep(-20., -17., z); f = max(f, mid * (.2 + .2 * smoothstep(24., 40., y)) * (.55 + .45 * max(face, 0.))); f *= 1. - smoothstep(.5, 1., kN.y) * .8;`) }));
  return { parts, extra: lit };
}
