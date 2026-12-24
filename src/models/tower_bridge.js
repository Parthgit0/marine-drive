// Tower Bridge. Everything hangs from one joint, "bridge", whose own axes are: x = east side of the road, -z = north along it.
// In that frame stone courses line up with the walls. Road y = 0, river -5.2, deck 82 m between tower centres.
const YAW = -0.39672, C = [2.3875, -1.7625];
const map = (x, z) => { const c = Math.cos(YAW), s = Math.sin(YAW); return [C[0] + x * c + z * s, C[1] - x * s + z * c]; };
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(p => map(...p));
export const meta = {
  id: 'tower_bridge', name: 'Tower Bridge',
  about: 'In December 1952 a number 78 bus had to jump the gap when the bascules began to rise beneath it.',
  kind: 'landmark',
  at: [51.5055, -0.0754],
  replaces: [14125, 14126, 14127, 14128, 28248, 28249, 28250, 28251, 28252, 28253, 28254, 28255, 28256, 28257, 28258, 28259, 28260, 28261, 30672, 30673, 30674, 30675, 30676, 30677, 30678, 30679, 30680, 30681, 30682, 30683, 30684, 30685, 30686, 30687, 30688, 30689, 30690, 30691],
  solid: [-41.4, 41.4].flatMap(z => [-1, 1].map(s => rect(s * 7, s * 11, z - 6.4, z + 6.4))).concat([-138.95, 138.95].flatMap(z => [-1, 1].map(s => rect(s * 7, s * 12.6, z - 3.7, z + 3.7))), [[-15.6, -41.4], [18.2, -36.4], [15.6, 41.4], [-18.2, 36.4]].map(([x, z]) => rect(x - 2.6, x + 2.6, z - 2.6, z + 2.6))),
  demo: { lift: 0 },
};
const GR = 0xa3a197, GR2 = 0x97958c, PO = 0xd3ccbb, PO2 = 0xc5beae, DK = 0x7a776e, SL = 0x5d646b, LEAD = 0x8b9297, AU = 0xd9a83a;
const BL = 0x5e9dc6, BD = 0x2f6793, WH = 0xe6eae9, RED = 0xa8242a, GL = 0x222c33;

