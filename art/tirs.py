# Tirs, explosions image par image et petits objets d'atelier : python tirs.py [noms]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import *
from monde import bouton,allumette
R=math.radians;C=clay;X=(0,R(90),0)
def flamme(p,s,cs=('#f0692e','#f2a53a','#ffe08a')):
    for i,(c,k) in enumerate(zip(cs,(1,.68,.38))):tube([(p[0]-.02*i,p[1]-.09*s*i,p[2]),(p[0]-.45*s*k,p[1]-.09*s*i,p[2]+.05*s),(p[0]-1.1*s*k,p[1]-.09*s*i,p[2]-.03*s)],[.34*s*k,.3*s*k,.01],C(c))
def queue(cs,L=1.0,z=.16,n=3):
    for i in range(n):a=(i-(n-1)/2)*.5;tube([(-.3,0,0),(-.3-L*.5,-.02*i,a*z*3),(-.3-L,-.02*i,a*z*5.4)],[.1,.15,.03],C(cs[i%len(cs)]))
def t_sarbacane_0():tube([(-.9,0,0),(.75,0,0)],.07,C('#e6c58c'),smooth=False);lathe([(.17,0),(.13,.15),(0,.5)],C('#6fae3c'),loc=(.55,0,0),rot=X);queue(('#d94f43','#fff0d2','#d94f43'),.55,.22)
def t_sarbacane_1():tube([(-.7,0,0),(1.25,0,0)],[.05,.008],C('#c3c8d2'),smooth=False);ball(C('#d94f43'),lambda d:d*.32,loc=(-.75,0,0));tube([(-1.0,0,0),(-1.4,0,.2),(-1.75,0,-.12),(-2.2,0,.1)],.05,C('#d94f43'))
def t_riz_0():
    for p,a in(((.25,-.1,.12),.3),((-.25,0,.2),-.4),((0,-.15,-.22),.1)):ball(C('#fffaf0'),lambda d:d*[.34,.2,.2],loc=p,rot=(0,a,0))
def t_riz_1():
    for p,c in(((.3,-.1,.05),'#e2487f'),((-.2,0,.25),'#4fb5c8'),((-.12,-.15,-.25),'#ffd257')):ball(C(c),lambda d:d*.27,loc=p);ball(C('#2b2438'),lambda d:d*[.08,.03,.08],loc=(p[0]-.03,p[1]-.25,p[2]),nu=16,nv=8)
def t_baguettes_0():
    for z,a in((.13,.03),(-.13,-.03)):tube([(-1.3,0,z*1.2),(.6,0,z)],[.1,.08],C('#c8473c'),smooth=False);tube([(.6,0,z),(1.4,0,z*.8)],[.08,.03],C('#e6b06a'),smooth=False);torus(.095,.03,C('#ffd257'),loc=(.55,0,z),rot=X)
def t_baguettes_1():box(1.9,.16,.16,.03,C('#e6c58c'),loc=(-.1,0,0));ball(C('#d0382f'),lambda d:d*[.24,.17,.17],loc=(.85,0,0));flamme((1.1,-.1,0),.75)
def t_baguettes_2():tube([(-1.1,0,0),(1.5,0,0)],[.09,.01],C('#ffd257'),smooth=False);ball(C('#5fb5e8'),lambda d:d*.24,loc=(-1.15,0,0));tube([(-.9,-.1,0),(-.6,-.12,.2),(-.3,-.12,-.18),(0,-.12,.16),(.3,-.1,-.1),(.5,-.1,.05)],.05,C('#7a55d8'))
def t_patate_0():
    ball(C('#d9a45b'),lambda d:np.c_[d[:,0]*.72,d[:,1]*.5,d[:,2]*.5]*(1+.07*np.sin(3*d[:,0]+4*d[:,2]))[:,None])
    for x,z in((-.3,.15),(.2,.25),(.35,-.12),(-.1,-.22),(-.45,-.1)):ball(C('#8a5a30'),lambda d:d*[.06,.03,.05],loc=(x,-.47+.3*(x*x+z*z),z),nu=14,nv=8)
