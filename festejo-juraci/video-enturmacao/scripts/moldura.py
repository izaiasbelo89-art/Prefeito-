"""Base de madeira rústica (3 tábuas + viga) -> public/moldura-madeira.png"""
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter as G, map_coordinates as M
R=np.random.default_rng(7); W=1080; ST=2
def tabua(h,seed,tom):
    r=np.random.default_rng(seed); w=W*ST; h*=ST; y,x=np.mgrid[0:h,0:w].astype(float)
    def nz(sy,sx,a=1): n=G(r.standard_normal((h,w)),(sy,sx),mode='reflect'); return a*n/n.std()
    yy=y+nz(26,260,11)
    for _ in range(2):   # nós da madeira: as fibras desviam em volta
        kx,ky,s=r.uniform(.08,.92)*w,r.uniform(.3,.7)*h,r.uniform(16,26); d2=((x-kx)/(s*3.2))**2+((y-ky)/s)**2; yy+=np.sign(y-ky)*-s*1.5*np.exp(-d2/2.5)
    veio=np.sin(yy/ST*.62+nz(60,500,1.6))*.5+np.sin(yy/ST*1.9+nz(40,400,2))*.25
    fibra=M(G(r.standard_normal((h,w)),(.8,70)),[np.clip(yy,0,h-1),x],order=1); fibra/=fibra.std(); grosso=M(G(r.standard_normal((h,w)),(2.2,160)),[np.clip(yy,0,h-1),x],order=1); grosso/=grosso.std()
    v=.56+.085*veio+.055*fibra+.07*grosso+nz(50,300,.035); rach=np.clip(grosso-2.1,0,1)*.5; v=v-rach
    e=np.minimum(y,h-1-y)/ST; v*=np.clip(.35+e/7,0,1); v+=.16*np.exp(-((y/ST-5)/2.2)**2)-.10*np.exp(-(((h-y)/ST-6)/4)**2)
    c=np.stack([v*238,v*157+(v-.5)*14,v*88+(v-.5)*10],-1)*tom
    for px in (30,W-30):   # cravos
        for py in ((h/ST)*.5,):
            d=np.hypot(x/ST-px,y/ST-py); so=np.hypot(x/ST-px-2,y/ST-py-3); c*=(1-.55*np.exp(-(so/10)**4))[...,None]; m=np.clip(8.5-d,0,1)[...,None]; lz=np.clip(.32-.03*((x/ST-px)+(y/ST-py)),.12,.75)[...,None]; c=c*(1-m)+lz*np.array([150,142,132])*m
    return np.clip(c,0,255)
im=np.concatenate([tabua(74,3,1.06),tabua(118,11,.9),tabua(118,5,.82)],0)
im=Image.fromarray(im.astype('uint8')).resize((W,310),Image.LANCZOS); im.save('public/moldura-madeira.png'); print(im.size)
