# Prépare les sons du jeu : python3 tools/sons.py DOSSIER
# DOSSIER/src/<collection>/ et DOSSIER/mus|zip/ contiennent les fichiers CC0 d'OpenGameArt (voir src/snd/LICENCE.md).
# Bruitages : mono, même volume perçu, src/snd/*.mp3 (intégrés dans la page). Musiques : boucles sans coupure, src/web/mus/*.mp3.
import sys,os,glob,json,subprocess,numpy as np
D=sys.argv[1];R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');SR=44100
def read(f,ch):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,ch).copy()
def write(x,f,br):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(x.shape[1]),'-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a',br,f],input=x.astype(np.float32).tobytes(),check=True)
def lowpass(x,fc):
    X=np.fft.rfft(x,axis=0);F=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/np.sqrt(1+(F/fc)**6)[:,None],len(x),axis=0)
# nom du jeu : collection, fichier, coupe des aigus (Hz), durée maximale (s)
SFX={
 'pop1':('pop-sounds','pop3',9000,.2),'pop2':('pop-sounds','pop5',9000,.2),'pop3':('pop-sounds','pop8',9000,.2),
 'bam1':('bambou','swosh-22',8000,.3),'bam2':('bambou','swosh-11',8000,.3),'bam3':('bambou','swosh-20',8000,.3),
 'riz1':('54-casino-sound-effects-cards-dice-chips','dice-throw-1',7000,.35),'riz2':('54-casino-sound-effects-cards-dice-chips','dice-throw-2',7000,.35),
 
 'fuite':('80-cc0-rpg-sfx','spell_fire_02',5500,.7),'feu':('80-cc0-rpg-sfx','spell_fire_06',4500,.75),
 'boum1':('25-cc0-bang-firework-sfx','bang_03',5000,.6),'boum2':('25-cc0-bang-firework-sfx','bang_07',5000,.6),'boum3':('25-cc0-bang-firework-sfx','fw_06',5000,.7),'boum4':('sci-fi-sounds','explosionCrunch_000',4500,.8),'fusee':('25-cc0-bang-firework-sfx','fw_03',6500,1.1),
 'bois1':('100-cc0-metal-and-wood-sfx','wood_hit_07',7000,.2),'bois2':('100-cc0-metal-and-wood-sfx','wood_hit_08',7000,.2),'bois3':('80-cc0-rpg-sfx','wood_03',6000,.2),'bois4':('100-cc0-sfx','wooden_03',7000,.3),'bois5':('100-cc0-metal-and-wood-sfx','wood_hit_05',7000,.2),
 'craque1':('100-cc0-metal-and-wood-sfx','wood_cracking_01',6000,.2),'craque2':('75-cc0-breaking-falling-hit-sfx','bfh1_wood_breaking_03',5000,.3),
 'jeton1':('54-casino-sound-effects-cards-dice-chips','chip-lay-1',7000,.2),'jeton2':('54-casino-sound-effects-cards-dice-chips','chip-lay-3',7000,.2),'pieces':('80-cc0-rpg-sfx','item_coins_02',6500,.6),
 'jade1':('interface-sounds','glass_001',9000,.3),'jade2':('interface-sounds','glass_003',9000,.3),'gemme':('80-cc0-rpg-sfx','item_gem_01',6000,.3),
 'valide':('interface-sounds','confirmation_001',8000,.4),'goutte':('interface-sounds','drop_003',8000,.2),'non':('interface-sounds','error_008',5000,.3),
 'magie':('80-cc0-rpg-sfx','spell_01',5000,.6),'gong1':('100-cc0-sfx','gong_01',5000,1.4),'gong2':('100-cc0-sfx','gong_02',5000,1),
 'rugit':('80-cc0-rpg-sfx','creature_roar_02',5000,.9),'drone':('sci-fi-sounds','spaceEngineSmall_001',3500,1.2),
 'coffre':('100-cc0-sfx','wooded_box_open',6000,.4),'metal':('100-cc0-metal-and-wood-sfx','metal_hit_02',5000,.4),'ressort':('100-cc0-sfx','spring_03',5000,.5),'tissu':('50-rpg-sound-effects','cloth1',5000,.4),
 **{k:('85-short-music-jingles','jingles_'+v,9000,1.6) for k,v in {'j_gagne':'PIZZA10','j_gagne2':'STEEL10','j_grand':'PIZZA02','j_pas':'PIZZA12','j_perdu':'PIZZA14','j_fusion':'STEEL08','j_fete':'STEEL02','j_voleur':'PIZZA00','j_arrive':'PIZZA15'}.items()}}
def sfx(n,p,f,fc,mx):
    g=[q for q in glob.glob(f'{D}/src/{p}/{f}.*')];x=read(sorted(g)[0],1);e=np.convolve(x[:,0]**2,np.ones(220)/220,'same');i=np.where(e>e.max()*.002)[0]
    x=x[max(0,i[0]-60):i[-1]+1500][:int(mx*SR)];x=lowpass(np.pad(x,((0,2000),(0,0))),fc);k=min(1200,len(x)//3);x[-k:]*=np.linspace(1,0,k)[:,None]
    w=2205;m=np.convolve(x[:,0]**2,np.ones(w)/w,'same').max();x*=min(.13/np.sqrt(m),.9/abs(x).max());write(x,f'{R}/src/snd/{n}.mp3','64k')
# Musiques : fichier, début, fin (s) ou None, fondu de raccord (s). Le début et la fin se superposent dans le fichier même,
# puis 0,1 s de boucle est répétée de chaque côté : le lecteur boucle entre ces bords sans jamais tomber sur un silence de MP3.
MUS={'aventure':('mus/hot-springs-town~2.flac',0,None,0),'clairiere':('zip/kokopellis-labyrinth-theme/*Loop.wav',0,None,0),'voyage':('zip/bard-loop.wav',0,None,0),
 'action':('mus/krakatoa.ogg',0,None,0),'combat':('zip/determined-pursuit-epic-orchestra-loop.wav',0,None,0),'boss':('mus/cinematic-percussion-loop.wav',0,None,0),'pagode':('zip/the-forest-of-no-memory.wav',0,None,2)}
def mus(n,f,a,b,xf):
    x=read(glob.glob(f'{D}/{f}')[0],2)[int(a*SR):int(b*SR) if b else None]
    if xf:
        k=int(xf*SR);t=np.linspace(0,np.pi/2,k)[:,None];tail=x[-k:];x=x[:-k];x[:k]=x[:k]*np.sin(t)+tail*np.cos(t)
    x*=min(.11/np.sqrt((x**2).mean()),.93/abs(x).max());k=int(.1*SR);L=len(x);write(np.concatenate([x[-k:],x,x[:k]]),f'{R}/src/web/mus/{n}.mp3','112k');return round(L/SR,5)
if __name__=='__main__':
    for n,a in SFX.items():sfx(n,*a)
    json.dump({n:mus(n,*a) for n,a in MUS.items()},open(f'{R}/src/snd/mus.json','w'))
