# Monta a narração (linha do tempo + tratamento de estúdio) e mixa com a trilha em ducking
import subprocess, json, re, numpy as np, os
A = 'media/audio'; F = f'{A}/falas'; SR = 44100
def run(*a): return subprocess.run(a, capture_output=True, text=True)
def load(f, filt=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', f] + (['-af', filt] if filt else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
def lufs(f):
    r = run('ffmpeg', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-')
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)[-1])

# tratamento de voz: limpa silêncio das pontas, grave controlado, presença, compressão
VOZ = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,'
       'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,'
       'highpass=f=85,equalizer=f=260:t=q:w=1.1:g=-2.5,equalizer=f=3400:t=q:w=1:g=2.5,equalizer=f=9000:t=h:w=0.7:g=1.5,'
       'acompressor=threshold=-20dB:ratio=3:attack=4:release=120:makeup=2')
ORDEM = [('01',0.65),('02',0.10),('02b',0.55),('03',0.30),('04',0.28),('05',0.28),('06',0.30),('07',0.28),('08',0.75),
         ('09',0.40),('10',0.50),('11',0.55),('12',0.70),('13',0.60),('14',0.30),('15',0)]
ALVO = -17.0
INICIO = 1.8
import sys
UNICA = sys.argv[1] if len(sys.argv) > 1 else None  # narração pronta num arquivo só
t = INICIO; voz = np.zeros((SR*200, 2), np.float32); marcas = []
for k, gap in ([('unica', 0)] if UNICA else ORDEM):
    tmp = f'/tmp/claude-0/-home-user-Prefeito-/ac42eb31-907c-5fda-a80e-2d8e7e928e18/scratchpad/v_{k}.wav'
    src = UNICA if UNICA else f'{F}/fala_{k}.mp3'
    run('ffmpeg', '-v', 'error', '-y', '-i', src, '-af', VOZ, '-ar', str(SR), '-ac', '2', tmp)
    g = 10 ** ((ALVO - lufs(tmp)) / 20)
    x = load(tmp) * g
    i = int(t * SR); voz[i:i+len(x)] += x
    marcas.append(dict(fala=k, inicio=round(t, 2), fim=round(t + len(x)/SR, 2)))
    t += len(x)/SR + gap
SAIDA = 'narracao_final' if UNICA else 'narracao_mixada'
FIM_VOZ = t; TOTAL = FIM_VOZ + 3.2
voz = voz[:int(TOTAL*SR)]

# trilha: 0→38.16 + (11.76→38.16)·n + 11.76→45.8, emendas com crossfade curto
m = load(f'{A}/trilha.wav')
def cut(a, b): return m[int(a*SR):int(b*SR)]
T0, T1, XF = 11.76, 38.16, int(0.06*SR)
partes = [cut(0, T1)]
while sum(len(p) for p in partes)/SR < TOTAL + 2:
    partes.append(cut(T0, T1))
mus = partes[0]
for p in partes[1:]:
    w = np.linspace(0, 1, XF)[:, None]
    mus = np.concatenate([mus[:-XF], mus[-XF:]*(1-w) + p[:XF]*w, p[XF:]])
mus = mus[:len(voz)]
tmpdir = '/tmp/claude-0/-home-user-Prefeito-/ac42eb31-907c-5fda-a80e-2d8e7e928e18/scratchpad'
def save(x, f): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', f], input=x.astype(np.float32).tobytes())
save(voz, f'{tmpdir}/voz_seca.wav'); save(mus, f'{tmpdir}/mus.wav')

# voz: ambiência curta de estúdio; música: abre espaço na região da voz do Zé Vaqueiro e abaixa quando o narrador fala
fade_out = TOTAL - 2.6
fc = (f"[0:a]asplit=2[v1][v2];[v2]aecho=0.8:0.6:28|47:0.10|0.06[vr];[v1][vr]amix=inputs=2:weights=1 0.35:normalize=0,alimiter=limit=0.95[voz];"
      f"[voz]asplit=2[vz][sc];"
      f"[1:a]volume=0.62,equalizer=f=1800:t=q:w=1.3:g=-4,equalizer=f=3200:t=q:w=1.5:g=-2,"
      f"afade=t=in:d=0.4,afade=t=out:st={fade_out:.2f}:d=2.6[m];"
      f"[m][sc]sidechaincompress=threshold=0.045:ratio=3.2:attack=25:release=550:makeup=1:knee=4[md];"
      f"[vz][md]amix=inputs=2:weights=1 1:normalize=0,loudnorm=I=-14:TP=-1.2:LRA=9[out]")
r = run('ffmpeg', '-v', 'error', '-y', '-i', f'{tmpdir}/voz_seca.wav', '-i', f'{tmpdir}/mus.wav', '-filter_complex', fc, '-map', '[out]', '-ar', '48000', f'{A}/{SAIDA}.wav')
print(r.stderr)
run('ffmpeg', '-v', 'error', '-y', '-i', f'{A}/{SAIDA}.wav', '-b:a', '256k', f'{A}/{SAIDA}.mp3')
run('ffmpeg', '-v', 'error', '-y', '-i', f'{tmpdir}/voz_seca.wav', '-ar', '48000', f'{A}/{SAIDA}_so_voz.wav')
json.dump(dict(total=round(TOTAL, 2), falas=marcas), open(f'{A}/{SAIDA}_tempos.json', 'w'), indent=1)
print('total', round(TOTAL, 2)); [print(x) for x in marcas]
