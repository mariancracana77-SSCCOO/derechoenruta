import json,wave,os
from piper_tts import PiperVoice, SynthesisConfig
R='/tmp/idi/voces/'; D=json.load(open(R+'frases.json')); c=D['L'].index('cs'); v=PiperVoice.load(R+'piper/cs_CZ-jirka-medium.onnx'); os.makedirs(R+'wav/cs-jirka-rapido',exist_ok=True)
for i,f in enumerate(D['F']):
    with wave.open(f'{R}wav/cs-jirka-rapido/{i}.wav','wb') as w: v.synthesize_wav(f[c],w,syn_config=SynthesisConfig(length_scale=0.85))
