# Icônes de groupe du jeu : sabres de bambou croisés (Combats), sac d'aventure (Menu), coupe du classement. python menus.py [noms]
from boss import *
import json
def combats(w):
    for s in(-1,1):
        e=empty((0,-.12*s,0),(0,R(s*42),0),1,w)
        box(.3,.16,1.55,.05,clay('#e9e3d4'),parent=e,loc=(0,0,.55));lathe([(.17,0),(.1,.2),(0,.34)],clay('#e9e3d4'),n=4,smooth=False,parent=e,loc=(0,0,1.3),scale=(1,.55,1),rot=(0,0,.78))
        box(.07,.2,1.4,.03,clay('#c9bfa8'),parent=e,loc=(0,0,.5));box(.86,.3,.2,.08,clay('#f0b02e'),parent=e,loc=(0,0,-.3))
        tube([(0,0,-.35),(0,0,-1.1)],[.14,.14],clay('#6fae3c'),parent=e,smooth=False)
        for z in(-.55,-.85):torus(.145,.04,clay('#b9cf5c'),parent=e,loc=(0,0,z))
        ball(clay('#f0b02e'),lambda d:d*.2,parent=e,loc=(0,0,-1.18))
def sac(w):
    ball(clay('#c98a3f'),lambda d:np.c_[d[:,0]*1.12,d[:,1]*.62,np.sign(d[:,2])*np.abs(d[:,2])**.75*.98],parent=w,loc=(0,0,-.2))
    for s in(-1,1):tube([(s*.45,.1,.6),(s*.42,.1,1.15),(0,.1,1.32)],[.09,.09,.09],clay('#7a4a28'),parent=w)
    ball(clay('#5f9a38'),lambda d:np.c_[d[:,0]*1.14,d[:,1]*.68,np.where(d[:,2]>0,d[:,2]*.52,d[:,2]*.42)],parent=w,loc=(0,-.05,.38))
    tube([(1.08*math.sin(t),-.6*math.cos(t)-.09,.2-.2*math.cos(t)) for t in np.linspace(-1.4,1.4,14)],.05,clay('#cfe08a'),parent=w)
    box(.42,.16,.5,.07,clay('#f0b02e'),parent=w,loc=(0,-.72,-.08));ball(clay('#7a4a28'),lambda d:d*[.09,.06,.12],parent=w,loc=(0,-.82,-.12))
    for s in(-1,1):box(.5,.2,.46,.08,clay('#a86c2e'),parent=w,loc=(s*.62,-.5,-.66),rot=(0,0,s*.35))
def coupe(w):
    g=clay('#f0b02e');d=clay('#d98a1c')
    lathe([(.12,-.45),(.3,-.38),(.62,-.1),(.8,.35),(.86,.85),(.94,.93),(.84,.99),(.72,.9),(.6,.5)],g,n=28,parent=w)
    ball(d,lambda q:q*[.74,.74,.08],parent=w,loc=(0,0,.86))
    for s in(-1,1):tube([(s*.8,0,.72),(s*1.2,0,.74),(s*1.28,0,.4),(s*1.02,0,.06),(s*.62,0,-.06)],[.1,.11,.11,.1,.08],g,parent=w)
    lathe([(.13,-.42),(.12,-.72),(.34,-.86),(.36,-.94)],d,n=20,parent=w)
    box(1.05,.8,.36,.08,clay('#7a4a28'),parent=w,loc=(0,0,-1.1))
    # Tête de panda en médaille
    y=-.82;c=clay('#fbf3e2');n=clay('#33272b')
    ball(c,lambda q:q*[.36,.12,.32],parent=w,loc=(0,y,.36))
    for s in(-1,1):
        ball(n,lambda q:q*[.12,.08,.12],parent=w,loc=(s*.27,y,.62));ball(n,lambda q:q*[.085,.05,.1],parent=w,loc=(s*.14,y-.11,.38),rot=(0,s*.4,0))
    ball(n,lambda q:q*[.05,.04,.035],parent=w,loc=(0,y-.13,.26))
def boutique(w):
    # Petit étal : auvent rayé rouge et crème, comptoir en bois, un pot de jade posé dessus
    r=clay('#d9483b');c=clay('#fbf0d8');b=clay('#a86a3c');f=clay('#7a4a28')
    box(1.9,.9,.62,.1,b,parent=w,loc=(0,0,-.72));box(2.1,1.05,.16,.07,f,parent=w,loc=(0,-.02,-.36))
    for s in(-1,1):tube([(s*.86,.1,-.4),(s*.86,.1,.62)],.075,f,parent=w)
    for i in range(6):
        x=-.95+.38*i;m=r if i%2==0 else c
        tube([(x,.42,1.02),(x,-.05,.86),(x*1.04,-.5,.56)],[.2,.215,.22],m,parent=w)
        ball(m,lambda q:q*[.225,.12,.2],parent=w,loc=(x*1.04,-.54,.46))
    for x,z,q0 in((-.3,-.12,.2),(.12,-.14,.18),(-.08,.1,.17)):ball(clay('#ef9db4'),lambda q:q*q0,parent=w,loc=(x,-.3,z))
    ball(clay('#f2b632'),lambda q:q*[.17,.08,.17],parent=w,loc=(.52,-.36,-.12))
