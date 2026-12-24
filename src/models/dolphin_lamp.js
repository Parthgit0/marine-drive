// Embankment dolphin lamp: two sturgeon wound round a fluted iron post, on a granite pier, with a white globe and crown.
export const meta = {
  id: 'dolphin_lamp', name: 'Dolphin lamp',
  about: 'The "dolphins" on these Thames Embankment lamps are really sturgeon. George Vulliamy designed them, and the first went up in 1870.',
  kind: 'street',
};

const IRON = 0x202427, EDGE = 0x2b3033, PIT = 0x0c0d0e, FIN = 0x3c4346, GRANITE = 0x98958f;
const PI = Math.PI, TAU = PI * 2, POST = .078;
let skinMat = null;

// Scales for the fish, drawn once: one tile covers 1/4 of the girth. The strip at the foot of the sheet holds the date plaque.
function scaleMat(k) {
  if (skinMat) return skinMat;
  const draw = (c, w, h) => {
    c.fillStyle = '#4a4a4a'; c.fillRect(0, 0, w, h);
    const n = 8, s = w / n;
    for (let r = n * 2 + 2; r >= -2; r--) for (let i = -1; i <= n; i++) {     // rows overlap like roof tiles, free edge towards the tail (up the sheet)
      const x = (i + (r & 1 ? 1 : .5)) * s, y = r * s * .5, g = c.createRadialGradient(x, y + s * .12, s * .05, x, y, s * .6);
      g.addColorStop(0, '#8d8d8d'); g.addColorStop(.62, '#a8a8a8'); g.addColorStop(.84, '#ffffff'); g.addColorStop(.93, '#6a6a6a'); g.addColorStop(1, '#222222');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, s * .57, 0, TAU); c.fill();
    }
  };
  const t = k.decal(k.card(1, 1), 512, 512, draw, { key: 'dolphin-lamp-scales' }).mat.map; t.wrapS = t.wrapT = k.THREE.RepeatWrapping;
  return skinMat = new k.THREE.MeshPhysicalMaterial({ map: t, bumpMap: t, bumpScale: 2.2, vertexColors: true, roughness: .36, clearcoat: .5, clearcoatRoughness: .25, name: 'fish-scales' });
}
const plaqueDraw = (c, w, h) => { c.fillStyle = '#17191b'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${h * .74}px Georgia, 'Times New Roman', serif`; for (const [d, f] of [[4, '#050606'], [-2, '#8b9296'], [0, '#4d5459']]) { c.fillStyle = f; c.fillText('1870', w / 2 + d, h * .54 + d); } };

export function build(k, detail) {
  const { THREE } = k, full = !detail, V = (x, y, z) => new THREE.Vector3(x, y, z), sm = (a, b, x) => { x = k.clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const pick = (T, u) => { let i = 0; while (i < T.length - 2 && u > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], f = sm(a[0], b[0], u); return a.slice(1).map((v, n) => v + (b[n + 1] - v) * f); };
  const iron = [], stone = [], scaly = [], fins = [], add = (...g) => iron.push(...g.flat(3));

  // ---- helpers
  // square mouldings with a small arris on the corners: [[half width, y], ...]
  const square = (prof, hex, ch = .02) => k.skin(prof.map(([w, y]) => [[-w + ch, w], [w - ch, w], [w, w - ch], [w, -w + ch], [w - ch, -w], [-w + ch, -w], [-w, -w + ch], [-w, w - ch]].map(([x, z]) => [x, y, z])), hex, { closeU: true, smooth: false });
  const lid = (w, y, hex) => k.box(w * 2, .004, w * 2, hex, 0, y - .003);
  const bead = (rad, hex, x, y, z, d = 1, ...rot) => k.paint(new THREE.IcosahedronGeometry(rad, d), hex, x, y, z, ...rot), orb = (rad, hex, a = 10, b = 7) => k.paint(new THREE.SphereGeometry(rad, a, b), hex);
  // a cast fin: P(s, t) gives the middle surface; ribs swell it, edges run thin
  const fin = (P, ns, nt, th, ribs, hex = IRON) => {
    const m = P(.5, .5), N = P(.52, .5).sub(m).cross(P(.5, .52).sub(m)).normalize();
    const side = q => Array.from({ length: nt + 1 }, (_, i) => Array.from({ length: ns + 1 }, (_, j) => { const s = (q > 0 ? j : ns - j) / ns, t = i / nt, h = (s === 0 || s === 1 || t === 1) ? 0 : th * (1 - t * .6) * (.5 + .5 * Math.cos(s * ribs * TAU)); return P(s, t).addScaledVector(N, h * q).toArray(); }));
    // ribs and the free edge are rubbed lighter, the webs between them are dark: without this a black fin is only a cut-out
    const tone = (g, q) => { const a = g.attributes.color, c = new THREE.Color(); let n = 0; for (let i = 0; i < nt; i++) for (let j = 0; j < ns; j++) for (const [u, v] of [[0, 0], [0, 1], [1, 0], [0, 1], [1, 1], [1, 0]]) { const s = (q > 0 ? j + v : ns - j - v) / ns, t = (i + u) / nt; c.set(hex).multiplyScalar(full && ribs ? .5 + 1.1 * Math.pow(.5 + .5 * Math.cos(s * ribs * TAU), 1.5) + .5 * t ** 3 : 1).toArray(a.array, n++ * 3); } return g; };
    return [tone(k.skin(side(1), hex), 1), tone(k.skin(side(-1), hex), -1)];
  };

  // ---- granite pier
  const g0 = [square([[.53, 0], [.53, .16], [.5, .2]], GRANITE), lid(.5, .2, GRANITE), square([[.455, .2], [.445, .26], [.43, .3], [.42, .86], [.43, .9], [.47, .94], [.5, .97], [.5, 1.07], [.46, 1.12]], 0x9f9c96, .035), lid(.45, 1.121, 0x9f9c96)];
  if (full) for (let i = 0; i < 4; i++) g0.push(k.put(k.plate([[-.3, .38], [.3, .38], [.3, .79], [-.3, .79]], .05, 0xa6a39d, [], .015), { at: [Math.sin(i * PI / 2) * .42, 0, Math.cos(i * PI / 2) * .42], rot: [0, i * PI / 2, 0] }));
  for (const g of g0) stone.push(k.shade(g, (x, y, z, c) => c.multiplyScalar(.7 + .3 * sm(0, .35, y) - (y > .84 && y < .95 ? .16 : 0))));

  // ---- iron pedestal
  add(square([[.4, 1.115], [.4, 1.17], [.385, 1.185], [.36, 1.21], [.335, 1.235], [.325, 1.26], [.325, 1.42], [.34, 1.44], [.375, 1.465], [.39, 1.475], [.39, 1.51], [.375, 1.525]], IRON, .03), lid(.376, 1.527, IRON));
  const extra = [];
  if (full) for (let i = 0; i < 4; i++) {
    const a = i * PI / 2, on = g => k.put(g, { at: [Math.sin(a) * .325, 0, Math.cos(a) * .325], rot: [0, a, 0] });
    add(on(k.plate([[-.25, 1.275], [.25, 1.275], [.25, 1.41], [-.25, 1.41]], .03, EDGE, [[[-.232, 1.29], [.232, 1.29], [.232, 1.395], [-.232, 1.395]]])));
    if (i % 2 === 0) extra.push(on(k.put(k.card(.3, .09), { at: [0, 1.343, .003] })));
    else for (const x of [-.16, -.08, 0, .08, .16]) add(on(k.put(orb(.034, EDGE, 6, 4), { at: [x, 1.343, 0], scale: [1, 1, .5] })));
    for (const s of [-1, 1]) if (i % 2 === 0) add(on(k.put(orb(.03, EDGE, 7, 4), { at: [s * .195, 1.343, 0], scale: [1, 1, .5] })));
  }

  // ---- fluted post, its foot and neck
  const flutes = 12, per = full ? 3 : 1, ring = (r, y) => Array.from({ length: flutes * per }, (_, j) => { const a = j / (flutes * per) * TAU, q = r * (full ? 1 - .13 * Math.pow(Math.abs(Math.sin(a * flutes / 2)), .7) : 1); return [Math.sin(a) * q, y, Math.cos(a) * q]; });
  add(k.skin([ring(POST * 1.12, 1.6), ring(POST, 2.3), ring(POST * .9, 3.3)], IRON, { closeU: true }));
  add(k.lathe([[.2, 1.52], [.2, 1.55], [.17, 1.575], [.12, 1.6], [.115, 1.64], [.095, 1.665], [.08, 1.67]], IRON, full ? 16 : 8));
  const lathe = (p, hex, n = 16) => add(k.lathe(p, hex, full ? n : 8));
  lathe([[.066, 3.26], [.105, 3.28], [.115, 3.3], [.105, 3.32], [.085, 3.335], [.09, 3.36], [.125, 3.4], [.14, 3.44], [.145, 3.48], [.165, 3.49], [.165, 3.515], [.13, 3.53], [.085, 3.55], [.07, 3.575], [.08, 3.6], [.13, 3.62], [.185, 3.66], [.2, 3.7], [.205, 3.725], [.19, 3.73], [.15, 3.72]], IRON);

  // ---- the two fish
  const Y0 = 1.9, TURN = TAU * 1.25, N = full ? 27 : 13, M = full ? 12 : 6;
  const RAD = [[0, .1], [.1, .158], [.35, .14], [.6, .105], [.82, .064], [1, .036]];
  const fish = phi => {
    const at = u => { const rad = pick(RAD, u)[0], th = phi + TURN * (u < .1 ? 0 : Math.pow((u - .1) / .9, 1.06)), r = Math.max(POST + rad * .93, 0) + .085 * Math.pow(1 - sm(0, .2, u), 1.5) + .1 * sm(.9, 1, u); return V(Math.sin(th) * r, Y0 - .14 + 1.29 * (u * .9 + .1 * sm(0, 1, u)), Math.cos(th) * r); };
    const frame = u => { const p = at(u), T = at(Math.min(1, u + .006)).sub(at(Math.max(0, u - .006))).normalize(), R = V(p.x, 0, p.z).normalize(); R.addScaledVector(T, -R.dot(T)).normalize(); return { p, T, R, S: T.clone().cross(R), rad: pick(RAD, u)[0] }; };
    // body: darker towards the post, belly flat against it
    const rows = [], cols = []; let len = 0, last = null; const L = [];
    for (let i = 0; i <= N; i++) { const f = frame(i / N); if (last) len += f.p.distanceTo(last); last = f.p; L.push(len); rows.push(Array.from({ length: M }, (_, j) => { const a = j / M * TAU, c = Math.cos(a), s = Math.sin(a); return f.p.clone().addScaledVector(f.R, c * f.rad * (c > 0 ? 1.06 : .92)).addScaledVector(f.S, s * f.rad * .97).toArray(); })); }
    const g = k.skin(rows, 0xffffff, { closeU: true }), uv = [], col = g.attributes.color, c = new THREE.Color(); let n = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) for (const [a, b] of [[0, 0], [0, 1], [1, 0], [0, 1], [1, 1], [1, 0]]) {
      uv.push((j + b) / M * 2, L[i + a] * 2.1); const out = .5 + .5 * Math.cos((j + b) / M * TAU); c.set(0x3f4649).multiplyScalar(.42 + .75 * out).toArray(col.array, n++ * 3);
    }
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); scaly.push(g);

    // spiny crest down the back
    const ns = full ? 33 : 10, spikes = 11;
    fins.push(...fin((s, t) => { const u = .09 + s * .76, f = frame(u), w = s * spikes % 1, h = (.09 * (1 - s * .5)) * (full ? .4 + .6 * Math.pow(w, 1.4) : .7) * Math.min(1, s * 9 + .35); return f.p.addScaledVector(f.R, f.rad * .98 + t * h).addScaledVector(f.T, t * .035); }, ns, 1, .008, 0, FIN));
    // gill frill: a scalloped leaf collar where the scales begin
    if (full) fins.push(...fin((s, t) => { const f = frame(.08), a = (.5 - s) * TAU, w = Math.pow(Math.abs(Math.cos(s * PI * 7)), .6), l = f.rad * (.98 + t * (.07 + .07 * w)); return f.p.addScaledVector(f.R, Math.cos(a) * l * 1.05).addScaledVector(f.S, Math.sin(a) * l).addScaledVector(f.T, -.05 + t * (.05 + .065 * w)); }, 28, 1, .01, 7, FIN));
    // tail: a deep forked fan that curls away from the post
    { const f = frame(1), span = 1.12, up = f.T.clone().add(V(0, .55, 0)).normalize(), sd = up.clone().cross(f.R).normalize(), out = sd.clone().cross(up).normalize();
      fins.push(...fin((s, t) => { const a = (s * 2 - 1), l = (.14 + .19 * Math.pow(Math.abs(a), 1.2)) * (1 - .1 * Math.pow(Math.abs(Math.sin(s * PI * 5)), 2)) * (Math.abs(a) > .92 ? .97 : 1), q = a * span * (.72 + .28 * t); return f.p.clone().addScaledVector(up, -.03 + Math.cos(q) * l * t).addScaledVector(sd, Math.sin(q) * l * t + a * .03).addScaledVector(out, .1 * t * t + .05 * Math.abs(a) * t); }, full ? 15 : 4, full ? 3 : 1, .022, 5, FIN)); }

    // ---- head, built looking along +z then tipped nose down on the pedestal
    const H = [], F = [], hd = (...q) => H.push(...q.flat(3)), nz = full ? 11 : 5, na = full ? 12 : 6;
    const UP = [[0, .165, .165, .16], [.05, .182, .172, .155], [.13, .186, .17, .125], [.2, .168, .157, .06], [.27, .115, .13, .025], [.33, .092, .122, .018], [.385, .105, .118, .012], [.415, .1, .1, .014], [.435, .075, .06, .005]];   // z, top, half width, underside
    const JAW = [[.06, .05, .08, .1], [.13, .055, .115, .085], [.24, .035, .112, .06], [.33, .03, .1, .05], [.375, .03, .07, .035], [.39, .01, .02, .01]];
    const shell = (T, z0, z1, hex, lift = () => 0) => { const R = []; for (let i = 0; i <= nz; i++) { const z = z0 + (z1 - z0) * i / nz, [t, w, b] = pick(T, z); R.push(Array.from({ length: na }, (_, j) => { const a = j / na * TAU, c = Math.cos(a), s = Math.sin(a); return [-Math.sign(s) * Math.pow(Math.abs(s), .95) * w, (c > 0 ? c * t : c * b) + lift(z), z]; })); } const e = R[nz], m = e.reduce((p, q) => p.map((v, i) => v + q[i] / na), [0, 0, 0]); R.push(e.map(() => m)); return k.skin(R, hex, { closeU: true }); };
    const drop = z => -.085 - .36 * Math.max(0, z - .06);
    hd(shell(UP, 0, .435, IRON), shell(JAW, .06, .39, IRON, drop));
    if (full) {
      const lip = (T, l, y0, y1, r) => { const P = []; for (let i = 0; i <= 10; i++) { const a = -1 + i / 5, z = l - (l - .15) * Math.pow(Math.abs(a), 1.7), w = pick(T, Math.min(z, l - .03))[1] * Math.min(1, Math.pow(Math.abs(a) * 1.25, .55)) * (Math.abs(a) > .9 ? .8 : 1); P.push([Math.sign(a) * w, y0 + (y1 - y0) * (z - .15) / (l - .15) + .03 * Math.exp(-a * a * 9) * Math.sign(y1 - drop(l)), z]); } return k.tube(P, r, EDGE, 11, 5); };
      hd(lip(UP, .43, -.035, .012, .021), lip(JAW, .385, -.075, drop(.385) + .02, .021));
      hd(k.put(orb(.1, PIT, 8, 5), { at: [0, -.075, .15], scale: [1, .8, .9] }));                                     // the dark throat
      hd(k.put(orb(.05, 0x2a2022, 8, 5), { at: [0, -.1, .26], scale: [1, .45, 1.6], rot: [.36, 0, 0] }));             // tongue
      for (const s of [-1, 1]) {
        hd(k.put(orb(.047, 0x495155, 10, 6), { at: [s * .137, .085, .205] }), k.put(k.paint(new THREE.TorusGeometry(.049, .012, 3, 11), IRON), { at: [s * .146, .085, .21], rot: [0, s * 1.15, 0] }), k.put(orb(.021, PIT, 6, 4), { at: [s * .173, .087, .224] }));
        hd(k.body([[.03, .125, .29, .01], [.08, .148, .25, .026], [.128, .146, .215, .031], [.163, .125, .165, .026], [.172, .09, .11, .008]].map(([x, y, z, r]) => ({ at: [s * x, y, z], r })), IRON, 6));   // heavy brow
        hd(k.put(k.paint(new THREE.TorusGeometry(.014, .009, 3, 7), EDGE), { at: [s * .046, .102, .37], rot: [-.7, s * .5, 0] }));                                 // nostril
      }
    }
    // ear-like breast fins, swept back and up
    for (const s of [-1, 1]) {
      const o = V(s * .14, -.02, .03), A = V(s * .62, .1, -.78).normalize(), B = V(s * .25, .97, -.05).normalize(), nn = A.clone().cross(B).normalize().multiplyScalar(s);
      const f = fin((q, t) => { const w = s > 0 ? q : 1 - q, a = -.75 + w * 1.75, l = .25 * (.75 + .25 * Math.sin(w * PI)) * (1 - .12 * Math.pow(Math.abs(Math.sin(w * PI * 4)), 2)); return o.clone().addScaledVector(A, Math.cos(a) * l * t).addScaledVector(B, Math.sin(a) * l * t + (w - .5) * .09).addScaledVector(nn, s * .05 * t * t); }, full ? 12 : 3, full ? 2 : 1, .02, 4, FIN);
      F.push(...f);
    }
    const m = new THREE.Matrix4().makeRotationY(phi).multiply(new THREE.Matrix4().makeTranslation(0, Y0 - .11, .2)).multiply(new THREE.Matrix4().makeRotationX(.2));
    for (const q of [...H, ...F]) q.applyMatrix4(m); add(H); fins.push(...F);
  };
  fish(PI / 2); fish(-PI / 2);

  // ---- garland of flowers and leaves hung round the neck
  if (full) {
    for (let i = 0; i < 4; i++) {
      const a0 = i * PI / 2 + PI / 4, P = []; for (let j = 0; j <= 8; j++) { const q = j / 8, a = a0 + q * PI / 2, d = Math.sin(q * PI), r = .165 + .035 * d; P.push([Math.sin(a) * r, 3.47 - .13 * d, Math.cos(a) * r]); }
      add(k.tube(P, .022, IRON, 8, 4));
      for (let j = 0; j < 9; j++) { const q = (j + .5) / 9, a = a0 + q * PI / 2, d = Math.sin(q * PI), r = .19 + .035 * d, w = .019 + .02 * d + .004 * k.hash(i, j); add(k.put(orb(w, j % 2 ? EDGE : FIN, 6, 4), { at: [Math.sin(a) * r, 3.468 - .13 * d + (j % 2 ? .012 : -.01), Math.cos(a) * r], rot: [0, a, j * .7] })); } // fruit and flowers, fattest in the middle of the swag
      const x = Math.sin(a0) * .175, z = Math.cos(a0) * .175; add(k.put(orb(.034, EDGE, 8, 5), { at: [x, 3.475, z] }), k.rod([x, 3.46, z], [x * 1.04, 3.31, z * 1.04], .02, IRON, .006, 5));
    }
    // leaves cupping the globe
    fins.push(...k.around(10, 0, () => fin((s, t) => { const y = 3.705 + t * .15, w = (s - .5) * .12 * Math.pow(Math.sin((.22 + t * .78) * PI), .7); return V(w, y - Math.abs(s - .5) * .02, Math.max(.196, Math.sqrt(Math.max(0, .0841 - (y - 3.965) ** 2)) + .012) + .03 * t ** 5 - Math.abs(s - .5) * .015); }, 2, 4, .007, 1, FIN)));
  }

  // ---- globe and crown
  const GY = 3.965, GR = .29, globe = k.paint(new THREE.SphereGeometry(GR, full ? 22 : 12, full ? 13 : 8), 0xfff0d6, 0, GY, 0);
  k.shade(globe, (x, y, z, c) => c.multiply(new THREE.Color(1, .9, .74).lerp(new THREE.Color(1, 1, 1), sm(-.24, .1, y - GY)))); // opal glass, warmer and dimmer where it sits in its cup
  const cy = GY + .235;
  lathe([[.175, cy - .012], [.19, cy - .01], [.196, cy + .004], [.183, cy + .014], [.183, cy + .046], [.196, cy + .054], [.19, cy + .066], [.172, cy + .066], [.168, cy]], EDGE, 20);
  const cross = (s, y) => k.plate([[-.4, 0], [.4, 0], [.16, .55], [.2, .72], [.75, .45], [.75, 1.25], [.2, .98], [.4, 1.7], [-.4, 1.7], [-.2, .98], [-.75, 1.25], [-.75, .45], [-.2, .72], [-.16, .55]].map(([a, b]) => [a * s, y + b * s]), .012, EDGE);
  if (full) {
    add(k.around(4, .186, () => cross(.05, cy + .06), PI / 4)); add(k.around(12, .19, () => k.put(orb(.014, 0x3a4144, 5, 3), { at: [0, cy + .03, 0] })));
    add(k.around(4, .186, () => [k.paint(new THREE.IcosahedronGeometry(.02, 0), EDGE, 0, cy + .095, 0), k.rod([0, cy + .06, 0], [0, cy + .09, 0], .012, EDGE, .008, 5)]));
  }
  add(k.around(4, 0, () => k.tube([[0, cy + .06, .185], [0, cy + .13, .2], [0, cy + .19, .165], [0, cy + .205, .09], [0, cy + .18, 0]], .013, EDGE, full ? 9 : 4, full ? 5 : 3), PI / 4));
  add(k.paint(new THREE.SphereGeometry(.032, full ? 9 : 6, full ? 6 : 4), EDGE, 0, cy + .205, 0)); if (full) add(cross(.036, cy + .23));

  const S = k.merge(scaly), out = [{ geo: S, mat: scaleMat(k) }];
  if (full) out.push(k.decal(k.merge(extra), 256, 80, plaqueDraw, { key: 'dolphin-lamp-date', rough: .4 }));
  return { parts: { plain: stone, paint: iron, matte: fins, glow: globe }, extra: out };
}
