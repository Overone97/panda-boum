# Six boss, du premier monde au raid, de plus en plus imposants. Ils regardent vers la gauche, face aux pandas.
import sys,time;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
import bmesh
R=math.radians;rng=np.random.default_rng(7)
IV=lambda:mat('#fff0cf',.32,coat=.6);GO=lambda r=.24:mat('#ffbf2e',r,.8,coat=.4)
def _ball(loc,rad,rot=(0,0,0),nu=32,nv=18):
    th=np.linspace(0,2*np.pi,nu,endpoint=False);ph=np.linspace(-np.pi/2,np.pi/2,nv);ph[0]+=1e-3;ph[-1]-=1e-3;T,P=np.meshgrid(th,ph)
    d=np.stack([np.cos(P)*np.cos(T),np.cos(P)*np.sin(T),np.sin(P)],-1).reshape(-1,3)*np.array(rad)
    return d@np.array(Euler(rot).to_matrix()).T+np.array(loc),grid(nu,nv)+[tuple(range(nu))[::-1],tuple(range((nv-1)*nu,nv*nu))]
def cap(pts,rs,n=7):
    """Membre : suite de boules le long d'une ligne brisée."""
    o=[]
    for (a,b,r,s) in zip(pts,pts[1:],rs,rs[1:]):
        for t in np.linspace(0,1,n):o.append((tuple(np.array(a)*(1-t)+np.array(b)*t),(r+(s-r)*t,)*3))
    return o
def blob(parts,m,root,vox=.06,sm=10,poly=0,disp=0):
    """Fond des boules en un seul corps. poly : facettes de roche."""
    V=[];Fs=[];k=0
    for p in parts:
        v,f=_ball(*p);V.append(v);Fs+=[tuple(i+k for i in q) for q in f];k+=len(v)
    o=mesh(np.vstack(V),Fs,m,parent=root)
    q=o.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=vox;q.use_smooth_shade=not poly
    if sm:s=o.modifiers.new('s','SMOOTH');s.factor=.5;s.iterations=sm
    if disp:
        t=bpy.data.textures.new('n','CLOUDS');t.noise_scale=.45;d=o.modifiers.new('d','DISPLACE');d.texture=t;d.strength=disp
    if poly:d=o.modifiers.new('p','DECIMATE');d.ratio=poly
    return o
def tufts(o,n,L,r,m,ok=None,flow=(0,0,-1),lift=.5,seed=1):
    """Mèches de poil plantées sur un corps."""
    g=np.random.default_rng(seed);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);me=e.to_mesh()
    c=np.array([p.center for p in me.polygons]);N=np.array([p.normal for p in me.polygons]);A=np.array([p.area for p in me.polygons])
    if ok is not None:A=A*np.array([bool(ok(a,b)) for a,b in zip(c,N)])
    ix=g.choice(len(c),n,p=A/A.sum());V=[];Fs=[];fl=np.array(flow,float);S,K=5,6
    for i in ix:
        p,nn=c[i],N[i];f=fl-nn*np.dot(fl,nn);f/=np.linalg.norm(f)+1e-6;f+=g.normal(0,.22,3);l=L*g.uniform(.65,1.25);b=len(V)
        side=np.cross(nn,f);side/=np.linalg.norm(side)+1e-6
        for j in range(S):
            t=j/(S-1);q=p-nn*r*.5+(nn*lift*math.sin(t*2.2)*.6+f*t)*l;w=r*(1-t)**.75*(1+.5*math.sin(t*3))+.002
            for a in range(K):
                h=2*math.pi*a/K;V.append(q+side*math.cos(h)*w+nn*math.sin(h)*w*.6)
        for j in range(S-1):
            for a in range(K):Fs.append((b+j*K+a,b+j*K+(a+1)%K,b+(j+1)*K+(a+1)%K,b+(j+1)*K+a))
    e.to_mesh_clear();return mesh(V,Fs,m,parent=o.parent)
def eye(root,loc,s,c,rot=0,glow=5,slit=True):
    e=empty(loc,(0,R(rot),0),s,root);ball(mat(c,.2,emit=glow),lambda d:np.c_[d[:,0]*.2,d[:,1]*.1,d[:,2]*.13],nu=40,nv=20,parent=e)
    if slit:ball(mat('#14060e',.2),lambda d:d*[.035,.04,.1],nu=20,nv=12,parent=e,loc=(0,-.085,0))
def spike(root,a,b,r,m,n=6,sm=False):
    a,b=Vector(a),Vector(b);d=b-a;L=d.length;o=lathe([(0,-.05*L),(r*.85,0),(r,.3*L),(0,L)],m,n=n,parent=root,smooth=sm);o.location=a;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o
def fire(root,loc,h,n,sp,seed=0,cols=(('#ff5a14',6),('#ffb02a',9),('#fff0a0',12))):
    g=np.random.default_rng(seed)
    for i in range(n):
        c,e=cols[min(len(cols)-1,int(i/n*len(cols)))];k=1-.55*i/n;x,y=g.normal(0,sp*k,2);H=h*k*g.uniform(.7,1.15);w=.2*h*k*g.uniform(.6,1)
        p=[(x,y,-.05*h),(x+g.normal(0,.08*h),y,H*.35),(x+g.normal(0,.16*h),y+.05*h,H*.7),(x+g.normal(.0,.2*h),y+.1*h,H)];tube([tuple(np.array(loc)+q) for q in p],[w*.9,w,w*.5,.004],mat(c,.5,emit=e*.16),parent=root)
