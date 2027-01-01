// Décorations : purement visuelles, aucun bonus. Elles sortent de coffres gagnés en jouant, jamais vendus.
// Un doublon devient des éclats, et les éclats permettent de choisir la pièce qui manque : tout s'obtient sans payer.
const RARE=[['Commun','#cfe8c0','#7fb56a',60,10,60],['Rare','#bcdcff','#4f8fe0',30,25,150],['Épique','#f0c8ff','#a24fe0',10,60,400]];   // nom, couleurs, chance %, éclats du doublon, prix en éclats
const SHAPE={
 feuille:'M0 -13Q11 -5 6 7Q3 12 0 13Q-3 12 -6 7Q-11 -5 0 -13Z',coeur:'M0 11Q-14 1 -12 -6Q-9 -13 0 -6Q9 -13 12 -6Q14 1 0 11Z',petale:'M0 -11Q9 -9 7 2Q4 10 0 11Q-4 10 -7 2Q-9 -9 0 -11Z',
 etoile:'M0 -13L4 -4L13 -4L6 2L8 12L0 6L-8 12L-6 2L-13 -4L-4 -4Z',flamme:'M0 -15Q9 -4 8 4Q6 13 0 13Q-6 13 -8 4Q-8 -1 -4 -5Q-3 0 -1 0Q2 -6 0 -15Z',bulle:'M0 -10A10 10 0 1 0 .1 -10ZM-4 -5A3 3 0 1 1 -4.100 -5Z',
 note:'M-2 7V-13L9 -16V3A5 4 0 1 1 6 0V-9L1 -7V8A5 4 0 1 1 -2 5Z',eclair:'M3 -14L-8 3H-1L-4 14L9 -4H1Z',flocon:'M-1.500 -13H1.500V-3L10 -8L11.500 -5.500L3 0L11.500 5.500L10 8L1.500 3V13H-1.500V3L-10 8L-11.500 5.500L-3 0L-11.500 -5.500L-10 -8L-1.500 -3Z',
 piece:'M0 -11A11 11 0 1 0 .1 -11ZM-3 -6H3V6H-3Z',papillon:'M0 -4Q8 -16 13 -8Q14 0 3 1Q11 5 7 11Q2 12 0 4Q-2 12 -7 11Q-11 5 -3 1Q-14 0 -13 -8Q-8 -16 0 -4Z',bonbon:'M-6 -6H6L13 -9V9L6 6H-6L-13 9V-9Z',lune:'M4 -13A13 13 0 1 0 12 7A10 10 0 0 1 4 -13Z'};
