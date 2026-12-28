import json,re,subprocess as s,urllib.request as u
from concurrent.futures import ThreadPoolExecutor as P
exec(open('src/emenda.py').read().split('b=rd(')[0])
API="https://api.elevenlabs.io/v1/"
H=json.load(open('/tmp/claude-0/s/031942024762/scratchpad/h.json'))['history']
ref=[h for h in H if any('VOG' in (x.get('voice_name') or '') for x in h.get('dialogue') or [])][0]
T="""[excited][fast-paced] Vẽi aí a terceira Penca Turfe Online! Reúna sua torcida e venha fazer parte de uma das grandes festas do Quarto de Milha!

[excited][fast-paced] Oito e nove de janeiro de dois mil e vinte e sete, Jóquei Clube Cearense! Distância: trezentos e um metros, para potros inéditos, com o peso de quarenta e cinco quilos!

[energetic][fast-paced] Cento e cinquenta mil reais de premiação para o proprietário campeão, ou proporcional ao número de confirmações! Muita velocidade, adrenalina, emoção e grandes disputas!

[excited][fast-paced] Você é nosso convidado especial! Chame os amigos, mobilize sua torcida e venha prestigiar esse grande encontro do turfe nordestino! Terceira Penca Turfe Online! O turfe nos une, a emoção nos movimenta!

[excited][fast-paced] Dias oito e nove de janeiro, esperamos por você no Jóquei Clube Cearense!

[fast-paced] Realização: Turfe Online e Jóquei Clube Cearense!"""
def getref():
    f="src/quixelo/referencia.mp3";open(f,"wb").write(u.urlopen(API+f"history/{ref['history_item_id']}/audio",timeout=50).read());return f
def gen():
    q=u.Request(API+"text-to-speech/dVvfgwuNNviTdZB4tqJt?output_format=mp3_44100_128",json.dumps({"text":T,"model_id":"eleven_v4","voice_settings":{"stability":.5,"similarity_boost":1.0}}).encode(),{"Content-Type":"application/json"})
    try: x=u.urlopen(q,timeout=100)
    except u.HTTPError as e: raise SystemExit(f"{e.code} {e.read()[:400]}")
    print("custo",x.headers.get("character-cost"));f="narracao-estilo-quixelo.mp3";open(f,"wb").write(x.read());return f
def chk(a):
    fn,txt=a;f=fn();d=json.loads(s.run(["curl","-s",API+"speech-to-text","-F","model_id=scribe_v1","-F",f"file=@{f}"],capture_output=True).stdout)
    w=[x for x in d.get("words",[]) if x["type"]=="word"];x=rd(f);dur=len(x)/SR;n=len(re.sub(r"\[.*?\]","",txt))
    return f,"dur",round(dur,1),"letras/s",round(n/dur,1),d.get("language_code"),d.get("text"),[(i["text"],i["start"],i["end"],round(i.get("logprob",0),2)) for i in w[:3]],"inicio dB",env(x)[:35].round().astype(int)
for r in P(2).map(chk,[(getref,ref["dialogue"][0]["text"]),(gen,T)]): print(*r,sep="\n ")
