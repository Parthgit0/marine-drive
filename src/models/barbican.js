// The three Barbican towers on their true footprints. One tower is described once, in its own plan (u along B-A, v along B-C, B the right-angled prow),
// then set out three times: Cromwell and Shakespeare are turned copies, Lauderdale is their mirror image.
// Each has three pointed prows (the living rooms) that step out past the runs of balcony between them, and piers split in two with the balconies passing through.
export const meta = {
  id: 'barbican', name: 'Barbican towers',
  about: 'Cromwell, Shakespeare and Lauderdale are 123 m tall, and were among the tallest homes in Europe when finished in the 1970s.',
  kind: 'landmark', at: [51.5200, -0.0938],
  replaces: [409, 410, 411],
};
const TOWERS = [ // corners A and B on the map, and which way C lies
  { name: 'Shakespeare', A: [-57.4, -42.5], B: [-68.5, -10.9], C: [-91.8, -19.7] },
  { name: 'Cromwell', A: [53.9, -82], B: [85.4, -71], C: [76.7, -47.7] },
  { name: 'Lauderdale', A: [-187.1, -4.3], B: [-219.2, 4.7], C: [-212, 28.5] },
];
const CON = 0x958f85, LIP = 0xa29c92, TIMBER = 0x4a3526, DECK = 7.9, Y0 = 13.4, FL = 2.76, N = 36; // podium deck, first balcony, storey, ordinary floors

