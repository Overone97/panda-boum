# Les boss des mondes 6 à 8, puis tous les boss « éveillés », sculptés avec les outils de boss.py.
# python boss2.py [crapaud,kraken,phenix] [eveil]
from boss import *
import boss,lib
def crapaud(w):
    f=clay('#6f8f3e');f2=clay('#8fae4c');dk=clay('#4a6330');bl=clay('#ead9a0');v=clay('#c25b8f');g=np.random.default_rng(5)
    o=blob([((0,.5,1.75),(1.95,1.75,1.35)),((0,-.55,2.35),(1.6,1.15,1.0)),((0,-1.0,1.75),(1.45,.85,.75))]+[((s*1.7,1.1,1.0),(.95,1.25,.95)) for s in(-1,1)]+[p for s in(-1,1) for p in cap([(s*1.35,-.55,1.5),(s*1.85,-1.05,.9),(s*1.7,-1.5,.3)],[.6,.45,.36])],f,w,.06,8)
    # Gorge gonflée, plus claire, avec des plis
    ball(bl,lambda d:d*[1.28,.95,.92]*(1+.025*np.sin(16*d[:,2]))[:,None],parent=w,loc=(0,-.95,1.2))
    # Grande bouche en arc et langue
    M=[(1.5*math.sin(t),-1.0-.98*math.cos(t),2.02+.34*abs(math.sin(t))**2) for t in np.linspace(-1.45,1.45,15)];tube(M,[.03]+[.1]*13+[.03],clay('#3a2030'),parent=w)
    tube([(p[0]*1.01,p[1]*1.01,p[2]+.17) for p in M],[.04]+[.13]*13+[.04],f2,parent=w)
    tube([(.35,-1.9,2.0),(.5,-2.35,1.85),(.62,-2.6,1.35),(.6,-2.7,.95)],[.2,.24,.24,.16],clay('#e2607a'),parent=w)
    for s in(-1,1):
        fangs(w,[((s*.95,-1.82,2.1),(s*1.0,-1.98,1.62),.12),((s*.55,-1.95,2.03),(s*.57,-2.07,1.75),.08)],bl)
        ball(f,lambda d:d*[.66,.62,.62],parent=w,loc=(s*.98,-.85,3.25));ball(clay('#ffb52e'),lambda d:d*[.48,.4,.46],parent=w,loc=(s*1.05,-1.2,3.33))
        ball(clay('#1c1420'),lambda d:d*[.32,.12,.13],parent=w,loc=(s*1.07,-1.56,3.33));ball(clay('#fff6dc'),lambda d:d*[.08,.05,.08],parent=w,loc=(s*1.07-.15,-1.64,3.46))
        tube([(s*.42,-1.3,3.42),(s*.95,-1.45,3.78),(s*1.6,-1.0,3.72)],[.1,.2,.08],dk,parent=w);ball(clay('#3a2030'),lambda d:d*[.09,.06,.07],parent=w,loc=(s*.22,-1.82,2.72))
        for x,y,z,a in((s*1.7,-1.55,.16,0),(s*2.0,-.1,.18,s*.6)):
            for k in(-1,0,1):b=(x+k*.45+a*.4,y-.85+abs(k)*.18,z-.05);tube([(x,y,z+.12),((x+b[0])/2,(y+b[1])/2,z+.06),b],[.26,.17,.13],f2,parent=w);ball(v,lambda d:d*[.17,.2,.14],parent=w,loc=b)
        ball(f,lambda d:d*[.85,1.15,.72]*(1+.03*np.sin(9*d[:,1]))[:,None],parent=w,loc=(s*2.05,.95,1.0))
    # Verrues, posées sur la peau
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg)
    for i in range(46):
        th=g.uniform(0,6.28);d=Vector((math.cos(th),math.sin(th),g.uniform(.05,1.0))).normalized();c=Vector((0,.2,1.9));ok,p,n,_=e.ray_cast(c+d*6,-d)
        if ok and not(p.y<-1.0 and p.z<2.9):r=g.uniform(.09,.22);ball(clay(['#9cbb54','#5b7a36','#c25b8f'][i%3 if i%4 else 2]),lambda q:q*[r,r,r*.75],parent=w,loc=tuple(p),nu=24,nv=14)
    # Un village de champignons sur le dos
    for x,y,z,h,r,c,a in((-.1,.75,2.85,1.7,1.0,'#d2447a',-6),(-1.05,.9,2.5,1.05,.62,'#e8893a',-22),(.95,1.0,2.5,1.25,.7,'#8a5bc4',20),(.45,.2,2.95,.6,.36,'#e8893a',14),(-.6,.1,2.9,.55,.34,'#8a5bc4',-16),(.2,1.75,2.4,1.0,.55,'#e8893a',4)):champi(empty((x,y,z),(R(-8),R(a),0),1,w),h,r,c)
    for s in(-1,1):tube([(s*.6,1.3,2.8),(s*.9,1.7,3.6),(s*1.4,1.8,4.1),(s*1.75,1.7,3.95)],[.08,.06,.05,.09],dk,parent=w)
