# 정밀 머리: assets/head/r_이름.glb → m/h_이름.json(메시) + h_이름.webp(색)·_n(요철)·_m(피부·거칠기·금속), 몸(m/이름.json)에는 옛 머리 자리를 표시
# 얼굴은 정면에서 감싼 한 장으로 크게 펴고, 머리카락·투구는 나머지 자리에 편다.
import sys,json,io,base64,subprocess,os,numpy as np,xatlas
sys.path.insert(0,'/home/claude/cgp/test')
from glb import read,acc
from PIL import Image
from scipy.spatial import cKDTree
from scipy.optimize import minimize
from scipy import ndimage as ndi
R='/home/claude/cgp'; B64=lambda a:base64.b64encode(a.tobytes()).decode(); D64=lambda s,t:np.frombuffer(base64.b64decode(s),t)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); nz=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
LM=json.load(open(R+'/assets/head/lmo.json')); CTR=json.load(open(R+'/assets/head/ctr.json'))
OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
# 사람마다 다른 값: cut 목을 자르는 높이(목 관절에서 위로 m), n 면 수, dy·s 손으로 더한 이동·크기, grey 희게 뜬 머리끝을 어둡게
OPT=dict(guanyu=dict(kc=1,kd=1,ins=.01,hair=1,sag=.03,tone=[.86,.68,.66]),zhangfei=dict(grey=1,hair=1),zhaoyun=dict(),lubu=dict(),zhuge=dict(),diaochan=dict(hair=1,kc=1,kd=1,cutc=1,cmax=2600,cy=-.12,rn=.041,rmax=.075,own=1,ins=.004,fix=[.169,.009,1.485,.057,0]),xiahou=dict(eyes=1,rise=.016),ganning=dict(grey=1,hair=1,rise=.018,bare=1),sun=dict(hair=1,kc=1,kd=1,cutc=1,cmax=2600,cy=-.12,rn=.041,rmax=.075,own=1,tail=.2,ins=.004,fix=[.172,-.001,1.487,.061,0]),machao=dict(),zhangliao=dict(),dianwei=dict(rise=.034,warm=1,bare=1,rmax=.09,ins=.034,**{'in':.03}),offA=dict(),offB=dict(),offC=dict(),solA=dict(n=1100,hair=1,fs=1.9),liubei=dict(ins=-.004),caocao=dict(ins=.013),huangzhong=dict(hair=1,ins=.014,white=.74),zhouyu=dict(hair=1),simayi=dict(fix=[.19,0,1.492,.012,0]),dongzhuo=dict(kd=1,nm=1,kc=1,ins=.02,hair=1,fix=[.212,-.002,1.461,-.05,0]),zhangjiao=dict(kd=1,nm=1,kc=1,ins=.012,cutc=1,white=.8,hair=1,fix=[.172,-.001,1.53,.013,0]),xuchu=dict(kd=1,nm=1,kc=1,ins=.012,hair=1,fix=[.189,-.001,1.505,-.043,0]),zhanghe=dict(kd=1,kc=1,ins=.008,fix=[.162,-.001,1.52,.01,0]),lvmeng=dict(kd=1,nm=1,kc=1,ins=.02,hair=1,fix=[.165,-.001,1.51,.064,0]),sunquan=dict(kd=1,dz=-.01,nm=1,kc=1,ins=.02,hair=1,fix=[.185,-.001,1.472,.036,0]),jiangwei=dict(kd=1,nm=1,kc=1,ins=.008,hair=1,fix=[.164,.005,1.502,-.003,0]),weiyan=dict(kd=1,dz=-.008,nm=1,kc=1,ins=.014,hair=1,fix=[.159,-.001,1.544,-.014,0]),wenchou=dict(kd=1,kc=1,ins=.01,calm=.75,fix=[.176,.001,1.502,-.017,0]),zhoutai=dict(nm=1,kc=1,kd=1,hair=1,ins=.01,cutc=1,fix=[.156,-.003,1.526,.016,0]),pangde=dict(n=10400,nm=1,kc=1,kd=1,hair=1,ins=.012,fix=[.167,.002,1.508,0,0]),yanliang=dict(kc=1,kd=1,ins=.01,fix=[.19,-.001,1.49,-.01,0]),caoren=dict(kc=1,kd=1,ins=.01,fix=[.168,-.001,1.478,-.01,0]),huaxiong=dict(kd=1,kc=1,ins=.012,cutc=1,low=.16,fix=[.207,0,1.475,.028,0]))
def whiten(C,w): # 희게 뜬 백발을 회백색으로 가라앉힌다
    if not w: return C
    hi=C.max(-1); q=(hi-C.min(-1))/(hi+1e-3); m=(sm(.4,.62,hi)*sm(.24,.12,q))[...,None]; return (C*(1-(1-w)*m)*(1-np.array([0,.03,.08])*m)).astype(np.float32)
def glb(k):
    j,b=read(f'{R}/assets/head/r_{k}.glb'); p=j['meshes'][0]['primitives'][0]; A=p['attributes']; f=lambda n:acc(j,b,A[n]).astype(float)
    def tex(t): i=j['images'][j['textures'][t['index']]['source']]; v=j['bufferViews'][i['bufferView']]; o=v.get('byteOffset',0); return np.asarray(Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGB')).astype(np.float32)/255
    m=j['materials'][0]; pb=m['pbrMetallicRoughness']; C_=tex(pb['baseColorTexture']); C_=whiten(C_,OPT[k].get('white')); return f('POSITION'),nz(f('NORMAL')),f('TEXCOORD_0'),acc(j,b,p['indices']).reshape(-1,3).astype(int),C_,tex(m['normalTexture']),tex(pb['metallicRoughnessTexture'])
def body(k):
    j=json.load(open(f'{R}/assets/m04/{k}.json')); return j,D64(j['p'],'<i2').reshape(-1,4 if len(D64(j['p'],'<i2'))==j['n']*4 else 3)[:,:3]/32767*2.2,D64(j['uv'],'<u2').reshape(-1,2)/65535,D64(j['j'],'u1').reshape(-1,4),D64(j['w'],'u1').reshape(-1,4)/255,D64(j['i'],'<u2').reshape(-1,3).astype(int)
def bone(jx,w,b): return (w*(jx==b)).sum(1)
def surf(P,I,n,seed=1):
    r=np.random.default_rng(seed); a=np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]),axis=1); t=r.choice(len(I),n,p=a/a.sum()); u,v=r.random((2,n)); q=u+v>1; u[q]=1-u[q]; v[q]=1-v[q]; T=I[t]; return P[T[:,0]]*(1-u-v)[:,None]+P[T[:,1]]*u[:,None]+P[T[:,2]]*v[:,None]