let conc, glaz;
const COMMON = `varying vec3 gP, gN; uniform float uNight;
float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
const hook = (k, m, key, color, glow, rough = '') => {
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP, gN; varying vec2 gU;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngP = position; gN = normal; gU = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 gU;\n' + COMMON).replace('#include <color_fragment>', '#include <color_fragment>\n' + color).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + rough).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + glow);
  };
  m.customProgramCacheKey = () => key; m.name = key; return m;
};
// ---- pick-hammered concrete: granite chips up close, a day-joint at every lift, rain streaks down the piers
const concrete = k => conc ??= hook(k, new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .93 }), 'barbican-concrete', `{
  vec3 N = normalize(gN); float px = length(fwidth(gP)), side = 1. - smoothstep(.3, .7, abs(N.y));
  float big = gn(gP * .16), mid = gn(gP * vec3(1.1, .5, 1.1)), run = gn(vec3(gP.x * 2.6, gP.y * .07, gP.z * 2.6));
  diffuseColor.rgb *= .80 + big * .22 + mid * .16; diffuseColor.rgb *= 1. - side * smoothstep(.5, .85, run) * .26;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.05, .99, .91), big);
  float near = clamp(1. - px * 22., 0., 1.); if (near > 0.) { float g = gn(gP * 46.), c = gn(gP * 95.); diffuseColor.rgb *= 1. + ((g - .5) * .55 - step(.72, c) * .22) * near; }
  float j = abs(fract((gP.y - ${Y0.toFixed(2)}) / ${FL.toFixed(2)} + .5) - .5) * ${FL.toFixed(2)}; diffuseColor.rgb *= 1. - (1. - smoothstep(.02, .05, j)) * .3 * side * clamp(1. - px * 9., 0., 1.);
}`, `if (uNight > .01) totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .7, .42) * uNight * (.04 + .34 * exp(-max(0., gP.y - 8.) * .3));`);
// ---- a wall of sliding timber windows. uv: x counts panes, y counts storeys; y below zero is the double-height lobby
const glazing = k => glaz ??= hook(k, new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .12, metalness: .15 }), 'barbican-windows', `
  vec2 cU = floor(gU), fU = fract(gU), wU = fwidth(gU); bool lobby = gU.y < 0.; if (lobby) { cU = vec2(cU.x, -1.); fU.y = gU.y + 1.; }
  float rm = gh(vec3(floor(cU.x / 3.), cU.y, 7.)), pn = gh(vec3(cU, 3.));
  float fr = 1. - smoothstep(.05, .05 + wU.x * 1.2 + .004, min(fU.x, 1. - fU.x)); fr = max(fr, 1. - smoothstep(.035, .035 + wU.y * 1.2 + .004, min(fU.y, abs(.84 - fU.y)))); if (lobby) fr = max(fr * .8, 1. - smoothstep(.008, .012 + wU.y, abs(fU.y - .5)));
  float blind = lobby ? 0. : step(.62, pn) * step(1. - gh(vec3(cU, 9.)) * 1.1, fU.y); float fold = .82 + .18 * sin(fU.x * 50.) * clamp(1. - wU.x * 16., 0., 1.);
  vec3 gl = mix(diffuseColor.rgb, vec3(.42, .39, .34) * (.7 + rm * .5) * fold, blind * .8); gl *= .75 + pn * .5; fr = clamp(fr, 0., 1.);
  diffuseColor.rgb = mix(gl, vec3(.075, .042, .026), fr);`,
  `{ float on = lobby ? 1. : step(.52, rm) * (.35 + .65 * pn); vec3 lamp = mix(vec3(1., .62, .30), vec3(1., .82, .58), gh(vec3(floor(cU.x / 3.), cU.y, 1.))); totalEmissiveRadiance += lamp * on * (lobby ? .06 + uNight * .9 : uNight * (.55 + .5 * fU.y) * mix(1., .6, blind)) * (1. - fr); }`,
  'roughnessFactor = mix(roughnessFactor, .8, max(fr, blind * .6));');

export function build(k, detail) {
  const far = detail > 0, { hash, clamp } = k, col = new k.THREE.Color(), B = {}, tmp = new k.THREE.Color();
  // ---- a bag of triangles per material; quads turn themselves to face the way their normal says
  const bag = s => B[s] ??= { p: [], n: [], c: [], t: [] };
  const tri = (s, P, Nn, C, T) => { const g = bag(s), [a, b, c] = P, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-9) return; const m = [0, 1, 2].map(i => Nn[0][i] + Nn[1][i] + Nn[2][i]), o = n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0 ? [0, 2, 1] : [0, 1, 2]; for (const i of o) { g.p.push(...P[i]); const q = Nn[i], l = Math.hypot(...q) || 1; g.n.push(q[0] / l, q[1] / l, q[2] / l); g.c.push(...C[i]); g.t.push(...(T ? T[i] : [0, 0])); } };
  const rgb = (h, f = 1) => { col.set(h); return [col.r * f, col.g * f, col.b * f]; };
  const quad = (s, a, b, c, d, n, C, T) => { const Q = Array.isArray(n[0]) ? n : [n, n, n, n], K = Array.isArray(C[0]) ? C : [C, C, C, C]; tri(s, [a, b, c], [Q[0], Q[1], Q[2]], [K[0], K[1], K[2]], T && [T[0], T[1], T[2]]); tri(s, [a, c, d], [Q[0], Q[2], Q[3]], [K[0], K[2], K[3]], T && [T[0], T[2], T[3]]); };
  const extra = [], parts = { concrete2: [] };

  TOWERS.forEach((tw, ti) => {
    const ax = tw.A[0] - tw.B[0], az = tw.A[1] - tw.B[1], L = Math.hypot(ax, az), e1 = [ax / L, az / L]; let e2 = [-e1[1], e1[0]]; if (e2[0] * (tw.C[0] - tw.B[0]) + e2[1] * (tw.C[1] - tw.B[1]) < 0) e2 = [-e2[0], -e2[1]];
    const W = ([u, v], y) => [tw.B[0] + e1[0] * u + e2[0] * v, y, tw.B[1] + e1[1] * u + e2[1] * v], D = ([u, v], y = 0) => [e1[0] * u + e2[0] * v, y, e1[1] * u + e2[1] * v];
    const add = (a, b, f = 1) => [a[0] + b[0] * f, a[1] + b[1] * f], mix = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], unit = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); return [d[0] / l, d[1] / l]; }, len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    const out = (a, b) => { const d = unit(a, b); return [d[1], -d[0]]; }; // going B, A, C the outside is on this hand
    // ---- plan. Prows run pier, point, pier; bays run pier to pier along the main walls
    const A = [33.1, .1], C2 = [8.8, 31.5], cd = unit([25.5, 8.8], [8.8, 31.4]), ca0 = [24.7, 9.9], c0 = add(C2, cd, -7.6), cn = [cd[1], -cd[0]];
    const prow = (a, c, b, push, top) => ({ prow: true, legs: [[a, c], [c, b]], push, top }), run = (a, b, tops) => tops.map((top, i) => ({ legs: [[mix(a, b, i / tops.length), mix(a, b, (i + 1) / tops.length)]], push: 0, top }));
    const pB = prow([0, 8], [0, 0], [8.3, 0], .5, N + 1), pA = prow([24.6, .1], A, add([27.2, 8.9], [0, 0]), .28, N), pC = prow(add(c0, cn, .75), add(C2, cn, .75), [2.3, 26.6], .5, N + 2);
    const ab = run([8.3, .85], [24.6, .85], [N + 2, N + 1]), ca = run(ca0, c0, [N + 1, N + 3, N + 3]), bc = run([.85, 24.6], [.85, 8], [N + 3, N + 2]);
    const all = [pB, ...ab, pA, ...ca, pC, ...bc];
    for (const e of all) { // outward offset at each end of each leg, mitred at the point
      const n = e.legs.map(([a, b]) => out(a, b)); e.n = n; if (e.prow) { const m = [n[0][0] + n[1][0], n[0][1] + n[1][1]], q = 2 / (m[0] ** 2 + m[1] ** 2); e.o = [[n[0], [m[0] * q, m[1] * q]], [[m[0] * q, m[1] * q], n[1]]]; } else e.o = [[n[0], n[0]]];
      e.deep = e.prow ? 2.5 : 1.75;
    }
    const at = (e, l, s, d) => add(mix(e.legs[l][0], e.legs[l][1], s), mix(e.o[l][0], e.o[l][1], s), d);
    // ---- one balcony: soffit, a thick front that curls outward and up, higher at the piers and highest at the points
    const balcony = (e, f, roof) => {
      const y = Y0 + f * FL, tone = .93 + hash(f + ti * 50, all.indexOf(e)) * .13;
      e.legs.forEach((_, l) => {
        const nn = e.n[l], S = far ? (e.prow ? [0, .5, 1] : [0, 1]) : e.prow ? [0, .1, .3, .72, .89, 1] : f > 14 ? [0, .15, .5, .85, 1] : [0, .11, .3, .7, .89, 1];
        const tip = s => e.prow ? (l ? 1 - s : s) : 0, sw = s => { const t = tip(s), p = e.prow ? 1 - t : Math.abs(2 * s - 1); return .56 + .56 * clamp((p - .6) / .4, 0, 1) ** 1.7 + .84 * clamp((t - .6) / .4, 0, 1) ** 1.8; }, sh = s => e.push * clamp((tip(s) - .55) / .45, 0, 1) ** 2;
        const P = far ? s => { const h = e.prow ? .62 + .7 * clamp(tip(s) * 2 - 1, 0, 1) : .66, d = sh(s); return [[-e.deep, -.3, .4], [-.22 + d, -.08, .82], [.05 + d, h, 1.06], [-e.deep, .02, .72]]; } : s => { const h = sw(s), d = sh(s); return [[-1.05, -.3, .62], [-.42 + d * .3, -.16, .78], [-.08 + d * .7, h * .42, .97], [.06 + d, h, 1.08], [-.17 + d, h + .02, 1.12], [-.4 + d * .3, .01, .8]]; };
        const NV = far ? [[.3, -1], [1, -.3], [1, .1]] : [[.12, -1], [.5, -.8], [.92, -.4], [1, -.12]], dir = (a, b) => D([nn[0] * a, nn[1] * a], b), rows = S.map(P);
        for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < rows[0].length - 1; j++) {
          const a = rows[i][j], b = rows[i + 1][j], c = rows[i + 1][j + 1], d = rows[i][j + 1], w = (s, q) => W(at(e, l, s, q[0]), y + q[1]), c4 = [a, b, c, d].map(q => rgb(LIP, q[2] * tone));
          const nm = j < NV.length - 1 ? [dir(...NV[j]), dir(...NV[j]), dir(...NV[j + 1]), dir(...NV[j + 1])] : (far || j === NV.length - 1) ? [0, 1, 0] : dir(-1, .15);
          quad('concrete', w(S[i], a), w(S[i + 1], b), w(S[i + 1], c), w(S[i], d), nm, c4);
        }
        if (!far) { const q = (d0, d1, yy, n, f0, f1) => quad('concrete', W(at(e, l, 0, d0), yy), W(at(e, l, 1, d0), yy), W(at(e, l, 1, d1), yy), W(at(e, l, 0, d1), yy), n, [f0, f0, f1, f1].map(v => rgb(CON, v))); q(-e.deep - .1, -1.05, y - .3, [0, -1, 0], .4, .62); q(-e.deep - .1, -.3, y, [0, 1, 0], .7, .75); }
        if (!far && f >= N - 1) for (const z of [0, 1]) { const q = [...rows[z * (S.length - 1)], [-e.deep, 0, .8], [-e.deep, -.3, .8]], d = unit(...e.legs[l]), n = D(z ? d : [-d[0], -d[1]]); if (!e.prow || z === l) for (const [a, b, c] of [[0, 1, 5], [1, 2, 5], [2, 3, 4], [2, 4, 5], [0, 5, 6], [0, 6, 7]]) tri('concrete', [a, b, c].map(i => W(at(e, l, z, q[i][0]), y + q[i][1])), [n, n, n], [0, 1, 2].map(() => rgb(LIP, .9))); }
        // steel handrail on uprights
        if (!far) { const s0 = e.prow && l ? .06 : .1, s1 = e.prow && !l ? .94 : .9, r = (s, d, yy) => W(at(e, l, s, d), y + yy), o = dir(1, 0), m = rgb(0x3a3b3b); quad('metal', r(s0, -.2, 1.08), r(s1, -.2, 1.08), r(s1, -.2, 1.15), r(s0, -.2, 1.15), o, m); for (let i = 0; i < 4; i++) { const s = s0 + (s1 - s0) * (i + .5) / 4, t = .035 / len(...e.legs[l]); quad('metal', r(s - t, -.2, .3), r(s + t, -.2, .3), r(s + t, -.2, 1.1), r(s - t, -.2, 1.1), o, m); }
          // window boxes: somebody up there has green fingers
          if (f < N && hash(f * 7 + l, all.indexOf(e) + ti * 31) < .09) { const cnt = 3 + Math.floor(hash(f, l + ti) * 4), s = .25 + hash(f + 3, ti + l) * .3, fl = [0xb8242c, 0xd46a8c, 0x4f7a35, 0xd9d3c0][Math.floor(hash(f, ti * 3 + l + 5) * 4)]; for (let i = 0; i < cnt; i++) { const c = r(s + i * .5 / len(...e.legs[l]), -.06, .62 + hash(i, f) * .12), R = .26 + hash(f, i) * .16; (parts.leaf ??= []).push(k.paint(new k.THREE.IcosahedronGeometry(R, 0), i % 2 ? 0x4c6b34 : 0x5d7a3e, ...c), k.paint(new k.THREE.OctahedronGeometry(R * .55, 0), fl, c[0], c[1] + R * .75, c[2])); } } }
      });
    };
    for (const e of all) for (let f = 0; f <= e.top; f++) balcony(e, f, f === e.top);
    // ---- windows: one sheet per wall, the shader draws the panes
    let pane = ti * 200 + 1; const gc = rgb(0x39444a);
    for (const e of all) e.legs.forEach((g, l) => {
      const a = at(e, l, 0, -e.deep), b = at(e, l, 1, -e.deep), n = Math.max(3, Math.round(len(a, b) / 1.55 / 3) * 3), y1 = Y0 + e.top * FL, o = D(e.n[l]);
      quad('glazing', W(a, Y0), W(b, Y0), W(b, y1), W(a, y1), o, gc, [[pane, 0], [pane + n, 0], [pane + n, e.top], [pane, e.top]]);
      const a2 = at(e, l, 0, -e.deep - .9), b2 = at(e, l, 1, -e.deep - .9); quad('glazing', W(a2, DECK), W(b2, DECK), W(b2, Y0 - .3), W(a2, Y0 - .3), o, gc, [[pane, -.999], [pane + n, -.999], [pane + n, -.001], [pane, -.001]]);
      pane += n;
    });
    // ---- the solid behind: body below the deck, floor of the lobby, and the stepped top
    const prism = (r, y0, y1, h, f = 1) => { const w = r.map(p => W(p, 0)).map(p => [p[0], p[2]]); (B.solid ??= []).push(k.shade(k.prism(w, y0, y1, h), (x, y, z, c) => { c.multiplyScalar(f * (y < 1.2 ? .82 : 1)); })); };
    const ring = d => all.flatMap(e => e.legs.flatMap((g, l) => l ? [at(e, l, 1, -d)] : [at(e, l, 0, -d), at(e, l, 1, -d)]));
    prism(ring(1.0), 0, DECK - .35, CON, .86); prism(ring(.05), DECK - .35, DECK, 0x867d74); // brick-paved deck
    prism(ring(3.7), DECK - .1, Y0 - .1, CON, .6); prism(ring(2.75), Y0 - .3, Y0 - .02, CON, .5);
    const cen = [11.5, 13.2], body = [...ab, ...ca, ...bc].flatMap(e => e.legs.map(() => [at(e, 0, 0, -1.85), at(e, 0, 1, -1.85)])).flat(), into = (r, f) => r.map(p => mix(cen, p, f));
    const top = f => Y0 + f * FL; prism(body, top(N) - .3, top(N + 1), CON, .9); prism(into(body, .93), top(N + 1) - .1, top(N + 2), CON, .92); prism(into(body, .8), top(N + 2) - .1, top(N + 3), CON, .95); prism(into(body, .5), top(N + 3) - .1, 121.6, CON, .97); prism(into(body, .55), 121.6, 122.2, LIP); prism(into(body, .24), 122.2, 123, CON, .9);
    for (const e of [...ab, ...ca, ...bc]) prism([at(e, 0, 0, -1.85), at(e, 0, 1, -1.85), cen], top(N) - .2, top(e.top), CON, .92);
    { const r = into(body, .8), y0 = top(N + 2) + .5, y1 = top(N + 2) + 2; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if (len(a, b) < 3) return; const n = out(a, b), d = n[0] * (a[0] - cen[0]) + n[1] * (a[1] - cen[1]) < 0 ? [-n[0], -n[1]] : n, a2 = add(mix(a, b, .12), d, .04), b2 = add(mix(a, b, .88), d, .04), c = Math.round(len(a, b) / 1.6); quad('glazing', W(a2, y0), W(b2, y0), W(b2, y1), W(a2, y1), D(d), gc, [[500 + i * 9, 40], [500 + i * 9 + c, 40], [500 + i * 9 + c, 41], [500 + i * 9, 41]]); }); }
    for (const e of [pA, pB, pC]) { const r = [at(e, 0, 0, -2.6), at(e, 0, 1, -2.6), at(e, 1, 1, -2.6), cen]; prism(r, top(e.top) - .3, top(e.top), CON, .8); if (e.top > N) prism(r, top(N) - .1, top(e.top), CON, .9); }
    // ---- piers: outer blade in front of the balconies, inner column at the windows, both standing free down to the ground
    const pier = (p, n, w, d0, d1, y1, slope, f0 = 1) => { // p on the wall line, n outward
      const t = [-n[1], n[0]], h = w / 2, c = far ? 0 : Math.min(.16, w * .16), q = (s, d, y) => W(add(add(p, t, s), n, d), y), yb = d => y1 - (d1 - d) * slope, o = [[-h, d0], [-h, d1 - c], [-h + c, d1], [h - c, d1], [h, d1 - c], [h, d0]], nr = [[-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0]];
      for (let i = 0; i < 5; i++) { const [a, b] = [o[i], o[i + 1]]; if (a[0] === b[0] && a[1] === b[1]) continue; const nn = D(add([t[0] * nr[i][0], t[1] * nr[i][0]], n, nr[i][1])), H = far ? [0, 1] : [0, .05, .5, 1]; for (let j = 0; j < H.length - 1; j++) { const F = v => v < .01 ? .72 : 1; quad('concrete', q(...a, yb(a[1]) * H[j]), q(...b, yb(b[1]) * H[j]), q(...b, yb(b[1]) * H[j + 1]), q(...a, yb(a[1]) * H[j + 1]), nn, [F(H[j]), F(H[j]), F(H[j + 1]), F(H[j + 1])].map(v => rgb(CON, v * f0))); } }
      const bk = [D([-n[0], -n[1]])]; quad('concrete', q(-h, d0, Y0 - 6), q(h, d0, Y0 - 6), q(h, d0, yb(d0)), q(-h, d0, yb(d0)), bk[0], rgb(CON, .7 * f0)); for (const [a, b, c2, d] of [[o[0], o[1], o[4], o[5]], [o[1], o[2], o[3], o[4]]]) quad('concrete', q(...a, yb(a[1])), q(...b, yb(b[1])), q(...c2, yb(c2[1])), q(...d, yb(d[1])), [0, 1, 0], rgb(LIP, f0));
    };
    const spots = []; for (const g of [ab, ca, bc]) g.forEach((e, i) => { const n = e.n[0]; if (i) spots.push([e.legs[0][0], n, 1.15, -.02, .72, Math.max(e.top, g[i - 1].top), .8]); });
    const ends = [[ab[0].legs[0][0], ab[0].n[0], .95, pB], [ab[1].legs[0][1], ab[1].n[0], .95, pA], [ca[0].legs[0][0], ca[0].n[0], 2.1, pA], [ca[2].legs[0][1], ca[2].n[0], .95, pC], [bc[0].legs[0][0], bc[0].n[0], .95, pC], [bc[1].legs[0][1], bc[1].n[0], .95, pB]];
    for (const [p, n, d1, e] of ends) spots.push([p, n, 1.5, -.5, d1 + .2, e.top, 1.1]);
    spots.forEach(([p, n, w, d0, d1, t, sl], i) => { pier(p, n, w, d0, d1, top(t) + 1.9 + hash(i, ti) * 1.6, sl, .95 + hash(i, 4) * .1); pier(p, n, w * .9, -2.9, -1.5, top(t) + .5, 0, .8); });
    // where prows A and C step back to the wall, one broad folded pier fills the corner
    for (const [e, g, h] of [[pA, ca[0], 2.6], [pC, bc[0], 3.4]]) { const a = at(e, 1, 1, .22), a1 = at(e, 1, .93, .22), b = add(g.legs[0][0], g.n[0], .72), b1 = at(g, 0, .07, .72); prism([at(e, 1, .93, -3), a1, a, b, b1, at(g, 0, .07, -3)], 0, top(Math.max(e.top, g.top)) + h, CON, 1.02); }
    // ---- street level: ribbed doors and louvres to the car park between the piers
    if (!far) for (const e of all) e.legs.forEach((g, l) => { const a = at(e, l, 0, -.97), b = at(e, l, 1, -.97), n = D(e.n[l]), LL = len(a, b), o = add([0, 0], e.n[l], .06), p = (s, y, d = .02) => W(add(mix(a, b, s), e.n[l], d), y); const s0 = .24, s1 = .76; quad('matte', p(s0, .1), p(s1, .1), p(s1, 3.4), p(s0, 3.4), n, rgb(0x2b2d2d)); for (let i = 0; i < 9; i++) { const y = .35 + i * .35; quad('matte', p(s0, y, .03), p(s1, y, .03), p(s1, y + .2, .14), p(s0, y + .2, .14), n, rgb(0x55585a, .9 + hash(i, l) * .2)); } quad('glow', p(.49, 3.75, .1), p(.51 + .3 / LL, 3.75, .1), p(.51 + .3 / LL, 3.95, .1), p(.49, 3.95, .1), n, rgb(0xffd9a0)); });
    // ---- roof: lift-room rail, aerials, the red lamp for aircraft
    const c = W(cen, 0); if (!far) { (parts.metal ??= []).push(k.cyl(.05, .07, 4.2, 0x6f7375, 6, c[0] + 1, 124.6, c[2]), k.cyl(.04, .05, 2.6, 0x6f7375, 6, c[0] - 1.2, 124.1, c[2] + .8), k.box(1.3, .04, .04, 0x6f7375, c[0] + 1, 126, c[2]), k.box(.9, .04, .04, 0x6f7375, c[0] + 1, 125.6, c[2])); (parts.signal ??= []).push(k.ball(.16, 0xff2a1c, c[0] + 1, 126.8, c[2])); }
  });

  const geo = b => { const g = new k.THREE.BufferGeometry(); for (const [n, a, s] of [['position', b.p, 3], ['normal', b.n, 3], ['color', b.c, 3], ['uv', b.t, 2]]) g.setAttribute(n, new k.THREE.Float32BufferAttribute(a, s)); return g; };
  delete parts.concrete2; const P = { ...parts };
  for (const s of ['metal', 'matte', 'glow']) if (B[s]) P[s] = [...(P[s] || []), geo(B[s])];
  extra.push({ geo: k.merge([geo(B.concrete), ...B.solid]), mat: concrete(k) }, { geo: geo(B.glazing), mat: glazing(k) });
  return { parts: P, extra };
}
