// A Union flag on a pole that leans out from the front of a building; it stirs. Fixed at the origin, reaching out to -z and up. 1.9 m out, 1.5 m up.
export const meta = {
  id: 'wall_flag', name: 'Union flag', kind: 'street',
  about: 'The broad white stripe goes uppermost next to the pole. Hang it the other way up and somebody will write in.',
  place: { at: 'front', by: ['office', 'pub', 'shop'], chance: .05, high: [9, 60], districts: { west: 1.4, westminster: 2, city: .8, legal: .8, soho: .7, '*': .3 }, up: [4.7, 5.6], out: .02, size: [1, .3], tall: 2, apart: 70, near: 40, far: 190, maxNear: 6, maxFar: 14, shadow: false },
};
let mat;
export function build(k, detail) {
  const far = !!detail, T = k.THREE, A = [0, 0, 0], Bp = [0, 1.35, -1.75], metal = [k.rod(A, Bp, .026, 0xd8d6cd, .02, far ? 4 : 9)], gold = [k.put(k.ball(.05, 0xd9b04a), { at: [0, 1.38, -1.79] })], paint = far ? [] : [k.box(.16, .3, .05, 0x1b1d1f, 0, 0, -.01), k.cyl(.045, .045, .16, 0x1b1d1f, 10, 0, .04, -.07, -.9)];
  // hoist along the top of the pole; the rest hangs and folds under its own weight. uv.x runs away from the pole
  const nu = far ? 5 : 18, nv = far ? 3 : 12, P = [], uv = [], ix = [], at = t => [0, 1.35 * t, -1.75 * t]; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, h = at(.42 + .55 * v), drop = u * 1.62, fold = Math.min(1, u * 1.6) * .06; P.push(h[0] + Math.sin(v * 13 + u * 3) * fold * (1.2 - v * .3), h[1] - drop * (.985 - .06 * (1 - v)), h[2] * (1 - u * .14) - .03 - u * .12 + Math.cos(v * 13) * fold * .4); uv.push(u, v); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(P.length).fill(1), 3)); g.setIndex(ix); g.computeVertexNormals();
  const cloth = k.decal(g, 512, 256, (c, w, h) => { // the real proportions, 60 by 30
    const s = w / 60; c.scale(s, s); c.fillStyle = '#17265e'; c.fillRect(0, 0, 60, 30); const X = (a, b, x, y, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); }; X(0, 0, 60, 30, 6, '#e6e2d8'); X(60, 0, 0, 30, 6, '#e6e2d8');
    const tri = (...p) => { c.save(); c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.clip(); X(0, 0, 60, 30, 4, '#b0182c'); X(60, 0, 0, 30, 4, '#b0182c'); c.restore(); }; tri(30, 15, 0, 15, 0, 30); tri(30, 15, 30, 0, 60, 0); tri(30, 15, 60, 15, 60, 30); tri(30, 15, 30, 30, 0, 30); // red saltire, set off centre as it should be
    c.fillStyle = '#17265e'; X(30, 0, 30, 30, 10, '#e6e2d8'); X(0, 15, 60, 15, 10, '#e6e2d8'); X(30, 0, 30, 30, 6, '#b0182c'); X(0, 15, 60, 15, 6, '#b0182c'); }, { key: 'union-flag', double: true, rough: .9 });
  if (!mat) { mat = cloth.mat; mat.onBeforeCompile = s => { s.uniforms.uTime = k.U.uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n{ float p = instanceMatrix[3].x * .37 + instanceMatrix[3].z * .21, g = .55 + .45 * sin(uTime * .6 + p) * sin(uTime * .23 + p); transformed.x += uv.x * uv.x * g * .34 * sin(uTime * 1.9 + p - uv.x * 3.); transformed.z -= uv.x * g * .1 * sin(uTime * 2.7 + p - uv.x * 4. + uv.y * 2.); transformed.y += uv.x * uv.x * g * .07; }\n#endif'); }; mat.customProgramCacheKey = () => 'wallflag'; }
  return { parts: { metal, gold, ...(far ? {} : { paint }) }, extra: [cloth] };
}
