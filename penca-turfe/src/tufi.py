import json,subprocess as s,urllib.request as u
from concurrent.futures import ThreadPoolExecutor as P
A="[excited][fast-paced] Vẽi aí a terceira Penca "
V={"1":"Tufi Online!","2":"Túfi Onláini!","3":"Túfii, Onláini!","4":"Tur-fi Onláini!","5":"Tufí Onlaine!"}
def g(kv):
    k,t=kv
    q=u.Request("https://api.elevenlabs.io/v1/text-to-speech/dVvfgwuNNviTdZB4tqJt?output_format=mp3_44100_128",json.dumps({"text":A+t,"model_id":"eleven_v4","language_code":"pt","voice_settings":{"stability":.5,"similarity_boost":1.0}}).encode(),{"Content-Type":"application/json"})
    try: x=u.urlopen(q,timeout=50)
    except u.HTTPError as e: return k,e.code,e.read()[:300]
    f=f"src/tufi/{k}.mp3";open(f,"wb").write(x.read())
    o=[]
    for m in("scribe_v1","scribe_v2"):
        d=json.loads(s.run(["curl","-s","https://api.elevenlabs.io/v1/speech-to-text","-F",f"model_id={m}","-F","timestamps_granularity=character","-F","language_code=por","-F",f"file=@{f}"],capture_output=True).stdout)
        w=[i for i in d.get("words",[]) if i["type"]=="word"]
        o.append((d.get("text") or d,[(i["text"],i["start"],i["end"],round(i.get("logprob") or 0,2)) for i in w[-2:]]))
    return k,t,x.headers.get("character-cost"),*o
with P(4) as p:
    for r in p.map(g,V.items()): print(*r,sep="\n  ")
