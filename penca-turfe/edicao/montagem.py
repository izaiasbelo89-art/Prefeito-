from motor import *
import motor
N=1421
# ---- planos: t inicial, fonte, t na fonte, velocidade, alvo, largura do corte ini->fim, posicao na tela, transicao de entrada
def T(*a): return a
S=[
T(0.00,'b',35.78,1.0,('Y',0,-.005),900,680,(.52,.50),None),
T(0.72,'b',38.45,.8,('R',-.03,.035),620,560,(.5,.55),'whip'),
T(1.40,'b',36.00,.40,('G',0,0),1500,1340,(.5,.66),'horse'),
T(2.75,'b',4.0,1.5,('fix',(0,.42,.73),(1.2,.56,.77)),1500,840,(.55,.55),'ramp'),
T(3.95,'b',33.95,.8,('W',0,-.03),1350,1150,(.5,.6),'dust'),
T(5.10,'b',35.35,1.0,('fix',(0,.50,.60),(2,.56,.60)),1900,1500,(.5,.5),'whip'),
T(6.35,'a',15.85,1.0,('fix',(0,.50,.46),(.4,.50,.46),(.75,.52,.45),(1.3,.55,.43)),607,560,(.5,.55),'horse'),
T(7.60,'a',.36,.75,('fix',(0,.262,.40),(1,.262,.405)),330,285,(.5,.62),'ramp'),
T(8.34,'a',.40,.75,('fix',(0,.482,.40),(1,.485,.405)),330,285,(.5,.62),'whip'),
T(8.98,'a',1.35,1.0,('fix',(0,.40,.47),(1,.44,.48)),600,520,(.5,.60),'gate'),
T(9.60,'sat1',0,1,None,0,0,None,'dust'),
T(12.36,'a',.05,.35,('fix',(0,.1735,.312),(1,.1735,.310)),330,150,(.5,.52),'dive'),
T(13.10,'b',38.62,.6,('U',.05,-.005),980,860,(.55,.62),'whip'),
T(14.15,'b',38.12,.7,('R',.01,-.028),640,560,(.5,.42),'dust'),
T(15.25,'b',36.22,.55,('Y',.0,-.02),760,640,(.48,.45),'horse'),
T(16.35,'b',37.12,.36,('G',.03,.01),1420,1240,(.5,.62),'ramp'),
T(17.65,'b',36.72,.42,('Y',.03,-.005),760,640,(.5,.68),'whip'),
T(18.52,'b',39.95,.62,('Y2',-.02,0),860,760,(.5,.68),'dust'),
T(19.92,'a',.02,.25,('fix',(0,.29,.42),(1.2,.56,.42)),420,400,(.5,.62),'dive'),
T(21.12,'a',2.30,1.0,('fix',(0,.44,.47),(1.2,.42,.49)),607,540,(.5,.66),'gate'),
T(22.34,'b',34.30,1.15,('G',0,0),1500,1250,(.5,.60),'ramp'),
T(23.40,'b',36.15,.6,('V',.02,0),560,480,(.5,.55),'whip'),
T(24.20,'b',36.15,.9,('fix',(0,.46,.695),(1,.52,.70)),1150,960,(.5,.5),'dust'),
T(24.95,'b',36.62,.75,('G',.04,0),1300,1120,(.5,.58),'horse'),
T(25.72,'a',17.28,.9,('fix',(0,.53,.47),(.8,.64,.48)),600,520,(.5,.55),'ramp'),
T(26.45,'b',9.6,1.0,('fix',(0,.42,.73),(1.1,.40,.715)),1500,860,(.5,.5),'whip'),
T(27.50,'b',30.25,1.0,('fix',(0,.42,.62),(1.1,.46,.60)),2050,1700,(.5,.5),'dive'),
T(28.60,'b',34.55,.9,('fix',(0,.52,.74),(1,.55,.74)),1350,1150,(.5,.5),'dust'),
T(29.55,'b',35.42,.9,('fix',(0,.42,.66),(1.2,.58,.68)),1150,1000,(.5,.45),'whip'),
T(30.85,'b',31.6,1.0,('fix',(0,.5,.44),(1.3,.5,.42)),2120,1850,(.5,.5),'horse'),
T(32.10,'a',9.4,1.0,('fix',(0,.47,.40),(1.1,.45,.42)),600,500,(.5,.60),'ramp'),
T(33.15,'a',12.55,1.0,('fix',(0,.40,.42),(1.2,.43,.42)),607,480,(.5,.60),'dust'),
T(34.30,'b',38.98,.62,('U',.13,-.005),1500,1320,(.5,.66),'gate'),
T(35.42,'b',38.12,.75,('U',.03,0),900,760,(.55,.52),'whip'),
T(36.40,'b',38.55,.8,('fix',(0,.36,.62),(1,.44,.62)),1250,1080,(.5,.5),'ramp'),
T(37.50,'b',34.95,.8,('G',.05,0),1500,1300,(.5,.66),'horse'),
T(38.40,'b',39.95,.8,('U',.08,0),1150,980,(.5,.55),'whip'),
T(39.30,'a',.30,.85,('fix',(0,.42,.45),(1,.40,.46)),600,520,(.5,.62),'dust'),
T(40.20,'a',4.9,1.0,('fix',(0,.42,.46),(.9,.42,.45)),560,480,(.5,.42),'ramp'),
T(41.05,'sat2',0,1,None,0,0,None,'eye'),
T(43.88,'end',0,1,None,0,0,None,'dust'),
]
T0=[s[0] for s in S]+[99]
# ---- textos: plano(s), t0,t1,texto,largura,x,y,camada, cor
def X(sh,t0,t1,txt,wd,y,lay='back',col=WHITE,fn='A',track=0,rot=0,x=.5,**k): return dict(sh=sh,t0=t0,t1=t1,txt=txt,wd=wd,y=y,lay=lay,col=col,fn=fn,track=track,rot=rot,x=x,**k)
TX=[
X([0,1],.12,1.40,'VEM AÍ',760,520),
X([2],1.42,2.80,'3ª PENCA',760,560),X([2],1.62,2.80,'TURFE ONLINE',960,800),
X([3],2.84,3.92,'REÚNA SUA TORCIDA',900,430,'front'),X([4,5],4.05,6.30,'VENHA FAZER PARTE',880,430,'front'),
X([6],6.42,7.62,'QUARTO',760,480,rot=4),X([6],6.62,7.62,'DE MILHA',860,740,rot=4),
X([7],7.86,8.36,'8',430,800,x=.5),X([8],8.40,9.0,'9',430,800,x=.5),
X([9],8.98,9.66,'8 E 9',560,520,'front'),X([9],9.02,9.66,'DE JANEIRO',860,790,'front'),
X([11],12.40,13.12,'301 METROS',860,1330,'front'),
X([12],13.16,14.20,'POTROS',800,470),X([12],13.40,14.20,'INÉDITOS',860,730),
X([13,14],14.30,16.32,'PESO',270,1130,'front',fn='B',track=14),
X([18,19],19.98,22.98,'OU PROPORCIONAL AO',800,1190,'front'),X([18,19],20.12,22.98,'NÚMERO DE CONFIRMAÇÕES',900,1320,'front'),
X([20],22.60,23.42,'VELOCIDADE',960,640),
X([21],23.46,24.22,'ADRENALINA',940,500),
X([22],24.28,24.98,'EMOÇÃO',740,1362,'front'),
X([23,24],25.02,26.46,'GRANDES DISPUTAS',940,520),
X([25,26],26.62,28.62,'VOCÊ É NOSSO',760,400,'front'),X([25,26],27.34,28.62,'CONVIDADO ESPECIAL',930,575,'front'),
X([27],28.72,29.56,'CHAME OS AMIGOS',900,420,'front'),
X([28],29.62,30.86,'MOBILIZE SUA TORCIDA',930,420,'front'),
X([29,30,31],32.18,34.30,'O GRANDE ENCONTRO',860,440,'front'),X([29,30,31],33.18,34.30,'DO TURFE NORDESTINO',920,585,'front'),
X([32],34.38,35.44,'3ª PENCA',760,540),X([32],34.60,35.44,'TURFE ONLINE',960,775),
X([34],36.46,37.52,'O TURFE',600,1160,'front'),X([34],36.86,37.52,'NOS UNE',760,1400,'front'),
X([35,36],37.58,39.30,'A EMOÇÃO',760,480),X([35,36],38.16,39.30,'NOS MOVIMENTA',940,725),
X([37,38],39.40,40.72,'8 E 9',540,1140,'front'),X([37,38],39.60,40.72,'DE JANEIRO',860,1400,'front'),
]
def fsize(txt,wd,fn,track):
    f=font(fn,200);w=f.getlength(txt)+track*len(txt)*1.0;return int(200*wd/w)
