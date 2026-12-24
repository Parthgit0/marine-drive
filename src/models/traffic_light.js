// London traffic signal: slim black post, three-lens head on a white-edged board, low cycle signal, yellow WAIT box.
// The game puts its own lit lenses (balls, radius .088) at y 3.14, 2.86, 2.58 and z -0.25; the dark lens discs here sit so that they bulge out of them.
export const meta = {
  id: 'traffic_light', name: 'Traffic light',
  about: 'Feel under the yellow box: on many crossings a small cone spins when it is safe to walk, for people who cannot see the lights.',
  kind: 'street', far: 120,
};
const BLACK = 0x17191b, SOOT = 0x0d0e0f, DULL = 0x1f2224, YELLOW = 0xe3ab12, WHITE = 0xe9e8e0;
const LENS = [3.14, 2.86, 2.58], FACE = .286;

export function build(k, detail) {
  const { box, cyl, lathe, skin, put, paint, card, THREE } = k, far = detail > 0, paintP = [], matte = [], metal = [], extra = [];
  const hoop = (r1, r2, h, hex, n, ...p) => paint(new THREE.CylinderGeometry(r1, r2, h, n, 1, true), hex, ...p);
  // Everything is modelled facing +z, then turned to face -z.
  const turn = (g, yaw = 0) => put(g, { rot: [0, Math.PI + yaw, 0] });
  const ring = (w, h, r, n) => { const p = [], a = w / 2 - r, b = h / 2 - r; [[a, b], [-a, b], [-a, -b], [a, -b]].forEach(([x, y], q) => { for (let i = 0; i <= n; i++) { const t = (q + i / n) * Math.PI / 2; p.push([x + Math.cos(t) * r, y + Math.sin(t) * r]); } }); return p; };
  const face = (pts, y, z, hex) => paint(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))), hex, 0, y, z);
  const at = (pts, y, z) => pts.map(p => [p[0], p[1] + y, z]);
  /** Rounded box with a chamfered front edge, open at the back unless told otherwise. */
  const shell = (w, h, r, y, z0, z1, hex, { n = 2, ch = .012, back = true } = {}) => { const o = ring(w, h, r, n), i = ring(w - ch * 2, h - ch * 2, Math.max(.002, r - ch * .6), n), g = [skin([at(o, y, z0), at(o, y, z1 - ch)], hex, { closeU: true }), skin([at(o, y, z1 - ch), at(i, y, z1)], hex, { closeU: true }), face(i, y, z1, hex)]; if (back) g.push(put(face(o, 0, 0, hex), { at: [0, y, z0], rot: [0, Math.PI, 0] })); return g; };
  /** Cowl over a lens: long at the top, cut away towards the sides, with real thickness. */
  const cowl = (r, y, z, long, short, n, th = .005) => {
    const A = 2.2, pt = (R, i, f) => { const a = A - i / n * A * 2, u = Math.min(1, Math.max(0, (Math.abs(a) - .95) / (A - .95))), l = short + (long - short) * (1 - u * u * (3 - 2 * u)) - Math.abs(a) * .006; return [Math.sin(a) * R, y + Math.cos(a) * R, z + (f ? l : 0)]; };
    const L = (R, f) => Array.from({ length: n + 1 }, (_, i) => pt(R, i, f));
    return { out: skin([L(r, 0), L(r, 1)], DULL), inn: [skin([L(r - th, 1), L(r - th, 0)], SOOT), skin([L(r, 1), L(r - th, 1)], 0x4a4f53)] };
  };

  // ---------- post
  const seg = far ? 6 : 12;
  const dirt = g => k.shade(g, (x, y, z, c) => { if (y < .5) c.lerp(new THREE.Color(0x4a463e), .5 * (1 - y / .5)); });
  if (far) paintP.push(cyl(.057, .057, 3.4, BLACK, seg, 0, 1.7, 0));
  else {
    paintP.push(dirt(lathe([[.082, 0], [.08, .03], [.062, .05], [.0575, .07], [.0575, .5], [.0575, 3.39], [0, 3.415]], BLACK, seg)));
    // steel bands holding the low signal and the push button box, and the head brackets
    for (const y of [1.64, 1.36, 1.13, .97]) metal.push(hoop(.0595, .0595, .016, 0x9a9fa2, seg, 0, y, 0));
    for (const y of [3.31, 2.41]) { paintP.push(cyl(.07, .07, .05, DULL, 10, 0, y, 0)); matte.push(turn(box(.06, .045, .09, SOOT, 0, y, .09))); }
  }

  // ---------- head and backing board
  const bn = far ? 1 : 4, B = [.6, 1.2, .07], by = 2.86, bz = .125;
  const outer = ring(...B, bn), inner = ring(B[0] - .075, B[1] - .075, .04, bn);
  matte.push(turn([skin([at(outer, by, bz - .008), at(outer, by, bz)], 0x8d8f8c, { closeU: true }), put(face(outer, 0, 0, BLACK), { at: [0, by, bz - .008], rot: [0, Math.PI, 0] }), face(inner, by, bz, BLACK)]));
  paintP.push(turn(skin([at(outer, by, bz), at(inner, by, bz)], WHITE, { closeU: true })));
  if (far) matte.push(turn(shell(.29, .85, .03, by, .1, .262, BLACK, { n: 1, back: false })));
  if (!far) matte.push(turn(box(.27, .82, .034, DULL, 0, by, .1)));
  for (const y of LENS) {
    if (!far) { matte.push(turn(shell(.292, .274, .035, y, .124, .262, 0x1c1f21, { back: false }))); matte.push(turn(hoop(.106, .112, .026, 0x2c3033, 16, 0, y, .273, Math.PI / 2))); }
    matte.push(turn(paint(new THREE.CircleGeometry(.106, far ? 8 : 16), SOOT, 0, y, FACE)));
    const c = cowl(.116, y, .262, .205, .05, far ? 5 : 12); matte.push(turn([c.out, ...(far ? c.inn.slice(0, 1) : c.inn)]));
  }

  // ---------- low cycle signal at eye height for riders
  const cy = 1.5, step = .118, cz = .155;
  matte.push(turn(shell(.135, .375, .03, cy, .06, cz, BLACK, { n: far ? 1 : 2, back: !far })));
  if (!far) for (const i of [-1, 0, 1]) { const c = cowl(.05, cy + i * step, cz, .075, .022, 9, .003); matte.push(turn([c.out, c.inn[0]])); }

  // ---------- push button box, turned a little towards the pavement
  const yaw = -.5, py = 1.05, pz = .15;
  paintP.push(turn(shell(.13, .27, .018, py, .05, pz, YELLOW, { n: far ? 1 : 2, back: !far }), yaw));
  if (!far) {
    metal.push(turn([cyl(.027, .03, .008, 0xb9bdbf, 14, 0, py - .088, pz + .004, Math.PI / 2), cyl(.017, .019, .012, 0xd9dcdd, 12, 0, py - .088, pz + .012, Math.PI / 2)], yaw));
    metal.push(turn([cyl(.013, .007, .024, 0xaeb3b5, 8, .03, py - .147, .1)], yaw));                 // the little spinning cone
  }

  // ---------- lettering: WAIT glows; the instructions, dark cycle lenses and post number share one plain sheet
  if (!far) {
    const W = 384, H = 384, cut = (g, x, y, w, h) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, (x + a.getX(i) * w) / W, 1 - (y + h - a.getY(i) * h) / H); return g; };
    extra.push(k.decal(turn(card(.106, .053, 0, py + .096, pz + .001), yaw), 256, 128, (c, w, h) => { c.fillStyle = '#050505'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffb648'; c.font = `700 92px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WAIT', w / 2, h / 2 + 6, 226); }, { glow: 1, key: 'traffic-light-wait' }));
    const info = [turn(cut(card(.106, .1, 0, py + .012, pz + .001), 128, 0, 256, 240), yaw), turn(cut(paint(new THREE.CylinderGeometry(.0585, .0585, .042, 4, 1, true, -.65, 1.3), 0xffffff, 0, 2.02, 0), 128, 256, 256, 128))];
    [1, 0, -1].forEach((i, q) => info.push(turn(cut(paint(new THREE.CircleGeometry(.047, 14), 0xffffff, 0, cy + i * step, cz + .001), 0, q * 128, 128, 128))));
    extra.push(k.decal(k.merge(info), W, H, (c) => {
      const w = 256;
      ['#8c1a16', '#8a560c', '#0e7a48'].forEach((f, q) => { const x = 64, y = 64 + q * 128; c.fillStyle = '#0b0b0c'; c.fillRect(0, q * 128, 128, 128); c.strokeStyle = f; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(x + s * 26 + 17, y + 12); c.arc(x + s * 26, y + 12, 17, 0, 7); } c.moveTo(x - 26, y + 12); c.lineTo(x - 12, y - 14); c.lineTo(x + 16, y - 14); c.lineTo(x - 2, y + 12); c.lineTo(x - 26, y + 12); c.moveTo(x - 2, y + 12); c.lineTo(x - 15, y - 22); c.moveTo(x - 23, y - 22); c.lineTo(x - 8, y - 22); c.moveTo(x + 26, y + 12); c.lineTo(x + 13, y - 26); c.lineTo(x + 24, y - 28); c.stroke(); });
      c.save(); c.translate(128, 0); c.fillStyle = '#eceae2'; c.fillRect(0, 0, w, 240); c.fillStyle = '#17191b'; c.textAlign = 'center'; c.font = `700 40px ${k.FONT}`; c.fillText('Pedestrians', w / 2, 44); c.font = `500 31px ${k.FONT}`; c.fillText('push button and', w / 2, 82, 236); c.fillText('wait for signal', w / 2, 114, 236);
      const man = (x, f, walk) => { c.fillStyle = '#17191b'; c.fillRect(x - 40, 132, 80, 98); c.fillStyle = c.strokeStyle = f; c.lineCap = 'round'; c.beginPath(); c.arc(x, 148, 8, 0, 7); c.fill(); c.lineWidth = 15; c.beginPath(); c.moveTo(x, 168); c.lineTo(x, 188); c.stroke(); c.lineWidth = 8; c.beginPath(); if (walk) { c.moveTo(x, 190); c.lineTo(x - 15, 220); c.moveTo(x, 190); c.lineTo(x + 14, 220); c.moveTo(x, 166); c.lineTo(x - 18, 186); c.moveTo(x, 166); c.lineTo(x + 18, 184); } else { c.moveTo(x - 4, 190); c.lineTo(x - 4, 220); c.moveTo(x + 4, 190); c.lineTo(x + 4, 220); c.moveTo(x - 12, 166); c.lineTo(x - 12, 192); c.moveTo(x + 12, 166); c.lineTo(x + 12, 192); } c.stroke(); };
      man(74, '#e0281e'); man(182, '#17a05a', 1);
      c.fillStyle = '#e4e2d8'; c.fillRect(0, 256, w, 128); c.fillStyle = '#17191b'; c.font = `700 72px ${k.FONT}`; c.fillText('02 / 117', w / 2, 344, 220); c.restore();
    }, { key: 'traffic-light-info', rough: .4 }));
  }
  return { parts: { paint: paintP, matte, metal }, extra };
}
