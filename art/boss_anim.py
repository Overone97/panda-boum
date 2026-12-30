# Les boss en mouvement : le modèle est sculpté une fois, puis plié doucement pour chacune des douze images de sa boucle.
# python boss_anim.py [sanglier,singe,...,gyin,gyang,dg0..dg5] [eveil] [essai]   donne b_<nom>[_n]_0..11 et dg_<forme>_0..11 ; avec « attaque » : dg_<forme>a_0..11
from boss import *
import lib,boss,boss2,json
from boss2 import NEUFS,nuit
import mondes3,monde
NF=12;P=0
def S(f=0,k=1):return math.sin(2*math.pi*(k*P+f))
def pas(f,L,h):
    """Un pied : posé il recule un peu, levé il revient devant."""
    p=(P+f)%1;return (-L+4*L*p,0) if p<.5 else (L*math.cos(math.pi*(p-.5)*2),h*math.sin(math.pi*(p-.5)*2))
def cuit(root):
    """Fige tous les objets en maillages simples ; rend aussi leurs points dans le repère du monstre."""
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();I=root.matrix_world.inverted();L=[]
    for o in list(root.children_recursive):
        if o.type not in('MESH','CURVE'):continue
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg);n=len(me.vertices)
        if not n:continue
        v=np.empty(n*3,'f');me.vertices.foreach_get('co',v);M=np.array(I@o.matrix_world);q=bpy.data.objects.new('c%03d'%len(L),me);bpy.context.scene.collection.objects.link(q);q.matrix_world=o.matrix_world.copy()
        L.append((q,(v.reshape(-1,3)@M[:3,:3].T+M[:3,3]).astype('d'),np.linalg.inv(M)));bpy.data.objects.remove(o)
    return L
class Pli:
    """Déplacements ajoutés à la pose de repos. Les zones sont choisies sur la pose de repos, avec des bords doux."""
    def __init__(s,p):s.p=p;s.x,s.y,s.z=p.T;s.d=np.zeros_like(p)
    def va(s,w,x=0,y=0,z=0):s.d+=np.stack([w*x,w*y,w*z],1)
    def tourne(s,w,piv,ax=0,ay=0,az=0):M=np.array(Euler((R(ax),R(ay),R(az))).to_matrix());q=s.p-np.array(piv);s.d+=(q@M.T-q)*w[:,None]
def corps(o,h0,h1,z,roll=2.5):w=ss(h0,h1,o.z);o.va(w,z=z*S(.12,2));o.tourne(w,(0,0,h0),ay=roll*S(0))
def sanglier(o):
    x,y,z=o.x,o.y,o.z
    for s in(-1,1):
        c=ss(.12,.4,s*x)*ss(1.35,.55,z);f=0 if s<0 else .5
        dy,dz=pas(f,.24,.5);o.va(c*ss(.4,0,y)*ss(-1.75,-1.35,y),y=dy,z=dz);dy,dz=pas(f+.5,.24,.45);o.va(c*ss(.5,.9,y),y=dy,z=dz)
    corps(o,.4,1.4,.1);t=ss(-.8,-1.6,y);o.tourne(t,(0,-.9,1.8),ax=8*S(.3,2),ay=5*S(.1));o.va(ss(2.5,3.9,z),x=.3*S(.8),y=.1*S(.3,2))
def singe(o):
    x,y,z=o.x,o.y,o.z;a=abs(x)
    for s in(-1,1):
        f=0 if s<0 else .5;m=(s*x>0);dy,dz=pas(f,.36,.7);o.va(m*ss(1.0,1.3,a)*ss(2.7,1.3,z)*ss(.5,.1,y),y=dy,z=dz);dy,dz=pas(f+.5,.2,.4);o.va(m*ss(.12,.35,a)*ss(1.2,1.0,a)*ss(1.3,.6,z)*ss(.7,.4,y),y=dy,z=dz)
    corps(o,.7,1.9,.12,3.5);t=ss(2.9,3.3,z)*ss(.35,.1,y)*ss(1.25,.95,a);o.tourne(t,(0,-.4,3.1),ax=6*S(.3,2),az=10*S(.1),ay=5*S(0))
    b=ss(.55,.9,y)*ss(1.8,2.4,z)*ss(-.4,.1,x);o.va(b,z=.13*S(.35,2),x=.08*S(.1));q=np.maximum(ss(.7,1.2,y)*ss(-.3,-2,x),ss(2.9,3.5,z)*ss(-1.65,-2,x));o.va(q,x=.34*S(.85),z=.16*S(.1,2))
