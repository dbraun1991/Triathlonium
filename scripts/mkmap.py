"""Stitch OpenStreetMap tiles once into public/map-nrw.jpg (ADR-0018, idea 0008).

Run by hand, never in the build or CI:  python3 scripts/mkmap.py [tile-cache-dir]
The tile cache defaults to ~/.cache/triathlonium-osm-tiles (outside the repo), so a re-run
fetches nothing. One zoom level only; descriptive User-Agent without personal data
(OSM tile usage policy). Needs Pillow.

BOUNDS must stay identical to MAP_BOUNDS in scripts/build-data.mjs: the image is cropped
exactly to them, so build-data can turn lat/lon into percent positions without knowing Z.
"""
import math, os, sys, time, urllib.request
from PIL import Image

Z = 8
W_LON, E_LON, N_LAT, S_LAT = 5.3, 9.47, 52.54, 50.31   # all of NRW + border region west (ADR-0025)
OUT = 'public/map-nrw.jpg'
CACHE = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/.cache/triathlonium-osm-tiles')
UA = 'Triathlonium static map build (open-source hobby project, low volume)'
HOME = ('Duisburg-Neudorf', 51.4260, 6.7910)  # start of the car times (ADR-0022, idea 0025)


def px(lat, lon):
    """Web-Mercator pixel coordinates at zoom Z."""
    n = 2 ** Z * 256
    return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n


os.makedirs(CACHE, exist_ok=True)
x0, y0 = px(N_LAT, W_LON); x1, y1 = px(S_LAT, E_LON)
tx0, ty0, tx1, ty1 = int(x0 // 256), int(y0 // 256), int(x1 // 256), int(y1 // 256)
big = Image.new('RGB', ((tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256))
for tx in range(tx0, tx1 + 1):
    for ty in range(ty0, ty1 + 1):
        f = f'{CACHE}/{Z}_{tx}_{ty}.png'
        if not os.path.exists(f):
            req = urllib.request.Request(f'https://tile.openstreetmap.org/{Z}/{tx}/{ty}.png', headers={'User-Agent': UA})
            with urllib.request.urlopen(req) as r, open(f, 'wb') as o:
                o.write(r.read())
            time.sleep(0.5)
        big.paste(Image.open(f).convert('RGB'), ((tx - tx0) * 256, (ty - ty0) * 256))
crop = big.crop((round(x0 - tx0 * 256), round(y0 - ty0 * 256), round(x1 - tx0 * 256), round(y1 - ty0 * 256)))
crop.save(OUT, 'JPEG', quality=82, optimize=True)
print('size', crop.size, os.path.getsize(OUT), 'bytes')
hx, hy = px(HOME[1], HOME[2])
print(f'{HOME[0]}: left {(hx - x0) / (x1 - x0) * 100:.2f}% top {(hy - y0) / (y1 - y0) * 100:.2f}%  (HOME_PIN in src/views.js)')
