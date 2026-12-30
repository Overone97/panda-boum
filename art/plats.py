# Les seize plats de la Cuisine et le panier vapeur, sculptés. python plats.py [d0,steamer,...] [essai]
from guide import *
def c(h,g=1):return clay(h,grain=g)
def verni(h):return mat(h,.32,coat=.35) if False else clay(h,rough=.45)
rg=lambda s=1:np.random.default_rng(s)
def assiette(h,b='#fff5e2',r=1.5,z=0):
    lathe([(0,z),(r*.62,z),(r*.7,z+.05),(r*.98,z+.17),(r,z+.23),(r*.94,z+.25),(r*.66,z+.14),(0,z+.12)],c(h),n=100,soft=False);torus(r*.97,.045,c(b),loc=(0,0,z+.23))
def bol(h,l,r=1.25,H=1.0,fond='#f2c26a',bande=True):
    """Bol : coque, liseré, soupe. Rend la hauteur de la surface."""
    lathe([(0,.0),(r*.45,0),(r*.47,.1),(r*.72,.22),(r*.95,H*.62),(r,H),(r*.93,H+.02),(r*.88,H*.8),(0,H*.8)],c(h),n=110);torus(r*.97,.055,c(l),loc=(0,0,H))
    if bande:torus(r*.93,.045,c(l),loc=(0,0,H*.58))
    lathe([(0,H*.86),(r*.6,H*.87),(r*.91,H*.84)],c(fond),n=80,soft=True);return H*.87
def feuille2(p,rot,l=.6,w=.2,h='#6fae3c'):feuille(None,p,rot,l,w,h)
def baguettes(a,b,h='#c8323c'):
    for d in(0,.17):tube([(a[0]+d,a[1],a[2]),(b[0]+d*1.2,b[1],b[2])],[.045,.065],c(h),smooth=False)
def pave(x,y,z,s,h,rot=0,rx=0):return box(s[0],s[1],s[2],min(s)*.28,c(h),loc=(x,y,z),rot=(rx,0,rot))
def fume(x,z,s=1,h='#fbf6ee'):tube([(x,-.1,z),(x+.12*s,-.1,z+.22*s),(x-.05*s,-.1,z+.45*s),(x+.1*s,-.1,z+.68*s)],[.03,.06,.05,.012],c(h))
def etoile(x,y,z,s,h='#ffe58a',par=None):
    P=[]
    for i in range(10):a=math.pi*i/5;q=s*(1 if i%2==0 else .48);P.append((q*math.sin(a),q*math.cos(a)))
    plate(P,.03,.035,c(h),loc=(x,y,z),parent=par)
def yeux(x,z,y,r=.075,e=.27,bouche=True):
    """Petit visage endormi des plats mignons."""
    for s in(-1,1):ball(mat('#1c1424',.12,coat=.6),lambda d:d*[r,.05,r*1.2],loc=(x+s*e,y,z),nu=30,nv=16);ball(mat('#ffffff',.15,emit=.6),lambda d:d*[r*.35,.02,r*.35],loc=(x+s*e-r*.25,y-.05,z+r*.4),nu=16,nv=8);ball(c('#ff8f9c'),lambda d:d*[.1,.03,.065],loc=(x+s*(e+.2),y+.03,z-.12),nu=20,nv=10)
    if bouche:tube([(x-.1,y-.02,z-.05),(x-.05,y-.03,z-.1),(x,y-.03,z-.05),(x+.05,y-.03,z-.1),(x+.1,y-.02,z-.05)],.018,c('#2a1830'))
def d0():                                               # boulette de riz
    feuille2((-.6,.2,.08),(R(78),0,R(70)),1.3,.35);feuille2((.6,.2,.08),(R(78),0,R(-70)),1.3,.35)
    def f(d):x,y,z=d.T;t=np.arctan2(x,-z);k=1/np.maximum.reduce([np.cos(((t+math.pi/3)%(2*math.pi/3))-math.pi/3)])**.45;return np.c_[x*.98*k,y*.52,z*1.0*k+.0]
    ball(c('#fbf6ea',2),f,nu=140,nv=90,loc=(0,0,.72));g=rg()
    for i in range(110):
        d=g.normal(size=3);d/=np.linalg.norm(d);d[1]=-abs(d[1]);p=f(d[None])[0];ball(c('#ffffff'),lambda q:q*[.055,.035,.09],loc=(p[0]*1.0,p[1]*1.0,p[2]+.72),rot=(0,g.uniform(0,3),0),nu=12,nv=8)
    box(.82,.98,.66,.05,c('#27382f'),loc=(0,-.08,.3));yeux(0,.92,-.55)