const DKIND={aura:['Auras','Elle entoure tes pandas'],trace:['Traînées','Elle suit tes pandas quand ils courent'],boum:['Explosions','Quand un bambou tombe'],decor:['Château','Autour du château, pendant la chasse'],danse:['Danses','Après un boss ou une victoire'],cadre:['Cadres','Autour de ton leader, chez tes amis'],titre:['Titres','Sous ton nom, chez tes amis']};
// type, identifiant, nom, rareté, forme, couleurs
const DECO=[
 ['aura','pluie','Pluie de feuilles',0,'feuille',['#7bd35c','#b6ee8e']],['aura','savon','Bulles de savon',0,'bulle',['#8fdcff','#dff6ff']],['aura','cerisier','Fleurs de cerisier',1,'petale',['#ffb3d1','#ffe0ee']],['aura','braises','Braises',1,'flamme',['#ff7a2e','#ffd75e']],['aura','orage','Orage',2,'eclair',['#7fb8ff','#fff27a']],['aura','blizzard','Blizzard',2,'flocon',['#a8e6ff','#ffffff']],['aura','constel','Constellation',2,'etoile',['#d9b3ff','#fff6c9']],
 ['trace','sentier','Sentier vert',0,'feuille',['#5fbf4a','#c6f0a0']],['trace','musique','Musique',0,'note',['#4a3a66','#8a6fd0']],['trace','coeurs','Petits cœurs',0,'coeur',['#ff6f91','#ffc1d0']],['trace','flammes','Flammes',1,'flamme',['#ff5a2a','#ffc93a']],['trace','givre','Givre',1,'flocon',['#a8e6ff','#ffffff']],['trace','hanami','Pluie de pétales',2,'petale',['#ffb3d1','#ffe0ee']],['trace','moisson','Feuilles d\'or',2,'feuille',['#ff9a3a','#ffd27a']],['trace','arcenciel','Arc-en-ciel',2,'etoile',['#ff6b5a','#ffe066','#7be08a','#5cc8ff','#d99bff']],
 ['boum','bonbons','Bonbons',0,'bonbon',['#ff7fb0','#7fe3dc','#ffe066']],['boum','fleurs','Bouquet',0,'petale',['#ff9ac0','#fff0a0','#c9a0ff']],['boum','amour','Coup de cœur',1,'coeur',['#ff4f78','#ffb0c4']],['boum','tresor','Trésor',1,'piece',['#ffc93a','#ffe9a0']],['boum','papillons','Papillons',2,'papillon',['#7db7ff','#ffb35a','#d99bff']],['boum','plein','Plein soleil',2,'etoile',['#ffd23f','#fff3b0','#ff9a3a']],['boum','galaxie','Galaxie',2,'etoile',['#b48aff','#7fe3ff','#ffffff']],
 ['decor','lanternes','Lanternes',0],['decor','fanions','Fanions',0],['decor','cerisiers','Cerisiers',1],['decor','statues','Pandas de pierre',1],['decor','lucioles','Lucioles et lune',2],
 ['danse','bond','Le tambour',0],['danse','balance','Le bambou qui pousse',0],['danse','ola','La vague',0],['danse','toupie','Le coup de wok',1],['danse','kata','Le kata du bambou',1],['danse','vapeur','Le robot à vapeur',1],['danse','salto','Le salto du dragon',2],['danse','ronde','La ronde de la Brigade',2],
 ['cadre','bambou','Bambou',0,'',['#8ed04b','#3f8f3a']],['cadre','corail','Corail',0,'',['#ff9a7a','#d0453a']],['cadre','glace','Glace',1,'',['#d9f6ff','#4fa8e0']],['cadre','or','Or',1,'',['#fff0a0','#d9940f']],['cadre','nebuleuse','Nébuleuse',2,'',['#ff8ad0','#5a3ad0']],
 ['titre','gourmand','Ventre sur pattes',0],['titre','levetot','Lève-tôt',0],['titre','bucheron','Terreur des bambous',0],['titre','gardien','Gardien du château',1],['titre','stratege','Fin stratège',1],['titre','dragons','Ami des dragons',1],['titre','empereur','Empereur de la forêt',2],['titre','legende','Légende vivante',2]
].map(([k,id,n,r,s,c])=>({k,id,n,r,s,c}));
const DEC=Object.fromEntries(DECO.map(d=>[d.id,d]));
const decoOn=k=>DEC[S.decoOn[k]];
function giveBox(n=1){S.box+=n;emit('box',{n})}
function openBox(){
  if(S.box<1)return null;S.box--;
  let x=Math.random()*100,r=0;while(r<2&&x>=RARE[r][3])x-=RARE[r++][3];
  const d=pick(DECO.filter(d=>d.r===r)),dup=S.deco.includes(d.id),shard=dup?RARE[r][4]:0;
  if(dup)S.shard+=shard;else{S.deco.push(d.id);if(!S.decoOn[d.k])S.decoOn[d.k]=d.id}
  return {d,dup,shard};
}
function buyDeco(id){const d=DEC[id],c=RARE[d.r][5];if(S.deco.includes(id)||S.shard<c)return false;S.shard-=c;S.deco.push(id);S.decoOn[d.k]=id;return true}
// Toucher une pièce portée la retire
function wearDeco(id){const d=DEC[id];if(!S.deco.includes(id))return false;S.decoOn[d.k]=S.decoOn[d.k]===id?'':id;return true}
