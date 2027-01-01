// Pousse, l'assistant : une seule action conseillée à la fois, dans sa bulle, et trois au plus quand on le touche (demande d'Alan, 30 décembre 2026). Tout le reste est facultatif (retour d'un testeur à l'étape 17-3 : « trop de trucs à faire »).
// Ordre : ce qui est offert, ce qui rend plus fort tout de suite, puis les essais limités du jour au bon moment (45-moment.js).
// Mesuré avec CONSEIL=1 SEMAINE=1 node tools/balance.mjs 541 : suivre Pousse vaut au moins « tout faire dès que possible ».
// [nom, quand, phrase, écran à ouvrir, réglage avant d'ouvrir]
const boosts1=()=>!isOpen('boost')||x4On()||Object.keys(BOOST).some(boostOn);
const mineOk=()=>bonMoment(RULES.mineDay-S.mineN,RULES.mineDay);
const bossJuste=()=>{const f=S.farm&&S.s%5===3?forceBoss():0;return f<1&&f>.15};
const SUITE=[
 ['missions',()=>giftReady()||DAILY.some((_,i)=>dayReady(i))||semPret(),()=>'Prends tes cadeaux','missions'],
 ['passe',()=>passReady(),()=>'Prends tes récompenses','passe'],
 ['armes',()=>crateReady()&&!bagFull(),()=>'Prends ton arme gratuite','armes'],
 ['graines',()=>Object.keys(S.rb).some(k=>S.seeds>=rbCost(k)),()=>'Dépense tes graines','renaissance'],
 ['fusion',()=>pairs(),()=>'Fusionne tes armes','armes'],
 ['cuisine',()=>freeDish()>=3&&S.fish.length<PANS,()=>'Prends tes plats gratuits','cuisine'],
 ['arene',()=>arenaReady(),()=>`Gagne une clairière : ${RULES.arenaJade(S.arena)} jades`,'arene'],
 ['achat',()=>S.jade>=RULES.cratePrice&&!bagFull(),()=>'Achète une arme avec ton jade','armes'],
 ['skins',()=>SKINS.some(canBuy),()=>'Achète un nouveau skin','skins'],
 ['boostb',()=>!boosts1()&&bossJuste(),()=>`Lance tes boosts contre ${LEB[world(S.s+1).boss][0]}`,'boost'],
 ['boostm',()=>!boosts1()&&isOpen('mine')&&mineOk(),()=>'Lance tes boosts avant la mine','boost'],
 ['mine',()=>mineOk()&&boosts1(),()=>`Va à la mine : ${RULES.mineJade(mineStart())} jades et plus`,'mine'],
 ['raid',()=>bonMoment(RULES.raidDay-S.raidN,RULES.raidDay),()=>'Bats le dragon du jour','raid'],
 ['titan',()=>!!(GU&&GU.gt)&&bonMoment(TITAN.tries-GU.gt.used,TITAN.tries),()=>'Frappe le Titan avec ta guilde','rang',()=>{UI.ftab=2}],
 ['renaitre',()=>bonRenaitre(),()=>superPret()?`Renais plus fort : graines ×${RULES.superX}`:'Renais plus fort','renaissance'],
 // En dernier : la saison, seulement quand la partie normale n'avance plus, ne passe jamais devant ce qui fait avancer la partie normale
 ['saison',()=>saiVue()&&stagne()&&(toursM().n>0||!!toursM().sp),()=>'Un tour de roue t\'attend dans la saison','saison']];
