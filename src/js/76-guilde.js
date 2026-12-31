// Guildes et Chasse au Titan : écrans. En ligne, tout vient du serveur (panda_guild). Le combat d'essai se joue sans guilde.
const GMAX=20;
const clsIcon=c=>`<svg class="cl" viewBox="-17 -17 34 34" aria-hidden="true"><circle r="15.500" fill="${CLSC[c]}" stroke="#2a1626" stroke-width="2.500"/><path d="${CLSD[c]}" fill="#fff" transform="scale(.78)"/></svg>`;
const FLAGS=[['#ff8a5c','#c22f3a','boss'],['#6fd08a','#1f7f56','recolte'],['#7db7ff','#2c4fb0','vitesse'],['#ffd75e','#c77a10','etoile'],['#c9a0ff','#6a35b8','pagode'],['#7fe3dc','#17757e','mine'],['#ffb3d1','#b83a78','cuisine'],['#9aa3b8','#363f5c','chasse']];
const flagPic=n=>{const [a,b,i]=FLAGS[n]||FLAGS[7],g='fl'+n;return `<svg class="flag" viewBox="-40 -44 80 92" aria-hidden="true"><defs><linearGradient id="${g}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path d="M-34 -38Q0 -28 34 -38V4Q32 32 0 44Q-32 32 -34 4Z" fill="url(#${g})" stroke="#2a1626" stroke-width="4" stroke-linejoin="round"/><path d="M-28 -31Q0 -22 28 -31V3Q26 27 0 37Q-26 27 -28 3Z" fill="none" stroke="#ffe9b0" stroke-width="2.500" opacity=".85"/><g transform="scale(.78)">${pateImg('i_'+i)||ICONS[i]}</g></svg>`};
let GU=null;   // réponse du serveur

// ── Réseau ──
async function loadGuild(){
  if(NET.state!=='ok'||!myRow())return;
  try{GU=await rpc('guild');if(GU.gt)GU.gt.at0=Date.now();mainS().guN=GU.guild?GU.guild.level:1;if(!GU.guild)GU.list=await rpc('guild_list');if(!SAI.on)cadeauxTitan();if(GU.guild)await loadCite()}catch(e){GU=GU||{err:1}}
  if(UI.sheet==='rang')drawSheet();
}
// Cadeaux : chaque pièce d'armure tombée paie une fois toute la guilde, et le Titan vaincu paie ceux qui l'ont frappé. Annoncés dès l'arrivée dans le jeu
function cadeauxTitan(){
  const L=[],sum={jade:0,seal:0,box:0},add=g=>{for(const k in g)sum[k]+=g[k]},vus=S.gtGot=S.gtGot||{};let won=0;vieuxCadeaux(add);
  for(const c of GU.titans||[]){
    const got=vus[c.id]=vus[c.id]||[0,0],n=piecesTombees(c.dealt,c.hp);
    for(let i=got[0];i<n;i++)if(TPIECES[i][2]*c.hp>c.since||!c.since){add(TPIECES[i][3]);L.push(i)}got[0]=Math.max(got[0],n);
    if(c.done&&!got[1]){got[1]=1;if(c.won&&c.mine>0){add(TPRIX.vaincu);won=Math.max(won,c.lv)}}
  }
  const ids=Object.keys(vus).map(Number).sort((a,b)=>b-a);for(const i of ids.slice(60))delete vus[i];
  if(!sum.jade)return;
  S.jade+=sum.jade;noteJade('titan');S.seal+=sum.seal;for(let i=0;i<sum.box;i++)giveBox();save();sfx('win');
  modal(`<h2>${won?`Titan niveau ${won} vaincu !`:'Le Titan perd son armure !'}</h2><p>${won?'Ta guilde gagne un niveau. Le prochain Titan sera plus fort.':'Ta guilde a brisé des pièces. Chaque membre reçoit un cadeau.'}</p>
   ${L.length?`<div class="tarm g">${L.slice(-6).map(i=>`<span>${pieceIco(TPIECES[i][0])}</span>`).join('')}</div>`:''}<div class="both huge">${cur('jade',sum.jade)}${sum.seal?cur('seal',sum.seal):''}${sum.box?`<span class="price">${icon('coffre')}${sum.box}</span>`:''}</div>`,[['Merci !','g',()=>sfx('jade')]]);
}
// Les derniers cadeaux de la chasse de 24 heures (avant la v0.55), toujours dus
function vieuxCadeaux(add){
  for(const c of GU.chasses||[]){
    const got=S.titGot[c.id]=S.titGot[c.id]||[0,0],n=TVIEUX.filter(p=>c.pts>=p[0]*c.goal).length;
    for(let i=got[0];i<n;i++)add({jade:TVIEUX[i][1],seal:TVIEUX[i][2],box:TVIEUX[i][3]});got[0]=Math.max(got[0],n);
    if(!got[1]){got[1]=1;if(c.played)add(TVPRIX[c.npc?(c.win?'npcwin':'npclose'):c.win?'win':c.draw?'draw':'lose'])}
  }
}
const GMSG={fiche:'Choisis d\'abord un pseudo',deja:'Tu as déjà une guilde',pris:'Ce nom est déjà pris',inconnu:'Ce code n\'existe pas',plein:'Cette guilde est complète',
 fini:'Cet essai est déjà fini',essais:'Tu as utilisé tes 3 essais du jour',temps:'Cet essai a été interrompu trop longtemps',equipe:'Équipe au moins une arme',guilde:'Tu n\'es plus dans cette guilde'};
