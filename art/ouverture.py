# L'ouverture du jeu : logo du studio, titre en pâte, pilote sur sa fusée, nuages. python ouverture.py [essai] [titre,studio,pilote,nuages]
# La police Lilita (src/lilita.woff2) est convertie une fois en ttf : python3 -c "from fontTools.ttLib import TTFont;f=TTFont('src/lilita.woff2');f.flavor=None;f.save('/tmp/lilita.ttf')"
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib;from guide import *
TTF=next(p for p in('/tmp/lilita.ttf','/home/user/essaicite/lilita.ttf') if os.path.exists(p));E='essai' in sys.argv
def lettre(ch,x,z,s,c,dos,y=0,r=0,par=None,ep=.16,cerne=.085):
    """Une lettre bombée, posée sur son ombre plus large."""
    e=empty((x,y,z),(R(90),0,0),1,par);q=empty((0,0,0),(0,0,R(r)),1,e)
    for k,(col,of,zz,ex) in enumerate(((dos,cerne,-.16,.16),(c,0,.06,ep))):
        t=bpy.data.curves.new('l','FONT');t.body=ch;t.font=bpy.data.fonts.load(TTF,check_existing=True);t.size=s;t.align_x='CENTER';t.align_y='CENTER';t.extrude=ex;t.offset=of-(.03 if k else 0);t.bevel_depth=.075 if k else .05;t.bevel_resolution=5;t.resolution_u=24
        add(bpy.data.objects.new('l',t),clay(col),parent=q,loc=(0,0,zz))
    return q
LARG={'M':1.02,'I':.42,'W':1.05,'O':.83,'E':.68,'S':.68,'T':.68,'R':.76,'P':.74,'U':.78,'C':.72,'N':.8,'G':.8,'D':.78,'B':.76,'A':.8,' ':.4}
def mot(m,z,s,cs,dos,saut=.07,y=0,par=None,seed=1,**k):
    g=np.random.default_rng(seed);w=[LARG.get(a,.75)*s*.9 for a in m];x=-sum(w)/2
    for i,a in enumerate(m):
        if a!=' ':lettre(a,x+w[i]/2,z+saut*s*(1 if i%2 else -1)*.6+(-.05*s*((i-(len(m)-1)/2)/(len(m)/2))**2),s,cs[i%len(cs)],dos,y-.02*(i%2),g.uniform(-5,5),par,**k)
        x+=w[i]
    return sum(w)
def titre():
    V='#2f5a24';cs=('#fff4d2','#ffeebb')
    mot('BAMBOO',2.15,2.35,cs,V,seed=4);mot('BRIGADE',.05,2.1,('#ffd052','#ffc23a'),'#7a3a1c',y=-.25,seed=9)
    # Pousses de bambou de chaque côté, et le guide qui dépasse derrière les lettres
    for s in(-1,1):
        for i,(x,h,a) in enumerate(((4.35,3.6,6),(4.85,2.7,13))):
            e=empty((s*x,.5+.2*i,-1.0),(0,R(s*a),0),1);n=5
            for j in range(n):lathe([(.23,0),(.2,h/n-.06),(.245,h/n)],clay(('#6fae3c','#5f9f38')[j%2]),loc=(0,0,j*h/n),parent=e,n=36);torus(.225,.035,clay('#b9cf5c'),loc=(0,0,(j+1)*h/n),parent=e)
            for j in range(4):feuille(e,(0,0,h*(.6+.13*j)),(R(-8),R((58 if j%2 else -58)+8*j),0),1.0,.24,('#4f9a3a','#86bf4a')[j%2])
    H=empty((0,1.3,3.45),(0,0,R(0)),1.18);q=empty((0,0,-2.1),(0,0,0),1,H);h,hit=face(q,2.1,dict(cheek=.17,eye=(.235,.28),iris='#7a4a1e',gaze=(0,.1),mouth='open'))
    T=empty((0,.02,.86),(R(-6),0,0),1,h);tube([(0,0,-.1),(.02,0,.16),(0,0,.34)],[.07,.055,.05],clay('#8fbf45'),parent=T);feuille(T,(0,0,.3),(R(-10),R(-52),0),.62,.2,'#86c14a');feuille(T,(0,0,.3),(R(-10),R(48),0),.74,.23,VERT)
    for s in(-1,1):ball(clay('#33304a'),lambda d:d*[.36,.3,.26],loc=(s*1.12,.25,3.18),rot=(R(-20),0,0))
    # Ruban « Idle Panda »
    box(4.4,.24,.8,.1,clay('#c93a34'),loc=(0,-.62,-1.42));tube([(-2.05,-.77,-1.1),(2.05,-.77,-1.1)],.025,clay('#ffd98a'),smooth=False);tube([(-2.05,-.77,-1.74),(2.05,-.77,-1.74)],.025,clay('#ffd98a'),smooth=False)
    for s in(-1,1):plate([(-.6,-.4),(.6,-.4),(.6,.4),(-.6,.4),(-.25,0)] if s>0 else [(.6,-.4),(-.6,-.4),(-.6,.4),(.6,.4),(.25,0)],.1,.04,clay('#9c2a28'),loc=(-s*2.45,-.42,-1.55))
    mot('IDLE PANDA',-1.42,.62,('#fff4d2',),'#7a1f1c',saut=0,y=-.8,ep=.05,cerne=.02)
