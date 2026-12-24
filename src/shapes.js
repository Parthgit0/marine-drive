// Small modelling helpers. Everything on the street is built from these.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const col = new THREE.Color();
export function paint(g, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k); if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)));
  const P = g.attributes.position, n = P.count * 3, p = P.array; if (x || y || z) { if (P.isInterleavedBufferAttribute || !(p instanceof Float32Array)) g.translate(x, y, z); else { for (let i = 0; i < n; i += 3) { p[i] += x; p[i + 1] += y; p[i + 2] += z; } P.needsUpdate = true; g.boundingBox = g.boundingSphere = null; } }
  col.set(hex); const a = new Float32Array(n), r = col.r, u = col.g, b = col.b; for (let i = 0; i < n; i += 3) { a[i] = r; a[i + 1] = u; a[i + 2] = b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
const cube = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), cp = cube.attributes.position.array, cn = cube.attributes.normal.array, cu = cube.attributes.uv.array;
export const box = (w, h, d, hex, ...p) => { const g = new THREE.BufferGeometry(), a = new Float32Array(108); for (let i = 0; i < 108; i += 3) { a[i] = cp[i] * w; a[i + 1] = cp[i + 1] * h; a[i + 2] = cp[i + 2] * d; } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('normal', new THREE.BufferAttribute(cn.slice(), 3)); g.setAttribute('uv', new THREE.BufferAttribute(cu.slice(), 2)); return paint(g, hex, ...p); };
export const cyl = (r1, r2, h, hex, seg = 10, ...p) => paint(new THREE.CylinderGeometry(r1, r2, h, seg), hex, ...p);
export const ball = (r, hex, ...p) => paint(new THREE.SphereGeometry(r, 14, 10), hex, ...p);
export const lathe = (pts, hex, seg = 14, ...p) => paint(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), seg), hex, ...p);
export const tube = (pts, r, hex, n = 24, rs = 8) => paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, rs), hex);
export const rod = (a, b, r, hex, r2 = r, seg = 8) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r2, r, d.length(), seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); const m = A.add(B).multiplyScalar(.5); return paint(g, hex, m.x, m.y, m.z); };
export const capsule = (a, b, r, hex) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CapsuleGeometry(r, d.length(), 4, 10); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); const m = A.add(B).multiplyScalar(.5); return paint(g, hex, m.x, m.y, m.z); };
export const torus = (R, r, hex, ...p) => paint(new THREE.TorusGeometry(R, r, 8, 36), hex, ...p);
export const rbox = (w, h, d, r, hex, ...p) => { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); const bv = Math.min(r * .8, d * .2), g = new THREE.ExtrudeGeometry(s, { depth: d - bv * 2, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -d / 2 + bv); return paint(g, hex, ...p); };
export const merge = a => mergeGeometries(a.map(g => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }));
