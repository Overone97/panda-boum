# Les mondes en pâte : bandes de terrain qui se répètent sans couture, clairières rondes, bambous.
# python monde.py bam|sol|rond [numéros de monde]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib
import lib
from lib import *
from mathutils import noise as MN
R=math.radians
VX,VY,PAS=.87,.49,1200                       # pente du jeu, période du motif en unités du couloir
LARG=VX*PAS/100;MONTE=VY*PAS/100             # la même chose en unités Blender (100 unités du jeu = 1)
S=math.sin(R(48));PENTE=VY/VX
O0,O1=-14.8,14.2                             # bande dessinée, au-dessus et au-dessous de l'axe
MONDES=[
 dict(n='foret',g=('#86a34d','#9db55c','#6f9045','#c4b36a'),f=('#55803f','#426b38'),t=('#6f9045','#ead2a0','#c98a52','#a8683c','#7d4a30'),bam=('#6fae3c','#5f9f38','#7cba44'),noeud='#b9cf5c',fe=('#4f9a3a','#86bf4a','#5fa83e'),fil='#d0382f',herbe=('#5f9438','#7fb043'),caillou=('#b9ac98','#d8c7a4','#958a80'),fleur=('#e9c94f','#d94f43','#f3e6c8')),
 dict(n='marche',g=('#6d62a6','#7f73ba','#5a5090','#8f7fb0'),f=('#3b3468','#2e2855'),t=('#5a5090','#e3c79c','#8a6aa8','#5f4a86','#3d3160'),bam=('#4f9a90','#45897f','#5fae9f'),noeud='#a5dcc8',fe=('#3f8f7f','#6fbfa4','#4fa58f'),fil='#eab23f',herbe=('#4f9a90','#8f7fd0'),caillou=('#8f86b8','#a79fd0','#5a5090'),fleur=('#f2a53a','#e2487f','#fff0d2')),
 dict(n='neige',g=('#dfe9f0','#eef4f6','#c9d9e6','#d5dfea'),f=('#8fb0c8','#7698b5'),t=('#eef4f6','#ffffff','#a9c4d8','#7f9fbc','#5d7d9c'),bam=('#6fb5b0','#62a5a2','#82c4bc'),noeud='#e6f6f4',fe=('#eef6f8','#a8d6d2','#d6ecec'),fil='#3f7fc0',herbe=('#a9c4d8','#bcd3e2'),caillou=('#a3b4c6','#c6d3df','#8598ae'),fleur=('#ffffff','#e4f0f6','#ffffff')),
 dict(n='temple',g=('#d9bd86','#e6cd9b','#c6a771','#b9b57a'),f=('#7f8f5c','#6a7a4e'),t=('#c6a771','#f3e2ba','#b99a6e','#8f7a5c','#6c5a48'),bam=('#d2a03c','#c08f33','#dfb350'),noeud='#f8e39a',fe=('#8fa648','#b5c462','#7c943e'),fil='#2f9a72',herbe=('#a5a85a','#8f9a4a'),caillou=('#b3a688','#cfc3a6','#93886e'),fleur=('#d94f43','#f3e6c8','#eab23f')),
 dict(n='volcan',g=('#8a4a48','#9c5a52','#73393e','#a86a4a'),f=('#4a2832','#3a2029'),t=('#73393e','#f0863a','#5c3038','#43242e','#2f1a24'),bam=('#5b4450','#4c3844','#6a505c'),noeud='#f0863a',fe=('#e8653a','#f2a04a','#c8472f'),fil='#f2b53a',herbe=('#5c2f36','#c8572f'),caillou=('#4a3340','#5f4450','#36242f'),fleur=('#f0863a','#f2b53a','#e8653a')),
 dict(n='mine',g=('#5f5a86','#706a9a','#4f4a74','#5a7a86'),f=('#36314f','#2b2742'),t=('#4f4a74','#8fd8b8','#57507a','#433d62','#2f2a48'),bam=('#45c496','#35ad82','#6fdcb4'),noeud='#dcfff0',fe=('#45c496','#8ff0cc','#35ad82'),fil='#4fcfa0',herbe=('#706a9a','#4f8f86'),caillou=('#7a74a4','#918bb8','#4a456c'),fleur=('#4fd8a4','#a5f2d4','#eab23f')),
 dict(n='pagode',g=('#c9905a','#d9a26a','#b57e4c','#d9a26a'),f=('#2d2140','#241a34'),t=('#c8323f','#f0b93c','#a82836','#7a1f2b','#4c141c'),bam=('#c8323f','#a82836','#d84a50'),noeud='#f0b93c',fe=('#f0b93c','#c8323f','#f0b93c'),fil='#f0b93c',herbe=('#b57e4c','#a06a3c'),caillou=('#c9905a','#a06a3c','#8a5a34'),fleur=('#f0b93c','#c8323f','#fff0d2')),
 # Mondes 6 à 8 (images 7 à 9, la mine et la Pagode gardent 5 et 6)
 dict(n='marais',g=('#4f7f78','#5f9284','#41696a','#8a7a9a'),f=('#3a3f5c','#2d3049'),t=('#41696a','#9fd0a0','#6a4a6c','#553a5c','#3d2a48'),bam=('#a56bb5','#935aa6','#b67cc4'),noeud='#f3d06a',fe=('#5fae7a','#8fd08a','#4f9a72'),fil='#f3b43f',herbe=('#5fa07c','#8a6aa8'),caillou=('#6f7f92','#8f9fae','#545f78'),fleur=('#f3d06a','#e86a9a','#d8f0c0')),
 dict(n='lagon',g=('#f0dcae','#f7e8c4','#e3c88f','#7fcfc8'),f=('#2f9aa8','#25859a'),t=('#e3c88f','#fff3d6','#f0a58a','#d9786c','#a84f5c'),bam=('#f0806a','#e06a5c','#f59a7c'),noeud='#ffe6b8',fe=('#2fa58f','#5fc8a4','#3fb59a'),fil='#1f7fb0',herbe=('#5fbfa8','#3fa58f'),caillou=('#e8b8a0','#fff0dc','#c8907c'),fleur=('#f0708a','#ffffff','#f5b53f')),
 dict(n='nuages',g=('#f3dbe8','#fbeaf2','#e3c4dc','#ffe9b4'),f=('#8a9ee0','#7488d0'),t=('#fbeaf2','#ffffff','#d8c4ec','#b8a8e0','#8f86c8'),bam=('#8f7fe0','#7d6cd2','#a596ec'),noeud='#ffd45e',fe=('#ff9ec0','#ffc4d8','#f585ac'),fil='#e8a52a',herbe=('#c9a4dc','#a9b8f0'),caillou=('#ffffff','#e8ddf4','#cfc0e8'),fleur=('#ffd45e','#ff9ec0','#ffffff'))]
