# junta os quadros de fundo em clipes (filmagens/) ou devolve os clipes em quadros. uso: empacota.py junta|abre pasta
import sys,os,glob,subprocess
A=os.path.dirname(os.path.abspath(__file__))+'/filmagens/';m,F=sys.argv[1],sys.argv[2].rstrip('/')+'/';os.makedirs(A,exist_ok=True);os.makedirs(F,exist_ok=True)
ff=lambda *a:subprocess.Popen(['ffmpeg','-v','error','-y',*a]);L=[]
if m=='junta':
    for i in sorted({os.path.basename(f)[:2] for f in glob.glob(F+'*.jpg')}):
        n=min(int(os.path.basename(f)[3:7]) for f in glob.glob(F+i+'_*.jpg'))
        L.append(['-framerate','30','-start_number',str(n),'-i',F+i+'_%04d.jpg','-c:v','libx264','-preset','fast','-crf','15','-pix_fmt','yuv420p',A+f'{i}_{n:04d}.mp4'])
        if os.path.exists(F+f'{i}_{n:04d}_m.png'): L.append(['-framerate','30','-start_number',str(n),'-i',F+i+'_%04d_m.png','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p',A+f'{i}_{n:04d}_m.mp4'])
else:
    for f in sorted(glob.glob(A+'*.mp4')):
        b=os.path.basename(f)[:-4];L.append(['-i',f,'-q:v','1','-start_number',b[3:7],F+b[:2]+('_%04d_m.png' if b.endswith('_m') else '_%04d.jpg')])
for k in range(0,len(L),4): [p.wait() for p in [ff(*a) for a in L[k:k+4]]]
