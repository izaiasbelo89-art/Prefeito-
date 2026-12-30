"""Textura equirretangular da Terra para o globo. Uso: python3 ferramentas/05_globo.py <pasta_raw>"""
import sys,math,pathlib,urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image,ImageFilter
R=pathlib.Path(__file__).parent.parent;T=pathlib.Path(sys.argv[1])/'t';Z=4;N=2**Z
def tile(q):
    x,y=q;f=T/f'{Z}_{x}_{y}.png'
    if not f.exists():f.write_bytes(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png',timeout=40).read())
    a=np.asarray(Image.open(f).convert('RGB')).astype('f4');return a[...,0]*256+a[...,1]+a[...,2]/256-32768
J=[(x,y) for y in range(N) for x in range(N)]
with ThreadPoolExecutor(12) as p:A=list(p.map(tile,J))
M=np.zeros((N*256,N*256),'f4')
for (x,y),a in zip(J,A):M[y*256:y*256+256,x*256:x*256+256]=a
H=2048;lat=np.radians(90-(np.arange(H)+.5)*180/H);s=np.sin(np.clip(lat,-1.4844,1.4844))
row=np.clip(((.5-np.log((1+s)/(1-s))/(4*math.pi))*N*256).astype(int),0,N*256-1);E=M[row]
gy,gx=np.gradient(np.maximum(E,0));sh=np.clip(1+(-gx+gy)*-.0011*-1,.55,1.35)[...,None]
def ramp(v,xs,c):
    c=np.array(c,'f4');return np.stack([np.interp(v,xs,c[:,i]) for i in range(3)],-1)
land=ramp(E,[0,300,1200,3000,5500],[(44,150,96),(36,132,84),(25,104,68),(18,80,56),(120,170,140)])*sh
sea=ramp(-E,[0,200,3000,6000],[(16,84,96),(10,58,74),(7,44,60),(5,36,50)])
m=np.asarray(Image.fromarray(((E>0)*255).astype('u1')).filter(ImageFilter.GaussianBlur(.7))).astype('f4')[...,None]/255
Image.fromarray(np.clip(land*m+sea*(1-m),0,255).astype('u1')).save(R/'assets/mapa/globo.jpg',quality=86)
