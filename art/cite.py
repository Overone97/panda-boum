# La cité de guilde, vue de face : six paliers, du campement à la cité céleste. Les pandas s'y promènent (tracés dans RAW/cite_N.json).
# python cite.py [essai] [1,2,...] [fond] [rang]   donne cite_N.png (décor) et cite_N_av.png (parapets, dessinés devant les pandas)
import sys,json;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from monde import *
E='essai' in sys.argv;OR='#e8a838';P_=16
T=[None,
 dict(mur=('#8a5a38','#6e4429','#a8713f'),toit=('#d9b25a','#c0964a'),bord='#8a5a38',corps='#c98a52',bois='#6e4429',sol=('#86a34d','#9db55c','#c4a56a'),hm=1.5,ht=2.7,et=1,tours=.6,style='pieux',lum=0),
 dict(mur=('#7fae4c','#5f9438','#b5793f'),toit=('#c98a4a','#a86f38'),bord='#7a4a2c',corps='#e8cfa0',bois='#7a4a2c',sol=('#86a34d','#9db55c','#d0b079'),hm=2.1,ht=3.8,et=2,tours=1.2,style='pieux',lum=1),
 dict(mur=('#d9a26a','#b5744a','#f0d9b0'),toit=('#d8483a','#b5342f'),bord='#f0c25a',corps='#f7e6c4',bois='#a8402f',sol=('#86a34d','#a9bd62','#e0c492'),hm=2.6,ht=4.8,et=3,tours=2.0,style='brique',lum=1),
 dict(mur=('#9aa3b4','#6f7a90','#c3cad6'),toit=('#3f6fa8','#2f5486'),bord='#e8c268',corps='#e9e2d4',bois='#4a5a78',sol=('#7f9f54','#9db55c','#cfc6b4'),hm=3.0,ht=5.6,et=4,tours=2.8,style='brique',lum=1),
 dict(mur=('#efe9da','#c9c6b4','#ffffff'),toit=('#2fa583','#1f7f66'),bord=OR,corps='#fbf3df',bois='#c2414a',sol=('#7fae5c','#a5c96f','#f0e6cc'),hm=3.2,ht=6.1,et=5,tours=3.5,style='brique',lum=1),
 dict(mur=('#8f7fe0','#6a58c0','#e8dcff'),toit=('#f0b63c','#d08f28'),bord='#fff0c0',corps='#fdf6ff',bois='#6a3fb0',sol=('#b9a5ec','#d6c6f7','#ffe6b0'),hm=3.4,ht=6.5,et=6,tours=4.3,style='brique',lum=1)]
RO=np.random.default_rng(7)
def toit(p,w,d,h,c,c2,parent=None,rel=.42):
    """Toit de pagode : pans creusés, coins relevés, tuiles et liseré."""
    n=96;m=16;V=[]
    q=lambda t:((abs(math.cos(t))**9+abs(math.sin(t))**9)**(-1/9))
    for j in range(m):
        s=j/(m-1);k=1-s*.9
        for i in range(n):
            t=2*math.pi*i/n;r=q(t);x,y=r*math.cos(t),r*math.sin(t);co=abs(math.sin(2*t))**5
            V.append((x*w/2*k*(1+.07*co*(1-s)),y*d/2*k*(1+.07*co*(1-s)),h*(s**1.55)+rel*co*(1-s)**3+.035*math.cos(i*math.pi/2)*(1-s)))
    e=empty(p,parent=parent);solid(mesh(V,grid(n,m),clay(c),parent=e),.1,.03)
    P=[V[i] for i in range(0,n,3)];tube([(x*1.01,y*1.01,z) for x,y,z in P],.075,clay(c2),cyclic=True,parent=e,res=3)
    for a in(1,3,5,7):
        t=a*math.pi/4;tube([(q(t)*math.cos(t)*w/2*(1-.9*s)*(1+.07*(1-s)),q(t)*math.sin(t)*d/2*(1-.9*s)*(1+.07*(1-s)),h*s**1.55+rel*(1-s)**3+.06) for s in np.linspace(0,1,7)],.07,clay(c2),parent=e)
    return e
