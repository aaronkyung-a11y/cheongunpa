# 외전 네 장의 장면 그림 1단계: 놀이 엔진으로 장면을 꾸며 투명 바탕에 찍는다.  art4.py 장 [w h]  → assets/img4/<장>_<겹>.png
import sys,io,base64,os; sys.path.insert(0,'/home/claude/cgp/test')
from h import *; from bot3 import START; from PIL import Image
CUT=open(f'{R}/test/cut4.js').read().strip(); SC=open(f'{R}/test/art4.js').read().strip()
ch=int(sys.argv[1]); w,h=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (800,452); os.makedirs(f'{R}/assets/img4',exist_ok=True)
t=T(844,390); t.pg.wait_for_function('window.__cgp===1',timeout=60000); t.ev(START,[(16 if ch==17 else ch)-1,0,1]); ch==17 and t.ev("async()=>{await loadModel(LOOK('lvmeng').model);await new Promise(r=>setTimeout(r,1500))}"); t.ev(CUT); t.ev(SC); t.pg.wait_for_timeout(500)
for k in t.ev(f"()=>ART.ch{ch}.init()"):
    u=t.ev("([c,k,w,h])=>ART['ch'+c][k](w,h)",[ch,k,w,h]); im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))); im.save(f'{R}/assets/img4/{ch}_{k}.png'); open(f'{R}/assets/img4/{ch}_{k}.json','w').write(t.ev('()=>JSON.stringify(MARKS)')); print(ch,k,im.size,im.getchannel('A').getextrema())
t.end()
