# L'Arène joueur contre joueur, vue à 30 degrés comme la salle du Titan : piste coupée en deux camps, 6 cases par camp, tribune de pandas.
# python arene.py [essai] [fond|icones]   donne arene.png (1040 x 2500 unités du jeu, le point (0,0,0) au milieu) et les icônes des pouvoirs
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from titan import *
E='essai' in sys.argv;g=np.random.default_rng(5);QUOI=[a for a in sys.argv[1:] if a in('fond','icones')] or ['fond','icones']
BLEU,BLEUC,ROUGE,ROUGEC='#3f86a8','#6fb6d0','#b9523a','#e0805c'
COLS=(-2.9,0,2.9);LIGNES=dict(rouge=(11.6,6.8),bleu=(-2.2,-7.0));MI=2.3
def piste(w):
    hx,y0,y1=4.75,-9.7,14.2;cy=(y0+y1)/2;hy=(y1-y0)/2;n=4.2
    P=lambda t,k=0:((hx+k)*np.sign(math.cos(t))*abs(math.cos(t))**(2/n),cy+(hy+k)*np.sign(math.sin(t))*abs(math.sin(t))**(2/n))
    # Socle, puis deux moitiés de couleur
    def galette(k,z,h,c,lo=-99,hi=99):
        T=np.linspace(0,2*math.pi,160,endpoint=False);Q=[(x,min(hi,max(lo,y))) for x,y in(P(t,k) for t in T)]
        R_=8;V=[];m=cy if lo<-50 and hi>50 else ((max(lo,y0)+min(hi,y1))/2)
        for i in range(R_+1):
            q=i/R_
            for x,y in Q:V.append((x*q,m+(y-m)*q,z+.02*math.sin(x*q*2.1+y)*(q<.99)))
        for x,y in Q:V.append((x,y,z-h))
        N=len(Q);F=[(i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j) for i in range(R_+1) for j in range(N)]
        mesh(V,F,clay(c,grain=.7),parent=w,sharp=35)
    galette(.42,-.12,.6,'#7a4a2c');galette(.2,-.03,.4,'#e6bf7c')
    galette(-.12,.04,.3,'#d98a62',lo=MI+.14);galette(-.12,.04,.3,'#7fb3b8',hi=MI-.14)
    for a,b,c in((MI+.45,99,'#fff0c8'),(-99,MI-.45,'#fff0c8')):      # couture de chaque camp
        pts=[];
        for t in np.linspace(0,2*math.pi,700):
            x,y=P(t,-.42)
            if a<y<b:pts.append((x,y))
        d=0
        for i in range(1,len(pts)):
            l=math.dist(pts[i],pts[i-1]);d+=l
            if l<.5 and d>.52:
                d=0;q=Vector((pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],0)).normalized()*.15;x,y=pts[i];tube([(x-q.x,y-q.y,.07),(x+q.x,y+q.y,.07)],.045,clay(c),parent=w,smooth=False)
    # Ligne du milieu : un bambou couché et le médaillon
    for s in(-1,1):
        tube([(s*1.25,MI,.16),(s*4.65,MI,.16)],.16,clay('#7fb043'),parent=w,smooth=False)
        for x in(1.9,2.75,3.6,4.45):torus(.175,.045,clay('#c9dc74'),parent=w,loc=(s*x,MI,.16),rot=(0,R(90),0))
    lathe([(0,-.1),(1.22,-.1),(1.25,.1),(1.12,.17),(0,.17)],clay(OR),parent=w,loc=(0,MI,0),n=70);lathe([(0,.1),(1.0,.1),(1.0,.2),(0,.22)],clay('#f6ead0'),parent=w,loc=(0,MI,0),n=70)
    D=lambda x,y,a,b,c,h=.27:ball(clay(c),lambda d:d*[a,b,.1],parent=w,loc=(x,MI+y,h-.05),nu=40,nv=20)
    for s in(-1,1):D(s*.58,.62,.3,.34,'#3b3147',.3);D(s*.34,.02,.2,.3,'#3b3147')
    D(0,-.36,.13,.12,'#3b3147')
    # Les cases : trois devant, trois derrière
    for camp,c1,c2 in(('rouge',ROUGE,ROUGEC),('bleu',BLEU,BLEUC)):
        for y in LIGNES[camp]:
            for x in COLS:
                lathe([(0,0),(1.08,0),(1.1,.1),(1.0,.14),(0,.14)],clay(c1),parent=w,loc=(x,y,0),n=70);lathe([(0,.1),(.84,.1),(.84,.17),(0,.18)],clay(c2),parent=w,loc=(x,y,0),n=70)
    for i in range(46):                                                  # miettes, boutons, copeaux
        x,y=g.uniform(-4.2,4.2),g.uniform(-9,13.4)
        if min(abs(y-q) for L in LIGNES.values() for q in L)<1.5 or abs(y-MI)<1.5:continue
        ball(clay(('#fff0c8','#eab23f','#8fbf45','#d0382f')[int(g.integers(4))]),lambda d:d*g.uniform(.04,.09),parent=w,loc=(x,y,.08),nu=14,nv=8)
