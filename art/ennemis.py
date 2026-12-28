# Les huit petits ennemis de la Chasse et de la Pagode : un petit dragon par monde, chacun taillé pour son geste.
# python ennemis.py [bambou,lanterne,...] [essai]
from boss import *
import lib
G_='#e8a838'
# Démarche : P est le moment du pas, de 0 à 1 (None : la pose de référence). Chaque dragon a son allure, en NF images qui bouclent
P=None;NF=8
def S(f=0,k=1):return 0 if P is None else math.sin(2*math.pi*(k*P+f))
def pas(f,L,h):
    """Un pied : posé, il recule avec le sol ; levé, il revient devant. Rend (avant-arrière, hauteur)."""
    if P is None:return 0,0
    p=(P+f)%1;return (-L+4*L*p,0) if p<.5 else (L*math.cos(math.pi*(p-.5)*2),h*math.sin(math.pi*(p-.5)*2))
def corps(w,z=.07,roll=3,pitch=0,x=0):
    """Tout ce qui n'est pas une patte : monte à chaque pas, penche du côté de l'appui."""
    return empty((x*S(.0),0,0 if P is None else z*(.5+.5*S(.12,2))),(R(pitch*S(.1,2)),R(roll*S(0)),0),1,w)
def tete(root,loc,s,peau,fonce,ventre,corne,oeil,criniere=None,bois=True,rx=6,moust=None,ry=0):
    """Tête de petit dragon : gros yeux fâchés, museau court, crocs, cornes, moustaches."""
    H=empty(loc,(R(rx),0,R(ry)),s,root);p=clay(peau);f=clay(fonce)
    blob([((0,.12,.05),(.82,.76,.7)),((0,-.55,-.1),(.6,.52,.4)),((0,-.86,-.06),(.46,.34,.3))]+[((k*.4,-.35,.42),(.3,.32,.26)) for k in(-1,1)],p,H,.045,8)
    ball(clay(ventre),lambda d:np.c_[d[:,0]*.46,d[:,1]*.56,np.minimum(d[:,2],.35)*.26],parent=H,loc=(0,-.5,-.52),rot=(R(12),0,0));ball(clay('#8f2430'),lambda d:d*[.42,.5,.13],parent=H,loc=(0,-.56,-.36))
    fangs(H,[((k*.32,-1.0,-.24),(k*.35,-1.06,-.6),.085) for k in(-1,1)]+[((k*.14,-1.14,-.24),(k*.14,-1.17,-.42),.055) for k in(-1,1)]+[((k*.24,-.98,-.5),(k*.24,-1.03,-.3),.05) for k in(-1,1)],clay('#fff3d6'))
    for k in(-1,1):
        ball(f,lambda d:d*[.12,.1,.1],parent=H,loc=(k*.19,-1.13,.12))
        ball(clay('#fffbea'),lambda d:d*[.27,.17,.27],parent=H,loc=(k*.4,-.62,.42));ball(clay(oeil),lambda d:d*[.18,.08,.19],parent=H,loc=(k*.38,-.77,.4));ball(clay('#1c1420'),lambda d:d*[.075,.05,.13],parent=H,loc=(k*.37,-.845,.4));ball(clay('#ffffff'),lambda d:d*[.045,.03,.05],parent=H,loc=(k*.37-.06,-.88,.48))
        tube([(k*.1,-.86,.5),(k*.4,-.82,.7),(k*.78,-.5,.84)],[.09,.14,.04],f,parent=H)
        c=clay(corne);A=[(k*.4,.1,.55),(k*.62,.3,1.0),(k*.86,.35,1.4),(k*.8,.3,1.85)];tube(A,[.17,.15,.11,.015],c,parent=H)
        if bois:tube([A[1],(k*1.0,.15,1.15),(k*1.2,.1,1.45)],[.11,.09,.015],c,parent=H)
        ball(p,lambda d:np.c_[d[:,0]*.34,d[:,1]*.1,d[:,2]*.17],parent=H,loc=(k*.95,.1,.25),rot=(0,R(k*-25),R(k*20)))
        if moust:tube([(k*.36,-1.02,.0),(k*.85,-1.2,.12),(k*1.2,-1.0,-.2),(k*1.55,-1.1,0)],[.07,.06,.045,.012],clay(moust),parent=H,res=12)
    if criniere:
        for i in range(9):
            t=R(-100+25*i);x,z=math.sin(t),math.cos(t);l=.62+.18*(i%2);tube([(x*.55,.25,.55*z),(x*(.55+l*.55),.55,z*(.55+l*.55)+.06),(x*(.5+l),.85,z*(.55+l)+.18)],[.2,.18,.015],clay(criniere[i%len(criniere)]),parent=H)
    return H
