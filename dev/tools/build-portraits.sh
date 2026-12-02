#!/bin/sh
# Rebuild the high-resolution dialogue portraits from the generated source art (1500x2000 -> 750x1000 WebP with alpha).
# --holes: points inside white background pockets enclosed by hair (not reachable from the edges).
# After rebuilding, re-embed them in index.html (PORTRAIT_SRC).
cd "$(dirname "$0")" || exit 1
PY=${PY:-$HOME/.local/micromamba/envs/video/bin/python3}
$PY hires_portrait.py ../../assets/portraits/src/crystal.webp ../../assets/portraits/crystal.webp --holes 1221,714
$PY hires_portrait.py ../../assets/portraits/src/chris-niko.webp ../../assets/portraits/chris-niko.webp --holes 664,76

# NPC portraits: any other file in src/ (dex.png, ning.png, staff-a.png ...) -> assets/portraits/npc/<name>.webp,
# then embed them all into index.html
mkdir -p ../../assets/portraits/npc
for f in ../../assets/portraits/src/*.png ../../assets/portraits/src/*.webp; do
  [ -e "$f" ] || continue
  n=$(basename "$f"); n=${n%.*}
  case "$n" in crystal|chris-niko) continue;; esac
  $PY hires_portrait.py "$f" "../../assets/portraits/npc/$n.webp"
  # clear white background caught in hair loops and enclosed gaps; --edge only where nothing white touches the outline
  case "$n" in
    ning|staff-a|staff-b|staff-d|junjun|crystal-*) $PY clear_pockets.py "$f" "../../assets/portraits/npc/$n.webp" --edge;;
    oscar|lola|chris-*) $PY clear_pockets.py "$f" "../../assets/portraits/npc/$n.webp";;
  esac
done
$PY embed-npc-portraits.py
