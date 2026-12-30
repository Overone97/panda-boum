# Les douze compagnons, sculptés, et leur démarche : python copains.py [0,1,...] [essai] [fixe|marche]
from guide import *
# PH : moment du pas, de 0 à 1 (None : la pose de repos des menus). Chaque animal a son allure, en NP images qui bouclent
PH=None;NP=8
def S(f=0,k=1):return 0 if PH is None else math.sin(2*math.pi*(k*PH+f))
def pied(f,L,h):
    """Posé, le pied recule avec le sol ; levé, il revient devant."""
    if PH is None:return 0,0
    p=(PH+f)%1;return (-L+4*L*p,0) if p<.5 else (L*math.cos(math.pi*(p-.5)*2),h*math.sin(math.pi*(p-.5)*2))
def corps(w,z=.07,roll=4,pitch=2,av=5):return empty((0,0,0 if PH is None else z*(.5+.5*S(.12,2))+.011*roll*abs(S(0))),(R(0 if PH is None else av+pitch*S(.1,2)),R(roll*S(0)),0),1,w)
def bond():
    """Un saut par boucle : (hauteur de 0 à 1, étirement)."""
    if PH is None:return 0,1
    if PH<.22:return 0,1-.2*math.sin(math.pi*PH/.22)
    t=(PH-.22)/.78;return 4*t*(1-t),1+.12*(1-2*t)**2
def saute(w,H,penche=10):
    h,k=bond();q=1/math.sqrt(k);v=0 if PH is None else (1-2*h) if PH>.22 else 0
    return empty((0,0,H*h),(R(0 if PH is None else penche*h),0,0),(q,q,k),w)
def c(h,g=1):return clay(h,grain=g)
C_=lambda h:np.array(lin(h))
def mix(a,b,m):return a*(1-m[:,None])+b*m[:,None]
def tache(p,x,z,rx,rz,av=True):
    """Tache peinte, bords doux ; av : seulement devant."""
    m=1-ss(.9,1.06,np.sqrt(((p[:,0]-x)/rx)**2+((p[:,2]-z)/rz)**2));return m*(p[:,1]<0) if av else m
def boule(par,loc,dim,base,peint=None,joue=.12,cone=0,**k):
    """Tête ou corps : une boule modelée, un peu lourde du bas, peinte par couches [(couleur, masque)]."""
    b=C_(base)
    def f(d):x,y,z=d.T;w=np.exp(-((z+.35)/.5)**2);s=1+joue*w-cone*np.maximum(z,0);return np.c_[x*dim[0]*s,y*dim[1]*s,z*dim[2]]
    def col(p,d):
        q=np.tile(b,(len(p),1))
        for h,m in (peint(p) if peint else []):q=mix(q,C_(h),m)
        return q
    o=ball(mat(W,.7,attr=True),f,col,nu=300,nv=160,parent=par,loc=loc,**k);bpy.context.view_layer.update()
    def hit(x,z):ok,p,n,_=o.ray_cast(Vector((x,-6,z)),Vector((0,1,0)));return p,n
    return o,hit
def regard(o,hit,x,z,r=.17,rose=None,bouche=None,nez=None,w=.12):
    """Yeux de perle noire avec reflet, joues roses, nez, bouche."""
    for s in(-1,1):
        p,n=hit(s*x,z);e=empty(p,(n.normalized().to_track_quat('-Y','Z')).to_euler(),1,o)
        ball(mat('#1c1424',.12,coat=.6),lambda d:d*[r,.07,r*1.16],nu=50,nv=30,parent=e);ball(mat('#ffffff',.15,emit=.6),lambda d:d*[r*.32,.02,r*.36],nu=24,nv=12,parent=e,loc=(-r*.3,-.065,r*.42));ball(mat('#ffffff',.15,emit=.6),lambda d:d*[r*.15,.015,r*.16],nu=16,nv=10,parent=e,loc=(r*.35,-.06,-r*.45))
        if rose:p,n=hit(s*rose[0],rose[1]);e=empty(p,(n.normalized().to_track_quat('-Y','Z')).to_euler(),1,o);ball(c('#ff8f9c'),lambda d:d*[.15,.03,.1],nu=30,nv=16,parent=e)
    if nez:p,_=hit(0,nez[0]);ball(mat(nez[1],.2,coat=1),lambda d:np.c_[d[:,0]*(.1+.03*d[:,2]),d[:,1]*.07,d[:,2]*.065],parent=o,loc=p+Vector((0,-.02,0)))
    if bouche is not None:tube([hit(a*w/.12,bouche+b)[0]+Vector((0,-.004,0)) for a,b in((-.2,0),(-.1,-.07),(0,.0),(.1,-.07),(.2,0))],.022,mat('#2a1830',.5),parent=o)
