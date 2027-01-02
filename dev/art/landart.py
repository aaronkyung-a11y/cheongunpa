"""땅 그림(dirt grass loess)을 이어 붙는 무늬로 바꿔 b/g_*.webp·_n.webp 를 만들고, 초록 배경 나무 그림(grove tree)을 오려 b/flora2.webp 로 엮는다: landart.py <gen> <repo>"""
import sys,os,cv2,numpy as np
from PIL import Image
G,R=sys.argv[1:3]
def wbl(a,s):
    p=int(s*3)+2;b=np.pad(a,((p,p),(p,p))+((0,0),)*(a.ndim-2),mode='wrap');return cv2.GaussianBlur(b,(0,0),s)[p:-p,p:-p]
def tile(a,o=300):
    for ax in(1,0):
        n=a.shape[ax]-o;A=np.take(a,range(n,n+o),ax);Z=np.take(a,range(0,o),ax);t=np.linspace(0,1,o).reshape((1,o,1) if ax==1 else (o,1,1));t=t*t*(3-2*t);hA=cv2.GaussianBlur(A.mean(2),(0,0),5)[...,None];hZ=cv2.GaussianBlur(Z.mean(2),(0,0),5)[...,None];w=np.clip((t-.5)*3.2+.5+(hZ-hA)*1.6*(1-abs(2*t-1)),0,1);M=A*(1-w)+Z*w;a=np.take(a,range(0,n),ax).copy()
        if ax==1:a[:,:o]=M
        else:a[:o]=M
    return a
import subprocess,io
for k,con,ns in(('dirt',1.0,2.6),('grass',.95,2.4),('loess',1.1,2.4)):
    old=np.asarray(Image.open(io.BytesIO(subprocess.run(['git','-C',R,'show',f'd311af2:b/g_{k}.webp'],capture_output=True).stdout or open(f'{R}/dev/tex/g_{k}.webp','rb').read())).convert('RGB')).astype(np.float32)/255;m0=(old**2.2).mean((0,1))
    a=cv2.imread(f'{G}/{k}.png')[...,::-1].astype(np.float32)/255;L=a**2.2;low=cv2.GaussianBlur(L,(0,0),190);L=L/np.maximum(low,.02);L=tile(L);L=cv2.resize(L,(1024,1024),interpolation=cv2.INTER_AREA);L/=L.mean((0,1));L=np.clip(L,.06,3.6)**con;L/=L.mean((0,1))
    lu=L@np.array([.3,.59,.11],np.float32);c=np.clip(L*m0*1.08,0,1)**(1/2.2);Image.fromarray((c*255+.5).astype(np.uint8)).save(f'{R}/dev/tex/g_{k}.webp',quality=84,method=6)
    h=wbl(lu,1.0)*.3+wbl(lu,2.5)*.35+wbl(lu,7.)*.35;h=(h-h.mean())/h.std();h=np.clip(h*.18+.5,0,1);gx=(np.roll(h,-1,1)-np.roll(h,1,1))*ns;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*ns;nz=np.ones_like(gx)*.5;l=np.sqrt(gx*gx+gy*gy+nz*nz);n=np.dstack([.5-.5*gx/l,.5+.5*gy/l,.5+.5*nz/l]);Image.fromarray((n*255+.5).clip(0,255).astype(np.uint8)).save(f'{R}/dev/tex/g_{k}_n.webp',quality=84,method=6)
    print(k,m0.round(3),[os.path.getsize(f'{R}/dev/tex/g_{k}{s}.webp')//1024 for s in('','_n')],'KB')
def key(p):
    c=cv2.imread(p)[...,::-1].astype(np.float32)/255;bg=np.median(c[:60].reshape(-1,3),0);d=c[...,1]-np.maximum(c[...,0],c[...,2]);B=bg[1]-max(bg[0],bg[2]);a=1-np.clip(d/B,0,1);a=np.clip((a-.16)/.66,0,1);F=np.clip((c-(1-a[...,None])*bg)/np.maximum(a,.08)[...,None],0,1);F[...,1]=np.minimum(F[...,1],np.maximum(F[...,0],F[...,2])*1.02);return F,a
A=np.zeros((1024,2048,4),np.float32);out=[]
for f,row,n,w in(('grove',0,3,682),('tree',1,5,409)):
    F,a=key(f'{G}/{f}.png');m=np.convolve((a>.3).sum(0),np.ones(9)/9,'same');e=np.flatnonzero(m>.8);B=[c-60+int(np.argmin(m[c-60:c+60])) for c in ({'grove':(880,1735),'tree':(553,1194,1753,2004)}[f])];B=[e.min()]+B+[e.max()+1];seg=[]
    for x,y in zip(B,B[1:]):
        q=np.flatnonzero(m[x:y]>.8);seg.append((x+q.min(),x+q.max()+1))
    print(f,seg)
    for i,(x0,x1) in enumerate(seg):
        ys=np.flatnonzero((a[:,x0:x1]>.3).sum(1)>3);y0,y1=ys.min(),ys.max()+1;s=min((w-16)/(x1-x0),500/(y1-y0));W,H=int((x1-x0)*s),int((y1-y0)*s);f_=F[y0:y1,x0:x1];a_=a[y0:y1,x0:x1];P=f_*a_[...,None]
        for sg in(3,9,25):k=cv2.GaussianBlur(a_,(0,0),sg);g=cv2.GaussianBlur(P,(0,0),sg)/np.maximum(k,1e-3)[...,None];f_=np.where((a_<.25)[...,None],g,f_)
        o=cv2.resize(np.dstack([f_,a_]).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA);X=i*w+(w-W)//2;Y=row*512+512-H;mean=(o[...,:3]*o[...,3:]).sum((0,1))/o[...,3].sum();A[row*512:row*512+512,i*w:i*w+w,:3]=mean;A[Y:Y+H,X:X+W]=o
        out.append([round(i*w/2048,5),.5 if row==0 else 0,round(w/2048,5),.5,round(w/512,4),round(H/512,3)])
A[...,3]=np.clip(A[...,3]*1.06,0,1);Image.fromarray((A*255+.5).clip(0,255).astype(np.uint8),'RGBA').save(f'{R}/b/flora2.webp',quality=82,alpha_quality=85,method=6,exact=True);print('flora2',os.path.getsize(f'{R}/b/flora2.webp')//1024,'KB',out)
