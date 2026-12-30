// Profil des joueurs, demandes d'ami, duel amical et classement général.
// Les joueurs fictifs (migration 018) portent partout l'insigne « Fictif » : personne ne doit les prendre pour de vrais joueurs.
const BOT='<em class="bot">Fictif</em>',ladOf=()=>({d:null,was:{},up:{},news:[]}),
 // Deux classements : par étape atteinte dans l'aventure (0) et par vague au château cette semaine (1). UI.by dit lequel est affiché
 LADS=[ladOf(),ladOf()],LAD={get d(){return LADS[UI.by||0].d},get up(){return LADS[UI.by||0].up},get news(){return LADS[UI.by||0].news},at:0,busy:false,rk:0},ASK={l:[]};
const oops=()=>{sfx('no');toast('Connexion impossible, réessaie plus tard')};

// ── Profil ──
async function openProfile(pid){
  let p;try{p=await rpc('profile',{p_id:pid})}catch(e){return oops()}
  if(!p){sfx('no');toast('Ce joueur n\'est plus là');return}
  sfx('ui');const ok=okLead(p.lead),t=(p.team||[]).filter(f=>SKIN[f.s]),b=[];
  if(!p.me&&t.length)b.push(['Duel amical','r',()=>attackModal({spar:{pid:p.pid,name:p.name},team:t,hp:duelHp(t)})]);
  if(!p.me&&!p.friend)b.push([p.asks?'Accepter en ami':p.asked?'Demande envoyée':'Demander en ami',p.asked?'no':'g',()=>{if(!p.asked)askFriend(p.pid)}]);
  if(p.friend){const i=NET.board.findIndex(r=>r.pid===p.pid);if(i>=0)b.push(['Retirer cet ami','',()=>ACT.unfriend(i)])}
  if(p.friend&&!p.bot)b.push(['Message','g',()=>regles(()=>openChat(p.code,p.name))]);
  if(!p.me&&!p.bot)b.push(['Signaler ou bloquer','',()=>reportMenu(p)]);
  modal(`<div class="prof">${ok?leadPic(p.lead):''}<div><h2 id="pname"></h2>${p.bot?BOT:p.on?'<em class="live">En ligne</em>':''}${titleOf(p.lead)}</div></div>
   ${p.bot?'<p>Panda animé par le jeu, le temps que la communauté grandisse.</p>':''}
   <div class="nums"><div><b>${p.force}</b>Force</div><div><b>${stageName(p.stage)}</b>Étape</div><div><b>${p.wave||0}</b>Vague</div><div><b>${p.best}</b>Record</div></div>
   ${p.guild?`<div class="row gl">${flagPic(p.guild.flag)}<div><b id="pguild"></b>${p.guild.chief?'Chef':'Membre'}</div></div>`:'<p>Pas encore de guilde</p>'}
   ${t.length?`<h3>Son équipe</h3>${mini(t)}`:''}`,[...b,['Fermer','']]);
  const n=$('#pname'),g=$('#pguild');if(n)n.textContent=p.name;if(g)g.textContent=p.guild.name;
}
function reportMenu(p){
  modal('<h2 id="mwho"></h2>',[['Signaler ce nom','',async()=>{try{await rpc('flag_name',{p_id:p.pid});toast('Merci, c\'est noté')}catch(e){oops()}}],['Bloquer ce joueur','r',()=>blockAsk(p.pid)],['Fermer','']]);$('#mwho').textContent=p.name;
}
async function askFriend(pid){
  try{
    const r=await rpc('ask',{p_id:pid});sfx(r==='ok'||r==='envoye'?'win':'no');
    toast({ok:'Ami ajouté !',envoye:'Demande envoyée !',deja:'Vous êtes déjà amis',plein:'50 amis au maximum',fictifs:'10 amis fictifs au maximum : garde de la place pour les vrais !',trop:'Trop de demandes en attente',fiche:'Choisis d\'abord un nom'}[r]||'Ce joueur n\'est plus là');
    ASK.l=ASK.l.filter(a=>a.pid!==pid);NET.board=await rpc('board');
  }catch(e){oops()}redrawNet();
}
const asksHtml=()=>ASK.l.length?`<h3>Demandes d'ami</h3>${ASK.l.map((a,i)=>`<div class="row ld"><div data-a="prof" data-v="${a.pid}"><b data-ask="${i}"></b>Force ${a.force}</div><div class="two"><button class="btn g" data-a="askyes" data-v="${a.pid}">Accepter</button><button class="btn" data-a="askno" data-v="${a.pid}">Refuser</button></div></div>`).join('')}`:'';
function sparOver(o){
  const s=o.r.spar,back=()=>{startStage();openSheet('rang');if(UI.ftab===1)loadLadder()};
  modal(`<h2>${o.win?'Duel gagné !':'Duel perdu'}</h2><p id="versus"></p>`,[['Revanche','r',()=>{startStage();openProfile(s.pid)}],['Retour','g',back]]);
  $('#versus').textContent=tr('Contre')+' '+s.name;
}

