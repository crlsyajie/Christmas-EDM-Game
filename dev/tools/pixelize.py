"""Turn an AI-generated "pixel art" portrait into clean game pixel art.

1. Cuts out the white background at FULL resolution: near-white regions that
   touch the image border are background (so teeth, snowflakes and cream knit
   inside the figure are kept), then the soft blended edge is trimmed off.
2. Shrinks to the art's own pixel grid (the generator draws ~11 px blocks)
   averaging only figure pixels, so no white bleeds into the edge pixels.
3. Reduces to a small flat palette, like a hand-made sprite.

usage: python pixelize.py in.webp out.png [--grid 11] [--colors 48] [--trim 3]
"""
import argparse
import numpy as np
from PIL import Image
from scipy import ndimage


def cut_background(a, trim, holes=()):
    h, w, _ = a.shape
    lo, hi = a.min(axis=2), a.max(axis=2)
    white = (lo > 232) & ((hi - lo) < 18)
    lab, n = ndimage.label(white)
    border = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    # enclosed background pockets (e.g. gaps between hair strands), given as x,y seed points
    pockets = [lab[y, x] for x, y in holes if lab[y, x] > 0]
    bg = np.isin(lab, np.concatenate([border[border > 0], np.array(pockets, dtype=lab.dtype)]))
    # the generator blends white into the outline: widen the cut over light-ish edge pixels
    near = ndimage.binary_dilation(bg, iterations=trim + 3)
    lum = a.mean(axis=2)
    bg |= near & (lum > 200) & ((hi - lo) < 60)
    fg = ~bg
    # trim the remaining soft edge; frame edges count as figure so the crop isn't eaten
    fg = ndimage.binary_erosion(fg, iterations=trim, border_value=1)
    fg = ndimage.binary_opening(fg, iterations=1, border_value=1)
    return fg


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src"); ap.add_argument("dst")
    ap.add_argument("--grid", type=float, default=11.0, help="source pixels per art pixel")
    ap.add_argument("--colors", type=int, default=48)
    ap.add_argument("--trim", type=int, default=3, help="source pixels trimmed off the soft edge")
    ap.add_argument("--holes", nargs="*", default=[], help="x,y points inside enclosed white background pockets")
    args = ap.parse_args()

    src = Image.open(args.src).convert("RGB")
    W, H = src.size
    a = np.asarray(src).astype(np.float32)
    holes = [tuple(int(v) for v in s.split(",")) for s in args.holes]
    fg = cut_background(a.astype(np.int32), args.trim, holes)

    tw, th = round(W / args.grid), round(H / args.grid)
    m = fg.astype(np.float32)
    def shrink(ch):
        return np.asarray(Image.fromarray(ch, "F").resize((tw, th), Image.BOX))
    cov = shrink(m)
    rgb = np.dstack([shrink(a[..., i] * m) for i in range(3)]) / np.maximum(cov, 1e-6)[..., None]
    opaque = cov >= 0.5
    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    fill = rgb[opaque].mean(axis=0).astype(np.uint8)
    rgb[~opaque] = fill

    q = Image.fromarray(rgb).quantize(colors=args.colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    rgb = np.asarray(q.convert("RGB"))
    out = np.dstack([rgb, np.where(opaque, 255, 0).astype(np.uint8)])
    Image.fromarray(out, "RGBA").save(args.dst, optimize=True)
    used = len(np.unique(rgb[opaque].reshape(-1, 3), axis=0))
    print(f"{args.src.split('/')[-1]} -> {args.dst.split('/')[-1]}: {tw}x{th}, {used} colours")


if __name__ == "__main__":
    main()
