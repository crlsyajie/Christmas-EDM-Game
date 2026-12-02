"""Remove white background pockets that the edge cut can't reach (gaps inside loose hair strands,
between an arm or a fishing rod and the body). A pocket is a flat patch of pure background white that is
either big (an enclosed gap) or close to the figure's outline (a loop in a hair strand). White clothing,
teeth, eye highlights and pearls are textured or sit well inside the figure, so they stay.

usage: python clear_pockets.py src.webp out.webp [--edge]
  --edge: also clear near-white, colourless pixels within 30 px of the outline (white slivers caught in
          loose hair strands). Only for portraits with nothing white at the edge (no white hair, scarf or shirt).
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage

src_p, out_p = sys.argv[1], sys.argv[2]
src = np.asarray(Image.open(src_p).convert("RGB")).astype(int)
out = Image.open(out_p).convert("RGBA")
H, W = src.shape[:2]
a = np.asarray(out.resize((W, H), Image.NEAREST))[..., 3] > 128
white = (src.min(2) >= 244) & a
lab, k = ndimage.label(white)
idx = range(1, k + 1)
size = ndimage.sum(white, lab, idx)
sd = ndimage.standard_deviation(src.sum(2), lab, idx)
near = ndimage.distance_transform_edt(a) <= 40          # within 40 px of the outline
near_n = ndimage.sum(near & white, lab, idx)
kill = [i + 1 for i in range(k) if sd[i] < 6 and size[i] >= 40 and (size[i] >= 1500 or near_n[i] > 0.5 * size[i])]
m = ndimage.binary_dilation(np.isin(lab, kill), iterations=3)
if '--edge' in sys.argv:
    mx, mn = src.max(2), src.min(2)
    sat = (mx - mn) / np.maximum(mx, 1)
    band = ndimage.distance_transform_edt(a) <= 30
    m |= ndimage.binary_dilation(band & (mn >= 200) & (sat < 0.07), iterations=2)
small = Image.fromarray((m * 255).astype("uint8")).resize(out.size, Image.BILINEAR)
o = np.asarray(out).copy()
o[..., 3] = np.minimum(o[..., 3], 255 - np.asarray(small))
Image.fromarray(o, "RGBA").save(out_p, "WEBP", quality=90, method=6)
print(out_p, "cleared", len(kill), "pockets")