const SUI={vu:{},k:''},SUITEDE=6;
const pouOn=()=>!SAI.on&&S.max>=SUITEDE&&!S.opt.sansP;
function conseils(n){
  // Assez fort pour le boss : le bouton rouge est déjà le bon conseil
  const t=Date.now(),vu=new Set(),l=SUITE.filter(x=>isOpen(x[3])&&x[1]()&&!vu.has(x[3])&&vu.add(x[3]));
  // Un conseil suivi mais pas terminé passe derrière les autres pendant dix minutes
  return [...l.filter(x=>!(SUI.vu[x[0]]>t)),...n>1?l.filter(x=>SUI.vu[x[0]]>t):[]].slice(0,n);
}
function suiteHud(){
  moment();
  const on=pouOn(),e=$('#suite'),b=$('#b-pousse');cls($('#hud'),'calme',on);b.style.display=on&&G.mode==='stage'?'':'none';$('#b-rappel').style.display=S.max>=SUITEDE&&S.opt.sansP?'':'none';
  const pret=S.farm&&S.s%5===3&&bandDps()*RULES.bossTime>=RULES.bossHp(S.s+1),x=on&&G.mode==='stage'&&!isBoss()&&!UI.sheet&&!UI.grp&&!PO.la&&!pret&&conseils(1)[0];
  cls(e,'on',!!x);if(x){const t=x[2]();if(SUI.k!==t+LANG){SUI.k=t+LANG;SUI.x=x;e.innerHTML=trHTML(`${icon(x[3])}<b>${t}</b>`)}}
  if(UI.grp==='pousse'){
    const l=conseils(3),k=l.map(x=>x[2]()).join()+LANG+gOn();if(SUI.l!==k){SUI.l=k;const g=$('#g-pousse');
      g.innerHTML=trHTML(`<p>${l.length?'Dans cet ordre, à ton rythme':'Rien d\'urgent : profite du jeu !'}</p>${l.map((x,i)=>`<button class="sq" data-i="${i}">${icon(x[3])}<span class="o">${x[2]()}</span><small>${(QUOI[x[3]]||SUIQ[x[3]]||[''])[0]}</small></button>`).join('')}${gOn()?`<button class="sq petit" data-i="g">${icon('etoile')}<span class="o">Découvrir</span></button>`:''}<button class="sq petit" data-i="m"><span class="o">Masquer</span></button>`);
      g.querySelectorAll('[data-i]').forEach(b=>on2(b,l))}
  }else SUI.l='';
}
const SUIQ={armes:['De nouveaux pandas dans ta bande'],skins:['Son bonus compte sans le porter'],boost:['Quelques minutes de bonus']};
const on2=(b,l)=>on(b,()=>{const i=b.dataset.i;showGroup(null);
  if(i==='g')openSheet('guide');else if(i==='m'){S.opt.sansP=true;sfx('ui');save();hud(true);toast('Pousse se repose. Pour le rappeler : Menu, tout en haut')}else suiteVa(l[+i])});
const suiteVa=x=>{if(!x)return;SUI.vu[x[0]]=Date.now()+6e5;SUI.k='';if(x[4])x[4]();openSheet(x[3])};
Object.assign(EN,{'graines':'seeds','Dans cet ordre, à ton rythme':'In this order, at your own pace','Rien d\'urgent : profite du jeu !':'Nothing urgent: enjoy the game!','Découvrir':'Discover','Masquer':'Hide','Pousse se repose. Pour le rappeler : Menu, tout en haut':'Sprout is resting. To call him back: Menu, at the very top','Rappeler Pousse':'Call Sprout back','Ses conseils reviennent en bas à gauche':'His tips return at the bottom left','Pousse est de retour !':'Sprout is back!','De nouveaux pandas dans ta bande':'New pandas for your squad','Son bonus compte sans le porter':'Its bonus counts even if not worn','Quelques minutes de bonus':'A few minutes of bonuses','Conseils de Pousse':'Sprout\'s tips','Une chose à faire à la fois, en bas à gauche':'One thing to do at a time, bottom left','Prends tes cadeaux':'Collect your gifts','Prends tes récompenses':'Collect your rewards','Prends ton arme gratuite':'Take your free weapon','Prends tes plats gratuits':'Take your free dishes','Dépense tes graines':'Spend your seeds','Va à la mine : # jades et plus':'Go to the mine: # jade or more','Lance tes boosts avant la mine':'Start your boosts before the mine','Frappe le Titan avec ta guilde':'Strike the Titan with your guild','Renais plus fort : graines ×#':'Be reborn stronger: seeds ×#','Renais plus fort':'Be reborn stronger','Bats le dragon du jour':'Beat today\'s dragon','Gagne une clairière : # jades':'Win a clearing: # jade','Fusionne tes armes':'Merge your weapons','Achète un nouveau skin':'Buy a new skin','Achète une arme avec ton jade':'Buy a weapon with your jade','Tout est facultatif : choisis ce qui te plaît.':'Everything here is optional: pick what you like.'});
for(const [f,e] of Object.values(LEB))EN[`Lance tes boosts contre ${f}`]=`Start your boosts against ${e}`;
