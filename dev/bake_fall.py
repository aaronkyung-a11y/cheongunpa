# 병사가 맞고·날고·눕고·일어나는 몸짓: 점마다 뼈 무게(bj·bw)와, 몸짓마다 뼈가 움직인 만큼(ps)을 dev/tex/sol.json 에 적는다. 이어서 dev/pack.py
# 몸짓 차례: 0 충차 밀기, 1·2 날아감, 3·4 하늘 보고 누움, 5·6 엎드림, 7 일어서는 중, 8 맞고 비틀거림
import sys,json,base64,shutil,os,numpy as np; sys.path.insert(0,'/home/claude/cgp/test')
from h import *
from scipy.spatial import cKDTree
f=R+'/dist/dev/tex/sol.json'; j=json.load(open(f)); d=lambda s,k:np.frombuffer(base64.b64decode(s),k); e=lambda a:base64.b64encode(a.tobytes()).decode()
for m in ('solA','solB'): shutil.copy(f'{R}/assets/m04/{m}.json',f'{R}/m/{m}.json')
t=T(400,300); t.pg.wait_for_function('window.__cgp===1',timeout=60000)
JS=r'''async(seed)=>{ let sd=seed;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647}; await loadModel('solA');await loadModel('solB'); const enc=a=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s);};
 const B0={hx:0,hy:0,hz:0,flx:.11,flz:.03,frx:-.11,frz:-.03,fly:0,fry:0,flp:0,frp:0,hp:0,hw:0,spin:0,pit:0,yy:0,rl:0,ln:0,tw:0,lm:0,sl:0};
 const KD={ spear:{model:'solA',wp:'s_spear',P:{wy:8,wp:4,gx:-.15,gy:-.17,gz:.02,sl:.42,lm:1,tw:-44,hw:34,ln:7,flz:.2,frz:-.2,frp:10,hy:-.03}},
  sword:{model:'solA',wp:'s_sword',wp2:'s_shield',P:{wy:-12,wp:52,gx:-.27,gy:-.2,gz:.3,ly:0,lp:90,lx:.16,lv:-.2,lz:.36,tw:-8,ln:5}},
  archer:{model:'solA',wp:'s_arrow',wp2:'s_bow',P:{wy:6,wp:3,gx:-.14,gy:.06,gz:.12,ly:0,lp:90,lx:.05,lv:.05,lz:.52,tw:-44,ln:0,hw:36}},
  heavy:{model:'solB',wp:'s_mace',P:{wy:-14,wp:48,gx:-.2,gy:-.24,gz:.26,lm:1,tw:-14,ln:7}} };
 const TWO=k=>k==='sword'||k==='archer', PO=k=>{ const w2=TWO(k); return {
  0:{wy:0,wp:84,gx:-.2,gy:-.12,gz:.5,ly:0,lp:84,lx:.2,lv:-.12,lz:.5,tw:0,ln:20},
  1:{hy:-.02,ln:-24,tw:16,hp:-16,rl:4,wy:-96,wp:30,gx:-.5,gy:.2,gz:.14,lx:.5,lv:.26,lz:.1,ly:96,lp:30,flx:.17,flz:.34,fly:.24,flp:24,frx:-.19,frz:-.16,fry:.16,frp:44},
  2:{hy:-.06,ln:26,tw:-16,hp:20,rl:-5,wy:-60,wp:8,gx:-.46,gy:-.1,gz:.3,lx:.42,lv:-.02,lz:.38,ly:60,lp:10,flx:.16,flz:-.1,fly:.2,flp:46,frx:-.2,frz:.4,fry:.3,frp:14},
  7:{hy:-.44,hz:-.04,ln:34,tw:-14,hp:-6,wy:-64,wp:w2?-10:-4,gx:-.38,gy:-.34,gz:.2,lx:.3,lv:-.5,lz:.3,ly:w2?40:70,lp:w2?40:-20,flx:.16,flz:.3,frx:-.15,frz:-.34,fry:.03,frp:56},
  8:{hy:-.1,hz:-.05,ln:-19,rl:5,tw:k==='spear'||k==='archer'?-22:22,hp:-15,hw:8,wy:-70,wp:k==='spear'?6:30,gx:-.44,gy:-.06,gz:.12,lx:.42,lv:.02,lz:.22,ly:50,lp:w2?50:-10,flx:.16,flz:.26,fly:.04,flp:-12,frx:-.19,frz:-.32,frp:16} }; };
 const LY={3:{lie:'up',va:0,sh:[-1.2,.4,.2],hip:[-.2,.1,0]},4:{lie:'up',va:1,sh:[-1.1,.3,-.3],hip:[-.3,.1,0]},5:{lie:'dn',va:0,sh:[1.3,.1,.2],hip:[.4,0,0]},6:{lie:'dn',va:2,sh:[1.2,.1,-.2],hip:[.4,0,0]}};
 const out={}; const W0=W.h,C0=W.cols; W.h=()=>0; W.cols=[];
 for(const k in KD){ const K_=KD[k],mk=Q=>{ const L={id:k==='heavy'?'heavy':'spear',cn:'兵',model:K_.model,wp:K_.wp,wp2:K_.wp2,style:K_.wp2?'dual':'pole',h:1,build:1,armor:{trim:'#6a5a34'},tint:'#fff'},r=new Rig(L); r.P.set(mkPose({...B0,...Q},new Float32Array(NP))); for(let i=0;i<90;i++)r.solve(.016); return r; };
  const r0=mk(K_.P),inv=r0.B.map(b=>b.matrixWorld.clone().invert()),q=new V3(),v=new V3(),n=new V3(); const pos=[],uv=[],nor=[],ji=[],jw=[]; const M=r0.B.map((b,i)=>new M4().multiplyMatrices(b.matrixWorld,r0.sk.boneInverses[i]));
  for(const g of [MD[K_.model].geo,r0.geo]){ const P=g.attributes.position,N=g.attributes.normal,SI=g.attributes.skinIndex,SW_=g.attributes.skinWeight,U=g.attributes.uv; if(g===r0.geo)pos.nb=pos.length/3; for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i);q.set(0,0,0);n.set(0,0,0);for(let c=0;c<4;c++){const b=SI.getComponent(i,c),w=SW_.getComponent(i,c);ji.push(b);jw.push(w);if(w){q.addScaledVector(_a.copy(v).applyMatrix4(M[b]),w);n.addScaledVector(_b.set(N.getX(i),N.getY(i),N.getZ(i)).transformDirection(M[b]),w)}} pos.push(q.x,q.y,q.z);nor.push(n.x,n.y,n.z);uv.push(U.getX(i),U.getY(i)); } }
  const ps=[]; const PP=PO(k); for(let i=0;i<9;i++){ let r,T=new M4(); if(PP[i]){ r=mk(PP[i]); if(i===1||i===2){ T.makeTranslation(0,0,0);} }
    else { r=mk({hy:-.1,ln:LY[i].lie==='up'?-18:22,tw:20,hp:0,wy:-80,wp:10,gx:-.46,gy:-.06,gz:.12,lx:.42,lv:0,lz:.2,ly:70,lp:10,flx:.16,flz:.24,frx:-.19,frz:-.3,frp:16}); const o={tone:.1,hold:.12,g0:.06,leg:[0,0,0],...LY[i]}; const Lm=new Limp(r,o); r.rd=Lm; for(let t=0;t<200;t++)Lm.tick(1/60); const up=LY[i].lie==='up'; Lm.frame(); const H=Lm.hm,U=new V3().subVectors(Lm.sm,Lm.hm); U.y=0;U.normalize(); const F=U.clone().multiplyScalar(up?-1:1),X=new V3(F.z,0,-F.x);
      // 세계 → 병사 틀: 누운 몸이 서 있는 몸의 자리로 돌아오게(땅은 z=∓.16)
      const s=up?-1:1, Y=F.clone().multiplyScalar(s), Zv=new V3(0,-s,0); T.set(X.x,X.y,X.z,-X.dot(H)+0, Y.x,Y.y,Y.z,.92-Y.dot(H), Zv.x,Zv.y,Zv.z,s*.16, 0,0,0,1); T.elements[14]=s*.16; }
    for(let b=0;b<NB;b++){ const D=new M4().multiplyMatrices(T,new M4().multiplyMatrices(r.B[b].matrixWorld,inv[b])).elements; ps.push(D[0],D[4],D[8],D[12],D[1],D[5],D[9],D[13],D[2],D[6],D[10],D[14]); } }
  out[k]={nb:pos.nb,pos:enc(new Float32Array(pos)),uv:enc(new Float32Array(uv)),nor:enc(new Float32Array(nor)),ji:enc(new Uint8Array(ji)),jw:enc(new Float32Array(jw)),ps:enc(new Float32Array(ps)),hR:new V3().setFromMatrixPosition(mk(PP[0]).B[BN.haR].matrixWorld).toArray()}; }
 W.h=W0;W.cols=C0; return JSON.stringify(out); }'''
