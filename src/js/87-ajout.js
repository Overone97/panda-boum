// Ajouter un ami : un seul champ, son pseudo ou son code. Demande d'Alan, 2 janvier 2027.
// Un code ajoute tout de suite (son propriétaire l'a donné) ; un pseudo envoie une demande, à accepter (panda_find, migration 039).
SAIECR.push('ajout');
const AJ={q:'',l:null,busy:false,err:false,ret:null};
async function ajCherche(){
  const q=AJ.q.trim();if(AJ.busy)return;if(q.length<2){sfx('no');toast('Écris au moins 2 lettres');return}
  AJ.busy=true;AJ.err=false;AJ.l=null;sfx('ui');ajDessine();let ok=false;
  try{
    if(/^[a-z2-9]{6}$/i.test(q)){const r=await rpc('add',{p_code:q});if(r!=='inconnu'){ok=true;ajCode(r);NET.board=await rpc('board')}}
    if(!ok)AJ.l=await rpc('find',{p_q:q});
  }catch(e){AJ.err=!ok}
  AJ.busy=false;if(ok&&UI.sheet==='ajout'){AJ.q='';return ACT.ajfin()}
  ajDessine();
}
const ajDessine=()=>{if(UI.sheet==='ajout')drawSheet()};
function ajListe(){
  if(AJ.busy)return '<p>Recherche…</p>';
  if(AJ.err)return '<p>Connexion impossible, réessaie plus tard</p>';
  if(!AJ.l)return '<p>Avec un pseudo, ton ami reçoit une demande à accepter. Avec son code, vous êtes amis tout de suite.</p>';
  if(!AJ.l.length)return '<p>Aucun joueur trouvé. Écris son pseudo en entier, ou demande-lui son code.</p>';
  return AJ.l.map(p=>`<div class="row ld">${okLead(p.lead)?leadPic(p.lead).split('<span class="lead arm')[0]:''}<div data-a="prof" data-v="${p.pid}"><b data-t="${encodeURIComponent(p.name)}"></b>Étape ${stageName(p.stage)}</div>${p.me?'<span class="pami">C\'est toi</span>':p.friend?'<span class="pami">Vous êtes amis</span>':p.asked?'<button class="btn no" data-a="jono">Demande envoyée</button>':`<button class="btn g" data-a="ajdem" data-v="${p.pid}">${p.asks?'Accepter':'Ajouter'}</button>`}</div>`).join('');
}
SHEETS.ajout=()=>['Ajouter un ami',`<div class="body"><div class="cherche"><input class="field libre" id="ajq" maxlength="14" placeholder="${tr('Son pseudo ou son code')}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button class="btn g" data-a="ajgo">Chercher</button></div>${ajListe()}</div><div class="foot foot2"><button class="btn" data-a="ajfin">Retour</button></div>`];
// Le texte tapé reste en place quand l'écran est redessiné
function fillAjout(){
  const e=$('#ajq');if(!e)return;e.value=AJ.q;e.addEventListener('input',()=>{AJ.q=e.value});
  e.addEventListener('keydown',x=>{if(x.key==='Enter'){x.preventDefault();e.blur();ajCherche()}});
}
function openAjout(q){if(pseudoManque())return joinModal();AJ.ret=UI.sheet;Object.assign(AJ,{q:q||'',l:null,err:false});UI.sheet='ajout';drawSheet();if(q)ajCherche();else{const e=$('#ajq');if(e)e.focus()}}
Object.assign(ACT,{
 addcode(){sfx('ui');openAjout()},
 ajgo(){ajCherche()},
 ajfin(){sfx('ui');UI.sheet=AJ.ret||'rang';drawSheet()},
 async ajdem(pid){
  if(AJ.busy)return;AJ.busy=true;const r=await askFriend(pid),p=(AJ.l||[]).find(p=>p.pid===pid);AJ.busy=false;
  if(p){if(r==='envoye')p.asked=true;if(r==='ok'||r==='deja')p.friend=true}ajDessine();
 }
});
Object.assign(EN,{'Ajouter un ami':'Add a friend','Son pseudo ou son code':'Their nickname or code','Chercher':'Search','Recherche…':'Searching…','Écris au moins # lettres':'Type at least # letters','C\'est toi':'That\'s you',
 'Avec un pseudo, ton ami reçoit une demande à accepter. Avec son code, vous êtes amis tout de suite.':'With a nickname, your friend gets a request to accept. With their code, you become friends right away.',
 'Aucun joueur trouvé. Écris son pseudo en entier, ou demande-lui son code.':'No player found. Type the full nickname, or ask for their code.',
 'Tu n\'as pas encore d\'ami ici. Touche « Ajouter un ami » et écris son pseudo.':'You have no friends here yet. Tap “Add a friend” and type their nickname.'});
