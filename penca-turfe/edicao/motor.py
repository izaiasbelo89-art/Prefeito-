# Motor da edicao da 3a Penca Turfe Online (1080x1920, 30 qps)
import cv2,numpy as np,math,os,sys,functools
from PIL import Image,ImageDraw,ImageFont
D='/tmp/claude-0/s/031942024762/scratchpad/'
W,H,FPS=1080,1920,30
cv2.setNumThreads(1)
clamp=lambda x,a=0.,b=1.:max(a,min(b,x))
def eo(x): x=clamp(x);return 1-(1-x)**4            # entrada rapida, freada longa
def ss(x): x=clamp(x);return x*x*(3-2*x)
def interp(K,t):
    if t<=K[0][0]: return np.array(K[0][1:],float)
    for a,b in zip(K,K[1:]):
        if t<=b[0]:
            u=(t-a[0])/(b[0]-a[0]);return np.array(a[1:],float)*(1-u)+np.array(b[1:],float)*u
    return np.array(K[-1][1:],float)
# ---- trilhas dos cavalos no video B (tempo, x, y) normalizado
TR={
'Y':[(35,.20,.47),(35.5,.20,.50),(36,.26,.55),(36.5,.41,.57),(37,.61,.59),(37.5,.83,.56),(38,.97,.52)],
'Y2':[(39.5,.95,.44),(40,.85,.44),(40.5,.91,.43),(41,.95,.43)],
'P':[(35,.66,.44),(35.5,.57,.455),(36,.59,.48),(36.5,.62,.49),(37,.55,.47),(37.5,.58,.445),(38,.58,.40),(38.5,.64,.40),(39,.60,.41),(39.5,.53,.43),(40,.47,.44),(40.5,.55,.43)],
'R':[(38,.72,.48),(38.5,.82,.455),(39,.79,.45),(39.5,.70,.44),(40,.65,.445),(40.5,.69,.44),(41,.7,.44)],
'U':[(38,.20,.47),(38.5,.31,.46),(39,.38,.47),(39.5,.37,.47),(40,.37,.46)],
'G':[(34,.62,.47),(34.5,.62,.45),(35,.42,.455),(35.5,.36,.475),(36,.42,.51),(36.5,.50,.525),(37,.55,.525),(37.5,.64,.50),(38,.6,.45)],
'V':[(36,.46,.475),(36.4,.435,.476),(36.9,.40,.46)],
'W':[(33.6,.85,.82),(34,.80,.80),(34.5,.31,.76)],
}
# placas de patrocinadores do ano passado: ficam fora de foco e escuras
BAN=[(36.5,.345),(36.6,.35),(37,.362),(37.5,.338),(38,.292),(38.5,.29),(39,.315),(39.5,.345),(39.8,.345),(39.95,.0)]
def ban(t): return float(interp(BAN,t)[0]) if 36.5<=t<39.95 else 0.
def lav(t):
    if 37.05<=t<=38.35: x=.43-(t-37.5)*1.5;return (x,.70,x+.56,.835)
BANA=[(17.3,.0),(17.35,.215),(21.2,.28)]
def rd(p,f=1): return cv2.imread(p,f)
@functools.lru_cache(maxsize=10)
def frame(src,i):
    return rd(D+f'f{src}/{i:05d}.jpg')
@functools.lru_cache(maxsize=10)
def matte(src,i):
    m=rd(D+f'm{src}/{i:05d}.png',0)
    return None if m is None else m
def idx(src,t): return t*59.94+1 if src=='a' else t*30
def cropM(src,cx,cy,cw,sx,sy,rot=0,shake=(0,0)):
    sw,sh=(1920,1080) if src=='a' else (2160,3840)
    k=W/cw;ch=cw*H/W;ch=min(ch,sh)
    x0=clamp(cx*sw-sx*cw,0,sw-cw);y0=clamp(cy*sh-sy*ch,0,sh-ch)
    x0=clamp(x0+shake[0]*cw/W,0,sw-cw);y0=clamp(y0+shake[1]*cw/W,0,sh-ch)
    return np.array([[k,0,-x0*k],[0,k,-y0*k]],np.float32)
