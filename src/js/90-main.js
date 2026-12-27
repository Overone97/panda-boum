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
  if(e.t==='reward'){for(let i=0;i<8;i++)loot(toX(e.u),toY(e.u,e.v)-90,'jade');toast(`${icon('jade',26)}+${e.jade}`);toast(`<span style="width:calc(80*var(--k))">${weaponPic(e.k,100)}</span>${wname(e.k)}`);if(UI.sheet==='armes')drawSheet()}
  if(e.t==='drop'){toast(`<span style="width:calc(80*var(--k))">${weaponPic(e.k,100)}</span>${wname(e.k)}`);if(S.autoMerge&&mergeAll().length)sfx('merge')}
}
let last=0,savT=0,autT=0,running=true,shownOver=null;
function frame(t){
  if(!running)return;requestAnimationFrame(frame);
  const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(!$('#modal').classList.contains('on'))step(dt);
  for(const e of G.events){onEvent(e);uiEvent(e)}G.events.length=0;
  if(S.autoUp&&(autT+=dt)>.4){autT=0;if(autoUpgrade())hud(true)}
  render(dt);hud();swimStep(dt);music();
  if(G.over&&G.over!==shownOver){shownOver=G.over;setTimeout(()=>overModal(shownOver),G.over.win?900:300)}
  if((savT+=dt)>5){savT=0;save()}
}
function welcome(){
  const g=offlineGain();if(!g)return;S.gold+=g.gold;
  modal(`<h2>Pendant ton absence</h2><p>Tes pandas ont récolté pendant ${clock(g.dt)}</p><div class="big">${icon('bambou')}+${fmt(g.gold)}</div>`,[['Miam !','g',()=>sfx('win')]]);
}
function visibility(){
  G.steer=null;
  if(document.hidden){if(running){running=false;save();if(A.ctx)A.ctx.suspend().catch(()=>{})}}
  else if(!running){running=true;newDay();welcome();S.last=Date.now();last=performance.now();if(A.ctx)A.ctx.resume().catch(()=>{});requestAnimationFrame(frame)}
}
async function boot(){gradBox=$('#defs defs');gradBox.innerHTML=Object.values(GRADS).join('');document.documentElement.lang=LANG;
  loadState();resize();$('#bootart').innerHTML=pandaIcon('glouton',10,'riz_0').replace(/width="\d+" height="[\d.]+"/,'style="width:calc(330*var(--k))"');
  syncSquad();G.events.length=0;startStage();buildHud();pointer();
  new ResizeObserver(()=>{resize();place()}).observe($('#app'));
  try{await document.fonts.load('20px Lilita')}catch(e){}
  preload();const all=()=>{const v=Object.values(R.sp);return v.filter(s=>s.c).length/v.length},t0=performance.now();
  while(all()<1&&performance.now()-t0<4000){$('#boot s').style.transform=`scaleX(${all()})`;await new Promise(r=>setTimeout(r,40))}
  $('#boot').style.opacity=0;setTimeout(()=>$('#boot').remove(),360);
  place();welcome();document.addEventListener('visibilitychange',visibility);addEventListener('pagehide',save);
  last=performance.now();requestAnimationFrame(frame);
}
function place(){const a=$('#app').getBoundingClientRect();for(const [k,s] of [['goldPos','#pg svg'],['jadePos','#pj svg']]){const e=$(s);if(e){const r=e.getBoundingClientRect();R[k]=[(r.left+r.width/2-a.left)/R.k,(r.top+r.height/2-a.top)/R.k]}}}
if(typeof window!=='undefined'&&/[?&]test=1/.test(location.search))window.T={G,R,muzzle,get S(){return S},UI,step,tap,openSheet,closeSheet,startStage,startRaid,startMine,startHunt,merge,mergeAll,MISS,tr,setLang,EN,drawFish,drawPet,autoUpgrade,syncSquad,giveWeapon,equipBest,drawSheet,fire,RULES,claimGift};
boot();
