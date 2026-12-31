// Écrans de la saison : l'arbre des cartes de pouvoir, la route du Phénix, le rival, la règle de la semaine. Règles dans 29b-cartes.js.
// Tout s'ouvre depuis la page Saison : aucun bouton de plus sur l'écran de jeu.
// La partie de saison à montrer, même vue depuis la partie normale (lecture seule)
const saiD=()=>{if(SAI.on)return S;const r=saiRec();return r&&SAI.def&&r.k===SAI.def.k?r.d:null};
function avecSai(f){const d=saiD();if(!d)return null;if(SAI.on)return f();const s=S;S=d;try{return f()}finally{S=s}}
const carteIco=(k,w=72)=>`<i class="cic" style="--c:${CARTES[k][2]}">${icon(CARTES[k][1],w)}</i>`;
const points=(n,m=CMAX)=>`<span class="pts" role="img" aria-label="${n}/${m}">${'<s class="on"></s>'.repeat(n)}${'<s></s>'.repeat(m-n)}</span>`;
// Les choix d'un autre joueur viennent du serveur : on n'en garde que ce qui a la bonne forme
const clNet=x=>(String(x||'').match(/^[012x]{0,200}/)||[''])[0],crNet=x=>(Array.isArray(x)?x:[]).slice(0,40).filter(e=>Array.isArray(e)&&Number.isInteger(e[0])&&e[0]>=0&&e[0]<200&&[0,1,2].includes(e[1]));
const prisePar=(cl,cr,n,i)=>cl[n]===String(i)||cr.some(x=>x[0]===n&&x[1]===i);
// Combien de joueurs du classement affiché ont pris cette carte à ce monde, et combien y sont passés
const avisCarte=(n,i)=>{const l=(SAI.top||[]).filter(r=>!r.me&&clNet(r.cl).length>n);return [l.filter(r=>prisePar(clNet(r.cl),crNet(r.cr),n,i)).length,l.length]};
const cadeauRoute=g=>[g.sj?`<span class="price">${icon('jade')}${g.sj}</span>`:'',g.jade?`<span class="price">${icon('jade')}${g.jade}</span>`:'',g.box?`<span class="price">${icon('coffre')}${g.box}</span>`:'',g.carte?'<span class="price">1 carte à reprendre</span>':'',g.ultra?`<span class="price">${icon('renaissance')}${g.ultra}</span>`:'',g.deco?'<span class="price">Cadre et titre</span>':''].join('');
const cadeauTxt=g=>[g.sj?g.sj+' jades de saison':'',g.jade?g.jade+' jades':'',g.box?g.box>1?g.box+' coffres':'1 coffre':'',g.ultra?'1 Ultra Renaître':'',g.carte?'1 carte à reprendre dans ton arbre':'',g.deco?'Cadre et titre du Phénix':''].filter(Boolean).join(' · ');

// ── Les lignes de la page Saison ──
function lignesSaison(){
  const s=semDe(semN()),sm=s?`<div class="row semr">${icon(s[1],62)}<div><b>${s[0]}</b><small>${s[2]}<br>Une nouvelle règle chaque lundi</small></div></div>`:semN()===-1?`<div class="row semr off">${icon('sablier',62)}<div><b>La règle de la semaine</b><small>Dès lundi : une arme ou un pouvoir plus fort pour tous</small></div></div>`:'';
  const l=avecSai(()=>{
    const d=cartesDues(),rp=reprises(),e=routeEtat(),r=S.rv,f=rivFaits(),n=carteN(),av=r?r.st-S.max+1:0;
    return `<div class="row ${d||rp?'lg':''}">${icon('passe',62)}<div><b>Cartes de pouvoir</b><small>${d>1?`${d} cartes à choisir`:d?'1 carte à choisir':rp?'Tu peux reprendre une carte laissée':n?`Prochaine carte à la fin du monde ${n+1}`:'Finis le monde 1 pour choisir ta première carte'}</small></div><button class="btn ${SAI.on&&(d||rp)?'r':''}" data-a="cartes">${SAI.on&&d?'Choisir':'Mon arbre'}</button></div>
    <div class="row mi rte ${e&&e.ok?'lg':''}"><div><b>La route du Phénix</b><small>${e?`Étape ${e.i+1} sur ${ROUTE.length} : ${e.t}`:'Route terminée, bravo !'}</small>${e?`<span class="pb"><i style="width:${e.v/e.n*100}%"></i><em>${fmt(e.v)}/${fmt(e.n)}</em></span>`:''}</div><button class="btn ${SAI.on&&e&&e.ok?'g':''}" data-a="${SAI.on&&e&&e.ok?'routep':'route'}">${SAI.on&&e&&e.ok?'Prendre':'Voir'}</button></div>
    <div class="row">${f>=RIV.jour?`${icon('coupe',62)}<div><b>${RIV.jour} rivaux dépassés aujourd'hui</b><small>Un nouveau rival t'attend demain</small></div>`:!r?`${icon('coupe',62)}<div><b>Ton rival</b><small>On cherche le joueur juste devant toi…</small></div>`:`${r.p?pousseImg(.55):SKIN[r.s]?pandaIcon(r.s,62):icon('coupe',62)}<div><b ${r.p?'>Pousse, ton entraîneur':`data-t="${encodeURIComponent(r.n)}">`}</b><small>${r.p?`Personne juste devant toi. Pousse t'attend au monde ${stageName(r.st)}`:`${r.ami?'Ton ami':'Ton rival'} est à l'étape ${stageName(r.st)}`}<br>${av>1?`Encore ${av} étapes pour passer devant`:'Encore 1 étape pour passer devant'} : +${r.p?RIV.pousse:RIV.sj} jades de saison</small></div>`}</div>`});
  return (l||`<div class="row">${icon('passe',62)}<div><b>Cartes de pouvoir</b><small>Après chaque monde, choisis 1 carte sur 3</small></div><button class="btn" data-a="cartes">Voir l'arbre</button></div>`)+sm;
}

