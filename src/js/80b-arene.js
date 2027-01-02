// Le Duel de châteaux à l'écran : l'accueil, la bande, le duel, le résultat, le classement, les ligues. Règles dans 47b, scène dans 47c, dessin dans 56.
// Demandes d'Alan, 1er janvier 2027 : des duels courts, équilibrés, intenses, des rangs, et des tickets d'entrée. Partie normale seulement.
const AR={d:null,at:0,busy:false,err:false,top:null,vu:{}};
const nomJ=(n,c='b')=>`<${c} data-t="${encodeURIComponent(n)}"></${c}>`;
// Ma bande reste dans la partie : d, quatre armes ; p, le pouvoir ; pas, marches de ligue déjà payées ; bo, tickets gagnés ailleurs aujourd'hui
const arMoi=()=>{const m=mainS();if(!m.ar||!m.ar.d)m.ar={d:['sarbacane','riz','baguettes','patate'],p:'bouclier',lg:0,pas:0,mo:'',vu:0,ec:0,bo:{},st:null,w:{j:'',n:0,c:0}};return m.ar};
// Chaque arme a son panda : les skins portés d'abord, puis d'autres que le joueur possède, pour les reconnaître d'un coup d'œil
// Celui qui n'en a pas quatre en reçoit en prêt, le temps du duel : quatre armes, quatre pandas différents
const PRETS=['classique','ninja','pirate','dragon','chef','viking','celeste'],arDivers=l=>{const o=[];for(let i=0;i<4;i++){const k=l[i];o.push(k&&SKIN[k]&&PATE['p_'+k]&&!o.includes(k)?k:PRETS.find(x=>SKIN[x]&&PATE['p_'+x]&&!o.includes(x)&&!l.includes(x)))}return o};
const arSkins=()=>arDivers([...new Set([...S.wear.slice(0,4).filter(Boolean),...S.skins])].filter(k=>SKIN[k]&&PATE['p_'+k]));
const arBande=()=>{const a=arMoi();return {deck:[...a.d],pow:a.p,skins:arSkins(),st:a.st||{am:.5,me:.5,v:.5},lg:AR.d?ligDe(AR.d.pts):Math.max(0,a.lg)}};
// Les maîtres de l'entraînement : des personnages du jeu, sans points ni ticket, même sans connexion
const PECOLE=[
 {n:'Petit Mochi',s:['glouton','classique','boba','pasteque'],ia:.02,lg:0,pow:'soin',deck:['sarbacane','riz','baguettes','patate']},
 {n:'Tante Litchi',s:['chef','sushi','glouton','boba'],ia:.2,lg:1,pow:'bouclier',deck:['riz','baguettes','patate','sarbacane']},
 {n:'Vieux Tambour',s:['lanterne','maitre','kungfu','classique'],ia:.4,lg:2,pow:'bombe',deck:['patate','riz','jaderay','sarbacane']},
 {n:'Dame Jade',s:['celeste','sorcier','gardien','ninja'],ia:.6,lg:3,pow:'gel',deck:['jaderay','baguettes','sarbacane','dragon']},
 {n:'Capitaine Mèche',s:['pirate','viking','astro','cyborg'],ia:.8,lg:4,pow:'bombe',deck:['fusee','patate','baguettes','dragon']},
 {n:'L\'Ancien',s:['dragon','samourai','midas','chevalier'],ia:1,lg:5,pow:'bouclier',deck:['dragon','jaderay','sarbacane','riz']}];
const ecoleDe=n=>{const e=PECOLE[n];return {name:tr(e.n),ecole:1,skin:SKIN[e.s[0]]?e.s[0]:'classique',skins:e.s,deck:e.deck,pow:e.pow,lg:e.lg,st:{am:.55,me:.6,v:.5}}};
const ligPic=(p,c='')=>`<span class="lig ${c}">${icon('lig'+ligDe(p))}</span>`;
const chPic=(n,w=100)=>{const b=PATE['ch_'+n];return b?`<svg viewBox="${b.slice(0,4).join(' ')}" style="width:${w}%;height:auto" aria-hidden="true">${pateImg('ch_'+n)}</svg>`:icon('chasse',90)};
const armePic=(a,w=92)=>weaponPic(chArme(a,3),w);
const arPret=()=>NET.state==='ok'&&!!myRow();
const ARGAIN=[10,3],PASJ=i=>20+5*i,ticket=(s=34)=>icon('ticket',s);
// ── Données en ligne ──
async function arLoad(){
  if(AR.busy||!arPret()||SAI.on)return;AR.busy=true;AR.at=Date.now();
  try{
    const a=box.get('arfin');if(a&&!G.ar&&!box.get('duelgarde')){await rpc('arena_end',a).catch(()=>{});box.set('arfin',null)}
    const b=arMoi().bo;if(b.j===today())for(const k of ['arene','raid','chasse'])if(b[k]===1){const r=await rpc('arena_ticket',{p_src:k}).catch(()=>null);if(r)b[k]=2}
    AR.d=await rpc('arena');AR.err=!AR.d;if(AR.d)arRecu()}catch(e){AR.err=true}
  AR.busy=false;if(UI.sheet==='duel'){drawSheet();arCadeaux()}
}
// Un autre mode réussi donne un ticket, une fois par jour chacun
function arTicket(k){
  if(SAI.on||!isOpen('duel'))return;const a=arMoi(),j=today();if(a.bo.j!==j)a.bo={j};if(a.bo[k])return;a.bo[k]=1;save();toast(`${ticket(30)} +1 ticket de duel`);AR.at=0;
}
// Ce que le serveur annonce : les attaques reçues, la fin du mois, une nouvelle ligue
function arRecu(){
  const a=arMoi(),d=AR.d,n=d.log.filter(l=>!l.moi&&l.id>a.vu);
  if(n.length&&G.mode==='stage'&&UI.sheet!=='duel'){const g=n.filter(l=>l.win).length;toast(n.length>1?`${icon('duel',26)} ${n.length} duels reçus : ton château en a gagné ${g}`:`${icon('duel',26)} ${nomJ(n[0].name,'span')} <span>${g?'t\'a défié : ton château a tenu !':'t\'a défié et a gagné'}</span>`)}
  AR.neufs=n.length;
}
const arVu=()=>{if(AR.d&&AR.d.log.length){arMoi().vu=Math.max(arMoi().vu,...AR.d.log.map(l=>l.id));AR.neufs=0}};
// Les cadeaux se prennent sur l'écran du Duel : chaque marche, chaque ligue, puis la fin du mois
function arCadeaux(){
  const a=arMoi(),d=AR.d;if(!d||UI.sheet!=='duel')return;const i=ligDe(d.best);
  if(d.fin&&a.mo!==d.fin.k){a.mo=d.fin.k;const L=PLIG[ligDe(d.fin.pts)];S.jade+=L[4];noteJade('arene');save();sfx('win');modal(`<h2>Fin du mois de duels</h2><div class="ligb">${ligPic(d.fin.pts)}</div><h3>Ligue ${L[0]}</h3><div class="big">${icon('jade')}+${L[4]}</div><p>Un nouveau mois commence : chacun garde la moitié de ses points.</p>`,[['Merci !','g',()=>sfx('jade')]])}
  const p=Math.min(15,Math.floor(d.best/100));let j=0;while(a.pas<p){a.pas++;if(a.pas%3)j+=PASJ(a.pas)}
  if(j){S.jade+=j;noteJade('arene');save();toast(`${icon('jade',30)} +${j} : marche de ligue atteinte !`);sfx('jade')}
  while(a.lg<i){a.lg++;const L=PLIG[a.lg],c=L[3]||{};if(c.jade){S.jade+=c.jade;noteJade('arene')}if(c.box)giveBox(c.box);if(c.deco)decoPlus(c.deco);save();sfx('win');
    modal(`<h2>Ligue ${L[0]} !</h2><div class="chneuf">${chPic(a.lg,70)}</div><p>Ton château change : voici celui de ta nouvelle ligue.</p>${arCadTxt(c)}<p><small>Tu ne peux plus redescendre en dessous ce mois-ci.</small></p>`,[['Magnifique !','g',()=>sfx('jade')]])}
}
const arCadTxt=c=>`<div class="prices arcad">${c.jade?cur('jade',c.jade):''}${c.box?`<span class="price">${icon('coffre')}1</span>`:''}${c.deco?`<span>${DEC[c.deco].k==='cadre'?'Cadre':'Titre'} « ${DEC[c.deco].n} »</span>`:''}</div>`;
for(const [k,id,n,r,s,c] of [['cadre','ligtigre','Griffe du tigre',1,'',['#ffb85c','#7a3a12']],['titre','ligphenix','Phénix des châteaux',2],['cadre','ligdragon','Écailles du dragon',2,'',['#c9a6ff','#3c2470']]]){const d={k,id,n,r,s,c};DECOS.push(d);DEC[id]=d}

