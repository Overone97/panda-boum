// Guildes et guerre de territoire : écrans. En ligne, tout vient du serveur (panda_guild). La guerre d'essai se joue sans guilde.
const ZONES=[['Porte de l\'ouest',10],['Porte de l\'est',10],['Bambouseraie de l\'ouest',15],['Bambouseraie de l\'est',15],['Temple',25]],ZXY=[[140,455],[480,455],[120,275],[500,275],[310,128]];
const GMAX=20,WARJADE={win:60,draw:40,lose:25,npc:[40,15]};
const clsIcon=c=>`<svg class="cl" viewBox="-17 -17 34 34" aria-hidden="true"><circle r="15.500" fill="${CLSC[c]}" stroke="#2a1626" stroke-width="2.500"/><path d="${CLSD[c]}" fill="#fff" transform="scale(.78)"/></svg>`;
const FLAGS=[['#ff8a5c','#c22f3a','boss'],['#6fd08a','#1f7f56','recolte'],['#7db7ff','#2c4fb0','vitesse'],['#ffd75e','#c77a10','etoile'],['#c9a0ff','#6a35b8','pagode'],['#7fe3dc','#17757e','mine'],['#ffb3d1','#b83a78','cuisine'],['#9aa3b8','#363f5c','chasse']];
const flagPic=n=>{const [a,b,i]=FLAGS[n]||FLAGS[7],g='fl'+n;return `<svg class="flag" viewBox="-40 -44 80 92" aria-hidden="true"><defs><linearGradient id="${g}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path d="M-34 -38Q0 -28 34 -38V4Q32 32 0 44Q-32 32 -34 4Z" fill="url(#${g})" stroke="#2a1626" stroke-width="4" stroke-linejoin="round"/><path d="M-28 -31Q0 -22 28 -31V3Q26 27 0 37Q-26 27 -28 3Z" fill="none" stroke="#ffe9b0" stroke-width="2.500" opacity=".85"/><g transform="scale(.78)">${ICONS[i]}</g></svg>`};
const TORII=V('M-34 40V-14H-22V40ZM22 40V-14H34V40Z','#d8433c','#5c1420',3)+V('M-44 -12H44V-2H-44Z','#e9574b','#5c1420',3)+V('M-54 -34Q0 -20 54 -34L50 -18Q0 -8 -50 -18Z','#3d2a4a','#1d1026',3)+V('M-6 -19H6V-11H-6Z','#ffd75e','#7a4308',2);
let GU=null,trial=null;   // GU : réponse du serveur ; trial : guerre d'essai
const G_=()=>UI.trial?trial:GU&&GU.war;
const zoneOf=(l,z)=>l.filter(p=>p.z===z),fallen=(l,z)=>zoneOf(l,z).every(p=>p.down);
const zoneOpen=(l,z)=>z<2||z<4&&fallen(l,z-2)||z===4&&(fallen(l,2)||fallen(l,3));

// ── Guerre d'essai : contre des personnages du jeu, sans enjeu ──
function newTrial(){
  const f=teamForce(myTeam()),post=(z,n)=>{const team=guard(f,z,n);return {z,n,name:null,team,hp:duelHp(team),down:false}},five=()=>[0,1,2,3,4].map(z=>post(z,0));
  trial={trial:1,npc:true,k:1,left:86400,pts:0,foe_pts:123,max:8,used:0,foe:null,theirs:five(),mine:five(),log:[]};
}
function trialHit(z,n,order){
  const w=trial,p=w.theirs.find(p=>p.z===z&&p.n===n),team=myTeam(order),r=duel(team,p.team,p.hp),from=[...p.hp];
  p.hp=r.hp;p.down=r.won;w.used++;const cap=r.won&&fallen(w.theirs,z),pts=r.won?ZONES[z][1]*(cap?3:1):0;w.pts+=pts;
  return {...r,team,foe:p.team,from,pts,cap};
}

