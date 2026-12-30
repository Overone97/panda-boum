// Combat de guilde, 4 pandas contre 4. Mêmes règles que la migration 015 : en ligne, c'est le serveur qui calcule
// et le jeu rejoue son journal. Ici, le calcul ne sert qu'au duel amical hors ligne.
const CLS=['Rapide','Perçant','Explosif'],CLSOF={sarbacane:0,riz:0,jaderay:0,baguettes:1,yin:1,patate:2,fusee:2,dragon:2,yang:2};
const clsOf=w=>CLSOF[wpn(w).t],beats=(a,b)=>b===(a+2)%3;      // Rapide bat Explosif, Explosif bat Perçant, Perçant bat Rapide
const duelPow=l=>{let p=1000;for(let i=0;i<Math.floor(l/10);i++)p=Math.floor(p*12/10);return p+Math.floor(p*2*(l%10)/100)};
const duelHp=t=>t.map(f=>duelPow(f.l)*4),teamForce=t=>Math.floor(t.reduce((a,f)=>a+f.l+10,0)/4);
const myTeam=(order=[0,1,2,3])=>order.filter(i=>S.eq[i]).map(i=>{const w=S.eq[i],t=wpn(w).t;return {w,s:S.wear[i],l:wpn(w).r*10+S.star[i]*3+(skinDort(S.wear[i])?0:SKIN[S.wear[i]].t-1)*5+(isYY(w)?S.yy[t]*2:0),i}});
function duel(A,B,hb){
  const T=[A,B],P=T.map(t=>t.map(f=>duelPow(f.l))),C=T.map(t=>t.map(f=>clsOf(f.w))),H=[duelHp(A),[...hb]],log=[];
  fight:for(let r=0;r<12;r++)for(let i=0;i<4;i++)for(let m=0;m<2;m++){
    if(!(H[m][i]>0))continue;
    const e=1-m,alive=H[e].map((h,j)=>h>0?j:-1).filter(j=>j>=0);if(!alive.length)break fight;
    const k=H[e][i]>0?i:alive[0],c=C[m][i],hits=[];
    for(const j of [k,...alive.filter(j=>j!==k)]){
      const q=j===k?[120,85,65][c]:c===2?28:c===1&&hits.length===1?45:0;if(!q)continue;
      const d=Math.floor(Math.floor(P[m][i]*q/100)*(beats(c,C[e][j])?150:beats(C[e][j],c)?70:100)/100);
      H[e][j]=Math.max(0,H[e][j]-d);hits.push([j,d]);
    }
    log.push([m,i,hits]);
  }
  return {log,won:H[1].every(h=>h<=0),hp:H[1]};
}
// Gardien : personnage du jeu qui tient un poste sans membre
function guard(force,z,n){
  const l=Math.max(0,force-10-(z===4?4:z>1?7:10));
  return [0,1,2,3].map(i=>({w:['jaderay','baguettes','patate'][(i*(1+n%2)+z+n)%3]+'_'+Math.min(11,Math.floor(l/10)),s:['classique','glouton','chef','sushi','boba','pasteque'][(i+z*2+n)%6],l}));
}

// ── Mise en scène ── les adversaires sont des pandas comme les autres, numérotés à partir de 10
const DUELPOS=[[-75,95],[-235,30],[70,215],[-120,235]];
function startDuel(r,done){
  view(true);G.mode='guerre';G.trees=[];G.shots=[];G.throws=[];G.thief=null;G.timer=0;G.clearT=0;G.over=null;G.guest=null;G.cu=G.cam+MIDU;G.rad=405;G.done=0;G.total=1;G.steer=null;
  const mk=(f,n,foe,hp)=>{const [u,v]=DUELPOS[n],max=duelPow(f.l)*4;return {i:foe?10+n:f.i??n,n,foe,cd:0,kick:0,stun:0,born:G.time,mob:true,max,hp,u:G.cu+(foe?-u:u),v:(foe?-v:v)+30,vu:0,face:foe?-1:1}};
  const me=r.team.map((f,n)=>mk(f,n,0,duelPow(f.l)*4)),foe=r.foe.map((f,n)=>mk(f,n,1,r.from[n]));
  G.duel={r,done,me,foe,at:0,wait:1.2,fast:1};G.pandas=[...me,...foe].filter(p=>p.hp>0);emit('duel',{});
}
function endDuel(){G.duel=null;G.pandas=[];G.time||(G.time=0);G.shots=[];syncSquad()}
const duelF=i=>i>9?G.duel.r.foe[i-10]:G.duel.r.team.find((f,n)=>(f.i??n)===i);
function duelHit(m,i,hits){
  const D=G.duel,T=m?D.me:D.foe,w=wpn(duelF((m?D.foe:D.me)[i].i).w);
  for(const [j,d] of hits){const t=T[j];if(t.hp<=0)continue;t.hp-=d;t.hurt=1;emit('hit',{u:t.u,v:t.v,d,crit:beats(CLSOF[w.t],clsOf(duelF(t.i).w)),tr:t});if(t.hp<=0){t.hp=0;t.dead=G.time;emit('ko',{u:t.u,v:t.v,foe:t.foe})}}
}
function duelStep(dt){
  const D=G.duel;dt*=D.fast;
  for(const p of G.pandas){p.kick=Math.max(0,p.kick-dt*7);p.hurt=Math.max(0,(p.hurt||0)-dt*5)}
  for(const s of G.shots){const d=Math.max(60,Math.hypot(s.t.u-s.a.u,s.t.v-s.a.v));s.q+=dt*900/d;if(s.q>=1){s.gone=true;emit('impact',{u:s.t.u,v:s.t.v,w:s.w,r:s.r});if(s.hits)duelHit(...s.hits)}}
  G.shots=G.shots.filter(s=>!s.gone);
  if((D.wait-=dt)>0)return;
  const a=D.r.log[D.at];
  if(!a){if(!G.shots.length&&!G.over){G.over={kind:'guerre',win:D.r.won,r:D.r,done:D.done};emit(D.r.won?'duelWon':'fail2',{})}return}
  const [m,i,hits]=a,p=(m?D.foe:D.me)[i],t=(m?D.me:D.foe)[hits[0][0]],w=wpn(duelF(p.i).w);
  // Le tour suivant attend que le tir précédent ait touché quand il vise un panda qui vient de tomber
  if(p.hp<=0||t.hp<=0){if(G.shots.length)return}
  D.at++;D.wait=.36;p.kick=1;p.tgt=t;const at={u:p.u,v:p.v};
  if(w.t==='jaderay'){p.beam={t,till:G.time+.3,r:w.r};duelHit(m,i,hits);emit('burn',{u:t.u,v:t.v,r:w.r})}
  else for(let n=0;n<(w.t==='riz'?4:1);n++)G.shots.push({p:p.i,w:w.t,r:w.r,a:at,t,q:-n*.03,d:0,bend:w.t==='patate'?70:w.t==='riz'?(n-1.5)*34:12,hits:n?null:[m,i,hits]});
  emit('fire',{p:p.i,w:w.t,r:w.r});
}
