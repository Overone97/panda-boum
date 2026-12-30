# Mondes 9 à 11 (images 10 à 12) : Vallée d'automne, Royaume des sucreries, Cité mécanique. Terrains, bambous, petits dragons, boss.
# python mondes3.py boss [renard,guimauve,vapeur] [essai] | mob [marron,...] [essai] | bam 10_4,3_5… | sol 10,11 | rien : tout est importé par boss_anim, ennemis_att, autres
from boss import *
import lib,boss,monde
import ennemis as EN
from monde import MONDES,rocher,bouton,buisson,champis,nuage
MONDES+= [
 dict(n='automne',g=('#cf9a4e','#dfae62','#b97c3e','#a89a45'),f=('#8a4a2c','#6e3a26'),t=('#b97c3e','#f0d6a0','#b8623a','#8f4630','#643024'),bam=('#98a03e','#a9ae4a','#858f38'),noeud='#e8d48a',fe=('#d8432f','#f0802e','#f2b53a'),fil='#8a2f3a',herbe=('#b98a34','#d0662e'),caillou=('#a8937c','#c9b594','#7f6c5c'),fleur=('#d8432f','#f0802e','#f2b53a')),
 dict(n='sucre',g=('#bfe6d2','#d4f0e0','#a5d8c4','#f6d3dd'),f=('#ec9ab8','#d97a9e'),t=('#fff3e6','#fffaf2','#e8779e','#f2cf98','#7a4630'),bam=('#e8455c','#f0708a','#d8384f'),noeud='#fff6ea',fe=('#58bf8c','#7fd6a6','#48ab7c'),fil='#e8455c',herbe=('#7fcfae','#f0a3bd'),caillou=('#fff0dc','#f6b8c8','#8a5238'),fleur=('#f5c53f','#e8455c','#6aa8e8')),
 dict(n='rouages',g=('#75858c','#87979c','#62727c','#a8785a'),f=('#454f63','#363e50'),t=('#62727c','#e8b84a','#a8643a','#7a4a34','#3c3440'),bam=('#cf7f45','#b96d3a','#de9358'),noeud='#f0c04f',fe=('#5fb0a0','#e8b84a','#4f9a8c'),fil='#e2503a',herbe=('#5f7078','#c98a4a'),caillou=('#8f9aa2','#b0793f','#5a6672'),fleur=('#f0c04f','#e2503a','#5fc8b4'))]
def roue(r,m,parent=None,loc=(0,0,0),rot=(0,0,0),n=10,ep=.16,trou=None):
    """Roue dentée dans le plan XZ."""
    e=empty(loc,rot,1,parent);lathe([(r*.34,-ep),(r*.82,-ep),(r*.86,-ep*.7),(r*.86,ep*.7),(r*.82,ep),(r*.34,ep),(r*.34,-ep)],m,n=48,parent=e,rot=(R(90),0,0))
    for i in range(n):t=2*math.pi*i/n;box(r*.3,ep*1.7,r*.34,.04,m,parent=e,loc=(r*.95*math.sin(t),0,r*.95*math.cos(t)),rot=(0,t,0))
    ball(trou or clay('#8a5236'),lambda d:d*[r*.38,ep*1.25,r*.38],parent=e,nu=32,nv=16);return e
def feuille_erable(e,c,s=1,loc=(0,0,0),rot=(0,0,0)):
    """Feuille d'érable à cinq pointes, dans le plan XZ."""
    D=[(.1,-.36),(.4,-.42),(.33,-.22),(.86,-.02),(.62,.1),(.7,.38),(.38,.25),(.2,.3),(.36,.64),(.16,.55),(0,1.0)];P=[(0,-.36)]+D+[(-x,z) for x,z in D[-2::-1]]
    e2=empty(loc,rot,s,e);plate(P,.03,.055,clay(c),parent=e2);v=clay({'#d8432f':'#a82c22','#f0802e':'#c95a1c','#f2b53a':'#d08f22','#f0b83a':'#d08f22'}.get(c,'#b8551c'))
    tube([(0,-.02,-.75),(.02,-.03,-.35),(0,-.09,.7)],[.05,.055,.012],v,parent=e2)
    for q in(-1,1):tube([(0,-.07,-.18),(q*.6,-.09,.06)],[.045,.01],v,parent=e2);tube([(0,-.07,.1),(q*.28,-.09,.48)],[.04,.01],v,parent=e2)
# ---------------------------------------------------------------- bambous
# Les bambous du fond sont assombris : on ne doit jamais les prendre pour des cibles
sombre=lambda h,w:'#'+''.join('%02x'%round(int(h[q:q+2],16)*.5+int(w['terre'][q:q+2],16)*.4) for q in(1,3,5))
def lib_clay(h):return globals()['clay'](h)
def canne(w,P,r,seed,n=None,feuilles=4,tasse=0):
    """Une canne qui suit la ligne P (points), avec ses nœuds, ses feuilles et la touche de son monde."""
    if w.get('terre'):clay=lambda h:lib_clay(sombre(h,w))
    else:clay=globals()['clay']
    g=np.random.default_rng(seed);Q=np.array(cr(P,12));L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];H=L[-1];n=n or max(2,int(H/.36));at=lambda t:tuple(np.array([np.interp(t*H,L,Q[:,k]) for k in range(3)]));k=w['n']
    for j in range(n):
        a,b=j/n,(j+1)/n;c=w['bam'][int(g.integers(3))]
        if k=='sucre':c=('#e8455c','#fff6ea')[j%2]
        tube([at(a),at((a+b)/2),at(b)],[r*(1-.1*a)*1.02,r*(1-.1*a)*(.93 if k!='rouages' else .99),r*(1-.1*b)*1.02],(clay if k=='sucre' else lib_clay)(c))
        if k=='sucre':continue
        q=np.array(at(min(1,b+.01)))-np.array(at(b-.03));o=torus(r*(1-.1*b),r*(.24 if k!='rouages' else .3),lib_clay(w['noeud']),loc=at(b));o.rotation_euler=Vector(q).to_track_quat('Z','Y').to_euler()
    for q in range(feuilles):
        t=[1,1,1,.62,.78,.45][q%6];A=[-55,50,-5,g.choice([-70,70]),75,-80][q%6]+g.uniform(-12,12);b=at(t);e=empty((b[0],b[1]-.03,b[2]),(0,R(A),0))
        if k=='automne':feuille_erable(e,w['fe'][q%3],.4,(0,-.04*q,.34),(R(g.uniform(-20,20)),0,0))
        elif k=='rouages':
            if q==0:roue(.2,clay('#f0c04f'),None,(b[0]+.02,b[1]-r-.04,b[2]-.2),(0,g.uniform(0,1),0),8,.05)
            if q==2:tube([(0,0,0),(0,0,.16)],[r*1.25,r*1.35],clay('#a8643a'),parent=e,smooth=False)
        else:l=g.uniform(.4,.52);ball(lib_clay(w['fe'][q%3]),lambda d:np.c_[d[:,0]*.127*(1-.55*d[:,2]),d[:,1]*.03-.05*d[:,2]**2,d[:,2]*l/2],parent=e,loc=(0,0,l/2+.05),nu=40,nv=30)
    x,y,z=at(1)
    if k=='neige':ball(clay('#ffffff'),lambda d:np.c_[d[:,0]*r*1.7,d[:,1]*r*1.6,np.maximum(d[:,2],-.3)*r*1.3],loc=(x,y,z+.05),nu=40,nv=24)
    if k=='volcan':
        for q in range(3):p=np.array(at(.2+.25*q));tube([tuple(p+(-.1,-r*.95,0)),tuple(p+(0,-r*1.12,.09)),tuple(p+(-.03,-r*1.12,.17)),tuple(p+(.09,-r*.95,.26))],.035,clay('#f0863a'))
    if k=='sucre' and tasse==0:ball(clay(('#f5c53f','#6aa8e8','#58bf8c')[seed%3]),lambda d:d*(r*1.6),loc=(x,y,z+r*.9),nu=32,nv=18)
    if k=='rouages' and tasse==0:
        for q in range(3):ball(clay('#eef2f2'),lambda d:d*[.12+.05*q,.1+.04*q,.09+.045*q],loc=(x+.05*q*q,y,z+.26+.2*q),nu=26,nv=16)
