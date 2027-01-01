# Le Renfort, en vrai mouvement : le panda roux sur sa balançoire sous le drone, et le bébé phénix qui vole. Une boucle de 20 ou 12 images, vue sous 5 angles.
# python art/renforts.py roux|phx [essai]   ->  /home/user/renforts/<nom>/ ; puis python art/renforts.py range  -> src/pate/rf_*.webp et src/js/01-renforts.js
import sys,os,json,hashlib,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));AR=sys.argv[1:];sys.argv=sys.argv[:1]
from saison import *
import lib
from PIL import Image
D='/home/user/renforts/';ICI=os.path.dirname(os.path.abspath(__file__));tau=2*math.pi;S=math.sin
NB=dict(roux=20,phx=12);VUES=(-50,-25,0,25,50);RES=1.05
saute=lambda k,v,i:k=='roux' and abs(v)<50 and i%2  # pendant le demi-tour, une image sur deux suffit
# largeur, hauteur, centre (en unités de sculpture)
CAD=dict(roux=(6.0,7.2,2.35),phx=(7.4,7.2,1.95))
cl=lambda h:clay(h)
def onde(par,b,dirs,n,L,amp,ph,t,r,h,axe=(1,0,0),k=1.0):
    """Un boudin qui ondule : l'onde part de l'attache et grandit vers le bout."""
    P=[]
    for i in range(n):
        q=i/(n-1);o=amp*q**1.3*S(tau*(t-k*q)+ph);P.append(tuple(b[j]+dirs[j]*L*q+axe[j]*o for j in range(3)))
    return P
