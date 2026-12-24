export const meta = {
  id: 'camel_bench', name: 'Camel bench', kind: 'street',
  about: "George Vulliamy's Embankment benches rest on kneeling cast-iron camels, an Egyptian touch to go with Cleopatra's Needle.",
};
// Slats on the scanned bench's own curve: [z, y, tilt, width, thickness], from the back rail down round the seat to the front edge.
const SLATS = [[.6734, .8241, -1.5708, .0629, .022], [.6262, .8752, -.1745, .0645, .0362], [.5617, .8516, .733, .0771, .0283], [.5176, .7816, 1.1868, .0692, .0212], [.4822, .7053, 1.1694, .0692, .0212], [.4374, .6314, .9948, .0708, .0212], [.3823, .5763, .733, .0677, .022], [.3052, .5283, .4363, .0661, .0205], [.2211, .5102, .0873, .0692, .0205], [.1369, .5189, -.2094, .0677, .0212], [.0574, .5322, -.3665, .0755, .022], [-.022, .5558, .1396, .0645, .0283], [-.081, .5079, 1.3614, .0582, .0236]];
const X0 = .013, X1 = 1.218, STRIPS = 8;

// Weathered red-brown paint: grain, sun-bleached arrises, bare patches, a bolt head at each end.
function timber(c, w, h) {
  const H = h / STRIPS;
  for (let s = 0; s < STRIPS; s++) {
    c.save(); c.translate(0, s * H); c.beginPath(); c.rect(0, 0, w, H); c.clip(); const r = i => hash(i, s * 7 + 3);
    c.fillStyle = `hsl(${8 + r(1) * 9},${22 + r(2) * 8}%,${29 + r(3) * 8}%)`; c.fillRect(0, 0, w, H);
    for (let i = 0; i < 260; i++) { const y = r(i + 10) * H, x = r(i + 300) * w, l = 40 + r(i + 600) * 420; c.fillStyle = r(i + 900) > .5 ? 'rgba(45,18,14,.13)' : 'rgba(214,160,146,.10)'; c.fillRect(x - 60, y, l, .6 + r(i + 1200) * 1.6); }
    for (let i = 0; i < 26; i++) { const x = r(i + 1500) * w, y = H * (.12 + r(i + 1600) * .76), l = 8 + r(i + 1700) ** 3 * 90; c.fillStyle = r(i + 1800) > .4 ? 'rgba(190,170,150,.38)' : 'rgba(52,34,28,.5)'; c.beginPath(); c.ellipse(x, y, l / 2, 1 + r(i + 1900) * 2.4, 0, 0, 7); c.fill(); }
    for (let i = 0; i < 420; i++) { // pale worn arrises along both long edges, in streaks that follow the grain
      const e = i % 2, d = r(i + 2100) ** 2.2 * H * .2, x = r(i + 2600) * w * 1.1 - w * .05, l = 14 + r(i + 3100) * 110; c.fillStyle = r(i + 3600) > .28 ? `rgba(196,164,142,${.12 + r(i + 4100) * .3})` : 'rgba(48,26,20,.28)'; c.fillRect(x, e ? H - d - 1.5 : d, l, 1 + r(i + 4600) * 1.8);
    }
    for (const x of [.018, .982]) { c.fillStyle = 'rgba(30,14,12,.55)'; c.beginPath(); c.ellipse(x * w, H / 2 + 1, 7.5, 9.5, 0, 0, 7); c.fill(); c.fillStyle = '#23242b'; c.beginPath(); c.ellipse(x * w, H / 2, 5.5, 7, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(150,152,168,.6)'; c.beginPath(); c.ellipse(x * w - 1, H / 2 - 2, 2, 2, 0, 0, 7); c.fill(); }
    c.restore();
  }
}
let hash;

export async function build(k, detail) {
  hash = k.hash; const { THREE } = k;
  const slat = ([z, y, tilt, w, t], i, side) => { // a plank with eased edges, running along x from the middle frame to one end
    const e = detail ? 0 : .0045, a = w / 2, b = t / 2, ring = detail ? [[-a, b], [a, b], [a, -b], [-a, -b]] : [[-a + e, b], [a - e, b], [a, b - e], [a, -b + e], [a - e, -b], [-a + e, -b], [-a, -b + e], [-a, b - e]];
    const n = ring.length, P = [], T = [], s = (i * 3 + (side > 0 ? 0 : 5)) % STRIPS, v = q => 1 - (s + .04 + .92 * (q / w + .5)) / STRIPS, x0 = X0, x1 = X1 - (i % 3) * .002;
    let narrow = false; // narrow faces take their grain from the middle of the strip
    const tri = (...q) => { for (const [x, p] of q) { P.push(x, p[1], p[0]); T.push((x - x0) / (x1 - x0), v(narrow ? p[1] * .9 + w * .1 : p[0])); } };
    for (let j = 0; j < n; j++) { const p = ring[j], q = ring[(j + 1) % n]; narrow = Math.abs(q[1] - p[1]) > Math.abs(q[0] - p[0]); tri([x0, p], [x0, q], [x1, q]); tri([x0, p], [x1, q], [x1, p]); } narrow = false;
    for (let j = 1; j < n - 1; j++) { tri([x1, ring[0]], [x1, ring[j]], [x1, ring[j + 1]]); tri([x0, ring[0]], [x0, ring[j + 1]], [x0, ring[j]]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.computeVertexNormals(); k.paint(g, 0xffffff);
    k.put(g, { at: [0, y - .0425, z], rot: [tilt, 0, 0] }); return side > 0 ? g : k.put(g, { scale: [-1, 1, 1] });
  };
  const wood = k.decal(k.merge(SLATS.flatMap((q, i) => [slat(q, i, 1), slat(q, i, -1)])), 1024, 512, timber, { key: 'camel-bench-timber', rough: .62 });
  wood.mat.polygonOffset = false; wood.mat.userData.noShadow = false;

  // the photographs were taken in flat light: lift the black paint a little and take the blue out of it
  const iron = { rough: .5, color: (x, y, z, c) => c.setRGB(1.8, 1.55, 1.1) };
  // stone body just inside the scanned plinth, and iron feet inside the scanned bases, so no gap shows where the photographs missed a spot
  const o = [[-1.52, .64], [1.515, .625], [1.515, -.52], [1.45, -.585], [1.37, -.612], [-1.37, -.572], [-1.46, -.54], [-1.52, -.47]], core = k.prism(o, -.06, 1, 0x4c4d44), Q = core.attributes.position;
  // the scanned paving falls 10% to the rear; stretch it upright until its top is level, as the real plinth is, and pull the ragged rear edge in under a kerb
  const TOP = .078, LOW = -.08, level = list => list.map(p => { const g = p.geo.clone(), P = g.attributes.position = p.geo.attributes.position.clone(); for (let i = 0; i < P.count; i++) { const z = P.getZ(i), t = (.4173 - .1007 * (z / 1.7 + .09) - .35) * 1.7, y = P.getY(i); if (detail && y > t + .02) continue; P.setXYZ(i, k.clamp(P.getX(i), -1.535, 1.53), Math.min(TOP + .006, LOW + (y - LOW) * (TOP - LOW) / (t - LOW)), Math.min(z, .655)); } return { ...p, geo: g }; });
  for (let i = 0; i < Q.count; i++) if (Q.getY(i) > .5) Q.setY(i, TOP - .012);
  const kerb = []; for (let i = 0, x = -1.535; i < 5; i++) { const w = [.66, .58, .67, .55, .605][i], h = TOP + .066 + k.hash(i, 4) * .004; kerb.push(k.box(w - .006, h, .1, [0x64645e, 0x6e6d66, 0x5b5c55, 0x68675f, 0x605f59][i], x + w / 2, h / 2 - .06, .655)); x += w; }
  core.computeVertexNormals(); const feet = k.mirror(k.box(.16, .13, .655, 0x1b1b1f, 1.2172, .069, .147));
  if (detail) return { parts: { plain: [core, kerb] }, extra: [wood, level(await k.scan('camel_bench_far', { color: (x, y, z, c) => c.setScalar(1.35) }))] };
  const [end, mid, base] = await Promise.all([k.scan('camel_bench', iron), k.scan('camel_bench_mid', iron), k.scan('camel_bench_base', { color: (x, y, z, c) => c.setScalar(1.3) })]);
  const other = end.map(p => { // the same camel, mirrored, for the far end
    const g = p.geo.clone(), P = g.attributes.position, N = g.attributes.normal, I = g.index.array; for (let i = 0; i < P.count; i++) { P.setX(i, -P.getX(i)); N.setX(i, -N.getX(i)); }
    for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } return { geo: g, mat: p.mat, tag: p.tag };
  });
  return { parts: { plain: [core, kerb], paint: feet }, extra: [wood, end, other, mid, level(base)] };
}
