# Les petites icônes du jeu, sculptées (les cadres d'origine sont gardés). python icones2.py [noms] [essai]
from guide import *
import json
def c(h,g=1):return clay(h,grain=g)
W0='#fbf3e2';OR='#f3b52e';ORF='#cf8420';RO='#d8382f';BO='#a86a3c';BOF='#7a4a28';N='#2f2a35'
P_=lambda w,L,h,ep=.12,b=.1,y=0,**k:plate(L,ep,b,c(h),parent=w,loc=(0,y,0),**k)
def oe(w,L,h,r=.12,y=-.4):
    for x,z in L:ball(c(h),lambda d:d*r,parent=w,loc=(x,y,z),nu=24,nv=14)
def etoile(w,s,h,x=0,z=0,y=0,ep=.14,b=.12):plate([((s if i%2==0 else s*.52)*math.sin(math.pi*i/5),(s if i%2==0 else s*.52)*math.cos(math.pi*i/5)) for i in range(10)],ep,b,c(h),parent=w,loc=(x,y,z))
def disque(w,r,h,y=0,ep=.16,x=0,z=0):lathe([(0,-ep),(r*.93,-ep),(r,-ep*.6),(r,ep*.6),(r*.93,ep),(0,ep)],c(h),parent=w,loc=(x,y,z),rot=(R(90),0,0),soft=False)
def anneau(w,r,e,h,y=0,x=0,z=0):torus(r,e,c(h),parent=w,loc=(x,y,z),rot=(R(90),0,0))
def ambre(w):
    lathe([(0,-.42),(.62,-.42),(1.12,-.12),(1.12,.12),(.62,.42),(0,.42)],clay('#f39a1e',rough=.4),n=6,smooth=False,sharp=10,parent=w,rot=(R(90),R(30),0));ball(c('#ffd27a'),lambda d:d*[.09,.04,.3],parent=w,loc=(-.5,-.42,.38),rot=(0,R(28),0))
    ball(c('#8a4a14'),lambda d:d*[.15,.06,.2],parent=w,loc=(.12,-.42,-.12));[tube([(.12+s*.12,-.44,-.12+k*.12),(.12+s*.32,-.44,-.2+k*.2)],.025,c('#8a4a14'),parent=w) for s in(-1,1) for k in(-1,0,1)]
def amis(w):
    O,D,Wh='#d9692f','#3a2226','#fff3e2'
    ball(c(O),lambda d:np.c_[d[:,0]*1.05*(1+.1*np.exp(-((d[:,2]+.35)/.4)**2)),d[:,1]*.75,d[:,2]*.86],parent=w,loc=(0,0,-.12))
    for s in(-1,1):
        ball(c(O),lambda d:d*[.36,.2,.4],parent=w,loc=(s*.72,.05,.68),rot=(0,R(s*28),0));ball(c(Wh),lambda d:d*[.2,.1,.25],parent=w,loc=(s*.71,-.12,.66),rot=(0,R(s*28),0));ball(c(Wh),lambda d:d*[.4,.2,.32],parent=w,loc=(s*.55,-.58,-.36));ball(c(Wh),lambda d:d*[.14,.06,.09],parent=w,loc=(s*.36,-.68,.32))
        ball(mat('#1c1424',.12,coat=.6),lambda d:d*[.16,.08,.19],parent=w,loc=(s*.38,-.72,.02));ball(mat('#ffffff',.15,emit=.6),lambda d:d*.055,parent=w,loc=(s*.38-.05,-.8,.1))
    ball(c(Wh),lambda d:d*[.3,.24,.22],parent=w,loc=(0,-.68,-.42));ball(c(D),lambda d:d*[.13,.09,.1],parent=w,loc=(0,-.92,-.3))
def arene(w):
    disque(w,1.0,'#2f9a6a');anneau(w,1.02,.13,OR,-.05);plate([(-.3,.5),(.55,0),(-.3,-.5)],.07,.1,c(W0),parent=w,loc=(-.02,-.3,0))
    for s in(-1,1):feuille(w,(s*.5,-.05,.92),(R(-20),R(s*62),0),.75,.24,'#6fae3c')
