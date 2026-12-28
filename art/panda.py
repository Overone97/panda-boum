import sys,time;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
W='#fff8ee';K='#2b2438'
R=math.radians;YAW=R(52)
def headf(d,cheek=.1):
    x,y,z=d.T;w=np.exp(-((z+.32)/.42)**2);X=x*1.17*(1+cheek*w);Y=y*(1.0+.03*w);Z=z*.93
    g=np.exp(-((x/.36)**2+((z+.27)/.24)**2))*(y<0);return np.c_[X,Y-.15*g,Z]
def face(root,z,o):
    W,K=o.get('fur',globals()['W']),o.get('noir',globals()['K'])
    """Tête complète : fourrure peinte, yeux, museau, oreilles, humeur."""
    cheek=o.get('cheek',.1);H=empty((0,-.05,z),(R(-3),R(o.get('tilt',0)),0),1,root)
    cw,ck,pk=map(np.array,(lin(W),lin(K),lin('#ff8f9c')))
    def col(p,d):
        x,y,zz=p.T;c=np.tile(cw,(len(p),1));f=(y<0)
        for s in(-1,1):
            u=(x*s-.47);v=zz-.02;a=R(26);U=u*math.cos(a)+v*math.sin(a);V=-u*math.sin(a)+v*math.cos(a)
            m=(1-ss(.94,1.03,np.sqrt((U/.31)**2+(V/.385)**2)))*f;c=c*(1-m[:,None])+ck*m[:,None]
            b=np.exp(-(((x*s-.8)/.17)**2+((zz+.36)/.11)**2))*f*.85*(1-m);c=c*(1-b[:,None])+pk*b[:,None]
        if o.get('mouth')=='open':
            q=(1-ss(.92,1.02,np.sqrt((x/.2)**2+((zz+.50)/.15)**2)))*f*(1-ss(-.445,-.43,zz-.25*x*x));t=(1-ss(.9,1.02,np.sqrt((x/.14)**2+((zz+.62)/.1)**2)))*q
            c=c*(1-q[:,None])+np.array(lin('#7a1730'))*q[:,None];c=c*(1-t[:,None])+np.array(lin('#ff7f92'))*t[:,None]
        return c
    h=ball(mat(W,.7,sheen=.35,sss=.12,attr=True),lambda d:headf(d,cheek),col,nu=420,nv=210,parent=H)
    bpy.context.view_layer.update()
    def hit(x,zz):
        ok,p,n,_=h.ray_cast(Vector((x,-3,zz)),Vector((0,1,0)));return p,n
    for s in((-1,1) if o.get('oreilles',1) else ()):
        e=empty((s*.8,.08,.72),(0,R(s*22),0),1,H)
        ball(mat(K,.6,sheen=.4),lambda d:d*[.36,.2,.36],parent=e);ball(mat('#8a5a72',.7,sheen=.4),lambda d:d*[.22,.09,.22],parent=e,loc=(0,-.15,.0))
    for s in(-1,1):
        for q,(a,l) in enumerate([(-8,.26),(-34,.2)]):
            if o.get('tuft',0):
                X=1.17*math.cos(R(a));Z=.93*math.sin(R(a))-.12;tube([(s*(X-.12),-.05,Z+.05),(s*(X+.08),-.05,Z-.03),(s*(X+l),-.05,Z-.13)],[.16,.1,.012],mat(W,.62,sheen=.35,sss=.12),parent=H)
        # Œil
        p,n=hit(s*.41,.03);n=(n+Vector((0,-1.2,0))).normalized();E=empty(p+n*.0,(n.to_track_quat('-Y','Z')).to_euler(),1,H)
        rx,rz=o.get('eye',(.205,.245));ir=np.array(lin(o.get('iris','#c8701c')));gx,gz=o.get('gaze',(.12,.05))
        ball(clay('#fffaf0'),lambda d:d*[rx,.085,rz],nu=60,nv=40,parent=E)
        ball(mat('#1c1424',.12,coat=.6),lambda d:d*[rx*.66,.05,rz*.68],nu=60,nv=40,parent=E,loc=(rx*gx*1.3,-.065,rz*gz))
        ball(mat('#ffffff',.15,emit=.6),lambda d:d*[.05,.018,.055],nu=24,nv=12,parent=E,loc=(rx*(gx*1.3-.18),-.108,rz*(gz+.28)))
        lid=o.get('lid')
        if lid:
            cut,sl=lid;A=ball(mat(K,.6,sheen=.4),lambda d:d*[rx*1.16,.135,rz*1.16],nu=96,nv=64,parent=E)
            import bmesh;b=bmesh.new();b.from_mesh(A.data);v=Vector((-s*sl,0,1)).normalized();bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(0,0,rz*cut),plane_no=v,clear_inner=True);b.to_mesh(A.data);b.free();solid(A,.03)
        if o.get('brow'):
            z0,z1=o['brow'];q=[]
            for t in(0,.5,1):
                x=s*(.24+.36*t);P,_=hit(x,z0+(z1-z0)*t+.03*math.sin(math.pi*t));q.append(P+Vector((0,-.02,0)))
            tube(q,[.03,.05,.022],mat(K,.6),parent=H)
    p,_=hit(0,-.2);ball(mat('#1c1424',.18,coat=1),lambda d:np.c_[d[:,0]*(.125+.03*d[:,2]),d[:,1]*.08,d[:,2]*.078],parent=H,loc=p+Vector((0,-.025,.01)))
    ln=mat('#2a1830',.5);mt=o.get('mouth','smile')
    def line(pts,r=.017):tube([hit(*q)[0]+Vector((0,-.004,0)) for q in pts],r,ln,parent=H)
    if mt=='smile':line([(-.2,-.36),(-.1,-.42),(0,-.35),(.1,-.42),(.2,-.36)])
    if mt=='flat':line([(-.14,-.42),(0,-.385),(.2,-.41)])
    if mt=='smirk':line([(-.13,-.41),(.02,-.43),(.17,-.38),(.27,-.29)])
    if mt=='open':line([(-.23,-.4),(-.1,-.445),(0,-.41),(.1,-.445),(.23,-.4)])
    return H,hit
