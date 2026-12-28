# Les neuf familles d'armes en pâte, un rendu par palier : python armes.py [familles] [paliers]
from panda import *
MAIN=['#7fb83f','#9aa0a8','#c47a3c','#5f86ad','#cfd6e2','#f0b02e','#2fa874','#c9304a','#3a62c8','#ee6a26','#7a55d8','#fff0cf']
GEM=['#d94f43','#d94f43','#3f86c4','#eab23f','#3f86c4','#c9304a','#fff0cf','#eab23f','#fff0cf','#5fd0c0','#eab23f','#5fb5e8']
def kit(r):
    e=r//4;m=mat(MAIN[r]);tr=mat(['#8a5a32','#eab23f','#ffcf4d'][e]);return dict(e=e,q=r%4,m=m,tr=tr,d=mat('#3a3550'),w=mat(['#a8693b','#7a4326','#4a3a66'][e]),g=mat(GEM[r]),noir=mat('#1a1220',.9))
def crosse(root,k):
    plate([(-.72,-.2),(-.35,-.05),(-.35,.18),(-.7,.13)],.06,.05,k['w'] if k['e']<2 else k['m'],parent=root)
    if k['e']:tube([(-.7,-.12,-.18),(-.71,-.12,.12)],.05,k['tr'],parent=root,smooth=False)
def poignee(root,k,x=0):plate([(x-.2,-.1),(x+.0,-.1),(x-.06,-.48),(x-.26,-.48)],.055,.045,k['w'],parent=root)
def tour(root,L,m):
    for x,r,w in L:lathe([(r*.86,-w),(r,-w*.7),(r,w*.7),(r*.86,w)],m,parent=root,loc=(x,0,.06),rot=X)
