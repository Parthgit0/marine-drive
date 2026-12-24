"""Step 1 of tools/horizon.py: everything 16 km round out of the Geofabrik OSM extract, as one pickle in game metres.
   python horizon_extract.py london.osm.pbf cache.pkl"""
import sys, pickle, time, math, osmium
import numpy as np
LAT0, LON0 = 51.5080, -0.1281; KX = math.cos(math.radians(LAT0)) * 111320; KZ = 111260
BOX = (-17500, -17000, 19500, 17000)
W, E, S, N = LON0 + BOX[0] / KX, LON0 + BOX[2] / KX, LAT0 - BOX[3] / KZ, LAT0 - BOX[1] / KZ
ROAD = {'motorway': 0, 'motorway_link': 1, 'trunk': 0, 'trunk_link': 1, 'primary': 1, 'primary_link': 2, 'secondary': 2, 'secondary_link': 3, 'tertiary': 3, 'tertiary_link': 4, 'unclassified': 4, 'residential': 5, 'living_street': 5, 'pedestrian': 6, 'service': 7}
xy = lambda ns: np.array([((n.lon - LON0) * KX, -(n.lat - LAT0) * KZ) for n in ns], np.float32)
def num(s):
    try: return float(str(s).split(';')[0].replace('m', '').strip())
    except ValueError: return None
class H(osmium.SimpleHandler):
    def __init__(s): super().__init__(); s.b = []; s.parts = []; s.r = []; s.rail = []; s.ww = []; s.a = []; s.t = []; s.ele = []; s.mm = []
    def node(s, n):
        T = n.tags
        if not T or not (W < n.location.lon < E and S < n.location.lat < N): return
        p = ((n.location.lon - LON0) * KX, -(n.location.lat - LAT0) * KZ)
        if T.get('natural') == 'tree': s.t.append(p)
        if 'ele' in T and num(T['ele']) is not None: s.ele.append((*p, num(T['ele']), T.get('natural') or T.get('man_made') or ''))
        if T.get('man_made') in ('mast', 'tower', 'chimney', 'communications_tower'): s.mm.append((*p, num(T.get('height', '')) or 0, T['man_made'], T.get('name', '')))
    def way(s, w):
        T = w.tags; k = T.get('highway'); rw = T.get('railway'); ww = T.get('waterway')
        if not (k in ROAD or rw in ('rail', 'light_rail', 'subway') or ww in ('river', 'canal')): return
        try: p = xy(w.nodes)
        except osmium.InvalidLocationError: return
        if len(p) < 2 or p[:, 0].max() < BOX[0] or p[:, 0].min() > BOX[2] or p[:, 1].max() < BOX[1] or p[:, 1].min() > BOX[3]: return
        if T.get('tunnel') in ('yes', 'building_passage', 'culvert') and k != 'service': return
        if k in ROAD:
            if k == 'service' and T.get('service') in ('driveway', 'parking_aisle', 'drive-through'): return
            s.r.append((ROAD[k], num(T.get('lanes', '')) or 0, T.get('oneway') == 'yes', 'bridge' in T, T.get('name', ''), p))
        elif rw: s.rail.append((rw, 'bridge' in T, T.get('service', ''), p))
        else: s.ww.append((ww, num(T.get('width', '')) or 0, T.get('name', ''), p))
    def area(s, a):
        T = a.tags; bd = T.get('building'); pt = T.get('building:part'); k = None
        if bd and bd != 'no' or pt and pt != 'no': k = 'b'
        else:
            for q in ('natural', 'waterway', 'leisure', 'landuse', 'man_made', 'amenity'):
                v = T.get(q)
                if v in ('water', 'wood', 'scrub', 'heath', 'grassland', 'riverbank', 'dock', 'park', 'garden', 'golf_course', 'pitch', 'common', 'nature_reserve', 'recreation_ground', 'cemetery', 'forest', 'grass', 'allotments', 'meadow', 'farmland', 'village_green', 'reservoir', 'basin', 'railway', 'industrial', 'retail', 'commercial', 'residential', 'pier', 'bridge', 'wetland', 'mud', 'track', 'stadium', 'marina', 'flowerbed', 'grave_yard', 'construction', 'brownfield', 'orchard', 'parking'): k = v; break
        if not k: return
        try:
            R = [(xy(o), [xy(i) for i in a.inner_rings(o)]) for o in a.outer_rings()]
        except osmium.InvalidLocationError: return
        R = [r for r in R if len(r[0]) > 3 and r[0][:, 0].max() > BOX[0] and r[0][:, 0].min() < BOX[2] and r[0][:, 1].max() > BOX[1] and r[0][:, 1].min() < BOX[3]]
        if not R: return
        if k == 'b':
            q = (num(T.get('height', '')), num(T.get('building:levels', '')), num(T.get('min_height', '')) or (num(T.get('building:min_level', '')) or 0) * 3.3, bd or pt, T.get('name', ''), T.get('roof:shape', ''))
            for o, i in R: (s.b if bd else s.parts).append((*q, o, i))
        else:
            for o, i in R: s.a.append((k, T.get('name', ''), o, i))
t = time.time(); h = H(); h.apply_file(sys.argv[1], locations=True, idx='flex_mem')
pickle.dump({k: getattr(h, k) for k in ('b', 'parts', 'r', 'rail', 'ww', 'a', 't', 'ele', 'mm')}, open(sys.argv[2], 'wb'))
print({k: len(getattr(h, k)) for k in ('b', 'parts', 'r', 'rail', 'ww', 'a', 't', 'ele', 'mm')}, '%.0fs' % (time.time() - t))