def spectateur(w,x,y,z,k,c,roux=False,dos=False):
    e=empty((x,y,z),(0,0,R(g.uniform(-16,16)+(180 if dos else 0))),k,w);B,N=('#fffaf0','#3b3147') if not roux else ('#d8672c','#5a2a1a')
    b=lambda c,s,l,r=(0,0,0):ball(clay(c),lambda d:d*s,parent=e,loc=l,rot=r,nu=36,nv=20)
    b(N,[.5,.42,.55],(0,0,.25));torus(.4,.13,clay(c),parent=e,loc=(0,-.02,.66));b(B,[.62,.54,.53],(0,0,1.14))
    for s in(-1,1):
        b(N if not roux else '#fff0dc',[.2,.13,.2],(s*.44,0,1.58));b(N if not roux else '#fff0dc',[.16,.08,.19],(s*.25,-.47,1.18),(0,R(-22*s),0));b('#ffffff',[.055,.04,.06],(s*.22,-.56,1.22))
        if roux:b('#1c1424',[.07,.05,.08],(s*.23,-.55,1.18))
    b('#1c1424',[.08,.05,.055],(0,-.55,1.0))
    if g.random()<.5:
        for s in(-1,1):tube([(s*.42,-.05,.45),(s*.72,-.1,.9),(s*.66,-.15,1.5)],[.15,.14,.16],clay(N),parent=e)
    elif g.random()<.6:
        s=g.choice([-1,1]);tube([(s*.42,-.05,.45),(s*.75,-.1,1.05)],.14,clay(N),parent=e);tube([(s*.75,-.14,.95),(s*.8,-.14,2.1)],.04,clay('#8a5a3a'),parent=e);solid(mesh([(s*.8,-.15,2.1),(s*.8,-.15,1.55),(s*1.5,-.2,1.85)],[(0,1,2)],clay(c),parent=e),.07,.02)
