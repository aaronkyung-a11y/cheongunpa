# 크레딧 없이 새 대사 만들기: 이미 있는 장수 목소리(a/v_*.mp3, a/n_*.mp3)를 본보기로 삼아 새 중국어 문장을 읽힌다 (ZipVoice, sherpa-onnx)
import glob,json,sys,os,re,numpy as np,sherpa_onnx as so
from aud_build import pcm
D='/tmp/tts/xf/sherpa-onnx-zipvoice-distill-zh-en-emilia/'; E='/tmp/tts/x8/sherpa-onnx-zipvoice-distill-int8-zh-en-emilia/'; J=json.JSONDecoder().raw_decode
def tabs():
    V,X,L={}, {}, {}
    for f in sorted(glob.glob('src/09*.js')):
        t=open(f).read()
        for m in re.finditer(r'(?:const |Object\.assign\()(VOP|VOX|LINES)(?:=|, | = )',t): {'VOP':V,'VOX':X,'LINES':L}[m[1]].update(J(t[m.end():].lstrip())[0])
    t=open('src/09d-story.js').read(); C=J(t[t.index('const CHS=')+10:])[0]; return V,X,L,C
class TTS:
    def __init__(s):
        s.t=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(zipvoice=so.OfflineTtsZipvoiceModelConfig(tokens=E+'tokens.txt',encoder=D+'text_encoder.onnx',decoder=D+'fm_decoder.onnx',vocoder='/tmp/tts/vocos_24khz.onnx',lexicon=E+'lexicon.txt'),num_threads=2)))
        d=glob.glob('/tmp/asr/x_sherpa-onnx-sense*/*')[0]; s.r=so.OfflineRecognizer.from_sense_voice(model=d+'/model.int8.onnx',tokens=d+'/tokens.txt',language='zh',use_itn=False,num_threads=2)
        s.e=so.SpeakerEmbeddingExtractor(so.SpeakerEmbeddingExtractorConfig(model='/tmp/tts/spk.onnx',num_threads=2)); s.V,s.X,s.L,s.C=tabs(); s.c={}
    def clip(s,f,a,d): # a/파일의 한 토막(24k)
        if f not in s.c: s.c[f]=pcm(f'raw/{f}.mp3' if os.path.exists(f'raw/{f}.mp3') else f'a/{f}.mp3',1,24000)
        return s.c[f][int(a*24000):int((a+d)*24000)].astype(np.float32)
    def ref(s,k,i): # 본보기: 장수의 i째 줄 / nar:ch14의 i째 줄
        if k.startswith('n_'): c=next(c for c in s.C if 'n_'+c['id']==k); return s.clip(k,*s.X[k][i]),(c['pro']+c['epi'])[i][0]
        return s.clip('v_'+k,*s.V[k][i]),s.L[k][i][0]
    def say(s,text,ref,speed=1.0,steps=8):
        x,t=ref; pk=np.abs(x).max(); o=s.t.generate(text,t,(x/pk*.9).tolist(),24000,speed,steps); return np.array(o.samples,np.float32)
    def hear(s,x,sr=24000): q=s.r.create_stream(); q.accept_waveform(sr,np.concatenate([np.zeros(sr//4,np.float32),x,np.zeros(sr//3,np.float32)])); s.r.decode_stream(q); return q.result.text
    def emb(s,x,sr=24000): q=s.e.create_stream(); q.accept_waveform(sr,x); q.input_finished(); v=np.array(s.e.compute(q)); return v/np.linalg.norm(v)
