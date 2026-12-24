// Turns a formula into triangles, cuts them along lines, thins them out.
import { MeshoptSimplifier as Simp } from 'meshoptimizer';
await Simp.ready;
/** Surface nets on the half x >= 0, then every corner slid onto the true surface. Returns { P: flat positions, T: [a, b, c, material, strips] }. */
export function skin(B, h, W) {
  const [z0, y0, z1, y1] = B.box, X0 = -h * 1.5, Y0 = y0 - h * 2.3, Z0 = z0 - h * 2.3, nx = Math.ceil((W + .12 - X0) / h) + 1, ny = Math.ceil((y1 - Y0) / h) + 3, nz = Math.ceil((z1 - Z0) / h) + 5, V = new Float32Array(nx * ny * nz), id = (i, j, k) => (k * ny + j) * nx + i, C = new Int32Array(nx * ny * nz).fill(-1), P = [], T = [];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[id(i, j, k)] = B.F(X0 + i * h, Y0 + j * h, Z0 + k * h);
  const E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], o = q => [q & 1, q >> 1 & 1, q >> 2 & 1];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const v = []; let m = 0; for (let q = 0; q < 8; q++) { const [a, b, c] = o(q); v.push(V[id(i + a, j + b, k + c)]); if (v[q] < 0) m |= 1 << q; } if (!m || m === 255) continue; let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]), A = o(a), D = o(b); x += A[0] + (D[0] - A[0]) * t; y += A[1] + (D[1] - A[1]) * t; z += A[2] + (D[2] - A[2]) * t; n++; } C[id(i, j, k)] = P.length / 3; P.push(...B.onto([X0 + (i + x / n) * h, Y0 + (j + y / n) * h, Z0 + (k + z / n) * h])); }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) [b, d] = [d, b]; T.push([a, b, c, 0, 0], [a, c, d, 0, 0]); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = V[id(i, j, k)] < 0; if (a !== V[id(i + 1, j, k)] < 0) quad(C[id(i, j - 1, k - 1)], C[id(i, j, k - 1)], C[id(i, j, k)], C[id(i, j - 1, k)], !a); if (a !== V[id(i, j + 1, k)] < 0) quad(C[id(i - 1, j, k - 1)], C[id(i - 1, j, k)], C[id(i, j, k)], C[id(i, j, k - 1)], !a); if (a !== V[id(i, j, k + 1)] < 0) quad(C[id(i - 1, j - 1, k)], C[id(i, j - 1, k)], C[id(i, j, k)], C[id(i - 1, j, k)], !a); }
  return { P, T };
}
/** Cuts all triangles that pass `test` along f = 0. */
export function cut(M, f, test = () => true, slide) {
  const { P } = M, val = new Map(), at = i => { let v = val.get(i); if (v === undefined) { v = f(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); if (Math.abs(v) < 1e-5) v = 0; val.set(i, v); } return v; }, mid = new Map(), split = (a, b) => { const k = a < b ? a * 4194304 + b : b * 4194304 + a; let m = mid.get(k); if (m === undefined) { let lo = a, hi = b; const u = at(a), v = at(b); let t = u / (u - v); let p = [0, 1, 2].map(c => P[a * 3 + c] + (P[b * 3 + c] - P[a * 3 + c]) * t); for (let i = 0; i < 2; i++) { const w = f(...p); if (Math.abs(w) < 1e-5) break; if ((w < 0) === (u < 0)) { const s = w / (w - v); p = p.map((x, c) => x + (P[b * 3 + c] - x) * s); } else { const s = w / (w - u); p = p.map((x, c) => x + (P[a * 3 + c] - x) * s); } } if (slide) p = slide(p); m = P.length / 3; P.push(...p); val.set(m, 0); mid.set(k, m); } return m; }, out = [];
  for (const t of M.T) { if (!test(t, P)) { out.push(t); continue; } const v = [at(t[0]), at(t[1]), at(t[2])]; if (Math.min(...v) >= 0 || Math.max(...v) <= 0) { out.push(t); continue; }
    const r = [[], []]; for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3], u = v[i], w = v[(i + 1) % 3]; if (u <= 0) r[0].push(a); if (u >= 0) r[1].push(a); if (u * w < 0) { const m = split(a, b); r[0].push(m); r[1].push(m); } }
    for (const q of r) for (let i = 1; i < q.length - 1; i++) out.push([q[0], q[i], q[i + 1], t[3], t[4]]); }
  M.T = out; return M;
}
export const middle = (t, P) => [0, 1, 2].map(c => (P[t[0] * 3 + c] + P[t[1] * 3 + c] + P[t[2] * 3 + c]) / 3);
/** Fewer triangles for the same shape. verts = [{ p, n, a: extra numbers, g: group }], tris = [a, b, c]; borders between groups stay closed. */
export function thin(verts, tris, target, err, wn = .5, wa = 1) {
  const n = verts.length, na = verts[0].a.length, pos = new Float32Array(n * 3), S = 4 + na, at = new Float32Array(n * S); verts.forEach((v, i) => { pos.set(v.p, i * 3); at.set(v.n, i * S); at[i * S + 3] = v.g; at.set(v.a, i * S + 4); });
  const [ix, e] = Simp.simplifyWithAttributes(Uint32Array.from(tris.flat()), pos, 3, at, S, [wn, wn, wn, 0, ...Array(na).fill(wa)], null, Math.floor(target) * 3, err, ['ErrorAbsolute']); const map = new Map(), V = [], T = []; for (let i = 0; i < ix.length; i += 3) T.push([ix[i], ix[i + 1], ix[i + 2]].map(k => { if (!map.has(k)) { map.set(k, V.length); V.push(verts[k]); } return map.get(k); })); return { verts: V, tris: T, e };
}
