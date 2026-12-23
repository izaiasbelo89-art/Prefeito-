# Trechos contínuos de 4,5 s de cada animal + caixa (união) onde o animal aparece, para enquadrar
import subprocess, json, numpy as np
from PIL import Image
from rembg import new_session, remove
SRC = '/home/user/Prefeito-/eventos-cantores/media/animais'
CL = {'cheetara': (1, 14.5), 'iconic': (2, 15.5), 'cleopatra': (4, 4.0), 'luiz': (5, 23.5), 'it': (6, 15.0), 'luis': (3, 9.0)}
D = 4.6
sess = new_session('isnet-general-use')
meta = {}
for n, (v, t0) in CL.items():
    out = f'public/animais2/{n}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(D), '-i', f'{SRC}/animal_{v}.mov', '-vf',
                    'scale=1080:1920:flags=lanczos,fps=30,eq=contrast=1.04:saturation=1.05', '-an', '-c:v', 'libx264', '-crf', '15', '-pix_fmt', 'yuv420p', out])
    boxes = []
    for k in range(7):
        t = 0.2 + k * (D - 0.4) / 6
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', out, '-frames:v', '1', '-vf', 'scale=270:480', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        im = Image.frombytes('RGB', (270, 480), raw)
        m = np.asarray(remove(im, session=sess, only_mask=True)) > 128
        ys, xs = np.where(m)
        if len(xs): boxes.append([xs.min() * 4, ys.min() * 4, xs.max() * 4, ys.max() * 4])
    b = np.array(boxes)
    meta[n] = dict(box=[int(b[:, 0].min()), int(b[:, 1].min()), int(b[:, 2].max()), int(b[:, 3].max())], boxes=b.tolist())
    print(n, meta[n]['box'], flush=True)
json.dump(meta, open('src/animais2.json', 'w'), indent=1)
