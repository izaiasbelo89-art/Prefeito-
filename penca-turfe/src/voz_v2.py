import json,base64,subprocess as s,urllib.request as u
T="""[excited] Vem aí... a terceira Penca Túrfi Online!

[energetic] Reúna sua torcida e venha fazer parte de uma das grandes festas do Quarto de Milha!

[excited] Dias oito e nove de janeiro de dois mil e vinte e sete, no Jóquei Clube Cearense!

[dramatic] Trezentos e um metros! Potros inéditos! Peso de quarenta e cinco quilos!

[booming voice] Cento e cinquenta mil reais de premiação para o proprietário campeão! [fast-paced] Ou proporcional ao número de confirmações.

[excited] É muita velocidade! Adrenalina! Emoção! E grandes disputas!

[energetic] Você é nosso convidado especial! Chame os amigos, mobilize sua torcida e venha prestigiar esse grande encontro do túrfi nordestino!

[dramatic] O túrfi nos une... A emoção nos movimenta!

[booming voice] Terceira Penca Túrfi Online! [excited] Dias oito e nove de janeiro, esperamos por você no Jóquei Clube Cearense!

[fast-paced] Realização: Túrfi Online e Jóquei Clube Cearense!"""
q=u.Request("https://api.elevenlabs.io/v1/text-to-speech/dVvfgwuNNviTdZB4tqJt/with-timestamps?output_format=mp3_44100_128",json.dumps({"text":T,"model_id":"eleven_v4","language_code":"pt","voice_settings":{"stability":0.5,"similarity_boost":1.0}}).encode(),{"Content-Type":"application/json"})
try: x=u.urlopen(q,timeout=100)
except u.HTTPError as e: raise SystemExit(f"{e.code} {e.read()[:500]}")
print("custo",x.headers.get("character-cost"));d=json.loads(x.read())
f="narracao-penca-VOG-v2.mp3";open(f,"wb").write(base64.b64decode(d["audio_base64"]))
json.dump(d.get("alignment"),open("src/narracao-penca-VOG-v2.json","w"))
print(s.run(f"ffprobe -v error -show_entries format=duration -of csv=p=0 {f}; ffmpeg -hide_banner -i {f} -af volumedetect,silencedetect=n=-40dB:d=0.7 -f null - 2>&1|grep -E 'volume:|silence_'",shell=True,capture_output=True,text=True).stdout)
r=json.loads(s.run(["curl","-s","https://api.elevenlabs.io/v1/speech-to-text","-F","model_id=scribe_v1","-F",f"file=@{f}"],capture_output=True).stdout)
print(r.get("language_code"),r.get("text"));print([(w["text"],w["start"],round(w.get("logprob",0),2)) for w in r.get("words",[]) if w["type"]=="word" and (w["start"]<3 or w.get("logprob",0)<-.4)])
