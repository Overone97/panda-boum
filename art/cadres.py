# Les cadres de profil, sculptés : un anneau carré et ses ornements. python art/cadres.py [noms] ou « range » -> src/pate/fr_*.webp
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));AR=sys.argv[1:];sys.argv=sys.argv[:1]
from panda import *
import lib
from PIL import Image
D='/home/user/cadres/';ICI=os.path.dirname(os.path.abspath(__file__));tau=2*math.pi
c=lambda h,g=1:clay(h,grain=g)
_A=np.linspace(0,tau,2881);_X,_Z=[np.sign(f(_A))*np.abs(f(_A))**.36 for f in(np.cos,np.sin)];_L=np.r_[0,np.cumsum(np.hypot(np.diff(_X),np.diff(_Z)))]
# Un point du bord : a avance régulièrement le long du carré arrondi
def bord(a,r=1.0):
    t=(a%tau)/tau*_L[-1];return r*float(np.interp(t,_L,_X)),r*float(np.interp(t,_L,_Z))
def anneau(w,h,e=.13,r=1.0,y=0,rad=None,N=72):
    P=[(bord(tau*i/N,r)[0],y,bord(tau*i/N,r)[1]) for i in range(N)];tube(P,[e*(rad(i/N) if rad else 1) for i in range(N)],c(h),cyclic=True,parent=w)
def tresse(w,h,h2,e=.075,tours=14,am=.07):
    for k,q in ((0,h),(math.pi,h2)):
        P=[]
        for i in range(tours*12):
            a=tau*i/(tours*12);x,z=bord(a,1+am*math.cos(tours*a+k));P.append((x,am*math.sin(tours*a+k)-.02,z))
        tube(P,[e]*len(P),c(q),cyclic=True,parent=w)
def feu(w,x,z,a,l,g=.3,h='#5cb83a',y=-.16):
    e=empty((x,y,z),(R(-14),a,0),1,w);ball(c(h),lambda d:np.c_[d[:,0]*g*.5*(1-.5*d[:,2]),d[:,1]*.07+.1*d[:,2]**2,d[:,2]*l*.5],parent=e,loc=(0,0,l*.5),nu=40,nv=24)
def flam(w,x,z,a,l,y=-.1):
    e=empty((x,y,z),(0,a,0),1,w)
    for i,(k,h) in enumerate(((1,'#e2502c'),(.68,'#f79a2c'),(.4,'#ffe066'))):tube([(.1*l*math.sin(t*4)*t,-.1*i,t*l*k) for t in np.linspace(0,1,6)],[v*l*k*.5 for v in(.34,.46,.42,.28,.13,.01)],c(h),parent=e)
def et(w,x,z,s,h,y=-.2,rot=0):
    P=[];
    for i in range(10):a=i*math.pi/5+rot;r=s*1.12 if i%2==0 else s*.47;P.append((r*math.sin(a),r*math.cos(a),1))
    plate([q[:2] for q in P],.05,.05,c(h),parent=w,loc=(x,y,z))
def perle(w,x,z,r,h,y=-.1):ball(c(h),lambda d:d*r,parent=w,loc=(x,y,z),nu=32,nv=18)
def fleur(w,x,z,s,h='#fbc6da',y=-.2):
    e=empty((x,y,z),(R(10),0,0),s,w)
    for k in range(5):a=k*tau/5;ball(c(h),lambda d:np.c_[d[:,0]*.36,d[:,1]*.13,d[:,2]*.44],parent=e,loc=(.5*math.sin(a),0,.5*math.cos(a)),rot=(0,a,0),nu=32,nv=20)
    ball(c('#f6c23c'),lambda d:d*[.22,.17,.22],parent=e,loc=(0,-.12,0),nu=24,nv=14)
def bambou(w):
    for s in(-1,1):
        for v in(0,1):
            e=empty((0,-.1*v,s*.98) if v else (s*.98,0,0),(0,R(90) if v else 0,0),1,w);tube([(0,0,-1.2),(0,0,1.2)],[.13,.13],c(['#6fae3c','#82c24a'][v]),parent=e,smooth=False)
            for z in(-.62,.0,.62):lathe([(.12,-.045),(.165,0),(.12,.045)],c('#a9d86a'),soft=True,parent=e,loc=(0,0,z))
    for x,z in((-.98,.98),(.98,.98),(-.98,-.98),(.98,-.98)):
        for d in(-.07,.07):torus(.19,.045,c('#c98a4a'),parent=w,loc=(x+d*.6,-.07,z+d),rot=(R(90),R(0),0))
    for a,l in((-50,.62),(-8,.5),(38,.56)):feu(w,-.9,1.04,R(a),l)
    for a,l in((130,.58),(172,.45)):feu(w,.94,-1.0,R(a),l,h='#86cf48')
