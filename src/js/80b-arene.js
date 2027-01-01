// L'Arène à l'écran : l'accueil, la préparation, le combat, le résultat, le classement. Règles dans 47b, scène dans 47c, dessin dans 56.
// Demande d'Alan, 1er janvier 2027 : équilibrée, tactique, intense, avec des rangs. Partie normale seulement.
const AR={d:null,at:0,busy:false,err:false,top:null,vu:{}};
const nomJ=(n,c='b')=>`<${c} data-t="${encodeURIComponent(n)}"></${c}>`;
// Mes équipes restent dans la partie : t et p pour attaquer, dt et dp pour défendre
const arMoi=()=>{const m=mainS();if(!m.ar)m.ar={t:[{a:'riz',c:0,r:0},{a:'riz',c:2,r:0},{a:'patate',c:0,r:1},{a:'patate',c:2,r:1}],p:'bouclier',dt:null,dp:null,lg:0,mo:'',vu:0,ec:0};return m.ar};
const arEquipe=d=>{const a=arMoi(),t=d&&a.dt||a.t;return {team:t.map(f=>({...f})),pow:d&&a.dp||a.p}};
const arSkins=l=>l.map((f,n)=>({a:f.a,c:f.c,r:f.r,s:S.wear[n]||'classique'}));
// Les maîtres de l'entraînement : des personnages du jeu, sans points ni limite, même sans connexion
const PECOLE=[
 {n:'Petit Mochi',s:'glouton',ia:.05,pow:'soin',team:[['sarbacane',0,0],['riz',1,0],['sarbacane',1,1],['patate',2,1]]},
 {n:'Tante Litchi',s:'chef',ia:.25,pow:'bouclier',team:[['riz',0,0],['riz',1,0],['baguettes',0,1],['patate',1,1]]},
 {n:'Vieux Tambour',s:'lanterne',ia:.45,pow:'bombe',team:[['riz',1,0],['baguettes',0,0],['patate',0,1],['patate',2,1]]},
 {n:'Dame Jade',s:'celeste',ia:.65,pow:'soin',team:[['riz',0,0],['riz',2,0],['jaderay',0,1],['jaderay',2,1]]},
 {n:'Capitaine Mèche',s:'pirate',ia:.82,pow:'gel',team:[['riz',0,0],['baguettes',1,0],['fusee',0,1],['fusee',2,1]]},
 {n:'L\'Ancien',s:'dragon',ia:1,pow:'bombe',team:[['riz',1,0],['sarbacane',2,0],['dragon',1,1],['jaderay',0,1]]}];
const ecolePrete=()=>PECOLE.map(e=>({...e,s:SKIN[e.s]?e.s:'classique',team:e.team.map(([a,c,r])=>({a,c,r,s:SKIN[e.s]?e.s:'classique'}))}));
const ligPic=(p,c='')=>`<span class="lig ${c}">${icon('lig'+ligDe(p))}</span>`;
const arPret=()=>NET.state==='ok'&&!!myRow();
// ── Données en ligne ──
async function arLoad(){
  if(AR.busy||!arPret()||SAI.on)return;AR.busy=true;AR.at=Date.now();
  try{const a=box.get('arfin');if(a){await rpc('arena_end',a).catch(()=>{});box.set('arfin',null)}AR.d=await rpc('arena');AR.err=!AR.d;if(AR.d)arRecu()}catch(e){AR.err=true}
  AR.busy=false;if(UI.sheet==='duel'){drawSheet();arCadeaux()}
}
// Ce que le serveur annonce : les attaques reçues, la fin du mois, une nouvelle ligue
function arRecu(){
  const a=arMoi(),d=AR.d,n=d.log.filter(l=>!l.moi&&l.id>a.vu);
  if(n.length&&G.mode==='stage'&&UI.sheet!=='duel'){const g=n.filter(l=>l.win).length;toast(n.length>1?`${icon('duel',26)} ${n.length} attaques : ta défense en a gagné ${g}`:`${icon('duel',26)} ${nomJ(n[0].name,'span')} <span>${g?'t\'a attaqué : ta défense a gagné !':'t\'a attaqué et a gagné'}</span>`)}
  AR.neufs=n.length;
}
const arVu=()=>{if(AR.d&&AR.d.log.length){arMoi().vu=Math.max(arMoi().vu,...AR.d.log.map(l=>l.id));AR.neufs=0}};
// Les cadeaux se prennent sur l'écran de l'Arène : une ligue atteinte pour la première fois, puis la fin du mois
function arCadeaux(){
  const a=arMoi(),d=AR.d;if(!d||UI.sheet!=='duel')return;const i=ligDe(d.best);
  if(d.fin&&a.mo!==d.fin.k){a.mo=d.fin.k;const L=PLIG[ligDe(d.fin.pts)];S.jade+=L[4];noteJade('arene');save();sfx('win');modal(`<h2>Fin du mois d'Arène</h2><div class="ligb">${ligPic(d.fin.pts)}</div><h3>Ligue ${L[0]}</h3><div class="big">${icon('jade')}+${L[4]}</div><p>Un nouveau mois commence : chacun garde la moitié de ses points.</p>`,[['Merci !','g',()=>sfx('jade')]])}
  while(a.lg<i){a.lg++;const L=PLIG[a.lg],c=L[3]||{};if(c.jade){S.jade+=c.jade;noteJade('arene')}if(c.box)giveBox(c.box);if(c.deco)decoPlus(c.deco);save();sfx('win');
    modal(`<h2>Nouvelle ligue !</h2><div class="ligb">${ligPic(L[1])}</div><h3>Ligue ${L[0]}</h3>${arCadTxt(c)}<p>Tu ne peux plus redescendre en dessous ce mois-ci.</p>`,[['Magnifique !','g',()=>sfx('jade')]])}
}
const arCadTxt=c=>`<div class="prices arcad">${c.jade?cur('jade',c.jade):''}${c.box?`<span class="price">${icon('coffre')}1</span>`:''}${c.deco?`<span>${DEC[c.deco].k==='cadre'?'Cadre':'Titre'} « ${DEC[c.deco].n} »</span>`:''}</div>`;
for(const [k,id,n,r,s,c] of [['cadre','ligtigre','Griffe du tigre',1,'',['#ffb85c','#7a3a12']],['titre','ligphenix','Phénix de l\'Arène',2],['cadre','ligdragon','Écailles du dragon',2,'',['#c9a6ff','#3c2470']]]){const d={k,id,n,r,s,c};DECOS.push(d);DEC[id]=d}

