# 2e Short : l'accroche « Arrête de scroller ! », puis le même corps que le premier, resserré. python tools/short2-montage.py langue plans textes sortie.mp4 [image,image,…]
import math,sys,os,json,subprocess,numpy as np
from PIL import Image,ImageFilter,ImageDraw
from multiprocessing import Pool
LG,SRC,TX,OUT=sys.argv[1:5];ICI=os.path.dirname(os.path.abspath(__file__))+'/../';RAW='/home/user/raw/';ARME='/home/user/raw/w_patate_10.png';HERO='/mnt/project-files/panda/short-youtube/sources/hero.png'
W,H,FPS=1080,1920,60;SR=44100
# plan, début, durée, texte, zoom de départ et d'arrivée, centre visé
# plan, début, durée, texte, zoom, centre
D=dict(stop=0,stp=1.1,seul=2.15,fusion=3.75,brigade=6.75,mondes=8.25,titan=9.75,fin=12.25);FI=D['fin']
P=[('stop',0,1.1,8,1.3,1.42,(.5,.36)),('stp',1.1,1.05,9,1.42,1.5,(.5,.36)),('seul',2.15,1.6,10,1.02,1.12,(.5,.43)),('fusion',3.75,3,2,1.5,1.5,None),('brigade',6.75,1.5,3,1.62,1.45,(.47,.385))]
MO=('monde1','monde2','monde4','monde6','monde9','monde10');P+=[(m,8.25+i*.25,.25,4,1.36,1.5,(.6,.35)) for i,m in enumerate(MO)]+[('titan',9.75,2.5,5,1.02,1.14,(.5,.43)),('fin',12.25,2.7,6,1,1,None)]
FIN=14.95;N=round(FIN*FPS);PAN=os.environ.get('PANDA','/tmp/st/');DEC=20;S=json.load(open(f'{SRC}/fusion/suivi.json'))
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
        pose(im,nu(1,1200),260+u*14,1720);pose(im,nu(2,1200),900-u*14,1800);pose(im,nu(1,1300),420,1900)
        pose(im,spr('hero',lambda:img(HERO,540)),540-(1-e)*620,745+(1-e)*420+b)
        pose(im,spr('logo',lambda:img(RAW+'ov_titre.png',700)),540,270,saut(u))
        # Trois messages l'un après l'autre, en grand : jouer, où est le lien, le like
        if .12<u<1.0:pose(im,texte(6,800),520,1235,saut(u-.12))
        if u>=1.0:pose(im,texte(13,900),510,1200,saut(u-1.0))
        if u>1.75:pose(im,texte(12,720),430,1478,saut(u-1.75));w=u-1.75;pose(im,spr('pouce',lambda:img(f'{TX}/pouce.png',185)),893,1452,saut(w)*(1+.1*max(0,math.sin(w*9))))
    else:
        s=Image.open(f'{SRC}/titan/{DEC+n:04d}.jpg' if k in('stop','stp') else f'{SRC}/{k}/{i:04d}.jpg').convert('RGB');q=u/d;z=z0+(z1-z0)*q
        if t0 and k not in('stp','monde2','monde4','monde6','monde9','monde10'):z*=1+.12*(1-out(u/.2))
        if k=='fusion':
            T=S['T0'];v=[u*FPS-(a+(b-a)*.8) for a,b in zip(T,T[1:])];v=[x for x in v if x>=0];der=len(v)==len(T)-1
            if v:z*=1+.07*np.exp(-v[-1]/5)
            if der:z*=1+.35*out(v[-1]/14)
            hh=S['W']*16/9;x,y=CEN[i];c=(x/S['W'],(y/hh)-.055*(1.5/z))
        w=s.width/z;h=w*H/W;x=min(max(c[0]*s.width-w/2,0),s.width-w);y=min(max(c[1]*s.height-h/2,0),s.height-h)
        im=s.resize((W,H),Image.LANCZOS,box=(x,y,x+w,y+h)).convert('RGBA')
        im.alpha_composite(spr('haut',lambda:Image.fromarray(np.dstack([np.full((H,W,3),(14,10,26),'u1'),np.repeat((np.clip(1-np.arange(H)/760,0,1)**1.3*120).astype('u1')[:,None],W,1)]),'RGBA')))
        if k in('stop','stp'):
            im=Image.blend(im,Image.new('RGBA',im.size,(24,14,48,255)),.34);im=accroche(im,k,u,d)
        if k=='fusion':
            # Le haut du panneau s'efface derrière le texte ; la dernière arme sort en grand
            g=im.crop((0,0,W,700)).resize((108,70)).filter(ImageFilter.GaussianBlur(3)).resize((W,700),Image.BICUBIC);im.paste(g,(0,0),spr('mq',lambda:Image.fromarray(np.repeat((np.clip((640-np.arange(700))/160,0,1)*255).astype('u1')[:,None],W,1))));im.alpha_composite(spr('haut2',lambda:Image.fromarray(np.dstack([np.full((H,W,3),(40,20,60),'u1'),np.repeat((np.clip((640-np.arange(H))/200,0,1)*120).astype('u1')[:,None],W,1)]),'RGBA')))
            if der:
                im=Image.blend(im,Image.new('RGBA',im.size,(46,24,96,255)),.62*out(v[-1]/8));e=v[-1]/60
                def halo():
                    yy,xx=np.mgrid[0:1400,0:1400]-700;R=np.hypot(xx,yy);A=np.arctan2(yy,xx);a=np.clip(np.sin(A*12)*4+.5,0,1)*np.clip(1-R/690,0,1)*.6+np.exp(-(R/260)**2)*.8;return Image.fromarray(np.dstack([np.full((1400,1400,3),(214,190,255),'u1'),(a.clip(0,1)*255).astype('u1')]),'RGBA')
                pose(im,spr('halo',halo).rotate(e*50,resample=Image.BICUBIC),540,1130,min(1,.5+e*3));pose(im,spr('arme',lambda:img(ARME,880)),540,1130,saut(e))
        # Un éclat clair très court au changement de chapitre
        f=.45*(1-u/.1) if t0 and u<.1 and k not in('stp','monde2','monde4','monde6','monde9','monde10') else 0
        if f>0:im=Image.blend(im,Image.new('RGBA',im.size,(255,250,235,255)),f)
        ut=t-8.25 if tx==4 else u;zz=1+.1*(1-out(ut/.2)) if tx==8 else saut(ut);pose(im,texte(tx,900 if tx in(8,9) else 800 if tx in(5,10) else 860),530,330 if tx in(8,9) else 265 if tx in(5,10) else 310,zz)
    return im.convert('RGB')
