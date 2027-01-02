"""영상에서 오려 낸 효과 그림책 b/fx.webp (2048, 한 칸 256): 0~1줄 땅 먼지 고리(위에서) · 2~3줄 먼지 덩이 · 4~5줄 불덩이 · 6줄 칼 불똥 · 7줄 흙기둥
fxsheet.py <낱장 폴더 y0 y1 y2 y3 가 든 곳> <강철 원정 fxv.webp> <나갈 파일>"""
import sys,glob,os,cv2,numpy as np
from PIL import Image
D,V0,O=sys.argv[1:4];bl=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def key(p,bg):
    c=cv2.imread(p)[...,::-1].astype(np.float32)/255;d=c[...,1]-np.maximum(c[...,0],c[...,2]);B=bg[1]-max(bg[0],bg[2]);a=1-np.clip(d/B,0,1);a=np.clip((a-.06)/.86,0,1)
    F=np.clip((c-(1-a[...,None])*bg)/np.maximum(a,.05)[...,None],0,1);F[...,1]=np.minimum(F[...,1],F[...,0]*.62+F[...,2]*.42);return F,a
yy,xx=np.mgrid[0:640,0:640];rr=np.hypot(xx-319.5,yy-319.5)/320;ss=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1));R=ss((1.0-rr)/.12)
def cell(F,a):
    f=F.copy();P=F*a[...,None]
    for s in(2,6,18):k=bl(a,s);g=bl(P,s)/np.maximum(k,1e-3)[...,None];f=np.where((a<.12)[...,None],g,f);P=f*np.maximum(a,.02)[...,None]
    return np.clip(cv2.resize(np.dstack([f,a]).astype(np.float32),(256,256),interpolation=cv2.INTER_AREA),0,1)
A=np.zeros((2048,2048,4),np.float32);put=lambda i,c:A.__setitem__((slice(i//8*256,i//8*256+256),slice(i%8*256,i%8*256+256)),c)
for row,(k,t0,t1,pw) in((0,('y0',.38,3.9,1.5)),(2,('y2',.28,3.7,1.25))):
    L=sorted(glob.glob(f'{D}/{k}/*.png'));bg=np.median(cv2.imread(L[0])[...,::-1].reshape(-1,3).astype(np.float32)/255,0)
    for i in range(16):
        t=t0+(t1-t0)*(i/15)**pw;j=min(len(L)-1,int(round(t*24)));F,a=key(L[j],bg);a=a*R
        if k=='y0':a=a*ss(np.clip((1.02-rr)/.2,0,1))
        put(row*8+i,cell(F,a))
L=sorted(glob.glob(f'{D}/y3/*.png'))
for i in range(16):
    t=.46+(2.75-.46)*(i/15)**1.15;c=cv2.imread(L[min(len(L)-1,int(round(t*24)))])[...,::-1].astype(np.float32)/255;c=np.clip((c-.05)/.95,0,1);M=np.float32([[1,0,0],[0,1,0]])
    lu=c.max(2);a=np.clip(lu*1.3,0,1)*R*ss(yy/640/.16);put(32+i,cell(np.clip(c/np.maximum(np.clip(lu*1.3,0,1),.05)[...,None],0,1),a))
L=sorted(glob.glob(f'{D}/y1/*.png'))
for i in range(8):
    t=(.17,.25,.37,.5,.66,.85,1.1,1.4)[i];c=cv2.imread(L[int(round(t*24))])[...,::-1].astype(np.float32)/255;c=np.clip((c-.06)/.94,0,1)
    # 빛줄기만 남긴다: 가운데의 흰 덩어리는 눌러 준다
    hp=np.clip(c-bl(c,9)*(.75 if i>1 else .25),0,1)*1.9;c=np.clip(hp,0,1);lu=c.max(2);a=np.clip(lu*1.2,0,1)*R*ss((1-rr)/.35);put(48+i,cell(np.clip(c/np.maximum(np.clip(lu*1.2,0,1),.05)[...,None],0,1),a))
S=np.asarray(Image.open(V0).convert('RGBA')).astype(np.float32)/255
for i,j in enumerate((1,3,5,8,11,14,18,22)):c=S[768+j//8*256:][:256,j%8*256:][:,:256].copy();put(56+i,c)
A[:,:,3]*=1;Image.fromarray((A*255+.5).clip(0,255).astype(np.uint8),'RGBA').save(O,quality=84,alpha_quality=90,method=6,exact=True);print(os.path.getsize(O)//1024,'KB')