// ── L'accueil ──
const jusque=t=>{const s=Math.max(0,(new Date(t)-Date.now())/1000);return s>172800?`${Math.floor(s/86400)} jours`:clock(s)};
const arVic=()=>{const w=arMoi().w,j=today();if(w.j!==j)Object.assign(w,{j,n:0,c:0});return w};
const arDeck=(d,p)=>`<span class="ardk">${d.map(a=>`<i>${armePic(a,96)}</i>`).join('')}<i class="p">${icon('pv'+p)}</i></span>`;
SHEETS.duel=()=>{
  const d=AR.d,a=arMoi(),v=UI.arv||0,g=pvpRegle(),tabs=`<div class="tabs">${['Duel','Ma bande','Classement','Ligues'].map((t,i)=>`<button data-a="arv" data-v="${i}" class="${v===i?'on':''} ${i===0&&AR.neufs?'dot':''}">${t}</button>`).join('')}</div>`;
  const pts=d?d.pts:0,i=ligDe(pts),nx=PLIG[i+1],pa=Math.min(15,Math.floor(pts/100)),lo=pa*100,hi=Math.min(1500,lo+100),der=!nx;
  let h='';
  if(v===0){
    const w=arVic(),B=a.bo.j===today()?a.bo:{};
    h=`<div class="hero arh" style="--lc:${PLIG[i][2]}"><div class="arch">${chPic(i,100)}</div><div><b class="o">Ligue ${ligNom(pts)}</b><span class="pb"><i style="width:${der?100:(pts-lo)}%"></i><em>${der?`${pts} points`:`${pts} / ${hi}`}</em></span><small>${d?`${d.rank?`Place ${d.rank} · `:''}${d.sr>1?`Série de ${d.sr} · `:''}Fin du mois dans ${jusque(d.end)}`:'Gagne des duels pour monter'}</small></div></div>`;
    if(!a.ap)h+=`<button class="btn r arjouer" data-a="arecole" data-v="0"><b>Premier duel</b></button><p class="c">Apprends en jouant, contre Petit Mochi. Sans ticket.</p>`;
    else h+=pseudoManque()||!arPret()&&NET.state!=='ok'?`<div class="row"><div><b>Duels classés</b>Choisis un pseudo pour affronter les autres joueurs et gagner des points.</div><button class="btn g" data-a="join">Choisir</button></div>`:
     !d?`<p>${AR.err?'Connexion impossible, réessaie plus tard':'Connexion…'}</p>`:
     `<button class="btn ${d.tk>0?'r':'no'} arjouer" data-a="arjoue"><b>Duel !</b><span>${ticket(44)}1</span></button>
      <div class="artk"><span class="tks">${Array.from({length:Math.max(5,d.tk)},(_,n)=>`<i class="${n<d.tk?'on':''}">${ticket(40)}</i>`).join('')}</span><small>${d.tk<5?`Prochain ticket dans ${jusque(d.tn)}`:'Tickets au complet'}</small></div>
      <div class="row arj ${w.c?'done':''}">${icon('coffre')}<div><b>3 victoires aujourd'hui</b><span class="pb"><i style="width:${Math.min(3,w.n)/3*100}%"></i><em>${Math.min(3,w.n)} / 3</em></span></div>${w.c?'<span class="price">✓</span>':`<span class="price">${icon('jade')}40</span>`}</div>
      <div class="argt"><small>Un ticket de plus chaque jour pour</small>${[['arene','Clairière'],['raid','Raid'],['chasse','Chasse']].map(([k,n])=>`<span class="${B[k]?'on':''}">${icon(k)}${n}${B[k]?' ✓':''}</span>`).join('')}</div>`;
    h+=`<div class="row arr">${icon('sablier')}<div><b>${g.n}</b>${g.x} Change lundi.</div></div>`;
    if(d&&d.log.length)h+=`<h3>Derniers duels</h3>${d.log.slice(0,8).map((l,n)=>`<div class="row arlog ${l.win?'done':'foe'}"><div><b class="arn"><span>${l.moi?'Contre':''}</span><span data-t="${encodeURIComponent(l.name)}"></span>${l.bot?BOT:''}</b>${l.moi?l.win?'Tu as gagné':'Tu as perdu':l.win?'Ton château a tenu':'Ton château est tombé'} · ${arIlya(l.at)}</div>${l.d||l.moi?`<em class="${l.d<0?'r':'g'}">${l.d<0?'−'+-l.d:'+'+l.d}</em>`:''}${l.rev?`<button class="btn r" data-a="arrev" data-v="${n}">Revanche</button>`:''}</div>`).join('')}`;
    h+=`<div class="ardx"><button class="btn g" data-a="aramis">${icon('duel')}<span>Défier un ami</span></button><button class="btn" data-a="artuto">${icon('etoile')}<span>Comment jouer</span></button></div>`;
    h+=`<h3>Entraînement</h3><p>Sans points ni ticket, autant que tu veux.</p><div class="grid are">${PECOLE.map((e,n)=>`<button class="card ${n<=a.ec?'':'off'}" data-a="arecole" data-v="${n}">${pandaPic(SKIN[e.s[0]]?e.s[0]:'classique',72)}<span>${e.n}</span><small>${n<a.ec?'Battu ✓':n===a.ec?'À battre':'Bats le précédent'}</small></button>`).join('')}</div>`;
  }else if(v===4){
    const A=mates(),vu=new Set(A.map(r=>r.code)),g=(GU&&GU.guild?GU.guild.members:[]).filter(m=>!m.me&&!vu.has(m.code)),ligne=(r,k,i)=>`<div class="row"><span class="lead">${pandaPic(r.lead&&SKIN[r.lead.skin]?r.lead.skin:'classique',92)}</span><div><b class="arn"><span data-t="${encodeURIComponent(r.name)}"></span>${r.bot?BOT:r.on?'<em class="live">En ligne</em>':''}</b></div>${r.bot?`<button class="btn" data-a="ardef" data-v="${k}${i}">Sa bande</button>`:`<button class="btn ${r.on?'g':''}" data-a="arinv" data-v="${k}${i}">Inviter</button>`}</div>`;
    UI.ard={a:A,g};
    h=`<p>Invite un ami ou un membre de ta guilde : vous jouez l'un contre l'autre, chacun sur son téléphone. Sans points ni ticket.</p>${!arPret()?'<p>Choisis un pseudo pour entrer au classement.</p>':`<h3>Mes amis</h3>${A.length?A.map((r,i)=>ligne(r,'a',i)).join(''):'<p>Pas encore d\'ami. Ajoute-les dans Menu, puis Amis.</p>'}<h3>Ma guilde</h3>${g.length?g.map((r,i)=>ligne(r,'g',i)).join(''):'<p>Aucun autre membre à défier.</p>'}`}<button class="btn" data-a="arv" data-v="0">Retour</button>`;
  }else if(v===1){
    const vu=UI.arw||a.d[0],P=PARM[vu]||PPOW[vu];
    h=`<p>Tes quatre armes et ton pouvoir. Cette bande défend aussi ton château quand on te défie.</p><div class="arbd">${a.d.map(k=>`<button class="${vu===k?'sel':''} cou" style="--ac:${PARM[k].co}" data-a="arw" data-v="${k}">${armePic(k,94)}<span>${PARM[k].n}</span></button>`).join('')}</div>
     <div class="row arx"><div><b>${P.n}</b>${P.x}</div>${PARM[vu]&&!a.d.includes(vu)&&pvpOuvre(vu)?'':''}</div>
     ${PARM[vu]&&!a.d.includes(vu)&&pvpOuvre(vu)?`<h3>Elle remplace laquelle ?</h3><div class="arbd p">${a.d.map(k=>`<button data-a="arrem" data-v="${k}">${armePic(k,94)}</button>`).join('')}</div>`:''}
     <h3>Les autres armes</h3><div class="arbd">${Object.keys(PARM).filter(k=>!a.d.includes(k)).map(k=>`<button class="${vu===k?'sel':''} cou ${pvpOuvre(k)?'':'off'}" style="--ac:${PARM[k].co}" data-a="arw" data-v="${k}">${armePic(k,94)}<span>${pvpOuvre(k)?PARM[k].n:'Étape '+stageName(PARM[k].from)}</span></button>`).join('')}</div>
     <h3>Ton pouvoir</h3><div class="arbd pw">${Object.keys(PPOW).map(k=>`<button class="${a.p===k?'on':''} ${vu===k?'sel':''} ${pvpOuvre(k)?'':'off'}" data-a="arp" data-v="${k}">${icon('pv'+k,90)}<span>${pvpOuvre(k)?PPOW[k].n:'Étape '+stageName(PPOW[k].from)}</span></button>`).join('')}</div>
     <p>Force égale pour tous : avancer dans le jeu ouvre des choix, jamais de la puissance.</p>`;
  }else if(v===2){
    const q=AR.top;let last=0;h=!arPret()?'<p>Choisis un pseudo pour entrer au classement.</p>':!q?'<p>Connexion…</p>':q.l.map((r,n)=>{const gap=r.rk>last+1?'<div class="gap">···</div>':'';last=r.rk;return `${gap}<div class="row rk ${r.me?'done':''} p${r.rk-1}" data-a="prof" data-v="${r.pid}"><i>${r.rk}</i><span class="lead">${pandaPic(SKIN[r.skin]?r.skin:'classique',92)}</span><div><b class="arn"><span data-t="${encodeURIComponent(r.name)}"></span>${r.bot?BOT:''}</b>Ligue ${ligNom(r.pts)}</div>${ligPic(r.pts,'pt')}<span class="rw">${r.pts}</span></div>`}).join('')+'<p>Tes duels te rendent visible ici, sous ton pseudo.</p>';
  }else{
    h=`<div class="stat">Chaque ligue donne un nouveau château, un cadeau la première fois, et du jade à la fin du mois.</div>${PLIG.map((L,n)=>`<div class="row arlg ${d&&n===i?'done':''} ${d&&n>i?'loin':''}" style="--lc:${L[2]}"><div class="arch">${chPic(n,100)}</div><div><b>${icon('lig'+n,44)}${L[0]}</b>${n?`Dès ${L[1]} points`:'Le début de la route'}${L[3]?`<span class="arc1">${a.lg>=n?'<em class="g">Cadeau reçu</em>':arCadTxt(L[3])}</span>`:''}${n<5?`<span class="ligpas">${[1,2].map(k=>{const q=n*3+k;return `<i class="${a.pas>=q?'on':''}">${icon('jade',26)}${PASJ(q)}</i>`}).join('')}</span>`:''}</div><span class="armo"><small>Fin du mois</small><span class="price">${icon('jade')}${L[4]}</span></span></div>`).reverse().join('')}
     <p>Victoire : ${ARGAIN[0]} jades. Défaite : ${ARGAIN[1]} jades. Dès 3 victoires de suite, chaque victoire rapporte 5 points de plus.</p>`;
  }
  return ['Duel de châteaux',tabs+`<div class="body arcorps">${h}</div>`];
};
const arIlya=t=>{const m=Math.max(1,Math.round((Date.now()-new Date(t))/6e4));return m<60?`il y a ${m} min`:m<1440?`il y a ${Math.floor(m/60)} h`:`il y a ${Math.floor(m/1440)} j`};

