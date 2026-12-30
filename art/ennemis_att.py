# Les petits dragons au combat : huit images d'attaque, m_<nom>_a_0 à 7. Il se ramasse, bondit gueule en avant, mord, puis se remet.
# python ennemis_att.py [bambou,…] [essai]
import json
from boss_anim import cuit,Pli,ss
import mondes3
from mondes3 import *
C=[.45,.85,1,.15,0,0,0,0];L=[0,0,0,.8,1,.8,.42,.12];M=[.2,.7,1,1,.1,0,.0,0]
def attaque(o,n,vole):
    x,y,z=o.x,o.y,o.z;c,l,m=C[n],L[n],M[n];w=np.ones_like(z) if vole else ss(.15,1.0,z)
    # Tête : elle part en arrière, puis plonge en avant ; les crocs s'écartent juste avant la morsure
    h=ss(-.05,-.6,y)*ss(1.0,1.6,z);o.tourne(h,(0,-.3,1.6),ax=-20*c+6*l);b=ss(-.75,-1.25,y)*ss(2.1,1.7,z)*ss(1.0,1.35,z);o.va(b,z=-.16*m,y=-.05*m)
    # Corps : tassé et reculé, puis étiré vers l'avant
    o.tourne(w,(0,.7,.4),ax=-11*c+13*l);o.va(w,y=.38*c-1.15*l,z=-.14*c+.2*l);r=ss(.3,1.1,z)*ss(1.6,.8,y);o.d+=np.stack([x*r*(.07*c-.08*l),(y-.3)*r*(-.07*c+.12*l),0*z],1)
    if not vole:
        # Pattes avant : levées pendant l'élan, griffes jetées en avant ; celles de derrière poussent
        a=ss(1.0,.55,z)*ss(.1,-.3,y);o.va(a,y=.1*c-1.1*l,z=.42*c+(.5 if n==3 else 0));a=ss(.6,.3,z)*ss(.4,.8,y);o.va(a,y=.12*c-.12*l)
    t=ss(1.15,2.0,y);o.va(t,z=.5*c-.15*l,x=.25*c-.35*l,y=-.1*c)
VOL=('lanterne','nuage','corail')
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x!='essai'];E='essai' in sys.argv
    for k,(f,cz) in EN.TOUS.items():
        if k in('pierre2','marron2') or a and k not in a[0].split(','):continue
        EN.P=None;lib._g=np.random.default_rng(3);reset();root=empty((0,0,0),(0,0,R(-42)));f(root);O=cuit(root);s=None
        for n in range(8):
            for o,p,I in O:d=Pli(p);attaque(d,n,k in VOL);v=p+d.d;o.data.vertices.foreach_set('co',(v@I[:3,:3].T+I[:3,3]).astype('f').ravel());o.data.update()
            if s is None:prend(f'm_{k}_a_0',-.2,cz+.1,7,units=32,res=1.5 if E else 2,samples=8 if E else 36);s=bpy.context.scene;s.render.use_persistent_data=True;J=json.load(open(RAW+f'm_{k}_a_0.json'))
            else:s.render.filepath=RAW+f'm_{k}_a_{n}.png';bpy.ops.render.render(write_still=True);json.dump(J,open(RAW+f'm_{k}_a_{n}.json','w'))
        print(k,flush=True)
