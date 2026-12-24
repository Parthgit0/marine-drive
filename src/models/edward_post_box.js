// A real double-aperture pillar box (scan by artfletch, CC BY 4.0). The scan gives the worn cast iron and the cipher;
// the posting slots, enamel plates and notices, which a scanner smears, are cut out and made afresh, bent to the oval front.
export const meta = {
  id: 'edward_post_box', name: 'Edward VII pillar box', kind: 'street',
  about: 'The curly cipher on the front is that of Edward VII, who reigned from 1901 to 1910, so this box is over a century old.',
};
const RED = 0xa01217, SLOTS = [[.092, .322], [-.33, -.1]], Y0 = 1.298, Y1 = 1.364;
export async function build(k, detail) {
  const { THREE } = k, far = !!detail;
  // worn gloss paint; the sun-bleached lid pulled back from pink to pillar-box red, and the grey smears under its rim and the collar painted over
  const color = (x, y, z, c) => { const t = k.clamp((y - 1.555) / .04, 0, 1); const u = (y > 1.442 && y < 1.55) || (y > 1.236 && y < 1.272) ? 1 : 0; c.setRGB(1 - .12 * t - .1 * u, 1 - .52 * t - .62 * u * (1 - t), 1 - .55 * t - .6 * u * (1 - t)); };
  const scan = await k.scan(far ? 'edward_post_box_far' : 'edward_post_box', { color, rough: .84 });
  for (const p of scan) { // the photo's coarse pale scratches and grey smears become darker red wear, except on the black foot
    p.mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <map_fragment>', `#include <map_fragment>
{ vec3 c = diffuseColor.rgb; float up = smoothstep(.29, .34, vP.y), pale = up * smoothstep(.16, .4, max(c.g, c.b) / max(c.r, .004)); diffuseColor.rgb = mix(c, vec3(min(max(c.r, .1), .3), .012, .014), pale * .9); }`); };
    p.mat.customProgramCacheKey = () => 'edward-post-box';
  }
  // press the scan's lumps back where new parts sit: [x0, x1, y0, y1, a, b] of the curve below
  const flat = [[.03, .38, 1.38, 1.44, .361, .65], [-.384, -.048, 1.38, 1.44, .361, .65], [.11, .298, .966, 1.234, .3395, .63], [-.316, -.13, .966, 1.234, .3395, .63], [-.07, .056, 1.284, 1.375, .352, .65], ...SLOTS.map(([a, b]) => [a - .012, b + .012, Y0 - .012, Y1 + .012, .341, .55])];
  for (const p of scan) { const P = p.geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (z < -.12) for (const [x0, x1, y0, y1, a, b] of flat) if (x > x0 && x < x1 && y > y0 && y < y1) P.setZ(i, Math.max(P.getZ(i), b * x * x - a + .004)); } }
  if (!far) for (const p of scan) { // cut the ragged slots out of the scan
    const P = p.geo.attributes.position, I = p.geo.index.array, o = [], c = a => (n => (P[n](I[a]) + P[n](I[a + 1]) + P[n](I[a + 2])) / 3);
    for (let i = 0; i < I.length; i += 3) { const f = c(i), x = f('getX'), y = f('getY'), z = f('getZ'); if (!(z < -.12 && y > Y0 - .004 && y < Y1 + .006 && SLOTS.some(([a, b]) => x > a - .004 && x < b + .004))) o.push(I[i], I[i + 1], I[i + 2]); }
    p.geo.setIndex(o); // and tuck what still leans into an opening behind its frame
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); if (P.getZ(i) < -.12 && y > Y0 - .006 && y < Y1 + .006 && SLOTS.some(([a, b]) => x > a - .006 && x < b + .006)) P.setY(i, y < (Y0 + Y1) / 2 ? Y0 - .007 : Y1 + .007); }
  }
  // everything below is made flat, facing -z, then pushed back along a curve z = -(a - b x x)
  const bend = (g, a, b = .65) => { const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) - (a - b * x * x)); v.fromBufferAttribute(n, i); v.x -= 2 * b * x * v.z; v.normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; };
  // slab from x0 to x1, y0 to y1; front face `out` proud of the curve, back face `back` behind it
  const slab = (x0, x1, y0, y1, out, back, hex, a, b) => { let g = new THREE.BoxGeometry(x1 - x0, y1 - y0, out + back, far ? 2 : 8, 1, 1); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (back - out) / 2); g = k.paint(g, hex); const n = g.attributes.normal, c = g.attributes.color; for (let i = 0; i < n.count; i++) if (n.getY(i) > .5) c.setXYZ(i, c.getX(i) * .45, c.getY(i) * .4, c.getZ(i) * .4); return bend(g, a, b); }; // tops hold soot
  const frame = (x0, x1, y0, y1, w, out, back, hex, a, b) => [slab(x0, x1, y1 - w, y1, out, back, hex, a, b), slab(x0, x1, y0, y0 + w, out, back, hex, a, b), slab(x0, x0 + w, y0 + w, y1 - w, out, back, hex, a, b), slab(x1 - w, x1, y0 + w, y1 - w, out, back, hex, a, b)];
  // printed faces share one sheet; px = [x, y, w, h] on a 1024 x 512 canvas
  const face = (x0, x1, y0, y1, out, px, a, b) => { const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, far ? 2 : 8, 1); g.rotateY(Math.PI); g.translate((x0 + x1) / 2, (y0 + y1) / 2, -out); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (px[0] + u.getX(i) * px[2]) / 1024, 1 - (px[1] + (1 - u.getY(i)) * px[3]) / 512); return bend(k.paint(g, 0xffffff), a, b); };
  const paint = [], matte = [], print = [], PL = .361, NO = .3395;
  [[.034, .376], [-.38, -.052]].forEach(([x0, x1], i) => { // enamel plates under a small cast hood
    paint.push(slab(x0 - .004, x1 + .004, 1.379, 1.432, .004, .05, RED, PL)); matte.push(slab(x0 - .008, x1 + .008, 1.432, 1.443, .013, .07, RED, PL)); print.push(face(x0, x1, 1.383, 1.429, .0055, [0, i * 72, 512, 70], PL));
  });
  SLOTS.forEach(([x0, x1]) => {
    matte.push(...frame(x0 - .013, x1 + .013, Y0 - .013, Y1 + .013, .014, .006, .04, RED, .341, .55));
    if (far) { matte.push(slab(x0, x1, Y0, Y1, .003, .03, 0x050505, .341, .55)); return; }
    matte.push(slab(x0 - .002, x1 + .002, Y0, Y1, -.085, .1, 0x040404, .341, .55), slab(x0 - .002, x1 + .002, Y1, Y1 + .008, 0, .1, 0x0a0606, .341, .55), slab(x0 - .006, x0, Y0, Y1, 0, .1, 0x0c0606, .341, .55), slab(x1, x1 + .006, Y0, Y1, 0, .1, 0x0c0606, .341, .55));
    const sill = slab(x0, x1, Y0 - .008, Y0, 0, .1, 0x3a0709, .341, .55); matte.push(k.shade(sill, (x, y, z, c) => { if (z > -.27) c.multiplyScalar(.2); }));
  });
  [[.122, .286], [-.304, -.142]].forEach(([x0, x1], i) => { paint.push(...frame(x0 - .012, x1 + .012, .965, 1.236, .013, .009, .03, RED, NO, .63)); print.push(face(x0, x1, .977, 1.224, .004, [i * 250, 150, 240, 360], NO, .63)); });
  paint.push(slab(-.07, .056, 1.283, 1.376, .003, .04, RED, .352)); print.push(face(-.062, .048, 1.29, 1.369, .0045, [520, 0, 200, 144], .352));

  // dark lining under the lid, where the scanner could not see and left pinholes
  if (!far) matte.push(k.skin([[1.43, .47, .3], [1.462, .485, .322], [1.49, .535, .372], [1.515, .56, .4], [1.55, .565, .405]].map(([y, a, b]) => Array.from({ length: 40 }, (_, i) => { const t = -i / 40 * Math.PI * 2; return [Math.cos(t) * a, y, Math.sin(t) * b]; })), 0x5c0b0f, { closeU: true }));

  const sheet = k.decal(k.merge(print.map(g => g.toNonIndexed())), 1024, 512, c => {
    c.fillStyle = '#7d1015'; c.fillRect(0, 0, 1024, 512); c.textAlign = 'center'; c.textBaseline = 'middle';
    const spots = (x, y, w, h, n, s, col) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const e = k.hash(i, s) < .5; c.globalAlpha = .1 + k.hash(i, s + 1) * .3; c.beginPath(); c.ellipse(x + (e ? k.hash(i, s + 2) : Math.round(k.hash(i, s + 2))) * w, y + (e ? Math.round(k.hash(i, s + 3)) : k.hash(i, s + 3)) * h, 1 + k.hash(i, s + 4) * 6, 1 + k.hash(i, s + 5) * 3, 0, 0, 7); c.fill(); } c.globalAlpha = 1; };
    ['STAMPED MAIL', 'FRANKED MAIL'].forEach((t, i) => { const y = i * 72; c.fillStyle = '#d9cfae'; c.fillRect(0, y, 512, 70); c.strokeStyle = '#2a211c'; c.lineWidth = 3; c.strokeRect(7, y + 7, 498, 56); c.fillStyle = '#1d1a18'; c.font = `700 46px ${k.FONT}`; c.fillText(t, 256, y + 38, 460); spots(0, y, 512, 70, 60, 10 + i * 9, '#5b2c17'); });
    c.fillStyle = '#e4e2da'; c.fillRect(520, 0, 200, 144); c.fillStyle = '#20201f'; c.font = `600 23px ${k.FONT}`; c.fillText('NEXT', 620, 28); c.fillText('COLLECTION', 620, 54); c.font = `700 62px ${k.FONT}`; c.fillText('TUE', 620, 104); spots(520, 0, 200, 144, 20, 40, '#5b2c17');
    [['Stamped mail', ['Monday to Friday', '6.30 pm', 'Saturday', '12.00 noon']], ['Franked mail', ['Monday to Friday', '5.30 pm', 'Saturday', '11.00 am']]].forEach(([t, l], i) => {
      const x = i * 250, y = 150; c.fillStyle = '#dcdcd6'; c.fillRect(x, y, 240, 360); c.fillStyle = '#a81a1f'; c.fillRect(x, y, 240, 62); c.fillStyle = '#f2efe6'; c.font = `700 32px ${k.FONT}`; c.fillText(t, x + 120, y + 33, 220);
      c.fillStyle = '#222'; c.font = `600 22px ${k.FONT}`; c.fillText('Last collection', x + 120, y + 88); l.forEach((s, j) => { c.font = j % 2 ? `700 36px ${k.FONT}` : `500 22px ${k.FONT}`; c.fillText(s, x + 120, y + 124 + j * 36 + (j > 1 ? 10 : 0)); });
      c.fillStyle = '#8a8a86'; for (let j = 0; j < 5; j++) c.fillRect(x + 22, y + 280 + j * 11, 196 - k.hash(j, i) * 60, 4); c.fillStyle = '#c9a227'; c.fillRect(x, y + 344, 240, 16);
      const g = c.createLinearGradient(0, y, 0, y + 360); g.addColorStop(0, 'rgba(60,40,25,.28)'); g.addColorStop(.12, 'rgba(60,40,25,0)'); g.addColorStop(.85, 'rgba(60,40,25,0)'); g.addColorStop(1, 'rgba(60,40,25,.3)'); c.fillStyle = g; c.fillRect(x, y, 240, 360);
    });
  }, { key: 'edward-post-box', rough: .35 });
  return { parts: { paint, matte }, extra: [scan, sheet] };
}
