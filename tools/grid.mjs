// node tools/grid.mjs out.png columns width a.png b.png ... : pictures side by side, for looking at many at once
import sharp from 'sharp'; const [out, c, w, ...f] = process.argv.slice(2), C = +c, W = +w, m = await sharp(f[0]).metadata(), H = Math.round(W * m.height / m.width), t = await Promise.all(f.map(p => sharp(p).resize(W, H, { fit: 'cover' }).toBuffer()));
await sharp({ create: { width: W * C, height: H * Math.ceil(f.length / C), channels: 3, background: '#222' } }).composite(t.map((input, i) => ({ input, left: i % C * W, top: Math.floor(i / C) * H }))).png().toFile(out);
