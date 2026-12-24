# Agrupa as palavras da narração em linhas curtas de legenda, com a grafia certa
import json
P = json.load(open('src/legenda.json'))
FIX = {'Titara': 'Cheetara', 'diássis': 'Diassis', 'lagoa': 'Lagoa', 'Turfi': 'turfe', 'Quichelo,': 'Quixelô,', 'capistrano': 'Capistrano',
       'grande': 'Grande', 'prêmio': 'Prêmio', 'Club,': 'Club,', 'Grande': 'Grande'}
out = []
i = 0
while i < len(P):
    a, b, w, n = P[i]
    if w == 'que' and P[i + 1][2] == 'chelou':
        w, b = 'Quixelô', P[i + 1][1]; i += 1
    elif P[i + 1:] and P[i + 1][2].startswith('-'):
        w, b = w + P[i + 1][2], P[i + 1][1]; i += 1
    w = FIX.get(w, w)
    if n in ('local', 'titulo') and w in ('Grande', 'Prêmio'): pass
    elif w in ('Grande', 'Prêmio') and n != 'local': w = w.lower() if n == 'domingo' else w
    out.append([a, b, w, n]); i += 1
linhas, cur = [], []
for k, p in enumerate(out):
    cur.append(p)
    txt = ' '.join(x[2] for x in cur)
    fim_seg = k + 1 == len(out) or out[k + 1][3] != p[3]
    prox = out[k + 1][2].rstrip(',.') if k + 1 < len(out) else ''
    junta = prox in ('Lagoa', 'do', 'Jatobá', 'Club', 'QMC', 'Ceará', 'Reason', 'Lima') and len(cur) < 6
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
json.dump(L, open('src/legenda_linhas.json', 'w'), ensure_ascii=False)
for l in L: print(f"{l['ini']:6.2f}-{l['fim']:6.2f}", ' '.join(w for _, w in l['p']))
