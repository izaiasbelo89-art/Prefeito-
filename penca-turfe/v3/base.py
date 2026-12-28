# Ferramentas de desenho: texto por letra, linhas, tarjas, logo com contorno progressivo
import os,math,numpy as np,cv2,skia,uharfbuzz as hb
A=os.path.dirname(os.path.abspath(__file__))+'/'
W,H=1080,1920
BR,AZ,VM='#FFFFFF','#0B2560','#E3232B'      # branco, azul-marinho, vermelho da logo
cl=lambda x,a=0.,b=1.:max(a,min(b,x))
pr=lambda t,t0,d:cl((t-t0)/d)
lerp=lambda a,b,p:a+(b-a)*p
def eo(x): x=cl(x);return 1-2**(-10*x) if x<1 else 1.          # chega rapido e freia longo
def ei(x): x=cl(x);return x**3                                   # sai acelerando
def eio(x): x=cl(x);return 8*x**4 if x<.5 else 1-(-2*x+2)**4/2
R=skia.Rect.MakeXYWH
def cor(h,a=1.): return skia.Color4f(*(int(h[i:i+2],16)/255 for i in(1,3,5)),cl(a))
def pt(col,a=1.,sw=0):
    p=skia.Paint(AntiAlias=True,Color4f=cor(col,a))
    if sw: p.setStyle(skia.Paint.kStroke_Style);p.setStrokeWidth(sw);p.setStrokeCap(skia.Paint.kRound_Cap);p.setStrokeJoin(skia.Paint.kRound_Join)
    return p
XI,SI,IN='BarlowCondensed-800i','BarlowCondensed-600i','Inter-600'
_F,_G={},{}
def glifos(s,f=XI,tr=0):
    k=(s,f,tr)
    if k not in _G:
        if f not in _F:
            d=open(A+'fontes/'+f+'.ttf','rb').read();h=hb.Font(hb.Face(d));_F[f]=(h,skia.Font(skia.Typeface.MakeFromFile(A+'fontes/'+f+'.ttf'),1000),h.face.upem)
        h,sf,u=_F[f];b=hb.Buffer();b.add_str(s);b.guess_segment_properties();hb.shape(h,b,{'kern':True});L=[];x=0
        for g,p in zip(b.glyph_infos,b.glyph_positions):
            q=sf.getPath(g.codepoint)
            if q and not q.isEmpty(): L.append((q,x))
            x+=p.x_advance*1000/u+tr
        x0=min(q.getBounds().left()+a for q,a in L);x1=max(q.getBounds().right()+a for q,a in L);_G[k]=([(q,a-x0) for q,a in L],x1-x0)
    return _G[k]
def larg(s,z,f=XI,tr=0): return glifos(s,f,tr)[1]*z/1000
def cabe(s,w,f=XI,tr=0): return w*1000/glifos(s,f,tr)[1]
def alt(s,z,f=XI):
    P=[q.getBounds() for q,_ in glifos(s,f)[0]];return -min(b.top() for b in P)*z/1000,max(b.bottom() for b in P)*z/1000
def tx(c,s,x,y,z,t,t0,t1=99.,al='l',f=XI,col=BR,modo='sobe',tr=0,st=.018,d=.46,a=1.,paint=None):
    """texto animado letra a letra; y = linha de base"""
    if t<t0 or t>=t1: return
    L,w=glifos(s,f,tr);k=z/1000;X=x-(w*k if al=='r' else w*k/2 if al=='c' else 0);up,dn=alt(s,z,f);h=up+dn
    c.save()
    if modo in('sobe','desce'): c.clipRect(skia.Rect.MakeLTRB(X-60,y-up-6,X+w*k+60,y+dn+6),True)
    n=len(L)
    for j,(P,gx) in enumerate(L):
        p=eo((t-t0-j*st)/d);q=ei(pr(t,t1-.24+.05*j/max(n,1),.19));dx=dy=0.;al_=a
        if modo=='sobe': dy=(1-p)*(h+14)-q*(h+14)
        elif modo=='desce': dy=-(1-p)*(h+14)+q*(h+14)
        elif modo=='corre': dx=-(1-p)*(700+40*(n-j))+q*900;al_=a*cl(p*3)*(1-q)
        elif modo=='abre': dx=(gx*k-w*k/2)*(-.30)*(1-p)+(gx*k-w*k/2)*.12*q;al_=a*cl(p*1.6)*(1-q)
        c.save();c.translate(X+gx*k+dx,y+dy);c.scale(k,k);r=paint or pt(col,al_)
        c.drawPath(P,r);c.restore()
    c.restore()
