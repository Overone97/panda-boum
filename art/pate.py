# Passe une icône dessinée en pâte à modeler : relief, traces de doigts, lumière en haut à gauche.
import sys,glob;import numpy as np
from PIL import Image,ImageFilter
rng=np.random.default_rng(5)
def fbm(h,w,s):
    o=np.zeros((h,w),'f')
    for k,a in((s,1),(s/2.2,.5),(s/5,.22)):
        m=Image.fromarray((rng.random((int(h/k)+3,int(w/k)+3))*255).astype('u1')).resize((w,h),Image.BICUBIC);o+=a*(np.asarray(m,'f')/255-.5)
    return o
def pate(p,out,trait=1):
    m=Image.open(p).convert('RGBA');w,h=m.size;A=np.asarray(m,'f')/255;a=A[...,3];rgb=A[...,:3]
    lum=rgb@np.array([.3,.59,.11],'f');ink=np.clip((.30-lum)/.12,0,1)*(rgb.max(-1)-rgb.min(-1)<.25)*a
    # Le trait noir disparaît : la couleur voisine le recouvre et il devient un creux
    keep=((1-ink)*a);c=rgb*keep[...,None];W=keep.copy();P=c.copy();ws=w/300
    for r in(2,4,8,14):
        f=lambda x:np.asarray(Image.fromarray(np.uint8(np.clip(x,0,1)*255)).filter(ImageFilter.GaussianBlur(r*ws)),'f')/255
        k=f(keep);q=np.stack([f(c[...,i]) for i in range(3)],-1)/np.maximum(k,.02)[...,None];n=np.clip((.35-W)/.35,0,1)[...,None]*(k>.03)[...,None];P=P*(1-n)+q*np.minimum(1,n);W=np.maximum(W,(k>.03)*.9)
    col=P/np.maximum(np.where(W>.89,1,W),.3)[...,None];inner=np.clip(ink-0,0,1)[...,None]
    col=np.where(keep[...,None]>.6,rgb,col)
    body=np.minimum(1,a);H=np.zeros((h,w),'f')
    solid=np.clip(a-ink*.55,0,1)
    for r,g in((3,.35),(8,.8),(18,1.1)):H+=g*np.asarray(Image.fromarray(np.uint8(solid*255)).filter(ImageFilter.GaussianBlur(r*ws)),'f')/255*r*ws
    H+=fbm(h,w,46*ws)*4*ws+fbm(h,w,5*ws)*.3*ws;y,x=np.mgrid[0:h,0:w].astype('f');mk=np.clip(fbm(h,w,60*ws)*5,0,1);H+=np.sin((y*.55+x*.2)/ws*.55+fbm(h,w,40*ws)*9)*mk*.55*ws
    gy,gx=np.gradient(H);n=np.stack([-gx,-gy,np.full_like(H,1.05)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);L=np.array([-.5,-.62,.61]);d=np.clip(n@L,0,1);sh=.42+.95*d
    col=np.clip(col*sh[...,None]*np.array([1.04,1.0,.94]),0,1);col=col*(1-inner*.55)
    o=Image.fromarray(np.uint8(np.dstack([col,a])*255));s=Image.new('RGBA',o.size,(30,16,20,0));s.putalpha(Image.fromarray(np.uint8(a*120)).filter(ImageFilter.GaussianBlur(5*ws)));r=Image.new('RGBA',o.size);r.alpha_composite(s,(int(5*ws),int(8*ws)));r.alpha_composite(o);r.save(out)
if __name__=='__main__':
    import os
    from multiprocessing import Pool
    F=sorted(glob.glob('/home/user/raw/svg_*.png'));F=[f for f in F if len(sys.argv)<2 or any(q in f for q in sys.argv[1:])]
    with Pool(3) as p:p.starmap(pate,[(f,f.replace('/svg_','/')) for f in F])
    print(len(F))