def lava(c='#34232f',scale=1.0,wd=.035,em=3.2,hot='#ff4a08'):
    
    if CLAY:return clay(c)
    m=bpy.data.materials.new('lava');m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=.42;b.inputs['Coat Weight'].default_value=.3
    co=n.nodes.new('ShaderNodeTexCoord');v=n.nodes.new('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=scale;n.links.new(co.outputs['Object'],v.inputs['Vector'])
    r=n.nodes.new('ShaderNodeMapRange');r.inputs['From Min'].default_value=0;r.inputs['From Max'].default_value=wd;r.inputs['To Min'].default_value=em;r.inputs['To Max'].default_value=0
    n.links.new(v.outputs['Distance'],r.inputs['Value']);n.links.new(r.outputs['Result'],b.inputs['Emission Strength']);b.inputs['Emission Color'].default_value=(*lin(hot),1);return m
def fangs(root,L,m=None):
    for a,b,r in L:a,b=np.array(a,float),np.array(b,float);tube([tuple(a),tuple(a*.45+b*.55+np.array([0,-.03,0])),tuple(b)],[r,r*.75,.005],m or IV(),parent=root)
def bamboo(root,a,b,r,k=4):
    a,b=np.array(a,float),np.array(b,float);g=mat('#7cc23f',.4,coat=.5)
    for i in range(k):
        p,q=a+(b-a)*i/k,a+(b-a)*(i+.94)/k;tube([tuple(p),tuple(q)],[r*(1-.08*i)]*2,g,parent=root,smooth=False);d=Vector(b-a);o=torus(r*(1-.08*i)*1.02,r*.2,mat('#b9e35e',.4,coat=.5),parent=root,loc=tuple(q));o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
def leaf(root,loc,rot,s,c='#5fb83a'):
    ball(mat(c,.5,coat=.3),lambda d:np.c_[d[:,0]*s,d[:,1]*.22*s*(1-.5*d[:,0]),d[:,2]*.05*s-.12*s*d[:,0]**2],nu=24,nv=14,parent=root,loc=loc,rot=rot)
def sanglier(w):
    f=mat('#8a4a2c',.75,sheen=.5);df=mat('#4c2618',.8,sheen=.5)
    o=blob([((0,.7,1.55),(1.02,1.45,1.02)),((0,-.15,1.95),(1.0,.95,.95)),((0,-1.3,1.5),(.74,.8,.72)),((0,-2.0,1.2),(.42,.5,.36))]+[p for s in(-1,1) for p in cap([(s*.62,-.45,1.2),(s*.68,-.6,.5),(s*.68,-.62,.25)],[.44,.3,.27])+cap([(s*.62,1.4,1.3),(s*.7,1.6,.6),(s*.7,1.5,.25)],[.5,.32,.27])],f,w)
    tufts(o,900,.34,.06,f,lambda p,n:p[1]>-1.2 and p[2]>.75,(0,1,-.5),.35);tufts(o,420,.75,.085,df,lambda p,n:n[2]>.35 and abs(p[0])<.5 and p[2]>1.95 and p[1]<1.9,(0,1,.5),1.2,2)
    for s in(-1,1):
        for y in(-.64,1.5):lathe([(0,0),(.32,0),(.29,.28),(.2,.32)],mat('#2a1a1c',.4,coat=.4),parent=w,loc=(s*.69,y,0))
        tube([(s*.3,-2.05,1.0),(s*.68,-2.3,.95),(s*.9,-2.4,1.35),(s*.8,-2.25,1.95)],[.17,.17,.12,.008],IV(),parent=w);tube([(s*.3,-1.85,1.02),(s*.62,-1.95,1.0),(s*.72,-2.0,1.35)],[.1,.09,.006],IV(),parent=w)
        eye(w,(s*.4,-1.93,1.73),1.0,'#d9ff4a',s*-22,3.5);tube([(s*.14,-2.12,1.7),(s*.38,-2.05,1.9),(s*.66,-1.75,2.02)],[.1,.15,.06],df,parent=w)
        ball(f,lambda d:np.c_[d[:,0]*.2,d[:,1]*.1,d[:,2]*.38],parent=w,loc=(s*.62,-1.05,2.2),rot=(R(-20),R(s*38),0));ball(mat('#d98a78',.6),lambda d:np.c_[d[:,0]*.12,d[:,1]*.05,d[:,2]*.26],parent=w,loc=(s*.61,-1.14,2.2),rot=(R(-20),R(s*38),0))
    ball(mat('#e08d80',.35,coat=.5),lambda d:d*[.36,.13,.3],parent=w,loc=(0,-2.45,1.22))
    for s in(-1,1):ball(mat('#5a2028',.6),lambda d:d*[.075,.04,.11],nu=24,nv=14,parent=w,loc=(s*.13,-2.57,1.24))
    ms=mat('#6fae35',.9,sheen=.6);b=blob([((0,.9,2.35),(.8,1.0,.3)),((.35,.1,2.62),(.55,.5,.25)),((-.5,.3,2.45),(.5,.5,.25))],ms,w,.05,4);tufts(b,500,.16,.035,ms,lambda p,n:n[2]>.1,(0,.3,.6),1,3)
    for a,c,r,k in(((-.45,.35,2.4),(-.95,.6,4.1),.15,5),((.4,.8,2.4),(.75,1.2,3.9),.13,4),((0,1.3,2.3),(-.1,1.9,3.6),.12,4),((.1,.2,2.6),(.15,.2,3.7),.11,3)):
        bamboo(w,a,c,r,k)
        for j in range(3):leaf(w,tuple(np.array(c)+[(-.25,.25,0)[j],0,-.12*j]),(0,R((-25,200,-80)[j]),R(30*j)),.36)
def singe(w):
    f=mat('#7a3f22',.8,sheen=.5);sk=mat('#f0b884',.55,sss=.1)
    o=blob([((0,.15,2.25),(1.15,.85,1.0)),((0,0,1.45),(.85,.75,.7)),((0,-.55,3.35),(.64,.6,.62))]+[p for s in(-1,1) for p in [((s*1.12,.05,2.75),(.66,.62,.6))]+cap([(s*1.2,0,2.6),(s*1.75,-.25,1.75),(s*1.55,-.95,.75)],[.5,.42,.5])+cap([(s*.55,0,1.1),(s*.8,-.35,.6),(s*.75,-.4,.3)],[.45,.36,.3])],f,w)
    tufts(o,1500,.38,.07,f,lambda p,n:not(p[2]>2.9 and p[1]<-.7) and p[2]>.45,(0,.2,-1),.45)
    for s in(-1,1):
        ball(sk,lambda d:d*[.52,.5,.42],parent=w,loc=(s*1.55,-1.05,.55));
        for i in range(4):ball(sk,lambda d:d*[.14,.2,.19],nu=24,nv=14,parent=w,loc=(s*1.55+(i-1.5)*.22,-1.5,.5))
        ball(sk,lambda d:d*[.34,.52,.2],parent=w,loc=(s*.78,-.6,.18));ball(sk,lambda d:d*[.2,.09,.26],parent=w,loc=(s*.68,-.5,3.4))
    ball(sk,lambda d:d*[.52,.3,.36],parent=w,loc=(0,-.95,3.42));ball(sk,lambda d:d*[.46,.4,.32],parent=w,loc=(0,-1.05,3.08));blob([((s*.36,-.6,2.55),(.46,.3,.4)) for s in(-1,1)]+[((s*.2,-.66,1.95-.0),(.3,.2,.32)) for s in(-1,1)]+[((0,-.55,1.6),(.42,.25,.3))],sk,w,.045,3)
    ball(mat('#4a0f1e',.6),lambda d:d*[.33,.1,.17],parent=w,loc=(0,-1.38,3.0));fangs(w,[((s*.2,-1.45,3.14),(s*.2,-1.5,2.86),.06) for s in(-1,1)]+[((s*.13,-1.45,2.86),(s*.13,-1.5,3.04),.045) for s in(-1,1)])
    mk=mat('#3b2a78',.5,sheen=.6);ball(mk,lambda d:np.c_[d[:,0]*.66,d[:,1]*.62,d[:,2]*.15],parent=w,loc=(0,-.62,3.5));tube([(.5,-.2,3.5),(1.0,.2,3.6),(1.4,.3,3.25)],[.09,.12,.02],mk,parent=w);tube([(.5,-.2,3.45),(.95,.3,3.3),(1.2,.4,2.9)],[.09,.12,.02],mk,parent=w)
    for s in(-1,1):eye(w,(s*.25,-1.2,3.5),.95,'#ffd23a',s*-16,3.5);tube([(s*.04,-1.24,3.6),(s*.28,-1.2,3.76),(s*.55,-.95,3.82)],[.08,.12,.05],f,parent=w)
    e=empty((.05,-.5,3.88),(R(-4),R(-12),0),.62,w)
    V=[];n=200
    for j in range(12):
        for i in range(n):
            t=i/n*2*math.pi;u=(t*5/(2*math.pi)+.5)%1;z=j/11*(.3+.6*(1-abs(2*u-1)));r=.62+.2*z;V.append((r*math.sin(t),-r*math.cos(t),z))
    solid(mesh(V,grid(n,12),GO(),parent=e),.08,.02);torus(.64,.07,GO(),parent=e,loc=(0,0,.04))
    for i in range(5):t=i*2*math.pi/5;ball(mat('#f0264f',.06,coat=1,emit=.5),lambda d:d*[.11,.07,.13],nu=20,nv=12,parent=e,loc=(.74*math.sin(t),-.74*math.cos(t),.38),rot=(0,0,t))
    s=mat('#c9a066',.85,noise=12);ball(s,lambda d:d*[1.0,.85,1.05]*(1+.05*np.sin(5*np.arctan2(d[:,1],d[:,0])))[:,None],parent=w,loc=(.75,1.1,2.9));torus(.4,.1,mat('#a02a3a',.6),parent=w,loc=(.95,1.0,3.9));ball(s,lambda d:d*[.5,.45,.3],parent=w,loc=(1.0,1.0,4.05))
    for i in range(26):lathe([(0,-.025),(.15,-.025),(.15,.025),(0,.025)],GO(.2),n=24,parent=w,loc=(1.0+rng.normal(0,.22),1.0+rng.normal(0,.2),4.3+rng.uniform(-.06,.18)),rot=tuple(rng.uniform(-1,1,3)))
    tube([(-.0,.8,1.3),(-1.2,1.5,1.4),(-2.3,1.3,2.4),(-2.5,.9,3.6),(-2.2,.6,4.4),(-1.9,.4,4.25)],[.2,.18,.15,.13,.12,.1],f,parent=w)
    # Lanterne volée au marché, tenue au bout de la queue
    L=empty((-2.0,.4,4.1),(0,0,0),1.05,w);ball(mat('#ff4a2a',.5,emit=2.2),lambda d:np.c_[d[:,0],d[:,1],d[:,2]*.82]*(.42+.02*np.cos(10*np.arctan2(d[:,1],d[:,0])))[:,None],parent=L,loc=(0,0,-.35))
    for z in(.0,-.7):lathe([(0,-.05),(.22,-.05),(.22,.05),(0,.05)],GO(),parent=L,loc=(0,0,z))
    tube([(0,0,-.72),(0,0,-1.1)],[.05,.02],mat('#ffbf2e',.6),parent=L)
def ice(e=.35):return mat('#7fe0ff',.08,coat=1,emit=e)
def yeti(w):
    f=mat('#f4f8ff',.8,sheen=.5);sk=mat('#5a8fd0',.45,coat=.2,sss=.1)
    o=blob([((0,.2,2.7),(1.45,1.05,1.25)),((0,0,1.65),(1.15,.95,.85)),((0,-.6,3.75),(.82,.72,.72))]+[p for s in(-1,1) for p in [((s*1.5,.1,3.2),(.85,.8,.78))]+cap([(s*1.6,0,3.0),(s*2.2,-.4,2.0),(s*1.9,-1.3,1.1)],[.62,.55,.6])+cap([(s*.7,0,1.3),(s*.9,-.3,.7),(s*.9,-.35,.4)],[.6,.5,.45])],f,w)
    tufts(o,2300,.6,.1,f,lambda p,n:not(p[2]>3.3 and p[1]<-.95 and abs(p[0])<.6),(0,.1,-1),.45)
    ball(sk,lambda d:d*[.62,.35,.55],parent=w,loc=(0,-1.05,3.72));blob([((s*.52,-.72,2.95),(.6,.4,.46)) for s in(-1,1)]+[((s*.27,-.82,2.25),(.36,.24,.34)) for s in(-1,1)]+[((s*.24,-.8,1.8),(.32,.22,.3)) for s in(-1,1)],sk,w,.05,3)
    ball(mat('#0f1c44',.5),lambda d:d*[.42,.12,.24],parent=w,loc=(0,-1.36,3.42));fangs(w,[((s*.32,-1.45,3.25),(s*.34,-1.55,3.72),.09) for s in(-1,1)]+[((x,-1.47,3.62),(x,-1.5,3.45),.05) for x in(-.18,-.06,.06,.18)])
    for s in(-1,1):
        eye(w,(s*.27,-1.36,3.87),1.05,'#5fe4ff',s*-20,1.8,False);tube([(s*.03,-1.42,3.93),(s*.3,-1.38,4.1),(s*.66,-1.05,4.22)],[.1,.16,.06],f,parent=w)
        tube([(s*.5,-.5,4.15),(s*1.1,-.5,4.4),(s*1.55,-.75,4.85),(s*1.35,-1.0,5.45)],[.24,.24,.17,.01],ice(.25),parent=w)
        ball(sk,lambda d:d*[.68,.66,.55],parent=w,loc=(s*1.9,-1.45,.95))
        for i in range(4):spike(w,(s*1.9+(i-1.5)*.3,-1.9,.95),(s*1.9+(i-1.5)*.36,-2.55,.75),.13,ice(.6))
        for a,L,r in((-30,1.1,.26),(0,1.6,.32),(28,1.2,.26),(55,.8,.2)):
            t=R(a);spike(w,(s*(1.55+.25*math.sin(t)),.2+.3*math.cos(t*2),3.7),(s*(1.7+L*math.sin(t+.35)),.45,3.7+L*math.cos(t)),r,ice(.35))
        ball(sk,lambda d:d*[.55,.75,.28],parent=w,loc=(s*.95,-.65,.25))
    for x,z,L in((-.6,3.9,1.5),(0,4.0,1.9),(.6,3.9,1.4)):spike(w,(x,1.0,z-.4),(x*1.5,1.7,z+L-.4),.32,ice(.35))
def lion(w):
    st=mat('#8f9bb0',.75,noise=5);ds=mat('#6a7690',.8,noise=5);j=mat('#38ffb0',.3,emit=1.7);jd=mat('#2f9a72',.4,coat=.6)
    blob([((0,.2,2.3),(1.25,1.0,1.5)),((0,-.35,2.7),(1.1,.8,1.0))]+[p for s in(-1,1) for p in [((s*.95,1.1,1.1),(.8,1.1,1.05)),((s*1.15,-.0,.45),(.45,.9,.4))]+cap([(s*.85,-.5,2.7),(s*.95,-.95,1.5),(s*.95,-1.05,.5)],[.62,.5,.5])],st,w,.07,3,.16,.1)
    for s in(-1,1):
        ball(st,lambda d:d*[.62,.75,.42],parent=w,loc=(s*.95,-1.35,.38))
        for i in range(3):ball(ds,lambda d:d*[.2,.24,.24],nu=24,nv=14,parent=w,loc=(s*.95+(i-1)*.36,-1.98,.32));spike(w,(s*.95+(i-1)*.36,-2.1,.3),(s*.95+(i-1)*.38,-2.55,.12),.09,GO())
        for z,rr in((1.0,.6),(1.75,.62)):torus(rr,.09,GO(),parent=w,loc=(s*.95,-1.0 if z<1.5 else -.85,z),rot=(R(12),0,0))
        tube([(s*.95,-1.62,1.62),(s*.95-.18,-1.6,1.45),(s*.95+.15,-1.62,1.33),(s*.95,-1.62,1.18)],.05,j,parent=w,smooth=False)
    H=empty((0,-.85,4.15),(R(4),0,0),1.12,w)
    blob([((0,0,0),(.95,.85,.85)),((0,-.75,-.12),(.62,.5,.4)),((0,-.4,.38),(.8,.5,.3))],st,H,.06,3,.22,.05)
    ball(ds,lambda d:np.c_[d[:,0]*.52,d[:,1]*.55,np.minimum(d[:,2],.4)*.24],parent=H,loc=(0,-.68,-.72),rot=(R(16),0,0));ball(mat('#5a1424',.6),lambda d:d*[.42,.35,.2],parent=H,loc=(0,-.72,-.5));ball(j,lambda d:d*.2,nu=40,nv=24,parent=H,loc=(0,-1.0,-.47))
    fangs(H,[((s*x,-1.16,-.35),(s*x,-1.2,-.35-l),.06) for s in(-1,1) for x,l in((.4,.34),(.22,.14))]+[((s*.36,-1.12,-.72),(s*.36,-1.16,-.46),.06) for s in(-1,1)]);ball(jd,lambda d:d*[.26,.16,.17],parent=H,loc=(0,-1.22,.06))
    for s in(-1,1):eye(H,(s*.36,-.95,.24),1.25,'#3dffb0',s*-18,1.8,False);tube([(s*.08,-1.02,.3),(s*.4,-.98,.52),(s*.85,-.7,.6)],[.13,.18,.08],jd,parent=H)
    # Crinière de boucles sculptées
    for q,(rr,n,y,sz) in enumerate(((1.02,13,-.1,.33),(1.28,15,.25,.36),(1.3,14,.65,.36))):
        for i in range(n):
            t=2*math.pi*i/n+q*.2;c=empty((rr*math.sin(t),y,rr*math.cos(t)+.05),(0,t,0),sz,H);ball(jd,lambda d:d*[.95,.8,.95],nu=32,nv=18,parent=c);tube([(.62*(1-u)*math.cos(u*9),-.66-.12*u,.62*(1-u)*math.sin(u*9)) for u in np.linspace(0,.9,9)],.12,GO(.3),parent=c,res=4)
    torus(1.0,.15,mat('#b81e3c',.4,coat=.5),parent=w,loc=(0,-.45,3.2),rot=(R(18),0,0));ball(GO(.18),lambda d:d*.3,parent=w,loc=(0,-1.5,2.75))
    tube([(-.3,-1.32,2.2),(0,-1.36,2.45),(.3,-1.32,2.2),(0,-1.36,1.9),(-.3,-1.32,2.2)],.05,j,parent=w,smooth=False);tube([(0,-1.36,2.45),(0,-1.34,1.6)],.05,j,parent=w,smooth=False)
    # Auréole de pierres en lévitation
    for i in range(11):
        t=R(-100+20*i);o=blob([((0,0,0),(.3,.2,.42))],st,empty((2.5*math.sin(t),1.2,4.1+2.5*math.cos(t)),(0,t,0),1+.25*math.cos(t),w),.07,1,.2,.12);tube([(0,-.27,-.18),(0,-.27,.18)],.045,j,parent=o.parent,smooth=False)
    torus(2.5,.035,j,parent=w,loc=(0,1.35,4.1),rot=(R(90),0,0))
def lave(w):
    L=lava();L2=lava('#34232f',1.25,.06,4.2)
    blob([((0,.2,3.2),(1.75,1.15,1.35)),((0,.0,2.0),(1.1,.85,.8)),((0,-.75,4.35),(.8,.75,.72)),((0,-1.15,4.05),(.62,.45,.36))]+[p for s in(-1,1) for p in [((s*1.95,.15,3.95),(1.05,.95,.85))]+cap([(s*2.0,0,3.6),(s*2.75,-.5,2.5)],[.7,.62])+cap([(s*.75,0,1.7),(s*1.1,-.4,1.0),(s*1.05,-.4,.4)],[.7,.6,.6])],L,w,.07,3,.17,.12)
    for s in(-1,1):
        blob(cap([(s*2.75,-.5,2.4),(s*2.4,-1.5,1.4)],[.75,.95])+[((s*2.35,-1.75,1.1),(1.0,.95,.85))],L2,w,.08,2,.18,.12)
        for i in range(4):spike(w,(s*2.35+(i-1.5)*.45,-2.45,1.2),(s*2.35+(i-1.5)*.52,-3.05,1.0),.2,mat('#1c1018',.3,coat=.6))
        for a,l in((-10,1.1),(25,1.4),(60,1.0)):t=R(a);spike(w,(s*(2.0+.5*math.sin(t)),.2,4.4),(s*(2.1+l*1.2*math.sin(t+.2)),.5,4.5+l*math.cos(t)),.34,mat('#1c1018',.3,coat=.6),7)
        fire(w,(s*1.75,.3,4.75),1.1,9,.2,3+s)
        tube([(s*.55,-.6,4.75),(s*1.25,-.6,4.95),(s*1.75,-1.0,5.5),(s*1.5,-1.35,6.4)],[.32,.33,.24,.012],mat('#241620',.28,coat=.8),parent=w);tube([(s*1.71,-1.12,5.75),(s*1.62,-1.27,6.1),(s*1.5,-1.36,6.44)],[.2,.13,.01],mat('#ff7a1c',.4,emit=5),parent=w)
        eye(w,(s*.33,-1.42,4.58),1.35,'#ffd84a',s*-24,2.2,False);tube([(s*.05,-1.55,4.62),(s*.38,-1.5,4.86),(s*.8,-1.15,5.02)],[.14,.2,.08],mat('#1c1018',.4,coat=.5),parent=w)
        blob([((s*1.05,-.75,.3),(.7,.85,.35))],L,w,.08,2,.2,.1)
    ball(mat('#ff7a14',.5,emit=1.6),lambda d:d*[.52,.14,.26],parent=w,loc=(0,-1.58,3.98));fangs(w,[((s*x,-1.68,4.2),(s*x,-1.75,4.2-l),.09) for s in(-1,1) for x,l in((.38,.4),(.14,.22))]+[((s*.26,-1.66,3.74),(s*.27,-1.74,4.02),.09) for s in(-1,1)],mat('#2a1820',.3,coat=.7))
    fire(w,(0,-.45,4.9),2.0,22,.3,9);ball(mat('#ffb02a',.4,emit=1.6),lambda d:d*[.42,.25,.5],parent=w,loc=(0,-.95,3.1));torus(.55,.14,mat('#1c1018',.3,coat=.7),parent=w,loc=(0,-1.02,3.1),rot=(R(90),0,0),scale=(1,1.15,1))
    # Fissures de lave : des boudins orange posés sur la roche, en suivant sa surface
    bpy.context.view_layer.update();O=[o for o in w.children if o.type=='MESH'];g=np.random.default_rng(4)
    def pose_(x,z):
        h=[]
        for o in O:
            m=o.matrix_local.inverted();ok,p,_,_=o.ray_cast(m@Vector((x,-9,z)),(m.to_3x3()@Vector((0,1,0))).normalized())
            if ok:h.append(o.matrix_local@p)
        return min(h,key=lambda p:p.y) if h else None
    def fente(x,z,a,n,r,br=1):
        P=[]
        for i in range(n):
            p=pose_(x,z)
            if p is None or (P and abs(p.y-P[-1][1])>.75):break
            P.append((p.x,p.y-.01,p.z));t=a+(.65 if i%2 else -.65)+g.normal(0,.15);x+=.3*math.cos(t);z+=.3*math.sin(t)
            if br and i==n//2:fente(x,z,a+1.1*g.choice([-1,1]),max(3,n//2),r*.7,0)
        if len(P)>2:tube(P,[r*(.35+.65*math.sin(math.pi*(i+.4)/len(P))) for i in range(len(P))],clay('#ff7a1e'),parent=w,smooth=False);tube([(p[0],p[1]-r*.6,p[2]+.01) for p in P[:-1]],[r*.42]*(len(P)-1),clay('#ffd04a'),parent=w,smooth=False)
    for s in(-1,1):
        fente(s*2.3,4.4,-1.57+s*.25,6,.11);fente(s*2.75,3.3,-1.75,6,.1);fente(s*2.7,2.0,-1.6,5,.12);fente(s*2.2,1.7,-1.4,5,.1);fente(s*.75,3.5,-1.2 if s>0 else -1.95,5,.1);fente(s*1.2,2.9,-1.75,4,.09);fente(s*1.0,1.5,-1.5,4,.09)
def dragon(w):
    P=cr([(2.6,2.4,.5),(1.0,2.9,.6),(-1.3,2.3,.7),(-2.2,.7,.9),(-1.0,-.7,.95),(1.0,-.6,1.2),(2.2,.6,1.8),(1.5,1.9,2.7),(-.4,2.1,3.4),(-1.2,1.1,4.2),(-.5,.1,5.0),(.0,-.6,5.8)],14);n=len(P);K=40
    s=np.linspace(0,1,n);rad=.12+.72*np.minimum(1,s*3)**.8*(1-.28*s**3);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
    # Le dos suit l'extérieur des anneaux et le haut
    c=P.mean(0);V=[];C=[];N=[];a1,a2,b1=map(np.array,(lin('#12a37c'),lin('#0a6a74'),lin('#ffe39a')))
    for i in range(n):
        up=np.array([P[i][0]*.35,P[i][1]*.35 if s[i]<.8 else 1.2,1.0]);up-=T[i]*np.dot(up,T[i]);up/=np.linalg.norm(up);sd=np.cross(T[i],up);N.append(up)
        for k in range(K):
            h=2*math.pi*k/K;co,si=math.cos(h),math.sin(h);sc=1+.05*abs(math.sin(i*1.05+(k%4)*.0+h*6));V.append(P[i]+(up*co+sd*si)*rad[i]*sc)
            m=float(ss(-.5,-.62,np.array(co)));g=.5+.5*co;v=(a2*(1-g)+a1*g)*(1-m)+b1*m*(1-.35*(i%4==0));C.append(v)
    mesh(V,grid(K,n),mat('#ffffff',.34,coat=.7,attr=True),col=np.array(C),parent=w);N=np.array(N);fl=mat('#ff8a1e',.4,coat=.3,emit=.8)
    for i in range(8,n-6,3):p=P[i]+N[i]*rad[i]*.85;q=p+N[i]*(.25+.5*rad[i])-T[i]*.55;tube([tuple(p+T[i]*.1),tuple((p+q)/2+N[i]*.12),tuple(q)],[.17,.13,.01],fl,parent=w)
    for k in range(5):tube([tuple(P[2]),tuple(P[0]+[.3,0,.1+k*.12]),tuple(P[0]+[.9+.1*k,.1*(k-2),.1+.45*k])],[.12,.17,.01],fl,parent=w)
    g=mat('#12a37c',.32,coat=.8);dg=mat('#0a6a74',.35,coat=.7);H=empty((0,-1.15,6.0),(R(8),0,0),1.35,w)
    blob([((0,.25,.0),(.72,.75,.62)),((0,-.5,-.02),(.5,.6,.34)),((0,-1.1,.0),(.42,.36,.27)),((.36,-.2,.3),(.26,.35,.2)),((-.36,-.2,.3),(.26,.35,.2))],g,H,.045,8);ball(dg,lambda d:np.c_[d[:,0]*.4,d[:,1]*.8,np.minimum(d[:,2],.35)*.22],parent=H,loc=(0,-.45,-.52),rot=(R(17),0,0))
    ball(mat('#ff6a2a',.5,emit=4),lambda d:d*[.32,.55,.14],parent=H,loc=(0,-.45,-.33))
    fangs(H,[((s*x,y,-.18),(s*(x+.02),y-.03,-.18-l),r) for s in(-1,1) for x,y,l,r in((.3,-1.25,.38,.07),(.36,-.95,.16,.05),(.4,-.7,.2,.05))]+[((s*x,y,z),(s*x,y-.03,z+l),.05) for s in(-1,1) for x,y,z,l in((.27,-1.12,-.62,.32),(.32,-.8,-.52,.16))])
    for s in(-1,1):
        ball(dg,lambda d:d*[.13,.14,.11],parent=H,loc=(s*.2,-1.35,.2));eye(H,(s*.47,-.52,.32),1.15,'#ffe45a',s*-20,6);tube([(s*.2,-.85,.38),(s*.48,-.6,.55),(s*.78,-.05,.72)],[.08,.15,.02],GO(),parent=H)
        A=[(s*.35,.15,.5),(s*.6,.5,1.1),(s*.95,.75,1.65),(s*1.0,.8,2.35)];tube(A,[.15,.13,.1,.01],GO(.2),parent=H);tube([A[1],(s*1.05,.35,1.35),(s*1.25,.25,1.7)],[.11,.08,.01],GO(.2),parent=H);tube([A[2],(s*1.4,.75,1.85),(s*1.65,.7,2.25)],[.09,.07,.01],GO(.2),parent=H)
        tube([(s*.38,-1.25,.0),(s*1.0,-1.55,.15),(s*1.55,-1.2,-.35),(s*2.1,-1.35,-.1),(s*2.5,-1.1,-.5)],[.07,.06,.05,.035,.008],GO(.25),parent=H,res=14)
        for i in range(7):
            t=R(-62+22*i);x,z=math.cos(t),math.sin(t);l=.9+.3*(i%2);tube([(s*.55*x,.25,.55*z),(s*(.55+l*.5)*x,.6,(.55+l*.5)*z+.1),(s*(.5+l)*x,1.0+.2*(i%3),(.55+l)*z+.2)],[.2,.19,.012],mat(('#ff6a1e','#ffb12a')[i%2],.45,coat=.3,emit=.9),parent=H)
    for i in range(3):tube([(0,-.95+.05*i,-.72),(0+(i-1)*.15,-1.0,-1.1),((i-1)*.3,-.8,-1.55)],[.12,.1,.01],mat('#ffb12a',.45,emit=.7),parent=H)
    # Pattes et perle de jade
    for a,b,c in(((-.6,-.1,3.9+.8),(-1.7,-1.1,4.1),(-1.75,-1.9,3.6)),((1.2,-.7,1.4),(1.9,-1.6,1.4),(1.8,-2.1,.7))):
        blob(cap([a,b,c],[.42,.34,.3]),g,w,.06,6)
        for k in range(4):t=R(-60+40*k);p=np.array(c);tube([tuple(p),tuple(p+[.42*math.sin(t),-.42,.12]),tuple(p+[.5*math.sin(t),-.62,-.3])],[.15,.13,.01],GO(.22),parent=w)
    ball(mat('#3dffc0',.05,coat=1,emit=3),lambda d:d*.48,parent=w,loc=(-1.75,-2.35,3.35))
    fire(w,(-1.75,-2.3,3.6),.9,8,.22,5,(('#19d99a',4),('#8affe0',6)))
    cl=mat('#fff3e4',.9,sss=.2,emit=.12)
    for x,y,r in((-2.7,-.4,.62),(-2.0,-1.2,.7),(-1.1,-1.8,.62),(.1,-1.8,.72),(1.1,-1.5,.6),(2.1,-1.1,.7),(2.9,-.2,.6),(3.2,.9,.55),(-3.2,.8,.55),(-.5,-1.3,.8)):ball(cl,lambda d:d*[r*1.25,r,r*.72],parent=w,loc=(x,y,.2))
ALL=dict(sanglier=(sanglier,5.2,2.05,4,0,'#ffd27a'),singe=(singe,6.5,2.75,4.5,.2,'#ff8ae0'),yeti=(yeti,7.6,2.8,5.5,0,'#8fd8ff'),lion=(lion,8.4,3.65,6.4,0,'#6affc0'),lave=(lave,8.9,3.2,6.6,0,'#ff8a3a'),dragon=(dragon,10.6,4.75,8.6,.2,'#ffc24a'))
# Le même monstre dans d'autres pâtes : on change les couleurs du modèle, pas sa forme
import inspect
def variante(f,m):
    q=inspect.getsource(f)
    for a,b in m.items():q=q.replace(a,b)
    d=dict(globals());exec(q,d);return d[f.__name__]
FORMES=[{},{'#12a37c':'#d9472f','#0a6a74':'#8f2430','#ff8a1e':'#ffb53a','#ff6a1e':'#ff8a2e'},{'#12a37c':'#3f78d8','#0a6a74':'#28479a','#ffe39a':'#e6f0ff','#ff8a1e':'#ffd23a','#ff6a1e':'#ffd23a','#ffb12a':'#fff0a0'},
 {'#12a37c':'#5c4a98','#0a6a74':'#382c62','#ffe39a':'#cdbcf5','#ff8a1e':'#e24fb8','#ff6a1e':'#e24fb8','#ffb12a':'#b9e85a'},{'#12a37c':'#f0b32e','#0a6a74':'#b87418','#ffe39a':'#fff6d8','#ff8a1e':'#d0342f','#ff6a1e':'#d0342f','#ffb12a':'#f0703a'},
 {'#12a37c':'#eef0fb','#0a6a74':'#a9b2dd','#ffe39a':'#ffe0f0','#ff8a1e':'#6fc8f0','#ff6a1e':'#6fc8f0','#ffb12a':'#f59ac8'}]
YIN={'#8f9bb0':'#453b6b','#6a7690':'#2d2549','#38ffb0':'#c9a8ff','#2f9a72':'#7d52d0','#3dffb0':'#f4efff'};YANG={'#8f9bb0':'#f3ead6','#6a7690':'#d9c49a','#38ffb0':'#ff8a2e','#2f9a72':'#f0b32e','#3dffb0':'#ff9a2e','#b81e3c':'#2d2549'}
TAILLE=dict(sanglier=76,singe=70,yeti=66,lion=62,lave=62,dragon=57)
LISTE={k:(ALL[k][0],k) for k in ALL if k!='dragon'};LISTE.update(gyin=(variante(lion,YIN),'lion'),gyang=(variante(lion,YANG),'lion'))
def main(q):
    for k,(f,b) in LISTE.items():
        if q and k not in q:continue
        _,wd,cz,_,cx,_=ALL[b];reset();root=empty((0,0,0),(0,0,R(-42)));f(root);prend('b_'+k,cx+.2,cz-.1,wd*1.12,units=TAILLE[b],res=1.35,samples=36)
    for n,m in enumerate(FORMES):
        if q and 'dg' not in q and f'dg{n}' not in q:continue
        _,wd,cz,_,cx,_=ALL['dragon'];reset();root=empty((0,0,0),(0,0,R(-42)));variante(dragon,m)(root);prend(f'dg_{n}',cx+.2,cz-.1,wd*1.12,units=TAILLE['dragon'],res=1.35,samples=36)
if __name__=='__main__':main(sys.argv[1].split(',') if len(sys.argv)>1 else None)