def proto(f,*a):
    """Sculpte un objet une fois ; il est ensuite posé partout où il faut."""
    sc=bpy.context.scene.collection;av=set(sc.objects);f(*a);co=bpy.data.collections.new('p')
    for o in list(sc.objects):
        if o not in av:sc.objects.unlink(o);co.objects.link(o)
    return co
def pose(co,loc,rot=0,s=1):
    o=bpy.data.objects.new('i',None);o.instance_type='COLLECTION';o.instance_collection=co;bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(0,0,rot);o.scale=(s,)*3
def bambou(w,seed,k=1):
    g=np.random.default_rng(seed);lib._g=np.random.default_rng(seed)
    ball(clay(w.get('terre') or ('#86623f' if w['n']=='foret' else w['t'][3])),lambda d:np.c_[d[:,0]*.62,d[:,1]*.46,np.maximum(d[:,2],-.1)*.15])
    for i,(x,y,h,r) in enumerate([(-.27,-.1,1.55,.145),(.04,.1,2.15,.16),(.33,-.08,1.75,.14)]+([(.12,-.3,1.05,.12)] if seed%2 else [])):
        h*=g.uniform(.92,1.08);n=int(h/.36);tx,ty=g.uniform(-.06,.06,2);C=clay(w['bam'][int(g.integers(3))]);X=clay(w['noeud'])
        for j in range(n):
            a,b=j/n,(j+1)/n;p=lambda t:(x+tx*t*3*t,y+ty*t,.05+h*t);tube([p(a),p((a+b)/2),p(b)],[r*(1-.1*a)*1.02,r*(1-.1*a)*.93,r*(1-.1*b)*1.02],C);torus(r*(1-.1*b),r*.24,X,loc=p(b),rot=(ty,tx,0))
        for q in range(4 if h>1.5 else 3):
            t=[1,1,1,.62][q];A=[-55,50,-5,g.choice([-70,70])][q]+g.uniform(-12,12);L=g.uniform(.4,.52);b=p(t)
            e=empty((b[0],b[1]-.03,b[2]),(0,R(A),0));ball(clay(w['fe'][q%3]),lambda d:np.c_[d[:,0]*.127*(1-.55*d[:,2]),d[:,1]*.03-.05*d[:,2]**2,d[:,2]*L/2],parent=e,loc=(0,0,L/2+.05),nu=40,nv=30)
        if w['n']=='neige':ball(clay('#ffffff'),lambda d:np.c_[d[:,0]*r*1.7,d[:,1]*r*1.6,np.maximum(d[:,2],-.3)*r*1.3],loc=p(1.03),nu=40,nv=24)
        if w['n']=='volcan':
            for q in range(3):z=h*(.2+.25*q);tube([(x-.1,y-r*.95,z),(x+.0,y-r*1.12,z+.09),(x-.03,y-r*1.12,z+.17),(x+.09,y-r*.95,z+.26)],.035,clay('#f0863a'))
    if w['n']=='marais' and seed!=1:
        for x,y,z,q in((.5,-.3,0,1),(-.55,-.25,0,.8)):champis([(x,y,.34*q,.24*q,'#e8893a')])
    if w['n']=='lagon' and seed!=3:
        e=set(bpy.context.scene.collection.objects);coquille('#f5b53f')
        for o in set(bpy.context.scene.collection.objects)-e:o.location.x+=.45 if seed==1 else -.5;o.location.y-=.4
    if w['n']=='nuages':
        for x,y,q in((-.5,-.2,.24),(-.15,-.36,.27),(.25,-.34,.25),(.55,-.15,.22)):ball(clay('#ffffff'),lambda d:d*[q*1.3,q,q*.75],loc=(x,y,.1),nu=30,nv=18)
    if w['n']=='marche' and seed!=2:lanterne((-.42 if seed==1 else .5,-.42,1.02),.8)
    if w['n']=='temple' and seed!=2:
        box(.34,.06,.62,.03,clay('#fff0d2'),loc=(.05,-.36,1.0),rot=(0,R(4),0))
        for z in(1.16,.98,.82):tube([(-.04,-.41,z),(.14,-.41,z+.01)],.028,clay('#c8473c'),smooth=False)