def drawtx(o,e,t,mask,pz=1.):
    if not e['t0']<=t<e['t1']: return o
    u=t-e['t0'];a=eo(u/.42);out=clamp((e['t1']-t)/.12);sz=min(fsize(e['txt'],e['wd'],e['fn'],e['track']),620)
    sc=(1.16-.16*a)*(1+.028*u)*pz
    y=e['y']+95*(1-a)-34*(1-out);mb=70*max(0,(1-u/.16))
    return put(o,e['txt'],sz,e['x']*W,y,clamp(u/.10)*out,sc,e['col'],e['fn'],e['track'],e['rot'],mask,sweep=-300+2300*clamp((u-.15)/.8) if u<1.1 else None,mb=mb)
def money(t): # contador da premiacao
    v=150*eo((t-16.42)/.95);return 'R$ %d MIL'%round(v)
def base(k,t):
    """imagem do plano k no tempo t (com textos de fundo)"""
    s=S[k];u=t-s[0];L=T0[k+1]-s[0]
    if s[1]=='sat1': return sat1(u)
    if s[1]=='sat2': return sat2(u)
    if s[1]=='end': return end(u)
    # aceleracao que freia no comeco do plano
    su=u*s[3]+(.10*(1-math.exp(-max(u,-.2)*9)) if s[8] in('ramp',) else 0)
    st=s[2]+su;st=min(st,{'a':21.1,'b':40.93}[s[1]]);st=max(st,0.0)
    e=ss(clamp(u/L))*.55+clamp(u/L)*.45;cw=s[5]+(s[6]-s[5])*e
    tg=s[4]
    if tg[0]=='fix': cx,cy=interp(tg[1:],u)
    else: 
        ks=[np.array(interp(TR[tg[0]],st+d)) for d in(-.16,-.08,0,.08,.16)];cx,cy=sum(ks)/5+np.array(tg[1:])
    M=cropM(s[1],cx,cy,cw,*s[7],shake=shake(t))
    need=any(x['lay']=='back' and k in x['sh'] for x in TX) or k in(15,16,17)
    f=idx(s[1],st);i=int(f);fr=f-i
    lim=1265 if s[1]=='a' else 1229
    i=min(i,lim-1);sp=s[3]*(2 if s[1]=='a' else 1)
    if sp<.95 and .06<fr<.94:
        a,ma=one(s[1],i,st,M,need);b,mb=one(s[1],i+1,st,M,need);o,m=flowmix(a,b,fr,ma,mb)
    else: o,m=one(s[1],i+(fr>=.5),st,M,need)
    if k in(7,8) and m is not None: m=np.clip((m-.6)/.2,0,1)*np.clip((YY-820)/40,0,1)
    ex=.92
    if k==15: ex=.42+.50*eo((u-.05)/1.1)            # a luz varre no premio
    o=grade(o,ex)*VIG
    if k in(15,16,17):
        q=clamp(1-abs(u-.55)/.55) if k==15 else 0
        if q>0: o=o+(np.exp(-((XX-YY*.5-(-900+2700*clamp(u/1.1)))/190)**2)[...,None])*np.array([25,70,120],np.float32)*q
    o=specks(o,t,.8)
    pz=1+(s[5]/cw-1)*.55
    for x in TX:
        if x['lay']=='back' and k in x['sh']: o=drawtx(o,x,t,m,pz)
    if k in(15,16,17) and t>=16.40:
        a=eo((t-16.40)/.45);sw=None
        if 17.3<t<18.3: sw=-300+2400*(t-17.3)/1.0
        if 18.6<t<19.6: sw=-300+2400*(t-18.6)/1.0
        y=640 if k==15 else 560
        o=put(o,money(t),fsize('R$ 150 MIL',985,'A',0),W/2,y+80*(1-a),clamp((t-16.4)/.1),1.12-.12*a+.012*(t-16.4),'gold',mask=None if m is None else m*(1 if k!=15 else .97),sweep=sw)
        o=drawtx(o,dict(t0=17.70 if t<18.52 else 18.60,t1=19.95,txt='DE PREMIAÇÃO' if t<18.52 else 'PROPRIETÁRIO CAMPEÃO',wd=560 if t<18.52 else 900,y=375 if k==16 else 790,fn='A',track=0,rot=0,x=.5,col=WHITE),t,m)
    return o
