// Le gardien de la saison, la Grande Roue et l'arrivée du Panda Doré. Règles, lots et chances dans 29-saison.js ; le tirage est fait par le serveur.
const LBOSS=()=>{const b=WORLDS[NIDB()].boss;return LEB[b]?LEB[b][0]:BOSS[b][0]},LeBoss=()=>{const n=LBOSS();return n[0].toUpperCase()+n.slice(1)};
const roueP=(w=1)=>{const p=PATE.sa_cadre;return p?`viewBox="${p[0]} ${p[1]} ${p[2]} ${p[3]}"`:''};
const roueIco=()=>`<svg ${roueP()} aria-hidden="true">${pateImg('sa_roue')}${pateImg('sa_cadre')}</svg>`;
const ORDEG=16,PARTDEG=(360-ORDEG)/ROUE.length;
// Milieu de la part i, en degrés depuis le haut ; 8 = la part d'or, tout en haut
const partA=i=>i===8?0:ORDEG/2+PARTDEG*(i+.5);
const lotNom=(i,l=ROUE)=>i===8?'Le Panda Doré':l[i][3];
// Les lots de mon rang, et ce que donne le rang suivant
const rouePlus=r=>r<RANGS.length?`<p class="rgp"><i class="rgx" style="--c:${RANGS[r][2]}"></i><span>${r?`Tes lots de rang ${RANGS[r-1][0]}.`:'Tes lots de départ.'}<br>Au monde ${RANGS[r][1]}, rang ${RANGS[r][0]} : jusqu'à ${ROUER[r+1][0]*15} jades.</span></p>`:`<p class="rgp"><span>Tes lots de rang ${RANGS[r-1][0]} : les plus gros de la roue.</span></p>`;
const chanceLot=i=>{const p=dore()?0:chanceDe(SAI.luck.n);return i===8?p:ROUE[i][1]/100*(1-p)};
const pctLot=x=>x?x<.01?pctFin(x):vir((x*100).toFixed(1).replace(/\.0$/,''))+' %':'0 %';

// ── Défier le gardien : le tour n'est dépensé que si on gagne ──
function nidVa(){
  if(!SAI.on)return;if(G.mode!=='stage'){sfx('no');toast('Termine d\'abord ton défi');return}
  const t=toursM();if(t.sp){roueOuvre();return}
  if(t.n<1){sfx('no');toast(t.l.length<TOURS.length?'Finis un défi du jour pour gagner un tour':'Reviens demain pour 3 nouveaux tours');return}
  closeSheet();pret([anim('b_'+WORLDS[NIDB()].boss),'sol'+LANDS.indexOf(WORLDS[NIDB()]),'sa_roue','sa_cadre'],()=>{startNid();hud(true)});
}
function nidMontre(o){
  const suite=()=>{if(G.mode!=='stage')startStage();hud(true)};save();
  if(o.win){saisonPush();setTimeout(()=>{suite();roueOuvre()},900);return}
  modal(`<h2>${LeBoss()} résiste !</h2><p>Mais tu l'as blessé : il a perdu 30 % de sa vie pour ton prochain combat.</p><div class="stat">Tu gardes ton tour de roue</div>`,[['Recommencer','r',()=>{suite();nidVa()}],['Plus tard','',suite]]);
}