def feu_fen(x,y,z,w,h,W,parent=None):
    box(w+.14,.1,h+.14,.03,clay(W['bois']),parent=parent,loc=(x,y,z));box(w,.12,h,.03,mat('#ffd98a',.6,emit=.9) if W['lum'] else clay('#5a3a28'),parent=parent,loc=(x,y-.02,z))
    tube([(x,y-.1,z-h/2),(x,y-.1,z+h/2)],.025,clay(W['bois']),parent=parent,smooth=False);tube([(x-w/2,y-.1,z),(x+w/2,y-.1,z)],.025,clay(W['bois']),parent=parent,smooth=False)
def etage(x,y,z,w,d,h,W,nf=2,porte=False):
    box(w,d,h,.06,clay(W['corps']),loc=(x,y,z+h/2))
    for s in np.linspace(-1,1,nf+1+(nf%2)):tube([(x+s*w/2*.97,y-d/2-.03,z),(x+s*w/2*.97,y-d/2-.03,z+h)],.085,clay(W['bois']),smooth=False)
    for q in(.08,h-.08):box(w+.16,d+.16,.16,.04,clay(W['bois']),loc=(x,y,z+q))
    F=np.linspace(-1,1,nf+2)[1:-1] if not porte else [-.68,.68]
    for s in F:feu_fen(x+s*w/2,y-d/2-.02,z+h*.52,min(.55,w/nf*.42),h*.42,W)
    if porte:
        lathe([(0,0),(.52,0),(.52,.1),(0,.1)],clay(W['bord']),loc=(x,y-d/2+.04,z+h*.42),rot=(R(90),0,0));box(.86,.16,h*.5,.04,clay(W['bord']),loc=(x,y-d/2-.02,z+h*.25));box(.62,.2,h*.52,.04,clay(W['bois']),loc=(x,y-d/2-.04,z+h*.27))
def fleche(x,y,z,W,k=1):
    lathe([(.0,0),(.2*k,.02),(.1*k,.16*k),(.17*k,.32*k),(.07*k,.5*k),(.11*k,.62*k),(0,1.15*k)],clay(W['bord']),loc=(x,y,z),soft=True)
def pagode(x,y,z,w,n,W,h=1.55,porte=True,r=.8):
    for i in range(n):
        etage(x,y,z,w,w*.72,h,W,2 if w<2.2 else 4 if not(porte and i==0) else 2,porte and i==0);z+=h
        toit((x,y,z-.06),w*1.55,w*1.2,h*(.62 if i<n-1 else 1.0),W['toit'][0],W['bord'] if W['bord']!='#8a5a38' else W['toit'][1]);z+=h*.42 if i<n-1 else h*.9;w*=r;h*=.93
    fleche(x,y,z-.1,W,.75+.1*n);return z
def fanion(x,y,z,h,c,seed,l=.95):
    tube([(x,y,z),(x,y,z+h)],[.06,.045],clay('#6e4429'),smooth=False);ball(clay(OR),lambda d:d*.1,loc=(x,y,z+h),nu=16,nv=10);N,M=16,9;V=[]
    for j in range(M):
        for i in range(N):u,v=i/(N-1),j/(M-1);V.append((x+u*l,y+.12*math.sin(u*6+seed)*u,z+h-.12-v*.5*(1-.0*u)-(.12*math.sin(u*5+seed)*u)-(v-.5)*u*.18))
    solid(mesh(V,grid(N,M,False),clay(c)),.05,.015)
def hutte(x,y,z,s,W):
    lathe([(s*.8,0),(s*.86,s*.5),(s*.8,s*.95),(0,s*.95)],clay(W['corps']),loc=(x,y,z),rfun=lambda t:1+.02*math.cos(18*t));lathe([(s*1.25,s*.72),(s*.9,s*1.15),(s*.4,s*1.8),(.03,s*2.15)],clay(W['toit'][0]),loc=(x,y,z),soft=True,rfun=lambda t:1+.035*math.cos(26*t));torus(s*1.2,.07,clay(W['toit'][1]),loc=(x,y,z+s*.76));ball(clay(W['toit'][1]),lambda d:d*.16*s,loc=(x,y,z+s*2.15),nu=20,nv=12)
    box(s*.5,.1,s*.72,.04,clay(W['bois']),loc=(x,y-s*.84,z+s*.36))