def lanterne(p,s=1):
    e=empty(p,(0,0,0),s);ball(clay('#e2492f'),lambda d:np.c_[d[:,0],d[:,1],d[:,2]*.86]*(.3+.015*np.cos(10*np.arctan2(d[:,1],d[:,0])))[:,None],parent=e)
    for z in(.25,-.25):lathe([(0,-.04),(.15,-.04),(.15,.04),(0,.04)],clay('#eab23f'),parent=e,loc=(0,0,z))
    tube([(0,0,-.28),(.02,0,-.55)],[.05,.02],clay('#eab23f'),parent=e);tube([(0,0,.28),(0,0,.5)],.025,clay('#4c3426'),parent=e)
def cristal(n,h,cs=('#45c496','#6fdcb4','#35ad82')):
    g=np.random.default_rng(n)
    for i in range(5):
        a=g.uniform(-.5,.5);x=(i-2)*.24;H=h*(1-.18*abs(i-2))*g.uniform(.8,1.1);r=.17*g.uniform(.8,1.2);lathe([(r*.7,0),(r,H*.25),(r*.85,H*.75),(0,H)],clay(cs[i%3]),n=6,smooth=False,loc=(x,g.uniform(-.2,.2),0),rot=(0,x*.7,a))
    ball(clay('#57507a'),lambda d:d*[.68,.45,.2])
def rocher(n,cs,s=1):
    g=np.random.default_rng(n)
    for i in range(3):a,b,q=g.uniform(-.4,.4),g.uniform(-.2,.2),g.uniform(.25,.5)*s;ball(clay(cs[i%3]),lambda d:d*[q*1.2,q,q*.85]*(1+.12*np.sin(d@np.array([3,4,2])+n))[:,None],loc=(a*s,b*s,q*.3),nu=40,nv=26)
def sapin():
    lathe([(.12,0),(.1,.4)],clay('#7a5236'))
    for i in range(4):lathe([(.02,.62),(.3,.2),(.62-.11*i,-.05),(.5-.1*i,-.1)],clay(['#5a9a8a','#6fae9c'][i%2]),soft=True,loc=(0,0,.42+i*.36),scale=(1-.12*i,)*3);lathe([(.02,.66),(.22,.32),(.3,.22)],clay('#ffffff'),soft=True,loc=(0,0,.43+i*.36),scale=(1-.12*i,)*3)
def bonhomme():
    ball(clay('#ffffff'),lambda d:d*.42,loc=(0,0,.36));ball(clay('#ffffff'),lambda d:d*.3,loc=(0,0,.92));tube([(0,-.28,.92),(.02,-.55,.9)],[.06,.01],clay('#ee8a3a'))
    for s in(-1,1):ball(clay('#241d2c'),lambda d:d*.045,loc=(s*.11,-.27,1.0),nu=16,nv=10);ball(clay('#ffffff'),lambda d:d*.11,loc=(s*.22,.02,1.18),nu=20,nv=12)
    torus(.27,.07,clay('#d0382f'),loc=(0,0,.7));tube([(.1,-.28,.68),(.2,-.36,.4)],[.08,.06],clay('#d0382f'))
def souche(s=.32):
    lathe([(s*1.15,0),(s,.12),(s*.95,.42),(s*.85,.46),(0,.46)],clay('#7d5234'));ball(clay('#e2bd84'),lambda d:d*[s*.82,s*.82,.05],loc=(0,0,.46));torus(s*.45,.02,clay('#a8763f'),loc=(0,0,.51));torus(s*.2,.018,clay('#a8763f'),loc=(0,0,.51))