def t_patate_1():
    ball(C('#5a4a72'),lambda d:d*.6);lathe([(.2,0),(.2,.14),(0,.14)],C('#eab23f'),loc=(-.3,0,.48),rot=(0,R(-32),0));tube([(-.36,0,.6),(-.5,0,.85),(-.8,0,.8)],.05,C('#e6c58c'));flamme((-.8,-.05,.82),.35)
    for s in(-1,1):ball(C('#fff6e0'),lambda d:d*[.13,.06,.16],loc=(.12+s*.2,-.56,.08));ball(C('#241d2c'),lambda d:d*[.06,.05,.08],loc=(.16+s*.2,-.62,.06),nu=16,nv=10)
    tube([(-.05,-.56,-.2),(.14,-.6,-.27),(.33,-.53,-.2)],.03,C('#241d2c'))
def t_patate_2():
    ball(C('#f0b93c'),lambda d:np.c_[d[:,0]*.75,d[:,1]*.55,d[:,2]*.55]*(1+.06*np.sin(3*d[:,0]+4*d[:,2]))[:,None])
    for i in range(5):a=(i-2)*.24;tube([(a,-.05,.45),(a*1.25,-.05,.85-.12*(i%2))],[.13,.02],C('#d0382f'),smooth=False);ball(C('#fff0d2'),lambda d:d*.07,loc=(a*1.25,-.05,.88-.12*(i%2)),nu=14,nv=8)
    for x,z,c in((-.3,.05,'#3f86c4'),(.1,-.1,'#d94f43'),(.42,.1,'#4fae8a')):ball(C(c),lambda d:d*[.1,.06,.1],loc=(x,-.5+.3*x*x,z))
def t_fusee_1():lathe([(.0,-.75),(.24,-.75),(.27,.3),(.0,1.0)],C('#fff0d2'),soft=False,rot=X);lathe([(.275,.28),(.0,1.02)],C('#d0382f'),rot=X);torus(.27,.05,C('#3f86c4'),loc=(-.35,0,0),rot=X);ball(C('#3f86c4'),lambda d:d*[.13,.06,.13],loc=(.0,-.25,0));[plate([(-.8,.15*s),(-.35,.2*s),(-1.0,.55*s)],.03,.04,C('#3f86c4')) for s in(-1,1)];flamme((-.75,0,0),.8)
def t_fusee_2():
    lathe([(.0,-.8),(.3,-.8),(.34,.35),(.0,1.15)],C('#7a55d8'),rot=X);tube([(x,-.36*math.sin(x*9),.36*math.cos(x*9)) for x in np.linspace(-.75,.4,40)],.05,C('#ffd257'),res=2);lathe([(.35,.32),(.0,1.18)],C('#ffd257'),rot=X)
    for s in(-1,1):plate([(-.85,.2*s),(-.3,.25*s),(-1.15,.7*s)],.03,.05,C('#e2487f'))
    flamme((-.8,0,0),1.05,('#e2487f','#f2a53a','#fff0b0'))
def t_dragon_2():
    ball(C('#f0692e'),lambda d:np.c_[d[:,0]*.6,d[:,1]*.45,d[:,2]*.45]);ball(C('#f0692e'),lambda d:np.c_[d[:,0]*.45,d[:,1]*.32,d[:,2]*.24],loc=(.55,0,.08));ball(C('#a8302f'),lambda d:np.c_[d[:,0]*.4,d[:,1]*.25,d[:,2]*.13],loc=(.45,0,-.24),rot=(0,.35,0));ball(C('#ffd84a'),lambda d:d*[.13,.08,.12],loc=(.22,-.38,.2));ball(C('#241d2c'),lambda d:d*[.05,.05,.09],loc=(.26,-.45,.2),nu=14,nv=8)
    for a,z in((.55,.42),(.2,.55)):tube([(a-.4,-.05,z-.1),(a-.8,-.05,z+.15),(a-1.25,-.05,z+.12)],[.13,.1,.01],C('#ffd257'))
    flamme((-.35,.05,-.05),1.25);flamme((-.3,0,.28),.75)
