# GitHub Pages 판(설치형 앱)을 dist/ 에 만든다
import os,shutil,hashlib,json,glob,re
R='/home/claude/cgp'; D=R+'/dist'; ver=open(R+'/VERSION').read().strip(); g=D+'/.git'; keep=os.path.exists(g)
for x in os.listdir(D) if os.path.exists(D) else []:
    if x!='.git': p=D+'/'+x; shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
os.makedirs(D,exist_ok=True); rd=lambda f:open(R+'/'+f).read()
h=rd('index.html')
for m,f in (('<!--PWA_HEAD-->','pwa/head.html'),('<!--PWA_LOGO-->','pwa/logo.html'),('<!--PWA_BTN-->','pwa/btn.html'),('<!--PWA_END-->','pwa/end.html')): assert m in h,m; h=h.replace(m,rd(f).strip().replace('__VER__',ver))
h=h.replace("/*PWA_LIB*/","new URL('lib/three.module.min.js', location.href).href, "); h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h)
open(D+'/index.html','w').write(h)
os.makedirs(D+'/js',exist_ok=True); shutil.copy(R+'/pwa/count.js',D+'/js/') # 집계(앱 주소 판에만)
for d in ('a','b','m','icons','lib'): shutil.copytree(R+'/'+d,D+'/'+d,ignore=shutil.ignore_patterns('pos.json'))
shutil.copy(R+'/manifest.webmanifest',D); open(D+'/.nojekyll','w').close()
man={}
for d in ('a','b','m','icons','lib','js'):
    for f in sorted(glob.glob(f'{D}/{d}/*')): man[os.path.relpath(f,D)]=hashlib.sha1(open(f,'rb').read()).hexdigest()[:10]
man['manifest.webmanifest']=hashlib.sha1(open(D+'/manifest.webmanifest','rb').read()).hexdigest()[:10]
core=['lib/three.module.min.js','lib/three.core.min.js','manifest.webmanifest','icons/icon-192.png']
open(D+'/sw.js','w').write(rd('pwa/sw.js').replace('__VER__',ver).replace('__MAN__',json.dumps(man,separators=(',',':'))).replace('__CORE__',json.dumps(core)))
for f in ('README.md','CHANGELOG.md','VERSION'): 
    if os.path.exists(R+'/'+f): shutil.copy(R+'/'+f,D)
os.makedirs(D+'/dev',exist_ok=True); shutil.copy(R+'/pwa/nettest.html',D+'/dev/'); shutil.copytree(R+'/src',D+'/dev/src'); shutil.copytree(R+'/pwa',D+'/dev/pwa')
for f in 'build.py build_pwa.py conv.py bake.py horse.py prop.py sol_lo.py simp.mjs img_build.py aud_build.py vo_build.py vo2_build.py voices.py story.py seg.py head.py heads.sh sol_head.py face_lm.py simph.mjs hit_build.py scn_build.py vo3_build.py headfit.py recolor.py vo4_build.py legcut.py rel.py tts.py tale4.py vo5_build.py art4c.py kuwa.c thumb_build.py saga.py vo8_build.py paint8.py'.split(): shutil.copy(R+'/'+f,D+'/dev/')
os.makedirs(D+'/dev/art4',exist_ok=True); [shutil.copy(f'{R}/test/{f}',D+'/dev/art4/') for f in ('art4.py','art4.js','cut4.js','pic8.py','pic8.js','pic8_spec.py')]
os.makedirs(D+'/versions',exist_ok=True)
for d in sorted(glob.glob(R+'/versions/src-v*')): shutil.copytree(d,D+'/versions/'+os.path.basename(d))
for d in sorted(glob.glob(R+'/versions/cheongunpa-v*')): shutil.copy(d if d.endswith('.html') else d+'/index.html',D+'/versions/index-'+os.path.basename(d).replace('cheongunpa-','').replace('.html','')+'.html')
print('dist',sum(os.path.getsize(os.path.join(a,f)) for a,_,c in os.walk(D) if '.git' not in a for f in c)//1048576,'MB',len(man),'파일')
