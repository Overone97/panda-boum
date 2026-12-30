# Château, renfort, clairières rondes, établi, chef de cuisine : python autres.py [noms]
from skins import *
import monde as M,mondes3
from monde import MONDES,proto,pose,rocher,souche,lanterne,ATELIER,cristal
import lib
S=M.S
def chateau():
    p,p2,t=c('#cfc6d4'),c('#b3a8bf'),c('#a59ab0')
    def tour_(x,y,r,h,toit=True):
        e=empty((x,y,0));lathe([(r*1.08,0),(r,.25),(r*.96,h),(r*1.16,h+.08),(r*1.16,h+.32),(r*.9,h+.32),(r*.9,h+.1)],p,parent=e)
        for i in range(8):a=i*math.pi/4+.2;box(.24*r*1.6,.2,.26,.05,p,parent=e,loc=(r*1.05*math.sin(a),-r*1.05*math.cos(a),h+.42),rot=(0,0,a))
        for a,z in((-.5,.5),(.45,.9),(-.2,1.25),(.6,.35)):
            if z<h-.2:box(.26,.08,.13,.03,p2,parent=e,loc=(r*1.0*math.sin(a),-r*1.0*math.cos(a),z),rot=(0,0,a))
        box(.18,.12,.4,.08,c('#3a2f4a'),parent=e,loc=(0,-r*.98,h*.62))
        if toit:
            lathe([(r*1.35,h+.45),(r*.95,h+.8),(r*.45,h+1.35),(.03,h+1.75)],c('#4f9a45'),soft=True,parent=e,rfun=lambda u:1+.05*math.cos(9*u));torus(r*1.33,.05,c('#eab23f'),parent=e,loc=(0,0,h+.45));ball(c('#eab23f'),lambda d:d*.1,parent=e,loc=(0,0,h+1.8))
        return e
    box(2.3,1.3,1.15,.08,p,loc=(0,0,.57))
    for i in range(6):box(.26,.25,.28,.05,p,loc=(-.9+i*.36,-.6,1.25))
    for x,z in((-.7,.85),(.65,.95),(-.6,.3),(.72,.4)):box(.3,.08,.14,.03,p2,loc=(x,-.68,z))
    box(1.25,1.0,2.5,.08,p,loc=(0,.35,1.25));[box(.24,.24,.26,.05,p,loc=(-.52+i*.26,-.12,2.6)) for i in range(5)];[box(.18,.1,.4,.08,c('#3a2f4a'),loc=(s*.28,-.16,1.95)) for s in(-1,1)]
    tour_(-1.3,-.15,.45,1.75);tour_(1.3,-.15,.45,1.75)
    plate([(-.42,0),(-.42,.55,1),(0,.95,1),(.42,.55,1),(.42,0)],.06,.05,c('#8a7f97'),loc=(0,-.68,.02));plate([(-.32,0),(-.32,.52,1),(0,.82,1),(.32,.52,1),(.32,0)],.06,.03,c('#8a5a2c'),loc=(0,-.76,.02))
    for x in(-.14,.14):tube([(x,-.88,.03),(x,-.88,.66)],.018,c('#5f3a17'),smooth=False)
    ball(c('#eab23f'),lambda d:d*.05,loc=(.2,-.9,.38));tube([(0,.35,2.5),(0,.35,3.7)],.05,c('#7a4a24'),smooth=False);plate([(0,.0),(.35,.06,1),(.75,-.04,1),(1.1,.02),(1.1,-.6),(.75,-.66,1),(.35,-.56,1),(0,-.62)],.02,.03,c('#d94f43'),loc=(.04,.33,3.65));ball(c('#fff6e4'),lambda d:d*[.18,.05,.16],loc=(.58,.27,3.35))
    for s in(-1,1):ball(c('#2b2438'),lambda d:d*[.05,.03,.06],loc=(.58+s*.07,.22,3.36),nu=14,nv=8);ball(c('#2b2438'),lambda d:d*[.07,.04,.07],loc=(.58+s*.15,.3,3.49),nu=14,nv=8)
    prend('castle',0,1.75,4.6,units=78,pitch=20,res=1.6)
