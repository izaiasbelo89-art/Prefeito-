# Voz aprovada intacta + forro (so instrumental) + efeitos discretos ligados as acoes
import subprocess,sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve as fc
DUR=1457/30
SR=48000;N=int(round(DUR*SR));B=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../';rng=np.random.default_rng(5)
def load(p,ss=0): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
flt=lambda x,f,k:sosfilt(butter(2,f,k,fs=SR,output='sos'),x,axis=0);db=lambda x:10**(x/20);T=lambda d:np.arange(int(d*SR))/SR;unit=lambda x:x/np.abs(x).max()
def add(b,x,t,g):
    i=int(t*SR);j=max(0,-i);i=max(0,i);n=min(len(x)-j,N-i)
    if n>0: b[i:i+n]+=x[j:j+n]*g
def faixa(d=.42,lo=500,hi=3200,sg=1):  # faixa passando: ar leve, de um lado para o outro
    t=T(d);u=t/d;x=rng.standard_normal((len(t),2));o=sum(flt(x,[f*.75,f*1.35],'band')*np.exp(-((u-c)/.2)**2)[:,None] for f,c in zip(np.geomspace(lo,hi,5),np.linspace(.3,.65,5)))
    p=.5+sg*.35*(u*2-1);return unit(o*np.c_[1-p,p]*np.sin(np.pi*u)[:,None])
def papel(d=.26):
    t=T(d);x=flt(rng.standard_normal((len(t),2)),[1400,7000],'band');g=np.repeat(rng.uniform(.15,1,int(d*90)+1),SR//90)[:len(t)];return unit(x*g[:,None]*(np.exp(-t*13)*(1-np.exp(-t*160)))[:,None])
def encaixe(f=150):
    t=T(.16);k=np.sin(2*np.pi*f*t)*np.exp(-t*42)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*70)+.35*flt(rng.standard_normal(len(t)),[900,4500],'band')*np.exp(-t*130);return unit(np.c_[k,k])
def portao():
    t=T(.4);k=sum(np.sin(2*np.pi*f*t+f)*np.exp(-t*q) for f,q in((410,28),(987,36),(1733,46),(2790,60)))*.35+np.sin(2*np.pi*90*t)*np.exp(-t*20);return unit(np.c_[k,k])
F=np.zeros((N,2))
# (tempo, som, ganho)
def risca(d,f0=900,f1=2600):  # traco percorrendo o contorno / a rota
    t=T(d);u=t/d;x=flt(rng.standard_normal((len(t),2)),[1800,7500],'band');ton=np.sin(2*np.pi*np.cumsum(np.geomspace(f0,f1,len(t)))/SR)[:,None]*.10;e=(np.minimum(u/.08,1)*np.minimum((1-u)/.18,1)*(.45+.55*u))[:,None];return unit((x*.35+ton)*e)
def baque(f=62,d=.7):
    t=T(d);k=np.sin(2*np.pi*(f*t+26*(1-np.exp(-t*22))/22*2.2))*np.exp(-t*7.5);k=k+.22*flt(rng.standard_normal(len(t)),[300,2600],'band')*np.exp(-t*38);return unit(np.c_[k,k])
def brilho(d=1.):
    t=T(d);k=sum(np.sin(2*np.pi*f*t+i)*np.exp(-t*(3.2+i))*(1-np.exp(-t*60)) for i,f in enumerate((2093,2637,3136,4186)));return unit(np.c_[k,np.roll(k,300)])
