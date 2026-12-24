"""
Photos to study shapes from, before modeling: $PYTHON scripts/creatures/reference.py <out.jpg> "<query>" ["<query>"…] makes one row of photos for each.
They come from Wikimedia Commons, then Openverse. Look at them for form and proportion only: nothing of them goes into the game or the repo.
The sites are free for everyone: one request at a time on this machine, with a pause, and what was found once is kept in the cache folder.
"""
import fcntl, hashlib, io, json, os, sys, tempfile, time, urllib.error, urllib.parse, urllib.request
from PIL import Image, ImageDraw

UA = {"User-Agent": "reference-sheet/1.0 (python-urllib)"}; KEEP = os.path.join(tempfile.gettempdir(), "reference-photos"); os.makedirs(KEEP, exist_ok=True)

def get(url, pause=1.5):
    path = f"{KEEP}/{hashlib.sha1(url.encode()).hexdigest()}"
    if os.path.exists(path): return open(path, "rb").read()
    with open(f"{KEEP}/lock", "w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        try: data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=20).read()
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(min(20, int(e.headers.get("Retry-After") or 8)))
            raise
        finally: time.sleep(pause)
    open(path, "wb").write(data); return data
def commons(q):
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(dict(action="query", format="json", generator="search", gsrsearch=f"{q} filetype:bitmap", gsrnamespace=6, gsrlimit=4, prop="imageinfo", iiprop="url", iiurlwidth=330))
    return [p["imageinfo"][0]["thumburl"] for p in sorted(json.loads(get(u)).get("query", {}).get("pages", {}).values(), key=lambda p: p["index"])]
def openverse(q): return [p["thumbnail"] for p in json.loads(get("https://api.openverse.org/v1/images/?" + urllib.parse.urlencode(dict(q=q, page_size=4)), 3))["results"]]

out, *queries = sys.argv[1:]; H = 230; sheet = Image.new("RGB", (1300, (H + 16) * len(queries)), (20, 20, 28)); draw = ImageDraw.Draw(sheet)
for row, q in enumerate(queries):
    x = 0; y = row * (H + 16); draw.text((4, y + 2), q, fill=(255, 255, 255)); found = []
    for source in (commons, openverse, commons):
        try: found = source(q)
        except Exception as e: print(source.__name__, q, e)
        if found: break
    for url in found:
        try: im = Image.open(io.BytesIO(get(url, 0.4))).convert("RGB"); im = im.resize((max(1, im.width * H // im.height), H)); sheet.paste(im, (x, y + 16)); x += im.width + 4
        except Exception as e: print("skipped", q, e)
    sheet.save(out, quality=85)
print(out)
