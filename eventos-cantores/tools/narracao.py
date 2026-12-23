# Gera as falas da narração no ElevenLabs (duas vozes profissionais) — uma fala por arquivo
import json, subprocess, sys, os
OUT = sys.argv[1]
ROMULO, ALINE, DAVID = 'HR2TRGmi4QbMsO5omv7l', '4RyYr3owp1gnOgHKTs6D', 'DduhIyyKkOosbP8VefhP'
FALAS = [
 ('01', ROMULO, 'Nos dias 25, 26 e 27 de dezembro, Kichelô, no Ceará, recebe o Grande Prêmio Lagoa do Jatobá, no Hipódromo Diassis Ferreira Lima!'),
 ('02', ALINE,  'Cinco chaves e seis grandes competidores disputando os trezentos metros, todos filhos do consagrado reprodutor...'),
 ('02b', DAVID, 'Must Go Reason!'),
 ('03', DAVID, 'Cheetara Reason, W. C. P.!'),
 ('04', DAVID, 'Iconic Reason!'),
 ('05', DAVID, 'Cleopatra Reason!'),
 ('06', DAVID, 'Loo-eez Reason, F. H. S. P.!'),
 ('07', DAVID, 'Eye-Tee Reason!'),
 ('08', DAVID, 'And... Loo-eess Reason!'),
 ('09', ALINE,  'Na sexta-feira, apresentação dos animais e jogo da pedra.'),
 ('10', ROMULO, 'No sábado, as classificatórias e, à noite, muito forró no Medeiros Clâb, com Bem Forrozeirim e Bota pra Moer!'),
 ('11', ALINE,  'No domingo, a consolação, a grande final e, encerrando a programação, shows de Paulo Júnior e Edson Vieira, no Hipódromo Lagoa do Jatobá.'),
 ('12', ROMULO, 'Uma realização do Hipódromo Lagoa do Jatobá, com organização de Capistrano quê eme cê.'),
 ('13', ALINE,  'Prepare sua torcida e venha viver três dias de velocidade, emoção e tradição!'),
 ('14', ROMULO, 'Grande Prêmio Lagoa do Jatobá.'),
 ('15', ROMULO, 'O túrfi tem encontro marcado em Kichelô, Ceará!'),
]
only = sys.argv[2:]
for i, (k, v, txt) in enumerate(FALAS):
    if only and k not in only: continue
    prev = ' '.join(f[2] for f in FALAS[max(0, i-2):i] if f[1] == v)
    body = dict(text=txt, model_id='eleven_multilingual_v2', previous_text=prev,
                voice_settings=dict(stability=0.4, similarity_boost=0.8, style=0.45, use_speaker_boost=True))
    f = f'{OUT}/fala_{k}.mp3'
    r = subprocess.run(['curl', '-s', '-o', f, '-w', '%{http_code}', '-H', 'xi-api-key: proxy-injected', '-H', 'Content-Type: application/json',
                        '-d', json.dumps(body), f'https://api.elevenlabs.io/v1/text-to-speech/{v}?output_format=mp3_44100_192'], capture_output=True, text=True)
    print(k, r.stdout, os.path.getsize(f))
