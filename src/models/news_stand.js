export const meta = {
  id: 'news_stand', name: 'News stand', kind: 'street',
  about: 'London newspaper sellers have long put the day\'s biggest headline on a board outside, so you can read it for nothing.',
};
const GREEN = 0x1d4a38, GREEN2 = 0x245542, DARK = 0x12281f, CREAM = 0xe6dcc0, WOOD = 0x8a6a47, IRON = 0x1b1d1e, PAPER = 0xcfc9ba;
const SERIF = "Georgia, 'Times New Roman', serif", BLACK = "'Franklin Gothic Heavy', Impact, 'Arial Narrow', sans-serif", HAND = "'Chalkboard SE', 'Comic Sans MS', 'Segoe Print', cursive";
const N = 2048; let H, SANS;

// ---------- drawing helpers
const fit = (c, s, x, y, max, size, font, weight = '', al = 'center') => { c.textAlign = al; c.font = `${weight} ${size}px ${font}`; const w = c.measureText(s).width; if (w > max) c.font = `${weight} ${size * max / w}px ${font}`; c.fillText(s, x, y); };
const rect = (c, f, ...r) => { c.fillStyle = f; c.fillRect(...r); };
const blob = (c, f, x, y, rx, ry = rx, a = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); c.fill(); };
const poly = (c, f, ...p) => { c.fillStyle = f; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
const line = (c, s, w, ...p) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
// columns of tiny grey lines that read as newsprint
const print = (c, x, y, w, h, cols, seed) => { const g = 9, cw = (w - g * (cols - 1)) / cols; for (let i = 0; i < cols; i++) for (let j = 0; j * 6.4 < h - 4; j++) { const end = H(j + i * 40, seed) > .86; rect(c, 'rgba(40,38,36,.62)', x + i * (cw + g), y + j * 6.4, end ? cw * .55 : cw, 2.7); } };

// ---------- pictures used on front pages and covers
function towerBridge(c, x, y, w, h) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#8fb3cc'); g.addColorStop(1, '#e3dcc8'); c.fillStyle = g; c.fillRect(x, y, w, h); rect(c, '#5d7a80', x, y + h * .82, w, h * .2);
  for (const s of [.27, .73]) { const X = x + w * s, t = w * .1; rect(c, '#c5b695', X - t / 2, y + h * .25, t, h * .62); rect(c, '#8b7c62', X - t * .22, y + h * .4, t * .44, h * .2); poly(c, '#5b6670', [X - t * .55, y + h * .27], [X + t * .55, y + h * .27], [X, y + h * .06]); }
  rect(c, '#4b86a8', x + w * .3, y + h * .3, w * .4, h * .045); line(c, '#4b86a8', 5, [x, y + h * .5], [x + w * .12, y + h * .62], [x + w * .23, y + h * .32]); line(c, '#4b86a8', 5, [x + w, y + h * .5], [x + w * .88, y + h * .62], [x + w * .77, y + h * .32]);
  line(c, '#334', 8, [x + w * .3, y + h * .74], [x + w * .43, y + h * .45]); line(c, '#334', 8, [x + w * .7, y + h * .74], [x + w * .57, y + h * .45]); rect(c, '#445', x, y + h * .72, w * .24, 7); rect(c, '#445', x + w * .76, y + h * .72, w * .24, 7);
  for (let i = 0; i < 9; i++) { const X = x + w * (.04 + i * .115); blob(c, '#2b2622', X, y + h * .93, w * .035, h * .1); blob(c, i % 2 ? '#c89a78' : '#7d5840', X, y + h * .82, w * .024); if (i % 2 === 0) line(c, '#2b2622', 3, [X, y + h * .92], [X + 9, y + h * .74]); } c.restore();
}
const umbrella = (c, x, y, r, f, f2) => { line(c, '#222', r * .07, [x, y - r * 1.05], [x, y + r * .85]); c.strokeStyle = '#222'; c.lineWidth = r * .08; c.beginPath(); c.arc(x + r * .14, y + r * .85, r * .14, 0, Math.PI); c.stroke(); c.fillStyle = f; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fill(); c.fillStyle = f2; c.beginPath(); c.ellipse(x, y, r * .4, r, 0, Math.PI, 0); c.fill(); for (const [a, b] of [[-1, -.4], [-.4, .4], [.4, 1]]) blob(c, a === -.4 ? '#0003' : '#0002', x + (a + b) / 2 * r, y, (b - a) / 2 * r, r * .1); };
const pigeonPic = (c, x, y, s, k = 1) => { c.save(); c.translate(x, y); c.scale(s * k, s); poly(c, '#59616b', [-.5, .1], [-1.1, .32], [-1, .1]); blob(c, '#8b95a1', -.1, 0, .62, .38, -.2); blob(c, '#6b7480', -.25, .02, .45, .22, .1); blob(c, '#5f7f78', .36, -.28, .22, .3, .3); blob(c, '#7f8995', .45, -.58, .2, .18); poly(c, '#333', [.62, -.6], [.85, -.52], [.62, -.5]); blob(c, '#ef8a2c', .5, -.6, .055); blob(c, '#111', .5, -.6, .025); line(c, '#d2606a', .06, [0, .36], [.02, .66]); line(c, '#d2606a', .06, [-.2, .36], [-.18, .66]); line(c, '#2f353c', .07, [-.5, .02], [-.12, .16]); c.restore(); };
const bus = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); rect(c, '#c4161c', -1, -1.1, 2, 1.8); for (const Y of [-.95, -.05]) for (let i = 0; i < 4; i++) rect(c, '#223140', -.9 + i * .46, Y, .4, .42); rect(c, '#f2e8c8', -1, -.32, 2, .1); blob(c, '#111', -.55, .72, .24); blob(c, '#111', .55, .72, .24); blob(c, '#999', -.55, .72, .1); blob(c, '#999', .55, .72, .1); c.restore(); };

