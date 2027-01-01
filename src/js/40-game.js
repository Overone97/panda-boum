let VX=.87,VY=.49;                                     // pente du couloir à l'écran ; l'arène ronde est vue à plat
const MIDU=103;                                        // distance entre G.cam et le milieu de l'écran, en arène
function view(round){
  VX=round?1:.87;VY=round?0:.49;G.cv=0;G.round=round;G.pets=null;G.vis={};for(const p of G.pandas){p.u=p.v=undefined;p.goal=p.tgt=p.beam=null}
}
// Simulation : la bande avance, tire, récolte. Aucun affichage ici.
const G={mode:'stage',cam:0,trees:[],shots:[],throws:[],thief:null,thiefIn:25,pandas:[],aim:null,aimT:0,frenzy:0,gauge:0,time:0,cv:0,vis:{},round:false,cu:0,rad:0,clearT:0,timer:0,done:0,total:1,lvl:1,events:[],earn:0,earnT:0,over:null,ally:0};
const POS=[[45,6],[-28,-95],[-55,95],[-128,-4],[-20,0]];          // place des pandas dans la formation
const emit=(t,o)=>{G.events.push({t,...o});if(G.events.length>400)G.events.shift()};

function syncSquad(){
  fixEquip();
  for(let i=0;i<4;i++){
    const j=G.pandas.findIndex(p=>p.i===i);
    if(S.eq[i]&&j<0){G.pandas.push({i,cd:Math.random()*.4,kick:0,stun:0,born:G.time});if(i&&G.time)emit('recruit',{i})}
    if(!S.eq[i]&&j>=0)G.pandas.splice(j,1);
  }
  if(S.guest&&!G.guest||!G.guest!==!G.pandas.some(p=>p.i===4))joinGuest();
}
function addTree(u,v,hp,o={}){const t={u,v,hp,max:hp,shake:0,born:G.time,r:44,...o};G.trees.push(t);return t}
function startStage(){
  if(G.ar)pvpQuitte();if(G.duel)endDuel();if(G.ti)endTitan();
  if(G.round)view(false);
  G.mode='stage';G.nid=false;G.trees=[];G.shots=[];G.throws=[];G.done=0;G.clearT=0;G.timer=0;G.over=null;
  if(isBoss()){
    G.total=1;G.timer=RULES.bossTime;G.throwIn=3;
    addTree(G.cam+440,20,RULES.bossHp(S.s),{boss:world().boss,nuit:nightLap(),r:95});emit('boss',{});
  }else{
    // Étapes déjà écrasées : deux fois moins de bambous, pour revenir vite après une renaissance
    const easy=G.pandas.length&&wMult(wpn(eqOf(G.pandas[0].i)||'sarbacane_0').r)*hitDamage()*speedMult()>RULES.hp(S.s)*4;G.total=easy?6:RULES.trees;
    for(let i=0;i<G.total;i++)addTree(G.cam+290+Math.floor(i/4)*112+(i%4)*20+rand(-28,28),clamp([-165,-28,108,245][i%4]+(Math.floor(i/4)%2?34:-16)+rand(-26,26),-185,295),RULES.hp(S.s));
    if(embuscade()){const L=FOES[WORLDS.indexOf(world())],l=G.trees.slice(0,easy?2:EMB.n);
      // Ils jaillissent des premiers bambous, plantés un peu plus loin : le combat se passe à découvert
      for(const t of G.trees)t.u+=l.includes(t)?300:210;
      for(const t of l){Object.assign(t,{mob:true,foe:L[0],sp:L[2]*1.25,cd:rand(.2,1)});if(L[0]==='sucre')t.pap=0}
      // Annoncée une seule fois par sorte de dragon : ensuite, on les reconnaît
      const vus=S.embV=S.embV||[];if(!vus.includes(L[0])){vus.push(L[0]);emit('embuscade',{foe:L[0]})}}
  }
}
function startRaid(){
  G.mode='raid';G.trees=[];G.shots=[];G.throws=[];G.thief=null;G.done=0;G.total=1;G.timer=RULES.raidTime;G.clearT=0;G.throwIn=4;G.over=null;
  G.lvl=raidStart();G.won=0;G.seal=0;G.nextIn=0;S.raidN++;S.weekN++;raidBoss();
}
// Raid : chaque dragon vaincu revient plus fort, avec une minute neuve, jusqu'à celui qui résiste
// Fin du raid, par le temps ou par le bouton Sortir : les sceaux gagnés restent
function raidEnd(){const b=G.trees.find(t=>t.boss);S.seal++;G.over={kind:'raid',win:G.won>0,won:G.won,lvl:G.lvl,seal:G.seal+1,left:b?Math.max(0,b.hp/b.max):1}}
const raidStart=()=>Math.max(1,S.raid-RULES.raidBack);
function raidBoss(){G.throwIn=3;G.timer=RULES.raidTime;addTree(G.cam+440,20,RULES.raidHp(G.lvl),{boss:'dragon',lvl:G.lvl,r:100});emit('boss',{})}
// Mode « Jouer » : une arène, un nombre fixe de bambous, 60 secondes. C'est la source de jade.
// Les améliorations en bambou comptent : si l'on échoue, on retourne récolter pour devenir plus fort.
function startArena(n=S.arena){
  view(true);G.mode='arena';G.trees=[];G.shots=[];G.throws=[];G.thief=null;G.lvl=n;G.done=0;G.total=RULES.arenaTrees(n);G.timer=RULES.arenaTime;G.clearT=0;G.over=null;
  // Clairière ronde : la bande démarre au milieu, les bambous l'entourent
  G.cu=G.cam+MIDU;G.rad=300+5.5*G.total;
  for(let gap=100,k=0;G.trees.length<G.total;k++){
    if(k>400){k=0;gap-=8}
    const a=Math.random()*6.283,d=165+(G.rad-215)*Math.random()**.7,u=G.cu+Math.cos(a)*d,v=Math.sin(a)*d;
    if(G.trees.every(t=>Math.hypot(t.u-u,t.v-v)>gap))addTree(u,v,RULES.arenaHp(n));
  }
  emit('arena',{n});
}
function winArena(){
  const n=G.lvl,first=n===S.arena,j=first?RULES.arenaJade(n):Math.round(RULES.arenaJade(n)/2);
  if(first){S.arena++;if(n%5===0)giveBox()}else S.arenaN++;
  S.jade+=j;noteJade('jouer');daily('arena');passXp(first?PASS.arena:PASS.replay);G.over={kind:'arena',win:true,jade:j,n,first};
}
// Mine : des galeries de cristaux de plus en plus durs, pendant une minute. Les gains tombent galerie par galerie.
function startMine(){
  G.mode='mine';G.trees=[];G.shots=[];G.throws=[];G.thief=null;G.timer=RULES.mineTime;G.clearT=0;G.over=null;G.lvl=mineStart();G.dug=0;G.rich=0;S.mineN++;passXp(PASS.mine);
  gallery();emit('mine',{});
}
function gallery(){
  const n=RULES.mineRocks;G.done=0;G.total=n;
  for(let i=0;i<n;i++)addTree(G.cam+300+Math.floor(i/3)*125+rand(-18,18),[-130,45,215][i%3]+(i>2?-45:0)+rand(-15,15),RULES.mineHp(G.lvl),{rock:true});
}
function endMine(){const n=G.lvl-1,rec=G.dug>0&&n>S.mine;if(rec)S.mine=n;G.over={kind:'mine',win:G.dug>0,jade:G.dug,gold:G.rich,n,rec}}
// Chasse : la bande défend un château. Les ennemis arrivent de partout ; le premier qui touche les murs met fin à la partie.
// Pas de limite d'entrées : on reprend toujours à la vague perdue, et chaque vague ne paie qu'une fois.
const WALL=104;
function startHunt(){
  view(true);G.mode='hunt';G.trees=[];G.shots=[];G.throws=[];G.thief=null;G.timer=0;G.clearT=0;G.over=null;G.amber=0;G.jade=0;G.won=0;G.shield=castleLv('b');G.towerIn=1;
  G.cu=G.cam+MIDU;G.rad=455;huntWave();
}
function huntWave(){
  const w=G.wave=S.hunt,king=w%10===0,n=king?Math.ceil(RULES.huntCount(w)*.6):RULES.huntCount(w),open=FOES.filter(f=>w>=f[3]),a0=Math.random()*6.283,run=1+Math.min(.5,w*.012);
  const foe=(f,a,d,o)=>addTree(G.cu+Math.cos(a)*d,Math.sin(a)*d*1.12,RULES.huntHp(w)*f[1]*(o.k||1),{mob:true,foe:f[0],sp:f[2]*run*(o.v||1)*rand(.92,1.08),...o});
  // L'angle d'or répartit les arrivées tout autour du château
  for(let i=0;i<n;i++)foe(i%3===2?open[open.length-1]:pick(open),a0+i*2.4,640+i*(king?60:44),{});
  if(king){foe([CHEFS[(w/10-1)%CHEFS.length],1,30],a0+1,660,{king:true,k:RULES.kingHp,r:80})}
  G.done=0;G.total=alive().length;emit('wave',{n:w,king,neuf:!king&&S.huntW<w?FOES.find(f=>f[3]===w):null});
}
function waveWon(){
  const w=G.wave,day=!S.huntN,a=RULES.huntAmber(w)+(day?RULES.huntBonus:0),j=RULES.huntJade(w);
  G.amber+=a;S.amber+=a;G.jade+=j;S.jade+=j;noteJade('chasse');G.won++;S.huntN++;passXp(PASS.hunt+(day?PASS.huntDay:0));S.hunt=w+1;if(w%10===0)giveBox();S.huntW=Math.max(S.huntW,w);huntWave();
}
function moveFoes(dt){
  const slow=trapPow();
  for(const t of alive()){
    // Au pied du mur, il s'arrête et mord : le château tombe quand les crocs se ferment, donc on peut encore l'abattre pendant son élan
    let croc=false;const mur=mord(t,dt,()=>croc=true);
    if(!mur){
    const du=t.u-G.cu,d=Math.hypot(du,t.v)||1,[gv,gc]=t.king?[1,0]:geste(t,dt,d),q=t.sp*(d<340?1-slow:1)*dt,v=q*gv,c=q*gc,dv=t.v;t.u-=du/d*v-dv/d*c;t.v-=dv/d*v+du/d*c;
    if(d<WALL+(t.king?26:0)){t.att=0;t.roule=false}
    }
    if(croc){
      if(G.shield>0){G.shield--;emit('shield',{});for(const x of alive()){const a=x.u-G.cu,l=Math.hypot(a,x.v)||1;if(l<420){const k=Math.max(1,430/l);x.u=G.cu+a*k;x.v*=k;x.att=undefined}}return}
      emit('breach',{u:t.u,v:t.v});G.over={kind:'hunt',win:false,amber:G.amber,jade:G.jade,wave:G.wave,won:G.won};return;
    }
  }
  if(castleLv('t')&&(G.towerIn-=dt)<=0){
    const t=alive().filter(inRange).sort((a,b)=>Math.hypot(a.u-G.cu,a.v)-Math.hypot(b.u-G.cu,b.v))[0];
    if(t){G.towerIn=.7;G.shots.push({p:0,w:'sarbacane',r:3,a:{u:G.cu,v:0},m:[0,-205],t,q:0,d:flatDps()*towerPow()*.7,crit:false,bend:20})}
  }
}

