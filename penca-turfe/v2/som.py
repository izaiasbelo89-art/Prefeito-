# Voz aprovada intacta + forro (so instrumental) + efeitos discretos ligados as acoes
import subprocess,sys,numpy as np
from scipy.signal import butter,sosfilt
from dados import *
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
for i,(t,g) in enumerate([(1.10,.7),(2.62,.9),(4.80,.7),(6.14,.6),(7.40,.7),(9.12,.7),(12.70,.8),(22.10,.9),(23.60,.6),(24.84,.6),(26.30,.6),(30.66,.9),(34.16,.8),(36.24,.8),(37.34,.8),(39.08,.9),(43.72,.8)]): add(F,faixa(sg=[1,-1][i%2]),t,g)
for t,g in((7.56,.8),(16.18,.9),(16.74,.6),(26.52,.9),(28.72,.8),(29.54,.8),(40.90,.8)): add(F,papel(),t,g)
for t,f,g in((1.34,130,.8),(3.05,120,.8),(6.44,120,.9),(8.0,170,.6),(8.42,185,.6),(9.62,150,.6),(14.62,135,1.),(16.62,95,1.),(18.48,170,.5),(19.94,170,.5),(31.12,110,.8),(36.80,130,.7),(41.08,140,.8),(44.74,150,.7),(45.56,150,.7),(46.44,120,.7)): add(F,encaixe(f),t,g)
add(F,portao(),11.0,.55)
h=unit(load(B+'src/galope.mp3',.2))
for _,a,b,_2 in FILMAGENS:
    n=int((b-a)*SR);t=np.arange(n)/SR;add(F,h[:n]*np.clip(np.minimum(t/.08,(b-a-t)/.2),0,1)[:,None],a,.55)
v=np.zeros((N,2));vo=load(B+'narracao-FINAL-VOG-brasileiro.mp3')*2**.5;n=min(N,len(vo));v[:n]=vo[:n]
MUS=sys.argv[2] if len(sys.argv)>2 else B+'v2/trilha/forro-instrumental.mp3'
m=load(MUS,4.66)[:N];m=np.pad(m,((0,N-len(m)),(0,0)));m=flt(m,45,'high');t=np.arange(N)/SR
# abre um espaco na regiao da fala (1-4 kHz)
m=m-.45*flt(m,[1000,3800],'band');m/=np.sqrt((m**2).mean());m*=(np.interp(t,[0,.04,DUR-.35,DUR],[0,1,1,0]))[:,None]
w=int(.03*SR);lv=np.sqrt(np.convolve((v**2).mean(1),np.ones(w)/w,'same'));rms=np.sqrt((v[lv>.03]**2).mean())
on=(lv>.03).astype(float);k=int(.30*SR);on=np.clip(np.convolve(on,np.ones(k)/k,'same')*1.5,0,1)[:,None]
fundo=m*rms*db(-9)*(1-on*.36)+F*rms*db(-3)*(1-on*.35)
mix=v+fundo;g=min(1,db(-1)/np.abs(mix).max());mix*=g
band=lambda x:flt(flt(x,300,'high'),4000,'low');a,b=band(v),band(fundo);r=[10*np.log10((a[i:i+SR//2]**2).mean()/(b[i:i+SR//2]**2).mean()) for i in range(0,N-SR//2,SR//2) if on[i:i+SR//2].mean()>.9]
print('ganho dB %.2f pico %.3f dur %.3f | voz acima do fundo na faixa da fala: min %.1f mediana %.1f'%(20*np.log10(g),np.abs(mix).max(),len(mix)/SR,min(r),np.median(r)))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le',sys.argv[1]],input=mix.astype(np.float32).tobytes(),check=True)
