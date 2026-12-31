# Boîte à outils des Shorts : images en pâte, titres, son calé sur la musique. Chaque vidéo décrit image(t) et ses sons (tools/pub-*.py).
import math,sys,os,json,subprocess,numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageFont,ImageChops
from multiprocessing import Pool
W,H,FPS,SR=1080,1920,60,44100;ICI=os.path.dirname(os.path.abspath(__file__))+'/../';RAW='/home/user/raw/';POL='/tmp/lilita.ttf'
out=lambda q:1-(1-min(1,max(0,q)))**3
_c={}
def spr(k,f):
    if k not in _c:_c[k]=f()
    return _c[k]
def boite(m):return m.crop(m.getchannel('A').point(lambda a:255*(a>8)).getbbox())
def img(p,w):m=boite(Image.open(p).convert('RGBA'));return m.resize((w,round(m.height*w/m.width)),Image.LANCZOS)
def ombre(m,g=30,dy=14,f=.75,c=(12,8,20,255)):
    s=Image.new('RGBA',(m.width+4*g,m.height+4*g));s.paste(Image.new('RGBA',m.size,c),(2*g,2*g+dy),m.getchannel('A').point(lambda v:int(v*f)));s=s.filter(ImageFilter.GaussianBlur(g/2));s.alpha_composite(m,(2*g,2*g));return s
def titre(p,w):return spr(('t',p,w),lambda:ombre(img(p if os.path.exists(p) else '/tmp/tx2/fr3.png',w)))
def pose(im,m,x,y,z=1,al=1,rot=0):
    if abs(z-1)>.002:m=m.resize((max(1,round(m.width*z)),max(1,round(m.height*z))),Image.BICUBIC)
    if rot:m=m.rotate(rot,Image.BICUBIC,expand=True)
    if al<1:m=m.copy();m.putalpha(m.getchannel('A').point(lambda q:int(q*al)))
    x,y=round(x-m.width/2),round(y-m.height/2);a,b,c,d=max(0,x),max(0,y),min(W,x+m.width),min(H,y+m.height)
    if a<c and b<d:im.alpha_composite(m.crop((a-x,b-y,c-x,d-y)),(a,b))
def saut(t,d=.26):
    q=t/d;return 0.02 if q<=0 else .55+.45*(1+2.2*(q-1)**3+1.2*(q-1)**2) if q<1 else 1
