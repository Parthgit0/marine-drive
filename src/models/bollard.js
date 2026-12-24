// Cast-iron street post in the shape of an old ship's gun: breech in the ground, muzzle up, a ball stopping the mouth.
// Two draw calls: the painted iron (one drawn sheet wrapped round, with chips and street dirt) and the gilded beads.
export const meta = {
  id: 'bollard', name: 'Cannon bollard', kind: 'street',
  about: 'Some old London street posts really were guns, sunk muzzle up with a ball in the mouth. Foundries then cast copies of the shape.',
};
const H = 1.05, B = 0x15171a, W = 0xdcd9cf, R = 0xa3141b, G = 0xc79a35;
// [radius, height, colour of the band above, sharp edge here?]
const GUN = [[.16, 0, B, 1], [.16, .05, B, 1], [.142, .078, B, 1], [.13, .28, B, 1], [.097, .836, B, 0], [.1085, .874, B, 0], [.125, .91, B, 0], [.121, .94, B, 1], [.07, .951, B, 1]]; // foot, breech, barrel (its white band is on the sheet), muzzle swell
const HOOP = [[.13, .25, B, 1], [.15, .259, B, 1], [.15, .284, B, 1], [.127, .298, B, 1]];
const TRIM = [[.1035, .713, G, 1], [.121, .72, R, 1], [.121, .753, G, 1], [.1, .763, G, 1]]; // red ring between gilt edges
const BALL = [[.081, .945, B, 0], [.0755, 1.0, B, 0], [.053, 1.031, B, 0], [.026, 1.046, B, 0], [0, H, B, 0]];
const FAR = [[.16, 0, B, 0], [.136, .27, B, 0], [.1177, .5, W, 1], [.11, .635, B, 1], [.106, .708, R, 1], [.122, .752, G, 1], [.1, .763, B, 1], [.125, .93, B, 1], [.083, .95, B, 1], [.062, 1.025, B, 0], [0, H, B, 0]];

function turn(k, P, seg, want) { // turned solid with crisp edges only where asked, uv = round the post, up the post
  const pos = [], nor = [], uv = [], col = [], c = new k.THREE.Color(), n = P.length - 1;
  const N = []; for (let i = 0; i < n; i++) { const dr = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = Math.hypot(dr, dy); N.push([dy / l, -dr / l, l]); }
  const soft = (i, own) => { if (i === n) return P[i][0] ? N[own] : [0, 1]; if (P[i][3] || !i) return N[own]; const a = N[i - 1], b = N[i], x = a[0] * a[2] + b[0] * b[2], y = a[1] * a[2] + b[1] * b[2], l = Math.hypot(x, y); return [x / l, y / l]; };
  for (let i = 0; i < n; i++) {
    if (!want(P[i][2])) continue; c.set(P[i][2]); const lo = soft(i, i), hi = soft(i + 1, i);
    for (let j = 0; j < seg; j++) {
      const v = (up, s) => { const q = P[i + up], m = up ? hi : lo, a = (j + s) / seg * Math.PI * 2, S = Math.sin(a), C = Math.cos(a); pos.push(S * q[0], q[1], C * q[0]); nor.push(S * m[0], m[1], C * m[0]); uv.push((j + s) / seg, q[1] / H); col.push(c.r, c.g, c.b); };
      v(0, 0); v(0, 1); v(1, 1); if (P[i + 1][0]) { v(0, 0); v(1, 1); v(1, 0); }
    }
  }
  const g = new k.THREE.BufferGeometry(), set = (s, a, z) => g.setAttribute(s, new k.THREE.Float32BufferAttribute(a, z)); set('position', pos, 3); set('normal', nor, 3); set('uv', uv, 2); set('color', col, 3); return g;
}

