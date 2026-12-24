// Light through the day, and the negative: many sharp slivers of time laid over one another, then a gentle print.
import * as THREE from 'three';
import { U, lerp, clamp } from '../data.js';
import { TIMES } from '../sky.js';
import { smooth } from './track.js';

// More hours of the day than the game has, in the form of TIMES in sky.js. pic: the photograph to use; pg may be a colour.
export const HOURS = {
  ...TIMES,
  two: { ...TIMES.noon, hour: 14.2, pic: 'noon', az: 156, el: 40, sun: 0xfff3e2, si: 4.9, hor: 0xb9d2ea, exp: .84, fog: .00026 },
  afternoon: { ...TIMES.noon, hour: 16.2, pic: 'noon', az: 236, el: 33, sun: 0xffe6bf, si: 4.3, hor: 0xccd8df, glow: 0xffe9c6, exp: .86, fog: .0003 },
  late: { ...TIMES.golden, hour: 19.1, pic: 'golden', az: 246, el: 15, sun: 0xffc07c, si: 4.2, exp: .95, fog: .0004, night: .06 },
  gold: { ...TIMES.golden, hour: 19.55, pic: 'golden', az: 252, el: 9.5, sun: 0xffa75c, si: 4.2, hor: 0xeec39a, exp: 1, fog: .00042, night: .14 },
  sunset: { ...TIMES.golden, hour: 20.15, pic: 'golden', az: 262, el: 5.2, sun: 0xff8a45, si: 3.3, zen: 0x46618f, hor: 0xf0a878, glow: 0xff9a55, exp: 1.12, fog: .00045, night: .34, pg: [.92, .78, .84], eg: .9 },
  dusk: { ...TIMES.golden, hour: 20.6, pic: 'golden', az: 284, el: 1.2, sun: 0xff7a48, si: .4, zen: 0x24385f, hor: 0x94706c, glow: 0xd87a50, amb: 1.25, exp: 1.42, fog: .0005, night: .74, pg: [.27, .3, .5], eg: .8, look: { con: 1.62, sat: 1.14, cool: 1.4, warm: .8, bloom: .06, key: .42 } },
  blue: { ...TIMES.night, hour: 21.1, pic: 'golden', az: 292, el: -4, sun: 0xff7a48, si: 0, zen: 0x101d40, hor: 0x46425c, glow: 0x7a4a48, amb: 1.4, exp: 1.6, fog: .00055, night: .93, pg: [.11, .13, .26], eg: .62, look: { con: 1.55, sat: 1.15, cool: 1.1, warm: .5, bloom: .07, key: .34 } },
  dark: { ...TIMES.night, hour: 21.6, pic: 'night', night: 1, fog: .0005, pg: .06, look: { con: 1.52, sat: 1.14, cool: 1.1, warm: .5, bloom: .07, key: .3 } },
};
const C = h => new THREE.Color(h), vec = p => Array.isArray(p) ? p : [p, p, p];
function mix(a, b, k) {
  const o = { name: 'Film' }; for (const f of ['el', 'amb', 'exp', 'cloud', 'night', 'fog', 'eg', 'si']) o[f] = lerp(a[f], b[f], k); for (const f of ['sun', 'zen', 'hor', 'glow']) o[f] = C(a[f]).lerp(C(b[f]), k).getHex(THREE.SRGBColorSpace); let d = ((b.az - a.az + 540) % 360) - 180; o.az = a.az + d * k;
  if (a.look && b.look) { o.look = {}; for (const f in a.look) o.look[f] = lerp(a.look[f], b.look[f], k); } // the print of the hour; without it a shot would keep the look of whatever was drawn before it
  if (Math.abs(d) > 60) { const day = a.night < .97 ? a : b, moon = day === a ? b : a, u = day === a ? k : 1 - k, q = u < .5 ? day : moon; o.az = q.az; o.el = u < .5 ? lerp(day.el, .6, u * 2) : moon.el; o.sun = q.sun; o.si = q.si * smooth(Math.abs(u - .5) * 2); } o.pg = 1; return o; // the sun goes before the moon comes: one light, never two
}

