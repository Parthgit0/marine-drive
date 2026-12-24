"""London beyond the ride area, out to about 16 km, as three small files for src/horizon-worker.js.
   python horizon_extract.py london.osm.pbf cache.pkl      (once, a minute)
   python horizon.py cache.pkl public/data                 (about two minutes)
Every building becomes one or more turned boxes (centre, bearing, length, width, base, height, kind); rows of like houses join into one long box.
Files: hz-near (boxes within 3 km, trees), hz-far (boxes beyond), hz-map (roads, rails, parks, water, hills). Each is JSON: a header and base64 of a deflated binary."""
import sys, os, json, math, pickle, time, zlib, base64
from collections import defaultdict
from multiprocessing import Pool
import numpy as np, shapely
from shapely.geometry import Polygon, LineString, MultiPolygon, box
from shapely.ops import unary_union, linemerge
from shapely.strtree import STRtree
T0 = time.time()
def log(*a): print('%5.0fs' % (time.time() - T0), *a, flush=True)
RIDE = (-3942.38, -1780.16, 4164.10, 3170.91)       # the ride area: ground.json bounds
CUTS = ((-3942.38, -1780.16, -1933.08, 500.67), (388.03, 1668.90, 4164.10, 3170.91))      # corners of it that are not ridden: Paddington and Hyde Park, Kennington
FINE = (-4960, -4760, 9712, 4696)                    # the detailed ring: 3 km round it, and east as far as the dome at Greenwich
BOX = (-17000, -16500, 19000, 16500)                 # everything
LAT0, LON0 = 51.5080, -0.1281; KX, KZ = math.cos(math.radians(LAT0)) * 111320, 111260
P = lambda lat, lon: ((lon - LON0) * KX, -(lat - LAT0) * KZ)
def out_of(r, x, z):
    d = np.maximum(np.maximum(np.maximum(r[0] - x, x - r[2]), np.maximum(r[1] - z, z - r[3])), 0)
    if r is RIDE:       # inside a cut corner: how far to its open side
        a, b = CUTS; d = np.where((d == 0) & (x < a[2]) & (z < a[3]), np.minimum(a[2] - x, a[3] - z), d); d = np.where((d == 0) & (x > b[0]) & (z > b[1]), np.minimum(x - b[0], z - b[1]), d)
    return d
def pack(name): # the game's own map files
    b = b''.join(base64.b64decode(s) for s in json.load(open(name))); hl = int.from_bytes(b[4:8], 'little'); head = json.loads(b[8:8 + hl]); T = dict(float32='f4', uint32='u4', int32='i4', uint16='u2', int16='i2', uint8='u1')
    def get(k): t, o, n = head['sections'][k]; return np.frombuffer(b, '<' + T[t], n, 8 + hl + o)
    return head, get