def label(o,t,a0,y=1290):
    o=put(o,'Imagem de satélite: Esri, Maxar',24,W/2,1522,.6,1,WHITE,'B',1,shadow=.3)
    u=t-a0
    if u<0: return o
    a=eo(u/.42);g=clamp(u/.12)
    o=o*(1-(np.exp(-((YY-y-45)/190)**2)*.55*g)[...,None])
    o=put(o,'JOCKEY CLUB CEARENSE',fsize('JOCKEY CLUB CEARENSE',900,'A',0),W/2,y+60*(1-a),g,1.08-.08*a,sweep=-300+2300*clamp((u-.1)/.9))
    return put(o,'AQUIRAZ, CE',84,W/2,y+128+60*(1-eo((u-.1)/.42)),clamp((u-.1)/.12),1,(150,205,255),'B',10)
def citylab(o,p,txt,a,dx=0,dy=-52): return put(o,txt,60,p[0]+dx,p[1]+dy,a,1,WHITE,'B',5,shadow=.9)
def clouds(o,a,t,s):
    if a<=.01: return o
    n=noise(N1,200+t*160,t*60,.55/s)*.6+noise(N2,80+t*260,30,.9/s)*.4;d=np.clip((n-.47)/.30,0,1)[...,None]*a
    return o*(1-d)+np.array([236,240,244],np.float32)*(.72+.3*n[...,None])*d
