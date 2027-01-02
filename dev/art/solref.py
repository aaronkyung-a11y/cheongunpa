"""병졸 옷 도면: 위 줄은 보병, 아래 줄은 중갑병. 네 방향. solref.py <repo> <out>"""
import sys
from solgeo import *
S=528;CW=512;CH=1024
# 진영: 천·갑옷·바지 바탕빛
KIT={'huang':('#b8862a','#6e5238','#8a7a5a'),'wei':('#2c4778','#39424f','#5d6678'),'shu':('#2f6b47','#6a4a2e','#7d7a5e'),'wu':('#a83222','#7a4230','#c8bfae'),'dong':('#4a2638','#3c3130','#5a4a42'),'lv':('#8e1f1c','#26222a','#3e3236'),'zhang':('#4c7274','#6a7270','#7a7a6a'),'yuan':('#b08a34','#8f7436','#b8ac90'),'xl':('#a89e8a','#6e5a44','#b8b0a0'),'man':('#8a3a1c','#a07a3a','#6a5230')}
hx=lambda h:np.array([int(h[i:i+2],16) for i in(5,3,1)],np.float32)
def regions(tex):
    """원래 그림의 빛깔로 천(0)·쇠가죽(1)·바지(2)·살(3)을 가른다"""
    b,g,r=[tex[...,i].astype(np.float32)/255 for i in range(3)];l=.3*r+.59*g+.11*b;mx=np.maximum(g,b);red=((r-mx)/np.maximum(r,.02)>.38)&(r>.12);skin=(r>.55)&(r-b>.12)&~red;gray=(~red)&(~skin)&(l>.30)
    o=np.ones(l.shape,int);o[red]=0;o[gray]=2;o[skin]=3;return o
def tint(tex,kit):
    q=regions(tex);l=(tex.astype(np.float32)@np.array([.11,.59,.3],np.float32));o=tex.astype(np.float32).copy()
    for i,h in enumerate(KIT[kit]):
        m=q==i;md=max(1,np.median(l[m]));o[m]=np.clip(hx(h)*(.35+.65*np.clip(l[m]/md,.3,2.1))[...,None],0,255)
    return o
def boxes(P):
    R={}
    for i,(v,(r,f)) in enumerate(VIEW.items()):
        u=P@np.array(r);R[v]=i*CW+CW/2-(u.min()+u.max())/2*S
    return R
if __name__=='__main__':
    root,out=sys.argv[1:3]
    for kit in KIT:
        sh=np.full((2048,2048,3),150,np.float32)
        for row,k in enumerate(('sword','heavy')):
            P,N,UV,I,o=load(root,k);tex=tint(cv2.imread(f'{root}/dev/tex/{o["m"]}.webp'),kit)
            if k=='sword':raw=cv2.imread(f'{root}/dev/tex/solA.webp').astype(np.float32);tex[:,1024:]=raw[:,1024:]
            X=boxes(P[np.unique(I)])
            for v,(r,f) in VIEW.items():
                xy=np.stack([P@np.array(r)*S+X[v],row*CH+CH-32-P[:,1]*S],-1);zb,ti,bc=raster(xy,P@np.array(f),I,2048,2048);m=ti>=0;n=interp(ti,bc,I,N);c=sample(tex.astype(np.float32),interp(ti,bc,I,UV))*(.8+.35*np.clip(n@np.array(f),0,1))[...,None]*(1.15 if k=='sword' else 1.3);sh[m]=c[m]
        cv2.imwrite(f'{out}/{kit}.jpg',np.clip(sh,0,255).astype(np.uint8),[1,94]);print(kit,flush=True)
