const VX=.87,VY=.49;                                   // pente du couloir à l'écran
// Simulation : la bande avance, tire, récolte. Aucun affichage ici.
const G={mode:'stage',cam:0,trees:[],shots:[],throws:[],thief:null,thiefIn:25,pandas:[],aim:null,aimT:0,frenzy:0,gauge:0,time:0,clearT:0,timer:0,done:0,total:1,mine:0,events:[],earn:0,earnT:0,over:null};
const POS=[[34,6],[-22,-70],[-44,70],[-98,-4]];          // place des pandas dans la formation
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
  G.mode='stage';G.trees=[];G.shots=[];G.throws=[];G.done=0;G.clearT=0;G.timer=0;G.over=null;
  if(isBoss()){
    G.total=1;G.timer=RULES.bossTime;G.throwIn=3;
    addTree(G.cam+390,-10,RULES.bossHp(S.s),{boss:world().boss,r:95});emit('boss',{});
  }else{
    // Étapes déjà écrasées : deux fois moins de bambous, pour revenir vite après une renaissance
    const easy=G.pandas.length&&wMult(wpn(S.eq[G.pandas[0].i]||'sarbacane_0').r)*hitDamage()*speedMult()>RULES.hp(S.s)*4;G.total=easy?6:RULES.trees;
    for(let i=0;i<G.total;i++)addTree(G.cam+260+Math.floor(i/3)*108+rand(-20,20),[-92,4,96][i%3]+rand(-14,14),RULES.hp(S.s));
  }
}
function startRaid(){
  G.mode='raid';G.trees=[];G.shots=[];G.throws=[];G.thief=null;G.done=0;G.total=1;G.timer=RULES.raidTime;G.clearT=0;G.throwIn=4;G.over=null;
  addTree(G.cam+390,-10,RULES.raidHp(S.raid),{boss:'dragon',r:100});S.raidN++;S.weekN++;emit('boss',{});
}
function startMine(){
  G.mode='mine';G.trees=[];G.shots=[];G.throws=[];G.thief=null;G.mine=0;G.done=0;G.timer=RULES.mineTime;G.clearT=0;G.over=null;S.mineN++;daily('mine');
  fillMine();
}
// Chasse : des vagues de voleurs foncent sur la bande. Un seul qui passe, et c'est fini.
function startHunt(){
  G.mode='hunt';G.shots=[];G.throws=[];G.thief=null;G.timer=RULES.huntTime;G.clearT=0;G.over=null;G.amber=0;G.wave=Math.max(1,S.hunt-4);G.trees=[];S.huntN++;huntWave();
}
function huntWave(){for(let i=0;i<8;i++)addTree(G.cam+420+i*70+rand(-15,15),[-95,95,0,-50,60][i%5]+rand(-15,15),RULES.huntHp(G.wave),{mob:true,sp:rand(52,70)});emit('wave',{n:G.wave})}
function fillMine(){while(G.trees.filter(t=>t.hp>0).length<8){const i=G.rock=(G.mode==='mine'&&G.trees.length?G.rock:0)+1;addTree(G.cam+230+(i%4)*85+rand(-15,15)+(i>8?90:0),[-80,70,0][i%3]+rand(-12,12),Math.round(12+i*1.2),{rock:true})}}