def corail(w):
    anneau(w,'#ff8a72',.14,rad=lambda t:1+.18*math.sin(t*tau*9));r=np.random.default_rng(3)
    for x,z,a0 in((-.95,-.95,-135),(.95,.95,45),(.95,-.98,140)):
        for k in range(4):
            a=R(a0+(k-1.5)*30);l=.34+.16*r.random();X,Z=x+math.sin(a)*l,z+math.cos(a)*l;tube([(x,-.1,z),((x+X)/2+.03,-.16,(z+Z)/2),(X,-.16,Z)],[.085,.065,.06],c(['#e8503f','#ff7a62'][k%2]),parent=w);perle(w,X,Z,.085,'#ffc4ae',-.17)
    for i,(x,z) in enumerate(((-.5,1.02),(.3,-1.03),(-1.03,.2))):perle(w,x,z,.12,'#fff6ea',-.14)
    et(w,-.95,.95,.27,'#ffb03a',-.18,.3)
def glace(w):
    anneau(w,'#bfe6fa',.12)
    for i in range(26):
        a=tau*i/26;x,z=bord(a,1.0);h=.26+.2*abs(math.sin(i*2.7));e=empty((x,-.08,z),(0,math.atan2(x,z)+.25*math.sin(i*5),0),1,w);lathe([(0,-.05),(.085,-.05),(.1,h*.6),(0,h)],c(['#dff4ff','#8fd0f2','#aee0f8'][i%3]),n=6,parent=e,smooth=False)
    for x,z in((-.95,.95),(.95,-.95)):
        for k in range(6):a=k*tau/6;tube([(x,-.3,z),(x+.34*math.sin(a),-.3,z+.34*math.cos(a))],[.05,.04],c('#ffffff'),parent=w,smooth=False);perle(w,x+.34*math.sin(a),z+.34*math.cos(a),.06,'#ffffff',-.3)
def or_(w):
    tresse(w,'#f6bd35','#e09a22')
    for x,z in((-.96,-.96),(.96,-.96),(-.96,.96),(.96,.96)):lathe([(0,-.1),(.19,-.1),(.23,0),(.16,.1),(0,.12)],c('#ffd75e'),parent=w,loc=(x,-.14,z),rot=(R(90),0,0));perle(w,x,z,.1,'#d8382f',-.27)
    P=[(-.36,.0),(-.42,.44),(-.19,.22),(0,.54),(.19,.22),(.42,.44),(.36,.0)];plate(P,.07,.07,c('#ffcf4a'),parent=w,loc=(0,-.2,1.0))
    for x,z in((-.42,.46),(0,.56),(.42,.46)):perle(w,x,1+z,.075,'#fff0b0',-.2)
    perle(w,0,1.14,.085,'#3fae86',-.3)
def nebuleuse(w):
    b,q=np.array(lin('#5a3ad0')),np.array(lin('#ff7fc4'));N=72;P=[(bord(tau*i/N)[0],0,bord(tau*i/N)[1]) for i in range(N)]
    for k in range(3):tube([(p[0]*(1+.06*math.sin(i/N*tau*5+k*2.1)),.05*math.cos(i/N*tau*5+k*2.1),p[2]*(1+.06*math.sin(i/N*tau*5+k*2.1))) for i,p in enumerate(P)],[.085]*N,c(['#5a3ad0','#a24fe0','#ff7fc4'][k]),cyclic=True,parent=w)
    ball(c('#8a5fe0'),lambda d:d*.27,parent=w,loc=(.95,-.2,.95));torus(.42,.04,c('#ffd257'),parent=w,loc=(.95,-.2,.95),rot=(R(22),R(-22),0))
    for x,z,s,h in((-.97,.9,.25,'#ffd23f'),(-.62,1.07,.13,'#7fe3ff'),(-1.06,.5,.11,'#fff3c9'),(-.95,-.97,.19,'#7fe3ff'),(.55,-1.05,.13,'#ffd23f'),(1.05,-.4,.12,'#fff3c9')):et(w,x,z,s,h,-.2,x)
