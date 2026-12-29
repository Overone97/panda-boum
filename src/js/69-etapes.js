// Nouveautés : le jeu s'ouvre petit à petit, une seule chose à la fois.
// [nom, étape, étape avant la v0.18, bouton, titre, image, à quoi ça sert]
const NEWS=[
 ['armes',1,0,'#b-armes'],
 ['arene',2,2,'#b-arene','Le mode Jouer','arene','Nettoie l\'arène en une minute pour gagner du jade. Le jade sert à obtenir de nouvelles armes.'],
 ['missions',3,0,'#b-missions','Les missions','missions','Un cadeau chaque jour, et du jade pour chaque mission réussie.'],
 ['renfort',4,4,'#b-renfort'],
 ['skins',5,0,'#b-skins','Les skins','skins','Chaque skin rend toute la bande plus forte, même si tu ne le portes pas.'],
 ['cuisine',6,4,'#b-cuisine','La cuisine','cuisine','Prépare des plats : ils augmentent les dégâts et les coups critiques. Un plat est offert régulièrement.'],
 ['chasse',7,7,'#b-chasse','La chasse','chasse','Défends le château contre les vagues d\'ennemis, autant de fois que tu veux.'],
 ['mine',8,4,'#b-mine','La mine','mine','Elle ouvre 2 fois par jour. Plus tu es fort en entrant, plus tu gagnes de jade.'],
 ['raid',10,9,'#b-raid','Les raids','raid','Bats le dragon pour gagner des sceaux. Ils améliorent tes armes et ouvrent les plus beaux skins.'],
 ['boost',11,0,'#b-boost','Les boosts','boost','Des bonus gratuits de quelques minutes. Les trois ensemble sont encore plus forts.'],
 ['pagode',12,12,'#b-pagode','La Pagode','pagode','Grimpe le plus haut possible. Des armes uniques t\'attendent en chemin.'],
 ['amis',13,7,'#b-amis','Les copains','amis','Adopte de petits compagnons : trois peuvent te suivre et t\'aider.'],
 ['renaissance',15,15,'#b-renaissance','La renaissance','renaissance','Quand tu bloques, repars de l\'étape 1-1 beaucoup plus fort. Tes armes, tes skins et ton jade restent.'],
 ['rang',16,7,'#b-rang','Les amis et la guilde','rang','Ajoute tes amis, emprunte leur panda et rejoins une guilde.'],
 ['passe',17,0,'#b-passe','Le passe','passe','Tout ce que tu fais le remplit. Chaque niveau donne une récompense.'],
 ['fete',18,2,'#b-fete'],
 ['eveil',25,99,'#b-raid','Les boss éveillés','boss','Les boss que tu as vaincus reviennent plus forts, dans les Raids. Chaque niveau gagné renforce ta bande pour toujours.']];
const isOpen=k=>!NEWS.some(n=>n[0]===k)||S.open.includes(k);
// Une partie commencée avant la v0.18 garde tout ce qu'elle avait déjà ouvert
const keepOpen=()=>{S.open=S.max?NEWS.filter(n=>S.max>=n[2]).map(n=>n[0]):[]};
const nextNews=()=>NEWS.find(n=>n[4]&&!S.open.includes(n[0])&&S.max<n[1]);
function news(){
  // Venu par le lien d'un ami ou d'une guilde : il le retrouve tout de suite
  if(!isOpen('rang')&&(box.get('ami')||box.get('guilde')))S.open.push('rang');
  const due=NEWS.filter(n=>S.max>=n[1]&&!S.open.includes(n[0]));
  // Beaucoup d'un coup : partie avancée reprise d'ailleurs, on ouvre sans rien annoncer
  if(due.length>4)S.open.push(...due.map(n=>n[0]));
  else for(const n of due){
    if(!n[4]){S.open.push(n[0]);continue}
    if(G.mode!=='stage'||isBoss()||UI.sheet||G.steer||$('#modal').classList.contains('on')||!$('#hud').childElementCount||$('#boot'))break;
    S.open.push(n[0]);save();sfx('win');
    modal(`<h2>Nouveau !</h2><div class="neuf">${icon(n[5])}${gOn()?pousseImg(.9):''}</div><h3 style="margin:0">${n[4]}</h3><p>${n[6]}</p>`,[['Voir','g',()=>openSheet(n[0])],['Plus tard','']]);break;
  }
  const o=S.open.join();
  if(news.k!==o+S.max+LANG){
    news.k=o+S.max+LANG;for(const n of NEWS)if(n[0]!=='fete'&&n[0]!=='eveil')$(n[3]).style.display=isOpen(n[0])?'':'none';
    const show=(s,v)=>{$(s).style.display=v?'':'none'};show('.up[data-k=v]',S.max>=1);show('.up[data-k=r]',S.max>=2);show('#b-veille',S.max>=3);show('#mode',S.max>=3);show('#auto',S.max>=5);show('#pj',isOpen('arene'));show('#ps',isOpen('raid')||S.seal>0);
    const x=nextNews(),b=$('#b-next');show('#b-next',x&&S.max<18);if(x)b.innerHTML=trHTML(`${icon(x[5])}<span class="o">${stageName(x[1])}</span>`);
  }
}
