"""Named and tagged things in the ride area, from the OSM extract -> work/features.json (used by tools/find.mjs)."""
import pickle, json, sys
d = pickle.load(open(sys.argv[1], 'rb')); K = ('historic', 'tourism', 'memorial', 'man_made', 'amenity', 'leisure', 'artwork_type', 'railway', 'building', 'shop', 'attraction', 'emergency', 'natural', 'waterway', 'seamark:type')
skip = {'amenity': ('bicycle_parking', 'waste_basket', 'bench', 'parking_space'), 'natural': ('tree',), 'railway': ('crossing',)}; out = []
def ok(t): return any(k in t and t[k] not in skip.get(k, ()) for k in K) and ('name' in t or any(k in t for k in ('historic', 'artwork_type', 'man_made', 'memorial')) or t.get('amenity') in ('taxi', 'fountain', 'clock', 'telephone', 'post_box', 'shelter'))
def inside(la, lo): return 51.4925 < la < 51.5245 and -.157 < lo < -.067 or 51.4790 < la < 51.5040 and -.1855 < lo < -.1550 or 51.4790 < la < 51.4940 and -.1855 < lo < -.1220
tags = lambda t: {k: v for k, v in t.items() if k in K + ('name', 'height', 'inscription', 'direction', 'material', 'start_date', 'booth', 'post_box:type', 'royal_cypher', 'operator', 'subject', 'support', 'location')}
for i, lo, la, t in d['nodes']:
    if inside(la, lo) and ok(t): out.append(dict(lat=round(la, 6), lon=round(lo, 6), **tags(t)))
for a in d['areas']:
    t, polys = a[2], a[3]
    if not ok(t) or not polys: continue
    r = polys[0][0]; lo = sum(p[0] for p in r) / len(r); la = sum(p[1] for p in r) / len(r)
    if inside(la, lo): out.append(dict(lat=round(la, 6), lon=round(lo, 6), area=True, w=round((max(p[0] for p in r) - min(p[0] for p in r)) * 69300), d=round((max(p[1] for p in r) - min(p[1] for p in r)) * 111260), **tags(t)))
json.dump(out, open('work/features.json', 'w'), ensure_ascii=False); print(len(out))