export function build(k, detail) {
  const { THREE, box, cyl, plate, put, copy, archPts, spire, paint, hash } = k, far = detail > 0;
  const V = (...p) => new THREE.Vector3(...p);
  const set = () => { const o = {}; o.add = (s, ...g) => { (o[s] ??= []).push(...g.flat(5).filter(Boolean)); return o; }; return o; };
  const slots = o => Object.keys(o).filter(s => s !== 'add');
  const into = (dst, src, xf = {}) => { for (const s of slots(src)) dst.add(s, put(copy(src[s]), xf)); return dst; };
  // a bar from a to b: w across, h deep
  const beam = (a, b, w, h, hex) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length(); d.normalize(); let sx = V(0, 1, 0).cross(d); if (sx.lengthSq() < 1e-3) sx = V(1, 0, 0); sx.normalize(); const sy = d.clone().cross(sx), g = new THREE.BoxGeometry(w, h, L); g.applyMatrix4(new THREE.Matrix4().makeBasis(sx, sy, d).setPosition(A.add(B).multiplyScalar(.5))); return paint(g, hex); };
  const quads = (Q, hex) => { const T = []; for (const [a, b, c, d] of Q) T.push(...a, ...b, ...c, ...a, ...c, ...d); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.computeVertexNormals(); return paint(g, hex); };
  const oct = (r1, r2, y0, y1, hex, x = 0, z = 0) => { const g = new THREE.CylinderGeometry(r1, r2, y1 - y0, 8, 1, far && r2 > 1.2); g.rotateY(Math.PI / 8); return paint(g, hex, x, (y0 + y1) / 2, z); };
  const knob = (r, hex, x, y, z) => paint(new THREE.IcosahedronGeometry(r, far ? 0 : 1), hex, x, y, z);
  const finial = (o, x, y, z, h) => o.add('gold', far ? null : cyl(.03, .09, h * .75, AU, 5, x, y - .2 + h * .375, z), paint(new THREE.IcosahedronGeometry(h * .16, 0), AU, x, y + h * .32, z), cyl(.004, .07, h * .5, AU, 5, x, y + h * .75, z), far ? null : box(h * .34, .05, .05, AU, x, y + h * .66, z));

  // ---------- Gothic windows: a pale frame of pointed lights let into the wall. Faces +z, wall face at z = 0, sill at y = 0
  function win(w, h, L, tiers = 2, o = {}) {
    const s = set(), f = o.push ?? 0, W = w + .55, H = h + .5;
    if (far) { s.add('stone', box(W, H, .3, PO, 0, h / 2, .02 + f)); s.add('window', box(w * .82, h * .86, .1, GL, 0, h / 2, .16 + f)); return s; }
    const holes = [], p = w / L, th = h / tiers; for (let t = 0; t < tiers; t++) for (let i = 0; i < L; i++) { const x = (i - (L - 1) / 2) * p, top = t === tiers - 1; holes.push(archPts(p - .2, th - .2, top ? 'pointed' : 'flat', 3).map(([a, b]) => [a + x, b + t * th + .1])); }
    s.add('stone', put(plate([[-W / 2, -.2], [W / 2, -.2], [W / 2, h + .3], [-W / 2, h + .3]], .46, PO, holes), { at: [0, 0, -.12 + f] }), box(W + .5, .2, .5, PO2, 0, -.2, .14 + f), box(W + .4, .17, .34, PO2, 0, h + .36, .1 + f), [-1, 1].map(a => box(.17, .75, .3, PO2, a * (W / 2 + .12), h + .03, .08 + f)));
    s.add('window', box(w, h, .05, GL, 0, h / 2, -.27 + f)); return s;
  }
  // one storey of wall between y0 and y1 with windows [{x,y,w,h,n,t}]; z = 0 is its face
  function storey(w, y0, y1, wins, hex) {
    const s = set(), h = y1 - y0; s.add('stone', far || !wins.length ? box(w, h, .5, hex, 0, y0 + h / 2, -.25) : put(plate([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], .5, hex, wins.map(q => [[q.x - q.w / 2 - .2, q.y - .1], [q.x + q.w / 2 + .2, q.y - .1], [q.x + q.w / 2 + .2, q.y + q.h + .2], [q.x - q.w / 2 - .2, q.y + q.h + .2]])), { at: [0, y0, -.25] }));
    for (const q of wins) into(s, win(q.w, q.h, q.n, q.t ?? 2), { at: [q.x, y0 + q.y, 0] }); if (!far && h > 5) { // a frieze of lozenges under the windows
      const n = Math.round(w / 1.16), p = (w - .5) / n; for (let i = 0; i <= n; i++) { const x = (i - n / 2) * p; s.add('stone', box(.13, .62, .16, PO2, x, y0 + .52, .04)); if (i < n) s.add('stone', box(.36, .36, .12, PO, x + p / 2, y0 + .52, .03, 0, 0, Math.PI / 4)); } }
    return s;
  }
  // shield of the City's red cross on white
  const shield = (h) => { const s = set(), w = h * .82; s.add('paint', plate([[-w / 2, h], [-w / 2, h * .42], [-w * .3, h * .15], [0, 0], [w * .3, h * .15], [w / 2, h * .42], [w / 2, h]], .14, WH), box(w * .2, h * .86, .05, RED, 0, h * .54, .08), box(w * .96, h * .17, .05, RED, 0, h * .62, .08)); return s; };
  // four-centred arch
  const tud = (hw, ys, ya, n = far ? 4 : 9) => { const r = [], q = t => [hw * ((1 - t) ** 2 + 2 * t * (1 - t) * .95), ys * (1 - t) ** 2 + 2 * t * (1 - t) * (ys + (ya - ys) * .8) + t * t * ya]; r.push([hw, 0]); for (let i = 0; i <= n; i++) r.push(q(i / n)); return [...r, ...r.slice(0, -1).reverse().map(([x, y]) => [-x, y])]; };
  const band = (a, b, d, hex) => plate([...a, ...[...b].reverse()], d, hex);
  const crenel = (w, h, n, d, hex) => { const p = [[-w / 2, 0], [w / 2, 0]], s = w / (n * 2 - 1); for (let i = 0; i < n; i++) { const x = w / 2 - i * 2 * s; p.push([x, h], [x - s, h]); if (i < n - 1) p.push([x - s, h * .6], [x - 2 * s, h * .6]); } return plate(p, d, hex); };
  const pinn = (o, x, z, y, w, h) => { o.add('stone', box(w, h * .45, w, PO, x, y + h * .225, z), box(w * 1.35, h * .05, w * 1.35, PO2, x, y + h * .46, z), put(spire(w * .5, h * .48, h, PO, 4, .02), { at: [x, y, z] })); };

  // ---------- one main tower, centred on its own arch. +z looks along the high walkways, -z towards the bank
  const FX = 9.7, FZ = 5.2, TX = 9.3, TZ = 4.8, LV = [11.4, 18.6, 25.6, 32.2, 39.2];
  function tower() {
    const o = set(), road = tud(7, 5.2, 9.4);
    // the road goes through: both legs and the vault are one block
    o.add('stone', plate([[FX, 0], [FX, LV[0]], [-FX, LV[0]], [-FX, 0], ...[...road].reverse()], FZ * 2, GR), box(18.3, 28, 9.4, DK, 0, LV[0] + 14, 0));
    for (const s of [-1, 1]) {
      o.add('stone', put(band(tud(7.62, 5.2, 10.0), tud(6.88, 5.2, 9.28), .5, PO), { at: [0, 0, s * (FZ + .02)] }), far ? null : put(band(tud(7.9, 5.3, 10.36), tud(7.6, 5.2, 9.98), .7, PO2), { at: [0, 0, s * (FZ + .1)] }), box(.62, .5, 1.1, PO2, s * 7.3, 5.15, FZ - .05), box(.62, .5, 1.1, PO2, s * 7.3, 5.15, -FZ + .05));
      o.add('stone', box(.24, 1.1, 10.2, PO2, s * 6.98, .55, 0), box(.2, .22, 10.2, PO, s * 6.97, 5.1, 0));
      // blind tracery in the spandrels
      if (!far) for (const a of [-1, 1]) o.add('stone', put(plate([[0, 0], [3.1, 0], [3.1, -3.0]].map(([x, y]) => [a * x, y]).sort((p, q) => 0), .2, PO2, [[[1.5, -.28], [2.8, -.28], [2.8, -1.7]].map(([x, y]) => [a * x, y])]), { at: [a * 4.55, 10.9, s * (FZ + .08)] }));
    }
    // steelwork showing under the vault, with lanterns
    if (!far) {
      for (const z of [-3.6, -1.2, 1.2, 3.6]) o.add('paint', put(band(tud(7.02, 5.25, 9.42), tud(6.72, 5.2, 9.1), .34, BL), { at: [0, 0, z] }), put(band(tud(6.76, 5.2, 9.14), tud(6.68, 5.2, 9.05), .56, WH), { at: [0, 0, z] }));
      for (const [x, y] of [[0, 9.15], [2.9, 8.65], [-2.9, 8.65], [5.3, 7.75], [-5.3, 7.75]]) o.add('paint', box(.26, .34, 10, BL, x, y, 0));
      for (const z of [-2.4, 0, 2.4]) { o.add('paint', box(.05, 1.1, .05, BD, 0, 8.5, z), oct(.05, .3, 7.86, 8.12, BD, 0, z), oct(.2, .12, 7.1, 7.22, BD, 0, z)); o.add('glow', oct(.26, .17, 7.22, 7.86, 0xffe2ae, 0, z)); }
      for (const s of [-1, 1]) { // staff doors and wall lights in the passage
        for (const z of [-2.4, 2.4]) o.add('glow', knob(.16, 0xffe2ae, s * 6.72, 3.5, z)), o.add('paint', box(.3, .1, .1, BD, s * 6.85, 3.3, z));
        o.add('stone', put(plate([[-1, 0], [1, 0], [1, 3.4], [-1, 3.4]], .24, PO, [archPts(1.4, 3, 'segment', 6)]), { at: [s * 6.96, .02, 0], rot: [0, -s * Math.PI / 2, 0] })); o.add('paint', box(.06, 2.9, 1.4, BD, s * 6.94, 1.5, 0), box(.05, 2.5, .05, WH, s * 6.9, 1.5, 0));
      }
    }
    // string courses run right round
    const slab = (y0, y1, e, hex) => o.add('stone', box((FX + e) * 2, y1 - y0, (FZ + e) * 2, hex, 0, (y0 + y1) / 2, 0));
    slab(LV[0] - .55, LV[0] - .3, .14, PO2); for (const y of LV) slab(y - .22, y + .2, .3, PO); if (!far) for (const y of LV.slice(0, 4)) slab(y + .85, y + 1.0, .1, PO2);
    // storeys: the wide faces look up and down the road, the narrow ones along the river
    const W = 15.4, w = 6.7;
    for (let i = 0; i < 4; i++) {
      const y0 = LV[i], y1 = LV[i + 1], tone = i % 2 ? GR2 : GR, H = y1 - y0;
      for (const s of [1, -1]) {
        const side = i === 3 && s === 1 ? [] : [-1, 1].map(a => ({ x: a * 5, y: 1.7, w: 1.9, h: H - 3.3, n: 2 }));
        into(o, storey(W, y0, y1, [{ x: 0, y: 1.35, w: 4.1, h: H - 2.5, n: 4 }, ...side], tone), { at: [0, 0, s * FZ], rot: [0, s > 0 ? 0 : Math.PI, 0] });
        into(o, storey(w, y0, y1, [{ x: 0, y: 1.35, w: 3.2, h: H - 2.5, n: 3 }], tone), { at: [s * FX, 0, 0], rot: [0, s * Math.PI / 2, 0] });
      }
    }
    for (const s of [1, -1]) {
      const back = { rot: [0, s > 0 ? 0 : Math.PI, 0] }, f = set(), r = set();
      // road face: buttress strips, a balcony over the arch with shields, a corbel table
      f.add('stone', [-3.05, 3.05].map(x => [box(.6, 27.6, .5, PO, x, 25.3, FZ + .12), far ? null : [1, 2, 3].map(j => box(.78, .5, .7, PO2, x, LV[j], FZ + .16))]));
      for (const x of [-3.05, 3.05]) pinn(f, x, FZ + .15, 39.2, .75, 5.2);
      f.add('stone', box(6.6, .3, 1.5, PO, 0, 11.75, FZ + .75), box(6.6, .16, .3, PO, 0, 13.05, FZ + 1.36)); if (!far) { f.add('stone', put(plate([[-3.3, 0], [3.3, 0], [3.3, 1.1], [-3.3, 1.1]], .16, PO, Array.from({ length: 11 }, (_, i) => archPts(.4, .8, 'pointed', 2).map(([x, y]) => [x + (i - 5) * .58, y + .14]))), { at: [0, 11.9, FZ + 1.36] }), [-2.7, -.9, .9, 2.7].map(x => [box(.4, .5, 1.1, PO2, x, 11.4, FZ + .55), box(.4, .5, .6, PO2, x, 10.95, FZ + .3)])); into(f, shield(1.5), { at: [0, 11.55, FZ + 1.55] }); for (const a of [-1, 1]) into(f, shield(1.15), { at: [a * 5, 12.0, FZ + .16] }); }
      if (!far) f.add('stone', Array.from({ length: 17 }, (_, i) => box(.34, .5, .45, PO2, (i - 8) * .88, 38.8, FZ + .2)));
      // parapet and the great dormer
      f.add('stone', far ? box(15.2, 1.1, .3, PO, 0, 39.9, FZ + .1) : put(crenel(15.2, 1.45, 13, .3, PO), { at: [0, 39.35, FZ + .12] }));
      const G = (w, sh, top, win1) => { const g = set(), ot = [[-w / 2, 0], [w / 2, 0], [w / 2, sh], [0, top], [-w / 2, sh]]; g.add('stone', far ? put(plate(ot, .6, PO2), { at: [0, 39.2, -.3] }) : put(plate(ot, .6, GR, [[[-win1 / 2 - .2, 1.2], [win1 / 2 + .2, 1.2], [win1 / 2 + .2, sh + .3], [-win1 / 2 - .2, sh + .3]]]), { at: [0, 39.2, -.3] })); into(g, win(win1, sh - 1.1, 3, 2), { at: [0, 40.5, 0] }); const e = .35; for (const a of [-1, 1]) g.add('stone', beam([a * (w / 2 + .3), 39.2 + sh - .25, -.25], [0, 39.2 + top + .15, -.25], .85, .3, PO)); if (!far) { g.add('stone', put(cyl(.5, .5, .2, PO, 10, 0, 0, 0, Math.PI / 2), { at: [0, 39.2 + sh + (top - sh) * .42, .02] })); g.add('window', cyl(.33, .33, .06, GL, 10, 0, 39.2 + sh + (top - sh) * .42, .13, Math.PI / 2)); } finial(g, 0, 39.2 + top + .2, -.25, 1.4); return g; };
      into(f, G(5.5, 5.2, 9.8, 3), { at: [0, 0, FZ + .1] }); f.add('roof', put(k.roof(5.2, 5.2, 4.5, SL, 'gable', 0), { at: [0, 44.3, 2.6], rot: [0, Math.PI / 2, 0] }), box(5.2, 5.2, 4.8, DK, 0, 41.8, 2.4));
      into(o, f, back);
      // river face: lead-topped balcony at the third floor, gabled dormer
      r.add('stone', box(4.7, .3, 1.35, PO, 0, 25.85, FX + .65), box(4.7, .16, .28, PO, 0, 27.1, FX + 1.2)); if (!far) { r.add('stone', put(plate([[-2.35, 0], [2.35, 0], [2.35, 1.05], [-2.35, 1.05]], .15, PO, Array.from({ length: 8 }, (_, i) => archPts(.38, .76, 'pointed', 2).map(([x, y]) => [x + (i - 3.5) * .56, y + .14]))), { at: [0, 26, FX + 1.2] }), [-1.8, 0, 1.8].map(x => [box(.4, .5, 1, PO2, x, 25.5, FX + .5), box(.4, .5, .55, PO2, x, 25.05, FX + .28)]), Array.from({ length: 7 }, (_, i) => box(.34, .5, .45, PO2, (i - 3) * .88, 38.8, FX + .2))); into(r, shield(1.3), { at: [0, 25.9, FX + 1.36] }); }
      r.add('stone', far ? box(6.4, 1.1, .3, PO, 0, 39.9, FX + .1) : put(crenel(6.4, 1.45, 6, .3, PO), { at: [0, 39.35, FX + .12] }));
      into(r, G(4.4, 4.2, 8, 2.4), { at: [0, 0, FX + .08] }); r.add('roof', put(k.roof(4.6, 4.1, 3.7, SL, 'gable', 0), { at: [0, 43.4, FX - 2.4], rot: [0, Math.PI / 2, 0] }), box(4.1, 4.2, 4.4, DK, 0, 41.3, FX - 2.3));
      into(r, win(2.4, 3.2, 2, 1, { push: .3 }), { at: [0, 6.3, FX] });
      r.add('stone', far ? null : put(plate([[-1.25, 0], [1.25, 0], [1.25, 4.1], [-1.25, 4.1]], .4, PO, [archPts(1.7, 3.5, 'pointed', 5)]), { at: [0, .05, FX + .18] })); r.add('paint', box(1.7, 3.3, .1, BD, 0, 1.75, FX + .12));
      into(o, r, { rot: [0, s * Math.PI / 2, 0] });
    }
    // corner turrets
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const x = a * TX, z = b * TZ, R = 1.72, t = [oct(R, R, 0, 40, GR2, x, z), oct(R + .1, R + .38, 0, 1.6, PO2, x, z)];
      for (const y of far ? [LV[1], LV[3]] : [5.2, ...LV]) t.push(oct(R + .26, R + .16, y - .25, y + .22, PO, x, z)); if (!far) for (const y of [3, 8.2, ...LV.slice(0, 4).map(v => v + 3.6)]) t.push(oct(R + .1, R + .1, y, y + .18, PO2, x, z));
      for (let i = 0; i < 8; i++) { const q = (i + .5) / 8 * Math.PI * 2, c = Math.sin(q), d = Math.cos(q); if (!far) t.push(box(.3, 37.6, .3, PO, x + c * (R - .02), 20.4, z + d * (R - .02), 0, q, 0)); }
      // slit windows on the outward sides
      if (!far) for (let i = 0; i < 8; i++) { const q = i / 8 * Math.PI * 2, c = Math.sin(q), d = Math.cos(q); if (c * a < -.1 || d * b < -.1) continue; const ap = R * Math.cos(Math.PI / 8); for (let j = 0; j < 4; j++) { const y = LV[j] + 1.4; t.push(box(.62, 1.9, .1, PO, x + c * ap, y + .95, z + d * ap, 0, q, 0)); o.add('window', box(.3, 1.55, .06, GL, x + c * (ap + .05), y + .95, z + d * (ap + .05), 0, q, 0)); } }
      // open belfry stage, gablets and spire
      t.push(oct(R + .42, R + .1, 39.2, 40.1, PO, x, z), oct(R - .12, R - .12, 40, 44.4, PO2, x, z), oct(R + .22, R + .02, 44.2, 44.7, PO, x, z), oct(.07, R - .15, 44.7, 50.6, PO, x, z));
      for (let i = 0; i < 8; i++) { const q = i / 8 * Math.PI * 2, c = Math.sin(q), d = Math.cos(q), ap = (R - .12) * Math.cos(Math.PI / 8); if (far) { if (i === (a > 0 ? 2 : 6)) o.add('glass', box(.6, 2.8, .06, 0x1b2024, x + c * ap, 42.1, z + d * ap, 0, q, 0)); continue; }
        o.add('glass', put(plate(archPts(.62, 3.2, 'pointed', 2), .05, 0x1b2024), { at: [x + c * (ap + .01), 40.5, z + d * (ap + .01)], rot: [0, q, 0] })); t.push(put(plate([[-.6, 0], [.6, 0], [0, 1.35]], .14, PO), { at: [x + c * (R + .02), 44.6, z + d * (R + .02)], rot: [-.12, q, 0] }));
        const e = q + Math.PI / 8; t.push(box(.24, 4.2, .24, PO, x + Math.sin(e) * (R - .08), 42.2, z + Math.cos(e) * (R - .08), 0, e, 0)); if (i % 2) for (const u of [.3, .55, .78]) t.push(paint(new THREE.OctahedronGeometry(.13, 0), PO, x + Math.sin(e) * (R - .15) * (1 - u), 44.7 + 5.9 * u, z + Math.cos(e) * (R - .15) * (1 - u))); }
      o.add('stone', t); finial(o, x, 50.5, z, 1.7);
    }
    // the steep slate roof, its lead hips, crest and spirelet
    const B = [9.1, 4.7, 39.6], T = [4.3, 1.0, 52.6], c4 = ([x, z, y]) => [[x, y, z], [x, y, -z], [-x, y, -z], [-x, y, z]], lo = c4(B), hi = c4(T);
    o.add('roof', quads([0, 1, 2, 3].map(i => [lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]]), SL), [0, 1, 2, 3].map(i => beam(lo[i], hi[i], .32, .32, LEAD)), box(8.9, .35, 2.3, LEAD, 0, 52.7, 0));
    if (!far) for (const s of [-1, 1]) { for (const x of [-4.6, 4.6]) { const y = 44.2, z = B[1] + (T[1] - B[1]) * (y - B[2]) / (T[2] - B[2]); o.add('roof', box(1.15, 1.7, 1.5, LEAD, x, y + .6, s * (z - .35)), put(k.roof(1.6, 1.5, 1.1, SL, 'gable', 0), { at: [x, y + 1.45, s * (z - .3)], rot: [0, Math.PI / 2, 0] })); o.add('window', box(.8, 1.2, .08, GL, x, y + .65, s * (z + .42))); }
      o.add('gold', box(8.6, .06, .06, AU, 0, 53.55, s * 1.0), Array.from({ length: 15 }, (_, i) => cyl(.01, .055, .95, AU, 4, (i - 7) * .6, 53.3, s * 1.0))); }
    o.add('roof', oct(1.0, 1.25, 52.8, 53.6, LEAD), oct(.62, .62, 53.6, 55.4, SL), oct(1.12, .95, 55.3, 55.6, LEAD), oct(.05, .98, 55.6, 58.6, LEAD)); if (!far) for (let i = 0; i < 8; i++) { const q = (i + .5) / 8 * Math.PI * 2; o.add('roof', box(.16, 1.9, .16, LEAD, Math.sin(q) * .9, 54.5, Math.cos(q) * .9, 0, q, 0)); }
    finial(o, 0, 58.4, 0, 1.55); for (const x of [-4.1, 4.1]) finial(o, x, 52.9, 0, 1.6);
    return o;
  }

  // ---------- the river pier: the map's outline, a little larger so that it wraps the embankment wall the game draws there
  const RING = [[-25.8, 36.5], [-26.8, 38.5], [-28.1, 41.5], [-26.3, 45.6], [-25.1, 47.2], [-23, 49.2], [-20.6, 50.7], [-17.7, 51.7], [-15.1, 51.9], [-9.75, 51.9], [9.95, 51.9], [16.2, 51.8], [18.3, 51.6], [21.7, 50.3], [25, 47.6], [26.3, 46], [27.6, 44], [28.6, 41.2], [27.1, 37.6], [25.8, 35.7], [24.1, 34], [21.9, 32.6], [19.2, 31.3], [16.1, 30.5], [9.9, 30.55], [-9.95, 30.7], [-15.7, 30.9], [-18.2, 31.3], [-22, 33], [-24.1, 34.8]].map(([u, v]) => [u, -v]);
  const N = RING.length, NRM = RING.map((p, i) => { const a = RING[(i + N - 1) % N], b = RING[(i + 1) % N], n = (p, q) => { const x = q[1] - p[1], z = p[0] - q[0], l = Math.hypot(x, z); return [x / l, z / l]; }, m = n(a, p), o = n(p, b), x = m[0] + o[0], z = m[1] + o[1], l = Math.hypot(x, z), c = (m[0] * o[0] + m[1] * o[1] + 1) / 2; return [x / l / Math.sqrt(c), z / l / Math.sqrt(c)]; });
  const SG = Math.sign(NRM[17][0]); // make normals point outwards whichever way the ring runs
  const sweep = (prof, hex, skip) => { const Q = [], at = (i, [o, y]) => { i %= N; return [RING[i][0] + SG * NRM[i][0] * o, y, RING[i][1] + SG * NRM[i][1] * o]; }; for (let i = 0; i < N; i++) { if (skip?.(i)) continue; for (let j = 0; j < prof.length - 1; j++) { const q = [at(i, prof[j]), at(i + 1, prof[j]), at(i + 1, prof[j + 1]), at(i, prof[j + 1])]; Q.push(SG > 0 ? q.reverse() : q); } } return quads(Q, hex); };
  function pier() {
    const o = set(), gap = i => Math.abs(RING[i][0]) < 10 && Math.abs(RING[(i + 1) % N][0]) < 10, tide = g => k.shade(g, (x, y, z, c) => { if (y < -4) c.multiplyScalar(.45).lerp(new THREE.Color(0x2c3322), .35); });
    o.add('stone', k.prism(RING.map(p => [...p]), -.4, -.14, DK), tide(sweep([[1.25, -5.7], [1.05, -4.1], [.98, -3.7], [.55, -1.0]], GR)), sweep([[.5, -1.05], [.95, -.8], [.95, -.45], [.55, -.2], [.5, -.12], [-.4, -.12]], PO2), sweep([[.42, -.2], [.42, .95], [.62, 1.0], [.62, 1.22], [.3, 1.36], [-.3, 1.36], [-.5, 1.22], [-.5, 1.0], [-.38, .95], [-.38, 0]], PO, gap));
    for (const s of [-1, 1]) for (const z of [-30.6, -51.9]) { const x = s * 9.95; o.add('stone', box(1.5, 2.3, 1.5, PO2, x + s * .5, .75, z), box(1.8, .25, 1.8, PO, x + s * .5, 1.95, z), put(spire(.8, 0, .7, PO, 4), { at: [x + s * .5, 2.05, z] })); o.add('gold', knob(.16, AU, x + s * .5, 2.85, z)); }
    // control cabins on the ends of the pier
    for (const [x, z] of [[-15.6, -41.4], [18.2, -36.4]]) { o.add('stone', oct(2.7, 2.8, 0, 3.6, GR, x, z), oct(2.95, 3.0, 0, .7, PO2, x, z), oct(3.0, 2.85, 3.3, 3.75, PO, x, z)); o.add('roof', oct(.25, 2.95, 3.75, 6.3, SL, x, z)); finial(o, x, 6.2, z, 1.1); for (let i = 0; i < 8; i++) { const q = i / 8 * Math.PI * 2, r = 2.75 * Math.cos(Math.PI / 8); into(o, far ? set() : win(1.15, 1.6, 2, 1, { push: .28 }), { at: [x + Math.sin(q) * (r - .02), far ? 0 : 1.2, z + Math.cos(q) * (r - .02)], rot: [0, q, 0] }); } }
    return o;
  }

  // ---------- painted railings over the deck edge. They enclose the plain stone parapet of the map (0.44 m thick, 1.08 m high)
  const cards = [];
  function lamp(o, x, y, z) { if (far) return void o.add('glow', box(.4, .6, .4, 0xffe6b8, x, y + 3.8, z)); o.add('paint', oct(.09, .2, y, y + .7, BD, x, z), oct(.055, .085, y + .7, y + 3.4, BL, x, z), oct(.13, .13, y + 1.5, y + 1.62, WH, x, z), oct(.2, .07, y + 3.3, y + 3.5, BD, x, z), oct(.03, .36, y + 4.2, y + 4.52, BD, x, z)); if (!far) o.add('gold', paint(new THREE.IcosahedronGeometry(.08, 0), AU, x, y + 4.58, z)); o.add('glow', oct(.3, .2, y + 3.5, y + 4.2, 0xffe6b8, x, z)); }
  function rail(o, C, pts, low, lampEvery = 0, bay = 2.75, y = 0) { // pts [[x,z],...]
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / bay)), a = Math.atan2(x1 - x0, z1 - z0), P = t => [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t], m = P(.5), bar = (w, h, yy, hex) => box(w, h, L + .02, hex, m[0], yy + y, m[1], 0, a, 0);
      o.add('paint', bar(.5, 1.2, .56, far ? 0x6b92ae : BD), bar(.74, .13, 1.31, BL), far ? null : [bar(.6, .1, 1.2, WH), bar(.66, .16, .2, BL), bar(.6, .06, .31, WH)]); if (low !== null) o.add('paint', bar(.52, -low, low / 2, BL), far ? null : [bar(.86, .16, low + .02, BL), bar(.84, .14, -.08, BL), bar(.7, .1, -.2, WH)]);
      for (let j = 0; j <= n; j++) { const [x, z] = P(j / n); if (far) { if (j % 8 === 0) o.add('paint', box(.72, 1.4, .3, BL, x, .7 + y, z, 0, a, 0)); } else { o.add('paint', box(.72, 1.34, .3, BL, x, .69 + y, z, 0, a, 0), box(.84, .14, .42, WH, x, 1.41 + y, z, 0, a, 0)); if (low !== null) o.add('paint', box(.72, -low - .2, .16, BL, x, low / 2 - .05, z, 0, a, 0)); }
        if (lampEvery && j % lampEvery === (lampEvery >> 1)) lamp(o, x, 1.4 + y, z);
        if (j < n) { const [cx, cz] = P((j + .5) / n); for (const s of [-1, 1]) C.push(put(k.card(L / n - .3, .8), { at: [cx + s * .262 * Math.cos(a), .745 + y, cz - s * .262 * Math.sin(a)], rot: [0, a + s * Math.PI / 2, 0] })); } }
    }
  }
  const css = h => '#' + h.toString(16).padStart(6, '0');
  const tracery = (c, w, h) => { // cast-iron Gothic panel: pointed arches between two roundels
    c.fillStyle = css(BD); c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,15,35,.5)'); g.addColorStop(.25, 'rgba(0,15,35,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.lineCap = 'round';
    const go = f => { c.save(); c.translate(4, 6); c.strokeStyle = 'rgba(8,28,52,.55)'; f(); c.restore(); c.strokeStyle = css(WH); f(); };
    go(() => { const n = 6, x0 = h * 1.0, p = (w - 2 * x0) / n; c.lineWidth = h * .055; for (let i = 0; i < n; i++) { const x = x0 + i * p; c.beginPath(); c.moveTo(x, h); c.lineTo(x, h * .5); c.quadraticCurveTo(x, h * .22, x + p / 2, h * .08); c.quadraticCurveTo(x + p, h * .22, x + p, h * .5); c.lineTo(x + p, h); c.stroke(); c.beginPath(); c.arc(x + p / 2, h * .48, p * .2, 0, 7); c.stroke(); } });
    for (const x of [h * .5, w - h * .5]) { go(() => { c.lineWidth = h * .06; c.beginPath(); c.arc(x, h / 2, h * .4, 0, 7); c.stroke(); c.lineWidth = h * .04; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.beginPath(); c.arc(x + Math.cos(a) * h * .17, h / 2 + Math.sin(a) * h * .17, h * .14, 0, 7); c.stroke(); } }); c.fillStyle = css(RED); c.beginPath(); c.arc(x, h / 2, h * .085, 0, 7); c.fill(); }
    c.strokeStyle = css(BL); c.lineWidth = h * .07; c.strokeRect(0, 0, w, h);
  };
  const railing = list => far ? [] : [k.decal(k.merge(list), 768, 256, tracery, { key: 'tower-bridge-rail', rough: .35, glow: .16 })];

  // ---------- the stiffened chains: two crescent trusses a side, meeting at a pin near the deck
  const line = (pts, v) => { let i = 0; while (i < pts.length - 2 && Math.abs(v) > Math.abs(pts[i + 1][1])) i++; const [a, b] = [pts[i], pts[i + 1]], t = (v - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * t; };
  function truss(o, X, v0, y0, v1, y1, sU, sL, n) {
    const p = (t, s) => { const v = v0 + (v1 - v0) * t; return [X(v), y0 + (y1 - y0) * t - s * 4 * t * (1 - t), v]; };
    if (far) n = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; for (const s of [sU, sL]) { o.add('paint', beam(p(a, s), p(b, s), .62, .5, BL)); if (!far) o.add('paint', beam(p(a, s).map((q, j) => q + (j === 1 ? .27 : 0)), p(b, s).map((q, j) => q + (j === 1 ? .27 : 0)), .86, .09, WH)); }
      if (i && i < n - 1 || far) o.add('paint', beam(p(a, sU), p(b, sL), .2, .26, WH)); if (i && i < n - 1) o.add('paint', beam(p(a, sL), p(b, sU), .28, .2, WH)); if (i) o.add('paint', beam(p(a, sU), p(a, sL), .4, .3, BL)); if (i && !far) for (const s of [sU, sL]) { const q = p(a, s); o.add('paint', cyl(.42, .42, .8, BD, 10, ...q, 0, 0, Math.PI / 2)); } }
    if (!far) for (let i = 1; i < n * 2; i++) { const q = p(i / n / 2, sU); o.add('glow', box(.9, .06, .08, 0xfff0d0, q[0], q[1] + .1, q[2])); }
    // hangers down to the deck
    for (let i = 1; i < n; i++) { const q = p(i / n, sL); if (q[1] > 2.2 && !far) o.add('paint', k.rod(q, [q[0], 1.3, q[2]], .075, WH, .075, 5), far ? null : oct(.15, .15, 1.4, 1.95, BL, q[0], q[2])); }
  }
  const EDGE = { ne: [[9.8, -52.2], [9.7, -98.3], [9.95, -134.6]], nw: [[-9.5, -52.2], [-9.2, -130.3], [-8.85, -134.6]], se: [[9.2, 52.2], [10.5, 134.6]], sw: [[-10.3, 52.2], [-9.1, 134.6]] };
  function side(o, pts) {
    const s = Math.sign(pts[0][1]), X = v => line(pts, v), LOW = 107;
    rail(o, cards, pts, -1.85, 10); truss(o, X, s * 46.2, 32.4, s * LOW, 2.6, .7, 5.6, 14); truss(o, X, s * 135.4, 12.0, s * LOW, 2.6, .25, 2.7, 7);
    const x = X(s * LOW); o.add('paint', cyl(.85, .85, 1.0, BL, 16, x, 2.6, s * LOW, 0, 0, Math.PI / 2), cyl(.45, .45, 1.2, WH, 12, x, 2.6, s * LOW, 0, 0, Math.PI / 2), box(.8, 1.4, 1.6, BL, x, 1.5, s * LOW)); o.add('gold', cyl(.18, .18, 1.3, AU, 8, x, 2.6, s * LOW, 0, 0, Math.PI / 2));
  }

  // ---------- gate towers on the banks
  const AZ = 138.95;
  function gate() { // centred, -z towards the land
    const o = set(), hx = 11.3, hz = 3.4, top = 12.9, a = tud(7, 4.9, 8.3);
    o.add('stone', plate([[hx, 0], [hx, top], [-hx, top], [-hx, 0], ...[...a].reverse()], hz * 2, GR), box(hx * 2 + .5, .4, hz * 2 + .5, PO, 0, 9.35, 0), box(hx * 2 + .7, .5, hz * 2 + .7, PO, 0, top, 0), [-1, 1].map(s => box(.2, 1, hz * 2 - .2, PO2, s * 6.98, .5, 0)));
    for (const s of [1, -1]) {
      const f = set(); f.add('stone', put(band(tud(7.6, 4.9, 8.85), tud(6.9, 4.9, 8.2), .5, PO), { at: [0, 0, hz + .05] }), far ? box(18, 1, .3, PO, 0, 13.6, hz + .1) : put(crenel(18.4, 1.3, 15, .3, PO), { at: [0, 13.1, hz + .1] }));
      for (const x of [-5.6, -2.8, 0, 2.8, 5.6]) into(f, win(1.7, 2.1, 2, 1, { push: .3 }), { at: [x, 10.05, hz] }); for (const x of [-8.35, 8.35]) into(f, far ? set() : win(.7, 2.2, 1, 1, { push: .3 }), { at: [x, 5.6, hz] });
      if (!far) into(f, shield(1.3), { at: [0, 8.95, hz + .4] });
      // central stepped gable
      f.add('stone', put(plate([[-2.6, 0], [2.6, 0], [2.6, 2.6], [0, 5.9], [-2.6, 2.6]], .5, GR), { at: [0, 13.1, hz - .15] }), [-1, 1].map(q => beam([q * 2.85, 15.5, hz - .15], [0, 19.15, hz - .15], .7, .26, PO))); into(f, win(1.9, 2.1, 3, 1, { push: .3 }), { at: [0, 13.9, hz + .1] }); finial(f, 0, 19.1, hz - .15, 1.1);
      f.add('roof', put(k.roof(3.2, 5, 3.1, SL, 'gable', 0), { at: [0, 15.6, hz - 1.8], rot: [0, Math.PI / 2, 0] }), box(4.9, 2.6, 3, DK, 0, 14.3, hz - 1.8));
      into(o, f, { rot: [0, s > 0 ? 0 : Math.PI, 0] });
      into(o, far ? set() : win(2, 3, 2, 2, { push: .3 }), { at: [s * hx, 4.6, 0], rot: [0, s * Math.PI / 2, 0] }); o.add('stone', far ? null : put(crenel(4.6, 1.3, 4, .3, PO), { at: [s * (hx + .1), 13.1, 0], rot: [0, Math.PI / 2, 0] }));
      for (const x of [-1, 1]) { const X = x * (hx - .35), Z = s * (hz - .1), R = 1.45, t = [oct(R, R, 0, 15.4, GR2, X, Z), oct(R + .08, R + .3, 0, 1.4, PO2, X, Z), oct(R + .25, R + .05, 15.2, 15.7, PO, X, Z), oct(.06, R, 15.7, 20.2, PO, X, Z)]; for (const y of [4.9, 9.35, 12.9]) t.push(oct(R + .2, R + .12, y - .2, y + .2, PO, X, Z)); if (!far) for (let i = 0; i < 8; i++) { const q = (i + .5) / 8 * Math.PI * 2; t.push(box(.24, 14, .24, PO, X + Math.sin(q) * R, 8.2, Z + Math.cos(q) * R, 0, q, 0)); const e = i / 8 * Math.PI * 2, ap = R * Math.cos(Math.PI / 8); t.push(put(plate([[-.5, 0], [.5, 0], [0, 1.1]], .12, PO), { at: [X + Math.sin(e) * R, 15.65, Z + Math.cos(e) * R], rot: [-.12, e, 0] })); if (Math.sin(e) * x > -.1 && Math.cos(e) * s > -.1) o.add('glass', box(.34, 1.5, .06, 0x1b2024, X + Math.sin(e) * ap, 14.1, Z + Math.cos(e) * ap, 0, e, 0), box(.34, 1.7, .06, 0x1b2024, X + Math.sin(e) * ap, 11.1, Z + Math.cos(e) * ap, 0, e, 0)); } o.add('stone', t); finial(o, X, 20.1, Z, 1.2); }
    }
    const lo = [[9.9, 13.1, 3.1], [9.9, 13.1, -3.1], [-9.9, 13.1, -3.1], [-9.9, 13.1, 3.1]], hi = [[7.2, 20.6, .35], [7.2, 20.6, -.35], [-7.2, 20.6, -.35], [-7.2, 20.6, .35]]; o.add('roof', quads([0, 1, 2, 3].map(i => [lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]]), SL), box(14.6, .3, .9, LEAD, 0, 20.7, 0), [0, 1, 2, 3].map(i => beam(lo[i], hi[i], .26, .26, LEAD))); for (const x of [-7, 7]) finial(o, x, 20.7, 0, 1.3);
    if (!far) { for (const z of [-2, 0, 2]) o.add('paint', put(band(tud(7.02, 4.95, 8.32), tud(6.76, 4.9, 8.04), .3, BL), { at: [0, 0, z] })); o.add('paint', box(.05, .9, .05, BD, 0, 7.6, 0), oct(.05, .3, 7.0, 7.25, BD)); o.add('glow', oct(.26, .17, 6.4, 7.0, 0xffe2ae)); }
    // land ties run down behind to their anchor blocks
    for (const s of [-1, 1]) { const x = s * 10; for (const d of [-.32, .32]) o.add('paint', beam([x, 12.2 + d, -hz], [x, 1.1 + d, -hz - 12.5], .6, .34, BL)); if (!far) for (let i = 0; i < 9; i++) { const t = (i + .5) / 9; o.add('paint', box(.66, .5, .3, WH, x, 12.2 - 11.1 * t, -hz - 12.5 * t, .7, 0, 0)); } o.add('stone', box(1.5, 1.7, 2.6, PO2, x, .85, -hz - 12.8), box(1.75, .25, 2.85, PO, x, 1.75, -hz - 12.8), box(.6, 1.1, 10, GR, x, .55, -hz - 6.5), box(.8, .2, 10, PO, x, 1.15, -hz - 6.5)); }
    return o;
  }

  // ---------- high level walkways between the towers
  function walk(o, x) {
    const z = 36.3, y0 = 32.7, y1 = 37.1, w = 3.7, n = far ? 12 : 24, d = 2 * z / n;
    o.add('window', box(w - .5, y1 - y0 - .3, z * 2, 0x37464e, x, (y0 + y1) / 2, 0)); o.add('paint', box(w + .1, .34, z * 2, BL, x, y0, 0), box(w + .3, .3, z * 2, BL, x, y1, 0), box(w + .5, .1, z * 2, WH, x, y1 + .2, 0)); o.add('paint', box(w - .3, 1.05, z * 2, 0x86b4d0, x, y0 + .62, 0)); if (!far) for (let i = 0; i < n; i++) { const a = -z + i * d; o.add('paint', box(w - .3, .22, .24, WH, x, y0 - .25, a + d / 2), beam([x + (i % 2 ? 1 : -1) * (w / 2 - .3), y0 - .2, a], [x + w / 2 - .3, y0 - .2, a + d].map((q, j) => j ? q : x + (i % 2 ? -1 : 1) * (q - x)), .12, .1, WH)); } o.add('roof', put(k.roof(z * 2, w, .75, LEAD, 'gable', 0), { at: [x, y1 + .22, 0], rot: [0, Math.PI / 2, 0] }));
    for (const s of [-1, 1]) { const X = x + s * w / 2; o.add('paint', box(.2, .22, z * 2, WH, X, y0 + 1.15, 0), far ? null : box(.16, .12, z * 2, BL, X, y1 - .55, 0));
      for (let i = 0; i < n; i++) { const a = -z + i * d; o.add('paint', beam([X, y0 + .1, a], [X, y1 - .1, a + d], .13, .16, WH)); if (!far) o.add('paint', beam([X, y1 - .1, a], [X, y0 + .1, a + d], .1, .16, WH), box(.24, y1 - y0, .2, BL, X, (y0 + y1) / 2, a)); }
      // curved brackets under the ends
      for (const e of [-1, 1]) { const m = far ? 3 : 6, c = t => [X, y0 - 4.6 * (1 - t) ** 2 - .1, e * (z - t * 13)]; for (let i = 0; i < m; i++) { o.add('paint', beam(c(i / m), c((i + 1) / m), .34, .36, BL)); if (i && !far) o.add('paint', beam(c(i / m), [X, y0, c(i / m)[2]], .16, .2, WH), beam(c(i / m), [X, y0, c((i - 1) / m)[2]], .14, .16, WH)); } }
      if (!far) o.add('glow', box(.05, .06, z * 2 - 1, 0xffdca0, X + s * .12, y0 - .16, 0)); }
    // a crest at mid-river on the outer side
    const s = Math.sign(x), g = set(); if (!far) { g.add('paint', plate([[-2.2, 0], [2.2, 0], [2.2, .5], [1.1, .8], [0, 2.1], [-1.1, .8], [-2.2, .5]], .3, BL), box(4.6, .2, .4, WH, 0, 0, 0)); into(g, shield(1.5), { at: [0, .1, .2] }); finial(g, 0, 2, 0, 1); for (const a of [-1, 1]) into(g, shield(.9), { at: [a * 1.45, -1.6, .15] }); into(o, g, { at: [x + s * (w / 2 + .1), y1 + .1, 0], rot: [0, s * Math.PI / 2, 0] }); }
  }

  // painted steel picks up a little of the floodlighting too
  let glim; const steel = g => { if (!glim) { const base = k.materials().paint; glim = base.clone(); glim.name = 'paint-floodlit'; glim.onBeforeCompile = s => { base.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.86, .95, 1.) * (.13 - min(kN.y, 0.) * .1) * uNight;'); }; glim.customProgramCacheKey = () => base.customProgramCacheKey() + 'glim'; } return { geo: k.merge(g), mat: glim }; };

  // ---------- one bascule leaf. Pivot at the pier, leaf reaching +z to mid-river; y here is relative to the pivot
  const PY = -.9, PZ = 30.6;
  function leaf(r, l) { // r, l: rail x at [pier, middle] on +x and -x
    const o = set(), C = [], e = 30.55, z0 = .62, up = -PY;
    rail(o, C, [[r[0], z0], [r[1], e]], null, 0, 2.75, up); rail(o, C, [[l[0], z0], [l[1], e]], null, 0, 2.75, up); lamp(o, r[0] * .5 + r[1] * .5, up + 1.4, 15.6); lamp(o, l[0] * .5 + l[1] * .5, up + 1.4, 15.6);
    o.add('matte', box(18.4, .4, e - z0, 0x47484a, 0, up - .27, (e + z0) / 2)); for (const s of [-1, 1]) o.add('matte', box(4, .06, e - z0, 0x8d8b85, s * 7.3, up - .05, (e + z0) / 2)); o.add('matte', Array.from({ length: far ? 1 : 5 }, (_, i) => box(.12, .02, 4, 0xd9d8d0, 0, up - .06, 3.4 + i * 6)));
    const n = far ? 4 : 9, bot = t => up - 4.55 + 2.75 * (1 - (1 - t) ** 2) , top = up - .7;
    for (const [x0, x1, out] of [[r[0], r[1], 1], [l[0], l[1], 1], ...(far ? [] : [[3.2, 3.2, 0], [-3.2, -3.2, 0]])]) { const X = t => x0 + (x1 - x0) * t, Z = t => z0 + (e - z0) * t; o.add('paint', beam([X(0), top, z0], [X(1), top, e], out ? .56 : .4, 1.0, BL));
      if (out) o.add('paint', beam([X(0), up - .1, z0], [X(1), up - .1, e], .84, .14, BL), beam([X(0), top - .52, z0], [X(1), top - .52, e], .84, .12, WH));
      for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; o.add('paint', beam([X(a), bot(a), Z(a)], [X(b), bot(b), Z(b)], out ? .7 : .4, .34, BL), beam([X(a), bot(a), Z(a)], [X(a), top, Z(a)], .3, .3, BL)); if (i < n - 1) o.add('paint', beam([X(a), top - .4, Z(a)], [X(b), bot(b), Z(b)], .18, .2, WH), beam([X(a), bot(a), Z(a)], [X(b), top - .4, Z(b)], .22, .2, WH)); } }
    for (let i = 0; i <= (far ? 2 : 9); i++) { const t = i / (far ? 2 : 9); o.add('paint', box(18.6, .5, .3, BD, 0, up - .95, z0 + .2 + (e - z0 - .4) * t)); }
    const st = [steel(o.paint)]; return { parts: far ? {} : Object.fromEntries(slots(o).filter(s => s !== 'paint').map(s => [s, o[s]])), extra: [...st, ...railing(C)] };
  }

  // the stone is floodlit after dark: the shared stone material plus warm light thrown up from the piers and from every ledge
  let flood; function floodlit() {
    if (flood) return flood; const base = k.materials().stone, m = flood = base.clone(); m.name = 'stone-floodlit';
    m.onBeforeCompile = s => { base.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if (uNight > .02) { float y = max(kP.y, 0.), up = exp(-y / 13.) * .9 + exp(-max(y - 11.6, 0.) / 9.) * step(11.6, y) * .5 + exp(-max(y - 39.4, 0.) / 9.) * step(39.4, y) * 1.1 + .22; float f = kN.y > .6 ? .15 : .75 + .25 * abs(kN.z) - min(kN.y, 0.) * .4; totalEmissiveRadiance += diffuseColor.rgb * mix(vec3(1., .74, .45), vec3(1., .87, .68), clamp(y / 45., 0., 1.)) * up * f * uNight * FLOOD; }`.replace('FLOOD', '.55')); };
    m.customProgramCacheKey = () => base.customProgramCacheKey() + 'flood'; return m;
  }
  const lit = (o, xf) => { const g = k.merge(o.stone); delete o.stone; return { geo: xf ? put(g, xf) : g, mat: floodlit() }; };

  // ---------- put it together
  const O = set(), tw = tower(); into(tw, set()); const pr = pier(), gt = gate();
  into(O, tw, { at: [0, 0, -41.4] }); into(O, tw, { at: [0, 0, 41.4], rot: [0, Math.PI, 0] }); into(O, pr); into(O, pr, { rot: [0, Math.PI, 0] });
  into(O, gt, { at: [0, 0, -AZ] }); into(O, gt, { at: [0, 0, AZ], rot: [0, Math.PI, 0] });
  for (const e of Object.values(EDGE)) side(O, e); walk(O, 7.35); walk(O, -7.35);
  if (!far) for (const s of [-1, 1]) for (let v = 55; v < 134; v += 5.6) O.add('paint', box(18.6, .7, .35, BD, .2, -1.75, s * v));
  const HERE = { at: [C[0], 0, C[1]], rot: [0, YAW, 0] }, stone = lit(O, far ? HERE : null);
  const iron = steel(far ? put(O.paint, HERE) : O.paint); delete O.paint;
  const place = o => Object.fromEntries(slots(o).map(s => [s, put(o[s], HERE)])); // the far version is batched, so it carries no joint of its own
  return {
    parts: far ? place(O) : {}, extra: far ? [stone, iron] : [],
    joints: {
      bridge: { at: [C[0], 0, C[1]], rot: [0, YAW, 0], parts: far ? {} : Object.fromEntries(slots(O).map(s => [s, O[s]])), extra: far ? [] : [stone, iron, ...railing(cards)] },
      north: { at: [0, PY, -PZ], parent: 'bridge', ...leaf([9.8, 9.65], [-9.9, -9.85]) },
      south: { at: [0, PY, PZ], rot: [0, Math.PI, 0], parent: 'bridge', ...leaf([9.8, 9.85], [-9.5, -9.65]) },
    },
    animate(J, t, s) { const q = Math.min(1, Math.max(0, s.lift ?? 0)), a = q * q * (3 - 2 * q) * 1.45; J.north.rotation.x = -a; J.south.rotation.x = a; },
  };
}
