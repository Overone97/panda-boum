// Partie sauvegardée et économie (aucun affichage ici)
let S;
// S.fish garde son nom d'origine pour ne perdre aucune partie : ce sont les plats de la cuisine
const fresh=()=>({v:1,gold:0,jade:0,seal:0,s:0,max:0,farm:false,lv:{p:1,v:1,r:1},skins:['classique'],wear:['classique','classique','classique','classique'],
 inv:{sarbacane_0:1},eq:['sarbacane_0',null,null,null],disc:{sarbacane_0:1},seeds:0,rb:{p:0,v:0,r:0},rebirths:0,raid:1,
 day:'',raidN:0,arena:1,arenaN:0,mineN:0,mine:0,fam:'',crateAt:0,last:Date.now(),gps:0,cut:0,taps:0,opt:{snd:true,mus:true,fx:true,eco:false},tuto:0,pass:{k:'',xp:0,f:[],p:[],pay:false},off:[0,0,0,0],bag:[],petBag:[],star:[0,0,0,0],luck:[0,0,0,0],week:'',weekN:0,weekC:[],dn:{},dc:[],giftN:0,giftDay:'',jadeBuy:0,amber:0,fish:[],fishDisc:{},fishAt:0,pets:{},petEq:[null,null,null],petOut:[],petDisc:{},hunt:1,huntN:0,boost:{p:0,v:0,r:0},autoUp:false,autoMerge:false,autoMergeOwned:false,castle:{t:0,p:0,b:0},huntW:0,bal:2,don:1,allyAt:0,allyS:1,allyOn:null,allyLeft:0,allyN:0,tu:{},pag:{k:'',n:0,h:0},pagMax:[0,0],yy:{yin:0,yang:0},perle:0,lead:0,guest:null,gT:{},nwT:999,warGot:0,titGot:{},titN:0,box:1,shard:0,deco:[],decoOn:{},fete:{k:'',p:0,g:[]},open:[],ev:[],superJ:'',ultra:0,cx:null,cxg:0,tenue:'',ten:[],sai:{},rel:{},tours:null,flam:null,dore:null,qj:0,qjJ:'',g:{on:1,v:{},n:{},x:0},atkN:0,bou:{dort:[],conf:false,sem:'',jour:'',pub:[],parties:0,x4:0,autoT:0,force:false,x4p:false,autop:false}});
