# 문추의 갑옷 몸을 빌려 안량(검은 쇠·붉은 옻칠·금)과 조인(짙은 강철·남색)의 옷을 칠한다
import numpy as np,cv2,shutil,json,sys
import conv,head as H
P,N,U,I,W,JP,c,nm,mr=conv.load('assets/glb/wenchou.glb'); S=2048
C=np.asarray(c.convert('RGB').resize((S,S))).astype(np.float32)/255; M=np.asarray(mr.convert('RGB').resize((S,S))).astype(np.float32)/255; met=M[...,2]
f,b=H.raster(U,I,1024); m=f>=0; X=np.zeros((1024,1024,3),np.float32); X[m]=(P[I[f[m]]]*b[m][:,:,None]).sum(1)
from scipy import ndimage as ndi
ix=ndi.distance_transform_edt(~m,return_distances=False,return_indices=True); X=X[ix[0],ix[1]]; X=cv2.resize(X,(S,S),interpolation=cv2.INTER_NEAREST); x,y,z=np.abs(X[...,0]),X[...,1],X[...,2]
hsv=cv2.cvtColor(C,cv2.COLOR_RGB2HSV); h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]; sm=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1)); lum=C@np.array([.3,.59,.11],np.float32)
gold=sm(.22,.5,met)*sm(.12,.22,s); cloth=sm(.5,.68,s)*sm(28,22,h)*sm(.3,.12,met)*sm(.1,.2,v); hand=(x>.44)&(y>.6)&(y<1.15); face=(y>1.412)&(x<.16); cloth=cloth*(1-face)*(1-hand); B=lambda q:cv2.GaussianBlur(q.astype(np.float32),(0,0),1.6)
def tint(base,mask,col,k,lo=0): # 밝기 무늬는 살리고 색만 바꾼다
    q=(lum/ (np.percentile(lum[mask>.5],85)+1e-3)).clip(0,1.35)[...,None]; t=np.array(col,np.float32)*(lo+(1-lo)*q); return base*(1-mask[...,None]*k)+t*mask[...,None]*k
def save(k,A,G):
    A=(A.clip(0,1)*255+.5).astype('u1'); from PIL import Image as Im
    Im.fromarray(A).save(f'm/{k}_2.webp',quality=80,method=6); Im.fromarray(cv2.resize(A,(1024,1024),interpolation=cv2.INTER_AREA)).save(f'm/{k}.webp',quality=82,method=6); Im.fromarray((cv2.resize(G,(512,512),interpolation=cv2.INTER_AREA).clip(0,1)*255+.5).astype('u1')).save(f'm/{k}_m.webp',quality=75,method=6)
    shutil.copy('m/wenchou_n.webp',f'm/{k}_n.webp'); shutil.copy('assets/m04/wenchou.json',f'assets/m04/{k}.json'); shutil.copy('assets/m04/wenchou.json',f'm/{k}.json'); shutil.copy('assets/glb/wenchou.glb',f'assets/glb/{k}.glb')
# 안량: 어깨 사자·허리 거울판·테두리는 금, 갑옷 미늘은 검은 쇠, 가슴과 치마 갑옷은 붉은 옻칠
lion=sm(.17,.21,x)*sm(1.2,1.25,y); belt=sm(.11,.09,np.hypot(x,(y-1.0)*1.0))*(z>.1); edge=sm(.5,.62,v)*gold; keep=B(np.maximum(np.maximum(lion,belt),edge*.8)); lac=B(sm(.93,.97,y)*sm(1.3,1.26,y)*sm(.2,.17,x)*(z>-.3)); A=tint(C,B(gold*(1-keep)*(1-lac)),(.19,.18,.19),.95); A=tint(A,B(gold*(1-keep)*lac),(.36,.045,.04),.92); A=tint(A,B(cloth),(.34,.03,.045),.96); G=M.copy(); g_=B(gold*(1-keep)*lac); G[...,2]*=1-.75*g_; G[...,1]=G[...,1]*(1-g_)+.34*g_; save('yanliang',A,G)
# 조인: 금빛은 모두 짙은 강철, 어깨와 허리 판은 푸른 강철, 옷은 남색
A=tint(C,B(gold),(.34,.37,.42),.97); A=tint(A,B(gold*np.maximum(lion,belt)),(.42,.36,.24),.75); A=tint(A,B(cloth),(.06,.09,.2),.97); save('caoren',A,M)
print('ok')
