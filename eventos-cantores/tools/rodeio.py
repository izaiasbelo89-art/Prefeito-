# Mixagem estilo rodeio da narração: espaços extras nos pontos-chave, arena, público, cavalo, boom e corte da música
import subprocess, json, re, sys
import numpy as np

SR = 44100
A = 'media/audio'
TMP = '/tmp/claude-0/-home-user-Prefeito-/ac42eb31-907c-5fda-a80e-2d8e7e928e18/scratchpad'


def run(*a):
    return subprocess.run(a, capture_output=True, text=True)


def load(f, filt=None, ch=2):
    cmd = ['ffmpeg', '-v', 'error', '-i', f] + (['-af', filt] if filt else []) + ['-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-']
    x = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).copy()
    return x.reshape(-1, ch) if ch > 1 else x


def save(x, f):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', f], input=x.astype(np.float32).tobytes())


def db(g):
    return 10 ** (g / 20)


def lufs_gain(x, alvo):
    save(x, f'{TMP}/_m.wav')
    r = run('ffmpeg', '-nostats', '-i', f'{TMP}/_m.wav', '-af', 'ebur128', '-f', 'null', '-')
    return db(alvo - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)[-1]))


# ---------- voz ----------
VOZ = ('highpass=f=85,equalizer=f=260:t=q:w=1.1:g=-2.5,equalizer=f=3400:t=q:w=1:g=2.5,equalizer=f=9000:t=h:w=0.7:g=1.5,'
       'acompressor=threshold=-20dB:ratio=3:attack=4:release=120:makeup=2')
voz = load(f'{A}/narracao_usuario.mp3', VOZ, ch=1)
voz *= lufs_gain(np.stack([voz, voz], 1), -17)


def corte(t, janela=0.22):
    """ponto de menor energia perto de t (para abrir espaço sem cortar palavra)"""
    i0, i1 = int((t - janela) * SR), int((t + janela) * SR)
    e = np.convolve(voz[i0:i1] ** 2, np.ones(441), 'same')
    return (i0 + int(np.argmin(e))) / SR


# (fim da palavra na narração original, segundos de espaço a mais)
ESPACOS = [(10.05, 0.9),   # ...Ferreira Lima.  -> público + relincho
           (18.05, 0.7),   # ...Must Go Reason, -> chicote
           (38.55, 1.0),   # ...Bota pra Moer.  -> público
           (58.35, 1.3),   # ...tradição.       -> corte da música + subida
           ]
INICIO = 2.6
cortes = [(corte(t), s) for t, s in ESPACOS]


def dst(t):
    """tempo na narração original -> tempo no áudio final"""
    return INICIO + t + sum(s for c, s in cortes if t >= c)


pedacos, ult = [], 0.0
for c, s in cortes:
    pedacos += [voz[int(ult * SR):int(c * SR)], np.zeros(int(s * SR), np.float32)]
    ult = c
pedacos.append(voz[int(ult * SR):])
v = np.concatenate([np.zeros(int(INICIO * SR), np.float32)] + pedacos)
FIM_VOZ = len(v) / SR
TOTAL = FIM_VOZ + 4.2
N = int(TOTAL * SR)
v = np.pad(v, (0, N - len(v)))

# ambiência de arena na voz (reverb curto, sem repetições de eco)
rng = np.random.default_rng(7)
L = int(0.9 * SR)
ir = rng.standard_normal((L, 2)).astype(np.float32) * np.exp(-np.arange(L) / (0.22 * SR))[:, None]
ir[: int(0.012 * SR)] = 0
ir /= np.sqrt((ir ** 2).sum(0))
from numpy.fft import rfft, irfft
nfft = 1 << int(np.ceil(np.log2(N + L)))
V = rfft(v, nfft)
wet = np.stack([irfft(V * rfft(ir[:, c], nfft), nfft)[:N] for c in range(2)], 1)
voz_st = np.stack([v, v], 1) + wet * 0.16

# envelope da voz (para baixar a trilha quando o narrador fala)
env = np.abs(v)
k = int(0.03 * SR)
env = np.convolve(env, np.ones(k) / k, 'same')
fala = (env > 0.012).astype(np.float32)
# segura 450 ms depois da fala e sobe/desce suave
hold = int(0.45 * SR)
fala = np.maximum.accumulate(np.where(fala > 0, np.arange(N), -10 ** 9)) + hold >= np.arange(N)
fala = fala.astype(np.float32)
sm = int(0.12 * SR)
fala = np.convolve(fala, np.ones(sm) / sm, 'same')

