#!/bin/bash
# Refaz o filme completo. Precisa de: python3 (skia-python, uharfbuzz, opencv, scipy) e ffmpeg.
set -e; cd "$(dirname "$0")"; T=${TMPDIR:-/tmp}/penca; mkdir -p $T/q
if [ -z "$FILMAGEM" ]; then   # tira os quadros dos trechos usados
  i=0; for n in 1041 1077 1147; do i=$((i+1)); ffmpeg -v error -y -i filmagens/trecho-$i.mp4 -q:v 1 -start_number $n $T/q/%05d.jpg; done; export FILMAGEM=$T/q/; fi
python3 som.py $T/som.wav trilha/forro-instrumental.mp3
for i in 0 1 2 3; do python3 filme.py render $T/$i.mp4 $((i*356)) $((i==3?1421:(i+1)*356)) & done; wait
for i in 0 1 2 3; do echo "file '$T/$i.mp4'"; done > $T/l.txt
ffmpeg -v error -y -f concat -safe 0 -i $T/l.txt -i $T/som.wav -map 0:v -map 1:a -c:v libx264 -profile:v high -level 4.1 -preset slow -crf 16 -maxrate 16M -bufsize 24M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -ar 48000 -t 47.36 -movflags +faststart "${1:-../3a-PENCA-V2-FINAL.mp4}"
