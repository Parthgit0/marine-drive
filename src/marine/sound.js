// London's ears, moved to the sea: the same engines and doppler, waves on the left, and horns, because this is Mumbai.
import { Sound } from '../audio.js'; import { Ears } from '../sound/ears.js'; import { Mixer } from '../sound/mixer.js'; import * as R from './route.js';
class Bay extends Ears {
  look(...a) { super.look(...a); const q = R.locate(this.x, this.z, {}), p = R.at(q.s, R.EDGE.sea); Object.assign(this.now, { river: Math.max(4, q.o - R.EDGE.sea), riverO: p }); }
  weather(...a) { super.weather(...a); const w = .5 + .5 * Math.sin(this.t * .8); this.m.set('river', .16 + .14 * w * w, .55, 1500 + 2200 * w, this.m.town, -.45, .3); }
  events(dt, B, ...r) { super.events(dt, B, ...r); for (const v of this.w.traffic.v) if (v.honk) { const d = Math.hypot(v.x - this.x, v.z - this.z); if (d < 60 && (v.quiet || 0) < this.t) { this.toot(v, v.honk > 1); v.quiet = this.t + 2.5; } v.honk = 0; } for (const h of this.w.sea.hits.splice(0)) this.once('splash', h.x, h.z, { gain: .3 * h.k, ref: 8, far: 80, rate: .42 + .2 * this.dice(), send: .2 }); if (this.due('honk', .9, 3.6)) { const L = this.w.traffic.v.filter(v => Math.hypot(v.x - this.x, v.z - this.z) < 85); if (L.length) this.toot(L[Math.floor(this.dice() * L.length)], this.dice() < .5); } }
  toot(v, twice) { for (const at of twice ? [0, .22] : [0]) this.once('horn', v.x, v.z, { gain: .2, ref: 7, far: 95, rate: (v.t === 3 ? .62 : v.t === 2 ? 1.5 : 1) * (.88 + v.hue * .3), at, send: .3 }); }
}
export class BaySound extends Sound { splash(v) { this.m?.shot('splash', { gain: v, rate: .7, bus: this.m.bike, send: .1 }); } async attach(w) { this.world = w; this.loading = false; } open(c) { this.m = new Mixer(c, this.bank, this.vol, this.only); this.ears = new Bay(this.m, this.world); } }