def tetehaute(o,h,l):return ss(h,h+.5,o.z)*ss(.15,-.25,o.y)*np.where(o.z<h+1.1,ss(l+.25,l,abs(o.x)),1)
def yeti(o):
    x,y,z=o.x,o.y,o.z;a=abs(x)
    for s in(-1,1):
        f=0 if s<0 else .5;m=(s*x>0);dy,dz=pas(f,.42,.75);o.va(m*ss(1.3,1.7,a)*ss(3.1,1.7,z),y=dy,z=dz);dy,dz=pas(f+.5,.24,.42);o.va(m*ss(.15,.5,a)*ss(1.6,1.35,a)*ss(1.7,.8,z),y=dy,z=dz)
    corps(o,.9,2.2,.13,3.5);o.tourne(tetehaute(o,3.2,1.1),(0,-.4,3.3),ax=5*S(.3,2),az=8*S(.1))
def lion(o):
    x,y,z=o.x,o.y,o.z;a=abs(x)
    for s in(-1,1):dy,dz=pas(0 if s<0 else .5,.2,.8);o.va((s*x>0)*ss(.25,.5,a)*ss(-.35,-.8,y)*ss(2.8,1.3,z),y=dy,z=dz)
    corps(o,.8,2.6,.07,2);o.tourne(ss(2.9,3.6,z)*ss(1.0,.6,y),(0,-.3,3.3),ax=5*S(.3,2),az=9*S(.1),ay=4*S(0))
    r=np.hypot(x,z-4.1);h=ss(.85,1.05,y)*ss(1.85,2.1,r)*ss(2.6,3.1,z);o.tourne(h,(0,1.2,4.1),ay=9*S(.15));o.va(h,z=.12*S(.4,1))
def lave(o):
    x,y,z=o.x,o.y,o.z;a=abs(x)
    for s in(-1,1):
        f=0 if s<0 else .5;m=(s*x>0);dy,dz=pas(f,.4,.85);o.va(m*ss(1.5,2.0,a)*ss(3.4,2.1,z),y=dy,z=dz);dy,dz=pas(f+.5,.22,.4);o.va(m*ss(.25,.6,a)*ss(1.8,1.5,a)*ss(1.7,.8,z)*ss(-1.7,-1.3,y),y=dy,z=dz)
    corps(o,.9,2.4,.12,3);o.tourne(tetehaute(o,3.8,1.2),(0,-.4,3.9),ax=5*S(.3,2),az=8*S(.1));fl=ss(4.9,6.3,z)*ss(-1.0,-.7,y);o.va(fl,x=.22*np.sin(4*math.pi*P+z*2.6),z=.12*S(.2,2))
def crapaud(o):
    x,y,z=o.x,o.y,o.z;q=S(0);o.d+=np.stack([x*-.035*q,(y-.3)*-.035*q,z*.065*q],1)
    d=np.stack([x,y+.95,z-1.2],1);g=np.exp(-(np.linalg.norm(d,axis=1)/1.25)**4)*ss(-.6,-1.1,y);o.d+=d*(g*.2*(.5-.5*S(.1)))[:,None]
    for s in(-1,1):dz=max(0,S(0 if s<0 else .5));o.va((s*x>0)*ss(1.05,1.45,abs(x))*ss(-.7,-1.1,y)*ss(1.4,.6,z),z=.55*dz,y=-.12*dz)
    o.va(ss(-2.05,-2.45,y)*ss(2.1,1.5,z)*ss(-.2,.2,x),x=.2*S(.1,2),y=-.12*S(.3,2),z=.08*S(.2,2));o.va(ss(2.7,4.4,z)*ss(-.3,.3,y),x=.3*S(.8),z=.1*S(.2,2));o.va(ss(2.7,3.0,z)*ss(-.3,-.6,y),z=.07*S(.35,2))
