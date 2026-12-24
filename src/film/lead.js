// The lead rider, behind a small adapter: the film says where the lead is and what they do; whoever plays the part (Hero in src/hero.js, or the stand-in below) only has to look right.
import * as THREE from 'three';
import { clamp, hash } from '../data.js';
import { model } from '../world.js';
import { single } from '../kit.js';
import { Ride, track, smooth, ramp } from './track.js';

/** Where the lead is at any time of the shot, from the shot's `lead`: { ride: { pts, speed, start, side }, from, walk: { pts, speed }, bike: [[t, [x, z, yaw degrees]], ...], acts: [[t, 'action'], ...], wheelie: [[t, degrees], ...], look } */
export class Part {
  constructor(o, height, star) { this.o = o; this.star = star && o.hero ? star : null; this.height = height; const R = r => new Ride(r.pts, r.speed, height, r); if (o.ride) this.ride = R(o.ride); if (o.walk) this.walk = R(o.walk); this.tip = track(o.wheelie ?? 0); this.from = o.from ?? 0; this.acts = o.acts || [[0, 'ride']]; this.bikeAt = o.bike ? track(o.bike.map(([t, p]) => [t, p])) : null; }
  act(t) { let i = 0; while (i + 1 < this.acts.length && this.acts[i + 1][0] <= t) i++; const [a, name, more] = this.acts[i]; return { name, k: t - a, len: (this.acts[i + 1]?.[0] ?? 99) - a, prev: this.acts[i - 1]?.[1], ...(more || {}) }; }
  /** Nia's own film actions: hero: [[t, 'hire', { rate, k0, dock: [x, z, yaw degrees], ... }], ...]. */
  play(t) { const L = this.o.hero; let i = 0; while (i + 1 < L.length && L[i + 1][0] <= t) i++; const [a, name, m = {}] = L[i], d = m.dock || this.o.dock, o = { ...this.o.how, ...m, frame: { x: d[0], z: d[1], yaw: d[2] * Math.PI / 180 } }, k = (t - a) * (m.rate ?? 1) + (m.k0 ?? 0), w = this.star.where(name, k, o), foot = name === 'hire', q = { ...w, bump: 0, pedal: 1, act: { name }, riding: !foot, t, s: w.roll * .31, star: { name, k, o } }; if (foot) { q.x = w.hx; q.z = w.hz; } q.y = this.height(q.x, q.z); return outOf(q); }
  at(t) {
    if (this.star) return this.play(t);
    const A = this.act(t), riding = !this.walk || t >= this.from, q = riding ? this.ride.at(t - (this.walk ? this.from : 0), this.o.ride.side || 0) : this.walk.at(t), p = this.tip(t) * Math.PI / 180; q.pitch = p; q.act = A; q.riding = riding; q.t = t; q.roll = q.s / .31; q.pedal = this.o.coast ? track(this.o.coast)(t) : 1; q.crank = q.s * .62 * 1.05;
    if (!riding) { q.lean = 0; if (this.bikeAt) { const [x, z, a] = this.bikeAt(t); q.bike = { x, z, yaw: a * Math.PI / 180, y: q.y }; } }
    return outOf(q);
  }
}
/** Points given as [right, up, ahead] of the bike. */
function outOf(q) { q.out = (v, lean) => { const c = Math.cos(q.yaw), s = Math.sin(q.yaw), l = lean ? q.lean : 0, rx = v[0] * Math.cos(l) + v[1] * Math.sin(l), uy = v[1] * Math.cos(l) - v[0] * Math.sin(l); let y = uy, a = v[2]; if (lean && q.pitch) { const zz = a + .55, yy = y - .33; a = zz * Math.cos(q.pitch) - yy * Math.sin(q.pitch) - .55; y = yy * Math.cos(q.pitch) + zz * Math.sin(q.pitch) + .33; } return [q.x + c * rx + s * a, q.y + y, q.z + s * rx - c * a]; }; return q; }

/** A wheelie turns the bike about its back axle. */
function seat(o, q) { const p = q.pitch || 0, c = Math.cos(p), s = Math.sin(p), a = -.55 + .55 * c + .33 * s, y = .33 - .33 * c + .55 * s, f = [Math.sin(q.yaw), -Math.cos(q.yaw)]; o.rotation.order = 'YXZ'; o.position.set(q.x + f[0] * a, q.y + y + (q.bump || 0), q.z + f[1] * a); o.rotation.set(p, -q.yaw, -q.lean || 0); o.updateMatrixWorld(true); }

