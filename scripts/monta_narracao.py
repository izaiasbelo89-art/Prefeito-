"""Corta a tomada em frases, posiciona no tempo do vídeo e grava public/narracao.mp3.
uso: monta_narracao.py tomada.mp3"""
import subprocess, sys
# (corte inicial, corte final na tomada, deslocamento em s) -> início no vídeo = corte + deslocamento
FR = [(0, 2.03, 0.05), (2.03, 4.74, 0.75), (4.74, 7.175, 1.58), (7.175, 8.335, 1.78), (8.335, 9.61, 2.86), (9.61, 11.82, 3.1), (11.82, 14.455, 4.75), (14.455, 15.595, 6.31), (15.595, 17.345, 6.66), (17.345, 18.53, 7.54), (18.53, 20.35, 7.86)]
fc = "".join(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={b-a-.02:.3f}:d=0.02,adelay={round((a+o)*1000)}:all=1[s{i}];" for i, (a, b, o) in enumerate(FR))
fc += "".join(f"[s{i}]" for i in range(len(FR))) + f"amix=inputs={len(FR)}:normalize=0,highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000,apad=whole_dur=30.5[a]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", sys.argv[1], "-filter_complex", fc, "-map", "[a]", "-t", "30.5", "-b:a", "256k", "public/narracao.mp3"], check=True)
