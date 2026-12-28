import json,subprocess as s,numpy as np,urllib.request as u
from concurrent.futures import ThreadPoolExecutor as P
exec(open('src/emenda.py').read().split('b=rd(')[0])
R=" a terceira Penca Túrfi Online!"
V={"1":"[serious][fast-paced] Vêin aí"+R,"2":"[serious][fast-paced] Vẽi aí"+R,"3":"[serious][fast-paced] Vêiaí"+R,"4":"[serious][fast-paced] Vein-aí"+R,"5":"[serious][fast-paced] Vêi aí"+R,"6":"[serious][fast-paced] Vêinhaí"+R}
def g(kv):
    k,t=kv
    q=u.Request("https://api.elevenlabs.io/v1/text-to-speech/dVvfgwuNNviTdZB4tqJt?output_format=mp3_44100_128",json.dumps({"text":t,"model_id":"eleven_v4","language_code":"pt","voice_settings":{"stability":.5,"similarity_boost":1.0}}).encode(),{"Content-Type":"application/json"})
    try: x=u.urlopen(q,timeout=50)
    except u.HTTPError as e: return k,e.code,e.read()[:300]
    f=f"src/vein/{k}.mp3";open(f,"wb").write(x.read())
    return k,t[23:32],x.headers.get("character-cost"),*chk(f)
def chk(f):
    d=json.loads(s.run(["curl","-s","https://api.elevenlabs.io/v1/speech-to-text","-F","model_id=scribe_v1","-F",f"file=@{f}"],capture_output=True).stdout)
    w=[(w["text"],w["start"],w["end"],round(w.get("logprob",0),2)) for w in d.get("words",[]) if w["type"]=="word"]
    e=env(rd(f));return d.get("text"),w[:3],e[int(w[0][1]/.02):int(w[1][2]/.02)+2].round().astype(int)
with P(4) as p:
    for r in p.map(g,V.items()): print(*r,sep="\n  ")
print("atual A",*chk("abertura-seria-A-terceira.mp3"),sep="\n  ")