// ── La Grande Roue ──
const ROU={on:false,a:0,v:0,et:'',i:-1};
function roueOuvre(){
  const t=toursM();if(!SAI.on||!t.sp||ROU.on)return;closeSheet();ROU.on=true;ROU.et='pret';ROU.rg=roueRang();const lots=ROU.l=roueLots(ROU.rg);ROU.i=-1;pate('sa_or');
  const e=document.createElement('div');e.id='roue';
  e.innerHTML=trHTML(`<h2 class="o">La Grande Roue</h2><p>${LeBoss()} est vaincu : à toi de tourner !</p><div class="rsc">${icon('sceau',34)}+${SAIS.sceaux} sceaux</div>
   <div class="rou"><i class="hal"></i><svg id="rdisc" viewBox="-126 -126 252 252">${pateImg('sa_roue')}${lots.map((l,i)=>{const a=partA(i);return `<g transform="rotate(${a.toFixed(2)}) translate(0 -84)"><svg x="-19" y="-25" width="38" height="38" viewBox="-32 -32 64 64">${pateImg('i_'+l[2])}</svg><text y="${l[4].sj?22:25}" text-anchor="middle">${l[4].jade||l[4].sj||(l[4].box?'×'+l[4].box:l[4].rec?l[4].rec+' h':'Ultra')}</text>${l[4].sj?'<text y="33" text-anchor="middle" style="font-size:9.5px">saison</text>':''}</g>`}).join('')}<g transform="translate(0 -92)"><path d="M0-13 4-4 13-4 6 2 8 11 0 6-8 11-6 2-13-4-4-4Z" fill="#fffbe0" stroke="#a8620a" stroke-width="2"/></g></svg><svg class="cad" ${roueP()}>${pateImg('sa_cadre')}</svg></div>
   <button class="btn g" id="rtour">Tourner !</button>${rouePlus(ROU.rg)}
   <div class="chan">${[8,...ROUE.map((_,i)=>i).sort((a,b)=>ROUE[a][1]-ROUE[b][1])].filter(i=>i!==8||!dore()).map(i=>`<span class="${i===8?'or':''}">${i===8?icon('etoile'):icon(ROUE[i][2])}<b>${lotNom(i,lots)}</b><em>${pctLot(chanceLot(i))}</em></span>`).join('')}</div>`);
  $('#app').append(e);on(e.querySelector('#rtour'),roueTourne);sfx('chest');ROU.at=performance.now();ROU.d=e.querySelector('#rdisc');requestAnimationFrame(rouePas);
}
function roueFerme(){const e=$('#roue');if(e)e.remove();ROU.on=false;ROU.d=null;hud(true)}
async function roueTourne(){
  if(ROU.et!=='pret')return;const t=toursM(),sp=t.sp,b=$('#rtour');if(!sp){roueFerme();return}ROU.et='lance';ROU.t0=performance.now();cls(b,'no',true);sfx('charge');{const m=$('#roue .refus');if(m){m.className='';m.innerHTML=trHTML(`${LeBoss()} est vaincu : à toi de tourner !`)}}
  let r=null,no='';try{if(!SAI.local&&!SAI.rev)await saisonPush();r=await saiNet('season_spin',{p_k:SAI.def.k,p_id:sp.id});if(r&&r.no){no=r.no;r=null}}catch(e){no='net'}
  if(!ROU.on)return;
  if(!r){ROU.et='stop';sfx('no');{const m=$('#roue>p');m.className='refus';m.innerHTML=trHTML(no==='essais'?'Tes tours du jour sont déjà joués. Celui-ci t\'attend demain.':no==='saison'?'La saison est en pause. Ton tour est gardé, reviens bientôt.':'Connexion impossible. Ton tour est gardé, réessaie.')}
    setTimeout(()=>{const f=$('#rtour');if(!f)return;ROU.et='pret';ROU.v=0;if(no==='net')cls(f,'no',false);else f.remove();if(no){const x=document.createElement('button');x.className='btn';x.id='rplus';x.textContent=tr('Plus tard');on(x,roueFerme);if(!$('#rplus'))$('#roue .chan').before(x)}},900);return}
  // Le lot est donné et sauvegardé avant l'animation : fermer le jeu pendant que la roue tourne ne fait rien perdre
  SAI.luck.n=r.n;ROU.i=r.i;t.sp=null;ROU.g=roueDonne(r.i,r.n,ROU.rg);save();if(r.i===8){SAI.luck.at=mainS().dore.at;autoPush()}saisonPush();
  // La roue s'arrête au hasard dans la part tirée, jamais exprès au bord de la part d'or
  const demi=(r.i===8?ORDEG:PARTDEG)/2-3,but=-partA(r.i)+(Math.random()*2-1)*demi,tours=Math.max(0,600-(performance.now()-ROU.t0));
  setTimeout(()=>{ROU.a0=ROU.a;let d=(but-ROU.a)%360;if(d<0)d+=360;ROU.da=d+1440;ROU.t0=performance.now();ROU.et='frein'},tours);
}
const FREIN=5200;
function rouePas(n){
  if(!ROU.on||!ROU.d)return;const dt=Math.min(.05,(n-ROU.at)/1000);ROU.at=n;const av=ROU.a;
  if(ROU.et==='pret')ROU.a+=dt*9;else if(ROU.et==='lance'){ROU.v=Math.min(620,(ROU.v||0)+dt*1500);ROU.a+=ROU.v*dt}else if(ROU.et==='stop'){ROU.v*=Math.pow(.02,dt);ROU.a+=ROU.v*dt}
  else if(ROU.et==='frein'){const q=Math.min(1,(n-ROU.t0)/FREIN);ROU.a=ROU.a0+ROU.da*(1-Math.pow(1-q,3.2));if(q>=1){ROU.et='fini';ROU.v=0;setTimeout(roueGain,ROU.i===8?200:450)}}
  const p=a=>Math.floor((((-a%360)+360)%360+PARTDEG/2)/PARTDEG);if(ROU.et!=='pret'&&p(av)!==p(ROU.a)){sfx('roue');const c=$('#roue .cad');if(c){c.style.transform='rotate(-1.2deg)';setTimeout(()=>{c.style.transform=''},50)}}
  ROU.d.style.transform=`rotate(${ROU.a.toFixed(2)}deg)`;requestAnimationFrame(rouePas);
}
function roueGain(){
  if(!ROU.on)return;const i=ROU.i,t=toursM();if(i===8){doreArrive();return}
  const l=ROU.l[i],e=document.createElement('div');e.className='rgain';sfx(l[1]<=8?'win':'chest');if(l[1]<=8)R.flash=.6;
  const ou=l[4].sj?'Pour ta partie de saison':'Dans ta partie normale';
  e.innerHTML=trHTML(`<div class="carte ${l[1]<=8?'or':''}">${icon(l[2],90)}<b>${l[3]}</b>${l[4].rec?`<span>+${fmt(ROU.g)}</span>`:''}<small>${ou}</small></div><div class="act">${t.n?`<button class="btn r" data-r="1">Encore un tour (${t.n})</button>`:''}<button class="btn g" data-r="0">Continuer</button></div>`);
  $('#roue').append(e);e.querySelectorAll('[data-r]').forEach(b=>on(b,()=>{const x=b.dataset.r==='1';sfx('ui');roueFerme();if(x)nidVa();else if(toursM().l.length<TOURS.length)toast('Un autre tour t\'attend : finis un défi du jour')}));
}
// L'arrivée du Panda Doré : le ciel s'assombrit, les rayons tournent, il descend sur son nuage. Uniquement quand il est vraiment gagné
function doreArrive(){
  const e=$('#roue');if(!e)return;const n=mainS().dore?mainS().dore.n:1;e.className='lum';sfx('gong');
  e.innerHTML=trHTML(`<i class="ray"></i><i class="ray b"></i><div class="desc"><svg viewBox="${orBox}">${pateImg('sa_or')}</svg></div>${Array.from({length:26},(_,i)=>`<i class="eto" style="left:${(i*37)%100}%;animation-delay:${(i*.17)%2.4}s"></i>`).join('')}<div class="tit"><small>LÉGENDAIRE</small><h2>LE PANDA DORÉ</h2><p>Trouvé à ton tour de roue numéro ${n}</p><p>Il se bat à tes côtés pour toujours : toutes les 6 secondes, son éclair frappe tous les ennemis.</p><p>Tous les joueurs vont l'apprendre.</p><button class="btn g">Incroyable !</button></div>`);
  setTimeout(()=>sfx('win'),1700);setTimeout(()=>sfx('chest'),2600);on(e.querySelector('button'),()=>{sfx('win');roueFerme()});
}
// Son éclair, sur l'écran de jeu
function doreEclair(l){
  const q=R.dor;if(!q||q.u===undefined)return;q.tir=.5;const x=toX(q.u),y=toY(q.u,q.v)-150;
  R.orL=l.slice(0,8).map(t=>({x:toX(t.u),y:toY(t.u,t.v)-50}));R.orT=.34;R.orX=x;R.orY=y;
  for(const t of R.orL)part({k:'ring',x:t.x,y:t.y,s:120,c:'#ffd75e',life:.35});sfx('orfrappe');
}
function doreEclairDraw(dt){
  if(!(R.orT>0))return;R.orT-=dt;const a=Math.min(1,R.orT/.2);cx.save();cx.globalAlpha=a;cx.lineCap='round';cx.lineJoin='round';
  for(const t of R.orL){const dx=t.x-R.orX,dy=t.y-R.orY,L=Math.hypot(dx,dy)||1;cx.beginPath();cx.moveTo(R.orX,R.orY);for(let i=1;i<6;i++){const s=(i%2?1:-1)*Math.min(26,L*.07);cx.lineTo(R.orX+dx*i/6-dy/L*s,R.orY+dy*i/6+dx/L*s)}cx.lineTo(t.x,t.y);cx.strokeStyle='#ffb21e';cx.lineWidth=13;cx.stroke();cx.strokeStyle='#fff8d0';cx.lineWidth=5;cx.stroke()}
  cx.restore();
}
Object.assign(EN,{'# coffres':'# chests','# h':'# h','Ultra':'Ultra','saison':'season','La Grande Roue':'The Great Wheel','# est vaincu : à toi de tourner !':'# is beaten: time to spin!','à toi de tourner':'time to spin','Tourner':'Spin','# jades':'# jade','# jades de saison':'# season jade','# coffre':'# chest','# heures de récolte':'# hours of harvest','# Ultra Renaître':'# Ultra Rebirth','Mais tu l\'as blessé : il a perdu # de sa vie pour ton prochain combat.':'But you wounded it: it lost # of its health for your next fight.','Mais tu l\'as blessé':'But you wounded it','il a perdu # de sa vie pour ton prochain combat.':'it lost # of its health for your next fight.','Tu gardes ton tour de roue':'You keep your spin','Recommencer':'Try again',
 'Finis un défi du jour pour gagner un tour':'Finish a daily challenge to earn a spin','Reviens demain pour # nouveaux tours':'Come back tomorrow for # new spins','Tes tours du jour sont déjà joués : celui-ci t\'attend demain':'Today\'s spins are used up: this one waits for tomorrow','Tes tours du jour sont déjà joués':'Today\'s spins are used up','celui-ci t\'attend demain':'this one waits for tomorrow','La roue est fermée pour le moment':'The wheel is closed for now','Connexion impossible':'No connection','ton tour est gardé':'your spin is kept',
 'Pour ta partie de saison':'For your season game','Dans ta partie normale':'In your normal game','Encore un tour (#)':'Another spin (#)','Un autre tour t\'attend':'Another spin awaits','finis un défi du jour':'finish a daily challenge',
 'LÉGENDAIRE':'LEGENDARY','LE PANDA DORÉ':'THE GOLDEN PANDA','Trouvé à ton tour de roue numéro #':'Found on your wheel spin number #','Il se bat à tes côtés pour toujours':'It fights by your side forever','toutes les # secondes, son éclair frappe tous les ennemis.':'every # seconds, its lightning strikes every enemy.','Tous les joueurs vont l\'apprendre.':'Every player will hear about it.','Incroyable':'Incredible'});
for(const k in LEB){const [f,e]=LEB[k],F=f[0].toUpperCase()+f.slice(1),E=e[0].toUpperCase()+e.slice(1);EN[F+' est vaincu']=E+' is beaten';EN[F+' résiste']=E+' holds on';EN[F]=E}
Object.assign(EN,{'Le gardien de la saison':'The season guardian'});
