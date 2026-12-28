# uso: filme.py folha saida.jpg t1,t2,.. [col] | filme.py render saida.mp4 q0 q1
import sys,subprocess,os,functools
from base import *
import mapa,cenas,grafismo
from planos import *
FD=os.environ.get('FUNDO','fundo/');cv2.setNumThreads(1)
AZB=np.array([int(AZ[i:i+2],16) for i in(5,3,1)],np.float32)
YY=np.arange(H,dtype=np.float32)[:,None,None];XX=np.arange(W,dtype=np.float32)[None,:]
VIG=(1-.30*np.clip((((XX/W-.5)/.75)**2+((np.arange(H)[:,None]/H-.5)/.72)**2),0,1)**1.6)[...,None].astype(np.float32)
@functools.lru_cache(4)
def plano(i,n):   # filmagem tratada (azul transparente) + recorte dos cavalos
    if P[i][1]=='mapa':
        t=n/30;o=0;D=(-.005,-.003,-.001,.001,.003,.005) if 8.6<t<10.4 else (0,)
        for d in D: ce,l=cenas.camera(t+d);o=o+mapa.vista(ce,l,.42*cl((l-3)/6))[0]/len(D)
        g=o@np.array([.114,.587,.299],np.float32);o=g[...,None]+(o-g[...,None])*.55;az=.46;m=None;o=np.clip(o*1.45,0,255)
    else:
        a=int(np.ceil(T0[i]*30-1e-6));b=min(FIM,int(np.ceil(T0[i+1]*30-1e-6))+14)-1;n=max(max(0,a-10),min(b,n));f=f'{FD}{i:02d}_{n:04d}';o=cv2.imread(f+'.jpg').astype(np.float32);m=cv2.imread(f+'_m.png',0) if i else None;az=P[i][6]+.24
        x=np.clip(o/255,0,1);x=x*.55+.45*x*x*(3-2*x);g=(x@np.array([.114,.587,.299],np.float32))[...,None];o=(g+(x-g)*.62)*255;hv=(g+(x-g)*1.0)*255
        if m is not None: m=(m.astype(np.float32)/255)[...,None]
    if m is not None:   # cavalos recortados: menos azul que o fundo, para saltarem
        az2=az-.36;hv=hv*(1-az2)+AZB*az2;hv=(hv-92)*1.14+98
    if m is None and P[i][1]!='mapa': az-=.08
    o=o*(1-az)+AZB*az;o=(o-80)*1.12+80
    if P[i][1]!='mapa' and i in grafismo.VAZ: o=aplica(np.clip(o,0,255),um(lambda c,t:grafismo.fundo(c,t,i),max(T0[i],n/30)).astype(np.float32),0)
    if m is not None:
        o=o*(1-m)+np.clip(hv,0,255)*m;u=n/30-T0[i]   # traco de luz percorre o contorno dos cavalos
        if -.1<u<1.5:
            b=(m[...,0]>.5).astype(np.uint8);nc,lb,st,_=cv2.connectedComponentsWithStats(b);b=np.isin(lb,[z for z in range(1,nc) if st[z,4]>.3*st[1:,4].max() and (P[i][1]=='a' or st[z,2]>st[z,3])]).astype(np.uint8) if nc>1 else b;b=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((9,9),np.uint8));e=(cv2.dilate(b,np.ones((7,7),np.uint8))-b).astype(np.float32);e=cv2.GaussianBlur(e,(0,0),1.1);w=inclinada(lerp(-300,1500,eio(cl(u/.8))),200)[...,0]*(1-inclinada(lerp(-300,1500,eio(cl((u-.55)/.9))),260)[...,0]);e=e*w;gl=cv2.GaussianBlur(e,(0,0),9);o=o+(e[...,None]*np.array([255,240,215],np.float32)*.95+gl[...,None]*np.array([255,150,60],np.float32)*.9)
    return np.clip(o,0,255)*VIG,m