def roux(w,t):
    from armes import gun
    O,OF,BR,CR,CU,JA,OR='#dc6a2c','#8f3a18','#3a2226','#fff3e2','#9a5f34','#3fae86','#eab23f'
    # Le drone : il porte tout, et s'incline à peine
    d=empty((0,0,5.0),(R(-5*S(tau*t)),R(3*S(tau*t+1)),0),1,w)
    ball(cl('#4fae8a'),lambda p:p*[.78,.62,.42],parent=d);torus(.74,.07,cl(OR),parent=d,scale=(1,.8,1));ball(cl('#241d2c'),lambda p:p*[.2,.09,.2],parent=d,loc=(0,-.6,.02));ball(cl('#ff5a4a'),lambda p:p*[.1,.06,.1],parent=d,loc=(0,-.68,.02),nu=20,nv=12)
    for s in(-1,1):
        tube([(s*.5,0,.05),(s*1.55,0,.3)],[.13,.09],cl('#6b7690'),parent=d,smooth=False);lathe([(0,-.16),(.2,-.16),(.17,.14),(0,.2)],cl(OR),parent=d,loc=(s*1.58,0,.34))
    # La balançoire pend au drone
    a=17*S(tau*t);b=empty((0,0,4.75),(R(a),0,0),1,w);z0=-4.75
    for s in(-1,1):tube([(s*.55,0,0),(s*1.3,0,-1.4),(s*1.3,0,z0+.42)],.05,cl('#d9b26a'),parent=b,smooth=False);ball(cl(OR),lambda p:p*.11,parent=b,loc=(s*1.3,0,z0+.3),nu=20,nv=12)
    box(2.86,.95,.2,.08,cl('#b9793f'),parent=b,loc=(0,0,z0+.36));
    g=empty((0,-.35,z0-.08),(0,0,R(-90)),1.0,b);gun('jaderay',g,6)
    # Lui : assis, il se penche avec l'élan
    q=empty((0,.02,z0+.45),(R(-a*.42),0,0),1,b);av=set(bpy.data.objects);bodyp(q,1.02,CU,BR,BR)
    for o in list(set(bpy.data.objects)-av)[:]:
        if abs(o.location.x)>.2:bpy.data.objects.remove(o)
    torus(.46,.17,cl(CR),parent=q,loc=(0,-.02,1.4),scale=(1.1,1,.9))
    for z in(1.05,.78):ball(cl(OR),lambda p:p*.07,parent=q,loc=(.06,-.63,z),nu=18,nv=12)
    # Les jambes battent l'une après l'autre
    for s in(-1,1):
        k=R(38+30*S(tau*t-1.1)+s*12*S(tau*t*1));K_=(s*.36,-.82,.16);P=(s*.37,-.82-.62*S(k),.16-.62*math.cos(k));tube([(s*.3,-.25,.24),K_,P],[.23,.22,.19],cl(BR),parent=q)
        ball(cl(BR),lambda p:np.c_[p[:,0]*.25,p[:,1]*.34,p[:,2]*.22],parent=q,loc=(P[0],P[1]-.1,P[2]-.05),rot=(-k*.5,0,0))
        # Les bras tiennent les cordes
        A=(s*.58,-.1,1.28);M_=(s*1.05,-.5,1.2);B=(s*1.32,-.16,1.72);tube([A,M_,B],[.23,.21,.18],cl(CU),parent=q);ball(cl(BR),lambda p:p*[.22,.24,.22],parent=q,loc=B);ball(cl(CU),lambda p:p*.24,parent=q,loc=A)
    # La tête : elle regarde droit devant, un temps après le corps
    e=empty((0,0,1.45),(R(-a*.45+3*S(tau*t*2)),R(5*S(tau*t-.8)),0),1,q)
    H,hit=face(e,.72,dict(fur=O,noir=OF,gaze=(.1,.1),iris='#4fae8a',mouth='open',cheek=.16,oreilles=0,eye=(.22,.265)))
    for s in(-1,1):
        ball(cl(CR),lambda p:p*[.35,.12,.25],parent=H,loc=(s*.62,-.79,-.4),rot=(0,0,R(s*38)));ball(cl(CR),lambda p:p*[.17,.07,.1],parent=H,loc=(s*.4,-.93,.4),rot=(R(-20),R(s*12),R(s*18)))
        u=empty((s*.82,.06,.7),(R(6*S(tau*t-1.5)),R(s*(28+7*S(tau*t*2+s))),0),1,H);ball(cl(OF),lambda p:np.c_[p[:,0]*.36,p[:,1]*.2,p[:,2]*.42],parent=u,loc=(0,0,.1));ball(cl(CR),lambda p:p*[.23,.11,.27],parent=u,loc=(0,-.14,.1))
        p=hit(s*.4,.58)[0];u=empty(p+Vector((0,-.08,.05)),(R(-30),0,R(s*20)),1,H);lathe([(0,-.05),(.31,-.05),(.31,.07),(.22,.1),(0,.05)],cl(OR),parent=u,rot=(R(90),0,0));ball(mat('#8fdcf0',.15,coat=.6),lambda p:p*[.21,.09,.21],parent=u,loc=(0,-.07,0))
    tube([(S(x)*1.14,-math.cos(x)*.98,.58) for x in np.linspace(0,tau,20,endpoint=False)],.085,cl('#5a3a28'),cyclic=True,parent=H,res=3)
    # Le foulard et la grosse queue rayée suivent avec du retard
    for s,l in((-1,1.5),(1,1.15)):
        P=onde(q,(s*.14,.42,1.42),(.1*s,.95,.12),9,l,.34,s*.5,t,0,0,axe=(.35,0,1));tube(P,[.1,.14,.15,.16,.16,.17,.17,.15,.03],cl(JA),parent=q)
    torus(.5,.12,cl(JA),parent=q,loc=(0,-.02,1.5),scale=(1.08,1,.8))
    n=22
    for i in range(n):
        u=i/(n-1);o=.55*u**1.2*S(tau*(t-.45*u)-.6);r=.2+.2*S(min(1,u*1.15)*math.pi*.72);p=(o*.9,.5+1.15*S(u*1.5),.35+.25*u+1.0*u*u+.25*S(tau*(t-.45*u)));ball(cl(OF if (i//3)%2 else O) if u<.9 else cl(BR),lambda d:d*r,parent=q,loc=p,nu=36,nv=22)
def phx(w,t):
    OR,JAU,CR,JA='#f07a2a','#ffc83a','#ffe9b8','#3fae8a'
    # Ailes en bas = corps en haut. Il pique légèrement du nez et pousse sur ses ailes
    f=S(tau*t);b=empty((0,0,1.45-.22*S(tau*t+.5)),(R(17+4*S(tau*t+1)),0,0),1,w)
    ball(cl(OR),lambda d:np.c_[d[:,0]*(.86-.14*d[:,2]),d[:,1]*(.82-.1*d[:,2]),d[:,2]*1.0],nu=140,nv=90,parent=b);ball(cl(CR),lambda d:d*[.62,.46,.76],nu=90,nv=54,parent=b,loc=(0,-.44,-.1))
    for r in range(3):
        for i in range(3-r%2):x=(i-(2-r%2)/2)*.3;ball(cl('#ffd98a'),lambda d:d*[.12,.05,.13],nu=20,nv=12,parent=b,loc=(x,-.88+.35*x*x+.06*abs(r-1),-.4+.27*r))
    # Ailes en deux parties : le bout suit le bras avec un temps de retard
    for s in(-1,1):
        h=12+44*S(tau*t);h2=34*S(tau*t-1.15);e=empty((s*.66,.12,.5),(R(-16*math.cos(tau*t)),R(-s*h),R(-s*10)),1,b)
        tube([(0,0,0),(s*.5,-.02,.1),(s*1.02,0,.02)],[.27,.23,.18],cl(OR),parent=e)
        for i in range(4):x=.22+.25*i;plumes(e,(s*x,.1,0),(s*(x+.22+.1*i),.42,-1.25-.06*i),.27,FEU[i%2])
        for i in range(4):x=.2+.25*i;plumes(e,(s*x,-.04,.04),(s*(x+.16+.08*i),.1,-.72-.03*i),.22,FEU[2+i%2])
        u=empty((s*.98,0,.02),(0,R(-s*h2),0),1,e);ball(cl(OR),lambda d:d*.2,parent=u,nu=24,nv=14)
        for i in range(6):g=R(-72+17*i);L=1.42+.12*min(i,4);plumes(u,(0,.1,0),(s*L*math.cos(g),.3-.03*i,L*S(g)),.27,FEU[i%2])
        for i in range(5):g=R(-66+19*i);L=.88+.06*i;plumes(u,(0,-.05,.02),(s*L*math.cos(g),.02,L*S(g)),.21,FEU[2+i%2])
    # La traîne de feu ondule
    for i in range(5):
        k=i-2;o=.38*S(tau*t-1.3-.35*abs(k));plumes(b,(k*.16,.42,-.62),(k*.62,1.5+.1*abs(k),-1.75+o+.22*abs(k)),.3,FEU[(i+1)%4],creux=(0,.2*S(tau*t-.5),.16))
    # Les pattes pendent et se balancent
    for s in(-1,1):
        e=empty((s*.34,-.12,-.86),(R(-28+16*S(tau*t-1)),0,0),1,b);tube([(0,0,.05),(0,-.04,-.42)],.09,cl(JAU),parent=e,smooth=False)
        for k in(-1,0,1):tube([(0,-.04,-.42),(k*.14,-.24,-.58)],[.085,.05],cl(JAU),parent=e)
    # La tête reste calme : elle compense le mouvement du corps
    e=empty((0,-.16,.98),(R(-15-5*S(tau*t+1)),R(4*S(tau*t-.6)),0),1,b);H=empty((0,0,.72),(0,0,0),1,e);ball(cl(OR),lambda d:d*[1.06,.97,.94],nu=180,nv=110,parent=H);ball(cl('#ffb347'),lambda d:d*[.88,.42,.64],nu=100,nv=60,parent=H,loc=(0,-.65,-.08))
    for s in(-1,1):
        ball(cl('#fffdf6'),lambda d:d*[.3,.14,.35],nu=60,nv=36,parent=H,loc=(s*.41,-.96,.06),rot=(0,0,R(s*16)));ball(mat('#2a1a24',.15,coat=.6),lambda d:d*[.215,.09,.265],nu=50,nv=30,parent=H,loc=(s*.41+.01,-1.05,.05),rot=(0,0,R(s*14)))
        for a,c_,q in((.1,.14,.08),(-.05,-.08,.042)):ball(mat('#ffffff',.2,emit=.5),lambda d:d*[q,.03,q],nu=20,nv=12,parent=H,loc=(s*.41+a-.04,-1.135,.05+c_))
        ball(cl('#ff7a6a'),lambda d:d*[.17,.07,.11],nu=30,nv=16,parent=H,loc=(s*.73,-.83,-.24),rot=(0,0,R(s*36)))
        u=empty((s*.33,-.88,.58),(R(-26),0,R(s*18)),1,H);lathe([(0,-.05),(.3,-.05),(.3,.07),(.22,.1),(0,.05)],cl('#eab23f'),parent=u,rot=(R(90),0,0));ball(mat('#8fe6d0',.15,coat=.6),lambda d:d*[.2,.09,.2],parent=u,loc=(0,-.07,0))
    o=.05*S(tau*t*2);lathe([(.27,0),(.22,.2),(.1,.42),(0,.5)],cl(JAU),parent=H,loc=(0,-.96,-.17),rot=(R(97),0,0),scale=(1.15,1,1));lathe([(.17,0),(.13,.14),(0,.27)],cl('#e89a22'),parent=H,loc=(0,-.96,-.4-o),rot=(R(68),0,0));ball(cl('#c23a48'),lambda d:d*[.15,.12,.08],nu=24,nv=14,parent=H,loc=(0,-1.06,-.33))
    tube([(S(x)*.94,-math.cos(x)*.86,.5) for x in np.linspace(0,tau,24,endpoint=False)],.08,cl('#5a3a28'),cyclic=True,parent=H,res=3)
    for i in range(5):
        g=R(-42+21*i)+.12*S(tau*t-1.6);plumes(H,(.1*S(g),.05,.76),(1.0*S(g),.3+.16*S(tau*t-1.6),.8+1.05*math.cos(g)*(1.12 if i==2 else .95)),.23,FEU[(i*2)%4])
    torus(.66,.16,cl(JA),parent=b,loc=(0,-.06,.84),scale=(1.05,1,.9))
    for s,l in((-1,1.35),(1,1.0)):tube(onde(b,(s*.12,.55,.86),(.15*s,.95,.1),9,l,.34,s*.6,t,0,0,axe=(.3,0,1)),[.1,.13,.15,.16,.16,.17,.17,.15,.03],cl(JA),parent=b)
FN=dict(roux=roux,phx=phx)
def fait(k,es):
    import marionnette as M;L,Hh,cz=CAD[k];N=NB[k];d=D+k+('_essai/' if es else '/');os.makedirs(d,exist_ok=True);t0=time.time();r=.9 if es else RES
    for i in ((0,3,6,9) if es else range(N)):
        reset();lib._g=np.random.default_rng(5);w=empty();FN[k](w,i/(12 if es else N));s,cam=M.scene(8 if es else 26);s.render.use_persistent_data=True
        s.render.resolution_x=round(L*46*r);s.render.resolution_y=round(Hh*46*r);cam.data.ortho_scale=max(L,Hh);cam.location=(0,-60*math.cos(M.PITCH),cz+60*math.sin(M.PITCH))
        for v in ((50,0) if es else VUES):
            o=d+f'{v}_{i}.png'
            if not es and(os.path.exists(o) or saute(k,v,i)):continue
            w.rotation_euler=(0,0,R(v));s.render.filepath=o;bpy.ops.render.render(write_still=True)
    print(k,round(time.time()-t0),'s',flush=True)
def range_(k):
    L,Hh,cz=CAD[k];I=[];N=NB[k]
    for v in VUES:
        for i in range(N):
            if saute(k,v,i):continue
            im=Image.open(D+f'{k}/{v}_{i}.png').convert('RGBA');A=np.asarray(im).copy();A[A[...,3]<6]=0;ys,xs=np.where(A[...,3]>0)
            if min(xs.min(),ys.min())==0 or xs.max()==im.width-1 or ys.max()==im.height-1:print('COUPÉ',k,v,i)
            x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;I.append((v,i,Image.fromarray(A[y0:y1,x0:x1]),(x0-im.width/2)/RES,(y0-im.height/2)/RES-cz*46*.97))
    W=2040 if k=='phx' else 1640;P={};x=y=h=0
    for v,i,im,ox,oy in sorted(I,key=lambda q:-q[2].height):
        if x+im.width+2>W:x=0;y+=h;h=0
        P[v,i]=(x+1,y+1,im.width,im.height,round(ox,1),round(oy,1),im);x+=im.width+2;h=max(h,im.height+2)
    S_=Image.new('RGBA',(W,y+h));[S_.paste(p[6],p[:2]) for p in P.values()];o=ICI+f'/../src/pate/rf_{k}.webp';S_.save(o,quality=82,method=6,alpha_quality=88);print(k,S_.size,os.path.getsize(o)//1024,'Ko')
    return dict(t=[W,y+h,hashlib.sha1(open(o,'rb').read()).hexdigest()[:6]],k=[[list(P[v,i-1 if saute(k,v,i) else i][:6]) for i in range(N)] for v in VUES])
if __name__=='__main__':
    if 'range' in AR:open(ICI+'/../src/js/01-renforts.js','w').write(f"// Le Renfort image par image, écrit par art/renforts.py. t : taille et version de la planche ; k : par angle {list(VUES)}, images [x, y, largeur, hauteur, décalage] ; r : points par unité du jeu\nconst RENF="+json.dumps(dict(r=RES,v=VUES,**{k:range_(k) for k in FN}),separators=(',',':'))+';\n')
    else:
        for k in AR:
            if k in FN:fait(k,'essai' in AR)
