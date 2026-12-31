# Textes en pâte pour les vidéos. python art/textes.py dossier nom q "LIGNE 1|LIGNE 2"
import sys,os,math,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));O_,NOM,Q,TX=sys.argv[1:5];sys.argv=[sys.argv[0]]
import lib;from ouverture import *
reset();lib._g=np.random.default_rng(3);LARG.update({'’':.32,"'":.32,'É':.68,'À':.8,'Ç':.72,'J':.62,'!':.36,'?':.66,' ':.36,'1':.5,'L':.62,'Y':.74,'H':.8,'V':.78})
L=TX.split('|');z=1.25 if len(L)>1 else 0;large=0
for i,l in enumerate(L):
    n=sum(LARG.get(a,.75) for a in l)*.9;s=min(2.6,10.6/n);large=max(large,n*s)
    mot(l,z,s,(('#fff4d2','#ffeebb'),('#ffd052','#ffc23a'))[i%2],('#1f3b66','#7a2a1c')[i%2],y=-.2*i,seed=4+5*i);z-=1.25+1.25*(s/2.6)
lib.RAW=O_+'/';prend(NOM,0,0,12.4,7,units=80,pitch=4,res=2.3*float(Q),samples=24,ground=False)
