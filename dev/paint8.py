# 새 장의 장면 그림 2단계: 엔진에서 찍은 장면(assets/img8/<id>.png) → 붓질 거르개·어두운 앞자락·화폭 결 → raw/s_<id>.webp
import sys,os,numpy as np,cv2
src=open('/home/claude/cgp/art4c.py').read(); exec(src[:src.index('def c15()')]); from PIL import Image
OPT={} # 아이디: (채도, 밝기, 감마, 앞자락 높이)
def go(k):
    im=cv2.imread(f'assets/img8/{k}.png').astype(np.float32); im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA) if im.shape[1]!=W else im; sa,ga,gm,low=OPT.get(k,(.86,1.12,.96,.86)); im=tone(im,sa,ga,gm); P=paint(im,7)*.6+paint(im,3)*.4; n=sum(map(ord,k)); base='#0b0a0c'
    q=noise(W,H,n,6,5,.35); y=np.arange(H,dtype=np.float32)[:,None]/H; e=low+(q-.5)*.3; m=np.clip((y-e)/.12,0,1)[...,None]; dry=noise(W,H,n+9,4,60,.12)[...,None]; m=np.clip(m-(1-m)*m*(dry-.45)*2.2,0,1); im=over(P*1.1,hx(base),m*.94); r=np.random.default_rng(n); sp=np.zeros((H,W),np.uint8)
    for _ in range(70): z=abs(r.normal())*2.2+.6; cv2.ellipse(sp,(int(r.uniform(0,W)*8),int((low*H+r.normal()*30-r.exponential(22))*8)),(int(z*r.uniform(1,2.6)*8),int(z*8)),r.uniform(-30,30),0,360,int(r.uniform(90,235)),-1,cv2.LINE_AA,3)
    im=over(im,hx(base),sp.astype(np.float32)[...,None]/255*.8); X=np.linspace(-1,1,W)[None,:]; Y=np.linspace(-1,1,H)[:,None]; v=np.clip((np.abs(X)**2.6*.7+np.abs(Y)**2.8*.42)+(noise(W,H,n+3,5,4)-.5)*.5,0,1)[...,None]; im=im*(1-v*.55)
    g=noise(W,H,n+5,4,90,.25)-.5; h=noise(W,H,n+6,3,240,1.)-.5; im=np.clip(im*(1+g[...,None]*.13+h[...,None]*.09),0,255).astype(np.uint8); im=cv2.addWeighted(im,1.4,cv2.GaussianBlur(im,(0,0),1.6),-.4,0); f=f'raw/s_{k}.webp'; Image.fromarray(im[...,::-1]).save(f,quality=80,method=6); print(k,os.path.getsize(f)//1024,'KB')
if __name__=='__main__':
    for k in sys.argv[1:]: go(k)