def tente(x,y,z,s,c,c2):
    lathe([(s*1.05,0),(s*.62,s*.75),(.06,s*1.75)],clay(c),n=48,loc=(x,y,z),rfun=lambda t:1+.05*math.cos(8*t));tube([(x,y,z+s*1.6),(x+.05,y,z+s*2.05)],.05,clay('#6e4429'),smooth=False)
    plate([(-s*.3,0),(s*.3,0),(0,s*1.05)],.03,.03,clay(c2),loc=(x,y-s*.98,z),rot=(R(-31),0,0))
    for a in range(5):t=R(200+35*a);tube([(x+math.cos(t)*s*.55,y+math.sin(t)*s*.55,z+s*.86),(x+math.cos(t)*s*1.5,y+math.sin(t)*s*1.5,z)],.02,clay('#e2bd84'),smooth=False)
def arbre(x,y,z,s,cs):
    tube([(x,y,z),(x+.06*s,y,z+.6*s),(x,y,z+1.2*s)],[.15*s,.11*s,.09*s],clay('#7a4a30'))
    g=np.random.default_rng(int(abs(x*31+y*17)*10))
    for i in range(6):a=i*1.05;q=g.uniform(.42,.58)*s;ball(clay(cs[i%len(cs)]),lambda d:d*[q,q*.9,q*.85]*(1+.05*np.sin(9*d[:,0]+8*d[:,2]+i))[:,None],loc=(x+math.cos(a)*.42*s,y+math.sin(a)*.3*s,z+(1.35+.3*(i%2))*s),nu=40,nv=26)
def bambous(x,y,z,s,n=4):
    for i in range(n):
        g=np.random.default_rng(i*7+int(abs(x)*9));u,h=x+(i-n/2)*.24*s,s*g.uniform(1.6,2.4);k=g.uniform(-.12,.12)
        for j in range(5):lathe([(.075*s,0),(.065*s,h/5-.03),(.08*s,h/5)],clay(('#6fae3c','#5f9f38')[j%2]),loc=(u+k*j*.3,y+.1*(i%2),z+j*h/5),n=20)
        for j in range(5):a=j*1.3+i;ball(clay(('#4f9a3a','#86bf4a')[j%2]),lambda d:d*[.34*s,.09*s,.05*s],loc=(u+k*1.4+math.cos(a)*.26*s,y+math.sin(a)*.12,z+h*(.72+.07*j)),rot=(0,R(25*math.cos(a)),a),nu=20,nv=10)
def bloc(x0,x1,y0,y1,z0,z1,W,rang=.42):
    """Mur en blocs de pâte montés un par un."""
    box(x1-x0-.06,y1-y0-.08,z1-z0,.03,clay(W['mur'][1]),loc=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));n=max(1,round((z1-z0)/rang));h=(z1-z0)/n
    for j in range(n):
        x=x0-(.45 if j%2 else 0)
        while x<x1:
            l=RO.uniform(.72,1.1);a,b=max(x,x0),min(x+l,x1);x+=l
            if b-a>.12:box(b-a-.045,.2,h-.045,.055,clay(W['mur'][0] if RO.random()<.78 else W['mur'][2]),loc=((a+b)/2,y0-.02+RO.uniform(-.02,.02),z0+(j+.5)*h),rot=(0,R(RO.uniform(-1,1)),0))
def pieux(x0,x1,y,z0,z1,W,r=.17):
    x=x0+r
    while x<x1:h=z1-z0+RO.uniform(-.06,.06);lathe([(r,0),(r*.95,h*.5),(r,h-.02),(0,h)],clay(W['mur'][RO.integers(0,2)*1 if RO.random()<.8 else 2]),loc=(x,y+RO.uniform(-.03,.03),z0),n=18);x+=r*2
    for q in(.28,.8):tube([(x0,y-r-.02,z0+(z1-z0)*q),((x0+x1)/2,y-r-.05,z0+(z1-z0)*q-.05),(x1,y-r-.02,z0+(z1-z0)*q)],.07,clay('#d9b77a'))
