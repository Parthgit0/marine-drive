"""Cut the ride area out of a Geofabrik OSM extract -> pickle of plain python lists."""
import sys, pickle, time, osmium
src, out = sys.argv[1:3]
BOXES=((51.4930,-0.1560,51.5240,-0.0680),(51.4795,-0.1850,51.5035,-0.1555),(51.4795,-0.1850,51.4935,-0.1225))   # the first ride area, then Chelsea and South Kensington, then Pimlico
M=0.004
t=time.time()
def inside(lon,lat,m=0): return any(W-m<=lon<=E+m and S-m<=lat<=N+m for S,W,N,E in BOXES)
WAYKEYS=('highway','building','building:part','natural','waterway','leisure','landuse','man_made','railway','barrier','amenity','tourism')
class H(osmium.SimpleHandler):
    def __init__(s):
        super().__init__(); s.nodes=[]; s.ways=[]; s.areas=[]
    def node(s,n):
        if n.tags and inside(n.location.lon,n.location.lat):
            s.nodes.append((n.id,n.location.lon,n.location.lat,dict(n.tags)))
    def way(s,w):
        T=w.tags
        if not any(k in T for k in ('highway','waterway','barrier','railway','natural')): return
        try: p=[(n.lon,n.lat) for n in w.nodes]; ids=[n.ref for n in w.nodes]
        except osmium.InvalidLocationError: return
        if any(inside(a,b,M) for a,b in p): s.ways.append((w.id,dict(T),p,ids))
    def area(s,a):
        T=a.tags
        if not any(k in T for k in WAYKEYS): return
        rings=[]; hit=False
        try:
            for o in a.outer_rings():
                op=[(n.lon,n.lat) for n in o]
                hit=hit or any(inside(x,y,M) for x,y in op) or 'water' in str(T.get('natural'))
                rings.append((op,[[(n.lon,n.lat) for n in i] for i in a.inner_rings(o)]))
        except osmium.InvalidLocationError: return
        if hit: s.areas.append((a.orig_id(),a.from_way(),dict(T),rings))
h=H(); h.apply_file(src,locations=True,idx='flex_mem')
pickle.dump(dict(nodes=h.nodes,ways=h.ways,areas=h.areas),open(out,'wb'))
print('nodes',len(h.nodes),'ways',len(h.ways),'areas',len(h.areas),'%.0fs'%(time.time()-t))
