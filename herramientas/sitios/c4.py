# 4) solo hacen falta las parejas de dos palabras muy usadas («id logistics»); las demas ya se encuentran por sus palabras
import duckdb,time; t0=time.time(); c=duckdb.connect(); c.execute("SET threads=4; SET memory_limit='9GB'; SET temp_directory='tmpd'")
c.execute("create table f as select w from 'pal.parquet' group by w having count(*)>=40")
c.execute("copy (select p.w,p.t,p.f from (select w,t,f,split_part(w,'_',1) a,split_part(w,'_',2) b from 'par0.parquet') p semi join f f1 on f1.w=p.a semi join f f2 on f2.w=p.b) to 'par.parquet' (format parquet)")
print(c.execute("select count(*),count(distinct w) from 'par.parquet'").fetchone(),time.time()-t0)
