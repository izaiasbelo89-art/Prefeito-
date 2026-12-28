# Etapa 1: gera as filmagens limpas, quadro a quadro (sem azul e sem texto). uso: fundo.py plano|todos parte de
import sys,os,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../edicao')
import motor as m
from planos import *
O=os.environ.get('FUNDO','fundo/')
M=33 # quadros extras depois do corte, para a transicao
def quadro(i,n):  # n = quadro do filme; aceita sobra
    t0,src,st,sp,a,b,_=P[i];L=T0[i+1]-t0 if i<len(P)-1 else 4.7
    t=n/30;u=(t-t0);s=st+u*sp;s=max(0,min(s,21.1 if src=='a' else 40.93));q=np.clip(u/L,-.1,1.15);q=q*.7+.3*(q*q*(3-2*q)) if 0<=q<=1 else q
    x,y,w=(a[k]+(b[k]-a[k])*q for k in range(3));sw,sh=(1920,1080) if src=='a' else (2160,3840);h=w*1920/1080
    if h>sh: h=sh;w=h*.5625
    x=np.clip(x,0,sw-w);y=np.clip(y,0,sh-h);k=1080/w;Mx=np.array([[k,0,-x*k],[0,k,-y*k]],np.float32)
    f=m.idx(src,s);f=round(f*2)/2 if sp==.5 and src=='b' else f;j=min(int(f),1264 if src=='a' else 1228);r=f-j;v=sp*(2 if src=='a' else 1)
    if v<.95 and .06<r<.94: A,ma=m.one(src,j,s,Mx,True);B,mb=m.one(src,j+1,s,Mx,True);o,mt=m.flowmix(A,B,r,ma,mb)
    else: o,mt=m.one(src,j+(r>=.5),s,Mx,True)
    if src=='a': o=o+.55*(o-cv2.GaussianBlur(o,(0,0),2.2))
    return np.clip(o,0,255).astype(np.uint8),mt
if __name__=='__main__':
    os.makedirs(O,exist_ok=True)
    J=[]
    for i,p in enumerate(P):
        if p[1]=='mapa': continue
        a=int(np.ceil(p[0]*30-1e-6));b=min(FIM,int(np.ceil(T0[i+1]*30-1e-6))+14);a2=max(0,a-10);J+=[(i,n) for n in range(a2,b)]
    if sys.argv[1]=='meio': J=[(i,int((p[0]+min(T0[i+1],47.3))*15)) for i,p in enumerate(P) if p[1]!='mapa']
    J.sort(key=lambda a:(P[a[0]][3]<.75 and P[a[0]][1]=='b'))
    k,d=(int(v) for v in sys.argv[2:4])
    for i,n in J[k::d]:
        f=f'{O}{i:02d}_{n:04d}'
        if os.path.exists(f+'.jpg') and sys.argv[1]!='meio': continue
        o,mt=quadro(i,n);cv2.imwrite(f+'.jpg',o,[1,93])
        if mt is not None: cv2.imwrite(f+'_m.png',np.uint8(np.clip(mt,0,1)*255))
