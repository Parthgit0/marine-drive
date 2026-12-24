// London bus shelter with its flag. 4 m long, open side to the road (-z). Buses run towards -x, so the flag and the advert stand at that end
// and the clear glass end looks back up the road at what is coming.
export const meta = {
  id: 'bus_stop', name: 'Bus stop',
  about: 'London has about 19,000 bus stops, and its red buses have not taken cash since July 2014.',
  kind: 'street',
};
const RED = 0xc4161d, DARK = 0x33373b, ALU = 0xb4b8ba, PALE = 0xd9dbd8;
const cR = '#cf1820', cK = '#1c1d20', cW = '#f6f5f0', cB = '#1d3a7a';

// ---------- drawings
const AW = 2048, AH = 1024, A = { fascia: [0, 0, 2048, 80], flag: [0, 104, 460, 920], wall: [468, 104, 960, 916], post: [1436, 104, 400, 588], letter: [1436, 700, 200, 200], smoke: [1644, 700, 192, 256] };
const GW = 1408, GH = 1024, G = { one: [0, 0, 700, 1024], two: [708, 0, 700, 1024] };
const hexc = n => '#' + n.toString(16).padStart(6, '0');
const text = (c, F, s, x, y, px, col, { w = 600, al = 'left', max } = {}) => { c.font = `${w} ${px}px ${F}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(s, x, y, max); };
const rr = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const area = (c, [x, y, w, h], f) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); f(w, h); c.restore(); };
/** a double decker seen head on, w wide, top left at x,y */
const busIcon = (c, x, y, w, body, hole) => { const u = w / 100; rr(c, x, y, w, 128 * u, 14 * u, body); rr(c, x + 10 * u, y + 11 * u, 80 * u, 27 * u, 5 * u, hole); rr(c, x + 26 * u, y + 45 * u, 48 * u, 10 * u, 2 * u, hole); rr(c, x + 10 * u, y + 62 * u, 80 * u, 34 * u, 5 * u, hole); for (const s of [12, 74]) { rr(c, x + s * u, y + 106 * u, 14 * u, 9 * u, 4 * u, hole); rr(c, x + (s - 2) * u, y + 124 * u, 18 * u, 18 * u, 4 * u, body); } rr(c, x - 9 * u, y + 58 * u, 7 * u, 24 * u, 3 * u, body); rr(c, x + 102 * u, y + 58 * u, 7 * u, 24 * u, 3 * u, body); };

function drawFlag(c, F, w, h) {
  c.fillStyle = cW; c.fillRect(0, 0, w, h); c.fillStyle = cR; c.fillRect(0, 0, w, 408);
  busIcon(c, w / 2 - 82, 30, 164, cW, cR); text(c, F, 'BUS STOP', w / 2, 366, 96, cW, { w: 700, al: 'center', max: w - 36 });
  text(c, F, 'Towards', 24, 456, 34, cK); text(c, F, 'Victoria, Pimlico', 24, 500, 44, cK, { w: 700, max: w - 48 }); text(c, F, 'or Waterloo', 24, 546, 44, cK, { w: 700 });
  c.fillStyle = '#b9bdbd'; c.fillRect(0, 568, w, h - 568);
  const T = [['11'], ['24', 1], ['88', 1], ['139', 1], ['159', 1], ['N11', 0, 1]];
  T.forEach(([n, day, night], i) => { const x = 10 + i % 2 * 223, y = 578 + Math.floor(i / 2) * 114, tw = 217, th = 108; c.fillStyle = '#8e9393'; c.fillRect(x + 2, y + 3, tw, th); c.fillStyle = night ? cB : '#fbfaf6'; c.fillRect(x, y, tw, th); text(c, F, n, x + tw / 2, y + (day ? 72 : 86), day ? 78 : 88, night ? '#fff' : cK, { w: 700, al: 'center' }); if (day) { c.fillStyle = '#f1c21b'; c.fillRect(x, y + 82, tw, 26); text(c, F, '24 hour', x + tw / 2, y + 102, 22, cK, { al: 'center' }); } });
}
function drawWall(c, F, k, w, h) {
  c.fillStyle = cW; c.fillRect(0, 0, w, h); c.fillStyle = cK; c.fillRect(0, 0, w, 74); text(c, F, 'Buses from here', 24, 53, 48, '#fff', { w: 700 }); busIcon(c, w - 74, 12, 36, '#fff', cK);
  // left: the spider map
  const mw = 560; c.save(); c.beginPath(); c.rect(0, 74, mw, h); c.clip(); c.fillStyle = '#f3efe2'; c.fillRect(0, 74, mw, h);
  c.lineCap = c.lineJoin = 'round'; const line = (p, col, W) => { c.strokeStyle = col; c.lineWidth = W; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  line([[-20, 800], [90, 800], [190, 700], [330, 700], [400, 630], [600, 630]], '#bcdcec', 44); c.save(); c.translate(214, 676); text(c, F, 'River Thames', 0, 30, 17, '#4f86a5'); c.restore();
  c.fillStyle = '#e4ddc4'; c.beginPath(); c.roundRect(212, 392, 136, 116, 14); c.fill();
  const R = [['#c8202a', [[256, 450], [256, 560], [120, 690], [120, 760], [50, 830], [50, 930]]], ['#1f7a3d', [[272, 450], [272, 250], [180, 158], [180, 100]]], ['#1f7a3d', [[272, 450], [272, 575], [172, 760], [172, 930]]], ['#2a5caa', [[288, 450], [288, 262], [400, 150], [400, 100]]], ['#2a5caa', [[288, 450], [288, 600], [288, 930]]], ['#d9861a', [[304, 450], [304, 420], [420, 304], [520, 304]]], ['#d9861a', [[304, 450], [304, 480], [440, 616], [440, 700]]], ['#7a3f8f', [[256, 450], [230, 424], [100, 424], [60, 384], [60, 220]]]];
  for (const [col, p] of R) line(p, col, 11);
  const S = [[180, 112, 'Hampstead'], [180, 158, 'Camden Town', -132, 6], [272, 262, 'Euston', -80, 6], [400, 112, 'Highgate'], [360, 190, "King's Cross"], [420, 304, 'Holborn', -20, -16], [510, 304, 'Bank', -20, -16], [60, 230, 'Kilburn'], [60, 330, 'Paddington'], [120, 424, 'Hyde Park', -34, 32], [440, 690, 'Waterloo'], [372, 548, 'Aldwych'], [120, 716, 'Victoria', -94, 6], [50, 860, 'Fulham'], [172, 850, 'Pimlico'], [288, 790, 'Vauxhall'], [288, 880, 'Brixton'], [288, 600, 'Lambeth']];
  for (const [x, y, s, dx = 15, dy = 6] of S) { c.fillStyle = '#fff'; c.strokeStyle = cK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.stroke(); text(c, F, s, x + dx, y + dy, 20, cK); }
  rr(c, 222, 424, 116, 52, 8, cR); text(c, F, 'You are here', 280, 457, 19, '#fff', { al: 'center', w: 700 }); c.restore();
  // right: three timetables
  const rows = [['11', 'Victoria, Fulham'], ['24', 'Pimlico'], ['139', 'Waterloo']];
  rows.forEach(([n, to], i) => { const x = mw + 16, y = 90 + i * 276, W = w - mw - 32; rr(c, x, y, W, 264, 4, '#fff'); c.strokeStyle = '#b5b5b0'; c.lineWidth = 2; c.strokeRect(x, y, W, 264); c.fillStyle = cR; c.fillRect(x, y, W, 54); text(c, F, n, x + 12, y + 42, 44, '#fff', { w: 700 }); text(c, F, to, x + 100, y + 37, 26, '#fff', { max: W - 110 }); times(c, F, k, x + 10, y + 62, W - 20, 192, 9, i); });
}
function times(c, F, k, x, y, w, h, n, s) { const rh = h / n; for (let r = 0; r < n; r++) { if (r % 2) { c.fillStyle = '#e9edf2'; c.fillRect(x, y + r * rh, w, rh); } text(c, F, String(5 + r * 2).padStart(2, '0'), x + 4, y + rh * (r + .78), rh * .8, cR, { w: 700 }); const m = 6, a = Math.floor(k.hash(r, s) * 8); for (let j = 0; j < m; j++) text(c, F, String(a + j * 9 + Math.floor(k.hash(r * 7 + j, s) * 3)).padStart(2, '0'), x + rh * 1.6 + j * (w - rh * 1.6) / m, y + rh * (r + .78), rh * .74, '#26282c', { w: 500 }); } }
function drawPost(c, F, k, w, h) {
  c.fillStyle = cW; c.fillRect(0, 0, w, h); c.fillStyle = '#f1c21b'; c.fillRect(0, 0, w, 74); text(c, F, 'Bus times', 18, 53, 48, cK, { w: 700 });
  [['11', 'Victoria'], ['24', 'Pimlico']].forEach(([n, t], i) => { const y = 84 + i * 250; c.fillStyle = cR; c.fillRect(12, y, w - 24, 46); text(c, F, n, 22, y + 37, 40, '#fff', { w: 700 }); text(c, F, t, 90, y + 34, 28, '#fff'); times(c, F, k, 12, y + 52, w - 24, 186, 8, i + 5); });
}
function drawAtlas(c, F, k) {
  c.fillStyle = hexc(RED); c.fillRect(0, 0, AW, AH);
  area(c, A.fascia, (w, h) => { busIcon(c, 130, 9, 43, cW, hexc(RED)); text(c, F, 'BUS STOP', 200, 62, 64, cW, { w: 700 }); text(c, F, 'Towards Victoria, Pimlico or Waterloo', w - 220, 57, 46, cW, { al: 'right' }); c.fillStyle = cW; c.beginPath(); c.arc(w - 160, h / 2, 34, 0, 7); c.fill(); text(c, F, 'K', w - 160, 59, 53, hexc(RED), { w: 700, al: 'center' }); });
  area(c, A.flag, (w, h) => drawFlag(c, F, w, h)); area(c, A.wall, (w, h) => drawWall(c, F, k, w, h)); area(c, A.post, (w, h) => drawPost(c, F, k, w, h));
  area(c, A.letter, (w, h) => { c.fillStyle = cR; c.fillRect(0, 0, w, h); text(c, F, 'K', w / 2, 142, 118, '#fff', { w: 700, al: 'center' }); });
  area(c, A.smoke, (w, h) => { c.fillStyle = cW; c.fillRect(0, 0, w, h); c.strokeStyle = cR; c.lineWidth = 15; c.fillStyle = cK; c.fillRect(48, 86, 78, 15); c.fillStyle = '#d98a3a'; c.fillRect(130, 86, 14, 15); c.beginPath(); c.arc(96, 94, 66, 0, 7); c.moveTo(50, 48); c.lineTo(142, 140); c.stroke(); text(c, F, 'No smoking', 96, 204, 31, cK, { w: 700, al: 'center' }); text(c, F, 'in this shelter', 96, 236, 25, cK, { al: 'center' }); });
}
/** Poster one: the hit show. */
function posterPigeon(c, F, w, h) {
  for (let i = 0; i < 14; i++) { const x = i * w / 14, g = c.createLinearGradient(x, 0, x + w / 14, 0); g.addColorStop(0, '#4a0d1c'); g.addColorStop(.45, '#a51f33'); g.addColorStop(1, '#56101f'); c.fillStyle = g; c.fillRect(x, 0, w / 14 + 1, h); }
  let g = c.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, 'rgba(255,236,180,.05)'); g.addColorStop(1, 'rgba(255,236,180,.62)'); c.fillStyle = g; c.beginPath(); c.moveTo(300, 0); c.lineTo(400, 0); c.lineTo(640, 800); c.lineTo(60, 800); c.fill();
  c.fillStyle = '#2b1210'; c.fillRect(0, 790, w, h); c.fillStyle = '#f7dc93'; c.beginPath(); c.ellipse(350, 800, 292, 40, 0, 0, 7); c.fill();
  // legs, one kicking
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#e0607a'; c.lineWidth = 15; const L = p => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); }; L([[330, 680], [322, 796], [268, 802]]); L([[322, 796], [366, 804]]); L([[380, 670], [456, 726], [520, 690]]); L([[520, 690], [512, 652]]); L([[520, 690], [562, 688]]);
  // tail, body, wing
  c.fillStyle = '#5a6472'; c.beginPath(); c.moveTo(220, 590); c.lineTo(62, 706); c.lineTo(96, 742); c.lineTo(280, 670); c.fill(); c.fillStyle = '#39414d'; c.beginPath(); c.moveTo(96, 680); c.lineTo(62, 706); c.lineTo(96, 742); c.lineTo(134, 727); c.fill();
  c.fillStyle = '#93a0b0'; c.beginPath(); c.moveTo(196, 640); c.bezierCurveTo(210, 500, 350, 520, 392, 372); c.bezierCurveTo(400, 330, 500, 330, 496, 410); c.bezierCurveTo(560, 560, 520, 700, 370, 706); c.bezierCurveTo(290, 712, 200, 700, 196, 640); c.fill();
  g = c.createLinearGradient(380, 400, 500, 520); g.addColorStop(0, '#2f8f6d'); g.addColorStop(.5, '#3f9f86'); g.addColorStop(1, '#8a4f9e'); c.fillStyle = g; c.beginPath(); c.moveTo(386, 400); c.quadraticCurveTo(440, 440, 497, 412); c.quadraticCurveTo(534, 480, 530, 540); c.quadraticCurveTo(430, 560, 352, 470); c.fill();
  c.fillStyle = '#7c8999'; c.beginPath(); c.moveTo(186, 652); c.bezierCurveTo(230, 520, 350, 520, 410, 580); c.bezierCurveTo(400, 660, 290, 690, 186, 652); c.fill(); c.strokeStyle = '#39414d'; c.lineWidth = 14; L([[262, 566], [306, 668]]); L([[312, 548], [354, 650]]);
  // head
  c.fillStyle = '#6f7c8d'; c.beginPath(); c.ellipse(446, 372, 60, 56, 0, 0, 7); c.fill(); c.fillStyle = '#e9b24a'; c.beginPath(); c.moveTo(498, 352); c.lineTo(566, 384); c.lineTo(498, 396); c.fill(); c.fillStyle = '#f4efe6'; c.beginPath(); c.ellipse(500, 356, 14, 10, .3, 0, 7); c.fill(); c.fillStyle = '#f2842b'; c.beginPath(); c.arc(460, 360, 17, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(464, 360, 9, 0, 7); c.fill();
  // bow tie, hat, cane
  c.fillStyle = cR; c.beginPath(); c.moveTo(470, 440); c.lineTo(424, 414); c.lineTo(424, 474); c.lineTo(516, 414); c.lineTo(516, 474); c.fill();
  c.save(); c.translate(432, 322); c.rotate(-.2); c.fillStyle = '#15161a'; c.beginPath(); c.ellipse(0, 0, 88, 15, 0, 0, 7); c.fill(); c.fillRect(-52, -104, 104, 104); c.beginPath(); c.ellipse(0, -104, 57, 12, 0, 0, 7); c.fill(); c.fillStyle = '#d8a736'; c.fillRect(-52, -30, 104, 20); c.restore();
  c.strokeStyle = '#15161a'; c.lineWidth = 11; L([[590, 480], [636, 796]]); c.strokeStyle = '#f3ead2'; L([[590, 480], [586, 456]]); c.fillStyle = '#7c8999'; c.beginPath(); c.moveTo(500, 520); c.quadraticCurveTo(570, 480, 616, 508); c.quadraticCurveTo(610, 548, 510, 600); c.fill();
  // lettering with bulbs
  c.save(); c.textAlign = 'center'; c.font = `700 178px ${F}`; c.lineWidth = 22; c.strokeStyle = '#3a0a12'; c.lineJoin = 'round'; c.strokeText('PIGEON!', 350, 176, 650); c.fillStyle = '#ffd34d'; c.fillText('PIGEON!', 350, 176, 650); c.restore();
  for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#fff3c4' : '#ffb52e'; c.beginPath(); c.arc(22 + i * (w - 44) / 23, 22, 7, 0, 7); c.fill(); }
  text(c, F, 'THE MUSICAL', 196, 232, 44, '#fff3d6', { w: 700, al: 'center' });
  text(c, F, '★★★★★  “Coo!”', 350, 896, 56, '#ffd34d', { w: 700, al: 'center' }); text(c, F, 'Now nesting in the West End', 350, 956, 44, '#fff', { al: 'center' }); text(c, F, 'Please do not feed the cast', 350, 996, 24, '#d8b9a8', { al: 'center' });
}
/** Poster two, on the outside. */
function posterDrizzle(c, F, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1f5f70'); g.addColorStop(1, '#8fc4c0'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = (i * 173) % 760, y = (i * 97) % 800; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 12, y + 40); c.stroke(); }
  c.fillStyle = '#2d6f78'; for (const [x, W, H] of [[0, 90, 170], [90, 60, 120], [150, 110, 210], [300, 70, 130], [370, 130, 180], [500, 70, 250], [570, 130, 150]]) c.fillRect(x, 800 - H, W, H); c.beginPath(); c.arc(265, 640, 52, Math.PI, 0); c.fill(); c.fillRect(213, 640, 104, 160);
  c.strokeStyle = '#3a2a20'; c.lineWidth = 16; c.beginPath(); c.moveTo(350, 330); c.lineTo(350, 700); c.arc(390, 700, 40, Math.PI, 0, true); c.stroke();
  const cols = ['#e8b531', '#f7d868', '#e8b531', '#f7d868']; for (let i = 0; i < 4; i++) { const x0 = 70 + i * 140; c.fillStyle = cols[i]; c.beginPath(); c.moveTo(350, 250); c.quadraticCurveTo(x0 + (i < 2 ? -10 : 0) , 290, x0, 510); c.quadraticCurveTo(x0 + 70, 450, x0 + 140, 510); c.quadraticCurveTo(x0 + 140 + (i > 1 ? 10 : 0), 290, 350, 250); c.fill(); } c.fillStyle = '#3a2a20'; c.fillRect(343, 218, 14, 36);
  text(c, F, 'DRIZZLE', 350, 164, 160, '#fff', { w: 700, al: 'center', max: 640 }); c.fillStyle = '#15323b'; c.fillRect(0, 800, w, h); text(c, F, 'Fine umbrellas, left on', 350, 874, 54, '#fff', { w: 700, al: 'center' }); text(c, F, 'the Tube since 1911', 350, 934, 54, '#fff', { w: 700, al: 'center' }); text(c, F, 'Buy two. You know why.', 350, 990, 34, '#f7d868', { al: 'center' });
}
// ---------- the countdown sign: amber dots, 5 by 7 letters
const DOT = { 1: '010110010010010010111', 2: '01110100010000100110010001000011111', 3: '01110100010000100110000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100', V: '10001100011000110001100010101000100', P: '11110100011000111110100001000010000', W: '10001100011000110101101011010101010', i: '1011111', l: '1111111', c: '0000000001101000100010000110', o: '00000000000111010001100011000101110', t: '010010111010010010001', r: '000000101110100100100', a: '0000000001100001011110010111', m: '00000000001101010101101011010110101', n: '0000000011101001100110011001', e: '0000000001101001111110000110' };
function drawLeds(c, w, h) {
  c.fillStyle = '#0b0b0c'; c.fillRect(0, 0, w, h); const u = 8, on = new Set(); const put = (s, x, y) => { for (const ch of s) { if (ch === ' ') { x += 3; continue; } const g = DOT[ch], n = g.length / 7; for (let i = 0; i < g.length; i++) if (g[i] === '1') on.add((x + i % n) + ',' + (y + Math.floor(i / n))); x += n + 1; } return x; };
  const wid = s => [...s].reduce((a, ch) => a + (ch === ' ' ? 3 : DOT[ch].length / 7 + 1), 0) - 1;
  [['11', 'Victoria', '2 min'], ['24', 'Pimlico', '5 min'], ['139', 'Waterloo', '9 min']].forEach(([a, b, d], i) => { const y = 2 + i * 10; put(a, 2, y); put(b, 21, y); put(d, w / u - 2 - wid(d), y); });
  for (let y = 0; y < h / u; y++) for (let x = 0; x < w / u; x++) { const q = on.has(x + ',' + y); c.fillStyle = q ? '#ffa31a' : '#1b1814'; c.beginPath(); c.arc((x + .5) * u, (y + .5) * u, q ? 3.9 : 2.2, 0, 7); c.fill(); }
}

// ---------- the thing itself
export function build(k, detail) {
  const far = detail > 0, F = k.FONT, P = Math.PI, X = [-1.9, -.62, .65, 1.92], B = .6, U = 2.5;    // post positions, back line, underside of the roof
  // rounded box with only as many facets as its size deserves: n per corner
  const soft = (w, h, d, r, hex, n = 2, m = 1) => { const a = w / 2 - r, b = h / 2 - r, pts = []; [[a, b], [-a, b], [-a, -b], [a, -b]].forEach(([x, y], q) => { for (let i = 0; i <= n; i++) { const t = (q + i / n) * P / 2; pts.push(new k.THREE.Vector2(x + Math.cos(t) * r, y + Math.sin(t) * r)); } }); const v = Math.min(r * .7, d * .25), g = new k.THREE.ExtrudeGeometry(new k.THREE.Shape(pts), { depth: d - v * 2, bevelEnabled: true, bevelThickness: v, bevelSize: v, bevelOffset: -v, bevelSegments: m, curveSegments: 1 }); g.translate(0, 0, -d / 2 + v); return k.paint(g, hex); };
  const bx = (w, h, d, r, hex, x = 0, y = 0, z = 0, a = 0, b = 0, c = 0) => far ? k.box(w, h, d, hex, x, y, z, a, b, c) : k.put(soft(w, h, d, r, hex, 2, w > 1.3 && h > .15 ? 3 : 1), { at: [x, y, z], rot: [a, b, c] });
  const cut = (w, h, [x, y, a, b], W, H, at, ry, g = k.card(w, h)) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + u.getX(i) * a) / W, 1 - (y + (1 - u.getY(i)) * b) / H); return k.put(g, { at, rot: [0, ry, 0] }); };
  const dirty = g => k.shade(g, (x, y, z, c) => { if (y < .5) c.lerp(new k.THREE.Color(0x5b554b), (.5 - Math.max(0, y)) * .7); });
  const paint = [], metal = [], matte = [], clear = [], glow = [], plain = [], ads = [];
  const alongX = pts => (d, hex, x) => k.put(k.plate(pts, d, hex), { rot: [0, P / 2, 0], at: [x, 0, 0] });      // outline [toward road, up], thickness along x

  // roof: pale soffit, shallow curved top, red edge all round
  const top = []; for (let i = 0; i <= (far ? 3 : 10); i++) { const f = i / (far ? 3 : 10); top.push([-.66 + f * 1.4, U + .13 + Math.sin(f * P) * .075 + f * .02]); }
  paint.push(k.shade(alongX([[.74, U + .02], ...top.reverse(), [-.66, U + .02]])(4.02, 0x8b9092, 0), (x, y, z, c) => { if (y < U + .05) c.set(PALE); else c.multiplyScalar(.9 + k.hash(Math.round(x * 3), Math.round(z * 9)) * .16); }));
  paint.push(bx(4.16, .21, .07, .034, RED, 0, U + .095, -.765), bx(4.16, .19, .06, .028, RED, 0, U + .095, .69));
  for (const s of [-1, 1]) paint.push(bx(1.4, .2, .06, .028, RED, s * 2.05, U + .095, -.04, 0, P / 2, 0));
  if (!far) { metal.push(k.box(4.06, .018, .05, ALU, 0, U - .012, -.76)); for (const x of [-1.27, 0, 1.27]) metal.push(alongX([[.7, U + .15], ...top.map(([a, b]) => [a, b + .014]), [-.62, U + .12]])(.05, 0x9a9fa1, x)); }
  // back posts, roof arms, beam
  for (const x of X.slice(1)) { paint.push(dirty(bx(.085, U, .085, .02, DARK, x, U / 2, B))); if (!far) metal.push(k.box(.2, .014, .2, 0x7c8082, x, .007, B)); }
  for (const x of X) paint.push(alongX([[-.6, U - .15], [.62, U - .045], [.62, U + .03], [-.6, U + .03]])(.06, DARK, x));
  paint.push(bx(3.78, .08, .06, .015, DARK, 0, 2.31, B));
  // glass: three bays behind, one end looking up the road
  for (let i = 0; i < 3; i++) { const a = X[i] + (i ? .055 : .09), b = X[i + 1] - .055, w = b - a, m = (a + b) / 2; clear.push(k.box(w, 2, .012, 0xcfe6df, m, 1.26, B)); if (!far) { metal.push(k.box(w, .009, .014, 0x86b5a4, m, .256, B)); for (const y of [.55, 1.95]) for (const s of [a, b]) metal.push(k.box(.075, .06, .034, ALU, s, y, B)); } }
  clear.push(k.box(.012, 2, .86, 0xcfe6df, X[3], 1.26, .12)); metal.push(k.box(.014, 2, .012, 0x86b5a4, X[3], 1.26, -.315));
  if (!far) { metal.push(k.box(.014, .009, .86, 0x86b5a4, X[3], .256, .12), k.box(.014, .009, .86, 0x86b5a4, X[3], 2.264, .12)); for (const y of [.55, 1.95]) metal.push(k.box(.034, .06, .075, ALU, X[3], y, .55)); metal.push(k.rod([X[3], 2.2, -.24], [X[3], U, -.24], .012, ALU)); metal.push(k.box(.03, .07, .05, ALU, X[3], 2.22, -.24)); }
  // tip-up seats on a rail: most have sprung up, two have lost the will
  metal.push(far ? k.box(2.36, .06, .05, 0x8b9092, .65, .5, .46) : k.put(soft(2.36, .07, .05, .02, 0x8b9092), { at: [.65, .5, .46] }));
  for (const x of X.slice(1)) metal.push(k.box(.05, .06, .14, 0x8b9092, x, .5, .53));
  [-.24, .2, .65, 1.1, 1.54].forEach((x, i) => { const up = [1.2, 0, 1.24, 1.17, 0][i] + .06, seat = [];
    if (far) seat.push(k.box(.39, .035, .3, RED, 0, 0, -.16)); else { seat.push(k.put(soft(.39, .3, .034, .05, RED, 4, 2), { rot: [P / 2, 0, 0], at: [0, 0, -.165] }), k.put(soft(.33, .235, .02, .04, 0xa91219, 3), { rot: [P / 2, 0, 0], at: [0, .012, -.17] })); for (const s of [-1, 1]) metal.push(k.box(.018, .11, .09, 0x6f7476, x + s * .155, .545, .425)); metal.push(k.rod([x - .17, .565, .4], [x + .17, .565, .4], .014, ALU)); }
    paint.push(k.put(seat, { rot: [up, 0, 0], at: [x, .568, .4] })); });
  // timetable case in the bay beside the advert
  const tx = -1.245, tw = 1.08, th = 1.03, ty = 1.42; matte.push(k.box(tw + .02, th + .02, .03, 0x8c9092, tx, ty, .555));
  const fr = (w, h, d, e, hex) => far ? [] : [k.plate([[-w / 2 - e, -h / 2 - e], [w / 2 + e, -h / 2 - e], [w / 2 + e, h / 2 + e], [-w / 2 - e, h / 2 + e]], d, hex, [[[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]], .004)];
  paint.push(k.put(fr(tw, th, .06, .035, DARK), { at: [tx, ty, .555] })); plain.push(cut(tw, th, A.wall, AW, AH, [tx, ty, .538], P), cut(tw, th, A.wall, AW, AH, [tx, ty, .572], 0)); if (!far) plain.push(cut(.17, .227, A.smoke, AW, AH, [1.72, 1.8, .592], P), cut(.17, .227, A.smoke, AW, AH, [X[3] + .008, 1.8, .4], P / 2));
  // advert case: a lit box with a poster on each side
  const ax = X[0], az = -.045, aw = 1.2, ah = 1.755, ay = 1.3;
  if (far) paint.push(k.box(.14, 2.12, 1.36, DARK, ax, ay - .02, az)); else { paint.push(k.put(k.plate([[-.68, .22], [.68, .22], [.68, 2.33], [-.68, 2.33]], .17, DARK, [[[-aw / 2, ay - ah / 2], [aw / 2, ay - ah / 2], [aw / 2, ay + ah / 2], [-aw / 2, ay + ah / 2]]], .012), { rot: [0, P / 2, 0], at: [ax, 0, az] })); matte.push(k.box(.1, ah + .02, aw + .02, 0x222427, ax, ay, az)); for (const s of [-1, 1]) clear.push(k.box(.004, ah, aw, 0xe8f0f0, ax + s * .072, ay, az)); }
  for (const z of [-.6, .52]) paint.push(dirty(k.box(.1, .26, .16, 0x2a2d30, ax, .13, z)), k.box(.07, .3, .07, DARK, ax, 2.4, z));
  const ao = far ? .074 : .053; ads.push(cut(aw, ah, G.one, GW, GH, [ax + ao, ay, az], P / 2), cut(aw, ah, G.two, GW, GH, [ax - ao, ay, az], -P / 2));
  // light under the roof
  paint.push(k.box(2.9, .03, .13, 0xb9bcbb, .35, U + .008, -.3)); glow.push(k.box(2.8, .02, .085, 0xfff0d2, .35, U - .012, -.3));
  // countdown sign, across the shelter so the queue can read it
  const sx = -.3, sy = 2.235, sz = -.1, leds = []; paint.push(k.put([bx(1.08, .43, .15, .025, 0x1a1c1f)], { rot: [0, P / 2, 0], at: [sx, sy, sz] })); if (!far) for (const z of [-.4, .2]) metal.push(k.box(.05, .1, .05, ALU, sx, U - .02, z));
  for (const s of [-1, 1]) leds.push(k.card(.99, .33, 0, 0, 0)); k.put(leds[0], { rot: [0, -P / 2, 0], at: [sx - .077, sy, sz] }); k.put(leds[1], { rot: [0, P / 2, 0], at: [sx + .077, sy, sz] });

  // the flag on its own post, at the head of the stop
  const px = -2.95, pz = -1.2, fz = pz + .29, fy = 2.68;
  paint.push(dirty(k.cyl(.042, .042, 3.2, 0xa9adae, far ? 6 : 14, px, 1.6, pz)), k.cyl(.05, .05, .5, 0x2a2d30, far ? 6 : 14, px, .25, pz)); if (!far) paint.push(k.lathe([[.0, 3.235], [.03, 3.225], [.046, 3.2], [.046, 3.17]].reverse(), 0x5c6163, 14, px, 0, pz), k.lathe([[.1, .001], [.095, .02], [.05, .035]], 0x3a3d40, 14, px, 0, pz)); 
  paint.push(k.put([bx(.48, .95, .034, .02, 0xd4d6d4)], { rot: [0, P / 2, 0], at: [px, fy, fz] })); for (const s of [-1, 1]) { plain.push(cut(.46, .92, A.flag, AW, AH, [px + s * .0185, fy, fz], s * P / 2)); plain.push(cut(.3, .441, A.post, AW, AH, [px + s * .0225, 1.42, pz + .235], s * P / 2)); }
  if (!far) for (const y of [2.32, 3.04, 1.28, 1.56]) metal.push(k.cyl(.052, .052, .045, 0x7f8486, 12, px, y, pz), k.box(.03, .04, .07, 0x7f8486, px, y, pz + .06));
  paint.push(k.put([bx(.35, .5, .04, .018, 0x3a3e42)], { rot: [0, P / 2, 0], at: [px, 1.42, pz + .235] }));
  paint.push(k.cyl(.15, .15, .034, cR, far ? 12 : 32, px, fy + .635, fz, 0, 0, P / 2)); metal.push(k.box(.02, .03, .1, 0x7f8486, px, fy + .48, fz)); for (const s of [-1, 1]) plain.push(cut(1, 1, A.letter, AW, AH, [px + s * .0185, fy + .635, fz], s * P / 2, k.paint(new k.THREE.CircleGeometry(.146, far ? 12 : 32), 0xffffff)));

  // the regular
  if (!far) { const b = k.body([{ at: [0, .105, .2], r: [.03, .006] }, { at: [0, .11, .12], r: [.035, .016] }, { at: [0, .115, .07], r: [.05, .04] }, { at: [0, .13, 0], r: [.062, .058] }, { at: [0, .155, -.055], r: [.055, .055] }, { at: [0, .2, -.085], r: [.036, .038] }, { at: [0, .235, -.098], r: [.028, .03] }, { at: [0, .262, -.112], r: [.025, .026] }, { at: [0, .28, -.125], r: [.01, .012] }], 0x8792a0, 10);
    k.shade(b, (x, y, z, c) => { if (y > .24) c.set(0x5f6b7a); else if (y > .175) c.set(x > 0 ? 0x4b7a68 : 0x6d5580); else if (z > .15) c.set(0x3c434c); else if (z > .05 && z < .09 && y > .1) c.set(0x4a525c); });
    const bird = [b, k.put(k.cyl(0, .009, .035, 0x3a3532, 6), { rot: [-1.75, 0, 0], at: [0, .256, -.15] }), k.ball(.006, 0xe07a24, .022, .265, -.122), k.ball(.006, 0xe07a24, -.022, .265, -.122)]; for (const s of [-1, 1]) bird.push(k.rod([s * .022, 0, -.005], [s * .022, .09, .01], .005, 0xb8505e, .005, 5), k.box(.03, .006, .045, 0xb8505e, s * .022, .003, -.015)); for (const s of [-1, 1]) { const wing = k.put(k.ball(1, 0xa4aeb9), { scale: [.02, .042, .105], rot: [.22, s * .12, 0], at: [s * .05, .138, .045] }); bird.push(wing); for (const [z, l] of [[.05, .05], [.085, .042]]) bird.push(k.put(k.ball(1, 0x2e333b), { scale: [.021, l * .7, .008], rot: [-.45, s * .12, 0], at: [s * .056, .134 - (z - .05) * .2, z] })); }
    matte.push(k.put(bird, { rot: [0, .7, 0], at: [1.25, U + .2, -.755] })); }

  const dots = [k.card(3.7, .058, 0, 1.62, B - .012), ...(far ? [] : [k.put(k.card(.8, .058), { rot: [0, P / 2, 0], at: [X[3] + .012, 1.62, .12] })])];
  return {
    parts: { paint, metal, matte, clear, glow },
    extra: [
      k.decal(k.merge([...plain, cut(4.105, .16, A.fascia, AW, AH, [0, U + .095, -.8015], P)]), AW, AH, c => drawAtlas(c, F, k), { key: 'bus_stop-print', rough: .4, glow: .22 }),
      k.decal(k.merge(ads), GW, GH, c => { area(c, G.one, (w, h) => posterPigeon(c, F, w, h)); area(c, G.two, (w, h) => posterDrizzle(c, F, w, h)); }, { key: 'bus_stop-ads', glow: .95, rough: .35 }),
      k.decal(k.merge(leds), 768, 256, drawLeds, { key: 'bus_stop-leds', glow: 2.4, rough: .4 }),
      k.decal(k.merge(dots), 2048, 32, (c, w, h) => { c.fillStyle = '#eef2f0'; for (let x = 12; x < w; x += 64) c.fillRect(x, 2, 40, 28); }, { key: 'bus_stop-dots', clear: 1, double: 1 }),
    ],
  };
}