def tribune(w):
    CO=['#d0382f','#eab23f','#3f86c8','#5f9f3a','#7a5cc0','#e2893a']
    box(13,1.1,1.3,.12,clay('#8a5a3a'),parent=w,loc=(0,15.3,.3));
    for i in range(-6,7):box(.9,.12,.95,.08,clay(('#d9a45a','#c98f48')[i%2]),parent=w,loc=(i*.98,14.72,.35))
    tube([(-6,14.75,1.0),(6,14.75,1.0)],.15,clay('#7fb043'),parent=w,smooth=False)
    for r in range(4):
        y,z=16.2+r*1.35,.55+r*1.18;box(13,1.45,1.3,.1,clay(('#a86f42','#96603a')[r%2]),parent=w,loc=(0,y,z-.65))
        for i in range(-5,6):
            x=i*1.24+(r%2)*.62+g.uniform(-.1,.1)
            if abs(x)<1.3 and r==1 or abs(x)<1.3 and r==2:continue
            spectateur(w,x,y-.1,z,.86,CO[int(g.integers(6))],roux=g.random()<.16)
    # Loge du milieu : le gong doré
    box(3.0,1.6,2.2,.14,clay('#b02c36'),parent=w,loc=(0,16.9,1.7));
    for s in(-1,1):tube([(s*1.35,16.0,2.6),(s*1.35,16.0,5.7)],.15,clay('#8a2a32'),parent=w,smooth=False)
    tube([(-1.75,16.0,5.7),(0,16.0,5.85),(1.75,16.0,5.7)],.18,clay('#8a2a32'),parent=w)
    e=empty((0,15.95,4.15),(R(90),0,0),1,w);lathe([(0,-.1),(1.1,-.1),(1.2,.02),(1.1,.12),(.95,.06),(.4,.06),(.32,.2),(0,.24)],clay(OR),parent=e,n=80);torus(.72,.05,clay(ORS),parent=e,loc=(0,0,.08))
    for s in(-1,1):tube([(s*.6,15.95,5.0),(s*.6,15.95,5.7)],.04,clay('#f6ead0'),parent=w,smooth=False)
    # Mur de toile et étendards
    for i in range(-5,6):box(1.3,.3,9,.1,clay(('#4a8f88','#3f7f7a')[i%2]),parent=w,loc=(i*1.28,22.2,6.4))
    for x,c,c2 in((-3.6,'#b9422e','#ffd75e'),(3.6,'#2f6fa8','#ffe9b0')):
        solid(mesh([(x+(u-.5)*1.9,21.8-.12*math.sin(u*8+v*3),8.9-v*4.0-(.5*(1-abs(2*u-1)) if v==1 else 0)) for v in np.linspace(0,1,14) for u in np.linspace(0,1,14)],grid(14,14,False),clay(c),parent=w),.1,.02);lathe([(0,0),(.55,0),(.55,.1),(0,.12)],clay(c2),parent=w,loc=(x,21.6,7.4),rot=(R(90),0,0),n=50)
        tube([(x-1.2,21.7,8.95),(x+1.2,21.7,8.95)],.12,clay('#6e4429'),parent=w,smooth=False)
    # Guirlande de fanions et lanternes
    L=[(-5.6,15.2,6.9),(-2.8,15.0,6.0),(0,15.0,6.5),(2.8,15.0,6.0),(5.6,15.2,6.9)];tube(L,.05,clay('#6e4429'),parent=w);C=cr(L,4)
    for i,p in enumerate(C[1:-1]):solid(mesh([(p[0]-.3,p[1],p[2]),(p[0]+.3,p[1],p[2]),(p[0],p[1]-.05,p[2]-.62)],[(0,1,2)],clay(CO[i%6]),parent=w),.08,.02)
def bords(w):
    box(40,80,.3,.02,clay('#6f9a42'),parent=w,loc=(0,0,-.75))
    for s in(-1,1):
        for y in np.arange(-15,14.6,1.15):
            if abs(y-MI)<1.2:continue
            h=g.uniform(1.0,1.5);x=s*5.45;tube([(x,y,-.6),(x,y,h)],.17,clay('#7fb043'),parent=w,smooth=False);torus(.18,.045,clay('#c9dc74'),parent=w,loc=(x,y,h*.45));torus(.18,.045,clay('#c9dc74'),parent=w,loc=(x,y,h-.05))
        tube([(s*5.4,-15,.75),(s*5.4,MI-1.2,.75)],.09,clay('#8a5a3a'),parent=w,smooth=False);tube([(s*5.4,MI+1.2,.75),(s*5.4,14.5,.75)],.09,clay('#8a5a3a'),parent=w,smooth=False)
        for y,c,c2 in((9.2,'#c22f3a',OR),(-4.6,'#2c6fb0',OR)):
            tube([(s*5.0,y,-.3),(s*5.0,y,3.6)],.1,clay('#6e4429'),parent=w,smooth=False);ball(clay(OR),lambda d:d*.17,parent=w,loc=(s*5.0,y,3.65),nu=24,nv=14)
            solid(mesh([(s*5.0-s*u*1.15,y-.08-.1*math.sin(u*6),3.5-v*1.5-u*.25+(.25*u if v else 0)) for v in np.linspace(0,1,10) for u in np.linspace(0,1,10)],grid(10,10,False),clay(c),parent=w),.07,.02)
    # Devant : barrière et dos des spectateurs du premier rang, derrière les boutons du jeu
    for x in np.arange(-5.4,5.5,.62):h=g.uniform(.75,1.0);tube([(x,-11.3,-.6),(x,-11.3,h)],.17,clay(('#7fb043','#8fbf45')[int(g.integers(2))]),parent=w,smooth=False);torus(.18,.045,clay('#c9dc74'),parent=w,loc=(x,-11.3,h*.5))
    tube([(-6,-11.5,.45),(6,-11.5,.45)],.1,clay('#8a5a3a'),parent=w,smooth=False)
    CO=['#d0382f','#eab23f','#3f86c8','#5f9f3a','#7a5cc0','#e2893a']
    for r in range(5):
        for i in range(-4,5):spectateur(w,i*1.35+(r%2)*.67,-13.4-r*2.1,-.5,.95,CO[int(g.integers(6))],g.random()<.16,True)