// ── L'accueil de l'Arène ──
const jusque=t=>{const s=Math.max(0,(new Date(t)-Date.now())/1000);return s>172800?`${Math.floor(s/86400)} jours`:clock(s)};
// Une équipe vue de loin : les six cases, devant en haut, avec les pandas cachés
const arMini=(t,foe)=>`<span class="arm6 ${foe?'foe':''}">${[0,1].flatMap(r=>[0,1,2].map(c=>{const f=t.find(f=>f.c===c&&f.r===(foe?1-r:r));return `<i class="${f?f.a?'on':'qui':''}">${f&&f.a?weaponPic(PARM[f.a].w,96):f?'?':''}</i>`})).join('')}</span>`;
function arLigne(f,i){return `<div class="row arf"><span class="arq">${pandaPic(SKIN[f.skin]?f.skin:'classique',88)}</span><div><b class="arn"><span data-t="${encodeURIComponent(f.name)}"></span>${f.bot?BOT:''}</b><span class="arp">${icon('lig'+ligDe(f.pts))}${f.pts} <em class="g">+${f.plus}</em> <em class="r">−${f.moins}</em></span></div>${arMini(f.team,1)}<button class="btn r" data-a="arva" data-v="${i}">Défier</button></div>`}
SHEETS.duel=()=>{
  const d=AR.d,a=arMoi(),v=UI.arv||0,g=pvpRegle(),tabs=`<div class="tabs">${['Combats','Défense','Classement','Ligues'].map((t,i)=>`<button data-a="arv" data-v="${i}" class="${v===i?'on':''} ${i===1&&AR.neufs?'dot':''}">${t}</button>`).join('')}</div>`;
  const pts=d?d.pts:0,i=ligDe(pts),nx=PLIG[i+1],lo=PLIG[i][1];
  const tete=`<div class="hero arh" style="--lc:${PLIG[i][2]}">${ligPic(pts)}<div><b class="o">Ligue ${ligNom(pts)}</b><span class="pb"><i style="width:${nx?(pts-lo)/(nx[1]-lo)*100:100}%"></i><em>${nx?`${pts} / ${nx[1]}`:`${pts} points`}</em></span><small>${d?`${d.rank?`Place ${d.rank} · `:''}Fin du mois dans ${jusque(d.end)}`:'Gagne des points pour monter'}</small></div></div>`;
  const regle=`<div class="row arr">${icon('sablier')}<div><b>${g.n}</b>${g.x} Change lundi.</div></div>`;
  const ecole=`<h3>Entraînement</h3><p>Sans points et sans limite, pour essayer tes équipes.</p><div class="grid are">${ecolePrete().map((e,n)=>`<button class="card ${n<=a.ec?'':'off'}" data-a="arecole" data-v="${n}">${pandaPic(e.s,72)}<span>${e.n}</span><small>${n<a.ec?'Battu ✓':n===a.ec?'À battre':'Bats le précédent'}</small></button>`).join('')}</div>`;
  let h='';
  if(v===0){
    h=tete+regle+(pseudoManque()||!arPret()&&NET.state!=='ok'?`<div class="row"><div><b>Combats classés</b>Choisis un pseudo pour affronter les autres joueurs et gagner des points.</div><button class="btn g" data-a="join">Choisir</button></div>`:
     !d?`<p>${AR.err?'Connexion impossible, réessaie plus tard':'Connexion…'}</p>`:
     `<h3 class="artt"><span>Choisis ton adversaire</span><em>${d.left} / ${PVP.jour} aujourd'hui</em></h3>${d.foes.length?d.foes.map(arLigne).join(''):'<p>Pas d\'adversaire pour l\'instant.</p>'}${d.left?'':'<p>Tes combats du jour sont faits. Il te reste les revanches et l\'entraînement.</p>'}`)+ecole;
  }else if(v===1){
    const t=arEquipe(1);h=`<div class="row ardef">${arMini(t.team)}<div><b>Ta défense</b>Elle combat toute seule quand on t'attaque. Une défense gagnée rapporte 8 points.</div><div class="two"><span class="arpo">${icon('pv'+t.pow)}</span><button class="btn g" data-a="ardef">Changer</button></div></div>
     <h3>Derniers combats</h3>${d&&d.log.length?d.log.map((l,n)=>`<div class="row arlog ${l.win?'done':'foe'}"><div><b class="arn"><span>${l.moi?'Contre':''}</span><span data-t="${encodeURIComponent(l.name)}"></span>${l.bot?BOT:''}</b>${l.moi?l.win?'Ton attaque a gagné':'Ton attaque a perdu':l.win?'Ta défense a gagné':'Ta défense a perdu'} · ${arIlya(l.at)}</div><em class="${l.d<0?'r':'g'}">${l.d<0?'−'+-l.d:'+'+l.d}</em>${l.rev?`<button class="btn r" data-a="arrev" data-v="${n}">Revanche</button>`:''}</div>`).join(''):'<p>Aucun combat pour l\'instant.</p>'}`;
  }else if(v===2){
    const q=AR.top;let last=0;h=!arPret()?'<p>Choisis un pseudo pour entrer au classement.</p>':!q?'<p>Connexion…</p>':q.l.map((r,n)=>{const gap=r.rk>last+1?'<div class="gap">···</div>':'';last=r.rk;return `${gap}<div class="row rk ${r.me?'done':''} p${r.rk-1}" data-a="prof" data-v="${r.pid}"><i>${r.rk}</i><span class="lead">${pandaPic(SKIN[r.skin]?r.skin:'classique',92)}</span><div><b class="arn"><span data-t="${encodeURIComponent(r.name)}"></span>${r.bot?BOT:''}</b>Ligue ${ligNom(r.pts)}</div>${ligPic(r.pts,'pt')}<span class="rw">${r.pts}</span></div>`}).join('')+'<p>Tes combats te rendent visible ici, sous ton pseudo.</p>';
  }else{
    h=`<div class="stat">À la fin du mois, ta ligue te donne du jade. La première fois que tu y entres, tu reçois aussi son cadeau.</div>${PLIG.map((L,n)=>`<div class="row arlg ${d&&n===i?'done':''}">${ligPic(L[1])}<div><b>${L[0]}</b>${n?`Dès ${L[1]} points`:'Le début de la route'}${L[3]?`<span class="arc1">${a.lg>=n?'<em class="g">Cadeau reçu</em>':'<small>Cadeau :</small>'+arCadTxt(L[3])}</span>`:''}</div><span class="armo"><small>Fin du mois</small><span class="price">${icon('jade')}${L[4]}</span></span></div>`).join('')}
     <p>Victoire : ${ARGAIN[0]} jades. Défaite : ${ARGAIN[1]} jades. Perdre ne te retire jamais rien d'autre que des points.</p>`;
  }
  return ['L\'Arène',tabs+`<div class="body arcorps">${h}</div>`];
};
const ARGAIN=[10,3];
const arIlya=t=>{const m=Math.max(1,Math.round((Date.now()-new Date(t))/6e4));return m<60?`il y a ${m} min`:m<1440?`il y a ${Math.floor(m/60)} h`:`il y a ${Math.floor(m/1440)} j`};

