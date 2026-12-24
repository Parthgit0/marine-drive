// 30 St Mary Axe. The skin is a lattice of nodes (a, f): a = steps of 5 degrees clockwise from north, f = floors of 4.15 m.
// Glass diamonds sit where a + f is odd; the steel runs along s = a - f and t = a + f, every 20 degrees.
const FLOOR = 4.15, TOP = 36, H = 180, STEP = Math.PI / 36, LOBBY = 21.4, ROWS = 9;
// low granite seats round the plaza: [bearing in degrees, half-width in degrees]
const SEATS = [[20, 7], [62, 8], [100, 8], [140, 8], [178, 8], [214, 7], [246, 6], [294, 6], [326, 7]], SR = 31.6;
const at = (deg, r) => [+(Math.sin(deg * Math.PI / 180) * r).toFixed(2), +(-Math.cos(deg * Math.PI / 180) * r).toFixed(2)];

export const meta = {
  id: 'gherkin', name: 'The Gherkin, 30 St Mary Axe',
  about: 'For all its curves, only one piece of its glass is actually curved: the lens at the very top.',
  kind: 'landmark',
  at: [51.514475, -0.080333],
  replaces: [32776, 32777, 32778, 32779, 32780, 32781],
  solid: SEATS.map(([d, w]) => [at(d - w, SR - .35), at(d - w, SR + .35), at(d, SR + .4), at(d + w, SR + .35), at(d + w, SR - .35), at(d, SR - .3)]),
};

const radius = y => { const m = 68; if (y < m) return 28.25 - 3.75 * Math.pow((m - y) / m, 1.9); return 28.25 * Math.pow(Math.max(0, 1 - ((y - m) / (H - m)) ** 2), .58); };

