"""Corta os planos de src/v2/planos.json e iguala a cor entre eles. uso: planos.py <A cavalo> <B joqueis> <C reta/chegada> <D largada/corrida> <E comemoracao> [ids]"""
import json,os,subprocess as sp,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor
V=dict(zip('ABCDE',sys.argv[1:6])); so=[a for a in sys.argv[6:] if '=' not in a]; V.update(a.split('=',1) for a in sys.argv[6:] if '=' in a); ALVO=np.array([112,97,80.])
def faz(p):
    if 'src' not in p or (so and p['id'] not in so): return
    v=V[p['src']]; d=(p['ate']-p['de']+18)/30; h=round(p['w']*1920/1080/2)*2; a,b=p['x']; h=min(h,1126)
    x=f"{a}+({b}-{a})*min(1,t/{p.get('pan',d):.3f})"; pre=''
    if p.get('cavalo'): x="if(lt(t,.75),520-155*sin(t/.75*PI/2),365+300*(1-cos((t-.75)/1.95*PI))/2)"; pre='delogo=x=275:y=900:w=310:h=185,'
    r=sp.run(['ffmpeg','-v','error','-ss',str(p['t']+d/2),'-i',v,'-frames:v','1','-vf',f"crop={p['w']}:{h}:{(a+b)//2}:{p['y']},scale=64:114",'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    m=np.frombuffer(r,np.uint8).reshape(-1,3).mean(0); g=np.clip((ALVO/m)**.7,.82,1.3) if p['src'] in 'ABCDE' else np.ones(3); print(p['id'],m.round(),g.round(2),flush=True)
    vf=f"{pre}crop={p['w']}:{h}:'{x}':{p['y']},scale=1080:1920:flags=lanczos,unsharp=5:5:{.55 if p['w']>600 else .8},colorchannelmixer=rr={g[0]:.3f}:gg={g[1]:.3f}:bb={g[2]:.3f},eq=contrast=1.1:saturation=.88:gamma=.97,noise=alls=3:allf=t"
    sp.run(['ffmpeg','-v','error','-y','-ss',str(p['t']),'-t',f'{d:.3f}','-i',v,'-an','-r','30','-vf',vf,'-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',f"public/planos/{p['id']}.mp4"],check=True)
with ThreadPoolExecutor(3) as e: list(e.map(faz,json.load(open(os.environ.get('PLANOS','src/v2/planos.json')))))
