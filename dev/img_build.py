# 이야기 그림·새 하늘·새 바닥 → b/*.webp, 앱 아이콘
from PIL import Image; import numpy as np, os, cv2
for k in ['ch%02d'%i for i in range(1,15)]+['pro','epi','camp']:
    im=Image.open(f'assets/st/{k}.png').convert('RGB'); w=1600; im.resize((w,round(w*im.height/im.width)),Image.LANCZOS).save(f'b/s_{k}.webp',quality=76,method=6)
F=dict(ch01=.58,ch02=.56,ch03=.27,ch04=.4,ch05=.44,ch06=.43,ch07=.3,ch08=.33,ch09=.33,ch10=.36,ch11=.42,ch12=.36,ch13=.42,ch14=.37)
for k,c in F.items():
    im=Image.open(f'assets/st/{k}.png').convert('RGB'); h=im.height; w=int(h*.62); x=int(min(max(im.width*c-w/2,0),im.width-w)); im.crop((x,0,x+w,int(h*.92))).resize((210,312),Image.LANCZOS).save(f'b/s_{k}t.webp',quality=78,method=6)
for k in 'guangzong changan wancheng xiaopei xiapi baima tongguan ruxu'.split(): Image.open(f'assets/bg/sky_{k}.png').convert('RGB').resize((2048,878),Image.LANCZOS).save(f'b/sky_{k}.webp',quality=80,method=6)
for k in ('stone','loess'):
    a=np.asarray(Image.open(f'assets/bg/g_{k}.png').convert('RGB')).astype(np.float32); n=a.shape[0]; m=96
    for ax in (0,1): # 이음매 섞기
        r=np.roll(a,n//2,ax); t=np.clip((np.minimum(np.arange(n),n-1-np.arange(n)))/m,0,1); t=t*t*(3-2*t); t=t[:,None,None] if ax==0 else t[None,:,None]
        if k=='loess': a=a*t+r*(1-t)
    lo=cv2.GaussianBlur(a,(0,0),90,borderType=cv2.BORDER_WRAP if False else cv2.BORDER_REFLECT); a=np.clip(a-(lo-lo.mean((0,1)))*.7,0,255); Image.fromarray(a.astype(np.uint8)).save(f'b/g_{k}.webp',quality=84,method=6)
    g=cv2.GaussianBlur(a.mean(2),(0,0),1.1)/255; dx=np.roll(g,-1,1)-np.roll(g,1,1); dy=np.roll(g,-1,0)-np.roll(g,1,0); s=5 if k=='stone' else 6; N=np.dstack([-dx*s,dy*s,np.ones_like(g)]); N/=np.linalg.norm(N,axis=2,keepdims=True); Image.fromarray(((N*.5+.5)*255).astype(np.uint8)).resize((512,512),Image.LANCZOS).save(f'b/g_{k}_n.webp',quality=80,method=6)
os.makedirs('icons',exist_ok=True); ic=Image.open('assets/st/icon.png').convert('RGB')
for s in (180,192,512): ic.resize((s,s),Image.LANCZOS).save(f'icons/icon-{s}.png')
m=Image.new('RGB',(512,512),(20,8,8)); q=ic.resize((512,512),Image.LANCZOS); m.paste(q,(0,0)); m.save('icons/maskable-512.png')
print(sum(os.path.getsize('b/'+f) for f in os.listdir('b'))//1024,'KB',{f:os.path.getsize('b/'+f)//1024 for f in sorted(os.listdir('b')) if f[:2]=='s_' })
