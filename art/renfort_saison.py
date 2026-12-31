# Renfort de la Saison du Phénix : un bébé phénix rond et souriant, lunettes d'aviateur de la Brigade. Le gardien est bleu, immense et fâché : on ne peut pas les confondre.
# Trois images de même origine : corps, aile droite, aile gauche (le jeu les fait battre). python renfort_saison.py [essai], puis python emballe_un.py phx phx_a phx_b
import sys
from saison import *
OR,ROU,JAU,CR,JADE='#f07a2a','#d23b30','#ffc83a','#ffe9b8','#3fae8a'
def corps(root):
    # Un seul œuf dodu : ventre et tête fondus, ventre clair
    ball(c(OR),lambda d:np.c_[d[:,0]*(1.02-.1*d[:,2]),d[:,1]*(.95-.08*d[:,2]),d[:,2]*1.0],nu=160,nv=100,parent=root,loc=(0,0,1.15))
    ball(c(CR),lambda d:d*[.74,.5,.78],nu=100,nv=60,parent=root,loc=(0,-.52,1.0))
    for r in range(3):
        for i in range(4-r%2):x=(i-(3-r%2)/2)*.32;ball(c('#ffd98a'),lambda d:d*[.13,.05,.12],nu=20,nv=12,parent=root,loc=(x,-1.0+.35*x*x,.72+.3*r))
    H=empty((0,-.05,2.55),(R(-3),R(3),0),1,root);ball(c(OR),lambda d:d*[1.12,1.0,.98],nu=180,nv=110,parent=H)
    ball(c('#ffb347'),lambda d:d*[.92,.42,.66],nu=100,nv=60,parent=H,loc=(0,-.68,-.08))
    for s in(-1,1):
        ball(c('#fffdf6'),lambda d:d*[.31,.14,.36],nu=60,nv=36,parent=H,loc=(s*.42,-1.0,.06),rot=(0,0,R(s*16)))
        ball(clay('#2a1a24'),lambda d:d*[.22,.09,.27],nu=50,nv=30,parent=H,loc=(s*.42+.02,-1.09,.05),rot=(0,0,R(s*14)))
        for a,b,q in((.12,.14,.085),(-.02,-.08,.045)):ball(clay('#ffffff'),lambda d:d*[q,.03,q],nu=20,nv=12,parent=H,loc=(s*.42+a-.04,-1.175,.05+b))
        ball(c('#ff7a6a'),lambda d:d*[.17,.07,.11],nu=30,nv=16,parent=H,loc=(s*.76,-.86,-.24),rot=(0,0,R(s*36)))
    # Bec ouvert, content
    lathe([(.27,0),(.22,.2),(.1,.42),(0,.5)],c(JAU),parent=H,loc=(0,-1.0,-.17),rot=(R(97),0,0),scale=(1.15,1,1));lathe([(.17,0),(.13,.14),(0,.27)],c('#e89a22'),parent=H,loc=(0,-1.0,-.4),rot=(R(72),0,0));ball(c('#c23a48'),lambda d:d*[.15,.12,.08],nu=24,nv=14,parent=H,loc=(0,-1.1,-.33))
    # Lunettes d'aviateur relevées et foulard jade : la tenue du renfort
    tube([(math.sin(a)*.98,-math.cos(a)*.89,.52) for a in np.linspace(0,2*math.pi,24,endpoint=False)],.08,c('#5a3a28'),cyclic=True,parent=H,res=3)
    for s in(-1,1):
        e=empty((s*.34,-.93,.6),(R(-26),0,R(s*18)),1,H);lathe([(0,-.05),(.3,-.05),(.3,.07),(.22,.1),(0,.05)],c('#eab23f'),parent=e,rot=(R(90),0,0));ball(c('#8fe6d0'),lambda d:d*[.2,.09,.2],parent=e,loc=(0,-.07,0))
    torus(.86,.17,c(JADE),parent=root,loc=(0,0,1.82),scale=(1,.95,.9))
    for a in(-1,1):tube([(.5,-.72,1.78),(.62+a*.14,-.9,1.55),(.66+a*.22,-.88,1.22)],[.1,.15,.03],c(JADE),parent=root)
    # Crête de feu
    for i in range(5):t=R(-42+21*i);plumes(H,(.1*math.sin(t),.05,.8),(1.0*math.sin(t)-.12,.25,.85+1.15*math.cos(t)*(1.1 if i==2 else .95)),.23,FEU[(i*2)%4])
    # Traîne de flammes, sous lui
    for i in range(5):t=(i-2);plumes(root,(t*.18-.15,.6,.6),(t*.62-.75,1.3,-.85-.25*(2-abs(t))),.27,FEU[(i+1)%4],creux=(0,.12,.05))
    for s in(-1,1):
        tube([(s*.36,-.3,.3),(s*.38,-.42,-.02)],.09,c(JAU),parent=root,smooth=False)
        for k in(-1,0,1):tube([(s*.38,-.42,0),(s*.38+k*.14,-.64,-.12)],[.08,.05],c(JAU),parent=root)
def aile(root,s):
    e=empty((s*.84,.32,1.5),(0,0,R(-14*s)),1,root)
    for i in range(6):t=R(30+17*i);L=2.45-.16*abs(i-1.5);plumes(e,(s*.1,.18,0),(s*L*math.sin(t),.4,L*math.cos(t)*.95),.3,FEU[[0,1][i%2]])
    for i in range(5):t=R(36+18*i);L=1.65-.08*i;plumes(e,(s*.08,.02,0),(s*L*math.sin(t),.12,L*math.cos(t)*.95),.26,FEU[[2,3][i%2]])
    tube([(0,0,0),(s*.3,-.06,.28),(s*.62,0,.34)],[.24,.2,.09],c(OR),parent=e)
if __name__=='__main__':
    es='essai' in sys.argv;q=dict(units=46,pitch=14,res=.9 if es else 1.75,samples=8 if es else 40,ground=False)
    for n,f in(('phx',corps),('phx_a',lambda r:aile(r,1)),('phx_b',lambda r:aile(r,-1))):
        reset();root=empty((0,0,0),(0,0,YAW*.42));f(root);prend(n,0,1.7,6.8,6.2,**q)
