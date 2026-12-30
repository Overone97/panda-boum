# Les cinq décors du château, au même cadre que lui (autres.py, castle). python decors.py [noms] [essai]
from guide import *
from monde import lanterne
def c(h,g=1):return clay(h,grain=g)
def cerisiers():
    g=np.random.default_rng(5)
    for s in(-1,1):
        w=empty((s*1.86,-.55,0),(0,0,0),1);B=c('#7a4a30');tube([(0,0,0),(s*.05,0,.5),(-s*.04,0,1.0),(0,0,1.35)],[.17,.12,.11,.08],B,parent=w);tube([(0,0,.75),(s*.24,-.05,1.15)],[.075,.05],B,parent=w);tube([(0,0,.8),(-s*.22,-.05,1.2)],[.07,.05],B,parent=w)
        for x,z,r,h in((-.22,1.28,.3,'#ee8fb6'),(.24,1.22,.3,'#f3a4c4'),(0,1.62,.36,'#f9bcd3'),(-.02,1.28,.32,'#f5add0')):ball(c(h),lambda d:d*[r,r*.9,r*.9],parent=w,loc=(x,g.uniform(-.1,.05),z))
        for i in range(15):
            a=g.uniform(0,6.3);q=g.uniform(.1,.46);x,z=q*math.cos(a),1.4+q*1.1*math.sin(a);e=empty((x,-.36+.25*q,z),(R(g.uniform(-20,20)),0,0),.8,w)
            for k in range(5):t=k*1.257;ball(c('#fff0f5'),lambda d:d*[.052,.03,.036],parent=e,loc=(.055*math.cos(t),0,.055*math.sin(t)),rot=(0,-t,0),nu=12,nv=8)
            ball(c('#f2b632'),lambda d:d*.03,parent=e,loc=(0,-.02,0),nu=10,nv=6)
        for i in range(9):ball(c('#f9bcd3'),lambda d:d*[.06,.045,.015],loc=(s*1.8+g.uniform(-.42,.42),-.8+g.uniform(-.25,.2),.02),nu=12,nv=8)
def fil(A,B,f,n=9):A,B=Vector(A),Vector(B);return [A.lerp(B,t)+Vector((0,0,-f*4*t*(1-t))) for t in np.linspace(0,1,n)]
def fanions():
    for s in(-1,1):
        P=fil((0,-.95,2.62),(s*1.9,-.95,2.32),.42,25);tube(P[::3],.03,c('#7a4a30'))
        for i,h in enumerate(('#e0483c','#f5bf35','#3f8fd0','#6fb83c','#e0483c')):
            p=P[3+i*5-1];q=P[4+i*5];a=math.atan((q.z-p.z)/(q.x-p.x));plate([(-.15,.02),(.15,.02),(0,-.4)],.015,.03,c(h),loc=(p.x,p.y-.03,p.z),rot=(0,-a,0));ball(c('#fbf0d8'),lambda d:d*[.05,.03,.05],loc=(p.x,p.y-.1,p.z-.13),nu=14,nv=8)
def lanternes():
    for s in(-1,1):
        P=fil((s*.62,-.9,2.35),(s*1.95,-.9,2.2),.3,13);tube(P[::3],.03,c('#7a4a30'))
        for i,k in((3,.72),(7,.8),(11,.72)):p=P[i];lanterne((p.x,p.y-.05,p.z-.4),k)
        tube([(s*2.0,-.95,0),(s*2.0,-.95,1.12),(s*1.72,-1.0,1.2)],[.075,.06,.05],c('#7a4a30'));lanterne((s*1.7,-1.05,.72),1.05)
def lucioles():
    n=28;tube([(1.45-math.cos(t)*.42,.2,3.35+math.sin(t)*.46) for t in np.linspace(-2.15,2.15,n)],[.02+.2*math.cos(t/2.15*1.5) for t in np.linspace(-2.15,2.15,n)],c('#f8d873'))
    for x,z,r in((1.72,3.42,.15),(2.02,2.95,.1),(-1.75,3.3,.12),(-.7,3.75,.09)):P=[((r if i%2==0 else r*.48)*math.sin(math.pi*i/5),(r if i%2==0 else r*.48)*math.cos(math.pi*i/5)) for i in range(10)];plate(P,.02,.03,c('#fff0b8'),loc=(x,.1,z))
    for x,z in((-2.0,2.55),(-1.9,1.55),(-1.55,.75),(-.75,.5),(.7,.42),(1.6,.62),(1.98,1.35),(2.0,2.2),(-.62,1.55),(.75,1.9)):
        e=empty((x,-1.0,z),(0,R(20*math.sin(x*9)),0));ball(mat('#ffe75a',.5,emit=1.6),lambda d:d*[.12,.12,.14],parent=e,loc=(0,0,-.04),nu=24,nv=14);ball(c('#5a3a28'),lambda d:d*.055,parent=e,loc=(0,-.02,.12),nu=18,nv=10)
        for q in(-1,1):ball(c('#eaf6ff'),lambda d:d*[.08,.02,.04],parent=e,loc=(q*.1,.03,.1),rot=(0,R(-q*30),0),nu=18,nv=10)
def statues():
    P_,F,N='#b9b2c6','#9d95ad','#6d6580'
    for s in(-1,1):
        w=empty((s*1.9,-.85,0),(0,0,R(-s*8)),1.0);box(.72,.6,.2,.05,c(F),parent=w,loc=(0,0,.1));box(.6,.5,.14,.04,c(P_),parent=w,loc=(0,0,.26))
        ball(c(P_),lambda d:d*[.27,.24,.27],parent=w,loc=(0,0,.54));ball(c(P_),lambda d:d*[.35,.3,.28],parent=w,loc=(0,-.04,.98))
        for q in(-1,1):
            ball(c(F),lambda d:d*[.115,.07,.115],parent=w,loc=(q*.26,0,1.22));ball(c(N),lambda d:d*[.085,.04,.1],parent=w,loc=(q*.14,-.31,1.0),rot=(0,R(q*24),0),nu=30,nv=16);ball(c('#f4f0ff'),lambda d:d*[.032,.02,.035],parent=w,loc=(q*.13,-.355,1.02),nu=12,nv=8)
            ball(c(F),lambda d:d*[.1,.13,.08],parent=w,loc=(q*.15,-.2,.36));tube([(q*.24,-.05,.66),(q*.24,-.22,.52),(q*.06,-.28,.5)],[.08,.08,.07],c(F),parent=w)
        ball(c(N),lambda d:d*[.045,.03,.03],parent=w,loc=(0,-.345,.93),nu=14,nv=8);torus(.24,.055,c('#d8323c'),parent=w,loc=(0,-.02,.76),scale=(1,.9,1));ball(c('#f2b632'),lambda d:d*.07,parent=w,loc=(0,-.27,.7),nu=20,nv=12);ball(c('#6fae3c'),lambda d:d*[.12,.1,.035],parent=w,loc=(s*.3,-.25,.22),nu=20,nv=10)
if __name__=='__main__':
    A=sys.argv[1:];es='essai' in A;A=[a for a in A if a!='essai']
    for k in (A[0].split(',') if A else ['cerisiers','fanions','lanternes','lucioles','statues']):
        try:lib._g=np.random.default_rng(7);reset();globals()[k]();prend('dc_'+k,0,1.75,4.8,units=78,pitch=20,res=.8 if es else 1.6,samples=10 if es else 48,ground=k in('cerisiers','statues','lanternes'))
        except Exception:import traceback;print('ERREUR',k);traceback.print_exc()