// ── Préparation et combat ──
function arFerme(){closeSheet();showGroup(null)}
const arRange=(d)=>{const a=arMoi(),m=G.ar.moi;if(d){a.dt=m.team.map(({a,c,r})=>({a,c,r}));a.dp=m.pow}else{a.t=m.team.map(({a,c,r})=>({a,c,r}));a.p=m.pow}save()};
function arRetour(v=UI.arv||0){if(G.ar)startStage();UI.arv=v;openSheet('duel');arLoad();hud(true)}
// o : {foe:{name,bot,pts,team,plus,moins}, lance(moi) → combat}
function arPrepare(o){
  arFerme();const moi=o.moi||arEquipe(o.def);pvpPrepa({...o,regle:o.def?null:o.regle===undefined?pvpRegle():o.regle,moi});hud(true);
}
const arPasPret=()=>{sfx('no');toast('Connexion impossible, réessaie plus tard')};
function arDefi(f,rev){
  arPrepare({foe:f,enjeu:1,lance:async moi=>{
    let r;try{if(!await push())await syncSave();r=await rpc('arena_go',{p_foe:f.pid,p_team:arSkins(moi.team),p_pow:moi.pow,p_rev:rev||null})}catch(e){return arPasPret()}
    if(!r||r.no){sfx('no');toast(ARNON[r&&r.no]||'Ce joueur n\'est plus là');return}
    AR.d=null;box.set('arfin',{p_id:r.id,p_win:false,p_left:0,p_t:5});
    arCombat({foe:{...f,...r.foe},moi,ia:r.foe.ia,rang:r});
  }});
}
const ARNON={jour:'Tes combats du jour sont faits',fiche:'Choisis d\'abord un pseudo',equipe:'Cette équipe n\'est pas permise',deja:'Cette revanche est déjà faite',attente:'Attends un instant avant le prochain combat',autre:'Cet adversaire n\'est plus disponible'};
function arCombat(o){box.set('arjeu',1);pvpCombat({regle:pvpRegle(),...o});hud(true)}
function arEcole(n){
  const e=ecolePrete()[n];arPrepare({foe:{name:tr(e.n),ecole:1,skin:e.s,team:e.team,pow:e.pow},ecole:n,lance:moi=>arCombat({foe:{name:tr(e.n),ecole:1,skin:e.s,team:e.team,pow:e.pow},moi,ia:e.ia,ecole:n})});
}
// Entre amis : mêmes règles, sans points ni limite
async function arAmi(p){
  let r;try{r=await rpc('arena_spar',{p_id:p.pid})}catch(e){return arPasPret()}if(!r||r.no){sfx('no');toast('Ce joueur n\'a pas encore ouvert l\'Arène');return}
  const f={name:p.name,pid:p.pid,skin:r.skin,bot:p.bot,team:r.team,pow:r.pow},ca=l=>l.map((x,i)=>i===r.h[0]||i===r.h[1]?{c:x.c,r:x.r}:x);
  arPrepare({foe:{...f,team:ca(f.team)},ami:1,lance:moi=>arCombat({foe:f,moi,ia:.65,ami:p})});
}
Object.assign(ACT,{
 arv(v){sfx('ui');UI.arv=+v;if(+v===1)arVu();if(+v===2){AR.top=null;if(arPret())rpc('arena_top').then(r=>{AR.top=r;if(UI.sheet==='duel')drawSheet()}).catch(oops)}drawSheet();$('#sheet .body').scrollTop=0},
 arva(i){const f=AR.d&&AR.d.foes[i];if(!f)return;if(!AR.d.left){sfx('no');toast(ARNON.jour);return}arDefi(f)},
 arrev(i){const l=AR.d.log[i];arDefi({...l.foe},l.id)},
 ardef(){arPrepare({def:1})},
 arecole(n){n=+n;if(n>arMoi().ec){sfx('no');toast('Bats d\'abord le maître précédent');return}arEcole(n)},
 jodefi(){arAmi(UI.jo)}
});

