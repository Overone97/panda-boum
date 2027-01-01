# Le Duel de châteaux : le terrain des deux camps, coupé par la rivière, et les châteaux des ligues. Mêmes mesures que src/js/47c-arene-jeu.js
# python chateaux.py [essai] [terrain|ligue0..5]   terrain : 1040 x 2000 unités du jeu, le coin du haut à (-4, -350)
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from titan import *
E='essai' in sys.argv;g=np.random.default_rng(11)
X=lambda x:(x-516)/100
Y=lambda y:(650-y)/50                        # vue à 30 degrés : 50 unités d'écran par unité de sol
FR=600;MOI=[(85,655),(120,700),(950,700),(950,1300),(300,1300)];CX=(300,462,624,786);CY=(880,1040,1200)
LUI=lambda x,y:(927-.8*x,FR-(y-FR)*.62)
def arrondi(P,r=70):
    """Une ligne brisée dont les coins sont ronds."""
    Q=[P[0]]
    for a,b,c_ in zip(P,P[1:],P[2:]):
        b=np.array(b,float);u=np.array(a)-b;v=np.array(c_)-b;lu,lv=np.linalg.norm(u),np.linalg.norm(v);k=min(r,lu/2,lv/2);p,q=b+u/lu*k,b+v/lv*k
        for t in np.linspace(0,1,9):Q.append(tuple((1-t)**2*p+2*t*(1-t)*b+t*t*q))
    return Q+[P[-1]]
def ruban(P,l,z,h,col,w,f=1):
    """Un chemin plat posé au sol : l, sa largeur à l'écran."""
    V=[];N=len(P)
    for i,(x,y) in enumerate(P):
        a=np.array(P[max(0,i-1)]);b=np.array(P[min(N-1,i+1)]);d=(b-a)/np.linalg.norm(b-a);n=np.array([-d[1],d[0]]);n=n*l/2*(1+.03*math.sin(i*1.7))
        # la largeur se tasse avec la vue
        for s,zz in((-1,z-h),(-1,z),(0,z+.02),(1,z),(1,z-h)):V.append((X(x+n[0]*s),Y(y+n[1]*s*.62),zz))
    F=[(i*5+j,i*5+j+1,i*5+j+6,i*5+j+5) for i in range(N-1) for j in range(4)]
    mesh(V,F,clay(col,grain=.6),parent=w,sharp=40)
def points(w,P,l,col,pas=38,z=.14):
    """La couture le long du chemin."""
    d=0
    for s in(-1,1):
        acc=0
        for a,b in zip(P,P[1:]):
            a,b=np.array(a),np.array(b);L=np.linalg.norm(b-a);u=(b-a)/L;n=np.array([-u[1],u[0]*.62])*l/2*s
            while acc<L:
                p=a+u*acc+n;q=p+u*17;tube([(X(p[0]),Y(p[1]),z),(X(q[0]),Y(q[1]),z)],.042,clay(col),parent=w,smooth=False);acc+=pas
            acc-=L
def touffe(w,x,y,k=1,c=None):
    for i in range(int(g.integers(3,6))):
        a,h=g.uniform(-.5,.5),g.uniform(.5,1.1)*k;tube([(X(x)+a*.3,Y(y),0),(X(x)+a*.5,Y(y)-.05,h*.6),(X(x)+a,Y(y)-.1,h)],[.09*k,.07*k,.02],clay(c or ('#5f9a35','#86bb48','#4f8a30')[i%3]),parent=w)
def bambou(w,x,y,h,c='#7fb043'):
    X0,Y0=X(x),Y(y);tube([(X0,Y0,-.1),(X0+.04,Y0,h)],.15,clay(c),parent=w,smooth=False)
    for z in np.arange(.5,h,.62):torus(.165,.04,clay('#c9dc74'),parent=w,loc=(X0,Y0,z))
    for i in range(5):
        a=g.uniform(-1,1);z=h-g.uniform(0,.9);ball(clay(('#8fc24a','#5f9f3a')[i%2]),lambda d:d*[.1,.06,.42],parent=w,loc=(X0+a*.42,Y0-.1,z+.1),rot=(0,R(70*a+20*np.sign(a)),0),nu=16,nv=10)