def pattes(r,h,x=.34,y=-.42,s=.24,L=.3,H=.26,saut=None):
    for q in(-1,1):
        dy,dz=pied(0 if q<0 else .5,L,H) if saut is None else (.22*bond()[0],saut*bond()[0]);ball(c(h),lambda d:np.c_[d[:,0]*s,d[:,1]*s*1.25,np.maximum(d[:,2]*s*.85,-.14)],parent=r,loc=(q*x,y+dy,.14+dz))
def bras2(r,h,x=.58,z=.86,s=.17):
    for q in(-1,1):
        o=0 if PH is None else 1;y=-.62+o*(.12+.26*q*S(.25));u=q*x*(.62+.3*o);v=z-.2-.08*o;tube([(q*x*.8,-.2,z+.1),(q*x*1.02,(y-.2)/2,z-.12),(u,y,v)],[s,s,s*.95],c(h),parent=r);ball(c(h),lambda d:d*s*1.1,parent=r,loc=(u,y,v))
def oreille(H,q,loc,l,w,h,h2,rot=18,av=0):
    e=empty((q*loc[0],loc[1],loc[2]),(R(av+(0 if PH is None else -8+9*S(.35,2))),R(q*(rot+3*S(.3,2))),0),1,H)
    f=lambda d:np.c_[d[:,0]*w*(1-.62*np.maximum(d[:,2],0)),d[:,1]*.15,d[:,2]*l];ball(c(h),f,parent=e);ball(c(h2),lambda d:f(d)*[.62,.5,.66],parent=e,loc=(0,-.115,-.03))
def ondule(q,A=.3):
    n=len(q);return [(p[0]+A*(i/n)*S(.1-.35*i/n),p[1],p[2]+A*.5*(i/n)*S(.35-.3*i/n,2)) for i,p in enumerate(q)]