def terre(w):
    c=w.get('terre') or {'foret':'#86623f','sucre':'#8a5238'}.get(w['n'],w['t'][3]);ball(clay(c),lambda d:np.c_[d[:,0]*.66,d[:,1]*.48,np.maximum(d[:,2],-.1)*.15])
def pousse(w,x,y,h,r,s=0):
    """Pousse pointue, en écailles emboîtées."""
    C=[clay(c) for c in w['bam']];k=w['n']
    if k=='sucre':
        lathe([(r*.8,0),(r,h*.3),(r*.7,h*.75),(0,h)],clay('#fff6ea'),soft=True,loc=(x,y,.04))
        P=[(x+(r*(1.03-.75*max(0,t-.3)))*math.cos(t*11+s),y+(r*(1.03-.75*max(0,t-.3)))*math.sin(t*11+s),.06+h*t) for t in np.linspace(.02,.9,30)];tube(P,[r*.24*(1-.5*i/29) for i in range(30)],clay('#e8455c'),res=3);return
    if k=='rouages':
        lathe([(r*1.25,0),(r*1.25,.12),(r,.14),(r,h*.7),(r*1.2,h*.72),(r*1.2,h*.82),(r*.5,h*.86),(0,h*.88)],C[s%3],loc=(x,y,.02));torus(r*1.02,r*.14,clay('#f0c04f'),loc=(x,y,h*.4));roue(r*.9,clay('#f0c04f'),None,(x,y-r-.03,h*.4),(0,.3*s,0),8,.05);return
    for j in range(5):
        t=j/5;lathe([(r*(1-t*.72)*1.0,0),(r*(1-t*.75)*1.06,h*.16),(r*(1-t*.8)*.55,h*.36),(0,h*.42)],C[(j+s)%3],n=40,soft=True,loc=(x+.015*math.sin(j*2.4),y-.01*j,.03+h*.58*t),rot=(R(3*math.sin(j*2)),R(4*math.cos(j*2.4)),0));
        if j<4:torus(r*(1-t*.72)*1.02,r*.09,clay(w['noeud']),loc=(x,y,.05+h*.58*t))
    if k=='neige':ball(clay('#ffffff'),lambda d:np.c_[d[:,0]*r*.6,d[:,1]*r*.6,d[:,2]*r*.45],loc=(x,y,h*.98))
    for a in(-50,45):ball(clay(w['fe'][s%3]),lambda d:np.c_[d[:,0]*.08,d[:,1]*.03,d[:,2]*.2],loc=(x+.18*math.sin(R(a)),y-.06,h*.98),rot=(0,R(a),0),nu=26,nv=18)
def touche_monde(w,seed):
    k=w['n']
    if w.get('terre'):return
    if k=='marais':champis([(.55,-.3,.34,.24,'#e8893a'),(-.5,-.3,.22,.17,'#d2447a')])
    if k=='lagon':
        e=set(bpy.context.scene.collection.objects);monde.coquille('#f5b53f')
        for o in set(bpy.context.scene.collection.objects)-e:o.location.x+=.5 if seed==4 else -.55;o.location.y-=.4
    if k=='nuages':
        for x,y,q in((-.5,-.2,.24),(-.15,-.36,.27),(.25,-.34,.25),(.55,-.15,.22)):ball(clay('#ffffff'),lambda d:d*[q*1.3,q,q*.75],loc=(x,y,.1),nu=30,nv=18)
    if k=='marche':monde.lanterne((.5,-.42,.95) if seed!=5 else (-.75,-.2,1.05),.8)
    if k=='temple' and seed==4:
        for z in(.55,.62,.69):torus(.27,.035,clay('#fff0d2'),loc=(0,0,z))
        for x in(-.1,.12):plate([(0,0),(.09,-.12),(-.03,-.24),(.08,-.38),(-.08,-.38),(-.14,-.2),(-.05,-.1)],.01,.015,clay('#fff7e8'),loc=(x,-.32,.6))
    if k=='automne':
        g=np.random.default_rng(seed)
        for i in range(6):feuille_erable(None,w['fe'][i%3],.17,(g.uniform(-.7,.7),-.35-g.uniform(0,.15),.08),(R(-65),R(g.uniform(0,360)),0))
    if k=='sucre':
        for i in range(8):t=i*.8;ball(clay(('#f5c53f','#6aa8e8','#58bf8c','#f0708a')[i%4]),lambda d:d*.065,loc=(.6*math.cos(t),.42*math.sin(t),.1),nu=18,nv=10)
    if k=='rouages':roue(.24,clay('#a8643a'),None,(.52 if seed!=5 else -.55,-.36,.22),(R(-20),.4,0),8,.06)
def bambou2(w,seed):
    lib._g=np.random.default_rng(seed)
    if seed<4 and w['n'] in('automne','sucre','rouages'):
        terre(w);g=np.random.default_rng(seed)
        for i,(x,y,h,r) in enumerate([(-.27,-.1,1.55,.145),(.04,.1,2.15,.16),(.33,-.08,1.75,.14)]+([(.12,-.3,1.05,.12)] if seed%2 else [])):h*=g.uniform(.92,1.08);tx=g.uniform(-.1,.1);canne(w,[(x,y,.05),(x+tx,y,h*.5),(x+tx*3,y,h)],r,seed*7+i,feuilles=4 if h>1.5 else 3)
        if seed!=2:touche_monde(w,seed)
        return
    terre(w)
    if seed==4:
        # Le géant : une grosse canne coupée en biais, une repousse qui part de son flanc, deux pousses au pied
        canne(w,[(0,.05,.05),(.02,.05,.8),(-.02,.05,1.7)],.29,41,n=4,feuilles=0,tasse=1);z=1.72;r=.27
        lathe([(r*.98,-.06),(r*1.04,0),(r*.98,.07),(r*.7,.05),(r*.62,-.12),(0,-.14)],clay(w['noeud']),loc=(-.02,.05,z+.02),rot=(R(14),R(-16),0))
        canne(w,[(.2,.0,1.0),(.48,-.02,1.35),(.6,0,2.05)],.085,42,feuilles=4);canne(w,[(-.2,.0,.65),(-.5,-.05,.95),(-.6,0,1.45)],.075,43,feuilles=3)
        pousse(w,-.42,-.3,.5,.14,1);pousse(w,.45,-.28,.4,.12,2)
    if seed==5:
        # Les courbés : trois cannes qui s'ouvrent en éventail et retombent
        canne(w,[(-.1,0,.05),(-.18,0,.8),(-.5,0,1.5),(-1.0,-.05,1.75)],.125,51,feuilles=6);canne(w,[(.08,.08,.05),(.1,.08,1.0),(.2,.08,1.85),(.42,.06,2.3)],.15,52,feuilles=4);canne(w,[(.2,-.1,.05),(.36,-.1,.6),(.72,-.1,1.1),(1.08,-.12,1.18)],.115,53,feuilles=6)
    if seed==6:
        # La nurserie : de grosses pousses serrées et une seule canne fine
        canne(w,[(.12,.22,.05),(.16,.22,.9),(.1,.22,1.95)],.1,61,feuilles=5)
        for i,(x,y,h,r) in enumerate(((-.36,.0,1.15,.24),(.36,-.02,.92,.22),(0,-.2,.75,.2),(-.62,-.22,.5,.14),(.64,-.24,.46,.13))):pousse(w,x,y,h,r,i)
    touche_monde(w,seed)
