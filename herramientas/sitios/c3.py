# 3) indice de palabras (w/) y de parejas de palabras seguidas del nombre (b/) -> trozos, y el resumen (meta). El numero es salto*8 + 1 si es el pueblo + 2 si es el nombre + 4 si es donde esta casi todo ese pueblo
import duckdb,gzip,json,os,time,sys
t0=time.time(); O='sal/s1/'
c=duckdb.connect(); c.execute("SET threads=4; SET memory_limit='10GB'; SET temp_directory='tmpd'")
A='0123456789abcdefghijklmnopqrstuvwxyz'
def b36(n):
    s=''
    while True:
        n,r=divmod(n,36); s=A[r]+s
        if not n: return s
B=[b36(i) for i in range(60000)]
def hace(d,f,tope):
    os.makedirs(O+d,exist_ok=True); r=c.execute(f"select w, list(t*8+(f&3)+case when (f>>2)>0 and (f>>2)>=.35*m then 4 else 0 end order by t) l from (select w,t,f,max(f>>2) over(partition by w) m from '{f}') group by w order by w"); ini=[]; buf=[]; k=tam=tot=0
    def sal():
        nonlocal buf,k,tam,tot
        b=gzip.compress('\n'.join(buf).encode(),6,mtime=0); open(f'{O}{d}/{k}','wb').write(b); tot+=len(b); k+=1; buf=[]; tam=0
    while True:
        F=r.fetchmany(50000)
        if not F: break
        for w,l in F:
            a=0; o=[]
            for v in l: t=v>>3; o.append(B[(t-a)*8+(v&7)]); a=t
            s=w+' '+' '.join(o)
            if tam and tam+len(s)>tope: sal()
            if not buf: ini.append(w)
            buf.append(s); tam+=len(s)+1
    sal(); print(d,k,'archivos',tot,round(time.time()-t0),flush=True); return ini
d=sys.argv[1]; json.dump(hace(d,{'w':'pal.parquet','b':'par.parquet'}[d],{'w':170000,'b':200000}[d]),open(f'ini-{d}.json','w'),ensure_ascii=False); print('FIN')