if 'fond' in QUOI:
    reset();w=empty();bords(w);piste(w);tribune(w);print('ok',flush=True)
    W,H,PX=10.4,25,(45 if E else 100);p=30;s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=10 if E else 40;s.cycles.use_denoising=True;s.cycles.max_bounces=4;s.render.resolution_x=round(W*PX);s.render.resolution_y=round(H*PX);s.view_settings.view_transform='Standard';s.view_settings.look='None'
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;B=wd.node_tree.nodes['Background'];B.inputs[0].default_value=(*lin('#cfd6e6'),1);B.inputs[1].default_value=.55
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=H;cam.clip_end=300;o=bpy.data.objects.new('c',cam);s.collection.objects.link(o);a=R(p);o.location=(0,-60*math.cos(a),60*math.sin(a));o.rotation_euler=(math.pi/2-a,0,0);s.camera=o
    l=bpy.data.lights.new('s','SUN');l.energy=2.9;l.angle=R(14);l.color=lin('#ffe6c0');q=bpy.data.objects.new('s',l);s.collection.objects.link(q);q.rotation_euler=Vector((.4,.45,-1.0)).to_track_quat('-Z','Y').to_euler()
    s.render.image_settings.file_format='PNG';s.render.filepath=RAW+'arene.png';bpy.ops.render.render(write_still=True)
def bouclier(w):
    F=[(0,1.25),(.55,1.02),(1.05,.95),(1.05,.1),(.7,-.75),(0,-1.25),(-.7,-.75),(-1.05,.1),(-1.05,.95),(-.55,1.02)];plate(F,.12,.12,clay(OR),parent=w);plate([(x*.78,y*.78) for x,y in F],.12,.1,clay('#3f86c8'),parent=w,loc=(0,-.16,0))
    ball(clay('#fff6e4'),lambda d:d*[.34,.1,.3],parent=w,loc=(0,-.4,-.12),nu=40,nv=20)
    for x,z in((-.4,.22),(-.15,.42),(.15,.42),(.4,.22)):ball(clay('#fff6e4'),lambda d:d*[.13,.08,.16],parent=w,loc=(x,-.4,z),nu=24,nv=14)
def the(w):
    lathe([(0,-.9),(.55,-.9),(1.0,-.5),(1.08,0),(.9,.45),(.55,.62),(0,.64)],clay('#5fae6a'),parent=w,soft=False,n=70);lathe([(0,.6),(.58,.6),(.5,.78),(.1,.86),(0,.86)],clay('#4a8f55'),parent=w);ball(clay(OR),lambda d:d*.17,parent=w,loc=(0,0,.98))
    tube([(.9,0,-.25),(1.35,0,.05),(1.6,0,.55)],[.26,.18,.14],clay('#5fae6a'),parent=w);tube([(-.9,0,.35),(-1.5,0,.35),(-1.5,0,-.35),(-.95,0,-.5)],.13,clay(OR),parent=w)
    c=[(0,-.42),(-.42,-.02),(-.4,.26,1),(-.2,.34,1),(0,.18),(.2,.34,1),(.4,.26,1),(.42,-.02)];plate(c,.08,.08,clay('#e8485a'),parent=w,loc=(0,-1.08,-.1))
