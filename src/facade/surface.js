// Brick, stone and weather for every ordinary wall and its mouldings, in one array of pictures, so it takes a single texture unit.
// Layers: 0 brick (grain, two numbers for each brick, where the joints are), 1 its relief (slope x, slope y, height), 2 and 3 the same for stone,
// 4 wear (runs of rain, blots, cracks, grit). Drawn by tools/walls-bake.mjs. Until they arrive walls are plain, never bare.
import * as THREE from 'three';
import { phone } from '../lean.js';
const W = phone ? 1024 : 2048, H = W / 2;
/** One array for the whole game, small and grey at first; the real pictures take its place while the game loads. */
export function wallSurface() {
  const d = new Uint8Array(5 * 4); [[128, 128, 128, 215], [128, 128, 160, 255], [128, 128, 128, 250], [128, 128, 160, 255], [0, 128, 0, 128]].forEach((c, i) => d.set(c, i * 4));
  const t = new THREE.DataArrayTexture(d, 1, 1, 5); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.name = 'wall-surface';
  if (typeof createImageBitmap !== 'function') { t.real = -1; return t; }
  const s = performance.now(), base = new URL('./data/', document.baseURI).href, fit = data => { t.dispose(); t.image = { data, width: W, height: H, depth: 5 }; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; t.needsUpdate = true; t.real = Math.round(performance.now() - s); }, fail = e => { t.real = -1; console.warn('Keeping plain walls:', e?.message || e); }, here = () => unpack(base, W, H).then(fit, fail);
  if (typeof Worker !== 'function' || typeof OffscreenCanvas !== 'function') { here(); return t; } // beside the game, so building the streets is not held up
  try { const url = URL.createObjectURL(new Blob([`(${unpack})(${JSON.stringify(base)}, ${W}, ${H}).then(d => postMessage(d, [d.buffer]), e => postMessage(String(e?.message || e)))`], { type: 'text/javascript' })), w = new Worker(url), end = () => { w.terminate(); URL.revokeObjectURL(url); }; w.onmessage = e => { end(); typeof e.data === 'string' ? here() : fit(e.data); }; w.onerror = () => { end(); here(); }; } catch { here(); } return t;
}
/** Reads the three files and gives the bytes of all five layers. Sent to a worker as text: it may use nothing from outside itself. */
async function unpack(base, W, H) {
  const N = W * H, own = typeof document === 'undefined', pause = () => own ? 0 : new Promise(f => setTimeout(f, 15)), A = new Uint8Array(N * 4 * 5);
  const fine = W / 2048, planes = async (name, n, layer) => { // the grey pictures of one file, first row at the top; v runs upwards, so rows are turned over
    const r = await fetch(`${base}wall-${name}.webp`); if (!r.ok) throw new Error(`${name}: ${r.status}`); const b = await createImageBitmap(await r.blob()), c = own ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d', { willReadFrequently: true }); let h = null;
    for (let k = 0; k < n; k++) { g.drawImage(b, 0, -k * H, W, b.height * W / b.width); const d = g.getImageData(0, 0, W, H).data, bump = k === 4, o = layer * N * 4 + k; if (bump) h = new Uint8Array(N); for (let y = 0; y < H; y++) for (let x = 0, i = y * W, j = (H - 1 - y) * W * 4; x < W; x++, i++, j += 4) if (bump) h[i] = d[j]; else A[o + i * 4] = d[j]; await pause(); } b.close(); return h;
  };
  let layer = 0; for (const [name, bump] of [['brick', 1 / 26], ['stone', 1 / 34]]) { const h = await planes(name, 5, layer), o = (layer + 1) * N * 4;
    for (let y = 0; y < H; y++) { const u = (y + 1 & H - 1) * W, v = (y - 1 & H - 1) * W, r = y * W; for (let x = 0; x < W; x++) { const dx = (h[r + (x + 1 & W - 1)] - h[r + (x - 1 & W - 1)]) * bump * fine, dy = (h[u + x] - h[v + x]) * bump * fine, l = 127 / Math.sqrt(dx * dx + dy * dy + 1), i = o + (r + x) * 4; A[i] = 128 - dx * l; A[i + 1] = 128 - dy * l; A[i + 2] = h[r + x]; A[i + 3] = 255; } if (y === H >> 1) await pause(); } layer += 2; await pause(); }
  await planes('wear', 4, 4); return A;
}
