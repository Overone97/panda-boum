// Démarrage et boucle principale
const save=()=>{S.last=Date.now();store.save(S)};
function pointer(){
  const go=e=>{const r=cv.getBoundingClientRect(),p=fromXY((e.clientX-r.left)/R.k,(e.clientY-r.top)/R.k);return p};
  let down=new Set();
  // Toucher : tir et fringale. Doigt gardé ou glissé : dirige la bande, qui repart seule au relâchement
  let hold=0,at=null,sx=0,sy=0;const steer=()=>{if(at&&!UI.sheet)G.steer={u:at.u-G.cam,v:at.v}};
  cv.addEventListener('pointerdown',e=>{if(e.button)return;audioOn();if(UI.sheet){closeSheet();return}down.add(e.pointerId);const p=at=go(e);sx=e.clientX;sy=e.clientY;tap(p.u,p.v);clearTimeout(hold);hold=setTimeout(()=>{if(down.size)steer()},180)});
  cv.addEventListener('pointermove',e=>{if(down.has(e.pointerId)){at=go(e);if(G.steer||Math.hypot(e.clientX-sx,e.clientY-sy)>10)steer()}});
  for(const t of ['pointerup','pointercancel'])window.addEventListener(t,e=>{down.delete(e.pointerId);if(!down.size){clearTimeout(hold);G.steer=null}});
  addEventListener('keydown',e=>{if(e.code==='Space'&&!UI.sheet&&document.activeElement===document.body&&!e.repeat){audioOn();const t=alive()[0];if(t)tap(t.u,t.v)}if(e.key==='Escape'&&UI.sheet)closeSheet()});
  // iPhone : le son ne démarre qu'à la fin d'un toucher ; bloque aussi le zoom
  document.addEventListener('touchend',audioOn,{passive:true});
  document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
}
function uiEvent(e){
  if(e.t==='seal')toast(`${icon('sceau',26)}+${e.n}`);
  // Quand un panneau est ouvert, le jade monte dans le compteur sans message par-dessus les armes
  if(e.t==='first'){for(let i=0;i<Math.min(8,e.jade);i++)loot(OX+60,R.cy-120,'jade');if(!UI.sheet)toast(`Première victoire ! ${icon('jade',26)}+${e.jade}`)}
}
let last=0,savT=0,autT=0,merT=0,running=true,shownOver=null;
function frame(t){
  if(!running)return;requestAnimationFrame(frame);
  // Batterie : 60 images par seconde au plus, 30 quand un panneau cache le jeu ou en mode économie
  if(t-last<(S.opt.eco||UI.sheet?31:14.5))return;
  pace(t-last);const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(!$('#modal').classList.contains('on'))step(dt);
  for(const e of G.events){onEvent(e);uiEvent(e)}G.events.length=0;
  if(S.autoUp&&(autT+=dt)>.4){autT=0;if(autoUpgrade())hud(true)}
  if(S.autoMerge&&autoMergeOpen()&&!UI.drag&&(merT+=dt)>RULES.mergeEvery){merT=0;const n=autoMergeStep();if(n){syncSquad();save();if(UI.sheet==='armes'){sfx('merge');UI.pop=n;drawSheet();UI.pop=null}}}
  render(dt);hud();music();
  if(G.over&&G.over!==shownOver){shownOver=G.over;setTimeout(()=>overModal(shownOver),G.over.win?900:300)}
  if((savT+=dt)>5){savT=0;save();netTick()}
}
function welcome(){
  const g=offlineGain();if(!g)return;S.gold+=g.gold;
  modal(`<h2>Pendant ton absence</h2><p>Tes pandas ont récolté pendant ${clock(g.dt)}</p><div class="big">${icon('bambou')}+${fmt(g.gold)}</div>`,[['Miam !','g',()=>sfx('win')]]);
}
function visibility(){
  G.steer=null;
  if(document.hidden&&UI.drag)UI.drag();
  if(document.hidden){if(running){running=false;save();autoPush();if(A.ctx)A.ctx.suspend().catch(()=>{})}}
  else if(!running){running=true;newDay();welcome();S.last=Date.now();last=performance.now();if(A.ctx)A.ctx.resume().catch(()=>{});requestAnimationFrame(frame)}
}
async function boot(){gradBox=$('#defs defs');gradBox.innerHTML=Object.values(GRADS).join('');document.documentElement.lang=LANG;
  loadState();resize();$('#bootart').innerHTML=pandaIcon('glouton',10,'riz_0').replace(/width="\d+" height="[\d.]+"/,'style="width:calc(330*var(--k))"');
  syncSquad();G.events.length=0;startStage();buildHud();pointer();
  new ResizeObserver(()=>{resize();place()}).observe($('#app'));
  try{await document.fonts.load('20px Lilita')}catch(e){}
  // Écran de démarrage : on attend les images du premier écran, 9 secondes au plus si le réseau est lent
  preload();const N=needNow(),all=()=>N.filter(k=>R.sp[k]&&(R.sp[k].c||R.sp[k].ko)).length/N.length,t0=performance.now();
  while(all()<1&&performance.now()-t0<9000){$('#boot s').style.transform=`scaleX(${all()})`;await new Promise(r=>setTimeout(r,40))}
  $('#boot').style.opacity=0;setTimeout(()=>$('#boot').remove(),360);
  setTimeout(preloadNext,1500);place();welcome();document.addEventListener('visibilitychange',visibility);addEventListener('pagehide',save);
  last=performance.now();requestAnimationFrame(frame);startNet();
}
function place(){const a=$('#app').getBoundingClientRect();for(const [k,s] of [['goldPos','#pg svg'],['jadePos','#pj svg']]){const e=$(s);if(e){const r=e.getBoundingClientRect();R[k]=[(r.left+r.width/2-a.left)/R.k,(r.top+r.height/2-a.top)/R.k]}}}
if(typeof window!=='undefined'&&/[?&]test=1/.test(location.search))window.T={toggleAlly,tickAlly,hud,NEWS,isOpen,raidEnd,openProfile,loadLadder,LAD,ASK,A,SND,MUS,sfx,track,audioOn,volumes,dropGuest,TALK,CHAT,loadTalks,loadChat,openChat,unreadAny,FPRIZE,feteNow,feteLeft,feteKey,claimFete,feteXp,newFete,DECO,DEC,openBox,buyDeco,wearDeco,giveBox,startDance,newTrial,zoneModal,attackModal,loadGuild,GU:()=>GU,trial:()=>trial,duel,guard,duelHp,myTeam,teamForce,startDuel,callGuest,guestMult,GUEST,startPagode,PAG,syncYY,pagFloor,NET,SKIN,icon,pandaIcon,A,audioOn,sfx,Q,callAlly,STEPS,autoMergeStep,startMine,mineStart,claimPass,passLv,PASS,PASSF,PASSP,newDay,G,R,muzzle,get S(){return S},UI,step,tap,openSheet,closeSheet,startStage,startRaid,startArena,startHunt,merge,tidy,MISS,tr,setLang,EN,drawDish,drawPet,autoUpgrade,syncSquad,giveWeapon,drawSheet,fire,RULES,claimGift};
boot();
