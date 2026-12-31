# Un pouce levé en pâte pour la fin des vidéos. python art/pouce.py
import sys,os,math;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import lib;from ouverture import *
reset();lib._g=np.random.default_rng(3);q=empty((0,0,0),(0,R(-8),0),1);Y=clay('#ffc83a')
ball(Y,lambda d:np.c_[d[:,0]*.72,d[:,1]*.5,d[:,2]*.74],parent=q,loc=(.1,.1,-.25))
for i in range(4):tube([(.1,-.28,.22-i*.33),(.62,-.34,.22-i*.33),(.86,-.1,.22-i*.33)],[.17,.19,.17],Y,parent=q)
tube([(-.25,-.1,.2),(-.12,-.18,.75),(.02,-.2,1.25)],[.34,.27,.22],Y,parent=q)
tube([(-1.15,.05,-.4),(-.62,.05,-.36)],[.62,.6],clay('#d8382f'),parent=q);tube([(-.68,.03,-.36),(-.5,.03,-.35)],[.66,.62],clay('#fbf3e2'),parent=q)
lib.RAW='/tmp/tx2/';prend('pouce',-.1,.1,3.4,3.4,units=80,pitch=4,res=2.4,samples=30,ground=False)
