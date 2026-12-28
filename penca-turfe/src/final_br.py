import json,re,subprocess as s,urllib.request as u
API="https://api.elevenlabs.io/v1/"
T=re.search(r'T="""(.*?)"""',open('src/corrigida.py').read(),re.S).group(1).replace("Vẽi aí","Vem aí").replace("Turfe","Túrfi").replace("turfe","túrfi")
open("src/final_br/texto.txt","w").write(T)
def stt(f):
    d=json.loads(s.run(["curl","-s",API+"speech-to-text","-F","model_id=scribe_v1","-F",f"file=@{f}"],capture_output=True).stdout);return d.get("text") or str(d)
def info(f): return s.run(f"ffprobe -v error -show_entries format=duration -of csv=p=0 {f}; ffmpeg -hide_banner -i {f} -af volumedetect,silencedetect=n=-40dB:d=0.8 -f null - 2>&1|grep -E 'volume:|silence_d'",shell=True,capture_output=True,text=True).stdout
q=u.Request(API+"text-to-speech/rpNe0HOx7heUulPiOEaG?output_format=mp3_44100_128",json.dumps({"text":T,"model_id":"eleven_v4","language_code":"pt","voice_settings":{"stability":.5,"similarity_boost":1.0}}).encode(),{"Content-Type":"application/json"})
try: x=u.urlopen(q,timeout=100)
except u.HTTPError as e: raise SystemExit(f"{e.code} {e.read()[:400]}")
a="src/final_br/base.mp3";open(a,"wb").write(x.read());t=stt(a)
print("tts",x.headers.get("character-cost"),info(a),t)
n=t.lower();miss=[k for k in("vem aí","reúna","301|trezentos","potros","45|quarenta","150|cento","adrenalina","convidado","nordestino","nos une","esperamos","realização") if not re.search(k,n)]
if miss: raise SystemExit(f"faltou {miss}; nao converti")
o="narracao-FINAL-VOG-brasileiro.mp3"
r=s.run(["curl","-s","-D","-","-o",o,API+"speech-to-speech/dVvfgwuNNviTdZB4tqJt?output_format=mp3_44100_128","-F","model_id=eleven_multilingual_sts_v2","-F",'voice_settings={"stability":0.5,"similarity_boost":0.9,"style":0.0}',"-F",f"audio=@{a}"],capture_output=True,text=True).stdout
print([l for l in r.splitlines() if l.lower().startswith(("http","character-cost"))]);print(info(o),stt(o))
