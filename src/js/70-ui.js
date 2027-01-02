// Interface : barre du haut, améliorations, panneaux et fenêtres
const $=s=>document.querySelector(s);
const on=(el,f)=>el.addEventListener('click',e=>{audioOn();f(e)});
const UI={mode:1,sheet:null,tier:1,slot:0,view:'inv'};
const UPN={p:['Puissance','puissance'],v:['Vitesse','vitesse'],r:['Récolte','recolte']};
const cur=(k,n)=>`<span class="price">${icon({jade:'jade',seal:'sceau',gold:'bambou',seeds:'graine',amber:'ambre',perle:'perle'}[k])}${fmt(n)}</span>`;
const pandaPic=(k,w=90)=>pandaIcon(k,100).replace(/width="\d+" height="[\d.]+"/,`style="width:${w}%;height:auto"`);
const raidTabs=k=>isOpen('eveil')?`<div class="tabs"><button data-a="rtab" data-v="raid" class="${k?'':'on'}">Dragon</button><button data-a="rtab" data-v="eveil" class="${k?'on':''}">Boss éveillés</button></div>`:'';
const weaponPic=(k,w=88)=>weaponIcon(k,100).replace(/style="[^"]*" width="\d+" height="[\d.]+"/,`style="width:${w}%;height:auto;overflow:visible"`);
const wname=k=>{const w=wpn(k);return WTYPES[w.t].n+' · '+RAR[w.r][0]};

// À quoi sert chaque mode et ce qu'on y gagne, en une phrase : dans les listes Combats et Menu, puis en haut de l'écran du mode
// (demande des premiers testeurs, 30 décembre 2026). [dans la liste, dans l'écran, gains]
const QUOI={
 arene:['Des défis d\'une minute','Coupe tous les bambous en 60 secondes. Le jade sert à acheter des armes.',['jade']],
 mine:['Ta plus grosse source de jade','Casse un maximum de cristaux en une minute. C\'est ta plus grosse source de jade.',['jade']],
 duel:['Affronte les autres joueurs'],
 raid:['Bats le dragon chaque jour','Bats le dragon. Les sceaux renforcent tes armes et ouvrent les plus beaux skins.',['sceau']],
 pagode:['Grimpe le plus haut possible','Bats les gardiens, étage après étage. Des armes uniques t\'attendent en chemin.',['jade','perle']],
 chasse:['Défends ton château','Empêche les ennemis de toucher ton château. L\'ambre sert à adopter des copains.',['ambre']],
 missions:['Missions, passe et fêtes'],passe:['Des récompenses rien qu\'en jouant'],boutique:['Skins et bonus'],fete:['Des cadeaux, pour quelques jours'],
 cuisine:['','Chaque plat rend toute ta bande plus forte. Deux plats identiques en font un meilleur.'],
 amis:['De petits animaux qui t\'aident','Trois animaux te suivent : ils te font récolter plus et marcher plus vite.'],
 rang:['Classement, guilde et Titan'],boost:['Quelques minutes de bonus'],
 renaissance:['Repartir du début, mais plus fort','Tu repars de la première étape avec des bonus pour toujours. À faire quand un boss te bloque.'],
 deco:['','Des effets pour le style : ils changent l\'apparence de ta bande, jamais sa force.']};
const gains=l=>l?`<span class="gains">${l.map(k=>icon(k)).join('')}</span>`:'';
// Un point rouge veut dire « il y a du nouveau » : il s'éteint quand on a ouvert le bouton, et revient quand la valeur monte
let VU=null;const PV={},vus=()=>VU||(VU=box.get('vu')||{});
const frais=(k,v)=>{if(SAI.on)return false;PV[k]=v=+v||0;if(v<(vus()[k]||0)){VU[k]=v;box.set('vu',VU)}return v>(VU[k]||0)};
const vuDe=k=>{if(PV[k]&&PV[k]!==vus()[k]){VU[k]=PV[k];box.set('vu',VU)}};
// L'étiquette « Gratuit » : quelque chose attend d'être pris, elle reste jusqu'à ce que ce soit fait
// Les explications longues attendent derrière ce bouton : l'écran d'un mode montre une image, un gain et un gros bouton (accord d'Alan, 1er janvier 2027)
const AIDE={
 raid:()=>`<p>Tu as une minute pour chaque dragon. Vaincu, il revient plus fort, sans relancer le raid. Tu repars du niveau ${raidStart()}.</p><p>Tes améliorations en bambou ne comptent pas : seules tes armes, tes skins, ta cuisine, tes synergies et tes renaissances font la différence.</p><p>Les sceaux paient les étoiles d'armes et, avec du jade, les skins Guerriers et Légendes. Les missions de la semaine sont dans Menu, puis Cadeaux.</p>`,
 chasse:()=>'<p>Les ennemis arrivent de partout. Si un seul touche le château, c\'est fini, et tu reprendras à la même vague.</p><p>Joue autant que tu veux. Comme en raid, les améliorations en bambou ne comptent pas.</p>',
 pagode:()=>`<p>Grimpe d'une traite jusqu'à l'étage qui te résiste, autant de fois que tu veux. Comme en raid, les améliorations en bambou ne comptent pas.</p><p>Dans ${seasonLeft()} j, tout le monde repart de l'étage 1 et les gains reviennent.</p><p>Le palier des armes Yin et Yang suit toujours ta meilleure arme. Chaque niveau : dégâts +10\u00a0%. Les deux ensemble : dégâts ${pct(PAG.harmony-1)} pour toute la bande.</p>`,
 renaissance:()=>`<p>Tu repars de l'étape 1-1 sans bambou ni améliorations. Tu gardes tes armes, tes skins, ton jade, tes sceaux et tes bonus permanents.</p>${SAI.on?'':`<p>Finis tes 5 quêtes du jour pendant ${RULES.ultraJours} jours dans la semaine : un Ultra Renaître offert.</p>${SORTIE||BOU.on?'':'<p>À l\'unité : 0,99 €, bientôt.</p>'}`}`};
