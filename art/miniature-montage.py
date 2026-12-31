# Compose la miniature du Short. python art/miniature-montage.py langue dossier_textes sortie.jpg
import sys,numpy as np
from PIL import Image,ImageFilter,ImageEnhance as IE
LG,TX,OUT=sys.argv[1:4];W,H=2160,3840
def L(p):m=Image.open(p).convert('RGBA');return m.crop(m.getchannel('A').point(lambda a:255*(a>8)).getbbox())
def L2(m):return m.crop(m.getchannel('A').point(lambda a:255*(a>8)).getbbox())
def ton(m,l,c,co):# lumière, contraste, couleur, sans toucher à la transparence
    a=m.getchannel('A');q=IE.Color(IE.Contrast(IE.Brightness(m.convert('RGB')).enhance(l)).enhance(c)).enhance(co).convert('RGBA');q.putalpha(a);return q
rs=lambda m,w:m.resize((round(w),round(m.height*w/m.width)),Image.LANCZOS)
yy,xx=np.mgrid[0:H,0:W].astype('f');cx,cy=1080,1980;r=np.hypot(xx-cx,yy-cy);th=np.arctan2(yy-cy,xx-cx)
# Fond : lave derrière le Titan, rayons, bords sombres
k=np.clip(1-r/2300,0,1)[...,None];bg=np.array([46,14,66],'f')*(1-k)+np.array([255,96,32],'f')*k
g=(np.clip(np.sin(th*15)*5+.5,0,1)*np.clip(1-r/2500,0,1)*.42)[...,None];bg=bg*(1-g)+np.array([255,205,90],'f')*g
im=Image.fromarray(bg.clip(0,255).astype('u1')).convert('RGBA')
def lum(cx,cy,R,c,a,f=1):
    d=np.hypot((xx-cx),(yy-cy)*f);A=(np.exp(-(d/R)**2)*255*a).astype('u1');im.alpha_composite(Image.fromarray(np.dstack([np.full((H,W,3),c,'u1'),A]),'RGBA'))
def put(m,x,y,ombre=0,c=(20,6,30),cerne=0):
    x,y=round(x-m.width/2),round(y);l=Image.new('RGBA',(W,H));l.paste(m,(x,y));a=l.getchannel('A')
    if ombre:o=Image.new('RGBA',(W,H),c+(0,));o.putalpha(a.filter(ImageFilter.GaussianBlur(ombre)).point(lambda v:min(255,int(v*1.25))));im.alpha_composite(o,(0,0))
    if cerne:
        q=a.resize((W//4,H//4)).filter(ImageFilter.MaxFilter(2*(cerne//4)+1)).resize((W,H),Image.BICUBIC);o=Image.new('RGBA',(W,H),(255,255,255,0));o.putalpha(q);im.alpha_composite(o)
    im.alpha_composite(l)
U=2160/5.6;t=rs(Image.open('/tmp/mini/titan.png').convert('RGBA'),5.8*U);t=ton(t,.72,1.35,1.25);Y=lambda z:1090+(7.45-z)*U   # hauteur z du Titan -> pixel
A=np.array(t.getchannel('A'),'f');A*=np.clip((t.height-np.arange(t.height))/500,0,1)[:,None];t.putalpha(Image.fromarray(A.astype('u1')));put(t,1080,Y(5.0)-t.height/2,60)
for s_ in(-1,1):lum(1080+s_*.53*U,Y(6.39),165,(255,120,10),.85,1.35);lum(1080+s_*.53*U,Y(6.39),78,(255,252,205),1,1.5)
# Pénombre en bas pour détacher le panda, et en haut pour le titre
s=np.clip((yy-2150)/900,0,1)*.8;h=np.clip((1150-yy)/700,0,1)*.6;im.alpha_composite(Image.fromarray(np.dstack([np.full((H,W,3),(30,8,44),'u1'),(np.maximum(s,h)*255).astype('u1')]),'RGBA'))
lum(1080,2850,620,(255,170,70),.55)
put(ton(rs(L('/tmp/mini/panda.png'),1020),1.1,1.06,1.12),1080,2090,50,cerne=20)
# Les deux lignes du titre, resserrées
m=rs(L(f'{TX}/{LG}1.png'),1980);v=np.array(m.getchannel('A')).max(1)>8;c=[i for i in range(m.height//3,2*m.height//3) if not v[i]];c=c[len(c)//2]
l1=L2(m.crop((0,0,m.width,c)));l2=L2(m.crop((0,c,m.width,m.height)));l1=rs(l1,1900);l2=rs(l2,1960);l1=ton(l1,1.14,1.05,1.1);l2=ton(l2,1.12,1.05,1.2);put(l1,1080,500,46);put(l2,1080,500+l1.height+30,46)
im.convert('RGB').save(OUT,quality=93,subsampling=0)
