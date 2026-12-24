"""OSM + Overture + TfL docks -> compact binary world for the browser.
usage: build_map.py osm.pkl overture.parquet docks.json outdir
World axes: x = metres east, z = metres south of the origin (Trafalgar Square). y is up, streets sit at y=0.
"""
import base64
import sys, json, math, pickle, time, re, os, hashlib
from collections import defaultdict, Counter
from multiprocessing import Pool
import numpy as np, shapely
from shapely.geometry import Polygon, MultiPolygon, LineString, Point, box, MultiLineString
from shapely.ops import unary_union, linemerge
from shapely.strtree import STRtree
from shapely import affinity
import mapbox_earcut as earcut

LAT0, LON0 = 51.5080, -0.1281
KX, KZ = math.cos(math.radians(LAT0)) * 111320.0, 111260.0
BOXES = ((51.4930, -0.1560, 51.5240, -0.0680), (51.4795, -0.1850, 51.5035, -0.1555), (51.4795, -0.1850, 51.4935, -0.1225))   # first ride area; Chelsea and South Kensington; Pimlico
S, W, N, E = 51.4795, -0.1850, 51.5240, -0.0680
TILE = 256.0
T0 = time.time()
def log(*a): print('%5.1fs' % (time.time() - T0), *a, flush=True)
def P(lon, lat): return ((lon - LON0) * KX, -(lat - LAT0) * KZ)
def PL(pts): return [P(a, b) for a, b in pts]
X0, Z0 = P(W, N); X1, Z1 = P(E, S)
AREA = unary_union([box(*P(w, n), *P(e, s)) for s, w, n, e in BOXES])
EDGE = AREA.buffer(100, join_style=2)   # the detailed ground stops here; beyond it lies the ground of tools/horizon.py

def num(v, d=None):
    if v is None: return d
    m = re.match(r'\s*(-?\d+(\.\d+)?)', str(v))
    if not m: return d
    f = float(m.group(1))
    if "'" in str(v) or 'ft' in str(v): f *= 0.3048
    return f
def rnd(i, k=0):
    return int(hashlib.md5(f'{i}:{k}'.encode()).hexdigest()[:8], 16) / 0xffffffff

def area_poly(a):
    out = []
    for o, inn in a[3]:
        if len(o) < 4: continue
        p = Polygon(PL(o), [PL(i) for i in inn if len(i) >= 4])
        if not p.is_valid: p = p.buffer(0)
        if not p.is_empty: out.append(p)
    return unary_union(out) if len(out) != 1 else out[0]
def polys(g):
    if g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [p for q in getattr(g, 'geoms', []) for p in polys(q)]
def lines(g):
    if g.is_empty: return []
    if g.geom_type in ('LineString', 'LinearRing'): return [g]
    return [p for q in getattr(g, 'geoms', []) for p in lines(q)]

ROADW = dict(trunk=(7, 13), primary=(7, 12), secondary=(6.6, 10.5), tertiary=(6.2, 9), unclassified=(5.2, 7.6), residential=(5, 7.2),
             living_street=(4.4, 5.5), service=(3.6, 4.2), trunk_link=(5, 8), primary_link=(5, 8), secondary_link=(5, 7), tertiary_link=(5, 7), road=(5, 7))
