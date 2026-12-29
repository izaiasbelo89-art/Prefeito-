#!/bin/bash
# Recorta as filmagens em vertical usando só o miolo do quadro (sem selos antigos nem botões) e aplica a cor.
# uso: fundos.sh <video-cavalo-tuxaua.mp4> <video-joqueis.mp4>
A="$1"; B="$2"
c(){ # nome video inicio dur x0 x1
ffmpeg -v error -y -ss $3 -t $4 -i "$2" -an -r 30 -vf "crop=633:1126:'$5+($6-$5)*(t/$4)':0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.55,eq=contrast=1.1:saturation=0.86:gamma=0.95,colorbalance=rs=.03:bs=-.05:rm=.03:bm=-.03:rh=.03:bh=-.05" -c:v libx264 -crf 17 -preset fast -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 public/fundo/$1.mp4; }
c 01-joqueis "$B" 11.8 4.6 1257 1230 &
c 02-torcida "$B" 19.2 0.1 900 900 &
wait
c 03-pista "$B" 35.4 3.4 1000 1100 & c 04-enturmacao "$B" 16 6.4 1257 960 & c 05-disputa-a "$B" 4.5 1.6 660 860 & c 06-disputa-b "$B" 9.5 1.6 760 760 & wait
c 02-torcida "$B" 30.6 4 1000 760 & c 07-forro "$B" 51.6 3 900 1000 & c 08-comunidade "$B" 57.4 2.4 900 1000 & wait
c 10-rancho "$B" 25.4 2.2 1000 1000 & c 11-breve "$A" 25.9 4.4 1000 1100 & c 12-final "$B" 63.6 5.6 1100 900 & wait
# cavalo da Tuxaua: acompanha a cabeça do animal e apaga o selo da edição passada
ffmpeg -v error -y -ss 4.3 -t 2.7 -i "$A" -an -r 30 -vf "delogo=x=275:y=900:w=310:h=185,crop=633:1126:'if(lt(t,.75),520-155*sin(t/.75*PI/2),365+300*(1-cos((t-.75)/1.95*PI))/2)':0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.55,eq=contrast=1.1:saturation=0.86:gamma=1.0,colorbalance=rs=.03:bs=-.05:rm=.03:bm=-.03" -c:v libx264 -crf 17 -preset fast -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 public/fundo/09-cavalo-tuxaua.mp4
