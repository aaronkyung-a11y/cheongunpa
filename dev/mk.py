"""저장소 하나로 두 판을 만든다(build.py·build_pwa.py 는 원본 작업 폴더가 있어야 돈다).
mk.py art <나갈 폴더> [test]  아티팩트판 index.html (test 면 콘솔에서 안을 들여다볼 수 있는 시험판)
mk.py pwa                     저장소 뿌리에 앱 주소판 index.html·sw.js
이야기 그림과 해설의 묶음표(PK)는 dev/pk.json 에 있다. b/k_*.webp 를 다시 묶으면 함께 고친다"""
import sys,glob,os,hashlib,json,re,shutil
D=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(D);rd=lambda p:open(p,encoding='utf8').read();ver=rd(R+'/VERSION').strip()
sha=lambda f,n=10:hashlib.sha1(open(f,'rb').read()).hexdigest()[:n]
def page():
    js=''.join(rd(f)+'\n' for f in sorted(glob.glob(D+'/src/[0-9]*.js')))
    fp={f'{d}/{os.path.basename(f)}':[sha(f),os.path.getsize(f)] for d in 'abm' for f in sorted(glob.glob(f'{R}/{d}/*')) if not f.endswith('pos.json')}
    js=js.replace('__VER__',ver).replace('__FP__',json.dumps(fp,separators=(',',':'))).replace('__PK__',json.dumps(json.load(open(D+'/pk.json')),separators=(',',':')))
    return rd(D+'/src/index.src.html').replace('/*__JS__*/',js).replace('__VER__',ver)
def pwa():
    h=page()
    for m,f in (('<!--PWA_HEAD-->','head.html'),('<!--PWA_LOGO-->','logo.html'),('<!--PWA_BTN-->','btn.html'),('<!--PWA_END-->','end.html')): assert m in h,m; h=h.replace(m,rd(D+'/pwa/'+f).strip().replace('__VER__',ver))
    h=h.replace("/*PWA_LIB*/","new URL('lib/three.module.min.js', location.href).href, "); h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h); open(R+'/index.html','w',encoding='utf8').write(h)
    man={}
    for d in ('a','b','m','icons','lib','js'):
        for f in sorted(glob.glob(f'{R}/{d}/*')):
            if not f.endswith('pos.json'): man[os.path.relpath(f,R)]=sha(f)
    man['manifest.webmanifest']=sha(R+'/manifest.webmanifest'); core=['lib/three.module.min.js','lib/three.core.min.js','manifest.webmanifest','icons/icon-192.png']
    open(R+'/sw.js','w',encoding='utf8').write(rd(D+'/pwa/sw.js').replace('__VER__',ver).replace('__MAN__',json.dumps(man,separators=(',',':'))).replace('__CORE__',json.dumps(core))); print('앱판',ver,len(h)//1024,'KB',len(man),'파일')
if __name__=='__main__':
    if sys.argv[1]=='pwa': pwa()
    else:
        h=page(); o=sys.argv[2]; os.makedirs(o,exist_ok=True)
        if 'test' in sys.argv[3:]: h=h.replace('/*__END__*/','window.__ev=s=>eval(s);')
        open(o+'/index.html','w',encoding='utf8').write(h); print('아티팩트판',ver,len(h)//1024,'KB',hashlib.sha256(h.encode()).hexdigest()[:16])
