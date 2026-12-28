import json,subprocess as s,numpy as np,urllib.request as u
exec(open('src/emenda.py').read().split('b=rd(')[0])
T="""[excited] Oito e nove de janeiro de dois mil e vinte e sete, Jóquei Clube Cearense!

[energetic] Distância: trezentos e um metros, para potros inéditos, com o peso de quarenta e cinco quilos!

[booming voice] Cento e cinquenta mil reais de premiação para o proprietário campeão, ou proporcional ao número de confirmações!

[excited] Muita velocidade, adrenalina, emoção e grandes disputas!"""
q=u.Request("https://api.elevenlabs.io/v1/text-to-speech/dVvfgwuNNviTdZB4tqJt?output_format=mp3_44100_128",json.dumps({"text":T,"model_id":"eleven_v4","language_code":"pt","voice_settings":{"stability":0.5,"similarity_boost":1.0}}).encode(),{"Content-Type":"application/json"})
try: x=u.urlopen(q,timeout=60)
except u.HTTPError as e: raise SystemExit(f"{e.code} {e.read()[:500]}")
print("custo",x.headers.get("character-cost"));open("src/meio-fiel.mp3","wb").write(x.read())
sp=lambda x:20*np.log10(np.sqrt(np.mean(x[np.abs(x)>.02]**2)))
a=json.load(open('src/narracao-penca-VOG-v2.json'));t=''.join(a['characters']);st=a['character_start_times_seconds']
b=rd("narracao-penca-VOG-v2.mp3");e=env(b)
def cut(w):
    z=st[t.index(w)];lo=int((z-.6)/.02);k=lo+int(np.argmin(e[lo:int((z+.12)/.02)]));print(w,z,k*.02,e[k]);return k*882
c0,c1,c2=cut("Reúna"),cut("Dias oito"),cut("Você é nosso")
def trim(o):
    v=np.where(env(o)>-38)[0];return o[max(0,v[0]-4)*882:(v[-1]+6)*882].copy()
def gain(o,ref): return np.clip(o*10**((sp(ref)-sp(o))/20),-.97,.97)
P=[gain(trim(rd("src/abertura/B.mp3")),b[:c0]),trim(b[c0:c1]),gain(trim(rd("src/meio-fiel.mp3")),b[c1:c2]),trim(b[c2:])]
f=int(.02*SR);y=[];pos=0
for i,p in enumerate(P):
    p[:f]*=np.linspace(0,1,f);p[-f:]*=np.linspace(1,0,f)
    if i: g=np.zeros(int(.25*SR),np.float32);y.append(g);pos+=len(g);print("emenda",round(pos/SR,2))
    y.append(p);pos+=len(p)
y=np.concatenate(y).astype(np.float32);out="narracao-penca-VOG-texto-fiel.mp3"
s.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-b:a","192k",out],input=y.tobytes())
print(round(len(y)/SR,1))
print(json.loads(s.run(["curl","-s","https://api.elevenlabs.io/v1/speech-to-text","-F","model_id=scribe_v1","-F",f"file=@{out}"],capture_output=True).stdout).get("text"))
