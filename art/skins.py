# Les 21 pandas en pâte, de profil, sans arme : python skins.py [noms]
from panda import *
c=lambda h:mat(h);NOIR='#2b2438'
def demi(H,col,h=.75,z=.42,r=(.98,.93),tilt=-7,bas=-.05,f=None,y=.06):
    e=empty((0,y,z),(R(tilt),0,0),1,H);ball(c(col),lambda d:np.c_[d[:,0]*r[0],d[:,1]*r[1],np.maximum(d[:,2],bas)*h]*(f(d)[:,None] if f else 1),nu=200,nv=90,parent=e);return e
def bord(e,col,r=.98,w=.055,z=0,s=(1,.95,1)):return torus(r,w,c(col),parent=e,loc=(0,0,z),scale=s)
def ceint(root,col,z=.72,r=.74,fat=1,w=.09):return lathe([(r-.06,-w),(r+.02,-w*.8),(r+.02,w*.8),(r-.06,w)],c(col),parent=root,loc=(0,0,z),scale=(fat,.92*fat,1))
def foulard(root,col,z=1.36,r=.6,w=.13,fat=1,noeud=True):
    torus(r*fat,w,c(col),parent=root,loc=(0,0,z),scale=(1,.95,1))
    if noeud:
        for a in(-1,1):tube([(.1,-.62*fat,z-.03),(.1+a*.16,-.76*fat,z-.18),(.1+a*.2,-.74*fat,z-.42)],[.09,.12,.03],c(col),parent=root)
def boutons(root,col,zs,fat=1,x=0,y=-.62):
    for z in zs:ball(c(col),lambda d:d*[.06,.035,.06],nu=24,nv=12,parent=root,loc=(x,y*fat*(1-.35*abs(z-.9)**2),z))
def epaul(col,tr,s=1,pic=None,two=True):
    for sx,l,rt in((-1,(-.72,-.4,1.2),(R(18),R(-42),0)),(1,(.8,-.3,1.16),(R(14),R(42),0))):
        e=empty(l,rt,s*(1.08 if sx<0 else .95))
        for i in((1,0) if two else (0,)):ball(c(col),lambda q:np.c_[q[:,0]*(.4+.06*i),q[:,1]*(.42+.06*i),np.maximum(q[:,2],0)*.34],parent=e,loc=(0,0,-.17*i),nu=80,nv=50);torus(1,.075,c(tr),parent=e,loc=(0,0,-.17*i),scale=(.4+.06*i,.42+.06*i,.44))
        if pic:tube([(0,0,.25),(0,0,.45),(sx*.1,0,.72)],[.14,.1,.008],c(pic),parent=e)
def capec(root,col,bordc,long=1.28,ev=.52,pli=.05,an=128):
    n,m=140,30;V=[]
    for j in range(m):
        h=j/(m-1)
        for i in range(n):a=R(-an+2*an*i/(n-1));r=(.62+ev*h**.8)*(1+pli*h*math.cos(a*9));V.append((r*1.08*math.sin(a),r*math.cos(a)+.04,1.34-long*h))
    solid(mesh(V,grid(n,m,False),c(col),parent=root),.06);tube([V[(m-1)*n+i] for i in range(0,n,3)],.055,c(bordc),parent=root,res=3)
def etoile(par,loc,rot,s,col,n=5,q=.45):
    P=[]
    for i in range(n*2):a=math.pi/2+i*math.pi/n;r=s*(q if i%2 else 1);P.append((r*math.cos(a),r*math.sin(a)))
    plate(P,.015,.02,c(col),parent=par,loc=loc,rot=rot)
def surt(H,z,h,rx,ry,a,t=0):
    """Point à la surface d'une calotte : a = angle autour, t = hauteur 0 à 1."""
    k=math.cos(t*math.pi/2);return (rx*k*math.sin(a),-ry*k*math.cos(a),z+h*math.sin(t*math.pi/2))
def corne(par,pts,r,col,anneaux=None):
    tube(pts,r,c(col),parent=par)
def dos_sabre(root,col,garde,s=1):
    a,b=(.62*s,.62,.35),(-.62*s,.72,1.75);tube([a,b],.075,c(col),parent=root,smooth=False);A,B=Vector(a),Vector(b);d=(B-A).normalized();o=lathe([(0,-.03),(.17,-.03),(.17,.03),(0,.03)],c(garde),n=6,parent=root,loc=B);o.rotation_euler=d.to_track_quat('Z','Y').to_euler();tube([B,B+d*.5],.065,c('#c8473c'),parent=root,smooth=False);ball(c(garde),lambda q:q*.08,parent=root,loc=B+d*.52)
def yeux_soleil(H,hit,col,lien,verre='#ff9b54'):
    for s in(-1,1):p=hit(s*.41,.03)[0];e=empty(p+Vector((0,-.05,0)),(0,0,R(s*20)),1,H);box(.5,.1,.36,.08,c(col),parent=e);box(.36,.1,.2,.05,c(verre),parent=e,loc=(0,-.04,0))
    box(.3,.08,.1,.03,c(col),parent=H,loc=(0,-1.02,.1));tube([(math.sin(a)*1.19,-math.cos(a)*1.03,.08) for a in np.linspace(R(34),R(326),20)],.05,c(lien),parent=H,res=3)
