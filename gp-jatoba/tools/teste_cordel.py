# "O CORDEL QUE CORRE" – teste de 16,5 s, animado quadro a quadro (gravura a 12 qps, vídeo real a 30)
import sys, os, subprocess, json
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np, cv2
from PIL import Image
from rembg import new_session, remove
from cordel import *

FPS, W, H, DUR = 30, 1080, 1920, 16.5
N = int(DUR * FPS)
M = '/home/user/Prefeito-/eventos-cantores/media'
PUB = '/home/user/Prefeito-/gp-jatoba/public'
SC = '/tmp/claude-0/-home-user-Prefeito-/ac42eb31-907c-5fda-a80e-2d8e7e928e18/scratchpad/cordel'
os.makedirs(SC, exist_ok=True)
sess = new_session('isnet-general-use')
RNG = np.random.default_rng(7)

# ---------------- utilidades ----------------
def frames(src, t0, dur, fps=30, w=W, h=H, extra=''):
    vf = f'scale={w}:{h}:flags=lanczos' + (',' + extra if extra else '') + f',fps={fps}'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(dur), '-i', src, '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)

def mascara_sujeito(img):
    h, w = img.shape[:2]
    m = np.asarray(remove(Image.fromarray(img).resize((w // 2, h // 2)), session=sess, only_mask=True))
    return cv2.resize(m, (w, h)) > 128

def recorte(img, box, w, h):
    x0, y0, x1, y1 = box
    return cv2.resize(img[y0:y1, x0:x1], (w, h), interpolation=cv2.INTER_CUBIC)

def caixa_auto(img, asp, folga=1.15):
    m = mascara_sujeito(img)
    ys, xs = np.where(m)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    cw, ch = (x1 - x0) * folga, (y1 - y0) * folga
    if cw / ch < asp: cw = ch * asp
    else: ch = cw / asp
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    X0 = int(np.clip(cx - cw / 2, 0, img.shape[1] - cw)); Y0 = int(np.clip(cy - ch / 2, 0, img.shape[0] - ch))
    return (X0, Y0, int(X0 + cw), int(Y0 + ch))

def borda_roida(h, w, seed, larg=24):
    n = ruido(h, w, 14, seed)
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]).astype(np.float32)
    return (d > larg * (0.3 + 0.9 * n)).astype(np.float32)

def cola(base, chapa, x, y, cor=TINTA, op=0.96):
    h, w = chapa.shape
    X0, Y0, X1, Y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    if X1 <= X0 or Y1 <= Y0: return base
    m = chapa[Y0 - y:Y1 - y, X0 - x:X1 - x][..., None] * op
    base[Y0:Y1, X0:X1] = base[Y0:Y1, X0:X1] * (1 - m) + cor[None, None, :] * m
    return base

def gravura(img, seed, sujeito=True, **kw):
    sj = mascara_sujeito(img) if sujeito else np.zeros(img.shape[:2], bool)
    return xilo_cordel(img, sj, seed=seed, **kw)

def u8(m): return (np.clip(m, 0, 1) * 255).astype(np.uint8)
def f32(m): return m.astype(np.float32) / 255

PAPEIS = [papel(H + 20, W + 20, seed=s) for s in (1, 2, 3)]
KRAFT = [papel(H + 20, W + 20, seed=s) * np.array([0.93, 0.9, 0.86]) for s in (4, 5)]

def fundo(t, kraft=False, tremor=3):
    k = int(t * 12)
    P = (KRAFT if kraft else PAPEIS)[k % 2 if kraft else k % 3]
    r = np.random.default_rng(k)
    dx, dy = r.integers(0, tremor * 2 + 1, 2) if tremor else (tremor, tremor)
    return P[dy:dy + H, dx:dx + W].copy()

def reg(t, amp=3, seed=0):
    """deslocamento de registro, muda 12 vezes por segundo"""
    r = np.random.default_rng(int(t * 12) * 31 + seed)
    return int(r.integers(-amp, amp + 1)), int(r.integers(-amp, amp + 1))

# carimbos de texto (textura fixa por carimbo)
CARIMBOS = {}
def preparar(nome, txt, fonte, tam, larg_max=None, seed=0, rot=0.0, espac=0):
    m = texto_mascara(txt, fonte, tam, larg_max=larg_max, espac=espac)
    h, w = m.shape
    if rot:
        pad = int(abs(np.sin(np.deg2rad(rot))) * w / 2) + 4
        m = np.pad(m, ((pad, pad), (0, 0)))
        R = cv2.getRotationMatrix2D((w / 2, m.shape[0] / 2), rot, 1.0)
        m = cv2.warpAffine(m, R, (w, m.shape[0]))
    tex = tinta_irregular(m > 0.5, seed, falha=0.07, borda=1.0)
    # respingo do impacto (só nos primeiros quadros)
    rr = np.random.default_rng(seed + 9)
    sp = np.zeros_like(tex)
    for _ in range(int(m.size / 5000)):
        x, y = int(rr.integers(0, m.shape[1])), int(rr.integers(0, m.shape[0]))
        cv2.circle(sp, (x, y), int(rr.integers(1, 5)), 1.0, -1)
    halo = cv2.dilate((m > 0.5).astype(np.uint8), np.ones((25, 25), np.uint8)).astype(np.float32)
    CARIMBOS[nome] = (tex, sp * halo * (1 - (m > 0.5)))
    return tex.shape

def carimba(base, nome, x, y, cor, t, ts):
    """antecipação (1 quadro maior e leve), impacto (respingo), treme 2 quadros, assenta"""
    if t < ts: return base, (0, 0)
    tex, sp = CARIMBOS[nome]
    f = int(round((t - ts) * FPS))
    m = tex
    if f == 0:
        h, w = tex.shape
        big = cv2.resize(tex, (int(w * 1.07), int(h * 1.07)))
        x -= (big.shape[1] - w) // 2; y -= (big.shape[0] - h) // 2
        m = big
    base = cola(base, m, x, y, cor)
    if f <= 2:
        base = cola(base, sp if f > 0 else cv2.resize(sp, (m.shape[1], m.shape[0])), x, y, cor, op=0.9)
    else:
        base = cola(base, sp, x, y, cor, op=0.9)  # o respingo fica no papel
    sh = [(9, -5), (-6, 4), (3, -2)][f] if f <= 2 else (0, 0)
    return base, sh

def treme(img, sh):
    if sh == (0, 0): return img
    return np.roll(img, sh, axis=(0, 1))

# ---------------- batidas da trilha (música entra em 1,0 s) ----------------
B, P0 = 0.301859, 0.0232
SRC_A = 9.76  # 1,0–3,0 s
def batidas_entre(a, b, off_t, off_src):
    out = []
    k = int(np.ceil((off_src + (a - off_t) - P0) / B))
    while True:
        tt = off_t + (P0 + k * B - off_src)
        if tt > b: break
        if tt >= a: out.append(tt)
        k += 1
    return out
BAT = batidas_entre(3.5, 16.5, 3.5, 11.76)
def snap(t): return min(BAT, key=lambda b: abs(b - t))

# ---------------- preparar material ----------------
print('preparando material...', flush=True)
# 1,0–2,5 patas galopando (IT, trecho com poeira) – 18 quadros a 12 qps
pat_src = frames(f'{M}/animais/animal_6.mov', 7.9, 1.9, fps=12)[:18]
PATAS = []
for i, fr in enumerate(pat_src):
    img = recorte(fr, (0, 700, 760, 1330), 1000, 830)
    PATAS.append(u8(gravura(img, seed=100 + i, goiva=14) * borda_roida(830, 1000, seed=5)))
# 2,5–3,5 cabeça e olho (Cheetara) – 12 quadros, aproximando
cab_src = frames(f'{M}/animais/animal_1.mov', 8.6, 1.0, fps=12)[:12]
CAB = []
for i, fr in enumerate(cab_src):
    z = i / 11
    x0 = int(420 + 90 * z); y0 = int(300 + 90 * z); x1 = int(1080 - 10 * z); y1 = int(1160 - 60 * z)
    img = recorte(fr, (x0, y0, x1, y1), 1000, int(1000 * (y1 - y0) / (x1 - x0)))
    img = cv2.resize(img, (1000, 1300))
    CAB.append(u8(gravura(img, seed=200 + i, goiva=13) * borda_roida(1300, 1000, seed=6)))
# 3,5–5,5 vídeo real do mesmo plano: câmera lenta que acelera
real_lento = frames(f'{M}/animais/animal_1.mov', 9.6, 0.4, fps=30, extra='minterpolate=fps=90:mi_mode=mci')
real_rapido = frames(f'{M}/animais/animal_1.mov', 9.9, 2.2, fps=30)
# folhas das datas
FOLHAS = []
for i, (v, ts) in enumerate([(4, 29.0), (5, 9.4), (6, 16.4)]):
    fr = frames(f'{M}/animais/animal_{v}.mov', ts, 0.04)[0]
    bx = caixa_auto(fr, 300 / 330)
    img = recorte(fr, bx, 300, 330)
    FOLHAS.append(gravura(img, seed=300 + i, goiva=10, ceu_linhas=16) * borda_roida(330, 300, seed=70 + i, larg=10))
# 7,0–9,0 pista e torcida (vídeo limpo), gravura a 12 qps + vídeo real para a cor
pis = frames(f'{PUB}/video/torcida_a.mp4', 0.5, 2.0, fps=30)
PISTA = []
for i in range(12):
    fr = pis[min(len(pis) - 1, int(i * 30 / 12))]
    img = recorte(fr, (0, 600, 1080, 1540), 1000, 870)
    PISTA.append(u8(xilo(img, periodo=8, seed=400 + i, nivel=(0.15, 0.9)) * borda_roida(870, 1000, seed=8)))
# 6 competidores: uma gravura pequena de cada
SEIS = []
for i, (v, ts) in enumerate([(1, 17.0), (2, 17.5), (4, 5.2), (5, 9.4), (6, 16.4), (3, 7.5)]):
    fr = frames(f'{M}/animais/animal_{v}.mov', ts, 0.04)[0]
    bx = caixa_auto(fr, 1.0, folga=1.08)
    img = recorte(fr, bx, 280, 280)
    SEIS.append(gravura(img, seed=500 + i, goiva=9, ceu_linhas=14) * borda_roida(280, 280, seed=80 + i, larg=8))
# 300 metros: faixa da pista em gravura (chegada com poeira, vídeo limpo)
che = frames(f'{PUB}/video/chegada.mp4', 1.0, 1.0, fps=12)[:12]
FAIXA = []
for i, fr in enumerate(che):
    img = recorte(fr, (0, 380, 1080, 900), 1000, 480)
    FAIXA.append(u8(xilo_cordel(img, np.zeros(img.shape[:2], bool), seed=600 + i, ceu_linhas=18, solido=0.3, claro=0.7) * borda_roida(480, 1000, seed=9)))
# Cheetara real (12–13 s) e o quadro congelado
chee = frames(f'{M}/animais/animal_1.mov', 16.0, 1.0, fps=30)
CONG = chee[-1].copy()
cbox = caixa_auto(CONG, 900 / 620, folga=1.12)
cimg = recorte(CONG, cbox, 900, 620)
CAPA_GRAV = gravura(cimg, seed=700, goiva=14) * borda_roida(620, 900, seed=122, larg=14)
CAPA_MOL = np.zeros((660, 940), np.float32); CAPA_MOL[:20] = 1; CAPA_MOL[-20:] = 1; CAPA_MOL[:, :20] = 1; CAPA_MOL[:, -20:] = 1
CAPA_MOL = tinta_irregular(CAPA_MOL > 0.5, 123, falha=0.06, borda=1.5)
# ferraduras
FERR = []
for i, (x, y, s, rot) in enumerate([(150, 1350, 150, 12), (720, 1080, 140, -8), (210, 760, 145, 15), (760, 420, 150, -12)]):
    f = ferradura(s)
    R = cv2.getRotationMatrix2D((s / 2, s / 2), rot, 1.0)
    FERR.append((tinta_irregular(cv2.warpAffine(f, R, (s, s)) > 0.5, 40 + i, falha=0.07), x, y))

# textos
preparar('vi', 'VI GRANDE PRÊMIO', 'AlfaSlabOne', 118, larg_max=930, seed=1, rot=-1.5)
preparar('lagoa', 'LAGOA DO JATOBÁ', 'AlfaSlabOne', 122, larg_max=960, seed=2, rot=1.2)
preparar('dez', 'DEZEMBRO', 'AlfaSlabOne', 150, larg_max=900, seed=3, rot=-1, espac=6)
for i, n in enumerate(['25', '26', '27']):
    preparar(n, n, 'AlfaSlabOne', 230, larg_max=300, seed=10 + i)
preparar('quix', 'QUIXELÔ - CEARÁ', 'AlfaSlabOne', 112, larg_max=940, seed=4, rot=-1)
preparar('hip', 'Hipódromo Diassis Ferreira Lima', 'Bevan', 52, larg_max=900, seed=5, rot=0.8)
preparar('5', '5', 'AlfaSlabOne', 640, seed=6, rot=-3)
preparar('chaves', 'CHAVES', 'AlfaSlabOne', 150, larg_max=520, seed=7, rot=2)
preparar('6', '6', 'AlfaSlabOne', 420, seed=8, rot=2)
preparar('comp', 'COMPETIDORES', 'AlfaSlabOne', 118, larg_max=940, seed=9, rot=-1)
preparar('300', '300', 'AlfaSlabOne', 380, larg_max=960, seed=11, rot=-2)
preparar('metros', 'METROS', 'AlfaSlabOne', 160, larg_max=700, seed=12, rot=1.5)
preparar('chave', 'CHAVE', 'AlfaSlabOne', 84, seed=13)
preparar('01', '01', 'AlfaSlabOne', 84, seed=14)
preparar('nome', 'CHEETARA REASON WCP', 'AlfaSlabOne', 96, larg_max=940, seed=15)
INFO = [('Filiação:', 'Must Go Reason SA x Princess Kremlin H2C'), ('Representação:', 'Stud Canaã / Juju do Peixe / IP Ranch'), ('Treinador:', 'Ninha')]
info_layout = []
y = 1095 + 118 + 10
fnt = ImageFont.truetype(f'{FONTES}/Bevan.ttf', 36)
for j, (rt, val) in enumerate(INFO):
    preparar(f'r{j}', rt, 'Bevan', 36, seed=20 + j)
    xr = 70
    xv = xr + CARIMBOS[f'r{j}'][0].shape[1] + 2
    # quebra de linha
    linhas_, cur = [], ''
    for w_ in val.split(' '):
        tt = (cur + ' ' + w_).strip()
        if fnt.getlength(tt) > 1010 - (xv if not linhas_ else 70) and cur: linhas_.append(cur); cur = w_
        else: cur = tt
    linhas_.append(cur)
    items = [(f'r{j}', xr, y, BARRO)]
    for k, l in enumerate(linhas_):
        preparar(f'v{j}{k}', l, 'Bevan', 36, seed=30 + j * 5 + k)
        items.append((f'v{j}{k}', xv if k == 0 else 70, y, TINTA))
        y += CARIMBOS[f'v{j}{k}'][0].shape[0] - 6
    y += 10
    info_layout.append(items)
print('info termina em y =', y, flush=True)

# ---------------- eventos de som ----------------
SOM = []  # (t, tipo, ganho)
def som(t, tipo, g=1.0): SOM.append((round(t, 3), tipo, g))

# ---------------- cenas ----------------
FERR_T = [0.12, 0.37, 0.62, 0.87]
for t in FERR_T: som(t, 'casco', 1.0); som(t, 'madeira', 0.5)
som(1.0, 'madeira', 1.0)
T_CAB = 2.5; som(2.42, 'papel', 0.9)
T_IMP = 3.5; som(T_IMP, 'impacto', 1.0)
T_VI, T_LAGOA = snap(3.72), snap(4.05)
T_COBRE = 5.38
T_F = [snap(5.6), snap(6.0), snap(6.45)]
T_DEZ = snap(6.8)
T_PIS = 7.0
T_QUIX, T_HIP = snap(7.25), snap(7.7)
T_COR = 8.0
T_5, T_6, T_300 = snap(9.0), snap(10.0), snap(11.0)
T_CHE = 12.0
T_CONG = 13.0
T_CAPA = [T_CONG + 0.45, T_CONG + 0.7, T_CONG + 0.95, T_CONG + 1.12, T_CONG + 1.29]
for t in [T_VI, T_LAGOA, T_DEZ, T_QUIX, T_HIP, T_5, T_6, T_300, T_CAPA[0], T_CAPA[1], T_CAPA[2], T_CAPA[3], T_CAPA[4]]: som(t, 'madeira', 1.0)
for t in T_F: som(t, 'tapa', 1.0)
for t in [T_COBRE, T_PIS - 0.05, T_CHE - 0.05, T_CONG + 0.1]: som(t, 'papel', 0.8)
for t in [1.0 + k / 12 * 3 for k in range(6)]: som(t, 'casco', 0.7)  # galope sob as patas

# rasgo do papel (3,5 s)
xs = np.arange(W)
BORDA_RASGO = 760 + 40 * np.sin(xs / 37) + 26 * np.sin(xs / 11 + 2) + 60 * (ruido(1, W, 30, 4)[0] - 0.5)
YY = np.arange(H)[:, None].astype(np.float32)

def video_real_impacto(t):
    dt = t - T_IMP
    if dt < 0.8:  # câmera lenta (0,35x) a partir do último quadro da gravura
        i = min(len(real_lento) - 1, int(dt * 90 * 0.35))
        fr = real_lento[i]
    else:  # acelera (1,6x)
        i = min(len(real_rapido) - 1, int((dt - 0.8) * 30 * 1.6))
        fr = real_rapido[i]
    big = cv2.resize(fr, (int(W * 1.15), int(H * 1.15))).astype(np.float32)
    can = np.zeros((H, W, 3), np.float32)
    ox, top = 160, 420
    can[top:] = big[:H - top, ox:ox + W]
    return np.clip((can - 128) * 1.08 + 128 + np.array([8, 2, -6]), 0, 255)

def chips(q, t, t0, n, seed, area):
    """lascas de tinta e madeira voando (animadas a 12 qps, com gravidade)"""
    dt = (int(t * 12) - int(t0 * 12)) / 12
    if dt < 0: return q
    r = np.random.default_rng(seed)
    x0, y0, x1, y1 = area
    for k in range(n):
        px, py = r.uniform(x0, x1), r.uniform(y0, y1)
        vx, vy = r.uniform(-500, 500), r.uniform(-900, -300)
        x = px + vx * dt; y = py + vy * dt + 1600 * dt * dt
        if not (0 <= x < W and 0 <= y < H) or dt > 1.2: continue
        s = r.uniform(6, 22)
        a = r.uniform(0, 6.28) + dt * r.uniform(-8, 8)
        pts = np.array([[x + np.cos(a) * s, y + np.sin(a) * s], [x + np.cos(a + 2.3) * s * 0.6, y + np.sin(a + 2.3) * s * 0.6], [x + np.cos(a + 4.0) * s * 0.8, y + np.sin(a + 4.0) * s * 0.8]], np.int32)
        mm = np.zeros((H, W), np.float32)
        cv2.fillPoly(mm, [pts], 1.0)
        q = q * (1 - mm[..., None]) + (BARRO if k % 3 else TINTA)[None, None, :] * mm[..., None]
    return q

def folha(i, t, ts):
    """folheto: antecipação (vem grande e girando), batida, assenta"""
    fw, fh = 350, 640
    fol = papel(fh, fw, seed=50 + i) * 1.02
    fol = cola(fol, FOLHAS[i], 25, 30)
    tex = CARIMBOS[['25', '26', '27'][i]][0]
    fol = cola(fol, tex, (fw - tex.shape[1]) // 2, 380, BARRO if i == 1 else TINTA)
    f = (t - ts) * FPS
    rot0 = [-6, 3, -2][i]
    if f < 0:
        k = min(1, -f / 4)
        sc, rot, dy = 1 + 0.35 * k, rot0 + 18 * k, -220 * k
    elif f < 3:
        sc, rot, dy = [0.97, 1.015, 1.0][int(f)], rot0 + [-1.5, 0.8, 0][int(f)], 0
    else:
        sc, rot, dy = 1, rot0, 0
    return fol, sc, rot, dy

def cola_folha(q, fol, cx, cy, sc, rot):
    fh, fw = fol.shape[:2]
    pad = 120
    big = np.zeros((fh + pad * 2, fw + pad * 2, 3), np.float32); al = np.zeros(big.shape[:2], np.float32)
    big[pad:pad + fh, pad:pad + fw] = fol; al[pad:pad + fh, pad:pad + fw] = 1
    R = cv2.getRotationMatrix2D(((fw + 2 * pad) / 2, (fh + 2 * pad) / 2), rot, sc)
    big = cv2.warpAffine(big, R, big.shape[1::-1]); al = cv2.warpAffine(al, R, al.shape[::-1])
    sh = cv2.GaussianBlur(np.roll(al, (16, 12), (0, 1)), (0, 0), 12) * 0.45
    x, y = int(cx - big.shape[1] / 2), int(cy - big.shape[0] / 2)
    X0, Y0, X1, Y1 = max(0, x), max(0, y), min(W, x + big.shape[1]), min(H, y + big.shape[0])
    a = al[Y0 - y:Y1 - y, X0 - x:X1 - x][..., None]; s_ = sh[Y0 - y:Y1 - y, X0 - x:X1 - x][..., None]
    b = big[Y0 - y:Y1 - y, X0 - x:X1 - x]
    reg_ = q[Y0:Y1, X0:X1] * (1 - s_)
    q[Y0:Y1, X0:X1] = reg_ * (1 - a) + b * a
    return q

def mancha_cor(t, t0, seeds):
    """máscara de tinta colorida se espalhando (bolhas que crescem com borda irregular)"""
    dt = t - t0
    if dt <= 0: return None
    m = np.zeros((870, 1000), np.float32)
    for (x, y, v) in seeds:
        r = v * dt ** 0.8
        cv2.circle(m, (x, y), int(r), 1.0, -1)
    n = ruido(870, 1000, 20, 3)
    m = cv2.GaussianBlur(m, (0, 0), 18)
    return (m + (n - 0.5) * 0.5 > 0.5).astype(np.float32)

COR_SEEDS = [(300, 420, 700), (720, 300, 600), (520, 700, 650), (850, 650, 500)]

def quadro(fi):
    t = fi / FPS
    sh = (0, 0)
    # ---------- 0,0–1,0: papel e ferraduras ----------
    if t < 1.0:
        q = fundo(t)
        for k, (f, x, y) in enumerate(FERR):
            ts = FERR_T[k]
            if t >= ts:
                ff = int((t - ts) * FPS)
                ox, oy = ([(6, -4), (-4, 3), (2, -1)][ff] if ff <= 2 else (0, 0))
                q = cola(q, f, x + ox, y + oy, BARRO if k % 2 else TINTA)
                if ff <= 2: sh = (-ox, oy)
        return treme(q, sh)
    # ---------- 1,0–2,5: patas galopando ----------
    if t < T_CAB:
        q = fundo(t)
        for k, (f, x, y) in enumerate(FERR):
            q = cola(q, f, x, y, BARRO if k % 2 else TINTA, op=0.55)
        k = min(17, int((t - 1.0) * 12))
        dx, dy = reg(t, 3)
        ch = f32(PATAS[k])
        ff = int((t - 1.0) * FPS)
        if ff == 0:
            ch2 = cv2.resize(ch, (1060, 880)); q = cola(q, ch2, 10 + dx, 520 + dy)
        else:
            q = cola(q, ch, 40 + dx, 545 + dy)
        if ff <= 2: sh = [(8, -5), (-5, 3), (2, -1)][ff]
        for c0 in [1.0, 1.25, 1.5, 1.75, 2.0, 2.25]:
            q = chips(q, t, c0, 6, int(c0 * 100), (120, 1250, 960, 1380))
        return treme(q, sh)
    # ---------- 2,5–3,5: olho e cabeça ----------
    if t < T_IMP:
        q = fundo(t)
        k = min(11, int((t - T_CAB) * 12))
        dx, dy = reg(t, 3)
        ff = (t - T_CAB) * FPS
        y = 320 + dy + (int(max(0, 3 - ff) * 260) if ff < 3 else 0)  # folha entra de baixo (papel virando)
        q = cola(q, f32(CAB[k]), 40 + dx, y)
        return q
    # ---------- 3,5–5,5: impacto, papel rasga e revela o real ----------
    if t < T_COBRE:
        dt = t - T_IMP
        real = video_real_impacto(t)
        p = fundo(t, tremor=1)
        ff = int(dt * FPS)
        # a parte de baixo do papel (com a gravura) cai e sai em ~6 quadros
        abre = min(1.0, ff / 6)
        queda = (abre ** 2) * 1400
        pap_top = (YY < BORDA_RASGO[None, :]).astype(np.float32)
        q = real * (1 - pap_top[..., None]) + p * pap_top[..., None]
        if abre < 1:
            baixo = fundo(T_IMP - 0.01)
            baixo = cola(baixo, f32(CAB[11]), 40, 320)
            mb = (YY >= BORDA_RASGO[None, :]).astype(np.float32)
            mb = np.roll(mb, int(queda), axis=0); bb = np.roll(baixo, int(queda), axis=0)
            if queda > 0: mb[:int(queda)] = 0
            q = q * (1 - mb[..., None]) + bb * mb[..., None]
        fib = ((YY >= BORDA_RASGO[None, :]) & (YY < BORDA_RASGO[None, :] + 14 * ruido(H, W, 3, 8))).astype(np.float32)
        q = q * (1 - fib[..., None] * 0.85) + np.array([245, 236, 216]) * fib[..., None] * 0.85
        if ff <= 2: sh = [(14, -8), (-9, 6), (4, -2)][ff]
        q, s1 = carimba(q, 'vi', (W - CARIMBOS['vi'][0].shape[1]) // 2, 330, TINTA, t, T_VI)
        q, s2 = carimba(q, 'lagoa', (W - CARIMBOS['lagoa'][0].shape[1]) // 2 + 8, 330 + CARIMBOS['vi'][0].shape[0] + 6, BARRO, t, T_LAGOA)
        if s1 != (0, 0): sh = s1
        if s2 != (0, 0): sh = s2
        return treme(q, sh)
    # ---------- 5,4–7,0: o papel cobre e as três folhas batem ----------
    if t < T_PIS:
        dt = t - T_COBRE
        q = fundo(t, kraft=True)
        if dt < 0.2:  # papel desce cobrindo o vídeo (nasce do pedaço de cima)
            real = video_real_impacto(t)
            desce = (dt / 0.2) ** 2
            lim = BORDA_RASGO + desce * 1300
            m = (YY < lim[None, :]).astype(np.float32)
            q = real * (1 - m[..., None]) + q * m[..., None]
        for i, ts in enumerate(T_F):
            if t >= ts - 4 / FPS:
                fol, sc, rot, dyy = folha(i, t, ts)
                q = cola_folha(q, fol, [190, 540, 890][i], [770, 720, 790][i] + dyy, sc, rot)
                ff = int((t - ts) * FPS)
                if 0 <= ff <= 2: sh = [(10, -6), (-6, 4), (3, -2)][ff]
        q, s = carimba(q, 'dez', (W - CARIMBOS['dez'][0].shape[1]) // 2, 1290, BARRO, t, T_DEZ)
        if s != (0, 0): sh = s
        return treme(q, sh)
    # ---------- 7,0–9,0: pista em gravura, a cor real se espalha como tinta ----------
    if t < T_5:
        dt = t - T_PIS
        q = fundo(t)
        k = min(11, int(dt * 12))
        dx, dy = reg(t, 3)
        ff = int(dt * FPS)
        y0 = 660
        if ff < 4:  # folha nova escorrega por cima (papel virando)
            q2 = fundo(T_PIS - 0.05, kraft=True)
            cut = int(W * (1 - ff / 4))
            q[:, :cut] = q2[:, W - cut:] if cut > 0 else q[:, :cut]
        ch = f32(PISTA[k])
        q = cola(q, ch, 40 + dx, y0 + dy)
        mc = mancha_cor(t, T_COR, COR_SEEDS)
        if mc is not None:
            fr = pis[min(len(pis) - 1, int(dt * 30))]
            img = recorte(fr, (0, 600, 1080, 1540), 1000, 870).astype(np.float32)
            img = np.clip((img - 128) * 1.06 + 128, 0, 255)
            mm = mc * borda_roida(870, 1000, seed=8)
            reg_ = q[y0 + dy:y0 + dy + 870, 40 + dx:40 + dx + 1000]
            reg_[:] = reg_ * (1 - mm[..., None]) + img * mm[..., None]
            # contorno da tinta ainda preto por cima, sumindo
            q = cola(q, ch * (1 - mc) + ch * mc * max(0, 1 - (t - T_COR) * 1.5), 40 + dx, y0 + dy)
        q, s1 = carimba(q, 'quix', (W - CARIMBOS['quix'][0].shape[1]) // 2, 330, TINTA, t, T_QUIX)
        q, s2 = carimba(q, 'hip', (W - CARIMBOS['hip'][0].shape[1]) // 2, 330 + CARIMBOS['quix'][0].shape[0] + 14, BARRO, t, T_HIP)
        sh = s1 if s1 != (0, 0) else s2
        return treme(q, sh)
    # ---------- 9,0–12,0: três batidas, três composições ----------
    if t < T_CHE:
        if t < T_6:
            q = fundo(t)
            q, sh = carimba(q, '5', 110, 300, BARRO, t, T_5)
            q, s2 = carimba(q, 'chaves', 470, 560, TINTA, t, T_5 + 0.2)
            if s2 != (0, 0): sh = s2
            for i in range(5):
                ts = T_5 + 0.3 + i * 0.12
                if t >= ts:
                    f, _, _ = FERR[i % 4]
                    ff = int((t - ts) * FPS)
                    oy = [-8, 4, -2][ff] if ff <= 2 else 0
                    q = cola(q, f, 90 + i * 185, 1180 + (i % 2) * 70 + oy, TINTA if i % 2 == 0 else BARRO)
        elif t < T_300:
            q = fundo(t, kraft=True)
            q, sh = carimba(q, '6', (W - CARIMBOS['6'][0].shape[1]) // 2, 280, TINTA, t, T_6)
            q, s2 = carimba(q, 'comp', (W - CARIMBOS['comp'][0].shape[1]) // 2, 720, BARRO, t, T_6 + 0.15)
            if s2 != (0, 0): sh = s2
            for i in range(6):
                ts = T_6 + 0.25 + i * 0.07
                if t >= ts:
                    x = 70 + (i % 3) * 320; y = 900 + (i // 3) * 310
                    dx, dy = reg(t, 2, i)
                    q = cola(q, SEIS[i], x + dx, y + dy)
        else:
            q = fundo(t)
            q, sh = carimba(q, '300', (W - CARIMBOS['300'][0].shape[1]) // 2, 360, TINTA, t, T_300)
            q, s2 = carimba(q, 'metros', (W - CARIMBOS['metros'][0].shape[1]) // 2, 740, BARRO, t, T_300 + 0.18)
            if s2 != (0, 0): sh = s2
            k = int((t - T_300) * 12) % 18
            dx, dy = reg(t, 3)
            # pista: a gravura das patas atravessa a faixa
            fx = int(-500 + (t - T_300) * 1300)
            small = cv2.resize(f32(PATAS[k]), (500, 415))
            q = cola(q, small, fx + dx, 1010 + dy)
            linha = np.zeros((22, W), np.float32); linha[:] = 1
            q = cola(q, tinta_irregular(linha > 0.5, int(t * 12)), 0, 1440)
        # cada composição chega como folha nova batida
        return treme(q, sh)
    # ---------- 12,0–13,0: Cheetara real ----------
    if t < T_CONG:
        dt = t - T_CHE
        fr = chee[min(len(chee) - 1, int(dt * 30))].astype(np.float32)
        q = np.clip((fr - 128) * 1.06 + 128 + np.array([6, 2, -4]), 0, 255)
        ff = int(dt * FPS)
        if ff < 5:  # papel rasga na diagonal e abre
            p = fundo(T_CHE - 0.03)
            p = cola(p, CARIMBOS['300'][0], (W - CARIMBOS['300'][0].shape[1]) // 2, 360)
            XX = np.arange(W)[None, :]
            lin = YY * 0.55 + XX + 40 * np.sin(YY / 23 + XX / 31)
            meio = 1300
            ab = (ff / 4) ** 1.5 * 1400
            m = ((lin < meio - ab) | (lin > meio + ab)).astype(np.float32)
            q = q * (1 - m[..., None]) + p * m[..., None]
        return q
    # ---------- 13,0–16,5: congela e vira capa de cordel ----------
    dt = t - T_CONG
    q = fundo(t, tremor=1)
    real = np.clip((CONG.astype(np.float32) - 128) * 1.06 + 128 + np.array([6, 2, -4]), 0, 255)
    janela = recorte(real.astype(np.uint8), cbox, 900, 620).astype(np.float32)
    if dt < 0.3:  # o quadro congelado encolhe até a janela (antecipação: cresce 1 quadro)
        k = min(1, dt / 0.3)
        k = 1 - (1 - k) ** 3
        sc = (1.03 if dt < 1 / FPS else 1.0)
        x0, y0 = int(0 + 90 * k), int(0 + 430 * k)
        w_ = int(W * sc - (W * sc - 900) * k); h_ = int(H * sc - (H * sc - 620) * k)
        if k < 1:
            im = cv2.resize(real, (w_, h_))
            X1, Y1 = min(W, x0 + im.shape[1]), min(H, y0 + im.shape[0])
            q[y0:Y1, x0:X1] = im[:Y1 - y0, :X1 - x0]
            return q
    # moldura entalhada + janela: real vira gravura com a tinta se espalhando
    q = cola(q, CAPA_MOL, 70, 410)
    conv = min(1.0, max(0.0, (dt - 0.3) / 0.25))
    reg_ = q[430:1050, 90:990]
    if conv < 1:
        n = ruido(620, 900, 30, 5)
        mm = (n < conv * 1.1).astype(np.float32)[..., None]
        reg_[:] = janela * (1 - mm) + reg_ * mm
    q = cola(q, CAPA_GRAV * (1 if conv >= 1 else (ruido(620, 900, 30, 5) < conv * 1.1)), 90, 430)
    wc = CARIMBOS['chave'][0].shape[1]; w1 = CARIMBOS['01'][0].shape[1]
    x0 = (W - (wc + 20 + w1)) // 2
    q, s1 = carimba(q, 'chave', x0, 300, BARRO, t, T_CAPA[0])
    q, s2 = carimba(q, '01', x0 + wc + 20, 300, OURO, t, T_CAPA[0])
    q, s3 = carimba(q, 'nome', (W - CARIMBOS['nome'][0].shape[1]) // 2, 1095, TINTA, t, T_CAPA[1])
    for j, items in enumerate(info_layout):
        for (nm, x, y, cor) in items:
            q, s = carimba(q, nm, x, y, cor, t, T_CAPA[2 + j])
            if s != (0, 0): sh = s
    for s in (s1, s3):
        if s != (0, 0): sh = s
    return treme(q, sh)

# ---------------- render ----------------
out = f'{SC}/video_mudo.mp4'
pp = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
QUADROS = [int(x) for x in os.environ.get('SO', '').split(',') if x]
for fi in (QUADROS or range(N)):
    img = np.clip(quadro(fi), 0, 255).astype(np.uint8)
    if QUADROS:
        Image.fromarray(img).save(f'{SC}/q_{fi:03d}.jpg', quality=90)
    else:
        pp.stdin.write(img.tobytes())
    if fi % 30 == 0: print('quadro', fi, flush=True)
pp.stdin.close(); pp.wait()
json.dump(dict(som=SOM, musica=dict(a=[1.0, 3.0, SRC_A], b=[3.5, DUR, 11.76])), open(f'{SC}/som.json', 'w'))
print('ok', flush=True)
