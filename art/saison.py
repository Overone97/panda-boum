# Récompenses de la saison classée : python saison.py [phenix] [phenixb] [phenixo] [or] [essai], puis python emballe_un.py p_phenix …
import sys
import skins,copains
from skins import *
from icones2 import plate
import lib
def plumes(par,b,q,r,col,nerf='#ffe08a',creux=(0,0,.15)):
    """Une plume plate, nervure claire : b départ, q pointe."""
    b,q=np.array(b,float),np.array(q,float);d=q-b;L=np.linalg.norm(d);u=d/L;m=(b+q)/2+np.array(creux)*L;n=np.cross(u,[0,1,0]);n/=np.linalg.norm(n)+1e-6;V=[];K,S=12,14
    for j in range(S):
        t=j/(S-1);o=(1-t)**2*b+2*t*(1-t)*m+t*t*q;w=r*(.4+2.3*t*(1-t)+.2*t)*(1 if t<.8 else max(.04,1-((t-.8)/.2)**2))
        for k in range(K):h=2*math.pi*k/K;V.append(o+n*math.cos(h)*w+np.array([0,1,0])*math.sin(h)*w*.3)
    mesh(V,grid(K,S),c(col),parent=par)
    g=lambda t:tuple((1-t)**2*b+2*t*(1-t)*m+t*t*q+np.array([0,-r*.28,0]));tube([g(.1),g(.45),g(.85)],[.035,.03,.012],c(nerf),parent=par)
FEU=['#c8322c','#ea6a2a','#f5a62e','#ffd257']
# Trois versions de la même tenue : feu (rang Or), glace (rang Rubis), or (rang Légende). [plumes, habit, heaume, métal, métal clair, ventre, joyau]
VERS=dict(phenix=(FEU,'#a82a30','#b52d30','#ffc23a','#ffd257','#f3dfa8','#5fd8c8'),
 phenixb=(['#2b49b8','#3f86e0','#5fc4ee','#bdf0ff'],'#2c3f9a','#3350b4','#cfdcf0','#eef5ff','#d3e6fb','#ff7fb0'),
 phenixo=(['#d08a14','#f0b02a','#ffd65a','#fff3c0'],'#c9861a','#e2a21f','#fff0b8','#fff8dc','#fff0c0','#e2404a'))
