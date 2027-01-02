# Range les pièces d'un panda dans deux planches : mr_<skin> (marche, demi-tour) et mr_<skin>_d (vues de dos, pour les danses)
# python art/marionnette_emballe.py skin [skin…]   écrit src/pate/*.webp et src/js/01-marionnettes.js
import sys,os,json,re,hashlib;import numpy as np
from PIL import Image
ICI=os.path.dirname(os.path.abspath(__file__));SRC=ICI+'/../src/';MAR=os.environ.get('MAR','/home/user/mar/');CARTE=SRC+'js/01-marionnettes.js'
def rogne(f):
    A=np.asarray(Image.open(f).convert('RGBA')).copy();A[A[...,3]<6]=0;ys,xs=np.where(A[...,3]>0);H,W=A.shape[:2];x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;return Image.fromarray(A[y0:y1,x0:x1]),x0-W/2,y0-H/2
def range_(L,o):
    """Étagères : du plus haut au plus bas, deux points d'écart."""
    L=sorted(L,key=lambda c:-c[1].height);aire=sum((c[1].width+4)*(c[1].height+4) for c in L);W=max(max(c[1].width for c in L)+4,int(aire**.5*1.06));x=y=h=0;P=[]
    for n,i,ox,oy,r in L:
        if x+i.width+4>W:x=0;y+=h;h=0
        P.append((n,i,x+2,y+2,ox,oy,r));x+=i.width+4;h=max(h,i.height+4)
    I=Image.new('RGBA',(W,y+h))
    for p in P:I.paste(p[1],p[2:4])
    I.save(o,quality=82,method=6,alpha_quality=88);return [W,y+h,hashlib.sha1(open(o,'rb').read()).hexdigest()[:6]],{p[0]:[p[2],p[3],p[1].width,p[1].height,round(p[4]/p[6],1),round(p[5]/p[6],1),round(1/p[6],3)] for p in P}
def emballe(k):
    d=MAR+k+'/';J=json.load(open(d+'pieces.json'));A,B=[],[]
    for q in J['images']:
        if q['n']=='o':
            # Le sol d'ombre laisse un voile : on l'enlève
            A_=np.asarray(Image.open(d+'o.png').convert('RGBA')).copy();A_[...,3]=np.clip((A_[...,3].astype('f')-16)*1.07*.8,0,255);Image.fromarray(A_).save(d+'o_.png')
        i,ox,oy=rogne(d+q['n']+('_' if q['n']=='o' else '')+'.png');m=re.match(r'[tcp](-?\d+)$',q['n'])
        if q['n']=='o':i=i.resize((max(1,i.width//2),max(1,i.height//2)),Image.LANCZOS);q['res']/=2;ox/=2;oy/=2
        (B if m and abs(int(m[1]))>50 else A).append((q['n'],i,ox,oy,q['res']))
    a,ca=range_(A,SRC+f'pate/mr_{k}.webp')
    if not B:print(k,a[:2],os.path.getsize(SRC+f'pate/mr_{k}.webp')//1024,'Ko');return dict(h=round(J['hz'],2),r=J['rr'],a=a,A=ca,B={})
    b,cb=range_(B,SRC+f'pate/mr_{k}_d.webp');print(k,a[:2],os.path.getsize(SRC+f'pate/mr_{k}.webp')//1024,'Ko',b[:2],os.path.getsize(SRC+f'pate/mr_{k}_d.webp')//1024,'Ko')
    return dict(h=round(J['hz'],2),r=J['rr'],a=a,b=b,A=ca,B=cb)
if __name__=='__main__':
    M=json.loads(re.search(r'MAR=(.*);',open(CARTE).read())[1]) if os.path.exists(CARTE) else {}
    for k in sys.argv[1:]:M[k]=emballe(k)
    open(CARTE,'w').write("// Pièces des pandas articulés, écrites par art/marionnette_emballe.py. h = hauteur de la tête, r = rayon du bras, a et b = tailles et version des deux planches,\n// A et B : pièce:[x, y, largeur, hauteur dans la planche, décalage depuis l'axe en unités du jeu, unités par point]\nconst MAR="+json.dumps(M,separators=(',',':'))+';\n')