def armes(w):
    e=empty((0,0,0),(0,R(-42),0),1,w);tube([(-1.1,0,0),(1.0,0,0)],[.3,.3],c('#6fae3c'),parent=e,smooth=False)
    for x in(-.7,-.05,.5):lathe([(.3,-.05),(.36,0),(.3,.05)],c('#a9d15a'),soft=True,parent=e,loc=(x,0,0),rot=(0,R(90),0))
    lathe([(.3,-.12),(.44,.05),(.46,.2),(.3,.22),(.24,.05),(0,.03)],c(OR),parent=e,loc=(1.0,0,0),rot=(0,R(90),0));tube([(-.2,0,-.25),(-.3,0,-.8)],[.17,.19],c(BOF),parent=e);tube([(.2,0,-.25),(.12,0,-.55)],[.1,.1],c(BOF),parent=e);feuille(e,(-.55,-.1,.25),(R(-10),R(-28),0),.6,.2,'#5e9f34')
def bambou(w):
    # Pousse dorée : cœur vif, trois écailles bien séparées, bord brun pour rester lisible sur un bouton jaune
    lathe([(.4,-1.0),(.6,-.65),(.58,0),(.36,.62),(.03,1.12)],clay('#ffcf2a',rough=.42),soft=True,parent=w,scale=(1,.75,1));K='#a85a08'
    G=[(-.74,-1.0,1),(-.68,-.3,1),(-.1,.5),(.04,-.3,1),(-.05,-1.1,1)];D=[(.74,-1.0,1),(.68,-.45,1),(.16,.28),(-.1,-.5,1),(.0,-1.1,1)]
    P_(w,G,K,.03,.09,-.36);P_(w,[(x*.92-.03,z*.92-.05,1) if len(q)==3 else (x*.92-.03,z*.92-.05) for q in G for x,z in[q[:2]]],'#ffc21c',.04,.06,-.5)
    P_(w,D,K,.03,.09,-.56);P_(w,[(x*.91+.03,z*.91-.06,1) if len(q)==3 else (x*.91+.03,z*.91-.06) for q in D for x,z in[q[:2]]],'#ffa414',.04,.06,-.7)
    ball(c('#fff3b8'),lambda d:d*[.06,.04,.2],parent=w,loc=(-.1,-.4,.66),rot=(0,R(8),0))
def boost(w):
    e=empty((0,0,0),(0,R(14),0),1,w);lathe([(.28,-.75),(.42,-.55),(.5,0),(.4,.55),(.26,.8)],c(W0),soft=True,parent=e);lathe([(.33,.62),(.22,.92),(.02,1.25)],c(RO),soft=True,parent=e)
    for s in(-1,1):plate([(s*.36,-.05,1),(s*.85,-.5,1),(s*.82,-1.0),(s*.32,-.7)],.06,.08,c(RO),parent=e)
    anneau(e,.2,.07,OR,-.48,0,.16);ball(c('#5fb8e0'),lambda d:d*[.19,.08,.19],parent=e,loc=(0,-.46,.16));lathe([(.28,-.75),(.3,-.88),(.2,-.9)],c(ORF),parent=e)
    for x,l,h in((-.13,.3,'#f0702a'),(.13,.32,'#f0702a'),(0,.42,'#ffc83c')):tube([(x,-.05,-.88),(x*1.3,-.05,-.9-l*.5),(x*.6,-.05,-.9-l)],[.13,.12,.01],c(h),parent=e)
def boss(w):
    ball(c('#d8322c'),lambda d:np.c_[d[:,0]*.98,d[:,1]*.72,d[:,2]*.88],parent=w,loc=(0,0,-.16))
    for s in(-1,1):
        tube([(s*.6,0,.48),(s*.95,-.05,.75),(s*.92,-.05,1.22)],[.2,.16,.015],c('#f6e2b0'),parent=w);e=empty((s*.4,-.66,.06),(0,R(s*16),0),1,w);ball(c('#ffd23c'),lambda d:np.c_[d[:,0]*.26,d[:,1]*.09,np.minimum(d[:,2],.35)*.24],parent=e);ball(c(N),lambda d:d*[.075,.05,.12],parent=e,loc=(-s*.04,-.08,-.03))
        tube([(s*.14,-.72,.14),(s*.42,-.75,.26),(s*.74,-.6,.4)],[.07,.11,.05],c('#8a1a20'),parent=w);lathe([(.1,0),(.08,-.14),(.01,-.32)],c(W0),soft=True,parent=w,loc=(s*.24,-.72,-.44))
    tube([(-.44,-.62,-.4),(0,-.74,-.48),(.44,-.62,-.4)],.075,c('#5a1218'),parent=w)