function loadState(){
  const f=fresh(),d=store.load();
  S=d&&d.v===1?{...f,...d,lv:{...f.lv,...d.lv},rb:{...f.rb,...d.rb},opt:{...f.opt,...d.opt},boost:{...f.boost,...d.boost}}:f;
  // Partie d'avant le nouvel équilibre : elle reprend à une étape et une arène à sa portée, sans rien perdre d'autre
  if(d&&(d.bal||1)<2){const f=bandDps();while(S.s>0&&RULES.hp(S.s)*3>f)S.s--;while(S.arena>1&&RULES.arenaHp(S.arena)*RULES.arenaTrees(S.arena)>f*30)S.arena--;S.farm=false;S.bal=2}
  // Avant le château, la chasse repartait 4 vagues avant le record
  if(d&&!d.castle)S.hunt=Math.max(1,S.hunt-4);
  if(S.guest&&S.guest.code==='maitre')S.guest=null;// ancien personnage prêté par le jeu
  if(S.jv===undefined)S.jv=skinJade();
  if(d&&d.don===undefined)S.don=0;
  if(S.cx===null)S.cx=d?nivDepart(d):0;
  if(d&&!d.open)keepOpen();
  if(d&&!d.g)S.g=typeof guideAncien==='function'?guideAncien():{on:0,v:{},n:{}};
  newDay();
}
const weekKey=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function newDay(){
  newSeason();newPagoda();newFete();
  if(S.day!==today()){S.day=today();S.gT={};S.raidN=0;S.arenaN=0;S.mineN=0;S.huntN=0;S.dn={};S.dc=[]}
  if(S.week!==weekKey()){S.week=weekKey();S.weekN=0;S.weekC=[];S.huntW=0;S.qj=0}
}
// S.bk : boss battus depuis toujours, pour la quête à deux du parrainage
const daily=(k,n=1)=>{if(k==='boss')S.bk=(S.bk||0)+n;S.dn[k]=(S.dn[k]||0)+n};
const dayReady=i=>!S.dc.includes(i)&&(S.dn[DAILY[i][0]]||0)>=DAILY[i][1];
function claimDay(i){if(!dayReady(i))return 0;S.dc.push(i);passXp(PASS.day);gagneXp(SAIS.xpMission);S.jade+=DAILY[i][2];noteJade('mission');if(S.dc.length===DAILY.length){S.seal+=10;giveBox();jourFini()}return DAILY[i][2]}
// Cinq jours de quêtes finis dans la semaine (pas forcément d'affilée) : un Ultra Renaître offert, gardé jusqu'à son usage
function jourFini(){if(S.qjJ===today())return;S.qjJ=today();S.qjT=(S.qjT||0)+1;if(++S.qj===RULES.ultraJours){S.ultra++;emit('ultra',{})}}
const superPret=()=>!SAI.on&&S.superJ!==today();
const weekProg=i=>WEEKLY[i][0]==='try'?S.weekN:S.raid-1;
const weekReady=i=>!S.weekC.includes(i)&&weekProg(i)>=WEEKLY[i][1]&&S.weekN>0;
function claimWeek(i){if(!weekReady(i))return 0;S.weekC.push(i);S.seal+=WEEKLY[i][2];return WEEKLY[i][2]}
const giftReady=()=>S.giftDay!==today();
// Fidélité : chaque semaine de cadeaux terminée ajoute 10 %, jusqu'au double. Un jour raté ne fait rien perdre
const loyal=()=>Math.min(10,Math.floor(S.giftN/7))*.1;
const giftAt=i=>[GIFTS[i][0],Math.round(GIFTS[i][1]*(1+loyal()))];
function claimGift(){if(!giftReady())return null;const g=giftAt(S.giftN%7);S.giftN++;S.giftDay=today();S[g[0]]+=g[1];noteJade('cadeau');return g}
// Étoiles : un échec garde l'étoile et ajoute 10 % de chance au prochain essai
const raidPay=n=>n<S.raid?Math.ceil(RULES.raidSeal(n)*RULES.raidOld):RULES.raidSeal(n);
const starOdds=i=>Math.min(1,STARS[S.star[i]][2]+S.luck[i]*.1);
function upStar(i){
  const n=S.star[i];if(n>=STARS.length||S.seal<STARS[n][0])return null;
  const ok=Math.random()<starOdds(i);S.seal-=STARS[n][0];if(ok){S.star[i]++;S.luck[i]=0}else S.luck[i]++;return ok;
}
const world=(s=S.s)=>WORLDS[Math.floor(s/5)%WORLDS.length];
// Après la Cité des nuages, le voyage recommence avec les boss éveillés
const nightLap=(s=S.s)=>s>=WORLDS.length*5;
const stageName=(s=S.s)=>`${Math.floor(s/5)+1}-${s%5+1}`;
const isBoss=(s=S.s)=>s%5===4;
// Une arme équipée = un panda. Les emplacements s'ouvrent avec les boss vaincus.
const slots=()=>RULES.squadAt.filter(x=>S.max>=x).length;
const squad=()=>S.eq.filter(Boolean).length;
const wpn=k=>{const [t,r]=k.split('_');return {t,r:+r,k}};