def champi(e,h,r,c):
    lathe([(r*.34,-.3),(r*.26,h*.5),(r*.3,h)],clay('#f1e2c0'),soft=True,parent=e);lathe([(0,h+r*.62),(r*.5,h+r*.52),(r*.88,h+r*.2),(r,h-.04),(r*.9,h-.1),(r*.3,h+.02)],clay(c),soft=True,parent=e)
    for i in range(7):t=i*2.4;q=.28+.5*(i/7);rr=r*q;z=h+r*(.62-.5*q*q)+.0;ball(clay('#fff2d6'),lambda d:d*[r*.13,r*.13,r*.06],parent=e,loc=(rr*math.cos(t),rr*math.sin(t),z-.02),rot=(0,q*.8*math.cos(t),0),nu=20,nv=12)
def kraken(w):
    f=clay('#c8455a');f2=clay('#e0705f');dk=clay('#8a2c4a');su=clay('#f7c9a8');co=clay('#ffb648')
    o=blob([((0,.75,4.15),(1.55,1.45,1.95)),((0,.35,2.6),(1.35,1.2,1.0)),((0,1.05,5.3),(1.1,1.1,1.15)),((0,-.1,2.1),(1.5,1.3,.8))],f,w,.07,10)
    for i in range(16):
        g=np.random.default_rng(40+i);t=g.uniform(-2.6,-.5);z=g.uniform(3.9,5.9);r=g.uniform(.1,.24);k=1.5-.18*max(0,z-4.6);ball(dk if i%3 else f2,lambda d:d*[r,r*.5,r*.85],parent=w,loc=(k*math.cos(t),.8+k*.95*math.sin(t),z),rot=(0,0,t+1.57),nu=24,nv=14)
    # Bras : chacun se déroule avec sa rangée de ventouses
    def bras(P,r0,flip=1):
        Q=cr(P,9);n=len(Q);rs=[r0*(1-.86*(i/(n-1))**1.15) for i in range(n)];tube([tuple(p) for p in Q],rs,f,parent=w);T=np.gradient(Q,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
        for i in range(5,n-2,2):
            v=np.array([0,-1.0,.25*flip]);v-=T[i]*np.dot(v,T[i]);v/=np.linalg.norm(v);sd=np.cross(T[i],v)
            for s in(-1,1):p=Q[i]+v*rs[i]*.86+sd*s*rs[i]*.42;q=max(.035,rs[i]*.34);ball(su,lambda d:d*q,parent=w,loc=tuple(p),nu=16,nv=10);ball(dk,lambda d:d*q*.45,parent=w,loc=tuple(p+v*q*.8),nu=12,nv=8)
    bras([(-1.0,.0,2.1),(-2.2,-.3,1.7),(-3.1,-.4,2.6),(-3.3,-.4,4.0),(-2.8,-.5,5.1),(-2.2,-.6,4.9),(-2.35,-.7,4.4)],.62)
    bras([(1.0,.1,2.1),(2.3,.0,1.6),(3.2,.0,2.5),(3.3,.0,3.9),(3.7,.0,5.1),(3.2,-.1,5.8),(2.7,-.2,5.4),(2.95,-.2,5.0)],.62)
    bras([(-.8,-.5,1.7),(-1.7,-1.3,.8),(-2.7,-1.6,.45),(-3.6,-1.3,.7),(-3.7,-1.2,1.4),(-3.3,-1.3,1.55)],.55)
    bras([(.8,-.5,1.7),(1.6,-1.4,.7),(2.6,-1.6,.4),(3.5,-1.2,.6),(3.8,-1.0,1.3),(3.4,-1.1,1.6)],.55)
    bras([(-.35,-.8,1.6),(-.7,-1.9,.8),(-1.3,-2.6,.4),(-2.0,-2.8,.5),(-2.1,-2.7,1.0),(-1.8,-2.7,1.05)],.5)
    bras([(.35,-.8,1.6),(.6,-1.9,.8),(1.2,-2.6,.4),(1.9,-2.7,.45),(2.1,-2.5,1.0),(1.8,-2.6,1.1)],.5)
    bras([(-.8,1.0,1.7),(-1.9,1.7,.9),(-2.9,1.9,1.6),(-3.1,1.8,2.6)],.55);bras([(.8,1.0,1.7),(1.9,1.8,.9),(2.8,2.0,1.4),(3.3,1.8,2.2)],.55)
    # Regard et bec
    for s in(-1,1):
        ball(dk,lambda d:d*[.58,.3,.56],parent=w,loc=(s*.72,-.68,3.2));ball(clay('#ffd84a'),lambda d:d*[.45,.26,.43],parent=w,loc=(s*.74,-.84,3.2));ball(clay('#1c1420'),lambda d:d*[.12,.09,.33],parent=w,loc=(s*.72,-1.07,3.2),rot=(0,R(s*12),0));ball(clay('#ffffff'),lambda d:d*.075,parent=w,loc=(s*.72-.14,-1.1,3.38),nu=16,nv=10)
        tube([(s*.08,-1.05,3.32),(s*.65,-1.05,3.78),(s*1.4,-.55,3.86)],[.13,.24,.08],f2,parent=w)
    ball(clay('#3a1428'),lambda d:d*[.62,.22,.42],parent=w,loc=(0,-1.2,2.12));lathe([(.36,0),(.3,.22),(0,.62)],co,parent=w,loc=(0,-1.22,2.38),rot=(R(152),0,0));lathe([(.26,0),(.2,.16),(0,.4)],co,parent=w,loc=(0,-1.24,1.86),rot=(R(38),0,0))
    fangs(w,[((s*x,-1.32,2.42-.1*x),(s*x,-1.42,2.42-l),.07) for s in(-1,1) for x,l in((.38,.42),(.52,.26))],clay('#fff2d6'))
    # Couronne de corail et coquillages, ancre volée
    for i in range(7):
        t=R(-105+35*i);b=(.85*math.sin(t),.95-.55*math.cos(t),6.0-.3*abs(math.sin(t)));k=1.2-.35*abs(math.sin(t));q=(b[0]*1.5,b[1]+.1,b[2]+k);tube([b,((b[0]+q[0])/2+.08,b[1],b[2]+k*.5),q],[.17,.13,.09],co,parent=w)
        for s in(-1,1):m=((b[0]+q[0])/2,b[1],b[2]+k*.5);tube([m,(m[0]+s*.24,m[1]-.05,m[2]+.2),(m[0]+s*.27,m[1]-.05,m[2]+.48)],[.09,.08,.06],co,parent=w)
    A=empty((-2.3,-1.05,4.35),(0,R(22),0),1.15,w);me=clay('#5f7f98');tube([(0,0,.9),(0,0,-1.1)],[.13,.15],me,parent=A,smooth=False);torus(.24,.08,me,parent=A,loc=(0,0,1.1),rot=(R(90),0,0));tube([(-.5,0,.55),(.5,0,.55)],[.1,.1],me,parent=A,smooth=False);tube([(-.95,0,-.35),(-.65,0,-.95),(0,0,-1.2),(.65,0,-.95),(.95,0,-.35)],[.03,.15,.18,.15,.03],me,parent=A)
    for x,y,z,r in((.95,-.35,4.6,.26),(-.7,-.55,4.95,.22),(.35,-.6,5.35,.17)):
        for i in range(5):t=i*1.257;ball(clay('#ffe3c0'),lambda d:d*[r*.4,r*.25,r*.55],parent=w,loc=(x+r*.5*math.sin(t),y,z+r*.5*math.cos(t)),rot=(0,t,0),nu=20,nv=12)
def phenix(w):
    f=clay('#4a5fc8');f2=clay('#6f8fe8');dk=clay('#2f3a8a');go=clay('#f5b83a');cr_=clay('#fff0cf');tq=clay('#4fd0c4');pk=clay('#f0719a')
    o=blob([((0,.15,3.3),(1.1,1.0,1.25)),((0,-.25,2.6),(.95,.85,.95)),((0,-.35,4.4),(.6,.6,.7)),((0,-.65,5.2),(.66,.68,.62)),((0,.7,2.6),(.7,.9,.7))]+[p for s in(-1,1) for p in cap([(s*.5,-.05,2.0),(s*.6,-.15,1.3)],[.48,.3])],f,w,.06,8)
    def plume(p,q,r,c,b=0,bout=None):
        p,q=np.array(p,float),np.array(q,float);d=q-p;m=(p+q)/2+np.array([0,b,.0]);L=np.linalg.norm(d);u=d/L;n=np.cross(u,[0,1,0]);n/=np.linalg.norm(n)+1e-6;V=[];K=10;S=11
        for j in range(S):
            t=j/(S-1);c0=(1-t)**2*p+2*t*(1-t)*m+t*t*q;ww=r*(.35+1.5*t*(1-t)*1.5+.25*t)*(1 if t<.82 else max(.05,1-((t-.82)/.18)**2))
            for k in range(K):h=2*math.pi*k/K;V.append(c0+n*math.cos(h)*ww+np.array([0,1,0])*math.sin(h)*ww*.26)
        mesh(V,grid(K,S),clay(c),parent=w)
        tube([tuple(p+(0,-.08,0)),tuple(m*.5+(p+q)*.25+(0,-r*.3,0)),tuple(p*.12+q*.88+(0,-.07,0))],[.05,.045,.015],clay(bout or '#fff0cf'),parent=w)
    # Ailes : trois rangs de plumes, de la plus longue à la plus courte
    for s in(-1,1):
        for i in range(8):t=R(18+15*i);L=4.1-.3*abs(i-2);b=(s*(1.0+.16*i),.55,4.25-.12*i);plume(b,(b[0]+s*L*math.sin(t)*.92,.75,b[2]+L*math.cos(t)),.4,['#2f3a8a','#3b4aa8'][i%2],.25,'#f5b83a')
        for i in range(7):t=R(24+16*i);L=2.75-.2*abs(i-2);b=(s*(.95+.15*i),.3,4.2-.12*i);plume(b,(b[0]+s*L*math.sin(t)*.92,.4,b[2]+L*math.cos(t)),.36,['#4fd0c4','#6fe0d0'][i%2],.15)
        for i in range(6):t=R(34+17*i);L=1.55-.08*i;b=(s*(.85+.13*i),.08,4.05-.12*i);plume(b,(b[0]+s*L*math.sin(t)*.92,.05,b[2]+L*math.cos(t)),.33,['#6f8fe8','#4a5fc8'][i%2],.1)
        tube([(s*.5,.0,3.7),(s*1.0,-.02,4.2),(s*1.4,.1,4.3),(s*1.75,.25,4.1)],[.5,.42,.3,.12],f,parent=w)
        ball(go,lambda d:d*[.3,.22,.3],parent=w,loc=(s*1.12,-.42,4.3));ball(pk,lambda d:d*[.15,.1,.15],parent=w,loc=(s*1.12,-.62,4.3))
        # Serres
        for k in(-1,0,1):a=(s*.62,-.2,.55);b=(s*.62+k*.4,-.85+abs(k)*.15,.22);tube([a,((a[0]+b[0])/2,(a[1]+b[1])/2,.5),b],[.17,.17,.13],go,parent=w);tube([b,(b[0],b[1]-.22,.24),(b[0]+k*.04,b[1]-.38,.02)],[.12,.08,.01],dk,parent=w)
        tube([(s*.6,-.15,1.35),(s*.62,-.2,.5)],[.18,.16],go,parent=w,smooth=False);tube([(s*.62,-.1,.5),(s*.62,.35,.2)],[.14,.06],go,parent=w)
        for z in(1.1,.85):torus(.2,.04,clay('#c98a2a'),parent=w,loc=(s*.61,-.17,z))
        for i in range(5):plume((s*.55+.2*(i-2),-.45,2.0),(s*.62+.22*(i-2),-.5,1.15),.2,['#6f8fe8','#4a5fc8'][i%2])
        # Regard
        ball(cr_,lambda d:d*[.27,.14,.24],parent=w,loc=(s*.36,-1.2,5.33),rot=(0,0,R(s*22)));ball(clay('#ffb52e'),lambda d:d*[.18,.1,.18],parent=w,loc=(s*.36,-1.29,5.33));ball(clay('#1c1420'),lambda d:d*[.08,.06,.12],parent=w,loc=(s*.35,-1.38,5.33))
        tube([(s*.06,-1.32,5.42),(s*.4,-1.3,5.62),(s*.85,-.85,5.78),(s*1.3,-.5,6.0)],[.08,.14,.1,.01],go,parent=w)
    # Traîne, en éventail derrière lui
    for i,(x,z) in enumerate(((-2.6,1.0),(-1.7,.35),(-.6,.1),(.6,.1),(1.7,.35),(2.6,1.0))):plume((x*.15,1.1,2.4),(x,2.3,z),.42,['#2f3a8a','#4fd0c4'][i%2],.5,'#f5b83a');ball(go,lambda d:d*[.36,.14,.36],parent=w,loc=(x*.98,2.05,z+.15));ball(pk,lambda d:d*[.2,.12,.2],parent=w,loc=(x*.98,1.9,z+.15))
    # Poitrail d'écailles claires, joyau d'orage
    for r_ in range(6):
        n=(4,5,6,5,4,3)[r_]
        for i in range(n):x=(i-(n-1)/2)*.35;z=4.25-.33*r_;y=(-.86,-.94,-1.06,-1.12,-1.13,-1.1)[r_]+.3*x*x;ball([cr_,clay('#ffd98a')][r_%2],lambda d:np.c_[d[:,0]*.24,d[:,1]*.11,d[:,2]*.3],parent=w,loc=(x,y,z),rot=(R(12),0,0),nu=24,nv=14)
    # Bec, crête et éclairs
    lathe([(.3,0),(.27,.25),(.12,.6),(0,.78)],go,parent=w,loc=(0,-1.18,5.12),rot=(R(104),0,0));lathe([(.2,0),(.15,.2),(0,.4)],clay('#c98a2a'),parent=w,loc=(0,-1.15,4.88),rot=(R(98),0,0))
    for i in range(7):t=R(-54+18*i);plume((.18*math.sin(t),-.5,5.65),(1.75*math.sin(t),-.1+.1*abs(i-3),5.7+1.75*math.cos(t)*(1.1 if i==3 else .92)),.24,['#f0719a','#f5b83a'][i%2],.1)
    for s in(-1,1):
        for x,z,k in((3.6,5.9,1.0),(4.1,3.4,.8)):P=[(.15,1),(-.35,.1),(-.02,.12),(-.2,-.9),(.4,.25),(.06,.22)];V=[(s*x+a*k*s,-.35+d,z+b*k) for d in(-.1,.1) for a,b in P];n=6;mesh(V,[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],go,parent=w,smooth=False) if 0 else tube([(s*(x+.15*k),-.35,z+k),(s*(x-.25*k),-.35,z+.15*k),(s*(x+.2*k),-.35,z+.1*k),(s*(x-.15*k),-.35,z-.9*k)],[.05,.17*k,.17*k,.01],go,parent=w,smooth=False)
    for x,y,r in((-1.9,-.6,.6),(-1.1,-1.2,.62),(0,-1.45,.6),(1.1,-1.2,.62),(1.9,-.6,.6),(2.4,.4,.6),(-2.4,.4,.6),(0,.6,.7)):ball(clay('#f7eef6'),lambda d:d*[r*1.25,r,r*.62],parent=w,loc=(x,y,.05))
NEUFS=dict(crapaud=(crapaud,6.6,2.3,65,.0),kraken=(kraken,9.4,3.5,60,0),phenix=(phenix,9.4,4.0,64,0))
# Éveillés : les mêmes monstres dans une pâte de nuit, d'or et de braise. Chaque teinte est rangée de l'ombre à l'or selon sa clarté
RAMPE=[(0,'#17122b'),(.22,'#2c2150'),(.42,'#4b3486'),(.6,'#8a4fb0'),(.76,'#f0a03a'),(1,'#ffe9a8')]
def nuit(h):
    if not(isinstance(h,str) and h.startswith('#')):return h
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];l=(.3*c[0]+.55*c[1]+.15*c[2]);s=max(c)-min(c);l=min(1,l+(.12 if s>.6 else 0))
    for (a,x),(b,y) in zip(RAMPE,RAMPE[1:]):
        if l<=b:t=(l-a)/(b-a);return '#'+''.join('%02x'%round(int(x[i:i+2],16)*(1-t)+int(y[i:i+2],16)*t) for i in(1,3,5))
    return RAMPE[-1][1]
def tous(q,ev):
    T={k:(ALL[k][0],ALL[k][1],ALL[k][2],TAILLE[k],ALL[k][4]) for k in ALL if k!='dragon'};T.update(NEUFS);import mondes3,monde;T.update(mondes3.NEUFS3)
    if ev:
        c0=lib.clay;c1=lambda h,*a,**k:c0(h if k.get('attr') or (a and a[0] is True) else nuit(h),*a,**k);lib.clay=boss.clay=mondes3.clay=monde.clay=c1;globals()['clay']=c1
    for k,(f,wd,cz,un,cx) in T.items():
        if q and k not in q:continue
        reset();root=empty((0,0,0),(0,0,R({'phenix':-30,'renard':-36}.get(k,-42))));f(root);prend(('e_' if 0 else 'b_')+k+('_n' if ev else ''),cx+.2,cz-.1,wd*1.12,units=un,res=1.35 if QUAL else .6,samples=36 if QUAL else 12);print(k,flush=True)
QUAL='essai' not in sys.argv
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x not in('eveil','essai')];tous(a[0].split(',') if a else (None if 'eveil' in sys.argv else list(NEUFS)),'eveil' in sys.argv)
