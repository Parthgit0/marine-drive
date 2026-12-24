// The body comes from tools/cars/cars.mjs; here it gets its TAXI sign, licence plate and the meter's glow.
import { car } from './_car.js';
export const meta = {
  id: 'taxi_electric', name: 'Electric black cab',
  about: 'The back doors are hinged at the rear, and like every licensed London cab it must be able to make a famously tight U-turn.',
  kind: 'vehicle', demo: { roll: .3, brake: 0 },
};
/** The sign over the windscreen: a low pod with a flat face, drooping into the roof behind it. */
function pod(k, far) {
  const w = .36, st = far ? [[-.475, .13, 1], [-.1, .0, .8]] : [[-.482, .116, .97], [-.474, .134, 1], [-.4, .137, 1], [-.28, .118, .985], [-.14, .07, .95], [.02, .008, .88]], m = far ? 4 : 16, roof = z => 1.78 + (z + .45) * .24 - Math.max(0, z + .2) * .11;
  const rows = st.map(([z, h, s]) => Array.from({ length: m + 1 }, (_, i) => { const a = i / m * Math.PI, c = Math.cos(a), q = Math.sin(a), r = (Math.abs(c) ** 5 + Math.abs(q) ** 5) ** -.2; return [-c * r * w * s, roof(z) - .035 + (h + .035) * q * r, z]; })), P = [], up = [];
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < m; i++) { const [a, b, c, d] = [rows[j][i], rows[j][i + 1], rows[j + 1][i], rows[j + 1][i + 1]]; P.push(...a, ...b, ...c, ...b, ...d, ...c); } const f = rows[0], mid = [0, roof(st[0][0]) + .02, st[0][0]]; for (let i = 0; i < m; i++) up.push(...mid, ...f[i + 1], ...f[i]);
  const g = L => { const o = new k.THREE.BufferGeometry(), T = k.THREE; let A = new Float32Array(L); o.setAttribute('position', new T.BufferAttribute(A, 3)); o.computeVertexNormals(); return o; }, skin = g(P), face = g(up); if (skin.attributes.normal.getY(Math.floor(m / 2) * 6) < 0) { const a = skin.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let c = 0; c < 3; c++) { const t = a[i + 3 + c]; a[i + 3 + c] = a[i + 6 + c]; a[i + 6 + c] = t; } skin.computeVertexNormals(); }
  if (face.attributes.normal.getZ(0) > 0) { const a = face.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let c = 0; c < 3; c++) { const t = a[i + 3 + c]; a[i + 3 + c] = a[i + 6 + c]; a[i + 6 + c] = t; } face.computeVertexNormals(); }
  return [k.paint(k.smooth?.(skin) || skin, 0x0b0c0e), k.paint(face, far ? 0xff8c14 : 0x0a0a0b)];
}
export const build = (k, detail) => car(k, 'taxi_electric', detail, { who: 1, more({ add, extra, far }) {
  const [skin, face] = pod(k, far); add('paint', skin); add(far ? 'glow' : 'paint', face); if (far) return;
  extra.push(k.decal(k.put(k.card(.63, .106), { at: [0, 1.835, -.4845], rot: [0, Math.PI, 0] }), 640, 100, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffb63a'); g.addColorStop(.5, '#ff9c14'); g.addColorStop(1, '#ee7d06'); c.fillStyle = g; c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 22); c.fill(); const v = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * .55); v.addColorStop(0, 'rgba(255,236,170,.4)'); v.addColorStop(1, 'rgba(120,40,0,.35)'); c.fillStyle = v; c.fill();
    c.fillStyle = '#17120a'; c.font = `700 88px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; [...'TAXI'].forEach((q, i) => c.fillText(q, w / 2 + [-140, -46, 54, 130][i], h / 2 + 5));
  }, { glow: .62, clear: true, key: 'taxi-electric-sign2' }));
  add('matte', k.box(.176, .116, .012, 0x15171a, -.43, .735, 2.405).rotateX(0)); // the licence plate every cab carries at the back
  extra.push(k.decal(k.card(.168, .108, -.43, .735, 2.4125), 256, 164, (c) => { c.fillStyle = '#f1f0e8'; c.fillRect(0, 0, 256, 164); c.fillStyle = '#1b4a8a'; c.fillRect(0, 0, 256, 34); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `700 24px ${k.FONT}`; c.fillText('LICENSED CAB', 128, 19); c.fillStyle = '#15181c'; c.font = `700 74px ${k.FONT}`; c.fillText('60742', 128, 88); c.font = `600 22px ${k.FONT}`; c.fillText('6 SEATS', 128, 142); }, { key: 'taxi-electric-licence', rough: .45 }));
} });
