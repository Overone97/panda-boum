// Messages entre amis et dans la guilde. Tout passe par le serveur : on n'écrit qu'à ses amis ou à sa guilde,
// les liens et numéros sont refusés, et chaque message reçu peut être signalé. Le texte des joueurs n'est jamais lu comme du code.
const CHAT={who:null,name:'',list:[],busy:false,at:0,gone:false},TALK={f:{},g:null};
const seenMsg=()=>box.get('lus')||{};
const unread=(c,s=seenMsg())=>{const last=c===null?TALK.g:TALK.f[c];return !!last&&last>(s[c===null?'*':c]||0)};
const unreadAny=()=>NET.state==='ok'&&(ASK.l.length>0||unread(null)||Object.keys(TALK.f).some(c=>unread(c)));
// vu : dernier message annoncé avant la lecture. Il compte comme lu même si la conversation ne le montre plus, sinon la bulle resterait
function markRead(vu){
  const last=CHAT.list.filter(m=>!m.me).pop(),k=CHAT.who===null?'*':CHAT.who,s=seenMsg(),n=Math.max(last?last.id:0,vu||0);
  if(n>(s[k]||0)){s[k]=n;box.set('lus',s)}
}
async function loadTalks(){
  if(NET.state!=='ok'||!myRow())return;const was=unreadAny(),n=ASK.l.length;
  try{const t=await rpc('talks');TALK.f=t.f||{};TALK.g=t.g;ASK.l=t.asks||[];if(Object.keys(TALK.f).some(c=>unread(c)&&!NET.board.some(r=>r.code===c)))NET.board=await rpc('board')}catch(e){return}
  if(UI.sheet==='chat')return;if(ASK.l.length>n)toast('Nouvelle demande d\'ami !');else if(unreadAny()&&!was){if(bullePeut())sfx('ui');else toast('Nouveau message !')}if(UI.sheet==='rang'&&unreadAny()!==was)drawSheet();hud(true);
}
async function loadChat(){
  if(CHAT.busy||NET.state!=='ok')return;CHAT.busy=true;CHAT.at=Date.now();const who=CHAT.who,vu=who===null?TALK.g:TALK.f[who];
  try{
    const l=await rpc('chat',{p_with:who,p_after:CHAT.list.length?CHAT.list[CHAT.list.length-1].id:0});
    if(who===CHAT.who){CHAT.gone=!l;if(l&&l.length)CHAT.list=[...CHAT.list,...l].slice(-100);CHAT.ready=true;if(UI.sheet==='chat'){markRead(vu);fillChat(!!(l&&l.length))}}
  }catch(e){}
  CHAT.busy=false;if(who!==CHAT.who)loadChat();
}
function openChat(who,name){
  Object.assign(CHAT,{who,name,list:[],ready:false,gone:false,jeu:false});UI.sheet='chat';sfx('ui');drawSheet();$('#sheet').classList.add('on');hud(true);loadChat();
}
// Conversation ouverte : une lecture toutes les 4 secondes
const chatTick=()=>{if(UI.sheet==='chat'&&!document.hidden&&Date.now()-CHAT.at>4000)loadChat()};
function fillChat(down){
  const el=$('#msgs');if(!el)return;
  $('#sheet h2').textContent=CHAT.name;$('#sheet .say').onsubmit=e=>{e.preventDefault();sendMsg()};
  if(!CHAT.list.length){el.innerHTML=trHTML(`<p>${CHAT.gone?'Cette conversation n\'est plus ouverte.':CHAT.ready?'Aucun message pour l\'instant. Dis bonjour !':'Connexion…'}</p>`);return}
  el.textContent='';let day='',prev='';
  for(const m of CHAT.list){
    const d=new Date(m.at*1000),k=d.toLocaleDateString(LANG==='en'?'en-GB':'fr-BE',{weekday:'long',day:'numeric',month:'long'});
    if(k!==day){day=k;prev='';const h=document.createElement('time');h.textContent=k;el.append(h)}
    const b=document.createElement(m.me?'div':'button');b.className='msg'+(m.me?' me':'');
    if(CHAT.who===null&&!m.me&&prev!==m.code){const n=document.createElement('b');n.textContent=m.name;b.append(n)}prev=m.code;
    const t=document.createElement('span'),h=document.createElement('i');t.textContent=m.t;h.textContent=d.toLocaleTimeString(LANG==='en'?'en-GB':'fr-BE',{hour:'2-digit',minute:'2-digit'});b.append(t,h);
    if(!m.me)on(b,()=>msgMenu(m));el.append(b);
  }
  if(down)$('#sheet .body').scrollTop=1e6;
}
function msgMenu(m){
  sfx('ui');modal('<h2 id="mwho"></h2><p id="mtxt"></p>',[['Voir le profil','g',()=>openProfile(m.code)],['Signaler ce message','',()=>sure('Signaler ce message ?','L\'équipe du jeu pourra le lire. Un joueur signalé par plusieurs personnes ne peut plus écrire pendant 7 jours.','Signaler',async()=>{try{await rpc('flag',{p_id:m.id});toast('Merci, c\'est noté')}catch(e){toast('Connexion impossible, réessaie plus tard')}})],['Bloquer ce joueur','r',()=>blockAsk(m.code)],['Fermer','g']]);
  $('#mwho').textContent=m.name;$('#mtxt').textContent=m.t;
}
const blockAsk=c=>sure('Bloquer ce joueur ?','Vous ne serez plus amis, tu ne verras plus ses messages et il ne pourra plus t\'ajouter.','Bloquer',async()=>{
  try{await rpc('block',{p_code:c});NET.board=await rpc('board');if(G.guest&&!NET.board.some(r=>r.code===G.guest.code))dropGuest();toast('Joueur bloqué');if(UI.sheet==='chat'){if(CHAT.who!==null)openSheet('rang');else openChat(null,CHAT.name)}else redrawNet()}catch(e){toast('Connexion impossible, réessaie plus tard')}});