def queue(r,P,R0,cols,pas=5):
    q=ondule(cr(P,9));n=len(q)
    for i,p in enumerate(q):t=i/(n-1);k=cols[(i//pas)%len(cols)] if len(cols)<3 or cols[2] is None else (cols[2] if t>.72 else cols[0]);ball(c(k),lambda d:d*(R0*(.62+.55*math.sin(math.pi*min(1,.15+t*.85)))),nu=36,nv=20,parent=r,loc=tuple(p))
def aile(par,q,L,cols,loc,rot=0,ep=.1,bat=0):
    e=empty(loc,(0,R((rot+bat)*-q),0),(q,1,1),par)
    for i,(x,z,l,a) in enumerate(L):
        ball(c(cols[i%len(cols)]),lambda d:np.c_[d[:,0]*l*.5+l*.42,d[:,1]*ep,d[:,2]*l*.17],nu=50,nv=30,parent=e,loc=(x,.04*i,z),rot=(0,R(-a),0))
def cp0(r):
    G1,G2='#93cf52','#5e9f34';pattes(r,G2,.4,-.4,.22,saut=.5);r=saute(r,.55,6)
    o,h=boule(r,(0,0,.92),(1.06,.95,.86),G1,lambda p:[('#c5e88c',tache(p,0,-.42,.5,.42))],.16,.16);regard(o,h,.36,.12,.18,(.7,-.12),-.12)
    v=0 if PH is None else 14*math.cos(2*math.pi*PH);T=empty((0,0,1.7),(R(-6+v),0,0),1,r);tube([(0,0,-.1),(.02,0,.2)],[.1,.07],c(G2),parent=T);feuille(T,(0,0,.12),(R(-12),R(-54-v),0),1.0,.36,'#79ba40');feuille(T,(0,0,.12),(R(-12),R(46+v),0),1.12,.4,G2)
def cp1(r):
    pattes(r,'#e6bd83',.5,-.5,.2,.24,.3);r=corps(r,.1,11,1,3);o,h=boule(r,(0,0,.78),(1.42,.86,.8),'#f7e0b5',lambda p:[('#d59a50',1-ss(-.62,-.38,p[:,2]+.06*np.sin(p[:,0]*9)))],.06);regard(o,h,.36,.04,.17,(.72,-.16),-.16)
    # Les plis pincés de la pâte, de gauche à droite
    N=11
    for i in range(N):
        a=R(-72+144*i/(N-1));x,z=1.36*math.sin(a),.78+.84*math.cos(a);e=empty((x,.02,z),(0,a,R(24)),1,r);ball(c('#fbeac6'),lambda d:d*[.17,.3,.2*(.75+.4*math.cos(a))],nu=40,nv=24,parent=e)
def cp2(r):
    G1='#66b83c';bas='#4b9430'
    r=saute(r,.8,12);h=bond()[0]
    for q in(-1,1):
        ball(c(bas),lambda d:d*[.42,.5+.2*h,.36-.08*h],parent=r,loc=(q*.86,.05+.5*h,.36-.05*h),rot=(R(-20*h),0,0));h and tube([(q*.86,.5,.3),(q*.95,1.1,.12),(q*.98,1.1+.4*h,.02)],[.16,.13,.12],c(G1),parent=r)
        for i in(-1,0,1):ball(c(G1),lambda d:d*[.13,.2,.1],parent=r,loc=(q*.78+i*.17,-.62-.12*h,.1+.06*h));ball(c(G1),lambda d:d*[.2,.3,.26],parent=r,loc=(q*.76,-.44-.06*h,.24+.04*h))
    o,h=boule(r,(0,0,.9),(1.12,.95,.82),G1,lambda p:[('#dcefae',tache(p,0,-.52,.72,.52))],.12)
    for q in(-1,1):
        ball(c(G1),lambda d:d*.4,parent=r,loc=(q*.56,-.1,1.68));e=empty((q*.58,-.42,1.74),(0,0,R(q*8)),1,r);ball(c('#fffaf0'),lambda d:d*[.29,.12,.29],parent=e);ball(mat('#1c1424',.12,coat=.6),lambda d:d*[.18,.07,.2],parent=e,loc=(0,-.09,0));ball(mat('#ffffff',.15,emit=.6),lambda d:d*[.06,.02,.065],nu=20,nv=12,parent=e,loc=(-.06,-.155,.08))
        p,_=h(q*.78,-.02);ball(c('#ff8f9c'),lambda d:d*[.15,.05,.1],parent=o,loc=p,nu=30,nv=16);p,_=h(q*.1,.3);ball(c('#2a4a20'),lambda d:d*.035,parent=o,loc=p,nu=12,nv=8)
    tube([h(x,.12-.24*(1-(x/.6)**2))[0]+Vector((0,-.004,0)) for x in(-.62,-.4,-.2,0,.2,.4,.62)],.03,mat('#24401c',.5),parent=o)
def cp3(r):
    J,O='#ffd23c','#f08a24'
    for q in(-1,1):ball(c(O),lambda d:np.c_[d[:,0]*.28,d[:,1]*.38,np.maximum(d[:,2]*.14,-.1)],parent=r,loc=(q*.36,-.4+pied(0 if q<0 else .5,.26,.26)[0],.1+pied(0 if q<0 else .5,.26,.26)[1]))
    r=corps(r,.08,10,2,3);boule(r,(0,.1,.68),(.92,.98,.62),J);ball(c(J),lambda d:d*[.26,.42,.24],parent=r,loc=(0,1.02,.98),rot=(R(38),0,0))
    for q in(-1,1):aile(r,q,[(0,0,.78,-8),(.02,-.16,.66,-20),(.02,-.3,.5,-32)],['#f7b92a','#ffd23c'],(.62,-.08,.86),0,.13,0 if PH is None else 14+16*S(.2,2))
    o,h=boule(r,(0,-.12,1.62),(.84,.8,.76),J);regard(o,h,.36,.1,.17,(.62,-.14))
    p,_=h(0,-.12);ball(c(O),lambda d:np.c_[d[:,0]*.34,d[:,1]*.34,d[:,2]*.1+.05*d[:,0]**2],parent=o,loc=p+Vector((0,-.1,.03)));ball(c('#d8701a'),lambda d:d*[.25,.24,.07],parent=o,loc=p+Vector((0,-.05,-.1)))
    for a,l in((-26,.34),(4,.46),(30,.32)):tube([(0,0,.68),(l*math.sin(R(a))*.6,.03,.72+l*.6),(l*math.sin(R(a))*1.3,.1,.72+l*.95)],[.1,.075,.02],c(J),parent=o)
def cp4(r):
    B,Ro='#fbf3ea','#f5a3b2';pattes(r,B,saut=.5);r=saute(r,.58);boule(r,(0,.06,.68),(.66,.6,.62),B);ball(c('#ffffff'),lambda d:d*.26,parent=r,loc=(-.1,.72,.5));bras2(r,B)
    o,h=boule(r,(0,-.1,1.52),(.94,.84,.74),B);regard(o,h,.4,.02,.18,(.68,-.2),-.24,(-.1,'#e8788c'))
    oreille(o,-1,(.34,.05,1.02),.62,.2,B,Ro,9);e=empty((.36,.05,.95),(0,R(16),0),1,o);ball(c(B),lambda d:d*[.2,.15,.42],parent=e);ball(c(Ro),lambda d:d*[.12,.07,.3],parent=e,loc=(0,-.115,0));f=empty((.04,-.02,.4),(0,R(98),0),1,e);ball(c(B),lambda d:d*[.18,.14,.36],parent=f,loc=(0,0,.24))
    L=[(.30*math.cos(R(a)),.30*math.sin(R(a))) for a in range(60,301,30)]+[(.19*math.cos(R(a))+.13,.23*math.sin(R(a))) for a in range(285,74,-30)];plate([(x,z,1) for x,z in L],.03,.045,c('#ffbf2e'),parent=r,loc=(.02,-.86,.66))
def cp5(r):
    O,D,Wh='#d9692f','#3a2226','#fff3e2';pattes(r,D);r=corps(r);queue(r,[(0,.5,.5),(-.5,.8,.35),(-1.12,.75,.55),(-1.45,.55,1.15),(-1.3,.45,1.7)],.32,[O,'#8f3a18'],5)
    boule(r,(0,.06,.7),(.68,.62,.64),O,lambda p:[(D,tache(p,0,-.05,.5,.55))]);bras2(r,D)
    o,h=boule(r,(0,-.1,1.55),(1.0,.84,.76),O,lambda p:[(Wh,np.clip(sum(tache(p,q*.62,-.2,.34,.3)+tache(p,q*.36,.36,.16,.11) for q in(-1,1))+tache(p,0,-.32,.3,.24),0,1))]);regard(o,h,.4,.05,.18,None,-.3,(-.14,'#1c1424'))
    for q in(-1,1):oreille(o,q,(.7,.08,.62),.36,.34,O,Wh,30)
def cp6(r):
    B,N='#fbf7ee','#2f2a3c'
    for q in(-1,1):
        y,z=pied(0 if q<0 else .5,.38,.42);tube([(q*.24,.05,.85),(q*.25,.12+y*.35-z*.5,.42+z*.55),(q*.24,.02+y,.06+z)],[.075,.06,.06],c('#4a4152'),parent=r)
        for a in(-28,0,28):tube([(q*.24,.02+y,.05+z),(q*.24+.26*math.sin(R(a)),y-.3*math.cos(R(a)),.04+z*.8)],[.055,.03],c('#4a4152'),parent=r,smooth=False)
    r=corps(r,.08,3,3,2)
    ball(c(B),lambda d:np.c_[d[:,0]*.62,d[:,1]*.92,d[:,2]*.54*(1-.12*d[:,1])],parent=r,loc=(0,.25,1.08),rot=(R(-10),0,0))
    for i,a in enumerate((-22,-8,8,22)):ball(c(N),lambda d:d*[.13,.52,.1],parent=r,loc=(.4*math.sin(R(a*1.6)),1.2,1.06-.05*abs(i-1.5)),rot=(R(-24),0,R(-a)))
    for q in(-1,1):
        ball(c(B),lambda d:d*[.14,.66,.36],parent=r,loc=(q*.56,.3,1.14),rot=(R(-14),0,0));ball(c(N),lambda d:d*[.1,.4,.16],parent=r,loc=(q*.62,.72,1.0),rot=(R(-24),0,0))
    g=.12*S(.1,2);P=cr([(0,-.42,1.25),(0,-.82-g*.5,1.55),(0,-.72-g,1.95),(0,-.62-g,2.3)],9);tube([tuple(p) for p in P],[.26-.09*min(1,i/14) for i in range(len(P))],c(B),parent=r);tube([(.0,-.5-g,1.95),(0,-.55-g,2.2)],[.185,.18],c(N),parent=r)
    o,h=boule(r,(0,-.68-g,2.45),(.46,.46,.42),B);regard(o,h,.2,.05,.105,(.3,-.12))
    ball(c('#e0344a'),lambda d:np.c_[d[:,0]*.34,d[:,1]*.34,np.maximum(d[:,2],0)*.2],parent=o,loc=(0,-.02,.27));lathe([(.13,0),(.09,.3),(.012,.72)],c('#f2b632'),soft=True,parent=o,loc=(0,-.38,-.06),rot=(R(97),0,0))
def cp7(r):
    O,Wh,D='#f08a34','#fff5e6','#4a2a26';pattes(r,D,L=.34);r=corps(r,.09,3,3);queue(r,[(0,.5,.5),(-.55,.8,.4),(-1.15,.7,.7),(-1.4,.5,1.3),(-1.2,.4,1.85)],.4,[O,O,Wh])
    boule(r,(0,.06,.7),(.66,.6,.64),O,lambda p:[(Wh,tache(p,0,.05,.42,.6))]);bras2(r,D)
    o,h=boule(r,(0,-.1,1.52),(1.0,.84,.72),O,lambda p:[(Wh,np.clip(sum(tache(p,q*.58,-.34,.46,.32) for q in(-1,1))+tache(p,0,-.42,.34,.3),0,1))],.16)
    ball(c(Wh),lambda d:d*[.3,.3,.2],parent=o,loc=(0,-.78,-.24));regard(o,h,.42,.08,.17,(.76,-.16));ball(mat('#1c1424',.2,coat=1),lambda d:d*[.11,.08,.08],parent=o,loc=(0,-1.08,-.16));tube([(-.13,-1.03,-.32),(0,-1.08,-.3),(.13,-1.03,-.32)],.02,mat('#2a1830',.5),parent=o)
    for q in(-1,1):
        e=empty((q*.6,.08,.72),(0,R(q*17),0),1,o);lathe([(.36,-.3),(.32,0),(.17,.42),(.02,.7)],c(O),soft=True,parent=e,scale=(1,.48,1));lathe([(.22,-.2),(.19,0),(.02,.44)],c(Wh),soft=True,parent=e,loc=(0,-.115,-.02),scale=(1,.4,1));ball(c(D),lambda d:np.c_[d[:,0]*.115,d[:,1]*.09,d[:,2]*.18],parent=e,loc=(0,0,.6))
def rayures(p,L,N):return [(N,np.clip(sum(tache(p,x,z,a,b,False) for x,z,a,b in L),0,1))]
def cp8(r):
    O,Wh,N='#f7ab3a','#fff5e2','#3a2630';pattes(r,Wh,L=.34);r=corps(r,.06,5,2);queue(r,[(0,.5,.45),(-.6,.8,.3),(-1.1,.7,.6),(-1.25,.5,1.2)],.2,[O,N],5)
    boule(r,(0,.06,.7),(.68,.62,.64),O,lambda p:rayures(p,[(q*.62,z,.26,.055) for q in(-1,1) for z in(-.2,.05,.3)],N)+[(Wh,tache(p,0,-.05,.4,.52))]);bras2(r,O)
    o,h=boule(r,(0,-.1,1.55),(1.02,.86,.78),O,lambda p:rayures(p,[(0,.56,.06,.24),(-.24,.58,.05,.17),(.24,.58,.05,.17)]+[(q*.98,z,.24,.05) for q in(-1,1) for z in(.12,-.1,-.32)],N)+[(Wh,np.clip(sum(tache(p,q*.2,-.36,.3,.24) for q in(-1,1)),0,1))]);regard(o,h,.42,.06,.18,(.68,-.2),-.36,(-.18,'#e8687c'))
    for q in(-1,1):oreille(o,q,(.7,.08,.66),.34,.34,O,Wh,30)
def cp9(r):
    J,O,Ro='#ffc832','#f2702a','#d8323c';vol=PH is not None;r=empty((0,0,(.42-.14*S(.25,2)) if vol else 0),(R(10 if vol else 0),0,0),1,r)
    for q in(-1,1):ball(c('#e08a24'),lambda d:np.c_[d[:,0]*.2,d[:,1]*.32,np.maximum(d[:,2]*.12,-.09)],parent=r,loc=(q*.28,(.1 if vol else -.32)+.06*S(.1*q),.09-(.02 if vol else 0)),rot=(R(-45 if vol else 0),0,0))
    for a,l,k in((-34,1.25,Ro),(-14,1.5,O),(10,1.4,J),(32,1.15,O)):
        d=Vector((math.sin(R(a))*.9,.75,.75)).normalized();P=[Vector((0,.45,.55))+d*l*t+Vector((0,0,.35*t*t)) for t in(0,.35,.7,1)];P=[Vector(x) for x in ondule(P,.35)];tube(P,[.1,.16,.17,.03],c(k),parent=r);ball(c('#fff0a0'),lambda q:q*.09,parent=r,loc=P[2]+Vector((0,-.14,0)))
    boule(r,(0,.06,.74),(.7,.68,.66),J,lambda p:[('#fff0a8',tache(p,0,-.1,.42,.5))])
    for q in(-1,1):aile(r,q,[(0,.1,1.3,52),(.04,-.02,1.28,32),(.05,-.14,1.08,12),(.03,-.24,.8,-8)],[Ro,O,'#ff9a30',J],(.52,.08,1.0),0,.1,0 if not vol else -4+34*S(0,2))
    o,h=boule(r,(0,-.1,1.62),(.78,.74,.7),J);regard(o,h,.34,.06,.17,(.56,-.16));lathe([(.17,0),(.12,.18),(.012,.38)],c('#e8702a'),soft=True,parent=o,loc=h(0,-.12)[0]+Vector((0,.06,0)),rot=(R(100),0,0))
    for a,l,k in((-30,.6,O),(0,.85,Ro),(30,.62,O)):tube([(0,0,.6),(math.sin(R(a))*l*.5,.06,.68+l*.5),(math.sin(R(a))*l*.8,.16,.68+l*.95)],[.1,.15,.015],c(k),parent=o)
def cp10(r):
    T,F,Cr='#2fa88f','#1f7f74','#ffe5a0';pattes(r,T);r=corps(r,.1,6);P=cr([(0,.4,.42),(-.5,.85,.28),(-1.08,.8,.4),(-1.45,.55,.85)],8);P=ondule(P,.25);bz=P[-1];tube([tuple(p) for p in P],[.36*(1-.8*i/len(P))+.03 for i in range(len(P))],c(T),parent=r);plate([(0,.3),(.24,-.02,1),(0,-.14),(-.24,-.02,1)],.03,.05,c('#e2504c'),parent=r,loc=(bz[0]-.05,.5,bz[2]+.15),rot=(0,R(-24),0))
    boule(r,(0,.06,.72),(.68,.62,.66),T,lambda p:[(Cr,tache(p,0,-.05,.42,.56))])
    for i in range(4):tube([(-.3,-.60+.02*i*i*.4,.42+i*.17),(0,-.68+.01*i,.4+i*.17),(.3,-.60+.02*i*i*.4,.42+i*.17)],.018,c('#d9a855'),parent=r)
    bras2(r,T)
    for q in(-1,1):
        e=empty((q*.42,.42,1.05),(0,R(0 if PH is None else -q*(4+18*S(0,2))),R(q*18)),(q,1,1),r);plate([(0,0),(.35,.62,1),(1.05,.86),(.98,.42,1),(.78,.3),(.68,.05,1),(.46,.02),(.3,-.2,1)],.03,.045,c('#e2504c'),parent=e);tube([(0,-.06,0),(.36,-.08,.6),(1.05,-.06,.88)],[.085,.075,.03],c(F),parent=e)
    o,h=boule(r,(0,-.12,1.58),(.92,.82,.74),T,None,.14);ball(c('#46c0a4'),lambda d:d*[.5,.36,.27],parent=o,loc=(0,-.68,-.26));regard(o,h,.4,.12,.18,(.72,-.14))
    for q in(-1,1):ball(c(F),lambda d:d*[.045,.03,.045],parent=o,loc=(q*.14,-1.02,-.16),nu=14,nv=8);tube([(q*.36,.1,.6),(q*.5,.22,.92),(q*.48,.24,1.24)],[.14,.1,.015],c('#ffc83c'),parent=o);ball(c(T),lambda d:np.c_[d[:,0]*.32,d[:,1]*.08,d[:,2]*.18],parent=o,loc=(q*1.0,.1,.12),rot=(0,R(q*-24),0))
    tube([(-.22,-.98,-.34),(0,-1.04,-.4),(.22,-.98,-.34)],.022,mat('#123f3a',.5),parent=o)
    for i,(y,z) in enumerate(((-.12,.76),(.2,.74),(.48,.6))):lathe([(.13,-.05),(.1,.12),(.01,.3)],c('#e2504c'),soft=True,parent=o,loc=(0,y,z),rot=(R(-18-i*22),0,0),scale=(.6,1,1))
def cp11(r):
    Cr,O,Ro='#fff0c4','#f0ac2c','#d8323c';pattes(r,Cr,s=.27);r=corps(r,.1,6,2,3);queue(r,[(0,.5,.5),(-.5,.8,.6),(-.85,.7,1.0)],.18,[O,O],5);[ball(c(O),lambda d:d*.24,parent=r,loc=(-.95+.2*math.cos(a),.68,1.18+.2*math.sin(a)),nu=40,nv=20) for a in(0,1.6,3.1,4.7)]
    boule(r,(0,.06,.7),(.72,.64,.64),Cr);bras2(r,Cr)
    H=empty((0,-.1,1.55),(0,0,0),1+.03*S(.4,2),r)
    for k,(n,ra,y,s) in enumerate(((11,1.0,.02,.29),(9,.8,.34,.3))):
        for i in range(n):
            a=2*math.pi*i/n+.2*k;e=empty((ra*math.sin(a),y,.86*ra*math.cos(a)+.02),(0,a,0),1,H);ball(c(O if (i+k)%2 else '#e09520'),lambda d:d*[s,s*.8,s],nu=50,nv=30,parent=e)
            if not k:tube([(.15*t*math.cos(t*5.2+i),-s*.82,.15*t*math.sin(t*5.2+i)) for t in np.linspace(.12,1,12)],.03,c('#b8701c'),parent=e)
    o,h=boule(r,(0,-.26,1.52),(.84,.72,.7),Cr);regard(o,h,.35,.08,.17,(.6,-.16),-.36,(-.14,Ro),.15)
    for q in(-1,1):tube([h(q*(.2+.13*i),.36+.08*math.sin(i*1.5))[0]+Vector((0,-.02,0)) for i in range(4)],[.05,.075,.07,.02],c('#e09520'),parent=o)
    lathe([(.16,0),(.13,.18),(.02,.4)],c(Ro),soft=True,parent=o,loc=(0,-.1,.66));ball(c('#ffc83c'),lambda d:d*.09,parent=o,loc=(0,-.1,1.08))
    tube([(.58*math.sin(a),-.05-.6*math.cos(a),1.0) for a in np.linspace(-1.5,1.5,9)],.075,c(Ro),parent=r);ball(c('#ffc83c'),lambda d:d*.17,parent=r,loc=(0,-.74,.88));tube([(-.12,-.89,.86),(.12,-.89,.86)],.02,c('#8a5a14'),parent=r)
def fait(i,nom,ph,res,n):
    global PH;PH=ph;lib._g=np.random.default_rng(3+i);reset();globals()[f'cp{i}'](empty((0,0,0),(0,0,R(30 if ph is None else 48))));prend(nom,.0,1.68,4.6,4.4,units=24.5,pitch=12,res=res,samples=n)
if __name__=='__main__':
    A=sys.argv[1:];es='essai' in A;L=[a for a in A if a[0].isdigit()];L=[int(a) for a in L[0].split(',')] if L else range(12)
    for i in L:
        try:
            if 'marche' not in A:fait(i,f'pet{i}',None,1.7 if es else 3.6,12 if es else 48)
            if 'fixe' not in A:
                for k in range(0,NP,2 if es else 1):fait(i,f'pet{i}_{k}',k/NP,1.4 if es else 2.0,8 if es else 32)
        except Exception:import traceback;print('ERREUR',i);traceback.print_exc()