// ── L'arbre ──
function arbreHtml(o){
  // o : cl, cr, st étape la plus haute, moi (choix à moi, pour comparer)
  const N=o.cl.length,nb=UI.arbt?60:Math.max(8,N+5),H=132,X=[16.67,50,83.33],pts=[];
  for(let n=0;n<N;n++)if(o.cl[n]!=='x')pts.push(X[+o.cl[n]]+','+(n+.5));
  const lig=Array.from({length:nb},(_,n)=>`<div class="arl ${n<N?'':'loin'}">${arbre(n,SAI.def.k).map((k,i)=>{const p=prisePar(o.cl,o.cr,n,i),r=o.moi&&SAI.on&&reprendable(n,i),v=!o.moi&&o.mien&&prisePar(o.mien.cl,o.mien.cr,n,i);
    return `<button class="ct ${p?'pris':n<N?'laisse':''} ${r?'rep':''}" data-a="carte" data-v="${n}.${i}.${o.moi?1:0}">${carteIco(k,54)}<span>${CARTES[k][0]}</span>${v?'<u>Toi</u>':''}</button>`}).join('')}<em>Monde ${n+1}</em></div>`).join('');
  return `<div class="arb"><svg viewBox="0 0 100 ${nb}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.join(' ')}"/></svg>${lig}</div>${UI.arbt?'':'<button class="btn" data-a="arbt">Voir tout l\'arbre</button>'}`;
}
const mesCartes=(cl,cr)=>{const l=Object.entries(niveaux(cl,cr,SAI.def.k)).sort((a,b)=>b[1]-a[1]);return l.length?`<div class="mcs">${l.map(([k,n])=>`<button data-a="carten" data-v="${k}.${n}">${carteIco(k,50)}<span>${CARTES[k][0]}</span>${points(n)}</button>`).join('')}</div>`:''};
function choixHtml(){
  const n=carteN(),o=carteOffre(),d=cartesDues(),plein=o.every(k=>cN(k)>=CMAX);
  return `<div class="chx"><h3>Monde ${n+1} fini : choisis ta carte${d>1?` (encore ${d})`:''}</h3>${plein?'<button class="btn g" data-a="cprend" data-v="0">Tout est au maximum : +100 jades de saison</button>':`<div class="ch3">${o.map((k,i)=>{const l=cN(k),mx=l>=CMAX,[a,t]=avisCarte(n,i);
    return `<button class="chc ${mx?'no':''}" style="--c:${CARTES[k][2]}" data-a="cprend" data-v="${i}">${carteIco(k,96)}<b>${CARTES[k][0]}</b>${points(mx?l:l+1)}<small>${mx?'Déjà au maximum':CARTES[k][3](l+1)}</small>${t?`<em>Prise par ${a} joueur${a>1?'s':''} sur ${t}</em>`:''}</button>`}).join('')}</div>`}</div>`;
}
Object.assign(SHEETS,{
 cartes(){
  if(!SAI.def)return ['Cartes de pouvoir','<div class="body"><p>La prochaine saison arrive bientôt.</p></div>'];
  const a=UI.arb,d=saiD(),mien=d?{cl:clNet(d.cl),cr:crNet(d.cr)}:{cl:'',cr:[]};
  if(a)return ['Son arbre',`<div class="body"><div class="row">${SKIN[a.skin]?pandaIcon(a.skin,62):''}<div><b data-t="${encodeURIComponent(a.name)}"></b><small>Étape ${stageName(+a.stage||0)}</small></div></div>${mesCartes(clNet(a.cl),crNet(a.cr))||'<p>Ce joueur n\'a pas encore choisi de carte.</p>'}<p>Le mot Toi marque les cartes que tu as prises.</p>${arbreHtml({cl:clNet(a.cl),cr:crNet(a.cr),mien})}</div><div class="foot"><button class="btn" data-a="${a.pro?'jorev':'versai'}">${a.pro?'Retour au profil':'Retour à la saison'}</button></div>`];
  const ch=SAI.on&&cartesDues()?choixHtml():'',rp=SAI.on?reprises():0;
  return ['Cartes de pouvoir',`<div class="body">${ch}${rp&&!ch?`<div class="row lg"><div><b>${rp>1?`${rp} cartes à reprendre`:'1 carte à reprendre'}</b><small>Touche dans ton arbre une carte que tu avais laissée</small></div></div>`:''}${mesCartes(mien.cl,mien.cr)}
  <p>L'arbre est le même pour tous cette saison : une carte par monde, les deux autres restent en gris. Touche une carte pour la lire.</p>${arbreHtml({...mien,moi:1})}</div><div class="foot"><button class="btn" data-a="versai">Retour à la saison</button></div>`];
 },
 route(){
  const n=avecSai(routeN)||0;
  return ['La route du Phénix',`<div class="body"><p>30 buts dans l'ordre, un cadeau à chacun. Tout compte depuis le début de ta saison.</p>${ROUTE.map((r,i)=>{const e=avecSai(()=>routeEtat(i)),t=e?e.t:BUT[r[0]](r[1])[1],ici=i===n;
    return `<div class="row etr ${i<n?'fait':ici?'ici lg':''}"><i class="nivi" style="--c:${i<n?'#5cab3f':ici?'#d8582c':'#b79a6a'}">${i+1}</i><div><b>${t}</b><small>${cadeauTxt(r[2])}</small>${ici&&e?`<span class="pb"><i style="width:${e.v/e.n*100}%"></i><em>${fmt(e.v)}/${fmt(e.n)}</em></span>`:''}</div>${i<n?'<span>Pris</span>':ici&&e&&e.ok&&SAI.on?'<button class="btn g" data-a="routep">Prendre</button>':''}</div>`}).join('')}</div><div class="foot"><button class="btn" data-a="versai">Retour à la saison</button></div>`];
 }
});
const carteDetail=(k,l,bas='',b=[['OK','g']])=>modal(`<h2>${CARTES[k][0]}</h2>${carteIco(k,120)}<div class="nvx">${[1,2,3,4,5].map(n=>`<div class="${n<=l?'on':''}"><b>${n}</b><span>${CARTES[k][3](n)}</span></div>`).join('')}</div>${bas}`,b);
let chGarde=0;
Object.assign(ACT,{
 cartes(){sfx('ui');UI.arb=null;UI.sheet='cartes';drawSheet();$('#sheet .body').scrollTop=0},
 route(){sfx('ui');UI.sheet='route';drawSheet();const e=$('#sheet .etr.ici'),b=$('#sheet .body');if(e)b.scrollTop=e.offsetTop-b.offsetTop-e.offsetHeight},
 arbt(){sfx('ui');UI.arbt=1;drawSheet()},
 arbreami(v){const r=(SAI.top||[]).find(x=>String(x.rk)===v);if(!r)return;if(r.me){ACT.cartes();return}sfx('ui');UI.arb=r;UI.sheet='cartes';drawSheet();$('#sheet .body').scrollTop=0},
 carten(v){sfx('ui');const [k,n]=v.split('.');carteDetail(k,+n)},
 carte(v){sfx('ui');const [n,i,moi]=v.split('.').map(Number),k=arbre(n,SAI.def.k)[i],d=saiD(),l=moi&&d?niveaux(clNet(d.cl),crNet(d.cr),SAI.def.k)[k]||0:0,[a,t]=avisCarte(n,i);
  const bas=`<p>Monde ${n+1}${t?`<br>Prise par ${a} joueur${a>1?'s':''} sur ${t}`:''}</p>`;
  if(moi&&SAI.on&&reprendable(n,i))carteDetail(k,l,bas,[['Reprendre cette carte','g',()=>{if(cartePrend(i,n)){sfx('win');toast(`<b>${CARTES[k][0]}</b> <span>Niveau ${cN(k)}</span>`);save();drawSheet();hud(true)}}],['Plus tard','']]);
  else carteDetail(k,l,bas)},
 cprend(v){
  if(performance.now()<chGarde)return;const i=+v,k=carteOffre()[i];if(!SAI.on||!cartePrend(i)){sfx('no');toast('Cette carte est déjà au maximum');return}
  chGarde=performance.now()+450;sfx('win');R.flash=.35;if(cN(k))toast(`<b>${CARTES[k][0]}</b> <span>Niveau ${cN(k)}</span>`);save();hud(true);
  if(!cartesDues()&&UI.carA){UI.carA=0;closeSheet()}else{drawSheet();$('#sheet .body').scrollTop=0}},
 routep(){const e=SAI.on&&routePrend();if(!e)return;sfx('win');R.flash=.35;save();drawSheet();hud(true);
  const g=e.g;if(g.carte&&reprises())modal(`<h2>Étape ${e.i+1} : cadeau !</h2>${icon('passe',120)}<p>Choisis dans ton arbre une carte que tu avais laissée, et reprends-la.</p>`,[['Voir mon arbre','g',ACT.cartes],['Plus tard','']]);
  else if(g.deco)modal(`<h2>Route terminée !</h2>${pandaPic('phenix',50)}<p>Le cadre Ailes de feu et le titre Cœur de phénix sont à toi pour toujours.</p><div class="both huge">${cadeauRoute(g)}</div>`,[['Super !','g']],600);
  else toast(`<b>Cadeau !</b> <span>${cadeauTxt(g)}</span>`)}
});