def tour(x,y,h,r,W,z=0,n=0):
    if W['style']=='pieux':
        for s in(-1,1):
            for t in(-1,1):tube([(x+s*r,y+t*r*.8,z),(x+s*r*.8,y+t*r*.6,z+h)],.12,clay(W['mur'][1] if n<2 else '#7a4a2c'),smooth=False)
        for q in(.35,.7):tube([(x-r*.95,y-r*.8,z+h*q),(x+r*.95,y-r*.8,z+h*(q+.12))],.06,clay('#a8713f'),smooth=False)
        box(r*2.3,r*2,.18,.05,clay('#a8713f'),loc=(x,y,z+h));box(r*1.7,r*1.3,.9,.05,clay(W['corps']),loc=(x,y,z+h+.5));toit((x,y,z+h+.95),r*3,r*2.6,.9,W['toit'][0],W['toit'][1])
    else:
        L=lambda t:1+.0*t;N=max(3,round(h/.5))
        for j in range(N):
            m=11
            for i in range(m):
                a=2*math.pi*(i+(j%2)*.5)/m
                if math.sin(a)<.35:box(2*math.pi*r/m-.04,.2,h/N-.04,.05,clay(W['mur'][0] if RO.random()<.75 else W['mur'][2]),loc=(x+math.cos(a)*r,y+math.sin(a)*r,z+(j+.5)*h/N),rot=(0,0,a+R(90)))
        lathe([(r*.96,0),(r*.96,h)],clay(W['mur'][1]),loc=(x,y,z));lathe([(r*1.02,h-.05),(r*1.28,h+.18),(r*1.28,h+.32),(0,h+.32)],clay(W['mur'][2]),loc=(x,y,z));torus(r*1.24,.06,clay(W['bord']),loc=(x,y,z+h+.3))
        etage(x,y,z+h+.3,r*1.7,r*1.7,.95,W,2);toit((x,y,z+h+1.2),r*3.3,r*3,1.25,W['toit'][0],W['bord']);fleche(x,y,z+h+2.3,W,.6)
def parapet(x0,x1,y,z,W,n,trou=None):
    if W['style']=='pieux':
        x=x0+.3
        while x<x1:
            if not(trou and abs(x)<trou):lathe([(.13,0),(.12,.42),(.02,.62)],clay(W['mur'][int(x*3)%2]),loc=(x,y,z-.05),n=16)
            x+=.52
        for a,b in(((x0,-trou),(trou,x1)) if trou else ((x0,x1),)):tube([(a,y-.1,z+.26),(b,y-.1,z+.26)],.06,clay('#d9b77a'),smooth=False)
    else:
        for a,b in(((x0,-trou),(trou,x1)) if trou else ((x0,x1),)):
            box(b-a,.3,.26,.05,clay(W['mur'][2]),loc=((a+b)/2,y,z+.1));k=max(2,round((b-a)/.95))
            for i in range(k):x=a+(i+.5)*(b-a)/k;box(.5,.32,.4,.07,clay(W['mur'][0]),loc=(x,y,z+.4));n>=5 and ball(clay(W['bord']),lambda d:d*[.13,.13,.13],loc=(x,y,z+.68),nu=18,nv=10)