// ── Réseau ──
async function loadGuild(){
  if(NET.state!=='ok'||!myRow())return;
  try{GU=await rpc('guild');if(GU.war)GU.war.at0=Date.now();if(!GU.guild)GU.list=await rpc('guild_list');else if(GU.guild.chief&&!GU.war)GU.rivals=await rpc('rivals');warGifts()}catch(e){GU=GU||{err:1}}
  if(UI.sheet==='rang')drawSheet();
}
// Une guerre finie paie une seule fois ceux qui ont attaqué ; les gains sont fixes
function warGifts(){
  for(const w of GU.done||[])if(w.id>S.warGot){
    S.warGot=w.id;const j=w.npc?WARJADE.npc[w.win?0:1]:WARJADE[w.win?'win':w.draw?'draw':'lose'];S.jade+=j;if(w.win)giveBox();save();sfx(w.win?'win':'ui');
    modal(`<h2>${w.win?'Territoire conquis !':w.draw?'Égalité !':'Guerre perdue'}</h2><p>${w.pts} points contre ${w.foe_pts}</p><div class="big">${icon('jade')}+${j}</div>`,[['Merci !','g']]);
  }
}
const GMSG={fiche:'Choisis d\'abord un nom',deja:'Tu as déjà une guilde',pris:'Ce nom est déjà pris',inconnu:'Ce code n\'existe pas',plein:'Cette guilde est complète',chef:'Seul le chef peut lancer une guerre',encours:'Une guerre est déjà en cours',demain:'Un seul entraînement par jour',
 fini:'La guerre est finie',arrive:'Tu es arrivé pendant la guerre : tu attaqueras à la prochaine',attaques:'Tu as utilisé toutes tes attaques',tombe:'Ce poste est déjà tombé',ferme:'Fais d\'abord tomber la zone d\'avant',equipe:'Équipe au moins une arme',guilde:'Tu n\'es plus dans cette guilde'};
async function guildDo(f,a,good){
  try{const r=await rpc(f,a);if(typeof r==='string'&&r!=='ok'){sfx('no');toast(f==='war_start'&&r==='pris'?'Cette guilde vient de partir en guerre':GMSG[r])}else{sfx('win');if(good)toast(good)}await loadGuild();return r}
  catch(e){sfx('no');toast(/nom/.test(e&&e.message)?'Ce nom n\'est pas possible':'Connexion impossible, réessaie plus tard')}
}

