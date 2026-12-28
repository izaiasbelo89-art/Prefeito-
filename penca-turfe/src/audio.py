import json,base64,urllib.request as u,sys
def post(p,b):
    r=u.Request("https://api.elevenlabs.io/v1/"+p,json.dumps(b).encode(),{"Content-Type":"application/json"})
    try: return u.urlopen(r,timeout=280).read()
    except u.HTTPError as e: print(p,e.code,e.read()[:400]); return None
T="""[excited] Vem aí a terceira Penca Turfe Online!

Dias oito e nove de janeiro de dois mil e vinte e sete, no Jockey Club Cearense!

Trezentos e um metros de pura emoção, para potros inéditos com peso único de quarenta e cinco quilos!

Premiação de cento e cinquenta mil reais para o proprietário campeão, ou proporcional ao número de confirmações!

E a equipe campeã também recebe: sete mil reais para o treinador, dois mil para o jóquei e mil para o cavalariço!

Vem fazer parte dessa festa com a gente!

Prepare sua torcida!

[excited] Terceira Penca Turfe Online. Dias oito e nove de janeiro, no Jockey Club Cearense!"""
r=post("text-to-speech/HR2TRGmi4QbMsO5omv7l/with-timestamps?output_format=mp3_44100_128",{"text":T,"model_id":"eleven_v3","language_code":"pt","voice_settings":{"stability":0.5}})
if r:
    d=json.loads(r);open("voz.mp3","wb").write(base64.b64decode(d["audio_base64"]))
    json.dump(d["alignment"],open("voz.json","w"))
r=post("music?output_format=mp3_44100_128",{"prompt":"Instrumental only. Epic high-energy sports promo for a Brazilian horse race event: driving galloping percussion, big brass hits, electric guitar, a touch of northeastern Brazilian accordion, 140 bpm, triumphant, starts with immediate impact, strong final hit ending","music_length_ms":50000,"force_instrumental":True})
if r: open("musica.mp3","wb").write(r)
for n,p,s in [("galope","Several racehorses galloping fast on dirt track, close pass by, thundering hooves",6),("torcida","Large crowd cheering and roaring at a horse race finish",7),("whoosh","Fast cinematic whoosh with deep impact hit",1.5)]:
    r=post("sound-generation",{"text":p,"duration_seconds":s})
    if r: open(n+".mp3","wb").write(r)