// ── Lancer un duel ──
function arFerme(){closeSheet();showGroup(null)}
function arRetour(v=0){if(G.ar)startStage();UI.arv=v;openSheet('duel');arLoad();hud(true)}
const arPasPret=()=>{sfx('no');toast('Connexion impossible, réessaie plus tard')};
const ARNON={ticket:'Plus de ticket pour l\'instant',fiche:'Choisis d\'abord un pseudo',equipe:'Cette bande n\'est pas permise',deja:'Cette revanche est déjà faite',attente:'Attends un instant avant le prochain duel',autre:'Cet adversaire n\'est plus disponible'};
const ARIM=f=>['chateaux','ch_'+clamp(f.lg||0,0,5),...['bambou','braise','pierre','spore'].map(k=>'m_'+k+'_p'),'b_singe_p'];
function arCombat(o){
  const moi=o.moi||arBande(),f=o.foe;f.skins=arDivers(f.skins||[]);
  pret([...ARIM(f),'ch_'+moi.lg,...moi.skins.map(k=>'p_'+k),...f.skins.map(k=>'p_'+k)],()=>{arFerme();pvpCombat({regle:pvpRegle(),...o,moi});hud(true)});
}
async function arDefi(f,rev){
  if(AR.lance)return;AR.lance=true;let r;
  try{if(!await push())await syncSave();const b=arBande();r=await rpc('arena_go',{p_foe:f.pid,p_deck:b.deck,p_pow:b.pow,p_skins:b.skins,p_rev:rev||null})}catch(e){AR.lance=false;return arPasPret()}
  AR.lance=false;if(!r||r.no){sfx('no');toast(ARNON[r&&r.no]||'Ce joueur n\'est plus là');arLoad();return}
  const moi=arBande();AR.d=null;box.set('arfin',{p_id:r.id,p_win:false,p_left:0,p_t:5,p_st:null});arCombat({foe:{...f,...r.foe,lg:ligDe(f.pts)},moi,ia:r.foe.ia,rang:{id:r.id}});
}
function arEcole(n){arCombat({foe:ecoleDe(n),ia:PECOLE[n].ia,ecole:n,regle:null})}
// Entre amis : mêmes règles, sans points ni ticket
async function arAmi(p){
  let r;try{r=await rpc('arena_spar',{p_id:p.pid})}catch(e){return arPasPret()}
  // Un ami qui n'a jamais ouvert le Duel joue avec la bande de départ
  if(!r||r.no)r={deck:['sarbacane','riz','baguettes','patate'],pow:'bouclier',skins:[p.lead&&p.lead.skin],skin:p.lead&&p.lead.skin,st:{am:.5,me:.5,v:.5},ia:.4,pts:0};
  arCombat({foe:{name:p.name,pid:p.pid,skin:r.skin,bot:p.bot,deck:r.deck,pow:r.pow,skins:r.skins,st:r.st,lg:ligDe(r.pts)},ia:r.ia,ami:p});
}
Object.assign(ACT,{
 arv(v){sfx('ui');UI.arv=+v;UI.arw=null;if(+v===2){AR.top=null;if(arPret())rpc('arena_top').then(r=>{AR.top=r;if(UI.sheet==='duel')drawSheet()}).catch(oops)}drawSheet();$('#sheet .body').scrollTop=0},
 // Un seul bouton : l'adversaire le plus proche, parfois un peu plus fort
 arjoue(){const d=AR.d;if(!d)return;if(d.tk<1){sfx('no');toast('Plus de ticket : gagne-en un dans un autre mode, ou entraîne-toi');return}if(!d.foes.length){sfx('no');toast('Pas d\'adversaire pour l\'instant.');return}
  const l=d.foes.slice().sort((a,b)=>Math.abs(a.pts-d.pts)-Math.abs(b.pts-d.pts));arDefi(Math.random()<.65?l[0]:l[1]||l[0])},
 arrev(i){const l=AR.d.log[i];arDefi({...l.foe},l.id)},
 arw(k){sfx('ui');UI.arw=k;drawSheet()},
 arrem(k){const a=arMoi(),i=a.d.indexOf(k);if(i<0||!PARM[UI.arw]||!pvpOuvre(UI.arw)||a.d.includes(UI.arw))return;a.d[i]=UI.arw;save();sfx('merge');arPoste();drawSheet()},
 arp(k){UI.arw=k;if(pvpOuvre(k)){arMoi().p=k;save();sfx('ui');arPoste()}else sfx('no');drawSheet()},
 arecole(n){n=+n;if(n>arMoi().ec){sfx('no');toast('Bats d\'abord le maître précédent');return}arEcole(n)},
 jodefi(){const p=UI.jo;if(p.bot)arAmi(p);else arInvite(p)},
 aramis(){sfx('ui');UI.arv=4;drawSheet();$('#sheet .body').scrollTop=0;if(arPret()){rpc('board').then(r=>{NET.board=r;if(UI.sheet==='duel'&&UI.arv===4)drawSheet()}).catch(()=>{});loadGuild().then(()=>{if(UI.sheet==='duel'&&UI.arv===4)drawSheet()}).catch(()=>{})}},
 ardef(v){const r=UI.ard[v[0]][+v.slice(1)];arAmi({name:r.name,pid:r.pid||r.code,bot:r.bot,lead:r.lead})},
 arinv(v){const r=UI.ard[v[0]][+v.slice(1)];arInvite({name:r.name,pid:r.pid||r.code,lead:r.lead})},
 artuto(){sfx('ui');arTuto()}
});
// La bande enregistrée en ligne, une fois le choix posé
let arPT=0;function arPoste(){clearTimeout(arPT);arPT=setTimeout(()=>{if(!arPret())return;const b=arBande();push().then(()=>rpc('arena_def',{p_deck:b.deck,p_pow:b.pow,p_skins:b.skins})).then(r=>{if(r&&r.no&&r.no!=='fiche')toast(ARNON[r.no])}).catch(()=>{})},1500)}

