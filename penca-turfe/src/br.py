import json,subprocess as s,urllib.request as u
from concurrent.futures import ThreadPoolExecutor as P
API="https://api.elevenlabs.io/v1/"
T="[excited][fast-paced] Vem aí a terceira Penca Túrfi Online! Dias oito e nove de janeiro, no Jóquei Clube Cearense!"
def stt(f):
    d=json.loads(s.run(["curl","-s",API+"speech-to-text","-F","model_id=scribe_v1","-F",f"file=@{f}"],capture_output=True).stdout)
    return d.get("text") or d,[(i["text"],i["start"],i["end"],round(i.get("logprob") or 0,2)) for i in d.get("words",[]) if i["type"]=="word"][:7]
def g(kv):
    k,v=kv
    q=u.Request(API+f"text-to-speech/{v}?output_format=mp3_44100_128",json.dumps({"text":T,"model_id":"eleven_v4","language_code":"pt","voice_settings":{"stability":.5,"similarity_boost":1.0}}).encode(),{"Content-Type":"application/json"})
    try: x=u.urlopen(q,timeout=50)
    except u.HTTPError as e: return k,e.code,e.read()[:300]
    a=f"src/br/{k}.mp3";o=f"src/br/{k}-VOG.mp3";open(a,"wb").write(x.read());c=x.headers.get("character-cost")
    r=s.run(["curl","-s","-D","-","-o",o,API+"speech-to-speech/dVvfgwuNNviTdZB4tqJt?output_format=mp3_44100_128","-F","model_id=eleven_multilingual_sts_v2","-F",'voice_settings={"stability":0.5,"similarity_boost":0.9,"style":0.0}',"-F",f"audio=@{a}"],capture_output=True,text=True).stdout
    h=[l for l in r.splitlines() if l.startswith("HTTP") or "cost" in l.lower()]
    if "audio" not in s.run(["file",o],capture_output=True,text=True).stdout.lower(): return k,c,h,open(o,errors="replace").read()[:400]
    return k,"tts",c,h,stt(a),stt(o),s.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",o],capture_output=True,text=True).stdout
with P(2) as p:
    for r in p.map(g,[("animado","HR2TRGmi4QbMsO5omv7l"),("confiante","rpNe0HOx7heUulPiOEaG")]): print(*r,sep="\n  ")
