"""ref.py <out.jpg> <query> [<query>…]: a row of photos from Wikimedia Commons for each query, to study shapes"""
import sys, json, io, time, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
UA = {"User-Agent": "reference-sheet/1.0 (python-urllib)"}
def get(u):
    for k in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=25).read()
        except Exception as e: err = e; time.sleep(1.5 * (k + 1))
    raise err
def commons(q):
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(dict(action="query", format="json", generator="search", gsrsearch=f"{q} filetype:bitmap", gsrnamespace=6, gsrlimit=5, prop="imageinfo", iiprop="url", iiurlwidth=330))
    return [(p["imageinfo"][0]["thumburl"], p["title"]) for p in sorted(json.loads(get(u)).get("query", {}).get("pages", {}).values(), key=lambda p: p["index"])]
def openverse(q):
    return [(p["thumbnail"], p["title"]) for p in json.loads(get("https://api.openverse.org/v1/images/?" + urllib.parse.urlencode(dict(q=q, page_size=5))))["results"]]
def row(q):
    found = []
    for source in (openverse, commons, commons):
        try: found = source(q)
        except Exception as e: print(source.__name__, q, e)
        if found: break
        time.sleep(1)
    out = []
    for u, title in found:
        try: out.append((Image.open(io.BytesIO(get(u))).convert("RGB"), title))
        except Exception as e: print("skipped", title, e)
    return out
out, *qs = sys.argv[1:]; H = 230; sheet = Image.new("RGB", (1500, (H + 16) * len(qs)), (20, 20, 28)); d = ImageDraw.Draw(sheet)
with ThreadPoolExecutor(2) as pool: rows = list(pool.map(row, qs))
for j, (q, r) in enumerate(zip(qs, rows)):
    x = 0; d.text((4, j * (H + 16) + 2), q, fill=(255, 255, 255))
    for im, title in r: im = im.resize((max(1, im.width * H // im.height), H)); sheet.paste(im, (x, j * (H + 16) + 16)); x += im.width + 4
sheet.save(out, quality=85); print(out, [len(r) for r in rows])
