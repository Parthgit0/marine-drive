// Dresses the bare streets: works out what each one is made of, bakes the stones, paints the lines, sets the ironwork, and gives wet roads their mirror.
import * as THREE from 'three';
import { KERB, WATER } from '../ground.js';
import { Grid } from '../streets.js';
import { R, RoadMap, styles } from './map.js';
import { bakeStone } from './stone.js';
import { paintMat } from './shade.js';
import { markings } from './paint.js';
import { Decals } from './decals.js';
import { DROP } from './kerb.js';
import { Banks } from './water.js';
import { openStone } from './open.js';

export async function dressRoads(ground, { renderer, camera, finish, streets: S, props, gp, sp, T, scene }) {
  R.tN.value = T.noise; bakeStone(renderer); const style = styles(S), cross = new Grid(32); for (const c of ground.cross) cross.add(c, c.x, c.z, c.x, c.z);
  const trees = props.K.tree, tg = new Grid(48), stops = props.L.bus_stop.filter(q => !q.gone).map(q => ({ x: q.x, z: q.z })), sg = new Grid(48); for (const t of trees) tg.add(t, t.x, t.z, t.x, t.z); for (const b of stops) sg.add(b, b.x, b.z, b.x, b.z);
  const decals = new Decals(scene, S, gp, { cross, trees, height: KERB }), M = markings({ S, gp, sp, setts: style.road, cross: ground.cross, stops, say: (k, x, z, yaw, o) => decals.add(k, x, z, yaw, o) }), paint = M.paint.build(paintMat(T), ground.group);
  // blistered paving behind the dropped kerbs, with a tail across the footway at the lights
  for (const c of ground.cross) for (const r of c.side) { if (!r || r.room < .95) continue; const yaw = Math.atan2(r.nx, -r.nz), red = c.kind === 2 || (Math.abs(Math.round(c.x) * 31 + Math.round(c.z)) % 10) > 3 ? 'blister_red' : 'blister_buff', d = Math.min(.8, r.room - .34) > .6 ? .8 : .4, v = .175 + d / 2, k = (KERB - DROP.low) / (DROP.to - DROP.from); decals.add(red, r.x + r.nx * v, r.z + r.nz * v, yaw, r.ramp ? { length: d, width: 2.4, y: DROP.low + (v - DROP.from) * k, tilt: k } : { length: d, width: 2.4, y: KERB });
    if (c.kind === 2 && r.ramp && r.room > 4 && !S.resolve({ x: r.x + r.nx * 2.6, z: r.z + r.nz * 2.6 }, .5)) decals.add(red, r.x + r.tx * .6 + r.nx * 1.98, r.z + r.tz * .6 + r.nz * 1.98, yaw, { length: 1.6, width: 1.2, y: KERB }); }
  decals.bake(); const drain = decals.kinds.get('gully').n;
  const map = new RoadMap(renderer, S, gp, style, (x, z, h, cap) => { // what else leaves its mark: trees, crossings and stops, drains
    for (const t of tg.near(x, z, h)) cap(t.x, t.z, t.x, t.z, 4.2 * (t.tall || 13) / 13, 1); for (const c of cross.near(x, z, h)) { const a = c.w / 2 + 1; cap(c.x + c.s * a, c.z - c.c * a, c.x - c.s * a, c.z + c.c * a, 3.6, 2); } for (const b of sg.near(x, z, h)) cap(b.x, b.z, b.x, b.z, 5, 2);
    for (const q of decals.squares.values()) { const L = q[2]; for (let i = 0; i < L.length; i += 12) if (Math.floor(L[i + 6]) === drain) cap(L[i], L[i + 2], L[i], L[i + 2], 1.1, 3); } });
  map.fields = props.open?.fields; const masonry = openStone(ground, props.open, ground.stones, T);
  const banks = new Banks(renderer, scene, gp, WATER, map.km);
  const move = first => { const { x, y, z } = camera.position; if (y > 90) return; decals.update(x, z, first); map.update(x, z); banks.update(x, z, first); };
  // Last frame's picture and depth are the mirror. While a frame is drawn with several samples a pixel they are not being written, so reading them is safe; the low setting goes without.
  const eye = new THREE.Matrix4(), was = scene.onAfterRender; scene.onAfterRender = function (r, s, cam) { was?.apply(this, arguments); if (cam === camera) { R.uPV.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); R.uLens.value.set(finish.rt?.samples > 0 ? 1 : 0, cam.near, cam.far); } };
  const road = ground.road = { style, map, decals, banks, paint, bays: M.bays, crossings: M.rows, add: (...a) => decals.add(...a), update() { move(false); const on = finish.rt?.samples > 0; R.tPrev.value = on ? finish.rt.texture : null; R.tPrevD.value = on ? finish.rt.depthTexture : null; if (!on) R.uLens.value.x = 0; const c = camera.position, reach = c.y > 30 ? 1e9 : 420; masonry(c.x, c.y, c.z, finish.level); R.uFine.value = finish.level > 1 ? 1 : 0; for (const m of paint) { const b = m.geometry.boundingSphere; m.visible = Math.hypot(b.center.x - c.x, b.center.z - c.z) < b.radius + reach; } } };
  const [px, pz] = [ground.bounds[0] / 2 + ground.bounds[2] / 2, ground.bounds[1] / 2 + ground.bounds[3] / 2]; camera.position.set(px, 2, pz); move(true); return road;
}