const aideBtn=k=>`<div class="aide"><button class="btn" data-a="aide" data-v="${k}">Comment ça marche</button></div>`;
// Un bouton peut réunir plusieurs écrans, affichés en onglets (accord d'Alan, 31 décembre 2026) : [nom du bouton, ses onglets]. Le premier donne son nom au bouton
const FOYER={missions:['Cadeaux',[['missions','Missions'],['passe','Passe'],['fete','Fête']]],skins:['Équipe',[['skins','Skins'],['cuisine','Cuisine'],['amis','Copains']]]};
const foyer=k=>Object.keys(FOYER).find(f=>FOYER[f][1].some(o=>o[0]===k)),MQ={};
const onglets=k=>foyer(k)?FOYER[foyer(k)][1].filter(o=>isOpen(o[0])&&(o[0]!=='fete'||feteNow())):[];
const marque=(k,gratuit,v)=>{const n=frais(k,v),h=foyer(k);MQ[k]=[!!gratuit,n&&!gratuit];const l=h?onglets(k).map(o=>MQ[o[0]]||[]):[MQ[k]],b=$('#b-'+(h||k)),g=l.some(x=>x[0]);cls(b,'offert',g);cls(b,'dot',!g&&l.some(x=>x[1]))};
Object.assign(EN,{'Coupe tout en # secondes':'Cut everything in # seconds','Coupe tous les bambous en # secondes. Le jade sert à acheter des armes.':'Cut every bamboo in # seconds. Jade buys weapons.','Casse des cristaux, # fois par jour':'Break crystals, # times a day','Casse un maximum de cristaux en une minute. C\'est ta plus grosse source de jade.':'Break as many crystals as you can in a minute. It\'s your biggest source of jade.','Bats le dragon chaque jour':'Beat the dragon every day','Bats le dragon. Les sceaux renforcent tes armes et ouvrent les plus beaux skins.':'Beat the dragon. Seals strengthen your weapons and unlock the finest skins.','Grimpe le plus haut possible':'Climb as high as you can','Bats les gardiens, étage après étage. Des armes uniques t\'attendent en chemin.':'Beat the guardians, floor after floor. Unique weapons await on the way.','Défends ton château':'Defend your castle','Empêche les ennemis de toucher ton château. L\'ambre sert à adopter des copains.':'Keep enemies away from your castle. Amber lets you adopt buddies.','Un cadeau par jour et du jade':'A daily gift and some jade','Des récompenses rien qu\'en jouant':'Rewards just for playing','Skins et bonus':'Skins and bonuses','Des cadeaux, pour quelques jours':'Gifts, for a few days only','Des plats qui augmentent tes dégâts':'Dishes that boost your damage','Chaque plat rend toute ta bande plus forte. Deux plats identiques en font un meilleur.':'Every dish makes your whole squad stronger. Two identical dishes make a better one.','De petits animaux qui t\'aident':'Little animals that help you','Trois animaux te suivent : ils te font récolter plus et marcher plus vite.':'Three animals follow you: you harvest more and walk faster.','Tes amis, ta guilde et le Titan':'Your friends, your guild and the Titan','Repartir du début, mais plus fort':'Start over, but stronger','Tu repars de la première étape avec des bonus pour toujours. À faire quand un boss te bloque.':'You start again from the first stage with permanent bonuses. Do it when a boss blocks you.','Des effets pour le style : ils changent l\'apparence de ta bande, jamais sa force.':'Style effects: they change how your squad looks, never its strength.','Tu gagnes':'You earn','Tout lancer':'Start all'});
function buildHud(){SUI.k=SUI.l="";
  document.documentElement.lang=LANG;
  const sq=(k,n)=>`<button class="sq" id="b-${k}" data-p="${k}">${icon({missions:"coffre"}[k]||k)}<span class="o">${n}</span>${QUOI[k]?`<small>${QUOI[k][0]}</small>`+gains(QUOI[k][2]):''}</button>`;
  // En permanence : ce qui sert tout le temps. Le reste est rangé dans deux groupes, Combats et Menu
  const grp=(k,h)=>`<div class="grp" id="g-${k}">${h}</div>`;
  $('#hud').innerHTML=trHTML(`<div id="top"><button id="gear" aria-label="Réglages">${icon('reglages')}</button>
   <div class="pill" id="pg">${icon('bambou')}<span></span></div><div class="pill" id="pj" data-a="jade">${icon('jade')}<span></span></div><div class="pill" id="ps">${icon('sceau')}<span></span></div></div>
  <button id="b-coupe" aria-label="Classement">${icon('coupe')}<span class="o"></span></button>
  <button id="b-sai" aria-label="Changer de partie" style="display:none"></button>
  <button id="b-boost" aria-label="Boosts">${icon('boost')}<span class="o"></span></button>
  <div id="stage"><div id="ligne"><div class="o" id="sname"></div><div id="dots"></div></div><div id="prog"><i></i><b class="o"></b></div><div class="o" id="but"></div><button class="btn r" id="bossbtn">${icon('boss')}Défier le boss</button></div>
  <div class="side l">${sq('armes','Armes')}${sq('skins','Skins')}<button class="sq" id="b-pousse" data-g="pousse"><svg viewBox="${PATE.guide_pic.slice(0,4).join(' ')}" aria-hidden="true">${pateImg('guide_pic')}</svg><span class="o">Pousse</span></button></div><button id="suite"></button>
  ${grp('pousse','')}
  <div class="side r"><button class="sq" id="b-renfort"><svg viewBox="${PATE.ally.slice(0,4).join(' ')}" aria-hidden="true">${pateImg('ally')}</svg><span class="o">Renfort</span></button><button class="sq" id="b-combats" data-g="combats">${icon('combats')}<span class="o">Combats</span></button><button class="sq" id="b-menu" data-g="menu">${icon('menu')}<span class="o">Menu</span></button></div>
  ${grp('combats','<p class="jou">Aujourd\'hui</p>'+sq('mine','Mine')+sq('raid','Raid')+'<p class="jou">Quand tu veux</p>'+sq('arene','Clairière')+sq('duel','Duel')+sq('pagode','Pagode')+sq('chasse','Chasse'))}
  ${grp('menu',`<button class="sq" id="b-rappel" style="display:none"><svg viewBox="${PATE.guide_pic.slice(0,4).join(' ')}" aria-hidden="true">${pateImg('guide_pic')}</svg><span class="o">Rappeler Pousse</span><small>Ses conseils reviennent en bas à gauche</small></button><button class="sq" id="b-profil" data-p="profil">${icon('skins')}<span class="o">Mon profil</span><small>Ton niveau, tes étapes, ta collection</small></button>`+sq('missions','Cadeaux')+sq('boutique','Boutique')+sq('rang','Amis')+sq('renaissance','Renaître')+`<button class="sq" id="b-boostm" data-p="boost">${icon('boost')}<span class="o">Boost</span><small>${QUOI.boost[0]}</small></button>`+`<button class="sq lock" id="b-next"></button><button class="sq petit" id="b-infos" data-p="infos">${icon('infos')}<span class="o">Infos</span></button><button class="sq petit" id="b-admin" data-p="admin">${icon('etoile')}<span class="o">Concepteur</span></button>`)}
  <div id="titan"></div><div id="pvp"></div><div id="pvpb"></div><div id="chrono">${icon('sablier')}<div><i></i></div><b class="o"></b></div><button class="btn r" id="exit">Sortir</button><div id="fz"><i></i><b class="o"></b></div><button class="btn no" id="auto">Auto</button><button class="btn" id="mode">×1</button>
  <div id="ups">${Object.keys(UPN).map(k=>`<button class="up" data-k="${k}">${icon(UPN[k][1])}<small class="o"></small><b class="o"></b><u>${icon('bambou')}<span></span></u></button>`).join('')}</div>`);
  on($('#exit'),()=>{sfx('ui');
    if(G.mode==='titan'){if(!G.over)modal('<h2>Quitter le combat ?</h2><p>Tes dégâts déjà faits comptent, mais cet essai est utilisé.</p>',[['Quitter','r',()=>titanEnd(1)],['Continuer','g']]);return}
    if(G.mode==='raid'){if(!G.over)modal(`<h2>Quitter le raid ?</h2><p>Tu gardes les sceaux déjà gagnés. Ce raid compte dans tes ${RULES.raidDay} du jour.</p>`,[['Quitter','r',()=>raidEnd()],['Continuer','g']]);return}
    if(G.nid){if(!G.over)nidFin(false);return}
    startStage();hud(true)});
  on($('#b-rappel'),()=>{showGroup(null);S.opt.sansP=false;sfx('ui');save();hud(true);toast('Pousse est de retour !')});
  on($('#b-next'),()=>{const n=nextNews();if(n){sfx('ui');toast(`<b>${n[4]}</b> <span>s'ouvre à l'étape ${stageName(n[1])}</span>`)}});
  $('#b-admin').style.display=NET.adm?'':'none';$('#b-boutique').style.display=BOU.on?'':'none';
  on($('#gear'),()=>openSheet('reglages'));on($('#suite'),()=>suiteVa(SUI.x));
  on($('#b-coupe'),coupe);on($('#b-sai'),changePartie);on($('#b-boost'),()=>{showGroup(null);openPanel('boost')});
  on($('#pj'),()=>{sfx('ui');jadeModal()});on($('#bossbtn'),()=>{sfx('ui');challengeBoss()});
  document.querySelectorAll('.sq[data-p]').forEach(b=>on(b,()=>{showGroup(null);openPanel(ongletDe(b.dataset.p))}));
  // Un groupe qui ne contient encore qu'un seul bouton l'ouvre directement
  document.querySelectorAll('.sq[data-g]').forEach(b=>on(b,()=>{const k=b.dataset.g,l=inGroup(k);sfx('ui');if(k!=='pousse'&&l.length===1)openPanel(ongletDe(l[0].dataset.p));else {showGroup(UI.grp===k?null:k);hud(true)}}));
  on($('#b-renfort'),()=>{vuDe('renfort');if(S.max<RULES.allyFrom){sfx('no');toast('Atteins l\'étape 1-5 pour appeler le renfort');return}
    const o=toggleAlly();if(!(o&&G.ally>0))sfx('ui');toast(SAI.on?o?'Le Phénix vient t\'aider : 30 secondes toutes les 10 minutes':'Le Phénix se repose : il attend en stock':o?'Renfort activé : 30 secondes toutes les 10 minutes':'Renfort coupé : il attend en stock');save();hud(true)});
  on($('#mode'),()=>{UI.mode=UI.mode===1?10:UI.mode===10?'max':1;sfx('ui');hud(true)});
  on($('#auto'),()=>{if(!autoUpOpen()){openPanel('auto');return}S.autoUp=!S.autoUp;sfx('ui');toast(S.autoUp?'Améliorations automatiques':'Améliorations à la main');hud(true)});
  // Appui long : achète en continu
  document.querySelectorAll('.up').forEach(b=>{
    let h=null,n=0;const k=b.dataset.k,stop=()=>{clearTimeout(h);h=null};
    const go=()=>{if(buyUp(k,UI.mode)){sfx('buy');b.animate([{transform:'scale(1.07)'},{transform:'scale(1)'}],120);if(S.tuto<2)S.tuto=2;hud(true);h=setTimeout(go,n++?85:380)}else{if(!n)sfx('no');stop()}};
    b.addEventListener('pointerdown',e=>{if(e.button)return;audioOn();n=0;stop();go()});
    for(const t of ['pointerup','pointercancel','pointerleave'])b.addEventListener(t,stop);
    b.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){n=0;go();stop()}});
    b.addEventListener('contextmenu',e=>e.preventDefault());
  });
}
const set=(el,t)=>{if(el&&el._t!==t){el._t=t;el.textContent=tr(t)}};
const cls=(el,c,v)=>{if(el.classList.contains(c)!==!!v)el.classList.toggle(c,!!v)};
const bump=k=>{const e=$(k==='jade'?'#pj':'#pg');if(!e||e._b>performance.now())return;e._b=performance.now()+400;const s=e.querySelector('svg');if(s.animate)s.animate([{transform:'none'},{transform:'scale(1.3)',offset:.4},{transform:'none'}],220)};
let hudT=0;
function hud(force){
  const now=performance.now();if(!force&&now-hudT<150)return;hudT=now;
  const flat=G.mode!=='stage',boss=G.trees.find(t=>t.boss&&t.hp>0),timed=G.timer>0&&(flat||isBoss());
  const max=G.mode==='raid'?RULES.raidTime:G.mode==='arena'?RULES.arenaTime:G.mode==='mine'?RULES.mineTime:G.mode==='pagode'?PAG.time:G.nid?SAIS.temps:G.mode==='eveil'?EV.time:G.mode==='titan'?TITAN.time:RULES.bossTime;
  const round=G.round,bar=timed&&!round,f=bar?G.timer/max:clamp(G.done/G.total,0,1);cls($('#hud'),'duel',round);cls($('#hud'),'raid',G.mode==='raid'||G.mode==='eveil');cls($('#hud'),'guerre',G.mode==='guerre');cls($('#hud'),'titan',G.mode==='titan');titanHud();pvpHud();
  if(round){const h=G.mode==='hunt',l=h?alive().length:0;$('#chrono i').style.transform=`scaleX(${clamp(h?l/G.total:G.timer/max,0,1)})`;set($('#chrono b'),h?l+' / '+G.total:Math.ceil(Math.max(0,G.timer))+' s');cls($('#chrono'),'vite',!h&&G.timer<10);cls($('#chrono'),'foes',h)}
  cls($('#prog'),'t',bar);$('#prog i').style.transform=`scaleX(${f})`;set($('#prog b'),bar?clock(G.timer):Math.round(f*100)+' %');
  set($('#sname'),G.mode==='raid'?'Raid niveau '+G.lvl:G.nid?'Le gardien de la saison':G.mode==='eveil'?'Éveil '+G.lvl:G.mode==='arena'?`Clairière ${G.lvl}`:G.mode==='mine'?'Galerie '+G.lvl:G.mode==='hunt'?'Vague '+G.wave:G.mode==='titan'?'':G.mode==='guerre'?'Duel amical':G.mode==='pagode'?`Étage ${G.lvl}${G.hard?' · Difficile':''}`:(SAI.on?'Saison · ':'Étape ')+stageName());
  const d=flat?'':S.s%5+(isBoss()?'b':'');if($('#dots')._t!==d){$('#dots')._t=d;$('#dots').innerHTML=flat?'':[0,1,2,3].map(i=>`<i class="${i<S.s%5?'d':i===S.s%5?'n':''}"></i>`).join('')+icon('boss').replace('<svg','<svg class="'+(isBoss()?'n':'')+'"')}
  {const o=objectif();set($('#but'),o);$('#but').style.display=o&&(S.max<10||isBoss()||S.farm)?'':'none'}cls($('#hud'),'sceaux',['armes','skins','raid','eveil','pagode'].includes(UI.sheet)||G.mode==='raid'||G.mode==='eveil'||G.mode==='pagode');reste();cupHud();$('#bossbtn').style.display=S.farm&&!flat?'inline-flex':'none';
  set($('#pg span'),fmt(S.gold));set($('#pj span'),fmt(skinJade()));set($('#ps span'),fmt(S.seal));
  const vals={p:fmt(hitDamage()),v:speedMult()<100?'×'+vir(speedMult().toFixed(2)):'×'+fmt(speedMult()),r:'×'+(goldMult()<100?vir(goldMult().toFixed(2)):fmt(goldMult()))};
  document.querySelectorAll('.up').forEach(b=>{const k=b.dataset.k,n=upCount(k,UI.mode),c=upCost(k,n);set(b.querySelector('small'),UPN[k][0]+' '+S.lv[k]);set(b.querySelector('b'),vals[k]);set(b.querySelector('u span'),fmt(c));cls(b,'ok',S.gold>=c)});
  set($('#mode'),UI.mode==='max'?'Max':'×'+UI.mode);
  const z=G.frenzy>0;cls($('#fz'),'on',z);$('#fz i').style.transform=`scaleX(${z?G.frenzy/fringT():G.gauge})`;set($('#fz b'),z?'FRINGALE ! ×3':'Tape l\'écran : fringale');
  const jour=Math.floor(Date.now()/864e5);
  marque('armes',crateReady()&&!bagFull(),S.jade>=RULES.cratePrice&&!bagFull());
  marque('skins',false,(S.max>=2?S.box:0)+SKINS.filter(canBuy).length);
  marque('passe',passReady());
  set($('#b-skins .o'),!SAI.on&&onglets('skins').length>1?'Équipe':'Skins');marque('fete',isOpen('fete')&&!!feteNow()&&FPRIZE.some((_,i)=>feteCan(i)));
  {const b=$('#b-renfort'),a=G.ally>0&&S.allyOn,n=S.allyS+(S.allyLeft>0?1:0),shut=S.max<RULES.allyFrom;cls(b,'lock',shut||flat);cls(b,'rest',!S.allyOn&&!n);cls(b,'on',!!S.allyOn);cls(b,'live',a);cls(b,'dot',frais('renfort',!S.allyOn&&n>0&&!shut&&!flat));set(b.querySelector('span'),shut?'Renfort':a?Math.ceil(G.ally)+' s':!S.allyOn?(n?'Renfort'+(n>1?' ×'+n:''):'Coupé'):n?'Renfort':clock((S.allyAt-Date.now())/1000))}
  marque('missions',giftReady()||DAILY.some((_,i)=>dayReady(i))||semPret());
  marque('pagode',false,S.max>=PAG.from&&(flatDps()*harmony()>PAG.need(pagDone(0)+3)&&pagDone(0)<PAG.top||YYS.some(t=>S.yy[t]&&S.yy[t]<PAG.max&&S.perle>=PAG.cost(S.yy[t])))?pagDone(0)+1:0);{const n=frais('rang',!SAI.on&&S.max>=7&&!G.guest&&!Object.keys(S.gT).length&&lenders().length>0);cls($('#b-menu'),'msg',mainS().max>=7&&(unreadAny()||spPret()>0));cls($('#b-rang'),'dot',mainS().max>=7&&(unreadAny()||spPret()>0||n))}marque('mine',false,S.max>=4&&S.mineN<RULES.mineDay?jour:0);{const a=S.autoUp&&autoUpOpen();cls($('#auto'),'no',!a);cls($('#auto'),'g',a)};cls($('#b-boost'),'on',boostAll());
  marque('cuisine',S.max>=4&&freeDish()>0&&S.fish.length<PANS);marque('amis',false,isOpen('amis')&&S.amber>=RULES.petAmber);marque('chasse',false,S.max>=7&&!S.huntN?jour:0);{const b=$('#b-boost'),l=Object.keys(BOOST).filter(k=>boostOn(k)||x4On());cls(b,'dot',frais('boost',!l.length?jour:0));cls(b,'actif',l.length>0);cls(b,'or',l.length>2);cls(b,'appel',!l.length&&S.farm);cls(b,'fort',!l.length&&S.farm);const la=isOpen('boost'),vu=l.length>0||S.farm;b.style.display=G.mode==='stage'&&la&&vu?'':'none';$('#b-boostm').style.display=la&&!vu?'':'none';set(b.querySelector('span'),S.bou.x4p?'×4':x4On()?clock((S.bou.x4-Date.now())/1000):l.length?clock((Math.min(...l.map(k=>S.boost[k]))-Date.now())/1000):'Boost')}
  if(UI.sheet==='auto'&&$('#bta'))set($('#bta'),S.bou.autop?'Pour toujours':autoUpOpen()?clock((S.bou.autoT-Date.now())/1000):'Inactif');if(UI.sheet==='boost'&&BOU.on&&$('#btx'))set($('#btx'),S.bou.x4p?'Pour toujours':x4On()?clock((S.bou.x4-Date.now())/1000):'Inactif');if(UI.sheet==='boost')for(const k in BOOST)set($('#bt-'+k),boostOn(k)?clock((S.boost[k]-Date.now())/1000):'Inactif');
  if($('#ff')){const n=freeDish();set($('#ff span'),n?`Gratuit ×${n}`:clock(RULES.dishEvery-(Date.now()-S.fishAt)/1000));cls($('#ff'),'no',!n)}
  
  marque('raid',false,S.max>=9&&S.raidN<RULES.raidDay?jour:0);marque('arene',false,arenaReady()?S.arena:0);
  avecMain(()=>marque('infos',false,S.max>=3?NOUV.length:0));
  marque('renaissance',false,Object.keys(S.rb).some(k=>S.seeds>=rbCost(k))||S.s>=RULES.rebirthAt&&(S.farm||S.ultra>0)?S.rebirths+1:0);
  arVeille();news();groups();tuto();suiteHud();saisonHud();bulleHud();
  if(UI.sheet==='armes'){const e=$('#free');if(e){const r=crateReady();cls(e,'no',!r);cls(e,'g',r);set(e.querySelector('span'),r?'Gratuit !':clock((S.crateAt-Date.now())/1000))}}
}
// L'arène est à portée quand la puissance de la bande couvre ses points de vie
const arenaReady=()=>S.max>=2&&bandDps()*30>RULES.arenaHp(S.arena)*RULES.arenaTrees(S.arena);
const skinCost=s=>s.id==='maitre'?'<span>Parrainage</span>':`<span class="both">${s.jade?cur('jade',s.jade):'<span>Offert</span>'}${s.seal?cur('seal',s.seal):''}</span>`;
const canBuy=s=>s.id!=='maitre'&&!skinActif(s.id)&&tierOpen(s.t)&&skinJade()>=s.jade&&S.seal>=s.seal;
// Premiers pas : un seul conseil à la fois, au moment où il sert. [nom, quand, déjà compris, phrase, bouton à éclairer]
// Sauf les deux premiers, un conseil ignoré disparaît au bout de 14 secondes et ne revient pas
const pairs=()=>{const n={};return S.bag.some(k=>k&&!isYY(k)&&wpn(k).r<RAR.length-1&&(n[wpn(k).r]=(n[wpn(k).r]||0)+1)>1)};
const STEPS=[
 ['tir',()=>1,()=>S.taps>=8||S.tuto>0,'Tape l\'écran pour tirer plus vite !'],
 ['force',()=>S.gold>=upCost('p'),()=>S.tuto>1,'Rends ton panda plus fort','.up[data-k=p]'],
 ['but',()=>S.tuto>1,()=>S.max>0,'Coupe tous les bambous pour passer à l\'étape suivante'],
 ['coffre',()=>S.max>=1&&crateReady(),()=>S.crateAt>0,'Une arme gratuite t\'attend !','#b-armes'],
 ['vitesse',()=>S.max>=1&&S.gold>=upCost('v'),()=>S.lv.v>1,'Vitesse : tes pandas tirent plus vite','.up[data-k=v]'],
 ['recolte',()=>S.max>=2&&S.gold>=upCost('r'),()=>S.lv.r>1,'Récolte : chaque bambou rapporte plus','.up[data-k=r]'],
 ['doigt',()=>S.max>=2,()=>S.tuto4,'Garde le doigt appuyé pour diriger ta bande'],
 ['arene',()=>arenaReady(),()=>S.arena>1,'Nettoie une clairière pour gagner du jade','#b-arene'],
 ['invoque',()=>S.jade>=RULES.cratePrice&&!bagFull(),()=>Object.keys(S.disc).length>3,'Échange ton jade contre l\'arme de ton choix','#b-armes'],
 ['fusion',()=>pairs(),()=>(S.dn.merge||0)>0||Object.keys(S.disc).some(k=>wpn(k).r>0),'Glisse une arme sur une autre du même palier pour les fusionner','#b-armes'],
 ['bande',()=>squad()>1,()=>squad()>2,'Chaque arme équipée amène un panda dans ta bande'],
 ['renfort',()=>isBoss()&&allyReady(),()=>S.allyN>0,'Un boss ! Touche « Renfort » : le panda roux vient t\'aider','#b-renfort'],
 ['skin',()=>isOpen('skins')&&SKINS.some(canBuy),()=>S.skins.length>1,'Achète ton premier skin !','#b-skins'],
 ['ami',()=>isOpen('rang'),()=>Object.keys(S.gT).length>0||(NET.board||[]).length>1,'Invite un ami : son panda viendra t\'aider','#b-rang'],
 ['echec',()=>S.farm&&S.max<20&&S.max===S.s,()=>false,'Raté ? Améliore tes pandas, puis touche « Défier le boss »','#bossbtn'],
 ['auto',()=>S.max>=5&&!UI.sheet,()=>S.autoUp,'« Auto » achète les améliorations à ta place','#auto'],
 ['renaitre',()=>S.farm&&S.s>=RULES.rebirthAt,()=>S.rebirths>0,'Bloqué ? Renais pour repartir plus fort','#b-renaissance']];
