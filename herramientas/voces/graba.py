import warnings; warnings.simplefilter('ignore')
import json,sys,os,time,numpy as np,soundfile as sf,wave,glob
YA=lambda v: os.path.isdir(R+'wav/'+v) and len(os.listdir(R+'wav/'+v))==35
R='/tmp/idi/voces/'; D=json.load(open(R+'frases.json')); col={l:i for i,l in enumerate(D['L'])}
def sal(v,k): os.makedirs(R+'wav/'+v,exist_ok=True); return f'{R}wav/{v}/{k}.wav'
if sys.argv[1]=='kokoro':
    from kokoro_onnx import Kokoro
    if not os.path.exists(R+'kokoro/v.npz'):
        np.savez(R+'kokoro/v.npz',**{os.path.basename(f)[:-4]:np.fromfile(f,dtype=np.float32).reshape(-1,1,256) for f in glob.glob(R+'kokoro/*.bin')}); 
    k=Kokoro(R+'kokoro/model.onnx',R+'kokoro/v.npz')
    for v,l,e in [('ef_dora','es','es'),('em_alex','es','es'),('bf_emma','en','en-gb'),('bf_isabella','en','en-gb'),('ff_siwis','fr','fr-fr'),('if_sara','it','it'),('im_nicola','it','it')]:
        if YA(f'{l}-{v}'): continue
        t=time.time()
        for i,f in enumerate(D['F']):
            a,s=k.create(f[col[l]].replace('CMR',{'es':'ce eme erre','en':'C M R','fr':'C M R','it':'ci emme erre'}[l]),voice=v,speed=0.95,lang=e); sf.write(sal(f'{l}-{v}',i),a,s)
        print(v,round(time.time()-t),flush=True)
else:
    from piper import PiperVoice, SynthesisConfig
    for f in sorted(glob.glob(R+'piper/*.onnx')):
        n=os.path.basename(f)[:-5]; l=n[:2]
        if YA(f'{l}-{n[6:]}'): continue
        t=time.time(); v=PiperVoice.load(f)
        for i,fr in enumerate(D['F']):
            with wave.open(sal(f'{l}-{n[6:]}',i),'wb') as w: v.synthesize_wav(fr[col[l]],w,syn_config=SynthesisConfig(length_scale=1.1))
        print(n,round(time.time()-t),flush=True)