def colonne(h=1.4):
    box(.75,.75,.2,.05,clay('#c9b48a'),loc=(0,0,.1));lathe([(.26,.2),(.24,h*.6),(.25,h),(.0,h+.02)],clay('#dccaa0'),rfun=lambda t:1+.05*math.cos(8*t));torus(.27,.06,clay('#2f9a72'),loc=(0,0,.32))
def etal():
    box(1.3,.6,.5,.06,clay('#8a5a3a'),loc=(0,0,.3))
    for s in(-1,1):tube([(s*.58,.2,0),(s*.58,.2,1.5)],.05,clay('#6e4429'),smooth=False)
    for i in range(6):box(.27,.95,.09,.04,clay(['#d8402f','#fff0d2'][i%2]),loc=(-.62+i*.25,-.05,1.5),rot=(R(24),0,0))
    for i in range(7):ball(clay(['#f2a53a','#d94f43','#86bf4a'][i%3]),lambda d:d*.12,loc=(-.48+i*.16,-.12+.1*(i%2),.63),nu=24,nv=14)
def buisson(cs,n):
    g=np.random.default_rng(n)
    for i in range(7):q=g.uniform(.3,.5);ball(clay(cs[i%2]),lambda d:d*[q,q*.9,q*.8]*(1+.06*np.sin(9*d[:,0]+7*d[:,2]+i))[:,None],loc=(g.uniform(-.55,.55),g.uniform(-.25,.25),q*.5),nu=40,nv=26)
def lave():
    lathe([(1.0,0),(.7,.5),(.42,.95),(.34,.9),(.2,.75),(0,.72)],clay('#4a3340'),rfun=lambda t:1+.1*math.sin(5*t));ball(clay('#f2a04a'),lambda d:d*[.32,.32,.12],loc=(0,0,.86))
    for a in(-1.6,-2.4,-.7):tube([(.3*math.cos(a),.3*math.sin(a),.95),(.6*math.cos(a),.6*math.sin(a),.62),(.98*math.cos(a),.98*math.sin(a),.05)],[.09,.12,.16],clay('#f0863a'))
# Les vrais objets d'atelier, posés sur l'établi
def bobine(c):
    for z in(.05,.75):lathe([(0,-.06),(.38,-.06),(.4,0),(.38,.06),(0,.06)],clay('#d9a86a'),loc=(0,0,z))
    lathe([(.27,.1),(.3,.4),(.27,.7)],clay(c),soft=True)
    for i in range(9):torus(.295,.033,clay(c),loc=(0,0,.14+i*.065))
    tube([(.3,0,.2),(.7,-.3,.03),(1.2,-.1,.03),(1.5,-.5,.03),(2.1,-.35,.03)],.03,clay(c))
def bouton(c,s=.3):
    lathe([(0,.0),(s,.0),(s*1.03,.05),(s,.1),(s*.8,.1),(s*.72,.06),(0,.06)],clay(c))
    for a in range(4):ball(clay('#3a2418'),lambda d:d*[s*.13,s*.13,.02],loc=(s*.26*math.cos(a*math.pi/2+.78),s*.26*math.sin(a*math.pi/2+.78),.065),nu=16,nv=8)
def allumette(L=1.3):
    box(L,.09,.09,.02,clay('#e6c58c'),loc=(0,0,.06));ball(clay('#d0382f'),lambda d:d*[.13,.08,.08],loc=(L/2,0,.08),nu=24,nv=14)
def mirette():
    tube([(-1.0,0,.1),(.7,0,.1)],[.09,.11],clay('#b5793f'),smooth=False);lathe([(.12,-.1),(.13,.1)],clay('#c3c8d2'),loc=(.78,0,.1),rot=(0,R(90),0));tube([(.85,.0,.1),(1.15,.2,.1),(1.45,0,.1),(1.15,-.2,.1),(.85,0,.1)],.03,clay('#c3c8d2'))
def boules(cs):
    for i,(x,y,q) in enumerate(((0,0,.32),(.55,.15,.24),(.3,-.42,.2))):ball(clay(cs[i%len(cs)]),lambda d:d*q,loc=(x,y,q*.9))
def crayon(c):
    tube([(-1.1,0,.11),(.9,0,.11)],.11,clay(c),smooth=False);lathe([(.11,0),(.03,.3)],clay('#eccf9c'),loc=(.9,0,.11),rot=(0,R(90),0));lathe([(.035,.26),(0,.38)],clay('#2b2438'),loc=(.9,0,.11),rot=(0,R(90),0));lathe([(.115,-.2),(.115,0)],clay('#c3c8d2'),loc=(-1.0,0,.11),rot=(0,R(90),0))
