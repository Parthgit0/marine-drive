# The film's soundtrack, made from nothing: an original piece in E (the key of the Westminster bells) for warm bass, broken beat, electric piano and handbells at 100 beats a minute, and the sound of the city under it, shot by shot.
#   python3 tools/score.py            -> work/film/score.wav (48 kHz stereo, about -14 LUFS, true peak under -1 dB) and work/film/score.png
#   python3 tools/score.py stems      also writes music, city and voices apart, in work/film/stems, before the last loudness step
# It reads the cut and every camera through tools/score.mjs, so music, city and voices follow when shots change length. Only numpy, node and ffmpeg are needed. Same seed, same sound.
# Voices: put a recording at work/film/voices/<id>.wav (list: VOICES below, how to record: work/film/voices/README.md) and run this again.
import json, os, re, subprocess, sys, wave
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'work', 'film'); TOWN = os.path.join(OUT, 'town'); VOX = os.path.join(OUT, 'voices'); os.makedirs(VOX, exist_ok=True); SR = 48000; R = np.random.default_rng(7)
subprocess.run(['node', os.path.join(ROOT, 'tools', 'score.mjs'), TOWN], check=True); CUT = json.load(open(os.path.join(TOWN, 'film.json')))
B = CUT['beat']; LEN = CUT['len']; N = int(round(LEN * SR)); SH = {s['id']: s for s in CUT['shots']}; at = lambda i: SH[i]['at']; L = lambda i: SH[i]['len']

# ---------- the lines. t: seconds into the shot. pan: -1 left .. 1 right, dist: metres; two numbers mean it moves from one to the other while the line is said (both read off the film's cameras, tools/score.mjs). room: close, street, square, open. most: longest it may last.
VOICES = [  # id, shot, t, name, line, pan, dist, room, most
    # one phone call holds the film together: Tom wants to know where Rosie is, and Rosie is taking the long way
    ('01_seller', 'opening', 6.2, 'Flower seller', 'Lovely tulips! Fiver a bunch!', (.40, .45), (15, 13), 'street', 1.9),
    ('t01', 'opening', 9.15, 'Tom, on the phone', 'Rosie! Where are you?', .12, 1.5, 'phone', 1.4),
    ('r01', 'opening', 10.85, 'Rosie', 'Five minutes away!', 0, 2, 'close', 1.3),
    ('t02', 'wheelie', .15, 'Tom, on the phone', "What's all that noise?", .12, 1.5, 'phone', 1.2),
    ('r02', 'wheelie', 1.55, 'Rosie', 'Traffic.', 0, 2, 'close', .75),
    ('t03', 'westminster', 1.05, 'Tom, on the phone', 'Is that Big Ben?', .12, 1.5, 'phone', 1.25),
    ('r03', 'bridge', .15, 'Rosie', "Can't hear you!", 0, 1.8, 'close', 1.0),
    ('06_warden', 'trafalgar', .05, 'Warden', 'Oi! Mind the pigeons!', -.6, 13, 'square', 1.3),
    ('r04', 'google', .1, 'Rosie', 'Just passing Google.', 0, 2, 'close', 1.2),
    ('t04', 'google', 1.35, 'Tom, on the phone', "That's miles away!", .12, 1.5, 'phone', 1.1),
    ('t05', 'cheapside', .05, 'Tom, on the phone', 'Just get the Tube!', .12, 1.5, 'phone', 1.2),
    ('r05', 'cheapside', 1.27, 'Rosie', "It's down. Again.", 0, 1.8, 'close', 1.0),
    ('x_cafe', 'worship', .05, 'Cafe owner', 'Rosie Lee for Rosie!', .7, 9, 'street', 1.35),
    ('t06', 'worship', 1.4, 'Tom, on the phone', 'Did you stop for tea?', .12, 1.5, 'phone', 1.2),
    ('r06', 'broadgate', .3, 'Rosie', 'No!', 0, 2.5, 'close', .6),
    ('t07', 'broadgate', 1.25, 'Tom, on the phone', "You're in the pub!", .12, 1.5, 'phone', 1.05),
    ('x_trader', 'spitalfields', .1, 'Market trader', 'Pound a bowl!', (.35, .5), (14, 11), 'street', 1.0),
    ('t08', 'spitalfields', 1.1, 'Tom, on the phone', 'Ooh, get us some plums.', .12, 1.5, 'phone', 1.3),
    ('r07', 'mall', .75, 'Rosie', "I'm nearly there!", 0, 2, 'close', 1.15),
    ('t09', 'battersea', .45, 'Tom, on the phone', 'You said that an hour ago.', .12, 1.5, 'phone', 1.55),
    ('13_cabbie', 'towerride', .1, 'Cab driver', "That's not the quick way, love.", -.6, 3, 'open', 1.5),
    ('r08', 'towerride', 1.7, 'Rosie', 'I know.', -.06, 4, 'open', .65),
    ('t10', 'lloyds', .6, 'Tom, on the phone', "Rosie, it's dark.", .12, 1.5, 'phone', 1.35),
    ('r09', 'lanterns', .35, 'Rosie', 'Two minutes!', 0, 1.8, 'close', .85),
    ('t11', 'lanterns', 1.75, 'Tom, on the phone', "I've ordered without you.", .12, 1.5, 'phone', 1.35),
    ('16_sorry_a', 'soho', .7, 'First umbrella', 'Sorry!', -.55, 6, 'street', .6),
    ('17_sorry_b', 'soho', 1.05, 'Second umbrella', 'Sorry!', -.35, 7, 'street', .6),
    ('t12', 'lift', .5, 'Tom, on the phone', 'You said five minutes!', .12, 1.5, 'phone', 1.35),
    ('r10', 'lift', 2.9, 'Rosie, over the city', 'I took the long way.', 0, 1.5, 'close', 1.45)]

# ---------- tools
hz = lambda m: 440 * 2 ** ((m - 69) / 12); ease = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1)); sec = lambda d: np.arange(int(d * SR)) / SR; db = lambda g: 10 ** (g / 20)
class Bus:  # one stereo track
    def __init__(s): s.b = np.zeros((2, N + SR * 8))
    def put(s, x, t, g=1.0, pan=0.0):
        i = int(round(t * SR)); x = np.asarray(x); a = (pan + 1) * np.pi / 4; l, r = (x, x) if x.ndim == 1 else x
        if i < 0: l, r, i = l[-i:], r[-i:], 0
        n = min(len(l), s.b.shape[1] - i)
        if n > 0: s.b[0, i:i + n] += l[:n] * g * np.cos(a) * 1.414; s.b[1, i:i + n] += r[:n] * g * np.sin(a) * 1.414
def shape(x, f):  # filter by a curve over frequency, with no delay
    n = x.shape[-1]; m = 1 << int(np.ceil(np.log2(n + 4096))); w = np.fft.rfftfreq(m, 1 / SR); return np.fft.irfft(np.fft.rfft(x, m) * f(np.maximum(w, 1.0)), m)[..., :n]
lp = lambda c, o=2: (lambda w: 1 / np.sqrt(1 + (w / c) ** (2 * o))); hp = lambda c, o=2: (lambda w: 1 / np.sqrt(1 + (c / w) ** (2 * o))); bp = lambda c, q: (lambda w: 1 / np.sqrt(1 + (q * (w / c - c / w)) ** 2)); both = lambda *f: (lambda w: np.prod([g(w) for g in f], axis=0))
hiss = lambda n: R.standard_normal(n)
def convolve(x, ir): m = 1 << int(np.ceil(np.log2(x.shape[1] + ir.shape[1]))); return np.stack([np.fft.irfft(np.fft.rfft(x[c] * .8 + x[1 - c] * .2, m) * np.fft.rfft(ir[c], m), m)[:x.shape[1]] for c in (0, 1)])
def space(x, T, dark, pre=.012):  # a big room: thick decaying noise, darker as it dies
    n = int(T * SR * 1.3); t = np.arange(n) / SR; ir = []
    for c in (0, 1): r = hiss(n); q = shape(r, lp(dark)) * np.exp(-6.9 * t / T) + shape(r, both(hp(dark), lp(dark * 3))) * np.exp(-6.9 * t / (T * .45)) * .7; q *= ease(t / .02); ir.append(np.concatenate([np.zeros(int(pre * SR)), q / np.sqrt(np.sum(q ** 2))]))
    return convolve(x, np.stack(ir))
