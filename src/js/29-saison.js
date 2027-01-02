// Saison classée : règles, sans affichage. Une partie à part, qui repart de zéro pour tout le monde ; la partie normale n'est jamais touchée.
// Rien de la partie normale n'y donne de force (skins, plats, copains, guilde, boosts), et rien ne s'y achète avec de l'argent.
// SAI.on : on joue la saison, S est alors la partie de saison et SAI.main la partie normale.
const SAI={on:false,main:null,def:null,local:false,run:null,luck:{n:0,at:0},past:[],rest:null,finds:[],at:0,rev:0,sale:false};
const mainS=()=>SAI.on?SAI.main:S;
// Les deux parties ne se mélangent jamais (bug du 31 décembre 2026 : la sauvegarde en ligne arrivait après l'entrée en saison et prenait sa place).
// Une partie de saison porte la clé de sa saison, et n'a ni skin, ni niveau de compte : tout le reste est refusé
const saiPure=(d,k)=>!!d&&d.v===1&&!!d.sk&&(!k||d.sk===k)&&!(+d.cx>0)&&(d.skins||[]).length<2;
// Un gain pour la partie normale pendant la saison : toutes les règles habituelles s'appliquent, sur la bonne partie
// Pendant la saison, ce qu'elle rapporte est compté dans S.sab, pour l'écran de fin
function avecMain(f){
  const s=S;S=mainS();if(S===s)return f();const m=S,a=[m.jade,m.box,m.ultra];
  try{return f()}finally{S=s;const d=[m.jade-a[0],m.box-a[1],m.ultra-a[2]];if(d.some(x=>x>0)){const b=m.sab||(m.sab={}),g=b[s.sk]||(b[s.sk]={jade:0,box:0,ultra:0});['jade','box','ultra'].forEach((k,i)=>{if(d[i]>0)g[k]+=d[i]})}}
}
// Rangs : nom, monde à atteindre, couleur, récompenses gardées pour toujours. Mesuré avec tools/saison.mjs (45 min par jour : monde 31)
const RANGS=[['Bronze',3,'#b9774a',{jade:100}],['Argent',6,'#a9b3c2',{deco:'saison'}],['Or',12,'#e8ab2e',{ten:'phenix'}],['Jade',20,'#3fae7a',{jade:300,box:2}],
 ['Rubis',28,'#cf3f55',{ten:'phenixb'}],['Dragon',40,'#e2682a',{deco:'feu27'}],['Légende',55,'#7a5cc0',{ten:'phenixo'}]];
const rangDe=max=>RANGS.reduce((a,r,i)=>max>=(r[1]-1)*5?i:a,-1);
// sceaux : par gardien battu, la seule source de sceaux de la saison. Mesuré sur 30 jours (tools/saison.mjs, SCEAUX=) : 1 à 3 mondes de plus, 4 cases à 5 ou 6 étoiles
const SAIS={de:45,jade:50,sceaux:10,temps:45,vie:15,faible:.7,base:.0005,pas:.00005,xpEtape:15,xpSaison:10,xpMission:25,xpEssai:20,xpRang:100,or:6,orK:3};
// Relique : la force gagnée pour toujours dans la partie normale à la fin de chaque saison, selon le rang. Les saisons s'additionnent
const RELIC=[.1,.2,.35,.5,.75,1,1.5];
const relDe=i=>RELIC[i]||0;
// S.sk : la partie de saison elle-même ne reçoit rien, tout le monde y est à égalité
const relBonus=()=>S.sk?0:Object.values(S.rel||{}).reduce((a,i)=>a+relDe(i),0);
// Tenues de saison : pour le chef seulement, sans aucun bonus. Hors de SKINS, donc jamais dans la boutique ni dans les synergies
const TENUES=[['phenix','Phénix','#ffe3bd',2],['phenixb','Phénix bleu','#cfe9ff',4],['phenixo','Phénix d\'or','#8d7be0',6]];
for(const [id,n] of TENUES)SKIN[id]={id,n,t:4,b:0,jade:0,seal:0,saison:1};
// Cadres et titres de saison et de niveau : hors de DECO, ils ne sortent donc jamais d'un coffre
const DECOS=[['cadre','saison','Plume de feu',1,'',['#ffb04a','#d0453a']],['titre','feu27','Dragon de la saison',2],
 ['titre','niv20','Explorateur',0],['titre','niv40','Vétéran',0],['cadre','niv60','Automne',1,'',['#f0a03a','#8a4a1f']],['titre','niv80','Sage du bambou',1],['cadre','niv100','Aurore',1,'',['#9ff0d0','#5a7ad0']],
 ['titre','niv120','Héros de la forêt',1],['titre','niv140','Grand champion',2],['cadre','niv160','Minuit',2,'',['#5a4ab0','#1f1a4a']],['titre','niv180','Immortel',2],['cadre','niv200','Soleil',2,'',['#fff0a0','#ff7a2e']]].map(([k,id,n,r,s,c])=>({k,id,n,r,s,c}));