const alive=()=>G.trees.filter(t=>t.hp>0);
// Chaque panda garde sa place dans la formation, décalée par (ox, oy) quand la bande se déplace
const pandaAt=p=>({u:G.cam+POS[p.i][0]+(p.ox||0),v:POS[p.i][1]+(p.oy||0)});
function moveSquad(dt){
  const L=alive(),st=G.steer;let u=0,v=0;G.free=st?1:Math.max(0,(G.free||0)-dt);
  if(st){u=clamp(st.u-POS[0][0],-70,240);v=clamp(st.v,-95,105)}
  // Sans doigt : la bande glisse vers la cible la plus proche, sans changer d'avis à chaque instant
  else{if((G.autoT=(G.autoT||0)-dt)<=0){G.autoT=1.6;const n=L.filter(inRange).sort((a,b)=>a.u-b.u)[0];G.autoV=n&&!n.boss?clamp(n.v*.3,-28,28):0}v=G.autoV||0}
  G.pandas.sort((a,b)=>a.i-b.i).forEach((p,n)=>{
    const tv=v*(n?.75:1),y=POS[p.i][1]+tv;let tu=u;
    // Personne ne traverse un bambou, un rocher ou un boss
    if(u>0)for(const t of L)if(Math.abs(t.v-y)<t.r+22)tu=Math.min(tu,Math.max(0,t.u-G.cam-POS[p.i][0]-t.r-36));
    p.ox=p.ox||0;p.oy=p.oy||0;const max=(st?460:G.free?260:60)*(1+petSum(PMOVE))*dt,dx=tu-p.ox,dy=tv-p.oy,d=Math.hypot(dx,dy),k=d?Math.min(1,max/d,dt*(9-n*1.6)*(1+20/d)):0;
    p.ox+=dx*k;p.oy+=dy*k;p.run=d>(p.run?5:16);
  });
}
const inRange=t=>t.u-G.cam<430;
function target(p){
  let best=null,bd=1e9;
  for(const t of G.trees){
    if(t.hp<=0||!inRange(t))continue;
    const d=G.aimT>0&&G.aim?Math.hypot(t.u-G.aim.u,t.v-G.aim.v):(a=>Math.hypot(t.u-a.u,(t.v-a.v)*(G.steer?1:.6)))(pandaAt(p));
    if(d<bd){bd=d;best=t}
  }
  return best;
}
const flatMode=()=>G.mode!=='stage';
function fire(p,extra){
  let t=S.eq[p.i]&&target(p);if(!t||p.stun>0)return false;
  const w=wpn(S.eq[p.i]);
  if(w.t==='fusee'&&G.aimT<=0&&G.mode==='stage'){const c=n=>alive().filter(x=>Math.hypot(x.u-n.u,x.v-n.v)<170).length;t=alive().filter(inRange).sort((a,b)=>c(b)-c(a))[0]}
  const T=WTYPES[w.t],sp=flatMode()?1:speedMult(),raw=RULES.baseRate*sp*T.rate*wRate(w.r),over=Math.max(1,raw/RULES.maxRate);
  let d=G.mode==='mine'?1:hitDamage(G.mode==='raid'||G.mode==='hunt')*wMult(w.r)*T.k*over;
  const crit=G.mode!=='mine'&&Math.random()<critRate();if(crit)d*=critMult();
  const a=pandaAt(p),r=w.r;p.kick=1;p.tgt=t;d*=G.mode==='mine'?1:1+starBonus(S.star[p.i]);
  if(w.t==='jaderay'){
    // Rayon : touche tout ce qui se trouve sur la ligne panda → cible
    const X=o=>o.u*VX,Y=o=>o.v-o.u*VY,ax=X(a),ay=Y(a),dx=X(t)-ax,dy=Y(t)-ay,n=Math.hypot(dx,dy)||1;
    p.beam={t,till:G.time+.3,r};
    for(const o of G.mode==='mine'?[t]:alive().filter(inRange)){const ex=X(o)-ax,ey=Y(o)-ay;if(o===t||(ex*dx+ey*dy>0&&Math.abs(ex*dy-ey*dx)/n<46+r*3))hit(o,d*(o.boss&&G.mode!=='mine'?T.boss:1),crit)}
    emit('burn',{u:t.u,v:t.v,r,big:!!t.boss});
  }else if(w.t==='riz'&&G.mode!=='mine'){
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
  if(t.rock){G.mine+=3;S.jade+=3;emit('rock',{u:t.u,v:t.v});fillMine();return}
  if(t.boss){
    if(G.mode==='raid'){const n=RULES.raidSeal(S.raid);S.seal+=n;S.raid++;emit('bossdead',{u:t.u,v:t.v});G.over={kind:'raid',win:true,seal:n};return}
    gain(RULES.bossGold(S.s)*goldMult(),t.u,t.v,34);S.cut+=20;daily('boss');
    // Le jade et le coffre d'un boss ne se gagnent qu'une fois par boss
    if(!S.paid[S.s]){S.paid[S.s]=1;const j=12+3*Math.floor(S.s/5),k=rollWeapon(),isNew=giveWeapon(k);S.jade+=j;if(S.autoMerge)mergeAll();emit('reward',{jade:j,k,isNew,u:t.u,v:t.v})}
    emit('bossdead',{u:t.u,v:t.v});return;
  }
  S.cut++;daily('cut');gain(RULES.gold(S.s)*goldMult(),t.u,t.v,5);emit('cut',{u:t.u,v:t.v});
}
function land(s){
  const t=s.t;emit('impact',{u:t.u,v:t.v,w:s.w,r:s.r});
  const area=(r,d)=>{for(const x of alive())if(Math.hypot(x.u-t.u,x.v-t.v)<r)hit(x,x===t?d*1.4:d,s.crit)};
  if(G.mode==='mine')hit(t,s.d,s.crit);
  else if(s.w==='patate')area(135,s.d);
  else if(s.w==='fusee')area(170,s.d*.9);
  else if(s.w==='dragon'){area(120,s.d);if(t.hp<=0){const n=alive().filter(x=>x.u>=t.u-40).sort((a,b)=>Math.hypot(a.u-t.u,a.v-t.v)-Math.hypot(b.u-t.u,b.v-t.v)).slice(0,2);for(const x of n)hit(x,s.d*1.2,s.crit)}}
  else if(s.w==='baguettes'){
    hit(t,s.d,s.crit);
    const l=alive().filter(x=>x!==t&&x.u>=t.u-20&&x.u<t.u+300&&Math.abs(x.v-t.v)<75).sort((a,b)=>a.u-b.u).slice(0,2);
    for(const x of l)hit(x,s.d,s.crit);
    if(t.boss)hit(t,s.d*.8,false);
  }else hit(t,s.d,s.crit);
}
// Le doigt : vise, déclenche une salve, remplit la jauge de fringale
let tapWin=[];
function tap(u,v){
  if(G.over)return;
  for(const c of G.throws)if(Math.hypot(c.u-u,c.v-v)<62){c.gone=true;emit('parry',{u:c.u,v:c.v});const b=alive()[0];if(b)hit(b,b.max*.02,true);return}
  if(G.thief&&Math.hypot(G.thief.u-u,G.thief.v-34-v)<70){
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
  G.earnT+=dt;if(G.earnT>=20){if(G.mode==='stage')S.gps=S.gps?S.gps*.6+G.earn/G.earnT*.4:G.earn/G.earnT;G.earn=0;G.earnT=0}
  const L=alive();
  for(const t of L)if(t.mob){t.u-=t.sp*dt;if(t.u-G.cam<70){G.over={kind:'hunt',win:G.amber>0,amber:G.amber,wave:G.wave};return}}
  const near=L.reduce((m,t)=>Math.min(m,t.u),1e9),gap=near-G.cam,want=L.some(t=>t.boss)?300:G.mode==='mine'?190:200;
  G.walk=G.mode!=='hunt'&&(gap>want||!L.length);
  if(G.walk)G.cam+=Math.min(L.length?gap-want:1e9,(gap>420?430:190)*(1+petSum(PMOVE))*dt);
  moveSquad(dt);
  const sp=flatMode()?1:speedMult(),fz=G.frenzy>0?RULES.frenzyMult:1;
  for(const p of G.pandas){
    if(!S.eq[p.i])continue;
    p.stun=Math.max(0,p.stun-dt);p.kick=Math.max(0,p.kick-dt*7);p.cd-=dt;
    if(p.cd<=0){const r=Math.min(RULES.maxRate,weaponRate(S.eq[p.i],G.mode!=='stage'))*fz;p.cd=fire(p)?1/r:.08}
  }
  for(const s of G.shots){const dist=Math.max(60,Math.hypot(s.t.u-s.a.u,s.t.v-s.a.v));s.q+=dt*900/dist;if(s.q>=1){s.gone=true;if(s.t.hp>0)land(s);else{const n=alive().filter(inRange)[0];if(n&&Math.hypot(n.u-s.t.u,n.v-s.t.v)<170){s.t=n;land(s)}}}}
  G.shots=G.shots.filter(s=>!s.gone);
  for(const t of G.trees)t.shake=Math.max(0,t.shake-dt*6);
  G.trees=G.trees.filter(t=>t.hp>0||G.time-t.dead<.5);
  // Boss : il lance des noix de coco, un doigt suffit pour les éclater
  const b=L.find(t=>t.boss);
  if(b&&inRange(b)){G.throwIn-=dt;if(G.throwIn<=0){G.throwIn=G.mode==='raid'?2.4:3.4;const p=pick(G.pandas),a=pandaAt(p);G.throws.push({p,q:0,su:b.u,sv:b.v-60,tu:a.u,tv:a.v-40,u:b.u,v:b.v})}}
  for(const c of G.throws){c.q+=dt/1.7;c.u=c.su+(c.tu-c.su)*c.q;c.v=c.sv+(c.tv-c.sv)*c.q-Math.sin(c.q*Math.PI)*90;if(c.q>=1&&!c.gone){c.gone=true;const a=pandaAt(c.p);if(Math.hypot(a.u-c.tu,a.v-40-c.tv)<75){c.p.stun=2.2;emit('stun',{p:c.p.i})}else emit('dodge',{u:c.tu,v:c.tv})}}
  G.throws=G.throws.filter(c=>!c.gone);
  if(G.mode==='stage'&&!isBoss()){
    if(G.thief){const m=G.thief;m.hurt=Math.max(0,m.hurt-dt*5);m.u=G.cam+m.off;m.off-=dt*85;if(m.off<-250)G.thief=null}
    else if((G.thiefIn-=dt)<=0){G.thiefIn=rand(35,60);G.thief={u:G.cam+420,off:420,v:rand(110,140),hp:3,hurt:0};emit('thiefIn',{})}
  }else G.thief=null;
  if(G.timer>0&&L.length){
    if(!b||inRange(b))G.timer-=dt;
    if(G.timer<=0){
      if(G.mode==='hunt'){G.over={kind:'hunt',win:true,amber:G.amber,wave:G.wave};return}
      if(G.mode==='mine'){G.over={kind:'mine',win:true,jade:G.mine};return}
      if(G.mode==='raid'){S.seal+=1;G.over={kind:'raid',win:false,seal:1,left:b.hp/b.max};return}
      emit('fail',{});S.farm=true;S.s--;startStage();return;
    }
  }
  if(G.mode==='stage'&&!alive().length){
    if(!G.clearT){
      G.clearT=isBoss()?1.8:.75;emit('clear',{boss:isBoss()});
      if(!isBoss()&&Math.random()<RULES.dropStage){const k=rollWeapon();emit('drop',{k,isNew:giveWeapon(k)})}
    }
    else if((G.clearT-=dt)<=0){
      if(!(S.farm&&S.s%5===3)){S.s++;if(S.s>S.max)S.max=S.s;S.farm=false}
      syncSquad();const w=S.s%5===0;startStage();if(w&&!S.farm)emit('world',{});
    }
  }
}
function challengeBoss(){if(S.farm&&G.mode==='stage'){S.farm=false;S.s=S.s-S.s%5+4;startStage()}}
