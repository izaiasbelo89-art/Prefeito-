"""Vetoriza o logo: gera public/logo.png (recorte circular) e src/logoPaths.ts."""
import sys, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from skimage import measure
src = sys.argv[1]
CX, CY, R = 563, 483.5, 370
im = Image.open(src).convert('RGB')
S = 2
box = (int(CX-R), int(CY-R), int(CX+R), int(CY+R))
crop = im.crop(box).resize((2*R*S, 2*R*S), Image.LANCZOS)
mask = Image.new('L', (crop.width*2, crop.height*2), 0)
ImageDraw.Draw(mask).ellipse((4, 4, mask.width-5, mask.height-5), fill=255)
out = crop.convert('RGBA'); out.putalpha(mask.resize(crop.size, Image.LANCZOS)); out.save('public/logo.png')
a = np.asarray(im).astype(float)
g = np.clip((a[..., 0]-a[..., 2]-10)/75, 0, 1)
yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
g[((xx-CX)**2+(yy-CY)**2) > 340**2] = 0
l, n = nd.label(g > .47, np.ones((3, 3)))
parts = [i for i in range(1, n+1) if (l == i).sum() > 1000]
names = ['crina', 'pescoco', 'D', 'P']
res = {}
for name, i in zip(names, parts):
    near = nd.binary_dilation(l == i, iterations=3) & ~((l > 0) & (l != i))
    z = nd.zoom(np.where(near, g, 0), 4, order=3)
    z = nd.gaussian_filter(z, 1.6)
    polys = []
    for c in measure.find_contours(z, .5):
        if len(c) < 120: continue
        c = measure.approximate_polygon(c, .35)
        f = (a.shape[1]-1)/(z.shape[1]-1)
        polys.append([[round(float(x*f+.5-box[0]), 2), round(float(y*f+.5-box[1]), 2)] for y, x in c[:-1]])
    polys.sort(key=len, reverse=True)
    res[name] = polys
    print(name, [len(p) for p in polys])
open('src/logoPaths.ts', 'w').write('// Gerado por scripts/trace_logo.py. Coordenadas em um quadro de 740x740.\nexport type Pt = [number, number];\nexport const LOGO: Record<"crina" | "pescoco" | "D" | "P", Pt[][]> = ' + json.dumps(res, separators=(',', ':')) + ';\n')
v = Image.new('RGB', (1480, 740), 'black'); d = ImageDraw.Draw(v)
v.paste(crop.resize((740, 740)), (0, 0))
for k, ps in res.items():
    for p in ps: d.line([(x+740, y) for x, y in p+[p[0]]], fill=(255, 200, 60))
v.save(sys.argv[2])
