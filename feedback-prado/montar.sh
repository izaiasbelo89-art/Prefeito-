#!/bin/bash
# Áudio do cliente (com legenda) sobre a pista -> vídeo do evento com o som dele.
# Uso: ./montar.sh video_do_evento.mp4 saida.mp4
set -e
D=$(cd "$(dirname "$0")" && pwd); T=3.3
ffmpeg -v error -y -i "$D/pista.mp4" -i "$D/depoimento.wav" -i "$1" -filter_complex "
[0:v]fps=30,scale=1080:1920,setsar=1,trim=duration=$T,setpts=PTS-STARTPTS,ass='$D/legenda.ass',format=yuv420p[a];
[2:v]fps=30,scale=1080:1920,setsar=1,format=yuv420p[b];
[1:a]volume=4dB,alimiter=limit=0.85:level=false,adelay=450:all=1,aresample=48000,aformat=channel_layouts=stereo,apad,atrim=duration=$T[c];
[2:a]aresample=48000,aformat=channel_layouts=stereo,areverse,afade=d=0.35,areverse[d];
[a][c][b][d]concat=n=2:v=1:a=1[v][s]" -map "[v]" -map "[s]" -c:v libx264 -crf 19 -preset fast -c:a aac -b:a 192k -movflags +faststart "$2"
