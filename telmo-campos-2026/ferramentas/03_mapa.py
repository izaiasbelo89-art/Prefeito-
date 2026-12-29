"""Gera as texturas de relevo (4 níveis) e os vetores do mapa.
Uso: python3 ferramentas/03_mapa.py <pasta_raw>   (requer numpy, pillow)"""
import json,sys,math,io,pathlib,urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image,ImageFilter
R=pathlib.Path(__file__).parent.parent; RAW=pathlib.Path(sys.argv[1]); (RAW/'t').mkdir(exist_ok=True)
def mx(lon):return (lon+180)/360
def my(lat):s=math.sin(math.radians(lat));return .5-math.log((1+s)/(1-s))/(4*math.pi)
def tile(z,x,y):
    f=RAW/f't/{z}_{x}_{y}.png'
    if not f.exists():
        for i in range(4):
            try: f.write_bytes(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=40).read());break
            except Exception as e: err=e
        else: raise err
    a=np.asarray(Image.open(f).convert('RGB')).astype('f4');return a[...,0]*256+a[...,1]+a[...,2]/256-32768
def blur(a,r):
    k=np.exp(-np.arange(-3*r,3*r+1)**2/(2*r*r));k/=k.sum()
    p=np.pad(a,3*r,mode='edge')
    p=np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),0,p);return np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),1,p)
L=[('brasil',6,(-80,-46,-20,24),2.2),('nordeste',8,(-48,-14.5,-33.5,-1.5),1.5),('ceara',9,(-41.8,-8.2,-36.4,-2.4),1.2),('metro',11,(-39.45,-4.35,-37.95,-3.2),1.0)]
def lerp(c,v,xs):
    c=np.array(c,'f4');return np.stack([np.interp(v,xs,c[:,i]) for i in range(3)],-1)
