// Col du Faucon: a kilometre of mountain road, ridden with the London game's bike, rider, sky and light.
import './net.js';
import * as THREE from 'three';
import './style.css';
import { U, clamp, damp } from '../data.js';
import { noiseTexture } from '../textures.js';
import { Sky, Finish, TIMES } from '../sky.js';
import { L } from '../light/chunks.js';
import { sunMap, phone } from '../lean.js';
import { setNoise } from '../kit.js';
import { Bike } from '../bike.js';
import { Pace } from '../pace.js';
import * as R from './route.js';
import * as Land from './land.js';
import * as Things from './things.js';
import { plant } from './trees.js';
import { Road, legs } from './ride.js';
import { AlpineSound } from './sound.js';
import { Hud, clock } from './hud.js';

const canvas = document.getElementById('view'), root = document.getElementById('ui'), wait = () => new Promise(r => setTimeout(r));
const Q = [{ dpr: .8, ms: 0, ao: false, sh: 2048 }, { dpr: 1, ms: 4, ao: true, sh: 3072 }, { dpr: 1.5, ms: 4, ao: true, sh: 4096 }];
const KEY = 'alpine-stage-1', best = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
let renderer, scene, camera, finish, sky, bike, road, green, hud, sound, land, level = 2, time = 'noon', mode = 'load', prev = 0, frozen = false, now = 0;
const I = { go: false, brake: false, brakeHeld: 0, steer: 0, sprint: false, skid: false, hop: false, back: false, looking: false }, K = {}, touch = { go: null, steer: null, x: 0, y: 0, v: 0, up: 0 }, pace = new Pace(), q = {};
// the stage: 'wait' behind the start line, 'up', 'top' (turn round), 'down', 'done'
const run = { leg: 'wait', t: 0, s: 0 };

function quality(k) { level = k; const o = Q[k], d = Math.min(devicePixelRatio, o.dpr), w = innerWidth, h = innerHeight; renderer.setPixelRatio(d); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); finish.ao = o.ao; finish.level = k; finish.resize(Math.max(2, Math.round(w * d)), Math.max(2, Math.round(h * d)), o.ms); const s = sky.sun.shadow, sh = phone ? Math.min(2048, o.sh) : o.sh; if (s.mapSize.x !== sh || !s.map) { s.mapSize.set(sh, sh); s.map?.depthTexture?.dispose(); s.map?.dispose(); s.map = sunMap(sh); } sky.res = sh; }
function hour(k) { time = k; sky.set(k, 0); sky.fog = { morning: .000085, noon: .00006, golden: .0001, night: .00008 }[k]; scene.fog.density = sky.fog; L.lAir.value.x = 900; } // mountain air is clear, and the haze lies deep
function put(s, down = false) { const p = R.at(s), side = down ? -1.3 : 1.3; bike.place(p.x - p.dz * side, p.z + p.dx * side, Math.atan2(p.dx, -p.dz) + (down ? Math.PI : 0)); bike.hill = 0; bike.watts = 0; }
function restart() { Object.assign(run, { leg: 'wait', t: 0 }); bike.tank = 1; bike.blown = false; put(-14); hud.say('Ride through the arch', 'The clock starts at the line. Save some energy for the 12% ramp.', 6000); }
function start() { sound.start(); mode = 'ride'; hud.riding(true); restart(); canvas.focus(); }
function save(k) { const old = best[k], fresh = old == null || run.t < old; if (fresh) { best[k] = run.t; try { localStorage.setItem(KEY, JSON.stringify(best)); } catch { /* private window: it just is not kept */ } } return fresh ? (old == null ? 'Your first time here.' : `A new best, ${(old - run.t).toFixed(1)} s faster.`) : `Your best is ${clock(old)}.`; }
function stage(dt) {
  const s = R.locate(bike.pos.x, bike.pos.z, q).s, was = run.s, up = was < R.FINISH && s >= R.FINISH; run.s = s;
  if (run.leg === 'wait' && was < 0 && s >= 0) { run.leg = 'up'; run.t = 0; sound.ping(880, .5, .12); }
  else if (run.leg === 'up') { run.t += dt; if (up) { const text = save('up'); run.leg = 'top'; sound.found(); hud.say(`Summit in ${clock(run.t)}`, `${text} Press ${hud.touch ? 'Turn' : 'E'} to turn round for the descent.`, 9000); } }
  else if (run.leg === 'top' && was >= R.FINISH && s < R.FINISH) { run.leg = 'down'; run.t = 0; sound.ping(880, .5, .12); hud.say('Descent', 'Brake before the hairpins, not in them.', 3000); }
  else if (run.leg === 'down') { run.t += dt; if (was > 0 && s <= 0) { const text = save('down'); run.leg = 'done'; sound.found(); hud.say(`Down in ${clock(run.t)}`, `${text} Press ${hud.touch ? 'Restart' : 'R'} to climb again.`, 0); } }
}
const LEG = () => ({ wait: 'Before the start', up: `${Math.max(0, Math.round(R.FINISH - run.s))} m to the summit`, top: 'At the summit', down: `${Math.max(0, Math.round(run.s))} m to the line`, done: 'Finished' })[run.leg];