def ile(W,n):
    f=lambda t:(abs(math.cos(t))**3+abs(math.sin(t))**3)**(-1/3)*(1+.012*math.sin(7*t)+.01*math.sin(13*t+1))
    e=empty((0,1.0,0),(0,0,0),(8.9,8.6,1));lathe([(0,0),(.985,0),(1,-.12),(.985,-.3),(.97,-.55),(.985,-.8),(.95,-1.25),(.8,-1.3),(0,-1.3)],clay(W['sol'][0]),rfun=f,parent=e,n=160,sharp=40)
    for q,z,c in((.996,-.42,W['sol'][2]),(.992,-.78,'#a8713f' if n<6 else '#8f7fe0'),(.975,-1.08,'#7d4a30' if n<6 else '#6a58c0')):tube([(8.9*q*f(t)*math.cos(t),1.0+8.6*q*f(t)*math.sin(t),z) for t in np.linspace(0,2*np.pi,60,endpoint=False)],.15,clay(c),cyclic=True,res=3)
    # Fil cousu sur le bord
    for t in np.linspace(R(182),R(358),52):a=t+.02;tube([(8.55*f(t)*math.cos(t),1+8.25*f(t)*math.sin(t),.03),(8.55*f(a)*math.cos(a),1+8.25*f(a)*math.sin(a),.03)],.035,clay('#fff0cc'),smooth=False)
    g=np.random.default_rng(4)
    for i in range(26):
        x,y=g.uniform(-8,8),g.uniform(-6.4,-2.6);q=g.uniform(.3,.8);abs(x)>1.4 and ball(clay(W['sol'][1]),lambda d:d*[q,q*.6,.03],loc=(x,y,.0),nu=30,nv=12)
    # Chemin de la porte : dalles
    for j in range(8):
        for s in range(-1,2):
            if g.random()<.93:q=g.uniform(.3,.4);lathe([(q,0),(q*.95,.07),(0,.08)],clay(W['sol'][2]),n=7,loc=(s*.72+g.uniform(-.07,.07)+(j%2)*.2-.1,-2.6-j*.55,0),rot=(0,0,g.uniform(0,6)),scale=(1.05,.72,1))
