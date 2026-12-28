# Boîte à outils : formes et matières pour sculpter les pandas en code, avec Blender (module bpy).
import bpy,math,numpy as np
from mathutils import Vector,Matrix,Euler
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)];return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);MATS.clear()
MATS={}
CLAY=True
_g=np.random.default_rng(3)
def wob(d,amp=.022,f=2.1):
    """Petites bosses de modelage : rien n'est parfaitement rond."""
    if not CLAY:return 1
    o=np.zeros(len(d))
    for i in range(5):a=_g.normal(0,f*(1+i*.45),3);o+=np.sin(d@a+_g.uniform(0,6.3))/(1+i*.5)
    return (1+amp*o)[:,None]
def clay(c,attr=False,rough=.78,grain=1):
    """Pâte à modeler : mate, traces de doigts, couleur un peu marbrée."""
    k=('clay',c,attr,rough,grain)
    if k in MATS:return MATS[k]
    m=bpy.data.materials.new('clay');m.use_nodes=True;n=m.node_tree;N=n.nodes;L=n.links;b=N['Principled BSDF'];I=b.inputs
    I['Roughness'].default_value=rough;I['Specular IOR Level'].default_value=.28;I['Subsurface Weight'].default_value=.08;I['Subsurface Radius'].default_value=(.2,.1,.06);I['Subsurface Scale'].default_value=.12
    co=N.new('ShaderNodeTexCoord');oi=N.new('ShaderNodeObjectInfo');ad=N.new('ShaderNodeVectorMath');ad.operation='ADD';mu=N.new('ShaderNodeVectorMath');mu.operation='SCALE';mu.inputs['Scale'].default_value=37
    L.new(oi.outputs['Random'],mu.inputs[0]);L.new(co.outputs['Object'],ad.inputs[0]);L.new(mu.outputs[0],ad.inputs[1]);P=ad.outputs[0]
    def nz(sc,de=2):t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=de;L.new(P,t.inputs['Vector']);return t.outputs[0]
    def bump(h,st,di,prev=None):u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=st;u.inputs['Distance'].default_value=di;L.new(h,u.inputs['Height']);prev and L.new(prev,u.inputs['Normal']);return u.outputs[0]
    w=N.new('ShaderNodeTexWave');w.wave_type='RINGS';w.inputs['Scale'].default_value=7*grain;w.inputs['Distortion'].default_value=7;w.inputs['Detail'].default_value=1;w.inputs['Detail Scale'].default_value=1.2;L.new(P,w.inputs['Vector'])
    mr=N.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=.54;mr.inputs['From Max'].default_value=.64;L.new(nz(1.9*grain,0),mr.inputs['Value'])
    mm=N.new('ShaderNodeMath');mm.operation='MULTIPLY';L.new(w.outputs['Fac'] if 'Fac' in w.outputs else w.outputs[1],mm.inputs[0]);L.new(mr.outputs[0],mm.inputs[1])
    q=bump(nz(3.2*grain),.55,.09/grain);q=bump(mm.outputs[0],.5,.012/grain,q);q=bump(nz(45*grain,3),.35,.006/grain,q);L.new(q,I['Normal'])
    hs=N.new('ShaderNodeHueSaturation');vr=N.new('ShaderNodeMapRange');vr.inputs['From Min'].default_value=.3;vr.inputs['From Max'].default_value=.7;vr.inputs['To Min'].default_value=.86;vr.inputs['To Max'].default_value=1.12;L.new(nz(2.4*grain,3),vr.inputs['Value']);L.new(vr.outputs[0],hs.inputs['Value'])
    if attr:a=N.new('ShaderNodeAttribute');a.attribute_name='Col';L.new(a.outputs['Color'],hs.inputs['Color'])
    else:hs.inputs['Color'].default_value=(*lin(c),1)
    L.new(hs.outputs[0],I['Base Color']);MATS[k]=m;return m
