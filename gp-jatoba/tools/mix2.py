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
    ('cheetara', 42, 44, 19.45), ('iconic', 45, 46, 23.95), ('cleopatra', 47, 48, 28.45), ('luiz', 49, 51, 32.95),
    ('it', 52, 53, 37.45), ('luis', 54, 56, 41.95),
    ('sexta', 57, 66, 46.35), ('sabado', 67, 70, 50.1), ('noite', 71, 78, 52.25), ('cantores', 79, 85, 55.0),
    ('domingo', 86, 92, 57.95), ('shows', 93, 108, 61.2), ('creditos', 109, 120, 67.45), ('torcida', 121, 133, 72.75),
    ('titulo', 134, 138, 78.5), ('turfe', 139, 146, 80.75),
]
TOTAL = 86.6
voz = np.zeros((int(SR * (TOTAL + 1)), 2), np.float32)
tempos = {}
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
r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{SC}/v2_voz.wav', '-i', f'{SC}/v2_mus.wav', '-filter_complex', fc, '-map', '[out]', '-ar', '48000', 'public/audio/narracao_v2.wav'], capture_output=True, text=True)
print(r.stderr)
json.dump(dict(total=TOTAL, seg=tempos), open('src/tempos.json', 'w'), indent=1, ensure_ascii=False)
for n, v in tempos.items(): print(n, v['ini'], v['fim'])