def d1():                                               # pousses grillées
    assiette('#d9e6c6');
    for i,(x,h,a) in enumerate(((-.75,1.15,-20),(.72,1.2,18),(-.38,1.5,-8),(.36,1.55,9),(0,1.75,0))):
        e=empty((x,.15-.05*i,.2),(R(-6),R(a),0),1);lathe([(.36,0),(.37,.25),(.27,h*.62),(.03,h)],c('#f0d79a'),soft=True,parent=e,scale=(1,.7,1))
        for k in range(3):
            z=.1+h*.23*k;w=.36*(1-.22*k);plate([(-w,z,1),(0,z-.08,1),(w,z,1),(w*.55,z+h*.24,1),(0,z+h*.40),(-w*.55,z+h*.24,1)],.015,.03,c(['#8a5a2c','#a9722f','#c98f3c'][k]),parent=e,loc=(0,-.27+.04*k,0),rot=(R(-7),0,0))
    for x in(-.9,.95):feuille2((x,-.7,.24),(R(80),0,R(-40 if x<0 else 40)),.5,.17)
def d2():                                               # brioche vapeur
    assiette('#8fbf6a');M=c('#fbf2e2')
    lathe([(0,.12),(.9,.16),(1.12,.5),(.98,.95),(.55,1.3),(.18,1.42),(0,1.4)],M,n=140,soft=True,rfun=lambda t:1)
    for i in range(12):a=2*math.pi*i/12;tube([(.1*math.sin(a),-.1*math.cos(a),1.44),(.5*math.sin(a+.25),-.5*math.cos(a+.25),1.33),(.93*math.sin(a+.45),-.93*math.cos(a+.45),1.0)],[.05,.075,.015],M)
    ball(c('#d8323c'),lambda d:d*.15,loc=(0,-.02,1.5));yeux(0,.62,-1.08,.085,.32)
def d3():                                               # raviolis dorés
    assiette('#8a3b34')
    def rav(x,y,z,s=1,r=0):
        e=empty((x,y,z),(R(12),0,R(r)),s);ball(c('#e9ad55'),lambda d:np.c_[d[:,0]*.66,d[:,1]*.4,np.maximum(d[:,2],-.25)*.44],parent=e,loc=(0,0,.1))
        for i in range(8):a=R(-66+132*i/7);ball(c('#f6cd84'),lambda d:d*[.09,.16,.1],parent=e,loc=(.64*math.sin(a),0,.1+.45*math.cos(a)),rot=(0,a,R(20)))
        ball(c('#b8702a'),lambda d:d*[.42,.05,.12],parent=e,loc=(0,-.36,.0))
    rav(-.62,.3,.2);rav(.62,.3,.2,1,-8);rav(-.72,-.5,.22,1,6);rav(.66,-.52,.22,1,-6);rav(0,-.1,.62,1.05)
    feuille2((1.05,-.75,.3),(R(74),0,R(50)),.4,.14)
def d4():                                               # rouleaux croustillants
    assiette('#5b86b8')
    def ro(x,y,z,r=0):
        e=empty((x,y,z),(0,0,R(r)));tube([(-.72,0,0),(0,0,.01),(.66,0,0)],[.27,.29,.27],c('#e2a04a'),parent=e)
        for k in range(4):tube([(-.5+.3*k,-.2,.2),(-.42+.3*k,-.29,.0),(-.36+.3*k,-.22,-.18)],.022,c('#b9742a'),parent=e)
        f=empty((-.76,0,0),(0,R(-90),0),1,e);lathe([(0,.03),(.21,.03),(.25,-.02)],c('#fbf2e2'),parent=f)
        for a,h in((.4,'#d8453c'),(2.4,'#6fae3c'),(4.4,'#f0962c')):ball(c(h),lambda d:d*[.075,.075,.05],parent=f,loc=(.1*math.sin(a),.1*math.cos(a),.05),nu=20,nv=12)
    ro(-.1,.4,.42,14);ro(.1,-.45,.42,14);ro(0,-.02,.92,14);feuille2((.72,-.2,1.05),(R(20),R(50),0),.55,.2);feuille2((.72,-.2,1.05),(R(20),R(5),0),.42,.16,'#86c14a')
