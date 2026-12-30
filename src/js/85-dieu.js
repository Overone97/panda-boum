// ══ GOD MODE, PROVISOIRE ══ Mesure des performances sur un vrai téléphone (demande d'Alan, 2026-12-28).
// À retirer d'un bloc : ce fichier, tools/dieu.mjs et le bouton data-a="dieu" des Réglages (70-ui.js).
// Il joue sur une copie : la vraie partie est rangée avant, plus rien n'est écrit ni envoyé ensuite, et la page se recharge à la sortie.
const GOD={on:false,run:false,scene:'farm',f:[],max:0,out:null};
const GSC={farm:'Farm',renfort:'Renfort',eveil:'Boss éveillé',chasse:'Chasse',raid:'Raid'};
async function enCopie(){
  for(let i=0;i<40&&NET.busy;i++)await new Promise(r=>setTimeout(r,100));
  if(NET.busy){toast('Sauvegarde en cours, réessaie');return false}
  save();
  // Plus aucune écriture sur l'appareil ni vers le serveur jusqu'au rechargement de la page
  store.save=()=>true;store.clear=()=>{};box.set=()=>{};const non=async()=>({data:null,error:new Error('god')});
  Object.assign(NET,{state:'off',cfg:null,board:null,user:null,sb:{rpc:non,auth:{signOut:non,signInWithOAuth:non}}});
  S=JSON.parse(JSON.stringify(S));return true;
}
async function dieu(){
  if(GOD.on||BOU.on||!mine())return;closeSheet();if(!await enCopie())return;GOD.on=true;GOD.eco=!!S.opt.eco;
  Object.assign(S,{s:38,max:42,farm:true,tuto:99,taps:99,guest:null,gold:1e12,jade:99999,seal:9999,autoUp:false,autoMerge:false,allyOn:false,allyS:3,hunt:29,huntW:29,ev:[]});
  S.opt={...S.opt,fx:true,eco:false,veille:0};S.lv={p:150,v:150,r:150};S.eq=['patate_9','jaderay_9','fusee_9','dragon_9'];S.inv={};for(const k of S.eq)S.inv[k]=S.disc[k]=1;
  const top=SKINS.slice(-4).map(s=>s.id);S.skins=[...new Set([...S.skins,...top])];S.wear=top;S.pets={0:1,1:1,2:1};S.petEq=[0,1,2];S.open=NEWS.map(n=>n[0]);for(const k of STEPS)S.tu[k[0]]=1;
  Q.lock=true;R.low=0;resize();G.guest=null;G.pandas=G.pandas.filter(p=>p.i<4);
  const pas=step,peint=render;
  // Les cibles tiennent assez longtemps pour que l'écran reste chargé comme dans une vraie partie avancée
  const solide=()=>{for(const t of G.trees)if(!t.god){t.god=1;t.hp=t.max=G.mode==='stage'?hitDamage()*rand(600,1500):1e60}};
  step=dt=>{solide();pas(dt);solide();
    // La scène dure : les chefs et les ennemis ne tombent jamais, le chrono ne finit pas
    if(G.mode!=='stage'){if(G.timer>0)G.timer=30;for(const t of G.trees){t.hp=t.max;if(t.mob&&Math.hypot(t.u-G.cu,t.v)<200){const a=Math.random()*6.3;t.u=G.cu+Math.cos(a)*430;t.v=Math.sin(a)*430}}G.throws=[]}
    if(GOD.scene==='renfort')G.ally=20;if(G.over){G.over=null;gScene(GOD.scene)}};
  let av=0;render=dt=>{const t=performance.now();if(!GOD.vide)peint(dt);const js=performance.now()-t;if(av&&t-av<1000){GOD.f.push([t-av,js]);if(GOD.f.length>120)GOD.f.shift();if(GOD.m)GOD.m.push([t-av,js])}av=t;if(t-(GOD.vu||0)>400){GOD.vu=t;gLive()}};
  const e=document.createElement('div');e.id='god';$('#app').append(e);
  const st=document.createElement('style');st.textContent=`#god{position:absolute;z-index:14;left:calc(116*var(--k));right:calc(116*var(--k));bottom:calc(196*var(--k) + var(--sb));background:rgba(38,22,12,.9);color:#fff6e4;border-radius:14px;padding:8px;font:13px/1.35 -apple-system,sans-serif;text-align:center}#god b{font-size:22px;display:block}#god button{background:#8a5a3a;color:#fff;border-radius:9px;padding:8px 9px;margin:3px;font:600 13px -apple-system,sans-serif}#god button.on{background:#5f9f3a}#god button.r{background:#b8382f}#god.bilan{top:calc(20px + var(--st));bottom:auto;left:10px;right:10px}#god table{width:100%;border-collapse:collapse;margin:6px 0;text-align:right}#god td,#god th{padding:3px 4px;border-top:1px solid rgba(255,255,255,.15)}#god td:first-child,#god th:first-child{text-align:left}#god small{opacity:.75;display:block}`;document.head.append(st);
  e.addEventListener('click',x=>{const b=x.target.closest('button');if(!b)return;const [a,v]=b.dataset.g.split(':');
    if(a==='fin')location.reload();else if(a==='retour'){GOD.out=null;gPanel()}else if(GOD.run)return;else if(a==='scene'){gScene(v);gPanel()}else if(a==='moteur'){gMoteur(R.moteur==='gl'?'2d':'gl');gPanel()}else if(a==='essai')essai()});
  syncSquad();gScene('farm');gPanel();
}
function gScene(k){
  GOD.scene=k;GOD.f=[];G.ally=0;G.allyPos=null;
  if(k==='chasse'){S.hunt=29;pret(['rond1','etabli','castle',...foePics(99)],()=>{startHunt();for(let i=0;G.trees.length<16&&i<16;i++){const f=FOES[i%8],a=i*.39;addTree(G.cu+Math.cos(a)*430,Math.sin(a)*430,1e30,{mob:true,foe:f[0],sp:f[2]*.4})}})}
  else if(k==='eveil'){S.ev=[];startEveil(4)}else if(k==='raid')startRaid();
  else{startStage();if(k==='renfort'){S.allyOn=true;S.allyS=3;callAlly()}}
}
const gMoteur=k=>{moteur(k);resize();preload();GOD.f=[]};
const gMoy=l=>{if(!l.length)return {fps:0,js:0,pire:0};const n=l.length;return {fps:Math.min(60,1000*n/l.reduce((a,x)=>a+x[0],0)),js:l.reduce((a,x)=>a+x[1],0)/n,pire:Math.max(...l.map(x=>x[0]))}};
function gLive(){const e=$('#godl');if(!e)return;const m=gMoy(GOD.f);e.textContent=Math.round(m.fps)+' images/s';$('#godd').textContent=`calcul ${m.js.toFixed(1)} ms · pire ${Math.round(m.pire)} ms`}
function gPanel(){
  const e=$('#god');e.classList.toggle('bilan',!!GOD.out);
  if(GOD.out){e.innerHTML=GOD.out+'<button data-g="essai">Refaire</button><button data-g="retour">Fermer</button><button class="r" data-g="fin">Quitter</button>';return}
  if(GOD.run){e.innerHTML='<b id="godl"></b><small id="godd"></small><div id="gods"></div><small>Ne touche à rien, 40 secondes environ</small>';return}
  e.innerHTML=`<b id="godl"></b><small id="godd"></small>${Object.keys(GSC).map(k=>`<button class="${k===GOD.scene?'on':''}" data-g="scene:${k}">${GSC[k]}</button>`).join('')}<br><button data-g="moteur">Dessin : ${R.moteur==='gl'?'nouveau':'ancien'}</button><button class="on" data-g="essai">Lancer le test</button><button class="r" data-g="fin">Quitter</button><small>Mode test : ta vraie partie n'est pas touchée</small>`;
}
// L'essai : chaque couche est retirée tour à tour. Ce que l'on gagne sans elle est ce qu'elle coûte
async function essai(){
  GOD.out=null;GOD.run=true;gScene('farm');gPanel();const at=ms=>new Promise(r=>setTimeout(r,ms)),app=$('#hud'),rien=()=>{},O={drawBeams,drawShot,drawParts,ecrit,ground},T=[];
  const plain=i=>{if(cx.aplat){cx.aplat(PLAIN[i]);return}cx.fillStyle=PLAIN[i];cx.fillRect(0,0,WW,R.WH)};
  const COU=[['Tout',rien],['Sans boutons',()=>{app.style.display='none'}],['Sans tirs ni effets',()=>{drawBeams=drawShot=drawParts=ecrit=rien}],['Sans décor',()=>{ground=plain}],['Image allégée',()=>{R.low=4;resize()}],['Écran vide',()=>{GOD.vide=true}]];
  const net=()=>{app.style.display='';({drawBeams,drawShot,drawParts,ecrit,ground}=O);GOD.vide=false;if(R.low){R.low=0;resize()}};
  const depart=R.moteur;
  for(const m of ['gl','2d']){
    if(R.moteur!==m){gMoteur(m)}if(R.moteur!==m)continue;
    for(let i=0;i<100&&!needNow().every(k=>pate(k)||!PATE[k]);i++)await at(50);await at(1200);
    for(const [n,f] of COU){$('#gods').textContent=`${m==='gl'?'Nouveau':'Ancien'} dessin : ${n}`;f();await at(500);const e0=R.nf||0;GOD.m=[];await at(2000);const l=GOD.m;GOD.m=null;net();let r=T.find(x=>x.n===n);if(!r)T.push(r={n});r[m]=gMoy(l);if((R.nf||0)>e0)r[m].err=R.err;else if(l.length<5)r[m].err='aucune image'}
  }
  // Le plus rapide des deux reste choisi sur cet appareil, seulement si les deux mesures sont bonnes. Sinon rien ne change
  const a=T[0].gl,b=T[0]['2d'],bon=T.every(r=>['gl','2d'].every(m=>r[m]&&!r[m].err)),best=!bon?depart:a.fps>=b.fps-2?'gl':'2d';if(bon)try{localStorage.setItem('panda-boum.moteur',JSON.stringify(best))}catch(e){}gMoteur(best);const c=x=>x&&x.err?'erreur':x?`${Math.round(x.fps)}<small>${x.js.toFixed(1)} ms</small>`:'-';
  const S2={};for(const k of ['eveil','chasse']){$('#gods').textContent=GSC[k];gScene(k);await at(2500);const e0=R.nf||0;GOD.m=[];await at(2000);S2[k]=gMoy(GOD.m);if((R.nf||0)>e0||GOD.m.length<5)S2[k].err=R.err||'aucune image';GOD.m=null}
  const mal=[...T.flatMap(r=>[r.gl,r['2d']]),...Object.values(S2)].find(x=>x&&x.err);
  GOD.res={T,S2,best,depart};GOD.run=false;gScene('farm');
  // L'écran vide dit ce que le téléphone permet : s'il est lui-même à 30, ce n'est pas le dessin qui freine
  const vide=Math.max(...['gl','2d'].map(m=>T[5][m]?T[5][m].fps:0)),fps=((best==='gl'?a:b)||a||b).fps,dit=mal?'Le test a raté, rien n\'a été changé : '+mal.err:vide<45?`Ton téléphone bloque lui-même à ${Math.round(vide)} images, même écran vide`:fps>54?'Fluide':'C\'est le dessin du jeu qui freine';GOD.res.dit=dit;
  GOD.out=`<b>${mal?'Erreur':Math.round(fps)+' images/s'}</b>${dit}<br>${bon?'Dessin gardé':'Dessin inchangé'} : ${best==='gl'?'nouveau':'ancien'}<table><tr><th>Images par seconde</th><th>Nouveau</th><th>Ancien</th></tr>${T.map(r=>`<tr><td>${r.n}</td><td>${c(r.gl)}</td><td>${c(r['2d'])}</td></tr>`).join('')}${Object.keys(S2).map(k=>`<tr><td>${GSC[k]}</td><td colspan="2" style="text-align:center">${S2[k].err?'erreur':Math.round(S2[k].fps)}</td></tr>`).join('')}</table><small>Économie de batterie du jeu : ${GOD.eco?'OUI, donc 30 au plus en partie normale':'non'}</small><small>v${VERSION} · ${mesures()}</small><small>Fais une capture de cet écran</small>`;gPanel();
}
Object.assign(EN,{'God mode':'God mode','Sauvegarde en cours, réessaie':'Saving, try again'});
