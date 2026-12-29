"""Gera texturas, efeitos sonoros originais, recorte das logos e a rota (OSRM/OpenStreetMap)."""
import sys, json, numpy as np, wave
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d
from scipy.signal import butter, sosfilt
logoF, logoR, route, ama, out = sys.argv[1:]
rng=np.random.default_rng(7)
for src,name in((logoF,'logo-festejo'),(logoR,'logo-celeiro')):
    im=Image.open(src).convert('RGBA'); a=np.array(im); a[a[...,3]<24]=0
    im=Image.fromarray(a); im=im.crop(im.getbbox()); im.save(f'{out}/{name}.png'); print(name,im.size)
W,H=1080,1920
def n(a): a=a-a.min(); return a/a.max()
warp=gaussian_filter(rng.standard_normal((H,W)),(260,40)); warp=n(warp)*70
xs=(np.arange(W)[None]+warp)
base=gaussian_filter1d(rng.standard_normal(2000),1.6); fine=gaussian_filter1d(rng.standard_normal(2000),.6)
g=np.interp(xs,np.arange(2000),base)*.7+np.interp(xs,np.arange(2000),fine)*.18+n(gaussian_filter(rng.standard_normal((H,W)),(30,.6)))*.8
g=n(g); plank=np.ones((H,W))
for x in (268,542,808): plank[:,x-2:x+2]*=.45; plank[:,x+2:x+4]*=1.12
v=(.62+.5*g)*plank
Image.fromarray(np.clip(v[...,None]*np.array([66,42,27]),0,255).astype('uint8')).save(f'{out}/madeira.jpg',quality=88)
p=n(gaussian_filter(rng.standard_normal((H,W)),1.1))*.05+n(gaussian_filter(rng.standard_normal((H,W)),90))*.09+.89
fib=n(gaussian_filter(rng.standard_normal((H,W)),(.7,9)))*.05
Image.fromarray(np.clip((p+fib-.02)[...,None]*np.array([243,232,206]),0,255).astype('uint8')).save(f'{out}/papel.jpg',quality=90)
SR=44100
def save(nm,x,pk):
    x=x/np.abs(x).max()*pk; w=wave.open(f'{out}/{nm}.wav','wb'); w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
t=np.linspace(0,1,int(.55*SR)); no=rng.standard_normal(len(t))
save('sfx-faixa',(bp(no,300,1100)*np.sin(np.pi*t**.7)**2+.6*bp(no,1200,4200)*np.sin(np.pi*np.clip(t*1.15-.1,0,1))**3)*(1+.25*np.sin(2*np.pi*11*t)),.5)
t=np.linspace(0,1,int(.42*SR)); no=rng.standard_normal(len(t)); cr=np.repeat(rng.random(60)**3,len(t)//60+1)[:len(t)]
save('sfx-papel',bp(no,1800,7500)*gaussian_filter1d(cr,120)*np.sin(np.pi*t**.6),.5)
t=np.arange(int(.22*SR))/SR
save('sfx-encaixe',np.sin(2*np.pi*(95+70*np.exp(-t*60))*t)*np.exp(-t*26)+.25*bp(rng.standard_normal(len(t)),900,3000)*np.exp(-t*90),.6)
r=json.load(open(route))['routes'][0]['geometry']['coordinates']
A=json.load(open(ama))[0]
rg=json.load(open(ama)); poly=max((x['geojson'] for x in rg),key=lambda g:len(json.dumps(g)))['coordinates']
json.dump({'fonte':'OpenStreetMap / OSRM','destino':[-60.926601,3.639416],'rota':[[round(a,5),round(b,5)] for a,b in r],'amajari':[[round(a,4),round(b,4)] for a,b in poly[0]]},open(f'{out}/../src/rota.json','w'))
