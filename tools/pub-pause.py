# Short « Mets sur pause » : quel panda es-tu ? python tools/pub-pause.py fr|en plans(dossier) sortie.mp4 [instants…]
# Musique : « Funked Up », Joth, CC0 (opengameart.org/content/funked-up), 87 temps par minute
import sys;from pub import *
LG,SRC,OUT=sys.argv[1:4];SK='/tmp/sk/';TX=f'/tmp/tt3/{LG}_';FR=LG=='fr';B=60/87;MUS=os.environ.get('MUS','/tmp/mz/funked-up__Funked_20Up.mp3')
FIN=14.95;T1,T2,T3,T4,T5=[round(k*B*FPS)/FPS for k in(8,10,12,15,18)]
P=[('classique',1,'Classique','Classic'),('kungfu',2,'Kung-fu','Kung fu'),('glouton',1,'Glouton','Glutton'),('ninja',3,'Ninja','Ninja'),('sushi',1,'Sushi saumon','Salmon sushi'),('pirate',2,'Pirate','Pirate'),('chevalier',3,'Chevalier','Knight'),('boba',1,'Bubble tea','Bubble tea'),('dj',2,'DJ de nuit','Night DJ'),('midas',4,'Midas','Midas'),('chef',1,'Chef riz','Rice chef'),('samourai',3,'Samouraï','Samurai'),('astro',2,'Astronaute','Astronaut'),('viking',3,'Viking','Viking'),('pasteque',1,'Pastèque','Watermelon'),('sorcier',2,'Sorcier','Wizard'),('dragon',3,'Dragon','Dragon'),('lanterne',2,'Lanterne','Lantern'),('cyborg',3,'Cyborg','Cyborg'),('gardien',4,'Gardien du dragon','Dragon guardian'),('maitre',2,'Maître','Master'),('celeste',4,'Céleste','Celestial')]
TI=(('Gourmand','Foodie'),('Aventurier','Adventurer'),('Guerrier','Warrior'),('Légende','Legend'));CO=(('#e07a1f','#ffd27a'),('#1c66b8','#8fd4ff'),('#a81f2c','#ff9a7a'),('#4b2a9a','#d9b3ff'))
P[0],P[16]=P[16],P[0]# la première image accroche mieux avec le dragon
def pan(k,w=1240):return spr(('p',k,w),lambda:(lambda m:m.resize((w,round(w*m.height/m.width)),Image.LANCZOS))(Image.open(f'{SK}{k}.png').convert('RGBA')))
# Quand chaque panda s'arrête : sept images chacun, puis de plus en plus lent, et le plus rare tombe sur le temps
DE=[(i*7/60,i%21) for i in range(int(T1*60/7)+1) if i*7/60<T1-.02]
q,i=T1,len(DE)
for d in(.12,.15,.19,.24,.3,.379):
    DE.append((q,(i*5+3)%21));q+=d;i+=1
DE.append((T2,21))
def carte(im,k,u,z=1):
    nom,ti,a,b=P[k];im.alpha_composite(rayons(*CO[ti-1],cy=1080));pose(im,lueur('#ffffff',520),540,1130,1,.55)
    s=1+.07*(1-out(u/.09));pose(im,spr('sol',lambda:lueur('#000000',300).resize((760,150))),540,1545,1,.45);pose(im,pan(nom),540,1085+(1-out(u/.08))*-26,s*z)
    pose(im,mot((a if FR else b).upper(),104 if len(a if FR else b)<13 else 84),510,1600,1+.12*(1-out(u/.09)));pose(im,mot(TI[ti-1][0 if FR else 1],50,'#ffe08a'),510,1690);return im
