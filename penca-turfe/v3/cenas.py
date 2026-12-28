# Textos e graficos por cena. Cada funcao: (canvas, t). Tempos medidos na narracao aprovada.
from base import *
import mapa
# escurecimento localizado: (inicio, fim, y de cima, y de baixo, forca)
SOMBRA=[(0,2.7,1000,1730,.62),(2.74,3.95,190,640,.40),(3.95,6.27,1090,1640,.58),(6.27,7.55,190,680,.50),(7.55,9.3,-300,40,.95),(7.55,9.3,170,620,.30),(9.8,11.4,1260,1700,.62),
(11.4,12.86,1080,1620,.62),(12.86,14.10,1090,1580,.60),(14.10,16.28,1040,1600,.62),(16.28,22.24,1080,1680,.72),(22.24,23.40,1180,1520,.55),(23.40,24.20,150,470,.30),(24.20,24.94,1230,1560,.55),
(24.94,26.42,190,620,.50),(26.42,28.60,190,650,.46),(28.60,30.82,1010,1470,.60),(32.15,34.28,1130,1600,.60),(34.28,36.36,190,1150,.36),(36.36,37.46,190,700,.40),(37.46,39.24,1090,1560,.58),
(39.24,41.02,1090,1560,.60),(41.02,43.86,190,800,.42),(42.2,43.86,1180,1480,.45),(43.86,48,200,1660,.50)]
def nada(c,t): pass
def abertura(c,t):
    T=2.76
    tx(c,'VEM AÍ',540,292,cabe('VEM AÍ',450),t,.10,T,'c',st=.03,d=.5)
    ln(c,60,236,290,236,t,.18,T,.5,VM,7);ln(c,1020,236,790,236,t,.18,T,.5,VM,7)
    logo(c,540,1170,400,t,.06,T,vel=1.12)
    tx(c,'III PENCA',540,1572,cabe('III PENCA',620),t,.78,T,'c',st=.022)
    tx(c,'TURFE ONLINE',540,1682,cabe('TURFE ONLINE',620),t,1.62,T,'c',st=.018)
def torcida(c,t):
    T=3.98
    tx(c,'REÚNA SUA',84,370,150,t,2.80,T,f=SI);tx(c,'TORCIDA',80,590,cabe('TORCIDA',770),t,3.18,T,st=.022);ln(c,84,640,850,640,t,3.26,T,.5,VM,8)
def parte(c,t):
    if t<5.1: T=5.0;tx(c,'VENHA',84,1310,130,t,4.06,T,f=SI);tx(c,'FAZER PARTE',80,1490,cabe('FAZER PARTE',820),t,4.30,T);ln(c,84,1540,900,1540,t,4.36,T,.5,VM,8)
def festas(c,t):
    T=6.30;tx(c,'UMA DAS',996,1240,130,t,5.02,T,'r',f=SI);tx(c,'GRANDES',1000,1410,cabe('GRANDES',660),t,5.40,T,'r');tx(c,'FESTAS',1000,1578,cabe('FESTAS',560),t,5.84,T,'r')
def milha(c,t):
    T=7.50;tx(c,'QUARTO',540,400,cabe('QUARTO',640),t,6.42,T,'c',modo='abre',st=0);tx(c,'DE MILHA',540,620,cabe('DE MILHA',720),t,6.78,T,'c',modo='abre',st=0)
    ln(c,540,664,190,664,t,6.9,T,.5,VM,8);ln(c,540,664,890,664,t,6.9,T,.5,VM,8)
# ---------- mapa ----------
from scipy.interpolate import PchipInterpolator as PC
_L=PC([7.2,7.55,8.52,9.14,9.66,10.25,11.2,11.9],np.log([47,45,40,19,9,1.02,.84,.80]));_Q=PC([7.2,8.52,9.10,9.6,10.2,12],[0,0,.72,1,1,1]);_U=PC([7.2,8.30,8.75,9.40,10.06,12],[0,0,.14,.66,1,1])
CEN=mapa.FORT+[1.2*mapa.KM,8.6*mapa.KM]
def camera(t):
    l=float(np.exp(_L(t)));q=float(_Q(t));us=[cl(float(_U(t+d))) for d in(-.16,-.08,0,.08,.16)];s=np.mean([mapa.ponto(u) for u in us],0)
    j=eio(pr(t,9.55,.62));s=s*(1-j)+(mapa.JOQ+np.array([-.10,.19])*mapa.KM)*j;return CEN*(1-q)+(s+[0,.05*l*mapa.KM])*q,l