# ---- hills: spot heights in metres above the sea. Central London is flat in the game, so land rises from 14 m
SPOTS = [(51.5647, -.1786, 134), (51.5716, -.1470, 131), (51.5608, -.1500, 98), (51.5590, -.1690, 95), (51.5702, -.1660, 105), (51.5550, -.1780, 85), (51.5500, -.1800, 60), (51.5396, -.1608, 66), (51.5942, -.1300, 98), (51.5900, -.1440, 103), (51.5790, -.1250, 75), (51.6000, -.1100, 35), (51.5800, -.0990, 30), (51.5700, -.1110, 45), (51.5640, -.1030, 34),
 (51.4241, -.0750, 112), (51.4330, -.0720, 106), (51.4400, -.0610, 80), (51.4390, -.0530, 98), (51.4160, -.0850, 108), (51.4100, -.1000, 95), (51.4300, -.0950, 60), (51.4270, -.1130, 70), (51.4210, -.1290, 58), (51.4000, -.0900, 70), (51.4500, -.1000, 35), (51.4550, -.0600, 45), (51.4580, -.0480, 50), (51.4740, -.0420, 40),
 (51.4695, .0670, 132), (51.4770, .0000, 45), (51.4700, .0080, 40), (51.4650, .0300, 50), (51.4850, .0600, 20), (51.4720, .0900, 80), (51.4400, .0300, 60), (51.4300, .0600, 70), (51.4100, .0200, 60), (51.4000, .0500, 85), (51.3800, -.0100, 85), (51.3750, -.0700, 75), (51.3700, -.1000, 60), (51.3650, -.1300, 60),
 (51.4350, -.2300, 53), (51.4400, -.2750, 55), (51.4500, -.2900, 50), (51.4200, -.2200, 45), (51.4080, -.2650, 45), (51.4500, -.2150, 40), (51.4620, -.1500, 25), (51.4450, -.1500, 30), (51.5720, -.3370, 124), (51.5850, -.3000, 65), (51.5520, -.3280, 85), (51.5450, -.2600, 60), (51.5620, -.2780, 65), (51.5700, -.2500, 70), (51.5280, -.3100, 55), (51.5200, -.2700, 40), (51.5300, -.2200, 35),
 (51.6150, -.2450, 130), (51.6300, -.2300, 125), (51.6500, -.2000, 128), (51.6200, -.1900, 95), (51.6050, -.2100, 85), (51.5800, -.2100, 75), (51.6350, -.1300, 80), (51.6400, -.1000, 60), (51.6250, -.3300, 140), (51.6400, -.3200, 146), (51.6450, .0300, 85), (51.6300, .0150, 80), (51.6050, .0250, 65), (51.6100, .1000, 80), (51.6300, .1200, 85), (51.6000, .0900, 40),
 # low ground: the Thames, the Lea and the Brent
 (51.5080, -.1281, 14), (51.5000, -.0200, 5), (51.5050, .0300, 5), (51.5150, .1000, 5), (51.5450, -.0150, 6), (51.5750, -.0400, 10), (51.6100, -.0300, 13), (51.5250, .0400, 8), (51.5500, .0500, 12), (51.4800, -.0200, 6), (51.4750, -.2300, 6), (51.4850, -.2900, 6), (51.4600, -.3200, 7), (51.4200, -.3100, 9), (51.4850, -.1500, 8), (51.4650, -.1800, 7), (51.4400, -.1900, 12), (51.4100, -.1800, 18), (51.5100, -.3300, 25), (51.5350, -.2700, 28), (51.5700, -.2280, 42), (51.5250, -.1600, 30), (51.5400, -.1300, 28), (51.5450, -.1000, 38), (51.5450, -.0750, 24), (51.5300, -.0500, 16), (51.5100, -.2000, 22), (51.4950, -.2200, 7), (51.5600, .0100, 25), (51.5750, .0100, 28)]
CELL = 400
def hills():
    q = np.array([(*P(a, b), h) for a, b, h in SPOTS]); gx = np.arange(BOX[0], BOX[2] + 1, CELL); gz = np.arange(BOX[1], BOX[3] + 101, CELL); X, Z = np.meshgrid(gx, gz); d2 = (X[..., None] - q[:, 0]) ** 2 + (Z[..., None] - q[:, 1]) ** 2 + 250. ** 2
    w = 1 / d2 ** 1.6; h = (w * q[:, 2]).sum(-1) / w.sum(-1); d = out_of(RIDE, X, Z); k = np.clip((d - 500) / 2600, 0, 1); k = k * k * (3 - 2 * k); h = np.maximum(h - 14, 0) * k; px, pz = P(51.5396, -.1608); h = np.maximum(h, 46 * np.exp(-((X - px) ** 2 + (Z - pz) ** 2) / 330. ** 2)); return h
