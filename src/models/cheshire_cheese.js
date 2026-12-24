// Ye Olde Cheshire Cheese, 145 Fleet Street: black timber pub front under yellow brick, the round lantern, and the covered way into Wine Office Court.
// Drawn in wall frames: x to the viewer's right, y up, z out towards the viewer. The street front runs x 0..5.8; the court front is a second frame.
export const meta = {
  id: 'cheshire_cheese', name: 'Ye Olde Cheshire Cheese',
  about: 'Rebuilt in 1667, the year after the Great Fire. The way in is up the alley, Wine Office Court, where a board lists the reigns it has seen.',
  kind: 'landmark', at: [51.514297, -0.107183], replaces: [1172],
};
const W = 5.8, D = 10.1, PX = 2.05;                       // front width, depth, width of the alley (at the left)
const BLACK = 0x17130f, OAK = 0x2a1c12, OAK2 = 0x35231a, BRICK = 0x8f7d5c, RED = 0x7f4d3b, STONE = 0xb9b2a0, LEAD = 0x7d8488, IRON = 0x121314, WHITE = 0xd9d5c8, GILT = 0xc99a3c, CREAM = 0xcfc3a0;
const REIGNS = [['Charles II', 1660], ['James II', 1685], ['William III & Mary II', 1689], ['Anne', 1702], ['George I', 1714], ['George II', 1727], ['George III', 1760], ['George IV', 1820], ['William IV', 1830], ['Victoria', 1837], ['Edward VII', 1901], ['George V', 1910], ['Edward VIII', 1936], ['George VI', 1936], ['Elizabeth II', 1952], ['Charles III', 2022]];
const SERIF = "Georgia, 'Times New Roman', serif";

