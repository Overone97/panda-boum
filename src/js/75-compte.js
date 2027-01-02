// Compte et classement entre amis. Sans compte, la partie reste sur l'appareil ; le joueur choisit lui-même d'en créer un.
// La bibliothèque Supabase n'est chargée qu'à ce moment-là. Hors de la page web du jeu, tout ceci reste éteint.
const NET={state:'off',cfg:null,sb:null,user:null,board:null,sig0:null,busy:false,pushAt:0};// off | absent | attente | ok | erreur
const box={get(k){try{return JSON.parse(localStorage.getItem('panda-boum.'+k))}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem('panda-boum.'+k):localStorage.setItem('panda-boum.'+k,JSON.stringify(v))}catch(e){}}};
const VIA={apple:'Apple',google:'Google',discord:'Discord'};
const viaCl=k=>({apple:'pomme',google:'g'})[k]||'v';
const vias=()=>Object.keys(VIA).filter(k=>NET.user&&(NET.user.identities||[]).some(i=>i.provider===k)),isLinked=()=>vias().length>0;
// Discord et Apple n'apparaissent que si le serveur les accepte : on lui demande à l'ouverture des réglages, et la réponse est retenue
// Dans l'appli, Google et Discord passent par le navigateur du téléphone : ils n'apparaissent que si online-config.json dit « appli »
// (adresse de retour RETOUR acceptée par le serveur). Apple n'existe que dans l'appli iPhone, et y accompagne toujours les autres (règle 4.8).
const IOSAPP=APPLI&&window.Capacitor.getPlatform()==='ios',RETOUR='bamboobrigade://connexion';
const viaCfg=k=>!!NET.cfg&&(NET.cfg[k]===true||k!=='google'&&box.get(k)===1);
const viaOn=k=>k==='apple'?IOSAPP&&viaCfg(k):!APPLI?viaCfg(k):!!NET.cfg&&NET.cfg.appli===true&&(!IOSAPP||viaCfg('apple'))&&viaCfg(k);
const natif=(f,o)=>window.Capacitor.nativePromise('Connexion',f,o||{});
async function askDiscord(){
  if(!NET.cfg||NET.askD)return;NET.askD=true;
  try{const r=await fetch(NET.cfg.url+'/auth/v1/settings',{headers:{apikey:NET.cfg.key}});if(!r.ok)return;const o=(await r.json()).external||{};let neuf=false;for(const k of ['discord','apple']){const on=o[k]?1:null;if(box.get(k)!==on){box.set(k,on);neuf=true}}if(neuf)redrawNet()}catch(e){}
}
const myRow=()=>NET.board&&NET.board.find(r=>r.me);
const pageUrl=()=>APPLI?SITE:location.origin+location.pathname;
const redrawNet=()=>{if(['rang','reglages','parrain','profil'].includes(UI.sheet))drawSheet();hud(true)};

async function netConfig(){
  const q=new URLSearchParams(location.search);
  if(q.get('api')&&/^(localhost|127\.0\.0\.1)$/.test(location.hostname))return {url:q.get('api'),key:'test',google:true};
  if(!APPLI&&!/^http/.test(location.protocol))return null;
  try{const r=await fetch('online-config.json',{cache:'no-store'}),c=r.ok?await r.json():null;return c&&/^https:\/\/[^/]+$/.test(c.url)&&c.key?c:null}catch(e){return null}
}
const loadLib=()=>window.supabase?Promise.resolve():new Promise((ok,ko)=>{const s=document.createElement('script');s.src='vendor/supabase.js';s.onload=ok;s.onerror=()=>ko(new Error('bibliothèque'));document.head.append(s)});
async function rpc(f,a){const {data,error}=await NET.sb.rpc('panda_'+f,a);if(error)throw error;return data}