def sgrade(o): return grade(o*1.18+4,1.02)*VIG
def lerp3(a,b,u): return a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u
def route(P,u): # Fortaleza -> Aquiraz -> pista
    A=[np.array(p) for p in P];l=[np.linalg.norm(A[1]-A[0]),np.linalg.norm(A[2]-A[1])];d=u*sum(l)
    if d<l[0]: return [A[0],A[0]+(A[1]-A[0])*d/l[0]]
    return [A[0],A[1],A[1]+(A[2]-A[1])*min(1,(d-l[0])/l[1])]
GATE=(-4.05765,-38.47078);  # partidor (medido na imagem)
def px18(x,y): # ponto do recorte v4 (500x1000, metade) -> lat/lon
    mx,my=merc(-4.0590,-38.4700);n=256*2**18;X_=mx+(x*2-500)/n;Y_=my+(y*2-1000)/n
    return math.degrees(math.atan(math.sinh(math.pi*(1-2*Y_)))),X_*360-180
G0,G1=px18(143,318),px18(152,318+253)
def sat_y():
    return NY[0]
NY=[960]
def sat1(u):
    t=9.60+u;d=clamp((u-.92)/1.02);dz=d*d*(3-2*d)
    z=8.75+.75*u+(0 if d<=0 else (17.55-9.45)*dz);z=min(z,17.75+.12*max(0,u-1.94))
    c=lerp3((-3.83,-38.44),TRK,ss(u/1.35))
    mid=((G0[0]+G1[0])/2,(G0[1]+G1[1])/2);c=lerp3(c,mid,ss((u-1.0)/.95))
    o,pr=satview(c[0],c[1],z,rot=-14+14*ss(u/2)+4*max(0,u-1.9),tilt=30-12*ss((u-1)/1))
    o=sgrade(o);o=clouds(o,.85*clamp(1-abs(z-11.6)/2.2)+.5*clamp((.5-u)/.5),u,1+u)
    if u<1.75:
        P=[pr(p) for p in(FOR,AQU,TRK)];q=ss((u-.12)/.85);a=clamp((1.75-u)/.3)
        o=spot(o,P[0],34,a*eo(u/.3));
        if q>0: R=route(P,q);o=glowline(o,R,5,a);o=spot(o,R[-1],26,a)
        if z<11: 
            o=citylab(o,P[0],'FORTALEZA',a*eo((u-.05)/.25),-30,-62)
            if q>.5: o=citylab(o,P[1],'AQUIRAZ',a*eo((q-.5)*5),165,0)
    if u<1.92: 
        l=label(o.copy(),u,.50);g=clamp((1.92-u)/.12);o=o*(1-g)+l*g
    m0=1.86
    if u>m0:
        q=eo((u-m0)/.78)*.999;a,b=pr(G0),pr(G1);p=(a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q)
        o=glowline(o,[a,p],7,.75);o=spot(o,p,34,.8);o=glowline(o,[(a[0]-46,a[1]),(a[0]+46,a[1])],6)
        o=glowline(o,[(b[0]-46,b[1]),(b[0]+46,b[1])],6,clamp((q-.9)*10))
        NY[0]=p[1]*.35+H*.5*.65
        o=put(o,str(round(301*q)),330,W*.67,p[1]*.35+H*.5*.65,clamp((u-m0)/.12),1);o=put(o,'METROS',110,W*.67,p[1]*.35+H*.5*.65+235,clamp((u-m0)/.2),1)
    return specks(o,t,.6)
