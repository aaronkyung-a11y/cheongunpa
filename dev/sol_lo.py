# 멀리 있는 병졸용으로 면을 줄인 색인을 m/sol.json에 덧붙인다
import json,base64,subprocess,numpy as np
f='/home/claude/cgp/m/sol.json'; j=json.load(open(f)); d=lambda s,t:np.frombuffer(base64.b64decode(s),t)
open('/home/claude/cgp/simso.mjs','w').write('''import fs from 'fs';import {MeshoptSimplifier as M} from 'meshoptimizer';await M.ready;const h=JSON.parse(fs.readFileSync('/tmp/so.json'));const p=new Float32Array(h.p),a=new Float32Array(h.a),i=new Uint32Array(h.i);const [r,e]=M.simplifyWithAttributes(i,p,3,a,6,[.25,.25,.35,.35,.35,.2],null,h.t*3,.09);console.error(h.k,i.length/3,'→',r.length/3,e.toFixed(3));fs.writeFileSync('/tmp/so2.json',JSON.stringify([...r]));''')
for k,o in j.items():
    p=d(o['p'],'<i2').reshape(-1,3)/32767*4; n=len(p); uv=d(o['uv'],'<u2').reshape(-1,2)/65535; c=d(o['c'],'u1').reshape(-1,3)/255; L=d(o['L'],'<i2').reshape(-1,4)/32767*4; i=d(o['i'],'<u2'); a=np.c_[uv,c,L[:,3]]
    json.dump(dict(k=k,p=p.flatten().tolist(),a=a.flatten().tolist(),i=i.tolist(),t=760),open('/tmp/so.json','w')); subprocess.run(['node','simso.mjs'],check=True,cwd='/home/claude/cgp'); o['il']=base64.b64encode(np.array(json.load(open('/tmp/so2.json')),'<u2').tobytes()).decode()
json.dump(j,open(f,'w'),separators=(',',':'))
