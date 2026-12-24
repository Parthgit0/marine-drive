"""Building heights and materials from Overture Maps for the ride area. Uses the STAC index so only the London file is read."""
import sys, json, time, urllib.request, duckdb
REL = '2026-12-16.0'; B = (-0.186, 51.4785, -0.067, 51.525)
base = f'https://stac.overturemaps.org/{REL}/buildings/building/'
def get(u, n=5):
    for i in range(n):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'map-data-fetch/1.0'}), timeout=20))
        except Exception:
            if i == n - 1: raise
            time.sleep(.5 * 2 ** i)
col = get(base + 'collection.json')
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urljoin
items = [urljoin(base, l['href']) for l in col['links'] if l['rel'] == 'item']; print(len(items), 'files in index')
def hit(u):
    i = get(u); b = i['bbox']; return i if b[0] <= B[2] and b[2] >= B[0] and b[1] <= B[3] and b[3] >= B[1] else None
with ThreadPoolExecutor(4) as ex: found = [i for i in ex.map(hit, items) if i]
urls = []
for i in found:
    h = [a['href'] for a in i['assets'].values()]; u = next((x for x in h if x.startswith('https') and 'amazonaws' in x), h[0]); urls.append(u)
print(urls)
c = duckdb.connect(); c.execute("install httpfs;load httpfs;install spatial;load spatial;set s3_region='us-west-2';set http_retries=6")
c.execute(f"""copy (select height, num_floors, facade_color, facade_material, roof_shape, sources[1].record_id as rec
 from read_parquet({urls!r}) where bbox.xmin between {B[0]} and {B[2]} and bbox.ymin between {B[1]} and {B[3]}) to '{sys.argv[1]}' (format parquet)""")
print(c.execute(f"select count(*), count(height), count(num_floors), count(facade_material), count(roof_shape), min(rec) from '{sys.argv[1]}'").fetchall())
