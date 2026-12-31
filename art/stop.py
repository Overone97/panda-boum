# Le panda qui arrête le pouce (accroche du 2e Short). python art/stop.py dossier stop|stp étape(0..1) q
import sys,os,math;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));DO,QUOI,EX,QU=sys.argv[1:5];EX,QU=float(EX),float(QU);sys.argv=[sys.argv[0]]
import lib;from ouverture import *
reset();lib._g=np.random.default_rng(3);K_=clay('#33304a');q=empty((0,0,0),(0,0,R(0)),1);STP=QUOI=='stp'
cw,ck=np.array(lin(W)),np.array(lin(K))
def f(d):x,y,z=d.T;w=np.exp(-((z+.35)/.6)**2);return np.c_[x*.7*(.88+.2*w),y*.62*(.88+.2*w),z*.72]
def col(P,d):m=ss(.2,.24,P[:,2]+.12*np.abs(P[:,0]))[:,None];return cw*(1-m)+ck*m
ball(mat(W,.7,sss=.12,attr=True),f,col,nu=200,nv=160,parent=q,loc=(0,0,.95))
H,hit=face(q,2.12,dict(cheek=.17,eye=(.275,.345) if STP else (.25,.31),iris='#7a4a1e',gaze=(0,.12) if STP else (0,.0),mouth='',tilt=9*EX if STP else -4,brow=(.6,.42)))
p,_=hit(0,-.55)
if STP:tube([(p.x-.12,p.y-.02,p.z-.03),(p.x,p.y-.04,p.z+.04),(p.x+.12,p.y-.02,p.z-.03)],[.035]*3,clay('#5a1026'),parent=H)
else:ball(clay('#5a1026'),lambda d:d*[.25,.07,.2],parent=H,loc=p+Vector((0,-.01,.02)));ball(clay('#e8647c'),lambda d:d*[.15,.05,.08],parent=H,loc=p+Vector((0,-.05,-.09)))
def patte(P,r,rot=(0,0,0),pads=1):
    e=empty(P,rot,r,q);ball(K_,lambda d:np.c_[d[:,0],d[:,1]*.62,d[:,2]*.98],parent=e)
    for a in(-58,-20,20,58):
        t=R(a);ball(K_,lambda d:d*[.34,.4,.36],parent=e,loc=(math.sin(t)*.86,-.04,math.cos(t)*.86))
        if pads:ball(clay('#f29aa6'),lambda d:d*[.19,.1,.21],parent=e,loc=(math.sin(t)*.88,-.41,math.cos(t)*.88))
    if pads:ball(clay('#f29aa6'),lambda d:np.c_[d[:,0]*.5*(1-.18*d[:,2]),d[:,1]*.14,d[:,2]*.38],parent=e,loc=(0,-.56,-.16))
if STP:
    for t in(-1,1):tube([(t*.55,-.1,1.35),(t*.8,-.6,.95),(t*.2,-1.02,1.18)],[.24,.22,.2],K_,parent=q);ball(K_,lambda d:d*[.2,.24,.33],parent=q,loc=(t*.17,-1.1,1.34),rot=(R(-8),R(-t*16),0))
else:
    Z=EX;P=(.6+.42*Z,-1.0-1.95*Z,1.2+.3*Z);tube([(.5,-.1,1.35),(.8-.1*Z,-.5-.3*Z,1.2+.2*Z),(P[0]+.02,P[1]+.25,P[2]-.1)],[.24,.24,.27],K_,parent=q);patte(P,.5,(R(-4),0,R(4)))
    tube([(-.55,-.1,1.35),(-1.02,-.3,1.0),(-.98,-.6,.72)],[.24,.22,.2],K_,parent=q);ball(K_,lambda d:d*.27,parent=q,loc=(-.96,-.66,.68))
for t in(-1,1):tube([(t*.34,-.05,.6),(t*.4,-.12,.3),(t*.42,-.2,.14)],[.28,.27,.24],K_,parent=q);ball(K_,lambda d:d*[.27,.36,.2],parent=q,loc=(t*.42,-.3,.1))
T=empty((0,.02,.86),(R(-6),R(8),0),1.1,H);tube([(0,0,-.1),(.02,0,.16),(0,0,.34)],[.07,.055,.05],clay('#8fbf45'),parent=T);feuille(T,(0,0,.3),(R(-10),R(-52),0),.62,.2,'#86c14a');feuille(T,(0,0,.3),(R(-10),R(48),0),.74,.23,VERT)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=int(14 if QU<.5 else 20);s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.render.film_transparent=True
s.render.resolution_x=int(1300*QU);s.render.resolution_y=int(1500*QU);s.view_settings.view_transform='Standard';s.view_settings.look='None'
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;B=w.node_tree.nodes['Background'];B.inputs[0].default_value=(*lin('#cfd6e6'),1);B.inputs[1].default_value=.7
c=bpy.data.cameras.new('c');c.lens=30;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);o.location=(.1,-6.1,2.25);o.rotation_euler=(Vector((.1,0,1.85))-o.location).to_track_quat('-Z','Y').to_euler();s.camera=o
l=bpy.data.lights.new('s','SUN');l.energy=2.6;l.angle=R(14);l.color=lin('#ffe9c9');u=bpy.data.objects.new('s',l);s.collection.objects.link(u);u.rotation_euler=Vector((.36,.6,-.7)).to_track_quat('-Z','Y').to_euler()
area((5,2,4),(0,0,1.5),3,900,'#ffb45a');area((-5,2,3),(0,0,1.5),3,700,'#a58cff')
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=f'{DO}/{QUOI}{round(EX*100):03d}.png';bpy.ops.render.render(write_still=True)
