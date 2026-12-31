# Skins de la boutique de saison (Saison du Phénix) : python skins_saison.py [allumette …] [essai], puis python emballe_un.py p_allumette …
import sys
from saison import *
def flamme(par,loc,h=.9,r=.3,cols=('#e2552f','#f5a62e','#ffe07a'),tilt=0):
    """Une flamme de pâte : trois langues l'une devant l'autre."""
    e=empty(loc,(0,R(tilt),-YAW),1,par)  # face à la caméra, pour voir les trois couleurs
    for i,(k,q) in enumerate(((1,1),(.68,.7),(.4,.42))):
        tube([(0,-r*.75*i,0),(-.12*k*h,-r*.75*i,.3*h*k),(.1*k*h,-r*.75*i,.62*h*k),(-.02,-r*.75*i,h*k)],[r*.8*q,r*1.05*q,r*.6*q,.01],c(cols[i]),parent=e,res=8)
    for s,l in((-1,.55),(1,.45)):tube([(s*r*.5,.02,.02),(s*r*1.15,.02,.2*h),(s*r*1.0,.02,l*h)],[r*.5,r*.36,.01],c(cols[0]),parent=e)
    return e
def tour(root,col,z,fat=1,w=.04):
    """Un anneau posé sur le corps, à sa vraie largeur."""
    u=(z-.82)/.74;q=math.exp(-((u+.35)/.6)**2);k=math.sqrt(max(.05,1-u*u))*fat*(.86+.18*q);torus(1,w,c(col),parent=root,loc=(0,0,z),scale=(.7*k+.01,.62*k+.01,1))
def allumette(root):
    bodyp(root,1.02,'#e8c48a','#f3d9a6');H,hit=face(root,2.12,dict(gaze=(.14,.1),eye=(.22,.26),mouth='open'))
    # Tête d'allumette : une boule rouge posée comme un bonnet, une petite flamme dessus
    e=demi(H,'#d23b30',.95,.34,(1.1,1.05),-7,-.05,lambda d:1+.03*np.sin(d[:,0]*9)*np.sin(d[:,2]*8));bord(e,'#a82a2a',1.08,.09);flamme(e,(0,0,.86),.95,.3)
    for z in(1.12,.8,.48):tour(root,'#c98f4a',z,1.02,.045)
    # La boîte dans le dos
    b=empty((-.1,.92,1.0),(0,R(-14),0),1,root);box(1.15,.3,.8,.06,c('#2f6fb0'),parent=b);box(1.17,.32,.2,.04,c('#8a4a30'),parent=b,loc=(0,0,-.3))
    for i in range(4):x=-.36+.24*i;tube([(x,0,.3),(x+.03,0,.82+.08*(i%2))],.05,c('#ecca90'),parent=b,smooth=False);ball(c('#d23b30'),lambda d:d*[.095,.095,.12],nu=24,nv=14,parent=b,loc=(x+.03,0,.86+.08*(i%2)))
def piment(root):
    bodyp(root,1.1,'#d8322a','#f0603c','#a82424');H,hit=face(root,2.12,dict(gaze=(.12,.04),lid=(.32,.3),cheek=.17,mouth='smirk'))
    # Capuche de piment : un long bonnet pointu qui retombe, queue verte
    e=empty((0,.06,.42),(R(-8),0,0),1,H);tube([(0,0,-.02),(.02,.03,.42),(.16,.08,.85),(.5,.12,1.2),(.98,.12,1.2),(1.28,.08,.86)],[1.06,.98,.72,.44,.24,.02],c('#d8322a'),parent=e,res=14)
    bord(e,'#3f9a48',1.08,.13,.02)
    for i in range(9):a=2*math.pi*i/9;tube([(1.06*math.sin(a),-1.02*math.cos(a),.04),(1.14*math.sin(a),-1.1*math.cos(a),-.12),(1.12*math.sin(a+.12),-1.08*math.cos(a+.12),-.3)],[.13,.1,.01],c('#4fb055'),parent=e)
    tube([(-.35,-.93,.38),(-.2,-.78,.72),(.05,-.52,1.0)],[.05,.07,.02],c('#ff8f6a'),parent=e)
    # Collier de petits piments
    for i in range(7):t=R(-66+22*i);p=(.66*math.sin(t),-.7*math.cos(t),1.2-.1*math.cos(t));k=['#ffb02e','#d8322a'][i%2];tube([p,(p[0]*1.1,p[1]*1.12,p[2]-.16),(p[0]*1.05+.05,p[1]*1.12,p[2]-.32)],[.075,.07,.01],c(k),parent=root);ball(c('#3f9a48'),lambda d:d*[.07,.07,.05],nu=16,nv=10,parent=root,loc=p)
