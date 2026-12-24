// Allies, New Bond Street (Lawrence Holofcener, 1995). The two bronze men are a cleaned-up scan; the teak bench is built from measurements of it.
const FACE = -57.4 * Math.PI / 180, C = Math.cos(FACE), S = Math.sin(FACE); // they sit with their backs to the shops and look across the street
const out = ([x, z]) => [+(x * C + z * S).toFixed(2), +(-x * S + z * C).toFixed(2)]; // bench frame (x along the bench, z towards their feet) to the map
export const meta = {
  id: 'allies_bench', name: 'Allies',
  about: 'Roosevelt and Churchill have been sharing this Bond Street bench since 1995, with a gap left just wide enough for you.',
  kind: 'landmark',
  at: [51.510456, -0.142509],
  replaces: [],
  solid: [[[-1.12, -.5], [1.12, -.5], [1.12, .74], [-1.12, .74]].map(out)],
};

const mats = {};
const lit = (m, k, key, code = '', power = '.26') => { m.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 aP, aN;').replace('#include <begin_vertex>', '#include <begin_vertex>\naP = position; aN = normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 aP, aN; uniform float uNight; float worn;').replace('#include <color_fragment>', '#include <color_fragment>\n' + code).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (code ? 'roughnessFactor = mix(.5, .3, worn);' : '')).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + (code ? 'metalnessFactor = mix(.35, .7, worn);' : '')).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n#ifdef USE_NORMALMAP_OBJECTSPACE\nnormal = normalize(normalMatrix * (texture2D(normalMap, vNormalMapUv).xyz * 2. - 1.));\n#endif').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .55) * uNight * ${power} * (.4 + .6 * clamp(.5 + aN.y * .5, 0., 1.));`); }; m.customProgramCacheKey = () => 'allies-' + key; m.name = 'allies-' + key; return m; };
/** Bronze: the photo keeps the brown patina and the gold that thousands of laps have rubbed bright. */
const two = (k, m) => { m.side = k.THREE.DoubleSide; return m; };
const bronze = (k, m) => mats[m.uuid] ??= lit(two(k, m.clone()), k, 'bronze', `{ vec3 c = diffuseColor.rgb; float l = dot(c, vec3(.3, .59, .11)); worn = smoothstep(.06, .3, l) * smoothstep(.12, .5, (c.r - c.b) / max(c.r, .001));
  vec3 ab = vec3(-.045, -.08, .06), ap = aP - vec3(.19, .97, .32); float fold = 1. - smoothstep(.045, .085, length(ap - ab * clamp(dot(ap, ab) / dot(ab, ab), 0., 1.2))); // the turned lapel, where the photo is all blotches
  float t = pow(max(l, .0005), .8) * .85 + .012; t = t > .2 ? .2 + (1. - exp(-(t - .2) * 3.)) * .2 : t; t = mix(t, .075, fold * .92); worn *= 1. - fold; c *= t / max(l, .0005); c = mix(t * vec3(1.24, 1., .68), c, (.3 + .45 * worn) * (1. - fold)); diffuseColor.rgb = mix(c, c * vec3(1.12, .98, .74), worn); }`);
/** Weathered teak, grain along u */
function teak(k) {
  if (mats.teak) return mats.teak; const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'), h = k.hash; g.fillStyle = '#8d7a68'; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 420; i++) { const y = h(i, 1) * 256, x = h(i, 2) * 1024, w = 200 + h(i, 3) * 800, d = h(i, 4) > .45; g.strokeStyle = d ? `rgba(48,32,22,${.08 + h(i, 5) * .28})` : `rgba(205,186,164,${.05 + h(i, 5) * .18})`; g.lineWidth = .6 + h(i, 6) * 2.4; for (const o of [0, -1024]) { g.beginPath(); g.moveTo(x + o, y); g.bezierCurveTo(x + o + w * .3, y + (h(i, 7) - .5) * 9, x + o + w * .7, y + (h(i, 8) - .5) * 9, x + o + w, y); g.stroke(); } }
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(28,18,12,${.3 + h(i, 9) * .4})`; g.fillRect(h(i, 10) * 900, h(i, 11) * 256, 40 + h(i, 12) * 120, 1.3); }
  const t = new k.THREE.CanvasTexture(c); t.colorSpace = k.THREE.SRGBColorSpace; t.wrapS = t.wrapT = k.THREE.RepeatWrapping; t.anisotropy = 8; return mats.teak = lit(new k.THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .72 }), k, 'teak', '', '.16');
}

/** The scan packer flung one point of the coat out on the pavement behind the bench. Tuck it back between its neighbours, so the coat has no hole. */
const clean = g => {
  const q = g.clone(), p = q.attributes.position = g.attributes.position.clone(), u = q.attributes.uv && (q.attributes.uv = g.attributes.uv.clone()), N = q.attributes.normal = g.attributes.normal.clone(), ix = g.index.array, bad = i => p.getZ(i) < -1.25, sum = [0, 0, 0, 0], own = new Map(), lost = new Set(); if (g.attributes.color) q.attributes.color = g.attributes.color.clone();
  for (let i = 0; i < ix.length; i += 3) { const t = [ix[i], ix[i + 1], ix[i + 2]], out = t.filter(bad), ok = t.filter(v => !bad(v)); if (!out.length) continue; for (const v of ok) { sum[0] += p.getX(v); sum[1] += p.getY(v); sum[2] += p.getZ(v); sum[3]++; } for (const v of out) { lost.add(v); if (!own.has(v)) own.set(v, []); own.get(v).push(...ok); } }
  const spur = i => p.getY(i) > 1.08 && Math.abs(p.getX(i) - .516) < .01 && Math.abs(p.getZ(i) - .028) < .01, o = []; for (let i = 0; i < ix.length; i += 3) if (![0, 1, 2].some(j => spur(ix[i + j]))) o.push(ix[i], ix[i + 1], ix[i + 2]); q.setIndex(o); // and a thorn on Roosevelt's fingertips
  if (!lost.size) return q; const at = sum.slice(0, 3).map(v => v / sum[3]);
  for (const v of lost) { p.setXYZ(v, ...at); const l = own.get(v); if (!l.length) continue; const m = (A, f) => l.reduce((s, i) => s + A[f](i), 0) / l.length; if (u) u.setXY(v, m(u, 'getX'), m(u, 'getY')); N.setXYZ(v, m(N, 'getX'), m(N, 'getY'), m(N, 'getZ')); }
  return q;
};

export async function build(k, detail) {
  const far = detail > 0, { put, plate, rbox, box, hash, shade } = k, W = []; let n = 0;
  const men = (await k.scan(far ? 'allies_bench_far' : 'allies_bench')).map(p => ({ geo: clean(p.geo), mat: bronze(k, p.mat), tag: p.tag }));

  // ---- the bench. Each board gets its own cut of the grain and its own shade of brown
  const TONES = [0xb7a48e, 0xa6917b, 0xc0ae98, 0x9f8a74, 0xb09a80];
  /** grain runs along axis a (0 x, 1 y, 2 z) */
  const grain = (g, a, tone) => { n++; if (g.index) g = g.toNonIndexed(); const P = g.attributes.position, N = g.attributes.normal, u = new Float32Array(P.count * 2), o = hash(n, 5), q = hash(n, 6), c = new k.THREE.Color(tone ?? TONES[Math.floor(hash(n, 3) * 5)]).multiplyScalar(.9 + hash(n, 4) * .2); for (let i = 0; i < P.count; i++) { const p = [P.getX(i), P.getY(i), P.getZ(i)], m = [N.getX(i), N.getY(i), N.getZ(i)].map(Math.abs); m[a] = -1; const f = m.indexOf(Math.max(...m)), b = 3 - a - f; u[i * 2] = p[a] * .95 + o; u[i * 2 + 1] = p[b] * 3.2 + q + f * .3; } g.setAttribute('uv', new k.THREE.BufferAttribute(u, 2)); k.paint(g, 0xffffff); const A = g.attributes.color; for (let i = 0; i < P.count; i++) c.toArray(A.array, i * 3); return g; };
  /** a board of size x, y, z with eased edges running along axis a */
  const board = (x, y, z, a, r = .006, tone) => grain(far ? box(x, y, z, 0xffffff) : plate([[-x / 2, -y / 2], [x / 2, -y / 2], [x / 2, y / 2], [-x / 2, y / 2]], z, 0xffffff, [], r), a, tone);
  /** outline [[z, y], ...] cut from timber t thick, standing at x */
  const cut = (pts, t, x, a, tone) => put(grain(put(plate(pts.map(([z, y]) => [-z, y]).reverse(), t, 0xffffff, [], far ? 0 : .006), { rot: [0, Math.PI / 2, 0] }), a, tone), { at: [x, 0, 0] });
  const lean = Math.atan(.213), X0 = .005, HALF = 1.004; // half the clear width between the posts
  for (const s of [-1, 1]) { const x = X0 + s * (HALF + .041);
    W.push(cut([[-.352, 0], [-.265, 0], [-.265, .49], [-.326, .79], [-.37, 1.0], [-.403, 1.05], [-.422, 1.07], [-.442, 1.07], [-.457, 1.05], [-.455, 1.02], [-.352, .52]], .086, x, 1)); // back post
    W.push(cut([[.209, 0], [.295, 0], [.295, .54], [.262, .575], [.247, .61], [.243, .675], [.174, .675], [.177, .59], [.209, .5]], .086, x, 1)); // front post
    W.push(cut([[-.3, .672], [.29, .672], [.312, .68], [.325, .71], [.318, .74], [.298, .766], [.265, .781], [.22, .787], [.17, .782], [.11, .768], [.05, .756], [0, .752], [-.05, .755], [-.12, .767], [-.19, .784], [-.24, .791], [-.33, .791]], .088, x, 2)); // arm
    W.push(put(board(.05, .062, .49, 2), { at: [x, .141, -.028] }), put(board(.05, .1, .49, 2), { at: [x, .405, -.028] }));
  }
  const L = HALF * 2 + .02, at = (g, y, z, rx = 0, x = X0) => W.push(put(g, { at: [x, y, z], rot: [rx, 0, 0] })), back = y => -.308 - (y - .5) * .213;
  at(board(L, .124, .046, 0, .012), .946, back(.946) + .002, -lean); // top rail
  at(board(L, .1, .036, 0, .008), .446, -.314); // rail below the back
  at(board(L, .12, .036, 0, .008), .388, .25); // front apron
  for (const [z, y, w, r] of [[-.23, .4545, .094, .13], [-.107, .447, .088, .04], [.012, .4445, .096, -.05], [.128, .451, .096, -.1], [.243, .4625, .1, -.04]]) at(board(L, .024, w, 0, .007), y, z, r);
  for (const x of [-.34, .345]) at(board(.045, .055, .54, 2), .405, -.03, 0, x);
  for (let i = 0; i < 16; i++) at(board(.057, .4, .018, 1, .004), .693, back(.693), -lean, X0 + (i - 7.5) * .1215);
  const bench = W.map(g => put(g, { rot: [0, FACE, 0] })); let wood = k.merge(bench);
  // rain-dark at the feet and in the angle of the seat, silvered on top
  shade(wood, (x, y, z, c) => c.multiplyScalar(.62 + .38 * Math.min(1, y / .3)));
  if (far) return { parts: {}, extra: [...men, { geo: wood, mat: teak(k) }] };
  // the plaque lies in the paving where you would put your feet
  const flat = g => put(put(g, { at: [.02, 0, .98] }), { rot: [0, FACE, 0] }), rim = flat(put(rbox(.66, .4, .02, .012, 0x4d3f2e), { rot: [-Math.PI / 2, 0, 0], at: [0, .002, 0] }));
  const words = k.decal(flat(put(k.card(.62, .36), { rot: [-Math.PI / 2, 0, 0], at: [0, .0135, 0] })), 768, 446, (c, w, h) => {
    c.fillStyle = '#43372a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${k.hash(i, 1) > .5 ? '120,96,62' : '20,15,10'},.12)`; c.fillRect(k.hash(i, 2) * w, k.hash(i, 3) * h, 30 + k.hash(i, 4) * 90, 2); }
    c.strokeStyle = c.fillStyle = '#b8955a'; c.lineWidth = 5; c.strokeRect(16, 16, w - 32, h - 32); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [t, y, px, sp] of [['ALLIES', 112, 112, '16px'], ['ROOSEVELT AND CHURCHILL', 218, 44, '3px'], ['TO COMMEMORATE', 292, 36, '4px'], ['50 YEARS OF PEACE', 338, 36, '4px'], ['1945 - 1995', 392, 36, '4px']]) { c.font = `600 ${px}px Georgia, 'Times New Roman', serif`; c.letterSpacing = sp; c.fillText(t, w / 2, y, w - 70); } }, { key: 'allies-plaque', rough: .45 });
  return { parts: { metal: rim }, extra: [...men, { geo: wood, mat: teak(k) }, words] };
}