// ── Pendant le duel : en haut l'adversaire et le temps, en bas les quatre armes, Invoquer et le pouvoir ──
function pvpHud(){
  const h=$('#hud'),a=G.ar,on=G.mode==='pvp'&&!!a;cls(h,'pvp',on);if(!on)return;const e=$('#pvp'),b=$('#pvpb');if(!a.neuf)return;a.neuf=false;
  const f=a.foe,M=a.moi,f2=q=>decodeURIComponent(q.dataset.t);
  e.innerHTML=trHTML(`<div class="duh"><button class="btn dux" aria-label="Abandonner">✕</button><div><b data-t="${encodeURIComponent(f.name)}"></b><small>${a.rang?`Ligue ${ligNom(f.pts)}`:a.ecole!==undefined?'Entraînement':a.live?'Duel en direct':'Duel amical'}</small></div>${f.bot?BOT:''}</div><div class="dut o"></div><div id="pvc"></div><div id="pva"></div>`);
  b.innerHTML=trHTML(`<div class="duc">${M.deck.map((k,i)=>`<button data-up="${k}" style="--ac:${PARM[k].co}" aria-label="Améliorer ${PARM[k].n}"><span class="dua">${pandaPic(M.skins[i],100)}</span>${armePic(k,88)}<span class="duv">${'<i></i>'.repeat(PVP.upmax)}</span><em>${icon('bambou',26)}<b></b></em></button>`).join('')}</div>
   <div class="dub"><span class="dun">${icon('bambou',54)}<b class="o">0</b></span><button class="btn dui"><b>Invoquer</b><em>${icon('bambou',34)}<i></i></em></button><button class="dup" aria-label="${PPOW[M.pow].n}"><svg viewBox="-60 -60 120 120" class="rond" aria-hidden="true"><circle r="52"/><circle r="52" class="j" pathLength="100" stroke-dasharray="0 100"/></svg>${icon('pv'+M.pow)}</button></div>`);
  e.querySelectorAll('[data-t]').forEach(q=>{q.textContent=f2(q)});
  a.q={c:e.querySelector('#pvc'),t:e.querySelector('.dut'),at:e.querySelector('#pva'),n:b.querySelector('.dun b'),i:b.querySelector('.dui'),ip:b.querySelector('.dui i'),p:b.querySelector('.dup'),j:b.querySelector('.j'),
   up:[...b.querySelectorAll('[data-up]')].map(x=>({x,k:x.dataset.up,p:x.querySelector('em b'),n:x.querySelectorAll('.duv i')}))};
  const B=a.B;
  toucheVif(a.q.i,()=>{if(a.t0>0)return;if(!arGeste(a,'i')){sfx('no');if(!B.c[0].u.includes(null))toast('Plus de place : fusionne deux pandas')}});
  toucheVif(a.q.p,()=>{if(arGeste(a,'p'))a.q.p.animate([{transform:'scale(.86)'},{transform:'none'}],180);else sfx('no')});
  for(const u of a.q.up)toucheVif(u.x,()=>{if(a.t0>0)return;if(!arGeste(a,'u',u.k))sfx('no')});
  toucheVif(e.querySelector('.dux'),()=>{if(B.over||a.pause)return;sfx('ui');a.pause=true;modal('<h2>Abandonner ?</h2><p>Le duel sera perdu.</p>',[['Abandonner','r',()=>{a.pause=false;if(a.live){arGeste(a,'q');return}if(!B.over)B.over={win:false,nul:false,t:B.t,h:[0,B.c[1].h],temps:false}}],['Continuer','g',()=>{a.pause=false}]],1)});
}
// Un bouton de duel répond dès que le doigt se pose
function toucheVif(el,f){let d=false;el.addEventListener('pointerdown',e=>{if(e.button)return;e.stopPropagation();d=true;audioOn();f();hudT=0});el.addEventListener('click',()=>{if(d)d=false;else{audioOn();f()}})}
function pvpVif(){
  const a=G.ar,q=a&&a.q,B=a&&a.B;if(!q)return;const c=B.c[0],b=Math.floor(c.b),pi=pvpPrixInv(B,0),pl=c.u.includes(null);
  set(q.n,String(b));set(q.ip,String(pi));cls(q.i,'g',b>=pi&&pl);cls(q.i,'no',b<pi||!pl);
  for(const u of q.up){const p=pvpPrixUp(B,0,u.k),n=c.up[u.k]||0;set(u.p,p===null?'max':String(p));cls(u.x,'ok',p!==null&&b>=p);cls(u.x,'plein',p===null);u.n.forEach((x,i)=>cls(x,'on',i<n))}
  q.j.setAttribute('stroke-dasharray',`${((c.ch?1:c.j)*100).toFixed(1)} 100`);cls(q.p,'pret',c.j>=1&&!B.over);
  const r=Math.max(0,Math.ceil(B.g.temps-B.t));set(q.t,a.t0>0&&!c.choix&&!(a.live&&B.c[1].choix)?a.t0>.2?String(Math.max(1,Math.ceil(a.t0))):'':clock(r));cls(q.t,'gros',a.t0>0&&!c.choix&&!(a.live&&B.c[1].choix));cls(q.t,'vite',B.t>=B.g.orage);
  if(a.live)dirMot(a);else pvpAide(a);
  const k=c.choix?c.choix.join():'';if(a.cx!==k){a.cx=k;arAtouts(a,c.choix)}
}
// Comment jouer : cinq images, une idée chacune. Montré à la première visite, puis derrière son bouton
const tuP=(s,a,n,z='')=>`<span class="tup ${z}" style="--ac:${PARM[a].co}"><i></i>${pandaPic(s,100)}<em>${armePic(a,100)}</em><b>${n}</b></span>`;
const TUTO=()=>{const m=arBande(),s=m.skins,d=m.deck;return [
 ['Protège ton château',`<div class="tui">${chPic(Math.max(0,m.lg),46)}</div>`,'Les ennemis suivent le chemin jusqu\'à ton château. Chacun qui entre te coûte un cœur. Le premier qui n\'a plus de cœur perd.'],
 ['Une couleur, une arme',`<div class="tui">${d.map((a,i)=>tuP(s[i],a,1)).join('')}</div>`,'Chaque arme a sa couleur et son panda, toujours les mêmes. Le chiffre est son niveau.'],
 ['Fusionne pour devenir fort',`<div class="tui">${tuP(s[0],d[0],1)}<b class="o">+</b>${tuP(s[0],d[0],1)}<b class="o">=</b>${tuP(s[0],d[0],2,'gr')}</div>`,'Glisse un panda sur un autre du même chiffre. Même couleur : tu gardes l\'arme. Deux couleurs : l\'arme est tirée au hasard.'],
 ['Attaque en te défendant',`<div class="tui">${icon('duel',110)}</div>`,'Chaque ennemi que tu bats part chez l\'adversaire, et les siens arrivent chez toi. Bats ton boss en premier : il ira chez lui.'],
 ['Tes trois boutons',`<div class="tui tub"><span>${icon('bambou',90)}<small>Invoquer un panda</small></span><span>${armePic(d[0],96)}<small>Améliorer toute une couleur</small></span><span>${icon('pv'+m.pow,90)}<small>Lancer ton pouvoir</small></span></div>`,'Les bambous se gagnent en battant des ennemis. Un bambou doré passe parfois sur la rivière : touche-le le premier !']]};
