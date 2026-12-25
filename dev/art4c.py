# 외전 네 장의 장면 그림 2단계: 하늘 그림 + 장면 + 빛·비·화살 → 붓질 거르개 → 어둡고 거친 앞자락 → b/s_chNN.webp, 작은 그림 b/s_chNNt.webp
import numpy as np, cv2, subprocess, json, sys, os
W,H=1600,904; I='assets/img4/'; rg=np.random.default_rng(7)
KU='/tmp/kuwa'
if not os.path.exists(KU): subprocess.run(['gcc','-O3','-march=native','-ffast-math','-o',KU,'kuwa.c','-lm'],check=True)
hx=lambda h:np.array([int(h[i:i+2],16) for i in (5,3,1)],np.float32)
def noise(w,h,seed=1,oc=5,base=3,ax=1.0):
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32); a=1;t=0
    for k in range(oc): n=base*2**k; g=r.random((max(2,int(n*h/w*ax)+2),n+2)).astype(np.float32); o+=a*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC); t+=a; a*=.55
    return o/t
def sky(k,x0=0.,y0=0.,z=1.,flip=0):
    s=cv2.imread(f'b/sky_{k}.webp'); 
    if flip: s=s[:,::-1]
    h,w=s.shape[:2]; cw=w/z; ch=cw*H/W; 
    if ch>h: ch=h; cw=ch*W/H
    x=(w-cw)*x0; y=(h-ch)*y0; return cv2.resize(s[int(y):int(y+ch),int(x):int(x+cw)],(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)
def fg(k):
    a=cv2.imread(f'{I}{k}.png',cv2.IMREAD_UNCHANGED).astype(np.float32); return a[...,:3],a[...,3:]/255
over=lambda b,c,a:b*(1-a)+c*a
def grad(y0,y1): return np.clip((np.arange(H,dtype=np.float32)-y0)/(y1-y0),0,1)[:,None,None]
def tone(im,sat=1,gain=1,gam=1,tint=None,k=0):
    g=im@np.array([.11,.59,.3],np.float32); im=g[...,None]+(im-g[...,None])*sat; im=255*np.clip(im/255*gain,0,1)**gam
    if tint is not None: t=hx(tint); im=im*(1-k)+(g[...,None]/255*t)*k*1.6
    return im
def glow(im,x,y,r,c,k): # 더하는 빛
    R=int(r*3); x0,x1,y0,y1=max(0,int(x-R)),min(W,int(x+R)),max(0,int(y-R)),min(H,int(y+R)); 
    if x1<=x0 or y1<=y0: return
    X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)); d=((X-x)**2+(Y-y)**2)/(r*r); im[y0:y1,x0:x1]+=np.exp(-d*1.6)[...,None].astype(np.float32)*hx(c)*k
def flame(im,x,y,s,seed): # 붓으로 찍은 불꽃
    r=np.random.default_rng(seed)
    for c,k in (('#b03a08',1.),('#ff8a1e',.72),('#ffd98a',.42)):
        m=np.zeros((H,W),np.uint8); w=s*.42*k; h=s*1.25*k; p=[(x-w,y),(x-w*.9,y-h*.35),(x-w*.25+r.normal()*s*.06,y-h*.75),(x+r.normal()*s*.12,y-h*1.15),(x+w*.45,y-h*.6),(x+w,y-h*.28),(x+w*.8,y+s*.06),(x-w*.6,y+s*.06)]
        cv2.fillPoly(m,[np.int32(np.array(p)*8)],255,cv2.LINE_AA,3); a=cv2.GaussianBlur(m,(0,0),max(.6,s*.05)).astype(np.float32)[...,None]/255; im[:]=over(im,hx(c),a*.95)
def paint(im,R): 
    u=np.clip(im,0,255).astype(np.uint8); return np.frombuffer(subprocess.run([KU,str(W),str(H),str(R)],input=u.tobytes(),stdout=subprocess.PIPE,check=True).stdout,np.uint8).reshape(H,W,3).astype(np.float32)
