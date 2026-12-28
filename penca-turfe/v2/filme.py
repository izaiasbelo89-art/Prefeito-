import sys,subprocess
from cenas import *
import cenas
NM=list(CORTES);T0=[CORTES[k] for k in NM]+[99]
# transicao de ENTRADA de cada cena: (tipo, antecipacao, duracao)
TR=dict(torcida=('raiasD',.20,.52),milha=('fecha',.16,.34),data=('campo',.12,.40),local=('campo2',.14,.42),distancia=('queda',.18,.50),ficha=('linha',.20,.46),
 premio=('parte',.12,.46),corrida=('chegada',.18,.44),convite=('campo3',.14,.36),encontro=('alterna',.18,.50),nome=('selo',.07,.40),une=('encontro',.14,.40),move=('raiasE',.14,.42),agenda=('camera',.18,.48),realizacao=('queda',.16,.48))
def regiao(k,p):
    P=skia.Path();E=[]
    if k in('raiasD','raiasE','alterna'):
        n=5;h=H/n
        for i in range(n):
            q=eio(cl(p*1.45-.09*[2,0,3,1,4][i]));w=W*q;d=k=='raiasD' or(k=='alterna' and i%2);x=W-w if d else 0
            P.addRect(R(x,i*h,w,h+1));E.append((x if d else w-10,i*h,10,h)) if 0<q<1 else 0
    if k=='queda':
        for i in range(6): q=eio(cl(p*1.4-.08*[1,3,0,4,2,3][i]));P.addRect(R(i*180,0,181,H*q));E.append((i*180,H*q-10,180,10)) if 0<q<1 else 0
    if k=='fecha': q=eio(p);P.addRect(R(0,0,W,480*q));P.addRect(R(0,H-(H-1180)*q,W,(H-1180)*q));P.addRect(R(0,0,80*q,H));P.addRect(R(W-80*q,0,80*q,H));P.addRect(R(0,480,W,700)) if q>.97 else 0
    if k in('campo','campo2','campo3'):
        a={'campo':(80,480,920,700),'campo2':(543,612,425,386),'campo3':(0,730,1080,670)}[k];q=eio(p);x,y,w,h=(lerp(a[i],(0,0,W,H)[i],q) for i in range(4))
        if k=='campo2': q=eio(cl((p-.25)/.75));x,y,w,h=(lerp(a[i],(0,0,W,H)[i],q) for i in range(4));w*=eio(cl(p/.25))
        P.addRect(R(x,y,w,h))
    if k=='linha': q=eio(p);a,b=lerp(356,0,q),lerp(356,H,q);P.addRect(R(0,a,W,b-a));E+= [(0,a,W,10),(0,b-10,W,10)] if q<1 else []
    if k=='parte': q=eio(p);P.addRect(R(0,985-985*q,W,985*q+(H-985)*q))
    if k=='chegada': q=eio(p);P.addRect(R(0,0,(W+160)*q-160,H))
    if k=='selo': q=eio(p);P.addCircle(540,800,lerp(430,1400,q))
    if k=='encontro': q=eio(p);P.addRect(R(0,0,W*q,800));P.addRect(R(W-W*q,800,W*q,H-800));E+=[(W*q-10,0,10,800),(W-W*q,800,10,H-800)] if q<1 else []
    return P,E
def quebra(s):
    if wid(s,40,I5)<=860: return [s]
    w=s.split();return min(([' '.join(w[:i]),' '.join(w[i:])] for i in range(1,len(w))),key=lambda l:abs(wid(l[0],40,I5)-wid(l[1],40,I5)))
def legenda(c,t):
    for a,b,s in LEGENDAS:
        if a<=t<b:
            L=quebra(s);o=min(pr(t,a-.04,.1),pr(b+.03,t,.1) if t<b else 0);w=max(wid(l,40,I5) for l in L)+56;h=52*len(L)+20;y=1540-h
            c.drawRoundRect(R(540-w/2,y,w,h),10,10,pt(GF,.80*o))
            for i,l in enumerate(L): tx(c,l,540,y+49+i*52,40,'#FFFFFF',I5,'c',a=o)
def quadro(t,leg=True):
    s=skia.Surface(W,H);c=s.getCanvas();k=max(i for i in range(len(NM)) if T0[i]<=t);g=lambda i:getattr(cenas,NM[i])
    def f(i):
        cenas.LIM[0]=T0[i+1]-.25;return g(i)
    j=None
    for i in(k,k+1):
        if 0<i<len(NM):
            q=TR[NM[i]]
            if T0[i]-q[1]<=t<T0[i]-q[1]+q[2]: j=i;p=(t-T0[i]+q[1])/q[2]
    if j is None: f(k)(c,t)
    else:
        kd=TR[NM[j]][0]
        if kd=='camera':
            q=eio(p);c.save();c.translate(-W*q,0);c.clipRect(R(0,0,W,H));f(j-1)(c,t);c.restore();c.save();c.translate(W-W*q,0);c.clipRect(R(0,0,W,H));f(j)(c,t);c.restore()
        elif kd=='parte':   # a ficha se parte e abre espaco
            q=eio(p);f(j)(c,t)
            for a,b,d in((0,985,-1),(985,H,1)): c.save();c.translate(0,d*1010*q);c.clipRect(R(0,a,W,b-a));f(j-1)(c,t);c.restore()
        else:
            P,E=regiao(kd,p);f(j-1)(c,t);c.save();c.clipPath(P,True);f(j)(c,t);c.restore()
            for e in E: c.drawRect(R(*e),pt(RD if kd!='linha' else RD))
            if kd=='chegada': check(c,(W+160)*eio(p)-160,0,160,H,40,IV,GF)
    if leg: legenda(c,t)
    if t>DUR-.20: pass
    return s.toarray(colorType=skia.kBGRA_8888_ColorType)
if __name__=='__main__':
    m=sys.argv[1]
    if m=='folha':
        ts=[float(x) for x in sys.argv[3].split(',')];n=int(sys.argv[4]) if len(sys.argv)>4 else 8;w=int(2160/n);I=[]
        for t in ts: i=cv2.resize(quadro(t)[...,:3],(w,w*16//9),interpolation=cv2.INTER_AREA);cv2.putText(i,f'{t:.2f}',(6,18),0,.5,(255,0,255),1);I.append(i)
        I+=[np.zeros_like(I[0])]*(-len(I)%n);cv2.imwrite(sys.argv[2],np.vstack([np.hstack(I[r:r+n]) for r in range(0,len(I),n)]))
    if m=='render':
        a,b=int(sys.argv[3]),int(sys.argv[4]);p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgra','-s',f'{W}x{H}','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','veryfast','-crf','8','-pix_fmt','yuv420p',sys.argv[2]],stdin=subprocess.PIPE)
        for n in range(a,b): p.stdin.write(quadro(n/30).tobytes())
        p.stdin.close();p.wait()