def police(s):return spr(('f',s),lambda:ImageFont.truetype(POL,s))
def mot(t,s,c='#ffffff',b='#3a1f14',e=None):
    # Texte plat du jeu (Lilita), avec contour : pour les noms et les compteurs
    def f():
        F=police(s);k=e or max(4,s//11);x0,y0,x1,y1=F.getbbox(t,stroke_width=k);m=Image.new('RGBA',(x1-x0+8,y1-y0+8));ImageDraw.Draw(m).text((4-x0,4-y0),t,font=F,fill=c,stroke_width=k,stroke_fill=b);return ombre(m,10,6,.6)
    return spr(('m',t,s,c,b),f)
def plan(d,i,z,c,grade=True):
    s=Image.open(f'{d}/{i:04d}.jpg').convert('RGB');w=s.width/z;h=w*H/W;x=min(max(c[0]*s.width-w/2,0),s.width-w);y=min(max(c[1]*s.height-h/2,0),s.height-h);im=s.resize((W,H),Image.LANCZOS,box=(x,y,x+w,y+h)).convert('RGBA')
    if grade:im.alpha_composite(spr('haut',lambda:Image.fromarray(np.dstack([np.full((H,W,3),(14,10,26),'u1'),np.repeat((np.clip(1-np.arange(H)/760,0,1)**1.3*120).astype('u1')[:,None],W,1)]),'RGBA')))
    return im
def rayons(a,b,n=12,cy=960,claire=.5):
    # Fond à rayons : couleur du bord, couleur du centre
    def f():
        yy,xx=np.mgrid[0:H,0:W].astype('f');r=np.hypot(xx-540,yy-cy);t=np.arctan2(yy-cy,xx-540);k=np.clip(1-r/1250,0,1)[...,None];A,B=[np.array([int(q[i:i+2],16) for i in(1,3,5)],'f') for q in(a,b)]
        v=A*(1-k)+B*k;v+=(255-v)*(np.clip(np.sin(t*n)*6+.5,0,1)*(.10+.10*k[...,0])*claire*2)[...,None];return Image.fromarray(v.clip(0,255).astype('u1')).convert('RGBA')
    return spr(('r',a,b,n),f)
def lueur(c,r):
    def f():
        yy,xx=np.mgrid[0:2*r,0:2*r]-r;R=np.hypot(xx,yy)/r;return Image.fromarray(np.dstack([np.full((2*r,2*r,3),tuple(int(c[i:i+2],16) for i in(1,3,5)),'u1'),(np.clip(1-R,0,1)**1.6*255).astype('u1')]),'RGBA')
    return spr(('l',c,r),f)
def lit(f):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').reshape(-1,2)
class Son:
    def __init__(s,fin):s.fin=fin;s.M=np.zeros((round(fin*SR)+SR*5,2),'f4');s.B={};s.creux=[]
    def joue(s,k,v,r,t):
        if k not in s.B:s.B[k]=lit(f'{ICI}src/snd/{k}.mp3')
        b=s.B[k];n=int(len(b)/r);a=max(0,int(t*SR));n=min(n,len(s.M)-a)
        if n>0:s.M[a:a+n]+=np.stack([np.interp(np.arange(n)*r,np.arange(len(b)),b[:,c]) for c in(0,1)],1)*v
    def plan(s,d,t0,duree,v=1,sauf=()):
        for k,g,r,t in json.load(open(f'{d}/sons.json')):
            if t<=duree and k not in sauf:s.joue(k,g*v,r,t0+t)
    def duck(s,t,q=.4,d=.5):s.creux.append((t,q,d))
    def rends(s,f,mus,debut,vol,gain=1.7,courbe=None,raw=None):
        n=round(s.fin*SR);m=lit(mus);a=round(debut*SR);m=m[a:a+n];m=np.pad(m,((0,n-len(m)),(0,0)))*vol/(np.sqrt((m**2).mean())+1e-6)*.11;t=np.arange(n)/SR;g=np.ones(n,'f4')
        if courbe:g*=np.interp(t,*zip(*courbe))
        for a,q,d in s.creux:g*=1-(1-q)*np.where(t>=a,np.exp(-np.maximum(0,t-a)/d),np.exp(-np.maximum(0,a-t)/.02))
        M=s.M[:n]
        print('bruitages/musique par seconde',' '.join('%.2f/%.2f'%(np.sqrt((M[i*SR:(i+1)*SR]**2).mean()),np.sqrt(((m*g[:,None])[i*SR:(i+1)*SR]**2).mean())) for i in range(int(s.fin))))
        M=M+m*g[:,None];k=round(.1*SR);M[-k:]*=np.linspace(1,0,k)[:,None];(np.tanh(M*gain)*.86).astype('<f4').tofile(f)
_I=None
def _img(n):return _I(n/FPS+1e-6).convert('RGB')
def _part(a):
    f,n0,n1=a;p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','ultrafast','-qp','8','-threads','1',f],stdin=subprocess.PIPE)
    for n in range(n0,n1):p.stdin.write(_img(n).tobytes())
    p.stdin.close();p.wait();return f
def monte(image,son,fin,OUT,frames=None):
    """image(t) donne une image ; son(fichier) écrit la bande-son ; frames = liste d'instants pour une planche d'essai"""
    global _I;_I=image
    if frames:
        w=270;o=Image.new('RGB',(w*min(8,len(frames)),480*-(-len(frames)//8)))
        with Pool(4) as p:
            for i,m in enumerate(p.map(_img,[round(x*FPS) for x in frames])):o.paste(m.resize((w,480),Image.LANCZOS),(i%8*w,i//8*480))
        o.save(OUT,quality=88);return
    N=round(fin*FPS);c=np.linspace(0,N,9).astype(int)
    with Pool(4) as p:F=p.map(_part,[(f'{OUT}.{j}.mkv',c[j],c[j+1]) for j in range(8)],chunksize=1)
    son(OUT+'.raw');open(OUT+'.txt','w').write(''.join(f"file '{os.path.abspath(f)}'\n" for f in F))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',OUT+'.txt','-f','f32le','-ar',str(SR),'-ac','2','-i',OUT+'.raw','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-ar','48000','-c:v','libx264','-preset','medium','-crf','18','-profile:v','high','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',OUT],check=True)
    for f in F+[OUT+'.txt',OUT+'.raw']:os.remove(f)
