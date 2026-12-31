# Monte le Short à partir des plans de tools/short.mjs. python tools/short-montage.py langue plans textes sortie.mp4 [image,image,…]
import sys,os,json,subprocess,numpy as np
from PIL import Image,ImageFilter,ImageDraw
from multiprocessing import Pool
LG,SRC,TX,OUT=sys.argv[1:5];ICI=os.path.dirname(os.path.abspath(__file__))+'/../';RAW='/home/user/raw/';ARME='/home/user/raw/w_patate_10.png';HERO='/mnt/project-files/panda/short-youtube/sources/hero.png'
W,H,FPS=1080,1920,60;SR=44100
# plan, début, durée, texte, zoom de départ et d'arrivée, centre visé
P=[('seul',0,2,1,1.02,1.12,(.5,.43)),('fusion',2,3,2,1.5,1.5,None),('brigade',5,2,3,1.62,1.45,(.47,.385))]
P+=[(m,7+i*.5,.5,4,1.36,1.5,(.6,.35)) for i,m in enumerate(('monde1','monde2','monde4','monde6','monde9','monde10'))]+[('titan',10,2.5,5,1.02,1.14,(.5,.43)),('fin',12.5,2.4,6,1,1,None)]
FIN=14.9;N=round(FIN*FPS);S=json.load(open(f'{SRC}/fusion/suivi.json'))
out=lambda q:1-(1-min(1,max(0,q)))**3
def boite(m):return m.crop(m.getchannel('A').point(lambda a:255*(a>8)).getbbox())
def img(p,w):m=boite(Image.open(p).convert('RGBA'));return m.resize((w,round(m.height*w/m.width)),Image.LANCZOS)
_c={}
def spr(k,f):
    if k not in _c:_c[k]=f()
    return _c[k]
def texte(n,w):
    def f():
        m=img(f'{TX}/{LG}{n}.png',w);g=30;s=Image.new('RGBA',(m.width+4*g,m.height+4*g));a=m.getchannel('A').point(lambda v:int(v*.75));s.paste(Image.new('RGBA',m.size,(12,8,20,255)),(2*g,2*g+14),a);s=s.filter(ImageFilter.GaussianBlur(14));s.alpha_composite(m,(2*g,2*g));return s
    return spr(('t',n,w),f)
def pose(im,m,x,y,z=1,al=1):
    if abs(z-1)>.002:m=m.resize((max(1,round(m.width*z)),max(1,round(m.height*z))),Image.BICUBIC)
    if al<1:m=m.copy();m.putalpha(m.getchannel('A').point(lambda q:int(q*al)))
    x,y=round(x-m.width/2),round(y-m.height/2);l=Image.new('RGBA',im.size);l.paste(m,(x,y));im.alpha_composite(l)
def saut(t):# arrive en rebondissant, une seule fois
    q=t/.26
    return .55+.45*(1+2.2*(q-1)**3+1.2*(q-1)**2) if q<1 else 1
CEN=[]
def centres():
    c=None;L=S['suivi'];last=None
    for i in range(400):
        v=L[i] if i<len(L) and L[i] else last;last=v
        c=v if c is None else [c[0]+(v[0]-c[0])*.09,c[1]+(v[1]-c[1])*.09];CEN.append(list(c))
def ciel():
    yy,xx=np.mgrid[0:H,0:W].astype('f');t=(yy/H)[...,None];a,b,c=[np.array(k,'f') for k in((18,92,200),(64,170,245),(190,238,255))];bg=np.where(t<.55,a+(b-a)*t/.55,b+(c-b)*(t-.55)/.45)
    r=np.hypot(xx-540,yy-880);th=np.arctan2(yy-880,xx-540);k=(np.clip(np.sin(th*13)*5+.5,0,1)*np.clip(1-r/1400,0,1)*.24+np.exp(-(r/450)**2)*.75)[...,None].clip(0,1);return Image.fromarray((bg*(1-k)+np.array([255,247,205],'f')*k).clip(0,255).astype('u1')).convert('RGBA')
