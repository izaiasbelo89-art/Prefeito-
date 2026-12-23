# Dois ângulos por animal, recortados em volta do cavalo para a janela 940x820
import subprocess, json, numpy as np
from PIL import Image
from rembg import new_session, remove
SRC = '/home/user/Prefeito-/eventos-cantores/media/animais'
SHOTS = {
    'cheetara': [(1, 12.0, 1.6), (1, 4.6, 2.0)],
    'iconic': [(2, 12.2, 1.6), (2, 39.5, 2.0)],
    'cleopatra': [(4, 6.0, 1.6), (4, 29.0, 2.0)],
    'luiz': [(5, 9.0, 1.6), (5, 16.2, 2.0)],
    'it': [(6, 6.0, 1.6), (6, 24.3, 2.0)],
    'luis': [(3, 7.0, 1.6), (3, 21.0, 2.0)],
}
OW, OH = 940, 820
sess = new_session('isnet-general-use')
meta = {}
import sys
ONLY = sys.argv[1:]
if ONLY: meta = json.load(open('src/animais3.json'))
for n, shots in SHOTS.items():
    if ONLY and n not in ONLY: continue
    for k, (v, t0, d) in enumerate(shots):
        tmp = f'/tmp/claude-0/-home-user-Prefeito-/ac42eb31-907c-5fda-a80e-2d8e7e928e18/scratchpad/sh_{n}{k}.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(d), '-i', f'{SRC}/animal_{v}.mov', '-vf', 'scale=1080:1920:flags=lanczos,fps=30', '-an', '-c:v', 'libx264', '-crf', '12', tmp])
        bs = []
        for j in range(5):
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(0.1 + j * (d - 0.2) / 4), '-i', tmp, '-frames:v', '1', '-vf', 'scale=270:480', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
            m = np.asarray(remove(Image.frombytes('RGB', (270, 480), raw), session=sess, only_mask=True)) > 128
            # maior componente: ignora pessoas pequenas soltas (usa a máscara inteira, simples)
            ys, xs = np.where(m)
            if len(xs): bs.append([xs.min() * 4, ys.min() * 4, xs.max() * 4, ys.max() * 4])
        b = np.array(bs); x0, y0, x1, y1 = b[:, 0].min(), b[:, 1].min(), b[:, 2].max(), b[:, 3].max()
        cw = max((x1 - x0) * 1.12, (y1 - y0) * 1.12 * OW / OH, 560)
        cw = min(cw, 1080); ch = cw * OH / OW
        if ch > 1920: ch = 1920; cw = ch * OW / OH
        cx = min(max((x0 + x1) / 2, cw / 2), 1080 - cw / 2)
        cy = min(max((y0 + y1) / 2 - (y1 - y0) * 0.02, ch / 2), 1920 - ch / 2)
        crop = f'crop={int(cw)}:{int(ch)}:{int(cx - cw / 2)}:{int(cy - ch / 2)},scale={OW}:{OH}:flags=lanczos,eq=contrast=1.05:saturation=1.08'
        out = f'public/animais3/{n}_{k}.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-vf', crop, '-an', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', out])
        # fundo desfocado do mesmo trecho
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-vf', 'scale=270:480,gblur=sigma=12,scale=540:960', '-an', '-c:v', 'libx264', '-crf', '28', '-pix_fmt', 'yuv420p', f'public/animais3/{n}_{k}_bg.mp4'])
        meta[f'{n}_{k}'] = dict(box=[int(x0), int(y0), int(x1), int(y1)], crop=[int(cw), int(ch)])
        print(n, k, meta[f'{n}_{k}'], flush=True)
json.dump(meta, open('src/animais3.json', 'w'), indent=1)