def caillou(w,x,y,k,c='#9aa3ae'):ball(clay(c),lambda d:d*[k*g.uniform(.9,1.3),k,k*.62],parent=w,loc=(X(x),Y(y),k*.2),rot=(0,0,g.uniform(0,3)),nu=20,nv=12)
def fleur(w,x,y,c):
    for i in range(5):a=i*1.257;ball(clay(c),lambda d:d*[.1,.07,.05],parent=w,loc=(X(x)+.12*math.cos(a),Y(y)+.12*math.sin(a),.12),rot=(0,0,a),nu=14,nv=8)
    ball(clay('#ffd257'),lambda d:d*.07,parent=w,loc=(X(x),Y(y),.16),nu=14,nv=8)
def terrier(w,x,y,c,k=1):
    """D'où sortent les ennemis : une gueule de pierre, du côté de la rivière."""
    e=empty((X(x),Y(y)+.15*k,0),(0,0,0),k,w)
    for i in range(9):
        a=math.pi*i/8;ball(clay(('#8b94a4','#737c90')[i%2]),lambda d:d*[.3,.34,.27],parent=e,loc=(.82*math.cos(a),0,.1+1.02*math.sin(a)),rot=(0,-a,0),nu=24,nv=14)
    ball(clay('#2a1c2c'),lambda d:d*[.72,.12,.95],parent=e,loc=(0,.12,.12),nu=30,nv=18)
    for s in(-1,1):tube([(s*.5,-.1,1.15),(s*.72,-.1,1.55),(s*.55,-.12,1.9)],[.15,.11,.03],clay(c),parent=e);ball(clay('#ffd257'),lambda d:d*[.1,.06,.12],parent=e,loc=(s*.3,-.22,1.15),nu=16,nv=10)
def camp(w,f,k,sol,sol2,ch,bord,pad,pad2,cou):
    P=arrondi([f(*p) for p in MOI],70*k)
    ruban(P,104*k,.07,.3,bord,w);ruban(P,84*k,.12,.3,ch,w);points(w,P,94*k,cou,38*k,.15)
    for x in CX:
        for y in CY:
            a,b=f(x,y);lathe([(0,0),(.66,0),(.68,.07),(.6,.12),(0,.12)],clay(pad),parent=w,loc=(X(a),Y(b),0),n=50).scale=(k,k,1);lathe([(0,.08),(.5,.08),(.5,.14),(0,.15)],clay(pad2),parent=w,loc=(X(a),Y(b),0),n=50).scale=(k,k,1)
    # Cour du château
    a,b=f(150,1330);lathe([(0,0),(1.5,0),(1.5,.06),(1.42,.1),(0,.1)],clay('#b9a58c'),parent=w,loc=(X(a),Y(b),0),n=60).scale=(k,k*1.15,1)
    for i in range(11):t=i*.571;caillou(w,a+148*k*math.cos(t),b+80*k*math.sin(t),.13*k,('#c9b79c','#a3917c')[i%2])
    terrier(w,*f(85,640),('#e0705a' if f is LUI else '#4fa5d8'),.8*(k if k==1 else .8))
def libre(x,y,m=0):
    if abs(y-FR)<62+m:return False
    for f,k in((lambda a,b:(a,b),1),(LUI,.7)):
        P=arrondi([f(*p) for p in MOI])
        for a,b in zip(P,P[1:]):
            a,b=np.array(a),np.array(b);t=np.clip(np.dot(np.array([x,y])-a,b-a)/np.dot(b-a,b-a),0,1);q=a+(b-a)*t
            if math.hypot(x-q[0],(y-q[1])*1.3)<74*k+m:return False
        for c in CX:
            for r in CY:
                u,v=f(c,r)
                if math.hypot(x-u,(y-v)*1.4)<80*k+m:return False
        u,v=f(150,1290)
        if math.hypot(x-u,y-v)<190*k+m:return False
    return True
