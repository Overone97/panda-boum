# Récompenses de la saison classée : python saison.py [phenix] [phenixb] [phenixo] [or] [essai], puis python emballe_un.py p_phenix …
import sys
import skins,copains
from skins import *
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
    """Le Panda Doré, le légendaire : un bébé panda tout en or qui suit le chef."""
    reset();root=empty((0,0,0),(0,0,YAW));br='#8a4a16';ma='#d98f1e'
    bodyp(root,1.02,ma,'#ffe08a',br);H,hit=face(root,1.98,dict(gaze=(.14,.1),eye=(.23,.275),iris='#3fae7a',mouth='open',fur='#ffc93a',noir=br,cheek=.15))
    # Couronne de laurier en jade, étoile au front
    for s in(-1,1):
        for i in range(6):
            a=R(20+25*i)*s;e=empty((1.09*math.sin(a),-1.02*math.cos(a),.52+.1*math.cos(a)),(R(-22),R(38*s),a),1,H);ball(c(['#3fae7a','#6fd0a0'][i%2]),lambda d:np.c_[d[:,0]*.15*(1-.4*d[:,2]),d[:,1]*.055,d[:,2]*.27],parent=e,loc=(0,0,.16))
    torus(1.06,.05,c('#2f8a5e'),parent=H,loc=(0,0,.55),scale=(1,.95,1),rot=(R(-6),0,0));etoile(H,(0,-1.2,.72),(R(-12),0,0),.32,'#fff0b0')
    foulard(root,'#d0382f',1.3,.6,.12)
    # Petites étoiles cousues, qui tournent autour de lui
    for i in range(7):a=i*2*math.pi/7+.3;etoile(root,(1.55*math.sin(a),-1.45*math.cos(a)*.8+.1,.75+.5*math.sin(a*2)),(0,0,-YAW),.17+.05*(i%2),['#fff0b0','#ffd257'][i%2])
    arm((-.6,-.32,1.3),(-.95,-.55,1.25),(-1.05,-.75,1.62),.2,br);arm((.62,-.2,1.28),(.82,-.5,1.0),(.45,-.9,.85),.19,br)
if __name__=='__main__':
    A=sys.argv[1:];es='essai' in A
    if 'or' in A:dore();prend('sa_or',.0,1.8,4.9,units=24.5,pitch=12,res=2.2 if es else 4,samples=10 if es else 48)
    for v in VERS:
        if v in A:phenix(v);prend('p_'+v,.05,2.2,6.0,units=46,res=1.0 if es else 1.75,samples=10 if es else 40)
