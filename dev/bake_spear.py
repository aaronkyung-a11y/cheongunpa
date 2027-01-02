# 창병의 자세를 다시 굽는다: 왼팔이 몸통에 묻히지 않고 두 손으로 창을 쥔다. 점의 차례는 그대로 두고 자리(p)와 법선(nr)만 바꾼다 → dev/tex/sol.json, 이어서 dev/pack.py
# bake_spear.py '{"gx":…}' [저장]
import sys,json,base64,shutil,os,numpy as np; sys.path.insert(0,'/home/claude/cgp/test')
from h import *
from scipy.spatial import cKDTree
OLD=dict(wy=-3,wp=-3,gx=-.17,gy=-.3,gz=.1,lm=1,tw=-26,ln=6); NEW=dict(OLD,wy=8,wp=4,gx=-.15,gy=-.17,gz=.02,sl=.42,tw=-44,hw=34,ln=7,flz=.2,frz=-.2,frp=10,hy=-.03); NEW.update(json.loads(sys.argv[1]) if len(sys.argv)>1 else {})
shutil.copy(R+'/assets/m04/solA.json',R+'/m/solA.json')
t=T(400,300); t.pg.wait_for_function('window.__cgp===1',timeout=60000)
JS=r'''async(PP)=>{ await loadModel('solA'); const enc=(a)=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s);}; const out=[];
 for(const Q of PP){ const L={id:'spear',cn:'兵',model:'solA',wp:'s_spear',style:'pole',h:1,build:1,armor:{trim:'#6a5a34'},tint:'#fff'}; const R=new Rig(L); R.P.set(mkPose({hx:0,hy:0,hz:0,flx:.11,flz:.03,frx:-.11,frz:-.03,fly:0,fry:0,flp:0,frp:0,hp:0,hw:0,spin:0,pit:0,yy:0,...Q},new Float32Array(NP))); for(let i=0;i<90;i++)R.solve(.016);
  const M=R.B.map((b,i)=>new M4().multiplyMatrices(b.matrixWorld,R.sk.boneInverses[i])); const pos=[],nor=[],uv=[],P=MD.solA.geo.attributes.position,N=MD.solA.geo.attributes.normal,SI=MD.solA.geo.attributes.skinIndex,SW_=MD.solA.geo.attributes.skinWeight,U=MD.solA.geo.attributes.uv,v=new V3(),n=new V3(),q=new V3(),qn=new V3();
  for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i);n.set(N.getX(i),N.getY(i),N.getZ(i)); q.set(0,0,0);qn.set(0,0,0); for(let c=0;c<4;c++){ const b=SI.getComponent(i,c),wt=SW_.getComponent(i,c); if(!wt)continue; q.addScaledVector(_a.copy(v).applyMatrix4(M[b]),wt); qn.addScaledVector(_b.copy(n).transformDirection(M[b]),wt); } qn.normalize(); pos.push(q.x,q.y,q.z);nor.push(qn.x,qn.y,qn.z);uv.push(U.getX(i),U.getY(i)); }
  const p=b=>new V3().setFromMatrixPosition(R.B[BN[b]].matrixWorld).toArray().map(x=>+x.toFixed(3)); out.push({p:enc(new Float32Array(pos)),nr:enc(new Float32Array(nor)),uv:enc(new Float32Array(uv)),hm:R.B[BN.head].matrixWorld.toArray(),wm:R.B[BN.wpR].matrixWorld.toArray(),hL:p('haL'),hR:p('haR'),sL:p('uaL'),eL:p('faL')}); }
 return JSON.stringify(out); }'''
try: o=json.loads(t.ev(JS,[OLD,NEW]))
finally: os.remove(R+'/m/solA.json')
t.end(); f=R+'/dist/dev/tex/sol.json'; bk=R+'/assets/m04/sol_033.json'; os.path.exists(bk) or shutil.copy(f,bk); j=json.load(open(f)); S=json.load(open(bk))['spear']; d=lambda s,k:np.frombuffer(base64.b64decode(s),k)
p0=d(S['p'],'<i2').reshape(-1,3)/32767*4; n0=d(S['nr'],'i1').reshape(-1,3)/127; U=d(S['uv'],'<u2').reshape(-1,2)/65535; W=d(S['T'],'u1').reshape(-1,3)[:,0]>128; HD=(U[:,0]>.5)&~W; BD=~HD&~W
F=lambda k,q:d(o[k][q],'<f4'); b0=F(0,'p').reshape(-1,3); b1=F(1,'p').reshape(-1,3); m0=F(0,'nr').reshape(-1,3); n1=F(1,'nr').reshape(-1,3); uv=F(0,'uv').reshape(-1,2); uv=uv/(1 if uv.max()<=1.5 else 65535)
uv=uv*[.5,1]; KT=cKDTree(np.c_[uv*4,b0*.3]); dd,ii=KT.query(np.c_[U*4,p0*.3]); i=0
for k in np.where(BD)[0]: # 점의 차례가 옛 몸과 같으므로 그림 자리가 같은 점을 차례로 잇는다
    q_=i
    while q_<len(uv) and np.abs(uv[q_]-U[k]).max()>2e-4: q_+=1
    if q_<len(uv): ii[k]=q_; i=q_+1
dd=np.linalg.norm(b0[ii]-p0,axis=1)
print('몸 맞춤',np.median(dd[BD]).round(4),'어긋난 점',int((dd[BD]>.03).sum()),dd[BD].max().round(4),'왼어깨',o[1]['sL'],'왼팔꿈치',o[1]['eL'],'왼손',o[1]['hL'],'오른손',o[1]['hR'])
X=lambda k:np.array(o[1][k]).reshape(4,4).T@np.linalg.inv(np.array(o[0][k]).reshape(4,4).T); H=X('hm'); G=X('wm'); q=p0.copy(); qn=n0.copy(); q[BD]=b1[ii][BD]; qn[BD]=n1[ii][BD]; q[HD]=(p0@H[:3,:3].T+H[:3,3])[HD]; qn[HD]=(n0@H[:3,:3].T)[HD]; q[W]=(p0@G[:3,:3].T+G[:3,3])[W]; qn[W]=(n0@G[:3,:3].T)[W]; qn/=np.linalg.norm(qn,axis=1,keepdims=True)+1e-9
Z=j['spear']; Z['p']=base64.b64encode(np.round(np.clip(q/4,-1,1)*32767).astype('<i2').tobytes()).decode(); Z['nr']=base64.b64encode(np.round(np.clip(qn,-1,1)*127).astype('i1').tobytes()).decode()
# 얼굴 좌표축(F)과 미는 자세의 머리 옮김(H)도 새 머리 자리에 맞춘다
f0=np.array(S['F']); A=f0[:9].reshape(3,3)@H[:3,:3].T; O=H[:3,:3]@f0[9:]+H[:3,3]; Z['F']=[round(float(v),4) for v in (*A.flatten(),*O)]
if 'H' in S: h0=np.array(S['H']).reshape(4,4).T; Z['H']=[round(float(v),5) for v in (h0@np.linalg.inv(H)).T.flatten()]
json.dump(j,open(f,'w'),separators=(',',':')); print(os.path.getsize(f)//1024,'KB')