# contorno da pista, medido na imagem de satelite (vista de 0,85 km de largura)
def _px(x,y): return mapa.JOQ+np.array([-.10,.24])*mapa.KM+np.array([x-540,y-960])*.85/1080*mapa.KM
_ov=[(511+172*math.cos(math.radians(a)),384+172*math.sin(math.radians(a))) for a in range(180,361,5)]+[(519+174*math.cos(math.radians(a)),940+174*math.sin(math.radians(a))) for a in range(0,181,5)]
PISTA=np.array([_px(*p) for p in _ov+_ov[:1]]);PARTIDOR=_px(308,350)
def rota(c,t):
    ce,l=camera(t);k=1080/(l*mapa.KM);P=lambda p:(np.atleast_2d(p)-ce)*k+[540,960];u=cl(float(_U(t)))
    if u>0:
        q=P(mapa.trecho(u));v=(q[:,1]>-900)&(q[:,1]<2800);q=q[v] if v.sum()>1 else q[-2:];g=poli(q);c.drawPath(g,pt(AZ,.75,22));c.drawPath(g,pt(BR,1,10));h=q[-1]
        if u<1: c.drawCircle(h[0],h[1],26,pt(VM,.35));c.drawCircle(h[0],h[1],15,pt(VM));c.drawCircle(h[0],h[1],15,pt(BR,1,4))
    f=P(mapa.FORT)[0];a=eo(pr(t,7.72,.4))*(1-pr(t,9.15,.25))
    if a>0:
        c.drawCircle(f[0],f[1],13*a,pt(BR));c.drawCircle(f[0],f[1],13+34*pr(t%.9,0,.9),pt(BR,.6*a*(1-pr(t%.9,0,.9)),4))
        ln(c,f[0],f[1],f[0]+70,f[1]-70,t,7.74,8.62,.3,BR,4);tx(c,'FORTALEZA',f[0]+84,f[1]-62,92,t,7.84,8.62)
    if 8.95<t<9.75: tarja(c,610,700,230,78,t,9.0,9.74,.25,AZ,.95);tx(c,'BR-116',733,761,68,t,9.04,9.74,'c',SI,st=.006,d=.3)
    e=eio(pr(t,10.02,.75))
    if e>0: c.drawPath(trim(poli(P(PISTA)),0,e),pt(BR,.95,7))
    if t>9.98:
        d=P(mapa.JOQ)[0];w=pr(t,9.98,.34);y=-260*(1-eo(w));o=pr(t,10.26,.8)
        if 0<o<1: c.drawOval(R(d[0]-120*eo(o),d[1]-48*eo(o),240*eo(o),96*eo(o)),pt(BR,1-o,6))
        c.drawOval(R(d[0]-30,d[1]-10,60,20),pt('#000000',.4*w));pino(c,d[0],d[1]+y,170)
def data1(c,t):
    rota(c,t);T=9.24
    tx(c,'8',330,470,370,t,7.92,T,'c',modo='desce');tx(c,'E',528,470,170,t,8.18,T,'c',f=SI,modo='desce');tx(c,'9',740,470,370,t,8.34,T,'c',modo='desce')
    tarja(c,216,512,636,112,t,8.60,T);tx(c,'DE JANEIRO',538,602,104,t,8.68,T,'c')
    F=11.42
    tx(c,'JOCKEY CLUB',540,1370,cabe('JOCKEY CLUB',640),t,9.84,F,'c');tx(c,'CEARENSE',540,1530,cabe('CEARENSE',640),t,10.02,F,'c')
    tarja(c,362,1564,346,78,t,10.24,F);tx(c,'AQUIRAZ - CE',536,1625,68,t,10.30,F,'c',SI)
    tx(c,'Satélite: Esri, Maxar  |  Rota: © OpenStreetMap',540,1890,24,t,7.6,11.4,'c',IN,a=.65,modo='abre',st=0)
