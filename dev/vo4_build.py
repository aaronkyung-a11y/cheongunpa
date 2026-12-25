# 이름난 적장 열네 명의 대사 → a/v_장수.mp3(일곱 줄 + 그 장에서만 하는 말)·a/v2_장수.mp3(고를 수 있는 넷의 말 두 줄)와 자리표(src/09f-famed.js)
# CNT: 줄마다 몇 토막인지(받아쓰기로 하나하나 확인). 동탁의 셋째·넷째 줄은 한 토막에 이어져 있어 조용한 곳에서 가른다
import json,os,re,sys,numpy as np
from aud_build import pcm,SR
from voices import H4,C4,L4,PLAY4
src=open('vo_build.py').read(); src=src[:src.index('OK={')].replace("sys.argv=['x']",''); ns={}; exec(src,ns); segs,fx,edge,sprite=ns['segs'],ns['fx'],ns['edge'],ns['sprite']
CNT=dict(jiangwei='3 2 2 2 2 2 2 1 2',lvmeng='2 2 2 2 2 1 2 1 2 2',xuchu='2 1 1 1 2 1 3 1 2 2',zhangjiao='2 1 1 1 2 1 3 1 2',dongzhuo='3 1 1 1 1 1 3 1',zhanghe='2 2 1 1 1 2 2',sunquan='2 1 2 1 1 2 3',weiyan='2 2 1 1 2 1 2',wenchou='2 1 1 2 2 1 3',huaxiong='2 1 2 1 1 2 3',yanliang='2 2 1 1 2 2 2 1',caoren='4 1 1 1 1 2 3',pangde='2 1 1 2 3 2 2',zhoutai='2 2 1 1 1 2 3')
def cut2(x,S,lo,hi): # 한 토막을 가장 조용한 자리에서 둘로
    a,b=S; n=int(.03*SR); t=np.arange(int((a+(b-a)*lo)*SR),int((a+(b-a)*hi)*SR),n); e=[float(np.sqrt((x[q:q+n*2]**2).mean())) for q in t]; m=(t[int(np.argmin(e))]+n)/SR; return [(a,m),(m,b)]
if __name__=='__main__':
    P={}; X={}; LN={}
    for k in H4:
        f=f'assets/aud/y_{k}.mp3'; x=pcm(f); L=segs(f); L=L[:4]+cut2(x,L[4],.5,.8)+L[5:] if k=='dongzhuo' else L; Z=L4(k)[0]; g=list(map(int,CNT[k].split())); assert sum(g)==len(L) and len(g)==len(Z),(k,sum(g),len(L)); it=[]; p=0
        print(k.ljust(10),[round(sum(b-a for a,b in L[sum(g[:i]):sum(g[:i+1])]),1) for i in range(len(g))])
        for q,n in enumerate(g):
            S=L[p:p+n]; p+=n; y=[]
            for u,(a,b) in enumerate(S):
                y.append(edge(x[int(a*SR):int(b*SR)]))
                if u<n-1: y.append(np.zeros(int(min(S[u+1][0]-b,.6 if q==6 else .22)*SR)))
            it.append(fx(np.concatenate(y),1.4 if q in (0,6) else 2))
        v=it[:7]+(it[-1:] if k in C4 else []); P[k]=sprite('v_'+k,v); LN[k]=[list(a) for a in zip(H4[k][1],H4[k][2])]+([list(C4[k][:2])] if k in C4 else [])
        if k in PLAY4: X['v2_'+k]=sprite('v2_'+k,it[7:9])
    js=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
    G=dict(jiangwei=['gB',1.02],lvmeng=['gA',1.03],xuchu=['gD',.92],zhangjiao=['gA',.9],dongzhuo=['gD',.84],zhanghe=['gA',1.05],sunquan=['gA',1.02],weiyan=['gA',.92],wenchou=['gD',1.0],huaxiong=['gA',.88],yanliang=['gD',.95],caoren=['gA',.96],pangde=['gA',.94],zhoutai=['gA',.9])
    open('src/09f-famed.js','w').write('// 자동 생성(vo4_build.py): 이름난 적장 열네 명의 대사와 소리 자리표\nObject.assign(VOP, '+js(P)+');\nObject.assign(LINES, '+js(LN)+');\nObject.assign(VOX, '+js(X)+');\nfor (const k of '+js(PLAY4)+") LINE2[k] = [['上马！', '말에 올라라!'], ['驾！冲啊！', '이랴! 돌격!']];\nObject.assign(VO.grp, "+js(G)+');\n// 그 장에서만 하는 말(여덟째 줄)\nconst LCH = { dongzhuo: \'ch03\', xuchu: \'ch10\', lvmeng: \'ch13\', yanliang: \'ch07\' };\n')
    print({k:os.path.getsize(f'a/v_{k}.mp3')//1024 for k in P})
