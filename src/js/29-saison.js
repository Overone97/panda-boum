// Saison classée : règles, sans affichage. Une partie à part, qui repart de zéro pour tout le monde ; la partie normale n'est jamais touchée.
// Rien de la partie normale n'y donne de force (skins, plats, copains, guilde, boosts), et rien ne s'y achète avec de l'argent.
// SAI.on : on joue la saison, S est alors la partie de saison et SAI.main la partie normale.
const SAI={on:false,main:null,def:null,local:false,run:null,luck:{d:0,n:0,at:0},rest:null,finds:[],at:0,rev:0,sale:false};
const mainS=()=>SAI.on?SAI.main:S;
// Un gain pour la partie normale pendant la saison : toutes les règles habituelles s'appliquent, sur la bonne partie
function avecMain(f){const s=S;S=mainS();try{return f()}finally{S=s}}
// Rangs : nom, monde à atteindre, couleur, récompenses gardées pour toujours. Mesuré avec tools/saison.mjs (45 min par jour : monde 31)
const RANGS=[['Bronze',3,'#b9774a',{jade:100}],['Argent',6,'#a9b3c2',{deco:'saison'}],['Or',12,'#e8ab2e',{ten:'phenix'}],['Jade',20,'#3fae7a',{jade:300,box:2}],
 ['Rubis',28,'#cf3f55',{ten:'phenixb'}],['Dragon',40,'#e2682a',{deco:'feu27'}],['Légende',55,'#7a5cc0',{ten:'phenixo'}]];
const rangDe=max=>RANGS.reduce((a,r,i)=>max>=(r[1]-1)*5?i:a,-1);
const SAIS={de:10,jade:100,x:2,temps:45,vie:22,base:.0005,pas:.00005,xpEtape:15,xpSaison:10,xpMission:25,xpEssai:20,xpRang:100};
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
function etapeNeuve(){gagneXp(SAI.on?SAIS.xpSaison:SAIS.xpEtape);if(SAI.on){SAI.sale=true;rangsPrend()}}

// ── La partie de saison ──
const SAIMISS=[['cut',300,'Coupe 300 bambous'],['boss',5,'Bats 5 boss'],['merge',8,'Fusionne 8 armes']];
const missSai=()=>SAIMISS.filter(m=>(S.dn[m[0]]||0)>=m[1]).length;
const saiUtil=()=>S.nid&&S.nid.j===today()?S.nid.n:0;
const saiPret=()=>Math.max(0,missSai()-saiUtil());
const chanceDe=d=>Math.min(1,SAIS.base+d*SAIS.pas);
const dore=()=>mainS().dore;
function saisonNeuve(k){
  const m=S,s=fresh();
  Object.assign(s,{sk:k,tuto:99,tuto4:1,taps:99,don:1,wear:[...m.wear],tenue:m.tenue,deco:[...m.deco],decoOn:{...m.decoOn},fam:m.fam,bossVus:[...(m.bossVus||[])],embV:[...(m.embV||[])],allyOn:false,open:['armes'],superJ:today(),box:0,cx:0,cxg:0});
  s.g.on=0;s.nid={j:'',n:0};for(const x of ['regle','sac'])s.tu[x]=1;return s;
}
// Les récompenses de rang vont tout de suite dans la partie normale, une seule fois par saison
function rangsPrend(){
  const r=rangDe(S.max),k=S.sk;
  avecMain(()=>{const l=S.sai[k]||(S.sai[k]=[]);for(let i=0;i<=r;i++)if(!l.includes(i)){l.push(i);const g=RANGS[i][3];
    if(g.jade){S.jade+=g.jade;noteJade('saison')}if(g.box)S.box+=g.box;if(g.deco)decoPlus(g.deco);if(g.ten&&!S.ten.includes(g.ten)){S.ten.push(g.ten);S.tenue=g.ten}emit('rang',{i})}});
  S.tenue=SAI.main.tenue;
}
// Le chef : le premier panda de la bande
const chefI=()=>S.eq.findIndex(Boolean);

// ── Le Nid du Phénix : un combat de 45 secondes. Le tirage du Panda Doré est fait par le serveur, au début, et montré à la fin ──
const NIDB=()=>WORLDS.findIndex(w=>w.boss==='phenix');
const nidVie=()=>S.eq.reduce((a,k,i)=>{if(!k)return a;const w=wpn(k),T=WTYPES[w.t];return a+hitDamage(true)*wMult(w.r)*T.k*RULES.baseRate*T.rate*wRate(w.r)*(w.t==='riz'?5:1)*(T.boss||1)},0)*SAIS.vie;
function startNid(){
  G.mode='eveil';G.nid=true;G.trees=[];G.shots=[];G.throws=[];G.thief=null;G.done=0;G.total=1;G.clearT=0;G.over=null;G.nextIn=0;
  G.evb=NIDB();G.lvl=1;G.won=0;G.gain={};G.timer=SAIS.temps;G.throwIn=3;
  addTree(G.cam+440,20,nidVie(),{boss:WORLDS[G.evb].boss,r:100});emit('boss',{});
}
function nidFin(win){G.keep=true;G.over={kind:'nid',win}}
