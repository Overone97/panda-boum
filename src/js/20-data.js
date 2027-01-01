// Règles et chiffres du jeu
const WORLDS=[
 {n:'Forêt de bambous',boss:'sanglier',bam:['#7cc243','#b7ec76','#559a30','#6fbf44'],ex:'',ground:'#a9d96c',tuft:'#7fb84a',far:'#6fae4a',bank:'#4c8a3c',cliff:'#8a5836',low:'#c98d56'},
 {n:'Marché de nuit',boss:'singe',bam:['#5a9e8f','#93d9c4','#3c7568','#58b28c'],ex:lamp,ground:'#7b6bb5',tuft:'#9a8ad6',far:'#40356f',bank:'#2f2755',cliff:'#3c3168',low:'#584a8f'},
 {n:'Montagne enneigée',boss:'yeti',bam:['#7fc4c9','#c9f3f2','#4f97a3','#8bd0c4'],ex:snow,ground:'#e6f3fb',tuft:'#b9d6e8',far:'#a7cbe4',bank:'#7ba6c9',cliff:'#6d8fb3',low:'#a9c4dd'},
 {n:'Temple oublié',boss:'lion',bam:['#d9a441','#ffe08a','#a8742a','#8fae4a'],ex:seal,ground:'#e8cf9b',tuft:'#c9a868',far:'#7f9a62',bank:'#5c7a4c',cliff:'#8d7a66',low:'#bca88b'},
 {n:'Volcan',boss:'lave',bam:['#5c4450','#8f6f7c','#3b2b35','#e8623a'],ex:ember,ground:'#c96f6a',tuft:'#a34f52',far:'#6b2f3a',bank:'#4a222d',cliff:'#3a2230',low:'#6e3540'},
 {n:'Marais aux champignons',boss:'crapaud',bam:['#a56bb5','#d9a6e6','#7a4a8c','#e8893a'],ex:'',ground:'#5f9284',tuft:'#6fae92',far:'#3a3f5c',bank:'#2d3049',cliff:'#553a5c',low:'#6a4a6c'},
 {n:'Lagon de corail',boss:'kraken',bam:['#f0806a','#ffc0a4','#c85a50','#2fa58f'],ex:'',ground:'#f0dcae',tuft:'#5fbfa8',far:'#2f9aa8',bank:'#25859a',cliff:'#d9786c',low:'#f0a58a'},
 {n:'Cité des nuages',boss:'phenix',bam:['#8f7fe0','#c4b8ff','#6a5abf','#ff9ec0'],ex:'',ground:'#fbeaf2',tuft:'#c9a4dc',far:'#8a9ee0',bank:'#7488d0',cliff:'#b8a8e0',low:'#d8c4ec'},
 {n:'Vallée d\'automne',boss:'renard',bam:['#98a03e','#f2b53a','#858f38','#f0802e'],ex:'',ground:'#cf9a4e',tuft:'#d0662e',far:'#8a4a2c',bank:'#6e3a26',cliff:'#8f4630',low:'#b97c3e'},
 {n:'Royaume des sucreries',boss:'guimauve',bam:['#e8455c','#fff6ea','#d8384f','#6aa8e8'],ex:'',ground:'#bfe6d2',tuft:'#7fcfae',far:'#ec9ab8',bank:'#d97a9e',cliff:'#7a4630',low:'#f2cf98'},
 {n:'Cité mécanique',boss:'vapeur',bam:['#cf7f45','#f0c04f','#b96d3a','#eef2f2'],ex:'',ground:'#87979c',tuft:'#c98a4a',far:'#454f63',bank:'#363e50',cliff:'#7a4a34',low:'#a8643a'}];
