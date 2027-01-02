// Le Duel de châteaux à l'écran : relie les règles (47b) au dessin (56). G.ar : {B, moi, foe, ia, …, v : ce que l'œil retient}
// Repère du terrain, le même que art/chateaux.py : 1032 de large, la rivière à FR, le camp du joueur en dessous, l'autre en miroir au-dessus
const CHF=600,CHX=[300,462,624,786],CHY=[880,1040,1200],chLui=(x,y)=>[927-.8*x,CHF-(y-CHF)*.62],chXY=(m,x,y)=>m?chLui(x,y):[x,y];
const CHP=(()=>{
  const P=[[85,655],[120,700],[950,700],[950,1300],[262,1300]],Q=[P[0]];
  for(let i=1;i<P.length-1;i++){const [a,b,c]=[P[i-1],P[i],P[i+1]],lu=Math.hypot(a[0]-b[0],a[1]-b[1]),lv=Math.hypot(c[0]-b[0],c[1]-b[1]),k=Math.min(70,lu/2,lv/2),p=[b[0]+(a[0]-b[0])/lu*k,b[1]+(a[1]-b[1])/lu*k],q=[b[0]+(c[0]-b[0])/lv*k,b[1]+(c[1]-b[1])/lv*k];for(let n=0;n<=8;n++){const t=n/8;Q.push([(1-t)**2*p[0]+2*t*(1-t)*b[0]+t*t*q[0],(1-t)**2*p[1]+2*t*(1-t)*b[1]+t*t*q[1]])}}
  Q.push(P[P.length-1]);let l=0;const L=[0];for(let i=1;i<Q.length;i++)L.push(l+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));return {Q,L,l};
})();
// Le point du chemin à la part s, et le côté vers lequel on marche
function chSur(m,s){
  const {Q,L,l}=CHP,d=clamp(s,0,1)*l;let i=1;while(i<L.length-1&&L[i]<d)i++;const t=clamp((d-L[i-1])/(L[i]-L[i-1]||1),0,1),a=Q[i-1],b=Q[i],[x,y]=chXY(m,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t),dx=(b[0]-a[0])*(m?-1:1);
  return {x,y,f:Math.abs(dx)<4?0:Math.sign(dx)};
}
const chCase=(m,i)=>chXY(m,CHX[i%4],CHY[Math.floor(i/4)]),chK=m=>m?.64:1;
const chPorte=m=>chXY(m,150,1340),chTrou=m=>chXY(m,85,655);