// ── Classements ── relus toutes les 20 secondes tant qu'ils sont ouverts ; les flèches montrent qui vient de bouger
async function loadLadder(k){
  if(LAD.busy||NET.state!=='ok'||!myRow())return;k=k===undefined?UI.lad===2?1:UI.by||0:k;LAD.busy=true;LAD.at=Date.now();LAD.err=false;const L=LADS[k],v=k?'wave':'stage';
  try{
    if(UI.lad===2)LAD.g=await rpc('guild_top');const d=UI.lad===2?null:await rpc(k?'ladder':'steps');
    if(d){
      for(const r of d.l){const o=L.was[r.pid];if(o){if(o.rk!==r.rk)L.up[r.pid]={d:o.rk-r.rk,at:Date.now()};if(r[v]>o[v]&&!r.me)L.news.unshift({name:r.name,w:r[v],k})}L.was[r.pid]=r}
      L.news.length=Math.min(L.news.length,3);L.d=d;if(!k)LAD.rk=(d.l.find(r=>r.me)||{}).rk||0;
    }
  }catch(e){LAD.err=true}
  LAD.busy=false;if(UI.sheet==='rang'&&UI.ftab===1&&!$('#modal').classList.contains('on'))drawSheet();
}
// La coupe de l'écran de jeu affiche ma place : elle est relue de temps en temps, sans ouvrir le classement
const ladderTick=()=>{if(document.hidden)return;const o=UI.sheet==='rang'&&UI.ftab===1;if(o?UI.lad&&Date.now()-LAD.at>20000:isOpen('rang')&&Date.now()-LAD.at>(LAD.rk?300000:30000))loadLadder(o?undefined:0)};
function cupHud(){$('#b-coupe').style.display=G.mode==='stage'&&isOpen('rang')?'':'none';const e=$('#b-coupe .o');set(e,NET.state==='ok'&&LAD.rk?'#'+LAD.rk:'Top');cls($('#b-coupe'),'or',LAD.rk&&LAD.rk<4)}
function openCup(){if(UI.lad===undefined||UI.lad===2)UI.lad=1;UI.ftab=1;openSheet('rang');loadLadder()}
const moveOf=r=>{const m=LAD.up[r.pid];return m&&Date.now()-m.at<60000?`<u class="${m.d>0?'plus':'moins'}">${m.d>0?'▲':'▼'}${Math.abs(m.d)}</u>`:''};
const scoreOf=r=>UI.by?r.wave?`Vague ${r.wave}`:'Pas encore joué':`Étape ${stageName(r.stage)}`;
// Le podium : les trois premiers, debout sur leurs marches. name : attribut qui sert à poser le nom comme du texte
const podiumHtml=(l,name)=>l.length<3?'':`<div class="marches">${[1,0,2].map(i=>{const r=l[i];return `<div class="m${i} ${r.me?'moi':''}" data-a="prof" data-v="${r.pid}">${pandaPic(okLead(r.lead)?r.lead.skin:'classique',96)}<b ${name(r,i)}></b>${r.bot?BOT:''}<span>${scoreOf(r)}</span><i>${i+1}</i></div>`}).join('')}</div>`;
const byTabs=()=>`<div class="tabs in deux"><button data-a="by" data-v="0" class="${UI.by?'':'on'}">Aventure</button><button data-a="by" data-v="1" class="${UI.by?'on':''}">Château</button></div>`;
const byText=()=>`<div class="stat">${UI.by?'La meilleure vague au château, du lundi au dimanche.':'L\'étape la plus loin atteinte dans l\'aventure.'}</div>`;
function ladderHtml(){
  if(NET.state==='absent'||!myRow())return boardHtml();
  const v=UI.lad||0,tabs=`<div class="tabs in"><button data-a="lad" data-v="0" class="${v?'':'on'}">Amis</button><button data-a="lad" data-v="1" class="${v===1?'on':''}">Général</button><button data-a="lad" data-v="2" class="${v===2?'on':''}">Guildes</button></div>`,d=v===2?LAD.g:LAD.d;
  if(!v)return tabs+boardHtml();
  if(!d)return `${tabs}${v===1?byTabs():''}<p>${LAD.err?'Connexion impossible, réessaie plus tard':'Connexion…'}</p>`;
  if(v===2){let last=0;return `${tabs}<div class="stat">Plus haut Titan vaincu, puis dégâts sur le Titan en cours.${citePrets()?'<br>Touche une guilde pour visiter sa cité.':''}</div>${d.map((g,i)=>{const gap=g.pos>last+1?'<div class="gap">···</div>':'';last=g.pos;return `${gap}<div class="row gl rk ${g.me?'done':''} p${g.pos-1}" ${g.id&&citePrets()?`data-a="cite" data-v="${g.me?0:g.id}"`:''}><i>${g.pos}</i>${flagPic(g.flag)}<div><b data-lg="${i}"></b>${g.bot?BOT:''}Niveau ${g.level} · ${g.n} sur ${GMAX}${g.lv?`<br>Affronte le Titan ${g.lv}`:''}</div><span class="rw">${g.best?`Titan ${g.best}`:'···'}<small>${g.best?'vaincu':''}</small></span></div>`}).join('')||'<p>Aucune guilde pour l\'instant.</p>'}`}
  const me=d.l.find(r=>r.me),top=d.l.length>2?3:0;let last=top;
  return `${tabs}${byTabs()}${byText()}${podiumHtml(d.l,(r,i)=>`data-lp="${i}"`)}
   <div class="row done"><div><b>Ta place : ${me.rk} sur ${d.total}</b>${d.pub?'Tous les joueurs te voient ici':'Pour l\'instant, toi seul te vois ici'}</div><button class="btn ${d.pub?'':'g'}" data-a="ladpub" data-v="${d.pub?'':1}">${d.pub?'Me cacher':'Participer'}</button></div>
   ${LAD.news.length?`<div class="stat"><span class="news">${LAD.news.map((_,i)=>`<b data-news="${i}"></b>`).join('')}</span></div>`:''}
   ${d.l.map((r,i)=>{if(i<top)return '';const gap=r.rk>last+1?'<div class="gap">···</div>':'';last=r.rk;return `${gap}<div class="row rk ${r.me?'done':''}" data-a="prof" data-v="${r.pid}"><i>${r.rk}</i>${okLead(r.lead)?leadPic(r.lead).split('<span class="lead arm')[0]:''}<div><b data-lp="${i}"></b>${r.bot?BOT:''}${UI.by?`Étape ${stageName(r.stage)}`:titleOf(r.lead)}</div>${moveOf(r)}<span class="rw">${scoreOf(r)}</span></div>`}).join('')}
   <p>Les pandas marqués « Fictif » sont animés par le jeu. Ils partiront quand la communauté aura grandi.</p>`;
}
// Noms posés comme du texte
function fillPeople(){
  const q=(s,f)=>$('#sheet').querySelectorAll(s).forEach(e=>{e.textContent=f(e)}),d=LAD.d;q('[data-lg]',e=>LAD.g[e.dataset.lg].name);
  q('[data-ask]',e=>ASK.l[e.dataset.ask].name);if(!d)return;
  q('[data-lp]',e=>d.l[e.dataset.lp].name);q('[data-news]',e=>{const n=LAD.news[e.dataset.news];return `${n.name} : ${tr(n.k?'Vague '+n.w:'Étape '+stageName(n.w))}`});
}
Object.assign(ACT,{
 prof(pid){openProfile(pid)},
 by(v){UI.by=+v;sfx('ui');drawSheet();if(UI.lad)loadLadder()},
 lad(v){UI.lad=+v;sfx('ui');drawSheet();if(UI.lad)loadLadder()},
 askyes(pid){askFriend(pid)},
 async askno(pid){sfx('ui');ASK.l=ASK.l.filter(a=>a.pid!==pid);redrawNet();try{await rpc('ask_no',{p_id:pid})}catch(e){}},
 async ladpub(v){sfx('ui');try{await rpc('public',{p_on:!!v});await loadLadder();toast(v?'Tu participes au classement général !':'Les autres joueurs ne te voient plus ici')}catch(e){oops()}}
});
Object.assign(EN,{
 'Fictif':'Bot','Profil':'Profile','Voir le profil':'View profile','Ce joueur n\'est plus là':'This player is gone','Duel amical':'Friendly duel','Accepter en ami':'Accept as friend','Demande envoyée':'Request sent','Demande envoyée !':'Request sent!','Demander en ami':'Ask to be friends','Signaler ou bloquer':'Report or block',
 'Panda animé par le jeu, le temps que la communauté grandisse.':'A panda run by the game while the community grows.','Vague':'Wave','Record':'Best','Étape':'Stage','Force':'Strength','Membre':'Member','Pas encore de guilde':'No guild yet','Son équipe':'Their team',
 '# amis fictifs au maximum : garde de la place pour les vrais !':'# bot friends at most: keep room for real ones!','Trop de demandes en attente':'Too many pending requests','Demandes d\'ami':'Friend requests','Accepter':'Accept','Refuser':'Decline',
 'Duel gagné !':'Duel won!','Duel perdu':'Duel lost','Contre':'Against','Revanche':'Rematch','Général':'Global','Aventure':'Adventure','Château':'Castle','Top':'Top','L\'étape la plus loin atteinte dans l\'aventure.':'The furthest stage reached in the adventure.','Retirer cet ami':'Remove this friend','Guildes':'Guilds','Une chasse gagnée rapporte des trophées, une chasse perdue en retire.':'Winning a hunt earns trophies, losing one takes some away.','trophées':'trophies','Aucune guilde pour l\'instant.':'No guilds yet.',
 'Ta place : # sur #':'Your rank: # of #','Tous les joueurs te voient ici':'All players can see you here','Pour l\'instant, toi seul te vois ici':'For now, only you can see yourself here','Me cacher':'Hide me','Participer':'Take part',
 'Les pandas marqués « Fictif » sont animés par le jeu. Ils partiront quand la communauté aura grandi.':'Pandas marked “Bot” are run by the game. They will leave once the community has grown.','Tu participes au classement général !':'You are now on the global leaderboard!','Les autres joueurs ne te voient plus ici':'Other players no longer see you here'
});
