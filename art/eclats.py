# Les petites pièces des décorations (auras, traînées, explosions), sculptées et vues en mouvement : 12 images par pièce, une ligne chacune.
# python art/eclats.py [noms]   ->  /home/user/eclats/*.png puis src/pate/eclats.webp et src/js/01-eclats.js
import sys,os,json,hashlib;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));AR=sys.argv[1:];sys.argv=sys.argv[:1]
from panda import *
import lib
from PIL import Image
N=12;T=84;D='/home/user/eclats/';ICI=os.path.dirname(os.path.abspath(__file__))
c=lambda h,g=1:clay(h,grain=g)
tau=2*math.pi
# Chaque pièce tient dans une boule de rayon 1. f(w, t) : w = repère, t = moment de la boucle, de 0 à 1
def tourne(w,t,k=1,x=0):w.rotation_euler=(R(x),0,tau*t*k)
def feuille(h,n):
    def f(w,t):
        tourne(w,t,1,18);e=empty((0,0,0),(0,R(28),0),1,w)
        ball(c(h),lambda d:np.c_[d[:,0]*.42*(1-.55*d[:,2]**2)*(1-.25*d[:,2]),d[:,1]*.1+.16*d[:,2]**2,d[:,2]*.95],parent=e,nu=60,nv=40);tube([(0,.02,-1.0),(0,-.1,0),(0,.05,.75)],[.05,.045,.015],c(n),parent=e)
    return f
def petale(w,t):tourne(w,t,1,25);ball(c('#f8b4cd'),lambda d:np.c_[d[:,0]*.62*(1+.3*d[:,2]),d[:,1]*.12+.28*d[:,0]**2+.2*d[:,2]**2,d[:,2]*.75-.1*np.exp(-(d[:,0]/.16)**2)*(d[:,2]>0)],parent=w,nu=60,nv=40)
def fleur(w,t):
    w.rotation_euler=(R(14),R(360/5*t),R(22*math.sin(tau*t)))
    for k in range(5):a=k*tau/5;ball(c('#fbc6da'),lambda d:np.c_[d[:,0]*.34,d[:,1]*.13,d[:,2]*.42],parent=w,loc=(.5*math.sin(a),0,.5*math.cos(a)),rot=(0,a,0),nu=40,nv=24);ball(c('#e86f9c'),lambda d:d*[.07,.06,.17],parent=w,loc=(.24*math.sin(a),-.13,.24*math.cos(a)),rot=(0,a,0),nu=16,nv=10)
    ball(c('#f6c23c'),lambda d:d*[.19,.15,.19],parent=w,loc=(0,-.13,0))
def bulle(w,t):
    m=bpy.data.materials.new('b');m.use_nodes=True;n=m.node_tree;I=n.nodes['Principled BSDF'].inputs;I['Base Color'].default_value=(*lin('#bfeaff'),1);I['Roughness'].default_value=.08
    f=n.nodes.new('ShaderNodeLayerWeight');f.inputs[0].default_value=.35;r=n.nodes.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=.1;r.inputs['To Max'].default_value=.95;n.links.new(f.outputs['Facing'],r.inputs['Value']);n.links.new(r.outputs[0],I['Alpha'])
    k=.05*math.sin(tau*t);ball(m,lambda d:d*[.86*(1+k),.86,.86*(1-k)],parent=w);ball(mat('#ffffff',.15,emit=.9),lambda d:d*[.2,.05,.13],parent=w,loc=(-.36,-.72,.4),rot=(0,R(-40),0));ball(mat('#ffffff',.15,emit=.9),lambda d:d*.06,parent=w,loc=(.36,-.74,-.36))
def flammeb(cols):
    def f(w,t):
        for i,(r,h,col) in enumerate(cols):
            P=[(.16*z*math.sin(tau*(t-z*.55)+i*.5),[0,-.27,-.5][i],-.9+z*h) for z in np.linspace(0,1,6)];tube(P,[r*.72,r,r*.92,r*.62,r*.3,.01],c(col),parent=w)
    return f
