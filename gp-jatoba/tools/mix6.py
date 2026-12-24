# Narração nova (só voz) + trilha do Zé Vaqueiro com ducking; espaça os nomes dos animais (2,5 s cada)
# e põe uma pausa curta antes de "a grande final". Gera o áudio e a tabela de deslocamentos.
import subprocess, json, numpy as np
SR = 48000
AUD = '/home/user/Prefeito-/eventos-cantores/media/audio'
SC = '/tmp/claude-0/-home-user-Prefeito-/ac42eb31-907c-5fda-a80e-2d8e7e928e18/scratchpad'
W = json.load(open('tools/narracao2_palavras.json'))
D = 0.45
def load(f, ch=2):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, ch).copy()
voz = load('public/audio/narracao2.mp3')
mono = voz.mean(1)
env = np.sqrt(np.convolve(mono ** 2, np.ones(480) / 480, mode='same'))
def quieto(a, b):
    i, j = int(a * SR), int(b * SR)
    return (i + int(np.argmin(env[i:j:48])) * 48) / SR
def idx(w, apos=0):
    return next(k for k, x in enumerate(W) if x[2].strip(' ,.') == w and x[0] >= apos)
# (palavra que começa o trecho, procurar a partir de, tempo desejado no vídeo para essa palavra | None = mantém o espaçamento)
ANI = [('Titara', 17), ('Iconic', 19), ('Cleopatra', 20), ('Luiz', 21.5), ('It', 23.5), ('e', 24)]
k0 = idx('Titara')
alvo = {}
t1 = W[k0][0] + D
for i, (w, ap) in enumerate(ANI): alvo[idx(w, ap)] = t1 + 2.5 * i
alvo[idx('Na', 25)] = t1 + 2.5 * 5 + 2.7
# pausa antes de "a grande final"
kf = next(k for k in range(len(W)) if W[k][2] == 'a' and W[k + 1][2] == 'grande' and W[k][0] > 36)
cortes = []  # (instante de corte na narração, deslocamento a partir dali)
desl = D
for k in sorted(list(alvo) + [kf]):
    c = quieto(W[k - 1][1] - 0.05, W[k][0] + 0.02)
    if k == kf: desl += 0.18
    else: desl = alvo[k] - W[k][0]
    cortes.append([round(c, 4), round(desl, 4)])
def mapa(r):  # tempo da narração -> tempo no vídeo
    d = D
    for c, s in cortes:
        if r >= c: d = s
    return r + d
TOTAL_VOZ = len(voz) / SR
fim = mapa(TOTAL_VOZ)
out = np.zeros((int((fim + 3) * SR), 2), np.float32)
pts = [0.0] + [c for c, _ in cortes] + [TOTAL_VOZ]
for a, b in zip(pts, pts[1:]):
    x = voz[int(a * SR):int(b * SR)].copy()
    fd = int(0.01 * SR); x[:fd] *= np.linspace(0, 1, fd)[:, None]; x[-fd:] *= np.linspace(1, 0, fd)[:, None]
    j = int(mapa(a + 1e-4) * SR); out[j:j + len(x)] += x
TOTAL = round(fim + 2.2, 2)
out = out[:int(TOTAL * SR)]
m = load(f'{AUD}/trilha.wav')
T0, T1, XF = 11.76, 38.16, int(0.06 * SR)
cut = lambda a, b: m[int(a * SR):int(b * SR)]
mus = cut(0, T1)
while len(mus) / SR < TOTAL + 1:
    p = cut(T0, T1); w = np.linspace(0, 1, XF)[:, None]
    mus = np.concatenate([mus[:-XF], mus[-XF:] * (1 - w) + p[:XF] * w, p[XF:]])
mus = mus[:len(out)]
def save(x, f): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', f], input=x.astype(np.float32).tobytes())
save(out, f'{SC}/v6_voz.wav'); save(mus, f'{SC}/v6_mus.wav')
fo = TOTAL - 2.8
fc = (f"[0:a]asplit=2[vz][sc];"
      f"[1:a]volume=0.62,equalizer=f=1800:t=q:w=1.3:g=-4,equalizer=f=3200:t=q:w=1.5:g=-2,afade=t=in:d=0.3,afade=t=out:st={fo:.2f}:d=2.8[m];"
      f"[m][sc]sidechaincompress=threshold=0.045:ratio=3.2:attack=25:release=550:makeup=1:knee=4[md];"
      f"[vz][md]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-14:TP=-1.2:LRA=9[out]")
r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{SC}/v6_voz.wav', '-i', f'{SC}/v6_mus.wav', '-filter_complex', fc, '-map', '[out]', '-ar', '48000', 'public/audio/narracao6.wav'], capture_output=True, text=True)
print(r.stderr)
json.dump(dict(D=D, cortes=cortes, total=TOTAL), open('src/tempo6.json', 'w'))
print(cortes, TOTAL)
