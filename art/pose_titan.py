# Range les images du Titan dans src/pate et complète la carte, sans refaire les autres : python pose_titan.py
import re,json,glob,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from emballe import *
M={}
for f in sorted(glob.glob(RAW+'tt_*.json')):
    k=os.path.basename(f)[:-5]
    if k in('tt_nu','tt_tout'):continue
    a,b=un(f);M[a]=b
def fixe(k,src,box,mode,q):
    o=OUT+k+'.webp';I=Image.open(RAW+src).convert(mode)
    if mode=='RGBA':
        x0,y0,x1,y1=I.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();s=box[2]/I.width;box=[round(box[0]+x0*s,1),round(box[1]+y0*s,1),round((x1-x0)*s,1),round((y1-y0)*s,1)];I=I.crop((x0,y0,x1,y1))
    I.save(o,quality=q,method=6);M[k]=box+[hashlib.sha1(open(o,'rb').read()).hexdigest()[:6]]
if os.path.exists(RAW+'salle.png'):fixe('salle','salle.png',[-520,-1250,1040,2500],'RGB',84);fixe('salle_av','salle_avant.png',[-520,-1250,1040,2500],'RGBA',84)
p=D+'js/01-carte.js';s=open(p).read()
for k,v in M.items():
    e='"%s":%s'%(k,json.dumps(v,separators=(',',':')));s=re.sub(r'"%s":\[[^\]]*\]'%k,e,s) if '"%s":['%k in s else s.replace('};',','+e+'};')
open(p,'w').write(s);print({k:os.path.getsize(OUT+k+'.webp')//1024 for k in M})
