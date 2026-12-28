# Trilha + efeitos. A narracao entra sem nenhum processamento (so um ganho linear igual na mixagem toda).
import subprocess,sys,re,numpy as np
from scipy.signal import butter,sosfilt
SR=48000;R='/home/user/Prefeito-/penca-turfe/';DUR=47.36;N=int(round(DUR*SR));rng=np.random.default_rng(7)
def load(p,ss=0):
    b=subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).astype(np.float64)
def flt(x,f,k): return sosfilt(butter(2,f,k,fs=SR,output='sos'),x,axis=0)
def add(bus,x,t,g=1.,pan=0.):
    if x.ndim==1: x=np.stack([x,x],1)
    x=x*np.array([1-max(pan,0),1+min(pan,0)])*g
    i=int(round(t*SR));j=max(0,-i);i=max(i,0);n=min(len(x)-j,N-i)
    if n>0: bus[i:i+n]+=x[j:j+n]
T=lambda d:np.arange(int(d*SR))/SR
nz=lambda d:rng.standard_normal((int(d*SR),2))
def fade(x,a=.005,b=.03):
    a=int(a*SR);b=int(b*SR);x=x.copy();x[:a]*=np.linspace(0,1,a)[:,None];x[-b:]*=np.linspace(1,0,b)[:,None];return x
def boom(d=1.6,f0=95,f1=36):
    t=T(d);ph=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*16))/SR
    return np.tanh(1.8*np.sin(ph))*np.exp(-t*3.2)+.25*flt(rng.standard_normal(len(t)),700,'low')*np.exp(-t*22)
def taiko(d=.6,f=74):
    t=T(d);ph=2*np.pi*np.cumsum(f*(1+.9*np.exp(-t*30)))/SR
    return np.sin(ph)*np.exp(-t*9)+.35*flt(rng.standard_normal(len(t)),[180,1400],'band')*np.exp(-t*38)
def swish(d,lo,hi,peak=.5):   # ar cortado, centro varrendo
    t=T(d);u=t/d;x=nz(d);o=np.zeros_like(x);k=6
    fc=np.geomspace(lo,hi,k)
    for i,f in enumerate(fc): o+=flt(x,[f*.7,min(f*1.4,20000)],'band')*np.exp(-((u-(peak+(i/(k-1)-.5)*.35))/.16)**2)[:,None]
    return fade(o/np.abs(o).max())
def riser(d): 
    t=T(d);u=t/d;x=flt(nz(d),[300,5000],'band')*(u**3)[:,None];s=np.sin(2*np.pi*np.cumsum(90+240*u**2)/SR)*u**3
    x=x/np.abs(x).max()+.5*s[:,None];return fade(x/np.abs(x).max(),.01,.012)
hoof=load(R+'src/galope.mp3');wh=load(R+'src/whoosh.mp3');tor=load(R+'src/torcida.mp3');mus=load(R+'src/musica.mp3')
unit=lambda x:x/np.abs(x).max()
hoof,wh,tor=unit(hoof),unit(wh),unit(tor)
def fx(tr):  # (som, antecedencia ate o corte, ganho)
    if tr=='horse': h=hoof[int(.4*SR):int(1.3*SR)]*np.exp(-((T(.9)-.45)/.2)**2)[:,None];s=unit(np.tanh(2.5*h)*1.+.6*swish(.9,120,900));return s,.45,.95
    if tr=='dust': return unit(flt(nz(1.0),[250,2600],'band')*np.exp(-((T(1.0)-.42)/.2)**2)[:,None]),.42,.42
    if tr=='whip': return swish(.36,900,7000),.18,.55
    if tr=='dive': t=T(.75);s=swish(.75,2500,160,.55)+.8*(np.sin(2*np.pi*np.cumsum(260*np.exp(-t*4)+40)/SR)*np.sin(np.pi*t/.75))[:,None];return unit(s),.42,.6
    if tr=='eye': return unit(swish(1.0,3200,110,.5)+.5*boom(1.0,60,30)[:,None]*np.linspace(0,1,int(SR))[:,None]),.6,.6
    if tr=='gate':
        o=np.zeros((int(.7*SR),2))
        for dt,g in((.05,.6),(.11,1.)):
            t=T(.45);c=sum(np.sin(2*np.pi*f*t+f)*np.exp(-t*q) for f,q in((410,26),(987,32),(1733,40),(2790,55),(3620,60)));c=c*.35+flt(rng.standard_normal(len(t)),[500,6000],'band')*np.exp(-t*60)+.9*np.sin(2*np.pi*88*t)*np.exp(-t*18)
            i=int(dt*SR);o[i:i+len(c)]+=c[:,None]*g
        return unit(o),.11,.6
    if tr=='ramp': return np.vstack([riser(.55),np.zeros((10,2))]),.55,.45