async function startNet(){
  if(APPLI&&!IOSAPP){const r=await natif('reponse').catch(()=>null);if(r&&r.url)return revenir(r.url)}
  if(box.get('ban'))suspendu();
  // Lien d'invitation : le code attend que le joueur ait choisi un nom
  const q=new URLSearchParams(location.search),ami=(q.get('ami')||'').toUpperCase();
  if(/^[A-Z2-9]{6}$/.test(ami)){box.set('ami',ami);q.delete('ami');history.replaceState(null,'',location.pathname+(q.size?'?'+q:'')+location.hash)}
  const ma=(q.get('maitre')||'').toUpperCase();if(/^[A-Z2-9]{6}$/.test(ma)&&box.get('mafait')!==ma){box.set('maitre',ma);if(!DANSAPP)q.delete('maitre');history.replaceState(null,'',location.pathname+(q.size?'?'+q:'')+location.hash)}
  const back=(APPLI?/[#&?](access_token|code|error_code|error)=/:/[#&?](access_token|error_code|error)=/).test(location.href),err=/error_code=(\w+)/.exec(location.href);
  const gu=(q.get('guilde')||'').toUpperCase();if(/^G[A-Z2-9]{5}$/.test(gu)){box.set('guilde',gu);q.delete('guilde');history.replaceState(null,'',location.pathname+(q.size?'?'+q:'')+location.hash)}
  NET.cfg=await netConfig();
  if(!NET.cfg){NET.state='absent';return}
  if(err)history.replaceState(null,'',location.pathname);
  if(box.get('compte')||back)await connect(false);
  // Ce compte existe déjà (autre appareil, autre jeu du studio) : un invité s'y connecte en emportant sa fiche.
  // Un joueur déjà relié reste chez lui : sa partie ne quitte jamais son compte sans qu'il le demande
  const via=VIA[box.get('via')]?box.get('via'):'google';
  if(err&&err[1]==='identity_already_exists'&&NET.state==='ok'){
    if(!isLinked())return signVia(via,false);
    return modal(`<h2>Ce compte ${VIA[via]} a déjà sa partie</h2><p>Rien n'a changé : tu restes sur ta partie actuelle. Pour ouvrir l'autre, déconnecte-toi, puis connecte-toi avec ${VIA[via]}.</p>`,[['OK','g']])}
  if(err)toast(`La connexion ${VIA[via]} n'a pas abouti`);
  loadGuild();
  if(box.get('maitre')&&!UI.sheet)modal(`${pandaPic('maitre',DANSAPP||IPHWEB?34:46)}<h2>Un maître t'invite !</h2><p>Deviens son disciple : ${MAI.bienvenue} jades en arrivant, et son panda pour t'aider.</p>${maNote(box.get('maitre'))}`,[['Accepter','g',()=>myRow()?accepte():joinModal()],['Plus tard','']]);
  else if(box.get('ami')&&!UI.sheet)modal(`<h2>Un ami t'invite !</h2><p>Deviens son ami : vous vous prêtez vos pandas et vous comparez vos progrès.</p>`,[['Accepter','g',()=>myRow()?accepte():joinModal()],['Plus tard','']]);
  else if(box.get('guilde')&&!UI.sheet)modal(`<h2>Une guilde t'invite !</h2><p>Pars à la chasse au Titan avec elle.</p>`,[['Rejoindre','g',()=>myRow()?accepte():joinModal()],['Plus tard','']]);
}
async function openClient(){
  await loadLib();
  if(!NET.sb){
    NET.sb=window.supabase.createClient(NET.cfg.url,NET.cfg.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:APPLI?'pkce':'implicit',storageKey:'panda-boum.auth'}});
  }
}
// guest : crée un compte invité s'il n'y en a pas encore
async function connect(guest){
  if(NET.state==='attente'||!NET.cfg)return false;
  NET.state='attente';redrawNet();
  try{
    await openClient();
    let {data:{session}}=await NET.sb.auth.getSession();
    if(!session&&guest){const r=await NET.sb.auth.signInAnonymously();if(r.error)throw r.error;session=r.data.session}
    if(/access_token=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);
    if(!session){NET.user=null;NET.state='off';box.set('compte',null);redrawNet();return false}
    NET.user=session.user;box.set('compte',1);
    const mv=box.get('move');if(mv){await rpc('move_in',{p_token:mv}).catch(()=>{});box.set('move',null)}
    const env=await inbox();if(env&&env.ban){NET.state='erreur';return false}
    await syncSave();NET.board=await rpc('board');NET.state='ok';await appliquer(env);await addPending();await joinPending();loadTalks();sponPending().catch(()=>{});
  }catch(e){console.warn('Bamboo Brigade en ligne :',e&&e.message);NET.state='erreur'}
  redrawNet();return NET.state==='ok';
}
// link : ajoute ce compte à celui déjà ouvert (invité ou relié) ; sinon on change de compte en emportant sa fiche
async function signVia(via,link){
  const avant=box.get('compte');
  try{
    await openClient();const {data:{session}}=await NET.sb.auth.getSession(),options={redirectTo:APPLI?RETOUR:pageUrl(),skipBrowserRedirect:APPLI,...(via==='google'?{queryParams:{prompt:'select_account'}}:{})};save();box.set('via',via);// Google redemande toujours quel compte utiliser
    if(via==='apple')return await signApple(session,link);
    if(session&&link){const r=await NET.sb.auth.linkIdentity({provider:via,options});if(!r.error)return APPLI?await parNavigateur(r.data.url):undefined;if(isLinked())throw r.error}
    if(session)box.set('move',await rpc('move_out').catch(()=>null));
    box.set('compte',1);const r=await NET.sb.auth.signInWithOAuth({provider:via,options});if(r.error)throw r.error;if(APPLI)await parNavigateur(r.data.url);
  }catch(e){
    if(APPLI){box.set('move',null);box.set('compte',avant)}// le joueur n'a pas quitté l'appli : rien ne doit rester à moitié fait
    if(e&&e.code==='annule')return;sfx('no');toast(`Connexion ${VIA[via]} impossible pour le moment`)}
}
// Appli : la page de connexion s'ouvre dans le navigateur du téléphone, puis sa réponse est relue au démarrage comme sur le web (startNet)
async function parNavigateur(url){const r=await natif('navigateur',{url});revenir(r.url)}
const revenir=url=>{const u=new URL(url);try{sessionStorage.setItem('panda-boum.ouv','1')}catch(e){}history.replaceState(null,'',location.pathname+u.search+u.hash);location.reload()};
// Apple sur iPhone : la feuille du système donne un jeton, sans page web
async function signApple(session,link){
  const nonce=[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,'0')).join(''),{token}=await natif('apple',{nonce}),o={provider:'apple',token,nonce};
  if(session&&link){
    const r=await NET.sb.auth.linkIdentity(o);if(!r.error)return revenir(location.href);
    if(r.error.code!=='identity_already_exists')throw r.error;
    if(isLinked())return revenir(location.origin+'/?error_code=identity_already_exists');
  }
  if(session)box.set('move',await rpc('move_out').catch(()=>null));
  const r=await NET.sb.auth.signInWithIdToken(o);if(r.error)throw r.error;box.set('compte',1);revenir(location.href);
}