// ---------- the papers (400 x 500)
const PAPERS = [
  ['The London Lantern', SERIF, '#f4f1e8', '#111', ['BRIDGE LIFTS,', 'TOURISTS AMAZED'], '£1.50', towerBridge],
  ['EVENING PIGEON', BLACK, '#f2efe6', '#fff', ['CHIP STOLEN', 'IN BROAD DAYLIGHT'], '90p', (c, x, y, w, h) => { rect(c, '#bcc7c9', x, y, w, h); rect(c, '#8d8f8a', x, y + h * .78, w, h * .3); pigeonPic(c, x + w * .42, y + h * .52, h * .4); poly(c, '#f0c040', [x + w * .62, y + h * .28], [x + w * .8, y + h * .2], [x + w * .82, y + h * .27], [x + w * .64, y + h * .35]); }],
  ['The Daily Kettle', SERIF, '#f6f3ea', '#111', ['TEA: STILL HOT,', 'SAY EXPERTS'], '£1.20', (c, x, y, w, h) => { rect(c, '#d9c7a4', x, y, w, h); blob(c, '#fff', x + w * .5, y + h * .83, w * .26, h * .09); poly(c, '#fff', [x + w * .33, y + h * .38], [x + w * .67, y + h * .38], [x + w * .61, y + h * .82], [x + w * .39, y + h * .82]); blob(c, '#8a4a1c', x + w * .5, y + h * .38, w * .17, h * .06); c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.arc(x + w * .68, y + h * .56, h * .12, -1.4, 1.6); c.stroke(); for (const i of [-1, 0, 1]) line(c, '#fff9', 5, [x + w * (.5 + i * .07), y + h * .3], [x + w * (.52 + i * .07), y + h * .2], [x + w * (.49 + i * .07), y + h * .08]); }],
  ['THE MORNING BUS', BLACK, '#f3f0e6', '#fff', ['THREE ARRIVE', 'AT ONCE'], '80p', (c, x, y, w, h) => { rect(c, '#a9bccb', x, y, w, h); rect(c, '#6a6c6c', x, y + h * .8, w, h * .2); for (const i of [2, 1, 0]) bus(c, x + w * (.25 + i * .25), y + h * (.62 - i * .05), h * .27); }],
  ['The South Banker', SERIF, '#f3d3bd', '#3a1c22', ['Pound up, then down,', 'then up a bit'], '£3.50', (c, x, y, w, h) => { rect(c, '#e7bfa5', x, y, w, h); for (let i = 1; i < 5; i++) rect(c, '#0002', x, y + h * i / 5, w, 2); const p = []; for (let i = 0; i <= 12; i++) p.push([x + w * i / 12, y + h * (.5 + Math.sin(i * 1.1) * .22 - i * .012 + (H(i, 5) - .5) * .16)]); line(c, '#8c1c2c', 6, ...p); }],
  ['The Thames Trumpet', SERIF, '#f1eee4', '#123a5c', ['TIDE GOES OUT,', 'COMES BACK IN'], '£1.40', (c, x, y, w, h) => { rect(c, '#e9b779', x, y, w, h * .55); blob(c, '#f7ecc8', x + w * .7, y + h * .36, h * .13); poly(c, '#55636c', [x, y + h * .56], [x, y + h * .34], [x + w * .18, y + h * .34], [x + w * .2, y + h * .1], [x + w * .24, y + h * .1], [x + w * .26, y + h * .34], [x + w * .46, y + h * .38], [x + w * .5, y + h * .56]); rect(c, '#3f6d80', x, y + h * .55, w, h * .45); for (let i = 0; i < 14; i++) rect(c, '#ffffff44', x + H(i, 9) * w * .8, y + h * (.6 + i * .027), 50, 3); }],
  ['DAILY QUEUE', BLACK, '#f4f1e7', '#fff', ['MAN PUSHES IN,', 'NATION SHAKEN'], '£1', (c, x, y, w, h) => { rect(c, '#c9d2c8', x, y, w, h); rect(c, '#8b8d88', x, y + h * .84, w, h * .2); const q = ['#35465c', '#7a2f2f', '#2f2f33', '#54714f', '#8a7046', '#40345c', '#2b4d52']; q.forEach((f, i) => { const X = x + w * (.1 + i * .134); blob(c, f, X, y + h * .66, w * .05, h * .25); blob(c, i % 3 ? '#d7a784' : '#6b4630', X, y + h * .34, w * .035); }); c.strokeStyle = '#d3121b'; c.lineWidth = 7; c.beginPath(); c.arc(x + w * .5, y + h * .5, h * .4, 0, 7); c.stroke(); }],
  ['The Weekly Drizzle', SERIF, '#efede6', '#24343f', ['SUN SEEN OVER', 'CROYDON'], '£2', (c, x, y, w, h) => { rect(c, '#7d8d99', x, y, w, h); blob(c, '#f4cf4a', x + w * .6, y + h * .4, h * .2); for (const [a, b, r] of [[.42, .5, .2], [.56, .6, .22], [.74, .56, .19], [.28, .6, .16]]) blob(c, '#dfe4e6', x + w * a, y + h * b, h * r * 1.5, h * r); rect(c, '#46505a', x, y + h * .84, w, h * .2); }],
];
const TAB = { 1: '#c2181f', 3: '#1757a6', 6: '#111' };
function paper(c, x, y, w, h, i) {
  const [name, font, bg, ink, head, price, pic] = PAPERS[i], tab = TAB[i]; c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); rect(c, bg, 0, 0, w, h);
  if (tab) { rect(c, tab, 12, 12, w - 24, 82); c.fillStyle = ink; fit(c, name, w / 2, 76, w - 52, 74, font); } else { c.fillStyle = ink; fit(c, name, w / 2, 66, w - 30, 58, font, 'bold'); rect(c, ink, 14, 82, w - 28, 2); }
  c.fillStyle = '#333'; fit(c, 'LONDON', 16, 110, 90, 13, SANS, '', 'left'); fit(c, 'LATE EDITION', w / 2, 110, 160, 13, SANS); fit(c, price, w - 16, 110, 90, 16, SANS, 'bold', 'right'); rect(c, ink === '#fff' ? '#111' : ink, 14, 116, w - 28, 2);
  c.fillStyle = '#111'; const f = tab ? BLACK : SERIF, hs = tab ? 66 : 48; fit(c, head[0], w / 2, 116 + hs, w - 28, hs, f, tab ? '' : 'bold'); fit(c, head[1], w / 2, 118 + hs * 2, w - 28, hs, f, tab ? '' : 'bold');
  const t = 134 + hs * 2; pic(c, 14, t, w - 28, tab ? 190 : 170); print(c, 14, t + (tab ? 200 : 182), w - 28, h - t - (tab ? 200 : 182), tab ? 3 : 5, i); c.restore();
}

