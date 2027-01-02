# Le vol de Pousse sur sa fusée : chaque image est une vraie vue en volume (fusée qui se penche, panda qui s'accroche, foulard simulé).
# python art/vol.py vol|croisiere [essai] [pas] [reste]   puis python art/vol.py range      (trajectoire : la même que volChemin dans src/js/89-ouverture.js)
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib;from guide import *
DUREE,IPS,NC=3.9,20,16;NV=round(DUREE*IPS)+1;WR,HR=440,956;UN=.0837;RAW='/home/user/raw/'
def chemin(t,W=WR,H=HR):
    """Position à l'écran et taille : arrivée, looping, puis il nous frôle."""
    Ra=W*.3;cy=H*.43;bas=cy+Ra
    if t<1.05:a=t/1.05;return W*(-.15+.65*(.35*a+.65*a*a)),bas+H*.07*(1-a)**2,.34+.24*a
    if t<2.85:u=(t-1.05)/1.8;a=2*math.pi*u+.25*math.sin(2*math.pi*u);return W*.5+math.sin(a)*Ra,cy+math.cos(a)*Ra,.58+.14*u
    u=(t-2.85)/1.05;return W*(.5+.95*u+.6*u*u),bas-H*.24*u*u,.72+.3*u+1.6*u**3
def cap(t):
    x,y,_=chemin(t-.004);X,Y,_=chemin(t+.004);a=math.atan2(-(Y-y),X-x);return a+(2*math.pi if a<-.4 or (a<0 and t>1.95 and t<2.8) else 0)
def cle(t,K):
    """Valeur entre des poses clés, en courbe douce."""
    if t<=K[0][0]:return np.array(K[0][1],float)
    for (a,A),(b,B) in zip(K,K[1:]):
        if t<=b:u=(t-a)/(b-a);u=u*u*(3-2*u);return np.array(A,float)*(1-u)+np.array(B,float)*u
    return np.array(K[-1][1],float)
Ry,Rz,Rx=(lambda a,x=x:Matrix.Rotation(a,3,x) for x in 'YZX')
def orient(t,sc):
    """Cap à l'écran, nez vers nous (phi), roulis (rho)."""
    if sc=='croisiere':w=2*math.pi*t;return 0,.42+.05*math.sin(w),.34+.13*math.sin(w+1)
    phi,rho=cle(t,[(0,(.55,.6)),(.55,(.42,.12)),(1.0,(.4,.42)),(1.5,(.12,.3)),(1.95,(-.22,.24)),(2.4,(.1,.3)),(2.85,(.42,.38)),(3.25,(.62,.22)),(3.9,(.95,.55))])
    return cap(t),phi,rho+.05*math.sin(t*9)
