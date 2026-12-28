import math,os,numpy as np,skia,uharfbuzz as hb,cv2
from dados import *
A=os.path.dirname(os.path.abspath(__file__))+'/'
hexc=lambda h,a=1.:skia.Color4f(int(h[1:3],16)/255,int(h[3:5],16)/255,int(h[5:7],16)/255,a)
IV,GR,RD,GF=(CORES[k] for k in('marfim','verde','vermelho','grafite'))
GR2='#1A3024';GR3='#2B4837';IV2='#E3D7C1';RD2='#A93327'   # tons das mesmas cores
cl=lambda x,a=0.,b=1.:max(a,min(b,x))
def pr(t,t0,d): return cl((t-t0)/d)
def eo(x): return 1-(1-cl(x))**4
def eio(x): x=cl(x);return 4*x**3 if x<.5 else 1-(-2*x+2)**3/2
def enc(t,t0,d=.55):          # ENCAIXE: chega, passa um nada e acomoda
    u=(t-t0)/d
    return 0. if u<=0 else 1-math.exp(-6.5*u)*math.cos(7.2*u)
def lerp(a,b,p): return a+(b-a)*p
# ---------- texto ----------
_F={}
def face(f):
    if f not in _F:
        d=open(A+'fontes/'+f+'.ttf','rb').read();h=hb.Font(hb.Face(d));_F[f]=(h,skia.Font(skia.Typeface.MakeFromFile(A+'fontes/'+f+'.ttf'),1000),h.face.upem)
    return _F[f]
B8,B7,B6,I5,I6='BarlowCondensed-800','BarlowCondensed-700','BarlowCondensed-600','Inter-500','Inter-600'
_T={}
def tp(s,f=B8,tr=0):          # contorno do texto (corpo 1000), com kerning; origem no canto da tinta
    k=(s,f,tr)
    if k not in _T:
        h,sf,u=face(f);b=hb.Buffer();b.add_str(s);b.guess_segment_properties();hb.shape(h,b,{'kern':True});P=skia.Path();x=0
        for g,p in zip(b.glyph_infos,b.glyph_positions):
            q=sf.getPath(g.codepoint)
            if q: P.addPath(q,x+p.x_offset*1000/u,0)
            x+=p.x_advance*1000/u+tr
        r=P.getBounds();P.offset(-r.left(),0);_T[k]=(P,r.width())
    return _T[k]
def wid(s,z,f=B8,tr=0): return tp(s,f,tr)[1]*z/1000
def fit(s,w,f=B8,tr=0): return w/tp(s,f,tr)[1]*1000
def pt(col,a=1.,st=None,sw=1.):
    p=skia.Paint(AntiAlias=True,Color4f=hexc(col,cl(a)))
    if st: p.setStyle(skia.Paint.kStroke_Style);p.setStrokeWidth(sw);p.setStrokeJoin(skia.Paint.kMiter_Join)
    return p
def tx(c,s,x,y,z,col=IV,f=B8,al='l',tr=0,a=1.,out=0,paint=None):   # y = linha de base
    P,w=tp(s,f,tr);k=z/1000;X=x-(w*k if al=='r' else w*k/2 if al=='c' else 0)
    c.save();c.translate(X,y);c.scale(k,k);p=paint or pt(col,a)
    if out: p=pt(col,a,1,out/k)
    c.drawPath(P,p);c.restore();return w*k
def rtx(c,s,x,y,z,col,p,d='up',f=B8,al='l',tr=0,a=1.,out=0):       # revelado por mascara
    if p<=0: return
    w=wid(s,z,f,tr);X=x-(w if al=='r' else w/2 if al=='c' else 0);h=z*(.98 if any(q in s for q in 'ÉÓÍÃÊÚÇ') else .76);b=z*(.22 if 'Ç' in s else .05)
    c.save();c.clipRect(skia.Rect.MakeLTRB(X-8,y-h,X+w+8,y+b),True)
    dx,dy={'up':(0,(1-p)*h*1.05),'down':(0,-(1-p)*h*1.05),'left':((1-p)*(w+16),0),'right':(-(1-p)*(w+16),0)}[d]
    tx(c,s,X+dx,y+dy,z,col,f,'l',tr,a,out);c.restore()