# ---------------------------------------------------------------- décors des trois mondes
def citrouille(s=.4,c='#f0802e'):
    for i in range(9):t=2*math.pi*i/9;ball(clay(c if i%2 else '#e26f24'),lambda d:d*[s*.42,s*.42,s*.72],loc=(s*.58*math.cos(t),s*.58*math.sin(t),s*.62),nu=30,nv=20)
    tube([(0,0,s*1.2),(.03,0,s*1.5),(.14,-.02,s*1.65)],[s*.18,s*.13,s*.1],clay('#7a6a34'))
def erable(n,cs=('#c93a2a','#e8702a','#f0a035')):
    g=np.random.default_rng(n);b=clay('#6b4230');tube([(0,0,0),(.05,0,.7),(-.04,0,1.4)],[.24,.17,.14],b)
    for s in(-1,1):tube([(0,0,.95),(s*.4,0,1.35),(s*.7,0,1.7)],[.12,.09,.06],b)
    for i in range(15):t=i*2.4;q=.85*math.sqrt((i+.5)/15);r=g.uniform(.3,.44);ball(clay(cs[i%3]),lambda d:d*[r,r*.85,r*.8]*(1+.09*np.sin(11*d[:,0]+8*d[:,2]+i))[:,None],loc=(q*1.15*math.cos(t),-.1+.35*math.sin(t*1.7),1.95+q*.75*math.sin(t)),nu=36,nv=22)
def tas(n):
    g=np.random.default_rng(n);ball(clay('#b8623a'),lambda d:np.c_[d[:,0]*.55,d[:,1]*.4,np.maximum(d[:,2],0)*.26])
    for i in range(22):a=g.uniform(0,6.3);q=g.uniform(0,.95);feuille_erable(None,('#d8432f','#f0802e','#f2b53a','#a8993f')[i%4],.2,(.55*q*math.cos(a),.4*q*math.sin(a)-.03,.27*(1-q*q)+.05),(R(-55),R(g.uniform(0,360)),R(g.uniform(-30,30))))
def sucette(h=1.0,c=('#e8455c','#fff6ea')):
    tube([(0,0,0),(0,0,h)],.05,clay('#fff6ea'),smooth=False);r=h*.42;lathe([(0,-.1),(r*.9,-.1),(r,0),(r*.9,.1),(0,.1)],clay(c[1]),soft=False,loc=(0,0,h+r*.8),rot=(R(90),0,0))
    P=[(r*.9*u*math.cos(u*15),-.1,h+r*.8+r*.9*u*math.sin(u*15)) for u in np.linspace(.06,1,44)];tube(P,[r*.13*(.5+.5*i/43) for i in range(44)],clay(c[0]),res=3)
def macaron(c,s=.32,z=0):
    for q in(0,1):lathe([(0,.0),(s*.95,.0),(s,s*.18),(s*.8,s*.42),(0,s*.55)],clay(c),soft=True,loc=(0,0,z+(s*.72 if q else s*.55)),rot=(0 if q else math.pi,0,0))
    lathe([(0,0),(s*.92,0),(s*.92,s*.18),(0,s*.18)],clay('#fff6ea'),loc=(0,0,z+s*.55))
def beignet(c,s=.36):
    torus(s*.62,s*.4,clay('#d99a56'),loc=(0,0,s*.4));torus(s*.62,s*.38,clay(c),loc=(0,0,s*.52));g=np.random.default_rng(3)
    for i in range(16):t=i*2.4;q=s*(.62+.22*math.sin(i*1.9));tube([(q*math.cos(t),q*math.sin(t),s*.9),(q*math.cos(t)+.05,q*math.sin(t)+.03,s*.9)],.02,clay(('#f5c53f','#6aa8e8','#fff6ea')[i%3]),smooth=False)
def cupcake(s=1,c='#f28fb0'):
    lathe([(.38*s,0),(.52*s,.5*s),(0,.52*s)],clay('#a8643a'),rfun=lambda t:1+.05*math.cos(16*t))
    for i in range(4):torus((.42-.11*i)*s,(.17-.015*i)*s,clay(c),loc=(0,0,(.6+.2*i)*s))
    ball(clay('#e8455c'),lambda d:d*.16*s,loc=(0,0,1.42*s))
def maison():
    """Maison en pain d'épices."""
    pe=clay('#b8713a');gl=clay('#fff6ea');box(1.4,.9,1.0,.06,pe,loc=(0,0,.5))
    for s in(-1,1):box(1.05,1.15,.14,.05,clay('#8a4f2c'),loc=(s*.4,0,1.28),rot=(0,R(s*42),0));tube([(s*.05,-.6,1.62),(s*.45,-.6,1.28),(s*.82,-.6,.92)],[.07,.08,.07],gl)
    plate([(-.7,0),(.7,0),(0,.72)],.4,.04,pe,loc=(0,0,.95));box(.34,.08,.55,.04,clay('#e8455c'),loc=(0,-.47,.3))
    for s in(-1,1):box(.26,.08,.26,.03,clay('#f5c53f'),loc=(s*.44,-.46,.62));ball(clay('#6aa8e8' if s>0 else '#58bf8c'),lambda d:d*.09,loc=(s*.2,-.5,1.12))
    for i in range(7):ball(clay(('#e8455c','#f5c53f','#58bf8c')[i%3]),lambda d:d*.08,loc=(-.72+.24*i,-.5,.06),nu=18,nv=10)
def roues(n):
    roue(.5,clay('#c98a4a'),None,(0,0,.42),(R(-14),.1*n,0),10,.09);roue(.3,clay('#e8b84a'),None,(.62,-.12,.26),(R(-14),.3,0),8,.08)
def cheminee(h=1.9):
    br=clay('#8a5040');lathe([(.44,0),(.4,.16),(.32,.2),(.27,h),(.36,h+.03),(.36,h+.18),(.2,h+.18),(.2,h)],br)
    for z in(.5,1.05,1.6):torus(.31-.02*z,.045,clay('#e8b84a'),loc=(0,0,z))
    for i in range(4):ball(clay('#e4eaec'),lambda d:d*[.24+.09*i,.2+.07*i,.18+.07*i],loc=(.06*i*i,0,h+.4+.33*i),nu=30,nv=18)
