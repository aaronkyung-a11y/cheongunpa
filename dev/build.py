import re,sys,glob,os
R='/home/claude/cgp'
ver=open(R+'/VERSION').read().strip() if os.path.exists(R+'/VERSION') else '0.1'
html=open(R+'/src/index.src.html').read()
js=''.join(open(f).read()+'\n' for f in sorted(glob.glob(R+'/src/[0-9]*.js')))
import hashlib,json
fp={f'{d}/{os.path.basename(f)}':[hashlib.sha1(open(f,'rb').read()).hexdigest()[:10],os.path.getsize(f)] for d in 'abm' for f in sorted(glob.glob(f'{R}/{d}/*')) if not f.endswith('pos.json')}
js=js.replace('__VER__',ver).replace('__FP__',json.dumps(fp,separators=(',',':')))
out=html.replace('/*__JS__*/',js).replace('__VER__',ver)
open(R+'/index.html','w').write(out); open(R+'/index.test.html','w').write(out.replace('/*__END__*/','window.__ev=s=>eval(s);')); print('built',len(out)//1024,'KB')
