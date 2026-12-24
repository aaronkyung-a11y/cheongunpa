# 이야기 해설·장(章) 대사 → a/n_*.mp3, a/v2_*.mp3 와 자리표(src/09d-story.js)
import sys,json,re,numpy as np,os
from aud_build import pcm,enc,SR
from story import CH,PRO,FOE,jobs
import importlib.util
src=open('vo_build.py').read(); src=src[:src.index('OK={')].replace("sys.argv=['x']",''); ns={}; exec(src,ns); segs,fx,edge,sprite=ns['segs'],ns['fx'],ns['edge'],ns['sprite']
nch=lambda z:len(re.sub(r'[^\u4e00-\u9fff]','',z))
def group(S,lines):
    n,m=len(S),len(lines); C=[nch(l) for l in lines]; tot=sum(b-a for a,b in S); k=tot/sum(C); INF=1e18; D=np.full((m+1,n+1),INF); B={}; D[0,0]=0
    for i in range(1,m+1):
        for e in range(i,n+1):
            for s in range(i-1,e):
                if D[i-1,s]>=INF: continue
                dur=sum(b-a for a,b in S[s:e]); parts=len([x for x in re.split('[，。！？、……——]+',lines[i-1]) if x]); c=((dur-k*C[i-1])/(k*C[i-1]+.5))**2*3+max(0,(e-s)-parts-1)*.8
                if s>0: c-=min(1.2,S[s][0]-S[s-1][1])*2.2
                if D[i-1,s]+c<D[i,e]: D[i,e]=D[i-1,s]+c; B[i,e]=s
    out=[]; e=n
    for i in range(m,0,-1): s=B[i,e]; out.append((s,e)); e=s
    return out[::-1]
def cut(f,lines,name,drv=1.5,gapmax=.45,verbose=1):
    x=pcm(f); S=segs(f,.42); n=len(S); G=group(S[:-3],lines[:-2])+[(n-3,n-2),(n-2,n)] if name[:2]=='h_' else group(S,lines); it=[]
    if name=='h_guanyu': q=[2,2,2,2,2,2,2,2,4,1,2]; assert sum(q)==n; G=[(sum(q[:i]),sum(q[:i+1])) for i in range(len(q))]
    for (s,e),l in zip(G,lines):
        y=[]
        for u in range(s,e):
            a,b=S[u]; y.append(edge(x[int(a*SR):int(b*SR)]))
            if u<e-1: y.append(np.zeros(int(min(S[u+1][0]-b,gapmax)*SR)))
        it.append(fx(np.concatenate(y),drv)); 
        if verbose: print(f'   {name} {S[s][0]:.2f}-{S[e-1][1]:.2f} [{e-s}] {l}')
    return it
J=jobs(); D={}; N={}
it=cut('assets/aud/narr0.mp3',[z for z,_ in PRO],'pro',1.3,.6); D['n_pro']=sprite('n_pro',it,'56k')
for i,(k,v,w,L) in enumerate(J):
    f=f'assets/aud/s{i}.mp3'; z=[q for _,q in L]
    if k[0]=='n' and k[1:].isdigit():
        it=cut(f,z,k,1.3,.6); a=int(k[1:])*2
        for q in (0,1): D['n_'+CH[a+q][0]]=sprite('n_'+CH[a+q][0],it[q*5:q*5+5],'56k')
    else: it=cut(f,z,k,1.8 if k[0]=='h' else 2,.3); D['v2_'+k[2:]]=sprite('v2_'+k[2:],it)
H={}
for c in CH: H.setdefault(c[2],[]).extend([[z,ko] for _,z,ko in c[8]])
for h in H: H[h]+= [['上马！','말에 올라라!'],['驾！冲啊！','이랴! 돌격!']]
F={}
for v,o,e,z,ko in FOE: F.setdefault(v,[]).append([z,ko,o])
ch=[dict(id=c[0],yr=c[1],hero=c[2],stage=c[3],han=c[4],ko=c[5],pro=[list(x) for x in c[6]],epi=[list(x) for x in c[7]]) for c in CH]; cnt={}
for c in ch: c['li']=cnt.get(c['hero'],0); cnt[c['hero']]=c['li']+3
js=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open('src/09d-story.js','w').write('// 자동 생성(vo2_build.py): 이야기 글과 소리 자리표\nconst VOX='+js(D)+';\nconst LINE2='+js(H)+';\nconst FLINE='+js(F)+';\nconst PROL='+js([list(x) for x in PRO])+';\nconst CHS='+js(ch)+';\n')
print(sum(os.path.getsize('a/'+k+'.mp3') for k in D)//1024,'KB',{k:round(sum(b for a,b in v),1) for k,v in D.items()})