export function build(k, detail) {
  const { THREE, hash, lerp } = k, V = (x, y, z) => new THREE.Vector3(x, y, z), far = detail > 0;
  const P = (a, y, out = 0) => { const r = radius(y) + out, h = a * STEP; return V(Math.sin(h) * r, y, -Math.cos(h) * r); };
  const N = (a, y) => { const d = (radius(Math.min(H - .3, y + .5)) - radius(y - .5)), h = a * STEP; return V(Math.sin(h), -d, -Math.cos(h)).normalize(); };
  const sheet = () => ({ p: [], n: [], c: [], u: [] }), col = new THREE.Color();
  const tri = (S, A, B, C, hex, uv, nrm) => { // winding is put right from the outward direction `nrm`
    const n = B.clone().sub(A).cross(C.clone().sub(A)).normalize(); if (n.dot(nrm.dir) < 0) { [B, C] = [C, B]; if (uv) uv = [uv[0], uv[2], uv[1]]; n.negate(); }
    col.set(hex); [A, B, C].forEach((q, i) => { const m = nrm.smooth ? nrm.smooth(q) : nrm.use || n; S.p.push(q.x, q.y, q.z); S.n.push(m.x, m.y, m.z); S.c.push(col.r, col.g, col.b); S.u.push(...(uv ? uv[i] : [0, 0])); });
  };
  const quad = (S, A, B, C, D, hex, dir) => { tri(S, A, B, C, hex, null, { dir }); tri(S, A, C, D, hex, null, { dir }); };
  const done = S => { const g = new THREE.BufferGeometry(); for (const [n, d, i] of [['position', S.p, 3], ['normal', S.n, 3], ['color', S.c, 3], ['uv', S.u, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(d, i)); return g; };
  const mod = (x, m) => ((x % m) + m) % m;

  // which panes are the grey-tinted spirals: one bay in three, and everything above the last full clear diamond
  const tinted = (a, f) => { const i = Math.floor((a - f) / 4), j = Math.floor((a + f) / 4); return mod(i, 3) === 0 || 2 * (j - i) + 2 > TOP - 2; };

  const glass = sheet(), steel = sheet(), thin = sheet(), dark = sheet(), metal = sheet();
  // ---------- the glass, one flat diamond at a time, split at the floor line
  const wob = (n, a, f, g) => n.clone().add(V(hash(a, f) - .5, hash(f, a + 7) - .5, hash(a + 3, f + 5) - .5).multiplyScalar(g)).normalize();
  for (let f = 1; f <= TOP; f++) for (let a = 0; a < 72; a++) {
    if (!((a + f) & 1) || (f === 1 && a % 4)) continue;
    const y = f * FLOOR, L = P(a - 1, y), R = P(a + 1, y), dk = tinted(a, f), n0 = N(a, y), h = hash(mod(a, 72), f), zone = (a, g) => hash(Math.floor(mod(a - g, 72) / 4) + 40, g);
    const n = wob(n0, a, f, dk ? .014 : .03), hex = dk ? [0x4b4f54, 0x51555b, 0x46494e][Math.floor(h * 3)] : [0x8b9c9c, 0x95a6aa, 0x849594, 0x9eadb0][Math.floor(h * 4)];
    const lit = (g, s) => { const z = zone(a, g), q = hash(a * 2 + s, g + 90); return dk ? -(.05 + .035 * q) : z * .55 + hash(g, 77) * .45 > .47 ? .55 + .3 * z + .15 * q : z < .12 ? .3 : .03; };
    if (f < TOP) { const T = P(a, y + FLOOR), l = lit(f, 0); tri(glass, L, R, T, hex, [[l, f], [l, f], [l, f + 1]], { dir: n0, use: n }); }
    const B = P(a, y - FLOOR), l = lit(f - 1, 1); tri(glass, L, R, B, hex, [[l, f], [l, f], [l, f - 1]], { dir: n0, use: n });
  }
  // ---------- strips of steel and aluminium lying along the lattice
  // a strip follows points q(i) with outward normal n(i); wl, wr = half-widths, d = how far it stands proud
  const strip = (S, pts, nrm, wl, wr, d, hex, sides = true, back = .04) => {
    const B = pts.map((p, i) => pts[Math.min(pts.length - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize().cross(nrm[i]).normalize());
    for (let i = 0; i < pts.length - 1; i++) {
      const c = (j, w, o) => pts[j].clone().addScaledVector(B[j], w).addScaledVector(nrm[j], o);
      quad(S, c(i, -wl, d), c(i, wr, d), c(i + 1, wr, d), c(i + 1, -wl, d), hex, nrm[i]);
      if (!sides) continue;
      quad(S, c(i, wr, d), c(i, wr, -back), c(i + 1, wr, -back), c(i + 1, wr, d), hex, B[i]);
      quad(S, c(i, -wl, d), c(i, -wl, -back), c(i + 1, -wl, -back), c(i + 1, -wl, d), hex, B[i].clone().negate());
    }
  };
  const WHITE = [0xdde6e1, 0xd6e0db, 0xe2e9e5];
  for (const dir of [1, -1]) for (let b = 0; b < 72; b += 2) {
    const main = b % 4 === 0; if (far && !main) continue;
    for (let f = 2; f < TOP; f += far ? 2 : 1) {
      const e = f + (far ? 2 : 1), a0 = b + dir * f, a1 = b + dir * e, am = (a0 + a1) / 2, fm = (f + e) / 2;
      // panes either side of this piece: clockwise side and the other
      const dR = tinted(am + .8, fm), dL = tinted(am - .8, fm);
      const y0 = f * FLOOR, y1 = e * FLOOR, A = P(a0, y0), C = P(a1, y1), n0 = N(a0, y0), n1 = N(a1, y1), hx = WHITE[Math.floor(hash(b, f + dir) * 3)];
      if (main) { // steel shows wide and pale behind clear glass, and as a hairline across the dark spirals
        const q = far ? 1.15 : 1, w = d => (d ? .13 : .43) * q; strip(dR && dL ? thin : steel, [A, C], [n0, n1], w(dL), w(dR), dR && dL ? .12 : .16, dR && dL ? 0xc3c9c8 : hx, !far);
      } else if (!(dR && dL)) strip(thin, [A, C], [n0, n1], .075, .075, .09, 0x9fabaa); else strip(dark, [A, C], [n0, n1], .05, .05, .05, 0x3a3f45, false);
    }
  }
  // floor transoms: dark lines that chop the white steel into dashes, only across the clear glass
  for (let f = 3; f < TOP - 1; f += far ? 2 : 1) for (let a = 0; a < 72; a += 2) {
    const o = a + (f & 1), c = o + 1; if (tinted(c, f + .1) && tinted(c, f - .1)) continue;
    const y = f * FLOOR; strip(dark, [P(o, y), P(o + 2, y)], [N(o, y), N(o + 2, y)], .15, .15, .24, 0x2b3233, !far);
  }

  // ---------- the arcade: eighteen white A-frames, glass coming down to a point between them
  const lobbyY = 2 * FLOOR, S2 = 0xeef0ee;
  for (let b = 0; b < 72; b += 4) for (const dir of [1, -1]) {
    const pts = [], ns = []; for (let i = 0; i <= (far ? 1 : 4); i++) { const q = i / (far ? 1 : 4) * 2, y = q * FLOOR; pts.push(P(b + dir * q, y)); ns.push(N(b + dir * q, y)); }
    // legs run on the straight chords of the glass above, so feet and nodes meet
    if (!far) { const A = P(b, 0), M = P(b + dir, FLOOR), C = P(b + dir * 2, lobbyY); pts[0] = A; pts[1] = A.clone().lerp(M, .5); pts[2] = M; pts[3] = M.clone().lerp(C, .5); pts[4] = C; }
    strip(steel, pts, ns, .42, .42, .3, S2, !far, .5);
    // the deep pale reveal from the leg back to the lobby
    const inner = i => { const p = pts[i], r = Math.hypot(p.x, p.z), s = (LOBBY + .05) / r; return V(p.x * s, p.y, p.z * s); }, h = (b + dir * 2) * STEP, face = V(Math.sin(h), 0, -Math.cos(h)), tan = V(Math.cos(h), 0, Math.sin(h)).multiplyScalar(dir), down = tan.addScaledVector(V(0, 1, 0), -.6).normalize();
    for (let i = 0; i < pts.length - 1; i++) quad(metal, pts[i], pts[i + 1], inner(i + 1), inner(i), 0xb9bfbf, down);
  }
  // hoop at the foot of the clear glass is only needed as nodes: small white plates where the steel crosses
  if (!far) for (let f = 2; f <= TOP; f += 2) for (let a = f % 4 ? 2 : 0; a < 72; a += 4) {
    if (f > 2 && tinted(a + 1, f) && tinted(a - 1, f)) continue; const y = f * FLOOR, p = P(a, y), n = N(a, y), t = V(Math.cos(a * STEP), 0, Math.sin(a * STEP)), u = t.clone().cross(n).normalize(), s = f === 2 ? .85 : .62, o = f === 2 ? .33 : .27;
    const q = [[-s * .75, 0], [0, -s * 1.3], [s * .75, 0], [0, s * 1.3]].map(([x, z]) => p.clone().addScaledVector(t, x).addScaledVector(u, z).addScaledVector(n, o)); quad(steel, ...q, f === 2 ? S2 : 0xe4eae7, n);
  }
  // lobby wall behind the arcade
  const lob = (a, y, r = LOBBY) => V(Math.sin(a * STEP) * r, y, -Math.cos(a * STEP) * r);
  for (let a = 0; a < 72; a += 2) { const d = V(Math.sin((a + 1) * STEP), 0, -Math.cos((a + 1) * STEP)), q = [lob(a, 0), lob(a + 2, 0), lob(a + 2, lobbyY), lob(a, lobbyY)], l = .75 + .25 * hash(a, 1), hex = 0x3c4748; tri(glass, q[0], q[1], q[2], hex, [[l, 0], [l, 0], [l, 2]], { dir: d }); tri(glass, q[0], q[2], q[3], hex, [[l, 0], [l, 2], [l, 2]], { dir: d }); }

  // ---------- the dome above the last floor
  const y36 = TOP * FLOOR, dy = i => y36 + (178.9 - y36) * (1 - Math.pow(1 - i / ROWS, 1.22)), CAP = radius(178.9), smooth = q => N(Math.atan2(q.x, -q.z) / STEP, q.y);
  for (let i = 0; i < ROWS; i++) for (let j = 0; j < 18; j++) {
    const o = j * 4 + (i % 2) * 2, y0 = dy(i), y1 = dy(i + 1), A = P(o, y0), B = P(o + 4, y0), C = P(o + 2, y1), D = P(o + 6, y1), n0 = N(o + 2, (y0 + y1) / 2), n1 = N(o + 4, (y0 + y1) / 2);
    const hx = q => i === 0 ? 0x4a5058 : [0x8a959e, 0x949fa8, 0x808b94][Math.floor(hash(j + q, i + 60) * 3)], l = i === 0 ? -.2 : -.5 + .035 * i, uv = [[l, .5], [l, .5], [l, .5]];
    tri(glass, A, B, C, hx(0), uv, { dir: n0, smooth }); tri(glass, B, D, C, hx(9), uv, { dir: n1, smooth });
    const w = lerp(.125, .065, i / ROWS), m0 = N(o, y0), m1 = N(o + 2, y1), m2 = N(o + 4, y0), G = 0xc2c9cb;
    strip(thin, [A, C], [m0, m1], w, w, .16, G, !far); strip(thin, [B, C], [m2, m1], w, w, .16, G, !far); if (i && !far) strip(thin, [A, B], [m0, m2], w * .55, w * .55, .1, 0xaeb6b8);
  }

  const parts = { paint: [done(steel)], matte: [done(thin), done(dark)], metal: [], plain: [], stone: [] }, extra = [];
  parts.plain.push(done(metal));
  // two maintenance rails round the shoulder, and the crown round the lens
  const ring = (y, out, r, hex, seg = far ? 36 : 72) => { const R = radius(y) + out; return k.lathe([[R - r, y - r], [R + r, y - r], [R + r, y + r], [R - r, y + r], [R - r, y - r]], hex, seg); };
  parts.matte.push(ring(y36 + .1, .55, .17, 0xb6bcbc), ring(y36 + 2.3, .75, .14, 0xb6bcbc));
  if (!far) for (let a = 0; a < 72; a += 2) for (const [y, o] of [[y36 + .1, .55], [y36 + 2.3, .75]]) { const A = P(a, y), B = P(a, y, o); parts.matte.push(k.rod(A.toArray(), B.toArray(), .06, 0x9aa1a2, .06, 4)); }
  parts.metal.push(k.lathe([[CAP + .12, 178.55], [CAP + .16, 179.05], [CAP - .3, 179.15]], 0xaab0b2, 36));
  const cap = CAP - .25;
  const lens = k.lathe(Array.from({ length: 7 }, (_, i) => [cap * Math.cos(i / 6 * Math.PI / 2) + .0001, 179.05 + (H - 179.05) * Math.sin(i / 6 * Math.PI / 2)]), 0x0f1216, far ? 18 : 36);
  parts.glass = [lens];
  if (!far) for (let j = 0; j < 18; j++) { const h = j / 18 * Math.PI * 2, c = (r, y) => [Math.sin(h) * r, y, -Math.cos(h) * r]; parts.matte.push(k.rod(c(CAP + .05, 178.6), c(CAP + .25, 179.7), .05, 0xc4c9ca, .04, 4)); }

  // ---------- plaza: ringed and spoked granite, seats, bollards of light
  const annulus = (r0, r1, a0, a1, y, hex, n) => { const o = [], i = []; for (let q = 0; q <= n; q++) { const h = lerp(a0, a1, q / n); o.push([Math.sin(h) * r1, -Math.cos(h) * r1]); i.push([Math.sin(h) * r0, -Math.cos(h) * r0]); } return k.prism([...o, ...i.reverse()], -.02, y, hex); };
  const greys = [0xa3a29c, 0xadaba4, 0x9a9a95, 0xa7a59e];
  if (far) parts.plain.push(k.cyl(33, 33, .06, 0x8f8f8b, 36, 0, .02));
  else {
    for (let j = 0; j < 36; j++) { const a0 = (j * 2 - 1) * STEP, a1 = a0 + 2 * STEP; [[LOBBY - .3, 25.6], [25.6, 25.95], [25.95, 29], [29, 29.35], [29.35, 33]].forEach(([r0, r1], q) => parts.plain.push(annulus(r0, r1, a0, a1, .05, q % 2 ? 0x55585a : greys[Math.floor(hash(j, q + 11) * 4)], 2))); }
    for (const [d, w] of SEATS) { const a0 = (d - w) * Math.PI / 180, a1 = (d + w) * Math.PI / 180; parts.plain.push(annulus(SR - .24, SR + .24, a0, a1, .38, 0x4a4d4f, 8), k.put(annulus(SR - .33, SR + .33, a0 - .004, a1 + .004, .1, 0x6c7072, 8), { at: [0, .38, 0] })); }
  }
  if (!far) {
    // feet, lobby mullions, rail over the doors, downlights in the tents
    for (let b = 0; b < 72; b += 4) { const h = b * STEP; parts.plain.push(k.put([k.box(1.9, .16, 1.1, 0x5c6062, 0, .1, 0)], { at: [Math.sin(h) * 24.55, 0, -Math.cos(h) * 24.55], rot: [0, -h, 0] }).flat()); }
    const M = []; const G = [];
    for (let c = 2; c < 72; c += 4) { const h = c * STEP, seat = g => k.put(g, { at: [Math.sin(h) * LOBBY, 0, -Math.cos(h) * LOBBY], rot: [0, Math.PI - h, 0] }), entrance = c === 54 || c === 18, m = [];
      for (const x of [-2.7, -1.35, 0, 1.35, 2.7]) if (!(entrance && !x)) m.push(k.box(.09, 8.2 - Math.abs(x) * 1.9, .2, 0x7d8586, x, 4.1 - Math.abs(x) * .95, .02));
      m.push(k.box(7.4, .3, .34, 0x6b7374, 0, 3.15, .06), k.box(7.4, .25, .3, 0x4a5052, 0, .17, .05));
      if (entrance) { m.push(k.cyl(1.55, 1.55, .32, 0xc7cccc, 28, 0, 2.62, .5), k.cyl(1.6, 1.6, .05, 0x54595a, 28, 0, .075, .5)); for (let q = 0; q < 8; q++) { const e = q / 8 * Math.PI * 2 + Math.PI / 8; m.push(k.box(.07, 2.4, .07, 0xa4abac, Math.cos(e) * 1.5, 1.27, .5 + Math.sin(e) * 1.5)); } for (const e of [.5, .5 + Math.PI / 2]) m.push(k.box(2.7, .06, .05, 0xa4abac, 0, 1.1, .5, 0, e, 0), k.box(.06, 2.4, .06, 0xa4abac, 0, 1.27, .5));
        (parts.clear ||= []).push(...seat([k.paint(new THREE.CylinderGeometry(1.5, 1.5, 2.35, 28, 1, true), 0xa9bcc0, 0, 1.27, .5)]));
        extra.push(k.decal(seat([k.card(4.6, .46, 0, 3.62, .2)])[0], 1024, 102, (g, w, hh) => { g.fillStyle = '#2a2f31'; g.fillRect(0, 0, w, hh); g.fillStyle = '#eef0ec'; g.font = `600 66px ${k.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '12px'; g.fillText('30 ST MARY AXE', w / 2, hh / 2 + 4); }, { glow: 1, key: 'gherkin-sign' })); }
      M.push(...seat(m)); G.push(...seat([k.cyl(.12, .12, .05, 0xffe6bd, 10, -1.2, 5.2, 1.2), k.cyl(.12, .12, .05, 0xffe6bd, 10, 1.2, 5.2, 1.2), k.box(5.6, .06, .06, 0xffdfae, 0, 3.34, .2)])); }
    parts.metal.push(...M); parts.glow = G;
  }

  // ---------- glass: uv.x = how brightly the room behind is lit (negative: dark atrium glass), uv.y = floor number
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .07, metalness: .78 }); mat.name = 'gherkin-glass';
  mat.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG; varying vec3 vP, vD;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = uv; vP = position; vD = position - (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;');
    // clear panes look into a room: ceiling with light strips, floor, core wall, found by following the eye's ray inside
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec2 vG; varying vec3 vP, vD; uniform float uNight; float gh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float room() {
          vec3 d = normalize(vD); vec2 rad = normalize(vP.xz); float fl = floor(vG.y), y0 = fl * 4.15, up = step(0., d.y);
          float ty = (mix(y0, y0 + 3.5, up) - vP.y) / (abs(d.y) < .001 ? .001 : d.y), tw = 9. / max(.03, -dot(d.xz, rad)), t = max(0., min(ty, tw)); vec3 q = vP + d * t; float r = length(q.xz), an = atan(q.x, -q.z);
          float far = clamp(1.3 - fwidth(vG.y) * 9., 0., 1.), strip = smoothstep(.38, .41, abs(fract(r / 2.4) - .5)) * step(.14, fract(an * 14.324));
          float c = ty < tw ? mix(.16 + .1 * gh(vec2(floor(r * .7), floor(an * 20.))), mix(.62, .42 + 2.1 * strip, far), up) : .34 + .22 * gh(vec2(floor(an * 9.), fl));
          return mix(.55, c, far * .85 + .15) * mix(1., exp(-t * .06), .8);
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float fr = fract(vG.y), vis = clamp(1.2 - fwidth(vG.y) * 5., 0., 1.), slab = smoothstep(.83, .86, fr) * vis, clr = step(0., vG.x), rm = clr > .5 ? room() : 0.;
        diffuseColor.rgb *= mix(1., mix(.8, 1.35, slab), clr);`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif (clr < .5) metalnessFactor = .93;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (clr > .5) totalEmissiveRadiance += rm * (1. - slab * .9) * mix(vec3(.092, .106, .104), vec3(1., .85, .62) * vG.x * 1.15, uNight);
        else totalEmissiveRadiance += vec3(.62, .78, 1.) * -vG.x * .3 * uNight;`);
  };
  mat.customProgramCacheKey = () => 'gherkin-glass';
  extra.push({ geo: done(glass), mat });
  for (const n of Object.keys(parts)) if (!parts[n].length) delete parts[n];
  return { parts, extra };
}
