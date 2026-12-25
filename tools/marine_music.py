# Writes a short original tune for the film of Marine Drive, note by note, and lays it under the picture and the game's own sound. python3 tools/marine_music.py   (after film, card and tape: see marine-clip.mjs)
import numpy as np, subprocess, os
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; BPM = 110; B = 60 / BPM; END = 18.57; N = int(SR * (END + .01)); D = 'work/clip/'; rng = np.random.default_rng(4)
hz = lambda m: 440 * 2 ** ((m - 69) / 12); buf = {k: np.zeros((N + SR * 4, 2)) for k in ('drum', 'bass', 'pluck', 'pad', 'fx')}
def put(bus, beat, x, g=1., pan=0.):
    i = int(beat * B * SR); x = x[:max(0, len(buf[bus]) - i)]; buf[bus][i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2) * 1.414; buf[bus][i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2) * 1.414
flt = lambda x, kind, f, o=2: sosfilt(butter(o, f, kind, fs=SR, output='sos'), x); T = lambda s: np.arange(int(s * SR)) / SR
def kick(): t = T(.34); return np.sin(2 * np.pi * (48 * t + 10.5 * (1 - np.exp(-t * 32)) / 3)) * np.exp(-t * 9) + .25 * flt(rng.standard_normal(len(t)), 'high', 2500) * np.exp(-t * 260)
def clap(): t = T(.3); n = flt(rng.standard_normal(len(t)), 'band', [900, 4200]); return n * (sum(np.exp(-np.maximum(0, t - d) * 170) * (t >= d) for d in (0, .011, .021)) * .6 + np.exp(-t * 19) * .5)
def hat(d=60.): t = T(.18); return flt(rng.standard_normal(len(t)), 'high', 7500, 4) * np.exp(-t * d)
def tabla(f, drop, d, ring): t = T(.45); f_ = f * (1 + drop * np.exp(-t * 24)); ph = 2 * np.pi * np.cumsum(f_) / SR; return (np.sin(ph) + ring * np.sin(ph * 2.01) * np.exp(-t * 9) + ring * .6 * np.sin(ph * 3.02) * np.exp(-t * 14)) * np.exp(-t * d) + .12 * flt(rng.standard_normal(len(t)), 'band', [1200, 5000]) * np.exp(-t * 180)
def string(m, sec=1.1, bright=.5): # a plucked string with a little of the buzz of a sitar
    n = int(sec * SR); per = SR / hz(m) - .5; L = int(per); fr = per - L; d = flt(rng.uniform(-1, 1, L), 'low', 2500 + 5500 * bright, 1); y = np.zeros(n + L + 2); y[:L] = d
    for i in range(L + 2, n, L - 1): # a loop at a time: softened by half a step, then set between two samples to be in tune
        a = np.arange(i, i + min(L - 1, n - i)); y[a] += .9965 * ((1 - fr) * .5 * (y[a - L] + y[a - L - 1]) + fr * .5 * (y[a - L - 1] + y[a - L - 2]))
    y = y[:n]; t = T(sec)[:n]; y = y / (np.abs(y).max() + 1e-9); return (y + .22 * np.tanh(4 * flt(y, 'high', 1200))) * np.minimum(1, (sec - t) * 12)