// ── Écrans ──
const mini=(t,hp)=>`<div class="team">${t.map((f,i)=>`<div class="tm ${hp&&hp[i]<=0?'ko':''}" style="background:${TIERBG[SKIN[f.s].t-1]}">${clsIcon(clsOf(f.w))}${pandaPic(f.s,78)}<div>${weaponPic(f.w,74)}</div><em>${f.l+10}</em>${hp?`<span class="pb"><i style="width:${hp[i]/(duelPow(f.l)*4)*100}%"></i></span>`:''}</div>`).join('')}</div>`;
const RULE3=`<div class="stat tri3"><span>${[0,1,2].map(c=>clsIcon(c)+CLS[c]).join('</span><span>')}</span></div>`;
function mapHtml(w){
  const def=UI.wside&&!w.trial,l=def?w.mine:w.theirs,bam=rich(bambooSVG(WORLDS[0].bam,WORLDS[0].ex)),path=(a,b,o)=>`<path d="M${ZXY[a]}Q${(ZXY[a][0]+ZXY[b][0])/2+(ZXY[a][0]<310?-26:26)} ${(ZXY[a][1]+ZXY[b][1])/2} ${ZXY[b]}" class="${o?'op':''}"/>`;
  const art=z=>z<2?`<g transform="scale(1.35)">${TORII}</g>`:z<4?[-44,34,-6].map((x,i)=>`<g transform="translate(${x},${46+i*8}) scale(${.5+i*.06})">${bam}</g>`).join(''):`<g transform="scale(2.7)">${ICONS.pagode}</g>`;
  return `<div class="wmap ${def?'def':''}"><svg viewBox="0 0 620 570"><defs><radialGradient id="wsol" cy=".4"><stop stop-color="#b9dd7a"/><stop offset="1" stop-color="#7fb24e"/></radialGradient></defs>
   <path d="M60 150Q90 30 310 26Q540 30 566 160Q600 300 580 440Q560 552 310 552Q60 552 40 440Q14 290 60 150Z" fill="#5a4a7e" transform="translate(0,16)"/><path d="M60 150Q90 30 310 26Q540 30 566 160Q600 300 580 440Q560 552 310 552Q60 552 40 440Q14 290 60 150Z" fill="url(#wsol)" stroke="#2a1626" stroke-width="5"/>
   <path d="M250 300Q310 262 372 300Q400 350 350 384Q300 408 254 376Q222 340 250 300Z" fill="#6cc4e8" stroke="#3d7fa8" stroke-width="5"/><path d="M276 322q18 -10 36 0M300 352q18 -10 36 0" fill="none" stroke="#d9f4ff" stroke-width="5" stroke-linecap="round"/>
   <g class="ways">${path(0,2,fallen(l,0))}${path(1,3,fallen(l,1))}${path(2,4,fallen(l,2))}${path(3,4,fallen(l,3))}</g>
   ${[4,2,3,0,1].map(z=>`<g transform="translate(${ZXY[z]})" class="${fallen(l,z)?'down':!zoneOpen(l,z)?'shut':''}"><ellipse cy="${z===4?84:58}" rx="${z===4?92:78}" ry="20" fill="rgba(42,22,38,.25)"/>${art(z)}</g>`).join('')}</svg>
   ${ZONES.map((o,z)=>{const p=zoneOf(l,z),d=p.filter(x=>x.down).length,open=zoneOpen(l,z);return `<button class="zone ${d===p.length?'won':open?'live':''}" data-a="wzone" data-v="${z}" style="left:${ZXY[z][0]/6.2}%;top:${(ZXY[z][1]+(z===4?92:66))/5.7}%"><b>${o[0]}</b>${d===p.length?(def?'Perdu':'Conquis ✓'):open?`${p.length-d} / ${p.length}`:icon('cadenas',22)}</button>`}).join('')}</div>`;
}
function warHtml(w){
  const left=w.max-w.used,g=GU&&GU.guild,foe=w.foe?`<b data-n="foe"></b>${w.foe.bot?BOT:''}`:'<b>Vieux Bambou</b>';
  return `<div class="versus"><div>${flagPic(w.trial?3:g.flag)}${w.trial?'<b>Ta guilde</b>':'<b data-n="gname"></b>'}<span>${w.pts}</span></div><i>contre</i><div>${flagPic(w.foe?w.foe.flag:7)}${foe}<span>${w.foe_pts}</span></div></div>
   <div class="stat">${w.trial?'Guerre d\'essai, contre des personnages du jeu':`Fin de la guerre dans ${clock(w.left-(Date.now()-w.at0)/1000)}`}${w.npc?`<br>Score à battre : ${w.foe_pts}`:''}</div>
   ${w.trial?'':`<div class="tabs in"><button data-a="wside" data-v="0" class="${UI.wside?'':'on'}">Attaquer</button><button data-a="wside" data-v="1" class="${UI.wside?'on':''}">Défense</button></div>`}
   ${mapHtml(w)}<div class="stat">${w.late?GMSG.arrive:`Attaques restantes : ${Math.max(0,left)} sur ${w.max}`}</div>${w.foe&&!w.foe.bot?'<div style="text-align:center"><button class="btn" data-a="greport">Signaler ce nom</button></div>':''}
   ${(w.log||[]).length?`<h3>Dernières attaques</h3>${w.log.map((x,i)=>`<div class="row log ${x.us?'':'foe'}"><div><b data-l="${i}"></b>${ZONES[x.z][0]}</div><span class="rw">${x.won?`+${x.pts}`:'Repoussé'}</span></div>`).join('')}`:''}`;
}
const HOWTO=`<p>Chaque guilde garde 5 zones. Fais tomber une porte pour ouvrir la bambouseraie, puis le temple. Les dégâts restent : si tu perds, le suivant finit le travail.</p><p>Rapide bat Explosif, Explosif bat Perçant, Perçant bat Rapide : 50\u00a0% de dégâts en plus.</p>`;
const trialBtn=()=>`<div style="text-align:center"><button class="btn" data-a="trial">Guerre d'essai</button></div>`;
function guildHtml(){
  if(UI.trial)return `${warHtml(trial)}${HOWTO}<div style="text-align:center"><button class="btn" data-a="trialoff">Quitter l'essai</button></div>`;
  const head='<div class="stat">Forme une guilde de 20 pandas au plus, et pars à la conquête du territoire d\'une autre guilde.</div>';
  if(NET.state==='absent')return `${head}<div class="hero podium">${flagPic(4)}</div><p>Les guildes marchent sur la page web du jeu, pas dans cet aperçu. Tu peux déjà essayer une guerre ici.</p>${trialBtn()}${HOWTO}`;
  if(!myRow())return `${head}<div class="hero podium">${flagPic(4)}</div>${wait()}<div style="text-align:center"><button class="btn g play" data-a="join">Choisir un nom</button></div>${trialBtn()}${HOWTO}`;
  if(!GU||GU.err)return `${head}<p>${GU?'Connexion impossible, réessaie plus tard':'Connexion…'}</p>${trialBtn()}`;
  const g=GU.guild;
  if(!g)return `${head}<div style="text-align:center"><button class="btn g" data-a="gnew">Créer une guilde</button><button class="btn" data-a="gcode">Entrer un code</button></div>
   ${(GU.list||[]).length?`<h3>Guildes ouvertes</h3>${GU.list.map((x,i)=>`<div class="row gl">${flagPic(x.flag)}<div><b data-g="${i}"></b>${x.bot?BOT:''}Force ${x.force} · ${x.n} sur ${GMAX}</div><button class="btn g" data-a="gjoin" data-v="${x.code}">Rejoindre</button></div>`).join('')}`:''}${trialBtn()}${HOWTO}`;
  const me=g.members.find(m=>m.me);
  return `<div class="row gl big2">${flagPic(g.flag)}<div><b data-n="gname"></b>Force ${g.force} · Trophées : ${g.trophies}<br>Victoires : ${g.wins}</div>${g.chief?'<button class="btn" data-a="gset">Régler</button>':''}</div>
   <div style="text-align:center"><button class="btn g ${unread(null)?'dot':''}" data-a="gchat">Discussion de guilde</button></div>
   ${GU.war?warHtml(GU.war):g.chief?`<h3>Défier une guilde</h3>${(GU.rivals||[]).map((x,i)=>`<div class="row gl">${flagPic(x.flag)}<div><b data-r="${i}"></b>${x.bot?BOT:''}Force ${x.force} · ${x.n} sur ${GMAX}</div><button class="btn r" data-a="gwar" data-v="${x.code}">Défier</button></div>`).join('')||'<p>Aucune guilde de ta force n\'est libre en ce moment.</p>'}
    <div class="row gl">${flagPic(7)}<div><b>Vieux Bambou</b>Personnages du jeu, une fois par jour</div><button class="btn r" data-a="gwar" data-v="">Défier</button></div>`:'<div class="stat">Pas de guerre en cours. Ton chef choisit le prochain adversaire.</div>'}
   <h3>Ton équipe de défense</h3>${GU.def?mini(GU.def):''}<p>Elle garde une zone à ta place pendant les guerres.</p><div style="text-align:center"><button class="btn" data-a="gdef">Mettre mon équipe actuelle</button></div>
   <h3>Membres : ${g.members.length} sur ${GMAX}</h3>${g.members.map((m,i)=>`<div class="row rk ${m.me?'done':''}">${m.on?'<i class="onl"></i>':''}<div data-a="prof" data-v="${m.code}"><b data-m2="${i}"></b>${m.bot?BOT:''}${m.chief?'Chef · ':''}Force ${m.force}</div>${me.chief&&!m.me?`<button class="off1" data-a="gkick" data-v="${i}" aria-label="Retirer"></button>`:''}</div>`).join('')}
   <div class="row"><div><b>Code de la guilde</b><span class="code">${g.code}</span></div><button class="btn g" data-a="ginvite">Inviter</button></div>${HOWTO}
   <div style="text-align:center"><button class="btn r" data-a="gleave">Quitter la guilde</button></div>`;
}
// Noms posés comme du texte, jamais lus comme du code
function fillGuild(){
  const q=(s,f)=>document.querySelectorAll(s).forEach(e=>{e.textContent=f(e)}),w=G_(),g=GU&&GU.guild;
  if(g)q('#sheet [data-n=gname]',()=>g.name);if(w&&w.foe)q('#sheet [data-n=foe]',()=>w.foe.name);
  if(GU){q('#sheet [data-g]',e=>GU.list[e.dataset.g].name);q('#sheet [data-r]',e=>GU.rivals[e.dataset.r].name);q('#sheet [data-m2]',e=>g.members[e.dataset.m2].name)}
  if(w)q('#sheet [data-l]',e=>w.log[e.dataset.l].name);
}
function zoneModal(z){
  const w=G_(),def=UI.wside&&!w.trial,l=def?w.mine:w.theirs,p=zoneOf(l,z),open=zoneOpen(l,z),can=!def&&open&&w.used<w.max&&!w.late;sfx('ui');
  modal(`<h2>${ZONES[z][0]}</h2><p>${ZONES[z][1]} points par poste, ${ZONES[z][1]*2} de plus pour la zone entière.</p>${open?'':`<p>${GMSG.ferme}</p>`}<div class="posts">${p.map((x,i)=>`<div class="post ${x.down?'down':''}"><header><b data-p="${i}"></b>${x.bot?BOT:''}${x.down?'Tombé':can?`<button class="btn r" data-go="${i}">Attaquer</button>`:''}</header>${mini(x.team,x.hp)}</div>`).join('')}</div>`,[['Fermer','']]);
  document.querySelectorAll('#modal [data-p]').forEach(e=>{e.textContent=p[e.dataset.p].name||tr('Gardien')});
  document.querySelectorAll('#modal [data-go]').forEach(e=>on(e,()=>{$('#modal').classList.remove('on');attackModal(p[e.dataset.go])}));
}
// Avant l'attaque : l'ordre compte, chaque panda vise d'abord celui d'en face
function attackModal(p){
  let ord=[0,1,2,3].filter(i=>S.eq[i]),sel=-1,busy=false;
  const lane=()=>{const t=myTeam(ord);return `<div class="lane">${[0,1,2,3].map(i=>{const f=t[i],j=p.hp[i]>0?i:p.hp.findIndex(h=>h>0),e=p.team[j];if(!f)return '<i></i>';const a=clsOf(f.w),b=clsOf(e.w);return `<i class="${beats(a,b)?'adv':beats(b,a)?'dis':''}">${beats(a,b)?'Avantage':beats(b,a)?'Faible':'Égal'}</i>`}).join('')}</div>${mini(t)}`};
  const draw=()=>{const e=$('#lane');if(!e)return;e.innerHTML=trHTML(lane());e.querySelectorAll('.tm').forEach((c,i)=>{c.classList.toggle('sel',i===sel);on(c,()=>{sfx('ui');if(sel<0)sel=i;else{[ord[sel],ord[i]]=[ord[i],ord[sel]];sel=-1}draw()})})};
  const go=async()=>{
    if(busy)return;busy=true;let r;const free=UI.trial;
    if(p.spar&&p.local)r={...duel(myTeam(ord),p.team,p.hp),team:myTeam(ord),foe:p.team,from:p.hp,pts:0};else if(free)r=trialHit(p.z,p.n,ord);
    else try{if(!await push())await syncSave();r=await(p.spar?rpc('spar',{p_id:p.spar.pid,p_order:ord}):rpc('attack',{p_zone:p.z,p_n:p.n,p_order:ord}))}catch(e){sfx('no');toast('Connexion impossible, réessaie plus tard');return}
    if(r.no){sfx('no');toast(GMSG[r.no]);loadGuild();return}if(p.spar)r.spar=p.spar;
    closeSheet();startDuel(r,free);hud(true);
  };
  modal(`<h2>À l'attaque !</h2>${mini(p.team,p.hp)}<div id="lane"></div><p>Touche deux pandas pour les échanger.</p>${RULE3}`,[['Attaquer','r',go],['Annuler','']]);draw();
}
function duelOver(o){
  const r=o.r,left=r.hp.reduce((a,b)=>a+b,0)/duelHp(r.foe).reduce((a,b)=>a+b,0),back=()=>{startStage();UI.ftab=2;openSheet('rang')};if(r.spar){sparOver(o);return}
  modal(o.win?`<h2>${r.cap?'Zone conquise !':'Poste gagné !'}</h2><div class="big">+${r.pts}</div><p>points pour ta guilde</p>`:`<h2>Repoussé…</h2><p>Il leur reste ${Math.ceil(left*100)} % de vie. Les dégâts restent pour la prochaine attaque.</p>`,[['Retour à la carte','g',back]]);
}
function guildForm(){
  let fl=0;modal(`<h2>Ta guilde</h2>${field('gnom','','3 à 16 lettres',16)}<div class="flags">${FLAGS.map((_,i)=>`<button data-f="${i}" class="${i?'':'sel'}">${flagPic(i)}</button>`).join('')}</div>`,[['Créer','g',()=>{const n=$('#gnom').value.trim();if(n.length<3||n.length>16||/[<>&"@/\\]/.test(n)){sfx('no');toast('Il faut 3 à 16 lettres, sans symbole');guildForm();return}guildDo('guild_new',{p_name:n,p_flag:fl},'Guilde créée !')}],['Fermer','']]);
  $('#gnom').style.textTransform='none';const b=[...document.querySelectorAll('#modal [data-f]')];b.forEach(e=>on(e,()=>{fl=+e.dataset.f;sfx('ui');b.forEach(x=>x.classList.toggle('sel',x===e))}));
}
const sure=(t,p,b,f)=>modal(`<h2>${t}</h2><p>${p}</p>`,[['Annuler',''],[b,'r',f]]);
Object.assign(ACT,{
 trial(){sfx('ui');newTrial();UI.trial=true;UI.wside=0;drawSheet()},
 trialoff(){sfx('ui');UI.trial=false;drawSheet()},
 wside(v){UI.wside=+v;sfx('ui');drawSheet()},
 wzone(z){zoneModal(+z)},
 gnew(){sfx('ui');guildForm()},
 gcode(){sfx('ui');modal(`<h2>Code de la guilde</h2>${field('gcod','','6 caractères',6)}`,[['Rejoindre','g',()=>guildDo('guild_join',{p_code:$('#gcod').value.trim()},'Bienvenue dans la guilde !')],['Fermer','']])},
 gjoin(c){guildDo('guild_join',{p_code:c},'Bienvenue dans la guilde !')},
 gwar(c){guildDo('war_start',{p_code:c||null},'La guerre commence !')},
 async gdef(){try{await push()}catch(e){}guildDo('guild_def',{p_order:null},'Défense enregistrée')},
 gkick(i){const m=GU.guild.members[+i];sure('Retirer ce membre ?','Il pourra rejoindre une autre guilde.','Retirer',()=>guildDo('guild_kick',{p_code:m.code}))},
 gleave(){sure('Quitter la guilde ?','Tu ne pourras plus attaquer dans la guerre en cours.','Quitter',()=>guildDo('guild_leave',{}))},
 gset(){const g=GU.guild;sfx('ui');modal(`<h2>Régler la guilde</h2><div class="flags">${FLAGS.map((_,i)=>`<button data-f="${i}" class="${i===g.flag?'sel':''}">${flagPic(i)}</button>`).join('')}</div><p>${g.open?'Tout le monde peut rejoindre la guilde.':'Il faut le code pour rejoindre la guilde.'}</p>`,[[g.open?'Fermer aux inconnus':'Ouvrir à tous','',()=>guildDo('guild_set',{p_open:!g.open,p_flag:null})],['Terminé','g']]);
  const b=[...document.querySelectorAll('#modal [data-f]')];b.forEach(e=>on(e,()=>{b.forEach(x=>x.classList.toggle('sel',x===e));guildDo('guild_set',{p_open:null,p_flag:+e.dataset.f})}))},
 greport(){sure('Signaler ce nom ?','S\'il est insultant ou choquant, il sera caché après plusieurs signalements.','Signaler',()=>guildDo('guild_report',{p_code:GU.war.foe.code},'Merci, c\'est noté'))},
 async ginvite(){const url=pageUrl()+'?guilde='+GU.guild.code,text=tr('Rejoins ma guilde sur Bamboo Brigade !');
  try{if(navigator.share)await navigator.share({title:'Bamboo Brigade',text,url});else{await navigator.clipboard.writeText(url);toast('Lien copié !')}}catch(e){if(e.name!=='AbortError')toast('Donne le code à tes amis')}}
});
Object.assign(EN,{
 'Guilde':'Guild','Porte de l\'ouest':'West gate','Porte de l\'est':'East gate','Bambouseraie de l\'ouest':'West bamboo grove','Bambouseraie de l\'est':'East bamboo grove','Temple':'Temple','Rapide':'Fast','Perçant':'Piercing','Explosif':'Explosive',
 'Territoire conquis !':'Territory conquered!','Égalité !':'It\'s a draw!','Guerre perdue':'War lost','# points contre #':'# points to #','Merci !':'Thanks!','Tu as déjà une guilde':'You already have a guild','Ce nom est déjà pris':'This name is taken','Cette guilde est complète':'This guild is full','Seul le chef peut lancer une guerre':'Only the leader can start a war','Une guerre est déjà en cours':'A war is already on','Un seul entraînement par jour':'One training war per day',
 'La guerre est finie':'The war is over','Tu es arrivé pendant la guerre':'You joined during the war','tu attaqueras à la prochaine':'you can attack in the next one','Tu as utilisé toutes tes attaques':'You have used all your attacks','Ce poste est déjà tombé':'This post has already fallen','Fais d\'abord tomber la zone d\'avant':'Take the zone before it first','Équipe au moins une arme':'Equip at least one weapon','Tu n\'es plus dans cette guilde':'You are no longer in this guild',
 'Cette guilde vient de partir en guerre':'This guild just went to war','Ce nom n\'est pas possible':'This name isn\'t allowed','Perdu':'Lost','Conquis':'Taken','Vieux Bambou':'Old Bamboo','Ta guilde':'Your guild','contre':'vs','Guerre d\'essai, contre des personnages du jeu':'Trial war, against game characters','Fin de la guerre dans #':'War ends in #','Score à battre':'Score to beat','Attaquer':'Attack','Défense':'Defence',
 'Attaques restantes':'Attacks left','# sur #':'# of #','# sur':'# of','Dernières attaques':'Latest attacks','Repoussé':'Held off','Chaque guilde garde # zones. Fais tomber une porte pour ouvrir la bambouseraie, puis le temple. Les dégâts restent : si tu perds, le suivant finit le travail.':'Each guild holds # zones. Take a gate to open the bamboo grove, then the temple. Damage stays: if you lose, the next player finishes the job.',
 'Rapide bat Explosif, Explosif bat Perçant, Perçant bat Rapide : # de dégâts en plus.':'Fast beats Explosive, Explosive beats Piercing, Piercing beats Fast: # more damage.','Guerre d\'essai':'Trial war','Quitter l\'essai':'Leave the trial','Forme une guilde de # pandas au plus, et pars à la conquête du territoire d\'une autre guilde.':'Form a guild of up to # pandas and conquer another guild\'s territory.',
 'Les guildes marchent sur la page web du jeu, pas dans cet aperçu. Tu peux déjà essayer une guerre ici.':'Guilds work on the game\'s web page, not in this preview. You can already try a war here.','Choisir un nom':'Pick a name','Créer une guilde':'Create a guild','Guildes ouvertes':'Open guilds','Force #':'Strength #','Trophées':'Trophies','Victoires':'Wins','Régler':'Settings','Défier une guilde':'Challenge a guild','Défier':'Challenge',
 'Aucune guilde de ta force n\'est libre en ce moment.':'No guild of your strength is free right now.','Personnages du jeu, une fois par jour':'Game characters, once a day','Pas de guerre en cours. Ton chef choisit le prochain adversaire.':'No war right now. Your leader picks the next opponent.','Ton équipe de défense':'Your defence team','Elle garde une zone à ta place pendant les guerres.':'It holds a zone for you during wars.','Mettre mon équipe actuelle':'Use my current team',
 'Membres':'Members','Chef':'Leader','Code de la guilde':'Guild code','Quitter la guilde':'Leave guild','# points par poste, # de plus pour la zone entière.':'# points per post, # more for the whole zone.','Tombé':'Fallen','Gardien':'Guardian','Avantage':'Strong','Faible':'Weak','Égal':'Even','À l\'attaque !':'Attack!','Touche l\'écran pour accélérer':'Tap the screen to speed up','Touche deux pandas pour les échanger.':'Tap two pandas to swap them.','Annuler':'Cancel',
 'Zone conquise !':'Zone taken!','Poste gagné !':'Post taken!','points pour ta guilde':'points for your guild','Repoussé…':'Held off…','Il leur reste # de vie. Les dégâts restent pour la prochaine attaque.':'They have # health left. The damage stays for the next attack.','Retour à la carte':'Back to the map','# à # lettres':'# to # letters','Créer':'Create','Guilde créée !':'Guild created!','Bienvenue dans la guilde !':'Welcome to the guild!','La guerre commence !':'The war begins!','Défense enregistrée':'Defence saved',
 'Retirer ce membre ?':'Remove this member?','Il pourra rejoindre une autre guilde.':'They can join another guild.','Quitter la guilde ?':'Leave the guild?','Tu ne pourras plus attaquer dans la guerre en cours.':'You won\'t be able to attack in the current war.','Quitter':'Leave','Régler la guilde':'Guild settings','Tout le monde peut rejoindre la guilde.':'Anyone can join the guild.','Il faut le code pour rejoindre la guilde.':'A code is needed to join the guild.','Fermer aux inconnus':'Close to strangers','Ouvrir à tous':'Open to all','Terminé':'Done',
 'Signaler ce nom ?':'Report this name?','S\'il est insultant ou choquant, il sera caché après plusieurs signalements.':'If it is offensive, it will be hidden after several reports.','Signaler':'Report','Signaler ce nom':'Report this name','Merci, c\'est noté':'Thanks, noted','Rejoins ma guilde sur Bamboo Brigade !':'Join my guild on Bamboo Brigade!','Donne le code à tes amis':'Give the code to your friends','Guerre de territoire':'Territory war','Une guilde t\'invite !':'A guild invited you!','Pars à la conquête du territoire avec elle.':'Conquer the territory with them.'
});
