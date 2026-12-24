# 효과음 묶음(a/sfx.mp3)·반복음(a/l_*.mp3)·음악(a/m_*.mp3, 이음매 맞춤)을 만든다
import subprocess,numpy as np,json,os
from numpy.fft import rfft
SR=44100
def pcm(f,ch=1,sr=SR): 
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32); return x.reshape(-1,ch) if ch>1 else x
def enc(x,out,br,ch=1): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','-','-b:a',br,'-ar','44100',out],input=x.astype(np.float32).tobytes(),check=True)
def fade(x,i=.002,o=.06):
    x=x.copy(); a=int(i*SR); b=min(int(o*SR),len(x)//2); x[:a]*=np.linspace(0,1,a); x[-b:]*=np.linspace(1,0,b)**1.5; return x
def norm(x,p=.95): return x/np.abs(x).max()*p
CUT=dict(swing=(.44,.84),slash=(.09,.4),flesh=(.2,.62),armor=(.225,.55),crush=(.02,.98),clang=(0,1.2),slam=(0,1.9),thunder=(0,2.7),gallop=(0,3.7),neigh=(.48,1.78),arrows=(.26,2.0),bow=(.17,.55),chain=(.28,1.3),flame=(.0,1.8),drum=(0,1.7),horn=(0,3.2),gong=(0,4.6),dragon=(0,2.8),tiger=(.18,1.9),wave=(0,2.3),whirl=(0,2.5),anvil=(0,1.2),ice=(0,1.1),snort=(.65,2.2),ram=(0,1.0),stamp=(.03,.5))
def sfx():
    X=[np.zeros(int(.1*SR))]; pos={}; t=len(X[0])
    def put(k,x):
        nonlocal t; pos.setdefault(k,[]).append([round(t/SR,3),round((t+len(x))/SR,3)]); X.append(x); X.append(np.zeros(int(.12*SR))); t+=len(x)+int(.12*SR)
    for k,(a,b) in CUT.items(): x=pcm(f'assets/sfx/{k}.wav'); put(k,fade(norm(x[int(a*SR):int(b*SR)]),o=.12 if b-a>.6 else .05))
    x=pcm('assets/aud/v19.mp3')
    for a,b in ((0,1.2),(2.62,3.4),(5.49,6.35),(7.86,8.66),(10.1,11.15),(12.89,13.85)): put('ugh',fade(norm(x[int(a*SR):int(b*SR)],.8)))
    enc(np.concatenate(X),'a/sfx.mp3','112k'); return pos
def loops():
    for k,g in dict(rain=.5,wind=.6,fire=.6,army=.7).items():
        x=pcm(f'assets/sfx/{k}.wav'); 
        if k=='rain': # 튀는 소리를 눌러 고르게
            e=np.sqrt(np.convolve(x**2,np.ones(2000)/2000,'same'))+1e-3; x=np.tanh(x/e*.25)
        n=int(1.2*SR); y=x[n:].copy(); w=np.linspace(0,1,n); y[-n:]=y[-n:]*np.cos(w*np.pi/2)+x[:n]*np.sin(w*np.pi/2); y=np.concatenate([y,y[:int(.4*SR)]]); r=np.sqrt((y**2).mean()); enc(np.clip(y/r*.16*g/.6,-1,1),f'a/l_{k}.mp3','72k'); print(k,round((len(y)/SR)-.4,3))
MUS=dict(title=(0,66,12),hulao=(1,96,12),chibi=(2,120,14),maicheng=(3,84,14),hefei=(4,132,14),wuzhang=(5,92,14),boss=(6,140,10),changban=('_battle',104,36),march=('_march',132,14),palace=('_palace',96,14),camp=('_camp',60,10))
def music():
    out={}
    for k,(f,bpm,s0) in MUS.items():
        x=pcm(f'assets/aud/m{f}.mp3',2); bar=240/bpm; sr2=11025; m=x.mean(1)[::4]; h=int(sr2*bar/16); W=2048; N=(len(m)-W)//h
        S=np.array([np.log1p(60*np.abs(rfft(m[i*h:i*h+W]*np.hanning(W)))[:500]) for i in range(N)]); S/=np.linalg.norm(S,axis=1,keepdims=True)+1e-9
        T=len(x)/SR; best=None
        for i in range(int(s0/bar*16),int((s0+18)/bar*16)):
            for nb in range(int(40/bar)//4*4,int(T/bar),4):
                j=i+nb*16
                if j+20>N or (j*h/sr2)>T-3.5: break
                sc=(S[i-16:i+16]*S[j-16:j+16]).sum(1).mean()+nb*bar*.0006
                if best is None or sc>best[0]: best=(sc,i,j,nb)
        sc,i,j,nb=best; ls=int(i*h/sr2*SR); le0=int(j*h/sr2*SR)
        # 표본 단위로 맞춘다
        q=int(.35*SR); a=x[ls-q:ls+q].mean(1); b0=x[le0-q-1500:le0+q+1500].mean(1); c=np.correlate(b0,a,'valid'); en=np.sqrt(np.convolve(b0**2,np.ones(len(a)),'valid')); d=int(np.argmax(c/en))-1500; le=le0+d
        n=int(60/bpm*SR); w=np.linspace(0,1,n)[:,None]; y=x[:le].copy(); y[-n:]=y[-n:]*np.cos(w*np.pi/2)+x[ls-n:ls]*np.sin(w*np.pi/2); y=np.concatenate([y,x[ls:ls+int(1.2*SR)]])
        rm=np.sqrt((y[ls:le]**2).mean()); y=np.tanh(y/rm*.155*1.0)/1.0; enc(y,f'a/m_{k}.mp3','112k',2); out[k]=[round(ls/SR,4),round(le/SR,4)]; print(k,round(sc,3),nb,'마디',out[k],os.path.getsize(f'a/m_{k}.mp3')//1024,'K')
    return out
if __name__=='__main__':
    p=sfx(); loops(); m=music(); json.dump(dict(sfx=p,mus=m),open('a/pos.json','w')); print(json.dumps(p)[:300])
