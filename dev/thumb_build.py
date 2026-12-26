# 작은 그림을 한 장에 모은다(파일 수 줄이기): 이야기 장 카드 → b/th_ch.webp(때의 순서대로 12칸씩), 전장 카드 → b/th_st.webp
from PIL import Image
import os,saga
R='/home/claude/cgp/'; CH=sorted(saga.META,key=lambda k:saga.META[k][1]); ST=['guangzong','hulao','changan','wancheng','xiaopei','xiapi','baima','changban','chibi','tongguan','ruxu','hefei','maicheng','wuzhang']
CROP=getattr(saga,'CROP',{}) # 장 → 세로로 자를 때의 가로 자리(0~1)
def card(k,w,h):
    t=f'{R}assets/th/s_{k}t.webp'; f=f'{R}raw/s_{k}.webp'
    if os.path.exists(t): im=Image.open(t).convert('RGB')
    elif os.path.exists(f): im=Image.open(f).convert('RGB'); W,H=im.size; cw=int(H*w/h); x=int((W-cw)*CROP.get(k,.5)); im=im.crop((x,0,x+cw,H))
    else: im=Image.new('RGB',(w,h),(38,32,28))
    return im if im.size==(w,h) else im.resize((w,h),Image.LANCZOS)
w,h=150,222; W=Image.new('RGB',(w*12,h*((len(CH)+11)//12)))
for i,k in enumerate(CH): W.paste(card(k,w,h),(i%12*w,i//12*h))
W.save(R+'b/th_ch.webp',quality=82,method=6); print('장',len(CH),os.path.getsize(R+'b/th_ch.webp')//1024,'KB')
if not os.path.exists(R+'b/th_st.webp'):
    w,h=448,252; W=Image.new('RGB',(w*7,h*2))
    for i,k in enumerate(ST): im=Image.open(f'{R}assets/th/t_{k}.webp').convert('RGB'); W.paste(im if im.size==(w,h) else im.resize((w,h),Image.LANCZOS),(i%7*w,i//7*h))
    W.save(R+'b/th_st.webp',quality=84,method=6)
