# 5) el resumen: cajas de cada trozo y primera palabra de cada archivo de palabras y de parejas
import json,gzip
cj=json.load(open('cajas.json')); m={'v':1,'cajas':{k:[n for b in v for n in b] for k,v in cj.items()},'w':json.load(open('ini-w.json')),'b':json.load(open('ini-b.json')),'datos':'Overture Maps 2026-12'}
b=gzip.compress(json.dumps(m,ensure_ascii=False,separators=(',',':')).encode(),9,mtime=0); open('sal/s1/meta','wb').write(b); print('meta',len(b),'FIN')
