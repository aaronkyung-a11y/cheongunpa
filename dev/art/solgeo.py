"""병졸 메시(m/sol.json)를 읽고 그리는 공통 도구"""
import json,base64,numpy as np,cv2
D=None
def load(root,k):
    global D
    D=D or json.load(open(root+'/dev/tex/sol.json'));o=D[k];g=lambda s,t:np.frombuffer(base64.b64decode(o[s]),t)
    P=g('p',np.int16).astype(np.float64).reshape(-1,3)/32767*4;N=g('nr',np.int8).astype(np.float64).reshape(-1,3)/127;UV=g('uv',np.uint16).reshape(-1,2)/65535.;T=g('T',np.uint8).reshape(-1,3)
    I=g('i',np.uint16).reshape(-1,3).astype(int);w=T[:,0]>127;return P,N,UV,I[~w[I].any(1)],o
def raster(xy,z,I,W,H):
    """삼각형 번호와 무게중심 좌표. z가 큰 쪽이 앞"""
    zb=np.full((H,W),-1e9);ti=np.full((H,W),-1,int);bc=np.zeros((H,W,3),np.float32)
    for t,(a,b,c) in enumerate(I):
        A,B,C=xy[a],xy[b],xy[c];d=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1])
        if abs(d)<1e-9:continue
        x0,x1=max(0,int(np.floor(min(A[0],B[0],C[0])-.5))),min(W-1,int(np.ceil(max(A[0],B[0],C[0]))));y0,y1=max(0,int(np.floor(min(A[1],B[1],C[1])-.5))),min(H-1,int(np.ceil(max(A[1],B[1],C[1]))))
        if x1<x0 or y1<y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);v=((X-A[0])*(C[1]-A[1])-(C[0]-A[0])*(Y-A[1]))/d;w=((B[0]-A[0])*(Y-A[1])-(X-A[0])*(B[1]-A[1]))/d;u=1-v-w
        e=-1e-6;m=(u>=e)&(v>=e)&(w>=e)
        if not m.any():continue
        zz=u*z[a]+v*z[b]+w*z[c];s=zb[y0:y1+1,x0:x1+1];m&=zz>s;s[m]=zz[m];ti[y0:y1+1,x0:x1+1][m]=t;bc[y0:y1+1,x0:x1+1][m]=np.stack([u,v,w],-1)[m]
    return zb,ti,bc
def interp(ti,bc,I,A):
    o=np.zeros(ti.shape+(A.shape[1],));m=ti>=0;o[m]=(A[I[ti[m]]]*bc[m][...,None]).sum(1);return o
# 앞·뒤·왼쪽·오른쪽: 화면 오른쪽 축, 앞쪽 축
VIEW={'front':((1,0,0),(0,0,1)),'back':((-1,0,0),(0,0,-1)),'left':((0,0,-1),(1,0,0)),'right':((0,0,1),(-1,0,0))}
def sample(tex,uv):
    h,w=tex.shape[:2];return cv2.remap(tex,(uv[...,0]*w-.5).astype(np.float32),(uv[...,1]*h-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
