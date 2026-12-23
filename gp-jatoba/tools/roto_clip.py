# Rotoscopia de um clipe já limpo (mp4) -> public/<dest>/f (fundo jpg) e m (recorte webp)
import subprocess, os, sys, glob
from PIL import Image, ImageFilter
from rembg import new_session, remove
src, dest, model = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else 'isnet-general-use')
sess = new_session(model)
pf, pm = f'{dest}/f', f'{dest}/m'
os.makedirs(pf, exist_ok=True); os.makedirs(pm, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', 'fps=30,scale=1080:1920:flags=lanczos', '-q:v', '3', f'{pf}/%03d.jpg'])
for f in sorted(glob.glob(f'{pf}/*.jpg')):
    im = Image.open(f).convert('RGB')
    m = remove(im.resize((540, 960), Image.LANCZOS), session=sess, only_mask=True, post_process_mask=True)
    m = m.resize(im.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
    rgba = im.copy(); rgba.putalpha(m)
    rgba.save(f'{pm}/{os.path.basename(f)[:-4]}.webp', quality=88, method=4)
print(dest, len(glob.glob(f'{pm}/*.webp')), flush=True)