def cite(n,av):
    """av : ne garder que les parapets, posés devant les pandas."""
    global RO;RO=np.random.default_rng(7);lib._g=np.random.default_rng(3);W=T[n];hm,ht=W['hm'],W['ht'];pal=proto
    parapet(-7.2,7.2,-1.95,hm,W,n);parapet(-5.1,5.1,1.0,ht,W,n)
    zb=ht+1.55 if n>1 else ht+1.15;parapet(-1.55-.12*n,1.55+.12*n,2.0,zb,W,n)
    if av:return
    ile(W,n)
    # Rempart et porte
    if W['style']=='pieux':
        for a,b in((-7.3,-1.35),(1.35,7.3)):pieux(a,b,-1.9,0,hm,W);pieux(-1.35,1.35,-1.9,hm*.86,hm,W,.11)
    else:
        for a,b in((-7.3,-1.3),(1.3,7.3)):bloc(a,b,-2,-.3,0,hm,W)
        bloc(-1.4,1.4,-2.02,-.3,hm*.78,hm,W);box(15,.12,.14,.04,clay(W['bord']),loc=(0,-2.14,hm-.06));box(14.9,.3,.3,.06,clay(W['mur'][2]),loc=(0,-2.08,.12))
    box(14.6,1.75,.16,.04,clay(W['mur'][2] if W['style']!='pieux' else '#b5793f'),loc=(0,-1.1,hm-.06))
    # Battants ouverts et linteau
    pa=clay('#8a5a38' if n<4 else W['bois']);box(2.7,.05,hm*.85,.02,clay('#2c1c22'),loc=(0,-1.0,hm*.42))
    for s in(-1,1):
        box(1.15,.16,hm*.76,.05,pa,loc=(s*1.62,-2.3,hm*.38),rot=(0,0,R(-24*s)))
        for q in(.2,.55):box(1.0,.2,.1,.03,clay(W['bord'] if n>2 else '#4a3a34'),loc=(s*1.62,-2.34,hm*q),rot=(0,0,R(-24*s)))
        lathe([(.24,0),(.2,.1),(.19,hm+.1),(.26,hm+.2),(0,hm+.22)],clay(W['bois']),loc=(s*1.25,-2.12,0));n>=3 and lanterne((s*1.25,-2.5,hm*.62),1.0)
    # Tours du rempart
    for s in(-1,1):
        tour(s*7.0,.35,hm+W['tours'],.62+.05*n,W,0,n)
        if n>=4:tour(s*2.7,.3,hm+W['tours']*.45,.5+.03*n,W,0,n)
    # Ville entre les murs et la terrasse
    if n==1:
        tente(-5.0,1.7,0,1.45,'#e8d6ae','#c2503a');tente(5.0,1.8,0,1.5,'#d8c08a','#4f8f5c');tente(-3.3,2.6,0,1.2,'#c98a52','#7a4a2c')
    elif n==2:
        for x,y,s in((-5.9,1.5,1.0),(5.8,1.6,1.05),(-5.6,3.6,1.2),(5.5,3.8,1.2)):hutte(x,y,.6*(y>3),s*(1.2 if y>3 else 1),W)
    else:
        for x,y,z,w,k in((-6.0,2.6,hm*.35,1.5,1),(6.0,2.6,hm*.35,1.5,1),(-6.1,4.8,hm*.9,1.7,1+(n>=5)),(6.1,4.8,hm*.9,1.7,1+(n>=5))):pagode(x,y,z,w,k,W,1.25,False)
    # Terrasse et escaliers
    if W['style']=='pieux':pieux(-5.2,5.2,1.1,0,ht,W,.19)
    else:bloc(-5.2,5.2,1.05,3,0,ht,W);box(10.5,.12,.14,.04,clay(W['bord']),loc=(0,.93,ht-.06))
    box(10.4,6.4,.18,.05,clay(W['mur'][2] if W['style']!='pieux' else '#b5793f'),loc=(0,4.2,ht-.07))
    k=max(4,round((ht-hm)/.24))
    for i in range(k):box(1.7,.3,.2,.04,clay(W['mur'][2] if n>2 else '#c98a52'),loc=(0,.95-(k-i)*.0-.02*(k-i),hm+(i+.5)*(ht-hm)/k))
    # Donjon : un étage de plus à chaque palier, avec le balcon du chef
    z=ht;w=2.5+.2*n
    if n==1:
        for s in(-1,1):
            for y in(2.1,3.6):tube([(s*1.45,y,z),(s*1.35,y,z+1.1)],.13,clay(W['mur'][1]),smooth=False)
        box(3.4,2.2,.2,.05,clay('#a8713f'),loc=(0,2.95,z+1.05));tente(0,3.4,z+1.12,1.35,'#c2503a','#f0d9a0');fanion(1.0,3.6,z+1.1,3.2,'#d8483a',1,1.2)
        tente(-3.4,3.6,z,.95,'#e8d6ae','#7a4a2c');box(.9,.6,.5,.05,clay('#8a5a38'),loc=(3.4,2.6,z+.25));bambous(4.2,3.6,z,1.0)
        f=empty((3.0,-4.4,0));
        for i in range(5):a=i*1.257;tube([(3+.5*math.cos(a),-4.6+.4*math.sin(a),.05),(3-.1*math.cos(a),-4.6,.42)],.09,clay('#7a4a2c'),smooth=False)
        for i,(h,c) in enumerate(((.95,'#f0632a'),(.7,'#ffa62e'),(.45,'#ffe07a'))):lathe([(.0,0),(.3-.06*i,.2*h),(.2-.04*i,.6*h),(0,h)],mat(c,.6,emit=.35),loc=(3,-4.6-.08*i,.3),soft=True)
    else:
        etage(0,4.0,z,w*1.12,3.4,1.5,W,2,True);box(w*1.12+.75,4.4,.2,.05,clay(W['mur'][2] if n>2 else '#b5793f'),loc=(0,4.0,z+1.5));tube([(-w*.56-.3,1.86,z+1.44),(w*.56+.3,1.86,z+1.44)],.07,clay(W['bord']),smooth=False)
        zf=pagode(0,4.3,z+1.6,w*.92,W['et']-1,W,1.5,True,.83)
        for s in(-1,1):
            if n>=3:pagode(s*3.9,4.2,z,1.45,1+(n>=4)+(n>=6),W,1.25,False)
            else:hutte(s*3.7,3.6,z,1.0,W)
    # Verdure, fanions, lanternes
    cs=[('#5f9438','#7fb043')]*3+[('#5f8f4a','#86a85a')]+[('#ee8fb6','#f9bcd3','#f5add0')]+[('#ffd45e','#ffe79a','#ff9ec0')]
    for s in(-1,1):
        arbre(s*7.4,-3.6,0,1.0+.05*n,cs[n-1]);bambous(s*5.9,-3.0,0,.95,4 if n<6 else 0)
        if n>=2:fanion(s*4.6,-.9,hm,2.0+.12*n,('#e0483c','#f5bf35')[s>0],s*2)
        if n>=5:arbre(s*4.6,1.9,ht,.75,cs[n-1])
    if n>=3:
        for s in(-1,1):
            P=[(s*(1.5+.62*i),-2.3,hm-.35-.28*math.sin(math.pi*i/9)) for i in range(10)];tube(P[::3],.025,clay('#5a3a28'))
            for i,c in zip((2,4,6,8),('#e0483c','#f5bf35','#3f8fd0','#6fb83c')):plate([(-.16,0),(.16,0),(0,-.38)],.015,.03,clay(c),loc=(P[i][0],-2.36,P[i][2]))
    if n==6:
        for x,z,k in((-7.6,9.6,1.0),(7.7,11.2,1.15),(-5.6,13.6,.7)):
            lathe([(0,.1),(1.0*k,.05),(1.05*k,-.1),(.7*k,-.6*k),(.28*k,-1.15*k),(0,-1.4*k)],clay('#b9a5ec'),loc=(x,6,z),soft=True,rfun=lambda t:1+.08*math.sin(5*t));pagode(x,6,z+.08,.85*k,1,W,.8*k,False);arbre(x+.62*k,5.6,z+.05,.45*k,cs[5])
        for s in(-1,1):
            for i in range(3):h=(1.5,1.0,.7)[i];lathe([(.2,0),(.26,h*.3),(.2,h*.75),(0,h)],mat('#7fe8d0',.4,emit=.25),n=6,smooth=False,loc=(s*(5.5+i*.42),-3.1-.25*(i%2),0),rot=(0,R(s*8*(i-1)),0))
        for i in range(11):
            g=np.random.default_rng(i)
            for j in range(4):q=g.uniform(.6,1.0);ball(clay(('#ffffff','#f3e6ff')[j%2]),lambda d:d*[q*1.2,q*.8,q*.75],loc=((i-5)*1.42+(j-1.5)*.5,-6.9+g.uniform(-.2,.6),-1.35+g.uniform(-.1,.25)),nu=36,nv=22)
