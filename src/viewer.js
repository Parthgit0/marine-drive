// Turns one model on a stand, in the album.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { fresh } from './world.js';
import { single } from './kit.js';
/** Centre and radius of the bulk of a model: a few outlying lanterns or flags do not push the camera away. */
function frame(o) {
  o.updateMatrixWorld(true); const X = [], Y = [], Z = [], v = new THREE.Vector3();
  o.traverse(m => { const p = m.geometry?.attributes.position; if (!p || !m.visible) return; const n = Math.max(1, Math.floor(p.count / 1500)); for (let i = 0; i < p.count; i += n) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); X.push(v.x); Y.push(v.y); Z.push(v.z); } });
  const cut = a => { a.sort((x, y) => x - y); const n = a.length, lo = a[Math.floor(n * .01)], hi = a[Math.floor(n * .99)]; return [lo, hi]; }; if (!X.length) return { mid: new THREE.Vector3(), rad: 1 };
  const [x0, x1] = cut(X), [y0, y1] = cut(Y), [z0, z1] = cut(Z); return { mid: new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), rad: Math.max(.05, Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 * 1.04) };
}
export class Viewer {
  constructor() {
    this.dom = document.createElement('canvas'); this.dom.className = 'stand'; this.dom.setAttribute('role', 'img'); const r = this.r = new THREE.WebGLRenderer({ canvas: this.dom, antialias: true, alpha: true }); r.toneMapping = THREE.AgXToneMapping; r.toneMappingExposure = 1.5; this.scene = new THREE.Scene(); this.scene.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture; this.scene.environmentIntensity = .7; const s = new THREE.DirectionalLight(0xfff2df, 2.6); s.position.set(-3, 5, -4); this.scene.add(s); this.cam = new THREE.PerspectiveCamera(30, 1.6, .05, 4000); this.a = .6; this.e = .22;
    this.dom.onpointerdown = e => { this.dom.setPointerCapture(e.pointerId); this.drag = [e.clientX, e.clientY]; }; this.dom.onpointermove = e => { if (!this.drag) return; this.a -= (e.clientX - this.drag[0]) * .01; this.e = Math.max(-.1, Math.min(1.3, this.e + (e.clientY - this.drag[1]) * .008)); this.drag = [e.clientX, e.clientY]; }; this.dom.onpointerup = this.dom.onpointercancel = () => this.drag = null;
  }
  async show(id, state = {}) { this.id = id; this.dom.setAttribute('aria-label', 'A 3D model you can turn'); const c = await fresh(id); if (this.id !== id || !c || c === 'later') return; if (this.o) this.scene.remove(this.o); this.o = single(c); this.o.tick(0, state); this.scene.add(this.o); this.state = state; const { mid, rad } = frame(this.o); this.mid = mid; this.rad = rad; this.ready = 0; this.t0 = performance.now(); cancelAnimationFrame(this.f); const go = () => { if (!this.id) return; this.f = requestAnimationFrame(go); const w = this.dom.clientWidth, h = this.dom.clientHeight; if (!w) return; if (this.w !== w || this.h !== h) { this.w = w; this.h = h; this.r.setPixelRatio(Math.min(2, devicePixelRatio)); this.r.setSize(w, h, false); this.cam.aspect = w / h; } if (!this.drag) this.a += .006; const d = this.rad / Math.sin(Math.min(30, 30 * this.cam.aspect) * Math.PI / 360) * .92, y = this.mid.y + Math.sin(this.e) * d; this.cam.position.set(this.mid.x + Math.sin(this.a) * Math.cos(this.e) * d, y, this.mid.z - Math.cos(this.a) * Math.cos(this.e) * d); this.cam.near = d / 50; this.cam.far = d * 4; this.cam.updateProjectionMatrix(); this.cam.lookAt(this.mid); this.o.tick((performance.now() - this.t0) / 1000, this.state); this.r.render(this.scene, this.cam); this.ready = (this.ready || 0) + 1; }; go(); }
  close() { this.id = null; cancelAnimationFrame(this.f); if (this.o) { this.scene.remove(this.o); this.o = null; } this.dom.remove(); }
}