def warp(im,M,k):
    if k<.75: 
        im=cv2.GaussianBlur(im,(0,0),.45/k)
    return cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def one(src,i,t,M,need):
    im=frame(src,i);k=M[0,0]
    o=warp(im,M,k).astype(np.float32)
    m=None
    mm=matte(src,i) if need or ban(t) else None
    if mm is not None:
        f=im.shape[1]/mm.shape[1];M2=M.copy();M2[:,:2]*=f
        m=cv2.warpAffine(mm,M2,(W,H),flags=cv2.INTER_LINEAR).astype(np.float32)/255
    # placas
    b=ban(t) if src=='b' else (float(interp(BANA,t)[0]) if t>17.3 else 0)
    if b:
        yb=b*im.shape[0]*k+M[1,2]
        if yb>-60:
            s=cv2.resize(o,(W//8,H//8),interpolation=cv2.INTER_AREA);s=cv2.GaussianBlur(s,(0,0),k*30/8,sigmaY=k*70/8);s=cv2.resize(s,(W,H))
            g=np.clip((yb+30-np.arange(H,dtype=np.float32))/50,0,1)[:,None,None]*(clamp((t-36.5)/.15) if src=='b' else clamp((t-17.3)/.1))
            if m is not None: g=g*(1-m[...,None])
            o=o*(1-g)+s*.62*g
    l=lav(t) if src=='b' else None
    if l:
        x0,y0,x1,y1=[int(v*(im.shape[1] if q%2==0 else im.shape[0])*k+M[q%2,2]) for q,v in enumerate(l)]
        X0,X1,Y0,Y1=max(0,x0),min(W,x1),max(0,y0),min(H,y1)
        if X1-X0>8 and Y1-Y0>8:
            g=np.zeros((H,W),np.float32);g[Y0:Y1,X0:X1]=1;g=cv2.GaussianBlur(g,(0,0),14)[...,None]
            s=cv2.resize(cv2.GaussianBlur(cv2.resize(o,(W//8,H//8)),(0,0),k*70/8),(W,H));o=o*(1-g)+s*.55*g
    return o,m
RIFE=None
def flowmix(a,b,u,ma,mb):
    global RIFE
    if os.environ.get('FAST'): return flowdis(a,b,u,ma,mb)
    if RIFE is None:
        import onnxruntime as ort
        so=ort.SessionOptions();so.intra_op_num_threads=int(os.environ.get('NT','1'));RIFE=ort.InferenceSession(D+'m/rife.onnx',so)
    def run(x,y,px,py):
        p=lambda q:np.pad(q,((0,py),(0,px),(0,0)),mode='edge').transpose(2,0,1)[None].astype(np.float32)
        o=RIFE.run(None,{'img0':p(x),'img1':p(y),'timestep':np.array([u],np.float32)})[0][0].transpose(1,2,0);return o[:x.shape[0],:x.shape[1]]
    o=np.clip(run(a[...,::-1]/255,b[...,::-1]/255,8,0)[...,::-1]*255,0,255).astype(np.float32);m=None
    if ma is not None and mb is not None:
        r=lambda x:np.repeat(cv2.resize(x,(W//2,H//2),interpolation=cv2.INTER_AREA)[...,None],3,2)
        m=cv2.resize(np.clip(run(r(ma),r(mb),4,0).mean(2),0,1).astype(np.float32),(W,H))
    return o,m
DIS=None
def flowdis(a,b,u,ma,mb):
    global DIS
    if DIS is None: DIS=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    g=lambda x:cv2.cvtColor(cv2.resize(x,(W//2,H//2),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY)
    ga,gb=g(a),g(b);f=cv2.resize(DIS.calc(ga,gb,None),(W,H))*2;r=cv2.resize(DIS.calc(gb,ga,None),(W,H))*2
    X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
    A=lambda im:cv2.remap(im,X-f[...,0]*u,Y-f[...,1]*u,1,borderMode=1);B=lambda im:cv2.remap(im,X-r[...,0]*(1-u),Y-r[...,1]*(1-u),1,borderMode=1)
    o=A(a)*(1-u)+B(b)*u
    return o,(A(ma)*(1-u)+B(mb)*u if ma is not None and mb is not None else ma)
def shake(t,a=5): return (a*(math.sin(t*7.1)+.6*math.sin(t*13.7+1)),a*(math.sin(t*8.3+2)+.6*math.sin(t*15.1)))
# ---- cor: sombra petroleo, luz ambar
def grade(o,exp=.92):
    x=np.clip(o/255,0,1)*exp
    l=(x@np.array([.114,.587,.299],np.float32))[...,None]
    x=l+(x-l)*.86
    x=np.clip(x,0,1);x=x*x*(3-2*x)*.62+x*.38          # contraste
    l=np.clip((x@np.array([.114,.587,.299],np.float32))[...,None],0,1)
    sh=(1-l)**2.2;hi=l**1.3
    x=x+sh*np.array([.050,.020,-.034],np.float32)+hi*np.array([-.10,-.012,.045],np.float32)
    return np.clip(x,0,1)*255
YY,XX=np.mgrid[0:H,0:W].astype(np.float32)
VIG=1-.50*np.clip((((XX/W-.5)/.74)**2+((YY/H-.5)/.68)**2),0,1)**1.5
VIG=VIG[...,None]
# ---- poeira
def fbm(seed,n=1024):
    r=np.random.default_rng(seed);o=np.zeros((n,n),np.float32)
    for k,a in ((4,1),(8,.6),(16,.36),(32,.22),(64,.13),(128,.07)):
        g=r.random((k,k),np.float32);g=np.pad(g,((2,2),(2,2)),mode='wrap');u=cv2.resize(g,None,fx=n//k,fy=n//k,interpolation=cv2.INTER_CUBIC);p=2*(n//k);o+=a*u[p:p+n,p:p+n]
    o-=o.min();return o/o.max()
N1,N2=fbm(3),fbm(8)
def noise(N,ox,oy,s):
    M=np.array([[s,0,ox],[0,s,oy]],np.float32)
    mx=((XX[::2,::2]*s+ox)%1024);my=((YY[::2,::2]*s+oy)%1024)
    return cv2.resize(cv2.remap(N,mx,my,1,borderMode=cv2.BORDER_WRAP),(W,H))
def dust(o,c,t):
    if c<=0: return o
    a=noise(N1,t*900,-t*180,.42);b=noise(N2,t*1500+300,t*90,.8)
    n=(a*.65+b*.35);d=np.clip((n-(.86-c*1.05))/.34,0,1);d=d*d*(3-2*d)
    lit=.16+1.25*(a*.45+b*.55)
    col=np.stack([lit*96,lit*138,lit*182],-1)
    d=d[...,None]*min(1,c*1.5);return o*(1-d)+col*d
RNG=np.random.default_rng(5);PT=RNG.random((46,5))
def specks(o,t,a=1.):
    s=np.zeros((H//2,W//2),np.float32)
    for x,y,z,v,q in PT:
        px=((x+t*(.10+.35*v)*(1.3-z))%1.1-.05)*W/2;py=((y-t*.05*v+.02*math.sin(t*2+q*6))%1.1-.05)*H/2
        cv2.circle(s,(int(px),int(py)),int(1+3.2*z*z),float(.16+.34*q*(1-z*.6)),-1,cv2.LINE_AA)
    s=cv2.resize(cv2.GaussianBlur(s,(0,0),1.4),(W,H))[...,None]*a;return o+s*np.array([90,150,215],np.float32)
GR=[np.random.default_rng(k).normal(0,1,(H//1,W//1)).astype(np.float32) for k in range(5)]
# ---- textos
F={}
def font(n,s):
    if (n,s) not in F: F[(n,s)]=ImageFont.truetype(D+f'font/{n}.ttf',s)
    return F[(n,s)]
WHITE=(222,236,246);GOLD='gold'
@functools.lru_cache(maxsize=64)
def tex(txt,size,col=WHITE,fn='A',track=0):
    f=font(fn,size);p=60
    w=sum(f.getlength(c)+track for c in txt) if track else f.getlength(txt)
    im=Image.new('L',(int(w)+2*p,int(size*1.55)+2*p));d=ImageDraw.Draw(im)
    if track:
        x=p
        for c in txt: d.text((x,p),c,font=f,fill=255);x+=f.getlength(c)+track
    else: d.text((p,p),txt,font=f,fill=255)
    a=np.asarray(im,np.float32)/255;ys=np.where(a.max(1)>.1)[0];y0,y1=ys[0],ys[-1]
    a=a[y0-p+2:y1+p] if y0>=p else a[:y1+p]
    h=a.shape[0];g=np.linspace(0,1,h,dtype=np.float32)[:,None]
    if col=='gold':
        c0,c1,c2=np.array([150,226,255],np.float32),np.array([52,164,232],np.float32),np.array([20,92,160],np.float32)
        c=np.where(g[...,None]<.5,c0+(c1-c0)*g[...,None]*2,c1+(c2-c1)*(g[...,None]*2-1))
    else: c=np.array(col,np.float32)*(1.04-.16*g[...,None])
    return a,np.broadcast_to(c,(h,a.shape[1],3)).astype(np.float32)
def put(o,txt,size,cx,cy,alpha=1,scale=1,col=WHITE,fn='A',track=0,rot=0,mask=None,sweep=None,mb=0,shadow=.55):
    if alpha<=.003: return o
    a,c=tex(txt,size,col,fn,track);h,w=a.shape
    r=math.radians(rot);k=scale;ca,sa=k*math.cos(r),k*math.sin(r)
    M=np.array([[ca,-sa,cx-ca*w/2+sa*h/2],[sa,ca,cy-sa*w/2-ca*h/2]],np.float32)
    A=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_LINEAR if k>=.6 else cv2.INTER_AREA)
    C=cv2.warpAffine(c,M,(W,H),flags=1,borderMode=cv2.BORDER_REPLICATE)
    if mb>1: A=cv2.blur(A,(1,int(mb)|1))
    if sweep is not None:
        s=np.exp(-((XX+YY*.35-sweep)/95)**2)[...,None];C=C+s*np.array([150,215,255],np.float32)*.9
    S=cv2.GaussianBlur(cv2.resize(A,(W//4,H//4)),(0,0),5);S=cv2.resize(S,(W,H))
    if mask is not None: A=A*(1-mask);S=S*(1-mask)
    o=o*(1-(S*shadow*alpha)[...,None]);A=(A*alpha)[...,None];return o*(1-A)+C*A
# ---- satelite
SAT={}
CEN={18:(-4.0592,-38.4695)}
def merc(la,lo): return (lo+180)/360,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2
def satl(L):
    if L not in SAT:
        if len(SAT)>3: SAT.pop(next(iter(SAT)))
        im=rd(D+f'sat_{L}.png')
        if L<=11:  # mar turquesa
            f=im.astype(np.float32);sea=np.clip((f[...,0]-f[...,2]-6)/26,0,1)[...,None];sea=cv2.GaussianBlur(sea,(0,0),1.5)[...,None]
            im=np.clip(f*(1-sea)+(f*np.array([1.45,1.62,.95],np.float32)+np.array([30,30,0],np.float32))*sea,0,255).astype(np.uint8)
        SAT[L]=im
    return SAT[L]
FOR,AQU,TRK=(-3.7319,-38.5267),(-3.9014,-38.3911),(-4.05921,-38.46864)
def satview(la,lo,z,rot=0,tilt=0):
    """devolve imagem e funcao de projecao (lat,lon)->tela"""
    mx,my=merc(la,lo)
    # homografia: plano visto com inclinacao
    f=2200.;th=math.radians(tilt);r=math.radians(rot);cr,sr=math.cos(r),math.sin(r);ct,st=math.cos(th),math.sin(th)
    R=np.array([[cr,-sr,0],[ct*sr,ct*cr,0],[st*sr,st*cr,1*f]],float)   # plano(px) -> cam
    K=np.array([[f,0,W/2],[0,f,H*.5],[0,0,1]],float)
    R[2]*=1;Hp=K@np.diag([1,1,1])@np.array([[R[0,0],R[0,1],0],[R[1,0],R[1,1],0],[-R[2,0],-R[2,1],f]])
    def proj(p):
        x,y=merc(*p);n=256*2**z;v=Hp@np.array([(x-mx)*n,(y-my)*n,1]);return v[0]/v[2],v[1]/v[2]
    out=None;L0=int(math.floor(z+.35));fr=clamp((z+.35-L0-.75)/.25)
    for L,wgt in ((L0,1),(L0+1,fr)):
        L=int(clamp(L,8,18))
        if wgt<=0 or (out is not None and L==L0): continue
        im=satl(L);c=CEN.get(L,TRK);cx,cy=merc(*c);n=256*2.**L;s=2**(L-z);h,w=im.shape[:2]
        T=np.array([[s,0,(mx-cx)*n+w/2],[0,s,(my-cy)*n+h/2],[0,0,1]],float)
        g=cv2.warpPerspective(im,Hp@np.linalg.inv(T),(W,H),flags=1,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
        out=g if out is None else out*(1-wgt)+g*wgt
    return out,proj
def glowline(o,pts,w=5,a=1):
    s=np.zeros((H,W),np.float32);P=(np.array(pts)*16).astype(np.int32)
    cv2.polylines(s,[P.reshape(-1,1,2)],False,1.,w,cv2.LINE_AA,4)
    g=cv2.resize(cv2.GaussianBlur(cv2.resize(s,(W//4,H//4)),(0,0),5),(W,H))*2.6
    return o+(g[...,None]*np.array([20,105,215],np.float32)+s[...,None]*np.array([150,215,255],np.float32))*a
def spot(o,p,r,a=1):
    d=np.exp(-((XX-p[0])**2+(YY-p[1])**2)/(2*r*r));c=np.exp(-((XX-p[0])**2+(YY-p[1])**2)/(2*(r*.18)**2))
    return o+(d[...,None]*np.array([30,120,225],np.float32)*.75+c[...,None]*255)*a
