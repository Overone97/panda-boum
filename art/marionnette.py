# Les pandas en pièces détachées, chacune sculptée vue sous plusieurs angles : le jeu les assemble sur un squelette 3D.
# python art/marionnette.py skin[,skin] [essai] [=piece …]   ->  /home/user/mar/<skin>/*.png + pieces.json ; puis art/marionnette_emballe.py
import sys,os,json,math,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
ARGS=sys.argv[1:];sys.argv=sys.argv[:1]
import panda as P,lib,skins as S
from lib import *
import skins_saison as SS,saison as SA
U=46;RES=1.75;PITCH=math.radians(14);DEST=os.environ.get('MAR','/home/user/mar/')
# Angles du corps entier, en degrés : 0 de face, 50 l'allure du jeu. L'arrière demande moins de vues
AVANT=list(range(-50,51,10));DOS=[a for a in range(60,301,10) if a<=110 or a>=250 or a%20==0]
ROLES={}
def marque(f,nom):
    def g(*a,**k):
        av=set(bpy.data.objects);r=f(*a,**k);n=[o for o in bpy.data.objects if o not in av];ROLES.setdefault(nom,[]).append((n,r,a,k));return r
    return g
# « ouv » : version de l'écran titre, plus fine, visage content, vues de face seulement, et les paupières à part (python art/marionnette.py ninja ouv)
OUV='ouv' in ARGS;PAUP=[]
def face1(root,z,o):
    if not OUV:return face2(root,z,o)
    o={a:b for a,b in o.items() if a!='lid'};o.update(eye=(.225,.27),gaze=(0,.06));o['mouth']='none' if o.get('mouth')=='none' else 'open';H,hit=face2(root,z,o)
    for s in(-1,1):
        p,n=hit(s*.41,.03);n=(n+Vector((0,-1.2,0))).normalized();E=empty(p,n.to_track_quat('-Y','Z').to_euler(),1,H);PAUP.append(ball(mat(P.K,.6),lambda d:d*[.265,.15,.315],parent=E,nu=60,nv=40))
        PAUP.append(tube([(x,-.16,z) for x,z in((-.15,-.05),(-.08,.05),(0,.08),(.08,.05),(.15,-.05))],.034,clay('#fff4d2'),parent=E))
    return H,hit
face2=P.face
face0,body0,arm0=face1,P.bodyp,P.arm
for m in(P,S,SS,SA):
    for n,f in(('face',face0),('bodyp',body0),('arm',arm0)):
        if hasattr(m,n):setattr(m,n,marque(f,n))
def sous(o):return [o]+[y for c in o.children for y in sous(c)]
def scene(samples):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.render.film_transparent=True;s.render.use_persistent_data=True
    s.view_settings.view_transform='Standard';s.view_settings.look='None'
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;B=wd.node_tree.nodes['Background'];B.inputs[0].default_value=(*lin('#cfd6e6'),1);B.inputs[1].default_value=.62
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.clip_end=300;o=bpy.data.objects.new('c',cam);s.collection.objects.link(o);o.rotation_euler=(math.pi/2-PITCH,0,0);s.camera=o
    l=bpy.data.lights.new('s','SUN');l.energy=3.1;l.angle=math.radians(16);l.color=lin('#ffe9c9');q=bpy.data.objects.new('s',l);s.collection.objects.link(q);q.rotation_euler=Vector((.36,.42,-1.0)).to_track_quat('-Z','Y').to_euler()
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';return s,o
def cliche(s,cam,path,z,w,h,res):
    """Une image centrée sur l'axe du panda, à la hauteur z."""
    s.render.resolution_x=round(w*U*res);s.render.resolution_y=round(h*U*res);cam.data.ortho_scale=max(w,h);cam.location=(0,-60*math.cos(PITCH),z+60*math.sin(PITCH));s.render.filepath=path;bpy.ops.render.render(write_still=True)
def montre(tout,vus,ombre=()):
    vus,ombre=set(vus),set(ombre)
    for o in tout:o.hide_render=not(o in vus or o in ombre);o.visible_camera=o in vus
