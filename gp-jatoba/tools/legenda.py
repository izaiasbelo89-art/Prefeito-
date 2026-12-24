# Agrupa as palavras da narração em linhas curtas de legenda, com a grafia certa
import json, sys
NOVA = 'nova' in sys.argv
D = 0.45  # a narração nova entra 0,45 s depois do início do vídeo
if NOVA:
    # seções da narração nova (início no tempo do vídeo) para quebrar linha entre elas
    SECS = [0, 4.1, 10.1, 14.4, 17.85, 19.8, 20.9, 22.1, 24.05, 24.6, 25.6, 29.3, 31.1, 33.9, 36.3, 38.7, 44.8, 49.9, 51.8, 55.1, 57.8, 60.0, 61.6, 99]
    raw = json.load(open('tools/narracao2_palavras.json'))
    P = []
    T6 = json.load(open('src/tempo6.json'))
    def mapa(r):
        d = D
        for c, x in T6['cortes']:
            if r + 0.05 >= c: d = x
        return d
    SECS = [x + mapa(x - D + 0.01) - D for x in SECS[:-1]] + [999]
    for a, b, w in raw:
        dd = mapa(a); a, b = a + dd, b + dd
        n = max(i for i, x in enumerate(SECS) if x <= a)
        if w == 'Assis' and P and P[-1][2] == 'de':
            P[-1] = [P[-1][0], b, 'Diassis', n]; continue
        P.append([a, b, w, n])
else:
    P = json.load(open('src/legenda.json'))
FIX = {'Titara': 'Cheetara', 'diássis': 'Diassis', 'lagoa': 'Lagoa', 'Turfi': 'turfe', 'Quichelo,': 'Quixelô,', 'capistrano': 'Capistrano',
       'grande': 'Grande', 'WCPE,': 'WCP,', 'It': 'IT', 'Quichelô,': 'Quixelô,', 'Quichelô': 'Quixelô', 'KMC,': 'QMC,', 'Natanel': 'Natanael', 'Apoio,': 'Apoio:', 'e,': 'e', 'prêmio': 'Prêmio', 'Club,': 'Club,', 'Grande': 'Grande'}
out = []
i = 0
while i < len(P):
    a, b, w, n = P[i]
    if w == 'que' and P[i + 1][2] == 'chelou':
        w, b = 'Quixelô', P[i + 1][1]; i += 1
    elif P[i + 1:] and P[i + 1][2].startswith('-'):
        w, b = w + P[i + 1][2], P[i + 1][1]; i += 1
    w = FIX.get(w, w)
    if w == 'Grande' and P[i + 1][2] == 'final': w = 'grande'
    out.append([a, b, w, n]); i += 1
linhas, cur = [], []
for k, p in enumerate(out):
    cur.append(p)
    txt = ' '.join(x[2] for x in cur)
    fim_seg = k + 1 == len(out) or out[k + 1][3] != p[3]
    prox = out[k + 1][2].rstrip(',.') if k + 1 < len(out) else ''
    junta = prox in ('Lagoa', 'do', 'Jatobá', 'Club', 'QMC', 'Ceará', 'Reason', 'Lima', 'Adil') and len(cur) < 6
    if (p[2][-1] in ',.' and prox != 'Ceará') or fim_seg or ((len(cur) >= 4 or len(txt) >= 20) and not junta):
        if len(cur) > 2 and [x[2] for x in cur[-2:]] == ['Lagoa', 'do'] and not fim_seg:
            linhas.append(cur[:-2]); cur = cur[-2:]
        elif cur[-1][2] in ('e', 'a', 'de', 'no') and len(cur) > 1 and not fim_seg:
            linhas.append(cur[:-1]); cur = [cur[-1]]
        else:
            linhas.append(cur); cur = []
L = []
for j, l in enumerate(linhas):
    ini = l[0][0] - 0.08
    fim = l[-1][1] + 0.35
    if j + 1 < len(linhas): fim = min(fim, linhas[j + 1][0][0] - 0.08)
    L.append(dict(ini=round(ini, 3), fim=round(fim, 3), p=[[x[0], x[2].rstrip(',.')] for x in l]))
json.dump(L, open('src/legenda2_linhas.json' if NOVA else 'src/legenda_linhas.json', 'w'), ensure_ascii=False)
for l in L: print(f"{l['ini']:6.2f}-{l['fim']:6.2f}", ' '.join(w for _, w in l['p']))