def image(n):
    if not CEN:centres()
    t=n/FPS+1e-6;p=[q for q in P if t>=q[1]][-1];k,t0,d,tx,z0,z1,c=p;u=t-t0;i=round(u*FPS)
    if k=='fin':
        im=spr('ciel',ciel).copy();nu=lambda j,w:spr(('n',j,w),lambda:img(f'{RAW}ov_nuage{j}.png',w))
        pose(im,nu(2,520),1000-u*26,650);pose(im,nu(1,460),60+u*22,940)
        e=out((u+.06)/.4);b=np.sin(u*3.2)*12
        pose(im,spr('hero',lambda:img(HERO,680)),545-(1-e)*620,915+(1-e)*420+b)
        pose(im,nu(1,1200),260+u*14,1720);pose(im,nu(2,1200),900-u*14,1800);pose(im,nu(1,1300),420,1900)
        pose(im,spr('logo',lambda:img(RAW+'ov_titre.png',820)),540,285,saut(u))
        if u>.42:pose(im,texte(6,760),530,1330,saut(u-.42))
        if u>.85:pose(im,texte(7,740),530,1530 if LG=='fr' else 1545,saut(u-.85))
    else:
        s=Image.open(f'{SRC}/{k}/{i:04d}.jpg').convert('RGB');q=u/d;z=z0+(z1-z0)*q
        if t0 and k not in('monde2','monde4','monde6','monde9','monde10'):z*=1+.12*(1-out(u/.2))
        if k=='fusion':
            T=S['T0'];v=[u*FPS-(a+(b-a)*.8) for a,b in zip(T,T[1:])];v=[x for x in v if x>=0];der=len(v)==len(T)-1
            if v:z*=1+.07*np.exp(-v[-1]/5)
            if der:z*=1+.35*out(v[-1]/14)
            hh=S['W']*16/9;x,y=CEN[i];c=(x/S['W'],(y/hh)-.055*(1.5/z))
        w=s.width/z;h=w*H/W;x=min(max(c[0]*s.width-w/2,0),s.width-w);y=min(max(c[1]*s.height-h/2,0),s.height-h)
        im=s.resize((W,H),Image.LANCZOS,box=(x,y,x+w,y+h)).convert('RGBA')
        im.alpha_composite(spr('haut',lambda:Image.fromarray(np.dstack([np.full((H,W,3),(14,10,26),'u1'),np.repeat((np.clip(1-np.arange(H)/760,0,1)**1.3*120).astype('u1')[:,None],W,1)]),'RGBA')))
        if k=='fusion':
            # Le haut du panneau s'efface derrière le texte ; la dernière arme sort en grand
            g=im.crop((0,0,W,700)).resize((108,70)).filter(ImageFilter.GaussianBlur(3)).resize((W,700),Image.BICUBIC);im.paste(g,(0,0),spr('mq',lambda:Image.fromarray(np.repeat((np.clip((640-np.arange(700))/160,0,1)*255).astype('u1')[:,None],W,1))));im.alpha_composite(spr('haut2',lambda:Image.fromarray(np.dstack([np.full((H,W,3),(40,20,60),'u1'),np.repeat((np.clip((640-np.arange(H))/200,0,1)*120).astype('u1')[:,None],W,1)]),'RGBA')))
            if der:
                im=Image.blend(im,Image.new('RGBA',im.size,(46,24,96,255)),.62*out(v[-1]/8));e=v[-1]/60
                def halo():
                    yy,xx=np.mgrid[0:1400,0:1400]-700;R=np.hypot(xx,yy);A=np.arctan2(yy,xx);a=np.clip(np.sin(A*12)*4+.5,0,1)*np.clip(1-R/690,0,1)*.6+np.exp(-(R/260)**2)*.8;return Image.fromarray(np.dstack([np.full((1400,1400,3),(214,190,255),'u1'),(a.clip(0,1)*255).astype('u1')]),'RGBA')
                pose(im,spr('halo',halo).rotate(e*50,resample=Image.BICUBIC),540,1130,min(1,.5+e*3));pose(im,spr('arme',lambda:img(ARME,880)),540,1130,saut(e))
        # Un éclat clair très court au changement de chapitre
        f=.45*(1-u/.1) if t0 and u<.1 and k not in('monde2','monde4','monde6','monde9','monde10') else 0
        if f>0:im=Image.blend(im,Image.new('RGBA',im.size,(255,250,235,255)),f)
        ut=t-7 if tx==4 else u;zz=1+.1*(1-out(ut/.3)) if tx==1 else saut(ut);pose(im,texte(tx,800 if tx in(1,5) else 860),530,265 if tx in(1,5) else 310,zz)
    return im.convert('RGB')
def part(a):
    j,n0,n1=a;f=f'{OUT}.{j}.mkv';p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','ultrafast','-qp','8','-threads','1',f],stdin=subprocess.PIPE)
    for n in range(n0,n1):p.stdin.write(image(n).tobytes())
    p.stdin.close();p.wait();return f