for(const d of DECOS)DEC[d.id]=d;
const decoPlus=id=>{const d=DEC[id];if(!S.deco.includes(id)){S.deco.push(id);if(!S.decoOn[d.k])S.decoOn[d.k]=id}};

// ── Niveau de compte : il ne repart jamais de zéro et ne donne aucune force ──
const NIVMAX=200,nivCout=n=>40+4*n;
// [niveau, points dans ce niveau, points pour le suivant]
function nivDe(x){let n=1;while(n<NIVMAX&&x>=nivCout(n)){x-=nivCout(n);n++}return [n,Math.floor(x),nivCout(n)]}
const niveau=()=>nivDe(mainS().cx||0);
// Une partie déjà commencée part du niveau que son parcours mérite
const nivDepart=d=>Math.floor((d.max||0)*20+(d.rebirths||0)*10+((d.skins||[]).length-1)*30+Math.min((d.cut||0)/50,1000));
// Un coffre tous les 5 niveaux, un cadre ou un titre tous les 20
function gagneXp(n){avecMain(()=>{const a=nivDe(S.cx)[0];S.cx+=n;const b=nivDe(S.cx)[0];if(b>a)emit('niveau',{n:b,g:nivPrend()})})}
// Ce que les niveaux atteints doivent encore donner : appelé avec la partie normale
function nivPrend(){const g={box:0,deco:[]},n=nivDe(S.cx)[0];for(let i=S.cxg+1;i<=n;i++){if(i%20===0&&DEC['niv'+i]){decoPlus('niv'+i);g.deco.push('niv'+i)}else if(i%5===0)g.box++}S.cxg=Math.max(S.cxg,n);S.box+=g.box;return g}
const nivCadeau=n=>{for(let i=n+1;i<=NIVMAX;i++){if(i%20===0)return [i,DEC['niv'+i]];if(i%5===0)return [i,null]}return null};
// Une étape jamais atteinte
// La partie normale n'avance plus : bloquée par un boss, et aucune nouvelle étape depuis 2 heures
const stagne=()=>{const m=mainS();return !!m.farm&&!!m.mxAt&&Date.now()-m.mxAt>72e5};
function etapeNeuve(){if(!S.sk)S.mxAt=Date.now();gagneXp(SAI.on?SAIS.xpSaison:SAIS.xpEtape);if(S.sk)S.jade+=cN('tresor')*3;if(SAI.on){SAI.sale=true;rangsPrend()}}

