// Belisha beacon: the striped post and flashing amber globe at every zebra crossing. 2.9 m tall, ring faces the traffic (-z and +z).
export const meta = {
  id: 'belisha_beacon', name: 'Belisha beacon',
  about: 'Named after Leslie Hore-Belisha, the Minister of Transport who brought these amber globes to crossings in 1934.',
  kind: 'street', demo: { on: 1 },
};
const Y = 2.7, R = .153;                // globe centre and radius; the halo tops out just over 2.9 m
const BLACK = 0x15171a, WHITE = 0xe6e4dc;
export function build(k, detail) {
  const seg = detail ? 4 : 8, gs = detail ? 7 : 16, rs = detail ? 8 : 22;
  // a lathe leaves zero-area triangles at the crown: drop them
  const solid = g => { const P = g.attributes.position, keep = [], v = i => new k.THREE.Vector3().fromBufferAttribute(P, i); for (let i = 0; i < P.count; i += 3) if (v(i + 1).sub(v(i)).cross(v(i + 2).sub(v(i))).length() > 1e-7) keep.push(i, i + 1, i + 2); for (const a of Object.values(g.attributes)) { const n = a.itemSize, A = new a.array.constructor(keep.length * n); keep.forEach((q, i) => { for (let j = 0; j < n; j++) A[i * n + j] = a.array[q * n + j]; }); a.array = A; a.count = keep.length; } return g; };
  // globe profile, open at the neck; bands are closer together near the crown so the top stays round
  const globe = (r, hex) => { const p = []; for (const a of detail ? [-1, .25, Math.PI / 2] : [-1, -.36, .24, .74, 1.15, Math.PI / 2]) { p.push([Math.max(0, Math.cos(a) * r), Math.sin(a) * r]); } return solid(k.lathe(p, hex, gs)); };
  // flat rings facing -z and +z between radii a and b, at depth za (inner edge) and zb (outer edge)
  const disc = (a, b, za, zb, hex) => [1, -1].map(q => k.put(k.lathe([[b, zb], [a, za]], hex, rs), { rot: [q * Math.PI / 2, 0, 0] }));
  // striped post: the foot and the lowest band are black, then 0.3 m bands
  const post = [], edge = detail ? [[.055, 0], [.038, .735]] : [[.057, 0], [.057, .68], [.038, .735]];
  post.push(k.shade(k.lathe(edge, BLACK, seg), (x, y, z, c) => { if (y < .05) c.lerp(new k.THREE.Color(0x4a4740), .55); }));
  for (let i = 0; i < 6; i++) post.push(k.shade(k.lathe([[.038, .735 + i * .3], [.038, 1.035 + i * .3]], i % 2 ? BLACK : WHITE, seg), (x, y, z, c) => { if (!(i % 2)) c.multiplyScalar(y < .9 ? .8 : y < 1.4 ? .92 : 1); }));
  if (!detail) post.push(k.lathe([[.1, 0], [.057, .028]], 0x24262a, seg));   // foot flange
  // dark cup that holds the globe
  post.push(k.lathe(detail ? [[.038, 2.51], [.08, 2.578]] : [[.038, 2.508], [.075, 2.531], [.093, 2.573]], 0x1b1d20, detail ? 4 : 10));
  // halo housing: a slim black disc that sits round the globe like the ring of Saturn
  const O = .226, rim = k.put(k.lathe([[O, -.012], [O, .012]], BLACK, rs), { rot: [Math.PI / 2, 0, 0] });
  const faces = disc(.146, O, .024, .012, BLACK).map(g => k.shade(g, (x, y, z, c) => { if (Math.hypot(x, y) > .18) c.set(0x7a5420); }));
  const ring = k.put(detail ? faces : [rim, ...faces], { at: [0, Y, 0] });
  const lens = k.shade(globe(R, 0xffae2a), (x, y, z, c) => c.multiplyScalar(.88 + .14 * (y / R)));
  // lit globe: hot in the middle where the lamp is, deeper amber towards the edge seen by traffic
  const lit = k.shade(globe(R * 1.012, 0xff6a00), (x, y, z, c) => c.lerp(new k.THREE.Color(0xff9a1e), Math.abs(z / R) ** 2 * .8).multiplyScalar(.72 + .28 * Math.abs(z / R)));
  return {
    parts: { paint: [post, ring, k.put(lens, { at: [0, Y, 0] })] },
    // the lit globe and LED ring are a hair larger than the dark ones; when off they shrink out of sight inside the globe
    joints: { globe: { at: [0, Y, 0], parts: { signal: [lit, ...disc(.183, .213, .0215, .0165, 0xffa030)] } } },
    // s.on 0..1; left out, it flashes by itself, a little under once a second
    animate(J, t, s) { const on = s.on ?? (((t * .8) % 1 + 1) % 1 < .55 ? 1 : 0); J.globe.scale.setScalar(on > .5 ? 1 : .5); },
  };
}
