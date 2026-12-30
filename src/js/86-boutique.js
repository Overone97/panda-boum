// Boutique à blanc : écrans et boutons. L'essai joue sur une copie de la partie, rien n'est écrit ni envoyé, aucun paiement, aucune pub réelle.
const prix=k=>`${PRIX[k]} €`,panier='<div class="stat essai">Essai : rien n\'est débité, et ta vraie partie ne change pas.</div>';
// La copie : ta partie est rangée avant, la page se recharge à la sortie
async function essaiBoutique(){
  if(SORTIE||BOU.on||GOD.on||!mine())return;closeSheet();
  if(!await enCopie())return;BOU.on=true;const a=$('#app');a.classList.add('bou');
  const e=document.createElement('button');e.id='bouq';e.className='btn r';e.innerHTML=trHTML('Quitter l\'essai');a.append(e);on(e,()=>location.reload());
  $('#b-boutique').style.display='';hud(true);
  // Une heure d'absence simulée, pour voir le bouton de pub des gains hors ligne
  S.last=Date.now()-36e5;welcome();S.last=Date.now();openSheet('boutique');
}
function achat(nom,k,contenu,go,merci){
  modal(`<h2>${nom}</h2>${contenu}<div class="big">${prix(k)}</div>${panier}`,[['Acheter','g',()=>{if(!go()){sfx('no');toast('Déjà acheté');return}sfx('win');syncSquad();drawSheet();hud(true);modal(merci(),[['Super !','g']])}],['Annuler','']]);
}
function achatSkin(id){
  const s=SKIN[id],n=stageName(EVEILSKIN[s.t]),dort=S.max<EVEILSKIN[s.t];
  achat(s.n,s.t,`<div class="skb" style="background:${TIERBG[s.t-1]}">${pandaPic(id,52)}</div><p>Tu le portes tout de suite.</p>${dort?`<p>Son bonus de dégâts ${pct(s.b)} s'allume à l'étape ${n}.</p>`:`<p>Son bonus de dégâts ${pct(s.b)} compte tout de suite.</p>`}`,
    ()=>{if(!acheteSkin(id))return false;S.wear[firstPlain()]=id;return true},()=>`<h2>${s.n} rejoint la bande !</h2>${pandaPic(id,52)}${dort?`<p>Son bonus de dégâts s'allume à l'étape ${n}.</p>`:''}`);
}
// La fausse pub : quelques secondes, puis la récompense annoncée. On peut la fermer sans rien recevoir
function pub(k,quoi,go,non){
  if(!pubLibre(k)){sfx('no');toast('Déjà pris aujourd\'hui');return}
  const fin=()=>{if(k!=='x4')pubVue(k);go();save();hud(true);if(UI.sheet)drawSheet()};
  if(S.bou.conf){fin();sfx('win');return}
  let stop=false,n=5;modal(`<div class="pubx"><b id="pubn">${n}</b><span>Ici, une pub de 15 à 30 secondes</span></div><p>Récompense : ${quoi}</p>`,[['Fermer sans récompense','',()=>{stop=true;non&&non()}]]);
  const t=setInterval(()=>{if(stop||!$('#pubn')){clearInterval(t);return}if(--n>0){$('#pubn').textContent=n;return}
    clearInterval(t);$('#modal').classList.remove('on');sfx('win');fin();toast(quoi);if(modalQ.length)modal(...modalQ.shift())},1000);
}
// Un bouton de pub montre la petite télé panda, jamais le mot. Avec le pack sans pub, elle disparaît
const pubMot=(t='')=>S.bou.conf?t||'Activer':`<i class="tele${t?'':' seule'}" role="img" aria-label="Regarder une pub">${icon('pub',44)}</i>${t}`;
// Doubler le gain d'un combat (idée d'Alan) : une fois par jour et par mode, jamais juste après une pub automatique
const DOUBLE={arena:['jade'],mine:['jade','gold'],raid:['seal'],hunt:['amber','jade']};
function doubleBtn(o){
  const l=(DOUBLE[o.kind]||[]).filter(k=>o[k]>0),k='x2'+o.kind;if(!l.length||!pubLibre(k)||o.pub&&!o.revu&&!S.bou.conf)return [];
  return [[pubMot('Doubler'),'v',()=>pub(k,'Récompense doublée',()=>{for(const c of l)S[c]+=o[c];S.bou.parties=0;startStage()},()=>overModal({...o,pub:1,revu:1}))]];
}
// La pub automatique : fermable après 5 secondes, elle passe avant le résultat de la partie
function pubAuto(suite){
  let n=5;modal(`<div class="pubx"><b id="pubn">${n}</b><span>Ici, une pub de 15 à 30 secondes</span></div><p>Une pub toutes les ${PUBAUTO.parties} parties. Un pack de la boutique l'enlève.</p>`,[['Fermer','g',suite]]);
  const b=$('#modal [data-i="0"]');b.style.visibility='hidden';
  const t=setInterval(()=>{if(!$('#pubn')){clearInterval(t);return}if(--n>0)$('#pubn').textContent=n;else{clearInterval(t);$('#pubn').textContent='✓';b.style.visibility=''}},1000);
}
const boostEssai=()=>['Boosts',`<div class="body"><div class="row"><span class="x4">×4</span><div><b>Tout ×4 pendant 30 minutes</b><span id="btx"></span></div>${pubLibre('x4')?`<button class="btn v pub" data-a="pub" data-v="x4">${pubMot()}</button>`:'<span>Actif ✓</span>'}</div>
  <h3>Gratuits, sans pub</h3>${Object.keys(BOOST).map(k=>`<div class="row">${icon(UPN[k][1])}<div><b>${BOOST[k]} ×2</b><span id="bt-${k}"></span></div><button class="btn g" data-a="boost" data-v="${k}">+5 min</button></div>`).join('')}<p>Le ×4 remplace les boosts ×2, il ne s'ajoute pas. Aucun boost ne compte dans les raids et la chasse.</p>${packRow('x4p')}</div>`];