// ── La partie de saison ──
// Trois tours de roue par jour : deux dans la saison, un dans la partie normale. Un tour gagné reste jusqu'à ce qu'il soit joué.
// Tout est rangé dans la partie normale : tours {j jour, l gagnés ce jour, n en stock, gk défaites contre le gardien, sp tour de roue en attente}
const TOURS=[['boss',3,'Bats 3 boss'],['cut',300,'Coupe 300 bambous'],['main',3,'Prends 3 missions dans ta partie normale']];
// La saison s'ouvre à l'étape 10-1 (Alan, 31 décembre 2026). Elle est facultative : une aide pour qui n'avance plus dans sa partie normale. Avant 10-1, elle n'existe pas à l'écran. Ceux qui l'ont déjà commencée la gardent
const saiDroit=()=>{const m=mainS();return m.max>=SAIS.de||SAI.on||!!SAI.run||!!m.flam||Object.keys(m.sai||{}).length>0};
const saiLa=()=>!!SAI.def&&Date.now()/1000>=SAI.def.at&&Date.now()/1000<SAI.def.end;
const toursM=()=>{const m=mainS(),t=m.tours||(m.tours={j:'',l:[],n:0,gk:0,sp:null});if(t.j!==today()){t.j=today();t.l=[]}return t};
const tourFait=k=>{const m=mainS();return k==='main'?m.day===today()?m.dc.length:0:SAI.on&&S.day===today()?S.dn[k]||0:0};
function toursPrend(){
  if(!saiLa()||!SAI.on&&!saiDroit())return;const t=toursM();
  for(const [k,n] of TOURS)if(!t.l.includes(k)&&tourFait(k)>=n){t.l.push(k);t.n++;emit('tour',{k})}
}
// La flamme : les jours joués dans la saison, à la suite ou non. Un jour raté n'enlève rien
const FLAM=[[3,{t:1}],[7,{t:1,jade:150}],[14,{t:1,box:2}],[21,{t:1,jade:300}],[28,{t:2,ultra:1}]];
function flamme(){
  const m=mainS(),f=m.flam&&m.flam.k===SAI.def.k?m.flam:m.flam={k:SAI.def.k,j:'',n:0};if(f.j===today())return;f.j=today();f.n++;
  const g=FLAM.find(x=>x[0]===f.n);if(g){toursM().n+=g[1].t;avecMain(()=>gagneLot(g[1]))}emit('flamme',{n:f.n,g:g&&g[1]});
}
function gagneLot(g){if(g.jade){S.jade+=g.jade;noteJade('roue')}if(g.box)S.box+=g.box;if(g.ultra)S.ultra+=g.ultra}
// La Grande Roue. Dans l'ordre des parts, à partir de la part d'or : [nom, chance sur 100, image, texte, gain]. Le serveur tire, avec les mêmes chances
// Les chances ne changent jamais ; les lots grandissent avec le rang atteint dans la saison (Alan, 31 décembre 2026). Un rang atteint n'est jamais reperdu
// Par rang, d'aucun à Légende : jade normal (petit lot ; ×3 et ×15 pour les autres), jade de saison (petit lot, ×3), coffres, heures de récolte
const ROUER=[[100,100,1,3],[110,120,1,3],[120,150,1,3],[140,180,2,4],[150,200,2,4],[170,230,2,5],[180,260,3,5],[200,300,3,6]];
const roueLots=r=>{const [j,s,b,h]=ROUER[r];return [['jm15',4,'jade',`${j*15} jades`,{jade:j*15}],['js1',26,'jade',`${s} jades de saison`,{sj:s}],['box',10,'coffre',b>1?`${b} coffres`:'1 coffre',{box:b}],['jm1',22,'jade',`${j} jades`,{jade:j}],
 ['rec',16,'bambou',`${h} heures de récolte`,{rec:h}],['js3',12,'jade',`${s*3} jades de saison`,{sj:s*3}],['jm3',8,'jade',`${j*3} jades`,{jade:j*3}],['ultra',2,'renaissance','1 Ultra Renaître',{ultra:1}]]};