meta=[]
for n,z,(w,s,e,no),ex in L:
    N=2**z;x0,x1=int(mx(w)*N),int(mx(e)*N);y0,y1=int(my(no)*N),int(my(s)*N)
    J=[(x,y) for y in range(y0,y1+1) for x in range(x0,x1+1)]
    with ThreadPoolExecutor(12) as p: T=list(p.map(lambda q:tile(z,*q),J))
    H=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),'f4')
    for (x,y),t in zip(J,T): H[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=t
    px=40075016/(256*N)
    kmx=px/1000
    def wide(a,km):                                 # desfoque largo em km, feito em escala reduzida
        f=max(1,int(km/kmx/4));h,w_=a.shape
        im=Image.fromarray((a*255).astype('u1')).resize((max(1,w_//f),max(1,h//f)),Image.BOX).filter(ImageFilter.GaussianBlur(km/kmx/f))
        return np.asarray(im.resize((w_,h),Image.BICUBIC)).astype('f4')/255
    sea=np.clip(1-H/1.2,0,1); sea=np.where(wide(sea,6 if z>8 else 40)>.93,1,sea)  # 0 m = linha d'água; remove ruído em mar aberto
    G=np.maximum(H,0);G=blur(G,1)
    gy,gx=np.gradient(G,px/ (ex*3.2)); q=np.sqrt(gx*gx+gy*gy+1)
    def sh(az,al):
        a,b=math.radians(az),math.radians(al);return np.clip((-gx*math.sin(a)*math.cos(b)+gy*math.cos(a)*math.cos(b)+math.sin(b))/q,0,1)
    S=.65*sh(315,42)+.35*sh(270,55); flat=.65*math.sin(math.radians(42))+.35*math.sin(math.radians(55)); S=S/flat
    land=lerp([(232,222,201),(226,213,188),(214,196,166),(196,173,140),(178,154,123)],G,[0,120,400,900,1900])
    sf=np.where(S<1,1-(1-S)*.62,1+(S-1)*.28)[...,None]
    land=land*sf+np.where(S<1,(1-S),0)[...,None]*np.array([8,2,14],'f4')
    near,far=wide(sea,9),wide(sea,110)
    water=lerp([(214,215,201),(196,204,194),(181,193,187)],near,[.45,.8,1])
    water=water-(np.clip(far-.55,0,.45)/.45)[...,None]*np.array([22,17,14],'f4')
    im=land*(1-sea[...,None])+water*sea[...,None]
    rng=np.random.default_rng(7);im+=rng.normal(0,1.6,im.shape[:2])[...,None]
    I=Image.fromarray(np.clip(im,0,255).astype('u1'));I.save(R/f'assets/mapa/{n}.jpg',quality=86,subsampling=0,optimize=True)
    meta.append(dict(nome=n,x0=x0/N,y0=y0/N,x1=(x1+1)/N,y1=(y1+1)/N,w=I.width,h=I.height)); print(n,I.size,(R/f'assets/mapa/{n}.jpg').stat().st_size//1024,'KB')
# ---- vetores
sys.path.insert(0,str(R/'ferramentas'))
def simp(p,e):
    if len(p)<4:return p
    keep={0,len(p)-1};st=[(0,len(p)-1)]
    if p[0]==p[-1]:
        m=max(range(len(p)),key=lambda i:(p[i][0]-p[0][0])**2+(p[i][1]-p[0][1])**2);keep.add(m);st=[(0,m),(m,len(p)-1)]
    while st:
        a,b=st.pop();ax,ay=p[a];bx,by=p[b];dx,dy=bx-ax,by-ay;l=dx*dx+dy*dy or 1e-12;m=0;mi=0
        for i in range(a+1,b):
            t=max(0,min(1,((p[i][0]-ax)*dx+(p[i][1]-ay)*dy)/l));q=((p[i][0]-ax-t*dx)**2+(p[i][1]-ay-t*dy)**2)**.5
            if q>m:m,mi=q,i
        if m>e:keep.add(mi);st+=[(a,mi),(mi,b)]
    return [p[i] for i in sorted(keep)]
def rings(g):
    if g['type']=='Polygon':return [g['coordinates'][0]]
    if g['type']=='MultiPolygon':return [p[0] for p in g['coordinates']]
    if g['type']=='LineString':return [g['coordinates']]
    if g['type']=='MultiLineString':return g['coordinates']
    return []
def pack(rs,e,mn=0):
    o=[]
    for r in rs:
        if mn and (max(p[0] for p in r)-min(p[0] for p in r))<mn:continue
        s=simp([tuple(p[:2]) for p in r],e)
        if len(s)>1:o.append([[round(a,4),round(b,4)] for a,b in s])
    return o
V=dict(camadas=meta)
V['ufs']={f['properties']['iso_3166_2'][3:]:pack(rings(f['geometry']),.008,.12) for f in json.load(open(RAW/'ne_10m_admin_1_states_provinces.json'))['features'] if f['properties']['iso_a2']=='BR' and '-' in (f['properties']['iso_3166_2'] or '')}
SA='ARG BOL CHL COL GUY PER PRY SUR URY VEN FRA'.split()
V['paises']=[x for f in json.load(open(RAW/'ne_10m_admin_0_countries.json'))['features'] if f['properties']['ADM0_A3'] in SA for x in pack([r for r in rings(f['geometry']) if -83<r[0][0]<-30 and r[0][1]<14],.03,.5)]
V['rios']=[x for f in json.load(open(RAW/'ne_10m_rivers_lake_centerlines.json'))['features'] if f['properties'].get('scalerank',9)<=5 for x in pack([r for r in rings(f['geometry']) if -78<r[0][0]<-33 and -34<r[0][1]<9],.01)]
d=json.load(open(R/'data/destinos.json'));M={}
for k in {x['ibge'][:2] for x in d.values()}:
    for f in json.load(open(RAW/f'mun{k}.json'))['features']:
        i=str(f['properties']['id'])
        if any(x['ibge']==i for x in d.values()):M[i]=pack(rings(f['geometry']),.001)
V['municipios']=M
json.dump(V,open(R/'data/mapa.json','w'),separators=(',',':'));print({k:len(v) for k,v in V.items()},(R/'data/mapa.json').stat().st_size//1024,'KB')
