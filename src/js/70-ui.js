// Interface : barre du haut, améliorations, panneaux et fenêtres
const $=s=>document.querySelector(s);
const on=(el,f)=>el.addEventListener('click',e=>{audioOn();f(e)});
const UI={mode:1,sheet:null,tier:1,slot:0,sel:null,wearFor:-1,view:'inv'};
const UPN={p:['Puissance','puissance'],v:['Vitesse','vitesse'],r:['Récolte','recolte']};
const cur=(k,n)=>`<span class="price">${icon({jade:'jade',seal:'sceau',gold:'bambou',seeds:'graine',amber:'ambre'}[k])}${fmt(n)}</span>`;
const pandaPic=(k,w=90)=>pandaIcon(k,100).replace(/width="\d+" height="[\d.]+"/,`style="width:${w}%;height:auto"`);
const weaponPic=(k,w=88)=>weaponIcon(k,100).replace(/style="[^"]*" width="\d+" height="[\d.]+"/,`style="width:${w}%;height:auto;overflow:visible"`);
const wname=k=>{const w=wpn(k);return WTYPES[w.t].n+' · '+RAR[w.r][0]};

function buildHud(){
  const sq=(k,n)=>`<button class="sq" id="b-${k}" data-p="${k}">${icon(k)}<span class="o">${n}</span></button>`;
  $('#hud').innerHTML=trHTML(`<div id="prog"><i></i><b class="o"></b></div>
  <div id="top"><button id="gear" aria-label="Réglages">${icon('reglages')}</button>
   <div id="stage"><div id="dots"></div><div class="o" id="sname"></div><button class="btn r" id="bossbtn">${icon('boss')}Défier le boss</button></div>
   <div><div class="pill" id="pg">${icon('bambou')}<span></span></div><div class="pill" id="pj">${icon('jade')}<span></span></div><div class="pill" id="ps">${icon('sceau')}<span></span></div></div></div>
  <button class="sq" id="b-missions" data-p="missions">${icon('missions')}<span class="o">Missions</span></button><button class="sq" id="b-boost" data-p="boost">${icon('boost')}<span class="o">Boosts</span></button><div class="side l">${sq('armes','Armes')}${sq('skins','Skins')}${sq('cuisine','Cuisine')}${sq('amis','Copains')}</div>
  <div class="side r">${sq('arene','Jouer')}${sq('raid','Raid')}${sq('chasse','Chasse')}${sq('renaissance','Renaître')}</div>
  <div id="fz"><i></i><b class="o"></b></div><button class="btn no" id="auto">Auto</button><button class="btn" id="mode">×1</button>
  <div id="ups">${Object.keys(UPN).map(k=>`<button class="up" data-k="${k}">${icon(UPN[k][1])}<small class="o"></small><b class="o"></b><u>${icon('bambou')}<span></span></u></button>`).join('')}</div>`);
  on($('#gear'),()=>openSheet('reglages'));
  on($('#bossbtn'),()=>{sfx('ui');challengeBoss()});
  document.querySelectorAll('.sq').forEach(b=>on(b,()=>openSheet(b.dataset.p)));
  on($('#mode'),()=>{UI.mode=UI.mode===1?10:UI.mode===10?'max':1;sfx('ui');hud(true)});
  on($('#auto'),()=>{S.autoUp=!S.autoUp;sfx('ui');toast(S.autoUp?'Améliorations automatiques':'Améliorations à la main');hud(true)});
  // Appui long : achète en continu
  document.querySelectorAll('.up').forEach(b=>{
    let h=null,n=0;const k=b.dataset.k,stop=()=>{clearTimeout(h);h=null};
    const go=()=>{if(buyUp(k,UI.mode)){sfx('buy');b.animate([{transform:'scale(1.07)'},{transform:'scale(1)'}],120);if(S.tuto<2)S.tuto=2;hud(true);h=setTimeout(go,n++?85:380)}else{if(!n)sfx('no');stop()}};
    b.addEventListener('pointerdown',e=>{if(e.button)return;audioOn();n=0;stop();go()});
    for(const t of ['pointerup','pointercancel','pointerleave'])b.addEventListener(t,stop);
    b.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){n=0;go();stop()}});
    b.addEventListener('contextmenu',e=>e.preventDefault());
  });
}
const set=(el,t)=>{if(el&&el._t!==t){el._t=t;el.textContent=tr(t)}};
const cls=(el,c,v)=>{if(el.classList.contains(c)!==!!v)el.classList.toggle(c,!!v)};
const bump=k=>{const e=$(k==='jade'?'#pj':'#pg');if(!e||e._b>performance.now())return;e._b=performance.now()+240;e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')};
let hudT=0;
function hud(force){
  const now=performance.now();if(!force&&now-hudT<90)return;hudT=now;
  const flat=G.mode!=='stage',boss=G.trees.find(t=>t.boss&&t.hp>0),timed=G.timer>0&&(flat||isBoss());
  const max=G.mode==='raid'?RULES.raidTime:G.mode==='arena'?RULES.arenaTime:G.mode==='hunt'?RULES.huntTime:RULES.bossTime;
  const f=timed?G.timer/max:clamp(G.done/G.total,0,1);
  cls($('#prog'),'t',timed);$('#prog i').style.transform=`scaleX(${f})`;set($('#prog b'),timed?clock(G.timer):Math.round(f*100)+' %');
  set($('#sname'),G.mode==='raid'?'Raid niveau '+S.raid:G.mode==='arena'?`Arène ${G.lvl} : ${G.done}/${G.total}`:G.mode==='hunt'?'Vague '+G.wave:'Étape '+stageName());
  const d=flat?'':S.s%5+(isBoss()?'b':'');if($('#dots')._t!==d){$('#dots')._t=d;$('#dots').innerHTML=flat?'':[0,1,2,3].map(i=>`<i class="${i<S.s%5?'d':i===S.s%5?'n':''}"></i>`).join('')+icon('boss').replace('<svg','<svg class="'+(isBoss()?'n':'')+'"')}
  $('#bossbtn').style.display=S.farm&&!flat?'inline-flex':'none';
  set($('#pg span'),fmt(S.gold));set($('#pj span'),fmt(skinJade()));set($('#ps span'),fmt(S.seal));
  const vals={p:fmt(hitDamage()),v:speedMult()<100?'×'+speedMult().toFixed(2):'×'+fmt(speedMult()),r:'×'+(goldMult()<100?goldMult().toFixed(2):fmt(goldMult()))};
  document.querySelectorAll('.up').forEach(b=>{const k=b.dataset.k,n=upCount(k,UI.mode),c=upCost(k,n);set(b.querySelector('small'),UPN[k][0]+' '+S.lv[k]);set(b.querySelector('b'),vals[k]);set(b.querySelector('u span'),fmt(c));cls(b,'ok',S.gold>=c)});
  set($('#mode'),UI.mode==='max'?'Max':'×'+UI.mode);
  const z=G.frenzy>0;cls($('#fz'),'on',z);$('#fz i').style.transform=`scaleX(${z?G.frenzy/RULES.frenzyTime:G.gauge})`;set($('#fz b'),z?'FRINGALE ! ×3':'Tape l\'écran : fringale');
  cls($('#b-armes'),'dot',crateReady()||S.jade>=RULES.cratePrice*4);
  cls($('#b-skins'),'dot',SKINS.some(canBuy));
  cls($('#b-missions'),'dot',giftReady()||DAILY.some((_,i)=>dayReady(i)));
  cls($('#b-raid'),'lock',S.max<9);cls($('#b-arene'),'lock',S.max<2);cls($('#b-cuisine'),'lock',S.max<4);cls($('#b-amis'),'lock',S.max<7);cls($('#b-chasse'),'lock',S.max<7);cls($('#auto'),'no',!S.autoUp);cls($('#auto'),'g',S.autoUp);cls($('#b-boost'),'on',boostAll());
  cls($('#b-cuisine'),'dot',S.max>=4&&freeDish()>0&&S.fish.length<PANS);cls($('#b-amis'),'dot',S.max>=7&&S.amber>=RULES.petAmber);cls($('#b-chasse'),'dot',S.max>=7&&S.huntN<RULES.huntDay&&!flat);cls($('#b-boost'),'dot',!Object.keys(BOOST).some(boostOn));
  if(UI.sheet==='boost')for(const k in BOOST)set($('#bt-'+k),boostOn(k)?clock((S.boost[k]-Date.now())/1000):'Inactif');
  if(UI.sheet==='cuisine'){const n=freeDish();set($('#ff span'),n?`Gratuit ×${n}`:clock(RULES.dishEvery-(Date.now()-S.fishAt)/1000));cls($('#ff'),'no',!n)}
  cls($('#b-renaissance'),'lock',S.max<RULES.rebirthAt);
  cls($('#b-raid'),'dot',S.max>=9&&(S.raidN<RULES.raidDay||WEEKLY.some((_,i)=>weekReady(i)))&&!flat);cls($('#b-arene'),'dot',arenaReady()&&!flat);
  cls($('#b-renaissance'),'dot',Object.keys(S.rb).some(k=>S.seeds>=rbCost(k))||S.farm&&S.s>=RULES.rebirthAt);
  tuto();
  if(UI.sheet==='armes'){const e=$('#free');if(e){const r=crateReady();cls(e,'no',!r);cls(e,'g',r);set(e.querySelector('span'),r?'Gratuit !':clock((S.crateAt-Date.now())/1000))}}
}
// L'arène est à portée quand la puissance de la bande couvre ses points de vie
const bandDps=()=>S.eq.reduce((a,k,i)=>a+(k?weaponPower(k,i):0),0);
const arenaReady=()=>S.max>=2&&bandDps()*30>RULES.arenaHp(S.arena)*RULES.arenaTrees(S.arena);
const canBuy=s=>!S.skins.includes(s.id)&&tierOpen(s.t)&&(s.jade&&skinJade()>=s.jade||s.seal&&S.seal>=s.seal);
// Trois conseils, au moment où ils servent
function tuto(){
  const t=$('#tip');let m='',b='';
  document.querySelectorAll('.hl').forEach(e=>e.classList.remove('hl'));
  if(!UI.sheet&&G.steer)S.tuto4=1;
  if(!UI.sheet&&!$('#modal').classList.contains('on')){
    if(S.taps<8&&S.tuto<1){m='Tape l\'écran pour tirer plus vite !';b=250}
    else if(S.tuto<2&&S.gold>=upCost('p')){m='Rends ton panda plus fort';b=200;$('.up[data-k=p]').classList.add('hl')}
    else if(S.tuto<3&&S.max>=4&&S.skins.length===1&&S.jade>=40){m='Achète ton premier skin !';b=200;$('#b-skins').classList.add('hl')}
    else if(!S.tuto4&&S.max>=2){m='Garde le doigt appuyé pour diriger ta bande';b=250}
  }
  t.style.display=m?'block':'none';if(m){set(t,m);t.style.bottom=`calc(${b+50}*var(--k) + var(--sb))`}
}
function toast(html){const d=document.createElement('div');d.innerHTML=trHTML(html);$('#toast').append(d);while($('#toast').children.length>3)$('#toast').firstChild.remove();setTimeout(()=>d.remove(),2400)}
const LOCKS={cuisine:[4,'Atteins l\'étape 1-5 pour ouvrir la cuisine'],amis:[7,'Atteins l\'étape 2-3 pour adopter des compagnons'],chasse:[7,'Atteins l\'étape 2-3 pour ouvrir la chasse'],raid:[9,'Bats le boss 2-5 pour ouvrir les raids'],arene:[2,'Atteins l\'étape 1-3 pour ouvrir l\'arène'],renaissance:[15,'Atteins l\'étape 4-1 pour renaître']};
function openSheet(k){
  if(LOCKS[k]&&S.max<LOCKS[k][0]){sfx('no');toast(LOCKS[k][1]);return}
  if((k==='raid'||k==='arene'||k==='chasse'||k==='renaissance')&&G.mode!=='stage'){sfx('no');toast('Termine d\'abord ton défi');return}
  sfx('ui');UI.sheet=k;UI.sel=null;UI.view='inv';newDay();drawSheet();$('#sheet').classList.add('on');hud(true);
}
function closeSheet(){UI.sheet=null;$('#sheet').classList.remove('on');hud(true)}
function drawSheet(){
  const b=$('#sheet .body'),y=b?b.scrollTop:0,el=$('#sheet'),same=el._k===UI.sheet+UI.tier+UI.view;el._k=UI.sheet+UI.tier+UI.view;
  const [t,h]=SHEETS[UI.sheet]();
  el.innerHTML=trHTML(`<header><h2>${t}</h2><button class="x" aria-label="Fermer"></button></header>${h}`);
  on(el.querySelector('.x'),()=>{sfx('ui');closeSheet()});
  el.querySelectorAll('[data-a]').forEach(e=>on(e,()=>ACT[e.dataset.a](e.dataset.v,e)));
  if(same&&$('#sheet .body'))$('#sheet .body').scrollTop=y;
  if(UI.sheet==='armes')dragWeapons();if(UI.sheet==='amis')dragPets();if(UI.sheet==='cuisine')dragDishes();
}
const spare=()=>{const l=[];for(const k of Object.keys(S.inv).sort((a,b)=>keyRank(b)-keyRank(a)))for(let i=0;i<freeCount(k,-1);i++)l.push(k);return l};
const rc=r=>`--r1:${RAR[r][1]};--r2:${RAR[r][2]}`;
// Le contenu d'une carte d'arme est partout le même : palier, dessin, famille, puissance
const wIn=(k,i=-1)=>{const w=wpn(k);return `<i class="tier">${w.r+1}</i>${weaponPic(k)}<span>${WTYPES[w.t].f}</span><em>${fmt(weaponPower(k,i))}</em>`};
const wCard=(k,x='',c='')=>`<${c==='div'?'div':'button'} class="card wc arm ${x}" data-k="${k}" style="${rc(wpn(k).r)}">${wIn(k)}</${c==='div'?'div':'button'}>`;
const SHEETS={
 skins(){
  const l=SKINS.filter(s=>s.t===UI.tier),open=tierOpen(UI.tier);
  return ['Skins',`<div class="tabs">${TIERS.map((n,i)=>`<button data-a="tier" data-v="${i+1}" class="${UI.tier===i+1?'on':''} ${SKINS.some(s=>s.t===i+1&&canBuy(s))?'dot':''}">${n}</button>`).join('')}</div>
  <div class="body"><div class="stat">Bonus de tous tes skins : dégâts ${pct(skinBonus())}, récolte ${pct(skinBonus()*.25)}<br>Il compte même sans porter le skin.</div><div style="text-align:center;margin-bottom:calc(14*var(--k))"><button class="btn v" data-a="syn">${icon('synergie')}Voir les synergies</button></div>
  ${open?'':'<div class="stat">Possède les 6 skins Guerriers pour ouvrir ce palier.</div>'}
  <div class="grid">${l.map(s=>{const own=S.skins.includes(s.id);return `<button class="card ${own?'own':''} ${canBuy(s)?'dot':''}" data-a="skin" data-v="${s.id}" style="background:${TIERBG[s.t-1]}">${pandaPic(s.id,84)}<span>${s.n}</span>${own?'<span>Possédé</span>':s.jade?cur('jade',s.jade):cur('seal',s.seal)}</button>`}).join('')}</div></div>`]},
 armes(){
  if(UI.view==='col')return ['Collection',`<div class="body"><div class="stat">Découvre les 5 armes d'un palier : bonus de dégâts permanent</div>
   ${RAR.map((R,r)=>`<div class="row ${wSynDone(r)?'done':''}" style="display:block"><b>Palier ${r+1} · ${R[0]} : dégâts ${pct(wSyn(r))} ${wSynDone(r)?'✓':''}</b><div class="grid f">${fams(r).map(t=>`<div class="card wc arm ${S.disc[t+'_'+r]?'':'off'}" style="${rc(r)}">${weaponPic(t+'_'+r)}<span>${WTYPES[t].f}</span></div>`).join('')}</div></div>`).join('')}</div><div class="foot"><button class="btn" data-a="view" data-v="inv">Retour aux armes</button></div>`];
  const l=spare(),n=slots();
  return ['Armes',`<div class="slots">${[0,1,2,3].map(i=>{const k=S.eq[i];
    if(i>=n)return `<div class="card slot empty">${icon('cadenas',34)}Étape ${stageName(RULES.squadAt[i])}</div>`;
    if(!k)return `<button class="card slot empty" data-slot="${i}" data-a="slot" data-v="${i}">Pose une arme ici</button>`;
    return `<div class="sl"><button class="btn star" data-a="star" data-v="${i}">${icon('etoile')}${S.star[i]}</button><button class="card slot arm" data-slot="${i}" data-a="slot" data-v="${i}" style="${rc(wpn(k).r)}">${wIn(k,i)}</button></div>`}).join('')}</div>
  <div class="body bag"><p style="text-align:center">Glisse une arme sur une autre du même palier : tu obtiens le palier au-dessus. Deux identiques gardent leur famille, sinon elle est au hasard.</p>
  <div class="grid w">${l.slice(0,60).map((k,i)=>{const r=wpn(k).r;return (i&&wpn(l[i-1]).r===r?'':`<div class="pal" style="${rc(r)}"><i></i>Palier ${r+1} · ${RAR[r][0]}${r<RAR.length-1?`<span>2 armes = 1 ${RAR[r+1][0]}</span>`:''}</div>`)+wCard(k,UI.sel===k?'sel':'')}).join('')}${l.length<8?'<div class="card wc empty" style="min-height:calc(104*var(--k))"></div>'.repeat(8-l.length):''}</div></div>
  <div class="foot"><button class="btn g" id="free" data-a="free">${icon('coffre')}<span>Gratuit !</span></button><button class="btn ${S.jade<25?'no':''}" data-a="crate" data-v="1">${icon('coffre')}×1 ${cur('jade',25)}</button><button class="btn ${S.jade<250?'no':''}" data-a="crate" data-v="10">×10 ${cur('jade',250)}</button>
  <button class="btn v" data-a="mergeall">Tout fusionner</button><button class="btn ${S.autoMerge?'g':'no'}" data-a="auto">Auto : ${S.autoMerge?'oui':'non'}</button><button class="btn" data-a="best">Meilleures</button><button class="btn" data-a="view" data-v="col">Collection</button></div>`]},
 cuisine(){return ['Cuisine',`<div class="body"><div class="tri"><div class="stat">Dégâts<br>${pct(dishPow())}</div><div class="stat">Chance critique<br>${Math.round(critRate()*100)}\u00a0%</div><div class="stat">Dégâts critiques<br>×${fmtX(critMult())}</div></div>
  <div id="kitchen"><div class="cook">${pandaPic('chef',100)}</div><b class="o">${S.fish.length}/${PANS}</b><div class="pans">${Array.from({length:PANS},(_,i)=>{const r=S.fish[i];return `<div class="pan">${STEAMER}${r===undefined?'':`<div class="dish" data-i="${i}" data-r="${r}">${dishPic(r,100)}</div><i class="tier">${r+1}</i>`}</div>`}).join('')}</div></div>
  <p style="text-align:center">Glisse un plat sur son jumeau pour cuisiner le plat au-dessus.</p>
  <h3>Chances de tirage</h3><div class="stat">${ODDS.map((o,i)=>`Gratuit : ${DISH[dishBase()+i]} ${o*100}\u00a0% · Épique : ${DISH[dishBase()+1+i]} ${o*100}\u00a0%`).join('<br>')}</div>
  <h3>Livre de recettes</h3><div class="grid w">${DISH.map((n,r)=>`<div class="card wc ${S.fishDisc[r]?'':'off'}" style="background:#ffe3bd">${dishPic(r)}<span>${S.fishDisc[r]?n:'?'}</span></div>`).join('')}</div></div>
  <div class="foot"><button class="btn g" id="ff" data-a="dish" data-v="0">${icon('cuisine')}<span></span></button><button class="btn v ${S.jade<RULES.epicPrice?'no':''}" data-a="dish" data-v="1">Épique ${cur('jade',RULES.epicPrice)}</button><button class="btn" data-a="dishall">Tout fusionner</button></div>`]},
 amis(){const l=[];for(let r=PETS.length-1;r>=0;r--)for(let i=0;i<petFree(r);i++)l.push(r);
  const T=r=>RAR[r][1];return ['Compagnons',`<div class="slots three">${S.petEq.map((r,i)=>r===null?`<div class="card slot empty" data-slot="${i}">Place libre</div>`:`<div class="card slot" data-slot="${i}" style="background:${T(r)}">${petPic(r,74)}<span>${PETS[r]}</span><em>Récolte ${pct(PMON[r])}</em><em>Marche ${pct(PMOVE(r))}</em></div>`).join('')}</div>
  <div class="body bag"><p style="text-align:center">Trois compagnons te suivent. Glisse un compagnon sur son jumeau pour le fusionner, ou en haut pour l'équiper.</p>
  <div class="grid w">${l.slice(0,60).map(r=>`<button class="card wc" data-k="${r}" style="background:${T(r)}">${petPic(r,84)}<span>${PETS[r]}</span></button>`).join('')}${l.length<8?'<div class="card wc empty" style="min-height:calc(104*var(--k))"></div>'.repeat(8-l.length):''}</div>
  <h3>Chances d'invocation</h3><div class="stat">${PODDS.map((o,i)=>`${PETS[Math.min(4,Math.floor(S.max/45))+i]} ${o*100}\u00a0%`).join(' · ')}</div></div>
  <div class="foot"><button class="btn ${S.amber<RULES.petAmber?'no':'r'}" data-a="pet" data-v="amber">Invoquer ${cur('amber',RULES.petAmber)}</button><button class="btn ${S.jade<RULES.petPrice?'no':'g'}" data-a="pet" data-v="jade">Invoquer ${cur('jade',RULES.petPrice)}</button><button class="btn v" data-a="petall">Tout fusionner</button><button class="btn" data-a="petbest">Meilleurs</button><span class="price">${icon('ambre')}${fmt(S.amber)}</span></div>`]},
 chasse(){const left=RULES.huntDay-S.huntN,w=Math.max(1,S.hunt-4);return ['Chasse aux voleurs',`<div class="body"><div class="hero" style="background:#584a8f"><svg viewBox="-60 -104 120 112" style="width:36%">${rich(THIEF)}</svg><b class="o">Record : vague ${S.hunt}</b>Tu commences à la vague ${w}</div>
  <div class="row">${icon('ambre')}<div><b>${RULES.huntAmber(w)} ambres et plus par vague</b>pour invoquer des compagnons</div></div>
  <p>Arrête tous les voleurs pendant 90 secondes. Si un seul atteint tes pandas, la chasse s'arrête. Comme en raid, les améliorations en bambou ne comptent pas.</p>
  <div style="text-align:center"><button class="btn ${left>0?'r':'no'}" data-a="hunt">Chasser · ${left}/${RULES.huntDay} aujourd'hui</button></div></div>`]},
 boost(){return ['Boosts',`<div class="body"><div class="hero" style="background:#3f8f5a"><b class="o">${boostAll()?'Les 3 sont actifs : ×4 !':'Un boost : ×2. Les trois ensemble : ×4 !'}</b></div>
  ${Object.keys(BOOST).map(k=>`<div class="row">${icon(UPN[k][1])}<div><b>${BOOST[k]} ×${boostAll()?4:2}</b><span id="bt-${k}"></span></div><button class="btn g" data-a="boost" data-v="${k}">+5 min</button></div>`).join('')}<p>Gratuits, jusqu'à 30 minutes d'avance. Ils ne comptent pas dans les raids et la chasse.</p></div>`]},
 synergie(){return ['Synergies',`<div class="body"><div class="stat">Réunis une série complète : tous tes dégâts sont multipliés.<br>Total actuel : ${pct(synBonus())}</div>${SYN.map(y=>`<div class="row ${synDone(y)?'done':''}"><div><b>${y.n} ${synDone(y)?'✓':''}</b>Dégâts ${pct(y.b)}</div><div class="mini" style="flex:none">${y.l.map(k=>`<span class="${S.skins.includes(k)?'':'off'}" style="background:${TIERBG[SKIN[k].t-1]};width:calc(92*var(--k));height:calc(98*var(--k));display:grid;place-items:center">${pandaPic(k,88)}</span>`).join('')}</div></div>`).join('')}<button class="btn" data-a="tocol">Collection d'armes</button></div>`]},
 raid(){const left=RULES.raidDay-S.raidN;return ['Raid du dragon',`<div class="body"><div class="hero" style="background:#3d3168"><svg viewBox="-30 -30 300 280" style="width:40%">${rich(BOSS.dragon[1])}</svg><b class="o">Niveau ${S.raid}</b>Points de vie : ${fmt(RULES.raidHp(S.raid))}</div>
  <div class="row">${icon('sceau')}<div><b>${RULES.raidSeal(S.raid)} sceaux du dragon</b>pour les skins Guerriers et Légendes, et les étoiles d'armes</div></div>
  <p>Bats-le en 1 minute. Ici, tes améliorations en bambou ne comptent pas : seules tes armes, tes skins, ta cuisine, tes synergies et tes renaissances font la différence.</p>
  <div style="text-align:center"><button class="btn ${left>0?'r':'no'}" data-a="raid">Défier · ${left}/${RULES.raidDay} aujourd'hui</button></div><h3>Missions de la semaine</h3>${WEEKLY.map((m,i)=>mission(m[3],Math.min(weekProg(i),m[1]),m[1],'seal',m[2],weekReady(i),S.weekC.includes(i),'week',i)).join('')}</div>`]},
 missions(){const g=giftReady();return ['Missions du jour',`<div class="body"><h3 style="margin-top:0">Cadeau de connexion</h3><div class="gifts">${GIFTS.map((x,i)=>`<button class="card ${i<S.giftN%7||(!g&&S.giftN%7===0)?'got':''} ${g&&i===S.giftN%7?'dot':''}" style="background:${g&&i===S.giftN%7?'#ffe27a':'#fff'}" ${g&&i===S.giftN%7?'data-a="gift"':''}>Jour ${i+1}${icon(x[0]==='jade'?'jade':'sceau',34)}${x[1]}</button>`).join('')}</div>
  <p>${g?'Touche le cadeau du jour pour le prendre.':'Reviens demain pour le suivant. Un jour manqué ne fait rien perdre.'}</p>
  ${DAILY.map((m,i)=>mission(m[3],Math.min(S.dn[m[0]]||0,m[1]),m[1],'jade',m[2],dayReady(i),S.dc.includes(i),'day',i)).join('')}<div class="stat">Les 5 missions finies : 10 sceaux du dragon en plus ${S.dc.length===DAILY.length?'✓':''}</div></div>`]},
 arene(){const n=S.arena,left=RULES.arenaDay-S.arenaN,w=WORLDS[(n-1)%5];return ['Jouer',`<div class="body"><div class="hero arena" style="background:linear-gradient(${w.far},${w.ground})"><div>${[0,1,2,3,4].map(i=>`<svg viewBox="-80 -250 160 275">${rich(bambooSVG(w.bam,w.ex))}</svg>`).join('')}</div><b class="o">Arène ${n}</b><span class="o">${RULES.arenaTrees(n)} bambous en 60 secondes</span></div>
  <div class="row">${icon('jade')}<div><b>${RULES.arenaJade(n)} jades</b>si tu coupes tout avant la fin du temps</div></div>
  <div class="stat">Points de vie d'un bambou : ${fmt(RULES.arenaHp(n))}<br>${arenaReady()?'Ta bande est prête !':'Ta bande est encore juste : récolte du bambou et améliore-la'}</div>
  <div style="text-align:center"><button class="btn g play" data-a="arena">${icon('arene')}Jouer</button></div>
  ${n>1?`<div class="row" style="margin-top:calc(18*var(--k))"><div><b>Rejouer l'arène ${n-1}</b>${cur('jade',Math.round(RULES.arenaJade(n-1)/2))}</div><button class="btn ${left>0?'':'no'}" data-a="arena" data-v="1">${left}/${RULES.arenaDay} aujourd'hui</button></div>`:''}</div>`]},
 renaissance(){const g=RULES.seeds(S.s),N={p:'Dégâts',v:'Vitesse',r:'Récolte'};return ['Renaissance',`<div class="body"><div class="row" style="background:#f0dcff">${icon('graine')}<div><b>${fmt(S.seeds)} graines</b>Renaître maintenant en donne ${fmt(g)}</div><button class="btn ${g?'v':'no'}" data-a="reborn">Renaître</button></div>
  <p>Tu repars de l'étape 1-1 sans bambou ni améliorations. Tu gardes tes armes, tes skins, ton jade, tes sceaux et ces bonus permanents :</p>
  ${Object.keys(N).map(k=>`<div class="row">${icon(UPN[k][1])}<div><b>${N[k]} ×${fmtX(rbMult(k))}</b>Niveau ${S.rb[k]}, puis ×${fmtX(rbMult(k)*RULES.rb[k][2])}</div><button class="btn ${S.seeds>=rbCost(k)?'v':'no'}" data-a="rb" data-v="${k}">${cur('seeds',rbCost(k))}</button></div>`).join('')}</div>`]},
 reglages(){return ['Réglages',`<div class="body"><div class="row"><div><b>Bruitages</b></div><button class="btn ${S.opt.snd?'g':'no'}" data-a="opt" data-v="snd">${S.opt.snd?'Oui':'Non'}</button></div>
  <div class="row"><div><b>Musique</b></div><button class="btn ${S.opt.mus?'g':'no'}" data-a="opt" data-v="mus">${S.opt.mus?'Oui':'Non'}</button></div>
  <div class="row"><div><b>Grands effets</b>Coupe-les si le jeu rame ou si ça clignote trop</div><button class="btn ${S.opt.fx?'g':'no'}" data-a="opt" data-v="fx">${S.opt.fx?'Oui':'Non'}</button></div>
  <div class="row"><div><b>Langue</b></div><button class="btn ${LANG==='fr'?'g':'no'}" data-a="lang" data-v="fr">Français</button><button class="btn ${LANG==='en'?'g':'no'}" data-a="lang" data-v="en">English</button></div>
  <h3>Ta partie</h3><div class="stat">Bambous coupés : ${fmt(S.cut)}<br>Étape la plus loin : ${stageName(S.max)}<br>Renaissances : ${S.rebirths}<br>Skins : ${S.skins.length} sur ${SKINS.length}</div>
  <p>Ta partie est gardée sur cet appareil.</p><button class="btn r" data-a="wipe">Tout effacer</button></div>`]}
};
const mission=(n,a,b,c,v,ready,done,act,i)=>`<div class="row ${done?'done':''}"><div><b>${n}</b>${cur(c,v)}<span class="pb"><i style="width:${a/b*100}%"></i><em>${a}/${b}</em></span></div>${done?'<span>Reçu ✓</span>':`<button class="btn ${ready?'g':'no'}" data-a="${act}" data-v="${i}">Prendre</button>`}</div>`;
const fmtX=x=>x<100?x.toFixed(2).replace('.',','):fmt(x);
const ACT={
 syn(){UI.sheet='synergie';sfx('ui');drawSheet()},
 boost(k){if(addBoost(k))sfx('buy');else{sfx('no');toast('Déjà au maximum')}drawSheet();hud(true)},
 dish(v){const x=drawDish(v==='1');if(typeof x==='string'){sfx('no');toast({plein:'La cuisine est pleine : fusionne des plats',jade:'Pas assez de jade gagné',attente:'Prochain plat gratuit bientôt'}[x]);return}
  sfx('chest');drawSheet();modal(`<h2>${x.isNew?'Nouvelle recette !':'C\'est prêt !'}</h2>${dishPic(x.r,56)}<div class="big" style="font-size:calc(40*var(--k))">${DISH[x.r]}</div><p>Dégâts ${pct(FPOW(x.r))}</p>`,[['À table !','g']])},
 dishall(){const n=mergeAllDishes();if(n){sfx('merge');toast(n+' fusion'+(n>1?'s':''));drawSheet()}else{sfx('no');toast('Aucune paire à fusionner')}},
 pet(c){const x=drawPet(c);if(!x){sfx('no');toast(c==='amber'?'Gagne de l\'ambre à la chasse':'Pas assez de jade gagné');return}
  sfx('chest');drawSheet();modal(`<h2>${x.isNew?'Nouveau compagnon !':'Encore lui !'}</h2>${petPic(x.r,52)}<div class="big" style="font-size:calc(40*var(--k))">${PETS[x.r]}</div><p>Récolte ${pct(PMON[x.r])}, marche ${pct(PMOVE(x.r))}</p>`,[['Bienvenue !','g']])},
 petall(){const n=mergeAllPets();if(n){sfx('merge');toast(n+' fusion'+(n>1?'s':''));drawSheet()}else{sfx('no');toast('Aucune paire à fusionner')}},
 petbest(){bestPets();sfx('buy');drawSheet()},
 hunt(){if(S.huntN>=RULES.huntDay){sfx('no');toast('Reviens demain pour chasser encore');return}closeSheet();startHunt()},
 day(i){const n=claimDay(+i);if(n){sfx('jade');toast(`${icon('jade',26)}+${n}`);drawSheet()}else sfx('no')},
 week(i){const n=claimWeek(+i);if(n){sfx('jade');toast(`${icon('sceau',26)}+${n}`);drawSheet()}else sfx('no')},
 gift(){const g=claimGift();if(g){sfx('win');save();drawSheet();modal(`<h2>Cadeau du jour !</h2><div class="big">${icon(g[0]==='jade'?'jade':'sceau')}+${g[1]}</div>`,[['Merci !','g']])}},
 star(v){sfx('ui');starModal(+v)},
 tier(v){sfx('ui');UI.tier=+v;drawSheet()},
 view(v){sfx('ui');UI.view=v;drawSheet()},
 tocol(){UI.sheet='armes';UI.view='col';drawSheet()},
 skin(v){sfx('ui');skinModal(v)},
 slot(v){
  const i=+v;if(UI.sel){equip(i,UI.sel);UI.sel=null;sfx('buy');syncSquad();drawSheet();return}
  const k=S.eq[i];if(k)weaponModal(k,i);else toast('Choisis d\'abord une arme en dessous');
 },
 free(){const r=openCrate(true);if(r)chestModal(r);else{sfx('no');toast('Prochain coffre gratuit dans '+clock((S.crateAt-Date.now())/1000))}},
 crate(v){const r=openCrate(false,+v);if(r)chestModal(r);else{sfx('no');toast('Pas assez de jade')}},
 mergeall(){const m=mergeAll();if(!m.length){sfx('no');toast('Aucune paire à fusionner');return}syncSquad();sfx('merge');const b=m.sort((a,b)=>keyRank(b)-keyRank(a))[0];drawSheet();modal(`<h2>${m.length} fusion${m.length>1?'s':''} !</h2><p>Meilleure arme obtenue :</p><div class="rev one">${wCard(b,'','div')}</div><p>${wname(b)}</p>`,[['Super !','g']])},
 auto(){S.autoMerge=!S.autoMerge;sfx('ui');if(S.autoMerge&&mergeAll().length){syncSquad();sfx('merge')}drawSheet()},
 best(){equipBest();syncSquad();sfx('buy');drawSheet()},
 raid(){if(S.raidN>=RULES.raidDay){sfx('no');toast('Reviens demain pour 3 nouveaux raids');return}closeSheet();startRaid()},
 arena(v){if(v&&S.arenaN>=RULES.arenaDay){sfx('no');toast('Reviens demain, ou passe à l\'arène suivante');return}closeSheet();startArena(v?S.arena-1:S.arena)},
 rb(k){if(buyRb(k)){sfx('merge');drawSheet()}else sfx('no')},
 reborn(){const g=RULES.seeds(S.s);if(!g){sfx('no');toast('Reviens à l\'étape 4-1 pour gagner des graines');return}
  modal(`<h2>Renaître ?</h2><div class="big">${icon('graine')}+${fmt(g)}</div><p>Tu repars de l'étape 1-1. Tes armes, skins, jade et sceaux restent.</p>`,[['Renaître','v',()=>{rebirth();startStage();syncSquad();R.flash=1;sfx('win');save();openSheetSafe('renaissance')}],['Pas encore','']])},
 lang(l){setLang(l);sfx('ui');buildHud();drawSheet();hud(true)},
 opt(k){S.opt[k]=!S.opt[k];volumes();sfx('ui');drawSheet()},
 wipe(){modal('<h2>Tout effacer ?</h2><p>Tu perdras tes skins, tes armes et ta progression. C\'est définitif.</p>',[['Garder ma partie','g'],['Effacer','r',()=>{store.clear();loadState();G.pandas=[];G.time=0;closeSheet();syncSquad();startStage();save()}]])}
};
const openSheetSafe=k=>{if(!LOCKS[k]||S.max>=LOCKS[k][0])openSheet(k)};
let modalQ=[];
function modal(html,btns){
  if($('#modal').classList.contains('on')){modalQ.push([html,btns]);return}
  $('#modal').innerHTML=trHTML(`<div class="box">${html}<div>${btns.map((b,i)=>`<button class="btn ${b[1]||''}" data-i="${i}">${b[0]}</button>`).join('')}</div></div>`);$('#modal').classList.add('on');
  $('#modal').querySelectorAll('[data-i]').forEach(e=>on(e,()=>{sfx('ui');$('#modal').classList.remove('on');const f=btns[e.dataset.i][2];if(f)f();if(modalQ.length&&!$('#modal').classList.contains('on'))modal(...modalQ.shift());hud(true)}));
}
function chestModal(r){sfx('chest');if(S.autoMerge)mergeAll();syncSquad();drawSheet();
  modal(`<h2>${r.length>1?'10 armes !':'Nouvelle arme !'}</h2><div class="rev ${r.length>1?'':'one'}">${r.map((x,i)=>`<div class="card wc arm" style="${rc(wpn(x.k).r)};animation-delay:${i*.07}s">${x.isNew?'<i class="new" style="font-style:normal">Neuf</i>':''}${wIn(x.k)}</div>`).join('')}</div>${r.length===1?`<b style="font-weight:400">${wname(r[0].k)}</b><p>${WTYPES[wpn(r[0].k).t].d}</p>`:''}`,[['Prendre','g']])}
function weaponModal(k,i=-1){const s=weaponStats(k,i),w=wpn(k),nx=w.r<RAR.length-1?upgraded(w.t,w.r):null;sfx('ui');
  modal(`<h2>${WTYPES[w.t].n}</h2><div class="rev one"><div class="card wc arm" style="${rc(w.r)}">${wIn(k,i)}</div></div><h3 style="margin:0">Palier ${w.r+1} · ${RAR[w.r][0]}</h3><p>${WTYPES[w.t].f} : ${WTYPES[w.t].d}</p><div class="stat">Dégâts ${fmt(s.dmg)} · un tir toutes les ${s.every.toFixed(2).replace('.',',')} s</div>${nx?`<p>Le palier au-dessus fait environ ×${String(WSTEP[w.r+1]).replace('.',',')} de dégâts.</p><p>Deux identiques donnent : ${wname(nx)}</p>`:'<p>Palier maximal !</p>'}`,[['Fermer','']])}
function starModal(i,msg=''){
  const n=S.star[i],max=n>=STARS.length,box=(k,t)=>`<div class="card" style="background:#ffe27a;flex:1"><span>${t}</span><span class="price">${icon('etoile')}${k}</span><span>${pct(starBonus(k))}</span></div>`;
  modal(`<h2>Emplacement ${i+1}</h2>${msg}<p>L'étoile renforce la case, quelle que soit l'arme posée dessus.</p><div style="display:flex;gap:calc(14*var(--k));margin-bottom:calc(16*var(--k))">${box(n,'Actuel')}${max?'':box(n+1,'Après')}</div>${max?'<p>Étoile maximale !</p>':`<div class="stat">Chance de réussite : ${Math.round(starOdds(i)*100)}\u00a0%<br>Un échec garde ton étoile et ajoute 10\u00a0% au prochain essai.</div>`}`,
   [...(max?[]:[[`Améliorer ${cur('seal',STARS[n][0])}`,S.seal>=STARS[n][0]?'g':'no',()=>{const r=upStar(i);if(r===null){sfx('no');toast('Pas assez de sceaux : gagne-les dans les raids');return}sfx(r?'win':'fail');save();drawSheet();starModal(i,`<p style="color:${r?'#2f9a4a':'#d63b4a'};font-size:calc(36*var(--k))">${r?'Réussi !':'Raté… la chance augmente'}</p>`)}]]),['Fermer','']]);
}
function skinModal(id){
  const s=SKIN[id],own=S.skins.includes(id),open=tierOpen(s.t),y=SYN.find(y=>y.l.includes(id)),b=[];
  const buy=c=>()=>{const had=synDone(y);if(buySkin(id,c)){S.tuto=3;const i=firstPlain();S.wear[i]=id;R.flash=.6;sfx('win');save();drawSheet();
    modal(`<h2>${s.n} rejoint la bande !</h2>${pandaPic(id,52)}<div class="big">${icon('puissance')}${pct(s.b)}</div>${!had&&synDone(y)?`<p>Synergie « ${y.n} » complète : dégâts ${pct(y.b)} !</p>`:''}`,[['Génial !','g']])}else{sfx('no');toast('Pas assez de '+(c==='jade'?'jade':'sceaux'))}};
  if(own)G.pandas.map(p=>p.i).sort().forEach((i,n)=>b.push([`Panda ${n+1}${S.wear[i]===id?' ✓':''}`,S.wear[i]===id?'g':'',()=>{S.wear[i]=id;sfx('buy')}]));
  else if(open){if(s.jade)b.push([cur('jade',s.jade),skinJade()>=s.jade?'g':'no',buy('jade')]);if(s.seal)b.push([cur('seal',s.seal),S.seal>=s.seal?'r':'no',buy('seal')])}
  b.push(['Fermer','']);
  modal(`<h2>${s.n}</h2><div style="background:${TIERBG[s.t-1]};border:calc(5*var(--k)) solid var(--ink);border-radius:calc(28*var(--k));padding:calc(10*var(--k)) 0;margin-bottom:calc(12*var(--k))">${pandaPic(id,52)}</div><div class="stat">Dégâts ${pct(s.b)} · Récolte ${pct(s.b*.25)}</div><p>Synergie « ${y.n} » : dégâts ${pct(y.b)}</p>${own?'<p>Qui le porte ?</p>':open?'':'<p>Possède les 6 skins Guerriers pour l\'acheter.</p>'}`,b);
}
const firstPlain=()=>{const l=G.pandas.map(p=>p.i);return l.reduce((a,i)=>SKIN[S.wear[i]].b<SKIN[S.wear[a]].b?i:a,l[0]||0)};
// Glisser une carte : sur sa jumelle pour fusionner, sur une case pour équiper. Toucher : autre action.
function dragCards({same,slot,tap,fit=(a,b)=>a===b}){
  $('#sheet').querySelectorAll('.grid.w .wc[data-k]').forEach(el=>{
    let st=null,gh=null,over=null;const k=el.dataset.k;
    const at=(x,y)=>{const t=document.elementFromPoint(x,y),c=t&&t.closest('.wc[data-k],[data-slot]');return c&&c!==el&&(c.dataset.slot!==undefined||fit(k,c.dataset.k))?c:null};
    const mark=v=>$('#sheet').querySelectorAll('.grid.w .wc[data-k]').forEach(e=>{if(e!==el){e.classList.toggle('dim',v&&!fit(k,e.dataset.k));e.classList.toggle('can',v&&fit(k,e.dataset.k))}});
    const end=()=>{mark(false);if(gh)gh.remove();if(over)over.classList.remove('hit');el.style.opacity='';gh=over=st=null};
    el.addEventListener('pointerdown',e=>{if(e.button)return;audioOn();st=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)});
    el.addEventListener('pointermove',e=>{if(!st)return;
      if(!gh){if(Math.hypot(e.clientX-st[0],e.clientY-st[1])<9)return;gh=el.cloneNode(true);gh.classList.add('drag');gh.style.width=el.offsetWidth+'px';document.body.append(gh);el.style.opacity=.3;mark(true);UI.sel=null;sfx('ui')}
      gh.style.left=e.clientX+'px';gh.style.top=e.clientY+'px';
      const b=$('#sheet .body'),r=b.getBoundingClientRect();if(e.clientY>r.bottom-30)b.scrollTop+=8;else if(e.clientY<r.top+30&&e.clientY>r.top-6)b.scrollTop-=8;
      const o=at(e.clientX,e.clientY);if(o!==over){if(over)over.classList.remove('hit');over=o;if(o)o.classList.add('hit')}});
    el.addEventListener('pointerup',e=>{if(!st)return;const d=!!gh,o=d&&at(e.clientX,e.clientY);end();
      if(!d)tap(k);else if(o&&o.dataset.slot!==undefined)slot(+o.dataset.slot,k);else if(o)same(k,o.dataset.k);
      drawSheet()});
    el.addEventListener('pointercancel',end);
  });
}
function dragWeapons(){dragCards({
  fit:(a,b)=>sameTier(a,b),
  same(k,b){const n=merge(k,b);if(n)merged(n);else{sfx('no');toast('Palier maximal')}syncSquad()},
  slot(i,k){if(S.eq[i]===k){const n=merge(k);if(n){S.eq[i]=n;fixEquip();merged(n)}else sfx('no')}else{equip(i,k);sfx('buy')}syncSquad()},
  tap(k){const a=UI.sel;UI.sel=null;
    if(a&&(a!==k||freeCount(k,-1)>1)&&sameTier(a,k)){this.same(a,k);return}
    sfx('ui');if(a!==k){UI.sel=k;toast('Touche une case du haut pour l\'équiper, ou une arme du même palier pour fusionner')}}})}