// ---------- the magazines (256 x 341)
const MAGS = [
  ['MODERN PIGEON', '#9fc8d8', '#14364a', c => { rect(c, '#c9b99a', 0, 270, 256, 80); pigeonPic(c, 120, 205, 92); }, ['Is your statue', 'big enough?']],
  ['BOLLARD', '#f0c419', '#111', c => { rect(c, '#1b1b1d', 98, 130, 60, 180); blob(c, '#1b1b1d', 128, 130, 30, 34); rect(c, '#f4f4f0', 98, 165, 60, 20); rect(c, '#2c2c30', 88, 292, 80, 22); }, ['ISSUE 412', 'Still standing']],
  ['What Kettle?', '#f6efe2', '#b3202a', c => { blob(c, '#c4202c', 128, 225, 72, 66); rect(c, '#c4202c', 64, 245, 128, 46); poly(c, '#a3161f', [186, 220], [236, 176], [240, 190], [192, 256]); c.strokeStyle = '#1b1b1d'; c.lineWidth = 13; c.beginPath(); c.arc(128, 180, 54, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); blob(c, '#1b1b1d', 128, 158, 12, 9); blob(c, '#ffffff66', 98, 212, 12, 28, .4); }, ['50 boiled', 'and rated']],
  ['TOTAL UMBRELLA', '#27567d', '#fff', c => { for (let i = 0; i < 46; i++) line(c, '#ffffff66', 2, [H(i, 1) * 256, 90 + H(i, 2) * 240], [H(i, 1) * 256 - 5, 104 + H(i, 2) * 240]); umbrella(c, 128, 212, 88, '#e0452f', '#f5a03a'); }, ['Inside out?', 'We can help']],
  ['CORGI LIFE', '#eeb3c0', '#7a1838', c => { poly(c, '#cf8238', [58, 190], [66, 108], [116, 162]); poly(c, '#cf8238', [198, 190], [190, 108], [140, 162]); poly(c, '#f0b79a', [72, 170], [74, 130], [98, 160]); poly(c, '#f0b79a', [184, 170], [182, 130], [158, 160]); blob(c, '#d98d41', 128, 214, 76, 66); blob(c, '#fff6ea', 128, 240, 44, 46); rect(c, '#fff6ea', 118, 152, 20, 70); blob(c, '#1a1412', 98, 204, 9); blob(c, '#1a1412', 158, 204, 9); blob(c, '#1a1412', 128, 230, 15, 11); line(c, '#1a1412', 4, [128, 240], [128, 252], [112, 260]); line(c, '#1a1412', 4, [128, 252], [144, 260]); blob(c, '#e2687a', 128, 268, 10, 14); }, ['Short legs,', 'big plans']],
  ['SCONE WORLD', '#a9cdb2', '#3c2a1c', c => { blob(c, '#fff', 128, 268, 104, 28); rect(c, '#d79a4e', 66, 212, 124, 48); blob(c, '#c98a40', 128, 260, 62, 12); blob(c, '#fffaf0', 128, 212, 70, 18); blob(c, '#b01830', 128, 202, 60, 15); blob(c, '#e2a95c', 128, 182, 62, 26); }, ['JAM FIRST?', 'Readers fight on']],
  ['queue', '#fbfaf5', '#d1121b', c => { for (let i = 0; i < 7; i++) { const s = 1 - i * .09, X = 38 + i * 32, Y = 296 - i * 11; rect(c, ['#22324a', '#9a2f35', '#3a6a53', '#c49137', '#5a4676', '#2c2c30', '#4c7f97'][i], X - 13 * s, Y - 70 * s, 26 * s, 72 * s); blob(c, i % 2 ? '#8a5d42' : '#e0b08e', X, Y - 84 * s, 12 * s); } }, ['The waiting', 'issue']],
  ['FOX & BIN', '#141c36', '#f39a3c', c => { blob(c, '#f5eecb', 206, 118, 22); rect(c, '#54606a', 150, 200, 78, 112); rect(c, '#6d7a85', 142, 188, 94, 16); poly(c, '#d8642a', [44, 306], [58, 214], [120, 214], [130, 306]); poly(c, '#d8642a', [34, 162], [44, 118], [70, 150], [100, 150], [124, 118], [134, 162], [84, 228]); poly(c, '#fff3e4', [50, 178], [84, 228], [118, 178], [84, 198]); blob(c, '#111', 68, 176, 6); blob(c, '#111', 100, 176, 6); blob(c, '#111', 84, 224, 7); }, ['Best nights:', 'Tuesdays']],
  ['The Allotment', '#dbe7b4', '#2c5423', c => { rect(c, '#6b472d', 0, 272, 256, 80); poly(c, '#ee7b23', [84, 160], [172, 160], [132, 322]); blob(c, '#ee7b23', 128, 162, 44, 22); for (let i = 0; i < 5; i++) line(c, '#3d8a36', 12, [128, 150], [80 + i * 24, 96 + Math.abs(i - 2) * 11]); for (let i = 0; i < 4; i++) line(c, '#c25c14', 3, [104 + i * 3, 190 + i * 26], [128, 194 + i * 26]); }, ['MY MARROW', 'My rules']],
  ['SHED', '#e8743b', '#fff', c => { rect(c, '#4b8a4a', 0, 280, 256, 70); rect(c, '#8a5a35', 62, 186, 132, 112); for (let i = 1; i < 8; i++) rect(c, '#6d4527', 62 + i * 16.5, 186, 2, 112); poly(c, '#3d3a3b', [44, 192], [128, 122], [212, 192]); rect(c, '#4a2e1a', 78, 212, 42, 86); rect(c, '#cfe6ee', 140, 212, 38, 34); rect(c, '#fff', 157, 212, 3, 34); }, ['Go on. Sit in it.', '£4.99']],
  ['Crosswords', '#fff', '#111', c => { for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { rect(c, '#111', 28 + i * 22, 108 + j * 22, 23, 23); if ((i % 2 === 0 || j % 2 === 0) && !((i * 3 + j * 5) % 11 === 4)) rect(c, '#fff', 30 + i * 22, 110 + j * 22, 20, 20); } c.fillStyle = '#1b3f9c'; 'DRIZZLE'.split('').forEach((s, i) => fit(c, s, 40 + (i + 1) * 22, 127 + 4 * 22, 20, 18, HAND)); }, ['', '']],
  ['RAIN', '#1c3f60', '#bfe0f2', c => { for (let i = 0; i < 26; i++) { const x = 20 + H(i, 21) * 216, y = 116 + H(i, 22) * 190, r = 4 + H(i, 23) * 9; blob(c, '#8cc4e4', x, y, r); poly(c, '#8cc4e4', [x - r * .92, y - r * .4], [x + r * .92, y - r * .4], [x, y - r * 2.4]); } }, ['', 'The summer special']],
  ['RED BUS', '#bcd9ea', '#b3131b', c => { rect(c, '#707374', 0, 276, 256, 80); bus(c, 128, 224, 80); }, ['Upstairs, front seat', '']],
  ['KNIT!', '#6d3f82', '#ffe27a', c => { blob(c, '#ef6f8d', 128, 222, 76); for (let i = 0; i < 6; i++) { c.strokeStyle = i % 2 ? '#c94a6b' : '#f797ab'; c.lineWidth = 5; c.beginPath(); c.ellipse(128, 222, 74, 12 + i * 11, .5 + i * .35, 0, 7); c.stroke(); } line(c, '#e9d9b0', 8, [44, 300], [214, 128]); line(c, '#e9d9b0', 8, [212, 300], [60, 124]); }, ['Bobble hats', 'for bollards']],
  ['Gravy', '#f2dfb3', '#5a2c14', c => { blob(c, '#fff', 128, 286, 88, 18); poly(c, '#fff', [40, 190], [198, 200], [176, 276], [84, 276]); blob(c, '#6b3416', 118, 198, 74, 17); c.strokeStyle = '#fff'; c.lineWidth = 13; c.beginPath(); c.arc(200, 222, 26, -1.5, 1.7); c.stroke(); for (const i of [0, 1, 2]) line(c, '#b98c5b', 5, [90 + i * 30, 170], [96 + i * 30, 150], [88 + i * 30, 126]); }, ['The thick issue', '']],
  ['CLOUD SPOTTER', '#5aa5d6', '#fff', c => { for (const [x, y, s] of [[90, 170, 1], [172, 226, 1.15], [78, 272, .8]]) { blob(c, '#e2edf3', x, y + 10 * s, 58 * s, 22 * s); blob(c, '#fff', x - 22 * s, y, 26 * s); blob(c, '#fff', x + 8 * s, y - 12 * s, 32 * s); blob(c, '#fff', x + 36 * s, y + 4 * s, 20 * s); } }, ['Grey: the 50', 'best kinds']],
];
function mag(c, x, y, w, h, i) {
  const [t, bg, ink, pic, sub] = MAGS[i]; c.save(); c.translate(x, y); c.scale(w / 256, h / 341); c.beginPath(); c.rect(0, 0, 256, 341); c.clip(); rect(c, bg, 0, 0, 256, 341); pic(c); c.fillStyle = ink;
  const f = [SANS, BLACK, SERIF][i % 3]; fit(c, t, 128, 66, 236, 68, f, 'bold'); c.fillStyle = '#fff'; const dark = '#000a';
  if (sub[0]) { rect(c, dark, 0, 84, c.measureText('').width + 118, 20); c.fillStyle = '#fff'; fit(c, sub[0], 8, 99, 106, 15, SANS, 'bold', 'left'); } if (sub[1]) { rect(c, dark, 0, 312, 256, 29); c.fillStyle = '#ffe9a0'; fit(c, sub[1], 10, 333, 180, 21, SANS, 'bold', 'left'); }
  rect(c, '#fff', 206, 304, 42, 30); for (let k = 0; k < 11; k++) rect(c, '#111', 210 + k * 3.2, 307, H(k, 3) > .5 ? 2 : 1, 24); const g = c.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, '#0005'); g.addColorStop(.05, '#fff3'); g.addColorStop(.1, '#fff0'); c.fillStyle = g; c.fillRect(0, 0, 256, 341); c.restore();
}