def metros(c,t):
    T=12.90
    tx(c,'DISTÂNCIA DA PROVA',86,1140,38,t,11.52,T,f=IN,tr=60);tx(c,'301',74,1492,440,t,11.62,T,st=.05,d=.5);tx(c,'METROS',596,1492,cabe('METROS',320),t,12.20,T)
    ln(c,84,1560,900,1560,t,11.62,T,.9,VM,8)
    for x,o in((84,11.60),(900,12.25)): ln(c,x,1536,x,1584,t,o,T,.25,BR,6)
def potros(c,t):
    T=14.12;tx(c,'POTROS',80,1310,cabe('POTROS',700),t,13.08,T);tx(c,'INÉDITOS',80,1545,cabe('INÉDITOS',810),t,13.44,T);ln(c,84,1590,890,1590,t,13.5,T,.5,VM,8)
def peso(c,t):
    T=16.24;tx(c,'POTROS INÉDITOS',86,1130,74,t,14.16,T,f=SI);ln(c,84,1162,980,1162,t,14.2,T,.6,BR,4,.7)
    tx(c,'PESO',86,1290,110,t,14.34,T);tx(c,'45',310,1560,450,t,14.96,T,st=.06);tx(c,'KG',738,1560,190,t,15.40,T,col=BR);tarja(c,86,1330,170,26,t,14.5,T)
def premio(c,t):
    T=22.24;z=cabe('R$ 150 MIL',850)
    tx(c,'PREMIAÇÃO',540,1090,86,t,16.40,T,'c',SI,tr=40);ln(c,130,1060,300,1060,t,16.44,T,.5,VM,7);ln(c,950,1060,780,1060,t,16.44,T,.5,VM,7)
    tx(c,'R$ 150 MIL',540,1350,z,t,16.52,T,'c',st=.026,d=.55)
    if 17.35<t<18.4:
        x=lerp(-200,1280,eio(pr(t,17.35,1.0)));p=skia.Paint(AntiAlias=True,Shader=skia.GradientShader.MakeLinear([skia.Point(x-110,0),skia.Point(x+110,44)],[0,0x88E3232B,0]))
        L,w=glifos('R$ 150 MIL');k=z/1000;c.save();c.translate(540-w*k/2,1350);c.scale(k,k);G=skia.Path()
        for g,o in L: G.addPath(g,o,0)
        c.clipPath(G,True);c.scale(1/k,1/k);c.translate(-(540-w*k/2),-1350);c.drawPaint(p);c.restore()
    # condicao fica junto do valor o bloco inteiro; a tarja acompanha a fala
    tarja(c,130,1392,802,88,t,18.50,19.96,.4);tarja(c,200,1488,664,80,t,19.94,T,.4);tarja(c,124,1572,816,80,t,20.10,T,.4)
    tx(c,'AO PROPRIETÁRIO CAMPEÃO',540,1463,80,t,17.05,T,'c',SI,st=.006);tx(c,'OU PROPORCIONAL AO',540,1553,74,t,17.22,T,'c',SI,st=.006);tx(c,'NÚMERO DE CONFIRMAÇÕES',540,1638,74,t,17.34,T,'c',SI,st=.006)
def velocidade(c,t): T=23.42;tx(c,'VELOCIDADE',540,1420,cabe('VELOCIDADE',850),t,22.56,T,'c',modo='corre',st=.012,d=.5);ln(c,930,1470,90,1470,t,22.62,T,.5,VM,9)
def adrenalina_f(c,t): tx(c,'ADRENALINA',540,430,cabe('ADRENALINA',1000),t,23.44,24.21,'c',st=.012,d=.36)
def emocao(c,t): T=25.0;tx(c,'EMOÇÃO',540,1500,cabe('EMOÇÃO',680),t,24.26,T,'c',modo='abre',st=0,d=.4)
def disputas(c,t): T=26.46;tx(c,'GRANDES',540,400,cabe('GRANDES',690),t,25.10,T,'c');tx(c,'DISPUTAS',540,620,cabe('DISPUTAS',720),t,25.50,T,'c');ln(c,190,664,890,664,t,25.56,T,.45,VM,8)
def convidado(c,t):
    T=28.62;tx(c,'VOCÊ É NOSSO',84,330,120,t,26.52,T,f=SI);tx(c,'CONVIDADO',80,500,cabe('CONVIDADO',750),t,27.26,T);tx(c,'ESPECIAL',80,668,cabe('ESPECIAL',640),t,27.80,T);ln(c,84,712,830,712,t,27.4,T,.6,VM,8)