def phenix(v='phenix'):
    """Tenue de la saison du Phénix : heaume à crête de feu, ailes, plastron doré."""
    reset();root=empty((0,0,0),(0,0,YAW));P,ma,he,me,mc,ve,jo=VERS[v]
    bodyp(root,1.04,ma,ve);H,hit=face(root,2.12,dict(lid=(.38,.36),gaze=(.12,.02),iris='#ff9a2a',mouth='smirk'))
    # Ailes déployées dans le dos, trois rangs
    for s in(-1,1):
        for i in range(6):a=R(74-20*i);L=2.15-.17*i;b=(s*.35,.62,1.3-.04*i);plumes(root,b,(b[0]+s*L*math.cos(a)*.95+s*.25,.95,b[2]+L*math.sin(a)),.27,P[i%2])
        for i in range(5):a=R(64-21*i);L=1.35-.1*i;b=(s*.35,.5,1.27-.04*i);plumes(root,b,(b[0]+s*L*math.cos(a)*.95+s*.25,.7,b[2]+L*math.sin(a)),.22,P[2+i%2],'#fff3c8')
    # Traîne
    for i,x in enumerate((-.75,-.3,.15,.6)):plumes(root,(x*.3,.6,.7),(x*1.5-.2,1.5,.12),.2,P[i%3])
    # Heaume : calotte, bandeau, bec, crête
    e=demi(H,he,.9,.32,(1.07,1.02),-6);bord(e,mc,1.08,.085)
    b=empty((0,-1.0,.3),(R(-14),0,0),1,e);lathe([(.26,-.08),(.22,.12),(.1,.36),(0,.46)],c(me),parent=b,rot=(R(118),0,0));ball(c(jo),lambda d:d*[.13,.1,.16],parent=b,loc=(0,-.1,.27))
    for s in(-1,1):
        tube([(s*.16,-1.0,.36),(s*.55,-.92,.46),(s*.95,-.5,.62),(s*1.3,-.2,1.05)],[.05,.11,.1,.01],c(mc),parent=e)
        for i in range(3):plumes(e,(s*.95,.1,.2+.12*i),(s*(1.55-.12*i),.45,.5+.42*i),.17,P[(i+1)%4])
    for i in range(6):t=R(-34+27*i);p=(0,-.72*math.cos(t+.4),.62+.32*math.sin(t+.55));q=(0,-.75+.62*i,2.05-.05*(i-1.5)**2-.12*i);plumes(e,(.0,-.45+.24*i,.72-.05*i),(-.1+.05*i,-.5+.5*i,1.95-.06*(i-1)**2),.2,P[i%4])
    # Plastron, épaules, ceinture
    epaul(me,he,1.02)
    for r_ in range(4):
        n=(3,4,3,2)[r_]
        for i in range(n):x=(i-(n-1)/2)*.27;z=1.2-.2*r_;ball(c([mc,'#f5a62e'][r_%2]),lambda d:np.c_[d[:,0]*.18,d[:,1]*.07,d[:,2]*.2],parent=root,loc=(x,-.68-.06*r_+.25*x*x+(.03 if r_>2 else 0),z),rot=(R(12),0,0),nu=24,nv=14)
    ceint(root,mc,.5,.79,1,.08);ball(c(jo),lambda d:d*[.15,.09,.15],parent=root,loc=(0,-.82,.5))
    arm((-.62,-.32,1.34),(-.83,-.62,1.05),(-.3,-.98,.82),.21,ma);arm((.64,-.2,1.3),(.85,-.5,1.05),(.5,-.9,.85),.19,ma)
