# Le Titan des Guildes : géant de pierre en pâte, sculpté par morceaux. Le jeu les anime comme une marionnette, et les pièces d'armure tombent une à une.
# python titan.py [essai] [morceau,...]   donne tt_<morceau>.png/json, tous dans le même repère (100 unités du jeu = 1)
import sys,time,json;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from boss import *
import lib
P1,P2,P3='#8a97a8','#66718a','#444a66'          # pierre claire, moyenne, sombre
OR,ORS='#e8a838','#b9741f';JA,JAC='#35c9a0','#9ff5da';AM='#ff9a2e'
G={}
def part_(n,parent=None):
    e=empty(parent=ROOT);G[n]=e;return e
def roc(w,L,c=P1,vox=.085,poly=.05,disp=.3,sm=2):return blob(L,clay(c),w,vox,sm,poly,disp)
def rune(w,pts,r=.055,c=JA):tube(pts,[r]*len(pts),clay(c),parent=w,smooth=False);tube([(x,y-r*.75,z) for x,y,z in pts],[r*.4]*len(pts),clay(JAC),parent=w,smooth=False)
def surf(w,x,z,y0=-12):
    """Point de la surface du morceau, vu de face."""
    bpy.context.view_layer.update();best=None
    for o in w.children:
        if o.type!='MESH':continue
        m=o.matrix_local.inverted();ok,p,_,_=o.ray_cast(m@Vector((x,y0,z)),(m.to_3x3()@Vector((0,1,0))).normalized())
        if ok:
            p=o.matrix_local@p
            if best is None or p.y<best.y:best=p
    return best
