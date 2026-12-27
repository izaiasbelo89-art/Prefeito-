"""Corta a tomada em frases, posiciona no tempo do vídeo e grava public/narracao.mp3.
uso: monta_narracao.py tomada.mp3"""
import subprocess, sys
# (corte inicial, corte final na tomada, deslocamento em s) -> início no vídeo = corte + deslocamento
FR = [(0, 2.37, .05), (2.37, 5.52, .70), (5.52, 9.86, 1.30), (9.86, 14.24, 1.96), (14.24, 17.76, 3.08), (17.76, 21.10, 3.64), (21.10, 22.46, 4.32), (22.46, 24.76, 4.58)]
fc = "".join(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={b-a-.02:.3f}:d=0.02,adelay={round((a+o)*1000)}:all=1[s{i}];" for i, (a, b, o) in enumerate(FR))
fc += "".join(f"[s{i}]" for i in range(len(FR))) + f"amix=inputs={len(FR)}:normalize=0,highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000,apad=whole_dur=31.5[a]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", sys.argv[1], "-filter_complex", fc, "-map", "[a]", "-t", "31.5", "-b:a", "256k", "public/narracao.mp3"], check=True)
