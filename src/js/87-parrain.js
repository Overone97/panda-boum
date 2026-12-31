// Maître et Disciple : inviter un joueur, gagner avec ses progrès. Tout est vérifié par le serveur (orbiluce, migration 024).
// Rien n'est donné pour une installation ou une note : seulement pour des étapes de jeu, exigence d'Apple et de Google.
const MAI={max:10,skin:3,jours:30,duo:20,part:5,duoJade:60,bienvenue:200,pas:[['Monde 3',50],['Monde 6',100],['Première renaissance',150],['7 jours joués',200]]};
const spBits=n=>[0,1,2,3].filter(i=>n&1<<i),spDuo=r=>r.moi>=MAI.part&&r.lui>=MAI.part&&r.moi+r.lui>=MAI.duo&&!r.pris;
// Combien de cadeaux attendent, côté maître et côté disciple
const spPret=()=>{const s=NET.sp;if(!s)return 0;const plein=s.n>=MAI.max;return (s.lien?s.l.reduce((n,d)=>n+(plein&&!d.paid?0:spBits(d.ready).length)+(d.paid&&d.lien&&spDuo(d)?1:0),0)+(s.m&&s.m.lien&&spDuo(s.m)?1:0):0)+(maitrePret()?1:0)};
const maitrePret=()=>!mainS().skins.includes('maitre')&&((NET.sp?NET.sp.act:0)>=MAI.skin||(mainS().qjT||0)>=MAI.jours);
async function loadSp(){if(!NET.sb||!myRow())return;try{NET.sp=await rpc('sponsor_json');if(UI.sheet==='parrain')drawSheet();hud(true)}catch(e){}}
// iPhone : l'icône de l'écran d'accueil a sa propre mémoire, séparée de Safari. L'invitation n'y passe pas seule : on donne le code à taper.
// Dans Messenger, Instagram ou Facebook, Google refuse la connexion et la mémoire est encore séparée : il faut ouvrir le vrai navigateur.
const UAG=typeof navigator==='undefined'?'':navigator.userAgent,DANSAPP=/FBAN|FBAV|FB_IAB|Instagram|Messenger/.test(UAG),IPHWEB=!DANSAPP&&/iPhone|iPad|iPod/.test(UAG)&&navigator.standalone!==true;
const maNote=c=>DANSAPP?`<div class="stat">Ouvre d'abord cette page dans ton vrai navigateur, avec le menu de l'écran. Ici, ta partie pourrait se perdre. Le code de ton maître est <b class="mcode">${c}</b></div>`
 :IPHWEB?`<div class="stat">Tu veux l'icône du jeu ? Installe-la avant d'accepter : Partager, puis « Sur l'écran d'accueil ». Ouvre le jeu par l'icône, touche la roue des réglages, puis « J'ai un maître », et tape <b class="mcode">${c}</b></div>`:'';
