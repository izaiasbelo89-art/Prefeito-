# 4 quadros de teste do conceito "O cordel que corre"
import sys; sys.path.insert(0, '/home/user/Prefeito-/gp-jatoba/tools')
import numpy as np, cv2
from PIL import Image
from rembg import new_session, remove
from cordel import *
S = '/tmp/claude-0/-home-user-Prefeito-/ac42eb31-907c-5fda-a80e-2d8e7e928e18/scratchpad/xilo'
W, H = 1080, 1920
sess = new_session('isnet-general-use')

def bloco(n, crop, w):
    im = np.asarray(Image.open(f'{S}/{n}.png').convert('RGB'))
    x0, y0, x1, y1 = crop
    im = im[y0:y1, x0:x1]
    h = int(w * (y1 - y0) / (x1 - x0))
    im = cv2.resize(im, (w, h), interpolation=cv2.INTER_CUBIC)
    m = np.asarray(remove(Image.fromarray(im).resize((w // 2, h // 2)), session=sess, only_mask=True))
    return im, cv2.resize(m, (w, h)) > 128

def bloco_auto(n, w, h, folga=1.12):
    im = np.asarray(Image.open(f'{S}/{n}.png').convert('RGB'))
    m = np.asarray(remove(Image.fromarray(im).resize((540, 960)), session=sess, only_mask=True)) > 128
    ys, xs = np.where(m); x0, x1, y0, y1 = xs.min() * 2, xs.max() * 2, ys.min() * 2, ys.max() * 2
    cw, chh = (x1 - x0) * folga, (y1 - y0) * folga
    asp = w / h
    if cw / chh < asp: cw = chh * asp
    else: chh = cw / asp
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    X0, Y0 = int(max(0, cx - cw / 2)), int(max(0, cy - chh / 2))
    X1, Y1 = int(min(1080, X0 + cw)), int(min(1920, Y0 + chh))
    return bloco(n, (X0, Y0, X1, Y1), w)

def borda_roida(h, w, seed, larg=26):
    """área de impressão com borda irregular (tinta que não pega na beira da madeira)"""
    m = np.ones((h, w), np.float32)
    n = ruido(h, w, 14, seed)
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]).astype(np.float32)
    return (d > larg * (0.3 + 0.9 * n)).astype(np.float32)

def cola(base, chapa, x, y, cor=TINTA):
    h, w = chapa.shape
    base[y:y + h, x:x + w] = imprime(base[y:y + h, x:x + w], chapa, cor)
    return base

def linhas(txt, fonte, tam, larg):
    out, cur = [], ''
    f = ImageFont.truetype(f'{FONTES}/{fonte}.ttf', tam)
    for w_ in txt.split(' '):
        t = (cur + ' ' + w_).strip()
        if f.getlength(t) > larg and cur:
            out.append(cur); cur = w_
        else:
            cur = t
    out.append(cur)
    return out

def salva(a, nome):
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(f'{S}/{nome}.png')

# ---------- 1. patas em gravura (t = 1,8 s) ----------
q = papel(H, W, seed=11)
r = np.random.default_rng(1)
for i, (x, y, s, rot) in enumerate([(120, 330, 150, -20), (760, 380, 130, 15), (140, 1350, 140, 25), (790, 1400, 160, -10), (470, 1450, 110, 5)]):
    f = ferradura(s)
    M = cv2.getRotationMatrix2D((s / 2, s / 2), rot, 1.0); f = cv2.warpAffine(f, M, (s, s))
    q = carimbo(q, f, x, y, BARRO if i % 2 else TINTA, seed=i, borrifo=False)
img, sj = bloco('patas', (0, 760, 640, 1300), 1000)
ch = xilo_cordel(img, sj, seed=5, goiva=14) * borda_roida(*img.shape[:2], seed=3)
q = cola(q, ch, 40, 560)
# lascas de tinta voando (cortes irregulares, poucas)
for k in range(14):
    x, y = int(r.integers(80, 1000)), int(r.integers(1200, 1500))
    pts = np.array([[x, y], [x + r.integers(8, 30), y + r.integers(-6, 6)], [x + r.integers(4, 20), y + r.integers(8, 22)]], np.int32)
    mm = np.zeros((H, W), np.float32); cv2.fillPoly(mm, [pts], 1.0)
    q = imprime(q, mm, BARRO if k % 3 else TINTA)
salva(q, 'q1_patas')

# ---------- 2. impacto (t = 4,0 s) ----------
real = np.asarray(Image.open(f'{S}/cabeca2.png').convert('RGB')).astype(np.float32)
real = cv2.resize(real, (int(W * 1.25), int(H * 1.25)))
q = np.zeros((H, W, 3), np.float32)
ox, oy = -250, 120 - 300
yy0 = max(0, oy)
q[:] = real[-oy:-oy + H, -ox:-ox + W] if real.shape[0] >= H - oy else q
q = np.clip((q - 128) * 1.08 + 128 + np.array([8, 2, -6]), 0, 255)
# papel rasgado no topo: borda irregular com fibras
xs = np.arange(W)
borda = 760 + 40 * np.sin(xs / 37) + 26 * np.sin(xs / 11 + 2) + 60 * (ruido(1, W, 30, 4)[0] - 0.5)
yy = np.arange(H)[:, None]
pap = (yy < borda[None, :]).astype(np.float32)
fibra = ((yy >= borda[None, :]) & (yy < borda[None, :] + 14 * ruido(H, W, 3, 8))).astype(np.float32)
p = papel(H, W, seed=21)
q = q * (1 - pap[..., None]) + p * pap[..., None]
q = q * (1 - fibra[..., None] * 0.85) + np.array([245, 236, 216]) * fibra[..., None] * 0.85
# tinta espirrada na linha do rasgo
sp = np.zeros((H, W), np.float32)
for k in range(220):
    x = int(r.integers(0, W)); y = int(borda[x] + r.normal(0, 30))
    cv2.circle(sp, (x, y), int(r.integers(2, 9)), 1.0, -1)
q = imprime(q, sp * (r.random((H, W)) < 0.85), TINTA)
m1 = texto_mascara('VI GRANDE PRÊMIO', 'AlfaSlabOne', 120, larg_max=940)
q = carimbo(q, m1, (W - m1.shape[1]) // 2, 330, TINTA, seed=31, rot=-1.5)
m2 = texto_mascara('LAGOA DO JATOBÁ', 'AlfaSlabOne', 120, larg_max=960)
q = carimbo(q, m2, (W - m2.shape[1]) // 2 + 8, 330 + m1.shape[0] + 10, BARRO, seed=32, rot=1.2)
salva(q, 'q2_impacto')

# ---------- 3. folhas das datas (t = 6,6 s) ----------
q = papel(H, W, seed=41) * 0.93
folhas = [('cleo', (180, 450, 960, 1450), '25', -6, 15, 430), ('luiz', (60, 380, 900, 1400), '26', 3, 330, 370), ('it', (80, 620, 1080, 1300), '27', -2, 645, 450)]
for i, (n, crop, num, rot, x, y) in enumerate(folhas):
    fw, fh = 350, 640
    fol = papel(fh, fw, seed=50 + i) * 1.02
    img, sj = bloco_auto(n, 300, 330)
    img = cv2.resize(img, (300, 330)); sj = cv2.resize(sj.astype(np.uint8), (300, 330)) > 0
    ch = xilo_cordel(img, sj, seed=60 + i, goiva=10, ceu_linhas=16) * borda_roida(330, 300, seed=70 + i, larg=10)
    fol = cola(fol, ch, 25, 30)
    mn = texto_mascara(num, 'AlfaSlabOne', 230, larg_max=300)
    fol = carimbo(fol, mn, (fw - mn.shape[1]) // 2, 380, TINTA if i != 1 else BARRO, seed=80 + i)
    # sombra + rotação da folha
    big = np.zeros((fh + 80, fw + 80, 3), np.float32); al = np.zeros((fh + 80, fw + 80), np.float32)
    big[40:40 + fh, 40:40 + fw] = fol; al[40:40 + fh, 40:40 + fw] = 1
    M = cv2.getRotationMatrix2D(((fw + 80) / 2, (fh + 80) / 2), rot, 1.0)
    big = cv2.warpAffine(big, M, (fw + 80, fh + 80)); al = cv2.warpAffine(al, M, (fw + 80, fh + 80))
    sh = cv2.GaussianBlur(np.roll(al, (14, 10), (0, 1)), (0, 0), 12) * 0.45
    reg = q[y:y + fh + 80, x:x + fw + 80]
    reg = reg * (1 - sh[..., None])
    reg = reg * (1 - al[..., None]) + big * al[..., None]
    q[y:y + fh + 80, x:x + fw + 80] = reg
md = texto_mascara('DEZEMBRO', 'AlfaSlabOne', 150, larg_max=900, espac=6)
q = carimbo(q, md, (W - md.shape[1]) // 2, 1300, BARRO, seed=90, rot=-1)
salva(q, 'q3_datas')

# ---------- 4. capa da Cheetara (t = 14,5 s) ----------
q = papel(H, W, seed=101)
mc = texto_mascara('CHAVE', 'AlfaSlabOne', 84)
m01 = texto_mascara('01', 'AlfaSlabOne', 84)
tot = mc.shape[1] + 20 + m01.shape[1]
q = carimbo(q, mc, (W - tot) // 2, 300, BARRO, seed=111, borrifo=False)
q = carimbo(q, m01, (W - tot) // 2 + mc.shape[1] + 20, 300, OURO, seed=112, borrifo=False)
img, sj = bloco('cheetara', (300, 560, 1040, 1180), 900)
img = cv2.resize(img, (900, 620)); sj = cv2.resize(sj.astype(np.uint8), (900, 620)) > 0
ch = xilo_cordel(img, sj, seed=121, goiva=14) * borda_roida(620, 900, seed=122, larg=14)
# moldura entalhada (parte da madeira, borda irregular)
mol = np.zeros((660, 940), np.float32); mol[:20, :] = 1; mol[-20:, :] = 1; mol[:, :20] = 1; mol[:, -20:] = 1
mol = tinta_irregular(mol > 0.5, 123, falha=0.06, borda=1.5)
q = cola(q, mol, 70, 410); q = cola(q, ch, 90, 430)
mn = texto_mascara('CHEETARA REASON WCP', 'AlfaSlabOne', 96, larg_max=940)
q = carimbo(q, mn, (W - mn.shape[1]) // 2, 1095, TINTA, seed=131, borrifo=False)
y = 1100 + mn.shape[0] + 18
for rot_, val in [('Filiação:', 'Must Go Reason SA x Princess Kremlin H2C'), ('Representação:', 'Stud Canaã / Juju do Peixe / IP Ranch'), ('Treinador:', 'Ninha')]:
    mr = texto_mascara(rot_, 'Bevan', 38)
    q = carimbo(q, mr, 70, y, BARRO, seed=y, borrifo=False)
    xv = 70 + mr.shape[1] + 4
    ls = linhas(val, 'Bevan', 38, 1010 - xv)
    for j, l in enumerate(ls):
        ml = texto_mascara(l, 'Bevan', 38)
        q = carimbo(q, ml, xv if j == 0 else 70, y, TINTA, seed=y + j, borrifo=False)
        y += ml.shape[0] - 6
    y += 8
print('fim y', y)
salva(q, 'q4_capa')
ims = [Image.open(f'{S}/{n}.png').resize((540, 960)) for n in ['q1_patas', 'q2_impacto', 'q3_datas', 'q4_capa']]
c = Image.new('RGB', (540 * 4 + 30, 960), 'white')
for i, im in enumerate(ims): c.paste(im, (i * 550, 0))
c.save(f'{S}/quadros.jpg', quality=90)
