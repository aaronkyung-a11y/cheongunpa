"""칠한 도면(gen/<진영>.png)을 병졸 그림판에 굽는다 → m/kt_<진영>.webp (왼쪽 절반 보병 몸, 오른쪽 절반 중갑병)
solbake.py <repo> <ref> <gen> [진영…]"""
import sys
from solgeo import *
from solref import KIT,S,CW,CH,boxes,regions
from scipy.spatial import cKDTree
from PIL import Image
root,ref,gen=sys.argv[1:4];T=1024
bl=lambda a,s:cv2.GaussianBlur(np.asarray(a,np.float32),(0,0),s)
pre={}
for row,k in enumerate(('sword','heavy')):
    P,N,UV,I,o=load(root,k);W=T*2 if k=='sword' else T
    if k=='sword':I=I[(UV[I][...,0]<.5).all(1)]
    zb,ti,bc=raster(UV*np.array([W,T]),np.zeros(len(P)),I,T,T);p=interp(ti,bc,I,P);n=interp(ti,bc,I,N);n/=np.maximum(1e-6,np.linalg.norm(n,axis=-1,keepdims=True));X=boxes(P[np.unique(load(root,k)[3])]);V={};J=load(root,k)[3];g0=regions(cv2.imread(f'{root}/dev/tex/{o["m"]}.webp')[:,:T]);g1=np.stack([bl(g0==i,1.5) for i in range(4)],-1)*.11
    for v,(r,f) in VIEW.items():
        xy=np.stack([P@np.array(r)*S+X[v],row*CH+CH-32-P[:,1]*S],-1);z,t,_=raster(xy,P@np.array(f),J,2048,2048);V[v]=(np.array(r),np.array(f),X[v],z,t>=0)
    pre[k]=(row,ti>=0,p,n,V,g1);print(k,'그림판 채움 %.2f'%(ti>=0).mean(),flush=True)
for kit in sys.argv[4:] or KIT:
    A=cv2.imread(f'{ref}/{kit}.jpg');B=cv2.imread(f'{gen}/{kit}.png');B=cv2.resize(B,(2048,2048),interpolation=cv2.INTER_AREA) if B.shape[0]!=2048 else B;out=np.zeros((T,T*2,3),np.uint8);rep=[]
    bg=np.median(B[:,-24:].reshape(-1,3),0)
    for k,(row,uvm,p,n,V,g1) in pre.items():
        col=np.zeros((T,T,3),np.float32);ws=np.zeros((T,T),np.float32)
        for v,(r,f,x0,z,fg) in V.items():
            ys,xs=np.where(fg);a,b,c,d=max(0,xs.min()-10),max(0,ys.min()-10),min(2048,xs.max()+11),min(2048,ys.max()+11)
            sa=bl(fg[b:d,a:c].astype(np.float32)*255,3);win=slice(max(0,b-30),min(2048,d+30)),slice(max(0,a-30),min(2048,c+30));sb=bl((np.abs(bl(B[win],1.2)-bg).max(2)>20).astype(np.float32)*255,3);ox,oy=a-win[1].start,b-win[0].start;Q=np.array([[1,0,ox],[0,1,oy]],np.float32);cc=0;ok=False
            try:
                cc,Q2=cv2.findTransformECC(sa,sb,Q.copy(),cv2.MOTION_AFFINE,(3,120,1e-6),None,5);ok=abs(Q2[0,0]-1)<.07 and abs(Q2[1,1]-1)<.04 and max(abs(Q2[0,2]-ox),abs(Q2[1,2]-oy))<26
                if ok:Q=Q2
            except cv2.error:pass
            rep.append(f'{k[0]}{v[0]}{cc:.2f}{"" if ok else "x"}')
            G=cv2.warpAffine(B[win],Q,(c-a,d-b),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE).astype(np.float32);isb=(np.abs(bl(G,1)-bg).max(2)<14);er=cv2.erode((fg[b:d,a:c]&~isb).astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32)
            u=(p@r*S+x0-a);w=(row*CH+CH-32-p[...,1]*S-b);mx,my=(u-.5).astype(np.float32),(w-.5).astype(np.float32);zz=cv2.remap(z[b:d,a:c].astype(np.float32),mx,my,cv2.INTER_NEAREST,borderValue=-9);good=cv2.remap(er,mx,my,cv2.INTER_LINEAR);d_=p@f
            wt=np.clip(n@f,0,1)**5*(np.abs(zz-d_)<.014)*(good>.95)*uvm;wt[wt<.006]=0;c3=cv2.remap(G,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);col+=c3*wt[...,None];ws+=wt
        seen=ws>0;col[seen]/=ws[seen][:,None];hole=uvm&~seen
        ft=lambda m:np.concatenate([p[m],n[m]*.07,g1[m]],1);tr=cKDTree(ft(seen));dd,ii=tr.query(ft(hole),k=3);col[hole]=(col[seen][ii]*(1/(dd+.004))[...,None]).sum(1)/(1/(dd+.004)).sum(1)[:,None]
        # 정점 경계가 비치지 않게 바깥으로 번져 둔다
        _,lb=cv2.distanceTransformWithLabels((~uvm).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.where(uvm);ix=np.zeros(lb.max()+1,int);ix[lb[ys,xs]]=ys*T+xs;col=col.reshape(-1,3)[ix[lb]].reshape(T,T,3)
        out[:,(0 if k=='sword' else T):][:,:T]=np.clip(col,0,255);rep.append('못 본 곳 %.2f'%(hole.sum()/uvm.sum()))
    sh=np.clip(out.astype(np.float32)*1.35-bl(out,1.4)*.35,0,255).astype(np.uint8);Image.fromarray(sh[...,::-1]).save(f'{root}/m/kt_{kit}.webp',quality=84,method=6);import os;l=(sh[...,::-1]/255.)**2.2@np.array([.2126,.7152,.0722]);print(kit,' '.join(rep),os.path.getsize(f'{root}/m/kt_{kit}.webp')//1024,'KB 밝기 %.3f %.3f'%(np.median(l[:,:T]),np.median(l[:,T:])),flush=True)