def terrain(w):
    box(40,14.0+20,.3,.02,clay('#86b257',grain=.9),parent=w,loc=(0,Y(FR)-17,-.16));box(40,30,.3,.02,clay('#c99a5c',grain=.9),parent=w,loc=(0,Y(FR)+15,-.16))
    camp(w,lambda x,y:(x,y),1,0,0,'#ecd09a','#a9784a','#4f8f9c','#8ac6c9','#fff3d2');camp(w,LUI,.66,0,0,'#f0d3a8','#9a5a3c','#a64a38','#e08a68','#fff3d2')
    # La rivière : trois épaisseurs d'eau et des traits d'écume cousus
    L=lambda o:[(x,FR+o+9*math.sin(x*.012)) for x in range(-60,1101,20)]
    ruban(L(0),118,.03,.3,'#6b4a34',w);ruban(L(0),98,.05,.3,'#2f86b0',w);ruban(L(-3),66,.065,.3,'#4faed2',w)
    for i in range(34):
        x=g.uniform(0,1040);y=FR+g.uniform(-26,26)+9*math.sin(x*.012);n=g.uniform(18,46);tube([(X(x),Y(y),.1),(X(x+n/2),Y(y-3),.1),(X(x+n),Y(y),.1)],.035,clay('#e6fbff'),parent=w)
    for x in range(20,1040,74):
        for s in(-1,1):
            if g.random()<.75:caillou(w,x+g.uniform(-20,20),FR+s*58+9*math.sin(x*.012),g.uniform(.14,.27),('#9aa3ae','#b8b0a0','#7d8796')[int(g.integers(3))])
    for x,y in((300,612),(716,588),(905,610)):
        lathe([(0,0),(.34,0),(.36,.05),(0,.07)],clay('#5fa84a'),parent=w,loc=(X(x),Y(y),.07),n=40);fleur(w,x+6,y-3,'#ff9fc0')
    # Herbes, fleurs, cailloux, là où personne ne marche
    n=0
    while n<150:
        x,y=g.uniform(0,1036),g.uniform(-340,1640)
        if not libre(x,y,16) or not libre(x,y-22,4):continue
        n+=1;q=g.random();lui=y<FR
        if q<.5:touffe(w,x,y,.5 if lui else .7,None if not lui else ('#d9a443','#c27a35','#e0b85a')[int(g.integers(3))])
        elif q<.75:fleur(w,x,y,('#ffffff','#ff9fc0','#ffd257','#c9a8ff')[int(g.integers(4))])
        else:caillou(w,x,y,g.uniform(.08,.18))
    # Les bords : bambous serrés sur les côtés et au fond, lanternes
    for s,xs in((-1,(8,34)),(1,(1008,1032))):
        for y in range(-330,1650,46):
            if abs(y-FR)<80:continue
            for x in xs:
                if libre(x,y,-14) and not(y>FR and y<740 and s<0) and not(y<FR and y>500 and s>0):bambou(w,x+g.uniform(-9,9),y+g.uniform(-12,12),g.uniform(1.0,1.7)*(.75 if y<FR else 1),('#7fb043','#6a9f38','#98bf52')[int(g.integers(3))] if y>FR else ('#d9a443','#c98a3a','#b9b04a')[int(g.integers(3))])
    for r,y in enumerate((-60,-110,-165,-225,-290)):
        for x in range(0,1060,58):bambou(w,x+g.uniform(-16,16)+(r%2)*26,y+g.uniform(-12,12),g.uniform(1.3,2.2),('#b9b04a','#d9a443','#8fae45')[int(g.integers(3))])
    for x,y,c in((60,820,'#d0382f'),(1000,560,'#3f86c8'),(36,520,'#d0382f'),(1010,1420,'#3f86c8')):
        tube([(X(x),Y(y),0),(X(x),Y(y),1.5)],.07,clay('#6e4429'),parent=w,smooth=False);ball(clay(c),lambda d:d*[.26,.26,.3],parent=w,loc=(X(x),Y(y)-.05,1.45),nu=24,nv=14);ball(clay('#ffd257'),lambda d:d*[.16,.1,.18],parent=w,loc=(X(x),Y(y)-.26,1.45),nu=18,nv=10)
