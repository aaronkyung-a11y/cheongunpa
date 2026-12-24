# 새 장수 다섯의 대사 → a/v_장수.mp3(일곱 줄)·a/v2_장수.mp3(말 탈 때 두 줄)와 자리표(src/09e-new5.js)
import json,os,numpy as np
from aud_build import pcm,SR
from voices import H3
src=open('vo_build.py').read(); src=src[:src.index('OK={')].replace("sys.argv=['x']",''); ns={}; exec(src,ns); segs,fx,edge,sprite=ns['segs'],ns['fx'],ns['edge'],ns['sprite']
CNT=dict(liubei='3 2 2 1 2 2 3 1 2',caocao='2 2 1 2 2 1 2 1 2',huangzhong='2 1 1 1 1 2 3 1 2',zhouyu='2 2 1 1 2 2 2 1 2',simayi='2 2 1 1 2 2 2 1 2')
P={}; X={}
for k in H3:
    f=f'assets/aud/x_{k}.mp3'; x=pcm(f); L=segs(f); g=list(map(int,CNT[k].split())); assert sum(g)==len(L),(k,sum(g),len(L)); it=[]; p=0
    for q,n in enumerate(g):
        S=L[p:p+n]; p+=n; y=[]
        for u,(a,b) in enumerate(S):
            y.append(edge(x[int(a*SR):int(b*SR)]))
            if u<n-1: y.append(np.zeros(int(min(S[u+1][0]-b,.6 if q==6 else .22)*SR)))
        it.append(fx(np.concatenate(y),1.4 if q in (0,6) else 2))
    P[k]=sprite('v_'+k,it[:7]); X['v2_'+k]=sprite('v2_'+k,it[7:])
js=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
G=dict(liubei=['gA',1.05],caocao=['gA',.95],huangzhong=['gA',.9],zhouyu=['gB',1.06],simayi=['gA',1.02])
open('src/09e-new5.js','w').write('// 자동 생성(vo3_build.py): 새 장수 다섯의 대사와 소리 자리표\nObject.assign(VOP, '+js(P)+');\nObject.assign(LINES, '+js({k:[list(a) for a in zip(v[1],v[2])] for k,v in H3.items()})+');\nObject.assign(VOX, '+js(X)+');\nfor (const k of '+js(list(H3))+") LINE2[k] = [['上马！', '말에 올라라!'], ['驾！冲啊！', '이랴! 돌격!']];\nObject.assign(VO.grp, "+js(G)+');\n')
print({k:[round(b,1) for a,b in v] for k,v in P.items()},{k:os.path.getsize(f'a/v_{k}.mp3')//1024 for k in P})
