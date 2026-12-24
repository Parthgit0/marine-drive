// Vauxhall Bridge (Binnie and Fitzmaurice, 1906): five steel arches in red and orange, and eight bronze women on the piers whom nobody on the bridge can see.
// Worked in the bridge's own axes: u (x) along the deck from Pimlico to Vauxhall, v (z) across it (+ is upstream), y up; turned to the map at the end.
// The game already draws the deck (y = 0), its underside (-1.5), a plain wall along each span and low walls round the pier heads: all of them are wrapped here.
const DX = .80989, DZ = .58658, TURN = -Math.atan2(DZ, DX);
// each span, on the map's own parapet line, so that x along it always has the river on +z
const WEST = [[-145.54, 7.96, -109.07, 7.78], [-104.69, 7.76, -60.61, 7.54], [-56.13, 7.52, -10.61, 7.3], [-6.15, 7.27, 38.55, 7.05], [42.94, 7.03, 86.99, 7.4]];
const EAST = [[-109.22, -17.88, -145.72, -18], [-60.76, -17.71, -104.75, -17.86], [-10.76, -17.53, -56.2, -17.69], [38.41, -17.68, -6.22, -17.52], [76.73, -17.87, 42.87, -17.7]];
const LOOSE = [[-147.54, 8.6, -145.54, 8.4], [-145.72, -18, -147.06, -19.09], [-147.06, -19.09, -153.54, -18.94], [-153.52, -15.8, -159.85, -15.92]]; // short ends of the map's wall, without an arch
const PIER = [-106.9, -58.45, -8.4, 40.65], NOSE = { 1: [6.4, 5.95, 6.45, 5.7], '-1': [5.3, 6.4, 6.25, 6.95] }; // how far the map's pier heads stand out
export const meta = {
  id: 'vauxhall_bridge', name: 'Vauxhall Bridge',
  about: "Lean over: eight bronze women stand on the piers, unseen from the road. One of them holds a small St Paul's Cathedral.",
  kind: 'landmark',
  at: [51.4874, -0.1267],
};
const RED = 0x8f2822, RED2 = 0xa23128, RED3 = 0x6f211d, OR = 0xe09a35, OR2 = 0xc98228, BLUE = 0x3f6ea3, WHITE = 0xe4e2d8, DARK = 0x231615, GRAN = 0x9b968c, GRAN2 = 0xafaa9e, GRAN3 = 0x858076, BRONZE = 0x6e6448, LAMP = 0xffe9c4;

