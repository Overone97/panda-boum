// Panneau du concepteur, et ce que l'équipe envoie aux joueurs (migration 020).
// Le serveur décide seul qui est concepteur : ici on ne fait qu'afficher ou cacher le bouton.
// Une partie n'est jamais modifiée à distance : le serveur dépose des envois, et le jeu les applique une seule fois (S.ord garde les numéros).
const ADM={f:'all',q:'',off:0,d:null,p:null,busy:false,res:'jade',n:'',msg:'',why:'',days:7,vus:new Set(),at:0};

// ── Côté joueur ──
async function inbox(){
  if(GOD.on||!NET.sb||!NET.user)return null;ADM.at=Date.now();
  const r=await rpc('inbox').catch(()=>null);if(!r)return null;
  if(NET.adm!==!!r.adm){NET.adm=!!r.adm;$('#b-admin').style.display=NET.adm?'':'none';groups()}
  if(r.adm){AVIS.neuf=r.avis||0;cls($('#b-admin'),'dot',AVIS.neuf>0)}
  if(r.ban||box.get('ban')){box.set('ban',r.ban||null);suspendu()}
  return r;
}
const RESN={jade:'jade',seal:'sceau',amber:'ambre',gold:'bambou'};
async function appliquer(r,muet){
  if(!r||r.ban||GOD.on||SAI.on||!mine())return;
  if(r.premium!==null&&!!S.pass.pay!==r.premium){S.pass.pay=r.premium;if(r.premium)modal(`<div class="big">${icon('passe',120)}</div><h2>Passe premium offert !</h2><p>Les récompenses de la voie premium t'attendent dans le passe.</p>`,[['Super !','g',()=>sfx('win')]]);save();hud(true)}
  const ord=S.ord||(S.ord=[]),finis=[],plus=[];let etape=0;
  for(const o of r.l){
    if(o.k==='warn'){avertir(o);continue}
    finis.push(o.id);if(ord.includes(o.id))continue;ord.push(o.id);const v=+o.v||0;
    if(o.k==='stage'){etape+=v;continue}
    const n=o.k==='gold'?Math.max(1,S.gps)*3600*v:v;S[o.k]=Math.max(0,S[o.k]+n);noteJade(o.t==='parrain'?'parrain':'equipe');if(n>0)plus.push([RESN[o.k],n]);
  }
  while(ord.length>60)ord.shift();if(!finis.length)return;
  if(etape){S.max=clamp(S.max+etape,0,99999);S.s=S.max;S.farm=false;if(G.mode==='stage')startStage()}
  save();hud(true);
  if(plus.length&&!muet)modal(`<h2>${r.l.every(o=>o.t==='parrain')?'Cadeau de parrainage !':'Un cadeau de l\'équipe !'}</h2>${plus.map(([k,n])=>`<div class="big">${icon(k)}+${fmt(n)}</div>`).join('')}`,[['Merci !','g',()=>sfx('win')]]);
  if(etape)modal(`<h2>Ton étape a changé</h2><p>L'équipe du jeu t'a placé à l'étape ${stageName(S.max)}.</p>`,[['D\'accord','g']]);
  // On confirme seulement quand la partie qui contient l'envoi est bien sur le serveur
  if(NET.busy)return;NET.busy=true;try{if(await push())await rpc('ack',{p_ids:finis})}catch(e){}NET.busy=false;
}
// Le message reste dû tant que le joueur ne l'a pas validé, même s'il ferme le jeu
function avertir(o){
  if(ADM.vus.has(o.id))return;ADM.vus.add(o.id);sfx('no');
  const ok=()=>{rpc('ack',{p_ids:[o.id]}).catch(()=>ADM.vus.delete(o.id))};
  modal(`<div class="averti"><div class="big">${icon('boss',110)}</div><h2>Message de l'équipe</h2><p class="amsg" data-t="${encodeURIComponent(o.t)}"></p></div>`,[['J\'ai compris','g',ok]]);
}
function suspendu(){
  const b=box.get('ban'),fini=b&&b.until&&new Date(b.until)<Date.now();let e=$('#ban');
  if(!b||fini){box.set('ban',null);if(e)location.reload();return false}
  if(!e){e=document.createElement('div');e.id='ban';document.body.append(e);for(const t of ['pointerdown','touchstart','click'])e.addEventListener(t,x=>x.stopPropagation())}
  NET.ban=true;if(A.ctx)A.ctx.suspend().catch(()=>{});
  e.innerHTML=trHTML(`<div class="box">${icon('cadenas',90)}<h2>Compte suspendu</h2><p>${b.until?'Jusqu\'au <span id="banj"></span>':'Sans date de fin'}</p><h3>Raison</h3><p id="banw"></p><p>Tu penses que c'est une erreur ? <a class="lien" href="confidentialite.html" target="_blank" rel="noopener">Écris à l'équipe</a></p><button class="btn g">Réessayer</button><button class="btn">Supprimer mes données en ligne</button></div>`);
  e.querySelector('#banw').textContent=b.why||'';if(b.until)e.querySelector('#banj').textContent=when(b.until);
  const [re,su]=e.querySelectorAll('button');re.onclick=()=>location.reload();
  su.onclick=async()=>{if(su.dataset.ok){try{await openClient();await rpc('forget');su.textContent=tr('Données en ligne supprimées')}catch(x){su.textContent=tr('Connexion impossible, réessaie plus tard')}su.disabled=true}else{su.dataset.ok=1;su.classList.add('r');su.textContent=tr('Confirmer la suppression')}};
  return true;
}
const inboxTick=()=>{if(NET.state==='ok'&&!document.hidden&&Date.now()-ADM.at>60000)inbox().then(appliquer)};