def mat(c,rough=.55,metal=0,sheen=0,coat=0,sss=0,emit=0,attr=False,noise=0):
    if CLAY and not (attr and coat and rough<.2):
        if metal>.3 and c=='#ffbf2e':c='#e8a838'
        if not(rough<.2 and c in('#ffffff','#1c1424','#160a10')) and c not in('#beaded',):return clay(c,attr)
    k=(c,rough,metal,sheen,coat,sss,emit,attr,noise)
    if k in MATS:return MATS[k]
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];I=b.inputs
    I['Base Color'].default_value=(*lin(c),1);I['Roughness'].default_value=rough;I['Metallic'].default_value=metal
    I['Sheen Weight'].default_value=sheen;I['Sheen Roughness'].default_value=.4;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.12
    I['Subsurface Weight'].default_value=sss;I['Subsurface Radius'].default_value=(.25,.12,.08);I['Subsurface Scale'].default_value=.25
    if emit:I['Emission Color'].default_value=(*lin(c),1);I['Emission Strength'].default_value=emit
    if attr:
        a=n.nodes.new('ShaderNodeAttribute');a.attribute_name='Col';n.links.new(a.outputs['Color'],I['Base Color'])
    if noise:
        t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=noise;t.inputs['Detail'].default_value=3
        u=n.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.18;u.inputs['Distance'].default_value=.03
        n.links.new(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0],u.inputs['Height']);n.links.new(u.outputs['Normal'],I['Normal'])
    MATS[k]=m;return m
def add(o,m=None,parent=None,loc=(0,0,0),rot=(0,0,0),scale=(1,1,1)):
    bpy.context.scene.collection.objects.link(o)
    if m:o.data.materials.append(m)
    o.location=loc;o.rotation_euler=rot;o.scale=scale if hasattr(scale,'__len__') else (scale,)*3
    if parent:o.parent=parent
    return o
def empty(loc=(0,0,0),rot=(0,0,0),scale=1,parent=None):
    return add(bpy.data.objects.new('e',None),None,parent,loc,rot,scale)
def mesh(V,Fs,m,smooth=True,col=None,sharp=None,**k):
    me=bpy.data.meshes.new('g');me.from_pydata([tuple(map(float,v)) for v in V],[],[tuple(map(int,f)) for f in Fs]);me.validate()
    me.polygons.foreach_set('use_smooth',[smooth]*len(me.polygons))
    if sharp:me.set_sharp_from_angle(angle=math.radians(sharp))
    if col is not None:
        a=me.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[col,np.ones(len(col))].astype('f').ravel())
    me.update();return add(bpy.data.objects.new('g',me),m,**k)
def grid(nu,nv,closed=True):
    F=[]
    for j in range(nv-1):
        for i in range(nu if closed else nu-1):
            a=j*nu+i;b=j*nu+(i+1)%nu;F.append((a,b,b+nu,a+nu))
    return F
def ball(m,f=None,color=None,nu=96,nv=48,**k):
    th=np.linspace(0,2*np.pi,nu,endpoint=False);ph=np.linspace(-np.pi/2,np.pi/2,nv);ph[0]+=1e-3;ph[-1]-=1e-3
    T,P=np.meshgrid(th,ph);d=np.stack([np.cos(P)*np.cos(T),np.cos(P)*np.sin(T),np.sin(P)],-1).reshape(-1,3)
    p=f(d) if f else d;p=p*wob(d);return mesh(p,grid(nu,nv)+[tuple(range(nu))[::-1],tuple(range((nv-1)*nu,nv*nu))],m,col=color(p,d) if color else None,**k)
def cr(pts,n=10):
    P=np.array(pts,float);P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,d=P[i-1:i+3];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[P[-2]])
def lathe(pts,m,n=96,soft=False,sharp=35,rfun=None,**k):
    """Tour de potier autour de Z : pts = (rayon, hauteur)."""
    p=cr(pts) if soft else np.array(pts,float);th=np.linspace(0,2*np.pi,n,endpoint=False);V=[]
    for r,z in p:
        for t in th:
            q=r*(rfun(t) if rfun else 1);V.append((q*math.cos(t),q*math.sin(t),z))
    return mesh(V,grid(n,len(p)),m,sharp=None if soft else sharp,**k)
def tube(pts,r,m,cyclic=False,smooth=True,res=8,**k):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=6;c.resolution_u=res;c.use_fill_caps=True
    s=c.splines.new('BEZIER' if smooth else 'POLY');P=s.bezier_points if smooth else s.points;P.add(len(pts)-1)
    for i,p in enumerate(pts):
        P[i].co=p if smooth else (*p,1);P[i].radius=(r[i] if hasattr(r,'__len__') else r)*(_g.uniform(.93,1.07) if CLAY else 1)
        if smooth:P[i].handle_left_type=P[i].handle_right_type='AUTO'
    s.use_cyclic_u=cyclic
    if smooth:s.use_smooth=True
    return add(bpy.data.objects.new('t',c),m,**k)