// ---------- where everything sits on the big printed sheet: [x, y, w, h]
const Pp = i => i < 5 ? [i * 400, 0, 400, 500] : [(i - 5) * 400, 500, 400, 500], Mg = i => [(i % 8) * 256, 1002 + (i >> 3) * 341, 256, 341];
const OPEN = [1200, 500, 800, 500], CHALK = [0, 1686, 400, 362], BILL = [402, 1686, 258, 362], POST1 = [662, 1686, 258, 362], POST2 = [922, 1686, 258, 362], SNACK = [1182, 1686, 600, 362], BILL2 = [1784, 1686, 262, 362];
function bill(c, [x, y, w, h], name, lines, col) { c.save(); c.translate(x, y); rect(c, '#f3efe2', 0, 0, w, h); rect(c, col, 0, 0, w, 58); c.fillStyle = '#fff'; fit(c, name, w / 2, 42, w - 20, 40, SERIF, 'bold'); c.fillStyle = '#141414'; lines.forEach((s, i) => fit(c, s, w / 2, 58 + (h - 66) / lines.length * (i + .97), w - 24, (h - 66) / lines.length * 1.02, BLACK)); c.restore(); }
function sheet(c) {
  rect(c, '#888', 0, 0, N, N); for (let i = 0; i < 8; i++) paper(c, ...Pp(i), i); for (let i = 0; i < 16; i++) mag(c, ...Mg(i), i);
  { // the open broadsheet: back page on the left, front page on the right
    const [x, y, w, h] = OPEN; paper(c, x + w / 2, y, w / 2, h, 0); c.save(); c.translate(x, y); rect(c, '#f1eee4', 0, 0, 400, 500); c.fillStyle = '#111'; fit(c, 'SPORT', 20, 62, 200, 56, BLACK, '', 'left'); rect(c, '#111', 14, 74, 372, 4); fit(c, 'Drawn again', 200, 128, 370, 50, SERIF, 'bold'); rect(c, '#5d9a4c', 14, 146, 372, 180); rect(c, '#6dab59', 80, 146, 66, 180); rect(c, '#6dab59', 212, 146, 66, 180); line(c, '#fff', 5, [240, 290], [240, 190], [372, 190], [372, 290]); blob(c, '#fff', 120, 286, 15); blob(c, '#d3121b', 170, 236, 20, 46); blob(c, '#d9a883', 170, 178, 14); blob(c, '#1757a6', 300, 250, 20, 44); blob(c, '#7d5840', 300, 196, 14); print(c, 14, 340, 372, 156, 5, 77); const g = c.createLinearGradient(340, 0, 460, 0); g.addColorStop(0, '#0000'); g.addColorStop(.5, '#0004'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(340, 0, 120, 500); c.restore();
  }
  bill(c, BILL, 'London Lantern', ['BRIDGE', 'LIFTS,', 'TOURISTS', 'AMAZED'], '#123a5c'); bill(c, BILL2, 'EVENING PIGEON', ['BIG BEN', 'STILL', 'CORRECT'], '#c2181f');
  { const [x, y, w, h] = CHALK; c.save(); c.translate(x, y); rect(c, '#22282a', 0, 0, w, h); for (let i = 0; i < 40; i++) blob(c, 'rgba(210,220,215,.03)', H(i, 31) * w, H(i, 32) * h, 60, 18, -.5); const L = (s, Y, z, f, m = w - 40) => { c.fillStyle = f; fit(c, s, w / 2, Y, m, z, HAND, 'bold'); };
    L('UMBRELLAS £8', 58, 50, '#f4f1e6'); L('(it WILL rain)', 98, 32, '#9fd4ec'); line(c, '#f4f1e688', 3, [60, 116], [340, 113]); L('Hot tea  £1.50', 158, 38, '#f7d774'); L('Sweets  60p', 202, 38, '#f2a0b0'); L('Directions  FREE', 248, 38, '#b6e3a0'); L('Asking for Big Ben: 20p', 292, 30, '#f4f1e6'); umbrella(c, 320, 334, 20, '#9fd4ec', '#f4f1e6'); line(c, '#f2a0b0', 4, [60, 330], [90, 322], [120, 332], [150, 322], [180, 332], [210, 322]); for (let i = 0; i < 500; i++) rect(c, 'rgba(30,36,38,.5)', H(i, 33) * w, H(i, 34) * h, 3, 1.5); c.restore(); }
  { const [x, y, w, h] = POST1; c.save(); c.translate(x, y); rect(c, '#f4c63a', 0, 0, w, h); blob(c, '#fff3', 129, 190, 104); pigeonPic(c, 122, 196, 88); c.fillStyle = '#1b1b1d'; fit(c, 'MIND THE', w / 2, 58, 224, 60, SANS, 'bold'); fit(c, 'PIGEON', w / 2, 320, 224, 72, SANS, 'bold'); fit(c, 'He was here first', w / 2, 348, 200, 20, SANS); c.restore(); }
  { const [x, y, w, h] = POST2; c.save(); c.translate(x, y); rect(c, '#f1ece0', 0, 0, w, h); c.fillStyle = '#b3131b'; fit(c, 'LOST', w / 2, 84, 220, 92, BLACK); umbrella(c, 129, 176, 62, '#1b1b1d', '#34343a'); c.fillStyle = '#222'; fit(c, 'One umbrella. Black.', w / 2, 282, 226, 24, SERIF, 'bold'); fit(c, 'Last seen on the', w / 2, 306, 226, 20, SERIF); fit(c, 'Northern line. Reward: tea.', w / 2, 328, 226, 20, SERIF); c.restore(); }
  { const [x, y, w, h] = SNACK; c.save(); c.translate(x, y); rect(c, '#2a2320', 0, 0, w, h); const T = [['CRISPS', '#c9202a'], ['SALT', '#1d6fb8'], ['CHEESE', '#e8a11c'], ['ONION', '#3c8b46'], ['PRAWN', '#e0708e'], ['PLAIN', '#d9d3c4']]; for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const X = i * 100 + 4, Y = j * 120.6 + 3, [n, f] = T[(i + j * 2) % 6]; const g = c.createLinearGradient(X, 0, X + 92, 0); g.addColorStop(0, '#0005'); g.addColorStop(.2, '#fff4'); g.addColorStop(.35, '#fff0'); g.addColorStop(.75, '#fff2'); g.addColorStop(1, '#0005'); rect(c, f, X, Y, 92, 114); rect(c, '#ffffff55', X, Y, 92, 8); rect(c, '#00000033', X, Y + 106, 92, 8); blob(c, '#fffbe8', X + 46, Y + 52, 38, 25, -.15); c.fillStyle = f === '#d9d3c4' ? '#555' : f; fit(c, n, X + 46, Y + 60, 62, 24, BLACK); blob(c, '#f2cf62', X + 32, Y + 90, 12, 8, .4); blob(c, '#e6bb45', X + 54, Y + 92, 12, 8, -.3); c.fillStyle = g; c.fillRect(X, Y, 92, 114); } c.restore(); }
}
// ---------- the sheet that lights up: signs and the shelves inside (1024 x 1024)
const SIGN = [0, 0, 1024, 126], NEWS = [0, 128, 512, 130], SWEETS = [512, 128, 512, 130], SHELF = [0, 260, 1024, 640], NOTE1 = [0, 902, 480, 122], NOTE2 = [512, 902, 480, 122];
function lit(c) {
  const board = ([x, y, w, h], f) => { c.save(); c.translate(x, y); rect(c, '#173d2e', 0, 0, w, h); c.strokeStyle = '#d8b45e'; c.lineWidth = 3; c.strokeRect(9, 9, w - 18, h - 18); f(w, h); c.restore(); };
  const gold = (s, x, y, m, z, w = 'bold') => { c.fillStyle = '#07150f'; fit(c, s, x + 3, y + 4, m, z, SERIF, w); c.fillStyle = '#f3e3b0'; fit(c, s, x, y, m, z, SERIF, w); };
  board(SIGN, (w) => { gold('A. PAGE & SON', w / 2, 86, 520, 74); c.fillStyle = '#e9d7a0'; fit(c, 'NEWS', 126, 60, 170, 40, SANS, 'bold'); fit(c, '& MAGAZINES', 126, 92, 180, 25, SANS, 'bold'); fit(c, 'SWEETS', w - 126, 60, 170, 40, SANS, 'bold'); fit(c, '& UMBRELLAS', w - 126, 92, 180, 25, SANS, 'bold'); });
  board(NEWS, w => gold('NEWS', w / 2, 100, 400, 100)); board(SWEETS, w => gold('PAPERS', w / 2, 100, 420, 96));
  for (const [[x, y, w, h], a, b] of [[NOTE1, 'THIS IS NOT', 'A LIBRARY'], [NOTE2, "NO, WE DON'T KNOW", 'WHERE THE BUS IS']]) { rect(c, '#efe3bd', x, y, w, h); c.strokeStyle = '#b3202a'; c.lineWidth = 5; c.strokeRect(x + 7, y + 7, w - 14, h - 14); c.fillStyle = '#1c1a18'; fit(c, a, x + w / 2, y + 55, w - 40, 46, HAND, 'bold'); fit(c, b, x + w / 2, y + 102, w - 40, 46, HAND, 'bold'); }
  { const [x, y, w, h] = SHELF; c.save(); c.translate(x, y); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e8c285'); g.addColorStop(1, '#8a5f36'); c.fillStyle = g; c.fillRect(0, 0, w, h); const col = ['#c92a35', '#e9a625', '#4c9a50', '#e67a9a', '#8d5ab0', '#f2efe2', '#d8602a', '#3f86bd'];
    for (let j = 0; j < 4; j++) { const Y = 150 + j * 155; rect(c, '#3b2515aa', 0, Y - 138, w, 22); for (let i = 0; i < 14; i++) { const X = 16 + i * 72, f = col[(i * 3 + j * 5) % 8]; if (j === 1) { rect(c, f, X, Y - 84, 60, 84); rect(c, '#fff9', X + 8, Y - 66, 44, 22); rect(c, '#0002', X + 48, Y - 84, 12, 84); } else if (j === 3) { rect(c, f, X, Y - 60, 62, 60); rect(c, '#fff8', X, Y - 38, 62, 12); } else { rect(c, '#e9f1ee', X + 4, Y - 96, 54, 96); rect(c, f, X + 8, Y - 78, 46, 76); for (let q = 0; q < 14; q++) blob(c, q % 2 ? '#fff5' : '#0002', X + 14 + H(q, i) * 34, Y - 70 + H(q, i + 50) * 62, 6); rect(c, '#2b2b2d', X + 6, Y - 106, 50, 13); rect(c, '#fffbe8', X + 13, Y - 50, 36, 20); rect(c, '#fff6', X + 10, Y - 92, 7, 88); } } rect(c, '#5d3d22', 0, Y, w, 13); for (let i = 0; i < 7; i++) { rect(c, '#fff2a8', 30 + i * 146, Y - 1, 40, 15); c.fillStyle = '#a11'; fit(c, ['60p', '£1', '80p', '£1.20'][(i + j) % 4], 50 + i * 146, Y + 11, 36, 13, SANS, 'bold'); } } c.restore(); }
}

