"""작은 그림들을 한 파일로 묶는다: dev/tex/ 의 원본 → b/p_*.webp · m/p_sol.webp, 자리표는 dev/pk.json (창고가 이름으로 잘라 꺼낸다)
아티팩트 한 판에는 파일을 512개까지만 담을 수 있다. dev/tex 의 그림을 바꾸면 이것을 다시 돌린다"""
import os,glob,json
D=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(D);T=D+'/tex/';pk=json.load(open(D+'/pk.json'));ty={'webp':'image/webp','json':'application/json'}
P={f'b/p_{k}.webp':[f'b/g_{k}.webp',f'b/g_{k}_n.webp'] for k in('dirt','grass','loess','mud','snow','stone')}
P['b/p_t.webp']=sorted('b/'+os.path.basename(f) for f in glob.glob(T+'t_*'));P['b/p_sky.webp']=sorted('b/'+os.path.basename(f) for f in glob.glob(T+'sky_*'));P['m/p_sol.webp']=['m/solA.webp','m/solB.webp','m/sol.json']
for o,L in P.items():
    b=b''
    for u in L:
        d=open(T+os.path.basename(u),'rb').read();pk[u]=[o,len(b),len(d),ty[u.rsplit('.',1)[1]]];b+=d
    open(f'{R}/{o}','wb').write(b);print(o,len(L),len(b)//1024,'KB')
json.dump(pk,open(D+'/pk.json','w'),separators=(',',':'),ensure_ascii=False)