def patte(w,a,b,c,r,m,g='#fff3d6',n=3,s=.12):
    blob(cap([a,b,c],[r,r*.8,r*.85]),m,w,.05,4)
    for i in range(n):x=(i-(n-1)/2)*r*.75;tube([(c[0]+x,c[1]-r*.4,c[2]),(c[0]+x*1.2,c[1]-r*1.25,c[2]-.02),(c[0]+x*1.3,c[1]-r*1.7,c[2]-s)],[s,s*.85,.01],clay(g),parent=w)
# 1. Bambouseraie : prend son élan, cornes en avant
def bambou(W):
    w=corps(W,.13,5,2)
    p,f,v='#6fb23e','#3f7a2c','#eadf9a';m=clay(p)
    blob([((0,.25,1.15),(.72,.8,.72)),((0,-.25,1.35),(.58,.55,.62))],m,w,.05,6);ball(clay(v),lambda d:d*[.5,.3,.55]*(1+.03*np.sin(18*d[:,2]))[:,None],parent=w,loc=(0,-.62,1.12))
    for s in(-1,1):
        y,z=pas(0 if s<0 else .5,.46,.42);b=.45*S(.25 if s>0 else .75)
        patte(W,(s*.5,.35,.85),(s*.72,.1+y*.45-z*.35,.5+z*.55),(s*.68,-.2+y,.2+z),.27,m);patte(w,(s*.5,-.35,1.4),(s*.95,-.7+b*.3,1.2),(s*.9,-1.15+b*.5,1.35+b*.45),.2,m)
        for j in range(3):leaf(w,(s*(.35+.1*j),.6+.28*j,1.75-.2*j),(0,R(-35*s if s>0 else 215),R(25*j)),.42,'#8fce4a')
    q=.28*S(.1);Q=[(0,.85,1.0),(.15+q*.5,1.5,.85),(.5+q,2.0,1.1),(.7+q*1.3,2.1,1.65)]
    for a,b,r in zip(Q,Q[1:],(.3,.24,.18)):
        tube([a,b],[r,r*.86],clay('#8cc84a'),parent=w,smooth=False);o=torus(r*.95,.06,clay('#c9dd74'),parent=w,loc=b);o.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('Z','Y').to_euler()
    for a in(-30,20,75):leaf(w,(.72+q*1.35,2.1,1.75),(0,R(-90+a),0),.42,'#5fa836')
    H=tete(w,(0,-.6,2.2),.92,p,f,v,'#d9b36a','#ffb52e',('#8fce4a','#5fa836'),rx=16+4*S(.3,2))
    torus(.86,.09,clay('#d0382f'),parent=H,loc=(0,.12,.12),rot=(R(78),0,0))
