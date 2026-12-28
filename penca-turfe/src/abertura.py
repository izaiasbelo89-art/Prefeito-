import json,base64,subprocess,urllib.request as u
from concurrent.futures import ThreadPoolExecutor as P
V={"A":"[excited] Vem aí... a terceira Penca Túrfi Online!","B":"[excited] Vêin aíí, a terceira Penca Túrfi Online!","C":"[excited] Vem a-í! A terceira Penca Túrfi Online!","D":"[excited] Vein, aí, a terceira Penca Túrfi Online!"}
def g(kv):
    k,t=kv
    q=u.Request("https://api.elevenlabs.io/v1/text-to-speech/dVvfgwuNNviTdZB4tqJt?output_format=mp3_44100_128",json.dumps({"text":t,"model_id":"eleven_v4","language_code":"pt","voice_settings":{"stability":0.5,"similarity_boost":1.0}}).encode(),{"Content-Type":"application/json"})
    try: x=u.urlopen(q,timeout=100)
    except u.HTTPError as e: return k,e.read()[:300]
    f=f"src/abertura/{k}.mp3";open(f,"wb").write(x.read());c=x.headers.get("character-cost")
    o=[]
    for a in ([],["-F","language_code=por"]):
        d=json.loads(subprocess.run(["curl","-s","https://api.elevenlabs.io/v1/speech-to-text","-F","model_id=scribe_v1",*a,"-F",f"file=@{f}"],capture_output=True).stdout)
        o.append((d.get("language_code"),d.get("text")))
        w=[(i["text"],i["start"],i["end"],round(i.get("logprob",0),2)) for i in d.get("words",[]) if i["type"]=="word"][:3]
    v=subprocess.run(f"ffprobe -v error -show_entries format=duration -of csv=p=0 {f}; ffmpeg -hide_banner -i {f} -af volumedetect -f null - 2>&1|grep mean_",shell=True,capture_output=True,text=True).stdout
    return k,c,o,w,v
for r in P(4).map(g,V.items()): print(*r,sep="\n ")
