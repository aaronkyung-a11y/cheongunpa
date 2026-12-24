# 풀·나무·산 그림 → b/flora.webp(투명), b/mount.webp(투명)
import numpy as np,cv2
from PIL import Image
def cut(im,lo=250,rng=62):
    a=np.asarray(im.convert('RGB')).astype(np.float32); m=a.min(2); al=np.clip((lo-m)/rng,0,1); F=(a-(1-al[...,None])*255)/np.maximum(al[...,None],.08); return np.clip(F,0,255),al
def bleed(F,al,n=40): # 투명한 곳으로 색을 번지게 해 흰 테두리를 막는다
    w=(al>.5).astype(np.float32); c=F*w[...,None]; 
    for k in (3,9,27): 
        W=cv2.blur(w,(k,k)); C=cv2.blur(c,(k,k)); fill=(w<.5)&(W>.001); c[fill]=(C/np.maximum(W,1e-4)[...,None])[fill]; w[fill]=1
    return np.where((al>.5)[...,None],F,c)
def comps(path,n): # 붙어 있는 덩어리마다 한 그루
    F,al=cut(Image.open(path)); m=cv2.dilate((al>.25).astype(np.uint8),np.ones((9,9))); k,lab,st,_=cv2.connectedComponentsWithStats(m); top=sorted(sorted(range(1,k),key=lambda q:-st[q][4])[:n],key=lambda q:st[q][0]); out=[]
    for q in top: x,y,w,h=st[q][:4]; mk=lab[y:y+h,x:x+w]==q; out.append((F[y:y+h,x:x+w],al[y:y+h,x:x+w]*mk)); print(path[-9:],x,y,w,h)
    return out
def bands(path,xs): # 서로 닿아 있는 풀은 자리로 나눈다
    F,al=cut(Image.open(path)); out=[]
    for a,b in zip(xs[:-1],xs[1:]): m=al[:,a:b]; r=np.where((m>.4).sum(1)>1)[0]; c=np.where((m>.4).sum(0)>1)[0]; y0,y1,x0,x1=r[0],r[-1]+1,c[0],c[-1]+1; out.append((F[y0:y1,a+x0:a+x1],m[y0:y1,x0:x1])); print(a+x0,a+x1,y0,y1)
    return out
W,H=2048,1024; A=np.zeros((H,W,4),np.float32); info=[]
def put(L,x0,y0,cw,ch):
    for i,(F,al) in enumerate(L):
        k=min((cw-12)/F.shape[1],(ch-8)/F.shape[0]); w,h=int(F.shape[1]*k),int(F.shape[0]*k); f=cv2.resize(bleed(F,al),(w,h),interpolation=cv2.INTER_AREA); a=cv2.resize(al,(w,h),interpolation=cv2.INTER_AREA); X=x0+i*cw+(cw-w)//2; Y=y0+ch-h-2; bg=f.reshape(-1,3)[a.ravel()>.5].mean(0); A[y0:y0+ch,x0+i*cw:x0+(i+1)*cw,:3]=bg; A[Y:Y+h,X:X+w,:3]=f; A[Y:Y+h,X:X+w,3]=np.clip(a*1.25,0,1)*255; info.append([round((x0+i*cw)/W,5),round(1-(y0+ch)/H,5),round(cw/W,5),round(ch/H,5),round(w/cw,3),round(h/ch,3)])
put(comps('assets/scn/tree.png',5),0,0,409,600); put(bands('assets/scn/bush.png',[20,574,1004,1531,2016,2484,3050]),0,600,341,424)
Image.fromarray(A.astype(np.uint8),'RGBA').save('b/flora.webp',quality=80,method=6,exact=True); print(info)
im=Image.open('assets/scn/mount.png').convert('RGB'); s=im.width/1500; y0=1290
im=im.crop((int(108*s),0,int(1300*s),im.height)); a=np.asarray(im).astype(np.float32); m=(a.min(2)>236).astype(np.uint8); n,lab=cv2.connectedComponents(m); top=set(np.unique(lab[0]))-{0}; sky=np.isin(lab,list(top)); al=1-cv2.GaussianBlur(sky.astype(np.float32),(0,0),1.2); r=np.where((~sky).sum(1)>20)[0]; y0=r[0]; a=a[y0:int(im.height*.95)]; al=al[y0:int(im.height*.95)]; f=bleed(a,al); k=1536/a.shape[1]; f=cv2.resize(f,(1536,int(a.shape[0]*k)),interpolation=cv2.INTER_AREA); al=cv2.resize(al,(1536,f.shape[0])); al*=np.clip((f.shape[0]-1-np.arange(f.shape[0]))/90,0,1)[:,None]
g=cv2.cvtColor(np.clip(f,0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY).astype(np.float32); f=f*.45+g[...,None]*.55; Image.fromarray(np.dstack([np.clip(f,0,255),al*255]).astype(np.uint8),'RGBA').save('b/mount.webp',quality=74,method=6); print('산',f.shape)