# 2. Marché de nuit : un lampion qui zigzague
def lanterne(w):
    a_=S();e=empty((0,0,.75+.1*S(.5)),(R(3*S(.2)),0,0),1,w)
    ball(clay('#e0432f'),lambda d:np.c_[d[:,0],d[:,1],d[:,2]*.82]*(1.05+.05*np.cos(12*np.arctan2(d[:,1],d[:,0])))[:,None],nu=192,parent=e,loc=(0,.25,.75))
    for z,r in((1.55,.5),(-.08,.5),(-.22,.36)):lathe([(0,-.1),(r,-.1),(r,.1),(0,.1)],clay(G_),n=40,parent=e,loc=(0,.25,z))
    for i in range(5):tube([((i-2)*.12,.25,-.3),((i-2)*.16+.09*S(.1*i),.22,-.62)],[.07,.035],clay('#ffd257'),parent=e)
    ball(clay('#ffcf4a'),lambda d:d*[.42,.1,.42],parent=e,loc=(0,-.78,.55));ball(clay('#e0432f'),lambda d:d*[.18,.08,.18],parent=e,loc=(0,-.87,.55))
    q=[.22*S(-.16*i) for i in range(5)];tube([(0,1.2,.6),(.4+q[1]*.6,1.8,.3),(-.1+q[2],2.3,.7),(.5+q[3],2.7,1.2),(.2+q[4]*1.3,2.9,1.7)],[.26,.24,.2,.16,.03],clay('#8a4fb8'),parent=e,res=14)
    for i,(x,y,z) in enumerate(((.42+q[1]*.6,1.8,.55),(-.08+q[2],2.3,.95),(.5+q[3],2.68,1.42))):spike(e,(x,y,z-.1),(x,y+.15,z+.42),.15,clay('#ffd257'),6,True)
    for s in(-1,1):
        pl=[(0,0),(.5,.55,1),(1.05,.6),(.9,.2,1),(1.0,-.15),(.55,-.1,1)];q=[(s*x[0],*x[1:]) for x in pl];A=empty((s*.85,.5,.9),(0,R(-s*(52*a_+6*abs(a_))),0),1.12 if P is not None else 1,e);plate(q,.03,.05,clay('#f2a53a'),parent=A,loc=(0,0,0),rot=(0,0,R(s*25)))
        tube([(s*.1,0,.1),(s*.65,-.18,.55),(s*1.0,-.35,.6)],[.07,.06,.03],clay('#8a4fb8'),parent=A)
    tete(e,(0,-.45,1.75),.86,'#8a4fb8','#55307c','#f3d9a0',G_,'#5fe0c0',('#ff8a3a','#ffd257'),rx=4,moust='#ffd257')
# 3. Montagne : une boule de neige à pics qui prend de la vitesse
def givre(W):
    w=corps(W,.05,7,0,.12)
    n=clay('#f2f6fb');b=clay('#6f9fd8')
    o=blob([((0,.45,1.05),(1.15,1.2,1.0)),((0,-.35,1.2),(.9,.7,.85))],n,w,.06,8);tufts(o,420,.34,.09,n,lambda p,q:p[2]>.6,(0,.6,-.5),.5)
    for i,(x,y,z,l) in enumerate(((0,.1,1.9,1.0),(-.45,.55,1.8,.85),(.5,.5,1.8,.85),(0,.95,1.75,1.0),(-.6,1.2,1.4,.7),(.6,1.2,1.4,.7),(0,1.5,1.25,.7))):spike(w,(x,y,z),(x*1.5,y+.45,z+l),.26,clay(('#8fdcf2','#b9ecf7')[i%2]),6)
    for s in(-1,1):
        p=0 if P is None else (P+(0 if s<0 else .5))%1;u=p*2 if p<.5 else 2-2*p;u=u*u*(3-2*u) if P is not None else 0;dx,dy,dz=s*.42*u,.55*u-.12*(P is not None),0 if p<.5 else .3*math.sin(math.pi*(p-.5)*2)
        patte(W,(s*.75,-.4,.8),(s*1.0+dx*.5,-.75+dy*.5,.45+dz*.6),(s*.85+dx,-1.05+dy,.25+dz),.3,b);patte(W,(s*.9,.9,.7),(s*1.15+dx*.5,.8+dy*.5,.4+dz*.6),(s*1.1+dx,.5+dy,.22+dz),.3,b)
        K=empty((s*.62+dx,-.1+dy,dz),(0,0,R(-s*16*u)),1,W);tube([(-s*.02,-1.5,.12),(0,-.1,.06),(0,1.5,.08)],[.09,.12,.06],clay('#9fdcee'),parent=K)
    H=tete(w,(0,-.85,1.65),.9,'#6f9fd8','#3f6aa8','#e6f0fa','#a8e6f5','#ffd23a',('#ffffff','#d6e6f5'),rx=6,ry=-6*S())
    torus(.92,.17,clay('#d0382f'),parent=H,loc=(0,.2,-.35),rot=(R(40),0,0));tube([(.7,-.35,-.6),(1.0+.1*S(.2),-.3+.12*S(),-1.0),(.9+.25*S(.1),-.4+.25*S(-.1),-1.35)],[.15,.17,.13],clay('#d0382f'),parent=H)