async function guildDo(f,a,good){
  try{const r=await rpc(f,a);if(typeof r==='string'&&r!=='ok'){sfx('no');toast(GMSG[r])}else{sfx('win');if(good)toast(good)}await loadGuild();return r}
  catch(e){sfx('no');toast(/nom/.test(e&&e.message)?'Ce nom n\'est pas possible':'Connexion impossible, réessaie plus tard')}
}

// ── Écrans ──
const mini=(t,hp)=>`<div class="team">${t.map((f,i)=>`<div class="tm ${hp&&hp[i]<=0?'ko':''}" style="background:${TIERBG[SKIN[f.s].t-1]}">${clsIcon(clsOf(f.w))}${pandaPic(f.s,78)}<div>${weaponPic(f.w,74)}</div><em>${f.l+10}</em>${hp?`<span class="pb"><i style="width:${hp[i]/(duelPow(f.l)*4)*100}%"></i></span>`:''}</div>`).join('')}</div>`;
const RULE3=`<div class="stat tri3"><span>${[0,1,2].map(c=>clsIcon(c)+CLS[c]).join('</span><span>')}</span></div>`;
// Le Titan en portrait dans sa salle, avec les pièces d'armure qui lui restent
function titanPic(p){
  const K=['halo','dos','torse','*plastron','brasg','*epauleg','brasd','*epauled','tete','*casque','avantg','*gantg','avantd','*gantd'],W=1040,H=1000;
  return `<div class="tpic">${K.filter(k=>k[0]!=='*'||TPIECES.findIndex(o=>o[0]===k.slice(1))>=p).map(k=>{const n='tt_'+k.replace('*','p_'),b=PATE[n];return b?`<img src="${pateUrl(n)}" alt="" draggable="false" style="left:${(b[0]+W/2)/W*100}%;top:${(b[1]+H-60)/H*100}%;width:${b[2]/W*100}%">`:''}).join('')}</div>`;
}
const giftHtml=g=>['jade','seal'].filter(k=>g[k]).map(k=>cur(k,g[k])).join('')+(g.box?`<span class="price">${icon('coffre')}</span>`:'');
function titanHtml(w){
  const left=TITAN.tries-w.used,n=piecesTombees(w.dealt,w.hp),fa=TFAIBLE[w.weak],bon=S.eq.filter(k=>k&&fa.includes(wpn(k).t)).length,x=w.next;
  return `<div class="versus seul"><div><b>Titan niveau ${w.lv}</b><span>${fmt(w.hp-w.dealt)}</span><i>points de vie sur ${fmt(w.hp)}</i></div>
   <div class="tbars"><div class="tbar foe"><i style="width:${Math.max(1.5,100-w.dealt/w.hp*100)}%"></i>${TPIECES.map((p,i)=>`<em class="${i<n?'ok':''}" style="left:${100-p[2]*100}%"></em>`).join('')}</div></div></div>
   <div style="text-align:center">${left>0?`<button class="btn r play" data-a="frappe">Frapper le Titan</button><div class="stat">Essais du jour : ${left} sur ${TITAN.tries} · Il s'enfuit dans ${jours(w.left-(Date.now()-w.at0)/1000)}</div>`:'<p>Tu as utilisé tes 3 essais du jour. Le Titan reste blessé : reviens demain !</p>'}</div>
   ${titanPic(n)}
   <div class="row tfa">${fa.map(t=>weaponPic(t+'_'+Math.max(bestTier(),t==='fusee'?4:t==='dragon'?8:0),16)).join('')}<div><b>Faiblesse du jour</b>${fa.map(t=>`<span>${WTYPES[t].n}</span>`).join(', ')} : dégâts ×1,5<br>Dans ta bande : ${bon} sur ${squad()}</div>${SAI.on?'':'<button class="btn" data-a="tarmes">Armes</button>'}</div>
   <div class="row gl">${x?flagPic(x.flag):icon('coupe')}<div><b>Ta guilde : ${w.pos} sur ${w.total}</b>${x?`À dépasser : <span data-n="foe"></span>${x.bot?BOT:''}<br>${x.best?`Titan niveau ${x.best} vaincu`:'Aucun Titan vaincu'}`:'Aucune guilde devant toi !'}</div><button class="btn" data-a="gtop">Classement</button></div>
   <h3>Armure du Titan</h3><div class="stat">Chaque pièce brisée donne un cadeau à toute la guilde.</div><div class="tgifts">${TPIECES.map((p,i)=>`<div class="${i<n?'ok':''}"><span>${pieceIco(p[0])}</span><b>${p[1]}</b><div>${giftHtml(p[3])}</div><small>${i<n?'Brisé ✓':fmt(p[2]*w.hp-w.dealt)}</small></div>`).join('')}</div>
   <div class="row"><div><b>Titan vaincu</b>Pour tous ceux qui l'ont frappé</div><div class="both">${giftHtml(TPRIX.vaincu)}</div></div>
   <h3>Qui l'a frappé</h3>${(w.tops||[]).map((x,i)=>`<div class="row rk ${x.me?'done':''}"><i>${i+1}</i><div><b data-t="${i}"></b>${x.bot?BOT:''}${x.n>1?x.n+' essais':'1 essai'}</div><span class="rw">${fmt(x.dmg)}</span></div>`).join('')||'<p>Personne n\'a encore frappé. À toi l\'honneur !</p>'}
   ${(w.log||[]).length?`<h3>Derniers coups</h3>${w.log.map((x,i)=>`<div class="row log"><div><b data-l="${i}"></b>${x.ago<60?'À l\'instant':`Il y a ${clock(x.ago)}`}</div><span class="rw">${fmt(x.dmg)}</span></div>`).join('')}`:''}`;
}
const HOWTO=`<p>Le Titan reste blessé entre les essais : chaque membre a 3 essais de 30 secondes par jour, et tous les dégâts s'additionnent.</p><p>Vaincu, il revient plus fort et ta guilde gagne un niveau. Après 7 jours, il s'enfuit et revient un peu plus faible.</p><p>Touche les runes, esquive ses poings, casse sa boule : ton élan monte jusqu'à doubler tes dégâts.</p>`;
const trialBtn=()=>`<div style="text-align:center"><button class="btn" data-a="trial">Combat d'essai</button></div>`;
function guildHtml(){
  const head='<div class="stat">Forme une guilde de 20 pandas au plus, et terrassez ensemble des Titans de plus en plus forts.</div>'+titanPic(0);
  if(NET.state==='absent')return `${head}<p>Les guildes marchent sur la page web du jeu, pas dans cet aperçu. Tu peux déjà affronter le Titan ici.</p>${trialBtn()}${HOWTO}`;
  if(!myRow())return `${head}${wait()}<div style="text-align:center"><button class="btn g play" data-a="join">Choisir mon pseudo</button></div>${trialBtn()}${HOWTO}`;
  if(!GU||GU.err)return `${head}<p>${GU?'Connexion impossible, réessaie plus tard':'Connexion…'}</p>${trialBtn()}`;
  const g=GU.guild;
  if(!g)return `${head}<div style="text-align:center"><button class="btn g" data-a="gnew">Créer une guilde</button><button class="btn" data-a="gcode">Entrer un code</button></div>
   ${(GU.list||[]).length?`<h3>Guildes ouvertes</h3>${GU.list.map((x,i)=>`<div class="row gl">${flagPic(x.flag)}<div><b data-g="${i}"></b>${x.bot?BOT:''}Force ${x.force} · ${x.n} sur ${GMAX}</div><button class="btn g" data-a="gjoin" data-v="${x.code}">Rejoindre</button></div>`).join('')}`:''}${trialBtn()}${HOWTO}`;
  const me=g.members.find(m=>m.me);
  return `<div class="row gl big2">${flagPic(g.flag)}<div><b data-n="gname"></b>Guilde niveau ${g.level} · Force ${g.force}<br>${guildBonus()?`Récolte +${Math.round(guildBonus()*100)}\u00a0% grâce à la guilde`:'Un Titan vaincu : +2\u00a0% de récolte'}</div>${g.chief?'<button class="btn" data-a="gset">Régler</button>':''}</div>
   <div style="text-align:center"><button class="btn g ${unread(null)?'dot':''}" data-a="gchat">Discussion de guilde</button></div>
   ${citeCarte()}
   ${GU.gt?titanHtml(GU.gt):''}${trialBtn()}
   <h3>Membres : ${g.members.length} sur ${GMAX}</h3>${g.members.map((m,i)=>`<div class="row rk ${m.me?'done':''}">${m.on?'<i class="onl"></i>':''}<div data-a="prof" data-v="${m.code}"><b data-m2="${i}"></b>${m.bot?BOT:''}${m.chief?'Chef · ':''}Force ${m.force}</div>${me.chief&&!m.me?`<button class="off1" data-a="gkick" data-v="${i}" aria-label="Retirer"></button>`:''}</div>`).join('')}
   <div class="row"><div><b>Code de la guilde</b><span class="code">${g.code}</span></div><button class="btn g" data-a="ginvite">Inviter</button></div>${HOWTO}
   <div style="text-align:center"><button class="btn r" data-a="gleave">Quitter la guilde</button></div>`;
}
// Noms posés comme du texte, jamais lus comme du code
function fillGuild(){
  const q=(s,f)=>document.querySelectorAll(s).forEach(e=>{e.textContent=f(e)}),w=GU&&GU.gt,g=GU&&GU.guild;
  if(g)q('#sheet [data-n=gname]',()=>g.name);if(w&&w.next)q('#sheet [data-n=foe]',()=>w.next.name);
  if(GU){q('#sheet [data-g]',e=>GU.list[e.dataset.g].name);q('#sheet [data-m2]',e=>g.members[e.dataset.m2].name)}
  if(w){q('#sheet [data-l]',e=>w.log[e.dataset.l].name);q('#sheet [data-t]',e=>w.tops[e.dataset.t].name)}
}
// Avant l'attaque : l'ordre compte, chaque panda vise d'abord celui d'en face
function attackModal(p){
  let ord=[0,1,2,3].filter(i=>S.eq[i]),sel=-1,busy=false;
  const lane=()=>{const t=myTeam(ord);return `<div class="lane">${[0,1,2,3].map(i=>{const f=t[i],j=p.hp[i]>0?i:p.hp.findIndex(h=>h>0),e=p.team[j];if(!f)return '<i></i>';const a=clsOf(f.w),b=clsOf(e.w);return `<i class="${beats(a,b)?'adv':beats(b,a)?'dis':''}">${beats(a,b)?'Avantage':beats(b,a)?'Faible':'Égal'}</i>`}).join('')}</div>${mini(t)}`};
  const draw=()=>{const e=$('#lane');if(!e)return;e.innerHTML=trHTML(lane());e.querySelectorAll('.tm').forEach((c,i)=>{c.classList.toggle('sel',i===sel);on(c,()=>{sfx('ui');if(sel<0)sel=i;else{[ord[sel],ord[i]]=[ord[i],ord[sel]];sel=-1}draw()})})};
  const go=async()=>{
    if(busy)return;busy=true;let r;
    if(p.local)r={...duel(myTeam(ord),p.team,p.hp),team:myTeam(ord),foe:p.team,from:p.hp,pts:0};else try{if(!await push())await syncSave();r=await rpc('spar',{p_id:p.spar.pid,p_order:ord})}catch(e){sfx('no');toast('Connexion impossible, réessaie plus tard');return}
    if(r.no){sfx('no');toast(GMSG[r.no]||'Ce joueur n\'est plus là');return}r.spar=p.spar;
    closeSheet();startDuel(r);hud(true);
  };
  modal(`<h2>À l'attaque !</h2>${mini(p.team,p.hp)}<div id="lane"></div><p>Touche deux pandas pour les échanger.</p>${RULE3}`,[['Attaquer','r',go],['Annuler','']]);draw();
}
// ── Combat contre le Titan ──
async function frappe(){
  if(frappe.on)return;const w=GU&&GU.gt;if(!w)return;frappe.on=true;
  try{
    if(!S.eq.some(Boolean)){sfx('no');toast(GMSG.equipe);return}
    if(!await push())await syncSave();const r=await rpc('gt_go');if(r.no){sfx('no');toast(GMSG[r.no]);loadGuild();return}
    Object.assign(w,{id:r.id,lv:r.lv,hp:r.hp,dealt:r.dealt,used:r.try});closeSheet();toast('Le Titan se réveille…');if(A.ctx&&S.opt.mus)loadMus('antre');pret(TOUT_TITAN,()=>{deja('titan');startTitan(w);hud(true)});
  }catch(e){sfx('no');toast('Connexion impossible, réessaie plus tard')}finally{frappe.on=false}
}
const titanNormal=()=>versNormale('Le Titan t\'attend','Il se combat avec les pandas de ta partie normale. Ta saison est gardée.',versGuilde);
function essaiTitan(){sfx('ui');if(!S.eq.some(Boolean)){toast(GMSG.equipe);return}closeSheet();toast('Le Titan se réveille…');if(A.ctx&&S.opt.mus)loadMus('antre');pret(TOUT_TITAN,()=>{deja('titan');startTitan();hud(true)})}
const versGuilde=()=>{startStage();hud(true);UI.ftab=2;openSheet('rang')};
async function titanOver(o){
  const w=o.w,s=o.stats,bilan=`<div class="tbil"><span><b>${s.rune}</b>Runes</span><span><b>${s.esquive}</b>Esquives</span><span><b>${s.boule}</b>Boules cassées</span><span><b>×${vir((1+o.elan/TITAN.elan).toFixed(1))}</b>Élan max</span></div>`;S.titN=(S.titN||0)+1;if(!o.stop){passXp(PASS.arena);daily('arena')}save();
  const pieces=o.p>o.p0?`<div class="tarm g">${TPIECES.slice(o.p0,o.p).map(p=>`<span>${pieceIco(p[0])}</span>`).join('')}</div>`:'';
  if(w.trial){modal(`<h2>${o.mort?'Titan vaincu !':'Beau combat !'}</h2><div class="big">${fmt(o.dmg)}</div><p>dégâts</p>${pieces}${bilan}<p>Un combat d'essai ne rapporte rien : garde ta force pour le Titan de ta guilde.</p>`,[['Réessayer','r',()=>{startTitan();hud(true)}],['Voir ma guilde','g',versGuilde],['Retour à l\'aventure','',()=>{startStage();hud(true)}]]);return}
  let r=null;for(let i=0;i<3&&!r;i++)try{o.env=(o.env||0)+1;r=await rpc('gt_hit',{p_dmg:Math.min(o.dmg,9e15)})}catch(e){await new Promise(q=>setTimeout(q,1500))}
  if(!r){modal(`<h2>Connexion impossible</h2><p>Ton essai de ${fmt(o.dmg)} dégâts n'est pas encore envoyé.</p>`,[['Réessayer','g',()=>titanOver(o)],['Abandonner','',versGuilde]]);S.titN--;return}
  if(r.no==='fini'&&o.env>1){toast('Ton essai est bien arrivé');versGuilde();return}   // déjà reçu, seule la réponse s'était perdue
  if(r.no){modal(`<h2>${GMSG[r.no]}</h2>`,[['Retour','g',versGuilde]]);return}
  // Le premier essai du jour rapporte toujours, même contre un Titan très dur
  let jour='';const jr=new Date().toDateString();if(S.gtJour!==jr){S.gtJour=jr;S.jade+=TPRIX.jour.jade;noteJade('titan');save();jour=`<div class="both">${cur('jade',TPRIX.jour.jade)}<span>premier essai du jour</span></div>`}
  if(GU&&GU.gt&&GU.gt.id===r.id)Object.assign(GU.gt,{dealt:r.dealt});const left=TITAN.tries-w.used;
  modal(`<h2>${r.kill?`Titan niveau ${r.lv} vaincu !`:'Beau combat !'}</h2><div class="big">${fmt(r.dmg)}</div><p>${r.kill?'Tu portes le coup final ! Ta guilde gagne un niveau, et un Titan plus fort se réveille.':`Il lui reste ${fmt(r.hp-r.dealt)} points de vie. Il restera blessé pour le prochain essai de ta guilde.`}</p>${pieces}${jour}${bilan}`,[...(left>0&&!r.kill?[[`Retenter · ${left}`,'r',()=>{startStage();frappe()}]]:[]),['Voir ma guilde','g',versGuilde],['Retour à l\'aventure','',()=>{startStage();hud(true);loadGuild()}]]);
}
function guildForm(){
  let fl=0;modal(`<h2>Ta guilde</h2>${field('gnom','','3 à 16 lettres',16)}<div class="flags">${FLAGS.map((_,i)=>`<button data-f="${i}" class="${i?'':'sel'}">${flagPic(i)}</button>`).join('')}</div>`,[['Créer','g',()=>{const n=$('#gnom').value.trim();if(n.length<3||n.length>16||/[<>&"@/\\]/.test(n)){sfx('no');toast('Il faut 3 à 16 lettres, sans symbole');guildForm();return}guildDo('guild_new',{p_name:n,p_flag:fl},'Guilde créée !')}],['Fermer','']]);
  $('#gnom').style.textTransform='none';const b=[...document.querySelectorAll('#modal [data-f]')];b.forEach(e=>on(e,()=>{fl=+e.dataset.f;sfx('ui');b.forEach(x=>x.classList.toggle('sel',x===e))}));
}
const sure=(t,p,b,f)=>modal(`<h2>${t}</h2><p>${p}</p>`,[['Annuler',''],[b,'r',f]]);
Object.assign(ACT,{
 trial(){if(SAI.on)return titanNormal();essaiTitan()},
 frappe(){sfx('ui');if(SAI.on)return titanNormal();frappe()},
 gtop(){sfx('ui');UI.ftab=1;UI.lad=2;drawSheet();loadLadder()},
 tarmes(){openSheet('armes')},
 gnew(){sfx('ui');regles(guildForm)},
 gcode(){sfx('ui');modal(`<h2>Code de la guilde</h2>${field('gcod','','6 caractères',6)}`,[['Rejoindre','g',()=>guildDo('guild_join',{p_code:$('#gcod').value.trim()},'Bienvenue dans la guilde !')],['Fermer','']])},
 gjoin(c){guildDo('guild_join',{p_code:c},'Bienvenue dans la guilde !')},
 gkick(i){const m=GU.guild.members[+i];sure('Retirer ce membre ?','Il pourra rejoindre une autre guilde.','Retirer',()=>guildDo('guild_kick',{p_code:m.code}))},
 gleave(){sure('Quitter la guilde ?','Tu ne pourras plus frapper son Titan.','Quitter',()=>guildDo('guild_leave',{}))},
 gset(){const g=GU.guild;sfx('ui');modal(`<h2>Régler la guilde</h2><div class="flags">${FLAGS.map((_,i)=>`<button data-f="${i}" class="${i===g.flag?'sel':''}">${flagPic(i)}</button>`).join('')}</div><p>${g.open?'Tout le monde peut rejoindre la guilde.':'Il faut le code pour rejoindre la guilde.'}</p>`,[[g.open?'Fermer aux inconnus':'Ouvrir à tous','',()=>guildDo('guild_set',{p_open:!g.open,p_flag:null})],['Terminé','g']]);
  const b=[...document.querySelectorAll('#modal [data-f]')];b.forEach(e=>on(e,()=>{b.forEach(x=>x.classList.toggle('sel',x===e));guildDo('guild_set',{p_open:null,p_flag:+e.dataset.f})}))},
 async ginvite(){const url=pageUrl()+'?guilde='+GU.guild.code,text=tr('Rejoins ma guilde sur Bamboo Brigade !');
  try{if(navigator.share)await navigator.share({title:'Bamboo Brigade',text,url});else{await navigator.clipboard.writeText(url);toast('Lien copié !')}}catch(e){if(e.name!=='AbortError')toast('Donne le code à tes amis')}}
});
Object.assign(EN,{
 'Ton essai est bien arrivé':'Your try was received','Cet essai est déjà fini':'This try is already over','Tu as utilisé tes # essais du jour':'You have used today\'s # tries','Guilde niveau #':'Guild level #','Récolte +# grâce à la guilde':'+# harvest from your guild','Un Titan vaincu':'One Titan defeated','# de récolte':'# harvest','Il s\'enfuit dans # jours':'Flees in # days','points de vie sur #':'health out of #','Essais du jour':'Tries today','Il s\'enfuit dans #':'Flees in #','# jours':'# days','Tu as utilisé tes # essais du jour. Le Titan reste blessé : reviens demain !':'You have used today\'s # tries. The Titan stays wounded: come back tomorrow!',
 'Ta guilde : # sur #':'Your guild: # of #','À dépasser :':'Next to beat:','Titan niveau # vaincu':'Titan level # defeated','Titan niveau # vaincu !':'Titan level # defeated!','Aucun Titan vaincu':'No Titan defeated','Aucune guilde devant toi !':'No guild ahead of you!','Titan vaincu':'Titan defeated','Pour tous ceux qui l\'ont frappé':'For everyone who struck it','Qui l\'a frappé':'Who struck it','# essais':'# tries','# essai':'# try',
 'Ta guilde gagne un niveau. Le prochain Titan sera plus fort.':'Your guild gains a level. The next Titan will be stronger.','Le Titan reste blessé entre les essais : chaque membre a # essais de # secondes par jour, et tous les dégâts s\'additionnent.':'The Titan stays wounded between tries: each member gets # tries of # seconds a day, and all damage adds up.','Vaincu, il revient plus fort et ta guilde gagne un niveau. Après # jours, il s\'enfuit et revient un peu plus faible.':'Once defeated, it returns stronger and your guild gains a level. After # days, it flees and returns a little weaker.','Forme une guilde de # pandas au plus, et terrassez ensemble des Titans de plus en plus forts.':'Form a guild of up to # pandas and take down stronger and stronger Titans together.','Tu ne pourras plus frapper son Titan.':'You won\'t be able to strike its Titan any more.',
 'Tu portes le coup final ! Ta guilde gagne un niveau, et un Titan plus fort se réveille.':'You land the final blow! Your guild gains a level, and a stronger Titan awakens.','Il lui reste # points de vie. Il restera blessé pour le prochain essai de ta guilde.':'It has # health left. It stays wounded for your guild\'s next try.','premier essai du jour':'first try of the day','dégâts':'damage','Un combat d\'essai ne rapporte rien : garde ta force pour le Titan de ta guilde.':'A practice fight earns nothing: save your strength for your guild\'s Titan.','Plus haut Titan vaincu, puis dégâts sur le Titan en cours.':'Highest Titan defeated, then damage on the current one.','Touche une guilde pour visiter sa cité.':'Tap a guild to visit its city.','vaincu':'defeated','Niveau #':'Level #','Affronte le Titan #':'Facing Titan #','Guilde':'Guild','Rapide':'Fast','Perçant':'Piercing','Explosif':'Explosive','Égalité !':'It\'s a draw!','Merci !':'Thanks!','Tu as déjà une guilde':'You already have a guild','Ce nom est déjà pris':'This name is taken','Cette guilde est complète':'This guild is full','Équipe au moins une arme':'Equip at least one weapon','Tu n\'es plus dans cette guilde':'You are no longer in this guild',
 'Ce nom n\'est pas possible':'This name isn\'t allowed','Vieux Bambou':'Old Bamboo','Ta guilde':'Your guild','contre':'vs','Attaquer':'Attack','# sur #':'# of #','# sur':'# of','Rapide bat Explosif, Explosif bat Perçant, Perçant bat Rapide : # de dégâts en plus.':'Fast beats Explosive, Explosive beats Piercing, Piercing beats Fast: # more damage.',
 'Créer une guilde':'Create a guild','Guildes ouvertes':'Open guilds','Force #':'Strength #','Trophées':'Trophies','Victoires':'Wins','Régler':'Settings','Membres':'Members','Chef':'Leader','Code de la guilde':'Guild code','Quitter la guilde':'Leave guild',
 'Avantage':'Strong','Faible':'Weak','Égal':'Even','À l\'attaque !':'Attack!','Touche l\'écran pour accélérer':'Tap the screen to speed up','Touche deux pandas pour les échanger.':'Tap two pandas to swap them.','Annuler':'Cancel',
 '# à # lettres':'# to # letters','Créer':'Create','Guilde créée !':'Guild created!','Bienvenue dans la guilde !':'Welcome to the guild!','Retirer ce membre ?':'Remove this member?','Il pourra rejoindre une autre guilde.':'They can join another guild.','Quitter la guilde ?':'Leave the guild?','Quitter':'Leave','Régler la guilde':'Guild settings','Tout le monde peut rejoindre la guilde.':'Anyone can join the guild.','Il faut le code pour rejoindre la guilde.':'A code is needed to join the guild.','Fermer aux inconnus':'Close to strangers','Ouvrir à tous':'Open to all','Terminé':'Done',
 'Signaler ce nom ?':'Report this name?','S\'il est insultant ou choquant, il sera caché après plusieurs signalements.':'If it is offensive, it will be hidden after several reports.','Signaler':'Report','Signaler ce nom':'Report this name','Merci, c\'est noté':'Thanks, noted','Rejoins ma guilde sur Bamboo Brigade !':'Join my guild on Bamboo Brigade!','Donne le code à tes amis':'Give the code to your friends','Une guilde t\'invite !':'A guild invited you!','Duel amical':'Friendly duel',
 'Pars à la chasse au Titan avec elle.':'Hunt the Titan with them.','Une chasse est déjà en cours':'A hunt is already on','Cette chasse est finie':'This hunt is over','Tu es arrivé pendant la chasse':'You joined during the hunt','tu frapperas à la prochaine':'you can strike in the next one','Tu as utilisé tes # essais':'You have used your # tries','Cet essai a été interrompu trop longtemps':'This try was paused for too long','Tu ne pourras plus frapper son Titan.':'You won\'t be able to strike in the current hunt.',
 'Forme une guilde de # pandas au plus, et pars à la chasse au Titan contre une autre guilde.':'Form a guild of up to # pandas and hunt the Titan against another guild.','Les guildes marchent sur la page web du jeu, pas dans cet aperçu. Tu peux déjà affronter le Titan ici.':'Guilds work on the game\'s web page, not in this preview. You can already fight the Titan here.',
 'Fin de la chasse dans #':'Hunt ends in #','Faiblesse du jour':'Weakness of the day','dégâts ×#':'damage ×#','Dans ta bande':'In your band','Frapper le Titan':'Strike the Titan','Tu as utilisé tes # essais. Reviens à la prochaine chasse !':'You have used your # tries. Come back for the next hunt!','Essais restants':'Tries left','Ton meilleur':'Your best','Armure du Titan':'Titan\'s armour','Chaque pièce brisée donne un cadeau à toute la guilde.':'Each broken piece gives a gift to the whole guild.','Brisé':'Broken',
 'Les # meilleurs essais comptent, un par membre.':'The best # tries count, one per member.','Personne n\'a encore frappé. À toi l\'honneur !':'Nobody has struck yet. Go first!','Derniers coups':'Latest strikes','À l\'instant':'Just now','Il y a #':'# ago',
 'Deux guildes frappent le même Titan pendant # heures. Chaque membre a # essais de # secondes, et on garde son meilleur.':'Two guilds strike the same Titan for # hours. Each member gets # tries of # seconds, and only the best one counts.','Touche les runes, esquive ses poings, casse sa boule : ton élan monte jusqu\'à doubler tes dégâts.':'Tap the runes, dodge its fists, break its orb: your momentum grows until it doubles your damage.','Combat d\'essai':'Practice fight',
 'Le Titan des Guildes dort dans son sanctuaire. Réveille-le : ta guilde affrontera la guilde libre la plus proche de sa force.':'The Guild Titan sleeps in its sanctuary. Wake it up: your guild will face the free guild closest to its strength.','Lancer la chasse':'Start the hunt','La chasse commence !':'The hunt begins!','Le Titan se réveille…':'The Titan awakens…',
 'Ta guilde gagne la chasse !':'Your guild wins the hunt!','La chasse est finie':'The hunt is over','Le Titan perd son armure !':'The Titan is losing its armour!','Ta guilde a brisé des pièces. Chaque membre reçoit un cadeau.':'Your guild broke some pieces. Every member gets a gift.','# contre #':'# to #',
 'Runes':'Runes','Esquives':'Dodges','Boules cassées':'Orbs broken','Élan max':'Top momentum','Tu bats Vieux Bambou !':'You beat Old Bamboo!','Beau combat !':'Great fight!','dégâts, contre # pour Vieux Bambou':'damage, against # for Old Bamboo','Un combat d\'essai ne rapporte rien : garde ta force pour la chasse de ta guilde.':'A practice fight earns nothing: save your strength for your guild\'s hunt.','Voir ma guilde':'See my guild',
 'Connexion impossible':'Can\'t connect','Ton essai de # dégâts n\'est pas encore envoyé.':'Your try of # damage hasn\'t been sent yet.','Abandonner':'Give up','Nouveau record !':'New record!','Ton meilleur essai tient toujours':'Your best try still stands','Ta guilde mène de #':'Your guild leads by #','Il manque # à ta guilde pour passer devant.':'Your guild needs # more to take the lead.','Les deux guildes sont à égalité !':'The two guilds are tied!','Retenter':'Try again','Voir la chasse':'See the hunt','Retour':'Back',
 'Quitter le combat ?':'Leave the fight?','Tes dégâts déjà faits comptent, mais cet essai est utilisé.':'The damage already done counts, but this try is used up.'
});