def lit(f):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').reshape(-1,2)
def son():
    M=np.zeros((round(FIN*SR)+SR*4,2),'f4');B={}
    def joue(k,v,r,t):
        if k not in B:B[k]=lit(f'{ICI}src/snd/{k}.mp3')
        b=B[k];n=int(len(b)/r);y=np.stack([np.interp(np.arange(n)*r,np.arange(len(b)),b[:,c]) for c in(0,1)],1);a=int(t*SR);n=min(n,len(M)-a);M[a:a+n]+=y[:n]*v
    fus=0
    for k,t0,d,*_ in P:
        if k=='fin':continue
        for s,v,r,t in json.load(open(f'{SRC}/{k}/sons.json')):
            if t>d or s in('gong1','rugit') and k.startswith('monde') and t<.1:continue
            if k=='fusion':
                if s not in('j_fusion','magie','bois4','goutte') or v==.2:continue
                if s=='j_fusion':fus+=1
                if s in('j_fusion','magie'):r*=2**((fus-1)*1.0/12);v*=1.15
            joue(s,v*(1.5 if k=='fusion' else 1.15),r,t0+t)
    joue('hurle1',1.0,1,.0);joue('boum4',1.0,.7,1.15);joue('boum3',.8,.6,1.15);joue('hurle2',.9,.8,11.2);joue('boum4',1.0,.6,11.24);joue('boum4',.8,.55,11.9)
    for t in(2,5,7,10,12.5):joue('fuite',.35,.8,t-.08)
    joue('j_gagne',.55,1,12.55);joue('gong2',.3,1,12.5);joue('pop1',.5,1,12.92);joue('pop2',.5,1.1,13.35)
    m=lit(ICI+'src/web/mus/antre.mp3');a=round((6.085)*SR);m=m[a:a+round(FIN*SR)];M=M[:round(FIN*SR)];g=np.ones(len(m),'f4');t=np.arange(len(m))/SR;g*=np.interp(t,[0,1.1,1.16,1.9,2.0,FIN],[.42,.5,.12,.25,1,1])
    # La musique s'efface sous les gros impacts, puis revient
    for a,q,d in((4.5,.6,.4),(11.22,.35,.8),(12.5,.6,.3)):g*=1-(1-q)*np.where(t>=a,np.exp(-np.maximum(0,t-a)/d),np.exp(-np.maximum(0,a-t)/.02))
    print('bruitages / musique',[(round(float(np.sqrt((M[int(a*SR):int(b*SR)]**2).mean())),3),round(float(np.sqrt(((m*g[:,None]*.6)[int(a*SR):int(b*SR)]**2).mean())),3)) for a,b in((0,1.1),(1.15,2),(2,5),(5,7),(7,10),(10,12.5),(12.5,14.9))]);M=M+m*g[:,None]*.6
    n=round(.12*SR);M[-n:]*=np.linspace(1,0,n)[:,None];M=np.tanh(M*float(os.environ.get('GAIN','1.7')))*.86;M.astype('<f4').tofile(OUT+'.raw')
if __name__=='__main__':
    if len(sys.argv)>5:
        F=[int(x) for x in sys.argv[5].split(',')];w=300;o=Image.new('RGB',(w*min(8,len(F)),533*-(-len(F)//8)))
        with Pool(4) as p:
            for i,m in enumerate(p.map(image,F)):o.paste(m.resize((w,533)),(i%8*w,i//8*533))
        o.save(OUT,quality=88);sys.exit()
    if os.environ.get('SON'):# ne refait que la bande-son
        son();subprocess.run(['ffmpeg','-loglevel','error','-y','-i',os.environ['SON'],'-f','f32le','-ar',str(SR),'-ac','2','-i',OUT+'.raw','-map','0:v','-map','1:a','-c:v','copy','-ar','48000','-c:a','aac','-b:a','256k','-movflags','+faststart',OUT],check=True);os.remove(OUT+'.raw');sys.exit()
    c=np.linspace(0,N,5).astype(int)
    with Pool(4) as p:F=p.map(part,[(j,c[j],c[j+1]) for j in range(4)])
    son();open(OUT+'.txt','w').write(''.join(f"file '{os.path.abspath(f)}'\n" for f in F))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',OUT+'.txt','-f','f32le','-ar',str(SR),'-ac','2','-i',OUT+'.raw','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-ar','48000','-c:v','libx264','-preset','medium','-crf','17','-profile:v','high','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',OUT],check=True)
    for f in F+[OUT+'.txt',OUT+'.raw']:os.remove(f)