# 4. Temple : une tortue-dragon de pierre qui rentre dans sa carapace
def carapace(w,z=0):
    st=clay('#8f9486');j=clay('#3fae86')
    lathe([(0,.35),(1.25,.4),(1.42,.6),(1.34,.85),(1.05,1.35),(.6,1.72),(0,1.86)],st,n=9,soft=False,parent=w,loc=(0,.3,z),rot=(0,0,.3),smooth=False)
    lathe([(1.2,.42),(1.56,.5),(1.56,.68),(1.3,.74)],clay('#c9a868'),n=48,parent=w,loc=(0,.3,z))
    for k,(a,r,h) in enumerate(((-90,1.12,1.14),(-20,1.12,1.14),(50,1.12,1.14),(120,1.12,1.14),(195,1.12,1.14))):
        t=R(a);e=empty((r*math.cos(t),.3+r*math.sin(t),h+z),(R(52),0,t+math.pi/2),.62,w);tube([(.5*(1-u)*math.cos(u*8),.5*(1-u)*math.sin(u*8),.06) for u in np.linspace(0,.9,10)],.09,j,parent=e)
    ball(j,lambda d:d*[.34,.34,.2],parent=w,loc=(0,.3,1.85+z));g=clay('#7fae4a')
    for x,y,r in((.5,.75,.36),(-.55,.6,.3),(.05,1.0,.3)):ball(g,lambda d:d*[r,r,.14],parent=w,loc=(x,y,1.62+z),rot=(R(-25),R(x*40),0))
def pierre(W):
    m=clay('#c9a868');w=corps(W,.1,5,1.5)
    carapace(w)
    for s in(-1,1):
        for y,k in((-.65,0),(1.1,.5)):dy,dz=pas((0 if s<0 else .5)+k+.0,.4,.34);patte(W,(s*.85,y+.1,.65),(s*1.15,y+dy*.5,.42+dz*.7),(s*1.12,y-.2+dy,.22+dz),.36,m,'#6a7690')
    tube([(0,1.5,.5),(.14*S(.1),2.0,.4),(.1+.35*S(),2.35,.6)],[.24,.17,.02],m,parent=w)
    q=.13*S(.2,2);blob(cap([(0,-.7,.8),(0,-1.05-q,1.15)],[.5,.42]),m,w,.05,4)
    tete(w,(0,-1.1-q,1.55+q*.4),.84,'#c9a868','#7a6440','#f0e2b8','#8f9486','#3dd9a0',None,rx=4+4*S(.4,2),moust='#3fae86')
def pierre2(w):
    carapace(w,-.28)
    ball(clay('#33272b'),lambda d:d*[.78,.2,.34],parent=w,loc=(0,-1.14,.5))
    for s in(-1,1):ball(clay('#fffbea'),lambda d:d*[.21,.1,.21],parent=w,loc=(s*.3,-1.3,.5));ball(clay('#1c1420'),lambda d:d*[.08,.05,.13],parent=w,loc=(s*.27,-1.4,.5));tube([(s*.1,-1.38,.6),(s*.3,-1.38,.74),(s*.56,-1.26,.78)],[.05,.08,.03],clay('#7a6440'),parent=w)
