# Remonta a narração do usuário por cena (frases inteiras, mesma velocidade) + trilha em loop com ducking
import subprocess, json, numpy as np
SR = 48000
SC = '/tmp/claude-0/-home-user-Prefeito-/ac42eb31-907c-5fda-a80e-2d8e7e928e18/scratchpad'
AUD = '/home/user/Prefeito-/eventos-cantores/media/audio'
W = json.load(open(f'{SC}/words.json'))
OFF = 1.8  # a voz tratada (narracao_final_so_voz) começa 1,8 s depois
def load(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()
voz_src = load(f'{AUD}/narracao_final_so_voz.wav')
# (nome, primeira palavra, última palavra, início no vídeo)
SEG = [
    ('datas', 0, 7, 0.35), ('local', 8, 23, 4.5), ('chaves', 24, 33, 10.9), ('mustgo', 34, 41, 15.4),
    ('cheetara', 42, 44, 19.3), ('iconic', 45, 46, 21.85), ('cleopatra', 47, 48, 24.35), ('luiz', 49, 51, 26.8),
    ('it', 52, 53, 29.35), ('luis', 54, 56, 31.75),
    ('sexta', 57, 66, 34.35), ('sabado', 67, 70, 38.1), ('noite', 71, 78, 40.25), ('cantores', 79, 85, 43.0),
    ('domingo', 86, 92, 45.95), ('shows', 93, 108, 49.2), ('creditos', 109, 120, 55.45), ('torcida', 121, 133, 60.75),
    ('titulo', 134, 138, 66.5), ('turfe', 139, 146, 68.75),
]
TOTAL = 74.6
voz = np.zeros((int(SR * (TOTAL + 1)), 2), np.float32)
tempos = {}
pal = []  # legenda: todas as palavras no tempo do vídeo
# "IT" em inglês: tira o "ê" que vem depois do "t" (fala "í-tê" -> "ít"), com emenda curta; palavras seguintes adiantam
C0, C1 = 25.89, 25.985
i0, i1 = int((C0 + OFF) * SR), int((C1 + OFF) * SR)
xf = int(0.008 * SR)
w_ = np.linspace(0, 1, xf)[:, None]
voz_src = np.concatenate([voz_src[:i0], voz_src[i0:i0 + xf] * (1 - w_) + voz_src[i1:i1 + xf] * w_, voz_src[i1 + xf:]])
W = [[a - (C1 - C0) if a >= C1 - 0.01 else a, b - (C1 - C0) if b >= C1 - 0.01 else min(b, C0), w] for a, b, w in W]
mono = voz_src.mean(1)
env = np.sqrt(np.convolve(mono ** 2, np.ones(480) / 480, mode='same'))  # janela de 10 ms
def quieto(a, b):  # instante mais silencioso entre a e b (segundos da narração)
    i, j = int((a + OFF) * SR), int((b + OFF) * SR)
    k = i + int(np.argmin(env[i:j:48])) * 48
    return k / SR - OFF, 20 * np.log10(env[k] + 1e-9)
CORTE = {}
for (n, a, b, t), nxt in zip(SEG, SEG[1:] + [None]):
    if nxt is None: CORTE[b] = W[b][1] + 0.6; continue
    c, d = quieto(W[b][1] - 0.15, W[nxt[1]][0] + 0.08)
    CORTE[b] = c
    print(f'corte {W[b][2].strip()} | {W[nxt[1]][2].strip()}: {d:.0f} dB')
for i, (n, a, b, t) in enumerate(SEG):
    s = CORTE[SEG[i - 1][2]] if i else W[a][0] - 0.1
    e = CORTE[b]
    x = voz_src[int((s + OFF) * SR):int((e + OFF) * SR)].copy()
    f = int(0.015 * SR); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
    j = int(t * SR); voz[j:j + len(x)] += x
    pal.extend([[round(t + W[k][0] - s, 3), round(t + W[k][1] - s, 3), W[k][2].strip(), n] for k in range(a, b + 1)])
    tempos[n] = dict(ini=round(t, 2), fim=round(t + (e - s), 2), palavras={W[k][2].strip(' ,.'): round(t + W[k][0] - s, 2) for k in range(a, b + 1)})
voz = voz[:int(SR * TOTAL)]
# trilha: 0→38.16 e depois laços 11.76→38.16 com emenda curta
m = load(f'{AUD}/trilha.wav')
T0, T1, XF = 11.76, 38.16, int(0.06 * SR)
cut = lambda a, b: m[int(a * SR):int(b * SR)]
mus = cut(0, T1)
while len(mus) / SR < TOTAL + 1:
    p = cut(T0, T1); w = np.linspace(0, 1, XF)[:, None]
    mus = np.concatenate([mus[:-XF], mus[-XF:] * (1 - w) + p[:XF] * w, p[XF:]])
mus = mus[:len(voz)]
def save(x, f): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', f], input=x.astype(np.float32).tobytes())
save(voz, f'{SC}/v2_voz.wav'); save(mus, f'{SC}/v2_mus.wav')
fo = TOTAL - 2.8
fc = (f"[0:a]asplit=2[vz][sc];"
      f"[1:a]volume=0.62,equalizer=f=1800:t=q:w=1.3:g=-4,equalizer=f=3200:t=q:w=1.5:g=-2,afade=t=in:d=0.3,afade=t=out:st={fo:.2f}:d=2.8[m];"
      f"[m][sc]sidechaincompress=threshold=0.045:ratio=3.2:attack=25:release=550:makeup=1:knee=4[md];"
      f"[vz][md]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-14:TP=-1.2:LRA=9[out]")
r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{SC}/v2_voz.wav', '-i', f'{SC}/v2_mus.wav', '-filter_complex', fc, '-map', '[out]', '-ar', '48000', 'public/audio/narracao_v3.wav'], capture_output=True, text=True)
print(r.stderr)
json.dump(pal, open('src/legenda.json', 'w'), ensure_ascii=False)
json.dump(dict(total=TOTAL, seg=tempos), open('src/tempos3.json', 'w'), indent=1, ensure_ascii=False)
B, P0 = 0.301859, 0.0232
bt = []
k = 0
while True:
    t = P0 + k * B; k += 1
    if t < T1 - 0.03: bt.append(round(t, 3)); continue
    break
off = T1  # depois de 38.16 a trilha volta para 11.76
while off < TOTAL:
    k0 = int(np.ceil((T0 - P0) / B))
    for kk in range(k0, 10000):
        src = P0 + kk * B
        if src >= T1 - 0.03: break
        bt.append(round(off + src - T0, 3))
    off += T1 - T0 - 0.06
json.dump([b for b in bt if b < TOTAL], open('src/batidas.json', 'w'))
for n, v in tempos.items(): print(n, v['ini'], v['fim'])