def kraken(o):
    x,y,z=o.x,o.y,o.z;r=np.hypot(x,y-.3);a=np.arctan2(y-.3,x);w=ss(1.5,3.3,r);t=np.sin(2*math.pi*P-r*1.2+a*2)
    o.va(w,x=.32*np.sin(2*math.pi*P-z*.9+a),z=np.where(z<1,.42*(.5+.5*t),.34*t)+0)
    c=ss(1.9,1.5,r);h=ss(2.6,5.5,z)*c;o.va(h,x=.34*S(.1),y=.12*S(.35));o.va(ss(1.4,2.4,z)*c,z=.14*S(.2));k=ss(3.4,4.6,z)*c*.07*S(.7);o.d+=np.stack([x*k,(y-.8)*k,0*z],1)
def phenix(o):
    x,y,z=o.x,o.y,o.z;a=abs(x);v=ss(.7,1.7,a)*ss(2.5,3.2,z)*ss(1.0,.5,y)
    for s in(-1,1):o.tourne((s*x>0)*v,(s*.9,0,3.8),ay=-s*(17*S(0)-3));o.tourne((s*x>0)*v*ss(1.8,3.4,a),(s*1.8,0,4.2),ay=-s*11*S(-.14))
    o.va(ss(.9,2.0,z),z=.2*S(.55));t=ss(1.0,2.2,y);o.va(t,x=.28*S(.2),z=.2*np.sin(2*math.pi*P+x*1.1))
    o.tourne(ss(4.6,5.2,z)*ss(1.9,1.4,a)*ss(.2,-.05,y),(0,-.4,4.7),ax=6*S(.4),az=8*S(.1));f=ss(1.4,.6,z)*ss(.5,.6,z);o.va(f,z=.1*S(.55))
def dragon(o):
    x,y,z=o.x,o.y,o.z;w=ss(.7,2.4,z);u=2*math.pi*P+z*1.05;o.va(w,x=.3*np.sin(u),y=.16*np.cos(u));o.va(ss(.35,.7,z)*(1-w),x=.12*np.sin(2*math.pi*P+y*1.6),z=.06*S(.2))
    h=ss(4.9,5.7,z);o.tourne(h,(0,-.3,5.1),ax=6*S(.3),az=10*S(.1),ay=4*S(.4));o.va(ss(-2.2,-2.6,y)*ss(5,5.4,z)*ss(.6,2.6,abs(x)),z=.3*np.sin(4*math.pi*P-abs(x)*1.8))
    o.va(ss(-.8,-1.4,x)*ss(-.7,-1.3,y)*ss(2.6,3.1,z)*ss(5.0,4.4,z),z=.3*S(.4),y=-.15*S(.2));o.va(ss(1.3,1.8,x)*ss(-.9,-1.5,y)*ss(.4,.7,z)*ss(1.9,1.5,z),z=.25*max(0,S(.1)),y=-.15*S(.1))
    o.va(ss(1.6,2.6,x)*ss(2.0,2.4,y)*ss(1.6,1.0,z),x=.15*S(.3),z=.3*(.5+.5*S(.1)))
