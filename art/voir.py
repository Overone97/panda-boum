# Planche de contrôle : python3 voir.py sortie.jpg largeur fichiers...
import sys;from PIL import Image,ImageDraw
o,w,*F=sys.argv[1:];w=int(w);I=[]
for f in F:
    m=Image.open(f).convert('RGBA');m.thumbnail((w,w));I.append((m,f.split('/')[-1][:-4]))
n=max(1,1500//w);h=max(m.height for m,_ in I)+14;S=Image.new('RGB',(n*w,h*((len(I)+n-1)//n)),'#a9b98a');d=ImageDraw.Draw(S)
for i,(m,t) in enumerate(I):x,y=i%n*w,i//n*h;S.paste(m,(x,y+12),m);d.text((x+4,y),t,fill='black')
S.save(o,quality=88)
