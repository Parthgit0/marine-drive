// Shakespeare's Globe: a twenty-sided oak and lime plaster playhouse under water reed thatch, open to the sky.
const D2R = Math.PI / 180, CX = 5.55, CZ = -.35, STEP = 18, A0 = 183.75;             // centre and first corner, fitted to the mapped outline
const RW = 16, RI = 11.85, C9 = Math.cos(9 * D2R), S9 = Math.sin(9 * D2R);            // corner radius of the outer wall and of the yard
const LV = [.5, 3.85, 7.2, 9.85], HID = k => k >= 11 && k <= 18;                      // storeys; sides buried in the neighbouring foyer
export const meta = {
  id: 'globe_theatre', name: "Shakespeare's Globe",
  about: 'Opened in 1997, it has the first thatched roof allowed in London since the Great Fire of 1666.',
  kind: 'landmark',
  at: [51.5081, -0.0972],
  replaces: [...Array.from({ length: 54 }, (_, i) => 31241 + i), ...Array.from({ length: 10 }, (_, i) => 31779 + i), 32476, 32477, 34507, 34508, 24587],
  solid: [[[6.6, -20.95], [14.4, -21.05], [14.4, -20.5], [6.6, -20.4]], [[14.4, -20.95], [20.6, -21.05], [20.6, -20.6], [14.4, -20.5]], [[20.6, -21.2], [28.8, -21.3], [28.8, -20.7], [20.6, -20.6]]],
  demo: {},
};

