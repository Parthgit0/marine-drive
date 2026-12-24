# buildings that stand inside one another, by area: python3 work/overlap.py
import sys; sys.path.insert(0,'tools'); import numpy as np, shapely, json, re
from horizon import pack
from shapely.geometry import Polygon
from shapely.strtree import STRtree
H,get=pack('public/data/buildings.json'); at,xy,rs=get('ring.at'),get('ring.xy').reshape(-1,2),get('rings'); h,mh,mat=get('h'),get('mh'),get('mat')
P=[Polygon(xy[at[r]:at[r+1]]).buffer(0) if at[r+1]-at[r]>2 else Polygon() for r in rs[:-1]]; T=STRtree(P); a,b=T.query(P,predicate='intersects'); m=a<b; a,b=a[m],b[m]; P=np.array(P,dtype=object); I=shapely.area(shapely.intersection(P[a],P[b])); A=shapely.area(P)
sm=np.minimum(A[a],A[b]); vo=np.minimum(h[a],h[b])-np.maximum(mh[a],mh[b]); ok=(I>.5*sm)&(I>12)&(vo>2)
N=35484; new=(a>=N)|(b>=N); both=(a>=N)&(b>=N)
print('buildings',len(h),'overlapping pairs: old',int((ok&~new).sum()),'new',int((ok&new).sum()),'of which old with new',int((ok&new&~both).sum()))
L=[(round(float(I[i])),int(a[i]),int(b[i]),round(float(A[a[i]])),round(float(A[b[i]])),float(mh[a[i]]),float(h[a[i]]),float(mh[b[i]]),float(h[b[i]])) for i in np.where(ok&new)[0]]; L.sort(reverse=True); print(*L[:14],sep='\n')
x,z=(-.1746+.1281)*69290,-(51.4990-51.508)*111260
for i in np.where(ok)[0]:
    c=P[a[i]].centroid
    if abs(c.x-x)<90 and abs(c.y-z)<110: print('near Exhibition Road',int(a[i]),int(b[i]),round(float(I[i])),h[a[i]],h[b[i]])
# ---- hidden: stands wholly inside others that are at least as tall. Written to src/hidden.js
from collections import defaultdict
C=defaultdict(list)
for i in range(len(a)):
    for s,o in ((a[i],b[i]),(b[i],a[i])):
        if I[i]>.88*A[s] and A[s]>1: C[int(s)].append(int(o))
gone=set(); 
for s in sorted(C,key=lambda s:(float(h[s]),A[s],s)):
    if s<N: continue
    lo,hi=float(mh[s]),float(h[s]); 
    for m0,h0 in sorted((float(mh[o]),float(h[o])) for o in C[s] if o not in gone):
        if m0<=lo+.4: lo=max(lo,h0)
    if lo>=hi-.35: gone.add(s)
open('src/hidden.js','w').write('// Map buildings that stand wholly inside another one, found by work/overlap.py: drawing both makes their walls flicker.\nexport const HIDDEN = '+json.dumps(sorted(gone))+';\n'); print('hidden',len(gone), 36090 in gone)