def jeu(t,sc):
    """Le jeu de l'acteur. Repère de la fusée : x devant, -y vers nous, z dessus."""
    B=(1.02,-.5,1.3);C=(1.02,.5,1.3);P=(.35,-.98,-.05);Q=(.35,.98,-.05)
    if sc=='croisiere':
        w=2*math.pi*t;s=math.sin(2*w);return dict(pen=-4+3*math.sin(w),lift=.03*abs(math.sin(w)),corps=52,tete=(-18+4*math.sin(w),0,6*math.sin(w)),md=(-1.5+.22*s,-1.05,2.62+.12*abs(s)),mg=C,pd=(.35,-.98,-.05+.1*math.sin(w)),pg=Q,eye=(.235,.28),gaze=(0,.05),gaz=1,ferme=abs(t-.72)<.05,pli=.02*math.sin(w),etire=1)
    K=lambda L:cle(t,L)
    # penché en avant (le vent) -> recule quand il tire -> tête en bas, il décolle du siège -> retombe -> salue
    pen=K([(0,20),(.5,14),(.85,24),(1.15,-16),(1.5,-10),(1.95,4),(2.35,14),(2.6,-10),(2.85,-14),(3.1,-4),(3.9,-10)])
    lift=K([(1.35,0),(1.9,.62),(2.15,.62),(2.5,0),(2.62,-.06),(2.8,0)])
    tete=K([(0,(4,0,0)),(.45,(4,0,0)),(.75,(-36,4,5)),(1.0,(-10,8,0)),(1.35,(-6,-12,4)),(1.7,(-34,-4,-8)),(2.15,(-44,0,10)),(2.5,(-16,10,0)),(2.8,(-40,-4,7)),(3.9,(-24,-4,10))])
    lib_=K([(0,0),(2.72,0),(2.95,1),(3.9,1)]);w=math.sin(t*19)
    md=np.array(B)*(1-lib_)+np.array((-1.5+.26*w*lib_,-1.05,2.6+.1*w))*lib_
    v=K([(1.45,0),(1.9,1),(2.15,1),(2.5,0)]);k=math.sin(t*16)
    pd=np.array(P)*(1-v)+np.array((-.75+.3*k,-1.05,1.75+.15*k))*v;pg=np.array(Q)*(1-v)+np.array((-.55-.3*k,.95,1.9-.15*k))*v
    peur=float(K([(1.2,0),(1.6,1),(2.2,1),(2.5,0)]))
    return dict(pen=float(pen),lift=float(lift),corps=float(K([(0,70),(.8,62),(1.3,64),(1.9,48),(2.5,60),(3,50)])),tete=tete,md=tuple(md),mg=C,pd=tuple(pd),pg=tuple(pg),eye=(.235+.035*peur,.28+.05*peur),gaze=tuple(K([(0,(.35,.05)),(.5,(.3,.05)),(.75,(0,.05)),(1.1,(.3,.3)),(1.6,(0,0)),(2.2,(0,-.1)),(2.6,(.2,0)),(2.85,(0,.05))])),gaz=float(K([(0,1),(.8,1),(1.0,1.7),(1.5,1.3),(1.95,.75),(2.5,1.1),(2.85,1.3),(3.1,2),(3.9,2)])),ferme=3.02<t<3.2,pli=float(K([(0,-.02),(.85,-.05),(1.15,.15),(1.95,.1),(2.6,.14),(2.95,-.07),(3.3,0)])),etire=float(K([(.8,1),(.98,.94),(1.3,1.07),(2,.98),(2.85,.96),(3.2,1.1)])))
def dense(p,d=.13):
    o=[p[0]]
    for a,b in zip(p,p[1:]):n=max(1,int(math.dist(a,b)/d));o+=[tuple(np.array(a)+(np.array(b)-a)*i/n) for i in range(1,n+1)]
    return o
def graine(k):lib._g=np.random.default_rng(k)
def bambou(par,a,b,r=.085,n=3):
    A,B=Vector(a),Vector(b);tube([A.lerp(B,i/n) for i in range(n+1)],r,clay('#7cba44'),smooth=False,parent=par)
    for i in range(1,n):q=empty(A.lerp(B,i/n),(B-A).to_track_quat('Z','Y').to_euler(),1,par);torus(r*1.05,.03,clay('#c3d66a'),parent=q)