def finish(im,k,base='#0b0a0c',low=.80,th=None,tz=1.,strokes=1):
    # 거친 붓으로 덮은 앞자락, 가장자리 어둠, 화폭 결
    n=noise(W,H,k,6,5,.35); y=np.arange(H,dtype=np.float32)[:,None]/H; e=low+(n-.5)*.34; m=np.clip((y-e)/.13,0,1)[...,None]; dry=noise(W,H,k+9,4,60,.12)[...,None]; m=np.clip(m*(1.0-.0*dry)-(1-m)*m*(dry-.45)*2.2,0,1); im=over(im*1.16,hx(base),m*.93); r=np.random.default_rng(k); sp=np.zeros((H,W),np.uint8)
    for _ in range(260): q=abs(r.normal())*2.2+.6; cv2.ellipse(sp,(int(r.uniform(0,W)*8),int((low*H+r.normal()*34-r.exponential(26))*8)),(int(q*r.uniform(1,2.6)*8),int(q*8)),r.uniform(-30,30),0,360,int(r.uniform(90,235)),-1,cv2.LINE_AA,3)
    im=over(im,hx(base),sp.astype(np.float32)[...,None]/255*.85)
    X=np.linspace(-1,1,W)[None,:]; Y=np.linspace(-1,1,H)[:,None]; v=np.clip((np.abs(X)**2.6*.75+np.abs(Y)**2.8*.5)+(noise(W,H,k+3,5,4)-.5)*.5,0,1)[...,None]; im=im*(1-v*.62)
    g=noise(W,H,k+5,4,90,.25)-.5; h=noise(W,H,k+6,3,240,1.)-.5; im=im*(1+g[...,None]*.16+h[...,None]*.10)
    im=np.clip(im,0,255); 
    # 살짝 또렷하게
    im=cv2.addWeighted(im.astype(np.uint8),1.35,cv2.GaussianBlur(im.astype(np.uint8),(0,0),1.6),-.35,0)
    from PIL import Image
    p=Image.fromarray(im[...,::-1]); p.save(f'b/s_ch{k}.webp',quality=82,method=6); tw=H/tz*210/312; x=th*W; y0=(H-H/tz)*.45; x=min(max(x,tw/2),W-tw/2); p.crop((int(x-tw/2),int(y0),int(x+tw/2),int(y0+H/tz))).resize((210,312),Image.LANCZOS).save(f'b/s_ch{k}t.webp',quality=84,method=6); print(k,os.path.getsize(f'b/s_ch{k}.webp')//1024,'KB',os.path.getsize(f'b/s_ch{k}t.webp')//1024,'KB')
def lines(n,a,ln,sp,seed,w=1,area=(0,0,W,H)): # 빗줄기·화살비 바탕
    r=np.random.default_rng(seed); m=np.zeros((H,W),np.uint8)
    for _ in range(n):
        x=r.uniform(area[0]-200,area[2]+200); y=r.uniform(area[1]-100,area[3]); l=ln*r.uniform(.5,1.5); t=a+r.normal()*sp; cv2.line(m,(int(x*8),int(y*8)),(int((x+np.cos(t)*l)*8),int((y+np.sin(t)*l)*8)),int(r.uniform(90,255)),w,cv2.LINE_AA,3)
    return m.astype(np.float32)[...,None]/255
def c15():
    s=tone(sky('hefei',.62,.55,1.18),.62,.92,1.05); c,a=fg('15_main'); c=tone(c,.62,.86,1.12); M=json.load(open(I+'15_main.json')); im=over(s,hx('#39465a'),grad(230,500)*.55); im=over(im,c,a); L=np.zeros_like(im)
    for x,y,d in M: glow(L,x,y-14,150/d*4.2,'#ff9a3a',.20); glow(L,x,y-10,60/d*4.2,'#ffb868',.55); glow(L,x,y+130/d*3,190/d*4,'#ff8a2a',.16)
    im+=L*(.35+im/255*1.5)
    for i,(x,y,d) in enumerate(sorted(M,key=lambda m:-m[2])): flame(im,x,y+3,300/d,i)
    im=over(im,hx('#9fb0c8'),lines(420,1.75,70,.03,3)*.22); P=paint(im,7)*.72+paint(im,3)*.28; Z=np.zeros_like(P)
    for x,y,d in M: glow(Z,x,y-20,90/d*4,'#ff9a40',.30)
    P+=Z; r=np.random.default_rng(4)
    for _ in range(46): x,y=r.uniform(120,1500),r.uniform(120,620); cv2.line(P,(int(x),int(y)),(int(x+r.uniform(-5,5)),int(y-r.uniform(2,9))),(60,150,255),int(r.integers(1,3)),cv2.LINE_AA)
    finish(P,15,'#0a0b0e',.83,.50,1.12)
def c16():
    s=tone(sky('changban',.30,1.,1.25),1.05,1.0,1.0); c,a=fg('16_a'); c=tone(c,.62,.80,1.15); im=over(s,hx('#6a4c44'),grad(200,470)*.6); im=over(im,c,a)
    d=np.clip(noise(W,H,5,5,4,.6)-.36,0,1)*2.2; band=np.exp(-((np.arange(H)-510)/70.)**2)[:,None]; im=over(im,hx('#8a5c44'),(d*band)[...,None].astype(np.float32)*.55)
    P=paint(im,7)*.72+paint(im,3)*.28; A=np.zeros((H,W),np.uint8); r=np.random.default_rng(12)
    for i in range(64): # 하늘을 덮는 화살
        z=r.uniform(.35,1)**1.6; x=r.uniform(-60,1560); y=r.uniform(-20,370-110*z); t=np.deg2rad(38+r.normal()*5+ (x-800)*.004); l=130*z; x1,y1=x+np.cos(t)*l,y+np.sin(t)*l; cv2.line(A,(int(x*8),int(y*8)),(int(x1*8),int(y1*8)),int(150+100*z),max(1,int(3*z)),cv2.LINE_AA,3); cv2.line(A,(int(x*8),int(y*8)),(int((x+np.cos(t)*l*.16)*8),int((y+np.sin(t)*l*.16)*8)),int(150+100*z),max(1,int(7*z)),cv2.LINE_AA,3)
    P=over(P,hx('#120c0c'),A.astype(np.float32)[...,None]/255*.92); finish(P,16,'#0c0908',.86,.42,1.12)
def c17():
    s=tone(sky('ruxu',.62,0.,1.12),.8,1.05,.95); M=json.load(open(I+'17_a.json')); hz=int(M[0][1]); c,a=fg('17_a'); rc,ra=fg('17_ar'); rc,ra=rc[::-1],ra[::-1]; c=tone(c,.72,.72,1.15); rc=tone(rc,.6,.42,1.1)
    # 하늘의 땅끝을 물끝에 맞춘다
    sh=cv2.imread('b/sky_ruxu.webp'); h0=int(sh.shape[0]*.905); up=sh[:h0]; cw=up.shape[0]*W/hz; x0=int(sh.shape[1]*.60-cw*.70); x0=max(0,min(x0,int(sh.shape[1]-cw))); S=np.zeros((H,W,3),np.float32); S[:hz]=cv2.resize(up[:,x0:int(x0+cw)],(W,hz),interpolation=cv2.INTER_CUBIC); S=tone(S,.85,1.15,.92)
    R=cv2.resize(S[:hz][::-1],(W,H-hz)) ; w=np.zeros((H,W,3),np.float32); w[hz:]=R*.62+hx('#0c1826')*.38
    im=w.copy(); im[:hz]=S[:hz]; t=np.clip((np.arange(H,dtype=np.float32)-hz)/(H-hz),0,1)[:,None]; n1=noise(W,H,31,5,14,3.2)-.5; dx=(n1*(8+t*60)).astype(np.float32); X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); cv2.setNumThreads(2)
    rm=lambda q,k=1:cv2.remap(q.astype(np.float32),X+dx*k,Y+dx*.25*k,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); wm=(Y>=hz)[...,None]; im=np.where(wm,rm(im),im); rr=rm(rc*ra); rA=rm(ra); rA=rA if rA.ndim==3 else rA[...,None]; im=np.where(wm,im*(1-rA*.86)+rr*.86,im)
    # 달빛 길과 물결 반짝임
    mx=1600*.70; g=np.exp(-((X-mx)/(40+t*300))**2)*np.clip(noise(W,H,8,4,42,7.)-.5,0,1)*5*(Y>hz); im+=np.clip(g,0,1)[...,None].astype(np.float32)*hx('#b4c8e4')*.5
    im=over(im,hx('#33445c'),np.exp(-((Y-hz)/26)**2)[...,None].astype(np.float32)*.55); im=over(im,c,a); mist=np.exp(-((Y-hz-26)/34)**2)*np.clip(noise(W,H,77,5,5,.5)-.35,0,1)*2; im=over(im,hx('#4a5c76'),mist[...,None].astype(np.float32)*.5)
    # 언덕 위 봉화대: 아직 불이 없다
    L=np.zeros_like(im); 
    for x,y,d in M[1:]: glow(L,x,y,240/d*2.6,'#ff9a48',.20); glow(L,x,y,70/d*2.6,'#ffc27a',.6)
    m=np.zeros((H,W),np.uint8); r=np.random.default_rng(3); xs=np.arange(1050,W+20,14); hh=np.interp(xs,[1050,1180,1330,1440,1620],[0,34,92,120,138]); cv2.fillPoly(m,[np.int32([(1050,hz+4)]+[(x,hz-h+r.normal()*3) for x,h in zip(xs,hh)]+[(W,hz+4)])],255,cv2.LINE_AA); cv2.rectangle(m,(1418,hz-196),(1462,hz-110),255,-1); cv2.rectangle(m,(1408,hz-206),(1472,hz-192),255,-1); [cv2.rectangle(m,(x,hz-218),(x+10,hz-204),255,-1) for x in (1408,1435,1462)]; m=cv2.GaussianBlur(m,(0,0),1.2).astype(np.float32)[...,None]/255; h_=im.copy(); im=over(im,hx('#0b1420'),m*(1-a)*.97)
    im+=L*(.4+im/255*1.4); 
    for i,(x,y,d) in enumerate(M[1:]): cv2.circle(im,(int(x),int(y)),max(2,int(80/d)),(150,215,255),-1,cv2.LINE_AA); cv2.circle(im,(int(x),int(y)),max(3,int(90/d)),(60,130,220),1,cv2.LINE_AA)
    P=paint(im,7)*.72+paint(im,3)*.28; Z=np.zeros_like(P); [glow(Z,x,y,110/d*2.6,'#ff9a48',.32) for x,y,d in M[1:]]; [glow(Z,x,2*hz-y+(y-hz)*0+60/d*8,60/d*2.6,'#ff8a38',.10) for x,y,d in M[1:]]; finish(P+Z,17,'#070a10',.93,.45,1.12)
def c18():
    s=tone(sky('hulao',.55,.9,1.15),.55,.92,1.05); c,a=fg('18_a'); c=tone(c,.62,.86,1.12); im=over(s,hx('#7a8492'),grad(230,540)*.6); im=over(im,c,a)
    d=np.clip(noise(W,H,15,5,4,.6)-.38,0,1)*2.2; band=np.exp(-((np.arange(H)-500)/60.)**2)[:,None]; im=over(im,hx('#8a94a2'),(d*band)[...,None].astype(np.float32)*.6)
    P=paint(im,7)*.72+paint(im,3)*.28; r=np.random.default_rng(5)
    for _ in range(260): x,y,q=r.uniform(0,W),r.uniform(0,800),r.uniform(.8,3.2); cv2.circle(P,(int(x*8),int(y*8)),int(q*8),(225,222,216),-1,cv2.LINE_AA,3)
    finish(P,18,'#0b0c10',.88,.42,1.12)
for k in sys.argv[1:] or ['15','16','17','18']: globals()['c'+k]()
