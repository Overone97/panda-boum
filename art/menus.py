# Les deux icônes de groupe du jeu : sabres de bambou croisés (Combats) et sac d'aventure (Menu). python menus.py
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
if __name__=='__main__':
    for k,f in(('combats',combats),('menu',sac)):
        reset();r=empty((0,0,0),(0,0,0));f(r);prend('i_'+k,0,.1,3.0,3.0,units=25,pitch=10,res=3.4,samples=40,ground=False)
        json.dump(dict(x=-38,y=-38,w=76,h=76),open(RAW+f'i_{k}.json','w'))
