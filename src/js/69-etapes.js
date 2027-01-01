// Nouveautés : le jeu s'ouvre petit à petit, une seule chose à la fois.
// Deux annonces sont espacées d'au moins 3 minutes de jeu, même si les étapes défilent (demande d'Alan, 30 décembre 2026).
// [nom, étape, étape avant la v0.18, bouton, titre, image, à quoi ça sert]
const NEWS=[
 ['armes',1,0,'#b-armes'],
 ['arene',2,2,'#b-arene','Le mode Jouer','arene','Nettoie la clairière en une minute pour gagner du jade. Le jade sert à obtenir de nouvelles armes.'],
 ['missions',4,0,'#b-missions','Les missions','missions','Un cadeau chaque jour, et du jade pour chaque mission réussie.'],
 ['renfort',4,4,'#b-renfort'],
 ['skins',6,0,'#b-skins','Les skins','skins','Chaque skin rend toute la bande plus forte, même si tu ne le portes pas.'],
 ['cuisine',8,4,'#b-cuisine','La cuisine','cuisine','Prépare des plats : ils augmentent les dégâts et les coups critiques. Un plat est offert régulièrement.'],
 ['chasse',9,7,'#b-chasse','La chasse','chasse','Défends le château contre les vagues d\'ennemis, autant de fois que tu veux.'],
 ['mine',10,4,'#b-arene','La mine','mine','Elle ouvre 2 fois par jour. Plus tu es fort en entrant, plus tu gagnes de jade.'],
 ['raid',12,9,'#b-raid','Les raids','raid','Bats le dragon pour gagner des sceaux. Ils améliorent tes armes et ouvrent les plus beaux skins.'],
 ['rang',15,7,'#b-rang','Les amis et la guilde','rang','Choisis ton pseudo, ajoute tes amis, emprunte leur panda et rejoins une guilde.'],
 ['boost',18,0,'#b-boost','Les boosts','boost','Des bonus gratuits de quelques minutes. Les trois ensemble sont encore plus forts.'],
 ['fete',18,2,'#b-missions'],
 ['passe',21,0,'#b-missions','Le passe','passe','Tout ce que tu fais le remplit. Chaque niveau donne une récompense.'],
 ['pagode',25,12,'#b-pagode','La Pagode','pagode','Grimpe le plus haut possible. Des armes uniques t\'attendent en chemin.'],
 ['duel',27,99,'#b-duel','Duel de châteaux','duel','Défends ton château contre un autre joueur, en 90 secondes. Chaque ennemi que tu bats part attaquer le sien. Monte de Bambou à Dragon !'],
 ['amis',30,7,'#b-cuisine','Les copains','amis','Adopte de petits compagnons : trois peuvent te suivre et t\'aider.'],
 ['renaissance',35,15,'#b-renaissance','La renaissance','renaissance','Ce boss te résiste ? Repars de l\'étape 1-1 avec des bonus pour toujours. Tes armes, tes skins et ton jade restent.'],
 ['eveil',42,99,'#b-raid','Les boss éveillés','boss','Les boss que tu as vaincus reviennent plus forts, dans les Raids. Chaque niveau gagné renforce ta bande pour toujours.']];
const NEWSGAP=180;
// La renaissance s'ouvre à la première défaite contre un boss (demande d'Alan), dès qu'elle rapporte des graines. L'étape 8-1 ne sert qu'à qui ne perd jamais
const defaite=n=>n[0]==='renaissance'&&S.farm&&seedsNow()>0;
const quand=n=>n[0]==='renaissance'?'S\'ouvre quand un boss te résiste':`S'ouvre à l'étape ${stageName(n[1])}`;
const isOpen=k=>SAI.on?SAIOUV.includes(k):!NEWS.some(n=>n[0]===k)||S.open.includes(k);
// Une partie commencée avant la v0.18 garde tout ce qu'elle avait déjà ouvert
const keepOpen=()=>{S.open=S.max?NEWS.filter(n=>S.max>=n[2]).map(n=>n[0]):[]};
const nextNews=()=>NEWS.find(n=>n[4]&&n[0]!=='renaissance'&&!S.open.includes(n[0])&&S.max<n[1]);
function news(){
  if(SAI.on){saisonVue();return}
  // Venu par le lien d'un ami ou d'une guilde : il le retrouve tout de suite
  if(!isOpen('rang')&&(box.get('ami')||box.get('guilde')||box.get('maitre')))S.open.push('rang');
  const vu=Date.now();S.nwT=(S.nwT||0)+Math.min(2,Math.max(0,(vu-(news.at||vu))/1000));news.at=vu;
  const due=NEWS.filter(n=>(S.max>=n[1]||defaite(n))&&!S.open.includes(n[0])).sort((a,b)=>defaite(b)-defaite(a));
  // Beaucoup d'un coup : partie avancée reprise d'ailleurs, on ouvre sans rien annoncer
  if(due.length>4&&!S.open.length)S.open.push(...due.map(n=>n[0]));
  // Les boutons sans annonce s'ouvrent tout de suite : une annonce en attente ne doit jamais les retenir (le panda roux manquait au premier boss)
  else{for(const n of due)if(!n[4])S.open.push(n[0]);for(const n of due.filter(n=>n[4])){
    if(!defaite(n)&&S.nwT<(S.max>=n[1]+12?120:NEWSGAP)||G.mode!=='stage'||isBoss()||R.banner||R.intro||UI.sheet||G.steer||$('#modal').classList.contains('on')||!$('#hud').childElementCount||$('#boot'))break;
    S.open.push(n[0]);S.nwT=0;save();sfx('win');
    modal(`<h2>Nouveau !</h2><div class="neuf">${icon(n[5])}${gOn()?pousseImg(.9):''}</div><h3 style="margin:0">${n[4]}</h3><p>${n[6]}</p>`,[['Voir','g',()=>openSheet(n[0])],['Plus tard','']],800);break;
  }}
  const o=S.open.join();
  if(news.k!==o+S.max+LANG){
    news.k=o+S.max+LANG;for(const n of NEWS)if(n[0]!=='fete'&&n[0]!=='eveil'){const h=foyer(n[0]);if(!h||h===n[0])$(n[3]).style.display=(h?FOYER[h][1].some(x=>isOpen(x[0])):isOpen(n[0]))?'':'none'}
    const show=(s,v)=>{$(s).style.display=v?'':'none'};show('.up[data-k=v]',S.max>=1);show('.up[data-k=r]',S.max>=2);show('#b-infos',S.max>=3);show('#b-profil',S.max>=3);show('#mode',S.max>=3);show('#auto',S.max>=5);show('#pj',isOpen('arene'));show('#ps',isOpen('raid')||S.seal>0);
    const x=nextNews(),b=$('#b-next');show('#b-next',x&&S.max<36);if(x)b.innerHTML=trHTML(`${icon(x[5])}<span class="o">${x[4]}</span><small>S'ouvre à l'étape ${stageName(x[1])}</small>`);
  }
}