// Les packs : icône, nom, contenu, prix, achat, déjà pris
const PACKS={
 force:['barre','Sans pub forcée','Plus aucune pub automatique. Celles que tu choisis restent là.','force'],
 conf:['zero','Zéro pub','Plus aucune pub du tout. Tu reçois leurs récompenses sans rien regarder.','confort'],
 x4p:['boost','Pack ×4','Dégâts, vitesse et récolte ×4 pour toujours. Il s\'obtient aussi 30 minutes contre une pub.','x4'],
 autop:['auto','Pack automatique',`Améliorations et fusion automatiques, pour toujours. Sinon, une pub donne 30 minutes, 2 fois par jour, et fusion offerte à l'étape ${stageName(FUSIONGRATUITE)}.`,'auto']
};
const packPrix=k=>k==='conf'&&S.bou.force?'suite':PACKS[k][3],packPris=k=>S.bou[k]||k==='force'&&S.bou.conf;
const packRow=k=>{const [i,n,d]=PACKS[k];return `<div class="row pack">${icon(i,64)}<div><b>${n}</b>${d}</div>${packPris(k)?'<span>Actif ✓</span>':`<button class="btn g" data-a="bpack" data-v="${k}">${prix(packPrix(k))}</button>`}</div>`};
SHEETS.auto=()=>['Améliorations automatiques',`<div class="body"><div class="row">${icon('auto',64)}<div><b>Pendant 30 minutes</b><span id="bta"></span></div>${pubLibre('auto')&&!S.bou.autop?`<button class="btn v pub" data-a="pub" data-v="auto">${pubMot()}</button>`:`<span>${autoUpOpen()?'Actif ✓':'Reviens demain'}</span>`}</div>${S.bou.autop?'':`<div class="stat">Il te reste ${autoReste()} fois aujourd'hui</div>`}<p>Dégâts, vitesse et récolte s'améliorent tout seuls. À la main, c'est toujours gratuit.</p>${packRow('autop')}</div>`];
// Choisir la famille de ses prochaines armes. Deux familles changent d'arme en montant : on l'annonce avant l'achat
const suiteFam=t=>{const n=NEXTFAM[t];if(!n)return '';let r=0;while(fams(r).includes(t))r++;return `<br>Au palier ${r+1} : ${WTYPES[n].n}`};
const choixFamille=()=>['Choisis ton arme',`<div class="body">${fams(0).map(t=>`<div class="row fml">${weaponPic(t+'_0',19)}<div><b>${WTYPES[t].n}</b>${WTYPES[t].d}${suiteFam(t)}</div>${t===famChoisie()?'<span>Choisie ✓</span>':`<button class="btn g" data-a="fam" data-v="${t}">Choisir</button>`}</div>`).join('')}<p>Deux armes identiques fusionnées gardent leur famille. Deux armes différentes du même palier prennent celle de l'arme que tu déplaces.</p><p>Un palier complet dans la Collection donne un bonus de dégâts : varier paie aussi.</p></div><div class="foot"><button class="btn" data-a="view" data-v="inv">Retour aux armes</button></div>`];
// Le jade : un seul, gagné ou acheté, car plus rien ne se tire au hasard avec
const JADES=[['j1','1,99',250],['j2','4,99',700],['j3','9,99',1500],['j4','19,99',3300]];
for(const [k,e] of JADES)PRIX[k]=e;
const milliers=n=>String(n).replace(/(\d)(?=(\d{3})$)/,'$1\u00a0');
const jadeRows=()=>`<div class="grid jd">${JADES.map(([k,e,n])=>`<button class="card" data-a="bjade" data-v="${k}">${icon('jade',70)}<span>${milliers(n)}</span><span class="eur">${prix(k)}</span></button>`).join('')}</div><div class="stat">Le jade se gagne aussi en jouant. Il ne paie aucun tirage au hasard.</div>`;
const PUBS={auto:['Améliorations automatiques pendant 30 minutes',prendAuto],x4:['Tout ×4 pendant 30 minutes',prendX4],mine:['1 descente de plus',()=>{S.mineN--}],arene:['1 partie de plus',()=>{S.arenaN--}],raid:['1 raid de plus',()=>{S.raidN--}]};
const pubBtn=k=>pubLibre(k)?`<button class="btn v pub" data-a="pub" data-v="${k}">${pubMot(PUBS[k][0])}</button>`:'';
SHEETS.boutique=()=>{
  const t=UI.bt??3,packs=t===0,row=(i,n,d,k,a,fait)=>`<div class="row pack">${i}<div><b>${n}</b>${d}</div>${fait?`<span>${fait}</span>`:`<button class="btn g" data-a="${a}">${prix(k)}</button>`}</div>`;
  return ['Boutique',`<div class="tabs cinq">${[2,3,4].map(i=>`<button data-a="btab" data-v="${i}" class="${t===i?'on':''}">${TIERS[i-1]}</button>`).join('')}<button data-a="btab" data-v="0" class="${packs?'on':''}">Packs</button><button data-a="btab" data-v="1" class="${t===1?'on':''}">Jade</button></div>
  <div class="body">${panier}${t===1?jadeRows():packs?
   row(icon('passe',64),'Passe Premium','La voie Premium de la saison : 30 récompenses visibles d\'avance. Pas de renouvellement automatique.','passe','bpasse',S.pass.pay?'Actif ✓':'')+
   Object.keys(PACKS).map(packRow).join('')+
   row(icon('graine',64),'Ultra Renaître',`Graines ×${RULES.ultraX}. Un achat par semaine au plus. Il se gagne aussi avec ${RULES.ultraJours} jours de quêtes.`,'ultra','bultra',ultraLibre()?'':'Déjà pris cette semaine')
   :`<div class="grid">${SKINS.filter(s=>s.t===t&&s.id!=='maitre').map(s=>{const o=S.skins.includes(s.id);return `<button class="card ${o?'own':''}" data-a="bskin" data-v="${s.id}" style="background:${TIERBG[t-1]}">${pandaPic(s.id,84)}<span>${s.n}</span><span class="eur">${o?'Possédé':prix(t)}</span></button>`}).join('')}</div><div class="stat">Tous ces skins se gagnent aussi en jouant.<br>Acheté, un skin se porte tout de suite. Son bonus de dégâts s'allume à l'étape ${stageName(EVEILSKIN[t])}.</div>`}</div>`];
};
Object.assign(ACT,{
 essaibou(){essaiBoutique()},
 btab(v){UI.bt=+v;sfx('ui');drawSheet()},
 bskin(id){if(S.skins.includes(id)){sfx('ui');skinModal(id)}else achatSkin(id)},
 bpasse(){achat('Passe Premium','passe',`${icon('passe',110)}<p>30 récompenses en plus, à prendre au fil de la saison. Il reste ${seasonLeft()} j.</p>`,achetePasse,()=>`<div class="big">${icon('passe',120)}</div><h2>Voie Premium ouverte !</h2><p>Tes récompenses t'attendent dans le passe.</p>`)},
 bpack(k){const [i,n,d]=PACKS[k];achat(n,packPrix(k),`${icon(i,110)}<p>${d}</p><p>Un seul achat, pour toujours.</p>`,()=>achetePack(k),()=>`<h2>${n}</h2>${icon(i,110)}<p>C'est actif, pour toujours.</p>`)},
 bjade(k){const [,,n]=JADES.find(j=>j[0]===k);achat(`${milliers(n)} jades`,k,icon('jade',120),()=>{S.jade+=n;return true},()=>`<h2>Merci !</h2><div class="big">${icon('jade')}+${milliers(n)}</div>`)},
 bultra(){achat('Ultra Renaître','ultra',`${icon('graine',110)}<p>Ton prochain Ultra Renaître donne ×${RULES.ultraX} graines. Un achat par semaine au plus.</p>`,acheteUltra,()=>`<h2>Ultra Renaître prêt !</h2><p>Utilise-le quand tu veux, dans Renaître.</p>`)},
 pub(k){pub(k,...PUBS[k])}
});
Object.assign(EN,{
 'Il te reste # fois aujourd\'hui':'# left today','Prochaine arme':'Next weapon','Au palier #':'At tier #','Changer':'Change','Choisis ton arme':'Choose your weapon','Choisie ✓':'Chosen ✓','Choisir':'Choose','Avec l\'ambre':'With amber',
 'Deux armes identiques fusionnées gardent leur famille. Deux armes différentes du même palier prennent celle de l\'arme que tu déplaces.':'Two identical weapons keep their family when merged. Two different weapons of the same tier take the family of the one you drag.',
 'Un palier complet dans la Collection donne un bonus de dégâts':'A full tier in the Collection gives a damage bonus','varier paie aussi.':'variety pays too.','Le jade se gagne aussi en jouant. Il ne paie aucun tirage au hasard.':'Jade can also be earned by playing. It never pays for anything random.','# jades':'# jade','Merci !':'Thank you!',
 'Boutique':'Shop','Packs':'Packs','Essai : rien n\'est débité, et ta vraie partie ne change pas.':'Trial: nothing is charged, and your real game does not change.','Quitter l\'essai':'Leave trial','Acheter':'Buy','Annuler':'Cancel','Déjà acheté':'Already bought',
 'Tu le portes tout de suite.':'You can wear it right away.','Son bonus de dégâts # s\'allume à l\'étape #.':'Its # damage bonus switches on at stage #.','Son bonus de dégâts # compte tout de suite.':'Its # damage bonus counts right away.','Son bonus de dégâts s\'allume à l\'étape #.':'Its damage bonus switches on at stage #.',
 'Déjà pris aujourd\'hui':'Already taken today','Ici, une pub de # à # secondes':'A #-to-# second ad goes here','Récompense':'Reward','# descente de plus':'# more dig','# partie de plus':'# more round','# raid de plus':'# more raid','Fermer sans récompense':'Close without reward','Gains doublés':'Earnings doubled','Super Renaître':'Super Rebirth',
 'Passe Premium':'Premium Pass','# récompenses visibles d\'avance. Pas de renouvellement automatique.':'# rewards shown upfront. No automatic renewal.','Actif ✓':'Active ✓','La voie Premium de la saison':'The Premium track of the season',
 'Une pub toutes les # parties. Un pack de la boutique l\'enlève.':'One ad every # rounds. A shop pack removes it.','Tout # pendant # minutes':'Everything # for # minutes','Gratuits, sans pub':'Free, no ads','Activer':'Activate','Le # remplace les boosts #, il ne s\'ajoute pas. Aucun boost ne compte dans les raids et la chasse.':'The # replaces the # boosts, it does not add up. No boost counts in raids and the hunt.',
 'Graines #. Un achat par semaine au plus. Il se gagne aussi avec # jours de quêtes.':'Seeds #. One purchase a week at most. You can also earn it with # days of quests.','Déjà pris cette semaine':'Already taken this week',
 'Tous ces skins se gagnent aussi en jouant.':'All these skins can also be earned by playing.','Acheté, un skin se porte tout de suite. Son bonus de dégâts s\'allume à l\'étape #.':'Once bought, a skin can be worn right away. Its damage bonus switches on at stage #.',
 '# récompenses en plus, à prendre au fil de la saison. Il reste # j.':'# extra rewards to collect during the season. # d left.','Voie Premium ouverte !':'Premium track open!','Tes récompenses t\'attendent dans le passe.':'Your rewards are waiting in the pass.',
 'Sans pub forcée':'No forced ads','Plus aucune pub automatique. Celles que tu choisis restent là.':'No more automatic ads. The ones you choose stay.','Zéro pub':'Zero ads','Plus aucune pub du tout. Tu reçois leurs récompenses sans rien regarder.':'No ads at all. You get their rewards without watching anything.',
 'Pack #':'# pack','Dégâts, vitesse et récolte # pour toujours. Il s\'obtient aussi # minutes contre une pub.':'Damage, speed and harvest # forever. You can also get it for # minutes with an ad.','Pack automatique':'Auto pack','Améliorations et fusion automatiques, pour toujours. Sinon, une pub donne # minutes, # fois par jour, et fusion offerte à l\'étape #.':'Automatic upgrades and merging, forever. Otherwise, an ad gives # minutes, # times a day, and free merging at stage #.',
 'Améliorations automatiques pendant # minutes':'Automatic upgrades for # minutes','Pendant # minutes':'For # minutes','Dégâts, vitesse et récolte s\'améliorent tout seuls. À la main, c\'est toujours gratuit.':'Damage, speed and harvest upgrade on their own. By hand, it is always free.','Pour toujours':'Forever','Un seul achat, pour toujours.':'One purchase, forever.','C\'est actif, pour toujours.':'It is active, forever.',
 'Ton prochain Ultra Renaître donne # graines. Un achat par semaine au plus.':'Your next Ultra Rebirth gives # seeds. One purchase a week at most.','Ultra Renaître prêt !':'Ultra Rebirth ready!','Utilise-le quand tu veux, dans Renaître.':'Use it whenever you like, in Rebirth.',
 'Essai de la boutique':'Shop trial','Prix et pubs pour de faux, sur une copie de ta partie':'Fake prices and ads, on a copy of your game','Essayer':'Try','Doubler':'Double it','Regarder une pub':'Watch an ad','Récompense doublée':'Reward doubled','Une fois par jour':'Once a day','Gratuite à l\'étape #, ou avec le pack automatique':'Free at stage #, or with the auto pack',
 'Bonus endormi : il s\'allume à l\'étape #.':'Bonus asleep: it switches on at stage #.','Réveiller':'Wake up','Voir dans la boutique':'See in the shop','Des décorations, des armes, des plats et des compagnons : rien d\'exclusif.':'Decorations, weapons, dishes and companions: nothing exclusive.','Déjà à toi':'Already yours'
});