// Renfort : le panda roux, ou le Phénix pendant la saison (Alan, 31 décembre 2026), avec les mêmes règles. Il survole la bande et tire comme les quatre pandas réunis. Son temps ne s'écoule que dans l'aventure
function callAlly(){
  if(G.mode!=='stage'||G.ally>0||!allyReady())return false;
  if(S.allyLeft>0){G.ally=S.allyLeft;S.allyLeft=0}else{G.ally=RULES.allyTime;S.allyS--;S.allyN++}
  G.allyAge=0;G.allyCd=.9;G.allyPos=null;emit('ally',{});return true;
}
// La case du renfort : activée, il vient tout seul ; coupée, il repart et le temps qui restait est gardé
function toggleAlly(){
  S.allyOn=!S.allyOn;if(S.allyOn){tickAlly();callAlly()}else if(G.ally>.7){S.allyLeft=G.ally>2?G.ally:0;G.ally=.7}
  return S.allyOn;
}
function stepAlly(dt){
  G.ally-=dt;G.allyAge+=dt;G.allyCd-=dt;
  const m=G.mid||{u:G.cam,v:0},a=G.allyPos=G.allyPos||{u:m.u-60,v:m.v},k=Math.min(1,dt*2.2);a.u+=(m.u-40-a.u)*k;a.v+=(m.v*.6-a.v)*k;
  if(G.allyCd>0||G.ally<.7)return;
  const t=alive().filter(inRange).sort((x,y)=>(y.boss?1:0)-(x.boss?1:0)||Math.hypot(x.u-m.u,x.v-m.v)-Math.hypot(y.u-m.u,y.v-m.v))[0];
  if(!t){G.allyCd=.1;return}
  const crit=Math.random()<critRate();G.allyCd=RULES.allyRate;G.allyT=t;
  G.shots.push({p:0,ally:1,w:'sarbacane',r:7,a:{u:a.u,v:a.v},m:S.sk?[a.f<0?-24:24,-318]:[a.f<0?-70:70,-245],t,q:0,d:bandDps()*RULES.allyRate*(crit?critMult():1)*(G.frenzy>0?RULES.frenzyMult:1),crit,bend:10});emit('allyFire',{});
}
const alive=()=>G.trees.filter(t=>t.hp>0);
// Chaque panda vit sa vie : il choisit un bambou, s'en approche, tourne autour, puis passe au suivant,
// sans jamais s'éloigner de la tribu. Positions en unités du monde ; la caméra suit la bande en douceur.
// Place de chaque compagnon autour de son panda, à l'écran : derrière lui, puis dessous
const PETOU=[[78,6],[30,56],[108,58]];
const VMIN=-190,VMAX=300,LEASH=230,SIGHT=600;
const pandaAt=p=>({u:p.u===undefined?G.cam+POS[p.i][0]:p.u,v:p.v===undefined?POS[p.i][1]:p.v});
const REACH={sarbacane:215,riz:130,baguettes:200,patate:165,jaderay:185,fusee:225,dragon:150,yin:215,yang:190};
function chooseTarget(p,L){
  const o=G.pandas.filter(x=>x!==p),m=G.mid||{u:G.cam,v:0};let best=null,bd=1e9;
  for(const t of L){
    if(!inRange(t))continue;
    if(G.mode==='hunt'){const d=Math.hypot(t.u-G.cu,t.v)/(t.sp||50)*50+Math.hypot(t.u-p.u,t.v-p.v)*.25+o.filter(x=>x.goal===t).length*90;if(d<bd){bd=d;best=t}continue}
    // Le plus proche d'abord, en évitant le bambou déjà pris par un autre
    const d=Math.hypot(t.u-p.u,(t.v-p.v)*1.1)+(G.round?0:Math.max(0,t.u-m.u)*.35)+o.filter(x=>x.goal===t).length*(t.boss?0:95);
    if(d<bd){bd=d;best=t}
  }
  return best;
}
function moveSquad(dt){
  const L=alive(),st=G.steer,P=G.pandas,sp=1+petSum(PMOVE);if(!P.length)return;
  P.sort((a,b)=>a.i-b.i);
  for(const p of P)if(p.u===undefined){p.u=G.cam+POS[p.i][0];p.v=POS[p.i][1];p.vu=p.vv=0}
  const m=G.mid={u:P.reduce((a,p)=>a+p.u,0)/P.length,v:P.reduce((a,p)=>a+p.v,0)/P.length};
  P.forEach((p,n)=>{
    p.hold=Math.max(0,(p.hold||0)-dt);p.think=(p.think||0)-dt;
    let gu,gv,fast=205;if(p.ko&&p.ko.k!==1){p.vu=p.vv=0;p.run=false;return}
    if(G.mode==='titan'&&!st){const w=G.time*.45;gu=G.cu+Math.sin(w)*150+POS[p.i][0]*1.15;gv=340+Math.cos(w*1.3)*45+POS[p.i][1]*.95;p.goal=null}
    else if(st){
      // Le chef suit le doigt, la tribu l'entoure
      const c=P[0];if(!n){gu=G.cam+st.u;gv=st.v}else{gu=c.u+(POS[p.i][0]-POS[0][0])*.95;gv=c.v+(POS[p.i][1]-POS[0][1])*.95}
      fast=440;p.goal=null;p.think=0;
    }else{
      if(!p.goal||p.goal.hp<=0||p.think<=0||!G.trees.includes(p.goal)){
        const t=chooseTarget(p,L);p.think=rand(1.6,3.2);
        if(t!==p.goal||!p.side)p.side=Math.random()<.5?-1:1;else p.side=-p.side;
        p.goal=t;p.arc=p.side*rand(.25,.95);p.far=rand(.85,1.12);
      }
      const t=p.goal,w=eqOf(p.i)?wpn(eqOf(p.i)).t:'sarbacane';
      if(t){
        const d=(t.boss?Math.max(365,REACH[w]+160):REACH[w])*p.far;
        // Une embuscade se combat de face : la bande tient sa place au lieu de reculer devant les dragons
        const face=t.mob&&G.mode==='stage';
        gu=t.u-Math.cos(p.arc)*d;gv=t.v+Math.sin(p.arc)*d*.8;if(face){gu=Math.max(gu,Math.min(p.u,m.u+40));if(Math.hypot(t.u-p.u,t.v-p.v)<d)gv=p.v}
        // Dans l'arène, il tire depuis l'intérieur de la clairière, où que soit le bambou
        if(G.round){const b=Math.atan2(m.v*.4-t.v,G.cu*.6+m.u*.4-t.u)+p.arc*.7;gu=t.u+Math.cos(b)*d*.8;gv=t.v+Math.sin(b)*d*.8}
        // Chasse : il se place entre le château et l'ennemi
        if(G.mode==='hunt'){const b=Math.atan2(t.v,t.u-G.cu)+p.side*.28;gu=G.cu+Math.cos(b)*195;gv=Math.sin(b)*195}
      }else if(G.mode==='hunt'){gu=G.cu+Math.cos(p.i*1.57+.8)*195;gv=Math.sin(p.i*1.57+.8)*195}
      else{gu=m.u+150;gv=POS[p.i][1]}
      if((G.round?Math.hypot(gu-p.u,gv-p.v):gu-p.u)>260)fast=400;
      // La laisse : personne ne quitte la tribu
      const lu=gu-m.u,lv=gv-m.v,l=Math.hypot(lu,lv);if(t&&l>LEASH&&P.length>1&&G.mode!=='hunt'){gu=m.u+lu/l*LEASH;gv=m.v+lv/l*LEASH}
    }
    if(!G.round){gu=clamp(gu,G.cam-330,G.cam+520);gv=clamp(gv,VMIN,VMAX)}
    // Il a mangé le piment : il court en rond, sans tirer
    if(G.mode==='titan'){gu=clamp(gu,G.cu-400,G.cu+400);gv=clamp(gv,215,525)}
    if(p.ko){const a=G.time*4.2+p.i*1.6;gu=m.u+Math.cos(a)*150;gv=clamp(m.v+Math.sin(a)*110,VMIN,VMAX);fast=430}
    // Écart entre pandas et contournement des bambous
    let pu=0,pv=0;
    for(const o of P)if(o!==p){const du=p.u-o.u,dv=p.v-o.v,d=Math.hypot(du,dv)||1;if(d<172){const k=(172-d)/172;pu+=du/d*k*430;pv+=(dv/d||(n%2?1:-1))*k*430}}
    for(const t of L)if(!t.mob){const du=p.u-t.u,dv=p.v-t.v,d=Math.hypot(du,dv)||1,min=t.r+30;if(d<min+26){const k=(min+26-d)/26;pu+=du/d*k*230;pv+=dv/d*k*230}}
    // On contourne le château, on ne le traverse pas
    if(G.mode==='hunt'){const a=p.u-G.cu,b=p.v,l=Math.hypot(a,b)||1;if(l<165){const k=(165-l)/60*420;pu+=a/l*k;pv+=b/l*k}if(l<240&&((gu-G.cu)*a+gv*b)<0){const q=(gu-G.cu)*-b+gv*a>0?1:-1;pu+=-b/l*q*300;pv+=a/l*q*300}}
    const du=gu-p.u,dv=gv-p.v,d=Math.hypot(du,dv),max=fast*sp,s=p.hold>0&&!st||p.stun>0?0:d<14?0:Math.min(max,d*3.2);
    // Accélération progressive : le mouvement est souple, jamais saccadé
    const k=Math.min(1,dt*(st?10:5.5));
    p.vu+=((d?du/d*s:0)+pu-p.vu)*k;p.vv+=((d?dv/d*s:0)+pv-p.vv)*k;
    p.u+=p.vu*dt;p.v+=p.vv*dt;
    if(G.round){const a=p.u-G.cu,b=p.v,l=Math.hypot(a,b),R=G.rad-30;if(l>R){p.u=G.cu+a/l*R;p.v=b/l*R}}else p.v=clamp(p.v,VMIN,VMAX);
    p.run=Math.hypot(p.vu,p.vv)>(p.run?22:46);
  });
  // Les compagnons trottinent derrière
  G.pets=G.pets||[{},{},{}];
  // Chacun a son panda : il part quand il est trop loin, s'arrête près de lui, regarde où il va, et garde ses distances avec les autres
  G.pets.forEach((q,i)=>{const p=P[(i*2+1)%P.length],bas=G.round?1e9:VMAX+22,[ex,ey]=PETOU[i],gu=p.u-(p.face||1)*ex/VX,gv=Math.min(bas,p.v+ey-(p.face||1)*ex/VX*VY);
    if(q.u===undefined||Math.hypot(q.u-gu,q.v-gv)>600){q.u=gu;q.v=gv;q.vu=q.vv=0}
    let du=gu-q.u,dv=gv-q.v;const d=Math.hypot(du,dv);q.go=d>(q.go?20:62);
    const s=q.go?Math.min(560,70+d*2.1):0;let wu=d?du/d*s:0,wv=d?dv/d*s:0;
    for(const o of [...G.pets.filter((z,j)=>S.petEq[j]!==null&&S.petEq[j]!==undefined),...P]){if(o===q||o.u===undefined)continue;
      const a=(q.u-o.u)*VX,b=(q.v-o.v-(q.u-o.u)*VY)*1.5,l=Math.hypot(a,b);if(l<62&&l>.1){const f=(62-l)*5;wu+=a/l*f/VX;wv+=b/l*f+a/l*f/VX*VY}}
    const k=Math.min(1,dt*7);q.vu=(q.vu||0)+(wu-(q.vu||0))*k;q.vv=(q.vv||0)+(wv-(q.vv||0))*k;q.u+=q.vu*dt;q.v=Math.min(bas,q.v+q.vv*dt);
    const w=Math.hypot(q.vu,q.vv);q.run=w>(q.run?16:34);if(Math.abs(q.vu)>24)q.face=q.vu<0?-1:1;
    // Le pas suit la distance parcourue : les pattes ne glissent pas, et ne s'affolent pas non plus
    q.pas=((q.pas||0)+(q.run?clamp(w/PETPAS[S.petEq[i]||0],1.3,3.1)*dt:0))%1});
  // Caméra : zone morte puis glissement lent, seulement le long du chemin
  if(G.mode==='titan'){G.cam=G.cu-MIDU;G.cv=0}else if(G.round){
    const e=G.mode==='hunt'?0:Math.max(0,G.rad-210);
    vise('cam',G.cu-MIDU+clamp(m.u-G.cu,-e,e)*.9,dt);vise('cv',clamp(m.v,-e,e)*.9,dt);
  }else vise('cam',m.u+22,dt,1);
}
// La caméra glisse comme sur un rail : elle part, accélère et s'arrête toujours en douceur, sans à-coup d'une étape à l'autre.
// Sur le chemin (avant = 1), elle ne revient en arrière que si la bande recule franchement
function vise(k,w,dt,avant){
  const c=G.vis[k]=G.vis[k]||{to:G[k],v:0},O=1.9;if(Math.abs(c.at-G[k])>.01){c.to=G[k];c.v=0}
  if(w>c.to+14)c.to=w-14;else if(w<c.to-(avant?150:14))c.to=w+(avant?150:14);
  const d=c.to-G[k];c.v+=(d*O*O-2*O*c.v)*dt;
  // Presque arrivée : elle s'arrête là, au lieu de ramper d'un point à la fois
  if(Math.abs(c.v)<3&&Math.abs(d)<4)c.v=0;else G[k]+=c.v*dt;c.at=G[k];
}
const inRange=t=>t.cache?false:t.titan?true:G.mode==='hunt'?Math.hypot(t.u-G.cu,t.v)<560:G.round?Math.hypot(t.u-(G.mid||{u:G.cu}).u,t.v-(G.mid||{v:0}).v)<SIGHT:t.u-G.cam<SIGHT;
function target(p){
  let best=null,bd=1e9;
  if(G.aimT<=0&&p.goal&&p.goal.hp>0&&inRange(p.goal)&&G.trees.includes(p.goal))return p.goal;
  for(const t of G.trees){
    if(t.hp<=0||!inRange(t))continue;
    const d=G.aimT>0&&G.aim?Math.hypot(t.u-G.aim.u,t.v-G.aim.v):(a=>Math.hypot(t.u-a.u,(t.v-a.v)*(G.steer?1:.6)))(pandaAt(p));
    if(d<bd){bd=d;best=t}
  }
  return best;
}
// Raid et chasse : seule la puissance permanente compte
const flatMode=()=>G.mode==='titan'||G.mode==='raid'||G.mode==='hunt'||G.mode==='pagode'||G.mode==='eveil';
function fire(p,extra){
  let t=eqOf(p.i)&&target(p);if(!t||p.stun>0||p.ko)return false;
  const w=wpn(eqOf(p.i));
  if(w.t==='fusee'&&G.aimT<=0&&!flatMode()){const c=n=>alive().filter(x=>Math.hypot(x.u-n.u,x.v-n.v)<170).length;t=alive().filter(inRange).sort((a,b)=>c(b)-c(a))[0]}
  const T=WTYPES[w.t],sp=flatMode()?1:speedMult(),raw=RULES.baseRate*sp*T.rate*wRate(w.r),over=Math.max(1,raw/RULES.maxRate);
  let d=hitDamage(flatMode())*wMult(w.r)*T.k*over;
  const crit=Math.random()<critRate();if(crit)d*=critMult();
  const a=pandaAt(p),r=w.r;p.kick=1;p.tgt=t;d*=(p.i<4?1+starBonus(S.star[p.i]):guestMult())*yyMult(w.t)*pagHit(w.t)*carteArme(w.t);if(G.ti)d*=(TFAIBLE[G.ti.w.weak].includes(w.t)?TITAN.weak:1)*(extra?TITAN.tapK:1);
  if(w.t==='jaderay'){
    // Rayon : touche tout ce qui se trouve sur la ligne panda → cible
    const X=o=>o.u*VX,Y=o=>o.v-o.u*VY,ax=X(a),ay=Y(a),dx=X(t)-ax,dy=Y(t)-ay,n=Math.hypot(dx,dy)||1;
    p.beam={t,till:G.time+.5,r};
    for(const o of alive().filter(inRange)){const ex=X(o)-ax,ey=Y(o)-ay;if(o===t||(ex*dx+ey*dy>0&&Math.abs(ex*dy-ey*dx)/n<46+r*3))hit(o,d*(o.boss&&!o.titan?T.boss:1),crit)}
    emit('burn',{u:t.u,v:t.v,r,big:!!t.boss});
  }else if(w.t==='riz'){
    const l=alive().filter(inRange).sort((x,y)=>Math.hypot(x.u-t.u,x.v-t.v)-Math.hypot(y.u-t.u,y.v-t.v)).slice(0,3);
    for(let i=0;i<5;i++)G.shots.push({p:p.i,w:w.t,r,a,t:l[i%l.length],q:-i*.03,d,crit,bend:(i-2)*34});
  }else G.shots.push({p:p.i,w:w.t,r,a,t,q:0,d,crit,bend:w.t==='patate'?70:w.t==='fusee'?rand(-60,60):rand(-14,14)});
  if(!extra)emit('fire',{p:p.i,w:w.t,r:w.r});
  return true;
}
function hit(t,d,crit){
  if(t.titan){titanBlesse(d*G.ti.k,crit);return}
  if(t.hp<=0)return;
  if(S.sk)d=carteHit(t,d);if(t.mob)d=encaisse(t,d);if(t.boss&&G.atk&&G.atk.st==='sonne')d*=ATKR.mult;t.hp-=d;t.shake=1;if(G.time-(t.ht===undefined?-9:t.ht)>.5)t.ht=G.time;emit('hit',{u:t.u,v:t.v,d,crit,boss:!!t.boss,tr:t});
  if(t.hp<=0)kill(t);
  if(S.sk&&t.hp<=0&&!t.boss)carteCoupe();
}
function gain(g,u,v,n){S.gold+=g;G.earn+=g;emit('loot',{u,v,g,n})}
function kill(t){
  t.dead=G.time;G.done++;
  if(t.mob&&G.mode==='stage'){scission(t);S.cut++;daily('cut');gain(RULES.gold(S.s)*goldMult()*(t.foe==='braise2'?.3:1),t.u,t.v,5);emit('thief',{u:t.u,v:t.v,mob:1,foe:t.foe});return}
  if(t.mob){scission(t);emit(t.king?'bossdead':'thief',{u:t.u,v:t.v,mob:1,foe:t.foe});if(!alive().length)G.mode==='pagode'?pagWon():waveWon();return}
  if(t.rock){
    const g=RULES.mineGold(G.lvl)*goldMult();G.rich+=g;gain(g,t.u,t.v,4);emit('rock',{u:t.u,v:t.v});
    if(!alive().length){const j=G.dug?RULES.mineStep:RULES.mineJade(G.lvl);G.dug+=j;S.jade+=j;noteJade('mine');G.keep=true;emit('jade',{u:t.u,v:t.v,n:3});G.lvl++;gallery()}
    return;
  }
  if(G.mode==='arena'){S.cut++;daily('cut');gain(RULES.gold(S.s)*goldMult(),t.u,t.v,3);emit('cut',{u:t.u,v:t.v});return}
  if(t.boss){
    if(G.mode==='eveil'){eveilWon(t);return}
    if(G.mode==='raid'){const n=raidPay(G.lvl);S.seal+=n;G.seal+=n;if(!G.won++)passXp(PASS.raid);if(G.lvl===S.raid){if(S.raid%5===0)giveBox();S.raid++}G.lvl++;G.nextIn=RULES.raidNext;G.throws=[];emit('bossdead',{u:t.u,v:t.v,foe:'dragon'});emit('seal',{u:t.u,v:t.v,n});return}
    // Du bambou doré à chaque victoire ; le jade ne vient qu'à la première (voir firstJade)
    gain(RULES.bossGold(S.s)*goldMult(),t.u,t.v,34);S.cut+=20;daily('boss');
    emit('bossdead',{u:t.u,v:t.v,foe:t.boss});return;
  }
  S.cut++;daily('cut');gain(RULES.gold(S.s)*goldMult(),t.u,t.v,5);emit('cut',{u:t.u,v:t.v});
}
function land(s){
  const t=s.t;emit('impact',{u:t.u,v:t.v,w:s.w,r:s.r});carteLand(s);
  if(t.titan){hit(t,s.d,s.crit);return}
  const area=(r,d)=>{for(const x of alive())if(Math.hypot(x.u-t.u,x.v-t.v)<r)hit(x,x===t?d*1.4:d,s.crit)};
  if(s.w==='patate')area(135,s.d);
  else if(s.w==='fusee')area(170,s.d*.9);
  else if(s.w==='dragon'){area(120,s.d);if(t.hp<=0){const n=alive().filter(x=>(G.round||x.u>=t.u-40)).sort((a,b)=>Math.hypot(a.u-t.u,a.v-t.v)-Math.hypot(b.u-t.u,b.v-t.v)).slice(0,2);for(const x of n)hit(x,s.d*1.2,s.crit)}}
  else if(s.w==='yang'){area(150,s.d*.9);if(t.boss||t.king)hit(t,s.d*.4,false)}
  else if(s.w==='yin'){
    // Le croissant saute d'ennemi en ennemi ; seul face à un boss, il le coupe deux fois
    hit(t,s.d,s.crit);const seen=[...(s.seen||[]),t],n=seen.length<4&&alive().filter(x=>!seen.includes(x)&&inRange(x)&&Math.hypot(x.u-t.u,x.v-t.v)<330).sort((a,b)=>Math.hypot(a.u-t.u,a.v-t.v)-Math.hypot(b.u-t.u,b.v-t.v))[0];
    if(n)G.shots.push({p:s.p,w:'yin',r:s.r,a:{u:t.u,v:t.v},m:[0,-60],t:n,q:0,d:s.d*.85,crit:s.crit,bend:40,seen});else if(seen.length<2)hit(t,s.d*.8,false);
  }
  else if(s.w==='baguettes'){
    hit(t,s.d,s.crit);
    const l=alive().filter(x=>x!==t&&(G.round?Math.hypot(x.u-t.u,x.v-t.v)<170:x.u>=t.u-20&&x.u<t.u+300&&Math.abs(x.v-t.v)<75)).sort((a,b)=>a.u-b.u).slice(0,2);
    for(const x of l)hit(x,s.d,s.crit);
    if(t.boss)hit(t,s.d*.8,false);
  }else hit(t,s.d,s.crit);
}
// Le doigt : vise, déclenche une salve, remplit la jauge de fringale
let tapWin=[];
// Changer de partie (saison, sauvegarde en ligne) : rien de ce qui est en cours ne suit. L'horloge G.time ne revient jamais en arrière :
// les touchers, les images et les pandas gardent leur heure, et une horloge remise à zéro bloquait la fringale (Alan, 31 décembre 2026)
function changeScene(){
  tapWin=[];Object.assign(G,{earn:0,earnT:0,thief:null,thiefIn:25,atk:null,echo:null,aim:null,aimT:0,steer:null,frenzy:0,gauge:0,ally:0,guest:null,shots:[],throws:[],pandas:[],over:null});
  syncSquad();startStage();G.events=G.events.filter(e=>e.t==='boss');
}
function tap(u,v){
  if(G.over)return;if(G.ar){pvpTap(u,v);return}if(G.duel){G.duel.fast=3;return}
  if(atkTap(u,v))return;if(G.ti){titanTap(u,v);return}
  for(const c of G.throws)if(Math.hypot(c.u-u,c.v-v)<92){c.gone=true;emit('parry',{u:c.u,v:c.v});const b=alive()[0];if(b)hit(b,b.max*.02,true);return}
  if(G.thief&&Math.hypot(G.thief.u-u,G.thief.v-34-v)<100){
    const m=G.thief;m.hp--;m.hurt=1;emit('impact',{u:m.u,v:m.v-30,w:'sarbacane'});
    if(m.hp<=0){gain(RULES.gold(S.s)*goldMult()*14,m.u,m.v,20);if(Math.random()<.35){S.jade+=3;noteJade('voleur');emit('jade',{u:m.u,v:m.v,n:3})}emit('thief',{u:m.u,v:m.v});G.thief=null}
    return;
  }
  G.aim={u,v};G.aimT=1.6;S.taps++;
  tapWin=tapWin.filter(x=>G.time-x<1);if(tapWin.length>=14)return;tapWin.push(G.time);
  for(const p of G.pandas)fire(p,true);
  emit('tap',{u,v});
  if(G.frenzy<=0){G.gauge+=fringP()/45;if(G.gauge>=1){G.gauge=0;G.frenzy=fringT();daily('frenzy');emit('frenzy',{})}}
}
function step(dt){
  G.time+=dt;if(G.ar){if(!G.over)pvpStep(dt);return}if(G.duel){if(!G.over)duelStep(dt);return}
  if(G.pandas.length!==squad()+(G.guest?1:0))syncSquad();
  if(G.over)return;
  if(G.guest)guestStep(dt);G.aimT-=dt;
  if(G.frenzy>0)G.frenzy-=dt;else G.gauge=Math.max(0,G.gauge-dt*.045);
  if(G.mode==='stage')G.earnT+=dt;else G.earn=G.earnT=0;if(G.earnT>=20){S.gps=S.gps?S.gps*.6+G.earn/G.earnT*.4:G.earn/G.earnT;G.earn=0;G.earnT=0}
  const L=alive();
  if(G.mode==='hunt'){moveFoes(dt);if(G.over)return}
  if(G.mode==='pagode')moveGuards(dt);else if(G.mode==='stage'&&!isBoss()&&embuscade())moveEmbuscade(dt);
  moveSquad(dt);if(G.ti)titanStep(dt);
  const sp=flatMode()?1:speedMult(),fz=G.frenzy>0?RULES.frenzyMult:1;
  for(const p of G.pandas){
    if(!eqOf(p.i))continue;
    p.stun=Math.max(0,p.stun-dt);p.kick=Math.max(0,p.kick-dt*7);p.cd-=dt;
    if(p.cd<=0){const r=Math.min(RULES.maxRate,weaponRate(eqOf(p.i),flatMode()))*fz;p.cd=fire(p)?1/r:.08}
  }
  tickAlly();if(S.allyOn&&!(G.ally>0)&&allyReady())callAlly();
  if(G.ally>0&&G.mode==='stage')stepAlly(dt);stepDore(dt);stepCartes(dt);
  for(const s of G.shots){const dist=Math.max(60,Math.hypot(s.t.u-s.a.u,s.t.v-s.a.v));s.q+=dt*900/dist;if(s.q>=1){s.gone=true;if(s.t.hp>0)land(s);else{const n=alive().filter(inRange)[0];if(n&&Math.hypot(n.u-s.t.u,n.v-s.t.v)<170){s.t=n;land(s)}}}}
  G.shots=G.shots.filter(s=>!s.gone);
  for(const t of G.trees)t.shake=Math.max(0,t.shake-dt*6);
  G.trees=G.trees.filter(t=>t.hp>0||G.time-t.dead<.5);
  // Boss : il lance des noix de coco, un doigt suffit pour les éclater
  const b=L.find(t=>t.boss);
  atkStep(dt,b&&inRange(b)?b:null);
  if(b&&!b.titan&&inRange(b)&&(!G.atk||G.atk.st==='attend')){G.throwIn-=dt;if(G.throwIn<=0){G.throwIn=G.mode==='raid'||G.mode==='eveil'?2.4:3.4;const p=pick(G.pandas),a=pandaAt(p);p.hold=1.8;G.throws.push({p,q:0,su:b.u,sv:b.v-60,tu:a.u,tv:a.v-40,u:b.u,v:b.v})}}
  for(const c of G.throws){c.q+=dt/1.7;c.u=c.su+(c.tu-c.su)*c.q;c.v=c.sv+(c.tv-c.sv)*c.q-Math.sin(c.q*Math.PI)*90;if(c.q>=1&&!c.gone){c.gone=true;const a=pandaAt(c.p);if(Math.hypot(a.u-c.tu,a.v-40-c.tv)<75){c.p.stun=2.2;emit('stun',{p:c.p.i})}else emit('dodge',{u:c.tu,v:c.tv})}}
  G.throws=G.throws.filter(c=>!c.gone);
  if(G.mode==='stage'&&!isBoss()){
    if(G.thief){const m=G.thief;m.hurt=Math.max(0,m.hurt-dt*5);m.u=G.cam+m.off;m.off-=dt*115;if(m.off<-520)G.thief=null}
    else if((G.thiefIn-=dt)<=0){G.thiefIn=rand(35,60);G.thief={u:G.cam+720,off:720,v:rand(190,250),hp:3,hurt:0};emit('thiefIn',{})}
  }else G.thief=null;
  if(G.nextIn>0&&(G.mode==='raid'||G.mode==='pagode'||G.mode==='eveil')&&(G.nextIn-=dt)<=0){G.mode==='raid'?raidBoss():G.mode==='eveil'?eveilBoss():pagFloor();return}
  if(G.timer>0&&L.length){
    if(!b||inRange(b))G.timer-=dt;
    if(G.timer<=0){
      if(G.mode==='mine'){endMine();return}
      if(G.mode==='titan'){titanEnd();return}
      if(G.mode==='pagode'){G.over={kind:'pagode',win:false,lvl:G.lvl,hard:G.hard,won:G.won,gain:G.gain};return}
      if(G.mode==='arena'){G.over={kind:'arena',win:false,n:G.lvl,left:alive().length};return}
      if(G.mode==='raid'){raidEnd();return}
      if(G.mode==='eveil'){eveilEnd();return}
      emit('fail',{});if(!S.sk&&!S.mxAt)S.mxAt=Date.now();S.farm=true;S.s--;startStage();return;
    }
  }
  if(G.mode==='arena'&&!alive().length){winArena();return}
  if(G.mode==='stage'&&!alive().length){
    if(!G.clearT){
      G.clearT=isBoss()?1.8:.75;emit('clear',{boss:isBoss()});
      // S.max ne redescend jamais : après une renaissance, ces étapes ne donnent plus que du bambou
      if(S.s===S.max){const j=RULES.firstJade(S.s);S.jade+=j;noteJade('boss');if(j)emit('first',{jade:j})}
    }
    else if((G.clearT-=dt)<=0){
      if(!(S.farm&&S.s%5===3)){S.s++;if(S.s>S.max){S.max=S.s;etapeNeuve()}S.farm=false}
      syncSquad();const w=S.s%5===0;startStage();if(w&&!S.farm)emit('world',{});
    }
  }
}
function challengeBoss(){if(S.farm&&G.mode==='stage'){S.farm=false;S.s=S.s-S.s%5+4;startStage()}}