def chaudiere():
    lathe([(.62,0),(.66,.1),(.66,1.1),(.5,1.45),(0,1.6)],clay('#b96d3a'),soft=False)
    for z in(.12,.62,1.1):torus(.67,.05,clay('#e8b84a'),loc=(0,0,z))
    lathe([(0,0),(.27,0),(.27,.07),(.22,.07),(.2,.04),(0,.04)],clay('#e8b84a'),loc=(0,-.64,.86),rot=(R(90),0,0));ball(clay('#fff6ea'),lambda d:d*[.2,.03,.2],loc=(0,-.68,.86));tube([(0,-.73,.86),(.09,-.73,.98)],.018,clay('#e2503a'),smooth=False)
    for i in range(10):t=i*.63;ball(clay('#e8b84a'),lambda d:d*.05,loc=(.67*math.cos(t),.67*math.sin(t),.37),nu=14,nv=8)
    tube([(.55,0,1.1),(1.0,0,1.15),(1.05,0,.5),(1.05,0,0)],.12,clay('#87979c'))
def boulon(s=.3):
    lathe([(s,0),(s,s*.55),(0,s*.6)],clay('#8f9aa2'),n=6,smooth=False);lathe([(s*.5,s*.5),(s*.5,s*1.1),(0,s*1.15)],clay('#b0bcc2'))
_dec=monde.decors
def decors(i,w):
    if i==10:return [(citrouille,.36),(tas,3),(monde.souche,.3),(citrouille,.26,'#f2b53a')],[(erable,2),(buisson,('#a8432c','#c9662e'),2),(erable,5,('#e8702a','#f0a035','#d8432f'))]
    if i==11:return [(beignet,'#f28fb0'),(macaron,'#8fd8b4'),(beignet,'#7a4630'),(macaron,'#f5c53f',.28)],[(maison,),(lambda:sucette(1.7),),(lambda:cupcake(1.15),),(lambda:sucette(1.3,('#58bf8c','#fff6ea')),)]
    if i==12:return [(roues,1),(boulon,.32),(roues,3),(boulon,.24)],[(cheminee,),(chaudiere,),(lambda:roue(1.1,clay('#a8643a'),None,(0,0,.75),(R(-10),.2,0),12,.16),)]
    return _dec(i,w)
monde.decors=decors
_bam=monde.bambou
monde.bambou=lambda w,seed,k=1:bambou2(w,seed) if w['n'] in('automne','sucre','rouages') else _bam(w,seed,k)
# ---------------------------------------------------------------- petits dragons
from ennemis import corps,tete,patte
def S(f=0,k=1):return EN.S(f,k)
def _pattes(W,w,m,g,ys=(-.55,.85),x=.62,r=.27,L=.4,h=.38,n=3):
    for s in(-1,1):
        for y,k in zip(ys,(0,.5)):dy,dz=EN.pas((0 if s<0 else .5)+k,L,h);patte(W,(s*x*.8,y+.1,.8),(s*(x+.14),y+dy*.45,.45+dz*.65),(s*(x+.08),y-.15+dy,.2+dz),r,m,g,n)
def bogue(w,c,n,l,seed=2,ok=lambda d:True,rad=(1,1.1,.95),loc=(0,.35,1.15)):
    g=np.random.default_rng(seed)
    for i in range(n):
        z=1-2*(i+.5)/n;t=i*2.39996;d=np.array([math.sqrt(1-z*z)*math.cos(t),math.sqrt(1-z*z)*math.sin(t),z])
        if not ok(d):continue
        a=np.array(loc)+d*rad;spike(w,tuple(a),tuple(a+(d+(0,.35,.12))*l*g.uniform(.8,1.15)),.13,clay(c[i%len(c)]),6,True)
def marron(W):
    """Roule-Marron : un dragon caché dans une bogue de châtaigne."""
    w=corps(W,.11,6,2);m=clay('#9a5a34')
    ball(clay('#7a3f26'),lambda d:d*[1.0,1.1,.95],parent=w,loc=(0,.35,1.15));bogue(w,('#a8a83e','#c2bb52','#8f8f34'),130,.42,ok=lambda d:d[1]>-.62 and d[2]>-.55)
    ball(clay('#f0dcae'),lambda d:d*[.62,.35,.6],parent=w,loc=(0,-.58,1.0));_pattes(W,w,m,'#f0dcae')
    q=.25*S(.1);tube([(0,1.3,.8),(.2+q,1.85,.7),(.45+q*1.5,2.15,1.05)],[.26,.18,.1],m,parent=w);feuille_erable(empty((.5+q*1.6,2.2,1.2),(0,R(20+30*S(.2)),0),1,w),'#d8432f',.62,(0,0,.3))
    H=tete(w,(0,-.75,1.75),.88,'#9a5a34','#6a3520','#f0dcae','#d9a860','#f2b53a',None,bois=False,rx=8+5*S(.3,2))
    feuille_erable(H,'#e8702a',.75,(0,.1,1.0),(R(-25),R(12),0));tube([(0,0,.75),(0,.05,.95)],.06,clay('#6a3520'),parent=H)
def marron2(w):
    ball(clay('#7a3f26'),lambda d:d*1.02,parent=w,loc=(0,0,1.25));bogue(w,('#a8a83e','#c2bb52','#8f8f34'),210,.4,rad=(1,1,1),loc=(0,0,1.25))
    tube([(-.5,-1.02,1.35),(0,-1.12,1.25),(.5,-1.02,1.35)],[.05,.09,.05],clay('#f0dcae'),parent=w)
def _bonbon(W,papier):
    w=corps(W,.15,7,2);r=clay('#e8455c');c=clay('#fff6ea');p='#f28fb0';m=clay(p)
    if papier:
        # Un bonbon dans son papier : les deux torsades lui servent d'ailes
        ball(clay('#6fc8e8'),lambda d:d*[1.05,1.0,.95]*(1+.035*np.sin(9*np.arctan2(d[:,2],d[:,1])))[:,None],parent=w,loc=(0,.3,1.15))
        for i in range(4):t=R(-60+40*i);torus(1.0*math.cos(t*.8),.09,c,parent=w,loc=(math.sin(t)*1.0,.3,1.15),rot=(0,R(90),0))
        for s in(-1,1):
            A=empty((s*.95,.35,1.2),(0,R(-s*(16*S(.1))),0),1,w);torus(.2,.08,clay('#f5c53f'),parent=A,rot=(0,R(90),0))
            for i in range(7):a=R(-66+22*i);tube([(0,0,0),(s*.4,.1*math.sin(i*2),.42*math.sin(a)),(s*(.85+.08*(i%2)),.16*math.sin(i*2),.95*math.sin(a))],[.08,.13,.1],clay(('#6fc8e8','#fff6ea')[i%2]),parent=A)
    else:
        ball(r,lambda d:d*[.92,.92,.85],parent=w,loc=(0,.3,1.1))
        for k in range(3):
            P=[(.95*math.sin(a)*.98,.3+.94*math.cos(a)*math.cos(a*.5+k*2.1),1.1+.87*math.cos(a)*math.sin(a*.5+k*2.1)) for a in np.linspace(-1.5,1.5,14)];tube(P,[.05]+[.12]*12+[.05],c,parent=w,res=4)
    ball(clay('#fff6ea'),lambda d:d*[.55,.32,.5],parent=w,loc=(0,-.55,1.0));_pattes(W,w,m,'#fff6ea',x=.58,r=.25,L=.42,h=.46)
    q=.25*S(.1);P=[(0,1.2,.75),(.3+q,1.75,.6),(.65+q*1.4,1.95,1.0),(.45+q*1.7,1.95,1.45),(.15+q*1.6,1.95,1.25),(.4+q*1.6,1.92,1.1)]
    for i in range(5):tube([P[i],P[i+1]],[.2-.02*i,.18-.02*i],(r,c)[i%2],parent=w)
    H=tete(w,(0,-.7,1.95),.9,p,'#d95a86','#fff0dc','#fff6ea','#5fd0c0',('#6fc8e8','#fff6ea') if papier else None,bois=False,rx=7+4*S(.3,2))
    ball(clay('#7a4630'),lambda d:np.c_[d[:,0]*.66,d[:,1]*.6,np.maximum(d[:,2],-.12)*.3+.03*np.sin(np.arctan2(d[:,1],d[:,0])*7)*(d[:,2]<.2)],parent=H,loc=(0,.12,.6));ball(clay('#e8455c'),lambda d:d*.17,parent=H,loc=(.05,.05,.98))