export function build(k, detail) {
  const { THREE, box, plate, paint, shade, prism } = k, far = detail > 0, S = {}, extra = [], V = p => new THREE.Vector3(...p), put = (g, o) => k.put(Array.isArray(g) ? g.flat(5).filter(Boolean) : g, o);
  const add = (s, ...g) => { (S[s] ??= []).push(...g.flat(5).filter(Boolean)); };
  const tris = (T, hex) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.computeVertexNormals(); return paint(g, hex); };
  const quads = (Q, hex) => { const T = []; for (const [a, b, c, d] of Q) T.push(...a, ...b, ...c, ...a, ...c, ...d); return tris(T, hex); };
  const oct = (pts, hex, x = 0, y = 0, z = 0, n = 8) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n).toNonIndexed(); g.rotateY(Math.PI / n); g.computeVertexNormals(); return paint(g, hex, x, y, z); };
  const bar = (a, b, r, hex, n = 5, r2 = r) => { const A = V(a), B = V(b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r2, r, d.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V([0, 1, 0]), d.normalize())); const m = A.add(B).multiplyScalar(.5); return paint(g, hex, m.x, m.y, m.z); };
  const ext = (prof, L, hex) => put(plate(prof.map(([w, y]) => [-w, y]), L, hex), { rot: [0, Math.PI / 2, 0] }); // section [outward, up] run along x
  const face = (pts, hex, x = 0, y = 0, z = 0) => { const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))); return paint(g, hex, x, y, z); };
  const strip = (w, h, d, hex, x, y, z, s = 1) => { const a = w / 2, b = h / 2, g = quads([[[-a, -b, d], [a, -b, d], [a, b, d], [-a, b, d]], [[a, -b, d], [a, -b, 0], [a, b, 0], [a, b, d]], [[-a, -b, 0], [-a, -b, d], [-a, b, d], [-a, b, 0]]], hex); if (s < 0) g.rotateY(Math.PI); return g.translate(x, y, z); }; // a raised strip: front and two sides only
  const ring = (n, r, x = 0, y = 0, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  const mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t), at = (g, x, y, z, ry = 0) => put(g, { at: [x, y, z], rot: [0, ry, 0] }), css = x => '#' + x.toString(16).padStart(6, '0');
  const tide = g => shade(g, (x, y, z, c) => { if (y < -4.3) c.multiply(new THREE.Color(.5, .55, .42)); else if (y < -3.6) c.multiplyScalar(.82); });
  // ---------- low steel parapet, a boxed beam below it, and the arch
  function parapet(L) {
    const P = [], n = Math.max(1, Math.round(L / 2.4)), p = L / n, E = L + .1;
    if (far) return [box(E, .2, .6, BLUE, 0, 1.15, 0), box(E, .95, .42, RED, 0, .55, 0), box(E, .1, .5, WHITE, 0, .99, 0), box(E, 1.02, .5, RED2, 0, -.55, .16), box(E, .12, .56, OR, 0, -.08, .17), box(E, .12, .56, OR, 0, -1.04, .17)];
    P.push(ext([[-.26, 1.08], [-.32, 1.14], [-.3, 1.22], [-.16, 1.27], [.16, 1.27], [.3, 1.22], [.32, 1.14], [.26, 1.08]], E, BLUE), box(E, .07, .5, WHITE, 0, 1.055, 0), ext([[-.16, 0], [-.32, 0], [-.32, .1], [-.22, .16], [-.16, .16]], E, RED3), ext([[.16, 0], [.32, 0], [.32, .1], [.22, .16], [.16, .16]], E, RED3), box(E, .88, .38, RED, 0, .58, 0));
    for (const s of [1, -1]) for (let i = 0; i <= n; i++) { const x = -L / 2 + i * p; P.push(strip(.16, .87, .08, WHITE, x, .585, s * .19, s)); if (i === n) continue; const w = p - .42, X = x + p / 2; // framed panel with a sunk field
      P.push(strip(w, .055, .04, OR, X, .93, s * .19, s), strip(w, .055, .04, OR, X, .25, s * .19, s)); for (const e of [-1, 1]) P.push(strip(.055, .68, .04, OR, X + e * (w / 2 - .027), .59, s * .19, s)); for (let j = 0; j < 5; j++) P.push(strip(.05, .52, .035, RED2, X + (j - 2) * w / 5.6, .59, s * .19, s)); P.push(strip(.2, .2, .05, BLUE, X, .59, s * .19, s)); }
    // boxed fascia
    P.push(ext([[.1, 0], [.5, 0], [.5, -.12], [.4, -.18], [.4, -.95], [.5, -1.0], [.5, -1.12], [.1, -1.12]], E, RED2), box(E, .06, .03, WHITE, 0, -.06, .51), box(E, .06, .03, OR, 0, -1.06, .51)); for (let i = 0; i <= n * 2; i++) P.push(strip(.1, .76, .07, i % 2 ? RED : OR2, -L / 2 + i * p / 2, -.565, .4)); return P;
  }
  function arch(L, SPR, CROWN) {
    const P = [], a = L / 2 + .05, lo = x => CROWN - (CROWN - SPR) * (Math.abs(x) / a) ** 2.1, D = .7, hi = x => Math.min(lo(x) + D, -1.1), N = far ? 14 : 28, X = Array.from({ length: N + 1 }, (_, i) => -a + 2 * a * i / N), F = [], R = [], B = [];
    for (let i = 0; i < N; i++) { const [x, y] = [X[i], X[i + 1]], [b, c, t, u] = [lo(x), lo(y), hi(x), hi(y)], f = .11; F.push([[x, b, .46], [y, c, .46], [y, c + f, .46], [x, b + f, .46]], [[x, t - f, .46], [y, u - f, .46], [y, u, .46], [x, t, .46]], [[x, t, .46], [y, u, .46], [y, u, -.1], [x, t, -.1]]); if (!far) F.push([[x, b + f, .46], [y, c + f, .46], [y, c + f, .34], [x, b + f, .34]], [[x, t - f, .34], [y, u - f, .34], [y, u - f, .46], [x, t - f, .46]]); R.push([[x, b, .34], [y, c, .34], [y, u, .34], [x, t, .34]], [[x, b, -.3], [y, c, -.3], [y, c, .46], [x, b, .46]]); B.push([[x, t, -.1], [y, u, -.1], [y, -1.1, -.1], [x, -1.1, -.1]], [[y, c, -.3], [x, b, -.3], [x, -1.45, -.3], [y, -1.45, -.3]]); }
    P.push(quads(F, OR), quads(R, RED2), quads(B, RED3), quads([[[-a, -1.56, .185], [a, -1.56, .185], [a, -1.1, .185], [-a, -1.1, .185]]], RED3)); // the last covers the foot of the map's wall
    const m = Math.round(L / (far ? 3 : 1.5)), q = L / m; for (let i = 0; i <= m; i++) { const x = -L / 2 + i * q, t = hi(x), h = -1.1 - t; if (h > .12) { P.push(box(far ? .3 : .2, h + .04, .3, RED2, x, t + h / 2, .22)); if (!far) { P.push(box(.3, .07, .36, OR, x, -1.14, .24), box(.3, .07, .36, OR, x, t + .05, .24)); if (h > 1 && i < m && i) P.push(box(q, .08, .2, OR2, x + (x < 0 ? q / 2 : -q / 2), -1.1 - .75, .2)); } } if (!far && lo(x) + D < -.9) P.push(strip(.1, D - .24, .08, RED, x, lo(x) + D / 2, .34)); }
    return P;
  }
  const RISE = [[-4.7, -1.9], [-5.0, -1.8], [-5.2, -1.72], [-5.0, -1.8], [-4.7, -1.9]], lay = ([u0, v0, u1, v1], f) => put(f(Math.hypot(u1 - u0, v1 - v0)), { at: [(u0 + u1) / 2, 0, (v0 + v1) / 2], rot: [0, -Math.atan2(v1 - v0, u1 - u0), 0] });
  for (const L of [WEST, EAST]) L.forEach((l, i) => add('paint', lay(l, parapet), lay(l, w => arch(w, ...RISE[i])))); for (const l of LOOSE) add('paint', lay(l, parapet));
  // inner ribs
  const VM = -5.1; WEST.forEach(([u0, , u1], i) => { const L = Math.min(u1, 78) - u0, a = L / 2, um = u0 + a, [SPR, CROWN] = RISE[i], n = far ? 8 : 12, f = q => CROWN - (CROWN - SPR) * (Math.abs(q) / a) ** 2.1; for (const o of far ? [-5, 5] : [-10, -6.7, -3.35, 0, 3.35, 6.7, 10]) { const Q = []; for (let j = 0; j < n; j++) { const x = -a + L * j / n, y = -a + L * (j + 1) / n, b = f(x), c = f(y), w = .18; Q.push([[x, b, -w], [y, c, -w], [y, c, w], [x, b, w]], [[x, b, w], [y, c, w], [y, -1.4, w], [x, -1.4, w]], [[y, c, -w], [x, b, -w], [x, -1.4, -w], [y, -1.4, -w]]); } add('paint', quads(Q, RED3).translate(um, 0, VM + o)); } });

  // ---------- the bronze women, about twice life size. Modelled at life size facing +z, then enlarged
  const bronze = g => shade(g, (x, y, z, c) => { const n = Math.sin(x * 23 + z * 17) * Math.sin(y * 9 + x * 5); if (n > .15) c.lerp(new THREE.Color(0x6f9080), Math.min(.55, (n - .15) * .9)); c.multiplyScalar(.82 + .22 * Math.min(1, y / 1.7)); });
  const dot = (q, hex, x = 0, y = 0, z = 0) => paint(new THREE.SphereGeometry(q, 8, 6), hex, x, y, z);
  function woman(id, scale = 1) {
    const M = [], b = (...a) => M.push(...a.flat(3)), seg = far ? 7 : 30, H = BRONZE, prof = far ? [[0, .31], [.6, .22], [1.02, .15], [1.32, .19], [1.46, .06]] : [[0, .33], [.05, .34], [.25, .28], [.5, .235], [.72, .215], [.88, .2], [1.0, .15], [1.05, .146], [1.16, .17], [1.27, .182], [1.36, .165], [1.42, .1], [1.46, .058], [1.52, .054]];
    b(k.skin(prof.map(([y, r], i) => Array.from({ length: seg }, (_, j) => { const t = -j / seg * Math.PI * 2, d = far ? 0 : Math.max(0, 1 - y / 1.02), q = r * (1 + d * (.15 * Math.sin(t * 7 + y * 2.6) + .07 * Math.sin(t * 12 - y * 4)) + (y < 1.02 && y > .9 ? .02 * Math.sin(t * 15) : 0)), bust = !far && y > 1.1 && y < 1.34 && Math.sin(t) > .2 ? .028 * Math.max(0, Math.cos(t * 2 + Math.PI) + .3) : 0; return [Math.cos(t) * q * (y > 1.1 ? 1.1 : 1), y, Math.sin(t) * (q * .78 + bust)]; })), H, { closeU: true }));
    if (far) { b(oct([[0, 1.46], [.1, 1.56], [.1, 1.65], [0, 1.74]], H, 0, 0, 0, 6)); } else {
      b(put(k.ball(.1, H), { at: [0, 1.59, .022], scale: [.78, 1.12, .88] }), put(k.ball(.1, H), { at: [0, 1.632, -.022], scale: [1.0, .98, 1.04] }), dot(.052, H, 0, 1.6, -.135), box(.017, .036, .024, H, 0, 1.585, .108), box(.1, .012, .02, H, 0, 1.612, .098), box(.036, .01, .014, H, 0, 1.548, .1), dot(.075, H, -.17, 1.33, 0), dot(.075, H, .17, 1.33, 0)); // hair in a knot, a fillet round it
      b(k.tube([[-.16, 1.36, .05], [-.05, 1.2, .16], [.08, 1.04, .15], [.17, .9, .08], [.2, .6, .1], [.23, .3, .14]], .032, H, 14, 5), k.tube([[.15, 1.38, -.02], [.2, 1.2, -.12], [.17, .8, -.17], [.2, .3, -.22]], .04, H, 10, 5)); // the end of a cloak across the body
      for (const s of [-1, 1]) b(put(dot(.05, H), { at: [s * .1, .03, .3], scale: [.8, .7, 1.7] }));
    }
    const arm = (s, elbow, hand) => { const sh = [s * .185, 1.345, 0]; if (far) b(bar(sh, elbow, .05, H, 4), bar(elbow, hand, .042, H, 4)); else b(k.body([{ at: sh, r: .06 }, { at: mix(sh, elbow, .5), r: .062 }, { at: elbow, r: .046 }, { at: mix(elbow, hand, .4), r: .043 }, { at: hand, r: .028 }], H, 8), dot(.042, H, ...hand)); };
    const rodd = (p, q, r, n = 6) => b(k.rod(p, q, r, H, r, n));
    if (id === 'agriculture') { arm(-1, [-.33, 1.1, .03], [-.27, 1.02, .24]); arm(1, [.33, 1.12, -.02], [.3, 1.38, .12]);
      b(at(oct([[.13, .55], [.08, .92], [.06, 1.02], [.1, 1.16], [.17, 1.4], [.1, 1.5], [0, 1.52]], H, 0, 0, 0, 9), -.24, 0, .24)); if (!far) for (let i = 0; i < 9; i++) { const t = i * .7; rodd([-.24 + Math.cos(t) * .05, 1.05, .24 + Math.sin(t) * .05], [-.24 + Math.cos(t) * .19, 1.5, .24 + Math.sin(t) * .19], .014, 4); }
      rodd([.36, .02, .1], [.27, 1.95, .0], .018); const Q = []; for (let i = 0; i < 6; i++) { const f = i / 6, g = (i + 1) / 6, y = t => 1.93 + Math.sin(t * 2.2) * .14, w = t => .1 * (1 - t * .85); Q.push([[.27 - f * .95, y(f) - w(f), -.02], [.27 - f * .95, y(f), -.02], [.27 - g * .95, y(g), -.02], [.27 - g * .95, y(g) - w(g), -.02]], [[.27 - g * .95, y(g) - w(g), -.045], [.27 - g * .95, y(g), -.045], [.27 - f * .95, y(f), -.045], [.27 - f * .95, y(f) - w(f), -.045]]); } b(quads(Q.map(q => q[0][2] === -.02 ? [q[1], q[0], q[3], q[2]] : q.slice().reverse()), H)); // the scythe curves behind her head
    } else if (id === 'architecture') { arm(-1, [-.32, 1.08, .05], [-.13, 1.02, .3]); arm(1, [.32, 1.08, .05], [.15, 1.0, .3]); // St Paul's in her hands
      b(box(.2, .12, .44, H, 0, 1.12, .32), box(.4, .1, .13, H, 0, 1.11, .3), oct([[.085, 1.17], [.085, 1.27], [.094, 1.28], [.094, 1.3], [.08, 1.31], [.07, 1.37], [.04, 1.415], [.02, 1.43], [.02, 1.47], [0, 1.51]], H, 0, 0, .3, 10)); for (const s of [-1, 1]) b(oct([[.032, 1.17], [.032, 1.27], [.018, 1.29], [.018, 1.32], [0, 1.36]], H, s * .075, 0, .51, 6)); b(put(plate([[-.09, 0], [.09, 0], [0, .05]], .04, H), { at: [0, 1.18, .53] }));
    } else if (id === 'engineering') { arm(-1, [-.31, 1.06, .02], [-.33, .8, .16]); arm(1, [.33, 1.1, .06], [.17, 1.08, .3]);
      rodd([-.33, .5, .2], [-.33, .92, .16], .018); b(box(.1, .1, .2, H, -.33, .5, .2)); b(box(.3, .05, .2, H, .14, 1.13, .32), put(k.cyl(.045, .045, .17, H, 8, 0, 0, 0, 0, 0, Math.PI / 2), { at: [.08, 1.2, .32] }), oct([[.02, 1.15], [.02, 1.36], [.032, 1.38]], H, .04, 0, .32, 6), put(k.torus(.1, .016, H), { at: [.22, 1.25, .37], scale: .95 }), box(.17, .015, .015, H, .22, 1.25, .37), box(.015, .17, .015, H, .22, 1.25, .37)); // mallet, model steam engine
      b(box(.22, .14, .18, H, .42, .07, .12), box(.12, .16, .12, H, .42, .2, .12), box(.36, .12, .18, H, .42, .33, .12), oct([[.07, 0], [0, .2]], H, 0, 0, 0, 6).rotateZ(-Math.PI / 2).translate(.6, .34, .12)); // anvil
    } else if (id === 'pottery') { arm(-1, [-.33, 1.1, .04], [-.12, 1.2, .25]); arm(1, [.33, 1.05, .05], [.1, .9, .3]); b(oct([[.0, .84], [.055, .85], [.04, .88], [.1, .98], [.135, 1.1], [.115, 1.2], [.05, 1.27], [.045, 1.35], [.075, 1.38], [.0, 1.38]], H, 0, 0, .3, far ? 6 : 14)); if (!far) for (const s of [-1, 1]) b(k.tube([[s * .05, 1.34, .3], [s * .13, 1.33, .3], [s * .13, 1.2, .3], [s * .11, 1.16, .3]], .013, H, 7, 4));
    } else if (id === 'science') { arm(-1, [-.33, 1.1, .03], [-.12, 1.12, .27]); arm(1, [.34, 1.1, .06], [.2, 1.2, .3]); b(put(k.ball(.13, H), { at: [.06, 1.27, .33] })); if (!far) b(put(k.torus(.16, .012, H), { at: [.06, 1.27, .33], rot: [1.2, .3, 0] }), put(k.torus(.16, .012, H), { at: [.06, 1.27, .33], rot: [0, .5, .3] }));
    } else if (id === 'arts') { arm(-1, [-.35, 1.13, .04], [-.32, 1.36, .22]); arm(1, [.33, 1.06, .05], [.22, 1.0, .28]); b(put(plate([[-.2, -.1], [-.05, -.15], [.15, -.1], [.21, .04], [.1, .14], [.02, .07], [-.1, .13], [-.22, .06]], .025, H), { at: [.2, 1.06, .34], rot: [-.5, .3, .2] })); for (const y of [0]) b(box(.1, .03, .1, H, -.32, 1.42, .24), oct([[.045, 1.43], [.03, 1.55], [.045, 1.63], [.015, 1.67], [.03, 1.71], [0, 1.76]], H, -.32, 0, .24, 7)); if (!far) rodd([.24, .98, .34], [.36, 1.26, .36], .008, 4);
    } else if (id === 'government') { arm(-1, [-.33, 1.07, .04], [-.14, .98, .28]); arm(1, [.33, 1.07, .04], [.16, 1.2, .3]); b(put([box(.3, .4, .035, H, 0, 0, .05), box(.3, .4, .035, H, 0, 0, -.05), box(.27, .37, .09, H, .01, 0, 0), box(.03, .4, .12, H, -.15, 0, 0)], { at: [.02, 1.1, .28], rot: [-.25, 0, .08] }));
    } else { arm(-1, [-.33, 1.05, .05], [-.05, .98, .28]); arm(1, [.36, 1.05, .1], [.38, .84, .24]); // a child in one arm, another at her side
      const kid = (o, r) => b(put([k.skin([[0, .13], [.3, .12], [.52, .1], [.66, .12], [.76, .04]].map(([y, q]) => Array.from({ length: far ? 6 : 12 }, (_, j) => { const t = -j / (far ? 6 : 12) * 6.28319; return [Math.cos(t) * q * (1 + .06 * Math.sin(t * 5)), y, Math.sin(t) * q * .8]; })), H, { closeU: true }), dot(.09, H, 0, .84, .01), ...[-1, 1].map(s => bar([s * .11, .68, 0], [s * .1, .42, .1], .03, H, 5))], { at: o, rot: r })); kid([.4, 0, .16], [0, -.25, 0]); if (!far) b(put([dot(.085, H, 0, .2, 0), dot(.08, H, 0, .08, 0), dot(.068, H, 0, .335, 0), bar([.05, .22, .03], [.1, .32, .12], .022, H, 5), bar([0, .04, .05], [.05, -.12, .14], .035, H, 5)], { at: [-.14, 1.0, .24], rot: [0, .2, -.25] })); }
    return put(M, { scale }).map(bronze);
  }

  // ---------- piers: granite, coming to a blunt point, with a plinth and a shallow niche for each statue
  const WHO = { 1: ['agriculture', 'architecture', 'engineering', 'pottery'], '-1': ['science', 'arts', 'government', 'education'] };
  const lineV = (s, i) => s > 0 ? (WEST[i][3] + WEST[i + 1][1]) / 2 : (EAST[i][1] + EAST[i + 1][3]) / 2;
  PIER.forEach((u, i) => {
    const h = 2.42, side = (s, o) => { const v = lineV(s, i), e = NOSE[s][i]; return [[-h - o, 0], [-h * .98 - o, .45 * e], [-h * .8 - o, .76 * e], [-1.2 - o, e + .38 + o], [1.2 + o, e + .38 + o], [h * .8 + o, .76 * e], [h * .98 + o, .45 * e], [h + o, 0]].map(([a, b]) => [u + a, v + s * b]); }, all = o => [...side(1, o), ...side(-1, o).reverse()];
    add('stone', tide(prism(all(.5), -7, -4.9, GRAN3)), tide(prism(all(.12), -5, -3.75, GRAN)), prism(all(0), -3.8, -.72, GRAN), prism(all(.2), -.74, -.5, GRAN2), prism(all(.1), -.52, -.03, GRAN)); if (!far) add('stone', prism(all(.24), -3.95, -3.72, GRAN2), prism(all(.36), -5.0, -4.8, GRAN2));
    for (const s of [1, -1]) {
      const v = lineV(s, i), tip = v + s * (NOSE[s][i] + .38), ring2 = (o, w) => { const A = side(s, o), B = side(s, o - w).reverse(), ex = q => [q[0], q[1] - s * .42]; return [ex(A[0]), ...A, ex(A[7]), ex(B[0]), ...B, ex(B[7])]; };
      add('stone', prism(ring2(0, .72), -.04, 1.12, GRAN), prism(ring2(.1, .92), 1.1, 1.32, GRAN2)); if (!far) add('stone', prism(ring2(.05, .82), 0, .2, GRAN3));
      // plinth, niche
      const S0 = [], z = b => tip + s * b, bx = (w, y0, y1, a, b, hex, x = 0) => S0.push(box(w, y1 - y0, Math.abs(b - a), hex, u + x, (y0 + y1) / 2, z((a + b) / 2)));
      bx(2.9, -7, -4.75, -.6, 2.5, GRAN3); bx(2.4, -4.8, -4.05, -.6, 2.2, GRAN); bx(2.6, -4.08, -3.88, -.6, 2.3, GRAN2); for (const x of [-1.22, 1.22]) { bx(.36, -3.9, -.5, -.4, .62, GRAN2, x); if (!far) bx(.46, -.72, -.5, -.4, .72, GRAN2, x); } bx(2.8, -.5, -.18, -.4, .85, GRAN2); if (!far) { bx(2.5, -.18, -.02, -.4, .6, GRAN); S0.push(box(2.06, 3.2, .04, GRAN3, u, -2.2, z(.02)), box(1.0, .3, .06, GRAN2, u, -4.42, z(2.22))); }
      add('stone', S0.map(tide)); const st = woman(WHO[s][i], 1.92); add('metal', put(st, { at: [u, -3.88, z(1.18)], rot: [0, s > 0 ? 0 : Math.PI, 0] }), box(2.05, .1, 1.3, BRONZE, u, -3.85, z(1.2)));
      lamp(u, z(-.78));
    }
  });
  function lamp(u, v) { // a painted post with two lanterns
    add('stone', box(.86, .1, .86, GRAN2, u, 1.36, v)); if (far) { add('paint', oct([[.16, 1.4], [.07, 5.2]], RED, u, 0, v, 4), box(1.5, .07, .07, OR, u, 4.7, v)); for (const s of [-.72, .72]) add('glow', oct([[.12, 4.72], [.22, 5.2], [0, 5.5]], LAMP, u + s, 0, v, 4)); return; }
    add('paint', oct([[.32, 1.4], [.32, 1.54], [.24, 1.62], [.22, 2.3], [.27, 2.36], [.27, 2.46], [.13, 2.62], [.085, 4.5], [.13, 4.58], [.13, 4.7], [.07, 4.78], [.05, 5.35], [.09, 5.42], [0, 5.62]], RED, u, 0, v), oct([[.275, 2.37], [.29, 2.41], [.275, 2.45]], OR, u, 0, v), oct([[.135, 4.6], [.15, 4.64], [.135, 4.68]], OR, u, 0, v));
    for (const s of [-1, 1]) { add('paint', k.tube([[u + s * .06, 4.1, v], [u + s * .4, 4.2, v], [u + s * .7, 4.45, v], [u + s * .72, 4.72, v]], .032, RED, 8, 5), bar([u + s * .08, 4.62, v], [u + s * .7, 4.62, v], .02, OR, 5), oct([[.05, 4.68], [.14, 4.78]], BLUE, u + s * .72, 0, v, 6), oct([[.23, 5.24], [.28, 5.29], [.12, 5.46], [.05, 5.52], [0, 5.66]], BLUE, u + s * .72, 0, v, 6)); add('glow', oct([[.13, 4.78], [.225, 5.25]], LAMP, u + s * .72, 0, v, 6)); }
  }
  // ends of the bridge
  for (const [u, v] of [[-146.4, 7.9], [87.8, 7.5], [77.6, -17.95]]) { add('stone', tide(box(1.7, 8.2, 1.8, GRAN, u, -2.95, v)), box(1.95, .24, 2.05, GRAN2, u, 1.24, v), box(1.9, .3, 2.0, GRAN3, u, .14, v)); lamp(u, v); }
  for (const s in S) put(S[s], { rot: [0, TURN, 0] });
  return { parts: S, extra };
}
