// Écran des décorations et ouverture des coffres
// ── Cabine d'essai ── Le panda du joueur, avec la décoration choisie, en vrai : mêmes dessins que dans le jeu, sur un petit canvas ordinaire
const ESS={};let essT=0;
const cabine=k=>`<div class="cab">${k==='cadre'||k==='titre'?carteMoi(S.decoOn.cadre,S.decoOn.titre):`<canvas data-essai="${k}"></canvas>`}<p>${S.decoOn[k]?`<b>${decoOn(k).n}</b>`:'<b>Touche une décoration pour l\'essayer</b>'}${DKIND[k][1]}.</p></div>`;
const carteMoi=(f,t)=>`<div class="cabm"><span class="pav ${f?'fr f-'+f:''}">${pandaPic(wearOf(0),92)}</span><span class="cabn"><b>${icon('rang')}</b>${t&&DEC[t]?titreHtml(DEC[t]):'<i>Ton titre</i>'}</span></div>`;
const revDeco=d=>`<div class="cab gr" style="border-color:${RARE[d.r][2]}">${d.k==='cadre'?carteMoi(d.id,S.decoOn.titre):d.k==='titre'?carteMoi(S.decoOn.cadre,d.id):`<canvas data-essai="${d.k}" data-v="${d.id}"></canvas>`}<em style="background:${RARE[d.r][2]}">${RARE[d.r][0]}</em></div>`;
// Un panda dans la cabine : articulé, ou son image fixe tant que ses pièces n'arrivent pas
function essPanda(k,o,x,y,z){if(MAR[k]&&marPlanche(k)){marDessine(k,o,x,y,z);return}const s=pate('p_'+k);if(s)draw(s,x,y,z*(o.yaw<0?-1:1),z)}
function essScene(E,k,id,T,dt,W,H){
  const sk=i=>wearOf(i)||'classique',a=k==='aura'?id:k==='decor'?'':S.decoOn.aura,X=W/2,Y=H-34,o=marRepos();
  const seul=(x,y,o,i=0,z=1)=>{if(a)auraDraw(a,x,y,0,T,i);essPanda(sk(i),o,x,y,z);if(a)auraDraw(a,x,y,1,T,i)};
  if(k==='decor'){const z=Math.min(W/400,H/330);cx.save();cx.translate(X,H-20*z);cx.scale(z,z);const c=pate('castle');if(c)draw(c,0,0);const d=id&&pate('dc_'+id);if(d){draw(d,0,0);decorVie(id,0,0,T)}cx.restore();return}
  if(k==='danse'){
    // Trois pandas de la bande : les danses se répondent
    const D=DANSES[id],n=Math.min(3,Math.max(1,slots?slots():3)),P=n<2?[0]:n<3?[-58,58]:[0,-104,104];
    for(const i of [2,1,0]){if(i>=n)continue;let q=marRepos();if(D){const b=T*D.bpm/60-i*(D.dec===undefined?.08:D.dec);if(marPlanche(sk(i),1))q=dansePose(id,Math.max(0,b))}essPanda(sk(i),q,X+P[i],Y-(i?10:0),n>2?.86:1)}return}
  o.yaw=MYAW;const r=Math.sin(T*2.6);
  if(k==='trace'){
    E.u+=235*dt;E.ph=(E.ph+dt*3.3)%1;const x=W*.66,ou=m=>[x+(m.u-E.u)*.9,Y+m.v];
    if(id)traceSeme(E.L,id,E.p,E.u,0);for(let i=0;i<5;i++){const q=((i*110-E.u*.9)%550+550)%550-60;cx.fillStyle='rgba(60,84,30,.2)';cx.beginPath();cx.ellipse(q,Y+(i%2?16:-22),30,6,0,0,7);cx.fill()}
    traceDraw(E.L,dt,ou);marMarche(o,E.ph,1,1,0,.3);seul(x,Y,o);return}
  o.sq*=1+.012*r;o.hz+=.012*Math.sin(T*2.6-.7);
  if(k==='boum'){
    // Un bambou pousse, puis éclate
    const c=T%2.5,x=W*.7,b=pate(essBambou());o.hL=[.55,-.95,1.0];o.hR=[-.55,-.95,1.0];seul(W*.24,Y,o);
    if(b&&c<1.1)draw(b,x,Y,.8*saut(c*2.4)*(c>1?1.08:1),.8*saut(c*2.4)*(c>1?.9:1));
    if(c>=1.1&&!E.b&&id){E.b=1;boumLance(id,x,Y,q=>E.P.push({t:0,vx:0,vy:0,g:0,r:0,vr:0,life:.5,...q}),0)}if(c<1.1)E.b=0;
    for(const p of E.P){p.t+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;if(p.fl!==undefined&&p.y>p.fl&&p.vy>0){p.y=p.fl;p.vy*=-.38;p.vx*=.5;p.vr*=.4}if(p.t<p.life)drawBit(p,p.t/p.life)}E.P=E.P.filter(p=>p.t<p.life);return}
  o.yaw=.35+.3*Math.sin(T*.5);seul(X,Y,o);
}
const essBambou=()=>'tree0_1';
// Les cartes : une image arrêtée au plus beau moment
function vignette(c,d){
  const W=150,H=d.k==='danse'?150:190;essToile(c,W,H,()=>{
    const o=marRepos(),k=wearOf(0)||'classique',Y=H-16;
    if(d.k==='aura'){cx.translate(W/2,Y);cx.scale(.82,.82);o.yaw=.4;auraDraw(d.id,0,0,0,9.06,0);essPanda(k,o,0,0,1);auraDraw(d.id,0,0,1,9.06,0)}
    else if(d.k==='trace'){const L=[],p={i:0};cx.translate(W-38,Y-22);cx.scale(.82,.82);let u=0;for(let i=0;i<70;i++){u+=3.4;traceSeme(L,d.id,p,u,0);for(const m of L)m.t+=1/60}for(const m of L)m.t-=0;traceDraw(L,0,m=>[(m.u-u)*.9+8,m.v]);o.yaw=MYAW;marMarche(o,.15,1,1,0,.4);essPanda(k,o,6,0,.8)}
    else if(d.k==='boum'){const P=[],r=Math.random;let g=11;Math.random=()=>(g=g*16807%2147483647)/2147483647;try{boumLance(d.id,0,0,q=>P.push({t:0,vx:0,vy:0,g:0,r:0,vr:0,life:.5,...q}),0)}finally{Math.random=r}cx.translate(W/2,Y+16);cx.scale(.98,.98);for(let i=0;i<(d.id==='papillons'?24:12);i++)for(const p of P){p.t+=1/60;p.vy+=p.g/60;p.x+=p.vx/60;p.y+=p.vy/60}for(const p of P)drawBit(p,p.t/p.life)}
    else{const b={bond:7,balance:1.7,ola:1.1,toupie:3,kata:5.8,vapeur:.9,salto:1.75,ronde:1.5}[d.id];cx.translate(W/2,Y-4);cx.scale(.86,.86);essPanda(k,marPlanche(k,1)?dansePose(d.id,b):o,0,d.id==='salto'?18:0,d.id==='salto'?.8:1)}
  });
}
function essToile(c,W,H,f){const q=Math.min(2.5,window.devicePixelRatio||1),w=Math.round(c.clientWidth*q),h=Math.round(c.clientHeight*q);if(!w||!h)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d'),z=Math.min(w/W,h/H);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(z,0,0,z,(w-W*z)/2,h-H*z);surToile(g,f)}
// Une seule boucle pour toutes ces toiles, 30 images par seconde ; elle s'arrête quand la fenêtre se ferme
function essTour(now){
  const A=document.querySelectorAll('[data-essai]'),V=document.querySelectorAll('[data-vig]');
  if(!A.length&&!V.length||!$('#sheet').classList.contains('on')&&!$('#modal').classList.contains('on')){essT=0;for(const k in UIM)delete UIM[k];for(const k in ESS)delete ESS[k];return}
  requestAnimationFrame(essTour);if(document.hidden||now-essT<30)return;const dt=Math.min(.05,(now-essT)/1000);essT=now;const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
  // La fenêtre du dessus d'abord : derrière elle, rien ne bouge
  const haut=$('#modal').classList.contains('on')&&$('#modal').querySelector('[data-essai]');
  for(const c of A){if(haut&&c!==haut)continue;const k=c.dataset.essai,id=c.dataset.v||S.decoOn[k]||'',n=k+id+(c===haut?'h':'');const E=ESS[n]=ESS[n]||{T:k==='danse'?0:3,u:0,ph:0,L:[],P:[],p:{i:0}};if(!calme||E.T<5)E.T+=dt;
    const H=250,W=c.clientHeight?H*c.clientWidth/c.clientHeight:400;try{essToile(c,W,H,()=>essScene(E,k,id,E.T,dt,W,H))}catch(e){faute(e)}}
  if(V.length){const k=wearOf(0)||'classique';let pret=false;surToile(cx,()=>{pret=!!eclats()&&(!MAR[k]||!!marPlanche(k));if(UI.dk==='danse'&&MAR[k])pret=pret&&!!marPlanche(k,1)});if(pret)for(const c of V){const d=DEC[c.dataset.vig],n=d.id+k+c.clientWidth;if(c._v===n||!c.clientWidth)continue;c._v=n;try{vignette(c,d)}catch(e){faute(e)}}}
}
const essVit=()=>{if(!essT){essT=1;requestAnimationFrame(essTour)}};
const decoPic=d=>{
  if(d.k==='decor')return `<svg viewBox="-175 -290 350 330" class="dv">${pateImg('castle')+pateImg('dc_'+d.id)}</svg>`;
  if(d.k==='cadre')return `<div class="fr f-${d.id}">${pandaPic(S.wear[0],74)}</div>`;
  if(d.k==='titre')return `<div class="ti">${titreHtml(d)}</div>`;
  return `<canvas class="dv" data-vig="${d.id}"></canvas>`;
};
const decoCard=(d,own=S.deco.includes(d.id))=>`<div class="card dc ${own?'':'off'} ${S.decoOn[d.k]===d.id?'sel':''}" data-a="deco" data-v="${d.id}" role="button" style="background:linear-gradient(#fff,${RARE[d.r][1]});border-color:${RARE[d.r][2]}">${decoPic(d)}${d.k==='titre'?'':`<span>${d.n}</span>`}<em style="background:${RARE[d.r][2]}">${own||!S.shard?RARE[d.r][0]:`${shardI}${RARE[d.r][5]}`}</em></div>`;
const shardI='<svg viewBox="-16 -16 32 32" class="shd" aria-hidden="true"><path d="M-3 -14L9 -5L5 12L-8 9L-11 -4Z" fill="#8fe8ff" stroke="#1d5a78" stroke-width="2.500" stroke-linejoin="round"/><path d="M-3 -14L-1 0L5 12M-1 0L-11 -4" fill="none" stroke="#e6fbff" stroke-width="1.800"/></svg>';
Object.assign(SHEETS,{deco(){
  const k=UI.dk||'aura',l=[...DECOS.filter(d=>S.deco.includes(d.id)),...DECO].filter(d=>d.k===k);
  return ['Décorations',`<div class="body deco"><div class="row boxr">${icon('coffre',64)}<div><b>${S.box?`Coffres à ouvrir : ${S.box}`:'Aucun coffre à ouvrir'}</b>${S.box?'Gratuit : une décoration dans chacun':'Tu en gagnes en jouant'}</div><button class="btn ${S.box?'g':'no'}" data-a="box">Ouvrir</button></div>
  <div class="chips">${Object.keys(DKIND).map(x=>`<button class="chip ${x===k?'on':''}" data-a="dkind" data-v="${x}">${DKIND[x][0]}</button>`).join('')}</div>
  ${cabine(k)}<div class="grid">${l.map(d=>decoCard(d)).join('')}</div>
  ${S.shard?`<div class="row"><span class="price">${shardI}${S.shard}</span><div><b>Tes éclats</b>Une décoration reçue en double en donne. Ils servent à choisir celle que tu veux</div></div>`:''}
  <h3>Gagner des coffres</h3><div class="stat">Les 5 missions du jour<br>Toutes les 5 clairières et tous les 5 dragons<br>Tous les 20 étages de la Pagode<br>Chaque chef vaincu au château<br>Chaque chasse au Titan gagnée</div>
  <p>Un coffre contient une décoration au hasard : ${RARE.map(r=>`${r[0]} ${r[3]}\u00a0%`).join(', ')}. Un doublon devient des éclats, pour choisir celle que tu veux. Les coffres ne se vendent pas : ils se gagnent en jouant.</p></div>`]}});
Object.assign(ACT,{
 decos(){UI.sheet='deco';sfx('ui');drawSheet()},
 dkind(k){UI.dk=k;sfx('ui');drawSheet()},
 deco(id){
  const d=DEC[id];if(S.deco.includes(id)){wearDeco(id);sfx('buy');save();autoPush();drawSheet();return}
  const c=RARE[d.r][5];sfx('ui');modal(`<h2>${d.n}</h2>${revDeco(d)}<p>${S.shard>=c?'Tu peux la prendre avec tes éclats.':`Il te manque ${c-S.shard} éclats. Elle peut aussi sortir d'un coffre.`}</p>`,[...(S.shard>=c?[[`Prendre ${shardI}${c}`,'g',()=>{if(buyDeco(id)){sfx('win');save();drawSheet()}}]]:[]),['Fermer','']])},
 box(){
  const x=openBox();if(!x){sfx('no');toast('Pas de coffre : gagne-les en jouant');return}
  sfx('chest');save();UI.dk=x.d.k;drawSheet();
  modal(`<h2>${x.dup?'Doublon !':'Nouvelle décoration !'}</h2>${revDeco(x.d)}<p>${x.dup?'Tu l\'as déjà : elle devient des éclats.':DKIND[x.d.k][1]+'.'}</p>${x.dup?`<div class="big">${shardI}+${x.shard}</div>`:''}`,[...(S.box?[[`Encore · ${S.box}`,'g',()=>ACT.box()]]:[]),['Super !',S.box?'':'g']])}
});
Object.assign(EN,{'Coffres à ouvrir':'Chests to open','Aucun coffre à ouvrir':'No chest to open','Gratuit : une décoration dans chacun':'Free: one decoration in each','Tu en gagnes en jouant':'You earn them by playing','Tes éclats':'Your shards','Une décoration reçue en double en donne. Ils servent à choisir celle que tu veux':'You get some when a decoration is a duplicate. Use them to pick the one you want',
 'Décorations':'Decorations','Commun':'Common','Rare':'Rare','Épique':'Epic','Auras':'Auras','Elle entoure tes pandas':'Surrounds your pandas','Traînées':'Trails','Elle suit tes pandas quand ils courent':'Follows your pandas when they run','Explosions':'Bursts','Quand un bambou tombe':'When a bamboo falls','Château':'Castle','Autour du château, pendant la chasse':'Around the castle, during the hunt','Danses':'Dances','Après un boss ou une victoire':'After a boss or a win','Cadres':'Frames','Autour de ton leader, chez tes amis':'Around your leader, shown to friends','Titres':'Titles','Sous ton nom, chez tes amis':'Under your name, shown to friends',
 'Pluie de feuilles':'Leaf rain','Bulles de savon':'Soap bubbles','Fleurs de cerisier':'Cherry blossom','Braises':'Embers','Orage':'Storm','Constellation':'Constellation','Sentier vert':'Green path','Musique':'Music','Petits cœurs':'Little hearts','Flammes':'Flames','Givre':'Frost','Arc-en-ciel':'Rainbow','Bonbons':'Candy','Bouquet':'Bouquet','Coup de cœur':'Love burst','Trésor':'Treasure','Papillons':'Butterflies','Galaxie':'Galaxy','Lanternes':'Lanterns','Fanions':'Bunting','Cerisiers':'Cherry trees','Pandas de pierre':'Stone pandas','Lucioles et lune':'Fireflies and moon',
 'Touche une décoration pour l\'essayer':'Tap a decoration to try it','Ton titre':'Your title','Le tambour':'The drum','Le bambou qui pousse':'The growing bamboo','La vague':'The wave','Le coup de wok':'The wok toss','Le kata du bambou':'The bamboo kata','Le robot à vapeur':'The steam robot','Le salto du dragon':'The dragon flip','La ronde de la Brigade':'The Brigade round','Bambou':'Bamboo','Corail':'Coral','Glace':'Ice','Or':'Gold','Nébuleuse':'Nebula','Ventre sur pattes':'Belly on legs','Lève-tôt':'Early bird','Terreur des bambous':'Bamboo terror','Gardien du château':'Castle keeper','Fin stratège':'Sharp strategist','Ami des dragons':'Dragon friend','Empereur de la forêt':'Forest emperor','Légende vivante':'Living legend',
 'Coffres':'Chests','Ouvrir':'Open','Gagner des coffres':'Earn chests','Les # missions du jour':'The # daily missions','Toutes les # clairières et tous les # dragons':'Every # clearings and every # dragons','Tous les # étages de la Pagode':'Every # Pagoda floors','Chaque chef vaincu au château':'Every chief beaten at the castle','Chaque chasse au Titan gagnée':'Every Titan hunt won',
 'Un coffre contient une décoration au hasard : Commun #, Rare #, Épique #. Un doublon devient des éclats, pour choisir celle que tu veux. Les coffres ne se vendent pas : ils se gagnent en jouant.':'A chest holds one random decoration: Common #, Rare #, Epic #. A duplicate turns into shards, to pick the one you want. Chests are never sold: you earn them by playing.',
 'Tu peux la prendre avec tes éclats.':'You can get it with your shards.','Il te manque # éclats. Elle peut aussi sortir d\'un coffre.':'You need # more shards. It can also come from a chest.','Prendre':'Get','Pas de coffre : gagne-les en jouant':'No chest: earn them by playing','Doublon !':'Duplicate!','Nouvelle décoration !':'New decoration!','Tu l\'as déjà : elle devient des éclats.':'You already have it: it turns into shards.','Encore':'Another','Super !':'Great!','Coffre gagné !':'Chest earned!','Voir les décorations':'See decorations'
});
for(const k in DKIND)EN[DKIND[k][1]+'.']=EN[DKIND[k][1]]+'.',EN[DKIND[k][1]+'. Aucun bonus.']=EN[DKIND[k][1]]+'. No bonus.';
