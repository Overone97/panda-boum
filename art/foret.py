# L'ouverture, première scène : la forêt, le panneau du studio, les pandas qui accourent, le panda roux.
# python foret.py [essai] [foret,avant,panneau,court,pend,assis,roux,tout]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ouverture import *
import monde as M
BR='#dfeec2'                                  # la brume, au fond
def h2(a,b,t):
    p=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)]);v=(p(a)*(1-t)+p(b)*t).astype(int);return '#%02x%02x%02x'%tuple(v)
def tige(x,y,h,r,k=0,inc=0,seed=1,z=0,f=1.7,cs=('#6fae3c','#5f9f38','#7cba44')):
    """Un grand bambou. k : part de brume, de 0 (devant) à 1 (fond)."""
    g=np.random.default_rng(seed);e=empty((x,y,z),(0,R(inc),0));s=f*g.uniform(.9,1.1);n=int(h/s)+1
    for j in range(n):
        q=clay(h2(cs[(j+seed)%3],BR,k));lathe([(r*1.05,0),(r*.93,s*.2),(r*.9,s*.5),(r*.95,s*.85),(r*1.1,s-.02)],q,soft=True,parent=e,loc=(0,0,j*s),n=40);torus(r*1.05,r*.17,clay(h2('#c3d66a',BR,k)),loc=(0,0,(j+1)*s),parent=e)
    return e,s,n
def bouquet(p,loc,s,k,seed,sens=None,n=5):
    g=np.random.default_rng(seed);d=sens or (1 if g.random()>.5 else -1);q=empty(loc,(0,R(d*g.uniform(45,75)),R(g.uniform(-20,20))),s,p);tube([(0,0,0),(0,-.05,.6),(0,-.1,1.1)],[.05,.04,.03],clay(h2('#5a8f34',BR,k)),parent=q)
    for i in range(n):feuille(q,(0,-.08*i,.35+.18*i),(R(g.uniform(-25,0)),R((55 if i%2 else -50)*(1-i/n*.75)+g.uniform(-9,9)),0),g.uniform(1.15,1.6),.24,h2(('#4f9a3a','#86bf4a','#5fa83e','#9ccc54')[(i+seed)%4],BR,k))
