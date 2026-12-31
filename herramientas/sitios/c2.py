# 2) trozos: mapa entero (m/), por grupo (g<k>/) y las palabras de cada trozo
import pyarrow.parquet as pq,pyarrow as pa,json,gzip,re,unicodedata,os,sys,multiprocessing as M,time
N=3500; O='sal/s1/'; W=re.compile(r'[^\W_]+'); TR=str.maketrans({'ß':'ss','æ':'ae','œ':'oe','ø':'o','đ':'d','ð':'d','þ':'th','ł':'l','ı':'i','ħ':'h'}); CAPAS={'a':(1,2),'g':(3,),'c':(4,),'d':(5,),'s':(6,),'t':(7,12)}
VAC=set('de del la las el los lo en a al y e i o da do das dos di du des le les et und der die das den im am in of the and sa sl sas srl gmbh'.split())
def norm(s): return W.findall(''.join(ch for ch in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(ch)).translate(TR))
def pon(f,r):
    x0=min(q[3] for q in r); y0=min(q[4] for q in r); L={}; 
    j={'x':round(x0*1e5),'y':round(y0*1e5),'n':[q[0] for q in r],'g':''.join('0123456789abcd'[q[1]] for q in r),'k':''.join(str(min(9,int(q[2]*10))) for q in r),'dx':[round((q[3]-x0)*1e5) for q in r],'dy':[round((q[4]-y0)*1e5) for q in r],'a':[q[5] for q in r],'p':[L.setdefault(q[6]+'|'+q[7],len(L)) for q in r]}; j['l']=list(L)
    b=gzip.compress(json.dumps(j,ensure_ascii=False,separators=(',',':')).encode(),9,mtime=0); open(O+f,'wb').write(b)
    return [round(x0*1e3),round(y0*1e3),round(max(q[3] for q in r)*1e3),round(max(q[4] for q in r)*1e3)],len(b)
def tz(i):
    t=T.slice(i*N,N).to_pylist(); r=sorted([(q['n'],q['g'],q['conf'],q['x'],q['y'],q['a'],q['l'],q['p']) for q in t],key=lambda q:(q[1],q[0])); D={}; P=set(); Z={}
    for q in r:
        n=norm(q[0]); u=[w for w in n if w not in VAC and 2<=len(w)<=24]; P.update(a+'_'+b for a,b in zip(u,u[1:]))
        for w in n: D[w]=D.get(w,0)|2
        for w in norm(q[5]):
            if len(w)>2 and not w[0].isdigit(): D.setdefault(w,0)
        for w in set(norm(q[6])): D[w]=D.get(w,0)|1; Z[w]=Z.get(w,0)+1
    K=[k for k in D if 2<=len(k)<=24 and all(ord(c)<65536 for c in k)]
    return i,pon(f'm/{i}',r),K,[D[k]+4*Z.get(k,0) for k in K],[k for k in P if all(ord(c)<65536 for c in k)]
def gz(a):
    k,i=a; r=[(q['n'],q['g'],q['conf'],q['x'],q['y'],q['a'],q['l'],q['p']) for q in C[k].slice(i*N,N).to_pylist()]; return k,i,pon(f'{k}/{i}',r)
if __name__=='__main__':
    t0=time.time(); T=pq.read_table('ord.parquet'); import pyarrow.compute as pc
    C={k:T.filter(pc.is_in(T['g'],pa.array(v,pa.uint8()))).combine_chunks() for k,v in CAPAS.items()}; T=T.combine_chunks()
    for k in ['m']+list(CAPAS): os.makedirs(O+k,exist_ok=True)
    cj={}; tot=0; wr=pq.ParquetWriter('pal.parquet',pa.schema([('w',pa.string()),('t',pa.int32()),('f',pa.int32())])); sch=wr.schema; w2=pq.ParquetWriter('par0.parquet',sch); pw,pt=[],[]; n=-(-len(T)//N)
    with M.Pool(4) as p:
        cj['m']=[None]*n; bw,bt,bf=[],[],[]
        for i,(b,s),K,F,Q in p.imap_unordered(tz,range(n),chunksize=8):
            cj['m'][i]=b; tot+=s; bw+=K; bt+=[i]*len(K); bf+=F; pw+=Q; pt+=[i]*len(Q)
            if len(pw)>2_000_000: w2.write_table(pa.table([pw,pt,[2]*len(pw)],schema=sch)); pw,pt=[],[]
            if len(bw)>2_000_000: wr.write_table(pa.table([bw,bt,bf],schema=sch)); bw,bt,bf=[],[],[]; print(i,tot,time.time()-t0,flush=True)
        wr.write_table(pa.table([bw,bt,bf],schema=sch)); wr.close(); w2.write_table(pa.table([pw,pt,[2]*len(pw)],schema=sch)); w2.close(); print('m',n,tot,time.time()-t0,flush=True)
        J=[(k,i) for k in C for i in range(-(-len(C[k])//N))]; g=0
        for k in C: cj[k]=[None]*(-(-len(C[k])//N))
        for k,i,(b,s) in p.imap_unordered(gz,J,chunksize=8): cj[k][i]=b; g+=s
    json.dump(cj,open('cajas.json','w')); print('g',len(J),g,time.time()-t0,'FIN')