def dore():
    """Le Panda Doré, le légendaire : un empereur céleste en or, porté par un nuage, un soleil dans le dos."""
    reset();root=empty((0,0,.55),(0,0,YAW));br='#5a2a14';OR,CL,BL='#ffbe2a','#ffe07a','#fff6dc';J,JC='#1f9c72','#7be6b8'
    bodyp(root,1.04,'#b8261f',BL,br);H,hit=face(root,2.12,dict(lid=(.3,.3),gaze=(.1,.04),iris='#2fd39a',mouth='smirk',fur='#ffcb3d',noir=br))
    # Soleil : deux anneaux et des rayons de plumes, longs et courts
    so=empty((0,.95,2.0),(R(-6),0,0),1,root)
    for i in range(20):
        a=2*math.pi*i/20+.08;l=2.55 if i%2==0 else 2.0;u=(math.sin(a),math.cos(a));plumes(so,(u[0]*1.45,.05*(i%2),u[1]*1.45),(u[0]*l,.12,u[1]*l),.24 if i%2==0 else .17,['#ff9a1f',CL][i%2],'#fff6d0',(0,.1,0))
    torus(1.5,.13,c(OR),parent=so,loc=(0,-.05,0),rot=(R(90),0,0));torus(1.24,.07,c(JC),parent=so,loc=(0,-.08,0),rot=(R(90),0,0))
    for i in range(8):a=2*math.pi*i/8;ball(c([J,'#fff0b0'][i%2]),lambda d:d*[.13,.1,.13],parent=so,loc=(1.5*math.sin(a),-.2,1.5*math.cos(a)))
    # Couronne impériale : bandeau, sept pointes, grand joyau de jade, deux bois de dragon
    e=demi(H,'#c8322c',.8,.42,(1.04,1.0),-6);bord(e,OR,1.06,.11)
    for i in range(7):
        t=R(-78+26*i);h=.95-.14*abs(i-3);b=(1.03*math.sin(t),-1.0*math.cos(t),.5);plumes(e,b,(b[0]*1.18,b[1]*1.08,.55+h),.2,[OR,CL][i%2],'#fff6d0',(0,0,0));ball(c([J,'#ff6a5a'][i%2]),lambda d:d*[.075,.06,.075],parent=e,loc=(b[0]*1.2,b[1]*1.12,.6+h))
    ball(c(J),lambda d:d*[.2,.12,.25],parent=e,loc=(0,-1.13,.62));ball(c('#d8fff0'),lambda d:d*[.06,.04,.08],parent=e,loc=(-.06,-1.25,.7))
    for s in(-1,1):
        tube([(s*.7,-.3,.7),(s*1.05,-.25,1.15),(s*1.2,-.1,1.7),(s*1.55,0,2.0)],[.13,.11,.08,.015],c(BL),parent=e);tube([(s*1.12,-.2,1.35),(s*1.42,-.25,1.45),(s*1.6,-.3,1.7)],[.07,.05,.01],c(BL),parent=e)
    # Cape, épaulières, plastron, ceinture de jade
    for i,x in enumerate((-.95,-.5,0,.5,.95)):plumes(root,(x*.55,.55,1.35),(x*1.5,1.45,.0),.4,['#c8322c','#a51f22'][i%2],OR,(0,.1,.1))
    epaul(OR,CL,1.1)
    for r_ in range(3):
        n=(3,4,3)[r_]
        for i in range(n):x=(i-(n-1)/2)*.29;z=1.2-.22*r_;ball(c([OR,CL][r_%2]),lambda d:np.c_[d[:,0]*.19,d[:,1]*.08,d[:,2]*.2],parent=root,loc=(x,-.7-.06*r_+.25*x*x,z),rot=(R(12),0,0),nu=24,nv=14)
    ceint(root,J,.5,.8,1,.1);ball(c(OR),lambda d:d*[.24,.1,.24],parent=root,loc=(0,-.84,.5));ball(c(JC),lambda d:d*[.13,.1,.13],parent=root,loc=(0,-.95,.5))
    # Sceptre à étoile
    tube([(1.25,-.95,-.1),(1.3,-.95,1.2),(1.35,-.95,2.3)],[.07,.07,.07],c('#8a1f1c'),parent=root);torus(.36,.07,c(OR),parent=root,loc=(1.36,-.95,2.68),rot=(R(90),0,0));etoile(root,(1.36,-1.0,2.68),(0,0,0),.36,BL)
    for i in range(3):plumes(root,(1.36,-.95,2.3),(1.75+.12*i,-.9,1.95-.22*i),.1,['#ff6a3a',JC,OR][i])
    arm((-.62,-.32,1.34),(-.95,-.6,1.2),(-1.05,-.85,1.6),.21,'#b8261f');arm((.64,-.2,1.3),(.95,-.55,1.15),(1.24,-.95,1.25),.2,'#b8261f')
    # Nuage de bon augure
    for x,y,z,r_ in((-1.15,-.1,-.12,.55),(-.45,-.5,-.18,.62),(.4,-.5,-.18,.64),(1.15,-.15,-.12,.55),(0,.3,-.15,.7),(-1.65,.1,-.2,.36),(1.7,.05,-.2,.38)):ball(c(['#fffaf0','#ffeec2'][int(abs(x)*10)%2]),lambda d,r=r_:d*[r*1.12,r,r*.62],parent=root,loc=(x,y,z))
    for s in(-1,1):tube([(s*1.0+.42*math.cos(t)*(1-t/9),-1.02,-.1+.42*math.sin(t)*(1-t/9)) for t in[k*.55 for k in range(12)]],[.06]*12,c(OR),parent=root)