def slow(d, rate, lo, hi): k = np.arange(0, d + 2 / rate, 1 / rate); return np.interp(sec(d), k, R.uniform(lo, hi, len(k)))  # a level that wanders
COOKED = {}
def sound(k):  # one of the game's own sounds (src/sound/cook.js), at 48 kHz
    if k not in COOKED: q = CUT['sounds'][k]; x = np.fromfile(os.path.join(TOWN, k + '.f32'), '<f4').reshape(q['ch'], -1).astype(float); n = x.shape[1]; m = int(round(n * SR / q['sr'])); X = np.fft.rfft(x, axis=1); y = np.zeros((q['ch'], m // 2 + 1), complex); c = min(X.shape[1], y.shape[1]); y[:, :c] = X[:, :c]; COOKED[k] = np.fft.irfft(y, m, axis=1) * m / n
    return COOKED[k]
def loop(k, d, rate=1.0, start=None):  # d seconds of an endless sound; rate may change with time
    x = sound(k); n = int(d * SR); p = (R.uniform(0, x.shape[1]) if start is None else start * SR) + (np.cumsum(np.broadcast_to(rate, n)) if np.ndim(rate) or rate != 1 else np.arange(n)); i = p.astype(int); f = p - i; m = x.shape[1]; y = x[:, i % m] * (1 - f) + x[:, (i + 1) % m] * f; return y if len(y) == 2 else y[0]

# ---------- instruments
KEYS = {}
def once(f):  # a note is worked out once and used again
    def g(m, d, v=.6): k = (f.__name__, m, round(d, 2), round(v, 1)); KEYS[k] = KEYS[k] if k in KEYS else f(m, k[2], max(.1, k[3])); return KEYS[k] * (v / max(.1, k[3]))
    return g
@once
def tine(m, d, v):  # electric piano: a struck tine beside a pickup, barking a little when hit hard
    t = sec(d + .5); f = hz(m); i = (.35 + 1.5 * v) * np.exp(-t * 3.2) * min(1.2, 330 / f + .35); y = np.sin(2 * np.pi * f * t + i * np.sin(2 * np.pi * f * t)) + .3 * np.sin(2 * np.pi * f * 1.0015 * t) + .1 * v * np.sin(2 * np.pi * f * 7.02 * t) * np.exp(-t * 16); return np.tanh(y * .9) * np.exp(-t * (.7 + f / 900)) * ease(t / .003) * (1 - ease((t - d) / .4)) * v * .3
@once
def hand(m, d, v):  # a handbell: tuned at the twelfth, so it sings instead of clanging
    t = sec(d); f = hz(m); return sum(a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t * q) for r, a, q in ((.9985, .5, 1.5), (1.0015, .5, 1.7), (2.0, .12, 3), (3.0, .38, 3.6), (5.42, .1, 8), (8.1, .05, 14))) * ease(t / .002) * (1 - ease((t - d + .3) / .3)) * v * .26
@once
def pluck(m, d, v):  # a bubbling string for the run: bright, gone at once
    t = sec(.42); f = hz(m); return sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (6 + 3.4 * k)) for k in range(1, 13) if f * k < 9000) * ease(t / .003) * (1 - ease((t - .3) / .12)) * v * .22
@once
def bass(m, d, v):  # round and warm, with enough body to be heard on a phone
    t = sec(d + .12); f = hz(m); p = 2 * np.pi * f * (t - .004 * np.exp(-t * 60)); y = np.sin(p) + .5 * np.sin(2 * p + .3) * (.35 + .65 * np.exp(-t * 4)) + .26 * np.sin(3 * p) * np.exp(-t * 5) + .14 * np.sin(4 * p) * np.exp(-t * 8); return np.tanh(y * 1.25) * ease(t / .008) * np.exp(-t * .55) * (1 - ease((t - d) / .11)) * v * .4
TAB = {}; TS = 4096
def table(f, bright):  # one turn of a bowed string, all its partials at once
    k0 = (round(12 * np.log2(f / 440)), round(bright, 2))
    if k0 not in TAB: x = np.arange(TS + 1) / TS * 2 * np.pi; TAB[k0] = sum(np.sin(x * k + k * k * .2) / k * np.exp(-(f * k / (1750 * bright)) ** 1.1) * (1 + .5 * np.exp(-((f * k - 480) / 200) ** 2)) for k in range(1, int(min(26, 7500 / f)) + 1)).astype(np.float32)
    return TAB[k0]
def pad(m, d, v=.5, atk=.5, bright=1.0):  # five players, each a little late, a little off, with their own vibrato
    n = int((d + .9) * SR); t = np.arange(n) / SR; y = np.zeros((2, n)); tb = table(hz(m), bright)
    for p in range(5): f = hz(m) * 2 ** (R.normal(0, 5) / 1200); r = 5.1 + R.normal(0, .35); q = R.uniform(0, 6); ph = f * t - f * .0026 * np.cos(2 * np.pi * r * t + q) / (2 * np.pi * r) * ease((t - .3) / .8) + R.uniform(0, 1) + 9; e = tb[((ph % 1) * TS).astype(np.int32)] * ease((t - R.uniform(0, .05)) / atk) * (1 - ease((t - d) / .8)); a = (p / 4 * 1.5 - .75 + 1) * np.pi / 4; y[0] += e * np.cos(a); y[1] += e * np.sin(a)
    return y * v * .078
def kick(v=.7): t = sec(.42); return (np.sin(2 * np.pi * (48 * t + 70 / 36 * (1 - np.exp(-36 * t)))) * np.exp(-t * 9) * ease(t / .002) + shape(hiss(len(t)), bp(2300, 1)) * np.exp(-t * 300) * .12) * v * .8
def snare(v=.5): t = sec(.34); return (shape(hiss(len(t)), both(hp(1100), lp(8200))) * np.exp(-t * 19) * .5 + (np.sin(2 * np.pi * 192 * t) + .6 * np.sin(2 * np.pi * 287 * t)) * np.exp(-t * 26) * .4) * ease(t / .002) * v * .5
def rim(v=.4): t = sec(.09); return (np.sin(2 * np.pi * 1720 * t) * np.exp(-t * 95) + .8 * np.sin(2 * np.pi * 512 * t) * np.exp(-t * 60)) * ease(t / .001) * v * .24
def hat(v=.3, open=0): t = sec(.3 if open else .07); return shape(hiss(len(t)), both(hp(6200), lp(13500))) * ease(t / .002) * np.exp(-t * (13 if open else 65)) * (1 - ease((t - t[-1] + .02) / .02)) * v * .2
def tom(m, v=.6): t = sec(.9); f = hz(m); return np.sin(2 * np.pi * (f * t + f * .02 * (1 - np.exp(-20 * t)))) * np.exp(-t * 5) * ease(t / .004) * v * .55
def riser(d, v=.4): t = sec(d + .5); return shape(hiss(2 * len(t)).reshape(2, -1), both(hp(1800), lp(10500))) * np.where(t < d, np.clip(t / d, 0, 1) ** 3, np.exp(-(t - d) * 16)) * v * .2
def crash(v=.4): t = sec(3.2); return shape(hiss(2 * len(t)).reshape(2, -1), both(hp(3000), lp(12500))) * np.exp(-t * 1.9) * ease(t / .003) * v * .15
def tower(m, v=.6, T=6.5):  # a great bell: hum, prime, tierce, quint, nominal and up
    t = sec(T); f = hz(m); return sum(a * np.sin(2 * np.pi * f * r * t * s + r) * .5 * np.exp(-t * d) for r, a, d in ((.5, .5, .45), (1, .8, .7), (1.19, .5, 1.1), (1.5, .28, 1.5), (2, 1, 1.2), (2.52, .32, 2.4), (3.01, .3, 3), (4.1, .2, 4.2), (5.4, .12, 6)) for s in (.9993, 1.0007)) * ease(t / .003) * (1 - ease((t - T + 1) / 1)) * v * .16