def pompier(root):
    ma='#2f3a5a';bodyp(root,1.06,ma,ma);H,hit=face(root,2.12,dict(gaze=(.14,.08),eye=(.215,.255),mouth='smile'))
    # Casque rouge à grande visière, cimier doré, écusson de flamme
    e=empty((0,.06,.42),(R(-9),0,0),1,H);solid(lathe([(1.5,-.16),(1.28,-.03),(1.04,.06)],c('#d23b30'),soft=True,parent=e,scale=(1,1.08,1)),.07)
    ball(c('#d23b30'),lambda d:np.c_[d[:,0]*1.06,d[:,1]*1.04,np.maximum(d[:,2],-.05)*.86],parent=e);torus(1.06,.075,c('#ffc83a'),parent=e,loc=(0,0,.08));torus(1.5,.06,c('#a82a2a'),parent=e,loc=(0,0,-.16),scale=(1,1.08,1))
    tube([(0,-.92,.36),(0,-.62,.66),(0,0,.86),(0,.62,.64),(0,.92,.3)],[.08,.13,.16,.13,.06],c('#ffc83a'),parent=e)
    plate([(-.3,.34),(0,.44),(.3,.34),(.26,-.12),(0,-.34),(-.26,-.12)],.03,.05,c('#ffc83a'),parent=e,loc=(0,-1.02,.42),rot=(R(-20),0,0));flamme(e,(0,-1.12,.28),.36,.12)
    # Veste à bandes jaunes et tuyau en bandoulière
    for z in(1.14,.8,.46):tour(root,'#ffd84a',z,1.06,.07);tour(root,'#eef1f5',z,1.13,.028)
    P=[(-.62,-.32,1.36),(-.2,-.76,1.08),(.3,-.86,.74),(.72,-.42,.44),(.72,.4,.5),(.1,.78,1.0),(-.5,.42,1.36)];tube(P,.115,c('#e9dcc0'),cyclic=True,parent=root);tube([(.18,-.95,.72),(.42,-1.02,.5),(.5,-1.05,.36)],[.12,.1,.13],c('#ffc83a'),parent=root,smooth=False)