# 5. Volcan : deux têtes dans la même coulée, qui se séparent
def coulee(W,r=1,x=0):
    w=corps(W,.1,6,0)
    L=clay('#4a2f3a');h=clay('#ff7a1e');y=clay('#ffc83a')
    blob([((x,.2,.75*r),(1.0*r,.95*r,.78*r)),((x,.1,.32 if P is not None else .28),((1.12 if P is not None else 1.25)*r,(1.02 if P is not None else 1.15)*r,.3))],L,w,.05,4,.35,.06)
    for i in range(7):
        t=R(-150+i*50);c,s=math.cos(t),math.sin(t);dy,dz=pas(i%2*.5,.36*r,.42*r);Q=[(x+c*1.02*r,.2+s*.97*r,.75*r),(x+c*1.2*r,.18+s*1.08*r+dy*.4,.42*r+dz*.75),(x+c*1.4*r,.15+s*1.3*r+dy,.1+dz)];tube(Q,[.15*r,.19*r,.2*r],h,parent=W);ball(h,lambda d:d*[.27*r,.27*r,.16*r],parent=W,loc=Q[-1]);tube([(p[0]*1.0+c*.05,p[1]+s*.05-.03,p[2]+.05) for p in Q],[.04,.08*r,.12*r],y,parent=W)
def braise(W):
    coulee(W,1.12);w=corps(W,.1,6,0)
    for s in(-1,1):
        q=.13*S(0 if s<0 else .5);blob(cap([(s*.45,.1,1.0),(s*.8,-.1-q,1.6+q)],[.45,.36]),clay('#4a2f3a'),w,.05,4)
        tete(w,(s*.86,-.35-q*1.4,2.0+q),.74,'#5a3844','#2e1c26','#ff9a3a','#ff8a2e','#ffd23a',('#ff6a1e','#ffc83a'),bois=False,rx=6+50*q,ry=s*16)
def braise2(W):
    coulee(W,.82);w=corps(W,.12,9,3);blob(cap([(0,.1,.7),(0,-.1,1.3)],[.45,.38]),clay('#4a2f3a'),w,.05,4)
    tete(w,(0,-.35,1.65),.84,'#5a3844','#2e1c26','#ff9a3a','#ff8a2e','#ffd23a',('#ff6a1e','#ffc83a'),bois=False,rx=6)
# 6. Marais : cuisses de grenouille et chapeau de champignon, il bondit
# Moments du bond : 0 respire, 1 respire, 2 se tasse, 3 pousse, 4 file, 5 en haut, 6 descend, 7 se reçoit
BOND=[(1,0,0,0,0),(1.03,0,0,0,0),(.8,0,-.15,.1,4),(1.12,.55,1,.4,-16),(1.1,.6,1.15,-.6,-12),(1.02,.55,.45,-.7,0),(1.06,.5,-.1,-.8,12),(.84,0,-.2,-.15,8)]
def spore(W):
    q,h,l,av,an=BOND[int(round(P*NF))%NF] if P is not None else (1,0,0,0,0);w=empty((0,0,h),(R(-an),0,0),(1/q**.5,1/q**.5,q),W)
    p='#7fa04a';m=clay(p);c=clay('#c25b8f')
    blob([((0,.35,1.0),(.8,.95,.68)),((0,-.3,1.25),(.66,.6,.6))],m,w,.05,7);ball(clay('#ead9a0'),lambda d:d*[.55,.35,.5],parent=w,loc=(0,-.66,1.05))
    for s in(-1,1):
        u=max(0,l);v=min(0,l);mi=lambda a,b:tuple(x+(y-x)*u for x,y in zip(a,b));F=mi((s*1.25,v,.16),(s*1.0,1.85,.25))
        blob(cap([(s*.7,.7,.9),mi((s*1.25,.2,1.25),(s*1.1,1.05,.85)),mi((s*1.15,.75,.4),(s*.95,1.45,.6)),F],[.42,.36,.26,.24]),m,w,.05,4)
        for k in(-1,0,1):b=(F[0]+k*.32,F[1]+(-.5+abs(k)*.12)*(1-u)+.4*u,F[2]-.06-.1*u);tube([F,b],[.16,.1],m,parent=w);ball(c,lambda d:d*.14,parent=w,loc=b)
        patte(w,(s*.5,-.4,1.0),(s*.72,-.75+av*.2,.6+max(0,-av)*.3),(s*.6,-.95+av*.6,.18+max(0,-av)*.75),.19,m,'#c25b8f',3,.09)
    H=tete(w,(0,-.55,1.85),.88,p,'#4a6330','#ead9a0','#ead9a0','#ff9a3a',None,bois=False,rx=6)
    lathe([(0,.62),(.55,.52),(1.15,.12),(1.32,-.08),(1.2,-.18),(.4,-.08),(0,-.05)],c,n=60,soft=True,parent=H,loc=(0,.2,1.02),rot=(R(-10),R(6),0));lathe([(0,0),(1.12,-.02),(1.16,-.12),(0,-.2)],clay('#f3e2c0'),n=60,parent=H,loc=(0,.2,.94),rot=(R(-10),R(6),0))
    for a,r,k in((-95,.72,.2),(-40,.85,.15),(-150,.85,.17),(30,.7,.2),(160,.6,.16),(-80,.2,.18)):t=R(a);ball(clay('#fff3d6'),lambda d:d*[k,k,k*.45],parent=H,loc=(r*math.cos(t),.2+r*math.sin(t),1.2+.52-.47*r**2),rot=(-r*math.sin(t)*.9,r*math.cos(t)*.9,0))
