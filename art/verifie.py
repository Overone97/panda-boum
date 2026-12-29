# Dans une planche animée, toutes les cases ont le même cadre : le corps ne doit pas sauter de côté d'une image à l'autre.
# Usage : python art/verifie.py
import glob,os,sys
from PIL import Image
import numpy as np
mal=0
for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/pate/*_p.webp'))):
    im=np.asarray(Image.open(f).convert('RGBA'))[...,3]>200;w=im.shape[1]//4;n=8 if os.path.basename(f)[:2]=='m_' else 12;h=im.shape[0]*4//n;X=[]
    for k in range(n):
        c=im[(k//4)*h:(k//4+1)*h,(k%4)*w:(k%4+1)*w];X.append(np.nonzero(c)[1].mean()/w)
    s=max(abs(X[k]-X[(k+1)%n]) for k in range(n));print(os.path.basename(f),n,round(s*100,1),'%','SAUTE' if s>.08 else '');mal+=s>.08
sys.exit(bool(mal))
