// The mixing desk: a few steady beds, a dozen things that move, short knocks, and the echo of the street. Works live or offline, so tools/sound.mjs hears what the rider hears.
import { clamp, damp } from '../data.js';
import { PACE } from './cook.js';
const bufs = new Map();
/** Cooked numbers as a buffer the browser can play. Echoes must match the speaker's own rate. */
function buffer(bank, name, rate) { const q = bank[name]; if (!q) return null; const k = name + (q.room ? rate : ''); let b = bufs.get(k); if (b) return b; let { sr, ch } = q; if (q.room && sr !== rate) { ch = ch.map(d => Float32Array.from({ length: d.length * rate / sr | 0 }, (_, i) => { const x = i * sr / rate, j = x | 0; return d[j] + ((d[j + 1] || 0) - d[j]) * (x - j); })); sr = rate; } b = new AudioBuffer({ length: ch[0].length, numberOfChannels: ch.length, sampleRate: sr }); ch.forEach((d, i) => b.copyToChannel(d, i)); bufs.set(k, b); if (!q.room) q.ch = null; /* the browser has its own copy now */ return b; }
/** Hands the sounds to the browser one at a time beforehand, so that the first turn of the pedals does not pay for them all. */
export async function pour(bank, rest) { for (const k of Object.keys(bank)) { buffer(bank, k, 48000); await rest(); } return bank; }

export class Mixer {
  constructor(c, bank, vol = .8, only = null) {
    this.c = c; this.only = only; /* a pattern: hear some sounds alone, for tools/sound.mjs */ this.bank = bank; this.beds = {}; this.live = 0; const G = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    this.out = G(vol, c.destination); const lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 4; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12; const trim = G(.62, this.out); lim.connect(trim); // the limiter adds its own make-up gain; trim takes it off again
    this.town = G(0, lim); this.ui = G(1, lim); this.dry = G(1, this.town); this.bike = G(1, this.town);
    // echo: two slaps from the walls either side, then the tail of whichever room fits: a street, a square, a railway arch
    const send = this.verb = G(1), low = c.createBiquadFilter(); low.type = 'highpass'; low.frequency.value = 140; send.connect(low); this.rooms = {}; for (const k of ['street', 'square', 'arch']) { const v = c.createConvolver(), b = buffer(bank, k, c.sampleRate); if (!b) continue; v.buffer = b; const g = this.rooms[k] = G(0, this.town); low.connect(v).connect(g); }
    this.slap = [-.8, .8].map(p => { const d = c.createDelay(.4), f = c.createBiquadFilter(), g = G(0), s = c.createStereoPanner(); d.delayTime.value = .04; f.type = 'lowpass'; f.frequency.value = 2400; s.pan.value = p; low.connect(d).connect(f).connect(g).connect(s).connect(this.town); return { d: d.delayTime, g: g.gain }; }); this.selfVerb = G(.05, send); this.bike.connect(this.selfVerb);
    this.voices = Array.from({ length: 12 }, () => new Voice(this)); this.tower = new Channel(this); this.kirk = new Channel(this);
  }
  get now() { return this.c.currentTime; }
  /** Glide a control to a value; tiny changes are not worth a message to the audio thread. */
  to(p, v, tau = .08) { const l = p.was; if (l !== undefined && Math.abs(v - l) <= Math.abs(l) * .012 + 1e-5) return; p.was = v; p.setTargetAtTime(v, this.c.currentTime, tau); }
  /** A bed that is always running, usually at nothing. */
  bed(name, bus = this.town) { const h = this.beds[name]; if (h) return h; const b = buffer(this.bank, name, this.c.sampleRate); if (!b) return null; const c = this.c, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), p = c.createStereoPanner(); s.buffer = b; s.loop = true; g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 16000; f.Q.value = .3; s.connect(f).connect(g).connect(p).connect(bus); s.start(0, b.duration * .37); return this.beds[name] = { g: g.gain, f: f.frequency, r: s.playbackRate, p: p.pan }; }
  set(name, gain, rate = 1, low = 16000, bus, pan = 0, tau = .1) { if (this.only && !this.only.test(name)) gain = 0; if (gain < 1e-4 && !this.beds[name]) return; const b = this.bed(name, bus); if (!b) return; this.to(b.g, gain, tau); if (gain < 1e-4) return; this.to(b.r, rate, .06); this.to(b.f, low, tau); this.to(b.p, pan, tau); }
  /** Beds laid out in metres: fades between the two versions made for the speeds either side. */
  paced(name, gain, v, low, bus) { const P = PACE[name]; let k = 0; while (k < P.length - 2 && v > P[k + 1]) k++; const u = clamp(Math.log(Math.max(v, .4) / P[k]) / Math.log(P[k + 1] / P[k]), 0, 1); P.forEach((s, i) => { const w = i === k ? Math.cos(u * 1.571) : i === k + 1 ? Math.sin(u * 1.571) : 0; this.set(name + s, gain * w, clamp(v / s, .12, 1.9), low, bus); }); }
  /** One short sound. o: gain, rate, low, pan, send, at (seconds from now), bus. */
  shot(name, { gain = .3, rate = 1, low = 0, pan = 0, send = .2, at = 0, bus = this.dry } = {}) {
    if (this.live > 40 || gain < .0015 || (this.only && !this.only.test(name))) return; const b = buffer(this.bank, name, this.c.sampleRate); if (!b) return; const c = this.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; let n = s; if (low) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = low; f.Q.value = .3; n = n.connect(f); } n.connect(g); n = g; if (pan) { const p = c.createStereoPanner(); p.pan.value = pan; n = n.connect(p); } n.connect(bus); if (send) { const e = c.createGain(); e.gain.value = send; g.connect(e).connect(this.verb); }
    const soon = at < 1; if (soon) this.live++; /* strokes of the hour wait their turn without silencing the street */ s.onended = () => { if (soon) this.live--; g.disconnect(); }; s.start(c.currentTime + at);
  }
  /** A plain made tone, for the dock and the menus. */
  ping(f, t, v, type = 'sine', at = 0) { const c = this.c, o = c.createOscillator(), g = c.createGain(), n = c.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .004); g.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(g).connect(this.ui); o.start(n); o.stop(n + t + .05); }
}
/** Something with a place in the street: loudness, dullness, left and right, and how much of it comes back off the walls.
 *  Left and right as a head hears them: the far ear hears it up to .65 ms later and duller, but deep notes are nearly as loud on both sides. */