def accroche(im,k,u,d):
    # Le panda tend la patte vers le spectateur (à gauche : les boutons de YouTube couvrent la droite), puis joint les mains ; il file vers le bas à la fin
    pan=lambda f:spr(('p',f),lambda:(lambda m:m.resize((1960,2262),Image.LANCZOS))(Image.open(f'{PAN}{f}.png').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT)))
    if k=='stop':
        L=['stop040','stop060','stop080','stop095','stop108','stop103'];i=int(u*FPS/2.4);f=L[i] if i<6 else ('stop103','stop108')[int((u-.24)*5.5)%2];z=1+.05*out(u/d);y=1180
    else:
        L=['stp000','stp050','stp100'];f=L[min(2,int(u*FPS/4))];z=.98+.05*out(u/d)+.012*math.sin(u*16);y=1180+max(0,u-(d-.16))**2*52000
    pose(im,pan(f),620+130*out(u/.2) if k=='stop' else 545,y+90,z);return im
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
        if k in('fin','stop','stp'):continue
        for s,v,r,t in json.load(open(f'{SRC}/{k}/sons.json')):
            if t>d or s in('gong1','rugit') and k.startswith('monde') and t<.1:continue
            if k=='fusion':
                if s not in('j_fusion','magie','bois4','goutte') or v==.2:continue
                if s=='j_fusion':fus+=1
                if s in('j_fusion','magie'):r*=2**((fus-1)*1.0/12);v*=1.15
            joue(s,v*(1.5 if k=='fusion' else 1.15),r,t0+t)
    # Accroche : gros choc dès la première image, petit silence pour la supplique, puis le Titan
    joue('boum4',1.0,.75,0);joue('gong2',.5,1.2,0);joue('fuite',.5,1.2,0);joue('boum3',.6,.9,.42);joue('pop1',.7,1,1.12);joue('pop2',.6,1.15,1.34);joue('fuite',.5,1.3,1.98)
    joue('hurle1',1.0,1,2.15);joue('boum4',1.0,.7,3.3);joue('boum3',.8,.6,3.3);joue('hurle2',.9,.8,10.95);joue('boum4',1.0,.6,10.99);joue('boum4',.8,.55,11.65)
    for t in(2.15,3.75,6.75,8.25,9.75,12.25):joue('fuite',.35,.8,t-.08)
    joue('j_gagne',.55,1,12.3);joue('gong2',.3,1,12.25);joue('pop1',.5,1,12.39);joue('pop2',.5,1.1,13.27);joue('pop2',.6,1.25,14.02);joue('goutte',.5,1.2,14.05)
    m=lit(ICI+'src/web/mus/antre.mp3');a=round(4.335*SR);m=m[a:a+round(FIN*SR)];M=M[:round(FIN*SR)];g=np.ones(len(m),'f4');t=np.arange(len(m))/SR;g*=np.interp(t,[0,1.05,1.12,2.1,2.18,3.25,3.31,3.65,3.75,FIN],[.8,.8,.18,.18,.6,.7,.15,.25,1,1])
    for a,q,d in((6.25,.6,.4),(10.97,.35,.8),(12.25,.6,.3)):g*=1-(1-q)*np.where(t>=a,np.exp(-np.maximum(0,t-a)/d),np.exp(-np.maximum(0,a-t)/.02))
    print('bruitages / musique',[(round(float(np.sqrt((M[int(a*SR):int(b*SR)]**2).mean())),3),round(float(np.sqrt(((m*g[:,None]*.6)[int(a*SR):int(b*SR)]**2).mean())),3)) for a,b in((0,1),(1.15,2.1),(2.15,3.7),(3.75,6.7),(6.75,8.2),(8.25,9.7),(9.75,12.2),(12.25,14.9))]);M=M+m*g[:,None]*.6
    n=round(.12*SR);M[-n:]*=np.linspace(1,0,n)[:,None];M=np.tanh(M*float(os.environ.get('GAIN','1.7')))*.86;M.astype('<f4').tofile(OUT+'.raw')
def mini():
    # Miniature : la même image de départ, titre dans la zone gardée par le recadrage 3:4 de YouTube
    s=Image.open(f'{SRC}/titan/0040.jpg').convert('RGB');h=s.height/1.25;w=h*W/H;im=s.resize((W,H),Image.LANCZOS,box=((s.width-w)/2,0,(s.width+w)/2,h)).convert('RGBA');im=Image.blend(im,Image.new('RGBA',im.size,(24,14,48,255)),.3)
    pose(im,Image.open(f'{PAN}stop095.png').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT).resize((1820,2100),Image.LANCZOS),700,1400);pose(im,texte(8,930),535,470);return im.convert('RGB')
if __name__=='__main__':
    if OUT.endswith('mini.jpg'):mini().save(OUT,quality=94);sys.exit()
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
