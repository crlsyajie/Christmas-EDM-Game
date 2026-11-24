"""Convert a pixel-art prop image (flat background) into a small game sprite
encoded as palette + rows, so the game can build it synchronously with no image loading.

1. Flood-fills the flat background from the image edges (colour distance), at full resolution.
2. Shrinks to the target height, averaging only prop pixels (no background bleed).
3. Reduces to a small palette.
4. Prints a JS literal: {w,h,pal:[...],rows:[...]} (one char per pixel, '.' = transparent).

usage: python prop_sprite.py in.png --height 52 [--colors 20] [--tol 34] [--png out.png]
"""
import argparse, json
from collections import deque
import numpy as np
from PIL import Image

CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"


def cut_bg(a, tol):
    h, w, _ = a.shape
    corners = np.array([a[2, 2], a[2, -3], a[-3, 2], a[-3, -3]]).mean(axis=0)
    near = np.abs(a - corners).sum(axis=2) < tol
    bg = np.zeros((h, w), bool)
    q = deque((y, x) for y in (0, h - 1) for x in range(w) if near[y, x])
    q.extend((y, x) for x in (0, w - 1) for y in range(h) if near[y, x])
    for y, x in q:
        bg[y, x] = True
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not bg[ny, nx] and near[ny, nx]:
                bg[ny, nx] = True
                q.append((ny, nx))
    return bg


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("--height", type=int, required=True)
    ap.add_argument("--colors", type=int, default=20)
    ap.add_argument("--tol", type=int, default=34)
    ap.add_argument("--png")
    ap.add_argument("--mode", action="store_true", help="most-common-colour downscale (crisper for detailed art)")
    ap.add_argument("--drop", action="append", default=[], help="r,g,b[:tol] colour to remove too (e.g. a painted ground shadow)")
    args = ap.parse_args()

    a = np.asarray(Image.open(args.src).convert("RGB")).astype(np.float32)
    bg = cut_bg(a, args.tol)
    for d in args.drop:
        rgb, _, tol = d.partition(":")
        bg |= np.abs(a - np.array([float(v) for v in rgb.split(",")])).sum(axis=2) < float(tol or 70)
    ys, xs = np.nonzero(~bg)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    a, fg = a[y0:y1, x0:x1], (~bg)[y0:y1, x0:x1].astype(np.float32)
    H, W = fg.shape
    th = args.height
    tw = max(1, round(W * th / H))

    def shrink(ch):
        return np.asarray(Image.fromarray(ch, "F").resize((tw, th), Image.BOX))

    cov = shrink(fg)
    opaque = cov >= 0.45
    if args.mode:
        # quantize at full size, then give each output pixel the most common colour in its block:
        # keeps small saturated details (star, baubles) that averaging would wash out
        full = a.astype(np.uint8).copy()
        full[fg < .5] = full[fg >= .5].mean(axis=0).astype(np.uint8)
        qf = Image.fromarray(full).quantize(colors=args.colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
        fi, pal = np.asarray(qf), qf.getpalette()[: 3 * args.colors]
        idx = np.zeros((th, tw), np.int64)
        for y in range(th):
            for x in range(tw):
                ys, ye = int(y * H / th), max(int(y * H / th) + 1, int((y + 1) * H / th))
                xs, xe = int(x * W / tw), max(int(x * W / tw) + 1, int((x + 1) * W / tw))
                cell, m = fi[ys:ye, xs:xe], fg[ys:ye, xs:xe] >= .5
                if m.any():
                    idx[y, x] = np.bincount(cell[m].ravel(), minlength=args.colors).argmax()
        q = Image.fromarray(idx.astype(np.uint8), "P"); q.putpalette(pal)
    else:
        rgb = np.dstack([shrink(a[..., i] * fg) for i in range(3)]) / np.maximum(cov, 1e-6)[..., None]
        rgb = np.clip(rgb, 0, 255).astype(np.uint8)
        rgb[~opaque] = rgb[opaque].mean(axis=0).astype(np.uint8)
        q = Image.fromarray(rgb).quantize(colors=args.colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        idx = np.asarray(q)
        pal = q.getpalette()[: 3 * args.colors]
    used = sorted(set(idx[opaque].tolist()))
    remap = {old: CHARS[i] for i, old in enumerate(used)}
    rows = ["".join(remap[idx[y, x]] if opaque[y, x] else "." for x in range(tw)) for y in range(th)]
    palette = ["#%02x%02x%02x" % tuple(pal[3 * u: 3 * u + 3]) for u in used]
    if args.png:
        out = np.dstack([np.asarray(q.convert("RGB")), np.where(opaque, 255, 0).astype(np.uint8)])
        Image.fromarray(out, "RGBA").save(args.png)
    print(json.dumps({"w": tw, "h": th, "pal": palette, "rows": rows}, separators=(",", ":")))


if __name__ == "__main__":
    main()