# ---------- formas ----------
R=skia.Rect.MakeXYWH
def box(c,x,y,w,h,col,a=1.,r=0,sw=0):
    if w<=0 or h<=0: return
    p=pt(col,a,1 if sw else None,sw)
    c.drawRoundRect(R(x,y,w,h),r,r,p) if r else c.drawRect(R(x,y,w,h),p)
def ln(c,x0,y0,x1,y1,col,sw=4,a=1.,p=1.): 
    if p>0: c.drawLine(x0,y0,lerp(x0,x1,p),lerp(y0,y1,p),pt(col,a,1,sw))
def shadow(c,P,a=.24,dy=16,s=20):
    p=pt(GF,a);p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,s));c.save();c.translate(0,dy);c.drawPath(P,p);c.restore()
rng=np.random.default_rng(3)
_g=rng.normal(0,1,(960,540)).astype(np.float32);_g=cv2.GaussianBlur(_g,(0,0),.8)+.8*cv2.GaussianBlur(rng.normal(0,1,(960,540)).astype(np.float32),(0,0),6)*5
_f=np.zeros((960,540),np.float32)
for _ in range(420):          # fibras do papel
    a,b,t=rng.uniform(0,540),rng.uniform(0,960),rng.uniform(0,6.3);l=rng.uniform(5,16);cv2.line(_f,(int(a),int(b)),(int(a+l*math.cos(t)),int(b+l*math.sin(t))),float(rng.choice([-1.6,1.6])),1,cv2.LINE_AA)
_g=cv2.resize(_g/_g.std()+_f,(1080,1920),interpolation=cv2.INTER_CUBIC)
_p=np.zeros((1920,1080,4),np.uint8);_p[...,3]=np.clip(np.abs(_g)*4.2,0,26);_p[_g>0,:3]=0;_v=_g<=0;_p[_v,:3]=_p[_v,3:4]   # premultiplicado
PAPEL=skia.Image.fromarray(_p.copy(),colorType=skia.kRGBA_8888_ColorType)
def paper(c,P,col=IV,sh=.24):  # ficha de papel com sombra discreta
    if sh: shadow(c,P,sh)
    c.drawPath(P,pt(col));c.save();c.clipPath(P,True);c.drawImage(PAPEL,0,0);c.restore()
def rr(x,y,w,h,r=0):
    P=skia.Path();P.addRoundRect(R(x,y,w,h),r,r);return P
def notch(x,y,w,h,r):         # cantos recortados para dentro (selo e ingresso)
    P=skia.Path();P.moveTo(x+r,y);P.lineTo(x+w-r,y);P.arcTo(R(x+w-r,y-r,2*r,2*r),180,-90,False);P.lineTo(x+w,y+h-r);P.arcTo(R(x+w-r,y+h-r,2*r,2*r),270,-90,False)
    P.lineTo(x+r,y+h);P.arcTo(R(x-r,y+h-r,2*r,2*r),0,-90,False);P.lineTo(x,y+r);P.arcTo(R(x-r,y-r,2*r,2*r),90,-90,False);P.close();return P
def perf(c,x0,y0,x1,y1,col,n=None,r=5,p=1.):
    L=math.hypot(x1-x0,y1-y0);n=n or int(L/24);q=pt(col)
    for i in range(int(n*p)+1): c.drawCircle(lerp(x0,x1,i/n),lerp(y0,y1,i/n),r,q)
def check(c,x,y,w,h,s,a=IV,b=GF):  # quadriculado da chegada
    c.save();c.clipRect(R(x,y,w,h),True);c.drawRect(R(x,y,w,h),pt(a));q=pt(b)
    for i in range(int(w/s)+2):
        for j in range(int(h/s)+2):
            if (i+j)%2: c.drawRect(R(x+i*s,y+j*s,s,s),q)
    c.restore()
def pista(c,cx,cy,col,n=5,w=58,rx=250,ly=330,sw=3,rot=0,a=1.): # curva de raias, tom sobre tom
    c.save();c.translate(cx,cy);c.rotate(rot);q=pt(col,a,1,sw)
    for i in range(n+1): d=rx+i*w;c.drawRoundRect(skia.Rect.MakeLTRB(-d,-ly-d,d,ly+d),d,d,q)
    c.restore()
