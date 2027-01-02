import numpy as np,cv2
rng=np.random.default_rng(7); H,W=1900,1400
def fbm(seed,o0=3,o1=9,p=.55):
    r=np.random.default_rng(seed); z=np.zeros((H,W),'f4'); a=1
    for k in range(o0,o1):
        n=2**k; z+=a*cv2.resize(r.standard_normal((n*H//W+2,n)).astype('f4'),(W,H),interpolation=cv2.INTER_CUBIC); a*=p
    return z/z.std()
h=fbm(1)+.5*fbm(2,6,11,.75); 
# rachaduras finas
c=fbm(5,2,8,.5); cr=np.exp(-(np.abs(c)/.012)**1.2)*(fbm(6,2,5)>.55); h-=1.3*cv2.GaussianBlur(cr.astype('f4'),(0,0),1.2)
# contorno lascado
y,x=np.mgrid[0:H,0:W].astype('f4'); n=fbm(9,2,9,.55)
d=np.minimum(np.minimum(x-45,W-45-x),np.minimum(y-45,H-45-y)); q=90
dx=np.maximum(q-np.minimum(x-45,W-45-x),0); dy=np.maximum(q-np.minimum(y-45,H-45-y),0); d=np.where((dx>0)&(dy>0),q-np.hypot(dx,dy),d)
d=d+n*9; A=np.clip(d/2.2+.5,0,1); bis=np.clip(d/34,0,1); hh=cv2.GaussianBlur(h,(0,0),1)*5+ (1-(1-bis)**2)*46
gx=cv2.Sobel(hh,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(hh,cv2.CV_32F,0,1,ksize=3)/8
N=np.dstack([-gx,-gy,np.ones_like(gx)*1.6]); N/=np.linalg.norm(N,axis=2,keepdims=True); L=np.array([-.45,-.62,.64]); s=np.clip((N*L).sum(2),0,1)
alb=.36+.035*fbm(3,2,8)+.02*fbm(4,7,11,.9); v=alb*(.25+1.15*s)
base=np.dstack([v*.86,v*.95,v*1.06]) # BGR quente
vg=1-.28*np.clip(np.hypot((x-W/2)/(W/2),(y-H/2)/(H/2))-.45,0,1); base*=vg[...,None]
cv2.imwrite('pedra.png',np.dstack([(base*255).clip(0,255),A*255]).astype('uint8'))
