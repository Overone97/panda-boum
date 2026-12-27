let VX=.87,VY=.49;                                     // pente du couloir à l'écran ; l'arène ronde est vue à plat
const MIDU=103;                                        // distance entre G.cam et le milieu de l'écran, en arène
function view(round){
  VX=round?1:.87;VY=round?0:.49;G.cv=0;G.round=round;G.pets=null;G.camTo=undefined;for(const p of G.pandas){p.u=p.v=undefined;p.goal=p.tgt=p.beam=null}
}
// Simulation : la bande avance, tire, récolte. Aucun affichage ici.
const G={mode:'stage',cam:0,trees:[],shots:[],throws:[],thief:null,thiefIn:25,pandas:[],aim:null,aimT:0,frenzy:0,gauge:0,time:0,cv:0,round:false,cu:0,rad:0,clearT:0,timer:0,done:0,total:1,lvl:1,events:[],earn:0,earnT:0,over:null};
const POS=[[45,6],[-28,-95],[-55,95],[-128,-4]];          // place des pandas dans la formation
const emit=(t,o)=>{G.events.push({t,...o});if(G.events.length>400)G.events.shift()};

function syncSquad(){
  fixEquip();
  for(let i=0;i<4;i++){
    const j=G.pandas.findIndex(p=>p.i===i);
    if(S.eq[i]&&j<0){G.pandas.push({i,cd:Math.random()*.4,kick:0,stun:0,born:G.time});if(i&&G.time)emit('recruit',{i})}
    if(!S.eq[i]&&j>=0)G.pandas.splice(j,1);
  }
}
function addTree(u,v,hp,o={}){const t={u,v,hp,max:hp,shake:0,born:G.time,r:44,...o};G.trees.push(t);return t}
function startStage(){
  if(G.round)view(false);
  G.mode='stage';G.trees=[];G.shots=[];G.throws=[];G.done=0;G.clearT=0;G.timer=0;G.over=null;
  if(isBoss()){
    G.total=1;G.timer=RULES.bossTime;G.throwIn=3;
    addTree(G.cam+440,20,RULES.bossHp(S.s),{boss:world().boss,r:95});emit('boss',{});
  }else{
    // Étapes déjà écrasées : deux fois moins de bambous, pour revenir vite après une renaissance
    const easy=G.pandas.length&&wMult(wpn(S.eq[G.pandas[0].i]||'sarbacane_0').r)*hitDamage()*speedMult()>RULES.hp(S.s)*4;G.total=easy?6:RULES.trees;
    for(let i=0;i<G.total;i++)addTree(G.cam+290+Math.floor(i/4)*112+(i%4)*20+rand(-28,28),clamp([-165,-28,108,245][i%4]+(Math.floor(i/4)%2?34:-16)+rand(-26,26),-185,295),RULES.hp(S.s));
  }
}
function startRaid(){
  G.mode='raid';G.trees=[];G.shots=[];G.throws=[];G.thief=null;G.done=0;G.total=1;G.timer=RULES.raidTime;G.clearT=0;G.throwIn=4;G.over=null;
  addTree(G.cam+440,20,RULES.raidHp(S.raid),{boss:'dragon',r:100});S.raidN++;S.weekN++;emit('boss',{});
}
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
  if(first)S.arena++;else S.arenaN++;
  S.jade+=j;daily('arena');passXp(first?PASS.arena:PASS.replay);G.over={kind:'arena',win:true,jade:j,n,first};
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
// Chasse : des vagues de voleurs foncent sur la bande. Un seul qui passe, et c'est fini.
function startHunt(){
  G.mode='hunt';G.shots=[];G.throws=[];G.thief=null;G.timer=RULES.huntTime;G.clearT=0;G.over=null;G.amber=0;G.wave=Math.max(1,S.hunt-4);G.trees=[];S.huntN++;huntWave();
}
function huntWave(){for(let i=0;i<8;i++)addTree(G.cam+640+i*70+rand(-15,15),[-140,205,20,-65,120][i%5]+rand(-15,15),RULES.huntHp(G.wave),{mob:true,sp:rand(52,70)});emit('wave',{n:G.wave})}

