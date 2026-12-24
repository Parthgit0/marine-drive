// People with a part to play: a flower seller, a street performer and the ring round him, a visitor pointing at Big Ben, a warden. The crowd's own bodies, posed as a plain function of time.
import * as THREE from 'three';
import { hash } from '../data.js';
import { model } from '../world.js';
import { Crowd as Copies } from '../kit.js';
import { box, rod, lathe, ball, cyl, merge } from '../shapes.js';
import { Crowd, loadBody } from '../people/crowd.js';
import { solve, stride, HOLD } from '../people/pose.js';
import { things } from '../people/things.js';
import { CAST, palette } from '../people/cast.js';
const RAD = Math.PI / 180, SLOT = ['fix', 'skin', 'hair', 'top', 'jacket', 'bottom', 'shoes', 'acc', 'acc2', 'held', 'held2'], C = new THREE.Color();
const WHO = ['office_man', 'suit_man', 'office_woman', 'trench_woman', 'student_f', 'student_m', 'old_man', 'old_woman', 'tourist_man', 'tourist_woman', 'dad', 'shopper_woman', 'chore_man', 'hijab_woman', 'biker_woman', 'gilet_man', 'teen', 'sweeper'];
let made = null;
/** Fetches the bodies once; the town asks for this while it raises the landmarks, so they are there before the first frame. */
export const casting = () => made ??= Promise.all([Promise.all(WHO.map(loadBody)), model('gull', 0, true).then(g => { gull = g && g !== 'later' ? g : null; }, () => {})]).then(r => r[0]).catch(e => { console.warn('film: no people ' + e.message); return null; }).then(b => { bodies = b; });
let bodies = null, gull = null;

/** Arms the street does not need but a film does: hand from the shoulder (x outwards, y up, z forwards), palm, elbow, fingers, as in HOLD of people/pose.js. Those that move are functions of time. */
const ARMS = {
  point: { p: [-.02, .1, .56], n: [-.1, -1, 0], e: [.5, -1, -.1], f: [0, .2, 1] },
  up: { p: [.02, .36, .4], n: [-.3, -.8, .3], e: [.7, -.8, 0], f: [0, .7, .75] },
  call: { p: [-.13, .13, .2], n: [-.4, 0, -.9], e: [.9, -.6, .1], f: [-.3, 1, 0] },
  offer: { p: [.1, -.24, .42], n: [-.6, .5, .1], e: [.4, -1, -.3], f: [0, .5, .9] },
  arm: { p: [-.16, -.22, .22], n: [-.4, .7, -.5], e: [.8, -1, -.3], f: [-.9, .1, .3] },
  film: { p: [-.11, .03, .33], n: [-.2, .1, -1], e: [.7, -1, 0], f: [-.2, 1, .15] },
  wide: { p: [.4, .2, .16], n: [0, .9, .3], e: [.4, -1, -.3], f: [.8, .5, .3] },
  clap: (t, s) => { const k = Math.abs(Math.sin(t * 9.5 + s * 2)); return { p: [-.17 + .09 * k, -.05, .3], n: [-1, 0, 0], e: [.8, -.8, -.2], f: [-.1, .9, .5] }; },
  cheer: (t, s) => ({ p: [.13 + .05 * Math.sin(t * 7 + s), .46 + .05 * Math.sin(t * 11 + s * 3), .1], n: [-.3, .2, .9], e: [1, -.2, 0], f: [.15, 1, .05] }),
  wave: (t, s) => ({ p: [.2 + .11 * Math.sin(t * 10 + s), .34, .2], n: [-.1, .1, 1], e: [.9, -.8, 0], f: [.3 * Math.sin(t * 10 + s), 1, .1] }),
  toss: (t, s) => { const k = Math.sin(t * 7.2 + s); return { p: [.0, -.26 + .05 * k, .34], n: [0, .95, .1], e: [.6, -1, -.4], f: [-.1, .25, 1] }; },
  shoo: (t, s) => { const k = Math.sin(t * 8 + s); return { p: [.16, .02 + .13 * k, .44], n: [0, -.6, .8], e: [.8, -.6, -.2], f: [.1, .5 + .4 * k, .8] }; },
};
/** A paper cone of tulips, and a tall one of mixed flowers. */
function posy(id, bone, cols) {
  const p = [lathe([[.005, -.2], [.035, -.1], [.1, .12], [.115, .15], [.1, .14]], 0xe9dcc0, 12)]; for (let i = 0; i < 22; i++) { const a = i * 2.4, r = .1 * Math.sqrt((i + .5) / 22), y = .2 + .07 * hash(i, 3) - r * .3; p.push(rod([Math.cos(a) * r * .6, .08, Math.sin(a) * r * .6], [Math.cos(a) * r * 1.2, y, Math.sin(a) * r * 1.2], .004, 0x5a8f3e, .004, 4)); p.push(lathe([[0, -.03], [.018, -.024], [.025, 0], [.02, .025], [.006, .036], [0, .03]], cols[i % cols.length], 7, Math.cos(a) * r * 1.2, y + .02, Math.sin(a) * r * 1.2)); if (i % 3 === 0) p.push(box(.018, .16, .003, 0x4a8237, Math.cos(a + 1) * r * 1.3, .16, Math.sin(a + 1) * r * 1.3, .2, a, .25)); }
  const g = merge(p.map(q => q.index ? q.toNonIndexed() : q)); for (const k in g.attributes) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); g.setIndex([...Array(g.attributes.position.count).keys()]); return { id, bone, geo: g, slot: 0, r: .3 };
}
let extra = null; const held = () => extra ??= [...things(), posy('tulips', 22, [0xd8263c, 0xf2b01e, 0xe8527e]), posy('tulipsL', 23, [0xf2b01e, 0xf4ece0, 0xe8743c]), posy('pinks', 22, [0xe8527e, 0xf4d3de, 0x9a4fb0])];

