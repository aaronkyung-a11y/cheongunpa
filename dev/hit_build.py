# 타격음 묶음(a/hit.mp3): 회심의 일격, 갑옷 깨짐, 몸 부딪힘, 칼 맞댐
import numpy as np,json,re
from aud_build import pcm,enc,fade,norm,SR
S=lambda k,a,b: pcm(f'assets/sfx/{k}.wav')[int(a*SR):int(b*SR)].copy()
def mix(T,*L):
    y=np.zeros(int(T*SR),np.float32)
    for x,at,g in L: i=int(at*SR); n=min(len(x),len(y)-i); y[i:i+n]+=x[:n]*g
    return y
def sub(T,f0,f1,k): t=np.arange(int(T*SR))/SR; f=f1+(f0-f1)*np.exp(-t*k); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*4.6)*np.minimum(1,t*900)
clip=lambda x,d: np.tanh(x*d)/np.tanh(d)
cr=norm(S('crit',.06,1.)); th=norm(S('thump',.012,.6)); cl=norm(S('clash',.236,1.5)); ct=norm(S('cut',.365,.6)); zg=norm(S('zing',.3,.72)); sh=norm(S('shat',.918,1.9))
r=lambda x,k: np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),x).astype(np.float32)
O={}
O['crit']=[clip(mix(1.5,(th,0,1.),(cr,0,.62),(cl,.004,.34),(sub(1.1,118,34,9),0,1.15),(sh,.05,.3)),1.7),clip(mix(1.5,(r(th,.9),0,1.),(r(cr,1.12),0,.6),(r(cl,.86),.004,.36),(sub(1.1,104,31,8),0,1.2),(r(sh,1.15),.06,.32)),1.7)]
O['hvy']=[clip(mix(.55,(th,0,.8),(ct,0,.75),(sub(.5,130,46,14),0,.8)),1.6),clip(mix(.55,(r(th,1.14),0,.8),(r(ct,.88),0,.8),(sub(.5,118,42,14),0,.8)),1.6),clip(mix(.55,(r(th,.92),0,.8),(r(ct,1.12),0,.7),(sub(.5,142,50,16),0,.8)),1.6)]
O['cut']=[clip(mix(.3,(ct,0,1),(sub(.28,170,70,20),0,.5)),1.5),clip(mix(.3,(r(ct,1.2),0,1),(sub(.28,190,76,22),0,.5)),1.5)]
O['shat']=[sh]; O['zing']=[zg]; O['bods']=[S('bods',.535,.9),S('bods',.94,1.36)]; O['clash']=[cl,r(cl,1.18)]; O['lock']=[S('lock',2.22,3.1)]
X=[np.zeros(int(.1*SR),np.float32)]; t=len(X[0]); pos={}
for k,L in O.items():
    for x in L: x=fade(norm(x),i=.0006,o=.2 if len(x)/SR>.7 else .05).astype(np.float32); pos.setdefault(k,[]).append([round(t/SR,3),round((t+len(x))/SR,3)]); X+= [x,np.zeros(int(.12*SR),np.float32)]; t+=len(x)+int(.12*SR)
enc(np.concatenate(X),'a/hit.mp3','128k'); p='src/09b-vodata.js'; s=open(p).read(); s=re.sub(r'const SPH=.*\n','',s); open(p,'w').write(s.rstrip('\n')+'\nconst SPH='+json.dumps(pos,separators=(',',':'))+';\n'); print(pos)
