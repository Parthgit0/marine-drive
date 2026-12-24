// Thousands of shapes never move, and are not worked out again in every frame. On low graphics the ground, which lies in squares of 512 m, also skips the squares far away as a whole.
import * as THREE from 'three';
const Q = 512, SEEN = 1500, still = () => {}; let cells = null, last = null;
/** Once everything is loaded. ground: the group of all ground shapes; groups: others that stand still. */
export function settleDown(scene, ground, groups) {
  scene.updateMatrixWorld(true); const by = new Map(), P = new THREE.Vector3();
  for (const o of [...ground.children]) { const s = o.geometry?.boundingSphere; if (!s || s.radius > 700 || o.children.length) continue; P.copy(s.center).applyMatrix4(o.matrixWorld); const i = Math.floor(P.x / Q), j = Math.floor(P.z / Q), k = i * 4096 + j; if (!by.has(k)) { const g = new THREE.Group(); g.matrixAutoUpdate = false; g.userData.at = [(i + .5) * Q, (j + .5) * Q]; by.set(k, g); } by.get(k).add(o); }
  for (const g of by.values()) { ground.add(g); g.updateMatrixWorld(true); g.updateMatrixWorld = still; } cells = [...by.values()];
  for (const g of [ground, ...groups]) { g.matrixAutoUpdate = false; g.updateMatrixWorld = still; const add = g.add; g.add = function (...L) { add.apply(this, L); for (const o of L) o.updateMatrixWorld(true); return this; }; } // what is added later is placed once
}
export function look(x, y, z, low) { const k = low && y < 25; if (!cells || last && last[3] === k && (!k || Math.abs(last[0] - x) + Math.abs(last[1] - z) < 20)) return; last = [x, z, 0, k]; for (const g of cells) g.visible = !k || Math.hypot(g.userData.at[0] - x, g.userData.at[1] - z) < SEEN; }