def cadenas(w):
    tube([(-.5,0,-.05),(-.5,0,.5),(0,0,1.0),(.5,0,.5),(.5,0,-.05)],.15,c('#aeb4c6'),parent=w);box(1.55,.6,1.2,.2,c(OR),parent=w,loc=(0,0,-.5));ball(c(BOF),lambda d:d*[.19,.08,.19],parent=w,loc=(0,-.3,-.38));plate([(-.08,.1),(.08,.1),(.13,-.32),(-.13,-.32)],.04,.03,c(BOF),parent=w,loc=(0,-.32,-.5))
def chasse(w):
    for r,h,y in((1.05,RO,0),(.76,W0,-.12),(.47,RO,-.24)):disque(w,r,h,y)
    P_(w,[(-.78,.3,1),(0,.2,1),(.78,.3,1),(.72,-.18,1),(.3,-.22,1),(0,-.05,1),(-.3,-.22,1),(-.72,-.18,1)],N,.04,.07,-.46)
    for s in(-1,1):ball(c('#ffd23c'),lambda d:np.c_[d[:,0]*.2,d[:,1]*.06,np.minimum(d[:,2],.4)*.13],parent=w,loc=(s*.36,-.58,.05),rot=(0,R(s*12),0))
def coffre(w):
    box(1.95,1.0,.85,.12,c(BO),parent=w,loc=(0,0,-.48));q=lathe([(0,-.97),(.5,-.97),(.52,-.9),(.52,.9),(.5,.97),(0,.97)],c('#b87a45'),parent=w,loc=(0,0,.1),rot=(0,R(90),0),scale=(1.15,1,1))
    for x in(-.72,.72):box(.24,1.08,.9,.06,c(OR),parent=w,loc=(x,0,-.48));lathe([(.5,-.12),(.57,-.1),(.57,.1),(.5,.12)],c(OR),parent=w,loc=(x,0,.1),rot=(0,R(90),0),scale=(1.15,1.04,1))
    box(2.05,1.1,.16,.05,c(OR),parent=w,loc=(0,0,-.02));box(.44,.2,.52,.08,c('#ffcf4a'),parent=w,loc=(0,-.58,-.1));ball(c(BOF),lambda d:d*[.09,.05,.12],parent=w,loc=(0,-.7,-.1))
def cuisine(w):
    B,D='#dca65a','#b0702f';e=empty((0,0,-.95),(0,0,0),.62,w);lathe([(0,0),(1.62,0),(1.7,.1),(1.7,.6),(1.6,.68),(1.5,.6),(0,.5)],c(B),parent=e);torus(1.7,.07,c(D),parent=e,loc=(0,0,.12));torus(1.69,.07,c(D),parent=e,loc=(0,0,.56))
    M=c(W0);lathe([(0,.4),(.8,.42),(1.02,.75),(.88,1.15),(.45,1.45),(0,1.52)],M,soft=True,parent=e)
    for i in range(9):a=2*math.pi*i/9;tube([(.1*math.sin(a),-.1*math.cos(a),1.52),(.46*math.sin(a+.25),-.46*math.cos(a+.25),1.45),(.86*math.sin(a+.45),-.86*math.cos(a+.45),1.12)],[.05,.08,.015],M,parent=e)
    ball(c(RO),lambda d:d*.17,parent=e,loc=(0,0,1.6))
    for x in(-.5,.02,.5):tube([(x,0,.42+.12*(x==.02)),(x+.1,0,.6),(x-.04,0,.8),(x+.08,0,1.02)],[.05,.075,.065,.015],c('#ffffff'),parent=w)
def etoile_(w):etoile(w,1.04,'#f8bd30',0,-.05,0,.12,.2);ball(c('#ffe58a'),lambda d:d*[.09,.05,.26],parent=w,loc=(-.3,-.33,.2),rot=(0,R(32),0))
def graine(w):
    lathe([(.02,-1.1),(.45,-.72),(.7,-.05),(.48,.62),(.02,1.12)],c('#8a3fd0'),soft=True,parent=w,scale=(1,.75,1));tube([(-.05,-.4,.8),(-.3,-.5,.2),(-.2,-.48,-.5)],[.03,.09,.02],c('#d9a8ff'),parent=w);tube([(.08,-.38,.86),(.3,-.45,.0),(.1,-.36,-.85)],[.02,.05,.02],c('#6a2aa8'),parent=w)
