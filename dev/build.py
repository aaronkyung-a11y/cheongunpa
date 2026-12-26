import re,sys,glob,os
sys.path.insert(0,'/home/claude/cgp')
R='/home/claude/cgp'
ver=open(R+'/VERSION').read().strip() if os.path.exists(R+'/VERSION') else '0.1'
html=open(R+'/src/index.src.html').read()
js=''.join(open(f).read()+'\n' for f in sorted(glob.glob(R+'/src/[0-9]*.js')))
import hashlib,json
# 이야기 그림과 해설은 두 장씩 한 파일(b/k_NN.webp)에 이어 붙인다: 파일 수를 아낀다. PK = 이름 → [파일, 시작, 길이, 종류]
import saga
PK={}; ids=sorted(saga.META,key=lambda k:(['shu','wei','wu','qun'].index(saga.META[k][0]),saga.META[k][1])); used=set()
for n in range(0,len(ids),2):
    f=f'b/k_{n//2+1:02d}.webp'; buf=b''
    for i in ids[n:n+2]:
        for u,src,t in ((f'b/s_{i}.webp',f'{R}/raw/s_{i}.webp','image/webp'),(f'a/n_{i}.mp3',f'{R}/raw/n_{i}.mp3','audio/mpeg')):
            if os.path.exists(src): d=open(src,'rb').read(); PK[u]=[f,len(buf),len(d),t]; buf+=d
    if buf:
        used.add(f)
        if not os.path.exists(R+'/'+f) or open(R+'/'+f,'rb').read()!=buf: open(R+'/'+f,'wb').write(buf)
for f in glob.glob(R+'/b/k_*.webp'):
    if os.path.relpath(f,R) not in used: os.remove(f)
fp={f'{d}/{os.path.basename(f)}':[hashlib.sha1(open(f,'rb').read()).hexdigest()[:10],os.path.getsize(f)] for d in 'abm' for f in sorted(glob.glob(f'{R}/{d}/*')) if not f.endswith('pos.json')}
js=js.replace('__VER__',ver).replace('__FP__',json.dumps(fp,separators=(',',':'))).replace('__PK__',json.dumps(PK,separators=(',',':')))
out=html.replace('/*__JS__*/',js).replace('__VER__',ver)
open(R+'/index.html','w').write(out); open(R+'/index.test.html','w').write(out.replace('/*__END__*/','window.__ev=s=>eval(s);')); print('built',len(out)//1024,'KB')
