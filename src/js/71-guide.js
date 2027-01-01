// Pousse, le mini panda guide. Il montre une chose à la fois, au moment où elle sert, et s'en va quand tout a été essayé.
// Il ne bloque jamais le jeu. Un joueur qui sait déjà fait le geste avant lui : Pousse ne dit alors rien.
// S.g = {on, v : ce qui a été essayé, n : rappels déjà faits, x : bulles fermées, fin, skip}
// [nom, bouton, titre, image, pourquoi y aller]
const DECOUV=[
 ['armes','#b-armes','Les armes','armes','Tes armes sont ici. Chaque arme équipée amène un panda'],
 ['arene','#b-arene','La clairière','arene','Une minute pour tout nettoyer, et du jade à la clé'],
 ['missions','#b-missions','Les missions','missions','Un cadeau par jour t\'attend dans les missions'],
 ['renfort','#b-renfort','Le renfort','renfort','Touche « Renfort » : le panda roux aide 30 secondes, toutes les 10 minutes'],
 ['skins','#b-skins','Les skins','skins','Chaque skin rend toute la bande plus forte'],
 ['cuisine','#b-skins','La cuisine','cuisine','Un plat gratuit t\'attend en cuisine'],
 ['chasse','#b-chasse','La chasse','chasse','Défends le château, autant de fois que tu veux'],
 ['mine','#b-mine','La mine','mine','La mine donne beaucoup de jade, deux fois par jour'],
 ['raid','#b-raid','Les raids','raid','Bats le dragon pour gagner des sceaux'],
 ['boost','#b-boost','Les boosts','boost','Des bonus gratuits : lance les trois ensemble'],
 ['pagode','#b-pagode','La Pagode','pagode','Grimpe la Pagode, des armes uniques t\'y attendent'],
 ['amis','#b-skins','Les copains','amis','Un petit compagnon peut te suivre et t\'aider'],
 ['coupe','#b-rang','Le classement','coupe','Regarde ta place parmi les autres joueurs'],
 ['renaissance','#b-renaissance','La renaissance','renaissance','Bloqué ? Regarde ce qu\'une renaissance t\'apporterait'],
 ['rang','#b-rang','Les amis et la guilde','rang','Ajoute un ami : son panda viendra t\'aider'],
 ['parrain','#b-rang','Maître et Disciple','rang','Invite un ami : ses progrès te rapportent du jade'],
 ['titan','#b-rang','Le Titan des Guildes','titan','Frappe le géant de pierre avec ta guilde : runes, esquives et cadeaux pour tous'],
 ['veille','#gear','La veille','veille','La veille laisse tes pandas travailler, écran presque éteint'],
 ['passe','#b-missions','Le passe','passe','Ton passe se remplit tout seul : prends tes récompenses'],
 ['reglages','#gear','Les réglages','reglages','Le son, la batterie et la sauvegarde se règlent ici']];
// Ce qu'il dit en ouvrant un panneau pour la première fois
const COURS={
 skins:'Achète un skin, même pour ne pas le porter : son bonus compte pour toute la bande.',
 cuisine:'Glisse un plat sur un plat identique : il monte d\'un niveau et rapporte plus.',
 missions:'Ce qui est prêt monte en haut. Touche « Prendre ».',
 boost:'Lance-les quand tu joues ou quand tu bloques sur un boss. C\'est gratuit !',
 amis:'Adopte un copain avec de l\'ambre. Deux identiques se fusionnent !',
 renaissance:'Tu recommences au début, mais avec des bonus pour toujours. Le meilleur moment : quand tu n\'avances plus.',
 rang:'Partage ton code à un ami. Vous pourrez vous prêter vos pandas et chasser le Titan en guilde.',
 coupe:'Ici, tu vois qui va le plus loin. Touche un nom pour voir son équipe.',
 passe:'Chaque niveau donne un cadeau. Joue normalement, il se remplit tout seul.'};
// Ce qu'il dit au début d'un combat, la première fois
const COMBAT={arena:['arene','Nettoie tout avant la fin du temps ! Garde le doigt appuyé pour diriger ta bande.'],mine:['mine','Casse les cristaux : chaque galerie finie rapporte plus de jade.'],raid:['raid','Tape vite pour lancer la fringale : ton équipe tire beaucoup plus fort !'],
 hunt:['chasse','Aucun ennemi ne doit toucher le château. Vise les plus proches !'],pagode:['pagode','Bats tous les gardiens de l\'étage avant la fin du temps.']};