def eclair(w,t):
    tourne(w,0);w.rotation_euler=(0,R(6*math.sin(tau*t)),R(38*math.sin(tau*t)));plate([(.16,.98),(-.52,-.1),(-.06,-.1),(-.24,-.98),(.54,.2),(.06,.2),(.42,.98)],.07,.07,c('#ffd93a'),parent=w)
def nuage(w,t):
    k=math.sin(tau*t)
    for x,z,r in((-.5,-.1,.38),(.5,-.12,.36),(-.18,.14,.46),(.24,.1,.42),(0,-.2,.4)):ball(c('#7d86a8'),lambda d:d*[r*(1+.03*k),r*.8,r*(.92-.03*k)],parent=w,loc=(x,0,z))
    for s in(-1,1):ball(mat('#1c1424',.12,coat=.6),lambda d:d*[.06,.04,.08],parent=w,loc=(s*.17,-.44,-.02));tube([(s*.3,-.43,.16),(s*.1,-.47,.09)],.025,c('#3b4060'),parent=w,smooth=False)
def flocon(w,t):
    w.rotation_euler=(0,R(60*t),R(34*math.sin(tau*t)));m=c('#dff4ff')
    for k in range(6):
        a=k*tau/6;p=lambda r,o=0:(r*math.sin(a+o),0,r*math.cos(a+o));tube([(0,0,0),p(.9)],[.1,.08],m,parent=w,smooth=False);ball(m,lambda d:d*.1,parent=w,loc=p(.92),nu=20,nv=12)
        for o in(-.42,.42):tube([p(.5),p(.78,o)],[.075,.06],m,parent=w,smooth=False)
    ball(c('#9fd8f5'),lambda d:d*[.2,.14,.2],parent=w)
def cristal(w,t):
    tourne(w,t,1)
    for x,y,h,r,a in((0,0,1.75,.3,0),(.42,.08,1.05,.21,24),(-.4,.06,1.2,.22,-20),(.05,-.36,.8,.18,0),(.0,.38,.95,.19,4)):lathe([(0,0),(r*.75,0),(r,h*.62),(0,h)],c(['#bfe9fb','#8fd0f0'][int(h*10)%2]),n=6,parent=w,loc=(x,y,-.95),rot=(0,R(a),0),smooth=False)
def etoile(h,joue=False):
    def f(w,t):
        w.rotation_euler=(0,R(10*math.sin(tau*t)),tau*t);P=[]
        for i in range(10):a=i*math.pi/5;r=.92 if i%2==0 else .46;P.append((r*math.sin(a),r*math.cos(a),1))
        plate(P,.06,.12,c(h),parent=w)
    return f
def planete(w,t):
    w.rotation_euler=(R(-16),R(20),tau*t);b,q=np.array(lin('#9a6fe0')),np.array(lin('#f08ac8'))
    ball(mat(W,.7,attr=True),lambda d:d*.58,lambda p,d:b+(q-b)*(.5+.5*np.sin(d[:,2]*9+np.sin(np.arctan2(d[:,1],d[:,0])*2)*.8))[:,None],parent=w);torus(.88,.065,c('#ffd257'),parent=w,scale=(1,1,.5))
def note(h,double):
    def f(w,t):
        w.rotation_euler=(0,R(14*math.sin(tau*t)),R(40*math.sin(tau*t+1)));m=c(h)
        for x in((-.45,.42) if double else (-.2,)):ball(m,lambda d:np.c_[d[:,0]*.33,d[:,1]*.2,d[:,2]*.25],parent=w,loc=(x,0,-.62),rot=(0,R(-20),0));tube([(x+.27,0,-.58),(x+.27,0,.72)],.075,m,parent=w,smooth=False)
        if double:tube([(-.18,0,.72),(.69,0,.72)],[.13,.13],m,parent=w,smooth=False)
        else:tube([(.07,0,.74),(.3,0,.5),(.52,0,.2),(.44,0,-.08)],[.1,.14,.1,.02],m,parent=w)
    return f