def renfort():
    O,D,Wh='#d9692f','#3a2226','#fff3e2';root=empty((0,0,0),(0,0,YAW));bodyp(root,1,D,D,D);H,hit=face(root,2.12,dict(fur=O,noir='#8f3a18',lid=(.42,.3),gaze=(.12,0),iris='#4fae8a',mouth='open',cheek=.14))
    for s in(-1,1):
        ball(c(Wh),lambda d:d*[.34,.12,.24],parent=H,loc=(s*.62,-.78,-.42),rot=(0,0,R(s*38)));e=empty((s*.8,.0,.78),(0,R(s*22),0),1,H);ball(c(Wh),lambda d:d*[.25,.12,.25],parent=e,loc=(0,-.17,0))
        p=hit(s*.41,.5)[0];e=empty(p+Vector((0,-.1,.02)),(R(-25),0,R(s*20)),1,H);lathe([(0,-.05),(.3,-.05),(.3,.07),(.22,.1),(0,.05)],c('#eab23f'),parent=e,rot=(R(90),0,0));ball(c('#8fdcf0'),lambda d:d*[.2,.09,.2],parent=e,loc=(0,-.07,0))
        tube([(s*.4,-.45,1.35),(-s*.35,-.62,.7)],.07,c('#eab23f'),parent=root)
    tube([(math.sin(a)*1.17,-math.cos(a)*1.0,.5) for a in np.linspace(0,2*math.pi,20,endpoint=False)],.09,c('#5a3a28'),cyclic=True,parent=H,res=3)
    P=cr([(0,.55,.5),(-.1,1.2,.55),(-.3,1.6,1.05),(-.25,1.55,1.7)],8)
    for i,p in enumerate(P):ball(c(O if (i//4)%2 else '#8f3a18'),lambda d:d*(.24+.1*math.sin(i/len(P)*3)),nu=30,nv=18,parent=root,loc=tuple(p))
    arm((-.6,-.32,1.34),(-.8,-.62,1.05),(-.3,-.98,.82),.21);arm((.62,-.2,1.3),(.82,-.5,1.05),(.5,-.9,.85),.19)
    from armes import gun;g=empty((.32,-.72,.86),(0,R(6),R(8)),.95);gun('jaderay',g,6)
    for a,b in((-.55,-.5),(.55,.3)):tube([(a,b*.4,3.95),(a*1.5,b*.6,1.0)],.045,c('#eab23f'),smooth=False)
    e=empty((0,0,4.1));ball(c('#4fae8a'),lambda d:d*[.62,.5,.36],parent=e);torus(.6,.06,c('#eab23f'),parent=e,scale=(1,.82,1));ball(c('#241d2c'),lambda d:d*[.17,.08,.17],parent=e,loc=(.1,-.47,.0));ball(c('#d94f43'),lambda d:d*[.09,.06,.09],parent=e,loc=(.1,-.54,.0),nu=20,nv=12)
    for s in(-1,1):tube([(0,0,.05),(s*1.35,0,.18)],[.11,.08],c('#6b7690'),parent=e,smooth=False);lathe([(0,-.12),(.16,-.12),(.14,.16),(0,.2)],c('#eab23f'),parent=e,loc=(s*1.38,0,.22))
    prend('ally',.1,2.6,5.4,units=46,pitch=14,res=1.75,ground=False)
def rond(i):
    """Clairière ronde vue à plat : une galette posée sur l'établi. Rayon 5 = rayon de l'arène."""
    w=MONDES[i];lib._g=np.random.default_rng(3);C=lambda h:np.array(lin(h));g1,g2,g3,oc=map(C,w['g']);TR=[C(h) for h in w['t']];V=[];Col=[];n=420;prof=[(r,0) for r in np.linspace(.0005,4.78,60)]+[(4.86,-.02),(4.93,-.08),(4.97,-.2),(4.98,-.4),(4.96,-.65),(4.98,-.9),(5.03,-1.15)]
    for r,z in prof:
        for k in range(n):
            a=2*math.pi*k/n;x,y=r*math.sin(a),-r*math.cos(a);m=M.bruit(x*.4+y*.2,y,1.1,3);b=M.bruit(x*.5,y,2.6,9);q=M.bruit(x,y*.6,.7,21)
            if z>-.05:
                f=lambda u,v,t:float(ss(u,v,np.array(t)));cc=g1+(g2-g1)*f(-.05,.45,m)+(g3-g1)*f(-.05,-.45,m);cc=cc+(oc-cc)*.6*f(.25,.55,q);dz=.06*m+.03*b
            else:h=-z+.1*b;cc=TR[next(k for k,l in enumerate((.12,.34,.62,.9,99)) if h<l)];dz=0
            e=1+.012*math.sin(7*a)+.008*math.sin(17*a+1)+(.02*b if z<-.05 else 0);V.append((x*e,y*e/S,z+dz));Col.append(np.clip(cc,0,1))
    mesh(V,grid(n,len(prof)),clay('#ffffff',True,grain=.8),col=np.array(Col));g=np.random.default_rng(20+i);P=lambda r,a,z=0:(r*math.sin(a),-r*math.cos(a)/S,z)
    nf=64
    for j in range(nf):a=2*math.pi*j/nf;b=a+.055;p,q=P(4.55,a,.03),P(4.55,b,.03);tube([p,((p[0]+q[0])/2,(p[1]+q[1])/2,.13),q],.045,clay(w['fil']))
    if i==6:
        for j in range(-8,9):
            h=math.sqrt(max(0,4.25**2-(j*.55)**2));box(.5,2*h/S,.08,.03,clay(['#c9905a','#b57e4c','#d9a26a'][j%3],grain=.4),loc=(j*.55,0,.06))
        for r,cl,z in((4.4,'#f0b93c',.1),(4.72,'#c8323f',.08)):tube([P(r,a,z) for a in np.linspace(0,2*math.pi,60,endpoint=False)],.13,clay(cl),cyclic=True,res=3)
        e=empty((0,0,.12),(0,0,0),(1,1/S,1));e.scale=(2.3,2.3/S,1);X_=lambda f,cl,z:ball(clay(cl),lambda d:np.c_[f(d),d[:,2]*.05],parent=e,loc=(0,0,z),nu=120,nv=40)
        X_(lambda d:d[:,:2],'#f7efdf',0);X_(lambda d:np.c_[np.maximum(d[:,0],0),d[:,1]],'#2f2848',.05);X_(lambda d:d[:,:2]*.5+[0,.5],'#2f2848',.07);X_(lambda d:d[:,:2]*.5-[0,.5],'#f7efdf',.08);X_(lambda d:d[:,:2]*.14+[0,.5],'#f7efdf',.12);X_(lambda d:d[:,:2]*.14-[0,.5],'#2f2848',.13)
        for j in range(8):lib._g=np.random.default_rng(j);lanterne(P(4.72,j*.785+.39,.45),1.1)
    else:
        objs=M.decors(i,w)[0]
        for j in range(9):
            r=g.uniform(3.4,4.2);a=j*.7+g.uniform(0,.3);pose(proto(*objs[j%len(objs)]),P(r,a),0,.8)
        for j in range(60):
            r=4.3*math.sqrt(g.uniform());a=g.uniform(0,6.3);p=P(r,a);s=g.uniform(.22,.34);cl=w['herbe'][j%2]
            if j%4<2:
                for k in range(5):t=(k-2)*.42;h=s*g.uniform(.7,1.1);tube([p,(p[0]+t*h*.35,p[1],h*.6),(p[0]+t*h*.95,p[1]-.02,h)],[.1*s,.09*s,.004],clay(cl))
            else:q=g.uniform(.06,.14);ball(clay((w['caillou']+w['fleur'])[j%6]),lambda d:d*[q*1.1,q,q*.6],loc=p,nu=26,nv=16)
    prend(f'rond{i}',0,0,11.6,11.6,units=100,pitch=48,res=.8,samples=28,ground=-1.12)
def etabli():
    g=np.random.default_rng(5);lar,hau=10.4,23.4
    for j in range(-9,10):
        lib._g=np.random.default_rng(j+20);box(30,1.93,.34,.09,clay(['#8a5a3a','#7b4e33','#976743'][j%3],grain=.35),loc=(0,j*1.95,g.uniform(-.03,.03)))
        for q in range(7):t0=g.uniform(-7,5);y0=g.uniform(-.7,.7);tube([(t0+u*g.uniform(.9,1.5),j*1.95+y0+g.normal(0,.05),.18) for u in range(5)],[.004,.026,.03,.022,.004],clay('#6a4129'))
    for j in range(12):pose(proto(ATELIER[j%len(ATELIER)],MONDES[[0,1,3][j%3]]),([-3.6,3.4,-1,2.2,-3.2,4,0.6,-4,3,-2,1.6,3.8][j],[13,14.5,11.3,9.8,9,8.6,-9.4,-10,-10.6,-12.4,-13.2,-14.6][j]+.0,.18),g.uniform(0,6.3))
    M.rendre(RAW+'etabli.png',832,1872,0,0,lar);print('etabli',flush=True)
def cuisinier():
    reset();panda('chef');prend('cook',.0,2.35,3.3,2.45,units=46,res=2.6)
def icone():                                             # icône de l'appli : tête entière, 1024 points
    reset();panda('chef');prend('icone',.05,2.6,3.7,3.7,units=46,res=6.1)
FN=dict(icone=icone,castle=chateau,ally=renfort,etabli=etabli,cook=cuisinier,**{f'rond{i}':(lambda i=i:rond(i)) for i in range(13)})
if __name__=='__main__':
    for k in (sys.argv[1].split(',') if len(sys.argv)>1 else FN):
        try:reset();FN[k]()
        except Exception:import traceback;print('ERREUR',k);traceback.print_exc()