def nouilles(z,r,h,n=9,s=3):
    g=rg(s)
    for i in range(n):a=g.uniform(0,6.3);q=g.uniform(.15,r*.6);t=np.linspace(0,g.uniform(3,5),9);tube([(q*math.cos(a)+(r-q)*.55*math.cos(u+a),q*math.sin(a)*.8+(r-q)*.5*math.sin(u+a),z+.05*math.sin(3*u+i)+.03*(i%3)) for u in t],.045,c(h))
def oeuf(x,y,z,s=1):ball(c('#fffaf0'),lambda d:np.c_[d[:,0]*.36*s,d[:,1]*.3*s,np.maximum(d[:,2],-.3)*.13],loc=(x,y,z));ball(c('#f7a62c'),lambda d:d*[.17*s,.15*s,.1],loc=(x,y-.02,z+.11))
def ciboule(L):
    for x,y,z in L:torus(.075,.032,c('#6fbf45'),loc=(x,y,z),rot=(R(24),R(15*x),0))
def d5():                                               # soupe de nouilles
    z=bol('#c8323c','#f2b84a',1.3,1.05,'#e59a3c');nouilles(z+.04,1.1,'#ffe2a0',11);oeuf(-.42,-.28,z+.12,1.15);ciboule([(.25,-.62,z+.14),(.5,-.38,z+.14),(.12,-.35,z+.17),(.62,-.7,z+.08)])
    baguettes((.35,.3,z),(1.15,.55,2.15));lathe([(0,-.03),(.27,-.03),(.27,.03),(0,.03)],c('#fbf2e2'),loc=(.32,.25,z+.2),rot=(R(30),0,0),rfun=lambda t:1+.07*math.cos(10*t));torus(.12,.03,c('#f08a9c'),loc=(.32,.21,z+.25),rot=(R(30),0,0))
def d6():                                               # riz sauté
    z=bol('#3f7fc0','#f3ecd9',1.3,1.0,'#f2c26a',False);g=rg(2);ball(c('#f4cf72'),lambda d:np.c_[d[:,0]*1.15,d[:,1]*1.1,np.maximum(d[:,2],0)*.62],loc=(0,0,z-.05))
    for i in range(130):
        a=g.uniform(0,6.3);q=math.sqrt(g.uniform())*1.08;h=.62*math.sqrt(max(0,1-(q/1.13)**2));ball(c(['#ffe7a8','#fbdc8c','#fff2c8'][i%3]),lambda d:d*[.05,.05,.1],loc=(q*math.cos(a),q*math.sin(a),z+h-.03),rot=(g.uniform(0,3),g.uniform(0,3),0),nu=10,nv=8)
    for i in range(16):
        a=g.uniform(3.3,6.1);q=g.uniform(.2,.95);h=.62*math.sqrt(1-(q/1.13)**2);p=(q*math.cos(a),q*math.sin(a),z+h);k=['#6fbf45','#e8623c','#6fbf45','#f08a9c'][i%4];ball(c(k),lambda d:d*.085,loc=p,nu=20,nv=12)
    tube([(.35,-.1,z+.55),(.6,-.12,z+.82),(.42,-.12,z+1.0),(.2,-.1,z+.9)],[.13,.13,.1,.06],c('#f58a6a'));tube([(1.12*math.sin(t),-1.13*math.cos(t),.52+.07*math.sin(6*t)) for t in np.linspace(-1.2,1.2,24)],.045,c('#ffffff'))
def d7():                                               # brochettes laquées
    assiette('#5a3f7a')
    for i,(y,z) in enumerate(((.45,.42),(-.05,.62),(-.55,.42))):
        e=empty((0,y,z),(0,R(-10),R(16)));tube([(-1.6,0,0),(1.35,0,0)],[.04,.04],c('#e8c88a'),parent=e,smooth=False)
        for k in range(5):box(.4,.42,.38,.1,c(['#b8472a','#e08a34'][(k+i)%2]),parent=e,loc=(-.82+.44*k,0,0),rot=(R(10*(k%3)),0,0));ball(c('#f6b36a'),lambda d:d*[.1,.05,.03],parent=e,loc=(-.86+.44*k,-.15,.19),nu=16,nv=10)
    feuille2((1.0,-.8,.25),(R(75),0,R(60)),.5,.17)