// ── Bandeau du haut et panneau du bas ──
const ecranAr=()=>G.mode==='pvp'&&!!G.ar;
function pvpHud(){
  const h=$('#hud'),a=G.ar,on=ecranAr();cls(h,'pvp',on);if(!on)return;const e=$('#pvp'),b=$('#pvpb');if(!a.neuf)return;a.neuf=false;
  const nom=f=>`<b data-t="${encodeURIComponent(f.name)}"></b>`,pose=x=>x.querySelectorAll('[data-t]').forEach(q=>{q.textContent=f2(q)}),f2=q=>decodeURIComponent(q.dataset.t);
  if(a.ph==='prepa'){
    const T=a.moi.team,p=pvpPrix(T),f=a.foe,g=a.regle,ok=T.length===4;
    e.innerHTML=trHTML(`<div class="pvt">${a.def?'<b>Ta défense</b><small>Elle combat seule quand on t\'attaque</small>':`<div class="pvf"><span class="arq">${pandaPic(SKIN[f.skin]?f.skin:'classique',88)}</span><div>${nom(f)}${f.bot?BOT:''}${a.enjeu?`<small>${icon('lig'+ligDe(f.pts))}${f.pts} <em class="g">+${f.plus}</em> <em class="r">−${f.moins}</em></small>`:`<small>${a.ami?'Duel amical, sans points':'Entraînement, sans points'}</small>`}</div></div>`}${g?`<small class="pvr">${icon('sablier')}<span>${g.x}</span></small>`:''}</div>`);
    const q=a.vu&&PARM[a.vu],tip=a.vuP?`<b>${PPOW[a.vuP].n}</b> ${PPOW[a.vuP].x}`:q?`<b>${q.n}</b> ${q.x}`:a.sel>=0?'':'Touche une arme pour l\'ajouter. Glisse un panda pour le déplacer.';
    b.innerHTML=trHTML(`<div class="pvp1"><div class="pvbud ${p>PVP.pts?'trop':''}"><small>Points</small><span>${Array.from({length:PVP.pts},(_,i)=>`<i class="${i<p?'on':''}"></i>`).join('')}</span><b>${p}/${PVP.pts}</b></div>${Object.keys(PPOW).map(k=>`<button class="pvpo ${a.moi.pow===k?'sel':''} ${pvpOuvre(k)?'':'off'}" data-pp="${k}" aria-label="${PPOW[k].n}">${icon('pv'+k)}${pvpOuvre(k)?'':icon('cadenas')}</button>`).join('')}</div>
     <div class="pvar">${Object.keys(PARM).map(k=>{const P=PARM[k],o=pvpOuvre(k),n=T.filter(f=>f.a===k).length;return `<button class="pva ${o?'':'off'} ${a.sel>=0&&T[a.sel]&&T[a.sel].a===k?'sel':''}" data-pa="${k}" aria-label="${P.n}">${weaponPic(P.w,100)}<i>${P.c}</i>${o?n?`<u>${n>1?'×2':'✓'}</u>`:'':`<em>${stageName(P.from)}</em>`}</button>`}).join('')}</div>
     <p class="pvtip ${a.vu||a.vuP?'dit':''}">${tip}</p>
     <div class="pvgo"><button class="btn" data-po="non">Retour</button>${a.sel>=0?'<button class="btn r" data-po="ote">Retirer</button>':''}<button class="btn ${ok?'g':'no'} play" data-po="oui">${a.def?'Enregistrer':'Combat !'}</button></div>`);
    b.querySelectorAll('[data-pa]').forEach(x=>toucheVif(x,()=>{const r=pvpMet(x.dataset.pa);a.vu=x.dataset.pa;a.vuP=null;a.neuf=true;if(r){sfx('no');toast(r)}else{sfx('merge');a.sel=-1}}));
    b.querySelectorAll('[data-pp]').forEach(x=>toucheVif(x,()=>{const k=x.dataset.pp;a.vuP=k;a.neuf=true;if(!pvpOuvre(k)){sfx('no');toast(`S'ouvre à l'étape ${stageName(PPOW[k].from)}`);return}a.moi.pow=k;sfx('ui')}));
    b.querySelectorAll('[data-po]').forEach(x=>toucheVif(x,()=>{const k=x.dataset.po;
      if(k==='ote'){pvpOte();sfx('ui');return}
      if(k==='non'){sfx('ui');if(a.moi.team.length===4)arRange(a.def);arRetour();return}
      if(!ok){sfx('no');toast('Il te faut 4 pandas');return}if(a.lanceT)return;
      arRange(a.def);if(a.def){sfx('win');toast('Défense enregistrée');if(arPret())push().then(()=>rpc('arena_def',{p_team:arSkins(a.moi.team),p_pow:a.moi.pow})).then(r=>{if(r&&r.no)toast(ARNON[r.no])}).catch(arPasPret);arRetour(1);return}
      a.lanceT=true;sfx('ui');Promise.resolve(a.lance(a.moi)).finally(()=>{a.lanceT=false});
    }));
  }else{
    const f=a.foe,P=a.moi.pow;
    e.innerHTML=trHTML(`<div class="pvs"><div class="pvm">${nom(a.moiNom||{name:myRow()?myRow().name:tr('Toi')})}<span class="pvv"><i></i></span></div><div class="pvc o"></div><div class="pvm foe">${nom(f)}<span class="pvv"><i></i></span></div></div>
      <div class="pve">${icon('pv'+f.pow)}<span><i></i></span></div><div class="pvch o"></div>`);
    b.innerHTML=trHTML(`<button class="pvfuite btn">Abandonner</button><button class="pvbig" aria-label="${PPOW[P].n}"><svg viewBox="-60 -60 120 120" class="rond" aria-hidden="true"><circle r="52"/><circle r="52" class="j" pathLength="100" stroke-dasharray="0 100"/></svg>${icon('pv'+P)}</button><span class="pvn o"></span>`);
    a.q={v:e.querySelectorAll('.pvv i'),c:e.querySelector('.pvc'),e:e.querySelector('.pve i'),ch:e.querySelector('.pvch'),j:b.querySelector('.j'),big:b.querySelector('.pvbig'),n:b.querySelector('.pvn')};
    toucheVif(b.querySelector('.pvbig'),()=>{if(pvpLance(a.B,0))a.q.big.animate([{transform:'scale(.86)'},{transform:'none'}],180);else sfx('no')});
    toucheVif(b.querySelector('.pvfuite'),()=>{if(a.B.over)return;sfx('ui');modal('<h2>Abandonner ?</h2><p>Le combat sera perdu.</p>',[['Abandonner','r',()=>{if(!a.B.over){for(const x of a.B.u)if(x.m===0)x.hp=0;a.B.over={win:false,nul:false,t:a.B.t,sc:[0,a.B.sc[1]],temps:false}}}],['Continuer','g']])});
  }
  pose(e);pose(b);
}
// Un bouton de combat répond dès que le doigt se pose
function toucheVif(el,f){let d=false;el.addEventListener('pointerdown',e=>{if(e.button)return;e.stopPropagation();d=true;audioOn();f();hudT=0});el.addEventListener('click',()=>{if(d)d=false;else{audioOn();f()}})}
function pvpVif(){
  const a=G.ar,q=a&&a.q,B=a&&a.B;if(!q||a.ph!=='combat')return;
  for(const m of [0,1]){const v=G.pandas.filter(p=>p.foe===m).reduce((s,p)=>s+p.hp/p.max,0)/4;q.v[m].style.transform=`scaleX(${v.toFixed(3)})`}
  const r=Math.max(0,Math.ceil(B.g.temps-B.t)),c=B.c[0],e=B.c[1],s=String(r);set(q.c,s);cls(q.c,'vite',B.t>=B.g.fin);
  q.e.style.transform=`scaleX(${e.ch?1:e.j.toFixed(3)})`;q.j.setAttribute('stroke-dasharray',`${((c.ch?1:c.j)*100).toFixed(1)} 100`);cls(q.big,'pret',c.j>=1&&!B.over);
  set(q.n,c.ch?'':c.bouc>0?'Protégés !':c.j>=1?`${PPOW[c.pow].n} : touche !`:PPOW[c.pow].n);
  const t=e.ch?{bombe:'Il prépare sa bombe !',gel:'Il prépare son gel !',soin:'Il prépare son thé !',bouclier:'Bouclier !'}[e.ch.k]:B.t>=B.g.fin&&B.t<B.g.fin+2?'Dégâts augmentés !':'';set(q.ch,t);cls(q.ch,'on',!!t);cls(q.ch,'mal',!!e.ch&&(e.ch.k==='bombe'||e.ch.k==='gel'));
}