def bodyp(root,fat=1,haut=None,bas=None,pied=None):
    cw,ck=np.array(lin(bas or W)),np.array(lin(haut or K))
    def f(d):
        x,y,z=d.T;w=np.exp(-((z+.35)/.6)**2);return np.c_[x*.7*fat*(.86+.18*w),y*.62*fat*(.86+.18*w),z*.74]
    def col(p,d):
        m=ss(.2,.24,p[:,2]+.12*np.abs(p[:,0]))[:,None];return cw*(1-m)+ck*m
    ball(mat(W,.7,sheen=.35,sss=.12,attr=True),f,col,nu=200,nv=200,parent=root,loc=(0,0,.82))
    for s in(-1,1):
        ball(mat(pied or K,.6,sheen=.4),lambda d:np.c_[d[:,0]*.3,d[:,1]*.38,np.maximum(d[:,2]*.26,-.16)],parent=root,loc=(s*.34*fat,-.14,.16))
def arm(a,b,c,r=.2,manche=None):
    m=mat(K,.6,sheen=.4);M=mat(manche or K,.6);tube([a,b,c],[r*1.12,r*1.05,r*.92],M);ball(M,lambda d:d*r*1.12,loc=a);ball(m,lambda d:d*[r*1.12,r*1.08,r*1.05],loc=c)
G='#ffbf2e';gold=lambda r=.26:mat(G,r,.75,coat=.4)
steel=lambda c='#4f7fc0':mat(c,.3,.45,coat=.6)
dark=lambda:mat('#33304a',.45,.2,coat=.3)
wood=lambda c='#9a5527':mat(c,.5,coat=.25)
X=(0,R(90),0)
def rings(root,L):
    for x,r,w in L:lathe([(r*.9,-w),(r,-w*.7),(r,w*.7),(r*.9,w)],gold(),parent=root,loc=(x,0,0),rot=X)
