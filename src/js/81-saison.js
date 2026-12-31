// Saison classée : entrée, sortie, sauvegarde à part, écrans, niveau de compte, Panda Doré et annonces. Les règles sont dans 29-saison.js.
// Rien ne s'affiche tant que le serveur n'annonce pas de saison. Essai sans serveur : ?saison=1, ou la page d'aperçu (SAISON_ESSAI).
const SAIECR=['armes','renaissance','saison','chef','sreglages'],SAIOUV=SAIECR;
const SAILOCAL=typeof window!=='undefined'&&(window.SAISON_ESSAI||/[?&]saison=1/.test(location.search));
const saiTemps=()=>Date.now()/1000,saiOuverte=()=>!!SAI.def&&saiTemps()>=SAI.def.at&&saiTemps()<SAI.def.end;
const saiVue=()=>SAI.on||saiOuverte()&&mainS().max>=SAIS.de;
const saiRec=()=>{const r=box.get('saison')||SAI.local&&SAI.mem;return r&&r.d&&r.k?r:null};
const saiEcrit=()=>{if(SAI.on)box.set('saison',SAI.mem={k:SAI.def.k,name:SAI.def.name,boss:SAI.def.boss,at:SAI.def.at,end:SAI.def.end,rev:SAI.rev,d:S})};
// Appelé par save() pendant la saison : les deux parties sont écrites, chacune à sa place. L'heure de la partie normale reste celle de l'entrée
function saisonRange(){saiEcrit();store.save(SAI.main)}

// ── Serveur, ou sa version de poche pour l'essai ──
const SLOC={
 lit(){return box.get('sloc')||SLOC.m||{n:0,at:0,id:'',r:null}},garde(o){SLOC.m=o;box.set('sloc',o)},
 async season(){const o=SLOC.lit(),n=saiTemps();return {k:'essai',name:'Saison du Phénix',boss:'phenix',at:n-86400,end:n+18*86400,now:n,run:null,l:{n:o.n,at:o.at},past:[],finds:[],lien:true}},
 async season_push(a){return {rev:a.p_rev+1}},
 async season_spin(a){const o=SLOC.lit();if(o.id===a.p_id)return o.r;let i=!o.at&&(SLOC.sur||Math.random()<chanceDe(o.n))?8:-1;SLOC.sur=false;if(i<0){let x=Math.random()*100;i=ROUE.findIndex(l=>(x-=l[1])<0);if(i<0)i=1}o.n++;if(i===8)o.at=Math.round(saiTemps());o.id=a.p_id;o.r={i,n:o.n};SLOC.garde(o);return o.r},
 async season_top(){const l=[['Exemple 1',SAI.on?S.max+9:87,'samourai',41],['Exemple 2',58,'ninja',28],['Exemple 3',36,'sushi',16],['Exemple 4',12,'glouton',7]].map(([name,stage,skin,lv])=>({name,stage,skin,lv})),r=saiRec();
  if(r)l.push({me:true,name:'Toi',stage:SAI.on?S.max:r.d.max,skin:mainS().tenue||mainS().wear[0],lv:niveau()[0]});l.sort((a,b)=>b.stage-a.stage);return l.map((x,i)=>({...x,rk:i+1}))}
};
const saiNet=(f,a)=>SAI.local?SLOC[f](a||{}):rpc(f,a);
async function saisonEtat(){
  if(SAI.busy||!SAI.local&&NET.state!=='ok')return;SAI.busy=true;SAI.at=Date.now();
  try{const r=await saiNet('season');
    if(r&&r.k){
      const dec=r.now-saiTemps();SAI.def={k:r.k,name:r.name,boss:r.boss,at:r.at-dec,end:r.end-dec};SAI.run=r.run;SAI.lien=r.lien;SAI.luck=r.l||SAI.luck;
      const m=mainS();if(SAI.luck.at&&!m.dore){m.dore={at:SAI.luck.at,n:SAI.luck.e||SAI.luck.n};save()}
      finds(r.finds||[]);
    }else if(r&&!SAI.on)SAI.def=null;
    if(r)SAI.past=r.past||[];
  }catch(e){}
  SAI.busy=false;saisonBilan();if(UI.sheet==='saison'&&!$('#modal').classList.contains('on'))drawSheet();hud(true);
}
// Envoi de la partie de saison. Deux appareils : la partie la plus avancée gagne, sans question
async function saisonPush(){
  if(!SAI.on||SAI.envoi||SAI.local||NET.state!=='ok')return;SAI.envoi=true;SAI.pushAt=Date.now();SAI.sale=false;const k=SAI.def.k;
  try{let r=await rpc('season_push',{p_k:k,p_data:S,p_rev:SAI.rev});
    if(r&&r.data&&SAI.on&&SAI.def.k===k){
      if(saiDevant(r.data,S)){if(G.mode==='stage'){SAI.rev=r.srv;S=saiCharge(r.data);saiScene();toast('Saison reprise de ton autre appareil')}else SAI.sale=true}
      else r=await rpc('season_push',{p_k:k,p_data:S,p_rev:r.srv})}
    if(r&&r.rev&&SAI.on)SAI.rev=r.rev;
  }catch(e){SAI.sale=true}
  SAI.envoi=false;
}
const saiDevant=(a,b)=>(+a.max||0)!==(+b.max||0)?(+a.max||0)>(+b.max||0):(+a.cut||0)>(+b.cut||0);
// Toutes les 5 secondes, dans les deux parties
function saisonTick(){
  if(GOD.on||BOU.on||document.hidden)return;
  if(Date.now()-SAI.at>(SAI.at?300000:0))saisonEtat();
  if(SAI.on){if(saiTemps()>=SAI.def.end){if(G.mode==='stage'){saisonPush();saisonQuitte()}return}
    if(G.mode==='stage')flamme();if(Date.now()-(SAI.pushAt||0)>(SAI.sale?60000:240000))saisonPush()}
  annonceSuite();saisonNeuf();
}

