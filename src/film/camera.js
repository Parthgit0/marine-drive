// The film camera: a crane, a helicopter and a pair of hands. Keys give place, target, lens and focus; any key may ride with the lead.
import * as THREE from 'three';
import { clamp, lerp } from '../data.js';
import { track, spline, drift } from './track.js';
export const FILM_H = 20.25; // height in mm of a 36 mm wide 16:9 negative
export const fovOf = mm => 2 * Math.atan(FILM_H / 2 / mm) * 180 / Math.PI;
const V = () => new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

/** keys: { t, p: [x, y, z], look: [x, y, z], mm, roll, focus (metres; left out: the target), on: 'lead' | 'bars' } . With `on`, p and look are [right, up, ahead] of the rider, who may lean ('bars') or not ('lead'). lk: 1 aims at the rider from a fixed place.
 *  log: heights change by ratio, so a fall from a kilometre feels even. hand: how shaky (0 a crane, 1 a person on foot). ends: slopes kept at start and finish. */
export class Eye {
  constructor(o, who) { this.o = o; this.who = who; const K = this.K = o.keys; this.T = K.map(k => k.t); const f = (n, d) => track(K.filter(k => k[n] !== undefined).length ? K.filter(k => k[n] !== undefined).map(k => [k.t, k[n]]) : [[0, d]], o.ends); this.mm = f('mm', 35); this.roll = f('roll', 0); this.hand = track(o.hand ?? .3); this.fk = K.some(k => k.focus !== undefined) ? f('focus', 10) : null; this.logF = 4; }
  spot(k, w, t) { const p = k[w]; if (!k.on && !(w === 'look' && k.lk)) return typeof p === 'function' ? p(t) : p; return this.who(t).out(p, k.on === 'bars'); }
  at(t, cam) {
    const { K, T, o } = this, n = K.length, lg = o.log, enc = p => lg ? [p[0], Math.log(Math.max(.05, p[1]) + this.logF), p[2]] : p, dec = p => lg ? [p[0], Math.exp(p[1]) - this.logF, p[2]] : p, P = dec(spline(T, i => enc(this.spot(K[i], 'p', t)), n, t, o.ends)), Q = spline(T, i => this.spot(K[i], 'look', t), n, t, o.ends), mm = this.mm(t);
    cam.position.set(...P); const q = V().set(...Q), d = cam.position.distanceTo(q); cam.up.copy(UP); cam.fov = fovOf(mm); const M = new THREE.Matrix4(), dir = q.clone().sub(cam.position).normalize(); if (Math.abs(dir.y) > .9995) { const a = track(o.heading ?? 0)(t); cam.up.set(Math.sin(a), 0, -Math.cos(a)); } M.lookAt(cam.position, q, cam.up); cam.quaternion.setFromRotationMatrix(M);
    let r = this.roll(t); if (o.bank) { const w = this.who(t); r += w.lean * o.bank * 180 / Math.PI; } const h = this.hand(t), a = h * .55 / Math.max(.7, mm / 35), e = new THREE.Euler(drift(t, 11) * a * Math.PI / 180, drift(t, 23) * a * 1.15 * Math.PI / 180, (drift(t, 37) * a * .5 - r) * Math.PI / 180, 'YXZ'); cam.quaternion.multiply(new THREE.Quaternion().setFromEuler(e)); const j = h * .022; cam.position.x += drift(t + 40, 51) * j; cam.position.y += drift(t + 40, 63) * j; cam.position.z += drift(t + 40, 77) * j;
    this.focus = this.fk ? this.fk(t) : d; cam.updateMatrixWorld(); return cam;
  }
}