// La mine : une grotte à cristaux, hors des mondes de l'aventure
const CAVE={n:'Mine de jade',bam:['#45e0a2','#dcfff0','#109a66','#2fc98a'],ground:'#5d5a86',tuft:'#7f7bb0',far:'#2b2748',bank:'#221e3b',cliff:'#3a3560',low:'#191630'};
const PAGODA={n:'Pagode des 100 étages',ex:'',bam:['#b3152b','#ff7a6b','#7a0f1f','#f2b632'],ground:'#c98d56',tuft:'#a86d3c',far:'#2d2140',bank:'#1c1430',cliff:'#7a1f2b',low:'#140d22'};
// Matières des armes : [nom, fond de carte, couleur de l'arme, reflet]
const RAR=[['Bambou','#d9e8b0','#8ed04b','#c6f07f'],['Pierre','#cfd3dc','#8d96a8','#c9d0dd'],['Bronze','#efc6a0','#c47a3c','#f0b27c'],['Fer','#bcd3ea','#5f86ad','#a9cbea'],
 ['Argent','#e6ecf7','#c3cfe3','#ffffff'],['Or','#ffe27a','#f5b52e','#fff0a0'],['Jade','#a5ecc6','#2fb87a','#a4ffd3'],['Rubis','#ff9d9d','#d92f4c','#ff96a5'],
 ['Saphir','#8fb6ff','#2f5fe0','#9cc0ff'],['Dragon','#ffb077','#ff6a1f','#ffe066'],['Céleste','#c7a9ff','#7b4df0','#e2ccff'],['Divin','#fff6c9','#ffc93a','#fff3b0']];
// pw : force moyenne en jeu, plusieurs cibles comprises. Elle classe les armes et s'affiche sur les cartes
const WTYPES={
 sarbacane:{n:'Sarbacane',f:'Simple',d:'Une fléchette à la fois, très vite',pw:1.32,k:1.15,rate:1.15},
 riz:{n:'Lance-riz',f:'Pompe',d:'Plusieurs grains d\'un coup, sur plusieurs cibles',pw:2,k:.42,rate:.95},
 baguettes:{n:'Arbalète à baguettes',f:'Perçant',d:'Traverse les cibles alignées',pw:1.73,k:.75,rate:1.05},
 patate:{n:'Lance-patate',f:'Explosif',d:'Une patate qui explose en zone',pw:1.85,k:1.1,rate:.6},
 jaderay:{n:'Rayon de jade',f:'Laser',d:'Rayon continu qui brûle tout sur sa ligne',pw:1.86,k:.62,rate:1,boss:1.6},
 fusee:{n:'Fusées d\'artifice',f:'Missile',d:'Vise le groupe et fait une énorme explosion',pw:2.46,k:1.3,rate:.7},
 dragon:{n:'Tête de dragon',f:'Explosif perçant',d:'Explose, puis continue sa route',pw:3,k:1.25,rate:.8},
 // Hors des tirages et des fusions : elles viennent de la Pagode
 yin:{n:'Croissant Yin',f:'Yin',d:'Rebondit d\'un ennemi à l\'autre',pw:3.2,k:.95,rate:1.1},
 yang:{n:'Soleil Yang',f:'Yang',d:'Éclate en grande lumière',pw:3.2,k:1.45,rate:.8}};
// Cinq familles par matière : les plus simples laissent la place aux plus fortes
const WFAM=[['sarbacane','riz','baguettes','patate','jaderay'],['riz','baguettes','patate','jaderay','fusee'],['baguettes','patate','jaderay','fusee','dragon']];
const fams=r=>WFAM[Math.floor(r/4)];
const NEXTFAM={sarbacane:'fusee',riz:'dragon'};
const upgraded=(t,r)=>(fams(r+1).includes(t)?t:NEXTFAM[t])+'_'+(r+1);
// Chaque fusion se sent davantage que la précédente : x2 au début, x10 à la fin
const WSTEP=[1,2,2,2.2,2.5,3,3.5,4,5,6,8,10];
const WDPS=WSTEP.reduce((a,x)=>(a.push((a[a.length-1]||1)*x),a),[]);
const wRate=r=>Math.pow(1.13,r);              // la cadence monte aussi avec la matière
const wMult=r=>WDPS[r]/wRate(r);
const wSyn=r=>.2*Math.pow(1.6,r);            // bonus de collection : les 5 armes d'une matière
// Skins : id, palier, prix jade, prix sceaux, bonus de puissance
// [nom, palier, jade, sceaux, bonus]. À partir des Guerriers, il faut les deux monnaies ensemble : les sceaux seuls allaient trop vite
const SKINS=[
 ['classique',1,0,0,.1],['glouton',1,40,0,.2],['chef',1,80,0,.3],['sushi',1,130,0,.4],['boba',1,190,0,.5],['pasteque',1,260,0,.6],
 ['kungfu',2,450,0,1],['lanterne',2,600,0,1.3],['dj',2,800,0,1.6],['pirate',2,1050,0,2],['sorcier',2,1350,0,2.4],['astro',2,1700,0,3],['maitre',2,0,0,1],
 ['ninja',3,2400,40,5],['samourai',3,2900,50,6],['viking',3,3500,60,7],['chevalier',3,4200,75,8.5],['dragon',3,5000,90,10],['cyborg',3,6000,110,12],
 ['gardien',4,8000,250,30],['midas',4,12000,400,45],['celeste',4,18000,650,70]].map(([id,t,jade,seal,b])=>({id,t,jade,seal,b,n:SK[id][0]}));