def coeur(h):
    def f(w,t):
        b=1+.07*math.sin(tau*2*t);w.rotation_euler=(0,0,R(50*math.sin(tau*t)));w.scale=(b,b,b)
        def g(d):
            x,y,z=d.T;return np.c_[x*.9*(1-.28*np.maximum(-z,0)),y*.42,(z*.82+.42*np.abs(x)**1.15-.24)*1.0]
        ball(c(h),g,parent=w,nu=90,nv=60);ball(c('#ffe3ea'),lambda d:d*[.13,.05,.08],parent=w,loc=(-.42,-.36,.36),rot=(0,R(-35),0),nu=20,nv=12)
    return f
def bonbon(h,h2):
    def f(w,t):
        w.rotation_euler=(tau*t,R(24),0);b,q=np.array(lin(h)),np.array(lin(h2));ball(mat(W,.7,attr=True),lambda d:d*[.52,.46,.46],lambda p,d:b+(q-b)*ss(-.15,.15,np.sin(np.arctan2(d[:,1],d[:,2])*3+d[:,0]*3.5))[:,None],parent=w)
        for s in(-1,1):solid(lathe([(.06,0),(.2,.18),(.42,.42)],c(h),soft=True,rfun=lambda a:1+.12*math.cos(8*a),parent=w,loc=(s*.44,0,0),rot=(0,R(90*s),0)),.06)
    return f
def piece(w,t):
    w.rotation_euler=(0,0,tau*t);g=c('#f2b632')
    lathe([(.3,-.1),(.82,-.1),(.88,-.05),(.88,.05),(.82,.1),(.3,.1),(.3,-.1)],g,parent=w,rot=(R(90),0,0));
    for s in(-1,1):torus(.76,.06,c('#d9932a'),parent=w,rot=(R(90),0,0),loc=(0,s*.1,0));torus(.33,.05,c('#d9932a'),parent=w,rot=(R(90),0,0),loc=(0,s*.1,0))
def papillon(h,h2):
    def f(w,t):
        a=R(8+62*(.5+.5*math.cos(tau*2*t)));w.rotation_euler=(R(30),R(12),R(-24))
        ball(c('#4a3340'),lambda d:d*[.09,.09,.42],parent=w)
        for s in(-1,1):
            e=empty((0,0,0),(0,0,-s*a),(s,1,1),w);ball(c(h),lambda d:np.c_[d[:,0]*.4,d[:,1]*.06,d[:,2]*.44],parent=e,loc=(.46,0,.32),rot=(0,R(28),0));ball(c(h2),lambda d:np.c_[d[:,0]*.3,d[:,1]*.06,d[:,2]*.3],parent=e,loc=(.36,0,-.34),rot=(0,R(-24),0));ball(c('#fff3dc'),lambda d:d*[.14,.075,.15],parent=e,loc=(.52,-.02,.4));tube([(.03,-.05,.38),(.12,-.1,.62),(.24,-.1,.72)],[.03,.025,.045],c('#4a3340'),parent=e)
    return f
def soleil(w,t):
    w.rotation_euler=(0,tau/12*t*2,R(16*math.sin(tau*t)))
    for i in range(12):a=i*tau/12;L=.94 if i%2==0 else .78;tube([(.5*math.sin(a),.03,.5*math.cos(a)),(L*math.sin(a),.03,L*math.cos(a))],[.15,.02],c(['#f7a325','#ffc93a'][i%2]),parent=w,smooth=False)
    ball(c('#ffdc4f'),lambda d:d*[.55,.3,.55],parent=w)
