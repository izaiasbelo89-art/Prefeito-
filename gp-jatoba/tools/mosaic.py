# Baixa mosaicos de satélite (Esri World Imagery) e gera src/map.json em coordenadas de pixel global z17
import math, os, json, sys, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
CACHE = sys.argv[1]; os.makedirs(CACHE, exist_ok=True)
def gpx(lat, lon, z):
    n = 2**z * 256
    return (lon+180)/360*n, (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
def tile(z, x, y):
    f = f'{CACHE}/{z}_{x}_{y}.jpg'
    if not os.path.exists(f) or os.path.getsize(f) < 500:
        subprocess.run(['curl', '-s', '--retry', '3', '-o', f, f'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'])
    return f
def mosaic(name, z, lat0, lon0, lat1, lon1):
    x0, y0 = [int(v//256) for v in gpx(lat0, lon0, z)]
    x1, y1 = [int(v//256) for v in gpx(lat1, lon1, z)]
    xs, ys = range(x0, x1+1), range(y0, y1+1)
    jobs = [(z, x, y) for x in xs for y in ys]
    with ThreadPoolExecutor(16) as ex: files = list(ex.map(lambda a: tile(*a), jobs))
    im = Image.new('RGB', (len(xs)*256, len(ys)*256))
    for (zz, x, y), f in zip(jobs, files):
        im.paste(Image.open(f).convert('RGB'), ((x-x0)*256, (y-y0)*256))
    im.save(f'public/map/{name}.jpg', quality=88)
    s = 2**(17-z)
    print(name, im.size, len(jobs), 'tiles')
    return dict(src=f'map/{name}.jpg', x=x0*256*s, y=y0*256*s, w=im.size[0]*s, h=im.size[1]*s)
P = lambda lat, lon: list(gpx(lat, lon, 17))
layers = [
    mosaic('wide', 13, -5.84, -39.36, -6.42, -38.88),
    mosaic('mid', 15, -5.99, -39.135, -6.15, -39.005),
    mosaic('near', 17, -6.0425, -39.0800, -6.0645, -39.0580),
]
route = json.load(open(sys.argv[2]))
json.dump(dict(layers=layers,
    cidade=P(-6.2511238, -39.1995458),
    hipodromo=P(-6.0533607, -39.0690055),
    route=[P(la, lo) for lo, la in route]), open('src/map.json', 'w'))