/** Any moment of the day. at('gold') or at('gold', 'dusk', .4). Uses the game's own sky and hands it a blend of two photographs. */
export class Day {
  constructor(sky, renderer) { this.sky = sky; this.r = renderer; this.tex = new Map(); this.key = ''; this.rt = new THREE.WebGLRenderTarget(4096, 1024, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false }); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const v = n => ({ value: n });
    this.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: v(null), b: v(null), ta: v(0), tb: v(0), t: v(0), k: v(0), pa: v(new THREE.Vector3()), pb: v(new THREE.Vector3()), low: v(new THREE.Vector2()) }, vertexShader: 'varying vec2 u; void main() { u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `varying vec2 u; uniform sampler2D a, b; uniform float ta, tb, t, k; uniform vec3 pa, pb; uniform vec2 low; const float P = 16. / 4096.;
      vec3 one(sampler2D s, float turn, vec3 g, float dn) { float az = ((u.x - P) / (1. - 2. * P) - .5) * 6.2831853 + t, e = 1. - u.y; e = e + dn * (1. - e) * exp(-e * 3.); vec2 q = vec2(fract((az - turn) / 6.2831853 + .5) * (1. - 2. * P) + P, clamp(1. - e, .0005, .9995)); vec3 p = texture2D(s, q).rgb; return p * p * g; }
      void main() { vec3 c = one(a, ta, pa, low.x); if (k > 0.) c = mix(c, one(b, tb, pb, low.y), k); gl_FragColor = vec4(sqrt(c), 1.); }` }); this.sc = new THREE.Scene(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const q = new THREE.Mesh(g, this.m); q.frustumCulled = false; this.sc.add(q); }
  async load(ids) { for (const id of ids) { if (this.tex.has(id)) continue; const r = await fetch(`./data/sky-${id}.webp`), im = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), t = new THREE.Texture(im); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; this.r.initTexture(t); this.tex.set(id, t); } }
  static pics(keys, wet) { return [...new Set(keys.map(k => HOURS[k].pic || k))].concat(wet ? ['rain'] : []); }
  set(a, b = a, k = 0, wet = 0, sun = {}) {
    const key = [a, b, k.toFixed(4), wet, sun.az, sun.el].join(); if (key === this.key) return; this.key = key; const A = { ...HOURS[a], ...sun }, B = { ...HOURS[b], ...sun }, S = this.sky, T = mix(A, B, k), W = A.az * Math.PI / 180, rad = Math.PI / 180;
    if (S.blend) { S.blend(a, b, k, wet); this.done?.(); return; } // the light system's own blend, once it has one
    TIMES.film = T; S.live = false; const u = this.m.uniforms, tx = q => this.tex.get(wet > .5 ? 'rain' : q.pic || (q === A ? a : b)); u.a.value = tx(A); u.b.value = tx(B); u.t.value = T.az * rad; u.ta.value = A.az * rad; u.tb.value = B.az * rad; u.k.value = k; u.pa.value.set(...vec(A.pg)); u.pb.value.set(...vec(B.pg)); u.low.value.set(A.low || 0, B.low || 0); const old = this.r.getRenderTarget(); this.r.setRenderTarget(this.rt); this.r.render(this.sc, this.cam); this.r.setRenderTarget(old);
    S.pics.set('film', this.rt.texture); S.set('film', wet); if (S.id !== 'film') { S.pics.set(S.id, this.rt.texture); S.hang(this.rt.texture, 1); } this.expo = S.exposure;
  }
}

/** Draws one frame of film: slivers of time, each a hair to the side (which smooths edges), summed in light, then printed. */
export class Print {
  constructor(L) {
    this.L = L; this.r = L.renderer; const v = n => ({ value: n }), vs = 'varying vec2 u; void main() { u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }'; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.q = new THREE.Mesh(g); this.q.frustumCulled = false; this.sc.add(this.q);
    this.add = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { t: v(null), px: v(new THREE.Vector2()), k: v(1) }, vertexShader: vs, // light is added as light: the print's curve is undone first, so that lamps streak bright
      fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform vec2 px; uniform float k; vec3 l(vec2 q) { vec3 c = pow(clamp(texture2D(t, q).rgb, 0., 1.), vec3(2.2)); return c / (1.09 - c); } void main() { vec2 e = px * .25; gl_FragColor = vec4((l(u + e) + l(u - e) + l(u + vec2(e.x, -e.y)) + l(u + vec2(-e.x, e.y))) * .25 * k, k); }' });
    this.out = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: v(null), title: v(null), res: v(new THREE.Vector2()), f: v(0), fade: v(0), ta: v(0), grain: v(1), warm: v(0), n: v(0), look: v(1) }, vertexShader: vs,
      fragmentShader: `varying vec2 u; uniform sampler2D t, title; uniform vec2 res; uniform float f, fade, ta, grain, warm, n, look; float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33 + f * .137); return fract((q.x + q.y) * q.z); }
      float g(vec2 p) { return h(p) + h(p + 17.3) - 1.; }
      void main() { vec3 c = texture2D(t, u).rgb; { vec3 s = vec3(0.); float w = 0.; for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, r = sqrt(float(i) + .5) * res.y * .0032; vec3 q = texture2D(t, u + vec2(cos(a), sin(a)) * r / res).rgb; s += max(q - 1.1, 0.); w++; } c += s / w * vec3(.2, .075, .035) * look; } // red glow round lamps, as on film
        c = 1.09 * c / (1. + c); c = pow(max(c, 0.), vec3(1. / 2.2)); float l = dot(c, vec3(.27, .62, .11)); vec3 d = c; d = mix(d, smoothstep(0., 1., d), .16); d += (vec3(-.012, .001, .016) * (1. - smoothstep(0., .45, l)) + vec3(.014, .006, -.014) * smoothstep(.45, 1., l)) * (1. - .4 * n); d = mix(vec3(dot(d, vec3(.27, .62, .11))), d, 1.05); d *= mix(vec3(1.), vec3(1.035, 1., .955), warm); d = d * .985 + .008; c = mix(c, d, look);
        vec2 q = (u - .5) * vec2(res.x / res.y, 1.); c *= 1. - .16 * look * smoothstep(.35, 1.1, length(q)); c += g(gl_FragCoord.xy) * .011 * grain * look * (.45 + .55 * (1. - l)); c *= 1. - fade; if (ta > 0.) { vec4 w = texture2D(title, u); c = mix(c, w.rgb, w.a * ta); } gl_FragColor = vec4(c + (h(gl_FragCoord.xy + 91.) - .5) / 255., 1.); }` });
    const set = this.set0 = this.r.setRenderTarget.bind(this.r); this.on = false; this.r.setRenderTarget = (t, ...a) => set(t === null && this.on ? this.sub : t, ...a);
  }
  size(w, h, ss = 1, msaa = 4) { const k = [w, h, ss, msaa].join(); if (this.k === k) return; this.k = k; this.w = w; this.h = h; this.ss = ss; const W = Math.round(w * ss), H = Math.round(h * ss); this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.L.finish.ao = true; this.L.finish.resize(W, H, msaa); this.sub?.dispose(); this.acc?.dispose(); this.sub = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false }); this.acc = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.W = W; this.H = H; }
  draw(m, to) { this.q.material = m; this.set0(to); this.r.render(this.sc, this.cam); }
  /** pose(i, a): put everything where it is at the i-th sliver, a of the way through the frame. lens: {f, mm} for depth of field, or null. */
  frame(scene, cam, n, open, pose, lens, ex) {
    const r = this.r, auto = r.autoClear; r.autoClear = false; for (let i = 0; i < n; i++) {
      pose(i, n === 1 ? 0 : (i + .5) / n * open); const E = ex(), px = this.H / 2 / Math.tan(cam.fov * Math.PI / 360); let jx = n > 1 ? halton(i + 1, 2) - .5 : 0, jy = n > 1 ? halton(i + 1, 3) - .5 : 0;
      if (lens && n > 3) { const F = lens(), A = F.mm / 2000 / F.f, a = i * 2.39996, q = Math.sqrt((i + .5) / n) * A, dx = Math.cos(a) * q, dy = Math.sin(a) * q; cam.translateX(dx); cam.translateY(dy); cam.updateMatrixWorld(); jx = jx * this.ss - dx * px / F.d; jy = jy * this.ss + dy * px / F.d; } else { jx *= this.ss; jy *= this.ss; }
      cam.setViewOffset(this.W, this.H, jx, jy, this.W, this.H); this.on = true; r.info.reset(); this.L.finish.fresh = true; /* the eye settles at once: else a shot's brightness would hang on how fast this machine draws */ r.shadowMap.autoUpdate = true; this.L.finish.render(scene, cam, E); this.on = false; cam.clearViewOffset(); if (i === 0) { this.set0(this.acc); r.setClearColor(0, 0); r.clear(); } this.add.uniforms.t.value = this.sub.texture; this.add.uniforms.px.value.set(1 / this.w, 1 / this.h); this.add.uniforms.k.value = 1 / n; this.draw(this.add, this.acc);
    } r.autoClear = auto;
  }
  finish(o) { const u = this.out.uniforms; u.t.value = this.acc.texture; u.res.value.set(this.w, this.h); u.f.value = o.f % 1009; u.fade.value = o.fade || 0; u.ta.value = o.title || 0; u.title.value = this.title ||= title(); u.n.value = U.uNight.value; u.warm.value = o.warm || 0; u.grain.value = o.grain ?? 1; this.draw(this.out, null); }
  read(buf) { const g = this.r.getContext(); this.set0(null); g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, this.w, this.h, g.RGBA, g.UNSIGNED_BYTE, buf); }
}
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
function title() { // quiet, and ours
  const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; const g = c.getContext('2d'); g.textAlign = 'center'; g.shadowColor = 'rgba(6, 8, 16, .75)'; g.shadowBlur = 30; g.fillStyle = '#f4ecdc'; g.font = "600 92px 'Gill Sans', 'Gill Sans Nova', Cabin, sans-serif"; g.letterSpacing = '6px'; g.fillText('Boris Bikes', 963, 540); g.font = "400 31px 'Gill Sans', 'Gill Sans Nova', Cabin, sans-serif"; g.letterSpacing = '7px'; g.globalAlpha = .94; g.fillText('a ride through London', 963, 604); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
}