ATELIER=[lambda w:bobine(w['fil']),lambda w:bouton('#3f86c4'),lambda w:bouton('#eab23f',.24),lambda w:allumette(),lambda w:mirette(),lambda w:boules((w['g'][0],w['t'][2],w['fil'])),lambda w:crayon(w['fil']),lambda w:bouton('#d94f43',.27)]
def decors(i,w):
    c=w['caillou']
    if i==0:return [(souche,.32),(souche,.26),(rocher,3,c,.6),(souche,.3)],[(buisson,('#5f8f3c','#6fa347'),k) for k in(1,2)]
    if i==1:return [(rocher,4,c,.5),(lambda:lanterne((0,0,.45),1.1),),(rocher,7,c,.5)],[(etal,),(buisson,('#4a4282','#574e94'),5)]
    if i==2:return [(rocher,3,c,.6),(bonhomme,),(souche,.28)],[(sapin,),(rocher,5,('#dfe9f0','#a3b4c6','#ffffff'),1.2)]
    if i==3:return [(colonne,.7),(rocher,8,c,.6),(colonne,.45)],[(colonne,1.7),(buisson,('#7f9148','#93a556'),4)]
    if i==4:return [(rocher,2,c,.7),(rocher,6,c,.55)],[(lave,),(rocher,9,c,1.3)]
    if i==7:return [(champis,[(0,0,.42,.3,'#e8893a'),(.35,.1,.26,.2,'#d2447a')]),(rocher,4,c,.55),(champis,[(0,0,.5,.32,'#d2447a'),(-.32,-.05,.24,.2,'#f3b43f'),(.3,.08,.3,.17,'#f3b43f')])],[(champis,[(0,0,1.7,1.0,'#8a4a9a'),(.95,.2,1.0,.55,'#a8486a')]),(buisson,('#3f6a6a','#4a7a74'),5),(champis,[(0,0,1.2,.75,'#a8486a')])]
    if i==8:return [(corail,'#f0708a',3,.6),(coquille,'#f0a58a'),(corail,'#f5b53f',5,.55)],[(palmier,),(rocher,5,('#d9786c','#e8a08c','#c8907c'),1.2),(corail,'#c85a7a',8,1.5)]
    if i==9:return [(nuage,3,.5),(nuage,5,.42)],[(portique,),(nuage,8,1.3),(nuage,12,1.6)]
    return [(cristal,3,.55),(rocher,6,c,.6),(cristal,5,.45)],[(cristal,8,1.5),(rocher,4,c,1.4),(cristal,12,1.2)]
def champi(h,r,c):
    lathe([(r*.34,-.05),(r*.26,h*.5),(r*.3,h)],clay('#ead9c0'),soft=True);lathe([(0,h+r*.62),(r*.5,h+r*.52),(r*.88,h+r*.2),(r,h-.04),(r*.9,h-.1),(r*.3,h+.02)],clay(c),soft=True)
    for i in range(6):t=i*2.4;q=.25+.55*(i/6);ball(clay('#fff2d6'),lambda d:d*[r*.13,r*.13,r*.06],loc=(r*q*math.cos(t),r*q*math.sin(t),h+r*(.62-.5*q*q)-.02),nu=20,nv=12)
def champis(L):
    for x,y,h,r,c in L:
        av=set(bpy.context.scene.collection.objects);champi(h,r,c)
        for o in set(bpy.context.scene.collection.objects)-av:o.location.x+=x;o.location.y+=y
def corail(c,n,k=1):
    g=np.random.default_rng(n)
    for i in range(6):
        a=-1.1+.44*i+g.uniform(-.1,.1);L=k*g.uniform(.6,1.05);b=(L*math.sin(a)*.8,g.uniform(-.15,.15),L*math.cos(a));tube([(0,0,0),(b[0]*.45,b[1],b[2]*.55),b],[.13*k,.11*k,.09*k],clay(c))
        for s in(-1,1):m=(b[0]*.55,b[1],b[2]*.62);tube([m,(m[0]+s*.16*k,m[1]-.03,m[2]+.12*k),(m[0]+s*.2*k,m[1]-.03,m[2]+.32*k)],[.08*k,.07*k,.06*k],clay(c))
def coquille(c):
    for i in range(7):a=-1.05+.35*i;tube([(0,0,.05),(.24*math.sin(a),-.05,.05+.22*math.cos(a)),(.42*math.sin(a),0,.05+.4*math.cos(a))],[.05,.1,.07],clay([c,'#fff3e0'][i%2]))
def palmier():
    tube([(0,0,0),(.12,0,.8),(.35,0,1.6),(.7,0,2.3)],[.2,.16,.14,.13],clay('#a8744a'))
    for i in range(7):torus(.17-.006*i,.03,clay('#8a5a3a'),loc=(.02+.012*i*i,0,.3+.27*i))
    for i in range(7):
        a=i*.9;x,y=math.cos(a),math.sin(a);tube([(.7,0,2.3),(.7+.6*x,.6*y,2.62),(.7+1.15*x,1.15*y,2.35),(.7+1.4*x,1.4*y,1.85)],[.07,.19,.16,.02],clay(['#2fa58f','#4fbf9c'][i%2]))
    for i in range(3):ball(clay('#7a4a30'),lambda d:d*.17,loc=(.7+.2*math.cos(i*2.1),.2*math.sin(i*2.1)-.05,2.15),nu=24,nv=14)