function pvpCombat(o){
  view(true);Object.assign(G,{mode:'pvp',trees:[],shots:[],throws:[],thief:null,timer:0,clearT:0,over:null,guest:null,atk:null,done:0,total:1,frenzy:0,gauge:0,ally:0,steer:null,aim:null,aimT:0,pandas:[]});
  const B=o.B||pvpNeuf(o.moi,o.foe,{regle:o.regle,graine:o.graine,ia:[o.auto===undefined?null:o.auto,o.ia]});delete o.B;
  // Un duel commencé avant une mise à jour garde ses règles, et reçoit celles qui n'existaient pas encore
  pvpRemet(B);
  G.ar={...o,ph:'combat',B,acc:0,fin:0,neuf:true,t0:3.2,shots:[],vols:[],tir:null,main:null,sel:-1,garde:0,v:{u:{},e:{}}};
  if(B.t>0)G.ar.t0=1.6;B.ev=[];R.marks=[];emit('pvpGo',{});
}
// Ce qu'il faut pour reprendre plus tard : tout le duel, sans ce qui n'est que du dessin
function pvpGarde(){const a=G.ar;if(!a||!a.B||a.B.over||a.live)return;const {B,moi,foe,ia,rang,ecole,ami,re,regle,guide,lus,passe}=a;box.set('duelgarde',{at:Date.now(),o:{B:{...B,ev:[]},moi,foe,ia,rang,ecole,ami,re,regle,guide,lus,passe}})}
function pvpJoue(E){
  const a=G.ar,v=a.v;
  for(const e of E){
    if(e.k==='tir'){const u=a.B.c[e.m].u[e.i],q=u&&v.u[u.id];if(q){q.k=1;q.t=e.e}const n=e.a==='riz'&&!e.m?3:1;for(let k=0;k<n;k++)if(a.shots.length<(R.low>2?26:54))a.shots.push({m:e.m,i:e.i,e:e.e,w:e.a,r:chR(e.n),q:-k*.09,bend:e.a==='patate'?95:e.a==='fusee'?130:e.a==='riz'?(k-1)*26:12})}
    else if(e.k==='laser'){const u=a.B.c[e.m].u[e.i],q=u&&v.u[u.id];if(q){q.las=G.time+.34;q.t=e.e;q.h=e.h;q.k=.3}}
    else if(e.k==='mal'){const q=v.e[e.e];if(q){q.mal=1;if(!e.m&&(e.cr||q.boss)){q.d=(q.d||0)+e.d;q.cr=q.cr||e.cr}}}
    else emit('pvp_'+e.k,e);
  }
}
// Le dessin de l'arme pour un palier du duel : chaque famille n'a pas les mêmes images
const chArme=(a,n)=>a+'_'+(a==='sarbacane'?Math.min(3,(n-1)>>1):a==='riz'?Math.min(7,n):a==='fusee'?Math.min(11,3+n):a==='dragon'?Math.min(11,8+((n-1)>>1)):chR(n));
const chR=n=>Math.min(11,Math.round((n-1)*1.84));
function pvpStep(dt){
  const a=G.ar,B=a.B,v=a.v;
  if(a.live)dirPas(a);else if(a.t0>0&&!B.c[0].choix){const n=Math.ceil(a.t0);a.t0-=dt;if(Math.ceil(a.t0)!==n)emit('pvpCompte',{n:Math.ceil(a.t0)});if(a.t0>1.0)return}
  if(!a.live&&(!B.c[0].choix||B.c[0].ia!==null)&&a.t0<=0&&!a.pause&&!a.fige){a.acc=Math.min(a.acc+dt,.2);while(a.acc>=PVP.pas){a.acc-=PVP.pas;pvpPas(B);if(B.ev.length)pvpJoue(B.ev.splice(0))}}
  else if(B.ev.length)pvpJoue(B.ev.splice(0));
  for(const s of a.shots)s.q+=dt*(s.w==='patate'||s.w==='fusee'?2.5:4.2);a.shots=a.shots.filter(s=>s.q<1||(emit('pvpTouche',s),false));
  for(const o of a.vols)o.q+=dt/B.g.vol;a.vols=a.vols.filter(o=>o.q<1);
  if((a.garde+=dt)>3){a.garde=0;pvpGarde()}
  if(B.over&&!G.over&&(!a.live||a.live.sur)){if(!a.fin){box.set('duelgarde',null);emit('pvpChute',{})}if((a.fin+=dt)>1.5){G.over={kind:'pvp',win:B.over.win,nul:B.over.nul,temps:B.over.temps,h:B.over.h,t:B.over.t,a};emit(B.over.win?'pvpGagne':'fail2',{})}}
}
// ── Le doigt ── k : 'd' posé, 'm' glissé, 'u' levé ; x, y dans le repère du terrain
const chPres=(x,y)=>{let b=null;for(let i=0;i<PVP.cases;i++){const [X,Y]=chCase(0,i),d=Math.hypot(X-x,Y-58-y);if(!b||d<b.d)b={i,d}}return b};
function pvpDoigt(k,x,y){
  const a=G.ar,B=a&&a.B;if(!B||B.over||B.c[0].choix||a.t0>0){if(a)a.main=null;return}const U=B.c[0].u;
  if(k==='d'){
    if(B.orb&&Math.hypot(chOr(B.orb)[0]-x,chOr(B.orb)[1]-y)<100){arGeste(a,'o');return}
    const b=chPres(x,y);
    if(b.d<78&&U[b.i]){if(a.sel>=0&&a.sel!==b.i){if(chFus(a.sel,b.i))return}a.main={i:b.i,x,y,x0:x,y0:y,g:false};return}
    a.sel=-1;let t=null;for(const e of B.c[0].e){const p=chSur(0,e.s),d=Math.hypot(p.x-x,p.y-40-y);if(d<(e.boss?120:80)&&(!t||d<t.d))t={d,e}}
    if(t){arGeste(a,'v',t.e.i);emit('pvpVise',{x:t.e})}
  }else if(k==='m'&&a.main){a.main.x=x;a.main.y=y;if(Math.hypot(x-a.main.x0,y-a.main.y0)>22)a.main.g=true}
  else if(k==='u'&&a.main){
    const q=a.main;a.main=null;if(!q.g){a.sel=a.sel===q.i?-1:q.i;if(a.sel>=0)sfx('ui');return}a.sel=-1;const b=chPres(q.x,q.y);if(b.i===q.i||b.d>110||!U[b.i])return;chFus(q.i,b.i);
  }
}
function chFus(i,j){const a=G.ar,U=a.B.c[0].u;if(arGeste(a,'f',i,j)){a.sel=-1;return true}if(U[i]&&U[j]){a.sel=-1;emit('pvpNon',{i:j,max:U[i].n===U[j].n})}return false}
const chOr=o=>[516+o.x*330,CHF+6];
function pvpQuitte(){box.set('duelgarde',null);G.ar=null;G.pandas=[];G.shots=[];G.cv=0;syncSquad();emit('pvpBye',{})}
