# 병졸: 새 머리를 몸 메시·그림에 합쳐 m/solA.json·solA.webp(2048×1024, 오른쪽 절반이 머리)로 만든다. 이어서 bake.py → sol_lo.py
import json,base64,os,numpy as np
from PIL import Image
R='/home/claude/cgp/'; d=lambda s,t:np.frombuffer(base64.b64decode(s),t); e=lambda a:base64.b64encode(a.tobytes()).decode()
b=json.load(open(R+'m/solA.json')); h=json.load(open(R+'m/h_solA.json')); n=b['n']; m=h['n']
P=np.r_[d(b['p'],'<i2').reshape(n,-1)[:,:3],d(h['p'],'<i2').reshape(m,4)[:,:3]]; N=np.r_[d(b['nr'],'i1').reshape(n,4),np.round(d(h['nr'],'<i2').reshape(m,4)/258).astype('i1')]; U0=d(b['uv'],'<u2').reshape(n,2).astype(float); U1=d(h['uv'],'<u2').reshape(m,2).astype(float); U0[:,0]=np.clip(U0[:,0]*.5,0,32700); U1[:,0]=32835+U1[:,0]*.499
I=np.r_[d(b['i'],'<u2')[:b['hb']],d(h['i'],'<u2')+n]; o={k:b[k] for k in ('d','inv')}
u,iv=np.unique(I,return_inverse=True); J=np.r_[d(b['j'],'u1').reshape(n,4),d(h['j'],'u1').reshape(m,4)]; W=np.r_[d(b['w'],'u1').reshape(n,4),d(h['w'],'u1').reshape(m,4)]; U=np.r_[U0,U1]
o.update(n=len(u),t=len(I)//3,p=e(P[u].astype('<i2')),nr=e(N[u].astype('i1')),uv=e(np.round(U[u]).astype('<u2')),j=e(J[u]),w=e(W[u]),i=e(iv.astype('<u2'))); json.dump(o,open(R+'m/solA.json','w'),separators=(',',':'))
c=np.asarray(Image.open(R+'m/h_solA.webp').convert('RGB')).astype(float)/255; k=np.asarray(Image.open(R+'m/h_solA_m.webp').convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(float)/255; L=c**2.2; S=np.maximum(L,0)**np.array([1.06,1.2,1.28])*np.array([.86,.8,.77]); L=L*(1-k[:,:,:1])+S*k[:,:,:1]; mt=k[:,:,2:]; L=L*(1-mt*.45)
A=Image.new('RGB',(2048,1024)); A.paste(Image.open(R+'assets/m04/solA.webp').convert('RGB'),(0,0)); A.paste(Image.fromarray((np.clip(L,0,1)**(1/2.2)*255).astype('u1')),(1024,0)); A.save(R+'m/solA.webp',quality=84,method=6)
for z in ('.json','.webp','_n.webp','_m.webp'): os.remove(R+'m/h_solA'+z)
print('병졸',o['n'],o['t'],os.path.getsize(R+'m/solA.webp')//1024,'K')