def saw(f, sec, det=.004): t = T(sec); return sum(2 * ((f * (1 + d) * t + p) % 1) - 1 for d, p in ((-det, .1), (0, .5), (det, .8))) / 3
def bass(m, sec): x = saw(hz(m), sec, .002) * .6 + np.sin(2 * np.pi * hz(m) * T(sec)) * .8; t = T(sec); return flt(x, 'low', 520) * np.minimum(1, t * 200) * np.minimum(1, (sec - t) * 40)
def pad(ns, sec, cut): t = T(sec); x = sum(saw(hz(n), sec, .006) for n in ns) / len(ns); return flt(x, 'low', cut) * np.minimum(1, t * 6) * np.minimum(1, (sec - t) * 5)
def rise(sec): t = T(sec); k = t / sec; n = rng.standard_normal(len(t)); return sum(flt(n, 'band', b) * np.clip(k * 4 - i, 0, 1) for i, b in enumerate([(400, 1200), (1200, 3200), (3200, 7000), (7000, 14000)])) * k ** 1.5
def crash(): t = T(2.6); return flt(rng.standard_normal(len(t)), 'high', 3800) * np.exp(-t * 1.9)
# bars: sunset 0-12 (D, C, G), night 12-20 (B minor, G), monsoon 20-28 (E minor, A), the card from 28 (D). Scale of D with a flat seventh, as in raga Khamaj
CH = [(0, 38, (62, 66, 69)), (4, 36, (60, 64, 67)), (8, 43, (62, 67, 71)), (12, 35, (62, 66, 71)), (16, 43, (62, 67, 71)), (20, 40, (64, 67, 71)), (24, 45, (61, 64, 69))]
HOOK = {0: [(0, 74), (.5, 78), (.75, 79), (1.5, 81), (2, 79), (2.5, 78), (3, 76), (3.5, 74)], 4: [(0, 72), (.5, 76), (.75, 78), (1.5, 79), (2, 78), (2.5, 76), (3, 74), (3.5, 72)], 8: [(0, 71), (.5, 74), (.75, 76), (1.5, 79), (2, 81), (2.25, 83), (2.5, 81), (3, 79), (3.25, 78), (3.5, 76), (3.75, 74)],
  12: [(0, 78), (1.5, 76), (2, 74), (3, 71)], 16: [(0, 74), (1.5, 76), (2, 79), (3, 78), (3.5, 76)], 20: [(0, 76), (.5, 79), (.75, 81), (1.5, 83), (2, 81), (2.5, 79), (3, 78), (3.5, 76)], 24: [(0, 76), (.5, 78), (1, 79), (1.5, 81), (2, 83), (2.5, 84), (3, 85), (3.25, 85), (3.5, 85), (3.75, 85)]}
for b0, root, tri in CH:
    night = 12 <= b0 < 20; build = b0 == 24
    for b in range(4):
        if not (build and b >= 3): put('drum', b0 + b, kick(), .95 if not night or b % 2 == 0 else .0)
        if b % 2 and not build: put('drum', b0 + b, clap(), .5 if not night else .34, .05)
        for q in range(4): put('drum', b0 + b + q / 4, hat(26 if q == 2 else 75), (.22 if q == 2 else .1) * (.6 if night else 1), .25 if q % 2 else -.2)
        for q, d in ((0, 0), (.75, -1), (1.5, 0), (2, 1), (2.5, 0), (3.25, 1), (3.5, 0)):
            if b == 0 and not (night and q in (.75, 3.25)): put('bass', b0 + q, bass(root + (12 if d > 0 else 0), B * (.42 if q != 1.5 else .3)), .62)
    for q, k in ((0, 'dha'), (.5, 'na'), (.75, 'na'), (1.25, 'ge'), (1.5, 'na'), (2, 'dha'), (2.5, 'na'), (2.75, 'ti'), (3, 'ge'), (3.25, 'na'), (3.5, 'ti'), (3.75, 'na')): # a tabla under it all
        if k in ('dha', 'ge'): put('drum', b0 + q, tabla(92, .7, 8, .1), .42, -.25)
        if k != 'ge': put('drum', b0 + q, tabla(392 if k != 'ti' else 520, .02, 17 if k != 'ti' else 40, .5), .2 if k != 'ti' else .12, .3)
    for q, m in HOOK[b0]: put('pluck', b0 + q, string(m, 1.0, .7), .5, .12); put('pluck', b0 + q, string(m - 12, .9, .4), .22, -.2)
    if night or b0 >= 20:
        for q in range(16): put('pluck', b0 + q / 4, string(tri[q % 3] + 12 * (q % 4 == 3), .35, .5), .17 * (1 if b0 < 24 else .7 + q / 24), .5 if q % 2 else -.5)
    put('pad', b0, pad(tri, 4 * B + .1, 1500 if night else 2300), .34 if night else .24)