def bombe(w):
    ball(clay('#3b3147'),lambda d:d*1.02,parent=w,loc=(0,0,-.25));lathe([(0,0),(.36,0),(.36,.3),(0,.3)],clay('#6a5c80'),parent=w,loc=(.42,0,.55),rot=(0,R(32),0));tube([(.58,0,.85),(.8,0,1.15),(1.15,0,1.1)],.08,clay('#e6bf7c'),parent=w)
    for i in range(8):a=i*math.pi/4;tube([(1.2,0,1.12),(1.2+.42*math.cos(a)*(1 if i%2 else .65),-.05,1.12+.42*math.sin(a)*(1 if i%2 else .65))],[.1,.02],clay(('#ffc84a','#e8482a')[i%2]),parent=w,smooth=False)
    for s in(-1,1):ball(clay('#fff6e4'),lambda d:d*[.2,.08,.26],parent=w,loc=(s*.32,-.93,-.15),rot=(0,R(-18*s),0),nu=24,nv=14);ball(clay('#1c1424'),lambda d:d*[.09,.06,.12],parent=w,loc=(s*.28,-1.0,-.17),nu=20,nv=12)
def cache(w):
    """Cloche de vannerie : un panda adverse se cache dessous."""
    n=9
    for i in range(n):
        t=i/(n-1)*math.pi/2*.93;r=.98*math.cos(t)**.55;z=1.75*math.sin(t)+.08;torus(r,.115,clay(('#d9a45a','#c08a42')[i%2]),parent=w,loc=(0,0,z))
    lathe([(0,0),(.9,0),(.86,.9),(.5,1.55),(0,1.72)],clay('#8a5a2c'),parent=w,n=50)
    for i in range(12):
        a=i*math.pi/6;tube([(1.06*math.cos(a)*math.cos(t)**.55,1.06*math.sin(a)*math.cos(t)**.55,1.75*math.sin(t)+.1) for t in np.linspace(0,1.4,7)],.05,clay('#e8bd72'),parent=w)
    ball(clay('#c22f3a'),lambda d:d*[.2,.2,.18],parent=w,loc=(0,0,1.98));
    q=empty((0,-1.16,1.02),(R(-18),0,0),1,w);lathe([(0,0),(.56,0),(.52,.12),(0,.14)],clay('#c22f3a'),parent=q,rot=(R(90),0,0),n=50)
    tube([(-.2,-.2,.16),(-.1,-.2,.34),(.12,-.2,.34),(.2,-.2,.17),(.04,-.2,.02),(0,-.2,-.12)],.075,clay('#fff6e4'),parent=q);ball(clay('#fff6e4'),lambda d:d*.09,parent=q,loc=(0,-.2,-.31),nu=20,nv=12)
def gel(w):
    G1,G2='#8fd8f0','#e4f7ff'
    for i in range(6):
        a=i*math.pi/3+math.pi/6;P=lambda r,t=0:(r*math.cos(a)-t*math.sin(a),0,r*math.sin(a)+t*math.cos(a));tube([P(0),P(1.3)],.17,clay(G1),parent=w,smooth=False)
        for s in(-1,1):tube([P(.72),P(1.08,s*.36)],[.13,.1],clay(G2),parent=w,smooth=False)
        ball(clay(G2),lambda d:d*.2,parent=w,loc=P(1.32),nu=24,nv=14)
    ball(clay('#4fa8d8'),lambda d:d*[.42,.3,.42],parent=w,loc=(0,-.08,0),nu=40,nv=24);ball(clay('#ffffff'),lambda d:d*[.12,.08,.12],parent=w,loc=(-.12,-.36,.13),nu=20,nv=12)