/** The stand-in: a walker from the crowd and a hire bike rider. */
class StandIn {
  async load(scene) { const get = async id => { const c = await model(id, 0, false); const o = single(c); o.visible = false; scene.add(o); return o; }; this.foot = await get('ped_young'); this.up = await get('hire_cyclist'); this.bike = await get('boris_bike'); for (const o of [this.foot, this.up, this.bike]) for (const m of o.meshes) if (m.material.name === 'tint') { m.material = m.material.clone(); m.material.onBeforeCompile = () => {}; m.material.customProgramCacheKey = () => 'lead'; m.material.color.set(0x2c6b57); } }
  set(q, t) { this.foot.visible = !q.riding; this.bike.visible = !q.riding; this.up.visible = q.riding; if (q.riding) { seat(this.up, q); this.up.tick(t, { roll: q.roll, crank: q.crank, steer: q.steer, speed: q.v }); } else { seat(this.foot, { ...q, pitch: 0 }); this.foot.tick(t, { phase: q.s * 4.4, go: clamp(q.v, 0, 1) }); if (q.bike) { seat(this.bike, q.bike); this.bike.tick(t, { roll: 0, crank: 0, steer: 0 }); } } }
  hide() { this.foot.visible = this.up.visible = this.bike.visible = false; }
}

/** Nia, the Hero of src/hero.js, on a hire bike of her own. Only her public calls are used: load, play, update, put, ACTS. */
export const SEAT = { y: -.22, z: .12, lean: -.12, out: 1.2, pole: -.5, back: .2 }; // how she sits when we look through her eyes
class Star {
  constructor(M) { this.M = M; }
  async load(scene) { const h = this.h = new this.M.Hero(scene); await h.load('film'); this.root = h.root; this.bike = single(await model('boris_bike', 0, false)); scene.add(this.bike); this.at = new THREE.Object3D(); }
  /** Where an action has her and her bike, without touching anything drawn: so the camera and the traffic know it for any moment. */
  where(name, k, o) { const f = o.frame, r = this.M.ACTS[name](clamp(k, 0, this.M.LENGTH[name]), o), b = r.bike, c = Math.cos(f.yaw), s = Math.sin(f.yaw), out = p => [f.x + c * p.x - s * p.z, f.z + s * p.x + c * p.z], [x, z] = out(b), [hx, hz] = out(r.pose.hip); return { x, z, hx, hz, yaw: f.yaw - (b.yaw || 0), lean: -(b.lean || 0), steer: b.steer || 0, pitch: 0, crank: b.crank || 0, roll: b.roll || 0, v: b.v || 0 }; }
  set(q, t, cam) {
    const h = this.h, a = q.star; for (const m of this.mine || []) m.visible = false; h.show(true); this.bike.visible = true;
    if (a) { const f = { ...a.o.frame, y: q.y }, c = Math.cos(f.yaw), s = Math.sin(f.yaw), dx = cam.x - f.x, dz = cam.z - f.z; h.put(this.bike, h.play(a.name, a.k, { ...a.o, frame: f, eye: a.o.eye === false ? undefined : [dx * c + dz * s, cam.y - f.y, dz * c - dx * s] })); this.last = null; return; }
    seat(this.at, q); seat(this.bike, q); this.bike.tick(t, { roll: q.roll, crank: q.crank, steer: q.steer, speed: q.v, brake: 0 }); const b = { root: this.at, v: q.v, crank: q.crank, effort: q.pedal * .8, steer: q.steer / 1.15, lean: q.lean, look: q.act.look || 0, bump: q.bump || 0 }; if (this.last == null || t < this.last) { this.last = t; h.v0 = undefined; h.t = 0; for (let i = 0; i < 60; i++) h.update(1 / 30, b); } else { h.update(t - this.last, b); this.last = t; }
  }
  /** Through her eyes: her own sleeves, hands and knees on the bars. The rest of her stays away from the lens, and she sits a little further back than she does for others, so that her hands come into the picture. */
  see(q, t) {
    const h = this.h, A = this.M.see; if (!A) return false; q = { ...q, steer: q.steer * .6 }; h.show(false); if (!this.mine) this.mine = h.L.film.slice(0, 1).map(m => { const g = m.geometry, S = g.attributes.skinIndex, W = g.attributes.skinWeight; if (!g.index || !S) return null; const ok = i => { let a = 0, b = 0; for (let k = 0; k < 4; k++) { const x = W.getComponent(i, k); b += x; if (A.keep.has(S.getComponent(i, k))) a += x; } return a > .5 * b; }, I = g.index.array, out = []; for (let i = 0; i < I.length; i += 3) if (ok(I[i]) && ok(I[i + 1]) && ok(I[i + 2])) out.push(I[i], I[i + 1], I[i + 2]); if (!out.length) return null; const n = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(out); const o = new THREE.SkinnedMesh(n, m.material); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; this.root.add(o); o.bind(h.skel, new THREE.Matrix4()); return o; }).filter(Boolean);
    for (const m of this.mine) m.visible = true; this.root.visible = true; this.bike.visible = true; seat(this.at, q); seat(this.bike, q); this.bike.tick(t, { roll: q.roll, crank: q.crank, steer: q.steer, speed: q.v, brake: 0 }); this.root.position.copy(this.at.position); this.root.quaternion.copy(this.at.quaternion); const P = A.ride({ t, v: q.v, crank: q.crank, effort: q.pedal * .6, steer: q.steer, lean: q.lean, bump: 0, bell: ramp(t, ...(q.ring || [1e8, 1e9])) }); const V = SEAT; P.hip.y += V.y; P.hip.z += V.z; P.chest.setFromEuler(new THREE.Euler(V.lean, 0, 0, 'YXZ')); for (const k of ['handL', 'handR']) { const m = k === 'handL' ? -1 : 1; P[k].pole.set(m * V.out, V.pole, V.back); } A.solve(h.body, P); this.last = null; return true;
  }
  hide() { for (const m of this.mine || []) m.visible = false; this.h.show(false); this.bike.visible = false; this.last = null; }
}