# ---- buildings
SMALL = {'garage', 'garages', 'shed', 'outbuilding', 'service', 'hut', 'greenhouse', 'carport'}
HOUSE = {'house', 'semidetached_house', 'detached', 'terrace', 'bungalow', 'maisonette'}
SHEDS = {'industrial', 'warehouse', 'retail', 'supermarket', 'hangar', 'depot', 'sports_centre', 'train_station', 'stadium', 'grandstand', 'roof'}
# kinds: 0 slate terrace 1 tiled house 2 brick flats, flat roof 3 office, pale flat roof 4 glass tower 5 shed 6 church 7 residential tower
def cut(job): # a crooked footprint as a few boxes along its main wall
    co, ang, tol = job; c, s = math.cos(ang), math.sin(ang); p = co @ np.array([[c, -s], [s, c]]); lo, hi = p.min(0), p.max(0); st = max(1.5, min(6, max(hi - lo) / 40)); nx, ny = [max(1, int(math.ceil(v / st))) for v in hi - lo]
    gx = lo[0] + (np.arange(nx) + .5) * st; gy = lo[1] + (np.arange(ny) + .5) * st; X, Y = np.meshgrid(gx, gy); g = shapely.contains_xy(Polygon(p).buffer(0), X, Y); tot = g.sum(); out = []; g = g.copy()
    while tot and g.sum() > tol * tot and len(out) < 7:
        best = (0,); H = np.zeros(nx, int)
        for y in range(ny): # largest rectangle under a histogram
            H = np.where(g[y], H + 1, 0); stk = []
            for x in range(nx + 1):
                h = H[x] if x < nx else 0; s0 = x
                while stk and stk[-1][1] >= h:
                    s0, hh = stk.pop(); a = hh * (x - s0)
                    if a > best[0]: best = (a, s0, x, y - hh + 1, y + 1)
                stk.append((s0, h))
        a, x0, x1, y0, y1 = best
        if a * st * st < 18: break
        g[y0:y1, x0:x1] = False; u, v = lo[0] + (x0 + x1) / 2 * st, lo[1] + (y0 + y1) / 2 * st; out.append((u * c - v * s, u * s + v * c, ang, (x1 - x0) * st, (y1 - y0) * st))
    return out