def chemin_x(y):return .9*np.sin(.33*y+.4)*np.exp(-((y+8)/40)**2)*(y+8)/9
def foret():
    # Le fond : une grande plaque de pâte, claire en haut à gauche
    n,m=70,120;V=[];C=[];h1,h2_,h3=(np.array(lin(c)) for c in('#fbf8d8','#cfe4b0','#9cc48c'))
    for j in range(m):
        for i in range(n):
            x=(i/(n-1)-.5)*26;z=-6+44*j/(m-1);b=.25*math.sin(x*.9+z*.3)+.2*math.sin(z*.8-x*.5);a=math.exp(-((x+4)/6)**2-((z-13)/9)**2);t=min(1,max(0,(z-1)/8));c=h3*(1-t)+h2_*t;c=c*(1-.85*a)+h1*.85*a;V.append((x,25+.18*b,z));C.append(c)
    q=clay('#ffffff',True,grain=.35).copy();N=q.node_tree;b=N.nodes['Principled BSDF'];N.links.new(b.inputs['Base Color'].links[0].from_socket,b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.55;mesh(V,grid(n,m,False),q,col=np.array(C))
    g=np.random.default_rng(11)
    for i in range(14):
        x=(i/13-.5)*17+g.uniform(-.4,.4);y=g.uniform(17,23);k=.5+.32*(y-17)/6;e,s,n_=tige(x,y,40,g.uniform(.2,.3),k,g.uniform(-4,4),i+3)
        for q in range(3 if abs(x)>3 else 2):bouquet(e,(0,-.2,s*(g.integers(3,20) if abs(x)>3 else g.integers(12,20))),1.2,k-.05,i*7+q)
    for i,(x,y) in enumerate(((-6.2,12),(-4.6,14),(4.9,13.5),(6.4,11),(-7.4,9),(7.4,8.5),(4.1,16),(-3.9,16.5))):
        e,s,n_=tige(x,y,40,.33,.2+.018*(y-8),(-1 if x>0 else 1)*2.5,i+40)
        for q in range(5):bouquet(e,(0,-.3,s*(2+3.4*q+g.uniform(0,2))),1.35,.14+.018*(y-8),i*9+q,(-1 if x>0 else 1)*(1 if q%2 else -1))
    # Le sol de mousse, le chemin, la tranche cousue de fil rouge
    nx,ny=190,260;X_=np.linspace(-9,9,nx);Y=np.linspace(-8,24,ny);V=[];C=[];mo=[np.array(lin(c)) for c in('#86a34d','#a3bd5a','#6a8c40')];ch=np.array(lin('#cfa871'));br=np.array(lin('#a9c787'))
    for y in Y:
        for x in X_:
            d=abs(x-chemin_x(y));l=1.75*(1-.026*(y+8));u=float(ss(l*.75,l*1.15,d+.35*M.bruit(x,y,1.3,4)));a=M.bruit(x*.7,y,.9,2);b=M.bruit(x,y,3.4,7)
            z=u*(.22+.55*float(ss(1.5,7,abs(x)))*(1+.5*a))+.16*u*b+.05*b+.04*max(0,y-8)
            c=mo[0]+(mo[1]-mo[0])*float(ss(-.1,.5,a))+(mo[2]-mo[0])*float(ss(-.05,-.45,a));c=ch*(1-u)+c*u;k=.6*float(ss(6,22,y));C.append(c*(1-k)+br*k);V.append((x,y,z))
    mesh(V,grid(nx,ny,False),clay('#ffffff',True,grain=.7),col=np.array(C))
    for j,c in enumerate(('#6f9045','#ead2a0','#c98a52','#a8683c','#7d4a30')):tube([(x,-8+.02*j,.2-.36*j+.07*math.sin(x*1.3+j)) for x in np.linspace(-9,9,14)],.26,clay(c))
    tube([(x,-7.85,.3+.5*float(ss(1.5,7,abs(x)))) for x in np.linspace(-9,9,19)],.3,clay('#7c9c45'))
    for i in range(24):x=-8.4+.72*i;tube([(x,-7.6,.36),(x+.18,-8.2,.34),(x+.36,-8.24,-.02)],.055,clay('#d0382f'))
    # Cailloux, touffes, jeunes pousses, fleurs
    for i in range(46):
        y=float(g.uniform(-7,14));s=-1 if i%2 else 1;x=float(chemin_x(y))+s*(1.55+g.uniform(0,.5));r=float(g.uniform(.13,.34));c=('#b9ac98','#d8c7a4','#958b7c')[i%3];ball(clay(h2(c,BR,max(0,y)/40)),lambda d:d*[r*1.25,r,r*.75],loc=(x,y,.16),rot=(0,0,g.uniform(0,3)),nu=36,nv=20)
    for x,y,r in((-6.6,-3.6,1.25),(6.3,1.2,.95),(5.9,-5.6,.6),(-5.0,3.6,.7)):ball(clay('#a79c8a'),lambda d:np.c_[d[:,0]*r*1.2,d[:,1]*r,np.maximum(d[:,2],-.3)*r*.85],loc=(x,y,.5),nu=80,nv=50);ball(clay('#7d9c46'),lambda d:np.c_[d[:,0]*r*.8,d[:,1]*r*.7,np.maximum(d[:,2],-.1)*r*.3],loc=(x-.1,y,.5+r*.62),nu=60,nv=30)
    for i in range(60):
        y=float(g.uniform(-7.4,13));s=-1 if i%2 else 1;x=float(chemin_x(y))+s*g.uniform(2.3,7);k=max(0,y)/30;e=empty((x,y,.35+.3*float(ss(1.5,7,abs(x)))),(0,0,g.uniform(-.6,.6)),g.uniform(.45,.85))
        for q in range(5):feuille(e,(.05*(q-2),0,0),(R(-12),R((q-2)*24+g.uniform(-6,6)),0),g.uniform(.7,1.15),.14,h2(('#4f8f38','#7fb043','#5f9f38')[q%3],BR,k))
    for i,(x,y,h) in enumerate(((-5.6,-6,1.5),(-4.9,-6.3,.95),(5.0,-3.2,1.1),(5.6,-3.6,1.7),(-3.9,1.5,1.0))):
        lathe([(.3,0),(.27,h*.48),(.32,h*.52),(.27,h),(.2,h),(.18,h-.12),(0,h-.12)],clay('#7cba44'),loc=(x,y,.3),n=40);torus(.31,.04,clay('#c3d66a'),loc=(x,y,.3+h*.5))
    for i in range(16):
        y=float(g.uniform(-6.5,9));s=-1 if i%2 else 1;x=float(chemin_x(y))+s*g.uniform(2.2,6);e=empty((x,y,.75),(R(-60),0,0),.8)
        for q in range(5):a=q*2*math.pi/5;ball(clay(('#fff4d2','#ffd052','#f08a7a')[i%3]),lambda d:d*[.12,.12,.05],parent=e,loc=(.13*math.cos(a),.13*math.sin(a),0),nu=24,nv=14)
        ball(clay('#e8a838'),lambda d:d*.08,parent=e,loc=(0,0,.05),nu=20,nv=12)
    box(20,1.2,2.4,.05,clay('#a8683c'),loc=(0,-7.3,-1.15))
    # L'établi, avec les affaires de l'atelier
    for j in range(3):box(20,1.6,1.25,.1,clay(('#a86f42','#98623a','#8a5733')[j],grain=.35),loc=(0,-8.9-.0*j,-2.35-1.27*j))
    box(20,3.0,.3,.1,clay('#b87c4c',grain=.35),loc=(0,-9.3,-1.75))
def avant():
    """Les grandes tiges de tout premier plan, de chaque côté : elles passent plus vite que le reste."""
    for i,(x,h,r,inc) in enumerate(((-5.15,42,.52,2.5),(5.35,42,.56,-2),(-6.2,42,.44,3))):
        e,s,n=tige(x,0,h,r,0,inc,i+70);g=np.random.default_rng(i)
        for q in range(5 if i<2 else 0):bouquet(e,(0,-.4,s*(8.5+3*q+(i%2)*1.4)),1.05,0,i*11+q+2,(1 if x<0 else -1)*(1 if q%2 else -1),5)
def corde(p,x,z):
    for a in(-1,1):
        for q in range(3):tube([(x-.34,-.34,z+a*.34+.1*(q-1)),(x,-.48,z+.1*(q-1)),(x+.34,-.34,z-a*.34+.1*(q-1))],.06,clay('#c99a5e'),parent=p)
def cadre(p=None):
    V=('#6fae3c','#5f9f38','#7cba44');N=clay('#c3d66a');H=(3.7,-2.55)
    for s in(-1,1):
        for j in range(8):lathe([(.31,0),(.27,.3),(.28,.8),(.32,1.12)],clay(V[(j+(s>0))%3]),soft=True,loc=(s*3.75,.25,-4.0+1.12*j),parent=p,n=44);torus(.31,.045,N,loc=(s*3.75,.25,-4.0+1.12*(j+1)),parent=p)
    for z in H:
        for j in range(8):lathe([(.23,0),(.2,.3),(.21,.8),(.24,1.18)],clay(V[(j+1)%3]),soft=True,loc=(-4.72+1.18*j,.0,z),rot=(0,R(90),0),parent=p,n=40);torus(.235,.04,N,loc=(-4.72+1.18*(j+1),0,z),rot=(0,R(90),0),parent=p)
        for s in(-1,1):
            corde(p,s*3.75,z);e=empty((s*4.15,-.2,z),(0,0,0),1,p)
            for q,(a,l) in enumerate(((s*28,1.15),(s*68,1.35),(s*108,1.2))):feuille(e,(0,0,0),(R(-14),R(a),0),l,.27,('#4f9a3a','#86bf4a','#5fa83e')[q])
def panneau():
    """Deux passes : les lettres seules donnent leur contour, qui sert à découper un dos en pâte d'un seul morceau."""
    from PIL import Image,ImageFilter
    D='#6b4128'
    def lettres():
        P=empty((0,-.45,0))
        for m,z,s,cs,y,sd in(('MIDAS',.95,3.15,('#f3b43c','#eaa62f'),0,3),('PRODUCTION',-1.32,1.18,('#fff4d2',),-.06,6)):mot(m,z,s,cs,'#4e2d1a',saut=.045,y=y,par=P,seed=sd,cerne=.05)
        c=empty((0,-.12,2.72),(0,R(-3),0),1.05,P);Q=[(-.92,-.1),(-1.12,.95),(-.52,.42),(0,1.25),(.52,.42),(1.12,.95),(.92,-.1)]
        plate(Q,.06,.09,clay('#ffd052'),parent=c,loc=(0,-.08,0));box(1.95,.2,.32,.1,clay('#e8a02e'),parent=c,loc=(0,-.16,-.04))
        for x,z,r in((-1.12,1.05,.17),(0,1.37,.2),(1.12,1.05,.17)):ball(clay('#ffd052'),lambda d:d*r,parent=c,loc=(x,-.1,z),nu=40,nv=24)
        for x,q in((-.55,'#7cba44'),(0,'#d0382f'),(.55,'#7cba44')):ball(clay(q),lambda d:d*[.12,.07,.12],parent=c,loc=(x,-.28,-.03),nu=30,nv=18)
    lettres();L,HH,k=11.6,11,40;render2('/tmp/masque.png',int(L*k),int(HH*k),0,.4,L,pitch=0,samples=4,ground=False)
    a=(np.array(Image.open('/tmp/masque.png').convert('RGBA'))[...,3]>100);h,w=a.shape
    # Distance aux lettres, puis relief arrondi : plat près des lettres, bombé au bord
    from scipy import ndimage as nd
    a[int((.4+HH/2+.45)*k):int((.4+HH/2+.8)*k),int(w*.2):int(w*.8)]=1
    ma=.36;d=nd.gaussian_filter(nd.distance_transform_edt(~a)/k,3.2);u=np.clip(d/ma,0,1);y=-.12-.0*u;prof=.42*np.sqrt(np.clip(1-np.clip((u-.35)/.65,0,1)**2.4,0,1))
    deb();ok=nd.binary_dilation(d<ma,iterations=1);id_=-np.ones(a.shape,int);J,I=np.where(ok);id_[J,I]=np.arange(len(J));gy,gx=np.gradient(d*k);
    # Les points du bord glissent exactement sur le contour
    dx=np.where(d>ma,(d-ma)*k,0);X=(I-dx[J,I]*gx[J,I])/k-L/2;Z=.4+HH/2-(J-dx[J,I]*gy[J,I])/k;V=np.c_[X,.05-prof[J,I],Z];F=[(id_[j,i],id_[j+1,i],id_[j+1,i+1],id_[j,i+1]) for j,i in zip(J,I) if j+1<h and i+1<w and min(id_[j+1,i],id_[j+1,i+1],id_[j,i+1])>=0]
    o=mesh(V,F,clay(D));so=solid(o,.12);cadre();lettres()
deb=lambda:(reset(),setattr(lib,'_g',np.random.default_rng(3)))
NP=8
def petit(sc,i,v=0):
    """Un panda de la bande. sc : court (de trois quarts), pend (suspendu à une barre), assis (il salue)."""
    lib._g=np.random.default_rng(3);reset();p=i/NP;s=lambda f=0,k=1:math.sin(2*math.pi*(k*p+f));K_=clay('#33304a');yaw=dict(court=52,pend=0,assis=0)[sc]
    root=empty((0,0,.16*abs(s(0)) if sc=='court' else 0),(0,R(7*s(0)) if sc=='pend' else 0,0));q=empty((0,0,0),(R(12) if sc=='court' else 0,0,R(yaw)),1,root)
    cw,ck=np.array(lin(W)),np.array(lin(K))
    def f(d):x,y,z=d.T;w=np.exp(-((z+.35)/.6)**2);return np.c_[x*.7*(.88+.2*w),y*.62*(.88+.2*w),z*.72]
    def col(P,d):m=ss(.2,.24,P[:,2]+.12*np.abs(P[:,0]))[:,None];return cw*(1-m)+ck*m
    ball(mat(W,.7,sss=.12,attr=True),f,col,nu=140,nv=110,parent=q,loc=(0,0,.95))
    H,hit=face(q,2.12,dict(cheek=.17,eye=(.235,.28),iris='#7a4a1e',gaze=(.05,.12),mouth='open',tilt=5*s(.2,2 if sc=='court' else 1)))
    for t in(-1,1):
        a=s(0 if t>0 else .5)
        if sc=='court':
            c=math.sin(2*math.pi*p+(0 if t>0 else math.pi));h=max(0,math.cos(2*math.pi*p+(0 if t>0 else math.pi)));A=(t*.34,.0,.6);B=(t*.36,-.62*c,.14+.42*h);tube([A,((A[0]+B[0])/2,B[1]*.5-.1,.4+.15*h),B],[.27,.26,.23],K_,parent=q);ball(K_,lambda d:d*[.25,.34,.2],parent=q,loc=(B[0],B[1]-.12,B[2]-.02),rot=(R(-30*c),0,0))
            tube([(t*.55,-.1,1.35),(t*.82,.25*c-.1,1.0),(t*.72,.7*c-.3,1.15)],[.22,.2,.18],K_,parent=q);ball(K_,lambda d:d*.22,parent=q,loc=(t*.72,.7*c-.3,1.15))
        if sc=='pend':
            w=.3*a;tube([(t*.32,-.02,.55),(t*.36,-.2-w*.5,.2),(t*.36,-.25-w,-.15)],[.27,.25,.22],K_,parent=q);ball(K_,lambda d:d*[.27,.3,.24],parent=q,loc=(t*.36,-.32-w,-.2))
            tube([(t*.5,-.05,1.4),(t*1.22,-.1,2.1),(t*.98,-.15,3.3)],[.24,.21,.19],K_,parent=q);ball(K_,lambda d:d*[.25,.3,.24],parent=q,loc=(t*.98,-.2,3.35))
        if sc=='assis':
            tube([(t*.34,-.3,.55),(t*.46,-.85,.5),(t*.48,-.95,.05+.16*a)],[.27,.26,.23],K_,parent=q);ball(K_,lambda d:d*[.26,.24,.3],parent=q,loc=(t*.48,-1.08,-.02+.2*a))
            if t<0:tube([(-.52,-.1,1.4),(-.95,-.3,1.05),(-.8,-.55,.6)],[.23,.2,.18],K_,parent=q);ball(K_,lambda d:d*.23,parent=q,loc=(-.8,-.6,.58))
            else:w=.3*s(0,2);tube([(.52,-.1,1.4),(1.15,-.3,1.65),(1.3+w,-.4,2.3)],[.23,.2,.18],K_,parent=q);ball(K_,lambda d:d*[.25,.2,.25],parent=q,loc=(1.3+w,-.42,2.36))
    if v==0:
        torus(.5,.16,clay('#d0382f'),parent=q,loc=(0,-.04,1.42),scale=(1.1,1,1));plate([(-.34,.1),(0,.16,1),(.34,.1),(0,-.62)],.03,.05,clay('#d0382f'),parent=q,loc=(0,-.68,1.3),rot=(R(-14),0,0))
        for k in range(3):ball(clay('#fff4d2'),lambda d:d*[.05,.03,.05],parent=q,loc=(-.15+.15*k,-.76,1.24-.1*(k%2)),nu=16,nv=10)
    else:T=empty((0,.02,.86),(R(-6),R(10*s(.35,2)),0),1.1,H);tube([(0,0,-.1),(.02,0,.16),(0,0,.34)],[.07,.055,.05],clay('#8fbf45'),parent=T);feuille(T,(0,0,.3),(R(-10),R(-52),0),.62,.2,'#86c14a');feuille(T,(0,0,.3),(R(-10),R(48),0),.74,.23,VERT)
    if sc=='assis' or v:pass
def roux(i):
    """Le panda roux sous son drone, face à nous, les bras tendus vers la caméra."""
    from autres import c
    lib._g=np.random.default_rng(3);reset();p=i/NP;s=lambda f=0,k=1:math.sin(2*math.pi*(k*p+f));O,Df,Wh='#d9692f','#3a2226','#fff3e2'
    root=empty((0,0,.05*s()),(R(-6+2*s(.2)),R(2.5*s(.1)),0));bodyp(root,1,Df,Df,Df);H,hit=face(root,2.12,dict(fur=O,noir='#8f3a18',gaze=(0,.05),eye=(.24,.285),iris='#4fae8a',mouth='open',cheek=.14,tilt=3*s(.3)))
    for t in(-1,1):
        ball(c(Wh),lambda d:d*[.34,.12,.24],parent=H,loc=(t*.62,-.78,-.42),rot=(0,0,R(t*38)));ball(c(Wh),lambda d:d*[.16,.08,.09],parent=H,loc=(t*.38,-.93,.42),rot=(0,R(-t*16),0));e=empty((t*.8,.0,.78),(0,R(t*(22+5*s(.4,2))),0),1,H);ball(c(Wh),lambda d:d*[.25,.12,.25],parent=e,loc=(0,-.17,0))
        e=empty((t*.36,-.74,.74),(R(-34),0,R(t*20)),1,H);lathe([(0,-.05),(.29,-.05),(.29,.07),(.22,.1),(0,.05)],c('#eab23f'),parent=e,rot=(R(90),0,0));ball(c('#8fdcf0'),lambda d:d*[.2,.09,.2],parent=e,loc=(0,-.07,0))
        # Bras grands ouverts, coussinets vers nous
        w=.1*s(.25*(t>0));A=empty((0,0,0),(0,0,0),1,root);tube([(t*.55,-.15,1.38),(t*1.15,-.5,1.2+w),(t*1.75,-1.1,1.62+w)],[.25,.24,.24],c(Df),parent=A);P=empty((t*1.82,-1.25,1.74+w),(R(-8),R(t*20),R(t*10)),1.15,A);ball(c(Df),lambda d:d*[.36,.24,.36],parent=P);ball(c('#c98a7a'),lambda d:d*[.17,.07,.14],parent=P,loc=(0,-.22,-.05),nu=30,nv=18)
        for q in range(4):a=R(-60+40*q);ball(c('#c98a7a'),lambda d:d*[.065,.05,.075],parent=P,loc=(.24*math.sin(a),-.19,.05+.2*math.cos(a)),nu=20,nv=12);ball(c('#fff3e2'),lambda d:d*[.035,.05,.07],parent=P,loc=(.33*math.sin(a),-.12,.06+.31*math.cos(a)),nu=14,nv=10)
        tube([(t*.4,-.45,1.35),(-t*.35,-.62,.7)],.07,c('#eab23f'),parent=root)
    torus(1.13,.08,c('#5a3a28'),parent=H,loc=(0,.02,.45),rot=(R(-8),0,0),scale=(1,.9,1))
    Q=cr([(0,.55,.5),(.6,.9,.4),(1.15,.95,.15+.15*s(.3)),(1.6,.9,.35+.3*s(.4))],8)
    for k,q in enumerate(Q):ball(c(O if (k//4)%2 else '#8f3a18'),lambda d:d*(.24+.1*math.sin(k/len(Q)*3)),nu=30,nv=18,parent=root,loc=tuple(q))
    for t in(-1,1):tube([(t*.5,-.1,3.95),(t*.95,.05,1.3)],.045,c('#eab23f'),smooth=False,parent=root)
    e=empty((0,0,4.1),(0,0,0),1,root);ball(c('#4fae8a'),lambda d:d*[.62,.5,.36],parent=e);torus(.6,.06,c('#eab23f'),parent=e,scale=(1,.82,1));ball(c('#241d2c'),lambda d:d*[.17,.08,.17],parent=e,loc=(0,-.47,0));ball(c('#d94f43'),lambda d:d*[.09,.06,.09],parent=e,loc=(0,-.54,0),nu=20,nv=12)
    for t in(-1,1):
        tube([(0,0,.05),(t*1.35,0,.18)],[.11,.08],c('#6b7690'),parent=e,smooth=False);lathe([(0,-.12),(.16,-.12),(.14,.16),(0,.2)],c('#eab23f'),parent=e,loc=(t*1.38,0,.22))
        a=2*math.pi*(p*3+.12*(t>0));[box(1.25,.12,.04,.02,c('#fff4d2'),parent=e,loc=(t*1.38,0,.46),rot=(0,R(4),a+z)) for z in(0,math.pi/2)]
if __name__=='__main__':
    A=[a for a in sys.argv[1:] if a!='essai'];A=A[0].split(',') if A else ['foret','avant','panneau','court','pend','assis','roux'];q=.4 if E else 1;sa=10 if E else 40
    if 'foret' in A:deb();foret();prend('ov_foret',0,10.25,11,32,units=100,pitch=22,res=q,samples=sa,ground=False)
    if 'avant' in A:deb();avant();prend('ov_avant',0,16,12.4,28,units=80,pitch=6,res=q,samples=sa,ground=False)
    if 'panneau' in A:deb();panneau();prend('ov_panneau',0,.4,11.2,10.2,units=80,pitch=5,res=q*1.3,samples=sa,ground=False)
    if 'court' in A:
        for v in(0,1):
            for i in((1,3) if E else range(NP)):petit('court',i,v);prend(f'ov_court{v}_{i}',0,1.8,4.2,4.4,units=60,pitch=8,res=q*1.05,samples=sa if E else 28,ground=False)
    for sc,cz,h in(('pend',1.65,4.4),('assis',1.75,4.5)):
        if sc in A:
            for i in((0,2) if E else range(NP)):petit(sc,i,sc=='assis');prend(f'ov_{sc}_{i}',0,cz,4.0,h,units=60,pitch=6,res=q*1.05,samples=sa if E else 28,ground=False)
    if 'roux' in A:
        for i in((0,) if E else range(NP)):roux(i);prend(f'ov_roux_{i}',0,2.45,5.6,5.6,units=80,pitch=6,res=q*1.35,samples=sa if E else 32,ground=False)