def t_yin_0():
    P=[(.62,.78),(.1,.62,1),(-.24,.25,1),(-.3,-.1,1),(-.12,-.5,1),(.5,-.8),(.2,-.42,1),(.1,-.02,1),(.2,.36,1)];plate([(-x,z,*k) for x,z,*k in P],.05,.09,C('#7a5cd0'));ball(C('#f7efdf'),lambda d:d*[.13,.1,.13],loc=(.12,-.12,0))
def t_yang_0():
    for i in range(9):t=i*2*math.pi/9;tube([(.35*math.cos(t),0,.35*math.sin(t)),(.82*math.cos(t),0,.82*math.sin(t))],[.17,.01],C('#f0892e'),smooth=False)
    ball(C('#ffd257'),lambda d:d*[.5,.3,.5]);tube([(.3*(1-u*.9)*math.cos(u*11),-.28-.04*u,.3*(1-u*.9)*math.sin(u*11)) for u in np.linspace(0,1,12)],.05,C('#f0892e'))
def t_coco():
    ball(C('#7d5234'),lambda d:d*.62)
    for x,z in((-.18,.2),(.2,.2),(.0,-.08)):ball(C('#2b1a14'),lambda d:d*[.1,.05,.1],loc=(x,-.58,z),nu=16,nv=8)
    for i in range(12):a=i*.55;tube([(.5*math.cos(a),-.35,.5*math.sin(a)),(.7*math.cos(a+.15),-.3,.7*math.sin(a+.15))],[.05,.005],C('#9a6a42'))
TIRS={k[2:]:v for k,v in globals().items() if k.startswith('t_')}
# Explosions en animation image par image : cinq sculptures par famille
PAL=dict(sarbacane=('#7fb84a','#c8df8a','#fff6d8'),riz=('#f3ead6','#fffaf0','#ffd9a8'),baguettes=('#d94f43','#f2a07a','#fff0d2'),patate=('#e0702e','#f2b53a','#fff0c0'),jaderay=('#2f9a86','#6fd0b0','#e6fff4'),fusee=('#e2487f','#ffd257','#fff3e0'),dragon=('#c8322a','#f0762e','#ffd84a'),yin=('#5a45b0','#a98cf0','#f3ecff'),yang=('#f0a02e','#ffd257','#fffbe6'),fee=('#4fa5d8','#b8e4f5','#ffffff'))
def eclat(cs,f,seed):
    g=np.random.default_rng(seed);c1,c2,c3=cs
    def couche(n,r0,r1,w,c,y,pointe=.02,dec=0,bul=0):
        ball(C(c),lambda d:d*[r0,.22,r0]*(1+.08*np.sin(5*np.arctan2(d[:,2],d[:,0])+seed))[:,None],loc=(0,y,0))
        for i in range(n):
            a=2*math.pi*(i+dec)/n+g.normal(0,.09);L=r1*g.uniform(.78,1.12);p=lambda q:(q*math.cos(a),y,q*math.sin(a));tube([p(r0*.55),p((r0+L)*.55),p(L)],[w,w*.75,pointe],C(c))
            if bul:ball(C(c),lambda d:d*bul*g.uniform(.8,1.2),loc=p(L*1.02),nu=30,nv=18)
    if f==0:couche(7,.4,.72,.2,c2,0,.06);ball(C(c3),lambda d:d*[.3,.15,.3],loc=(0,-.25,0))
    if f==1:couche(11,.72,1.35,.27,c1,0);couche(9,.5,.98,.22,c2,-.24,.02,.5);couche(7,.26,.55,.15,c3,-.46)
    if f==2:couche(12,.95,1.62,.27,c1,0,.09,0,.17);couche(10,.7,1.22,.22,c2,-.24,.02,.5);couche(8,.36,.72,.16,c3,-.46)
    if f==3:
        for n,r,w,c,y in((12,1.42,.23,c1,0),(10,1.02,.18,c2,-.15)):
            for i in range(n):
                a=2*math.pi*(i+.5*(y<0))/n+g.normal(0,.1);q=r*g.uniform(.9,1.1);tube([(q*.72*math.cos(a),y,q*.72*math.sin(a)),(q*math.cos(a),y,q*math.sin(a)),(q*1.22*math.cos(a),y,q*1.22*math.sin(a))],[.04,w,w*.75],C(c))
        for i in range(6):a=i*1.05;ball(C(c3),lambda d:d*.11,loc=(.62*math.cos(a),-.2,.62*math.sin(a)),nu=20,nv=12)
    if f==4:
        for i in range(17):a=2*math.pi*i/17+g.normal(0,.12);q=g.uniform(1.3,1.85);w=g.uniform(.06,.14);ball(C((c1,c2,c1,c3)[i%4]),lambda d:d*[w*1.2,w,w],loc=(q*math.cos(a),0,q*math.sin(a)),nu=20,nv=12)
