import subprocess,sys,numpy as np
def pcm(f,sr=16000): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True).stdout,np.int16)/32768
def segs(x,gap=.55,thr=.02,sr=16000,mn=.12):
    h=160; n=len(x)//h; e=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)); e=np.convolve(e,np.ones(5)/5,'same'); on=e>thr*max(e.max(),.05); L=[];s=None;last=0
    for i,o in enumerate(on):
        if o:
            if s is None: s=i
            last=i
        elif s is not None and (i-last)*h/sr>gap: L.append((s*h/sr,last*h/sr)); s=None
    if s is not None: L.append((s*h/sr,last*h/sr))
    return [(max(0,a-.06),b+.18) for a,b in L if b-a>mn]
if __name__=='__main__':
    for k in range(20):
        x=pcm(f'assets/aud/v{k}.mp3'); 
        for g in ([.55] if k<15 else [.35]):
            L=segs(x,g); print(k,round(len(x)/16000,1),len(L),' '.join(f'{a:.2f}-{b:.2f}' for a,b in L))
