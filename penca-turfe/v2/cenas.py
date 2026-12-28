from desenho import *
LT,LJ=png(A+'logos/logoT.png'),png(A+'logos/logoJ.png')
C=CORTES
# ---- formas das tres raias em cada cena: a mesma linha vira moldura, divisoria, selo, raia... ----
def braid(j):
    x=np.linspace(-20,1100,N);amp=np.exp(-((x-540)/260)**2);sp=np.clip(np.abs(x-540)/420,0,1)
    return np.c_[x,820+(j-1)*50*sp+120*amp*np.sin(x/62+j*2.094)]
def onda(j): return lambda t:(lambda x:np.c_[x,1190+j*52+38*np.sin(x/150-(t-37.3)*5.2-j*.55)*np.clip((x+80)/500,.15,1)])(np.linspace(-20,1100,N))
el=lambda cx,cy,a,b:rs([(cx+a*math.cos(i*math.pi/60-1.57),cy+b*math.sin(i*math.pi/60-1.57)) for i in range(121)])
K=[(0,.1,[hl(455),hl(625),hl(795)]),
 (2.62,.5,[hl(361),hl(1290),hl(1398)]),
 (6.16,.42,[qd(112,512,856,636),rs([(150,824),(455,824)]),rs([(625,824),(930,824)])]),
 (7.44,.5,[qd(112,452,856,756),vl(540,612,985),rs([(112,1000),(968,1000)])]),
 (9.14,.5,[qd(44,234,992,1140),rs([(80,1130),(1000,1130)]),el(872,850,80,20)]),
 (10.78,.5,[vl(170,1290,330),vl(290,1290,330),vl(410,1290,330)]),
 (12.72,.6,[qd(108,288,864,1080),rs([(108,985),(972,985)]),ci(750,1180,158)]),
 (16.14,.5,[qd(84,1022,912,356),rs([(84,1130),(996,1130)]),rs([(80,962),(1000,962)])],.8),
 (22.10,.45,[hl(418),hl(1222),hl(1420)]),
 (24.70,.4,[hl(728),hl(1402),hl(1420)]),
 (26.32,.5,[qd(168,278,744,1074),rs([(300,1190),(780,1190)]),rs([(300,1216),(780,1216)])]),
 (28.42,.42,[qd(168,278,744,452),rs([(80,1080),(1000,1080)]),hl(1420)]),
 (30.95,.5,[ci(540,800,412),hl(800,-20,100),rs([(1100,800),(980,800)])],.001),
 (34.18,.5,[hl(588),hl(958),hl(1290)]),
 (36.26,.5,[braid(0),braid(1),braid(2)]),
 (37.36,.4,[onda(0),onda(1),onda(2)]),
 (39.16,.5,[qd(96,296,888,508),rs([(200,626),(880,626)]),rs([(200,626),(880,626)])],.001),
 (41.24,.4,[qd(96,296,888,508),rs([(200,626),(880,626)]),qd(96,876,888,488)]),
 (43.76,.5,[rs([(60,274),(1020,274)]),rs([(420,1000),(660,1000)]),rs([(300,432),(780,432)])],.1),
 (45.80,.7,[qd(60,274,960,1100),rs([(340,1000),(740,1000)]),rs([(300,432),(780,432)])],.001,.233)]
def tipo(a):
    if callable(a): return 'l'
    r=getattr(a,'raw',a)
    if np.hypot(*(np.asarray(r[0])-np.asarray(r[-1])))<2: return 'curva' if len(r)>10 else 'quadro'
    d=np.abs(np.asarray(r[-1])-np.asarray(r[0]));return 'v' if d[1]>d[0] else 'l'
LIM=[99.]
def raias(c,t,col,sw=5,a=1.):
    i=max(j for j in range(len(K)) if K[j][0]<=min(t,LIM[0]) or j==0);k=K[i];at=k[3] if len(k)>3 else 0;ini=k[4] if len(k)>4 else None
    for j in range(3):
        s=k[2][j];pv=K[i-1][2][j] if i else s;p=eio((t-k[0]-at-.05*j)/k[1]) if i else 1.
        if not callable(s) and not callable(pv) and np.array_equal(np.asarray(s),np.asarray(pv)): p=1.
        q=s(t) if callable(s) else s;v=pv(t) if callable(pv) else pv
        w=col[j] if isinstance(col,(list,tuple)) else col;P=skia.Path();pp=pt(w,a,1,sw)
        if p>=1: q=getattr(q,'raw',q)
        elif tipo(pv)==tipo(s)=='quadro' and not at: q=pv.raw*(1-p)+s.raw*p
        elif tipo(pv)==tipo(s) and tipo(s)!='curva' and not at: q=np.asarray(v)*(1-p)+np.asarray(q)*p
        else:
            if ini and j==0: p=ini+(1-ini)*p
            n=int(p*(N-1));q=np.asarray(q)[:n+1]
            if n<1: continue
        P.moveTo(*map(float,q[0]))
        for z in q[1:]: P.lineTo(*map(float,z))
        if len(q)>3 and np.hypot(*(np.asarray(q[0])-np.asarray(q[-1])))<2: P.close()
        c.drawPath(P,pp)
