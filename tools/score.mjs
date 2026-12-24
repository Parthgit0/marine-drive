// What tools/score.py needs to know about the film: the cut, where every source of sound stands in the picture, and the game's own cooked sounds.
//   node tools/score.mjs <folder>      writes <folder>/film.json and <folder>/<sound>.f32 (channels one after the other)
import fs from 'node:fs'; import path from 'node:path';
import * as THREE from 'three';
import { SHOTS, BEAT, LENGTH } from '../src/film/shots/index.js';
import { Eye } from '../src/film/camera.js';
import { Ride } from '../src/film/track.js';
import { RECIPES } from '../src/sound/cook.js';
const dir = process.argv[2]; fs.mkdirSync(dir, { recursive: true });
const TOWER = [246, 55, 806], c = (x0, z0, a, b, d, e) => (s, o, y = 1.6) => [x0 + a * s + b * o, y, z0 + d * s + e * o]; // the same road measures as in the shots: s along, o across
const cheap = c(2334.9, -685.7, .967, .26, .257, -.966), wor = c(2934.3, -1572.9, .998, .06, .058, -.998), bro = c(3228.5, -1436.8, .937, .35, .35, -.937), spi = c(3510.2, -1225, .998, .06, -.06, -.998), mall = c(-90, 185, -.844, .536, .536, .844), brd = c(3605.6, 395, .391, .92, -.92, .391), soho = c(-350, -497, .857, .515, -.515, .857);
/** Who makes a noise in each shot, and where: a place, or a place that moves with time. 'lead' and the cues (cue0, cue1 ...) are added by themselves. */
const WHERE = {
  opening: { tower: TOWER, seller: [437.4, 1.6, -297.6], dock: [440.7, .8, -306.4], street: [452, 3, -285] },
  wheelie: { performer: [343, 1.7, -404], crowdL: [322, 1.6, -428], crowdR: [352, 1.6, -384], church: [300, 20, -370] },
  westminster: { tower: TOWER, visitor: [205, 1.6, 790] },
  bridge: { walker: [465, 1.6, 806.5], gulls: [440, 9, 825], tower: TOWER },
  trafalgar: { birds: [5, 1, -24.5], birds2: [6.6, 1, -20], warden: [-3, 1.7, -24], fountain: [-22, 1, -20] },
  stpauls: { bells: [2020, 45, -650] },
  cheapside: { phone: t => cheap(16 - 1.3 * t, 5.6), heels: t => cheap(20 - 1.5 * t, 6), beeps: cheap(34, -5.5, 2.5), bow: [2500, 40, -660] },
  worship: { barista: wor(43, 5.8), steam: wor(44, 7.5) },
  broadgate: { one: bro(24, 5.6), two: bro(25.2, 5.0), cab: bro(26, -2.4, .7) },
  spitalfields: { trader: spi(27, -5), market: spi(36, -8), left: spi(33, 8), church: [3790, 40, -1243] },
  mall: { drums: mall(1010, -20, 2), hooves: t => mall(790 - 2 * t, -9, .3) },
  towerair: { boat: [3790, 4, 330], river: [3800, 0, 300], bridge: [3660, 12, 250] },
  towerride: { cab: t => brd(95 + 6.4 * t, .1, 1.3), road: brd(90, 2.4, .7) },
  lanterns: { waiter: [-269, 1.6, -345], wokL: [-274, 2, -354], wokR: [-256, 2, -352], fan: [-279, 4, -368] },
  eye: { sax: [560, 1.5, 470], river: [430, 0, 560], wheel: [470, 60, 610] },
  piccadilly: { steps: [-456, .5, -199], bus: [-473, 1, -200], crowd: [-442, 1.6, -205] },
  soho: { pub: soho(42, 6), brollyL: soho(43.5, 4.6), brollyR: soho(44.2, 5.0) },
  lift: { tower: TOWER, crowd: [-350, 1.6, -215], fox: [-361, .4, -231] },
};
/** Left to right (-1..1), metres away, and how far in front (1) or behind (-1). */
function heard(cam, p) { const v = new THREE.Vector3(...p).sub(cam.position), d = v.length() || 1, r = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); v.divideScalar(d); return [+v.dot(r).toFixed(3), +d.toFixed(1), +v.dot(f).toFixed(2)]; }
const out = q => (v, lean) => { const co = Math.cos(q.yaw), s = Math.sin(q.yaw), l = lean ? q.lean : 0, rx = v[0] * Math.cos(l) + v[1] * Math.sin(l), uy = v[1] * Math.cos(l) - v[0] * Math.sin(l); return [q.x + co * rx + s * v[2], q.y + uy, q.z + s * rx - co * v[2]]; }; // as in lead.js, which needs a browser
const shots = SHOTS.map(s => {
  const L = s.lead || {}, ride = L.ride && new Ride(L.ride.pts, L.ride.speed, null, L.ride), walk = L.walk && new Ride(L.walk.pts, L.walk.speed, null, L.walk), who = t => { const q = walk && t < (L.from || 0) ? walk.at(t) : ride ? ride.at(t - (walk ? L.from || 0 : 0), L.ride.side || 0) : { x: 0, y: 0, z: 0, yaw: 0, lean: 0, v: 0 }; q.out = out(q); return q; };
  const eye = new Eye({ ends: [1, 1], ...s.cam }, who), cam = new THREE.PerspectiveCamera(), W = { ...(WHERE[s.id] || {}) }; if (ride) W.lead = t => { const q = who(t); return [q.x, 1.2, q.z]; }; for (const [i, q] of (s.cues || []).entries()) { const P = q.pts ? q : q.walk; if (!P) { if (q.at) W['cue' + i] = () => [q.at[0], 1.4, q.at[1]]; continue; } const r = new Ride(P.pts, P.speed, null, { start: P.start || 0, flat: 3 }); W['cue' + i] = t => { const p = r.at(t); return [p.x, 1, p.z]; }; }
  const len = s.beats * BEAT, STEP = .05, src = Object.fromEntries(Object.keys(W).map(k => [k, []])), v = []; for (let t = 0; t <= len + 1e-6; t += STEP) { eye.at(t, cam); for (const k in W) src[k].push(heard(cam, typeof W[k] === 'function' ? W[k](t) : W[k])); v.push(+(who(t).v || 0).toFixed(2)); }
  return { id: s.id, at: s.at, len, beats: s.beats, kinds: (s.cues || []).map(q => q.kind), src, v };
});
const NEED = 'setts7 paving7 hub3 hub6 gear bell knock wind hum rain brolly river fountain diesel dieselRun bus busRun airbrake train crowd pub step0 step1 step2 clink0 clink1 clink2 laugh pips wings gull0 gull1 gull2 coo0 chain asphalt spray street square arch'.split(' '), sounds = {};
for (const k of NEED) { if (!RECIPES[k]) { console.error('no recipe ' + k); continue; } const g = RECIPES[k](); let q; do q = g.next(); while (!q.done); const { sr, ch } = q.value; sounds[k] = { sr, ch: ch.length, loop: !!q.value.loop }; fs.writeFileSync(path.join(dir, k + '.f32'), Buffer.concat(ch.map(d => Buffer.from(d.buffer, d.byteOffset, d.byteLength)))); }
fs.writeFileSync(path.join(dir, 'film.json'), JSON.stringify({ beat: BEAT, len: LENGTH, shots, sounds, step: .05 }));
