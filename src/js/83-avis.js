// « Donner mon avis » (migration 021) : le joueur écrit à l'équipe depuis les Réglages, le concepteur lit dans son panneau.
const AVIS={txt:'',d:null,off:0,neuf:0};
const AVISNON={vide:'Écris d\'abord ton message',long:'500 caractères au maximum',trop:'5 messages par jour au maximum. À demain !',banni:'Compte suspendu'};
function avisModal(){
  sfx('ui');modal(`<h2>Ton avis nous aide</h2><p>Une idée, un bug, quelque chose qui te plaît ou t'énerve ? L'équipe lit tout.</p><textarea class="field libre" id="avt" maxlength="500" rows="5" aria-label="Ton message"></textarea><p><small>Ton nom de panda, ton étape et la version du jeu partent avec. N'écris rien de personnel.${NET.state==='ok'?'':' Un compte invité est créé pour l\'envoyer.'}</small></p>`,[['Plus tard',''],['Envoyer','g',avisEnvoie]]);
  const e=$('#avt');if(e){e.value=AVIS.txt;e.addEventListener('input',()=>{AVIS.txt=e.value})}
}
async function avisEnvoie(){
  const t=AVIS.txt.trim();if(t.length<3){sfx('no');toast(AVISNON.vide);return}
  if(AVIS.busy)return;AVIS.busy=true;
  try{
    if(NET.state!=='ok'&&!await connect(true))throw 0;
    const r=await rpc('avis_send',{p_t:t,p_stage:S.max,p_ver:VERSION});
    if(r==='ok'){AVIS.txt='';sfx('win');toast('Message envoyé, merci !')}else{sfx('no');toast(AVISNON[r]||'Connexion impossible, réessaie plus tard')}
  }catch(e){sfx('no');toast('Connexion impossible, ton message est gardé : réessaie plus tard')}
  AVIS.busy=false;
}
// ── Côté concepteur ──
async function avisListe(){try{AVIS.d=await rpc('adm_avis',{p_off:AVIS.off});AVIS.err=false}catch(e){AVIS.err=true}if(UI.sheet==='avis')drawSheet()}
SHEETS.avis=()=>{const d=AVIS.d,n=d?Math.ceil(d.n/20):0,pg=AVIS.off/20;return ['Avis des joueurs',`<div class="body">${!NET.adm?'<p>Réservé à l\'équipe du jeu.</p>':`<div class="adm"><button class="btn" data-a="avback">← Tous les joueurs</button>
 ${AVIS.err?'<p>Connexion impossible, réessaie plus tard</p>':!d?'<p>Connexion…</p>':!d.l.length?'<p>Aucun message pour le moment.</p>':`${d.neuf?`<button class="btn g" data-a="avlus">Tout marquer comme lu</button>`:''}${d.l.map((a,i)=>`<div class="stat hist avis ${a.lu?'':'neuve'}"><b id="avn${i}"></b> ${ilya(a.at)}, étape ${stageName(a.stage)}, version ${String(a.ver||'?').replace(/[^\w.]/g,'')}<span id="avx${i}"></span><div class="puces"><button class="btn" data-a="avvoir" data-v="${a.u}">Voir le joueur</button><button class="btn r" data-a="aveff" data-v="${a.id}">Effacer</button></div></div>`).join('')}`}
 ${n>1?`<div class="pages"><button class="btn ${pg?'':'no'}" data-a="avpage" data-v="-1">Avant</button><span>${pg+1} / ${n}</span><button class="btn ${pg<n-1?'':'no'}" data-a="avpage" data-v="1">Après</button></div>`:''}</div>`}</div>`]};
function fillAvis(){if(AVIS.d)AVIS.d.l.forEach((a,i)=>{pose('avn'+i,a.name||'Sans nom');pose('avx'+i,a.t)})}
Object.assign(ACT,{
 avis(){avisModal()},
 avopen(){AVIS.off=0;openSheet('avis');avisListe()},
 avback(){openSheet('admin')},
 async avlus(){sfx('ui');const l=AVIS.d.l.filter(a=>!a.lu).map(a=>a.id);await rpc('adm_avis_do',{p_ids:l,p_act:'lu'}).catch(oops);await avisListe();inbox()},
 aveff(id){sure('Effacer ce message ?','Il disparaît pour de bon.','Effacer',async()=>{await rpc('adm_avis_do',{p_ids:[+id],p_act:'efface'}).catch(oops);avisListe();inbox()})},
 avpage(v){const n=AVIS.off+v*20;if(n<0||!AVIS.d||n>=AVIS.d.n)return;AVIS.off=n;sfx('ui');avisListe()},
 avvoir(id){openSheet('admin');ACT.admo(id)}
});
Object.assign(EN,{'Donner mon avis':'Give feedback','Une idée ou un problème ? L\'équipe lit tout':'An idea or a problem? The team reads everything','Écrire':'Write','Ton avis nous aide':'Your feedback helps','Une idée, un bug, quelque chose qui te plaît ou t\'énerve ? L\'équipe lit tout.':'An idea, a bug, something you love or hate? The team reads everything.','Ton nom de panda, ton étape et la version du jeu partent avec. N\'écris rien de personnel.':'Your panda name, stage and game version are sent with it. Don\'t write anything personal.','Ton nom de panda, ton étape et la version du jeu partent avec. N\'écris rien de personnel. Un compte invité est créé pour l\'envoyer.':'Your panda name, stage and game version are sent with it. Don\'t write anything personal. A guest account is created to send it.','Envoyer':'Send','Écris d\'abord ton message':'Write your message first','# caractères au maximum':'# characters at most','# messages par jour au maximum. À demain !':'# messages a day at most. See you tomorrow!','Message envoyé, merci !':'Message sent, thank you!','Connexion impossible, ton message est gardé : réessaie plus tard':'Can\'t connect, your message is kept: try again later'});