def pousse(w,t):
    k=math.sin(tau*t);tube([(0,0,-1),(.04,0,-.5),(.08*k,0,.05)],[.1,.09,.06],c('#5fae35'),parent=w)
    for s in(-1,1):e=empty((.08*k,0,.0),(0,R(s*52+8*k),R(s*-16)),1,w);ball(c(['#86cf48','#6cc038'][s>0]),lambda d:np.c_[d[:,0]*.27*(1-.5*d[:,2]),d[:,1]*.09,d[:,2]*.46],parent=e,loc=(0,0,.44))
    ball(c('#9be05c'),lambda d:d*[.13,.1,.28],parent=w,loc=(.08*k,0,.28))
def champi(w,t):
    k=1+.03*math.sin(tau*t);tube([(0,0,-1),(0,0,.05)],[.24,.19],c('#fbeed6'),parent=w);ball(c('#e0483c'),lambda d:np.c_[d[:,0]*.68*k,d[:,1]*.62*k,np.maximum(d[:,2],-.12)*.66/k],parent=w,loc=(0,0,-.02))
    for x,z,r in((-.28,.32,.13),(.22,.42,.11),(.42,.14,.09),(-.05,.14,.08)):ball(c('#fff8ea'),lambda d:d*[r,.06,r],parent=w,loc=(x,-.62*math.sqrt(max(.05,1-(x/.68)**2-(z/.7)**2)),z-.02),nu=20,nv=12)
L=dict(feuille_v=feuille('#5cb83a','#3f8a2c'),feuille_c=feuille('#a8dc6c','#6fae3c'),feuille_o=feuille('#f0a02c','#c26a1c'),feuille_r=feuille('#e06a30','#a84420'),petale=petale,fleur=fleur,bulle=bulle,flamme=flammeb([(.44,1.85,'#e2502c'),(.3,1.4,'#f79a2c'),(.18,.95,'#ffe066')]),eclair=eclair,nuage=nuage,flocon=flocon,cristal=cristal,etoile_j=etoile('#ffd23f'),etoile_v=etoile('#b48aff'),etoile_b=etoile('#7fe3ff'),etoile_r=etoile('#ff7d6b'),planete=planete,note_1=note('#7b5fd0',0),note_2=note('#3fa7b8',1),coeur_r=coeur('#ec4468'),coeur_p=coeur('#ff9db8'),bonbon_r=bonbon('#ff6fa5','#fff0f4'),bonbon_b=bonbon('#4fc6c0','#f4fffb'),piece=piece,papillon_b=papillon('#5b9cf0','#9fd0ff'),papillon_o=papillon('#f59a3c','#ffd27a'),soleil=soleil,pousse=pousse,champi=champi)
def fait(k):
    import marionnette as M
    for i in range(N):
        reset();lib._g=np.random.default_rng(5);w=empty();L[k](w,i/N);s,cam=M.scene(24);s.render.use_persistent_data=False;s.render.resolution_x=s.render.resolution_y=T;cam.data.ortho_scale=2.3;cam.location=(0,-60*math.cos(M.PITCH),60*math.sin(M.PITCH));s.render.filepath=D+f'{k}_{i}.png';bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    os.makedirs(D,exist_ok=True)
    if 'range' not in AR:
        for k in AR or L:
            try:fait(k)
            except Exception:import traceback;print('ERREUR',k);traceback.print_exc()
    K=[k for k in L if os.path.exists(D+k+'_11.png')]
    if 'range' in AR:
        I=Image.new('RGBA',(N*T,len(K)*T))
        for j,k in enumerate(K):
            for i in range(N):I.paste(Image.open(D+f'{k}_{i}.png'),(i*T,j*T))
        o=ICI+'/../src/pate/eclats.webp';I.save(o,quality=84,method=6,alpha_quality=88);open(ICI+'/../src/js/01-eclats.js','w').write('// Petites pièces des décorations, écrites par art/eclats.py : une ligne de 12 images par nom, cases de '+str(T)+' points\nconst ECL='+json.dumps(dict(v=hashlib.sha1(open(o,'rb').read()).hexdigest()[:6],t=T,n=N,k={k:j for j,k in enumerate(K)}),separators=(',',':'))+';\n');print(len(K),os.path.getsize(o)//1024,'Ko',I.size)