bg=lambda c,col:c.drawColor(hexc(col))

def abertura(c,t):
    bg(c,IV);pista(c,1080,520,IV2,6,64,190,60,26);raias(c,t,GR,5)
    o=eo(pr(t,-.12,.4));box(c,0,1040-170*o,1080,340*o,GR)
    u=pr(t,.30,.25);h=340*eo(u);y=1040-h/2
    filme(c,t,0,0,y,1080,h if h>1 else 0,lerp(1040,800,pr(t,.3,1.22)),lerp(1750,1850,pr(t,.3,1.22)),1560) if t<1.52 else 0
    q=eio(pr(t,1.12,.36));box(c,0,870,1080*q,340,GR)
    if 0<q<1: box(c,1080*q-14,870,14,340,IV)
    rtx(c,'3ª',74,1030,1130,RD,eo(pr(t,-.42,.7)))
    rtx(c,'PENCA',80,1177,fit('PENCA',920),IV,eo(pr(t,1.24,.4)),'right')
    rtx(c,'TURFE ONLINE',80,1378,fit('TURFE ONLINE',650),GR,eo(pr(t,1.68,.45)))
    for i in range(3): ln(c,1080,1290+i*36,790,1290+i*36,RD,8,p=eo(pr(t,1.74+i*.06,.45)))

def _rep(c,y,h,s,x,col,sw=2.5):
    z=h*.92;w=wid(s,z)+34;x=x%w-w
    while x<1080: tx(c,s,x,y+h*.83,z,col,out=sw);x+=w
def torcida(c,t):
    bg(c,GR);b=eio(pr(t,4.82,.5));A1=[(250,100),(362,100),(474,250),(736,300),(1048,115),(1175,225)];B1=[(250,72),(334,72),(418,220),(650,300),(962,350),(1324,76)]
    for i in range(6):
        y,h=(lerp(A1[i][j],B1[i][j],b) for j in(0,1));e=eo(pr(t,2.62+[.30,.18,.02,.10,.22,.34][i],.6));s=1 if i%2 else -1;X=s*(1-e)*1140
        m=(t-2.7)*(-s)*34;c.save();c.clipRect(R(0,y,1080,h),True);c.translate(X,0)
        if i in(0,1,5): 
            box(c,0,y,1080,h,GR3);_rep(c,y,h,'TORCIDA',m+i*120,IV)
        if i==2:
            box(c,0,y,1080,h,IV);z=fit('REÚNA SUA',920);q=eio(pr(t,4.80,.3))
            if q<1: tx(c,'REÚNA SUA',80,y+h/2+z*.35+14-q*h*1.1,z,GR)
            if q>0: z=fit('UMA DAS',760);z=min(z,215);tx(c,'UMA DAS',80,y+h/2+z*.35+(1-q)*h*1.1,z,GR)
        if i==3:
            box(c,0,y,1080,h,RD);z=fit('TORCIDA',920);q=eio(pr(t,4.88,.3))
            if q<1: tx(c,'TORCIDA',80,y+h/2+z*.35-q*h*1.1,z,IV)
            if q>0: z=fit('GRANDES',920);tx(c,'GRANDES',80,y+h/2+z*.35+(1-q)*h*1.1,z,IV)
        if i==4:
            q=eio(pr(t,4.96,.34));box(c,0,y,1080,h,GR3)
            if q<1: c.save();c.translate(0,-q*h*1.1);_rep(c,y,min(h,115),'TORCIDA',m+300,IV);c.restore()
            if q>0: box(c,0,y+h*(1-q),1080,h*q,IV);z=fit('FESTAS',920);z=min(z,390);tx(c,'FESTAS',80,y+h/2+z*.35+(1-q)*h*1.1,z,GR)
        c.restore()

