// Compte et classement entre amis. Sans compte, la partie reste sur l'appareil ; le joueur choisit lui-même d'en créer un.
// La bibliothèque Supabase n'est chargée qu'à ce moment-là. Hors de la page web du jeu, tout ceci reste éteint.
const NET={state:'off',cfg:null,sb:null,user:null,board:null,cut0:0,busy:false,pushAt:0};// off | absent | attente | ok | erreur
const box={get(k){try{return JSON.parse(localStorage.getItem('panda-boum.'+k))}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem('panda-boum.'+k):localStorage.setItem('panda-boum.'+k,JSON.stringify(v))}catch(e){}}};
const isGoogle=()=>!!NET.user&&(NET.user.identities||[]).some(i=>i.provider==='google');
const myRow=()=>NET.board&&NET.board.find(r=>r.me);
const pageUrl=()=>location.origin+location.pathname;
const redrawNet=()=>{if(UI.sheet==='rang'||UI.sheet==='reglages')drawSheet();hud(true)};

async function netConfig(){
  const q=new URLSearchParams(location.search);
  if(q.get('api')&&/^(localhost|127\.0\.0\.1)$/.test(location.hostname))return {url:q.get('api'),key:'test',google:true};
  if(!/^http/.test(location.protocol))return null;
  try{const r=await fetch('online-config.json',{cache:'no-store'}),c=r.ok?await r.json():null;return c&&/^https:\/\/[^/]+$/.test(c.url)&&c.key?c:null}catch(e){return null}
}
const loadLib=()=>window.supabase?Promise.resolve():new Promise((ok,ko)=>{const s=document.createElement('script');s.src='vendor/supabase.js';s.onload=ok;s.onerror=()=>ko(new Error('bibliothèque'));document.head.append(s)});
async function rpc(f,a){const {data,error}=await NET.sb.rpc('panda_'+f,a);if(error)throw error;return data}

