// Tate Modern: Giles Gilbert Scott's Bankside power station with Herzog & de Meuron's light box and Blavatnik Building.
// The power station is built in its own frame (u along the river front, v away from the river) and turned 4.68 degrees onto the map.
const A = .0817, CA = Math.cos(A), SA = Math.sin(A);
export const meta = {
  id: 'tate_modern', name: 'Tate Modern',
  about: 'Bankside power station burned oil here until 1981; its 99 m chimney now marks one of the most visited art galleries on Earth.',
  kind: 'landmark',
  at: [51.5076, -0.0994],
  replaces: [15825, 27417, 27418, 27419, 29039, 29040, 29041, 29042, 29043, 29044, 29045, 29046, 29047, 29048, 33873, 33874],
};
const BRICK = 0x826d5e, BRICK2 = 0x7c6555, DARK = 0x695548, COPE = 0x9c9184, STEEL = 0x24282a, ROOF = 0x6d6f6e, LAMP = 0xffd9a0;
const H = 25;                                        // brick parapet of the power station

export function build(k, detail) {
  const { THREE, box, plate, prism, put, skin, shade, hash, decal, paint } = k, far = detail > 0, PI = Math.PI;
  const P = { brick: [], metal: [], plain: [], glow: [], roof: [], glass: [], signal: [], matte: [] }, extra = [];
  const tone = (hex, i, j = 0, a = .08) => { const m = 1 + (hash(i, j) - .5) * a, f = s => Math.min(255, Math.round((hex >> s & 255) * m)); return f(16) << 16 | f(8) << 8 | f(0); };
  // ---------- the power station, u/v frame
  const turn = g => put(g, { rot: [0, -A, 0] }), add = (slot, g) => { P[slot].push(...[turn(g)].flat(3)); };
  const panes = [];                                    // gallery windows: dark by day, softly lit from inside at night
  const pane = (w, h, x, y, z, a, b) => { const g = paint(new THREE.PlaneGeometry(w, h), 0xffffff), t = g.attributes.uv; for (let i = 0; i < t.count; i++) t.setXY(i, a + t.getX(i) * w / 12, b + t.getY(i) * .5); return g.translate(x, y, z); };
  const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  /** A stretch of wall. (cu, cv) = middle of its outer face, ry = way it faces, w wide, bays: [{x, n, y0, y1, sw, mw}] groups of slit windows; doors: [{x,w,y0,y1}] */
  const wall = (cu, cv, ry, w, h, { bays = [], doors = [], hex = BRICK, y0 = 0, seed = 1, crown = true } = {}) => {
    const out = (slot, g) => add(slot, put(g, { at: [cu, 0, cv], rot: [0, ry, 0] })), hang = g => panes.push(turn(put(g, { at: [cu, 0, cv], rot: [0, ry, 0] }))), B = bays.map(b => ({ sw: .82, mw: .52, m: .55, ...b, W: b.n * (b.sw ?? .82) + (b.n - 1) * (b.mw ?? .52) }));
    const big = [...B.map(b => rect(b.x - b.W / 2 - b.m, b.x + b.W / 2 + b.m, b.y0 - .5, b.y1 + .7)), ...doors.map(d => rect(d.x - d.w / 2, d.x + d.w / 2, Math.max(d.y0, y0 + .02), d.y1))];
    out('brick', put(plate(rect(-w / 2, w / 2, y0, h), .5, hex, big), { at: [0, 0, -.25] }));
    for (const b of B) {
      const n = far ? Math.ceil(b.n / 2) : b.n, q = b.W / (n + (n - 1) * b.mw / b.sw), step = q * (1 + b.mw / b.sw), slits = Array.from({ length: n }, (_, i) => { const x = b.x - b.W / 2 + q / 2 + i * step; return rect(x - q / 2, x + q / 2, b.y0, b.y1); });
      out('brick', put(plate(rect(b.x - b.W / 2 - b.m - .1, b.x + b.W / 2 + b.m + .1, b.y0 - .6, b.y1 + .8), .75, tone(BRICK2, seed, b.x), slits), { at: [0, 0, -.87] }));
      hang(pane(b.W + .3, b.y1 - b.y0 + .2, b.x, (b.y0 + b.y1) / 2, -1.16, hash(seed, b.x), 0));
      if (far) continue;
      const m = Math.round((b.y1 - b.y0) / 1.3); for (let i = 1; i < m; i++) out('metal', box(b.W, i % 4 ? .07 : .2, .08, STEEL, b.x, b.y0 + (b.y1 - b.y0) * i / m, -1.1));
      for (let i = 0; i < n; i++) out('metal', box(.05, b.y1 - b.y0, .07, STEEL, b.x - b.W / 2 + q / 2 + i * step, (b.y0 + b.y1) / 2, -1.1));
      out('plain', box(b.W + b.m * 2, .16, .62, COPE, b.x, b.y0 - .44, -.26));                  // sill
    }
    for (const d of doors) {
      const dy = d.y1 - Math.max(0, d.y0); hang(pane(d.w + .2, dy + .1, d.x, d.y1 - dy / 2, -.48, hash(seed, d.x), .5)); if (far) continue;
      const n = Math.max(1, Math.round(d.w / 1.5)); for (let i = 0; i <= n; i++) out('metal', box(.09, dy, .16, STEEL, d.x - d.w / 2 + d.w * i / n, d.y1 - dy / 2, -.4)); if (dy > 3) out('metal', box(d.w, .1, .14, STEEL, d.x, d.y0 + 2.4, -.4));
      out('plain', box(d.w + .3, .28, .56, COPE, d.x, d.y1 + .1, -.2));
    }
    if (!crown) return;
    // brick crown: two string courses, a ribbed band, coping and little finials
    for (const [y, d, t, c] of [[h - 2.75, .16, .3, DARK], [h - .75, .22, .28, BRICK2], [h - .1, .3, .24, COPE]]) out(c === COPE ? 'plain' : 'brick', box(w + d * 2, t, .5 + d, c, 0, y, d / 2 - .25));
    if (far) return;
    const n = Math.round(w / .95); for (let i = 0; i < n; i++) out('brick', box(.42, 1.75, .14, tone(BRICK, i, seed, .16), (i + .5 - n / 2) * w / n, h - 1.75, .06));
    const f = Math.max(2, Math.round(w / 7.1)); for (let i = 0; i <= f; i++) { const x = (i / f - .5) * (w - 1); out('brick', box(.85, .7, .7, BRICK2, x, h + .3, -.15)); out('brick', box(.5, .65, .45, BRICK, x, h + .9, -.15)); }
    out('brick', box(w, .9, .16, DARK, 0, .45, .03));                                        // plinth
  };
  const N = PI, S = 0, E = PI / 2, W = -PI / 2;
  // river front: x runs right to left as seen from the river, so mirror by hand
  const river = (u0, u1, seed) => { const w = u1 - u0, p = w / 4, xs = [0, 1, 2, 3].map(i => (i - 1.5) * p); wall((u0 + u1) / 2, -35.9, N, w, H, { seed, bays: xs.map(x => ({ x, n: 6, y0: 6.2, y1: 20.7 })), doors: xs.map(x => ({ x, w: 7.3, y0: .35, y1: 3.7 })) });
    for (let i = 0; i <= 4; i++) { const u = u0 + (i ? i === 4 ? w - 1.45 : i * p : 1.45), a = i % 4 ? 3.7 : 2.9; add('brick', box(a, 21.4, .3, tone(BRICK, i, seed), u, 11.55, -35.98)); add('brick', box(a - 1.3, 20.6, .36, tone(BRICK, i, seed + 5), u, 11.2, -36.08)); if (!far) add('plain', box(a + .1, .16, .4, COPE, u, 22.3, -36)); } };
  river(-79.9, -17.35, 1); river(20.6, 84.35, 2);
  for (const [u0, u1] of [[-17.35, -4], [7.5, 20.6]]) {      // the two notches beside the chimney: entrances, a glass bridge, slits above
    const m = (u0 + u1) / 2, w = u1 - u0; wall(m, -31.7, N, w, H, { seed: 3, bays: [{ x: 0, n: 5, y0: 13.2, y1: 21, sw: 1, mw: .62 }], doors: [{ x: 0, w: 10.4, y0: 0, y1: 4.7 }] });
    add('glass', box(w - .3, 5.6, 2.9, 0x39474a, m, 8.6, -33.4)); add('metal', box(w - .1, .35, 3.3, STEEL, m, 5.55, -33.4)); add('metal', box(w - .1, .3, 3.3, 0x595f60, m, 11.6, -33.4));
    if (!far) { for (let i = 0; i <= 8; i++) add('metal', box(.09, 5.8, .12, 0x4a5052, u0 + .2 + (w - .4) * i / 8, 8.6, -34.9)); add('glow', box(w - 2, .06, .3, LAMP, m, 5.34, -33.6)); }
  }
  for (const [u, s] of [[-17.35, E], [20.6, W]]) wall(u, -33.8, s, 4.2, H, { seed: 4, crown: false });
  // west end: boiler house gable, turbine hall window over the ramp doors, switch house corner
  wall(-79.9, -22.95, W, 25.9, H, { seed: 5, bays: [-6.5, 6.5].map(x => ({ x, n: 5, y0: 6.2, y1: 20.7 })) });
  wall(-79.5, 1, W, 22, H + 1.4, { seed: 6, bays: [{ x: 0, n: 9, y0: 7.4, y1: 22, sw: 1.05, mw: .6 }], doors: [{ x: 0, w: 15, y0: 0, y1: 4.6 }] });
  wall(-79.5, 16.1, W, 8.2, H, { seed: 7, bays: [{ x: 0, n: 2, y0: 6.2, y1: 20.7 }] });
  add('metal', box(3.4, .3, 17, 0x3a3f41, -81, 5.1, 1)); if (!far) add('glow', box(.3, .05, 14, LAMP, -81, 4.93, 1));
  // east end
  wall(84.3, -32.05, E, 7.7, H, { seed: 8, bays: [{ x: 0, n: 2, y0: 6.2, y1: 20.7 }] }); wall(84.1, 15.95, E, 7.7, H, { seed: 9, bays: [{ x: 0, n: 2, y0: 6.2, y1: 20.7 }] });
  wall(76.2, -19.1, E, 18.2, H, { seed: 10, bays: [{ x: 0, n: 6, y0: 9.4, y1: 20.7 }] }); wall(76.2, 1.05, E, 22.1, H + 1.4, { seed: 11, bays: [{ x: 0, n: 9, y0: 9.4, y1: 22, sw: 1.05, mw: .6 }] });
  wall(80.3, -28.2, S, 8.1, H, { seed: 12, crown: false }); wall(80.2, 12.1, N, 7.9, H, { seed: 13, crown: false }); wall(82.6, -8.05, E, 40.3, 7, { seed: 14, crown: false, doors: [-13, -4.5, 4.5, 13].map(x => ({ x, w: 6, y0: .4, y1: 4.4 })) });
  add('plain', box(6.5, .4, 40.2, COPE, 79.4, 6.95, -8.05));
  // south side: switch house, its cut corner, and the lower east annexe
  wall(11.85, 37.7, S, 81.7, H, { seed: 15, bays: [-32, -19.2, -6.4, 6.4, 19.2, 32].map(x => ({ x, n: 4, y0: 5.4, y1: 20.7 })), doors: [-25.6, 0, 25.6].map(x => ({ x, w: 4, y0: .3, y1: 3.4 })) });
  wall(52.75, 28.7, E, 17.8, H, { seed: 16 }); wall(68.5, 19.8, S, 31.3, H, { seed: 17 });
  { const a = [-29, 37.9], b = [-72.9, 22.1], c = [-79.5, 20.2], leg = (p, q, s) => { const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d); wall((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(-d[1], d[0]), l, H, { seed: s }); }; leg(b, a, 18); leg(c, b, 19); }
  // annexe (map frame ring turned into u/v)
  { const uv = ([x, z]) => [x * CA + z * SA, -x * SA + z * CA], R = [[49.5, 41.7], [51, 23.9], [82.2, 26.6], [81.8, 30.4], [92.7, 31.3], [89.9, 63.7], [67.5, 61.8], [68.4, 51.2], [74.7, 51.8], [74.8, 50], [78.2, 50.3], [78.8, 44.2]].map(uv);
    add('roof', prism(R, 22.4, 22.9, ROOF));
    R.forEach((p, i) => { const q = R[(i + 1) % R.length], d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d), ry = Math.atan2(d[1], -d[0]); const n = l > 14 ? Math.max(1, Math.round(l / 9)) : 0; wall((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, ry, l, 23.9, { seed: 20 + i, hex: tone(BRICK, i, 9), crown: l > 5, bays: Array.from({ length: n }, (_, j) => ({ x: (j + .5 - n / 2) * l / n, n: 3, y0: 4.6, y1: 19.4 })) }); }); }
  // roofs
  add('roof', prism([[-79, -35], [-17.8, -35], [-17.8, -30.9], [20.9, -30.9], [20.9, -35], [83.5, -35], [83.5, -28.9], [75.5, -28.9], [75.5, -9.9], [-79, -9.9]], H - 1.3, H - .7, ROOF));
  add('roof', prism([[-78.6, -9.9], [75.4, -9.9], [75.4, 12], [-78.6, 12]], H - .4, H + .5, 0x5d6061)); add('roof', prism([[-78.6, 12], [83.4, 12], [83.4, 19], [52, 19], [52, 37], [-28.8, 37], [-72.6, 21.3], [-78.6, 19.4]], H - 1.3, H - .7, ROOF));
  add('glass', put(k.roof(148, 7, 1.8, 0x50605f), { at: [-1.5, H + .9, 1] })); add('metal', box(148.6, .5, 7.6, 0x8d9293, -1.5, H + .7, 1));
  if (!far) for (let i = 0; i <= 49; i++) add('metal', put([box(.12, .12, 3.95, 0x9aa0a1, 0, .97, 1.75, .475), box(.12, .12, 3.95, 0x9aa0a1, 0, .97, -1.75, -.475)], { at: [-75.5 + i * 3.02, H + .92, 1] }));
  for (const [u, v, w, d, h] of [[-12, 27, 16, 9, 2.6], [12, 26, 13, 12, 3.4], [35, 27, 14, 8, 2.4], [66, 15.8, 14, 4, 1.8]]) { add('metal', box(w, h, d, 0x858a8b, u, H - .7 + h / 2, v)); if (!far) for (let i = 0; i < w - 1; i += .8) add('metal', box(.1, h - .4, .1, 0x5b6061, u - w / 2 + .9 + i, H - .7 + h / 2, v + d / 2 + .03)); }

  /** A repeating picture whose night light has a picture of its own. */
  const night = (d, w, h, draw, o = {}) => { const m = d.mat; if (m.userData.tate) return d; m.userData.tate = true; const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; for (const q of [t, m.map]) { q.wrapS = q.wrapT = THREE.RepeatWrapping; q.needsUpdate = true; } m.emissiveMap = t; m.polygonOffset = false; Object.assign(m, o); return d; };

  // ---------- the light box: two storeys of milky glass that run the length of the roof
  const L0 = -76.5, L1 = 73.8, LN = -27.8, LS = -10.2, Y0 = H - .7, Y1 = 34, tex = (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d9e6dd'); g.addColorStop(.42, '#eaf1e6'); g.addColorStop(.5, '#c3d2ca'); g.addColorStop(.56, '#dde9e0'); g.addColorStop(1, '#c4d6cf'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(${hash(i, 1) > .5 ? '255,252,232' : '96,130,126'},${.06 + hash(i, 2) * .16})`; c.fillRect(i * w / 8, 0, w / 8, h * .47); c.fillStyle = `rgba(${hash(i, 3) > .6 ? '255,250,226' : '80,116,114'},${.08 + hash(i, 4) * .2})`; c.fillRect(i * w / 8, h * .53, w / 8, h * .47); }
    c.fillStyle = 'rgba(70,92,90,.55)'; for (let i = 0; i < 8; i++) c.fillRect(i * w / 8, 0, 2, h); c.fillStyle = 'rgba(60,80,78,.8)'; c.fillRect(0, h * .475, w, h * .05); c.fillRect(0, 0, w, 5); c.fillStyle = 'rgba(70,92,90,.4)'; c.fillRect(0, h * .24, w, 2); c.fillRect(0, h * .76, w, 2);
  };
  const lit = (w, u, v, ry) => { const g = put(k.card(w, Y1 - Y0), { rot: [0, ry, 0], at: [u, (Y0 + Y1) / 2, v] }), a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) * Math.round(w / 12)); return turn(g); };
  const face = decal(k.merge([lit(L1 - L0, (L0 + L1) / 2, LN, N), lit(L1 - L0, (L0 + L1) / 2, LS, S), lit(LS - LN, L0, (LN + LS) / 2, W), lit(LS - LN, L1, (LN + LS) / 2, E)]), 512, 256, tex, { glow: .8, key: 'tate-lightbox', rough: .22 });
  extra.push(night(face, 512, 256, (c, w, h) => {
    c.fillStyle = '#141a18'; c.fillRect(0, 0, w, h); for (let f = 0; f < 2; f++) for (let i = 0; i < 8; i++) { const y = f ? h * .53 : 5, b = .62 + hash(i, f + 5) * .38, g = c.createLinearGradient(0, y, 0, y + h * .46); g.addColorStop(0, `rgb(${255 * b | 0},${250 * b | 0},${226 * b | 0})`); g.addColorStop(1, `rgb(${158 * b | 0},${182 * b | 0},${172 * b | 0})`); c.fillStyle = g; c.fillRect(i * w / 8 + 2, y, w / 8 - 3, h * .455); }
  }));
  add('plain', box(L1 - L0 + 1.5, .45, LS - LN + 1.5, 0xc9d0cc, (L0 + L1) / 2, Y1 + .2, (LN + LS) / 2)); add('metal', box(L1 - L0 + .5, .25, LS - LN + .5, 0x7f8988, (L0 + L1) / 2, (Y0 + Y1) / 2, (LN + LS) / 2)); add('roof', box(L1 - L0 - 1, .3, LS - LN - 1, 0x9ba19f, (L0 + L1) / 2, Y1 + .5, (LN + LS) / 2));
  if (!far) for (let i = 0; i <= 50; i++) for (const v of [LN - .12, LS + .12]) add('metal', box(.13, Y1 - Y0, .3, 0x9aa6a3, L0 + (L1 - L0) * i / 50, (Y0 + Y1) / 2, v));
  for (let i = 0; i < 6; i++) { const u = -62 + i * 24.4; if (Math.abs(u - 1.75) > 9) { add('metal', box(13, 1, 8, 0x8b9291, u, Y1 + 1.1, -19)); add('glass', box(12, .3, 7, 0x4d5c5c, u, Y1 + 1.7, -19)); } }

  // ---------- the chimney
  const CU = 1.75, CV = -33.77, ring = (w, y, e = 0, q = .95) => { const c = w * .42, g = .55, i = w - q, f = [[-i, i], [-i, w], [-c - g, w], [-c - g, w - e], [-c + g, w - e], [-c + g, w], [c - g, w], [c - g, w - e], [c + g, w - e], [c + g, w], [i, w]]; return [0, 1, 2, 3].flatMap(s => f.map(([t, d]) => { const a = s * PI / 2, C = Math.cos(a), D = Math.sin(a); return [CU + t * C + d * D, y, CV - t * D + d * C]; })); };
  const rows = [ring(5.8, 0), ring(5.8, 12), ring(5.8, 23), ring(5.8, 27.5), ring(5.45, 27.5), ring(5.45, 28.6), ring(5.12, 28.6), ring(5.12, 31)]; const wd = y => 5.12 - (y - 31) / 57 * .42; rows.push(ring(wd(31), 31, .5)); for (let y = 38; y < 87; y += 8) rows.push(ring(wd(y), y, .5)); rows.push(ring(wd(87), 87, .5), ring(wd(87), 87));
  const T = 4.7; rows.push(ring(T, 88), ring(T + .22, 88), ring(T + .22, 88.7), ring(T - .42, 88.7), ring(T - .42, 96.6), ring(T + .22, 96.6), ring(T + .22, 97.3), ring(T, 97.3), ring(T, 98.7), ring(T + .18, 98.7), ring(T + .18, 99), ring(T - .7, 99), ring(T - .7, 97.2));
  const shaft = shade(skin(rows, BRICK, { closeU: true, smooth: false }), (x, y, z, c) => { const s = y > 88.6 && y < 96.7 ? .3 : 1 - .2 * Math.max(0, (y - 45) / 54) ** 2 - .1 * Math.max(0, 1 - y / 14); c.multiplyScalar(s); });
  add('brick', shaft); add('matte', box(T * 2 - 1.2, .2, T * 2 - 1.2, 0x1c1a19, CU, 97.3, CV));
  for (let s = 0; s < 4; s++) { const g = []; for (let i = 0; i < 6; i++) g.push(box(.5, 7.9, .55, tone(0x7a6454, i, s, .1), (i - 2.5) * 1.22, 92.65, T - .17)); for (const x of [-T + .6, T - .6]) g.push(box(.9, 7.9, .9, 0x7a6454, x, 92.65, T - .55)); add('brick', put(g, { rot: [0, s * PI / 2, 0], at: [CU, 0, CV] })); }
  if (!far) { for (const x of [-1.5, 0, 1.5]) { panes.push(turn(pane(.62, 14.5, 0, 0, 0, .2, 0).rotateY(PI).translate(CU + x, 14.4, CV - 5.83))); for (const a of [-.42, .42]) add('brick', box(.2, 15, .3, BRICK2, CU + x + a, 14.4, CV - 5.86)); } add('brick', box(4.4, .5, .5, DARK, CU, 22, CV - 5.8)); add('plain', box(4.4, .22, .5, COPE, CU, 6.9, CV - 5.8)); for (const s of [-1, 1]) add('signal', box(.3, .3, .3, 0xb01810, CU + s * 4.4, 99.2, CV - 4.4)); }

  // ---------- the Blavatnik Building: a pyramid that twists as it climbs, in a veil of perforated brick
  const TY = 64.5, B = [[-74.5, 16.1], [-24.2, 36], [-47.9, 80.2], [-84.9, 58.6]], C0 = [-58, 46.5], Q = [[5, -14.5], [15.5, 4], [-3.5, 15], [-15, -3.5]].map(([x, z]) => [C0[0] + x, C0[1] + z]), at = (p, y) => [p[0], y, p[1]];
  const lat = [], veil = (a, b, c, d, hex, u0) => {         // brick quad with uv in metres / tile
    const V = [a, b, c, d].map(p => new THREE.Vector3(...p)), ex = V[1].clone().sub(V[0]); if (ex.lengthSq() < 1e-6) ex.copy(V[2]).sub(V[3]); if (ex.lengthSq() < 1e-6) return; ex.normalize(); const n = ex.clone().cross(V[3].clone().sub(V[0])).normalize(), up = n.clone().cross(ex), g = new THREE.BufferGeometry(), p = [], t = []; for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...V[i].toArray()); const r = V[i].clone().sub(u0); t.push(r.dot(ex) / 1.32, V[i].y / Math.max(.6, up.y) / 1.2); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.computeVertexNormals(); lat.push(paint(g, hex)); };
  const flat = (slot, a, b, c, d, hex) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a, b, c, a, c, d].flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(12), 2)); g.computeVertexNormals(); P[slot].push(paint(g, hex)); };
  /** One leaning facet between left edge l0->l1 and right edge r0->r1; slots: [{y0, y1, a, b, deep}] */
  const facet = (l0, l1, r0, r1, slots, seed) => {
    const mix = (p, q, y) => { const t = y / TY; return [p[0] + (q[0] - p[0]) * t, y, p[1] + (q[1] - p[1]) * t]; }, pt = (t, y) => { const a = mix(l0, l1, y), b = mix(r0, r1, y); return [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t]; };
    const wide = l0 !== r0, v = (y0, t0, y1, t1) => new THREE.Vector3(...pt(t1, y1)).sub(new THREE.Vector3(...pt(t0, y0))), ex = (wide ? v(0, 0, 0, 1) : v(TY, 0, TY, 1)).normalize(), n = ex.clone().cross(v(0, .5, TY, .5)).normalize(), org = new THREE.Vector3(...pt(0, 0));
    const cuts = [0, TY]; for (const s of slots) cuts.push(s.y0, s.y1); for (let y = 4; y < TY; y += 6) if (!slots.some(s => y > s.y0 - 1 && y < s.y1 + 1)) cuts.push(y); cuts.sort((a, b) => a - b);
    for (let i = 0; i < cuts.length - 1; i++) { const y0 = cuts[i], y1 = cuts[i + 1]; if (y1 - y0 < .01) continue; const s = slots.find(q => q.y0 <= y0 + .001 && q.y1 >= y1 - .001), hex = tone(0xffffff, i, seed, .1);
      if (!s) { veil(pt(0, y0), pt(1, y0), pt(1, y1), pt(0, y1), hex, org); continue; }
      const { deep = .6 } = s, span = Math.min(...[y0, y1].map(y => Math.hypot(...pt(1, y).map((q, m) => q - pt(0, y)[m])))), edge = (deep + 1) / span, a = Math.max(s.a, edge), b = Math.min(s.b, 1 - edge); veil(pt(0, y0), pt(a, y0), pt(a, y1), pt(0, y1), hex, org); veil(pt(b, y0), pt(1, y0), pt(1, y1), pt(b, y1), hex, org);
      const o = [pt(a, y0), pt(b, y0), pt(b, y1), pt(a, y1)], I = o.map(p => [p[0] - n.x * deep, p[1], p[2] - n.z * deep]);
      { const L = Math.hypot(I[1][0] - I[0][0], I[1][2] - I[0][2]), g = pane(1, 1, 0, 0, 0, 0, 0), q = g.attributes.position, t = g.attributes.uv, u = hash(seed, i); [0, 1, 3, 1, 2, 3].forEach((c, m) => { q.setXYZ(m, ...I[c]); t.setXY(m, u + (c === 1 || c === 2 ? L / 12 : 0), c > 1 ? .98 : .52); }); g.computeVertexNormals(); panes.push(g); } flat('plain', o[0], o[1], I[1], I[0], 0x84725f); flat('plain', I[3], I[2], o[2], o[3], 0x6e665e); flat('plain', o[0], I[0], I[3], o[3], 0x7d746a); flat('plain', I[1], o[1], o[2], I[2], 0x7d746a);
      if (!far) { const L = Math.hypot(o[1][0] - o[0][0], o[1][2] - o[0][2]), m = Math.max(1, Math.round(L / 2.2)); for (let j = 1; j < m; j++) { const t = j / m, f = (p, q) => [0, 1, 2].map(z => p[z] + (q[z] - p[z]) * t + [n.x, 0, n.z][z] * .08); P.metal.push(k.rod(f(I[0], I[1]), f(I[3], I[2]), .045, 0x3c4244, .045, 4)); } }
    }
  };
  const top = { y0: 57.2, y1: 60.4, a: .05, b: .95, deep: 1 };
  const W1 = [ // slots per facet, base-edge facets (even) then corner facets (odd), clockwise from the north
    [{ y0: 31, y1: 33, a: .1, b: .9 }, { y0: 43, y1: 45, a: .12, b: .88 }],
    [{ y0: 27, y1: 29, a: .08, b: .92 }, { y0: 38.5, y1: 40.6, a: .05, b: .95 }, { y0: 49, y1: 51, a: .05, b: .95 }, top],
    [{ y0: .3, y1: 4.3, a: .08, b: .8 }, { y0: 11, y1: 13, a: .08, b: .62 }, { y0: 22, y1: 24, a: .3, b: .94 }, { y0: 33, y1: 35, a: .08, b: .9 }, { y0: 44.5, y1: 46.4, a: .1, b: .9 }],
    [{ y0: 16.5, y1: 18.5, a: .08, b: .92 }, { y0: 27.5, y1: 29.5, a: .06, b: .94 }, { y0: 38.5, y1: 40.6, a: .05, b: .95 }, { y0: 49, y1: 51, a: .3, b: .95 }, top],
    [{ y0: .3, y1: 4.3, a: .16, b: .9 }, { y0: 11, y1: 13, a: .4, b: .94 }, { y0: 22, y1: 24, a: .07, b: .7 }, { y0: 33, y1: 35, a: .1, b: .92 }, { y0: 44.5, y1: 46.4, a: .1, b: .9 }],
    [{ y0: 16.5, y1: 18.5, a: .08, b: .92 }, { y0: 27.5, y1: 29.5, a: .06, b: .94 }, { y0: 38.5, y1: 40.6, a: .05, b: .7 }, { y0: 49, y1: 51, a: .05, b: .95 }, top],
    [{ y0: .3, y1: 4.3, a: .1, b: .72 }, { y0: 11, y1: 13, a: .07, b: .6 }, { y0: 22, y1: 24, a: .35, b: .93 }, { y0: 33, y1: 35, a: .1, b: .9 }],
    [{ y0: 27, y1: 29, a: .08, b: .92 }, { y0: 38.5, y1: 40.6, a: .05, b: .95 }, { y0: 49, y1: 51, a: .05, b: .95 }, top],
  ];
  // ring order B (and Q) runs clockwise on the map; seen from outside, the next corner is on the left
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; facet(B[j], Q[i], B[i], Q[i], W1[i * 2], i * 2); facet(B[j], Q[j], B[j], Q[i], W1[i * 2 + 1], i * 2 + 1); }
  P.roof.push(prism(Q, TY - 1.3, TY - .9, ROOF)); { const g = Q.map(([x, z]) => [C0[0] + (x - C0[0]) * .93, C0[1] + (z - C0[1]) * .93]); P.plain.push(prism(Q.map(([x, z]) => [C0[0] + (x - C0[0]) * 1.012, C0[1] + (z - C0[1]) * 1.012]), TY - .1, TY + .15, COPE, [g])); }
  P.metal.push(box(9, 2.2, 7, 0x878d8e, C0[0], TY + .1, C0[1]));
  const weave = (c, w, h, lightOnly) => { const R = 8, N4 = 4, bw = w / N4, rh = h / R; c.fillStyle = lightOnly ? '#000' : '#8a7160'; c.fillRect(0, 0, w, h);
    for (let r = 0; r < R; r++) for (let i = -1; i <= N4; i++) { const x = (i + (r % 2) * .5) * bw, y = r * rh, z = (i + N4) % N4;
      if (lightOnly) { const g = c.createLinearGradient(0, y, 0, y + rh); g.addColorStop(0, '#5a3a18'); g.addColorStop(1, '#ffc070'); c.fillStyle = g; c.fillRect(x + bw * .68, y + 3, bw * .3, rh - 6); continue; }
      const m = .93 + hash(z, r) * .14, f = (a, b, d, q = 1) => `rgb(${a * m * q | 0},${b * m * q | 0},${d * m * q | 0})`; for (const s of [0, 1]) { c.fillStyle = f(150, 122, 101, s ? .93 : 1.04); c.fillRect(x, y + s * rh / 2 + 1, bw * .67, rh / 2 - 2); c.fillStyle = 'rgba(255,225,195,.18)'; c.fillRect(x, y + s * rh / 2 + 1, bw * .67, 2); } c.fillStyle = '#2a1e18'; c.fillRect(x + bw * .67, y, bw * .33, rh); c.fillStyle = 'rgba(120,90,70,.5)'; c.fillRect(x + bw * .67, y + rh * .8, bw * .33, rh * .2); } };
  const v0 = decal(k.merge(lat), 512, 512, (c, w, h) => weave(c, w, h, false), { glow: .17, key: 'tate-veil', rough: .92 }), vm = v0.mat;
  night(v0, 512, 512, (c, w, h) => weave(c, w, h, true), { vertexColors: true }); vm.userData.noShadow = false;
  extra.push(night(decal(k.merge(panes), 256, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h / 2); g.addColorStop(0, '#2b3538'); g.addColorStop(1, '#39474b'); c.fillStyle = g; c.fillRect(0, 0, w, h / 2); c.fillStyle = g; c.save(); c.translate(0, h / 2); c.fillRect(0, 0, w, h / 2); c.restore(); }, { glow: .9, key: 'tate-panes', rough: .08 }), 256, 512, (c, w, h) => {
    for (let f = 0; f < 2; f++) { const g = c.createLinearGradient(0, f * h / 2, 0, (f + 1) * h / 2); g.addColorStop(0, '#6a4a28'); g.addColorStop(.25, '#ffd79a'); g.addColorStop(.6, '#d09a5a'); g.addColorStop(1, f ? '#7a5128' : '#e0ad6c'); c.fillStyle = g; c.fillRect(0, f * h / 2, w, h / 2); } for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(20,12,6,${hash(i, 8) * .5})`; c.fillRect(i * w / 6, 0, w / 6, h); }
  }, { metalness: .25 }));
  extra.push(v0);

  // ---------- brickwork as a filtered picture, so the courses do not shimmer: eight stretchers by sixteen courses, 1.8 by 1.2 m
  { const g = k.merge(P.brick.flat(3).map(q => q.index ? q.toNonIndexed() : q)); delete P.brick; const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i += 3) { const X = n.getX(i), Y = n.getY(i), Z = n.getZ(i), l = Math.hypot(X, Z) || 1; for (let j = i; j < i + 3; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j); uv[j * 2] = (Math.abs(Y) > .7 ? x : (x * Z - z * X) / l) / 1.8; uv[j * 2 + 1] = (Math.abs(Y) > .7 ? z : y) / 1.2; } } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const d = decal(g, 1024, 768, (c, w, h) => { c.fillStyle = '#b9b2a6'; c.fillRect(0, 0, w, h); const bw = w / 8, bh = h / 16; for (let r = 0; r < 16; r++) for (let i = -1; i < 8; i++) { const q = (i + 8) % 8, x = (i + r % 2 * .5) * bw, y = r * bh, t = hash(q + 3, r + 11), m = 201 + t * 38, s = hash(q, r + 40); c.fillStyle = `rgb(${m + 7 * s | 0},${m - 3 * s | 0},${m - 9 * s | 0})`; c.fillRect(x + 2.5, y + 2.5, bw - 5, bh - 5); c.fillStyle = 'rgba(255,240,225,.16)'; c.fillRect(x + 2.5, y + 2.5, bw - 5, 3); c.fillStyle = 'rgba(30,18,12,.28)'; c.fillRect(x + 2.5, y + bh - 6, bw - 5, 3.5); for (let a = 0; a < 9; a++) { c.fillStyle = a % 2 ? 'rgba(40,26,18,.12)' : 'rgba(255,235,215,.1)'; c.fillRect(x + 4 + hash(q * 9 + a, r) * (bw - 18), y + 5 + hash(q * 9 + a, r + 60) * (bh - 14), 3 + hash(a, q) * 9, 2 + hash(a, r) * 4); } } }, { key: 'tate-brick', rough: .92 }), m = d.mat;
    if (!m.userData.tate) { m.userData.tate = true; m.vertexColors = true; m.polygonOffset = false; m.userData.noShadow = false; m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.anisotropy = 16;
      m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
float bh2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float bn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(bh2(i), bh2(i + vec2(1, 0)), f.x), mix(bh2(i + vec2(0, 1)), bh2(i + vec2(1, 1)), f.x), f.y); }`).replace('#include <map_fragment>', `#include <map_fragment>
diffuseColor.rgb *= .84 + .2 * bn(vMapUv * vec2(.42, .16)) + .14 * bn(vMapUv * vec2(1.3, .5) + 7.);`); }; m.customProgramCacheKey = () => 'tate-brick'; }
    extra.push(d); }
  return { parts: P, extra };
}