def tracés(n):
    """Chemins des pandas, en unités du jeu : y du sol, x de gauche à droite, devant les parapets ou non."""
    W=T[n];zb=W['ht']+(1.6 if n>1 else 1.15);v=lambda y,z:-(y*math.sin(R(P_))+z*math.cos(R(P_)))*U
    return dict(sol=[[v(-5.6,0),-6.6*U,6.6*U],[v(-4.1,0),-6.4*U,6.4*U]],mur=[v(-1.35,W['hm']),-6.7*U,6.7*U],haut=[v(1.75,W['ht']),-4.5*U,4.5*U],chef=[v(2.55,zb),-(1.0+.1*n)*U,(1.0+.1*n)*U])
def statue(k):
    """Dragon enroulé autour d'une colonne : bronze (10 premières guildes), argent (podium), or (première)."""
    c,c2,o=[('#e8a838','#ffd873','#3fd0a8'),('#c3cad6','#eef2f7','#5aa8f0'),('#b5743f','#d99a5c','#e0483c')][k-1];m=clay(c);h=[3.6,3.1,2.6][k-1]
    for q,z,b in((1.5,.18,'#6f7a90'),(1.2,.5,'#9aa3b4')):box(q,q*.8,.34,.07,clay(b),loc=(0,0,z))
    lathe([(.36,.6),(.32,.8),(.3,h-.2),(.42,h),(0,h+.02)],clay('#c2414a' if k==1 else '#5a6580' if k==2 else '#7a4a30'),rfun=lambda t:1+.04*math.cos(9*t));torus(.4,.06,m,loc=(0,0,h-.02));torus(.38,.05,m,loc=(0,0,.75))
    n=26;P=[]
    for i in range(n):t=i/(n-1);a=R(-60)+t*2*math.pi*2.2;P.append((.52*math.cos(a),.52*math.sin(a),.85+t*(h-1.0)))
    P+=[(-.1,-.62,h-.05),(-.32,-.62,h+.35),(-.18,-.62,h+.75)];tube(P,[.05+.16*min(1,i/9) for i in range(len(P))],m,res=6)
    for i in range(3,len(P)-1,1):x,y,z=P[i];l=math.hypot(x,y);lathe([(.075,0),(.0,.2)],clay(c2),n=8,loc=(x*1.05,y*1.05,z+.13))
    H=empty((-.12,-.72,h+.95),(0,0,0),1.15);ball(m,lambda d:d*[.34,.32,.28],parent=H);ball(m,lambda d:d*[.24,.3,.16],parent=H,loc=(-.02,-.3,-.08))
    for s in(-1,1):
        tube([(s*.16,.02,.2),(s*.3,.1,.5),(s*.24,.12,.78)],[.075,.055,.015],clay(c2),parent=H);tube([(s*.18,-.42,-.06),(s*.5,-.5,.02),(s*.72,-.42,.3)],[.035,.03,.01],clay(c2),parent=H);ball(clay('#fff6da'),lambda d:d*.085,parent=H,loc=(s*.16,-.26,.1),nu=20,nv=12);ball(clay('#241d2c'),lambda d:d*.045,parent=H,loc=(s*.165,-.335,.1),nu=16,nv=10);ball(clay(c2),lambda d:d*.05,parent=H,loc=(s*.1,-.58,-.02),nu=14,nv=8);lathe([(.035,0),(0,-.13)],clay('#fff6da'),n=8,parent=H,loc=(s*.12,-.5,-.18))
    ball(mat(o,.35,emit=.35),lambda d:d*.2,loc=(.5,-.62,h+.25));tube([(.0,-.6,h+.05),(.3,-.66,h+.1),(.5,-.6,h+.12)],[.1,.08,.05],m)
