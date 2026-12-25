# 작은 그림을 한 장에 모은다(파일 수 줄이기): 이야기 장 카드 → b/th_ch.webp, 전장 카드 → b/th_st.webp
from PIL import Image
CH=[f'ch{i:02d}' for i in range(1,15)]; ST=['guangzong','hulao','changan','wancheng','xiaopei','xiapi','baima','changban','chibi','tongguan','ruxu','hefei','maicheng','wuzhang']
for out,src,K,w,h in (('th_ch','s_%st',CH,210,312),('th_st','t_%s',ST,448,252)):
    W=Image.new('RGB',(w*7,h*2))
    for i,k in enumerate(K): im=Image.open(f'assets/th/{src%k}.webp').convert('RGB'); W.paste(im if im.size==(w,h) else im.resize((w,h),Image.LANCZOS),(i%7*w,i//7*h))
    W.save(f'b/{out}.webp',quality=84,method=6)