// ── Entrer et sortir ──
function saiCharge(d){
  const f=fresh(),m=SAI.on?SAI.main:S;
  return {...f,...d,lv:{...f.lv,...d.lv},rb:{...f.rb,...d.rb},opt:m.opt,wear:[...m.wear],tenue:m.tenue,deco:[...m.deco],decoOn:{...m.decoOn}};
}
function saiScene(){
  SUI.k=SUI.l='';if(typeof MO!=='undefined'){MO.p=undefined;MO.pT=MO.t}
  G.pandas=[];G.guest=null;G.ally=0;G.time=0;G.frenzy=0;G.gauge=0;G.events.length=0;R.banner=null;news.k='';shownOver=null;for(const s of STEPS)if(SAI.on)S.tu[s[0]]=1;
  newDay();syncSquad();startStage();preload();cls($('#app'),'sais',SAI.on);cls($('#hud'),'sais',SAI.on);hud(true);
}
async function saisonEntre(){
  if(SAI.on||GOD.on||BOU.on||!mine()||!saiOuverte()||S.max<SAIS.de&&!SAI.local)return;
  if(G.mode!=='stage'){sfx('no');toast('Termine d\'abord ton défi');return}
  if(NET.state==='ok'){save();await autoPush()}for(let i=0;i<40&&NET.busy;i++)await new Promise(r=>setTimeout(r,100));
  let r=saiRec();if(r&&r.k!==SAI.def.k)r=null;let d=r&&r.d,rev=r?r.rev:0;
  if(!SAI.local&&SAI.run&&SAI.run.rev!==rev)try{const x=await rpc('season_load',{p_k:SAI.def.k});if(x&&x.data&&(!d||saiDevant(x.data,d)))d=x.data;if(x)rev=x.rev}catch(e){}
  if(SAI.on||G.mode!=='stage')return;closeSheet();showGroup(null);save();const neuve=!d,s=d?saiCharge(d):saisonNeuve(SAI.def.k);
  SAI.main=S;SAI.on=true;S=s;SAI.rev=rev;SAI.sale=true;SAI.pushAt=0;saiScene();
  if(neuve){S.last=Date.now();modal(`<h2>${SAI.def.name}</h2>${pandaPic('phenix',50)}<p>Ici, tout le monde repart de l'étape 1-1. Ta partie normale t'attend, et tes pandas y travaillent sans toi.</p><p>Monte le plus haut possible : ton rang final décide de la force de ta relique, pour toujours.</p>`,[['C\'est parti !','g',()=>sfx('win')]])}
  else{welcome();S.last=Date.now()}
  box.set('saimode',1);save();rangsPrend();flamme();
}
function saisonQuitte(){
  if(!SAI.on)return;if(G.mode!=='stage'){sfx('no');toast('Termine d\'abord ton défi');return}
  save();saisonPush();closeSheet();S=SAI.main;SAI.on=false;SAI.main=null;box.set('saimode',null);saiScene();welcome();save();autoPush();saisonBilan();
}
// Au démarrage : le jeu s'ouvre toujours sur la partie normale, et propose de reprendre la saison
function saisonBoot(){
  if(SAILOCAL){SAI.local=true;
    // Page d'aperçu : une partie déjà avancée, pour pouvoir entrer tout de suite dans la saison
    if(window.SAISON_ESSAI&&S.max<SAIS.de){Object.assign(S,{s:61,max:62,gold:8e12,jade:140,tuto:99,taps:99,g:{on:0,v:{},n:{}},allyOn:false,skins:['classique','midas','samourai','ninja','sushi'],wear:['midas','samourai','ninja','sushi'],eq:['patate_6','jaderay_5','fusee_5','riz_5'],lv:{p:178,v:178,r:178},cx:4000,inv:{},open:NEWS.map(n=>n[0])});for(const k of S.eq)S.inv[k]=S.disc[k]=1;for(const x of STEPS)S.tu[x[0]]=1;S.opt.sansP=true;syncSquad();startStage();preload();hud(true)}}
  const r=saiRec();if(r&&saiTemps()<r.end&&(SAI.local||r.k!=='essai')){SAI.def=SAI.def||{k:r.k,name:r.name,boss:r.boss,at:r.at,end:r.end};
    if(box.get('saimode'))modal(`<h2>Reprendre ta saison ?</h2>${icon('coupe',110)}<p>${r.name}, étape ${stageName(r.d.max)}</p>`,[['Y retourner','g',saisonEntre],['Ma partie normale','',()=>box.set('saimode',null)]])}
  saisonBilan();if(SAI.local)saisonEtat();
  // Les niveaux déjà mérités donnent leurs cadeaux sans fenêtre : ils sont expliqués à l'ouverture de la première saison
  if(S.cxg===0&&nivDe(S.cx)[0]>1){S.cxk=nivPrend().box;save()}
}
// Saison finie : le bilan et la relique, une seule fois par saison, sur n'importe quel appareil. Les récompenses de rang sont déjà dans la partie normale
function saisonBilan(){
  if(SAI.on||GOD.on||BOU.on)return;const r=saiRec();
  if(r&&saiTemps()>=r.end){box.set('saison',SAI.mem=null);box.set('saimode',null);relique({k:r.k,name:r.name,stage:r.d.max})}
  const l=SAI.past||[];SAI.past=[];l.forEach(relique);
}
function relique(p){
  const i=rangDe(+p.stage||0),av=S.rel[p.k];if(av!==undefined){if(i>av){S.rel[p.k]=i;save()}return}
  const t0=relBonus();S.rel[p.k]=i;save();autoPush();
  modal(`<h2>Saison terminée !</h2>${i<0?icon('coupe',110):relPic(i)}<p>${p.name}${i<0?'':` · Rang ${RANGS[i][0]}`}<br>Étape ${stageName(+p.stage||0)}</p>${i<0?'<p>Atteins le monde 3 à la prochaine saison pour gagner ta première relique.</p>':`<div class="stat rel"><b>Relique : +${pct0(relDe(i))}</b>Dégâts et récolte de ta partie normale, pour toujours</div>${t0?`<p>Toutes tes reliques ensemble : +${pct0(relBonus())}</p>`:''}`}`,[['Merci !','g',()=>{sfx('win');R.flash=.6;hud(true)}]],900);if(i>=0)sfx('gong');
}
// Première fois que la saison est ouverte pour ce joueur
function saisonNeuf(){
  if(SAI.on||!saiVue()||box.get('saivu')===SAI.def.k||G.mode!=='stage'||isBoss()||UI.sheet||R.banner||R.intro||G.steer||$('#modal').classList.contains('on')||$('#boot'))return;
  box.set('saivu',SAI.def.k);if(saiRec())return;sfx('win');
  modal(`<h2>${SAI.def.name}</h2>${pandaPic('phenix',50)}<p>Une course où tout le monde repart de zéro. À la fin, une relique rend ta partie normale plus forte pour toujours.</p><p>Et la Grande Roue, 3 tours par jour, cache un Panda Doré que presque personne n'aura.</p><p>Touche la coupe, en haut à gauche, pour y aller.</p>${S.cxk?`<div class="stat">Ton niveau de compte : ${niveau()[0]}<br>Pour tout ce que tu as déjà fait : ${icon('coffre',26)}+${S.cxk}</div>`:''}`,[['Voir','g',()=>openSheet('saison')],['Plus tard','']],800);
}

