# 새 장의 장면 그림 1단계: pic8.py 아이디 …  → assets/img8/<id>.png
import sys,json,os; sys.path.insert(0,'/home/claude/cgp/test')
from h import *; from pic8_spec import SPEC
os.makedirs(f'{R}/assets/img8',exist_ok=True); JS=open(f'{R}/test/pic8.js').read()
for i in sys.argv[1:]:
    t=T(1600,904); t.pg.wait_for_function('window.__cgp===1',timeout=60000); o=dict(SPEC[i]); o['id']=o.get('id',i); print(i,t.ev(JS,o)); t.pg.wait_for_timeout(700); t.ev('()=>{frame(1/60);return 1}'); t.pg.screenshot(path=f'{R}/assets/img8/{i}.png'); e=[l[:300] for l in t.log if 'GPU' not in l and '404' not in l]; print(e[:3]) if e else 0; t.b.close(); t.p.stop()
