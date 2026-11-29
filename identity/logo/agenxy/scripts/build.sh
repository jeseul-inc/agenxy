#!/bin/sh
# Rebuild the whole agenxy logo kit. Run from the repository root:  sh identity/logo/agenxy/scripts/build.sh
set -e
K=identity/logo/agenxy
S=skills/logo-design/scripts

python3 $K/scripts/kit.py                                   # svg/ (20) + web/brand-mark.json
# web icons: a slender open x cut per pixel size, pink on nothing / on a neutral tile
python3 $K/scripts/icons.py
python3 $S/svg_audit.py $K/svg/*.svg $K/web/favicon.svg $K/web/src/*.svg > $K/tests/svg-audit.txt

# PNG (transparent)
mkdir -p $K/png
for c in pink pink-dark ink white; do
  for s in 512 1024; do
    python3 $S/render_png.py $K/svg/agenxy-symbol-$c.svg -o $K/png/agenxy-symbol-$c-$s.png --size $s
  done
  for h in 100 200 360; do
    python3 $S/render_png.py $K/svg/agenxy-wordmark-$c.svg -o $K/png/agenxy-wordmark-$c-h$h.png --width $((h * 796 / 190)) --height $h
  done
done

python3 $K/scripts/board.py
python3 $S/render_png.py $K/tests/board.html -o $K/tests/kit-board.png --width 1400 --height 3060