let tipT=0,tipK='';
function tuto(){
  const t=$('#tip');let m='';document.querySelectorAll('.hl').forEach(e=>e.classList.remove('hl'));
  if(!UI.sheet&&G.steer)S.tuto4=1;
  // Pousse parle à la place de l'étiquette. Il ne reste que pour les parties déjà avancées
  if(guide()){t.style.display='none';return}
  const st=G.mode==='stage'&&!$('#modal').classList.contains('on')&&STEPS.find(x=>!S.tu[x[0]]&&!x[2]()&&x[1]());
  // Dans l'écran des armes, on éclaire le bouton utile
  if(st&&UI.sheet==='armes'&&UI.view==='inv'){const e=st[0]==='coffre'?$('#free'):st[0]==='invoque'?$('.big1'):null;if(e)e.classList.add('hl')}
  if(st&&!UI.sheet){
    m=st[3];if(st[4]){const e=$(st[4]),g=e.closest('.grp');e.classList.add('hl');if(g&&UI.grp!==g.id.slice(2))$('#b-'+g.id.slice(2)).classList.add('hl')}
    const n=performance.now();if(tipK!==st[0]){tipK=st[0];tipT=n}else if(n-tipT>14000&&st[0]!=='tir'&&st[0]!=='force')S.tu[st[0]]=1;
  }else tipK='';
  t.style.display=m?'block':'none';if(m){set(t,m);t.style.bottom='calc(215*var(--k) + var(--sb))'}
}
function toast(html){
  const l=$('#toast').lastChild;if(l&&l._h===html)l.remove();
  const d=document.createElement('div');d.innerHTML=trHTML(html);d.querySelectorAll('[data-t]').forEach(e=>{e.textContent=decodeURIComponent(e.dataset.t)});d._h=html;$('#toast').append(d);while($('#toast').children.length>3)$('#toast').firstChild.remove();setTimeout(()=>d.remove(),2400)}
// Le bouton réuni ouvre l'onglet qui a quelque chose à prendre, sinon le premier
const ongletDe=k=>FOYER[k]?(onglets(k).find(o=>(MQ[o[0]]||[])[0])||onglets(k).find(o=>(MQ[o[0]]||[])[1])||[k])[0]:k;
const semPret=()=>isOpen('raid')&&WEEKLY.some((_,i)=>weekReady(i));
const cadeaux=()=>(giftReady()?1:0)+(isOpen('raid')?WEEKLY.filter((_,i)=>weekReady(i)).length:0)+DAILY.filter((_,i)=>dayReady(i)).length+(isOpen('passe')?PASSF.reduce((n,_,i)=>n+passCan(i,0)+passCan(i,1),0):0)+(isOpen('fete')&&feteNow()?FPRIZE.filter((_,i)=>feteCan(i)).length:0);
const ongletsHtml=k=>{const l=onglets(k);if(l.length<2||UI.view!=='inv')return '';const n=foyer(k)==='missions'?cadeaux():0;
  return `<div class="tabs foy">${l.map(([o,t])=>`<button data-a="onglet" data-v="${o}" class="${o===k?'on':''} ${(MQ[o]||[])[0]&&o!==k?'dot':''}">${t}</button>`).join('')}</div>${n>1?`<div class="tout"><button class="btn g" data-a="toutprendre">Tout prendre (${n})</button></div>`:''}`};
const openPanel=k=>k!=='veille'?openSheet(k):G.mode==='stage'?startVeille():(sfx('no'),toast('Termine d\'abord ton défi'));
const inGroup=k=>[...$('#g-'+k).children].filter(e=>e.style.display!=='none'&&e.dataset.p&&(!SAI.on||SAIMENU.includes(e.id)));
function showGroup(k){if(UI.grp===k)return;if(UI.grp)for(const e of inGroup(UI.grp))for(const o of foyer(e.id.slice(2))?FOYER[e.id.slice(2)][1]:[[e.id.slice(2)]])vuDe(o[0]);UI.grp=k;if(k)cls($('#pousse'),'cache',true);UI.grpM=G.mode;for(const g of ['combats','menu','pousse']){cls($('#g-'+g),'on',g===k);cls($('#b-'+g),'open',g===k)}}
// Combats : ce qui est limité dans la journée en haut, avec les essais restants ; le reste quand on veut (accord d'Alan, 1er janvier 2027)
function reste(){
  for(const [k,n] of [['mine',RULES.mineDay-S.mineN],['raid',RULES.raidDay-S.raidN]]){const b=$('#b-'+k);let e=b.querySelector('.rst');if(!e){e=document.createElement('em');e.className='rst';b.append(e)}set(e,n>0?`Reste ${n}`:'Demain');cls(e,'fini',n<=0)}
  const j=isOpen('mine')||isOpen('raid');document.querySelectorAll('#g-combats .jou').forEach(e=>{e.style.display=j?'':'none'})}
// Le bouton d'un groupe apparaît avec sa première nouveauté et porte la pastille de ce qu'il contient
function groups(){for(const g of ['combats','menu']){const l=inGroup(g),b=$('#b-'+g);b.style.display=l.length?'':'none';const c=l.some(e=>e.classList.contains('offert'));cls(b,'offert',c);cls(b,'dot',!c&&l.some(e=>e.classList.contains('dot')&&(g==='menu'||e.id==='b-mine'||e.id==='b-raid')))}// Un groupe ouvert reste ouvert dans tous les modes. Il ne se ferme que si un panneau s'ouvre ou si le mode change
  if(UI.grp&&(UI.grpM!==G.mode||UI.sheet))showGroup(null)}