def sax(notes, v=.5):  # one breath through a reed: the pitch slides from note to note and never stops; loud is bright. notes: [beat, midi, beats, loudness]
    d = (notes[-1][0] + notes[-1][2]) * B + .3; t = sec(d); f = np.zeros(len(t)); a = np.zeros(len(t)); prev = notes[0][1] - 1.2
    for b, m, n, g in notes: k = (t >= b * B); u = t[k] - b * B; f[k] = m + (prev - m) * np.exp(-u * 38) + .2 * np.sin(2 * np.pi * 5.2 * u) * ease((u - .22) / .3); e = ease(u / .035) * (1 - .3 * ease(u / (n * B))) * (1 - ease((u - n * B * .94) / .06)) * g; a[k] = np.maximum(a[k] * (u < .03), e); prev = m
    f = hz(f) * (1 + .004 * slow(d, 11, -1, 1)); a *= 1 + .12 * slow(d, 19, -1, 1); p = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(len(t))
    for k in range(1, 20): w = f * k; y += np.sin(p * k + .4 * k * k) * (np.exp(-((w - 560) / 420) ** 2) + .55 * np.exp(-((w - 1350) / 420) ** 2) + .32 * np.exp(-((w - 2900) / 800) ** 2) + .06) * np.clip(a, 0, 1) ** (1 + k * .11) * (w < 9000)
    return np.tanh((y + shape(hiss(len(t)), bp(1900, .8)) * a * .10) * 1.3) * v * .3

# ---------- the piece. Every shot opens a bar, so every cut lands on a downbeat. Change a shot's length and its chords go round again or stop short.
HARM = {'E': (28, (56, 59, 63, 66)), 'A': (33, (56, 59, 61, 64)), 'B': (35, (54, 57, 61, 64)), 'B+': (35, (54, 59, 61, 63)), 'C#m': (37, (56, 59, 63, 64)), 'F#m': (30, (57, 61, 64, 68)), 'G#m': (32, (54, 59, 63, 66)), 'D#': (39, (54, 59, 61, 66)), 'Am': (33, (54, 59, 60, 64)), 'Eo': (28, (52, 59, 64, 66))}
HOOK = [(0, 80, .75), (.75, 83, .75), (1.5, 85, 1), (2.5, 83, .5), (3, 78, .5), (3.5, 80, .5)]
SONG = {  # chords [(beats, name)], beat, how full (0..1), tune on the bells
    'opening': dict(ch=[(1, 'Eo'), (4, 'Eo'), (4, 'A'), (4, 'C#m'), (4, 'F#m'), (4, 'B')], beat='', full=.3, tune=[(9.5, 80, 1), (10.5, 83, 1.5), (13, 81, 1), (14.5, 80, .5), (15, 76, 1.5)]),
    'wheelie': dict(ch=[(2.5, 'E'), (1.5, 'G#m')], beat='full', full=.85, tune=HOOK),
    'westminster': dict(ch=[(4, 'Eo')], beat='heart', full=.4, tune=[]),  # the hour has the word
    'bridge': dict(ch=[(2.5, 'C#m'), (1.5, 'B+')], beat='full', full=.75, tune=[(0, 80, .75), (.75, 83, .75), (1.5, 88, 1), (2.5, 87, .5), (3, 83, 1)]),
    'trafalgar': dict(ch=[(2, 'A')], beat='', full=.35, tune=[]),  # the band stops for the wings
    'google': dict(ch=[(2.5, 'E'), (1.5, 'G#m')], beat='full', full=.75, tune=[(0, 76, .75), (.75, 80, .75), (1.5, 83, 1), (2.5, 85, .5), (3, 83, 1)]),
    'stpauls': dict(ch=[(4, 'F#m')], beat='rise', full=.5, tune=[]),
    'cheapside': dict(ch=[(4, 'A')], beat='run', full=.7, tune=[(0, 76, .75), (.75, 80, .75), (1.5, 81, 1), (2.5, 83, .5), (3, 80, 1)]),  # the run: the bass climbs a step a shot, and the tune with it
    'worship': dict(ch=[(4, 'B+')], beat='run', full=.8, tune=[(0, 78, .75), (.75, 83, .75), (1.5, 85, 1), (2.5, 87, .5), (3, 83, 1)]),
    'broadgate': dict(ch=[(4, 'C#m')], beat='run', full=.9, tune=[(0, 80, .75), (.75, 85, .75), (1.5, 87, 1), (2.5, 88, .5), (3, 85, 1)]),
    'spitalfields': dict(ch=[(2.5, 'D#'), (1.5, 'B')], beat='run', full=1, tune=[(0, 83, .75), (.75, 87, .75), (1.5, 88, 1), (2.5, 90, 1.5)]),
    'mall': dict(ch=[(2.5, 'E'), (1.5, 'G#m')], beat='full', full=1, tune=[(b, m + 12, d) for b, m, d in HOOK]),
    'battersea': dict(ch=[(2.5, 'C#m'), (1.5, 'B')], beat='full', full=.75, tune=[(0, 80, 1.5), (1.5, 85, 1), (2.5, 83, 1.5)]),
    'towerair': dict(ch=[(4, 'A'), (2, 'Am')], beat='half', full=.6, tune=[(0, 83, 1.5), (1.5, 80, .5), (2, 76, 2), (4, 78, 1), (5, 72, 1)]),  # the sun goes: the third falls half a step
    'towerride': dict(ch=[(2.5, 'C#m'), (1.5, 'G#m')], beat='dusk', full=.5, tune=[]),
    'lloyds': dict(ch=[(2.5, 'A'), (1.5, 'E')], beat='dusk', full=.55, tune=[(0, 76, 1.5), (1.5, 80, 1), (2.5, 78, 1.5)]),
    'lanterns': dict(ch=[(2.5, 'F#m'), (1.5, 'A'), (2, 'B')], beat='dusk', full=.6, tune=[(0, 76, .75), (.75, 73, .75), (1.5, 80, .5), (4.5, 78, .5), (5, 76, 1)]),
    'eye': dict(ch=[(2, 'C#m')], beat='heart', full=.35, tune=[]),  # the busker takes the tune
    'piccadilly': dict(ch=[(2.5, 'A'), (1.5, 'E')], beat='dusk', full=.7, tune=[]),
    'soho': dict(ch=[(2, 'F#m'), (2, 'B')], beat='full', full=.7, tune=[]),
    'lift': dict(ch=[(4, 'A'), (2, 'C#m'), (2, 'B+'), (4, 'E')], beat='', full=1, tune=[(0, 85, 1.5), (1.5, 83, .5), (2, 80, 1.5), (4, 83, 1), (5, 88, 1), (6, 87, 1), (7, 83, 1)])}
BEATS = {  # sixteenths of a bar: kick, snare, rim, open hat; the second bar answers the first
    'full': (([0, 3, 10], [4, 12], [7, 9, 15], [14]), ([0, 6, 9], [4, 11], [2, 7, 14], [8])), 'run': (([0, 3, 8, 10], [4, 12], [7, 9, 15], [2, 6, 14]), ([0, 6, 8, 11], [4, 12], [3, 9, 14], [2, 10, 14])),
    'half': (([0, 7], [8], [3, 14], []), ([0], [], [4, 7], [])), 'dusk': (([0, 10], [], [4, 7, 12], []), ([0, 6, 9], [], [4, 11, 14], [])), 'heart': (([0], [], [6], []), ([0], [], [6], [])), 'rise': (([0], [], [6, 10, 12, 14], []), ([0], [], [4, 12], []))}