def hat_glouton(H):
    r=mat('#e2383c',.6,sheen=.4,noise=14);e=empty((0,.06,.42),(R(-7),0,0),1,H)
    ball(r,lambda d:np.c_[d[:,0]*.98,d[:,1]*.92,np.maximum(d[:,2],-.05)*.72],nu=160,nv=80,parent=e)
    cream=mat('#fff0d2',.7,sheen=.5,noise=16);lathe([(.9,-.14),(1.03,-.12),(1.07,0),(1.03,.12),(.9,.14)],cream,soft=True,parent=e,scale=(1,.94,1))
    q=[]
    for i in range(48):
        t=i/48*2*math.pi;z=.33+.07*math.sin(9*t);k=math.sqrt(1-(z/.72)**2)*1.01;q.append((.98*k*math.cos(t),.92*k*math.sin(t),z))
    tube(q,.036,gold(.35),cyclic=True,parent=e,res=3)
    for a,b in(((.12,.05,.6),(.42,.12,1.25)),((.24,-.02,.55),(.68,.0,1.12))):
        tube([a,b],[.035,.05],wood('#e59a3c'),smooth=False,parent=e);A,B=Vector(a),Vector(b);tube([A.lerp(B,.82),B.lerp(B+(B-A),.01)],[.056,.06],mat('#d92f3c',.3,coat=.7),smooth=False,parent=e)
def steamer(root):
    e=empty((-.12,.78,1.0),(R(14),0,0),1,root);w=mat('#d99a4e',.6,noise=6);b=wood('#a8642a')
    for z in(-.3,.05):
        lathe([(0,z),(.5,z),(.52,z+.03),(.52,z+.3),(.5,z+.33),(0,z+.33)],w,parent=e);torus(.53,.035,b,parent=e,loc=(0,0,z+.06));torus(.53,.035,b,parent=e,loc=(0,0,z+.28))
    lathe([(0,.62),(.2,.58),(.45,.46),(.56,.4),(.54,.37)],w,soft=True,parent=e);torus(.1,.03,b,parent=e,loc=(0,0,.63))
def hat_samourai(H):
    r=mat('#d2263a',.3,coat=.9);d=mat('#a01c34',.35,coat=.7);e=empty((0,.05,.34),(R(-6),0,0),1,H)
    ball(r,lambda q:np.c_[q[:,0]*1.02,q[:,1]*.97,np.maximum(q[:,2],-.05)*.86]*(1+.012*np.cos(12*np.arctan2(q[:,1],q[:,0])))[:,None],nu=240,nv=90,parent=e)
    solid(lathe([(1.0,.12),(1.12,.05),(1.38,-.12)],r,soft=True,parent=e,scale=(1,.97,1)),.06,.02);torus(1.39,.045,gold(),parent=e,loc=(0,0,-.125),scale=(1,.97,1));torus(1.02,.05,gold(),parent=e,loc=(0,0,.13),scale=(1,.95,1))
    ball(gold(),lambda q:q*[.13,.13,.1],parent=e,loc=(0,0,.88))
    c=empty((0,-1.0,.38),(R(14),0,0),.95,e)
    q=[(0,-.06),(.2,-.04,1),(.46,.1,1),(.62,.34,1),(.62,.78),(.86,.36,1),(.78,-.04,1),(.46,-.32,1),(.16,-.44,1),(0,-.56)]
    P=[(x,z,*k) for x,z,*k in q]+[(-x,z,*k) for x,z,*k in q[-2:0:-1]];plate(P,.035,.045,gold(.2),parent=c)
    ball(mat('#b01530',.15,coat=1),lambda q:q*[.1,.07,.12],parent=c,loc=(0,-.07,-.28))
def armor(root):
    r=mat('#d2263a',.32,coat=.8);d=mat('#a01c34',.38,coat=.6)
    ball(r,lambda q:np.c_[q[:,0]*.75,q[:,1]*.68,q[:,2]*.62],parent=root,loc=(0,0,.98))
    for i,z in enumerate((1.12,.96)):torus(.76-.0*i,.028,gold(),parent=root,loc=(0,0,z),scale=(1-.02*(1-i),.9,1))
    lathe([(.7,-.1),(.8,-.09),(.8,.09),(.7,.1)],dark(),parent=root,loc=(0,0,.72),scale=(1,.92,1));plate([(-.13,-.12),(.13,-.12),(.13,.12),(-.13,.12)],.03,.03,gold(),parent=root,loc=(0,-.76,.72))
    for i in range(9):
        t=2*math.pi*i/9+.17;e=empty((.8*math.sin(t),-.74*math.cos(t),.5),(0,0,t),1,root);plate([(-.24,.17),(.24,.17),(.29,-.2),(-.29,-.2)],.025,.035,r if i%2 else d,parent=e,rot=(R(-14),0,0));tube([(-.29,-.1,-.2),(.29,-.1,-.2)],.032,gold(),parent=e,smooth=False)