const skinBonus=()=>S.skins.reduce((a,k)=>a+(skinDort(k)?0:SKIN[k].b),0)+sksBonus();
const synDone=y=>y.l.every(skinActif);
const synBonus=()=>SYN.reduce((a,y)=>a+(synDone(y)?y.b:0),0);
const wSynDone=r=>fams(r).every(t=>S.disc[t+'_'+r]);
const wSynBonus=()=>RAR.reduce((a,_,r)=>a+(wSynDone(r)?wSyn(r):0),0);
// Un palier tous les 10 niveaux de graines, avec un gros bonus. Pas dans la saison classée : ses règles ne changent pas en cours de route
const rbPalier=(k,n=S.rb[k])=>S.sk?0:Math.floor(n/RULES.rbPas);
const rbMult=(k,n=S.rb[k])=>Math.pow(RULES.rb[k][2],n)*Math.pow(RULES.rbBonus[k],rbPalier(k,n));
const dishPow=()=>S.fish.reduce((a,r)=>a+FPOW(r),0);
const critRate=()=>Math.min(.85,.08+cN('crit')*.04+S.fish.reduce((a,r)=>a+FCRIT(r),0));
const critMult=()=>4*(1+cN('critd')*.2)*(1+S.fish.reduce((a,r)=>a+FCD(r),0)*.2);
const petSum=f=>S.petEq.reduce((a,r)=>a+(r===null?0:f(r)),0);
const boostOn=k=>S.boost[k]>Date.now();
const boostAll=()=>boostOn('p')&&boostOn('v')&&boostOn('r');
const boostMult=k=>BOU.on?x4On()?4:boostOn(k)?2:1:boostOn(k)?(boostAll()?4:2):1;
function addBoost(k){const n=Date.now(),t=Math.min(n+RULES.boostMax*1000,Math.max(n,S.boost[k])+RULES.boostStep*1000);const ok=t-S.boost[k]>1000;S.boost[k]=t;return ok}
// Puissance permanente : la seule qui compte dans les raids
const perma=()=>(1+dishPow())*(1+skinBonus())*(1+synBonus())*(1+wSynBonus())*rbMult('p')*harmony()*(1+evBonus())*(1+relBonus())*(1+cN('force')*.12);
const upMult=k=>Math.pow(RULES.up[k][2],S.lv[k]-1);
const goldMult=()=>upMult('r')*rbMult('r')*(1+skinBonus()*.25)*(1+petSum(r=>PMON[r]))*boostMult('r')*(1+guildBonus())*(1+relBonus())*carteOr();
const speedMult=()=>upMult('v')*rbMult('v')*boostMult('v')*(1+cN('vite')*.08);
const hitDamage=(raid)=>5*perma()*(raid?1:upMult('p')*boostMult('p'));

// Cadence brute, puis fiche d'une arme : au-delà de la cadence maximale, le surplus passe en dégâts
const weaponRate=(k,flat)=>{const w=wpn(k);return RULES.baseRate*(flat?1:speedMult())*WTYPES[w.t].rate*wRate(w.r)};
function weaponStats(k,i=-1){const w=wpn(k),r=weaponRate(k),shown=Math.min(RULES.maxRate,r);return {dmg:hitDamage()*(1+(i<0?0:starBonus(S.star[i])))*wMult(w.r)*yyMult(w.t)*WTYPES[w.t].k*Math.max(1,r/RULES.maxRate),every:1/shown}}

