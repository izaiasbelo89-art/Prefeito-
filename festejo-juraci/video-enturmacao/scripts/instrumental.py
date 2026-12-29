"""Remove a voz cantada (modelo UVR MDX-Net Inst HQ3). uso: instrumental.py modelo.onnx entrada.wav saida.wav"""
import sys,numpy as np,onnxruntime as ort,subprocess
N,H,F,T=6144,1024,3072,256
raw=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[2],'-t','35.95','-f','f32le','-ac','2','-ar','44100','-'],capture_output=True).stdout
x=np.frombuffer(raw,'<f4').reshape(-1,2).T; L=x.shape[1]; C=H*(T-1); trim=N//2; gen=C-2*trim
w=np.hanning(N+1)[:-1].astype('f4'); s=ort.InferenceSession(sys.argv[1],providers=['CPUExecutionProvider']); nm=s.get_inputs()[0].name
def stft(a):
    a=np.pad(a,((0,0),(N//2,N//2)),'reflect'); fr=np.stack([a[:,i*H:i*H+N]*w for i in range(T)],1); return np.fft.rfft(fr,axis=-1)
def istft(Z):
    fr=np.fft.irfft(Z,n=N,axis=-1)*w; o=np.zeros((2,C+N)); d=np.zeros(C+N)
    for i in range(T): o[:,i*H:i*H+N]+=fr[:,i]; d[i*H:i*H+N]+=w**2
    return (o/np.maximum(d,1e-8))[:,N//2:N//2+C]
step=gen//2; P=np.pad(x,((0,0),(trim+step,C+gen))); out=np.zeros(P.shape); den=np.zeros(P.shape[1]); fade=np.hanning(gen+2)[1:-1]
for k in range(0,L+step+step,step):
    Z=stft(P[:,k:k+C]); q=Z[:,:,:F].transpose(0,2,1); q=np.stack([q[0].real,q[0].imag,q[1].real,q[1].imag])[None].astype('f4'); q[:,:,:3]=0
    y=s.run(None,{nm:q})[0][0]; R=np.zeros((2,T,N//2+1),complex); R[0,:,:F]=(y[0]+1j*y[1]).T; R[1,:,:F]=(y[2]+1j*y[3]).T
    a=istft(R)[:,trim:trim+gen]; out[:,k+trim:k+trim+gen]+=a*fade; den[k+trim:k+trim+gen]+=fade
o=(out/np.maximum(den,1e-6))[:,trim+step:trim+step+L]*1.022
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar','44100','-i','-','-af',f'loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=out:st=34.3:d=1.6','-ar','44100',sys.argv[3]],input=np.clip(o,-1,1).T.astype('<f4').tobytes())