const PO={k:'',pose:'',f:0,at:0,cand:'',candAt:0,hideAt:0,cours:null,combat:'',adieu:0,hush:0};
const gOn=()=>!!(S.g&&S.g.on)&&!GOD.on;
const deja=k=>{if(S.g&&S.g.v&&!S.g.v[k]){S.g.v[k]=1;save()}};
// Une partie déjà avancée ne revoit pas le guide ; une petite partie ne revoit que ce qu'elle n'a pas essayé
function guideAncien(){
  const v={};if(S.max>=12)return {on:0,fin:1,v,n:{},x:0};
  if(S.crateAt)v.armes=1;if(S.skins.length>1)v.skins=1;if(S.arena>1)v.arene=1;if(S.huntW)v.chasse=1;if(S.raid>1)v.raid=1;if(S.allyN)v.renfort=1;if(Object.keys(S.fishDisc).length)v.cuisine=1;if(S.giftN)v.missions=1;
  return {on:1,v,n:{},x:0,hi:S.max>0?1:0};
}
const decOuvert=d=>d[0]==='coupe'||d[0]==='titan'||d[0]==='parrain'?isOpen('rang'):d[0]==='veille'?S.max>=3:isOpen(d[0]);
const decReste=()=>DECOUV.filter(d=>!S.g.v[d[0]]);
const pousseImg=(z=1)=>{const b=PATE.guide_pic;return `<svg class="ppic" viewBox="${b[0]} ${b[1]} ${b[2]} ${b[3]}" style="width:calc(${b[2]*z}*var(--k));height:calc(${b[3]*z}*var(--k))" aria-hidden="true">${pateImg('guide_pic')}</svg>`};

