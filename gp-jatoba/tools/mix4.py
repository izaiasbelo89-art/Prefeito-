# Áudio da abertura "Portão de largada": trilha + narração inteira (sem corte nem aceleração) + casco/golpes/impacto
import json, subprocess, numpy as np
SR = 48000
SC = '/tmp/claude-0/-home-user-Prefeito-/ac42eb31-907c-5fda-a80e-2d8e7e928e18/scratchpad'
AUD = '/home/user/Prefeito-/eventos-cantores/media/audio'
SFX = f'{AUD}/sfx'
OFF = 1.8          # a voz tratada começa 1,8 s depois do tempo das palavras
VOZ_T0 = 2.37      # "Nos dias" entra aqui -> "25" em ~2,95 s
DUR = 14.3
B, P0 = 0.301859, 0.0232
N = int(DUR * SR)

def load(p, ch=2):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, ch).copy()

W = json.load(open(f'{SC}/words.json'))
# ---- voz: frases inteiras, contínuas, na velocidade original
vz = load(f'{AUD}/narracao_final_so_voz.wav')
voz = np.zeros((N, 2), np.float32)
s0 = int((OFF - 0.06) * SR)
seg = vz[s0:s0 + N - int((VOZ_T0 - 0.06) * SR)]
i0 = int((VOZ_T0 - 0.06) * SR)
voz[i0:i0 + len(seg)] = seg
fo = int(0.5 * SR); voz[-fo:] *= np.linspace(1, 0, fo)[:, None]  # a frase continua na parte seguinte
palavras = [(round(VOZ_T0 + a, 2), p.strip(' ,.')) for a, b, p in W if VOZ_T0 + a < DUR]

# ---- trilha: 0–1,6 = trecho que antecede a virada (batidas em 0,6/0,9/1,2); some 1,6–2,0; volta na virada em 2,0
m = load(f'{AUD}/trilha.wav')
mus = np.zeros((N, 2), np.float32)
A0 = P0 + 35 * B - 0.6
a = m[int(A0 * SR):int((A0 + 1.6) * SR)].copy()
a[-int(0.12 * SR):] *= np.linspace(1, 0, int(0.12 * SR))[:, None] ** 2
mus[:len(a)] = a
T2, S2 = 2.0, 11.76
b = m[int(S2 * SR):int(S2 * SR) + N - int(T2 * SR)].copy()
mus[int(T2 * SR):int(T2 * SR) + len(b)] = b
mus[-int(0.4 * SR):] *= np.linspace(1, 0.5, int(0.4 * SR))[:, None]
bat = [round(P0 + k * B - A0, 3) for k in range(60) if 0 <= P0 + k * B - A0 < 1.6]
bat += [round(T2 + (P0 + k * B - S2), 3) for k in range(200) if 0 <= P0 + k * B - S2 and T2 + (P0 + k * B - S2) < DUR]

# ---- efeitos
R = np.random.default_rng(5)
gal = load(f'{SFX}/galope.mp3', 1)[:, 0]
casco = gal[int(0.255 * SR):int(0.42 * SR)].copy(); casco *= np.linspace(1, 0, len(casco)) ** 0.5; casco /= np.abs(casco).max()
boom = load(f'{SFX}/boom.mp3', 1)[:, 0][:int(2.0 * SR)]; boom /= np.abs(boom).max(); boom *= np.linspace(1, 0, len(boom)) ** 1.6
def golpe(g=1.0):
    n = int(0.16 * SR); t = np.arange(n) / SR
    corpo = np.sin(2 * np.pi * (95 - 40 * t / 0.16) * t) * np.exp(-t / 0.045)
    estalo = np.diff(R.standard_normal(n), prepend=0) * np.exp(-t / 0.006) * 0.35
    return (corpo + estalo) * g
sfx = np.zeros(N, np.float32)
def poe(x, t, g):
    i = int(t * SR); j = min(N, i + len(x))
    if 0 <= i < N: sfx[i:j] += x[:j - i] * g
bt = lambda t: min([x for x in bat if x >= 2.0], key=lambda x: abs(x - t))
EV = dict(
    casco=[0.0, 0.2, 0.4],
    golpe=[0.6, 0.902, 1.204, 1.5, 5.62, 7.772, 9.281, 9.32, 10.488, 10.79, 12.299, 12.601, 12.903, 13.205],
    impacto=[2.036, 13.507],
    texto=[2.338, 2.64, 2.942, 6.564, 7.168],
)
for t in EV['casco']: poe(casco, t, 0.9)
for t in EV['golpe']: poe(golpe(), t, 0.75)
for t in EV['texto']: poe(golpe(), t, 0.5)
poe(boom, EV['impacto'][0], 1.0); poe(boom, EV['impacto'][1], 0.7)

def save(x, f): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1] if x.ndim > 1 else 1), '-i', '-', f], input=x.astype(np.float32).tobytes(), check=True)
save(voz, f'{SC}/a4_voz.wav'); save(mus, f'{SC}/a4_mus.wav'); save(sfx[:, None], f'{SC}/a4_sfx.wav')
fc = ("[0:a]asplit=2[vz][sc];"
      "[1:a]volume=0.6,equalizer=f=1800:t=q:w=1.3:g=-4[m];"
      "[m][sc]sidechaincompress=threshold=0.045:ratio=3.2:attack=25:release=450:makeup=1:knee=4[md];"
      "[2:a]volume=0.55,aformat=channel_layouts=stereo[fx];"
      "[vz][md][fx]amix=inputs=3:weights=1 1 1:normalize=0,loudnorm=I=-14:TP=-1.2:LRA=9[out]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{SC}/a4_voz.wav', '-i', f'{SC}/a4_mus.wav', '-i', f'{SC}/a4_sfx.wav', '-filter_complex', fc, '-map', '[out]', '-ar', '48000',
                '/home/user/Prefeito-/gp-jatoba/public/audio/abertura4.wav'], check=True)
json.dump(dict(dur=DUR, palavras=palavras, batidas=bat, eventos=EV), open('/home/user/Prefeito-/gp-jatoba/src/tempos4.json', 'w'), indent=1, ensure_ascii=False)
for t, p in palavras: print(t, p)
print(bat)