// ---- one sheet for everything lit after dark, one for the painted boards
const LIT = [2048, 1024], R_FASCIA = [0, 0, 2048, 190], R_DRUM = [0, 200, 800, 800], R_ROOM = [820, 200, 1228, 800], DULL = [1024, 1024], R_BOARD = [0, 0, 620, 1024], R_PLATE = [630, 0, 394, 104], R_HAND = [630, 120, 394, 260], R_POOL = [632, 402, 390, 620];
function drawLit(c) {
  c.fillStyle = '#0f0c0a'; c.fillRect(0, 0, 2048, 1024);
  // fascia: gilt letters with a red shadow on black
  c.strokeStyle = '#a67c2c'; c.lineWidth = 5; c.strokeRect(16, 16, 2016, 158); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold 122px ${SERIF}`;
  c.fillStyle = '#5d1a12'; c.fillText('YE OLDE CHESHIRE CHEESE', 1029, 104, 1900); c.fillStyle = '#e3bc62'; c.fillText('YE OLDE CHESHIRE CHEESE', 1024, 98, 1900);
  // lantern face
  c.save(); c.translate(400, 600); const g = c.createRadialGradient(0, 0, 40, 0, 0, 400); g.addColorStop(0, '#fff3d0'); g.addColorStop(.7, '#f6e2ae'); g.addColorStop(1, '#d9b873'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 400, 0, 7); c.fill();
  c.strokeStyle = '#1b1410'; c.lineWidth = 9; for (const r of [377, 232]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
  const ring = (t, a0, a1, r, up) => [...t].forEach((q, i) => { const a = a0 + (a1 - a0) * i / (t.length - 1); c.save(); c.rotate(a); c.translate(0, up ? -r : r); c.fillText(q, 0, 0); c.restore(); });
  c.fillStyle = '#17110d'; c.font = `bold 104px ${SERIF}`; ring('YE OLDE CHESHIRE', -1.72, 1.72, 304, true); ring('CHEESE', .74, -.74, 304, false);
  c.fillStyle = '#8c1c14'; c.font = `bold 88px ${SERIF}`; c.fillText('REBUILT', 0, -58, 400); c.font = `bold 150px ${SERIF}`; c.fillText('1667', 0, 62, 400); c.restore();
  // the bar inside: dark panelling, a coal fire, bottles, a portrait
  const [X, Y, w, h] = R_ROOM; c.save(); c.translate(X, Y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.fillStyle = '#4d2f18'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) { const x = i * w / 12 + 6, y = j * 170 + 60; c.fillStyle = (i * 5 + j * 3) % 4 ? '#5b381d' : '#643f22'; c.fillRect(x, y, w / 12 - 12, 156); c.strokeStyle = '#2b190c'; c.lineWidth = 4; c.strokeRect(x + 10, y + 10, w / 12 - 32, 136); }
  c.fillStyle = '#241409'; c.fillRect(0, 0, w, 44); for (let i = 0; i < 9; i++) c.fillRect(i * w / 8 - 18, 0, 36, 70);
  c.fillStyle = '#241509'; c.fillRect(40, 90, 500, 440); for (let s = 0; s < 3; s++) { c.fillStyle = '#6d4524'; c.fillRect(56, 210 + s * 140, 468, 14); for (let i = 0; i < 17; i++) { const b = 60 + (i * 37 + s * 11) % 34; c.fillStyle = ['#7d9a4c', '#c98f35', '#e0c27a', '#6a2a1a', '#a9b8a4'][(i * 3 + s) % 5]; c.fillRect(66 + i * 27, 210 + s * 140 - b, 17, b); c.fillRect(71 + i * 27, 210 + s * 140 - b - 18, 7, 20); } }
  c.fillStyle = '#3a2010'; c.fillRect(0, 560, 600, 240); c.fillStyle = '#8a592c'; c.fillRect(0, 548, 610, 26); c.fillStyle = '#e8d7a4'; for (const x of [130, 200, 270, 420]) { c.fillRect(x, 440, 16, 108); c.fillStyle = '#d8b24a'; c.fillRect(x - 4, 476, 24, 10); c.fillStyle = '#e8d7a4'; }
  c.fillStyle = '#9d8a70'; c.fillRect(690, 400, 400, 400); c.fillStyle = '#2d1a0d'; c.fillRect(660, 372, 460, 40); c.fillStyle = '#120a06'; c.fillRect(760, 500, 260, 300); const f = c.createRadialGradient(890, 740, 10, 890, 740, 150); f.addColorStop(0, '#ffe08a'); f.addColorStop(.4, '#ff8a2c'); f.addColorStop(1, 'rgba(60,12,0,0)'); c.fillStyle = f; c.fillRect(760, 560, 260, 240);
  c.fillStyle = '#b98b36'; c.fillRect(790, 110, 200, 240); c.fillStyle = '#1f1710'; c.fillRect(806, 126, 168, 208); c.fillStyle = '#c79a77'; c.beginPath(); c.ellipse(890, 200, 30, 38, 0, 0, 7); c.fill(); c.fillStyle = '#5a2f22'; c.beginPath(); c.ellipse(890, 318, 66, 80, 0, Math.PI, 0); c.fill(); c.fillStyle = '#ddd5c4'; c.fillRect(876, 236, 28, 34);
  for (const x of [180, 640, 1080]) { const q = c.createRadialGradient(x, 80, 5, x, 80, 230); q.addColorStop(0, 'rgba(255,214,130,.8)'); q.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = q; c.fillRect(0, 0, w, 420); } c.restore();
}
function drawDull(c) {
  c.fillStyle = '#14110e'; c.fillRect(0, 0, 1024, 1024); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.strokeStyle = '#b48a37'; c.lineWidth = 7; c.strokeRect(18, 18, 584, 988); c.fillStyle = '#e0bb66'; c.font = `bold 58px ${SERIF}`; c.fillText('YE OLDE', 310, 76); c.fillText('CHESHIRE CHEESE', 310, 138, 540); c.fillStyle = '#d8d0bd'; c.font = `bold 46px ${SERIF}`; c.fillText('REBUILT 1667', 310, 204); c.font = `italic 30px ${SERIF}`; c.fillText('and open in the reigns of', 310, 252);
  c.font = `32px ${SERIF}`; REIGNS.forEach(([n, y], i) => { const v = 304 + i * 43; c.fillStyle = '#e0bb66'; c.textAlign = 'left'; c.fillText(n, 62, v); c.textAlign = 'right'; c.fillStyle = '#d8d0bd'; c.fillText(String(y), 558, v); });
  c.fillStyle = '#e9e7df'; c.fillRect(630, 0, 394, 104); c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; c.strokeRect(638, 8, 378, 88); c.textAlign = 'center'; c.fillStyle = '#141414'; c.font = "bold 40px Cabin, 'Gill Sans', sans-serif"; c.fillText('WINE OFFICE COURT', 827, 42, 350); c.fillStyle = '#a8201c'; c.font = "bold 28px Cabin, 'Gill Sans', sans-serif"; c.fillText('EC4', 827, 77);
  { c.fillStyle = '#a3987a'; c.fillRect(630, 400, 394, 624); c.save(); c.beginPath(); c.rect(630, 400, 394, 624); c.clip(); c.translate(827, 520); c.scale(1, 1.5); const g = c.createRadialGradient(0, 0, 10, 0, 0, 230); g.addColorStop(0, '#f0dcab'); g.addColorStop(.45, '#cfc09a'); g.addColorStop(1, 'rgba(163,152,122,0)'); c.fillStyle = g; c.fillRect(-300, -300, 600, 800); c.restore(); } // smoke-stained plaster in lamplight
  c.strokeStyle = '#b48a37'; c.lineWidth = 4; c.strokeRect(642, 132, 370, 236); c.fillStyle = '#e0bb66'; c.font = `bold 44px ${SERIF}`; c.fillText('ENTRANCE', 827, 180); c.fillText('IN THE COURT', 827, 236, 340); c.beginPath(); c.moveTo(730, 300); c.lineTo(870, 300); c.lineTo(870, 274); c.lineTo(930, 310); c.lineTo(870, 346); c.lineTo(870, 320); c.lineTo(730, 320); c.fill();
}

let glassM;
/** Upstairs glass: warm rooms and drawn-back curtains after dark. */
function paneMat(k) {
  if (glassM) return glassM; const base = k.materials().glass, m = glassM = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .1, metalness: .2 });
  m.onBeforeCompile = s => { base.onBeforeCompile(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit = uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLit;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    { float u = abs(fract(vLit.x) - .5) * 2., d = .46 + .4 * smoothstep(.1, .95, 1. - vLit.y), drape = smoothstep(d, d + .03, u), fold = .7 + .3 * sin(u * 46.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.09, .025, .018) * fold, drape * .8); if (vLit.x > 1.5 && uNight > .01) totalEmissiveRadiance += mix(vec3(1., .6, .25) * mix(.22, .55, vLit.y), vec3(.34, .07, .035) * fold, drape) * uNight; }`); };
  m.customProgramCacheKey = () => 'cheshire-pane'; m.name = 'cheshirePane'; return m;
}

