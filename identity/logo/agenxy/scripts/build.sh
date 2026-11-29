#!/bin/sh
# Rebuild the whole agenxy logo kit. Run from the repository root:  sh identity/logo/agenxy/scripts/build.sh
set -e
K=identity/logo/agenxy
S=skills/logo-design/scripts

python3 $K/scripts/kit.py                                   # svg/ (30) + web/brand-mark.json
python3 $S/svg_audit.py $K/svg/*.svg > $K/tests/svg-audit.txt

# web icons from the pink symbol; favicon / app icon use the small (heavier) cut
python3 $S/export_variants.py $K/svg/agenxy-symbol-pink.svg --name agenxy --title agenxy \
  --icon-bg "#E01FAE" --icon-fg "#FFFFFF" --favicon-source $K/svg/agenxy-symbol-small-pink.svg \
  --web-icons --only favicon app-icon square --out-dir $K/web

# PNG (transparent)
mkdir -p $K/png
for c in pink pink-dark ink white; do
  for s in 512 1024; do
    python3 $S/render_png.py $K/svg/agenxy-symbol-$c.svg -o $K/png/agenxy-symbol-$c-$s.png --size $s
  done
  for h in 100 200 360; do
    python3 $S/render_png.py $K/svg/agenxy-horizontal-$c.svg -o $K/png/agenxy-horizontal-$c-h$h.png --width $((h * 1110 / 256)) --height $h
    python3 $S/render_png.py $K/svg/agenxy-wordmark-$c.svg -o $K/png/agenxy-wordmark-$c-h$h.png --width $((h * 796 / 190)) --height $h
  done
done

python3 $K/scripts/board.py
python3 $S/render_png.py $K/tests/board.html -o $K/tests/kit-board.png --width 1400 --height 1500
