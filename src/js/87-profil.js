// Mon profil : qui je suis, mon niveau de compte, puis mes deux parties côte à côte. Demande d'Alan, 31 décembre 2026 : « très clair, facile à comprendre ».
// Un seul écran sans défiler. Le détail (tenues, reliques, Panda Doré) reste dans « Mes tenues », l'explication de l'XP derrière le « ? ».
SAIECR.push('profil','joueur');
// La partie de saison vue d'ici, en jeu ou non : l'étape atteinte, ou null si elle n'est pas commencée
const proSai=()=>{if(!SAI.def)return null;if(SAI.on)return S.max;const r=saiRec();return r&&r.k===SAI.def.k?Math.max(r.d.max,SAI.run?+SAI.run.stage||0:0):SAI.run?+SAI.run.stage||0:null};
const proCarte=(c,ici,t,h,b)=>`<div class="pcar ${c} ${ici?'ici':''}"><h3>${t}</h3>${h}${ici?'<em>Tu joues ici</em>':b||''}</div>`;
function proSaison(){
  const m=proSai(),i=m===null?-1:rangDe(m),nx=RANGS[i+1],voir=t=>`<button class="btn" data-a="versai">${t}</button>`;
  if(!SAI.on&&(!SAI.def||!saiOuverte()))return proCarte('psai off',0,'Saison','<p>Pas de saison en ce moment</p>');
  if(m===null&&mainS().max<SAIS.de)return proCarte('psai off',0,'Saison',`<p>S'ouvre à l'étape ${stageName(SAIS.de)}</p>`);
  if(m===null)return proCarte('psai',0,'Saison','<p>Pas encore commencée</p>',voir('Découvrir'));
  return proCarte('psai',SAI.on,'Saison',`<small>Étape atteinte</small><b>${stageName(m)}</b><p>${i<0?'Pas encore de rang':`Rang ${RANGS[i][0]}`}</p><p>Fin dans ${jours(SAI.def.end-saiTemps())}</p>`,voir('Voir'));
}
// La bande : chaque panda avec son arme. Un fictif peut porter une arme qui n'existe pas à ce palier : elle est dessinée en arbalète. l = [{s: skin, w: arme}]
const proBande=l=>`<div class="leads pban">${l.map(f=>`<div class="card arm" style="background:${TIERBG[SKIN[f.s].t-1]}">${pandaPic(f.s,84)}<span class="parm" style="${rc(wpn(f.w).r)}"><i class="tier">${wpn(f.w).r+1}</i>${weaponPic(PATE['w_'+f.w]?f.w:'baguettes_'+wpn(f.w).r,86)}</span></div>`).join('')}</div>`;
SHEETS.profil=()=>{
  const m=mainS(),r=myRow(),[n,a,b]=niveau(),max=n>=NIVMAX,c=nivCadeau(n),f=DEC[m.decoOn.cadre],t=DEC[m.decoOn.titre],sk=SKINS.filter(s=>m.skins.includes(s.id)).length,q=relBonusM(),bas=m.s<m.max&&!m.farm;
  const tuile=(k,v,x,ic)=>`<button data-a="prova" data-v="${k}">${ic}<b>${v}</b>${x}</button>`;
  return ['Mon profil',`<div class="body pro"><div class="pid"><span class="pav ${f&&f.k==='cadre'?'fr f-'+f.id:''}">${pandaPic(m.tenue||m.wear[0],92)}</span><div><div class="pnom"><b ${r?`data-t="${encodeURIComponent(r.name)}"`:''}>${r?'':'Mon panda'}</b>${t&&t.k==='titre'?`<span class="tit">${t.n}</span>`:''}${NET.cfg?`<button class="btn ${r?'':'g'}" data-a="join">${r?'Changer':'Choisir un pseudo'}</button>`:''}</div></div></div>
  <div class="row pniv">${nivMini()}<div><b>Niveau ${n}</b><span class="pb"><i style="width:${max?100:a/b*100}%"></i><em>${max?'Maximum':`${a} / ${b} XP`}</em></span>${c?`<small>Cadeau au niveau ${c[0]} : ${c[1]?c[1].k==='cadre'?'un cadre':'un titre':'un coffre'}</small>`:''}</div><button class="btn" data-a="proxp" aria-label="Comment gagner de l'XP ?">?</button></div>
  <div class="pdeux">${proCarte('pnor',!SAI.on,'Partie normale',`<small>Étape atteinte</small><b>${stageName(m.max)}</b><p>${bas?`En ce moment : ${stageName(m.s)}`:world(m.max).n}</p><p>Renaissances : ${m.rebirths}</p>`,'<button class="btn" data-a="saiquitte">Y retourner</button>')}${proSaison()}</div>
  ${q?`<div class="row relr">${relPic(Math.max(...Object.values(m.rel)))}<div><b>Reliques : +${pct0(q)}</b><small>Dégâts et récolte de ta partie normale, pour toujours</small></div></div>`:''}
  <h3>Mon équipe</h3>${proBande(myTeam())}
  ${proSai()&&clNet(saiD()&&saiD().cl)?'<button class="btn parb" data-a="cartes">Voir mon arbre de cartes</button>':''}
  <h3>Ma collection</h3><div class="pcol">${tuile('skins',`${sk} / ${SKINS.length}`,'Skins',icon('skins'))}${tuile('chef',`${m.ten.length} / ${TENUES.length}`,'Tenues',icon('coupe'))}${tuile('deco',m.deco.length,'Décorations',icon('coffre'))}</div></div>`];
};
// ── Le profil d'un autre joueur ── UI.jo : la fiche du serveur, UI.joR : l'écran d'où l'on vient
SHEETS.joueur=()=>{
  const p=UI.jo,ok=okLead(p.lead),L=ok?p.lead:{},f=DEC[L.f],t=(p.team||[]).filter(x=>SKIN[x.s]&&typeof x.w==='string'&&WKEY.test(x.w)),q=p.sai,m=q&&q.stage!==null?+q.stage||0:null,i=m===null?-1:rangDe(m),ten=SKIN[p.ten]&&p.ten;
  const ami=p.friend?'<span class="pami">Vous êtes amis</span>':p.asked?'<button class="btn no" data-a="jono">Demande envoyée</button>':`<button class="btn g" data-a="joami">${p.asks?'Accepter en ami':'Ajouter en ami'}</button>`;
  return ['Profil',`<div class="body pro"><div class="pid"><span class="pav ${f&&f.k==='cadre'?'fr f-'+f.id:''}">${pandaPic(ten||(ok?L.skin:'classique'),92)}</span><div><div class="pnom"><b id="pname" data-t="${encodeURIComponent(p.name)}"></b>${p.bot?BOT:p.on?'<em class="live">En ligne</em>':''}${titleOf(p.lead)}${ami}</div></div></div>
  ${p.bot?'<p>Panda animé par le jeu, le temps que la communauté grandisse.</p>':''}
  <div class="pdeux">${proCarte('pnor',0,'Partie normale',`<small>Étape atteinte</small><b>${stageName(p.stage)}</b><p>Renaissances : ${p.rebirths}</p>${p.cx===undefined||p.cx===null?'':`<p>Niveau de compte ${nivDe(+p.cx||0)[0]}</p>`}`)}${m!==null?proCarte('psai',0,'Saison',`<small>Étape atteinte</small><b>${stageName(m)}</b><p>${i<0?'Pas encore de rang':`Rang ${RANGS[i][0]}`}</p>`,SAI.def&&SAI.def.k===q.k&&clNet(q.cl)?'<button class="btn" data-a="joarb">Son arbre</button>':''):proCarte('psai off',0,'Saison',`<p>${p.bot?'Les fictifs n\'y jouent pas':q?'Pas encore commencée':'Rien à montrer'}</p>`)}</div>
  ${t.length?`<h3>Son équipe</h3>${proBande(t)}`:''}
  ${p.guild?`<div class="row gl">${flagPic(p.guild.flag)}<div><b data-t="${encodeURIComponent(p.guild.name)}"></b>${p.guild.chief?'Chef':'Membre'}</div></div>`:'<p>Pas encore de guilde</p>'}
  ${isOpen('duel')&&!SAI.on&&G.mode==='stage'?`<div class="jodf"><button class="btn r" data-a="jodefi">${icon('duel')}<span>Défier à l'Arène</span></button></div>`:''}
  <div class="pbas">${p.friend?'<button class="btn" data-a="joret">Retirer cet ami</button>':''}${p.bot?'':'<button class="btn" data-a="josig">Signaler ou bloquer</button>'}</div></div>
  <div class="foot foot2">${UI.joR?'<button class="btn" data-a="jofin">Retour</button>':''}${p.friend&&!p.bot?'<button class="btn g" data-a="jomsg">Message</button>':''}</div>`];
};
Object.assign(ACT,{
 async joami(){const p=UI.jo;if(UI.joN)return;UI.joN=true;await askFriend(p.pid);try{const n=await rpc('profile',{p_id:p.pid});if(n&&UI.jo===p)UI.jo=n}catch(e){}UI.joN=false;if(UI.sheet==='joueur')drawSheet()},
 jono(){sfx('no');toast('Il doit encore accepter ta demande')},
 joret(){const i=NET.board.findIndex(r=>r.pid===UI.jo.pid);if(i>=0){ACT.jofin();ACT.unfriend(i)}},
 josig(){sfx('ui');reportMenu(UI.jo)},
 jomsg(){const p=UI.jo;regles(()=>openChat(p.code,p.name))},
 joarb(){const p=UI.jo;sfx('ui');UI.arb={pro:1,name:p.name,stage:p.sai.stage,cl:p.sai.cl,cr:p.sai.cr,skin:p.ten||okLead(p.lead)&&p.lead.skin};UI.sheet='cartes';drawSheet();$('#sheet .body').scrollTop=0},
 jorev(){sfx('ui');UI.sheet='joueur';drawSheet()},
 jofin(){sfx('ui');if(!UI.joR)return closeSheet();UI.sheet=UI.joR;drawSheet()}
});
Object.assign(ACT,{
 profil(){sfx('ui');UI.sheet='profil';drawSheet();$('#sheet').classList.add('on')},
 prova(k){if(k==='chef')return ACT.chef();if(SAI.on){sfx('no');toast('C\'est dans ta partie normale');return}if(k==='deco')return ACT.decos();openSheet(k)},
 proxp(){sfx('ui');const l=[['Nouvelle étape',SAIS.xpEtape],['Mission du jour',SAIS.xpMission],['Nouvelle étape de saison',SAIS.xpSaison],['Gardien battu',SAIS.xpEssai],['Nouveau rang',SAIS.xpRang]];
  modal(`<h2>Gagner de l'XP</h2><div class="pxp">${l.map(([t,v])=>`<div><span>${t}</span><b>+${v}</b></div>`).join('')}</div><p>Ton niveau monte dans les deux parties et ne repart jamais de zéro.</p>`,[['OK','g']])}
});
Object.assign(EN,{'Mon équipe':'My team','Voir mon arbre de cartes':'See my card tree','Ajouter en ami':'Add friend','Vous êtes amis':'You are friends','Son arbre':'Their tree','Les fictifs n\'y jouent pas':'Bots do not play it','Rien à montrer':'Nothing to show','Il doit encore accepter ta demande':'They still have to accept your request','Niveau de compte #':'Account level #','Retour':'Back',
 'Mon profil':'My profile','Ton niveau, tes étapes, ta collection':'Your level, stages and collection','Mon panda':'My panda','Choisir un pseudo':'Pick a nickname','Niveau #':'Level #','# / # XP':'# / # XP','Cadeau au niveau # : un coffre':'Gift at level #: a chest','Cadeau au niveau # : un cadre':'Gift at level #: a frame','Cadeau au niveau # : un titre':'Gift at level #: a title',
 'Partie normale':'Normal game','Étape atteinte':'Stage reached','Tu joues ici':'You\'re playing here','Y retourner':'Go back','En ce moment : #-#':'Right now: #-#','Renaissances : #':'Rebirths: #','Pas de saison en ce moment':'No season right now','S\'ouvre à l\'étape #-#':'Opens at stage #-#','Pas encore commencée':'Not started yet','Découvrir':'Discover',
 'Ma collection':'My collection','Tenues':'Outfits','Skins':'Skins','Reliques':'Relics','Gagner de l\'XP':'Earn XP','Comment gagner de l\'XP ?':'How to earn XP?','C\'est dans ta partie normale':'That\'s in your normal game','Ton niveau monte dans les deux parties et ne repart jamais de zéro.':'Your level rises in both games and never resets.','Nouvelle étape':'New stage','Mission du jour':'Daily mission','Nouvelle étape de saison':'New season stage','Gardien battu':'Guardian beaten','Nouveau rang':'New rank','Mes tenues':'My outfits','Retour au profil':'Back to profile'});