def camada(f,ts):   # desenha em varios instantes do obturador e tira a media (motion blur); mais amostras quando algo corre
    a,b=um(f,ts[0]),um(f,ts[-1]);n=0 if np.array_equal(a,b) else 13
    if not n: return a.astype(np.float32)
    ac=a.astype(np.float32)+b
    for k in range(1,n-1): ac+=um(f,lerp(ts[0],ts[-1],k/(n-1)))
    return ac/n
def um(f,t):
    a=np.zeros((H,W,4),np.uint8);s=skia.Surface.MakeRasterDirect(skia.ImageInfo.Make(W,H,skia.kBGRA_8888_ColorType,skia.kPremul_AlphaType),a);f(s.getCanvas(),t);return a
def aplica(o,L,sb=.5):
    al=L[...,3]
    if al.max()<2: return o
    if not sb: return o*(1-al[...,None]/255)+L[...,:3]
    s=cv2.GaussianBlur(cv2.resize(al,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),7);s=np.roll(cv2.resize(s,(W,H)),10,0)[...,None]/255   # sombra de profundidade
    o=o*(1-sb*s);return o*(1-al[...,None]/255)+L[...,:3]
def sombra(o,t):
    k=np.zeros((H,1,1),np.float32)
    for a,b,y0,y1,f in cenas.SOMBRA:
        w=min(cl((t-a)/.25) if a>0 else 1,cl((b-t)/.12) if b<47 else 1)
        if w>0: k=np.maximum(k,.45*f*w*np.clip(np.minimum((YY-y0+170)/170,(y1+170-YY)/170),0,1))
    k=k*k*(3-2*k) if 0 else k
    return o*(1-k)+AZB*.62*k
