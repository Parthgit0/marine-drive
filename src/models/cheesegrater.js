// 122 Leadenhall Street: a glass wedge leaning back ten degrees from Leadenhall Street, held in an outside steel frame of
// eight seven-storey lifts, open at the foot, with the lifts running up a yellow steel tower on the north side.
// x = east, z = south. Floors are 3.9 m so that they agree with the floor lines of the `curtain` material.
const F = 3.9, M = F * 7, X0 = -30.8, X1 = 17.7, XC = (X0 + X1) / 2, BAY = (X1 - X0) / 3, ZN = -25.4, ZL = -17.3, ZM = .75, TOP = 224.4;
const T = 4.85 / M, south = y => 24.85 - y * T;                                   // the sloping face
const node = i => i % 2 ? [XC - BAY, XC, XC + BAY] : [X0, X0 + BAY, X1 - BAY, X1]; // where the diagrid meets floor band i
const foot = (x, z, r = .8) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
export const meta = {
  id: 'cheesegrater', name: 'The Cheesegrater',
  about: 'It leans back ten degrees so that it stays out of the view of St Paul\'s Cathedral from Fleet Street.',
  kind: 'landmark', at: [51.5138, -0.0822], replaces: [27868, 27869, 27870, 29781, 29782, 29783, 31834, 31835],
  solid: [...node(0).map(x => foot(x, south(0) + .3)), ...[X0, X1].map(x => foot(x, ZM)), [[-9.6, -9], [-3.5, -9], [-3.5, 14.6], [-9.6, 14.6]], [[-25.5, 5], [-24, 5], [-24, 15], [-25.5, 15]], [[11, 5], [12.5, 5], [12.5, 15], [11, 15]]],
  demo: {},
};
const STEEL = 0x9aa5ac, STEEL2 = 0x7b8790, YEL = 0xe3ac0c, YEL2 = 0xcf9a10, ALU = 0x8d979c, DARK = 0x2b3136;

// Office glass, near and far alike: the shared `curtain` cladding by day, but at night it has rooms: warm and cool lamps, brighter at the
// ceiling, some floors gone home. lob = height of the lit lobby, share = how much of the building is still at work.
let office = null;
function officeGlass(k, lob, share) {
  if (office) return office; const base = k.materials().curtain, m = office = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: base.roughness, metalness: base.metalness });
  m.onBeforeCompile = s => { base.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('float fl = fract(kP.y / 3.9)', `float fl = kP.y < ${lob.toFixed(2)} ? .5 : fract(kP.y / 3.9)`).replace('.85 + kh(', '.93 + kh(').replace('* .3 * vv', '* .14 * vv')
    .replace(/if \(uNight > \.05\) \{[^]*?uNight; \}/, `if (uNight > .05) { vec3 q = vec3(kP.x * .33, kP.y / 3.9, kP.z * .33), c = floor(q), g = floor(vec3(kP.x * .085, c.y, kP.z * .085)); float h = kh(c), v = fract(q.y), a = h * .3 + kh(vec3(c.y, 4., 1.)) * .32 + kh(g + 7.) * .38; vec3 lamp = mix(vec3(1., .74, .42), vec3(.82, .92, 1.), step(.7, kh(g + 3.)));
      if (kP.y < ${lob.toFixed(2)}) totalEmissiveRadiance += vec3(1., .74, .46) * (.1 + .24 * smoothstep(0., 1., kP.y / ${Math.max(lob, .01).toFixed(2)})) * uNight; else totalEmissiveRadiance += lamp * step(${(1 - share).toFixed(2)}, a) * (1. - smoothstep(.84, .9, v)) * (.2 + .8 * smoothstep(.1, .8, v)) * (.2 + h * .3) * uNight; }`); };
  m.customProgramCacheKey = () => 'office' + lob + '/' + share; m.name = 'office'; return m;
}

