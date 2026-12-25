# 몸 그림의 얼굴과 정밀 머리의 얼굴에서 이목구비를 찾아, head.py에 넣을 맞춤 값(크기·자리)을 구한다: headfit.py 장수 …
import sys,io,json,http.server,threading,functools,subprocess,numpy as np
from playwright.sync_api import sync_playwright
sys.path.insert(0,'/home/claude/cgp/test'); from glb import read,acc
R='/home/claude/cgp'; S=900; Z=.24; ks=sys.argv[1:]
H=open(R+'/test/ortho.py').read().split("H='''")[1].split("'''")[0]%(S,S); H=H.replace('OrthographicCamera(-1.05,1.05,1.05,-1.05,.01,20)',f'OrthographicCamera(-{Z},{Z},{Z},-{Z},.01,20)').replace('o.position.copy(m).multiplyScalar(-1);','o.position.set(0,-window.Y,0);')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
    def do_GET(s):
        if s.path=='/v': s.send_response(200); s.send_header('content-type','text/html'); s.end_headers(); s.wfile.write(H.encode())
        else: super().do_GET()
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=R)); threading.Thread(target=sv.serve_forever,daemon=True).start(); C={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':S,'height':S}); g.goto(f'http://127.0.0.1:{sv.server_port}/v'); g.wait_for_function('window.ok===1')
    for k in ks: d=json.load(open(f'{R}/assets/m04/{k}.json'))['d']; y=d['hy']+d['sp']+d['ch']+d['nk']+d['hd']+.06; C[k]=y; g.evaluate('y=>{window.Y=y}',y); g.evaluate('u=>window.load(u)',f'/assets/glb/{k}.glb'); g.screenshot(path=f'/tmp/hf_{k}.png')
code='''import mediapipe as mp,cv2,sys,json
fm=mp.solutions.face_mesh.FaceMesh(static_image_mode=True,max_num_faces=1,refine_landmarks=True,min_detection_confidence=.1); o={}
for k in sys.argv[1:]:
    im=cv2.imread(f'/tmp/hf_{k}.png'); r=fm.process(cv2.cvtColor(cv2.convertScaleAbs(im,alpha=1.35,beta=15),cv2.COLOR_BGR2RGB)); o[k]=[[p.x,p.y] for p in r.multi_face_landmarks[0].landmark] if r.multi_face_landmarks else None
print(json.dumps(o))'''
o=json.loads(subprocess.run(['/tmp/v311/bin/python','-c',code,*ks],capture_output=True,text=True).stdout.strip().split('\n')[-1]); LM=json.load(open(R+'/assets/head/lmo.json')); CT=json.load(open(R+'/assets/head/ctr.json')); PT=[33,133,362,263,1,61,291,152,10,234,454,168]
for k in ks:
    if not o[k]: print(k,'얼굴 못 찾음'); continue
    a=np.array(LM[k])[PT]; A=np.c_[(a[:,0]*2-1)*1.05+CT[k][0],(1-a[:,1]*2)*1.05+CT[k][1]]; e=np.array(o[k])[PT]; E=np.c_[(e[:,0]*2-1)*Z,(1-e[:,1]*2)*Z+C[k]]
    a0,e0=A.mean(0),E.mean(0); s=((A-a0)*(E-e0)).sum()/((A-a0)**2).sum(); t=e0-a0*s; r=np.abs(A*s+t-E).max()
    def zs(path,xy,rad):
        j,bb=read(path); P=acc(j,bb,j['meshes'][0]['primitives'][0]['attributes']['POSITION']).astype(float); m=np.hypot(P[:,0]-xy[0],P[:,1]-xy[1])<rad; return np.percentile(P[m][:,2],98)
    # 두 뺨·이마에서 앞면 깊이를 견준다
    q=[4,7,8,11]; zb=np.median([zs(f'{R}/assets/glb/{k}.glb',E[i],.018) for i in (4,11)]); zh=np.median([zs(f'{R}/assets/head/r_{k}.glb',A[i],.018/s) for i in (4,11)]); print(k,'fix=[%.3f,%.3f,%.3f,%.3f,0]'%(s,t[0],t[1],zb-zh*s),'어긋남 %.1fmm'%(r*1000))