def boxes(D):
    H, get = pack(os.path.join(OUT, 'buildings.json')); at, xy, rs = get('ring.at'), get('ring.xy').reshape(-1, 2), get('rings'); ride = [Polygon(xy[at[r]:at[r + 1]]) for r in rs[:-1] if at[r + 1] - at[r] > 2]; tree = STRtree(ride)
    B = D['b'] + [(*p[:3], 'part', p[4], p[5], p[6], p[7]) for p in D['parts']]; n0 = len(D['b']); poly = shapely.polygons([shapely.linearrings(b[6]) for b in B]); poly = np.where(shapely.is_valid(poly), poly, shapely.buffer(poly, 0)); A = shapely.area(poly); C = shapely.get_coordinates(shapely.centroid(poly)) if not shapely.is_empty(poly).any() else np.array([shapely.get_coordinates(shapely.centroid(p))[0] if not p.is_empty else (1e6, 1e6) for p in poly])
    ok = (A > 30) & (out_of(BOX, *C.T) == 0); cen = shapely.points(C); hit = tree.query(cen, predicate='within')[0]; ok[hit] = False; log('buildings', len(B), 'already in the ride area', len(hit)); d = out_of(RIDE, *C.T); df = out_of(FINE, *C.T); ok &= ~((df > 0) & (A < 45)); ok &= ~((d == 0) & (A < 60))
    near = np.where(ok & (out_of(RIDE, *C.T, ) < 60))[0]; q, r = tree.query(poly[near], predicate='intersects'); ra = np.array(ride, dtype=object); ov = np.zeros(len(near)); np.add.at(ov, q, shapely.area(shapely.intersection(poly[near][q], shapely.buffer(ra[r], 0)))); leak = near[ov > .08 * A[near]]; ok[leak] = False; log('leaking into the ride area, dropped', len(leak))
    kind = [b[3] for b in B]; ok &= ~np.array([k in SMALL for k in kind]); hh = np.array([b[0] or (b[1] or 0) * 3.15 + (1.5 if b[1] else 0) for b in B], float); base = np.array([b[2] or 0 for b in B], float)
    # where parts are drawn, the whole outline is left out
    isp = np.arange(len(B)) >= n0; ok &= ~(isp & (hh < 12)); pi = np.where(isp & ok)[0]; oi = np.where(~isp & ok & (A > 150))[0]; to = STRtree(poly[oi]); a, b = to.query(cen[pi], predicate='within'); cov = np.zeros(len(oi)); np.add.at(cov, b, A[pi][a]); mh = np.zeros(len(oi)); np.maximum.at(mh, b, hh[pi][a]); gone = (cov > .55 * A[oi]); ok[oi[gone]] = False; keep = np.zeros(len(pi), bool); keep[a[gone[b]]] = True; ok[pi[~keep]] = False; log('outlines replaced by parts', gone.sum())
    # unknown heights: like the neighbours of the same sort, else by age of the district
    sort = np.array([0 if k in HOUSE else 1 if k in SHEDS else 2 for k in kind]); known = ok & (hh > 2.5) & (hh < 45) & ~isp; cell = lambda s: (np.floor(C[:, 0] / s).astype(int) + 200) * 1000 + np.floor(C[:, 1] / s).astype(int) + 300; est = np.zeros(len(B))
    for s in (900, 260):
        k = cell(s) * 4 + sort; o = np.where(known)[0]; o = o[np.argsort(k[o], kind='stable')]; u, i, c = np.unique(k[o], return_index=True, return_counts=True); med = {a: np.median(hh[o[j:j + m]]) for a, j, m in zip(u, i, c) if m >= 4}; est = np.array([med.get(a, e) for a, e in zip(k, est)])
    dc = np.hypot(C[:, 0] - 1100, C[:, 1]); rng = np.random.default_rng(7); jit = rng.random(len(B)); inner = np.clip(1.25 - dc / 9000, 0, 1); dflt = np.where(sort == 0, 6.2 + 4 * inner, np.where(sort == 1, 7.5, np.where(A > 900, 11 + 7 * inner, np.where(A > 260, 9.5 + 6 * inner, 6.4 + 4.4 * inner)))); est = np.where(est > 0, est, dflt); hh = np.where(hh > 2.5, hh, est * (.9 + .2 * jit)); hh = np.minimum(hh, 250)
    ix = np.where(ok)[0]; env = shapely.oriented_envelope(poly[ix]); good = shapely.get_type_id(env) == 3; ix, env = ix[good], env[good]; q = shapely.get_coordinates(env).reshape(-1, 5, 2); e1, e2 = q[:, 1] - q[:, 0], q[:, 2] - q[:, 1]; l1, l2 = np.hypot(*e1.T), np.hypot(*e2.T); sw = l2 > l1; L = np.where(sw, l2, l1); Wd = np.where(sw, l1, l2); e = np.where(sw[:, None], e2, e1); ang = np.arctan2(e[:, 1], e[:, 0]) % math.pi; mid = (q[:, 0] + q[:, 2]) / 2; fill = A[ix] / np.maximum(L * Wd, 1)
    near = df[ix] == 0; crook = (fill < .78) & (A[ix] > np.where(near, 130, 420)) & (L > 11); R = np.column_stack([mid, ang, L * np.where(crook, 1, np.sqrt(np.clip(fill, .5, 1))), Wd * np.where(crook, 1, np.sqrt(np.clip(fill, .5, 1)))]); log('crooked', crook.sum())
    jobs = []
    for i in np.where(crook)[0]: # along the longest wall
        co = B[ix[i]][6][:-1].astype(float); dd = np.roll(co, -1, 0) - co; a = np.arctan2(dd[:, 1], dd[:, 0]) % (math.pi / 2); w = np.hypot(*dd.T); h, _ = np.histogram(a, 45, (0, math.pi / 2), weights=w); m = h.argmax(); s = (a >= m * math.pi / 90) & (a <= (m + 1) * math.pi / 90); jobs.append((co, float((a[s] * w[s]).sum() / max(w[s].sum(), 1e-6)), .1 if near[i] else .2))
    with Pool() as p: cuts = p.map(cut, jobs, 200)
    rows = [np.column_stack([R[~crook], ix[~crook]])]; extra = [(*(r if r[3] >= r[4] else (r[0], r[1], (r[2] + math.pi / 2) % math.pi, r[4], r[3])), ix[i]) for i, c in zip(np.where(crook)[0], cuts) for r in c]; rows.append(np.array(extra)); R = np.vstack(rows); src = R[:, 5].astype(int); R = R[:, :5]; log('boxes', len(R))
    def kd(i, w):
        k, h, a = kind[i], hh[i], A[i]
        if k in ('church', 'cathedral', 'chapel') and h < 45: return 6
        if h > 34: return 4 if (k in ('office', 'commercial', 'yes', 'part', 'hotel') and dc[i] < 9500 and (i * 7919 % 10 < 7)) else 7
        if k in SHEDS or (k == 'yes' and a > 2500 and h < 14): return 5
        if k in ('office', 'commercial', 'hospital', 'university', 'hotel', 'school', 'college') or a > 1500: return 3
        if k == 'apartments' or h > 14.5 or w > 15 or a > 700: return 2
        return 0 if dc[i] < 6500 + 2500 * jit[i] else 1
    K = np.array([kd(i, w) for i, w in zip(src, R[:, 4])]); return R, hh[src], base[src], K, A[src]
