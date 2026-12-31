import duckdb
c=duckdb.connect(); c.execute("SET threads=4")
r=c.execute("select coalesce(cat,'-'),count(*) k from read_parquet('eu/*.parquet') where conf>=0.4 group by 1 order by 2 desc").fetchall()
print(len(r)); print(' '.join(f'{a}:{k//1000}' for a,k in r))