def sat2(u):
    t=41.05+u;d=ss((u-.55)/1.35);z=17.0+.25*u-7.35*d
    c=lerp3(TRK,(-3.90,-38.45),ss((u-.75)/1.2))
    o,pr=satview(c[0],c[1],z,rot=22-34*ss(u/2.8),tilt=34-6*d)
    o=sgrade(o);o=clouds(o,.8*clamp(1-abs(z-12.2)/1.8),u+5,1.2)
    p=pr(TRK);o=spot(o,p,40,clamp((u-.5)/.4))
    if u>1.35:
        P=[pr(q) for q in(FOR,AQU,TRK)];q=ss((u-1.35)/.85);R=route(P[::-1],q);o=glowline(o,R,5);o=spot(o,R[-1],30)
        if q>.45:o=citylab(o,P[1],'AQUIRAZ',eo((q-.45)*4),165,0)
        if q>.9:o=citylab(o,P[0],'FORTALEZA',eo((q-.9)*8),-30,-62)
    o=label(o,u,.42,1300)
    return specks(o,t,.6)
LT=cv2.imread(D+'logoT.png',-1).astype(np.float32);LJ=cv2.imread(D+'logoJ.png',-1).astype(np.float32)
def logo(o,L,cx,cy,w,a,sc,sweep=None):
    h0,w0=L.shape[:2];k=w/w0*sc;M=np.array([[k,0,cx-k*w0/2],[0,k,cy-k*h0/2]],np.float32)
    pre=np.dstack([L[...,:3]*L[...,3:]/255,L[...,3]]);g=cv2.warpAffine(pre,M,(W,H),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC);A=np.clip(g[...,3:]/255,0,1)*a;C=g[...,:3]*a
    if sweep is not None: C=C+np.exp(-((XX+YY*.4-sweep)/60)**2)[...,None]*A*95
    S=cv2.resize(cv2.GaussianBlur(cv2.resize(A[...,0],(W//4,H//4)),(0,0),9),(W,H))[...,None];o=o*(1-.45*S);return o*(1-A)+C
def end(u):
    t=43.88+u;st=39.96+u*.27;f=st*30;i=int(f);M=cropM('b',.52,.47,1500-90*u,.5,.62,shake=shake(t,4))
    a,_=one('b',i,st,M,False);b,_=one('b',min(i+1,1229),st,M,False);o,_=flowmix(a,b,f-i,None,None)
    o=cv2.GaussianBlur(cv2.resize(o,(W//2,H//2)),(0,0),2+5*ss(u/.9));o=cv2.resize(o,(W,H))
    o=grade(o,.66)*VIG
    g=np.exp(-(((XX-W/2)/520)**2+((YY-960)/560)**2))[...,None]*ss(u/.8);o=o+g*np.array([34,74,120],np.float32)*(.9+.12*math.sin(u*3))
    o=dust(o,.52-.10*u+.04*math.sin(u*2),t*.5);o=specks(o,t,1.3)
    a=eo((u-.12)/.42);o=put(o,'REALIZAÇÃO',74,W/2,380+40*(1-a),clamp((u-.12)/.12),1,(170,212,250),'B',18)
    a=eo((u-.72)/.5);o=logo(o,LT,W/2,720+60*(1-a)-6*u,560,clamp((u-.72)/.14),1.14-.14*a+.012*u,-300+2300*clamp((u-1.1)/1.0))
    a=eo((u-1.80)/.5);o=logo(o,LJ,W/2-28,1195+60*(1-a)-4*u,520,clamp((u-1.80)/.14),1.14-.14*a+.012*u,-300+2600*clamp((u-2.2)/1.0))
    a=eo((u-2.05)/.45);o=put(o,'TURFE ONLINE E JOCKEY CLUB CEARENSE',fsize('TURFE ONLINE E JOCKEY CLUB CEARENSE',930,'A',0),W/2,1440+40*(1-a),clamp((u-2.05)/.12),1)
    return o
# ---- transicoes
def dirblur(o,px,ang=0):
    px=int(px)|1
    if px<3: return o
    return cv2.blur(o,(px,1)) if ang==0 else cv2.blur(o,(1,px))
def zoom(o,k,c=(W/2,H/2)):
    M=np.array([[k,0,c[0]*(1-k)],[0,k,c[1]*(1-k)]],np.float32);return cv2.warpAffine(o,M,(W,H),flags=1,borderMode=cv2.BORDER_REFLECT)
def radial(o,s):
    q=cv2.resize(o,(W//2,H//2));a=q.copy();n=6
    for j in range(1,n): a+=cv2.warpAffine(q,np.array([[1+s*j/n,0,-W/4*s*j/n],[0,1+s*j/n,-H/4*s*j/n]],np.float32),(W//2,H//2),borderMode=1)
    return cv2.resize(a/n,(W,H))
def shift(o,dx): return cv2.warpAffine(o,np.array([[1,0,dx],[0,1,0]],np.float32),(W,H),borderMode=cv2.BORDER_REFLECT)
SPR=None
def sprite():
    global SPR
    if SPR is None:
        im=frame('b',1094).astype(np.float32);m=cv2.resize(matte('b',1094),(2160,3840)).astype(np.float32)/255
        y0,y1,x0,x1=1860,2340,330,960;im=grade(im[y0:y1,x0:x1],.8);m=m[y0:y1,x0:x1];m[:, :25]*=np.linspace(0,1,25);SPR=np.dstack([im*m[...,None],m])
    return SPR
def horse(a,b,q,t):
    s=sprite();k=5.6;h,w=s.shape[:2];x=-w*k*1.02+q*(W+w*k*1.10);M=np.array([[k,0,x],[0,k,H*.52-h*k*.5]],np.float32)
    g=cv2.warpAffine(s,M,(W,H),flags=1);g=cv2.blur(g,(121,1));A=np.clip(g[...,3:]*1.15,0,1)
    e=x+w*k*.46;r=np.clip((e-XX)/120+.5,0,1)[...,None];o=a*(1-r)+b*r
    d=np.exp(-((XX-e)/300)**2)*np.clip((noise(N1,t*2500,0,.6)-.18)/.35,0,1);d=np.clip(d*1.7,0,1)[...,None];o=o*(1-d)+np.array([62,92,124],np.float32)*(.7+.5*noise(N2,t*2000,0,1)[...,None])*d
    return o*(1-A)+g[...,:3]*A.clip(.001)/np.maximum(A,.001)*np.minimum(1,A*1.)
def glyph(ch,k,c,rot=0):
    a,_=tex(ch,600,WHITE,'A');h,w=a.shape;ys,xs=np.where(a>.5);gx,gy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2
    # centro no traco esquerdo, para o mergulho entrar na letra
    row=np.where(a[int(gy)]>.5)[0];gx2=row[0]+ (np.where(np.diff(row)>1)[0][0] if (np.diff(row)>1).any() else len(row)-1)/2
    f=clamp((k-.3)/2);px,py=gx+(gx2-gx)*f,gy
    M=np.array([[k,0,c[0]-k*px],[0,k,c[1]-k*py]],np.float32);return cv2.warpAffine(a,M,(W,H),flags=1)[...,None]
def chpos(txt,i,sz,cx,fn='A'):
    f=font(fn,sz);w=f.getlength(txt);return cx-w/2+(f.getlength(txt[:i])+f.getlength(txt[:i+1]))/2
_s=fsize('R$ 150 MIL',985,'A',0);_v=fsize('VOCÊ É NOSSO',760,'A',0)
DV={11:('0',(chpos('301',1,330,W*.67),None),330/600),18:('5',(chpos('R$ 150 MIL',4,_s,W/2),560),_s/600),26:('O',(chpos('VOCÊ É NOSSO',11,_v,W/2),400),_v/600)}
GI=None
def gate(b,q):
    global GI
    if GI is None:
        im=frame('a',6);M=cropM('a',.378,.385,330,.5,.5);GI=dirblur(grade(warp(im,M,M[0,0]).astype(np.float32),.85)*VIG,3)
    e=q*q*(3-2*q);d=int(e*(W*.56));o=b.copy();c=W//2
    L=dirblur(GI[:,:c],1+60*q*(1-q)*4);R=dirblur(GI[:,c:],1+60*q*(1-q)*4)
    if d<c: o[:,:c-d]=L[:,d:];o[:,c+d:]=R[:,:c-d]
    for x,s in((c-d,1),(c+d,-1)):
        xx=np.clip((np.arange(W)-x)*s,0,80);g=np.exp(-xx/26.)*((np.arange(W)-x)*s>=0);o=o*(1-.55*g[None,:,None]*(1-q))
    return o
def render(n):
    t=n/FPS;k=max(i for i in range(len(S)) if S[i][0]<=t+1e-6)
    a=t-T0[k];z=T0[k+1]-t;tin=S[k][8];tout=S[k+1][8] if k+1<len(S) else None
    done=False;o=None
    # transicoes que misturam dois planos
    for kk,tr,dt in((k,tin,a),(k+1,tout,-z)):
        if tr=='horse' and -.17<dt<.20:
            q=(dt+.17)/.37;o=horse(base(kk-1,min(t,T0[kk]+.2)),base(kk,max(t,T0[kk]-.17)),q,t);done=True
        if tr=='dive' and -.30<dt<.10:
            q=(dt+.30)/.40;ch,c,k0=DV[kk];c=(c[0],c[1] or sat_y());kz=k0*math.exp(q*q*(4.9-math.log(k0/.55)))
            A=base(kk-1,t);c=(c[0],DV[kk][1][1] or sat_y());A=zoom(A,1+.5*q*q*q,c);B=base(kk,max(t,T0[kk]-.3));c2=(c[0]+(W/2-c[0])*q,c[1]+(H/2-c[1])*q);g=glyph(ch,kz,c2)*clamp(q/.12)
            if q>.9: g=np.maximum(g,(q-.9)*10)
            o=A*(1-g)+B*g;done=True
        if tr=='eye' and -.45<dt<.12:
            q=(dt+.45)/.57
            st=36.40+.1*q;p=interp(TR['Y'],st);cw=520*math.exp(-q*q*2.3);im=frame('b',1094);ex,ey=EYE
            m=cropM('b',ex/2160,ey/3840,cw,.5,.5);A=grade(warp(im,m,m[0,0]).astype(np.float32),.85)*VIG
            A=radial(A,.10*q);B=base(kk,max(t,T0[kk]));r=max(0,(q-.52)/.48)**2.2*1500;g=np.clip((r-np.hypot(XX-W/2,(YY-H/2)*1.15))/(40+r*.12)+.5,0,1)[...,None] if r>0 else 0
            o=A*(1-g)+B*g;done=True
    if not done:
        o=base(k,t)
        if tin=='gate' and a<.27: o=gate(o,clamp((a+.02)/.29))
        if tin=='whip' and a<.17: q=1-a/.17;o=dirblur(shift(o,-W*.55*q**3*(-1 if k%4<2 else 1)),260*q)
        if tout=='whip' and z<=.14: q=1-z/.14;o=dirblur(shift(o,W*.55*q**2.2*(-1 if (k+1)%4<2 else 1)),260*q)
        if tin=='ramp' and a<.24: q=1-a/.24;o=radial(zoom(o,1+.42*q**3),.16*q)
        if tout=='ramp' and z<=.14: q=1-z/.14;o=radial(zoom(o,1+.35*q**2),.20*q)
    for kk,tr,dt in((k,tin,a),(k+1,tout,-z)):
        if tr=='dust' and -.24<dt<.30: q=1+dt/.24 if dt<0 else 1-dt/.30;o=dust(o,1.02*ss(q)**1.5,t)
        if tr=='gate' and -.10<dt<0: o=o*(1-.35*(1+dt/.10))
        if tr=='ramp' and abs(dt)<.05: o=o+np.array([40,62,84],np.float32)*(1-abs(dt)/.05)*.7
    for x in TX:
        if x['lay']=='front': o=drawtx(o,x,t,None)
    if 14.15<=t<16.33:
        v=round(45*eo((t-14.9)/.62)) if t>14.85 else 0
        if t>14.85: o=put(o,f'{v} KG',300,W/2,1355+70*(1-eo((t-14.85)/.4)),clamp((t-14.85)/.1)*clamp((16.33-t)/.1),1+.02*(t-14.85),sweep=-300+2300*clamp((t-15.45)/.8))
    if t<.10: o=o*clamp(.35+t/.12)
    if t>47.12: o=o*clamp((47.40-t)/.28)
    g=GR[(n*3)%5];g=np.roll(g,(n*137)%H,0)
    l=o.mean(2)/255;o=o+(g*(5.2*(1-np.abs(l*2-1)*.5)))[...,None]
    return np.clip(o,0,255).astype(np.uint8)
EYE=(885,2070)
if __name__=='__main__':
    import subprocess
    if sys.argv[1]=='sheet':
        ts=[float(x) for x in sys.argv[3].split(',')];ims=[]
        for t in ts: i=cv2.resize(render(int(round(t*30))),(270,480),interpolation=cv2.INTER_AREA);cv2.putText(i,f'{t:.2f}',(6,20),0,.55,(0,255,255),1);ims.append(i)
        c=8;ims+= [np.zeros_like(ims[0])]*((-len(ims))%c);cv2.imwrite(sys.argv[2],np.vstack([np.hstack(ims[r:r+c]) for r in range(0,len(ims),c)]))
    else:
        a,b=int(sys.argv[2]),int(sys.argv[3])
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv420p',sys.argv[1]],stdin=subprocess.PIPE)
        for n in range(a,b): p.stdin.write(render(n).tobytes())
        p.stdin.close();p.wait()