// Ce qu'il voudrait dire maintenant, ou rien
function guideVeut(n){
  if(PO.adieu>n)return {k:'adieu',t:'Amuse-toi bien ! Si tu as besoin de moi, je suis dans les Réglages.',pose:S.g.fin?'joie':'salut'};
  if(!gOn()||$('#modal').classList.contains('on')||$('#boot')||VEI.on||R.intro||PO.hush>n)return null;
  const g=S.g;if(!g.v)Object.assign(g,{v:{},n:{},x:0});
  if(S.allyOn!==null&&S.allyOn!==undefined&&(S.allyOn||S.allyN))deja('renfort');
  if(UI.sheet){
    PO.combat='';let k=UI.sheet==='rang'&&UI.ftab===1?'coupe':UI.sheet;
    // Le choix de l'arme : dit une fois, dès que le premier coffre est ouvert, jusqu'à ce que le joueur ait ouvert le choix
    if(k==='armes'&&UI.view==='fam')S.tu.famille=1;
    if(k==='armes'&&UI.view==='inv'&&!S.fam&&!S.tu.famille&&S.crateAt>0&&!bagFull()&&$('.fam .btn'))return {k:'a_famille',t:'Choisis le type d\'arme à invoquer : touche « Changer » !',pose:'montre',sh:1};
    // La règle de la fusion, dite une fois après la première. Elle doit suivre merge() dans 30-state.js
    if(k==='armes'&&UI.view==='inv'&&!S.tu.regle&&((S.dn.merge||0)>0||Object.keys(S.disc).some(w=>wpn(w).r>0))){if(!PO.regle)PO.regle=n;if(n-PO.regle<14000)return {k:'a_regle',t:'Deux armes pareilles gardent leur type. Sinon, tu gardes celui de l\'arme glissée.',pose:'parle',sh:1};S.tu.regle=1}
    if(k==='armes'){const s=etape();return s&&/coffre|invoque|fusion/.test(s[0])?{k:'a_'+s[0],t:{coffre:'Ton coffre gratuit est prêt : touche-le !',invoque:'Le gros bouton échange 100 jade contre l\'arme de ton choix.',fusion:'Glisse une arme sur une autre du même palier : elle devient plus forte !'}[s[0]],pose:'montre',sh:1}:(deja(k),null)}
    if(PO.cours!==UI.sheet+k){PO.cours=UI.sheet+k;PO.dit=!g.v[k]&&!!COURS[k]?k:'';if(k!=='arene'&&k!=='mine'&&k!=='raid'&&k!=='chasse'&&k!=='pagode')deja(k);PO.coursAt=n}
    return PO.dit&&n-PO.coursAt<16000?{k:'c_'+PO.dit,t:COURS[PO.dit],pose:'parle',sh:1}:null;
  }
  PO.cours=null;
  if(G.mode!=='stage'){
    const c=COMBAT[G.mode];if(!c)return null;
    if(PO.combat!==G.mode){PO.combat=G.mode;PO.dit=g.v[c[0]]?'':c[1];deja(c[0]);PO.coursAt=n}
    return PO.dit&&n-PO.coursAt<8000?{k:'m_'+c[0],t:PO.dit,pose:'parle'}:null;
  }
  PO.combat='';if(UI.grp&&!PO.k)return null;
  // Les premiers pas. Après les deux premiers, il laisse 4 secondes au joueur pour trouver tout seul
  const s=etape();
  if(s){
    if(PO.cand!==s[0]){PO.cand=s[0];PO.candAt=n}
    const d=n-PO.candAt,first=s[0]==='tir'||s[0]==='force';
    if(d>(first?0:4000)){
      if(!first&&d>18000){S.tu[s[0]]=1;return null}
      return {k:'s_'+s[0],t:s[0]==='tir'&&!g.hi?'Salut, moi c\'est Pousse ! Tape l\'écran avec moi : ton panda tirera plus vite.':s[3],el:s[4],pose:s[4]?'montre':'parle',sk:first&&!g.hi};
    }
    return null;
  }
  PO.cand='';
  if(isBoss()||G.steer||S.max<2)return null;
  // Rien d'urgent : de temps en temps, il propose ce qui n'a pas encore été essayé, deux fois au plus
  if(PO.nudge){const d=DECOUV.find(x=>x[0]===PO.nudge);if(!g.v[d[0]]&&n-PO.nudgeAt<11000)return {k:'n_'+d[0],t:d[4],el:d[1],pose:'montre'};PO.nudge='';PO.calme=n}
  if(PO.calme===undefined)PO.calme=n-25000;
  if(n-Math.max(PO.calme,PO.hideAt)>55000){
    const l=decReste().filter(decOuvert),d=l.find(x=>(g.n[x[0]]||0)<2&&(x[0]!=='renaissance'||S.farm));
    if(d){g.n[d[0]]=(g.n[d[0]]||0)+1;PO.nudge=d[0];PO.nudgeAt=n}else if(S.max>=35&&l.every(x=>(g.n[x[0]]||0)>1||x[0]==='renaissance')){guideFin()}
    PO.calme=n;
  }
  if(S.max>=35&&!decReste().length)guideFin();
  return null;
}
// Jamais de conseil vers un bouton qui n'est pas encore là
const btnLa=x=>{const n=x[4]&&NEWS.find(n=>n[3]===x[4]);return !n||isOpen(n[0])};
const etape=()=>STEPS.find(x=>btnLa(x)&&!S.tu[x[0]]&&!x[2]()&&x[1]());
function guideFin(){
  const g=S.g;g.on=0;g.fin=1;const prime=!g.prime;g.prime=1;if(prime){S.jade+=200;noteJade('cadeau')}save();sfx('win');
  modal(`<h2>Tu sais tout !</h2>${pousseImg(1.3)}<p>Tu as tout essayé, le jeu est à toi. Merci de m'avoir suivi !</p>${prime?`<div class="big">${icon('jade')}+200</div>`:''}`,[['Merci Pousse !','g',()=>{sfx('jade');PO.adieu=performance.now()+4500}]]);
}
function guideStop(){S.g.on=0;S.g.skip=1;save();sfx('ui');PO.nudge='';PO.adieu=performance.now()+4500}
// Fermer une bulle : elle ne revient pas. À la troisième, il propose de partir
function guideFerme(){
  const k=PO.k,g=S.g,n=performance.now();sfx('ui');
  if(k==='adieu'){PO.adieu=0;return}
  if(k.startsWith('s_')){const s=k.slice(2);if(s!=='tir'&&s!=='force')S.tu[s]=1;else g.hi=1;PO.hush=n+(s==='tir'||s==='force'?20000:1500)}else if(k.startsWith('a_'))S.tu[k.slice(2)]=1;else{PO.dit='';if(PO.nudge){g.n[PO.nudge]=2;PO.nudge='';PO.calme=n}}
  if((g.x=(g.x||0)+1)===3)modal(`<h2>Tu te débrouilles bien !</h2>${pousseImg(1.1)}<p>Tu veux continuer sans moi ?</p>`,[['Oui, je connais','g',guideStop],['Reste encore','']]);
  save();
}
function guidePose(p){if(PO.pose===p)return;PO.pose=p;PO.f=0;const b=PATE['guide_'+p+'_p'],e=$('#pousse .pp i');if(!b)return;e.style.cssText=`width:calc(${b[2]}*var(--p));height:calc(${b[3]}*var(--p));left:calc(${b[0]}*var(--p));bottom:calc(${-(b[1]+b[3])}*var(--p));background-image:url(${pateUrl('guide_'+p+'_p')});background-size:400% 300%`;guideImage()}
function guideImage(){const e=$('#pousse .pp i'),f=PO.f%12;e.style.backgroundPosition=`${(f%4)*100/3}% ${(f>>2)*50}%`}
let poT=0;
function guideAnime(){const n=performance.now();if(!PO.la)return;if(n-poT>(PO.pose==='marche'?62:95)){poT=n;PO.f++;guideImage()}requestAnimationFrame(guideAnime)}
// Appelé avec l'affichage. Rend vrai s'il s'occupe des conseils
function guide(){
  const n=performance.now(),el=$('#pousse'),m=guideVeut(n),fl=$('#fleche');
  if(!el.firstChild){if(!m)return gOn();
    el.innerHTML='<div class="bul"><p></p><div></div><button class="px" aria-label="Fermer"></button></div><button class="pp" aria-label="Pousse"><b></b><i></i></button>';
    on(el.querySelector('.px'),e=>{e.stopPropagation();guideFerme()});on(el.querySelector('.pp'),()=>{if(S.g.on&&!UI.sheet&&G.mode==='stage')openSheet('guide')});
    for(const p of ['marche','parle','montre','salut'])new Image().src=pateUrl('guide_'+p+'_p')}
  if(m){
    if(PO.k!==m.k+LANG){
      const neuf=!PO.la;PO.k=m.k+LANG;PO.at=n;PO.la=true;clearTimeout(PO.t);
      el.className='on'+(m.sh?' feuille':'');el.style.bottom=m.sh?$('#sheet').offsetHeight-5*parseFloat(getComputedStyle(el).getPropertyValue('--k')||1)+'px':'';
      el.querySelector('p').textContent=tr(m.t);
      const z=el.querySelector('.bul div');z.innerHTML=m.sk?trHTML('<button class="btn">Je connais déjà</button>'):'';if(m.sk)on(z.firstChild,()=>{S.g.hi=1;guideStop()});
      if(neuf){guidePose('marche');el.classList.add('entre');el.offsetWidth;el.classList.remove('entre');PO.arr=n+620;PO.t=setTimeout(()=>{el.classList.add('la');guidePose(PO.veut)},620);poT=n;requestAnimationFrame(guideAnime);sfx('ui')}
      else{const go=()=>{el.classList.add('la');guidePose(PO.veut)};PO.t=setTimeout(go,Math.max(0,PO.arr-n))}
      PO.veut=m.pose;
    }
  }else if(PO.la&&PO.k){
    PO.k='';PO.hideAt=n;PO.arr=n+620;el.classList.remove('la');guidePose('marche');el.classList.add('sort');clearTimeout(PO.t);PO.t=setTimeout(()=>{PO.la=false;PO.pose='';el.className=''},700);
  }
  // Un menu, une fenêtre ou un panneau s'ouvre : il se tait aussitôt. Dans un panneau, sa bulle suit le bord, et reste cachée si la place manque
  if(m&&m.sh)el.style.bottom=$('#sheet').offsetHeight-5*parseFloat(getComputedStyle(el).getPropertyValue('--k')||1)+'px';
  const gene=!!UI.grp||$('#modal').classList.contains('on')||!!UI.sheet&&!(m&&m.sh)||!UI.sheet&&el.classList.contains('feuille');cls(el,'cache',gene||!!(m&&m.sh)&&el.offsetTop+el.querySelector('.bul').offsetTop<(m.k.startsWith('a_')?0:$('#top').offsetTop+$('#top').offsetHeight-6));
  // Le bouton utile : il brille, et une flèche l'indique. S'il est rangé dans un groupe fermé, c'est le groupe qu'on montre
  let c=m&&m.el?$(m.el==='#b-boost'&&!$('#b-boost').offsetWidth?'#b-boostm':m.el):null;if(c&&!m.sh){const g=c.closest('.grp');if(g&&UI.grp!==g.id.slice(2))c=$('#b-'+g.id.slice(2))}
  if(m&&m.sh&&m.k==='a_coffre')c=$('#free');if(m&&m.sh&&m.k==='a_invoque')c=$('.big1');if(m&&m.sh&&m.k==='a_famille')c=$('.fam .btn');
  if(c&&c.offsetWidth&&PO.la){
    c.classList.add('hl');const a=$('#app').getBoundingClientRect(),r=c.getBoundingClientRect(),x=r.left+r.width/2-a.left;
    fl.style.left=x+'px';const h=r.top-a.top<90;fl.style.top=(h?r.bottom:r.top)-a.top+'px';fl.className=h?'on bas':'on';
    if(PO.veut==='montre')cls(el,'gauche',x<a.width/2-20);
  }else fl.className='';
  return gOn()||!!(S.g&&S.g.skip)||!!m;
}
SHEETS.guide=()=>{const l=DECOUV,f=l.filter(d=>S.g.v[d[0]]).length;return ['Le carnet de Pousse',`<div class="body"><div class="row carn">${pousseImg(.8)}<div><b>${f} sur ${l.length} découvertes</b><span class="pb2"><i style="width:${f/l.length*100}%"></i></span><span>Essaie tout, et je te laisse le jeu avec un cadeau : 200 jade.</span></div></div>
 ${l.map(d=>{const v=S.g.v[d[0]],o=decOuvert(d),nx=NEWS.find(n=>n[0]===(d[0]==='coupe'||d[0]==='titan'||d[0]==='parrain'?'rang':d[0]));return `<div class="row ${v?'done':''}">${icon(d[3])}<div><b>${d[2]}</b>${v||o?d[4]:nx&&S.max>=nx[1]?'S\'ouvre bientôt':nx?quand(nx):`S'ouvre à l'étape ${stageName(3)}`}</div>${v?'<span>✓</span>':o?`<button class="btn g" data-a="gova" data-v="${d[0]}">Y aller</button>`:''}</div>`}).join('')}
 <button class="btn" data-a="gstop">Je me débrouille sans toi</button></div>`]};
