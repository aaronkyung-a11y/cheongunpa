# 새 판 만들기: rel.py 0.6 이전판(0.5)  → 스냅샷, 앱 판(dist), 바뀐 파일 목록
import os,sys,shutil,hashlib,json,subprocess
R='/home/claude/cgp'; v,old=sys.argv[1:3]; os.chdir(R); assert f'## v{v}' in open('CHANGELOG.md').read(),'변경 기록 먼저'
assert not [f for f in os.listdir('m') if f in('solA.json','solB.json') or f.startswith('h_solA')]
open('VERSION','w').write(v+'\n'); run=lambda *a: print(subprocess.run(a,capture_output=True,text=True).stdout.strip()[-400:]); run('python3','build.py')
B=f'versions/cheongunpa-v{v}'; S=f'versions/src-v{v}'
for d in (B,S): shutil.rmtree(d,ignore_errors=True)
shutil.copytree('src',S); os.makedirs(B); shutil.copy('index.html',B); [shutil.copytree(d,f'{B}/{d}') for d in 'abm']; shutil.copy('CHANGELOG.md','versions/'); run('python3','build_pwa.py')
h=lambda p:hashlib.sha1(open(p,'rb').read()).hexdigest()
w=lambda r:{os.path.relpath(os.path.join(d,f),r):h(os.path.join(d,f)) for d,_,fs in os.walk(r) for f in fs}
a,b=w(f'versions/cheongunpa-v{old}'),w(B); ch=sorted(k for k in b if a.get(k)!=b[k]); print('없어진',[k for k in a if k not in b]); print(len(ch),round(sum(os.path.getsize(B+'/'+k) for k in ch)/1e6,1),'MB'); print(json.dumps([{'as':k,'path':f'{R}/{B}/{k}'} for k in ch if k!='a/pos.json']))
