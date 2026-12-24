# Mapa vetorial liso (azul-escuro): só estradas e água, a partir do OpenStreetMap; rótulos removidos
import json, numpy as np, cv2
from PIL import Image
SC = '/tmp/claude-0/-home-user-Prefeito-/ac42eb31-907c-5fda-a80e-2d8e7e928e18/scratchpad/osm'
OUT = '/home/user/Prefeito-/gp-jatoba/public/map5'
a = np.asarray(Image.open(f'{SC}/mosaic.png').convert('RGB')).astype(np.int16)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
mx, mn = a.max(-1), a.min(-1)
agua = (np.abs(r - 170) < 14) & (np.abs(g - 211) < 14) & (np.abs(b - 223) < 14)
riacho = (b - r > 22) & (b > 170) & ~agua
principal = (r > 225) & (g > 225) & (r - b > 30) & (b < 225) | ((r > 240) & (g > 190) & (g < 225) & (b < 190))
menor = (mn >= 246)
trilha = (mx - mn < 10) & (mx > 196) & (mx < 228)
def limpa(m, area=60, alonga=True):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8)
    keep = np.zeros(n, bool)
    for i in range(1, n):
        x, y, w, h, A = st[i]
        if A < area: continue
        if alonga and max(w, h) < 45 and A / (w * h) > 0.25: continue  # placas, halos de texto
        keep[i] = True
    return keep[lab]
agua = limpa(agua, 40, False)
agua = cv2.morphologyEx(agua.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0  # tampa o texto em cima da água
riacho = limpa(riacho, 30)
principal = limpa(principal, 80)
menor = limpa(menor, 50)
trilha = limpa(trilha, 80)
def up(m, k=2, s=0.9):
    m = cv2.resize(m.astype(np.float32), None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)
    return cv2.GaussianBlur(m, (0, 0), s)
k = 2
cores = dict(fundo=(9, 16, 32), trilha=(19, 30, 52), menor=(30, 46, 76), riacho=(22, 48, 88), agua=(17, 43, 82), principal=(70, 92, 134))
H, W = agua.shape
img = np.zeros((H * k, W * k, 3), np.float32) + cores['fundo']
for nome, m in [('trilha', trilha), ('riacho', riacho), ('menor', menor), ('agua', agua), ('principal', principal)]:
    al = np.clip((up(m, k) - 0.3) / 0.4, 0, 1)[..., None]
    img = img * (1 - al) + np.array(cores[nome]) * al
# leve textura e vinheta para não parecer chapado digital
rng = np.random.default_rng(1)
img += rng.normal(0, 1.6, img.shape[:2])[..., None]
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(f'{OUT}/mapa.jpg', quality=92)
I = json.load(open(f'{SC}/info.json'))
m = json.load(open('/home/user/Prefeito-/gp-jatoba/src/map.json'))
ox, oy = I['tx0'] * 256, I['ty0'] * 256
cv = lambda p: [round((p[0] / 8 - ox) * k, 1), round((p[1] / 8 - oy) * k, 1)]
json.dump(dict(w=W * k, h=H * k, cidade=cv(m['cidade']), hipodromo=cv(m['hipodromo']), rota=[cv(p) for p in m['route']]), open('/home/user/Prefeito-/gp-jatoba/src/mapa5.json', 'w'))
print(W * k, H * k, cv(m['cidade']), cv(m['hipodromo']))