const ROUE=roueLots(0);
// 0 = pas encore de rang, 7 = Légende
const roueRang=()=>S.sk?rangDe(S.max)+1:0;
const chanceDe=n=>Math.min(1,SAIS.base+Math.floor(n/3)*SAIS.pas);
const recolteH=h=>avecMain(()=>Math.max(S.gps||0,RULES.gold(S.s)*goldMult()*RULES.trees/20)*3600*h);
// Donne le lot numéro i (8 = le Panda Doré) dans la bonne partie
function roueDonne(i,n,r=roueRang()){
  if(i===8){mainS().dore={at:Math.round(Date.now()/1000),n};S.orS=true;return}
  const g=roueLots(r)[i][4];if(g.sj){S.jade+=g.sj;noteJade('roue');return}if(g.rec){const q=recolteH(g.rec);mainS().gold+=q;return q}avecMain(()=>gagneLot(g));
}
const dore=()=>mainS().dore;
function saisonNeuve(k){
  const m=S,s=fresh();
  Object.assign(s,{sk:k,tuto:99,tuto4:1,taps:99,don:1,wear:['classique','classique','classique','classique'],tenue:m.tenue,deco:[...m.deco],decoOn:{...m.decoOn},fam:m.fam,bossVus:[...(m.bossVus||[])],embV:[...(m.embV||[])],allyOn:true,phx:1,sg:1,open:['armes'],superJ:today(),box:0,cx:0,cxg:0});
  s.g.on=0;for(const x of ['regle','sac'])s.tu[x]=1;return s;
}
// Les récompenses de rang vont tout de suite dans la partie normale, une seule fois par saison
function rangsPrend(){const r=S.max,k=S.sk;avecMain(()=>rangsDonne(k,r));S.tenue=SAI.main.tenue}
// Appelé avec la partie normale
function rangsDonne(k,max){
  const r=rangDe(max),l=S.sai[k]||(S.sai[k]=[]);for(let i=0;i<=r;i++)if(!l.includes(i)){l.push(i);const g=RANGS[i][3];
    if(g.jade){S.jade+=g.jade;noteJade('saison')}if(g.box)S.box+=g.box;if(g.deco)decoPlus(g.deco);if(g.ten&&!S.ten.includes(g.ten)){S.ten.push(g.ten);S.tenue=g.ten}emit('rang',{i})}
}
// Le chef : le premier panda de la bande
const chefI=()=>S.eq.findIndex(Boolean);

// ── Le gardien de la saison : un combat de 45 secondes à la mesure du joueur, une quinzaine de secondes de ses propres tirs. Chaque saison a le sien ──
// Une défaite ne coûte rien : le tour reste, et le gardien revient affaibli
const NIDB=()=>{const i=WORLDS.findIndex(w=>w.boss===(SAI.def&&SAI.def.boss||'phenix'));return i<0?WORLDS.findIndex(w=>w.boss==='phenix'):i};
const nidVie=()=>S.eq.reduce((a,k,i)=>{if(!k)return a;const w=wpn(k),T=WTYPES[w.t];return a+hitDamage(true)*wMult(w.r)*T.k*RULES.baseRate*T.rate*wRate(w.r)*(1+starBonus(S.star[i]))*(w.t==='riz'?5:1)*(T.boss||1)},0)*SAIS.vie*Math.pow(SAIS.faible,toursM().gk||0);
// Avant la 0.78, le gardien ne donnait pas de sceaux : ceux déjà battus sont payés une seule fois
function sceauxDus(){if(!S.sk||S.sg)return 0;S.sg=1;const n=(S.nv||0)*SAIS.sceaux;S.seal+=n;return n}
function startNid(){
  G.mode='eveil';G.nid=true;G.trees=[];G.shots=[];G.throws=[];G.thief=null;G.done=0;G.total=1;G.clearT=0;G.over=null;G.nextIn=0;
  G.evb=NIDB();G.lvl=1;G.won=0;G.gain={};G.timer=SAIS.temps;G.throwIn=3;
  addTree(G.cam+440,20,nidVie(),{boss:WORLDS[G.evb].boss,r:100});emit('boss',{});
}
function nidFin(win){
  if(G.over)return;const t=toursM();
  if(win){t.gk=0;t.n=Math.max(0,t.n-1);t.sp={id:Math.random().toString(36).slice(2,12)+Date.now().toString(36)};S.jade+=SAIS.jade;noteJade('nid');S.seal+=SAIS.sceaux;S.nv=(S.nv||0)+1;gagneXp(SAIS.xpEssai)}else t.gk=Math.min(6,(t.gk||0)+1);
  G.keep=true;G.over={kind:'nid',win};
}

// ── Le Panda Doré se bat : toutes les 6 secondes, un éclair d'or frappe tous les ennemis en vue. Pour toujours dans la partie normale, et dans la saison où il a été trouvé ──
const doreFrappe=()=>S.sk?S.orS:S.dore;
function stepDore(dt){
  if(!doreFrappe()||G.ti||G.ar||G.duel||G.mode==='guerre'||G.over)return;G.orT=(G.orT||0)+dt;if(G.orT<SAIS.or)return;
  const l=alive().filter(inRange);if(!l.length)return;G.orT=0;const d=(flatMode()?flatDps():bandDps())*SAIS.orK;
  emit('orfrappe',{l:l.map(t=>({u:t.u,v:t.v}))});for(const t of l)hit(t,d,false);
}
