# 외전 네 장의 해설·대사와 짝마다의 협동 대사: 이미 있는 목소리를 본보기로 새로 읽혀(tts.py) a/n_ch15~18.mp3, a/v2_장수.mp3, a/v3_장수.mp3 와 자리표(src/09g-tale4.js)
# vo5_build.py gen [조각/전체]  → assets/aud/z/*.npy (후보 가운데 받아쓰기가 맞고 목소리가 가장 닮은 것) · vo5_build.py pack → 소리 묶음과 표
import json,os,sys,re,difflib,numpy as np
from tale4 import CH4,TK,DUO,HEROES
Z='assets/aud/z'; os.makedirs(Z,exist_ok=True)
def jobs(): # (열쇠, 목소리, 본보기 줄들, 중국어)
    J=[]
    for c in CH4:
        for i,(z,_) in enumerate(c[6]+c[7]): J.append((f'n_{c[0]}_{i}','n_ch14' if i%2 else 'n_ch13',[0,1,3],z))
        for i,(z,_,r) in enumerate(c[8]): J.append((f't_{c[2]}_{i}',c[2],[r]+[q for q in (1,0,4) if q!=r][:2],z))
    for ch,who,vo,z,_,r in TK: J.append((f'k_{ch}_{who}',vo,[r]+[q for q in ((1,0,3) if vo.startswith('off') else (1,0,4)) if q!=r][:2],z))
    for k,(nm,han,fm,a,ak,b,bk) in DUO.items():
        for h,z in zip(k.split('+'),(a,b)): J.append((f'd_{k}_{h}',h,[1,4,0] if '！' in z else [0,1,4],z))
    return J
def gen(part,n):
    from tts import TTS; from pypinyin import lazy_pinyin; T=TTS(); py=lambda s:lazy_pinyin(re.sub(r'[^\u4e00-\u9fff]','',s))
    for q,(key,vo,refs,z) in enumerate(jobs()):
        f=f'{Z}/{key}.npy'
        if q%n!=part or os.path.exists(f): continue
        best=None; w=py(z)
        for r in refs:
            R=T.ref(vo,r); e=T.emb(R[0])
            for sp in ((1.0,) if best is None or best[1]<.99 or best[2]<.58 else ()):
                y=T.say(z,R,sp); g=py(T.hear(y)); m=difflib.SequenceMatcher(None,w,g).ratio(); s=float(T.emb(y)@e); d=len(y)/24000/max(1,len(w)); sc=m+s*.45-(.3 if d>.55 or d<.13 else 0)
                if best is None or sc>best[0]: best=(sc,m,s,d,r,y,''.join(g))
        np.save(f,best[5]); print(key,z,'| 맞음',round(best[1],2),'닮음',round(best[2],2),'글자당',round(best[3],2),'본보기',best[4],'' if best[1]>.86 else '★ '+best[6],flush=True)
if __name__=='__main__' and sys.argv[1]=='gen': p,n=map(int,(sys.argv[2] if len(sys.argv)>2 else '0/1').split('/')); gen(p,n)

def up(x): # 24k → 44.1k
    from numpy.fft import rfft,irfft
    n=len(x); m=int(round(n*44100/24000)); X=rfft(np.concatenate([x,np.zeros(n)])); M=2*m; Y=np.zeros(M//2+1,complex); Y[:len(X)]=X[:M//2+1]; return irfft(Y,M)[:m]*(M/(2*n))
def trim(x,sr=24000,th=.012):
    n=int(.02*sr); e=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n)]); on=np.nonzero(e>max(th,e.max()*.045))[0]; a=max(0,on[0]*n-int(.03*sr)); b=min(len(x),(on[-1]+1)*n+int(.09*sr)); return x[a:b]
def pack():
    src=open('vo_build.py').read(); src=src[:src.index('OK={')]; ns={}; exec(src,ns); fx,edge,sprite=ns['fx'],ns['edge'],ns['sprite']; from aud_build import pcm,SR; from voices import PLAY4
    J={k:z for k,_,_,z in jobs()}; miss=[k for k in J if not os.path.exists(f'{Z}/{k}.npy')]; print('아직',len(miss)); X={}; clip=lambda k,d: fx(edge(up(trim(np.load(f'{Z}/{k}.npy').astype(float)))),d)
    ok=lambda L: all(k not in miss for k in L)
    for c in CH4:
        K=[f'n_{c[0]}_{i}' for i in range(5)]
        if ok(K): X['n_'+c[0]]=sprite('n_'+c[0],[clip(k,1.3) for k in K],'72k')
    raw=open('src/09f-famed.js').read(); D=json.JSONDecoder().raw_decode; old=D(raw[raw.index('(VOX, ')+6:])[0]; L2={}
    for c in CH4:
        h=c[2]; K=[f't_{h}_{i}' for i in range(3)]; L2[h]=[[z,k] for z,k,_ in c[8]]+[['上马！','말에 올라라!'],['驾！冲啊！','이랴! 돌격!']]
        src2=f'assets/aud/v2_{h}.mp3'
        if not os.path.exists(src2): __import__('shutil').copy(f'a/v2_{h}.mp3',src2)
        x=pcm(src2); two=[x[int(a*SR):int((a+d)*SR)] for a,d in old['v2_'+h]]
        if ok(K): X['v2_'+h]=sprite('v2_'+h,[clip(k,1.4 if i!=1 else 1.9) for i,k in enumerate(K)]+two)
    L3={}
    for h in HEROES+['offC']:
        R=[(f'd_{k}_{h}',(v[3:5] if k.split('+')[0]==h else v[5:7]),k) for k,v in DUO.items() if h in k.split('+')]+[(f'k_{ch}_{w}',(z,ko),f'{ch}.{w}') for ch,w,vo,z,ko,_ in TK if vo==h]
        if not R: continue
        L3[h]=[[t[0],t[1],q] for _,t,q in R]
        if ok([k for k,_,_ in R]): X['v3_'+h]=sprite('v3_'+h,[clip(k,1.4 if q.endswith('0') else 1.9) for k,_,q in R],'72k')
    js=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':')); C=[dict(id=c[0],yr=c[1],hero=c[2],stage=c[3],han=c[4],ko=c[5],pro=c[6],epi=c[7],li=0) for c in CH4]
    open('src/09g-tale4.js','w').write('// 자동 생성(vo5_build.py): 외전 네 장의 글, 짝마다의 협동 이름과 대사, 소리 자리표\nObject.assign(VOX, '+js(X)+');\nObject.assign(LINE2, '+js(L2)+');\nconst LINE3 = '+js(L3)+';\nconst DUO = '+js({k:v[:3] for k,v in DUO.items()})+';\nCHS.push(...'+js(C)+');\n')
    print(sum(os.path.getsize(f'a/{k}.mp3') for k in X)//1024,'KB',len(X))
if __name__=='__main__' and sys.argv[1]=='pack': pack()