def forgeron(root):
    bodyp(root,1.1,'#8d99ad','#8d99ad','#6e4429');H,hit=face(root,2.12,dict(gaze=(.12,.02),lid=(.36,.34),iris='#e0791a',mouth='smirk'))
    # Tablier de cuir, clous dorés, poche
    
    n,m=40,26;V=[]
    for j in range(m):
        t=j/(m-1);z=1.36-1.16*t;u=(z-.82)/.74;q=math.exp(-((u+.35)/.6)**2);k=math.sqrt(max(.12,1-u*u))*1.1*(.86+.18*q);la=R(34+44*min(1,t*2.2))
        for i in range(n):a=-la+2*la*i/(n-1);V.append((.7*k*math.sin(a)*1.06,-.62*k*math.cos(a)*1.06-.1*t*t,z))
    solid(mesh(V,grid(n,m,False),c('#8a5630'),parent=root),.06);bd=[V[i] for i in range(0,n,3)]+[V[j*n+n-1] for j in range(1,m,3)]+[V[(m-1)*n+i] for i in range(n-1,-1,-3)]+[V[j*n] for j in range(m-2,0,-3)];tube(bd,.035,c('#c98a4a'),cyclic=True,parent=root,res=3);tour(root,'#5e3820',.78,1.17,.06)
    for x in(-.28,.28):ball(c('#ffc83a'),lambda d:d*[.07,.05,.07],nu=20,nv=12,parent=root,loc=(x,-.56,1.32));tube([(x,-.5,1.34),(x*1.5,-.3,1.5),(x*1.5,.1,1.5)],.06,c('#5e3820'),parent=root)
    flamme(root,(0,-.86,.42),.34,.12)
    # Bandeau rouge, lunettes de forge relevées
    e=empty((0,.03,.46),(R(-10),0,0),1,H);torus(1.1,.13,c('#c8322c'),parent=e,scale=(1,.97,1))
    for a in(0,1):tube([(-.85,.7,.0),(-1.25,.98+.1*a,-.08-.2*a),(-1.5,1.2,.12-.4*a)],[.09,.14,.02],c('#c8322c'),parent=e)
    for s in(-1,1):b=empty((s*.4,-1.02,.2),(R(-24),0,R(s*18)),1,e);lathe([(0,-.08),(.34,-.08),(.36,.02),(.33,.12),(.24,.13),(0,.1)],c('#5b4632'),parent=b,rot=(R(90),0,0));torus(.31,.055,c('#ffc83a'),parent=b,loc=(0,-.12,0),rot=(R(90),0,0));ball(c('#ff8a3a'),lambda d:d*[.25,.09,.25],parent=b,loc=(0,-.1,0));ball(c('#ffe0a0'),lambda d:d*[.07,.04,.09],nu=16,nv=10,parent=b,loc=(-.09,-.19,.09))
    box(.24,.1,.1,.03,c('#ffc83a'),parent=e,loc=(0,-1.14,.2))
    # Grand marteau dans le dos, tête encore rouge
    a,b=Vector((.75,.72,.1)),Vector((-.95,.82,2.35));tube([a,b],.09,c('#8a5630'),parent=root,smooth=False);k=empty(b,(0,R(-37),0),1,root);box(1.0,.48,.5,.09,c('#6b7488'),parent=k);box(.22,.52,.54,.07,c('#ff7a2e'),parent=k,loc=(-.46,0,0));box(.14,.53,.55,.05,c('#ffc83a'),parent=k,loc=(.1,0,0))
def dompteur(root):
    ma='#b3262e';bodyp(root,1.03,ma,'#fff3e0','#2b2438');capec(root,'#2b2438','#ffc83a',1.22,.5,.05);H,hit=face(root,2.12,dict(gaze=(.12,.06),iris='#e0791a',mouth='smirk',brow=(.42,.42)))
    # Haut-de-forme en feu
    e=empty((.05,.05,.52),(R(-9),R(7),0),1,H);solid(lathe([(1.42,-.02),(1.1,-.08),(.76,.0)],c('#2b2438'),soft=True,parent=e),.07);torus(1.42,.06,c('#ffc83a'),parent=e,loc=(0,0,-.02));lathe([(.76,-.04),(.74,.4),(.8,.86),(.86,.92),(.8,.96),(.0,.9)],c('#2b2438'),parent=e);lathe([(.76,.04),(.82,.06),(.81,.28),(.75,.3)],c('#d23b30'),parent=e);torus(.84,.06,c('#ffc83a'),parent=e,loc=(0,0,.92))
    flamme(e,(0,0,.86),1.15,.42);ball(c('#ffc83a'),lambda d:d*[.15,.08,.18],parent=e,loc=(0,-.82,.17))
    # Moustache, nœud, épaulettes à franges, brandebourgs
    for s in(-1,1):
        tube([hit(s*.04,-.27)[0]+Vector((0,-.05,0)),(s*.34,-1.16,-.32),(s*.62,-1.04,-.22),(s*.66,-1.0,.0)],[.06,.09,.05,.01],c('#2b2438'),parent=H)
        ball(c('#ffc83a'),lambda d:np.c_[d[:,0]*.3,d[:,1]*.3,np.maximum(d[:,2],0)*.16],parent=root,loc=(s*.7,-.32,1.26),rot=(R(14),R(s*32),0))
        for i in range(5):a=R(-60+30*i);tube([(s*.72+.27*math.sin(a),-.34-.27*math.cos(a),1.24),(s*.76+.32*math.sin(a),-.36-.33*math.cos(a),1.0)],[.05,.03],c('#ffdf7a'),parent=root)
        ball(c('#ffc83a'),lambda d:np.c_[d[:,0]*.2,d[:,1]*.08,d[:,2]*.14*(.5+np.abs(d[:,0]))],parent=root,loc=(s*.17,-.78,1.28))
    ball(c('#d23b30'),lambda d:d*[.09,.07,.09],nu=24,nv=14,parent=root,loc=(0,-.84,1.28))
    for z in(1.0,.8,.6):tube([(-.3,-.72,z),(0,-.84,z-.03),(.3,-.72,z)],.035,c('#ffc83a'),parent=root)
    ceint(root,'#ffc83a',.42,.77,1.02,.07)