def grave(w,L,r=.06,c=JA):
    """Rune posée sur la roche : une ligne qui suit la surface."""
    P=[]
    for (a,b) in zip(L,L[1:]):
        for t in np.linspace(0,1,5,endpoint=False):
            p=surf(w,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
            if p:P.append((p.x,p.y-.02,p.z))
    p=surf(w,*L[-1]);p and P.append((p.x,p.y-.02,p.z))
    if len(P)>1:rune(w,P,r,c)
def mousse(w,L,seed=1):
    g=np.random.default_rng(seed)
    for x,y,z,r in L:
        ball(clay(('#6f9a3a','#86b048')[int(g.integers(2))]),lambda d:np.c_[d[:,0]*r*1.4,d[:,1]*r,d[:,2]*r*.42]*(1+.12*np.sin(9*d[:,0]+7*d[:,1]))[:,None],parent=w,loc=(x,y,z),nu=40,nv=24)
        for k in range(3):a=g.uniform(-.7,.7);tube([(x+a*r,y-r*.7,z),(x+a*r*1.1,y-r*.95,z-r*.7),(x+a*r,y-r*.9,z-r*g.uniform(1.1,1.9))],[.07,.055,.02],clay('#6f9a3a'),parent=w)
def rivet(w,x,y,z,r=.09):ball(clay('#ffd873'),lambda d:d*r,parent=w,loc=(x,y,z),nu=20,nv=12)
def coque(w,L,vox=.06,c=OR,sm=8):return blob(L,clay(c),w,vox,sm)
# ── Morceaux ──
def halo(w):
    """Un soleil de pierre brisé, derrière la tête : huit sceaux de guildes y sont prisonniers."""
    e=empty((0,1.7,6.95),(R(90),0,0),1.18,w);cs=['#c22f3a','#1f7f56','#2c4fb0','#c77a10','#6a35b8','#17757e','#b83a78','#5b6690'];g=np.random.default_rng(5)
    for i in range(8):
        a0=i*math.pi/4+math.pi/8
        if i in(5,):continue
        q=.36 if i!=6 else .2;P=[((2.95+g.normal(0,.03))*math.cos(t),2.95*math.sin(t),0) for t in np.linspace(a0-q,a0+q,8)]
        tube(P,[.34,.42,.44,.43,.44,.43,.42,.3],clay((P2,P3)[i%2]),parent=e,smooth=False);tube([(x*1.0,y*1.0,.34) for x,y,_ in P],[.12]*8,clay(OR),parent=e,smooth=False)
        if i!=6:
            t=a0;x,y=2.95*math.cos(t),2.95*math.sin(t);s=empty((x,y,.4),(0,0,t-math.pi/2),1,e);lathe([(0,-.1),(.5,-.1),(.54,0),(.46,.12),(0,.14)],clay(OR),parent=s,n=40);lathe([(0,0),(.36,0),(.34,.2),(0,.22)],clay(cs[i]),parent=s,n=40)
        t=a0+math.pi/8
        if i not in(4,5):x,y=math.cos(t),math.sin(t);L=1.15 if i%2 else .75;tube([(x*3.2,y*3.2,0),(x*(3.3+L*.6),y*(3.3+L*.6),0),(x*(3.3+L),y*(3.3+L),0)],[.34,.22,.03],clay(ORS if i%2 else OR),parent=e,smooth=False)
def drapeau(w,a,b,c,c2,seed,l=1.5,h=1.7):
    """Étendard de guilde vaincue, planté dans son dos : tissu troué, bord déchiré."""
    g=np.random.default_rng(seed);a,b=np.array(a,float),np.array(b,float);tube([tuple(a),tuple((a+b)/2+[.04,0,0]),tuple(b)],[.1,.09,.08],clay('#6e4429'),parent=w);d=Vector(b-a).normalized();spike(w,tuple(b),tuple(b+np.array(d)*.55),.16,clay('#c9ced8'),4)
    N=26;V=[];s=1 if seed%2 else -1
    for j in range(N):
        v=j/(N-1)
        for i in range(N):
            u=i/(N-1);z=b[2]-.12-v*h*(1-.12*u);x=b[0]-d.x*v*h+s*u*l;y=b[1]+.16*math.sin(u*5+v*2+seed)*u-.05;V.append((x,y,z))
    dent=lambda u:.72+.22*abs(math.sin(u*7+seed))+.08*math.sin(u*23);tr=[(g.uniform(.3,.8),g.uniform(.25,.6),g.uniform(.07,.13)) for _ in range(3)]
    F=[]
    for f in grid(N,N,False):
        u=(f[0]%N+.5)/(N-1);v=(f[0]//N+.5)/(N-1)
        if v>dent(u) or u>.95-.12*abs(math.sin(v*9+seed)) or any(math.hypot(u-p,(v-q)*1.1)<r for p,q,r in tr):continue
        F.append(f)
    solid(mesh(V,F,clay(c),parent=w),.07,.02)
    for z in(.2,.62):tube([(b[0]-d.x*z*h+s*u*l*.86,b[1]+.16*math.sin(u*5+z*2+seed)*u-.12,b[2]-.12-z*h*(1-.12*u)) for u in np.linspace(.03,.86 if z<.5 else .5,7)],.05,clay(c2),parent=w)
def dos(w):
    drapeau(w,(-2.4,1.3,5.2),(-4.3,1.5,9.2),'#a8322f','#ffd75e',2,1.6,2.1);drapeau(w,(2.5,1.3,5.2),(4.3,1.5,8.9),'#2f5fb0','#ffe9b0',3,1.5,2.0);drapeau(w,(2.9,1.1,4.6),(5.1,1.1,6.9),'#3f8a5a','#ffd75e',5,1.1,1.4)
    for a,b in(((-2.6,1.2,4.8),(-4.6,1.0,7.0)),((1.2,1.4,5.5),(1.9,1.6,8.2))):tube([a,b],[.09,.07],clay('#5c3a24'),parent=w,smooth=False);spike(w,b,(b[0]*1.05,b[1],b[2]+.6),.17,clay('#c9ced8'),4)
def torse(w):
    roc(w,[((0,.3,4.6),(2.35,1.45,1.35)),((-1.5,.2,4.85),(1.45,1.3,1.1)),((1.5,.2,4.85),(1.45,1.3,1.1)),((0,.2,3.4),(2.15,1.3,1.2)),((0,.2,2.2),(1.85,1.25,1.2)),((0,.1,.7),(2.3,1.4,1.3))],P2)
    for s in(-1,1):roc(w,[((s*1.05,-.85,4.5),(1.15,.62,.9))],P1,.07,.07,.16);roc(w,[((s*.52,-1.02,3.15),(.56,.34,.4))],P1,.06,.1,.08);roc(w,[((s*.5,-1.02,2.42),(.52,.34,.38))],P1,.06,.1,.08);roc(w,[((s*1.4,-.75,3.15),(.42,.45,.42))],P2,.06,.12,.08);roc(w,[((s*1.35,-.75,2.4),(.4,.42,.38))],P2,.06,.12,.08)
    # Le cœur d'ambre, protégé par le plastron
    torus(.62,.2,clay(P3),parent=w,loc=(0,-1.32,4.2),rot=(R(90),0,0));lathe([(0,-.1),(.52,-.05),(.44,.3),(.0,.52)],clay(AM),n=7,smooth=False,parent=w,loc=(0,-1.25,4.2),rot=(R(90),0,0));lathe([(.0,.0),(.24,.02),(.18,.2),(0,.28)],clay('#ffe28a'),n=6,smooth=False,parent=w,loc=(0,-1.52,4.2),rot=(R(90),0,.3))
    for s in(-1,1):
        grave(w,[(s*.75,4.35),(s*1.1,4.75),(s*1.75,4.7),(s*2.0,5.1)]);grave(w,[(s*.6,3.75),(s*.95,3.5),(s*.9,2.9),(s*1.2,2.6)]);grave(w,[(s*1.2,4.3),(s*1.7,4.15)],.05)
    # Ceinture : dalles et gros anneau
    for i in range(7):a=(i-3)*.42;box(.84,.32,1.05-.08*abs(i-3),.08,clay((P3,'#5a6080')[i%2]),parent=w,loc=(2.25*math.sin(a),.25-1.85*math.cos(a),1.05),rot=(R(-6),0,a))
    torus(2.02,.23,clay(ORS),parent=w,loc=(0,.12,1.75),scale=(1,.8,1));lathe([(0,-.1),(.6,-.1),(.66,.05),(.5,.2),(0,.24)],clay(OR),parent=w,loc=(0,-1.45,1.7),rot=(R(90),0,0),n=48);lathe([(0,0),(.36,0),(.3,.25),(0,.3)],clay(JA),n=8,smooth=False,parent=w,loc=(0,-1.6,1.7),rot=(R(90),0,0))
    mousse(w,[(-1.9,-.4,5.75,.42),(1.55,-.5,5.8,.36),(-1.3,-1.0,1.95,.25)])
def tete(w,ouverte=False):
    j=.42 if ouverte else 0
    roc(w,[((0,-.35,6.75),(1.02,.95,.95)),((0,-.75,6.35),(.88,.72,.6)),((-.62,-.9,6.4),(.42,.4,.42)),((.62,-.9,6.4),(.42,.4,.42))],P1,.055,.3,.08)
    roc(w,[((0,-.85,5.72-j),(.86,.62,.36)),((0,-1.2,5.62-j),(.5,.36,.32))],P1,.05,.3,.06)           # mâchoire
    if ouverte:ball(clay('#3a1420'),lambda d:d*[.74,.4,.5],parent=w,loc=(0,-1.0,5.86));ball(clay(AM),lambda d:d*[.5,.3,.26],parent=w,loc=(0,-1.18,5.72))
    else:tube([(-.66,-1.36,5.98),(-.3,-1.52,5.92),(.3,-1.52,5.92),(.66,-1.36,5.98)],[.07,.09,.09,.07],clay('#2c2438'),parent=w)
    for s in(-1,1):
        spike(w,(s*.52,-1.42,5.78-j),(s*.6,-1.62,6.42-j*.6),.17,clay('#f2e2bd'),6);spike(w,(s*.24,-1.52,5.98),(s*.25,-1.6,5.7),.1,clay('#f2e2bd'),6)
        # Orbites sombres, yeux d'ambre, arcades en colère
        ball(clay('#2c2438'),lambda d:d*[.4,.2,.27],parent=w,loc=(s*.46,-1.2,6.7),rot=(0,R(s*14),0));ball(clay(AM),lambda d:d*[.25,.14,.14],parent=w,loc=(s*.45,-1.34,6.68),rot=(0,R(s*16),0));ball(clay('#fff0a8'),lambda d:d*[.1,.08,.09],parent=w,loc=(s*.42,-1.45,6.68),nu=20,nv=12)
        roc(w,[((s*.32,-1.36,6.93),(.26,.24,.17)),((s*.72,-1.22,7.13),(.34,.26,.18))],P2,.045,.35,.04)
        # Cornes de démon, torsadées
        A=cr([(s*.75,-.35,7.25),(s*1.6,-.35,7.45),(s*2.35,-.7,7.3),(s*2.75,-1.3,7.75),(s*2.55,-1.8,8.65)],8);tube([tuple(p) for p in A],list(np.linspace(.52,.03,len(A))),clay('#3f3550'),parent=w,smooth=False)
        for k in range(3,len(A)-6,4):
            d=Vector(A[k+1]-A[k]);o=torus(.5*(1-k/len(A))*1.02,.085,clay('#6a5a80'),parent=w,loc=tuple(A[k]));o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
        for k in(6,7):pass
    roc(w,[((0,-1.45,6.48),(.2,.24,.34))],P2,.045,.35,.03)
    # Barbe : colonnes de basalte étagées
    g=np.random.default_rng(3)
    for i in range(9):
        t=(i-4)/4;L=.98-.5*abs(t)+g.uniform(-.1,.12);x=t*.95;y=-1.5+.4*t*t;lathe([(.0,0),(.12,.02),(.2,.3),(.21,L),(0,L+.05)],clay((P3,P2,'#5a6080')[i%3]),n=6,smooth=False,parent=w,loc=(x,y-.12,5.62-j-L),rot=(R(7),R(-9*t),g.uniform(0,1)))
    for x,z in((-.46,5.3),(0,5.12),(.46,5.3)):torus(.25,.075,clay(OR),parent=w,loc=(x,-1.62,z-j),rot=(R(8),0,0))
def bras(w,s):
    """Épaule et bras, d'un bloc avec l'avant-bras séparé."""
    roc(w,[((s*2.95,.05,4.95),(1.3,1.2,1.15)),((s*3.35,-.1,4.2),(1.05,.98,.8)),((s*3.6,-.3,3.3),(.82,.82,.75))],P1)
    grave(w,[(s*2.7,4.5),(s*3.2,4.2),(s*3.1,3.7),(s*3.6,3.3)],.07);mousse(w,[(s*3.2,-.55,5.85,.45)],4+s)
def avant(w,s):
    roc(w,[((s*3.75,-.6,2.85),(.86,.86,.62)),((s*3.8,-.95,2.1),(1.14,1.08,.95)),((s*3.7,-1.2,1.35),(1.22,1.15,.8)),((s*3.6,-1.45,.75),(1.35,1.2,.72))],P1)
    g=np.random.default_rng(9+s)
    for i in range(4):x=s*3.6+(i-1.5)*.68;box(.62,.8,.72,.16,clay((P1,P2)[i%2]),parent=w,loc=(x,-2.3,1.12-.06*abs(i-1.5)),rot=(R(-14),R(g.uniform(-5,5)),R(g.uniform(-5,5))));box(.58,.62,.62,.15,clay((P2,P1)[i%2]),parent=w,loc=(x,-2.42,.42),rot=(R(12),R(g.uniform(-5,5)),0))
    roc(w,[((s*2.2,-1.85,.8),(.42,.62,.42))],P1,.055,.3,.05)
    grave(w,[(s*3.4,2.7),(s*3.9,2.35),(s*3.5,1.95),(s*3.95,1.55)],.075)
# ── Pièces d'armure : bronze doré, elles tombent quand la guilde a assez frappé ──
def casque(w):
    coque(w,[((0,-.42,7.25),(1.13,1.08,.72)),((0,-.95,7.32),(.8,.62,.42))]);tube([(-1.1,-.75,7.02),(-.5,-1.52,7.1),(0,-1.68,6.98),(.5,-1.52,7.1),(1.1,-.75,7.02)],[.13,.16,.18,.16,.13],clay(ORS),parent=w)
    plate([(-.16,.2),(0,-.62),(.16,.2),(.24,.6),(0,.86),(-.24,.6)],.06,.05,clay('#ffd873'),parent=w,loc=(0,-1.72,7.12),rot=(R(-12),0,0));lathe([(0,0),(.2,0),(.16,.16),(0,.2)],clay('#e2304a'),n=7,smooth=False,parent=w,loc=(0,-1.8,7.52),rot=(R(78),0,0))
    # Couronne : piliers d'un temple brisé
    for i in range(5):t=(i-2)*.5;h=(.95,.62,1.35,.8,.55)[i];x,y=1.02*math.sin(t),-.35-.92*math.cos(t);lathe([(.24,0),(.24,.1),(.17,.14),(.16,h),(.24,h+.04),(.24,h+.16),(0,h+.18)],clay(('#ffd873',OR)[i%2]),n=10,parent=w,loc=(x,y,7.62),rot=(R(10*math.cos(t)),R(-14*t),0))
    for s in(-1,1):rivet(w,s*.72,-1.4,7.18);rivet(w,s*.98,-1.02,7.12)
def plastron(w):
    coque(w,[((0,-.95,4.75),(1.55,.5,.62)),((-.85,-1.08,4.45),(.88,.5,.72)),((.85,-1.08,4.45),(.88,.5,.72)),((0,-1.2,3.85),(.78,.42,.72))],.055)
    tube([(-1.75,-.95,5.05),(-.9,-1.52,5.22),(0,-1.55,5.05),(.9,-1.52,5.22),(1.75,-.95,5.05)],[.12,.15,.16,.15,.12],clay('#ffd873'),parent=w);tube([(-1.6,-1.15,4.0),(-.8,-1.62,3.75),(0,-1.72,3.1),(.8,-1.62,3.75),(1.6,-1.15,4.0)],[.11,.14,.15,.14,.11],clay(ORS),parent=w)
    # Le masque du démon des guildes, gravé dessus
    e=empty((0,-1.72,4.3),(R(-4),0,0),1,w);lathe([(0,-.1),(.68,-.08),(.72,.06),(.56,.16),(0,.2)],clay(ORS),parent=e,rot=(R(90),0,0),n=60)
    for s in(-1,1):plate([(s*.08,.05),(s*.42,.22),(s*.4,.02),(s*.16,-.08)],.05,.03,clay('#2c2438'),parent=e,loc=(0,-.24,.04));tube([(s*.3,-.2,.4),(s*.55,-.24,.62),(s*.62,-.24,.92)],[.12,.1,.02],clay('#ffd873'),parent=e);spike(e,(s*.2,-.26,-.18),(s*.24,-.32,-.48),.08,clay('#f2e2bd'),6)
    tube([(-.38,-.24,-.2),(0,-.3,-.14),(.38,-.24,-.2)],.055,clay('#2c2438'),parent=e)
    for s in(-1,1):rivet(w,s*1.35,-1.42,4.9);rivet(w,s*1.3,-1.45,4.15)
def epaule(w,s):
    for i in range(3):coque(w,[((s*(3.05+.28*i),-.1-.05*i,5.35-.52*i),(1.32-.1*i,1.3-.08*i,.62-.03*i))],.06,(OR,'#d8952c',ORS)[i]);
    for i in range(3):
        c=(s*(3.05+.28*i),-.1,5.12-.52*i);tube([(c[0]+(1.36-.1*i)*math.sin(t),c[1]-(1.34-.08*i)*math.cos(t),c[2]) for t in np.linspace(-1.5,1.5,9)],.085,clay('#ffd873'),parent=w)
    for a,b,r in(((s*3.0,-.2,5.8),(s*3.35,-.4,7.1),.36),((s*3.75,-.2,5.6),(s*4.6,-.4,6.55),.3),((s*2.3,-.4,5.75),(s*2.25,-.7,6.55),.26)):spike(w,a,b,r,clay('#3f3550'),7);torus(r*1.02,.09,clay('#ffd873'),parent=w,loc=tuple(np.array(a)*.8+np.array(b)*.2),rot=(0,R(18 if s*(b[0]-a[0])>0 else 0)*s,0))
    lathe([(0,-.05),(.44,-.05),(.48,.06),(.36,.16),(0,.2)],clay(ORS),parent=w,loc=(s*3.2,-1.42,5.2),rot=(R(80),0,0),n=40);lathe([(0,0),(.27,0),(.22,.2),(0,.26)],clay('#e2304a' if s<0 else '#3f7fe0'),n=7,smooth=False,parent=w,loc=(s*3.2,-1.52,5.22),rot=(R(80),0,0))
def gantelet(w,s):
    coque(w,[((s*3.78,-.95,2.4),(1.24,1.16,.5)),((s*3.7,-1.05,1.85),(1.32,1.26,.45))],.06)
    # Seulement l'avant des anneaux : l'arrière se verrait par-dessus le bras
    for z,r,y in((2.82,1.02,-.75),(1.5,1.26,-1.1)):tube([(s*3.7+r*math.sin(t),y-r*math.cos(t),z-.28*math.cos(t)) for t in np.linspace(-1.6,1.6,11)],.15,clay('#ffd873'),parent=w)
    for k in(-1,0,1):spike(w,(s*3.7+k*.62,-1.85+.22*abs(k),2.1),(s*3.7+k*.95,-2.55+.25*abs(k),2.5),.22,clay('#3f3550'),6)
    lathe([(0,0),(.3,0),(.24,.2),(0,.26)],clay(JA),n=6,smooth=False,parent=w,loc=(s*3.7,-1.98,1.62),rot=(R(84),0,0));rivet(w,s*3.7-.6,-1.95,1.65);rivet(w,s*3.7+.6,-1.95,1.65)
CORPS={'halo':halo,'dos':dos,'torse':torse,'tete':tete,'cri':lambda w:tete(w,True),'brasg':lambda w:bras(w,-1),'brasd':lambda w:bras(w,1),'avantg':lambda w:avant(w,-1),'avantd':lambda w:avant(w,1)}
PIECES={'p_casque':casque,'p_plastron':plastron,'p_epauleg':lambda w:epaule(w,-1),'p_epauled':lambda w:epaule(w,1),'p_gantg':lambda w:gantelet(w,-1),'p_gantd':lambda w:gantelet(w,1)}
if __name__=='__main__':
    E='essai' in sys.argv;q=[a for a in sys.argv[1:] if a!='essai'];q=q[0].split(',') if q else None;reset();ROOT=empty();t=time.time()
    for d in(CORPS,PIECES):
        for n,f in d.items():w=part_(n);f(w)
    for n in('tete','cri','p_casque'):k=1.2;G[n].scale=(k,k,k);G[n].location=(0,-.35,-1.52)
    print('sculpté',round(time.time()-t),flush=True)
    def montre(vus,ombres,perce=()):
        for n,w in G.items():
            for o in w.children_recursive:
                if o.type in('MESH','CURVE'):o.visible_camera=n in vus or n in perce;o.is_holdout=n in perce;o.hide_render=n not in vus and n not in ombres;o.visible_shadow=o.visible_diffuse=True
    # Les braseros de la salle l'éclairent d'en bas, la nuit violette par derrière
    for x,y,z,e,c in((-6,-3.5,.5,420,'#ff7a2e'),(6,-3.5,.5,420,'#ff7a2e'),(-5,5,8,900,'#a58cff'),(5,5,8,900,'#ff9a6a')):L=bpy.data.lights.new('p','POINT');L.energy=e;L.color=lin(c);L.shadow_soft_size=.8;l=bpy.data.objects.new('p',L);bpy.context.scene.collection.objects.link(l);l.location=(x,y,z)
    C=dict(key=.74,units=82,pitch=14,res=.45 if E else 1.05,samples=14 if E else 48)
    T=[n for n in CORPS if n!='cri']
    if q==['tout']:montre(T+list(PIECES),[]);prend('tt_tout',0,5.6,12.4,13.4,ground=False,**C);sys.exit()
    if q==['mini']:montre(['cri' if n=='tete' else n for n in T if n!='halo']+[n for n in PIECES if n!='p_casque'],[]);C.update(pitch=3,units=100,res=1 if E else 3.6,samples=14 if E else 28);lib.RAW='/tmp/mini/';prend('titan',0,5.0,5.8,5.8,ground=False,**C);sys.exit()   # gros plan pour les miniatures
    if q==['nu']:montre(['cri' if n=='tete' else n for n in T],[]);prend('tt_nu',0,5.6,12.4,13.4,ground=False,**C);sys.exit()
    if q==['icones']:                                      # chaque pièce seule et entière : cadeaux et chute, sans l'ombre du corps
        for n in PIECES:
            avant_=set(bpy.data.objects);montre([n],[]);prend('tt_i'+n[1:],0,5.6,12.4,13.4,ground=False,**C)
            for o in set(bpy.data.objects)-avant_:bpy.data.objects.remove(o)
        sys.exit()
    for n in G:
        if q and n not in q:continue
        avant_=set(bpy.data.objects);c=n[-1];sous={'p_casque':['tete'],'p_plastron':['torse'],'p_epaule'+c:['bras'+c],'p_gant'+c:['avant'+c]}.get(n,[])
        # Le corps perce la pièce là où il passe devant ; le haut du bras ne fait pas d'ombre sur l'avant-bras, qui s'en détache.
        # Bras, dos et halo : éclairés seuls, sinon leur bout enfoui dans le corps ressort tout noir dès qu'ils bougent
        montre([n],[] if n[:4]=='bras' or 'epaule' in n or n in('halo','dos') else [m for m in T if m!=n and not(n=='cri' and m=='tete') and not('avant' in n+''.join(sous) and m=='bras'+c)],sous);prend('tt_'+n,0,5.6,12.4,13.4,ground=False,**C)
        for o in set(bpy.data.objects)-avant_:bpy.data.objects.remove(o)  # sinon les lampes de chaque prise s'additionnent