const TW = 512, TH = 1024, py = y => TH * (1 - y / H);
// Both sheets are drawn from the same list of marks, so a chip is rust-coloured, sunken and dull in the same place.
function draw(k, c, relief) {
  const h = k.hash, blob = (x, y, rx, ry, s, fill) => { c.fillStyle = fill; for (const o of [-TW, 0, TW]) { c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, q = .6 + h(i, s) * .7; c.lineTo(x + o + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q); } c.fill(); } };
  const band = (y0, y1, f, ragged = 0) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, py(y0)); for (let i = 0; i <= 64; i++) c.lineTo(i * 8, py(y0) + (h(i % 64, 61) - .5) * ragged); for (let i = 64; i >= 0; i--) c.lineTo(i * 8, py(y1) + (h(i % 64, 62) - .5) * ragged); c.fill(); };
  // relief sheet: red = height, green = roughness
  const iron = relief ? 'rgb(128,62,0)' : '#15171a', white = relief ? 'rgb(140,92,0)' : '#d9d6cb', red = relief ? 'rgb(134,60,0)' : '#a5121a';
  c.fillStyle = iron; c.fillRect(0, 0, TW, TH);
  for (let i = 0; i < 260; i++) { const y = h(i, 1) * TH, up = h(i, 2) > .5; blob(h(i, 3) * TW, y, 5 + h(i, 4) * 16, 5 + h(i, 5) * 20, i, relief ? (up ? 'rgba(146,72,0,.2)' : 'rgba(110,54,0,.2)') : up ? 'rgba(52,56,60,.16)' : 'rgba(4,5,6,.2)'); } // lumpy sand casting under many coats
  band(.5, .635, white, 1.6); band(.7205, .7535, red);
  if (!relief) { // soft grime on the white, darker at its lower edge
    const g = c.createLinearGradient(0, py(.635), 0, py(.5)); g.addColorStop(0, 'rgba(90,82,66,.2)'); g.addColorStop(.25, 'rgba(90,82,66,.02)'); g.addColorStop(.7, 'rgba(90,82,66,.08)'); g.addColorStop(1, 'rgba(70,62,50,.42)'); c.fillStyle = g; c.fillRect(0, py(.635), TW, py(.5) - py(.635));
    for (let i = 0; i < 26; i++) { const x = h(i, 21) * TW, w = 1 + h(i, 22) ** 2 * 5, y0 = .635, s = c.createLinearGradient(0, py(y0), 0, py(y0 - .05 - h(i, 23) * .08)); s.addColorStop(0, `rgba(60,50,38,${.06 + h(i, 25) * .16})`); s.addColorStop(1, 'rgba(60,50,38,0)'); c.fillStyle = s; c.fillRect(x, py(y0), w, .13 / H * TH); }
  }
  const chip = (x, y, r, s, onWhite) => { blob(x, py(y), r * 1.25, r * 1.1, s, relief ? 'rgba(112,150,0,.9)' : onWhite ? '#8f8a7e' : '#4a4d50'); blob(x, py(y) + .6, r, r * .85, s, relief ? 'rgb(70,215,0)' : r > 5 ? '#4b2a1a' : onWhite ? '#26262a' : '#3a2419'); };
  for (let i = 0; i < 26; i++) chip(h(i, 31) * TW, .505 + h(i, 32) * .125, 1 + h(i, 33) ** 4 * 3.2, 200 + i, true);
  for (let i = 0; i < 14; i++) chip(h(i, 34) * TW, .722 + h(i, 35) * .03, .8 + h(i, 36) ** 2 * 3.4, 240 + i, false);
  for (let i = 0; i < 26; i++) chip(h(i, 37) * TW, [.046, .078, .263, .279, .931, .279][i % 6] + (h(i, 38) - .5) * .005, 1 + h(i, 39) ** 2 * 5, 270 + i, false); // knocked edges
  c.lineWidth = 1.6; for (let i = 0; i < 16; i++) { const x = h(i, 41) * TW, y = .1 + h(i, 42) * .5, l = 12 + h(i, 43) * 46; c.strokeStyle = relief ? 'rgba(96,170,0,.7)' : 'rgba(118,116,110,.4)'; c.beginPath(); c.moveTo(x, py(y)); c.lineTo(x + l, py(y) + (h(i, 44) - .5) * 16); c.stroke(); } // bags, pedals, bumpers
  // dust and splashes at the foot
  const d = c.createLinearGradient(0, py(.3), 0, py(0)); d.addColorStop(0, relief ? 'rgba(128,190,0,0)' : 'rgba(112,102,86,0)'); d.addColorStop(.7, relief ? 'rgba(128,190,0,.4)' : 'rgba(112,102,86,.2)'); d.addColorStop(1, relief ? 'rgba(128,225,0,.95)' : 'rgba(118,108,92,.78)'); c.fillStyle = d; c.fillRect(0, py(.3), TW, TH);
  for (let i = 0; i < 90; i++) blob(h(i, 51) * TW, py(h(i, 52) ** 2 * .2), 1 + h(i, 53) * 3, 1 + h(i, 54) * 3, 300 + i, relief ? 'rgba(134,215,0,.6)' : 'rgba(128,118,100,.3)');
  if (relief) for (const y of [.2545, .7165, .951]) { c.fillStyle = 'rgb(128,225,0)'; c.fillRect(0, py(y) - 4, TW, 8); }
  if (!relief) for (const [y, a, u] of [[.258, .8, .035], [.298, .45, -.02], [.716, .4, .02], [.761, .4, -.02], [.95, .75, -.014]]) { const s = c.createLinearGradient(0, py(y), 0, py(y - u)); s.addColorStop(0, `rgba(0,0,0,${a})`); s.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = s; c.fillRect(0, Math.min(py(y), py(y - u)), TW, Math.abs(u) / H * TH); } // soot in the corners
}
let sheet = null; // {map, relief} made once
export function build(k, detail) {
  if (detail) return { parts: { paint: turn(k, FAR, 8, () => true) } };
  const iron = k.decal(k.merge([...[GUN, HOOP, TRIM].map(p => turn(k, p, 15, c => c !== G)), turn(k, BALL, 10, () => true)]), TW, TH, c => draw(k, c, false), { key: 'bollard', rough: 1 }), m = iron.mat;
  if (!sheet) {
    const e = document.createElement('canvas'); e.width = TW; e.height = TH; draw(k, e.getContext('2d'), true);
    sheet = new k.THREE.CanvasTexture(e); sheet.anisotropy = 4; m.map.wrapS = sheet.wrapS = k.THREE.RepeatWrapping;
    m.bumpMap = m.roughnessMap = sheet; m.bumpScale = 1.6; m.polygonOffset = false; m.userData.noShadow = false; m.needsUpdate = true;
  }
  return { parts: { gold: turn(k, TRIM, 15, c => c === G) }, extra: [iron] };
}