async function startNet(){
  NET.cut0=S.cut;
  // Lien d'invitation : le code attend que le joueur ait choisi un nom
  const q=new URLSearchParams(location.search),ami=(q.get('ami')||'').toUpperCase();
  if(/^[A-Z2-9]{6}$/.test(ami)){box.set('ami',ami);q.delete('ami');history.replaceState(null,'',location.pathname+(q.size?'?'+q:'')+location.hash)}
  const back=/[#&?](access_token|error_code|error)=/.test(location.href),err=/error_code=(\w+)/.exec(location.href);
  NET.cfg=await netConfig();
  if(!NET.cfg){NET.state='absent';return}
  if(err)history.replaceState(null,'',location.pathname);
  if(box.get('compte')||back)await connect(false);
  // Ce compte Google existe déjà (autre appareil, autre jeu du studio) : on s'y connecte en emportant la fiche d'invité
  if(err&&err[1]==='identity_already_exists'&&NET.state==='ok')return signGoogle(false);
  if(err)toast('La connexion Google n\'a pas abouti');
  if(box.get('ami')&&!UI.sheet)modal(`<h2>Un ami t'invite !</h2><p>Rejoins son classement : la meilleure vague au château, chaque semaine.</p>`,[['Rejoindre','g',()=>joinModal()],['Plus tard','']]);
}
async function openClient(){
  await loadLib();
  if(!NET.sb){
    NET.sb=window.supabase.createClient(NET.cfg.url,NET.cfg.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit',storageKey:'panda-boum.auth'}});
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
    await syncSave();NET.board=await rpc('board');NET.state='ok';await addPending();
  }catch(e){console.warn('Panda Boum en ligne :',e&&e.message);NET.state='erreur'}
  redrawNet();return NET.state==='ok';
}
async function signGoogle(link){
  try{
    await openClient();const {data:{session}}=await NET.sb.auth.getSession(),options={redirectTo:pageUrl()};save();
    if(session&&link){const r=await NET.sb.auth.linkIdentity({provider:'google',options});if(!r.error)return}
    if(session)box.set('move',await rpc('move_out').catch(()=>null));
    box.set('compte',1);const r=await NET.sb.auth.signInWithOAuth({provider:'google',options});if(r.error)throw r.error;
  }catch(e){sfx('no');toast('Connexion Google impossible pour le moment')}
}

// ── Sauvegarde ──
const seen=()=>{const m=box.get('sync');return m&&NET.user&&m.uid===NET.user.id?m:null};
async function push(force){
  const cut=S.cut,rev=await rpc('push',{p_data:S,p_rev:(seen()||{rev:0}).rev,p_force:!!force});
  if(rev===null)return false;
  box.set('sync',{uid:NET.user.id,rev,cut});NET.pushAt=Date.now();return true;
}
// Rien n'est jamais écrasé en silence : si les deux parties ont avancé chacune de leur côté, le joueur choisit
async function syncSave(){
  const {data,error}=await NET.sb.from('panda_saves').select('data,rev,updated_at').eq('user_id',NET.user.id).maybeSingle();if(error)throw error;
  const m=seen();
  if(!data||m&&m.rev===data.rev){await push();return}
  const idle=m?NET.cut0===m.cut:S.max<3&&!S.rebirths;
  if(idle||await choose(data)==='net')takeSave(data);else await push(true);
}
const saveCard=(t,d,at)=>`<div class="row"><div><b>${t}</b>Étape ${stageName(d.max||0)}<br>Renaissances : ${+d.rebirths||0}<br>Skins : ${(d.skins||[]).length}<br>Château : vague ${+d.hunt||1}<br>${new Date(at).toLocaleString(LANG==='en'?'en-GB':'fr-BE',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})}</div></div>`;
const choose=r=>new Promise(ok=>modal(`<h2>Quelle partie garder ?</h2><p>Ton compte et cet appareil ont chacun une partie. L'autre sera remplacée.</p>${saveCard('Ton compte',r.data,r.updated_at)}${saveCard('Cet appareil',S,Date.now())}`,[['Celle du compte','g',()=>ok('net')],['Celle de cet appareil','',()=>ok('ici')]]));
function takeSave(r){
  store.save(r.data);loadState();NET.cut0=S.cut;box.set('sync',{uid:NET.user.id,rev:r.rev,cut:S.cut});
  G.pandas=[];G.time=0;syncSquad();startStage();save();hud(true);welcome();toast('Partie récupérée !');
}
async function autoPush(){
  if(NET.state!=='ok'||NET.busy)return;NET.busy=true;
  try{if(!await push())await syncSave()}catch(e){}
  NET.busy=false;
}
// Appelé par la boucle du jeu : un envoi par minute, plus un à chaque mise en veille
const netTick=()=>{if(NET.state==='ok'&&!NET.busy&&Date.now()-NET.pushAt>60000){NET.pushAt=Date.now();autoPush()}};

// ── Classement ──
async function refreshBoard(){if(NET.state!=='ok')return;try{await autoPush();NET.board=await rpc('board')}catch(e){toast('Connexion impossible, réessaie plus tard')}redrawNet()}
async function addPending(){const c=box.get('ami');if(!c||!myRow())return;box.set('ami',null);await addFriend(c)}
async function addFriend(c){
  try{const r=await rpc('add',{p_code:c});sfx(r==='ok'?'win':'no');toast({ok:'Ami ajouté !',inconnu:'Ce code n\'existe pas',soi:'C\'est ton propre code',deja:'Vous êtes déjà amis',plein:'50 amis au maximum',fiche:'Choisis d\'abord un nom'}[r]);NET.board=await rpc('board')}
  catch(e){toast('Connexion impossible, réessaie plus tard')}redrawNet();
}
const field=(id,v,ph,n)=>`<input class="field" id="${id}" maxlength="${n}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${ph}" value="${v}">`;
const okName=n=>n.length>1&&n.length<15&&!/[<>&"@/\\]/.test(n);
function joinModal(){
  const r=myRow();
  modal(`<h2>Ton nom de panda</h2>${field('nom','','2 à 14 lettres',14)}<p>Tes amis verront ce nom. N'écris pas ton vrai nom complet.</p>`,[['Valider','g',async()=>{
    const n=$('#nom').value.trim();if(!okName(n)){sfx('no');toast('Il faut 2 à 14 lettres, sans symbole');joinModal();return}
    if(NET.state!=='ok'&&!await connect(true)){toast('Connexion impossible, réessaie plus tard');return}
    try{await rpc('join',{p_name:n});await push();NET.board=await rpc('board');sfx('win');await addPending();openSheet('rang')}catch(e){sfx('no');toast('Connexion impossible, réessaie plus tard')}redrawNet()}],['Fermer','']]);
  // Posé à part : un nom de joueur n'est jamais lu comme du code
  if($('#nom')){if(r)$('#nom').value=r.name;$('#nom').style.textTransform='none'}
}
const wait=()=>NET.state==='attente'?'<p>Connexion…</p>':'';
Object.assign(SHEETS,{
 rang(){
  const l=NET.board||[],me=myRow(),head='<div class="stat">La meilleure vague au château, du lundi au dimanche.<br>Tout le monde repart de zéro chaque semaine.</div>';
  if(NET.state==='absent')return ['Entre amis',`<div class="body">${head}<p>Le classement marche sur la page web du jeu, pas dans cet aperçu.</p></div>`];
  if(!me)return ['Entre amis',`<div class="body">${head}<div class="hero podium">${icon('rang',160)}</div><p>Choisis un nom, partage ton code, et compare-toi à tes amis.</p>${wait()}<div style="text-align:center"><button class="btn g play" data-a="join">Rejoindre</button></div></div>`];
  return ['Entre amis',`<div class="body">${head}${l.map((r,i)=>`<div class="row rk ${r.me?'done':''} p${i}"><i>${i+1}</i><div><b data-n="${i}"></b>Étape ${stageName(r.stage)}</div><span class="rw">${r.wave?`Vague ${r.wave}`:'Pas encore joué'}</span>${r.me?'':`<button class="off1" data-a="unfriend" data-v="${i}" aria-label="Retirer"></button>`}</div>`).join('')}
   ${l.length<2?'<p>Invite tes amis : ils apparaîtront ici.</p>':''}
   <div class="row"><div><b>Ton code</b><span class="code" id="code"></span></div><button class="btn g" data-a="invite">Inviter</button></div>
   <div style="text-align:center"><button class="btn" data-a="addcode">Entrer un code</button><button class="btn" data-a="join">Changer de nom</button></div></div>`]},
});
// Compte, dans les réglages
function accountHtml(){
  if(NET.state==='absent')return '<p>Ta partie est gardée sur cet appareil.</p>';
  if(NET.state==='erreur')return '<p>Connexion impossible. Ta partie reste gardée sur cet appareil.</p><button class="btn" data-a="retry">Réessayer</button>';
  const g=NET.cfg&&NET.cfg.google?'<button class="btn g" data-a="google">Continuer avec Google</button>':'';
  if(NET.state!=='ok')return `<p>Ta partie est gardée sur cet appareil. Avec un compte Google, tu la retrouves sur tous tes appareils.</p>${wait()}${g}`;
  return `<p>${isGoogle()?'Ta partie est sauvée sur ton compte Google.':'Ta partie est sauvée en ligne avec un compte invité. Relie Google pour ne jamais la perdre.'}</p>${isGoogle()?'<button class="btn" data-a="logout">Se déconnecter</button>':g}<button class="btn" data-a="forget">Supprimer mes données en ligne</button>`;
}
Object.assign(ACT,{
 join(){sfx('ui');joinModal()},
 google(){sfx('ui');signGoogle(true)},
 async retry(){sfx('ui');await connect(false)},
 addcode(){sfx('ui');modal(`<h2>Code de ton ami</h2>${field('cod','','6 caractères',6)}`,[['Ajouter','g',()=>addFriend($('#cod').value.trim())],['Fermer','']])},
 async invite(){
  const c=myRow().code,url=pageUrl()+'?ami='+c,text=tr('Viens me battre sur Panda Boum !');
  try{if(navigator.share)await navigator.share({title:'Panda Boum',text,url});else{await navigator.clipboard.writeText(url);toast('Lien copié !')}}catch(e){if(e.name!=='AbortError')toast('Donne ton code à ton ami')}},
 unfriend(i){const r=NET.board[+i];sfx('ui');modal('<h2>Retirer cet ami ?</h2><p>Vous ne verrez plus vos scores.</p>',[['Garder','g'],['Retirer','r',async()=>{try{await rpc('remove',{p_code:r.code});NET.board=await rpc('board')}catch(e){}redrawNet()}]])},
 async logout(){sfx('ui');await autoPush();await NET.sb.auth.signOut({scope:'local'}).catch(()=>{});Object.assign(NET,{state:'off',user:null,board:null});box.set('compte',null);redrawNet()},
 forget(){modal('<h2>Supprimer mes données en ligne ?</h2><p>Ta sauvegarde en ligne, ton nom et tes amis seront effacés. Ta partie reste sur cet appareil.</p>',[['Garder','g'],['Supprimer','r',async()=>{
  try{await rpc('forget');box.set('sync',null);await NET.sb.auth.signOut({scope:'local'}).catch(()=>{});Object.assign(NET,{state:'off',user:null,board:null});box.set('compte',null);toast('Données en ligne supprimées')}catch(e){toast('Connexion impossible, réessaie plus tard')}redrawNet()}]])}
});
// Les noms des joueurs sont posés comme du texte, après le dessin et la traduction du panneau
function fillNames(){if(UI.sheet!=='rang'||!myRow())return;$('#sheet').querySelectorAll('[data-n]').forEach(e=>{e.textContent=NET.board[+e.dataset.n].name});const c=$('#code');if(c)c.textContent=myRow().code}
Object.assign(EN,{
 'Entre amis':'With friends','Rang':'Rank','Atteins l\'étape #-# pour ouvrir le classement':'Reach stage #-# to open the leaderboard','Classement entre amis':'Friends leaderboard','La meilleure vague au château, du lundi au dimanche.':'Best castle wave, Monday to Sunday.','Tout le monde repart de zéro chaque semaine.':'Everyone starts over each week.',
 'Le classement marche sur la page web du jeu, pas dans cet aperçu.':'The leaderboard works on the game\'s web page, not in this preview.','Choisis un nom, partage ton code, et compare-toi à tes amis.':'Pick a name, share your code and see who goes furthest.','Rejoindre':'Join','Connexion…':'Connecting…',
 'Pas encore joué':'Not played yet','Invite tes amis : ils apparaîtront ici.':'Invite your friends: they will show up here.','Ton code':'Your code','Inviter':'Invite','Entrer un code':'Enter a code','Changer de nom':'Change name',
 'Connexion impossible. Ta partie reste gardée sur cet appareil.':'Can\'t connect. Your game is still saved on this device.','Continuer avec Google':'Continue with Google','Ta partie est gardée sur cet appareil. Avec un compte Google, tu la retrouves sur tous tes appareils.':'Your game is saved on this device. With a Google account, you get it back on all your devices.',
 'Ta partie est sauvée sur ton compte Google.':'Your game is saved to your Google account.','Ta partie est sauvée en ligne avec un compte invité. Relie Google pour ne jamais la perdre.':'Your game is saved online with a guest account. Link Google so you never lose it.','Se déconnecter':'Sign out','Supprimer mes données en ligne':'Delete my online data',
 'Code de ton ami':'Your friend\'s code','Ajouter':'Add','Viens me battre sur Panda Boum !':'Come and beat me at Panda Boum!','Lien copié !':'Link copied!','Donne ton code à ton ami':'Give your code to your friend','Retirer cet ami ?':'Remove this friend?','Vous ne verrez plus vos scores.':'You will no longer see each other\'s scores.','Garder':'Keep','Retirer':'Remove',
 'Supprimer mes données en ligne ?':'Delete my online data?','Ta sauvegarde en ligne, ton nom et tes amis seront effacés. Ta partie reste sur cet appareil.':'Your online save, name and friends will be deleted. Your game stays on this device.','Supprimer':'Delete','Données en ligne supprimées':'Online data deleted','Connexion impossible, réessaie plus tard':'Can\'t connect, try again later',
 'Ton nom de panda':'Your panda name','Tes amis verront ce nom. N\'écris pas ton vrai nom complet.':'Your friends will see this name. Don\'t use your full real name.','Valider':'OK','Il faut # à # lettres, sans symbole':'Use # to # letters, no symbols','Ami ajouté !':'Friend added!','Ce code n\'existe pas':'This code doesn\'t exist','C\'est ton propre code':'That\'s your own code','Vous êtes déjà amis':'You\'re already friends','# amis au maximum':'# friends at most','Choisis d\'abord un nom':'Pick a name first',
 'Un ami t\'invite !':'A friend invited you!','Rejoins son classement : la meilleure vague au château, chaque semaine.':'Join their leaderboard: best castle wave, every week.','Plus tard':'Later','La connexion Google n\'a pas abouti':'Google sign-in didn\'t finish','Connexion Google impossible pour le moment':'Google sign-in isn\'t available right now',
 'Quelle partie garder ?':'Which game do you want to keep?','Ton compte et cet appareil ont chacun une partie. L\'autre sera remplacée.':'Your account and this device each have a game. The other one will be replaced.','Ton compte':'Your account','Cet appareil':'This device','Celle du compte':'The account\'s','Celle de cet appareil':'This device\'s','Partie récupérée !':'Game restored!','Château : vague #':'Castle: wave #','Compte et sauvegarde':'Account and save','Confidentialité':'Privacy'});
