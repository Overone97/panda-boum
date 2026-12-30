# Sons du Titan des Guildes : la musique de son antre et ses trois hurlements. python tools/sons-titan.py DOSSIER (enregistrements CC0, voir src/snd/LICENCE.md)
import sys,os,json,numpy as np
D=sys.argv[1];sys.argv[1]=D;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from sons import read,write,lowpass,R,SR
def vitesse(x,r):n=int(len(x)/r);return np.interp(np.arange(n)*r,np.arange(len(x)),x)
def bout(f,a,b,r):x=vitesse(read(f'{D}/{f}',1)[int(a*SR):int(b*SR),0],r);k=int(.05*SR);x=x/abs(x).max();x[:k]*=np.linspace(0,1,k);x[-3*k:]*=np.linspace(1,0,3*k);return x
rng=np.random.default_rng(7)
def salle(x,t=1.3):    # l'écho de la grande salle de pierre
    n=int(t*SR);h=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*4.2);h=lowpass(h[:,None],1500)[:,0];h/=np.sqrt((h**2).sum());N=len(x)+n;return np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(h,N),N)
def hurle(nom,voix,fond,duree,coup=2.6):
    L=int(duree*SR);x=np.zeros(L)
    for y,g in((bout(*voix),1.),(bout(*fond),.8)):m=min(L,len(y));x[:m]+=y[:m]*g
    x/=abs(x).max();x=np.tanh(x*coup)          # la saturation ajoute des harmoniques : le grave s'entend aussi sur un téléphone
    e=salle(x)[:L+int(.35*SR)];y=np.zeros(len(e));y[:L]=x;y+=e*.3;X=np.fft.rfft(y);F=np.fft.rfftfreq(len(y),1/SR);X*=(F/70)**2/(1+(F/70)**2)*(1+1.4*(F/260)**2/(1+(F/260)**2));y=np.fft.irfft(X,len(y));y=lowpass(y[:,None],4200)
    k=int(.45*SR);y[-k:]*=np.linspace(1,0,k)[:,None]**1.5;y*=min(.2/np.sqrt((y[:L]**2).mean()),.93/abs(y).max());write(y,f'{R}/src/snd/{nom}.mp3','64k');P=np.abs(np.fft.rfft(y[:,0]))**2;F=np.fft.rfftfreq(len(y),1/SR);print(nom,round(len(y)/SR,2),'s, centre',round((P*F).sum()/P.sum()),'Hz, au-dessus de 250 Hz',round(P[F>250].sum()/P.sum()*100),'%')
hurle('hurle1',('scrapped-troll-sounds.ogg',1.62,3.7,.6),('monster_roar.wav',0,3.4,1),2.9)
hurle('hurle2',('scrapped-troll-sounds.ogg',0,1.3,.66),('monster_roar.wav',.1,2,1.1),1.75)
hurle('grogne',('troll-roars_0.ogg',7.0,8.72,.5),('monster_roar.wav',1.5,3,.9),1.35,1.8)
# La musique : on cale début et fin sur les grands coups de tambour
x=read(f'{D}/stupid_epic_0.mp3',2);m=x.mean(1);n=441;hp=np.diff(m,prepend=0);e=np.sqrt(np.convolve(hp**2,np.ones(n)/n,'same'))[::n];d=np.maximum(0,np.diff(e));T=np.arange(len(d))*n/SR
best=max(((d[np.clip(np.round((np.arange(p0,200,per))*SR/n).astype(int),0,len(d)-1)].sum(),per,p0) for per in np.arange(1.98,2.021,.001) for p0 in np.arange(0,2,.02)));_,per,p0=best;print('coups toutes les',round(per,3),'s, à partir de',round(p0,2))
def coup(t):i=int(round((p0+round((t-p0)/per)*per)*SR));w=int(.06*SR);h=abs(hp[i-w:i+w]);return i-w+int(np.argmax(h>h.max()*.5))-60
a=coup(121);b=coup(169);seg=np.array([e[int(t*SR/n):int((t+4)*SR/n)].mean() for t in np.arange(a/SR,b/SR,4)]);print(a/SR,b/SR,seg.round(3))
y=x[a:b].copy();k=int(.012*SR);t=np.linspace(0,np.pi/2,k)[:,None];y[-k:]=y[-k:]*np.cos(t)+x[a-k:a]*np.sin(t)
y*=min(.12/np.sqrt((y**2).mean()),.93/abs(y).max());q=int(.1*SR);write(np.concatenate([y[-q:],y,y[:q]]),f'{R}/src/web/mus/antre.mp3','112k')
f=f'{R}/src/snd/mus.json';M=json.load(open(f));M['antre']=round(len(y)/SR,5);json.dump(M,open(f,'w'));print(M)