def studio():
    mot('MIDAS',1.1,2.9,('#f0b63c','#e8a838'),'#6b3d10',saut=.05,seed=3);mot('PRODUCTION',-.95,1.08,('#fff4d2',),'#5a3a6a',saut=.05,y=-.2,seed=6,cerne=.06)
    e=empty((0,.1,2.62),(R(8),R(-4),0),1.25);n=5;P=[(-1,0),(1,0)]
    lathe([(.86,0),(.95,.04),(.95,.24),(.86,.28)],clay('#e8a838'),parent=e);torus(.95,.05,clay('#ffd873'),parent=e,loc=(0,0,.05));torus(.95,.05,clay('#ffd873'),parent=e,loc=(0,0,.24))
    for i in range(8):
        a=2*math.pi*i/8+.2;x,y=.88*math.cos(a),.88*math.sin(a);lathe([(.3,0),(.17,.35),(.02,.72)],clay('#f0b63c'),parent=e,loc=(x,y,.2),scale=(1,1,1));ball(clay(('#d94f43','#3fa9f5','#45c496')[i%3]),lambda d:d*.13,parent=e,loc=(x,y,.98))
        ball(clay(('#45c496','#d94f43')[i%2]),lambda d:d*[.1,.1,.08],parent=e,loc=(x*1.08,y*1.08,.14),nu=24,nv=14)
    # Tout ce que Midas touche devient or : bambou doré et pièces
    for s in(-1,1):
        for j in range(4):lathe([(.17,0),(.15,.5),(.185,.55)],clay('#f0b63c'),loc=(s*(4.0+.05*j),.4,-1.5+j*.56),rot=(0,R(s*5),0),n=30)
        feuille(None,(s*4.2,.35,.4),(0,R(s*48),0),1.0,.25,'#ffd873');feuille(None,(s*4.1,.35,-.1),(0,R(-s*50),0),.8,.22,'#e8a838')
        for x,z,q in((3.2,-1.75,.34),(3.75,-1.85,.27)):lathe([(0,-.06),(q,-.06),(q*1.05,0),(q,.06),(q*.75,.06),(q*.7,.03),(0,.03)],clay('#ffd052'),loc=(s*x,-.5,z),rot=(R(78),0,0))