RANK = {k: i for i, k in enumerate(['trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'service', 'pedestrian', 'cycleway', 'footway', 'path'])}
def way_width(t):
    a, b = ROADW[t['highway']]
    one = t.get('oneway') in ('yes', '1', '-1', 'true') or t.get('junction') == 'roundabout'
    w = a if one else b
    ln = num(t.get('lanes'))
    if ln: w = max(w * .8, min(ln * 3.15 + .5, 17))
    ww = num(t.get('width'))
    if ww and 3 < ww < 22: w = ww
    return w, one
def tunnel(t): return t.get('tunnel') in ('yes', 'culvert') or (num(t.get('layer'), 0) or 0) < 0 or t.get('indoor') == 'yes' or t.get('level', '0').startswith('-')

MAT = dict(stock=0, red=1, stucco=2, portland=3, glass=4, concrete=5, plain=6, metal=7, lead=8)
COLN = dict(white='#e8e6df', black='#2a2a2c', brown='#6d5039', red='#8e3b2e', yellow='#c9a869', grey='#8d8f91', gray='#8d8f91', beige='#d6c7a5', green='#5d7a63', blue='#5c7f9c',
            silver='#b4b9bd', cream='#e9dfc6', orange='#b9683e', gold='#c9a13a', lightgrey='#b9bbbb', darkgrey='#55585a', lightgray='#b9bbbb', darkgray='#55585a', sandstone='#cbb488', tan='#c8ad80')
def colour(v):
    if not v: return None
    v = v.strip().lower().split(';')[0]
    v = COLN.get(v, v)
    if re.match(r'^#[0-9a-f]{6}$', v): return int(v[1:], 16)
    if re.match(r'^#[0-9a-f]{3}$', v): return int(''.join(c * 2 for c in v[1:]), 16)
    return None
ROOFS = {'flat': 0, 'gabled': 1, 'hipped': 2, 'pyramidal': 3, 'dome': 4, 'skillion': 5, 'round': 6, 'mansard': 7, 'gambrel': 7, 'onion': 8, 'cone': 3, 'half-hipped': 2, 'conical': 3, 'saltbox': 1}

# ---------------------------------------------------------------- tile worker
G = {}
def init(d): G.update(d)
def tri(poly, ox, oz):
    vs, ix = [], []
    base = 0
    for p in polys(poly):
        if p.area < .02: continue
        rings = [np.asarray(p.exterior.coords)[:-1, :2]] + [np.asarray(i.coords)[:-1, :2] for i in p.interiors]
        v = np.concatenate(rings); ends = np.cumsum([len(r) for r in rings]).astype(np.uint32)
        t = earcut.triangulate_float64(v, ends)
        if not len(t): continue
        t = np.asarray(t, np.uint32).reshape(-1, 3)
        a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]
        cr = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
        t[cr > 0] = t[cr > 0][:, ::-1]     # face up in a y-up, z-south frame
        vs.append(np.round((v - [ox, oz]) * 100 + 2000).clip(0, 65535).astype(np.uint16)); ix.append(t + base); base += len(v)
    if not vs: return np.zeros((0, 2), np.uint16), np.zeros(0, np.uint32)
    return np.concatenate(vs), np.concatenate(ix).ravel().astype(np.uint32)
def near(key, b):
    tr, gs = G[key]
    return [gs[i] for i in tr.query(b)]
GRID = [.01]
def clean(g):
    """snap to a 1 cm grid: keeps GEOS away from near-degenerate slivers"""
    g = shapely.set_precision(g if g.is_valid else shapely.make_valid(g), GRID[0]); p = polys(g)
    return Polygon() if not p else p[0] if len(p) == 1 else g if g.geom_type == 'MultiPolygon' else unary_union(p)
def buf(g, d, **k):
    """buffer, falling back to round joins when GEOS cannot close a mitred ring"""
    for kw in (k, dict(join_style=1, quad_segs=2), dict(join_style=3)):
        try: return g.buffer(d, **kw)
        except shapely.errors.GEOSException: g = shapely.set_precision(g, .02)
    return unary_union([p.buffer(d, quad_segs=1) for p in polys(g)])
def tile(job):
    tx, tz = job
    b = box(tx * TILE, tz * TILE, (tx + 1) * TILE, (tz + 1) * TILE); big = b.buffer(12, join_style=2); b = b.intersection(EDGE)
    U = lambda k: clean(unary_union([g.intersection(big) for g in near(k, big)])) if G[k][1] else Polygon()
    bld = U('bld'); water = U('water'); bridge = U('bridge')
    solid = clean(big.difference(water).union(bridge))
    road = clean(U('roads').difference(bld.buffer(1.5, join_style=2)).union(U('passages')).intersection(solid))
    road = clean(buf(buf(buf(road, -.5, quad_segs=3), 1.1, quad_segs=3), -.6, quad_segs=3).simplify(.06))
    # fill slivers of pavement that would be too thin to read as kerb
    pav = clean(solid.difference(road))
    pav = clean(buf(buf(pav, -.45, join_style=2), .45, join_style=2)).intersection(solid)
    road = solid.difference(pav)
    paths = U('paths')
    road = clean(road); grass = U('grass').difference(U('hard')).difference(clean(road.buffer(.9))).difference(paths).intersection(solid).difference(bridge); grass = clean(grass.simplify(.08))
    gravel = paths.intersection(U('grass')).difference(road).intersection(solid)
    pave = pav.difference(grass).difference(gravel)
    ox, oz = tx * TILE, tz * TILE
    out = {}
    for k, g in dict(road=road, pave=pave, grass=grass, gravel=gravel).items():
        out[k] = tri(g.intersection(b), ox, oz)
    kerb = [np.asarray(l.coords, np.float32) for l in lines(LineString() if road.is_empty else road.boundary.intersection(b) if water.is_empty else road.boundary.intersection(b).difference(water.boundary.buffer(.3))) if l.length > .4]
    yel = clean(buf(clean(road.difference(U('nomark'))), -.32, join_style=2))
    yl = LineString() if yel.is_empty else yel.boundary.difference(clean(U('nomark').buffer(.6))).difference(big.boundary.buffer(1.2)).intersection(b)
    yl = [l for l in lines(yl) if len(l.coords) > 1]; yl = linemerge(MultiLineString(yl)) if len(yl) > 1 else MultiLineString(yl)
    yellow = [np.asarray(l.simplify(.05).coords, np.float32) for l in lines(yl) if l.length > 5]
    pts = []; rb = road.boundary if not road.is_empty else None
    pr = shapely.prepared.prep(road); pb = shapely.prepared.prep(bld.buffer(.3)); ps = shapely.prepared.prep(solid)
    for i, (x, z) in G['pts'].get((tx, tz), []):
        q = Point(x, z); on = pr.contains(q)
        if on:   # slide to the kerb
            c = rb.interpolate(rb.project(q)); d = c.distance(q)
            if d < 9 and d > 1e-6: x, z = c.x + (c.x - x) / d * .55, c.y + (c.y - z) / d * .55
        q = Point(x, z)
        if ps.contains(q) and not pb.contains(q) and not pr.contains(q): pts.append((i, x, z))
    return job, out, kerb, yellow, pts

def safe_tile(job):
    import traceback
    for grid in (.01, .02, .03, .05):       # a coarser snap settles the rare tile GEOS cannot close
        GRID[0] = grid
        try: return tile(job)
        except Exception: bad = traceback.format_exc()
        finally: GRID[0] = .01
    return job, bad
# ---------------------------------------------------------------- output packing
class Pack:
    def __init__(s): s.head, s.data, s.off = {}, [], 0
    def add(s, name, arr):
        arr = np.ascontiguousarray(arr); b = arr.tobytes(); pad = -len(b) % 8
        s.head[name] = [arr.dtype.name, s.off, int(arr.size)]; s.data.append(b + b'\0' * pad); s.off += len(b) + pad
    def polylines(s, name, ls, dtype=np.float32):
        s.add(name + '.at', np.cumsum([0] + [len(l) for l in ls]).astype(np.uint32))
        s.add(name + '.xy', (np.concatenate(ls) if ls else np.zeros((0, 2))).astype(dtype).ravel())
    def save(s, path, extra=None):
        h = json.dumps(dict(sections=s.head, **(extra or {})), ensure_ascii=False, separators=(',', ':')).encode()
        h += b' ' * (-(len(h) + 8) % 8)
        raw = b'LDN1' + len(h).to_bytes(4, 'little') + h + b''.join(s.data); n = 786432; open(path, 'w').write('[\n' + ',\n'.join('"' + base64.b64encode(raw[i:i + n]).decode() + '"' for i in range(0, len(raw), n)) + '\n]\n'); log(path, os.path.getsize(path) // 1024, 'KB')

def main(osm, ov, docks, outdir):
    d = pickle.load(open(osm, 'rb')); log('loaded')
    import duckdb
    ovh = {}
    if os.path.exists(ov) and os.path.getsize(ov) > 100:
        for rec, h, nf, fc, fm, rs in duckdb.connect().execute(f"select rec,height,num_floors,facade_color,facade_material,roof_shape from '{ov}'").fetchall():
            m = re.match(r'([wr])(\d+)', rec or '')
            if m: ovh[(m.group(1) == 'w', int(m.group(2)))] = (h, nf, fc, fm, rs)
    log('overture matches', len(ovh))
    # ---- buildings
    blds, parts = [], []
    for a in d['areas']:
        t = a[2]
        isb, isp = t.get('building', 'no') not in ('no', 'construction', 'air_shaft'), t.get('building:part', 'no') != 'no'
        if not (isb or isp) or t.get('location') == 'underground' or (num(t.get('layer'), 0) or 0) < 0 : continue
        g = area_poly(a)
        if g.is_empty or not g.intersects(AREA.buffer(250)) or g.area < 1.2: continue
        (parts if isp and not isb else blds).append((a[0], a[1], t, g))
    log('buildings', len(blds), 'parts', len(parts))
    prep = [p[3].representative_point() for p in parts]; ptree = STRtree(prep)
    poi = [(n[1], n[2], n[3]) for n in d['nodes'] if 'shop' in n[3] or n[3].get('amenity') in ('pub', 'bar', 'cafe', 'restaurant', 'fast_food', 'bank', 'pharmacy', 'theatre')]
    poi += [(*a[3][0][0][0], a[2]) for a in d['areas'] if a[3] and ('shop' in a[2] or a[2].get('amenity') in ('pub', 'cafe', 'restaurant', 'fast_food', 'theatre'))]
    ppt = [Point(P(x, y)) for x, y, _ in poi]; poitree = STRtree(ppt)
    recs = []; foot = []; names = []; nameix = {}
    def nm(s):
        if not s: return 0
        if s not in nameix: nameix[s] = len(names) + 1; names.append(s)
        return nameix[s]
    def height_of(oid, isway, t, g):
        o = ovh.get((isway, oid)); lv = num(t.get('building:levels')) or (o and o[1])
        h = num(t.get('height')) or (o and o[0])
        if h and 2 < h < 330: return h
        if lv: return lv * 3.35 + 1.2
        a = g.area; r = rnd(oid)
        if a < 30: return 3.2 + r
        k = t.get('building')
        if k in ('garage', 'garages', 'shed', 'kiosk', 'roof'): return 3.2
        if k in ('house', 'terrace', 'residential'): return 10.5 + r * 4
        if k in ('church', 'chapel'): return 13
        return (11 + r * 5) if a < 260 else (15 + r * 9) if a < 1500 else 18 + r * 10
    def material(oid, t, g, h, cx, cz, o, landmark):
        c = colour(t.get('building:colour') or t.get('building:facade:colour') or (o and o[2])); m = (t.get('building:material') or (o and o[3]) or '').split(';')[0]
        r = rnd(oid, 1); k = t.get('building', 'yes')
        if m in ('glass', 'mirror'): return 4, c
        if m in ('metal', 'steel', 'copper'): return 7, c
        if m == 'brick': return (1 if (c is not None and (c >> 16) - ((c >> 8) & 255) > 55) or (c is None and r < .35) else 0), c
        if m in ('plaster', 'stucco'): return 2, c
        if m in ('stone', 'sandstone', 'limestone'): return (6 if landmark else 3), c
        if m == 'concrete': return 5, c
        if landmark or k in ('church', 'cathedral', 'chapel', 'castle', 'tower'): return 6, c
        if k in ('palace', 'civic', 'public', 'government', 'museum'): return 3, c
        if h > 52: return 4, c
        city = cx > 1500 and -1500 < cz < 250
        if k in ('office', 'commercial') or g.area > 1400:
            if city: return (4 if r < .48 else 3 if r < .85 else 1), c
            return (3 if r < .45 else 4 if r < .6 else 1 if r < .8 else 0 if r < .9 else 5), c
        if cx < -1933 or cz > 1660:
            lat, lon = LAT0 - cz / KZ, LON0 + cx / KX
            if lat < 51.4822 and lon > -.170 or lat < 51.4845 and lon > -.150: return (0 if r < .5 else 1 if r < .75 else 5), c      # Battersea
            if lon > -.1530 and lat < 51.4935: return (2 if r < .66 else 0 if r < .86 else 1), c                                     # Pimlico
            if lat > 51.4925 and -.1665 < lon < -.1565: return (1 if r < .72 else 0 if r < .82 else 2), c                             # Hans Town: red brick and terracotta
            if lat > 51.4905: return (2 if r < .6 else 1 if r < .82 else 0), c                                                       # South Kensington
            return (0 if r < .4 else 1 if r < .74 else 2), c                                                                         # Chelsea
        if cx < -700 and cz > 700: return (2 if r < .62 else 0 if r < .82 else 1), c             # Belgravia and Pimlico
        if cx < -500: return (1 if r < .34 else 0 if r < .58 else 3 if r < .82 else 2), c          # Mayfair
        if city: return (3 if r < .5 else 0 if r < .72 else 1 if r < .88 else 4), c
        return (0 if r < .46 else 1 if r < .68 else 2 if r < .84 else 3), c
    def emit(oid, t, g, h, mh, mat, col, roof, rh, rdir, use, name, seed, rcol, landmark):
        for p in polys(g):
            p = shapely.geometry.polygon.orient(p.simplify(.12 if landmark else .22), 1)
            if p.area < 1: continue
            recs.append((h, mh, rh, rdir if rdir is not None else -1, mat, -1 if col is None else col, -1 if rcol is None else rcol, roof, use, nm(name), seed, 1 if landmark else 0))
            foot.append([np.asarray(p.exterior.coords)[:-1]] + [np.asarray(i.coords)[:-1] for i in p.interiors if Polygon(i).area > 2])
    drive = []
    passages = []
    for w in d['ways']:
        t = w[1]; k = t.get('highway')
        if k in ROADW and not (tunnel(t) and t.get('tunnel') != 'building_passage') and t.get('area') != 'yes' and len(w[2]) > 1:
            if k == 'service' and t.get('service') in ('parking_aisle', 'drive-through', 'emergency_access'): continue
            if t.get('access') == 'no' and k == 'service': continue
            drive.append(w)
            if t.get('tunnel') == 'building_passage' or t.get('covered') == 'yes': passages.append(LineString(PL(w[2])).buffer(2.6, cap_style=2))
    ptr = STRtree(passages) if passages else None
    collide = []
    def solidify(oid, t, g, h, mh, *r):
        """cut an archway through a building where a street runs under it"""
        cut = [passages[i] for i in ptr.query(g) if passages[i].intersects(g)] if ptr and mh < 3 and h > 6.5 else []
        if cut:
            lo = g.difference(unary_union(cut).buffer(.4))
            emit(oid, t, g, h, 5.2, *r)
            r = list(r); r[2] = 0; r[3] = 0
            emit(oid, t, lo, 5.2, mh, *r); collide.append(lo)
        else:
            emit(oid, t, g, h, mh, *r)
            if mh < 2.4 and h > .9: collide.append(g)
    LM = ('cathedral', 'church', 'castle', 'abbey', 'chapel', 'tower')
    skip = 0
    for oid, isway, t, g in blds:
        o = ovh.get((isway, oid)); c = g.centroid; seed = int(rnd(oid, 9) * 65535)
        idx = [i for i in ptree.query(g, 'intersects') if g.covers(prep[i])]
        cover = unary_union([parts[i][3] for i in idx]).area / g.area if idx else 0
        nmz = t.get('name', '')
        lm = t.get('building') in LM or t.get('tourism') == 'attraction' or 'historic' in t or t.get('amenity') == 'place_of_worship' or any(s in nmz for s in ('Palace of West', 'Tower Bridge', "Nelson's Col", 'Monument'))
        h = height_of(oid, isway, t, g)
        for i in idx: parts[i] = parts[i][:4] + ((t, h, lm, oid),)
        if cover > .45 or (nmz == 'London Eye'): skip += 1; continue
        near_poi = [poi[i][2] for i in poitree.query(g.buffer(.6), 'intersects')]
        use = 0; pub = None
        for q in near_poi + [t]:
            if q.get('amenity') == 'pub': use, pub = 2, q.get('name'); break
            if q.get('amenity') == 'theatre': use, pub = 3, q.get('name'); break
            if 'shop' in q or q.get('amenity') in ('cafe', 'restaurant', 'fast_food', 'bank', 'pharmacy', 'bar'): use = 1
        if t.get('building') == 'retail': use = max(use, 1)
        mat, col = material(oid, t, g, h, c.x, c.y, o, lm and t.get('building') in LM)
        rs = ROOFS.get(t.get('roof:shape') or (o and o[4]) or '', None); rh = num(t.get('roof:height'))
        if rs is None:
            rs = 0
            mr = g.minimum_rotated_rectangle; boxy = g.area / max(mr.area, 1) if mr.area else 0
            if mat in (0, 1, 2) and h < 19 and g.area < 420 and boxy > .8 and not g.interiors if g.geom_type == 'Polygon' else False:
                rs = 7 if rnd(oid, 3) < .5 else 1 if rnd(oid, 3) < .72 else 0
            if t.get('building') in ('church', 'chapel') and boxy > .6: rs = 1; rh = rh or 5
        if rs and not rh: rh = min(h * .3, 3.2 if rs == 7 else 3.4) if rs != 4 else math.sqrt(g.area / math.pi)
        solidify(oid, t, g, h, num(t.get('min_height')) or 0, mat, col, rs, rh or 0, num(t.get('roof:direction')), use, pub, seed, colour(t.get('roof:colour')), lm)
    for p in parts:
        oid, isway, t, g = p[:4]; par, ph, lm, pid = p[4] if len(p) > 4 else ({}, 12, False, oid)
        lv = num(t.get('building:levels')); h = num(t.get('height')) or (lv and lv * 3.35 + 1) or ph
        mh = num(t.get('min_height')) or ((num(t.get('building:min_level')) or 0) * 3.35)
        if mh >= h: continue
        rs = ROOFS.get(t.get('roof:shape', 'flat'), 0); rh = num(t.get('roof:height')) or ((h - mh) * (1 if rs in (3, 4, 8) and h - mh < 14 else .3) if rs else 0)
        c = g.centroid; T = dict(par); T.update(t); o = ovh.get((isway, pid))
        mat, col = material(pid, T, g, h, c.x, c.y, o, lm)
        if mat in (0, 1, 2, 3, 5) and (g.area < 26 or h - mh < 3): mat = 6; col = col if col is not None else 0xb9ad98
        solidify(oid, t, g, h, mh, mat, col, rs, rh, num(t.get('roof:direction')), 0, None, int(rnd(pid, 9) * 65535), colour(t.get('roof:colour')), lm)
    log('emitted', len(recs), 'replaced by parts', skip)
    # ---- water, bridges
    thames, ponds = [], []
    for a in d['areas']:
        t = a[2]
        if t.get('natural') == 'water' or t.get('waterway') in ('dock', 'riverbank'):
            g = area_poly(a)
            if not g.is_empty and g.intersects(EDGE) and not tunnel(t):
                g = g.intersection(AREA.buffer(900)); (thames if g.area > 60000 and (t.get('water') == 'river' or t.get('tidal') == 'yes' or g.area > 250000) else ponds).append(g)
    river = unary_union(thames); pond = unary_union(ponds).difference(river)
    log('thames %.0f m2 ponds %.0f m2' % (river.area, pond.area))
    bridges = []; bridge_lines = []
    for a in d['areas']:
        if a[2].get('man_made') == 'bridge':
            g = area_poly(a)
            if g.intersects(river) and not any(k in a[2].get('name', '') for k in ('Rail', 'Hungerford')): bridges.append(g.intersection(river.buffer(30)))
    for w in d['ways']:
        t = w[1]; k = t.get('highway')
        if k and k not in ('proposed', 'construction', 'corridor', 'steps') and t.get('bridge', 'no') != 'no' and len(w[2]) > 1:
            l = LineString(PL(w[2]))
            if l.intersects(river): bridges.append(l.buffer((way_width(t)[0] / 2 + 2.6) if k in ROADW else 2.4, cap_style=2).intersection(river.buffer(12)))
            elif l.intersects(pond): bridges.append(l.buffer(2.2, cap_style=2))
    bridge = unary_union(bridges).buffer(.6, join_style=2).buffer(-.6, join_style=2)
    rail = []
    for w in d['ways']:
        t = w[1]
        if t.get('railway') in ('rail', 'light_rail') and not tunnel(t) and (t.get('bridge', 'no') != 'no' or (num(t.get('layer'), 0) or 0) >= 1) and len(w[2]) > 1: rail.append(LineString(PL(w[2])).buffer(2.5, cap_style=2))
    rail = unary_union(rail).buffer(1).buffer(-1); rp = shapely.prepared.prep(rail)
    allb = unary_union([q for q in (Polygon(f[0]) for f, r in zip(foot, recs) if r[1] < 3) if rp.intersects(q)])
    rail = rail.difference(allb).simplify(.3); log('rail viaduct m2 %.0f' % rail.area)
    # ---- roads
    roads, graph_w = [], []
    for w in drive:
        l = LineString(PL(w[2]))
        if l.length < .5: continue
        ww, one = way_width(w[1]); roads.append(l.buffer(ww / 2, cap_style=1, quad_segs=4)); graph_w.append((w, ww, one))
    for w in d['ways']:
        t = w[1]
        if t.get('highway') == 'cycleway' and not tunnel(t) and len(w[2]) > 1 and t.get('segregated') != 'no': roads.append(LineString(PL(w[2])).buffer(1.35, cap_style=1, quad_segs=2))
    grass, hard, paths = [], [], []
    for a in d['areas']:
        t = a[2]
        if t.get('leisure') in ('park', 'garden', 'pitch', 'playground') or t.get('landuse') in ('grass', 'recreation_ground', 'flowerbed', 'village_green') or t.get('natural') in ('wood', 'scrub', 'grassland'):
            g = area_poly(a)
            if g.is_empty or not g.intersects(AREA) or t.get('garden:type') == 'roof_garden' or (num(t.get('layer'), 0) or 0) > 0 or (num(t.get('level'), 0) or 0) > 0: continue
            if t.get('surface') in ('paved', 'asphalt', 'concrete', 'paving_stones') or t.get('leisure') == 'playground': hard.append(g)
            else: grass.append(g)
        elif t.get('highway') == 'pedestrian' or t.get('area:highway') or t.get('place') == 'square':
            g = area_poly(a)
            if not g.is_empty: hard.append(g)
    for w in d['ways']:
        if w[1].get('highway') in ('footway', 'path', 'pedestrian', 'cycleway', 'steps', 'bridleway') and not tunnel(w[1]) and len(w[2]) > 1:
            paths.append(LineString(PL(w[2])).buffer({'pedestrian': 3, 'cycleway': 1.6, 'path': .8}.get(w[1]['highway'], 1.35), cap_style=1, quad_segs=2))
    log('roads', len(roads), 'grass', len(grass))
    # ---- graph: split ways at shared nodes
    use = Counter()
    for w, _, _ in graph_w:
        for i in w[3]: use[i] += 1
        use[w[3][0]] += 1; use[w[3][-1]] += 1
    gid, gxy, edges, epts = {}, [], [], []
    def gn(i, p):
        if i not in gid: gid[i] = len(gxy); gxy.append(p)
        return gid[i]
    hoods = [(P(n[1], n[2]), n[3]['name']) for n in d['nodes'] if n[3].get('place') in ('suburb', 'neighbourhood', 'quarter') and 'name' in n[3]]
    for w, ww, one in graph_w:
        pts, ids, s = PL(w[2]), w[3], 0; t = w[1]
        if t.get('oneway') == '-1': pts, ids = pts[::-1], ids[::-1]
        for j in range(1, len(ids)):
            if use[ids[j]] > 1 or j == len(ids) - 1:
                seg = pts[s:j + 1]
                if LineString(seg).length > .3 and any(AREA.contains(Point(p)) for p in seg):
                    edges.append((gn(ids[s], pts[s]), gn(ids[j], pts[j]), nm(t.get('name')), RANK.get(t['highway'].replace('_link', ''), 5), int(one), int(ww * 10), int(t.get('busway') is not None or t.get('lanes:psv') is not None or 'bus:lanes' in t), int(num(t.get('maxspeed'), 20))))
                    epts.append(np.asarray(seg, np.float32))
                s = j
    walkw = [w for w in d['ways'] if w[1].get('highway') in ('pedestrian', 'cycleway', 'footway', 'path') and w[1].get('name') and not tunnel(w[1]) and len(w[2]) > 1]
    log('graph nodes', len(gxy), 'edges', len(edges), 'named paths', len(walkw))
    deg = Counter()
    for e in edges: deg[e[0]] += 1; deg[e[1]] += 1
    # ---- crossings, signals and centre lines
    dtree = STRtree([LineString(p) for p in epts]); dl = [LineString(p) for p in epts]
    def road_at(x, z, r=6, maxrank=7):
        q = Point(x, z); best, bd = None, r
        for i in dtree.query(q.buffer(r)):
            if edges[i][3] > maxrank: continue
            dd = dl[i].distance(q)
            if dd < bd: best, bd = i, dd
        if best is None: return None
        l = dl[best]; s = l.project(q); a, b = l.interpolate(max(0, s - 1.5)), l.interpolate(min(l.length, s + 1.5)); c = l.interpolate(s)
        return best, math.atan2(b.y - a.y, b.x - a.x), c.x, c.y, bd, s
    cross, nomark = [], []
    for n in d['nodes']:
        t = n[3]
        if t.get('highway') != 'crossing' or t.get('crossing') in ('unmarked', 'no'): continue
        x, z = P(n[1], n[2]); r = road_at(x, z, 1.5, 6)
        if not r: continue
        kind = 1 if t.get('crossing') in ('zebra', 'marked', 'uncontrolled') or t.get('crossing:markings', '').startswith('zebra') or t.get('crossing_ref') == 'zebra' else 2 if 'signals' in t.get('crossing', '') or t.get('crossing') in ('toucan', 'pelican', 'puffin') else 0
        if not kind: continue
        cross.append((x, z, r[1], edges[r[0]][5] / 10, kind)); nomark.append(Point(x, z).buffer(edges[r[0]][5] / 20 + 3))
    for i, p in enumerate(gxy):
        if deg[i] >= 3: nomark.append(Point(p).buffer(7.5))
    centre, ckind = [], []
    for e, p in zip(edges, epts):
        if e[4] or e[3] > 5 or e[5] < 62: continue
        l = LineString(p); a = 7.5 if deg[e[0]] >= 3 else 0; b = 7.5 if deg[e[1]] >= 3 else 0
        if l.length - a - b < 5: continue
        l = shapely.ops.substring(l, a, l.length - b); centre.append(np.asarray(l.coords, np.float32)); ckind.append(1 if e[3] < 3 else 0)
    stops = []
    for i, e in enumerate(edges):
        for end in (0, 1):
            if deg[e[end]] >= 3 and e[3] <= 5 and (end == 1 or not e[4]) and dl[i].length > 16:
                l = dl[i]; s = l.length - 6.4 if end else 6.4; a = l.interpolate(s); b = l.interpolate(s + (.5 if end else -.5)); stops.append((a.x, a.y, math.atan2(b.y - a.y, b.x - a.x), e[5] / 10, e[4]))
    # ---- points: furniture, trees, docks
    KIND = {k: i for i, k in enumerate(['tree', 'lamp', 'phone', 'post', 'bollard', 'busstop', 'bench', 'tube', 'signal', 'dock', 'bin', 'belisha', 'cabinet'])}
    pts = []
    def add(k, x, z, yaw=None, s=None, v=0):
        if not AREA.contains(Point(x, z)): return
        if yaw is None:
            r = road_at(x, z, 25, 7); yaw = math.atan2(r[3] - z, r[2] - x) if r else rnd(x) * 6.28
        pts.append((KIND[k], x, z, yaw, nm(s), v))
    treepts = []
    for n in d['nodes']:
        t = n[3]; x, z = P(n[1], n[2]); a, hw = t.get('amenity'), t.get('highway')
        if t.get('natural') == 'tree':
            treepts.append((x, z)); h = num(t.get('height')); add('tree', x, z, rnd(n[0]) * 6.28, None, int(h * 10) if h and 3 < h < 40 else 0)
        elif a == 'telephone' or t.get('man_made') == 'telephone_box': add('phone', x, z)
        elif a == 'post_box': add('post', x, z)
        elif t.get('barrier') == 'bollard': add('bollard', x, z)
        elif hw == 'bus_stop': add('busstop', x, z, None, t.get('name'))
        elif a == 'bench': add('bench', x, z)
        elif t.get('railway') == 'subway_entrance': add('tube', x, z, None, t.get('name'))
        elif a == 'waste_basket': add('bin', x, z)
        elif t.get('man_made') == 'street_cabinet': add('cabinet', x, z)
    ttree = STRtree([Point(p) for p in treepts])
    k = 0
    for a in d['areas']:
        if a[2].get('natural') == 'wood' or a[2].get('leisure') == 'park':
            g = area_poly(a).intersection(AREA)
            if g.is_empty or g.area < 700: continue
            x0, z0, x1, z1 = g.bounds; step = 9 if a[2].get('natural') == 'wood' else 24
            for x in np.arange(x0, x1, step):
                for z in np.arange(z0, z1, step):
                    k += 1; q = Point(x + rnd(k, 1) * step * .8, z + rnd(k, 2) * step * .8)
                    if g.contains(q) and not len(ttree.query(q.buffer(9))): add('tree', q.x, q.y, rnd(k) * 6.28)
    lamps = 0
    for i, e in enumerate(edges):
        if e[3] > 6: continue
        l = dl[i]; side = 1 if i % 2 else -1; s = 9.0
        while s < l.length - 5:
            a = l.interpolate(s); b = l.interpolate(s + .5); dx, dz = (b.x - a.x) * 2, (b.y - a.y) * 2; off = (e[5] / 20 + .75) * side
            x, z = a.x - dz * off, a.y + dx * off
            add('lamp', x, z, math.atan2(-dx * off, dz * off)); side = -side; s += 24; lamps += 1
    for x, z, y, w, kd in cross:
        if kd == 1:
            for sd in (-1, 1): add('belisha', x - math.sin(y) * (w / 2 + .7) * sd + math.cos(y) * 1.9, z + math.cos(y) * (w / 2 + .7) * sd + math.sin(y) * 1.9, y)
        else:
            for sd in (-1, 1): add('signal', x - math.sin(y) * (w / 2 + .6) * sd + math.cos(y) * 2.2 * -sd, z + math.cos(y) * (w / 2 + .6) * sd - math.sin(y) * 2.2 * sd, y + (math.pi if sd > 0 else 0))
    for b in json.load(open(docks)):
        x, z = P(b['lon'], b['lat'])
        if not AREA.contains(Point(x, z)): continue
        q = {p['key']: p['value'] for p in b['additionalProperties']}
        if q.get('Installed') == 'false': continue
        r = road_at(x, z, 40, 7); add('dock', x, z, (r[1] if r else 0), re.sub(r'\s+,', ',', b['commonName']).strip(), int(q.get('NbDocks') or 20))
    log('points', Counter(p[0] for p in pts))
    # ---- tiles
    def T(gs):
        gs = [p for g in gs for p in polys(g)]; return (STRtree(gs), gs)
    big = lambda g, n=8: [p for x in np.arange(X0 - 300, X1 + 300, 512) for z in np.arange(Z0 - 300, Z1 + 300, 512) for p in polys(g.intersection(box(x, z, x + 512.01, z + 512.01)))]
    water = river.union(pond)
    bypt = defaultdict(list)
    for i, p in enumerate(pts): bypt[(math.floor(p[1] / TILE), math.floor(p[2] / TILE))].append((i, (p[1], p[2])))
    # streets that run under a building keep their carriageway: the game opens an archway there
    ctree = STRtree(collide); under = 0
    for e, l in zip(edges, dl):
        for i in ctree.query(l):
            for q in lines(l.intersection(collide[i])):
                if q.length > .3 and e[3] <= 7: under += 1; passages.append(l.intersection(q.buffer(2.6)).buffer(e[5] / 20, cap_style=2, join_style=2))
    log('streets under buildings', under)
    share = dict(bld=T(collide), water=T(big(water)), bridge=T(polys(bridge)), roads=T(roads), passages=T(passages), grass=T(grass), hard=T(hard), paths=T(paths), nomark=T(nomark), pts=dict(bypt))
    jobs = [(tx, tz) for tx in range(math.floor(X0 / TILE), math.ceil(X1 / TILE)) for tz in range(math.floor(Z0 / TILE), math.ceil(Z1 / TILE)) if AREA.intersects(box(tx * TILE, tz * TILE, (tx + 1) * TILE, (tz + 1) * TILE))]
    log('tiles', len(jobs))
    if os.environ.get('CACHE'): pickle.dump((share, jobs), open(os.environ['CACHE'], 'wb'))
    with Pool(12, init, (share,)) as pool: res = pool.map(safe_tile, jobs, chunksize=2)
    bad = [r for r in res if len(r) == 2]
    if bad:
        log(len(bad), 'tiles failed'); [print(j, t[-700:]) for j, t in bad[:4]]; sys.exit(1)
    log('tiles done')
    g = Pack(); idx = []; vo = io = 0; V, I = [], []; kerbs, yellows = [], []; keep = {}
    for job, out, kb, yl, pp in sorted(res, key=lambda r: r[0]):
        row = [*job]
        for k in ('road', 'pave', 'grass', 'gravel'):
            v, i = out[k]; row += [vo, len(v), io, len(i)]; V.append(v); I.append(i); vo += len(v); io += len(i)
        ks = len(kerbs); ys = len(yellows); kerbs += kb; yellows += yl; idx.append(row + [ks, len(kb), ys, len(yl)])
        for i, x, z in pp: keep[i] = (x, z)
    g.add('v', np.concatenate(V).ravel()); g.add('i', np.concatenate(I)); g.polylines('kerb', kerbs); g.polylines('yellow', yellows)
    g.polylines('centre', centre); g.add('ckind', np.array(ckind, np.uint8)); g.add('cross', np.array(cross, np.float32).ravel()); g.add('stops', np.array(stops, np.float32).ravel())
    def mesh(gm):
        v, t = [], []; n = 0
        for p in polys(gm):
            r = [np.asarray(p.exterior.coords)[:-1]] + [np.asarray(q.coords)[:-1] for q in p.interiors]; vv = np.concatenate(r)
            ii = np.asarray(earcut.triangulate_float64(vv, np.cumsum([len(q) for q in r]).astype(np.uint32)), np.uint32).reshape(-1, 3)
            a, b, c = vv[ii[:, 0]], vv[ii[:, 1]], vv[ii[:, 2]]; cr = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0]); ii[cr > 0] = ii[cr > 0][:, ::-1]
            v.append(vv); t.append(ii.ravel() + n); n += len(vv)
        return (np.concatenate(v).astype(np.float32).ravel(), np.concatenate(t).astype(np.uint32)) if v else (np.zeros(0, np.float32), np.zeros(0, np.uint32))
    for k, gm in dict(river=river.simplify(.3), pond=pond.simplify(.2), bridge=bridge.simplify(.15), rail=rail).items():
        a, b = mesh(gm); g.add(k + '.v', a); g.add(k + '.i', b)
    inb = AREA.buffer(-1)
    bank = [np.asarray(l.simplify(.15).coords, np.float32) for l in lines(river.boundary.intersection(inb).difference(bridge.buffer(.05))) if l.length > 1]
    para = [np.asarray(l.simplify(.15).coords, np.float32) for l in lines(bridge.boundary.intersection(water.buffer(-.05))) if l.length > 1]
    pb = [np.asarray(l.simplify(.2).coords, np.float32) for l in lines(pond.boundary.intersection(inb).difference(bridge.buffer(.05))) if l.length > 1]
    rl = [np.asarray(l.coords, np.float32) for p in polys(rail) for l in [p.exterior, *p.interiors]]
    g.polylines('bank', bank); g.polylines('parapet', para); g.polylines('pondedge', pb); g.polylines('railedge', rl)
    g.save(outdir + '/ground.json', dict(tile=TILE, tiles=idx, bounds=[X0, Z0, X1, Z1], area=[[round(a, 2), round(b, 2)] for a, b in AREA.exterior.coords[:-1]]))
    # ---- buildings
    b = Pack(); R = recs
    rings = [r for f in foot for r in f]; b.polylines('ring', rings); b.add('rings', np.cumsum([0] + [len(f) for f in foot]).astype(np.uint32))
    for k, i, dt in (('h', 0, 'float32'), ('mh', 1, 'float32'), ('rh', 2, 'float32'), ('rdir', 3, 'float32'), ('mat', 4, 'uint8'), ('col', 5, 'int32'), ('rcol', 6, 'int32'), ('roof', 7, 'uint8'), ('use', 8, 'uint8'), ('name', 9, 'uint32'), ('seed', 10, 'uint16'), ('lm', 11, 'uint8')):
        b.add(k, np.array([r[i] for r in R]).astype(dt))
    b.save(outdir + '/buildings.json')
    # ---- streets and points
    s = Pack(); s.add('nodes', np.array(gxy, np.float32).ravel()); s.add('edges', np.array(edges, np.int32).ravel()); s.polylines('edge', epts)
    s.polylines('walk', [np.asarray(PL(w[2]), np.float32) for w in walkw]); s.add('walkname', np.array([nm(w[1]['name']) for w in walkw], np.uint32))
    q = [(p[0], *keep[i], *p[3:]) for i, p in enumerate(pts) if i in keep]
    s.add('pts', np.array([(a, x, z, y, n, v) for a, x, z, y, n, v in q], np.float32).ravel()); log('kept points', Counter(p[0] for p in q))
    sig = [(x, z, r[1], r[0]) for n in d['nodes'] if n[3].get('highway') == 'traffic_signals' for x, z in [P(n[1], n[2])] for r in [road_at(x, z, 1.5, 6)] if r]
    s.add('signals', np.array(sig, np.float32).ravel())
    s.save(outdir + '/streets.json', dict(names=names, hoods=[[round(p[0]), round(p[1]), n] for p, n in hoods], kinds=list(KIND)))
if __name__ == '__main__': main(*sys.argv[1:5])