def raster(U,I,S):
    """UV 그림 위 각 점이 속한 삼각형과 무게"""
    fid=np.full((S,S),-1,np.int32); bc=np.zeros((S,S,3),np.float32); Q=U*S-.5
    for t,(a,b,c) in enumerate(Q[I]):
        x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int); x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int); x0=max(x0,0); y0=max(y0,0); x1=min(x1,S-1); y1=min(y1,S-1)
        if x1<x0 or y1<y0: continue
        d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-12: continue
        X=np.arange(x0,x1+1)[None]; Y=np.arange(y0,y1+1)[:,None]; w1=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d; w2=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d; w0=1-w1-w2; m=(w0>=-.002)&(w1>=-.002)&(w2>=-.002)
        if m.any(): s=(slice(y0,y1+1),slice(x0,x1+1)); fid[s][m]=t; bc[s][m]=np.stack([w0,w1,w2],-1)[m]
    return fid,bc
def bil(T,u,v):
    S=T.shape[0]; x=np.clip(u*S-.5,0,S-1.001); y=np.clip(v*S-.5,0,S-1.001); i=x.astype(int); j=y.astype(int); f=(x-i)[:,None]; g=(y-j)[:,None]; return (T[j,i]*(1-f)+T[j,i+1]*f)*(1-g)+(T[j+1,i]*(1-f)+T[j+1,i+1]*f)*g
def frames(P,U,I):
    e1=P[I[:,1]]-P[I[:,0]]; e2=P[I[:,2]]-P[I[:,0]]; d1=U[I[:,1]]-U[I[:,0]]; d2=U[I[:,2]]-U[I[:,0]]; D=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1]; D=np.where(np.abs(D)<1e-14,1e-14,D)[:,None]; return (e1*d2[:,1:]-e2*d1[:,1:])/D,(e2*d1[:,:1]-e1*d2[:,:1])/D
def skinmask(c,met): r,g,b=c[...,0],c[...,1],c[...,2]; return sm(.16,.3,r)*sm(.04,.12,(r-b))*sm(.62,.5,(r-g)/(r+1e-3))*sm(.25,.4,g/(r+1e-3))*(1-sm(.2,.5,met))
def fit(k,O,Phi,Ihi):
    """옛 머리 표면에 새 머리를 크기·자리·고개 각도로 맞춘다"""
    j,P,U,jx,w,I=O; hw=bone(jx,w,4); T=I[(hw[I]>.6).all(1)]; q=surf(P,T,2500); H=surf(Phi,Ihi,60000); tr=cKDTree(H); y1=q[:,1].max(); cen=np.array([np.median(q[:,0]),0,np.median(q[:,2])])
    def ap(x,V): c,s=np.cos(x[4]),np.sin(x[4]); y=V[:,1]*c-V[:,2]*s; z=V[:,1]*s+V[:,2]*c; return np.c_[V[:,0],y,z]*x[0]+x[1:4]
    def inv(x,V): V=(V-x[1:4])/x[0]; c,s=np.cos(x[4]),np.sin(x[4]); return np.c_[V[:,0],V[:,1]*c+V[:,2]*s,-V[:,1]*s+V[:,2]*c]
    def cost(x):
        d,_=tr.query(inv(x,q)); d=np.sort(d*x[0]); m=d[:int(len(d)*.85)].mean(); return m+.02*abs(x[4])+.004*abs(np.log(x[0]/.19))
    best=None
    for s in (.16,.18,.2,.22):
        x0=np.array([s,cen[0],y1-H[:,1].max()*s,cen[2],0.]); r=minimize(cost,x0,method='Nelder-Mead',options=dict(maxiter=500,xatol=1e-4,fatol=1e-6,initial_simplex=x0+np.vstack([np.zeros(5),np.diag([.02,.01,.02,.02,.06])]))); 
        if best is None or r.fun<best.fun: best=r
    x=best.x.copy(); o=OPT[k]; x=np.array(o['fix'],float) if 'fix' in o else x; x[0]*=o.get('s',1); x[2]+=o.get('dy',0); x[3]+=o.get('dz',0); print(k,'맞춤 오차 %.1fmm'%(best.fun*1000),'크기 %.3f'%x[0],'이동',x[1:4].round(3),'고개 %.1f°'%np.degrees(x[4])); return x,ap
def mouth(k,PA,L3,o):
    """처진 입꼬리를 올리고 불룩한 윗입술을 가라앉힌다(입 둘레만, 바깥으로 갈수록 0)"""
    a,b=L3[61],L3[291]; w=abs(b[0]-a[0]); xm=(a[0]+b[0])/2; ym=(L3[13][1]+L3[14][1])/2; yc=(a[1]+b[1])/2; sag=(ym-yc)/w; tg=o.get('sag',min(sag,.026)); d=(sag-tg)*w; thin=o.get('thin',1.); hu=max(L3[0][1]-L3[13][1],1e-4); zf=min(a[2],b[2])
    if d<1e-5 and thin==1 and 'lipz' not in o: return PA,L3
    def go(V):
        u=(V[:,0]-xm)/(w/2); au=np.abs(u); line=ym-sag*w*np.minimum(au,1.15)**2; v=(V[:,1]-line)/w; fz=sm(zf-.022,zf-.008,V[:,2]); g=np.where(v>0,sm(.44,.12,v),sm(-.62,-.16,v))*fz
        dy=np.where(au<=1,d*(au**2-.42),d*.58*np.exp(-((au-1)/.42)**2))*g; t=V[:,1]-line; tp=hu*(1-.55*np.minimum(au,1)**2); sq=np.where(t<=0,0,np.where(t<tp,t,tp*sm(tp+.3*w,tp,t)))*(1-thin)*sm(1.25,.85,au)*fz; dz=-o.get('lipz',0)*np.exp(-(u/.75)**2)*np.exp(-((t-hu*.6)/(hu*1.5))**2)*fz
        R_=V.copy(); R_[:,1]+=dy-sq; R_[:,2]+=dz; return R_
    print('  입꼬리 처짐 %.3f → %.3f'%(sag,tg)); return go(PA),go(L3)
