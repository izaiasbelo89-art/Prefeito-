import json,subprocess as s,numpy as np
from concurrent.futures import ThreadPoolExecutor as P
exec(open('src/emenda.py').read().split('b=rd(')[0])
sp=lambda x:20*np.log10(np.sqrt(np.mean(x[np.abs(x)>.02]**2)))
b=rd("narracao-penca-VOG-texto-fiel.mp3")
z=int((3.57-.12)*SR);body=b[z:]
print("nivel no corte",env(b)[int(3.35/.02):int(3.62/.02)].round().astype(int))
def m(a):
    n,f0=a;o=rd(f0);v=np.where(env(o)>-38)[0];o=o[max(0,v[0]-3)*882:(v[-1]+6)*882].copy()
    o=np.clip(o*10**((sp(b[:z])-sp(o))/20),-.97,.97);f=int(.02*SR);o[-f:]*=np.linspace(1,0,f)
    y=np.concatenate([o,np.zeros(int(.1*SR),np.float32),body]).astype(np.float32);out=f"narracao-FINAL-{n}.mp3"
    s.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-b:a","192k",out],input=y.tobytes())
    d=json.loads(s.run(["curl","-s","https://api.elevenlabs.io/v1/speech-to-text","-F","model_id=scribe_v1","-F",f"file=@{out}"],capture_output=True).stdout)
    return out,round(len(y)/SR,1),"emenda",round(len(o)/SR+.1,2),d.get("text")
for r in P(2).map(m,[("A-terceira","abertura-seria-A-terceira.mp3"),("B-grande","abertura-seria-B-grande.mp3")]): print(*r)