def oeuf(root):
    # Bas de la coquille : un pantalon d'œuf cassé, braises dessous ; haut : un chapeau d'où sort une crête de plumes
    bodyp(root,1.0,'#f5a62e','#ffd98a');H,hit=face(root,2.16,dict(gaze=(.12,.12),eye=(.235,.28),iris='#ff8a2a',mouth='open',cheek=.17));CO,TA='#fbe9c8','#e8653a'
    def coq(par,z0,sg,rx,h,loc,rot=(0,0,0),n=11,seed=1):
        N,M=176,34;V=[];g=np.random.default_rng(seed);dent=g.uniform(.75,1.2,n)
        for j in range(M):
            t=j/(M-1)
            for i in range(N):
                a=2*math.pi*i/N;q=(a/(2*math.pi)*n)%1;d=.2*(1-abs(2*q-1))*dent[int(a/(2*math.pi)*n)%n];f=(1-t)*(math.pi/2-.02);r=rx*math.cos(f*.999)*(1 if t<1 else 1);z=-h*math.sin(f)+(d*max(0,(t-.72)/.28));V.append((r*math.sin(a),-r*.96*math.cos(a),sg*(z+z0)))
        e=empty(loc,rot,1,par);solid(mesh(V,grid(N,M) if False else grid(N,M),c(CO),parent=e),.075,.02)
        for i in range(17):
            a=g.uniform(0,6.28);f=g.uniform(.25,1.1);r=rx*math.cos(f)*1.03;s=g.uniform(.05,.11);ball(c([TA,'#f5a62e'][i%2]),lambda d:d*[s,s*.5,s],nu=20,nv=12,parent=e,loc=(r*math.sin(a),-r*.96*math.cos(a),sg*(-h*math.sin(f)+z0)),rot=(0,0,a))
        return e
    coq(root,0,1,.98,.78,(0,0,.86),n=12,seed=4)
    e=coq(H,0,-1,1.16,.86,(0,.08,.46),(R(-10),R(5),0),12,7)
    for i in range(6):plumes(e,(0,-.5+.22*i,.66),(-.12+.06*i,-.6+.5*i,1.75-.07*(i-1.5)**2),.22,FEU[i%4])
    for s in(-1,1):
        for i in range(4):a=R(52-24*i);L=1.25-.12*i;plumes(root,(s*.55,.3,1.2-.05*i),(s*(.55+L*math.cos(a)),.45,1.2+L*math.sin(a)*.9),.22,FEU[(i+1)%4])
    for i in range(3):plumes(root,((i-1)*.25,.7,.5),((i-1)*.7-.2,1.7,.75+.25*(i%2)),.22,FEU[i])
SKS=dict(allumette=allumette,piment=piment,pompier=pompier,forgeron=forgeron,dompteur=dompteur,oeuf=oeuf)
if __name__=='__main__':
    A=sys.argv[1:];es='essai' in A
    for k in [a for a in A if a in SKS] or SKS:
        reset();root=empty((0,0,0),(0,0,YAW));SKS[k](root);prend('p_'+k,.05,2.2,6.0,units=46,res=.9 if es else 1.75,samples=8 if es else 40)
