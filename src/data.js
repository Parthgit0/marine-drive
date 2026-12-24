// Reads the packed world files written by tools/build_map.py
import { unshuffle } from './net.js';
const TYPES = { float32: Float32Array, uint32: Uint32Array, int32: Int32Array, uint16: Uint16Array, int16: Int16Array, uint8: Uint8Array };

export async function loadPack(url, onBytes) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const chunks = [];
  const rd = res.body.getReader();
  for (;;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); onBytes?.(value.length); }
  // in a built copy the pack itself; otherwise a JSON list of base64 strings, which join into one
  const parts = chunks[0]?.[0] === 76 ? chunks : JSON.parse(await new Blob(chunks).text()).map(s => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; });
  const buf = new Uint8Array(parts.reduce((t, p) => t + p.length, 0)); let o = 0;
  for (const p of parts) { buf.set(p, o); o += p.length; }
  const kind = String.fromCharCode(...buf.subarray(0, 4)); if (kind !== 'LDN1' && kind !== 'LDN2') throw new Error(`${url}: not a world file`);
  const hl = new DataView(buf.buffer).getUint32(4, true);
  const head = JSON.parse(new TextDecoder().decode(buf.subarray(8, 8 + hl)));
  if (kind === 'LDN2') unshuffle(buf, head, 8 + hl);
  const get = k => { const [t, off, len] = head.sections[k]; return new TYPES[t](buf.buffer, 8 + hl + off, len); };
  // polylines are stored as an offsets table plus one flat xz array
  const lines = k => { const at = get(k + '.at'), xy = get(k + '.xy'); return { n: at.length - 1, at, xy, of: i => xy.subarray(at[i] * 2, at[i + 1] * 2) }; };
  return { head, get, lines };
}

export const hash = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const angleTo = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

const LAT0 = 51.5080, LON0 = -0.1281, KX = Math.cos(LAT0 * Math.PI / 180) * 111320, KZ = 111260;
export const project = (lat, lon) => [(lon - LON0) * KX, -(lat - LAT0) * KZ];

// uniforms every shader shares
export const U = {
  uTime: { value: 0 }, uNight: { value: 0 }, uWet: { value: 0 }, uDay: { value: 1 }, uWind: { value: 1 },
  uAir: { value: null }, uRise: { value: 0 },
};