def sucre(W):_bonbon(W,True)
def sucre2(W):_bonbon(W,False)
def rouage(W):
    """Tic-Tac : un dragon à ressort, sa clé tourne dans son dos."""
    w=corps(W,.07,9,0);cu=clay('#cf7f45');la=clay('#f0c04f');fe_=clay('#87979c');dk=clay('#4a4450')
    lathe([(0,-1.0),(.62,-1.0),(.86,-.7),(.92,0),(.86,.7),(.62,.95),(0,1.0)],cu,parent=w,loc=(0,.35,1.2),rot=(R(90),0,0),soft=False)
    for y in(-.35,.35,1.0):torus(.92 if y<.9 else .8,.075,la,parent=w,loc=(0,y,1.2),rot=(R(90),0,0))
    for i in range(12):t=i*.5236;ball(la,lambda d:d*.055,parent=w,loc=(.93*math.cos(t),0,1.2+.93*math.sin(t)),nu=14,nv=8)
    # Cadran sur le poitrail
    lathe([(0,0),(.46,0),(.5,.05),(.46,.1),(0,.1)],la,parent=w,loc=(0,-.62,1.0),rot=(R(90),0,0));ball(clay('#fff6ea'),lambda d:d*[.38,.05,.38],parent=w,loc=(0,-.73,1.0));a=0 if EN.P is None else EN.P*2*math.pi
    tube([(0,-.8,1.0),(.27*math.sin(a),-.8,1.0+.27*math.cos(a))],.035,clay('#e2503a'),parent=w,smooth=False);tube([(0,-.8,1.0),(-.17,-.8,1.06)],.035,dk,parent=w,smooth=False)
    # La clé
    K=empty((0,.55,2.15),(0,0,a if EN.P is not None else .5),1,w);tube([(0,0,-.2),(0,0,.35)],.09,fe_,parent=K,smooth=False)
    for s in(-1,1):torus(.26,.085,la,parent=K,loc=(s*.27,0,.52),rot=(R(90),0,0))
    for s in(-1,1):
        roue(.36,la,w,(s*.95,-.1,1.05),(0,s*(a if EN.P is not None else .2),R(90)),8,.09,fe_);roue(.36,la,w,(s*.95,.95,1.05),(0,s*(a if EN.P is not None else .2),R(90)),8,.09,fe_)
        for y,k in((-.15,0),(.95,.5)):
            dy,dz=EN.pas((0 if s<0 else .5)+k,.36,.42);tube([(s*.95,y,1.0),(s*1.0,y+dy*.5,.55+dz*.6)],.12,fe_,parent=W,smooth=False);tube([(s*1.0,y+dy*.5,.55+dz*.6),(s*.98,y-.1+dy,.2+dz)],.17,cu,parent=W,smooth=False);ball(la,lambda d:d*.17,parent=W,loc=(s*1.0,y+dy*.5,.55+dz*.6),nu=24,nv=14);box(.42,.62,.2,.06,dk,parent=W,loc=(s*.98,y-.2+dy,.12+dz))
    P_=[(.18*math.cos(t)*(1-t/26)+.1*S(.1)*t/9,1.35+.09*t,1.0+.18*math.sin(t)*(1-t/26)+.03*t) for t in np.linspace(0,12.5,46)];tube(P_,.05,fe_,parent=w,res=3);b=P_[-1];spike(w,b,(b[0]+.05,b[1]+.5,b[2]+.3),.22,la,4)
    H=tete(w,(0,-.8,2.0+.04*S(.2,2)),.86,'#cf7f45','#8a4f30','#e8c27a','#87979c','#5fe0c8',None,bois=False,rx=6+4*S(.3,2),ry=5*S(0))
    for s in(-1,1):roue(.24,la,H,(s*.92,.05,.32),(0,s*a,R(90)),8,.07,fe_)
    lathe([(.14,0),(.12,.5),(.19,.52),(.19,.62),(0,.62)],dk,parent=H,loc=(0,.25,.6))
    for i in range(3):r=.13+.06*i;q=.05*S(.3*i);ball(clay('#eef2f2'),lambda d:d*[r*1.1,r,r*.85],parent=H,loc=(.05*i+q,.3+.1*i,1.36+.24*i),nu=24,nv=14)