def pad(loc,rot,s=1):
    r=mat('#d2263a',.32,coat=.8);e=empty(loc,rot,s)
    for i in(1,0):
        A=ball(r,lambda q:np.c_[q[:,0]*(.4+.06*i),q[:,1]*(.42+.06*i),np.maximum(q[:,2],0)*.34],parent=e,loc=(0,0,-.17*i),nu=80,nv=60);torus(1,.075,gold(),parent=e,loc=(0,0,-.17*i),scale=(.4+.06*i,.42+.06*i,.44))
def crown(H):
    e=empty((.0,.0,.66),(R(-6),R(5),0),1.0,H);n=240;N_=8;V=[];hs=np.linspace(0,1,14)
    for h in hs:
        for i in range(n):
            t=i/n*2*math.pi;u=(t*N_/(2*math.pi)+.5)%1;top=.3+.42*(1-abs(2*u-1))**1.15*(1 if int(t*N_/(2*math.pi)+.5)%2==0 else .62);z=h*top;r=.66+.17*z*1.3;V.append((r*math.sin(t),-r*math.cos(t),z))
    solid(mesh(V,grid(n,14),gold(.2),parent=e),.07,.02)
    for z in(0.02,.24):torus(.7+.05*(z>.1),.05,gold(.2),parent=e,loc=(0,0,z))
    lathe([(0,.05),(.62,.05)],mat('#a01c46',.8,sheen=.6),parent=e);ball(mat('#b01d48',.8,sheen=.7),lambda q:q*[.62,.62,.32],parent=e,loc=(0,0,.05))
    for i in range(N_):
        t=2*math.pi*i/N_;top=.72 if i%2==0 else .56;r=.66+.22*top
        ball(gold(.18),lambda q:q*.065,nu=32,nv=16,parent=e,loc=(r*math.sin(t),-r*math.cos(t),top+.03))
        c=('#f0264f','#2f8cff')[i%2];g=empty((.8*math.sin(t),-.8*math.cos(t),.36 if i%2==0 else .33),(R(-12),0,t),1,e);lathe([(0,-.05),(.115,-.02),(.085,.05),(0,.06)],mat(c,.05,coat=1,emit=.35),n=8,parent=g,rot=(R(90),0,0),scale=(1,1.25,1) if i%2==0 else .8,smooth=False)
def cape(root):
    n,m=140,40;V=[]
    for j in range(m):
        h=j/(m-1)
        for i in range(n):
            a=R(-128+256*i/(n-1));r=(.62+.52*h**.8)*(1+.05*h*math.cos(a*9));V.append((r*1.08*math.sin(a),r*math.cos(a)*1.0+.04,1.34-1.28*h))
    solid(mesh(V,grid(n,m,False),mat('#c21f4a',.7,sheen=.6),parent=root),.05);E=[V[(m-1)*n+i] for i in range(0,n,3)];tube(E,.055,gold(.3),parent=root,res=3)
    w=mat('#fff6ea',.9,sheen=.8,noise=20);k=mat('#3a2c44',.9,sheen=.5);rng=np.random.default_rng(4)
    for i in range(46):
        t=i/46*2*math.pi;ball(w,lambda q:q*rng.uniform(.19,.24),nu=28,nv=16,parent=root,loc=(.68*math.sin(t),-.62*math.cos(t),1.22+.05*math.cos(t)+rng.uniform(-.03,.03)))
        if i%5==0 and .8<t<5.5:ball(k,lambda q:q*[.035,.035,.07],nu=16,nv=10,parent=root,loc=(.9*math.sin(t),-.84*math.cos(t),1.2+rng.uniform(-.04,.05)))
def kintsugi(H,hit):
    g=mat('#ffc22e',.18,.8,coat=.6,emit=.35)
    for L,r in(([(-.42,.66),(-.36,.5),(-.52,.4),(-.38,.27)],.046),([(-.36,.5),(-.18,.46)],.034),([(-.52,.4),(-.68,.42)],.03),([(.94,-.02),(.8,-.1),(.86,-.22),(.7,-.3)],.038),([(.8,-.1),(.68,-.08)],.028)):
        P=[hit(*q)[0]+Vector((0,-.004,0)) for q in L if hit(*q)[0]];tube(P,[r*(1-.55*i/(len(P)-1)) for i in range(len(P))],g,smooth=False,parent=H)
