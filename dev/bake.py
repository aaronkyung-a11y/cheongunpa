# 병졸 네 가지: 정밀 모델을 자세 잡아 구운 뒤 m/sol.json 으로 저장
import sys,json,os; sys.path.insert(0,'/home/claude/cgp/test')
from h import *
t=T(400,300); t.pg.wait_for_function('window.__cgp===1',timeout=60000)
r=t.ev(r'''async()=>{ MENU.leave(); await loadModel('solA'); await loadModel('solB'); const KD={
 spear:{model:'solA',wp:'s_spear',role:1,both:1,P:{wy:-3,wp:-3,gx:-.17,gy:-.3,gz:.1,lm:1,tw:-26,ln:6}},
 sword:{model:'solA',wp:'s_sword',wp2:'s_shield',role:2,P:{wy:-12,wp:52,gx:-.27,gy:-.2,gz:.3,ly:0,lp:90,lx:.16,lv:-.2,lz:.36,tw:-8,ln:5}},
 archer:{model:'solA',wp:'s_arrow',wp2:'s_bow',role:0,P:{wy:6,wp:3,gx:-.14,gy:.06,gz:.12,ly:0,lp:90,lx:.05,lv:.05,lz:.52,tw:-44,ln:0,hw:36}},
 rider:{model:'solA',wp:'s_spear',role:1,P:{hy:0,yy:.57,wy:-2,wp:-3,gx:-.33,gy:-.12,gz:.16,lm:0,lx:.1,lv:-.3,lz:.36,tw:-14,ln:14,flx:.37,fly:.2,flz:.1,frx:-.37,fry:.2,frz:.1,flp:-6,frp:-6}},
 heavy:{model:'solB',wp:'s_mace',role:2,both:1,P:{wy:-14,wp:48,gx:-.2,gy:-.24,gz:.26,lm:1,tw:-14,ln:7}} };
 const enc=(a)=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s);}; const out={};
 for(const k in KD){ const D=KD[k],L={id:k,cn:'兵',model:D.model,wp:D.wp,wp2:D.wp2,style:D.wp2?'dual':'pole',h:1,build:1,armor:{trim:'#6a5a34'},tint:'#fff'}; const R=new Rig(L); R.P.set(mkPose({hx:0,hy:0,hz:0,flx:.11,flz:.03,frx:-.11,frz:-.03,fly:0,fry:0,flp:0,frp:0,hp:0,hw:0,spin:0,pit:0,yy:0,...D.P},new Float32Array(NP))); for(let i=0;i<60;i++)R.solve(.016);
  const M=R.B.map((b,i)=>new M4().multiplyMatrices(b.matrixWorld,R.sk.boneInverses[i])); const pos=[],nor=[],uv=[],col=[],aT=[],aL=[],aK=[],ix=[]; const d=R.d,hipY=d.hy+d.ly,kneeY=hipY-d.th; let vb=0;
  const S=n=>BN[n], legL=[S('thL'),S('shL'),S('ftL')],legR=[S('thR'),S('shR'),S('ftR')],shL=[S('shL'),S('ftL')],shR=[S('shR'),S('ftR')],aR=[S('uaR'),S('faR'),S('haR')],aLf=[S('uaL'),S('faL'),S('haL')];
  for(const [g,tx] of [[MD[D.model].geo,1],[R.geo,0]]){ const P=g.attributes.position,N=g.attributes.normal,SI=g.attributes.skinIndex,SW_=g.attributes.skinWeight,UV=g.attributes.uv,CO=g.attributes.color,I=g.index; const v=new V3(),n=new V3(),q=new V3(),qn=new V3();
   for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i);n.set(N.getX(i),N.getY(i),N.getZ(i)); q.set(0,0,0);qn.set(0,0,0); const w={}; for(let c=0;c<4;c++){ const b=SI.getComponent(i,c),wt=SW_.getComponent(i,c); if(!wt)continue; w[b]=(w[b]||0)+wt; q.addScaledVector(_a.copy(v).applyMatrix4(M[b]),wt); qn.addScaledVector(_b.copy(n).transformDirection(M[b]),wt); } qn.normalize(); const s=a=>a.reduce((x,b)=>x+(w[b]||0),0);
    pos.push(q.x,q.y,q.z);nor.push(qn.x,qn.y,qn.z); uv.push(tx?UV.getX(i):0,tx?UV.getY(i):0); if(tx)col.push(1,1,1);else col.push(CO.getX(i),CO.getY(i),CO.getZ(i)); const wL=s(legL),wR=s(legR),dm=wL>=wR; const arm=s(aR)+(D.both?s(aLf):0)+(w[S('wpR')]||0); const isW=!tx, wpn=isW?((w[S('wpR')]||0)>.5||D.both?1:0):0; const hipFade=smooth(hipY+.12,hipY-.16,q.y); 
    const rd=k==='rider'?0:1; aL.push(hipY,0,dm?0:PI,rd*.62*Math.abs(wL-wR)*hipFade); aK.push(kneeY,rd*1.0*(dm?s(shL):s(shR))*smooth(kneeY+.1,kneeY-.06,q.y),0,D.role); aT.push(tx?0:1,isW?wpn:Math.min(1,arm),isW?1:smooth(hipY-.02+(rd?0:.57),hipY+.24+(rd?0:.57),q.y)*(1-Math.min(1,(wL+wR)*.6))); }
   for(let i=0;i<I.count;i++)ix.push(I.getX(i)+vb); vb+=P.count; }
  const q16=a=>enc(new Int16Array(a.map(x=>Math.max(-32767,Math.min(32767,Math.round(x/4*32767)))))); out[k]={m:D.model,n:vb,t:ix.length/3,p:q16(pos),nr:enc(new Int8Array(nor.map(x=>Math.round(x*127)))),uv:enc(new Uint16Array(uv.map(x=>Math.round(clamp(x)*65535)))),c:enc(new Uint8Array(col.map(x=>Math.round(clamp(x)*255)))),L:q16(aL),K:q16(aK),T:enc(new Uint8Array(aT.map(x=>Math.round(clamp(x)*255)))),i:enc(new Uint16Array(ix))}; R.dispose(); }
 return JSON.stringify(out); }''')
o=json.loads(r); json.dump(o,open(R+'/m/sol.json','w'),separators=(',',':')); print({k:(v['n'],v['t']) for k,v in o.items()},os.path.getsize(R+'/m/sol.json')//1024,'K'); t.end()