def galette(cs,seed=4):
    """Trace d'impact : une galette écrasée au sol."""
    for c,r,y in((cs[0],1.0,0),(cs[1],.62,-.05)):ball(C(c),lambda d:d*[r,.07,r]*(1+.13*np.sin(6*np.arctan2(d[:,2],d[:,0])+seed)+.07*np.sin(11*np.arctan2(d[:,2],d[:,0])))[:,None],loc=(0,y,0))
def objet(k):
    if k.startswith('bouton'):e=empty((0,0,0));bouton(dict(r='#d94f43',b='#3f86c4',o='#eab23f',v='#4f9a5a')[k[-1]],.9)
    if k=='allumette':allumette(1.9)
    if k=='sequin':
        P=[];[P.append(((.95 if i%2==0 else .42)*math.sin(i*math.pi/5),(.95 if i%2==0 else .42)*math.cos(i*math.pi/5))) for i in range(10)];e=empty((0,0,.1),(R(-90),0,0));plate(P,.04,.07,C('#ffd257'),parent=e)
    if k.startswith('fil'):tube([(.8*(t-.5)*2,.35*math.sin(t*9+(k[-1]=='2')),.1+.05*math.sin(t*5)) for t in np.linspace(0,1,9)],.07,C('#d0382f' if k=='fil1' else '#3f86c4'))
    if k=='coton':
        g=np.random.default_rng(3)
        for i in range(16):a=i*2.4;q=.55*math.sqrt(i/16);r=g.uniform(.3,.42);ball(C('#fbf7ef'),lambda d:d*r*(1+.06*np.sin(d@np.array([9,7,8])))[:,None],loc=(q*math.cos(a),q*math.sin(a),.3+.2*(1-q)),nu=40,nv=24)
    if k=='copeau':tube([(.4*math.cos(t)*(1-t*.05),.4*math.sin(t)*(1-t*.05),.1+.04*t) for t in np.linspace(0,7,14)],.13,C('#e6c58c'))
OBJ=dict(boutonr=17,boutonb=17,boutono=17,boutonv=17,allumette=26,sequin=17,fil1=26,fil2=26,coton=26,copeau=18)
def petit(name,w,h,u,res,face=True):
    prend(name,0,0 if face else .1,w,h,units=u,pitch=0 if face else 90,res=res,samples=24,ground=False,key=1.05)
if __name__=='__main__':
    q=sys.argv[1].split(',') if len(sys.argv)>1 else ['tirs','boum','obj']
    for k,f in TIRS.items():
        if 'tirs' in q or k in q:reset();lib._g=np.random.default_rng(1);f();petit('s_'+k,4.4 if 'coco' not in k else 1.8,2.4 if 'coco' not in k else 1.8,17,2.4)
    for k,cs in PAL.items():
        if 'boum' in q or k in q:
            for f in range(5):reset();lib._g=np.random.default_rng(f);eclat(cs,f,7+f);petit(f'e_{k}_{f}',4.2,4.2,30,1.5)
            reset();galette(cs);petit(f'g_{k}',2.6,2.6,40,1)
    for k,u in OBJ.items():
        if 'obj' in q or k in q:reset();objet(k);petit('o_'+k,2.6,2.6,u,2.2,False)
