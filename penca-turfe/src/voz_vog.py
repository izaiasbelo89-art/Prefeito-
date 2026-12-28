import json,base64,urllib.request as u
H=json.load(open('/tmp/claude-0/s/031942024762/scratchpad/h.json'))['history']
r=[h for h in H if any('VOG' in (x.get('voice_name') or '') for x in h.get('dialogue') or [])][0]
print(json.dumps({k:r[k] for k in('settings','model_id','dialogue')},ensure_ascii=False)[:2500])
T="""[excited][fast-paced] Vem aí a terceira Penca Túrfi Online!

Dias oito e nove de janeiro de dois mil e vinte e sete, no Jóquei Clube Cearense!

Trezentos e um metros de pura emoção, para potros inéditos com peso único de quarenta e cinco quilos!

Premiação de cento e cinquenta mil reais para o proprietário campeão, ou proporcional ao número de confirmações!

E a equipe campeã também recebe: sete mil reais para o treinador, dois mil para o jóquei e mil para o cavalariço!

Vem fazer parte dessa festa com a gente!

[excited] Prepare sua torcida!

[booming voice] Terceira Penca Túrfi Online. Dias oito e nove de janeiro, no Jóquei Clube Cearense!"""
q=u.Request("https://api.elevenlabs.io/v1/text-to-speech/dVvfgwuNNviTdZB4tqJt/with-timestamps?output_format=mp3_44100_128",json.dumps({"text":T,"model_id":"eleven_v4","language_code":"pt","voice_settings":{"stability":0.5,"similarity_boost":1.0}}).encode(),{"Content-Type":"application/json"})
try: x=u.urlopen(q,timeout=280)
except u.HTTPError as e: raise SystemExit(f"{e.code} {e.read()[:500]}")
print("custo",x.headers.get("character-cost"))
d=json.loads(x.read())
open("narracao-penca-VOG.mp3","wb").write(base64.b64decode(d["audio_base64"]))
json.dump(d.get("alignment"),open("src/narracao-penca-VOG.json","w"))
