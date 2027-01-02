# Les nuages de l'ouverture : des boules de pâte fondues ensemble, dessous presque plat. python art/nuages.py [essai] [noms]
# ov_nuage1, ov_nuage2 : ceux du ciel ; ov_socle : celui qui cache les pieds de la bande ; ov_dossier : derrière elle ; ov_bouffee1 à 3 : la fumée de la fusée
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib;from guide import *
def amas(L,vox=.07,lisse=14,c='#ffffff',grain=.55):
    """L : (x, y, z, rayon). Les boules sont soudées, puis lissées : des bosses, mais aucune couture."""
    V=[];F=[];n=0
    for i,(x,y,z,r) in enumerate(L):
        o=ball(None,lambda d:d*r,nu=40,nv=24,loc=(x,y,z));m=o.data;V+=[v.co+o.location for v in m.vertices];F+=[tuple(a+n for a in p.vertices) for p in m.polygons];n+=len(m.vertices);bpy.data.objects.remove(o)
    q=clay(c,grain=grain).copy()
    for u in q.node_tree.nodes:
        if u.type=='BUMP' and abs(u.inputs['Distance'].default_value-.012/grain)<1e-4:u.inputs['Strength'].default_value=.1
    o=mesh(V,F,q);m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vox;m.use_smooth_shade=True;m=o.modifiers.new('s','SMOOTH');m.factor=.5;m.iterations=lisse;return o
def cumulus(larg,tours,seed,plat=.34,prof=.5):
    """tours : (position de -1 à 1, rayon) des grosses bosses ; un tapis de petites boules les relie."""
    g=np.random.default_rng(seed);L=[]
    for t,r in tours:
        L.append((t*larg,0,r*.62,r))
        for k in range(5):a=g.uniform(.1,math.pi-.1);q=r*g.uniform(.34,.5);L.append((t*larg+math.cos(a)*r*.86,-abs(g.uniform(.1,prof))*r,r*.62+math.sin(a)*r*.72,q))
    for i in range(int(larg*5)):
        t=(i/(int(larg*5)-1)*2-1);h=(1-abs(t)**2.6);q=.36+.3*h*g.uniform(.7,1.1);L.append((t*larg,-g.uniform(0,prof),q*.5+plat*.1,q))
    return L
D={
 'ov_nuage1':lambda:cumulus(3.3,[(-.52,.85),(-.08,1.28),(.42,1.0),(.78,.55)],4),
 'ov_nuage2':lambda:cumulus(3.3,[(-.7,.5),(-.3,.78),(.2,.95),(.62,.62)],9),
 'ov_bouffee1':lambda:[(0,0,0,.8),(.55,-.2,.2,.5),(-.5,-.2,.25,.52),(.1,-.3,.55,.5),(-.25,-.3,-.45,.46),(.4,-.25,-.4,.42)],
 'ov_bouffee2':lambda:[(0,0,0,.72),(.6,-.1,-.15,.5),(-.55,-.2,-.1,.56),(.25,-.3,.5,.46),(-.3,-.25,.45,.42),(.1,-.3,-.5,.44)],
 'ov_bouffee3':lambda:[(.1,0,.05,.78),(-.5,-.2,.35,.42),(-.45,-.2,-.35,.5),(.5,-.3,.4,.46),(.55,-.2,-.3,.44)]}
def bande(seed,n,h,r):
    """Un long banc de nuages : deux rangs de boules, creusé là où la bande se tient."""
    g=np.random.default_rng(seed);L=[]
    for i in range(n):
        t=i/(n-1)*2-1;q=r(t)*g.uniform(.86,1.14);L.append((t*6.1,g.uniform(-.2,.2),h(t)-q*.35,q));L.append((t*6.1+.25,-.5,h(t)-q*1.25,q*.95));L.append((t*6.1-.2,-.35,h(t)-q*2.3,q*.85))
        a=g.uniform(.5,math.pi-.5);L.append((t*6.1+math.cos(a)*q*.8,-.4,h(t)-q*.35+math.sin(a)*q*.66,q*g.uniform(.45,.6)))
    return L
if __name__=='__main__':
    A=[a for a in sys.argv[1:] if a!='essai'];E='essai' in sys.argv;A=A[0].split(',') if A else list(D)+['ov_socle','ov_dossier'];q=.5 if E else 1;sa=10 if E else 44
    for k in A:
        reset();lib._g=np.random.default_rng(3)
        if k in('ov_socle','ov_dossier'):
            if k=='ov_socle':amas(bande(5,8,lambda t:1.5+.3*abs(t)**2+.14*math.sin(t*9),lambda t:1.12+.16*math.cos(t*8)),.075,20)
            else:amas(bande(8,6,lambda t:2.5-.5*abs(t)**1.5+.4*math.sin(t*6+1),lambda t:1.6),.09,24,c='#f3f7fd')
            prend(k,0,.5,13.4,6.8,units=72,pitch=7,res=q*1.25,samples=sa,ground=False)
        elif 'bouffee' in k:amas(D[k](),.045,8);prend(k,0,0,2.9,2.9,units=70,pitch=0,res=q*1.1,samples=sa,ground=False)
        else:amas(D[k](),.06);prend(k,0,.9,9.6,4.2,units=70,pitch=7,res=q*1.5,samples=sa,ground=False)