class Channel {
  constructor(m) { const c = m.c; this.m = m; this.in = c.createGain(); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 9000; this.lp.Q.value = .3; this.wet = c.createGain(); this.wet.gain.value = .2; this.in.gain.value = 0; this.in.connect(this.lp); this.lp.connect(this.wet).connect(m.verb); const both = c.createChannelMerger(2); both.connect(m.dry); this.ear = [0, 1].map(i => { const d = c.createDelay(.002), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'highshelf'; f.frequency.value = 900; g.gain.value = .75; this.lp.connect(d).connect(f).connect(g); g.connect(both, 0, i); return { t: d.delayTime, f: f.gain, g: g.gain }; }); }
  place(gain, low, pan, wet) { const m = this.m; m.to(this.in.gain, gain, .07); m.to(this.lp.frequency, low, .1); m.to(this.wet.gain, wet, .15); this.ear.forEach((e, i) => { const s = i ? pan : -pan; m.to(e.t, .0007 - .00033 * s, .08); m.to(e.f, s < 0 ? 15 * s : 2 * s, .08); m.to(e.g, .75 * (1 + .3 * s), .06); }); }
}
/** A channel with a motor in it: an engine at tick-over, the same engine at work, and the noise of its tyres. */
class Voice extends Channel {
  constructor(m) { super(m); const c = m.c; [this.eg, this.hg, this.rg] = [0, 1, 2].map(() => { const g = c.createGain(); g.gain.value = 0; g.connect(this.in); return g; }); this.item = null; this.free = 0; }
  play(name, into) { if (this.m.only && !this.m.only.test(name)) return null; const b = buffer(this.m.bank, name, this.m.c.sampleRate); if (!b) return null; const s = this.m.c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(into); s.start(0, b.duration * ((this.k = (this.k || 0) + .381) % 1)); return s; }
  take(item) { this.hush(); this.item = item; for (const p of [this.in.gain, this.eg.gain, this.hg.gain, this.rg.gain]) { p.cancelScheduledValues(0); p.value = 0; p.was = 0; } this.fresh = 1; if (item.loop) this.e = this.play(item.loop, this.eg); if (item.car && this.m.bank[item.loop + 'Run']) this.h = this.play(item.loop + 'Run', this.hg); if (item.roll) this.r = this.play('asphalt', this.rg); }
  hush() { for (const s of [this.e, this.h, this.r]) if (s) { s.stop(); s.disconnect(); } this.e = this.h = this.r = null; this.item = null; }
  drop() { if (!this.item) return; this.item = null; this.m.to(this.in.gain, 0, .05); this.free = this.m.now + .3; }
}
export { damp };