def pin(c,x,y,s,col,furo):    # simbolo de localizacao; (x,y) = ponta
    P=skia.Path();r=.36*s;cy=y-.64*s;P.moveTo(x,y);P.cubicTo(x-.12*s,y-.24*s,x-r,cy+.24*s,x-r,cy);P.arcTo(R(x-r,cy-r,2*r,2*r),180,180,False);P.cubicTo(x+r,cy+.24*s,x+.12*s,y-.24*s,x,y);P.close()
    c.drawPath(P,pt(col));c.drawCircle(x,cy,.15*s,pt(furo))
# ---------- as tres raias que atravessam o filme ----------
N=260
class Fio(np.ndarray): pass
def rs(p):
    p=np.asarray(p,float);raw=p;d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];u=np.linspace(0,d[-1],N);o=np.c_[np.interp(u,d,p[:,0]),np.interp(u,d,p[:,1])].view(Fio);o.raw=raw;return o
hl=lambda y,x0=-20,x1=1100:rs([(x0,y),(x1,y)])
vl=lambda x,y0,y1:rs([(x,y0),(x,y1)])
qd=lambda x,y,w,h:rs([(x,y),(x+w,y),(x+w,y+h),(x,y+h),(x,y)])
ci=lambda cx,cy,r,a0=-90:rs([(cx+r*math.cos(math.radians(a0+i*3)),cy+r*math.sin(math.radians(a0+i*3))) for i in range(121)])
def raias(c,K,t,col,sw=5,a=1.):
    i=max(j for j in range(len(K)) if K[j][0]<=t or j==0);t0,d,S=K[i];pv=K[max(i-1,0)][2]
    for j in range(3):
        p=eio((t-t0-.05*j)/d) if i else 1.;q=np.asarray(pv[j])*(1-p)+np.asarray(S[j])*p if p<1 else getattr(S[j],'raw',S[j]);P=skia.Path();P.moveTo(*q[0])
        for v in q[1:]: P.lineTo(*v)
        if np.hypot(*(q[0]-q[-1]))<2: P.close()
        c.drawPath(P,pt(col[j] if isinstance(col,(list,tuple)) else col,a,1,sw))
# ---------- filmagem ----------
FB=os.environ.get('FILMAGEM','quadros/')
USO=set()
def filme(c,t,k,x,y,w,h,cx,cy,cw):  # janela (x,y,w,h); recorte centrado em cx,cy com largura cw no original 2160
    _,a,b,s=FILMAGENS[k]
    if not a<=t<b or w<2 or h<2: return
    if not os.environ.get('SEMFILME'):
        n=int(round((s+t-a)*30));im=cv2.imread(FB+'%05d.jpg'%n);ch=cw*h/w;X=cl(cx-cw/2,0,2160-cw);Y=cl(cy-ch/2,0,3840-ch)
        q=cv2.warpAffine(im,np.float32([[w/cw,0,-X*w/cw],[0,h/ch,-Y*h/ch]]),(int(math.ceil(w)),int(math.ceil(h))),flags=cv2.INTER_AREA if cw>w else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        if cw>w: # reducao limpa
            z=im[int(Y):int(Y+ch),int(X):int(X+cw)];q=cv2.resize(z,(int(math.ceil(w)),int(math.ceil(h))),interpolation=cv2.INTER_AREA)
        q=q.astype(np.float32)/255;q=np.clip((q-.5)*1.07+.5,0,1);q=np.uint8(q*255)
        c.drawImage(skia.Image.fromarray(np.dstack([q,np.full(q.shape[:2],255,np.uint8)]).copy(),colorType=skia.kBGRA_8888_ColorType),x,y)
        USO.add(int(round(t*30)))
def img(c,im,x,y,w,a=1.):
    c.drawImageRect(im,R(x,y,w,w*im.height()/im.width()),skia.SamplingOptions(skia.CubicResampler.Mitchell()),pt(IV,a))
def png(p):
    m=cv2.cvtColor(cv2.imread(p,-1),cv2.COLOR_BGRA2RGBA).astype(np.float32);m[...,:3]*=m[...,3:]/255
    return skia.Image.fromarray(m.astype(np.uint8).copy(),colorType=skia.kRGBA_8888_ColorType)
