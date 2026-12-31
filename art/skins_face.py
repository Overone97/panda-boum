# Les pandas du jeu, de face et en grand, pour les vidéos. python art/skins_face.py dossier skin[,skin]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));DO,NOMS=sys.argv[1:3];sys.argv=[sys.argv[0]]
import panda as P;P.YAW=P.R(float(os.environ.get('TOUR','16')))
import lib;import skins as S
S.YAW=P.YAW
for k in NOMS.split(','):
    S.panda(k);lib.RAW=DO+'/';lib.prend(k,0,1.95,5.2,res=4,samples=22,ground=False)