def fusee(f,t,g):
    X=(0,R(90),0);L=lambda p,c,**k:lathe(dense(p),clay(c),parent=f,rot=X,**k);rouge,creme,or_='#d8392f','#fff1cf','#f0b63c'
    graine(3);L([(0,-1.5),(.4,-1.5),(.52,-1.3),(.62,-.7),(.66,0),(.63,.75),(.57,1.15),(0,1.15)],rouge,soft=False,sharp=60)
    L([(.575,1.08),(.6,1.14),(.52,1.5),(.36,1.86),(.17,2.1),(0,2.16)],creme,sharp=60);ball(clay(or_),lambda d:d*.17,parent=f,loc=(2.18,0,0))
    for x,r,w in((1.1,.6,.1),(-.92,.6,.08)):L([(r*.9,x-w),(r+.05,x-w*.8),(r+.05,x+w*.8),(r*.9,x+w)],or_)
    L([(.655,-.42),(.685,-.38),(.69,.02),(.66,.06)],creme)
    for i in range(10):a=2*math.pi*i/10;ball(clay('#c98a2c'),lambda d:d*.05,parent=f,loc=(1.1,.65*math.cos(a),.65*math.sin(a)),nu=16,nv=10)
    # Tuyère, trois ailerons bombés
    L([(.3,-1.45),(.42,-1.55),(.52,-1.86),(.46,-1.9),(.3,-1.6)],or_)
    for a in(35,145,270):
        q=R(a);o=empty((-1.05,.5*math.cos(q),.5*math.sin(q)),(q-R(90),0,0),1,f);plate([(-.5,-.08),(.45,-.06),(.1,.36,1),(-.5,.85,1),(-.85,.86,1),(-.72,.35,1)],.05,.07,clay('#3f86c4'),parent=o);tube([(-.34,-.11,.16),(-.58,-.11,.62)],.035,clay('#8fc4ea'),parent=o);tube([(-.34,.11,.16),(-.58,.11,.62)],.035,clay('#8fc4ea'),parent=o)
    # Étoile sur le flanc, selle, guidon en bambou, repose-pieds
    for s in(-1,1):
        e=empty((.62,s*.6,.02),(0,0,0 if s<0 else math.pi),1,f);lathe([(0,-.06),(.3,-.06),(.33,0),(.28,.06),(0,.06)],clay(creme),parent=e,rot=(R(90),0,0));plate([((.24 if i%2==0 else .11)*math.sin(i*math.pi/5),(.24 if i%2==0 else .11)*math.cos(i*math.pi/5)) for i in range(10)],.02,.025,clay(or_),parent=e,loc=(0,-.09,0))
        bambou(f,(.35,s*.55,-.18),(.35,s*1.15,-.26),.08,2)
    ball(clay('#8a4f2a'),lambda d:np.c_[d[:,0]*.78,d[:,1]*.56,d[:,2]*.2+.16*d[:,0]**2],parent=f,loc=(-.38,0,.63));bambou(f,(.98,0,.5),(1.02,0,1.3),.09,2);bambou(f,(1.02,-.72,1.3),(1.02,.72,1.3),.085,4)
    for s in(-1,1):ball(clay('#d0382f'),lambda d:d*[.1,.1,.1],parent=f,loc=(1.02,s*.74,1.3),nu=30,nv=18)
    # Flamme : des langues de pâte qui se tordent
    for k,(l,r,dy) in enumerate(((1.9,.45,0),(1.15,.2,.34),(1.05,.19,-.36))):
        l*=g*(1+.1*math.sin(t*41+k*2));V=[];C=[];n,M=40,24
        for j in range(M+1):
            u=j/M;q=r*(math.sin(math.pi*min(1,.3+.7*u)))**.8*(1-u**3)*1.06;c=cle(u,[(0,lin('#fff0a0')),(.28,lin('#ffc53a')),(.6,lin('#ff7a22')),(1,lin('#e23a24'))])
            for i in range(n):a=2*math.pi*i/n;h=q*(1+.17*u*math.sin(3*a+t*23+k));V.append((-1.75-u*l,h*math.cos(a)+(.13*math.sin(t*29+5*u+k)+dy)*u*u+dy*.35,h*math.sin(a)+.15*u*u*math.sin(t*24+4*u+2*k)+abs(dy)*.3*u));C.append(c)
        m=clay('#ffffff',True,grain=.7).copy();N=m.node_tree;b=N.nodes['Principled BSDF'];N.links.new(b.inputs['Base Color'].links[0].from_socket,b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.6
        mesh(V,grid(n,M+1),m,col=np.array(C),parent=f)
    h=np.random.default_rng(5)
    for k in range(14):
        u=(h.uniform(0,1)+t*2.6*h.uniform(.8,1.2))%1;y,z=h.uniform(-1,1),h.uniform(-1,1);r=(.13*(1-u)+.02)*h.uniform(.6,1.2);ball(clay(('#ffe07a','#ff8a2e','#fff4d2')[k%3]),lambda d:d*r,parent=f,loc=(-2.1-2.3*u*g**.5,y*.55*(.4+u),z*.55*(.4+u)),nu=16,nv=10)
def plie(p,k,e):
    """La fusée se courbe comme un boudin de pâte et s'étire."""
    x,y,z=p[:,0]*e,p[:,1]/e**.5,p[:,2]/e**.5
    if abs(k)<1e-3:return np.c_[x,y,z]
    a=k*x;return np.c_[np.sin(a)/k-z*np.sin(a),y,(1-np.cos(a))/k+z*np.cos(a)]
def cuit(f,k,e):
    """Fige les pièces de la fusée en un seul repère pour pouvoir la courber."""
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();inv=f.matrix_world.inverted();L=[]
    def sous(o):return [y for c in o.children for y in [c]+sous(c)]
    old=sous(f)
    for o in old:
        if o.type not in('MESH','CURVE'):continue
        ev=o.evaluated_get(dg);me=bpy.data.meshes.new_from_object(ev,depsgraph=dg);M=np.array(inv@o.matrix_world);V=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',V);V=V.reshape(-1,3);V=plie(V@M[:3,:3].T+M[:3,3],k,e);me.vertices.foreach_set('co',V.astype('f').ravel());me.update();L.append(me)
    for o in old:bpy.data.objects.remove(o)
    for me in L:add(bpy.data.objects.new('b',me),None,f)
def membre(par,A,B,r,m,coude,l=1.25,bout=None):
    """Bras ou jambe à deux os : le coude se place tout seul."""
    A,B=Vector(A),Vector(B);d=B-A;n=d.length or 1;D=d/n;h=math.sqrt(max(.0,(l/2)**2-(min(n,l)/2)**2));w=Vector(coude);w-=w.dot(D)*D;w.normalize();C=(A+B)/2+w*h
    tube([A,A.lerp(C,.55)+w*.03,C,C.lerp(B,.5)+w*.03,B],[r*1.12,r*1.08,r*1.04,r*.98,r*.95],m,parent=par);ball(m,lambda q:q*r*1.14,loc=A,parent=par);ball(m,lambda q:q*(bout or [r*1.2]*3),loc=B,parent=par)
def scene(t,sc,foulard,pas=0):
    reset();J=jeu(t,sc);th,phi,rho=orient(t,sc);M=(Ry(-th)@Rz(-phi)@Rx(rho));root=empty((0,0,0),M.to_euler(),1);f=empty((0,0,0),(0,0,0),1,root)
    fusee(f,t if sc=='vol' else t*.8,J['gaz']);cuit(f,J['pli'],J['etire']);noir=clay('#33304a')
    Pl=lambda p:Vector(plie(np.array([p],float),J['pli'],J['etire'])[0])
    graine(21);b=empty((-.4,0,.74+J['lift']),(Ry(R(J['pen']))@Rz(R(J['corps']))).to_euler(),1,root);cw,ck=np.array(lin(W)),np.array(lin(K))
    def fo(d):x,y,z=d.T;w=np.exp(-((z+.35)/.6)**2);return np.c_[x*.72*(.9+.22*w),y*.64*(.9+.22*w),z*.74]
    def col(q,d):m=ss(.2,.24,q[:,2]+.12*np.abs(q[:,0]))[:,None];return cw*(1-m)+ck*m
    ball(mat(W,.7,sss=.12,attr=True),fo,col,nu=160,nv=120,parent=b,loc=(0,0,.72));ball(clay(W),lambda d:d*.2,parent=b,loc=(0,.66,.3))
    bpy.context.view_layer.update();inv=root.matrix_world.inverted();V=lambda p:inv@(b.matrix_world@Vector(p))
    for s,pied,main in((-1,J['pd'],J['md']),(1,J['pg'],J['mg'])):
        # Côté droit du panda = côté de l'objectif
        H_=V((s*.38,-.12,.42));p=Pl(pied) if pied[2]<.5 else Vector(pied);membre(root,H_,p,.25,noir,(1,s*.5,.3),1.2,[.3,.24,.22]);ball(noir,lambda d:d*[.38,.26,.22],parent=root,loc=p+Vector((.12,s*.04,-.05)),rot=(0,R(-12 if pied[2]<.5 else 50),0))
        membre(root,V((s*.52,-.06,1.12)),Pl(main) if abs(main[0]-1.02)<.02 else Vector(main),.2,noir,(-.3,s*1,-.6),1.3,[.26,.25,.26])
    if sc=='croisiere' or t>2.9:
        # Coussinets de la main qui salue
        B=Vector(J['md']);d=(inv.to_3x3()@Vector((0,-1,.1))).normalized();e=empty(B+d*.2,d.to_track_quat('-Y','Z').to_euler(),1,root);ball(clay('#f29aa6'),lambda q:q*[.13,.06,.11],parent=e,loc=(0,0,-.03),nu=24,nv=14)
        for a in(-45,0,45):ball(clay('#f29aa6'),lambda q:q*[.05,.05,.06],parent=e,loc=(.16*math.sin(R(a)),.02,.07+.1*math.cos(R(a))),nu=16,nv=10)
    yw,pi_,ro=J['tete'];C=empty((0,-.02,1.28),(R(pi_),R(ro),R(yw)),1,b);graine(8)
    H,hit=face(C,.62,dict(cheek=.17,eye=J['eye'],iris='#7a4a1e',gaze=J['gaze'],mouth='open',**(dict(lid=(-.98,0)) if J['ferme'] else {})))
    if J['ferme']:
        for s in(-1,1):tube([hit(s*.41+x,.03+z)[0]+Vector((0,-.13,0)) for x,z in((-.15,-.05),(-.08,.05),(0,.08),(.08,.05),(.15,-.05))],.032,clay('#fff4d2'),parent=H)
    graine(9);torus(1.02,.075,clay('#7a4a2c'),parent=H,loc=(0,.02,.42),rot=(R(-14),0,0),scale=(1,.95,1))
    for q in(-1,1):e=empty((q*.33,-.92,.64),(R(62),0,R(q*18)),1.12,H);lathe([(0,-.06),(.24,-.06),(.28,0),(.24,.08),(.2,.08),(.19,.03),(0,.05)],clay('#f0b63c'),parent=e);ball(mat('#8fd8f0',.25,emit=.1),lambda d:d*[.19,.19,.07],parent=e,loc=(0,0,.04),nu=30,nv=16);ball(clay('#ffffff'),lambda d:d*[.035,.06,.02],parent=e,loc=(-.07,.07,.11),nu=16,nv=10)
    # La pousse sur sa tête se couche dans le vent
    vent=(H.matrix_world.to_3x3() if False else None);bpy.context.view_layer.update();d=H.matrix_world.to_3x3().inverted()@(foulard['f']);d.normalize();T=empty((0,.02,.86),(R(-32*d.y),R(34*d.x),0),1.08,H);tube([(0,0,-.1),(.02,0,.16),(0,0,.34)],[.07,.055,.05],clay('#8fbf45'),parent=T);u=empty((0,0,.3),(R(-22*d.y),R(22*d.x),0),1,T);k=6*math.sin(2*math.pi*(t*(3 if sc=='croisiere' else 4.5)));feuille(u,(0,0,0),(R(-10),R(-52+k),0),.66,.22,'#86c14a');feuille(u,(0,0,0),(R(-10),R(48+k),0),.78,.25,VERT)
    # Foulard : le nœud suit le cou, les deux pans viennent de la simulation
    graine(12);torus(.53,.19,clay('#f0b63c'),parent=b,loc=(0,-.02,1.27),scale=(1.1,1,1));W3=M.inverted()
    for q,pts in enumerate(foulard['p']):
        P=[V((0 if q else .1,.45,1.28))+W3@Vector(p) for p in cr(pts,4)];n=len(P);Vv=[];m=7;no=W3@Vector((0,-1,.25))
        for i,p in enumerate(P):
            T_=(P[min(n-1,i+1)]-P[max(0,i-1)]).normalized();B=T_.cross(no).normalized();N_=T_.cross(B);l=.17+.13*math.sin(math.pi*min(1,i/n*1.1))
            for j in range(m):v=j/(m-1)*2-1;Vv.append(p+B*v*l+N_*(.06*math.cos(v*2.4)))
        solid(mesh(Vv,grid(m,n,False),clay(('#f0b63c','#e09a2a')[q]),parent=root),.07,.025)
    return root
def cou(t,sc):
    th,phi,rho=orient(t,sc);J=jeu(t,sc);return (Ry(-th)@Rz(-phi)@Rx(rho)),Vector((-.4,0,.74+J['lift']))+Ry(R(J['pen']))@(Rz(R(J['corps']))@Vector((0,.45,1.28)))
def simule(sc,T):
    """Les pans du foulard, en repère de l'écran, accrochés au cou : vent de la course, poids, inertie."""
    n=7;L=.42;dt=1/240;S=[[Vector((-L*i,.05*i,0)) for i in range(n)] for _ in range(2)];Vit=[[Vector() for _ in range(n)] for _ in range(2)];out=[];t=-1.2;k=0;prev=None
    per=sc=='croisiere';t=-3 if per else t
    while k<len(T):
        tt=(t%1) if per else max(0,t);M,c=cou(tt,sc);a=M@c;dv=(a-prev) if prev else Vector();prev=a;th=orient(tt,sc)[0];x0=chemin(max(0,tt))[:2];x1=chemin(max(0,tt)+.01)[:2];v=1 if per else min(1.5,math.dist(x0,x1)/.01/WR/1.1);f=Vector((-math.cos(th),.12,-math.sin(th)))*v
        for q in range(2):
            P,U=S[q],Vit[q]
            for i in range(1,n):
                fl=Vector((-f.z,0,f.x))*math.sin(2*math.pi*(4 if per else 5)*(t-.055*i-.09*q))*(3+2.2*i);flo=Vector((0,1,0))*math.sin(2*math.pi*3*(t-.06*i)+q)*6
                U[i]+=((f*44+Vector((0,0,-3))+fl+flo)-U[i]*4.5)*dt;P[i]=P[i]+U[i]*dt-dv*.4
            for _ in range(5):
                P[0]=Vector()
                for i in range(1,n):
                    d=P[i]-P[i-1];e=d*((d.length-L)/max(1e-6,d.length));P[i]-=e*(1 if i==1 else .6)
                    if i>1:P[i-1]+=e*.4
            for i in range(1,n):
                if U[i].length>14:U[i]*=14/U[i].length
        t+=dt
        if t>=T[k]-1e-9:out.append(dict(p=[[tuple(p) for p in P] for P in S],f=f.copy()));k+=1
    return out
def photo(nom,res,sa,L=11.6):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=sa;s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=round(L*res);s.view_settings.view_transform='Standard';s.view_settings.look='None'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;B=w.node_tree.nodes['Background'];B.inputs[0].default_value=(*lin('#cfe0f2'),1);B.inputs[1].default_value=.68
    c=bpy.data.cameras.new('c');c.angle=2*math.atan(L/2/15);o=bpy.data.objects.new('c',c);s.collection.objects.link(o);o.location=(0,-15,0);o.rotation_euler=(math.pi/2,0,0);s.camera=o
    l=bpy.data.lights.new('s','SUN');l.energy=3.2;l.angle=math.radians(14);l.color=lin('#ffe9c9');q=bpy.data.objects.new('s',l);s.collection.objects.link(q);q.rotation_euler=Vector((.42,.5,-.95)).to_track_quat('-Z','Y').to_euler();area((6,5,-3),(0,0,0),5,420,'#a9c8ff')
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=RAW+nom+'.png';bpy.ops.render.render(write_still=True);print(nom,flush=True)
def range_():
    """Une planche par mouvement, chaque image coupée au plus juste ; carte dans src/js/01-vol.js."""
    import hashlib,re;from PIL import Image;S=os.path.dirname(os.path.abspath(__file__))+'/../src/';V={};c=S+'js/01-carte.js';T=open(c).read();PM=json.loads(re.search(r'PATE=(.*);',T).group(1))
    for sc,N in(('vol',NV),('croisiere',NC)):
        L=[]
        for i in range(N):
            J=json.load(open(RAW+f'{sc}_{i}.json'));A=np.asarray(Image.open(RAW+f'{sc}_{i}.png').convert('RGBA')).copy();A[A[...,3]<5]=0;y,x=np.where(A[...,3]>0);a,b,e,g=x.min(),x.max()+1,y.min(),y.max()+1;h,w=A.shape[:2];L.append((i,Image.fromarray(A[e:g,a:b]),a-w/2,e-h/2,J))
        O=sorted(L,key=lambda c:-c[1].height);Wm=max(max(c[1].width for c in L)+4,int(sum((c[1].width+4)*(c[1].height+4) for c in L)**.5*1.04));x=y=h=0;F=[0]*N;P=[]
        for i,im,ox,oy,J in O:
            if x+im.width+4>Wm:x=0;y+=h;h=0
            P.append((im,(x+2,y+2)));r=J['res'];F[i]=[x+2,y+2,im.width,im.height,round(ox/r,3),round(oy/r,3),round(1/r,5),round(J['cap'],4)];x+=im.width+4;h=max(h,im.height+4)
        I=Image.new('RGBA',(Wm,y+h));[I.paste(a,p) for a,p in P];o=S+f'pate/ov_{sc}.webp';I.save(o,quality=75,method=6,alpha_quality=82);V[sc]=F;PM['ov_'+sc]=[0,0,Wm,y+h,hashlib.sha1(open(o,'rb').read()).hexdigest()[:6]];print(sc,I.size,os.path.getsize(o)//1024,'Ko')
    open(S+'js/01-vol.js','w').write('// Le vol en fusée de l\'ouverture, écrit par art/vol.py : [x, y, largeur, hauteur dans la planche, décalage depuis le centre de la fusée, unités par point, cap à l\'écran]\nconst FUSEE='+json.dumps(V,separators=(',',':'))+';\n')
    open(c,'w').write(T[:T.index('const PATE=')]+'const PATE='+json.dumps(PM,separators=(',',':'))+';\n')
if __name__=='__main__':
    A=sys.argv[1:];sc=A[0];E='essai' in A;nb=[int(a) for a in A if a.isdigit()]
    if sc=='range':range_();sys.exit()
    T=[i/IPS for i in range(NV)] if sc=='vol' else [i/NC for i in range(NC)];F=simule(sc,T);pas,re_=(nb+[1,0][len(nb):])[:2]
    for i,t in enumerate(T):
        if i%pas!=re_:continue
        z=chemin(t)[2] if sc=='vol' else .46;res=min(76,max(34,2*WR*UN*z*1.04));
        if E:res=40
        scene(t,sc,F[i]);photo(('e_' if E else '')+f'{sc}_{i}',res,8 if E else 30);json.dump(dict(res=res,cap=orient(t,sc)[0]),open(RAW+('e_' if E else '')+f'{sc}_{i}.json','w'))