Object.assign(ACT,{
 gova(k){sfx('ui');closeSheet();const d=DECOUV.find(x=>x[0]===k),e=$(d[1]);if(k==='coupe'){openCup();return}if(k==='parrain'){openSheet('rang');ACT.parrain();return}if(k==='titan'){UI.ftab=2;openSheet('rang');return}if(k==='renfort'||k==='veille'){PO.nudge=k;PO.nudgeAt=performance.now();return}if(e)openSheet(k)},
 gstop(){closeSheet();guideStop()},
 grappel(){sfx('ui');S.g={...S.g,on:1,skip:0,fin:0,hi:1,v:{},n:{},x:0};PO.adieu=0;PO.calme=performance.now()-50000;save();closeSheet()}});
Object.assign(EN,{'Deux armes pareilles gardent leur type. Sinon, tu gardes celui de l\'arme glissée.':'Two matching weapons keep their type. Otherwise you keep the dragged one\'s type.','Glisse une arme sur une autre du même palier : elle devient plus forte !':'Drag a weapon onto another of the same tier: it gets stronger!','S\'ouvre bientôt':'Opens soon','Choisis le type d\'arme à invoquer : touche « Changer » !':'Pick the type of weapon to summon: tap “Change”!','Le gros bouton échange # jade contre l\'arme de ton choix.':'The big button trades # jade for the weapon of your choice.','Échange ton jade contre l\'arme de ton choix':'Trade your jade for the weapon of your choice','Le Titan des Guildes':'The Guild Titan','Frappe le géant de pierre avec ta guilde : runes, esquives et cadeaux pour tous':'Strike the stone giant with your guild: runes, dodges and gifts for all','Active le panda roux':'Switch on the red panda','il aide # secondes, toutes les # minutes':'he helps for # seconds, every # minutes',
 'Tes armes sont ici. Chaque arme équipée amène un panda':'Your weapons are here. Each equipped weapon brings a panda','Une minute pour tout nettoyer, et du jade à la clé':'One minute to clear everything, with jade to win','Un cadeau par jour t\'attend dans les missions':'A daily gift is waiting in the missions','Touche « Renfort » : le panda roux aide # secondes, toutes les # minutes':'Tap "Backup": the red panda helps for # seconds, every # minutes','Chaque skin rend toute la bande plus forte':'Every skin makes the whole crew stronger','Un plat gratuit t\'attend en cuisine':'A free dish is waiting in the kitchen','Défends le château, autant de fois que tu veux':'Defend the castle, as many times as you like','La mine donne beaucoup de jade, deux fois par jour':'The mine gives lots of jade, twice a day','Bats le dragon pour gagner des sceaux':'Beat the dragon to earn seals','Des bonus gratuits : lance les trois ensemble':'Free bonuses: start all three together','Grimpe la Pagode, des armes uniques t\'y attendent':'Climb the Pagoda, unique weapons await','Un petit compagnon peut te suivre et t\'aider':'A little companion can follow and help you','Le classement':'The leaderboard','Regarde ta place parmi les autres joueurs':'See where you stand among other players','Bloqué ? Regarde ce qu\'une renaissance t\'apporterait':'Stuck? See what a rebirth would give you','Ajoute un ami : son panda viendra t\'aider':'Add a friend: their panda will come and help','La veille':'Sleep mode','La veille laisse tes pandas travailler, écran presque éteint':'Sleep mode keeps your pandas working with the screen almost off','Ton passe se remplit tout seul : prends tes récompenses':'Your pass fills up on its own: grab your rewards','Les réglages':'Settings','Le son, la batterie et la sauvegarde se règlent ici':'Sound, battery and saving are set here','Les armes':'Weapons','Le renfort':'Backup',
 [COURS.skins]:'Buy a skin even if you won\'t wear it: its bonus counts for the whole crew.',[COURS.cuisine]:'Drag a dish onto an identical one: it levels up and gives more.',[COURS.missions]:'Whatever is ready moves to the top. Tap "Claim".',[COURS.boost]:'Start them when you play or when a boss blocks you. They\'re free!',[COURS.amis]:'Adopt a buddy with amber. Two identical ones merge!',[COURS.renaissance]:'You start over, but with bonuses that last forever. Best time: when you can\'t go further.',[COURS.rang]:'Share your code with a friend. You can lend each other pandas and hunt the Titan in a guild.',[COURS.coupe]:'See who goes furthest here. Tap a name to see their team.',[COURS.passe]:'Each level gives a gift. Just play, it fills up on its own.',
 [COMBAT.arena[1]]:'Clear everything before time runs out! Hold your finger down to lead your crew.',[COMBAT.mine[1]]:'Break the crystals: each finished gallery gives more jade.',[COMBAT.raid[1]]:'Tap fast to trigger the frenzy: your team hits much harder!',[COMBAT.hunt[1]]:'No enemy may touch the castle. Aim for the closest ones!',[COMBAT.pagode[1]]:'Beat every guardian on the floor before time runs out.',
 'Salut, moi c\'est Pousse ! Tape l\'écran avec moi : ton panda tirera plus vite.':'Hi, I\'m Sprout! Tap the screen with me: your panda will shoot faster.','Ton coffre gratuit est prêt : touche-le !':'Your free chest is ready: tap it!','Le gros bouton échange # jade contre une arme. Touche « Changer » pour choisir laquelle.':'The big button trades # jade for a weapon. Tap “Change” to choose which one.','Glisse une arme sur une autre du même palier : elles n\'en font plus qu\'une, plus forte.':'Drag a weapon onto another of the same tier: they become one stronger weapon.','Amuse-toi bien ! Si tu as besoin de moi, je suis dans les Réglages.':'Have fun! If you need me, I\'m in Settings.','Je connais déjà':'I know this already','Tu sais tout !':'You know it all!','Tu as tout essayé, le jeu est à toi. Merci de m\'avoir suivi !':'You\'ve tried everything, the game is yours. Thanks for following me!','Merci Pousse !':'Thanks Sprout!','Tu te débrouilles bien !':'You\'re doing great!','Tu veux continuer sans moi ?':'Want to carry on without me?','Oui, je connais':'Yes, I\'ve got it','Reste encore':'Stay a bit','Le carnet de Pousse':'Sprout\'s notebook','# sur # découvertes':'# of # discoveries','Essaie tout, et je te laisse le jeu avec un cadeau : # jade.':'Try everything and I\'ll leave you the game with a gift: # jade.','S\'ouvre à l\'étape #':'Opens at stage #','Y aller':'Go','Je me débrouille sans toi':'I\'m fine without you','Pousse':'Sprout','Le guide Pousse':'Sprout the guide','Revoir ses explications':'See his tips again','Rappeler':'Call back','Raté ? Améliore tes pandas, puis touche « Défier le boss »':'Failed? Upgrade your pandas, then tap "Challenge the boss"','« Auto » achète les améliorations à ta place':'"Auto" buys upgrades for you'});
