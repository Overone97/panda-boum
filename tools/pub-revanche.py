# Short « La revanche » : perdu à 1 %, l'entraînement, puis le dragon tombe. python tools/pub-revanche.py fr|en plans sortie.mp4 [instants…]
# Musique : « JRPG Epic Rock Battle Theme #1 », HydroGene, CC0 (opengameart.org/content/jrpg-epic-rock-battle-theme-1), 152 temps par minute
import sys;from pub import *
LG,SRC,OUT=sys.argv[1:4];TX=f'/tmp/tt3/{LG}_';FR=LG=='fr';B=60/152;MUS=os.environ.get('MUS','/tmp/mz/jrpg-epic-rock-battle-theme-1__jrpg_battle_full.mp3');FIN=14.95
# (plan, début en temps, durée, première image, zoom, centre, titre)
L=[('perdu',0,6,10,1.24,1.36,(.53,0),'perdu'),('stop',6,3,0,0,0,None,None),('mine',9,4,0,1.5,1.65,(.52,.42),'reviens'),('arene',13,4,0,1.15,1.3,(.5,.47),None),('bande',17,3,0,0,0,None,'revanche'),('gagne',20,8,0,1.24,1.36,(.53,0),'revanche'),('fin',28,99,0,0,0,None,None)]
def dernier(d):return spr(('n',d),lambda:len([f for f in os.listdir(d) if f.endswith('.jpg')]))
def pan(k,w):return spr(('p',k,w),lambda:(lambda m:m.resize((w,round(w*m.height/m.width)),Image.LANCZOS))(Image.open(f'/tmp/sk/{k}.png').convert('RGBA')))
def arme(k,w):return spr(('w',k),lambda:ombre(img(f'{RAW}w_{k}.png',w),10,8,.6))
def vie(im,q,y,z=1):
    # La barre de vie du dragon, en grand : c'est elle qui raconte l'histoire
    def f():
        m=Image.new('RGBA',(760,92));d=ImageDraw.Draw(m);d.rounded_rectangle((3,3,756,88),30,fill='#2a1218',outline='#fff0d0',width=7)
        w=int(730*q)
        if w>3:d.rounded_rectangle((14,14,14+max(16,w),77),20,fill='#e23b32')
        return ombre(m,14)
    pose(im,spr(('v',round(q*200)),f),525,y,z);pose(im,mot(f'{max(0 if q<=0 else 1,round(q*100))} %' if FR else f'{max(0 if q<=0 else 1,round(q*100))}%',60,'#ffffff'),525,y,z)
