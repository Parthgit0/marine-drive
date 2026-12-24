// Reads the game's packed map files from node.
import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from './serve.mjs';
const TY = { float32: Float32Array, uint32: Uint32Array, int32: Int32Array, uint16: Uint16Array, int16: Int16Array, uint8: Uint8Array };
export function pack(n) { const b = Buffer.concat(JSON.parse(fs.readFileSync(path.join(ROOT, `public/data/${n}.json`), 'utf8')).map(s => Buffer.from(s, 'base64'))), a = new Uint8Array(b).buffer, hl = new DataView(a).getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(a, 8, hl))); const get = k => { const [t, o, l] = head.sections[k]; return new TY[t](a, 8 + hl + o, l); }, lines = k => { const at = get(k + '.at'), xy = get(k + '.xy'); return { n: at.length - 1, of: i => xy.subarray(at[i] * 2, at[i + 1] * 2) }; }; return { head, get, lines }; }
const LAT0 = 51.5080, LON0 = -0.1281, KX = Math.cos(LAT0 * Math.PI / 180) * 111320, KZ = 111260;
export const project = (lat, lon) => [(lon - LON0) * KX, -(lat - LAT0) * KZ], unproject = (x, z) => [LAT0 - z / KZ, LON0 + x / KX];
export function site(x, z, R) { // footprints and roads within R metres, relative to x,z (x east, z south)
  const B = pack('buildings'), S = pack('streets'), ring = B.lines('ring'), rs = B.get('rings'), h = B.get('h'), mh = B.get('mh'), nm = B.get('name'), names = S.head.names, r1 = v => Math.round(v * 10) / 10, buildings = [], roads = [];
  for (let i = 0; i < h.length; i++) { const p = ring.of(rs[i]); let near = 1e9, a = 0; for (let j = 0; j < p.length; j += 2) { near = Math.min(near, Math.hypot(p[j] - x, p[j + 1] - z)); const q = (j + 2) % p.length; a += p[j] * p[q + 1] - p[q] * p[j + 1]; } if (near < R) buildings.push({ id: i, name: nm[i] ? names[nm[i] - 1] : undefined, from: r1(mh[i]), to: r1(h[i]), area: Math.round(Math.abs(a) / 2), ring: Array.from({ length: p.length / 2 }, (_, j) => [r1(p[j * 2] - x), r1(p[j * 2 + 1] - z)]) }); }
  const E = S.get('edges'), L = S.lines('edge'); for (let e = 0; e < L.n; e++) { const p = L.of(e); let near = 1e9; for (let j = 0; j < p.length; j += 2) near = Math.min(near, Math.hypot(p[j] - x, p[j + 1] - z)); if (near < R) roads.push({ name: E[e * 8 + 2] ? names[E[e * 8 + 2] - 1] : undefined, width: E[e * 8 + 5] / 10, line: Array.from({ length: p.length / 2 }, (_, j) => [r1(p[j * 2] - x), r1(p[j * 2 + 1] - z)]) }); }
  return { buildings, roads };
}
