# 군마: GLB → m/horse.json(정밀·가벼운 두 벌) + 그림. 다리·목·꼬리 무게는 자리로 직접 매긴다
import sys,json,io,base64,subprocess,os,numpy as np; sys.path.insert(0,'/home/claude/cgp/test')
from glb import read,acc
from PIL import Image
j,b=read('assets/glb/horse.glb'); p=j['meshes'][0]['primitives'][0]; A=p['attributes']; P=acc(j,b,A['POSITION']).astype(float); N=acc(j,b,A['NORMAL']).astype(float); U=acc(j,b,A['TEXCOORD_0']).astype(float); I=acc(j,b,p['indices']).flatten().astype(int)
key=np.round(np.c_[P*4000,U*4000]).astype(int); _,f,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.flatten(); I=inv[I]; P=P[f]; U=U[f]; T=I.reshape(-1,3); T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
# 위치가 같은 점끼리 법선을 고르게
fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); _,pi=np.unique(np.round(P*4000).astype(int),axis=0,return_inverse=True); pi=pi.flatten(); nn=np.zeros((pi.max()+1,3)); 
for k in range(3): np.add.at(nn,pi[T[:,k]],fn)
N=nn[pi]; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12; print('점',len(P),'면',len(T))
S=1.32; y0=P[:,1].min(); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); rx,ry,rz=P[:,0],P[:,1]-y0,P[:,2]; ax=np.abs(rx)
tail=sm(-.69,-.75,rz)*sm(.15,.1,ax)
fore=sm(.14,.22,rz)*sm(.72,.5,ry)*(1-sm(.42,.5,rz)*sm(.5,.62,ry)); hind=sm(-.32,-.44,rz)*sm(.84,.54,ry)*(1-tail); neck=sm(0,.36,(rz-.24)+(ry-1.12))*sm(.18,.3,rz)
hA=np.zeros((len(P),4)); hB=np.zeros((len(P),4)); 
def put(m,py,pz,ph,wu,ky,kz,wl,kind): hA[m]=np.c_[np.full(m.sum(),py),np.full(m.sum(),pz),ph[m] if hasattr(ph,'__len__') else np.full(m.sum(),ph),wu[m]]; hB[m]=np.c_[np.full(m.sum(),ky),np.full(m.sum(),kz),wl[m],np.full(m.sum(),kind)]
L=rx>0; z=np.zeros(len(P))
m=(fore>.001)&(neck<.02)&(tail<.02); put(m,.74*S,.31*S,np.where(L,2.7,3.35),fore,.36*S,.30*S,sm(.42,.31,ry),1)
m=(hind>.001)&(tail<.02)&(fore<.001); put(m,.80*S,-.52*S,np.where(L,0.,.62),hind,.40*S,-.64*S,sm(.46,.36,ry),0)
m=neck>.02; put(m,1.12*S,.26*S,0,neck,0,0,z,2)
m=tail>.02; put(m,1.08*S,-.70*S,0,tail,0,0,z,3)
ln=(ry-1.2)-(rz-.2)*.62; mane=neck*0+sm(-.09,-.03,ln)*sm(.18,.26,rz)*sm(.72,.6,rz); pt=np.clip(np.maximum.reduce([sm(.5,.3,ry)*(tail<.5)*((fore>0)|(hind>0)),mane,tail]),0,1)
V=np.c_[P[:,0],P[:,1]-y0,P[:,2]]*S
np.save('/tmp/hp.npy',V); json.dump(dict(p=V.flatten().tolist(),i=T.flatten().tolist(),u=U.flatten().tolist(),n=N.flatten().tolist()),open('/tmp/h.json','w'))
open('/home/claude/cgp/simp.mjs','w').write('''import fs from 'fs';import {MeshoptSimplifier as M} from 'meshoptimizer';await M.ready;const h=JSON.parse(fs.readFileSync('/tmp/h.json'));const p=new Float32Array(h.p),i=new Uint32Array(h.i),u=new Float32Array(h.u),nn=p.length/3,a=new Float32Array(nn*5);for(let k=0;k<nn;k++){a[k*5]=u[k*2];a[k*5+1]=u[k*2+1];a[k*5+2]=h.n[k*3];a[k*5+3]=h.n[k*3+1];a[k*5+4]=h.n[k*3+2];}const o=[];for(const t of process.argv.slice(2)){const [r,e]=M.simplifyWithAttributes(i,p,3,a,5,[.6,.6,.22,.22,.22],null,+t*3,.2);o.push([...r]);console.error(t,r.length/3,e);}fs.writeFileSync('/tmp/hs.json',JSON.stringify(o));''')
subprocess.run(['node','simp.mjs','11000','5600'],check=True); R=json.load(open('/tmp/hs.json')); e=lambda a:base64.b64encode(a.tobytes()).decode(); out={}
for k,ix in zip(('hi','lo'),R):
    ix=np.array(ix); u,nx=np.unique(ix,return_inverse=True); q=lambda a,s:e(np.round(np.clip(a/s,-1,1)*32767).astype('<i2')); out[k]=dict(n=len(u),t=len(ix)//3,p=q(V[u],4),nr=e(np.round(np.c_[N[u],np.zeros(len(u))]*127).astype('i1')),uv=e(np.round(np.clip(U[u],0,1)*65535).astype('<u2')),A=q(hA[u],4),B=q(hB[u],4),C=e(np.round(pt[u]*255).astype('u1')),i=e(nx.astype('<u2'))); print(k,len(u),len(ix)//3)
json.dump(out,open('m/horse.json','w'),separators=(',',':')); mt=j['materials'][0]; pb=mt['pbrMetallicRoughness']
def tex(t): i=j['images'][j['textures'][t['index']]['source']]; v=j['bufferViews'][i['bufferView']]; o=v.get('byteOffset',0); return Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGB')
tex(pb['baseColorTexture']).resize((1024,1024),Image.LANCZOS).save('m/horse.webp',quality=84,method=6); tex(mt['normalTexture']).resize((1024,1024),Image.LANCZOS).save('m/horse_n.webp',quality=78,method=6); tex(pb['metallicRoughnessTexture']).resize((512,512),Image.LANCZOS).save('m/horse_m.webp',quality=75,method=6); os.system('ls -la m/horse*')