// ── Écran de jeu ──
// Ce que news() range d'habitude : en saison, tout ce qui sert est là dès le début
function saisonVue(){const k='s'+LANG;if(news.k===k)return;news.k=k;for(const s of ['.up[data-k=v]','.up[data-k=r]','#mode','#auto','#pj','#b-armes'])$(s).style.display=''}
function saisonHud(){
  const h=$('#hud');if(!$('#b-nid')){
    const b=(id,ic,n)=>{const e=document.createElement('button');e.className='sq sonly';e.id=id;e.innerHTML=trHTML(`${ic}<span class="o">${n}</span>`);return e};
    const n=b('b-nid',roueIco(),'Roue'),r=b('b-ren',icon('renaissance'),'Renaître');
    h.querySelector('.side.l').append(n);h.querySelector('.side.r').append(r);
    on(n,()=>{UI.saiv='';openSheet('saison')});on(r,()=>openSheet('renaissance'));cls(h,'sais',SAI.on);
  }
  const nb=$('#b-coupe');if(saiVue()&&G.mode==='stage'){nb.style.display='';const i=SAI.on?rangDe(S.max):-1;set(nb.querySelector('.o'),SAI.on?(i<0?'Saison':RANGS[i][0]):NET.state==='ok'&&LAD.rk&&isOpen('rang')?'#'+LAD.rk:'Saison')}
  if(!GOD.on&&!BOU.on)toursPrend();cls($('#b-coupe'),'dot',saiVue()&&!SAI.on&&!!mainS().tours&&(mainS().tours.n>0||!!mainS().tours.sp));
  cls(h,'nidon',!!G.nid);let a=$('#nid');if(G.nid&&!G.over){if(!a){a=document.createElement('div');a.id='nid';$('#app').append(a)}const t='Bats-le pour tourner la roue !';if(a._t!==t+LANG){a._t=t+LANG;a.textContent=tr(t)}}else if(a)a.remove();
  if(!SAI.on)return;
  cls($('#b-nid'),'offert',false);{const t=toursM(),n=t.n+(t.sp?1:0);cls($('#b-nid'),'dot',n>0);set($('#b-nid .o'),n>1?`Roue ×${n}`:'Roue')}$('#b-ren').style.display=S.max>=RULES.rebirthAt?'':'none';cls($('#b-ren'),'dot',S.farm&&bonRenaitre()||Object.keys(S.rb).some(k=>S.seeds>=rbCost(k)));
}
const coupe=()=>{if(saiVue()){UI.saiv='';openSheet('saison');saiTop()}else openCup()};
const pctFin=x=>vir((x*100).toFixed(3).replace(/0$/,''))+'\u00a0%';

// ── Panda Doré : il marche à côté du chef, dans toutes les saisons et dans la partie normale ──
function doreDraw(L,dt){
  const p=G.pandas[0];if(!doreFrappe()||!p||p.u===undefined||G.duel||G.ti)return;const s=pate('sa_or');if(!s)return;
  const q=R.dor=R.dor||{},gu=p.u-(p.face||1)*128,gv=Math.max(G.round?-1e9:-VMAX,p.v-26);
  if(q.u===undefined||Math.hypot(q.u-gu,q.v-gv)>600){q.u=gu;q.v=gv}
  const du=gu-q.u,dv=gv-q.v,d=Math.hypot(du,dv);q.go=d>(q.go?14:52);const v=q.go?Math.min(560,60+d*2.4)*dt:0;
  if(d>1&&v){q.u+=du/d*Math.min(v,d);q.v+=dv/d*Math.min(v,d);if(Math.abs(du)>9)q.face=du<0?-1:1}
  const f=q.face||p.face||1;q.tir=Math.max(0,(q.tir||0)-dt);
  // Il flotte sur son nuage et ne touche jamais le sol
  L.push([toY(q.u,q.v),()=>{const x=toX(q.u),h=14+Math.sin(G.time*2.1)*7,y=toY(q.u,q.v),z=1.12*(1+q.tir*.16),n=Math.sin(G.time*2.1)*.012;
    cx.fillStyle='rgba(50,30,10,.2)';cx.beginPath();cx.ellipse(x,y+4,62-h*.5,14,0,0,7);cx.fill();
    cx.globalAlpha=Math.min(1,.5+q.tir);draw(glow('ordore','#ffe27a'),x,y-100,3,2.9);cx.globalAlpha=1;draw(s,x,y-h,z*f*(1-n),z*(1+n))}]);
}