for q in range(8): put('drum', 26 + q / 4, clap(), .12 + .05 * q); 
for q in range(4): put('drum', 27.5 + q / 8, clap(), .5)
for at in (12, 20, 28): put('fx', at - 2, rise(2 * B), .2 if at < 28 else .34); put('fx', at, crash(), .2 if at < 28 else .34)
# the card: one big chord, and the tune comes home
put('drum', 28, kick(), 1.1); put('drum', 28, tabla(92, .7, 5, .1), .6); put('bass', 28, bass(38, 5.2 * B) * np.exp(-T(5.2 * B) * .9), .8); put('pad', 28, pad((62, 66, 69, 74), 5.6 * B, 2600) * np.exp(-T(5.6 * B) * .55), .5)
for q, m in ((0, 86), (.5, 81), (.75, 83), (1.5, 81), (2, 78), (2.5, 76), (3, 74)): put('pluck', 28 + q, string(m, 1.6, .7), .5, .1); put('pluck', 28 + q, string(m - 12, 1.5, .4), .25, -.2)
for i, m in enumerate((50, 57, 62, 66, 69, 74)): put('pluck', 28 + i * .06, string(m, 2.4, .6), .3, (i - 2.5) / 6)
duck = np.ones(len(buf['bass'])); t = T(.26)
for b in list(range(12)) + [12, 14, 16, 18] + list(range(20, 27)) + [28]: i = int(b * B * SR); duck[i:i + len(t)] = np.minimum(duck[i:i + len(t)], .35 + .65 * (t / .26) ** 1.4)
for k in ('bass', 'pad'): buf[k] *= duck[:, None]
buf['bass'] *= .62; buf['pluck'] *= 1.9; buf['pad'] *= 1.35; buf['drum'] = buf['drum'] - .42 * flt(buf['drum'].T, 'low', 110).T # the tune has to carry on the small speaker of a phone
t = T(1.7); ir = np.stack([flt(rng.standard_normal(len(t)), 'band', [300, 6000]) * np.exp(-t * 3.6) for _ in range(2)], 1); ir /= np.sqrt((ir ** 2).sum(0)); wet = buf['pluck'] * .32 + buf['pad'] * .2 + buf['fx'] * .3 + buf['drum'] * .05
music = sum(buf.values()) + np.stack([fftconvolve(wet[:, c], ir[:, c])[:len(wet)] for c in range(2)], 1); music = music[:N]; music = np.tanh(music / np.abs(music).max() * 1.7) / np.tanh(1.7)
# the game: each tape where its picture is. from: where the picture starts within the film of that stretch
CUT = [12 * B - .1, 20 * B - .1, 28 * B - .1]; F = .2; game = np.zeros((N, 2)); G = [('a', .35, 0, CUT[0] + F), ('b', 0, CUT[0], CUT[1] - CUT[0] + F), ('c', 0, CUT[1], CUT[2] - CUT[1] + F)]
for name, skip, at, sec in G: x = np.fromfile(D + name + '.f32', '<f4').reshape(-1, 2)[int(skip * SR):][:int(sec * SR)].astype(float); f = int(F * SR); e = np.ones(len(x)); e[-f:] = np.linspace(1, 0, f); e[:f if at else 400] = np.linspace(0, 1, f if at else 400); i = int(at * SR); game[i:i + len(x)] += x * e[:, None]; print(name, 'game sound: rms %.3f peak %.2f' % (np.sqrt((x ** 2).mean()), np.abs(x).max()))
rms = lambda x: np.sqrt((x[:int(CUT[2] * SR)] ** 2).mean()); g = game * (rms(music) * .62 / rms(game)); mix = music * .8 + g; fade = np.minimum(1, (N - np.arange(N)) / (SR * .7)); mix *= fade[:, None]; mix = np.tanh(mix * 1.05 / np.abs(mix).max() * 1.35)
for n, x in (('music', music), ('mix', mix), ('game', game * fade[:, None])): x = x / np.abs(x).max() * .89; x.astype('<f4').tofile(D + n + '.f32')
raw = lambda n: ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', D + n + '.f32']; v = f"[0]trim=start=0.35,setpts=PTS-STARTPTS[a];[a][1]xfade=duration={F}:offset={CUT[0]:.4f}[x];[x][2]xfade=duration={F}:offset={CUT[1]:.4f}[y];[y][3]xfade=duration={F}:offset={CUT[2]:.4f},format=yuv420p[v];[4]loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000[s]"
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *sum((['-i', D + n + '.mp4'] for n in 'abcz'), []), *raw('mix'), '-filter_complex', v, '-map', '[v]', '-map', '[s]', '-t', str(END), '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '20M', '-bufsize', '40M', '-profile:v', 'high', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', D + 'marine-drive.mp4'], check=True); print('done')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', D + 'marine-drive.mp4', *raw('game'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-17:TP=-1.5,aresample=48000', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', D + 'marine-drive-no-music.mp4'], check=True)