def d8():                                               # crabe
    assiette('#3f9a8a',r=1.45);O,D='#ee6a34','#d2502a'
    ball(c('#fbf6ea'),lambda d:np.c_[d[:,0]*1.15,d[:,1]*.95,np.maximum(d[:,2],0)*.32],loc=(0,0,.18));ball(c(O),lambda d:np.c_[d[:,0]*.92,d[:,1]*.68,d[:,2]*.55],loc=(0,-.05,.78))
    for s in(-1,1):
        for k in range(3):tube([(s*.7,-.2+.25*k,.7),(s*1.15,-.35+.3*k,.86-.1*k),(s*1.38,-.45+.35*k,.36)],[.12,.1,.035],c(D))
        tube([(s*.68,-.25,.98),(s*1.12,-.35,1.12),(s*1.02,-.4,1.5)],[.13,.14,.15],c(O));e=empty((s*1.02,-.42,1.68),(0,R(s*-12),0));ball(c(O),lambda d:d*[.3,.2,.3],parent=e)
        for q in(-1,1):tube([(q*.17,0,.12),(q*.25,0,.4),(q*.06,0,.66)],[.16,.13,.02],c(O),parent=e)
        tube([(s*.24,-.42,1.15),(s*.27,-.48,1.42)],.05,c(D));ball(mat('#1c1424',.12,coat=.6),lambda d:d*.12,loc=(s*.27,-.5,1.5));ball(mat('#ffffff',.15,emit=.6),lambda d:d*.04,loc=(s*.27-.04,-.61,1.55),nu=14,nv=8);ball(c('#ff9a8a'),lambda d:d*[.11,.04,.07],loc=(s*.52,-.62,.82))
    tube([(-.16,-.72,.84),(0,-.735,.77),(.16,-.72,.84)],.025,c('#5a1c18'))
def d9():                                               # fondue
    for a in range(3):tube([(.7*math.sin(a*2.1+.5),-.7*math.cos(a*2.1+.5),.0),(.62*math.sin(a*2.1+.5),-.62*math.cos(a*2.1+.5),.45)],.09,c('#5a3f38'))
    for x,l in((-.18,.34),(.16,.42),(0,.55)):tube([(x,-.1,.02),(x+.05,-.12,l*.6),(x-.02,-.1,l)],[.14,.11,.01],c('#ff8a2a' if x else '#ffd24a'))
    e=empty((0,0,.42));lathe([(0,0),(.7,0),(1.1,.3),(1.25,.72),(1.17,.74),(1.05,.6),(0,.58)],c('#c87a34'),parent=e);torus(1.22,.07,c('#f0b43c'),parent=e,loc=(0,0,.73))
    for s in(-1,1):tube([(s*1.18,0,.55),(s*1.55,0,.6),(s*1.55,0,.3),(s*1.12,0,.28)],.075,c('#8a4a24'),parent=e)
    lathe([(0,.68),(.6,.69),(1.14,.66)],c('#d8402c'),soft=True,parent=e);z=1.13
    tube([(-.75,.1,z),(-.72,0,z+.4),(-.45,-.02,z+.55),(-.28,0,z+.4)],[.15,.15,.12,.05],c('#ff9a6a'));ball(c('#fff5e2'),lambda d:d*.2,loc=(.12,-.45,z+.04));ball(c('#fff5e2'),lambda d:d*.19,loc=(-.3,-.62,z+.02));feuille2((.35,0,z),(R(-10),R(30),0),.62,.22);feuille2((.35,0,z),(R(-5),R(-12),0),.55,.2,'#86c14a')
    for x,y in((.62,-.45),(.05,-.05)):lathe([(.05,0),(.055,.16),(.2,.2),(.17,.3),(0,.36)],c('#a8643a'),soft=True,loc=(x,y,z-.02))
def d10():                                              # cubes de jade
    assiette('#2d5a50','#8fdcb8');J=['#5fd0a0','#46b88c','#7fe0b8']
    for i,(x,y,z,a) in enumerate(((-.5,.15,.62,12),(.52,.1,.62,-14),(0,-.12,1.36,28),(-.02,-.75,.5,6))):
        s=.82 if i<3 else .5;box(s,s,s,.11,c(J[i%3]),loc=(x,y,z),rot=(0,0,R(a)));ball(c('#c8f7e0'),lambda d:d*[.12,.03,.05],loc=(x-.18,y-s*.52,z+s*.25),rot=(0,R(-30),R(a)))
    etoile(-1.15,-.1,1.45,.2);etoile(1.05,-.1,1.75,.27)
