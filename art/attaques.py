# Attaques des boss de raid : les boules qu'ils chargent et ce qui arrive aux pandas. python attaques.py [noms] [essai]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import *
from tirs import flamme,petit
R=math.radians;C=clay;X=(0,R(90),0)
def eclat(p,d,l,r,c,n=6):
    """Un cristal pointu planté en p, dirigé vers d."""
    d=np.array(d,float);d/=np.linalg.norm(d);p=np.array(p,float);tube([tuple(p-d*.1),tuple(p+d*l*.62),tuple(p+d*l)],[r*.8,r,.015],C(c),smooth=False,res=1)
def epines(cs,n,R0,l,r,seed=2,plat=.8):
    g=np.random.default_rng(seed)
    for i in range(n):
        z=1-2*(i+.5)/n;t=i*2.4;q=math.sqrt(1-z*z);d=(q*math.cos(t),q*math.sin(t)*plat,z);eclat([k*R0 for k in d],d,l*g.uniform(.75,1.2),r*g.uniform(.8,1.15),cs[i%len(cs)])
def rouleau(cs,r=.95,w=.07,tours=2.6,y=-.55):
    """Tourbillon de boudins, posé devant la boule."""
    for k,c in enumerate(cs):a0=k*2*math.pi/len(cs);tube([(r*(1-.8*t)*math.cos(a0+t*tours*2),y-.25*t,r*(1-.8*t)*math.sin(a0+t*tours*2)) for t in np.linspace(0,1,16)],[w*(1-.5*t) for t in np.linspace(0,1,16)],C(c))
def b_jade():ball(C('#1f9a78'),lambda d:d*.62);epines(('#35c79a','#5fe0b4','#23a884'),22,.42,.62,.17)
def b_piment():
    ball(C('#c42a20'),lambda d:d*.6)
    for i in range(7):
        t=i*2*math.pi/7;c,s=math.cos(t),math.sin(t);tube([(c*.35,-.45,s*.35),(c*.75,-.5,s*.75),(c*1.02+s*.18,-.42,s*1.02-c*.18)],[.17,.15,.015],C('#e0402a' if i%2 else '#f0692e'));ball(C('#5f9a35'),lambda d:d*.12,loc=(c*.3,-.6,s*.3),nu=30,nv=16)
    ball(C('#ffb52e'),lambda d:d*.24,loc=(0,-.62,0))
def b_orage():
    g=np.random.default_rng(3)
    for i in range(18):a=i*2.4;q=.66*math.sqrt(i/18);r=g.uniform(.28,.4);ball(C('#4a62a8' if i%3 else '#7d95d6'),lambda d:d*r,loc=(q*math.cos(a),-.1-.25*(1-q),q*math.sin(a)*.85),nu=40,nv=24)
    for a in(-28,0,28):
        e=empty((math.sin(R(a))*.9,-.72,-.05),(0,R(a*.5),0),.8 if a else 1);plate([(.06,.75),(-.26,-.02),(-.04,-.02),(-.12,-.72),(.26,.12),(.04,.12)],.07,.03,C('#ffd23a'),parent=e)
def b_nuit():
    ball(C('#3a2c72'),lambda d:d*.72);rouleau(('#7a5cd0','#b79aff'),.8,.075,2.2,-.42)
    P=[(.62*math.cos(t),.62*math.sin(t)) for t in np.linspace(R(55),R(305),16)]+[(.2+.44*math.cos(t),.44*math.sin(t)) for t in np.linspace(R(290),R(70),12)]
    e=empty((.05,-.78,0),(0,R(18),0));plate(P,.09,.05,C('#ffe28a'),parent=e)
    for x,z,s in((.62,.55,.13),(-.72,.5,.1),(.7,-.5,.1)):ball(C('#fff0b8'),lambda d:d*s,loc=(x,-.62,z),nu=24,nv=14)
def cloche(root=None,oeil=False):
    lathe([(0,1.62),(.3,1.6),(.52,1.4),(.62,1.0),(.7,.5),(.88,.14),(.95,0),(.86,-.02),(.7,.06),(0,.1)],C('#f0b32c'),soft=True,parent=root)
    for z,r in((.42,.735),(1.18,.6)):torus(r,.055,C('#c8202f'),parent=root,loc=(0,0,z))
    torus(.17,.06,C('#d08a1c'),parent=root,loc=(0,0,1.76),rot=(R(90),0,0))
    for a in range(-2,3):t=R(a*36);ball(C('#ffd968'),lambda d:d*[.09,.06,.09],parent=root,loc=(.67*math.sin(t),-.67*math.cos(t),.8),nu=24,nv=14)