def duel(w):
    """Deux pandas face à face, un bleu et un rouge, devant une étoile d'or."""
    plate([((1.45 if i%2 else .95)*math.cos(i*math.pi/8),(1.45 if i%2 else .95)*math.sin(i*math.pi/8)) for i in range(16)],.06,.08,clay(OR),parent=w,loc=(0,.5,.1))
    for s,c in((-1,'#3f86c8'),(1,'#d0382f')):
        e=empty((s*.68,-.1*s,-.12),(0,0,R(-28*s)),.98,w);b=lambda c,q,l,r=(0,0,0):ball(clay(c),lambda d:d*q,parent=e,loc=l,rot=r,nu=40,nv=24)
        b('#fffaf0',[.74,.62,.64],(0,0,0))
        for k in(-1,1):b('#3b3147',[.24,.15,.24],(k*.52,0,.52));b('#3b3147',[.19,.1,.22],(k*.28,-.54,.04),(0,R(-22*k),0));b('#ffffff',[.07,.05,.07],(k*.25,-.63,.08))
        b('#1c1424',[.1,.06,.07],(0,-.64,-.16));torus(.69,.11,clay(c),parent=e,loc=(0,0,.24),rot=(R(-8),0,0));tube([(s*.6,-.1,.25),(s*.98,-.1,.42)],[.12,.05],clay(c),parent=e);tube([(s*.6,-.1,.2),(s*.95,-.1,.08)],[.12,.05],clay(c),parent=e)
