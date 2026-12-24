# Xilogravura de cordel a partir de quadros reais (sem IA): traço entalhado, 2 tons, falhas de tinta, papel cru
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

PAPEL = np.array([233, 219, 191], np.float32)
TINTA = np.array([27, 21, 17], np.float32)
BARRO = np.array([163, 59, 32], np.float32)
OURO = np.array([201, 150, 47], np.float32)
FONTES = '/tmp/claude-0/-home-user-Prefeito-/ac42eb31-907c-5fda-a80e-2d8e7e928e18/scratchpad/fontes'


def ruido(h, w, escala, seed):
    r = np.random.default_rng(seed)
    n = r.random((max(2, h // escala), max(2, w // escala))).astype(np.float32)
    return cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC)


def papel(h, w, seed=1):
    """papel cru: fibras, manchas e bordas mais escuras"""
    n = 0.55 * ruido(h, w, 3, seed) + 0.3 * ruido(h, w, 40, seed + 1) + 0.15 * ruido(h, w, 220, seed + 2)
    fib = cv2.GaussianBlur(np.random.default_rng(seed + 3).random((h, w)).astype(np.float32), (0, 0), sigmaX=6, sigmaY=0.6)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    vin = 1 - 0.10 * (((xx / w - 0.5) ** 2 + (yy / h - 0.5) ** 2) * 3)
    f = (0.93 + 0.07 * n + 0.05 * (fib - fib.mean()) / (fib.std() + 1e-6) * 0.3) * vin
    return np.clip(PAPEL[None, None, :] * f[..., None], 0, 255)


def tinta_irregular(m, seed, falha=0.05, borda=1.2):
    """bordas roídas + falhas de tinta (pontos e manchas sem tinta) + veio de madeira"""
    h, w = m.shape
    r = np.random.default_rng(seed)
    m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), borda)
    m = (m + (r.random((h, w)).astype(np.float32) - 0.5) * 0.35) > 0.5
    veio = cv2.GaussianBlur(r.random((h, w)).astype(np.float32), (0, 0), sigmaX=40, sigmaY=1.2)
    veio = (veio - veio.mean()) / (veio.std() + 1e-6)
    manchas = ruido(h, w, 60, seed + 7)
    pontos = r.random((h, w)) < falha * 0.25
    sem = (veio > 2.0) | (manchas > 1 - falha) & (r.random((h, w)) < 0.55) | pontos
    out = m & ~sem
    return out.astype(np.float32)


def xilo(rgb, periodo=9.0, angulo=-28, nivel=(0.18, 0.86), contorno=2, seed=0, gamma=1.0):
    """retorna máscara de tinta (1 = tinta) do tamanho da imagem"""
    h, w = rgb.shape[:2]
    g = cv2.cvtColor(rgb.astype(np.uint8), cv2.COLOR_RGB2GRAY)
    g = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(8, 8)).apply(g)
    g = cv2.bilateralFilter(g, 9, 40, 9).astype(np.float32) / 255.0
    g = np.clip((g - nivel[0]) / (nivel[1] - nivel[0]), 0, 1) ** gamma
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    a = np.deg2rad(angulo)
    # goiva: linhas com ondulação de mão, espessura pelo tom
    u = xx * np.cos(a) + yy * np.sin(a) + 5 * np.sin(yy / 53 + xx / 97) + 18 * (ruido(h, w, 90, seed + 11) - 0.5)
    s = 0.5 + 0.5 * np.cos(2 * np.pi * u / periodo)
    hach = g < s * 0.9 + 0.05
    # segunda direção só nas sombras
    u2 = xx * np.cos(a + 1.2) + yy * np.sin(a + 1.2) + 4 * np.sin(xx / 61)
    s2 = 0.5 + 0.5 * np.cos(2 * np.pi * u2 / (periodo * 1.15))
    hach |= (g < 0.33) & (s2 > 0.35)
    hach |= g < 0.1
    hach &= g < 0.94
    # contornos entalhados
    e = cv2.Canny((cv2.GaussianBlur(g, (0, 0), 2.2) * 255).astype(np.uint8), 30, 80)
    e = cv2.dilate(e, np.ones((contorno, contorno), np.uint8)) > 0
    m = hach | e
    return tinta_irregular(m, seed + 3)