def b_cloche():e=empty((0,0,-.75),(0,0,0),.92);cloche(e)
def b_gel():ball(C('#8fd0f2'),lambda d:d*.6);epines(('#d9f3ff','#a9dcfa','#f6fcff'),26,.4,.55,.13,4)
# Prisons : l'origine est au pied du panda, une unité vaut 62 unités du jeu
def p_jade():
    for x,y,l,a,r,c in((-.72,-.3,1.5,-14,.26,0),(.74,-.28,1.35,15,.25,1),(-.36,-.62,1.0,-8,.25,2),(.34,-.64,.92,10,.25,0),(0,-.72,.7,0,.24,1),(-1.02,-.1,.85,-30,.2,1),(1.04,-.1,.8,32,.2,2),(.5,.3,1.95,9,.24,2),(-.5,.3,2.1,-7,.25,1)):eclat((x,y,-.05),(math.sin(R(a)),0,math.cos(R(a))),l,r,('#23a884','#3fcf9f','#6fe6be')[c])
    for x in(-.85,-.2,.5,.95):ball(C('#1b7f64'),lambda d:np.c_[d[:,0]*.3,d[:,1]*.22,np.maximum(d[:,2],-.2)*.16],loc=(x,-.72,0),nu=40,nv=20)
def p_gel():
    box(2.0,1.3,2.3,.28,C('#a9dcfa'),loc=(0,.1,1.13))
    for x,l,r in((-.78,.55,.14),(-.42,.36,.12),(.05,.5,.14),(.45,.3,.11),(.8,.58,.14)):tube([(x,-.58,2.22),(x,-.68,2.22-l*.5),(x,-.62,2.22-l)],[r,r*.8,.01],C('#f4fbff'))
    for x,y,r in((-.7,0,.42),(-.1,-.1,.5),(.6,0,.45)):ball(C('#ffffff'),lambda d:np.c_[d[:,0]*r*1.2,d[:,1]*r,d[:,2]*r*.45],loc=(x,y,2.3),nu=50,nv=26)
    for x,r in((-.9,.36),(-.3,.3),(.35,.34),(.92,.38)):ball(C('#ffffff'),lambda d:np.c_[d[:,0]*r*1.2,d[:,1]*r,np.maximum(d[:,2],-.2)*r*.7],loc=(x,-.62,.05),nu=50,nv=26)
def p_cloche():
    e=empty((0,0,0),(0,0,0),1.32);cloche(e)
    # Deux petits yeux étonnés regardent par une fente
    ball(C('#5a3410'),lambda d:d*[.42,.1,.17],parent=e,loc=(0,-.66,.6))
    for s in(-1,1):ball(C('#fffdf4'),lambda d:d*[.12,.06,.12],parent=e,loc=(s*.17,-.74,.6),nu=30,nv=18);ball(C('#241d2c'),lambda d:d*[.055,.03,.065],parent=e,loc=(s*.17-.02,-.8,.59),nu=20,nv=12)
def z():tube([(-.45,0,.42),(.42,0,.42),(-.42,0,-.42),(.46,0,-.42)],.17,C('#efe4ff'),smooth=False)
def flam():e=empty((0,0,-.2),(0,R(90),0));tube([(0,0,-.4),(0,0,.1),(.08,0,.9)],[.42,.4,.01],C('#f0692e'));tube([(0,-.25,-.42),(0,-.28,0),(.05,-.2,.5)],[.27,.25,.01],C('#ffb52e'));tube([(0,-.45,-.42),(0,-.46,-.15),(0,-.4,.18)],[.14,.13,.01],C('#fff0b0'))
def eclair():e=empty();plate([(.2,1.9),(-.42,.25),(-.08,.25),(-.5,-.75),(-.12,-.7),(-.3,-1.9),(.5,-.1),(.14,-.12),(.5,.75),(.12,.72),(.5,1.9)],.1,.05,C('#ffd23a'),parent=e)
def tourbillon():rouleau(('#ffd23a','#fff0b0','#f2a53a'),.95,.1,2.0,0)
TOUT=dict(b0=(b_jade,2.6,2.6,46,2),b1=(b_piment,2.6,2.6,46,2),b2=(b_orage,2.6,2.6,46,2),b3=(b_nuit,2.6,2.6,46,2),b4=(b_cloche,2.6,2.6,46,2),b5=(b_gel,2.6,2.6,46,2),
 p0=(p_jade,3.4,3.4,62,2,.95),p4=(p_cloche,3.4,3.4,62,2,1.1),p5=(p_gel,3.4,3.4,62,2,1.2),z=(z,1.6,1.6,26,2.4),flamme=(flam,1.8,2.2,22,2.4),eclair=(eclair,2,4.4,52,1.6),tour=(tourbillon,2.6,2.6,30,2))
if __name__=='__main__':
    A=[a for a in sys.argv[1:] if a!='essai'];es='essai' in sys.argv
    for k in(A[0].split(',') if A else TOUT):
        f,w,h,u,res,*cz=TOUT[k];reset();lib._g=np.random.default_rng(1);f();prend('at_'+k,0,cz[0] if cz else 0,w,h,units=u,pitch=10 if cz else 0,res=res*(.6 if es else 1),samples=12 if es else 36,ground=False,key=1.05)