NP=12
def pilote(i):
    """Pousse à cheval sur sa fusée d'artifice, bras levé : douze images qui bouclent."""
    lib._g=np.random.default_rng(3);reset();p=i/NP;s=lambda f=0,k=1:math.sin(2*math.pi*(k*p+f));m=clay('#d8392f');root=empty((0,0,.08*s()),(0,R(-6+2*s(.2)),0))
    f=empty((0,0,.55),(0,0,0),1.25,root);X=(0,R(90),0)
    lathe([(.0,-1.5),(.42,-1.5),(.5,-1.42),(.46,-1.1),(.46,1.0),(.54,1.06),(.54,1.3),(.46,1.36),(.0,1.36)],m,parent=f,rot=X);lathe([(.5,1.3),(.42,1.55),(.22,1.95),(0,2.2)],clay('#ffd052'),soft=True,parent=f,rot=X)
    for x in(-1.0,-.1,.8):lathe([(.46,-.08),(.53,-.06),(.53,.06),(.46,.08)],clay('#f0b63c'),parent=f,loc=(x,0,0),rot=X)
    for a in(60,180,300):
        t=R(a);o=empty((-1.3,.46*math.cos(t),.46*math.sin(t)),(t-R(90),0,0),1,f);plate([(-.4,0),(.3,0),(-.25,.55),(-.55,.6)],.04,.04,clay('#3f86c4'),parent=o)
    q=[(0,.24),(.06,.07),(.23,.07),(.1,-.04),(.14,-.2),(0,-.1)];P=q+[(-x,z) for x,z in q[-2:0:-1]];plate(P,.02,.03,clay('#fff4d2'),parent=f,loc=(.35,-.52,0))
    # Flamme et étincelles
    for k,(c,l,r) in enumerate((('#e8482a',1.5,.42),('#ff8a2e',1.1,.31),('#ffe07a',.7,.2))):
        l*=1+.16*s(k*.3,3);lathe([(0,0),(r,.12),(r*.9,.35*l),(r*.45,.7*l),(0,l)],mat(c,.6,emit=.5),soft=True,parent=f,loc=(-1.45,-.3*k,.04*k),rot=(0,R(-90),0))
    g=np.random.default_rng(5)
    for k in range(12):
        u=(g.uniform(0,1)+p)%1;y,z=g.uniform(-.5,.5),g.uniform(-.55,.55);r=.13*(1-u)+.02;ball(mat(('#ffe07a','#ff8a2e','#fff4d2')[k%3],.6,emit=.5),lambda d:d*r,parent=f,loc=(-1.9-1.9*u,y*.6*(.5+u),z*(.6+u)),nu=16,nv=10)
    # Le panda, de trois quarts, assis
    b=empty((-.15,0,1.02),(0,R(5+3*s(.1)),R(48)),.98,root)
    cw,ck=np.array(lin(W)),np.array(lin(K))
    def fo(d):x,y,z=d.T;w=np.exp(-((z+.35)/.6)**2);return np.c_[x*.7*(.9+.2*w),y*.62*(.9+.2*w),z*.7]
    def col(q,d):m=ss(.2,.24,q[:,2]+.12*np.abs(q[:,0]))[:,None];return cw*(1-m)+ck*m
    ball(mat(W,.7,sss=.12,attr=True),fo,col,nu=160,nv=120,parent=b,loc=(0,0,.72))
    j=empty((0,0,0),(0,0,R(-48)),1,b)
    tube([(.15,-.4,.45),(.55,-.72,.3),(.75,-.75,-.25)],[.26,.25,.22],clay('#33304a'),parent=j);ball(clay('#33304a'),lambda d:d*[.36,.25,.2],parent=j,loc=(.88,-.76,-.38))
    H,hit=face(b,1.86,dict(cheek=.17,eye=(.235,.28),iris='#7a4a1e',gaze=(.05,.12),mouth='open',tilt=4*s(.15)));H.scale=(.98,)*3
    # Lunettes d'aviateur sur le front, foulard au vent
    torus(1.0,.07,clay('#7a4a2c'),parent=H,loc=(0,.02,.42),rot=(R(-14),0,0),scale=(1,.95,1))
    for q in(-1,1):e=empty((q*.32,-.92,.62),(R(62),0,R(q*18)),1,H);lathe([(0,-.06),(.24,-.06),(.28,0),(.24,.08),(.2,.08),(.19,.03),(0,.05)],clay('#f0b63c'),parent=e);ball(mat('#8fd8f0',.25,emit=.1),lambda d:d*[.19,.19,.07],parent=e,loc=(0,0,.04),nu=30,nv=16)
    T=empty((0,.02,.86),(R(-6),R(-30+10*s(.35,2)),0),1,H);tube([(0,0,-.1),(.02,0,.16),(0,0,.34)],[.07,.055,.05],clay('#8fbf45'),parent=T);feuille(T,(0,0,.3),(R(-10),R(-52),0),.62,.2,'#86c14a');feuille(T,(0,0,.3),(R(-10),R(48),0),.74,.23,VERT)
    torus(.46,.15,clay('#f0b63c'),parent=b,loc=(0,-.02,1.26),scale=(1.1,1,1))
    for k in range(2):
        N,M=22,7;Vv=[]
        for a in range(M):
            for c_ in range(N):u,v=c_/(N-1),a/(M-1);Vv.append((-.35-u*1.75,.2+.18*k+.1*math.sin(6*u+3*k+2*math.pi*p),.62+1.02*1-.1*k+.26*u*math.sin(7*u-2*math.pi*p*2+k)+(v-.5)*(.34-.1*u)+.25*u))
        solid(mesh(Vv,grid(N,M,False),clay(('#f0b63c','#e09a2a')[k]),parent=root,loc=(0,0,.65)),.06,.02)
    bras(j,(.32,-.35,1.02),(.72,-.6,.86),(1.02,-.42,.6),.18);w=.22*s(0,2);bras(j,(-.32,-.3,1.05),(-.75,-.45,1.5),(-.62+w,-.5,2.05),.18)
def nuage(k):
    g=np.random.default_rng(k*3+1);n=11
    for i in range(n):
        t=(i/(n-1)-.5)*2;h=(1-t*t)*(1.15 if k==1 else .8)+.25;ball(clay(('#ffffff','#f2f6fb')[i%2]),lambda d:d*[.95,.7,.72*(.8+.5*h)]*(1+.02*np.sin(5*d[:,0]+4*d[:,2]+i))[:,None],loc=(t*3.4,g.uniform(-.3,.3),.45+h*.55*g.uniform(.6,1)),nu=60,nv=40)
if __name__=='__main__':
    A=[a for a in sys.argv[1:] if a!='essai'];A=A[0].split(',') if A else ['titre','studio','pilote','nuages'];q=.45 if E else 1.7;sa=12 if E else 48
    if 'titre' in A:reset();lib._g=np.random.default_rng(3);titre();prend('ov_titre',0,1.75,13,8.8,units=80,pitch=4,res=q,samples=sa,ground=False)
    if 'studio' in A:reset();lib._g=np.random.default_rng(3);studio();prend('ov_studio',0,.9,10.4,7,units=80,pitch=4,res=q,samples=sa,ground=False)
    if 'pilote' in A:
        for i in((0,) if E else range(NP)):pilote(i);prend(f'ov_pilote_{i}',-.5,1.75,8.6,6.4,units=60,pitch=8,res=.8 if E else 1.6,samples=sa if E else 32,ground=False)
    if 'nuages' in A:
        for k in(1,2):reset();lib._g=np.random.default_rng(3);nuage(k);prend(f'ov_nuage{k}',0,.9,9.6,3.6,units=70,pitch=6,res=q,samples=sa,ground=False)