export function build(k, detail) {
  const near = !detail, { THREE, box, rbox, cyl, ball, lathe, rod, tube, torus, prism, plate, wallWith, archPts, hash, shade, put } = k, parts = {}, lit = [], dull = [];
  const frame = (x, y, z, o) => new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z)).setPosition(...o);
  const STREET = frame([5.8 / W, 0, .3 / W], [0, 1, 0], [-.008, 0, 1], [-3, 0, -.1]), COURT = frame([-.02, 0, 1], [0, 1, 0], [-1, 0, -.02], [-.6, 0, -19.4]);
  let M = STREET; const add = (slot, ...g) => { for (const q of g.flat(4)) (parts[slot] ||= []).push(q.applyMatrix4(M)); };
  const bx = (slot, x0, x1, y0, y1, z0, z1, hex) => add(slot, box(x1 - x0, y1 - y0, z1 - z0, hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const pic = (list, S, r, g, rot, at) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (r[0] + u.getX(i) * r[2]) / S[0], 1 - (r[1] + (1 - u.getY(i)) * r[3]) / S[1]); list.push(put(g, { at, rot: [0, rot, 0] }).applyMatrix4(M)); };
  const sign = (list, S, r, w, h, x, y, z, rot = 0) => pic(list, S, r, k.card(w, h), rot, [x, y, z]);
  const grimy = g => shade(g, (x, y, z, c) => c.multiplyScalar(.84 + .16 * Math.min(1, Math.abs(y - 9) / 6)));

  /** Marks a pane for paneMat: uv.x = place across the window, plus 2 or more when the room behind is lit. */
  const pane = (q, x, y, w, h) => { const P = q.attributes.position, uv = q.attributes.uv, r = hash(Math.round(x * 7 + z0()), Math.round(y * 5)), on = r > .45 ? 2 : 0; for (let i = 0; i < P.count; i++) uv.setXY(i, on + Math.min(.99, Math.max(0, (P.getX(i) - x) / w + .5)), (P.getY(i) - y) / h); return q; }, z0 = () => M === STREET ? 0 : 5;

  // ---- a sash window in a segment-headed opening: base centre x, sill y
  function sash(x, y, w, h, z, nx = 3) {
    const p = archPts(w, h, 'segment', near ? 8 : 4), g = z - .2; add('window', pane(put(plate(p, .02, 0x2b3438), { at: [x, y, g - .05] }), x, y, w, h));
    const e = .07, inner = archPts(w - e * 2, h - e * 1.7, 'segment', near ? 8 : 4).map(([a, b]) => [a, b + e]); add('paint', put(plate(p, .12, WHITE, [inner]), { at: [x, y, g] }));
    bx('paint', x - w / 2 + e, x + w / 2 - e, y + h * .5 - .025, y + h * .5 + .03, g - .04, g + .05, WHITE);
    bx('plain', x - w / 2 - .1, x + w / 2 + .1, y - .11, y, z - .2, z + .09, STONE);
    if (near) for (let i = 1; i < nx; i++) bx('paint', x - w / 2 + w * i / nx - .012, x - w / 2 + w * i / nx + .012, y + e, y + h - .06, g - .03, g + .022, WHITE);
    if (near) for (const t of [.27, .74]) bx('paint', x - w / 2 + e, x + w / 2 - e, y + h * t - .012, y + h * t + .012, g - .03, g + .02, WHITE);
    // rubbed red bricks fanned over the head
    const s = w * .18, r = w / 2, R = (r * r + s * s) / (2 * s), cy = y + h - R, a0 = Math.asin(r / R) + .07, n = near ? 11 : 3; for (let i = 0; i < n; i++) { const a = -a0 + (i + .5) / n * a0 * 2, q = R + .15; add('matte', box(2 * a0 * q / n - .009, .29, .07, [RED, 0x8d5843, 0x774636][Math.floor(hash(i, x * 9 + y) * 3)], x + Math.sin(a) * q, cy + Math.cos(a) * q, z - .01, 0, 0, -a)); }
  }
  // ---- leaded light: lead bars over old, uneven panes, lit from within
  function leaded(x0, x1, y0, y1, z, nx, ny, hex = OAK) {
    if (!near) { bx('glow', x0, x1, y0, y1, z - .06, z - .05, 0x3f2a14); return; }
    const a = (x1 - x0) / nx, b = (y1 - y0) / ny, T = [0x4a3218, 0x3c2a17, 0x57391a, 0x3d3a20, 0x4b2c14];
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const u = hash(i + x0 * 7, j + y0 * 3); add('glow', put(k.paint(new THREE.PlaneGeometry(a, b).toNonIndexed(), T[Math.floor(u * 5)]), { at: [x0 + (i + .5) * a, y0 + (j + .5) * b, z - .05], rot: [(u - .5) * .07, (hash(j, i) - .5) * .07, 0] })); }
    for (let i = 1; i < nx; i++) bx('matte', x0 + i * a - .009, x0 + i * a + .009, y0, y1, z - .06, z - .025, 0x23211f); for (let j = 1; j < ny; j++) bx('matte', x0, x1, y0 + j * b - .009, y0 + j * b + .009, z - .06, z - .028, 0x23211f);
    for (const q of [[x0 - .05, x0 + .02, y0 - .05, y1 + .05], [x1 - .02, x1 + .05, y0 - .05, y1 + .05], [x0, x1, y0 - .05, y0 + .02], [x0, x1, y1 - .02, y1 + .05]]) bx('paint', ...q, z - .08, z + .02, hex);
  }
  const panel = (x0, x1, y0, y1, z, hex = OAK) => { bx('paint', x0, x1, y0, y1, z - .04, z, BLACK); if (near && x1 - x0 > .2) add('paint', put(plate([[-(x1 - x0) / 2 + .06, -(y1 - y0) / 2 + .06], [(x1 - x0) / 2 - .06, -(y1 - y0) / 2 + .06], [(x1 - x0) / 2 - .06, (y1 - y0) / 2 - .06], [-(x1 - x0) / 2 + .06, (y1 - y0) / 2 - .06]], .05, hex, [], .018), { at: [(x0 + x1) / 2, (y0 + y1) / 2, z + .005] })); };
  function door(x, w, h, z) { // panelled below, leaded above
    const a = x - w / 2, b = x + w / 2; bx('paint', a, a + .1, .1, h, z - .06, z, OAK2); bx('paint', b - .1, b, .1, h, z - .06, z, OAK2); panel(a + .1, x, .14, 1.0, z - .01, OAK2); panel(x, b - .1, .14, 1.0, z - .01, OAK2); bx('paint', a + .1, b - .1, 1, 1.1, z - .06, z, OAK2); bx('paint', a + .1, b - .1, h - .1, h, z - .06, z, OAK2);
    leaded(a + .14, b - .14, 1.14, h - .13, z - .005, 4, 5, OAK2); if (near) { add('gold', cyl(.03, .03, .04, GILT, 10, b - .06, 1.06, z + .02, Math.PI / 2), ball(.032, GILT, b - .06, 1.06, z + .05).toNonIndexed(), box(w - .3, .17, .008, GILT, x, .24, z + .034)); }
    bx('stone', a - .1, b + .1, 0, .11, z - .3, z + .28, 0x9d978a);
  }
  // ---- the round lantern: two lit faces looking up and down the street, on a scrolled iron arm. x: along the wall, y: centre, r: face radius, reach: from the wall
  function drum(x, y, r, reach, top = r + .34) {
    for (const s of [-1, 1]) { pic(lit, LIT, R_DRUM, k.paint(new THREE.CircleGeometry(r, near ? 40 : 16), 0xffffff), s * Math.PI / 2, [x + s * .165, y, reach]); if (near) add('gold', torus(r + .005, .018, GILT, x + s * .185, y, reach, 0, Math.PI / 2)); add('paint', torus(r + .045, .04, IRON, x + s * .15, y, reach, 0, Math.PI / 2)); }
    add('paint', cyl(r + .04, r + .04, .3, IRON, near ? 40 : 16, x, y, reach, 0, 0, Math.PI / 2)); if (!near) { bx('paint', x - .03, x + .03, y + top - .03, y + top + .03, -.1, reach, IRON); return; }
    add('paint', lathe([[0, .3], [.05, .27], [.035, .22], [.1, .14], [.13, .05], [.13, 0]], IRON, 12, x, y + r + .04, reach)); add('gold', ball(.045, GILT, x, y + r + .36, reach)); add('paint', lathe([[0, -.16], [.04, -.13], [.03, -.08], [.09, 0]], IRON, 10, x, y - r - .05, reach));
    const Y = y + top; add('paint', rod([x, Y, -.05], [x, Y, reach + r * .7], .026, IRON), ball(.045, IRON, x, Y, reach + r * .72), box(.14, top + .25, .04, IRON, x, Y - top * .35, .02));
    for (const s of [-1, 1]) add('paint', rod([x, Y, reach + s * r * .5], [x, y + r * .9, reach + s * r * .46], .013, IRON));
    const curl = (cz, cy, r0, a0, a1, n) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = a0 + (a1 - a0) * t, q = r0 * (1 - .72 * t); return [x, cy + Math.sin(a) * q, cz + Math.cos(a) * q]; });
    add('paint', tube(curl(reach * .24, Y + .2, .19, -Math.PI / 2, 4.4, 14), .015, IRON, 40, 5), tube(curl(reach * .62, Y + .15, .14, -Math.PI / 2, -7.2, 14), .013, IRON, 36, 5), tube([[x, Y - .45, .02], [x, Y - .3, .1], [x, Y - .08, reach * .3]], .015, IRON, 12, 5));
  }
  const lamp = (x, y, z, s = 1) => { // a hanging copper lantern
    add('glow', cyl(.085 * s, .065 * s, .2 * s, 0xffcf85, 6, x, y, z)); if (!near) return; add('paint', cyl(.02 * s, .13 * s, .09 * s, IRON, 6, x, y + .15 * s, z), cyl(.075 * s, .06 * s, .025 * s, IRON, 6, x, y - .11 * s, z)); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add('paint', rod([x + Math.sin(a) * .068 * s, y - .1 * s, z + Math.cos(a) * .068 * s], [x + Math.sin(a) * .09 * s, y + .11 * s, z + Math.cos(a) * .09 * s], .007 * s, IRON, .007 * s, 4)); }
  };

  // ================= brick front, three windows wide, three floors
  const BX = [1.0, 2.9, 4.8], FL = [[4.62, 2.05, 1.08], [7.65, 1.8, 1.04], [10.4, 1.45, 1.0]];
  add('brick', grimy(put(wallWith(W, 9.6, .34, BRICK, FL.flatMap(([y, h, w]) => BX.map(x => ({ x: x - W / 2, y: y - 3.7, w, h, rise: 'segment' })))), { at: [W / 2, 3.7, -.17] })));
  for (const [y, h, w] of FL) for (const x of BX) sash(x, y, w, h, 0);
  bx('plain', 0, W, 6.98, 7.12, -.1, .05, STONE); bx('plain', 0, W, 12.42, 12.52, -.1, .08, STONE); bx('plain', -.02, W + .02, 12.52, 12.68, -.1, .2, 0xa8a18f); bx('plain', 0, W, 13.3, 13.4, -.4, .06, STONE);
  if (near) for (let i = 0; i < 23; i++) bx('brick', .06 + i * .252, .18 + i * .252, 12.31, 12.42, -.02, .07, 0x8d7750);
  // party walls, back, mansard, dormers, chimneys
  for (const x of [0, W - .3]) { bx('brick', x + (x ? .04 : .0), x + (x ? .3 : .26), 3.1, 15.65, -D, -.42, 0x88734f); bx('plain', x - .02, x + .32, 15.65, 15.75, -D, -.4, STONE); }
  bx('paint', 0, .1, 0, 3.1, -D, -.02, CREAM); bx('brick', W - .1, W, 0, 3.7, -D, -.02, BRICK);
  add('brick', put(wallWith(W - .02, 9.9, .3, 0x8f7a53, [1.4, 4.3].flatMap(x => [4.4, 7.4, 10.2].map(y => ({ x: x - W / 2, y: y - 3.1, w: 1, h: 1.7, rise: 'segment' })))), { at: [W / 2, 3.1, -D + .15], rot: [0, Math.PI, 0] })); bx('brick', PX, W, 0, 3.1, -D, -D + .3, 0x8f7a53);
  { const m = M; M = m.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI).setPosition(W, 0, -D)); for (const x of [1.5, 4.4]) for (const y of [4.4, 7.4, 10.2]) sash(x, y, 1, 1.7, 0); M = m; }
  const n = near ? 9 : 1, sl = Math.hypot(1.3, 2.3), an = -Math.atan2(1.3, 2.3); for (let i = 0; i < n; i++) { const t = (i + .5) / n; add('roof', box(W - .56, sl / n + .05, .05, [0x4d5359, 0x565c62, 0x484e55][i % 3], W / 2, 12.95 + 2.3 * t, -.5 - 1.3 * t, an - (near ? .05 : 0))); }
  bx('roof', .28, W - .28, 15.2, 15.32, -D + .3, -1.74, LEAD); bx('roof', .28, W - .28, 12.85, 13, -D + .2, -.3, LEAD); bx('roof', .28, W - .28, 13, 15.2, -D, -D + .12, 0x565c62);
  for (const x of [1.75, 4.05]) { bx('roof', x - .55, x + .55, 13.35, 14.85, -1.9, -.72, LEAD); bx('roof', x - .66, x + .66, 14.85, 14.95, -1.95, -.6, 0x8a9094); add('window', pane(box(.8, 1.2, .03, 0x2b3438, x, 14.15, -.715), x, 13.55, .8, 1.2)); for (const q of [[x - .46, x - .38, 13.5, 14.8], [x + .38, x + .46, 13.5, 14.8], [x - .4, x + .4, 13.48, 13.56], [x - .4, x + .4, 14.72, 14.8], [x - .4, x + .4, 14.12, 14.18], [x - .018, x + .018, 13.5, 14.8]]) bx('paint', ...q, -.74, -.64, WHITE); }
  for (const [x, z] of [[.42, -3.2], [W - .42, -4.6]]) { bx('brick', x - .4, x + .4, 13, 17.1, z - .75, z + .75, 0x8a7048); bx('brick', x - .46, x + .46, 16.75, 16.9, z - .81, z + .81, 0x7c6440); bx('plain', x - .43, x + .43, 17.1, 17.2, z - .78, z + .78, STONE); for (const s of near ? [-1.5, -.5, .5, 1.5] : [-1, 1]) add('matte', cyl(.1, .13, .55, 0xa2603f, near ? 10 : 6, x, 17.45, z + s * .36)); }
  if (near) { add('paint', rod([W - .12, 3.95, .09], [W - .12, 12.2, .09], .045, IRON)); add('paint', box(.26, .24, .18, IRON, W - .14, 12.22, .1)); for (const y of [5.2, 7.4, 9.7]) bx('paint', W - .2, W - .04, y, y + .06, 0, .15, IRON); }

  // ================= street level: black timber, gilt fascia, bowed window of small old panes
  bx('paint', 0, W, 3.08, 3.74, -.35, .3, BLACK); sign(lit, LIT, R_FASCIA, 5.5, .51, W / 2, 3.41, .305);
  bx('paint', -.02, W + .02, 3.74, 3.82, -.1, .38, OAK2); bx('paint', -.04, W + .04, 3.82, 3.92, -.1, .48, BLACK); bx('roof', -.04, W + .04, 3.92, 3.96, -.1, .5, LEAD); bx('gold', 0, W, 3.075, 3.095, .28, .312, GILT);
  if (near) for (let i = 0; i < 38; i++) bx('paint', .05 + i * .152, .13 + i * .152, 3.75, 3.81, .37, .425, OAK2);
  for (const [x, w] of [[.13, .26], [PX + .15, .3], [4.52, .16], [W - .14, .28]]) {
    bx('paint', x - w / 2, x + w / 2, .3, 3.08, -.33, .08, BLACK); bx('stone', x - w / 2 - .03, x + w / 2 + .03, 0, .3, -.33, .13, 0x4a4845); if (!near) continue;
    if (w > .2) { add('paint', rbox(w - .1, 1.9, .03, .012, OAK, x, 1.6, .09)); for (const s of [-1, 1]) bx('gold', x + s * (w / 2 - .055) - .004, x + s * (w / 2 - .055) + .004, .7, 2.5, .08, .098, GILT);
      add('paint', put(plate([[0, 0], [.1, .02], [.13, .14], [.2, .28], [.22, .42], [0, .42]], w - .06, OAK2, [], .01), { at: [x, 2.64, .06], rot: [0, -Math.PI / 2, 0] })); add('gold', cyl(.035, .035, w - .02, GILT, 10, x, 2.99, .23, 0, 0, Math.PI / 2)); }
    bx('paint', x - w / 2 - .02, x + w / 2 + .02, 2.56, 2.64, -.1, .12, OAK2);
  }
  // the bow
  const c0 = 2.42, c1 = 4.42, sag = .25, r = 1, R = (r * r + sag * sag) / (2 * sag), A = Math.asin(r / R), xm = (c0 + c1) / 2, bow = (t, o = 0) => { const a = -A + t * 2 * A; return [xm + Math.sin(a) * (R + o), Math.cos(a) * (R + o) - (R - sag), a]; }, ringOf = o => [...Array.from({ length: 13 }, (_, i) => bow(i / 12, o).slice(0, 2)), [c1, -.1], [c0, -.1]];
  add('stone', prism(ringOf(.03), 0, .16, 0x4a4845)); add('paint', prism(ringOf(-.02), .16, .84, BLACK), prism(ringOf(.05), .84, .92, OAK2), prism(ringOf(.02), 2.84, 3.08, BLACK));
  for (const x of [2.38, 4.44]) bx('paint', x - .045, x + .045, 0, 3.08, -.3, .01, BLACK);
  const NX = near ? 7 : 2, NY = near ? 6 : 1, y0 = .92, y1 = 2.84, ph = (y1 - y0) / NY;
  for (let i = 0; i <= NX; i++) { const [x, z, a] = bow(i / NX); const e = i % NX ? .028 : .07; add('paint', box(e, y1 - y0, .06, BLACK, x, (y0 + y1) / 2, z - .02, 0, a)); }
  for (let i = 0; i < NX; i++) { const [xa, za] = bow(i / NX), [xb, zb] = bow((i + 1) / NX), a = -Math.atan2(zb - za, xb - xa), l = Math.hypot(xb - xa, zb - za), x = (xa + xb) / 2, z = (za + zb) / 2;
    if (near) { add('paint', put(plate([[-l / 2 + .025, .26], [l / 2 - .025, .26], [l / 2 - .025, .76], [-l / 2 + .025, .76]], .04, OAK, [], .014), { at: [x, 0, z - .005], rot: [0, a, 0] })); for (let j = 1; j < NY; j++) add('paint', box(l, .026, .05, BLACK, x, y0 + j * ph, z - .02, 0, a)); }
    for (let j = 0; j < NY; j++) { const u = hash(i + 3, j + 5); if (!near) { add('glow', box(l, y1 - y0, .02, 0x3f2a14, x, (y0 + y1) / 2, z - .03, 0, a)); continue; }
      add('clear', put(k.paint(new THREE.PlaneGeometry(l, ph).toNonIndexed(), [0x2c352c, 0x3b3622, 0x26302e][Math.floor(u * 3)]), { at: [x, y0 + (j + .5) * ph, z - .02], rot: [(u - .5) * .08, a + (hash(j, i) - .5) * .08, 0] }));
      if (u > .84) add('clear', put(lathe([[.125, 0], [.115, .014], [.085, .008], [.07, .022], [.045, .012], [.03, .04], [0, .048]], 0x8a9468, 16, 0, 0, 0, Math.PI / 2), { at: [x, y0 + (j + .5) * ph, z - .02], rot: [0, a, 0] })); } // bullseye panes
  }
  // the bar behind the glass
  if (near) {
    sign(lit, LIT, R_ROOM, 3.44, 2.95, 3.93, 1.55, -1.75); sign(lit, LIT, [820, 200, 600, 800], 1.7, 2.95, PX + .21, 1.55, -.92, Math.PI / 2); sign(lit, LIT, [1440, 200, 608, 800], 1.7, 2.95, W - .15, 1.55, -.92, -Math.PI / 2); bx('matte', PX + .15, W - .1, 0, .08, -1.8, -.1, 0x3b2a1b); bx('matte', PX + .15, W - .1, 2.95, 3.06, -1.8, -.1, 0x2a1c11); bx('matte', PX + .1, PX + .2, 0, 3, -1.8, -.1, 0x4b2f1a); bx('matte', W - .14, W - .06, 0, 3, -1.8, -.1, 0x4b2f1a);
    for (const z of [-.5, -1.15]) bx('matte', PX + .2, W - .1, 2.8, 2.96, z - .07, z + .07, 0x21150c); lamp(2.95, 2.42, -.7, .9); lamp(3.95, 2.42, -.7, .9); lamp(5.05, 2.5, -.95, .9);
    add('matte', cyl(.3, .3, .04, 0x6b4526, 14, 3.42, .98, -.42), cyl(.05, .05, .8, 0x24170d, 8, 3.42, .56, -.42), cyl(.2, .22, .04, 0x24170d, 10, 3.42, .12, -.42)); for (const [x, z] of [[3.3, -.32], [3.52, -.36]]) add('glow', cyl(.036, .028, .11, 0x7a3c0c, 10, x, 1.06, z), cyl(.037, .037, .022, 0xd8ccb0, 10, x, 1.125, z)); add('glow', cyl(.006, .012, .035, 0xffd07a, 6, 3.42, 1.17, -.5)); add('matte', cyl(.014, .014, .15, 0xe4dcc6, 6, 3.42, 1.075, -.5));
    bx('matte', 2.5, 4.3, .5, .56, -.85, -.55, 0x4a2d18); bx('matte', 4.0, 4.34, .08, .5, -.6, -.2, 0x4a2d18);
  } else bx('matte', PX, W, 0, 3.08, -.4, -.3, 0x1b120b);
  // street door, set back
  bx('paint', 4.6, 5.52, 2.3, 2.38, -.5, .02, OAK2); leaded(4.68, 5.44, 2.44, 2.98, -.1, 5, 2); door(5.06, .92, 2.3, -.34); if (near) { bx('paint', 4.56, 4.61, 0, 3.08, -.5, 0, OAK); bx('paint', 5.51, 5.56, 0, 3.08, -.5, 0, OAK); }

  // ================= the way through to Wine Office Court
  bx('paint', PX - .02, PX + .16, 0, 3.1, -D, -.3, CREAM); bx('plain', .05, PX + .1, 2.78, 3.12, -D, -.05, 0xb5a988); bx('paint', .2, PX + .05, 2.62, 3.1, -.3, .06, BLACK); sign(dull, DULL, R_PLATE, 1.1, .29, (PX + .2) / 2, 2.86, .068);
  if (!near) for (const x of [.1, PX - .06]) bx('paint', x, x + .04, 0, 1.2, -D, -.25, BLACK);
  if (near) {
    for (const z of [-2.65, -7.5]) { sign(dull, DULL, R_POOL, 4.85, 1.6, .103, 1.98, z, Math.PI / 2); sign(dull, DULL, R_POOL, 4.85, 1.6, PX - .024, 1.98, z, -Math.PI / 2); }
    for (const [x, s] of [[.1, 1], [PX - .02, -1]]) { bx('paint', x - (s < 0 ? .04 : 0), x + (s > 0 ? .04 : 0), 0, 1.15, -D, -.25, BLACK); bx('paint', x - (s < 0 ? .07 : 0), x + (s > 0 ? .07 : 0), 1.15, 1.21, -D, -.25, OAK2); for (let i = 0; i < 24; i++) bx('paint', x - (s < 0 ? .05 : 0), x + (s > 0 ? .05 : 0), .12, 1.12, -.6 - i * .4, -.56 - i * .4, OAK); }
    for (let i = 0; i < 6; i++) bx('matte', .08, PX, 2.62, 2.8, -1.3 - i * 1.65, -1.1 - i * 1.65, OAK); lamp(PX / 2 + .02, 2.38, -1.95, 1.25); lamp(PX / 2 + .02, 2.38, -6.9, 1.25);
    for (const s of [-1, 1]) add('matte', put(plate([[0, 0], [.32, .32], [.32, .38], [0, .38]], .1, OAK, [], .008), { at: [s < 0 ? .16 : PX - .02, 2.24, -.05], rot: [0, s < 0 ? 0 : Math.PI, 0] }));
    sign(dull, DULL, R_HAND, .62, .41, .116, 1.75, -1.0, Math.PI / 2); sign(dull, DULL, R_BOARD, .62, 1.02, PX - .037, 1.8, -.85, -Math.PI / 2);
    for (let j = 0; j < 14; j++) for (let i = 0, c = j % 2 ? .75 : 1.2; i < 2; i++) { const a = i ? .1 + c : .1, b = i ? PX : .1 + c, q = .8 + hash(i, j) * .3; bx('plain', a + .008, b - .008, -.05, .024 + hash(j, i) * .008, .1 - (j + 1) * .73, .1 - j * .73 - .014, new THREE.Color(0x8d8778).multiplyScalar(q).getHex()); }
  }
  drum(1.95, 5.02, .7, 1.0);

  // ================= seen through the arch: the old front in the court
  M = COURT;
  if (near) {
    const L = 9.15; bx('paint', 0, L, 0, 3.3, .0, .1, BLACK); bx('paint', -.03, L, 3.3, 3.42, 0, .28, OAK2); bx('roof', -.03, L, 3.42, 3.46, 0, .3, LEAD); bx('stone', 0, L, 0, .22, 0, .16, 0x4a4845);
    for (const x of [.1, 2.75, 5.35, 6.95, 9.03]) { bx('paint', x - .11, x + .11, .2, 3.3, .08, .18, OAK); bx('paint', x - .14, x + .14, 3.0, 3.3, .08, .24, OAK2); }
    for (const [a, b, m] of [[.35, 2.5, 8], [3.0, 5.1, 8], [8.12, 8.8, 3]]) { leaded(a, b, 1.05, 2.8, .16, m, 6); bx('paint', a - .1, b + .1, .93, 1.0, .08, .26, OAK2); const c = Math.max(1, Math.round((b - a) / .7)); for (let i = 0; i < c; i++) panel(a + (b - a) * i / c, a + (b - a) * (i + 1) / c, .28, .9, .13); }
    door(6.15, 1.1, 2.25, .2); leaded(5.68, 6.62, 2.4, 2.9, .17, 6, 2); sign(dull, DULL, R_BOARD, .82, 1.35, 7.52, 1.75, .115); bx('paint', 7.06, 7.98, 1.02, 1.07, .1, .14, OAK2); bx('paint', 7.06, 7.98, 2.43, 2.48, .1, .16, OAK2);
    drum(6.15, 4.15, .5, .72, .8); lamp(7.5, 2.85, .3, 1.1); add('paint', rod([7.5, 3.02, .3], [7.5, 3.3, .24], .012, IRON));
    for (let j = 0; j < 12; j++) for (let i = 0; i < 5; i++) { const o = (j % 2) * .4, a = Math.max(.12, i * .84 - o), b = Math.min(4.15, (i + 1) * .84 - o + (i === 4 ? .4 : 0)); bx('plain', j * .76 + .008, (j + 1) * .76 - .008, -.05, .024 + hash(j, i + 9) * .008, a + .008, b - .008, new THREE.Color(0x8d8778).multiplyScalar(.8 + hash(i + 7, j) * .3).getHex()); }
  }
  const panes = k.merge(parts.window.map(g => g.index ? g.toNonIndexed() : g)); delete parts.window;
  return { parts, extra: [{ geo: panes, mat: paneMat(k) }, k.decal(k.merge(lit), ...LIT, drawLit, { glow: .85, key: 'cheshire-lit', rough: .55 }), k.decal(k.merge(dull), ...DULL, drawDull, { glow: .32, key: 'cheshire-dull', rough: .5 })] };
}