# faixas nas trocas principais
for i,(t,g) in enumerate([(2.60,.8),(3.80,.6),(4.95,.6),(6.12,.7),(7.38,1.),(11.16,1.),(12.72,.7),(13.96,.6),(16.10,1.),(22.06,1.),(23.26,.8),(24.06,.7),(24.80,.8),(25.66,.7),(26.26,.9),(28.46,.6),(30.68,.6),(34.10,1.),(36.22,.6),(37.32,.7),(39.08,.8),(40.88,.6)]): add(F,faixa(sg=[1,-1][i%2]),t,g)
add(F,risca(.75),.08,.55);add(F,baque(),.98,.75);add(F,brilho(),1.42,.22)                 # logo da abertura
add(F,risca(1.65,500,1900),8.38,.55);add(F,baque(58),10.26,.95);add(F,risca(.6,1200,2400),10.04,.28)  # rota, pino e contorno da pista
add(F,portao(),.52,.95);add(F,portao(),11.72,.45);add(F,baque(52,.9),16.52,1.);add(F,brilho(),17.38,.20)
for t,f,g in((3.2,120,.7),(5.44,120,.6),(8.0,170,.5),(8.42,185,.5),(8.68,150,.5),(15.02,110,.9),(18.54,150,.55),(19.98,150,.55),(24.30,120,.7),(29.02,130,.5),(30.06,130,.5),(32.50,110,.8),(39.68,140,.7),(42.22,130,.7)): add(F,encaixe(f),t,g)
add(F,risca(.6),34.30,.4);add(F,baque(),35.0,.5);add(F,risca(.55),44.34,.4);add(F,baque(56,.9),45.0,.7);add(F,encaixe(120),45.72,.8);add(F,brilho(),45.32,.18)
G=unit(load(B+'src/galope.mp3',.2));C=unit(load(B+'src/torcida.mp3'))
def cama(x,a,b,g):
    n=int((b-a)*SR);x=np.tile(x,(n//len(x)+1,1))[:n];t=np.arange(n)/SR;add(F,x*np.clip(np.minimum(t/.12,(b-a-t)/.25),0,1)[:,None],a,g)
for a,b,g in((.62,2.7,.55),(3.95,7.5,.35),(12.86,16.2,.32),(22.24,26.4,.55),(30.9,34.2,.34),(37.5,39.2,.36)): cama(G,a,b,g)
for a,b,g in((2.74,3.95,.35),(24.2,24.95,.4),(26.42,30.8,.26),(36.36,37.5,.3)): cama(C,a,b,g)
v=np.zeros((N,2));vo=load(B+'narracao-FINAL-VOG-brasileiro.mp3')*2**.5;n=min(N,len(vo));v[:n]=vo[:n]
# a musica termina em 50,72 s do arquivo: antes da vinheta do TikTok (51,0 s)
MUS=sys.argv[2] if len(sys.argv)>2 else B+'v3/trilha/forro-instrumental.mp3'
m=load(MUS,2.15)[:N];m=np.pad(m,((0,N-len(m)),(0,0)));m=flt(m,45,'high');t=np.arange(N)/SR
# abre um espaco na regiao da fala (1-4 kHz)
m=m-.45*flt(m,[1000,3800],'band');m/=np.sqrt((m**2).mean());m*=(np.interp(t,[0,.45,DUR-1.3,DUR-.05],[.0,1,1,0]))[:,None]
w=int(.03*SR);lv=np.sqrt(np.maximum(fc((v**2).mean(1),np.ones(w)/w,'same'),0));rms=np.sqrt((v[lv>.03]**2).mean())
on=(lv>.03).astype(float);k=int(.30*SR);on=np.clip(fc(on,np.ones(k)/k,'same')*1.5,0,1)[:,None]
fundo=m*rms*db(-10.5)*(1-on*.36)+F*rms*db(-3)*(1-on*.35)
fundo*=np.interp(t,[0,DUR-1.0,DUR-.03],[1,1,0])[:,None];mix=v+fundo;g=min(1,db(-1)/np.abs(mix).max());mix*=g
band=lambda x:flt(flt(x,300,'high'),4000,'low');a,b=band(v),band(fundo);r=[10*np.log10((a[i:i+SR//2]**2).mean()/(b[i:i+SR//2]**2).mean()) for i in range(0,N-SR//2,SR//2) if on[i:i+SR//2].mean()>.9]
print('ganho dB %.2f pico %.3f dur %.3f | voz acima do fundo na faixa da fala: min %.1f mediana %.1f'%(20*np.log10(g),np.abs(mix).max(),len(mix)/SR,min(r),np.median(r)))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le',sys.argv[1]],input=mix.astype(np.float32).tobytes(),check=True)