def panda(k):
    reset();root=empty((0,0,0),(0,0,YAW));hz=2.12;fat=1.0;ma=None;F=lambda **o:face(root,hz,o)
    if k=='classique':
        bodyp(root);H,hit=F(gaze=(.14,.08),iris='#a8642a',eye=(.215,.255),mouth='open')
        for a,l in((-38,.42),(18,.5)):e=empty((0,0,.88),(0,R(a),0),1,H);ball(c('#6cc038'),lambda d:np.c_[d[:,0]*.16*(1-.45*d[:,2]),d[:,1]*.05,d[:,2]*l/2],parent=e,loc=(0,0,l/2))
    if k=='glouton':
        fat=1.2;bodyp(root,fat);H,hit=F(cheek=.17,gaze=(.18,.12),eye=(.215,.26),brow=(.42,.4),mouth='smile');hat_glouton(H);steamer(root)
        p=hit(.12,-.41)[0];tube([p+Vector((0,.03,0)),p+Vector((.03,-.1,-.06)),p+Vector((-.02,-.12,-.2)),p+Vector((.06,-.13,-.32)),p+Vector((.02,-.13,-.44))],.03,c('#ffd357'),parent=H)
        for s in(-1,1):tube([(s*.42,.45,1.3),(s*.5,-.1,1.42),(s*.5,-.55,1.1),(s*.6,-.2,.62)],.05,c('#c93a34'),parent=root)
    if k=='chef':
        ma='#fbf3e4';bodyp(root,1.05,ma,'#d94f43');H,hit=F(gaze=(.14,.05),mouth='smirk',brow=(.45,.42));e=empty((0,.06,.5),(R(-8),0,0),1,H)
        lathe([(.72,-.08),(.8,-.06),(.78,.42),(.72,.44)],c('#fbf3e4'),parent=e,scale=(1,.96,1))
        for i in range(9):a=i*2*math.pi/9;ball(c('#fffaf0'),lambda d:d*[.4,.4,.4],nu=50,nv=30,parent=e,loc=(.52*math.sin(a),-.5*math.cos(a),.66))
        ball(c('#fffaf0'),lambda d:d*[.62,.6,.5],parent=e,loc=(0,0,.86));torus(.8,.05,c('#d94f43'),parent=e,loc=(0,0,.02),scale=(1,.96,1));foulard(root,'#d94f43');boutons(root,'#eab23f',(1.05,.85,.65),1.05,-.16);boutons(root,'#eab23f',(1.05,.85,.65),1.05,.18)
        tube([(-.62,.5,.55),(.5,.72,1.75)],.06,c('#a8693b'),parent=root,smooth=False);ball(c('#a8693b'),lambda d:d*[.2,.09,.26],parent=root,loc=(.62,.74,1.92),rot=(0,R(42),0))
    if k=='sushi':
        bodyp(root,1.05,'#fdf6e8','#fdf6e8');H,hit=F(gaze=(.12,.1),eye=(.215,.255),mouth='open',oreilles=1);gr=np.random.default_rng(3)
        for i in range(70):
            t=gr.uniform(0,6.3);z=gr.uniform(.3,1.25);r=.74*math.sqrt(max(.05,1-((z-.82)/.78)**2));ball(c('#fffdf6'),lambda d:d*[.1,.06,.06],nu=16,nv=10,parent=root,loc=(r*1.03*math.sin(t),-r*.94*math.cos(t),z),rot=(gr.uniform(-1,1),0,t+gr.uniform(-1,1)))
        lathe([(.7,-.17),(.8,-.16),(.8,.16),(.7,.17)],c('#26382f'),parent=root,loc=(0,0,.78),scale=(1,.93,1));e=empty((0,.02,.72),(R(-6),R(3),0),1,H)
        def sau(d):x,y,z=d.T;q=np.c_[np.sign(x)*np.abs(x)**.75*.98,np.sign(y)*np.abs(y)**.8*1.28,z*.25];q[:,2]-=.42*(q[:,1]/1.28)**2+.22*q[:,0]**2;return q
        def colr(p,d):m=ss(.35,.6,np.sin(p[:,1]*8.5+p[:,0]*2.2))[:,None]*.75;return np.array(lin('#f57c4a'))*(1-m)+np.array(lin('#ffd9bd'))*m
        ball(mat(W,.7,attr=True),sau,colr,nu=240,nv=100,parent=e,loc=(0,0,.12));solid(lathe([(1,-.0),(1,.0)],c('#26382f'),parent=e),.01)
        tube([(1.02*math.sin(a)*1.02,.1,.32*math.cos(a)*1.0-.05+.12) if math.cos(a)>-.2 else (1.1*math.sin(a),.1,-.5-.0) for a in np.linspace(R(-125),R(125),16)],.12,c('#26382f'),parent=e,res=4)
    if k=='boba':
        ma='#e3b98a';bodyp(root,1.05,'#e8c9a0','#c98d5a');H,hit=F(gaze=(.12,.1),eye=(.22,.26),mouth='smile');gr=np.random.default_rng(5)
        for i in range(26):t=gr.uniform(0,6.3);z=gr.uniform(.22,.62);r=.76*math.sqrt(1-((z-.82)/.78)**2);ball(c('#3a2230'),lambda d:d*.085,nu=24,nv=14,parent=root,loc=(r*math.sin(t),-r*.95*math.cos(t),z))
        e=demi(H,'#dff0ea',.72,.45,(1.0,.95));bord(e,'#f7f2e4',1.02,.09);bord(e,'#7fc7b2',.86,.035,.33);tube([(.12,.1,.4),(.36,.1,1.3)],.115,c('#e86f8c'),smooth=False,parent=e)
        for i in range(3):q=.55+i*.24;tube([(.12+.3*(q-.4)/1.15,-.0,q+.05),(.12+.3*(q-.4)/1.15+.12,-.03,q+.09)],.05,c('#fff3e4'),smooth=False,parent=e)
        for i in range(8):a=i*.8+.3;p=surt(e,0,.72,1.0,.95,a,.25+.12*(i%2));ball(c('#3a2230'),lambda d:d*.09,nu=24,nv=14,parent=e,loc=p)
    if k=='pasteque':
        ma='#4f9a45';bodyp(root,1.12,'#e4505c','#e4505c');H,hit=F(gaze=(.14,.1),mouth='open',cheek=.14);fat=1.08
        def cp(p,d):a=np.arctan2(d[:,1],d[:,0]);m=ss(-.1,.35,np.sin(a*8+1.2*np.sin(d[:,2]*7)))[:,None];return np.array(lin('#3f8a3e'))*(1-m)+np.array(lin('#9bcf5f'))*m
        e=empty((0,.06,.4),(R(-8),0,0),1,H);ball(mat(W,.7,attr=True),lambda d:np.c_[d[:,0]*1.06,d[:,1]*1.0,np.maximum(d[:,2],-.05)*.86],cp,nu=260,nv=100,parent=e);bord(e,'#f4f0d8',1.05,.075,-.02);bord(e,'#e4505c',.99,.07,-.1);tube([(0,0,.82),(.05,0,1.0),(.2,.05,1.08),(.28,.02,.98)],[.07,.05,.045,.03],c('#6d8a3a'),parent=e)
        for i in range(16):t=i*2.4;z=.45+.6*((i*.618)%1);r=.83*math.sqrt(1-((z-.82)/.78)**2);ball(c('#2a1a24'),lambda d:d*[.04,.03,.07],nu=16,nv=10,parent=root,loc=(r*math.sin(t),-r*.92*math.cos(t),z))
    if k=='kungfu':
        ma='#f7f0df';bodyp(root,1,ma,ma);H,hit=F(lid=(.4,.3),gaze=(.12,0),mouth='flat');ceint(root,'#2e2a3c',.66,.76);tube([(.12,-.72,.66),(.2,-.86,.5),(.12,-.86,.28)],[.07,.08,.05],c('#2e2a3c'),parent=root);tube([(.0,-.74,.66),(-.08,-.88,.48),(-.1,-.84,.34)],[.07,.08,.05],c('#2e2a3c'),parent=root)
        tube([(-.4,-.42,1.36),(0,-.68,1.05),(.12,-.72,.72)],[.07,.09,.07],c('#d9cdb2'),parent=root);tube([(.42,-.42,1.36),(.1,-.66,1.1)],[.07,.09],c('#d9cdb2'),parent=root)
        e=empty((0,.04,.52),(R(-7),R(4),0),1,H);solid(lathe([(1.62,-.12),(1.2,.12),(.6,.5),(.12,.86),(.02,.9)],c('#d9b06a'),soft=True,parent=e),.05)
        for q in(1.55,1.25,.95,.65,.35):torus(q,.022,c('#a87a3c'),parent=e,loc=(0,0,(1.62-q)*.62-.08))
        torus(1.62,.06,c('#a87a3c'),parent=e,loc=(0,0,-.12));ball(c('#d94f43'),lambda d:d*.11,parent=e,loc=(0,0,.95));tube([(-.95,-.1,0),(-.8,-.5,-.8),(-.2,-.75,-1.15)],.03,c('#d94f43'),parent=e)
    if k=='maitre':
        # Vieux maître : chignon, longs sourcils, barbe blanche, robe bordeaux à col doré, canne en bambou dans le dos
        ma='#8f2f3c';bodyp(root,1.06,ma,'#f3e6c8');fat=1.05;H,hit=F(lid=(.42,.3),gaze=(.12,.02),iris='#7a5a2a',mouth='smile');bl='#f6f1e6'
        for s in(-1,1):
            tube([(s*.42,-.36,1.4),(s*.24,-.66,1.12),(-s*.14,-.77,.8)],[.1,.12,.09],c('#eab23f'),parent=root)
            tube([hit(s*.2,.42)[0]+Vector((0,-.05,0)),hit(s*.42,.47)[0]+Vector((0,-.11,0)),(s*.72,-1.04,.3),(s*.8,-1.02,.02),(s*.76,-1.02,-.24)],[.07,.12,.1,.06,.01],c(bl),parent=H)
            tube([hit(s*.06,-.27)[0]+Vector((0,-.05,0)),(s*.36,-1.16,-.36),(s*.55,-1.1,-.72),(s*.5,-1.05,-1.12)],[.08,.11,.08,.01],c(bl),parent=H)
        for x in(-.24,-.12,0,.12,.24):tube([(x,-1.0+.25*abs(x),-.5),(x*1.15,-1.16+.25*abs(x),-.86),(x*.55,-1.12,-1.42+.9*abs(x))],[.12,.15,.015],c(bl),parent=H)
        e=empty((0,.12,.86),(R(-10),0,0),1,H);ball(c('#dcd5c6'),lambda d:np.c_[d[:,0]*.62,d[:,1]*.58,np.maximum(d[:,2],-.1)*.26],parent=e);ball(c('#efe9dc'),lambda d:d*[.3,.29,.3],parent=e,loc=(0,.02,.42));torus(.24,.075,c('#8f2f3c'),parent=e,loc=(0,.01,.22))
        tube([(-.62,-.04,.5),(.62,.06,.36)],[.045,.045],c('#eab23f'),parent=e,smooth=False);ball(c('#6cc4a0'),lambda d:d*.1,parent=e,loc=(-.66,-.04,.5))
        ceint(root,'#eab23f',.58,.78,1.05,.12);tube([(.1,-.8,.58),(.2,-.92,.36),(.1,-.92,.1)],[.08,.09,.05],c('#eab23f'),parent=root)
        P=[(.6,.62,.1),(.1,.72,.85),(-.45,.8,1.65),(-1.18,.86,2.75),(-1.36,.86,3.05),(-1.62,.84,2.98)];tube(P,[.08,.08,.085,.09,.1,.07],c('#8dbb4a'),parent=root)
        for q in(P[1],P[2],P[3]):ball(c('#6a9636'),lambda d:d*[.125,.125,.06],nu=24,nv=12,parent=root,loc=q,rot=(0,R(-34),0))
    if k=='lanterne':
        ma='#d8402f';bodyp(root,1.12,'#d8402f','#d8402f');fat=1.08;H,hit=F(gaze=(.1,.1),eye=(.22,.26),mouth='smile')
        e=demi(H,'#e2492f',.95,.36,(1.06,1.0),-7,-.05,lambda d:1+.035*np.abs(np.cos(8*np.arctan2(d[:,1],d[:,0]))));bord(e,'#eab23f',1.06,.08);lathe([(0,.78),(.42,.78),(.42,.95),(0,.95)],c('#eab23f'),parent=e);tube([(0,0,.95),(0,.0,1.25),(.25,0,1.3)],.04,c('#6e4429'),parent=e)
        for i in range(8):a=i*math.pi/4;tube([surt(0,0,.97,1.09,1.03,a,t) for t in(.04,.3,.6,.85)],.03,c('#eab23f'),parent=e)
        for z in(.45,1.2):ceint(root,'#eab23f',z,.8 if z<1 else .66,1.02,.06)
        for i in range(3):tube([(-.95+.06*i,.35,.05),(-1.0+.1*i,.38,-.5)],[.05,.03],c('#eab23f'),parent=e)
        ball(c('#eab23f'),lambda d:d*.11,parent=e,loc=(-.92,.35,-.02))
    if k=='dj':
        ma='#6a45b8';bodyp(root,1,ma,'#2f2848');H,hit=F(gaze=(.1,0),mouth='smirk');yeux_soleil(H,hit,'#2b2438','#2b2438','#4fc6c0')
        tube([(1.22*math.sin(a),.02,1.1*math.cos(a)+.02) for a in np.linspace(R(-88),R(88),12)],.12,c('#e2487f'),parent=H,res=4)
        for s in(-1,1):e=empty((s*1.2,-.02,.0),(0,0,0),1,H);lathe([(0,-.17),(.4,-.17),(.45,-.1),(.45,.1),(.38,.17),(0,.17)],c('#2b2438'),parent=e,rot=(0,R(90),0));torus(.3,.05,c('#eab23f'),parent=e,loc=(s*.17,0,0),rot=(0,R(90),0));ball(c('#e2487f'),lambda d:d*[.06,.18,.18],parent=e,loc=(s*.18,0,0))
        for i in range(5):tube([(0,-.45+i*.24,.85),(.0,-.5+i*.27,1.2),(.02,-.4+i*.3,1.38+.1*(2-abs(i-2)))],[.17,.13,.01],c(['#e2487f','#4fc6c0'][i%2]),parent=H)
        foulard(root,'#eab23f',1.36,.6,.07,1,False);ball(c('#eab23f'),lambda d:d*[.17,.06,.17],parent=root,loc=(0,-.72,.98));plate([(-.32,.36),(0,-.1),(.32,.36)],.02,.03,c('#eab23f'),parent=root,loc=(0,-.62,1.0))
    if k=='pirate':
        def raye(p):return None
        ma='#f3ead6';bodyp(root,1,'#f3ead6','#3f6fa8');H,hit=F(gaze=(.12,.02),mouth='smirk',iris='#3f8a5a')
        for z in(1.22,1.02,.82,.62,.42):r=.76*math.sqrt(1-((z-.82)/.76)**2);torus(max(r,.4)*1.0,.05,c('#3f6fa8'),parent=root,loc=(0,0,z),scale=(1,.95,1))
        p=hit(-.41,.03)[0];ball(c('#241d2c'),lambda d:d*[.29,.09,.3],parent=H,loc=p+Vector((0,-.05,0)),rot=(0,0,R(-22)));tube([(math.sin(a)*1.18,-math.cos(a)*1.02,.1+.34*math.sin(a+R(40))) for a in np.linspace(R(-10),R(350),24)],.035,c('#241d2c'),cyclic=True,parent=H,res=3)
        e=empty((0,.05,.5),(R(-8),0,0),1,H);b=c('#3a2c40');ball(b,lambda d:np.c_[d[:,0]*.86,d[:,1]*.82,np.maximum(d[:,2],-.05)*.62],parent=e)
        V=[];n=180
        for j in range(8):
            for i in range(n):a=i/n*2*math.pi;t=j/7;fl=.5+.5*math.cos(3*a+math.pi);r=.84+.62*t*(1-.45*fl);V.append((r*math.sin(a),-r*.97*math.cos(a),-.02+(.62*fl+.06)*t**1.3))
        solid(mesh(V,grid(n,8),b,parent=e),.07,.02);tube([V[7*n+i] for i in range(0,n,4)],.055,c('#eab23f'),cyclic=True,parent=e,res=3)
        s=empty((0,-.98,.33),(R(-22),0,0),.9,e);w=c('#fdf6e8');ball(w,lambda d:d*[.2,.08,.18],parent=s);box(.2,.1,.12,.03,w,parent=s,loc=(0,0,-.18))
        for q in(-1,1):ball(c('#241d2c'),lambda d:d*[.055,.04,.06],nu=16,nv=10,parent=s,loc=(q*.08,-.07,-.0));tube([(q*.28,-.0,-.3),(-q*.28,-.0,.08)],.035,w,parent=s,smooth=False)
        ceint(root,'#a8402f',.5,.76);box(.26,.08,.24,.04,c('#eab23f'),parent=root,loc=(0,-.74,.5))
    if k=='sorcier':
        ma='#5546a8';bodyp(root,1,ma,ma);capec(root,'#463a8f','#eab23f');H,hit=F(gaze=(.12,.08),iris='#4fae8a',mouth='smile');e=empty((0,.05,.5),(R(-9),R(5),0),1,H)
        solid(lathe([(1.55,-.12),(1.2,.0),(.86,.06)],c('#5546a8'),soft=True,parent=e),.07);torus(1.55,.06,c('#eab23f'),parent=e,loc=(0,0,-.12));torus(.86,.1,c('#eab23f'),parent=e,loc=(0,0,.1))
        tube([(0,0,.0),(-.03,.05,.5),(-.18,.12,1.0),(-.5,.16,1.36),(-.85,.12,1.3)],[.84,.62,.36,.19,.03],c('#5546a8'),parent=e,res=12)
        for x,z,s in((.1,.45,.17),(-.3,.62,.12),(.0,.92,.11),(.42,.28,.1)):etoile(e,(x,-.82+.5*(z-.2)**1.0+.0,z),(R(-28),0,R(8)),s,'#ffd257')
        for i in range(5):tube([(-.2+.1*i,-1.0,-.52),(-.22+.11*i,-1.08,-.8),(-.12+.06*i,-1.0,-1.05-.12*(2-abs(i-2)))],[.09,.09,.01],c('#d8d3e6'),parent=H)
    if k=='astro':
        ma='#f2efe6';bodyp(root,1.05,ma,ma,'#6b7690');H,hit=F(gaze=(.14,.12),eye=(.22,.26),mouth='open',oreilles=0)
        # Casque ouvert sur le visage
        V=[];n=160
        for j in range(40):
            for i in range(n):
                a=i/n*2*math.pi;t=(j/39);th=R(52)+(math.pi-R(52))*t;r=1.36;V.append((r*math.sin(th)*math.sin(a),-r*math.cos(th)*.97,r*math.sin(th)*math.cos(a)*.98))
        solid(mesh(V,grid(n,40),c('#f2efe6'),parent=H,loc=(0,.04,.04)),.09,.02);tube([V[i] for i in range(0,n,4)],.085,c('#ee8a3a'),cyclic=True,parent=H,loc=(0,.04,.04),res=3)
        for s in(-1,1):lathe([(0,-.1),(.3,-.1),(.3,.1),(0,.1)],c('#6b7690'),parent=H,loc=(s*1.36,.1,.0),rot=(0,R(90),0))
        tube([(1.3,.1,.2),(1.36,.1,.9),(1.36,.1,1.15)],.04,c('#6b7690'),parent=H);ball(c('#d94f43'),lambda d:d*.12,parent=H,loc=(1.36,.1,1.25))
        box(1.0,.5,1.0,.18,c('#c9cedb'),parent=root,loc=(0,.82,1.0));tube([(.35,.6,1.5),(.75,.1,1.45),(.5,-.55,1.05)],.07,c('#ee8a3a'),parent=root);box(.5,.14,.32,.06,c('#6b7690'),parent=root,loc=(0,-.7,.92));boutons(root,'#d94f43',(.95,),1,-.12,-.8);boutons(root,'#7fc05a',(.95,),1,.06,-.8);ceint(root,'#ee8a3a',.52,.79)
    if k=='ninja':
        ma='#343a5e';bodyp(root,1,ma,ma);dos_sabre(root,'#26293f','#eab23f');dos_sabre(root,'#26293f','#eab23f',-1);H,hit=F(lid=(.36,.45),gaze=(.14,0),iris='#d9653a',mouth='none')
        n=200;V=[]
        # Cagoule : toute la tête sauf une fente pour les yeux
        ball(c('#343a5e'),lambda d:headf(d,.1)*np.where((d[:,1]<-.12)&(np.abs(d[:,2]-.04)<.36),.8,1.12)[:,None],nu=300,nv=160,parent=H)
        tube([(math.sin(a)*1.2,-math.cos(a)*1.05,.5+.04*math.cos(a)) for a in np.linspace(0,2*math.pi,24,endpoint=False)],.11,c('#d0382f'),cyclic=True,parent=H,res=3);box(.5,.1,.24,.05,c('#c3c8d6'),parent=H,loc=(0,-1.13,.55),rot=(R(-14),0,0))
        for a in(0,1):tube([(-.9,.7,.5),(-1.3,1.0+.1*a,.4-.2*a),(-1.55,1.35,.62-.5*a),(-1.95,1.6,.5-.55*a)],[.08,.14,.13,.02],c('#d0382f'),parent=H)
        ceint(root,'#d0382f',.64,.76)
        for q in((-.42,1.36,.42,.72),(.42,1.36,-.42,.72)):tube([(q[0],-.42,q[1]),((q[0]+q[2])/2,-.72,1.04),(q[2],-.62,q[3])],.06,c('#23263f'),parent=root)
    if k=='samourai':
        bodyp(root);armor(root);H,hit=F(lid=(.34,.5),gaze=(.1,-.05),iris='#e0791a',mouth='flat');hat_samourai(H)
        for L in([(-.76,-.18),(-.72,-.3),(-.76,-.44)],[(-.85,-.28),(-.63,-.35)]):tube([hit(*q)[0] for q in L],.02,c('#f0697a'),parent=H)
        p=hit(.17,-.41)[0];a,b=p,p+Vector((.42,-.3,.02));tube([a,b],.026,c('#5fae35'),parent=H,smooth=False);ball(c('#86d648'),lambda d:np.c_[d[:,0]*.17,d[:,1]*.03,d[:,2]*.075*(1-.5*d[:,0])],parent=H,loc=b+Vector((.13,-.06,.05)),rot=(0,R(-18),R(-30)))
        pad((-.72,-.52,1.2),(R(22),R(-42),0),1.12);pad((.86,-.3,1.16),(R(14),R(42),0),.95)
    if k=='viking':
        ma='#7a5236';bodyp(root,1.1,'#7f8da6','#7a5236');fat=1.08;H,hit=F(lid=(.45,.35),gaze=(.12,.02),iris='#4f8fc0',mouth='open');e=demi(H,'#9aa6ba',.8,.36,(1.02,.97));bord(e,'#c98a3c',1.03,.08);lathe([(.0,.78),(.14,.76),(.1,.9),(0,1.0)],c('#c98a3c'),parent=e)
        for i in range(4):a=i*math.pi/2+.0;tube([surt(0,0,.82,1.05,1.0,a,t) for t in(.0,.35,.7,.95)],.055,c('#c98a3c'),parent=e)
        for s in(-1,1):tube([(s*.88,.02,.22),(s*1.35,.0,.42),(s*1.62,-.05,.9),(s*1.45,-.1,1.42)],[.24,.21,.14,.01],c('#f3e4c0'),parent=e);torus(.24,.07,c('#c98a3c'),parent=e,loc=(s*.98,.02,.25),rot=(0,R(75*s),0))
        for i in range(22):t=i/22*2*math.pi;ball(c('#5a3a28'),lambda q:q*.25,nu=24,nv=14,parent=root,loc=(.7*math.sin(t),-.64*math.cos(t),1.28+.04*math.sin(i*3)))
        for x in(-.42,-.22,0,.22,.42):tube([(x,-.98+.3*abs(x),-.42),(x*1.05,-1.12+.3*abs(x),-.75),(x*.7,-1.05,-1.12+.35*abs(x))],[.15,.16,.03],c('#e39a3a'),parent=H)
        for s in(-1,1):tube([hit(s*.05,-.3)[0]+Vector((0,-.04,0)),(s*.35,-1.12,-.38),(s*.62,-1.02,-.5),(s*.74,-1.0,-.36)],[.1,.12,.08,.01],c('#f0ab4a'),parent=H)
        ceint(root,'#4a2e20',.52,.8,1.06);box(.3,.1,.26,.05,c('#c98a3c'),parent=root,loc=(0,-.84,.52))
    if k=='chevalier':
        ma='#aab6ca';bodyp(root,1,'#aab6ca','#3f6fc0','#7d8aa4');H,hit=F(lid=(.5,.3),gaze=(.12,.04),iris='#3f7fd0',mouth='smile',oreilles=1);e=demi(H,'#b7c2d6',.92,.3,(1.08,1.03),-6)
        bord(e,'#eab23f',1.09,.07);v=empty((0,-.1,.32),(R(-52),0,0),1,e);solid(ball(c('#9aa8c0'),lambda d:np.c_[d[:,0]*1.12,np.minimum(d[:,1],-.15)*1.1,np.clip(d[:,2],-.3,.34)*1.0],parent=v),.03)
        for i in range(5):tube([(-.5+i*.25,-1.08+.18*abs(i-2)**1.5*.4,-.14),(-.5+i*.25,-1.06+.18*abs(i-2)**1.5*.4,.16)],.035,c('#3a4258'),parent=v,smooth=False)
        for i in range(6):t=i/5;tube([(0,.0+.25*t,.86-.1*t),(0,.25+.45*t,1.45-.35*t),(0,.75+.45*t,1.55-.75*t),(0,1.05+.3*t,1.1-.8*t)],[.13,.2,.17,.02],c(['#3f6fc0','#5b8bdc'][i%2]),parent=e)
        plate([(-.42,.4),(.42,.4),(.42,-.5),(0,-.72),(-.42,-.5)],.03,.04,c('#3f6fc0'),parent=root,loc=(0,-.72,.88),rot=(R(4),0,0));etoile(root,(0,-.8,.9),(0,0,0),.24,'#ffd257');epaul('#b7c2d6','#eab23f');ceint(root,'#eab23f',.46,.75)
    if k=='dragon':
        ma='#2f9a7a';bodyp(root,1.05,ma,'#f3dfa8',ma);H,hit=F(lid=(.42,.35),gaze=(.12,.04),iris='#e8892e',mouth='open',oreilles=0)
        ball(c('#2f9a7a'),lambda d:headf(d,.1)*np.where((d[:,1]<-.25)&(d[:,2]<.62)&(d[:,2]>-.95),.8,1.075)[:,None]*[1,1,1],nu=300,nv=160,parent=H,loc=(0,.05,.03));e=empty((0,-.55,.86),(R(16),0,0),1,H);ball(c('#35ab88'),lambda d:d*[.62,.62,.26],parent=e)
        for s in(-1,1):
            ball(c('#1f6f5a'),lambda d:d*[.09,.06,.06],nu=20,nv=12,parent=e,loc=(s*.2,-.56,.1));ball(c('#ffd84a'),lambda d:d*[.15,.14,.17],parent=e,loc=(s*.42,-.05,.25));ball(mat('#1c1424',.12),lambda d:d*[.035,.05,.12],nu=16,nv=12,parent=e,loc=(s*.44,-.18,.27))
            tube([(s*.4,.34,-.3),(s*.45,.5,.25),(s*.65,.8,.7),(s*.55,1.2,1.0)],[.17,.16,.12,.01],c('#eab23f'),parent=e);tube([(s*.55,.7,.5),(s*.95,.7,.75)],[.08,.01],c('#eab23f'),parent=e)
            for x in(.16,.34,.5):tube([(s*x,-.5+x*.45,-.16),(s*x,-.55+x*.45,-.34)],[.07,.008],c('#fff6e0'),parent=e)
            tube([(s*1.12,.1,.1),(s*1.5,.35,.3),(s*1.6,.6,.1)],[.2,.16,.01],c('#e8653a'),parent=H)
        for i in range(5):a=R(-15+i*32);tube([(0,1.03*math.sin(a),1.0*math.cos(a)),(0,1.25*math.sin(a+.1),1.25*math.cos(a+.1)),(0,1.42*math.sin(a+.3),1.4*math.cos(a+.3))],[.17,.13,.01],c('#e8653a'),parent=H)
        tube([(0,.55,.45),(0,1.1,.3),(-.35,1.5,.55),(-.5,1.55,1.05)],[.32,.25,.17,.06],c('#2f9a7a'),parent=root);tube([(-.5,1.55,1.0),(-.45,1.6,1.3),(-.7,1.6,1.5)],[.06,.18,.01],c('#e8653a'),parent=root)
        for z in(1.05,.85,.65,.45):tube([(-.36,-.56,z),(0,-.72,z-.04),(.36,-.56,z)],.03,c('#c9a85a'),parent=root)
    if k=='cyborg':
        ma='#4a5a78';bodyp(root,1,ma,'#38445f','#27304a');H,hit=F(lid=(.45,.3),gaze=(.12,0),iris='#3fb8c0',mouth='flat')
        # Moitié du crâne en métal, tournée vers la caméra
        P=c('#8e9bb4');ball(P,lambda d:headf(d,.1)*np.where((d[:,0]<-.02-.25*np.maximum(d[:,2],0))&(d[:,2]>-.42),1.1,.8)[:,None],nu=300,nv=160,parent=H)
        p=Vector((-.5,-.97,.05));e=empty(p,(0,0,R(-28)),1,H);lathe([(0,-.05),(.33,-.05),(.36,0),(.33,.14),(.24,.17),(0,.17)],c('#2f3a54'),parent=e,rot=(R(90),0,0));ball(c('#e2404a'),lambda d:d*[.21,.1,.21],parent=e,loc=(0,-.16,0));ball(c('#ffc2b0'),lambda d:d*[.06,.04,.06],nu=16,nv=10,parent=e,loc=(-.07,-.25,.08))
        for a,b in((.75,-.35),(.55,-.62),(.82,.35)):ball(c('#eab23f'),lambda d:d*.07,nu=16,nv=10,parent=H,loc=(-1.17*a*1.1,-.7,b))
        for i in range(3):tube([(-.6+.18*i,.1,.86),(-.75+.25*i,.35,1.15+.08*i),(-.6+.3*i,.75,.95)],.06,c(['#3fb8c0','#e2404a','#eab23f'][i]),parent=H)
        epaul('#8e9bb4','#3fb8c0');box(.62,.16,.5,.08,c('#8e9bb4'),parent=root,loc=(0,-.62,.98));ball(c('#5fe0dc'),lambda d:d*[.16,.09,.16],parent=root,loc=(0,-.72,.98));torus(.19,.035,c('#2f3a54'),parent=root,loc=(0,-.72,.98),rot=(R(90),0,0))
        for z in(.62,.48):ceint(root,'#3fb8c0' if z>.5 else '#8e9bb4',z,.75,1,.045)
    if k=='gardien':
        ma='#332c4c';bodyp(root,1.05,ma,ma);capec(root,'#8f2436','#eab23f',1.3,.62,.08);H,hit=F(lid=(.3,.55),gaze=(.12,0),iris='#ff8a2a',mouth='flat');e=demi(H,'#332c4c',.95,.3,(1.08,1.04),-6);bord(e,'#eab23f',1.09,.09)
        for i in range(9):a=math.pi+R(-80+20*i);tube([surt(0,0,.95,1.05,1.0,a,.15),(1.45*math.sin(a),-1.4*math.cos(a),.75+.1*(i%2)),(1.75*math.sin(a),-1.75*math.cos(a),1.35+.2*(i%2))],[.24,.2,.01],c(['#e8652e','#f2a53a'][i%2]),parent=e)
        for s in(-1,1):tube([(s*.75,-.35,.45),(s*1.2,-.45,.75),(s*1.5,-.5,1.25),(s*1.25,-.6,1.8)],[.21,.2,.15,.01],c('#ffd257'),parent=e)
        g=empty((0,-1.05,.3),(R(-18),0,0),1,e);ball(c('#ffd257'),lambda d:d*[.3,.12,.28],parent=g);ball(c('#d0382f'),lambda d:d*[.15,.12,.17],parent=g,loc=(0,-.06,0))
        for s in(-1,1):tube([(s*.2,0,.1),(s*.45,0,.3),(s*.6,.05,.62)],[.09,.08,.008],c('#ffd257'),parent=g)
        epaul('#463d68','#ffd257',1.12,'#ffd257');lathe([(.7,-.1),(.82,-.08),(.82,.1),(.7,.12)],c('#ffd257'),parent=root,loc=(0,0,.55),scale=(1.03,.96,1));plate([(0,.34,0),(.32,0),(0,-.34),(-.32,0)],.03,.04,c('#ffd257'),parent=root,loc=(0,-.76,.95));ball(c('#e8652e'),lambda d:d*[.14,.09,.16],parent=root,loc=(0,-.83,.95))
        for s in(-1,1):tube([hit(s*.55,-.2)[0],hit(s*.8,-.3)[0]],.03,c('#eab23f'),parent=H)
    if k=='midas':
        bodyp(root);cape(root);H,hit=F(lid=(.36,.28),gaze=(.12,-.02),iris='#ffae1c',mouth='smirk');crown(H);kintsugi(H,hit)
    if k=='celeste':
        ma='#2a2352';bodyp(root,1,ma,'#8a7ae0');H,hit=F(lid=(.5,.3),gaze=(.12,.05),iris='#5fd8e8',mouth='smile',fur='#7a6cd8',noir='#241c48');gr=np.random.default_rng(8)
        for i in range(16):
            x,z=gr.uniform(-1.0,1.0),gr.uniform(.4,.85);q=hit(x*.9,z)[0]
            if q:ball(c('#ffeeb0'),lambda d:d*[.035]*1 if 0 else d*.035,nu=12,nv=8,parent=H,loc=q)
        e=empty((0,.55,.35),(0,0,R(-30)),1,H);torus(1.62,.085,c('#ffd257'),parent=e,rot=(R(90),0,0))
        for i in range(8):a=i*math.pi/4;(etoile(e,(1.62*math.sin(a),-.08,1.62*math.cos(a)),(0,0,0),.3 if i%2==0 else .2,'#fff3c8'))
        w=['#fbf6ff','#d8d6fa','#b9c8f5']
        for s in(-1,1):
            for i in range(6):
                L=1.75-.17*i;a=R(62-24*i);b=np.array((s*.3,.6,1.2));d=np.array((s*.55*math.cos(a),.85*math.cos(a),math.sin(a)));q=b+d*L;tube([tuple(b),tuple(b+d*L*.55+[0,0,.12]),tuple(q)],[.15,.25,.07],c(w[i%3]),parent=root)
        capn=c('#ffd257');torus(.62,.09,capn,parent=root,loc=(0,0,1.34),scale=(1,.95,1));etoile(root,(0,-.76,1.05),(R(-8),0,0),.24,'#ffd257');ceint(root,'#ffd257',.6,.74,1,.05)
        for i in range(9):t=i*.7;ball(c('#ffeeb0'),lambda d:d*.04,nu=12,nv=8,parent=root,loc=(.75*math.sin(t),-.68*math.cos(t),.75+.12*(i%3)))
    arm((-.6*fat,-.32,1.34),(-.8*fat,-.62,1.05),(-.3,-.98,.82),.21,ma);arm((.62*fat,-.2,1.3),(.82*fat,-.5,1.05),(.5,-.9,.85),.19,ma)
ALL='classique glouton chef sushi boba pasteque kungfu maitre lanterne dj pirate sorcier astro ninja samourai viking chevalier dragon cyborg gardien midas celeste'.split()
if __name__=='__main__':
    for k in (sys.argv[1].split(',') if len(sys.argv)>1 else ALL):
        try:panda(k);prend('p_'+k,.12,1.85,5.2,res=1.75,samples=40)
        except Exception as ex:
            import traceback;print('ERREUR',k);traceback.print_exc()
