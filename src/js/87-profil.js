// Mon profil : qui je suis, mon niveau de compte, puis mes deux parties côte à côte. Demande d'Alan, 31 décembre 2026 : « très clair, facile à comprendre ».
// Un seul écran sans défiler. Le détail (tenues, reliques, Panda Doré) reste dans « Mes tenues », l'explication de l'XP derrière le « ? ».
SAIECR.push('profil');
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
SHEETS.profil=()=>{
  const m=mainS(),r=myRow(),[n,a,b]=niveau(),max=n>=NIVMAX,c=nivCadeau(n),f=DEC[m.decoOn.cadre],t=DEC[m.decoOn.titre],sk=SKINS.filter(s=>m.skins.includes(s.id)).length,q=relBonusM(),bas=m.s<m.max&&!m.farm;
  const tuile=(k,v,x,ic)=>`<button data-a="prova" data-v="${k}">${ic}<b>${v}</b>${x}</button>`;
  return ['Mon profil',`<div class="body pro"><div class="pid"><span class="pav ${f&&f.k==='cadre'?'fr f-'+f.id:''}">${pandaPic(m.tenue||m.wear[0],92)}</span><div><div class="pnom"><b ${r?`data-t="${encodeURIComponent(r.name)}"`:''}>${r?'':'Mon panda'}</b>${NET.cfg?`<button class="btn ${r?'':'g'}" data-a="join">${r?'Changer':'Choisir un pseudo'}</button>`:''}</div>${t&&t.k==='titre'?`<span class="tit">${t.n}</span>`:''}</div></div>
  <div class="row pniv">${nivMini()}<div><b>Niveau ${n}</b><span class="pb"><i style="width:${max?100:a/b*100}%"></i><em>${max?'Maximum':`${a} / ${b} XP`}</em></span>${c?`<small>Cadeau au niveau ${c[0]} : ${c[1]?c[1].k==='cadre'?'un cadre':'un titre':'un coffre'}</small>`:''}</div><button class="btn" data-a="proxp" aria-label="Comment gagner de l'XP ?">?</button></div>
  <div class="pdeux">${proCarte('pnor',!SAI.on,'Partie normale',`<small>Étape atteinte</small><b>${stageName(m.max)}</b><p>${bas?`En ce moment : ${stageName(m.s)}`:world(m.max).n}</p><p>Renaissances : ${m.rebirths}</p>`,'<button class="btn" data-a="saiquitte">Y retourner</button>')}${proSaison()}</div>
  ${q?`<div class="row relr">${relPic(Math.max(...Object.values(m.rel)))}<div><b>Reliques : +${pct0(q)}</b><small>Dégâts et récolte de ta partie normale, pour toujours</small></div></div>`:''}
  <h3>Ma collection</h3><div class="pcol">${tuile('skins',`${sk} / ${SKINS.length}`,'Skins',icon('skins'))}${tuile('chef',`${m.ten.length} / ${TENUES.length}`,'Tenues',icon('coupe'))}${tuile('deco',m.deco.length,'Décorations',icon('coffre'))}</div></div>`];
};
Object.assign(ACT,{
 profil(){sfx('ui');UI.sheet='profil';drawSheet()},
 prova(k){if(k==='chef')return ACT.chef();if(SAI.on){sfx('no');toast('C\'est dans ta partie normale');return}if(k==='deco')return ACT.decos();openSheet(k)},
 proxp(){sfx('ui');const l=[['Nouvelle étape',SAIS.xpEtape],['Mission du jour',SAIS.xpMission],['Nouvelle étape de saison',SAIS.xpSaison],['Gardien battu',SAIS.xpEssai],['Nouveau rang',SAIS.xpRang]];
  modal(`<h2>Gagner de l'XP</h2><div class="pxp">${l.map(([t,v])=>`<div><span>${t}</span><b>+${v}</b></div>`).join('')}</div><p>Ton niveau monte dans les deux parties et ne repart jamais de zéro.</p>`,[['OK','g']])}
});
// Toucher son propre nom, dans un classement ou la guilde, ouvre le même écran
{const autre=ACT.prof;ACT.prof=v=>{const r=myRow();if(r&&(r.pid===v||r.code===v))ACT.profil();else autre(v)}}
Object.assign(EN,{'Mon profil':'My profile','Ton niveau, tes étapes, ta collection':'Your level, stages and collection','Mon panda':'My panda','Choisir un pseudo':'Pick a nickname','Niveau #':'Level #','# / # XP':'# / # XP','Cadeau au niveau # : un coffre':'Gift at level #: a chest','Cadeau au niveau # : un cadre':'Gift at level #: a frame','Cadeau au niveau # : un titre':'Gift at level #: a title',
 'Partie normale':'Normal game','Étape atteinte':'Stage reached','Tu joues ici':'You\'re playing here','Y retourner':'Go back','En ce moment : #-#':'Right now: #-#','Renaissances : #':'Rebirths: #','Pas de saison en ce moment':'No season right now','S\'ouvre à l\'étape #-#':'Opens at stage #-#','Pas encore commencée':'Not started yet','Découvrir':'Discover',
 'Ma collection':'My collection','Tenues':'Outfits','Skins':'Skins','Reliques':'Relics','Gagner de l\'XP':'Earn XP','Comment gagner de l\'XP ?':'How to earn XP?','C\'est dans ta partie normale':'That\'s in your normal game','Ton niveau monte dans les deux parties et ne repart jamais de zéro.':'Your level rises in both games and never resets.','Nouvelle étape':'New stage','Mission du jour':'Daily mission','Nouvelle étape de saison':'New season stage','Gardien battu':'Guardian beaten','Nouveau rang':'New rank','Mes tenues':'My outfits','Retour au profil':'Back to profile'});
