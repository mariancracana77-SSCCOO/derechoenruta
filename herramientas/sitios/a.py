import subprocess,re,io,os,urllib.request,struct,concurrent.futures as F,pickle
import pyarrow.parquet as pq, pyarrow as pa
B='https://overturemaps-us-west-2.s3.amazonaws.com/'
P='release/2026-12-16.0/theme=places/type=place/'
x=urllib.request.urlopen(B+'?list-type=2&prefix='+P).read().decode()
fs=[(k,int(s)) for k,s in re.findall(r'<Key>([^<]+)</Key>.*?<Size>(\d+)</Size>',x)]
print(len(fs),'archivos',round(sum(s for _,s in fs)/1e9,1),'GB')
class H(io.RawIOBase):
    def __init__(s,k,n): s.k=k;s.n=n;s.p=0
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s,o,w=0): s.p=o if w==0 else s.p+o if w==1 else s.n+o; return s.p
    def read(s,n=-1):
        if n<0: n=s.n-s.p
        if n==0: return b''
        for i in range(4):
            try:
                d=urllib.request.urlopen(urllib.request.Request(B+s.k,headers={'Range':f'bytes={s.p}-{s.p+n-1}'}),timeout=60).read(); break
            except Exception as e:
                if i==3: raise
        s.p+=len(d); return d
def meta(f):
    m=pq.ParquetFile(H(*f)).metadata; r=[]
    cols={m.row_group(0).column(i).path_in_schema:i for i in range(m.num_columns)}
    for g in range(m.num_row_groups):
        rg=m.row_group(g); st=lambda c:rg.column(cols[c]).statistics
        r.append((f,g,rg.num_rows,rg.total_byte_size,st('bbox.xmin').min,st('bbox.xmax').max,st('bbox.ymin').min,st('bbox.ymax').max))
    return r,list(cols)
if __name__=='__main__':
    with F.ThreadPoolExecutor(8) as e: R=list(e.map(meta,fs))
    G=[g for r,_ in R for g in r]; pickle.dump(G,open('g.pkl','wb')); print(R[0][1])
    print('mundo',sum(g[2] for g in G),'grupos',len(G))
    eu=[g for g in G if g[5]>-11 and g[4]<32 and g[7]>35 and g[6]<71]; print('grupos que tocan Europa',len(eu),sum(g[2] for g in eu))