function arTuto(n=0){
  const L=TUTO(),[t,i,x]=L[n],der=n===L.length-1;arMoi().tu=1;save();
  modal(`<h2>${t}</h2>${i}<p>${x}</p><div class="tud">${L.map((_,k)=>`<i class="${k===n?'on':''}"></i>`).join('')}</div>`,[...(n?[['Retour','',()=>arTuto(n-1)]]:[['Passer','']]),der?['Duel guidé','r',()=>arCombat({foe:ecoleDe(0),ia:PECOLE[0].ia,ecole:0,regle:null,guide:1})]:['Suivant','g',()=>arTuto(n+1)]]);
}
// Le premier duel s'apprend en jouant : un seul conseil à la fois, montré au bon endroit. Le temps attend pour les deux premiers gestes
const PAIDE={inv:['armes','Touche Invoquer pour poser tes pandas'],fus:['etoile','Glisse un panda sur un autre du même numéro : ils fusionnent'],envoi:['duel','Tes pandas tirent seuls. Chaque ennemi battu part chez l\'autre !',1],or:['bambou','Vite, touche le bambou doré sur la rivière !'],pow:['pvbouclier','Ton pouvoir est prêt : touche le rond en bas à droite'],up:['puissance','Touche une arme : tous ses pandas frappent plus fort'],coul:['armes','Une couleur, une arme. Le chiffre est le niveau du panda',1]};
function pvpPaire(B){const U=B.c[0].u;for(let i=0;i<U.length;i++)for(let j=0;j<U.length;j++)if(i!==j&&U[i]&&U[j]&&pvpPeut(B,0,i,j))return [i,j];return null}
function pvpAide(a){
  if(a.ecole!==0||a.passe||arMoi().ap&&!a.guide)return;const L=a.lus=a.lus||{};const B=a.B,c=B.c[0],n=c.n,u=c.u.filter(Boolean).length,P=pvpPaire(B);let k='';
  if(!B.over&&!c.choix&&!(a.t0>0)&&!a.pause){
    if(!n.f&&(u<4&&c.u.includes(null)&&c.b>=pvpPrixInv(B,0)||!P&&c.b>=pvpPrixInv(B,0)))k='inv';
    else if(!L.coul)k='coul';else if(n.f<2&&P)k='fus';else if(!L.envoi&&n.k>0)k='envoi';else if(B.orb&&B.orb.t>.35&&!n.or)k='or';else if(c.j>=1&&!n.p&&c.e.length)k='pow';
    else if(!n.u&&B.t>12&&a.q.up.some(x=>{const p=pvpPrixUp(B,0,x.k);return p!==null&&c.b>=p}))k='up';
    else if(n.f<7&&P&&!c.u.includes(null))k='fus';
  }
  // Le temps attend le geste, jamais plus de douze secondes : aucun conseil ne peut bloquer un duel
  const t=performance.now();if(a.aide!==k)a.aideT=t;a.fige=!!k&&!(k==='fus'&&n.f>=2)&&t-a.aideT<12000;a.paire=k==='fus'?P:null;if(a.aide===k)return;a.aide=k;const e=a.q.c;cls(e,'on',!!k);if(k)e.innerHTML=trHTML(icon(k==='pow'?'pv'+c.pow:PAIDE[k][0])+`<span>${PAIDE[k][1]}</span><button class="btn ${PAIDE[k][2]?'g':'pvz'}">${PAIDE[k][2]?'Compris':'Passer'}</button>`);if(k)toucheVif(e.querySelector('button'),()=>{sfx('ui');if(PAIDE[k][2]){L[k]=1;return}a.passe=1;a.fige=false;a.paire=null;a.aide='';arMoi().ap=1;save();cls(e,'on',false);for(const x of [a.q.i,a.q.p,...a.q.up.map(x=>x.x)])cls(x,'pvh',false)});
  cls(a.q.i,'pvh',k==='inv');cls(a.q.p,'pvh',k==='pow');for(const x of a.q.up)cls(x.x,'pvh',k==='up');
}
// Le choix d'un atout : le temps s'arrête, trois cartes, une seule à prendre
function arAtouts(a,L){
  const e=a.q.at;cls(e,'on',!!L);if(!L){e.innerHTML='';return}
  const t=a.B.t<1?'Choisis ton premier atout':'Choisis un atout';
  e.innerHTML=trHTML(`<h2 class="o">${t}</h2><div>${L.map((k,i)=>`<button class="ata ${PATOUT[k].a?'att':''}" data-at="${i}"><span>${icon(PATOUT[k].i,110)}</span><b>${PATOUT[k].n}</b><small>${PATOUT[k].x}</small></button>`).join('')}</div>`);const t0=performance.now();
  e.querySelectorAll('[data-at]').forEach(x=>toucheVif(x,()=>{if(performance.now()-t0<260)return;if(arGeste(a,'c',+x.dataset.at)){sfx('win');a.main=null;if(a.live)return;if(a.B.t<1)a.t0=3;else a.t0=Math.max(a.t0,.7)}}));sfx('chest');
}
// Le jeu a été quitté ou rechargé en plein duel : on le retrouve là où il en était
function arReprise(){
  const g=box.get('duelgarde');if(!g||G.ar||AR.rep||G.mode!=='stage'||$('#modal').classList.contains('on')||$('#boot')||SAI.on)return;
  if(Date.now()-g.at>18e5||!g.o||!g.o.B){box.set('duelgarde',null);AR.at=0;return}
  modal(`<h2>Ton duel t'attend</h2><p>Tu as quitté le jeu en plein duel. Il reprend exactement où tu l'as laissé.</p>`,[['Reprendre','g',()=>{AR.rep=true;setTimeout(()=>{AR.rep=false},15000);arCombat(g.o)}],['Abandonner','',()=>{box.set('duelgarde',null);AR.at=0;arLoad()}]],1);
}

