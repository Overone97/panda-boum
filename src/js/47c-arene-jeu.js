// L'Arène dans le jeu : relie les règles (47b) aux pandas de l'écran. G.ar : ph 'prepa' (on pose ses pandas) ou 'combat'
// La colonne c et la rangée r deviennent une place sur la piste, peinte par art/arene.py : mêmes mesures des deux côtés
const PVX=290,PVV=[[130,370],[-330,-560]],pvpXY=(m,c,r)=>({u:G.cu+(c-1)*PVX,v:PVV[m][r]});
const pvpFoeVu=f=>f&&PARM[f.a];
function pvpScene(ph){
  view(true);Object.assign(G,{mode:'pvp',trees:[],shots:[],throws:[],thief:null,timer:0,clearT:0,over:null,guest:null,atk:null,cu:G.cam+MIDU,rad:2000,done:0,total:1,frenzy:0,gauge:0,ally:0,steer:null,aim:null,aimT:0,pandas:[]});
  G.ar.ph=ph;G.ar.f={};
}
function pvpPose(f,m,n){
  const i=m*10+n,p={i,n,c:f.c,r:f.r,foe:m,cd:0,kick:0,stun:0,born:G.time-9,hp:1,max:0,face:m?-1:1,...pvpXY(m,f.c,f.r)};
  G.ar.f[i]={w:PARM[f.a].w,s:SKIN[f.s]?f.s:'classique'};return p;
}
// ── Préparation ── o : {titre, foe:{name,bot,team}|null, regle, moi:{team,pow}, go, back, bouton}
function pvpPrepa(o){
  if(G.ar)G.ar=null;G.ar={...o,sel:-1,drag:null,at:null};pvpScene('prepa');pvpRange();emit('pvpPrepa',{});
}
// Les pandas de l'équipe, et ceux de l'adversaire que l'on a le droit de voir
function pvpRange(){
  const a=G.ar;a.f={};G.pandas=[...a.moi.team.map((f,n)=>pvpPose({...f,s:S.wear[n]},0,n)),...(a.foe?a.foe.team.map((f,n)=>pvpFoeVu(f)?pvpPose(f,1,n):null).filter(Boolean):[])];a.neuf=true;
}
const pvpPres=(u,v,m=0)=>{let b=null;for(let c=0;c<3;c++)for(let r=0;r<2;r++){const x=pvpXY(m,c,r),d=Math.hypot(x.u-u,(x.v-60-v));if(!b||d<b.d)b={c,r,d}}return b};
const pvpEn=(c,r)=>G.ar.moi.team.findIndex(f=>f.c===c&&f.r===r);
// Une arme touchée : elle remplace celle du panda choisi, sinon elle entre sur la meilleure case libre
function pvpMet(a){
  const A=G.ar,T=A.moi.team,o=T[A.sel],reste=PVP.pts-pvpPrix(T)+(o?PARM[o.a].c:0);
  if(!pvpOuvre(a))return `S'ouvre à l'étape ${stageName(PARM[a].from)}`;if(!o&&T.length>=4)return 'Choisis d\'abord le panda à changer';
  if(T.filter((f,i)=>f.a===a&&i!==A.sel).length>=PVP.dup)return 'Deux fois la même arme au maximum';if(PARM[a].c>reste)return 'Plus assez de points';
  if(o)o.a=a;else{const dv=a==='riz'||a==='sarbacane'?[0,1]:[1,0];let c=null;for(const r of dv)for(const k of [1,0,2])if(!c&&pvpEn(k,r)<0)c=[k,r];T.push({a,c:c[0],r:c[1]})}
  A.vu=a;pvpRange();return '';
}
function pvpOte(){const A=G.ar;if(A.sel<0)return;A.moi.team.splice(A.sel,1);A.sel=-1;pvpRange()}
function pvpBouge(i,c,r){const T=G.ar.moi.team,j=pvpEn(c,r),f=T[i];if(j===i)return false;if(j>=0){T[j].c=f.c;T[j].r=f.r}f.c=c;f.r=r;pvpRange();return true}
function pvpPrepTap(u,v){
  const A=G.ar,b=pvpPres(u,v);A.at=null;if(b.d>185){const e=A.foe&&pvpPres(u,v,1);if(e&&e.d<170){const f=A.foe.team.find(f=>f.c===e.c&&f.r===e.r);if(f){if(f.a)A.vu=f.a;A.neuf=true;emit('ui',{});if(!f.a)emit('pvpDit',{s:'Son arme est cachée : devine-la !'})}}return}
  const j=pvpEn(b.c,b.r);emit('ui',{});
  if(j>=0){A.at=j;A.sel=A.sel===j?-1:j;if(A.sel>=0)A.vu=A.moi.team[j].a}else if(A.sel>=0){pvpBouge(A.sel,b.c,b.r);A.sel=-1}A.neuf=true;
}
// ── Combat ── o : {moi, foe:{name,team,pow}, ia, regle, fin(o)}
function pvpCombat(o){
  G.ar={...o};const a=G.ar;pvpScene('combat');
  a.moi={pow:o.moi.pow,team:o.moi.team.map((f,n)=>({...f,s:S.wear[n]||'classique'}))};
  const B=a.B=pvpNeuf(a.moi,a.foe,{regle:a.regle,ia:[a.auto===undefined?null:a.auto,a.ia]});
  G.pandas=[...a.moi.team.map((f,n)=>pvpPose(f,0,n)),...a.foe.team.map((f,n)=>pvpPose(f,1,n))];
  for(const p of G.pandas){const x=B.u.find(x=>x.i===p.i);p.hp=p.max=x.max;p.v1=p.v;p.v+=p.foe?-190:190;p.run=true}
  a.acc=0;a.fin=0;a.neuf=true;emit('pvpGo',{});
}
const pvpP=i=>G.pandas.find(p=>p.i===i);
function pvpCoup(h){
  const p=pvpP(h.a);if(!p||p.hp<=0)return;p.hp=Math.max(0,p.hp-h.d);p.hurt=1;
  if(!h.laser||Math.random()<.34)emit('hit',{u:p.u,v:p.v,d:h.laser?h.d*3:h.d,crit:h.d>240,tr:p});
  if(h.bouc&&Math.random()<.5)emit('pvpPare',{u:p.u,v:p.v});if(p.hp<=0){p.dead=G.time;p.beam=null;emit('ko',{u:p.u,v:p.v,foe:p.foe})}
}
// Ce que les règles annoncent devient un tir, un chiffre ou un effet. Un coup ne se voit qu'à l'arrivée du tir
function pvpJoue(E){
  const a=G.ar;let tir=null;
  for(const e of E){
    if(e.k==='tir'){
      const p=pvpP(e.de),t=pvpP(e.a),w=wpn(e.w),at={u:p.u,v:p.v};p.kick=1;p.tgt=t;tir={hits:[]};
      for(let n=0;n<(w.t==='riz'?4:1);n++)G.shots.push({p:p.i,w:w.t,r:w.r,a:at,t,q:-n*.05,d:0,bend:w.t==='patate'?90:w.t==='fusee'?120:w.t==='riz'?(n-1.5)*34:10,hits:n?null:tir.hits});
      emit('fire',{p:p.i,w:w.t,r:w.r});
    }else if(e.k==='laser'){const p=pvpP(e.de),t=pvpP(e.a),r=Math.min(8,2+Math.round(e.h*6));tir=null;p.tgt=t;p.kick=.3;p.beam={t,till:G.time+.34,r};if(Math.random()<.3)emit('burn',{u:t.u,v:t.v,r})}
    else if(e.k==='mal'){if(tir&&e.de>=0&&!e.laser)tir.hits.push(e);else pvpCoup(e)}
    else if(e.k==='soin'){const p=pvpP(e.a);if(p.hp>0){p.hp=Math.min(p.max,p.hp+e.d);emit('pvpSoin',{u:p.u,v:p.v,d:e.d})}}
    else if(e.k==='nosoin'){const p=pvpP(e.a);emit('pvpNon',{u:p.u,v:p.v})}
    else if(e.k==='pouvoir'){tir=null;emit('pvpPouvoir',{m:e.m,p:e.p})}
    else if(e.k!=='ko')emit('pvp_'+e.k,e);
  }
}
function pvpStep(dt){
  const a=G.ar;for(const p of G.pandas){p.kick=Math.max(0,p.kick-dt*7);p.hurt=Math.max(0,(p.hurt||0)-dt*5)}
  if(a.ph==='prepa'){
    // Un panda tenu au doigt suit le doigt, puis tombe sur la case la plus proche
    if(G.steer&&a.at!==null&&a.at!==undefined){const p=pvpP(a.at);if(p){a.drag=a.at;p.u=G.cam+G.steer.u;p.v=G.steer.v+60;p.run=false}}
    else if(a.drag!==null){const p=pvpP(a.drag),b=p&&pvpPres(p.u,p.v-60),i=a.drag;a.drag=null;a.at=null;a.sel=-1;if(!b||b.d>230||!pvpBouge(i,b.c,b.r))pvpRange();else emit('pvpPose',{})}
    return;
  }
  const B=a.B;a.acc+=dt;
  for(const p of G.pandas){const q=p.v1-p.v;if(q){p.v=Math.abs(q)<dt*190?p.v1:p.v+Math.sign(q)*dt*190;p.run=p.v!==p.v1}}
  while(a.acc>=PVP.pas){a.acc-=PVP.pas;pvpPas(B);if(B.ev.length)pvpJoue(B.ev.splice(0))}
  for(const x of B.u){const p=pvpP(x.i);p.ko=x.gel>0&&x.hp>0?{k:0,t:x.gel,d:PPOW.gel.dur,at:p.ko?p.ko.at:G.time}:null;if(p.ko)p.beam=null}
  for(const s of G.shots){const d=Math.max(60,Math.hypot(s.t.u-s.a.u,s.t.v-s.a.v));s.q+=dt*1750/d;if(s.q>=1){s.gone=true;emit('impact',{u:s.t.u,v:s.t.v,w:s.w,r:s.r});if(s.hits)s.hits.forEach(pvpCoup)}}
  G.shots=G.shots.filter(s=>!s.gone);
  if(B.over&&!G.shots.length&&!G.over){
    // À la fin, l'écran dit exactement ce que disent les règles
    if(!a.fin)for(const x of B.u){const p=pvpP(x.i);if(p.hp>0&&x.hp<=0)pvpCoup({a:x.i,d:p.hp});else if(x.hp>0)p.hp=x.hp;p.beam=null;p.ko=null}
    if((a.fin+=dt)>.9){G.over={kind:'pvp',win:B.over.win,nul:B.over.nul,temps:B.over.temps,sc:B.over.sc,t:B.over.t,a};emit(B.over.win?'pvpGagne':'fail2',{})}
  }
}
function pvpTap(u,v){
  const a=G.ar;if(a.ph==='prepa')return pvpPrepTap(u,v);const B=a.B;if(B.over)return;
  if(B.orb&&Math.hypot(G.cu+B.orb.x*PVX-u,-100-v)<135){pvpOrbe(B,0);return}
  const t=G.pandas.filter(p=>p.foe&&p.hp>0).map(p=>[Math.hypot(p.u-u,p.v-70-v),p]).sort((a,b)=>a[0]-b[0])[0];
  if(t&&t[0]<165&&pvpVise(B,0,t[1].i)){emit('pvpVise',{u:t[1].u,v:t[1].v});return}
  emit('tap',{u,v});
}
function pvpQuitte(){G.ar=null;G.pandas=[];G.shots=[];G.cv=0;syncSquad();emit('pvpBye',{})}
