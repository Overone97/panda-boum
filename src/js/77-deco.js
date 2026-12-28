// Écran des décorations et ouverture des coffres
const decoPic=d=>{
  if(d.k==='decor')return `<svg viewBox="-175 -290 350 330" class="dv">${pateImg('castle')+pateImg('dc_'+d.id)}</svg>`;
  if(d.k==='danse')return `<div class="dn d-${d.id}">${pandaPic(S.wear[0],62)}</div>`;
  if(d.k==='cadre')return `<div class="fr f-${d.id}">${pandaPic(S.wear[0],74)}</div>`;
  if(d.k==='titre')return `<div class="ti">${icon('rang')}</div>`;
  const l=d.k==='aura'?[[-34,-10,.9],[34,-14,.9],[-22,-44,.8],[24,-48,1],[0,-62,.7]]:d.k==='trace'?[[-44,14,.6],[-24,6,.8],[-2,10,1],[22,2,1.2],[46,8,1.4]]:[[0,-14,1.5],[-34,-34,1.1],[34,-36,1.1],[-40,8,.9],[40,6,.9],[0,-54,1]];
  return `<svg viewBox="-64 -78 128 104" class="dv">${d.k==='aura'?`<ellipse cy="8" rx="44" ry="13" fill="${d.c[0]}" opacity=".5"/><ellipse cy="8" rx="44" ry="13" fill="none" stroke="${d.c[1]}" stroke-width="4"/>`:''}${l.map(([x,y,z],i)=>`<path d="${SHAPE[d.s]}" transform="translate(${x},${y}) rotate(${i*37%60-30}) scale(${z})" fill="${d.c[i%d.c.length]}" stroke="#2a1626" stroke-width="3.500" paint-order="stroke" stroke-linejoin="round"/>`).join('')}</svg>`;
};
const decoCard=(d,own=S.deco.includes(d.id))=>`<div class="card dc ${own?'':'off'} ${S.decoOn[d.k]===d.id?'sel':''}" data-a="deco" data-v="${d.id}" role="button" style="background:linear-gradient(#fff,${RARE[d.r][1]});border-color:${RARE[d.r][2]}">${decoPic(d)}<span>${d.n}</span><em style="background:${RARE[d.r][2]}">${own?RARE[d.r][0]:`${shardI}${RARE[d.r][5]}`}</em></div>`;
const shardI='<svg viewBox="-16 -16 32 32" class="shd" aria-hidden="true"><path d="M-3 -14L9 -5L5 12L-8 9L-11 -4Z" fill="#8fe8ff" stroke="#1d5a78" stroke-width="2.500" stroke-linejoin="round"/><path d="M-3 -14L-1 0L5 12M-1 0L-11 -4" fill="none" stroke="#e6fbff" stroke-width="1.800"/></svg>';
Object.assign(SHEETS,{deco(){
  const k=UI.dk||'aura',l=DECO.filter(d=>d.k===k);
  return ['Décorations',`<div class="body deco"><div class="row boxr">${icon('coffre',64)}<div><b>Coffres : ${S.box}</b><span class="both"><span class="price">${shardI}${S.shard}</span></span></div><button class="btn ${S.box?'g':'no'}" data-a="box">Ouvrir</button></div>
  <div class="chips">${Object.keys(DKIND).map(x=>`<button class="chip ${x===k?'on':''}" data-a="dkind" data-v="${x}">${DKIND[x][0]}</button>`).join('')}</div>
  <div class="hint">${DKIND[k][1]}. Aucun bonus.</div><div class="grid">${l.map(d=>decoCard(d)).join('')}</div>
  <h3>Gagner des coffres</h3><div class="stat">Les 5 missions du jour<br>Toutes les 5 arènes et tous les 5 dragons<br>Tous les 20 étages de la Pagode<br>Chaque chef vaincu au château<br>Chaque guerre de guilde gagnée</div>
  <p>Un coffre contient une décoration au hasard : ${RARE.map(r=>`${r[0]} ${r[3]}\u00a0%`).join(', ')}. Un doublon devient des éclats, pour choisir celle que tu veux. Les coffres ne se vendent pas : ils se gagnent en jouant.</p></div>`]}});
