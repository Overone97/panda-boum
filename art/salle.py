# La salle du Titan : sanctuaire des guildes en ruine. Une seule grande image, vue à 30 degrés, que le jeu pose derrière le combat.
# python salle.py [essai]   donne salle_brut.png, puis salle.png (1040 x 2500 unités du jeu, le pied du Titan est à y=1250)
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from titan import *
E='essai' in sys.argv;g=np.random.default_rng(12)
M1,M2,M3='#5a5478','#4a4466','#37314f'
def dalle(w,x,y,sx,sy,c,z=0,r=0):box(sx,sy,.5,.09,clay(c),parent=w,loc=(x,y,z-.25),rot=(R(g.uniform(-1.6,1.6)),R(g.uniform(-1.6,1.6)),r))
def etendard(w,x,y,z,l,h,c,c2,n,seed):
    """Grand étendard de guilde pendu à sa hampe, brûlé et déchiré en bas."""
    g=np.random.default_rng(seed);tube([(x-l*.62,y,z+.1*g.uniform(-1,1)),(x+l*.62,y,z)],.13,clay('#6e4429'),parent=w,smooth=False)
    for s in(-1,1):ball(clay(OR),lambda d:d*.22,parent=w,loc=(x+s*l*.64,y,z),nu=24,nv=14);tube([(x+s*l*.5,y,z),(x+s*l*.35,y+.15,z+1.6)],.05,clay('#8a7a5c'),parent=w)
    N,Q=44,70;V=[];X=lambda u,v:x+(u-.5)*l*(1-.05*v);Y=lambda u,v:y-.12-.2*math.sin(u*9+seed)*(.3+v)-.12*math.sin(v*5+u*3)
    for j in range(Q):
        for i in range(N):u,v=i/(N-1),j/(Q-1);V.append((X(u,v),Y(u,v),z-v*h))
    k=g.uniform(.5,.72);dent=lambda u:k+.2*math.sin(u*4+seed)+.1*abs(math.sin(u*13+seed))+.05*math.sin(u*31);tr=[(g.uniform(.12,.88),g.uniform(.5,.85)*k,g.uniform(.04,.1)) for _ in range(5)];F=[];B=[]
    for f in grid(N,Q,False):
        u=(f[0]%N+.5)/(N-1);v=(f[0]//N+.5)/(Q-1);D=min([dent(u)-v]+[math.hypot(u-p,(v-q)*h/l)-r*(1+.35*math.sin(9*math.atan2(v-q,u-p))) for p,q,r in tr]+[u-.03*abs(math.sin(v*20)),1-u-.03*abs(math.sin(v*17+2))])
        if D>0:(B if D<.035 and v>.2 else F).append(f)
    solid(mesh(V,F,clay(c),parent=w),.1,.02);B and solid(mesh(V,B,clay('#2a1c26'),parent=w),.12,.03)
    for u in(.09,.91):
        P=[(X(u,v),Y(u,v)-.09,z-v*h) for v in np.linspace(.02,max(.1,dent(u)-.08),14)];tube(P,.075,clay(c2),parent=w)
    # Emblème cousu : médaillon et symbole simple
    v0=.3;e=empty((x,Y(.5,v0)-.14,z-v0*h),(0,0,0),l*.27,w);torus(1,.1,clay(c2),parent=e,rot=(R(90),0,0))
    if n==0:
        for s in(-1,1):tube([(-.6*s,-.05,-.55),(.6*s,-.05,.6)],[.1,.06],clay(c2),parent=e,smooth=False);tube([(-.62*s,-.08,-.2),(-.25*s,-.08,-.5)],.07,clay(c2),parent=e)
    elif n==1:plate([(.95*.75*math.sin(t*math.pi/5)*(1 if t%2==0 else .45),.75*math.cos(t*math.pi/5)*(1 if t%2==0 else .45)) for t in range(10)],.05,.05,clay(c2),parent=e)
    elif n==2:
        for a in(-40,0,40):ball(clay(c2),lambda d:np.c_[d[:,0]*.17*(1-.5*d[:,2]),d[:,1]*.07,d[:,2]*.45],parent=e,loc=(.42*math.sin(R(a)),0,.42*math.cos(R(a))-.25),rot=(0,R(a),0),nu=30,nv=20)
        tube([(0,-.03,-.2),(0,-.03,-.7)],.07,clay(c2),parent=e)
    elif n==3:
        ball(clay(c2),lambda d:d*[.5,.09,.46],parent=e)
        for s in(-1,1):ball(clay(c2),lambda d:d*[.2,.08,.2],parent=e,loc=(s*.42,0,.42),nu=24,nv=14);ball(clay('#2a1c26'),lambda d:d*[.13,.06,.16],parent=e,loc=(s*.19,-.07,.06),rot=(0,R(-20*s),0),nu=24,nv=14)
    else:plate([(-.6,.2),(-.3,.0),(0,.55),(.3,0),(.6,.2),(.45,-.45),(-.45,-.45)],.05,.05,clay(c2),parent=e)
def colonne2(w,x,y,h,r=.85,casse=False,seed=0):
    box(r*2.9,r*2.7,.7,.12,clay(M3),parent=w,loc=(x,y,.35));box(r*2.5,r*2.4,.4,.1,clay(ORS),parent=w,loc=(x,y,.85));q=np.random.default_rng(seed)
    fl=lambda t:1+.055*math.cos(10*t);n=max(2,int(h/2.1))
    for i in range(n):
        a,b=1.05+(h-1.05)*i/n,1.05+(h-1.05)*(i+1)/n-.08;dx,dy=(q.normal(0,.05),q.normal(0,.05));L=[(r*.97,a),(r,a+.1),(r*.98,b-.1),(r*.94,b)]
        if casse and i==n-1:L=[(r*.97,a),(r,a+.1),(r*.96,(a+b)/2)];roc(w,[((x+dx,y,(a+b)/2),(r*.95,r*.95,.6)),((x+.35*r,y,(a+b)/2+.4),(r*.5,r*.55,.6))],M1,.09,.05,.3)
        lathe(L+[(0,L[-1][1])],clay((M1,'#635c84')[i%2]),n=80,rfun=fl,parent=w,loc=(x+dx,y+dy,0))
    if not casse:torus(r*1.1,.18,clay(OR),parent=w,loc=(x,y,h));box(r*2.9,r*2.7,.8,.12,clay(M2),parent=w,loc=(x,y,h+.55))
    z=h*.42;torus(r*1.05,.12,clay(OR),parent=w,loc=(x,y,z));torus(r*1.05,.12,clay(OR),parent=w,loc=(x,y,z+.9))
    lathe([(0,0),(.36,0),(.3,.2),(0,.26)],clay(JA),n=6,smooth=False,parent=w,loc=(x,y-r*1.02,z+.45),rot=(R(90),0,0))
def brasero(w,x,y,k=1):
    e=empty((x,y,0),(0,0,0),k,w)
    for i in range(3):t=i*2.09+.5;tube([(.6*math.cos(t),.6*math.sin(t),0),(.2*math.cos(t),.2*math.sin(t),.9),(.55*math.cos(t),.55*math.sin(t),1.7)],.11,clay('#3a3040'),parent=e)
    lathe([(.0,1.25),(.5,1.3),(.95,1.75),(1.0,2.0),(.85,1.98),(.6,1.75),(0,1.7)],clay(ORS),parent=e,n=50)
    q=np.random.default_rng(int(x*7+y*3)&255)
    for i in range(15):
        c=('#e8482a','#ff8a2e','#ffc84a')[min(2,i//5)];a,b=q.uniform(-.55,.55)*(1-.4*(i//5)/2),-.1-.25*(i//5);h=q.uniform(.8,1.7)*(1-.25*(i//5));tube([(a,b,1.8),(a*1.15+.1,b,1.8+h*.45),(a*.6-.06,b,1.8+h)],[.24,.2,.02],clay(c),parent=e)
def lance(w,x,y,a,c,c2,seed,h=3.6):
    e=empty((x,y,0),(R(-8),R(a),0),1,w);drapeau(e,(0,0,0),(0,0,h),c,c2,seed,1.7,1.9);ball(clay(M3),lambda d:d*[.4,.35,.25],parent=e,loc=(0,-.1,.05))
def boucliers(w,x,y,c,c2,a):
    e=empty((x,y,.75),(R(-24),0,R(a)),1,w);lathe([(0,.18),(.45,.16),(.92,.02),(.98,-.06),(.9,-.1)],clay(c),parent=e,rot=(R(90),0,0),n=60);torus(.95,.1,clay(c2),parent=e,rot=(R(90),0,0));lathe([(0,.34),(.25,.26),(.3,.12)],clay(c2),parent=e,rot=(R(90),0,0),n=40)
def salle(w):
    # Sol : dalles, grand sceau d'or fendu au centre
    cy=-7.5;box(16,46,.3,.02,clay('#1c1630'),parent=w,loc=(0,-14,-.62))
    av=empty(parent=w);w['av']=1;global AV;AV=av
    for j in range(23):
        y=4.5-j*1.62
        for i in range(-6,7):
            x=i*1.95+(j%2)*.97;d=math.hypot(x,(y-cy));
            if math.hypot(x,y)<2.6 and y>-2:continue
            dalle(w,x+g.normal(0,.03),y,1.84,1.52,(M1,'#544e70','#625b80','#4d4868')[int(g.integers(4))] if d>4.8 else ('#6d6488','#776e92','#655d80')[int(g.integers(3))],g.uniform(-.05,.05)-(.22 if g.random()<.07 else 0),R(g.uniform(-1.5,1.5)))
    for r_,k in((4.7,.13),(4.15,.07),(2.0,.1)):
        for q in range(9):
            a=q*.698+.08;a1=a+.6*g.uniform(.75,1);tube([(r_*math.cos(t),cy+r_*math.sin(t),.04) for t in np.linspace(a,a1,10)],k,clay(OR if g.random()<.75 else ORS),parent=w,smooth=False)
    for i in range(8):
        a=i*math.pi/4+.39;x,y=3.1*math.cos(a),cy+3.1*math.sin(a);lathe([(0,-.1),(.62,-.1),(.62,.05),(0,.07)],clay(ORS),parent=w,loc=(x,y,0),n=40);lathe([(0,-.1),(.45,-.1),(.45,.11),(0,.13)],clay(['#8a2a32','#1f6a4c','#2c4590','#a8681c','#5a3292','#1a626a','#8f3264','#4a5278'][i]),parent=w,loc=(x,y,0),n=40)
    # Fissures qui partent du Titan
    for a0 in(-2.45,-1.95,-1.57,-1.15,-.7):
        x,y,a=2.7*math.cos(a0),2.0*math.sin(a0)-1.2,a0;P=[(x,y,.03)]
        for i in range(9):a=a0+(.55 if i%2 else -.55)*g.uniform(.5,1);x+=.75*math.cos(a);y+=.75*math.sin(a);P.append((x,y,.03))
        tube(P,[.2*(1-i/10) for i in range(10)],clay('#241c34'),parent=w,smooth=False);tube([(p[0],p[1],p[2]+.05) for p in P[:6]],[.08*(1-i/6.5) for i in range(6)],clay('#ff9a2e'),parent=w,smooth=False)
    # Mur du fond : grandes pierres, arche ouverte sur le ciel
    for j in range(13):
        for i in range(-5,6):
            x=i*2.5+(j%2)*1.25;z=.9+j*1.55;haut=11+5.2*abs(math.sin(x*.55+1))+1.3*math.cos(x*1.7)
            if (x/4.6)**2+((z-4)/8.6)**2<1 or z>haut+4.5:continue
            box(2.4,1.2,1.46,.13,clay((M2,'#524b70','#413b5c')[int(g.integers(3))]),parent=w,loc=(x+g.normal(0,.04),6.4+g.normal(0,.1),z),rot=(0,R(g.normal(0,.9)),0))
    for k in range(17):
        t=math.pi*(k/16);x,z=4.75*math.cos(t),4.2+8.7*math.sin(t)
        if k in(9,10):continue
        box(1.35,1.5,1.55,.14,clay(('#7a7198','#6c638a')[k%2]),parent=w,loc=(x,5.9,z),rot=(0,-t+math.pi/2 if 0 else math.pi/2-t,0))
        if k%4==0:lathe([(0,0),(.4,0),(.34,.2),(0,.26)],clay((JA,OR)[k//4%2]),n=8,smooth=False,parent=w,loc=(x,5.1,z),rot=(R(90),0,0))
    # Colonnes, les plus proches encadrent l'écran
    for x,y,h,c in((-5.15,3.0,13.5,0),(5.15,3.0,7.6,1),(-5.5,-3.8,5.4,1),(5.5,-3.8,12.6,0)):colonne2(w,x,y,h,.78,c,int(x*3+y)&63)
    for i in range(3):e=empty((4.3-1.5*i*.1,-1.6-1.75*i*0,.0));
    # Fût de colonne tombé
    for i,(x,y,a) in enumerate(((-4.9,-8.2,12),(5.1,-10.8,-24))):lathe([(.84,-.9),(.88,-.8),(.88,.8),(.82,.9),(0,.9)],clay(M1),n=70,rfun=lambda t:1+.055*math.cos(10*t),parent=w,loc=(x,y,.82),rot=(R(90),0,R(90+a)));torus(.9,.12,clay(OR),parent=w,loc=(x+.55*(1 if i else -1),y,.82),rot=(R(90),0,R(90+a)))
    # Étendards géants
    for a in(((-3.75,3.6,9.1),2.3,8.2,'#b02c36','#ffd75e',3,2),((3.75,3.6,9.3),2.3,7.6,'#2c55b0','#ffe9b0',0,5),((-1.75,5.2,8.75),1.6,4.6,'#1f7a56','#ffd75e',2,7),((1.8,5.2,8.6),1.6,5.2,'#7440b8','#ffd75e',1,4)):etendard(w,*a[0],*a[1:])
    # Braseros, lances plantées, boucliers abandonnés, gravats
    for x,y,k in((-4.6,-1.4,1.15),(4.6,-1.4,1.15),(-5.0,-12.6,1.1),(5.0,-14.2,1.1)):brasero(w,x,y,k)
    lance(w,-3.9,-4.6,-14,'#3f8a5a','#ffd75e',2,3.4);lance(w,4.1,-6.3,12,'#a8322f','#ffe9b0',3,3.6);lance(w,-4.4,-10.6,-9,'#2f5fb0','#ffd75e',4,3.2);lance(w,3.6,-3.9,20,'#c77a10','#fff0c8',5,2.6)
    boucliers(w,-3.5,-6.2,'#c22f3a',OR,25);boucliers(w,4.4,-8.4,'#2c4fb0','#c9ced8',-30);boucliers(w,-4.7,-14.8,'#1f7f56',OR,30)
    for i in range(70):
        a=i*.349/2+.05 if i<36 else 0;k=g.uniform(.15,.5);x,y=(2.9*math.cos(a)*g.uniform(.95,1.35),.2+2.0*math.sin(a)*g.uniform(.95,1.3)) if i<36 else (g.choice([-1,1])*g.uniform(3.6,6.2),g.uniform(-17,4));k*=1.5 if i<36 else 1
        roc(av if i<36 and y<-.6 else w,[((x,y,k*.45),(k*1.2,k,k*.85))],(P1,P2,M1,M2)[int(g.integers(4))],.06+.05*k,.08,.15*k)
    mousse(w,[(-5.6,2.6,1.2,.5),(5.8,-4.5,1.3,.5),(-4.9,-9.0,1.65,.45),(-5.0,-3.4,.9,.3)])
    for x,y in((-5.2,-6.0),(5.4,-12.4),(-5.5,-16.5)):
        for i in range(3):h=g.uniform(1.6,3.2);a=x+(i-1)*.35;tube([(a,y,0),(a+.05,y,h*.5),(a+(i-1)*.15,y,h)],[.13,.12,.1],clay('#5f9f38'),parent=w);[torus(.13,.04,clay('#b9cf5c'),parent=w,loc=(a+(i-1)*.15*z/h,y,z)) for z in np.arange(.5,h,.55)];[ball(clay('#7cba44'),lambda d:np.c_[d[:,0]*.13,d[:,1]*.04,d[:,2]*.36],parent=w,loc=(a+(i-1)*.15+.2*s,y-.05,h+.1),rot=(0,R(55*s),0),nu=24,nv=14) for s in(-1,1)]
if __name__=='__main__':
    reset();w=empty();salle(w);print('ok',flush=True)
    W,H,PX=10.4,25,(45 if E else 100);p=30;s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=10 if E else 40;s.cycles.use_denoising=True;s.cycles.max_bounces=4;s.render.film_transparent=True;s.render.resolution_x=round(W*PX);s.render.resolution_y=round(H*PX);s.view_settings.view_transform='Standard';s.view_settings.look='None'
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;B=wd.node_tree.nodes['Background'];B.inputs[0].default_value=(*lin('#8f93d6'),1);B.inputs[1].default_value=.42
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=H;cam.clip_end=300;o=bpy.data.objects.new('c',cam);s.collection.objects.link(o)
    # Le pied du Titan (0,0,0) tombe à 1250 unités du haut : centre de l'image
    a=R(p);d=0;o.location=(0,-60*math.cos(a)+d*math.sin(a),60*math.sin(a)+d*math.cos(a));o.rotation_euler=(math.pi/2-a,0,0);s.camera=o
    l=bpy.data.lights.new('s','SUN');l.energy=2.3;l.angle=R(12);l.color=lin('#ffe2b8');q=bpy.data.objects.new('s',l);s.collection.objects.link(q);q.rotation_euler=Vector((.45,.5,-1.0)).to_track_quat('-Z','Y').to_euler()
    for x,y,z,e,c in((-4.6,-1.9,3.6,260,'#ff8a3a'),(4.6,-1.9,3.6,260,'#ff8a3a'),(-5,-13.1,3.4,220,'#ff8a3a'),(5,-14.7,3.4,220,'#ff8a3a'),(0,2.5,4,500,'#ffb45a')):
        L=bpy.data.lights.new('p','POINT');L.energy=e;L.color=lin(c);L.shadow_soft_size=.6;q=bpy.data.objects.new('p',L);s.collection.objects.link(q);q.location=(x,y,z)
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';
    A=set(AV.children_recursive)
    for n,av in(('salle_brut',0),('salle_av',1)):
        for o in s.objects:
            if o.type in('MESH','CURVE'):o.visible_camera=(o in A)==bool(av)
        s.render.filepath=RAW+n+'.png';bpy.ops.render.render(write_still=True)
