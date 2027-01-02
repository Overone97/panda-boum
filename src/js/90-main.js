// Démarrage et boucle principale
// Une seule fenêtre du jeu écrit la partie : un vieil onglet resté ouvert remettait sinon une ancienne sauvegarde
const TAB=Math.random().toString(36).slice(2),mine=()=>{const t=box.get('tab');return !t||t===TAB};
const save=()=>{if(!mine())return;noteJade('autre');if(!SAI.on||S!==SAI.main)S.last=Date.now();if(SAI.on){saisonRange();return}if(S.sk){console.warn('partie de saison refusée ici');return}store.save(S)};
let parti=false;
function elsewhere(){if(parti||mine())return;parti=true;running=false;stopVeille();UI.sheet&&closeSheet();if(A.ctx)A.ctx.suspend().catch(()=>{});if(document.hidden){return}
  modalQ.length=0;$('#modal').classList.remove('on');modal('<h2>Le jeu est ouvert ailleurs</h2><p>Pour ne rien perdre, une seule fenêtre joue à la fois.</p>',[['Jouer ici','g',()=>location.reload()]])}
function pointer(){
  const go=e=>{const r=cv.getBoundingClientRect(),p=fromXY((e.clientX-r.left)/R.k,(e.clientY-r.top)/R.k);return p};
  addEventListener('pointerdown',()=>{touche=performance.now()},true);
  let down=new Set();
  // Toucher : tir et fringale. Doigt gardé ou glissé : dirige la bande, qui repart seule au relâchement
  let hold=0,at=null,sx=0,sy=0;const steer=()=>{if(at&&!UI.sheet)G.steer={u:at.u-G.cam,v:at.v}};
  R.brancher=cv=>{cv.addEventListener('pointerdown',e=>{if(e.button)return;audioOn();if(passe())return;if(UI.sheet){closeSheet();return}if(UI.grp){showGroup(null);return}down.add(e.pointerId);if(G.ar){pvpDoigt('d',...chDoigt(e.clientX,e.clientY));return}const p=at=go(e);sx=e.clientX;sy=e.clientY;tap(p.u,p.v);clearTimeout(hold);hold=setTimeout(()=>{if(down.size)steer()},180)});
  cv.addEventListener('pointermove',e=>{if(down.has(e.pointerId)){if(G.ar){pvpDoigt('m',...chDoigt(e.clientX,e.clientY));return}at=go(e);if(G.steer||Math.hypot(e.clientX-sx,e.clientY-sy)>10)steer()}})};R.brancher(cv);
  for(const t of ['pointerup','pointercancel'])window.addEventListener(t,e=>{if(G.ar&&down.has(e.pointerId))pvpDoigt('u',...chDoigt(e.clientX,e.clientY));down.delete(e.pointerId);if(!down.size){clearTimeout(hold);G.steer=null}});
  addEventListener('keydown',e=>{if(e.code==='Space'&&!UI.sheet&&document.activeElement===document.body&&!e.repeat){audioOn();const t=alive()[0];if(t)tap(t.u,t.v)}if(e.key==='Escape')UI.sheet?closeSheet():showGroup(null)});
  // iPhone : le son ne démarre qu'à la fin d'un toucher ; bloque aussi le zoom
  document.addEventListener('touchend',audioOn,{passive:true});
  // iPhone : plusieurs doigts à la fois ouvrent la barre « annuler, copier, coller ». On retient ces touchers avant le système.
  // Sur l'écran de jeu, tous les touchers sont retenus dès le premier doigt, et le bouton touché est pressé par le jeu.
  // Dans un panneau, un doigt seul reste normal, pour défiler
  const libre=t=>t.closest&&t.closest('input,textarea,a,[contenteditable]'),doigts=new Map(),stop={passive:false};
  document.addEventListener('touchstart',e=>{
    const t=e.target;if(libre(t))return;const b=t.closest&&t.closest('button,[data-a],[data-i]');
    if(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&!b)document.activeElement.blur();
    if(e.touches.length<2&&t.closest('#sheet,#modal'))return;
    if(b)for(const f of e.changedTouches)doigts.set(f.identifier,b);if(e.cancelable)e.preventDefault()},stop);
  document.addEventListener('touchend',e=>{let n=0;for(const f of e.changedTouches){const b=doigts.get(f.identifier);if(!b)continue;n=1;doigts.delete(f.identifier);const x=document.elementFromPoint(f.clientX,f.clientY);if(x&&b.contains(x))b.click()}if((n||e.touches.length)&&e.cancelable&&!libre(e.target))e.preventDefault()},stop);
  document.addEventListener('touchcancel',e=>{for(const f of e.changedTouches)doigts.delete(f.identifier)});
  document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},stop);
  document.addEventListener('selectstart',e=>{if(!libre(e.target.nodeType===1?e.target:e.target.parentElement||document.body))e.preventDefault()});
  document.addEventListener('beforeinput',e=>{if(/^history/.test(e.inputType)&&!libre(e.target))e.preventDefault()});
  // Le geste à trois doigts d'iOS ne passe pas par la page : aucune retenue ne l'arrête. Mais sa barre s'ouvre sur l'historique des textes tapés
  // (pseudo, recherche, message). WebKit vide cet historique quand un cadre se ferme : on en ouvre un, vide, et on le ferme dès qu'un texte est fini
  let saisi=true,vide=0;const oubli=f=>{if(!saisi&&!f||/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName))return;const c=document.createElement('iframe');c.style.display='none';document.body.append(c);c.remove();saisi=false;vide=performance.now()};
  document.addEventListener('input',()=>{saisi=true},true);document.addEventListener('beforeinput',e=>{if(/^history/.test(e.inputType)){saisi=true;setTimeout(oubli,50)}},true);
  document.addEventListener('focusout',()=>setTimeout(oubli,80));document.addEventListener('visibilitychange',()=>{if(!document.hidden)oubli(1)});oubli(1);
  document.addEventListener('touchstart',e=>{if(e.touches.length>1&&performance.now()-vide>5000)oubli(1)},{passive:true});
  document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
}
function uiEvent(e){
  saisonEvent(e);
  if(e.t==='seal')toast(`${icon('sceau',26)}+${e.n}`);
  // Quand un panneau est ouvert, le jade monte dans le compteur sans message par-dessus les armes
  if(e.t==='first'){for(let i=0;i<Math.min(8,e.jade);i++)loot(OX+60,R.cy-120,'jade');if(!UI.sheet)toast(`Première victoire ! ${icon('jade',26)}+${e.jade}`)}
}
let touche=performance.now(),last=0,savT=0,autT=0,merT=0,running=true,shownOver=null;
// Cadence réelle, en aventure et en combat, affichée dans les réglages pour comprendre une lenteur sur un vrai téléphone
const FL={a:{n:0,ms:0,js:0,pire:0,l:0},c:{n:0,ms:0,js:0,pire:0,l:0},on:null};
function mesure(ms){
  if(UI.sheet||ms>3000||G.time<3){FL.on=null;return}const f=FL.on=FL[G.mode==='stage'?'a':'c'];
  if(f.n>900){f.n/=2;f.ms/=2;f.js/=2;f.l/=2;f.pire*=.8}f.n++;f.ms+=ms;if(ms>34)f.l++;f.pire=Math.max(f.pire,ms);
}
const cadence=()=>['a','c'].map(k=>{const f=FL[k];return f.n<30?'-':`${Math.round(1000/(f.ms/f.n))} · ${(f.js/f.n).toFixed(1)} · ${Math.round(f.l/f.n*100)}% · ${Math.round(f.pire)}`}).join(' | ')+` · ${R.low||0}`;
function frame(t){
  if(!running||VEI.on||NET.ban)return;requestAnimationFrame(frame);
  // Chaleur et batterie : 60 images par seconde quand on joue (90 sur un écran 90 Hz, une image sur deux à 120 Hz), 30 quand un panneau
  // cache le jeu ou en mode économie, 10 derrière une fenêtre, où tout est arrêté
  const fige=$('#modal').classList.contains('on')&&!(G.ar&&G.ar.live);// un duel en direct ne s'arrête jamais : l'autre joueur, lui, continue
  if(t-last<(fige?95:S.opt.eco||UI.sheet?30:9.2))return;
  const deb=performance.now();if(!fige){mesure(t-last);pace(t-last)}const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(!fige&&!R.intro)try{step(dt)}catch(e){faute(e)}
  for(const e of G.events.splice(0))try{onEvent(e);uiEvent(e)}catch(x){faute(x)}
  if(S.autoUp&&autoUpOpen()&&(autT+=dt)>.4){autT=0;if(autoUpgrade())hud(true)}
  if(S.autoMerge&&autoMergeOpen()&&!UI.drag&&(merT+=dt)>RULES.mergeEvery){merT=0;const n=autoMergeStep();if(n){syncSquad();save();if(UI.sheet==='armes'){sfx('merge');UI.pop=n;drawSheet();UI.pop=null}}}
  // La puce graphique ne revient pas : on repasse à l'ancien dessin plutôt que de rester sur une image figée
  if(cx.perdu&&cx.perdu()){if((R.noir=(R.noir||0)+dt)>2){R.noir=0;moteur('2d');resize()}}else R.noir=0;
  render(dt);hud();music();if(FL.on)FL.on.js+=performance.now()-deb;if(!$('#modal').classList.contains('on'))veilleAuto();
  if(G.over&&G.over!==shownOver){shownOver=G.over;save();setTimeout(()=>overModal(shownOver),G.over.win?900:300)}
  if(G.keep){G.keep=false;save()}
  if((savT+=dt)>5){savT=0;avance();save();netTick();if(!VEI.no||performance.now()-touche<5000)wake()}
}
function welcome(){
  // La mine a pu perdre du jade avant la v0.20 (deux fenêtres ou deux appareils) : un geste, une seule fois
  if(!S.don){S.don=1;if(S.mine>0){S.jade+=200;save();modal(`<h2>Jade retrouvé !</h2><p>Un bug pouvait faire perdre le jade gagné à la mine. Il est corrigé, et voici de quoi te rattraper.</p><div class="big">${icon('jade')}+200</div>`,[['Merci !','g',()=>sfx('jade')]])}}
  const g=offlineGain();if(!g)return;S.gold+=g.gold;retour(g,true);
}
// Le retour : le gain, puis ce qu'il permet d'améliorer, avant et après
function retour(g,neuf){
  const n=niveauxPossibles(),l=['p','v','r'].filter(k=>n[k]>S.lv[k]),auto=S.autoUp&&autoUpOpen();
  modal(`${pousseImg(.8)}<h2>Bon retour !</h2><p>Tes pandas ont récolté pendant ${clock(g.dt)}${g.dt>=RULES.offlineMax?', le maximum':''}</p><div class="big">${icon('bambou')}+${fmt(g.gold)}</div>${l.length?`<div class="retour">${l.map(k=>`<div>${icon(UPN[k][1])}<span>${UPN[k][0]}</span><b>${S.lv[k]}</b><i>▸</i><b class="ap">${n[k]}</b></div>`).join('')}</div>`:''}`,
   [...(neuf&&pubLibre('hors')?[[pubMot('Doubler'),'v',()=>pub('hors','Gains doublés',()=>{S.gold+=g.gold;retour({...g,gold:g.gold*2})},()=>retour(g))]]:[]),
    ...(l.length&&!auto?[['Tout améliorer','g',()=>{for(let i=0;i<400&&autoUpgrade();i++);sfx('win');save();hud(true)}],['Garder','']]:[['Miam !','g',()=>sfx('win')]])]);
}
function visibility(){
  G.steer=null;
  // Une autre fenêtre a joué depuis : on relit la dernière partie au lieu de continuer sur l'ancienne
  if(!document.hidden&&(parti||!mine())){location.reload();return}
  if(document.hidden&&UI.drag)UI.drag();
  if(G.ar){if(document.hidden)pvpGarde();else if(!G.ar.live)G.ar.t0=Math.max(G.ar.t0,2)}
  if(document.hidden){if(running){running=false;save();autoPush();saisonPush();if(A.ctx)A.ctx.suspend().catch(()=>{})}}
  else if(!running){running=true;touche=VEI.last=performance.now();newDay();welcome();S.last=Date.now();last=performance.now();if(A.ctx)A.ctx.resume().catch(()=>{});requestAnimationFrame(frame);plein();wake();if(VEI.on){if(A.ctx)A.ctx.suspend().catch(()=>{})}else neuf()}
}
// Jeu installé sur l'écran d'accueil d'un iPhone : iOS donne parfois une page plus courte que l'écran, et coupe tout ce qui dépasse.
// On reste donc dans la page réellement dessinée. Quand elle s'arrête avant la barre d'accueil, la marge du bas ne sert plus
function plein(){
  const h=document.documentElement,poste=navigator.standalone===true;
  h.classList.toggle('poste',poste);h.classList.toggle('court',poste&&innerWidth<innerHeight&&screen.height-innerHeight>20);
}
const mesures=()=>{const g=getComputedStyle($('#mesure')),a=$('#app').getBoundingClientRect();return `${screen.width}×${screen.height} · ${innerWidth}×${innerHeight} · ${Math.round(a.top)}+${Math.round(a.height)} · ${parseFloat(g.paddingTop)}/${parseFloat(g.paddingBottom)} · ×${devicePixelRatio}`};
// Le téléphone garde le jeu ouvert des jours entiers : au retour, il se met à jour tout seul si une nouvelle version est en ligne
let vuA=0;
async function neuf(){
  if(!window.BUILD||Date.now()-vuA<60000)return;vuA=Date.now();
  try{const r=await fetch('version.json?'+vuA,{cache:'no-store'}),v=r.ok&&(await r.json()).v;
    if(v&&v!==window.BUILD&&G.mode==='stage'&&!UI.sheet&&!$('#modal').classList.contains('on')&&mine()&&box.get('maj')!==v){box.set('maj',v);save();location.reload()}}catch(e){}
}
async function boot(){const ouv=modeOuverture();gradBox=$('#defs defs');gradBox.innerHTML=Object.values(GRADS).join('');document.documentElement.lang=LANG;
  box.set('dessin',null);moteur(box.get('moteur'));qualite();NET.sig0=sig(store.load()||fresh());NET.sig0At=performance.now();loadState();box.set('tab',TAB);addEventListener('storage',e=>{if(e.key==='panda-boum.tab')elsewhere()});resize();$('#bootart').innerHTML=pandaIcon('glouton',10,'riz_0').replace(/width="\d+" height="[\d.]+"/,'style="width:calc(330*var(--k))"');
  syncSquad();G.events.length=0;startStage();buildHud();pointer();veillePointer();plein();addEventListener('resize',plein);addEventListener('pageshow',plein);for(const t of [200,700,1500,3000])setTimeout(plein,t);
  new ResizeObserver(()=>{resize();place()}).observe($('#app'));
  try{await document.fonts.load('20px Lilita')}catch(e){}
  // Écran de démarrage : on attend les images du premier écran, 9 secondes au plus si le réseau est lent
  const attend=ouv&&ouvre(ouv);if(ouv)startNet();
  preload();const N=needNow(),all=()=>N.filter(k=>R.sp[k]&&(R.sp[k].c||R.sp[k].ko)).length/N.length,t0=performance.now();
  while(all()<1&&performance.now()-t0<9000){const b=$('#boot s');if(b)b.style.transform=`scaleX(${all()})`;await new Promise(r=>setTimeout(r,40))}
  OUV.pret=1;if(ouv)await attend;else{$('#boot').style.opacity=0;setTimeout(()=>$('#boot').remove(),360)}
  setTimeout(preloadNext,1500);setTimeout(provision,9000);place();if(ouv)setTimeout(welcome,2300);else welcome();document.addEventListener('visibilitychange',visibility);
  addEventListener('pagehide',save);
  last=performance.now();requestAnimationFrame(frame);if(!ouv)startNet();saisonBoot();
}
function place(){const a=$('#app').getBoundingClientRect();for(const [k,s] of [['goldPos','#pg svg'],['jadePos','#pj svg']]){const e=$(s);if(e){const r=e.getBoundingClientRect();R[k]=[(r.left+r.width/2-a.left)/R.k,(r.top+r.height/2-a.top)/R.k]}}}
if(typeof window!=='undefined'&&/[?&]test=1/.test(location.search))window.T={setLang,DIR,arGeste,arInvite,dirVeille,copieB,pvpVers,pvpActe,pvpDoigt,auraDraw,traceDraw,traceSeme,boumLance,drawBit,decorVie,surToile,ecl,danseDuree,startDance,TK,ecranDe:q=>[toX(q.u),toY(q.u,q.v)],moteur,marPlanche,marPret,marDessine,marMarche,marRepos,dansePose,DANSES,MAR,essaiMar:(c,k,mode)=>{const g=cx;cx=c.getContext('2d');cx.scale(1,1);for(let i=0;i<32;i++){const X=100+(i%8)*185,Y=225+Math.floor(i/8)*245;let o;if(DANSES[mode])o=dansePose(mode,i/4);else if(mode==='tour'){o=marRepos();o.yaw=i/32*6.2832}else{o=marRepos();o.yaw=MYAW*(i<16?1:-1);marMarche(o,i/8%1,1,i<16?1:-1,0,i%16>7?1:0)}marDessine(k,o,X,Y,1.05)}cx=g},auDoigt:(x,y)=>{const r=cv.getBoundingClientRect(),[X,Y]=chE(x,y);return [r.left+X*Z*R.k,r.top+Y*Z*R.k]},chCase,chSur,chOr,AR,pvpNeuf,pvpPas,pvpFaute,pvpInv,pvpFus,pvpPeut,pvpUp,pvpPrend,pvpGarde,pvpStyle,PVP,PARM,PPOW,PATOUT,PREGLE,PLIG,PECOLE,arMoi,arBande,arEcole,arCombat,arRetour,arCadeaux,arLoad,arTicket,arReprise,arDefi,pvpVise,pvpLance,pvpOrbe,pvpIA,pvpRegle,rangsPrend,saisonPush,SKSAI,prendSks,garderSks,gardeModal,sksChoix,saiDroit,stagne,saiVue,syncSave,saiPure,saiRepare,saiRec,useSave,CARTES,arbre,niveaux,cartesDues,cartePrend,carteOffre,reprises,reprendable,routeEtat,routePrend,ROUTE,rivalPose,rivalVoit,rivFaits,routeTick,SEMR,semDe,semN,cN,ROU,ROUE,TOURS,toursM,toursPrend,relBonus,relique,roueOuvre,roueFerme,partA,chanceLot,doreArrive,flamme,SAI,RANGS,SAIS,TENUES,DECOS,saisonEntre,saisonQuitte,startNid,nidVie,rangDe,niveau,nivDe,gagneXp,mainS,avecMain,saisonEtat,annonce,joinModal,SUITE,conseils,MO,OUV,CIT,citeTier,CPLACE,flagPic,guildBonus,titanBlesse,titanPV,mergePet,fixPets,joinModal,pseudoHasard,okName,daily,autoPush,guestLeft,spPret,skinModal,TITAN,orbeUV,startTitan,titanEnd,titanDps,titanTeam,TPIECES,titanTap,BOU,openCrate,sansHasard,autoUpOpen,pubDue,x4On,overModal,essaiBoutique,PRIX,EVEILSKIN,skinDort,skinBonus,passDeco,autoMergeOpen,orbePX,toX,toY,Z,PO,DECOUV,connect,showGroup,startMine,startRaid,startArena,seedsNow,seedsTot,seedsBuy,rbMult,rbPalier,renPlus,claimDay,ACT,ADM,inbox,appliquer,box,inboxTick,pate,brut:c=>c,pace,GOD,dieu,essai,gScene,moteur,cx:()=>cx,resize,part,banner,onEvent,render:dt=>render(dt),FOES,addTree,hit,VEI,startVeille,stopVeille,veilleStep,veilleMin,EV,FL,pret,perma,startEveil,hitBoss:()=>hit(G.trees.find(t=>t.boss&&t.hp>0),1e99),sig,box,save,toggleAlly,tickAlly,hud,NEWS,isOpen,raidEnd,openProfile,loadLadder,LAD,ASK,A,SND,MUS,sfx,track,audioOn,volumes,dropGuest,TALK,CHAT,loadTalks,TALK,loadChat,openChat,unreadAny,FPRIZE,feteNow,feteLeft,feteKey,claimFete,feteXp,newFete,DECO,DEC,openBox,buyDeco,wearDeco,giveBox,startDance,attackModal,loadGuild,GU:()=>GU,duel,guard,duelHp,myTeam,teamForce,startDuel,callGuest,guestMult,GUEST,startPagode,PAG,syncYY,pagFloor,NET,SKIN,icon,pandaIcon,A,audioOn,sfx,Q,callAlly,STEPS,autoMergeStep,startMine,mineStart,claimPass,passLv,PASS,PASSF,PASSP,newDay,G,R,muzzle,get S(){return S},UI,step,tap,openSheet,closeSheet,startStage,startRaid,startArena,startHunt,merge,tidy,MISS,tr,setLang,EN,drawDish,drawPet,autoUpgrade,syncSquad,giveWeapon,drawSheet,fire,RULES,claimGift};
boot();