def ln(c,x0,y0,x1,y1,t,t0,t1=99.,d=.5,col=BR,sw=4,a=1.):   # cresce de um lado, some pelo outro
    p=eo(pr(t,t0,d));q=ei(pr(t,t1-.24,.22))
    if p>q: p_=pt(col,a,sw);p_.setStrokeCap(skia.Paint.kButt_Cap);c.drawLine(lerp(x0,x1,q),lerp(y0,y1,q),lerp(x0,x1,p),lerp(y0,y1,p),p_)
def tarja(c,x,y,w,h,t,t0,t1=99.,d=.4,col=VM,a=1.,inc=.21):  # faixa inclinada no mesmo angulo da letra
    p=eo(pr(t,t0,d));q=ei(pr(t,t1-.24,.22))
    if p<=q: return
    s=h*inc;P=skia.Path();l,r=x+w*q,x+w*p;P.moveTo(l+s,y);P.lineTo(r+s,y);P.lineTo(r,y+h);P.lineTo(l,y+h);P.close();c.drawPath(P,pt(col,a))
def pino(c,x,y,s,col=VM):
    P=skia.Path();r=.36*s;cy=y-.64*s;P.moveTo(x,y);P.cubicTo(x-.12*s,y-.24*s,x-r,cy+.24*s,x-r,cy);P.arcTo(R(x-r,cy-r,2*r,2*r),180,180,False);P.cubicTo(x+r,cy+.24*s,x+.12*s,y-.24*s,x,y);P.close()
    c.drawPath(P,pt(col));c.drawPath(P,pt(BR,1,s*.045));c.drawCircle(x,cy,.14*s,pt(BR))
def poli(p,fecha=False):
    P=skia.Path();P.moveTo(*map(float,p[0]))
    for v in p[1:]: P.lineTo(float(v[0]),float(v[1]))
    if fecha: P.close()
    return P
def sk(m):
    m=cv2.cvtColor(m,cv2.COLOR_BGRA2RGBA).astype(np.float32);m[...,:3]*=m[...,3:]/255;return skia.Image.fromarray(np.uint8(m).copy(),colorType=skia.kRGBA_8888_ColorType)