def milha(c,t):
    bg(c,IV);pista(c,540,830,IV2,3,60,520,40);e=enc(t,6.24,.42);k=.94+.06*e
    c.save();c.translate(540,830);c.scale(k,k);c.translate(-540,-830)
    c.drawPath(notch(58,458,964,744,56),pt(GR,1,1,6));paper(c,notch(80,480,920,700,44),RD)
    c.restore();raias(c,t,IV,4)
    z=700;S=1-eio(pr(t,7.28,.12));rtx(c,'QUARTO',540,768,fit('QUARTO',z),IV,S*eo(pr(t,6.34,.34)),al='c');rtx(c,'DE',540,856,96,IV,S*eo(pr(t,6.50,.3)),al='c',f=B7)
    rtx(c,'MILHA',540,1112,fit('MILHA',z),IV,S*eo(pr(t,6.58,.36)),'down',al='c')

def _ing(c,t):
    e=eio(pr(t,7.50,.42));w=max(e,.02)*900;c.save();c.clipRect(R(540-w/2,380,w,960));c.save();c.clipRect(R(540-w/2,380,w,1000),True)
    paper(c,notch(80,420,920,820,46),IV);tx(c,'3ª PENCA TURFE ONLINE',140,548,66,GR,B7);check(c,830,496,112,56,14,IV,GR);perf(c,130,596,950,596,GR,34,4)
    for i,(n,tt) in enumerate((('08',7.98),('09',8.40))):
        x=112+i*428;q=eo(pr(t,tt,.3));box(c,x+(3 if i else 0),612,425,386*q,RD);k=enc(t,7.66+.09*i,.45)
        z=fit(n,300);tx(c,n,x+214,944+(1-k)*60,z,IV if q>.6 else GR,al='c');tx(c,'DIA',x+30,668,40,IV if q>.2 else GR,B7,tr=60)
    q=eo(pr(t,7.86,.36));box(c,112,1002,856,206,GR);z=fit('JANEIRO',640);rtx(c,'JANEIRO',540,1170,min(z,190),IV,q,al='c');c.restore()
    raias(c,t,[GR,GR,GR],4);c.restore()
def data(c,t): bg(c,RD);pista(c,60,1500,RD2,8,74,260,420,5,18);_ing(c,t)

def local(c,t):
    bg(c,IV);c.drawImage(PAPEL,0,0);z=fit('CEARENSE',920)
    tx(c,'LOCAL',80,330,64,RD,B7,tr=70,a=pr(t,9.24,.2));box(c,310,302,690,8,RD)
    for i,(s,y) in enumerate((('JOCKEY',590),('CLUB',812),('CEARENSE',1060))): rtx(c,s,80,y,z if i==2 else 268,GR,eo(pr(t,[9.30,9.42,9.56][i],.42)))
    raias(c,t,[GR,RD,GR],5);k=enc(t,9.36,.5);pin(c,872,850-(1-k)*170,252*max(k,.01),RD,IV)
    rtx(c,'AQUIRAZ - CE',80,1302,fit('AQUIRAZ - CE',640),RD,eo(pr(t,9.86,.42)),'right')

def distancia(c,t):
    bg(c,GR);p=eo(pr(t,10.80,.55))
    for i in range(7): x=110+i*60;ln(c,x,1290,x,360,GR3 if i%2==0 else GR3,4,p=p)
    box(c,110,390,360,860,GR3,.55*p);raias(c,t,IV,4)
    for i in range(6): tx(c,str(i+1),140+i*60,1345,52,IV,B7,'c',a=p)
    ln(c,96,1250,484,1250,IV,8,p=p);check(c,110,326,360*p,60,20,IV,GF)
    P=skia.Path();P.moveTo(320,1250);P.lineTo(320,356);u=eio(pr(t,11.02,.95));L=894
    ln(c,320,1250,320,1250-L*min(u,1),RD,26);ln(c,320,1250,320,1250-L*u,IV,10)
    if u>0: c.drawCircle(320,1250-L*u,20,pt(IV));c.drawCircle(320,1250-L*u,10,pt(RD))
    q=eo(pr(t,11.82,.3));ln(c,320,356,560,356,IV,10,p=q)
    d=eo(pr(t,11.0,.5));ln(c,530,1250,530,420,IV,3,p=d);ln(c,512,1250,548,1250,IV,3,p=d);ln(c,512,420,548,420,IV,3,p=pr(t,11.4,.1))
    rtx(c,'CHEGADA',590,376,62,IV,q,f=B7,tr=20);rtx(c,'LARGADA',590,1270,62,IV,d,f=B7,tr=20)
    rtx(c,'301',584,830,fit('301',420),IV,eo(pr(t,11.50,.42)));rtx(c,'METROS',584,992,fit('METROS',420),IV,eo(pr(t,11.70,.42)))
    tx(c,'Esquema sem escala',590,1330,28,IV,I5,a=.85*p)

