# Mouvement de chaque morceau d'image entre deux images : doit être le même partout et à chaque fois
import sys,numpy as np
from PIL import Image
k,step=sys.argv[1],int(sys.argv[2]);S=96 if step==2 else 64
F=[np.asarray(Image.open(f'/tmp/defile/{k}_{i:02d}.png').convert('L'),'f') for i in range(24)]
win=np.hanning(S)[:,None]*np.hanning(S)[None]
def lk(a,b):
    d=np.zeros(2)
    for it in range(12):
        ys,xs=np.mgrid[0:S,0:S].astype('f');X=xs+d[0];Y=ys+d[1];x0=np.floor(X).astype(int);y0=np.floor(Y).astype(int);fx,fy=X-x0,Y-y0
        x0+=20;y0+=20
        try:w=b[y0,x0]*(1-fx)*(1-fy)+b[y0,x0+1]*fx*(1-fy)+b[y0+1,x0]*(1-fx)*fy+b[y0+1,x0+1]*fx*fy
        except IndexError:return None
        gy,gx=np.gradient(w);e=(a-w)*win;H=np.array([[(gx*gx*win).sum(),(gx*gy*win).sum()],[(gx*gy*win).sum(),(gy*gy*win).sum()]])
        if np.linalg.det(H)<1e3:return None
        s=np.linalg.solve(H,[(gx*e).sum(),(gy*e).sum()]);d+=s
        if abs(s).max()<.005:break
    return d
H,W=F[0].shape;R=[]
for y in range(140*step//1,H-S-150*step,S):
    for x in range(30,W-S-30,S):
        D=[lk(F[i][y:y+S,x:x+S],F[i+1][y-20:y+S+20,x-20:x+S+20]) for i in range(23)]
        if all(d is not None and abs(d).max()<8 for d in D):R.append(D)
R=np.array(R);print(k,'morceaux',len(R),'moyenne',R.mean((0,1)).round(3))
print(' écart d une image à l autre (tremblement global)',R.mean(0).std(0).round(3),' max',np.abs(R.mean(0)-R.mean((0,1))).max(0).round(2))
print(' écart entre morceaux d une même image (pages mal collées)',(R-R.mean(0)).std((0,1)).round(3),' max',np.abs(R-np.median(R,0)).max((0,1)).round(2))
