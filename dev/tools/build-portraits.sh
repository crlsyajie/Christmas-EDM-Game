#!/bin/sh
# Rebuild the dialogue portraits from the generated source art.
# --holes: points inside white background pockets enclosed by hair (not reachable from the edges).
cd "$(dirname "$0")/../.." || exit 1
PY=${PY:-$HOME/.local/micromamba/envs/video/bin/python3}
$PY -I dev/tools/pixelize.py assets/portraits/src/crystal.webp assets/portraits/crystal.png \
  --holes 1221,714
$PY -I dev/tools/pixelize.py assets/portraits/src/chris-niko.webp assets/portraits/chris-niko.png \
  --holes 661,76
