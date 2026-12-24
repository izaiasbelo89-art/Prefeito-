# Fundos da abertura v5: tela cheia, câmera lenta (interpolação), cor original — escurecimento é feito na composição
import subprocess, os, sys
M = '/home/user/Prefeito-/eventos-cantores/media'
PUB = '/home/user/Prefeito-/gp-jatoba/public'
OUT = f'{PUB}/v5'; os.makedirs(OUT, exist_ok=True)
A = lambda n: f'{M}/animais/animal_{n}.mov'
C = {  # nome: (fonte, início, duração na fonte, velocidade)
    'corre':  (A(6), 7.5, 1.15, 0.5),
    'troca':  (A(4), 4.0, 0.80, 0.5),
    'pista':  (f'{PUB}/video/torcida_a.mp4', 0.3, 2.1, 0.6),
    'chaves': (A(2), 39.0, 0.75, 0.5),
    'luiz':   (A(5), 19.2, 0.95, 0.5),
    'corrida': (f'{PUB}/video/chegada.mp4', 0.3, 1.0, 0.6),
    'pista2': (A(3), 5.6, 2.0, 0.65),
    'sabado': (A(1), 1.6, 1.6, 0.7),
    'apoio':  (A(1), 25.0, 2.6, 0.7),
}
for n, (src, t0, d, vel) in C.items():
    if sys.argv[1:] and n not in sys.argv[1:]: continue
    vf = (['scale=576:1024'] if src.endswith('.mov') else ['scale=720:1280']) + \
         [f'minterpolate=fps={round(30 / vel)}:mi_mode=mci:mc_mode=aobmc:vsbmc=1', f'setpts=PTS/{vel}', 'scale=1080:1920:flags=lanczos,fps=30'] + \
         (['delogo=x=790:y=596:w=215:h=62,delogo=x=918:y=503:w=80:h=74'] if n == 'pista' else [])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(d), '-i', src, '-an', '-vf', ','.join(vf),
                    '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', f'{OUT}/{n}.mp4'], check=True)
    print(n, flush=True)