// ── Résultat ──
async function pvpOver(o){
  const a=o.a,B=a.B,moi=B.u.filter(x=>x.m===0),max=Math.max(1,...moi.map(x=>x.dmg)),tot=moi.reduce((s,x)=>s+x.dmg,0);
  const det=`<div class="pvres">${moi.map(x=>`<div class="${x.hp>0?'':'ko'}"><span class="arq">${pandaPic(SKIN[x.s]?x.s:'classique',84)}</span>${weaponPic(PARM[x.a].w,80)}<span class="pb"><i style="width:${x.dmg/max*100}%"></i></span><small>${tot?Math.round(x.dmg/tot*100):0}\u00a0%</small></div>`).join('')}</div><small>Part des dégâts de chacun</small>`;
  const t=o.nul?'Égalité !':o.win?o.sc[0]>.6?'Victoire éclatante !':'Victoire !':o.temps?'Temps écoulé':'Défaite',sub=o.temps&&!o.nul?`<p>Vie restante : ${Math.round(o.sc[0]*100)}\u00a0% contre ${Math.round(o.sc[1]*100)}\u00a0%</p>`:'',
   encore=f=>()=>{const m=a.moi;arPrepare({...f,moi:{pow:m.pow,team:m.team.map(({a,c,r})=>({a,c,r}))}})};
  // Revoir ce même adversaire à l'entraînement, équipe découverte : perdre apprend quelque chose
  const meme=['S\'entraîner contre lui','',encore({foe:{...a.foe,enjeu:0},lance:moi=>arCombat({foe:a.foe,moi,ia:a.ia,re:1})})],conseil=o.win?'':`<p class="arco">${pvpConseil(a)}</p>`;
  if(!a.rang){
    if(a.ecole!==undefined&&o.win&&arMoi().ec===a.ecole){arMoi().ec=a.ecole+1;S.jade+=20;noteJade('arene');save();o.pr=20}
    const n=a.ecole!==undefined&&o.win&&PECOLE[a.ecole+1]?[['Maître suivant','g',()=>arEcole(a.ecole+1)]]:[['Rejouer','r',a.ecole!==undefined?()=>arEcole(a.ecole):a.ami?()=>arAmi(a.ami):meme[2]]];
    modal(`<h2>${t}</h2>${sub}${o.pr?`<div class="big">${icon('jade')}+${o.pr}</div>`:''}${det}${conseil}`,[...n,['L\'Arène','',()=>arRetour(0)]]);return;
  }
  const p={p_id:a.rang.id,p_win:!!o.win,p_left:Math.round(o.sc[0]*100),p_t:Math.round(o.t*10)/10};box.set('arfin',p);let r=null;try{r=await rpc('arena_end',p);box.set('arfin',null)}catch(e){}
  const j=ARGAIN[o.win?0:1];S.jade+=j;noteJade('arene');save();
  const i=r?ligDe(r.pts):0,nx=PLIG[i+1],lo=PLIG[i][1],pc=x=>nx?clamp((x-lo)/(nx[1]-lo),0,1)*100:100;
  modal(`<h2>${t}</h2>${sub}${r?`<div class="arpt">${ligPic(r.pts)}<div><b class="${r.d<0?'r':'g'}">${r.d<0?'−'+-r.d:'+'+r.d} points</b><span class="pb"><i style="width:${pc(r.pts-r.d)}%" data-va="${pc(r.pts)}"></i><em>${r.pts}${nx?' / '+nx[1]:''}</em></span><small>Ligue ${ligNom(r.pts)}</small></div><span class="price">${icon('jade')}+${j}</span></div>`:'<p>Résultat envoyé dès que la connexion revient.</p>'}${det}${conseil}`,[['Continuer','g',()=>arRetour(0)],...(o.win?[]:[meme])]);
  setTimeout(()=>document.querySelectorAll('[data-va]').forEach(e=>{e.style.width=e.dataset.va+'%'}),350);
}
// Un seul conseil après une défaite, tiré de ce qui s'est vraiment passé
function pvpConseil(a){
  const B=a.B,c=B.c[0],e=a.foe.team,eux=B.u.filter(x=>x.m===1).sort((x,y)=>y.dmg-x.dmg)[0],n=k=>e.filter(f=>f.a===k).length;
  if(c.n===0)return 'Tu n\'as pas lancé ton pouvoir. Touche le gros bouton dès qu\'il brille.';
  if(c.or===0)return 'Attrape le bambou doré : il remplit ton pouvoir d\'un coup.';
  if(c.focT===0)return 'Touche un adversaire : toute ta bande le vise. Commence par le plus faible.';
  if(c.pow!=='bouclier'&&B.c[1].pow==='bombe')return 'Il lance une bombe : essaie le Bouclier, à poser quand elle arrive.';
  if(eux.a==='patate'||eux.a==='dragon')return 'Ses explosions touchent les voisins : écarte tes pandas.';
  if(eux.a==='baguettes')return 'Son arbalète traverse : ne mets pas deux pandas dans la même colonne.';
  if(eux.a==='fusee')return 'Ses fusées visent derrière : mets-y tes pandas les plus solides.';
  if(eux.a==='jaderay')return 'Son rayon chauffe avec le temps : vise-le en premier.';
  return n('riz')>1?'Ses lance-riz sont solides devant : passe derrière avec les fusées ou l\'arbalète.':'Change une arme ou une place, puis réessaie.';
}
// Relu de temps en temps, pour annoncer les attaques reçues
function arVeille(){if(!SAI.on&&isOpen('duel')&&arPret()&&G.mode==='stage'&&!document.hidden&&Date.now()-AR.at>(AR.d?600000:45000))arLoad();marque('duel',false,AR.d?AR.neufs||0:0);if(AR.neufs){cls($('#b-duel'),'dot',true)}}
Object.assign(EN,{'L\'Arène':'The Arena','Arène':'Arena','Affronte les autres joueurs':'Face other players','Ta bande contre celle d\'un autre joueur. Force égale pour tous : c\'est la tactique qui gagne. Monte de Bambou à Dragon !':'Your squad against another player\'s. Equal strength for everyone: tactics win. Climb from Bamboo to Dragon!',
 'Combats':'Fights','Défense':'Defense','Classement':'Ranking','Ligues':'Leagues','Ligue':'League','Bambou':'Bamboo','Grue':'Crane','Tigre':'Tiger','Lion':'Lion','Phénix':'Phoenix','Dragon':'Dragon',
 ...Object.fromEntries([['Bambou','Bamboo'],['Grue','Crane'],['Tigre','Tiger'],['Lion','Lion'],['Phénix','Phoenix'],['Dragon','Dragon']].flatMap(([f,e])=>['',' I',' II',' III'].map(n=>[`Ligue ${f}${n}`,`${e} league${n}`]))),
 'Gagne des points pour monter':'Earn points to climb','Fin du mois dans #:#':'Month ends in #:#','Fin du mois dans # h #':'Month ends in # h #','Fin du mois dans # jours':'Month ends in # days','Place #':'Rank #','# points':'# points','# / #':'# / #',
 'Semaine du souffle':'Breath week','Les pouvoirs se chargent plus vite.':'Powers charge faster.','Semaine à découvert':'No cover week','Devant ne protège plus derrière.':'The front no longer protects the back.','Semaine des bambous dorés':'Golden bamboo week','Deux fois plus de bambous dorés à attraper.':'Twice as many golden bamboos to grab.','Semaine des costauds':'Tough week','Tous les pandas ont plus de vie.':'All pandas have more health.','Semaine du sprint':'Sprint week','Les dégâts montent dès la #e seconde.':'Damage rises from second #.','Change lundi.':'Changes on Monday.',
 ...Object.fromEntries([['Les pouvoirs se chargent plus vite.','Powers charge faster.'],['Devant ne protège plus derrière.','The front no longer protects the back.'],['Deux fois plus de bambous dorés à attraper.','Twice as many golden bamboos to grab.'],['Tous les pandas ont plus de vie.','All pandas have more health.'],['Les dégâts montent dès la #e seconde.','Damage rises from second #.']].map(([f,e])=>[f+' Change lundi.',e+' Changes on Monday.'])),
 'Combats classés':'Ranked fights','Choisis un pseudo pour affronter les autres joueurs et gagner des points.':'Pick a nickname to face other players and earn points.','Choisir':'Choose','Choisis ton adversaire':'Choose your opponent','# / # aujourd\'hui':'# / # today','Défier':'Challenge','Pas d\'adversaire pour l\'instant.':'No opponent right now.','Tes combats du jour sont faits. Il te reste les revanches et l\'entraînement.':'Today\'s fights are done. Rematches and training are still open.',
 'Entraînement':'Training','Sans points et sans limite, pour essayer tes équipes.':'No points, no limit: try out your teams.','Battu ✓':'Beaten ✓','À battre':'To beat','Bats le précédent':'Beat the previous one','Bats d\'abord le maître précédent':'Beat the previous master first','Petit Mochi':'Little Mochi','Tante Litchi':'Aunt Lychee','Vieux Tambour':'Old Drum','Dame Jade':'Lady Jade','Capitaine Mèche':'Captain Fuse','L\'Ancien':'The Elder',
 'Ta défense':'Your defense','Elle combat toute seule quand on t\'attaque. Une défense gagnée rapporte # points.':'It fights on its own when you are attacked. A won defense earns # points.','Elle combat seule quand on t\'attaque':'It fights on its own when you are attacked','Changer':'Change','Derniers combats':'Latest fights','Aucun combat pour l\'instant.':'No fights yet.','Contre':'Against','Ton attaque a gagné':'Your attack won','Ton attaque a perdu':'Your attack lost','Ta défense a gagné':'Your defense won','Ta défense a perdu':'Your defense lost','il y a # min':'# min ago','il y a # h':'# h ago','il y a # j':'# d ago','Revanche':'Rematch',
 'Choisis un pseudo pour entrer au classement.':'Pick a nickname to enter the ranking.','Tes combats te rendent visible ici, sous ton pseudo.':'Your fights make you visible here, under your nickname.','À la fin du mois, ta ligue te donne du jade. La première fois que tu y entres, tu reçois aussi son cadeau.':'At the end of the month, your league gives you jade. The first time you enter it, you also get its gift.','Dès # points':'From # points','Le début de la route':'Where the road begins','Cadeau reçu':'Gift received','Cadeau :':'Gift:','Fin du mois':'Month end','Victoire : # jades. Défaite : # jades. Perdre ne te retire jamais rien d\'autre que des points.':'Win: # jade. Loss: # jade. Losing never costs you anything but points.',
 'Cadre « Griffe du tigre »':'Frame “Tiger claw”','Titre « Phénix de l\'Arène »':'Title “Arena phoenix”','Cadre « Écailles du dragon »':'Frame “Dragon scales”','Griffe du tigre':'Tiger claw','Phénix de l\'Arène':'Arena phoenix','Écailles du dragon':'Dragon scales','Nouvelle ligue !':'New league!','Tu ne peux plus redescendre en dessous ce mois-ci.':'You can\'t drop below it this month.','Fin du mois d\'Arène':'End of the Arena month','Un nouveau mois commence : chacun garde la moitié de ses points.':'A new month begins: everyone keeps half of their points.',
 'Duel amical, sans points':'Friendly duel, no points','Entraînement, sans points':'Training, no points','Points':'Points','Touche une arme pour l\'ajouter. Glisse un panda pour le déplacer.':'Tap a weapon to add it. Drag a panda to move it.','Retirer':'Remove','Enregistrer':'Save','Combat !':'Fight!','Il te faut # pandas':'You need # pandas','Défense enregistrée':'Defense saved','Choisis d\'abord le panda à changer':'First pick the panda to change','Deux fois la même arme au maximum':'The same weapon twice at most','Plus assez de points':'Not enough points','Son arme est cachée : devine-la !':'Its weapon is hidden: guess it!','S\'ouvre à l\'étape #-#':'Opens at stage #-#',
 'Petit prix, grosse santé. Empêche sa cible de se soigner.':'Cheap and sturdy. Stops its target from healing.','Le plus solide. Très fort placé devant, faible derrière.':'The toughest. Great in front, weak at the back.','Traverse : touche aussi le panda de la même colonne.':'Pierces: also hits the panda in the same column.','Explose : touche aussi les voisins. Punit les bandes serrées.':'Explodes: also hits neighbours. Punishes tight squads.','Chauffe : plus il reste sur la même cible, plus il fait mal.':'Heats up: the longer on one target, the more it hurts.','Passe au-dessus : vise derrière, sans gêne.':'Flies over: hits the back freely.','Traverse et explose à la fois. Cher, mais redoutable.':'Pierces and explodes at once. Costly but fearsome.',
 'Bouclier':'Shield','Thé chaud':'Hot tea','Bombe':'Bomb','Gel':'Freeze','# secondes presque sans dégâts. Lance-le quand l\'autre prépare son coup.':'# seconds with almost no damage. Use it when the other side is preparing.','Rend un tiers de leur vie à tes pandas debout.':'Restores a third of your standing pandas\' health.','Frappe toute la bande adverse. On la voit venir.':'Hits the whole enemy squad. Everyone sees it coming.','Fige la bande adverse et arrête le pouvoir qu\'elle prépare.':'Freezes the enemy squad and stops the power it is preparing.',
 'À l\'attaque !':'Attack!','Touche un adversaire pour le viser':'Tap an opponent to target it','Abandonner':'Give up','Abandonner ?':'Give up?','Le combat sera perdu.':'The fight will be lost.','Toi':'You','Protégés !':'Protected!','Bouclier : touche !':'Shield: tap!','Thé chaud : touche !':'Hot tea: tap!','Bombe : touche !':'Bomb: tap!','Gel : touche !':'Freeze: tap!','Il prépare sa bombe !':'Bomb incoming!','Il prépare son gel !':'Freeze incoming!','Il prépare son thé !':'It is brewing tea!','Bouclier !':'Shield!','Dégâts augmentés !':'Damage up!','Soin bloqué !':'Healing blocked!','Il a pris le bambou !':'It took the bamboo!','Pouvoir +# % !':'Power +#%!','Pouvoir arrêté !':'Power stopped!','Bloqué !':'Blocked!','Bien paré !':'Well parried!',
 'Égalité !':'Draw!','Victoire éclatante !':'Flawless win!','Victoire !':'Victory!','Temps écoulé':'Time\'s up','Défaite':'Defeat','Vie restante : # % contre # %':'Health left: #% against #%','Part des dégâts de chacun':'Share of damage dealt','Maître suivant':'Next master','Rejouer':'Play again','S\'entraîner contre lui':'Train against this team','+# points':'+# points','−# points':'−# points','Résultat envoyé dès que la connexion revient.':'The result will be sent once you are back online.',
 'Tes combats du jour sont faits':'Today\'s fights are done','Cette équipe n\'est pas permise':'This team isn\'t allowed','Cette revanche est déjà faite':'You already took this rematch','Attends un instant avant le prochain combat':'Wait a moment before the next fight','Cet adversaire n\'est plus disponible':'This opponent is no longer available','Ce joueur n\'a pas encore ouvert l\'Arène':'This player hasn\'t opened the Arena yet','Défier à l\'Arène':'Challenge in the Arena','t\'a attaqué : ta défense a gagné !':'attacked you: your defense won!','t\'a attaqué et a gagné':'attacked you and won','# attaques : ta défense en a gagné #':'# attacks: your defense won #',
 'Tu n\'as pas lancé ton pouvoir. Touche le gros bouton dès qu\'il brille.':'You never used your power. Tap the big button as soon as it glows.','Attrape le bambou doré : il remplit ton pouvoir d\'un coup.':'Grab the golden bamboo: it fills your power at once.','Touche un adversaire : toute ta bande le vise. Commence par le plus faible.':'Tap an opponent: your whole squad targets it. Start with the weakest.','Il lance une bombe : essaie le Bouclier, à poser quand elle arrive.':'They use a bomb: try the Shield, just as it arrives.','Ses explosions touchent les voisins : écarte tes pandas.':'Their blasts hit neighbours: spread your pandas out.','Son arbalète traverse : ne mets pas deux pandas dans la même colonne.':'Their crossbow pierces: don\'t put two pandas in one column.','Ses fusées visent derrière : mets-y tes pandas les plus solides.':'Their rockets hit the back: put your toughest pandas there.','Son rayon chauffe avec le temps : vise-le en premier.':'Their beam heats up over time: target it first.','Ses lance-riz sont solides devant : passe derrière avec les fusées ou l\'arbalète.':'Their rice launchers are tough in front: reach the back with rockets or the crossbow.','Change une arme ou une place, puis réessaie.':'Change a weapon or a spot, then try again.',
 'Clairière suivante':'Next clearing','Arbalète':'Crossbow','Rayon':'Beam','Fusées':'Rockets','Lance-riz':'Rice launcher','Sarbacane':'Blowpipe','Lance-patate':'Potato launcher','Pouvoir':'Power','Changer de partie':'Switch game'});
