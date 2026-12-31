// Boss éveillés : chaque boss déjà vaincu en aventure revient en version de nuit, sur 10 niveaux.
// Contenu de fin de partie : essais illimités, aucune chance, chaque niveau paie une seule fois et renforce la bande pour toujours.
const EV={top:10,time:45,from:25,bonus:.03,next:1.6,
 // Même échelle que les raids : un boss éveillé de niveau l vaut un dragon de niveau « rang »
 rank:(i,l)=>13+i*2.5+(l-1)*5.5,hp:(i,l)=>935*Math.pow(1.6,EV.rank(i,l)-1),
 jade:(i,l)=>8+i+2*l,seal:(i,l)=>l%5?0:6+i+2*l};
const evLv=i=>(S.ev||[])[i]||0;
const evOpen=i=>S.max>=i*5+5;
const evSum=()=>(S.ev||[]).reduce((a,n)=>a+(n||0),0);
const evBonus=()=>evSum()*EV.bonus;
function startEveil(i){
  if(!evOpen(i)||evLv(i)>=EV.top)return false;
  G.mode='eveil';G.nid=false;G.trees=[];G.shots=[];G.throws=[];G.thief=null;G.done=0;G.total=1;G.clearT=0;G.over=null;G.nextIn=0;
  G.evb=i;G.lvl=evLv(i)+1;G.won=0;G.gain={};eveilBoss();return true;
}
function eveilBoss(){
  G.timer=EV.time;G.throwIn=3;
  addTree(G.cam+440,20,EV.hp(G.evb,G.lvl),{boss:WORLDS[G.evb].boss,nuit:true,r:100});emit('boss',{});
}
function eveilWon(t){
  if(G.nid){G.throws=[];emit('bossdead',{u:t.u,v:t.v,foe:t.boss});nidFin(true);return}
  const i=G.evb,l=G.lvl,g={jade:EV.jade(i,l),seal:EV.seal(i,l)};
  S.ev=WORLDS.map((_,k)=>evLv(k));S.ev[i]=l;G.won++;G.throws=[];G.keep=true;passXp(PASS.arena);if(l%5===0)giveBox();
  for(const k in g)if(g[k]){S[k]+=g[k];G.gain[k]=(G.gain[k]||0)+g[k]}noteJade('eveil');
  emit('bossdead',{u:t.u,v:t.v,foe:t.boss});emit('jade',{u:t.u,v:t.v,n:4});
  if(l>=EV.top)eveilEnd();else{G.lvl++;G.nextIn=EV.next}
}
function eveilEnd(){if(G.nid){nidFin(false);return}const b=G.trees.find(t=>t.boss);G.over={kind:'eveil',win:G.lvl>=EV.top&&evLv(G.evb)>=EV.top,i:G.evb,lvl:G.lvl,won:G.won,gain:G.gain,left:b?clamp(b.hp/b.max,0,1):1}}
