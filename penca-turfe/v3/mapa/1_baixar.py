import json,math,os,subprocess,numpy as np,cv2
from concurrent.futures import ThreadPoolExecutor as P
g=json.load(open('rota.json'))['routes'][0]['geometry']['coordinates']
def merc(lon,lat): return (lon+180)/360,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2
R=np.array([merc(*p) for p in g]);D=np.array(merc(-38.46864,-4.05921));np.save('rota.npy',R)
kmpx=lambda z:40075.017*math.cos(math.radians(3.9))/256/2**z
def box(x0,y0,x1,y1,z): n=2**z;return {(x,y) for x in range(int(x0*n),int(x1*n)+1) for y in range(int(y0*n),int(y1*n)+1)}
km=1/(40075.017*math.cos(math.radians(3.9)))
print('extensao km', (R.max(0)-R.min(0))/km, 'oeste',R[:,0].min(),D)
def cor(z,rx,ry,pts): 
    s=set()
    for p in pts: s|=box(p[0]-rx*km,p[1]-ry*km,p[0]+rx*km,p[1]+ry*km,z)
    return s
c=(R.max(0)+R.min(0))/2
J={11:box(c[0]-32*km,c[1]-52*km,c[0]+32*km,c[1]+52*km,11),12:box(c[0]-24*km,c[1]-40*km,c[0]+24*km,c[1]+40*km,12),13:cor(13,11,17,R[::6]),14:cor(14,5.5,9,R[::4]),15:cor(15,3,5,[p for p in R if np.hypot(*(p-D))<9*km]),16:cor(16,1.6,2.8,[p for p in R if np.hypot(*(p-D))<3*km]),17:cor(17,.9,1.5,[D]),18:cor(18,.62,1.05,[D])}
print({k:len(v) for k,v in J.items()})
os.makedirs('t',exist_ok=True)
S={'s':'World_Imagery','r':'Reference/World_Transportation'}
def get(a):
    k,z,x,y=a;f=f't/{k}{z}_{x}_{y}'
    if os.path.exists(f) and os.path.getsize(f)>100: return 1
    for _ in range(3):
        subprocess.run(['curl','-s','-m','20','-o',f,f'https://server.arcgisonline.com/ArcGIS/rest/services/{S[k]}/MapServer/tile/{z}/{y}/{x}'])
        if os.path.exists(f) and cv2.imread(f) is not None: return 1
    return 0
L=[('s',z,*q) for z,v in J.items() for q in v]+[('r',z,*q) for z in(12,13,14,16) for q in J[z]]
with P(24) as p: r=list(p.map(get,L))
print(len(L),sum(r))
json.dump({k:sorted(v) for k,v in J.items()},open('tiles.json','w'))
