# Short « Niveau 1 contre niveau 12 » : la même arme, un monde par niveau. python tools/pub-niveaux.py fr|en plans sortie.mp4 [instants…]
# Musique : « Bouncer », Of Far Different Nature, CC0 (opengameart.org/content/bouncer-0), 128 temps par minute, l'explosion à 15,0 s
import sys;from pub import *
LG,SRC,OUT=sys.argv[1:4];TX=f'/tmp/tt3/{LG}_';FR=LG=='fr';B=60/128;MUS=os.environ.get('MUS','/tmp/mz/bouncer-0__Of_20Far_20Different_20Nature_20__20Bouncer_20_28CC0_29.mp3');FIN=14.95
# (niveau, plan, début en temps, durée en temps, première image)
L=[(12,'n12b',0,1,40),(1,'n1',1,3,0),(2,'n2',4,2,0),(3,'n3',6,2,0),(4,'n4',8,2,0)]+[(5+i,f'n{5+i}',10+i,1,6) for i in range(7)]+[(0,None,17,1,0),(12,'n12a',18,4,14),(12,'n12b',22,4,10),(-1,None,26,99,0)]
CO=['#cfe59a','#e3e7ee','#f0b27c','#a9cbea','#ffffff','#ffe27a','#7ff0bd','#ff9aa8','#9cc0ff','#ffb14a','#d9b8ff','#ffe45e']
def jauge(im,n,q=1):
    # Douze cases qui se remplissent : on voit ce qui reste avant la fin
    w=66;x0=540-6*w+3
    for i in range(12):
        c=CO[i] if i<n else '#1a1226'
        def f():
            m=Image.new('RGBA',(60,34));ImageDraw.Draw(m).rounded_rectangle((2,2,57,31),11,fill=c,outline='#fff6e0' if i<n else '#6a5a80',width=4);return m
        pose(im,spr(('j',i,i<n),f),x0+i*w+30,592,q if i==n-1 else 1)
def image(t):
    b=t/B;n,k,b0,db,i0=[l for l in L if b>=l[2]-1e-6][-1];u=t-b0*B;im=None
    if n==-1:
        im=rayons('#5a1fb0','#ff9ad5',cy=940).copy();a=[f'{RAW}w_patate_{i}.png' for i in range(12)]
        # Les douze niveaux de l'arme, en éventail, le dernier en grand au centre
        for i in range(11):
            g=math.radians(200+i*14+u*4);r=470*out((u-.02*i)/.3);pose(im,spr(('a',i),lambda:ombre(img(a[i],230),12,8,.6)),540+math.cos(g)*r,940+math.sin(g)*r*.9)
        pose(im,lueur('#fff0b0',520),540,940,1,.8);pose(im,spr('a12',lambda:ombre(img(a[11],700))),540,940+math.sin(u*4)*14,saut(u))
        pose(im,spr('logo',lambda:img(RAW+'ov_titre.png',560)),540,215,saut(u-.05));pose(im,titre(TX+'ou.png',820),525,1275,saut(u-.35))
        if u>.95:pose(im,mot('Ton niveau en commentaire !' if FR else 'Comment your level!',62),500,1520,saut(u-.95))
        if u>1.45:pose(im,mot('Jeu gratuit : lien en commentaire et sur mon profil' if FR else 'Free game: link in comments and on my profile',40,'#ffe45e'),500,1597,saut(u-1.45))
        if u>1.95:pose(im,mot('Un like nous aide beaucoup !' if FR else 'A like helps us a lot!',46,'#ffffff'),500,1665,saut(u-1.95))
        return im
    if n==0:
        # Le silence avant l'explosion
        im=Image.new('RGBA',(W,H),(10,6,20,255));z=1+.5*(u/B)**2;pose(im,lueur('#8a4dff',500),540,960,z,.7);pose(im,mot('12',520,'#ffe45e','#5a1f8f',26),540,960,z);return im
    d=f'{SRC}/{k}';nb=spr(('n',k),lambda:len([f for f in os.listdir(d) if f.endswith('.jpg')]))
    z={1:2.0,12:1.55 if k=='n12a' else 1.45}.get(n,1.85-.02*n);q=u/(db*B);im=plan(d,min(nb-1,i0+int(u*FPS)),z*(1+.08*q)*(1+.13*(1-out(u/.14))),(.5,.455) if n<12 else (.55,.45))
    if b0:
        f=(.5+.04*n)*(1-u/.1) if u<.1 else 0
        if f>0:im=Image.blend(im,Image.new('RGBA',im.size,(255,250,235,255)),min(.9,f))
    if n==12 and b0>=18:
        im.alpha_composite(spr('vio',lambda:Image.fromarray(np.dstack([np.full((H,W,3),(120,40,255),'u1'),(np.clip((np.hypot(*(np.mgrid[0:H,0:W]-np.array([960,540])[:,None,None])/[[[960]],[[540]]])-.75)/.6,0,1)*120).astype('u1')]),'RGBA')));pose(im,titre(TX+'n12.png',900 if b0==18 else 700),525,300,saut(u) if b0==18 else 1)
    elif b<4:# l'accroche reste le temps du niveau 1
        pose(im,titre(TX+'attends.png',930),525,320,1+.09*(1-out(t/.2)))
        if b>=1:jauge(im,1);pose(im,mot(('NIVEAU ' if FR else 'LEVEL ')+'1',120,CO[0]),540,1500,saut(u))
        return im
    else:pose(im,mot(('NIVEAU ' if FR else 'LEVEL ')+str(n),150+6*n if FR else 170+6*n,CO[n-1],'#2a1636',16),525,345,saut(u,.16))
    jauge(im,n,1+.5*(1-out(u/.2)));return im
def son(f):
    s=Son(FIN);s.joue('boum4',.9,.8,0);s.joue('fuite',.5,1.3,B-.1);s.joue('j_pas',.4,1.1,B+.05)
    for n,k,b0,db,i0 in L[1:]:
        t=b0*B
        if k:
            s.plan(f'{SRC}/{k}',t,db*B,.55+.03*n)
            if n<12:s.joue('pop1',.5,.85*2**((n-1)/12),t);s.joue('boum3',.10*n,1.25-.05*n,t+.04)
    D=18*B;s.joue('non',.4,.7,17*B);s.joue('boum4',1.1,.6,D);s.joue('boum4',.8,.8,D+.02);s.joue('j_fusion',.6,1,D);s.joue('boum4',.9,.65,22*B);s.joue('fuite',.5,.8,26*B-.08);s.joue('j_gagne',.45,1,26*B);s.joue('pop2',.5,1.1,26*B+.95);s.joue('pop3',.5,1.2,26*B+1.45);s.duck(D,.7,.25)
    s.rends(f,MUS,15.0-D,1.25,courbe=[(0,.75),(17*B-.02,.95),(17*B,.25),(D-.02,.25),(D,1.15),(FIN,1.1)])
if __name__=='__main__':monte(image,son,FIN,OUT,[float(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else None)
