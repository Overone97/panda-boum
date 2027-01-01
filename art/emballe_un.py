# Emballe seulement les images nommées : python art/emballe_un.py d0 d1 …
import sys,json,re,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import emballe as e
p=e.D+'js/01-carte.js';s=open(p).read();M=json.loads(re.search(r'PATE=(.*);',s).group(1))
for n in sys.argv[1:]:
    if n=='arene':
        import hashlib;from PIL import Image;o=e.OUT+n+'.webp';Image.open(e.RAW+n+'.png').convert('RGB').save(o,quality=82,method=6);M[n]=[-520,-1250,1040,2500,hashlib.sha1(open(o,'rb').read()).hexdigest()[:6]];print(n,os.path.getsize(o)//1024,'Ko');continue
    if n=='chateaux':
        import hashlib;from PIL import Image;o=e.OUT+n+'.webp';Image.open(e.RAW+n+'.png').convert('RGB').save(o,quality=82,method=6);M[n]=[-4,-350,1040,2000,hashlib.sha1(open(o,'rb').read()).hexdigest()[:6]];print(n,os.path.getsize(o)//1024,'Ko');continue
    # « nom_p » : la planche de mouvement ; « solN » : un terrain ; sinon une image seule
    if n[:3]=='sol':
        import hashlib;from PIL import Image;o=e.OUT+n+'.webp';Image.open(e.RAW+n+'.png').convert('RGB').save(o,quality=80,method=6);k,v=n,['x'];M[n]=[0,-1480,1044,2900,hashlib.sha1(open(o,'rb').read()).hexdigest()[:6]];print(n,os.path.getsize(o)//1024,'Ko');continue
    k,v=e.pas(n[:-2]) if n.endswith('_p') else e.un(e.RAW+n+'.json');M[k]=[x if isinstance(x,str) else float(x) for x in v];print(k,M[k],os.path.getsize(e.OUT+k+'.webp')//1024,'Ko')
open(p,'w').write(s[:s.index('const PATE=')]+'const PATE='+json.dumps(M,separators=(',',':'))+';\n')