def medaille(w,n):
    C=[('#5f9f3a','#a9d46a'),('#4f8fc0','#dff1fb'),('#d9782a','#ffd08a'),('#d9a01f','#fff0b0'),('#c23a30','#ffb04a'),('#5f43a8','#c9a8ff')][n];K=10+2*n
    plate([((1.38+.16*(i%2)*(n>1))*math.cos(i*math.pi/K),(1.38+.16*(i%2)*(n>1))*math.sin(i*math.pi/K)) for i in range(2*K)],.08,.1,clay((ORS,'#a9b3c2',OR,OR,OR,OR)[n]),parent=w,smooth=n<2)
    lathe([(0,.1),(1.12,.1),(1.14,.2),(1.05,.26),(0,.28)],clay(C[0]),parent=w,rot=(R(90),0,0),n=80);torus(1.1,.07,clay(C[1]),parent=w,loc=(0,-.24,0),rot=(R(90),0,0))
    F=lambda pts,c,y=-.36:plate(pts,.05,.06,clay(c),parent=w,loc=(0,y,0));B=lambda q,l,c,r=0:ball(clay(c),lambda d:d*q,parent=w,loc=l,rot=(0,R(r),0),nu=36,nv=20)
    if n==0:
        for x,h in((-.32,.5),(.05,.78),(.4,.4)):
            tube([(x,-.36,-.75),(x,-.36,h)],.13,clay(C[1]),parent=w,smooth=False);[torus(.15,.035,clay('#3f7a2a'),parent=w,loc=(x,-.36,z)) for z in np.arange(-.45,h,.42)]
        for x,z,a in((-.12,.72,-60),(.3,.86,55),(.62,.5,60)):B([.1,.07,.28],(x,-.42,z),'#d6f0a0',a)
    elif n==1:
        B([.34,.16,.24],(.1,-.38,-.25),'#fffaf0',-15);tube([(-.15,-.4,-.2),(-.42,-.42,.15),(-.2,-.44,.45),(-.34,-.44,.7)],[.15,.11,.1,.13],clay('#fffaf0'),parent=w);tube([(-.4,-.46,.72),(-.78,-.46,.6)],[.07,.02],clay(OR),parent=w);B([.1,.06,.06],(-.3,-.52,.83),'#d0382f')
        for i in range(3):B([.36,.08,.09],(.5,-.4-.02*i,-.2+.17*i),('#3b3147','#fffaf0','#3b3147')[i],-18-16*i)
        for x in(.02,.2):tube([(x,-.38,-.45),(x,-.38,-.88)],.035,clay('#3b3147'),parent=w,smooth=False)
    elif n==2:
        B([.68,.3,.58],(0,-.34,-.04),'#f0913a');[B([.2,.12,.2],(s*.5,-.34,.5),'#f0913a') for s in(-1,1)];[B([.24,.14,.17],(s*.2,-.6,-.28),'#fffaf0') for s in(-1,1)];B([.1,.07,.07],(0,-.72,-.13),'#3b3147')
        for s in(-1,1):B([.08,.06,.11],(s*.25,-.62,.08),'#1c1424');[tube([(s*.68,-.46,.14-.2*i),(s*.42,-.58,.1-.2*i)],[.06,.02],clay('#3b3147'),parent=w) for i in range(2)]
        for x in(-.16,0,.16):tube([(x,-.52,.52),(x*.8,-.62,.26)],[.06,.02],clay('#3b3147'),parent=w)
    elif n==3:
        for i in range(13):a=i*2*math.pi/13;B([.2,.14,.32],(.64*math.sin(a),-.34,.64*math.cos(a)-.02),('#b8641a','#d98428')[i%2],math.degrees(a))
        B([.56,.3,.52],(0,-.44,-.02),'#ffd76a');[B([.2,.13,.15],(s*.17,-.7,-.24),'#fffaf0') for s in(-1,1)];B([.12,.08,.08],(0,-.8,-.1),'#7a3a1a');[B([.07,.06,.1],(s*.21,-.7,.1),'#1c1424') for s in(-1,1)]
    elif n==4:
        for s in(-1,1):
            for i in range(4):B([.12,.07,.5-.05*i],(s*(.34+.13*i),-.36-.02*i,.16-.1*i),('#ffd257','#ff9a3a','#ff7a2e','#ffb04a')[i],s*(24+22*i))
        for i in(-1,0,1):B([.1,.07,.34],(i*.2,-.36,-.68),'#ffd257',180-i*22)
        B([.26,.18,.42],(0,-.46,-.1),'#ff8a2e');B([.2,.17,.2],(0,-.54,.38),'#ffb04a');tube([(0,-.7,.36),(0,-.84,.28)],[.07,.02],clay('#fff0c8'),parent=w);[B([.045,.04,.06],(s*.09,-.7,.44),'#1c1424') for s in(-1,1)];[tube([(0,-.5,.55),(x,-.5,.84)],[.05,.03],clay('#ffe9a0'),parent=w) for x in(-.16,0,.16)]
    else:
        B([.5,.32,.42],(0,-.42,.08),'#35c9a0');B([.36,.26,.26],(0,-.66,-.3),'#5fe0bc');[B([.05,.05,.05],(s*.13,-.9,-.24),'#1c5a48') for s in(-1,1)]
        for s in(-1,1):B([.12,.08,.13],(s*.23,-.72,.18),'#fffaf0');B([.055,.05,.09],(s*.22,-.8,.17),'#1c1424');tube([(s*.28,-.4,.4),(s*.42,-.4,.72),(s*.78,-.4,.86)],[.11,.08,.03],clay('#ffe9a0'),parent=w);tube([(s*.3,-.8,-.3),(s*.66,-.8,-.5),(s*.86,-.8,-.2)],[.045,.04,.02],clay('#ffe9a0'),parent=w);B([.24,.09,.13],(s*.58,-.36,.1),'#ff9a3a',s*-20)
        for i in range(3):tube([(0,-.44-.1*i,.5-.02*i),(0,-.44-.12*i,.78-.1*i)],[.11,.03],clay('#ff9a3a'),parent=w)
if 'icones' in QUOI:
    reset();cache(empty());prend('ar_cache',0,1,3.4,units=100,res=1.2,samples=10 if E else 40,ground=True,pitch=24)
    for n,f in(('pvbouclier',bouclier),('pvsoin',the),('pvbombe',bombe),('pvgel',gel),('duel',duel),*((f'lig{i}',lambda w,i=i:medaille(w,i)) for i in range(6))):reset();f(empty());prend('i_'+n,0,0.05,3.6,units=17.8,res=4,samples=12 if E else 40,ground=False,pitch=8)