def nuage(n,k=1):
    g=np.random.default_rng(n)
    for i in range(6):q=k*g.uniform(.3,.5);ball(clay(['#ffffff','#f3e6f6'][i%2]),lambda d:d*[q*1.15,q*.9,q*.8],loc=((i-2.5)*.34*k,g.uniform(-.15,.15)*k,q*.55),nu=40,nv=26)
def portique():
    for s in(-1,1):lathe([(.17,0),(.13,.2),(.12,2.0)],clay('#e2587a'),loc=(s*.72,0,0));lathe([(.24,0),(.22,.16),(0,.18)],clay('#ffd45e'),loc=(s*.72,0,0))
    tube([(-1.25,0,2.22),(-.6,0,2.04),(.6,0,2.04),(1.25,0,2.22)],[.13,.15,.15,.13],clay('#e2587a'));tube([(-1.3,0,2.4),(-.6,0,2.2),(.6,0,2.2),(1.3,0,2.4)],[.07,.09,.09,.07],clay('#ffd45e'));box(1.6,.16,.16,.04,clay('#e2587a'),loc=(0,0,1.6));ball(clay('#ffd45e'),lambda d:d*[.18,.08,.18],loc=(0,-.1,1.83))
def bruit(x,y,s,o=0):return MN.noise(Vector((x*s+o,y*s-o,o*1.7)))
def touche(w,x,y,dessus):
    """Couleur et relief au couteau : le motif revient à l'identique après une période."""
    dx,dy=LARG,MONTE/S;t=(x%LARG)/LARG;x0=x%LARG;y0=y-(x-x0)/dx*dy
    def n(f):
        a=f(x0,y0);b=f(x0-dx,y0-dy);k=float(ss(.8,1.0,np.array(t)));return a*(1-k)+b*k
    u=lambda x,y:(x*.86+y*.5,-x*.5+y*.86);m=n(lambda x,y:bruit(u(x,y)[0]*.35,u(x,y)[1],1.1,3));b=n(lambda x,y:bruit(u(x,y)[0]*.5,u(x,y)[1],2.6,9));q=n(lambda x,y:bruit(u(x,y)[0]*.4,u(x,y)[1],.7,21));return m,b,q
