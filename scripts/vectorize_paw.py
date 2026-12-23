"""Trace a transparent paw PNG (from Magnific) into a flat-colour SVG for the paw pipeline.
Usage: python3 scripts/vectorize_paw.py in.png out.svg
Then run scripts/paw_svg.py to rebuild src/features/rewards/model/pawVectors.ts."""
import re, sys, tempfile
import vtracer
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
# hard edges so the tracer sees clean shapes, at a size that keeps path data small
im.thumbnail((600, 800))
a = im.split()[3].point(lambda v: 255 if v > 128 else 0)
im.putalpha(a)
tmp = tempfile.NamedTemporaryFile(suffix='.png', delete=False).name
im.save(tmp)
cfg = vtracer.Config(filter_speckle=8, color_precision=5, layer_difference=28, max_colors=14, path_precision=1)
traced = tmp + '.svg'
vtracer.convert_file(tmp, traced, config=cfg)
paths = re.findall(r'<path d="([^"]+)" fill="(#[0-9A-Fa-f]{6})"', open(traced).read())
w, h = im.size
body = '\n'.join(f'<path d="{d}" fill="{f}"/>' for d, f in paths)
open(out, 'w').write(f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" fill="none" xmlns="http://www.w3.org/2000/svg">\n{body}\n</svg>\n')
print(out, len(paths), 'paths')
