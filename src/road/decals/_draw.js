// Small helpers for the drawings in this folder.
export const IRON = '#5a5650', RIM = '#24221f';
export const grain = (c, w, h, r, n, a = .12, big = 2) => { for (let i = 0; i < n; i++) { const v = r() < .5 ? 0 : 255; c.fillStyle = `rgba(${v},${v * .96 | 0},${v * .9 | 0},${a * r()})`; const s = 1 + r() * big; c.fillRect(r() * w, r() * h, s, s); } };
/** White lettering for road paint, squeezed to fill the picture. rows: list of words, top row is furthest from the reader. */
export const words = (c, w, h, rows, font = '700 100px "Helvetica Neue", Arial, sans-serif', pad = .04) => { const rh = h / rows.length; c.fillStyle = '#fff'; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; rows.forEach((s, i) => { c.font = font; const m = c.measureText(s), tw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, th = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, W = w * (1 - 2 * pad), H = rh * (rows.length > 1 ? .80 : 1 - 2 * pad); c.save(); c.translate(w * pad, rh * i + (rh - H) / 2 + H); c.scale(W / tw, H / th); c.fillText(s, m.actualBoundingBoxLeft, -m.actualBoundingBoxDescent); c.restore(); }); };
export const poly = (c, w, h, pts) => { c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * w, y * h)); c.closePath(); c.fill(); };
export const ring = (c, x, y, r, lw) => { c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.stroke(); };
