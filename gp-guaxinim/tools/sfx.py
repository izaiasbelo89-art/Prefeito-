import numpy as np, wave, sys, os
SR=48000; out=sys.argv[1]; rng=np.random.default_rng(7)
def save(name,x,st=True):
    x=np.clip(x,-1,1)
    if st and x.ndim==1: x=np.stack([x,x],1)
    w=wave.open(os.path.join(out,name),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
def lp(x,fc):  # time-varying one-pole lowpass
    y=np.zeros_like(x); s=0.0; a=1-np.exp(-2*np.pi*np.asarray(fc)/SR)
    a=np.broadcast_to(a,x.shape)
    for i in range(len(x)): s+=a[i]*(x[i]-s); y[i]=s
    return y
def whoosh(d=0.7):
    n=int(SR*d); t=np.linspace(0,1,n); env=np.sin(np.pi*t**0.7)**2
    fc=300+5000*np.sin(np.pi*t)**2; x=lp(rng.standard_normal(n),fc)
    x=x-lp(x,200); x*=env; x/=np.abs(x).max(); 
    pan=np.linspace(-0.6,0.6,n); return np.stack([x*(1-pan)/1.6,x*(1+pan)/1.6],1)*0.8
def impact(d=1.4):
    n=int(SR*d); t=np.arange(n)/SR; f=45+90*np.exp(-t*18)
    body=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*3.2)
    nz=lp(rng.standard_normal(n),2500)*np.exp(-t*22)*0.6
    x=body+nz; return x/np.abs(x).max()*0.95
def riser(d=1.6):
    n=int(SR*d); t=np.linspace(0,1,n); fc=200+9000*t**2.5
    x=lp(rng.standard_normal(n),fc); x-=lp(x,300); x*=t**2; x/=np.abs(x).max()
    tone=np.sin(2*np.pi*np.cumsum(180+700*t**2)/SR)*t**2*0.25
    return (x*0.7+tone)
def tick():
    n=int(SR*0.09); t=np.arange(n)/SR
    x=np.sin(2*np.pi*2400*t)*np.exp(-t*90)+lp(rng.standard_normal(n),6000)*np.exp(-t*160)*0.5
    return x/np.abs(x).max()*0.6
def swipe():  # short card deal swish
    n=int(SR*0.22); t=np.linspace(0,1,n); fc=1500+7000*np.sin(np.pi*t)
    x=lp(rng.standard_normal(n),fc); x-=lp(x,800); x*=np.sin(np.pi*t)**1.5
    return x/np.abs(x).max()*0.55
save('whoosh.wav',whoosh(),False); save('impact.wav',impact()); save('riser.wav',riser()); save('tick.wav',tick()); save('swipe.wav',swipe())
# rhythmic bed: 100 bpm, 58s
D=58; n=SR*D; t=np.arange(n)/SR; bed=np.zeros(n); beat=60/100
kk=int(SR*0.4); kt=np.arange(kk)/SR; kick=np.sin(2*np.pi*np.cumsum(42+80*np.exp(-kt*30))/SR)*np.exp(-kt*7)
hh=int(SR*0.05); hat=lp(rng.standard_normal(hh),12000); hat-=lp(hat,7000); hat*=np.exp(-np.arange(hh)/SR*80)
b=0
while b*beat<D-0.5:
    i=int(b*beat*SR)
    bed[i:i+kk]+=kick[:min(kk,n-i)]*0.9
    j=int((b+0.5)*beat*SR); 
    if j+hh<n: bed[j:j+hh]+=hat*0.25
    b+=1
# sub drone (A minor colour), slow swell
lfo=0.6+0.4*np.sin(2*np.pi*t/8)
drone=(np.sin(2*np.pi*55*t)*0.5+np.sin(2*np.pi*82.41*t)*0.3+np.sin(2*np.pi*110*t)*0.15)*lfo
pad=lp(rng.standard_normal(n)*0.15,600)*lfo
bed=bed*0.55+drone*0.35+pad
fade=np.minimum(1,np.minimum(t/1.5,(D-t)/2.5)).clip(0,1)
bed*=fade; bed/=np.abs(bed).max(); save('bed.wav',bed*0.9)
print('ok')
