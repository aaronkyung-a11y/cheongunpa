# 중국어 대사 → 장수별 묶음(a/v_장수.mp3) + 자리표(src/09b-vodata.js)
import sys,json,numpy as np,subprocess,os
sys.path.insert(0,'/tmp'); from aud_build import pcm,enc,SR
from voices import H,O,G
sys.argv=['x']
def segs(x,gap=.55,thr=.02,mn=.12):
    import importlib.util; m=importlib.util.spec_from_file_location('sg','/home/claude/cgp/seg.py'); g=importlib.util.module_from_spec(m); m.loader.exec_module(g); return [(a+.03,b-.02) for a,b in g.segs(g.pcm(x),gap,thr,16000,mn)]
GR=['2 2 1 1 2 2 3','2 2 1 1 1 1 4','2 2 1 1 1 2 3','1 1 1 1 1 2 2','2 1 1 1 1 2 2','2 2 2 1 1 1 2','2 2 1 2 2 1 3','2 2 2 1 1 1 3','2 2 1 1 1 1 3','2 2 1 1 2 2 3','2 2 2 1 2 1 3','1 2 1 1 1 1 2','1 1 1 1 1','1 1 1 2 1','1 1 1 1 2']
def fx(x,drv=1.6):
    from numpy.fft import rfft,irfft
    X=rfft(x); f=np.fft.rfftfreq(len(x),1/SR); g=1/(1+(60/np.maximum(f,1))**4)*(1+.5/(1+(f/220)**2))*(1+.35*np.exp(-((f-3000)/1500)**2)); y=irfft(X*g,len(x)); e=np.sqrt(np.convolve(y**2,np.ones(int(.05*SR))/int(.05*SR),'same'))+1e-4; r=np.percentile(e,95); y=y*(np.clip(e/r,.05,1)**-.35); return np.tanh(y/np.abs(y).max()*drv)/np.tanh(drv)*.92
def edge(y,a=.004,b=.05): y=y.copy(); n=int(a*SR); m=min(int(b*SR),len(y)//3); y[:n]*=np.linspace(0,1,n); y[-m:]*=np.linspace(1,0,m); return y
def sprite(name,items,br='80k'):
    X=[np.zeros(int(.08*SR))]; t=len(X[0]); P=[]
    for y in items: P.append([round(t/SR,3),round(len(y)/SR,3)]); X+=[y,np.zeros(int(.15*SR))]; t+=len(y)+int(.15*SR)
    enc(np.concatenate(X),f'a/{name}.mp3',br); return P
OK={'offA':[['来将通名！','거기 오는 장수, 이름을 대라!'],['看招！','받아라!'],['受死吧！','죽어라!'],['休想过去！','지나갈 생각 마라!'],['我不甘心……','분하구나…']],'offB':[['哪里来的小将！','어디서 굴러온 애송이냐!'],['吃我一锤！','한 대 받아라!'],['给我让开！','비켜라!'],['挡我者，败！','막는 자는 쓰러진다!'],['怎么可能……','이럴 수가…']],'offC':[['送你上路。','저승길로 보내 주마.'],['到此为止了。','여기까지다.'],['破！','파!'],['不自量力。','주제를 모르는군.'],['这……不可能……','이… 이럴 리가…']]}
D={}; keys=list(H)
for i,k in enumerate(keys+['offA','offB','offC']):
    x=pcm(f'assets/aud/v{i}.mp3'); L=segs(f'assets/aud/v{i}.mp3'); g=list(map(int,GR[i].split())); assert sum(g)==len(L),(k,sum(g),len(L)); it=[]; p=0
    for q,n in enumerate(g):
        parts=L[p:p+n]; p+=n; y=[]
        for u,(a,b) in enumerate(parts):
            y.append(edge(x[int(a*SR):int(b*SR)])); 
            if u<n-1: gp=parts[u+1][0]-b; y.append(np.zeros(int(min(gp,.6 if q==6 else .22)*SR)))
        it.append(fx(np.concatenate(y),1.4 if q in (0,6) else 2))
    D[k]=sprite('v_'+k,it)
g=[]; gi={}
for i,(k,at,hu) in enumerate([('gA',[0,1,2,3],[7,8]),('gB',[0,1,2,3],[5,6,7]),('gC',[0,1,2,3],[5,6,7]),('gD',[0,1,2,3],[6,7,8])]):
    x=pcm(f'assets/aud/v{15+i}.mp3'); L=segs(f'assets/aud/v{15+i}.mp3',.35); f=lambda j,m: edge(fx(x[int(L[j][0]*SR):int(min(L[j][1],L[j][0]+m)*SR)],2.4),.002,.12)
    gi[k]=[list(range(len(g),len(g)+len(at))),None]; g+=[f(j,.75) for j in at]; gi[k][1]=list(range(len(g),len(g)+len(hu))); g+=[f(j,.7) for j in hu]
gp=sprite('v_gr',g)
L={k:[list(a) for a in zip(H[k][1],H[k][2])] for k in H}; L.update(OK)
pos=json.load(open('a/pos.json'))
open('src/09b-vodata.js','w').write('// 자동 생성(vo_build.py·aud_build.py): 소리 자리표와 대사\nconst SPR='+json.dumps(pos['sfx'],separators=(',',':'))+';\nconst MLOOP='+json.dumps(pos['mus'],separators=(',',':'))+';\nconst VOP='+json.dumps(D,separators=(',',':'))+';\nconst GRP='+json.dumps(gp,separators=(',',':'))+',GRI='+json.dumps(gi,separators=(',',':'))+';\nconst LINES='+json.dumps(L,ensure_ascii=False,separators=(',',':'))+';\n')
print({k:round(sum(b for a,b in v),1) for k,v in D.items()}); 