function act(k) {
  if (mode !== 'ride') return; if (k === 'hop') I.hop = true; if (k === 'view') bike.setView(bike.view ? 0 : 1); if (k === 'bell') { sound.bell(); bike.hero?.bell(); } if (k === 'restart') restart();
  if (k === 'turn' && Math.abs(bike.v) < 9) { const p = R.locate(bike.pos.x, bike.pos.z, {}), [fx, fz] = bike.fwd(), down = fx * p.dx + fz * p.dz > 0; put(p.s, down); }
  if (k === 'time') { const o = Object.keys(TIMES); hour(o[(o.indexOf(time) + 1) % o.length]); hud.say(TIMES[time].name, '', 1400); }
}
const CODE = { KeyW: 'go', ArrowUp: 'go', KeyS: 'brake', ArrowDown: 'brake', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', ShiftLeft: 'sprint', ShiftRight: 'sprint', KeyC: 'skid', KeyQ: 'back' }, TAP = { Space: 'hop', KeyB: 'bell', KeyV: 'view', KeyR: 'restart', KeyE: 'turn', KeyT: 'time' };
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || mode === 'load') return; if (mode === 'menu') { if (e.code === 'KeyW') start(); return; } const c = CODE[e.code]; if (c) { K[c] = true; if (e.code.startsWith('Arrow')) e.preventDefault(); } else if (e.code === 'Escape') { mode = 'menu'; hud.best(best); hud.riding(false); } else if (!e.repeat && TAP[e.code]) { act(TAP[e.code]); e.preventDefault(); } });
addEventListener('keyup', e => { const c = CODE[e.code]; if (c) K[c] = false; }); addEventListener('blur', () => { for (const k in K) K[k] = false; });
canvas.addEventListener('pointerdown', e => { sound?.start(); canvas.setPointerCapture(e.pointerId); if (e.pointerType === 'touch') { if (e.clientX > innerWidth / 2) { touch.go = e.pointerId; touch.y = e.clientY; } else { touch.steer = e.pointerId; touch.x = e.clientX; } } else { I.looking = true; touch.mx = e.clientX; touch.my = e.clientY; } });
canvas.addEventListener('pointermove', e => { if (e.pointerId === touch.steer) touch.v = clamp((e.clientX - touch.x) / 80, -1, 1); else if (e.pointerId === touch.go) touch.up = touch.y - e.clientY > 45; else if (I.looking && mode === 'ride') { bike.look += (e.clientX - touch.mx) * .0042; bike.camPitch = clamp(bike.camPitch - (e.clientY - touch.my) * .0034, -1, 1.1); touch.mx = e.clientX; touch.my = e.clientY; } });
const up = e => { if (e.pointerId === touch.steer) { touch.steer = null; touch.v = 0; } if (e.pointerId === touch.go) { touch.go = null; touch.up = false; } I.looking = false; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

/** One step of the world, without drawing it. */
function sim(dt) {
  now += dt; U.uTime.value = now; if (mode !== 'ride') return;
  I.go = !!K.go || touch.go !== null; I.brake = !!K.brake; I.brakeHeld = I.brake ? I.brakeHeld + dt : 0; I.sprint = !!K.sprint || !!touch.up; I.skid = !!K.skid; I.back = !!K.back; I.steer = clamp((K.right ? 1 : 0) - (K.left ? 1 : 0) + touch.v, -1, 1);
  bike.update(dt, I, (e, v) => sound.event(e, v)); I.hop = false; stage(dt);
}
/** The menu looks across the lower hairpin to the peaks. */
const MENU = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
const EYE = [R.at(478).x, R.at(478).z - 13], AIM = [R.HAIRPINS[0].x + 4, 24, 20], CLEAR = [0, 12, 26, 42, 60].map(d => { const l = Math.hypot(AIM[0] - EYE[0], AIM[2] - EYE[1]); return [EYE[0] + (AIM[0] - EYE[0]) * d / l, EYE[1] + (AIM[2] - EYE[1]) * d / l, 5 + d * .12]; }); // no trees where the menu looks out
function menuView() { const M = new THREE.Matrix4(); MENU.p.set(EYE[0], Land.height(...EYE) + 6.5, EYE[1]); MENU.q.setFromRotationMatrix(M.lookAt(MENU.p, new THREE.Vector3(...AIM), new THREE.Vector3(0, 1, 0))); }
function render(raw, dt) {
  if (mode === 'ride') { bike.camera(camera, dt, I); const g = Land.height(camera.position.x, camera.position.z) + .45; if (camera.position.y < g) camera.position.y = g; } else if (mode === 'menu') { camera.position.copy(MENU.p); camera.quaternion.copy(MENU.q); camera.rotateY(Math.sin(now * .07) * .05); camera.fov = 52; camera.updateProjectionMatrix(); }
  const c = camera.position, f = camera.getWorldDirection(new THREE.Vector3()), l = Math.hypot(f.x, f.z) || 1, y0 = Land.height(c.x, c.z); sky.follow({ x: c.x, z: c.z, y0 }, f.x / l, f.z / l, Math.min(13, Math.max(0, c.y - y0))); green.forest.update(c.x, c.z, false);
  if (mode === 'ride') hud.tick(bike, run.s, run.t, LEG()); sound.update(dt, bike, 99, mode === 'ride', 0, 0, mode === 'ride' ? 'ride' : 'pause');
  renderer.info.reset(); finish.render(scene, camera, sky.exposure);
  if (mode === 'ride' && !document.hidden) { const d = pace.frame(raw * 1000, level, true); if (d) quality(level + d); }
}
function tick(t) { requestAnimationFrame(tick); const raw = Math.min(.1, (t - prev) / 1000 || .016), dt = Math.min(.05, raw); prev = t; if (frozen) return; sim(dt); render(raw, dt); }

async function boot() {
  hud = new Hud(root, { start, act, hold(k, v) { K[k] = v; } }); const say = async (f, t) => { hud.progress(f, t); await wait(); };
  await say(.05, 'Waking the marmots'); renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.autoClear = false; renderer.info.autoReset = false;
  canvas.addEventListener('webglcontextlost', () => location.reload()); scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(66, innerWidth / innerHeight, .08, 9500); finish = new Finish(renderer); const noise = noiseTexture(); setNoise(noise); sky = new Sky(renderer, scene, noise);
  await say(.15, 'Raising the mountains'); land = Land.build(scene, noise); await say(.45, 'Laying the road'); const things = Things.build(scene);
  await say(.55, 'Planting the spruces'); green = await plant(scene, [Things.HUT_AT, ...CLEAR]); green.forest.bake(renderer); await say(.8, 'Pumping up the tyres');
  road = new Road(); road.trees = green.posts; bike = new Bike(scene, road); legs(bike, road); sound = new AlpineSound(); sound.attach({ posts: green.posts, camera, sky }); await bike.load(); bike.hero.helmet(true); bike.setView(1);
  quality(phone ? 1 : 2); pace.top = level; hour(time); put(-14); menuView(); addEventListener('resize', () => quality(level)); await say(.92, 'Looking at the weather'); camera.position.copy(MENU.p); camera.quaternion.copy(MENU.q); camera.updateMatrixWorld();
  window.ALP = { run, bike, road, sky, scene, camera, renderer, finish, green, land, things, R, Land, K, I, hud, act, put, hour, start, get mode() { return mode; }, set mode(v) { mode = v; }, hold(v) { frozen = v; }, get level() { return level; }, quality, step(sec, dt = 1 / 60, each) { for (let i = Math.round(sec / dt); i > 0; i--) { each?.(); sim(dt); bike.camera(camera, dt, I); } }, draw() { render(.016, .016); } };
  mode = 'menu'; hud.best(best); render(.016, .016); await say(1, 'Ready'); hud.menu.classList.remove('off'); prev = performance.now(); requestAnimationFrame(tick);
}
boot().catch(e => { console.error(e); root.innerHTML = '<div class="err"><h1>The mountain could not load</h1><p></p></div>'; root.querySelector('.err p').textContent = e.message; });
