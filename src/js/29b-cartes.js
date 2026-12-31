// Dans la saison seulement : cartes de pouvoir, route du Phénix, rival et règle de la semaine. Règles sans affichage ; écrans dans 82-route.js.
// Tout est rangé dans la partie de saison S : cl et cr choix de cartes, ct {carte: niveau} qui en découle, cx2 cartes à reprendre offertes par la route, ro étapes de route prises, nv gardiens battus, rv rival.
// La partie normale n'en reçoit aucune force.
const cN=id=>S.sk&&S.ct?S.ct[id]||0:0;
// [nom, image, couleur, force par niveau, texte pour le niveau n]
const CMAX=5,CARTES={
 force:['Bras de fer','puissance','#e8743b',n=>`Dégâts de toute la brigade : +${n*12} %`],
 vite:['Pattes rapides','vitesse','#3b9fe0',n=>`Cadence de tir : +${n*8} %`],
 recolte:['Bambou double','recolte','#5cab3f',n=>`Le bambou rapporte ${n<5?`+${n*30} %`:'+150 %'}`],
 double:['Double explosion','arene','#e2552f',n=>`Patate, fusées, dragon : ${n*20} % de chance d'exploser deux fois`],
 ricochet:['Ricochet','armes','#c98a2c',n=>`Sarbacane et lance-riz : ${n*20} % de chance de rebondir sur un autre ennemi`],
 perce:['Pointe de jade','jade','#2fa57a',n=>`Rayon de jade et arbalète : +${n*25} % de dégâts`],
 boss:['Chasseur de boss','boss','#a8453a',n=>`Dégâts contre les boss : +${n*20} %`],
 premier:['Premier coup','etoile','#e0a92c',n=>`Un ennemi intact reçoit un premier coup ${n<5?`+${n*60} %`:'+300 %'}`],
 crit:['Œil de lynx','infos','#8c5fd0',n=>`Chance de coup critique : +${n*4} %`],
 critd:['Griffe dorée','sceau','#d08a1f',n=>`Force des coups critiques : +${n*20} %`],
 foudre:['Orage','boost','#5a6fe0',n=>`Tous les 12 bambous coupés, un éclair frappe partout (force ${n})`],
 fringale:['Gros appétit','cuisine','#d9628f',n=>`La fringale dure ${n} seconde${n>1?'s':''} de plus`],
 graines:['Main verte','graine','#7aa632',n=>`Graines de renaissance : +${n*10} %`],
 tresor:['Poche à jade','coffre','#38a6a0',n=>`Chaque nouvelle étape : +${n*3} jades de saison`]};
const hach=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,1540483477);return ((h^h>>>15)>>>0)/4294967296};
// L'arbre des cartes est LE MÊME pour tous pendant une saison (demande d'Alan : que les joueurs puissent se conseiller). Chaque saison garde 12 cartes sur 14,
// et chaque groupe de 4 mondes propose les 12 une fois : on ne peut pas tout prendre
const cartesDe=k=>Object.keys(CARTES).sort((a,b)=>hach(k+a)-hach(k+b)).slice(0,12);
const ARB={};
function arbre(n,k=S.sk||SAI.def&&SAI.def.k||''){const c=k+(n>>2);if(!ARB[c])ARB[c]=cartesDe(k).sort((a,b)=>hach(c+'.'+a)-hach(c+'.'+b));return ARB[c].slice((n&3)*3,(n&3)*3+3)}
// Les choix tiennent dans un texte court, que les amis peuvent lire : cl = un caractère par monde fini (0, 1 ou 2, x si les trois étaient au maximum) ; cr = cartes reprises plus tard [monde, 0 à 2]
function niveaux(cl,cr,k){const o={},p=(n,i)=>{const c=arbre(n,k)[i];if(c)o[c]=Math.min(CMAX,(o[c]||0)+1)};[...cl||''].forEach((x,n)=>x!=='x'&&p(n,+x));for(const [n,i] of cr||[])p(n,i);return o}
const carteN=()=>(S.cl||'').length;
// Une carte par monde fini. Une renaissance n'y change rien : S.max ne redescend jamais
const cartesDues=()=>S.sk?Math.max(0,Math.floor(S.max/5)-carteN()):0;
// Une carte laissée peut être reprise avec un cadeau de la route
const reprises=()=>S.sk?Math.max(0,(S.cx2||0)-(S.cr||[]).length):0;
const prise=(n,i)=>(S.cl||'')[n]===String(i)||(S.cr||[]).some(x=>x[0]===n&&x[1]===i);
const reprendable=(n,i)=>reprises()>0&&n<carteN()&&!prise(n,i)&&cN(arbre(n)[i])<CMAX;
const carteOffre=()=>arbre(carteN());
function cartePrend(i,n){
  if(n!==undefined){if(!reprendable(n,i))return false;(S.cr||(S.cr=[])).push([n,i])}
  else{if(!cartesDues())return false;const o=carteOffre(),plein=o.every(c=>cN(c)>=CMAX);
    if(plein){S.cl=(S.cl||'')+'x';S.jade+=100;noteJade('route')}else if(!o[i]||cN(o[i])>=CMAX)return false;else S.cl=(S.cl||'')+i}
  S.ct=niveaux(S.cl,S.cr);SAI.sale=true;return true;
}

