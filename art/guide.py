# Pousse, le mini panda guide : cinq petites scènes de douze images. python guide.py [marche,parle,montre,joie,salut] [essai]
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import lib;from panda import *
NF=12;VERT='#6fae3c';VERTF='#4a8230'
def feuille(par,loc,rot,l,w,c):
    n,m=14,7;V=[]
    for j in range(m):
        v=j/(m-1)*2-1
        for i in range(n):
            t=i/(n-1);k=math.sin(math.pi*min(1,t*.94+.03))**.75;V.append((v*w*k,-.10*(1-v*v)*k*w*3,t*l+0*v))
    F=grid(n,m,False);o=mesh(V,F,clay(c),parent=par,loc=loc,rot=rot);solid(o,.07,.03);tube([(0,-.03*w-.1*w*3*0,.05),(0,-.3*w-.05,l*.5),(0,-.04,l*.92)],[.035,.03,.01],clay(VERTF),parent=par,loc=loc,rot=rot);return o
def bras(par,a,b,c,r=.17):
    m=mat(K,.6,sheen=.4);tube([a,b,c],[r*1.1,r*1.05,r*.95],m,parent=par);ball(m,lambda d:d*r*1.14,loc=c,parent=par);ball(m,lambda d:d*r*1.12,loc=a,parent=par)
def baguette(par,a,d,l=1.25):
    A=Vector(a);D=Vector(d).normalized();tube([A-D*.25,A+D*l],[.045,.035],clay('#e0a254'),smooth=False,parent=par);ball(clay('#d8392f'),lambda q:q*.115,loc=A+D*(l+.03),parent=par)