// ── Résultat ──
async function pvpOver(o){
  const a=o.a,B=a.B,c=B.c[0],e=B.c[1],tot=a.moi.deck.reduce((s,k)=>s+(c.n.du[k]||0),0),max=Math.max(1,...a.moi.deck.map(k=>c.n.du[k]||0));
  const det=`<div class="pvres">${a.moi.deck.map((k,i)=>`<div><span class="arq">${pandaPic(SKIN[a.moi.skins[i]]?a.moi.skins[i]:'classique',84)}</span>${armePic(k,80)}<span class="pb"><i style="width:${(c.n.du[k]||0)/max*100}%"></i></span><small>${tot?Math.round((c.n.du[k]||0)/tot*100):0}\u00a0%</small></div>`).join('')}</div><div class="arsc"><span><b>${c.n.en}</b><small>Envoyés</small></span><span><b>${c.n.f}</b><small>Fusions</small></span><span><b>${clock(o.t)}</b><small>Durée</small></span></div>`;
  const t=B.over.coupure?'Duel interrompu':o.nul?'Égalité !':o.win?o.h[0]>=B.g.coeurs&&B.over.parti===undefined?'Victoire parfaite !':'Victoire !':'Défaite',conseil=B.over.parti===1?'<p class="arco">Ton ami a quitté le duel.</p>':B.over.coupure?'<p class="arco">La connexion a été coupée. Ce duel ne compte pas.</p>':o.win?'':`<p class="arco">${pvpConseil(a)}</p>`;
  if(!o.abandon&&B.t>25)arMoi().st=pvpStyle(B);
  if(a.ecole===0)arMoi().ap=1;
  const meme=['S\'entraîner contre lui','',()=>arCombat({foe:{...a.foe},ia:a.ia,re:1,regle:a.regle})];
  if(!a.rang){
    let pr=0;if(a.ecole!==undefined&&o.win&&arMoi().ec===a.ecole){arMoi().ec=a.ecole+1;pr=20;S.jade+=20;noteJade('arene')}save();
    const n=a.ecole!==undefined&&o.win&&PECOLE[a.ecole+1]?[['Maître suivant','g',()=>arEcole(a.ecole+1)]]:[[a.live?'Revanche':'Rejouer','r',a.live?()=>{arRetour(4);arInvite(a.ami)}:a.ecole!==undefined?()=>arEcole(a.ecole):a.ami?()=>arAmi(a.ami):meme[2]]];
    modal(`<h2>${t}</h2>${pr?`<div class="big">${icon('jade')}+${pr}</div>`:''}${det}${conseil}`,[...n,['Retour','',()=>arRetour(0)]]);return;
  }
  const p={p_id:a.rang.id,p_win:!!o.win,p_left:Math.max(0,o.h[0]),p_t:Math.round(o.t*10)/10,p_st:arMoi().st};box.set('arfin',p);let r=null;try{r=await rpc('arena_end',p);box.set('arfin',null)}catch(x){}
  const j=ARGAIN[o.win?0:1];S.jade+=j;const w=arVic();let cof='';if(o.win){w.n++;if(w.n>=3&&!w.c){w.c=1;S.jade+=40;cof=`<div class="row done">${icon('coffre')}<div><b>3 victoires aujourd'hui !</b></div><span class="price">${icon('jade')}+40</span></div>`}}noteJade('arene');save();
  const i=r?ligDe(r.pts):0,lo=r?Math.min(15,Math.floor(Math.max(0,Math.min(r.pts,r.pts-r.d))/100))*100:0,hi=lo+100,pc=x=>i===5&&lo>=1500?100:clamp(x-lo,0,100);
  const encore=()=>{arRetour(0);const t0=Date.now(),go=()=>{if(UI.sheet!=='duel'||Date.now()-t0>6000)return;if(AR.d&&!AR.busy){if($('#modal').classList.contains('on'))return;if(AR.d.tk>0)ACT.arjoue();return}setTimeout(go,120)};setTimeout(go,120)};
  modal(`<h2>${t}</h2>${r?`<div class="arpt">${ligPic(r.pts)}<div><b class="${r.d<0?'r':'g'}">${r.d<0?'−'+-r.d:'+'+r.d} points</b><span class="pb"><i style="width:${pc(r.pts-r.d)}%" data-va="${pc(r.pts)}"></i><em>${r.pts} / ${lo>=1500?'∞':hi}</em></span><small>${r.sr>2?`Série de ${r.sr} victoires : +5`:`Ligue ${ligNom(r.pts)}`}</small></div><span class="price">${icon('jade')}+${j}</span></div>`:'<p>Résultat envoyé dès que la connexion revient.</p>'}${cof}${det}${conseil}`,[...(r&&r.tk>0?[['Encore un duel','r',encore]]:[]),['Continuer','g',()=>arRetour(0)],...(o.win||r&&r.tk>0?[]:[meme])]);
  setTimeout(()=>document.querySelectorAll('[data-va]').forEach(x=>{x.style.width=x.dataset.va+'%'}),350);
}
// Un seul conseil après une défaite, tiré de ce qui s'est vraiment passé
function pvpConseil(a){
  const B=a.B,c=B.c[0],e=B.c[1],n=c.n;
  if(n.p===0)return 'Tu n\'as pas lancé ton pouvoir. Touche le rond en bas à droite dès qu\'il brille.';
  if(c.b>90)return `Il te restait ${Math.floor(c.b)} bambous : dépense-les dès que le bouton est vert.`;
  if(n.f<8)return 'Fusionne plus : glisse un panda sur un autre du même palier.';
  if(n.or===0)return 'Attrape le bambou doré sur la rivière : il vaut trois invocations.';
  if(n.u===0)return 'Touche une arme en bas pour l\'améliorer : tous ses pandas frappent plus fort d\'un coup.';
  if(e.n.p>0&&B.pre&&B.pre.m===1)return 'Il bat les boss avant toi. Touche le boss pour que toute ta bande le vise.';
  if(n.fp/n.f<.35)return 'Fusionne deux pandas pareils pour garder l\'arme que tu as améliorée.';
  return 'Garde ton pouvoir pour le moment où le chemin est plein, juste avant le château.';
}
// Relu de temps en temps, pour annoncer les duels reçus
function arVeille(){arReprise();dirVeille();if(UI.sheet==='duel'&&AR.d&&AR.d.tn&&Date.now()>new Date(AR.d.tn)&&Date.now()-AR.at>5000)arLoad();if(!SAI.on&&isOpen('duel')&&arPret()&&G.mode==='stage'&&!document.hidden&&Date.now()-AR.at>(AR.d?600000:45000))arLoad();marque('duel',false,AR.d?AR.neufs||0:0);if(AR.neufs){cls($('#b-duel'),'dot',true)}}
Object.assign(EN,{'Défier un ami':'Challenge a friend','Comment jouer':'How to play','Défier':'Challenge','Mes amis':'My friends','Ma guilde':'My guild','Duel amical contre la bande d\'un ami ou d\'un membre de ta guilde, conduite par le jeu. Sans points ni ticket, autant que tu veux.':'Friendly duel against the squad of a friend or guild member, played by the game. No points, no ticket, as much as you want.','Pas encore d\'ami. Ajoute-les dans Menu, puis Amis.':'No friends yet. Add them in Menu, then Friends.','Aucun autre membre à défier.':'No other member to challenge.','Compris':'Got it','Passer':'Skip','Suivant':'Next','Duel guidé':'Guided duel','Une couleur, une arme. Le chiffre est le niveau du panda':'One colour, one weapon. The number is the panda\'s level',
 'Protège ton château':'Protect your castle','Les ennemis suivent le chemin jusqu\'à ton château. Chacun qui entre te coûte un cœur. Le premier qui n\'a plus de cœur perd.':'Enemies follow the path to your castle. Each one that gets in costs you a heart. The first with no hearts left loses.','Une couleur, une arme':'One colour, one weapon','Chaque arme a sa couleur et son panda, toujours les mêmes. Le chiffre est son niveau.':'Each weapon has its own colour and panda, always the same. The number is its level.','Fusionne pour devenir fort':'Merge to get strong','Glisse un panda sur un autre du même chiffre. Même couleur : tu gardes l\'arme. Deux couleurs : l\'arme est tirée au hasard.':'Drag a panda onto another with the same number. Same colour: you keep the weapon. Two colours: the weapon is random.','Attaque en te défendant':'Attack by defending','Chaque ennemi que tu bats part chez l\'adversaire, et les siens arrivent chez toi. Bats ton boss en premier : il ira chez lui.':'Every enemy you beat goes to your opponent, and theirs come to you. Beat your boss first: it will go to them.','Tes trois boutons':'Your three buttons','Invoquer un panda':'Summon a panda','Améliorer toute une couleur':'Upgrade a whole colour','Lancer ton pouvoir':'Use your power','Les bambous se gagnent en battant des ennemis. Un bambou doré passe parfois sur la rivière : touche-le le premier !':'You earn bamboos by beating enemies. A golden bamboo sometimes drifts on the river: tap it first!','Premier duel':'First duel','Apprends en jouant, contre Petit Mochi. Sans ticket.':'Learn by playing, against Little Mochi. No ticket needed.','Touche Invoquer pour poser tes pandas':'Tap Summon to place your pandas','Glisse un panda sur un autre du même numéro : ils fusionnent':'Drag a panda onto another with the same number: they merge','Tes pandas tirent seuls. Chaque ennemi battu part chez l\'autre !':'Your pandas shoot on their own. Every enemy you beat goes to your opponent!','Vite, touche le bambou doré sur la rivière !':'Quick, tap the golden bamboo on the river!','Ton pouvoir est prêt : touche le rond en bas à droite':'Your power is ready: tap the circle at the bottom right','Touche une arme : tous ses pandas frappent plus fort':'Tap a weapon: all its pandas hit harder',...Object.fromEntries([['Sarbacane','Blowpipe'],['Lance-riz','Rice launcher'],['Arbalète','Crossbow'],['Lance-patate','Potato launcher'],['Rayon','Beam'],['Fusées','Rockets'],['Dragon','Dragon']].map(([f,e])=>['Améliorer '+f,'Upgrade '+e])),'# bambous':'# bamboos','Duel de châteaux':'Castle Duel','Duel':'Duel','Affronte les autres joueurs':'Face other players','Ma bande':'My squad','Classement':'Ranking','Ligues':'Leagues','Ligue':'League',
 ...Object.fromEntries([['Bambou','Bamboo'],['Grue','Crane'],['Tigre','Tiger'],['Lion','Lion'],['Phénix','Phoenix'],['Dragon','Dragon']].flatMap(([f,e])=>[[f,e],[`Ligue ${f} !`,`${e} league!`],...['',' I',' II',' III'].map(n=>[`Ligue ${f}${n}`,`${e} league${n}`])])),
 ...Object.fromEntries([['Semaine du souffle','Breath week','Les pouvoirs se chargent plus vite.','Powers charge faster.'],['Semaine des coureurs','Runners week','Tous les ennemis courent plus vite.','All enemies run faster.'],['Semaine dorée','Golden week','Tu commences avec deux fois plus de bambous.','You start with twice as many bamboos.'],['Semaine des murailles','Walls week','Chaque château a 6 cœurs.','Each castle has 6 hearts.'],['Semaine des géants','Giants week','Les boss arrivent plus tôt.','Bosses arrive sooner.']].flatMap(([a,b,c,d])=>[[a,b],[c,d],[c+' Change lundi.',d+' Changes on Monday.'],[c.replace(NUM,'#')+' Change lundi.',d.replace(NUM,'#')+' Changes on Monday.'],[c.replace(NUM,'#'),d.replace(NUM,'#')]])),
 ...Object.fromEntries([['Sarbacane','Tire vite et ralentit sa cible.','Shoots fast and slows its target.'],['Lance-riz','Touche les # premiers ennemis à la fois.','Hits the first # enemies at once.'],['Arbalète','Traverse : touche aussi ceux qui suivent.','Pierces: also hits those behind.'],['Lance-patate','Explose au milieu des groupes.','Explodes in the middle of groups.'],['Rayon','Chauffe sur la même cible. Le roi contre les boss.','Heats up on one target. King against bosses.'],['Fusées','Vise toujours l\'ennemi le plus costaud.','Always targets the toughest enemy.'],['Dragon','Met le feu : la brûlure continue toute seule.','Sets fire: the burn keeps going on its own.']].map(x=>[x[1],x[2]])),
 'Arbalète':'Crossbow','Rayon':'Beam','Fusées':'Rockets','Lance-riz':'Rice launcher','Sarbacane':'Blowpipe','Lance-patate':'Potato launcher','Bouclier':'Shield','Thé chaud':'Hot tea','Bombe':'Bomb','Gel':'Freeze','Bouclier !':'Shield!','Thé chaud !':'Hot tea!','Bombe !':'Bomb!','Gel !':'Freeze!',
 'Les ennemis qui touchent ton château repartent chez l\'autre !':'Enemies that touch your castle go back to your opponent!','Rend # cœur et réveille ta bande : elle tire plus vite.':'Gives back # heart and wakes your squad: it shoots faster.','Explose sur tout ton chemin. Parfaite quand il est plein.':'Explodes along your whole path. Perfect when it is full.','Fige tous les ennemis devant ton château.':'Freezes every enemy in front of your castle.',
 ...Object.fromEntries(Object.entries({pluie:['Bamboo rain','A big handful of bamboos, right now.'],solde:['Low prices','Summoning costs 25% less.'],chance:['Lucky strike','1 summon in 4 arrives at tier 2.'],vite:['Nimble paws','Your whole squad shoots 12% faster.'],crit:['Critical hit','1 shot in 8 deals triple damage.'],course:['Running boots','What you send runs 25% faster.'],dur:['Armor','What you send has 45% more health.'],double:['Two for one','1 send in 3 is doubled.'],charge:['Deep breath','Your power charges 40% faster.'],coeur:['Great wall','1 more heart for your castle.'],boss:['Boss hunter','Double damage against bosses.'],fusion:['Nice merge','Every merge gives you bamboos back.']}).flatMap(([k,[n,x]])=>[[PATOUT[k].n,n],[PATOUT[k].x,x],[PATOUT[k].x.replace(NUM,'#'),x.replace(NUM,'#')]])),
 'Choisis ton premier atout':'Pick your first boon','Choisis un atout':'Pick a boon','Invoquer':'Summon','Plus de place : fusionne deux pandas':'No room left: merge two pandas','max':'max',
 'Gagne des duels pour monter':'Win duels to climb','Fin du mois dans #:#':'Month ends in #:#','Fin du mois dans # h #':'Month ends in # h #','Fin du mois dans # jours':'Month ends in # days','Place #':'Rank #','Série de #':'# in a row','# points':'# points','# / #':'# / #','Change lundi.':'Changes on Monday.',
 'Duels classés':'Ranked duels','Choisis un pseudo pour affronter les autres joueurs et gagner des points.':'Pick a nickname to face other players and earn points.','Choisir':'Choose','Duel !':'Duel!','Prochain ticket dans #:#':'Next ticket in #:#','Prochain ticket dans # h #':'Next ticket in # h #','Prochain ticket dans':'Next ticket in','Fin du mois dans':'Month ends in','Tickets au complet':'Tickets full','# victoires aujourd\'hui':'# wins today','# victoires aujourd\'hui !':'# wins today!','Un ticket de plus chaque jour pour':'One more ticket every day for','Clairière':'Clearing','Clairière ✓':'Clearing ✓','Raid ✓':'Raid ✓','Chasse ✓':'Hunt ✓','+# ticket de duel':'+# duel ticket',
 'Plus de ticket pour l\'instant':'No ticket left for now','Plus de ticket : gagne-en un dans un autre mode, ou entraîne-toi':'No ticket left: earn one in another mode, or train','Pas d\'adversaire pour l\'instant.':'No opponent right now.',
 'Derniers duels':'Latest duels','Contre':'Against','Tu as gagné':'You won','Tu as perdu':'You lost','Ton château a tenu':'Your castle held','Ton château est tombé':'Your castle fell','il y a # min':'# min ago','il y a # h':'# h ago','il y a # j':'# d ago','Revanche':'Rematch',
 'Entraînement':'Training','Sans points ni ticket, autant que tu veux.':'No points, no ticket, as much as you want.','Battu ✓':'Beaten ✓','À battre':'To beat','Bats le précédent':'Beat the previous one','Bats d\'abord le maître précédent':'Beat the previous master first','Petit Mochi':'Little Mochi','Tante Litchi':'Aunt Lychee','Vieux Tambour':'Old Drum','Dame Jade':'Lady Jade','Capitaine Mèche':'Captain Fuse','L\'Ancien':'The Elder',
 'Tes quatre armes et ton pouvoir. Cette bande défend aussi ton château quand on te défie.':'Your four weapons and your power. This squad also defends your castle when you are challenged.','Elle remplace laquelle ?':'Which one does it replace?','Les autres armes':'Other weapons','Ton pouvoir':'Your power','Étape #-#':'Stage #-#','Force égale pour tous : avancer dans le jeu ouvre des choix, jamais de la puissance.':'Equal strength for everyone: progress unlocks choices, never power.',
 'Choisis un pseudo pour entrer au classement.':'Pick a nickname to enter the ranking.','Tes duels te rendent visible ici, sous ton pseudo.':'Your duels make you visible here, under your nickname.','Chaque ligue donne un nouveau château, un cadeau la première fois, et du jade à la fin du mois.':'Each league gives a new castle, a gift the first time, and jade at the end of the month.','Dès # points':'From # points','Le début de la route':'Where the road begins','Cadeau reçu':'Gift received','Fin du mois':'Month end','Victoire : # jades. Défaite : # jades. Dès # victoires de suite, chaque victoire rapporte # points de plus.':'Win: # jade. Loss: # jade. From # wins in a row, each win earns # more points.',
 'Cadre « Griffe du tigre »':'Frame “Tiger claw”','Titre « Phénix des châteaux »':'Title “Castle phoenix”','Cadre « Écailles du dragon »':'Frame “Dragon scales”','Griffe du tigre':'Tiger claw','Phénix des châteaux':'Castle phoenix','Écailles du dragon':'Dragon scales','Ton château change : voici celui de ta nouvelle ligue.':'Your castle changes: here is the one from your new league.','Tu ne peux plus redescendre en dessous ce mois-ci.':'You can\'t drop below it this month.','Fin du mois de duels':'End of the duel month','Un nouveau mois commence : chacun garde la moitié de ses points.':'A new month begins: everyone keeps half of their points.','+# : marche de ligue atteinte !':'+#: league step reached!',
 'Duel amical':'Friendly duel','Abandonner':'Give up','Abandonner ?':'Give up?','Le duel sera perdu.':'The duel will be lost.','Toi':'You','Ton duel t\'attend':'Your duel is waiting','Tu as quitté le jeu en plein duel. Il reprend exactement où tu l\'as laissé.':'You left the game mid-duel. It resumes exactly where you left it.','Reprendre':'Resume',
 'À l\'attaque !':'Attack!','Chaque ennemi battu part chez l\'autre':'Every enemy you beat goes to your opponent','Palier maximum':'Maximum tier','Il faut le même palier':'They need the same tier','Palier # !':'Tier #!','Boss battu !':'Boss beaten!','Boss renvoyé au tapis !':'Boss knocked out again!','Le boss part chez lui !':'The boss goes to them!','Il te renvoie le boss !':'They send the boss to you!','Un boss arrive !':'A boss is coming!','Le premier qui le bat l\'envoie chez l\'autre':'The first to beat it sends it to the other','Dernière ligne droite !':'Final stretch!','Les ennemis grossissent à vue d\'œil':'Enemies grow stronger by the second','Il a pris le bambou doré !':'They took the golden bamboo!','+# bambous !':'+# bamboos!','Bande réveillée !':'Squad awake!','Renvoyé !':'Sent back!','−# cœurs !':'−# hearts!','−# cœur !':'−# heart!',
 'Égalité !':'Draw!','Victoire parfaite !':'Perfect win!','Victoire !':'Victory!','Défaite':'Defeat','Envoyés':'Sent','Fusions':'Merges','Durée':'Time','Maître suivant':'Next master','Rejouer':'Play again','S\'entraîner contre lui':'Train against this player','Encore un duel':'One more duel','+# points':'+# points','−# points':'−# points','Série de # victoires : +#':'# wins in a row: +#','Résultat envoyé dès que la connexion revient.':'The result will be sent once you are back online.',
 'Cette bande n\'est pas permise':'This squad isn\'t allowed','Cette revanche est déjà faite':'You already took this rematch','Attends un instant avant le prochain duel':'Wait a moment before the next duel','Cet adversaire n\'est plus disponible':'This opponent is no longer available','Ce joueur n\'a pas encore ouvert le Duel':'This player hasn\'t opened the Duel yet','Défier en duel':'Challenge to a duel','t\'a défié : ton château a tenu !':'challenged you: your castle held!','t\'a défié et a gagné':'challenged you and won','# duels reçus : ton château en a gagné #':'# duels received: your castle won #',
 'Tu n\'as pas lancé ton pouvoir. Touche le rond en bas à droite dès qu\'il brille.':'You never used your power. Tap the circle at the bottom right as soon as it glows.','Il te restait # bambous : dépense-les dès que le bouton est vert.':'You had # bamboos left: spend them as soon as the button is green.','Fusionne plus : glisse un panda sur un autre du même palier.':'Merge more: drag a panda onto another of the same tier.','Attrape le bambou doré sur la rivière : il vaut trois invocations.':'Grab the golden bamboo on the river: it is worth three summons.','Touche une arme en bas pour l\'améliorer : tous ses pandas frappent plus fort d\'un coup.':'Tap a weapon at the bottom to upgrade it: all its pandas hit harder at once.','Il bat les boss avant toi. Touche le boss pour que toute ta bande le vise.':'They beat bosses before you. Tap the boss so your whole squad targets it.','Fusionne deux pandas pareils pour garder l\'arme que tu as améliorée.':'Merge two identical pandas to keep the weapon you upgraded.','Garde ton pouvoir pour le moment où le chemin est plein, juste avant le château.':'Keep your power for when the path is full, right before the castle.',
 'Clairière suivante':'Next clearing','Pouvoir':'Power','Changer de partie':'Switch game'});
