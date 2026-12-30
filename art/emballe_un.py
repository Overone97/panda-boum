# Emballe seulement les images nommées : python art/emballe_un.py d0 d1 …
import sys,json,re,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import emballe as e
p=e.D+'js/01-carte.js';s=open(p).read();M=json.loads(re.search(r'PATE=(.*);',s).group(1))
for n in sys.argv[1:]:
    k,v=e.un(e.RAW+n+'.json');M[k]=[x if isinstance(x,str) else float(x) for x in v];print(k,M[k],os.path.getsize(e.OUT+k+'.webp')//1024,'Ko')
open(p,'w').write(s[:s.index('const PATE=')]+'const PATE='+json.dumps(M,separators=(',',':'))+';\n')