def image(t):
    b=t/B;k,b0,db,i0,z0,z1,c,x=[l for l in L if b>=l[1]-1e-6][-1];u=t-b0*B;q=u/(db*B)
    if k=='stop':
        # Image figée, qui perd ses couleurs
        d=f'{SRC}/perdu';im=plan(d,min(dernier(d)-1,10+int(6*B*FPS)),1.36+.04*q,(.53,0));g=im.convert('L').convert('RGBA');im=Image.blend(im,g,out(u/.25));im=Image.blend(im,Image.new('RGBA',im.size,(16,8,30,255)),.42*out(u/.25))
        pose(im,titre(TX+'perdu.png',680),525,245,1);z=1+.9*(1-out(u/.16));pose(im,mot('BATTU' if FR else 'DEFEATED',210 if FR else 170,'#ff5a4a','#2a0a10',18),540,960,z,out(u/.1),9);return im
    if k=='bande':
        # Quatre pandas de légende arrivent, un par demi-temps
        im=rayons('#a81f2c','#ffb14a',cy=1150).copy()
        for i,(s,w,xx,y,l,o) in enumerate((('celeste','fusee_11',250,1060,760,-1),('cyborg','jaderay_11',840,1060,760,1),('gardien','dragon_11',330,1420,900,-1),('midas','patate_11',780,1420,900,1))):
            e=out((u-i*B*.5)/.16)
            if e>0:pose(im,pan(s,l),xx+o*(1-e)*700,y);pose(im,arme(w,420),xx+o*(1-e)*700+20,y+190,1,1,-10)
        pose(im,titre(TX+'revanche.png',900),525,310,saut(u));return im
    if k=='fin':
        im=plan(f'{SRC}/suivant',min(dernier(f'{SRC}/suivant')-1,int(u*FPS)),1.24+.04*u,(.53,0));im=Image.blend(im,Image.new('RGBA',im.size,(24,10,40,255)),.25*out(u/.4))
        pose(im,titre(TX+'toi.png',780),525,265,saut(u-.05));pose(im,spr('logo',lambda:img(RAW+'ov_titre.png',600)),525,1240,saut(u-.7))
        if u>1.2:pose(im,mot('Dis-moi en commentaire !' if FR else 'Tell me in the comments!',64),500,1465,saut(u-1.2))
        if u>1.7:pose(im,mot('Jeu gratuit : lien en commentaire et sur mon profil' if FR else 'Free game: link in comments and on my profile',40,'#ffe45e'),500,1547,saut(u-1.7))
        if u>2.2:pose(im,mot('Un like nous aide beaucoup !' if FR else 'A like helps us a lot!',46,'#ffffff'),500,1615,saut(u-2.2))
        return im
    d=f'{SRC}/{k}';i=i0+int(u*FPS);im=plan(d,min(dernier(d)-1,i),(z0+(z1-z0)*q)*(1+(.1*(1-out(u/.16)) if b0 else 0)),c)
    if k=='perdu':vie(im,.01,500,1+.05*math.sin(t*14)**2);r=.5+.5*math.sin(t*14);im.alpha_composite(spr(('rouge',round(r*6)),lambda:Image.fromarray(np.dstack([np.full((H,W,3),(255,30,30),'u1'),(np.clip((np.hypot(*(np.mgrid[0:H,0:W]-np.array([960,540])[:,None,None])/[[[960]],[[540]]])-.8)/.6,0,1)*(60+110*round(r*6)/6)).astype('u1')]),'RGBA')))
    if k=='gagne':
        v=max(0,1-i/130*.97) if i<130 else 0;vie(im,v,500,1)
        if i>=130:
            a=(i-130)/60
            if a<.16:im=Image.blend(im,Image.new('RGBA',im.size,(255,248,220,255)),.85*(1-a/.16))
            pose(im,mot('GAGNÉ !' if FR else 'VICTORY!',200 if FR else 180,'#ffe45e','#7a2a0a',18),540,1130,saut(a))
    if b0 and u<.1:im=Image.blend(im,Image.new('RGBA',im.size,(255,250,235,255)),.45*(1-u/.1))
    if x:pose(im,titre(f'{TX}{x}.png',690 if k in('perdu','gagne') else 900),525,248 if k in('perdu','gagne') else 310,(1+.09*(1-out(t/.2)) if not b0 else 1 if k=='gagne' else saut(u)))
    elif k=='arene':pose(im,titre(TX+'reviens.png',900),525,310,1)
    return im
def son(f):
    s=Son(FIN);s.plan(f'{SRC}/perdu',0,6*B,.8);s.joue('hurle1',.9,1,0);s.joue('boum4',.7,.8,0);T=6*B;s.joue('boum4',1,.55,T);s.joue('j_perdu',.8,1,T+.05)
    for i in range(6):s.joue('goutte',.35,1.5,i*B)
    for k,b0,db,*_ in L[2:]:
        if k in('mine','arene','gagne'):s.plan(f'{SRC}/{k}',b0*B,db*B,.7)
        s.joue('fuite',.4,.9,b0*B-.08)
    for i in range(4):s.joue('boum2',.7,1.1-.1*i,(17+i*.5)*B);s.joue('metal',.4,1,(17+i*.5)*B)
    V=20*B+130/60;s.joue('boum4',1.1,.55,V);s.joue('hurle2',.8,.8,V);s.joue('j_gagne2',.8,1,V+.1);s.duck(V,.4,.5);s.joue('rugit',.9,.8,28*B);s.joue('pop2',.5,1.1,28*B+1.2);s.joue('pop3',.5,1.2,28*B+1.7)
    s.rends(f,MUS,9*B if 0 else 0,1.0,courbe=[(0,.75),(T-.02,.75),(T+.02,.12),(9*B-.05,.12),(9*B,1),(FIN,1)])
if __name__=='__main__':monte(image,son,FIN,OUT,[float(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else None)