export function build(k, detail) {
  const { THREE, hash, put, box, cyl, plate, prism, lathe, rod, ball } = k, far = detail > 0, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const P = { plain: [], brick: [], paint: [], gold: [], glow: [] }, oak = [], thatch = [], panes = [], extra = [];
  const OAK = 0xc2ae92, DARK = 0x9c876c, LIME = 0xe4dcc9, REED = 0xe6d8bc, IRON = 0x1b1d1f, BRICK = 0x94705a;
  let seed = 0; const rnd = () => hash(++seed, 77);
  const tone = (hex, a = .16) => new THREE.Color(hex).multiplyScalar(1 - a / 2 + rnd() * a).getHex();
  const bag = () => ({ plain: [], brick: [], paint: [], gold: [], glow: [], oak: [], thatch: [], panes: [] });
  const drop = (b, at, ry) => { for (const s in b) { const g = put(b[s].flat(3), { at, rot: [0, ry, 0] }); (s === 'oak' ? oak : s === 'thatch' ? thatch : s === 'panes' ? panes : P[s]).push(...g); } };
  const bayAt = (i, b) => drop(b, [CX, 0, CZ], Math.PI / 2 - (A0 + 9 + STEP * i) * D2R), cornerAt = (i, b) => drop(b, [CX, 0, CZ], Math.PI / 2 - (A0 + STEP * i) * D2R);

  // ---- oak: boxes whose grain runs along their length
  function grain(g, w, h, d, hex) {
    const L = h >= w && h >= d ? 1 : w >= d ? 0 : 2, p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, a = rnd() * 7, b = rnd() * 5, G = (o, i) => [o.getX(i), o.getY(i), o.getZ(i)];
    for (let i = 0; i < p.count; i++) { const q = G(p, i), m = G(n, i).map(Math.abs), f = m[0] > .5 ? 0 : m[1] > .5 ? 1 : 2, e = [0, 1, 2].filter(j => j !== f && j !== L); uv.setXY(i, q[e[0]] / .55 + a, (f === L ? q[e[1] ?? 0] : q[L]) / 2.2 + b); }
    return g;
  }
  const beam = (w, h, d, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const g = grain(box(w, h, d, tone(hex)), w, h, d); return put(g, { at: [x, y, z], rot: [rx, ry, rz] }); };
  const strut = (x1, y1, x2, y2, w, d, hex, z) => beam(w, Math.hypot(x2 - x1, y2 - y1), d, hex, (x1 + x2) / 2, (y1 + y2) / 2, z, 0, 0, -Math.atan2(x2 - x1, y2 - y1));

  // ---- thatch: a wavy sheet over the corners a b (eaves, left to right from outside) c d (ridge, right to left)
  const wob = (x, z) => .035 * Math.sin(x * 2.3 + z * .9) + .03 * Math.sin(z * 2.9 - x * 1.3 + 2);
  function sheet(a, b, c, d, nu, nv, dark = 0) {
    a = V(...a); b = V(...b); c = V(...c); d = V(...d); const ux = b.clone().sub(a).normalize(), up = d.clone().sub(a); up.addScaledVector(ux, -up.dot(ux)).normalize();
    const p = [], uv = [], cl = [], ix = [], base = new THREE.Color(REED), t = new THREE.Color();
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const l = a.clone().lerp(d, j / nv), r = b.clone().lerp(c, j / nv), q = l.lerp(r, i / nu), o = q.clone().sub(a); uv.push(o.dot(ux) / 1.7 + a.x * .37, o.dot(up) / 1.7 + a.z * .21); q.y += wob(q.x, q.z) * Math.sqrt(Math.sin(Math.PI * i / nu) + 1e-9);
      const s = .96 + .05 * Math.sin(q.y * 2.1 + 1) + .1 * (hash(Math.round(q.x * 3), Math.round(q.z * 3)) - .5); t.copy(base).multiplyScalar(s * (1 - dark) * (.84 + .16 * Math.min(1, j / nv * 3))); p.push(q.x, q.y, q.z); cl.push(t.r, t.g, t.b);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i, r = q + nu + 1; ix.push(q, q + 1, r + 1, q, r + 1, r); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setIndex(ix); g.computeVertexNormals(); return g.toNonIndexed();
  }
  /** A whole thatched slope: sheet, thick cut eaves, and a raised ridge with a pointed edge pinned by hazel rods. */
  function slope(B, a, b, c, d, { nu = 12, nv = 8, eave = true, cap = .95, th = .38 } = {}) {
    if (far) { nu = 2; nv = 2; } B.thatch.push(sheet(a, b, c, d, nu, nv));
    const Aa = V(...a), Bb = V(...b), Cc = V(...c), Dd = V(...d), ux = Bb.clone().sub(Aa).normalize(), up = Dd.clone().sub(Aa); up.addScaledVector(ux, -up.dot(ux)).normalize(); const n = ux.clone().cross(up).normalize();
    if (eave) { const a2 = Aa.clone().addScaledVector(n, -th).addScaledVector(up, .06), b2 = Bb.clone().addScaledVector(n, -th).addScaledVector(up, .06), n2 = far ? 1 : nu; B.thatch.push(sheet(a2.toArray(), b2.toArray(), b, a, n2, 1, .3)); if (!far) B.thatch.push(sheet(a2.clone().addScaledVector(up, 1).toArray(), b2.clone().addScaledVector(up, 1).toArray(), b2.toArray(), a2.toArray(), 2, 1, .55)); }
    if (!cap || far) return;
    const O = Dd.clone(), len = Cc.clone().sub(Dd).dot(ux), H = Aa.clone().sub(Dd).dot(up), sl = Aa.clone().sub(Dd).dot(ux) / H, sr = (Bb.clone().sub(Cc).dot(ux)) / H, L = y => sl * y, R = y => len + sr * y, m = Math.max(2, Math.round((len + .01) / .62)), pts = [[R(.02), .02], [L(.02), .02]];
    for (let i = 0; i <= m * 2; i++) { const y = -(i % 2 ? cap : cap * .74); pts.push([L(y) + (R(y) - L(y)) * i / (m * 2), y]); }
    const g = plate(pts, .13, tone(0xeee4ca, .06)); for (let i = 0, uv = g.attributes.uv; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.7, uv.getY(i) / 1.7 + .3);
    const M = new THREE.Matrix4().makeBasis(ux, up, n).setPosition(O.clone().addScaledVector(n, .05)); g.applyMatrix4(M); B.thatch.push(g);
    const pin = (x1, y1, x2, y2) => { const s = strut(x1, y1, x2, y2, .035, .035, 0x9c8560, .075); s.applyMatrix4(M); B.oak.push(s); };
    for (const y of [-.16, -.56]) pin(L(y), y, R(y), y); for (let i = 0; i < m; i++) { const x = q => L(-.36) + (R(-.36) - L(-.36)) * q / m; pin(x(i), -.56, x(i + .5), -.16); pin(x(i + .5), -.16, x(i + 1), -.56); }
  }

  // ---- a timber-framed wall in the xy plane facing +z, panels set back behind the oak
  function pane(B, x, y, w, h, z) { B.panes.push(k.card(w, h, x, y, z + .02)); if (far) return; for (const s of [-1, 1]) { B.oak.push(beam(.09, h + .18, .16, DARK, x + s * (w / 2 + .045), y, z + .05)); B.oak.push(beam(w + (s < 0 ? .34 : .2), .09, s < 0 ? .22 : .16, DARK, x, y + s * (h / 2 + .045), z + .05)); } B.oak.push(beam(.06, h, .1, DARK, x, y, z + .05)); }
  function wall(B, w, cols, { ends = false, win = () => 0, door = -1, pegs = false, lv = LV } = {}) {
    const X = i => -w / 2 + w * i / cols, cw = w / cols; B.plain.push(box(w, lv.at(-1) - .3, .14, tone(LIME, .05), 0, (lv.at(-1) + .3) / 2, -.09)); if (!far) B.oak.push(box(w, .5, .2, DARK, 0, lv.at(-1) + .2, -.2)); else B.plain.push(box(w, .6, .2, 0x6b5a45, 0, lv.at(-1) + .2, -.2));
    B.brick.push(box(w + (ends ? .1 : 0), lv[0], .3, BRICK, 0, lv[0] / 2, -.03)); if (!far) B.brick.push(box(w + (ends ? .14 : .02), .07, .36, 0xa27c66, 0, lv[0] - .02, -.02));
    lv.forEach((y, i) => B.oak.push(beam(w, i === 0 ? .24 : .32, .26, OAK, 0, y + (i === 0 ? .12 : 0), -.04)));
    if (ends) for (const s of [-1, 1]) B.oak.push(beam(.34, lv.at(-1) - .5, .34, OAK, s * (w / 2 - .13), lv.at(-1) / 2 + .25, -.08));
    if (far) { for (let s = 0; s < lv.length - 1; s++) for (let i = 1; i < cols; i++) B.oak.push(beam(.2, lv[s + 1] - lv[s], .1, OAK, X(i), (lv[s] + lv[s + 1]) / 2, .02)); for (let s = 1; s < lv.length - 1; s++) for (let i = 0; i < cols; i++) if (win(i, s)) pane(B, X(i + .5), (lv[s] + lv[s + 1]) / 2 + .35, .8, 1, -.02); return; }
    for (let s = 0; s < lv.length - 1; s++) {
      const a = lv[s] + (s ? .16 : .24), b = lv[s + 1] - .16, mid = a + (b - a) * .46;
      for (let i = 1; i < cols; i++) B.oak.push(beam(.2 + rnd() * .04, b - a, .2, OAK, X(i), (a + b) / 2, -.03, 0, 0, (rnd() - .5) * .012));
      for (let i = 0; i < cols; i++) {
        const isDoor = s === 0 && i === door; if (isDoor) continue;
        B.oak.push(beam(cw - .2, .17, .18, OAK, X(i + .5), mid + (rnd() - .5) * .05, -.035)); if (s && win(i, s)) pane(B, X(i + .5), (mid + b) / 2 + .04, Math.min(.84, cw - .5), b - mid - .5, -.02);
      }
      if (pegs) for (let i = 0; i <= cols; i++) for (const y of [a - .06, b + .08]) for (const q of [-.045, .045]) B.oak.push(put(cyl(.016, .016, .03, DARK, 5), { at: [X(i) * (i === 0 || i === cols ? 1 - .26 / w : 1) + q, y, .1], rot: [Math.PI / 2, 0, 0] }));
    }
  }
  function doors(B, x, y0, w, h, z) { // pair of oak plank doors with iron straps in a heavy frame
    B.oak.push(beam(w + .56, .3, .34, DARK, x, y0 + h + .15, z)); for (const s of [-1, 1]) B.oak.push(beam(.28, h, .34, DARK, x + s * (w / 2 + .14), y0 + h / 2, z));
    B.paint.push(box(w, h, .05, 0x231b14, x, y0 + h / 2, z - .04)); const n = far ? 2 : 10; for (let i = 0; i < n; i++) B.oak.push(beam(w / n - .014, h - .04, .07, 0x86694a, x + (i - (n - 1) / 2) * w / n, y0 + h / 2, z)); if (far) return;
    for (const s of [-1, 1]) { for (const q of [.16, .5, .84]) { B.paint.push(box(w / 2 - .12, .07, .02, IRON, x + s * (w / 4 + .03), y0 + h * q, z + .045)); for (let i = 0; i < 4; i++) B.paint.push(put(k.spire(.026, 0, .02, IRON), { rot: [Math.PI / 2, 0, 0], at: [x + s * (.16 + i * (w / 2 - .22) / 3.4), y0 + h * q, z + .055] })); } B.paint.push(put(k.torus(.075, .014, IRON), { at: [x + s * .13, y0 + 1.08, z + .055] })); }
    B.oak.push(beam(w + .9, .1, .6, DARK, x, y0 + h + .35, z + .16)); B.plain.push(box(w + .6, y0, .75, 0xa9a294, x, y0 / 2, z + .3), box(w + 1.1, y0 / 2, 1.2, 0xa29b8d, x, y0 / 4, z + .45));
  }
  function lantern(B, x, y, z) { B.paint.push(box(.04, .3, .04, IRON, x, y + .1, z), rod([x, y + .22, z], [x, y + .22, z + .34], .014, IRON), rod([x, y, z], [x, y + .22, z + .24], .01, IRON), cyl(.02, .13, .1, IRON, 6, x, y + .13, z + .34), cyl(.09, .07, .03, IRON, 6, x, y - .2, z + .34)); B.glow.push(cyl(.1, .075, .27, 0xffd592, 6, x, y - .05, z + .34)); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; B.paint.push(rod([x + Math.sin(a) * .078, y - .19, z + .34 + Math.cos(a) * .078], [x + Math.sin(a) * .106, y + .09, z + .34 + Math.cos(a) * .106], .007, IRON, .007, 4)); } }

  // ---- the ring: twenty bays of wall, three galleries, thatch
  const W = 2 * RW * S9, ZO = RW * C9, ZI = RI * C9, back = i => i >= 16 && i <= 18, Q = (R, y, s) => [s * R * S9, y, R * C9], RE = 16.72, RG = 13.95, RN = 11.15, EY = 10.02, GY = 14.25;
  for (let i = 0; i < 20; i++) {
    const B = bag(), hid = HID(i), inn = r => [[-r * S9, r * C9], [r * S9, r * C9]], ring = (r1, r2) => [...inn(r1), ...inn(r2).reverse()];
    if (hid) B.plain.push(box(W, 9.85, .14, LIME, 0, 4.93, ZO - .09)); else { const b = bag(); wall(b, W, 3, { win: (c, s) => c === 1, door: i === 8 || i === 6 ? 1 : -1, pegs: i > 2 && i < 7 }); if (i === 8 || i === 6) { doors(b, 0, .5, 1.5, 2.55, .02); if (!far) lantern(b, 1.25, 2.6, .12); } for (const s in b) B[s].push(...put(b[s].flat(3), { at: [0, 0, ZO] })); }
    slope(B, Q(RE, EY, -1), Q(RE, EY, 1), Q(RG, GY, 1), Q(RG, GY, -1), { nu: 12, nv: 8 }); // outer slope
    slope(B, Q(RN, EY, 1), Q(RN, EY, -1), Q(RG, GY, -1), Q(RG, GY, 1), { nu: 12, nv: 6, cap: i === 17 ? 0 : .95 });
    B.oak.push(prism(ring(RI - .1, RW - .2), 9.9, 9.96, 0x8f7a5d));
    B.oak.push(box(W - .06, .85, .16, 0x6f5c45, 0, 10.2, ZO - .16), box(2 * RI * S9 - .04, .75, .16, 0x83704f, 0, 10.2, ZI + .02)); // wall plates: close the gap up to the underside of the thatch
    if (!back(i)) { // galleries
      for (const y of [3.7, 7.05]) B.oak.push(...(far ? [prism(ring(RI, RW - .3), y, y + .2, 0x8f7a5d)] : [prism(ring(RI, RW - .3), y + .1, y + .2, 0x9a8464), beam(2 * RI * S9, .34, .2, OAK, 0, y, ZI)]));
      B.oak.push(beam(2 * RI * S9, .3, .24, OAK, 0, 9.75, ZI)); B.oak.push(prism(ring(RI + .1, RW - .3), 0, far ? 1.4 : .75, 0x7d6a51));
      if (!far) for (const [f, y] of [.75, 3.9, 7.25].entries()) {
        const w = 2 * RI * S9 - .25; B.oak.push(beam(w, .1, .16, OAK, 0, y + 1.02, ZI), beam(w, .09, .12, OAK, 0, y + .16, ZI)); for (let j = 0; j < 11; j++) B.oak.push(put(lathe([[.045, 0], [.05, .24], [.028, .4], [.04, .78]], 0x9a8263, 4), { at: [(j - 5) * w / 11, y + .2, ZI] }));
        for (let r = 0; r < 3; r++) { const z = ZI + 1 + r * .95, ww = 2 * z * Math.tan(9 * D2R) - .1; if (r) B.oak.push(box(ww, r * .38, .95, 0x7f6b50, 0, y + r * .19, z + .1)); B.oak.push(beam(ww, .06, .3, 0xb0976f, 0, y + r * .38 + .44, z)); for (const s of [-1, 0, 1]) B.oak.push(box(.08, .42, .24, 0x8b7456, s * ww * .42, y + r * .38 + .21, z)); }
      }
    }
    bayAt(i, B); const c = bag();
    if (!hid || i === 11) c.oak.push(beam(.36, 9.4, .36, OAK, 0, 5.15, RW - .16)); if (i < 16 && i > 0 || i === 19 || i === 0) { c.oak.push(beam(.26, 9.7, .26, OAK, 0, 4.85, RI)); if (!far) for (const y of [3.3, 6.65, 9.35]) { c.oak.push(beam(.4, .16, .4, OAK, 0, y, RI)); c.glow.push(box(.13, .2, .13, 0xffc57a, 0, y - .42, RI + .3)); c.paint.push(box(.17, .04, .17, IRON, 0, y - .3, RI + .3)); } }
    if (!far && i % 2 === 0 && !(i > 15)) c.paint.push(rod([0, GY - .1, RG], [0, GY + .42, RG], .022, 0x6d4a35, .022, 5), cyl(.05, .03, .07, 0x7a5038, 6, 0, GY + .44, RG)); // drenchers that keep the reed safe from fire
    cornerAt(i, c);
  }
  P.plain.push(cyl(RI + .2, RI + .2, .08, 0x8d8171, 20, CX, .04, CZ));

  // ---- two gabled stair towers
  for (const [i, near] of [[4, true], [10, false]]) {
    const B = bag(), w = 5.6, z0 = 15.4, z1 = 20.2, dp = z1 - z0, f = bag(); wall(f, w, 5, { ends: true, door: 2, win: (c, s) => s === 1 ? c === 1 || c === 3 : c === 2, pegs: true }); doors(f, 0, .5, 1.75, 2.62, .03);
    if (!far) { lantern(f, -1.42, 2.75, .1); lantern(f, 1.42, 2.75, .1); }
    for (const s in f) B[s].push(...put(f[s].flat(3), { at: [0, 0, z1] }));
    for (const s of [-1, 1]) { const g = bag(); wall(g, dp, 3, { win: (c, q) => c === 1, pegs: near }); for (const q in g) B[q].push(...put(g[q].flat(3), { at: [s * w / 2, 0, (z0 + z1) / 2], rot: [0, s * Math.PI / 2, 0] })); }
    const top = 13.95, hw = w / 2 + .42, zf = z1 + .5, ey = 9.98; slope(B, [hw, ey, zf], [hw, ey, 13.6], [0, top, 13.6], [0, top, zf], { nu: 12, nv: 8 }); slope(B, [-hw, ey, 13.6], [-hw, ey, zf], [0, top, zf], [0, top, 13.6], { nu: 12, nv: 8 }); gable(B, w, 9.85, 13.55, z1, hw, ey, top, zf); drop(B, [CX, 0, CZ], Math.PI / 2 - (A0 + 9 + STEP * i) * D2R);
    if (near && !far) { const a = (A0 + 9 + STEP * i) * D2R, ry = Math.PI / 2 - a, bill = k.decal(put(k.card(.74, 1.08), { at: [2.03, 1.95, z1 + .115] }), 370, 540, playbill, { key: 'globe-bill', rough: .9 }); put(bill.geo, { at: [CX, 0, CZ], rot: [0, ry, 0] }); extra.push(bill); const b = bag(); for (const s of [-1, 1]) b.oak.push(beam(.07, 1.22, .07, DARK, 2.03 + s * .405, 1.95, z1 + .1), beam(.88, .07, .07, DARK, 2.03, 1.95 + s * .575, z1 + .1)); drop(b, [CX, 0, CZ], ry); }
  }
  // ---- the lean-to ticket lodge against the wall, facing the piazza
  { const B = bag(), w = 5.4, z0 = 15.8, z1 = 18.1, lv = [.4, 1.2, 2.72], f = bag(), add = (b, at, ry) => { for (const q in b) B[q].push(...put(b[q].flat(3), { at, rot: [0, ry, 0] })); };
    wall(f, w, 5, { ends: true, lv, win: (c, q) => q === 1 && c > 0 && c < 4 }); if (!far) for (const x of [-1.62, 1.62]) lantern(f, x, 1.95, .1); add(f, [0, 0, z1], 0);
    for (const q of [-1, 1]) { const g = bag(); wall(g, z1 - z0, 2, { lv }); add(g, [q * w / 2, 0, (z0 + z1) / 2], q * Math.PI / 2); B.plain.push(put(plate(q > 0 ? [[-1.15, 0], [1.15, 0], [1.15, 1.7]] : [[-1.15, 0], [1.15, 0], [-1.15, 1.7]], .14, LIME), { at: [q * (w / 2 - .09), 2.7, (z0 + z1) / 2], rot: [0, q * Math.PI / 2, 0] })); }
    slope(B, [-3, 2.98, 18.6], [3, 2.98, 18.6], [3, 4.75, 15.7], [-3, 4.75, 15.7], { nu: 12, nv: 5, cap: 0, th: .28 }); for (const q of [-1, 1]) B.thatch.push(q > 0 ? sheet([3, 2.72, 18.46], [3, 4.45, 15.7], [3, 4.75, 15.7], [3, 2.98, 18.6], 4, 1, .3) : sheet([-3, 4.45, 15.7], [-3, 2.72, 18.46], [-3, 2.98, 18.6], [-3, 4.75, 15.7], 4, 1, .3)); bayAt(7, B); }
  /** Timbered gable triangle at z, with thatch verge and bargeboards. */
  function gable(B, w, y0, y1, z, hw, ey, top, zf, big = false) {
    const h = y1 - y0; B.plain.push(put(plate([[-w / 2, 0], [w / 2, 0], [0, h]], .14, LIME), { at: [0, y0, z - .09] })); const at = x => y0 + h * (1 - Math.abs(x) / (w / 2));
    for (const s of [-1, 1]) { const a = Math.atan2(top - ey, hw), n = [Math.sin(a), Math.cos(a)], t = .36, q = (x, y, m) => [s * (x - n[0] * m), y - n[1] * m, zf]; const e1 = q(hw, ey, 0), e2 = q(hw, ey, t), r1 = q(0, top, 0), r2 = [0, top - t / Math.cos(a), zf]; B.thatch.push(s > 0 ? sheet(e2, e1, r1, r2, 1, far ? 1 : 10, .3) : sheet(e1, e2, r2, r1, 1, far ? 1 : 10, .3)); // cut reed ends
      B.thatch.push(s < 0 ? sheet([r2[0], r2[1], z - .1], r2, e2, [e2[0], e2[1], z - .1], 1, 1, .5) : sheet(r2, [r2[0], r2[1], z - .1], [e2[0], e2[1], z - .1], e2, 1, 1, .5)); B.oak.push(strut(e2[0] * .99, e2[1] - .05, 0, r2[1] - .1, .24, .09, OAK, zf - .14)); }
    if (far) return; const cols = big ? 8 : 4; for (let i = 1; i < cols; i++) { const x = -w / 2 + w * i / cols, y = at(x) - .12; if (y > y0 + .2) B.oak.push(beam(.2, y - y0, .2, OAK, x, (y + y0) / 2, z - .03)); }
    for (const q of big ? [.32, .62] : [.42]) B.oak.push(beam(w * (1 - q) - .1, .18, .19, OAK, 0, y0 + h * q, z - .03)); B.oak.push(beam(w, .28, .26, OAK, 0, y0 + .06, z - .02));
  }

  // ---- the stage, its painted front and the heavens above it. Local +z looks out to the audience.
  { const B = bag(), Y = 1.5, zb = -10.5, RED = 0x8f3527, GRN = 0x3f5a48, OCH = 0xb98a3e;
    B.oak.push(prism([[-6.9, 1.1], [6.9, 1.1], [6.9, -9.3], [5.4, -10.6], [-5.4, -10.6], [-6.9, -9.3]], 0, Y - .12, 0x6b573f)); const nb = far ? 1 : 23; for (let i = 0; i < nb; i++) B.oak.push(beam(13.9 / nb - .02, .12, i > 2 && i < 20 || far ? 11.8 : 10.4, 0xb09468, (i - (nb - 1) / 2) * 13.9 / nb, Y - .06, i > 2 && i < 20 || far ? -4.7 : -4));
    if (!far) for (let i = 0; i < 24; i++) B.oak.push(beam(.08, 1.3, .06, OAK, -6.8 + i * 13.6 / 23, .7, 1.12));
    B.plain.push(box(11.2, 7.1, .3, 0x9a7a55, 0, Y + 3.55, zb - .2));
    if (!far) {
      for (const [x, w, h] of [[0, 2.5, 3], [-3.55, 1.5, 2.6], [3.55, 1.5, 2.6]]) { B.plain.push(box(w, h, .05, x ? 0x5d452e : 0x7c1f22, x, Y + h / 2, zb - .03)); if (!x) for (let j = 0; j < 14; j++) B.plain.push(cyl(.09, .1, h, j % 2 ? 0x8a2226 : 0x701a1e, 6, (j - 6.5) * .178, Y + h / 2, zb + .02)); B.gold.push(box(w + .3, .08, .12, 0xc9a04a, x, Y + h + .1, zb), box(.08, h, .1, 0xc9a04a, x - w / 2 - .06, Y + h / 2, zb), box(.08, h, .1, 0xc9a04a, x + w / 2 + .06, Y + h / 2, zb)); }
      for (const [y, h] of [[Y, 3.35], [5.3, 2.7]]) { for (const x of [-5.1, -2.2, -1.6, 1.6, 2.2, 5.1]) { B.plain.push(put(k.shade(lathe([[.2, 0], [.2, .3], [.15, .36], [.14, h - .3]], y > 2 ? GRN : RED, 10), (a, b, c, q) => q.multiplyScalar(.8 + .4 * hash(Math.round(a * 20 + x * 9), Math.round(b * 6)))), { at: [x, y, zb + .22] })); B.gold.push(put(lathe([[.14, 0], [.24, .22], [.24, .3]], 0xc9a04a, 10), { at: [x, y + h - .3, zb + .22] })); } }
      B.plain.push(box(11.2, .4, .75, OCH, 0, 5.05, zb + .1), box(11.2, .16, .9, RED, 0, 4.8, zb + .1), box(11.2, .3, .7, GRN, 0, 8.15, zb + .1)); for (const x of [-3.6, 0, 3.6]) B.plain.push(box(2.3, 1.9, .06, 0x2c211a, x, 6.7, zb - .02)); B.oak.push(beam(11, .1, .14, OAK, 0, 6.2, zb + .42)); for (let j = 0; j < 30; j++) B.oak.push(box(.06, .85, .06, OAK, (j - 14.5) * .36, 5.75, zb + .42));
    }
    for (const s of [-1, 1]) { const mar = lathe([[.62, 0], [.62, .5], [.5, .6], ...(far ? [] : Array.from({ length: 16 }, (_, i) => [.48 - i * .006, .8 + i * .32])), [.38, 5.9]], 0xa04a36, far ? 8 : 20); k.shade(mar, (x, y, z, c) => c.lerp(new THREE.Color(0xd9b99a), Math.max(0, Math.sin(x * 9 + y * 4 + 3 * Math.sin(z * 7 + y * 2.3)) - .35) * .9).multiplyScalar(.85 + .3 * hash(Math.round(x * 9 + y * 3), Math.round(z * 9 - y * 2)))); B.plain.push(put(mar, { at: [s * 3.9, Y, -2.4] }), box(1.4, .3, 1.4, 0x6f6a60, s * 3.9, Y + .1, -2.4)); B.gold.push(lathe([[.38, 0], [.5, .1], [.42, .16], [.46, .5], [.7, .8], [.7, .95]], 0xcfa548, far ? 8 : 16, s * 3.9, Y + 5.9, -2.4)); }
    B.oak.push(box(12, .3, 9.9, 0x8a7355, 0, 8.6, -5.5)); B.plain.push(box(12.1, .5, .14, 0x27466b, 0, 8.6, -.5)); B.gold.push(box(12.14, .07, .18, 0xcfa548, 0, 8.84, -.5), box(12.14, .07, .18, 0xcfa548, 0, 8.36, -.5)); if (!far) for (let j = 0; j < 17; j++) B.gold.push(put(plate(star(5, .13, .055), .03, 0xcfa548), { at: [(j - 8) * .7, 8.6, -.41] }));
    for (const s of [-1, 1]) B.plain.push(box(.14, .5, 9.6, 0x27466b, s * 6, 8.6, -5.3));
    // roof: tall gabled attic with a lower skirt of thatch round three sides
    const top = 15.35, hx = 4.95, hy = 10.2, sx = 6.3, sy = 8.95, zf = -1.25, zs = -.28, zg = -1.75, zr = -14.4;
    slope(B, [hx, hy, zf], [hx, hy, -14.4], [0, top, zr], [0, top, zf], { nu: 22, nv: 9 }); slope(B, [-hx, hy, -14.4], [-hx, hy, zf], [0, top, zf], [0, top, zr], { nu: 22, nv: 9 });
    slope(B, [hx, hy, -14.4], [-hx, hy, -14.4], [0, top, zr], [0, top, zr], { nu: 6, nv: 4, cap: 0, eave: false });
    slope(B, [sx, sy, zs], [sx, sy, -10.6], [hx - .35, hy + .06, -10.6], [hx - .35, hy + .06, zg], { nu: 16, nv: 3, cap: 0 }); slope(B, [-sx, sy, -10.6], [-sx, sy, zs], [-hx + .35, hy + .06, zg], [-hx + .35, hy + .06, -10.6], { nu: 16, nv: 3, cap: 0 }); slope(B, [-sx, sy, zs], [sx, sy, zs], [hx - .35, hy + .06, zg], [-hx + .35, hy + .06, zg], { nu: 20, nv: 3, cap: 0 });
    gable(B, 9.5, 10.05, 14.95, zg, hx, hy, top, zf, true); if (!far) { doorlet(B, zg); pane(B, -1.78, 11.02, .7, .75, zg + .04); pane(B, 1.78, 11.02, .7, .75, zg + .04); }
    B.oak.push(rod([0, 15, zf + .1], [0, 20.6, zf + .1], .075, 0x8a7355, .045, 8)); B.gold.push(ball(.15, 0xd8ab48, 0, 20.72, zf + .1));
    const ry = Math.PI / 2 - (A0 + 9 + STEP * 7) * D2R; drop(B, [CX, 0, CZ], ry);
    if (!far) { const sky = k.decal(put(k.card(11.8, 9.6), { rot: [Math.PI / 2, 0, 0], at: [0, 8.43, -5.4] }), 1024, 832, heavens, { key: 'globe-sky', rough: .8 }); put(sky.geo, { at: [CX, 0, CZ], rot: [0, ry, 0] }); extra.push(sky); }
    var flagAt = [CX + Math.sin(ry) * (zf + .1), 20.35, CZ + Math.cos(ry) * (zf + .1)];
  }
  function doorlet(B, z) { B.oak.push(beam(1.2, 1.75, .1, 0x7c6246, 0, 11.05, z + .05), beam(.13, 1.9, .2, DARK, -.62, 11.1, z + .04), beam(.13, 1.9, .2, DARK, .62, 11.1, z + .04), beam(1.4, .14, .22, DARK, 0, 12, z + .04)); }
  function star(n, R, r) { return Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; }); }

  // ---- the iron gates on Bankside, hung with small things from the plays
  { const B = bag(), span = 21.9, x0 = -span / 2, bar = (x, y0, y1, r = .012) => B.paint.push(box(r * 2, y1 - y0, r * 2, IRON, x, (y0 + y1) / 2, 0)), piers = [x0 + .3, x0 + 4, x0 + 7.75, x0 + 13.55, x0 + 17.6, x0 + span - .3];
    for (const [i, x] of piers.entries()) { const h = i === 2 || i === 3 ? 3.2 : 2.6; B.brick.push(box(.56, h, .56, BRICK, x, h / 2, 0), box(.64, .3, .64, 0x8a6652, x, .15, 0)); B.plain.push(box(.72, .1, .72, 0xc9c1ae, x, h + .05, 0), put(k.spire(.3, h + .1, h + .28, 0xc9c1ae), { at: [x, 0, 0] })); if (h > 3) { B.plain.push(ball(.2, 0xd0c8b5, x, h + .42, 0)); } }
    const circ = (r, n = 14, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * r, y + Math.sin(i / n * 6.2832) * r]);
    const M = [
      [[[-.5, -.35], [.5, -.35], [.5, .1], [.6, .42], [.25, .12], [0, .55], [-.25, .12], [-.6, .42], [-.5, .1]]],                       // crown
      [[...Array.from({ length: 22 }, (_, i) => { const t = i / 22 * 6.2832; return [.034 * 16 * Math.sin(t) ** 3, .034 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; })]], // heart
      [star(8, .55, .24)],
      [[[-.6, .28], [-.35, .05], [-.05, .24], [.3, .2], [.6, 0], [.3, -.2], [-.05, -.24], [-.35, -.05], [-.6, -.28]], [circ(.045, 8, .36, .04)]], // fish
      [[[-.05, .6], [.05, .6], [.05, .3], [.26, .3], [.26, .2], [.06, .2], [.06, -.35], [0, -.6], [-.06, -.35], [-.06, .2], [-.26, .2], [-.26, .3], [-.05, .3]]], // dagger
      [[...Array.from({ length: 13 }, (_, i) => { const t = (60 + i * 20) * D2R; return [Math.cos(t) * .5, Math.sin(t) * .5]; }), ...Array.from({ length: 11 }, (_, i) => { const t = (286 - i * 21) * D2R; return [.2 + Math.cos(t) * .4 * .95, Math.sin(t) * .4]; })]], // moon
      [[[-.2, -.5], [.2, -.5], [.24, -.2], [.45, -.05], [.46, .25], [.28, .48], [0, .55], [-.28, .48], [-.46, .25], [-.45, -.05], [-.24, -.2]], [circ(.11, 8, -.19, .1), circ(.11, 8, .19, .1), [[-.05, -.14], [.05, -.14], [0, 0]]]], // Yorick
      [[[0, -.6], [.05, -.3], [.4, -.3], [.3, -.05], [.5, .15], [.22, .2], [.2, .45], [0, .6], [-.2, .45], [-.22, .2], [-.5, .15], [-.3, -.05], [-.4, -.3], [-.05, -.3]]], // leaf
      [[[-.28, -.55], [.28, -.55], [.05, -.42], [.05, -.1], [.32, .1], [.38, .5], [-.38, .5], [-.32, .1], [-.05, -.1], [-.05, -.42]]],            // goblet
      [[[-.42, .45], [0, .38], [.42, .45], [.4, -.05], [.2, -.42], [0, -.52], [-.2, -.42], [-.4, -.05]], [[[-.28, .16], [-.08, .12], [-.18, .24]], [[.08, .12], [.28, .16], [.18, .24]], [[-.22, -.12], [0, -.2], [.22, -.12], [0, -.34]]]], // mask
    ];
    const fence = (a, b, y0, y1) => { const n = Math.round((b - a) / .17); for (let i = 1; i < n; i++) { const x = a + (b - a) * i / n; bar(x, y0, y1); B.paint.push(put(k.spire(.028, 0, .14, IRON), { at: [x, y1, 0] })); } for (const y of [y0 + .12, y1 - .14]) B.paint.push(box(b - a, .05, .035, IRON, (a + b) / 2, y, 0)); };
    if (!far) {
      for (const [a, b] of [[0, 1], [1, 2], [3, 4], [4, 5]]) { const l = piers[a] + .28, r = piers[b] - .28; B.brick.push(box(r - l, .5, .34, BRICK, (l + r) / 2, .25, 0)); B.plain.push(box(r - l, .08, .44, 0xc2baa7, (l + r) / 2, .54, 0)); fence(l, r, .58, 2.25); }
      const gl = piers[2] + .3, gr = piers[3] - .3, gm = (gl + gr) / 2, top = x => 2.55 + .55 * Math.cos((x - gm) / (gr - gl) * Math.PI);
      for (const [a, b, s] of [[gl, gm - .02, 1], [gm + .02, gr, -1]]) {
        const n = 15; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, e = i === 0 || i === n; bar(x, .1, top(x), e ? .03 : .011); if (!e) B.paint.push(put(k.spire(.028, 0, .13, IRON), { at: [x, top(x), 0] })); }
        for (const y of [.14, 1.05, 1.95]) B.paint.push(box(b - a, .055, .045, IRON, (a + b) / 2, y, 0)); for (let i = 0; i < 8; i++) { const u = a + (b - a) * i / 8, v = a + (b - a) * (i + 1) / 8; B.paint.push(rod([u, top(u) - .1, 0], [v, top(v) - .1, 0], .02, IRON, .02, 5)); }
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const j = (r * 7 + c * 3 + (s > 0 ? 0 : 5)) % M.length, m = M[j], g = put(plate(m[0], .05, 0xffffff, m[1] || []), { scale: [.36, .36, .6], rot: [0, 0, (hash(j, r * 4 + c) - .5) * .5], at: [a + (b - a) * (c + .5) / 4, [.6, 1.5, 2.23][r], -.03] }); const gd = hash(c * 3 + r, s + 4) > .55; g.attributes.color.array.fill(0); const q = new THREE.Color(gd ? 0xc79c45 : 0x3a3f42); for (let i = 0; i < g.attributes.color.count; i++) q.toArray(g.attributes.color.array, i * 3); B[gd ? 'gold' : 'paint'].push(g); }
      }
    } else { for (const [a, b] of [[0, 2], [3, 5]]) { const l = piers[a], q = piers[b]; B.brick.push(box(q - l, .55, .34, BRICK, (l + q) / 2, .275, 0)); } for (const y of [1, 2.1]) B.paint.push(box(span, .05, .04, IRON, 0, y, 0)); for (let i = 1; i < 60; i++) B.paint.push(box(.03, 2, .03, IRON, x0 + span * i / 60, 1.25, 0)); }
    drop(B, [17.7, 0, -20.85], .018);
  }

  // ---- textured materials shared by all of it
  const tex = (geo, w, h, draw, key, bump) => { const d = k.decal(k.merge(geo), w, h, draw, { key, rough: 1 }), m = d.mat; m.vertexColors = true; m.polygonOffset = false; m.userData.noShadow = false; m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.bumpMap = m.map; m.bumpScale = bump; return d; };
  extra.push(tex(oak, 256, 512, drawOak, 'globe-oak', 1.2), tex(thatch, 512, 512, drawThatch, 'globe-thatch', 1.8), k.decal(k.merge(panes), 128, 160, drawPane, { key: 'globe-pane', glow: 1, rough: .2 }));
  const fl = new THREE.PlaneGeometry(3, 1.9, far ? 4 : 18, far ? 1 : 6); fl.translate(1.5, -.95, 0); { const p = fl.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 2.6 + y * .7) * .16 * Math.min(1, x)); p.setY(i, y - x * x * .035); } fl.computeVertexNormals(); }
  const flag = k.decal(k.paint(fl, 0xffffff), 768, 486, drawFlag, { key: 'globe-flag', rough: .9, double: true }); flag.mat.userData.noShadow = false;
  return {
    parts: P, extra, joints: { flag: { at: flagAt, extra: [flag] } },
    animate(J, t) { J.flag.rotation.y = .35 + Math.sin(t * .7) * .16 + Math.sin(t * 2.3) * .06; J.flag.rotation.z = Math.sin(t * 1.9) * .035 - .03; J.flag.scale.z = 1 + Math.sin(t * 2.7) * .6; },
  };

  // ---- drawings
  function drawOak(c, w, h) { c.fillStyle = '#c9c0b2'; c.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const x = hash(i, 1) * w, y = hash(i, 2) * h, l = 60 + hash(i, 3) * 380, d = hash(i, 4); c.strokeStyle = d > .5 ? `rgba(245,236,220,${.1 + hash(i, 5) * .3})` : `rgba(60,42,26,${.08 + hash(i, 5) * .3})`; c.lineWidth = .6 + hash(i, 6) * 2; for (const o of [-h, 0]) { c.beginPath(); c.moveTo(x, y + o); c.bezierCurveTo(x + 4, y + o + l * .3, x - 4, y + o + l * .6, x + (hash(i, 7) - .5) * 5, y + o + l); c.stroke(); } } for (let i = 0; i < 5; i++) { const x = hash(i, 8) * w, y = hash(i, 9) * h; c.fillStyle = 'rgba(58,40,24,.5)'; c.beginPath(); c.ellipse(x, y, 4, 8, 0, 0, 7); c.fill(); } for (let i = 0; i < 8; i++) { c.strokeStyle = 'rgba(35,24,14,.65)'; c.lineWidth = 1.4; const x = hash(i, 11) * w, y = hash(i, 12) * h * .6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y + 90 + hash(i, 13) * 100); c.stroke(); } }
  function drawThatch(c, w, h) { c.fillStyle = '#a89f8d'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6500; i++) { const x = hash(i, 21) * w, y = hash(i, 22) * h, l = 14 + hash(i, 23) * 60, d = hash(i, 24), s = (hash(i, 25) - .5) * 5; c.strokeStyle = d > .62 ? `rgba(250,238,208,${.2 + hash(i, 26) * .45})` : d > .3 ? `rgba(150,134,104,.5)` : `rgba(52,42,30,${.15 + hash(i, 26) * .4})`; c.lineWidth = .7 + hash(i, 27) * 1.3; for (const o of y + l > h ? [0, -h] : [0]) { c.beginPath(); c.moveTo(x, y + o); c.lineTo(x + s, y + l + o); c.stroke(); } } for (let r = 0; r < 4; r++) for (let i = 0; i < 130; i++) { c.fillStyle = `rgba(48,38,26,${.1 + hash(i, r + 30) * .28})`; c.fillRect(i * w / 130, r * h / 4 + hash(i, r + 40) * 16, w / 130, 5 + hash(i, r + 50) * 6); } }
  function drawPane(c, w, h) { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#6b675a'); g.addColorStop(1, '#45433c'); c.fillStyle = g; c.fillRect(0, 0, w, h); const s = 20; for (let i = -1; i < 9; i++) for (let j = -1; j < 14; j++) { const x = i * s + (j % 2 ? s / 2 : 0), y = j * s * .7, q = hash(i, j); c.fillStyle = `rgba(${200 + q * 55},${165 + q * 40},${95 + q * 50},${.12 + q * .5})`; c.beginPath(); c.moveTo(x, y - s * .7); c.lineTo(x + s / 2, y); c.lineTo(x, y + s * .7); c.lineTo(x - s / 2, y); c.fill(); c.strokeStyle = '#15150f'; c.lineWidth = 2.4; c.stroke(); } }
  function heavens(c, w, h) { c.fillStyle = '#1f416e'; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(205,216,226,.13)'; c.beginPath(); c.ellipse(hash(i, 1) * w, hash(i, 2) * h, 90, 34, 0, 0, 7); c.fill(); } c.fillStyle = '#e3bd5c'; for (let i = 0; i < 90; i++) { const x = hash(i, 3) * w, y = hash(i, 4) * h, r = 6 + hash(i, 5) * 7; c.beginPath(); for (const [j, [a, b]] of star(6, r, r * .4).entries()) c[j ? 'lineTo' : 'moveTo'](x + a, y + b); c.fill(); } c.beginPath(); for (const [j, [a, b]] of star(18, 120, 74).entries()) c[j ? 'lineTo' : 'moveTo'](w / 2 + a, h / 2 + b); c.fill(); c.fillStyle = '#c98f35'; c.beginPath(); c.arc(w / 2, h / 2, 60, 0, 7); c.fill(); c.strokeStyle = '#cfa548'; c.lineWidth = 12; c.strokeRect(14, 14, w - 28, h - 28); for (let i = 1; i < 4; i++) { c.fillStyle = '#7b5b38'; c.fillRect(i * w / 4 - (i === 2 ? 0 : 7), 0, i === 2 ? 0 : 14, h); } }
  function drawFlag(c, w, h) { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8f2a22'; c.lineWidth = 26; c.strokeRect(13, 13, w - 26, h - 26); const x = w / 2, y = h / 2 - 14, r = 128; c.fillStyle = '#c79a3c'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#3c2517'; c.lineWidth = 8; c.stroke(); c.lineWidth = 5; for (const q of [.33, .72]) { c.beginPath(); c.ellipse(x, y, r * q, r, 0, 0, 7); c.stroke(); } for (const q of [-.55, 0, .55]) { c.beginPath(); c.ellipse(x, y + q * r, r * Math.sqrt(1 - q * q), 16, 0, 0, Math.PI); c.stroke(); } c.fillStyle = '#8f2a22'; c.save(); c.translate(x, y); c.rotate(-.4); c.fillRect(-r - 14, -13, r * 2 + 28, 26); c.restore(); c.fillStyle = '#3c2517'; c.fillRect(x - 8, y + r, 16, 26); c.beginPath(); c.ellipse(x, y + r + 30, 62, 12, 0, 0, 7); c.fill(); }
  function playbill(c, w, h) { c.fillStyle = '#e9dcbd'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a2a1c'; c.lineWidth = 5; c.strokeRect(14, 14, w - 28, h - 28); c.lineWidth = 1.5; c.strokeRect(23, 23, w - 46, h - 46); c.fillStyle = '#2b1e14'; c.textAlign = 'center'; const T = (s, y, z, f = '') => { c.font = `${f} ${z}px Georgia, 'Times New Roman', serif`; c.fillText(s, w / 2, y, w - 70); }; T('At the GLOBE on Bankside', 72, 26); T('this day, at two of the clock', 106, 21, 'italic'); c.fillStyle = '#8f2a22'; T('TWELFTH', 186, 66, 'bold'); T('NIGHT', 252, 72, 'bold'); c.fillStyle = '#2b1e14'; T('or, What You Will', 298, 30, 'italic'); c.fillRect(90, 322, w - 180, 2); T('a Comedy by', 358, 22); T('Mr William Shakespeare', 390, 28, 'bold'); T('Yard, standing: one penny', 446, 21, 'italic'); T('Rain or shine', 484, 24, 'italic'); }
}