# ── La Grande Roue ── le disque tourne dans le jeu, le cadre et la flèche ne bougent pas. Mêmes angles que ROUE dans 81-saison.js
PARTS=['#3fae7a','#f7ecd2','#e2613a','#ffd98a','#3f7fc4','#f7ecd2','#c8323c','#ffd98a'];OR_DEG=16
def quartier(a0,a1,col,r=2.62,y=0,b=.13):
    """Une part de pâte bombée, a0 à a1 en degrés depuis le haut, dans le sens des aiguilles."""
    K,N=26,22;V=[];F=[]
    for j in range(K):
        q=.32+(r-.32)*j/(K-1)
        for i in range(N):
            t=i/(N-1);g=.022/q;a=R(a0)+g+(R(a1)-R(a0)-2*g)*t;e=min(t,1-t)*(R(a1)-R(a0))*q;d=min(e,r-q,.2)/.2;V.append((q*math.sin(a),y-.1-b*math.sqrt(max(0,1-(1-d)**2)),q*math.cos(a)))
    for j in range(K-1):
        for i in range(N-1):k=j*N+i;F.append((k,k+1,k+1+N,k+N))
    mesh(V,F,c(col))
def roue():
    reset();lathe([(0,-.12),(2.66,-.12),(2.7,0),(2.66,.12),(0,.12)],c('#7a3a1c'),rot=(R(90),0,0));a=OR_DEG/2;p=(360-OR_DEG)/8
    for i,h in enumerate(PARTS):quartier(a+p*i,a+p*(i+1),h)
    quartier(-OR_DEG/2,OR_DEG/2,'#ffbe1e',b=.2)
def cadre():
    """Couronne dorée, lumières, moyeu de jade et flèche."""
    reset();w=empty((0,0,0));torus(2.86,.24,c('#b8261f'),parent=w,rot=(R(90),0,0));torus(2.66,.09,c('#ffc23a'),parent=w,loc=(0,-.2,0),rot=(R(90),0,0));torus(3.06,.09,c('#ffc23a'),parent=w,loc=(0,-.1,0),rot=(R(90),0,0))
    for i in range(16):a=2*math.pi*(i+.5)/16;ball(c(['#fff6cf','#ffd257'][i%2]),lambda d:d*.12,parent=w,loc=(2.86*math.sin(a),-.27,2.86*math.cos(a)),nu=30,nv=18)
    for s in(-1,1):
        for i in range(5):a=R(118+16*i)*s;plumes(w,(3.0*math.sin(a),.1,3.0*math.cos(a)),(3.62*math.sin(a),.05,3.62*math.cos(a)),.19,FEU[i%4])
        for i in range(3):a=R(24+17*i)*s;plumes(w,(2.98*math.sin(a),.1,2.98*math.cos(a)),(3.55*math.sin(a),.05,3.55*math.cos(a)),.2,FEU[(i+1)%4])
    lathe([(0,-.1),(.5,-.1),(.56,0),(.5,.16),(.3,.26),(0,.28)],c('#ffc23a'),parent=w,loc=(0,-.24,0),rot=(R(90),0,0));ball(c('#2ba077'),lambda d:d*[.28,.14,.28],parent=w,loc=(0,-.5,0));ball(c('#d8fff0'),lambda d:d*[.08,.04,.06],parent=w,loc=(-.09,-.64,.11))
    lathe([(.0,-.16),(.42,-.16),(.5,0),(.42,.16),(0,.16)],c('#ffc23a'),parent=w,loc=(0,-.35,3.05),rot=(R(90),0,0));plate([(-.3,3.02),(.3,3.02),(.05,2.12),(-.05,2.12)],.2,.08,c('#fff3c8'),parent=w,loc=(0,-.5,0));ball(c('#2ba077'),lambda d:d*[.21,.12,.21],parent=w,loc=(0,-.62,3.05))
if __name__=='__main__':
    A=sys.argv[1:];es='essai' in A
    if 'or' in A:dore();prend('sa_or',.1,2.45,6.8,units=30,pitch=8,res=2 if es else 3.4,samples=10 if es else 48)
    for v in VERS:
        if v in A:phenix(v);prend('p_'+v,.05,2.2,6.0,units=46,res=1.0 if es else 1.75,samples=10 if es else 40)
    q=dict(units=46,pitch=0,ground=False,res=1.0 if es else 2.0,samples=10 if es else 40)
    if 'roue' in A:roue();prend('sa_roue',0,0,5.5,**q);cadre();prend('sa_cadre',0,0,7.7,**q)