def _ficha(c,t):
    paper(c,rr(80,260,920,1136,6),GR,.3);tx(c,'FICHA DA PROVA',140,362,62,IV,B7,tr=24);check(c,846,316,98,49,24.5/2,GR,IV);ln(c,108,394,972,394,IV,4)
    tx(c,'CATEGORIA',140,456,38,IV,I6,tr=60,a=.9)
    rtx(c,'POTROS',140,706,fit('POTROS',800),IV,eo(pr(t,13.02,.42)));rtx(c,'INÉDITOS',140,938,min(fit('INÉDITOS',800),262),IV,eo(pr(t,13.30,.42)))
    raias(c,t,IV,4)
    k=enc(t,14.50,.5)
    if k>0:
        c.save();c.translate(750,1180+(1-k)*-90);c.rotate((1-k)*-14);c.scale(.8+.2*k,.8+.2*k);P=skia.Path();P.addCircle(0,0,176);shadow(c,P,.28,10,14);c.drawPath(P,pt(RD));c.drawCircle(0,0,158,pt(IV,1,1,4))
        z=fit('45',196);tx(c,'45',0,38,z,IV,al='c');tx(c,'KG',0,116,84,IV,B7,'c',tr=30);c.restore()
    rtx(c,'PESO',140,1262,fit('PESO',370),IV,eo(pr(t,14.22,.4)))
def ficha(c,t): bg(c,IV);pista(c,1000,300,IV2,7,60,200,300,5,-20);_ficha(c,t)

def premio(c,t):
    bg(c,RD);pista(c,1080,360,RD2,9,72,120,300,6,35);e=eo(pr(t,16.30,.5))
    rtx(c,'R$',80,456,236,IV,e);check(c,82,540,214,150,25,RD,IV) if e>.3 else 0
    rtx(c,'150',338,690,fit('150',660),IV,eo(pr(t,16.34,.55)));rtx(c,'MIL',80,930,280,IV,eo(pr(t,16.48,.5)))
    x=80+wid('MIL',280)+40;rtx(c,'DE',x,806,96,IV,eo(pr(t,17.0,.4)),f=B7);rtx(c,'PREMIAÇÃO',x,930,fit('PREMIAÇÃO',1000-x),IV,eo(pr(t,17.06,.45)))
    q=eo(pr(t,16.62,.55));c.save();c.clipRect(R(0,985,1080,440 if q>.98 else 418));c.translate(0,(1-q)*440)
    paper(c,notch(60,998,960,404,30),IV,.3)
    a=eo(pr(t,18.46,.3))*(1-eo(pr(t,19.92,.3)));b=eo(pr(t,19.92,.32))
    box(c,84,1022,912*a,108,RD);box(c,84,1132,912*b,246,GR)
    tx(c,'PARA O PROPRIETÁRIO CAMPEÃO',540,1106,fit('PARA O PROPRIETÁRIO CAMPEÃO',840),IV if a>.6 else GR,al='c')
    for s,y in(('OU PROPORCIONAL AO',1236),('NÚMERO DE CONFIRMAÇÕES',1340)): tx(c,s,540,y,102 if s[0]=='O' else fit(s,840),IV if b>.6 else GR,al='c')
    c.restore();raias(c,t,[GR,GR,IV],4)

