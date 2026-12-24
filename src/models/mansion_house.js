// Mansion House: George Dance the Elder's Palladian palace for the Lord Mayor (1739-53), with Sir Robert Taylor's carved pediment.
// Modelled square in its own frame: the front faces +z, x runs to the right of someone looking at it (roughly west), then turned onto the map.
export const meta = {
  id: 'mansion_house', name: 'Mansion House',
  about: "Home of the Lord Mayor since the 1750s. In the pediment the City of London tramples Envy while Plenty pours out her horn.",
  kind: 'landmark', at: [51.5130, -0.0896], replaces: [383],
  solid: [[[3.9, -31.9], [2.4, -32.5], [1.2, -29.3], [2.8, -28.8]], [[32.2, -21.8], [33.7, -21.2], [32.6, -18.1], [31.1, -18.7]]],
};

// The kit's stone, plus floodlights after dark: warm light thrown up the entrance front and into the portico.
const lit = {};
function litStone(k, slot) {
  if (lit[slot]) return lit[slot]; const base = k.materials()[slot], m = lit[slot] = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: base.roughness });
  m.onBeforeCompile = s => { base.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { vec2 o = vec2(.3352, -.9421); float d = dot(kP.xz - vec2(18.03, -26.85), o), f = smoothstep(-7.5, -5.5, d), n = max(0., dot(normalize(kN), normalize(vec3(o.x, -.55, o.y))));
  float up = mix(1., .42, smoothstep(3., 24., kP.y)), room = (1. - smoothstep(-2.5, -.5, d)) * step(3.9, kP.y) * step(kP.y, 17.) * .55; totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .77, .5) * uNight * f * (.05 + n * (up + room)) * .42; }`); };
  m.customProgramCacheKey = () => base.customProgramCacheKey() + 'mansion-house'; m.name = slot; return m;
}

export function build(k, detail) {
  const { box, cyl, lathe, plate, wallWith, archPts, prism, shade, skin, hash, rod, roof } = k, far = detail > 0, PI = Math.PI;
  const put = (g, o) => k.put(Array.isArray(g) ? g.flat(6) : g, o), merge = a => k.merge(a.flat(6)), around = (n, r, f, a) => k.around(n, r, (i, q) => [f(i, q)].flat(6), a);
  const NAMES = ['stone', 'plain', 'brick', 'roof', 'window', 'paint', 'metal', 'glow'], P = Object.fromEntries(NAMES.map(n => [n, []])), extra = [];
  const S0 = 0xc3bdae, S1 = 0xcdc7b9, S2 = 0xb5af9f, S3 = 0x99927f, DIRT = 0x7d776a, WHITE = 0xd8d5cb, IRON = 0x17191a, GLASS = far ? 0x4a5154 : 0x232b31, LEAD = 0x858b8f, SLATE = 0x555b61, BRICK = 0x978563;

  // ---------- heights and plan
  const FL = 3.9, CH = 11.2, YE = FL + CH, EH = 2.3, YC = YE + EH, YA = 20.25, YT = 21.4;     // portico floor, column, entablature, attic, parapet
  const ZF = -3.2, ZP = 1.1, ZB = -5.7, BACK = -63.5, HX = 15, PX = 10.05, CX = [-5, -3, -1, 1, 3, 5].map(i => i * 1.84);
  const SL = ZF - BACK, SZ = (ZF + BACK) / 2, PAV = SL / 2 - 12;

  /** Drop the faces that look to local -z (never seen on a wall). */
  const strip = (g, ax = 3) => { const N = g.attributes.normal.array, keep = []; for (let i = 0; i < N.length / 9; i++) if (N[i * 9 + 2] > -.99 && !(ax < 3 && Math.abs(N[i * 9 + ax]) > .99)) keep.push(i); for (const n of Object.keys(g.attributes)) { const at = g.attributes[n], s = at.itemSize * 3, o = new Float32Array(keep.length * s); keep.forEach((i, j) => { for (let q = 0; q < s; q++) o[j * s + q] = at.array[i * s + q]; }); g.setAttribute(n, new k.THREE.BufferAttribute(o, at.itemSize)); } return g; };
  const bx = (...a) => strip(box(...a)), bar = (w, h, ...a) => strip(box(w, h, ...a), h > w ? 1 : 0);
  const tone = (hex, i, j, a = .1) => { const c = new k.THREE.Color(hex).multiplyScalar(1 - a / 2 + hash(i, j) * a); return c.getHex(); };
  const flat = (g, f) => shade(g, (x, y, z, c) => c.multiplyScalar(f(y)));
  /** Make one front in its own frame, then set it in place. */
  const front = (o, fn) => { const Q = Object.fromEntries(NAMES.map(n => [n, []])); fn(Q); for (const n of NAMES) P[n].push(...put(Q[n].flat(3), o)); };

  /** Pull a moulding [out, y] (bottom to top) along a path on the ground; outside is to the right hand of +x seen from +z. */
  const sweep = (path, prof, hex, closed = true) => {
    const n = path.length, nn = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const M = path.map((p, i) => { const a = i || closed ? nn(path[(i + n - 1) % n], p) : nn(p, path[1]), b = i < n - 1 || closed ? nn(p, path[(i + 1) % n]) : a, m = [a[0] + b[0], a[1] + b[1]], q = 2 / (m[0] ** 2 + m[1] ** 2); return [m[0] * q, m[1] * q]; });
    return skin(prof.map(([z, y]) => { const r = path.map((p, i) => [p[0] + M[i][0] * z, y, p[1] + M[i][1] * z]); if (closed) r.push(r[0]); return r; }), hex, { smooth: false });
  };

  // ---------- the Corinthian order
  const leaf = (w, h, r, out, hex) => skin([[0, .72, 0], [.45, .95, .03], [.8, 1, .22], [1, .7, .8], [.9, .3, 1.05]].map(([t, s, q]) => [-1, 0, 1].map(e => [e * w * s, h * t, r + out * q + (e ? -.02 : .02)])), hex, { smooth: false });
  const scroll = (r, t, hex) => [cyl(r, r, t, hex, 9, 0, 0, 0, 0, 0, PI / 2), cyl(r * .45, r * .45, t * 1.35, S2, 6, 0, 0, 0, 0, 0, PI / 2)];
  const capital = (r, h) => far ? [cyl(r * 1.32, r * .9, h, S2, 8, 0, h / 2)] : [
    lathe([[r * .84, 0], [r * .96, .05], [r * .84, .1], [r * .84, h * .55], [r * 1.12, h * .86]], S3, 14),
    ...around(8, 0, () => leaf(r * .3, h * .4, r * .88, r * .34, S1)), ...around(8, 0, () => leaf(r * .3, h * .7, r * .86, r * .42, S0), PI / 8),
    ...around(4, 0, () => [put(scroll(r * .24, r * .22, S1), { at: [0, h * .76, r * 1.34] }), rod([0, h * .42, r * .9], [0, h * .84, r * 1.3], r * .09, S1, r * .12, 5)], PI / 4),
    ...around(4, 0, () => [cyl(r * .17, r * .17, r * .2, S1, 7, 0, h * .92, r * 1.08, PI / 2), ...[-1, 1].map(s => box(r * .1, h * .22, r * .12, S1, s * r * .26, h * .72, r * 1.02, 0, 0, -s * .5))]),
    prism(Array.from({ length: 4 }, (_, i) => { const a = i * PI / 2 + PI / 4, q = b => [Math.cos(b), Math.sin(b)], c = q(a), m = q(a + PI / 4), e = q(a + PI / 2), R = r * 1.72; const t = [-c[1], c[0]]; return [[c[0] * R - t[0] * r * .12, c[1] * R - t[1] * r * .12], [c[0] * R + t[0] * r * .12, c[1] * R + t[1] * r * .12], [m[0] * r * 1.06, m[1] * r * 1.06]]; }).flat().reverse(), h * .87, h, S1)];
  const column = (() => { const r = .6, ch = 1.42, b = .62, sh = CH - ch; if (far) return merge([box(1.7, .5, 1.7, S1, 0, .25), cyl(.52, .6, sh, S1, 10, 0, sh / 2), ...put(capital(.6, ch), { at: [0, sh, 0] })]);
    const m = 48, ring = (y, R, f) => Array.from({ length: m }, (_, j) => { const a = -j / m * PI * 2, d = R * (1 - f * (j % 2 ? .1 : 0)); return [Math.cos(a) * d, y, Math.sin(a) * d]; });
    return merge([box(r * 2.75, .24, r * 2.75, S1, 0, .12), lathe([[r * 1.34, .24], [r * 1.38, .33], [r * 1.32, .41], [r * 1.13, .44], [r * 1.12, .49], [r * 1.24, .52], [r * 1.25, .58], [r * 1.05, b]], S1, 16),
      skin([ring(b, r * 1.03, 0), ring(b + .16, r, 1), ring(sh * .4, r * .985, 1), ring(sh * .75, r * .92, 1), ring(sh - .16, r * .86, 1), ring(sh, r * .87, 0)], S0, { closeU: true, smooth: false }), ...put(capital(r, ch), { at: [0, sh, 0] })]); })();
  /** Pilaster facing +z with its base at y = 0; stands .24 proud of z = 0. */
  const pilaster = (() => { const w = 1.12, ch = 1.42, sh = CH - ch, d = .24; if (far) return merge([bx(w, sh, d, S1, 0, sh / 2, d / 2), bx(w * 1.25, ch * .8, d + .15, S2, 0, sh + ch * .5, d / 2)]);
    const g = [bx(w * 1.24, .24, d + .14, S1, 0, .12, d / 2 + .02), bx(w * 1.18, .18, d + .1, S0, 0, .33, d / 2 + .02), bx(w * 1.08, .16, d + .05, S1, 0, .5, d / 2 + .02), bx(w, sh - .56, d, S0, 0, .56 + (sh - .56) / 2, d / 2), bx(w * 1.06, .1, d + .05, S1, 0, sh - .05, d / 2 + .02), bx(w * .94, ch, d, S3, 0, sh + ch / 2, d / 2)];
    for (const x of [-.39, 0, .39]) g.push(put(leaf(.18, ch * .4, d, .2, S1), { at: [x, sh, 0] })); for (const x of [-.56, -.19, .19, .56]) g.push(put(leaf(.18, ch * .7, d - .02, .25, S0), { at: [x, sh, 0] }));
    for (const s of [-1, 1]) g.push(...put(scroll(.15, .14, S1).slice(0, 1), { at: [s * .58, sh + ch * .76, d + .2], rot: [0, s * PI / 4, 0] })); g.push(cyl(.1, .1, .1, S1, 7, 0, sh + ch * .92, d + .18, PI / 2), bx(w * 1.4, ch * .13, d + .28, S1, 0, sh + ch * .935, d / 2 + .1));
    return merge(g); })();

  // ---------- windows and rusticated masonry
  /** Sash window with its stone frame. Wall face at z = 0; the hole itself comes from the wall. */
  const wins = new Map(), win = (Q, x, y, w, h, o = {}) => { const key = JSON.stringify([w, h, o]); let c = wins.get(key); if (!c) { c = Object.fromEntries(NAMES.map(n => [n, []])); sash(c, 0, 0, w, h, o); for (const n of NAMES) c[n] = c[n].flat(5).length ? merge(c[n]) : null; wins.set(key, c); } for (const n of NAMES) if (c[n]) Q[n].push(c[n].clone().translate(x, y, 0)); };
  const sash = (Q, x, y, w, h, { cap = '', rise = 'flat', cols = 3, rows = 4, frame = .2, sill = 1, grille = 0 } = {}) => {
    const arch = rise !== 'flat', L = [], z = -.3; Q.window.push(put(strip(plate(archPts(w + .05, h, rise, 12), .04, GLASS)), { at: [x, y, z - .02] }));
    if (!far) { const t = .045, hh = arch ? h - w / 2 : h; for (const s of [-1, 1]) L.push(bar(.08, hh, .1, WHITE, s * (w / 2 - .04), hh / 2, z + .04)); L.push(bar(w, .1, .1, WHITE, 0, .05, z + .04)); if (!arch) L.push(bar(w, .08, .1, WHITE, 0, h - .04, z + .04));
      for (let i = 1; i < cols; i++) { const u = (i / cols - .5) * w, H = arch ? hh + Math.sqrt(Math.max(0, w * w / 4 - u * u)) : h; L.push(bar(t, H, .05, WHITE, u, H / 2, z + .03)); } for (let i = 1; i < rows; i++) { const v = i / rows * hh; L.push(bar(w, i * 2 === rows ? .07 : t, i * 2 === rows ? .09 : .05, WHITE, 0, v, z + .03)); }
      if (arch) L.push(bar(w, .1, .1, WHITE, 0, hh, z + .04), strip(put(plate(archPts(w, h, rise, 12), .1, WHITE, [archPts(w - .16, h - .08, rise, 12).map(([a, b]) => [a, b + .001])]), { at: [0, 0, z + .04] })));
      Q.paint.push(put(L, { at: [x, y, 0] })); }
    const G = []; if (frame) { if (arch || !far) { const o = archPts(w + frame * 2, h + frame, rise, 12), i = archPts(w, h, rise, 12).map(([a, b]) => [a, Math.max(b, .001)]); G.push(put(strip(plate(o, .12, S1, [i])), { at: [0, 0, .06] })); if (!far) G.push(put(strip(plate(archPts(w + frame * 2 + .1, h + frame + .05, rise, 12), .05, S2, [archPts(w + .12, h + .06, rise, 12).map(([a, b]) => [a, b + .001])])), { at: [0, 0, .13] })); } else G.push(bx(w + frame * 2, frame, .12, S1, 0, h + frame / 2, .06)); }
    if (sill && !far) G.push(bx(w + frame * 2 + .24, .16, .34, S1, 0, -.08, .17)); if (sill && !far) for (const s of [-1, 1]) G.push(bx(.2, .26, .2, S2, s * (w / 2 + .06), -.29, .1));
    if (cap) { const W = w + frame * 2 + .5, t = h + frame; G.push(bx(w + frame * 2, .26, .12, S0, 0, t + .13, .06), bx(W - .12, .1, .36, S1, 0, t + .31, .18), bx(W, .1, .46, S1, 0, t + .41, .23)); if (!far) for (const s of [-1, 1]) G.push(bx(.16, .5, .26, S1, s * (w / 2 + frame + .08), t + .02, .13));
      if (cap === 'tri') G.push(put(strip(plate([[-W / 2, 0], [W / 2, 0], [0, W * .24]], .2, S2)), { at: [0, t + .46, .1] }), put(strip(plate([[-W / 2, 0], [0, W * .24], [W / 2, 0], [W / 2, .13], [0, W * .24 + .14], [-W / 2, .13]], .46, S1)), { at: [0, t + .46, .23] }));
      if (cap === 'seg') { const n = far ? 5 : 9, c = Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * 2 - 1; return [u * W / 2, (1 - u * u) * W * .22]; }); G.push(put(strip(plate([...c].reverse(), .2, S2)), { at: [0, t + .46, .1] }), put(strip(plate([...c, ...[...c].reverse().map(([a, b]) => [a, b + .14])], .46, S1)), { at: [0, t + .46, .23] })); } }
    Q.plain.push(put(G, { at: [x, y, 0] }));
    if (grille && !far) { const g = [], n = Math.round(w / .19); for (let i = 0; i <= n; i++) g.push(bar(.024, h - .06, .024, IRON, (i / n - .5) * (w - .06), h / 2, -.1)); for (const v of [.06, .34, .66, .94]) g.push(bar(w, .035, .03, IRON, 0, h * v, -.1)); for (let i = 0; i < n; i++) g.push(k.paint(k.card(.12, .12), IRON, 0, 0, .012, 0, 0, PI / 4).scale(.85, 1.35, 1).translate(((i + .5) / n - .5) * (w - .06), h * .5, -.1)); Q.metal.push(put(g, { at: [x, y, 0] })); }
  };
  const Y0 = .6, CRS = .49, NC = 6, course = i => Y0 + i * CRS, OY = course(1), OH = CRS * 4;                 // courses of the ground storey
  /** Rusticated ground storey from x0 to x1, its face at z = 0. holes: {x, w, y, h, arch} on course lines. */
  const rustic = (Q, x0, x1, holes = [], size = 1.15) => {
    const cx = (x0 + x1) / 2, W = x1 - x0; Q.plain.push(put(flat(strip(wallWith(W, FL, .5, S3, holes.map(o => ({ x: o.x - cx, y: o.y, w: o.w, h: o.h, rise: o.arch ? 'round' : 'flat' })))), () => .72), { at: [cx, 0, -.34] }));
    const g = [], skirt = [[x0, x1]]; for (const o of holes) if (o.y < .3) { const l = skirt.pop(); skirt.push([l[0], o.x - o.w / 2], [o.x + o.w / 2, l[1]]); }
    for (const [a, b] of skirt) g.push(flat(bx(b - a, .5, .3, S2, (a + b) / 2, .25, 0), y => y < .1 ? .62 : .9), bx(b - a, .1, .2, S1, (a + b) / 2, .55, 0));
    for (let c = 0; c < NC; c++) { const y = course(c), cut = holes.filter(o => o.y < y + .1 && o.y + o.h > y + .1), top = far ? [] : holes.filter(o => !o.arch && Math.abs(o.y + o.h - y) < .1), all = [...cut.map(o => [o.x, o.w]), ...top.map(o => [o.x, o.w + .3])].sort((a, b) => a[0] - b[0]);
      let s = x0; const spans = []; for (const [x, w] of all) { spans.push([s, x - w / 2]); s = x + w / 2; } spans.push([s, x1]);
      for (const [a, b] of spans) { const len = b - a; if (len < .05) continue; const n = far ? 1 : Math.max(1, Math.round(len / size)), w = len / n, off = c % 2 && n > 2 ? w / 2 : 0; for (let i = 0; i < n + (off ? 1 : 0); i++) { const p = Math.max(a, a + i * w - off), q = Math.min(b, a + (i + 1) * w - off); g.push(flat(bx(q - p - .05, CRS - .055, .1, tone(S0, i + c * 31, Math.round(a * 7)), (p + q) / 2, y + CRS / 2, -.03), v => c ? 1 : .9)); } }
      for (const o of top) { const n = far ? 1 : 5, w = o.w + .3; for (let i = 0; i < n; i++) { const l = i / n - .5, r = (i + 1) / n - .5, e = i === 2 ? .1 : 0, h = CRS - .05; g.push(put(strip(plate([[l * o.w + .02, 0], [r * o.w - .02, 0], [r * w - .02, h], [l * w + .02, h]], .12 + e, tone(S1, i, c))), { at: [o.x, y + .01, -.02 + e / 2] })); } } }
    for (const o of holes) if (o.arch && !far) { const r = o.w / 2, y = o.y + o.h - r, H = o.h - r, n = 9, R = r + .52; for (let i = 0; i < n; i++) { const a = i / n * PI + .012, b = (i + 1) / n * PI - .012, e = i === 4 ? .12 : .02; g.push(put(strip(plate([[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a) * R, Math.sin(a) * R], [Math.cos(b) * R, Math.sin(b) * R], [Math.cos(b) * r, Math.sin(b) * r]], .12 + e, tone(S1, i, 3))), { at: [o.x, y, .02 + e / 2] })); } }
    g.push(bx(W, .1, .16, S2, cx, FL - .31, .02), bx(W, .26, .24, S1, cx, FL - .13, .06)); Q.plain.push(g);
  };
  const baluster = (() => { const p = [[.055, 0], [.075, .05], [.045, .12], [.095, .3], [.04, .56], [.07, .68]]; return (h, hi) => lathe((hi || far ? [p[1], p[2], p[3], p[4]].map((q, i) => [q[0], [0, .14, .3, .68][i]]) : p).map(([r, y]) => [r, y / .68 * h]), S1, hi || far ? 4 : 6); })();
  /** Balustrade along x, h high, dies where the ends are. */
  const rail = (len, h = 1, d = .34, gap = .3, hi = 0) => { const g = [box(len, h * .17, d, S1, 0, h * .085), box(len, h * .15, d + .06, S1, 0, h * .925)], n = Math.floor(len / (far ? gap * (hi ? 6 : 4) : gap)); for (let i = 0; i < n; i++) g.push(put(baluster(h * .68, hi), { at: [(i - (n - 1) / 2) * len / n, h * .17, 0] })); return g; };
  const lantern = (x, y, z, s = 1) => { const g = (a, h = IRON) => { P[h === IRON ? 'metal' : 'glow'].push(put(a, { at: [x, y, z], scale: s })); }; g([cyl(.05, .09, .5, IRON, 8, 0, .25), cyl(.17, .1, .06, IRON, 6, 0, .53), cyl(.04, .25, .16, IRON, 6, 0, 1.05), k.ball(.045, IRON, 0, 1.17)]); g([cyl(.22, .15, .42, 0xffe2b0, 6, 0, .77)], 1); };

  // ---------- 1. the portico: rusticated base, floor, six columns in front and one behind each end
  front({ at: [0, 0, 2] }, Q => { const b = 3.68, h = [-2, -1, 1, 2].map(i => ({ x: i * b, y: OY, w: 1.4, h: OH })); rustic(Q, -PX, PX, [...h, { x: 0, y: 0, w: 1.9, h: course(5) - .02, arch: 1 }], 1.05); for (const o of h) win(Q, o.x, o.y, o.w, o.h, { frame: 0, rows: 4, grille: 1 });
    Q.paint.push(bx(1.9, 3.1, .08, 0x1c2622, 0, 1.55, -.42), ...(far ? [] : [-1, 1].flatMap(s => [.62, 1.5, 2.2].map((y, i) => bx(.62, [.7, .8, .3][i], .05, 0x26332e, s * .46, y, -.37)))), bx(.03, 2.4, .1, 0x0d1110, 0, 1.2, -.36)); if (!far) Q.metal.push(k.ball(.05, 0xb59a55, .1, 1.15, -.34), k.ball(.05, 0xb59a55, -.1, 1.15, -.34)); });
  for (const s of [-1, 1]) front({ at: [s * PX, 0, 1], rot: [0, s * PI / 2, 0] }, Q => rustic(Q, s > 0 ? -1 : -1.3, s > 0 ? 1.3 : 1));
  P.plain.push(box(PX * 2, .16, 2 - ZB, S2, 0, FL - .08, (2 + ZB) / 2)); for (const [x, y] of [[-4.6, 0], [4.6, 0]]) lantern(x / 4.6 * 1.55, 1.75, 2.28, .75);
  if (!far) for (const s of [-1, 1]) P.metal.push(box(.05, .05, .42, IRON, s * 1.55, 1.78, 2.14));
  for (const x of CX) P.stone.push([]), P.plain.push(put(column.clone(), { at: [x, FL, ZP] })); for (const s of [-1, 1]) P.plain.push(put(column.clone(), { at: [s * 9.2, FL, ZF + .15] }));
  for (let i = 0; i < 5; i++) P.plain.push(put(rail(1.98, 1.02), { at: [(i - 2) * 3.68, FL, ZP + .3] }));
  // the room behind the columns: door, windows with pediments, small square windows over them, pilasters and a coffered ceiling
  const bays = [-2, -1, 0, 1, 2].map(i => i * 3.68), BH = CH + 1.3;
  const depth = [P.stone.length, P.plain.length];
  front({ at: [0, FL, ZB] }, Q => { const lo = bays.map((x, i) => ({ x, y: i === 2 ? 0 : .95, w: i === 2 ? 1.9 : 1.4, h: i === 2 ? 4.4 : 3.5, rise: 'flat' })), up = bays.map(x => ({ x, y: 7.5, w: 1.4, h: 1.9, rise: 'flat' })); Q.stone.push(put(strip(wallWith(PX * 2, BH, .5, S0, [...lo, ...up])), { at: [0, 0, -.25] }));
    lo.forEach((o, i) => i === 2 ? (win(Q, 0, 3.1, 1.9, 1.3, { frame: .26, sill: 0, cap: 'tri', rows: 2, cols: 4 }), Q.paint.push(bx(1.9, 3.1, .1, 0x1c2622, 0, 1.55, -.3), ...(far ? [] : [-1, 1].flatMap(s => [.6, 1.5, 2.4].map(y => bx(.66, .7, .05, 0x2a3832, s * .46, y, -.24))))), Q.plain.push([-1, 1].map(s => bx(.26, 3.1, .14, S1, s * 1.08, 1.55, .07)))) : win(Q, o.x, o.y, o.w, o.h, { cap: i % 2 ? 'seg' : 'tri', rows: 6 }));
    for (const o of up) win(Q, o.x, o.y, o.w, o.h, { rows: 4 }); for (const x of CX) Q.plain.push(put(pilaster.clone(), { at: [x, 0, 0] })); });
  for (const s of [-1, 1]) P.stone.push(box(.5, BH, ZF - ZB, S0, s * (PX - .1), FL + BH / 2, (ZF + ZB) / 2));
  P.plain.push(box(PX * 2 - .6, .3, 1.5 - ZB, S2, 0, YE + 1.3, (1.5 + ZB) / 2), box(18.6, .3, .3, S1, 0, YE + 1.1, ZB + .1), box(18.6, .5, .14, S0, 0, YE + .35, ZB + .05), box(19.5, 1.3, 1.1, S0, 0, YE + .65, ZP)); for (const s of [-1, 1]) P.plain.push(box(1.1, 1.3, ZP - ZF + .4, S0, s * 9.2, YE + .65, (ZP + ZF) / 2 - .2));
  if (!far) { for (const x of CX.slice(1, 5)) P.plain.push(box(.7, .75, ZP - ZB - .5, S2, x, YE + .68, (ZP + ZB) / 2)); P.plain.push(box(18, .75, .6, S2, 0, YE + .68, -2.2)); }

  ['stone', 'plain'].forEach((n, i) => P[n].slice(depth[i]).flat(6).forEach(g => shade(g, (x, y, z, c) => { if (z < -.9) c.multiplyScalar(.9 - .2 * Math.max(0, (y - FL) / CH)); })));
  P.metal.push(cyl(.025, .025, 3, IRON, 5, 0, YE - .6, -2.3), cyl(.05, .34, .22, IRON, 6, 0, YE - 2.12, -2.3), cyl(.24, .1, .1, IRON, 6, 0, YE - 3, -2.3)); P.glow.push(cyl(.3, .22, .72, 0xffe2b0, 6, 0, YE - 2.59, -2.3));

  // ---------- 2. the flanks and the steps that climb them to the portico
  const X1 = PX + 23 * .262, N = far ? 6 : 23, TR = (X1 - PX) / N;
  for (const s of [-1, 1]) {
    front({ at: [s * 12.5, 0, ZF] }, Q => { rustic(Q, -2.5, 2.5); const o = [{ x: 0, y: 1.25, w: 1.4, h: 3.5, rise: 'flat' }, { x: 0, y: 7.5, w: 1.4, h: 1.9, rise: 'flat' }], U = Object.fromEntries(NAMES.map(n => [n, []])); U.stone.push(put(strip(wallWith(5, CH, .5, S0, o)), { at: [0, 0, -.25] })); win(U, 0, 1.25, 1.4, 3.5, { cap: 'tri', rows: 6 }); win(U, 0, 7.5, 1.4, 1.9); U.plain.push(put(pilaster.clone(), { at: [1.88, 0, 0] }), put(pilaster.clone(), { at: [-1.75, 0, 0] })); for (const n of NAMES) Q[n].push(...put(U[n].flat(3), { at: [0, FL, 0] })); });
    const g = [], rise = FL / N; for (let i = 0; i < N; i++) g.push(box(TR + .04, FL - i * rise, -ZF - .3, tone(i % 2 ? S1 : S0, i, s + 4, .08), PX + (i + .5) * TR, (FL - i * rise) / 2, (ZF - .3) / 2));
    const slope = -FL / (X1 - PX), ang = Math.atan(slope), Ln = Math.hypot(FL, X1 - PX), yAt = x => FL + (x - PX) * slope;
    g.push(plate([[PX, 0], [X1, 0], [X1, .22], [PX, FL + .22]], .36, S0), put(box(Ln, .16, .46, S1), { at: [(PX + X1) / 2, FL / 2 + .26, 0], rot: [0, 0, ang] }), put(box(Ln, .15, .42, S1), { at: [(PX + X1) / 2, FL / 2 + 1.08, 0], rot: [0, 0, ang] }));
    for (let x = PX + .3; x < X1 - .2; x += far ? .9 : .3) g.push(put(baluster(.74), { at: [x, yAt(x) + .28, 0] }));
    const cap = (x, y, z, h, w = .62) => g.push(box(w, h, w, S0, x, y + h / 2, z), box(w + .16, .14, w + .16, S1, x, y + h + .07, z), box(w + .1, .3, w + .1, S2, x, y + .15, z));
    cap(X1 + .1, 0, 0, 1.55, .7); cap(X1 + .1, 0, ZF + .3, 1.55, .7); lantern(s * (X1 + .1), 1.69, 0, 1.25); lantern(s * (X1 + .1), 1.69, ZF + .3, 1.25);
    g.push(box(X1 - PX, .5, .24, S2, (PX + X1) / 2, .25, .16));
    if (!far) for (let i = 0; i < NC - 1; i++) { const y = course(i), end = PX + (FL - y - .42) / -slope; for (let q = 0, a = PX; a < end - .3; q++) { const e = Math.min(end, a + (q || i % 2 ? 1.2 : .6)); g.push(plate([[a + .02, y + .02], [e - .02, y + .02], [Math.max(a + .1, Math.min(e - .02, PX + (FL - y - CRS - .02) / -slope)), y + CRS - .03], [a + .02, y + CRS - .03]], .1, tone(S0, i, q)).translate(0, 0, .2)); a = e; } }
    P.plain.push(...put(g.flat(3), { scale: [s, 1, 1] }));
  }

  // ---------- 3. the long sides: pilastered pavilions at the ends, plain bays between
  const mid = Array.from({ length: 9 }, (_, i) => (i - 4) * PAV * 2 / 9);
  for (const s of [-1, 1]) front({ at: [s * HX, 0, SZ], rot: [0, s * PI / 2, 0] }, Q => {
    const pv = [-1, 1].map(e => e * (PAV + 6)), gr = mid.filter(x => s < 0 || Math.abs(x) > 1).map(x => ({ x, y: OY, w: 1.3, h: OH })), ven = pv.flatMap(x => [{ x: x - 1.45, y: OY, w: .75, h: OH }, { x, y: OY, w: 1.4, h: OH + CRS * .5, arch: 1 }, { x: x + 1.45, y: OY, w: .75, h: OH }]), door = s > 0 ? [{ x: 0, y: 0, w: 1.7, h: course(5) }] : [];
    rustic(Q, -SL / 2, SL / 2, [...gr, ...ven, ...door].sort((a, b) => a.x - b.x), 1.55); for (const o of [...gr, ...ven]) win(Q, o.x, o.y, o.w, o.h, { frame: 0, cols: o.w < 1 ? 2 : 3, rise: o.arch ? 'round' : 'flat', grille: o.w > 1.2 && !o.arch });
    const U = Object.fromEntries(NAMES.map(n => [n, []])), hl = [...mid.flatMap(x => [{ x, y: 1.2, w: 1.35, h: 3.3, rise: 'flat' }, { x, y: 7.5, w: 1.35, h: 1.9, rise: 'flat' }]), ...pv.map(x => ({ x, y: 1.2, w: 3.3, h: 8.2, rise: 'round' }))];
    U.stone.push(put(strip(wallWith(SL, CH, .5, S0, hl)), { at: [0, 0, -.25] })); mid.forEach(x => { win(U, x, 1.2, 1.35, 3.3, { cap: 'flat', rows: 6 }); win(U, x, 7.5, 1.35, 1.9); });
    for (const x of pv) { win(U, x, 1.2, 3.3, 8.2, { rise: 'round', cols: 6, rows: 9, frame: .36 }); U.plain.push(put(plate([[-.2, 0], [.2, 0], [.3, .8], [-.3, .8]], .36, S1), { at: [x, 9.35, .18] })); for (const e of [-5.25, -3, 3, 5.25]) U.plain.push(put(pilaster.clone(), { at: [x + e, 0, 0] })); }
    U.plain.push(bx(PAV * 2, .22, .14, S1, 0, 6.3, .07)); for (const n of NAMES) Q[n].push(...put(U[n].flat(3), { at: [0, FL, 0] }));
    if (s > 0) { // the Walbrook door, under a small Doric porch
      const g = [box(4.6, .16, 2.1, S2, 0, .08, 1.05), box(4.3, .5, 1.75, S1, 0, 3.22, .95), box(4.7, .16, 2.05, S1, 0, 3.55, 1), box(4.3, .3, 1.7, S0, 0, 3.75, .9)]; for (const x of [-1.85, -1.2, 1.2, 1.85]) g.push(put(k.column(2.82, .2, S1, 'doric', far ? 6 : 14), { at: [x, .16, 1.55] })); if (!far) for (let i = 0; i < 11; i++) g.push(box(.16, .24, .06, S2, (i - 5) * .4, 3.27, 1.84)); Q.plain.push(g);
      Q.paint.push(bx(1.7, 3, .1, 0x151b2a, 0, 1.5, -.3), ...(far ? [] : [-1, 1].flatMap(e => [.6, 1.45, 2.3].map(y => bx(.6, .68, .06, 0x202a3e, e * .41, y, -.24))))); if (!far) { Q.glow.push(cyl(.16, .1, .34, 0xffe2b0, 6, 0, 2.5, 1)); Q.metal.push(cyl(.02, .02, .3, IRON, 5, 0, 2.82, 1), cyl(.03, .19, .12, IRON, 6, 0, 2.72, 1)); } }
  });

  // ---------- 4. the south end: yellow brick, small windows and iron fire escapes
  front({ at: [0, 0, BACK], rot: [0, PI, 0] }, Q => {
    rustic(Q, -HX, HX, [-10, -5, 0, 5, 10].map(x => ({ x, y: OY, w: 1.2, h: OH })), 4); const xs = [-12, -8, -4, 0, 4, 8, 12], hl = xs.flatMap(x => [[1.1, 2.4], [5, 2.2], [8.3, 1.9]].map(([y, h]) => ({ x, y: y + FL, w: 1.2, h, rise: 'flat' }))); for (const x of [-10, -5, 0, 5, 10]) win(Q, x, OY, 1.2, OH, { frame: 0, grille: 1 });
    Q.brick.push(put(strip(wallWith(HX * 2, CH, .5, BRICK, hl.map(o => ({ ...o, y: o.y - FL })))), { at: [0, FL, -.25] })); for (const o of hl) { win(Q, o.x, o.y, o.w, o.h, { frame: 0, sill: 0, cols: 2 }); Q.plain.push(bx(1.5, .12, .16, S2, o.x, o.y - .06, .06)); if (!far) Q.brick.push(bx(1.5, .3, .04, 0xa18d69, o.x, o.y + o.h + .15, .02)); }
    if (!far) for (const c of [-6, 6]) { const g = [], z = .75, dx = 2.2, ys = [FL + .2, FL + 4.1, FL + 7.4, YE + 2.4]; ys.forEach((y, i) => { if (i === 3) y = YE; g.push(box(6, .06, 1.3, IRON, c, y, z)); for (const h of [.55, 1.05]) g.push(box(6, .035, .035, IRON, c, y + h, z + .64)); for (let q = 0; q <= 5; q++) g.push(bar(.03, 1.05, .03, IRON, c - 3 + q * 1.2, y + .52, z + .64)); g.push(rod([c - 2.8, y, .05], [c - 2.8, y - .8, .05], .03, IRON, .03, 4), rod([c - 2.8, y - .7, .05], [c - 2.8, y, 1.3], .03, IRON, .03, 4), rod([c + 2.8, y - .7, .05], [c + 2.8, y, 1.3], .03, IRON, .03, 4));
      const y0 = i ? Math.min(ys[i - 1], YE) : 0, e = i % 2 ? 1 : -1; if (i) { const a = [c - e * dx, y0], b = [c + e * dx, y]; for (const zz of [.35, 1]) g.push(rod([...a, zz], [...b, zz], .035, IRON, .035, 4)); g.push(rod([a[0], a[1] + .95, 1.02], [b[0], b[1] + .95, 1.02], .02, IRON, .02, 4)); const n = Math.round((y - y0) / .4); for (let q = 1; q < n; q++) g.push(box(.24, .03, .65, IRON, a[0] + (b[0] - a[0]) * q / n, y0 + (y - y0) * q / n, .68)); } }); Q.metal.push(g); }
  });

  // ---------- 5. entablature, running round everything and out over the portico
  const f = .2, E = [[-HX - f, ZF + f], [-9.75, ZF + f], [-9.75, 1.65], [9.75, 1.65], [9.75, ZF + f], [HX + f, ZF + f], [HX + f, BACK - f], [-HX - f, BACK - f]], y = v => YE + v;
  P.plain.push(flat(sweep(E, (far ? [[-.25, 0], [0, 0], [0, 1.45], [.85, 1.75], [.95, 2.3], [-1, 2.4]] : [[-.25, 0], [0, 0], [0, .2], [.05, .21], [.05, .46], [.1, .47], [.1, .66], [.18, .74], [.18, .8], [.02, .82], [.02, 1.42], [.1, 1.46], [.1, 1.5], [.16, 1.52], [.16, 1.68], [.24, 1.72], [.24, 1.9], [.82, 1.92], [.82, 2.1], [.88, 2.12], [1, 2.27], [1, 2.31], [-.9, 2.42]]).map(([o, v]) => [o, y(v)]), S1), v => v > y(1.41) && v < y(1.91) ? .84 : v > y(.8) && v < y(1.41) ? .95 : 1));
  if (!far) E.forEach((a, i) => { const b = E[(i + 1) % 8], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-d[1], d[0]], an = Math.atan2(n[0], n[1]), main = i < 5 || i === 7, c = Math.round(L / (main ? .72 : 1.05)), along = (m, o, yy, g) => { for (let q = 0; q < m; q++) { const t = (q + .5) / m * L; P.plain.push(put(g.clone(), { at: [a[0] + d[0] * t + n[0] * o, yy, a[1] + d[1] * t + n[1] * o], rot: [0, an, 0] })); } };
    if (i !== 6) along(c, .5, y(1.82), bx(.26, .17, .54, S0)); if (main) along(Math.round(L / .24), .2, y(1.6), bx(.13, .13, .1, S1)); });

  // ---------- 6. the pediment and Taylor's carving
  const W = 10.72, SLOPE = .405, H = W * SLOPE, ZT = 1.35, chev = (lo, hi, z0, z1, hex, w = W) => put(plate([[-w, lo], [0, w * SLOPE + lo], [w, lo], [w, hi], [0, w * SLOPE + hi], [-w, hi]], z1 - z0, hex), { at: [0, YC, (z0 + z1) / 2] });
  P.stone.push(put(strip(plate([[-W, 0], [W, 0], [0, H]], .3, 0x8f897a)), { at: [0, YC, ZT - .15] }));
  P.plain.push(chev(-.44, -.3, 0, 1.78, S1), chev(-.3, 0, 0, 1.86, S0), chev(0, .2, -3.2, 2.46, S1), chev(.2, .36, -3.2, 2.62, S1)); P.roof.push(chev(.36, .42, -3.4, 2.5, LEAD));
  if (!far) { const n = 15, a = Math.atan(SLOPE); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const x = (i + .5) / n * (W - .5) + .1; P.plain.push(box(.26, .17, .5, S0, s * x, YC + (W - x) * SLOPE - .1, 2.12, 0, 0, -s * a)); } }
  carving(); function carving() {
    const g = [], F = 0xd0cabb, F2 = 0xbfb8a7, z0 = .28, seg = far ? 4 : 7, bl = (r, x, y, z, hex = F, sy = 1, n = 6) => { const q = new k.THREE.SphereGeometry(r, far ? 5 : n, far ? 3 : n - 2); q.scale(1, sy, 1); return k.paint(q, hex, x, y, z); };
    const T = (a, b, ra, rb, hex = F) => g.push(rod(a, b, ra, hex, rb, seg), far ? [] : bl(rb, ...b, hex)), limb = (p, r, hex = F) => p.slice(1).forEach((q, i) => T(p[i], q, r[i], r[i + 1], hex));
    /** Cloth hung over rings [x, y, z, rx, rz], pleated. */
    const robe = (rings, hex = F, n = 9) => { const m = far ? 6 : 26; g.push(skin(rings.filter((q, i) => !far || !(i % 2) || i === rings.length - 1).map(([x, yy, z, rx, rz, tw = 0]) => Array.from({ length: m }, (_, j) => { const a = -j / m * PI * 2, q = 1 + (far ? 0 : Math.cos(a * n + tw) * .09); return [x + Math.cos(a) * rx * q, yy, z + Math.sin(a) * rz * q]; })), hex, { closeU: true })); };
    const head = (x, yy, z, r = .15, hair = F2) => { g.push(bl(r, x, yy, z, F, 1.22, 10), bl(r * 1.08, x, yy + r * .35, z - r * .35, hair, 1, 8), rod([x, yy - r * 1.9, z - .02], [x, yy - r * .7, z], r * .55, F, r * .5, 6)); if (!far) g.push(box(r * .22, r * .45, r * .3, F, x, yy - r * .05, z + r * .95)); };
    // London, crowned with towers, her wand in one hand and the City's shield at the other
    robe([[0, .5, z0, .42, .3], [.02, 1.1, z0 + .03, .37, .28, .3], [.02, 1.7, z0 + .02, .29, .23, .6], [0, 1.95, z0, .23, .19, .8], [0, 2.25, z0 + .02, .31, .24, .8], [0, 2.5, z0, .29, .17, 1], [0, 2.6, z0, .1, .1, 1]]); head(0, 2.86, z0 + .05, .165);
    g.push(cyl(.2, .17, .14, F, 10, 0, 3.08, z0 + .02)); if (!far) for (let i = 0; i < 6; i++) g.push(box(.08, .12, .08, F, Math.cos(i * PI / 3) * .16, 3.2, z0 + .02 + Math.sin(i * PI / 3) * .16));
    limb([[-.28, 2.42, z0], [-.62, 2.06, z0 + .14], [-.8, 2.38, z0 + .24]], [.1, .085, .06]); g.push(rod([-.86, .95, z0 + .24], [-.78, 3.05, z0 + .24], .03, F2, .03, 6)); limb([[.28, 2.42, z0], [.58, 2.02, z0 + .1], [.72, 1.72, z0 + .22]], [.1, .085, .065]);
    g.push(put(plate([[-.38, .5], [-.38, -.1], [0, -.6], [.38, -.1], [.38, .5]], .14, F, [], .03), { at: [.78, 1.2, z0 + .22], rot: [-.08, -.15, 0] }), put(box(.12, .9, .05, F2), { at: [.78, 1.16, z0 + .31] }), put(box(.64, .12, .05, F2), { at: [.78, 1.32, z0 + .31] }));
    robe([[.0, .42, z0 - .1, .6, .2, .5], [.0, 1.6, z0 - .16, .52, .12, .2], [.0, 2.4, z0 - .14, .36, .1, 0]], F2, 7);
    // Envy, thrown down on her back
    limb([[-.75, .3, z0 + .2], [-.2, .3, z0 + .24], [.35, .26, z0 + .22]], [.2, .22, .2], F2); limb([[.35, .28, z0 + .25], [.85, .56, z0 + .3], [1.15, .14, z0 + .32]], [.15, .11, .06], F2); limb([[-.72, .36, z0 + .25], [-1.02, .66, z0 + .32], [-.86, .92, z0 + .34]], [.09, .07, .05], F2); head(-1.02, .3, z0 + .22, .14, S3);
    // Plenty kneels on the right, and her horn runs over
    robe([[2.15, .04, z0, .62, .32], [2.1, .45, z0, .5, .3, .4], [2.02, .85, z0, .28, .22, .8], [1.98, 1.15, z0, .28, .21, 1], [1.96, 1.38, z0, .25, .16, 1], [1.96, 1.47, z0, .09, .09, 1]]); head(1.92, 1.7, z0 + .04, .15); limb([[2.18, 1.3, z0], [2.5, 1.02, z0 + .16], [2.3, .78, z0 + .3]], [.09, .075, .055]); limb([[1.74, 1.3, z0], [1.52, 1.0, z0 + .18], [1.72, .82, z0 + .32]], [.09, .075, .055]);
    limb([[2.72, 1.2, z0 + .28], [2.5, .98, z0 + .34], [2.15, .82, z0 + .38], [1.7, .7, z0 + .4]], [.04, .09, .15, .23], F2); for (let i = 0; i < (far ? 3 : 14); i++) g.push(bl(.065 + hash(i, 2) * .04, 1.56 - hash(i, 3) * .3, .12 + hash(i, 4) * .62, z0 + .3 + hash(i, 5) * .2));
    // two boys with the bales of commerce
    const boy = (x, h, o) => { const u = h / 1.3; limb([[x, .62 * u, z0], [x - .13 * u, .34 * u, z0 + .1], [x - .1 * u, .06, z0 + .05]], [.13 * u, .1 * u, .06 * u]); limb([[x + .05, .62 * u, z0], [x + .2 * u, .32 * u, z0 + .06], [x + .26 * u, .06, z0]], [.13 * u, .1 * u, .06 * u]); limb([[x, .62 * u, z0], [x, .82 * u, z0 + .04], [x, 1 * u, z0]], [.15 * u, .165 * u, .13 * u]); head(x + o * .04, 1.22 * u, z0 + .04, .13 * u); limb([[x + .13 * u, .98 * u, z0], [x + .32 * u, .78 * u, z0 + .12], [x + .48 * u, .84 * u, z0 + .2]], [.06 * u, .055 * u, .045 * u]); limb([[x - .13 * u, .98 * u, z0], [x - .3 * u, .76 * u, z0 + .14], [x - .36 * u, .98 * u, z0 + .2]], [.06 * u, .055 * u, .045 * u]); };
    const bale = (x, yy, w, h, r = 0) => { g.push(put(far ? box(w, h, .4, F2) : k.rbox(w, h, .4, .07, F2), { at: [x, yy, z0 + .02], rot: [0, 0, r] })); if (!far) for (const e of [-.25, .25]) g.push(put(box(.04, h + .03, .43, F), { at: [x + e * w, yy, z0 + .02], rot: [0, 0, r] })); };
    boy(3.62, 1.55, 1); boy(4.95, 1.25, -1); bale(4.28, .26, .62, .5); bale(4.3, .68, .5, .34, .08); bale(5.75, .24, .7, .46); bale(6.6, .17, .62, .32, -.05); g.push(put(cyl(.17, .17, .5, F2, 10), { at: [7.4, .18, z0], rot: [0, 0, PI / 2] }));
    // Cupid with the cap of Liberty on a staff
    boy(-1.95, 1.62, -1); g.push(rod([-1.5, .7, z0 + .22], [-2.36, 2.1, z0 + .2], .03, F2, .025, 6), rod([-2.36, 2.0, z0 + .2], [-2.42, 2.26, z0 + .2], .15, F, .11, 8), rod([-2.42, 2.24, z0 + .2], [-2.3, 2.42, z0 + .24], .11, F, .05, 8)); for (const s of [-1, 1]) g.push(put(plate([[0, 0], [.34, .3], [.42, .02], [.3, -.26], [.06, -.2]], .05, F2), { at: [-1.95 + s * .1, 1.18, z0 - .1], rot: [0, s < 0 ? PI : 0, 0] }));
    // Father Thames, leaning on his urn; then the anchor and its cable
    limb([[-3.55, .3, z0 + .12], [-4.2, .52, z0 + .2], [-4.75, .36, z0 + .1]], [.09, .16, .2]); limb([[-3.4, .12, z0 + .2], [-4.1, .22, z0 + .28], [-4.75, .3, z0 + .16]], [.07, .14, .18]); limb([[-4.75, .4, z0 + .06], [-5.05, .72, z0 + .06], [-5.25, 1.08, z0]], [.26, .25, .22]); head(-5.35, 1.44, z0 + .06, .165, F); g.push(bl(.13, -5.32, 1.26, z0 + .18, F2, 1.5)); limb([[-5.05, 1.14, z0 + .08], [-4.72, .84, z0 + .24], [-4.42, .72, z0 + .3]], [.1, .085, .06]); limb([[-5.45, 1.12, z0], [-5.78, .78, z0 + .12], [-5.95, .62, z0 + .22]], [.1, .085, .06]);
    robe([[-4.55, .06, z0, .7, .24], [-4.6, .34, z0, .5, .2, .4], [-4.75, .52, z0 - .04, .22, .14, .6]], F2, 11); g.push(put(lathe([[.05, 0], [.2, .1], [.25, .3], [.14, .5], [.12, .56], [.19, .64]], F, far ? 6 : 12), { at: [-5.95, .4, z0 + .06], rot: [0, 0, 1.75] })); for (let i = 0; i < 3; i++) g.push(k.tube([[-6.55, .32 - i * .05, z0 + .05 + i * .07], [-6.8, .16, z0 + .08 + i * .07], [-7.2, .06, z0 + .1 + i * .06]], .05, F2, 6, 5));
    if (!far) g.push(rod([-7.2, .1, z0 - .06], [-7.95, .72, z0 - .06], .045, F, .045, 6), put(k.tube([[-.34, .16, 0], [-.2, -.06, 0], [0, -.13, 0], [.2, -.06, 0], [.34, .16, 0]], .05, F, 8, 6), { at: [-7.25, .2, z0 - .04], rot: [0, 0, .85] }), k.tube([[-7.9, .6, z0], [-8.1, .25, z0 + .1], [-8.5, .12, z0 + .1], [-8.9, .2, z0]], .035, F2, 12, 5));
    P.plain.push(...put(g.flat(3), { at: [0, YC, ZT - .1], scale: [1.1, 1.13, 1.3] }));
  }

  // ---------- 7. attic, parapet and roofs
  const A = [[-HX, ZF - .1], [HX, ZF - .1], [HX, BACK], [-HX, BACK]], ah = YA - YC, awin = (Q, x) => win(Q, x, .75, 1.25, 1.25, { rows: 2, frame: .16 });
  const attic = (o, len, xs, brick) => front(o, Q => { if (far) { Q[brick ? 'brick' : 'stone'].push(bx(len, ah, .3, brick ? BRICK : S0, 0, ah / 2, -.15)); for (const x of xs) Q.window.push(bx(1.25, 1.25, .04, GLASS, x, 1.375, 0)); return; } Q[brick ? 'brick' : 'stone'].push(put(strip(wallWith(len, ah, .5, brick ? BRICK : S0, xs.map(x => ({ x, y: .75, w: 1.25, h: 1.25, rise: 'flat' })))), { at: [0, 0, -.25] })); for (const x of xs) awin(Q, x); });
  attic({ at: [0, YC, ZF - .1] }, HX * 2, [-12.6, 12.6]); attic({ at: [0, YC, BACK], rot: [0, PI, 0] }, HX * 2, [-12, -8, -4, 0, 4, 8, 12], 1); for (const s of [-1, 1]) attic({ at: [s * HX, YC, SZ], rot: [0, s * PI / 2, 0] }, SL, [...mid, ...[-1, 1].flatMap(e => [PAV + 2, PAV + 6, PAV + 10].map(x => e * x))]);
  P.plain.push(sweep(A, [[0, YC], [.1, YC + .02], [.1, YC + .3], [0, YC + .36]], S1), flat(sweep(A, [[0, YA - .3], [.08, YA - .28], [.12, YA - .16], [.36, YA - .12], [.42, YA + .02], [.42, YA + .06], [-.6, YA + .12]], S1), v => v < YA - .15 ? .85 : 1));
  const ph = YT - YA - .1, yp = YA + .1; for (const s of [-1, 1]) { const x = s * 12.4; P.plain.push(put(rail(4, ph, .32, .33, 1), { at: [x, yp, ZF - .4] })); for (const q of [-2.25, 2.25]) P.plain.push(box(.62, ph + .1, .5, S0, x + q, yp + ph / 2 + .05, ZF - .4), box(.74, .12, .62, S1, x + q, yp + ph + .12, ZF - .4)); }
  P.stone.push(box(20.2, ph, .4, S0, 0, yp + ph / 2, ZF - .4), box(HX * 2 - .2, ph, .4, S0, 0, yp + ph / 2, BACK + .3)); P.plain.push(box(20.2, .14, .56, S1, 0, yp + ph, ZF - .4), box(HX * 2, .14, .56, S1, 0, yp + ph, BACK + .3));
  for (const s of [-1, 1]) front({ at: [s * (HX - .3), yp, SZ], rot: [0, s * PI / 2, 0] }, Q => { Q.stone.push(box(PAV * 2, ph, .4, S0, 0, ph / 2)); Q.plain.push(box(PAV * 2, .14, .56, S1, 0, ph, 0)); for (const e of [-1, 1]) { Q.plain.push(put(rail(5, ph, .32, .36, 1), { at: [e * (PAV + 3.1), 0, 0] }), put(rail(5, ph, .32, .36, 1), { at: [e * (PAV + 8.7), 0, 0] })); for (const q of [.3, 5.9, 11.5]) Q.plain.push(box(.62, ph + .1, .5, S0, e * (PAV + q), ph / 2 + .05), box(.74, .12, .62, S1, e * (PAV + q), ph + .12)); } });
  P.roof.push(box(HX * 2 - .5, .2, SL - .5, 0x767b7e, 0, YA + .02, SZ), ...[[-13.5, 15], [-51.5, 19]].map(([z, d]) => put(roof(24, d, 2.6, SLATE, 'hip', YA + .1), { at: [0, 0, z] })), ...[-1, 1].map(s => put(roof(20, 8, 2.2, SLATE, 'gable', YA + .1), { at: [s * 9, 0, -31.5], rot: [0, PI / 2, 0] })));
  P.window.push(put(roof(16, 7, 1.7, 0x39434a, 'hip', YA + .7), { at: [0, 0, -31.5], rot: [0, PI / 2, 0] })); P.paint.push(box(7.3, .6, 16.3, WHITE, 0, YA + .4, -31.5));
  for (const [x, z] of [[-9, -22], [9, -22], [-9, -41.2], [9, -41.2], [-4, -61.2], [7, -61.2]]) { P.brick.push(box(1.1, 3.6, 2.6, BRICK, x, YA + 1.8, z)); P.plain.push(box(1.3, .2, 2.8, S1, x, YA + 3.6, z)); if (!far) for (const q of [-.85, 0, .85]) P.plain.push(cyl(.13, .17, .6, 0xa5694a, 8, x, YA + 4, z + q)); }
  // the City's flag over the front: St George's cross with the sword of St Paul
  P.paint.push(cyl(.05, .09, 8.6, WHITE, 8, 0, YA + 5.2, -5.2)); P.metal.push(cyl(.13, .13, .16, 0xb59a55, 8, 0, YA + 9.55, -5.2));
  { const w = 3.6, h = 1.8, g = new k.THREE.PlaneGeometry(w, h, 14, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + .5; p.setZ(i, Math.sin(u * 8.5) * .2 * u); p.setY(i, p.getY(i) - u * u * .28); } g.computeVertexNormals(); const q = k.paint(g, 0xffffff); extra.push(k.decal(put(q, { at: [w / 2 + .06, YA + 8.45, -5.2] }), 512, 256, (c, a, b) => { c.fillStyle = '#e9e6dc'; c.fillRect(0, 0, a, b); c.fillStyle = '#b3202a'; c.fillRect(0, b * .4, a, b * .2); c.fillRect(a * .45, 0, a * .1, b); c.fillRect(a * .2, b * .06, a * .018, b * .22); c.beginPath(); c.moveTo(a * .2, b * .08); c.lineTo(a * .209, b * .02); c.lineTo(a * .218, b * .08); c.fill(); c.fillRect(a * .18, b * .27, a * .058, b * .025); c.fillRect(a * .203, b * .29, a * .012, b * .07); }, { key: 'city-flag', double: true, rough: .9 })); }

  // ---------- onto the map
  const place = { at: [18.03, 0, -26.85], rot: [0, 2.7985, 0] }, parts = {};
  for (const n of NAMES) { const l = P[n].flat(4).filter(q => q && q.attributes); if (!l.length) continue; const g = put(merge(l), place); if (n === 'plain' || n === 'stone') extra.push({ geo: g, mat: litStone(k, n), placed: 1 }); else parts[n] = g; } for (const e of extra) if (!e.placed) put(e.geo, place);
  return { parts, extra };
}