// ── Sauvegarde ──
const seen=()=>{const m=box.get('sync');return m&&NET.user&&m.uid===NET.user.id?m:null};
async function push(force){
  const m=mainS();if(m.sk)throw new Error('partie de saison');const g=sig(m),rev=await rpc('push',{p_data:m,p_rev:(seen()||{rev:0}).rev,p_force:!!force});
  if(rev===null)return false;
  box.set('sync',{uid:NET.user.id,rev,sig:g});NET.pushAt=Date.now();return true;
}
// Empreinte de tout ce qu'une partie a gagné ou dépensé. Un simple compteur de bambous ne voyait ni la mine, ni les raids, ni les achats
const sig=d=>{const {last,gps,allyAt,allyS,allyLeft,gT,fishAt,...o}=d,t=JSON.stringify(o,Object.keys(o).sort().concat(...Object.values(o).filter(v=>v&&typeof v==='object').map(v=>Object.keys(v))));let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h+'.'+t.length};
// Rien n'est jamais écrasé en silence : la partie en ligne ne remplace celle d'ici que si celle d'ici n'a rien gagné depuis le dernier envoi
async function syncSave(){if(SAI.on)return;NET.sync=true;try{await syncVrai()}finally{NET.sync=false}}
async function syncVrai(){
  const {data,error}=await NET.sb.from('panda_saves').select('data,rev,updated_at').eq('user_id',NET.user.id).maybeSingle();if(error)throw error;if(SAI.on)return;
  // L'empreinte du démarrage ne vaut que si le compte répond vite : plus tard, le joueur a déjà gagné des choses qu'il ne faut pas écraser
  const m=seen(),now=NET.sig0&&performance.now()-NET.sig0At<15000?NET.sig0:sig(S);NET.sig0=null;
  if(!data||m&&m.rev===data.rev){await push();return}
  // Dernier envoi bien arrivé, mais réponse perdue (page fermée juste après) : c'est la même partie, rien à demander
  if(data&&sig(data.data)===now){box.set('sync',{uid:NET.user.id,rev:data.rev,sig:now});return}
  if(m&&m.sig===now){takeSave(data);return}
  const ch=await choose(data);if(SAI.on)return;
  if(ch==='net'){keepCopy(S,'ici');takeSave(data)}else{keepCopy(data.data,'compte');await push(true);toast('Ta partie est sauvée sur ton compte')}
}
// La partie écartée reste sur l'appareil, au cas où le joueur se serait trompé
const keepCopy=(d,o)=>box.set('copie',{o,at:Date.now(),d:JSON.parse(JSON.stringify(d))});
const when=at=>new Date(at).toLocaleString(LANG==='en'?'en-GB':'fr-BE',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'});
const ahead=(a,b)=>{for(const f of [d=>+d.rebirths||0,d=>+d.max||0,d=>(d.skins||[]).length,d=>+d.jade||0])if(f(a)!==f(b))return f(a)>f(b);return false};
const saveCard=(t,d,o,at)=>`<div class="row sav"><div><b>${t}</b>${ahead(d,o)?'<em class="live">La plus avancée</em>':''}<div class="grid2"><span>Étape ${stageName(+d.max||0)}</span><span>${icon('jade',18)} ${fmt(+d.jade||0)}</span><span>Skins : ${(d.skins||[]).length}</span><span>Renaissances : ${+d.rebirths||0}</span><span>Château : vague ${+d.hunt||1}</span><span>${icon('sceau',18)} ${fmt(+d.seal||0)}</span></div>Dernière partie : ${when(at)}</div></div>`;
const choose=r=>new Promise(ok=>modal(`<h2>Quelle partie garder ?</h2><p>Ton compte et cet appareil ont chacun une partie. Rien n'est effacé : l'autre reste en copie dans les réglages.</p>${saveCard('Sur ton compte',r.data,S,+r.data.last||r.updated_at)}${saveCard('Sur cet appareil',S,r.data,S.last)}`,[['Celle du compte','g',()=>ok('net')],['Celle de cet appareil','',()=>ok('ici')]]));
function useSave(d){if(SAI.on||d.sk)return false;const a=skinJade();store.save(d);loadState();S.jv=a;noteJade('echange');changeScene();save();hud(true)}
function takeSave(r){if(useSave(r.data)===false)return;box.set('sync',{uid:NET.user.id,rev:r.rev,sig:sig(S)});welcome();toast('Partie récupérée !')}
async function autoPush(){
  if(NET.state!=='ok'||NET.busy||!mine())return;NET.busy=true;
  // Une question ne coupe jamais une arène, une mine ou un raid : elle attend le retour à l'aventure
  try{if(!await push()&&!SAI.on&&G.mode==='stage'&&!document.hidden)await syncSave()}catch(e){}
  NET.busy=false;
}
// Appelé par la boucle du jeu : un envoi par minute, plus un à chaque mise en veille
const netTick=()=>{saisonTick();if(NET.state==='ok'&&!document.hidden&&Date.now()-(NET.socAt||0)>30000){NET.socAt=Date.now();loadTalks()}if(SAI.on){inboxTick();chatTick();if(UI.sheet==='rang')ladderTick();return}if(NET.state==='ok'&&!NET.busy&&Date.now()-NET.pushAt>60000){NET.pushAt=Date.now();autoPush();if(GU&&GU.guild&&G.mode==='stage'&&(NET.gn=(NET.gn||0)+1)%4===0)loadGuild()}inboxTick();chatTick();ladderTick()};

// ── Classement ──
async function refreshBoard(){if(NET.state!=='ok')return;try{await autoPush();NET.board=await rpc('board')}catch(e){toast('Connexion impossible, réessaie plus tard')}redrawNet()}
async function addPending(){const c=box.get('ami');if(!c||!myRow())return;box.set('ami',null);await addFriend(c)}
async function joinPending(){const c=box.get('guilde');if(!c||!myRow())return;box.set('guilde',null);await guildDo('guild_join',{p_code:c},'Bienvenue dans la guilde !')}
async function addFriend(c){
  try{ajCode(await rpc('add',{p_code:c}));NET.board=await rpc('board')}
  catch(e){toast('Connexion impossible, réessaie plus tard')}redrawNet();
}
function ajCode(r){sfx(r==='ok'?'win':'no');toast({ok:'Ami ajouté !',inconnu:'Ce code n\'existe pas',soi:'C\'est ton propre code',deja:'Vous êtes déjà amis',plein:'50 amis au maximum',fiche:'Choisis d\'abord un pseudo'}[r])}
const field=(id,v,ph,n)=>`<input class="field" id="${id}" maxlength="${n}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${ph}" value="${v}">`;
const accepte=async()=>{await addPending();await joinPending();await sponPending()};
const okName=n=>n.length>1&&n.length<15&&!/[<>&"@/\\]/.test(n);
// Le pseudo : une seule fenêtre, règles comprises. « nom » garde ce qui était tapé quand il est refusé
const PSEUDOS={fr:[['Panda','Bambou','Jade','Dojo','Patate','Mochi'],['Turbo','Zen','Ninja','Dodu','Royal','Rapide','Malin','Furax']],en:[['Panda','Bamboo','Jade','Dojo','Potato','Mochi'],['Turbo','Zen','Ninja','Chubby','Royal','Speedy','Lucky','Epic']]};
const pseudoHasard=()=>PSEUDOS[LANG].map(l=>l[Math.random()*l.length|0]).join('')+(10+Math.random()*90|0);
const pseudoManque=()=>!!NET.cfg&&(NET.state==='off'||NET.state==='ok'&&!!NET.board&&!myRow());
const pseudoHtml=()=>`<div class="hero podium">${icon('rang',160)}</div><p>Pour jouer avec les autres, il te faut un pseudo : ton nom dans le classement, avec tes amis et dans ta guilde.</p>${wait()}<div style="text-align:center"><button class="btn g play" data-a="join">Choisir mon pseudo</button></div>`;
function joinModal(nom){
  const r=myRow(),neuf=box.get('regles')!==REGLES,inv=!r&&(box.get('maitre')||box.get('ami')||box.get('guilde'));
  modal(`${r?'':pandaPic('classique',20)}<h2>${r?'Changer de pseudo':'Choisis ton pseudo'}</h2>${inv?'<p>Encore une étape pour accepter l\'invitation.</p>':''}${field('nom','','2 à 14 lettres',14)}<button class="btn de" id="hasard" type="button" aria-label="Pseudo au hasard"><svg viewBox="-20 -20 40 40" aria-hidden="true"><rect x="-15" y="-15" width="30" height="30" rx="8" fill="#fffaf0" stroke="#4a2c1c" stroke-width="3"/>${[[-7,-7],[7,-7],[0,0],[-7,7],[7,7]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="#4a2c1c"/>`).join('')}</svg></button><p>C'est le nom que les autres joueurs verront. Tu pourras le changer. N'écris pas ton vrai nom complet.</p>
   ${neuf?'<div class="stat regl">En validant, tu acceptes les règles : pas d\'insulte, de haine, de contenu sexuel, de menace ni d\'arnaque, et aucune information personnelle.<br><a class="lien" href="regles.html" target="_blank" rel="noopener">Lire toutes les règles</a></div>':''}`,[['Valider','g',async()=>{
    const n=$('#nom').value.trim();if(!okName(n)){sfx('no');toast('Il faut 2 à 14 lettres, sans symbole');joinModal(n);return}
    box.set('regles',REGLES);if(NET.state!=='ok'&&!await connect(true)){toast('Connexion impossible, réessaie plus tard');return}
    // Un compte déjà connu a peut-être retrouvé son pseudo pendant la connexion : celui qui vient d'être tapé le remplace
    try{
      await rpc('join',{p_name:n});await push();NET.board=await rpc('board');sfx('win');toast('Pseudo enregistré !');if(r)return redrawNet();
      await addPending();const sp=!!box.get('maitre'),ici=!box.get('guilde')&&(UI.sheet==='reglages'||UI.sheet==='parrain');UI.ftab=box.get('guilde')?2:UI.ftab;await joinPending();
      if(sp)closeSheet();else if(!ici)openSheet('rang');await sponPending();
    }catch(e){sfx('no');const pris=/nom/.test(e&&e.message);toast(pris?'Ce pseudo n\'est pas possible':'Connexion impossible, réessaie plus tard');if(pris)joinModal(n)}redrawNet()}],[r?'Fermer':'Plus tard','']]);
  // Posé à part : un nom de joueur n'est jamais lu comme du code
  const e=$('#nom');if(e){e.value=nom||(r?r.name:'');e.style.textTransform='none';on($('#hasard'),()=>{sfx('ui');e.value=pseudoHasard()})}
}
const wait=()=>NET.state==='attente'?'<p>Connexion…</p>':'';
const leadPic=l=>`<span class="lead ${l.f&&DEC[l.f]&&DEC[l.f].k==='cadre'?'fr f-'+l.f:''}" style="background:${TIERBG[SKIN[l.skin].t-1]}">${pandaPic(l.skin,96)}</span><span class="lead arm" style="${rc(wpn(l.w).r)}"><i class="tier">${wpn(l.w).r+1}</i>${weaponPic(l.w,92)}</span>`;
const titreHtml=d=>`<span class="tit r${d.r||0}">${d.n}</span>`;
const titleOf=l=>l&&l.t&&DEC[l.t]&&DEC[l.t].k==='titre'?titreHtml(DEC[l.t]):'';
const mates=()=>(NET.board||[]).filter(r=>!r.me),lenders=()=>mates().filter(r=>okLead(r.lead));
// Mes amis et moi, du plus avancé au moins avancé dans le classement affiché
const boardRows=()=>[...(NET.board||[])].sort((a,b)=>UI.by?b.wave-a.wave||b.stage-a.stage:b.stage-a.stage||b.rebirths-a.rebirths);
function boardHtml(){
  const l=boardRows(),me=myRow(),head=byText();
  if(NET.state==='absent')return `${head}<p>Le classement marche sur la page web du jeu, pas dans cet aperçu.</p>`;
  if(!me)return head+pseudoHtml();
  const n=l.length>2?3:0;
  return `${head}${podiumHtml(l,r=>`data-n="${r.code}"`)}${l.map((r,i)=>i<n?'':`<div class="row rk ${r.me?'done':''} p${i}"><i>${i+1}</i>${okLead(r.lead)?leadPic(r.lead).split('<span class="lead arm')[0]:''}<div data-a="prof" data-v="${r.pid}"><b data-n="${r.code}"></b>${r.bot?BOT:''}${UI.by?`Étape ${stageName(r.stage)}`:titleOf(r.lead)}</div><span class="rw">${scoreOf(r)}</span></div>`).join('')}
   ${l.length<2?'<p>Invite tes amis : ils apparaîtront ici.</p>':''}
   <div class="row"><div><b>Ton code</b><span class="code" id="code"></span></div><button class="btn g" data-a="invite">Inviter</button></div>
   <div class="stat">Amis : ${l.length-1} sur ${GUEST.friends}</div>
   <div style="text-align:center"><button class="btn" data-a="addcode">Ajouter un ami</button><button class="btn" data-a="join">Changer de pseudo</button><button class="btn" data-a="blocked">Joueurs bloqués</button></div>`;
}
function leaderHtml(){
  const n=leadSlot(),me=myRow(),l=mates();
  const list=NET.state==='absent'?'<p>Les amis marchent sur la page web du jeu, pas dans cet aperçu.</p>'
   :!me?pseudoHtml()
   :`<div class="row"><div><b>Ton code</b><span class="code" id="code"></span></div><button class="btn g" data-a="invite">Inviter</button><button class="btn" data-a="addcode">Ajouter un ami</button></div>
    ${asksHtml()}${l.length?`<h3>Tes amis : ${l.length} sur ${GUEST.friends}</h3>`:'<p>Tu n\'as pas encore d\'ami ici. Touche « Ajouter un ami » et écris son pseudo.</p>'}
    ${l.map(f=>{const on=G.guest&&G.guest.code===f.code,left=guestLeft(f.code),ok=okLead(f.lead);return `<div class="row ld ${on?'done':''}">${ok?leadPic(f.lead):''}<div data-a="prof" data-v="${f.pid}"><b data-n="${f.code}"></b>${f.bot?BOT:''}${f.on?'<em class="live">En ligne</em>':`Étape ${stageName(f.stage)}`}${SAI.on?'':`<br>Reste ${clock(left)}`}</div><div class="two">${ok&&!SAI.on?`<button class="btn ${on?'r':left?'g':'no'}" data-a="${on?'sendback':'borrow'}" data-v="${f.code}">${on?'Renvoyer':'Appeler'}</button>`:''}${f.bot?`<button class="btn" data-a="prof" data-v="${f.pid}">Profil</button>`:`<button class="btn ${unread(f.code)?'dot':''}" data-a="chat" data-v="${f.code}">Message</button>`}</div></div>`}).join('')}`;
  return `<button class="row mbtn ${spPret()?'dot':''}" data-a="parrain">${pandaPic('maitre',20)}<div><b>Maître et Disciple</b>Invite un ami : ses progrès te rapportent du jade</div></button><div class="stat">${SAI.on?'Tes amis sont les mêmes dans tes deux parties. Leur renfort t\'attend dans ta partie normale.':'Chaque ami te prête son panda 15 minutes par jour. Plus tu as d\'amis, plus tu as de renfort.'}</div>${list}
   ${SAI.on?'':'<p>Sa force reste proche de celle de ton meilleur panda, même si ton ami est très en avance.</p>'}
   <h3>Ton panda leader</h3><p>C'est lui que tes amis peuvent appeler.</p>
   <div class="leads">${S.eq.map((k,i)=>k?`<button class="card arm ${i===n?'sel':''}" data-a="setlead" data-v="${i}" style="background:${TIERBG[SKIN[S.wear[i]].t-1]}">${pandaPic(S.wear[i],84)}${weaponPic(k,80)}</button>`:'').join('')}</div>`;
}
// La partie écartée lors d'un choix : on peut la reprendre, celle d'aujourd'hui prend alors sa place
function copyHtml(){
  const c=box.get('copie');if(!c||!c.d)return '';
  return `<h3>Partie en copie</h3>${saveCard(c.o==='compte'?'Venue du compte':'Venue de cet appareil',c.d,S,c.at)}<button class="btn" data-a="copie">Reprendre cette partie</button>`;
}
Object.assign(SHEETS,{rang(){const t=UI.ftab||0;return ['Communauté',`<div class="tabs"><button data-a="ftab" data-v="0" class="${t?'':'on'}">Amis</button><button data-a="ftab" data-v="1" class="${t===1?'on':''}">Classement</button><button data-a="ftab" data-v="2" class="${t===2?'on':''} ${NET.state==='ok'&&unread(null)?'dot':''}">Guilde</button></div><div class="body ${t===2?'war':''}">${t===2?guildHtml():t?ladderHtml():leaderHtml()}</div>`]}});
// Compte, dans les réglages
function accountHtml(){
  if(NET.state==='absent')return '<p>Ta partie est gardée sur cet appareil.</p>';
  if(NET.state==='erreur')return '<p>Connexion impossible. Ta partie reste gardée sur cet appareil.</p><button class="btn" data-a="retry">Réessayer</button>';
  askDiscord();const v=vias(),b=k=>viaOn(k)?`<button class="btn ${viaCl(k)}" data-a="${k}">${v.length?'Ajouter':'Continuer avec'} ${VIA[k]}</button>`:'',g=Object.keys(VIA).filter(k=>!v.includes(k)).map(b).join('');
  // L'appli propose Apple et Google ; la page web Google, et Discord si le serveur l'accepte
  if(NET.state!=='ok')return `<p>${viaOn('apple')?'Ta partie est gardée sur cet appareil. Relie un compte pour ne jamais la perdre.':!viaOn('google')?'Ta partie est gardée sur cet appareil.':viaOn('discord')?'Ta partie est gardée sur cet appareil. Avec un compte Google ou Discord, tu la retrouves sur tous tes appareils.':'Ta partie est gardée sur cet appareil. Avec un compte Google, tu la retrouves sur tous tes appareils.'}</p>${wait()}${g}`;
  return `<p>${v.length>1?'Ta partie est sauvée. Tous tes comptes reliés ouvrent cette partie.':v[0]==='apple'?'Ta partie est sauvée sur ton compte Apple. Ajoute Google pour la retrouver aussi sur Android et sur ordinateur.':v.length?`Ta partie est sauvée sur ton compte ${VIA[v[0]]}.`:'Ta partie est sauvée en ligne avec un compte invité. Relie un compte pour ne jamais la perdre.'}</p>${v.length?`<b class="mail" id="mail"></b>${g}<button class="btn g" data-a="switch">Changer de compte</button><button class="btn" data-a="logout">Se déconnecter</button>`:g}<button class="btn" data-a="forget">Supprimer mon compte</button>`;
}
Object.assign(ACT,{
 ftab(v){UI.ftab=+v;sfx('ui');drawSheet();if(+v===1)loadLadder()},
 borrow(c){const f=lenders().find(f=>f.code===c);if(f&&callGuest(f)){sfx('ally');save();drawSheet()}else{sfx('no');toast('Reviens demain : tu as utilisé les 15 minutes de cet ami')}},
 sendback(){dropGuest();sfx('ui');save();drawSheet()},
 setlead(v){mainS().lead=+v;sfx('buy');save();autoPush();drawSheet()},
 join(){sfx('ui');joinModal()},
 apple(){sfx('ui');signVia('apple',true)},
 google(){sfx('ui');signVia('google',true)},
 discord(){sfx('ui');signVia('discord',true)},
 switch(){sfx('ui');const go=k=>async()=>{await autoPush();signVia(k,false)};modal('<h2>Changer de compte ?</h2><p>Ta partie, ton nom et tes amis te suivent sur le nouveau compte, et quittent l\'ancien.</p>',[...Object.keys(VIA).filter(viaOn).map(k=>['Compte '+VIA[k],viaCl(k),go(k)]),['Annuler','']])},
 copie(){const c=box.get('copie');if(!c)return;sfx('ui');modal('<h2>Reprendre cette partie ?</h2><p>Ta partie actuelle prendra sa place dans la copie. Tu pourras revenir en arrière.</p>',[['Reprendre','g',async()=>{keepCopy(S,'ici');useSave(c.d);sfx('win');await autoPush();drawSheet()}],['Annuler','']])},
 async retry(){sfx('ui');await connect(false)},
 async invite(){
  const c=myRow().code,url=pageUrl()+'?ami='+c,text=tr('Viens me battre sur Bamboo Brigade !');
  try{if(navigator.share)await navigator.share({title:'Bamboo Brigade',text,url});else{await navigator.clipboard.writeText(url);toast('Lien copié !')}}catch(e){if(e.name!=='AbortError')toast('Donne ton code à ton ami')}},
 unfriend(i){const r=NET.board[+i];sfx('ui');modal('<h2>Retirer cet ami ?</h2><p>Vous ne verrez plus vos scores.</p>',[['Garder','g'],['Retirer','r',async()=>{try{await rpc('remove',{p_code:r.code});NET.board=await rpc('board')}catch(e){}redrawNet()}]])},
 async logout(){sfx('ui');await autoPush();await NET.sb.auth.signOut({scope:'local'}).catch(()=>{});Object.assign(NET,{state:'off',user:null,board:null,adm:false});$('#b-admin').style.display='none';box.set('compte',null);box.set('sync',null);redrawNet()}
});
// Les noms des joueurs sont posés comme du texte, après le dessin et la traduction du panneau
function fillNames(){const m=$('#mail');if(m)m.textContent=NET.user&&(NET.user.email||(NET.user.user_metadata||{}).full_name)||'';if(UI.sheet!=='rang')return;fillPeople();if(UI.ftab===2){fillGuild();return}const l=NET.board||[];$('#sheet').querySelectorAll('b[data-n]').forEach(e=>{e.textContent=l.find(r=>r.code===e.dataset.n).name});const c=$('#code');if(c)c.textContent=myRow().code}
Object.assign(EN,{
 'Communauté':'Community','Amis':'Friends','Atteins l\'étape # pour retrouver tes amis':'Reach stage # to meet your friends','Pandas':'Pandas','Classement':'Leaderboard','En renfort':'Extra panda',
 'Renvoyer':'Send back','Appeler':'Call','Sa force reste proche de celle de ton meilleur panda, même si ton ami est très en avance.':'Its strength stays close to your best panda, even if your friend is far ahead.','Ton panda leader':'Your leader panda','C\'est lui que tes amis peuvent appeler.':'This is the one your friends can call.','Amis : # sur #':'Friends: # of #',
 'À demain !':'See you tomorrow!','Le panda de ton ami rentre chez lui':'Your friend\'s panda is going home','Classement entre amis':'Friends leaderboard','La meilleure vague au château, du lundi au dimanche.':'Best castle wave, Monday to Sunday.','Tout le monde repart de zéro chaque semaine.':'Everyone starts over each week.',
 'Le classement marche sur la page web du jeu, pas dans cet aperçu.':'The leaderboard works on the game\'s web page, not in this preview.','Choisis un nom, partage ton code, et compare-toi à tes amis.':'Pick a name, share your code and see who goes furthest.','Rejoindre':'Join','Connexion…':'Connecting…',
 'Pas encore joué':'Not played yet','Invite tes amis : ils apparaîtront ici.':'Invite your friends: they will show up here.','Ton code':'Your code','Inviter':'Invite','Entrer un code':'Enter a code','Changer de nom':'Change name',
 'Connexion impossible. Ta partie reste gardée sur cet appareil.':'Can\'t connect. Your game is still saved on this device.','Continuer avec Google':'Continue with Google','Continuer avec Discord':'Continue with Discord','Ajouter Google':'Add Google','Ajouter Discord':'Add Discord','Compte Google':'Google account','Compte Discord':'Discord account','Ta partie est gardée sur cet appareil. Avec un compte Google ou Discord, tu la retrouves sur tous tes appareils.':'Your game is saved on this device. With a Google or Discord account, you get it back on all your devices.','Ta partie est sauvée. Tous tes comptes reliés ouvrent cette partie.':'Your game is saved. All your linked accounts open this game.','Continuer avec Apple':'Continue with Apple','Ajouter Apple':'Add Apple','Compte Apple':'Apple account','La connexion Apple n\'a pas abouti':'Apple sign-in didn\'t finish','Connexion Apple impossible pour le moment':'Apple sign-in isn\'t available right now','Ce compte Apple a déjà sa partie':'This Apple account already has a game','Rien n\'a changé : tu restes sur ta partie actuelle. Pour ouvrir l\'autre, déconnecte-toi, puis connecte-toi avec Apple.':'Nothing changed: you stay on your current game. To open the other one, sign out, then sign in with Apple.','Ta partie est gardée sur cet appareil. Relie un compte pour ne jamais la perdre.':'Your game is saved on this device. Link an account so you never lose it.','Ta partie est sauvée sur ton compte Apple. Ajoute Google pour la retrouver aussi sur Android et sur ordinateur.':'Your game is saved to your Apple account. Add Google to get it back on Android and computers too.','Ta partie est sauvée sur ton compte Discord.':'Your game is saved to your Discord account.','Ce compte Google a déjà sa partie':'This Google account already has a game','Ce compte Discord a déjà sa partie':'This Discord account already has a game','Rien n\'a changé : tu restes sur ta partie actuelle. Pour ouvrir l\'autre, déconnecte-toi, puis connecte-toi avec Google.':'Nothing changed: you stay on your current game. To open the other one, sign out, then sign in with Google.','Rien n\'a changé : tu restes sur ta partie actuelle. Pour ouvrir l\'autre, déconnecte-toi, puis connecte-toi avec Discord.':'Nothing changed: you stay on your current game. To open the other one, sign out, then sign in with Discord.','La connexion Discord n\'a pas abouti':'Discord sign-in didn\'t finish','Connexion Discord impossible pour le moment':'Discord sign-in isn\'t available right now','Ta partie est gardée sur cet appareil. Avec un compte Google, tu la retrouves sur tous tes appareils.':'Your game is saved on this device. With a Google account, you get it back on all your devices.',
 'Ta partie est sauvée sur ton compte Google.':'Your game is saved to your Google account.','Ta partie est sauvée en ligne avec un compte invité. Relie un compte pour ne jamais la perdre.':'Your game is saved online with a guest account. Link an account so you never lose it.','Se déconnecter':'Sign out','Changer de compte':'Switch account','Changer de compte ?':'Switch account?','Ta partie, ton nom et tes amis te suivent sur le nouveau compte, et quittent l\'ancien.':'Your game, name and friends move to the new account and leave the old one.','Supprimer mes données en ligne':'Delete my online data',
 'Ajouter':'Add','Viens me battre sur Bamboo Brigade !':'Come and beat me at Bamboo Brigade!','Lien copié !':'Link copied!','Donne ton code à ton ami':'Give your code to your friend','Retirer cet ami ?':'Remove this friend?','Vous ne verrez plus vos scores.':'You will no longer see each other\'s scores.','Garder':'Keep','Retirer':'Remove',
 'Supprimer mes données en ligne ?':'Delete my online data?','Ta sauvegarde en ligne, ton nom et tes amis seront effacés. Ta partie reste sur cet appareil.':'Your online save, name and friends will be deleted. Your game stays on this device.','Supprimer':'Delete','Données en ligne supprimées':'Online data deleted','Connexion impossible, réessaie plus tard':'Can\'t connect, try again later',
 'Choisis ton pseudo':'Pick your nickname','Changer de pseudo':'Change nickname','Choisir mon pseudo':'Pick my nickname','Pseudo au hasard':'Random nickname','Pseudo enregistré !':'Nickname saved!','Ce pseudo n\'est pas possible':'This nickname isn\'t allowed','Encore une étape pour accepter l\'invitation.':'One more step to accept the invitation.',
 'C\'est le nom que les autres joueurs verront. Tu pourras le changer. N\'écris pas ton vrai nom complet.':'This is the name other players will see. You can change it later. Don\'t use your full real name.','Pour jouer avec les autres, il te faut un pseudo : ton nom dans le classement, avec tes amis et dans ta guilde.':'To play with others you need a nickname: your name on the leaderboard, with friends and in your guild.',
 'En validant, tu acceptes les règles : pas d\'insulte, de haine, de contenu sexuel, de menace ni d\'arnaque, et aucune information personnelle.':'By tapping OK you accept the rules: no insults, hate, sexual content, threats or scams, and no personal information.','Deviens son ami : vous vous prêtez vos pandas et vous comparez vos progrès.':'Become friends: lend each other pandas and compare your progress.','Ton pseudo':'Your nickname','Pas encore choisi':'Not chosen yet','Choisir':'Pick','Valider':'OK','Il faut # à # lettres, sans symbole':'Use # to # letters, no symbols','Ami ajouté !':'Friend added!','Ce code n\'existe pas':'This code doesn\'t exist','C\'est ton propre code':'That\'s your own code','Vous êtes déjà amis':'You\'re already friends','# amis au maximum':'# friends at most','Choisis d\'abord un pseudo':'Pick a nickname first',
 'Un ami t\'invite !':'A friend invited you!','Rejoins son classement : la meilleure vague au château, chaque semaine.':'Join their leaderboard: best castle wave, every week.','Plus tard':'Later','La connexion Google n\'a pas abouti':'Google sign-in didn\'t finish','Connexion Google impossible pour le moment':'Google sign-in isn\'t available right now',
 'Quelle partie garder ?':'Which game do you want to keep?','Ton compte et cet appareil ont chacun une partie. Rien n\'est effacé : l\'autre reste en copie dans les réglages.':'Your account and this device each have a game. Nothing is deleted: the other one stays in Settings as a backup.','Sur ton compte':'On your account','Sur cet appareil':'On this device','La plus avancée':'Furthest ahead','Dernière partie':'Last played','Dernière partie : #':'Last played: #','Ta partie est sauvée sur ton compte':'Your game is saved to your account','Partie en copie':'Backup game','Venue du compte':'From your account','Venue de cet appareil':'From this device','Reprendre cette partie':'Use this game','Reprendre cette partie ?':'Use this game?','Ta partie actuelle prendra sa place dans la copie. Tu pourras revenir en arrière.':'Your current game will take its place in the backup. You can switch back.','Reprendre':'Use it','Le jeu est ouvert ailleurs':'The game is open somewhere else','Pour ne rien perdre, une seule fenêtre joue à la fois.':'To keep your progress safe, only one window plays at a time.','Jouer ici':'Play here','Celle du compte':'The account\'s','Celle de cet appareil':'This device\'s','Partie récupérée !':'Game restored!','Château : vague #':'Castle: wave #','Compte et sauvegarde':'Account and save','Confidentialité':'Privacy'});