try: o=json.loads(t.ev(JS,int(sys.argv[1]) if len(sys.argv)>1 else 7))
finally:
    for m in ('solA','solB'): os.remove(f'{R}/m/{m}.json')
t.end()
HEAD=4
for k,v in o.items():
    S=j[k]; p=d(S['p'],'<i2').reshape(-1,3)/32767*4; U=d(S['uv'],'<u2').reshape(-1,2)/65535; W=d(S['T'],'u1').reshape(-1,3)[:,0]>128; n=len(p); q=d(v['pos'],'<f4').reshape(-1,3); uv=d(v['uv'],'<f4').reshape(-1,2).astype(float); nb=v['nb']; ji=d(v['ji'],'u1').reshape(-1,4); jw=d(v['jw'],'<f4').reshape(-1,4)
    uv[:nb]/=(1 if uv[:nb].max()<=1.5 else 65535); A=S['m']=='solA'; HD=A&(U[:,0]>.5)&~W if A else np.zeros(n,bool)
    if A: uv[:nb]*=[.5,1]
    src=np.full(n,-1); i=0
    for a in np.where(~HD&~W)[0]:
        c=i
        while c<nb and np.abs(uv[c]-U[a]).max()>2e-4: c+=1
        if c<nb: src[a]=c; i=c+1
    bad=(src<0)&~HD&~W
    if bad.any(): K=cKDTree(np.c_[uv[:nb]*4,q[:nb]*.3]); src[bad]=K.query(np.c_[U[bad]*4,p[bad]*.3])[1]
    w=np.where(W)[0]; nw=len(q)-nb; same=len(w)==nw
    if same: src[w]=nb+np.arange(nw)
    else: src[w]=nb+cKDTree(q[nb:]).query(p[w])[1]
    BJ=np.zeros((n,4),'u1'); BW=np.zeros((n,4)); ok=src>=0; BJ[ok]=ji[src[ok]]; BW[ok]=jw[src[ok]]; BJ[HD]=[HEAD,0,0,0]; BW[HD]=[1,0,0,0]; BW/=BW.sum(1,keepdims=True)+1e-9
    dd=np.linalg.norm(q[src[ok]]-p[ok],axis=1); print(k,'점',n,'차례로 못 이은 점',int(bad.sum()),'무기 차례',same,'기본 자세와 어긋난 점',int((dd>.03).sum()),dd.max().round(3))
    for b in range(21):
        mm=ok&(BJ[:,0]==b); 
        if mm.any():
            x=np.linalg.norm(q[src[mm]]-p[mm],axis=1); 
            if x.max()>.03: print('   뼈',b,int((x>.03).sum()),x.max().round(3))
    if k=='heavy': # 왼손이 자루에서 떨어져 있던 것을 지금 뼈대의 자세로 맞춘다
        N=d(v['nor'],'<f4').reshape(-1,3); N=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9); S['p']=e(np.round(np.clip(q[src]/4,-1,1)*32767).astype('<i2')); S['nr']=e(np.round(N[src]*127).astype('i1'))
    S['bj']=e(BJ); S['bw']=e(np.round(BW*255).astype('u1')); P=d(v['ps'],'<f4').reshape(9,21,3,4).copy()
    P[0,19:]=0; P[0,19:,:,3]=v['hR'] # 밀 때는 무기를 손안에 감춘다
    # 누운 뒤의 무기는 손 곁 땅바닥에 납작하게 놓는다
    rest=d(S['p'],'<i2').reshape(-1,3)/32767*4
    def lay(b,pose,hand,shape):
        m=W&(BJ[:,0]==b)
        if not m.any(): return
        g=rest[m]; c=g.mean(0); ev,V=np.linalg.eigh(np.cov((g-c).T)); ax,nm=V[:,2],V[:,0]; up=1. if pose<5 else -1.; gz=-.16*up
        if shape=='disc': ax,nm=V[:,2],V[:,0]
        hp=P[pose,hand]@np.r_[rest[(BJ[:,0]==hand)&~W].mean(0),1]; rh=rest[(BJ[:,0]==hand)&~W].mean(0); sd=-1. if hp[0]<0 else 1.
        tv=(g-rh)@ax; ax=ax*(1 if tv.max()>-tv.min() else -1) # 날이 있는 쪽
        an=np.radians({3:16,4:38,5:-22,6:30}[pose])*(1 if shape!='disc' else 0)*sd; t_=np.array([np.sin(an),np.cos(an),0]); z_=np.array([0,0,up]); nm=nm-ax*(nm@ax); nm/=np.linalg.norm(nm)
        if shape=='disc': nm=nm*np.sign(nm[2])
        A=np.array([ax,nm,np.cross(ax,nm)]).T; B=np.array([t_,z_,np.cross(t_,z_)]).T; Rt=B@A.T; h=(g-c)@Rt.T; lo=(h[:,2]*up).min()
        if shape=='disc': ctr=np.array([hp[0]+sd*.2,hp[1],0])
        elif shape=='bow': ctr=np.array([hp[0]+sd*.12,hp[1],0])
        else: gp=c+ax*((rh-c)@ax); ctr=np.array([hp[0]+sd*.05,hp[1],0])-Rt@(gp-c)*[1,1,0]
        ctr[2]=gz-lo*up+.012*up; P[pose,b,:,:3]=Rt; P[pose,b,:,3]=ctr-Rt@c
    for pose in (3,4,5,6): lay(19,pose,10,'rod'); lay(20,pose,7,'disc' if k=='sword' else 'bow')
    S['ps']=e(P.astype('<f4'));
    for z in ('q','qn','H'): S.pop(z,None)
if '-n' not in sys.argv: json.dump(j,open(f,'w'),separators=(',',':')); print(os.path.getsize(f)//1024,'KB')