export async function cast(L) { // the real lead when there is one
  let H = null; if (!/[?&]standin/.test(location.search)) try { const r = await fetch('./src/hero.js', { method: 'HEAD' }); if (r.ok) H = await import(/* @vite-ignore */ new URL('./src/hero.js', document.baseURI).href); if (H) { H = { ...H }; try { const u = n => new URL('./src/hero/' + n, document.baseURI).href, [a, r] = await Promise.all([import(/* @vite-ignore */ u('acts.js')), import(/* @vite-ignore */ u('rig.js'))]); H.see = { ride: a.ride, solve: a.solve, keep: new Set(r.BONES.map((b, i) => /^(clav|arm|elbow|fore|twist|hand|thumb|index|middle|ring|little|knee|thigh|shin|foot|toe)/.test(b[0]) ? i : -1)) }; } catch (e) { console.warn('her own hands are not there: ' + e.message); } } } catch (e) { console.warn('no hero yet: ' + e.message); }
  const lead = H ? new Star(H) : new StandIn(); lead.star = !!H; await lead.load(L.scene, L); lead.hide(); return lead;
}

/** Hands on the bars, from the game's own bike. The rest of that bike hides when the lead is seen from outside, but its lamp stays: a light that comes and goes would rebuild every shader. */
export class Bars {
  constructor(L) { this.b = L.bike; this.L = L; }
  show(on) { if (this.on === on) return; this.on = on; this.b.root.traverse(o => { if (o.isMesh) o.layers.mask = on ? 1 : 0; }); if (!on) this.b.hero?.show(false); if (on) { this.b.setView(0); this.b.rider(true); } }
  set(q, on, t) { const b = this.b, n = drum(q.s, q.v); this.show(on); b.pos.set(q.x, 0, q.z); b.y = q.y + n * .6; b.yaw = b.camYaw = q.yaw; b.v = q.v; b.lean = q.lean; b.steer = q.steer / 1.15; b.pitch = q.pitch || 0; b.crank = q.crank; b.roll = q.roll; b.bob = q.s; b.slip = b.skid = b.stand = b.bump = 0; b.air = 0; b.pose(0); if (b.pitch) { const o = b.root, p = q.pitch, f = b.fwd(), a = -.55 + .55 * Math.cos(p) + .33 * Math.sin(p); o.position.x += f[0] * a; o.position.z += f[1] * a; o.position.y += .33 - .33 * Math.cos(p) + .55 * Math.sin(p); } b.root.updateMatrixWorld(true); }
  away() { this.show(false); const b = this.b; b.v = 0; b.pos.set(0, 0, 0); b.root.position.set(0, -60, 0); b.root.updateMatrixWorld(true); }
}
/** The small knocks of the road, by distance rather than time. */
export const drum = (s, v) => { const f = (s, k) => { const i = Math.floor(s), u = smooth(s - i); return (hash(i, k) * (1 - u) + hash(i + 1, k) * u) * 2 - 1; }; return (f(s * 1.7, 3) * .5 + f(s * 4.1, 4) * .3 + f(s * .6, 5) * .4) * .006 * clamp(v / 5, 0, 1.4); };
export { ramp };