async function sendMsg(){
  const e=$('#say'),t=e.value.trim();if(!t||CHAT.sending)return;CHAT.sending=true;
  try{
    const r=await rpc('say',{p_to:CHAT.who,p_text:t});
    if(r==='ok'){sfx('ui');if($('#say'))$('#say').value='';CHAT.at=0;await loadChat()}
    else{sfx('no');toast({lien:'Pas de lien, d\'adresse ni de numéro de téléphone ici',vite:'Doucement ! Attends un peu',muet:'Tu as été signalé plusieurs fois : tu ne peux pas écrire pour le moment'}[r]||'Cette conversation n\'est plus ouverte.')}
  }catch(x){sfx('no');toast('Connexion impossible, réessaie plus tard')}
  CHAT.sending=false;
}
Object.assign(SHEETS,{chat(){return ['Messages',`<div class="body chat" id="msgs"></div><form class="say"><button type="button" class="btn" data-a="chatback">Retour</button><input class="field" id="say" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="${tr('Ton message')}"><button type="button" class="btn g" data-a="saymsg">Envoyer</button></form>`]}});
Object.assign(ACT,{
 chat(c){const f=(NET.board||[]).find(r=>r.code===c);if(f)regles(()=>openChat(c,f.name))},
 gchat(){if(GU&&GU.guild)regles(()=>openChat(null,GU.guild.name))},
 chatback(){if(CHAT.jeu){sfx('ui');closeSheet();loadTalks();return}openSheet('rang');loadTalks()},
 saymsg(){sendMsg()},
 async blocked(){
  sfx('ui');let l;try{l=await rpc('blocked')}catch(e){toast('Connexion impossible, réessaie plus tard');return}
  modal(`<h2>Joueurs bloqués</h2>${l.map((_,i)=>`<div class="row"><div><b data-k="${i}"></b></div><button class="btn" data-u="${i}">Débloquer</button></div>`).join('')||'<p>Tu n\'as bloqué personne.</p>'}`,[['Fermer','g']]);
  document.querySelectorAll('#modal [data-k]').forEach(e=>{e.textContent=l[e.dataset.k].name});
  document.querySelectorAll('#modal [data-u]').forEach(e=>on(e,async()=>{try{await rpc('unblock',{p_code:l[e.dataset.u].code});e.closest('.row').remove();toast('Joueur débloqué')}catch(x){toast('Connexion impossible, réessaie plus tard')}}))}
});
// Le clavier du téléphone ne doit jamais cacher le champ
if(window.visualViewport){const f=()=>{const v=visualViewport,s=$('#sheet');if(s)s.style.bottom=UI.sheet==='chat'?Math.max(0,innerHeight-v.height-v.offsetTop)+'px':''};visualViewport.addEventListener('resize',f);visualViewport.addEventListener('scroll',f)}
Object.assign(EN,{
 'Messages':'Messages','Message':'Message','Nouveau message !':'New message!','Nouvelle demande d\'ami !':'New friend request!','Cette conversation n\'est plus ouverte.':'This chat is no longer open.','Aucun message pour l\'instant. Dis bonjour !':'No messages yet. Say hello!','Signaler ce message':'Report this message','Signaler ce message ?':'Report this message?',
 'L\'équipe du jeu pourra le lire. Un joueur signalé par plusieurs personnes ne peut plus écrire pendant # jours.':'The game team will be able to read it. A player reported by several people can\'t write for # days.','Bloquer ce joueur':'Block this player','Bloquer ce joueur ?':'Block this player?',
 'Vous ne serez plus amis, tu ne verras plus ses messages et il ne pourra plus t\'ajouter.':'You will no longer be friends, you won\'t see their messages and they can\'t add you again.','Bloquer':'Block','Joueur bloqué':'Player blocked','Pas de lien, d\'adresse ni de numéro de téléphone ici':'No links, addresses or phone numbers here','Doucement ! Attends un peu':'Easy! Wait a moment',
 'Tu as été signalé plusieurs fois : tu ne peux pas écrire pour le moment':'You were reported several times: you can\'t write for now','Ton message':'Your message','Envoyer':'Send','Retour':'Back','Joueurs bloqués':'Blocked players','Débloquer':'Unblock','Tu n\'as bloqué personne.':'You haven\'t blocked anyone.','Joueur débloqué':'Player unblocked',
 'Discussion de guilde':'Guild chat','En ligne':'Online','Reste #':'# left','Chaque ami te prête son panda 15 minutes par jour. Plus tu as d\'amis, plus tu as de renfort.':'Each friend lends you their panda 15 minutes a day. More friends means more backup.','Chaque ami te prête son panda # minutes par jour. Plus tu as d\'amis, plus tu as de renfort.':'Each friend lends you their panda # minutes a day. More friends means more backup.',
 'Tu n\'as pas encore d\'ami ici. Envoie ton code à tes amis, ou entre le leur.':'You have no friends here yet. Send your code to your friends, or enter theirs.','Les amis marchent sur la page web du jeu, pas dans cet aperçu.':'Friends work on the game\'s web page, not in this preview.','Tes amis':'Your friends','Reviens demain : tu as utilisé les # minutes de cet ami':'Come back tomorrow: you used this friend\'s # minutes','Invite un ami : son panda viendra t\'aider':'Invite a friend: their panda will come and help you'
});
