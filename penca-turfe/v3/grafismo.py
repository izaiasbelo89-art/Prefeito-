# Camada de motion design que acompanha o filme inteiro: letras vazadas ao fundo, setas da marca, paineis inclinados e molduras
from base import *
from planos import T0,P,qual
INC=.21
# painel por cena: (inicio, fim, y, altura, lado, largura)
PAINEL=[(2.72,3.98,196,500,'e',1010),(3.98,5.04,1150,440,'e',1040),(4.96,6.28,1086,540,'d',880),(6.30,7.50,214,506,'c',960),(11.46,12.90,1072,560,'e',1060),(12.94,14.12,1106,530,'e',1040),(14.12,16.24,1030,590,'e',1060),
(16.32,22.22,966,726,'c',1040),(22.46,23.40,1206,312,'c',1040),(24.20,24.98,1282,300,'c',900),(25.00,26.44,200,512,'c',960),(26.46,28.60,196,566,'e',980),(28.60,30.84,1036,450,'d',1000),(32.12,34.28,1130,520,'c',1000),
(36.40,37.46,206,560,'c',900),(37.48,39.26,1086,484,'e',1050),(39.42,41.02,1090,540,'c',860),(41.02,43.86,206,676,'e',1060)]
# palavra vazada gigante por plano: (texto, y da base, sentido)
VAZ={0:('LARGADA',480,1),1:('TORCIDA',1240,-1),2:('CORRIDA',640,1),3:('FESTA',720,-1),4:('MILHA',1240,1),6:('301',900,-1),7:('POTROS',760,1),8:('45 KG',820,-1),9:('150 MIL',720,1),10:('CAMPEÃO',700,-1),11:('VELOZ',620,1),12:('RITMO',1330,1),13:('RAÇA',820,-1),14:('FORÇA',1330,1),15:('DISPUTA',1500,1),16:('CONVITE',1340,-1),17:('AMIGOS',700,1),18:('TURFE',700,-1),19:('NORDESTE',640,1),20:('PENCA',1500,-1),21:('UNIÃO',1340,1),22:('EMOÇÃO',800,1),23:('8 E 9',820,-1),24:('JOCKEY',1290,1),25:('TURFE',1700,-1)}
def seta(x,y,s): return poli([(x,y),(x+.55*s,y+.5*s),(x,y+s),(x+.36*s,y+s),(x+.91*s,y+.5*s),(x+.36*s,y)],True)   # seta da arte original da Turfe Online
def fundo(c,t,i):   # atras dos cavalos
    if i not in VAZ: return
    u=t-T0[i];s,y,d=VAZ[i];z=640;L,w=glifos(s);k=z/1000;w*=k;e=eo(u/.6);x=540-w/2-d*(150-85*u)*1.-d*900*(1-e)
    c.save();c.translate(x,y);c.scale(k,k);p=pt('#8FB6FF',.42*cl(u/.2),3.2/k);p.setStrokeJoin(skia.Paint.kMiter_Join)
    for g,gx in L: c.save();c.translate(gx,0);c.drawPath(g,p);c.restore()
    c.restore()
    # setas da marca cruzam no sentido da corrida e assentam
    for j in range(5):
        q=eo((u-.05*j)/.75);X=lerp(-900,(-150+j*150) if d>0 else (560+j*150),q);Y=y-560 if y>1000 else y+120
        c.drawPath(seta(X,Y,300),pt('#3F86FF',.20-.025*j));c.drawPath(seta(X,Y,300),pt('#9CC2FF',.40-.05*j,2.5))
def paineis(c,t):
    for a,b,y,h,l,w in PAINEL:
        if not a<=t<b: continue
        p=eo(pr(t,a,.5));q=ei(pr(t,b-.24,.22));s=h*INC
        if l=='e': x0,x1=-s-40,w-s;x1=lerp(x0,x1,p);x0=lerp(x0,x1+20,q);edge=x1
        elif l=='d': x0,x1=1080-w,1120;x0=lerp(x1,x0,p);x1=lerp(x1,x0-20,q);edge=x0
        else: m=540-s/2;x0,x1=m-(w/2-s/4)*p*(1-q),m+(w/2-s/4)*p*(1-q);edge=x1
        if x1-x0<4: continue
        D=poli([(x0+s,y),(x1+s,y),(x1,y+h),(x0,y+h)],True)
        g=skia.Paint(AntiAlias=True,Shader=skia.GradientShader.MakeLinear([skia.Point(0,y),skia.Point(300,y+h)],[cor('#123A9A',.80).toColor(),cor('#061436',.88).toColor()]));c.drawPath(D,g)
        c.save();c.clipPath(D,True)   # trama inclinada e setas dentro do painel
        for j in range(9): X=x1+s-60-j*26;c.drawLine(X,y,X-s,y+h,pt('#7FB0FF',.20*(1-j/9),3))
        r=eo(pr(t,a+.12,.8));c.drawPath(seta(lerp(x0-500,x1-.95*h*.9,r),y+h*.05,h*.9),pt('#4C8DFF',.10))
        c.restore()
        # moldura fina se desenha por fora
        o=16;M=poli([(x0+s-o,y-o),(x1+s+o,y-o),(x1+o,y+h+o),(x0-o,y+h+o)],True);f=eio(pr(t,a+.10,.75));z=1-pr(t,b-.24,.18)
        c.drawPath(trim(M,0,f),pt(BR,.75*z,3))
        for X in((x0,x1) if l=='c' else (edge,)): e=X+(0 if X==x1 else 0);c.drawPath(poli([(e+s-7,y),(e+s+7,y),(e+7,y+h),(e-7,y+h)],True),pt(VM,z))
def moldura(c,t,i):   # cantoneiras, marcacao e riscos de velocidade
    if P[i][1]=='mapa' or i==25: a0=T0[i]
    else: a0=0
    k=eo(pr(t,.15,.6));g=70
    for x,y,dx,dy in((44,150,1,1),(44,1770,1,-1),(1036,1770,-1,-1)): c.drawPath(poli([(x+dx*g*k,y),(x,y),(x,y+dy*g*k)]),pt(BR,.75,4))
    u=t-T0[i]
    for j in range(7):   # riscos rapidos so na chegada de cada cena
        q=pr(u,.02+.035*j,.34)
        if 0<q<1: y=260+((j*7+i*3)%11)*140;X=lerp(-500,1500,eio(q));l=260+60*(j%4);c.drawLine(X,y,X+l,y,pt(VM if j%3==0 else BR,.7*(1-q*.4),5 if j%3==0 else 3))
def marca_dagua(c):   # logo no canto superior direito, o video todo
    d=124;im(c,LOGO,966-d/2,120-d/2,d,.86)
def selo(c,t):       # anel de marcas em volta da logo na abertura e no fim
    for a,b,x,y,r in((.10,2.62,540,1170,234),(34.30,36.30,540,500,276),(44.36,48,540,790,340)):
        if a<=t<b:
            p=eio(pr(t,a,.9));q=1-pr(t,b-.2,.18) if b<48 else 1;n=72
            for j in range(int(n*p)):
                w=math.radians(-90+j*360/n+10*(t-a));m=22 if j%6==0 else 11;c.drawLine(x+r*math.cos(w),y+r*math.sin(w),x+(r+m)*math.cos(w),y+(r+m)*math.sin(w),pt(VM if j%6==0 else BR,.85*q,4))
