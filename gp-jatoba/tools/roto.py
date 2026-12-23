# Extrai trechos dos vídeos dos animais e faz rotoscopia quadro a quadro (rembg / isnet)
import subprocess, os, sys, glob
import numpy as np
from PIL import Image, ImageFilter
from rembg import new_session, remove
SRC = '/home/user/Prefeito-/eventos-cantores/media/animais'
OUT = '/home/user/Prefeito-/gp-jatoba/public/animais'
CLIPS = {  # chave: (vídeo, início, duração)
    'cheetara': (1, 9.0, 2.4), 'iconic': (2, 8.0, 2.4), 'cleopatra': (4, 29.0, 2.4),
    'luiz': (5, 18.6, 2.4), 'it': (6, 26.0, 2.4), 'luis': (3, 4.6, 2.4),
}
sess = new_session('isnet-general-use')
for nome, (v, t0, d) in CLIPS.items():
    if len(sys.argv) > 1 and nome not in sys.argv[1:]:
        continue
    pf, pm = f'{OUT}/{nome}/f', f'{OUT}/{nome}/m'
    os.makedirs(pf, exist_ok=True); os.makedirs(pm, exist_ok=True)
    # quadros em 1080x1920 (vídeo já gira pela rotação do arquivo)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(d), '-i', f'{SRC}/animal_{v}.mov',
                    '-vf', 'fps=30,scale=1080:1920:flags=lanczos,eq=contrast=1.04:saturation=1.05', '-q:v', '2', f'{pf}/%03d.jpg'])
    for f in sorted(glob.glob(f'{pf}/*.jpg')):
        im = Image.open(f).convert('RGB')
        small = im.resize((540, 960), Image.LANCZOS)
        m = remove(small, session=sess, only_mask=True, post_process_mask=True)
        m = m.resize(im.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
        rgba = im.copy(); rgba.putalpha(m)
        rgba.save(f'{pm}/{os.path.basename(f)[:-4]}.png', optimize=False, compress_level=3)
    print(nome, len(glob.glob(f'{pm}/*.png')), flush=True)