def saison(w):
    anneau(w,'#b8362c',.12)
    for i in range(30):
        a=tau*i/30;x,z=bord(a,.99);flam(w,x,z,math.atan2(x,z)+.35,.3+.12*abs(math.sin(i*1.9)),-.05)
    for s,a in((-1,-32),(0,0),(1,32)):
        e=empty((s*.12,-.24,.95),(0,R(a),0),1,w);ball(c('#ff9a3c'),lambda d:np.c_[d[:,0]*.13*(1-.3*d[:,2]),d[:,1]*.06,d[:,2]*.33],parent=e,loc=(0,0,.3));ball(c('#ffe08a'),lambda d:d*[.07,.05,.11],parent=e,loc=(0,-.05,.44));perle(e,0,.44,.045,'#3a7ad0',-.1)
def niv60(w):
    tresse(w,'#a8643a','#7a4424',.07,10,.06);H=['#f0a02c','#e06a30','#c8402c','#f6c23c']
    for i,(x,z,a,l) in enumerate(((-.95,.95,-45,.6),(-.95,.95,-5,.5),(-.95,.95,-90,.5),(.95,-.95,135,.6),(.95,-.95,95,.48),(.95,-.95,178,.5),(.98,.55,70,.42),(-.98,-.4,-110,.42),(.1,1.0,15,.4),(-.3,-1.0,195,.4))):feu(w,x,z,R(a),l,.36,H[i%4])
    for x,z in((-.86,.86),(.86,-.86),(.95,-.72)):ball(c('#8a5228'),lambda d:d*[.1,.1,.13],parent=w,loc=(x,-.3,z));ball(c('#c98a4a'),lambda d:np.c_[d[:,0]*.12,d[:,1]*.12,np.maximum(d[:,2],0)*.1],parent=w,loc=(x,-.3,z+.05))
def niv100(w):
    N=72
    for k,h in enumerate(('#8fe8c8','#7fb8f5','#b9a8ff')):tube([(bord(tau*i/N,.9+k*.11+.035*math.sin(i/N*tau*7+k))[0],-.05*k+.03,bord(tau*i/N,.9+k*.11+.035*math.sin(i/N*tau*7+k))[1]) for i in range(N)],[.075]*N,c(h),cyclic=True,parent=w)
    for i in range(7):a=R(-60+20*i);et(w,1.02*math.sin(a)*1.05,1.0+.16*math.cos(a*2),[.1,.13,.16,.22,.16,.13,.1][i],'#fffbe0' if i%2 else '#ffe48a',-.26)
    for x,z in((-.95,-.95),(.95,-.95)):perle(w,x,z,.19,'#e8fff6',-.1);perle(w,x*.82,z*1.06,.1,'#b9a8ff',-.18)
def niv160(w):
    anneau(w,'#3a2f7e',.14);anneau(w,'#6a5ac8',.05,.97,-.13)
    P=[];
    for i in range(15):a=R(38+i*284/14);P.append((.34*math.cos(a),0,.34*math.sin(a)))
    tube(P,[.02]+[.05+.08*math.sin(math.pi*i/13) for i in range(1,14)]+[.02],c('#ffe9a0'),parent=w,loc=(-.9,-.2,.93))
    for x,z,s in((.95,.95,.2),(.6,1.05,.11),(1.05,.55,.11),(-.95,-.95,.16),(.9,-.98,.13),(0,-1.04,.1),(-1.05,-.1,.1)):et(w,x,z,s,'#fff3c9',-.2,z)
def niv200(w):
    for i in range(36):
        a=tau*i/36;x,z=bord(a,.98);e=empty((x,0,z),(0,math.atan2(x,z),0),1,w);tube([(0,0,0),(0,0,.42 if i%2 else .3)],[.11,.012],c(['#f7901e','#ffbe2e'][i%2]),parent=e,smooth=False)
    anneau(w,'#ffd84a',.14,.98,-.06);anneau(w,'#fff0a8',.045,.94,-.19)
    for x,z in((-.94,-.94),(.94,-.94),(-.94,.94),(.94,.94)):perle(w,x,z,.17,'#ff8a2e',-.16)
