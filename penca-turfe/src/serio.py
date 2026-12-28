import json,subprocess as s,urllib.request as u
from concurrent.futures import ThreadPoolExecutor as P
V={"1":("[serious][fast-paced] Vem aí a terceira Penca Túrfi Online!",.5),
"2":("[confident][deep voice][fast-paced] Vem aí a terceira Penca Túrfi Online!",1.0),
"3":("[serious][booming voice][fast-paced] Vem aí a grande Penca Túrfi Online!",.5),
"4":("[confident][deep voice][fast-paced] Vem aí a grande Penca Túrfi Online!",1.0)}
def g(kv):
    k,(t,st)=kv
    q=u.Request("https://api.elevenlabs.io/v1/text-to-speech/dVvfgwuNNviTdZB4tqJt?output_format=mp3_44100_128",json.dumps({"text":t,"model_id":"eleven_v4","language_code":"pt","voice_settings":{"stability":st,"similarity_boost":1.0}}).encode(),{"Content-Type":"application/json"})
    try: x=u.urlopen(q,timeout=50)
    except u.HTTPError as e: return k,e.code,e.read()[:300]
    f=f"src/serio/{k}.mp3";open(f,"wb").write(x.read())
    d=json.loads(s.run(["curl","-s","https://api.elevenlabs.io/v1/speech-to-text","-F","model_id=scribe_v1","-F",f"file=@{f}"],capture_output=True).stdout)
    return k,x.headers.get("character-cost"),d.get("text"),[(w["text"],w["start"],w["end"],round(w.get("logprob",0),2)) for w in d.get("words",[]) if w["type"]=="word"]
for r in P(4).map(g,V.items()): print(*r)
