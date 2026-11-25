"""High-resolution dialogue portrait: cut the white background out of the generated art
at full resolution, then scale it down smoothly (no pixel-grid snap) and save a WebP with alpha.

usage: python hires_portrait.py in.webp out.webp [--height 1000] [--quality 90] [--holes x,y ...]
"""
import argparse
import numpy as np
from PIL import Image
from pixelize import cut_background


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src"); ap.add_argument("dst")
    ap.add_argument("--height", type=int, default=1000)
    ap.add_argument("--quality", type=int, default=90)
    ap.add_argument("--trim", type=int, default=3)
    ap.add_argument("--holes", nargs="*", default=[])
    args = ap.parse_args()

    a = np.asarray(Image.open(args.src).convert("RGB")).astype(np.int16)
    # pad with copies of the edge pixels first: the cut treats the outside of the image as figure,
    # which would leave a 1 px white frame around the picture; that frame now lands in the padding
    P = 12
    ap_ = np.pad(a, ((P, P), (P, P), (0, 0)), mode="edge")
    holes = [tuple(int(v) + P for v in h.split(",")) for h in args.holes]
    fg = cut_background(ap_, args.trim, holes)[P:-P, P:-P]
    rgba = np.dstack([a.astype(np.uint8), np.where(fg, 255, 0).astype(np.uint8)])
    im = Image.fromarray(rgba, "RGBA")
    h = args.height; w = round(im.width * h / im.height)
    # premultiplied resize so no white bleeds into the edge
    im = im.convert("RGBa").resize((w, h), Image.LANCZOS).convert("RGBA")
    im.save(args.dst, "WEBP", quality=args.quality, method=6)
    print(args.dst, im.size)


if __name__ == "__main__":
    main()