def trou(root,x,r):lathe([(0,0),(r,0)],mat('#1a1220',.9),parent=root,loc=(x,0,.06),rot=X)
def orne(root,k,x,z,s=1):
    """Ce que chaque palier ajoute : perles, puis gemme cerclée, puis ailettes."""
    for i in range(k['q']):ball(k['g'] if k['e'] else k['tr'],lambda d:d*[.055,.05,.055],nu=24,nv=14,parent=root,loc=(x-.28+i*.14,-.19*s,.06))
    if k['e']:ball(k['tr'],lambda d:d*[.13,.06,.13],nu=32,nv=16,parent=root,loc=(x-.45,-.17*s,.06));ball(k['g'],lambda d:d*[.085,.07,.085],nu=32,nv=16,parent=root,loc=(x-.45,-.2*s,.06))
    if k['e']==2:
        for i in range(1+k['q']//2+1):tube([(x-.3+i*.22,0,z),(x-.42+i*.22,0,z+.2),(x-.62+i*.22,0,z+.3+.04*k['q'])],[.075,.055,.008],k['tr'],parent=root)
def gun(kind,root,r):
    k=kit(r);m,tr,d,w,g=k['m'],k['tr'],k['d'],k['w'],k['g'];e=k['e']
    if kind=='sarbacane':
        lathe([(.0,-.9),(.14,-.9),(.16,-.86),(.16,1.2),(.13,1.22),(.11,1.1)],m,parent=root,loc=(.3,0,.05),rot=X);trou(root,1.47,.11)
        for x in(-.35,.2,.75,1.3):torus(.16,.036,tr if r else mat('#b9d766'),parent=root,loc=(x,0,.05),rot=X)
        poignee(root,k,.04);tube([(-.1,-.17,.05),(0,0,.24),(.1,.17,.05)],.04,mat('#d94f43'),parent=root)
        if r:box(.34,.2,.22,.05,w,parent=root,loc=(.5,0,-.14))
        if r>1:tube([(.0,0,.34),(.4,0,.34)],.065,d,smooth=False,parent=root)
        if r>2:
            for s in(-1,1):plate([(1.2,.0),(1.5,.0),(1.3,s*.3)],.03,.03,mat('#d94f43'),parent=root,loc=(0,0,.05+s*.14))
        orne(root,k,.5,.2)
    if kind=='riz':
        crosse(root,k);poignee(root,k);box(.62,.32,.34,.08,d,parent=root,loc=(-.12,0,.04))
        for z in(-.05,.2):lathe([(.0,-.6),(.125,-.6),(.135,-.56),(.135,.6),(.1,.62),(.09,.5)],m,parent=root,loc=(.75,0,z),rot=X);lathe([(0,0),(.09,0)],k['noir'],parent=root,loc=(1.33,0,z),rot=X);torus(.14,.045,tr,parent=root,loc=(1.3,0,z),rot=X)
        box(.42,.38,.18,.06,w,parent=root,loc=(.72,0,-.13))
        b=mat('#fffaf0');lathe([(.12,0),(.3,.06),(.36,.2),(.38,.3),(.33,.31),(.3,.2)],mat('#c8473c') if not e else tr,soft=True,parent=root,loc=(-.02,0,.24));gg=np.random.default_rng(2)
        for i in range(26):a=gg.uniform(0,6.3);q=.3*math.sqrt(gg.uniform());ball(b,lambda d:d*[.075,.06,.055],nu=16,nv=10,parent=root,loc=(-.02+q*math.cos(a),q*math.sin(a),.54+.13*(1-(q/.3)**2)+gg.uniform(-.02,.02)),rot=(0,gg.uniform(-1,1),a))
        orne(root,k,.35,.34)
    if kind=='baguettes':
        crosse(root,k);poignee(root,k);box(1.5,.24,.24,.07,d,parent=root,loc=(.25,0,.0));box(1.0,.28,.12,.05,m,parent=root,loc=(.1,0,.12))
        for s in(-1,1):
            tube([(.75,0,.05+s*.08),(1.02,-.02,.05+s*.3),(.92,-.03,.05+s*.56),(.66,-.04,.05+s*.72)],[.1,.1,.08,.04],m,parent=root);ball(tr,lambda d:d*.075,nu=24,nv=14,parent=root,loc=(.64,-.04,.05+s*.74));tube([(.66,-.04,.05+s*.72),(-.05,-.05,.16)],.016,mat('#fff3d6'),parent=root,smooth=False)
        for y,z in((-.06,.23),(.06,.24)):tube([(-.3,y,z),(1.25,y,z)],[.045,.035],mat('#d0382f') if e<2 else m,parent=root,smooth=False);tube([(1.2,y,z),(1.62,y,z)],[.04,.012],mat('#e8a95a') if not e else tr,parent=root,smooth=False)
        tour(root,[(.72,.2,.06)],tr);orne(root,k,.3,.3,.8)
    if kind=='patate':
        crosse(root,k);poignee(root,k,-.02);box(.5,.3,.34,.08,d,parent=root,loc=(-.2,0,.05));lathe([(.0,-.27),(.3,-.27),(.34,-.23),(.34,.23),(.3,.27),(0,.27)],d,parent=root,loc=(.3,0,.06),rot=X)
        for a in range(6):t=a*math.pi/3+.5;ball(mat('#d9a45b'),lambda d:d*[.19,.12,.12],nu=40,nv=24,parent=root,loc=(.3,.29*math.cos(t),.06+.29*math.sin(t)))
        lathe([(.2,-.42),(.24,-.4),(.24,.36),(.2,.36)],m,parent=root,loc=(.98,0,.06),rot=X);lathe([(.2,-.1),(.31,-.1),(.36,.02),(.36,.16),(.31,.2),(.25,.2),(.22,.1),(.2,-.3)],tr if e else w,parent=root,loc=(1.42,0,.06),rot=X);trou(root,1.45,.23)
        tour(root,[(0,.34,.05),(.6,.34,.05)],tr);orne(root,k,.95,.3,1.35)
    if kind=='jaderay':
        crosse(root,k);poignee(root,k,.02);box(1.15,.32,.36,.09,d,parent=root,loc=(.1,0,.06));box(.8,.2,.14,.05,m,parent=root,loc=(.05,0,.28));box(.5,.36,.13,.05,tr,parent=root,loc=(.5,0,-.08));j=mat('#4fcfae')
        for i in range(4):box(.09,.36,.1,.025,j,parent=root,loc=(-.25+i*.16,0,.1))
        tube([(-.25,0,.42),(.15,0,.42)],.075,d,parent=root,smooth=False);lathe([(.16,-.2),(.28,-.16),(.3,.0),(.24,.1)],tr,parent=root,loc=(.78,0,.06),rot=X)
        for a in(90,210,330):
            t=R(a);c,s=math.cos(t),math.sin(t);q=1+.12*e;tube([(.8,.24*c*q,.06+.24*s*q),(1.05,.32*c*q,.06+.32*s*q),(1.35,.24*c*q,.06+.24*s*q),(1.55+.06*e,.12*c,.06+.12*s)],[.075,.08,.06,.012],m,parent=root)
        lathe([(0,-.32),(.17,-.05),(.15,.12),(0,.55)],j,n=6,parent=root,loc=(1.12,0,.06),rot=X,smooth=False);orne(root,k,.3,.34,1.1)
    if kind=='fusee':
        poignee(root,k,.0);poignee(root,k,.55)
        lathe([(.2,-1.05),(.33,-1.05),(.36,-1.0),(.3,-.82),(.26,-.7),(.26,.72),(.31,.76),(.31,.9),(.26,.94),(.2,.94),(.2,.6)],m,parent=root,loc=(.35,0,.1),rot=X);trou(root,1.1,.2)
        lathe([(.17,-.3),(.17,.1),(.13,.24),(.0,.44)],mat('#d0382f'),soft=False,parent=root,loc=(1.22,0,.1),rot=X);lathe([(.13,.24),(.0,.46)],mat('#fff0cf'),parent=root,loc=(1.22,0,.1),rot=X)
        for x in(-.5,.15,.8):lathe([(.26,-.05),(.31,-.04),(.31,.04),(.26,.05)],tr,parent=root,loc=(x,0,.1),rot=X)
        s=[(0,.2),(.05,.06),(.19,.06),(.08,-.03),(.12,-.17),(0,-.08)];P=s+[(-x,z) for x,z in s[-2:0:-1]];plate(P,.02,.025,mat('#f3c33b'),parent=root,loc=(.48,-.28,.1))
        box(.3,.08,.12,.03,d,parent=root,loc=(-.12,0,.46));tube([(-.2,0,.36),(-.12,0,.44)],.04,d,parent=root);orne(root,k,.1,.36,1.5)
    if kind=='dragon':
        c=m;c2=mat('#a8302f' if r!=8 else '#26428c');crosse(root,k);poignee(root,k)
        lathe([(0,-.5),(.18,-.5),(.22,-.44),(.24,.1),(.3,.5)],d,parent=root,loc=(.12,0,.05),rot=X)
        for i in range(4):lathe([(.2,-.03),(.27+.03*i,-.02),(.32+.03*i,.03),(.3+.03*i,.09),(.25+.02*i,.17),(.2,.18)],c,soft=True,parent=root,loc=(.02+i*.15,0,.05),rot=X)
        h=empty((.95,0,.12),(0,R(-4),0),1.12,root);ball(c,lambda d:np.c_[d[:,0]*.36,d[:,1]*.3,d[:,2]*.3],parent=h,loc=(-.12,0,.02))
        def up(d):x,y,z=d.T;t=(x+1)/2;return np.c_[x*.42,y*(.27-.07*t)*(1+.12*np.exp(-((x-.75)/.25)**2)),np.maximum(z,-.35)*(.23-.06*t+.07*np.exp(-((x-.72)/.2)**2))]
        ball(c,up,parent=h,loc=(.28,0,.13),rot=(0,R(-8),0));ball(c2,lambda d:np.c_[d[:,0]*.38,d[:,1]*.2,np.minimum(d[:,2],.3)*.13],parent=h,loc=(.2,0,-.2),rot=(0,R(20),0));ball(mat('#ffa03a'),lambda d:d*[.2,.13,.1],nu=32,nv=16,parent=h,loc=(.12,0,-.04));iv=mat('#fff3d6')
        for s in(-1,1):
            for x,l in((.62,.17),(.48,.1),(.36,.1),(.24,.09)):tube([(x,s*.17,.08+(x-.3)*.1),(x+.02,s*.175,.02),(x+.015,s*.17,.06-l+.03)],[.04,.03,.004],iv,parent=h)
            for x,l in((.5,.13),(.38,.08),(.27,.08)):tube([(x,s*.13,-.3+(-x+.3)*.1),(x+.01,s*.14,-.24),(x,s*.14,-.3+l)],[.035,.026,.004],iv,parent=h)
            ball(mat('#ffd83a'),lambda d:d*[.09,.05,.075],nu=32,nv=16,parent=h,loc=(.02,s*.24,.2));ball(mat('#1c1424',.12),lambda d:d*[.022,.02,.06],nu=20,nv=12,parent=h,loc=(.05,s*.285,.2))
            tube([(-.12,s*.25,.3),(.05,s*.3,.29),(.18,s*.22,.2)],[.03,.055,.02],tr,parent=h);tube([(-.15,s*.16,.24),(-.36,s*.24,.42),(-.62,s*.26,.46)],[.085,.06,.008],tr,parent=h);tube([(-.2,s*.26,.05),(-.4,s*.34,.1),(-.58,s*.36,.04)],[.07,.05,.006],tr,parent=h)
        for i in range(4):tube([(-.3+i*.13,0,.27-.01*i),(-.38+i*.13,0,.4),(-.48+i*.13,0,.46)],[.06,.04,.005],tr,parent=h)
        tour(root,[(-.36,.24,.05),(.55,.37,.045)],tr);orne(root,k,-.05,.2,1.3)
    if kind in('yin','yang'):
        a,b=('#2f2848','#f7efdf') if kind=='yin' else ('#f7efdf','#2f2848');A,B=mat(a),mat(b);crosse(root,k);poignee(root,k);box(1.0,.34,.38,.1,A,parent=root,loc=(.0,0,.06));box(.8,.36,.1,.04,m,parent=root,loc=(-.02,0,.27));lathe([(.0,-.3),(.14,-.3),(.14,.3)],A,parent=root,loc=(.7,0,.06),rot=X);tour(root,[(.5,.21,.06)],tr)
        c=empty((-.02,-.19,.03),(0,0,0),.15,root);ball(B,lambda d:d*[1,.25,1],nu=48,nv=24,parent=c);ball(A,lambda d:np.c_[np.maximum(d[:,0],0),d[:,1]*.3-.06,d[:,2]],nu=48,nv=24,parent=c);ball(A,lambda d:d*[.5,.35,.5],nu=32,nv=16,parent=c,loc=(0,-.02,.5));ball(B,lambda d:d*[.5,.42,.5],nu=32,nv=16,parent=c,loc=(0,-.04,-.5))
        if kind=='yin':
            P=[(.62,.78),(1.14,.52,1),(1.4,.22,1),(1.42,-.14,1),(1.2,-.46,1),(.66,-.74),(1.02,-.34,1),(1.12,.02,1),(1.0,.38,1)];plate(P,.04,.04,mat('#8b6ae0'),parent=root,loc=(0,0,.04));ball(tr,lambda d:d*[.16,.16,.16],parent=root,loc=(.98,0,.06))
        else:
            for i in range(10):t=i*math.pi/5;tube([(1.1+.3*math.cos(t),0,.06+.3*math.sin(t)),(1.1+.58*math.cos(t),0,.06+.58*math.sin(t))],[.1,.01],mat('#f0a52e'),parent=root,smooth=False)
            ball(mat('#ffd257'),lambda d:d*[.36,.18,.36],parent=root,loc=(1.1,0,.06));tube([(1.1+.2*(1-u*.9)*math.cos(u*11),-.17-.02*u,.06+.2*(1-u*.9)*math.sin(u*11)) for u in np.linspace(0,1,12)],.035,mat('#f0892e'),parent=root)
        orne(root,k,.35,.3,1.1)
FAM=dict(sarbacane=range(4),riz=range(8),baguettes=range(12),patate=range(12),jaderay=range(12),fusee=range(4,12),dragon=range(8,12),yin=range(12),yang=range(12))
if __name__=='__main__':
    F=sys.argv[1].split(',') if len(sys.argv)>1 else FAM
    for f in F:
        for r in FAM[f]:
            if len(sys.argv)>2 and str(r) not in sys.argv[2].split(','):continue
            reset();g=empty((.1,0,.12),(0,0,R(-8)));gun(f,g,r);ball(mat(K),lambda d:d*[.25,.22,.23],loc=(-.0,-.26,-.02));prend(f'w_{f}_{r}',.5,.1,3.3,1.9,pitch=6,res=2.6,samples=32,ground=False,key=1.05)