// ── Annonces : seulement de vrais joueurs, jamais les fictifs ──
const ANN=[];
function finds(l){const vu=box.get('vudore')||0;let m=vu;for(const f of [...l].sort((a,b)=>a.at-b.at)){if(f.at>vu&&!f.me)ANN.push(f);m=Math.max(m,f.at)}if(m>vu)box.set('vudore',m)}
function annonceSuite(){if(!ANN.length||$('#ann')||UI.sheet||G.mode!=='stage'||$('#modal').classList.contains('on')||R.banner||R.intro)return;annonce(ANN.shift())}
function annonce(f){
  const e=document.createElement('div');e.id='ann';e.innerHTML=trHTML(`<svg viewBox="${orBox}">${pateImg('sa_or')}</svg><div><b></b><span>a trouvé le Panda Doré !</span><small>À son tour de roue numéro ${+f.e||1}</small></div>`);e.querySelector('b').textContent=f.n;
  $('#app').append(e);sfx('win');const fin=()=>{e.classList.add('part');setTimeout(()=>e.remove(),350)};on(e,fin);setTimeout(fin,7000);
}

// ── Écrans ──
const rangRond=(i,g)=>`<div class="rgr ${g?'g':''}" style="--c:${RANGS[i][2]}">${RANGS[i][1]}</div>`;
const nivRond=n=>`<div class="rgr g" style="--c:#7a5cc0">${n}</div>`;
const gainRang=(i,w=30)=>{const g=RANGS[i][3];return [g.jade?cur('jade',g.jade):'',g.box?`<span class="price">${icon('coffre')}${g.box}</span>`:'',g.ten?`<span class="price">${pandaIcon(g.ten,w)}</span>`:'',g.deco?`<span class="price">${DEC[g.deco].k==='cadre'?'Cadre':'Titre'}</span>`:''].join('')};
const nivGain=g=>`${g.box?`<div class="big">${icon('coffre')}+${g.box}</div>`:''}${g.deco.length?`<p>${g.deco.map(d=>`${DEC[d].k==='cadre'?'Cadre':'Titre'} : ${DEC[d].n}`).join('<br>')}</p>`:''}`;
async function saiTop(){saiTop.on=1;const t=UI.sait?1:0;SAI.topA=t;try{const l=await saiNet('season_top',{p_all:!!t});if(SAI.topA===t){SAI.top=l||[];SAI.topK=t}}catch(e){SAI.top=SAI.top||[]}if(UI.sheet==='saison'&&!$('#modal').classList.contains('on'))drawSheet()}
const saiLigne=r=>`<div class="row cl ${r.me?'moi':''}"><em>${r.rk}</em>${SKIN[r.skin]?pandaIcon(r.skin,40):''}<div><b data-t="${encodeURIComponent(r.name)}"></b><small>Niveau ${r.lv||nivDe(+r.cx||0)[0]}</small></div><span>Étape ${stageName(+r.stage||0)}</span>${rangDe(+r.stage||0)<0?'<i class="rgx"></i>':`<i class="rgx" style="--c:${RANGS[rangDe(+r.stage||0)][2]}"></i>`}</div>`;
Object.assign(SHEETS,{
 saison(){
  if(!SAI.top&&!saiTop.on)setTimeout(saiTop);
  if(!SAI.def)return ['Saison','<div class="body"><p>La prochaine saison arrive bientôt.</p></div>'];
  const r=saiRec(),d=SAI.on?S:r&&r.k===SAI.def.k?r.d:null,m=d?d.max:SAI.run?SAI.run.stage:0,i=rangDe(m),nx=RANGS[i+1],pseudo=!SAI.local&&pseudoManque();
  const t=toursM(),nt=t.n+(t.sp?1:0),i0=Math.max(0,i),fm=mainS().flam,F=fm&&fm.k===SAI.def.k?fm.n:0,fx=FLAM.find(x=>x[0]>F);
  const roue=`<div class="row lg rouer"><button class="rmini" data-a="roueinfo" aria-label="La Grande Roue">${roueIco()}</button><div><b>La Grande Roue</b><small>${nt?`Tours prêts : ${nt}`:t.l.length<TOURS.length?'3 tours à gagner chaque jour':'Reviens demain pour 3 tours'}<br>Panda Doré : ${dore()?'il est à toi':pctFin(chanceDe(SAI.luck.n))}</small></div>${SAI.on?`<button class="btn ${nt?'r':'no'}" data-a="nid">${t.sp?'Tourner':'Combattre'}</button>`:'<button class="btn" data-a="roueinfo">Voir</button>'}</div>
  ${TOURS.map(([k,n,tx])=>{const o=t.l.includes(k),v=o?n:Math.min(tourFait(k),n);return `<div class="row mi ${o?'done':''}"><div><b>${tx}</b><span class="pb"><i style="width:${v/n*100}%"></i><em>${v}/${n}</em></span></div><span>${o?'Tour gagné':'+1 tour'}</span></div>`}).join('')}`;
  const rel=`<div class="row relr">${relPic(i0)}<div><b>${i<0?'Ta relique de fin de saison':`Relique : +${pct0(relDe(i))}`}</b><small>Dégâts et récolte de ta partie normale, pour toujours${nx?`<br>Au monde ${nx[1]} : +${pct0(relDe(i+1))}`:''}</small></div><button class="btn" data-a="rangs">?</button></div>`;
  const fl=`<div class="row mi fla"><div><b>Flamme : ${F} jour${F>1?'s':''}</b><small>${fx?`Cadeau au jour ${fx[0]} : ${flamTxt(fx[1])}`:'Tous les cadeaux sont pris'}<br>Un jour raté n'enlève rien</small></div></div>`;
  return [SAI.def.name,`<div class="body"><div class="hero sh"><b>${d||SAI.run?i<0?'Pas encore de rang':`Rang ${RANGS[i][0]}`:'Tout le monde repart de zéro'}</b><p>${d||SAI.run?`Étape ${stageName(m)}${nx?` · prochain rang au monde ${nx[1]}`:''}`:'Ta partie normale ne change pas'}</p><p>Fin dans ${jours(SAI.def.end-saiTemps())}</p><svg class="pan" viewBox="-127 -198 254 234">${pateImg(mainS().tenue?'p_'+mainS().tenue:'p_phenix')}</svg></div>
  <div class="rg">${RANGS.map(([n,w,c],j)=>`<button data-a="rangs" class="${j>i?'no':''} ${j===i?'ici':''}"><i style="--c:${c}">${w}</i>${n}</button>`).join('')}</div>
  ${pseudo?'<div class="row"><div><b>Il te faut un pseudo</b>C\'est ton nom dans le classement</div><button class="btn g" data-a="join">Choisir</button></div>':!SAI.local&&SAI.lien===false?`<div class="row"><div><b>Relie ton compte pour être classé</b>Google ou Discord, dans les réglages de ta partie normale</div>${SAI.on?'':'<button class="btn g" data-a="versreg">Relier</button>'}</div>`:''}
  ${roue}
  ${rel}
  ${d||SAI.run?fl:''}
  <div class="row niv" data-a="chef" role="button">${nivMini()}<div><b>Mon chef</b><small>Niveau de compte et tenues gagnées</small></div><button class="btn" data-a="chef">Voir</button></div>
  <div class="tabs in"><button class="${UI.sait?'':'on'}" data-a="sait" data-v="">Mes amis</button><button class="${UI.sait?'on':''}" data-a="sait" data-v="1">Tout le monde</button></div>
  ${SAI.top?SAI.top.length?SAI.top.map(saiLigne).join(''):'<p>Personne n\'est encore classé. À toi l\'honneur !</p>':'<p>Connexion…</p>'}
  ${SAI.on?'':isOpen('rang')?'<button class="btn" data-a="general">Classement général</button>':''}
  ${SAI.local?'<div class="stat essai">Version d\'essai : ces boutons n\'existeront pas dans le jeu</div><button class="btn" data-a="essrang">Passer au rang suivant</button><button class="btn" data-a="essmiss">Finir les défis du jour</button><button class="btn" data-a="essdore">Trouver le Panda Doré au prochain tour</button><button class="btn" data-a="essann">Voir l\'annonce d\'un autre joueur</button><button class="btn" data-a="essfin">Finir la saison</button>':''}</div>
  <div class="foot foot2">${SAI.on?'<button class="btn" data-a="saiquitte">Ma partie normale</button><button class="btn g" data-a="saiferme">Continuer</button>':`<button class="btn ${pseudo?'no':'g'}" data-a="saientre">${d||SAI.run?'Reprendre ma saison':'Commencer ma saison'}</button>`}</div>`];
 },
 chef(){
  const m=mainS(),[n,a,b]=niveau(),c=nivCadeau(n);
  return ['Mon chef',`<div class="body"><div class="row niv">${nivMini()}<div><b>Niveau de compte</b><small>Il ne repart jamais de zéro</small><span class="pb"><i style="width:${n>=NIVMAX?100:a/b*100}%"></i><em>${n>=NIVMAX?'Maximum':`${a} / ${b}`}</em></span></div></div>
  ${c?`<div class="row">${icon(c[1]?'rang':'coffre')}<div><b>Cadeau au niveau ${c[0]}</b>${c[1]?`${c[1].k==='cadre'?'Cadre':'Titre'} : ${c[1].n}`:'Un coffre de décorations'}</div></div>`:''}
  <h3>Tenues de saison, pour ton chef</h3><div class="vet">${TENUES.map(([id,t,bg,rg])=>{const o=m.ten.includes(id);return `<button class="card ${o?'':'off'} ${m.tenue===id?'sel':''}" data-a="tenue" data-v="${id}" style="background:${bg}">${pandaPic(id,88)}<span>${t}</span><small>${o?m.tenue===id?'Portée':'Toucher pour porter':`Rang ${RANGS[rg][0]}`}</small></button>`}).join('')}</div>
  <p>Elles ne donnent aucune force. Une tenue manquée revient un an plus tard. Le reste de la brigade garde tes skins.</p>
  ${m.dore?`<div class="row lg">${orPic}<div><b>Panda Doré</b><small>Trouvé le ${new Date(m.dore.at*1000).toLocaleDateString(LANG==='en'?'en-GB':'fr-BE',{day:'numeric',month:'numeric'})}, tour de roue numéro ${m.dore.n}</small></div></div>`:`<div class="row lg off">${orPic}<div><b>Panda Doré</b><small>Il se cache dans la Grande Roue, pendant les saisons</small></div></div>`}
  ${relBonusM()?`<div class="row relr">${relPic(Math.max(...Object.values(m.rel)))}<div><b>Tes reliques : +${pct0(relBonusM())}</b><small>Dégâts et récolte de ta partie normale, pour toujours</small></div></div>`:''}
  <h3>Comment monter de niveau</h3><div class="stat">Nouvelle étape : +${SAIS.xpEtape}<br>Mission du jour : +${SAIS.xpMission}<br>Nouvelle étape de saison : +${SAIS.xpSaison}<br>Gardien battu : +${SAIS.xpEssai}<br>Nouveau rang : +${SAIS.xpRang}</div></div>${saiVue()?'<div class="foot"><button class="btn" data-a="versai">Retour à la saison</button></div>':''}`];
 },
 sreglages(){const o=(k,t,d='')=>`<div class="row"><div><b>${t}</b>${d}</div><button class="btn ${S.opt[k]?'g':'no'}" data-a="opt" data-v="${k}">${S.opt[k]?'Oui':'Non'}</button></div>`;
  return ['Réglages',`<div class="body">${o('snd','Bruitages')}${o('mus','Musique')}${o('fx','Grands effets','Coupe-les si le jeu rame ou si ça clignote trop')}${o('eco','Économie de batterie','30 images par seconde au lieu de 60')}
  <div class="stat">Le compte, la langue et le reste se règlent dans ta partie normale.</div><button class="btn g" data-a="saiquitte">Ma partie normale</button></div>`]}
});
const orBox=(b=>b?b.slice(0,4).join(' '):'0 0 1 1')(PATE.sa_or),orPic=`<svg viewBox="${orBox}" class="orp">${pateImg('sa_or')}</svg>`;
const nivMini=()=>`<i class="nivi">${niveau()[0]}</i>`,pct0=x=>Math.round(x*100)+' %',relBonusM=()=>avecMain(relBonus);
const relPic=i=>`<i class="reli" style="--c:${RANGS[Math.max(0,i)][2]}">${icon('coupe',70)}</i>`;
const flamTxt=g=>[g.t>1?g.t+' tours':'1 tour',g.jade?g.jade+' jades':'',g.box?g.box+' coffres':'',g.ultra?'1 Ultra Renaître':''].filter(Boolean).join(' · ');
Object.assign(ACT,{
 nid(){nidVa()},saientre(){saisonEntre()},saiferme(){sfx('ui');closeSheet()},saiquitte(){sfx('ui');saisonQuitte()},
 chef(){sfx('ui');UI.sheet='chef';drawSheet()},versai(){sfx('ui');UI.sheet='saison';drawSheet()},versreg(){openSheet('reglages')},general(){openCup()},
 sait(v){sfx('ui');UI.sait=!!v;SAI.top=null;drawSheet();saiTop()},
 rangs(){sfx('ui');modal(`<h2>Les rangs</h2><div class="rgl">${RANGS.map((r,i)=>`<div>${rangRond(i)}<span><b>${r[0]}</b><small>Monde ${r[1]}</small></span><em>${gainRang(i,46)}<u>+${pct0(relDe(i))}</u></em></div>`).join('')}</div><p>À la fin de la saison, ton rang te donne une relique : le pourcentage à droite s'ajoute à tes dégâts et à ta récolte, pour toujours, dans ta partie normale.</p>`,[['OK','g']])},
 roueinfo(){sfx('ui');modal(`<h2>La Grande Roue</h2><p>Chaque jour, 3 défis donnent 3 tours : 2 dans la saison, 1 dans ta partie normale. Un tour gagné t'attend aussi longtemps qu'il faut.</p><p>Pour tourner, bats le gardien de la saison. Il est toujours à ta mesure, et une défaite ne coûte rien.</p><div class="chan">${[8,...ROUE.map((_,i)=>i).sort((a,b)=>ROUE[a][1]-ROUE[b][1])].map(i=>`<span class="${i===8?'or':''}">${icon(i===8?'etoile':ROUE[i][2])}<b>${lotNom(i)}</b><em>${pctLot(chanceLot(i))}</em></span>`).join('')}</div><p>Tous les 3 tours, ta chance de Panda Doré monte de ${pctFin(SAIS.pas)}, pour toujours. Les tours ne se vendent pas.</p>`,[['OK','g']])},
 tenue(id){const m=mainS();if(!m.ten.includes(id)){sfx('no');toast('Gagne-la en montant de rang dans une saison');return}m.tenue=S.tenue=m.tenue===id?'':id;pate('p_'+wearOf(chefI()));sfx('buy');save();drawSheet();hud(true)},
 essrang(){if(!SAI.on){toast('Commence d\'abord ta saison');return}const r=RANGS[rangDe(S.max)+1];if(!r)return;S.max=S.s=(r[1]-1)*5;S.farm=false;{const n=Math.min(9,2+rangDe(S.max));S.eq=['patate_','jaderay_','fusee_','riz_'].map(w=>w+n);S.bag=[];S.inv={};for(const k of S.eq)S.inv[k]=S.disc[k]=1;S.lv={p:1,v:1,r:1};while(bandDps()*4<RULES.hp(S.max)*RULES.trees&&S.lv.p<9999)for(const k in S.lv)S.lv[k]++}closeSheet();etapeNeuve();startStage();save();hud(true)},
 essmiss(){if(!SAI.on){toast('Commence d\'abord ta saison');return}for(const [k,n] of TOURS)if(k!=='main')S.dn[k]=n;S.day=today();{const m=mainS();m.day=today();m.dc=[0,1,2]}toursPrend();save();drawSheet();hud(true)},
 essdore(){SLOC.sur=true;const o=SLOC.lit();o.at=0;SLOC.garde(o);mainS().dore=null;S.orS=false;SAI.luck.at=0;toast('C\'est noté : tourne la roue');drawSheet()},
 essfin(){if(SAI.on)saisonQuitte();closeSheet();const x=saiRec();if(!x){toast('Commence d\'abord ta saison');return}box.set('saison',SAI.mem=null);box.set('saimode',null);delete S.rel[x.k];relique({k:x.k,name:x.name,stage:x.d.max})},
 essann(){ANN.push({n:'Exemple',e:38});closeSheet();annonceSuite()}
});
// Montées de niveau et de rang, annoncées par les règles
function saisonEvent(e){
  if(e.t==='tour'&&mainS().max>=SAIS.de){sfx('jade');toast(`<b>+1 tour de roue !</b>${SAI.on?'':' <span>Il t\'attend dans la saison</span>'}`);save()}
  if(e.t==='flamme'&&e.n>1)toast(`<b>Flamme : ${e.n} jours</b>${e.g?` <span>${flamTxt(e.g)}</span>`:''}`);
  // Jamais de fenêtre pour un niveau : une étiquette suffit, et rien pendant les tout premiers mondes
  if(e.t==='niveau'&&mainS().max>=SAIS.de)toast(`<b>Niveau de compte ${e.n} !</b>${e.g.deco.length?` <span>${DEC[e.g.deco[0]].k==='cadre'?'Nouveau cadre':'Nouveau titre'}</span>`:e.g.box?` ${icon('coffre',26)}+${e.g.box}`:''}`);
  if(e.t==='rang'){const r=RANGS[e.i],g=r[3];sfx('win');R.flash=.6;if(g.ten)pate('p_'+g.ten);autoPush();
    modal(`<h2>Rang ${r[0]} !</h2>${g.ten?pandaPic(g.ten,52):rangRond(e.i,1)}<p>${g.ten?`Nouvelle tenue : ${SKIN[g.ten].n}. Ton chef la porte déjà, ici et dans ta partie normale.`:g.deco?`${DEC[g.deco].k==='cadre'?'Nouveau cadre':'Nouveau titre'} : ${DEC[g.deco].n}.`:'C\'est déjà rangé dans ta partie normale.'}</p>${g.jade||g.box?`<div class="both huge">${gainRang(e.i)}</div>`:''}`,[['Super !','g']],600)}
}
JWHY.saison='Rang de saison';JWHY.nid='Gardien de la saison';JWHY.roue='Grande Roue';
Object.assign(EN,{'Saison du Phénix':'Phoenix Season','Saison':'Season','Rang de saison':'Season rank','Nid du Phénix':'Phoenix Nest','Nid':'Nest','La prochaine saison arrive bientôt.':'The next season is coming soon.','Tout le monde repart de zéro':'Everyone starts from zero','Ta partie normale ne change pas':'Your normal game stays as it is','Fin dans # jours':'Ends in # days','Fin dans #':'Ends in #',
 'Pas encore de rang':'No rank yet','Étape # · prochain rang au monde #':'Stage # · next rank at world #','prochain rang au monde #':'next rank at world #','prochain rang au monde':'next rank at world','Bronze':'Bronze','Argent':'Silver','Jade':'Jade','Rubis':'Ruby','Dragon':'Dragon','Légende':'Legend',
 'Il te faut un pseudo':'You need a nickname','C\'est ton nom dans le classement':'It is your name in the ranking','Relie ton compte pour être classé':'Link your account to be ranked','Google ou Discord, dans les réglages de ta partie normale':'Google or Discord, in your normal game\'s settings','Relier':'Link',
 'Le Panda Doré':'The Golden Panda','Panda Doré':'Golden Panda','Ton Panda Doré':'Your Golden Panda','Ta chance':'Your chance','# par essai':'# per try','Essais prêts':'Tries ready','# mission = # essai':'# mission = # try','Très, très rare. Jamais vendu':'Very, very rare. Never sold','Tenter':'Try','Combattre':'Fight',
 'Trouvé à ton essai numéro #. Il te suit partout':'Found on your try number #. It follows you everywhere','Trouvé à ton essai numéro #. Tes dégâts sont doublés cette saison':'Found on your try number #. Your damage is doubled this season','Trouvé le #, essai numéro':'Found on #, try number',
 'Coupe # bambous':'Cut # bamboos','Bats # boss':'Beat # bosses','Fusionne # armes':'Merge # weapons','Essai ouvert':'Try unlocked','# essai':'# try','Mon chef':'My leader','Niveau de compte et tenues gagnées':'Account level and outfits earned','Mes amis':'My friends','Tout le monde':'Everyone','Personne n\'est encore classé. À toi l\'honneur !':'Nobody is ranked yet. Go first!','Classement général':'Overall ranking',
 'Version d\'essai':'Trial version','ces boutons n\'existeront pas dans le jeu':'these buttons will not be in the game','Passer au rang suivant':'Go to the next rank','Finir les missions':'Finish the missions','Trouver le Panda Doré au prochain essai':'Find the Golden Panda on the next try','Voir l\'annonce d\'un autre joueur':'See another player\'s announcement','C\'est noté':'Noted','lance un essai':'start a try','Commence d\'abord ta saison':'Start your season first',
 'Ma partie normale':'My normal game','Reprendre ma saison':'Resume my season','Commencer ma saison':'Start my season','Niveau de compte':'Account level','Niveau de compte #':'Account level #','Il ne repart jamais de zéro':'It never resets','Cadeau au niveau':'Gift at level','Cadeau au niveau #':'Gift at level #','Titre':'Title','Cadre':'Frame','Un coffre de décorations':'A decoration chest',
 'Plume de feu':'Fire feather','Dragon de la saison':'Season Dragon','Dragon de la saison.':'Season Dragon.','Plume de feu.':'Fire feather.','Explorateur':'Explorer','Vétéran':'Veteran','Automne':'Autumn','Sage du bambou':'Bamboo sage','Aurore':'Aurora','Héros de la forêt':'Forest hero','Grand champion':'Grand champion','Minuit':'Midnight','Immortel':'Immortal','Soleil':'Sun',
 'Tenues de saison, pour ton chef':'Season outfits, for your leader','Phénix':'Phoenix','Phénix bleu':'Blue Phoenix','Phénix d\'or':'Golden Phoenix','Portée':'Worn','Toucher pour porter':'Tap to wear','Elles ne donnent aucune force. Une tenue manquée revient un an plus tard. Le reste de la brigade garde tes skins.':'They give no strength. A missed outfit returns a year later. The rest of the squad keeps your skins.','Il se cache dans la Grande Roue, pendant les saisons':'It hides in the Phoenix Nest during seasons',
 'Comment monter de niveau':'How to level up','Nouvelle étape':'New stage','Nouvelle étape de saison':'New season stage','Essai du nid':'Nest try','Nouveau rang':'New rank','Retour à la saison':'Back to the season','Les rangs':'The ranks','Monde #':'World #','Monde':'World','Chaque récompense est à toi pour toujours, dans ta partie normale.':'Every reward is yours forever, in your normal game.','OK':'OK',
 'Chaque jour de saison, # petites missions ouvrent # essais au Nid du Phénix. Chaque essai a # de chance de le faire apparaître.':'Each season day, # small missions unlock # tries at the Phoenix Nest. Each try has a # chance to reveal it.','Une journée complète ajoute # pour toujours, même d\'une saison à l\'autre. Il ne se vend pas et ne s\'achète pas.':'A full day adds # forever, even from one season to the next. It is never sold.',
 'Ici, tout le monde repart de l\'étape #. Ta partie normale t\'attend, et tes pandas y travaillent sans toi.':'Here, everyone starts from stage #. Your normal game is waiting, and your pandas keep working there without you.','Monte le plus haut possible':'Climb as high as you can','chaque rang te donne une récompense à garder.':'every rank gives you a reward to keep.','C\'est parti':'Let\'s go',
 'C\'est déjà rangé dans ta partie normale.':'It is already in your normal game.','Nouvelle tenue':'New outfit','Nouveau titre':'New title','Nouveau cadre':'New frame','Le compte, la langue et le reste se règlent dans ta partie normale.':'Account, language and the rest are set in your normal game.',
 'Le Nid du Phénix':'The Phoenix Nest','Essai # sur':'Try # of','Essai # sur #':'Try # of #','il est à toi':'it is yours','Le Phénix':'The Phoenix','Il garde le nid':'It guards the nest','Phénix vaincu':'Phoenix defeated','Le Phénix s\'envole':'The Phoenix flies away','Ton essai du nid':'Your nest try','Le nid est vide cette fois. Ta chance, elle, ne redescend jamais.':'The nest is empty this time. But your chance never goes down.','Ton Panda Doré te regarde avec fierté.':'Your Golden Panda looks at you proudly.','Encore un essai':'Another try',
 'LE PANDA DORÉ':'THE GOLDEN PANDA','Tu l\'as trouvé à ton essai numéro #. Il te suivra partout, pour toujours, et double tes dégâts jusqu\'à la fin de la saison.':'You found it on your try number #. It will follow you everywhere, forever, and doubles your damage until the season ends.','Tous les joueurs vont l\'apprendre.':'Every player will hear about it.','Incroyable':'Incredible',
 'a trouvé le Panda Doré':'found the Golden Panda','À son essai numéro #':'On their try number #','À son essai numéro':'On their try number','Finis une mission pour ouvrir un essai':'Finish a mission to unlock a try','Reviens demain pour # nouveaux essais':'Come back tomorrow for # new tries','Le nid est fermé pour le moment':'The nest is closed for now','Saison reprise de ton autre appareil':'Season resumed from your other device','Gagne-la en montant de rang dans une saison':'Earn it by ranking up in a season',
 'Reprendre ta saison ?':'Resume your season?','Y retourner':'Go back','Saison terminée':'Season over','Tes récompenses, ta chance et ton niveau restent à toi.':'Your rewards, your chance and your level stay yours.','Ton niveau de compte':'Your account level','Pour tout ce que tu as déjà fait':'For everything you have already done','Une course où tout le monde repart de zéro. Des tenues à gagner, et un Panda Doré que presque personne n\'aura.':'A race where everyone starts from zero. Outfits to win, and a Golden Panda that almost nobody will have.','Touche la coupe, en haut à gauche, pour y aller.':'Tap the cup, top left, to go there.','Exemple #':'Example #'});