// matte things under the awning: they catch the warm light of the bulbs after dark
let LAMP;
function lampMat(k) {
  if (LAMP) return LAMP; LAMP = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 });
  LAMP.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vec3(1., .74, .46) * (.45 + .3 * dot(normal, normalize(vec3(viewMatrix * vec4(0., 1., 0., 0.))))) * uNight;'); };
  LAMP.customProgramCacheKey = () => 'news-stand-lamp'; return LAMP;
}

export function build(k, detail) {
  H = k.hash; SANS = k.FONT; const far = detail > 0, { box, cyl, rod, put, plate } = k, ball = (r, hex, x = 0, y = 0, z = 0, n = r < .025 ? 6 : 9) => k.paint(new k.THREE.SphereGeometry(r, far ? 6 : n, far ? 4 : Math.ceil(n * .7)), hex, x, y, z), near = g => far ? [] : g(), PI = Math.PI;
  const out = {}, add = (s, ...g) => { (out[s] ||= []).push(...g.flat(9).filter(Boolean)); };           // built facing +z, turned round at the end
  const bb = (w, h, d, hex, x = 0, y = 0, z = 0, b = .008) => far ? box(w, h, d, hex, x, y, z) : put(plate([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d, hex, [], b), { at: [x, y, z] });
  const tile = ([x, y, w, h], W, HH, S = N) => { const g = k.card(W, HH), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + 2 + u.getX(i) * (w - 4)) / S, 1 - (y + 2 + (1 - u.getY(i)) * (h - 4)) / S); return g; };
  const lean = (g, h, a, x, y, z, ry = 0) => put(g, { at: [x, y + h / 2 * Math.cos(a), z - h / 2 * Math.sin(a)], rot: [-a, ry, 0] });
  // a printed thing propped on a shelf: the sheet and the block of pages behind it
  const prop = (o, src, w, h, a, x, y, z, th = .008) => { o.A.push(lean(tile(src, w, h), h, a, x, y, z)); if (!far) o.matte.push(lean(box(w, h, th, PAPER, 0, 0, -th / 2 - .001), h, a, x, y, z)); };
  const place = (o, t) => { for (const s in o) add(s, put(o[s], t)); };
  const cone = (r, h, hex, x, y, z, rx = 0, rz = 0, n = 4) => k.cyl(0, r, h, hex, n, x, y, z, rx, 0, rz);

  // ---- the booth: 2.0 m by 1.1 m, painted boards on a dark plinth
  add('paint', box(1.98, .12, 1.08, 0x14181a, 0, .06, -.1));
  for (const x of [-.96, .96]) for (const z of [-.61, .41]) add('paint', bb(.09, 2.1, .09, GREEN2, x, 1.17, z, .012));
  const boards = (w, h, n, hex) => far ? [box(w, h, .03, hex, 0, h / 2)] : Array.from({ length: n }, (_, i) => box(w / n - .006, h, .03, k.lerp(0, 1, H(i, 7)) > .5 ? hex : 0x1a4433, (i + .5) * w / n - w / 2, h / 2, 0)).concat(box(w, h, .012, DARK, 0, h / 2, 0));
  for (const s of [-1, 1]) add('paint', put(boards(.96, 2.06, 8, GREEN), { at: [s * .965, .12, -.1], rot: [0, s * PI / 2, 0] }));
  add('paint', put(boards(1.86, 2.06, 14, GREEN), { at: [0, .12, -.61], rot: [0, PI, 0] }));
  add('paint', put(boards(1.86, .8, 14, GREEN), { at: [0, .12, .41] }));
  // back: rails, a door with hinges, handle and padlock
  add('paint', bb(1.84, .1, .03, GREEN2, 0, .24, -.635), bb(1.84, .1, .03, GREEN2, 0, 2.08, -.635)); for (const x of [-.12, .76]) add('paint', bb(.07, 1.76, .03, GREEN2, x, 1.16, -.637)); add('paint', bb(.82, .07, .028, GREEN2, .32, 1.1, -.637));
  near(() => add('metal', box(.13, .03, .012, 0x9a9c9c, .7, .55, -.66), box(.13, .03, .012, 0x9a9c9c, .7, 1.75, -.66), box(.1, .035, .014, 0x9a9c9c, -.1, 1.28, -.66), box(.055, .06, .025, 0xb09a5a, -.13, 1.225, -.672)));
  add('A', put(tile(POST1, .43, .6), { at: [.32, 1.52, -.63], rot: [0, PI, .02] }), put(tile(POST2, .43, .6), { at: [-.52, 1.47, -.63], rot: [0, PI, -.015] })); // 1st in the door panel, 2nd beside it
  add('A', put(tile(BILL2, .43, .6), { at: [-.5, .68, -.63], rot: [0, PI, .01] }));

  // ---- head of the booth: lintel, signs, cornice, roof
  add('paint', bb(2.02, .36, 1.12, GREEN, 0, 2.36, -.1), bb(2.14, .05, 1.24, CREAM, 0, 2.565, -.1, .012), bb(2.2, .045, 1.3, GREEN2, 0, 2.61, -.1, .014), bb(2.07, .03, 1.17, CREAM, 0, 2.19, -.1));
  add('B', put(tile(SIGN, 1.96, .27, 1024), { at: [0, 2.37, .463] })); for (const s of [-1, 1]) add('B', put(tile(s > 0 ? NEWS : SWEETS, .98, .25, 1024), { at: [s * 1.013, 2.37, -.1], rot: [0, s * PI / 2, 0] }));
  add('roof', put(k.roof(2.12, 1.22, .24, 0x6f777b, 'hip', 2.63), { at: [0, 0, -.1] })); near(() => add('roof', rod([-.42, 2.87, -.1], [.42, 2.87, -.1], .02, 0x7b8387, .02, 6)));
  near(() => add('metal', cyl(.05, .05, .18, 0x70767a, 10, .3, 2.87, -.28), cyl(.03, .085, .05, 0x8a9094, 10, .3, 2.985, -.28)));

  // ---- inside, warm and full of sweets
  add('B', put(tile(SHELF, 1.84, 1.18, 1024), { at: [0, 1.55, -.55] })); add('glow', box(.02, 1.2, .9, 0x4a3014, -.93, 1.55, -.12), box(.02, 1.2, .9, 0x4a3014, .93, 1.55, -.12), box(1.84, .02, .92, 0x6a4a22, 0, 2.165, -.12), box(.9, .03, .06, 0xffe2a8, 0, 2.13, .12));
  add('matte', bb(1.86, .05, .5, 0x6b4c31, 0, .93, .2));

  // ---- cheeks either side of the hatch, one of magazines, one of crisps
  for (const s of [-1, 1]) add('paint', box(.42, 1.21, .03, DARK, s * .71, 1.555, .405), bb(.05, 1.21, .07, GREEN2, s * .485, 1.555, .42));
  for (let r = 0; r < 3; r++) { for (let q = 0; q < 2; q++) { const o = { A: [], matte: [] }; prop(o, Mg([5, 4, 13, 8, 2, 15][r * 2 + q]), .195, .26, .14, -.815 + q * .205, 1.235 + r * .3, .5); for (const s in o) add(s, o[s]); } add('matte', box(.41, .012, .09, WOOD, -.71, 1.23 + r * .3, .465)); near(() => add('metal', rod([-.91, 1.275 + r * .3, .513], [-.515, 1.275 + r * .3, .513], .004, 0xa8aaaa, .004, 5))); }
  add('A', put(tile(SNACK, .4, .3), { at: [.71, 1.98, .43] }), put(tile([SNACK[0], SNACK[1], 300, 362], .4, .56), { at: [.71, 1.53, .43] }));
  near(() => { for (let r = 0; r < 4; r++) add('metal', rod([.52, 1.27 + r * .225, .44], [.9, 1.27 + r * .225, .44], .004, 0xa8aaaa, .004, 5)); });

  add('B', put(tile(NOTE1, .37, .094, 1024), { at: [-.71, 1.165, .424], rot: [0, 0, .015] }), put(tile(NOTE2, .37, .094, 1024), { at: [.71, 1.175, .424], rot: [0, 0, -.02] }));

  // ---- counter, and the day's papers in piles
  add('lamp', bb(2.0, .045, .5, 0x7a5637, 0, .965, .6, .012)); add('paint', bb(2.0, .06, .03, CREAM, 0, .91, .835));
  const pile = (i, x, n, ry = 0) => { const h = .02 + n * .012; near(() => { for (let j = 0; j < Math.ceil(n / 3); j++) add('lamp', box(.27, .032, .35, j % 2 ? 0xbdb6a6 : PAPER, x + (H(j, i) - .5) * .012, 1.004 + j * .034, .62, 0, ry + (H(j, i + 9) - .5) * .04)); }); const y = far ? 1.0 : .991 + Math.ceil(n / 3) * .034; if (far) add('lamp', box(.27, y - .98, .35, PAPER, x, (y + .98) / 2, .62)); add('A', put(tile(Pp(i), .272, .352), { at: [x, y + .004, .62], rot: [-PI / 2, 0, ry] })); return y; };
  pile(1, -.8, 6, .03); pile(0, -.5, 9, -.02); pile(6, -.2, 5, .04); const cy = pile(2, .3, 12, -.05); pile(3, .8, 7, .02);

  // ---- the front below: this morning's bill in its wire frame, and two shelves of papers
  add('paint', bb(.52, .7, .025, 0x14181a, -.6, .5, .475)); add('A', put(tile(BILL, .46, .64), { at: [-.6, .5, .49] })); near(() => { for (let i = 0; i < 5; i++) add('metal', rod([-.8 + i * .1, .17, .497], [-.8 + i * .1, .83, .497], .0028, 0x8d9090, .0028, 4)); for (let i = 0; i < 5; i++) add('metal', rod([-.84, .22 + i * .14, .499], [-.36, .22 + i * .14, .499], .0028, 0x8d9090, .0028, 4)); });
  for (let r = 0; r < 2; r++) { const y = .17 + r * .36, z = .68 - r * .06; add('matte', box(1.28, .02, z - .42, WOOD, .3, y, (z + .42) / 2 + .01), box(1.28, .05, .012, WOOD, .3, y + .02, z + .02)); for (let q = 0; q < 4; q++) { const o = { A: [], matte: [] }; prop(o, Pp([[7, 4, 5, 0], [5, 0, 3, 4]][r][q]), .28, .35, .32, -.17 + q * .31, y + .012, z, .02); for (const s in o) add(s, o[s]); } }
  for (const x of [-.33, .94]) add('paint', bb(.03, .76, .24, GREEN2, x, .5, .55));

  // ---- the magazine walls on both sides
  for (const s of [-1, 1]) { const o = { A: [], matte: [], metal: [], paint: [] };
    for (let r = 0; r < 5; r++) { const y = .42 + r * .335; o.matte.push(box(.94, .014, .075, WOOD, 0, y, .03), box(.94, .035, .008, 0x9a7a55, 0, y + .012, .07)); const big = s < 0 && r < 2; for (let q = 0; q < (big ? 3 : 4); q++) big ? prop(o, Pp([1, 7, 6, 4, 2, 0][r * 3 + q]), .25, .305, .16, -.31 + q * .31, y + .008, .058, .014) : prop(o, Mg((q * 5 + r * 3 + (s > 0 ? 0 : 7)) % 16), .21, .28, .16, -.345 + q * .23, y + .008, .058); }
    for (const x of [-.48, .48]) o.paint.push(box(.025, 1.72, .07, GREEN2, x, 1.24, .03)); o.paint.push(bb(.96, .16, .02, GREEN2, 0, .27, .012)); place(o, { at: [s * .982, 0, -.1], rot: [0, s * PI / 2, 0] }); }

  // ---- striped awning with a scalloped edge, lit from below by a string of bulbs
  const S = 13, W = 2.14 / S, a0 = [2.17, .47], a1 = [1.985, 1.12], sag = .02;
  for (let i = 0; i < S; i++) { const x0 = -1.07 + i * W, x1 = x0 + W, f = i % 2 ? CREAM : 0x1f5a41, g = i % 2 ? 0x6f6446 : 0x17301f, m = [(a0[0] + a1[0]) / 2 - sag, (a0[1] + a1[1]) / 2], R = [a0, m, a1];
    add('cloth', k.skin(R.slice().reverse().map(([y, z]) => [[x0, y, z], [x1, y, z]]), f)); add('glow', k.skin(R.map(([y, z]) => [[x0, y - .006, z], [x1, y - .006, z]]), g));
    const e = far ? [[-W / 2, 0], [-W / 2, -.12], [W / 2, -.12], [W / 2, 0]] : [[-W / 2, 0], [-W / 2, -.085], [-W * .36, -.115], [-W * .16, -.13], [W * .16, -.13], [W * .36, -.115], [W / 2, -.085], [W / 2, 0]]; add('cloth', put(plate(e, .008, f), { at: [x0 + W / 2, a1[0] + .002, a1[1]] })); }
  for (const s of [-1, 1]) add('metal', rod([s * 1.06, 1.97, 1.11], [s * .98, 1.72, .46], .011, 0x5a5e60, .011, 6)); add('metal', rod([-1.07, 1.98, 1.11], [1.07, 1.98, 1.11], .012, 0x5a5e60, .012, 6));
  near(() => { for (let i = 0; i < 8; i++) { const x = -.94 + i * .2686, y = 1.862 - (i % 2) * .012; add('glow', k.lathe([[0, -.034], [.02, -.026], [.025, -.006], [.012, .02], [0, .022]], 0xffd890, 7, x, y, 1.05)); add('matte', cyl(.011, .013, .03, 0x1a1a1a, 6, x, y + .03, 1.05), cyl(.003, .003, .1, 0x1a1a1a, 4, x, y + .09, 1.05)); } });

  // ---- Mr Page, who will be with you when he has finished this story
  { const skin = 0xc99a7c, wool = 0x2e3f58, y = 1.02, z = .1, X = .02;
    add('lamp', k.body([{ at: [X, y - .08, z], r: [.2, .13] }, { at: [X, y + .16, z], r: [.21, .135] }, { at: [X, y + .34, z], r: [.2, .11] }, { at: [X, y + .43, z], r: [.09, .07] }], wool, far ? 6 : 12)); add('lamp', put(ball(.1, 0xa03530), { at: [X, y + .44, z + .01], scale: [.85, .4, .8] }));
    add('lamp', put(ball(.1, skin, 0, 0, 0, 14), { at: [X, y + .585, z + .02], scale: [.86, 1.12, .98] }));
    add('lamp', put(k.lathe([[.112, 0], [.128, .03], [.105, .065], [.05, .085], [0, .088]], 0x5b5648, 12), { at: [X, y + .635, z + .01], rot: [.1, 0, 0], scale: [1, 1, 1.12] }), put(cyl(.1, .105, .014, 0x4d493d, 12), { at: [X, y + .64, z + .1], rot: [.22, 0, 0], scale: [.95, 1, .75] }));
    near(() => { const tor = x => k.paint(new k.THREE.TorusGeometry(.027, .0035, 4, 12), 0x18181a, x, y + .598, z + .122); add('lamp', tor(X - .036), tor(X + .036), box(.02, .005, .005, 0x18181a, X, y + .602, z + .124)); for (const s of [-1, 1]) add('lamp', put(ball(.011, 0x1c1512), { at: [X + s * .034, y + .592, z + .112], scale: [1, 1, .5] }), box(.036, .009, .012, 0xb9b4aa, X + s * .037, y + .63, z + .118, 0, 0, -s * .12), put(ball(.02, skin), { at: [X + s * .09, y + .585, z + .02], scale: [.5, 1.3, .9] }), put(ball(.03, 0xb9b4aa), { at: [X + s * .074, y + .58, z - .01], scale: [.6, 1.3, 1.4] })); add('lamp', put(ball(.02, 0xc98d70), { at: [X, y + .562, z + .125], scale: [.8, 1.2, 1] }));
      for (const s of [-1, 1]) { add('lamp', rod([X + s * .19, y + .33, z], [X + s * .3, y + .12, z + .1], .055, wool, .045, 8), rod([X + s * .3, y + .12, z + .1], [X + s * .275, y + .25, z + .225], .045, wool, .036, 8)); add('lamp', put(ball(.036, skin), { at: [X + s * .278, y + .285, z + .25], scale: [.75, 1.2, .8] })); for (let q = 0; q < 3; q++) add('lamp', box(.05, .014, .014, skin, X + s * .262, y + .265 + q * .019, z + .272, 0, s * .2)); } });
    for (const s of [-1, 1]) add('A', put(tile([OPEN[0] + (s > 0 ? 400 : 0), 500, 400, 500], .27, .35), { at: [X + s * .133, y + .33, z + .245], rot: [-.12, s * -.14, 0] })); add('lamp', ...[-1, 1].map(s => put(box(.27, .35, .003, PAPER, 0, 0, -.003), { at: [X + s * .133, y + .33, z + .245], rot: [-.12, s * -.14, 0] }))); }

  if (far) add('lamp', put(ball(1, 0xb86f30), { at: [.32, cy + .06, .6], scale: [.16, .08, .1] }));
  near(() => {
    // the shop cat, asleep on the Daily Kettle
    const fur = 0xc87a35, stripe = g => k.shade(g, (x, y, z, c) => { const q = Math.sin(x * 75 + Math.sin(z * 30)); if (q > .45) c.multiplyScalar(.62); if (y < cy + .035) c.lerp(new k.THREE.Color(0xe9c59a), .4); });
    add('lamp', stripe(put(ball(1, fur, 0, 0, 0, 18), { at: [.32, cy + .068, .6], scale: [.155, .076, .1] })), stripe(put(ball(1, fur, 0, 0, 0, 12), { at: [.215, cy + .062, .655], scale: [.058, .05, .052] })), put(ball(1, 0xf0dcc0, 0, 0, 0, 8), { at: [.207, cy + .048, .698], scale: [.024, .017, .016] }));
    for (const s of [-1, 1]) add('lamp', cone(.02, .036, fur, .211 + s * .034, cy + .114, .65, 0, -s * .25)); add('lamp', k.tube([[.45, cy + .04, .56], [.485, cy + .03, .64], [.41, cy + .025, .71], [.3, cy + .025, .715]], .017, 0xb0662a, 10, 6), ball(.017, 0xb0662a, .3, cy + .025, .715), ball(.006, 0xc0606a, .206, cy + .056, .714)); for (const s of [-1, 1]) add('lamp', box(.016, .003, .003, 0x20130a, .211 + s * .022, cy + .068, .7055, 0, s * .4, s * .2));
    // jars of sweets
    for (const [i, x, f] of [[0, .53, 0xd0303a], [1, .62, 0xe8b02a]]) { for (let q = 0; q < 18; q++) { const a = q * 2.4; add('lamp', box(.022, .016, .018, [f, 0xf0e6d0, f][q % 3], x + Math.cos(a) * .023, .998 + q * .0046, .5 + Math.sin(a) * .023, q, q * 2, 0)); } add('lamp', cyl(.018, .024, .08, f, 7, x, 1.03, .5), cyl(.036, .036, .022, 0x202022, 10, x, 1.122, .5)); add('clear', cyl(.039, .041, .125, 0xeef6f4, 10, x, 1.05, .5)); }
    // mug of tea
    add('lamp', k.lathe([[0, 0], [.036, 0], [.04, .09], [.034, .09], [.03, .075], [0, .075]], 0xe9e4d8, 10, -.02, .988, .47)); add('lamp', k.paint(new k.THREE.TorusGeometry(.024, .006, 4, 8), 0xe9e4d8, .03, 1.033, .47));
  });

  // ---- umbrellas in a galvanised bucket
  { const X = -.94, Z = .7; add('metal', k.lathe([[0, .02], [.105, .02], [.11, 0], [.115, .02], [.145, .34], [.152, .345], [.138, .345], [.11, .06]], 0x9ba1a3, far ? 6 : 12, X, 0, Z));
    const cols = [0x17181a, 0xb0202a, 0x1e3a66, 0x2f6a4b, 0xd9a02a, 0x5a2f66]; for (let i = 0; i < (far ? 3 : 6); i++) { const a = i * 1.047 + .3, dx = Math.cos(a) * .075, dz = Math.sin(a) * .075, rot = [dz * 1.9, 0, -dx * 1.9]; const m = { at: [X + dx * .7, .07, Z + dz * .7], rot };
      add('cloth', put(k.lathe([[.006, 0], [.02, .06], [.033, .3], [.036, .5], [.026, .56], [.008, .6]], cols[i], far ? 5 : 8), m)); near(() => { add('matte', put(k.tube([[0, .58, 0], [0, .72, 0], [0, .8, 0], [.02, .84, 0], [.055, .845, 0], [.075, .81, 0], [.074, .785, 0]].map(([x, y]) => [x * Math.cos(a), y, x * Math.sin(a)]), .0095, i % 2 ? 0x6b452a : 0x1c1a19, 10, 6), m)); add('metal', put(cyl(.012, .012, .02, 0xc0b080, 6, 0, .6, 0), m)); }); } }
  // ---- chalk board on the pavement
  { const o = { A: [], matte: [] }, h = .8, w = .54; for (const s of [1, -1]) { const g = [bb(w, h, .018, 0x20262a), bb(.045, h + .06, .03, WOOD, -w / 2, -.03), bb(.045, h + .06, .03, WOOD, w / 2, -.03), bb(w, .045, .03, WOOD, 0, h / 2 - .02), bb(w, .045, .03, WOOD, 0, -h / 2 + .06)], M = { at: [0, .46, s * .115], rot: [-s * .22, s < 0 ? PI : 0, 0] }, M2 = { ...M, rot: [-.22 * 1, 0, 0] }; const t = tile(CHALK, w - .05, h - .13); put(t, { at: [0, .02, .011] }); if (s < 0) { put([...g, t], { rot: [-.22, 0, 0] }); put([...g, t], { rot: [0, PI, 0], at: [0, .46, -.115] }); } else put([...g, t], M2); o.matte.push(...g); o.A.push(t); } near(() => o.matte.push(box(.1, .012, .24, IRON, 0, .3, 0))); place(o, { at: [.86, -.022, 1.12], rot: [0, .3, 0] }); }
  // ---- tied bundles waiting to go back, and a pigeon on the roof
  near(() => { for (let i = 0; i < 2; i++) add('matte', box(.3, .16, .38, i ? 0xc7c0b0 : PAPER, -.98 + i * .02, .085 + i * .165, -.86, 0, .1 + i * .12), box(.306, .164, .012, 0x3a5f8a, -.98 + i * .02, .085 + i * .165, -.86, 0, .1 + i * .12), box(.012, .164, .386, 0x3a5f8a, -.98 + i * .02, .085 + i * .165, -.86, 0, .1 + i * .12));
    const p = [k.body([{ at: [-.17, .1, 0], r: [.035, .008] }, { at: [-.08, .115, 0], r: [.05, .035] }, { at: [0, .115, 0], r: [.062, .056] }, { at: [.065, .14, 0], r: [.045, .048] }, { at: [.095, .195, 0], r: [.027, .027] }], 0x7d8792, 10), put(ball(.029, 0x646e79), { at: [.105, .215, 0] }), cone(.009, .03, 0x3a3a3a, .14, .21, 0, 0, -PI / 2)]; k.shade(p[0], (x, y, z, c) => { if (x < -.13) c.multiplyScalar(.35); if (x > .05) c.set(y > .16 ? 0x4e7a6c : 0x6d6478); if (Math.abs(x + .07) < .014 && y > .08) c.multiplyScalar(.3); }); for (const z of [-.02, .02]) p.push(rod([.01, 0, z], [.01, .075, z], .005, 0xc2606a, .005, 5)); add('cloth', put(p, { at: [-.72, 2.63, .47], rot: [0, -.9, 0] })); });

  // grime by the ground
  for (const g of out.paint) k.shade(g, (x, y, z, c) => { if (y < .5) c.multiplyScalar(.72 + .56 * Math.max(0, y)); });
  const { A, B, lamp, ...parts } = out; for (const s in out) put(out[s], { at: [0, 0, .2], rot: [0, PI, 0] });
  return { parts, extra: [{ geo: k.merge(lamp), mat: lampMat(k) }, k.decal(k.merge(A), N, N, sheet, { key: 'news-stand-print', glow: .5, rough: .55 }), k.decal(k.merge(B), 1024, 1024, lit, { key: 'news-stand-lit', glow: .95, rough: .5 })] };
}