function openSheet(k){
  if(SAI.on&&!SAIECR.includes(k)){if(k==='reglages')k='sreglages';else if(k==='skins')k='boutsai';else return}
  if(!(enSocial(k)?avecMain(()=>isOpen(k)):isOpen(k))){const n=NEWS.find(n=>n[0]===k);sfx('no');toast(`<b>${n[4]||'Nouveau !'}</b> <span>${quand(n).replace('S','s')}</span>`);return}
  if((k==='raid'||k==='mine'||k==='arene'||k==='chasse'||k==='pagode'||k==='eveil'||k==='renaissance'||k==='duel')&&G.mode!=='stage'){sfx('no');toast('Termine d\'abord ton défi');return}
  sfx('ui');if(SAI.on&&(enSocial(k)||k==='infos'))avecMain(()=>vuDe(k));else vuDe(k);UI.sheet=k;UI.view='inv';newDay();drawSheet();if(k==='duel'){if(!AR.d||Date.now()-AR.at>20000)arLoad();setTimeout(()=>{arCadeaux();if(UI.sheet==='duel'&&!arMoi().tu)arTuto()},300)}if(k==='rang'){refreshBoard();loadGuild();loadTalks();if(pseudoManque()&&!UI.nomVu){UI.nomVu=true;setTimeout(()=>{if(UI.sheet&&pseudoManque()&&!$('#modal').classList.contains('on'))joinModal()},250)}}if(k==='admin'){ADM.p=null;admList()}if(k==='passe'){const e=$('#pnow'),b=$('#sheet .body');b.scrollTop=e.offsetTop-b.offsetTop-e.offsetHeight}$('#sheet').classList.add('on');hud(true);
}
// Une tuile tenue au doigt vit hors du panneau : le panneau n'est jamais redessiné pendant le geste, et le fermer la lâche
function closeSheet(){if(UI.drag)UI.drag();UI.sheet=null;$('#sheet').classList.remove('on');hud(true)}
function drawSheet(){
  if(enSocial(UI.sheet)&&S!==SAI.main)return avecMain(drawSheet);
  if(UI.sheet==='chat'&&$('#say')){fillChat();return}// le texte en cours d'écriture reste en place
  if(UI.drag){UI.redraw=true;return}UI.redraw=false;if(!UI.sheet)return;
  const b=$('#sheet .body'),y=b?b.scrollTop:0,el=$('#sheet'),same=el._k===UI.sheet+UI.tier+UI.view;el._k=UI.sheet+UI.tier+UI.view;
  const was={};if(same)for(const e of el.querySelectorAll('[data-m]'))was[e.dataset.m]=e.offsetTop;
  const [t,h]=SHEETS[UI.sheet](),Q=UI.view==='inv'&&QUOI[UI.sheet],q=Q&&Q[1]?`<div class="sert"><span>${Q[1]}</span>${Q[2]?`<em>Tu gagnes</em>${gains(Q[2])}`:''}</div>`:'';
  el.innerHTML=trHTML(`<header><h2>${t}</h2><button class="x" aria-label="Fermer"></button></header>${ongletsHtml(UI.sheet)}${q}${h}`);
  if(UI.sheet==='deco')essVit();el.querySelectorAll('[data-t]').forEach(e=>{e.textContent=decodeURIComponent(e.dataset.t)});
  on(el.querySelector('.x'),()=>{sfx('ui');closeSheet()});
  el.querySelectorAll('[data-a]').forEach(e=>on(e,ev=>{ev.stopPropagation();ACT[e.dataset.a](e.dataset.v,e)}));
  if(same&&$('#sheet .body'))$('#sheet .body').scrollTop=y;
  // Une mission prise glisse vers le bas, les suivantes remontent
  for(const e of el.querySelectorAll('[data-m]')){const d=was[e.dataset.m]-e.offsetTop;if(d)e.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.9,.3,1)'})}
  fillNames();fillCite();if(UI.sheet==='chat')fillChat();if(UI.sheet==='admin')fillAdmin();if(UI.sheet==='avis')fillAvis();if(UI.sheet==='armes')dragWeapons();if(UI.sheet==='amis')dragPets();if(UI.sheet==='cuisine'&&UI.view!=='col')dragDishes();
}
const rc=r=>`--r1:${RAR[r][1]};--r2:${RAR[r][2]}`;
// Une arme se lit d'un coup d'œil : couleur et numéro du palier, dessin, famille
const wIn=k=>{const w=wpn(k);return `<i class="tier">${w.r+1}</i>${weaponPic(k)}<span>${WTYPES[w.t].f}</span>`};
const wStats=(k,i)=>{const s=weaponStats(k,i);return `<em>${icon('puissance')}${fmt(s.dmg)}</em><em>${icon('vitesse')}${vir(s.every.toFixed(2))} s</em>`};
// Le sac : cases fixes, toujours visibles en entier. Un ancien sac trop rempli resserre ses cases au lieu de défiler
const bagGrid=(l,f)=>{const c=Math.max(4,Math.ceil(Math.sqrt(l.length))),n=c*Math.max(4,Math.ceil(l.length/c));return `<div class="cells" style="--c:${c}">${Array.from({length:n},(_,i)=>`<div class="cell" data-c="${i}">${l[i]==null?'':f(l[i],i)}</div>`).join('')}</div>`};
const SHEETS={
 skins(){
  const sai=(S.sks||[]).length>0;if(!UI.tier&&!sai)UI.tier=1;const l=UI.tier?SKINS.filter(s=>s.t===UI.tier):S.sks.map(k=>SKIN[k]).filter(Boolean),open=!UI.tier||tierOpen(UI.tier);
  return ['Skins',`<div class="tabs">${TIERS.map((n,i)=>`<button data-a="tier" data-v="${i+1}" class="${UI.tier===i+1?'on':''} ${SKINS.some(s=>s.t===i+1&&canBuy(s))?'dot':''}">${n}</button>`).join('')}${sai?`<button data-a="tier" data-v="0" class="${UI.tier?'':'on'}">Saison</button>`:''}</div>
  <div class="body"><div class="stat">Bonus de tous tes skins : dégâts ${pct(skinBonus())}, récolte ${pct(skinBonus()*.25)}<br>Il compte même sans porter le skin.</div><div style="text-align:center;margin-bottom:calc(14*var(--k))"><button class="btn v" data-a="syn">${icon('synergie')}Synergies</button><button class="btn" data-a="chef">${pandaIcon(S.tenue||S.wear[0],40)}Mon chef</button><button class="btn ${S.box?'g':''}" data-a="decos">${icon('coffre')}${S.box?`Décorations · ${S.box}`:'Décorations'}</button></div>
  ${open?'':'<div class="stat">Possède les 6 skins Guerriers pour ouvrir ce palier.</div>'}
  <div class="grid">${l.map(s=>{const own=S.skins.includes(s.id)||aSks(s.id);return `<button class="card ${own?'own':''}" data-a="${s.sk?'sks':'skin'}" data-v="${s.id}" style="background:${TIERBG[s.t-1]}">${pandaPic(s.id,84)}<span>${s.n}</span>${own?'<span>Possédé</span>':skinCost(s)}</button>`}).join('')}</div></div>`]},
 armes(){
  if(UI.view==='fam')return choixFamille();
  if(UI.view==='col')return ['Collection',`<div class="body"><div class="stat">Découvre les 5 armes d'un palier : bonus de dégâts permanent</div>
   ${RAR.map((R,r)=>`<div class="row ${wSynDone(r)?'done':''}" style="display:block"><b>Palier ${r+1} · ${R[0]} : dégâts ${pct(wSyn(r))} ${wSynDone(r)?'✓':''}</b><div class="grid f">${fams(r).map(t=>`<div class="card wc arm ${S.disc[t+'_'+r]?'':'off'}" style="${rc(r)}">${weaponPic(t+'_'+r)}<span>${WTYPES[t].f}</span></div>`).join('')}</div></div>`).join('')}</div><div class="foot"><button class="btn" data-a="view" data-v="inv">Retour aux armes</button></div>`];
  const n=slots(),l=syncBag(),full=!l.includes(null);
  return ['Armes',`<div class="slots">${[0,1,2,3].map(i=>{const k=S.eq[i];
    return `<div class="sl"><button class="btn star ${i<n?'':'no'}" ${i<n?`data-a="star" data-v="${i}"`:''}>${icon('etoile')}${S.star[i]}</button>${i>=n?`<div class="card slot empty">${icon('cadenas',34)}Étape ${stageName(RULES.squadAt[i])}</div>`:
     k?`<div class="card slot arm" data-slot="${i}" data-k="${k}" data-a="slot" data-v="${i}" style="${rc(wpn(k).r)}">${wIn(k)}${wStats(k,i)}${squad()>1?`<button class="off1" data-a="unequip" data-v="${i}" aria-label="Retirer"></button>`:''}</div>`:`<div class="card slot empty" data-slot="${i}" data-a="slot" data-v="${i}">Pose une arme ici</div>`}</div>`}).join('')}</div>
  <div class="hint two"><span>Glisse une arme en haut pour l'équiper.</span><button class="sw ${S.autoMerge?'on':''}" data-a="automerge">Fusion auto<i></i></button></div>
  <div class="body bag fix">${bagGrid(l,k=>`<div class="tile arm ${k===UI.pop?'pop':''}" data-k="${k}" style="${rc(wpn(k).r)}">${wIn(k)}</div>`)}</div>
  ${!full?`<div class="fam"><span>Prochaine arme</span>${weaponPic(famChoisie()+'_0',12)}<b>${WTYPES[famChoisie()].n}</b><button class="btn ${S.fam?'':'dot'}" data-a="view" data-v="fam">Changer</button></div>`:'<div class="hint">Le sac est plein : fusionne des armes.</div>'}
  <div class="foot gacha"><button class="btn g" id="free" data-a="free">${icon('coffre')}<span>Gratuit !</span></button><button class="btn big1 ${S.jade<RULES.cratePrice||full?'no':''}" data-a="crate"><small>Acheter</small>${cur('jade',RULES.cratePrice)}</button><div><span class="price">${icon('jade')}${fmt(S.jade)}</span><button class="btn" data-a="view" data-v="col">Collection</button></div></div>`]},
 cuisine(){
  if(UI.view==='col')return ['Livre de recettes',`<div class="body"><h3 style="margin-top:0">Chances de tirage</h3><div class="stat">${ODDS.map((o,i)=>`Gratuit : ${DISH[i]} ${o*100}\u00a0%${sansHasard()?'':` · Épique : ${DISH[i+1]} ${o*100}\u00a0%`}`).join('<br>')}</div>
   <div class="grid w">${DISH.map((n,r)=>`<div class="card wc ${S.fishDisc[r]?'':'off'}" style="background:#ffe3bd">${dishPic(r)}<span>${S.fishDisc[r]?n:'?'}</span></div>`).join('')}</div></div><div class="foot"><button class="btn" data-a="view" data-v="inv">Retour à la cuisine</button></div>`];
  return ['Cuisine',`<div class="body fix"><div class="tri"><div class="stat">Dégâts<br>${pct(dishPow())}</div><div class="stat">Chance critique<br>${Math.round(critRate()*100)}\u00a0%</div><div class="stat">Dégâts critiques<br>×${fmtX(critMult())}</div></div>
  <div id="kitchen"><div class="cook">${pandaPic('chef',100)}</div><b class="o">${S.fish.length}/${PANS}</b><div class="pans">${Array.from({length:PANS},(_,i)=>{const r=S.fish[i];return `<div class="pan">${STEAMER}${r===undefined?'':`<div class="dish" data-i="${i}" data-r="${r}">${dishPic(r,100)}</div><i class="tier">${r+1}</i>`}</div>`}).join('')}</div></div></div>
  <div class="hint">Glisse un plat sur son jumeau pour cuisiner le plat au-dessus.</div>
  <div class="foot"><button class="btn g" id="ff" data-a="dish" data-v="0">${icon('cuisine')}<span></span></button><button class="btn v ${S.jade<prixPlat()?'no':''}" data-a="dish" data-v="1">${sansHasard()?DISH[1]:'Épique'} ${cur('jade',prixPlat())}</button><button class="btn" data-a="view" data-v="col">Recettes</button></div>`]},
 amis(){const T=r=>RAR[r][1],l=syncPetBag();return ['Compagnons',`<div class="slots three">${S.petEq.map((r,i)=>r===null?`<div class="card slot empty" data-slot="${i}">Place libre</div>`:`<div class="card slot" data-slot="${i}" data-k="r${r}" data-a="petslot" data-v="${i}" style="background:${T(r)}"><i class="tier">${r+1}</i>${petPic(r,60)}<span>${PETS[r]}</span><em>Récolte ${pct(PMON[r])}</em><em>Marche ${pct(PMOVE(r))}</em></div>`).join('')}</div>
  <div class="hint">Glisse-le où tu veux : en haut pour l'équiper, en bas pour le retirer, sur son jumeau pour fusionner.</div>
  <div class="body bag fix">${bagGrid(l,x=>{const r=+x.slice(1);return `<div class="tile" data-k="${x}" style="background:${T(r)};${rc(r)}"><i class="tier">${r+1}</i>${petPic(r,72)}<span>${PETS[r]}</span></div>`})}</div>
  <div class="hint">${sansHasard()?'Avec l\'ambre : ':''}${PODDS.map((o,i)=>`${PETS[i]} ${o*100}\u00a0%`).join(' · ')}</div>
  <div class="foot"><button class="btn ${S.amber<RULES.petAmber?'no':'r'}" data-a="pet" data-v="amber">Invoquer ${cur('amber',RULES.petAmber)}</button><button class="btn ${S.jade<prixPet()?'no':'g'}" data-a="pet" data-v="jade">${sansHasard()?PETS[0]:'Invoquer'} ${cur('jade',prixPet())}</button><span class="price">${icon('ambre')}${fmt(S.amber)}</span></div>`]},
 chasse(){const w=S.hunt,nx=Math.ceil(w/10)*10;
  if(UI.view==='foe')return ['Tes ennemis',`<div class="body"><div class="foes">${FOES.map(f=>{const k=S.hunt>=f[3]||S.huntW>=f[3],b=PATE['m_'+f[0]],n=FOEN[f[0]];return `<div class="row ${k?'':'off'}"><svg viewBox="${b.slice(0,4).join(' ')}">${pateImg('m_'+f[0])}</svg><div><b>${k?n[0]:'Vague '+f[3]}</b>${k?n[1]:'Pas encore rencontré'}</div></div>`}).join('')}</div></div><div class="foot"><button class="btn" data-a="view" data-v="inv">Retour à la chasse</button></div>`];
  if(UI.view==='cha')return ['Améliorer le château',`<div class="body">${Object.keys(CASTLE).map(k=>{const c=CASTLE[k],n=S.castle[k],m=n>=c[2];return `<div class="row"><div><b>${c[0]} · ${n}/${c[2]}</b>${c[1]}</div>${m?'<span>Au maximum</span>':`<button class="btn ${S.amber>=castleCost(k)?'g':'no'}" data-a="castle" data-v="${k}">${cur('amber',castleCost(k))}</button>`}</div>`}).join('')}<div class="stat">Ton ambre : ${fmt(S.amber)}</div></div><div class="foot"><button class="btn" data-a="view" data-v="inv">Retour à la chasse</button></div>`];
  return ['Défendre le château',`<div class="body"><div class="hero keep"><svg viewBox="-150 -295 300 340">${pateImg('castle')}</svg><b class="o">Vague ${w}</b><span class="o">Meilleure vague de la semaine : ${S.huntW}</span></div>
  <div style="text-align:center;margin-bottom:calc(14*var(--k))"><button class="btn r play" data-a="hunt">Défendre</button></div>
  <div class="row">${icon('ambre')}<div><b>Vague ${w} : ${RULES.huntAmber(w)} ambres</b>une seule fois par vague${S.huntN?'':`<br>Première vague du jour : ${RULES.huntBonus} de plus`}</div></div>
  <div class="row">${icon('boss')}<div><b>Chef à la vague ${nx}</b><div class="prices">${cur('amber',RULES.huntAmber(nx))}${cur('jade',RULES.huntJade(nx))}</div></div></div>
  <div class="duob"><button class="btn" data-a="view" data-v="foe">Tes ennemis</button>${RULES.castleUp?`<button class="btn ${Object.keys(CASTLE).some(k=>S.castle[k]<CASTLE[k][2]&&S.amber>=castleCost(k))?'g':''}" data-a="view" data-v="cha">Améliorer le château</button>`:''}</div>${aideBtn('chasse')}</div>`]},
 boost(){if(BOU.on)return boostEssai();return ['Boosts',`<div class="body"><div class="hero" style="background:#3f8f5a"><b class="o">${boostAll()?'Les 3 sont actifs : ×4 !':'Un boost : ×2. Les trois ensemble : ×4 !'}</b></div><div style="text-align:center;margin-bottom:calc(14*var(--k))"><button class="btn g play" data-a="boosts">Tout lancer · +5 min</button></div>
  ${Object.keys(BOOST).map(k=>`<div class="row">${icon(UPN[k][1])}<div><b>${BOOST[k]} ×${boostAll()?4:2}</b><span id="bt-${k}"></span></div><button class="btn" data-a="boost" data-v="${k}">+5 min</button></div>`).join('')}<p>Gratuits, jusqu'à 30 minutes d'avance. Ils ne comptent pas dans les raids et la chasse.</p></div>`]},
 synergie(){return ['Synergies',`<div class="body"><div class="stat">Réunis une série complète : tous tes dégâts sont multipliés.<br>Total actuel : ${pct(synBonus())}</div>${SYN.map(y=>`<div class="row ${synDone(y)?'done':''}"><div><b>${y.n} ${synDone(y)?'✓':''}</b>Dégâts ${pct(y.b)}</div><div class="mini" style="flex:none">${y.l.map(k=>`<span class="${S.skins.includes(k)?'':'off'}" style="background:${TIERBG[SKIN[k].t-1]};width:calc(92*var(--k));height:calc(98*var(--k));display:grid;place-items:center">${pandaPic(k,88)}</span>`).join('')}</div></div>`).join('')}<button class="btn" data-a="tocol">Collection d'armes</button></div>`]},
 raid(){const left=RULES.raidDay-S.raidN;return ['Raid du dragon',`${raidTabs(0)}<div class="body"><div class="hero" style="background:#3d3168"><svg viewBox="${PATE[cousin('dg_'+dragonForm(S.raid))].slice(0,4).join(' ')}" style="width:62%">${pateImg(cousin('dg_'+dragonForm(S.raid)))}</svg><b class="o">${DRAGONS[dragonForm(S.raid)][0]}</b><span class="o">À battre : niveau ${S.raid}</span><br>Points de vie : ${fmt(RULES.raidHp(S.raid))}</div>
  <div style="text-align:center;margin-bottom:calc(14*var(--k))"><button class="btn ${left>0?'r':'no'}" data-a="raid">Défier · ${left}/${RULES.raidDay} aujourd'hui</button>${left>0?'':pubBtn('raid')}</div>
  <div class="row">${icon('sceau')}<div><b>${RULES.raidSeal(S.raid)} sceaux par nouveau dragon</b>pour tes armes et tes skins</div></div>${aideBtn('raid')}</div>`]},
 eveil(){
  const n=evSum();return ['Boss éveillés',`${raidTabs(1)}<div class="body"><div class="stat">Éveils vaincus : ${n}/${WORLDS.length*EV.top}<br>Dégâts de toute la bande : ${pct(evBonus())}</div>
  <div class="eveils">${WORLDS.map((w,i)=>{const o=evOpen(i),l=evLv(i),f=l>=EV.top,k=cousin('b_'+w.boss+'_n');return `<div class="card ${o?'':'off'}"><b>${BOSS[w.boss][0]}</b><svg viewBox="${PATE[k].slice(0,4).join(' ')}">${pateImg(k)}</svg><span class="pb"><i style="width:${l*100/EV.top}%"></i><em>${l}/${EV.top}</em></span>${!o?`<em>Bats-le à l'étape ${i+1}-5</em>`:f?'<em>Vaincu pour de bon !</em>':`<span class="both">${cur('jade',EV.jade(i,l+1))}${EV.seal(i,l+1)?cur('seal',EV.seal(i,l+1)):''}</span><button class="btn r" data-a="eveil" data-v="${i}">Défier</button>`}</div>`}).join('')}</div>
  <p>Autant d'essais que tu veux, ${EV.time} secondes par niveau. Chaque niveau gagné paie une seule fois et ajoute ${pct(EV.bonus)} de dégâts pour toujours. Comme en raid, les améliorations en bambou ne comptent pas.</p></div>`]},
 pagode(){
  const h=UI.hard&&pagHardOpen()?1:0,n=pagDone(h)+1,end=n>PAG.top,next=[];for(let i=n;i<=PAG.top&&next.length<2;i++)if(i%5===0||!h&&(i===PAG.yin||i===PAG.yang))next.push(i);
  return ['Pagode des 100 étages',`<div class="tabs"><button data-a="pmode" data-v="0" class="${h?'':'on'}">Normal</button><button data-a="pmode" data-v="1" class="${h?'on':''}">Difficile</button></div>
  <div class="body"><div class="hero tower ${h?'hard':''}">${icon('pagode',150)}<div><b class="o">${end?'Sommet atteint !':`Étage ${n}`}</b>${end?'':`<span class="o">Faiblesse : ${WTYPES[pagWeak(n)].f} ×2</span>${h?`<span class="o">Résiste : ${WTYPES[pagTough(n)].f}</span>`:''}`}<span class="o">Record : ${S.pagMax[h]}</span></div></div>
  <div style="text-align:center;margin-bottom:calc(12*var(--k))"><button class="btn ${end?'no':'r'} play" data-a="climb" data-v="${h}">Grimper</button></div>
  ${next.map(i=>{const g=pagGift(i,h);return `<div class="row"><div><b>Étage ${i}</b></div><span class="both">${g.arme?`<span>${WTYPES[g.arme].n}</span>`:''}${['jade','seal','amber','perle'].filter(k=>g[k]).map(k=>cur(k,g[k])).join('')}</span></div>`}).join('')}
  <h3>Armes Yin et Yang</h3>  <div class="duo">${YYS.map(t=>{const l=S.yy[t],c=PAG.cost(l);return `<div class="card arm ${l?'':'off'}" style="${rc(bestTier())}">${weaponPic(t+'_'+bestTier(),92)}<span>${WTYPES[t].n}</span>${!l?`<em>Étage ${PAG[t]}</em>`:l>=PAG.max?'<em>Au maximum</em>':`<em>Niveau ${l}</em><button class="btn ${S.perle>=c?'g':'no'}" data-a="yy" data-v="${t}">${cur('perle',c)}</button>`}</div>`}).join('')}</div>
  <div class="stat">Tes perles : ${S.perle}</div>${aideBtn('pagode')}</div>`]},
 passe(){
  const prem=!SORTIE||S.pass.pay,lv=passLv(),n=PASSF.length,x=S.pass.xp-lv*PASS.xp,
   art=([t,v])=>t==='arme'?`<i class="tier" style="${rc(wpn(v).r)}">${wpn(v).r+1}</i>${weaponPic(v,96)}<span>${WTYPES[wpn(v).t].f}</span>`:t==='pet'?`<i class="tier" style="${rc(v)}">${v+1}</i>${petPic(v,62)}<span>${PETS[v]}</span>`:t==='plat'?`${dishPic(v,72)}<span>${DISH[v]}</span>`:t==='deco'?`${decoPic(passDeco(v))}<span>${passDeco(v).n}</span>`:`${icon({jade:'jade',ambre:'ambre',sceau:'sceau'}[t],58)}<span>+${v}</span>`,
   box=(i,pay)=>{const got=S.pass[pay?'p':'f'].includes(i),can=passCan(i,pay);return `<div class="gift ${pay?'pay':''} ${got?'got':''} ${can?'can':''}" ${can?`data-a="pass" data-v="${i},${pay}"`:''}>${art((pay?PASSP:PASSF)[i])}${got?'<u>✓</u>':pay&&!S.pass.pay?icon('cadenas',26).replace('<svg','<svg class="lk"'):''}</div>`};
  return ['Passe du bambou',`<div class="phead"><div><b>Niveau ${lv}</b><span>Fin de la saison dans ${seasonLeft()} j</span></div><span class="pb"><i style="width:${lv>=n?100:x/PASS.xp*100}%"></i><em>${lv>=n?'Terminé !':`${x}/${PASS.xp}`}</em></span></div>
  <div class="lanes"><b>Gratuit</b><i></i>${prem?'<b class="gold">Premium</b>':'<i></i>'}</div>
  <div class="body pass">${PASSF.map((_,i)=>`<div class="prow ${i<lv?'ok':''}" ${i===Math.max(0,lv-1)?'id="pnow"':''}>${box(i,0)}<b>${i+1}</b>${prem?box(i,1):'<div></div>'}</div>`).join('')}</div>
  <div class="hint">Avance avec les missions du jour, la clairière, la mine, les raids et la chasse.${prem?'<br>Des décorations, des armes, des plats et des compagnons : rien d\'exclusif.':''}</div>
  ${SORTIE?'':BOU.on?S.pass.pay?'':`<div class="foot"><button class="btn g" data-a="premium">Passe Premium · ${prix('passe')}</button></div>`:`<div class="foot"><button class="btn no" data-a="premium">${icon('cadenas')}Premium : bientôt</button></div>`}`]},
 missions(){const g=giftReady();return ['Missions du jour',`<div class="body"><h3 style="margin-top:0">Cadeau de connexion</h3>${loyal()?`<div class="stat">Bonus de fidélité : +${Math.round(loyal()*100)}\u00a0%</div>`:'<div class="stat">Chaque semaine terminée ajoute 10\u00a0% aux cadeaux. Un jour raté ne fait rien perdre.</div>'}<div class="gifts">${GIFTS.map((_,i)=>[giftAt(i),i]).map(([x,i])=>`<button class="card ${i<S.giftN%7||(!g&&S.giftN%7===0)?'got':''} ${g&&i===S.giftN%7?'dot':''}" style="background:${g&&i===S.giftN%7?'#ffe27a':'#fff'}" ${g&&i===S.giftN%7?'data-a="gift"':''}>Jour ${i+1}${icon(x[0]==='jade'?'jade':'sceau',34)}${x[1]}</button>`).join('')}</div>
  <p>${g?'Touche le cadeau du jour pour le prendre.':'Reviens demain pour le suivant. Un jour manqué ne fait rien perdre.'}</p>
  ${byTurn(DAILY,dayReady,S.dc).map(i=>{const m=DAILY[i];return mission(m[3],Math.min(S.dn[m[0]]||0,m[1]),m[1],'jade',m[2],dayReady(i),S.dc.includes(i),'day',i)}).join('')}<div class="stat">Les 5 missions finies : 10 sceaux du dragon en plus ${S.dc.length===DAILY.length?'✓':''}</div><div class="stat jours">${Array.from({length:RULES.ultraJours},(_,i)=>`<i class="${i<S.qj?'on':''}"></i>`).join('')}<br>${S.qj>=RULES.ultraJours?'Ultra Renaître de la semaine gagné !':`${S.qj} jours sur ${RULES.ultraJours} : un Ultra Renaître offert au bout`}</div>${isOpen('raid')?`<h3>Missions de la semaine</h3>${byTurn(WEEKLY,weekReady,S.weekC).map(i=>{const m=WEEKLY[i];return mission(m[3],Math.min(weekProg(i),m[1]),m[1],'seal',m[2],weekReady(i),S.weekC.includes(i),'week',i)}).join('')}`:''}</div>`]},
 mine(){const left=RULES.mineDay-S.mineN,n=mineStart();return ['Mine de jade',`<div class="body"><div class="hero" style="background:linear-gradient(${CAVE.far},${CAVE.ground})"><svg viewBox="${PATE.tree5_2.slice(0,4).join(' ')}">${pateImg('tree5_2')}</svg><b class="o">Avec ta force actuelle : galerie ${n}</b><span class="o">Record : galerie ${S.mine}</span></div>
  <div style="text-align:center;margin-bottom:calc(14*var(--k))"><button class="btn ${left>0?'g':'no'}" data-a="mine">Creuser · ${left}/${RULES.mineDay} aujourd'hui</button>${left>0?'':pubBtn('mine')}</div>
  <div class="row">${icon('jade')}<div><b>${RULES.mineJade(n)} jades et plus</b>${RULES.mineStep} de plus à chaque galerie nettoyée</div></div>
  <div class="row">${icon('bambou')}<div><b>Beaucoup de bambou doré</b>chaque galerie en donne plus que la précédente</div></div>
  <p>Choisis bien ton moment : tes armes, tes améliorations, tes boosts et la fringale comptent tous. Vas-y quand tu es au plus fort, et avant de renaître.</p></div>`]},
 arene(){const n=S.arena,left=RULES.arenaDay-S.arenaN,w=WORLDS[(n-1)%WORLDS.length];return ['Clairière',`<div class="body"><div class="hero arena" style="background:linear-gradient(${w.far},${w.ground})"><div>${[0,1,2,3,4].map(i=>`<svg viewBox="-80 -250 160 275">${pateImg(`tree${LANDS.indexOf(w)}_${i%3+1}`)}</svg>`).join('')}</div><b class="o">Clairière ${n}</b><span class="o">${RULES.arenaTrees(n)} bambous en 60 secondes</span></div>
  <div class="row">${icon('jade')}<div><b>${RULES.arenaJade(n)} jades</b>si tu coupes tout avant la fin du temps</div></div>
  <div class="stat">Points de vie d'un bambou : ${fmt(RULES.arenaHp(n))}<br>${arenaReady()?'Ta bande est prête !':'Ta bande est encore juste : récolte du bambou et améliore-la'}</div>
  <div style="text-align:center"><button class="btn g play" data-a="arena">${icon('arene')}Jouer</button></div>
  ${n>1?`<div class="row" style="margin-top:calc(18*var(--k))"><div><b>Rejouer la clairière ${n-1}</b>${cur('jade',Math.round(RULES.arenaJade(n-1)/2))}</div><button class="btn ${left>0?'':'no'}" data-a="arena" data-v="1">${left}/${RULES.arenaDay} aujourd'hui</button></div>${left>0?'':`<div style="text-align:center">${pubBtn('arene')}</div>`}`:''}</div>`]},
 renaissance(){const g=seedsNow(),N={p:'Dégâts',v:'Vitesse',r:'Récolte'};return ['Renaissance',`<div class="body"><div class="row" style="background:#f0dcff">${icon('graine')}<div><b>${fmt(S.seeds)} graines</b>Renaître maintenant en donne ${fmt(g)}${seedsNow(S.max)>g*1.2?`<br>À ton étape record : ${fmt(seedsNow(S.max))}`:''}${g&&renPlus()?`<br><em class="live">Record battu : +${Math.round(renPlus()*100)} % de graines</em>`:''}</div></div>${(n=>n?`<div style="text-align:center;margin-bottom:calc(10*var(--k))"><button class="btn v" data-a="rball">Tout acheter : ${n} niveau${n>1?'x':''}</button></div>`:'')(seedsBuy(0)[0])}${g?bilan(g):''}
  <div class="ren">${[['Renaître',1,'Autant de fois que tu veux',g],['Super Renaître',RULES.superX,superPret()?BOU.on&&!S.bou.conf?pubMot('Une fois par jour'):'Prêt ! Une fois par jour':'Reviens demain',g&&superPret()],['Ultra Renaître',RULES.ultraX,S.ultra?`Tu en as ${S.ultra}`:`Quêtes : ${Math.min(S.qj,RULES.ultraJours)} jours sur ${RULES.ultraJours}`,g&&S.ultra]].slice(0,SAI.on?1:3).map(([n,x,t,o],k)=>`<button class="card ren${k} ${o?'':'off'}" data-a="reborn" data-v="${k}"><b>${n}</b><i>×${x}</i><span>${icon('graine',26)}${fmt(g*x)}</span><small>${t}</small></button>`).join('')}</div>
  <h3>Tes bonus pour toujours</h3>
  ${Object.keys(N).map(k=>`<div class="row">${icon(UPN[k][1])}<div><b>${N[k]} ×${fmtX(rbMult(k))}</b>Niveau ${S.rb[k]}, puis ×${fmtX(rbMult(k,S.rb[k]+1))}${SAI.on?'':palBar(k,N[k])}</div><button class="btn ${S.seeds>=rbCost(k)?'v':'no'}" data-a="rb" data-v="${k}">${cur('seeds',rbCost(k))}</button></div>`).join('')}${aideBtn('renaissance')}</div>`]},
 reglages(){return ['Réglages',`<div class="body">${NET.cfg&&peutMaitre()?`<div class="row">${pandaPic('maitre',14)}<div><b>J'ai un maître</b>Un ami t'a invité ? Tape son code</div><button class="btn g" data-a="macode">Écrire</button></div>`:''}<div class="row">${pousseImg(.5)}<div><b>Conseils de Pousse</b>Une chose à faire à la fois, en bas à gauche</div><button class="btn ${S.opt.sansP?'no':'g'}" data-a="opt" data-v="sansP">${S.opt.sansP?'Non':'Oui'}</button></div>
  <div class="row"><div><b>Bruitages</b></div><button class="btn ${S.opt.snd?'g':'no'}" data-a="opt" data-v="snd">${S.opt.snd?'Oui':'Non'}</button></div>
  <div class="row"><div><b>Musique</b></div><button class="btn ${S.opt.mus?'g':'no'}" data-a="opt" data-v="mus">${S.opt.mus?'Oui':'Non'}</button></div>
  <div class="row"><div><b>Grands effets</b>Coupe-les si le jeu rame ou si ça clignote trop</div><button class="btn ${S.opt.fx?'g':'no'}" data-a="opt" data-v="fx">${S.opt.fx?'Oui':'Non'}</button></div>
  <div class="row"><div><b>Économie de batterie</b>30 images par seconde au lieu de 60</div><button class="btn ${S.opt.eco?'g':'no'}" data-a="opt" data-v="eco">${S.opt.eco?'Oui':'Non'}</button></div>
  <div class="row"><div><b>Veille automatique</b>Écran noir et discret quand tu ne touches plus le jeu. Tes pandas continuent</div><button class="btn ${veilleMin()?'g':'no'}" data-a="veille">${veilleMin()?`Après ${veilleMin()} min`:'Jamais'}</button></div>
  ${S.max>=3?`<div class="row">${icon('veille')}<div><b>Veille</b>Pose ton téléphone, tes pandas travaillent</div><button class="btn g" data-a="veillego">Lancer</button></div>`:''}
  <div class="row"><div><b>Langue</b></div><button class="btn ${LANG==='fr'?'g':'no'}" data-a="lang" data-v="fr">Français</button><button class="btn ${LANG==='en'?'g':'no'}" data-a="lang" data-v="en">English</button></div>
  ${S.g&&!S.g.on?`<div class="row">${pousseImg(.5)}<div><b>Le guide Pousse</b>Revoir ses explications</div><button class="btn" data-a="grappel">Rappeler</button></div>`:''}
  ${NET.cfg?'<div class="row"><div><b>Donner mon avis</b>Une idée ou un problème ? L\'équipe lit tout</div><button class="btn g" data-a="avis">Écrire</button></div>':''}
  <h3>Ta partie</h3><div class="stat">Bambous coupés : ${fmt(S.cut)}<br>Étape la plus loin : ${stageName(S.max)}<br>Renaissances : ${S.rebirths}<br>Skins : ${S.skins.length} sur ${SKINS.length}</div>
  <h3>Compte et sauvegarde</h3>${NET.cfg?`<div class="row" style="text-align:left"><div><b>Ton pseudo</b>${myRow()?`<span data-t="${encodeURIComponent(myRow().name)}"></span>`:'Pas encore choisi'}</div><button class="btn ${myRow()?'':'g'}" data-a="join">${myRow()?'Changer':'Choisir'}</button></div>`:''}${accountHtml()}${copyHtml()}${NET.cfg?'<a class="lien" href="confidentialite.html" target="_blank" rel="noopener">Confidentialité</a><a class="lien" href="regles.html" target="_blank" rel="noopener">Règles du jeu en ligne</a>':''}<button class="btn r" data-a="wipe">Tout effacer</button><div class="stat">Version ${VERSION}<br><small>${mesures()}<br>${cadence()} · ${R.moteur==='gl'?1:2}${R.nf?`<br>Dessin, ${R.nf} : ${R.err}`:''}</small></div>${!SORTIE&&!BOU.on&&(NET.adm||/[?&]boutique=1/.test(location.search))?'<div class="row" style="text-align:left"><div><b>Essai de la boutique</b>Prix et pubs pour de faux, sur une copie de ta partie</div><button class="btn g" data-a="essaibou">Essayer</button></div>':''}${SORTIE?'':`<button data-a="dieu" aria-label="God mode" style="display:block;margin:0 auto;opacity:.35">${icon('boss',40)}</button>`}</div>`]}
};
// Ordre des missions : à prendre en tête, puis en cours, puis celles déjà prises tout en bas
const byTurn=(l,ready,got)=>{const o=i=>got.includes(i)?2:ready(i)?0:1;return l.map((_,i)=>i).sort((a,b)=>o(a)-o(b)||a-b)};
const mission=(n,a,b,c,v,ready,done,act,i)=>`<div class="row ${done?'done':''}" data-m="${act+i}"><div><b>${n}</b>${cur(c,v)}<span class="pb"><i style="width:${a/b*100}%"></i><em>${a}/${b}</em></span></div>${done?'<span>Reçu ✓</span>':`<button class="btn ${ready?'g':'no'}" data-a="${act}" data-v="${i}">Prendre</button>`}</div>`;
// Ce qu'un Renaître va changer, avant de se décider
const bilan=g=>{const [n,d,r,l]=seedsBuy(g),q=palN(l)-palN();return n?`<p class="bilan"><b>De quoi acheter ${n} niveau${n>1?'x':''}</b><br>${q?`<em class="live">${q>1?`${q} paliers à franchir !`:'Un palier à franchir !'}</em><br>`:''}<span>Dégâts par seconde ×${fmtX(d)}</span> <span>Récolte ×${fmtX(r)}</span></p>`:''};
const palN=(l=S.rb)=>Object.keys(l).reduce((n,k)=>n+rbPalier(k,l[k]),0);
// Avancée vers le prochain palier de graines
const palBar=(k,n)=>{const P=RULES.rbPas,a=S.rb[k]%P;return `<span class="pb"><i style="width:${a/P*100}%"></i><em>${a}/${P}</em></span><small>Au palier : ${n} ×${fmtB(RULES.rbBonus[k])}</small>`};
// Achat de graines : un palier franchi se fête
function rbFait(f){const a={...S.rb},ok=f();if(!ok){sfx('no');return}const N={p:'Dégâts',v:'Vitesse',r:'Récolte'},l=Object.keys(N).map(k=>[k,rbPalier(k)-rbPalier(k,a[k])]).filter(x=>x[1]);
  save();drawSheet();if(!l.length){sfx('merge');return}sfx('win');R.flash=1;
  modal(`<h2>Palier atteint !</h2>${l.map(([k,n])=>`<div class="big">${icon(UPN[k][1])}${N[k]} ×${fmtB(Math.pow(RULES.rbBonus[k],n))}</div>`).join('')}<p>Ce bonus est à toi pour toujours.</p>`,[['Super !','g']])}
const fmtB=x=>x<100?vir(String(+x.toFixed(2))):fmt(x);
const fmtX=x=>x<100?vir(x.toFixed(2)):fmt(x);
// L'arme invoquée tombe directement dans une case du sac
function pull(free){
  const x=openCrate(free);
  if(!x||x==='plein'){sfx('no');toast(x?'Le sac est plein : fusionne des armes':free?'Prochain coffre gratuit dans '+clock((S.crateAt-Date.now())/1000):'Pas assez de jade');return}
  sfx('chest');syncSquad();UI.pop=x.k;drawSheet();UI.pop=null;toast(`<span style="width:calc(80*var(--k))">${weaponPic(x.k,100)}</span>${x.isNew?`Neuf : ${wname(x.k)}`:wname(x.k)}${free?'':` ${icon('jade',26)}−${RULES.cratePrice}`}`);save();
}
const ACT={
 dieu(){dieu()},
 syn(){UI.sheet='synergie';sfx('ui');drawSheet()},
 boost(k){if(addBoost(k))sfx('buy');else{sfx('no');toast('Déjà au maximum')}drawSheet();hud(true)},
 boosts(){let n=0;for(const k in BOOST)if(addBoost(k))n++;if(n)sfx('buy');else{sfx('no');toast('Déjà au maximum')}drawSheet();hud(true)},
 dish(v){const x=drawDish(v==='1');if(typeof x==='string'){sfx('no');toast({plein:'La cuisine est pleine : fusionne des plats',jade:'Pas assez de jade gagné',attente:'Prochain plat gratuit bientôt'}[x]);return}
  sfx('chest');drawSheet();modal(`<h2>${x.isNew?'Nouvelle recette !':'C\'est prêt !'}</h2>${dishPic(x.r,56)}<div class="big" style="font-size:calc(40*var(--k))">${DISH[x.r]}</div><p>Dégâts ${pct(FPOW(x.r))}</p>`,[['À table !','g']])},
 pet(c){const x=drawPet(c);if(!x){sfx('no');toast(c==='amber'?'Gagne de l\'ambre à la chasse':'Pas assez de jade gagné');return}
  sfx('chest');drawSheet();modal(`<h2>${x.isNew?'Nouveau compagnon !':'Encore lui !'}</h2>${petPic(x.r,52)}<div class="big" style="font-size:calc(40*var(--k))">${PETS[x.r]}</div><p>Récolte ${pct(PMON[x.r])}, marche ${pct(PMOVE(x.r))}</p>`,[['Bienvenue !','g']])},
 hunt(){closeSheet();pret(['rond1','etabli','castle',...foePics()],startHunt)},
 castle(k){if(upCastle(k)){sfx('buy');save();drawSheet()}else{sfx('no');toast('Pas assez d\'ambre')}},
 pass(v){const [i,pay]=v.split(',').map(Number),r=claimPass(i,pay);if(typeof r==='string'){sfx('no');toast({sac:'Le sac est plein : fusionne des armes',cuisine:'La cuisine est pleine : fusionne des plats',non:'Pas encore débloqué'}[r]);return}
  sfx(r[0]==='jade'?'jade':'chest');syncSquad();save();drawSheet();hud(true)},
 premium(){if(BOU.on){ACT.bpasse();return}sfx('no');toast('La voie Premium n\'est pas encore en vente')},
 day(i){const n=claimDay(+i);if(n){sfx('jade');toast(`${icon('jade',26)}+${n}`);drawSheet()}else sfx('no')},
 week(i){const n=claimWeek(+i);if(n){sfx('jade');toast(`${icon('sceau',26)}+${n}`);drawSheet()}else sfx('no')},
 gift(){const g=claimGift();if(g){sfx('win');save();drawSheet();modal(`<h2>Cadeau du jour !</h2><div class="big">${icon(g[0]==='jade'?'jade':'sceau')}+${g[1]}</div>`,[['Merci !','g']])}},
 star(v){sfx('ui');starModal(+v)},
 tier(v){sfx('ui');UI.tier=+v;drawSheet()},
 view(v){sfx('ui');UI.view=v;drawSheet()},
 aide(k){sfx('ui');modal(`<h2>Comment ça marche</h2><div class="expl">${AIDE[k]()}</div>`,[['Compris','g']])},
 tocol(){UI.sheet='armes';UI.view='col';drawSheet()},
 skin(v){sfx('ui');skinModal(v)},
 slot(v){const i=+v,k=S.eq[i];if(k)weaponModal(k,i);else toast('Glisse une arme du sac ici')},
 unequip(v){if(unequip(+v)){sfx('ui');syncSquad();drawSheet()}else sfx('no')},
 automerge(){if(!autoMergeOpen()){sfx('no');toast(`Gratuite à l'étape ${stageName(FUSIONGRATUITE)}, ou avec le pack automatique`);return}S.autoMerge=!S.autoMerge;sfx('ui');toast(S.autoMerge?'Tes armes du sac fusionnent toutes seules':'Fusion à la main');save();drawSheet()},
 fam(t){S.fam=t;UI.view='inv';sfx('ui');save();drawSheet()},
 free(){pull(true)},crate(){pull(false)},
 mine(){if(S.mineN>=RULES.mineDay){sfx('no');toast('Reviens demain pour creuser encore');return}closeSheet();startMine()},
 raid(){if(S.raidN>=RULES.raidDay){sfx('no');toast('Reviens demain pour 3 nouveaux raids');return}closeSheet();pret([...new Set([0,1].flatMap(n=>{const f=dragonForm(raidStart()+n);return [anim('dg_'+f),'dg_'+f+'a_p',...ATKPICS(f)]}))],startRaid)},
 pmode(v){if(+v&&!pagHardOpen()){sfx('no');toast('Atteins l\'étage 50 pour ouvrir le mode difficile');return}UI.hard=+v;sfx('ui');drawSheet()},
 rtab(v){openSheet(v)},onglet(v){openSheet(v)},veillego(){closeSheet();openPanel('veille')},
 toutprendre(){
  const a={jade:S.jade,seal:S.seal,amber:S.amber,box:S.box};let n=0,plein='';const g=claimGift();if(g)n++;DAILY.forEach((_,i)=>{if(claimDay(i))n++});if(isOpen('raid'))WEEKLY.forEach((_,i)=>{if(claimWeek(i))n++});
  if(isOpen('passe'))PASSF.forEach((_,i)=>{for(const p of [0,1])if(passCan(i,p)){const r=claimPass(i,p);if(typeof r==='string')plein=r;else n++}});
  if(isOpen('fete')&&feteNow())FPRIZE.forEach((_,i)=>{if(claimFete(i))n++});if(!n){sfx('no');toast(plein==='cuisine'?'La cuisine est pleine : fusionne des plats':'Le sac est plein : fusionne des armes');return}
  sfx('win');save();hud(true);drawSheet();const w=[['jade','jade'],['seal','sceau'],['amber','ambre'],['box','coffre']].filter(([k])=>S[k]>a[k]).map(([k,i])=>`<div class="big">${icon(i)}+${fmt(S[k]-a[k])}</div>`).join('');
  modal(`<h2>Tout est pris !</h2>${w}${plein?`<p>${plein==='cuisine'?'Il reste des plats : fais de la place en cuisine.':'Il reste des armes : fais de la place dans ton sac.'}</p>`:''}`,[['Merci !','g']])},
 eveil(v){closeSheet();const w=WORLDS[+v];pret([anim('b_'+w.boss+'_n'),'sol'+LANDS.indexOf(w)],()=>{if(startEveil(+v))hud(true)})},
 climb(v){if(pagDone(+v)>=PAG.top){sfx('no');toast('Sommet atteint ! Reviens le mois prochain');return}closeSheet();pret(foePics(99),()=>startPagode(+v))},
 yy(t){if(upYY(t)){sfx('merge');save();drawSheet()}else{sfx('no');toast('Pas assez de perles : bats les gardiens de la Pagode')}},
 arena(v){if(v&&S.arenaN>=RULES.arenaDay){sfx('no');toast('Reviens demain, ou passe à la clairière suivante');return}closeSheet();startArena(v?S.arena-1:S.arena)},
 rb(k){rbFait(()=>buyRb(k))},rball(){rbFait(buyRbAll)},
 reborn(k){k=+k||0;const g=seedsNow(),x=[1,RULES.superX,RULES.ultraX][k],n=['Renaître','Super Renaître','Ultra Renaître'][k];if(!g){sfx('no');toast('Reviens à l\'étape 4-1 pour gagner des graines');return}
  if(k===1&&!superPret()){sfx('no');toast('Ton prochain Super Renaître arrive demain');return}
  if(k===2&&!S.ultra){sfx('no');toast('Finis tes quêtes 5 jours dans la semaine pour en gagner un');return}
  const va=k=>{if(k===1&&BOU.on&&pubLibre('super')){pub('super','Super Renaître',()=>vaa(1));return}vaa(k)},vaa=k=>{rebirth(k);startStage();syncSquad();R.flash=1;sfx('win');save();openSheetSafe('renaissance')};
  // La fenêtre ne propose que le Renaître touché. Le Super du jour y est rappelé en texte, jamais en bouton : Alan l'avait lancé sans le vouloir
  modal(`<h2>${n} ?</h2><div class="big">${icon('graine')}+${fmt(g*x)}</div>${bilan(g*x)}<p>Tu repars de l'étape 1-1. Tes armes, skins, jade et sceaux restent.</p>${k===0&&superPret()?`<p>Ton Super Renaître du jour reste prêt : il donnerait ${fmt(g*RULES.superX)} graines.</p>`:''}${k===1?'<p>Tu en as un seul par jour.</p>':''}`,[[`${n} ×${x}`,k?'g':'v',()=>va(k)],['Pas encore','']],800)},
 lang(l){setLang(l);sfx('ui');buildHud();drawSheet();hud(true)},
 opt(k){S.opt[k]=!S.opt[k];volumes();sfx('ui');drawSheet()},
 wipe(){modal('<h2>Tout effacer ?</h2><p>Tu perdras tes skins, tes armes et ta progression. C\'est définitif.</p>',[['Garder ma partie','g'],['Effacer','r',()=>{store.clear();loadState();G.pandas=[];G.time=0;closeSheet();syncSquad();startStage();save()}]])}
};
const openSheetSafe=k=>{if(isOpen(k))openSheet(k)};
let modalQ=[];
// garde : pendant ce temps (ms), les boutons sont pâles et ne répondent pas, pour qu'un double appui ne valide rien
function modal(html,btns,garde=0){
  // Pendant un duel en direct, seule la question « Abandonner ? » passe : les annonces attendent la fin
  if($('#modal').classList.contains('on')||G.ar&&G.ar.live&&!G.over&&running&&garde!==1){modalQ.push([html,btns,garde]);return}
  const box=$('#modal'),jeton=box.jeton={};cls(box,'garde',garde>0);if(garde)setTimeout(()=>{if(box.jeton===jeton)cls(box,'garde',false)},garde);
  $('#modal').innerHTML=trHTML(`<div class="box">${html}<div>${btns.map((b,i)=>`<button class="btn ${b[1]||''}" data-i="${i}">${b[0]}</button>`).join('')}</div></div>`);$('#modal').querySelectorAll('[data-t]').forEach(e=>{e.textContent=decodeURIComponent(e.dataset.t)});$('#modal').classList.add('on');if(html.includes('data-essai'))essVit();
  // Un champ à remplir : la fenêtre se cale en haut et le bouton principal vient juste dessous, sinon le clavier du téléphone le cache
  const ch=box.querySelector('.field');cls(box,'saisie',!!ch);if(ch){const b=box.querySelector('[data-i="0"]');if(!box.querySelector('.flags')){const l=document.createElement('div');l.className='valide';ch.after(l);const d=box.querySelector('.de');if(d)l.append(d);l.append(b)}ch.enterKeyHint='done';ch.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ch.blur();b.click()}})}
  $('#modal').querySelectorAll('[data-i]').forEach(e=>on(e,()=>{if(box.classList.contains('garde'))return;sfx('ui');$('#modal').classList.remove('on');const f=btns[e.dataset.i][2];if(f)f();if(modalQ.length&&!$('#modal').classList.contains('on'))modal(...modalQ.shift());hud(true)}));
}
// Toucher la réserve de jade montre d'où il vient et où il est parti
const JWHY={mine:'Mine',jouer:'Mode Jouer',chasse:'Chasse',voleur:'Voleur attrapé',boss:'Première victoire',mission:'Mission du jour',cadeau:'Cadeau',passe:'Passe',titan:'Titan des Guildes',arene:'L\'Arène',pagode:'La Pagode',eveil:'Boss éveillés',equipe:'Équipe du jeu',parrain:'Parrainage',arme:'Arme achetée',plat:'Plat acheté',copain:'Copain invoqué',skin:'Skin acheté',echange:'Autre sauvegarde chargée',autre:'Autre'};
function jadeModal(){
  const l=S.jl||[],h=t=>new Date(t).toLocaleString(LANG==='en'?'en-GB':'fr-BE',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'});
  modal(`<h2>Ton jade</h2><div class="big">${icon('jade')}${fmt(skinJade())}</div>${l.length?`<div class="jl">${l.map(([t,d,w,n])=>`<div><i>${h(t)}</i><span>${JWHY[w]||JWHY.autre}</span><b class="${d<0?'moins':''}">${d<0?'−':'+'}${fmt(Math.abs(d))}</b><em>${fmt(n)}</em></div>`).join('')}</div><p>À droite : ta réserve après chaque mouvement.</p>`:'<p>Tes prochains gains et achats de jade s\'afficheront ici.</p>'}`,[['Fermer','']]);
}
function weaponModal(k,i=-1){const s=weaponStats(k,i),w=wpn(k),yy=isYY(k),nx=!yy&&w.r<RAR.length-1?upgraded(w.t,w.r):null;sfx('ui');
  modal(`<h2>${WTYPES[w.t].n}</h2><div class="rev one"><div class="card wc arm" style="${rc(w.r)}">${wIn(k)}</div></div><h3 style="margin:0">Palier ${w.r+1} · ${RAR[w.r][0]}</h3><p>${WTYPES[w.t].f} : ${WTYPES[w.t].d}</p><div class="stat">Dégâts ${fmt(s.dmg)} · un tir toutes les ${vir(s.every.toFixed(2))} s</div>${yy?`<p>Niveau ${S.yy[w.t]} sur ${PAG.max}. Son palier suit toujours ta meilleure arme.</p><p>Yin et Yang ensemble : dégâts ${pct(PAG.harmony-1)} pour toute la bande.</p>`:nx?`<p>Le palier au-dessus fait environ ×${String(WSTEP[w.r+1]).replace('.',',')} de dégâts.</p><p>Deux identiques donnent : ${wname(nx)}</p>`:'<p>Palier maximal !</p>'}`,[['Fermer','']])}
function starModal(i,msg=''){
  const n=S.star[i],max=n>=STARS.length,box=(k,t)=>`<div class="card" style="background:#ffe27a;flex:1"><span>${t}</span><span class="price">${icon('etoile')}${k}</span><span>${pct(starBonus(k))}</span></div>`;
  modal(`<h2>Emplacement ${i+1}</h2>${msg}<p>L'étoile renforce la case, quelle que soit l'arme posée dessus.</p><div style="display:flex;gap:calc(14*var(--k));margin-bottom:calc(16*var(--k))">${box(n,'Actuel')}${max?'':box(n+1,'Après')}</div>${max?'<p>Étoile maximale !</p>':`<div class="stat">Chance de réussite : ${Math.round(starOdds(i)*100)}\u00a0%<br>Un échec garde ton étoile et ajoute 10\u00a0% au prochain essai.</div>${SAI.on&&S.seal<STARS[n][0]?`<p>Chaque gardien battu donne ${SAIS.sceaux} sceaux, jusqu'à 3 fois par jour.</p>`:''}`}`,
   [...(max?[]:[[`Améliorer ${cur('seal',STARS[n][0])}`,S.seal>=STARS[n][0]?'g':'no',()=>{const r=upStar(i);if(r===null){sfx('no');toast(SAI.on?'Pas assez de sceaux : bats le gardien de la saison':'Pas assez de sceaux : gagne-les dans les raids');return}sfx(r?'win':'fail');save();drawSheet();starModal(i,`<p style="color:${r?'#2f9a4a':'#d63b4a'};font-size:calc(36*var(--k))">${r?'Réussi !':'Raté… la chance augmente'}</p>`)}]]),...(SAI.on&&!max&&S.seal<STARS[n][0]?[['Voir mes défis','g',()=>{UI.saiv='';openSheet('saison')}]]:[]),['Fermer','']]);
}
function skinModal(id){
  const s=SKIN[id],own=S.skins.includes(id),open=tierOpen(s.t),y=SYN.find(y=>y.l.includes(id)),b=[];
  const buy=()=>{const had=synDone(y);if(buySkin(id)){S.tuto=3;const i=firstPlain();S.wear[i]=id;R.flash=.6;sfx('win');save();drawSheet();
    modal(`<h2>${s.n} rejoint la bande !</h2>${pandaPic(id,52)}<div class="big">${icon('puissance')}${pct(s.b)}</div>${!had&&synDone(y)?`<p>Synergie « ${y.n} » complète : dégâts ${pct(y.b)} !</p>`:''}`,[['Génial !','g']])}else{sfx('no');toast(skinJade()<s.jade?'Pas assez de jade':'Pas assez de sceaux : gagne-les dans les raids')}};
  if(own)G.pandas.map(p=>p.i).filter(i=>i<4).sort().forEach((i,n)=>b.push([`Panda ${n+1}${S.wear[i]===id?' ✓':''}`,S.wear[i]===id?'g':'',()=>{S.wear[i]=id;sfx('buy')}]));
  else if(id==='maitre')b.push(['Comment l\'avoir','g',()=>{openSheet('rang');ACT.parrain()}]);
  else{if(open)b.push([skinCost(s),canBuy(s)?'g':'no',buy]);if(BOU.on&&s.t>1)b.push([prix(s.t),'v',()=>achatSkin(id)])}
  if(own&&skinDort(id)&&open)b.push([`Réveiller ${skinCost(s)}`,canBuy(s)?'g':'no',()=>{if(buySkin(id)){sfx('win');save();drawSheet()}else sfx('no')}]);
  b.push(['Fermer','']);
  modal(`<h2>${s.n}</h2><div style="background:${TIERBG[s.t-1]};border:calc(5*var(--k)) solid var(--ink);border-radius:calc(28*var(--k));padding:calc(10*var(--k)) 0;margin-bottom:calc(12*var(--k))">${pandaPic(id,52)}</div><div class="stat">Dégâts ${pct(s.b)} · Récolte ${pct(s.b*.25)}</div><p>${y?`Synergie « ${y.n} » : dégâts ${pct(y.b)}`:own?'Pas de synergie : son bonus compte seul.':`Gagne-le avec le parrainage, ou en finissant tes quêtes du jour ${MAI.jours} jours.`}</p>${own&&skinDort(id)?`<p>Bonus endormi : il s'allume à l'étape ${stageName(EVEILSKIN[s.t])}.</p>`:''}${own?'<p>Qui le porte ?</p>':open?'':'<p>Possède les 6 skins Guerriers pour l\'acheter.</p>'}${!own&&s.seal?`<p>Il faut les deux ensemble. Tu as :</p><span class="both">${cur('jade',skinJade())}${cur('seal',S.seal)}</span>`:''}`,b);
}
const firstPlain=()=>{const l=G.pandas.map(p=>p.i).filter(i=>i<4);return l.reduce((a,i)=>SKIN[S.wear[i]].b<SKIN[S.wear[a]].b?i:a,l[0]||0)};
// Glisser une tuile du sac : vers une case vide pour la ranger, sur une autre pour fusionner, en haut pour équiper.
// Une tuile équipée se glisse aussi : vers une autre place pour échanger, vers le sac pour la retirer ou l'échanger
function dragCards({fit,drop,slot,tap,swap,down}){
  const all=[...$('#sheet').querySelectorAll('.tile')];
  for(const el of [...all,...$('#sheet').querySelectorAll('.slot[data-k]')]){
    const eq=el.dataset.slot!==undefined;let st=null,gh=null,over=null,moved=false;const from=eq?+el.dataset.slot:+el.parentNode.dataset.c,k=el.dataset.k;
    if(eq)el.addEventListener('click',e=>{if(moved){moved=false;e.stopImmediatePropagation();e.preventDefault()}},true);
    const at=(x,y)=>{const t=document.elementFromPoint(x,y),c=t&&t.closest('.cell,[data-slot]');return c&&c!==(eq?el:el.parentNode)?c:null};
    const mark=v=>{if(eq)return;for(const e of all)if(e!==el){e.classList.toggle('dim',v&&!fit(k,e.dataset.k));e.classList.toggle('can',v&&fit(k,e.dataset.k))}};
    const end=()=>{if(!st)return;UI.drag=null;mark(false);if(gh)gh.remove();if(over)over.classList.remove('hit');el.style.opacity='';gh=over=st=null;if(UI.redraw)drawSheet()};
    el.addEventListener('pointerdown',e=>{if(e.button||UI.drag||e.target.closest('button'))return;audioOn();moved=false;st=[e.clientX,e.clientY];UI.drag=end;el.setPointerCapture(e.pointerId)});
    el.addEventListener('pointermove',e=>{if(!st)return;
      if(!gh){if(Math.hypot(e.clientX-st[0],e.clientY-st[1])<6)return;moved=true;gh=el.cloneNode(true);gh.classList.add('drag');gh.style.width=el.offsetWidth+'px';gh.style.height=el.offsetHeight+'px';document.body.append(gh);el.style.opacity=.25;mark(true);sfx('ui')}
      gh.style.left=e.clientX+'px';gh.style.top=e.clientY+'px';
      const o=at(e.clientX,e.clientY);if(o!==over){if(over)over.classList.remove('hit');over=o;if(o)o.classList.add('hit')}});
    el.addEventListener('pointerup',e=>{if(!st)return;const d=!!gh,o=d&&at(e.clientX,e.clientY);end();
      if(!d){if(!eq)tap(k)}else if(o){const to=o.dataset.slot;if(eq){if(to!==undefined)swap(from,+to);else down(from,+o.dataset.c)}else if(to!==undefined)slot(+o.dataset.slot,from);else drop(from,+o.dataset.c);syncSquad();save();drawSheet();hud(true)}});
    for(const t of ['pointercancel','lostpointercapture'])el.addEventListener(t,end);
  }
}
function move(bag,a,b){while(bag.length<=b)bag.push(null);bag[b]=bag[a];bag[a]=null}
function dragWeapons(){const B=()=>S.bag,H={
  fit:sameTier,tap:k=>weaponModal(k),
  drop(a,b){const k=B()[a],o=B()[b];if(o==null){move(B(),a,b);sfx('ui');return}
    if(!sameTier(k,o)){sfx('no');toast(isYY(k)||isYY(o)?'Yin et Yang ne fusionnent pas : ils grandissent avec tes autres armes':wpn(k).r===wpn(o).r?'Palier maximal':'Il faut deux armes du même palier');return}
    const n=merge(k,o);B()[a]=null;B()[b]=n;merged(n)},
  swap(i,j){swapEq(i,j);sfx('buy')},
  // Du haut vers le sac : case vide, l'arme est retirée ; sinon même règle que du sac vers le haut
  down(i,a){if(B()[a]!=null){H.slot(i,a);return}const k=S.eq[i];if(unequip(i)){syncBag();const c=B().lastIndexOf(k);if(c>=0&&c!==a)move(B(),c,a);sfx('ui')}else{sfx('no');toast('Garde au moins une arme équipée')}},
  slot(i,a){const k=B()[a],o=S.eq[i];
    // Même arme que celle équipée : fusion sur place ; sinon les deux échangent leur place
    if(o===k&&canMerge(k)){const n=merge(k);B()[a]=null;S.eq[i]=n;fixEquip();merged(n)}else{B()[a]=o;equip(i,k);sfx('buy')}}};dragCards(H)}
// Sans glisser : toucher un compagnon propose de l'équiper à la place voulue, ou de le retirer
function petModal(r,i){
  const fin=()=>{syncPetBag();save();drawSheet();hud(true)},eq=i!==undefined;
  modal(`${petPic(r,70)}<h2>${PETS[r]}</h2><div class="stat">Récolte ${pct(PMON[r])} · Marche ${pct(PMOVE(r))}</div>${eq?'':'<p>Où veux-tu le mettre ?</p>'}`,[...(eq?[['Retirer','r',()=>{unequipPet(i);sfx('ui');fin()}]]:[0,1,2].map(n=>[`Place ${n+1}`,S.petEq[n]===null?'g':'',()=>{equipPet(n,r);sfx('buy');fin()}])),['Fermer','']]);
}
ACT.petslot=i=>{const r=S.petEq[+i];if(r!==null){sfx('ui');petModal(r,+i)}};
function dragPets(){const B=()=>S.petBag,R1=x=>+x.slice(1),up=r=>{const n=mergePet(r);if(n===null){sfx('no');return null}sfx('merge');toast(PETS[n]+' !');return 'r'+n};
  const H={fit:(a,b)=>a===b,tap:x=>petModal(R1(x)),
    drop(a,b){const k=B()[a],o=B()[b];if(o==null){move(B(),a,b);sfx('ui');return}if(o!==k){B()[a]=o;B()[b]=k;sfx('ui');return}const n=up(R1(k));if(n){B()[a]=null;B()[b]=n}},
    swap(i,j){swapPet(i,j);sfx('buy')},
    down(i,a){if(B()[a]!=null)H.slot(i,a);else{const k='r'+S.petEq[i];unequipPet(i);syncPetBag();const c=B().lastIndexOf(k);if(c>=0&&c!==a)move(B(),c,a);sfx('ui')}},
    slot(i,a){const r=R1(B()[a]);if(S.petEq[i]===r){const n=up(r);if(n){B()[a]=null;equipPet(i,R1(n))}}else{B()[a]=S.petEq[i]===null?null:'r'+S.petEq[i];equipPet(i,r);sfx('buy')}}};dragCards(H)}
// Cuisine : on glisse un plat d'un panier vapeur à l'autre ; les jumeaux s'éclairent pendant le geste
function dragDishes(){
  const box=$('#kitchen'),all=[...box.querySelectorAll('.dish')];
  for(const e of all){
    let st=null,over=null;const twin=o=>o&&o!==e&&o.dataset.r===e.dataset.r&&+e.dataset.r<DISH.length-1;
    const mark=v=>{for(const o of all)if(o!==e){o.parentNode.classList.toggle('can',v&&twin(o));o.parentNode.classList.toggle('dim',v&&!twin(o))}};
    e.addEventListener('pointerdown',ev=>{if(ev.button||UI.drag)return;audioOn();st=[ev.clientX,ev.clientY];UI.drag=()=>end(false);e.setPointerCapture(ev.pointerId);e.parentNode.classList.add('up1');mark(true)});
    e.addEventListener('pointermove',ev=>{if(!st)return;e.style.transform=`translate(${ev.clientX-st[0]}px,${ev.clientY-st[1]}px) scale(1.15)`;
      const o=all.find(o=>{const b=o.parentNode.getBoundingClientRect();return o!==e&&ev.clientX>b.left&&ev.clientX<b.right&&ev.clientY>b.top&&ev.clientY<b.bottom});
      if(o!==over){if(over)over.parentNode.classList.remove('hit');over=o||null;if(o&&twin(o))o.parentNode.classList.add('hit')}});
    const end=ok=>{if(!st)return;const moved=e.style.transform;st=null;UI.drag=null;mark(false);e.style.transform='';e.parentNode.classList.remove('up1');const o=over;over=null;if(o)o.parentNode.classList.remove('hit');
      if(ok&&twin(o)){const n=mergeDish(+e.dataset.i,+o.dataset.i);if(n!==null){sfx('merge');toast(DISH[n]+' !');drawSheet()}}
      else if(ok&&!moved)toast(`${DISH[e.dataset.r]} : dégâts ${pct(FPOW(+e.dataset.r))}`);
      if(UI.redraw)drawSheet()};
    e.addEventListener('pointerup',()=>end(true));for(const t of ['pointercancel','lostpointercapture'])e.addEventListener(t,()=>end(false));
  }
}
function merged(n){sfx('merge');toast(`<span style="width:calc(90*var(--k))">${weaponPic(n,100)}</span>${wname(n)} !`)}
function overModal(o){
  if(o.kind==='nid'){nidMontre(o);return}
  if(o.kind==='pvp'){pvpOver(o);return}if(o.win&&(o.kind==='arena'||o.kind==='raid')||o.kind==='hunt')arTicket({arena:'arene',raid:'raid',hunt:'chasse'}[o.kind]);if(o.kind==='guerre'){sparOver(o);return}if(o.kind==='titan'){titanOver(o);return}
  if(o.kind==='arena'&&!o.pub&&pubDue()){o.pub=1;pubAuto(()=>overModal(o));return}
  const back=[['Continuer','g',()=>{startStage();hud(true)}]],x2=doubleBtn(o),fin=[...x2,...back];
  if(o.kind==='arena')modal(o.win?`<h2>Clairière nettoyée !</h2><div class="big">${icon('jade')}+${o.jade}</div>${o.first?`<p>La clairière ${o.n+1} est ouverte : ses bambous sont plus solides.</p>`:''}`:`<h2>Temps écoulé !</h2><p>Il restait ${o.left} bambou${o.left>1?'s':''}. Récolte dans l'aventure, renforce ta bande, puis reviens.</p>`,
   o.win&&o.first&&arenaReady()?[...x2,['Clairière suivante','g',()=>{startArena();hud(true)}],["Retour à l'aventure",'',back[0][2]]]:fin);
  else if(o.kind==='mine')modal(`<h2>Remontée de la mine !</h2><p>${o.jade?`Dernière galerie nettoyée : ${o.n}.`:'Aucune galerie nettoyée cette fois.'}</p><div class="big">${icon('jade')}+${o.jade}</div><div class="big">${icon('bambou')}+${fmt(o.gold)}</div>${o.rec?'<p>Nouveau record !</p>':''}`,fin);
  else if(o.kind==='eveil'){const q=['jade','seal'].filter(k=>o.gain[k]);modal(`<h2>${o.win?'Vaincu pour de bon !':o.won?`Éveils vaincus : ${o.won}`:'Il résiste encore…'}</h2>${q.length?`<div class="both huge">${q.map(k=>cur(k,o.gain[k])).join('')}</div><p>Dégâts de toute la bande : ${pct(evBonus())}</p>`:''}${o.win?'':`<p>Il lui reste ${Math.ceil(o.left*100)}\u00a0% de sa vie. Étoiles, skins, cuisine et renaissances t'aideront à passer.</p>`}`,[...(o.win?[]:[['Réessayer','r',()=>{startEveil(o.i);hud(true)}]]),['Boss éveillés','g',()=>{startStage();hud(true);openSheet('eveil')}],['Retour à l\'aventure','',back[0][2]]])}
  else if(o.kind==='pagode'){const g=o.gain,q=['jade','seal','amber','perle'].filter(k=>g[k]);modal(`<h2>${o.win?'Tu es au sommet !':o.won?`Étages montés : ${o.won}`:'L\'étage résiste…'}</h2>${q.length?`<div class="both huge">${q.map(k=>cur(k,g[k])).join('')}</div>`:''}<p>${o.win?(o.hard?'La Pagode n\'a plus aucun secret pour toi.':'Le mode difficile t\'attend.'):`Tu reprendras à l'étage ${o.lvl}. Faiblesse : ${WTYPES[pagWeak(o.lvl)].f}.`}</p>`,[...(o.win?[]:[['Réessayer','r',()=>{startPagode(o.hard);hud(true)}]]),['Retour à l\'aventure','',back[0][2]]]);
    if(g.arme)modal(`<h2>${WTYPES[g.arme].n} !</h2><div class="rev one"><div class="card wc arm" style="${rc(bestTier())}">${wIn(g.arme+'_'+bestTier())}</div></div><p>${WTYPES[g.arme].d}. Son palier suit toujours ta meilleure arme.</p>`,[['Magnifique !','g']])}
  else if(o.kind==='hunt')modal(`<h2>Le château est touché !</h2><p>${o.won?`Vagues repoussées : ${o.won}.`:'Aucune vague repoussée cette fois.'} Tu reprendras à la vague ${o.wave}.</p>${o.amber?`<div class="big">${icon('ambre')}+${o.amber}</div>`:''}${o.jade?`<div class="big">${icon('jade')}+${o.jade}</div>`:''}<p>${S.amber>=RULES.petAmber?'Tu peux invoquer un compagnon !':'Fusionne tes armes et achète des skins pour aller plus loin.'}</p>`,[...x2,['Réessayer','r',()=>{startHunt();hud(true)}],["Retour à l'aventure",'',back[0][2]]]);
  else if(o.win)modal(`<h2>${o.won>1?`${o.won} dragons vaincus !`:'Dragon vaincu !'}</h2><div class="big">${icon('sceau')}+${o.seal}</div><p>Le dragon de niveau ${o.lvl} t'a résisté : il lui restait ${Math.ceil(o.left*100)} % de vie.</p><p>Fusionne tes armes et achète des skins pour le battre.</p>`,fin);
  else modal(`<h2>Le dragon s'envole…</h2><p>Il lui restait ${Math.ceil(o.left*100)} % de vie.</p><div class="big">${icon('sceau')}+${o.seal}</div><p>Fusionne tes armes et achète des skins pour le battre.</p>`,fin);
}
