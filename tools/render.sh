#!/bin/sh
# Run from the project directory, providing an empty directory for the raw PNGs.
set -eu
out=${1:?Supply an output folder for Blender}
mkdir -p "$out"
blender --factory-startup -b -t 2 -P tools/recorder.py -- "$out" 1440 48
for n in 0 1 2 3; do
 convert "$out/layer$n.png" -quality 96 -define webp:method=6 "assets/layer$n.webp"
done
cp "$out/projection.json" assets/projection.json