export function build(k, detail) {
  const far = !!detail, near = !far, { THREE, hash } = k, B = {}, C = new Map();
  const lin = h => { let c = C.get(h); if (!c) C.set(h, c = new THREE.Color(h)); return c; };
  // --- one flat quad, anticlockwise from outside
  function quad(slot, a, b, c, d, hex, f = 1) {
    const o = B[slot] ||= { p: [], n: [], c: [] }, q = lin(hex), ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = d[0] - b[0], vy = d[1] - b[1], vz = d[2] - b[2];
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    for (const p of [a, b, c, a, c, d]) { o.p.push(p[0], p[1], p[2]); o.n.push(x, y, z); o.c.push(q.r * f, q.g * f, q.b * f); }
  }
  // --- a straight bar from a to b, w wide and d deep, its broad side turned to n; wide and deep may taper to w2, d2
  function bar(slot, a, b, w, d, hex, n = [0, 0, 1], w2 = w, d2 = d, caps = true) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, u = [0, 1, 2].map(i => (b[i] - a[i]) / l), t = u[0] * n[0] + u[1] * n[1] + u[2] * n[2];
    let m = n.map((v, i) => v - u[i] * t); const ml = Math.hypot(...m); m = m.map(v => v / ml); const s = [u[1] * m[2] - u[2] * m[1], u[2] * m[0] - u[0] * m[2], u[0] * m[1] - u[1] * m[0]];
    const P = (i, j, h) => [0, 1, 2].map(q => (j ? b : a)[q] + s[q] * i * (j ? w2 : w) / 2 + m[q] * h * (j ? d2 : d) / 2);
    quad(slot, P(-1, 0, 1), P(1, 0, 1), P(1, 1, 1), P(-1, 1, 1), hex); quad(slot, P(1, 0, -1), P(-1, 0, -1), P(-1, 1, -1), P(1, 1, -1), hex);
    quad(slot, P(1, 0, 1), P(1, 0, -1), P(1, 1, -1), P(1, 1, 1), hex); quad(slot, P(-1, 0, -1), P(-1, 0, 1), P(-1, 1, 1), P(-1, 1, -1), hex);
    if (caps) { quad(slot, P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), hex); quad(slot, P(-1, 0, -1), P(1, 0, -1), P(1, 0, 1), P(-1, 0, 1), hex); }
  }
  const bx = (slot, x0, x1, y0, y1, z0, z1, hex) => bar(slot, [(x0 + x1) / 2, y0, (z0 + z1) / 2], [(x0 + x1) / 2, y1, (z0 + z1) / 2], x1 - x0, z1 - z0, hex);
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), off = (p, n, d) => p.map((v, i) => v + n[i] * d);
  // --- a rolled steel member: two flanges and a web, bulging in the middle where it stands free
  function beam(a, b, w, d, n, hex = STEEL, belly = 1) {
    if (far) return bar('paint', a, b, w, d, hex, n, w, d, false);
    if (belly > 1) { const u = [0, 1, 2].map(i => b[i] - a[i]), c = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], l = Math.hypot(...c); n = c.map(v => v / l); [w, d] = [d, w]; } // free legs stand edge on, so the web and its stiffeners face the street
    const legs = belly > 1 ? [[a, mix(a, b, .5), 1, belly], [mix(a, b, .5), b, belly, 1]] : [[a, b, 1, 1]];
    for (const [p, q, f, g] of legs) { for (const s of [1, -1]) bar('paint', off(p, n, s * (d * f / 2 - .07)), off(q, n, s * (d * g / 2 - .07)), w, .14, hex, n, w, .14, false); bar('paint', p, q, w * .32, d * f - .2, STEEL2, n, w * .32, d * g - .2, false); }
    if (belly > 1) for (let i = 1; i < 16; i++) { const c = mix(a, b, i / 16), u = mix(a, b, i / 16 + .0025), f = 1 + (belly - 1) * (1 - Math.abs(i / 8 - 1)); bar('paint', c, u, w * .86, d * f - .2, STEEL, n); }
  }
  const knot = (c, u, n, w = 2.3, h = 2.1, d = 1.15) => { bar('paint', off(c, u, -h), c, w * .5, d, STEEL, n, w, d); bar('paint', c, off(c, u, h), w, d, STEEL, n, w * .5, d); if (near) for (const s of [-1, 1]) bar('metal', off(c, u, s * .5), off(c, u, s * .62), w * .72, d + .12, 0x6f7a80, n); };
  // --- one pane of the skin: mostly blue-grey, some with the blinds down
  const pane = (i, j, s) => { const h = hash(i * 1.37 + s * 17, j * 2.11 + s), g = hash(i + 91, j * 3.7 + s); return h > .955 ? 0x8ea2aa : h > .86 ? 0x68828f : [0x4d6b7a, 0x527080, 0x496675, 0x567482][Math.floor(g * 4)]; };

  // one glass for the whole skin: officeGlass decides which rooms are lit
  const OFF = 'office', lit = () => OFF;

  // ===== the wedge's glass
  const nS = [0, T / Math.hypot(1, T), 1 / Math.hypot(1, T)], flo = 7, fTop = 56, cols = far ? 8 : 32, dx = (X1 - X0) / cols, fs = far ? 7 : 1;
  for (let f = flo; f < fTop; f += fs) for (let i = 0; i < cols; i++) { const x = X0 + i * dx, y = f * F, y1 = (f + fs) * F; quad(lit(far ? i : i / 2, f, 1), [x, y, south(y)], [x + dx, y, south(y)], [x + dx, y1, south(y1)], [x, y1, south(y1)], pane(i, f, 1)); }
  // floor 5 and 6 are cut back in steps, so the underside climbs towards the street
  const edge = f => f < 5 ? -9 : f === 5 ? 7.9 : f === 6 ? 15.8 : null, dz = far ? 9 : 3;
  for (let f = 1; f < fTop; f += f < flo ? 1 : fs) {
    const g = f < flo ? 1 : fs, y = f * F, y1 = y + g * F, e0 = edge(f) ?? south(y), e1 = edge(f) ?? south(y1);
    for (let i = 0; ZN + i * dz < e0; i++) { const a = ZN + i * dz, b0 = Math.min(a + dz, e0), b1 = Math.min(a + dz, e1), a1 = Math.min(a, e1), h = pane(i, f, 2), h2 = pane(i, f, 3), sl = lit(i / 2, f, 2); quad(sl, [X1, y, b0], [X1, y, a], [X1, y1, a1], [X1, y1, b1], h); quad(sl, [X0, y, a], [X0, y, b0], [X0, y1, b1], [X0, y1, a1], h2); }
    if (edge(f) !== null) for (let i = 0; i < cols; i++) { const x = X0 + i * dx, z = edge(f); quad(OFF, [x, y, z], [x + dx, y, z], [x + dx, y1, z], [x, y1, z], f < 5 ? [0x7d95a0, 0x8fa3aa][(i + f) % 2] : pane(i, f, 4)); }
  }
  for (let f = 0; f < fTop; f += f < flo ? 1 : fs) { const g = f < flo ? 1 : fs, n = far ? 4 : 16, w = (X1 - X0) / n; for (let i = 0; i < n; i++) { const x = X0 + i * w; quad(lit(i, f, 5), [x + w, f * F, ZN], [x, f * F, ZN], [x, (f + g) * F, ZN], [x + w, (f + g) * F, ZN], pane(i, f, 5)); } }
  // undersides
  const soffit = (y, z0, z1) => { quad('plain', [X0, y, z0], [X1, y, z0], [X1, y, z1], [X0, y, z1], 0xc9cdcc); if (near) for (let i = 0; i <= 12; i++) { const x = X0 + .4 + i * (X1 - X0 - .8) / 12; bx('paint', x - .16, x + .16, y - .55, y, z0, z1, STEEL2); if (i < 12) for (let z = z0 + 1.6; z < z1 - .6; z += 3.2) bx('glow', x + 1.5, x + 2.3, y - .09, y - .01, z, z + .8, 0xfff0d2); } };
  soffit(F, ZL, -9); soffit(F * 5, -9, 7.9); soffit(F * 6, 7.9, 15.8); soffit(M, 15.8, south(M));

  // ===== fine aluminium lines: a shelf at every floor and a fin at every pane. These make the grater.
  const step = far ? 7 : 1;
  for (let f = flo; f <= 57; f += step) { const y = f * F, z = south(y); bar('metal', [X0, y, z + .13], [X1, y, z + .13], .2, .32, f % 7 ? ALU : DARK, [0, 0, 1]); }
  if (near) {
    for (let i = 0; i <= cols; i++) { const x = X0 + i * dx; bar('metal', off([x, M, south(M)], nS, .08), off([x, TOP, south(TOP)], nS, .08), i % 2 ? .07 : .13, .2, ALU, nS, undefined, undefined, false); }
    for (const [x, s] of [[X0, -1], [X1, 1]]) {
      for (let f = 1; f <= 56; f++) { const y = f * F, e = edge(f) ?? south(y); bar('metal', [x + s * .08, y, ZN], [x + s * .08, y, e], .18, .2, f % 7 ? ALU : DARK, [s, 0, 0]); }
      for (let i = 0; i <= 30; i++) { const z = ZN + i * 1.5, y0 = z <= -9 ? F : z <= 7.9 ? F * 5 : z <= 15.8 ? F * 6 : M, y1 = Math.min(M * 8, (24.85 - z) / T); if (y1 - y0 > 1) bar('metal', [x + s * .05, y0, z], [x + s * .05, y1, z], i % 2 ? .07 : .12, .16, ALU, [s, 0, 0], undefined, undefined, false); }
    }
    for (let f = 1; f <= 56; f++) bar('metal', [X0, f * F, ZN - .08], [X1, f * F, ZN - .08], .18, .2, ALU, [0, 0, -1]);
    for (let i = 0; i <= 32; i++) bar('metal', [X0 + i * dx, 0, ZN - .05], [X0 + i * dx, M * 8, ZN - .05], .08, .14, ALU, [0, 0, -1], undefined, undefined, false);
    for (let i = 0; i <= 24; i++) { const x = X0 + i * (X1 - X0) / 24; bx('metal', x - .05, x + .05, F, F * 5, -9.1, -8.85, ALU); } for (let f = 1; f < 5; f++) bx('metal', X0, X1, f * F - .12, f * F + .12, -9.1, -8.8, ALU);
  }

  // ===== the mega-frame
  const P = (x, i, o = .6) => off([x, i * M, south(i * M)], nS, o), uS = [0, nS[2], -nS[1]], W = .82, D = .8;
  for (let i = 0; i < 8; i++) {
    const g = i ? 1 : 1.45, w = i ? W : .95, up = node(i + 1);
    for (const x of node(i)) for (const q of up) if (Math.abs(q - x) < BAY * .6) beam(P(x, i), P(q, i + 1), w, D, nS, STEEL, g);
    for (const x of [X0, X1]) beam(P(x, i), P(x, i + 1), w * 1.05, D, nS, STEEL, g);
  }
  for (let i = 1; i <= 8; i++) { beam(P(X0, i), P(X1, i), .95, .75, nS); for (const x of node(i)) knot(P(x, i, .68), uS, nS); if (i % 2) for (const x of [X0, X1]) knot(P(x, i, .68), uS, nS, 1.8); }
  for (const [x, s] of [[X0, -1], [X1, 1]]) {
    const n = [s, 0, 0], X = x + s * .6, Y = [0, 1, 0], p = (z, i) => [X, i * M, z], ends = i => i < 5 ? [ZL, ZM, south(i * M)] : [ZL, south(i * M)];
    for (let i = 0; i < 8; i++) {
      const g = i ? 1 : 1.45, a = ends(i), b = ends(i + 1), so = south(i * M), so1 = south((i + 1) * M);
      beam(p(ZL, i), p(ZL, i + 1), W, D, n); beam(p(ZN + .5, i), p(ZN + .5, i + 1), W, D, n); beam(p(so, i), p(so1, i + 1), W, D, n, STEEL, g); if (i < 5) beam(p(ZM, i), p(ZM, i + 1), W, D, n, STEEL, g);
      if (i < 5) { i % 2 ? beam(p(ZM, i), p(ZL, i + 1), W * .85, D * .8, n) : beam(p(ZL, i), p(ZM, i + 1), W * .85, D * .8, n, STEEL, i ? 1 : 1.25); if (i < 4) i % 2 ? beam(p(ZM, i), p(so1, i + 1), W * .85, D * .8, n) : beam(p(so, i), p(ZM, i + 1), W * .85, D * .8, n, STEEL, i ? 1 : 1.25); }
      else i % 2 ? beam(p(so, i), p(ZL, i + 1), W * .85, D * .8, n) : beam(p(ZL, i), p(so1, i + 1), W * .85, D * .8, n);
      // the ladder frame round the fire stairs: short braces every half lift
      for (let j = 0; j < 4; j++) { const y = i * M + j * M / 4, z0 = ZN + .5, zc = (z0 + ZL) / 2, h = M / 4; if (far && j % 2) continue; const hh = far ? h * 2 : h; for (const z of [z0, ZL]) bar('paint', [X, y, z], [X, y + hh, zc], .42, .4, STEEL2, n, undefined, undefined, false); bar('paint', [X, y + hh, z0], [X, y + hh, ZL], .4, .42, STEEL2, n, undefined, undefined, false); }
      beam(p(ZN + .5, i + 1), p(so1, i + 1), 1.05, .8, n); for (const z of b) knot([X + s * .08, (i + 1) * M, z], Y, n, z === ZM ? 2.3 : 1.9);
    }
  }
  // shoes under the raking legs
  for (const x of node(0)) { const z = south(0) + .6; bx('plain', x - .95, x + .95, 0, .35, z - .85, z + .85, 0x8c8f8f); if (near) bx('metal', x - .6, x + .6, .35, 1.1, z - .5, z + .5, 0x7c868b); }
  for (const s of [X0 - .6, X1 + .6]) for (const z of [ZM, ZL, ZN + .5]) bx('plain', s - .8, s + .8, 0, .35, z - .8, z + .8, 0x8c8f8f);

  // ===== the open foot
  bx('plain', X0 - .4, X1 + .4, 0, .07, ZL, 27, 0xa9a69e);
  if (near) for (let i = 1; i < 12; i++) bx('plain', X0 + i * (X1 - X0) / 12 - .06, X0 + i * (X1 - X0) / 12 + .06, .07, .078, ZL, 27, 0x7d7b75);
  for (let i = 0; i < 16; i++) { const x = X0 + i * BAY * 3 / 16, w = BAY * 3 / 16; quad('window', [x, 0, ZL], [x + w, 0, ZL], [x + w, F, ZL], [x, F, ZL], [0x5b6d74, 0x6b7a7d][i % 2]); if (near) bx('metal', x - .07, x + .07, 0, F, ZL - .02, ZL + .16, DARK); }
  // canopy: the fifth-floor beams run out over the pavement
  for (let i = 0; i <= (far ? 6 : 18); i++) { const x = X0 + i * (X1 - X0) / (far ? 6 : 18), z = south(M); bar('paint', [x, M - .5, z], [x, M - .3, z + 5.4], .22, .8, STEEL, [0, 1, 0], .22, .25); }
  quad('clear', [X0, M - .05, 25.4], [X1, M - .05, 25.4], [X1, M - .15, 20.4], [X0, M - .15, 20.4], 0xcfe2e6); bx('metal', X0, X1, M - .42, M - .12, 25.3, 25.45, ALU);
  // two escalators climbing to the lobby
  const e0 = 13.6, e1 = -9, h1 = F * 3;
  for (const x of [-8.2, -4.9]) {
    const n = [0, 1, .5]; bar('paint', [x, -.02, e0 - .6], [x, h1 - .35, e1], 1.55, .46, YEL, n); if (near) for (const q of [-.68, .68]) bar('paint', [x + q, .12, e0 - .4], [x + q, h1 - .1, e1], .2, .7, YEL, n); bx('paint', x - .78, x + .78, 0, .2, e0 - 1, e0 + 1, 0x9aa3a7);
    if (near) { for (let i = 0; i < 56; i++) { const t = i / 56, y = t * h1 + .1, z = e0 - .4 - t * (e0 - .4 - e1); bx('metal', x - .5, x + .5, y - .1, y + .32, z - .4, z, i % 2 ? 0x5c6468 : 0x6d767a); } for (const s of [-.68, .68]) { quad('clear', [x + s, .3, e0], [x + s, h1 + .2, e1], [x + s, h1 + 1.1, e1], [x + s, 1.2, e0], 0xdfeef0); quad('clear', [x + s, h1 + .2, e1], [x + s, .3, e0], [x + s, 1.2, e0], [x + s, h1 + 1.1, e1], 0xdfeef0); bar('metal', [x + s, 1.22, e0], [x + s, h1 + 1.12, e1], .08, .07, 0x202427, n); bx('metal', x + s - .06, x + s + .06, .1, 1.24, e0 - .02, e0 + .3, 0x202427); } }
  }
  bx('glow', -9.6, -3.5, h1 + .1, h1 + 3.2, -9.12, -8.95, 0xd8c39a); bx('paint', -9.9, -3.2, h1 + 3.2, h1 + 3.5, -9.3, -7.6, YEL); if (near) for (const x of [-9.6, -6.55, -3.5]) bx('paint', x - .1, x + .1, h1, h1 + 3.3, -9.2, -8.85, STEEL);
  if (near) for (const x of [-24.75, 11.75]) { bx('plain', x - .7, x + .7, .07, .5, 5, 15, 0xc6c1b4); for (let i = 0; i < 12; i++) bx('matte', x - .62, x + .62, .5, .56, 5.2 + i * .81, 5.9 + i * .81, 0x8a6a4a); }

  // ===== the top: the glass blade runs past the roof, with plant behind it
  const R = M * 8, zr = south(R), zt = south(TOP); for (let i = 0; i < cols; i++) { const x = X0 + i * dx, a = [x, R, zr], b = [x + dx, R, zr], c = [x + dx, TOP, zt], d = [x, TOP, zt]; quad(OFF, a, b, c, d, pane(i, 56, 1)); const q = v => [v[0], v[1], v[2] - .25]; quad('metal', q(b), q(a), q(d), q(c), 0x6c777d); }
  quad('plain', [X0, R, zr], [X1, R, zr], [X1, R, ZN], [X0, R, ZN], 0x8d9090); for (let i = 0; i < 4; i++) bx('metal', X0 + 3 + i * 11, X0 + 12.4 + i * 11, R, R + 3.6 + i % 2 * .7, ZN + 1.4, zr - 2.6, [0x79848a, 0x6f7a80][i % 2]);
  bx('metal', X0 - .1, X1 + .1, TOP - .25, TOP + .1, zt - .4, zt + .25, ALU);
  for (let i = 0; i <= 6; i++) { const x = X0 + i * (X1 - X0) / 6; bar('paint', [x, R, ZN + .6], [x, TOP, ZN + .6], .5, .5, STEEL); bar('paint', [x, TOP - .3, ZN + .4], [x, TOP - .3, zt], .45, .5, STEEL, [0, 1, 0]); } bar('paint', [X0, TOP - .3, ZN + .6], [X1, TOP - .3, ZN + .6], .5, .55, STEEL);
  for (const x of [X0, X1]) bar('paint', [x, R, zr - .4], [x, TOP, ZN + .6], .4, .4, STEEL, [1, 0, 0]);
  for (const x of [X0 + .3, X1 - .3]) bx('signal', x - .2, x + .2, TOP + .1, TOP + .6, zt - .3, zt + .1, 0xff2a18);

  // ===== the north tower: lobbies behind, glazed lift shafts in front, all hung in yellow steel. Three banks stop at three heights.
  const CW = -25.4, body = 50 * F, front = -34.8, banks = [[CW, -12.1, -37.7, 33], [-12.1, -1.2, -37.7, 17], [-1.2, 14.6, -37.9, 50]];
  const vert = (x, z, y1, w = .5) => bx('paint', x - w / 2, x + w / 2, 0, y1, z - w / 2, z + w / 2, YEL);
  const g = far ? 7 : 1; const face = (a, b, y1, ny, s) => { for (let f = 0; f < y1; f += g) for (let i = 0; i < (far ? 1 : ny); i++) { const p = mix(a, b, i / (far ? 1 : ny)), q = mix(a, b, (i + 1) / (far ? 1 : ny)), t = Math.min(y1, f + g); quad(OFF, [p[0], f * F, p[1]], [q[0], f * F, q[1]], [q[0], t * F, q[1]], [p[0], t * F, p[1]], hash(i + s, f) > .7 ? 0x54656c : 0x46565e); } };
  face([14.3, front], [CW + .3, front], 50, 9, 1); face([CW + .3, front], [CW + .3, ZN], 50, 3, 2); face([14.3, ZN], [14.3, front], 50, 3, 3); quad('plain', [CW, body, ZN], [14.6, body, ZN], [14.6, body, front], [CW, body, front], 0x868a8a);
  for (const x of [CW, 14.6]) for (const z of [front, -30.1]) vert(x, z, body); for (const [x, s] of [[CW, -1], [14.6, 1]]) { for (let f = 1; f <= 50; f += far ? 7 : 1) bar('paint', [x, f * F, front], [x, f * F, ZN], f % 7 ? .24 : .55, .3, f % 7 ? YEL2 : YEL, [s, 0, 0], undefined, undefined, false); for (let i = 0; i < 7; i++) { bar('paint', [x, i * M, front], [x, i * M + M / 2, ZN], .34, .34, YEL, [s, 0, 0], undefined, undefined, false); bar('paint', [x, i * M + M / 2, ZN], [x, i * M + M, front], .34, .34, YEL, [s, 0, 0], undefined, undefined, false); } }
  if (near) for (let f = 17; f <= 50; f++) bar('paint', [CW, f * F, front - .1], [14.6, f * F, front - .1], f % 7 ? .2 : .5, .26, f % 7 ? YEL2 : YEL, [0, 0, -1], undefined, undefined, false);
  for (let i = far ? 1 : 0; i < 3; i++) vert(-12.1 + i * 5.45, front - .1, body, .42); for (let i = 2; i < 7; i++) for (const s of [0, 1]) bar('paint', [s ? -1.2 : -12.1, i * M, front - .2], [-6.65, (i + 1) * M, front - .2], .32, .22, YEL, [0, 0, -1], undefined, undefined, false);
  const shafts = [];
  for (const [a, b, z, top] of banks) {
    const n = Math.round((b - a) / 2.65), w = (b - a) / n, y1 = top * F; for (let i = 0; i <= n; i++) { const x = a + i * w; if (far && i % 3 && i < n) continue; vert(x, z, y1 + (i % 2 ? 0 : 1.6), i % 2 ? .22 : .46); if (near && i < n) { for (const s of [.35, w - .35]) bx('metal', x + s - .05, x + s + .05, 0, y1, front - .3, front - .16, 0x59636a); shafts.push([x + w / 2, z, top]); } }
    for (let f = 1; f <= top; f += far ? 7 : 1) { const m = !(f % 7) || f === top, c = m ? YEL : YEL2, t = m ? .5 : .2; bar('paint', [a, f * F, z], [b, f * F, z], t, .26, c, [0, 0, -1], undefined, undefined, false); for (const [x, s] of [[a, -1], [b, 1]]) bar('paint', [x, f * F, z], [x, f * F, front], t, .22, c, [s, 0, 0], undefined, undefined, false); }
    for (let i = 0; i * 7 < top; i++) { const p = i * M, q = Math.min(y1, p + M); for (const s of [0, 1]) bar('paint', [s ? b : a, p, z - .2], [(a + b) / 2, q, z - .2], .32, .22, YEL, [0, 0, -1], undefined, undefined, false); }
    for (let i = 0; i < n; i++) bx('glow', a + (i + .5) * w - .07, a + (i + .5) * w + .07, 1, y1 - 1, front - .16, front - .06, 0xc98a1c); // work lights down each shaft
    // winding gear on top of each bank
    bx('metal', a + .4, b - .4, y1 + .05, y1 + 2.7, z + .4, Math.min(front + (top === 50 ? 5 : 0), -30), 0x7f8a8f); bx('plain', a, b, y1 - .2, y1 + .05, z - .1, front + .1, 0x8b8f8f); bar('paint', [a, y1 + 1.6, z], [b, y1 + 1.6, z], .16, .16, YEL, [0, 0, -1]);
  }
  bx('metal', CW + 2, -4, body, body + 3.2, -33.6, -27, 0x77828a);
  // cars at rest in some shafts, others on the move
  const joints = {}, car = (x, y, z) => { bx('paint', x - .95, x + .95, y, y + 2.7, z + .5, z + 2.4, [0xd8dcdc, 0xc8401f, 0xd8dcdc][Math.abs(Math.round(x)) % 3]); bx('glow', x - .8, x + .8, y + .4, y + 2.35, z + .42, z + .52, 0xe9dcb8); };
  const run = [1, 6, 10, 13]; shafts.forEach(([x, z, top], i) => { if (!run.includes(i)) car(x, Math.floor(hash(i, 5) * (top - 2)) * F + .3, z); if (hash(i, 8) > .3) bx('paint', x - .7, x + .7, Math.floor(hash(i, 9) * (top - 2)) * F, Math.floor(hash(i, 9) * (top - 2)) * F + 3, front - .5, front - .2, 0x2f5f9e); });
  if (near) run.forEach((r, i) => { const s = shafts[r]; if (s) joints['lift' + i] = { at: [s[0], 0, s[1]], parts: { glow: [k.box(1.9, 2.7, 1.9, 0xb03a1c, 0, 1.65, 1.5), k.box(1.6, 1.95, .1, 0xf0e2bc, 0, 1.65, .5)] } }; });

  const parts = {}; for (const [slot, o] of Object.entries(B)) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); parts[slot] = q; }
  const extra = parts.office ? [{ geo: parts.office, mat: officeGlass(k, 0, .47) }] : []; delete parts.office;
  return { parts, extra, joints, animate(J, t) { run.forEach((r, i) => { const j = J['lift' + i]; if (!j) return; const h = (shafts[r][2] - 2) * F, T2 = h / 6 + 8, u = ((t + i * 13) / T2) % 2, a = u < 1 ? u : 2 - u, q = k.clamp((a - .12) / .76, 0, 1); j.position.y = .3 + h * q * q * (3 - 2 * q); }); } };
}
