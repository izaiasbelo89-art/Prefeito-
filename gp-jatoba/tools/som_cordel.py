# som do teste "O cordel que corre": trilha + casco (gravado) + madeira, papel e tapa (sintetizados)
import json, subprocess, numpy as np
SR = 48000
AUD = '/home/user/Prefeito-/gp-jatoba/public/audio'
SFX = '/home/user/Prefeito-/eventos-cantores/media/audio/sfx'
SC = '/tmp/claude-0/-home-user-Prefeito-/ac42eb31-907c-5fda-a80e-2d8e7e928e18/scratchpad/cordel'
cfg = json.load(open(f'{SC}/som.json'))
DUR = 16.5
N = int(DUR * SR)

def load(p, ch=2):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).copy()

R = np.random.default_rng(3)
def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def madeira():
    n = int(0.35 * SR); t = np.arange(n) / SR
    s = sum(g * np.sin(2 * np.pi * f * t + R.uniform(0, 6)) * np.exp(-t / dd) for f, g, dd in [(190, 1.0, 0.09), (520, 0.6, 0.05), (1180, 0.35, 0.03), (2300, 0.2, 0.015)])
    cl = R.standard_normal(n) * np.exp(-t / 0.004) * 0.8
    return (s + cl) * env(n, 0.0008, 1.0)

def papel():
    n = int(0.45 * SR); t = np.arange(n) / SR
    x = R.standard_normal(n)
    x = np.diff(x, prepend=0)  # passa-alta
    craq = (R.random(n) < 0.004) * R.uniform(0.5, 1.5, n)
    craq = np.convolve(craq, np.exp(-np.arange(200) / 30), 'same')
    return (x * 0.25 + craq * R.standard_normal(n) * 0.6) * np.sin(np.pi * np.minimum(1, t / 0.45)) ** 0.7

def tapa():
    n = int(0.3 * SR); t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * (110 - 60 * t) * t) * np.exp(-t / 0.06)
    sl = np.diff(R.standard_normal(n), prepend=0) * np.exp(-t / 0.02) * 0.5
    return thump + sl + papel()[:n] * 0.3

gal = load(f'{SFX}/galope.mp3', 1)[:, 0]
casco = gal[int(0.255 * SR):int(0.42 * SR)].copy(); casco *= np.linspace(1, 0, len(casco)) ** 0.5
casco /= np.abs(casco).max()
boom = load(f'{SFX}/boom.mp3', 1)[:, 0][:int(1.6 * SR)]; boom /= np.abs(boom).max(); boom *= np.linspace(1, 0, len(boom)) ** 1.5

sfx = np.zeros(N, np.float32)
def poe(x, t, g):
    i = int(t * SR); j = min(N, i + len(x))
    if i < N: sfx[i:j] += x[:j - i] * g
for t, tipo, g in cfg['som']:
    if tipo == 'casco': poe(casco, t, 0.9 * g)
    elif tipo == 'madeira': poe(madeira() / 2.0, t, 0.85 * g)
    elif tipo == 'papel': poe(papel(), t, 0.7 * g)
    elif tipo == 'tapa': poe(tapa() / 1.5, t, 0.9 * g)
    elif tipo == 'impacto': poe(boom, t, 1.0 * g); poe(madeira() / 2.0, t, 1.0)

m = load('/home/user/Prefeito-/eventos-cantores/media/audio/trilha.wav')
mus = np.zeros((N, 2), np.float32)
for a, b, src in [cfg['musica']['a'], cfg['musica']['b']]:
    i, j = int(a * SR), int(b * SR); s = int(src * SR)
    seg = m[s:s + (j - i)].copy()
    f = int(0.03 * SR); seg[:f] *= np.linspace(0, 1, f)[:, None]
    if b < DUR: seg[-int(0.06 * SR):] *= np.linspace(1, 0, int(0.06 * SR))[:, None]
    mus[i:i + len(seg)] += seg
mus[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))[:, None]

mix = mus * 0.55 + sfx[:, None] * 0.6
np.clip(mix, -1, 1).astype(np.float32).tofile(f'{SC}/mix.f32')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', f'{SC}/mix.f32', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), f'{SC}/mix.wav'], check=True)
print('ok')