def d11():                                              # canard laqué
    assiette('#c8424a');M=clay('#c8682a',rough=.5)
    for a in np.linspace(0,6.28,9)[:-1]:feuille2((.95*math.sin(a),-.85*math.cos(a),.2),(R(66),0,a),.55,.24)
    ball(M,lambda d:np.c_[d[:,0]*1.02,d[:,1]*.72,d[:,2]*.62*(1+.12*d[:,0])],loc=(-.1,0,.78));tube([(-.8,.0,1.0),(-1.15,-.05,1.35),(-1.02,-.1,1.68)],[.26,.17,.14],M)
    for s in(-1,1):
        e=empty((.42,-.42*1 if s<0 else .42,.72),(0,R(-22),R(s*8)));ball(M,lambda d:d*[.52,.3,.34],parent=e);tube([(.42,0,0),(.98,0,.05)],[.12,.085],c('#fbf0da'),parent=e);[ball(c('#fbf0da'),lambda d:d*.12,parent=e,loc=(1.03,q*.08,.07+q*.03)) for q in(-1,1)]
    ball(c('#a84f1e'),lambda d:d*[.5,.12,.2],loc=(-.35,-.68,.82),rot=(0,R(-16),0));ball(c('#f0a868'),lambda d:d*[.26,.04,.07],loc=(-.35,-.55,1.18),rot=(R(-40),R(-8),0))
def d12():                                              # gâteau de lune
    assiette('#4b3a86');M=c('#dfa045');F=c('#f3c266');rf=lambda t:1+.07*abs(math.cos(5*t))
    lathe([(0,.18),(1.1,.18),(1.14,.3),(1.12,.78),(1.0,.88),(0,.88)],M,n=200,rfun=rf);lathe([(.86,.9),(.9,.94),(.94,.9)],F,n=140,rfun=lambda t:1)
    e=empty((0,0,.9),(R(-90),0,0));L=[(.52*math.cos(R(a)),.52*math.sin(R(a)),1) for a in range(55,306,25)]+[(.34*math.cos(R(a))+.2,.4*math.sin(R(a)),1) for a in range(290,69,-25)];plate(L,.04,.05,F,parent=e,loc=(-.08,0,0));P=[((.17 if i%2==0 else .08)*math.sin(math.pi*i/5)+.42,(.17 if i%2==0 else .08)*math.cos(math.pi*i/5)) for i in range(10)];plate(P,.03,.04,F,parent=e)
    etoile(1.05,-.1,1.55,.24)
def petale(a,l,w,k,h,z=.25,r=.12):
    e=empty((0,0,z),(0,0,a));V=[];n,m=16,9
    for j in range(m):
        v=j/(m-1)*2-1
        for i in range(n):t=i/(n-1);q=w*math.sin(math.pi*min(1,.12+t*.88))**.7;V.append((v*q,-(r+l*math.cos(k)*t*(1-.25*t)),l*math.sin(k)*(t**1.25)+.22*v*v*q*2))
    solid(mesh(V,grid(n,m,False),c(h),parent=e),.07,.03)
def d13():                                              # lotus
    assiette('#4f8a4a','#8fc06a',1.45)
    for n,l,w,k,h,o in((9,1.45,.36,R(16),'#e2588c',0),(8,1.25,.34,R(42),'#f07fa8',.3),(6,1.05,.3,R(66),'#f9a9c4',.1)):
        for i in range(n):petale(2*math.pi*i/n+o,l,w,k,h)
    lathe([(0,.3),(.3,.32),(.36,.75),(0,.8)],c('#f2c63c'));[ball(c('#c98a1c'),lambda d:d*.05,loc=(.2*math.sin(a),-.2*math.cos(a),.8),nu=12,nv=8) for a in(0,1.3,2.5,3.8,5)]
def d14():                                              # soupe des étoiles
    z=bol('#2f3f9a','#f2c84a',1.3,1.05,'#3f58c8');etoile(-.4,-.55,z+.2,.24);g=rg(4)
    e=empty((-.1,-.1,z+.04),(R(-70),0,0));etoile(.5,.0,.1,.2,'#fff2b8',e)
    for i in range(12):a=g.uniform(0,6.3);q=g.uniform(.3,1.05);ball(c('#ffe58a'),lambda d:d*.045,loc=(q*math.sin(a),-q*math.cos(a),z+.05),nu=12,nv=8)
    L=[(.46*math.cos(R(a)),.46*math.sin(R(a)),1) for a in range(55,306,25)]+[(.3*math.cos(R(a))+.17,.35*math.sin(R(a)),1) for a in range(290,69,-25)];plate(L,.09,.07,c('#ffe9a0'),loc=(.15,.0,z+.42),rot=(0,R(-18),0));fume(-.75,z+.25,.9,'#cfd8ff');fume(.85,z+.2,.8,'#cfd8ff')