def rendre_terrain():
    reset();w=empty();terrain(w);print('modelé',flush=True)
    W,H,PX=10.4,20,(42 if E else 100);p=30;s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=8 if E else 36;s.cycles.use_denoising=True;s.cycles.max_bounces=4;s.render.resolution_x=round(W*PX);s.render.resolution_y=round(H*PX);s.view_settings.view_transform='Standard'
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;B=wd.node_tree.nodes['Background'];B.inputs[0].default_value=(*lin('#cfd6e6'),1);B.inputs[1].default_value=.5
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=H;cam.clip_end=300;o=bpy.data.objects.new('c',cam);s.collection.objects.link(o);a=R(p);o.location=(0,-60*math.cos(a),60*math.sin(a));o.rotation_euler=(math.pi/2-a,0,0);s.camera=o
    l=bpy.data.lights.new('s','SUN');l.energy=2.8;l.angle=R(14);l.color=lin('#ffe6c0');q=bpy.data.objects.new('s',l);s.collection.objects.link(q);q.rotation_euler=Vector((.4,.45,-1.0)).to_track_quat('-Z','Y').to_euler()
    s.render.image_settings.file_format='PNG';s.render.filepath=RAW+'chateaux.png';bpy.ops.render.render(write_still=True);print('terrain',flush=True)