def jade(w):
    lathe([(0,-1.05),(1.08,.2),(.72,.72),(0,.74)],clay('#3fc08a',rough=.4),n=8,smooth=False,sharp=10,parent=w,rot=(0,0,R(22.5)),scale=(1,.6,1));lathe([(0,.0),(.62,.0),(.55,.05),(0,.06)],c('#a5f0cc'),n=8,smooth=False,parent=w,loc=(0,0,.73),rot=(0,0,R(22.5)),scale=(1,.6,1));ball(c('#c8f9e2'),lambda d:d*[.07,.04,.24],parent=w,loc=(-.45,-.5,.18),rot=(0,R(30),0))
def mine(w):
    from monde import rocher
    for x,h,r,a,k in((-.5,1.15,.3,-14,'#35ad82'),(.55,1.05,.28,16,'#45c496'),(-.05,1.85,.38,0,'#45c496'),(.28,1.3,.24,8,'#7fe0b8'),(-.8,.7,.2,-24,'#6fdcb4')):lathe([(r*.8,0),(r,h*.3),(r*.9,h*.72),(.0,h)],clay(k,rough=.45),n=6,smooth=False,sharp=10,parent=w,loc=(x,-.1 if k!='#45c496' else 0,-.85),rot=(0,R(a),.3))
    for x,s in((-.75,.4),(0,.5),(.7,.42)):ball(c('#6a5f80'),lambda d:d*[s,.42,.3],parent=w,loc=(x,-.12,-.82))
def missions(w):
    box(1.5,.12,1.75,.05,c('#fbeccb'),parent=w,loc=(0,0,-.05));[tube([(-.95,-.04,z),(.95,-.04,z)],.17,c(RO),parent=w) for z in(.88,)];tube([(-.82,-.02,-.92),(.82,-.02,-.92)],.12,c('#ecd29a'),parent=w)
    for s in(-1,1):ball(c(OR),lambda d:d*.2,parent=w,loc=(s*.98,-.04,.88))
    for z in(.42,-.05):tube([(-.55,-.13,z),(-.42,-.14,z-.14),(-.18,-.13,z+.16)],[.055,.07,.05],c('#5aa53a'),parent=w,smooth=False);tube([(.08,-.12,z),(.55,-.12,z)],.055,c('#b88a55'),parent=w)
    tube([(-.5,-.12,-.5),(.1,-.12,-.5)],.055,c('#b88a55'),parent=w);disque(w,.36,OR,-.28,.08,.66,-.72);etoile(w,.2,'#fff0b0',.66,-.72,-.4,.02,.03)
def pagode(w):
    for z,l,h in((-.95,1.15,.36),(-.3,.86,.34),(.28,.6,.3)):
        box(l,l*.7,h+.1,.05,c('#fbe6bd'),parent=w,loc=(0,0,z));q=l*.95
        solid(lathe([(l*.36,.42),(q*.62,.2),(q*.95,.04),(q*1.08,.1)],c(RO),n=4,smooth=False,sharp=60,parent=w,loc=(0,0,z+h*.5),rot=(0,0,R(45)),scale=(1.05,1.05,1)),.1,.03)
        for x in(-l*.3,l*.3):tube([(x,-l*.38,z-h*.5),(x,-l*.38,z+h*.5)],.05,c('#9a2a24'),parent=w)
    plate([(-.13,-.2),(.13,-.2),(.13,.06,1),(-.13,.06,1)],.03,.03,c(BOF),parent=w,loc=(0,-.45,-.95));lathe([(.14,.0),(.16,.1),(.05,.2),(.05,.4),(0,.46)],c(OR),parent=w,loc=(0,0,.85))