# Attaque d'un dragon de raid : images 0 à 7, il se cabre et lève sa perle ; 8 à 11, il la lance, gueule ouverte
CH=[.12,.38,.66,.86,.97,1,1,.98,.35,0,0,.03];LA=[0,0,0,0,0,0,0,0,.6,1,.82,.36]
def attaque(o):
    x,y,z=o.x,o.y,o.z;n=round(P*NF);c,l=CH[n],LA[n];w=ss(1.9,4.6,z);h=ss(4.9,5.7,z)
    j=ss(5.75,5.5,z)*ss(-.85,-1.25,y)*ss(.95,.7,abs(x))*ss(3.6,4.2,z);o.tourne(j,(0,-1.2,5.6),ax=12*c+30*l)
    o.tourne(h,(0,-.3,5.1),ax=15*c-7*l,ay=3*c*S(0,2));o.tourne(w,(0,.4,2.2),ax=-15*c+15*l);o.va(w,z=.28*c-.25*l,y=.25*c-.7*l)
    g=np.exp(-(((z-3.9)/1.0)**2))*ss(1.6,1.0,y);r=.13*c-.07*l;o.d+=np.stack([x*g*r,(y-1.0)*g*r,0*z],1)
    m=ss(-.8,-1.4,x)*ss(-.7,-1.3,y)*np.where(y<-1.7,ss(2.1,2.6,z),ss(2.6,3.1,z))*ss(5.0,4.4,z);o.va(m,z=1.5*c+.5*l,y=-.1*c-1.0*l,x=-.35*c)
    o.va(ss(-2.2,-2.6,y)*ss(5,5.4,z)*ss(.6,2.6,abs(x)),z=.5*c-.2*l,y=.5*l);o.va(ss(1.6,2.6,x)*ss(2.0,2.4,y)*ss(1.6,1.0,z),z=.7*c,x=.2*c)
def renard(o):
    # Assis, il respire ; ses neuf queues ondulent l'une après l'autre, il lève une patte puis l'autre
    x,y,z=o.x,o.y,o.z;q=ss(1.35,1.75,y)*ss(1.2,1.9,np.hypot(x,z-1.7));a=np.arctan2(x,z-1.6);r=np.hypot(x,z-1.6);u=np.sin(2*math.pi*P-r*.75+a*1.6);o.va(q,x=.34*np.cos(a)*u*ss(1,4.5,r),z=-.34*np.sin(a)*u*ss(1,4.5,r),y=.14*np.cos(2*math.pi*P-r*.6))
    c=1-q;g=np.exp(-((z-2.4)/1.1)**2)*c*ss(-.2,-.7,y);o.va(g,y=-.09*S(.1),z=.05*S(.1));h=ss(3.35,3.9,z)*c;o.va(ss(1.4,3,z)*c,z=.07*S(.15));o.tourne(h,(0,-.4,3.5),ax=5*S(.3),az=9*S(.05),ay=4*S(.4))
    for s in(-1,1):f=max(0,S(0 if s<0 else .5));o.va((s*x>0)*ss(-.4,-.75,y)*ss(1.6,.5,z)*ss(1.05,.95,abs(x)),z=.38*f,y=-.16*f)
def guimauve(o):
    x,y,z=o.x,o.y,o.z;a=abs(x);j=np.where((x>1.7)&(y<-1.0),0,1)
    for s in(-1,1):
        f=0 if s<0 else .5;dy,dz=pas(f,.22,.55);o.va((s*x>0)*ss(1.35,.7,z)*ss(.1,.35,a)*ss(1.95,1.75,a),y=dy,z=dz)
    q=S(.1,2);w=ss(.7,1.6,z);o.d+=np.stack([x*-.03*q*w,(y-.2)*-.03*q*w,(z-.8)*.03*q*w],1);o.va(w,z=.1*S(.12,2));o.tourne(w,(0,0,.9),ay=4*S(0))
    b=ss(1.75,2.2,x)*ss(1.2,1.6,z);o.tourne(b,(1.6,0,3.1),ax=7*S(.2),ay=5*S(.3));b=ss(-1.75,-2.2,x)*ss(1.2,1.6,z);o.tourne(b,(-1.6,0,3.1),ax=20*S(.5));o.tourne(ss(3.5,4.2,z)*ss(1.75,1.5,a)*ss(1.8,1.5,x),(0,0,3.6),ay=4*S(.3),ax=3*S(.3,2))
