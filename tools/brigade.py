# Thème de la Brigade (Suno, fourni par Alan) : un début joué une fois, puis une boucle sans coupure. python brigade.py musique.mp3
import sys,json,subprocess,os,numpy as np
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');SR=44100
x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',sys.argv[1],'-map','0:a','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').reshape(-1,2)
D,A,B,F=7.48,24.38,104.14,.5;n=lambda s:round(s*SR)
# Recale la fin de boucle sur le début, au plus près de la même attaque
m=x.mean(1);e=np.convolve(np.abs(m),np.ones(200)/200,'same')[::50];w=lambda s:e[n(s-1.5)//50:n(s+1.5)//50];r=w(A)-w(A).mean();best=max(np.arange(-60,61),key=lambda k:float((r*(lambda v:v-v.mean())(e[n(B-1.5)//50+k:n(B-1.5)//50+k+len(r)])).sum()));b=n(B)+best*50;a=n(A);print('recalage ms',best*50/SR*1000)
y=x[n(D):b].copy();f=n(F);t=np.clip(np.linspace(0,1.3,f),0,1)[:,None];y[-f:]=y[-f:]*np.cos(t*np.pi/2)+x[a-f:a]*np.sin(t*np.pi/2);k=n(.1);y=np.concatenate([np.zeros((k,2),'f4'),y,x[a:a+k]]);g=n(.03);y[k:k+g]*=np.linspace(0,1,g)[:,None]
y*=min(.11/np.sqrt((y**2).mean()),.93/abs(y).max());subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-map_metadata','-1','-b:a','112k',R+'/src/web/mus/brigade.mp3'],input=y.astype('<f4').tobytes(),check=True)
J=R+'/src/snd/mus.json';M=json.load(open(J));M['brigade']=[round(A-D,5),round((b-a)/SR,5)];json.dump(M,open(J,'w'));print(M['brigade'],os.path.getsize(R+'/src/web/mus/brigade.mp3')//1024,'Ko')
