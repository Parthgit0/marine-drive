// The cabmen's shelter in Russell Square: a scan of the real hut and its flowers, with joinery, windows, eaves, bench and boards made crisp on top.
// Built square to the axes in one turned joint: inside it +z is the door side (it looks at the garden), -z the plain side towards the road.
export const meta = {
  id: 'cab_shelter_russell', name: 'Cabmen’s Shelter, Russell Square',
  about: 'A charity fund began building these huts in 1875 to give cab drivers a hot meal, a warm seat and no strong drink.',
  kind: 'landmark', at: [51.521935, -0.127678], replaces: [16152],
};
const C = {
  scan: 'cab_shelter_russell', turn: .7106, at: [.475, -.125],
  out: { nz: 1.06, pz: 1.045, px: 2.79, nx: 2.79 }, rails: { nz: [2.27, 1.56, 1.2], pz: [2.21, 1.54, 1.17], px: [2.25, 1.55, 1.17], nx: [2.24, 1.55, 1.17] },
  door: 'pz', skirt: [2.84, 1.095, .21, 0x26282a], tether: null,
  eave: { x: 3.14, z: 1.32, lo: 2.53, hi: 2.67, moss: [0x4d473e, 0x574f44, 0x3f3b35, 0x625a4c, 0x48443d] }, transomTop: 2.58,
  windows: [['nz', -1.54, 0], ['nz', 0, 1], ['nz', 1.54, 0], ['px', 0, 2], ['nx', 0, 0], ['pz', -1.54, 0], ['pz', 1.54, 1], ['pz', 0, 3, 1], ['px', -.71, 3, 1], ['px', .71, 3, 1], ['nx', -.69, 0], ['nx', .69, 1]],
  lamp: null, newDoor: true,
  // [side, u, y, w, h, out from the wall, which card]
  boards: [['pz', 1.06, 1.71, .3, .46, .03, 0], ['pz', 2.04, 1.71, .3, .46, .03, 1], ['pz', 0, 1.78, .3, .26, -.03, 4], ['pz', 1.36, 1.3, .33, .29, .02, 2], ['pz', .62, 1.86, .24, .34, -.01, 5]],
  // boarding where bins and the old bench stood against the wall: [side, u0, u1, y0, y1]
  patches: [
    ...['nz', 'pz'].flatMap(s => [[-2.75, -1.93], [-1.93, -1.155], [-1.155, -.377], [-.377, .377], [.377, 1.155], [1.155, 1.93], [1.93, 2.75]].flatMap(([a, b], i) => s === 'pz' && i === 3 ? [[s, -.35, .35, .24, 2.18]] : [[s, a, b, .2, 1.18], [s, a, b, 1.18, 1.55], ...(i === 1 || i === 5 || (s === 'nz' && i === 3) ? [] : [[s, a, b, 1.55, 2.24], [s, a, b, 2.24, 2.6]])])),
    ...['nx', 'px'].flatMap(s => [[-1.03, -.36], [-.36, .36], [.36, 1.03]].flatMap(([a, b], i) => [[s, a, b, .2, 1.18], [s, a, b, 1.18, 1.55], ...(i === 1 || s === 'nx' ? [] : [[s, a, b, 1.55, 2.24]])]))],
  keep: (x, y, z, far) => (y > 2.68 && (y > 2.85 || (Math.abs(x) < 3.0 && Math.abs(z) < 1.27))) || !!far && ((Math.abs(x) < 2.86 && z > -1.09 && z < 1.09 && y < 2.62) || (z > 1 && y > (x < -.55 ? 1.2 : .02) && y < 2.6 && z < 1.62 && x < 2.95 && x > -3.2) || (Math.abs(x) > 2.7 && Math.abs(x) < 3.12 && y > 1.12 && y < 1.75 && z > -1.05)),
};
/** Window boxes, tubs and hanging baskets: each a mound of small leaves with flowers among them. */
function garden(k, add) {
  const { hash, THREE } = k; let id = 0;
  const bush = (x, y, z, rx, ry, rz, n, bloom) => { // leaves are little folded quads lying on an uneven egg shape
    const P = [], N = [], K = [], c = new THREE.Color(), s = ++id * 31, A = new THREE.Vector3(), T = new THREE.Vector3(), B = new THREE.Vector3(), q = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const v = 1 - 1.55 * (i + .5) / n, a = i * 2.39996 + hash(i, s) * .7, h = Math.sqrt(1 - v * v), o = .72 + hash(i, s + 1) * .36, fl = bloom && hash(i, s + 2) < .2; A.set(Math.cos(a) * h, v, Math.sin(a) * h);
      T.set(hash(i, s + 3) - .5, -.35 - hash(i, s + 4) * .5, hash(i, s + 5) - .5).addScaledVector(A, .35).normalize(); B.crossVectors(T, A).normalize(); const L = fl ? .024 : .05 + hash(i, s + 6) * .03, W = fl ? .024 : L * .42, k0 = o + (fl ? .12 : 0), C0 = [x + A.x * rx * k0, y + A.y * ry * k0, z + A.z * rz * k0];
      const pt = (u, w, l) => [0, 1, 2].map(j => C0[j] + T.getComponent(j) * u * L + B.getComponent(j) * w * W + A.getComponent(j) * l); const t = pt(-1, 0, 0), b = pt(1, 0, 0), l = pt(-.1, -1, .008), r = pt(-.1, 1, .008); P.push(...t, ...l, ...b, ...t, ...b, ...r);
      fl ? c.set(bloom[Math.floor(hash(i, s + 7) * bloom.length)]) : c.setHSL(.27 + hash(i, s + 8) * .08, .38, .2 + hash(i, s + 9) * .12 + v * .05, THREE.SRGBColorSpace); q.copy(A); q.y += .25; q.normalize(); for (let j = 0; j < 6; j++) { N.push(q.x, q.y, q.z); K.push(c.r, c.g, c.b); }
    }
    const g = k.paint(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)), 0xffffff); g.attributes.color.array.set(K); return g;
  };
  const RED = [0xb3202c, 0xc93a44, 0xd7a0a8], MIX = [0xb04a8a, 0xe6dfe6, 0x6d56a8], put = (...a) => add('leaf', bush(...a)), Z = 1.045, X = 2.79;
  for (const [x, z, t, b] of [[-1.54, Z + .13, 0, RED], [X + .13, 0, 1, MIX], [-X - .13, 0, 1, RED]]) { // boxes on brackets below the windows
    const w = .72, y = 1.36; add('matte', k.box(t ? .2 : w, .17, t ? w : .2, 0x1b4636, x, y, z), k.box(t ? .17 : w - .04, .01, t ? w - .04 : .17, 0x2a2018, x, y + .086, z)); for (const e of [-1, 1]) add('metal', k.box(t ? .22 : .02, .02, t ? .02 : .22, 0x2c2e2e, x + (t ? 0 : e * .25), y - .095, z + (t ? e * .25 : 0)));
    for (let i = -1; i < 2; i++) { const o = i * .23; put(x + (t ? 0 : o), y + .13 + (i ? 0 : .03), z + (t ? o : 0), .16, .14, .15, 80, b); }
  }
  for (const [x, z, b] of [[-.62, 1.24, MIX], [.62, 1.24, RED]]) { add('matte', k.lathe([[.001, 0], [.13, 0], [.17, .3], [.18, .3], [.18, .34], [.155, .34], [.15, .31], [.001, .31]], 0x7d4a36, 16, x, .0, z)); put(x, .5, z, .2, .24, .2, 150, b); put(x, .72, z, .11, .2, .11, 60, null); }
  for (const x of [-2.55, 2.55]) { const y = 1.86, z = Z + .3; add('metal', k.rod([x, y + .5, Z - .02], [x, y + .5, z + .04], .01, 0x2c2e2e), k.rod([x, y + .28, Z - .02], [x, y + .49, z - .06], .008, 0x2c2e2e)); for (const a of [0, 2.1, 4.2]) add('metal', k.rod([x, y + .49, z], [x + Math.sin(a) * .15, y, z + Math.cos(a) * .15], .003, 0x2c2e2e, .003, 4)); add('matte', k.lathe([[.001, -.15], [.09, -.12], [.15, -.03], [.16, .01], [.001, .01]], 0x4a3a28, 14, x, y, z)); put(x, y + .02, z, .21, .19, .21, 170, x < 0 ? RED : MIX); }
}
function extras(k, S, add) { // a picnic table with a cloth, a chalk board
  const { box, cyl, hash } = k, X = -1.75, Z = 1.78, wood = i => [0x6d5236, 0x76593b, 0x634a31][i % 3];
  for (let i = 0; i < 5; i++) add('matte', box(1.7, .035, .125, wood(i), X, .73, Z + (i - 2) * .135)); for (const s of [-1, 1]) { for (let i = 0; i < 2; i++) add('matte', box(1.7, .035, .12, wood(i + 1), X, .44, Z + s * (.56 + i * .13))); for (const e of [-1, 1]) add('matte', box(.07, .86, .04, wood(e + 3), X + e * .62, .36, Z + s * .4, s * -.52, 0, 0)); }
  for (const e of [-1, 1]) add('matte', box(.045, .08, 1.42, wood(2), X + e * .665, .385, Z), box(.045, .08, .7, wood(1), X + e * .665, .68, Z));
  for (const [dx, dz, c] of [[-.35, .1, 0xe8e2d2], [.3, -.12, 0xe8e2d2], [.42, .16, 0x9c2f28]]) add('paint', cyl(.042, .036, .09, c, 14, X + dx, .81, Z + dz), cyl(.036, .036, .004, 0x5a3420, 14, X + dx, .8575, Z + dz)); add('paint', cyl(.026, .03, .15, 0xa8201c, 10, X + .02, .84, Z + .05), cyl(.008, .024, .05, 0xa8201c, 10, X + .02, .94, Z + .05), cyl(.026, .03, .14, 0x4a2a18, 10, X - .06, .835, Z - .01), cyl(.012, .024, .05, 0x222222, 10, X - .06, .93, Z - .01));
  const cloth = k.decal(k.put(k.card(1.05, .72), { at: [X, .752, Z], rot: [-Math.PI / 2, 0, 0] }), 256, 176, (c, w, h) => { c.fillStyle = '#e6e0d2'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(160,38,34,.55)'; for (let i = 0; i < 16; i += 2) { c.fillRect(i * 16, 0, 16, h); if (i < 11) c.fillRect(0, i * 16, w, 16); } }, { key: 'cab-cloth', rough: .9 });
  S.cloth = cloth; add('plain', k.rbox(1.0, .16, .34, .02, 0x8b877d, 0, .05, 1.24)); garden(k, add);
  { // a striped awning over the hatch, on two iron stays
    const u0 = 1.54 - .62, n = 10, w = 1.24 / n, Y = 2.235, Q = 1.05; for (let i = 0; i < n; i++) { const c = i % 2 ? 0x1f5a43 : 0xd9d2bd, x = u0 + (i + .5) * w; add('cloth', k.put(box(w, .012, .56, c), { at: [x, Y - .1, Q + .262], rot: [.36, 0, 0] }), box(w * .96, .1, .01, c, x, Y - .24, Q + .523), k.put(cyl(w * .48, w * .48, .01, c, 10), { at: [x, Y - .29, Q + .523], rot: [Math.PI / 2, 0, 0] })); }
    for (const e of [-1, 1]) add('metal', k.rod([1.54 + e * .6, Y - .36, Q - .02], [1.54 + e * .6, Y - .2, Q + .51], .008, 0x2c2e2e)); }
  return aboard(k, add, 2.35, -1.75, .3);
}
// how much each side of the photo is brightened or calmed: [walls, roof], measured from the texture
const GAIN = {"nz":[[0.76,0.57,0.63],[1.73,1.61,2.04]],"pz":[[2.38,3.76,2.52],[3.7,3.22,2.25]],"px":[[2.38,3.7,2.57],[3.09,2.46,1.75]],"nx":[[0.7,0.53,0.54],[1.18,1.06,1]]};
const GREEN = [0x24634a, 0x225f46, 0x276850, 0x205b44], ROT = { pz: 0, nz: Math.PI, px: Math.PI / 2, nx: -Math.PI / 2 }, POSTS = [2.75, 1.93, 1.155, .377];
const mats = new Map(), v3 = a => `vec3(${a.map(n => n.toFixed(3)).join()})`;
/** The photo, evened out: the scanned light and shade is mostly taken off so that the game's own sun does the work, and gloss paint shines a little. */
function finish(k, m) {
  if (mats.has(m)) return mats.get(m); const q = m.clone(); mats.set(m, q); q.metalness = 0; q.side = k.THREE.DoubleSide;
  q.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vN0 = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN0; float cabGloss;').replace('#include <map_fragment>', `#include <map_fragment>
{ float wall = 1. - smoothstep(2.52, 2.62, vP.y); ${C.gable ? 'wall = max(wall, step(2.5, abs(vP.x)) * step(.8, abs(vN0.x)));' : ''}
  float e = smoothstep(-.05, .05, abs(vP.x) - 2.72 - abs(vP.z) + 1.04), r = smoothstep(.4, .7, abs(vN0.x)); vec2 h = smoothstep(-.12, .12, vP.xz);
  vec3 W = mix(mix(${v3(GAIN.nz[0])}, ${v3(GAIN.pz[0])}, h.y), mix(${v3(GAIN.nx[0])}, ${v3(GAIN.px[0])}, h.x), e), R = mix(mix(${v3(GAIN.nz[1])}, ${v3(GAIN.pz[1])}, h.y), mix(${v3(GAIN.nx[1])}, ${v3(GAIN.px[1])}, h.x), r);
  vec3 c = diffuseColor.rgb; const vec3 L = vec3(.21, .72, .07); cabGloss = wall * smoothstep(1.1, 1.8, c.g / max(c.r, .004)) * step(c.b, c.g); W = mix(vec3(dot(W, L)), W, cabGloss); c *= mix(R, W, wall); c = mix(c, vec3(dot(c, L)) * vec3(1.03, 1., .95), (1. - wall) * smoothstep(1., 1.25, c.b / max(c.g, .004)) * (1. - smoothstep(1.1, 1.35, c.g / max(c.r, .004))) * .75); c *= mix(1. / sqrt(1. + pow(dot(c, L) / .24, 2.)), 1., wall); c.b = mix(min(c.b, max(c.r, c.g * .62)), c.b, wall); diffuseColor.rgb = c / (1. + max(0., max(c.r, max(c.g, c.b)) - .45)); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(.92, .48, cabGloss);');
  };
  q.customProgramCacheKey = () => C.scan; return q;
}
/** Drops scraps of pavement and torn edges that came along with the scan. */
function clean(geo, far) {
  const p = geo.attributes.position, ix = geo.index.array, o = [], ok = i => { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); return !(far && y < 2.42) && C.keep(x, y, z, far) && !C.patches.some(([s, a, b, c, d]) => { const u = s === 'nz' ? -x : s === 'pz' ? x : s === 'px' ? -z : z, o = (s[1] === 'x' ? x : z) * (s[0] === 'p' ? 1 : -1) - C.out[s]; return u > a - .05 && u < b + .05 && y > c - .04 && y < d + .04 && o > -.25 && o < (y > 2.3 ? .1 : .4) && Math.abs(x) < 2.7 + (s[1] === 'x') && (s[1] === 'z' || Math.abs(z) < C.out.pz - .1); }); }; for (let i = 0; i < ix.length; i += 3) if (+ok(ix[i]) + ok(ix[i + 1]) + ok(ix[i + 2]) >= (far && [0, 1, 2].every(j => p.getY(ix[i + j]) > 2.2) ? 1 : 3) && [0, 1, 2].every(j => Math.abs(p.getX(ix[i + j])) < 3.5)) o.push(ix[i], ix[i + 1], ix[i + 2]);
  const g = geo.clone(); g.setIndex(o); const q = g.attributes.position = p.clone(); // and pushes the scanned panes back, behind the new glass
  const cuts = [...C.windows.map(([s, u, , only]) => [s, u, C.rails[s][only ? 0 : 1] - .06, 2.62, .41]), ...(C.hatch ? [[C.hatch[0], C.hatch[1], C.hatch[2] - .06, C.hatch[3] + .06, C.hatch[4] / 2 + .05]] : [])];
  for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i); for (const [s, u, y0, y1, h] of cuts) { const e = s[1] === 'x', sg = s[0] === 'p' ? 1 : -1, d = (e ? x : z) * sg - C.out[s], w = s === 'pz' ? x : s === 'nz' ? -x : s === 'px' ? -z : z; if (y > y0 && y < y1 && Math.abs(w - u) < h && d < .025 && d > -.085) { const D = (C.out[s] - .085) * sg; e ? q.setX(i, D) : q.setZ(i, D); } } }
  return g;
}
/** What is behind the glass: 0 net curtains, 1 the galley with its urn and mugs, 2 a cabbie in a flat cap, 3 a frosted fanlight. Lit after dark. */
function rooms(c, W, H) {
  const w = W / 2, h = H / 2, warm = (x, y, a, b) => { const g = c.createRadialGradient(x + w * .5, y + h * .3, 10, x + w * .5, y + h * .45, w * .75); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x, y, w, h); };
  const folds = (x, y, x0, x1) => { for (let i = x0; i < x1; i += 7) { const s = Math.sin(i * .16) * .5 + Math.sin(i * .37) * .5; c.fillStyle = s > 0 ? `rgba(255,240,205,${s * .22})` : `rgba(70,40,15,${-s * .3})`; c.fillRect(x + i, y, 7, h); } };
  warm(0, 0, '#e4d9bf', '#a39171'); folds(0, 0, 0, w); c.fillStyle = 'rgba(90,55,25,.35)'; c.fillRect(0, h * .9, w, h * .1);
  warm(w, 0, '#d9c294', '#6b5136'); c.fillStyle = '#4a2c16'; c.fillRect(w, h * .3, w, 7); c.fillRect(w, h * .62, w, 8); c.fillStyle = 'rgba(40,22,10,.55)'; c.fillRect(w, h * .82, w, h * .18);
  for (let i = 0; i < 9; i++) { c.fillStyle = ['#efe6d2', '#b8362c', '#e8dcc0', '#3f6f8c'][i % 4]; c.fillRect(w + 18 + i * 27, h * .3 - 24, 17, 24); if (i < 5) { c.fillStyle = ['#a8201c', '#5c3218', '#d9b13c', '#a8201c', '#4d6b34'][i]; c.fillRect(w + 16 + i * 17, h * .62 - 38, 11, 38); } }
  { const g = c.createLinearGradient(w + 150, 0, w + 222, 0); g.addColorStop(0, '#6e6458'); g.addColorStop(.35, '#fff4dc'); g.addColorStop(1, '#5a4c3e'); c.fillStyle = g; c.fillRect(w + 150, h * .4, 72, h * .42); c.fillRect(w + 162, h * .36, 48, 14); c.fillStyle = '#2a1a10'; c.fillRect(w + 180, h * .72, 12, 16); c.fillStyle = 'rgba(255,246,225,.25)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(w + 186 + Math.sin(i) * 12, h * .32 - i * 15, 9 + i * 3, 0, 7); c.fill(); } }
  warm(0, h, '#dccba6', '#8f7650'); folds(0, h, 0, 46); folds(0, h, w - 46, w); const X = w * .5, el = (col, x, y, a, b, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
  el('#33414f', X, h * 2.03, 84, 82); el('#a87552', X, h * 1.7, 15, 22); el('#b98360', X, h * 1.58, 24, 31); el('#8d8880', X + 3, h * 1.53, 25, 20); el('#b98360', X - 5, h * 1.6, 20, 26); el('#4d463c', X + 2, h * 1.45, 36, 15, .06); el('#3f392f', X - 20, h * 1.49, 24, 6, -.12); el('#33414f', X - 46, h * 1.86, 17, 34, .5); el('#b98360', X - 42, h * 1.73, 11, 11); c.fillStyle = '#efe9da'; c.fillRect(X - 52, h * 1.66, 21, 25);
  warm(w, h, '#d8c396', '#9c8152'); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(255,236,190,${.05 + (i % 7) * .012})`; c.fillRect(w + (i * 97) % w, h + (i * 61) % h, 14, 5); }
}
const pick = (g, n) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (n % 2) * .5 + .004 + u.getX(i) * .492, (n < 2 ? .5 : 0) + .004 + u.getY(i) * .492); return g; };
/** Chalk boards and cards, six to a sheet: 0 breakfast, 1 drinks, 2 opening times, 3 the pavement board, 4 name plate, 5 a paper card. */
function slates(c, W, H) {
  const w = W / 3, h = H / 2, t = (n, s, y, z, col) => { c.font = `600 ${z}px ${k_FONT}`; c.fillStyle = col; c.fillText(s, (n % 3 + .5) * w, (n > 2 ? h : 0) + y * h); }; c.textAlign = 'center';
  for (let n = 0; n < 6; n++) { const x = n % 3 * w, y = n > 2 ? h : 0; c.fillStyle = n === 4 ? '#e9e3d0' : n === 5 ? '#efeade' : '#22272a'; c.fillRect(x, y, w, h); if (n < 4) { c.fillStyle = 'rgba(255,255,255,.045)'; for (let i = 0; i < 26; i++) c.fillRect(x + (i * 53) % (w - 80), y + (i * 97) % (h - 6), 80, 5); c.strokeStyle = '#5b3d25'; c.lineWidth = 12; c.strokeRect(x + 6, y + 6, w - 12, h - 12); } }
  const P = '#e9e5d8', G = '#f0c95a', M = '#9fd0a8', list = (n, a, y0, col = P) => a.forEach((s, i) => t(n, s, y0 + i * .105, 32, col));
  t(0, 'BREAKFAST', .17, 46, G); list(0, ['Bacon roll', 'Egg & bacon roll', 'Sausage bap', 'Beans on toast', 'Bubble & squeak', 'Bread pudding'], .32); t(0, 'red or brown sauce?', .945, 26, M);
  t(1, 'HOT DRINKS', .17, 46, G); list(1, ['Tea', 'Big tea', 'Coffee', 'Hot chocolate', 'Soup of the day'], .33); t(1, 'mind out, it’s hot', .9, 28, M);
  t(2, 'OPEN', .24, 78, P); list(2, ['Monday to Friday', '7 till 3'], .42, G); list(2, ['Cabbies inside', 'Everyone else', 'at the hatch'], .68, M);
  t(3, 'TEA', .26, 92, P); t(3, '& bacon rolls', .4, 42, G); list(3, ['Egg sandwich', 'Sausage bap', 'Bread pudding'], .54); t(3, 'ALL WELCOME', .88, 38, M);
  c.strokeStyle = '#1d4c39'; c.lineWidth = 10; c.strokeRect(w + 14, h + 14, w - 28, h - 28); t(4, 'CABMEN’S', .42, 56, '#1d4c39'); t(4, 'SHELTER', .66, 60, '#1d4c39');
  t(5, 'PLEASE', .25, 44, '#8c2620'); list(5, ['return your', 'mugs to', 'the hatch', '', 'Thank you'], .4, '#2a2c30');
}
let k_FONT = 'sans-serif';
const cell = (g, n) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (n % 3 + .004 + u.getX(i) * .992) / 3, (n > 2 ? 0 : .5) + .002 + u.getY(i) * .496); return g; };
/** A folding chalk board on the pavement. */
function aboard(k, add, x, z, yaw) {
  const lean = (g, a) => k.put(k.put(g, { rot: [-.16, 0, 0], at: [0, .46, .13] }), { rot: [0, yaw + a, 0], at: [x, 0, z] });
  for (const a of [0, Math.PI]) add('matte', lean(k.box(.6, .88, .03, 0x5b3d25), a)); return [0, Math.PI].map(a => lean(cell(k.card(.52, .78, 0, .01, .0165), 3), a));
}

export async function build(k, detail) {
  k_FONT = k.FONT; const far = detail > 0, { box, put, rod, hash } = k, parts = {}, add = (slot, ...g) => (parts[slot] ??= []).push(...g.flat(3)), panes = [];
  const extra = (await k.scan(C.scan + (far ? '_far' : ''))).map(p => ({ geo: clean(p.geo, far), mat: finish(k, p.mat) }));
  // on a wall: u runs to the right as you face it, y up, d out from the face of the timber
  const on = (s, g) => put(g, { rot: [0, ROT[s], 0], at: s[1] === 'z' ? [0, 0, s === 'pz' ? C.out.pz : -C.out.nz] : [s === 'px' ? C.out.px : -C.out.nx, 0, 0] });
  const bar = (s, u0, u1, y0, y1, d0, d1, hex) => add('matte', on(s, box(u1 - u0, y1 - y0, d1 - d0, hex, (u0 + u1) / 2, (y0 + y1) / 2, (d0 + d1) / 2)));
  const green = (i, j) => GREEN[Math.floor(hash(i, j) * 4)], top = C.eave ? C.eave.lo + .04 : 2.66;

  if (!far) add('matte', box(C.out.px * 2 - .3, 2.3, C.out.pz * 2 - .3, 0x10211a, 0, 1.4, 0)); // a dark lining, so that no daylight shows through a joint
  add('plain', box(C.skirt[0] * 2, C.skirt[2] + .12, C.skirt[1] * 2, C.skirt[3], 0, C.skirt[2] / 2 - .06, 0));
  // ---- windows
  for (const [s, u, pic, only] of C.windows) {
    const [r0, r1] = C.rails[s], end = s[1] === 'x', w = end ? .6 : .66, set = (y0, y1, n, nx, ny) => {
      panes.push(on(s, pick(k.card(w, y1 - y0, u, (y0 + y1) / 2, -.04), n))); if (far) return;
      const a = u - w / 2, b = u + w / 2, g = GREEN[1]; bar(s, a - .03, a + .015, y0 - .03, y1 + .03, -.09, -.004, g); bar(s, b - .015, b + .03, y0 - .03, y1 + .03, -.09, -.004, g); bar(s, a, b, y0 - .03, y0 + .015, -.09, .012, g); bar(s, a, b, y1 - .015, y1 + .03, -.09, -.004, g);
      for (let i = 1; i < nx; i++) bar(s, a + w * i / nx - .011, a + w * i / nx + .011, y0, y1, -.06, -.02, g); for (let i = 1; i < ny; i++) bar(s, a, b, y0 + (y1 - y0) * i / ny - .011, y0 + (y1 - y0) * i / ny + .011, -.06, -.022, g);
    };
    if (!only) set(r1 + .075, r0 - .075, pic, 3, 2); set(r0 + .065, C.transomTop, 3, 3, 1);
  }
  if (C.hatch) { const [s, u, y0, y1, w] = C.hatch; panes.push(on(s, pick(k.card(w, y1 - y0, u, (y0 + y1) / 2, -.03), 1))); if (!far) { for (const e of [-1, 1]) bar(s, u + e * w / 2 - .025, u + e * w / 2 + .025, y0 - .03, y1 + .03, -.1, .05, GREEN[0]); bar(s, u - w / 2, u + w / 2, y1, y1 + .05, -.1, .05, GREEN[0]); bar(s, u - w / 2 - .06, u + w / 2 + .06, y0 - .045, y0, -.1, .2, GREEN[2]); } }
  const lit = k.decal(k.merge(panes), 512, 512, rooms, { glow: 1.7, key: 'cab-rooms', rough: .22 }); lit.mat.emissive.set(0xffb468); extra.push(lit);
  if (C.lamp) { const [s, u, y] = C.lamp; add('glow', on(s, box(.2, .09, .05, 0xffdf9e, u, y, .03))); if (!far) add('metal', on(s, k.rbox(.24, .13, .05, .01, 0x2a2c2c, u, y, .005))); }

  // ---- the oak frame: posts, rails and studs, each a slightly different green
  if (!far) for (const s of ['nz', 'pz', 'px', 'nx']) {
    const end = s[1] === 'x', half = end ? C.out[s === 'px' ? 'pz' : 'nz'] : C.out.px, us = end ? [-half + .045, -.36, .36, half - .045] : POSTS.flatMap(p => [-p, p]).sort((a, b) => a - b), R = C.rails[s], foot = C.skirt[2] - .01;
    us.forEach((u, i) => { const e = i === 0 || i === us.length - 1, w = e ? .05 : .034; bar(s, u - w, u + w, foot, top, -.07, e ? .012 : 0, green(i, s.charCodeAt(0) + 3)); });
    for (let i = 0; i < us.length - 1; i++) {
      const a = us[i] + .03, b = us[i + 1] - .03, door = s === C.door && i === 3, hatch = C.hatch && s === C.hatch[0];
      R.forEach((y, j) => { if (door && j) return; if (hatch && j === 1 && i > 0) return; bar(s, a, b, y - .03, y + .03, -.07, -.006, green(i + 9, j)); bar(s, a, b, y + .028, y + .042, -.07, .014, GREEN[2]); });
      bar(s, a, b, foot, foot + .05, -.07, -.012, green(i, 5)); if (!end && i % 2 === 0) bar(s, (a + b) / 2 - .02, (a + b) / 2 + .02, R[1] + .04, R[0] - .03, -.07, -.022, green(i, 8));
    }
  }
  if (far) { // from a distance: green box, corner posts, studs, two rails and a door
    const O = C.out; add('matte', box(O.px + O.nx - .12, 2.55, O.pz + O.nz - .12, 0x1f5a43, 0, 1.36, 0));
    for (const s of ['nz', 'pz', 'px', 'nx']) { const h = s[1] === 'x' ? O.pz : O.px, R = C.rails[s]; for (const u of s[1] === 'x' ? [-h + .05, -.37, .37, h - .05] : POSTS.flatMap(v => [-v, v])) bar(s, u - .035, u + .035, .15, top, -.07, 0, 0x2b6b53); for (const y of R) bar(s, -h, h, y - .035, y + .035, -.07, .006, 0x2b6b53); }
    bar(C.door, -.36, .36, .2, C.rails[C.door][0] - .03, -.07, .01, 0x2a6e54); for (const [s, u, y, w, h, d, n] of C.boards) bar(s, u - w / 2, u + w / 2, y - h / 2, y + h / 2, -.03, Math.max(d, .012), n === 5 || C.newDoor && n === 4 ? 0xd8d2c2 : 0x25292a);
    if (C.newDoor) { for (const [x, y, z, r] of [[-1.54, 1.5, 1.2, .24], [2.92, 1.5, 0, .24], [-2.92, 1.5, 0, .24], [-.62, .55, 1.24, .24], [.62, .55, 1.24, .24], [-2.55, 1.85, 1.35, .2], [2.55, 1.85, 1.35, .2]]) add('leaf', put(k.paint(new k.THREE.OctahedronGeometry(r, 1), 0x3d6130), { at: [x, y, z] })); add('cloth', put(box(1.24, .02, .56, 0x9fb09c), { at: [1.54, 2.13, 1.31], rot: [.36, 0, 0] })); add('matte', box(1.7, .05, .7, 0x8f6a56, -1.75, .73, 1.78), box(1.7, .4, .06, 0x5d472f, -1.75, .24, 1.78), box(1.7, .04, .24, 0x6d5236, -1.75, .44, 2.4)); }
  }
  // ---- fresh boarding over holes
  if (!far) for (const [s, u0, u1, y0, y1] of C.patches) { const n = far ? 1 : 7, w = (u1 - u0) / n; for (let i = 0; i < n; i++) bar(s, u0 + i * w + (far ? 0 : .003), u0 + (i + 1) * w - (far ? 0 : .003), y0, y1, -.075, -.045, GREEN[Math.floor(hash(i, u0 * 9 | 0) * 2)]); if (!far) bar(s, u0, u1, y0, y1, -.08, -.055, 0x163f2f); }

  // ---- eaves: soffit, fascia and two courses of shingles
  if (C.eave) {
    const { x, z, lo, hi, moss } = C.eave, h = hi - lo; for (const e of [-1, 1]) { add('matte', box(x * 2 - .04, h, .035, GREEN[1], 0, (lo + hi) / 2, e * (z - .035)), box(.035, h, z * 2 - .04, GREEN[1], e * (x - .035), (lo + hi) / 2, 0), box(x * 2 - .1, .02, z - 1, 0x1b4c39, 0, lo + .03, e * (z + 1) / 2 - e * .03), box(x - 2.7, .02, 2.1, 0x1b4c39, e * (x + 2.7) / 2 - e * .03, lo + .03, 0)); }
    const slope = Math.atan(.82), run = (len, dist, turn) => { const n = far ? 1 : Math.round(len / .125), w = len / n; for (let j = 0; j < (far ? 1 : 2); j++) for (let i = 0; i < n; i++) { const u = (i + .5) * w - len / 2, wob = far ? 0 : hash(i + j * 50, turn * 7 | 0), L = .2 + wob * .02, back = far ? .1 : .09 + j * .125 - wob * .014; if (!far && Math.abs(u) > len / 2 - back - w * .25) continue; add('matte', put(put(box(w - (far ? 0 : .006 + wob * .01), .018, L, moss[Math.floor(hash(i, j + 3 + (turn * 5 | 0)) * moss.length)]), { rot: [slope + (wob - .5) * .05, 0, 0], at: [u, hi + .015 + back * .82, dist - back] }), { rot: [0, turn, 0] })); } };
    run(x * 2 + .06, z + .035, 0); run(x * 2 + .06, z + .035, Math.PI); run(z * 2 + .06, x + .035, Math.PI / 2); run(z * 2 + .06, x + .035, -Math.PI / 2);
    if (!far) for (const a of [-1, 1]) for (const b of [-1, 1]) add('matte', rod([a * (x + .03), hi + .03, b * (z + .03)], [a * (x - .27), hi + .28, b * (z - .27)], .055, moss[1], .045, 6)); // hip tiles
  }
  // ---- the rail for tethering the horses
  if (C.tether && !far) {
    const [y0, m] = C.tether, X = C.out.px + .055, Zn = -C.out.nz - .055, Zp = C.out.pz + .055, p = (x, z) => [x, y0 + m * x, z], q = [p(-X, Zn), p(X, Zn), p(X, Zp), p(-X, Zp)]; const dw = s => C.door === s;
    for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], gap = (i === 0 && dw('nz')) || (i === 2 && dw('pz')); if (gap) { const d = Math.sign(b[0] - a[0]); add('metal', rod(a, p(-d * .4, a[2]), .017, 0x3a3d3f, .017, 8), rod(p(d * .4, a[2]), b, .017, 0x3a3d3f, .017, 8)); } else add('metal', rod(a, b, .017, 0x3a3d3f, .017, 8)); add('metal', k.ball(.024, 0x3a3d3f, ...a)); }
    for (const u of POSTS.flatMap(v => [-v, v])) for (const z of [Zn, Zp]) add('metal', rod(p(u, z), p(u, z - Math.sign(z) * .07), .013, 0x3a3d3f, .013, 6));
  }
  if (!far) {
    const signs = [...extras(k, C, add)]; if (C.cloth) extra.push(C.cloth);
    for (const [s, u, y, w, h, d, n] of C.boards) { bar(s, u - w / 2 - .012, u + w / 2 + .012, y - h / 2 - .012, y + h / 2 + .012, d - .03, d, n > 3 ? 0xd8d2c2 : 0x4a3220); signs.push(on(s, cell(k.card(w, h, u, y, d + .002), n))); }
    if (signs.length) extra.push(k.decal(k.merge(signs.flat(3)), 1152, 1024, slates, { key: 'cab-slates', rough: .85 }));
    if (C.newDoor) add('metal', on(C.door, k.rbox(.035, .16, .014, .005, 0xb08d45, .27, 1.05, -.036)), on(C.door, rod([.27, 1.07, -.02], [.17, 1.07, -.02], .009, 0xb08d45)));
  }
  return { joints: { hut: { at: [C.at[0], 0, C.at[1]], rot: [0, C.turn, 0], parts, extra } } };
}
