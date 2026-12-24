"""Joins a larger map to the one the game already has: buildings of the first ride area keep their numbers, shapes and looks (models name them by number), new ones follow.
usage: keep_old.py <old data dir> <new data dir>      rewrites buildings.json and the names in streets.json of the new one"""
import sys, json, base64, numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0]); from build_map import Pack
from shapely.geometry import Polygon, box
T = dict(float32='f4', uint32='u4', int32='i4', uint16='u2', int16='i2', uint8='u1')
def load(n):
    b = b''.join(base64.b64decode(s) for s in json.load(open(n))); hl = int.from_bytes(b[4:8], 'little'); H = json.loads(b[8:8 + hl]); return H, {k: np.frombuffer(b, '<' + T[t], c, 8 + hl + o) for k, (t, o, c) in H['sections'].items()}
old, new = sys.argv[1:3]; oh, o = load(old + '/buildings.json'); nh, n = load(new + '/buildings.json'); os_, _ = load(old + '/streets.json'); ns, sd = load(new + '/streets.json'); R0 = load(old + '/ground.json')[0]['bounds']
def recs(d): at, xy, rs = d['ring.at'], d['ring.xy'].reshape(-1, 2), d['rings']; return [[xy[at[r]:at[r + 1]] for r in range(rs[i], rs[i + 1])] for i in range(len(rs) - 1)]
A, B = recs(o), recs(n); edge = box(*R0).buffer(250); inside = np.array([Polygon(f[0]).buffer(0).intersects(edge) if len(f[0]) > 2 else False for f in B]); first = box(*R0)
print('old', len(A), 'new', len(B), 'of which near the first area', inside.sum())
names = list(ns['names']); ix = {s: i + 1 for i, s in enumerate(names)}
def nm(s):
    if s not in ix: names.append(s); ix[s] = len(names)
    return ix[s]
keep = np.flatnonzero(~inside); out = Pack(); foot = A + [B[i] for i in keep]; rings = [r for f in foot for r in f]; out.polylines('ring', rings); out.add('rings', np.cumsum([0] + [len(f) for f in foot]).astype(np.uint32))
look = {}
if 1: # the margin outside the first area was dressed by the old rules: give it the new street's look
    key = lambda f: tuple(np.round(f[0].mean(0), 1)); want = {key(B[i]): i for i in np.flatnonzero(inside)}
    for i, f in enumerate(A):
        c = f[0].mean(0)
        if not (R0[0] < c[0] < R0[2] and R0[1] < c[1] < R0[3]) and key(f) in want: look[i] = want[key(f)]
    print('margin redressed', len(look))
for k in ('h', 'mh', 'rh', 'rdir', 'mat', 'col', 'rcol', 'roof', 'use', 'name', 'seed', 'lm'):
    a = o[k].copy(); b = n[k][keep]
    if k == 'name': a = np.array([nm(os_['names'][v - 1]) if v else 0 for v in a], a.dtype)
    if k in ('mat', 'col'):
        for i, j in look.items(): a[i] = n[k][j]
    out.add(k, np.concatenate([a, b]).astype(o[k].dtype))
out.save(new + '/buildings.json'); s = Pack()
for k, v in sd.items(): s.add(k, v)
s.save(new + '/streets.json', {k: (names if k == 'names' else v) for k, v in ns.items() if k != 'sections'})