const SKIN=Object.fromEntries(SKINS.map(s=>[s.id,s]));
const TIERS=['Gourmands','Aventuriers','Guerriers','Légendes'];
const TIERBG=['#fff1cf','#cfe4ff','#ffc9c0','#8d7be0'];
const SYN=[
 ['Menu du jour',['classique','glouton','chef'],.3],['Pause fraîcheur',['sushi','boba','pasteque'],.5],
 ['Nuit de fête',['kungfu','lanterne','dj'],1],['Grands voyageurs',['pirate','sorcier','astro'],1.5],
 ['Lames d\'Orient',['ninja','samourai','dragon'],3],['Armures d\'acier',['viking','chevalier','cyborg'],4],
 ['Trio légendaire',['gardien','midas','celeste'],12]].map(([n,l,b])=>({n,l,b}));
// Étoiles d'emplacement : [prix en sceaux, bonus de dégâts, chance de réussite]
const STARS=[[10,.5,1],[16,1.2,.9],[24,2.5,.8],[32,4.5,.7],[40,8,.6],[50,15,.5],[60,28,.45],[80,50,.4],[100,90,.35],[130,160,.3]];
const starBonus=n=>n?STARS[n-1][1]:0;
// Missions de raid, à réclamer chaque semaine
const WEEKLY=[['try',1,30,'Défie le raid 1 fois'],['lv',5,20,'Raid : bats le niveau 5'],['lv',10,30,'Raid : bats le niveau 10'],['lv',20,40,'Raid : bats le niveau 20'],['lv',30,50,'Raid : bats le niveau 30'],['lv',45,60,'Raid : bats le niveau 45']];
// Missions du jour (jade) et cadeaux de connexion
const DAILY=[['cut',200,15,'Coupe 200 bambous'],['boss',3,15,'Bats 3 boss'],['merge',5,15,'Fusionne 5 armes'],['frenzy',5,15,'Déclenche 5 fringales'],['arena',1,15,'Nettoie une clairière']];
const GIFTS=[['jade',20],['jade',30],['jade',40],['seal',8],['jade',60],['jade',80],['seal',25]];
// Cuisine : 20 paniers vapeur. Une fusion vaut toujours mieux que deux plats séparés
const PANS=20;
const FPOW=r=>.12*Math.pow(2.35,r),FCRIT=r=>.004+.004*r,FCD=r=>.05*Math.pow(2.1,r);
const ODDS=[.6,.3,.1];                         // chances des trois raretés d'un tirage de plat
// Compagnons : récolte et vitesse de marche
const PMON=[.2,.5,1,2,3.5,5.5,9,16,30,50,90,160],PMOVE=r=>.04+.05*r;
const PODDS=[.75,.2,.05];
const BOOST={p:'Dégâts',v:'Vitesse',r:'Récolte'};
// La courbe se durcit un peu plus à chaque étape : début rapide, puis des paliers de plus en plus longs
// Le dernier facteur ne se sent pas au début, puis rend chaque monde plus long que le précédent
const HP=s=>14*Math.pow(1.44,s)*Math.pow(1+s/6.5,3)*Math.pow(1.0012,s*s);
// Château : [nom, effet, niveau maximal, prix de départ, hausse du prix]
const CASTLE={t:['Tour de guet','Tire sur l\'ennemi le plus proche',10,60,1.55],p:['Pièges','Ralentissent les ennemis près des murs',8,50,1.6],b:['Bouclier','Pardonne une touche par partie et par niveau',3,150,3]};
const RULES={
 // Renfort : le panda roux vaut la bande entière à lui seul, 30 s toutes les 10 minutes. Coupé, il s'accumule en stock (3 au plus). Aventure seulement
 allyEvery:600,allyTime:30,allyMax:3,allyFrom:4,allyRate:.25,
 // Fusion automatique : ouverte à tous pour l'instant. Passer à false la réserve aux joueurs qui l'ont débloquée (S.autoMergeOwned), sans autre changement
 autoMergeFree:true,mergeEvery:.6,
 dishEvery:1800,dishMax:5,epicPrice:60,epicFixe:35,petFixe:30,petAmber:100,petPrice:40,boostStep:300,boostMax:1800,
 // Château : chaque vague ne paie qu'une fois, la première fois qu'on la repousse. Un chef toutes les 10 vagues.
 huntHp:n=>120*Math.pow(1.35,n-1),huntCount:n=>Math.min(18,5+Math.floor(n/2)),huntAmber:n=>n%10?8+2*n:40+8*n,huntJade:n=>n%10?0:20+2*n,huntBonus:30,kingHp:12,
 // Essai demandé par Alan : château à améliorer avec l'ambre. Passer castleUp à false l'enlève partout, sans toucher aux parties
 castleUp:true,
 trees:18,bossTime:30,raidTime:60,arenaTime:60,arenaTrees:n=>Math.min(44,20+2*n),arenaDay:3,raidDay:3,
 arenaHp:n=>HP(1+4*(n-1))*1.3,arenaJade:n=>50+3*n,sansHasard:false,crateEvery:420,cratePrice:100,bag:16,rebirthAt:15,offlineMax:8*3600,offlineRate:.5,
 // Mine : deux descentes par jour. Chaque galerie a 6 cristaux aussi solides que les bambous de l'étape du même rang, et la suivante est plus dure.
 // Tout compte (améliorations, boosts, fringale) : plus la bande est forte à l'entrée, plus elle descend et plus elle gagne.
 mineDay:2,mineTime:60,mineRocks:6,mineHp:n=>HP(n-1)*3,mineJade:n=>50+3*n,mineStep:5,mineGold:n=>7*Math.pow(1.27,n-1)*10,
 // Première victoire sur une étape, une seule fois par joueur : un peu de jade à x-4 et au boss, jamais d'arme
 firstJade:s=>s%5===4?10+2*Math.floor(s/5):s%5===3?5:0,squadAt:[0,3,8,15],baseRate:1.7,maxRate:6,frenzyTime:8,frenzyMult:3,
 hp:s=>HP(s),gold:s=>7*Math.pow(1.27,s),bossHp:s=>HP(s)*22,bossGold:s=>7*Math.pow(1.27,s)*60,
 // Un raid repart quelques dragons avant le record ; un dragon déjà battu ne rend qu'une petite part
 // Points de vie baissés de 15 % depuis que les boss attaquent : un joueur qui laisse faire garde le même niveau qu'avant
 raidHp:n=>1275*Math.pow(1.6,n-1),raidSeal:n=>4+Math.floor(n/5),raidOld:.25,raidBack:3,raidNext:1.3,
 up:{p:[12,1.145,1.075],v:[18,1.145,1.036],r:[15,1.145,1.04]},
 rb:{p:[3,1.35,1.12],v:[3,1.35,1.06],r:[3,1.35,1.1]},
 // Part de toutes les graines déjà gagnées qu'un Renaître rapporte au moins, au record. Chaque étape en dessous du record la divise par 1,2
 rbPart:.65,
 // Palier tous les 10 niveaux, et +5 % de graines par étape au-delà du record de la dernière renaissance (50 % au plus), hors saison.
 // Simulé (tools/balance.mjs, SEMAINE=1 CONSEIL=1 REN=2) : étape 30 au lieu de 26 en une semaine, 44 au lieu de 37 en trois
 rbPas:10,rbBonus:{p:2,v:1.25,r:1.5},recPart:.05,recMax:.5,
 superX:4,ultraX:10,ultraJours:5,
 seeds:s=>s<15?0:Math.floor(10*Math.pow(1.06,s-15))};