Object.assign(ACT,{
 decos(){UI.sheet='deco';sfx('ui');drawSheet()},
 dkind(k){UI.dk=k;sfx('ui');drawSheet()},
 deco(id){
  const d=DEC[id];if(S.deco.includes(id)){wearDeco(id);sfx('buy');save();autoPush();drawSheet();if(d.k==='danse')startDance();return}
  const c=RARE[d.r][5];sfx('ui');modal(`<h2>${d.n}</h2><div class="rev one">${decoCard(d,true).replace(/data-a="deco"/,'')}</div><p>${S.shard>=c?'Tu peux la prendre avec tes éclats.':`Il te manque ${c-S.shard} éclats. Elle peut aussi sortir d'un coffre.`}</p>`,[...(S.shard>=c?[[`Prendre ${shardI}${c}`,'g',()=>{if(buyDeco(id)){sfx('win');save();drawSheet()}}]]:[]),['Fermer','']])},
 box(){
  const x=openBox();if(!x){sfx('no');toast('Pas de coffre : gagne-les en jouant');return}
  sfx('chest');save();UI.dk=x.d.k;drawSheet();
  modal(`<h2>${x.dup?'Doublon !':'Nouvelle décoration !'}</h2><div class="rev one">${decoCard(x.d,true).replace(/data-a="deco"/,'')}</div><p>${x.dup?'Tu l\'as déjà : elle devient des éclats.':DKIND[x.d.k][1]+'.'}</p>${x.dup?`<div class="big">${shardI}+${x.shard}</div>`:''}`,[...(S.box?[[`Encore · ${S.box}`,'g',()=>ACT.box()]]:[]),['Super !',S.box?'':'g']])}
});
Object.assign(EN,{
 'Décorations':'Decorations','Commun':'Common','Rare':'Rare','Épique':'Epic','Auras':'Auras','Elle entoure tes pandas':'Surrounds your pandas','Traînées':'Trails','Elle suit tes pandas quand ils courent':'Follows your pandas when they run','Explosions':'Bursts','Quand un bambou tombe':'When a bamboo falls','Château':'Castle','Autour du château, pendant la chasse':'Around the castle, during the hunt','Danses':'Dances','Après un boss ou une victoire':'After a boss or a win','Cadres':'Frames','Autour de ton leader, chez tes amis':'Around your leader, shown to friends','Titres':'Titles','Sous ton nom, chez tes amis':'Under your name, shown to friends',
 'Pluie de feuilles':'Leaf rain','Bulles de savon':'Soap bubbles','Fleurs de cerisier':'Cherry blossom','Braises':'Embers','Orage':'Storm','Constellation':'Constellation','Sentier vert':'Green path','Musique':'Music','Petits cœurs':'Little hearts','Flammes':'Flames','Givre':'Frost','Arc-en-ciel':'Rainbow','Bonbons':'Candy','Bouquet':'Bouquet','Coup de cœur':'Love burst','Trésor':'Treasure','Papillons':'Butterflies','Galaxie':'Galaxy','Lanternes':'Lanterns','Fanions':'Bunting','Cerisiers':'Cherry trees','Pandas de pierre':'Stone pandas','Lucioles et lune':'Fireflies and moon',
 'Petits bonds':'Little hops','Balancé':'Sway','La ola':'The wave','Toupie':'Spin','Salto':'Backflip','Bambou':'Bamboo','Corail':'Coral','Glace':'Ice','Or':'Gold','Nébuleuse':'Nebula','Ventre sur pattes':'Belly on legs','Lève-tôt':'Early bird','Terreur des bambous':'Bamboo terror','Gardien du château':'Castle keeper','Fin stratège':'Sharp strategist','Ami des dragons':'Dragon friend','Empereur de la forêt':'Forest emperor','Légende vivante':'Living legend',
 'Coffres':'Chests','Ouvrir':'Open','Gagner des coffres':'Earn chests','Les # missions du jour':'The # daily missions','Toutes les # arènes et tous les # dragons':'Every # arenas and every # dragons','Tous les # étages de la Pagode':'Every # Pagoda floors','Chaque chef vaincu au château':'Every chief beaten at the castle','Chaque guerre de guilde gagnée':'Every guild war won',
 'Un coffre contient une décoration au hasard : Commun #, Rare #, Épique #. Un doublon devient des éclats, pour choisir celle que tu veux. Les coffres ne se vendent pas : ils se gagnent en jouant.':'A chest holds one random decoration: Common #, Rare #, Epic #. A duplicate turns into shards, to pick the one you want. Chests are never sold: you earn them by playing.',
 'Tu peux la prendre avec tes éclats.':'You can get it with your shards.','Il te manque # éclats. Elle peut aussi sortir d\'un coffre.':'You need # more shards. It can also come from a chest.','Prendre':'Get','Pas de coffre : gagne-les en jouant':'No chest: earn them by playing','Doublon !':'Duplicate!','Nouvelle décoration !':'New decoration!','Tu l\'as déjà : elle devient des éclats.':'You already have it: it turns into shards.','Encore':'Another','Super !':'Great!','Coffre gagné !':'Chest earned!','Voir les décorations':'See decorations'
});
for(const k in DKIND)EN[DKIND[k][1]+'.']=EN[DKIND[k][1]]+'.',EN[DKIND[k][1]+'. Aucun bonus.']=EN[DKIND[k][1]]+'. No bonus.';
