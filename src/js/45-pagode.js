// Pagode des 100 étages : normal, puis difficile. On y grimpe d'une traite jusqu'à l'étage qui résiste, sans limite d'entrées.
// Seule la force permanente compte, comme en raid. Chaque étage paie une fois par saison (un mois). Aucun hasard dans les gains.
const PAG={top:100,from:25,hardAt:50,time:45,next:.9,yin:20,yang:40,max:10,harmony:1.25,
 // Force de bande demandée. Le difficile commence là où le normal devient sérieux
 need:(n,h)=>170*Math.pow(1.5,n-1+(h?45:0)),
 count:n=>5+Math.floor(n%10*.7),cost:l=>l};
const YYS=['yin','yang'],pagDone=h=>S.pag[h?'h':'n'],pagHardOpen=()=>S.pagMax[0]>=PAG.hardAt;
const yyMult=t=>S.yy[t]?1+.1*(S.yy[t]-1):1;
const harmony=()=>S.eq.some(k=>k&&k.startsWith('yin'))&&S.eq.some(k=>k&&k.startsWith('yang'))?PAG.harmony:1;
const bestTier=()=>Object.keys(S.disc).reduce((a,k)=>isYY(k)?a:Math.max(a,wpn(k).r),0);
// Une arme Yin ou Yang ne fusionne pas : son palier suit toujours la meilleure arme trouvée par le joueur
function syncYY(){
  const r=bestTier();
  for(const t of YYS)if(S.yy[t]){
    const n=t+'_'+r,old=Object.keys(S.inv).find(k=>k.startsWith(t+'_')&&S.inv[k]>0);if(old===n)continue;
    if(old){delete S.inv[old];S.eq=S.eq.map(k=>k===old?n:k);S.bag=S.bag.map(k=>k===old?n:k)}
    S.inv[n]=1;
  }
}
function upYY(t){const l=S.yy[t];if(!l||l>=PAG.max||S.perle<PAG.cost(l))return false;S.perle-=PAG.cost(l);S.yy[t]++;return true}
// Faiblesse : une famille d'armes par tranche de 10 étages fait le double. En difficile, une autre fait la moitié
const pagWeak=n=>fams(bestTier())[Math.floor((n-1)/10)*2%5],pagTough=n=>fams(bestTier())[(Math.floor((n-1)/10)*2+3)%5];
const pagHit=t=>G.mode!=='pagode'?1:t===pagWeak(G.lvl)?2:G.hard&&t===pagTough(G.lvl)?.5:1;
function pagGift(n,h){
  const g={};
  if(n%10===0){g.jade=30+n/2;g.perle=h?2:1}else if(n%5===0)g.seal=6+Math.floor(n/10);else if(n%2)g.amber=10+Math.floor(n/2);else g.jade=5;
  if(!h)for(const t of YYS)if(n===PAG[t]&&!S.yy[t])g.arme=t;
  return g;
}
function newPagoda(){if(S.pag.k!==seasonKey())S.pag={k:seasonKey(),n:0,h:0}}
function startPagode(h){
  if(pagDone(h)>=PAG.top||h&&!pagHardOpen())return false;
  view(true);G.mode='pagode';G.trees=[];G.shots=[];G.throws=[];G.thief=null;G.clearT=0;G.over=null;G.hard=!!h;G.lvl=pagDone(h)+1;G.won=0;G.gain={};G.nextIn=0;
  G.cu=G.cam+MIDU;G.rad=430;pagFloor();return true;
}
function pagFloor(){
  const n=G.lvl,king=n%10===0,c=king?5:PAG.count(n),hp=PAG.need(n,G.hard)*22,open=FOES.filter(f=>n>=f[3]*2-1),a0=Math.random()*6.283;G.timer=PAG.time;
  const foe=(k,a,d,hp,o)=>addTree(G.cu+Math.cos(a)*d,Math.sin(a)*d,hp,{mob:true,foe:k,cd:rand(.5,2),...o});
  for(let i=0;i<c-(king?1:0);i++){const f=open[(i+n)%open.length];foe(f[0],a0+i*2.4,rand(270,390),hp*(king?.08:1/c),{sp:f[2]})}
  if(king)foe(n%20?'gyin':'gyang',-1.57,250,hp*.68,{king:true,sp:34,r:80,z:1});
  G.done=0;G.total=c;if(!G.won||king||n%10===1)emit('floor',{n,king:king&&(n%20?'gyin':'gyang')});
}
function pagWon(){
  const n=G.lvl,h=G.hard,g=pagGift(n,h);S.pag[h?'h':'n']=n;S.pagMax[h?1:0]=Math.max(S.pagMax[h?1:0],n);G.won++;
  for(const k in g)if(k!=='arme'){S[k]+=g[k];G.gain[k]=(G.gain[k]||0)+g[k]}noteJade('pagode');
  if(g.arme){S.yy[g.arme]=1;G.gain.arme=g.arme;syncYY();fixEquip()}
  if(n%10===0)passXp(PASS.raid);if(n%20===0)giveBox();
  emit('floorWon',{n});
  if(n>=PAG.top){G.over={kind:'pagode',win:true,lvl:n,hard:h,won:G.won,gain:G.gain};return}
  G.lvl++;G.nextIn=PAG.next;
}
// Les gardiens foncent sur le panda le plus proche et l'étourdissent un instant
function moveGuards(dt){
  for(const t of alive()){
    let p=null,d=1e9;for(const x of G.pandas){const l=Math.hypot(x.u-t.u,x.v-t.v);if(l<d){d=l;p=x}}if(!p||p.u===undefined)continue;
    if(mord(t,dt,()=>{t.cd=3;if(d<(t.king?190:135)){p.stun=t.king?1.3:.8;emit('stun',{p:p.i})}}))continue;
    t.cd-=dt;const near=t.king?130:78,back=t.cd>2.2?-1.6:1,[gv,gc]=t.king||back<0?[1,0]:geste(t,dt,d),q=t.sp*dt,v=q*back*gv,c=q*gc,du=(p.u-t.u)/(d||1),dv=(p.v-t.v)/(d||1);
    if(d>near||back<0){t.u+=du*v-dv*c;t.v+=dv*v+du*c}
    else if(t.cd<=0&&!t.cache&&!t.abri&&!t.roule)t.att=0
    const a=t.u-G.cu,l=Math.hypot(a,t.v),m=G.rad-20;if(l>m){t.u=G.cu+a/l*m;t.v*=m/l}
  }
}