def corrida(c,t):
    bg(c,IV);pista(c,0,300,IV2,5,60,160,200,5,40)
    if t<24.78:
        z=fit('VELOCIDADE',920);rtx(c,'VELOCIDADE',80,390,z,GR,eo(pr(t,22.44,.4))*(1-eio(pr(t,24.62,.16))),'right')
        rtx(c,'ADRENALINA',1000,1398,fit('ADRENALINA',920),RD,eo(pr(t,23.36,.36))*(1-eio(pr(t,24.62,.16))),'left',al='r')
        h=800*eo(pr(t,22.28,.32));u=pr(t,22.3,1.62)
        box(c,0,820-h/2,1080,h,GR)
        for i in range(1,8): ln(c,0,820-h/2+h*i/8,1080,820-h/2+h*i/8,IV,3,.35)
        filme(c,t,1,0,820-h/2,1080,h,lerp(900,960,u),lerp(1980,2230,u),1500)
        for i in range(4):     # janela fecha por raias e vira campo
            q=eio(pr(t,23.62+.05*i,.2));box(c,0,420+i*200,1080*q,201,GR)
        rtx(c,'EMOÇÃO',540,930,fit('EMOÇÃO',900),IV,eo(pr(t,24.0,.36))*(1-eio(pr(t,24.66,.14))),al='c')
        if t>23.9:
            for j in(-1,1):
                for i in range(3): ln(c,0,820+j*(230+i*46),1080,820+j*(230+i*46),IV,5,p=eo(pr(t,24.02+i*.07,.4)))
    else:
        rtx(c,'GRANDES',80,452,fit('GRANDES',920)*.98,GR,eo(pr(t,24.92,.36)));rtx(c,'DISPUTAS',80,694,fit('DISPUTAS',920)*.98,RD,eo(pr(t,25.12,.38)))
        box(c,0,730,1080,670,GR);[ln(c,0,730+i*96,1080,730+i*96,IV,3,.35) for i in range(1,7)];u=pr(t,24.86,1.52);S=skia.Path()
        for i in range(4): q=eo(pr(t,24.86+.05*i,.32));S.addRect(R(0,730+i*167.5,1080*q,168))
        c.save();c.clipPath(S,True);filme(c,t,2,0,730,1080,670,lerp(1090,1260,u),1790,1720);c.restore()
        for i in range(4): q=eio(pr(t,26.14+.03*i,.2));box(c,0,730+i*167.5,1080*q,169,GR)
    raias(c,t,GR,5)

def convite(c,t):
    bg(c,GR);pista(c,540,820,GR3,7,70,330,330,4);c.save();c.translate(0,900*(1-eo(pr(t,26.30,.34))));s=eio(pr(t,28.42,.42));h=lerp(1130,508,s);y0=250
    paper(c,rr(140,y0,800,h,6),IV,.34);raias(c,t,[RD,RD,GR2],4)
    k=lerp(1,.68,s);c.save();c.translate(540,lerp(815,500,s));c.scale(k,k)
    tx(c,'3ª PENCA TURFE ONLINE',0,-400,62,GR,B7,'c',tr=10,a=1-pr(s,0,.4))
    rtx(c,'VOCÊ É NOSSO',0,lerp(-150,-160,s),fit('VOCÊ É NOSSO',690),GR,eo(pr(t,26.60,.42)),al='c')
    rtx(c,'CONVIDADO',0,60,fit('CONVIDADO',690),RD,eo(pr(t,27.20,.42)),al='c');rtx(c,'ESPECIAL',0,290,fit('ESPECIAL',690),RD,eo(pr(t,27.62,.42)),al='c');c.restore()
    d=eio(pr(t,26.46,.5))     # abas do convite se abrem
    if d<1:
        for j in(-1,1):
            w=400*(1-d);x=540+j*400;P=skia.Path();v=46*math.sin(d*math.pi);P.moveTo(x,250);P.lineTo(x-j*w,250-v);P.lineTo(x-j*w,1380+v);P.lineTo(x,1380);P.close();c.drawPath(P,pt(IV2));c.drawPath(P,pt(GR,.5,1,3))
        if d<.35: c.save();c.translate(540,815);c.scale(1-d*2.8,1);c.drawCircle(0,0,92,pt(RD));c.drawCircle(0,0,78,pt(IV,1,1,4));tx(c,'3ª',0,40,120,IV,al='c');c.restore()
    c.restore()
    for (a,b,y,col,t0) in(('CHAME OS','AMIGOS',778,RD,28.70),('MOBILIZE','SUA TORCIDA',1100,IV,29.52)):
        q=enc(t,t0,.42)
        if q>0:
            c.save();c.clipRect(R(0,y-14,1080,420));c.translate(0,(q-1)*300);paper(c,rr(80,y,920,302,6),col,0);tcol=IV if col==RD else GR
            tx(c,a,540,y+128,fit(a,600) if fit(a,600)<140 else 140,tcol,al='c');tx(c,b,540,y+268,min(fit(b,800),176),tcol,al='c');c.restore()

