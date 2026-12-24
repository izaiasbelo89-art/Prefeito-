# Áudio da abertura v5: narração+trilha do V3 (0–12 s, sem cortar frase dentro do trecho) + som próprio em cada entrada
import subprocess, numpy as np
SR = 48000; DUR = 74.6; N = int(DUR * SR)
SFX = '/home/user/Prefeito-/eventos-cantores/media/audio/sfx'
def load(p, ch=1):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, ch).copy()
R = np.random.default_rng(9)
def env(n, d): t = np.arange(n) / SR; return np.exp(-t / d)
def golpe(f0=95, d=0.045, cl=0.35):  # batida seca
    n = int(0.18 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (f0 - 40 * t / 0.18) * t) * env(n, d) + np.diff(R.standard_normal(n), prepend=0) * env(n, 0.006) * cl
def tique():  # brilho curto (preenchimento do brasão)
    n = int(0.25 * SR); t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * fq * t) * env(n, 0.07) * g for fq, g in [(1760, .5), (2640, .3), (3520, .2)])
def risco():  # passada do risco de luz: ruído filtrado curto, sem whoosh longo
    n = int(0.32 * SR); t = np.arange(n) / SR
    x = np.diff(R.standard_normal(n), prepend=0); x = np.convolve(x, np.ones(6) / 6, 'same')
    return x * np.sin(np.pi * t / t[-1]) ** 2 * 0.6
boom = load(f'{SFX}/boom.mp3')[:, 0][:int(1.8 * SR)]; boom /= np.abs(boom).max(); boom *= np.linspace(1, 0, len(boom)) ** 1.6
gal = load(f'{SFX}/galope.mp3')[:, 0]; casco = gal[int(0.255 * SR):int(0.42 * SR)].copy(); casco /= np.abs(casco).max()
fx = np.zeros(N, np.float32)
SEM_SFX = True  # usuário pediu sem sons de transição
def poe(x, t, g):
    if SEM_SFX: return
    i = int(t * SR); j = min(N, i + len(x))
    if 0 <= i < N: fx[i:j] += x[:j - i] * g
poe(tique(), 0.62, 0.5); poe(risco(), 0.66, 0.6)
poe(golpe(70, 0.06), 0.929, 0.7)          # brasão sobe
poe(boom, 1.231, 0.9)                      # VI
poe(golpe(), 1.532, 0.6); poe(golpe(), 1.834, 0.6)
poe(golpe(110, 0.03), 2.45, 0.6)           # corte diagonal
for t in (2.74, 3.042, 3.344): poe(golpe(85, 0.05, 0.5), t, 0.75)
poe(golpe(), 3.646, 0.6)
poe(golpe(110, 0.03), 3.947, 0.6)
poe(golpe(), 4.249, 0.5); poe(golpe(), 4.551, 0.5)
poe(golpe(60, 0.08, 0.15), 7.268 + 0.12, 0.8); poe(golpe(70, 0.05, 0.1), 7.268 + 0.33, 0.45)  # pino quica
poe(golpe(110, 0.03), 7.872, 0.6); poe(tique(), 8.173, 0.4)
for t in (8.777, 9.381, 9.985, 10.286): poe(golpe(), t, 0.55)
poe(golpe(110, 0.03), 10.588, 0.6)
poe(boom, 10.89, 0.85); poe(golpe(), 11.192, 0.6)
poe(golpe(110, 0.03), 12.098, 0.6); poe(boom, 12.098, 0.7); poe(golpe(), 12.701, 0.6)
poe(golpe(110, 0.03), 13.909, 0.6); poe(boom, 14.211, 0.7); poe(golpe(), 14.512, 0.6)
poe(golpe(110, 0.03), 15.3, 0.6)
base = load('/home/user/Prefeito-/gp-jatoba/public/audio/narracao_v3.wav', 2)[:N]
N2 = len(base); fx = fx[:N2]
mix = base + fx[:, None] * 0.45
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'alimiter=limit=0.95',
                '/home/user/Prefeito-/gp-jatoba/public/audio/abertura5.wav'], input=np.clip(mix, -1, 1).astype(np.float32).tobytes(), check=True)
print('ok')
