// Victory Arch, the main entrance of Waterloo Station (James Robb Scott for the London & South Western Railway, opened 1922).
// Modelled facing +z in its own frame (x to the viewer's right, z out from the station wall); one still joint, `front`, turns it to face Cab Road.
const FACE = Math.atan2(.494, -.8695);                                          // local +z points north-north-east on the map
const W = 12.4, ZF = 3, SPR = 8.6, R = 4.7, ENT = 16.8, TOP = 19.15, FLOOR = 1.44;
const toMap = ([x, z]) => { const c = Math.cos(FACE), s = Math.sin(FACE); return [+(x * c + z * s).toFixed(2), +(-x * s + z * c).toFixed(2)]; };

export const meta = {
  id: 'waterloo_arch', name: 'Waterloo Station Victory Arch', kind: 'landmark',
  about: 'Built as a memorial to 585 railway staff killed in the First World War. Bellona rages over 1914 and Peace presides over 1918.',
  at: [51.503523, -0.112218],
  solid: [[[-W, -1], [-W, 4], [-5.9, 4.1], [-5.6, 4.95], [5.6, 4.95], [5.9, 4.1], [W, 4], [W, -1]].map(toMap)],
};

// the shared stone, with warm floodlights after dark: lamps in the pavement graze up the wall and carving, two more on the cornice light Britannia
const lit = {};
const flood = (k, slot) => lit[slot] ??= (() => {
  const b = k.materials()[slot], m = b.clone(); m.name = 'arch-' + slot; m.customProgramCacheKey = () => 'arch-' + b.customProgramCacheKey();
  m.onBeforeCompile = s => { b.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('void main() {', 'float lampAt(float x, float y, float z, float p) { vec3 d = vec3(x, y, z) - kP; float r = length(d); return max(dot(normalize(kN), d / r), 0.) * p / (1. + r * r * .022); }\nvoid main() {').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { float f = lampAt(-8.2, .2, 7.5, 1.) + lampAt(8.2, .2, 7.5, 1.) + lampAt(-11.5, .2, 6., .5) + lampAt(11.5, .2, 6., .5) + lampAt(-3.4, 1., 9., .4) + lampAt(3.4, 1., 9., .4) + step(19., kP.y) * (lampAt(-4.5, 19.6, 6.5, .55) + lampAt(4.5, 19.6, 6.5, .55) + lampAt(-10., 19.6, 6., .35) + lampAt(10., 19.6, 6., .35)); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .56) * f * uNight * .6; }`); };
  return m;
})();

export function build(k, detail) {
  const { box, cyl, lathe, ball, plate, put, mirror, card, decal, archPts, hash, THREE } = k, hi = !detail, PI = Math.PI;
  const S = 0xc3bdaf, S2 = 0xb8b1a1, S3 = 0xd3cdbf, DK = 0x9c9584, CARVE = 0xdcd7cb, BZ = 0x4d4032, GILT = 0xb98d3a, SLATE = 0x565c62, LEAD = 0x858c90;
  const stone = [], plain = [], bronze = [], gold = [], roof = [], glass = [], glow = [], extra = [];
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---- helpers
  // block from x0..x1, y0..y1, z0..z1
  const blk = (x0, x1, y0, y1, z0, z1, c = S) => box(x1 - x0, y1 - y0, z1 - z0, c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  // half ring (arch band) from r0 to r1 on the springing line
  const band = (r0, r1, z0, z1, c, a0 = 0, a1 = PI, n = hi ? 40 : 14) => { const p = [], N = Math.max(3, Math.round(n * (a1 - a0) / PI)); for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N; p.push([Math.cos(a) * r1, Math.sin(a) * r1]); } for (let i = N; i >= 0; i--) { const a = a0 + (a1 - a0) * i / N; p.push([Math.cos(a) * r0, Math.sin(a) * r0]); } return plate(p, z1 - z0, c).translate(0, SPR, (z0 + z1) / 2); };
  // tube through rings {p:[x,y,z], r:[rx,ry]} with a steady frame, so that leaning bodies never twist; fold = depth of drapery folds
  const tub = (list, c, seg = 10, fold = 0, nf = 7, ref = null) => {
    const P = list.map(q => V(...q.p)), n = P.length, all = P[n - 1].clone().sub(P[0]).normalize(), X = ref ? V(...ref) : Math.abs(all.x) > .8 ? V(0, 0, 1) : V(1, 0, 0), rows = [];
    for (let i = 0; i < n; i++) { const t = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), sx = X.clone().addScaledVector(t, -X.dot(t)).normalize(), sy = t.clone().cross(sx), [a, b] = [list[i].r].flat().length > 1 ? list[i].r : [[list[i].r].flat()[0], [list[i].r].flat()[0]], f = fold * (list[i].f ?? 1), row = []; for (let j = 0; j < seg; j++) { const u = j / seg * PI * 2, m = 1 + f * Math.cos(u * nf + i * .5), q = P[i].clone().addScaledVector(sx, Math.cos(u) * a * m).addScaledVector(sy, Math.sin(u) * b * m); row.push(q.toArray()); } rows.push(row); }
    const cap = i => Array.from({ length: seg }, () => P[i].toArray()); const g = k.skin([cap(0), ...rows, cap(n - 1)], c, { closeU: true }); if (fold && hi) { const A = g.attributes.color.array, di = [0, 0, 1, 0, 1, 1], dj = [0, 1, 0, 1, 1, 0]; for (let v = 0; v < A.length / 3; v++) { const q = Math.floor(v / 6), i = Math.floor(q / seg) + di[v % 6] - 1, j = q % seg + dj[v % 6], m = 1 + Math.min(.3, fold * 2.6) * (Math.cos(j / seg * PI * 2 * nf + i * .5) - .7) * .75; for (let e = 0; e < 3; e++) A[v * 3 + e] *= m; } } return g;
  };
  const egg = (x, y, z, a, b, d, c = CARVE, q = 0) => put(k.paint(new THREE.SphereGeometry(1, hi ? (q ? 7 : 11) : 5, hi ? (q ? 5 : 7) : 4), c), { at: [x, y, z], scale: [a, b, d] });
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // weathering: soot where rain never washes, i.e. on faces that look down and in deep folds
  const sooty = (g, lo = .62) => { const n = g.attributes.normal, c = g.attributes.color; for (let i = 0; i < n.count; i++) { const d = n.getY(i), m = d < -.05 ? 1 - (1 - lo) * Math.min(1, -d * 1.6) : 1 - .07 * d; for (let j = 0; j < 3; j++) c.array[i * 3 + j] *= m; } return g; };

  // ---- a draped stone person, 1.75 m tall before scaling, facing +z. pose: 'stand' | 'sit' | 'kneel' | 'nude'
  const person = (o = {}) => {
    const c = o.c ?? CARVE, g = [], pose = o.pose ?? 'stand', hy = o.hip ?? { stand: .96, sit: .5, kneel: .46, nude: .5 }[pose], H = [0, hy, 0], L = o.lean ?? [0, 0], C = [L[0], hy + .4 - (Math.abs(L[0]) + Math.abs(L[1])) * .25, L[1]], N = [C[0] * 1.2, C[1] + .14, C[2] * 1.2], w = o.w ?? 1, seg = hi ? 12 : 6;
    const hd = o.head ?? [N[0] + L[0] * .15, N[1] + .13, N[2] + .03 + L[1] * .2];
    g.push(tub([{ p: mix(H, C, -.15), r: [.17 * w, .13] }, { p: H, r: [.185 * w, .14] }, { p: mix(H, C, .45), r: [.135 * w, .105] }, { p: mix(H, C, .85), r: [.175 * w, .125] }, { p: C, r: [.19 * w, .12], f: .4 }, { p: mix(C, N, .55), r: [.13, .085], f: 0 }, { p: N, r: .062, f: 0 }, { p: mix(N, hd, .5), r: .058, f: 0 }], c, seg, pose === 'nude' ? 0 : .05, 6));
    g.push(egg(hd[0], hd[1], hd[2], .094, .125, .112, c)); if (hi) g.push(egg(hd[0], hd[1] - .012, hd[2] + .1, .014, .036, .024, c, 1), egg(hd[0], hd[1] - .055, hd[2] + .018, .07, .075, .08, c, 1));
    if (hi && !o.man && pose !== 'nude') g.push(egg(C[0], C[1] - .07, C[2] + .07, .145, .085, .075, c));
    if (hi && pose === 'stand') g.push(tub([{ p: mix(H, C, .5), r: [.14 * w, .11] }, { p: mix(H, C, .3), r: [.175 * w, .14] }, { p: [0, hy - .1, .01], r: [.24 * w, .2] }, { p: [0, hy - .2, .01], r: [.265 * w, .225] }, { p: [0, hy - .19, .01], r: [.2 * w, .17] }], c, 22, .09, 7));
    if (o.helm) { g.push(egg(hd[0], hd[1] + .055, hd[2] - .02, .118, .115, .14, c)); if (hi) g.push(egg(hd[0], hd[1] + .075, hd[2] + .085, .1, .03, .06, c, 1), plate([[-.27, -.2], [-.23, .06], [-.12, .2], [.04, .25], [.19, .17], [.15, .08], [0, .08], [-.12, -.02]], .06, c, [], .015).rotateY(-PI / 2).translate(hd[0], hd[1] + .08, hd[2] - .01)); }
    else if (o.veil) g.push(tub([{ p: [hd[0], hd[1] + .13, hd[2] - .03], r: .04 }, { p: [hd[0], hd[1] + .05, hd[2] - .03], r: [.115, .115] }, { p: [hd[0], hd[1] - .1, hd[2] - .06], r: [.12, .1] }, { p: [C[0], C[1] - .1, C[2] - .1], r: [.23, .1] }, { p: [H[0], hy - .1, -.12], r: [.26, .1] }], c, seg, .06, 6));
    else g.push(egg(hd[0], hd[1] + .03, hd[2] - .035, .095, .1, .105, c), ...(hi && !o.man ? [egg(hd[0], hd[1] + .02, hd[2] - .145, .05, .05, .05, c)] : []));
    if (pose === 'stand') g.push(tub([{ p: [0, hy + .12, 0], r: [.15 * w, .12] }, { p: [0, hy - .05, 0], r: [.2 * w, .16] }, { p: [.01, hy * .6, .03], r: [.21 * w, .18] }, { p: [.02, hy * .25, .04], r: [.25 * w, .21] }, { p: [.02, 0, .03], r: [.31 * w, .27] }], c, hi ? 24 : 8, .11, 8));
    if (pose === 'kneel') g.push(tub([{ p: [0, hy + .1, 0], r: [.17 * w, .14] }, { p: [0, hy - .08, .03], r: [.24 * w, .24] }, { p: [0, hy * .4, .06], r: [.29 * w, .36] }, { p: [0, 0, .03], r: [.33 * w, .42] }], c, hi ? 24 : 8, .09, 8));
    if (pose === 'sit') { const kx = o.knee ?? 0, dr = o.drop ?? hy; for (const s of [-1, 1]) g.push(tub([{ p: [s * .07, hy + .06, -.08], r: [.12, .13] }, { p: [kx * .6 + s * .11, hy + .05, .25], r: [.13, .125] }, { p: [kx + s * .14, hy, .47], r: [.115, .11] }, { p: [kx + s * .145, hy - .16, .54], r: [.115, .1] }, { p: [kx + s * .14, hy - dr * .65, .53], r: [.13, .115] }, { p: [kx + s * .14, hy - dr + .02, .55], r: [.17, .16] }], c, hi ? 18 : 6, .1, 6, [1, 0, 0]), egg(kx + s * .13, hy - dr + .035, .75, .05, .04, .1, c, 1)); g.push(tub([{ p: [kx, hy, .4], r: [.12, .06] }, { p: [kx, hy - .2, .47], r: [.14, .06] }, { p: [kx, hy - dr, .5], r: [.2, .1] }], c, hi ? 18 : 6, .16, 5)); }
    for (const [i, l] of (o.legs ?? []).entries()) { const s = i ? 1 : -1; g.push(tub([{ p: [s * .08, hy, 0], r: .1 }, { p: mix([s * .09, hy, 0], l[0], .5), r: .092 }, { p: l[0], r: .066 }, { p: mix(l[0], l[1], .35), r: .066 }, { p: l[1], r: .04 }], c, hi ? 7 : 5), egg(l[1][0], l[1][1] + .01, l[1][2] + .06, .045, .04, .11, c, 1)); }
    for (const [i, a] of (o.arms ?? []).entries()) if (a) { const s = i ? 1 : -1, sh = [C[0] + s * .185 * w, C[1] + .05, C[2]]; g.push(tub([{ p: mix(sh, a[0], -.12), r: .05 }, { p: sh, r: .072 }, { p: mix(sh, a[0], .5), r: .058 }, { p: a[0], r: .046 }, { p: mix(a[0], a[1], .35), r: .046 }, { p: a[1], r: .03 }], c, hi ? 7 : 5), egg(a[1][0], a[1][1], a[1][2], .042, .05, .042, c, 1)); if (hi && !o.man && !o.bare) g.push(tub([{ p: mix(sh, a[0], -.05), r: .08 }, { p: mix(sh, a[0], .35), r: .088 }, { p: mix(sh, a[0], .62), r: [.095, .1] }], c, 12, .1, 5)); }
    return g;
  };
  const pose = (g, at, yaw = 0, s = 1, roll = 0) => put(g, { at, rot: [0, yaw, roll], scale: s });
  const rock = (x, y, z, a, b, d, i) => { const g = new THREE.IcosahedronGeometry(1, hi ? 1 : 0), p = g.attributes.position; for (let q = 0; q < p.count; q++) { const m = .86 + hash(Math.round(p.getX(q) * 9) + i * 17, Math.round(p.getY(q) * 9) * 3 + Math.round(p.getZ(q) * 9)) * .28; p.setXYZ(q, p.getX(q) * m * a, p.getY(q) * m * b, p.getZ(q) * m * d); } g.computeVertexNormals(); return k.paint(g, CARVE, x, y, z); };
  const flame = (x, y, z, s = 1, c = CARVE) => [tub([{ p: [x, y, z], r: .05 * s }, { p: [x + .02 * s, y + .1 * s, z], r: .095 * s }, { p: [x - .02 * s, y + .22 * s, z], r: .07 * s }, { p: [x + .04 * s, y + .36 * s, z], r: .012 * s }], c, hi ? 10 : 5, .2, 4)];
  const rod = (a, b, r, c = CARVE, r2 = r) => k.rod(a, b, r, c, r2, hi ? 8 : 4);

  // ---- 1914: Bellona with sword and torch over the terrified and the dead. Units of about a man; scaled up below
  const war = () => {
    const g = [rock(0, .28, .2, .8, .62, .42, 1), rock(-.5, .1, .35, .5, .3, .42, 2), rock(.5, .12, .35, .5, .32, .42, 3), rock(.05, .7, .1, .42, .42, .28, 4)];
    g.push(...pose(person({ helm: 1, bare: 1, lean: [.02, .1], arms: [[[-.42, 1.6, .06], [-.34, 1.98, .12]], [[.46, 1.36, .08], [.72, 1.6, .2]]] }), [0, 1.0, .18], 0, 1.16));
    g.push(plate([[-.03, 0], [.03, 0], [.026, .62], [0, .72], [-.026, .62]], .02, CARVE).rotateZ(-.5).translate(-.38, 3.33, .32), box(.2, .035, .05, CARVE, -.39, 3.34, .32, 0, 0, -.5));                 // sword, raised
    g.push(rod([.8, 2.62, .4], [.88, 3.06, .43], .03, CARVE, .06), ...flame(.89, 3.05, .43, 1.1));
    // storm-blown cloak behind her
    const rows = [], M2 = hi ? 26 : 8; for (let i = 0; i <= 8; i++) { const v = i / 8, r = []; for (let j = 0; j <= M2; j++) { const u = j / M2 * 2 - 1, top = 2.62 + .62 * Math.sqrt(Math.max(0, 1 - u * u)) - .5 * u * u * u * u; r.push([u * (.86 - .26 * Math.sin(v * 2.6)) + .1 * v, top + (.95 - top) * v, .06 + Math.cos(u * 17 + v * 1.5) * .04 * (.35 + v) + .08 * u * u + .07]); } rows.push(r); } const cl = k.skin(rows, CARVE); g.push(cl, put(cl.clone(), { at: [0, 0, .27], scale: [1, 1, -1] }));
    g.push(...pose(person({ pose: 'kneel', lean: [.05, .2], arms: [[[-.2, .72, .42], [.0, 1.0, .38]], [[.28, .74, .4], [.1, 1.02, .38]]] }), [-.62, .18, .42], .5, .95));                                  // weeping
    g.push(...pose(person({ pose: 'kneel', veil: 1, lean: [-.05, .14], arms: [[[-.3, .66, .3], [-.3, .5, .55]], [[.3, .75, .28], [.24, .62, .55]]] }), [.12, .22, .42], -.1, .92));                       // the veiled mother
    g.push(...pose(person({ pose: 'nude', man: 1, w: 1.1, lean: [.1, .1], legs: [[[-.16, .32, .42], [-.2, 0, .2]], [[.2, .56, .36], [.22, .06, .42]]], arms: [[[-.34, 1.12, .2], [-.12, 1.36, .24]], [[.4, .72, .1], [.42, .42, .2]]] }), [.68, .16, .32], -.35, .98)); // a man shielding his face
    // the dead boy along the front
    g.push(tub([{ p: [-.42, .3, .72], r: [.09, .06] }, { p: [-.22, .33, .73], r: [.11, .085] }, { p: [0, .27, .74], r: [.1, .075] }, { p: [.16, .27, .73], r: [.1, .08] }], CARVE, 10), egg(-.55, .27, .74, .105, .085, .085), tub([{ p: [.14, .27, .76], r: .08 }, { p: [.38, .33, .78], r: .06 }, { p: [.62, .12, .74], r: .038 }], CARVE, 8), tub([{ p: [.14, .25, .68], r: .08 }, { p: [.4, .2, .68], r: .06 }, { p: [.68, .1, .68], r: .038 }], CARVE, 8), tub([{ p: [-.32, .32, .8], r: .05 }, { p: [-.26, .12, .86], r: .04 }, { p: [-.18, -.08, .87], r: .03 }], CARVE, 8));
    return g;
  };
  // ---- 1918: Peace enthroned, little winged Victory on her hand, a palm, the globe, corn, a family at rest
  const peace = () => {
    const g = [rock(-.5, .06, .35, .5, .26, .42, 5), rock(.5, .06, .35, .5, .26, .42, 6), box(1.0, 1.0, .42, CARVE, 0, .5, .16), box(1.3, .3, .72, CARVE, 0, .15, .34), box(.86, 1.5, .14, CARVE, 0, 1.4, .02)]; if (hi) g.push(cyl(.43, .43, .14, CARVE, 24, 0, 2.14, .02, PI / 2));
    g.push(...pose(person({ pose: 'sit', helm: 1, drop: .72, bare: 1, arms: [[[-.36, .82, .14], [-.52, 1.06, .3]], [[.38, .74, .12], [.42, .66, .42]]] }), [0, .98, .2], 0, 1.18));
    // Nike on her right hand
    const nk = person({ bare: 1, arms: [[[-.3, 1.5, .1], [-.26, 1.82, .14]], [[.3, 1.5, .1], [.3, 1.8, .16]]] }); for (const s of [-1, 1]) for (let i = 0; i < (hi ? 6 : 2); i++) nk.push(plate([[0, -.05], [.36, -.045], [.52, .02], [.36, .06], [0, .05]], .03, CARVE).rotateZ(1.15 - i * .3).translate(.07, 1.38 - i * .05, -.12 - i * .006)), s < 0 && put(nk.at(-1), { scale: [-1, 1, 1] }); g.push(...pose(nk, [-.64, 2.26, .56], .1, .4));
    // palm in her left
    g.push(k.tube([[.5, 1.62, .72], [.62, 2.2, .66], [.86, 2.76, .5]], .018, CARVE, 8, 5)); if (hi) for (let i = 0; i < 11; i++) { const t = i / 10, x = .55 + .31 * t * t + .02 * t, y = 1.95 + t * .8; for (const s of [-1, 1]) g.push(plate([[0, -.018], [.2, -.012], [.3 - t * .1, .02], [.16, .022], [0, .018]], .014, CARVE).rotateZ(PI / 2 - .35 - s * .75 - t * .2).translate(x, y, .68 - t * .17)); }
    // warrior at rest with the globe in his lap
    g.push(...pose(person({ pose: 'nude', man: 1, helm: 1, w: 1.12, lean: [0, .06], legs: [[[-.2, .56, .42], [-.2, .08, .44]], [[.18, .54, .42], [.2, .08, .5]]], arms: [[[-.34, .66, .16], [-.2, .74, .4]], [[.34, .66, .16], [.2, .72, .4]]] }), [-.66, .16, .3], .35, 1.0), k.ball(.2, CARVE, -.51, .98, .7));
    // mother, father and child
    g.push(...pose(person({ pose: 'kneel', lean: [0, .08], arms: [[[-.28, .68, .22], [-.06, .72, .36]], [[.28, .68, .2], [.1, .66, .38]]] }), [.42, .16, .55], -.25, .94), egg(.4, .92, .93, .06, .065, .06), egg(.46, .8, .9, .12, .07, .08)); g.push(...pose(person({ man: 1, w: 1.1, lean: [-.05, .04], arms: [[[-.3, 1.1, .16], [-.3, .92, .36]], [[.3, 1.08, .02], [.26, .84, .1]]] }), [.78, .2, .2], -.3, .96));
    if (hi) for (let i = 0; i < 16; i++) { const L = i < 8, u = (i % 8) / 7 * 2 - 1, X = L ? -.8 : .82, h = 1.95 - u * u * .22 + (i % 2) * .14 + (L ? 0 : .22), x = X + u * .24; g.push(k.tube([[X + u * .04, .5, .1], [X + u * .1, 1.2, .08], [x, h, .1]], .013, CARVE, 5, 4)); for (let q = 0; q < 3; q++) g.push(egg(x + u * .03 * q, h + q * .075, .12, .04 - q * .006, .055, .04, CARVE, 1)); }
    return g;
  };

  stone.push(blk(-R - .5, R + .5, 0, SPR + R + .5, 1.1, 1.44, DK));                 // closes the back
  // ---- walls. Two receding orders round the great arch
  const open = (r, n) => archPts(r * 2, SPR + r, 'round', n).map(([x, y]) => [x, Math.max(y, .001)]), wall = [[-W, 0], [W, 0], [W, ENT], [-W, ENT]];
  stone.push(plate(wall, .5, S, [open(R + .4, hi ? 44 : 14)]).translate(0, 0, ZF - .25), plate(wall, 1.15, S2, [open(R, hi ? 44 : 14)]).translate(0, 0, ZF - 1.07));
  stone.push(...mirror(blk(11.8, W, 0, ENT, -1.2, 1.4)));
  // rusticated base courses, pedestal blocks for the statuary, column plinths
  const base = (x0, x1, z1) => { for (let i = 0; i < 6; i++) stone.push(...mirror(hi ? plate([[x0 + .01, .46 + i * .56], [x1 - .01, .46 + i * .56], [x1 - .01, 1 + i * .56], [x0 + .01, 1 + i * .56]], z1 - ZF + .4, [S, S2, 0xc7c0b0][Math.floor(hash(i, x0 * 7) * 3)], [], .04).translate(0, 0, (z1 + ZF - .4) / 2) : i ? [] : blk(x0, x1, .4, 3.8, ZF - .4, z1))); };
  plain.push(...mirror([blk(5.75, 9.6, 0, .46, 2, 4.22, DK), blk(9.4, W + .12, 0, .46, -1.2, 4.12, DK)]));
  base(5.95, 9.35, 4.02); base(9.5, W, 3.94);
  plain.push(...mirror([blk(5.8, 9.42, 3.8, 3.98, 2.6, 4.2, S3), blk(9.42, W + .1, 3.78, 4.02, -1.2, 4.12, S3), blk(6.1, 9.25, 3.98, 4.3, 2.6, 4.06, S), blk(6.0, 9.35, 4.3, 4.42, 2.6, 4.14, S3)]));
  for (const s of [-1, 1]) extra.push(decal(card(1.9, .66, s * 7.65, 2.95, 4.045), 384, 128, (c, w, h) => { c.fillStyle = '#c9c3b5'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8d8676'; c.lineWidth = 5; c.strokeRect(6, 6, w - 12, h - 12); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 92px Georgia, serif'; c.fillStyle = '#f0ece0'; c.fillText(s < 0 ? '1914' : '1918', w / 2 + 2, h / 2 + 8); c.fillStyle = '#4b463c'; c.fillText(s < 0 ? '1914' : '1918', w / 2, h / 2 + 5); }, { glow: .42, key: 'wa-date' + s, rough: .9 }));
  // statuary
  plain.push(...pose(war(), [-7.67, 4.4, 2.95], 0, 1.62).map(g => sooty(g)), ...pose(peace(), [7.67, 4.4, 2.95], 0, 1.62).map(g => sooty(g)));

  // giant columns in pairs
  const ring = (r, t, x, y, z, c = S3) => k.paint(new THREE.TorusGeometry(r, t, hi ? 8 : 4, hi ? 32 : 10), c, x, y, z);
  const swag = (x0, x1, y, dip, z, r = .13, c = CARVE) => { const n = hi ? 11 : 5, g = []; for (let i = 0; i <= n; i++) { const t = i / n, s = Math.sin(t * PI); g.push(egg(x0 + (x1 - x0) * t, y - dip * s, z + .04 * s, r * (.65 + .55 * s), r * (.65 + .5 * s), r * .8, c, 1)); if (hi && i % 2) g.push(egg(x0 + (x1 - x0) * t + .03, y - dip * s - r * .7, z + .1, r * .5, r * .5, r * .45, c, 1)); } return g; };
  const giant = () => { const H = ENT - 4.02, r = .56, n = 20, prof = [[1.06, .62], [1, .85], [.995, 4.2], [.94, 8.4], [.86, H - .95], [.9, H - .82]]; if (!hi) return [k.column(H, r, S3, 'ionic', 8)];
    const m = n * 4, rows = prof.map(([q, y], i) => Array.from({ length: m }, (_, j) => { const f = i === 0 || i === 5 ? 1 : [1, .955, .925, .955][j % 4], a = -j / m * PI * 2; return [Math.cos(a) * r * q * f, y, Math.sin(a) * r * q * f]; })), sh = k.skin(rows, S3, { closeU: true }), A = sh.attributes.color.array, P = sh.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), q = y < 4.2 ? 1 : y < 8.4 ? 1 - (y - 4.2) / 4.2 * .055 : .94 - (y - 8.4) / 3.5 * .08, d = Math.hypot(P.getX(i), P.getZ(i)) / r / q; const v = d < .94 ? .7 : d < .975 ? .86 : 1; for (let e = 0; e < 3; e++) A[i * 3 + e] *= v; }
    const g = [sh, box(1.52, .2, 1.52, S3, 0, .1), lathe([[.74, .2], [.77, .29], [.72, .38], [.63, .42], [.62, .48], [.68, .55], [.6, .62]], S3, 24), lathe([[.5, H - .84], [.55, H - .8], [.5, H - .76], [.5, H - .56], [.68, H - .4]], S3, 24), box(1.42, .16, 1.42, S3, 0, H - .08), box(1.3, .3, 1.02, S3, 0, H - .33), ...swag(-.4, .4, H - .56, .16, .52, .07)];
    for (const s of [-1, 1]) { g.push(cyl(.33, .33, 1.16, S3, 20, s * .62, H - .5, 0, PI / 2)); for (const z of [-.58, .58]) g.push(ring(.27, .045, s * .62, H - .5, z, S3), ring(.14, .035, s * .62, H - .5, z, DK), egg(s * .62, H - .5, z, .07, .07, .06, S3, 1)); } return g; };
  for (const x of [10.2, 11.66]) plain.push(...mirror(put(giant(), { at: [x, 4.02, 3.38] })));
  plain.push(...mirror([blk(9.55, 9.72, 4.02, ENT, ZF, 3.14, S), blk(12.1, W, 4.02, ENT, ZF, 3.14, S)]));
  // bays above the statuary: garlanded round windows
  plain.push(...mirror([ring(.62, .13, 8.0, 14.3, ZF + .04), ring(.8, .05, 8.0, 14.3, ZF + .02), ...swag(7.05, 8.95, 13.62, .34, ZF + .08, .14), box(.36, .52, .3, S3, 8.0, 15.05, ZF + .1), blk(6.95, 9.1, 15.5, 15.72, ZF, 3.2, S3)])); glass.push(...mirror(cyl(.6, .6, .06, 0x232b30, hi ? 28 : 10, 8.0, 14.3, ZF + .01, PI / 2))); if (hi) bronze.push(...mirror([box(.05, 1.2, .05, BZ, 8.0, 14.3, ZF + .06), box(1.2, .05, .05, BZ, 8.0, 14.3, ZF + .06)]));

  // ---- the arch band with the theatres of war
  const r1 = R + .4, r2 = 6.1;
  plain.push(band(r1, r1 + .14, ZF - .1, 3.2, S3), band(r1 + .14, r2, ZF - .1, 3.08, S), band(r2, r2 + .12, ZF - .1, 3.18, S3), band(r2 + .12, r2 + .26, ZF - .1, 3.28, S3), band(R, R + .13, ZF - .6, 2.58, S3));
  plain.push(...mirror([blk(R - .06, 6.42, SPR - .36, SPR - .04, 1.6, 3.24, S3), blk(R - .02, 6.36, SPR - .62, SPR - .36, 1.6, 3.12, S)]));
  if (hi) for (let i = 0; i <= 14; i++) { const a = (i + .5) / 15 * PI, g = [put(box(.62, .09, .72, S3), { at: [0, R - .045, 1.95] }), put(egg(0, 0, 0, .15, .03, .15, S3, 1), { at: [0, R - .09, 1.95] })]; plain.push(...put(g, { at: [0, SPR, 0], rot: [0, 0, a - PI / 2] })); }
  const names = ['BELGIUM', 'ITALY', 'DARDANELLES', 'FRANCE', 'MESOPOTAMIA', 'EGYPT', 'NORTH SEA'], cut = [0]; { const w = names.map(n => [...n].reduce((q, l) => q + (l === 'I' ? .55 : l === 'M' ? 1.25 : l === ' ' ? .4 : 1), 0) + 2.3), T = w.reduce((a, b) => a + b); let s = 0; for (const v of w) cut.push((s += v) / T); }
  { const g = new THREE.RingGeometry(r1 + .15, r2 - .01, hi ? 60 : 20, 1, 0, PI); extra.push(decal(k.paint(g, 0xffffff, 0, SPR, 3.092), 2048, 2048, (c, w) => { const m = w / (r2 * 2 - .02), mid = (r1 + .14 + r2) / 2 * m; c.fillStyle = '#3f3a31'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 54px Georgia, serif'; names.forEach((n, i) => { const a0 = PI * (1 - (cut[i] + cut[i + 1]) / 2), step = [...n].map(q => c.measureText(q).width + 5), T = step.reduce((a, b) => a + b); let s = -T / 2; [...n].forEach((q, j) => { const a = a0 - (s + step[j] / 2) / mid; s += step[j]; c.save(); c.translate(w / 2 + Math.cos(a) * mid, w / 2 - Math.sin(a) * mid); c.rotate(PI / 2 - a); c.fillText(q, 0, 4); c.restore(); }); }); }, { clear: 1, key: 'wa-names', rough: .9 })); }
  for (let i = 1; i < 7; i++) { const a = PI * (1 - cut[i]), m = (r1 + .14 + r2) / 2; if (i !== 3 && i !== 4 || 1) plain.push(ring(.17, .045, Math.cos(a) * m, SPR + Math.sin(a) * m, 3.1), egg(Math.cos(a) * m, SPR + Math.sin(a) * m, 3.1, .09, .09, .07)); }
  // keystone: scrolled console with a helmeted head, laurels spreading over the spandrels
  plain.push(plate([[-.4, SPR + r2 + .05], [.4, SPR + r2 + .05], [.62, 16.3], [-.62, 16.3]], .8, S3, [], hi ? .04 : 0).translate(0, 0, 3.1), cyl(.3, .3, 1.24, S3, hi ? 18 : 8, 0, 16.32, 3.45, 0, 0, PI / 2), blk(-.85, .85, 16.5, ENT, 2.8, 3.7, S3));
  plain.push(...[egg(0, 15.45, 3.55, .3, .42, .34), egg(0, 15.72, 3.5, .37, .34, .42), egg(0, 15.4, 3.88, .055, .11, .08), egg(0, 15.58, 3.83, .2, .05, .09), egg(0, 15.2, 3.7, .17, .15, .18), ...swag(-.62, .62, 15.25, .42, 3.5, .13)].map(g => sooty(g)));
  if (hi) { const leaf = (x, y, r, s) => put(egg(0, 0, 0, .27, .1, .07, CARVE, 1), { at: [x, y, 3.06], rot: [0, 0, r], scale: s }); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const t = i / 8, x = 1.35 + t * 3.6, y = 16.0 - t * t * 1.1 - t * .25, a = -.12 - t * .5; for (const q of [-1, 1]) plain.push(put(leaf(0, 0, q * .6 + a, 1.05 - t * .35), { at: [x, y + q * .13, 0] })), s < 0 && put(plain.at(-1), { scale: [-1, 1, 1] }); } }

  // ---- main entablature, breaking forward over the columns
  const ent = (x0, x1, z, sides = 1) => { const L = (y0, y1, o, c = S3) => plain.push(blk(x0 - o * sides, x1 + o * sides, y0, y1, -1.1, z + o, c)); L(ENT, 17.12, 0, S); L(17.12, 17.42, .05, S); L(17.42, 17.52, .13); L(17.52, 18.24, .0, S); L(18.24, 18.34, .1); L(18.52, 18.62, .32); L(18.62, 18.88, .62); L(18.88, 19, .7); L(19, TOP, .78); L(18.34, 18.52, .12, DK); if (hi) { const n = Math.round((x1 - x0) / .3); for (let i = 0; i <= n; i++) plain.push(box(.16, .19, .16, S3, x0 + (x1 - x0) * i / n, 18.43, z + .19)); } };
  ent(-W, W, 3.1); ent(9.55, W, 3.9); ent(-W, -9.55, 3.9);
  extra.push(decal(card(10.6, .62, 0, 17.88, 3.112), 1536, 90, (c, w, h) => { c.fillStyle = '#39342b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 74px Georgia, serif'; if ('letterSpacing' in c) c.letterSpacing = '22px'; c.fillText('WATERLOO STATION', w / 2 + 10, h / 2 + 5); }, { clear: 1, key: 'wa-frieze', rough: .9 }));

  // ---- attic storey
  const AT = 23.2, aw = [4.9, 6.55, 8.2], holes = [...aw, ...aw.map(x => -x)].map(x => ({ x, y: .95, w: .95, h: 1.9, rise: 'flat' }));
  stone.push(k.wallWith(23.6, AT - TOP, .45, S, holes).translate(0, TOP, 2.5), ...mirror(blk(11.3, 11.8, TOP, AT, -1.1, 2.4, S))); glass.push(...mirror(blk(4, 9, TOP + .8, TOP + 3, 2.2, 2.32, 0x2b343a)));
  if (hi) for (const x of aw) { plain.push(...mirror([blk(x - .66, x + .66, 20.02, 20.14, 2.7, 2.95, S3), blk(x - .62, x + .62, 22.0, 22.14, 2.7, 2.9, S3), box(.2, .34, .16, S3, x, 21.98, 2.82), blk(x - .6, x - .475, 20.14, 22, 2.7, 2.8, S3), blk(x + .475, x + .6, 20.14, 22, 2.7, 2.8, S3)])); bronze.push(...mirror([box(.05, 1.9, .06, 0xd8d6cc, x, 21.05, 2.38), box(.95, .05, .06, 0xd8d6cc, x, 21.05, 2.38), box(.95, .05, .06, 0xd8d6cc, x, 21.5, 2.38)].map(g => g))); }
  plain.push(...mirror([blk(9.6, 11.95, TOP, AT, 2, 3.25, S), blk(9.45, 12.05, TOP, TOP + .5, 2, 3.4, S3), blk(9.95, 11.6, 20.2, 22.5, 3.2, 3.32, S3), ...swag(10.1, 11.45, 22.0, .5, 3.42, .17), egg(10.78, 20.85, 3.36, .3, .42, .12)]));
  const cap = (x0, x1, z) => plain.push(blk(x0 - .1, x1 + .1, AT - .5, AT - .36, -1.1, z + .1, S3), blk(x0 - .22, x1 + .22, AT - .12, AT + .1, -1.1, z + .24, S3), blk(x0 - .34, x1 + .34, AT + .1, AT + .28, -1.1, z + .36, S3)); cap(-11.8, 11.8, 2.75); cap(9.6, 11.95, 3.25); cap(-11.95, -9.6, 3.25);
  plain.push(blk(-11.7, 11.7, AT + .28, AT + .95, 1.9, 2.6, S), blk(-11.8, 11.8, AT + .95, AT + 1.1, 1.8, 2.7, S3));
  // Britannia's pedestal with a cartouche and scrolls
  plain.push(blk(-2.9, 2.9, TOP, 24.4, 1.2, 3.35, S), blk(-3.05, 3.05, TOP, TOP + .55, 1.2, 3.55, S3), blk(-3.1, 3.1, 24.1, 24.28, 1.1, 3.55, S3), blk(-3.25, 3.25, 24.28, 24.5, 1, 3.72, S3), blk(-1.75, 1.75, 24.5, 25.4, 1.1, 3.5, S), blk(-1.85, 1.85, 25.4, 25.56, 1.0, 3.6, S3));
  { const v = []; for (let i = 0; i <= 14; i++) { const t = i / 14; v.push([2.9 + 1.35 * t, 19.8 + 3.6 * (1 - t) ** 2.1]); } plain.push(...mirror([plate([[2.8, TOP + .1], [4.25, TOP + .1], ...v.reverse()], .6, S3).translate(0, 0, 2.95), cyl(.36, .36, .7, S3, hi ? 20 : 8, 4.1, 19.72, 2.95, PI / 2), cyl(.26, .26, .7, S3, hi ? 18 : 8, 3.12, 23.2, 2.95, PI / 2)])); }
  { const sh = []; for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; sh.push([Math.cos(a) * .95 * (1 - .12 * Math.sin(a)), Math.sin(a) * 1.25]); } plain.push(plate(sh, .3, S3, [], hi ? .08 : 0).translate(0, 21.9, 3.42), egg(0, 21.9, 3.52, .72, 1.0, .17), ...swag(-2.55, -.85, 23.1, .8, 3.45, .19), ...swag(.85, 2.55, 23.1, .8, 3.45, .19), ...mirror(tub([{ p: [2.55, 23.1, 3.42], r: .1 }, { p: [2.55, 22.3, 3.45], r: .17 }, { p: [2.5, 21.3, 3.42], r: .05 }], CARVE, hi ? 10 : 5, .15, 5)));
    // an anchor-and-wheel device on the shield: winged wheel of the railway
    plain.push(ring(.34, .06, 0, 21.9, 3.69, CARVE), egg(0, 21.9, 3.7, .08, .08, .06)); if (hi) { for (let i = 0; i < 4; i++) plain.push(box(.68, .04, .05, CARVE, 0, 21.9, 3.69, 0, 0, i * PI / 4)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) plain.push(box(.5 - i * .08, .07, .06, CARVE, s * (.62 - i * .03), 22.08 - i * .11, 3.62, 0, 0, s * (.35 - i * .12))); } }

  // ---- Britannia enthroned, torch aloft, shield and trident; children with wreath and captured colours beside her
  { const g = [box(1.1, .55, .8, CARVE, 0, .27, 0), box(.95, .62, .16, CARVE, 0, .8, -.3), rock(-1.02, -.3, .1, .24, .22, .26, 8), rock(1.06, -.3, .1, .24, .22, .26, 9)];
    g.push(...person({ pose: 'sit', helm: 1, bare: 1, knee: .04, arms: [[[-.38, 1.14, .06], [-.42, 1.5, .12]], [[.4, .74, .06], [.46, .62, .34]]] }));
    g.push(rod([-.42, 1.4, .12], [-.44, 1.78, .13], .022, CARVE, .05), cyl(.075, .04, .06, CARVE, 10, -.44, 1.78, .13)); gold.push(...pose(flame(-.44, 1.8, .13, 1.05, GILT), [0, 25.56, 2.35], 0, 2.35));
    g.push(rod([.54, 0, .46], [.38, 1.75, .1], .016)); for (const s of [-1, 0, 1]) g.push(rod([.38 + s * .07, 1.74, .1], [.375 + s * .075, 1.98, .08], .012)); g.push(rod([.29, 1.75, .1], [.47, 1.75, .1], .014));
    const sh = put([cyl(.3, .3, .05, DK, hi ? 28 : 10, 0, 0, 0, PI / 2), ring(.29, .025, 0, 0, .025, CARVE), ...[0, PI / 2].map(a => box(.56, .11, .05, S3, 0, 0, .04, 0, 0, a)), ...[PI / 4, -PI / 4].map(a => box(.56, .06, .03, S3, 0, 0, .035, 0, 0, a))], { at: [.52, .4, .5], rot: [-.12, .25, 0], scale: [1, 1.2, 1] }); g.push(...sh);
    const kid = (o) => person({ pose: 'nude', man: 1, w: 1.15, ...o }); g.push(...pose(kid({ lean: [-.04, .06], legs: [[[-.14, .5, .4], [-.16, .05, .42]], [[.14, .48, .4], [.18, .05, .36]]], arms: [[[-.32, .84, .14], [-.3, 1.06, .32]], [[.32, .8, .14], [.12, .98, .36]]] }), [-1.0, -.42, .22], -.35, .62), put(ring(.17, .045, 0, 0, 0, CARVE), { at: [-1.1, .24, .42], rot: [0, -.3, 0] }));
    g.push(...pose(kid({ lean: [.04, .04], legs: [[[-.14, .5, .4], [-.16, .05, .42]], [[.14, .48, .4], [.18, .05, .36]]], arms: [[[-.3, .7, .2], [-.1, .78, .36]], [[.34, .96, .1], [.38, 1.2, .16]]] }), [1.04, -.42, .22], .35, .62), rod([1.24, -.4, .32], [1.36, .75, .2], .018), tub([{ p: [1.36, .72, .2], r: [.03, .03] }, { p: [1.24, .5, .2], r: [.12, .05] }, { p: [1.2, .2, .22], r: [.14, .06] }, { p: [1.24, -.1, .24], r: [.1, .04] }], CARVE, hi ? 14 : 6, .2, 5));
    plain.push(...pose(g, [0, 25.56, 2.35], 0, 2.35).map(q => sooty(q))); }

  // ---- slate mansard, closing the gap to the station roof behind
  roof.push(put(plate([[-2.4, 23.9], [1.95, 23.9], [1.5, 27.5], [-2.4, 27.5]].reverse().map(([a, b]) => [-a, b]).reverse(), 23.2, SLATE), { rot: [0, PI / 2, 0] }), blk(-11.75, 11.75, 27.5, 27.75, -2.3, 1.68, LEAD), ...mirror(blk(11.55, 11.7, 23.9, 27.6, 1.45, 2.0, LEAD)));
  for (const x of [5.0, 8.2]) { plain.push(...mirror([k.wallWith(1.5, 2.3, .3, S, [{ x: 0, y: .35, w: .95, h: 1.55, rise: 'round' }]).translate(x, 24.4, 2.3), blk(x - .75, x + .75, 24.4, 26.7, 1.4, 2.0, S2)])); roof.push(...mirror(plate(archPts(1.9, .75, 'segment', hi ? 10 : 4), 1.1, LEAD).translate(x, 26.6, 2.05))); glass.push(...mirror(blk(x - .55, x + .55, 24.6, 26.4, 2.0, 2.18, 0x2b343a))); }

  // ---- the great fan window: clock in its sunburst
  const ZG = 1.62, CY = SPR + 1.72;
  { const s = new THREE.Shape(); s.absarc(0, 0, R + .02, 0, PI); const g = new THREE.ShapeGeometry(s, hi ? 40 : 14), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / (2 * R) + .5, p.getY(i) / R); extra.push(decal(k.paint(g, 0xffffff, 0, SPR, ZG), 512, 256, (c, w, h) => { const q = c.createRadialGradient(w / 2, h, 20, w / 2, h, w * .52); q.addColorStop(0, '#6d5a3c'); q.addColorStop(.5, '#474235'); q.addColorStop(1, '#2f3232'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(20,24,26,.5)'; c.lineWidth = 4; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, h - i * 34); c.lineTo(w / 2, h - 60 - i * 34); c.lineTo(w, h - i * 34); c.stroke(); } c.fillStyle = 'rgba(150,175,190,.16)'; c.beginPath(); c.moveTo(90, 0); c.lineTo(210, 0); c.lineTo(110, h); c.lineTo(-10, h); c.fill(); c.beginPath(); c.moveTo(330, 0); c.lineTo(370, 0); c.lineTo(270, h); c.lineTo(230, h); c.fill(); }, { glow: 3.6, key: 'wa-fan', rough: .12 })); }
  const bar = (a, r0, r3, t = .07, d = .12) => bronze.push(put(box(r3 - r0, t, d, BZ), { at: [Math.cos(a) * (r0 + r3) / 2, SPR + Math.sin(a) * (r0 + r3) / 2, ZG + .07], rot: [0, 0, a] }));
  const NB = hi ? 20 : 10; for (let i = 0; i <= NB; i++) { const a = i / NB * PI, main = i % 4 === 0; bar(a, i % 2 ? 3.05 : 1.2, R, main ? .13 : .06, main ? .2 : .1); }
  for (const r of [3.05, 3.95]) bronze.push(band(r - .05, r + .05, ZG, ZG + .15, BZ)); bronze.push(band(R - .14, R + .02, ZG - .02, ZG + .2, BZ));
  // rays, alternately long and short, straight and flaming
  const NR = hi ? 32 : 16; for (let i = 0; i < NR; i++) { const a = i / NR * PI * 2, l = i % 2 ? .42 : .74, w = .1; gold.push(plate([[1.02, -w], [1.02 + l * .5, -w * .55 + (i % 2 ? .03 : 0)], [1.02 + l, 0], [1.02 + l * .5, w * .55 + (i % 2 ? .03 : 0)], [1.02, w]], .07, GILT).rotateZ(a).translate(0, CY, ZG + .3)); }
  gold.push(ring(1.02, .075, 0, CY, ZG + .42, GILT)); bronze.push(cyl(1.02, 1.02, .3, BZ, hi ? 40 : 14, 0, CY, ZG + .24, PI / 2));
  extra.push(decal(k.paint(new THREE.CircleGeometry(.98, hi ? 44 : 18), 0xffffff, 0, CY, ZG + .41), 512, 512, (c, w) => { const m = w / 2; c.fillStyle = '#e9e4d3'; c.fillRect(0, 0, w, w); c.translate(m, m); c.fillStyle = c.strokeStyle = '#1b1a18'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, m - 14, 0, PI * 2); c.stroke(); c.beginPath(); c.arc(0, 0, m - 42, 0, PI * 2); c.stroke(); for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * PI / 30); c.fillRect(i % 5 ? -2 : -5, -m + 14, i % 5 ? 4 : 10, 28); c.restore(); } c.font = '700 60px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { c.save(); c.rotate(i * PI / 6); c.translate(0, -m + 82); c.scale(.72, 1); c.fillText(t, 0, 0); c.restore(); }); const hand = (a, l, b) => { c.save(); c.rotate(a); c.beginPath(); c.moveTo(-b, 34); c.lineTo(-b * .8, -l * .7); c.lineTo(0, -l); c.lineTo(b * .8, -l * .7); c.lineTo(b, 34); c.fill(); c.restore(); }; hand((10 + 9 / 60) * PI / 6, 118, 12); hand(9 * PI / 30, 186, 8); c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill(); }, { glow: 1.2, key: 'wa-clock' }));

  // ---- entrance screen under the window: dedication, columns, the stairs climbing to the concourse
  plain.push(blk(-R, R, 7.35, SPR - .16, 1.45, 2.05, S), blk(-R, R, SPR - .16, SPR + .04, 1.45, 2.25, S3), blk(-R, R, 7.2, 7.36, 1.45, 2.14, S3));
  extra.push(decal(card(8.9, .74, 0, 7.9, 2.06), 1536, 128, (c, w, h) => { c.fillStyle = '#39342b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 47px Georgia, serif'; if ('letterSpacing' in c) c.letterSpacing = '5px'; c.fillText('DEDICATED TO THE EMPLOYEES OF THE COMPANY', w / 2, 38); c.fillText('WHO FELL IN THE WAR', w / 2, 94); }, { clear: 1, key: 'wa-ded', rough: .9 }));
  for (const x of [1.62]) plain.push(...mirror([k.column(7.2 - FLOOR, .27, S3, 'doric', hi ? 18 : 8).translate(x, FLOOR, 1.86), blk(R - .3, R + .02, FLOOR, 7.2, 1.45, 2.05, S)]));
  extra.push(decal(card(R * 2, 7.35 - FLOOR + .05, 0, (7.35 + FLOOR) / 2, 1.52), 1024, 640, (c, w, h) => {
    const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#5a4c38'); q.addColorStop(.45, '#8a744f'); q.addColorStop(.62, '#5f5444'); q.addColorStop(1, '#3a352e'); c.fillStyle = q; c.fillRect(0, 0, w, h); const vx = w / 2, vy = h * .4;
    c.fillStyle = '#d9c08a'; c.fillRect(w * .3, h * .2, w * .4, h * .24); c.fillStyle = '#6b5c44'; for (let i = 0; i < 7; i++) c.fillRect(w * (.3 + i * .0655), h * .2, 9, h * .24); c.fillStyle = '#4a4033'; c.fillRect(w * .29, h * .185, w * .42, 12);
    for (const s of [-1, 1]) { c.fillStyle = '#6f634f'; c.beginPath(); c.moveTo(vx + s * w * .5, 0); c.lineTo(vx + s * w * .2, h * .16); c.lineTo(vx + s * w * .2, h * .46); c.lineTo(vx + s * w * .5, h); c.fill(); c.fillStyle = '#857660'; for (const t of [.26, .34, .44]) { c.fillRect(vx + s * w * t - 9, h * (.16 - (t - .2) * .5), 18, h * (.3 + (t - .2) * 2)); } }
    for (let i = 0; i < 15; i++) { const t = (i / 15) ** 1.45, y = h * (.45 + t * .55), y2 = h * (.45 + ((i + 1) / 15) ** 1.45 * .55), hw = w * (.2 + t * .32); c.fillStyle = '#332e27'; c.fillRect(vx - hw, y, hw * 2, y2 - y + 1); c.fillStyle = i > 9 ? '#a59b86' : '#8d8069'; c.fillRect(vx - hw, y, hw * 2, (y2 - y) * .42); }
    for (const x of [.3, .5, .7]) { const l = c.createRadialGradient(w * x, h * .12, 2, w * x, h * .12, 60); l.addColorStop(0, '#fff2cc'); l.addColorStop(.25, '#e8c98a'); l.addColorStop(1, 'rgba(230,190,120,0)'); c.fillStyle = l; c.fillRect(w * x - 60, h * .12 - 60, 120, 120); }
    c.strokeStyle = '#2a241c'; c.lineWidth = 7; for (const s of [-.33, .33]) { c.beginPath(); c.moveTo(vx + w * s * .45, h * .36); c.lineTo(vx + w * s, h * .82); c.stroke(); }
    // a few travellers on the stairs
    for (const [x, y, s, a] of [[.18, .8, 1.25, '#20242c'], [.4, .62, .72, '#4a3230'], [.45, .6, .66, '#22282a'], [.62, .7, .95, '#2b2f3a'], [.83, .86, 1.35, '#3b2f28']]) { c.fillStyle = a; const X = x * w, Y = y * h, u = 62 * s; c.fillRect(X - u * .16, Y - u * .9, u * .13, u * .9); c.fillRect(X + u * .03, Y - u * .9, u * .13, u * .8); c.beginPath(); c.ellipse(X, Y - u * 1.25, u * .24, u * .48, 0, 0, 7); c.fill(); c.fillStyle = '#7a5a45'; c.beginPath(); c.arc(X, Y - u * 1.86, u * .14, 0, 7); c.fill(); }
  }, { glow: .75, key: 'wa-stairs', rough: .7 }));
  // steps, with nosings, and brass handrails
  for (let i = 0; i < 9; i++) { const z = 4.95 - i * .37, hw = z > 3.05 ? 5.62 : R + .02; plain.push(blk(-hw, hw, i * .16, (i + 1) * .16, 1.45, z, [S2, DK, S][i % 3])); if (hi) plain.push(box(hw * 2, .03, .03, S3, 0, (i + 1) * .16 - .02, z + .012)); }
  if (hi) for (const x of [-1.62, 1.62]) { gold.push(k.tube([[x, .72, 5.0], [x, 1.02, 4.86], [x, 2.36, 2.0]], .028, 0x9b7a3c, 10, 8)); for (const [z, y] of [[4.8, .16], [3.35, .8], [2.2, 1.28]]) gold.push(cyl(.022, .022, .95, 0x9b7a3c, 8, x, y + .47, z)); }
  // bronze lanterns: one between each pair of doors and the arch, two on the pedestals' inner cheeks
  for (const [x, y, z, s] of [[-3.15, 6.35, 2.5, 1], [0, 6.35, 2.5, 1], [3.15, 6.35, 2.5, 1]]) { glow.push(cyl(.2 * s, .14 * s, .5 * s, 0xffd9a0, hi ? 8 : 6, x, y, z)); bronze.push(cyl(.05, .26 * s, .18, BZ, hi ? 8 : 6, x, y + .34, z), cyl(.15, .05, .1, BZ, 8, x, y - .3, z), rod([x, y + .4, z], [x, 7.3, z], .018, BZ)); if (hi) for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; bronze.push(rod([x + Math.cos(a) * .15, y - .25, z + Math.sin(a) * .15], [x + Math.cos(a) * .21, y + .25, z + Math.sin(a) * .21], .012, BZ)); } }

  // ---- grime: darker at the foot and streaked beneath the cornices
  const age = g => k.shade(g, (x, y, z, c) => { let m = 1; if (y < 1.6) m *= .84 + y * .1; if (y > 15.6 && y < 16.79 && z < 3.2) m *= .8; if (y > 22.5 && y < 23.1 && z < 2.8) m *= .86; if (y > 18.2 && y < 18.53) m *= .8; if (z < 2.6 && y > 1.4 && y < 13.4 && Math.abs(x) < 4.72) m *= .9; c.multiplyScalar(m * .87); });
  stone.forEach(age); plain.forEach(age);
  const flat = L => k.merge(L.flat(4).map(g => g.index ? g.toNonIndexed() : g)); extra.push({ geo: flat(stone), mat: flood(k, 'stone') }, { geo: flat(plain), mat: flood(k, 'plain') });
  return { joints: { front: { at: [0, 0, 0], rot: [0, FACE, 0], parts: { matte: bronze, gold, roof, window: glass, glow }, extra } } };
}
