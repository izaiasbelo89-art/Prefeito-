import json,numpy as np,cv2
from concurrent.futures import ThreadPoolExecutor as P
J=json.load(open('tiles.json'));O='/home/user/Prefeito-/penca-turfe/v3/mapa/';meta={}
for z,v in J.items():
    v=[tuple(a) for a in v];xs=[a[0] for a in v];ys=[a[1] for a in v];x0,y0,x1,y1=min(xs),min(ys),max(xs),max(ys);w,h=(x1-x0+1)*256,(y1-y0+1)*256
    A=np.zeros((h,w,3),np.uint8);M=np.zeros((h//8,w//8),np.uint8);T=np.zeros((h,w),np.uint8)
    def put(a):
        x,y=a;im=cv2.imread(f't/s{z}_{x}_{y}');X,Y=(x-x0)*256,(y-y0)*256;A[Y:Y+256,X:X+256]=im;M[Y//8:Y//8+32,X//8:X//8+32]=255
        if z in('12','13','14','16'):
            r=cv2.imread(f't/r{z}_{x}_{y}',-1)
            if r is not None and r.ndim==3 and r.shape[2]==4: T[Y:Y+256,X:X+256]=r[...,3]
    list(P(4).map(put,v));cv2.imwrite(O+f's{z}.jpg',A,[1,90]);cv2.imwrite(O+f'm{z}.png',M)
    if T.any(): cv2.imwrite(O+f'r{z}.png',T)
    meta[z]=[x0,y0];print(z,w,h)
json.dump(meta,open(O+'meta.json','w'));np.save(O+'rota.npy',np.load('rota.npy'))
