# 두 발(정강이 아래)을 잇고 있는 면을 잘라 낸다: 다리를 벌리면 신발 사이가 천처럼 늘어나던 것. legcut.py [-w] 장수…  (-w 없으면 세기만)
import sys,json,base64,glob,os,numpy as np
D=lambda s,t:np.frombuffer(base64.b64decode(s),t); B=lambda a:base64.b64encode(a.tobytes()).decode(); YM={'diaochan':.4} # 이 높이 아래는 두 다리에 조금씩 걸친 면까지 자른다
L=[12,13]; R=[15,16]
BOX={'lvmeng':(-.17,1.32,-.24,-.02,1.53,-.06)} # 이 상자 안에 통째로 들어 있는 작은 조각(옛 머리띠 토막)은 뗀다
def loose(d,b):
    n=d['n']; P=D(d['p'],np.int16).reshape(n,-1)[:,:3]/32767*2.2; I=D(d['i'],np.uint16).reshape(-1,3).astype(int); ids={}; g=np.array([ids.setdefault(tuple(k),len(ids)) for k in np.round(P*2000).astype(int).tolist()]); par=list(range(len(ids)))
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    m=len(I) if not d.get('hb') else d['hb']//3; J=I; I=I[:m]
    for t in g[I]: a,b_,c=map(f,t); par[b_]=a; par[f(c)]=f(a)
    r=np.array([f(a) for a in g[I][:,0]]); lo=P[I].min(1); hi=P[I].max(1); out=(lo<np.array(b[:3])).any(1)|(hi>np.array(b[3:])).any(1); return np.r_[~np.isin(r,np.unique(r[out])),np.zeros(len(J)-m,bool)]
def cut(p,w):
    d=json.load(open(p)); 
    if 'j' not in d or 'i' not in d: return
    n=d['n']; j=D(d['j'],np.uint8).reshape(n,-1); W=D(d['w'],np.uint8).reshape(n,-1).astype(int); big=len(base64.b64decode(d['i']))//(d['t']*3)==4; I=D(d['i'],np.uint32 if big else np.uint16).reshape(-1,3)
    s=lambda S:np.where(np.isin(j,S),W,0).sum(1); l,r=s(L),s(R); P=D(d['p'],np.int16).reshape(n,-1)[:,1]/32767*2.2; lo=P[I].max(1)<YM.get(os.path.basename(p)[:-5],0); near=(l[I].max(1)>90)&(r[I].max(1)>90)&(np.maximum(l,r)[I].min(1)>60); bad=near|lo&(((l[I].max(1)>50)&(r[I].max(1)>50))|(np.minimum(l,r)[I].max(1)>45))
    b=BOX.get(os.path.basename(p)[:-5]); bad=bad|loose(d,b) if b else bad
    k=int(bad.sum()); 
    if k: print(os.path.basename(p),'두 발을 잇는 면',k)
    if w and k:
        hb=d.get('hb')
        if hb: d['hb']=hb-3*int(bad[:hb//3].sum())
        J=I[~bad]; d['i']=B(J); d['t']=len(J); json.dump(d,open(p,'w'),separators=(',',':'))
if __name__=='__main__':
    a=sys.argv[1:]; w='-w' in a; a=[x for x in a if x!='-w'] or (list(YM)+list(BOX) if w else 0) or [os.path.basename(p)[:-5] for p in sorted(glob.glob('m/*.json'))]
    for k in a:
        for p in (f'm/{k}.json',f'assets/m04/{k}.json'):
            if os.path.exists(p): cut(p,w)