/** list: [{ who, at: [x, z], yaw: degrees, pal, wear: { jacket: colour, ... }, L, R: arms, has: things held, look, nod, lean, twist, y, scale, v: metres a second, see: [x, z] or 'lead', juggle }, ...]. lead(t): where the rider is. */
export function folk(L, list) {
  const G = new THREE.Group(); if (!bodies || !list?.length) return G; const used = bodies.filter(b => list.some(p => p.who === b.id)), c = new Crowd(used.map(b => ({ ...b, x: b.x.slice(), a: b.a.slice() })), held(), list.length), by = Object.fromEntries(c.bodies.map(b => [b.id, b])); G.add(c); const arm = (a, k, t, s) => { const f = ARMS[a]; if (!f) return a || null; HOLD[k] = typeof f === 'function' ? f(t, s) : f; return k; };
  const P = list.filter(p => by[p.who]).map((p, i) => { const b = by[p.who], pal = palette(p.who, p.pal ?? i, i * 7 + 3); for (const k in p.wear || {}) { const o = SLOT.indexOf(k) * 4; C.set(p.wear[k]); pal[o] = C.r; pal[o + 1] = C.g; pal[o + 2] = C.b; } c.colours(i, pal); return { ...p, b, i, s0: { gait: 1, stoop: CAST[p.who].stoop || 0, sway: 1, run: 0, sit: p.sit || 0, sip: 0, tilt: p.tilt || 0, scale: 1, seed: i * 1.37 + 2 } }; });
  const J = P.find(p => p.juggle), balls = []; if (J) for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(ball(.05, [0xe0332e, 0xf2b01e, 0x2f7fd0, 0xf4ece0][i]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45 })); m.castShadow = true; balls.push(m); G.add(m); }
  G.userData.tick = t => {
    c.begin(); for (const p of P) { const v = p.v || 0, a = p.yaw * RAD, x = p.at[0] + Math.sin(a) * v * t, z = p.at[1] - Math.cos(a) * v * t, s = p.s0, T = t + p.i * 3.1, to = p.see; s.t = T; s.v = v; s.go = v > .1 ? 1 : 0; s.run = v > 2.1 ? 1 : 0; s.ph = (p.i * .37 + v * t / stride(v || 1, p.b.H, 1)) % 1; s.L = arm(p.L, 'filmL', T, p.i); s.R = arm(p.R, 'filmR', T, p.i); s.lean = p.lean || 0; s.nod = p.nod || 0; s.twist = p.twist || 0; s.look = p.look || 0;
      if (to) { const q = typeof to === 'function' ? to(t) : to; let d = a - Math.atan2(q[0] - x, z - q[1]); d = Math.atan2(Math.sin(d), Math.cos(d)); s.look = Math.max(-1.1, Math.min(1.1, d)) * .85; s.twist += s.look * .25; }
      solve(p.b, s, c.bonesOf(p.i)); c.place(p.i, x, p.y ?? .12, z, a, p.scale || 1, p.wide || 1, p.b.layer); c.add(c.main, p.b.lods[0], p.i); c.add(c.dark, p.b.lods[1], p.i); for (const h of p.has || []) if (c.items[h]) { c.add(c.main, c.items[h], p.i); c.add(c.dark, c.items[h], p.i); } }
    c.end(); balls.forEach((m, i) => { const u = (t * 1.15 + i / 4) % 1, k = Math.floor(t * 1.15 + i / 4) % 2 ? 1 : -1, a = J.yaw * RAD, side = k * (-.3 + .6 * u), up = 1.35 + 5.6 * u * (1 - u) * .95; m.position.set(J.at[0] + Math.cos(a) * side + Math.sin(a) * .38, (J.y ?? .12) + up, J.at[1] + Math.sin(a) * side - Math.cos(a) * .38); });
  };
  G.userData.tick(0); return G;
}
/** Gulls on the wing: [[x, y, z, heading in degrees, metres a second, bank], ...], where each is at the start of the shot. */
export function gulls(L, list) {
  const G = new THREE.Group(); if (!gull) return G; const it = list.map((q, i) => ({ phase: i * 1.7, state: { fly: 1, chip: 0 }, scale: 1.05 })), k = new Copies(G, gull, list.length);
  G.userData.tick = t => { list.forEach(([x, y, z, a, v = 8, b = 0], i) => { const o = it[i], w = a * RAD + b * t * .5; o.x = x + Math.sin(w) * v * t; o.z = z - Math.cos(w) * v * t; o.y = y + Math.sin(t * 1.3 + i * 2) * .25; o.yaw = w; o.roll = -b * .8 + Math.sin(t * 1.1 + i) * .08; }); k.set(it); k.pose(t, true); }; G.userData.tick(0); return G;
}