def pub(w):
    # Petite télé panda : oreilles noires, écran sombre, triangle de lecture vert bambou
    n=clay('#2f2a35');c=clay('#fbf3e2');v=clay('#8fd14a')
    for s in(-1,1):
        ball(n,lambda q:q*[.34,.2,.34],parent=w,loc=(s*.72,.08,.74));ball(n,lambda q:q*[.2,.16,.13],parent=w,loc=(s*.5,0,-.84))
    box(2.2,.62,1.6,.3,c,parent=w,loc=(0,0,-.02));box(1.72,.2,1.14,.2,n,parent=w,loc=(0,-.3,-.02))
    plate([(-.3,.4),(.42,0),(-.3,-.4)],.05,.09,v,parent=w,loc=(0,-.46,-.02))
def barre(w):
    # La télé panda derrière un panneau d'interdiction
    pub(w);r=clay('#e0402f');torus(1.12,.15,r,parent=w,loc=(0,-.75,0),rot=(R(90),0,0));tube([(-.76,-.78,.76),(.76,-.78,-.76)],.15,r,parent=w,smooth=False)
def zero(w):
    barre(w);g=clay('#f6bf2f')
    for k in range(5):
        a=k*2*math.pi/5+math.pi/2;ball(g,lambda q:q*[.3,.14,.17],parent=w,loc=(.84+math.cos(a)*.2,-1.0,-.78+math.sin(a)*.2),rot=(0,-a,0))
    ball(g,lambda q:q*[.22,.16,.22],parent=w,loc=(.84,-1.02,-.78))
def autom(w):
    # Rouage en pâte, flèche vert bambou qui monte
    o=clay('#f0a02e');v=clay('#6fae3c')
    for k in range(8):
        a=k*math.pi/4;box(.42,.42,.42,.12,o,parent=w,loc=(math.cos(a)*.92,0,math.sin(a)*.92),rot=(0,-a,0))
    torus(.68,.3,o,parent=w,rot=(R(90),0,0));ball(clay('#7a4a28'),lambda q:q*[.62,.12,.62],parent=w)
    plate([(0,.74),(.56,.1),(.22,.1),(.22,-.6),(-.22,-.6),(-.22,.1),(-.56,.1)],.06,.08,v,parent=w,loc=(0,-.42,0))
def veille(w):
    # Croissant de lune endormi, et deux étoiles
    n=28;V=[];ang=np.linspace(-2.15,2.15,n)
    tube([(-math.cos(t)*.78+.1,0,math.sin(t)*.86) for t in ang],[.04+.36*math.cos(t/2.15*1.5) for t in ang],clay('#f5cf6b'),parent=w)
    for s in(0,1):tube([(-.86+s*.3+.1*math.cos(t),-.4,.1+.09*math.sin(t)) for t in np.linspace(math.pi,2*math.pi,8)],.035,clay('#5a3a1c'),parent=w)
    for x,z,r in((.62,.5,.24),(.8,-.28,.16)):
        for k in range(5):
            a=k*2*math.pi/5+math.pi/2;ball(clay('#fbf3e2'),lambda q:q*[r*.62,r*.5,r*.34],parent=w,loc=(x+math.cos(a)*r*.62,-.1,z+math.sin(a)*r*.62),rot=(0,-a,0))
        ball(clay('#fbf3e2'),lambda q:q*r*.55,parent=w,loc=(x,-.12,z))
def infos(w):
    # Mégaphone de bambou : pavillon doré, corps rouge, poignée, trois éclats de voix
    e=empty((-.12,0,-.05),(0,R(-18),0),1,w)
    lathe([(0,-.95),(.3,-.95),(.34,-.7),(.42,-.2),(.62,.3),(.92,.72),(.98,.86),(.9,.92),(.7,.6),(.0,.3)],clay('#f0a02e'),parent=e,rot=(0,R(90),0))
    lathe([(0,-1.02),(.34,-1.02),(.4,-.9),(.42,-.55),(.38,-.45),(0,-.45)],clay('#d8382f'),parent=e,rot=(0,R(90),0))
    torus(.93,.1,clay('#fbf3e2'),parent=e,loc=(.84,0,0),rot=(0,R(90),0))
    tube([(-.35,-.1,-.35),(-.42,-.1,-1.0)],[.17,.2],clay('#7a4a28'),parent=e)
    for a in(-32,0,32):
        t=math.radians(a+18);tube([(math.cos(t)*1.12,-.2,math.sin(t)*1.12),(math.cos(t)*1.42,-.2,math.sin(t)*1.42)],[.09,.1],clay('#6fae3c'),parent=w)
if __name__=='__main__':
    for k,f in(('combats',combats),('menu',sac),('coupe',coupe),('veille',veille),('boutique',boutique),('pub',pub),('barre',barre),('zero',zero),('auto',autom),('infos',infos)):
        if len(sys.argv)>1 and k not in sys.argv[1].split(','):continue
        reset();r=empty((0,0,0),(0,0,0));f(r);prend('i_'+k,0,.1,3.0,3.0,units=25,pitch=10,res=3.4,samples=40,ground=False)
        q=68 if k in('barre','zero') else 76;json.dump(dict(x=-q/2,y=-q/2,w=q,h=q),open(RAW+f'i_{k}.json','w'))
