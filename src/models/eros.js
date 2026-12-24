export const meta = {
  id: 'eros', name: 'Shaftesbury Memorial (Eros)',
  about: 'Everyone calls him Eros, but sculptor Alfred Gilbert said he was Anteros, the god of selfless love.',
  kind: 'landmark',
  at: [51.509896, -0.134486],
  replaces: [18983],
  solid: [Array.from({ length: 8 }, (_, i) => { const a = -.13 + (i + .5) * Math.PI / 4; return [+(Math.sin(a) * 5.27).toFixed(2), +(Math.cos(a) * 5.27).toFixed(2)]; })],
};
let lit; // the shared bronze/aluminium finish, plus the floodlights that wash up the memorial after dark
function floodlit(k) {
  if (lit) return lit; const base = k.materials().metal, m = lit = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: .8 });
  m.onBeforeCompile = (s, r) => { base.onBeforeCompile(s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float up = clamp(.5 - .62 * normalize(kN).y, 0., 1.), top = smoothstep(6.6, 7.4, kP.y); totalEmissiveRadiance += vColor.rgb * uNight * mix(vec3(.3, .27, .23) * exp(-kP.y * .13), vec3(.5, .48, .44), top) * (.12 + up * up * 1.5); }'); };
  m.customProgramCacheKey = () => 'eros-flood'; m.name = 'metal'; return m;
}
export function build(k, detail) {
  const { THREE, skin, put, around, mirror, shade, rod, tube, lathe, hash, copy } = k, far = detail > 0, PI = Math.PI, T8 = Math.tan(PI / 8);
  const V = (x, y, z) => new THREE.Vector3(x, y, z), v = p => V(p[0], p[1], p[2]);
  const BR = 0x5d4d3a, BR2 = 0x6d5a43, BR3 = 0x4a3f31, AL = 0xaaaeb1;
  const ball = (r, hex, x = 0, y = 0, z = 0) => { const q = r > .09 ? [14, 10] : r > .05 ? [10, 7] : [8, 5]; return k.paint(new THREE.SphereGeometry(r, ...q), hex, x, y, z); }, ringlet = (R, r, hex) => k.paint(new THREE.TorusGeometry(R, r, 6, 14), hex);
  const bronze = [], alu = [], stone = [], water = [];
  // ---- helpers
  /** Smooth tapering limb. pts: [x,y,z,rx,ry]; ref: which way ry points */
  const limb = (pts, hex, { ref = [0, 0, 1], n = 14, seg = 12 } = {}) => {
    if (far) { n = Math.max(3, Math.ceil(n * .4)); seg = 6; }
    const c = new THREE.CatmullRomCurve3(pts.map(v), false, 'centripetal'), L = pts.length - 1, R = v(ref), rows = [], cr = (a, b, c2, d, t) => .5 * (2 * b + (c2 - a) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (3 * b - a - 3 * c2 + d) * t * t * t);
    const rad = (u, q) => { const f = Math.min(u * L, L - 1e-6), i = Math.floor(f), g = j => { const p = pts[Math.max(0, Math.min(L, j))]; return p[q] ?? p[3]; }; return Math.max(.001, cr(g(i - 1), g(i), g(i + 1), g(i + 2), f - i)); };
    for (let i = 0; i <= n; i++) { const u = i / n, p = c.getPoint(u), t = c.getTangent(u), sy = R.clone().addScaledVector(t, -R.dot(t)).normalize(), sx = sy.clone().cross(t), a = rad(u, 3), b = rad(u, 4); rows.push(Array.from({ length: seg }, (_, j) => { const q = j / seg * PI * 2, w = p.clone().addScaledVector(sx, Math.cos(q) * a).addScaledVector(sy, Math.sin(q) * b); return [w.x, w.y, w.z]; })); }
    const cap = p => Array.from({ length: seg }, () => [p.x, p.y, p.z]); return skin([cap(c.getPoint(0)), ...rows, cap(c.getPoint(1))], hex, { closeU: true });
  };
  /** Eight crisp sides; profile [[apothem,y],...] from bottom outside, upward. dish: how far each side curves in, as a share of the apothem */
  const oct = (prof, hex, dish = 0, m = 8) => { if (far) m = dish ? 3 : 1; return Array.from({ length: 8 }, (_, i) => put(skin(prof.map(([a, y, d = dish]) => Array.from({ length: m + 1 }, (_, j) => { const s = j / m * 2 - 1; return [s * a * T8, y, a - d * a * (1 - s * s)]; })), hex), { rot: [0, i * PI / 4, 0] })); };
  /** Turned form whose radius may ripple: f(angle, row share) multiplies the radius, g lifts it */
  const rev = (prof, hex, seg = 64, f = () => 1, g = () => 0) => { if (far) seg = Math.max(12, seg >> 2); return skin(prof.map(([r, y], i) => Array.from({ length: seg }, (_, j) => { const a = j / seg * PI * 2, t = i / (prof.length - 1), q = r * f(a, t); return [Math.sin(a) * q, y + g(a, t), Math.cos(a) * q]; })), hex, { closeU: true }); };
  const scroll = (r, turns, w, hex, flip = 1) => { const p = [], n = 22; for (let i = 0; i <= n; i++) { const t = i / n, a = t * turns * PI * 2, q = r * (1 - t * .82); p.push([0, Math.cos(a) * q, Math.sin(a) * q * flip]); } return tube(p, w, hex, far ? 10 : 20, far ? 4 : 6); };
  const ease = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  // ---- granite steps: five octagonal tiers in separate blocks
  const ST = 5, rise = .165, tread = .38, top = 3.35, Y0 = ST * rise;
  for (let i = 0; i < ST; i++) {
    const a = top + (ST - 1 - i) * tread, inn = i === ST - 1 ? 1.5 : a - tread - .06, y0 = i ? i * rise - .005 : -.12, y1 = (i + 1) * rise, nb = far ? 1 : 3 + (i % 2);
    for (let s = 0; s < 8; s++) for (let b = 0; b < nb; b++) {
      const u0 = b / nb * 2 - 1, u1 = (b + 1) / nb * 2 - 1, g = far ? 0 : .004, P = (u, q, gg) => [u * q * T8 + gg, q], c = .012, base = new THREE.Color(0x7d7973).multiplyScalar(.9 + hash(i * 9 + s, b) * .2), L = P(u0, a, g), R = P(u1, a, -g), L1 = P(u0, inn, g), R1 = P(u1, inn, -g);
      const rows = [[[L[0], y0, a], [R[0], y0, a]], [[L[0], y1 - c, a], [R[0], y1 - c, a]], [[L[0], y1, a - c], [R[0], y1, a - c]], [[L1[0], y1, inn], [R1[0], y1, inn]]];
      stone.push(put(shade(skin(rows, base.getHex(), { smooth: false }), (x, y, z, q) => { q.multiplyScalar(y < y1 - .03 ? .8 : z > a - .1 ? 1.1 : .98); }), { rot: [0, s * PI / 4, 0] }));
    }
  }
  // joints between blocks show a dark bed, not the street
  if (!far) for (let i = 0; i < ST; i++) { const a = top + (ST - 1 - i) * tread; stone.push(...oct([[a - .008, -.12], [a - .008, (i + 1) * rise - .012], [i === ST - 1 ? 1.4 : a - tread - .06, (i + 1) * rise - .008]], 0x3f3d3a, 0, 1)); }

  // ---- lower basin: an octagonal bronze wall with drinking bowls and inscriptions
  const W = Y0;
  bronze.push(...oct([[2.36, W - .02], [2.36, W + .12], [2.3, W + .16], [2.24, W + .19], [2.24, W + .25], [2.16, W + .32], [2.12, W + .42], [2.1, W + .9], [2.13, W + .98], [2.24, W + 1.05], [2.36, W + 1.1], [2.38, W + 1.16], [2.33, W + 1.2], [2.2, W + 1.2], [2.14, W + 1.14], [2.1, W + .95]], BR, .045, 10));
  water.push(...oct([[2.13, W + 1.08], [.6, W + 1.08]], 0x4d6a66, 0, 1));
  bronze.push(...around(8, 0, () => { // corner scroll buttresses
    const g = [limb([[0, W + .2, 2.44, .1, .07], [0, W + .5, 2.32, .075, .06], [0, W + .85, 2.31, .07, .06], [0, W + 1.1, 2.46, .1, .06]], BR2, { n: 10, seg: 10 })];
    if (!far) g.push(put(scroll(.13, 1.6, .034, BR2), { at: [0, W + 1.03, 2.45] }), put(scroll(.15, 1.6, .04, BR2, 1), { at: [0, W + .27, 2.46] }), ball(.05, BR2, 0, W + 1.03, 2.45), ball(.055, BR2, 0, W + .27, 2.46), ball(.075, BR2, 0, W + 1.26, 2.42), lathe([[.07, 0], [.04, .04], [.06, .07]], BR2, 10, 0, W + 1.15, 2.42));
    return g;
  }, PI / 8));
  const shell = (w, hex, n = 9) => { const N = n * 3, rows = []; for (let i = 0; i <= 6; i++) { const t = i / 6; rows.push(Array.from({ length: N + 1 }, (_, j) => { const a = (j / N - .5) * PI * 1.12, rib = Math.abs(Math.cos(j / 3 * PI)), q = w * t * (1 + .06 * rib * t); return [Math.sin(a) * q, Math.cos(a) * q, .015 + Math.sin(t * PI * .62) * w * .26 + rib * .035 * t * w * 2]; })); } return skin(rows, hex); };
  if (!far) bronze.push(...around(8, 0, i => {
    const g = [], z = 2.02;
    // raised frame round each panel
    const fr = [[-.66, W + .46], [.66, W + .46], [.66, W + .88], [-.66, W + .88], [-.66, W + .46]]; for (let q = 0; q < 4; q++) { const a = fr[q], b = fr[q + 1], zz = x => 2.105 * (1 - .045 * (1 - (x / (2.1 * T8)) ** 2)); for (let s = 0; s < 4; s++) { const f = t => { const x = a[0] + (b[0] - a[0]) * t; return [x, a[1] + (b[1] - a[1]) * t, zz(x)]; }; g.push(rod(f(s / 4), f((s + 1) / 4), .017, BR2, .017, 6)); } }
    for (let b = 0; b < 15; b++) { const x = (b - 7) * .115; g.push(put(ball(.032, BR2), { at: [x, W + 1.005, 2.165 - .1 * (1 - (x / .9) ** 2)] })); }
    if (i % 2) { // drinking fountain: shell above a little bowl
      g.push(put(shell(.3, BR2), { at: [0, W + .58, z] }), lathe([[.02, 0], [.05, .05], [.12, .09], [.25, .16], [.29, .23], [.28, .25], [.24, .23], [.12, .15], [0, .13]], BR2, 24, 0, W + .3, 2.2), limb([[0, W + .1, 2.24, .07], [0, W + .2, 2.21, .05], [0, W + .34, 2.2, .06]], BR3, { n: 6, seg: 8 }));
      g.push(limb([[0, W + .78, z + .04, .05], [0, W + .77, z + .12, .05], [0, W + .72, z + .17, .032]], BR3, { ref: [0, 1, 0], n: 6, seg: 8 })); water.push(put(tube([[0, W + .72, z + .17], [0, W + .69, z + .2], [0, W + .5, z + .22]], .011, 0xcfe4e6, 8, 5), { rot: [0, i * PI / 4, 0] }));
    }
    return g;
  }));

  // ---- central stem, scrolls and leaping fish, up to the great bowl
  const S0 = W + .9;
  bronze.push(...oct([[1.32, S0], [1.32, S0 + .3], [1.24, S0 + .36], [1.05, S0 + .42], [.92, S0 + .56], [.8, S0 + .85], [.72, S0 + 1.15], [.74, S0 + 1.35], [.86, S0 + 1.46]], BR3, .1, 8));
  const B1 = S0 + 1.4; // underside of the great bowl
  const lobes = (a, t) => 1 + ease(.15, .8, t) * .055 * Math.cos(a * 8) + (t > .3 && t < .8 ? .012 * Math.cos(a * 24) : 0), lift = (a, t) => ease(.35, .85, t) * .06 * Math.cos(a * 8);
  bronze.push(rev([[.78, B1], [.95, B1 + .03], [1.3, B1 + .14], [1.6, B1 + .32], [1.78, B1 + .5], [1.86, B1 + .62], [1.98, B1 + .7], [2.0, B1 + .76], [1.94, B1 + .8], [1.84, B1 + .77], [1.7, B1 + .66], [1.4, B1 + .52], [.4, B1 + .46]], BR, 144, lobes, lift));
  water.push(rev([[1.72, B1 + .68], [.3, B1 + .68]], 0x4d6a66, 48));
  const fish = (pts, r, hex = BR2) => { // pts from mouth to tail root, r = girth
    const prof = [.55, .92, 1, .88, .66, .42, .2], c = new THREE.CatmullRomCurve3(pts.map(v)), list = prof.map((q, i) => { const p = c.getPoint(i / 6); return [p.x, p.y, p.z, r * q * .8, r * q]; }), e = c.getPoint(1), t = c.getTangent(1), o = [limb(list, hex, { ref: [.01, .3, 1], n: 16, seg: 12 })];
    let sx = V(0, 0, 1).cross(t); if (sx.lengthSq() < .01) sx = V(1, 0, 0); sx.normalize();
    for (const s of [-1, 1]) { const d = t.clone().multiplyScalar(.7).addScaledVector(sx, s * .75).normalize(), m = e.clone().addScaledVector(d, r * 1.1), q = e.clone().addScaledVector(d, r * 2.1).addScaledVector(t, r * .3); o.push(limb([[e.x, e.y, e.z, r * .16, r * .12], [m.x, m.y, m.z, r * .48, r * .1], [q.x, q.y, q.z, r * .1, r * .04]], hex, { n: 6, seg: 8 })); }
    if (!far) { const a = c.getPoint(0), ta = c.getTangent(0); let h = V(0, 0, 1).cross(ta); if (h.lengthSq() < .01) h = V(1, 0, 0); h.normalize(); o.push(put(ringlet(r * .42, r * .17, hex), { at: [a.x, a.y, a.z], rot: new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), ta)).toArray().slice(0, 3) })); const b = c.getPoint(.13); for (const s of [-1, 1]) { const w = b.clone().addScaledVector(h, s * r * .66).add(V(0, 0, r * .45)); o.push(ball(r * .2, BR3, w.x, w.y, w.z)); const f0 = c.getPoint(.36).addScaledVector(h, s * r * .7), f1 = f0.clone().addScaledVector(h, s * r * .75).addScaledVector(ta, r * .7); o.push(limb([[f0.x, f0.y, f0.z, r * .3, r * .08], [f1.x, f1.y, f1.z, r * .1, r * .03]], hex, { n: 4, seg: 8 })); } }
    return o;
  };
  bronze.push(...around(8, 0, () => [
    limb([[0, S0 + .2, 1.62, .09, .07], [0, S0 + .5, 1.32, .08, .08], [0, S0 + .95, 1.0, .07, .07], [0, S0 + 1.3, 1.14, .08, .06], [0, S0 + 1.5, 1.42, .1, .05]], BR2, { n: 12, seg: 10 }),
    ...(far ? [] : [put(scroll(.15, 1.7, .042, BR2), { at: [0, S0 + .3, 1.6] }), put(scroll(.11, 1.5, .034, BR2), { at: [0, S0 + 1.36, 1.32] })]),
  ], PI / 8));
  bronze.push(...around(4, 0, () => fish([[0, S0 + .52, 1.62], [0, S0 + .62, 1.4], [.03, S0 + .8, 1.12], [-.04, S0 + 1.1, .98], [0, S0 + 1.34, 1.04]], .17, BR), 0));
  if (!far) { water.push(...around(4, 0, () => tube([[0, S0 + .52, 1.66], [0, S0 + .52, 1.78], [0, S0 + .4, 1.9], [0, S0 + .16, 1.96]], .013, 0xcfe4e6, 10, 5)));
    bronze.push(...around(16, 0, i => put(shell(.2, i % 2 ? BR2 : BR, 5), { at: [0, B1 + .1, 1.24], rot: [.95, 0, 0] }), PI / 16)); // shells under the bowl
    bronze.push(...around(48, 0, i => ball(.03, BR2, 0, B1 + .6 + .045 * Math.cos(i / 48 * PI * 16), 1.9 * (1 + .05 * Math.cos(i / 48 * PI * 16))))); }

  // ---- putti wrestling fish, under the small upper bowl
  const P0 = B1 + .55;
  bronze.push(rev([[.72, P0 - .15], [.7, P0 + .12], [.52, P0 + .2], [.36, P0 + .4], [.27, P0 + .8], [.25, P0 + 1.2], [.32, P0 + 1.45], [.45, P0 + 1.55]], BR3, 40, a => 1 + .07 * Math.cos(a * 8)));
  const putto = () => { const s = 12, n = 8, o = [
    limb([[0, .28, .02, .15, .14], [0, .4, .03, .17, .16], [0, .56, .02, .145, .13], [0, .68, .0, .13, .1], [0, .75, .01, .055, .055]], BR2, { n: 10 }),
    put(ball(.125, BR2), { at: [0, .87, .04], scale: [.95, 1.08, 1] }),
    limb([[.09, .34, .06, .09], [.15, .3, .26, .08], [.17, .1, .3, .06], [.17, -.04, .27, .04]], BR2, { ref: [1, 0, 0], n, seg: s }), limb([[-.09, .34, .06, .09], [-.16, .36, .27, .08], [-.17, .16, .36, .06], [-.17, .02, .36, .04]], BR2, { ref: [1, 0, 0], n, seg: s }),
    limb([[.14, .68, 0, .055], [.27, .6, .08, .05], [.24, .5, .24, .035]], BR2, { n, seg: s }), limb([[-.14, .68, 0, .055], [-.29, .76, .06, .05], [-.32, .95, .14, .035]], BR2, { n, seg: s })];
    if (!far) o.push(put(lathe([[.15, 0], [.14, .05], [.1, .12], [.04, .16], [0, .17]], BR, 14), { at: [0, .91, .03], rot: [-.25, 0, 0] }), limb([[0, 1.05, .02, .03, .03], [0, 1.16, -.04, .035, .05], [0, 1.1, -.16, .015, .03]], BR, { n: 6, seg: 8 }), ball(.022, BR2, 0, .865, .165), ball(.045, BR2, .055, .845, .125), ball(.045, BR2, -.055, .845, .125), limb([[.17, -.02, .27, .035], [.18, -.06, .36, .03]], BR2, { ref: [1, 0, 0], n: 3, seg: 8 }), limb([[-.17, .02, .36, .035], [-.18, -.01, .45, .03]], BR2, { ref: [1, 0, 0], n: 3, seg: 8 }));
    return o; };
  bronze.push(...around(4, .5, () => put(putto(), { at: [0, P0 + .1, 0], scale: 1.12 }), PI / 4));
  bronze.push(...around(4, 0, () => fish([[0, P0 + .3, .95], [.02, P0 + .42, .74], [.1, P0 + .68, .5], [-.08, P0 + 1.02, .42], [.02, P0 + 1.3, .54]], .16, BR), 0));
  if (!far) water.push(...around(4, 0, () => tube([[0, P0 + .3, 1.0], [0, P0 + .33, 1.14], [0, P0 + .26, 1.3], [0, P0 + .12, 1.4]], .012, 0xcfe4e6, 10, 5)));

  // ---- small bowl, vase and dome
  const U0 = P0 + 1.5;
  bronze.push(rev([[.4, U0], [.55, U0 + .03], [.8, U0 + .14], [.95, U0 + .3], [1.04, U0 + .4], [1.05, U0 + .45], [1.0, U0 + .47], [.9, U0 + .4], [.6, U0 + .32], [.2, U0 + .3]], BR, 80, (a, t) => 1 + ease(.1, .5, t) * .075 * Math.cos(a * 8 + PI), (a, t) => ease(.2, .5, t) * .05 * Math.cos(a * 8 + PI)));
  bronze.push(rev([[.5, U0 + .3], [.5, U0 + .4], [.36, U0 + .46], [.24, U0 + .58], [.21, U0 + .74], [.27, U0 + .82], [.36, U0 + .98], [.42, U0 + 1.16], [.4, U0 + 1.32], [.28, U0 + 1.42], [.26, U0 + 1.47], [.38, U0 + 1.52], [.4, U0 + 1.58], [.35, U0 + 1.62], [.26, U0 + 1.68], [.2, U0 + 1.76], [0, U0 + 1.8]], BR2, 64, (a, t) => 1 + (t > .4 && t < .8 ? .05 * Math.cos(a * 12) : 0)));
  if (!far) bronze.push(...around(8, 0, i => [limb([[0, U0 + .42, .5, .05, .03], [0, U0 + .6, .42, .09, .025], [0, U0 + .78, .36, .07, .02], [0, U0 + .86, .44, .015, .012]], i % 2 ? BR : BR2, { n: 8, seg: 8 }), put(shell(.13, BR), { at: [0, U0 + 1.12, .4], rot: [.05, 0, 0] })], PI / 8));
  const F0 = U0 + 1.785;

  // ---- the archer. Faces +z here, his left is +x; foot at the origin; 1.75 tall before scaling
  const A = (p, o) => alu.push(limb(p, AL, o)), fwd = { ref: [0, 0, 1], n: 18, seg: 14 };
  A([[.0, .15, -.075, .034, .04], [.015, .24, -.075, .046, .056], [.03, .36, -.045, .058, .066], [.035, .47, .015, .05, .056], [.04, .53, .035, .056, .062], [.05, .68, .03, .076, .086], [.065, .84, .01, .092, .105], [.075, .95, -.01, .09, .1]], fwd); // standing leg
  A([[.0, .17, -.085, .034, .034], [0, .1, -.075, .036, .045], [0, .045, -.005, .042, .034], [0, .018, .065, .036, .018]], { ref: [0, .3, 1], n: 9, seg: 10 }); // foot on its toes
  A([[-.08, .95, -.02, .09, .1], [-.095, .85, -.1, .09, .1], [-.105, .74, -.2, .075, .083], [-.11, .655, -.29, .056, .06], [-.11, .645, -.36, .052, .056], [-.115, .69, -.46, .056, .062], [-.12, .74, -.58, .044, .046], [-.12, .775, -.69, .032, .034]], { ref: [0, .8, .6], n: 20, seg: 14 }); // trailing leg
  A([[-.12, .77, -.68, .034, .034], [-.12, .785, -.74, .036, .042], [-.12, .755, -.83, .042, .03], [-.12, .715, -.9, .032, .014]], { ref: [0, 1, .3], n: 8, seg: 10 });
  A([[0, .88, -.01, .1, .09], [0, .95, -.012, .155, .115], [0, 1.04, .02, .14, .1], [0, 1.13, .065, .122, .088], [0, 1.23, .105, .145, .102], [0, 1.34, .14, .172, .112], [0, 1.42, .165, .165, .092], [0, 1.48, .19, .085, .068], [0, 1.53, .215, .052, .055], [0, 1.6, .24, .05, .055]], { ref: [0, -.3, 1], n: 24, seg: 20 }); // torso and neck
  A([[.13, 1.41, .165, .06], [.2, 1.42, .19, .064], [.27, 1.42, .28, .05], [.32, 1.425, .4, .044], [.33, 1.44, .47, .04], [.32, 1.46, .6, .037], [.3, 1.485, .73, .025]], { ref: [0, 1, 0], n: 16, seg: 12 }); // bow arm
  A([[-.13, 1.41, .15, .06], [-.21, 1.425, .12, .064], [-.31, 1.44, .05, .05], [-.42, 1.46, -.02, .041], [-.44, 1.49, .02, .042], [-.38, 1.55, .12, .037], [-.31, 1.6, .22, .025]], { ref: [0, 1, 0], n: 18, seg: 12 }); // string arm
  if (!far) {
    alu.push(...[-1, 1].map(s => put(ball(.1, AL), { at: [s * .068, 1.345, .172], scale: [1.02, .74, .62], rot: [.25, s * .25, s * .2] })), put(ball(.09, AL), { at: [.06, .93, -.075], scale: [1, 1.05, .8] }), put(ball(.09, AL), { at: [-.07, .925, -.085], scale: [1, 1.05, .8] }));
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) alu.push(put(ball(.036, AL), { at: [s * .034, 1.225 - i * .06, .182 - i * .03], scale: [1, .85, .35], rot: [.4, 0, 0] })); // stomach muscles
    for (let i = 0; i < 4; i++) { alu.push(limb([[.32 + i * .002, 1.51 - i * .02, .76, .011], [.29, 1.51 - i * .02, .795, .011], [.265, 1.505 - i * .02, .765, .01]], AL, { ref: [0, 1, 0], n: 5, seg: 6 })); alu.push(limb([[-.3 + i * .004, 1.615 - i * .012, .235, .011], [-.275, 1.63 - i * .016, .285, .01], [-.25 - i * .008, 1.62 - i * .02, .32 - i * .008, .007]], AL, { ref: [0, 1, 0], n: 5, seg: 6 })); }
  }
  alu.push(put(ball(.036, AL), { at: [.3, 1.48, .75], scale: [.8, 1.15, 1] }), put(ball(.033, AL), { at: [-.3, 1.607, .235], scale: [.7, 1.1, 1.1] }));
  // head: looks along the arrow
  const H = [put(ball(.1, AL), { at: [0, .03, -.012], scale: [.86, 1.05, 1.05] }), limb([[0, -.115, .045, .03, .03], [0, -.085, .045, .05, .052], [0, -.03, .038, .064, .066], [0, .04, .03, .068, .07]], AL, { n: 9, seg: 12 })];
  if (!far) { H.push(limb([[0, .045, .098, .009, .008], [0, .01, .112, .012, .012], [0, -.018, .118, .016, .013], [0, -.026, .1, .012, .01]], AL, { n: 7, seg: 8 }), put(ball(.02, AL), { at: [0, -.055, .096], scale: [1.2, .5, .6] }), put(ball(.02, AL), { at: [0, -.098, .078], scale: [1.1, .9, .9] }), ...[-1, 1].flatMap(s => [put(ball(.016, 0x7c8082), { at: [s * .032, .018, .086], scale: [1.1, .6, .5] }), limb([[s * .012, .038, .1, .008], [s * .034, .044, .096, .009], [s * .058, .034, .075, .006]], AL, { ref: [0, 1, 0], n: 5, seg: 6 }), put(ball(.022, AL), { at: [s * .085, 0, -.005], scale: [.5, 1.1, .8] })]));
    H.push(put(ball(.11, AL), { at: [0, .05, -.024], scale: [.9, 1.0, 1.0] }));
    for (let i = 0; i < 72; i++) { const y = 1 - (i + .5) / 72 * 1.45, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > .5 && y < .48) continue; const q = put(ball(.024 + hash(i, 1) * .009, AL), { scale: [1.15, .8 + hash(i, 2) * .4, .75] }); H.push(put(q, { rot: [-Math.asin(y), a, hash(i, 3) * 3], at: [x * .095, .05 + y * .108, -.024 + z * .108] })); } }
  else H.push(put(ball(.108, AL), { at: [0, .045, -.025], scale: [.92, 1, 1] }));
  alu.push(...put(H, { at: [0, 1.665, .275], rot: [.1, .05, -.04] }));
  // bow: a deep double curve
  const bow = []; for (let i = 0; i <= 16; i++) { const t = i / 8 - 1, a = Math.abs(t); bow.push([0, t * .56, .05 * Math.cos(a * PI * 2.0) * (1 - a * .2) - .34 * a * a + .2 * Math.max(0, a - .72)]); }
  alu.push(put(limb(bow.map((p, i) => [...p, .009 + .012 * (1 - Math.abs(i / 8 - 1)), .009 + .014 * (1 - Math.abs(i / 8 - 1))]), AL, { ref: [1, 0, 0], n: 36, seg: 8 }), { at: [.295, 1.48, .75], rot: [.12, 0, -.22] }));
  // wings
  const wing = [], O = V(.055, 1.36, .045), UU = V(.74, .12, -.62).normalize(), VV = V(.1, 1, -.22).normalize(), WW = UU.clone().cross(VV).normalize(), at = (u, q, w = 0) => O.clone().addScaledVector(UU, u).addScaledVector(VV, q).addScaledVector(WW, w - .22 * u * u);
  const bone = new THREE.CatmullRomCurve3([[0, -.12, 0], [.1, .08, 0], [.19, .3, 0], [.3, .46, 0], [.38, .54, 0]].map(v));
  const feather = (t, ang, len, wd, w, bend = .25) => { const b = bone.getPoint(t), rows = [], n = far ? 2 : len < .3 ? 4 : 6; let u = b.x, q = b.y, th = ang; for (let i = 0; i <= n; i++) { const s = i / n, W0 = wd * (s < .75 ? .62 + .38 * Math.sin(s / .75 * PI * .5) : Math.sqrt(Math.max(.004, 1 - ((s - .75) / .26) ** 2))), p = at(u, q, w), a = at(u + Math.sin(th) * W0, q - Math.cos(th) * W0, w), c = at(u - Math.sin(th) * W0, q + Math.cos(th) * W0, w), h = .009 * (1 - s * .6); rows.push([c, p.clone().addScaledVector(WW, h), a, p.clone().addScaledVector(WW, -h)].map(e => [e.x, e.y, e.z])); u += Math.cos(th) * len / n; q += Math.sin(th) * len / n; th += bend / n; } return shade(skin(rows, AL, { closeU: true, smooth: false }), (x, y, z, c) => c.multiplyScalar(.86 + hash(Math.round(t * 60), Math.round(w * 900)) * .16)); };
  const NF = far ? 8 : 17; for (let i = 0; i < NF; i++) { const t = i / (NF - 1); wing.push(feather(t, -.75 + 1.75 * t ** .9, .3 + .25 * t ** .8, far ? .07 : .04, (i % 2) * .008, .3)); }
  if (!far) for (const s of [1, -1]) { for (let i = 0; i < 14; i++) { const t = i / 13; wing.push(feather(t * .97, -.7 + 1.65 * t, .19 + .11 * t, .036, s * (.016 + (i % 2) * .004), .25)); } for (let i = 0; i < 12; i++) { const t = i / 11; wing.push(feather(t * .96, -.6 + 1.5 * t, .1 + .06 * t, .032, s * (.027 + (i % 2) * .004), .2)); } }
  wing.push(limb(Array.from({ length: 7 }, (_, i) => { const b = bone.getPoint(i / 6), p = at(b.x, b.y); return [p.x, p.y, p.z, .042 - i * .004, .04 - i * .004]; }), AL, { ref: [0, 0, 1], n: 14, seg: 10 }));
  alu.push(...mirror(wing));
  // flying sash round the hips
  const ribbon = (pts, n = 26) => { if (far) n = 8; const c = new THREE.CatmullRomCurve3(pts.map(v)), M = 8, L = pts.length - 1, mk = s => { const rows = []; for (let i = 0; i <= n; i++) { const u = i / n, f = Math.min(u * L, L - 1e-6), q = Math.floor(f), p = c.getPoint(u), a = pts[q], b = pts[q + 1], d = [3, 4, 5].map(e => a[e] + (b[e] - a[e]) * (f - q)), t = c.getTangent(u), nn = v(d).cross(t).normalize(); rows.push(Array.from({ length: M + 1 }, (_, j) => { const w = j / M * 2 - 1, e = .011 * Math.sin(w * 8 + u * 6) + .007 * Math.sin(w * 15 - u * 11 + 1) + s * .005; return [p.x + d[0] * w + nn.x * e, p.y + d[1] * w + nn.y * e, p.z + d[2] * w + nn.z * e]; })); } return s > 0 ? rows : rows.map(r => r.reverse()); }; return [skin(mk(1), AL), skin(mk(-1), AL)]; };
  const hip = []; for (let i = 0; i <= 10; i++) { const a = -2.4 + i / 10 * 4.9; hip.push([Math.sin(a) * .185, .945 + .05 * Math.sin(a + .6), -.008 + Math.cos(a) * .15, 0, .068 + .014 * Math.sin(a * 3), 0]); }
  alu.push(...ribbon([[0, .99, .118, .13, .0, 0], [.005, .9, .142, .14, .02, 0], [.0, .82, .142, .13, .035, .0], [.01, .74, .125, .115, .05, .0]], 14), ...ribbon(hip, 36), ...ribbon([[-.11, .96, -.13, .0, .06, 0], [-.2, .97, -.26, .02, .08, 0], [-.24, 1.02, -.42, .04, .1, .02], [-.3, .98, -.58, .06, .1, .03], [-.29, 1.04, -.74, .06, .08, .03], [-.35, 1.0, -.9, .02, .03, .01]]), ...ribbon([[.09, .95, -.14, 0, .05, 0], [.14, .9, -.26, .03, .07, .01], [.13, .8, -.36, .05, .06, .03], [.18, .73, -.48, .03, .03, .02]], 16));
  put(alu, { at: [0, F0, 0], rot: [0, .3, 0], scale: 1.55 });

  // ---- weathering: verdigris where the water runs, polish on the ridges, soot below
  const vg = new THREE.Color(0x6c8f7e), al2 = new THREE.Color(0x62666a);
  for (const g of bronze) shade(g, (x, y, z, c) => { const a = Math.atan2(x, z), s = .5 + .5 * Math.sin(a * 23 + Math.sin(y * 3.1 + a * 5) * 1.7), n = .5 + .5 * Math.sin(y * 5.3 + a * 9); c.lerp(vg, Math.min(.5, .06 + .4 * s * n)); c.multiplyScalar(.82 + .26 * n); });
  for (const g of alu) { const nn = g.attributes.normal; let i = 0; shade(g, (x, y, z, c) => { const d = -nn.getY(i++); c.multiplyScalar(.9 + .1 * Math.sin(x * 19 + Math.sin(y * 7) * 2 + z * 13)); if (d > 0) c.lerp(al2, d * .7); }); }

  // ---- inscriptions on four of the eight faces
  const extra = far ? [] : around(4, 0, () => k.card(1.16, .34, 0, W + .67, 2.05), 0);
  const turn = [0, -.13, 0]; for (const L of [bronze, stone, water, alu, extra]) put(L, { rot: turn });
  const deco = extra.length ? [k.decal(k.merge(extra), 1024, 300, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#d2b67e'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [t, s, y] of [['IN MEMORY OF', 50, 50], ['ANTHONY ASHLEY COOPER', 72, 130], ['SEVENTH EARL OF SHAFTESBURY', 58, 210], ['BORN 1801  ·  DIED 1885', 46, 268]]) { c.font = `700 ${s}px Georgia, 'Times New Roman', serif`; c.fillText(t, w / 2, y, w - 210); } }, { clear: 1, key: 'eros-text', rough: .4 })] : [];
  return { parts: { plain: stone, water }, extra: [{ geo: k.merge([...bronze, ...alu]), mat: floodlit(k) }, ...deco] };
}