# Un château par ligue : plus haut, plus riche, à ses couleurs. mur, ombre du mur, toit, bord du toit, drapeau
LIG=[('#c9b06a','#9c8246','#8fae45','#e8d48a','#6fae45'),('#dfe6ee','#a9b9cc','#4f8fc0','#eef8ff','#4f8fc0'),('#e9c79a','#b98a5a','#d9782a','#3b3147','#d9782a'),('#f0d48a','#c79a45','#c98a1a','#fff0b0','#b8641a'),('#e8b7a0','#b8705a','#c23a30','#ffc84a','#d0382f'),('#b7a8dc','#8571b8','#3a8f7a','#ffd257','#5f43a8')]
def chateau(n):
    M,MO,T,B,D=LIG[n];p,p2,t,b=clay(M),clay(MO),clay(T),clay(B);H=1+.1*n;w=empty()
    def creneaux(r,h,e,k=8):
        for i in range(k):a=i*2*math.pi/k+.2;box(.36*r,.2,.24,.05,p,parent=e,loc=(r*1.05*math.sin(a),-r*1.05*math.cos(a),h+.4),rot=(0,0,a))
    def tour(x,y,r,h,pointe=1):
        e=empty((x,y,0),parent=w);lathe([(r*1.1,0),(r,.25),(r*.94,h),(r*1.16,h+.08),(r*1.16,h+.3),(r*.9,h+.3),(r*.9,h+.1)],p,parent=e);creneaux(r,h,e)
        for a,z in((-.5,.5),(.45,.95),(-.2,1.35),(.6,.35),(.1,1.75)):
            if z<h-.25:box(.26,.08,.13,.03,p2,parent=e,loc=(r*1.0*math.sin(a),-r*1.0*math.cos(a),z),rot=(0,0,a))
        box(.18,.12,.38,.08,clay('#3a2f4a'),parent=e,loc=(0,-r*.98,h*.66))
        # Toit de pagode à deux étages, coins relevés
        for k,(R_,z) in enumerate(((1.5,h+.42),(1.05,h+.86))[:1+(n>0)]):
            lathe([(r*R_,z+.1),(r*R_*.92,z+.08),(r*R_*.55,z+.34),(r*R_*.3,z+.62)],t,soft=True,parent=e,rfun=lambda u:1+.07*math.cos(4*u));torus(r*R_*.97,.05,b,parent=e,loc=(0,0,z+.1))
        z=h+(1.45 if n else 1.02);lathe([(.14,z-.1),(.1,z+.1),(.02,z+.35*pointe)],b,parent=e);ball(b,lambda d:d*.11,parent=e,loc=(0,0,z+.1),nu=20,nv=12)
        return z+.3
    box(2.3,1.3,1.15*H,.08,p,parent=w,loc=(0,0,.57*H))
    for i in range(6):box(.26,.25,.28,.05,p,parent=w,loc=(-.9+i*.36,-.6,1.15*H+.1))
    for x,z in((-.7,.85),(.65,.95),(-.6,.3),(.72,.4)):box(.3,.08,.14,.03,p2,parent=w,loc=(x,-.68,z*H))
    h=2.2*H;box(1.25,1.0,h,.08,p,parent=w,loc=(0,.35,h/2));[box(.18,.1,.4,.08,clay('#3a2f4a'),parent=w,loc=(s*.28,-.16,h-.5)) for s in(-1,1)]
    for k,(a_,z) in enumerate(((1.06,h),(.74,h+.52),(.48,h+.98))[:1+min(2,(n+1)//2)]):
        lathe([(a_*1.05,z+.06),(a_,z),(a_*.55,z+.28),(a_*.34,z+.5)],t,soft=True,parent=w,loc=(0,.3,0),rfun=lambda u:1+.09*math.cos(4*u+math.pi));torus(a_*1.0,.055,b,parent=w,loc=(0,.3,z+.05));top=z+.5
    ball(b,lambda d:d*[.24,.24,.16],parent=w,loc=(0,.3,top),nu=24,nv=14)
    th=1.6*H
    for s in(-1,1):tour(s*1.3,-.15,.45,th)
    if n>=3:[tour(s*.78,.75,.3,th+.75*H) for s in(-1,1)]
    PO=lambda k,y,c:plate([(-.42*k,0),(-.42*k,.55*k,1),(0,.95*k,1),(.42*k,.55*k,1),(.42*k,0)],.05,.05,clay(c),parent=w,loc=(0,y,.02))
    PO(1.1,-.68,B);PO(.86,-.76,'#7a4a24')
    for x in(-.13,.13):tube([(x,-.88,.03),(x,-.88,.58)],.018,clay('#4f2f14'),parent=w,smooth=False)
    ball(b,lambda d:d*.05,parent=w,loc=(.2,-.9,.35))
    tube([(0,.3,top-.1),(0,.3,top+.95)],.05,clay('#7a4a24'),parent=w,smooth=False);plate([(0,0),(.35,.06,1),(.72,-.04,1),(1.0,.02),(.82,-.28),(1.0,-.58),(.72,-.64,1),(.35,-.54,1),(0,-.6)],.02,.03,clay(D),parent=w,loc=(.04,.28,top+.9));ball(clay('#fff6e4'),lambda d:d*[.17,.05,.15],parent=w,loc=(.42,.22,top+.6),nu=20,nv=12)
    for s in(-1,1):ball(clay('#2b2438'),lambda d:d*[.05,.03,.06],parent=w,loc=(.42+s*.07,.17,top+.61),nu=14,nv=8);ball(clay('#2b2438'),lambda d:d*[.07,.04,.07],parent=w,loc=(.42+s*.14,.25,top+.73),nu=14,nv=8)
    O=lambda q,l,c,r=0:ball(clay(c),lambda d:d*q,parent=w,loc=l,rot=(0,R(r),0),nu=26,nv=16)
    if n==0:
        for x in np.arange(-1.05,1.1,.3):tube([(x,-.72,0),(x,-.72,1.0+.12*math.sin(x*7))],.12,clay(('#8fbf45','#a9cf5a')[int(x*10)%2]),parent=w,smooth=False) if abs(x)>.5 else None
    if n==1:[O([.16,.07,.42],(s*(.62+.13*i),-.74,1.05-.1*i),('#ffffff','#dfeaf5','#3b3147')[i],s*(35+18*i)) for s in(-1,1) for i in range(3)]
    if n==2:[tube([(s*1.3-.34,-.58,z),(s*1.3-.05,-.64,z-.1),(s*1.3+.3,-.58,z+.04)],[.03,.075,.03],clay('#3b3147'),parent=w) for s in(-1,1) for z in(.55,.95,1.35)]
    if n>=3:
        for s in(-1,1):O([.13,.07,.13],(s*.5,-.74,.98),'#fff0b0');tube([(s*.95,-.78,1.2*H),(s*.95,-.8,.55)],.1,clay(D),parent=w,smooth=False);O([.16,.1,.1],(s*.95,-.8,.5),B)
    if n==3:
        for i in range(11):a=i*2*math.pi/11;O([.1,.06,.17],(.3*math.sin(a),-.74,1.28+.3*math.cos(a)),('#b8641a','#d98428')[i%2],math.degrees(a))
        O([.25,.12,.24],(0,-.8,1.28),'#ffd76a')
    if n==4:
        for s in(-1,1):
            for i in range(4):O([.09,.06,.36-.04*i],(s*(.2+.13*i),-.74,1.38-.06*i),('#ffd257','#ff9a3a','#ff7a2e','#ffb04a')[i],s*(20+22*i))
            for i in range(3):tube([(s*1.3+(i-1)*.14,-.1,th+1.75),(s*1.3+(i-1)*.2,-.1,th+2.1+.15*(i==1))],[.09,.02],clay(('#ffb04a','#ff5a2a','#ffb04a')[i]),parent=w)
    if n==5:
        for s in(-1,1):tube([(s*.3,-.5,1.5),(s*.62,-.6,1.85),(s*.52,-.6,2.25)],[.11,.08,.02],clay('#ffe9a0'),parent=w);O([.12,.08,.12],(s*.2,-.76,1.42),'#fffaf0');O([.05,.05,.08],(s*.2,-.84,1.42),'#1c1424')
        O([.42,.14,.3],(0,-.68,1.3),'#35c9a0');O([.28,.14,.16],(0,-.8,1.14),'#5fe0bc')
        C=[(1.0*math.cos(t)*1.55,-.45-.85*math.sin(t),.14) for t in np.linspace(-.1,3.3,14)];tube(C,[.05]+[.16]*11+[.1,.03],clay('#35c9a0'),parent=w)
def ticket(w):
    """Un billet d'entrée en pâte, avec une tête de panda."""
    e=empty((0,0,0),(0,R(-14),0),1,w);N=lambda s:[(s*1.45,-.78),(s*1.45,-.26),(s*1.24,-.16,1),(s*1.18,0,1),(s*1.24,.16,1),(s*1.45,.26),(s*1.45,.78)]
    P=N(1)+[q for q in N(-1)[::-1]];plate(P,.1,.1,clay('#c22f3a'),parent=e);plate([(x[0]*.86,x[1]*.78) for x in ((-1.45,-.78),(1.45,-.78),(1.45,.78),(-1.45,.78))],.06,.08,clay('#ffdf8a'),parent=e,loc=(0,-.12,0))
    b=lambda c,q,l,r=0:ball(clay(c),lambda d:d*q,parent=e,loc=l,rot=(0,R(r),0),nu=30,nv=18)
    for s in(-1,1):b('#3b3147',[.15,.08,.15],(s*.32,-.26,.34))
    b('#fffaf0',[.48,.16,.42],(0,-.26,-.02))
    for s in(-1,1):b('#3b3147',[.12,.06,.15],(s*.19,-.4,.02),-22*s);tube([(s*.82,-.24,-.4),(s*.82,-.24,.4)],.04,clay('#c22f3a'),parent=e,smooth=False)
    b('#1c1424',[.07,.05,.05],(0,-.44,-.14))
if 'ticket' in sys.argv:reset();ticket(empty());prend('i_ticket',0,0.05,3.4,units=18.5,res=4,samples=40,ground=False,pitch=8)
for a in sys.argv[1:]:
    if a[:5]=='ligue':
        reset();chateau(int(a[5:]));prend('ch_'+a[5:],0,3.0,4.9,h=7.4,units=72,pitch=22,res=1.5,samples=10 if E else 40,ground=True)
if 'terrain' in sys.argv:rendre_terrain()
