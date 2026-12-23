#!/bin/bash
# From the project directory, render with blender -b -P art/skins.py first.
set -eu
mkdir -p art/looks
for kind in {01..10} 12; do
 montage art/looks/$kind-{1..8}.png -background none -tile 4x2 -geometry 144x144+0+0 -quality 93 "dist/suit-$((10#$kind)).webp"
done
montage art/looks/{00..10}-0.png art/looks/12-0.png -background none -tile 4x3 -geometry 384x384+0+0 -quality 94 dist/heroes.webp
convert art/looks/11-0.png -quality 94 dist/kukri.webp