def pousse(sc,i):
    lib._g=np.random.default_rng(3);reset();p=i/NF;s=lambda f=0,k=1:math.sin(2*math.pi*(k*p+f))
    yaw=dict(marche=50,parle=24,montre=30,joie=14,salut=12)[sc];hop=0;lean=0;tilt=0;sq=1
    o=dict(cheek=.16,eye=(.235,.28),iris='#7a4a1e',gaze=(.1,.05),mouth='smile')
    if sc=='marche':hop=.10*abs(s(0,1));lean=4;tilt=4*s(.1)
    if sc=='parle':sq=1+.018*s(0,2);tilt=5*s(.05);o['mouth']='open' if i in(1,2,4,5,8,9) else 'smile'
    if sc=='montre':tilt=-5+2*s(.1);sq=1+.014*s(0,2);o['gaze']=(.3,.12);o['mouth']='open' if i in(2,3,4,8,9) else 'smile'
    if sc=='joie':h=p*2%1;hop=1.0*4*h*(1-h)*.55;sq=1+.10*math.cos(2*math.pi*h)*-1*(1 if hop<.25 else 0);o['mouth']='open';o['eye']=(.235,.28)
    if sc=='salut':tilt=5*s(.0);sq=1+.014*s(0,2);o['mouth']='open' if i<8 else 'smile'
    if (sc,i) in(('parle',7),('montre',6),('salut',10)):o['lid']=(-.98,0)
    o['tilt']=tilt
    root=empty((0,0,hop),(R(lean),0,R(-yaw)),(1/math.sqrt(sq),1/math.sqrt(sq),sq));b=empty((0,0,0),(0,0,0),.82,root)
    # corps
    cw,ck=np.array(lin(W)),np.array(lin(K))
    def f(d):x,y,z=d.T;w=np.exp(-((z+.35)/.6)**2);return np.c_[x*.7*(.9+.2*w),y*.62*(.9+.2*w),z*.7]
    def col(q,d):m=ss(.2,.24,q[:,2]+.12*np.abs(q[:,0]))[:,None];return cw*(1-m)+ck*m
    ball(mat(W,.7,sheen=.35,sss=.12,attr=True),f,col,nu=160,nv=120,parent=b,loc=(0,0,.82))
    for q in(-1,1):
        y=z=0
        if sc=='marche':
            a=(p+(0 if q<0 else .5))%1;y,z=(-.3+1.2*a,0) if a<.5 else (.3*math.cos(math.pi*(a-.5)*2),.34*math.sin(math.pi*(a-.5)*2))
            y=-y if a<.5 else -y;y=-y
        ball(mat(K,.6,sheen=.4),lambda d:np.c_[d[:,0]*.29,d[:,1]*.37,np.maximum(d[:,2]*.26,-.16)],parent=b,loc=(q*.33,-.14+y,.16+z-(hop*.6 if sc=='marche' else 0)))
    # Foulard de feuilles et sacoche
    for k in range(9):
        t=2*math.pi*k/9+.2;feuille(b,(.42*math.sin(t),-.38*math.cos(t),1.42),(R(148),0,t),.62,.24,VERT if k%2 else '#86c14a')
    ball(clay('#d8392f'),lambda d:d*.12,parent=b,loc=(0,-.62,1.28))
    e=empty((.62,-.1,.72),(0,R(6),R(70)),1,b);box(.5,.2,.4,.08,clay('#a8642a'),parent=e);box(.54,.08,.2,.04,clay('#8a4f20'),parent=e,loc=(0,-.1,.12));ball(clay('#ffbf2e'),lambda d:d*.06,parent=e,loc=(0,-.16,.03));tube([(-.18,.0,.2),(-.1,.02,.52)],[.075,.075],clay('#f3e3bd'),smooth=False,parent=e)
    # Tête, et la pousse de bambou qui se balance
    H,hit=face(root,1.98,o);H.scale=(.98,)*3
    sw=(10*s(.35) if sc!='joie' else 16*math.cos(2*math.pi*(p*2%1)));T=empty((0,.02,.86),(R(-6),R(sw*.5),0),1,H);tube([(0,0,-.1),(.02,0,.16),(0,0,.34)],[.07,.055,.05],clay('#8fbf45'),parent=T);u=empty((0,0,.3),(0,R(sw*.6),0),1,T)
    feuille(u,(0,0,0),(R(-10),R(-52),0),.62,.2,'#86c14a');feuille(u,(0,0,0),(R(-10),R(48),0),.74,.23,VERT)
    # Bras. x>0 : côté gauche de l'écran une fois tourné
    L=(-.5,-.12,1.2);D=(.5,-.12,1.2)
    if sc=='marche':a=.32*s(0);bras(root,(-.46,-.05,1.02),(-.66,-.12+a*.5,.82),(-.62,-.24+a,.62));bras(root,(.46,-.05,1.02),(.66,-.12-a*.5,.84),(.64,-.36-a*.4,.72));baguette(root,(.64,-.38-a*.4,.72),(.05,.35,1),1.1)
    if sc=='parle':a=s(0);bras(root,(-.46,-.05,1.02),(-.78,-.3,.86),(-.86,-.56,1.02+.12*s(.2)));bras(root,(.46,-.05,1.02),(.8,-.3,.92),(.92,-.52,1.16+.1*a));baguette(root,(.92,-.54,1.16+.1*a),(.42+.16*a,-.1,1))
    if sc=='montre':a=.5+.5*s(0);bras(root,(-.46,-.05,1.02),(-.7,-.2,.8),(-.56,-.52,.72));bras(root,(.46,-.05,1.02),(.86,-.24,1.06),(1.14+.1*a,-.34,1.24+.04*a));baguette(root,(1.14+.1*a,-.35,1.24+.04*a),(1,-.12,.62+.1*a),1.2)
    if sc=='joie':
        for q in(-1,1):bras(root,(q*.46,-.05,1.02),(q*.98,-.2,1.2),(q*1.2,-.26,1.62+.12*s(0,2)))
    if sc=='salut':bras(root,(.46,-.05,1.02),(.7,-.2,.84),(.64,-.44,.7));w=.26*s(0,2);bras(root,(-.46,-.05,1.02),(-1.0,-.24,1.18),(-1.24-w*.5,-.3,1.66-abs(w)*.2))
if __name__=='__main__':
    A=sys.argv[1:];es='essai' in A;L=[a for a in A if a!='essai'];L=L[0].split(',') if L else ['marche','parle','montre','joie','salut']
    for sc in L:
        for i in((0,3,6) if es else range(NF)):
            pousse(sc,i);prend(f'guide_{sc}_{i}',0,1.95,4.3,4.6,units=40,pitch=10,res=1.0 if es else 2.3,samples=16 if es else 36,ground=False)