def ailes(w):
    anneau(w,'#f0b02c',.12)
    for s in(-1,1):
        for i in range(6):
            a=s*R(62+i*15-20);l=.78-.08*i;e=empty((s*.96,-.06-.035*i,.5-i*.2),(0,a-s*R(10),0),1,w);ball(c(['#d0453a','#ee6a2c','#f79a2c'][i%3]),lambda d:np.c_[d[:,0]*.13*(1+.25*d[:,2]),d[:,1]*.06,d[:,2]*l*.5],parent=e,loc=(0,0,l*.45),nu=40,nv=24);ball(c('#ffe08a'),lambda d:np.c_[d[:,0]*.045,d[:,1]*.03,d[:,2]*l*.26],parent=e,loc=(0,-.06,l*.45),nu=24,nv=14)
    flam(w,0,.98,0,.5,-.18);flam(w,-.18,.98,-.35,.34,-.14);flam(w,.18,.98,.35,.34,-.14);perle(w,0,-1.0,.16,'#d0453a',-.14)
def ligtigre(w):
    anneau(w,'#f5a03c',.16)
    for i in range(20):
        a=tau*i/20+.08;x,z=bord(a,1.0);t=math.atan2(x,z);e=empty((x,0,z),(0,t,0),1,w);tube([(-.02,-.1,.15),(.02,-.175,0),(-.01,-.1,-.15)],[.012,.05,.012],c('#4a2a1a'),parent=e)
    for s in(-1,1):
        ball(c('#f5a03c'),lambda d:d*[.25,.16,.24],parent=w,loc=(s*.8,-.05,1.1));ball(c('#ffd9b0'),lambda d:d*[.13,.1,.13],parent=w,loc=(s*.8,-.19,1.1))
        for k in range(3):e=empty((s*.95+(k-1)*.15,-.2,-.92),(R(0),R(180+(k-1)*12),0),1,w);tube([(0,0,-.04),(0,-.03,.16),(.03,0,.36)],[.065,.055,.008],c('#fff4de'),parent=e)
def ligdragon(w):
    anneau(w,'#7a4fd0',.13)
    for i in range(40):
        a=tau*i/40;x,z=bord(a,1.0);e=empty((x,-.1,z),(R(24),math.atan2(-z,x),0),1,w);ball(c(['#9a6fe8','#b78cf5','#7a4fd0'][i%3]),lambda d:np.c_[d[:,0]*.14,d[:,1]*.05,d[:,2]*.13],parent=e,nu=28,nv=16)
    for s in(-1,1):tube([(s*.72,-.12,1.0),(s*.95,-.16,1.22),(s*1.2,-.1,1.26),(s*1.3,-.08,1.46)],[.13,.11,.075,.01],c('#ffe3a0'),parent=w);et(w,s*.98,-.98,.14,'#ffd23f',-.22)
    ball(c('#3fc8a0'),lambda d:d*.17,parent=w,loc=(0,-.2,1.02));torus(.2,.04,c('#ffd257'),parent=w,loc=(0,-.2,1.02),rot=(R(90),0,0))
L=dict(bambou=bambou,corail=corail,glace=glace,nebuleuse=nebuleuse,saison=saison,niv60=niv60,niv100=niv100,niv160=niv160,niv200=niv200,ailes=ailes,ligtigre=ligtigre,ligdragon=ligdragon);L['or']=or_
if __name__=='__main__':
    os.makedirs(D,exist_ok=True)
    if 'range' not in AR:
        import marionnette as M
        for k in AR or L:
            try:
                reset();lib._g=np.random.default_rng(5);w=empty();L[k](w);s,cam=M.scene(32);s.render.use_persistent_data=False;s.render.resolution_x=s.render.resolution_y=300;cam.data.ortho_scale=3.1;cam.rotation_euler=(math.pi/2-.1,0,0);cam.location=(0,-60*math.cos(.1),60*math.sin(.1));s.render.filepath=D+k+'.png';bpy.ops.render.render(write_still=True)
            except Exception:import traceback;print('ERREUR',k);traceback.print_exc()
    for k in L:
        if os.path.exists(D+k+'.png'):Image.open(D+k+'.png').save(ICI+f'/../src/pate/fr_{k}.webp',quality=86,method=6)