function upCost(k,n=1){const [b,g]=RULES.up[k];return b*Math.pow(g,S.lv[k]-1)*(Math.pow(g,n)-1)/(g-1)}
function upCount(k,mode){
  if(mode!=='max')return mode;
  const [b,g]=RULES.up[k],c=b*Math.pow(g,S.lv[k]-1);
  return Math.max(1,Math.floor(Math.log(S.gold*(g-1)/c+1)/Math.log(g)+1e-9));
}
function buyUp(k,mode){const n=upCount(k,mode),c=upCost(k,n);if(S.gold<c)return 0;S.gold=Math.max(0,S.gold-c);S.lv[k]+=n;return n}
const rbCost=k=>Math.ceil(RULES.rb[k][0]*Math.pow(RULES.rb[k][1],S.rb[k]));
function buyRb(k){const c=rbCost(k);if(S.seeds<c)return false;S.seeds-=c;S.rb[k]++;return true}
// Graines gagnées depuis le début : celles en poche et celles déjà dépensées en niveaux
const seedsTot=()=>Object.keys(S.rb).reduce((n,k)=>{const [a,b]=RULES.rb[k];return n+a*(Math.pow(b,S.rb[k])-1)/(b-1)},S.seeds);
// Ce que rapporte un Renaître ici. Les niveaux coûtent toujours plus cher : sans la part du total, recommencer finissait par payer un seul niveau
// Record battu depuis la dernière renaissance : chaque nouvelle étape ajoute une part de graines (partie normale)
const renPlus=(s=S.s)=>S.sk||!S.rebirths?0:Math.min(RULES.recMax,Math.max(0,s-(S.renMax??S.max))*RULES.recPart);
const seedsNow=(s=S.s)=>{const g=RULES.seeds(s);return g&&Math.floor((1+cN('graines')*.1)*(1+renPlus(s))*Math.max(g,RULES.rbPart*seedsTot()*Math.pow(1.2,Math.min(0,s-S.max))))};
// Ce que ces graines permettront d'acheter, en prenant toujours le niveau le moins cher : [niveaux, dégâts par seconde, récolte]
function seedsBuy(g){const l={...S.rb},c=k=>Math.ceil(RULES.rb[k][0]*Math.pow(RULES.rb[k][1],l[k]));let r=S.seeds+g,n=0;
  for(;n<200;n++){const k=['p','v','r'].sort((a,b)=>c(a)-c(b))[0];if(c(k)>r)break;r-=c(k);l[k]++}
  const m=k=>rbMult(k,l[k])/rbMult(k);return [n,m('p')*m('v'),m('r'),l]}
// Dépense tout, toujours le niveau le moins cher : exactement ce que seedsBuy annonce
function buyRbAll(){let n=0;for(;n<999;n++)if(!buyRb(['p','v','r'].sort((a,b)=>rbCost(a)-rbCost(b))[0]))break;return n}
// k : 0 normal, 1 Super (une fois par jour), 2 Ultra (gagné avec les quêtes). Seules les graines sont multipliées
function rebirth(k=0){
  if(k===1&&!superPret()||k===2&&S.ultra<1)return 0;
  const g=seedsNow()*[1,RULES.superX,RULES.ultraX][k];if(!g)return 0;if(k===1)S.superJ=today();if(k===2)S.ultra--;
  S.seeds+=g;S.rebirths++;S.renMax=S.max;S.gold=0;S.s=0;S.farm=false;S.lv={p:1,v:1,r:1};S.gps=0;return g;
}

const tierOpen=t=>t<4||SKINS.filter(s=>s.t===3).every(s=>skinActif(s.id));
const skinJade=()=>S.jade+S.jadeBuy;
// Historique du jade : [heure, gain ou dépense, raison, réserve ensuite], du plus récent au plus ancien. Tout ce qui bouge sans raison donnée est noté « autre » à la sauvegarde
function noteJade(why){
  const n=skinJade(),d=n-(S.jv===undefined?n:S.jv);S.jv=n;if(!d)return;const l=S.jl||(S.jl=[]),t=Date.now(),a=l[0];
  if(a&&a[2]===why&&t-a[0]<90000&&why!=='arme'){a[0]=t;a[1]+=d;a[3]=n}else{l.unshift([t,d,why,n]);if(l.length>40)l.length=40}
}
function buySkin(id){
  const s=SKIN[id];if(id==='maitre')return false;const dort=S.skins.includes(id)&&skinDort(id);if(S.skins.includes(id)&&!dort||!tierOpen(s.t)||skinJade()<s.jade||S.seal<s.seal)return false;
  // Le jade acheté (jadeBuy) ne sert qu'aux achats sans hasard : il part en premier ici, et jamais dans un tirage
  const b=Math.min(S.jadeBuy,s.jade);S.jadeBuy-=b;S.jade-=s.jade-b;S.seal-=s.seal;if(dort)S.bou.dort=S.bou.dort.filter(k=>k!==id);else S.skins.push(id);noteJade('skin');return true;
}

