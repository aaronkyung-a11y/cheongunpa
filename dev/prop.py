# 소품: GLB → m/prop.json(메시 모음) + m/p_이름.webp. 바닥을 y=0에, 긴 쪽을 x축에 맞춘다
import sys,json,io,base64,os,numpy as np; sys.path.insert(0,'/home/claude/cgp/test')
from glb import read,acc
from PIL import Image
# 이름: (높이 또는 길이 기준, 크기[m], 그림 크기, 돌림각)
D=dict(tent=('w',5.4,1024),palisade=('w',4.3,1024),brazier=('h',1.15,512),gate=('w',17,1024),drum=('h',2.7,1024),cart=('w',3.4,1024),rock=('w',2.6,512),cheval=('w',3.6,512),rack=('h',2.5,1024),tree=('h',6.2,512),tower=('h',7.4,1024),wall=('w',9,1024))
TRI=dict(tent=2600,palisade=1500,brazier=1000,gate=8000,drum=2400,cart=2800,rock=700,cheval=1000,rack=2800,tree=1800,tower=3200,wall=1500)
import subprocess
def simp(P,U,N,I,t):
    # 같은 자리 점을 합친 뒤 줄인다
    json.dump(dict(p=P.flatten().tolist(),i=I.tolist(),u=U.flatten().tolist(),n=N.flatten().tolist()),open('/tmp/pp.json','w'))
    open('/home/claude/cgp/simpp.mjs','w').write('''import fs from 'fs';import {MeshoptSimplifier as M} from 'meshoptimizer';await M.ready;const h=JSON.parse(fs.readFileSync('/tmp/pp.json'));const p=new Float32Array(h.p),i=new Uint32Array(h.i),n=p.length/3,a=new Float32Array(n*5);for(let k=0;k<n;k++){a[k*5]=h.u[k*2];a[k*5+1]=h.u[k*2+1];a[k*5+2]=h.n[k*3];a[k*5+3]=h.n[k*3+1];a[k*5+4]=h.n[k*3+2];}const [r,e]=M.simplifyWithAttributes(i,p,3,a,5,[1.2,1.2,.12,.12,.12],null,+process.argv[2]*3,.12,['Prune']);console.error(process.argv[2],r.length/3,e);fs.writeFileSync('/tmp/ps.json',JSON.stringify([...r]));''')
    subprocess.run(['node','simpp.mjs',str(t)],check=True,cwd='/home/claude/cgp'); r=np.array(json.load(open('/tmp/ps.json'))); u,x=np.unique(r,return_inverse=True); return P[u],U[u],N[u],x
e=lambda a:base64.b64encode(a.tobytes()).decode(); out={}
for k,(ax,sz,tx) in D.items():
    f=f'/home/claude/cgp/assets/prop/{k}.glb'
    if not os.path.exists(f): print('없음',k); continue
    j,b=read(f); p=j['meshes'][0]['primitives'][0]; A=p['attributes']; P=acc(j,b,A['POSITION']).astype(float); N=acc(j,b,A['NORMAL']).astype(float); U=acc(j,b,A['TEXCOORD_0']).astype(float); I=acc(j,b,p['indices']).flatten().astype(int)
    P=np.c_[P[:,2],P[:,1],-P[:,0]]; N=np.c_[N[:,2],N[:,1],-N[:,0]] # 원래 z가 가로 → x로
    if k=='tent': P[:,[0,2]]*=-1; N[:,[0,2]]*=-1 # 문이 앞(+z)
    P,U,N,I=simp(P,U,N,I,TRI[k])
    s=sz/(np.ptp(P[:,0]) if ax=='w' else np.ptp(P[:,1])); P*=s; P[:,1]-=P[:,1].min(); P[:,0]-=(P[:,0].max()+P[:,0].min())/2; P[:,2]-=(P[:,2].max()+P[:,2].min())/2; R=float(np.abs(P).max())
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    out[k]=dict(n=len(P),t=len(I)//3,R=round(R,4),b=[round(float(v),2) for v in np.r_[P.min(0),P.max(0)]],p=e(np.round(P/R*32767).astype('<i2')),nr=e(np.round(np.c_[N,np.zeros(len(N))]*127).astype('i1')),uv=e(np.round(np.clip(U,0,1)*65535).astype('<u2')),i=e(I.astype('<u2')))
    m=j['materials'][0]; t=m['pbrMetallicRoughness'].get('baseColorTexture'); i=j['images'][j['textures'][t['index']]['source']]; v=j['bufferViews'][i['bufferView']]; o=v.get('byteOffset',0); im=Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGB'); im.resize((tx,tx),Image.LANCZOS).save(f'/home/claude/cgp/m/p_{k}.webp',quality=80,method=6); print(k,len(P),len(I)//3,out[k]['b'],im.size,os.path.getsize(f'/home/claude/cgp/m/p_{k}.webp')//1024,'K')
json.dump(out,open('/home/claude/cgp/m/prop.json','w'),separators=(',',':')); print(os.path.getsize('/home/claude/cgp/m/prop.json')//1024,'K')
