// Plane leaves under a tree, a drift 2.4 m across, lying flat. Each is a real five-pointed shape, a little curled.
export const meta = {
  id: 'fallen_leaves', name: 'Fallen plane leaves', kind: 'street',
  about: 'London plane trees shed leaves and bark all year, which is how they get rid of the soot. The pavement gets it instead.',
  place: { max: 5000, at: 'beside', of: 'tree', off: .3, within: 2.2, both: true, chance: .55, size: [2.2, 1], out: .75, flat: true, face: 'other', solid: 0, order: 80, near: 26, far: 26, maxNear: 14, maxFar: 0, shadow: false },
};
export function build(k, detail) {
  const { hash, THREE } = k, P = [], C = [], c = new THREE.Color(), pt = [[0, -.5], [.14, -.2], [.46, -.26], [.3, .02], [.5, .26], [.2, .24], [0, .56], [-.2, .24], [-.5, .26], [-.3, .02], [-.46, -.26], [-.14, -.2]];
  for (let i = 0; i < (detail ? 8 : 58); i++) { const r = Math.sqrt(hash(i, 1)) * 1.2, a = hash(i, 2) * 6.283, x = Math.cos(a) * r, z = Math.sin(a) * r, s = .055 + hash(i, 3) * .085, b = hash(i, 4) * 6.283, cu = .18 + hash(i, 5) * .5, y = .008 + hash(i, 6) * .012; c.set([0x82704a, 0x8f7c50, 0x665338, 0x666b41, 0x565d38, 0x9a8557][Math.floor(hash(i, 7) * 6)]).multiplyScalar(.7 + hash(i, 8) * .4); const v = pt.map(([u, w]) => { const X = u * s, Z = w * s; return [x + X * Math.cos(b) - Z * Math.sin(b), y + (u * u + w * w) * s * cu, z + X * Math.sin(b) + Z * Math.cos(b)]; }); for (let j = 0; j < 12; j++) { const q = v[(j + 1) % 12], o = v[j]; P.push(x, y, z, ...q, ...o); for (let n = 0; n < 3; n++) C.push(c.r * (n ? 1.05 : .8), c.g * (n ? 1.05 : .8), c.b * (n ? 1.05 : .8)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); const N = new Float32Array(P.length); for (let i = 1; i < N.length; i += 3) N[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return { parts: { matte: [g] } };
}