// ── Côté concepteur ── en français seulement, personne d'autre ne le voit
const ilya=t=>{if(!t)return 'jamais';const s=Math.max(0,Date.now()/1000-t);return s<90?'à l\'instant':s<3600?`il y a ${Math.round(s/60)} min`:s<86400?`il y a ${Math.round(s/3600)} h`:`il y a ${Math.round(s/86400)} j`};
const pose=(id,t)=>{const e=document.getElementById(id);if(e)e.textContent=t};
const AFIL=[['all','Tous'],['live','En ligne'],['off','Déconnectés'],['flag','Signalés'],['ban','Bannis'],['bots','Fictifs']];
async function admList(){
  try{ADM.d=await rpc('adm_list',{p_q:ADM.q,p_f:ADM.f,p_off:ADM.off});ADM.err=false}catch(e){ADM.err=true}
  if(UI.sheet==='admin'&&!ADM.p)drawSheet();
}
async function admOpen(id){try{const p=await rpc('adm_get',{p_id:id});if(!p){toast('Ce joueur n\'est plus là');return}ADM.p=p;UI.view='p';drawSheet()}catch(e){oops()}}
const NON={fictif:'Joueur fictif : rien à faire ici',inconnu:'Ce joueur n\'est plus là',nombre:'Ce nombre n\'est pas possible',texte:'Écris d\'abord le message',raison:'Écris une vraie raison, le joueur la verra',concepteur:'Un concepteur ne peut pas être banni',long:'300 caractères au maximum'};
async function admDo(act,v,t,dit){
  if(ADM.busy)return false;ADM.busy=true;let r;const id=ADM.p.id;
  try{r=await rpc('adm_do',{p_id:id,p_act:act,p_v:v||0,p_t:t||''})}catch(e){ADM.busy=false;oops();return false}
  ADM.busy=false;if(r!=='ok'){sfx('no');toast(NON[r]||'Refusé');return false}
  sfx('buy');toast(dit);if(NET.user&&id===NET.user.id)inbox().then(appliquer);await admOpen(id);return true;
}
const etat=p=>`${p.ban?'<em class="eti r">Banni</em>':''}${p.premium?'<em class="eti v">Premium</em>':''}${p.adm?'<em class="eti g">Concepteur</em>':''}${p.bot?'<em class="eti">Fictif</em>':''}${(p.flags&&p.flags.length||p.flags>0)?`<em class="eti o">Signalé</em>`:''}`;
const vu=p=>p.live?'<em class="live">En ligne</em>':`Déconnecté, vu ${ilya(p.seen)}`;
function admListe(){
  const d=ADM.d,t=d&&d.tot,n=d?Math.ceil(d.n/30):0,pg=ADM.off/30;
  return `<div class="adm">${t?`<div class="nums"><div><b>${t.live}</b>En ligne</div><div><b>${t.day}</b>24 heures</div><div><b>${t.week}</b>7 jours</div><div><b>${t.all}</b>Joueurs</div></div>`:''}
  <button class="btn ${AVIS.neuf?'g':''}" data-a="avopen">Avis des joueurs${AVIS.neuf?` (${AVIS.neuf} nouveau${AVIS.neuf>1?'x':''})`:''}</button>
  <div class="cherche"><input class="field libre" id="aq" maxlength="14" placeholder="Chercher un nom" autocomplete="off"><button class="btn g" data-a="admq">Chercher</button></div>
  <div class="puces">${AFIL.map(([k,l])=>`<button class="btn ${ADM.f===k?'g':''}" data-a="admf" data-v="${k}">${l}</button>`).join('')}</div>
  ${ADM.err?'<p>Connexion impossible, réessaie plus tard</p>':!d?'<p>Connexion…</p>':d.l.length?d.l.map((p,i)=>`<button class="row jo ${p.live?'on':''}" data-a="admo" data-v="${p.id}"><div><b id="an${i}"></b><span>${vu(p)}</span></div><div class="dr"><span>Étape ${stageName(p.stage)}</span><span>${p.guest?'Invité':'Relié'}</span></div>${etat(p)?`<div class="ets">${etat(p)}</div>`:''}</button>`).join(''):'<p>Aucun joueur ici.</p>'}
  ${n>1?`<div class="pages"><button class="btn ${pg?'':'no'}" data-a="admp" data-v="-1">Avant</button><span>${pg+1} / ${n}</span><button class="btn ${pg<n-1?'':'no'}" data-a="admp" data-v="1">Après</button></div>`:''}
  <p>Un joueur apparaît ici dès qu'il crée un compte en ligne, invité ou relié à Google ou Discord. Ceux qui jouent sans compte restent sur leur téléphone.</p></div>`;
}
const AACT={stage:'Étape',gold:'Bambou (heures)',jade:'Jade',seal:'Sceaux',amber:'Ambre',warn:'Avertissement',premium:'Premium',ban:'Banni',unban:'Débanni'};
function admFiche(){
  const p=ADM.p,R=[['jade','Jade'],['seal','Sceaux'],['amber','Ambre'],['gold','Bambou']],D=[[1,'1 jour'],[7,'7 jours'],[30,'30 jours'],[0,'Définitif']];
  const tete=`<button class="btn" data-a="admb">← Tous les joueurs</button><div class="row tet"><div><b id="apn"></b><span>${vu(p)}</span><span>Compte ${p.guest?'invité':'relié'}, créé ${ilya(p.since)}</span><span id="apg"></span></div><div class="ets">${etat(p)}</div></div>
   <div class="nums"><div><b>${stageName(p.stage)}</b>Étape</div><div><b>${p.rebirths}</b>Renaiss.</div><div><b>${p.best}</b>Vague</div><div><b>${p.skins}</b>Skins</div></div>`;
  if(p.bot)return `<div class="adm">${tete}<p>Joueur fictif, animé par le jeu : aucune action possible.</p></div>`;
  return `<div class="adm">${tete}
   ${p.name?(NET.user&&p.id===NET.user.id?'':'<button class="btn g" data-a="admami">Ajouter en ami</button>'):'<p>Pas encore de pseudo : impossible de l\'ajouter en ami pour l\'instant.</p>'}
   <div class="stat both">${cur('jade',p.jade)}${cur('seal',p.seal)}${cur('amber',p.amber)}</div>
   ${p.todo?`<p>${p.todo} envoi${p.todo>1?'s':''} en attente : le joueur le${p.todo>1?'s':''} recevra en ouvrant le jeu, ou dans la minute s'il est en ligne.</p>`:''}
   <h3>Étape</h3><div class="puces">${[-10,-1,1,10].map(n=>`<button class="btn ${n>0?'g':'r'}" data-a="adms" data-v="${n}">${n>0?'+':'−'}${Math.abs(n)}</button>`).join('')}</div>
   <h3>Passe premium</h3><div class="row"><div>${p.premium?'Ce joueur a la voie premium, à chaque saison.':'Ce joueur a la voie gratuite.'}</div><button class="btn ${p.premium?'r':'v'}" data-a="admv">${p.premium?'Retirer':'Donner'}</button></div>
   <h3>Donner des ressources</h3><div class="puces">${R.map(([k,l])=>`<button class="btn ${ADM.res===k?'g':''}" data-a="admr" data-v="${k}">${icon(RESN[k],26)}${l}</button>`).join('')}</div>
   <div class="cherche"><input class="field libre" id="an" inputmode="numeric" maxlength="8" placeholder="${ADM.res==='gold'?'Heures de récolte':'Quantité'}" autocomplete="off"><button class="btn g" data-a="admg">Envoyer</button></div>
   <h3>Avertir le joueur</h3><textarea class="field libre" id="am" maxlength="300" rows="3" placeholder="Ce message s'affiche en grand sur son écran"></textarea><button class="btn" data-a="admw">Envoyer l'avertissement</button>
   ${p.flags.length?`<h3>Signalements reçus</h3>${p.flags.map((_,i)=>`<div class="stat" id="af${i}"></div>`).join('')}`:''}
   ${p.adm?'':p.ban?`<h3>Bannissement</h3><div class="row"><div><b>${p.ban.until?'Jusqu\'au <span id="abj"></span>':'Définitif'}</b><span id="abw"></span></div><button class="btn g" data-a="admu">Débannir</button></div>`
    :`<h3>Bannir</h3><div class="puces">${D.map(([k,l])=>`<button class="btn ${ADM.days===k?'r':''}" data-a="admd" data-v="${k}">${l}</button>`).join('')}</div><textarea class="field libre" id="aw" maxlength="300" rows="2" placeholder="Raison précise, le joueur la verra"></textarea><button class="btn r" data-a="admx">Bannir ce joueur</button>`}
   <h3>Historique</h3>${p.log.length?p.log.map((l,i)=>`<div class="stat hist"><b>${AACT[l.act]||l.act}${['stage','gold','jade','seal','amber'].includes(l.act)?` ${l.v>0?'+':''}${l.v}`:l.act==='premium'?(+l.v?' donné':' retiré'):l.act==='ban'?(+l.v?` ${l.v} j`:' définitif'):''}</b> ${ilya(l.at)}<span id="al${i}"></span></div>`).join(''):'<p>Aucune action pour l\'instant.</p>'}</div>`;
}
SHEETS.admin=()=>['Concepteur',`<div class="body">${!NET.adm?'<p>Réservé à l\'équipe du jeu.</p>':ADM.p?admFiche():admListe()}</div>`];
// Noms, messages et raisons : toujours posés comme du texte, jamais lus comme du code
function fillAdmin(){
  const lie=(id,k)=>{const e=document.getElementById(id);if(!e)return;e.value=ADM[k];e.addEventListener('input',()=>{ADM[k]=e.value})};
  if(ADM.p){const p=ADM.p;pose('apn',p.name||'Sans nom');pose('apg',p.guild?'Guilde : '+p.guild:'');p.flags.forEach((t,i)=>pose('af'+i,t));p.log.forEach((l,i)=>pose('al'+i,l.t||''));if(p.ban){pose('abw',p.ban.why);if(p.ban.until)pose('abj',when(p.ban.until))}lie('an','n');lie('am','msg');lie('aw','why');return}
  if(ADM.d)ADM.d.l.forEach((p,i)=>pose('an'+i,p.name||'Sans nom'));lie('aq','q');const e=$('#aq');if(e)e.addEventListener('keydown',x=>{if(x.key==='Enter'){e.blur();ACT.admq()}});
}
Object.assign(ACT,{
 admf(k){ADM.f=k;ADM.off=0;sfx('ui');drawSheet();admList()},
 admq(){ADM.off=0;sfx('ui');admList()},
 admp(v){const n=ADM.off+v*30;if(n<0||!ADM.d||n>=ADM.d.n)return;ADM.off=n;sfx('ui');admList()},
 admo(id){sfx('ui');Object.assign(ADM,{n:'',msg:'',why:''});admOpen(id)},
 admb(){sfx('ui');ADM.p=null;UI.view='inv';drawSheet();admList()},
 admami(){sfx('ui');openAjout(ADM.p.name)},
 adms(v){admDo('stage',+v,'','Étape envoyée : '+(v>0?'+':'')+v)},
 admv(){admDo('premium',ADM.p.premium?0:1,'',ADM.p.premium?'Premium retiré':'Premium donné')},
 admr(k){ADM.res=k;sfx('ui');drawSheet()},
 async admg(){const n=Math.trunc(+String(ADM.n).replace(/[\s.]/g,'').replace('−','-'));if(!n){sfx('no');toast('Écris une quantité');return}if(await admDo(ADM.res,n,'','Envoyé !')){ADM.n='';drawSheet()}},
 async admw(){if(await admDo('warn',0,ADM.msg,'Avertissement envoyé')){ADM.msg='';drawSheet()}},
 admd(v){ADM.days=+v;sfx('ui');drawSheet()},
 admx(){if(ADM.why.trim().length<5){sfx('no');toast(NON.raison);return}sfx('ui');sure('Bannir ce joueur ?',ADM.days?`Il ne pourra plus jouer pendant ${ADM.days} jour${ADM.days>1?'s':''}.`:'Il ne pourra plus jouer, sans date de fin.','Bannir',async()=>{if(await admDo('ban',ADM.days,ADM.why,'Joueur banni')){ADM.why='';drawSheet()}})},
 admu(){admDo('unban',0,'','Joueur débanni')}
});
Object.assign(EN,{'Passe premium offert !':'Premium pass unlocked!','Les récompenses de la voie premium t\'attendent dans le passe.':'The premium track rewards are waiting for you in the pass.','Super !':'Great!','Un cadeau de l\'équipe !':'A gift from the team!','Ton étape a changé':'Your stage has changed','L\'équipe du jeu t\'a placé à l\'étape #.':'The game team moved you to stage #.','D\'accord':'OK','Message de l\'équipe':'Message from the team','J\'ai compris':'Got it',
 'Compte suspendu':'Account suspended','Jusqu\'au':'Until','Sans date de fin':'No end date','Raison':'Reason','Tu penses que c\'est une erreur ?':'Think this is a mistake?','Écris à l\'équipe':'Contact the team','Confirmer la suppression':'Confirm deletion','Concepteur':'Creator'});