EN.TOUS.update(marron=(marron,1.65),marron2=(marron2,1.2),sucre=(sucre,1.7),sucre2=(sucre2,1.65),rouage=(rouage,1.75))
# ---------------------------------------------------------------- boss
def renard(w):
    """Le renard aux neuf feuilles : assis haut sur ses pattes, neuf queues en éventail, chacune finie par une feuille de feu."""
    f=clay('#e0662c');cr_=clay('#fff0d6');dk=clay('#5a2a22');go=clay('#f0b83a');ro=clay('#c93a2a')
    o=blob([((0,.75,1.7),(1.15,1.35,1.2)),((0,-.05,2.3),(1.0,1.0,1.15)),((0,-.35,3.1),(.8,.75,.85)),((0,-.55,4.1),(1.05,.95,.85))]+[((s*.95,1.0,1.05),(.72,.95,.9)) for s in(-1,1)]+[p for s in(-1,1) for p in cap([(s*.55,-.45,2.2),(s*.66,-.75,1.2),(s*.66,-.85,.4)],[.5,.36,.3])]+cap([(0,-1.2,3.85),(0,-1.75,3.72)],[.5,.3]),f,w,.06,9)
    tufts(o,360,.42,.08,f,lambda p,n:p[1]>.1 and p[2]>1.0 and p[2]<3.4,(0,.6,-.8),.4)
    # Poitrail et joues crème, en grosses mèches
    for i in range(20):t=-1+2*(i%5)/4;z=3.25-.42*(i//5);x=t*(.72-.1*(i//5));tube([(x*.8,-.95+.35*t*t,z),(x,-1.18+.35*t*t,z-.25),(x*.9,-1.15+.35*t*t,z-.62)],[.2,.2,.02],cr_,parent=w)
    ball(cr_,lambda d:np.c_[d[:,0]*.44,d[:,1]*.52,d[:,2]*.26],parent=w,loc=(0,-1.62,3.6),rot=(R(8),0,0));ball(dk,lambda d:d*[.17,.13,.13],parent=w,loc=(0,-2.1,3.82));ball(clay('#8f2430'),lambda d:d*[.3,.34,.06],parent=w,loc=(0,-1.72,3.4))
    fangs(w,[((s*.24,-1.95,3.5),(s*.26,-2.02,3.12),.075) for s in(-1,1)]+[((s*.38,-1.6,3.48),(s*.4,-1.66,3.25),.05) for s in(-1,1)])
    for s in(-1,1):
        for k in range(4):a=R(-35+25*k);tube([(s*.72,-.85,3.85),(s*(1.05+.1*k),-.85,3.85-.25*math.cos(a)),(s*(1.35+.18*math.sin(a)),-.75,3.75-.55*math.cos(a)+.35*k*.4)],[.24,.2,.015],cr_,parent=w)
        # Oreilles, regard, masque rouge
        tube([(s*.55,-.45,4.65),(s*.82,-.4,5.25),(s*1.08,-.3,6.0)],[.42,.32,.02],f,parent=w);tube([(s*.57,-.7,4.75),(s*.8,-.62,5.2),(s*.98,-.48,5.65)],[.2,.17,.02],dk,parent=w)
        ball(dk,lambda d:d*[.36,.15,.24],parent=w,loc=(s*.52,-1.25,4.25),rot=(0,R(-s*22),0));ball(clay('#ffd23a'),lambda d:d*[.28,.13,.17],parent=w,loc=(s*.52,-1.34,4.25),rot=(0,R(-s*22),0));ball(clay('#1c1420'),lambda d:d*[.06,.06,.16],parent=w,loc=(s*.49,-1.46,4.25));ball(clay('#ffffff'),lambda d:d*.045,parent=w,loc=(s*.49-.08,-1.49,4.33),nu=14,nv=8)
        tube([(s*.12,-1.3,4.36),(s*.5,-1.35,4.62),(s*.98,-1.0,4.78)],[.05,.12,.02],ro,parent=w);tube([(s*.7,-1.2,3.98),(s*.95,-1.05,3.95),(s*1.15,-.85,4.05)],[.07,.07,.01],ro,parent=w)
        # Pattes gantées, griffes
        ball(dk,lambda d:d*[.42,.52,.34],parent=w,loc=(s*.66,-.98,.32));ball(dk,lambda d:d*[.48,.62,.32],parent=w,loc=(s*1.2,.2,.3))
        fangs(w,[((s*.66+k*.2,-1.4,.3),(s*.66+k*.24,-1.72,.05),.08) for k in(-1,0,1)]+[((s*1.2+k*.22,-.32,.25),(s*1.2+k*.26,-.66,.04),.08) for k in(-1,0,1)],go);torus(.38,.07,go,parent=w,loc=(s*.66,-.85,.75))
    ball(ro,lambda d:d*[.12,.05,.2],parent=w,loc=(0,-1.42,4.62))
    # Neuf queues : épaisses, crème au bout, une feuille d'érable en flamme
    for i in range(9):
        t=R(-84+21*i);L=3.9+.35*math.cos(t*1.5)+(.25 if i%2 else 0);y=1.7+.18*(i%2);sg=math.sin(t);P=[(.25*sg,1.5,1.5),(sg*L*.35,y,1.6+L*.3*max(.12,math.cos(t))),(sg*L*.72,y+.1,1.7+L*.7*math.cos(t)),(sg*L*.98+.2*math.cos(i*2),y,1.8+L*math.cos(t))]
        tube(P,[.26,.5,.52,.2],clay(('#e0662c','#cf5626')[i%2]),parent=w,res=14);a,b=np.array(P[2]),np.array(P[3]);m=a*.45+b*.55;tube([tuple(m-(b-a)*.12),tuple(m),tuple(b),tuple(b+(b-a)*.28)],[.4,.54,.34,.02],cr_,parent=w,res=12)
        u=b+(b-a)*.42;feuille_erable(w,('#d8432f','#f0b83a','#f0802e')[i%3],.92,tuple(u+(0,-.12,0)),(0,math.atan2((b-a)[0],(b-a)[2]),0))
    # Corde sacrée, grelots et couronne de feuilles
    torus(.86,.15,cr_,parent=w,loc=(0,-.28,3.18),rot=(R(14),0,0));
    for i in range(14):t=i*.449;ball(ro,lambda d:d*[.07,.07,.17],parent=w,loc=(.88*math.cos(t),-.28+.86*math.sin(t),3.2+.2*-math.sin(t)),rot=(0,.6,t),nu=14,nv=10)
    for x in(-.5,0,.5):ball(go,lambda d:d*.2,parent=w,loc=(x,-1.2+.35*x*x,2.86-.05*(x==0)));tube([(x-.12,-1.38+.35*x*x,2.8),(x+.12,-1.38+.35*x*x,2.8)],.025,dk,parent=w,smooth=False)
    for i in range(5):t=R(-56+28*i);feuille_erable(w,('#f0b83a','#d8432f','#f0802e')[i%3],.55+.12*(i==2),(.72*math.sin(t),-.72,4.75+.42*math.cos(t)),(R(-10),t,0))
def guimauve(w):
    """L'ogre Guimauve : trois étages de guimauve, nappage de chocolat, sucette géante en massue."""
    a=clay('#fbe3ea');b=clay('#f4a6c0');ch=clay('#6e3c28');su=clay('#fff6ea');ro=clay('#e8455c');pe=clay('#c07a3e')
    blob([((0,.2,1.55),(1.75,1.45,1.15)),((0,.2,1.2),(1.6,1.35,.9))],b,w,.07,8);ball(a,lambda d:d*[1.72,1.42,1.0],parent=w,loc=(0,.15,2.75))
    o=blob([((0,-.05,4.15),(1.35,1.15,1.05)),((0,-.35,3.85),(1.25,1.0,.75))],a,w,.06,8)
    # Nappage qui coule
    ball(ch,lambda d:np.c_[d[:,0]*1.42,d[:,1]*1.22,np.maximum(d[:,2],.0)*.75],parent=w,loc=(0,-.02,4.62))
    for i in range(15):t=i*.4189;l=.35+.45*abs(math.sin(i*2.3))*(1 if abs(t-4.71)>.75 else .15);x,y=1.36*math.cos(t),1.17*math.sin(t);tube([(x*.92,y*.92,4.75),(x*1.02,y*1.02-.02,4.55),(x*1.02,y*1.02-.03,4.55-l)],[.2,.2,.15],ch,parent=w)
    # Cornes en sucre d'orge, cerise et chantilly
    for s in(-1,1):
        P=cr([(s*.85,.0,4.95),(s*1.5,.0,5.35),(s*1.75,-.05,6.0),(s*1.35,-.1,6.5)],5)
        for i in range(len(P)-1):r=.34*(1-.72*i/(len(P)-1));tube([tuple(P[i]),tuple(P[i+1])],[r,r*.93],(ro,su)[i%2],parent=w,smooth=False)
    for i in range(3):torus(.42-.13*i,.22-.03*i,su,parent=w,loc=(0,0,5.42+.24*i))
    ball(ro,lambda d:d*.32,parent=w,loc=(0,-.05,6.22));tube([(0,-.05,6.45),(.12,-.05,6.8),(.35,-.05,6.95)],.045,clay('#5f8f3c'),parent=w)
    # Regard furieux en réglisse, gueule pleine de morceaux de sucre
    for s in(-1,1):
        ball(su,lambda d:d*[.36,.2,.36],parent=w,loc=(s*.52,-1.2,4.3));ball(clay('#5fc8b4'),lambda d:d*[.23,.12,.24],parent=w,loc=(s*.49,-1.36,4.27));ball(clay('#1c1420'),lambda d:d*[.1,.07,.15],parent=w,loc=(s*.48,-1.45,4.27));ball(clay('#ffffff'),lambda d:d*.055,parent=w,loc=(s*.48-.09,-1.5,4.37),nu=14,nv=8)
        tube([(s*.1,-1.4,4.45),(s*.55,-1.42,4.72),(s*1.05,-1.05,4.88)],[.13,.17,.06],clay('#2c1a26'),parent=w);ball(b,lambda d:d*[.24,.1,.17],parent=w,loc=(s*.98,-1.05,3.8))
    ball(clay('#7a1f36'),lambda d:d*[.92,.35,.42],parent=w,loc=(0,-1.05,3.42));ball(clay('#f0708a'),lambda d:d*[.5,.3,.14],parent=w,loc=(0,-1.2,3.18))
    for i in range(5):x=-.64+.32*i;box(.27,.2,.27,.05,su,parent=w,loc=(x,-1.36+.32*x*x,3.68),rot=(0,R(8*x),0))
    for i in range(4):x=-.48+.32*i;box(.24,.2,.24,.05,su,parent=w,loc=(x,-1.36+.3*x*x,3.12))
    # Ceinture de berlingots, boutons, ventre
    torus(1.62,.13,ch,parent=w,loc=(0,.17,2.05),scale=(1.06,.88,1))
    for i in range(16):t=i*.3927;ball(clay(('#f5c53f','#6aa8e8','#58bf8c','#e8455c')[i%4]),lambda d:d*.17,parent=w,loc=(1.74*math.cos(t),.17+1.45*math.sin(t),2.05),nu=22,nv=14)
    for z in(2.55,3.02):ball(ro,lambda d:d*[.17,.1,.17],parent=w,loc=(0,-1.28+.1*(z-2.5),z))
    # Bras, épaulières en pain d'épices, poings
    for s in(-1,1):
        E=[(s*1.45,.0,3.1),(s*2.25,-.3,2.5),(s*2.4,-.9,2.0)] if s<0 else [(s*1.45,.0,3.1),(s*2.35,-.4,2.75),(s*2.35,-1.1,3.05)]
        for k,(p,r) in enumerate(((E[0],.6),(tuple(np.array(E[0])*.5+np.array(E[1])*.5),.58),(E[1],.58),(tuple(np.array(E[1])*.5+np.array(E[2])*.5),.6))):ball((a,b)[k%2],lambda d:d*[r,r,r*.95],parent=w,loc=p,nu=48,nv=28)
        blob([(E[2],(.66,.6,.6))]+[((E[2][0]+(-.42+.28*j),E[2][1]-.42,E[2][2]-.15),(.22,.26,.26)) for j in range(4)],a,w,.05,5)
        e=empty((s*1.62,-.05,3.55),(R(-8),R(s*28),0),1,w);lathe([(0,.3),(.62,.2),(.78,-.05),(.7,-.14),(0,0)],pe,parent=e,n=48);tube([(.7*math.cos(t),.7*math.sin(t),.08+.05*math.sin(6*t)) for t in np.linspace(0,6.28,30)],.055,su,parent=e,res=3);ball(ro,lambda d:d*.17,parent=e,loc=(0,0,.34))
        for i in(-1,0,1):ball(clay('#f5c53f'),lambda d:d*.09,parent=e,loc=(i*.36,-.38,.2),nu=16,nv=10)
        # Jambes trapues sur leurs biscuits
        blob([((s*.85,-.15,.75),(.68,.72,.65)),((s*.9,-.35,.4),(.72,.82,.4))],a,w,.06,6);lathe([(0,0),(.82,0),(.86,.1),(.8,.2),(0,.2)],pe,parent=w,loc=(s*.9,-.38,0),scale=(1,1.12,1))
        for j in(-1,0,1):ball(b,lambda d:d*[.2,.2,.18],parent=w,loc=(s*.9+j*.38,-1.1+abs(j)*.12,.36))
    # Sucette géante
    M=empty((2.42,-1.35,3.05),(R(6),R(18),0),1,w);tube([(0,0,-1.9),(0,0,1.7)],.13,su,parent=M,smooth=False);lathe([(0,-.22),(1.0,-.22),(1.14,-.1),(1.14,.1),(1.0,.22),(0,.22)],su,parent=M,loc=(0,0,2.6),rot=(R(90),0,0))
    for q,c in((0,'#e8455c'),(math.pi,'#f5a03a')):tube([(1.06*u*math.cos(u*9+q),-.24,2.6+1.06*u*math.sin(u*9+q)) for u in np.linspace(.05,1,36)],[.1+.12*i/35 for i in range(36)],clay(c),parent=M,res=3)
    torus(1.13,.1,ro,parent=M,loc=(0,0,2.6),rot=(R(90),0,0));tube([(0,-.1,1.4),(.5,-.2,1.55),(.75,-.2,1.2)],[.1,.16,.03],clay('#58bf8c'),parent=M);tube([(0,-.1,1.4),(-.5,-.2,1.5),(-.7,-.2,1.1)],[.1,.16,.03],clay('#58bf8c'),parent=M)
def vapeur(w):
    """Le taureau à vapeur : une locomotive sur quatre pattes, foyer en guise de gueule."""
    cu=clay('#cf7f45');cd=clay('#a8562f');la=clay('#f0c04f');fe_=clay('#7f8f98');dk=clay('#3f3a48');ro=clay('#d8432f');fu=clay('#eef2f2')
    # Chaudière
    lathe([(0,-1.9),(1.0,-1.9),(1.42,-1.5),(1.55,-.8),(1.55,1.2),(1.35,1.75),(.8,2.1),(0,2.2)],cu,parent=w,loc=(0,.4,2.55),rot=(R(-90),0,0),soft=False,sharp=50)
    for y in(-.75,.1,.95):
        torus(1.57,.12,la,parent=w,loc=(0,.4+y,2.55),rot=(R(90),0,0))
        for i in range(18):t=i*.349;ball(dk,lambda d:d*.06,parent=w,loc=(1.68*math.cos(t),.4+y,2.55+1.68*math.sin(t)),nu=12,nv=8)
    # Cheminées fumantes le long du dos
    for x,y,h,r in((0,-.55,1.25,.34),(-.62,.35,.85,.24),(.62,.35,.85,.24),(0,1.2,.9,.28)):
        z=3.9 if x==0 else 3.75;lathe([(r*1.25,-.2),(r*1.2,.1),(r*.85,.18),(r*.8,h),(r*1.2,h+.04),(r*1.2,h+.22),(r*.75,h+.22),(r*.7,h)],dk if x==0 else fe_,parent=w,loc=(x,y,z));torus(r*.9,.05,la,parent=w,loc=(x,y,z+h*.55))
        for i in range(4):q=r*(.85+.38*i);ball(fu,lambda d:d*[q*1.15,q,q*.85],parent=w,loc=(x+.12*i*i*.6,y+.18*i,z+h+.42+.52*i*(.7+r)),nu=32,nv=20)
    # Tête : masque de fonte, foyer rougeoyant, cornes de laiton
    H=empty((0,-1.95,2.75),(R(8),0,0),1,w)
    lathe([(0,-.55),(.8,-.55),(1.05,-.3),(1.1,.3),(.95,.6),(0,.65)],fe_,parent=H,rot=(R(-90),0,0),scale=(1,1,1),n=8,soft=False,smooth=False)
    box(1.35,1.0,.95,.16,cd,parent=H,loc=(0,-.75,-.42));box(1.1,.2,.6,.08,clay('#ff8a2a'),parent=H,loc=(0,-1.2,-.45));ball(clay('#ffd257'),lambda d:d*[.42,.1,.22],parent=H,loc=(0,-1.27,-.5))
    for i in range(5):x=-.44+.22*i;tube([(x,-1.33,-.14),(x*1.05,-1.42,-.45),(x,-1.33,-.78)],[.06,.075,.06],dk,parent=H)
    for z in(-.1,-.8):box(1.4,.22,.17,.05,la,parent=H,loc=(0,-1.27,z))
    torus(.3,.075,la,parent=H,loc=(0,-1.42,-1.02),rot=(R(80),0,0))
    for s in(-1,1):
        tube([(s*.8,.05,.45),(s*1.55,-.05,.62),(s*2.1,-.35,1.0),(s*2.15,-.85,1.55)],[.36,.3,.21,.015],la,parent=H);torus(.37,.08,dk,parent=H,loc=(s*1.0,.03,.5),rot=(0,R(80),0));torus(.3,.06,cd,parent=H,loc=(s*1.6,-.08,.65),rot=(0,R(65),R(-s*15)))
        lathe([(0,0),(.36,0),(.4,.08),(.36,.16),(.28,.16),(.26,.1),(0,.1)],la,parent=H,loc=(s*.52,-.58,.32),rot=(R(90),0,R(s*14)));ball(clay('#5fe8d0'),lambda d:d*[.26,.1,.26],parent=H,loc=(s*.53,-.7,.32));ball(clay('#16303a'),lambda d:d*[.07,.05,.17],parent=H,loc=(s*.5,-.8,.31));ball(clay('#ffffff'),lambda d:d*.05,parent=H,loc=(s*.5-.1,-.81,.42),nu=14,nv=8)
        tube([(s*.1,-.82,.5),(s*.52,-.84,.72),(s*1.0,-.55,.84)],[.12,.17,.06],dk,parent=H);tube([(s*.38,-1.1,.02),(s*.48,-1.3,.08)],[.12,.1],dk,parent=H)
        for i in range(2):q=.16+.08*i;ball(fu,lambda d:d*[q*1.2,q,q*.8],parent=H,loc=(s*(.62+.3*i),-1.5-.1*i,.1+.06*i),nu=24,nv=14)
        # Grandes roues d'épaule et de hanche, bielle, pattes à pistons
        roue(.98,la,w,(s*1.62,-.75,2.3),(0,.2,R(90)),12,.17,ro);roue(.98,la,w,(s*1.62,1.6,2.2),(0,.5,R(90)),12,.17,ro)
        tube([(s*1.86,-.75,2.62),(s*1.86,1.6,2.5)],.13,fe_,parent=w,smooth=False)
        for y in(-.75,1.6):
            ball(la,lambda d:d*.2,parent=w,loc=(s*1.88,y,2.55));tube([(s*1.5,y,2.1),(s*1.62,y-.05,1.35)],.42,cu,parent=w,smooth=False);torus(.43,.08,la,parent=w,loc=(s*1.6,y-.04,1.5));tube([(s*1.62,y-.05,1.4),(s*1.62,y-.1,.6)],.24,fe_,parent=w,smooth=False);lathe([(.62,0),(.6,.3),(.42,.55),(.3,.72),(0,.75)],dk,parent=w,loc=(s*1.62,y-.12,0),n=40);torus(.5,.07,la,parent=w,loc=(s*1.62,y-.12,.42))
    # Manomètre, tuyaux, soupape, queue-ressort
    for s in(-1,1):tube([(s*.9,1.7,3.6),(s*1.3,2.1,3.2),(s*1.2,2.4,2.3),(s*.6,2.5,1.9)],.16,la,parent=w);ball(cd,lambda d:d*.2,parent=w,loc=(s*.9,1.7,3.6))
    P=[(.32*math.cos(t)+.03*t,2.5+.07*t,2.6+.32*math.sin(t)+.05*t) for t in np.linspace(0,19,60)];tube(P,.085,fe_,parent=w,res=3);b=P[-1];roue(.42,la,w,(b[0],b[1],b[2]+.2),(0,.3,R(30)),8,.1)
    lathe([(0,0),(.4,0),(.44,.08),(.4,.16),(0,.12)],la,parent=w,loc=(0,-1.62,3.75),rot=(R(62),0,0));ball(clay('#fff6ea'),lambda d:d*[.33,.33,.04],parent=w,loc=(0,-1.69,3.8),rot=(R(62),0,0));tube([(0,-1.76,3.8),(.16,-1.78,3.98)],.03,ro,parent=w,smooth=False)
NEUFS3=dict(renard=(renard,9.6,3.75,60,0),guimauve=(guimauve,8.4,3.75,64,.3),vapeur=(vapeur,8.0,3.6,66,0))
if __name__=='__main__':
    a=sys.argv[1];E='essai' in sys.argv;q=[x for x in sys.argv[2:] if x!='essai'];q=q[0].split(',') if q else None
    if a=='boss':
        for k,(f,wd,cz,un,cx) in NEUFS3.items():
            if q and k not in q:continue
            lib._g=np.random.default_rng(3);reset();root=empty((0,0,0),(0,0,R(-36 if k=='renard' else -42)));f(root);prend('b_'+k,cx+.2,cz-.1,wd*1.12,units=un,res=.7 if E else 1.35,samples=12 if E else 36)
    if a=='mob':
        for k in q or('marron','marron2','sucre','sucre2','rouage'):EN.P=None;f,cz=EN.TOUS[k];lib._g=np.random.default_rng(3);reset();root=empty((0,0,0),(0,0,R(-42)));f(root);prend('m_'+k,.12,cz,5.3,units=32,res=1.5 if E else 2,samples=10 if E else 40,ground=k!='marron2')
    if a=='bam':
        for k in q:
            i,s=map(int,k.split('_'));reset();w=MONDES[i];(bambou2 if s>3 or i>9 else monde.bambou)(w,s);prend(f'tree{i}_{s}',.1,1.42 if s!=5 else 1.5,3.0 if s!=5 else 3.7,units=100,pitch=20,res=1.0,samples=14 if E else 40)
    if a=='sol':
        for k in q:monde.sol(int(k))
