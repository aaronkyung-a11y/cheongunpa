# GLB(장수·병사) → 게임용 가벼운 JSON(메시) + WebP(그림)
import sys,os,json,base64,io,numpy as np
sys.path.insert(0,'/home/claude/cgp/test')
from glb import read,acc
from PIL import Image
BONES='hips spine chest neck head uaL faL haL uaR faR haR thL shL ftL thR shR ftR'.split(); BI={b:i for i,b in enumerate(BONES)}
MAP={'Hips':'hips','Spine02':'spine','Spine01':'chest','Spine':'chest','neck':'neck','Head':'head','head_end':'head','headfront':'head','LeftShoulder':'chest','RightShoulder':'chest','LeftArm':'uaL','LeftForeArm':'faL','LeftHand':'haL','RightArm':'uaR','RightForeArm':'faR','RightHand':'haR','LeftUpLeg':'thL','LeftLeg':'shL','LeftFoot':'ftL','LeftToeBase':'ftL','RightUpLeg':'thR','RightLeg':'shR','RightFoot':'ftR','RightToeBase':'ftR'}
def rot_between(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=a@b
    if c<-.9999: return np.diag([1,-1,-1.])
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
def load(path):
    j,b=read(path); p=j['meshes'][0]['primitives'][0]; A=p['attributes']; P=acc(j,b,A['POSITION']).astype(float); N=acc(j,b,A['NORMAL']).astype(float); U=acc(j,b,A['TEXCOORD_0']).astype(float); I=acc(j,b,p['indices']).reshape(-1,3).astype(int)
    s=j['skins'][0]; IB=acc(j,b,s['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); names=[j['nodes'][k]['name'] for k in s['joints']]; JP={n:np.linalg.inv(m)[:3,3] for n,m in zip(names,IB)}
    W=acc(j,b,A['WEIGHTS_0']).astype(float); JI=acc(j,b,A['JOINTS_0']).astype(int); full=np.zeros((len(P),len(BONES)))
    for k in range(4): np.add.at(full,(np.arange(len(P)),np.array([BI[MAP[names[x]]] for x in JI[:,k]])),W[:,k])
    im=[]; m=j['materials'][0]; 
    def tex(t): 
        if t is None: return None
        i=j['images'][j['textures'][t['index']]['source']]; v=j['bufferViews'][i['bufferView']]; o=v.get('byteOffset',0); return Image.open(io.BytesIO(b[o:o+v['byteLength']]))
    pb=m['pbrMetallicRoughness']; return P,N,U,I,full,JP,tex(pb.get('baseColorTexture')),tex(m.get('normalTexture')),tex(pb.get('metallicRoughnessTexture'))

def sm(a,b,x): x=np.clip((x-a)/(b-a),0,1); return x*x*(3-2*x)
def convert(path,key,out,tex=1024,curl=True,skirt=True,tw=.7):
    P,N,U,I,W,JP,c,nm,mr=load(path); J={k:np.array(v,float) for k,v in JP.items()}
    # 좌우 평균 치수
    L=lambda a,b:np.linalg.norm(J[a]-J[b]); av=lambda a:(np.abs(J['Left'+a][0]-J['Hips'][0])+np.abs(J['Right'+a][0]-J['Hips'][0]))/2
    avy=lambda a:(J['Left'+a][1]+J['Right'+a][1])/2; avz=lambda a:(J['Left'+a][2]+J['Right'+a][2])/2
    ch=J['Spine01']; d=dict(hy=J['Hips'][1],sp=J['Spine02'][1]-J['Hips'][1],ch=ch[1]-J['Spine02'][1],nk=J['neck'][1]-ch[1],hd=J['Head'][1]-J['neck'][1],sx=av('Arm'),sy=avy('Arm')-ch[1],sz=avz('Arm')-ch[2],ua=(L('LeftArm','LeftForeArm')+L('RightArm','RightForeArm'))/2,fa=(L('LeftForeArm','LeftHand')+L('RightForeArm','RightHand'))/2,lx=av('UpLeg'),ly=avy('UpLeg')-J['Hips'][1],th=(L('LeftUpLeg','LeftLeg')+L('RightUpLeg','RightLeg'))/2,sh=(L('LeftLeg','LeftFoot')+L('RightLeg','RightFoot'))/2,an=avy('Foot'),top=P[:,1].max(),hz=J['Head'][2]-J['Hips'][2],hcy=P[:,1].max()-J['Head'][1])
    ctr=np.abs(P[:,0]-J['Hips'][0])<.12; b1=ctr&(P[:,1]>ch[1]+.06)&(P[:,1]<ch[1]+.17); b2=(np.abs(P[:,0])<.2)&(P[:,1]>d['hy']-.12)&(P[:,1]<d['hy']+.05); d['bk']=-float(np.percentile(P[b1][:,2],2))+J['Hips'][2]; d['hb']=-float(np.percentile(P[b2][:,2],2))+J['Hips'][2]; b3=(P[:,1]>d['hy']-.4)&(P[:,1]<d['hy']-.25)&(np.abs(P[:,0])<.3); d['sb']=-float(np.percentile(P[b3][:,2],2))+J['Hips'][2]
    DN=np.array([0,-1,0.]); R={b:np.eye(3) for b in BONES}; piv={'hips':J['Hips'],'spine':J['Spine02'],'chest':ch,'neck':J['neck'],'head':J['Head']}
    for s,S in (('L','Left'),('R','Right')):
        sg=1 if s=='L' else -1; piv.update({'ua'+s:J[S+'Arm'],'fa'+s:J[S+'ForeArm'],'ha'+s:J[S+'Hand'],'th'+s:J[S+'UpLeg'],'sh'+s:J[S+'Leg'],'ft'+s:J[S+'Foot']})
        R['ua'+s]=rot_between(J[S+'ForeArm']-J[S+'Arm'],DN); R['fa'+s]=rot_between(J[S+'Hand']-J[S+'ForeArm'],DN); R['th'+s]=rot_between(J[S+'Leg']-J[S+'UpLeg'],DN); R['sh'+s]=rot_between(J[S+'Foot']-J[S+'Leg'],DN)
        # 손: 손바닥이 몸 안쪽을 보도록 맞추고 손가락을 말아 쥔다
        hi=BI['ha'+s]; m=W[:,hi]>.5; w0=J[S+'Hand']; q=(P[m]-w0)@R['fa'+s].T; far=q[:,1]<-.045; C=np.cov(q[far][:,[0,2]].T); ev,evec=np.linalg.eigh(C); nrm=evec[:,0]; 
        if nrm[0]*sg>0: nrm=-nrm
        ang=np.arctan2(nrm[1],nrm[0])-np.arctan2(0,-sg); ca,sa=np.cos(ang),np.sin(ang); Ry=np.array([[ca,0,sa],[0,1,0],[-sa,0,ca]]); R['ha'+s]=Ry@R['fa'+s]
        if curl:
            q=(P[m]-w0)@R['ha'+s].T; nq=N[m]@R['ha'+s].T; ln=-np.percentile(q[:,1],1); kn=ln*.52; fl=ln-kn; x0=np.median(q[q[:,1]<-kn*.8][:,0]) if (q[:,1]<-kn*.8).any() else 0
            t=np.clip(-q[:,1]-kn,0,None); tot=np.radians(215); r=fl/tot; th=t/r; pn=-sg; h=(q[:,0]-x0)*pn # 손바닥 쪽 +
            on=t>0; nx=np.where(on,(r-(r-h)*np.cos(th)),h); ny=np.where(on,-kn-(r-h)*np.sin(th),q[:,1]); q2=q.copy(); q2[:,0]=x0+nx*pn; q2[:,1]=ny
            nh,ny0=nq[:,0]*pn,nq[:,1]; n2=nq.copy(); n2[:,0]=np.where(on,(nh*np.cos(th)-ny0*np.sin(th)),nh)*pn; n2[:,1]=np.where(on,ny0*np.cos(th)+nh*np.sin(th),ny0)
            P[m]=q2@R['ha'+s]+w0; N[m]=n2@R['ha'+s]; d['pm']=float(kn*.86); d['px']=float(x0*sg)
    # 치마·자락: 두 다리 사이가 찢어지지 않게 부드럽게 섞는다
    if skirt:
        y=P[:,1]; hipY=d['hy']; kneeY=avy('Leg'); leg=np.minimum(np.hypot(P[:,0]-J['LeftUpLeg'][0]-(J['LeftLeg'][0]-J['LeftUpLeg'][0])*np.clip((J['LeftUpLeg'][1]-y)/(J['LeftUpLeg'][1]-J['LeftLeg'][1]),0,1),P[:,2]-J['LeftUpLeg'][2]*.5-J['LeftLeg'][2]*.5),np.hypot(P[:,0]-J['RightUpLeg'][0]-(J['RightLeg'][0]-J['RightUpLeg'][0])*np.clip((J['RightUpLeg'][1]-y)/(J['RightUpLeg'][1]-J['RightLeg'][1]),0,1),P[:,2]-J['RightUpLeg'][2]*.5-J['RightLeg'][2]*.5))
        arm=W[:,[BI[b] for b in ('uaL','faL','haL','uaR','faR','haR')]].sum(1); out_=sm(.085,.125,leg)*(y<hipY+.02)*(y>.2)*(arm<.3)
        xl=sm(-.13,.13,P[:,0]-J['Hips'][0]); t=sm(hipY+.0,hipY-.42,y); t=1-sm(hipY-.42,hipY,y); k=tw*t; lo=1-sm(kneeY-.3,kneeY-.02,y); G=np.zeros_like(W); G[:,BI['hips']]=1-k; G[:,BI['thL']]=k*xl*(1-lo*.35); G[:,BI['thR']]=k*(1-xl)*(1-lo*.35); G[:,BI['shL']]=k*xl*lo*.35; G[:,BI['shR']]=k*(1-xl)*lo*.35; G/=G.sum(1,keepdims=True)
        W=W*(1-out_[:,None])+G*out_[:,None]
    ix=np.argsort(-W,1)[:,:4]; w4=np.take_along_axis(W,ix,1); w4/=w4.sum(1,keepdims=True); q=np.round(w4*255).astype(int); q[:,0]+=255-q.sum(1)
    inv=[]
    for b in BONES: M=np.eye(4); M[:3,:3]=R[b]; M[:3,3]=-R[b]@piv[b]; inv.append([round(float(v),5) for v in M.T.flatten()])
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; e=lambda a:base64.b64encode(a.tobytes()).decode()
    o=dict(n=len(P),t=len(I),d={k:round(float(v),4) for k,v in d.items()},inv=inv,p=e(np.round(np.clip(P/2.2,-1,1)*32767).astype('<i2')),nr=e(np.round(np.c_[N,np.zeros(len(N))]*127).astype('i1')),uv=e(np.round(np.clip(U,0,1)*65535).astype('<u2')),j=e(ix.astype('u1')),w=e(q.astype('u1')),i=e(I.flatten().astype('<u2')))
    os.makedirs(out,exist_ok=True); json.dump(o,open(f'{out}/{key}.json','w'),separators=(',',':'))
    c.convert('RGB').resize((tex,tex),Image.LANCZOS).save(f'{out}/{key}.webp',quality=82,method=6)
    if nm: nm.convert('RGB').resize((tex,tex),Image.LANCZOS).save(f'{out}/{key}_n.webp',quality=80,method=6)
    if mr: mr.convert('RGB').resize((tex//2,tex//2),Image.LANCZOS).save(f'{out}/{key}_m.webp',quality=75,method=6)
    print(key,o['n'],o['t'],o['d'],[f'{os.path.getsize(f"{out}/{key}{s}")//1024}K' for s in ('.json','.webp','_n.webp','_m.webp') if os.path.exists(f'{out}/{key}{s}')])
if __name__=='__main__': convert(sys.argv[1],sys.argv[2],sys.argv[3] if len(sys.argv)>3 else '/home/claude/cgp/m')