def amigos(c,t):
    T=29.62;tx(c,'CHAME OS',996,1180,130,t,28.64,T,'r',SI);tx(c,'AMIGOS',1000,1390,cabe('AMIGOS',700),t,28.98,T,'r');ln(c,1000,1440,300,1440,t,29.0,T,.4,VM,8)
    T=30.86;tx(c,'MOBILIZE',996,1180,130,t,29.62,T,'r',SI);tx(c,'SUA TORCIDA',1000,1390,cabe('SUA TORCIDA',800),t,30.02,T,'r');ln(c,1000,1440,190,1440,t,30.08,T,.4,VM,8)
def encontro(c,t):
    T=34.30;tx(c,'GRANDE',540,1290,150,t,32.16,T,'c',SI);tx(c,'ENCONTRO',540,1465,cabe('ENCONTRO',790),t,32.46,T,'c');tarja(c,146,1504,780,96,t,32.94,T);tx(c,'DO TURFE NORDESTINO',536,1580,84,t,33.04,T,'c',SI,st=.01)
def marca(c,t):
    T=36.40;logo(c,540,500,480,t,34.26,T,vel=1.35);tx(c,'III PENCA',540,945,cabe('III PENCA',680),t,34.46,T,'c');tx(c,'TURFE ONLINE',540,1070,cabe('TURFE ONLINE',680),t,35.40,T,'c')
def une(c,t):
    T=37.46;ln(c,0,470,540,470,t,36.42,T,.55,VM,8);ln(c,1080,470,540,470,t,36.42,T,.55,VM,8);tx(c,'O TURFE',540,430,cabe('O TURFE',560),t,36.42,T,'c');tx(c,'NOS UNE',540,700,cabe('NOS UNE',610),t,36.86,T,'c',modo='desce')
def move(c,t): T=39.26;tx(c,'A EMOÇÃO',80,1290,cabe('A EMOÇÃO',700),t,37.54,T);tx(c,'NOS MOVIMENTA',80,1470,cabe('NOS MOVIMENTA',830),t,38.16,T,modo='sobe');ln(c,84,1520,900,1520,t,38.2,T,.8,VM,8)
def data2(c,t):
    T=41.04;tx(c,'8 E 9',540,1400,330,t,39.60,T,'c',st=.05);tarja(c,216,1440,636,112,t,40.28,T);tx(c,'DE JANEIRO',538,1530,104,t,40.34,T,'c')
def local2(c,t):
    T=43.86;tx(c,'8 E 9 DE JANEIRO',84,330,112,t,41.06,T,f=SI);ln(c,84,366,996,366,t,41.1,T,.6,VM,8)
    tx(c,'ESPERAMOS POR VOCÊ NO',86,440,54,t,41.10,T,f=SI);tx(c,'JOCKEY CLUB',80,600,cabe('JOCKEY CLUB',700),t,41.34,T);tx(c,'CEARENSE',80,745,cabe('CEARENSE',610),t,41.52,T);tx(c,'AQUIRAZ - CE',86,832,70,t,41.72,T,f=SI)
    tx(c,'SEJA UM',540,1240,84,t,42.10,T,'c',SI);tarja(c,70,1268,936,132,t,42.16,T);tx(c,'PATROCINADOR OFICIAL',538,1373,cabe('PATROCINADOR OFICIAL',820),t,42.24,T,'c',st=.008)
def realizacao(c,t):
    tx(c,'REALIZAÇÃO',540,370,92,t,43.96,99,'c',SI,tr=50);ln(c,540,412,300,412,t,44.02,99,.5,VM,7);ln(c,540,412,780,412,t,44.02,99,.5,VM,7)
    logo(c,540,790,600,t,44.30,vel=1.5)
    u=pr(t,45.62,.6)
    if u>0: c.save();c.clipRect(R(0,1150,W*eio(u),420));im(c,JOCKEY,540-350,1190,700);c.restore()
    ln(c,440,1140,640,1140,t,45.3,99,.4,BR,4,.7)
CENAS=[abertura,torcida,parte,festas,milha,data1,metros,potros,peso,premio,premio,velocidade,nada,emocao,disputas,disputas,convidado,amigos,nada,encontro,marca,une,move,data2,local2,realizacao]
FUNDOS={12:adrenalina_f}   # texto atras dos cavalos