def passe(w):
    for s in(-1,1):plate([(s*.12,-.35),(s*.6,-.35),(s*.82,-1.2),(s*.5,-1.05),(s*.3,-1.28)],.05,.07,c(RO),parent=w)
    for k in range(12):a=k*math.pi/6;ball(c(OR),lambda d:d*[.24,.17,.24],parent=w,loc=(math.cos(a)*.82,-.02,.28+math.sin(a)*.82),nu=30,nv=16)
    disque(w,.82,OR,-.06,.16,0,.28);disque(w,.6,'#2f9a6a',-.2,.1,0,.28);tube([(0,-.36,-.1),(0,-.37,.25)],.06,c(W0),parent=w)
    for s in(-1,1):ball(c(W0),lambda d:d*[.25,.06,.13],parent=w,loc=(s*.2,-.38,.42),rot=(0,R(-s*32),0))
def perle(w):
    n=96;e=empty((0,0,0),(R(90),0,0),1.04,w);X=lambda f,h,z,t=.16:ball(c(h),lambda d:np.c_[f(d),d[:,2]*t],parent=e,loc=(0,0,z),nu=n,nv=40)
    torus(1.0,.12,c('#8a7ab8'),parent=e);X(lambda d:d[:,:2],W0,0);X(lambda d:np.c_[np.maximum(d[:,0],0)*.98,d[:,1]*.98],N,.05);X(lambda d:d[:,:2]*.5+[0,.48],N,.08);X(lambda d:d[:,:2]*.5-[0,.48],W0,.1);X(lambda d:d[:,:2]*.15+[0,.48],W0,.2);X(lambda d:d[:,:2]*.15-[0,.48],N,.22)
