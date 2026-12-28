import subprocess as s,numpy as np
SR=44100
def rd(f): return np.frombuffer(s.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).copy()
def env(x,n=882): return np.array([20*np.log10(np.sqrt(np.mean(x[i:i+n]**2))+1e-9) for i in range(0,len(x)-n,n)])
LO,HI=137,166
b=rd("narracao-penca-VOG-v2.mp3");e=env(b)
print("base 2.2-3.2s",e[120:190].round().astype(int))
c=LO+int(np.argmin(e[LO:HI]));print("corte",c*.02,e[c]);body=b[c*882:]
sp=lambda x:20*np.log10(np.sqrt(np.mean(x[np.abs(x)>.02]**2)))
for n,k in enumerate("B",1):
    o=rd(f"src/abertura/{k}.mp3");eo=env(o);v=np.where(eo>-35)[0];end=min(len(o),(v[-1]+4)*882);o=o[max(0,v[0]-4)*882:end]
    o=o*10**((sp(b[:c*882])-sp(o))/20);o=np.clip(o,-.97,.97)
    f=int(.03*SR);o[-f:]*=np.linspace(1,0,f);bd=body.copy();bd[:f]*=np.linspace(0,1,f)
    y=np.concatenate([o,np.zeros(int(.18*SR),np.float32),bd])
    out=f"narracao-penca-VOG-v2-final.mp3"
    s.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-b:a","192k",out],input=y.astype(np.float32).tobytes())
    r=s.run(["curl","-s","https://api.elevenlabs.io/v1/speech-to-text","-F","model_id=scribe_v1","-F",f"file=@{out}"],capture_output=True,text=True).stdout
    import json;print(out,round(len(y)/SR,1),"emenda",round(len(o)/SR,2),json.loads(r).get("text"))
