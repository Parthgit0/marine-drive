// The gate stands square across Wardour Street. It is built in its own frame (x along the gate, +z facing south down the street) and then turned.
const YAW = .375, OFF = [-.09, .04], CI = 4.15, CO = 6.32; // inner and outer column centres
const turn = (x, z) => [+(x * Math.cos(YAW) + z * Math.sin(YAW) + OFF[0]).toFixed(2), +(-x * Math.sin(YAW) + z * Math.cos(YAW) + OFF[1]).toFixed(2)];
export const meta = {
  id: 'chinatown_gate', name: 'Chinatown Gate',
  about: 'Opened in 2016 in the style of the Qing dynasty, it was made by Chinese craftspeople and put together here in London.',
  kind: 'landmark',
  at: [51.510993, -0.131818],
  replaces: [],
  demo: { stand: 1 }, // in the album the gate stands alone, without the 90 m of lantern strings
  solid: [-CO, -CI, CI, CO].map(x => [[-.42, -1.1], [.42, -1.1], [.42, 1.1], [-.42, 1.1]].map(([a, z]) => turn(x + a, z))),
};

// ---------- one painted sheet for every beam, panel and the name board (pixels: x, y, w, h)
const R = { big: [0, 0, 2048, 180], low: [0, 184, 2048, 140], side: [0, 330, 620, 150], under: [640, 330, 640, 150], collar: [1300, 330, 748, 150], name: [0, 500, 1100, 320], drag: [1120, 500, 320, 320], lotus: [1450, 500, 320, 320], top: [0, 830, 1400, 150] };
const GOLD = '#e0b040', GOLD2 = '#f6d677', BLUE = '#1c4196', BLUE2 = '#2c62bd', GREEN = '#1d7a58', GREEN2 = '#35a077', RED = '#a8231c', WHITE = '#efe9d6';
function artwork(c, W, H) {
  c.fillStyle = BLUE; c.fillRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
  const clip = ([x, y, w, h], f) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); f(w, h); c.restore(); };
  const cloud = (x, y, s, col) => { c.strokeStyle = col; c.lineWidth = s * .16; for (const [a, b, r] of [[-.55, .1, .32], [0, -.12, .42], [.55, .1, .32]]) { c.beginPath(); c.arc(x + a * s, y + b * s, r * s, Math.PI * .95, Math.PI * 2.35); c.stroke(); c.beginPath(); c.arc(x + a * s, y + b * s, r * s * .4, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(x - s, y + s * .42); c.quadraticCurveTo(x, y + s * .2, x + s * 1.1, y + s * .45); c.stroke(); };
  // a dragon chasing a pearl: path f(t) gives the spine, t=0 head
  const dragon = (f, r, n = 120) => {
    const at = t => { const a = f(t), b = f(Math.min(1, t + .01)), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0], a[1], (b[0] - a[0]) / d, (b[1] - a[1]) / d]; }, rad = t => r * (t < .12 ? .75 + t * 2 : 1 - Math.pow((t - .12) / .88, 1.6) * .86);
    for (const t of [.2, .36, .56, .72]) for (const s of [-1, 1]) { const [x, y, dx, dy] = at(t), q = rad(t), nx = -dy * s, ny = dx * s, kx = x + nx * q * 2.1 - dx * q * .9, ky = y + ny * q * 2.1 - dy * q * .9; c.strokeStyle = GOLD; c.lineWidth = q * .62; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + nx * q * 1.9 + dx * q, y + ny * q * 1.9 + dy * q, kx, ky); c.stroke(); c.lineWidth = q * .22; for (const a of [-.9, -.3, .3, .9]) { c.beginPath(); c.moveTo(kx, ky); c.lineTo(kx + (nx * Math.cos(a) - ny * Math.sin(a)) * q * .95, ky + (ny * Math.cos(a) + nx * Math.sin(a)) * q * .95); c.stroke(); } }
    c.fillStyle = '#d8702a'; for (let i = 6; i < n; i += 2) { const [x, y, dx, dy] = at(i / n), q = rad(i / n); c.beginPath(); c.moveTo(x - dy * q * .7 - dx * q * .4, y + dx * q * .7 - dy * q * .4); c.lineTo(x - dy * q * 1.65 + dx * q * .5, y + dx * q * 1.65 + dy * q * .5); c.lineTo(x - dy * q * .7 + dx * q * .5, y + dx * q * .7 + dy * q * .5); c.fill(); }
    for (let i = n; i >= 0; i--) { const [x, y] = at(i / n); c.fillStyle = GOLD; c.beginPath(); c.arc(x, y, rad(i / n), 0, 7); c.fill(); }
    c.strokeStyle = '#8a5a12'; c.lineWidth = Math.max(1, r * .1); for (let i = 8; i < n; i += 3) { const [x, y, dx, dy] = at(i / n), q = rad(i / n) * .72, a = Math.atan2(dy, dx); c.beginPath(); c.arc(x, y, q, a - 1.1, a + 1.1); c.stroke(); }
    const [x, y, dx, dy] = at(0), q = r; c.save(); c.translate(x, y); c.rotate(Math.atan2(-dy, -dx)); if (dx > 0) c.scale(1, -1); // head looks along +x
    c.strokeStyle = GOLD2; c.lineWidth = q * .2; for (const s of [-.5, .1]) { c.beginPath(); c.moveTo(-q * .2, -q * .6); c.quadraticCurveTo(-q * 1, -q * (1.5 - s), -q * (1.9 + s), -q * (1.4 + s)); c.stroke(); } c.fillStyle = '#d8702a'; for (let i = 0; i < 6; i++) { const a = Math.PI * (.75 + i * .1); c.beginPath(); c.moveTo(Math.cos(a - .15) * q * .8, Math.sin(a - .15) * q * .8); c.lineTo(Math.cos(a) * q * 1.9, Math.sin(a) * q * 1.9); c.lineTo(Math.cos(a + .15) * q * .8, Math.sin(a + .15) * q * .8); c.fill(); }
    c.fillStyle = GOLD2; c.beginPath(); c.ellipse(0, 0, q * 1.1, q * .9, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(q * 1.15, -q * .28, q * .85, q * .4, -.12, 0, 7); c.fill(); c.beginPath(); c.ellipse(q * .95, q * .5, q * .65, q * .24, .3, 0, 7); c.fill(); c.fillStyle = '#b3221a'; c.beginPath(); c.ellipse(q * 1.1, q * .16, q * .6, q * .14, .1, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(q * .35, -q * .35, q * .24, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(q * .42, -q * .35, q * .12, 0, 7); c.fill();
    c.strokeStyle = GOLD2; c.lineWidth = q * .12; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(q * 1.8, -q * .3); c.quadraticCurveTo(q * 2.5, q * s * .9, q * 1.7, q * s * 1.5); c.stroke(); } c.restore();
  };
  const pearl = (x, y, r) => { c.fillStyle = '#d8402a'; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; c.beginPath(); c.moveTo(x + Math.cos(a - .3) * r, y + Math.sin(a - .3) * r); c.lineTo(x + Math.cos(a + .2) * r * 1.8, y + Math.sin(a + .2) * r * 1.8); c.lineTo(x + Math.cos(a + .35) * r, y + Math.sin(a + .35) * r); c.fill(); } c.fillStyle = WHITE; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const lotus = (x, y, r, a = '#d9603f') => { for (const [q, n, col] of [[1, 8, GOLD], [.86, 8, a], [.5, 8, '#f3cfae'], [.24, 1, GOLD]]) { c.fillStyle = col; if (n === 1) { c.beginPath(); c.arc(x, y, r * q, 0, 7); c.fill(); } else for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; c.beginPath(); c.ellipse(x + Math.cos(t) * r * q * .6, y + Math.sin(t) * r * q * .6, r * q * .42, r * q * .24, t, 0, 7); c.fill(); } } };
  const edge = (w, h, t = 7) => { c.strokeStyle = GOLD; c.lineWidth = t * 2; c.strokeRect(0, 0, w, h); c.strokeStyle = WHITE; c.lineWidth = 2; c.strokeRect(t + 3, t + 3, w - 2 * t - 6, h - 2 * t - 6); };
  // painted beam in the palace manner: hoops and lozenges at the ends, a dragon field in the middle
  const beam = (w, h, swap, field, end = h * 2.3) => {
    const A = swap ? GREEN : BLUE, B = swap ? BLUE : GREEN, A2 = swap ? GREEN2 : BLUE2, B2 = swap ? BLUE2 : GREEN2; c.fillStyle = A; c.fillRect(0, 0, w, h);
    for (const s of [0, 1]) { c.save(); if (s) { c.translate(w, 0); c.scale(-1, 1); }
      const chev = (x, col, lw) => { const p = () => { c.beginPath(); c.moveTo(-9, -9); c.lineTo(x, -9); c.lineTo(x + h * .42, h / 2); c.lineTo(x, h + 9); c.lineTo(-9, h + 9); c.closePath(); }; p(); c.fillStyle = col; c.fill(); c.strokeStyle = GOLD; c.lineWidth = lw; c.stroke(); };
      chev(end, B2, 6); chev(end - h * .14, WHITE, 0); chev(end - h * .18, B, 0); chev(end - h * .5, A2, 5); chev(end - h * .64, WHITE, 0); chev(end - h * .68, A, 0);
      c.fillStyle = B2; c.fillRect(0, 0, h * 1.16, h); c.fillStyle = GOLD; c.fillRect(h * 1.1, 0, 6, h); c.fillRect(h * .1, 0, 5, h); c.fillStyle = B; c.fillRect(h * .16, 0, h * .9, h); lotus(h * .61, h / 2, h * .36); c.restore(); }
    c.save(); field(end + h * .55, w - end - h * .55); c.restore(); edge(w, h);
  };
  const wave = (x0, x1, y, amp, k, r) => dragon(t => [x0 + (x1 - x0) * (t + Math.sin(t * k * 2) * .018), y + Math.sin(t * k + .5) * amp * Math.min(1, .2 + t * 3) * (1 - t * .35)], r, 230);
  clip(R.big, (w, h) => beam(w, h, false, (a, b) => { const m = w / 2; pearl(m, h / 2, 17); wave(m - 80, a - 30, h * .5, h * .25, 17, 14); wave(m + 80, b + 30, h * .5, h * .25, 17, 14); for (let x = a + 20; x < b; x += 118) for (const s of [0, 1]) if (Math.abs(x + s * 50 - m) > 60) cloud(x + s * 50, s ? h * .86 : h * .14, 13, '#4a80d8'); }));
  clip(R.low, (w, h) => beam(w, h, true, (a, b) => { for (let i = 0, n = 9; i < n; i++) { const x = a + (b - a) * (i + .5) / n; c.strokeStyle = GOLD; c.lineWidth = 5; c.beginPath(); for (let j = 0; j <= 30; j++) { const t = j / 30, X = a + (b - a) * (i + t) / n, Y = h / 2 + Math.sin((i + t) * Math.PI) * h * .27; j ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); lotus(x, h / 2 + (i % 2 ? h * .1 : -h * .1), h * .27, i % 2 ? '#3a6fd0' : '#d9603f'); cloud(x, i % 2 ? h * .22 : h * .8, 13, GOLD); } }));
  clip(R.side, (w, h) => beam(w, h, true, (a, b) => { const m = (a + b) / 2; lotus(m, h / 2, h * .36); cloud(m - 78, h / 2, 26, GOLD); cloud(m + 78, h / 2, 26, GOLD); }, h * 1.15));
  clip(R.top, (w, h) => beam(w, h, true, (a, b) => { const m = (a + b) / 2; pearl(m, h / 2, 14); wave(m - 66, a - 20, h * .5, h * .24, 14, 11.5); wave(m + 66, b + 20, h * .5, h * .24, 14, 11.5); }, h * 1.9));
  clip(R.under, (w, h) => { c.fillStyle = GREEN; c.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { const x = (i + .5) * w / 5; c.fillStyle = i % 2 ? BLUE : BLUE2; c.beginPath(); c.moveTo(x - 60, h / 2); c.lineTo(x, 14); c.lineTo(x + 60, h / 2); c.lineTo(x, h - 14); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 5; c.stroke(); lotus(x, h / 2, 34); } edge(w, h); });
  clip(R.collar, (w, h) => { c.fillStyle = BLUE; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const x = (i + .5) * w / 6; c.fillStyle = i % 2 ? GREEN2 : BLUE2; c.beginPath(); c.moveTo(x - w / 12, 0); c.lineTo(x + w / 12, 0); c.quadraticCurveTo(x + w / 12, h * .62, x, h * .9); c.quadraticCurveTo(x - w / 12, h * .62, x - w / 12, 0); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 6; c.stroke(); lotus(x, h * .4, 34); } c.fillStyle = GOLD; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 10, w, 10); });
  clip(R.name, (w, h) => { c.fillStyle = '#12307c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1d459f'; c.lineWidth = 3; for (let y = 0; y < h + 40; y += 34) for (let x = (y / 34 % 2) * 34; x < w + 40; x += 68) { c.beginPath(); c.arc(x, y, 30, Math.PI, 0); c.stroke(); c.beginPath(); c.arc(x, y, 18, Math.PI, 0); c.stroke(); }
    c.strokeStyle = GOLD; c.lineWidth = 10; c.strokeRect(16, 16, w - 32, h - 32); c.font = `900 212px "Songti SC","STSong","Noto Serif CJK TC","Source Han Serif TC","PMingLiU","SimSun",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; [...'倫敦華埠'].forEach((s, i) => { const x = w * (.16 + i * .2267); c.lineWidth = 8; c.strokeStyle = '#5d3b08'; c.strokeText(s, x + 4, h / 2 + 10); c.fillStyle = '#f7cf5e'; c.strokeStyle = '#f7cf5e'; c.lineWidth = 5; c.strokeText(s, x, h / 2 + 5); c.fillText(s, x, h / 2 + 5); }); });
  clip(R.drag, (w, h) => { c.fillStyle = GREEN; c.fillRect(0, 0, w, h); for (const [x, y] of [[42, 46], [278, 46], [42, 278], [278, 278]]) cloud(x, y, 25, GOLD); c.fillStyle = BLUE; c.beginPath(); c.arc(w / 2, h / 2, 128, 0, 7); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 9; c.stroke(); pearl(w / 2 + 6, h / 2 + 12, 15); dragon(t => { const a = -2.5 + t * 5.1, r = 58 + t * 34; return [w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r]; }, 18); edge(w, h, 8); });
  clip(R.lotus, (w, h) => { c.fillStyle = RED; c.fillRect(0, 0, w, h); c.strokeStyle = GOLD; c.lineWidth = 9; for (let i = 0; i < 4; i++) { c.save(); c.translate(w / 2, h / 2); c.rotate(i * Math.PI / 2); c.beginPath(); c.moveTo(30, 60); c.bezierCurveTo(60, 140, 130, 120, 118, 78); c.bezierCurveTo(108, 50, 76, 70, 92, 92); c.stroke(); cloud(100, -108 + 6, 20, GOLD); c.restore(); } lotus(w / 2, h / 2, 84); edge(w, h, 8); });
}
let lit; // the shared paint, with the soft floodlighting the gate gets after dark
function floodlit(k) {
  if (lit) return lit; const base = k.materials().paint, m = lit = base.clone();
  m.onBeforeCompile = (s, r) => { base.onBeforeCompile(s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float dn = clamp(.5 - .5 * normalize(kN).y, 0., 1.); totalEmissiveRadiance += vColor.rgb * uNight * vec3(1., .86, .66) * (.1 + dn * dn * .62) * smoothstep(0., 2.5, kP.y); }'); };
  m.customProgramCacheKey = () => 'chinatown-flood'; m.name = 'paint'; return m;
}

let red; // lantern silk: deep red, lit from inside after dark and hottest round the middle
function silk(k) {
  if (red) return red; const base = k.materials().cloth, m = red = base.clone();
  m.onBeforeCompile = (s, r) => { base.onBeforeCompile(s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float up = abs(normalize(kN).y), f = pow(clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.), 2.5) * (1. - up * .7); totalEmissiveRadiance += vColor.rgb * mix(.22, .85, uNight) + vec3(1., .1, .02) * f * .34 * uNight; }'); };
  m.customProgramCacheKey = () => 'chinatown-silk'; m.name = 'cloth'; return m;
}

export function build(k, detail) {
  const { THREE, box, cyl, lathe, rod, put, plate, skin, shade, hash, prism } = k, far = detail > 0, PI = Math.PI;
  const paint = [], gold = [], plain = [], glow = [], matte = [], art = [], lamps = [];
  const RD = 0xa81f19, RD2 = 0x8c1a16, BL = 0x1f4a9c, BL2 = 0x3a70c4, GN = 0x1f7d58, GN2 = 0x3aa27a, GD = 0xd9a63a, TILE = 0x1f7348, TILE2 = 0x2c8a58, MARB = 0xd3cfc4;
  const pic = (w, h, [px, py, pw, ph], at, rot = [0, 0, 0]) => { const g = k.card(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (px + 1 + u.getX(i) * (pw - 2)) / 2048, 1 - (py + 1 + (1 - u.getY(i)) * (ph - 2)) / 1024); art.push(put(g, { at, rot })); };
  const both = (w, h, r, x, y, z) => { pic(w, h, r, [x, y, z]); pic(w, h, r, [x, y, -z], [0, PI, 0]); };
  /** box with chamfered long edges: cheap, but it catches the light */
  const rbox = (w, h, d, c, hex, x, y, z) => { const L = w >= d ? w : d, D = w >= d ? d : w; if (h > w && h > d) return prism([[-w / 2 + c, -d / 2], [w / 2 - c, -d / 2], [w / 2, -d / 2 + c], [w / 2, d / 2 - c], [w / 2 - c, d / 2], [-w / 2 + c, d / 2], [-w / 2, d / 2 - c], [-w / 2, -d / 2 + c]], -h / 2, h / 2, hex).translate(x, y, z); const a = D / 2, b = h / 2, g = plate([[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]], L, hex); return put(g, { at: [x, y, z], rot: [0, w >= d ? PI / 2 : 0, 0] }); };
  /** open-ended rod, for the hundreds of rafters and wires whose ends never show */
  const bar = (a, b, r, hex, n = 4) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); A.addScaledVector(d, .5); return k.paint(g, hex, A.x, A.y, A.z); };
  const disc = (r, hex, n, at, ry) => put(k.paint(new THREE.CircleGeometry(r, n), hex), { at, rot: [0, ry, 0] });
  /** smooth sheet whose visible side looks towards dir */
  const sheet = (rows, hex, dir) => { let g = skin(rows, hex); const n = g.attributes.normal, s = [0, 0, 0]; for (let i = 0; i < n.count; i++) { s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i); } if (s[0] * dir[0] + s[1] * dir[1] + s[2] * dir[2] < 0) g = skin(rows.slice().reverse(), hex); return g.index ? g.toNonIndexed() : g; };

  // a small seated guardian lion with a curled mane, looking along +z
  const orb = (r, x, y, z, sc = [1, 1, 1], n = 7, hex = MARB) => { const g = new THREE.SphereGeometry(r, n, Math.max(4, n - 2)); g.scale(...sc); return k.paint(g, hex, x, y, z); };
  const curl = (i, x, y, z) => { const g = new THREE.IcosahedronGeometry(.043, 0), n = g.attributes.normal, q = g.attributes.position; for (let j = 0; j < n.count; j++) n.setXYZ(j, q.getX(j) / .043, q.getY(j) / .043, q.getZ(j) / .043); return k.paint(g, i % 2 ? MARB : 0xbdb8ab, x, y, z); };
  const lion = far ? [] : [box(.3, .05, .46, 0xc6c2b6, 0, .02, 0), orb(.13, 0, .15, -.1, [1, .95, 1.1], 9), k.body([{ at: [0, .1, -.08], r: [.11, .1] }, { at: [0, .24, .0], r: [.115, .11] }, { at: [0, .36, .07], r: [.1, .1] }], MARB, 9),
    orb(.115, 0, .43, .1, [1.05, 1, 1], 10), orb(.07, 0, .4, .2, [1.15, .72, .8], 8), orb(.028, 0, .435, .25, [1.3, .8, .8], 6, 0xb5b0a4), box(.1, .014, .05, 0x8a857a, 0, .383, .236),
    ...[-1, 1].flatMap(e => [rod([e * .075, .27, .08], [e * .075, .06, .16], .045, MARB, .036, 7), orb(.05, e * .075, .065, .185, [1, .7, 1.25], 6), orb(.075, e * .11, .11, -.05, [.7, 1, 1.35], 7), orb(.02, e * .05, .47, .195, [1, 1, 1], 5, 0x6f6a60), orb(.032, e * .05, .5, .175, [1.2, .5, .8], 5), orb(.035, e * .095, .52, .08, [.7, 1.1, .8], 5)]),
    ...Array.from({ length: 11 }, (_, i) => { const a = (i / 10 - .5) * 4.4; return curl(i, Math.sin(a) * .125, .43 + Math.cos(a) * .115, .055); }), ...Array.from({ length: 6 }, (_, i) => curl(i, ((i % 3) - 1) * .07, .51 - Math.floor(i / 3) * .09, -.005 - Math.floor(i / 3) * .012)), orb(.05, 0, .27, -.2, [.8, 1.7, .7], 6)];

  // ---------- columns on white marble bases with drum stones
  const colm = (x, top) => {
    const r = .29, seg = far ? 10 : 20;
    paint.push(shade(lathe([[r * 1.04, .95], [r * 1.04, 1.5], [r, 2.4], [r * .97, top]], RD, seg, x, 0, 0), (X, y, z, c) => { if (y < 1.2) c.multiplyScalar(.8); }));
    const base = [rbox(.84, .24, 2.2, .03, MARB, x, .12, 0), rbox(.76, .3, 2.0, .05, 0xc6c2b6, x, .39, 0), rbox(.82, .12, 2.1, .03, MARB, x, .6, 0)];
    plain.push(...(far ? [box(.84, .66, 2.2, MARB, x, .33, 0)] : base).map(g => shade(g, (X, y, z, c) => { c.multiplyScalar(y < .1 ? .72 : 1); })));
    plain.push(lathe([[.4, .66], [.42, .72], [.4, .8], [.34, .86], [.36, .92], [.36, .98], [.3, 1.02]], MARB, seg, x, 0, 0));
    for (const s of [-1, 1]) {
      plain.push(cyl(.36, .36, .4, MARB, far ? 10 : 20, x, 1.03, s * .72, 0, 0, PI / 2));
      if (far) continue;
      plain.push(rbox(.5, .14, .72, .04, 0xc6c2b6, x, .7, s * .72));
      for (const e of [-1, 1]) { plain.push(k.paint(new THREE.TorusGeometry(.27, .025, 3, 18), MARB, x + e * .2, 1.03, s * .72, 0, PI / 2), cyl(.09, .13, .05, 0xc6c2b6, 14, x + e * .22, 1.03, s * .72, 0, 0, -e * PI / 2)); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; plain.push(cyl(.022, .042, .05, 0xc6c2b6, 6, 0, 0, 0, 0, 0, -e * PI / 2).translate(x + e * .215, 1.03 + Math.cos(a) * .185, s * .72 + Math.sin(a) * .185)); } }
      plain.push(...put(k.copy(lion), { at: [x, 1.37, s * .72], rot: [0, s > 0 ? 0 : PI, 0] }));
    }
    // painted collar and gold rings at the head
    const cg = new THREE.CylinderGeometry(r * 1.0 + .012, r * 1.0 + .012, .62, seg, 1, true), g = k.paint(cg, 0xffffff), u = g.attributes.uv, [px, py, pw, ph] = R.collar; for (let i = 0; i < u.count; i++) u.setXY(i, (px + 2 + (u.getX(i)) * (pw - 4)) / 2048, 1 - (py + 2 + (1 - u.getY(i)) * (ph - 4)) / 1024); art.push(put(g, { at: [x, top - 2.05 + (top > 7 ? 0 : .35), 0] }));
    for (const y of [1.06, top - 2.38 + (top > 7 ? 0 : .35)]) gold.push(k.paint(new THREE.TorusGeometry(r + .02, .025, 4, far ? 10 : 20), GD, x, y, 0, PI / 2));
  };
  for (const s of [-1, 1]) { colm(s * CI, 7.15); colm(s * CO, 5.9); }

  // ---------- beams: a core with a gold moulded edge and painted faces
  const beam = (x0, x1, y0, y1, d, art0, body = GN) => { const w = x1 - x0, h = y1 - y0, x = (x0 + x1) / 2, y = (y0 + y1) / 2; paint.push(far ? box(w, h, d, body, x, y, 0) : rbox(w, h, d, .04, body, x, y, 0)); both(w - .02, h - .07, art0, x, y, d / 2 + .004); if (!far) { const n = Math.max(1, Math.round(w / (d * 3.2))); for (let i = 0; i < n; i++) pic(w / n, d - .07, R.under, [x0 + w * (i + .5) / n, y0 - .004, 0], [PI / 2, 0, 0]); } };
  const gi = CI - .24, sx0 = CI + .24, sx1 = CO - .24;
  beam(-gi, gi, 5.0, 5.5, .34, R.low); beam(-gi, gi, 6.42, 7.08, .46, R.big, BL);
  for (const s of [-1, 1]) { const a = s > 0 ? sx0 : -sx1, b = s > 0 ? sx1 : -sx0; beam(a, b, 4.15, 4.55, .3, R.side); beam(a, b, 5.22, 5.72, .4, R.side); }
  // panel friezes between the beams, set back behind posts and rails
  const frieze = (x0, x1, y0, y1, n) => { const w = (x1 - x0) / n, h = y1 - y0; paint.push(box(x1 - x0, h, .1, RD2, (x0 + x1) / 2, (y0 + y1) / 2, 0)); for (let i = 0; i < n; i++) { const s = Math.min(w - .16, h - .12); if (w > h * 1.25) both(w - .16, h - .12, i % 2 ? R.drag : R.lotus, x0 + w * (i + .5), (y0 + y1) / 2, .054); else both(s, s, i % 2 ? R.lotus : R.drag, x0 + w * (i + .5), (y0 + y1) / 2, .054); if (far) continue; if (i) paint.push(rbox(.1, h, .24, .02, RD, x0 + w * i, (y0 + y1) / 2, 0)); for (const z of [-1, 1]) for (const y of [y0 + .025, y1 - .025]) gold.push(box(w - .1, .03, .05, GD, x0 + w * (i + .5), y, z * .07)); } };
  frieze(-gi, gi, 5.5, 6.42, 8); for (const s of [-1, 1]) frieze(s > 0 ? sx0 : -sx1, s > 0 ? sx1 : -sx0, 4.55, 5.22, 3);
  // carved brackets in the corners of each opening
  const bracket = (x, y, dir, L, H) => { const sh = (q, o) => [[0, 0], [L * q, 0], [L * q * .97, -H * .16], [L * q * .8, -H * .2], [L * q * .74, -H * .36], [L * q * .52, -H * .42], [L * q * .46, -H * .62], [L * q * .25, -H * .68], [L * q * .2, -H * .95 * q], [0, -H * q]].map(([a, b]) => [(a + o) * dir, y + b - o * .6 - .001]); const f = p => dir < 0 ? p.reverse() : p; const g = [plate(f(sh(1, 0)), .1, GD), plate(f(sh(.86, .03)), .14, BL), plate(f(sh(.6, .06)), .18, GN2)]; paint.push(...(far ? g.slice(1, 2) : g).map(q => put(q, { at: [x, 0, 0] }))); if (!far) for (const [a, b, r] of [[.2, .22, .07], [.5, .13, .05]]) for (const z of [-1, 1]) gold.push(k.paint(new THREE.TorusGeometry(r, .016, 4, 11), GD, x + dir * L * a, y - H * b, z * .1), k.paint(new THREE.SphereGeometry(r * .45, 6, 4), GD, x + dir * L * a, y - H * b, z * .09)); };
  for (const s of [-1, 1]) { bracket(s * gi, 5.0, -s, 1.25, .62); bracket(s * sx0, 4.15, s, .5, .42); bracket(s * sx1, 4.15, -s, .5, .42); }

  // ---------- brackets under the eaves (dougong)
  const dougong = (x0, x1, y, h, d, n) => {
    paint.push(box(x1 - x0, .14, .46, GN, (x0 + x1) / 2, y + h + .02, 0));
    paint.push(box(x1 - x0, .1, .52, GN, (x0 + x1) / 2, y + .05, 0), box(x1 - x0 - .06, h - .1, .12, RD2, (x0 + x1) / 2, y + .1 + (h - .1) / 2, 0)); gold.push(box(x1 - x0 + .02, .022, .54, GD, (x0 + x1) / 2, y + .1, 0));
    const lv = 3, s = (h - .12) / lv; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .5) / n, A = i % 2 ? GN2 : BL2, B = i % 2 ? BL : GN, w = Math.min(.36, (x1 - x0) / n * .86);
      if (far) { paint.push(put(k.spire(.5, 0, h - .1, A, 4, 1), { at: [x, y + .1, 0], scale: [w * .5, 1, d] })); continue; }
      paint.push(box(.15, .09, .15, B, x, y + .145, 0));
      for (let j = 0; j < lv; j++) { const yy = y + .14 + s * (j + .45), z = d * (j + 1) / lv; paint.push(box(.075, s * .5, z * 2, j % 2 ? B : A, x, yy, 0)); for (const q of [-1, 1]) { paint.push(box(w * (.7 + j * .15), s * .4, .07, j % 2 ? A : B, x, yy + s * .28, q * (z - .06))); gold.push(put(k.paint(new THREE.PlaneGeometry(.079, s * .5), GD), { at: [x, yy, q * (z + .005)], rot: [0, q < 0 ? PI : 0, 0] })); for (const e of [-1, 1]) paint.push(box(.075, s * .32, .09, j % 2 ? B : A, x + e * w * (.7 + j * .15) * .42, yy + s * .56, q * (z - .06))); } }
    }
  };

  // ---------- glazed roofs. x0..x1 eaves; hl, hr: hipped at that end (otherwise it dies into a post)
  const roof = (x0, x1, b, y, h, inner, { hl = true, hr = true, run = b * .8, lift = .3, fin = 1 } = {}) => {
    const L = v => x0 + (hl ? run * v : 0), Q = v => x1 - (hr ? run * v : 0), prof = v => v * .55 + v * v * .45, sp = .19;
    const up = (e, v) => lift * Math.pow(e, 5) * (1 - v) * (1 - v);
    const e = (x, v) => { const l = L(v), r = Q(v), c0 = hl ? l + 1.4 : -1e9, c1 = hr ? r - 1.4 : 1e9; return Math.max(0, x < c0 ? (c0 - x) / 1.4 : x > c1 ? (x - c1) / 1.4 : 0); };
    const F = (x, v, s) => { const q = Math.min(1, e(x, v)); return [x, y + h * prof(v) + up(q, v), s * (b * (1 - v) + q ** 5 * .1 * (1 - v) + .03)]; }; // front (s=1) and back slopes
    const G = (t, v, s) => { const q = Math.abs(t), d = s < 0 ? L(v) : Q(v); return [d + s * q ** 5 * .0, y + h * prof(v) + up(q, v), t * (b * (1 - v) + .1 * (1 - v) + .03)]; }; // ends, t -1..1
    const nv = far ? 3 : 8, nu = far ? 8 : Math.ceil((x1 - x0) / .16), tint = i => [0x1b6a42, 0x237a4c, 0x1e7146, 0x2a8354][Math.floor(hash(i, 7 + Math.round(y * 10)) * 4)];
    for (const s of [-1, 1]) { const rows = []; for (let i = 0; i <= nv; i++) { const v = i / nv; rows.push(Array.from({ length: nu + 1 }, (_, j) => F(L(v) + (Q(v) - L(v)) * j / nu, v, s))); } paint.push(shade(sheet(rows, 0x1a5f3c, [0, 1, 0]), (X, Y, Z, c) => { c.multiplyScalar(.85 + (Y - y) / h * .25); })); }
    for (const s of [-1, 1]) { if (!(s < 0 ? hl : hr)) { // plain end against a post: close it
        const pts = [], X = s < 0 ? x0 : x1; for (let i = 0; i <= 6; i++) pts.push(F(X, i / 6, 1)); const rows = [pts.map(p => p), pts.map(p => [p[0], y - .06, p[2]]) , pts.map(p => [p[0], p[1], -p[2]])]; paint.push(sheet([pts, pts.map(p => [X, p[1], -p[2]])], TILE, [s, 0, 0])); if (!far) for (const z of [-1, 1]) paint.push(k.tube(pts.map(p => [p[0] - s * .05, p[1] + .05, p[2] * z]), .05, TILE2, 8, 6)); continue; }
      const rows = []; for (let i = 0; i <= nv; i++) rows.push(Array.from({ length: 13 }, (_, j) => G(j / 6 - 1, i / nv, s))); paint.push(sheet(rows, 0x1a5f3c, [s * .6, 1, 0])); }
    // half-round tiles running down every slope, with round ends and pointed drips at the eaves
    const roll = (P, i, out) => { const n = P.length, rr = .05, rows = P.map((p, a) => { const q = P[Math.min(n - 1, a + 1)], o = P[Math.max(0, a - 1)], t = new THREE.Vector3(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize(), sd = new THREE.Vector3(out[2], 0, -out[0]), nn = sd.clone().cross(t); if (nn.y < 0) nn.negate(); return Array.from({ length: 4 }, (_, j) => { const w = PI * j / 3, c = Math.cos(w) * rr, u = Math.sin(w) * rr; return [p[0] + sd.x * c + nn.x * u, p[1] + nn.y * u, p[2] + sd.z * c + nn.z * u]; }); }); paint.push(shade(sheet(rows, tint(i), [0, 1, 0]), (X, Y, Z, c) => { c.multiplyScalar(.86 + (Y - y) / h * .22); }));
      const p = P[0], ry = Math.atan2(out[0], out[2]); paint.push(disc(.058, TILE2, 8, [p[0] + out[0] * .022, p[1] + .012, p[2] + out[2] * .022], ry)); gold.push(disc(.028, GD, 6, [p[0] + out[0] * .028, p[1] + .012, p[2] + out[2] * .028], ry)); };
    const drip = (p, out) => paint.push(put(k.paint(new THREE.ShapeGeometry(new THREE.Shape([[-.05, -.03], [0, -.085], [.05, -.03], [.06, .02], [-.06, .02]].map(q => new THREE.Vector2(...q)))), TILE), { at: p, rot: [0, Math.atan2(out[0], out[2]), 0] }));
    if (!far) {
      const n = Math.floor((x1 - x0 - .1) / sp); for (let i = 0; i <= n; i++) { const x = (x0 + x1) / 2 + (i - n / 2) * sp, vm = Math.min(1, hl ? (x - x0) / run : 1, hr ? (x1 - x) / run : 1); for (const s of [-1, 1]) { if (vm > .05) { const m = Math.max(2, Math.ceil(vm * 5)); roll(Array.from({ length: m + 1 }, (_, a) => F(x, vm * a / m, s)), i, [0, 0, s]); } if (i < n) { const p = F(x + sp / 2, 0, s); drip([p[0], p[1], p[2] + s * .005], [0, 0, s]); } } }
      const m = Math.floor((2 * b - .1) / sp); for (const s of [-1, 1]) if (s < 0 ? hl : hr) for (let i = 0; i <= m; i++) { const z = (i - m / 2) * sp, vm = 1 - Math.abs(z) / b; const f = v => { const q = Math.min(1, Math.abs(z) / (b * (1 - v) + 1e-6)); const p = G(Math.sign(z) * q, v, s); return [p[0], p[1], z]; }; if (vm > .05) { const c = Math.max(2, Math.ceil(vm * 5)); roll(Array.from({ length: c + 1 }, (_, a) => f(vm * a / c * .99)), i, [s, 0, 0]); } if (i < m) { const zz = z + sp / 2, p = G(zz / b, 0, s); drip([p[0], p[1], zz], [s, 0, 0]); } }
    }
    // boxed eaves: soffit, fascia and rows of rafters with gilded ends
    const ie = [inner[0], inner[1]], iz = .2, iy = y - .04, nr = far ? 8 : Math.ceil((x1 - x0) / .17);
    for (const s of [-1, 1]) { const E = [], I = [], T = []; for (let i = 0; i <= nr; i++) { const x = x0 + (x1 - x0) * i / nr, p = F(x, 0, s), xi = Math.max(ie[0], Math.min(ie[1], x)); T.push([p[0], p[1] + .01, p[2]]); E.push([p[0], p[1] - .07, p[2] - s * .01]); I.push([xi, iy, s * iz]); if (!far && i && i < nr) { const q = E[i], a = [xi + (q[0] - xi) * .1, iy - .02 + (q[1] - iy) * .1, s * (iz + (Math.abs(q[2]) - iz) * .1)], c = [xi + (q[0] - xi) * .94, iy + (q[1] - iy) * .94 - .035, s * (iz + (Math.abs(q[2]) - iz) * .94)]; paint.push(bar(a, c, .038, i % 2 ? GN : GN2)); gold.push(disc(.036, GD, 5, [c[0], c[1], c[2] + s * .006], s < 0 ? PI : 0)); } } paint.push(sheet([I, E], far ? 0x55201a : RD2, [0, -1, 0]), sheet([E, T], RD, [0, 0, s])); }
    for (const s of [-1, 1]) if (s < 0 ? hl : hr) { const X = s < 0 ? ie[0] : ie[1], E = [], I = [], T = []; for (let i = 0; i <= 14; i++) { const t = i / 7 - 1, p = G(t, 0, s); T.push([p[0], p[1] + .01, p[2]]); E.push([p[0] - s * .01, p[1] - .07, p[2]]); I.push([X, iy, Math.max(-iz, Math.min(iz, p[2]))]); if (!far && i && i < 14) { const q = E[i], w = I[i], f = .94; paint.push(bar([w[0] + (q[0] - w[0]) * .1, w[1] - .02, w[2] + (q[2] - w[2]) * .1], [w[0] + (q[0] - w[0]) * f, w[1] + (q[1] - w[1]) * f - .035, w[2] + (q[2] - w[2]) * f], .038, i % 2 ? GN : GN2)); } } paint.push(sheet([I, E], far ? 0x55201a : RD2, [0, -1, 0]), sheet([E, T], RD, [s, 0, 0])); }
    // ridge, hips, dragon-fish at the ends and a file of little beasts on each hip
    const a0 = L(1), a1 = Q(1), ry = y + h, rm = (a0 + a1) / 2, rl = a1 - a0 + .1; paint.push(box(rl, .13, .16, TILE, rm, ry + .06, 0), box(rl, .12, .1, TILE2, rm, ry + .18, 0)); paint.push(put(cyl(.07, .07, rl, TILE, far ? 6 : 10, 0, 0, 0, 0, 0, PI / 2), { at: [rm, ry + .27, 0] })); if (!far) for (const z of [-1, 1]) for (let i = 0, n = Math.max(1, Math.round(rl / .5)); i < n; i++) gold.push(k.paint(new THREE.SphereGeometry(.035, 5, 4), GD, a0 + rl * (i + .5) / n - .05, ry + .18, z * .05));
    const fish = (x, s, q) => { const o = [[-.02, 0], [.3, 0], [.42, .1], [.4, .22], [.3, .26], [.3, .36], [.22, .5], [.24, .66], [.34, .78], [.46, .76], [.5, .66], [.56, .78], [.48, .92], [.3, .96], [.12, .86], [.02, .66], [-.04, .4]].map(([a, c]) => [-s * a * q, c * q]); if (s > 0) o.reverse(); paint.push(put(plate(o, .13 * q + .03, TILE2, [], far ? 0 : .02), { at: [x + s * .08, ry + .04, 0] })); if (!far) for (const z of [-1, 1]) { gold.push(k.paint(new THREE.SphereGeometry(.04 * q, 8, 6), GD, x + s * .08 - s * .26 * q, ry + .04 + .3 * q, z * (.075 * q + .015)), k.paint(new THREE.TorusGeometry(.09 * q, .02 * q, 5, 12), GD, x + s * .08 - s * .12 * q, ry + .04 + .52 * q, z * (.07 * q + .015))); } };
    if (hl) fish(a0, -1, fin); if (hr) fish(a1, 1, fin);
    for (const s of [-1, 1]) if (s < 0 ? hl : hr) for (const z of [-1, 1]) { const P = []; for (let i = 0; i <= 6; i++) { const p = G(z, 1 - i / 6, s); P.push([p[0], p[1] + .06, p[2]]); } const l = P[6], w = P[5]; P.push([l[0] + (l[0] - w[0]) * .45, l[1] + .13, l[2] + (l[2] - w[2]) * .45]); if (far) { for (const [i, j] of [[0, 3], [3, 5], [5, 7]]) paint.push(bar(P[i], P[j], .07, TILE2)); continue; } paint.push(k.tube(P, .065, TILE2, 9, 6), k.tube(P.map(p => [p[0], p[1] + .07, p[2]]), .035, TILE, 9, 5)); const tip = P[7]; paint.push(k.paint(new THREE.SphereGeometry(.08, 8, 6), TILE2, tip[0], tip[1] + .03, tip[2])); gold.push(k.paint(new THREE.SphereGeometry(.05, 7, 5), GD, tip[0], tip[1] + .13, tip[2]));
        for (let i = 0; i < (b > 1 ? 4 : 3); i++) { const t = 5.8 - i * .62, a = Math.floor(t), f = t - a, p = P[a].map((c, j) => c + (P[a + 1][j] - c) * f), an = Math.atan2(l[0] - w[0], l[2] - w[2]); paint.push(put([k.paint(new THREE.SphereGeometry(.05, 5, 4), TILE2, 0, .14, -.01), k.paint(new THREE.SphereGeometry(.036, 5, 4), TILE2, 0, .22, .035), box(.05, .12, .05, TILE2, 0, .09, .03)], { at: p, rot: [0, an, 0] })); }
        // a small bell under each corner
        gold.push(rod([l[0], l[1] - .12, l[2]], [l[0], l[1] - .24, l[2]], .008, GD, .008, 4), lathe([[.055, 0], [.045, .03], [.035, .09], [.012, .12]], GD, 8, l[0], l[1] - .35, l[2])); }
  };
  // middle stage: short posts, name board, then the great roof
  const P0 = 2.4, Y1 = 7.08; paint.push(box(2 * CI + .7, .1, .56, GN, 0, Y1 + .05, 0)); gold.push(box(2 * CI + .72, .03, .58, GD, 0, Y1 + .1, 0));
  for (const s of [-1, 1]) { paint.push(rbox(.3, 1.8, .34, .03, RD, s * P0, Y1 + 1.0, 0)); if (!far) { gold.push(box(.32, .04, .36, GD, s * P0, Y1 + .2, 0), box(.32, .04, .36, GD, s * P0, Y1 + 1.3, 0)); } }
  beam(-P0 + .15, P0 - .15, 8.42, 8.88, .36, R.top); paint.push(box(2 * P0, .1, .5, GN, 0, 8.93, 0));
  paint.push(box(2 * P0 - .2, 1.26, .1, RD2, 0, 7.8, 0)); const nw = 3.75, nh = 1.09;
  for (const z of [-1, 1]) { const r = [0, z < 0 ? PI : 0, 0], tilt = z * .07, at = (y, o) => [0, y, z * (.17 + o + (y - 7.8) * .07)]; const fr = [box(nw + .24, .11, .1, GD, 0, nh / 2 + .03, 0), box(nw + .24, .11, .1, GD, 0, -nh / 2 - .03, 0), box(.11, nh + .1, .1, GD, -nw / 2 - .06, 0, 0), box(.11, nh + .1, .1, GD, nw / 2 + .06, 0, 0)]; gold.push(...fr.map(g => put(g, { rot: [.07, 0, 0] })).map(g => put(g, { at: [0, 7.8, z * .2], rot: r }))); paint.push(put(put(box(nw, nh, .06, BL), { rot: [.07, 0, 0] }), { at: [0, 7.8, z * .18], rot: r })); const c = art.length; pic(nw, nh, R.name, [0, 0, .035], [0, 0, 0]); put(put(art[c], { rot: [.07, 0, 0] }), { at: [0, 7.8, z * .18], rot: r });
    if (!far) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) gold.push(k.paint(new THREE.TorusGeometry(.075, .022, 3, 9), GD, s * (nw / 2 + .2), 7.42 + i * .25, z * .14)); }
  dougong(-P0 - .12, P0 + .12, 8.98, .56, .62, 9); roof(-3.45, 3.45, 1.35, 9.62, 1.15, [-P0 - .1, P0 + .1], { lift: .42, fin: 1 });
  // flaming pearl on the great ridge
  if (!far) { gold.push(lathe([[.13, 0], [.15, .05], [.07, .1], [.06, .15]], GD, 14, 0, 11.0, 0), k.paint(new THREE.SphereGeometry(.15, 16, 12), GD, 0, 11.3, 0)); const fl = [[.15, -.06], [.24, -.1], [.33, .02], [.29, .14], [.33, .27], [.24, .24], [.2, .4], [.13, .3], [.07, .52], [0, .66]]; gold.push(plate([[0, .1], ...fl, ...fl.slice(0, -1).reverse().map(([a, c]) => [-a, c])].map(([a, c]) => [a * .92, 11.27 + c * .92]), .05, 0xe08a2a)); }
  for (const s of [-1, 1]) {
    const m = (a, b) => s > 0 ? [a, b] : [-b, -a], o = s > 0 ? { hl: false } : { hr: false };
    dougong(...m(P0 + .17, CI + .35), Y1 + .12, .46, .46, 4); roof(...m(P0 + .16, CI + 1.0), 1.0, 7.78, .72, m(P0 + .16, CI + .3), { ...o, lift: .28, fin: .7 });
    paint.push(box(CO - CI + .1, .1, .5, GN, s * (CO + CI + .5) / 2, 5.77, 0), box(.5, .1, .56, GN, s * CO, 5.92, 0)); dougong(...m(sx0 + .04, CO + .33), 5.84, .46, .52, 6); roof(...m(CI + .29, CO + .86), 1.12, 6.42, .8, m(CI + .3, CO + .3), { ...o, lift: .3, fin: .8 });
  }
  // floodlights tucked on the bases
  if (!far) for (const x of [-CO, -CI, CI, CO]) for (const s of [-1, 1]) { matte.push(box(.16, .1, .12, 0x1a1c1e, x, .71, s * .42)); glow.push(box(.12, .012, .08, 0xffe2b0, x, .765, s * .42)); }

  // ---------- turn the gate to face down Wardour Street
  for (const l of [paint, gold, plain, glow, matte, art]) put(l.splice(0, Infinity, ...l.flat(3)) && l, { at: [OFF[0], 0, OFF[1]], rot: [0, YAW, 0] });

  // ---------- red lanterns strung over Gerrard Street and the top of Wardour Street
  const seg = far ? 6 : 12, caps = [], wires = []; // kept apart from the gate, so that the map and the album centre on the gate itself
  const lantern = (x, y, z, r, i) => {
    const h = r * .82, pr = far ? [[.45, -1], [1, 0], [.45, 1]] : [[.42, -1], [.8, -.7], [.99, -.22], [.99, .22], [.8, .7], [.42, 1]], c = [0xd01c12, 0xc4170f, 0xd9251a][i % 3];
    const g = lathe(pr.map(([a, b]) => [a * r, b * h]), c, seg, x, y, z); if (!far) shade(g, (X, Y, Z, q) => { const v = (Y - y) / h; const a = Math.round(Math.atan2(X - x, Z - z) / (PI / 6)); q.multiplyScalar((1.15 - v * v * .5) * (a & 1 ? .72 : 1.08)); }); lamps.push(g);
    caps.push(cyl(r * .43, r * .43, r * .17, GD, far ? 5 : 6, x, y + h * 1.06, z), cyl(r * .43, r * .43, r * .17, GD, far ? 5 : 6, x, y - h * 1.06, z));
    if (!far) wires.push(cyl(.025, .06, .3, 0xd8a02c, 5, x, y - h * 1.12 - .19, z));
    else wires.push(cyl(.025, .06, .3, 0xd8a02c, 3, x, y - h * 1.12 - .19, z));
  };
  const string = (a, b, sag, n, id) => { const f = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; const P = Array.from({ length: far ? 4 : 9 }, (_, i) => f(i / (far ? 3 : 8))); for (let i = 1; i < P.length; i++) wires.push(bar(P[i - 1], P[i], .011, 0x2a2422, 3)); for (let i = 0; i < n; i++) { const p = f((i + .5) / n), r = .27 + hash(id, i) * .035; if (!far) wires.push(bar(p, [p[0], p[1] - .14, p[2]], .008, 0x2a2422, 3)); lantern(p[0], p[1] - .14 - r * .95, p[2], r, id + i); } };
  // wall to wall, measured against the map: [north x, z, south x, z]
  const G = [[5.24, -14.93, 9.42, -7.68], [9.99, -17.69, 14.4, -10.07], [14.73, -20.49, 19.37, -12.46], [19.47, -23.29, 24.34, -14.85], [34.63, -32.02, 39.33, -23.88], [39.41, -34.74, 44.12, -26.58], [44.19, -37.47, 48.91, -29.29], [48.97, -40.19, 53.7, -31.99], [53.75, -42.91, 58.49, -34.7], [58.52, -45.63, 63.28, -37.4], [63.3, -48.35, 68.07, -40.11], [68.08, -51.08, 72.86, -42.81]];
  const W = [[-14.42, -14.02, -3.2, -18.92], [-16.61, -19.02, -5.49, -23.89], [-18.8, -24.02, -7.79, -28.84], [-21, -29.02, -9.95, -33.86], [-23.19, -34.03, -12.2, -38.84]];
  G.forEach((q, i) => string([q[0], 7.2 + hash(i, 1) * .3, q[1]], [q[2], 7.2 + hash(i, 2) * .3, q[3]], .55, 6, i * 7)); W.forEach((q, i) => string([q[0], 7.6 + hash(i, 3) * .3, q[1]], [q[2], 7.6 + hash(i, 4) * .3, q[3]], .7, 6, 100 + i * 7));

  return { parts: { gold, plain, glow, matte }, extra: [{ geo: k.merge(paint), mat: floodlit(k) }, k.decal(k.merge(art), 2048, 1024, artwork, { glow: .3, key: 'chinatown-gate-art', rough: .38 })],
    joints: { lanterns: { at: [0, 0, 0], parts: { gold: caps, matte: wires }, extra: [{ geo: k.merge(lamps), mat: silk(k) }] } },
    animate(J, t, s) { J.lanterns.visible = !s?.stand; J.lanterns.scale.setScalar(s?.stand ? 1e-4 : 1); } };
}
