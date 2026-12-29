# repite las frases dudosas con otras variaciones y se queda con la que mejor se entiende
import json,wave,sys,os,shutil; sys.argv=[sys.argv[0]]+sys.argv[1:]; A=sys.argv[1:]; sys.argv=['x']
exec(open('/tmp/idi/voces/gen/oye2.py').read().split("for d in sys.argv")[0])
from piper_tts import PiperVoice, SynthesisConfig
def nota(f,l,ref):
    s,_=m.transcribe(lee(f),language=l,beam_size=1,condition_on_previous_text=False); t=' '.join(q.text.strip() for q in s); return round(100*(1-difflib.SequenceMatcher(None,ll(ref),ll(t),autojunk=False).ratio())),t
for a in A:
    d,ns=a.split(':'); l=d[:2]; q=[x for x in os.listdir(R+'piper') if x.startswith(l+'_') and d[3:] in x and x.endswith('.onnx')][0]; v=PiperVoice.load(R+'piper/'+q)
    for n in map(int,ns.split(',')):
        ref=D['F'][n][col[l]]; o=f'{R}wav/{d}/{n}.wav'; b=nota(o,l,ref); print(d,n,ref,'| antes',b,flush=True); mejor=(b[0],None)
        for k,(ls,ns_) in enumerate([(1.2,.5),(1.25,.333),(1.15,.667),(1.3,.2)]):
            if mejor[0]==0: break
            f=f'/tmp/idi/voces/t{k}.wav'
            with wave.open(f,'wb') as w: v.synthesize_wav(ref,w,syn_config=SynthesisConfig(length_scale=ls,noise_scale=ns_))
            x=nota(f,l,ref); print('   ',k,x,flush=True)
            if x[0]<mejor[0]: mejor=(x[0],f'/tmp/idi/voces/b{k}.wav'); shutil.copy(f,mejor[1])
        if mejor[1]: shutil.copy(mejor[1],o); print('   cambiada',mejor)
