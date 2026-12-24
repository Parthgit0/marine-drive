// Westminster Bridge: seven shallow iron arches between granite cutwater piers, pierced green parapets, triple lanterns.
// Built side by side: every piece is modelled facing +z (outward, over the river) along x, then laid on the map's own
// parapet line. The lines and pier gaps below are the ones the game's ground uses, so the ironwork wraps the plain wall there.
// OPEN: set true if the game stops drawing its own stone parapet here; the trefoils are then real holes and throw real shadows.
const OPEN = false;
const SOUTH = [[-116.91, 2.45, -87.35, 3.75], [-83.81, 3.91, -52.18, 5.3], [-48.65, 5.46, -14.23, 6.97], [-10.76, 7.12, 25.4, 8.71], [29.2, 8.88, 63.68, 10.4], [67.3, 10.56, 98.61, 11.93], [101.86, 12.08, 130.23, 13.36]];
const NORTH = [[133.22, -12.77, 102.91, -14.09], [99.89, -14.22, 68.23, -15.59], [64.98, -15.73, 30.24, -17.23], [26.88, -17.37, -9.17, -18.93], [-12.74, -19.09, -47.26, -20.58], [-50.79, -20.74, -82.54, -22.11], [-85.76, -22.25, -115.61, -23.6]];
// how far the map's pier noses stand out from the parapet line
const NOSE = [[2.24, 2.43, 2.62, 3.13, 3.2, 2.8], [2.15, 2.15, 2.35, 2.3, 2.25, 2.5]];
export const meta = {
  id: 'westminster_bridge', name: 'Westminster Bridge',
  about: 'Its green matches the benches of the House of Commons. Upstream, Lambeth Bridge wears red for the Lords.',
  kind: 'landmark',
  at: [51.5008, -0.1219],
};
const G = 0x54795a, G2 = 0x6d926f, G3 = 0x436549, GD = 0x304b39, DARK = 0x131c18, GRAN = 0x96928a, GRAN2 = 0xa6a298, GRAN3 = 0x827f77, AU = 0xd2a540, RED = 0x9a2b2a, LAMP = 0xffe2b0;

