// Copies of things that never move: parked cars and everything placed on the pavement. The same crowds as world.js, but each copy
// keeps its matrix, joints are melted into one shape, and copies behind the rider are left out.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Fleet, model } from './world.js';
import { Crowd, coat } from './kit.js';
export const VIEW = { x: 0, z: -1, d: new THREE.Vector3() }; // which way the camera looks; props.js keeps it fresh

/** One shape per material: joints are set where they rest. want(part) false drops a part. */
export function melt(c, want = () => true, edit) {
  const root = new THREE.Object3D(), J = { root }; for (const [n, j] of Object.entries(c.joints)) if (n !== 'root') { const o = J[n] = new THREE.Object3D(); o.position.set(...j.at); if (j.rot) o.rotation.set(...j.rot); } for (const [n, j] of Object.entries(c.joints)) if (n !== 'root') (J[j.parent] || root).add(J[n]); c.animate?.(J, 0, {}); root.updateMatrixWorld(true);
  const by = new Map(); for (const p of c.list) { if (!want(p)) continue; let g = p.geo; if (p.joint !== 'root') { g = g.clone(); g.applyMatrix4(J[p.joint].matrixWorld); } if (edit) g = edit(p, g) || g; if (!g.attributes.position.count) continue; const k = p.mat.uuid; if (!by.has(k)) by.set(k, { ...p, joint: 'root', geos: [] }); by.get(k).geos.push(g); }
  const list = [...by.values()].map(p => { const L = p.geos.length > 1 && p.geos.some(g => !g.index) ? p.geos.map(g => g.index ? g.toNonIndexed() : g) : p.geos, geo = L.length > 1 ? mergeGeometries(L) : L[0]; if (!geo) throw new Error(c.id + ': shapes that do not fit together'); geo.computeBoundingSphere(); return { joint: 'root', slot: p.slot, mat: p.mat, geo, tint: p.tint }; }); return { ...c, list, joints: { root: { at: [0, 0, 0] } }, animate: null };
}

/** Paint that varies per copy but does not shine like a car: plastic lids, wooden frames (place.dull). */
let DULL; const dull = m => { if (!DULL) { DULL = m.clone(); DULL.roughness = .72; DULL.clearcoat = 0; DULL.onBeforeCompile = m.onBeforeCompile; DULL.customProgramCacheKey = m.customProgramCacheKey; DULL.name = 'dull'; } return DULL; };
const M = new THREE.Matrix4(), col = new THREE.Color();
export class Still extends Fleet {
  /** o.make(detail) may hand over ready parts; otherwise the model file is used. */
  async load() {
    const { near, far, make, maxNear, maxFar } = this.o, [a, b] = make ? await Promise.all([make(0), make(1)]) : (await Promise.all([model(this.id, 0), model(this.id, 1)])).map(c => c && c !== 'later' ? melt(c) : null); if (!a) return null; if (this.o.dull) for (const c of [a, b]) for (const p of c?.list || []) if (p.slot === 'tint') p.mat = dull(p.mat); this.o.near = maxFar ? near : far;
    this.a = new Crowd(this.scene, a, maxNear); this.b = maxFar ? new Crowd(this.scene, b || a, maxFar) : null; if (this.o.shadow === false) for (const m of this.a.meshes) m.castShadow = false;
    if (this.b) { let one = !this.o.farShadow; for (const m of this.b.meshes) { if (one) m.castShadow = false; else if (m.castShadow) one = true; } } // far off, one part is enough to throw the shadow
    for (const c of [this.a, this.b]) for (const m of c?.meshes || []) if (m.tinted) m.setColorAt(0, col.set(0xffffff)); // so that the coloured shader is ready before the ride
    this.moving = this.moves = false; return this;
  }
  place(x, z, high = false) {
    const { near, far, maxNear, maxFar } = this.o, n = [], f = []; if (!high) for (const q of this.grid.near(x, z, far)) { if (q.gone) continue; const dx = q.x - x, dz = q.z - z, d = q.d = Math.hypot(dx, dz); if (d > far || (d > 17 && dx * VIEW.x + dz * VIEW.z < d * .2)) continue; (d < near ? n : f).push(q); }
    const by = (p, q) => p.d - q.d; if (n.length > maxNear) { n.sort(by); f.push(...n.splice(maxNear)); } if (f.length > maxFar) { f.sort(by); f.length = maxFar; } this.fill(this.a, n); if (this.b) this.fill(this.b, f);
  }
  fill(c, items) {
    c.items = items; const n = items.length; for (const m of c.meshes) { m.count = n; m.visible = n > 0; } if (!n) return; const A = c.meshes[0].instanceMatrix.array; for (let i = 0; i < n; i++) A.set(items[i].m ??= matrix(items[i]), i * 16);
    for (const m of c.meshes) { if (m !== c.meshes[0]) m.instanceMatrix.array.set(A.subarray(0, n * 16)); m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; if (m.tinted) { for (let i = 0; i < n; i++) m.setColorAt(i, m.coat ? coat(items[i], col) : col.set(items[i].color ?? 0xffffff)); m.instanceColor.needsUpdate = true; } }
  }
  draw() {} tick() {}
}
/** Where a copy stands: turned by its compass yaw, sized by scale (a number, or [x, y, z]). */
export function matrix(q) { const s = q.scale ?? 1, [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s], c = Math.cos(q.yaw), n = Math.sin(q.yaw); return M.set(c * sx, (q.lx || 0) * sy, -n * sz, q.x, 0, sy, 0, q.y ?? 0, n * sx, (q.lz || 0) * sy, c * sz, q.z, 0, 0, 0, 1).toArray(new Float32Array(16)); }