def rows_of(R, h, b, K, A, slack): # like houses side by side become one long box
    lowish = (K < 2) & (R[:, 3] < 40); i0 = np.where(lowish)[0]; g = np.arange(len(R))
    def find(a):
        while g[a] != a: g[a] = g[g[a]]; a = g[a]
        return a
    pts = shapely.points(R[i0, 0], R[i0, 1]); t = STRtree(pts); a, c = t.query(pts, predicate='dwithin', distance=17.0); m = a < c; a, c = i0[a[m]], i0[c[m]]
    # houses are deeper than wide as often as not: try both ways of lying side by side
    da = np.abs((R[a, 2] - R[c, 2] + math.pi / 4) % (math.pi / 2) - math.pi / 4); v = R[c, :2] - R[a, :2]; ca, sa = np.cos(R[a, 2]), np.sin(R[a, 2]); u, w = np.abs(v[:, 0] * ca + v[:, 1] * sa), np.abs(-v[:, 0] * sa + v[:, 1] * ca); turn = np.abs((R[a, 2] - R[c, 2] + math.pi / 2) % math.pi - math.pi / 2) > math.pi / 4; Lc, Wc = np.where(turn, R[c, 4], R[c, 3]), np.where(turn, R[c, 3], R[c, 4])
    side = (np.abs(w - (R[a, 4] + Wc) / 2) < slack) & (u < 2 + slack) & (np.abs(R[a, 3] - Lc) < 2.5 + slack); end = (np.abs(u - (R[a, 3] + Lc) / 2) < slack) & (w < 1.5 + slack) & (np.abs(R[a, 4] - Wc) < 2.5 + slack); good = (da < .14) & (np.abs(h[a] - h[c]) < 2.6) & (side | end) & (K[a] == K[c])
    for x, y in zip(a[good], c[good]): x, y = find(x), find(y); g[y] = x
    root = np.array([find(i) for i in range(len(g))]); o = np.argsort(root, kind='stable'); _, st, n = np.unique(root[o], return_index=True, return_counts=True); out = []
    co = lambda r: np.array([(r[0] + sx * r[3] / 2 * math.cos(r[2]) - sy * r[4] / 2 * math.sin(r[2]), r[1] + sx * r[3] / 2 * math.sin(r[2]) + sy * r[4] / 2 * math.cos(r[2])) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    for s, m in zip(st, n):
        I = o[s:s + m]
        if m == 1: out.append((*R[I[0]], h[I[0]], b[I[0]], K[I[0]])); continue
        # split where the row bends
        def join(I, depth=0):
            p = np.vstack([co(R[i]) for i in I]); a0 = R[I[0], 2]; best = None
            for t in (a0, a0 + math.pi / 2):
                c, s = math.cos(t), math.sin(t); x = p[:, 0] * c + p[:, 1] * s; y = -p[:, 0] * s + p[:, 1] * c; L, W = np.ptp(x), np.ptp(y)
                if best is None or L * W < best[0]: best = (L * W, t, (x.min() + x.max()) / 2, (y.min() + y.max()) / 2, L, W)
            ar, t, x, y, L, W = best; full = (R[I, 3] * R[I, 4]).sum()
            if full < (.86 if slack < 1 else .74) * ar and len(I) > 1 or L > 130:
                c, s = math.cos(t), math.sin(t); q = R[I, 0] * c + R[I, 1] * s; k = np.argsort(q); I = np.array(I)[k]; h2 = len(I) // 2; join(I[:h2], depth + 1); join(I[h2:], depth + 1); return
            if W > L: t, x, y, L, W = t + math.pi / 2, y, -x, W, L
            c, s = math.cos(t), math.sin(t); out.append((x * c - y * s, x * s + y * c, t % math.pi, L, W, h[I].mean(), 0, K[I[0]]))
        join(I)
    return np.array(out)
# ---- writing
class Out:
    def __init__(s): s.head = {}; s.parts = []; s.n = 0
    def put(s, k, a): a = np.ascontiguousarray(a); s.head[k] = [a.dtype.name, s.n, int(a.size)]; b = a.tobytes(); b += b'\0' * (-len(b) % 4); s.parts.append(b); s.n += len(b)
    def save(s, name, **more):
        c = zlib.compressobj(9, zlib.DEFLATED, -15, 9); z = c.compress(b''.join(s.parts)) + c.flush(); f = os.path.join(OUT, name + '.json'); json.dump(dict(sections=s.head, **more, data=base64.b64encode(z).decode()), open(f, 'w'), separators=(',', ':')); log(name, 'raw %.2f MB, file %.2f MB' % (s.n / 1e6, os.path.getsize(f) / 1e6))
split = lambda a: np.concatenate([(a & 255).astype(np.uint8), (a >> 8).astype(np.uint8)])
def put_boxes(O, Q, tile, unit, extent): # tile by tile, sorted by x so that steps are small; big ones are found by the worker
    tx, tz = np.floor((Q[:, 0] - BOX[0]) / tile).astype(int), np.floor((Q[:, 1] - BOX[1]) / tile).astype(int); x = np.round((Q[:, 0] - BOX[0] - tx * tile) / unit).astype(int); z = np.round((Q[:, 1] - BOX[1] - tz * tile) / unit).astype(int); key = tz * 1000 + tx; o = np.lexsort((x, key)); Q, x, z, key = Q[o], x[o], z[o], key[o]; u, st, n = np.unique(key, return_index=True, return_counts=True); dx = np.diff(x, prepend=0); dx[st] = x[st]
    O.put('tile', np.column_stack([u % 1000, u // 1000, n]).astype(np.uint16)); O.put('x', split(dx) if unit < 1 else np.minimum(dx, 255).astype(np.uint8)); O.put('z', split(z)); O.put('a', (np.round(Q[:, 2] / math.pi * 180).astype(int) % 180).astype(np.uint8)); lu = .5 if unit < 1 else 1
    O.put('l', np.clip(np.round(Q[:, 3] / lu), 1, 65535).astype(np.uint16).view(np.uint8).reshape(-1, 2).T.copy()); O.put('w', np.clip(np.round(Q[:, 4] / lu), 1, 65535).astype(np.uint16).view(np.uint8).reshape(-1, 2).T.copy()); O.put('h', np.clip(np.where(Q[:, 5] < 40, np.round(Q[:, 5] * 2), 80 + np.round((Q[:, 5] - 40) / 1.25)), 4, 255).astype(np.uint8)); O.put('b', np.clip(np.round(Q[:, 6] / 2), 0, 255).astype(np.uint8)); O.put('k', Q[:, 7].astype(np.uint8)); return dict(tile=tile, unit=unit, lu=lu, n=len(Q))
def zig(L): # polylines in whole metres: first point in 16 bits, then steps as 7 bit groups
    s, f, n = bytearray(), [], []
    for l in L:
        q = np.round(l - np.array(BOX[:2]) + 0).astype(int); k = np.concatenate([[True], (np.diff(q, axis=0) != 0).any(1)]); q = q[k]
        if len(q) < 2: q = np.vstack([q, q + 1])
        f.append(np.clip(q[0], 0, 65535)); n.append(len(q))
        for v in np.diff(q, axis=0).reshape(-1):
            v = int(v); v = v * 2 if v >= 0 else -v * 2 - 1
            while v > 127: s.append(v & 127 | 128); v >>= 7
            s.append(v)
    return np.array(f, np.uint16), np.array(n, np.uint16), np.frombuffer(bytes(s), np.uint8)
def put_lines(O, k, L, cls): f, n, s = zig(L); O.put(k + '.first', f.T.copy()); O.put(k + '.n', n); O.put(k + '.step', s); O.put(k + '.c', np.array(cls, np.uint8)); log(k, len(L), 'lines', int(n.sum()), 'points')
def polys(g): return [] if g.is_empty else [g] if g.geom_type == 'Polygon' else [p for q in getattr(g, 'geoms', []) for p in polys(q)]
def lines(g): return [] if g.is_empty else [g] if g.geom_type == 'LineString' else [p for q in getattr(g, 'geoms', []) for p in lines(q)]
near = lambda g: g.intersects(FB)
FB = box(*FINE); ALL = box(*BOX)
def the_map(D):
    O = Out(); H = hills(); O.put('hill', np.round(H).clip(0, 255).astype(np.uint8))
    # roads, joined end to end by class
    G = defaultdict(list)
    for c, lanes, one, br, name, p in D['r']:
        if c == 7 and (len(p) < 2 or np.hypot(*np.diff(p, axis=0).T).sum() < 70 or out_of(FINE, *p.mean(0)) > 0): continue
        G[(c, min(int(lanes), 6) if c < 4 else 0, one, br)].append(LineString(p))
    L, cls = [], []; thames = [LineString(p) for t, w, n, p in D['ww'] if n == 'River Thames']; TH = unary_union(thames)
    for (c, lanes, one, br), g in sorted(G.items()):
        for l in lines(linemerge(g)) if len(g) > 1 else g:
            for q in lines(l.intersection(ALL)):
                f = near(q); over = br and q.intersects(TH)
                if q.length < (12 if f else 45): continue
                q = q.simplify(.9 if f else 5); L.append(np.array(q.coords)); w = {0: 15, 1: 13, 2: 10.5, 3: 9.5, 4: 7.6, 5: 7.2, 6: 7, 7: 4.4}[c] * (.72 if one and c < 4 else 1); w = max(w, lanes * 3.2); cls.append(c | (8 if one else 0) | (16 if over else 0) | min(7, max(0, round((w - 4) / 2.4))) << 5)
    put_lines(O, 'road', L, cls)
    L = []; R = [LineString(p) for t, br, sv, p in D['rail'] if sv not in ('siding', 'yard') or out_of(FINE, *p.mean(0)) == 0]
    for l in lines(linemerge(R)):
        for q in lines(l.intersection(ALL)):
            if q.length > 60: L.append(np.array(q.simplify(1.5 if near(q) else 7).coords))
    put_lines(O, 'rail', L, [0] * len(L))
    # land and water: class numbers are used by the worker, later ones are painted over earlier ones
    CL = dict(industrial=1, commercial=1, retail=1, construction=1, brownfield=1, railway=1, parking=1, farmland=2, meadow=2, golf_course=3, park=3, recreation_ground=3, common=3, village_green=3, grass=3, garden=3, nature_reserve=3, cemetery=3, grave_yard=3, grassland=3, allotments=4, orchard=4, heath=5, scrub=5, wetland=5, pitch=6, track=6, wood=7, forest=7, water=8, basin=9, dock=9, marina=9); S = defaultdict(list)
    for k, name, o, inn in D['a']:
        if k not in CL: continue
        p = Polygon(o, [i for i in inn if len(i) > 3]); p = p if p.is_valid else p.buffer(0); f = near(p)
        if p.area < (350 if f else 5000) or (k == 'garden' and p.area < 2500): continue
        c = CL[k]
        if c == 8 and (p.intersects(TH) or 'Dock' in name or 'Basin' in name and p.area > 6000): c = 9
        S[c].append(p)
    L, cls = [], []
    for c in sorted(S):
        g = unary_union(S[c]).intersection(ALL)
        if c == 3: g = g.difference(unary_union(S[7]).buffer(-3))
        for p in polys(g):
            f = near(p); q = p.simplify(1.3 if f else 7 if c < 8 else 5)
            for z, r in enumerate([q.exterior, *q.interiors]):
                a = Polygon(r).area
                if a > (300 if f else 4000): L.append(np.array(r.coords)[:-1]); cls.append(c | (16 if z else 0))
    put_lines(O, 'area', L, cls); O.save('hz-map', box=BOX, fine=FINE, ride=RIDE, cell=CELL, nx=H.shape[1])
def put_trees(O, D): # on a 2 m grid, west to east, the ride area included: from the air the game's own trees end too soon
    t = np.array(D['t']); t = t[out_of(FINE, *t.T) == 0]; q = np.round((t - np.array(FINE[:2])) / 2).astype(int); q = np.unique(q[:, 0] * 8192 + q[:, 1]); O.put('tree.d', split(np.minimum(np.diff(q // 8192, prepend=0), 65535))); O.put('tree.z', split(q % 8192)); log('trees', len(q))
if __name__ == '__main__':
    OUT = sys.argv[2]; D = pickle.load(open(sys.argv[1], 'rb')); log('loaded'); want = sys.argv[3:] or ['map', 'boxes']
    if 'map' in want: the_map(D)
    if 'boxes' in want:
        R, h, b, K, A = boxes(D); f = out_of(FINE, R[:, 0], R[:, 1]) == 0
        for name, m, sl, tile, unit in (('hz-near', f, .8, 1024, .5), ('hz-far', ~f, 2.5, 512, 2)):
            Q = rows_of(R[m], h[m], b[m], K[m], A[m], sl); log(name, m.sum(), '->', len(Q), 'boxes', 'kinds', np.bincount(Q[:, 7].astype(int)))
            if name == 'hz-far': Q = Q[Q[:, 3] * Q[:, 4] > 55]
            O = Out(); more = put_boxes(O, Q, tile, unit, BOX)
            if name == 'hz-near':
                put_trees(O, D)
            O.save(name, box=BOX, **more)
    elif 'trees' in want: # only the trees anew, the boxes as they are
        J = json.load(open(os.path.join(OUT, 'hz-near.json'))); B = zlib.decompress(base64.b64decode(J.pop('data')), -15); O = Out()
        for k, (t, o, n) in J.pop('sections').items():
            if not k.startswith('tree.'): O.put(k, np.frombuffer(B, {'B': np.uint8, 'H': np.uint16}.get(t, t), n, o))
        put_trees(O, D); O.save('hz-near', **J)