# transicoes: indice do plano que entra -> tipo
TR={1:'cavalo',2:'chicote',3:'chicote-',4:'chicote',5:'faixa',6:'mergulho',7:'cavalo',8:'chicote',9:'faixa',10:'funde',11:'faixa',12:'chicote',13:'cavalo',14:'chicote',15:'chicote',16:'faixa',17:'chicote-',18:'chicote',19:'funde',20:'faixa',21:'chicote',22:'chicote-',23:'cavalo',24:'chicote',25:'preto'}
DU=dict(cavalo=(4,7),chicote=(3,4),faixa=(5,7),mergulho=(6,6),funde=(5,6),preto=(8,12))   # quadros antes/depois do corte
def borrao(o,l):
    l=int(l)
    if l<3: return o
    s=cv2.resize(o,(W//2,H),interpolation=cv2.INTER_AREA);s=cv2.blur(s,(max(1,l//2),1));return cv2.resize(cv2.blur(s,(max(1,l//4),1)),(W,H))
def zoom(o,k,b=0,c=(540,960)):
    f=lambda k:cv2.warpAffine(o,np.float32([[k,0,c[0]*(1-k)],[0,k,c[1]*(1-k)]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
    return sum(f(k*(1+b*j/5)) for j in range(6))/6 if b>.01 else f(k)
def inclinada(x,larg=1.): return np.clip((x-(XX+.21*(np.arange(H)[:,None]-960)))/larg,0,1)[...,None].astype(np.float32)  # 1 = ja passou
def fundo(n):
    t=n/30;i=qual(t)
    for j in(i,i+1):
        if j not in TR or j>=len(P): continue
        k=int(np.ceil(T0[j]*30-1e-6));tp=TR[j];a,b=DU[tp.rstrip('-')]
        if not k-a<=n<k+b: continue
        p=(n-(k-a)+.5)/(a+b);A,ma=plano(j-1,n);B,mb=plano(j,n)
        if tp.startswith('chicote'):
            s=-1 if tp[-1]=='-' else 1;e=eio(p);v=abs(eio(p+.5/(a+b))-eio(p-.5/(a+b)))*W;x=int(e*W)
            o=np.concatenate([B[:,W-x:],A[:,:W-x]],1) if s>0 else np.concatenate([A[:,x:],B[:,:x]],1);return borrao(o,v*.8),None,p
        if tp=='cavalo':   # o fundo troca por tras; os cavalos saem por ultimo
            q=eio(p);w1=inclinada(lerp(-260,1500,cl(q*1.5)),60);o=A*(1-w1)+B*w1
            if ma is not None: w2=inclinada(lerp(-260,1500,cl(q*1.6-.6)),60);m=ma*(1-w2);o=o*(1-m)+A*m
            return o,None,p
        if tp=='faixa':
            q=eio(p);x=lerp(-320,2150,q);w0=inclinada(x-640,3);w1=inclinada(x,3);r=np.clip(w1-inclinada(x-46,3),0,1);r2=np.clip(inclinada(x-600,3)-w0,0,1);A=A*(1-w1)+AZB*1.0*w1;o=A*(1-w0)+B*w0;V=np.array([43,35,227],np.float32);o=o*(1-r)+V*r;o=o*(1-r2)+245*r2;return borrao(o,18),None,p
        if tp=='mergulho': q=eio(p);ce,l=cenas.camera(t);A=zoom(A,1+2.2*ei(p),.10*p+.02,(cenas.PARTIDOR-ce)*1080/(l*mapa.KM)+[540,960]);B=zoom(B,1.35-.35*eo(p),.08*(1-p));return A*(1-q)+B*q,None,p
        if tp=='preto': return (A*eio(cl(1-p/.4)) if n<k else B*eio(cl((p-.4)/.6))),None,p   # apaga e a tela final acende
        q=p*p*(3-2*p);return A*(1-q)+B*q,None,p
    o,m=plano(i,n);return o,m,None
def quadro(n):
    t=n/30;i=qual(t);o,m,_=fundo(n);o=sombra(o,t);ts=[t+d for d in(-.0085,.0085)]
    ts=[max(T0[i]+1e-4,min(T0[i+1]-1e-4,x)) for x in ts]
    if i in cenas.FUNDOS:
        q=aplica(o,camada(cenas.FUNDOS[i],ts));o=q if m is None else q*(1-m)+o*m
    def tudo(c,t):
        grafismo.moldura(c,t,i);grafismo.paineis(c,t);grafismo.selo(c,t);cenas.CENAS[i](c,t)
    o=aplica(o,camada(tudo,ts))
    MD=globals().setdefault('_MD',um(lambda c,t:grafismo.marca_dagua(c),0).astype(np.float32));o=aplica(o,MD,.35)
    x=pr(t,0,.5);y=1-pr(t,FIM/30-1.0,.9);z=x*x*(3-2*x)*y*y*(3-2*y)   # acende no comeco, apaga no fim
    if z<=0: return np.zeros((H,W,3),np.uint8)
    return np.uint8(np.clip((o+RU[n%4])*z,0,255))
RU=[np.random.default_rng(k).normal(0,1.3,(H,W,1)).astype(np.float32) for k in range(4)]
if __name__=='__main__':
    if sys.argv[1]=='folha':
        T=[float(x) for x in sys.argv[3].split(',')];c=int(sys.argv[4]) if len(sys.argv)>4 else 8;I=[]
        for t in T: q=cv2.resize(quadro(int(round(t*30))),(270,480),interpolation=cv2.INTER_AREA);cv2.putText(q,'%.2f'%t,(6,474),0,.6,(0,255,255),2);I.append(q)
        while len(I)%c: I.append(I[0]*0)
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(I[k:k+c]) for k in range(0,len(I),c)]))
    else:
        a,b=int(sys.argv[3]),int(sys.argv[4]);f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','fast','-crf','12','-pix_fmt','yuv420p',sys.argv[2]],stdin=subprocess.PIPE)
        for n in range(a,b): f.stdin.write(quadro(n).tobytes())
        f.stdin.close();f.wait()
