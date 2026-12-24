// The kit handed to facade parts: everything in src/kit.js, with lighter round things, because a street holds thousands of them.
import * as K from '../kit.js';
const { THREE, paint } = K;
const lean = { // same idea as in kit.js, far fewer triangles
  ball: (r, hex, x = 0, y = 0, z = 0, seg = 7, rings = 5) => paint(new THREE.SphereGeometry(r, seg, rings), hex, x, y, z),
  torus: (R, r, hex, sides = 5, seg = 12, ...p) => paint(new THREE.TorusGeometry(R, r, sides, seg), hex, ...p),
  /** A straight bar from a to b with `seg` sides and no ends. */
  bar(a, b, r, hex, seg = 4) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), seg, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const m = A.add(B).multiplyScalar(.5); return paint(g, hex, m.x, m.y, m.z); },
  /** A scrolled bracket seen from the side: d deep, h high, w wide; its top back corner is at 0,0,0. */
  bracket: (w, h, d, hex, x = 0, y = 0, z = 0) => K.put(K.plate([[0, 0], [d, 0], [d, -h * .2], [d * .62, -h * .36], [d * .42, -h * .74], [d * .12, -h], [0, -h]], w, hex), { at: [x, y, z], rot: [0, -Math.PI / 2, 0] }),
};
export const FIT = { ...K, ...lean };