// ── La règle de la semaine : la même pour tous, du lundi 0 h au dimanche soir ──
const SEM0=1799017200;// lundi 4 janvier 2027, 0 h à Bruxelles
// [nom, image, texte, armes plus fortes, effet]
const SEMR=[['Semaine des explosions','arene','Lance-patate, fusées et dragon : dégâts +50 %',['patate','fusee','dragon']],['Semaine de la récolte','recolte','Le bambou rapporte le double',[],'or'],
 ['Semaine du jade perçant','jade','Rayon de jade et arbalète : dégâts +50 %',['jaderay','baguettes']],['Semaine de la fringale','cuisine','La jauge de fringale se remplit deux fois plus vite',[],'fr'],['Semaine des petits tirs','armes','Sarbacane et lance-riz : dégâts +50 %',['sarbacane','riz']]];
const semN=()=>Math.floor((Date.now()/1000+(SAI.dec||0)-SEM0)/604800);
const semDe=n=>n<0?null:SEMR[n%SEMR.length],semaine=()=>S.sk?semDe(semN()):null;

// ── Leurs effets, appelés par les règles du combat ──
const carteArme=t=>{if(!S.sk)return 1;const s=semaine();return (t==='jaderay'||t==='baguettes'?1+cN('perce')*.25:1)*(s&&s[3].includes(t)?1.5:1)};
const carteOr=()=>{const s=semaine();return (1+cN('recolte')*.3)*(s&&s[4]==='or'?2:1)};
const fringT=()=>RULES.frenzyTime+cN('fringale'),fringP=()=>{const s=semaine();return s&&s[4]==='fr'?2:1};
const carteHit=(t,d)=>d*(t.boss||t.king?1+cN('boss')*.2:1)*(t.hp>=t.max?1+cN('premier')*.6:1);
const EXPLO=['patate','fusee','dragon'];
function carteLand(s){
  if(s.re||!S.sk)return;
  if(EXPLO.includes(s.w)&&Math.random()<cN('double')*.2)(G.echo||(G.echo=[])).push({q:.16,s:{...s,re:1}});
  else if((s.w==='sarbacane'||s.w==='riz')&&Math.random()<cN('ricochet')*.2){
    const t=s.t,n=alive().filter(x=>x!==t&&inRange(x)&&Math.hypot(x.u-t.u,x.v-t.v)<330).sort((a,b)=>Math.hypot(a.u-t.u,a.v-t.v)-Math.hypot(b.u-t.u,b.v-t.v))[0];
    // Seul face à un boss, le tir rebondit sur lui
    const c=n||(t.boss&&t.hp>0?t:null);if(c)G.shots.push({p:s.p,w:s.w,r:s.r,a:{u:t.u,v:t.v},m:[0,-60],t:c,q:0,d:s.d,crit:s.crit,bend:40,re:1})}
}
function stepCartes(dt){if(!G.echo||!G.echo.length)return;const l=G.echo;G.echo=[];for(const e of l){e.q-=dt;if(e.q>0)G.echo.push(e);else if(G.trees.includes(e.s.t))land(e.s)}}
function carteCoupe(){
  const n=cN('foudre');if(!n||G.fou)return;G.foN=(G.foN||0)+1;if(G.foN<12)return;G.foN=0;const l=alive().filter(inRange);if(!l.length)return;
  G.fou=true;const d=bandDps()*n*.6;emit('orfrappe',{l:l.map(t=>({u:t.u,v:t.v}))});for(const t of l)hit(t,d,false);G.fou=false;
}

