// The town's sound kitchen with the town taken out: tyres, chain, wind, trees, birds, and bells a long way down the hill.
import { Sound } from '../audio.js';
import { Ears } from '../sound/ears.js'; import { Mixer } from '../sound/mixer.js';
import { clamp, damp } from '../data.js';
class Hills extends Ears {
  constructor(m, w) { super(m, w); this.near = 0; }
  look() { const n = this.now; Object.assign(n, { river: 1e9, riverO: null, rail: 1e9, under: 0, crowd: 0, brolly: 9, pub: 0, pubO: null, trees: 0, treeO: null }); let side = 0; for (const o of this.w.posts.near(this.x, this.z, 30)) { const dx = o[0] - this.x, dz = o[1] - this.z, d = Math.hypot(dx, dz); if (d < 34) { const k = 1 - d / 34; n.trees += k; side += (dx * this.rx + dz * this.rz) * k; if (d < 26) n.treeO = this.tree = { x: o[0], z: o[1] }; } } n.treeP = n.trees ? clamp(side / n.trees / 14, -.6, .6) : 0; }
  weather(dt, wet, night, up, B) { super.weather(dt, wet, night, up, B); this.m.set('hum', .012, .6, 300, this.m.town, 0, .5); this.near = damp(this.near, .035 + .03 * Math.sin(this.t * .21) * Math.sin(this.t * .087 + 1), 1, dt); this.m.set('leaves', Math.max(this.near, clamp(this.now.trees / 5, 0, 1) * .16), .85, 3800, this.m.town, this.now.treeP || 0, .5); }
  bells() { if (this.due('cow', 1.4, 7)) { const a = this.dice() * 6.28, far = 60 + this.dice() * 90; for (let i = 0; i < 1 + (this.dice() * 3 | 0); i++) this.once('church', this.x + Math.cos(a) * far, this.z + Math.sin(a) * far, { gain: .16, ref: 30, far: 260, rate: 2.7 + this.dice() * .9, at: i * (.28 + this.dice() * .3), send: .5, see: false }); } }
}
export class AlpineSound extends Sound {
  async attach(w) { this.world = w; this.loading = false; }
  open(c) { this.m = new Mixer(c, this.bank, this.vol, this.only); this.ears = new Hills(this.m, this.world); }
}