KEY, PAD, LOW, DRM, BEL, ARP, FX = (Bus() for _ in range(7)); T = lambda b: b * B; swing = lambda k: (k + (.14 if k % 2 else 0)) * .25  # late off-beats, as London likes them
drop = round(at('wheelie') / B) if 'wheelie' in SH else 21; bar = 0
for s in CUT['shots']:
    b0 = round(s['at'] / B); n = s['beats']; q = SONG.get(s['id']) or dict(ch=[(4, ('A', 'B+', 'C#m', 'G#m')[bar % 4])], beat='full', full=.7, tune=[]); full = q['full']; opening = s['id'] == 'opening'; lift = s['id'] == 'lift'; tot = sum(c[0] for c in q['ch']); b = -(tot - n) if opening else 0; i = 0  # the opening is hung from its end, so the build always reaches the drop
    while b < n:
        d, name = q['ch'][i % len(q['ch'])]; i += 1; root, ch = HARM[name]; d0 = max(b, 0); d = min(b + d, n) - d0; b += q['ch'][(i - 1) % len(q['ch'])][0]
        if d <= 0: continue
        t = T(b0 + d0); u = (d0 / n) if opening or lift else 0; g = full if not opening else .36 + .4 * u ** 1.5
        soft = opening or lift or q['beat'] in ('half', 'dusk', 'heart', '')
        for m in ch: PAD.put(pad(m, d * B, .34 * (.45 + .75 * g), .9 if opening and i < 4 else .12 if not soft else .3, .55 + .65 * g), t)
        if g > .7: PAD.put(pad(ch[1] + 12, d * B, .2 * g, .3, 1), t); PAD.put(pad(ch[3] + 12, d * B, .18 * g, .3, 1), t)
        PAD.put(pad(root + 12 if root >= 33 else root + 24, d * B, .30 * (.5 + .6 * g), .2, .7), t)
        # keys: the chord, then an answer off the beat
        hits = [(0, 1.4, 1), (1.5, 1.2, .6), (2.79, 1, .7)] if opening and i > 3 else [(0, 1.4, 1)] if q['beat'] in ('', 'heart') else [(0, .7, 1), (.79, .4, .7), (1.5, .8, .85)] if d >= 2 else [(0, .6, 1), (.79, .5, .75)]
        if d >= 4 and q['beat'] not in ('', 'heart'): hits += [(2.79, .6, .7), (3.5, .4, .6)]
        for o, l, v in hits:
            if o < d: [KEY.put(tine(m, l * B * (2 if soft else 1), (.30 + .32 * g) * v), t + o * B + j * .006, 1, (j - 1.5) * .3) for j, m in enumerate(ch)]
        # bass
        r = root if root >= 30 else root + 12; five = 8 if name == 'D#' else 7  # B with its third in the bass
        if opening or lift or q['beat'] in ('heart', '', 'half'): LOW.put(bass(r, min(d, 4) * B * .96, (.3 + .45 * u) if opening else .62), t); opening and i > 3 and LOW.put(bass(r, 1.3 * B, .3 + .4 * u), t + 2.5 * B); root < 30 and LOW.put(bass(root, min(d, 4) * B * .96, .32 * (u if opening else 1)), t)
        else:
            for o, l, up, v in ((0, .7, 0, 1), (.79, .2, 12, .55), (1.5, .45, 0, .85), (2.29, .2, five, .6), (2.5, .5, 0, .8), (3.29, .25, 12, .6), (3.5, .4, five, .7)):
                if o < d: LOW.put(bass(r + up, min(l, d - o) * B, (.52 + .22 * g) * v), t + o * B)
        # the run: sixteenths that bubble up through the chord, an octave higher as it goes
        if q['beat'] == 'run' or (opening and d0 >= n - 8) or s['id'] == 'soho' or (lift and d0 < 8):
            up = ch + tuple(m + 12 for m in ch)
            for k in range(int(d * 4)): v = (.5 if k % 4 == 0 else .34 if k % 2 == 0 else .24) * (1 if q['beat'] == 'run' else .35 + .4 * (d0 + k / 4) / n); ARP.put(pluck(up[(k * 3 + k // 8) % 8] + 12, .4, v * (.7 + .4 * full)), t + swing(k) * B, 1, .55 * np.sin(k * 1.9))
    for o, m, l in q['tune']:
        if o < n: v = .62 if not opening else .34; BEL.put(hand(m, max(1.4, l * B + .9), v * (.7 + .4 * full)), T(b0 + o), 1, .1); full > .8 and not lift and BEL.put(hand(m - 12, 1.2, v * .55), T(b0 + o) + .008, 1, -.25); full > .65 and KEY.put(tine(m - 12, l * B, .34), T(b0 + o), 1, .15)
    if lift: [PAD.put(pad(m, l * B, .34, .12, 1.1), T(b0 + o)) for o, m, l in q['tune']]
    if s['id'] == 'mall': [PAD.put(pad(m - 12, l * B, .3, .06, 1.2), T(b0 + o)) for o, m, l in q['tune']]
    if q['beat']:
        for bb in range(0, n, 4):
            K, S, G, O = BEATS[q['beat']][bar % 2]; bar += 1; v = .62 + .3 * full
            for k in range(min(16, (n - bb) * 4)):
                t = T(b0 + bb + swing(k))
                if k in K: DRM.put(kick(v * (1 if k == 0 else .82)), t)
                if k in S: DRM.put(snare(v * .95), t + .004, 1, .06)
                if k in G: DRM.put(rim(v * .62) if q['beat'] in ('dusk', 'half', 'heart', 'rise') else snare(v * .26), t, 1, -.3)
                if k in O: DRM.put(hat(v * .5, 1), t, 1, .3)
                if q['beat'] in ('full', 'run', 'rise') or (q['beat'] == 'dusk' and k % 2 == 0): DRM.put(hat(v * (.62 if k % 4 == 2 else .4 if k % 2 == 0 else .26) * (.6 if q['beat'] in ('dusk', 'rise') else 1)), t + R.uniform(0, .004), 1, .35 if k % 2 else -.2)
o0 = drop  # the build into the wheelie, counted back from it
for k in range(28):  # a beat heard through a wall, then in the room; it holds its breath for the last beat
    b = o0 - 8 + k * .25; v = (k + 6) / 34
    if k % 8 in (0, 3): DRM.put(kick(.3 + .4 * v), T(b))
    if k % 8 == 4: DRM.put(rim(.35 + .35 * v), T(b), 1, .1)
    DRM.put(hat((.5 if k % 4 == 2 else .28) * v), T(o0 - 8 + swing(k)), 1, .35 if k % 2 else -.25)
for k in range(8): DRM.put(snare(.10 + .05 * k), T(o0 - 3 + k * .25), 1, .06)
for k, m in enumerate((40, 40, 44, 47)): DRM.put(tom(m, .34 + .1 * k), T(o0 - 1 + k * .25), 1, -.3 + .2 * k)
FX.put(riser(4 * B, .55), T(o0 - 4)); DRM.put(crash(.55), T(o0)); DRM.put(kick(.5), T(o0))
def mark(i, v, up=0):  # a cymbal on the cut, with breath drawn before it
    if i in SH: DRM.put(crash(v), at(i)); up and FX.put(riser(up * B, .42), at(i) - up * B)
mark('bridge', .3, 1); mark('google', .42, 2); mark('cheapside', .42, 3); mark('broadgate', .25); mark('mall', .6, 3); mark('towerair', .32); mark('lift', .55, 3)
if 'lift' in SH:
    b = round(at('lift') / B); DRM.put(kick(.9), T(b)); DRM.put(tom(33, .8), T(b)); FX.put(riser(4 * B, .5), T(b + 4)); DRM.put(crash(.4), T(b + 8)); [BEL.put(hand(m, 3, .34 - .03 * k), T(b + 8 + k * .5), 1, (-.4, .3, -.1, .4)[k]) for k, m in enumerate((88, 92, 95, 100))]
    for k in range(14): DRM.put(tom(28 + 12 * (k % 2 == 0), .16 + .022 * k), T(b + 4.5 + k * .25), 1, -.2 + .4 * (k % 2))

# ---------- the city, shot by shot. Places come from the film's own cameras
CITY, ST, SQ, AR, FAR = (Bus() for _ in range(5)); ROOMS = {'street': ST, 'square': SQ, 'arch': AR, 'far': FAR}
def where(i, src, t): V = np.array(SH[i]['src'][src]); u = np.arange(len(V)) * CUT['step']; return [np.interp(t, u, V[:, k]) for k in (0, 1, 2)]
def place(i, src, x, g=.3, t0=0.0, ref=5.0, room='street', wet=.18, hold=True, fade=.05):  # a sound at a place in the picture: left to right, near to far, duller when far or behind us
    if i not in SH: return
    x = np.asarray(x, float).copy(); n = len(x); t = t0 + np.arange(n) / SR
    if hold: m = min(n, int((L(i) + .04 - t0) * SR)); x, t, n = x[:m], t[:m], m; k = min(n // 2, int(fade * SR)); w = ease(np.arange(k) / k); x[:k] *= w; x[-k:] *= w[::-1]
    p, d, f = where(i, src, t); dull = np.clip(d / 140, 0, .85) + np.clip(-f, 0, 1) * .25; far = shape(x, lp(1500)); y = (x * (1 - np.clip(dull, 0, 1)) + far * np.clip(dull, 0, 1)) * (ref / np.maximum(d, ref)) ** .85 * g; a = (np.clip(p * .9, -.92, .92) + 1) * np.pi / 4; z = np.stack([y * np.cos(a), y * np.sin(a)]) * 1.414; CITY.put(z, at(i) + t0); ROOMS[room].put(z, at(i) + t0, wet * (1 + min(1.5, float(d.mean()) / 40)))
def under(i, x, g=1.0, fin=.09, fout=.09, room=None, wet=.1):  # lays a sound under one whole shot; neighbours cross over the cut, so nothing clicks. x: seconds -> sound
    if i not in SH: return
    d = L(i) + .09; y = x(d) * g; t = np.arange(y.shape[-1]) / SR; y = y * np.sin(np.pi / 2 * ease(t / fin)) * np.sin(np.pi / 2 * ease((d - t) / fout)); CITY.put(y, at(i) - .045); room and ROOMS[room].put(y, at(i) - .045, wet)
def wheels(i, *what, g=1.0):  # her own bike, close under us or where she is seen
    if i in SH: [place(i, 'lead', loop(k, L(i) + .04, r), a * g, ref=3, wet=.05) for k, a, r in what]
def passing(i, cue, k, g, ref=5, **o):  # an engine on its road: the pitch falls as it goes by
    if i in SH and cue in SH[i]['src']: n = int((L(i) + .04) * SR); d = where(i, cue, np.arange(n) / SR)[1]; v = np.gradient(shape(np.pad(d, (4000, 4000), 'edge'), lp(8))[4000:-4000]) * SR; place(i, cue, loop(k, n / SR + 1e-6, 1 / (1 + np.clip(v, -25, 25) / 343)), g, ref=ref, **o)
air = lambda g, lo=.5: (lambda d: loop('wind', d) * slow(d, 1.3, lo, 1.3) * g); hum = lambda g: (lambda d: loop('hum', d) * g); talk = lambda g, k='crowd': (lambda d: loop(k, d) * g)
def steps(i, src, every, g, n, t0=.05, heel=True):
    for k in range(n): place(i, src, sound('step%d' % (k % 3))[0] * (1 if heel else .7), g * R.uniform(.75, 1.1), t0 + k * every + R.uniform(-.012, .012), hold=False)
def thump(*parts): return lambda d: sum(a * np.sin(2 * np.pi * f * sec(d)) * np.exp(-sec(d) * q) for f, a, q in parts)
def yell(d, f0, f1, v):  # one happy throat: breath, a rough edge, a vowel; many of these are a cheer, one held steady would be a synthesizer
    t = sec(d); f = f0 + (f1 - f0) * np.sin(np.pi * np.clip(t / d * 1.1 + .05, 0, 1)) ** .8; f *= 1 + .02 * slow(d, 55, -1, 1) + .02 * slow(d, 9, -1, 1); p = 2 * np.pi * np.cumsum(f) / SR; F = ((430, 850, 2600), (650, 1150, 2700), (700, 1700, 2600))[v]; y = np.zeros(len(t))
    for k in range(1, 26): w = f * k; y += np.sin(p * k + k * k * .3) * sum(a * np.exp(-((w - c) / b) ** 2) for a, b, c in zip((1, .7, .35), (150, 190, 330), F)) * (w < 7000)
    return np.tanh((y * (1 + .5 * slow(d, 130, -1, 1)) + shape(hiss(len(t)), both(bp(F[1], .7), lp(5000))) * .35) * 1.5) * ease(t / .06) * ease((d - t) / .18)
def claps(d, people, g):  # each pair of hands has its own note and its own pace
    y = np.zeros(int((d + .1) * SR)); c = sec(.05)
    for _ in range(people):
        f = R.uniform(700, 1900); C = [shape(hiss(len(c)), both(bp(f * R.uniform(.92, 1.08), 1), lp(4500))) * np.exp(-c * 140) * ease(c / .003) for _ in range(3)]; r = R.uniform(3.3, 5.2); t = R.uniform(0, .3); q = R.uniform(.5, 1); j = 0
        while t < d: k = int(t * SR); y[k:k + len(c)] += C[j % 3] * q; t += R.uniform(.9, 1.1) / r; j += 1
    return y[:int(d * SR)] * g
def flight(d, slowest, note):  # one bird going up: a soft rush of air with every stroke, quick at first
    t = sec(d); p = np.cumsum(slowest * (1 + .5 * np.exp(-t * 2)) * (1 + .08 * slow(d, 3, -1, 1))) / SR + R.uniform(0, 1); return shape(hiss(len(t)), both(hp(250), bp(note, .6))) * np.sin(np.pi * np.clip(p % 1 / .7, 0, 1)) ** 2 * (.75 + .25 * np.sin(np.floor(p) * 7.3))
if 'opening' in SH:
    d = L('opening'); t = sec(d); w = loop('wind', d, 1.25) * .75 + loop('wind', d, 2.0) * .2; CITY.put(w * ease(t / .5) * (.12 + .88 * (1 - ease((t - 2.4) / 3))) * (1 + .7 * np.exp(-((t - 1.9) / .5) ** 2)), 0)  # high air, thickest in the cloud
    CITY.put(loop('hum', d) * ease(t / 3) * .5 + loop('crowd', d) * ease((t - 3) / 2.4) * .26, 0); ROOMS['street'].put(loop('crowd', d) * ease((t - 3.4) / 2.4) * .16, 0)
    for k, m in enumerate((68, 66, 64, 59)): place('opening', 'tower', tower(m, .9 if k < 3 else 1), .8, (1 + 2 * k) * B, ref=1100, room='far', wet=.34, hold=False)  # first quarter, G# F# E B
    steps('opening', 'lead', .40, .3, 7, 2.55, heel=False)
    beep = sec(.09); place('opening', 'dock', np.sin(2 * np.pi * 1976 * beep) * ease(beep / .004) * ease((.09 - beep) / .01), .10, 5.45, hold=False)  # green light ...
    rr = sec(.4); [CITY.put((np.sin(2 * np.pi * 400 * rr) + np.sin(2 * np.pi * 450 * rr)) * ease(rr / .01) * ease((.4 - rr) / .01) * .035, q) for q in (7.75, 8.35)]  # brr-brr: a British phone
    k = sec(.4); place('opening', 'dock', thump((112, 1, 26), (171, .7, 32), (640, .4, 60), (2900, .22, 45))(.4) * .5 + shape(hiss(len(k)), bp(1900, 1.5)) * np.exp(-k * 55) * .5, .62, 5.81, hold=False)  # ... then pull: the lock lets go
    place('opening', 'lead', loop('hub3', 2.3, .8), .2, 5.95); paper = sec(1.1); place('opening', 'seller', shape(hiss(len(paper)), both(hp(1600), lp(9000))) * np.clip(slow(1.1, 26, -1.1, 1), 0, 1) ** 1.5, .16, 8.35, hold=False)  # tulips into paper
    for q in (7.7, 9.0): place('opening', 'seller', thump((310, 1, 17), (742, .7, 21), (1290, .4, 26))(.4), .13, q, hold=False)  # a tin bucket
    place('opening', 'lead', sound('bell')[0], .2, d - 1.0, hold=False); place('opening', 'lead', loop('hub3', 1.3, np.linspace(.9, 1.7, int(1.3 * SR))), .3, d - 1.3); place('opening', 'lead', sound('gear')[0], .25, d - .55, hold=False)
if 'wheelie' in SH:
    d = L('wheelie'); under('wheelie', hum(.3)); under('wheelie', talk(.34, 'pub'), room='square', wet=.25); wheels('wheelie', ('setts7', .42, .8), ('hub6', .16, .95))
    for k in range(30): f = R.choice([290, 360, 450, 560]) * R.uniform(.9, 1.1); place('wheelie', ('crowdR', 'performer', 'crowdL', 'crowdR')[k % 4], yell(R.uniform(.35, .85), f, f * R.uniform(1.35, 1.8), (1, 2, 2)[k % 3]), .055, R.uniform(1.8, 2.3) if k > 11 else R.uniform(0, .25), ref=14, room='square', wet=.3, hold=False)  # they whoop as the wheel goes up, and again when the line is out
    place('wheelie', 'crowdR', claps(d, 70, .3), .3, .1, ref=14, room='square', wet=.3); place('wheelie', 'performer', claps(d, 60, .3), .3, .15, ref=12, room='square', wet=.3)
if 'westminster' in SH: under('westminster', air(.42)); under('westminster', hum(.3)); place('westminster', 'tower', tower(52, 1, 7.5), .85, 0, ref=165, room='far', wet=.42, hold=False); place('westminster', 'tower', thump((760, .5, 60), (1480, .4, 70), (2350, .3, 90))(.15), .12, 0, ref=165, room='far', hold=False)  # the hour, E3, once; and the hammer
if 'bridge' in SH: under('bridge', hum(.4)); under('bridge', air(.24)); wheels('bridge', ('asphalt', .2, 1), ('hub6', .26, 1.25), ('chain', .16, 1)); passing('bridge', 'cue0', 'busRun', 2.4, 6); passing('bridge', 'cue0', 'asphalt', .7, 6); passing('bridge', 'cue1', 'dieselRun', .5, 6); [place('bridge', 'gulls', sound('gull%d' % k)[0], g, q, ref=30, hold=False) for k, q, g in ((1, .1, .16), (2, 1.3, .14))]
if 'trafalgar' in SH:
    d = L('trafalgar'); under('trafalgar', talk(.34), room='square', wet=.2); under('trafalgar', lambda d: loop('fountain', d) * .08); wheels('trafalgar', ('paving7', .3, .9))
    for k in range(26): q = .02 + .02 * k; n = d + .8 - q; e = sec(n); place('trafalgar', ('birds', 'birds2')[k % 2], flight(n, R.uniform(6, 8.5), R.uniform(500, 1500)) * ease(e / .03) * np.exp(-e * 1.2) * ease((n - e) / .4), .42 * R.uniform(.5, 1), q, ref=6, room='square', wet=.25, hold=False)
    [place('trafalgar', 'warden', sound('coo0')[0], .10, .0, hold=False)]
if 'google' in SH: under('google', hum(.4)); under('google', talk(.3), room='street', wet=.2); wheels('google', ('asphalt', .3, 1), ('hub6', .4, 1.2)); place('google', 'lead', sound('bell')[0], .12, 1.2, hold=False)
if 'battersea' in SH:
    under('battersea', hum(.32)); under('battersea', air(.24)); under('battersea', lambda d: loop('river', d) * .2); wheels('battersea', ('asphalt', .3, 1.05), ('hub6', .42, 1.25)); [place('battersea', 'lead', sound('gull%d' % k)[0], .07, q, ref=5, room='far', hold=False) for k, q in ((1, .05), (2, 1.9))]
if 'lloyds' in SH: under('lloyds', hum(.42)); under('lloyds', talk(.16), room='street', wet=.35); wheels('lloyds', ('asphalt', .32, .9), ('hub6', .42, 1.1))
if 'stpauls' in SH:
    under('stpauls', air(.4)); under('stpauls', hum(.3))
    for k, m in enumerate((76, 75, 73, 71, 69, 68, 66, 64) * 2): k * .15 < L('stpauls') + .3 and place('stpauls', 'bells', tower(m, .5, 2.6), .62, .02 + k * .15 * 1.0, ref=140, room='far', wet=.4, hold=False)  # eight bells ringing rounds, top to bottom: the plain scale, nobody's tune
if 'cheapside' in SH:
    under('cheapside', hum(.42)); under('cheapside', talk(.2), room='street', wet=.15); under('cheapside', lambda d: loop('asphalt', d) * .14); wheels('cheapside', ('asphalt', .2, 1), ('hub6', .26, 1.5), ('chain', .16, 1.1)); steps('cheapside', 'heels', .47, 1.1, 5); p = sec(.07)
    for k, m in enumerate((76, 73, 69, 66, 75, 71, 68, 64) * 2): k * .15 < L('cheapside') and place('cheapside', 'bow', tower(m, .5, 2.4), .5, .02 + k * .15, ref=60, room='far', wet=.3, hold=False)  # Bow Bells, close by: the same eight, odd bells first and then the even
if 'worship' in SH:
    under('worship', hum(.36)); under('worship', talk(.18), room='street', wet=.15); wheels('worship', ('asphalt', .3, .9), ('hub6', .42, 1.15)); m = sec(1.5); place('worship', 'steam', (shape(hiss(len(m)), both(hp(2300), lp(9500))) * .8 + shape(hiss(len(m)), bp(620, 5)) * 1.6 * slow(1.5, 24, .3, 1)) * ease(m / .12) * ease((1.5 - m) / .2) * slow(1.5, 9, .6, 1), .13, .75, ref=7); [place('worship', 'barista', sound('clink%d' % k)[0], .3, q, hold=False) for k, q in ((0, .04), (1, 1.35))]
if 'broadgate' in SH: under('broadgate', hum(.4)); under('broadgate', talk(.36, 'pub'), room='street', wet=.3); wheels('broadgate', ('asphalt', .3, .9), ('hub6', .42, 1.15)); place('broadgate', 'cab', loop('diesel', L('broadgate') + .04), 1.0, ref=8); [place('broadgate', 'two', sound('clink%d' % k)[0], .4, q, ref=9, hold=False) for k, q in ((1, 1.0), (2, 2.05))]
if 'spitalfields' in SH: under('spitalfields', hum(.3)); under('spitalfields', talk(.46), room='street', wet=.3); wheels('spitalfields', ('paving7', .42, 1), ('hub6', .36, 1.2)); place('spitalfields', 'market', loop('pub', L('spitalfields') + .04).mean(0), 1.3, ref=9); place('spitalfields', 'left', loop('crowd', L('spitalfields') + .04).mean(0), .8, ref=9); [place('spitalfields', 'market', thump((190, 1, 30), (420, .7, 45), (880, .4, 60))(.2), .3, q, ref=9, hold=False) for q in (.15, 1.95)]
if 'mall' in SH:
    under('mall', hum(.4)); under('mall', lambda d: loop('wind', d, 1.4) * .16); wheels('mall', ('asphalt', .7, .9), ('hub6', .7, 1.2)); passing('mall', 'cue0', 'dieselRun', 1.3, 9); passing('mall', 'cue1', 'dieselRun', .8, 9)
    drum = lambda v: (shape(hiss(int(.16 * SR)), both(hp(700), lp(5200))) * np.exp(-sec(.16) * 30) * .7 + np.sin(2 * np.pi * 205 * sec(.16)) * np.exp(-sec(.16) * 30)) * v; [place('mall', 'drums', drum(v), .30, q * B, ref=440, room='far', wet=.2, hold=False) for q, v in ((0, 1), (.5, .5), (.75, .5), (1, 1), (1.5, .5), (1.75, .5), (2, 1), (2.25, .5), (2.5, .7), (2.75, .5), (3, 1), (3.5, .8)) if q * B < L('mall')]  # a guard's side drums, far up the road
    for k in range(9): place('mall', 'hooves', thump((620, 1, 70), (1180, .7, 85), (240, .6, 50))(.12) * R.uniform(.7, 1), .20, .05 + (k // 2) * .55 + (k % 2) * .23 + R.uniform(-.015, .015), ref=220, hold=False)
if 'towerair' in SH:
    under('towerair', air(.36)); under('towerair', hum(.32)); under('towerair', lambda d: loop('river', d) * .34); d = 2.2; t = sec(d); f = 61.735 * (1 + .012 * np.exp(-t * 5)); p = 2 * np.pi * np.cumsum(f) / SR; horn = sum(np.sin(p * k + k * 1.7) / k ** .55 * np.exp(-((k * 61.7 - 250) / 330) ** 2) for k in range(1, 16)) * ease(t / .16) * ease((d - t) / .45) * (1 + .08 * np.sin(p / 4)); place('towerair', 'boat', horn, .055, 1.5 * B, ref=205, room='far', wet=.5, hold=False); place('towerair', 'river', loop('diesel', L('towerair') + .04, .55), .3, ref=200)
if 'towerride' in SH:
    under('towerride', hum(.36)); under('towerride', air(.2)); under('towerride', lambda d: loop('river', d) * .1); wheels('towerride', ('asphalt', .35, .85), ('hub6', .42, 1.1)); place('towerride', 'cab', loop('diesel', L('towerride') + .04, 1.1), .62, ref=3); place('towerride', 'road', loop('asphalt', L('towerride') + .04, .8), .5, ref=8)
    for k in range(3):  # the bridge has joints: front wheel, back wheel
        for o, v in ((0, 1), (1.09 / 6.6, .8)): place('towerride', 'lead', thump((84, 1, 24), (163, .7, 34), (520, .3, 60))(.3), .5 * v, .28 + k * .8 + o, ref=5, room='arch', wet=.3, hold=False)
if 'lanterns' in SH:
    under('lanterns', hum(.26)); under('lanterns', talk(.62), room='street', wet=.3); wheels('lanterns', ('paving7', .26, .95), ('hub6', .26, 1.1)); place('lanterns', 'fan', shape(hiss(int((L('lanterns') + .04) * SR)), both(hp(110), lp(900, 1))) * .12 + .03 * np.sin(2 * np.pi * 98 * sec(L('lanterns') + .04)), 1.6, ref=8)
    for i, (s, q) in enumerate((('wokL', .1), ('wokR', .75), ('wokL', 1.5), ('wokR', 2.2), ('wokL', 2.75))): m = sec(.9); place('lanterns', s, shape(hiss(len(m)), both(hp(2600), lp(9000))) * ease(m / .03) * np.exp(-m * 4) * slow(.9, 40, .3, 1), .28, q, ref=10, hold=False); [place('lanterns', s, thump((930 * h, 1, 24), (1610 * h, .6, 30), (2870 * h, .4, 38))(.3), .13, q + o, ref=10, hold=False) for o, h in ((.02, 1), (.2, 1.03), (.31, .98))]
    place('lanterns', 'lead', sound('bell')[0], .10, .35, hold=False)
if 'eye' in SH:
    under('eye', air(.3)); under('eye', hum(.3)); under('eye', lambda d: loop('river', d) * .22)
SAX = [(0, 71, .5, .8), (.5, 73, .25, .8), (.75, 76, .8, 1), (1.55, 75, .45, .8), (2, 73, .75, .85), (2.75, 71, .25, .7), (3, 68, 1.4, .8), (4.5, 71, .5, .6), (5, 73, .9, .55)]  # a busker's own few bars: first by the river, then somewhere behind the buses
if 'eye' in SH:
    x = sax(SAX); t = np.arange(len(x)) / SR; g = 1 - .62 * ease((t - L('eye') + .1) / .25); y = np.stack([x * g * .95, x * g * 1.05]); CITY.put(y, at('eye'), .62); FAR.put(y, at('eye'), .3); SQ.put(y, at('eye'), .2)
if 'piccadilly' in SH:
    d = L('piccadilly'); under('piccadilly', hum(.4)); under('piccadilly', talk(.42), room='square', wet=.3); place('piccadilly', 'crowd', loop('pub', d + .04).mean(0), 1.0, ref=12, room='square'); wheels('piccadilly', ('asphalt', .4, .85), ('hub6', .4, 1.05)); passing('piccadilly', 'cue0', 'dieselRun', .6, 8)
    place('piccadilly', 'steps', shape(loop('train', d + .04), lp(420)) * 1.6 + shape(hiss(int((d + .04) * SR)), both(hp(70), lp(330))) * .16, 1.0, ref=11, room='arch', wet=.5)  # warm air and a train under the steps
    place('piccadilly', 'bus', loop('bus', d + .04), .9, ref=7); place('piccadilly', 'bus', sound('airbrake')[0], .30, .3, ref=8, hold=False); [place('piccadilly', 'bus', thump((1320, 1, 9), (2640, .3, 14))(.3) * ease(sec(.3) / .004), .06, 1.35 + k * .22, ref=8, hold=False) for k in range(3)]
if 'soho' in SH:
    d = L('soho'); under('soho', hum(.3)); under('soho', lambda d: loop('rain', d) * .62); wheels('soho', ('spray', .42, .9), ('hub6', .3, 1)); passing('soho', 'cue0', 'dieselRun', .8, 8); place('soho', 'brollyL', loop('brolly', d + .04), .5, ref=5); place('soho', 'brollyR', loop('brolly', d + .04), .5, ref=5)
    t = sec(d + .04); o = ease((t - 1.35) / .28) * (1 - .55 * ease((t - d + .35) / .35)); x = loop('pub', d + .04).mean(0) * 1.6; place('soho', 'pub', shape(x, lp(420)) * (1 - o) * .8 + x * o, 1.0, ref=7, wet=.3); place('soho', 'pub', sound('laugh')[0], .22, 1.5, ref=7, hold=False); place('soho', 'pub', sound('knock')[0], .3, 1.33, ref=7, hold=False); place('soho', 'pub', sound('clink1')[0], .3, 1.85, ref=7, hold=False)
if 'lift' in SH:
    d = L('lift'); t = sec(d); go = (1 - .93 * ease((t - .9) / 3.0)) * (1 - ease((t - d + 1.9) / 1.6)); CITY.put((loop('crowd', d) * .40 + loop('asphalt', d) * .2) * ease(t / .05) * go, at('lift')); CITY.put(loop('hum', d) * .5 * (1 - ease((t - d + 1.9) / 1.6)) * ease(t / .05), at('lift')); CITY.put(loop('wind', d, 1.3) * .62 * ease((t - 1.2) / 2.0) * (1 - .97 * ease((t - 4.0) / 1.2)), at('lift')); place('lift', 'lead', loop('hub6', 1.9, 1) * (1 - ease((sec(1.9) - .9) / 1)), .3, 0)
    place('lift', 'tower', tower(64, 1, 2.6), .7, 8 * B if d > 8 * B + 1 else d - 1.8, ref=1900, room='far', wet=.5, hold=False)  # the last chime, home, as the picture goes black

# ---------- the voices
def heard(p):  # any recording, as one clean channel at 48 kHz: no rumble, no silence at the ends, even loudness
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
    if len(x) < SR // 20: return None
    x = shape(x, hp(85, 3)); k = 480; e = np.sqrt(np.mean(x[:len(x) // k * k].reshape(-1, k) ** 2, axis=1)); top = np.sort(e)[int(len(e) * .9)]
    if top < 1e-5: return None
    on = np.nonzero(e > top * .06)[0]; x = x[max(0, on[0] * k - 960):(on[-1] + 1) * k + 2400].copy(); e = np.sqrt(np.mean(x[:len(x) // k * k].reshape(-1, k) ** 2, axis=1)); x /= np.sqrt(np.mean(e[e > e.max() * .15] ** 2)); g = np.interp(np.arange(len(x)), np.arange(len(e)) * k + k / 2, 1 / np.maximum(1, np.convolve(np.pad(e / e[e > e.max() * .15].mean(), 4, 'edge'), np.ones(9) / 9, 'valid')) ** .5); x = np.tanh(x * g * .5) * 2; f = min(len(x) // 4, 240); x[:f] *= ease(np.arange(f) / f); x[-f:] *= ease(np.arange(f) / f)[::-1]; return x
TALK, dip, duck = [], np.zeros(N + SR * 8), np.zeros(N + SR * 8); clock = np.arange(N + SR * 8) / SR; gate = lambda a, b, i, o: ease((clock - a + i) / i) * ease((b + o - clock) / o)
said = []
for id, shot, t0, name, line, pan, dist, room, most in VOICES:
    if shot not in SH or t0 > L(shot): print('no place in the cut for', id); continue
    a = at(shot) + t0; dip = np.maximum(dip, gate(a, a + most, .12, .2)); p = os.path.join(VOX, id + '.wav')
    if not os.path.exists(p): continue
    x = heard(p)
    if x is not None and room == 'phone': x = shape(x, both(hp(420, 3), lp(3300, 3))); x = np.tanh(x * 2.2) / 1.6; room = 'close'
    if x is None: print('nothing to hear in', id); continue
    n = len(x); long = n / SR
    if long > most + .15: print('%s lasts %.2f s; there is room for %.2f' % (id, long, most))
    duck = np.maximum(duck, gate(a, a + long, .09, .28)); u = np.linspace(0, 1, n); two = lambda q: q[0] + (q[1] - q[0]) * u if isinstance(q, tuple) else np.full(n, float(q)); P, D = two(pan), two(dist); y = x * 2 ** (-np.log2(np.maximum(D, 1.5) / 1.5) * .2); q = np.clip((D - 3) / 40, 0, .4); y = y * (1 - q) + shape(y, lp(2600)) * q; w = (np.clip(P * .8, -.8, .8) + 1) * np.pi / 4; z = np.stack([y * np.cos(w), y * np.sin(w)]) * 1.414 * .15; TALK.append((z, a, {'open': 'street'}.get(room, room), {'close': .02, 'open': .06}.get(room, .10 + .012 * float(D.mean())), float(D.mean()))); said.append(id)

# ---------- the mix
def echo(k, x): ir = sound(k); return convolve(x, ir / np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True)))
pump = np.ones(N + SR * 8); hit = np.abs(shape(DRM.b.mean(0), lp(90))); k = 480; e = hit[:len(hit) // k * k].reshape(-1, k).max(1); e /= e.max() + 1e-9; z = 0; o = np.zeros(len(e))
for i, v in enumerate(e): z = max(v, z * .93); o[i] = z
pump = 1 - .30 * np.interp(np.arange(len(pump)), np.arange(len(o)) * k + k / 2, np.convolve(np.pad(o, 1, 'edge'), [.25, .5, .25], 'valid'))  # the band breathes with the kick
music = (KEY.b * 1.05 + PAD.b * 1.0 + LOW.b * .95 + ARP.b * .85) * pump + DRM.b * .92 + BEL.b * .95 + FX.b; music += space(KEY.b * .22 + PAD.b * .26 + BEL.b * .42 + ARP.b * .25 + FX.b * .4 + DRM.b * .06, 2.4, 2800)
if 'soho' in SH and 'opening' in SH:  # heard through a wall: until the street is reached, and in Soho until the pub door opens
    wall = np.maximum((1 - ease((clock - 6.5) / 4.5)) * .55, .8 * gate(at('soho') + .05, at('soho') + 1.3, .12, .5)); music = music * (1 - wall) + shape(music, lp(480, 1)) * wall
city = CITY.b + echo('street', ST.b) + echo('square', SQ.b) + echo('arch', AR.b) + space(FAR.b, 3.4, 1900)
speech = lambda w: np.exp(-np.clip(np.abs(np.log2(w / 1500)) - 1.1, 0, 9) ** 2 / .35)  # about 700 Hz to 3.2 kHz
part = lambda x, g: x - shape(x, speech) * (1 - db(g * dip - 3 * duck))  # where a line falls, music and city make a little room for words, spoken or not
bell = np.ones(len(clock))
if 'westminster' in SH: bell -= .3 * gate(at('westminster'), at('westminster') + L('westminster') * .8, .02, .4)
ARC = {'google': -.3, 'battersea': .4, 'lloyds': -.8, 'opening': 0, 'wheelie': 1, 'westminster': -1, 'trafalgar': -1.5, 'stpauls': -1, 'cheapside': -.6, 'worship': -.2, 'broadgate': .3, 'spitalfields': .9, 'mall': .9, 'towerair': -.5, 'towerride': -1, 'lanterns': -.5, 'eye': -1.5, 'piccadilly': 0, 'soho': -.3, 'lift': 2.2}  # decibels: the shape of the whole film
k = [q for s in CUT['shots'] for q in (s['at'] + .02, s['at'] + s['len'] - .06)]; arc = np.interp(clock, k, [ARC.get(s['id'], 0) for s in CUT['shots'] for _ in (0, 1)])
music = part(shape(music, hp(28, 2)), -4) * bell * db(arc) * db(-5 * duck) * .62; city = part(shape(city, hp(38, 2)), -4) * db(-2.5 * duck) * .78; tone = lambda w: 1 + .55 / (1 + (2400 / w) ** 2) - .17 * np.exp(-(np.log2(w / 280) / .8) ** 2); t = np.arange(N) / SR; last = (1 - ease((t - (LEN - .75)) / .72)) * ease(t / .02)
stems = {'music': shape(music[:, :N] * last, tone), 'city': shape(city[:, :N] * last, tone), 'voices': np.zeros((2, N))}
VOC, AFTER = Bus(), {'street': Bus(), 'square': Bus(), 'close': Bus()}; words = lambda x: 10 * np.log10(np.mean(np.sum(shape(x, both(hp(400, 4), lp(4000, 4))) ** 2, 0)) + 1e-12)
for z, a, room, wet, far in TALK:  # each line is set against what sounds under it: 10 dB clear of it when near, 7 when far, but never pushed more than 10 dB
    i = int(a * SR); bed = (stems['music'] + stems['city'])[:, i:i + z.shape[1]]; g = db(float(np.clip(10 - min(3, far / 5) - (words(z[:, :bed.shape[1]]) - words(bed)), -4, 10))); VOC.put(z, a, g); AFTER[room].put(z, a, g * wet)
if TALK: stems['voices'] = (VOC.b + echo('street', AFTER['street'].b) + echo('square', AFTER['square'].b) + echo('street', AFTER['close'].b))[:, :N] * last
mix = sum(stems.values())
def save(x, p):
    with wave.open(p, 'wb') as f: f.setnchannels(2); f.setsampwidth(3); f.setframerate(SR); q = np.clip(np.round(x.T.reshape(-1) * 8388607), -8388608, 8388607).astype('<i4'); f.writeframes(q.view('u1').reshape(-1, 4)[:, :3].tobytes())
def loud(p): j = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'loudnorm=I=-14:TP=-1:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; j = json.loads(re.findall(r'\{[^{}]*\}', j)[-1]); return float(j['input_i']), float(j['input_tp']), float(j['input_lra'])
def limit(x, top):  # looks 4 ms ahead, lets go over 120 ms; peaks measured between samples too
    m = x.shape[1]; X = np.fft.rfft(x, axis=1); up = np.fft.irfft(np.pad(X, ((0, 0), (0, m * 2 - m // 2))), m * 4, axis=1) * 4; pk = np.abs(up).max(0)[:m * 4].reshape(m, 4).max(1); q = 1 - np.minimum(1, top / np.maximum(pk, 1e-9))
    k = 256; blocks = np.append(q[:m // k * k].reshape(-1, k).max(1), q[m // k * k:].max(initial=0)); e = 0; out = np.zeros(len(blocks) + 2); rel = np.exp(-k / SR / .12)
    for i, v in enumerate(blocks): e = max(v, e * rel); out[i] = e
    hold = np.maximum(np.maximum(out[:-1], np.roll(out[:-1], -1)), np.roll(out[:-1], 1)); s = np.interp(np.arange(m), np.arange(len(hold)) * k + k / 2, hold); return x * (1 - s)
p = os.path.join(OUT, 'score.wav'); one = np.abs(mix).max(); knee = lambda x: np.tanh(x * 1.25) / np.tanh(1.25); mix = knee(mix / one); g = .6; TOP = db(-1.5)
for _ in range(9):
    y = limit(mix * g, TOP); save(y, p); info = loud(p)
    if abs(info[0] + 14) < .1: break
    g *= db(-14 - info[0])
if 'stems' in sys.argv: os.makedirs(os.path.join(OUT, 'stems'), exist_ok=True); [save(np.clip(x / one, -1, 1), os.path.join(OUT, 'stems', k + '.wav')) for k, x in stems.items()]
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-lavfi', 'showspectrumpic=s=1600x700:legend=1:scale=log:fscale=log:stop=16000:color=magma', os.path.join(OUT, 'score.png')])
print('work/film/score.wav  %.1f s, %.2f LUFS, true peak %.2f dB, range %.1f LU, voices %d of %d' % (len(y[0]) / SR, *info, len(said), len(VOICES)))