def imprime(base, mascara, cor, desloc=(0, 0), op=0.95):
    """imprime uma chapa (máscara 0..1) sobre o papel, com deslocamento de registro"""
    m = np.roll(mascara, desloc, axis=(0, 1))[..., None] * op
    return base * (1 - m) + cor[None, None, :] * m


def texto_mascara(txt, fonte, tam, larg_max=None, espac=0):
    f = ImageFont.truetype(f'{FONTES}/{fonte}.ttf', tam)
    bb = f.getbbox(txt)
    w = bb[2] - bb[0] + espac * len(txt) + 20
    h = bb[3] - bb[1] + 30
    im = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(im)
    x = 10 - bb[0]
    for ch in txt:
        d.text((x, 12 - bb[1]), ch, font=f, fill=255)
        x += f.getlength(ch) + espac
    m = np.asarray(im).astype(np.float32) / 255
    if larg_max and m.shape[1] > larg_max:
        k = larg_max / m.shape[1]
        m = cv2.resize(m, (larg_max, max(1, int(m.shape[0] * k))), interpolation=cv2.INTER_AREA)
    return m


def carimbo(base, m, x, y, cor, seed=0, rot=0.0, tinta=True, borrifo=True):
    """texto carimbado: borda roída, falhas, leve rotação e respingos de tinta"""
    h, w = m.shape
    if rot:
        M = cv2.getRotationMatrix2D((w / 2, h / 2), rot, 1.0)
        m = cv2.warpAffine(m, M, (w, h))
    if tinta:
        m = tinta_irregular(m > 0.5, seed, falha=0.08, borda=1.0)
    if borrifo:
        r = np.random.default_rng(seed + 5)
        b = np.zeros_like(m)
        for _ in range(int(w * h / 9000)):
            cx, cy = r.integers(0, w), r.integers(0, h)
            if r.random() < 0.6:
                cy = r.choice([r.integers(0, max(1, h // 6)), r.integers(h - max(1, h // 6), h)])
            cv2.circle(b, (int(cx), int(cy)), int(r.integers(1, 4)), 1.0, -1)
        m = np.maximum(m, b * (r.random(m.shape) < 0.9))
    H, W = base.shape[:2]
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0:
        return base
    mm = m[y0 - y:y1 - y, x0 - x:x1 - x][..., None]
    base[y0:y1, x0:x1] = base[y0:y1, x0:x1] * (1 - mm) + cor[None, None, :] * mm
    return base


def ferradura(tam, seed=0):
    """carimbo de ferradura (forma geométrica simples, não é IA): U grosso aberto embaixo, com cravos"""
    m = np.zeros((tam, tam), np.float32)
    c = (tam // 2, int(tam * 0.46))
    R, t = int(tam * 0.42), int(tam * 0.17)
    cv2.ellipse(m, c, (R, int(R * 1.08)), 0, 165, 375, 1.0, t)
    for a in [190, 215, 245, 295, 325, 350]:
        ang = np.deg2rad(a)
        x = c[0] + np.cos(ang) * R
        y = c[1] + np.sin(ang) * R * 1.08
        cv2.rectangle(m, (int(x - t * 0.12), int(y - t * 0.18)), (int(x + t * 0.12), int(y + t * 0.18)), 0, -1)
    # pontas (talões) um pouco mais grossas
    for sx in (-1, 1):
        ang = np.deg2rad(165 if sx < 0 else 15)
        x = c[0] + np.cos(ang) * R; y = c[1] + np.sin(ang) * R * 1.08
        cv2.circle(m, (int(x), int(y)), int(t * 0.55), 1.0, -1)
    return m


def xilo_cordel(rgb, sujeito, seed=0, goiva=16, ceu_linhas=30, solido=0.30, claro=0.68):
    """estilo cordel: sujeito em massa preta com entalhes brancos; fundo em papel com poucos traços"""
    h, w = rgb.shape[:2]
    r = np.random.default_rng(seed)
    g = cv2.cvtColor(rgb.astype(np.uint8), cv2.COLOR_RGB2GRAY)
    small = cv2.resize(g, (w // 3, h // 3), interpolation=cv2.INTER_AREA)
    for _ in range(3):
        small = cv2.bilateralFilter(small, 9, 60, 9)
    small = cv2.medianBlur(small, 5)
    gs = cv2.resize(small, (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    gs = cv2.createCLAHE(2.0, (6, 6)).apply((gs * 255).astype(np.uint8)).astype(np.float32) / 255
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    sj = cv2.GaussianBlur(sujeito.astype(np.float32), (0, 0), 2) > 0.5
    # ----- sujeito: preto com entalhes brancos -----
    ed = cv2.Canny((gs * 255).astype(np.uint8), 25, 60)
    ed = cv2.dilate(ed, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) > 0
    # brilhos do corpo viram goivadas: linhas brancas que seguem a direção do brilho
    ang = np.deg2rad(-35)
    u = xx * np.cos(ang) + yy * np.sin(ang) + 6 * np.sin(yy / 37) + 25 * (ruido(h, w, 120, seed + 1) - 0.5)
    lin = (0.5 + 0.5 * np.cos(2 * np.pi * u / goiva))
    loc = gs - cv2.GaussianBlur(gs, (0, 0), 25)  # brilho local
    g2 = cv2.GaussianBlur(g.astype(np.float32) / 255, (0, 0), 1.6)
    ed2 = cv2.Canny((g2 * 255).astype(np.uint8), 14, 40)
    ed2 = cv2.dilate(ed2, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))) > 0
    branco_sj = (ed & (loc > -0.02)) | (ed2 & (loc > 0.0)) | ((loc > 0.035) & (lin > 0.5)) | (gs > 0.78) & (lin > 0.3)
    tinta_sj = sj & ~branco_sj
    # contorno de fora mais grosso
    borda = cv2.dilate(sj.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0
    tinta_sj |= borda & ~sj
    # ----- fundo: papel, escuros chapados, médios com poucas linhas -----
    u2 = yy + 7 * np.sin(xx / 70 + yy / 200) + 10 * (ruido(h, w, 150, seed + 2) - 0.5)
    lin2 = 0.5 + 0.5 * np.cos(2 * np.pi * u2 / ceu_linhas)
    med = (gs < claro) & (gs >= solido)
    esp = (gs - solido) / (claro - solido)
    tinta_bg = (gs < solido) | (med & (lin2 > 0.35 + 0.6 * esp))
    edb = cv2.Canny((gs * 255).astype(np.uint8), 40, 110)
    edb = cv2.dilate(edb, np.ones((3, 3), np.uint8)) > 0
    tinta_bg |= edb
    tinta_bg &= ~borda
    m = tinta_sj | tinta_bg
    # tinta irregular, sem as faixas de veio fortes
    mm = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.3)
    mm = (mm + (r.random((h, w)).astype(np.float32) - 0.5) * 0.3) > 0.5
    manchas = ruido(h, w, 22, seed + 7)
    fal = (manchas > 0.988) & (r.random((h, w)) < 0.5) | (r.random((h, w)) < 0.004)
    veio = cv2.GaussianBlur(r.random((h, w)).astype(np.float32), (0, 0), sigmaX=30, sigmaY=1.5)
    veio = (veio - veio.mean()) / (veio.std() + 1e-6)
    fal |= (veio > 2.9) & (r.random((h, w)) < 0.7)
    return (mm & ~fal).astype(np.float32)