src=open(R+'edicao/montagem.py').read()
CUTS=[(float(a),b) for a,b in re.findall(r"^T\(([\d.]+),.*?,(?:'(\w+)'|None)\),$",src,re.M)]
assert len(CUTS)==41,len(CUTS)
M=np.zeros((N,2));P=np.zeros((N,2));F=np.zeros((N,2));H=np.zeros((N,2));V=np.zeros((N,2))
t=np.arange(N)/SR
# musica: some no premio e volta com tudo em "Muita velocidade"
mm=mus[:N] if len(mus)>=N else np.pad(mus,((0,N-len(mus)),(0,0)))
env=np.interp(t,[0,.05,16.0,16.32,19.9,22.0,22.34,43.6,43.9,46.6,47.36],[1,1,1,0,0,.35,1.15,1.15,.75,.75,0])
M+=mm/np.sqrt((mm**2).mean())*env[:,None]
bo,tk=boom(),taiko()
for x in(0,1.40,6.35,9.60,16.42,22.34,24.95,30.85,34.36,37.50,41.05,43.88,44.78,45.56): add(P,bo,x,.9)
for a,b in((2.75,9.5),(12.4,16.2),(22.34,26.4),(28.6,34.2),(37.5,43.7)):
    q=60/140
    for i in range(int((b-a)/q)): add(P,tk,a+i*q,[.55,.22,.35,.28][i%4],[-.25,.25][i%2])
add(P,riser(1.2),15.15,.35);add(P,riser(1.9),20.42,.45);add(P,bo,17.42,.8)      # crava em R$ 150 MIL
tick=flt(rng.standard_normal(int(.03*SR)),[1800,7000],'band')*np.exp(-T(.03)*180);tick=unit(tick)
for a,b,n in((11.4,12.2,16),(14.9,15.45,10),(16.55,17.40,18)):
    for u in np.linspace(0,1,n): add(F,tick,a+(b-a)*(u**1.6),.13)
fxt=[]
for x,tr in CUTS:
    if tr: s,pre,g=fx(tr);add(F,s,x-pre,g);fxt.append((x,tr))
assert len(fxt)==40
# cascos: em todo plano com cavalo correndo; volume de acordo com o plano
ho=np.tile(hoof[int(.2*SR):int(5.8*SR)],(9,1));e=[(0,.9),(2.7,.9),(2.8,.25),(3.9,.3),(6.35,1),(7.5,.8),(7.65,0),(12.36,0),(13.1,.9),(16.2,.9),(16.4,.3),(18.5,.5),(19.9,0),(21.1,.1),(21.5,.5),(22.3,.7),(22.4,1.1),(26.4,1.1),(26.6,.25),(28.6,.5),(32.1,.9),(36.4,.9),(39.2,.8),(39.4,0),(40.2,.8),(41.0,.8),(41.3,0),(43.9,0),(44.1,.3),(46.5,0),(47.36,0)]
H+=ho[:N]*np.interp(t,*zip(*e))[:,None]
for a,g in((2.6,.6),(26.4,.5),(28.7,.9),(35.9,1.)):
    c=fade(tor,.5,1.2);add(H,c,a,g*.7)
vo=load(R+'narracao-FINAL-VOG-brasileiro.mp3');v=np.zeros((N,2));n=min(N,len(vo));v[:n]=vo[:n]
# fundo abre espaco para a voz (so o FUNDO e abaixado)
w=int(.03*SR);lv=np.sqrt(np.convolve((v**2).mean(1),np.ones(w)/w,'same'));on=(lv>.02).astype(float)
k=int(.16*SR);on=np.clip(np.convolve(on,np.ones(k)/k,'same')*1.6,0,1)[:,None]
rms=np.sqrt((v[lv>.02]**2).mean());db=lambda x:10**(x/20)
bed=M*rms*db(-15)*(1-on*.42)
low=P*db(-15)*(1-on*.30);sfx=F*db(-13)*(1-on*.38);amb=H*db(-19)*(1-on*.40)
fundo=flt(bed+low+sfx+amb,28,'high')
mix=v+fundo;pk=np.abs(mix).max();g=min(2**.5,db(-1.0)/pk);mix*=g
mid=flt(flt(v,300,'high'),4000,'low');mb=flt(flt(fundo,300,'high'),4000,'low');worst=[]
for a in np.arange(0,DUR-.5,.5):
    i=slice(int(a*SR),int((a+.5)*SR))
    if on[i].mean()>.9: worst.append((20*np.log10(np.sqrt((v[i]**2).mean()/(fundo[i]**2).mean())),20*np.log10(np.sqrt((mid[i]**2).mean()/(mb[i]**2).mean())),a))
print('ganho geral dB',20*np.log10(g),'pico',np.abs(mix).max(),'n',len(mix)/SR)
print('voz-fundo dB: menor',sorted(worst)[:4],'mediana',np.median([x[0] for x in worst]),'| faixa da fala menor',min(x[1] for x in worst),'mediana',np.median([x[1] for x in worst]))
print('residuo voz',np.abs(mix/g-fundo-v).max())
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le',sys.argv[1]],input=mix.astype(np.float32).tobytes(),check=True)
if len(sys.argv)>2:   # so o instrumental (musica + percussao + efeitos), no mesmo volume do video
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','256k',sys.argv[2]],input=(fundo*g).astype(np.float32).tobytes(),check=True)
