#!/bin/bash
# Refaz o MP4 final. Precisa de python3 (skia-python, uharfbuzz, opencv, scipy, numpy) e ffmpeg.
set -e; cd "$(dirname "$0")"; T=${TMPDIR:-/tmp}/penca3; mkdir -p $T
if [ -z "$FUNDO" ]; then python3 empacota.py abre $T/fundo; export FUNDO=$T/fundo/; fi
python3 som.py $T/som.wav &
for i in 0 1 2 3; do python3 filme.py render $T/$i.mp4 $((i*356)) $((i==3?1421:(i+1)*356)) & done; wait
for i in 0 1 2 3; do echo "file '$T/$i.mp4'"; done > $T/l.txt
ffmpeg -v error -y -f concat -safe 0 -i $T/l.txt -i $T/som.wav -map 0:v -map 1:a -c:v libx264 -profile:v high -level 4.1 -preset medium -crf 20 -maxrate 7500k -bufsize 15M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -ar 48000 -t 47.36 -movflags +faststart "${1:-../3a-PENCA-V3-FINAL.mp4}"
