// Boutique de saison, choix des skins gardés et bilan de fin de saison. Règles dans 29c-boutsai.js (demande d'Alan, 31 décembre 2026)
SAIECR.push('boutsai');
SHEETS.boutsai=()=>['Skins de saison',`<div class="body"><div class="stat">Payés seulement avec le jade gagné dans ta saison.<br>Bonus de tes skins : dégâts ${pct(skinBonus())}, récolte ${pct(skinBonus()*.25)}. Il compte même sans porter le skin.</div>
  <div class="grid">${saiSkins(S.sk).map(([id,n,b,p])=>{const o=aSks(id);return `<button class="card ${o?'own':''}" data-a="sks" data-v="${id}" style="background:#ffe3bd">${pandaPic(id,84)}<span>${n}</span>${o?'<span>Possédé</span>':cur('jade',p)}</button>`}).join('')}</div>
  <div class="row relr">${icon('skins',62)}<div><b>À la fin de la saison, gardes-en ${GARDE}</b><small>Tu les choisis. Ils rejoignent ta partie normale pour toujours, avec leur bonus.</small></div></div></div>`];
const quiPorte=id=>G.pandas.map(p=>p.i).filter(i=>i<4).sort().map((i,n)=>[`Panda ${n+1}${S.wear[i]===id?' ✓':''}`,S.wear[i]===id?'g':'',()=>{S.wear[i]=id;sfx('buy');save();hud(true)}]);
function sksModal(id){
  const s=SKIN[id],o=aSks(id),b=o?quiPorte(id):[[cur('jade',s.jade),peutSks(id)?'g':'no',()=>{
    if(!prendSks(id)){sfx('no');toast('Pas assez de jade de saison : bats des boss et le gardien');return}
    const i=firstPlain();if(SKIN[S.wear[i]].b<=s.b)S.wear[i]=id;R.flash=.6;sfx('win');SAI.sale=true;save();drawSheet();hud(true);
    modal(`<h2>${s.n} rejoint la bande !</h2>${pandaPic(id,52)}<div class="big">${icon('puissance')}${pct(s.b)}</div>`,[['Génial !','g']])}]];
  modal(`<h2>${s.n}</h2><div class="sksp">${pandaPic(id,52)}</div><div class="stat">Dégâts ${pct(s.b)} · Récolte ${pct(s.b*.25)}</div>${o?'<p>Qui le porte ?</p>':''}`,[...b,['Fermer','']]);
}
ACT.sks=id=>{sfx('ui');sksModal(id)};
// Le choix des skins gardés. Une fenêtre fermée trop tôt revient au prochain démarrage : rien n'est perdu
function gardeModal(){
  if(SAI.on||GOD.on||BOU.on||!(S.skc||[]).length)return;const k=S.skc[0],l=sksChoix(k);
  if(l.length<=GARDE){garderSks(k,l);save();autoPush();return gardeModal()}
  let c=l.slice(0,GARDE);
  modal(`<h2>Garde ${GARDE} skins</h2><p>Ils rejoignent ta partie normale, pour toujours. Les plus forts sont déjà choisis.</p><div class="grid gsk">${l.map(id=>`<button class="card ${c.includes(id)?'sel':''}" data-s="${id}" style="background:#ffe3bd">${pandaPic(id,84)}<span>${SKIN[id].n}</span><span>${icon('puissance')}${pct(SKIN[id].b)}</span></button>`).join('')}</div>`,[['Garder ces skins','g',()=>{
    if(c.length<GARDE){sfx('no');toast(`Choisis ${GARDE} skins`);gardeModal();return}garderSks(k,c);sfx('win');save();autoPush();hud(true);toast('Ils t\'attendent dans Skins, onglet Saison');gardeModal()}]],900);
  const b=[...document.querySelectorAll('#modal [data-s]')];b.forEach(e=>on(e,()=>{const id=e.dataset.s;sfx('ui');if(c.includes(id))c=c.filter(x=>x!==id);else{if(c.length>=GARDE)c.shift();c.push(id)}b.forEach(x=>x.classList.toggle('sel',c.includes(x.dataset.s)))}));
}
// Ce que la saison a rapporté à la partie normale : compté au fil de l'eau par avecMain
const bilanSai=k=>{const g=(S.sab||{})[k]||{};const l=[['jade','jade'],['box','coffre'],['ultra','renaissance']].filter(x=>g[x[0]]>0).map(([a,i])=>`<span>${icon(i,46)}<b>+${fmt(g[a])}</b><small>${{jade:'Jade',box:'Coffres',ultra:'Ultra Renaître'}[a]}</small></span>`),n=TENUES.filter(t=>S.ten.includes(t[0])&&(S.sai[k]||[]).includes(t[3])).length;
  if(n)l.push(`<span>${pandaIcon('phenix',46)}<b>${n}</b><small>${n>1?'Tenues':'Tenue'}</small></span>`);const q=Math.min(GARDE,((S.skq||{})[k]||[]).length);if(q)l.push(`<span>${pandaIcon(sksChoix(k)[0],46)}<b>${q}</b><small>${q>1?'Skins à garder':'Skin gardé'}</small></span>`);
  return l.length?`<p><b>Ce que ta saison t'a rapporté</b></p><div class="bsai">${l.join('')}</div>`:''};
Object.assign(EN,{'Allumette':'Matchstick','Piment':'Chili','Pompier':'Firefighter','Forgeron':'Blacksmith','Dompteur de feu':'Fire Tamer','Petit phénix':'Little Phoenix',
 'Skins de saison':'Season skins','Payés seulement avec le jade gagné dans ta saison.':'Paid only with jade earned in your season.','Bonus de tes skins':'Bonus from your skins','dégâts #, récolte #. Il compte même sans porter le skin.':'damage #, harvest #. It counts even when not worn.',
 'À la fin de la saison, gardes-en #':'At the end of the season, keep #','Tu les choisis. Ils rejoignent ta partie normale pour toujours, avec leur bonus.':'You choose them. They join your normal game forever, with their bonus.','Pas assez de jade de saison':'Not enough season jade','bats des boss et le gardien':'beat bosses and the guardian',
 'Garde # skins':'Keep # skins','Ils rejoignent ta partie normale, pour toujours. Les plus forts sont déjà choisis.':'They join your normal game, forever. The strongest are already selected.','Garder ces skins':'Keep these skins','Choisis # skins':'Choose # skins','Ils t\'attendent dans Skins, onglet Saison':'They await you in Skins, Season tab',
 'Ce que ta saison t\'a rapporté':'What your season earned you','Coffres':'Chests','Tenue':'Outfit','Skins à garder':'Skins to keep','Skin gardé':'Skin kept','Choisir mes skins':'Choose my skins','Skins gardés de tes saisons':'Skins kept from your seasons'});