def d15():                                              # banquet impérial
    G='#f0b43c';lathe([(0,0),(1.3,0),(1.5,.12),(1.52,.24),(1.42,.26),(1.25,.16),(0,.16)],c(G));tube([(0,0,.1),(0,0,1.25)],[.16,.12],c('#d8942a'));lathe([(0,1.12),(.75,1.12),(.88,1.2),(.88,1.28),(.8,1.3),(0,1.22)],c(G))
    ball(c('#fbf2e2'),lambda d:np.c_[d[:,0]*.42,d[:,1]*.42,np.maximum(d[:,2],-.2)*.42],loc=(.78,-.45,.28));ball(c('#d8323c'),lambda d:d*.08,loc=(.78,-.45,.73));ball(clay('#c8682a',rough=.5),lambda d:d*[.48,.36,.34],loc=(-.75,-.42,.48));tube([(-.4,-.42,.52),(-.05,-.5,.68)],[.07,.06],c('#fbf0da'));ball(c('#fbf0da'),lambda d:d*.09,loc=(-.02,-.5,.7))
    ball(c('#5fd0a0'),lambda d:np.c_[d[:,0]*.3,d[:,1]*.3,np.maximum(d[:,2],-.2)*.34],loc=(-.36,-.3,1.34));ball(c('#e8623c'),lambda d:np.c_[d[:,0]*.3,d[:,1]*.3,np.maximum(d[:,2],-.2)*.34],loc=(.36,-.3,1.34))
    V=[];n=120
    for h in np.linspace(0,1,8):
        for i in range(n):t=2*math.pi*i/n;u=(t*5/(2*math.pi)+.5)%1;V.append(((.3+.09*h)*math.sin(t),-(.3+.09*h)*math.cos(t),h*(.2+.32*(1-abs(2*u-1)))))
    solid(mesh(V,grid(n,8),c('#ffc83c'),loc=(0,.05,1.5)),.05,.02);[ball(c(['#d8323c','#3f7fc0'][i%2]),lambda d:d*.055,loc=(.35*math.sin(i*1.257),.05-.35*math.cos(i*1.257),1.62),nu=16,nv=8) for i in range(5)];ball(c('#d8323c'),lambda d:d*.075,loc=(0,-.32,2.1))
    etoile(-1.2,-.1,1.6,.2);etoile(1.2,-.1,1.35,.24)
def steamer_():
    B,D='#dca65a','#b0702f';lathe([(0,.05),(1.62,.05),(1.68,.12),(1.7,.5),(1.62,.56),(1.5,.54),(1.46,.36),(0,.34)],c(B),n=120);torus(1.71,.05,c(D),loc=(0,0,.16));torus(1.7,.05,c(D),loc=(0,0,.44))
    for i in range(-5,6):h=math.sqrt(1.42**2-(i*.25)**2);tube([(-h,i*.25,.37),(h,i*.25,.37)],.075,c('#ecc583' if i%2 else '#e2b46a'),smooth=False)
    for a in np.linspace(-2.6,2.6,5):box(.12,.08,.3,.03,c('#8a4f20'),loc=(1.72*math.sin(a),-1.72*math.cos(a),.3),rot=(0,0,a))
if __name__=='__main__':
    A=sys.argv[1:];es='essai' in A;A=[a for a in A if a!='essai'];L=A[0].split(',') if A else [f'd{i}' for i in range(16)]+['steamer']
    for k in L:
        try:
            lib._g=np.random.default_rng(7);reset();q=dict(res=1.4 if es else 2.6,samples=10 if es else 48)
            if k=='steamer':steamer_();prend(k,0,.27,3.7,2.7,units=38,pitch=34,dy=9,**q)
            else:globals()[k]();prend(k,0,.95,3.7,3.1,units=36,pitch=24,dy=39,**q)
        except Exception:import traceback;print('ERREUR',k);traceback.print_exc()
