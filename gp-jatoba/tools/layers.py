# Separa as fotos em planos (2.5D) pela profundidade, reconstrói o que fica escondido atrás de cada plano
import numpy as np, cv2, sys, json
from PIL import Image, ImageFilter
from rembg import new_session, remove
S = '/tmp/claude-0/-home-user-Prefeito-/ac42eb31-907c-5fda-a80e-2d8e7e928e18/scratchpad'
OUT = '/home/user/Prefeito-/gp-jatoba/public/fotos'
sess = new_session('isnet-general-use')

def up(im, k=2):
    im = im.resize((im.width * k, im.height * k), Image.LANCZOS)
    return im.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))

def smooth(d, a, b):
    return np.clip((d - a) / max(b - a, 1e-6), 0, 1)

def inpaint(rgb, hole, r=9):
    h = (hole > 0.5).astype(np.uint8) * 255
    h = cv2.dilate(h, np.ones((7, 7), np.uint8))
    small = cv2.resize(rgb, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
    hs = cv2.resize(h, (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST)
    fill = cv2.inpaint(small, hs, r, cv2.INPAINT_TELEA)
    fill = cv2.resize(fill, (rgb.shape[1], rgb.shape[0]), interpolation=cv2.INTER_CUBIC)
    m = cv2.GaussianBlur(h.astype(np.float32) / 255, (0, 0), 2)[..., None]
    return (rgb * (1 - m) + fill * m).astype(np.uint8)

def build(name, src, depth, cuts, subject=None, wm=None):
    im = up(Image.open(src).convert('RGB'))
    rgb = np.asarray(im).copy()
    if wm:  # remove marca d'água
        x0, y0, x1, y1 = [v * 2 for v in wm]
        hole = np.zeros(rgb.shape[:2], np.float32); hole[y0:y1, x0:x1] = 1
        rgb = inpaint(rgb, hole, 15)
    d = np.asarray(Image.open(depth).convert('L').resize(im.size, Image.BICUBIC)).astype(np.float32) / 255
    d = cv2.GaussianBlur(d, (0, 0), 1.5)
    masks = [smooth(d, a, b) for a, b in cuts]  # planos do fundo para a frente (o primeiro é todo o resto)
    if subject is not None:  # animal/jóquei recortado com rembg vira um plano próprio
        sm = np.asarray(remove(Image.fromarray(rgb).resize((rgb.shape[1] // 2, rgb.shape[0] // 2)), session=sess, only_mask=True,
                               post_process_mask=True).resize(im.size, Image.LANCZOS)).astype(np.float32) / 255
        box = np.zeros_like(sm); x0, y0, x1, y1 = [v * 2 for v in subject]; box[y0:y1, x0:x1] = 1
        masks.insert(subject_index[name], sm * box)
    info = []
    for i in range(len(masks) + 1):
        # o que está na frente deste plano precisa ser reconstruído nele
        front = np.zeros(rgb.shape[:2], np.float32)
        for m in masks[i:]:
            front = np.maximum(front, m)
        plate = inpaint(rgb, front > 0.35, 11) if front.max() > 0 else rgb
        a = np.ones(rgb.shape[:2], np.float32) if i == 0 else masks[i - 1]
        a = cv2.GaussianBlur(a, (0, 0), 1.0)
        rgba = np.dstack([plate, (a * 255).astype(np.uint8)])
        f = f'{OUT}/{name}_p{i}.png'
        Image.fromarray(rgba, 'RGBA').save(f)
        info.append(f'fotos/{name}_p{i}.png')
    Image.fromarray(rgb).save(f'{OUT}/{name}_full.jpg', quality=92)
    print(name, im.size, info)
    return dict(w=im.width, h=im.height, layers=info)

subject_index = {'corrida1': 1}
meta = {}
# foto 1: fundo (árvores/céu) | público | animal | cerca e chão da frente
meta['corrida1'] = build('corrida1', f'{OUT}/corrida1.jpg', f'{S}/d1.png', [(0.30, 0.38), (0.72, 0.80)], subject=(330, 200, 720, 640))
# foto 2: céu/árvores | pista e público distante | público da esquerda | cabeças e mãos em primeiro plano
meta['corrida2'] = build('corrida2', f'{OUT}/corrida2.jpg', f'{S}/d2.png', [(0.36, 0.42), (0.55, 0.62), (0.80, 0.86)], wm=(990, 730, 1125, 872))
json.dump(meta, open('/home/user/Prefeito-/gp-jatoba/src/fotos.json', 'w'), indent=1)