def sol(i,rond=False):
    reset();w=MONDES[i];lib._g=np.random.default_rng(3);C=lambda h:np.array(lin(h));g1,g2,g3,oc=map(C,w['g']);f1,f2=map(C,w['f']);TR=[C(h) for h in w['t']];M=.5
    G=lambda o,x,z=0:(x,-(o-x*PENTE)/S,z)                                        # o : distance à l'axe du couloir, vers le bas de l'écran
    prof=[(O0-3,.42),(-3.4,.42),(-3.02,.42),(-2.86,.38),(-2.78,.22),(-2.74,.04),(-2.6,0),(3.05,0),(3.36,-.05),(3.45,-.2),(3.47,-.5),(3.46,-.85),(3.5,-1.25)];P=[]
    for (a,z),(b,y) in zip(prof,prof[1:]):
        L=max(abs(b-a),abs(y-z));n=max(2,int(L/.055));P+=[(a+(b-a)*t,z+(y-z)*t) for t in np.linspace(0,1,n,endpoint=False)]
    P.append(prof[-1]);nx=260;X=np.linspace(-M-.3,LARG+M+.3,nx);V=[];Col=[]
    for o,z in P:
        for x in X:
            p=G(o,x);m,b,q=touche(w,x,-p[1],True)
            if o<-2.8:k=float(ss(-.2,.5,np.array(m)));c=f1*(1-k)+f2*k;dz=.10*m+.03*b
            elif z>=-.03:
                a=lambda u,v:float(ss(u,v,np.array(m)));c=g1+(g2-g1)*a(-.05,.45)+(g3-g1)*a(-.05,-.45);c=c+(oc-c)*.75*float(ss(.25,.55,np.array(q)));dz=.07*m+.03*b
            else:
                h=-z+.12*b;c=TR[next(k for k,l in enumerate((.16,.42,.72,1.0,99)) if h<l)];dz=0
            wv=.14*b if z<-.03 else 0;ed=.22*b*(float(ss(-3.3,-2.9,np.array(o)))*float(ss(-2.4,-2.7,np.array(o)))+float(ss(2.6,3.3,np.array(o))));V.append((p[0],p[1]-(ed+wv)*.6,z+dz));Col.append(np.clip(c,0,1))
    mesh(V,grid(nx,len(P),False),clay('#ffffff',True,grain=.8),col=np.array(Col));g=np.random.default_rng(11+i)
    # Répète chaque chose une période avant et après
    def partout(f):
        for k in(-1,0,1):f(k*LARG)
    ang=math.atan(PENTE/S)
    # Établi en bois
    for j in range(9):
        o=3.2+j*1.72;lib._g=np.random.default_rng(j);p=G(o,LARG/2,-1.45);box(30,1.93*math.cos(0),.34,.09,clay(['#8a5a3a','#7b4e33','#976743'][j%3],grain=.35),loc=(p[0],p[1]-1.0,p[2]+g.uniform(-.03,.03)),rot=(0,0,ang))
        for q in range(8):
            t0=g.uniform(0,LARG);y0=g.uniform(-.7,.7);T=[(t0+u*g.uniform(.9,1.5),y0+g.normal(0,.05)) for u in range(5)]
            partout(lambda dx:tube([(a+dx,p[1]-1.0+b/math.cos(ang)+(a+dx-LARG/2)*PENTE/S,-1.27) for a,b in T],[.004,.026,.03,.022,.004],clay('#6a4129')) if T[-1][0]+dx>-1 and T[0][0]+dx<LARG+1 else None)
    for j in range(len(ATELIER)):
        co=proto(ATELIER[(j*3+i)%len(ATELIER)],w);o=[5.4,7.0,9.4,6.3,11.6,8.4,12.6,10.4][j];x=[1.4,4.4,2.2,8.2,5.6,6.6,8.8,9.4][j];a=g.uniform(0,6.3)
        partout(lambda dx:pose(co,G(o,x+dx,-1.26),a))
    # Rangée de bambous et décors du fond
    # Les bambous du fond sont plus sombres : on ne doit pas les prendre pour des cibles
    fd=lambda h:'#'+''.join('%02x'%round(int(h[q:q+2],16)*.5+int(w['f'][1][q:q+2],16)*.42) for q in(1,3,5))
    wd=dict(w,bam=tuple(map(fd,w['bam'])),fe=tuple(map(fd,w['fe'])),noeud=fd(w['noeud']),terre=w['f'][1]);bs=[proto(bambou,wd,s) for s in(1,2,3)] if i!=5 else [proto(cristal,s,1.4) for s in(1,2,3)];nb=12
    for r_,(oo,sz) in enumerate(((-3.55,1),(-4.35,1.06))):
        for j in range(nb):
            x=(j+.5*r_)*LARG/nb+g.uniform(-.1,.1);o=oo+g.uniform(-.2,.2);s=sz*g.uniform(.85,1.08);co=bs[(j+r_)%3];partout(lambda dx:pose(co,G(o,x+dx,.4),0,s) if -1.5<x+dx<LARG+1.5 else None)
    av,ar=decors(i,w)
    for j in range(13):
        co=proto(*ar[j%len(ar)]);o=-5.6-j*.68;x=(j*3.77+g.uniform(0,.8))%LARG;s=g.uniform(1.0,1.35);partout(lambda dx:pose(co,G(o,x+dx,.4),0,s))
    for j in range(5):co=bs[j%3];o=[-6.2,-7.9,-9.4,-10.8,-12.6][j];x=[2.0,7.4,4.3,9.0,1.2][j];partout(lambda dx:[pose(co,G(o+q*.35,x+q*.85+dx,.4),0,1.0-.08*q) for q in range(3)])
    # Sol : petits décors, touffes, cailloux, fleurs
    for j,(o,x) in enumerate(((-1.75,1.6),(2.35,7.4),(2.15,2.6),(-1.5,8.6),(-2.0,5.2))[:len(av)+1]):co=proto(*av[j%len(av)]);partout(lambda dx:pose(co,G(o,x+dx),0,.95))
    def touffe(p,s,c,q):
        for k in range(5):a=(k-2)*.42;h=s*q[k]*(1-.1*abs(k-2));tube([p,(p[0]+a*h*.35,p[1],p[2]+h*.6),(p[0]+a*h*.95,p[1]-.02,p[2]+h)],[.1*s,.09*s,.004],clay(c))
    for j in range(42):
        haut=j>27;o=g.uniform(-10,-3.6) if haut else g.uniform(-2.3,3.0);x=g.uniform(0,LARG);s=g.uniform(.24,.36);q=g.uniform(.7,1.1,5);c=w['f'][1] if haut else w['herbe'][j%2];partout(lambda dx:touffe(G(o,x+dx,.4 if haut else 0),s,c,q) if -.7<x+dx<LARG+.7 else None)
    for j in range(16):
        o=g.uniform(-2.2,3.0);x=g.uniform(0,LARG);q=g.uniform(.07,.15);partout(lambda dx:ball(clay(w['caillou'][j%3]),lambda d:d*[q*1.2,q,q*.7],loc=G(o,x+dx),nu=30,nv=20) if -.7<x+dx<LARG+.7 else None)
    for j in range(11):
        o=g.uniform(-2.2,2.9);x=g.uniform(0,LARG)
        def fl(dx):
            p=G(o,x+dx);ball(clay(w['fleur'][j%3]),lambda d:d*[.1,.1,.045],loc=(p[0],p[1],.1),nu=30,nv=16)
        partout(fl)
    if i==1:
        for j in range(16):o=g.uniform(-2.0,2.6);x=(j*.65+g.uniform(0,.2))%LARG;a=g.uniform(-.08,.08);partout(lambda dx:box(g.uniform(.5,.6),.62,.09,.05,clay(['#8578c0','#5f5598'][j%2]),loc=G(o,x+dx,.03),rot=(0,0,ang+a)))
    if i==3:
        for j in range(14):o=g.uniform(-2.0,2.6);x=(j*.74+g.uniform(0,.2))%LARG;a=g.uniform(-.1,.1);partout(lambda dx:box(.62,.66,.1,.05,clay(['#cdb487','#e9d6aa'][j%2]),loc=G(o,x+dx,.03),rot=(0,0,ang+a)))
    if i==4:
        for j in range(7):
            o=[-1.8,.3,2.2,-.8,1.4,-2.0,2.5][j];x=(j*1.5+.4)%LARG;q=g.normal(0,.18,6);partout(lambda dx:tube([(G(o,x+dx)[0]+k*.28,G(o,x+dx)[1]+k*.28*PENTE/S+q[k],.04) for k in range(6)],[.02,.07,.05,.08,.05,.01],clay('#f0863a')))
    # Fil cousu le long du bord : notre signature
    nf=24
    for j in range(-2,nf+2):x=j*LARG/nf;a=G(3.0,x,.03);b=G(3.0,x+.27,.03);tube([a,((a[0]+b[0])/2,(a[1]+b[1])/2,.14),b],.045,clay(w['fil']))
    px=80;hh=O1-O0+MONTE+2*M*PENTE+1.2;cy=-((O0+O1)/2-LARG/2*PENTE)
    # Vue : centre vertical à l'écran = milieu de la bande
    larg=LARG+2*M;W=round(larg*px);H=round(hh*px);render2(RAW+f'sol{i}_brut.png',W,H,LARG/2,0,larg,pitch=48,samples=30,ground=False,key=.92) if 0 else rendre(RAW+f'sol{i}_brut.png',W,H,LARG/2,cy,larg)
    # Redresse la pente puis fond les deux bords l'un dans l'autre
    from PIL import Image
    I=Image.open(RAW+f'sol{i}_brut.png').convert('RGB');m=round(M*px);n=round(LARG*px);T=round((O1-O0)*px);top=H/2+(O0-(O0+O1)/2+LARG/2*PENTE)*px        # ligne écran de O0 en x=0
    A=I.transform((n+2*m,T),Image.AFFINE,(1,0,0,-PENTE,1,top+m*PENTE),Image.BICUBIC);A=np.asarray(A,'f');out=A[:,m:m+n].copy();k=np.linspace(0,1,m)[None,:,None];out[:,-m:]=out[:,-m:]*(1-k)+A[:,:m]*k;Image.fromarray(np.uint8(out+.5)).save(RAW+f'sol{i}.png');print('sol',i,flush=True)
