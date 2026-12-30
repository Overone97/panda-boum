# Finition de la salle : ciel de nuit derrière l'arche, rayons, brume et coins assombris. Puis le tout en WebP.
import numpy as np;from PIL import Image,ImageFilter
R='/home/user/raw/';I=Image.open(R+'salle_brut.png').convert('RGBA');W,H=I.size;y,x=np.mgrid[0:H,0:W].astype('f');u=x/W;v=y/H
sky=np.zeros((H,W,3),'f');t=np.clip(v/.46,0,1)[...,None];sky[:]=np.array([34,26,66])*(1-t)+np.array([196,96,88])*t
d=np.hypot((u-.5)*W/H,(v-.31));sky+=np.exp(-(d/.09)**2)[...,None]*np.array([120,110,70])
A=np.asarray(I,'f');al=A[...,3:]/255;o=A[...,:3]*al+sky*(1-al)
# Lointain noyé dans une brume violette, coins sombres
f=np.clip((.46-v)/.46,0,1)[...,None]*.34*al;o=o*(1-f)+np.array([92,66,120])*f
ray=np.zeros((H,W),'f')
for a,w,k in((-.16,.05,.9),(.02,.07,1),(.2,.045,.8)):c=.5+(v+.02)*a*W/H*4.2;ray+=k*np.exp(-((u-c)/(w*(.6+v*2)))**2)
o+=(ray*np.clip(1-v/.66,0,1)*np.clip(v/.08,0,1))[...,None]*np.array([64,46,30])
g=1-.5*np.clip(np.abs(u-.5)*2-.55,0,1)**1.4-.42*np.clip(v-.72,0,1)/.28;o*=g[...,None]
Image.fromarray(np.clip(o,0,255).astype('u1')).save(R+'salle.png');print(W,H)
a=Image.open(R+'salle_av.png').convert('RGBA');a.save(R+'salle_avant.png')
