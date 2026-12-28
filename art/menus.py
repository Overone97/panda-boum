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
if __name__=='__main__':
    for k,f in(('combats',combats),('menu',sac),('coupe',coupe)):
        if len(sys.argv)>1 and k not in sys.argv[1].split(','):continue
        reset();r=empty((0,0,0),(0,0,0));f(r);prend('i_'+k,0,.1,3.0,3.0,units=25,pitch=10,res=3.4,samples=40,ground=False)
        json.dump(dict(x=-38,y=-38,w=76,h=76),open(RAW+f'i_{k}.json','w'))