for(const [r] of RANGS){EN['Rang '+r]=EN[r]+' rank'}for(const [,n] of TENUES)EN[n+'. Ton chef la porte déjà, ici et dans ta partie normale.']=EN[n]+'. Your leader already wears it, here and in your normal game.';
Object.assign(EN,{'Roue':'Wheel','Roue ×#':'Wheel ×#','Grande Roue':'Great Wheel','Gardien de la saison':'Season guardian','Bats-le pour tourner la roue':'Beat it to spin the wheel','Il garde la Grande Roue':'It guards the Great Wheel',
 'Prends # missions dans ta partie normale':'Claim # missions in your normal game','Tour gagné':'Spin earned','+# tour':'+# spin','+# tour de roue':'+# wheel spin','Il t\'attend dans la saison':'It awaits you in the season','Tours prêts':'Spins ready','# tours à gagner chaque jour':'# spins to earn every day','Reviens demain pour # tours':'Come back tomorrow for # spins','Voir':'See',
 'Ta relique de fin de saison':'Your end-of-season relic','Relique':'Relic','Dégâts et récolte de ta partie normale, pour toujours':'Damage and harvest in your normal game, forever','Au monde #':'At world #','Tes reliques':'Your relics','Toutes tes reliques ensemble':'All your relics together','Atteins le monde # à la prochaine saison pour gagner ta première relique.':'Reach world # next season to earn your first relic.',
 'Flamme':'Flame','# jour':'# day','# jours':'# days','Cadeau au jour #':'Gift on day #','# tour':'# spin','# tours':'# spins','# coffres':'# chests','Tous les cadeaux sont pris':'All gifts claimed','Un jour raté n\'enlève rien':'A missed day takes nothing away',
 'À la fin, une relique rend ta partie normale plus forte pour toujours.':'At the end, a relic makes your normal game stronger forever.','Une course où tout le monde repart de zéro. À la fin, une relique rend ta partie normale plus forte pour toujours.':'A race where everyone starts from zero. At the end, a relic makes your normal game stronger forever.','Et la Grande Roue, # tours par jour, cache un Panda Doré que presque personne n\'aura.':'And the Great Wheel, # spins a day, hides a Golden Panda almost nobody will have.','ton rang final décide de la force de ta relique, pour toujours.':'your final rank decides how strong your relic is, forever.',
 'À son tour de roue numéro #':'On their wheel spin number #','Il se cache dans la Grande Roue, pendant les saisons':'It hides in the Great Wheel during seasons','Trouvé le #, tour de roue numéro #':'Found on #, wheel spin number #','Gardien battu':'Guardian beaten','Finir les défis du jour':'Finish today\'s challenges','Trouver le Panda Doré au prochain tour':'Find the Golden Panda on the next spin','tourne la roue':'spin the wheel','Finir la saison':'End the season','Tourner':'Spin',
 'Chaque jour, # défis donnent # tours':'Every day, # challenges give # spins','# dans la saison, # dans ta partie normale. Un tour gagné t\'attend aussi longtemps qu\'il faut.':'# in the season, # in your normal game. A spin you earn waits as long as needed.','Pour tourner, bats le gardien de la saison. Il est toujours à ta mesure, et une défaite ne coûte rien.':'To spin, beat the season guardian. It always matches your strength, and losing costs nothing.','Tous les # tours, ta chance de Panda Doré monte de #, pour toujours. Les tours ne se vendent pas.':'Every # spins, your Golden Panda chance rises by #, forever. Spins are never sold.',
 'À la fin de la saison, ton rang te donne une relique':'When the season ends, your rank gives you a relic','le pourcentage à droite s\'ajoute à tes dégâts et à ta récolte, pour toujours, dans ta partie normale.':'the percentage on the right is added to your damage and harvest, forever, in your normal game.'});