def fond():
    """Collines et nuages derrière la cité."""
    g=np.random.default_rng(8)
    for c,y,z,am in(('#a9c8dc',9,3.2,2.2),('#8fb8a8',6,1.6,1.7),('#86ad62',3,0,1.2)):
        for i in range(7):q=g.uniform(1.8,2.9);ball(clay(c),lambda d:d*[q*1.25,.8,q*am*.8]*(1+.03*np.sin(6*d[:,0]+5*d[:,2]+i))[:,None],loc=((i-3)*3.1+g.uniform(-.6,.6),y,z-1.6),nu=70,nv=40)
    for x,z,k in((-6.5,9.6,1.5),(5.8,11.2,1.7),(-1.5,12.6,1.2),(7.8,7.4,1.1)):
        for i in range(6):q=k*g.uniform(.32,.5);ball(clay('#ffffff' if i%2 else '#eef4fb'),lambda d:d*[q*1.2,q*.6,q*.8],loc=(x+(i-2.5)*.34*k,8,z+q*.45),nu=40,nv=26)
U=55
if __name__=='__main__':
    q=[a for a in sys.argv[1:] if a[0].isdigit()];ns=[int(x) for x in q[0].split(',')] if q else [] if 'rang' in sys.argv or 'fond' in sys.argv else range(1,7)
    for n in ns:
        W=T[n];haut=[0,8.6,11.6,14.6,17.6,20.6,23.4][n]
        for av in(0,1):
            reset();cite(n,av);nom=f'cite_{n}'+('_av' if av else '');cz=(haut-3.6)/2/math.cos(R(P_))
            prend(nom,0,cz,18.6,haut+3.6,units=U,pitch=P_,res=.6 if E else 1.35,samples=12 if E else 48,ground=False);j=json.load(open(RAW+nom+'.json'));j['chemins']=tracés(n);json.dump(j,open(RAW+nom+'.json','w'))
    if 'rang' in sys.argv:
        for k in(1,2,3):reset();lib._g=np.random.default_rng(3);statue(k);prend(f'cite_r{k}',0,2.55,2.6,5.6,units=U,pitch=P_,res=2.4,samples=16 if E else 48,ground=False)
    if 'fond' in sys.argv:reset();lib._g=np.random.default_rng(3);fond();prend('cite_fond',0,6.6,18.6,15,units=U,pitch=6,res=.6 if E else 1.1,samples=12 if E else 40,ground=False)