const peutMaitre=()=>S.max<15&&!S.rebirths&&!(NET.sp&&NET.sp.m)&&NET.state!=='absent';
const maBtn=()=>peutMaitre()?'<div style="text-align:center;margin:calc(12*var(--k)) 0"><button class="btn" data-a="macode">J\'ai un maître</button></div>':'';
// Le lien d'un maître attend que le joueur ait choisi un nom
async function sponPending(){
  const c=box.get('maitre');if(c&&myRow()){
    box.set('maitre',null);const r=await rpc('sponsor',{p_code:c}).catch(()=>'');if(r)box.set('mafait',c);else{box.set('maitre',c);toast('Connexion impossible, réessaie plus tard')}
    if(r==='ok'){NET.board=await rpc('board');await appliquer(await inbox(),true);sfx('win');modal(`${pandaPic('maitre',46)}<h2>Te voilà disciple !</h2><div class="big">${icon('jade')}+${MAI.bienvenue}</div><p>Ton maître est aussi ton ami. Son panda peut t'aider 30 minutes par jour pendant 7 jours.</p>`,[['Voir','g',()=>openSheetSafe('parrain')],['Jouer','']])}
    else if(r==='ancien'||r==='plein'){NET.board=await rpc('board');toast('Vous êtes maintenant amis')}
    else if(r==='inconnu'||r==='soi'||r==='deja'){sfx('no');toast({inconnu:'Ce code n\'existe pas',soi:'C\'est ton propre code',deja:'Tu as déjà un maître'}[r])}
  }
  await loadSp();const n=spPret();if(n>(box.get('spvu')||0)&&!UI.sheet&&G.mode==='stage')modal(`${pandaPic('maitre',40)}<h2>Un cadeau de parrainage !</h2><p>Tes progrès ou ceux d'un disciple ont payé.</p>`,[['Voir','g',()=>openSheetSafe('parrain')],['Plus tard','']],800);box.set('spvu',n);
}
const spDuoHtml=r=>`<div class="quete2"><span>Quête à deux : ${MAI.duo} boss cette semaine</span><span class="pb"><i style="width:${Math.min(100,(r.moi+r.lui)/MAI.duo*100)}%"></i><em>${Math.min(MAI.duo,r.moi+r.lui)}/${MAI.duo}</em></span><small>Toi : ${r.moi} · en face : ${r.lui} · ${MAI.part} chacun au moins</small>${r.pris?'<b class="ok">Reçu ✓</b>':`<button class="btn ${spDuo(r)?'g':'no'}" data-a="sptake" data-v="${r.code},4">${cur('jade',MAI.duoJade)}</button>`}</div>`;
Object.assign(SHEETS,{parrain(){
  const s=NET.sp,me=myRow(),t=`<div class="hero mai">${pandaPic('maitre',44)}<div><b>Invite un ami, deviens son maître</b><span>Plus il progresse, plus tu gagnes.</span></div></div>`;
  if(NET.state==='absent')return ['Maître et Disciple',`<div class="body">${t}<p>Le parrainage marche sur la page web du jeu, pas dans cet aperçu.</p></div>`];
  if(!me)return ['Maître et Disciple',`<div class="body">${t}<p>Choisis d'abord un pseudo : ton ami saura qui l'invite.</p><div style="text-align:center"><button class="btn g play" data-a="join">Choisir mon pseudo</button></div>${maBtn()}</div>`];
  if(!s)return ['Maître et Disciple',`<div class="body">${t}<p>Connexion…</p></div>`];
  const lien=s.lien?'':'<div class="stat">Pour recevoir les cadeaux, relie ton compte Google ou Discord dans les réglages.<br><button class="btn" data-a="spreg">Ouvrir les réglages</button></div>';
  const own=S.skins.includes('maitre'),q=S.qjT||0;
  return ['Maître et Disciple',`<div class="body">${t}<div style="text-align:center;margin-bottom:calc(14*var(--k))"><button class="btn g play" data-a="spinvite">Inviter un disciple</button></div>${s.m?'':maBtn()}${lien}
   ${s.m?`<h3>Ton maître</h3><div class="row mdis"><b data-t="${encodeURIComponent(s.m.name)}"></b>${spDuoHtml(s.m)}</div>`:''}
   <h3>Tes disciples : ${s.n} sur ${MAI.max} récompensés</h3>
   ${s.l.length?s.l.map(d=>{const pl=s.n>=MAI.max&&!d.paid;return `<div class="row mdis ${pl?'off':''}"><b data-t="${encodeURIComponent(d.name)}"></b><small>Étape ${stageName(d.stage)} · jours joués : ${Math.min(7,d.days)} sur 7</small>${d.lien?'':'<small class="att">Compte Google ou Discord pas encore relié</small>'}
     <div class="pas">${MAI.pas.map(([n,j],i)=>d.paid&1<<i?`<span class="fait"><i>✓</i>${n}</span>`:`<button class="${d.ready&1<<i&&s.lien&&!pl?'pret':''}" data-a="sptake" data-v="${d.code},${i}">${cur('jade',j)}${n}</button>`).join('')}</div>${d.paid?spDuoHtml(d):''}</div>`}).join(''):`<div class="pas ex">${MAI.pas.map(([n,j])=>`<span>${cur('jade',j)}${n}</span>`).join('')}</div><p>Voilà ce que chaque disciple te rapporte. Et ton ami reçoit ${MAI.bienvenue} jades en arrivant.</p>`}
   <h3>Le skin Maître</h3><div class="row mskin">${pandaPic('maitre',22)}<div><b>${own?'Il est à toi !':`Disciples au monde 6 : ${Math.min(MAI.skin,s.act)} sur ${MAI.skin}`}</b>${own?'Tu peux le porter dans les skins.':`Ou sans inviter personne : tes quêtes du jour finies ${MAI.jours} jours. Tu en es à ${Math.min(MAI.jours,q)}.`}</div>${own?'':`<button class="btn ${maitrePret()?'g':'no'}" data-a="spskin">Prendre</button>`}</div>
   <p>Un disciple est un nouveau joueur : monde 3 au plus quand il accepte ton invitation.</p></div>`];
}});
Object.assign(ACT,{
 parrain(){sfx('ui');UI.sheet='parrain';UI.view='inv';drawSheet();$('#sheet .body').scrollTop=0;loadSp();deja('parrain')},
 macode(){sfx('ui');modal(`${pandaPic('maitre',34)}<h2>Le code de ton maître</h2>${field('mcod','','6 caractères',6)}<p>Il est dans le message d'invitation.</p>`,[['Valider','g',()=>{
  const c=$('#mcod').value.trim().toUpperCase();if(!/^[A-Z2-9]{6}$/.test(c)){sfx('no');toast('Ce code n\'existe pas');return}
  box.set('maitre',c);closeSheet();if(myRow())sponPending();else joinModal()}],['Fermer','']])},
 spreg(){openSheet('reglages')},
 async spinvite(){
  const url=pageUrl()+'?maitre='+myRow().code,text=tr('Deviens mon disciple sur Bamboo Brigade !')+' '+tr('Mon code de maître :')+' '+myRow().code;
  try{if(navigator.share)await navigator.share({title:'Bamboo Brigade',text,url});else{await navigator.clipboard.writeText(url);toast('Lien copié !')}}catch(e){if(e.name!=='AbortError')modal(`<h2>Ton lien</h2><p style="user-select:text;-webkit-user-select:text;word-break:break-all">${url}</p>`,[['Fermer','']])}},
 async sptake(v){
  if(NET.spB)return;const [c,i]=v.split(','),s=NET.sp,d=s&&(s.l.find(x=>x.code===c)||s.m&&s.m.code===c&&s.m);if(!d)return;
  if(!s.lien){sfx('no');toast('Relie d\'abord ton compte Google ou Discord');return}
  if(+i===4?!spDuo(d):!(d.ready&1<<i)){sfx('no');toast(+i===4?'La quête à deux n\'est pas finie':s.l.includes(d)&&!d.lien?'Compte Google ou Discord pas encore relié':'Ton disciple n\'y est pas encore');return}
  NET.spB=true;try{const j=await rpc('sponsor_take',{p_code:c,p_step:+i});if(j>0){if(SAI.on){sfx('win');toast('Reçu ! Ton jade t\'attend dans ta partie normale')}else await appliquer(await inbox())}else{sfx('no');toast(j<0?'10 disciples récompensés au plus':'Pas encore disponible')}}catch(e){toast('Connexion impossible, réessaie plus tard')}
  NET.spB=false;await loadSp();box.set('spvu',spPret())},
 spskin(){if(SAI.on){sfx('no');toast('Il t\'attend dans ta partie normale');return}if(!maitrePret()){sfx('no');toast(`Il faut ${MAI.skin} disciples au monde 6, ou ${MAI.jours} jours de quêtes`);return}
  S.skins.push('maitre');save();autoPush();sfx('win');R.flash=.5;drawSheet();modal(`<h2>${SKIN.maitre.n} rejoint la bande !</h2>${pandaPic('maitre',52)}<div class="big">${icon('puissance')}${pct(SKIN.maitre.b)}</div>`,[['Génial !','g']])}
});
Object.assign(EN,{'Mon code de maître :':'My master code:','J\'ai un maître':'I have a master','Un ami t\'a invité ? Tape son code':'Invited by a friend? Enter their code','Le code de ton maître':'Your master\'s code','Il est dans le message d\'invitation.':'It is in the invitation message.','Tu as déjà un maître':'You already have a master',
 'Ouvre d\'abord cette page dans ton vrai navigateur, avec le menu de l\'écran. Ici, ta partie pourrait se perdre. Le code de ton maître est':'First open this page in your real browser, using the on-screen menu. Here, your game could be lost. Your master\'s code is',
 'Tu veux l\'icône du jeu ? Installe-la avant d\'accepter : Partager, puis « Sur l\'écran d\'accueil ». Ouvre le jeu par l\'icône, touche la roue des réglages, puis « J\'ai un maître », et tape':'Want the game icon? Install it before accepting: Share, then "Add to Home Screen". Open the game from the icon, tap the settings wheel, then "I have a master", and enter',
 'Maître et Disciple':'Master and Disciple','Maître':'Master','Invite un ami, deviens son maître':'Invite a friend, become their master','Plus il progresse, plus tu gagnes.':'The further they go, the more you earn.',
 'Le parrainage marche sur la page web du jeu, pas dans cet aperçu.':'Invitations work on the game\'s web page, not in this preview.','Choisis d\'abord un pseudo : ton ami saura qui l\'invite.':'Pick a nickname first, so your friend knows who is inviting.',
 'Pour recevoir les cadeaux, relie ton compte Google ou Discord dans les réglages.':'To receive gifts, link your Google or Discord account in the settings.','Ouvrir les réglages':'Open settings','Inviter un disciple':'Invite a disciple','Ton maître':'Your master',
 'Tes disciples : # sur # récompensés':'Your disciples: # of # rewarded','Étape # · jours joués : # sur #':'Stage # · days played: # of #','Compte Google ou Discord pas encore relié':'Google or Discord account not linked yet',
 'Monde #':'World #','Première renaissance':'First rebirth','# jours joués':'# days played','Quête à deux : # boss cette semaine':'Duo quest: # bosses this week','Toi : # · en face : # · # chacun au moins':'You: # · partner: # · at least # each',
 'Voilà ce que chaque disciple te rapporte. Et ton ami reçoit # jades en arrivant.':'This is what each disciple earns you. They get # jade on arrival.','Le skin Maître':'The Master skin','Il est à toi !':'It\'s yours!','Disciples au monde # : # sur #':'Disciples in world #: # of #',
 'Tu peux le porter dans les skins.':'You can wear it from the skins.','Ou sans inviter personne : tes quêtes du jour finies # jours. Tu en es à #.':'Or without inviting anyone: finish your daily quests on # days. You are at #.',
 'Un disciple est un nouveau joueur : monde # au plus quand il accepte ton invitation.':'A disciple is a new player: world # at most when they accept your invitation.','Deviens mon disciple sur Bamboo Brigade !':'Become my disciple on Bamboo Brigade!','Ton lien':'Your link',
 'Relie d\'abord ton compte Google ou Discord':'Link your Google or Discord account first','La quête à deux n\'est pas finie':'The duo quest isn\'t finished','Ton disciple n\'y est pas encore':'Your disciple isn\'t there yet','# disciples récompensés au plus':'# rewarded disciples at most','Pas encore disponible':'Not available yet',
 'Il faut # disciples au monde #, ou # jours de quêtes':'You need # disciples in world #, or # days of quests','Te voilà disciple !':'You are now a disciple!','Ton maître est aussi ton ami. Son panda peut t\'aider # minutes par jour pendant # jours.':'Your master is also your friend. Their panda can help you # minutes a day for # days.','Jouer':'Play',
 'Vous êtes maintenant amis':'You are now friends','Un cadeau de parrainage !':'An invitation gift!','Tes progrès ou ceux d\'un disciple ont payé.':'Your progress or a disciple\'s has paid off.','Un maître t\'invite !':'A master invites you!',
 'Deviens son disciple : # jades en arrivant, et son panda pour t\'aider.':'Become their disciple: # jade on arrival, and their panda to help you.','Accepter':'Accept','Cadeau de parrainage !':'Invitation gift!','Parrainage':'Invitations',
 'Invite un ami : ses progrès te rapportent du jade':'Invite a friend: their progress earns you jade','Gagne-le avec le parrainage, ou en finissant tes quêtes du jour # jours.':'Earn it by inviting friends, or by finishing your daily quests on # days.','Comment l\'avoir':'How to get it','Pas de synergie : son bonus compte seul.':'No synergy: its bonus counts on its own.'});