function dragPets(){const up=r=>{const n=mergePet(r);if(n!==null){sfx('merge');toast(PETS[n]+' !')}else sfx('no')};
  dragCards({same:k=>up(+k),slot(i,k){if(S.petEq[i]===+k)up(+k);else{equipPet(i,+k);sfx('buy')}},tap(k){toast(`${PETS[k]} : récolte ${pct(PMON[k])}`)}})}
// Cuisine : on glisse un plat d'un panier vapeur à l'autre ; les jumeaux s'éclairent pendant le geste
function dragDishes(){
  const box=$('#kitchen'),all=[...box.querySelectorAll('.dish')];
  for(const e of all){
    let st=null,over=null;const twin=o=>o&&o!==e&&o.dataset.r===e.dataset.r&&+e.dataset.r<DISH.length-1;
    const mark=v=>{for(const o of all)if(o!==e){o.parentNode.classList.toggle('can',v&&twin(o));o.parentNode.classList.toggle('dim',v&&!twin(o))}};
    e.addEventListener('pointerdown',ev=>{if(ev.button)return;audioOn();st=[ev.clientX,ev.clientY];e.setPointerCapture(ev.pointerId);e.parentNode.classList.add('up1');mark(true)});
    e.addEventListener('pointermove',ev=>{if(!st)return;e.style.transform=`translate(${ev.clientX-st[0]}px,${ev.clientY-st[1]}px) scale(1.15)`;
      const o=all.find(o=>{const b=o.parentNode.getBoundingClientRect();return o!==e&&ev.clientX>b.left&&ev.clientX<b.right&&ev.clientY>b.top&&ev.clientY<b.bottom});
      if(o!==over){if(over)over.parentNode.classList.remove('hit');over=o||null;if(o&&twin(o))o.parentNode.classList.add('hit')}});
    const end=ok=>{if(!st)return;const moved=e.style.transform;st=null;mark(false);e.style.transform='';e.parentNode.classList.remove('up1');const o=over;over=null;if(o)o.parentNode.classList.remove('hit');
      if(ok&&twin(o)){const n=mergeDish(+e.dataset.i,+o.dataset.i);if(n!==null){sfx('merge');toast(DISH[n]+' !');drawSheet()}}
      else if(ok&&!moved)toast(`${DISH[e.dataset.r]} : dégâts ${pct(FPOW(+e.dataset.r))}`)};
    e.addEventListener('pointerup',()=>end(true));e.addEventListener('pointercancel',()=>end(false));
  }
}
function merged(n){sfx('merge');toast(`<span style="width:calc(90*var(--k))">${weaponPic(n,100)}</span>${wname(n)} !`)}
function overModal(o){
  const back=[['Continuer','g',()=>{startStage();hud(true)}]];
  if(o.kind==='arena')modal(o.win?`<h2>Arène nettoyée !</h2><div class="big">${icon('jade')}+${o.jade}</div>${o.first?`<p>L'arène ${o.n+1} est ouverte : ses bambous sont plus solides.</p>`:''}`:`<h2>Temps écoulé !</h2><p>Il restait ${o.left} bambou${o.left>1?'s':''}. Récolte dans l'aventure, renforce ta bande, puis reviens.</p>`,
   o.win&&o.first&&arenaReady()?[['Arène suivante','g',()=>{startArena();hud(true)}],["Retour à l'aventure",'',back[0][2]]]:back);
  else if(o.kind==='hunt')modal(`<h2>${o.amber?'Belle chasse !':'Ils sont passés…'}</h2><p>Tu as tenu jusqu'à la vague ${o.wave}.</p><div class="big">${icon('ambre')}+${o.amber}</div>${S.amber>=RULES.petAmber?'<p>Tu peux invoquer un compagnon !</p>':''}`,back);
  else if(o.win)modal(`<h2>Dragon vaincu !</h2><div class="big">${icon('sceau')}+${o.seal}</div><p>Le prochain sera plus coriace : niveau ${S.raid}.</p>`,back);
  else modal(`<h2>Le dragon s'envole…</h2><p>Il lui restait ${Math.ceil(o.left*100)} % de vie.</p><div class="big">${icon('sceau')}+${o.seal}</div><p>Fusionne tes armes et achète des skins pour le battre.</p>`,back);
}
