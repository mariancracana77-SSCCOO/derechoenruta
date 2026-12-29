import json,sys,os,re,unicodedata,subprocess,difflib,time,numpy as np
from faster_whisper import WhisperModel
R='/tmp/idi/voces/'; D=json.load(open(R+'frases.json')); col={l:i for i,l in enumerate(D['L'])}
def ll(t): return re.sub(r'[^a-z0-9]+','',''.join(c for c in unicodedata.normalize('NFD',t.lower().replace('ß','ss').replace('ł','l')) if not unicodedata.combining(c)))
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,dtype=np.float32)
m=WhisperModel(R+'wh',device='cpu',compute_type='int8',cpu_threads=4)
for d in sys.argv[1:]:
    l=d[:2]; o=R+f'oido2-{d}.json'
    if os.path.exists(o): continue
    t0=time.time(); trozos=[]; cur=[]; n=0
    for i in range(35):
        a=lee(f'{R}wav/{d}/{i}.wav')
        if n+len(a)+12800>28*16000: trozos.append(cur); cur=[]; n=0
        cur.append((i,a)); n+=len(a)+12800
    trozos.append(cur); out=[]
    for tr in trozos:
        x=np.concatenate([np.concatenate([a,np.zeros(12800,np.float32)]) for _,a in tr])
        s,_=m.transcribe(x,language=l,beam_size=1,condition_on_previous_text=False); txt=' '.join(q.text.strip() for q in s)
        ref=[ll(D['F'][i][col[l]]) for i,_ in tr]; A=''.join(ref); B=ll(txt); ok=np.zeros(len(A),bool)
        for bl in difflib.SequenceMatcher(None,A,B,autojunk=False).get_matching_blocks(): ok[bl.a:bl.a+bl.size]=True
        p=0
        for (i,_),r in zip(tr,ref): out.append([i,round(100*(1-ok[p:p+len(r)].mean())),D['F'][i][col[l]]]); p+=len(r)
        out[-1].append(txt)
    dur=sum(len(lee(f'{R}wav/{d}/{i}.wav')) for i in range(35))/16000
    json.dump(out,open(o,'w'),ensure_ascii=False); print(d,'fallo medio',round(sum(x[1] for x in out)/35,1),'dudosas',[(x[0],x[1]) for x in out if x[1]>15],'dura',round(dur),'s; tardó',round(time.time()-t0),flush=True)
