# Recorta os trechos reais (cor original, sem filtro) para a abertura "Portão de largada"
# crop em coordenadas do vídeo em pé (576x1024); câmera lenta por interpolação de movimento
import subprocess, os, sys
M = '/home/user/Prefeito-/eventos-cantores/media'
PUB = '/home/user/Prefeito-/gp-jatoba/public'
OUT = f'{PUB}/v4'
os.makedirs(OUT, exist_ok=True)
A = lambda n: f'{M}/animais/animal_{n}.mov'

# nome: (fonte, início, duração na fonte, velocidade, crop x,y,w,h ou None, saída w,h)
C = {
    'olho':   (A(1), 6.0, 0.30, 1.0, (200, 260, 300, 533), (1080, 1920)),
    'patas':  (A(2), 9.5, 0.30, 1.0, (120, 560, 260, 462), (1080, 1920)),
    'poeira': (A(6), 10.3, 0.30, 1.0, (0, 480, 300, 533), (1080, 1920)),
    's1':     (A(4), 4.5, 0.45, 0.4, (0, 380, 576, 373), (1080, 700)),
    's2':     (A(3), 6.5, 0.45, 0.4, (0, 243, 576, 373), (1080, 700)),
    's3':     (A(6), 25.5, 0.45, 0.4, (0, 380, 576, 373), (1080, 700)),
    'heroi_lento': (A(1), 9.9, 0.55, 0.45, None, (1080, 1920)),
    'heroi':  (A(1), 10.45, 3.6, 1.0, None, (1080, 1920)),
    'chega':  (A(2), 39.0, 2.0, 1.0, None, (1080, 1920)),
    'top1':   (A(5), 18.5, 1.7, 1.0, (0, 250, 576, 405), (1080, 760)),
    'top2':   (A(3), 21.0, 1.7, 1.0, (0, 302, 576, 405), (1080, 760)),
    'bot1':   (A(6), 26.0, 1.7, 1.0, (80, 520, 400, 281), (1080, 760)),
    'bot2':   (A(4), 5.5, 1.7, 1.0, (150, 520, 400, 281), (1080, 760)),
    'f1':     (A(1), 30.0, 1.6, 1.0, (0, 380, 576, 224), (1080, 420)),
    'f2':     (A(2), 27.0, 1.6, 1.0, (0, 300, 576, 224), (1080, 420)),
    'f3':     (A(4), 13.5, 1.6, 1.0, (0, 398, 576, 224), (1080, 420)),
    'f4':     (A(5), 10.5, 1.6, 1.0, (0, 318, 576, 224), (1080, 420)),
    'f5':     (A(6), 4.5, 1.6, 1.0, (0, 388, 576, 224), (1080, 420)),
    'torcida': (f'{PUB}/video/torcida_a.mp4', 0.4, 2.0, 1.0, None, (1080, 1920)),
    'nuvem':  (f'{PUB}/video/chegada.mp4', 2.4, 2.2, 1.0, (210, 420, 300, 533), (1080, 1920)),
}
so = sys.argv[1:]
for n, (src, t0, d, vel, crop, (w, h)) in C.items():
    if so and n not in so: continue
    vf = []
    if src.endswith('.mov'): vf.append('scale=576:1024')
    if crop: x, y, cw, ch = crop; vf.append(f'crop={cw}:{ch}:{x}:{y}')
    if vel != 1.0:
        vf.append('minterpolate=fps=%d:mi_mode=mci:mc_mode=aobmc:vsbmc=1' % round(30 / vel))
        vf.append(f'setpts=PTS/{vel}')
    vf.append(f'scale={w}:{h}:flags=lanczos,fps=30')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(d), '-i', src, '-an', '-vf', ','.join(vf),
                    '-c:v', 'libx264', '-crf', '15', '-preset', 'medium', '-pix_fmt', 'yuv420p', f'{OUT}/{n}.mp4'], check=True)
    print(n, flush=True)