def image(t):
    im=Image.new('RGBA',(W,H),(30,20,50,255))
    if t<T3:
        a,k=[d for d in DE if t>=d[0]-1e-4][-1];u=t-a
        if k==21:
            carte(im,21,u,1.0+.05*out(u/1.2));z=saut(u,.3)
            for j in range(46):
                g=np.random.default_rng(j);x=540+g.normal()*620*out(u/.7);y=1000-g.uniform(200,900)*out(u/.5)+900*u*u*g.uniform(.5,1);c=('#ffd257','#ff7ab8','#7fe0ff','#fff3c8')[j%4]
                pose(im,spr(('c',j%4),lambda:(lambda m:(ImageDraw.Draw(m).rounded_rectangle((4,8,30,24),5,fill=c),m)[1])(Image.new('RGBA',(34,34)))),x,y,1,1,int(j*40+u*500)//15*15)
            pose(im,titre(TX+'rare.png',820),525,300,z)
            if u<.12:im=Image.blend(im,Image.new('RGBA',im.size,(255,250,230,255)),.8*(1-u/.12))
        else:
            carte(im,k,u);n='pause' if t<2*B else 'quel';ut=t if n=='pause' else t-2*B;pose(im,titre(f'{TX}{n}.png',900),525,310,1+.08*(1-out(ut/.2)) if n=='pause' else saut(ut))
            if n=='pause':# deux barres : le signe pause, qui bat avec la musique
                z=1+.12*np.exp(-(t%B)/.09)
                def barres():
                    m=Image.new('RGBA',(150,150));d=ImageDraw.Draw(m);d.ellipse((2,2,148,148),fill='#d8382f',outline='#fff6e0',width=9)
                    for x in(50,82):d.rounded_rectangle((x,42,x+19,108),6,fill='#ffffff')
                    return ombre(m,14)
                pose(im,spr('barres',barres),165,600,z)
    elif t<T5:
        k,a,b,c0,c1,z0,z1,x=('chasse',T3,T4,(.5,.455),(.5,.47),1.18,1.34,'chateau') if t<T4 else ('cite',T4,T5,(.5,.72),(.5,.42),1.25,1.02,'cite')
        u=t-a;r=u/(b-a);r=r*r*(3-2*r) if k=='cite' else r;im=plan(f'{SRC}/{k}',min(125,int(u*FPS)),(z0+(z1-z0)*r)*(1+.1*(1-out(u/.2))),(c0[0]+(c1[0]-c0[0])*r,c0[1]+(c1[1]-c0[1])*r));pose(im,titre(f'{TX}{x}.png',900),525,300,saut(u))
        if u<.1:im=Image.blend(im,Image.new('RGBA',im.size,(255,250,235,255)),.45*(1-u/.1))
    else:
        # Photo de famille : toute la collection, puis la question
        u=t-T5;im.alpha_composite(rayons('#d9601a','#ffe08a',cy=700));L=[(9,2,.0),(7,1,.1),(6,0,.2)]
        R=[P[i][0] for i in(19,9,21,6,13,18,16,11,20)],[P[i][0] for i in(15,12,3,8,17,5,1)],[P[i][0] for i in(10,4,0,7,14,2)]
        for (n,j,d),r in zip(L,R):
            for i,k in enumerate(r):
                w=(400,470,560)[2-j] ;x=540+(i-(n-1)/2)*(1080/(n+.1));y=(1190,1360,1570)[2-j];h=abs(math.sin((t/B+(i%2)*.5)*math.pi))*26
                pose(im,pan(k,w),x,y-h+(1-out((u-d-.02*i)/.25))*900)
        pose(im,titre(TX+'qui.png',830),530,560,saut(u-.25));pose(im,spr('logo',lambda:img(RAW+'ov_titre.png',520)),540,215,saut(u-.05))
        if u>.9:pose(im,mot('Dis-le en commentaire !' if FR else 'Tell me in the comments!',66,'#ffffff'),530,820,saut(u-.9))
        if u>1.4:pose(im,mot('Jeu gratuit : lien en commentaire et sur mon profil' if FR else 'Free game: link in comments and on my profile',42,'#ffe45e'),530,907,saut(u-1.4))
        if u>1.9:pose(im,mot('Un like nous aide beaucoup !' if FR else 'A like helps us a lot!',48,'#ffffff'),530,975,saut(u-1.9))
    return im
def son(f):
    s=Son(FIN)
    for i,(a,k) in enumerate(DE):
        if k==21:continue
        if a>=T1:s.joue('bois2',.55,1.1+.02*i%1,a)
        elif i%3==0:s.joue('pop%d'%(1+i%2),.22,1.1+.25*((i//3)%4)/3,a)
    s.joue('gong2',.35,1.2,0);s.joue('j_gagne2',.7,1,T2);s.joue('magie',.6,1,T2+.05);s.joue('boum3',.6,.9,T2);s.duck(T2,.5,.5)
    s.plan(f'{SRC}/chasse',T3,T4-T3,.7);s.joue('fuite',.4,.9,T3-.08);s.joue('fuite',.4,.8,T4-.08);s.joue('gemme',.5,1,T4+.05);s.joue('fuite',.4,1,T5-.08);s.joue('pop1',.6,1,T5+.25);s.joue('pop2',.6,1.1,T5+.9);s.joue('pop3',.6,1.2,T5+1.4)
    s.rends(f,MUS,5.583,1.0)
if __name__=='__main__':monte(image,son,FIN,OUT,[float(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else None)