def fait(k,essai,seul=None):
    t0=time.time();lib._g=np.random.default_rng(3);ROLES.clear();PAUP.clear();d=DEST+('ov_' if OUV else '')+k+'/';os.makedirs(d,exist_ok=True)
    if k in SS.SKS:reset();root=empty((0,0,0),(0,0,P.YAW));SS.SKS[k](root)
    elif k in SA.VERS:SA.phenix(k)
    else:S.panda(k)
    H=ROLES['face'][0][1];H=H[0] if isinstance(H,tuple) else H;root=H.parent;hz=H.location.z
    corps=ROLES['bodyp'][0][0];pieds=corps[-2:];bras=[o for r in ROLES.get('arm',[]) for o in r[0]]
    tete=set(sous(H));tous=[o for o in bpy.data.objects if o.type in('MESH','CURVE')];tronc=[o for o in tous if o not in tete and o not in pieds and o not in bras];tete=[o for o in tous if o in tete]
    paup=set(PAUP);tous=[o for o in tous if o not in paup];tete=[o for o in tete if o not in paup];s,cam=scene(6 if essai else 26);res=RES*(.6 if essai else 1.4 if OUV else 1);R=math.radians;L=[]
    def prend(nom,yaw,z,w,h,r=res):
        if seul and nom not in seul:L.append(dict(n=nom,res=r));return
        cliche(s,cam,d+nom+'.png',z,w,h,r);L.append(dict(n=nom,res=r))
    for a in (range(-50,51,20) if essai else AVANT if OUV else AVANT+DOS):
        root.rotation_euler.z=R(a)
        montre(tous+PAUP,tete);prend('t%d'%a,a,hz,5.6,5.6)
        if OUV:
            # Les paupières seules, cachées là où la tête passe devant
            for o in tete:o.is_holdout=True
            montre(tous+PAUP,tete+PAUP);prend('l%d'%a,a,hz,5.6,5.6)
            for o in tete:o.is_holdout=False
            montre(tous+PAUP,[])
        montre(tous,tronc,tete);G=6.8 if k[:6]=='phenix' or k=='maitre' else 5;prend('c%d'%a,a,.82,G,G)
    for a in((-50,-25,0,25,50) if OUV else (-50,-25,0,25,50,90,135,180,225,270)):
        root.rotation_euler.z=R(a);p=pieds[1];v=p.location.copy();p.location=(0,0,v.z);montre(tous,[p]);prend('p%d'%a,a,.16,1.2,1.2);p.location=v
    # Ombre au sol, la même pour tous les angles
    root.rotation_euler.z=R(50);g=mesh([(-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0)],[(0,1,2,3)],clay('#7a9a48'));g.is_shadow_catcher=True;montre(tous,[],tous);prend('o',50,0,6.4,3.2,.5);g.hide_render=True
    # Un bras : manche et avant-bras posés à plat, la lumière vient d'en haut
    a=ROLES['arm'][0][2] if ROLES.get('arm') else (0,0,0,.2,None);rr=a[3] if len(a)>3 else .2;ma=(a[4] if len(a)>4 else None) or P.K;mK=P.mat(P.K,.6,sheen=.4);mM=P.mat(ma,.6);X=[]
    for nom,m0,bout in(('m',mM,0),('a',mM,1)):
        cap=lambda d,f=1,x=0:np.c_[d[:,0]*rr*f+np.sign(d[:,0])*ss(0,.25,np.abs(d[:,0]))*.3,d[:,1]*rr*f,d[:,2]*rr*f]
        n=[ball(m0,lambda d:cap(d,1.08))]+([ball(mK,lambda q:q*rr*1.18,loc=(.3,0,0))] if bout else [])
        montre(tous+X,[]);X+=n;s.render.film_transparent=True
        for o in n:o.hide_render=False;o.visible_camera=True
        prend(nom,0,0,1.4,1.4)
        for o in n:o.hide_render=True
    json.dump(dict(res=res,hz=hz,rr=rr,images=L),open(d+'pieces.json','w'));print(k,len(L),'images',round(time.time()-t0),'s',flush=True)
if __name__=='__main__':
    for k in ARGS[0].split(','):
        try:fait(k,'essai' in ARGS,[a[1:] for a in ARGS if a[0]=='='] or None)
        except Exception:import traceback;print('ERREUR',k);traceback.print_exc()