def make(k):
    o=OPT[k]; O=body(k); jb,Pb,Ub,jx,wb,Ib=O; P,N,U,I,C,NM,MR=glb(k); ctr=np.array(CTR[k]); lm=np.array(LM[k]); L=np.c_[(lm[:,0]*2-1)*1.05+ctr[0],(1-lm[:,1]*2)*1.05+ctr[1]] # 정면에서 본 이목구비 자리(원래 크기)
    x,ap=fit(k,O,P,I); c,s=np.cos(x[4]),np.sin(x[4]); rot=lambda V:np.c_[V[:,0],V[:,1]*c-V[:,2]*s,V[:,1]*s+V[:,2]*c]
    # 앞에서 보이는 깊이로 이목구비의 z를 얻는다
    hs=surf(P,I,200000,3); tz=cKDTree(hs[:,:2]); 
    def dep(q): d,i=tz.query(q,k=24); return hs[i,2].max(-1)
    L3=ap(x,np.c_[L,dep(L)]); PA=ap(x,P); PA,L3=mouth(k,PA,L3,o); NA=rot(N); d=jb['d']; yn=d['hy']+d['sp']+d['ch']+d['nk']; cut=yn+o.get('cut',.0); chin=L3[152][1]
    print('  목 관절 %.3f 머리 관절 %.3f 턱 %.3f 자름 %.3f 새 머리 밑 %.3f'%(yn,yn+d['hd'],chin,cut,PA[:,1].min()))
    # 고화질 표면 점: 자리·색·법선
    f,b=raster(U,I,2048); m=f>=0; T=I[f[m]]; w=b[m][:,:,None]; hp=(PA[T]*w).sum(1); hn=nz((NA[T]*w).sum(1)); ft,fb=frames(PA,U,I); t_=ft[f[m]]; b_=fb[f[m]]; t_=nz(t_-hn*(t_*hn).sum(1,keepdims=True)); b_=-nz(b_-hn*(b_*hn).sum(1,keepdims=True)); nm=NM[m]*2-1; hN=nz(t_*nm[:,:1]+b_*nm[:,1:2]+hn*nm[:,2:]); hc=C[m]**2.2; hm=MR[m]
    lowk=max(o.get('low',0),0); keep=(hp[:,1]>cut-.03-max(lowk,o.get('tail',0))); hp,hn,hN,hc,hm=[q[keep].astype(np.float32) for q in (hp,hn,hN,hc,hm)]; tree=cKDTree(hp); del T,w,ft,fb,t_,b_,nm,f,b,m,NM,MR,C
    # 얼굴 살에 잘못 칠해진 금속·검은 얼룩을 지우고, 살빛을 다듬는다(tone 곱하기, calm 붉은 기 빼기)
    from matplotlib.path import Path as Pa_; brow=max(L3[105][1],L3[334][1])-.002; zq=np.percentile(L3[OVAL][:,2],30)-.02; fin=Pa_((L3[OVAL][:,:2]-L3[OVAL][:,:2].mean(0))*.97+L3[OVAL][:,:2].mean(0)).contains_points(hp[:,:2])&(hp[:,1]<brow)&(hp[:,2]>zq); hm[fin,2]=0
    if o.get('nm'): hm[hp[:,1]<brow,2]=0 # 투구가 없는 사람은 눈썹 아래로 금속이 없다
    s0_=skinmask(hc**(1/2.2),hm[:,2]); 
    if 'calm' in o:
        q=fin&(s0_>.6); md=np.median(hc[q],0); r_=hc/(hc[:,:1]+1e-4); mr_=md/md[0]; k_=(o['calm']*fin*sm(1.02,1.5,mr_[1]/(r_[:,1]+1e-3))*sm(.02,.08,hc[:,0]))[:,None]; hc=(hc*(1-k_)+hc[:,:1]*mr_*.92*k_).astype(np.float32)
    if 'tone' in o: hc=(hc*(1-s0_[:,None])+hc*np.array(o['tone'])*s0_[:,None]).astype(np.float32)
    AX=np.array([x[1],L3[152][2]-.075]); skh=(lambda c_:np.where((hp[:,1]<chin+.004)&(np.hypot(hp[:,0]-x[1],hp[:,2]-L3[152][2]+.09)<.16),((c_[:,0]-c_[:,2])/(c_[:,0]+.01)>.26)&(c_[:,0]>.06)&(hm[:,2]<.4),skinmask(c_,hm[:,2])>.5)*1.)(hc**(1/2.2)); lo_=max(cut,PA[:,1].min())
    mid_=(np.abs(hp[:,0]-x[1])<.022)&(hp[:,1]<chin-.004)&(hp[:,1]>lo_-.02)&(hm[:,2]<.4); q1=mid_&(hn[:,2]>.5)&(hp[:,2]<L3[152][2]-.02)&(hp[:,2]>L3[152][2]-.13)&(skh>.5); q2=mid_&(hn[:,2]<-.5)&(hp[:,2]<L3[152][2]-.11)&(skh>.5)
    zF=np.percentile(hp[q1][:,2],60) if q1.sum()>80 else L3[152][2]-.055; zB=np.percentile(hp[q2][:,2],40) if q2.sum()>80 else zF-.12*x[0]/.19; zB=np.clip(zB,zF-.17,zF-.095); AX=np.array([x[1],(zF+zB)/2]); print('  목 앞 %.3f(%d) 뒤 %.3f(%d)'%(zF,q1.sum(),zB,q2.sum()))
    print('  목 가운데 z %.3f (턱 %.3f)'%(AX[1],L3[152][2])); ang=lambda V:np.arctan2(V[:,0]-AX[0],V[:,2]-AX[1]); rr_=lambda V:np.hypot(V[:,0]-AX[0],V[:,2]-AX[1]); nb_=36; q=(skh>.5)&(hp[:,1]<chin+.03)&(rr_(hp)<.12); bi=((ang(hp[q])+np.pi)/(2*np.pi)*nb_).astype(int)%nb_; hy_=hp[q][:,1]; ry=np.array([np.percentile(hy_[bi==i],1) if (bi==i).sum()>30 else np.nan for i in range(nb_)]); g=np.where(np.isnan(ry))[0]; ok_=np.where(~np.isnan(ry))[0]
    if len(ok_)>6: ry[g]=np.interp(g,np.r_[ok_-nb_,ok_,ok_+nb_],np.tile(ry[ok_],3)); ry=ndi.gaussian_filter1d(ry,1.2,mode='wrap')
    else: ry=np.full(nb_,cut)
    ry=np.maximum(ry,cut); rim=lambda V:np.interp(((ang(V)+np.pi)/(2*np.pi)*nb_-.5)%nb_,np.arange(-1,nb_+1),np.r_[ry[-1],ry,ry[0]]); print('  밑동 앞 %.3f 뒤 %.3f'%(ry[nb_//2],ry[0]))
    # 용접 → 목 아래 자르기 → 줄이기(얼굴은 더 남긴다)
    _,fi,iv=np.unique(np.round(PA*8000).astype(int),axis=0,return_index=True,return_inverse=True); iv=iv.ravel(); W=PA[fi]; WN=np.zeros_like(W); np.add.at(WN,iv,NA); WN=nz(WN); F=iv[I]; F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]; F=F[(W[F][:,:,1].max(1)>cut)|((W[F][:,:,1].max(1)>cut-lowk)&(W[F][:,:,2].min(1)>L3[152][2]-.045)&(np.abs(W[F][:,:,0]-x[1]).max(1)<.045)&(skh[tree.query(W[F].mean(1))[1]]<.5) if lowk else False)|((W[F][:,:,1].max(1)>cut-o['tail'])&(W[F][:,:,2].max(1)<L3[152][2]-.12)&(skh[tree.query(W[F].mean(1))[1]]<.5) if 'tail' in o else False)]; fn=nz(np.cross(W[F[:,1]]-W[F[:,0]],W[F[:,2]]-W[F[:,0]])); fc=W[F].mean(1); q_=(skh>.5)&(hp[:,1]<chin-.004)&(hp[:,1]-rim(hp)<.045)&(hp[:,1]>rim(hp))&(rr_(hp)<.12); bi=((ang(hp[q_])+np.pi)/(2*np.pi)*nb_).astype(int)%nb_; rq=rr_(hp[q_]); Rn=np.array([np.percentile(rq[bi==i],40) if (bi==i).sum()>30 else np.nan for i in range(nb_)]); ok_=np.where(~np.isnan(Rn))[0]; Rn=ndi.gaussian_filter1d(np.interp(np.arange(nb_),np.r_[ok_-nb_,ok_,ok_+nb_],np.tile(Rn[ok_],3)),1.,mode='wrap') if len(ok_) else np.full(nb_,.06); Rn=np.minimum(Rn,o.get('rn',9)); rad_=lambda V:np.interp(((ang(V)+np.pi)/(2*np.pi)*nb_-.5)%nb_,np.arange(-1,nb_+1),np.r_[Rn[-1],Rn,Rn[0]])
    geo=lambda V:(rr_(V)<rad_(V)*1.14+.004)&(V[:,1]<chin-.002)&(V[:,2]<L3[152][2]-.018)
    q_s=(skh[tree.query(fc)[1]]>.5)|geo(fc); ry=ry+o.get('rise',.008); F=F[~(q_s&(fc[:,1]<chin)&(((fc[:,1]<rim(fc)-.012)&(rr_(fc)<.24))|((rr_(fc)>o.get('rmax',.1))&~((fc[:,2]>AX[1]+.02)&(fc[:,1]>chin-.055) if o.get('kd') else np.zeros(len(fc),bool)))))]; fn=nz(np.cross(W[F[:,1]]-W[F[:,0]],W[F[:,2]]-W[F[:,0]])); fc=W[F].mean(1); F=F[~((fc[:,1]<rim(fc)-.004)&(rr_(fc)<rad_(fc)+o.get('in',.006))&(fc[:,1]<chin-.01))]; fn=nz(np.cross(W[F[:,1]]-W[F[:,0]],W[F[:,2]]-W[F[:,0]])); fc=W[F].mean(1); F=F[~((fn[:,1]<-.55)&(fc[:,1]<rim(fc)+.03)&(rr_(fc)<.16)&(fc[:,1]<chin-.004)&((fc[:,1]<cut+.004) if o.get('kd') else True))]
    im=np.asarray(Image.open(f'{R}/m/{k}.webp').convert('RGB')).astype(np.float32)/255; hwb=bone(jx,wb,4); tv=skinmask(bil(im,Ub[:,0],Ub[:,1]),np.zeros(len(Ub))); cb0=Pb[Ib].mean(1)
    vsW=(skh[tree.query(W)[1]]>.5)|geo(W); used=np.zeros(len(W),bool); used[np.unique(F)]=1; hgt=W[:,1]-rim(W); neck=used&vsW&(W[:,1]<chin+.012)&(rr_(W)<.2)
    # 새 목의 반지름(각도별)
    nT=Ib[((tv[Ib].mean(1)>.3)|(o.get('bare',0)==1))&(np.hypot(cb0[:,0]-AX[0],cb0[:,2]-AX[1])<.2)&(cb0[:,1]>cut-.1)&(cb0[:,1]<chin+.03)&(cb0[:,2]<L3[152][2]+.03)&(rr_(cb0)<rad_(cb0)+.06)&(rr_(cb0)>.03)]; print('  옛 목 살 면',len(nT),'목 반지름 %.3f'%np.median(Rn)); PU=np.zeros(len(W))
    if len(nT)>9 and o.get('bare',0):
        r=np.random.default_rng(7); t=nT[r.integers(0,len(nT),60000)]; q=r.dirichlet([1,1,1],60000)[:,:,None]; np_=(Pb[t]*q).sum(1); nb0=D64(jb['nr'],'i1').reshape(-1,4)[:,:3]/127.; nn_=nz((nb0[t]*q).sum(1)); tq=cKDTree(np_); nk_=np.where(neck)[0]; dq,iq=tq.query(W[nk_],k=24); base=np_[iq].mean(1); nr0=nz(nn_[iq].mean(1)); far=sm(.05,.025,np.linalg.norm(base-W[nk_],axis=1)); h_=hgt[nk_]
        off=np.full(len(h_),.0019); tg=base+nr0*off[:,None]; pull=(1-sm(.016,.06,h_))*far; D_=np.zeros_like(W); D_[nk_]=(tg-W[nk_])*pull[:,None]; PU[nk_]=pull
        import scipy.sparse as sp; Eg=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]; Aj=sp.coo_matrix((np.ones(len(Eg)*2),(np.r_[Eg[:,0],Eg[:,1]],np.r_[Eg[:,1],Eg[:,0]])),shape=(len(W),len(W))).tocsr(); dg=np.maximum(np.asarray(Aj.sum(1)).ravel(),1)[:,None]
        for _ in range(6): D_=np.where(neck[:,None],D_*.5+.5*(Aj@D_)/dg,0)
        W=W+D_; fn=np.cross(W[F[:,1]]-W[F[:,0]],W[F[:,2]]-W[F[:,0]]); N2_=np.zeros_like(W)
        for a_ in range(3): np.add.at(N2_,F[:,a_],fn)
        N2_=nz(N2_); mv=(PU>.01)|(np.linalg.norm(D_,axis=1)>1e-4); WN[mv]=N2_[mv]; bl=np.zeros(len(W)); bl[nk_]=sm(.035,.01,h_)*far; T_=np.zeros_like(W); T_[nk_]=nr0; WN=nz(WN*(1-bl[:,None])+T_*bl[:,None])
    ov=np.c_[L[OVAL],np.zeros(len(OVAL))]; ovA=ap(x,np.c_[L[OVAL],dep(L[OVAL])]); cx,cy=ovA[:,0].mean(),ovA[:,1].mean(); from matplotlib.path import Path; poly=Path(np.c_[(ovA[:,0]-cx)*1.04+cx,(ovA[:,1]-cy)*1.05+cy]); zf=np.percentile(ovA[:,2],30)
    face=poly.contains_points(W[:,:2])&(W[:,2]>zf-.03); fk=np.where(face,1.,.24); fk=np.maximum(fk,PU*1.3); wN=[.5,.5,.5]; os.makedirs('/tmp/hd',exist_ok=True); json.dump(dict(p=(W*5).ravel().tolist(),i=F.ravel().tolist(),a=(WN*fk[:,None]).ravel().tolist(),w=wN),open(f'/tmp/hd/{k}.json','w')); subprocess.run(['node',R+'/simph.mjs',f'/tmp/hd/{k}.json',f'/tmp/hd/{k}_o.json',str(o.get('n',9000))],check=True,cwd=R)
    F=np.array(json.load(open(f'/tmp/hd/{k}_o.json'))[0]).reshape(-1,3); u,iv=np.unique(F,return_inverse=True); F=iv.reshape(-1,3); V=W[u]; VN=WN[u]; print('  면',len(F),'얼굴 면',int(face[u][F].all(1).sum()))
    vs_=(skh[tree.query(V)[1]]>.5)|geo(V)
    pv=lambda b_:-np.array(jb['inv'][b_][12:15]); a_,b_=pv(3),pv(4); lean=float(np.clip((b_[2]-a_[2])/max(b_[1]-a_[1],.03),0,.55)); ins=o['ins'] if 'ins' in o else .013 if o.get('bare') else .005 if len(nT)>60 else .0035; NS=30; th_=np.linspace(-np.pi,np.pi,NS,endpoint=False); dirs=np.c_[np.sin(th_),np.cos(th_)]; ring=np.c_[AX[0]+dirs[:,0]*.05,np.zeros(NS),AX[1]+dirs[:,1]*.05]; ry_=ndi.gaussian_filter1d(rim(ring),2,mode='wrap'); rn_=ndi.gaussian_filter1d(rad_(ring),2,mode='wrap'); base0=len(V); rows=[(.034,-.004),(.012,0),(-.012,0),(-.022,-.004),(-.03,-.01)] if o.get('bare') else [(.034,-.004),(.012,0),(-.012,0),(-.036,.002),(-.06,.005)]
    TV=np.concatenate([np.c_[AX[0]+dirs[:,0]*(rn_-ins+dr),ry_+dy,AX[1]+lean*dy+dirs[:,1]*(rn_-ins+dr)] for dy,dr in rows]); TN=np.concatenate([nz(np.c_[dirs[:,0],np.zeros(NS),dirs[:,1]])]*len(rows)); V=np.r_[V,TV]; VN=np.r_[VN,TN]; vs_=np.r_[vs_,np.ones(len(TV),bool)]; isk=np.zeros(len(V)); isk[base0:]=1
    F=np.r_[F,np.array([t_ for r_ in range(len(rows)-1) for q_ in range(NS) for t_ in ((base0+r_*NS+q_,base0+(r_+1)*NS+q_,base0+r_*NS+(q_+1)%NS),(base0+r_*NS+(q_+1)%NS,base0+(r_+1)*NS+q_,base0+(r_+1)*NS+(q_+1)%NS))])]
    # 얼굴 한 장: 앞에서 원통으로 감싸 편다. 겹치거나 뒤집힌 면은 빼서 나머지로 보낸다
    zc=np.percentile(ovA[:,2],10)-.02; th=np.arctan2(V[:,0]-cx,np.maximum(V[:,2]-zc,1e-3)); Rf=.085; fu=np.c_[th*Rf,-(V[:,1]-cy)]; inn=poly.contains_points(V[:,:2])&(V[:,2]>zc+.004); T=fu[F]; ar=(T[:,1,0]-T[:,0,0])*(T[:,2,1]-T[:,0,1])-(T[:,2,0]-T[:,0,0])*(T[:,1,1]-T[:,0,1]); cand=inn[F].all(1)&(ar<-1e-9)
    SZ=1024; ex=.14; g=(fu/ex*.5+.5); db=np.full((SZ,SZ),-9.); ids=np.where(cand)[0]; rad=np.hypot(V[:,0]-cx,V[:,2]-zc); fid,bc=raster(g,F[ids],8)if 0 else (None,None); 
    # 바깥쪽에 있는 면이 이긴다
    own=np.full((SZ,SZ),-1); Q=g*SZ-.5
    for t in ids:
        a,b2,c2=Q[F[t]]; x0,y0=np.maximum(np.floor(np.minimum(np.minimum(a,b2),c2)).astype(int),0); x1,y1=np.minimum(np.ceil(np.maximum(np.maximum(a,b2),c2)).astype(int),SZ-1); dd=(b2[0]-a[0])*(c2[1]-a[1])-(c2[0]-a[0])*(b2[1]-a[1]); X=np.arange(x0,x1+1)[None]; Y=np.arange(y0,y1+1)[:,None]; w1=((X-a[0])*(c2[1]-a[1])-(c2[0]-a[0])*(Y-a[1]))/dd; w2=((b2[0]-a[0])*(Y-a[1])-(X-a[0])*(b2[1]-a[1]))/dd; mm=(w1>=0)&(w2>=0)&(w1+w2<=1)
        if not mm.any(): continue
        r=rad[F[t]]; rr=r[0]*(1-w1-w2)+r[1]*w1+r[2]*w2; s_=(slice(y0,y1+1),slice(x0,x1+1)); q=mm&(rr>db[s_]); db[s_][q]=rr[q]; own[s_][q]=t
    vis=np.bincount(own[own>=0],minlength=len(F)); tot=np.abs(ar)/(2*ex*ex*4)*SZ*SZ; isF=cand&(vis>np.maximum(tot*.55,0))
    # 얼굴 조각 가운데 가장 큰 덩어리만
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    fi_=np.where(isF)[0]; E={}; prs=[]
    for t in fi_:
        for a,b2 in ((0,1),(1,2),(2,0)):
            e=tuple(sorted((F[t][a],F[t][b2]))); 
            if e in E: prs.append((E[e],t))
            else: E[e]=t
    prs=np.array(prs); G=coo_matrix((np.ones(len(prs)),(prs[:,0],prs[:,1])),shape=(len(F),len(F))); nc,lab=connected_components(G,directed=False); big=np.bincount(lab[fi_]).argmax(); isF=isF&(lab==big); print('  얼굴 한 장 면',int(isF.sum()))
    # 나머지는 xatlas가 편다
    Fr=F[~isF]; ur,iv=np.unique(Fr,return_inverse=True); at=xatlas.Atlas(); at.add_mesh((V[ur]*10).astype(np.float32),iv.reshape(-1,3).astype(np.uint32),VN[ur].astype(np.float32)); co=xatlas.ChartOptions(); co.max_iterations=3; co.normal_deviation_weight=.7; co.normal_seam_weight=.5; co.roundness_weight=.005; co.straightness_weight=2.; co.max_cost=o.get('mc',8.); po=xatlas.PackOptions(); po.texels_per_unit=100; at.generate(co,po); vm,ir,uv=at[0]; uv=uv*np.array([at.width,at.height])/1000.
    fs=o.get('fs',2.1); uf,ivf=np.unique(F[isF],return_inverse=True); allU=np.r_[fu[uf]*fs+5,uv]; allI=np.r_[ivf.reshape(-1,3),ir.astype(int)+len(uf)]; src=np.r_[uf,ur[vm]]; at=xatlas.Atlas(); at.add_uv_mesh(allU.astype(np.float32),allI.astype(np.uint32)); po=xatlas.PackOptions(); po.resolution=1024; po.padding=3; po.rotate_charts=False; po.bruteForce=False; co=xatlas.ChartOptions(); 
    try: po.rotate_charts_to_axis=False
    except Exception: pass
    at.generate(co,po); vm2,i2,uv2=at[0]; src=src[vm2]; S0=max(at.width,at.height); uv2=uv2*np.array([at.width,at.height])/S0; F2=i2.astype(int); nf=len(uf); fv=vm2<nf; print('  그림 자리',at.width,at.height,'조각',at.chart_count,'점',len(src))
    # 얼굴 좌표 → 그림 좌표(회전 없이 옮긴 것이라 두 점으로 구한다)
    A=np.c_[fu[uf][vm2[fv]],np.ones(fv.sum())]; Y=uv2[fv]; q=np.ones(len(A),bool)
    for _ in range(12): M=np.linalg.lstsq(A[q],Y[q],rcond=None)[0]; e_=np.abs(Y-A@M).max(1); q=e_<=max(np.median(e_[q])*2.5,1e-4)
    q=np.abs(Y-A@M).max(1)<1.5e-3; assert q.mean()>.6 and abs(M[0,1])<.05,('얼굴이 돌아갔다',q.mean(),M)
    # 굽기
    S=2048; V2=V[src]; N2=VN[src]; K2=isk[src]; f,b=raster(uv2,F2,S); m=f>=0; T=F2[f[m]]; w=b[m][:,:,None]; kk_=(K2[T]*w[:,:,0]).sum(1); lp=(V2[T]*w).sum(1); ln=nz((N2[T]*w).sum(1)); col=np.zeros((len(lp),3)); mr=np.zeros((len(lp),3)); wn=np.zeros((len(lp),3))
    for z in range(0,len(lp),400000):
        z_=slice(z,z+400000); dd,ii=tree.query(lp[z_],k=5,workers=2); cw=1/(dd**2+1e-7)*np.where((hn[ii]*ln[z_][:,None]).sum(-1)>.15,1,1e-3); cw=(cw/cw.sum(1,keepdims=True))[:,:,None]; col[z_]=(hc[ii]*cw).sum(1); mr[z_]=(hm[ii]*cw).sum(1); wn[z_]=nz((hN[ii]*cw).sum(1))
    if o.get('warm'): lu=col.mean(1); sat=(col.max(1)-col.min(1))/(col.max(1)+1e-3); g_=(sm(.5,.25,sat)*sm(.06,.14,lu)*(1-sm(.3,.5,mr[:,2])))[:,None]; col=col*(1-g_)+g_*lu[:,None]*np.array([1.32,.93,.75])
    if o.get('grey'): # 배경이 비쳐 희게 뜬 머리끝
        lu=col.mean(1); sat=(col.max(1)-col.min(1))/(col.max(1)+1e-3); g_=sm(.03,.12,lu)*sm(.32,.2,sat)*(1-sm(.3,.5,mr[:,2]))*(1-poly.contains_points(lp[:,:2])*(lp[:,2]>zc)); hair=np.array([.012,.011,.012]); col=col*(1-g_[:,None])+hair*(.7+lu[:,None]*.8)*g_[:,None]
    sk=skinmask(col**(1/2.2),mr[:,2])
    # 목 아래쪽은 몸의 살색에 맞춘다
    if len(nT)>9:
        r=np.random.default_rng(5); t=nT[r.integers(0,len(nT),30000)]; q=r.dirichlet([1,1,1],30000)[:,:,None]; bp=(Pb[t]*q).sum(1); buv=(Ub[t]*q).sum(1); bc_=bil(im,buv[:,0],buv[:,1])**2.2; tb=cKDTree(bp); hh=lp[:,1]-rim(lp); sg=np.maximum(sk,geo(lp)*1.); z_=np.where((hh<.04)&(lp[:,1]<chin)&(rr_(lp)<.2))[0]; tgt=np.zeros((len(lp),3),np.float32)+.2; tgt[z_]=bc_[tb.query(lp[z_],k=16,workers=2)[1]].mean(1) if len(z_) else 0; r_=(sk>.5)&(hh<.03)&(lp[:,1]<chin)
        if r_.sum()>200:
            pass
    gs=lambda c_:(lambda g:(g[:,0]>.12)&(g[:,1]>g[:,0]*.52)&(g[:,1]<g[:,0]*.86)&(g[:,2]>g[:,0]*.36)&(g[:,2]<g[:,0]*.8)|(g[:,0]>.7)&(g[:,1]>g[:,0]*.72)&(g[:,1]<g[:,0]*.985)&(g[:,2]>g[:,0]*.68)&(g[:,2]<g[:,0]*.97))(np.clip(c_,0,None)**(1/2.2))
    hh=lp[:,1]-rim(lp); z_=(sk>.5)&(kk_<.02)&(hh<.03)&(hh>.002)&(lp[:,1]<chin)&(rr_(lp)<.13)&gs(col); nw=np.median(col[z_],0) if z_.sum()>100 else np.median(col[(sk>.6)&gs(col)],0)*.8
    od=None
    if len(nT)>9:
        c_=bc_[gs(bc_)&(bc_[:,0]>o.get('od',0))]; od=np.median(c_,0) if len(c_)>500 else None
    cN=nw if od is None or o.get('own') else np.clip(od,nw*.72,nw*1.6) if not o.get('bare') else np.clip(od,nw*.45,nw*2.); print('  목 색 새 %s 옛 %s'%(nw.round(3),None if od is None else od.round(3)))
    fa=sm(.07,.015,hh)*sm(chin+.03,chin-.02,lp[:,1])*sk*(lp[:,2]<L3[152][2]+.015)*(kk_<.02); col=col*(1+(cN/nw-1)*fa[:,None]); q_=sm(.03,.004,hh)*np.maximum(sk*gs(col),0)*(lp[:,1]<chin)*(rr_(lp)<.13)*(kk_<.02); 
    if o.get('bare') and od is not None:
        g_=gs(tgt)|(tgt.max(1)>.02); lc=np.where(g_[:,None],tgt,cN); lc=cN*np.clip(lc/cN,*((1,1) if 'od' in o else (.6,1.5))); q_=np.maximum(q_,sm(.045,.012,hh)*sm(.0,.3,sk)*(lp[:,1]<chin)*(rr_(lp)<.13)*(kk_<.02)); col=col*(1-q_[:,None])+lc*q_[:,None]; wn=nz(wn*(1-q_[:,None])+ln*q_[:,None])
    else: col=col*(1-q_[:,None])+cN*q_[:,None]
    z_=kk_>.5; col[z_]=cN*(1-.10*sm(-.01,-.06,hh[z_]))[:,None]; wn[z_]=ln[z_]; sk[z_]=1; mr[z_]=[0,.6,0]
    ft,fb=frames(V2,uv2,F2); t_=ft[f[m]]; b_=fb[f[m]]; t_=t_-ln*(t_*ln).sum(1,keepdims=True); b_=-(b_-ln*(b_*ln).sum(1,keepdims=True)); sc=1/np.sqrt(np.maximum((t_*t_).sum(1),(b_*b_).sum(1))+1e-20)[:,None]; tn=np.zeros((len(ln),3),np.float32)
    for z in range(0,len(ln),500000):
        z_=slice(z,z+500000); M3=np.stack([t_[z_]*sc[z_],b_[z_]*sc[z_],ln[z_]],-1); det=np.abs(np.linalg.det(M3)); M3[det<.05]=np.eye(3); r_=np.linalg.solve(M3,wn[z_][:,:,None])[:,:,0]; r_[det<.05]=[0,0,1]; tn[z_]=r_
    tn[:,2]=np.maximum(tn[:,2],.25); tn=nz(tn)
    def put(v,s,bg):
        A=np.zeros((S,S,v.shape[1]),np.float32); A[m]=v; ix=ndi.distance_transform_edt(~m,return_distances=False,return_indices=True); A=A[ix[0],ix[1]]; q=S//s; return A.reshape(s,q,s,q,-1).mean((1,3))
    out=f'{R}/m/h_{k}'; TS=o.get('tex',1024); Image.fromarray((np.clip(put(col,TS,0),0,1)**(1/2.2)*255+.5).astype('u1')).save(out+'.webp',quality=86,method=6); n_=nz(put(tn,TS,0)); Image.fromarray(((n_*.5+.5)*255+.5).astype('u1')).save(out+'_n.webp',quality=74,method=6); mm=put(np.c_[sk,np.clip(mr[:,1],.05,1),mr[:,2]],TS//2,0); Image.fromarray((np.clip(mm,0,1)*255+.5).astype('u1')).save(out+'_m.webp',quality=80,method=6)
    # 뼈 무게: 머리 전부, 목 살만 목·몸 쪽으로 섞는다
    vsk=np.zeros(len(V2)); px=np.clip((uv2*S).astype(int),0,S-1); SK=np.zeros((S,S),np.float32); SK[m]=sk; SK=ndi.uniform_filter(SK,9)/np.maximum(ndi.uniform_filter(m.astype(np.float32),9),1e-3); vsk=SK[px[:,1],px[:,0]]
    wt=np.zeros((len(V2),17)); wt[:,4]=1; tb=cKDTree(Pb); nn=tb.query(V2)[1]; ow=np.zeros((len(V2),17)); 
    for q in range(4): np.add.at(ow,(np.arange(len(V2)),np.minimum(jx[nn][:,q],16)),wb[nn][:,q])
    t=(sm(.06,.004,V2[:,1]-rim(V2))*np.maximum(sm(.3,.6,vsk),geo(V2)*1.)*(V2[:,1]<chin+.01)*(rr_(V2)<.16))[:,None]; tgt=ow.copy(); tgt[:,3]+=.0; wt=wt*(1-t)+tgt*t; _,g1=np.unique(np.round(V2*20000).astype(int),axis=0,return_inverse=True); g1=g1.ravel(); acc_=np.zeros((g1.max()+1,17)); np.add.at(acc_,g1,wt); wt=acc_[g1]/np.bincount(g1)[g1][:,None]
    ix=np.argsort(-wt,1)[:,:4]; w4=np.take_along_axis(wt,ix,1); w4/=w4.sum(1,keepdims=True); q=np.round(w4*255).astype(int); q[:,0]+=255-q.sum(1)
    fade=np.full(len(V2),1.); z_=(np.maximum((vsk>.45)*1.,geo(V2)*1.)>.5)&(V2[:,1]<chin+.004)&(rr_(V2)<.17)&(K2<.5); fade[z_]=np.clip((V2[z_][:,1]-rim(V2[z_]))/.02,-1,1)
    # 눈: 그림 좌표에서의 자리(눈 깜빡임·눈빛에 쓴다)
    def uvf(i): v=L3[i]; return np.array([np.arctan2(v[0]-cx,v[2]-zc)*Rf,-(v[1]-cy),1])@M
    ey=[]
    for a,b2,t1,b1,ir_ in ((33,133,159,145,468),(362,263,386,374,473)):
        p0,p1,p2,p3=uvf(a),uvf(b2),uvf(t1),uvf(b1); c_=(p0+p1)/2; c_[1]=(p2[1]+p3[1])/2; ey.append([round(float(v),5) for v in (*c_,abs(p1[0]-p0[0])/2,abs(p3[1]-p2[1])/2,*uvf(ir_))])
    if o.get('eyes'): ey[1][2:4]=[1e-4,1e-4]
    # 몸 메시: 옛 머리 면을 뒤로 모으고 몇 개가 몸인지 적는다
    nr_=D64(jb['nr'],'i1').reshape(-1,4); jv=jx.copy(); Pb=Pb.copy(); h0_=Pb[:,1]-rim(Pb); r0_=rr_(Pb); z_=(r0_<rad_(Pb)+.016)&(r0_>.012)&(h0_>-.004)&(Pb[:,1]<chin+.03); k_=1-np.clip(sm(-.002,.014,h0_[z_])*.011/r0_[z_],0,.6); Pb[z_,0]=AX[0]+(Pb[z_,0]-AX[0])*k_; Pb[z_,2]=AX[1]+(Pb[z_,2]-AX[1])*k_; AT=[Pb.copy(),Ub.copy(),nr_[:,:3].astype(float),np.zeros((len(Pb),int(jx.max())+1))]
    for q_ in range(4): np.add.at(AT[3],(np.arange(len(Pb)),jx[:,q_]),wb[:,q_])
    cb=Pb[Ib].mean(1); hT=hwb[Ib].mean(1); ts=(tv[Ib].mean(1)>.3)|(o.get('bare',0)==1); ns=(rr_(cb)<rad_(cb)+np.where(ts,.035,.008))&(cb[:,1]<chin+.03)&(cb[:,1]>cut-.1); hv=Pb[:,1]-rim(Pb)-.03; newV=[];
    keepF=[]; dropF=[]; base=len(Pb); cache={}; ext=[[],[],[],[]]
    def mid(p_,q_):
        e_=(min(p_,q_),max(p_,q_))
        if e_ in cache: return cache[e_]
        t_=hv[p_]/(hv[p_]-hv[q_]); [ext[z].append(AT[z][p_]*(1-t_)+AT[z][q_]*t_) for z in range(4)]; cache[e_]=base+len(ext[0])-1; return cache[e_]
    for t_ in Ib[ns]:
        up=[z for z in t_ if hv[z]>0]
        if not up: keepF.append(t_); continue
        if len(up)==3: dropF.append(t_); continue
        r_=list(t_); 
        while not ((hv[r_[0]]>0)==(len(up)==1) and (hv[r_[1]]>0)==(hv[r_[2]]>0)): r_=r_[1:]+r_[:1]
        a_,b_,c_=r_; m1,m2=mid(a_,b_),mid(a_,c_); one=[(a_,m1,m2)]; two=[(m1,b_,c_),(m1,c_,m2)]; (dropF if len(up)==1 else keepF).extend(one); (keepF if len(up)==1 else dropF).extend(two)
    rest=~ns; cr=cb[rest]; hr=hT[rest]; HS=surf(V2,F2,120000,9); th_=cKDTree(HS); dn,inn_=th_.query(cr); 
    vf=nz(np.cross(V2[F2[:,1]]-V2[F2[:,0]],V2[F2[:,2]]-V2[F2[:,0]])); fcn=cKDTree(V2[F2].mean(1)); fi2=fcn.query(cr)[1]; inside=((cr-V2[F2].mean(1)[fi2])*vf[fi2]).sum(1)<0
    hi_=cr[:,1]>chin+.09; drop=(hr>.12)&hi_ | (hr>.3)&((dn<.016)|(inside&(dn<.12)))|((hr>.5)&(o.get('hair',0)==1))|((hr>.5)&(rr_(cr)<.075)&(cr[:,1]>chin-.01)); 
    # 떼고 남은 작은 조각도 치운다(머리 무게가 있는 것만)
    Kf=Ib[rest]; _,pid=np.unique(np.round(Pb*3000).astype(int),axis=0,return_inverse=True); pid=pid.ravel(); kk=np.where(~drop)[0]; Eg=np.r_[pid[Kf[kk][:,[0,1]]],pid[Kf[kk][:,[1,2]]]]; g_=coo_matrix((np.ones(len(Eg)),(Eg[:,0],Eg[:,1])),shape=(pid.max()+1,)*2); nc,lb=connected_components(g_,directed=False); fl=lb[pid[Kf[kk][:,0]]]; cnt=np.bincount(fl,minlength=nc); mh=np.bincount(fl,weights=hr[kk],minlength=nc)/np.maximum(cnt,1); sm_=(cnt[fl]<60)&(mh[fl]>.25); drop[kk[sm_]]=True
    if o.get('cutc'): # 어깨로 내려온 옛 머리카락·수염 덩어리를 통째로 떼어 낸다
        fy=Pb[Kf[kk]][:,:,1]; ylo=np.full(nc,9.); yhi=np.full(nc,-9.); np.minimum.at(ylo,fl,fy.min(1)); np.maximum.at(yhi,fl,fy.max(1)); lum=np.bincount(fl,weights=bil(im,Ub[Kf[kk][:,0]][:,0],Ub[Kf[kk][:,0]][:,1]).mean(1),minlength=nc)/np.maximum(cnt,1); bad=(cnt<o.get('cmax',600))&(yhi>cut+o.get('cy',.02))&(yhi-ylo>.07)&(lum<.33); drop[kk[bad[fl]]]=True; print('  떼어 낸 머리카락 덩어리',int((bad&(cnt>0)).sum()))
    keepF=np.array(keepF+list(Kf[~drop])); dropF=np.array(dropF+list(Kf[drop])); 
    # 멀리서 보이는 옛 머리: 목이 빈 몸은 살색 기둥으로 메운다(정밀 머리가 켜지면 함께 사라진다)
    if o.get('plug'):
        zf=np.where((tv>.6)&(Pb[:,1]>chin+.02)&(Pb[:,1]<chin+.09)&(np.abs(Pb[:,0]-AX[0])<.05)&(nr_[:,2]>40))[0]; cz=bil(im,Ub[zf][:,0],Ub[zf][:,1]).sum(1); uz=Ub[zf[np.argsort(cz)[int(len(cz)*.45)]]]; b0=len(Pb)+len(ext[0]); NQ=14; hd_=np.zeros(AT[3].shape[1]); hd_[3]=1; hw_=np.zeros(AT[3].shape[1]); hw_[4]=1; y1=chin+.025; y0=cut-.07
        for yy,ww in ((y1,hw_),((y0+y1)/2,hd_),(y0,hd_)):
            for q_ in range(NQ): a_=2*np.pi*q_/NQ; ext[0].append(np.array([AX[0]+np.sin(a_)*.042,yy,AX[1]+np.cos(a_)*.046+(yy-y1)*-.1])); ext[1].append(uz); ext[2].append(np.array([np.sin(a_),0,np.cos(a_)])); ext[3].append(ww)
        dropF=np.r_[dropF,np.array([t_ for r_ in range(2) for q_ in range(NQ) for t_ in ((b0+r_*NQ+q_,b0+(r_+1)*NQ+q_,b0+r_*NQ+(q_+1)%NQ),(b0+r_*NQ+(q_+1)%NQ,b0+(r_+1)*NQ+q_,b0+(r_+1)*NQ+(q_+1)%NQ))])]
    if 1:
        E_=lambda q_:(np.array(ext[q_]) if ext[q_] else np.zeros((0,AT[q_].shape[1]))); PP=np.r_[AT[0],E_(0)]; UU=np.r_[AT[1],E_(1)]; NN=nz(np.r_[AT[2],E_(2)]); WW=np.r_[AT[3],E_(3)]; ix_=np.argsort(-WW,1)[:,:4]; w4=np.take_along_axis(WW,ix_,1); w4/=w4.sum(1,keepdims=True); q_=np.round(w4*255).astype(int); q_[:,0]+=255-q_.sum(1); dim=len(D64(jb['p'],'<i2'))//jb['n']; pq=np.round(np.clip(PP/2.2,-1,1)*32767); pq=np.c_[pq,np.zeros(len(pq))] if dim==4 else pq
        jb.update(n=len(PP),p=B64(pq.astype('<i2')),uv=B64(np.round(UU*65535).astype('<u2')),nr=B64(np.round(np.c_[NN,np.zeros(len(NN))]*127).astype('i1')),j=B64(ix_.astype('u1')),w=B64(q_.astype('u1')))
    q_=PP[:len(PP)]; h_=q_[:,1]-rim(q_); r_=rr_(q_); kn=(sm(.012,.026,h_) if o.get('bare') else sm(-.03,-.004,h_))*sm(.055,.035,r_-rad_(q_))*(q_[:,1]<chin+.06); kn=kn*sm(.2,.55,skinmask(bil(im,UU[:,0],UU[:,1]),np.zeros(len(UU)))) if o.get('kc') else kn; jb['kn']=B64(np.round(kn*255).astype('u1')); I2=np.r_[keepF,dropF]; assert I2.max()<65535; jb['i']=B64(I2.astype('<u2')); jb['t']=len(I2); jb['hb']=int(len(keepF)*3); json.dump(jb,open(f'{R}/m/{k}.json','w'),separators=(',',':')); print('  몸에서 뗀 면',len(dropF),'남긴 면',len(keepF))
    e=dict(n=len(V2),t=len(F2),p=B64(np.round(np.clip(np.c_[V2,np.zeros(len(V2))]/2.2,-1,1)*32767).astype('<i2')),nr=B64(np.round(np.c_[N2,np.zeros(len(N2))]*32767).astype('<i2')),uv=B64(np.round(np.clip(uv2,0,1)*65535).astype('<u2')),j=B64(ix.astype('u1')),w=B64(q.astype('u1')),i=B64(F2.astype('<u2')),f=B64(np.round((fade*.5+.5)*255).astype('u1')),eye=ey,ex=[round(float(v),4) for v in (*L3[152],*L3[1])])
    json.dump(e,open(out+'.json','w'),separators=(',',':')); print('  →',[f'{os.path.getsize(out+z)//1024}K' for z in ('.json','.webp','_n.webp','_m.webp')],'눈',ey,flush=True)
if __name__=='__main__':
    for k in (sys.argv[1:] or [k for k in OPT if k!='solA']): make(k)