// ── Dans la saison : la carte se propose d'elle-même à la fin d'un monde, une seule fois ; le rival se met à jour ──
const RIVN={at:0,on:false};
async function rivalCherche(){
  if(!SAI.on||RIVN.on||rivFaits()>=RIV.jour)return;RIVN.on=true;RIVN.at=Date.now();const k=SAI.def.k;let r=null;
  try{if(SAI.local||NET.state==='ok')r=await saiNet('season_rival',{p_k:k,p_stage:S.max,p_h:S.rv&&S.rv.h||''})}catch(e){}
  RIVN.on=false;if(!SAI.on||SAI.def.k!==k)return;const av=S.rv&&(S.rv.h||S.rv.p);rivalVu();if(rivFaits()<RIV.jour)rivalPose(r);
  if(S.rv&&!S.rv.p&&S.rv.h!==av&&!UI.sheet&&G.mode==='stage'){const e=S.rv.st-S.max;toast(`<b data-t="${encodeURIComponent(S.rv.n)}"></b> <span>${e>1?`a ${e} étapes d'avance sur toi`:'a 1 étape d\'avance sur toi'}</span>`)}
  if(UI.sheet==='saison'&&!$('#modal').classList.contains('on'))drawSheet();
}
function rivalVu(){
  const w=rivalVoit();if(!w)return;sfx('jade');toast(w.r.p?`<b>Pousse dépassé !</b> <span>+${w.g} jades de saison</span>`:`<b>Rival dépassé !</b> <span data-t="${encodeURIComponent(w.r.n)}"></span> <span>+${w.g} jades de saison</span>`);RIVN.at=0;save();
}
function routeTick(){
  if(!SAI.on||GOD.on||BOU.on)return;rivalVu();
  if(Date.now()-RIVN.at>(S.rv?180000:4000))rivalCherche();
  if(G.mode!=='stage'||isBoss()||UI.sheet||R.banner||R.intro||G.steer||VEI.on||$('#roue')||$('#modal').classList.contains('on'))return;
  const n=carteN();if(cartesDues()&&UI.carV!==n){UI.carV=n;UI.carA=1;UI.arb=null;chGarde=performance.now()+700;openSheet('cartes');$('#sheet .body').scrollTop=0;return}
  const e=routeEtat();if(e&&e.ok&&UI.rouV!==e.i){UI.rouV=e.i;sfx('jade');toast(`<b>Route du Phénix</b> <span>Cadeau à prendre : ${cadeauTxt(e.g)}</span>`)}
}
const saisonAPrendre=()=>{if(!SAI.on)return false;const e=routeEtat();return !!(cartesDues()||reprises()||e&&e.ok)};
setInterval(()=>{if(!document.hidden)routeTick()},700);
JWHY.route='Route du Phénix';JWHY.rival='Rival dépassé';
Object.assign(EN,{'Version #,':'Version #,','Un tour de roue t\'attend dans la saison':'A wheel spin is waiting in the season','Cartes de pouvoir':'Power cards','Tu peux reprendre une carte laissée':'You can take back a card you left','Mon arbre':'My tree','Son arbre':'Their tree','La route du Phénix':'The Phoenix Road','Route du Phénix':'Phoenix Road','Étape # sur':'Step # of','Étape #':'Stage #','Bats le gardien # fois':'Beat the guardian # times','Ton rival est à l\'étape':'Your rival is at stage','Ton ami est à l\'étape':'Your friend is at stage','Encore # étapes pour passer devant':'# more stages to get ahead','Encore # étape pour passer devant':'# more stage to get ahead',
 'La règle de la semaine':'The rule of the week','Dès lundi':'From Monday','une arme ou un pouvoir plus fort pour tous':'a stronger weapon or power for everyone','# buts dans l\'ordre, un cadeau à chacun. Tout compte depuis le début de ta saison.':'# goals in order, a gift for each. Everything counts since the start of your season.','Pris':'Taken','Finis le monde':'Finish world','Finis le monde # pour choisir ta première carte':'Finish world # to choose your first card','Prochaine carte à la fin du monde':'Next card at the end of world','Fabrique une arme de palier':'Make a weapon of tier','Bats le gardien de la roue':'Beat the wheel guardian','# carte à reprendre dans ton arbre':'# card to take back in your tree','# carte à reprendre':'# card to take back','# cartes à reprendre':'# cards to take back',
 'Renais une première fois':'Rebirth for the first time','Dépasse ton rival':'Overtake your rival','Renais # fois':'Rebirth # times','Joue # jours dans la saison':'Play # days in the season','Dépasse # rivaux':'Overtake # rivals','Cadre et titre du Phénix':'Phoenix frame and title','Cadre et titre':'Frame and title','Touche dans ton arbre une carte que tu avais laissée':'Tap a card you had left in your tree',
 'Bambou double':'Double bamboo','Pointe de jade':'Jade tip','Chasseur de boss':'Boss hunter','Poche à jade':'Jade pouch','Premier coup':'First strike','Griffe dorée':'Golden claw','Gros appétit':'Big appetite','Double explosion':'Double blast','Œil de lynx':'Lynx eye','Bras de fer':'Iron arm','Ricochet':'Ricochet','Pattes rapides':'Quick paws','Main verte':'Green thumb','Orage':'Thunderstorm',
 'L\'arbre est le même pour tous cette saison':'The tree is the same for everyone this season','une carte par monde, les deux autres restent en gris. Touche une carte pour la lire.':'one card per world, the other two stay grey. Tap a card to read it.','Voir tout l\'arbre':'See the whole tree','Voir l\'arbre':'See the tree','Voir mon arbre':'See my tree','Après chaque monde, choisis # carte sur #':'After each world, choose # card out of #','Le mot Toi marque les cartes que tu as prises.':'The word You marks the cards you took.','Toi':'You','Ce joueur n\'a pas encore choisi de carte.':'This player has not chosen a card yet.','Retour à la saison':'Back to the season',
 'Dégâts de toute la brigade':'Damage of the whole brigade','Monde # fini':'World # finished','choisis ta carte (encore #)':'choose your card (# left)','choisis ta carte':'choose your card','Choisir':'Choose','Déjà au maximum':'Already at maximum','Tout est au maximum':'Everything is at maximum','Cette carte est déjà au maximum':'This card is already at maximum','Reprendre cette carte':'Take this card back',
 'Dégâts contre les boss':'Damage against bosses','Prise par # joueur sur':'Taken by # player out of','Prise par # joueurs sur':'Taken by # players out of','Chance de coup critique':'Critical hit chance','Cadence de tir':'Fire rate','Le bambou rapporte':'Bamboo gives','Patate, fusées, dragon':'Potato, rockets, dragon','# de chance d\'exploser deux fois':'# chance to explode twice','Sarbacane et lance-riz':'Blowgun and rice launcher','# de chance de rebondir sur un autre ennemi':'# chance to bounce to another enemy','Rayon de jade et arbalète':'Jade ray and crossbow','# de dégâts':'# damage','dégâts #':'damage #',
 'Un ennemi intact reçoit un premier coup':'An untouched enemy takes a first hit of','Force des coups critiques':'Critical hit power','Tous les # bambous coupés, un éclair frappe partout (force #)':'Every # bamboos cut, lightning strikes everywhere (power #)','La fringale dure # seconde de plus':'The frenzy lasts # second longer','La fringale dure # secondes de plus':'The frenzy lasts # seconds longer','Graines de renaissance':'Rebirth seeds','Chaque nouvelle étape':'Each new stage','# jades de saison':'# season jade','# cartes à choisir':'# cards to choose','# carte à choisir':'# card to choose',
 'Rival dépassé':'Rival overtaken','Pousse dépassé':'Pousse overtaken','Pousse, ton entraîneur':'Pousse, your coach','Ton rival':'Your rival','On cherche le joueur juste devant toi…':'Looking for the player just ahead of you…','Personne juste devant toi. Pousse t\'attend au monde':'Nobody just ahead of you. Pousse is waiting at world','# rivaux dépassés aujourd\'hui':'# rivals overtaken today','Un nouveau rival t\'attend demain':'A new rival awaits you tomorrow','a # étapes d\'avance sur toi':'is # stages ahead of you','a # étape d\'avance sur toi':'is # stage ahead of you',
 'Route terminée, bravo':'Road complete, well done','Route terminée':'Road complete','Ailes de feu':'Fire wings','Cœur de phénix':'Phoenix heart','Le cadre Ailes de feu et le titre Cœur de phénix sont à toi pour toujours.':'The Fire wings frame and the Phoenix heart title are yours forever.','cadeau':'gift','Cadeau à prendre':'Gift to claim','Choisis dans ton arbre une carte que tu avais laissée, et reprends-la.':'Choose a card you had left in your tree, and take it back.',
 'Semaine des explosions':'Explosion week','Lance-patate, fusées et dragon':'Potato launcher, rockets and dragon','Une nouvelle règle chaque lundi':'A new rule every Monday','Semaine de la récolte':'Harvest week','Le bambou rapporte le double':'Bamboo gives double','Semaine du jade perçant':'Piercing jade week','Semaine de la fringale':'Frenzy week','La jauge de fringale se remplit deux fois plus vite':'The frenzy gauge fills twice as fast','Semaine des petits tirs':'Small shots week','Boss':'Boss',
 'les cartes de pouvoir':'power cards','Après chaque monde de la saison, choisis # carte sur #. L\'arbre est le même pour tous':'After each world of the season, choose # card out of #. The tree is the same for everyone','regarde ce que tu as laissé, touche un joueur du classement pour voir son arbre, et donnez-vous des conseils. Les mondes déjà finis comptent.':'see what you left, tap a player in the ranking to see their tree, and give each other advice. Worlds you already finished count.','la route et ton rival':'the road and your rival',
 'La route du Phénix a # buts, avec un cadeau connu à chacun. Et chaque jour, tu peux dépasser # rivaux pour gagner du jade de saison. Tout se trouve dans la page Saison.':'The Phoenix Road has # goals, each with a known gift. And every day, you can overtake # rivals to earn season jade. It is all on the Season page.','la règle de la semaine':'the rule of the week','Dès le lundi # janvier, une arme ou un pouvoir devient plus fort pour tout le monde. La règle change chaque lundi.':'From Monday, January #, a weapon or power becomes stronger for everyone. The rule changes every Monday.',
 'Suis ton arbre de cartes':'Follow your card tree','Une carte a # niveaux et revient tous les # mondes. Choisis tes cartes selon tes armes':'A card has # levels and returns every # worlds. Choose cards that fit your weapons','Double explosion ne sert qu\'aux patates, aux fusées et au dragon.':'Double blast only helps potatoes, rockets and the dragon.','Avance plus vite dans la saison':'Progress faster in the season','Prends les cadeaux de la route du Phénix dès qu\'ils sont prêts':'Claim the Phoenix Road gifts as soon as they are ready','le jade de saison achète des armes. Une carte à reprendre te laisse corriger un choix.':'season jade buys weapons. A card to take back lets you fix a choice.'});