# ---------- trilha ----------
m = load(f'{A}/trilha.wav', 'equalizer=f=1800:t=q:w=1.3:g=-4,equalizer=f=3200:t=q:w=1.5:g=-2')
T0, T1, XF = 11.76, 38.16, int(0.06 * SR)
mus = m[: int(T1 * SR)]
while len(mus) < N + SR:
    p = m[int(T0 * SR): int(T1 * SR)]
    w = np.linspace(0, 1, XF)[:, None]
    mus = np.concatenate([mus[:-XF], mus[-XF:] * (1 - w) + p[:XF] * w, p[XF:]])
mus = mus[:N]
g_mus = 1 - fala * (1 - db(-14))  # 14 dB abaixo da voz
t = np.arange(N) / SR
# corte da música antes do "Grande Prêmio Lagoa do Jatobá" final, volta no "Grande"
c_ini, c_fim = dst(cortes[3][0]) - 0.05, dst(58.7)
corte_env = np.clip(np.minimum((c_ini - t) / 0.08, 1), 0, 1) + np.clip((t - c_fim) / 0.02, 0, 1)
g_mus *= np.clip(corte_env, 0, 1)
# fim
g_mus *= np.clip((TOTAL - t) / 3.2, 0, 1)
g_mus *= np.clip(t / 0.3, 0, 1)
mus *= (g_mus * 0.62)[:, None]

# ---------- efeitos ----------
fx = np.zeros((N, 2), np.float32)


def put(nome, at, ganho_db, fade_out=None, pan=0.0, dur=None):
    x = load(f'{A}/sfx/{nome}.mp3')
    if dur:
        x = x[: int(dur * SR)]
    if fade_out:
        n = int(fade_out * SR)
        x[-n:] *= np.linspace(1, 0, n)[:, None]
    x = x * db(ganho_db)
    x[:, 0] *= 1 - max(pan, 0)
    x[:, 1] *= 1 + min(pan, 0)
    i = int(at * SR)
    j = min(N, i + len(x))
    fx[i:j] += x[: j - i]


# abertura: galope passando + relincho, boom na primeira palavra
put('galope', 0.0, -8, fade_out=0.6)
put('relincho', 0.55, -9)
put('boom', INICIO - 0.05, -7, fade_out=1.5)
# depois de "Ferreira Lima": público
put('torcida', dst(10.05) - 0.1, -12, fade_out=1.4, dur=2.6)
# "Must Go Reason": chicote
put('chicote', dst(18.05) + 0.05, -10)
# depois de "Bota pra Moer": público forte
put('torcida', dst(38.55) - 0.15, -9, fade_out=1.6, dur=3.0)
# "Paulo Júnior e Edson Vieira": público por baixo
put('torcida', dst(45.0), -20, fade_out=1.2, dur=2.2)
# corte da música: subida e boom no "Grande Prêmio"
put('riser', c_fim - 1.15, -10, dur=1.15)
put('boom', c_fim - 0.03, -6, fade_out=2.0)
# final "Ceará!": público, chicote e relincho
fim_fala = dst(64.05)
put('torcida', fim_fala - 0.2, -8, fade_out=2.5, dur=4.0)
put('chicote', fim_fala - 0.05, -9)
put('relincho', fim_fala + 0.9, -11)
# ambiência de multidão em toda a peça, bem baixa
amb = load(f'{A}/sfx/ambiente.mp3')
while len(amb) < N:
    w = np.linspace(0, 1, SR)[:, None]
    amb = np.concatenate([amb[:-SR], amb[-SR:] * (1 - w) + amb[:SR] * w, amb[SR:]])
fx += amb[:N] * db(-30) * np.clip(t / 1.5, 0, 1)[:, None] * np.clip((TOTAL - t) / 2, 0, 1)[:, None]

# efeitos também abaixam um pouco quando a voz fala
fx *= (1 - fala * (1 - db(-6)))[:, None]

mix = voz_st + mus + fx
save(mix, f'{TMP}/rodeio_pre.wav')
run('ffmpeg', '-v', 'error', '-y', '-i', f'{TMP}/rodeio_pre.wav', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=9', '-ar', '48000', f'{A}/narracao_rodeio.wav')
run('ffmpeg', '-v', 'error', '-y', '-i', f'{A}/narracao_rodeio.wav', '-b:a', '256k', f'{A}/narracao_rodeio.mp3')
json.dump(dict(total=round(TOTAL, 2), inicio=INICIO, cortes=[(round(c, 3), s) for c, s in cortes]), open(f'{A}/narracao_rodeio_tempos.json', 'w'))
print('total', round(TOTAL, 2), 'cortes', cortes)