def puissance(w):
    def ex(s,h,y,n=9,k=.55,g=0):plate([((s*(1 if (i//2)%2==0 else .84) if i%2==0 else s*k)*math.sin(math.pi*i/n+g),(s*(1 if (i//2)%2==0 else .84) if i%2==0 else s*k)*math.cos(math.pi*i/n+g)) for i in range(2*n)],.07,.09,c(h),parent=w,loc=(0,y,0))
    ex(1.06,'#e0402a',0);ex(.74,'#f89a2a',-.2,8,.55,.2);ex(.42,'#fff0b0',-.38,7,.55,.1)
def raid(w):
    T,F='#2f9a80','#1f7566';ball(c(T),lambda d:np.c_[d[:,0]*.92,d[:,1]*.75,d[:,2]*.8],parent=w,loc=(0,0,.0));ball(c('#45b898'),lambda d:d*[.6,.45,.42],parent=w,loc=(0,-.52,-.42))
    for s in(-1,1):
        tube([(s*.42,.05,.6),(s*.72,.05,.88),(s*.62,.05,1.28)],[.17,.14,.012],c(OR),parent=w);ball(c('#d8463c'),lambda d:np.c_[d[:,0]*.3,d[:,1]*.09,d[:,2]*.2],parent=w,loc=(s*1.0,.05,-.02),rot=(0,R(-s*24),0))
        e=empty((s*.4,-.66,.12),(0,R(s*18),0),1,w);ball(c('#ffd23c'),lambda d:np.c_[d[:,0]*.25,d[:,1]*.09,np.minimum(d[:,2],.4)*.24],parent=e);ball(c(N),lambda d:d*[.055,.05,.13],parent=e,loc=(-s*.03,-.08,-.02));tube([(s*.12,-.72,.18),(s*.42,-.75,.3),(s*.76,-.55,.46)],[.06,.11,.05],c(F),parent=w)
        ball(c(F),lambda d:d*[.07,.05,.06],parent=w,loc=(s*.2,-.94,-.3));lathe([(.085,0),(.07,-.12),(.01,-.28)],c(W0),soft=True,parent=w,loc=(s*.32,-.86,-.6))
    for z,y in((.78,-.35),(1.0,-.05)):lathe([(.13,-.12),(.1,.1),(.01,.32)],c('#d8463c'),soft=True,parent=w,loc=(0,y,z))
def rang(w):
    for x,h,k,t in((-.72,.75,'#d8dce6',1),(.72,.55,'#c98a52',1),(0,1.15,OR,0)):box(.76,.7,h,.08,c(k),parent=w,loc=(x,0 if t else -.04,-1.08+h/2))
    tube([(-.1,-.42,-.38),(.03,-.43,-.22),(.03,-.43,-.72)],.06,c(BOF),parent=w,smooth=False);tube([(-.12,-.42,-.73),(.18,-.42,-.73)],.055,c(BOF),parent=w);etoile(w,.56,RO,0,.62,0,.07,.12)
def recolte(w):
    for x,z,a in((-.42,.22,-14),(.42,.22,14),(0,.36,0)):e=empty((x,.1,z-.3),(0,R(a),0),1,w);lathe([(.28,0),(.29,.3),(.2,.68),(.02,1.0)],c('#f3b52e' if x else '#ffc94a'),soft=True,parent=e)
    lathe([(0,-1.0),(.72,-1.0),(.86,-.6),(1.0,.0),(.92,.02),(0,-.1)],c('#c08646'),n=90,parent=w,scale=(1,.75,1),rfun=lambda t:1+.018*math.cos(22*t))
    for z in(-.72,-.4):torus(.8+.28*(z+.72),.055,c('#e0b070'),parent=w,loc=(0,0,z),scale=(1,.76,1))
    torus(1.0,.12,c('#8a5528'),parent=w,loc=(0,0,.02),scale=(1,.76,1))
def reglages(w):
    G,D='#aab2c4','#7a8298'
    for k in range(8):a=k*math.pi/4;box(.44,.44,.44,.1,c(G),parent=w,loc=(math.cos(a)*.92,0,math.sin(a)*.92),rot=(0,-a,0))
    torus(.66,.32,c(G),parent=w,rot=(R(90),0,0),scale=(1,1,.8));torus(.42,.09,c(D),parent=w,rot=(R(90),0,0),loc=(0,-.2,0));ball(c('#4a5068'),lambda d:d*[.38,.1,.38],parent=w)
def renaissance(w):
    from plats import petale
    e=empty((0,0,-.62),(R(6),0,0),.86,w)
    def pt(a,l,wd,k,h):
        f=empty((0,0,0),(0,0,a),1,e);V=[];n,m=16,9
        for j in range(m):
            v=j/(m-1)*2-1
            for i in range(n):t=i/(n-1);q=wd*math.sin(math.pi*min(1,.12+t*.88))**.7;V.append((v*q,-(.1+l*math.cos(k)*t*(1-.25*t)),l*math.sin(k)*(t**1.15)+.3*v*v*q))
        solid(mesh(V,grid(n,m,False),c(h),parent=f),.08,.03)
    for n,l,wd,k,h,o in((8,1.35,.4,R(22),'#8a3fd0',0),(7,1.45,.38,R(50),'#a95fe6',.35),(5,1.6,.34,R(76),'#cf9af8',.1)):
        for i in range(n):pt(2*math.pi*i/n+o,l,wd,k,h)
    ball(c('#3fa870'),lambda d:d*[.75,.6,.1],parent=w,loc=(0,0,-.78));oe(w,[(-1.0,.72),(1.0,.8),(.0,1.2)],'#fff0b0',.07,-.1)
def renfort(w):
    e=empty((0,0,-.42),(0,0,0),.72,w);amis(e);ball(c('#5fc4e8'),lambda d:d*[.34,.14,.2],parent=e,loc=(-.38,-.72,.1));ball(c('#5fc4e8'),lambda d:d*[.34,.14,.2],parent=e,loc=(.38,-.72,.1));[torus(.32,.07,c(OR),parent=e,loc=(s*.38,-.76,.1),rot=(R(90),0,0),scale=(1.05,.68,1)) for s in(-1,1)]
    ball(c('#4fae8a'),lambda d:d*[.42,.34,.24],parent=w,loc=(0,0,.72));ball(c(RO),lambda d:d*[.1,.06,.1],parent=w,loc=(0,-.34,.72))
    for s in(-1,1):tube([(s*.3,0,.74),(s*.92,0,.82)],.075,c('#6b7690'),parent=w,smooth=False);ball(c('#dfe6f2'),lambda d:d*[.46,.12,.055],parent=w,loc=(s*.86,-.02,1.0));tube([(s*.88,0,.78),(s*.88,0,1.0)],.05,c(OR),parent=w)
def sablier(w):
    disque(w,.92,OR,0,.2,0,-.15);disque(w,.72,W0,-.16,.1,0,-.15);box(.38,.3,.26,.06,c(ORF),parent=w,loc=(0,0,.86));box(.6,.34,.2,.07,c(OR),parent=w,loc=(0,0,1.06))
    for k in range(8):a=k*math.pi/4;ball(c(BO),lambda d:d*.055,parent=w,loc=(.56*math.sin(a),-.28,-.15+.56*math.cos(a)),nu=14,nv=8)
    tube([(0,-.33,-.15),(0,-.33,.28)],.065,c(RO),parent=w);tube([(0,-.33,-.15),(.32,-.33,-.32)],.065,c(RO),parent=w);ball(c(BOF),lambda d:d*[.1,.07,.1],parent=w,loc=(0,-.34,-.15))
def sceau(w):
    disque(w,1.04,OR,0,.2);disque(w,.8,RO,-.14,.12);tube([(-.3,-.32,-.42),(.05,-.33,-.5),(.1,-.33,-.15),(-.25,-.33,.05),(-.12,-.33,.42),(.3,-.32,.4),(.42,-.32,.2)],[.04,.1,.12,.13,.12,.09,.02],c('#ffd05a'),parent=w);oe(w,[(.3,.42)],'#ffd05a',.13,-.33);oe(w,[(.33,.46)],N,.035,-.45)
def skins(w):
    ball(c(W0),lambda d:np.c_[d[:,0]*1.02*(1+.08*np.exp(-((d[:,2]+.35)/.4)**2)),d[:,1]*.72,d[:,2]*.86],parent=w,loc=(0,0,-.12))
    for s in(-1,1):
        ball(c(N),lambda d:d*[.34,.2,.34],parent=w,loc=(s*.74,.05,.68));ball(c(N),lambda d:d*[.25,.12,.3],parent=w,loc=(s*.42,-.6,-.08),rot=(0,R(s*28),0));ball(c('#ffffff'),lambda d:d*[.14,.08,.16],parent=w,loc=(s*.38,-.7,-.04));ball(mat('#1c1424',.12,coat=.6),lambda d:d*[.09,.05,.11],parent=w,loc=(s*.37,-.77,-.04));ball(c('#ff8f9c'),lambda d:d*[.15,.05,.1],parent=w,loc=(s*.72,-.5,-.44))
    ball(c(N),lambda d:d*[.12,.08,.08],parent=w,loc=(0,-.74,-.34));tube([(-.14,-.68,-.5),(-.07,-.7,-.56),(0,-.71,-.5),(.07,-.7,-.56),(.14,-.68,-.5)],.025,c('#2a1830'),parent=w)
    torus(.9,.13,c(RO),parent=w,loc=(0,0,.38),scale=(1,.74,1));disque(w,.2,OR,-.76,.06,0,.4)
def synergie(w):
    for x,z,h,y in((-.44,.42,'#e8649a',.16),(.44,.42,'#3f8fd0',.0),(0,-.32,OR,-.3)):disque(w,.66,h,y,.14,x,z);etoile(w,.34,W0,x,z,y-.18,.03,.05)
def vitesse(w):P_(w,[(.22,1.08),(-.66,-.1),(-.1,-.1),(-.3,-1.08),(.68,.26),(.11,.26)],'#ffc42e',.12,.13);ball(c('#fff0a8'),lambda d:d*[.06,.04,.3],parent=w,loc=(-.12,-.28,.5),rot=(0,R(34),0))
L=dict(ambre=ambre,amis=amis,arene=arene,armes=armes,bambou=bambou,boost=boost,boss=boss,cadenas=cadenas,chasse=chasse,coffre=coffre,cuisine=cuisine,etoile=etoile_,graine=graine,jade=jade,mine=mine,missions=missions,pagode=pagode,passe=passe,perle=perle,puissance=puissance,raid=raid,rang=rang,recolte=recolte,reglages=reglages,renaissance=renaissance,renfort=renfort,sablier=sablier,sceau=sceau,skins=skins,synergie=synergie,vitesse=vitesse)
if __name__=='__main__':
    A=sys.argv[1:];es='essai' in A;A=[a for a in A if a!='essai']
    for k in (A[0].split(',') if A else L):
        try:lib._g=np.random.default_rng(7);reset();L[k](empty((0,0,0),(0,0,0),dict(etoile=.84,vitesse=.86,rang=.93,arene=.92,passe=.94,renfort=.93,puissance=.94).get(k,1)));prend('i_'+k,0,0,2.7,2.7,units=25,pitch=10,res=1.8 if es else 4,samples=10 if es else 48,ground=False);json.dump(dict(x=-33.8,y=-33.8,w=67.6,h=67.6),open(RAW+f'i_{k}.json','w'))
        except Exception:import traceback;print('ERREUR',k);traceback.print_exc()
