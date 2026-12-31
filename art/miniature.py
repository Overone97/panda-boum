# Le petit panda effrayé des miniatures. python art/miniature.py [essai]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));E='essai' in sys.argv;sys.argv=[sys.argv[0]]
import lib;from ouverture import *
reset();lib._g=np.random.default_rng(3);K_=clay('#33304a');q=empty((0,0,0),(0,0,R(8)),1)
cw,ck=np.array(lin(W)),np.array(lin(K))
def f(d):x,y,z=d.T;w=np.exp(-((z+.35)/.6)**2);return np.c_[x*.7*(.88+.2*w),y*.62*(.88+.2*w),z*.72]
def col(P,d):m=ss(.2,.24,P[:,2]+.12*np.abs(P[:,0]))[:,None];return cw*(1-m)+ck*m
ball(mat(W,.7,sss=.12,attr=True),f,col,nu=200,nv=160,parent=q,loc=(0,0,.95))
H,hit=face(q,2.12,dict(cheek=.17,eye=(.265,.33),iris='#7a4a1e',gaze=(-.05,.0),mouth='',tilt=-5,brow=(.64,.42)))
# Bouche grande ouverte, une goutte de sueur, les pattes sur les joues
p,_=hit(0,-.55);ball(clay('#5a1026'),lambda d:d*[.18,.07,.27],parent=H,loc=p+Vector((0,-.01,.02)))
for t in(-1,1):
    tube([(t*.55,-.1,1.35),(t*1.12,-.45,1.12),(t*.98,-.95,1.72)],[.24,.22,.2],K_,parent=q);ball(K_,lambda d:d*[.24,.2,.3],parent=q,loc=(t*.93,-.98,1.86),rot=(0,R(-t*14),0))
    tube([(t*.34,-.05,.6),(t*.4,-.12,.3),(t*.42,-.2,.14)],[.28,.27,.24],K_,parent=q);ball(K_,lambda d:d*[.27,.36,.2],parent=q,loc=(t*.42,-.3,.1))
T=empty((0,.02,.86),(R(-6),R(8),0),1.1,H);tube([(0,0,-.1),(.02,0,.16),(0,0,.34)],[.07,.055,.05],clay('#8fbf45'),parent=T);feuille(T,(0,0,.3),(R(-10),R(-52),0),.62,.2,'#86c14a');feuille(T,(0,0,.3),(R(-10),R(48),0),.74,.23,VERT)
for x,z,r in((-1.42,3.0,.15),(1.5,2.75,.12)):lathe([(0,0),(r*.75,r*.35),(r,r*1.0),(r*.6,r*2.0),(0,r*3.0)],mat('#8fd8ff',.2,coat=.6),parent=q,loc=(x,-.4,z),rot=(0,R(18 if x<0 else -18),0))
lib.RAW='/tmp/mini/';prend('panda',0,1.95,3.9,4.7,units=100,pitch=6,res=1.0 if E else 3.2,samples=14 if E else 40,ground=False)
