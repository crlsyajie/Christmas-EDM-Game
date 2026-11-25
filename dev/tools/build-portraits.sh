#!/bin/sh
# Rebuild the high-resolution dialogue portraits from the generated source art (1500x2000 -> 750x1000 WebP with alpha).
# --holes: points inside white background pockets enclosed by hair (not reachable from the edges).
# After rebuilding, re-embed them in index.html (PORTRAIT_SRC).
cd "$(dirname "$0")" || exit 1
PY=${PY:-$HOME/.local/micromamba/envs/video/bin/python3}
$PY hires_portrait.py ../../assets/portraits/src/crystal.webp ../../assets/portraits/crystal.webp --holes 1221,714
$PY hires_portrait.py ../../assets/portraits/src/chris-niko.webp ../../assets/portraits/chris-niko.webp --holes 664,76