def vapeur(o):
    x,y,z=o.x,o.y,o.z;a=abs(x)
    for s in(-1,1):
        for av,k in((1,0),(0,.5)):dy,dz=pas((0 if s<0 else .5)+k,.26,.42);o.va((s*x>0)*ss(1.0,1.2,a)*ss(1.45,.95,z)*(ss(.7,.4,y) if av else ss(.7,1.0,y)),y=dy,z=dz)
    w=ss(.9,1.6,z);o.va(w,z=.1*S(.12,2));o.tourne(w,(0,0,1.0),ay=2.5*S(0));h=ss(-1.35,-1.8,y);o.tourne(h,(0,-1.4,2.7),ax=8*S(.3,2),az=5*S(.1))
    f=ss(5.0,5.6,z);o.d+=np.stack([f*.2*np.sin(2*math.pi*P-z*1.4),0*z,f*.22*np.sin(2*math.pi*P*1-z*.8)],1);b=ss(-3.2,-3.4,y)*ss(2.6,2.8,z);o.va(b,y=-.25*(.5+.5*S(.3,2)))
    # Roues : elles tournent d'un cran (une dent) par boucle, donc la boucle ne se voit pas
    for y0,z0 in((-.75,2.3),(1.6,2.2)):r=np.hypot(y-y0,z-z0);o.tourne((a>1.4)*(a<1.84)*(r<1.24)*(r>.2)*(z>1.15),(0,y0,z0),ax=-30*P)
PLIS=dict(renard=renard,guimauve=guimauve,vapeur=vapeur,sanglier=sanglier,singe=singe,yeti=yeti,lion=lion,lave=lave,crapaud=crapaud,kraken=kraken,phenix=phenix,gyin=lion,gyang=lion,dragon=dragon)
def modeles():
    T={k:(ALL[k][0],ALL[k][1],ALL[k][2],TAILLE[k],ALL[k][4]) for k in ALL if k!='dragon'};T.update(NEUFS);T.update(mondes3.NEUFS3)
    for k in('gyin','gyang'):T[k]=(LISTE[k][0],)+T['lion'][1:]
    for n,m in enumerate(FORMES):T[f'dg{n}']=(variante(boss.dragon,m),ALL['dragon'][1],ALL['dragon'][2],TAILLE['dragon'],ALL['dragon'][4])
    return T
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x not in('eveil','essai','attaque')];E='essai' in sys.argv;N='eveil' in sys.argv;AT='attaque' in sys.argv;T=modeles();q=a[0].split(',') if a else list(T)
    if N:
        c0=lib.clay;c1=lambda h,*a,**k:c0(h if k.get('attr') or (a and a[0] is True) else nuit(h),*a,**k);lib.clay=boss.clay=boss2.clay=mondes3.clay=monde.clay=c1
    for k in q:
        f,wd,cz,un,cx=T[k];lib._g=np.random.default_rng(3);reset();root=empty((0,0,0),(0,0,R({'phenix':-30,'renard':-36}.get(k,-42))));f(root);L=cuit(root);nom='dg_'+k[2:] if k[:2]=='dg' else 'b_'+k+('_n' if N else '');nom+='a' if AT else ''
        s=None
        for n in range(NF):
            P=n/NF
            for o,p,I in L:
                d=Pli(p);(attaque if AT else PLIS['dragon' if k[:2]=='dg' else k])(d);v=p+d.d;o.data.vertices.foreach_set('co',(v@I[:3,:3].T+I[:3,3]).astype('f').ravel());o.data.update()
            if s is None:prend(f'{nom}_{n}',cx+.2,cz-.1,wd*1.22,units=un,res=.6 if E else 1.1,samples=10 if E else 26);s=bpy.context.scene;s.render.use_persistent_data=True;J=json.load(open(RAW+f'{nom}_0.json'))
            else:s.render.filepath=RAW+f'{nom}_{n}.png';bpy.ops.render.render(write_still=True);json.dump(J,open(RAW+f'{nom}_{n}.json','w'));print(f'{nom}_{n}',flush=True)