function giveWeapon(k){const isNew=!S.disc[k];S.inv[k]=(S.inv[k]||0)+1;S.disc[k]=1;syncYY();fixEquip();return isNew}
// Une invocation donne toujours une arme du palier 1 : les paliers supérieurs viennent seulement des fusions
// Le joueur choisit la famille de l'arme qu'il achète, partout (demande d'Alan). Plats et compagnons en jade restent des tirages, sauf dans l'essai : à changer pour tous AVANT de vendre du jade
const sansHasard=()=>BOU.on||RULES.sansHasard;
const famChoisie=()=>fams(0).includes(S.fam)?S.fam:fams(0)[0];
const prixPlat=()=>sansHasard()?RULES.epicFixe:RULES.epicPrice,prixPet=()=>sansHasard()?RULES.petFixe:RULES.petPrice;
const rollWeapon=()=>famChoisie()+'_0';
const keyRank=k=>{const w=wpn(k);return WDPS[w.r]*WTYPES[w.t].pw*yyMult(w.t)};
// Puissance d'une arme équipée, pour savoir si la bande est prête pour l'arène
const weaponPower=(k,i)=>hitDamage()*speedMult()*RULES.baseRate*keyRank(k)*(1+(i<0?0:starBonus(S.star[i])));
const bandDps=()=>S.eq.reduce((a,k,i)=>a+(k?weaponPower(k,i):0),0);
// Renfort : une venue s'ajoute au stock toutes les 10 minutes, même jeu fermé. Activé, il vient dès qu'il en reste une
const allyReady=()=>S.max>=RULES.allyFrom&&(S.allyS>0||S.allyLeft>0);
function tickAlly(){
  if(S.max<RULES.allyFrom)return;const n=Date.now(),e=RULES.allyEvery*1000;if(S.allyOn===null&&S.allyN>0)S.allyOn=true;
  if(!S.allyAt||S.allyAt>n+e||S.allyS>=RULES.allyMax)S.allyAt=n+e;
  while(S.allyS<RULES.allyMax&&S.allyAt<=n){S.allyS++;S.allyAt+=e}
}
// Galerie de départ : la plus profonde que la bande nettoie en deux secondes environ
const mineStart=()=>{const d=bandDps()*2;let n=1;while(n<400&&RULES.mineHp(n+1)*RULES.mineRocks<d)n++;return n};
// Château : la tour suit la force permanente de la bande, comme le reste de la chasse
const castleLv=k=>RULES.castleUp?S.castle[k]:0;
const castleCost=k=>Math.round(CASTLE[k][3]*Math.pow(CASTLE[k][4],S.castle[k]));
function upCastle(k){const c=castleCost(k);if(!RULES.castleUp||S.castle[k]>=CASTLE[k][2]||S.amber<c)return false;S.amber-=c;S.castle[k]++;return true}
const towerPow=()=>castleLv('t')*.08,trapPow=()=>castleLv('p')*.05;
const flatDps=()=>S.eq.reduce((a,k,i)=>a+(k?hitDamage(true)*RULES.baseRate*keyRank(k)*(1+starBonus(S.star[i])):0),0);
const usedBy=(k,skip)=>S.eq.filter((e,i)=>e===k&&i!==skip).length;
const freeCount=(k,skip)=>(S.inv[k]||0)-usedBy(k,skip);
const bestFree=skip=>Object.keys(S.inv).filter(k=>freeCount(k,skip)>0).sort((a,b)=>keyRank(b)-keyRank(a))[0]||null;
// Retire les armes qu'on n'a plus et arme chaque emplacement vide, sauf ceux que le joueur a vidés
function fixEquip(){for(let i=0;i<4;i++){if(i>=slots())S.eq[i]=null;else if(!S.eq[i]||freeCount(S.eq[i],i)<=0){S.eq[i]=null;if(!S.off[i]||!i&&!squad())S.eq[i]=bestFree(i)}}}
// Retire l'arme d'une case ; la case reste vide jusqu'à ce que le joueur la remplisse. Il faut garder au moins un panda.
function unequip(i){if(!S.eq[i]||squad()<2)return false;S.eq[i]=null;S.off[i]=1;return true}
// Deux pandas échangent leurs armes ; une case vide laisse la sienne vide
function swapEq(i,j){[S.eq[i],S.eq[j]]=[S.eq[j],S.eq[i]];S.off[i]=S.eq[i]?0:1;S.off[j]=0;fixEquip()}
function equip(i,k){
  if(i>=slots()||!(S.inv[k]>0))return false;
  if(freeCount(k,i)<=0){const j=S.eq.findIndex((e,n)=>n!==i&&e===k);S.eq[j]=S.eq[i]}
  S.eq[i]=k;S.off[i]=0;fixEquip();return true;
}
// Sac : des cases fixes où le joueur range ses objets comme il veut. need = combien d'exemplaires libres de chaque objet
function tidy(bag,need){
  const l=bag.map(k=>k!==null&&need[k]>0?(need[k]--,k):null);
  for(const k in need)for(;need[k]>0;need[k]--){const i=l.indexOf(null);if(i<0)l.push(k);else l[i]=k}
  while(l.length>RULES.bag&&l[l.length-1]===null)l.pop();while(l.length<RULES.bag)l.push(null);return l;
}
const syncBag=()=>S.bag=tidy(S.bag,Object.fromEntries(Object.keys(S.inv).sort((a,b)=>keyRank(b)-keyRank(a)).map(k=>[k,freeCount(k,-1)])));
const syncPetBag=()=>S.petBag=tidy(S.petBag,Object.fromEntries(PETS.map((_,i)=>PETS.length-1-i).map(r=>['r'+r,petFree(r)])));
const bagFull=()=>!syncBag().includes(null);
// Deux armes du même palier en donnent une du palier au-dessus : la famille de la première est gardée, sans hasard (demande d'Alan)
const sameTier=(a,b)=>!isYY(a)&&!isYY(b)&&wpn(a).r===wpn(b).r&&wpn(a).r<RAR.length-1;
const canMerge=k=>(S.inv[k]||0)>=2&&wpn(k).r<RAR.length-1;
function merge(k,b=k){
  if(b===k?!canMerge(k):!sameTier(k,b)||!(S.inv[k]>0)||!(S.inv[b]>0))return null;
  const w=wpn(k),n=upgraded(w.t,w.r);S.inv[k]--;S.inv[b]--;daily('merge');giveWeapon(n);return n;
}
const autoMergeOpen=()=>BOU.on?S.bou.autop||S.max>=FUSIONGRATUITE:RULES.autoMergeFree||S.autoMergeOwned;
// Fusion automatique : une paire du sac à la fois, les paliers bas d'abord, les jumelles avant les autres. Les armes équipées ne bougent pas
function autoMergeStep(){
  const B=syncBag();
  for(let r=0;r<RAR.length-1;r++){
    const l=B.flatMap((k,i)=>k&&!isYY(k)&&wpn(k).r===r?[i]:[]);if(l.length<2)continue;
    let a=l[0],b=l[1];for(const i of l){const j=l.find(j=>j>i&&B[j]===B[i]);if(j!==undefined){a=i;b=j;break}}
    const n=merge(B[a],B[b]);S.bag[a]=n;S.bag[b]=null;syncBag();return n;
  }
  return null;
}
const crateReady=()=>Date.now()>=S.crateAt;
function openCrate(free){
  if(free?!crateReady():S.jade<RULES.cratePrice)return null;
  if(bagFull())return 'plein';
  if(free)S.crateAt=Date.now()+RULES.crateEvery*1000;else{S.jade-=RULES.cratePrice;noteJade('arme')}
  const k=rollWeapon();return {k,isNew:giveWeapon(k)};
}
// Tire une rareté : base, base + 1 ou base + 2
const draw3=(odds,base,max)=>{const x=Math.random();return Math.min(max,base+(x<odds[2]?2:x<odds[2]+odds[1]?1:0))};
const freeDish=()=>clamp(Math.floor((Date.now()-S.fishAt)/1000/RULES.dishEvery),0,RULES.dishMax);
function drawDish(epic){
  if(S.fish.length>=PANS)return 'plein';
  if(epic){if(S.jade<prixPlat())return 'jade';S.jade-=prixPlat();noteJade('plat')}
  else{const n=freeDish();if(!n)return 'attente';S.fishAt=Math.max(S.fishAt,Date.now()-RULES.dishMax*RULES.dishEvery*1000)+RULES.dishEvery*1000}
  const r=epic&&sansHasard()?1:draw3(ODDS,epic?1:0,DISH.length-1),isNew=!S.fishDisc[r];S.fishDisc[r]=1;S.fish.push(r);return {r,isNew};
}
function mergeDish(i,j){
  if(i===j||S.fish[i]===undefined||S.fish[i]!==S.fish[j]||S.fish[i]>=DISH.length-1)return null;
  const r=S.fish[i]+1;S.fish[j]=r;S.fish.splice(i,1);S.fishDisc[r]=1;return r;
}


