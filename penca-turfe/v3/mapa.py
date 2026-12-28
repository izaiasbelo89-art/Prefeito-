# Mapa real: imagem de satelite (Esri/Maxar) + rota pelas vias (OpenStreetMap). Coordenadas em Mercator 0..1
import os,json,math,functools,numpy as np,cv2
A=os.path.dirname(os.path.abspath(__file__))+'/mapa/'
META=json.load(open(A+'meta.json'));ROTA=np.load(A+'rota.npy')
def merc(lon,lat): return np.array([(lon+180)/360,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2])
KM=1/(40075.017*math.cos(math.radians(3.9)))
FORT=merc(-38.5267,-3.7319);JOQ=merc(-38.46864,-4.05921)
_d=np.r_[0,np.cumsum(np.hypot(*np.diff(ROTA,axis=0).T))]
def ponto(u): d=u*_d[-1];return np.array([np.interp(d,_d,ROTA[:,0]),np.interp(d,_d,ROTA[:,1])])
def trecho(u): d=u*_d[-1];k=_d<d;return np.vstack([ROTA[k],ponto(u)])
@functools.lru_cache(None)
def nivel(z,k):
    f=A+{'s':f's{z}.jpg','m':f'm{z}.png','r':f'r{z}.png'}[k]
    if not os.path.exists(f): return None
    I=cv2.imread(f,1 if k=='s' else 0)
    if k=='s':   # acude com reflexo do sol: devolve a cor de agua (so nesse ponto do mapa)
        n=256*2**z;x0,y0=[v*256 for v in META[str(z)]];a,b=ponto(.80),ponto(.98);X=int((a[0]-.6*KM)*n-x0);Y0,Y1=int((a[1]-1*KM)*n-y0),int((b[1]+6*KM)*n-y0)
        Y0=max(0,Y0);X=max(0,X);q=I[Y0:Y1,:X]
        if q.size:
            v=q.astype(int);m=((v.max(2)-v.min(2)<26)&(v.mean(2)>115)&(v.mean(2)<205)).astype(np.uint8);e=max(1,int(.05*KM*n));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8));c,l,s,_=cv2.connectedComponentsWithStats(m);g=np.isin(l,[i for i in range(1,c) if s[i,4]>(.45*KM*n)**2]).astype(np.uint8)
            g=cv2.GaussianBlur(cv2.dilate(g,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.)[...,None];I[Y0:Y1,:X]=np.uint8(q*(1-g)+(np.array([62,70,48])+.10*(q.astype(np.float32)-150))*g)
    return I
def vista(c,larg,vias=.35):   # centro, largura em km -> quadro 1080x1920 + funcao de projecao
    k=1080/(larg*KM);zf=math.log2(k/256);z=int(np.clip(math.floor(zf),11,17));f=np.clip((zf-z)/.8,0,1);f=f*f*(3-2*f)
    def pega(z,t,d=1):
        im=nivel(z,t);n=256*2**z/d;s=k/n;x0,y0=[v*256/d for v in META[str(z)]];M=np.float32([[s,0,(x0-c[0]*n)*s+540],[0,s,(y0-c[1]*n)*s+960]])
        if s<.7 and d==1: # reduz antes para nao serrilhar
            q=2;x,y=int(c[0]*n-x0),int(c[1]*n-y0);X=max(0,x-int(600/s));Y=max(0,y-int(1020/s));p=im[Y:y+int(1020/s),X:x+int(600/s)];p=cv2.resize(p,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);M=np.float32([[2*s,0,s*(X)+M[0,2]],[0,2*s,s*Y+M[1,2]]]);im=p
        return cv2.warpAffine(im,M,(1080,1920),flags=cv2.INTER_CUBIC if d==1 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE if z==11 else cv2.BORDER_CONSTANT).astype(np.float32)
    o=pega(z,'s')
    if z>11:
        m=pega(z,'m',8)[...,None]/255
        if m.min()<.99: m=np.clip(m*4-3,0,1);o=o*m+pega(z-1,'s')*(1-m)
    if f>.01:
        m=np.clip(pega(z+1,'m',8)[...,None]/255*4-3,0,1)*f;o=o*(1-m)+pega(z+1,'s')*m
    if vias:
        for q,w in((z,1-f),(z+1,f)):
            if w>.02 and nivel(q,'r') is not None: v=pega(q,'r')[...,None]/255*vias*w;o=o*(1-v)+235*v
    P=lambda p:np.column_stack([(np.atleast_2d(p)[:,0]-c[0])*k+540,(np.atleast_2d(p)[:,1]-c[1])*k+960])
    return np.clip(o,0,255),P
if __name__=='__main__':
    I=[]
    for c,l in(((FORT+JOQ)/2+[0,-9*KM],40),((FORT+[0,3*KM]),22),(ponto(.35),14),(ponto(.6),14),(ponto(.9),8),(JOQ,3.4),(JOQ,1.7)):
        o,P=vista(c,l);p=P(ROTA);cv2.polylines(o,[np.int32(p*8)],False,(255,255,255),7,cv2.LINE_AA,3);q=P(JOQ)[0];cv2.circle(o,(int(q[0]),int(q[1])),14,(0,0,255),-1);I.append(cv2.resize(o,(432,768),interpolation=cv2.INTER_AREA))
    cv2.imwrite('/tmp/claude-0/s/031942024762/scratchpad/v3/map.jpg',np.hstack(I))