export function build(k, detail) {
  const { THREE, box, lathe, plate, put, copy, prism, paint, shade, merge, tube } = k, far = detail > 0, out = {};
  const add = (s, ...g) => (out[s] ??= []).push(...g.flat(4).filter(Boolean));
  const tris = (T, hex) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.computeVertexNormals(); return paint(g, hex); };
  const quads = (Q, hex) => { const T = []; for (const [a, b, c, d] of Q) T.push(...a, ...b, ...c, ...a, ...c, ...d); return tris(T, hex); };
  const ext = (prof, L, hex, x = 0) => put(plate(prof.map(([w, y]) => [-w, y]), L, hex), { at: [x, 0, 0], rot: [0, Math.PI / 2, 0] }); // section [outward, up] run along x
  const oct = (pts, hex, x = 0, y = 0, z = 0, n = 8) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n).toNonIndexed(); g.rotateY(Math.PI / 8); g.computeVertexNormals(); return paint(g, hex, x, y, z); };
  /** Outline of an n-lobed foil that reaches R, first lobe upright (or turned by a0), counter-clockwise. */
  const foil = (n, R, seg, x = 0, y = 0, a0 = Math.PI / 2) => { const r = R * (n === 3 ? .47 : .42), d = R - r, h = Math.PI / n, c = d * Math.cos(h) + Math.sqrt(r * r - (d * Math.sin(h)) ** 2), e = Math.atan2(c * Math.sin(h), c * Math.cos(h) - d), p = []; for (let i = 0; i < n; i++) { const a = a0 + i * 2 * h; for (let j = 0; j < seg; j++) { const b = a - e + j / seg * 2 * e; p.push([x + Math.cos(a) * d + Math.cos(b) * r, y + Math.sin(a) * d + Math.sin(b) * r]); } } return p; };
  const ring = (n, r, x = 0, y = 0, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  const tide = g => shade(g, (x, y, z, c) => { if (y < -4.2) c.multiply(new THREE.Color(.5, .56, .42)); else if (y < -3.3) c.multiplyScalar(.8); });

  // ---------- one parapet panel pierced by a trefoil. Written once as triangles, then stamped along the run
  const Y0 = .22, Y1 = .97, YC = .575;
  /** Triangles of a pierced sheet: front at z = zf and the walls of its holes back to zb. No back, no outer edge: both stay hidden. */
  function pierced(outer, holes, zf, zb, sink) {
    const T = [], v2 = r => r.map(p => new THREE.Vector2(...p)), O = v2(outer), H = holes.map(h => v2(h)), all = [...O, ...H.flat()];
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(O, H)) { const A = all[a], B = all[b], C = all[c], up = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) > 0; for (const q of up ? [A, B, C] : [A, C, B]) T.push(q.x, q.y, zf); }
    holes.forEach((h, m) => { const n = h.length, q = (a, za, b, zb) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; T.push(...a[i], za, ...b[j], zb, ...b[i], zb, ...a[i], za, ...a[j], za, ...b[j], zb); } }; if (sink) { q(h, zf, sink[m], zf - .045); q(sink[m], zf - .045, sink[m], zb); } else q(h, zf, h, zb); });
    return T;
  }
  function panel(p, seg, face, dish) { // p: pitch; the face stands at z = face
    const y = YC - .015, sq = [[-p / 2, Y0], [p / 2, Y0], [p / 2, Y1], [-p / 2, Y1]], hole = foil(3, .272, seg, 0, y); return dish ? pierced(sq, [ring(seg * 3, .33, 0, YC, Math.PI / 6)], face, .185, [hole]) : pierced(sq, [hole], face, .185);
  }
  const stamp = (T, n, p, x0, hex, dish = 0) => { const A = new Float32Array(T.length * n); for (let i = 0; i < n; i++) for (let j = 0; j < T.length; j += 3) { const o = i * T.length + j; A[o] = T[j] + x0 + (i + .5) * p; A[o + 1] = T[j + 1]; A[o + 2] = T[j + 2]; } const g = tris(A, hex); if (dish) { const N = g.attributes.normal, P = T.length / 3, from = P - dish * 12; for (let i = 0; i < n; i++) for (let j = from; j < from + dish * 6; j++) { const a = Math.atan2(T[j * 3 + 1] - YC, T[j * 3]), q = 1 / Math.hypot(1, .75); N.setXYZ(i * P + j, -Math.cos(a) * .75 * q, -Math.sin(a) * .75 * q, q); } } return g; };
  const drawBand = (c, w, h) => { // one casting seen from the river: the river side is never closer than a few metres
    const css = x => '#' + x.toString(16).padStart(6, '0'), S = h / (Y1 - Y0), X = w / 2, Y = h - (YC - Y0) * S, path = (R, dx = 0, dy = 0) => { c.beginPath(); foil(3, R, 16).forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X + x * w / .94 + dx, Y - y * S + dy)); c.closePath(); };
    c.fillStyle = css(G); c.fillRect(0, 0, w, h); c.lineWidth = w * .03; for (const [q, dy] of [[GD, -3], [G2, 3], [G3, 0]]) { c.strokeStyle = css(q); c.beginPath(); c.ellipse(X, Y + dy, .345 * w / .94, .345 * S, 0, 0, 7); c.stroke(); }
    c.fillStyle = css(G2); path(.29, 0, 4); c.fill(); c.fillStyle = css(GD); path(.29, 0, -3); c.fill(); c.fillStyle = css(DARK); path(.27); c.fill(); c.fillStyle = css(GD); c.fillRect(0, 0, w, h * .035); c.fillStyle = css(G3); c.fillRect(0, 0, w * .008, h); c.fillRect(w * .992, 0, w * .008, h);
  };
  const half = Math.PI, turn = g => put(g, { rot: [0, half, 0] });
  /** Parapet from x0 to x1, both faces. The core wall of the map (0.44 wide, 1.08 high) stays hidden inside. */
  function parapet(x0, x1) {
    const L = x1 - x0, c = (x0 + x1) / 2, o = [];
    o.push(ext([[-.3, .97], [-.37, 1.03], [-.37, 1.13], [-.24, 1.21], [.24, 1.21], [.37, 1.13], [.37, 1.03], [.3, .97]], L, G2, c));
    if (far) { o.push(box(L, .75, .56, G3, c, .6, 0), box(L, .3, .7, G, c, .1, 0)); add('paint', o); return; }
    o.push(ext([[-.4, -.05], [-.4, .15], [-.31, .22], [-.2, .22], [-.2, -.05]], L, G, c), ext([[.2, 0], [.2, .22], [.31, .22], [.36, .16], [.36, 0]], L, G, c));
    const n = Math.max(1, Math.round(L / .94)), p = L / n; o.push(turn(stamp(panel(p, 5, .3, true), n, p, -x1, G, 15)));
    if (OPEN) o.push(stamp(panel(p, 3, .3, false), n, p, x0, G)); else { const g = k.card(L, Y1 - Y0, c, (Y0 + Y1) / 2, .3), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * n); add('band', g); }
    for (let i = 3; i < n - 1; i += 3) o.push(box(.09, .76, .05, G2, x0 + i * p, .595, -.315)); // cover strips where castings meet
    if (!OPEN) add('matte', quads([[[x1, .2, -.19], [x0, .2, -.19], [x0, .98, -.19], [x1, .98, -.19]]], DARK));
    add('paint', o);
  }

  // ---------- one iron arch between x = -a and a, with its tracery
  const SPR = -4.75, CROWN = -1.72, BAND = .4;
  const curve = (a, x) => SPR + (CROWN - SPR) * Math.pow(Math.max(0, 1 - (x / a) ** 2), .58);
  const xs = (a, n) => Array.from({ length: n + 1 }, (_, i) => -Math.cos(i / n * Math.PI) * a * .5 - Math.cos(i / n * Math.PI) * a * .5); // closer steps at the springing
  function arch(L) {
    const a = L / 2 - .1, X = xs(a, far ? 12 : 18), lo = x => curve(a, x), hi = x => curve(a, x) + BAND + .5 * Math.pow(Math.abs(x / a), 6), Q = [], Q2 = [], R = [];
    for (let i = 0; i < X.length - 1; i++) { const x = X[i], v = X[i + 1], b = lo(x), c = lo(v), t = hi(x), u = hi(v), m = b + (t - b) * .55, n = c + (u - c) * .55;
      Q.push([[x, b, .5], [v, c, .5], [v, n, .5], [x, m, .5]], [[x, b, -.3], [v, c, -.3], [v, c, .5], [x, b, .5]], [[x, m, .5], [v, n, .5], [v, n, .43], [x, m, .43]]); Q2.push([[x, m, .43], [v, n, .43], [v, u, .43], [x, t, .43]], [[x, t, .43], [v, u, .43], [v, u, .3], [x, t, .3]]);
      R.push([[v, c, -.3], [x, b, -.3], [x, -1.45, -.3], [v, -1.45, -.3]]); }
    add('paint', quads(Q, G2), quads(Q2, G), quads(R, GD));
    add('paint', quads([[[a + .4, -1.5, -.19], [-a - .4, -1.5, -.19], [-a - .4, .2, -.19], [a + .4, .2, -.19]]], GD));
    add('paint', ext([[.17, .03], [.42, .03], [.68, -.05], [.68, -.19], [.54, -.29], [.5, -.46], [.4, -.6], [.17, -.6]], L + .7, G2));
    const top = -.58, poly = [...X.map(x => [x, hi(x) - .08]), [a, top], [-a, top]].filter((p, i, A) => i >= A.length - 2 || p[1] < top - .02);
    // roundels packed between arch and cornice, large by the pier and dwindling to the crown
    const C = []; let x = a - .3; while (x > 1.2 && C.length < 9) { let r = 1.4; for (; r > .1; r -= .02) { const cx = x - r, cy = top - .1 - r; let ok = true; for (const q of ring(24, r + .1, cx, cy)) if (q[1] < hi(q[0])) { ok = false; break; } if (ok) break; } if (r < .16) break; C.push([x - r, top - .1 - r, r]); x -= r * 2 + .14; }
    const all = C.flatMap(([cx, cy, r]) => [[cx, cy, r], [-cx, cy, r]]); 
    if (far) { add('paint', plate(poly, .2, G).translate(0, 0, .3)); add('matte', all.filter(c => c[2] > .3).map(([cx, cy, r]) => tris(pierced(ring(6, r * .8, cx, cy), [], .41, 0), DARK))); return; }
    add('paint', tris(pierced(poly, all.map(([cx, cy, r]) => r > .5 ? ring(18, r, cx, cy) : foil(4, r, r > .3 ? 4 : 3, cx, cy, 0)), .4, .2), G));
    const back = new THREE.ShapeGeometry(new THREE.Shape(poly.map(p => new THREE.Vector2(...p)))); add('matte', paint(back, DARK, 0, 0, .185));
    for (const [cx, cy, r] of all) {
      if (r <= .5) continue; add('paint', tris(pierced(ring(18, r * 1.01, cx, cy), [foil(4, r * .88, 5, cx, cy, Math.PI / 4)], .325, .185), G2));
      const w = r * .42, sh = m => [[0, -1.15], [.55, -.72], [.88, -.1], [.92, .9], [-.92, .9], [-.88, -.1], [-.55, -.72]].map(([p, q]) => [cx + p * w * m, cy + q * w * m]), bar = (x0, y0, x1, y1) => [[cx + x0 * w, cy + y0 * w, .4], [cx + x1 * w, cy + y0 * w, .4], [cx + x1 * w, cy + y1 * w, .4], [cx + x0 * w, cy + y1 * w, .4]];
      add('gold', plate(sh(1), .18, AU).translate(0, 0, .29), quads([...[-.38, 0, .38].map(i => bar(i - .05, -.45, i + .05, .5)), ...[-.25, .1, .42].map(i => bar(-.5, i - .045, .5, i + .045))], AU)); add('paint', tris(pierced(sh(.84), [], .39, 0), RED)); // a gilded portcullis
    }
    // small bosses along the plain strip over the crown
    const e = x - .1, n = Math.floor(e * 2 / .8), B = []; if (n > 0) for (let i = 0; i <= n; i++) { const bx = -e + i * e * 2 / n, m = (top + hi(bx)) / 2; if (hi(bx) < top - .3) B.push([[bx, m - .09, .41], [bx + .09, m, .41], [bx, m + .09, .41], [bx - .09, m, .41]]); }
    if (B.length) add('gold', quads(B, AU));
  }

  // ---------- granite: a cutwater in the tide, an octagonal bay above it, and a block for the lamp
  
  const loftRing = (A, ya, B, yb, hex) => quads(A.map((p, i) => { const j = (i + 1) % A.length; return [[p[0], ya, p[1]], [B[i][0], yb, B[i][1]], [B[j][0], yb, B[j][1]], [A[j][0], ya, A[j][1]]]; }), hex);
  function pier(W, D) { // half width, and how far the bay stands out
    const zc = .92 + (D - 2.68) * .55, bay = o => [[W + o, -.4 - o], [W + o, zc + o * .5], [.86 + o * .5, D + o], [-.86 - o * .5, D + o], [-W - o, zc + o * .5], [-W - o, -.4 - o]];
    const cut = [[W + .2, -.5], [W + .2, zc + .3], [.3, D + 1.4], [-.3, D + 1.4], [-W - .2, zc + .3], [-W - .2, -.5]], cut2 = cut.map(([x, z]) => [x * 1.09, z * (z > 0 ? 1.05 : 1)]);
    add('stone', tide(prism(cut, -6.6, -2.75, GRAN3)), tide(prism(cut2, -6.6, -4.75, GRAN3)), prism(cut2, -2.95, -2.7, GRAN2), loftRing(cut2, -2.7, bay(.02), -1.75, GRAN), prism(bay(0), -1.76, 1.12, GRAN));
    add('stone', prism(bay(.14), -.62, -.3, GRAN2), prism(bay(.07), -.3, -.16, GRAN2), prism(bay(.12), 1.05, 1.17, GRAN2), prism(bay(.2), 1.17, 1.33, GRAN2), loftRing(bay(.2), 1.33, bay(-.35), 1.47, GRAN2), prism(bay(-.35), 1.3, 1.47, GRAN2));
    if (far) return;
    add('stone', prism(bay(.09), .05, .3, GRAN3)); // plinth on the pavement and round the outside
    // sunk panels on the pavement side and on the outer faces
    const f = (w, h, x, y, z, ry) => { const g = [plate([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], .06, GRAN2, [[[-w / 2 + .1, .1], [w / 2 - .1, .1], [w / 2 - .1, h - .1], [-w / 2 + .1, h - .1]]])]; return put(g, { at: [x, y, z], rot: [0, ry, 0] }); };
    for (const x of [-1.05, 1.05]) add('stone', f(1.7, .62, x, .37, -.41, Math.PI)); add('stone', f(1.36, .62, 0, .37, D + .01, 0)); for (const s of [-1, 1]) add('stone', f(Math.hypot(W - .86, D - zc) - .4, .62, s * (W + .87) / 2, .37, (D + zc) / 2 + .01, s * Math.atan2(D - zc, W - .86)));
    // an iron shield on the nose
    const sh = [[0, -.52], [.26, -.32], [.4, -.02], [.42, .42], [-.42, .42], [-.4, -.02], [-.26, -.32]]; add('gold', plate(sh, .1, AU).translate(0, -1.12, D + .04)); add('paint', plate(sh.map(([p, q]) => [p * .84, q * .84 + .01]), .04, RED).translate(0, -1.12, D + .09)); add('gold', box(.72, .09, .03, AU, 0, -1.02, D + .11), box(.09, .8, .03, AU, 0, -1.1, D + .11));
  }

  // ---------- the lamp standard: a central lantern held high and two on scrolled arms, in line with the parapet
  const lamp = {}, la = (s, ...g) => (lamp[s] ??= []).push(...g.flat(3).filter(Boolean));
  function lantern(x, y, s) {
    const at = (r, h) => [r * s, h * s];
    if (far) { la('glow', oct([at(.15, .08), at(.24, .62)], LAMP, x, y)); la('paint', oct([at(.3, .6), at(.02, .95)], G3, x, y)); return; }
    la('paint', oct([at(.03, -.08), at(.15, .0), at(.175, .085)], G2, x, y));
    la('glow', oct([at(.145, .08), at(.235, .6)], LAMP, x, y));
    const T = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28319 + .3927, ca = Math.cos(a), sa = Math.sin(a), h = .016, P = (r, yy, o) => [x + (ca * r - sa * o) * s, y + yy * s, (sa * r + ca * o) * s]; const lo = [P(.146, .08, h), P(.172, .08, 0), P(.146, .08, -h)], up = [P(.236, .61, h), P(.262, .61, 0), P(.236, .61, -h)]; T.push([lo[1], lo[0], up[0], up[1]], [lo[2], lo[1], up[1], up[2]]); } la('paint', quads(T, G3));
    la('paint', oct([at(.235, .59), at(.29, .66), at(.19, .75), at(.1, .89), at(.07, .97)], G, x, y));
    la('gold', oct([at(.272, .635), at(.3, .668)], AU, x, y), oct([at(.03, .96), at(.055, 1.01), at(.002, 1.22)], AU, x, y, 0, 4));
  }
  lantern(0, 3.02, 1.12); for (const s of [-1, 1]) lantern(s * .74, 2.42, .96);
  if (far) la('paint', oct([[.3, 0], [.26, .7], [.09, .95], [.06, 3.05]], G), box(1.4, .07, .07, G, 0, 2.3, 0));
  else {
    la('paint', oct([[.36, 0], [.36, .1], [.3, .17], [.27, .2], [.25, .62], [.31, .68], [.31, .76], [.2, .84], [.15, .98]], G), oct([[.15, .98], [.115, 1.15], [.085, 2.0], [.13, 2.08], [.13, 2.18], [.075, 2.28], [.06, 2.95]], G2));
    la('gold', oct([[.17, .93], [.185, .965], [.16, 1.0]], AU), oct([[.1, 1.42], [.125, 1.46], [.1, 1.5]], AU), oct([[.135, 2.09], [.155, 2.13], [.135, 2.17]], AU));
    for (const s of [-1, 1]) la('paint', tube([[s * .08, 1.72, 0], [s * .3, 1.66, 0], [s * .52, 1.86, 0], [s * .72, 2.1, 0], [s * .74, 2.36, 0]], .036, G2, 8, 4), tube([[s * .1, 2.13, 0], [s * .34, 2.22, 0], [s * .5, 2.08, 0], [s * .42, 1.94, 0], [s * .33, 2.03, 0]], .024, G2, 7, 3)), la('gold', paint(new THREE.OctahedronGeometry(.05, 0), AU, s * .35, 2.04, 0), paint(new THREE.OctahedronGeometry(.055, 0), AU, s * .56, 1.88, 0));
    for (let i = 0; i < 4; i++) la('gold', put(plate([[0, -.14], [.09, 0], [0, .14], [-.09, 0]], .03, AU), { at: [Math.sin(i * Math.PI / 2) * .245, .42, Math.cos(i * Math.PI / 2) * .245], rot: [0, i * Math.PI / 2, 0] }));
  }
  for (const s in lamp) lamp[s] = merge(lamp[s]);
  const light = (x, y, z) => { for (const s in lamp) add(s, lamp[s].clone().translate(x, y, z)); };

  // ---------- lay both sides
  const slots = {}; const lay = (A, yaw) => { for (const s in out) { (slots[s] ??= []).push(...put(out[s], { at: [A[0], 0, A[1]], rot: [0, yaw, 0] })); delete out[s]; } };
  for (const side of [SOUTH, NORTH]) side.forEach(([ax, az, bx, bz], i) => {
    const L = Math.hypot(bx - ax, bz - az), yaw = -Math.atan2(bz - az, bx - ax), mid = [(ax + bx) / 2, (az + bz) / 2];
    parapet(-L / 2 - .1, -.5); parapet(.5, L / 2 + .1); arch(L);
    // pedestal in the middle of the span
    add('paint', box(1.04, 1.36, .84, G, 0, .62, 0), box(1.16, .26, .96, G3, 0, .08, 0), box(1.14, .1, .94, G2, 0, 1.27, 0), box(1.02, .12, .82, G2, 0, 1.36, 0)); light(0, 1.42, 0);
    if (!far) for (const s of [0, half]) add('paint', put([plate([[-.42, .28], [.42, .28], [.42, 1.14], [-.42, 1.14]], .05, G2, [foil(4, .33, 5, 0, .71, 0)])], { at: [0, 0, s ? -.44 : .44], rot: [0, s, 0] })), add('gold', put(tris(pierced(foil(4, .15, 3, 0, .71, 0), [], .02, 0), AU), { at: [0, 0, s ? -.43 : .43], rot: [0, s, 0] }));
    // abutment blocks at the ends of the bridge
    for (const [e, on] of [[-1, i === 0], [1, i === 6]]) if (on) { const x = e * (L / 2 + .72); add('stone', tide(box(1.7, 7.7, 1.5, GRAN, x, -2.75, .22)), box(1.94, .3, 1.74, GRAN2, x, -.45, .22), box(1.84, .26, 1.64, GRAN3, x, .17, .22), box(1.96, .16, 1.76, GRAN2, x, 1.18, .22), box(1.7, .16, 1.5, GRAN2, x, 1.34, .22)); light(x, 1.42, .22); }
    lay(mid, yaw);
    if (i < 6) { const [cx, cz] = side[i + 1]; pier(Math.hypot(cx - bx, cz - bz) / 2 + .38, NOSE[side === SOUTH ? 0 : 1][i] + .46); add('stone', oct([[.62, 0], [.62, .16], [.5, .22], [.5, .44], [.42, .5], [0, .5]], GRAN2, 0, 1.45, .95)); light(0, 1.95, .95); lay([(bx + cx) / 2, (bz + cz) / 2], yaw); }
  });
  // under the deck: pier walls right across, and the inner ribs
  const sp = (side, i) => side === 0 ? SOUTH[i] : (([a, b, c, d]) => [c, d, a, b])(NORTH[6 - i]);
  const bar = (a, b, f) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); put(f(L), { at: [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], rot: [0, Math.atan2(b[0] - a[0], b[1] - a[1]), 0] }).forEach(g => (slots[g.slot] ??= []).push(g)); };
  const tag = (s, g) => { g.slot = s; return g; };
  for (let i = 0; i < 6; i++) { const S = sp(0, i), S2 = sp(0, i + 1), N = sp(1, i), N2 = sp(1, i + 1); bar([(N[2] + N2[0]) / 2, (N[3] + N2[1]) / 2], [(S[2] + S2[0]) / 2, (S[3] + S2[1]) / 2], L => [tag('stone', tide(box(3.5, 5.05, L - .4, GRAN3, 0, -4.05, 0)))]); }
  const ribs = far ? 2 : 6; for (let i = 0; i < 7; i++) { const S = sp(0, i), N = sp(1, i); for (let j = 1; j <= ribs; j++) { const t = j / (ribs + 1), p = q => N[q] + (S[q] - N[q]) * t, L = Math.hypot(p(2) - p(0), p(3) - p(1)), a = L / 2 - .1, X = xs(a, 10), Q = []; for (let q = 0; q < 10; q++) { const x = X[q], v = X[q + 1], b = curve(a, x), c = curve(a, v), w = .14; Q.push([[x, b, -w], [v, c, -w], [v, c, w], [x, b, w]], [[x, b, w], [v, c, w], [v, -1.4, w], [x, -1.4, w]], [[v, c, -w], [x, b, -w], [x, -1.4, -w], [v, -1.4, -w]]); } (slots.paint ??= []).push(put(quads(Q, GD), { at: [(p(0) + p(2)) / 2, 0, (p(1) + p(3)) / 2], rot: [0, -Math.atan2(p(3) - p(1), p(2) - p(0)), 0] })); } }
  const extra = []; if (slots.band) { const d = k.decal(merge(slots.band), 256, 256, drawBand, { key: 'westminster-band', rough: .42 }); d.mat.map.wrapS = THREE.RepeatWrapping; extra.push(d); delete slots.band; }
  return { parts: slots, extra };
}
