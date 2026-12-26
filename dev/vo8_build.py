# 큰 이야기(saga.py)의 해설과 대사: 이미 있는 목소리를 본보기로 새로 읽혀(tts.py) a/n_ch15~18.mp3, a/v2_장수.mp3, a/v3_장수.mp3 와 자리표(src/09g-tale4.js)
# vo8_build.py gen [조각/전체]  → assets/aud/z/*.npy (후보 가운데 받아쓰기가 맞고 목소리가 가장 닮은 것) · vo8_build.py pack → 소리 묶음과 표
import json,os,sys,re,difflib,numpy as np
import saga
Z='assets/aud/z8'; os.makedirs(Z,exist_ok=True)
def jobs(): # (열쇠, 목소리, 본보기 줄들, 중국어)
    J=[]
    for c in saga.S:
        for i,(z,_) in enumerate(c['pro']+c['epi']): J.append((f"{c['id']}_n{i}",'n_ch14' if i%2 else 'n_ch13',[0,1,3],z))
        for i,(z,_) in enumerate(c['say']): J.append((f"{c['id']}_h{i}",c['hero'],[1,4,0] if '！' in z else [0,1,4],z))
        for k,vo,z,_ in c['foe']: J.append((f"{c['id']}_{k}",vo,([1,0,3] if vo.startswith('off') else [1,4,0]) if '！' in z else [0,1,3],z))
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


def pack(): # raw/n_아이디.mp3 = 해설 다섯 + 주인공 셋 + 조연들, src/09j-saga.js = 글과 자리표와 갈래
    o5=open('vo5_build.py').read(); ns={'np':np}; exec(o5[o5.index('def up(x)'):o5.index('def pack()')],ns); up,trim=ns['up'],ns['trim']
    src=open('vo_build.py').read(); src=src[:src.index('OK={')]; ns={}; exec(src,ns); fx,edge,sprite=ns['fx'],ns['edge'],ns['sprite']; import shutil
    clip=lambda k,d: fx(edge(up(trim(np.load(f'{Z}/{k}.npy').astype(float)))),d); X={}; miss=0; C=[]
    for c in saga.S:
        n=len(c['pro']+c['epi']); K=[f"{c['id']}_n{i}" for i in range(n)]+[f"{c['id']}_h{i}" for i in range(len(c['say']))]+[f"{c['id']}_{q[0]}" for q in c['foe']]; f='n_'+c['id']; D=[1.3]*n+[1.4,1.9,1.4][:len(c['say'])]+[1.9]*len(c['foe']); have=[os.path.exists(f'{Z}/{k}.npy') for k in K]; txt=[z for z,_ in c['pro']+c['epi']+c['say']]+[q[2] for q in c['foe']]
        if all(have):
            new=max(os.path.getmtime(f'{Z}/{k}.npy') for k in K); r=f'raw/{f}.mp3'; J=f'raw/{f}.json'; sig=json.dumps([K,D])
            if not(os.path.exists(r) and os.path.exists(J) and os.path.getmtime(r)>new and json.load(open(J))[0]==sig): X[f]=sprite(f,[clip(k,d) for k,d in zip(K,D)],'72k'); shutil.move(f'a/{f}.mp3',r); json.dump([sig,X[f]],open(J,'w'))
            else: X[f]=json.load(open(J))[1]
        else: # 아직 읽히지 않은 장: 글자 수로 길이를 어림해 둔다(소리 없음)
            miss+=have.count(False); t=0; L=[]
            for z in txt: d=round(.27*len(z)+.4,2); L.append([round(t,2),d]); t+=d+.1
            X[f]=L
        C.append(dict(id=c['id'],yr=c['yr'],hero=c['hero'],stage=c['stage'],han=c['han'],ko=c['ko'],pro=c['pro'],epi=c['epi'],li=0,say=c['say'],foe=[[q[0],q[2],q[3]] for q in c['foe']]))
    js=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
    open('src/09j-saga.js','w').write('// 자동 생성(vo8_build.py ← saga.py): 새 장들의 글과 소리 자리표, 모든 장의 갈래·차례·이음말\nObject.assign(VOX, '+js(X)+');\nCHS.push(...'+js(C)+');\nconst SMETA = '+js(saga.META)+';\n'); print('안 읽힌 줄',miss,'장',len(C))
if __name__=='__main__' and sys.argv[1]=='pack': pack()
