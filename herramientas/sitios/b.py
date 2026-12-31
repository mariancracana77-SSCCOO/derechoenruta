import pickle,sys,os,collections,multiprocessing as M
import pyarrow.parquet as pq, pyarrow as pa, pyarrow.compute as pc
from a import H
G=[g for g in pickle.load(open('g.pkl','rb')) if g[5]>-11 and g[4]<32 and g[7]>35 and g[6]<71]
C=['names.primary','addresses.list.element.locality','addresses.list.element.country','addresses.list.element.postcode','addresses.list.element.freeform','basic_category','taxonomy.primary','confidence','operating_status','bbox.xmin','bbox.ymin','phones.list.element']
by=collections.defaultdict(list)
for g in G: by[g[0]].append(g[1])
J=[]
for f,l in by.items():
    for i in range(0,len(l),12): J.append((f,l[i:i+12]))
def w(a):
    n,(f,l)=a; o=f'eu/{n}.parquet'
    if os.path.exists(o): return 0
    t=pq.ParquetFile(H(*f),pre_buffer=True).read_row_groups(l,columns=C)
    ad=t['addresses'].combine_chunks(); 
    r=pa.table({'n':pc.struct_field(t['names'],'primary'),'cat':t['basic_category'],'tx':pc.struct_field(t['taxonomy'],'primary'),'conf':pc.cast(t['confidence'],pa.float32()),'est':t['operating_status'],
      'x':pc.cast(pc.struct_field(t['bbox'],'xmin'),pa.float32()),'y':pc.cast(pc.struct_field(t['bbox'],'ymin'),pa.float32()),'ad':pc.list_element(pc.if_else(pc.greater(pc.list_value_length(ad),0),ad,None),0) if ad.null_count or True else None,'tel':pc.greater(pc.fill_null(pc.list_value_length(t['phones']),0),0)})
    pq.write_table(r,o+'.t'); os.rename(o+'.t',o); return r.num_rows
if __name__=='__main__':
    print(len(J),flush=True)
    with M.Pool(8) as p:
        k=0
        for i,n in enumerate(p.imap_unordered(w,enumerate(J))): k+=n; print(i,k,flush=True)