// ── La route du Phénix : 30 buts dans l'ordre, un cadeau connu à chacun. Tout est compté depuis le début de la saison : rien n'est perdu pour qui la découvre en cours de route ──
// Mesuré (tools/saison.mjs) : 20 minutes par jour la finissent vers le 20e jour
const BUT={cut:n=>[S.cut,`Coupe ${n} bambous`],max:n=>[Math.floor(S.max/5),`Finis le monde ${n}`],pal:n=>[Math.max(0,...Object.keys(S.disc).map(k=>wpn(k).r+1)),`Fabrique une arme de palier ${n}`],
 nid:n=>[S.nv||0,n>1?`Bats le gardien ${n} fois`:'Bats le gardien de la roue'],ren:n=>[S.rebirths,n>1?`Renais ${n} fois`:'Renais une première fois'],riv:n=>[S.rvn||0,n>1?`Dépasse ${n} rivaux`:'Dépasse ton rival'],jours:n=>{const f=mainS().flam;return [f&&f.k===S.sk?f.n:0,`Joue ${n} jours dans la saison`]}};
// sj jade de saison, jade et box pour la partie normale, carte = reprendre une carte laissée dans l'arbre
const ROUTE=[['cut',100,{sj:50}],['max',1,{box:1}],['pal',3,{sj:100}],['nid',1,{carte:1}],['max',2,{sj:100}],['ren',1,{jade:50}],['cut',1000,{sj:100}],['pal',4,{box:1}],['max',4,{carte:1}],['riv',1,{sj:150}],
 ['nid',3,{jade:100}],['cut',3000,{sj:150}],['max',6,{box:1}],['ren',5,{sj:150}],['jours',5,{carte:1}],['pal',6,{sj:200}],['riv',5,{box:1}],['cut',8000,{sj:200}],['max',9,{jade:200}],['nid',8,{carte:1}],
 ['ren',12,{sj:200}],['max',11,{box:2}],['cut',15000,{sj:300}],['jours',12,{jade:200}],['riv',10,{carte:1}],['pal',7,{sj:300}],['max',14,{box:2}],['cut',25000,{jade:300}],['nid',15,{carte:1}],['max',16,{jade:500,ultra:1,deco:['ailes','coeurph']}]];
const routeN=()=>S.ro||0,routeEtat=(i=routeN())=>{const r=ROUTE[i];if(!r)return null;const [v,t]=BUT[r[0]](r[1]);return {i,v:Math.min(v,r[1]),n:r[1],t,g:r[2],ok:v>=r[1]}};
function routePrend(){
  const e=S.sk&&routeEtat();if(!e||!e.ok)return null;S.ro=routeN()+1;const g=e.g;SAI.sale=true;
  if(g.sj){S.jade+=g.sj;noteJade('route')}if(g.carte)S.cx2=(S.cx2||0)+g.carte;
  avecMain(()=>{if(g.jade){S.jade+=g.jade;noteJade('route')}if(g.box)S.box+=g.box;if(g.ultra)S.ultra+=g.ultra;for(const d of g.deco||[])decoPlus(d)});return e;
}
for(const [k,id,n,r,s,c] of [['titre','coeurph','Cœur de phénix',2],['cadre','ailes','Ailes de feu',2,'',['#ffd23f','#d0453a']]]){const d={k,id,n,r,s,c};DECOS.push(d);DEC[id]=d}

// ── Le rival : le vrai joueur juste devant (un ami d'abord). Sans personne à portée, Pousse sert d'entraîneur, et c'est écrit ──
const RIV={jour:3,sj:150,pousse:100,loin:15,avance:4};
const rivFaits=()=>S.rvj===today()?S.rvw||0:0;
// r : réponse du serveur, ou null
function rivalPose(r){
  if(!S.sk)return;const st=r?Math.floor(+r.st):NaN;
  if(r&&st>S.max&&st<=S.max+RIV.loin)S.rv={h:String(r.h||''),n:String(r.n||'').slice(0,20),st,s:String(r.skin||'').slice(0,20),ami:!!r.ami};
  else if(!S.rv||!S.rv.p)S.rv={p:1,st:S.max+RIV.avance};
}
// Dépassé : le bonus, puis un autre rival, trois par jour au plus
function rivalVoit(){
  const r=S.sk&&S.rv;if(!r||S.max<=r.st||rivFaits()>=RIV.jour)return null;const g=r.p?RIV.pousse:RIV.sj;
  S.rvw=rivFaits()+1;S.rvj=today();S.rvn=(S.rvn||0)+1;S.jade+=g;noteJade('rival');S.rv=null;SAI.sale=true;return {r,g};
}
