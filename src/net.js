// Built copies carry their data zipped (vite.config.js), because not every host zips files on the way out. This puts the unzipping in one place: ask for data/x.json as ever, and data/x.z is fetched and opened.
// Imported first by the game and by each worker. While developing, the plain files are used.
const real = self.fetch.bind(self), early = new Map(), asked = new Set(); let mapHere; const map = new Promise(r => mapHere = r), Z = /^(.*\/data-\w+\/.*)\.json$/;
const open = r => r.ok ? new Response(r.body.pipeThrough(new DecompressionStream('gzip')), { status: 200 }) : r;
if (import.meta.env?.PROD) self.fetch = (u, o) => { const m = typeof u === 'string' && Z.exec(u); if (!m) return real(u, o); const k = m[1] + '.z', e = early.get(k); early.delete(k); asked.add(k); return (e ? e.catch(() => real(k, o)) : real(k, o)).then(open); };
/** To be called once the map itself has arrived: only then does the rest of the queue move on. */
export { mapHere };
/** Starts fetching files that will be wanted soon, a few at a time wave by wave, so that a slow line brings first what is needed first. Pictures only warm the browser's own store. */
export async function ahead(base, names) {
  if (!import.meta.env?.PROD) return; const wave = n => /^(tx-|wall-|open|extras|ground|buildings|streets|layout)/.test(n) ? 0 : /^(people|hero|sky|shops|riders)|\.car\.json$|mini|british|police/.test(n) ? 2 : 1; // 0: the streets, 1: what stands on them, 2: who moves about
  const one = async (n) => { const u = base + n; try { if (!n.endsWith('.json')) return await (await real(u, { priority: 'low' })).blob(); const k = u.slice(0, -5) + '.z'; if (asked.has(k)) return; const p = real(k); early.set(k, p); p.catch(() => {}); await (await p).clone().arrayBuffer(); } catch { /* the game asks again itself */ } };
  const send = async w => { const L = names.filter(n => wave(n) === w); let i = 0; await Promise.all(Array.from({ length: 8 }, async () => { while (i < L.length) await one(L[i++]); })); };
  await Promise.all([send(0), map]); await send(1); await send(2);
}

const T4 = new Set(['float32', 'uint32', 'int32']), T2 = new Set(['uint16', 'int16']);
/** Undoes what tools/zip.mjs did to a packed file: numbers were stored as steps from the one `s` places before, with their first bytes together, then their second bytes ... It zips to about half. */
export function unshuffle(buf, head, base) {
  for (const k in head.sections) { const [t, off, len, s] = head.sections[k]; if (!s) continue; const w = T4.has(t) ? 4 : T2.has(t) ? 2 : 1, at = base + off, src = buf.slice(at, at + len * w), a = w === 4 ? new Uint32Array(buf.buffer, at, len) : w === 2 ? new Uint16Array(buf.buffer, at, len) : new Uint8Array(buf.buffer, at, len);
    if (w === 4) { const b = len, c = len * 2, d = len * 3; for (let i = 0; i < len; i++) { const v = src[i] | src[b + i] << 8 | src[c + i] << 16 | src[d + i] << 24; a[i] = i >= s ? v + a[i - s] : v; } } else if (w === 2) for (let i = 0; i < len; i++) { const v = src[i] | src[len + i] << 8; a[i] = i >= s ? v + a[i - s] : v; } else for (let i = 0; i < len; i++) a[i] = i >= s ? src[i] + a[i - s] : src[i]; }
}
