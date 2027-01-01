# Prépare les images pour le jeu : ombre nettoyée, bords coupés, WebP, et la carte src/js/01-carte.js (nom, boîte en unités du jeu)
import json,glob,os,hashlib,re;import numpy as np
from PIL import Image
from multiprocessing import Pool
RAW='/home/user/raw/';D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/');OUT=D+'pate/'
OK=re.compile(r'^(p_|w_|s_|e_|g_|o_|b_|dg_|tree|i_|pet|d\d|dc_|steamer|castle|ally|cook|rond|ui_|m_|at_|cite_|ov_|ch_)')
def net(f):
    k=os.path.basename(f)[:-5];b=json.load(open(f));I=Image.open(RAW+k+'.png').convert('RGBA');A=np.asarray(I).copy();a=A[...,3].astype('f');H,W=a.shape
    if k[:4]!='cite' and k[:3]!='ov_' and (k[0] in 'pbdtcarm' or k=='steamer'):
        # Le sol d'ombre laisse un voile : on l'enlève, et l'ombre s'éteint avant le bord
        v=np.percentile(np.r_[a[0],a[-1],a[:,0],a[:,-1]],60)+3;a=np.clip((a-v)/(255-v)*255,0,255);y,x=np.mgrid[0:H,0:W];e=np.minimum.reduce([x,y,W-1-x,H-1-y])/(.07*W);so=(A[...,:3].max(-1)<40)&(a<215);a=np.where(so,a*np.clip(e,0,1)*.85,a)
    a[a<4]=0;A[...,3]=a.astype('u1');ys,xs=np.where(a>0);x0,x1,y0,y1=max(0,xs.min()-1),min(W,xs.max()+2),max(0,ys.min()-1),min(H,ys.max()+2);return k,b,W,A,(x0,x1,y0,y1)
def un(f):
    k,b,W,A,(x0,x1,y0,y1)=net(f);I=Image.fromarray(A[y0:y1,x0:x1]);q=b['w']/W
    o=OUT+k+'.webp';I.save(o,quality=84,method=6,alpha_quality=88);h=hashlib.sha1(open(o,'rb').read()).hexdigest()[:6];r=lambda v:round(v,1);return k,[r(b['x']+x0*q),r(b['y']+y0*q),r((x1-x0)*q),r((y1-y0)*q),h]
# Une boucle de mouvement : toutes ses images dans une planche de 4 colonnes, même cadre pour toutes (6e valeur de la carte : le nombre d'images)
def pas(n):
    N=8 if n[0]=='m' or n[:3]=='pet' or n[:3]=='ov_' and n!='ov_pilote' else 12;L=[net(RAW+n+'_%d.json'%i) for i in range(N)];b,W=L[0][1:3];assert len({(l[2],l[3].shape,l[1]['x'],l[1]['w']) for l in L})==1,n+' : images de tailles différentes, rendu pas fini ?'
    x0,x1,y0,y1=[f(l[4][i] for l in L) for i,f in enumerate((min,max,min,max))];w,h=x1-x0,y1-y0;I=Image.new('RGBA',(w*4,h*(N//4)))
    for i,l in enumerate(L):I.paste(Image.fromarray(l[3][y0:y1,x0:x1]),(i%4*w,i//4*h))
    k=n+'_p';o=OUT+k+'.webp';I.save(o,quality=80,method=6,alpha_quality=85);q=b['w']/W;r=lambda v:round(v,1);return k,[r(b['x']+x0*q),r(b['y']+y0*q),r(w*q),r(h*q),hashlib.sha1(open(o,'rb').read()).hexdigest()[:6],N]
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);F=[f for f in sorted(glob.glob(RAW+'*.json')) if OK.match(os.path.basename(f)) and not re.search(r'^((m|b|dg|guide|ov)_.*|pet\d+)_\d+\.',os.path.basename(f)) and os.path.exists(f[:-5]+'.png')]
    with Pool(3) as p:M=dict(p.map(un,F));M.update(p.map(pas,sorted({os.path.basename(f)[:-7] for q in('m_','b_','dg_','guide_','pet','ov_') for f in glob.glob(RAW+q+'*_7.json') if q in('m_','pet','ov_') or os.path.exists(f[:-6]+'11.json')})))
    # Portrait de Pousse, une seule image
    if os.path.exists(RAW+'guide_salut_11.json'):
        k,b,W,A,(x0,x1,y0,y1)=net(RAW+'guide_salut_0.json');I=Image.fromarray(A[y0:y1,x0:x1]);q=b['w']/W;o=OUT+'guide_pic.webp';I.save(o,quality=84,method=6,alpha_quality=88);r=lambda v:round(v,1);M['guide_pic']=[r(b['x']+x0*q),r(b['y']+y0*q),r((x1-x0)*q),r((y1-y0)*q),hashlib.sha1(open(o,'rb').read()).hexdigest()[:6]]
    for f in sorted(glob.glob(RAW+'sol*[0-9].png'))+[RAW+'etabli.png']:
        if not os.path.exists(f):continue
        k=os.path.basename(f)[:-4];o=OUT+k+'.webp';Image.open(f).convert('RGB').save(o,quality=80,method=6);h=hashlib.sha1(open(o,'rb').read()).hexdigest()[:6]
        M[k]=[0,-1480,1044,2900,h] if k!='etabli' else [0,0,1040,2340,h]
    open(D+'js/01-carte.js','w').write('// Carte des images en pâte, écrite par art/emballe.py : nom:[x, y, largeur, hauteur, version], en unités du jeu\nconst PATE='+json.dumps(M,separators=(',',':'))+';\n')
    s={k:os.path.getsize(OUT+k+'.webp') for k in M};print(len(M),'images',round(sum(s.values())/1024),'Ko');print(sorted(((v//1024,k) for k,v in s.items()),reverse=True)[:14])