def plate(pts,th,bev,m,smooth=False,**k):
    """Forme plate dans XZ, épaisseur th, arrondie."""
    c=bpy.data.curves.new('p','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=th;c.bevel_depth=bev;c.bevel_resolution=4
    s=c.splines.new('BEZIER');P=s.bezier_points;P.add(len(pts)-1)
    for i,p in enumerate(pts):
        P[i].co=(p[0],p[1],0);t='AUTO' if smooth or (len(p)>2 and p[2]) else 'VECTOR';P[i].handle_left_type=P[i].handle_right_type=t
    s.use_cyclic_u=True;o=bpy.data.objects.new('p',c);par=k.pop('parent',None);e=empty(k.pop('loc',(0,0,0)),k.pop('rot',(0,0,0)),k.pop('scale',1),par)
    return add(o,m,parent=e,rot=(math.pi/2,0,0))
def box(sx,sy,sz,bev,m,**k):
    v=[(x*sx/2,y*sy/2,z*sz/2) for x in(-1,1) for y in(-1,1) for z in(-1,1)]
    o=mesh(v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,**k)
    b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=5;return o
def solid(o,t,bev=0):
    s=o.modifiers.new('s','SOLIDIFY');s.thickness=t;s.offset=0
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3
    return o
def torus(R,r,m,**k):
    return tube([(R*math.cos(t),R*math.sin(t),0) for t in np.linspace(0,2*np.pi,12,endpoint=False)],r,m,cyclic=True,res=12,**k)
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def area(loc,to,size,power,c):
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=power;l.color=lin(c)
    o=bpy.data.objects.new('l',l);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def render(path,w,h,cx,cz,width,pitch=9,samples=80,amb=('#a08fe0',.5),key=1,rim='#ff9ad8',rim2='#ffd27a'):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.render.film_transparent=True
    s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='Standard';s.view_settings.look='None';s.render.threads_mode='AUTO'
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;B=wd.node_tree.nodes['Background'];B.inputs[0].default_value=(*lin(amb[0]),1);B.inputs[1].default_value=amb[1]
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=width;o=bpy.data.objects.new('c',cam);s.collection.objects.link(o)
    a=math.radians(pitch);o.location=(cx,-20*math.cos(a),cz+20*math.sin(a));o.rotation_euler=(math.pi/2-a,0,0);s.camera=o
    T=(0,0,1.5)
    area((-3.5,-6,6.5),T,2.8,430*key,'#fff1dc');area((5,-5,2),T,4,120*key,'#cfc4ff')
    area((-4.5,3.5,3.2),T,2.2,1300,rim);area((4.5,3.8,4.2),T,2.4,1500,rim2)
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=path;bpy.ops.render.render(write_still=True)

def render2(path,w,h,cx,cz,width,pitch=20,samples=48,scale=1,ground=True,key=1):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.render.film_transparent=True
    s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='Standard';s.view_settings.look='None'
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;B=wd.node_tree.nodes['Background'];B.inputs[0].default_value=(*lin('#cfd6e6'),1);B.inputs[1].default_value=.62
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=max(width,width*h/w);cam.clip_end=300;o=bpy.data.objects.new('c',cam);s.collection.objects.link(o)
    a=math.radians(pitch);o.location=(cx,-60*math.cos(a),cz+60*math.sin(a));o.rotation_euler=(math.pi/2-a,0,0);s.camera=o
    l=bpy.data.lights.new('s','SUN');l.energy=3.1*key;l.angle=math.radians(16);l.color=lin('#ffe9c9');q=bpy.data.objects.new('s',l);s.collection.objects.link(q);q.rotation_euler=Vector((.36,.42,-1.0)).to_track_quat('-Z','Y').to_euler()
    if ground is not False:
        q=0 if ground is True else ground;g=mesh([(-40,-40,q),(40,-40,q),(40,40,q),(-40,40,q)],[(0,1,2,3)],clay('#7a9a48'));g.is_shadow_catcher=True
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=path;bpy.ops.render.render(write_still=True)

RAW='/home/user/raw/'
def prend(name,cx,cz,width,h=None,units=46,pitch=14,res=1.9,samples=40,ground=True,key=1,dx=0,dy=0):
    """Rend un objet et note où tombe son origine : width x h en unités Blender, units = unités du jeu, res = pixels par unité du jeu."""
    import json;h=h or width;W=round(width*units*res);H=round(h*units*res);render2(RAW+name+'.png',W,H,cx,cz,width,pitch=pitch,samples=samples,ground=ground,key=key)
    p=math.cos(math.radians(pitch));json.dump(dict(x=(cx-width/2)*units+dx,y=(-h/2-cz*p)*units+dy,w=width*units,h=h*units),open(RAW+name+'.json','w'));print(name,flush=True)
