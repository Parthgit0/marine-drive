// The sound of the ride. Every sound is made in code (src/sound/cook.js), mixed in src/sound/mixer.js, and placed in the street by src/sound/ears.js. Silent until the first click or key.
import { cook } from './sound/cook.js'; import { Mixer, pour } from './sound/mixer.js'; import { Ears } from './sound/ears.js';
import { clamp } from './data.js';
const rest = () => new Promise(r => setTimeout(r)), idle = () => new Promise(r => (window.requestIdleCallback || setTimeout)(r));
/** Cooks on a second thread; where that is not allowed, in small bites on this one. */
const order = (bank, slow) => new Promise(done => { let w = null, over = false; const here = () => { if (over) return; over = true; w?.terminate(); slow().then(done); }; try { w = new Worker(new URL('./sound/kitchen.js', import.meta.url), { type: 'module' }); w.onerror = e => { e.preventDefault?.(); here(); }; w.onmessage = e => { if (over) return; if (e.data) bank[e.data[0]] = e.data[1]; else { over = true; w.terminate(); done(bank); } }; } catch { here(); } });
export class Sound {
  constructor() { this.vol = .8; this.bank = {}; this.world = {}; this.loading = true; this.cooked = order(this.bank, () => cook(this.bank, () => this.loading ? rest() : idle(), () => this.loading ? 6 : 3)).then(b => pour(b, () => this.loading ? rest() : idle())); addEventListener('visibilitychange', () => { if (this.c) document.hidden ? this.c.suspend() : this.c.resume(); }); }
  /** The town to listen to: { traffic, life, props, streets, sky, camera, gp, bp, bounds }. */
  async attach(world) { this.world = world; await Ears.survey(world, () => this.loading ? rest() : idle()); this.loading = false; }
  /** Browsers allow sound only after a click or a key. */
  start() { if (this.c) { if (this.c.state === 'suspended' && !document.hidden) this.c.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { this.c = new C({ sampleRate: 48000, latencyHint: 'interactive' }); } catch { this.c = new C(); } this.cooked.then(() => this.open(this.c)); }
  open(c) { this.m = new Mixer(c, this.bank, this.vol, this.only); this.ears = new Ears(this.m, this.world); this.age = 0; }
  /** For tools/sound.mjs: runs the real game against a tape instead of a speaker, one step at a time, and hands back the numbers. */
  async tape(sec, step, before, rate = 48000) { await this.cooked; const keep = [this.c, this.m, this.ears], o = new OfflineAudioContext(2, Math.round(sec * rate), rate), H = 1 / 30, Q = 128 / rate; this.c = o; this.taping = true; this.open(o); before?.(); const cost = []; let at = 0; for (let i = 1; i * H < sec; i++) { const q = Math.round(i * H / Q) * Q; o.suspend(q).then(() => { const t = performance.now(); this.spent = 0; step(H, at += H); cost.push(this.spent); o.resume(); }); } const b = await o.startRendering();[this.c, this.m, this.ears] = keep; this.taping = false; return { ch: [b.getChannelData(0), b.getChannelData(1)], cost, rate }; }
  ping(...a) { this.m?.ping(...a); }
  one(name, gain, o = {}) { this.m?.shot(name, { gain, bus: this.m.bike, ...o }); }
  bell() { this.one('bell', .34, { send: .35 }); }
  thud(v = .3) { this.m?.shot('knock', { gain: v * .9, bus: this.m.ui, send: 0 }); }
  /** The bike has news: a bump, a landing, a kerb, a gear. */
  event(e, v = 1) { if (e === 'bump') this.one('crash', clamp(v / 12, .15, .5)); if (e === 'land') { this.one('knock', .34); this.one('gear', .1, { rate: .8 }); } if (e === 'kerb') this.one('knock', clamp(.08 + v * .022, .1, .3), { rate: .9 + (v % 1) * .25 }); if (e === 'gear') this.one('gear', .075, { rate: .92 + (v % 3) * .06, send: .05 }); if (e === 'hop') this.one('gear', .06, { rate: .7 }); }
  chime() { this.ears?.chime(1); }
  found() { [523, 659, 784, 1047].forEach((f, i) => this.ping(f, .9, .05, 'triangle', i * .09)); }
  shutter() { this.m?.shot('gear', { gain: .3, rate: 1.7, bus: this.m.ui, send: 0 }); this.m?.shot('gear', { gain: .2, rate: 1.3, at: .07, bus: this.m.ui, send: 0 }); }
  /** Once a frame. The ears work at half speed: thirty times a second is as fast as anyone can tell. */
  update(dt, B, near, on, siren, wings, mode = 'ride') { if (!this.m) return; const t0 = performance.now(); this.gap = (this.gap || 0) + dt; if (this.gap > .025 || on !== this.on) { this.ears.update(this.gap, B, on, mode); this.gap = 0; } this.on = on; if (this.taping) { /* a tape is stopped and started by the clock below */ } else if (mode === 'pause') { if ((this.idle = (this.idle || 0) + dt) > 1 && this.c.state === 'running' && this.c.suspend.length === 0) this.c.suspend(); } else { this.idle = 0; if (this.c.state === 'suspended' && !document.hidden && this.c.resume && !this.taping) this.c.resume(); } this.spent = performance.now() - t0; }
  volume(v) { this.vol = v; if (this.m) this.m.to(this.m.out.gain, v, .05); }
}