const petFree=(r,skip=-1)=>(S.pets[r]||0)-S.petEq.filter((e,i)=>e===r&&i!==skip).length;
// S.petOut : places vidées exprès par le joueur, elles restent vides jusqu'à ce qu'il y remette quelqu'un
function fixPets(){for(let i=0;i<3;i++){if(S.petEq[i]!==null&&petFree(S.petEq[i],i)<=0)S.petEq[i]=null;if(S.petEq[i]===null&&!S.petOut.includes(i)){for(let r=PETS.length-1;r>=0;r--)if(petFree(r)>0){S.petEq[i]=r;break}}}}
function drawPet(cur){
  const c=cur==='amber'?RULES.petAmber:prixPet();if(S[cur]<c)return null;S[cur]-=c;noteJade('copain');
  const r=cur==='jade'&&sansHasard()?0:draw3(PODDS,0,PETS.length-1),isNew=!S.petDisc[r];S.pets[r]=(S.pets[r]||0)+1;S.petDisc[r]=1;fixPets();return {r,isNew};
}
function mergePet(r){if((S.pets[r]||0)<2||r>=PETS.length-1)return null;S.pets[r]-=2;S.pets[r+1]=(S.pets[r+1]||0)+1;S.petDisc[r+1]=1;fixPets();return r+1}
function equipPet(i,r){if(!(S.pets[r]>0))return false;if(petFree(r,i)<=0){const j=S.petEq.findIndex((e,n)=>n!==i&&e===r);S.petEq[j]=S.petEq[i]}S.petEq[i]=r;S.petOut=S.petOut.filter(x=>x!==i);fixPets();return true}
function unequipPet(i){if(S.petEq[i]===null)return false;S.petEq[i]=null;if(!S.petOut.includes(i))S.petOut.push(i);return true}
function swapPet(i,j){[S.petEq[i],S.petEq[j]]=[S.petEq[j],S.petEq[i]];S.petOut=S.petOut.map(x=>x===i?j:x===j?i:x)}
// Amélioration automatique : achète toujours la moins chère
function autoUpgrade(){let n=0;while(n<25){const k=['p','v','r'].sort((a,b)=>upCost(a)-upCost(b))[0];if(!buyUp(k,1))break;n++}return n}

// Ce que l'or en poche permet d'acheter en améliorations, sans rien dépenser
function niveauxPossibles(){const g=S.gold,l={...S.lv};for(let i=0;i<400&&autoUpgrade();i++);const r={...S.lv};S.gold=g;Object.assign(S.lv,l);return r}
function offlineGain(){
  const dt=clamp((Date.now()-S.last)/1000,0,RULES.offlineMax);
  return dt<120||!S.gps?null:{dt,gold:S.gps*dt*RULES.offlineRate};
}
