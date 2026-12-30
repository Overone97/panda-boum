// Mode veille : écran noir, heure et trois chiffres gris, son coupé. La partie continue au même rythme, sans rien dessiner.
// Se lance depuis le Menu, ou tout seul en aventure après quelques minutes sans toucher (Réglages).
const VEI={on:false,lock:null,at:0,last:0,got:null,from:0,timer:0,drawn:0,title:''},VSTEP=1/60,VEILLEMAX=8*3600e3;
const veilleMin=()=>S.opt.veille===undefined?2:S.opt.veille;
// L'écran du téléphone reste allumé pendant la veille, et en aventure quand la veille automatique est choisie (iPhone installé : iOS 18.4 ou plus)
async function wake(){
  const want=!document.hidden&&(VEI.on?Date.now()-VEI.at<VEILLEMAX:veilleMin()>0&&G.mode==='stage');
  if(!want){if(VEI.lock){const l=VEI.lock;VEI.lock=null;l.release().catch(()=>{})}return}
  if(VEI.lock||VEI.ask||!navigator.wakeLock)return;VEI.ask=true;
  try{const l=await navigator.wakeLock.request('screen');VEI.lock=l;l.addEventListener('release',()=>{if(VEI.lock===l)VEI.lock=null})}catch(e){VEI.no=Date.now()}
  VEI.ask=false;
}
function startVeille(){
  if(VEI.on||G.mode!=='stage'||parti)return;
  if(UI.sheet)closeSheet();showGroup(null);G.steer=null;
  deja('veille');Object.assign(VEI,{on:true,at:Date.now(),last:performance.now(),from:S.max,cut:S.cut,got:{gold:0,jade:0,seal:0},title:document.title,rest:0,slow:0});
  document.title=tr('Veille');$('#veille').className='on';document.documentElement.classList.add('nuit');
  if(A.ctx)A.ctx.suspend().catch(()=>{});
  $('#veille span').textContent=tr('Glisse le doigt pour revenir');veilleText();wake();clearInterval(VEI.timer);VEI.timer=setInterval(veilleTick,250);
}
// Un pas de jeu, en comptant tout ce qui rentre
function veilleStep(dt){
  const a=S.gold,j=S.jade,s=S.seal;step(dt);VEI.got.gold+=Math.max(0,S.gold-a);VEI.got.jade+=Math.max(0,S.jade-j);VEI.got.seal+=Math.max(0,S.seal-s);G.events.length=0;
}
function veilleTick(){
  const now=performance.now();let dt=(now-VEI.last)/1000;VEI.last=now;if(!running)return;
  // Appareil endormi un moment : le reste compte comme une absence
  if(dt>10){const g=S.gps*Math.min(dt-10,RULES.offlineMax)*RULES.offlineRate||0;S.gold+=g;VEI.got.gold+=g;dt=10}
  VEI.rest+=dt;while(VEI.rest>=VSTEP){VEI.rest-=VSTEP;veilleStep(VSTEP);if(G.over)break}
  VEI.slow+=dt;if(VEI.slow>.5){VEI.slow=0;if(S.autoUp&&autoUpOpen())autoUpgrade();if(S.autoMerge&&autoMergeOpen()&&autoMergeStep())syncSquad()}
  if(G.keep){G.keep=false;save()}
  if((savT+=dt)>5){savT=0;save();netTick();wake()}
  if(now-VEI.drawn>5000)veilleText();
}
function veilleText(){
  VEI.drawn=performance.now();const d=new Date(),e=$('#veille'),l=LANG==='fr'?'fr-BE':'en-GB',n=Math.floor(d/60000),q=(s,t)=>{const x=e.querySelector(s);if(x.textContent!==t)x.textContent=t};
  q('time',d.toLocaleTimeString(l,{hour:'2-digit',minute:'2-digit'}));q('p',d.toLocaleDateString(l,{weekday:'long',day:'numeric',month:'long'}));
  q('small',`${stageName()}   +${fmt(VEI.got.gold)}${VEI.got.jade?'   +'+fmt(VEI.got.jade):''}`);
  // Le texte change de place chaque minute, pour ménager l'écran
  e.firstElementChild.style.transform=`translate(${Math.sin(n*2.4)*16}%,${Math.sin(n*1.7+1)*90}%)`;
}
function stopVeille(){
  if(!VEI.on)return;VEI.on=false;clearInterval(VEI.timer);document.title=VEI.title;$('#veille').className='';document.documentElement.classList.remove('nuit');touche=performance.now();save();
  if(A.ctx&&!parti)A.ctx.resume().catch(()=>{});
  const s=(Date.now()-VEI.at)/1000,g=VEI.got,n=S.max-VEI.from;last=performance.now();if(running)requestAnimationFrame(frame);hud(true);wake();
  if(s>=60)modal(`<h2>Pendant la veille</h2><p>Tes pandas ont travaillé pendant ${clock(s)}</p><div class="big">${icon('bambou')}+${fmt(g.gold)}</div>${g.jade?`<div class="big">${icon('jade')}+${fmt(g.jade)}</div>`:''}<p>Bambous coupés : ${fmt(S.cut-VEI.cut)}${n>0?`<br>Étapes gagnées : ${n}`:''}</p>`,[['Super !','g']]);
}
// Il faut glisser le doigt pour revenir : un simple appui ne montre que la consigne
function veillePointer(){
  const e=$('#veille');let a=null,t=0;
  e.addEventListener('pointerdown',v=>{a=[v.clientX,v.clientY];e.classList.add('mot');clearTimeout(t);t=setTimeout(()=>e.classList.remove('mot'),2500)});
  e.addEventListener('pointermove',v=>{if(a&&Math.hypot(v.clientX-a[0],v.clientY-a[1])>Math.min(innerWidth,innerHeight)*.3){a=null;stopVeille()}});
  for(const k of ['pointerup','pointercancel'])addEventListener(k,()=>{a=null});
  addEventListener('keydown',v=>{if(VEI.on&&v.key==='Escape'){v.stopImmediatePropagation();stopVeille()}},true);
}
const veilleAuto=()=>{const m=veilleMin();if(m&&G.mode==='stage'&&UI.sheet!=='chat'&&performance.now()-touche>m*60000)startVeille()};
Object.assign(ACT,{veille(){const L=[2,5,10,0];S.opt.veille=L[(L.indexOf(veilleMin())+1)%L.length];sfx('ui');save();wake();drawSheet()}});
Object.assign(EN,{'Veille':'Standby','Glisse le doigt pour revenir':'Swipe to come back','Pendant la veille':'During standby','Tes pandas ont travaillé pendant':'Your pandas worked for','Étapes gagnées : #':'Stages cleared: #',
 'Veille automatique':'Automatic standby','Écran noir et discret quand tu ne touches plus le jeu. Tes pandas continuent':'A dark, discreet screen when you stop touching the game. Your pandas keep going','Après # min':'After # min','Jamais':'Never'});