AM=skia.SamplingOptions(skia.FilterMode.kLinear,skia.MipmapMode.kLinear)
def im(c,i,x,y,w,a=1.): c.drawImageRect(i,R(x,y,w,w*i.height()/i.width()),AM,pt(BR,a))
# ---------- logo Turfe Online: contornos tirados da propria imagem ----------
_l=cv2.imread(A+'logos/logoT.png',-1);LN=_l.shape[0];LOGO=sk(_l).withDefaultMipmaps();JOCKEY=sk(cv2.imread(A+'logos/logoJ.png',-1)).withDefaultMipmaps()
_a=np.argwhere(_l[...,3]>128);(CY,CX),RO=(_a.min(0)+_a.max(0))/2,(_a[:,1].max()-_a[:,1].min())/2;RI=RO*.90
_h=cv2.cvtColor(_l[...,:3],cv2.COLOR_BGR2HSV);_y,_x=np.mgrid[:LN,:LN];_in=np.hypot(_x-CX,_y-CY)<RI*.97
_sat=((_h[...,1]>95)&_in&(_y<CY+RO*.66)).astype(np.uint8)*255;_sat=cv2.morphologyEx(_sat,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
_c,_hi=cv2.findContours(cv2.GaussianBlur(_sat,(0,0),1.2)//128*255,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
def _sm(p):
    p=p[:,0].astype(float);n=len(p);k=np.exp(-np.arange(-6,7)**2/8.);k/=k.sum();q=np.vstack([p[-6:],p,p[:6]]);return np.column_stack([np.convolve(q[:,i],k,'valid') for i in(0,1)])[::2]
TRACOS=[poli(_sm(p),True) for p in _c if cv2.contourArea(p)>60 and len(p)>40]
_v=_l.copy();_m=cv2.dilate(_sat,np.ones((9,9),np.uint8));_v[...,:3]=cv2.inpaint(cv2.resize(_l[...,:3],None,fx=.5,fy=.5),cv2.resize(_m,None,fx=.5,fy=.5,interpolation=0),7,cv2.INPAINT_TELEA).repeat(2,0).repeat(2,1)[:LN,:LN]*(_m[...,None]>0)+_l[...,:3]*(_m[...,None]==0)
VAZIA=sk(_v).withDefaultMipmaps()
def trim(P,a,b):
    m=skia.PathMeasure(P,False);L=m.getLength();o=skia.Path();m.getSegment(a*L,b*L,o,True);return o
def logo(c,cx,cy,d,t,t0,t1=99.,vel=1.,brilho=True):
    if t<t0 or t>=t1: return
    u=(t-t0)*vel;k=d/(2*RO);c.save();c.translate(cx-CX*k,cy-CY*k);c.scale(k,k)
    sai=ei(pr(t,t1-.24,.22))
    if sai: c.translate(CX,CY);c.scale(1-.12*sai,1-.12*sai);c.translate(-CX,-CY);c.saveLayer(None,pt(BR,1-sai))
    # 1) traco fino percorre os aneis e o desenho
    e1=eio(pr(u,0,.62));some=1-pr(u,1.05,.25)
    # 2) preenchimento: anel por varredura, disco por abertura, desenho por mascara inclinada
    f=eio(pr(u,.42,.55))
    if f>0:
        c.save()
        if f<.999: P=skia.Path();P.moveTo(CX,CY);P.arcTo(R(CX-RO*1.1,CY-RO*1.1,RO*2.2,RO*2.2),-90,359.9*f,False);P.close();c.clipPath(P,True)
        c.save();D=skia.Path();D.addCircle(CX,CY,RI*.985);c.clipPath(D,skia.ClipOp.kDifference,True);im(c,LOGO,0,0,LN);c.restore();c.restore()
        g=eio(pr(u,.46,.5));c.save();D=skia.Path();D.addCircle(CX,CY,RI*g);c.clipPath(D,True);im(c,VAZIA,0,0,LN);c.restore()
    h=eio(pr(u,.72,.62))
    if h>0:
        c.save();x=lerp(CX-RI*1.5,CX+RI*1.5,h);P=poli([(-LN,-9),(x+LN*.12,-9),(x-LN*.12,LN+9),(-LN,LN+9)],True);c.clipPath(P,True);D=skia.Path();D.addCircle(CX,CY,RI*.99);c.clipPath(D,True);im(c,LOGO,0,0,LN);c.restore()
    if some>0:
        for r,o in((RO,-90),(RI,90)):
            P=skia.Path();P.addArc(R(CX-r,CY-r,2*r,2*r),o,359.9);q=trim(P,0,e1);c.drawPath(q,pt(BR,some,3.2/k))
        for j,P in enumerate(TRACOS):
            b=eio(pr(u,.14+.02*(j%9),.62))
            if b>0: c.drawPath(trim(P,0,b),pt(BR if pr(u,.7,.1)<.5 else '#7FB2FF',some,2.4/k))
    if u>1.6: im(c,LOGO,0,0,LN)
    if brilho and 1.45<u<2.25:   # passagem de luz contida
        x=lerp(CX-RO*1.7,CX+RO*1.7,eio(pr(u,1.45,.8)));c.save();D=skia.Path();D.addCircle(CX,CY,RO);c.clipPath(D,True)
        s=skia.GradientShader.MakeLinear([skia.Point(x-90,0),skia.Point(x+90,36)],[0,0x70FFFFFF,0]);p=skia.Paint(AntiAlias=True,Shader=s);c.drawRect(R(0,0,LN,LN),p);c.restore()
    if sai: c.restore()
    c.restore()