# 7. Lagon : un serpent de mer qui plonge
def corail(w):
    p='#1f9aa8';m=clay(p);v=clay('#ffe0a8');fl=clay('#ff8a7a')
    A=[(1.3,1.9,.9),(1.1,1.2,.35),(.2,.9,.45),(-.75,.5,.4),(-.5,-.35,.4),(.45,-.3,.65),(.5,.3,1.25),(-.1,.1,1.85),(0,-.35,2.3)];D=[(.24*S(-.15*i)*(1 if i<7 else .5),.12*S(.25-.15*i),.13*(S(-.15*i-.2)+(P is not None))) for i in range(9)];q=D[0];h=D[8]
    P_=cr([tuple(np.add(a,d)) for a,d in zip(A,D)],9);n=len(P_);r=[.14+.36*min(1,i/n*2.2) for i in range(n)];tube([tuple(q) for q in P_],r,m,parent=w,res=4)
    for i in range(3,n-3,3):q=P_[i];T=P_[i+1]-P_[i-1];T/=np.linalg.norm(T);u=np.array([q[0]*.4,q[1]*.6 if i<n*.6 else 1.0,.9]);u-=T*u.dot(T);u/=np.linalg.norm(u);a=q+u*r[i]*.8;tube([tuple(a),tuple(a+u*.26-T*.1),tuple(a+u*.42-T*.3)],[.13,.1,.012],fl,parent=w)
    for i in range(n//2,n-2,2):q=P_[i];ball(v,lambda d:d*[.3,.12,.1],parent=w,loc=(q[0],q[1]-r[i]*.92,q[2]))
    q=D[0]
    for a in(-35,10,55):tube([(1.3+q[0],1.9+q[1],.85+q[2]),(1.3+q[0]*1.3+.4*math.sin(R(a)),2.1+q[1],1.2+q[2]),(1.3+q[0]*1.7+.8*math.sin(R(a)),2.2+q[1],1.3+q[2]+.5*math.cos(R(a)))],[.14,.2,.02],fl,parent=w)
    for s in(-1,1):plate([(0,0),(s*.35,.5,1),(s*.95,.75),(s*.85,.35,1),(s*1.0,0),(s*.6,-.1,1),(s*.55,-.4),(s*.2,-.2,1)],.03,.05,fl,parent=w,loc=(s*.4+D[6][0]*.5,-.0,1.45),rot=(0,R(-s*28*S(.1)),R(s*20)))
    tete(w,(h[0],-.6+h[1],2.6+h[2]),.86,p,'#12606e','#ffe0a8','#f0665a','#ffd23a',('#ff8a7a','#ffb8a0'),rx=8+4*S(.3),ry=5*S(.1),moust='#ffe0a8')
    for i,(x,y,k) in enumerate(((-1.2,.0,.4),(1.2,-.5,.34),(.3,-1.15,.4),(-.6,-.95,.3),(1.6,.8,.36))):k*=1+.22*S(.2*i);ball(clay('#d8f5f0'),lambda d:d*[k*1.3,k,k*.55],parent=w,loc=(x,y,.14))
# 8. Cité des nuages : il soigne ses voisins, sur son nuage
def nuage(W):
    w=W
    c=clay('#fff6fb');p='#b9a4f0';m=clay(p)
    for i,(x,y,z,r) in enumerate(((-1.0,.1,.55,.55),(-.35,-.45,.45,.62),(.45,-.4,.5,.6),(1.05,.15,.55,.52),(.1,.5,.6,.75),(-.6,.75,.6,.5),(.75,.8,.6,.5))):r*=1+.11*S(.3*i);ball(c,lambda d:d*[r*1.12,r,r*.8],parent=w,loc=(x,y+.07*S(.3*i+.25),z+.07*S(.3*i)))
    w=empty((0,0,.09*S(.35)),(0,R(3*S(.1)),0),1,W)
    blob([((0,.2,1.4),(.6,.62,.68)),((0,-.05,1.75),(.48,.45,.45))],m,w,.05,6);ball(clay('#fff0d8'),lambda d:d*[.42,.3,.52],parent=w,loc=(0,-.28,1.42))
    q=.2*S(.15);tube([(0,.7,1.1),(.7,1.2,1.0),(1.4,1.0,1.4+q*.5),(1.6+q*.6,.8,2.0+q*.4),(1.35+q*1.6,.7,2.35)],[.3,.26,.2,.14,.02],m,parent=w,res=12)
    for s in(-1,1):
        A=empty((s*.4,.45,1.75),(0,R(-s*38*S()),0),1,w)
        for i in range(3):tube([(0,0,0),(s*(.55+.1*i),.15,.4-.32*i),(s*(1.15-.12*i),.2,.6-.5*i)],[.13,.2,.05],clay(('#ff9ec0','#ffc4d8','#fff0f6')[i]),parent=A)
    patte(w,(-.42,-.1,1.6),(-.75,-.5,1.5),(-.72,-.85,1.65),.17,m,s=.08);patte(w,(.42,-.1,1.6),(.72,-.55,1.45),(.6,-.95,1.55),.17,m,s=.08)
    # Clochette dorée
    b=empty((.62,-1.15,1.62),(0,R(-12+16*S(.2)),0),.62,w);lathe([(0,.45),(.2,.42),(.32,.1),(.38,-.2),(.52,-.34),(.44,-.38),(0,-.3)],clay('#f0b32e'),n=40,parent=b);ball(clay('#c97a1e'),lambda d:d*.13,parent=b,loc=(0,0,-.44));torus(.12,.05,clay('#c97a1e'),parent=b,loc=(0,0,.52),rot=(R(90),0,0))
    tete(w,(0,-.4,2.4),.86,p,'#7a5fc0','#fff0d8','#f0b32e','#4fb8e8',('#ff9ec0','#ffd6e4'),rx=4+3*S(.4),moust='#ffd257')
TOUS=dict(bambou=(bambou,1.75),lanterne=(lanterne,1.75),givre=(givre,1.6),pierre=(pierre,1.3),pierre2=(pierre2,.8),braise=(braise,1.6),braise2=(braise2,1.35),spore=(spore,1.6),corail=(corail,1.85),nuage=(nuage,1.75))
# python ennemis.py pas [bambou,...] [essai] : les images de la démarche, m_<nom>_0 à 7
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x not in('essai','pas')];E='essai' in sys.argv
    for k,(f,cz) in TOUS.items():
        if a and k not in a[0].split(','):continue
        for n in range(NF) if 'pas' in sys.argv else [None]:
            if n is not None and k=='pierre2':break
            P=None if n is None else n/NF;lib._g=np.random.default_rng(3);reset();root=empty((0,0,0),(0,0,R(-42)));f(root);prend('m_'+k+('' if n is None else '_%d'%n),.12 if n is None else .3,cz,5.3 if n is None else 6,units=32,res=1.5 if E else 2.0,samples=10 if E else 40,pitch=14,ground=not(k=='spore' and n in(3,4,5,6)))