const alive=()=>G.trees.filter(t=>t.hp>0);
// Chaque panda vit sa vie : il choisit un bambou, s'en approche, tourne autour, puis passe au suivant,
// sans jamais s'éloigner de la tribu. Positions en unités du monde ; la caméra suit la bande en douceur.
const VMIN=-190,VMAX=300,LEASH=230,SIGHT=600;
const pandaAt=p=>({u:p.u===undefined?G.cam+POS[p.i][0]:p.u,v:p.v===undefined?POS[p.i][1]:p.v});
const REACH={sarbacane:215,riz:130,baguettes:200,patate:165,jaderay:185,fusee:225,dragon:150};
function chooseTarget(p,L){
  const o=G.pandas.filter(x=>x!==p),m=G.mid||{u:G.cam,v:0};let best=null,bd=1e9;
  for(const t of L){
    if(!inRange(t))continue;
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
    let gu,gv,fast=205;
    if(st){
      // Le chef suit le doigt, la tribu l'entoure
      const c=P[0];if(!n){gu=G.cam+st.u;gv=st.v}else{gu=c.u+(POS[p.i][0]-POS[0][0])*.95;gv=c.v+(POS[p.i][1]-POS[0][1])*.95}
      fast=440;p.goal=null;p.think=0;
    }else{
      if(!p.goal||p.goal.hp<=0||p.think<=0||!G.trees.includes(p.goal)){
        const t=chooseTarget(p,L);p.think=rand(1.6,3.2);
        if(t!==p.goal||!p.side)p.side=Math.random()<.5?-1:1;else p.side=-p.side;
        p.goal=t;p.arc=p.side*rand(.25,.95);p.far=rand(.85,1.12);
      }
      const t=p.goal,w=S.eq[p.i]?wpn(S.eq[p.i]).t:'sarbacane';
      if(t){
        const d=(t.boss?Math.max(235,REACH[w]+70):REACH[w])*p.far;
        gu=t.u-Math.cos(p.arc)*d;gv=t.v+Math.sin(p.arc)*d*.8;
        // Dans l'arène, il tire depuis l'intérieur de la clairière, où que soit le bambou
        if(G.round){const b=Math.atan2(m.v*.4-t.v,G.cu*.6+m.u*.4-t.u)+p.arc*.7;gu=t.u+Math.cos(b)*d*.8;gv=t.v+Math.sin(b)*d*.8}
        if(G.mode==='hunt'){gu=G.cam+clamp(gu-G.cam,-95,15);gv=t.v*.85+POS[p.i][1]*.35}
      }else{gu=m.u+150;gv=POS[p.i][1]}
      if((G.round?Math.hypot(gu-p.u,gv-p.v):gu-p.u)>260)fast=400;
      // La laisse : personne ne quitte la tribu
      const lu=gu-m.u,lv=gv-m.v,l=Math.hypot(lu,lv);if(t&&l>LEASH&&P.length>1){gu=m.u+lu/l*LEASH;gv=m.v+lv/l*LEASH}
    }
    if(!G.round){gu=clamp(gu,G.cam-330,G.cam+520);gv=clamp(gv,VMIN,VMAX)}
    // Écart entre pandas et contournement des bambous
    let pu=0,pv=0;
    for(const o of P)if(o!==p){const du=p.u-o.u,dv=p.v-o.v,d=Math.hypot(du,dv)||1;if(d<128){const k=(128-d)/128;pu+=du/d*k*330;pv+=(dv/d||(n%2?1:-1))*k*330}}
    for(const t of L)if(!t.mob){const du=p.u-t.u,dv=p.v-t.v,d=Math.hypot(du,dv)||1,min=t.r+30;if(d<min+26){const k=(min+26-d)/26;pu+=du/d*k*230;pv+=dv/d*k*230}}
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
  G.pets.forEach((q,i)=>{const p=P[(i*2+1)%P.length],gu=p.u-46-i*8,gv=Math.min(G.round?1e9:VMAX+22,p.v+44+i*9);if(q.u===undefined||Math.abs(q.u-gu)>600){q.u=gu;q.v=gv}
    const k=Math.min(1,dt*2.6),a=q.u,b=q.v;q.u+=(gu-q.u)*k;q.v+=(gv-q.v)*k;q.run=Math.hypot(q.u-a,q.v-b)>40*dt});
  // Caméra : zone morte puis glissement lent, seulement le long du chemin
  if(G.round){
    const e=Math.max(0,G.rad-210),k=Math.min(1,dt*2.2);
    G.cam+=(clamp(m.u-G.cu,-e,e)*.9+G.cu-MIDU-G.cam)*k;G.cv+=(clamp(m.v,-e,e)*.9-G.cv)*k;
  }else if(G.mode!=='hunt'){const w=m.u+22,d=w-(G.camTo??G.cam);if(Math.abs(d)>34)G.camTo=w-Math.sign(d)*34;G.cam+=((G.camTo??G.cam)-G.cam)*Math.min(1,dt*2.4)}else G.camTo=G.cam;
}
const inRange=t=>G.round?Math.hypot(t.u-(G.mid||{u:G.cu}).u,t.v-(G.mid||{v:0}).v)<SIGHT:t.u-G.cam<SIGHT;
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
const flatMode=()=>G.mode==='raid'||G.mode==='hunt';
function fire(p,extra){
  let t=S.eq[p.i]&&target(p);if(!t||p.stun>0)return false;
  const w=wpn(S.eq[p.i]);
  if(w.t==='fusee'&&G.aimT<=0&&!flatMode()){const c=n=>alive().filter(x=>Math.hypot(x.u-n.u,x.v-n.v)<170).length;t=alive().filter(inRange).sort((a,b)=>c(b)-c(a))[0]}
  const T=WTYPES[w.t],sp=flatMode()?1:speedMult(),raw=RULES.baseRate*sp*T.rate*wRate(w.r),over=Math.max(1,raw/RULES.maxRate);
  let d=hitDamage(flatMode())*wMult(w.r)*T.k*over;
  const crit=Math.random()<critRate();if(crit)d*=critMult();
  const a=pandaAt(p),r=w.r;p.kick=1;p.tgt=t;d*=1+starBonus(S.star[p.i]);
  if(w.t==='jaderay'){
    // Rayon : touche tout ce qui se trouve sur la ligne panda → cible
    const X=o=>o.u*VX,Y=o=>o.v-o.u*VY,ax=X(a),ay=Y(a),dx=X(t)-ax,dy=Y(t)-ay,n=Math.hypot(dx,dy)||1;
    p.beam={t,till:G.time+.3,r};
    for(const o of alive().filter(inRange)){const ex=X(o)-ax,ey=Y(o)-ay;if(o===t||(ex*dx+ey*dy>0&&Math.abs(ex*dy-ey*dx)/n<46+r*3))hit(o,d*(o.boss?T.boss:1),crit)}
    emit('burn',{u:t.u,v:t.v,r,big:!!t.boss});
  }else if(w.t==='riz'){
    const l=alive().filter(inRange).sort((x,y)=>Math.hypot(x.u-t.u,x.v-t.v)-Math.hypot(y.u-t.u,y.v-t.v)).slice(0,3);
    for(let i=0;i<5;i++)G.shots.push({p:p.i,w:w.t,r,a,t:l[i%l.length],q:-i*.03,d,crit,bend:(i-2)*34});
  }else G.shots.push({p:p.i,w:w.t,r,a,t,q:0,d,crit,bend:w.t==='patate'?70:w.t==='fusee'?rand(-60,60):rand(-14,14)});
  if(!extra)emit('fire',{p:p.i,w:w.t,r:w.r});
  return true;
}
function hit(t,d,crit){
  if(t.hp<=0)return;
  t.hp-=d;t.shake=1;emit('hit',{u:t.u,v:t.v,d,crit,boss:!!t.boss,tr:t});
  if(t.hp<=0)kill(t);
}
function gain(g,u,v,n){S.gold+=g;G.earn+=g;emit('loot',{u,v,g,n})}
function kill(t){
  t.dead=G.time;G.done++;
  if(t.mob){emit('thief',{u:t.u,v:t.v,mob:1});if(!alive().length){const a=RULES.huntAmber(G.wave);G.amber+=a;S.amber+=a;G.wave++;if(G.wave>S.hunt)S.hunt=G.wave;huntWave()}return}
  if(t.rock){
    const g=RULES.mineGold(G.lvl)*goldMult();G.rich+=g;gain(g,t.u,t.v,4);emit('rock',{u:t.u,v:t.v});
    if(!alive().length){const j=G.dug?1:RULES.mineJade(G.lvl);G.dug+=j;S.jade+=j;emit('jade',{u:t.u,v:t.v,n:3});G.lvl++;gallery()}
    return;
  }
  if(G.mode==='arena'){S.cut++;daily('cut');gain(RULES.gold(S.s)*goldMult(),t.u,t.v,3);emit('cut',{u:t.u,v:t.v});return}
  if(t.boss){
    if(G.mode==='raid'){const n=RULES.raidSeal(S.raid);S.seal+=n;S.raid++;passXp(PASS.raid);emit('bossdead',{u:t.u,v:t.v});G.over={kind:'raid',win:true,seal:n};return}
    // Du bambou doré à chaque victoire ; le jade ne vient qu'à la première (voir firstJade)
    gain(RULES.bossGold(S.s)*goldMult(),t.u,t.v,34);S.cut+=20;daily('boss');
    emit('bossdead',{u:t.u,v:t.v});return;
  }
  S.cut++;daily('cut');gain(RULES.gold(S.s)*goldMult(),t.u,t.v,5);emit('cut',{u:t.u,v:t.v});
}
function land(s){
  const t=s.t;emit('impact',{u:t.u,v:t.v,w:s.w,r:s.r});
  const area=(r,d)=>{for(const x of alive())if(Math.hypot(x.u-t.u,x.v-t.v)<r)hit(x,x===t?d*1.4:d,s.crit)};
  if(s.w==='patate')area(135,s.d);
  else if(s.w==='fusee')area(170,s.d*.9);
  else if(s.w==='dragon'){area(120,s.d);if(t.hp<=0){const n=alive().filter(x=>(G.round||x.u>=t.u-40)).sort((a,b)=>Math.hypot(a.u-t.u,a.v-t.v)-Math.hypot(b.u-t.u,b.v-t.v)).slice(0,2);for(const x of n)hit(x,s.d*1.2,s.crit)}}
  else if(s.w==='baguettes'){
    hit(t,s.d,s.crit);
    const l=alive().filter(x=>x!==t&&(G.round?Math.hypot(x.u-t.u,x.v-t.v)<170:x.u>=t.u-20&&x.u<t.u+300&&Math.abs(x.v-t.v)<75)).sort((a,b)=>a.u-b.u).slice(0,2);
    for(const x of l)hit(x,s.d,s.crit);
    if(t.boss)hit(t,s.d*.8,false);
  }else hit(t,s.d,s.crit);
}
// Le doigt : vise, déclenche une salve, remplit la jauge de fringale
let tapWin=[];
function tap(u,v){
  if(G.over)return;
  for(const c of G.throws)if(Math.hypot(c.u-u,c.v-v)<92){c.gone=true;emit('parry',{u:c.u,v:c.v});const b=alive()[0];if(b)hit(b,b.max*.02,true);return}
  if(G.thief&&Math.hypot(G.thief.u-u,G.thief.v-34-v)<100){
    const m=G.thief;m.hp--;m.hurt=1;emit('impact',{u:m.u,v:m.v-30,w:'sarbacane'});
    if(m.hp<=0){gain(RULES.gold(S.s)*goldMult()*14,m.u,m.v,20);if(Math.random()<.35){S.jade+=3;emit('jade',{u:m.u,v:m.v,n:3})}emit('thief',{u:m.u,v:m.v});G.thief=null}
    return;
  }
  G.aim={u,v};G.aimT=1.6;S.taps++;
  tapWin=tapWin.filter(x=>G.time-x<1);if(tapWin.length>=14)return;tapWin.push(G.time);
  for(const p of G.pandas)fire(p,true);
  emit('tap',{u,v});
  if(G.frenzy<=0){G.gauge+=1/45;if(G.gauge>=1){G.gauge=0;G.frenzy=RULES.frenzyTime;daily('frenzy');emit('frenzy',{})}}
}
function step(dt){
  G.time+=dt;if(G.pandas.length!==squad())syncSquad();
  if(G.over)return;
  G.aimT-=dt;
  if(G.frenzy>0)G.frenzy-=dt;else G.gauge=Math.max(0,G.gauge-dt*.045);
  if(G.mode==='stage')G.earnT+=dt;else G.earn=G.earnT=0;if(G.earnT>=20){S.gps=S.gps?S.gps*.6+G.earn/G.earnT*.4:G.earn/G.earnT;G.earn=0;G.earnT=0}
  const L=alive();
  for(const t of L)if(t.mob){t.u-=t.sp*dt;if(t.u-G.cam<62){if(G.amber)passXp(PASS.hunt);G.over={kind:'hunt',win:G.amber>0,amber:G.amber,wave:G.wave};return}}
  moveSquad(dt);
  const sp=flatMode()?1:speedMult(),fz=G.frenzy>0?RULES.frenzyMult:1;
  for(const p of G.pandas){
    if(!S.eq[p.i])continue;
    p.stun=Math.max(0,p.stun-dt);p.kick=Math.max(0,p.kick-dt*7);p.cd-=dt;
    if(p.cd<=0){const r=Math.min(RULES.maxRate,weaponRate(S.eq[p.i],flatMode()))*fz;p.cd=fire(p)?1/r:.08}
  }
  for(const s of G.shots){const dist=Math.max(60,Math.hypot(s.t.u-s.a.u,s.t.v-s.a.v));s.q+=dt*900/dist;if(s.q>=1){s.gone=true;if(s.t.hp>0)land(s);else{const n=alive().filter(inRange)[0];if(n&&Math.hypot(n.u-s.t.u,n.v-s.t.v)<170){s.t=n;land(s)}}}}
  G.shots=G.shots.filter(s=>!s.gone);
  for(const t of G.trees)t.shake=Math.max(0,t.shake-dt*6);
  G.trees=G.trees.filter(t=>t.hp>0||G.time-t.dead<.5);
  // Boss : il lance des noix de coco, un doigt suffit pour les éclater
  const b=L.find(t=>t.boss);
  if(b&&inRange(b)){G.throwIn-=dt;if(G.throwIn<=0){G.throwIn=G.mode==='raid'?2.4:3.4;const p=pick(G.pandas),a=pandaAt(p);p.hold=1.8;G.throws.push({p,q:0,su:b.u,sv:b.v-60,tu:a.u,tv:a.v-40,u:b.u,v:b.v})}}
  for(const c of G.throws){c.q+=dt/1.7;c.u=c.su+(c.tu-c.su)*c.q;c.v=c.sv+(c.tv-c.sv)*c.q-Math.sin(c.q*Math.PI)*90;if(c.q>=1&&!c.gone){c.gone=true;const a=pandaAt(c.p);if(Math.hypot(a.u-c.tu,a.v-40-c.tv)<75){c.p.stun=2.2;emit('stun',{p:c.p.i})}else emit('dodge',{u:c.tu,v:c.tv})}}
  G.throws=G.throws.filter(c=>!c.gone);
  if(G.mode==='stage'&&!isBoss()){
    if(G.thief){const m=G.thief;m.hurt=Math.max(0,m.hurt-dt*5);m.u=G.cam+m.off;m.off-=dt*115;if(m.off<-520)G.thief=null}
    else if((G.thiefIn-=dt)<=0){G.thiefIn=rand(35,60);G.thief={u:G.cam+720,off:720,v:rand(190,250),hp:3,hurt:0};emit('thiefIn',{})}
  }else G.thief=null;
  if(G.timer>0&&L.length){
    if(!b||inRange(b))G.timer-=dt;
    if(G.timer<=0){
      if(G.mode==='hunt'){passXp(PASS.hunt);G.over={kind:'hunt',win:true,amber:G.amber,wave:G.wave};return}
      if(G.mode==='mine'){endMine();return}
      if(G.mode==='arena'){G.over={kind:'arena',win:false,n:G.lvl,left:alive().length};return}
      if(G.mode==='raid'){S.seal+=1;G.over={kind:'raid',win:false,seal:1,left:b.hp/b.max};return}
      emit('fail',{});S.farm=true;S.s--;startStage();return;
    }
  }
  if(G.mode==='arena'&&!alive().length){winArena();return}
  if(G.mode==='stage'&&!alive().length){
    if(!G.clearT){
      G.clearT=isBoss()?1.8:.75;emit('clear',{boss:isBoss()});
      // S.max ne redescend jamais : après une renaissance, ces étapes ne donnent plus que du bambou
      if(S.s===S.max){const j=RULES.firstJade(S.s);S.jade+=j;if(j)emit('first',{jade:j})}
    }
    else if((G.clearT-=dt)<=0){
      if(!(S.farm&&S.s%5===3)){S.s++;if(S.s>S.max)S.max=S.s;S.farm=false}
      syncSquad();const w=S.s%5===0;startStage();if(w&&!S.farm)emit('world',{});
    }
  }
}
function challengeBoss(){if(S.farm&&G.mode==='stage'){S.farm=false;S.s=S.s-S.s%5+4;startStage()}}
