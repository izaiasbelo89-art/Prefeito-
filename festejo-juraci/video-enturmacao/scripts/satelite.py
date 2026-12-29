import math,sys,io,urllib.request,json,concurrent.futures as cf
from PIL import Image
out=sys.argv[1]; D=(-60.926601,3.639416)
def px(lo,la,z):
    n=256*2**z; return ((lo+180)/360*n,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n)
def get(z,x,y):
    for _ in range(3):
        try: return x,y,Image.open(io.BytesIO(urllib.request.urlopen(f'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',timeout=25).read())).convert('RGB')
        except Exception as e: er=e
    print('falha',z,x,y,er); return x,y,None
meta={}
for z,c,nx,ny in((11,(-60.80,3.23),10,14),(12,(-60.80,3.23),8,15),(14,D,8,12),(16,D,8,12)):
    X,Y=px(*c,z); x0=round(X/256-nx/2); y0=round(Y/256-ny/2)
    im=Image.new('RGB',(nx*256,ny*256))
    with cf.ThreadPoolExecutor(8) as ex:
        for x,y,t in ex.map(lambda a:get(*a),[(z,x0+i,y0+j) for i in range(nx) for j in range(ny)]):
            if t: im.paste(t,((x-x0)*256,(y-y0)*256))
    im.save(f'{out}/sat{z}.jpg',quality=88); meta[z]=dict(x0=x0*256,y0=y0*256,w=nx*256,h=ny*256); print(z,im.size)
json.dump(meta,open(f'{out}/../src/v2/sat.json','w'))