def encontro(c,t):
    bg(c,IV);cx,cy=540,800
    c.save();c.clipRect(R(0,150,1080,1290))
    for i in range(24):
        a=math.radians(i*15+7.5);p=eio(pr(t,30.60+.018*((i*7)%24),.62));r0=1150;r1=lerp(r0,452,p);
        if p>0: c.drawLine(cx+r0*math.cos(a),cy+r0*math.sin(a),cx+r1*math.cos(a),cy+r1*math.sin(a),pt([GR,RD,GR][i%3],1,1,[16,8,4][i%3]))
    c.restore();k=enc(t,30.92,.55);P=skia.Path();P.addCircle(cx,cy,436*max(k,.001));shadow(c,P,.22);c.drawPath(P,pt(RD));raias(c,t,[IV,GR,GR],4) if t>30.95 else 0
    o=eio(pr(t,32.04,.2));p=eo(pr(t,31.16,.4))*(1-o)
    rtx(c,'VENHA',cx,790,fit('VENHA',520),IV,p,al='c');rtx(c,'PRESTIGIAR',cx,972,fit('PRESTIGIAR',640),IV,p,al='c')
    for s,w,y,tt in(('GRANDE',500,668,32.18),('ENCONTRO',690,856,32.46),('DO TURFE',430,978,32.94),('NORDESTINO',480,1096,33.42)): rtx(c,s,cx,y,fit(s,w),IV,eo(pr(t,tt,.38))*(1-eio(pr(t,34.08,.13))),al='c')

def nome(c,t):
    bg(c,RD);pista(c,0,1300,RD2,7,70,180,200,6,24)
    for s,y,t0,d in(('3ª PENCA',560,34.30,'right'),('TURFE',930,35.30,'left'),('ONLINE',1250,35.60,'right')): 
        t0={'TURFE':34.52,'ONLINE':34.74}.get(s,t0);rtx(c,s,80 if d=='right' else 1000,y,fit(s,920),IV,eo(pr(t,t0,.5)),d,al='l' if d=='right' else 'r')
    raias(c,t,IV,5)
def une(c,t):
    bg(c,GR);a=eo(pr(t,36.38,.5));b=eo(pr(t,36.62,.5));z=fit('O TURFE',860);tx(c,'O TURFE',80-(1-a)*1000,590,z,IV);tx(c,'NOS UNE',1000+(1-b)*1000,1260,fit('NOS UNE',880),IV,al='r');raias(c,t,IV,9)
def move(c,t):
    bg(c,IV);rtx(c,'A EMOÇÃO',80,560,fit('A EMOÇÃO',780),RD,eo(pr(t,37.50,.42)),'right');rtx(c,'NOS',80,760,fit('NOS',300)*.82,GR,eo(pr(t,38.10,.4)),'right')
    rtx(c,'MOVIMENTA',80,1010,fit('MOVIMENTA',920),GR,eo(pr(t,38.30,.45)),'right');raias(c,t,[RD,GR,GR],14)

def agenda(c,t):
    bg(c,GR);pista(c,1080,800,GR3,7,70,300,300,4)
    d=enc(t,40.94,.5)
    if d>0:
        c.save();c.clipRect(R(0,836,1080,700));c.translate(0,(min(d,1.05)-1)*560);paper(c,notch(70,850,940,540,34),IV,.3);pin(c,205,1200,270,RD,IV)
        tx(c,'JOCKEY CLUB',338,1010,fit('JOCKEY CLUB',600),GR);tx(c,'CEARENSE',338,1194,fit('CEARENSE',600),GR);tx(c,'AQUIRAZ - CE',338,1326,fit('AQUIRAZ - CE',470),RD);c.restore()
    c.save();c.translate(0,270*(1-eio(pr(t,40.80,.42))));paper(c,notch(70,270,940,560,34),IV,.3)
    tx(c,'8 E 9',540,592,fit('8 E 9',590),RD,al='c');tx(c,'DE JANEIRO',540,772,fit('DE JANEIRO',690),GR,al='c')
    raias(c,t,[GR,GR,GR if t>40.95 else GR],4);c.restore()

def realizacao(c,t):
    bg(c,RD);pista(c,540,2100,RD2,9,80,260,200,6,90);rtx(c,'REALIZAÇÃO',540,392,96,IV,eo(pr(t,43.92,.45)),f=B7,al='c',tr=60);raias(c,t,IV,5)
    k=enc(t,44.62,.5);
    if k>0: w=478*(.9+.1*k);img(c,LT,540-w/2,716-w/2,w,pr(t,44.62,.15))
    k=enc(t,45.44,.5)
    if k>0: w=580*(.9+.1*k);img(c,LJ,540-w/2-22,1176-w*.2377,w,pr(t,45.44,.15))