def rendre(path,W,H,cx,cv,larg):
    """Vue à 48° dont le centre tombe sur le point du sol (cx, cv à l'écran)."""
    s=bpy.context.scene;av=set(s.collection.objects);render2.__globals__['bpy'].context.view_layer.update()
    s.render.engine='CYCLES';s.cycles.samples=30;s.cycles.use_denoising=True;s.cycles.max_bounces=4;s.render.film_transparent=False;s.render.resolution_x=W;s.render.resolution_y=H;s.view_settings.view_transform='Standard';s.view_settings.look='None'
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;B=wd.node_tree.nodes['Background'];B.inputs[0].default_value=(*lin('#cfd6e6'),1);B.inputs[1].default_value=.6
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=max(larg,larg*H/W);cam.clip_end=400;o=bpy.data.objects.new('c',cam);s.collection.objects.link(o);a=R(48);y=cv/S;o.location=(cx,y-90*math.cos(a),90*math.sin(a));o.rotation_euler=(math.pi/2-a,0,0);s.camera=o
    l=bpy.data.lights.new('s','SUN');l.energy=2.9;l.angle=R(16);l.color=lin('#ffe9c9');q=bpy.data.objects.new('s',l);s.collection.objects.link(q);q.rotation_euler=Vector((.36,.42,-1.0)).to_track_quat('-Z','Y').to_euler()
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.filepath=path;bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    a=sys.argv[1];L=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else range(10)
    for i in L:
        if a=='sol' and i!=6:sol(i)
        if a=='bam' and i!=6:
            for s in(1,2,3):reset();(bambou(MONDES[i],s) if i!=5 else cristal(s,1.3));prend(f'tree{i}_{s}',.1,1.42,3.0,units=100 if i!=5 else 82,pitch=20,res=1.0)
