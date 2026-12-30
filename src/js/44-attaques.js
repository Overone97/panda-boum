// Attaques des boss de raid : le boss se cabre et charge une boule, puis la lance sur les pandas.
// Trois façons de réagir : casser la boule en la tapant, écarter la bande du doigt pendant le vol, ou taper un panda pris pour le libérer.
// [nom, durée, pandas visés (9 : tous), touches pour libérer, couleurs]
const ATK=[['Prison de jade',5,1,4,['#23a884','#6fe6be']],['Piment géant',3.6,2,3,['#e0402a','#ffb52e']],['Gong du tonnerre',2.3,9,3,['#ffd23a','#fff0b0']],
 ['Berceuse de minuit',6,1,2,['#7a5cd0','#ffe28a']],['Cloches d\'or',4.5,1,4,['#f0b32c','#fff0b0']],['Grand gel céleste',5,1,4,['#a9dcfa','#ffffff']]];
// Les boss éveillés ont chacun la leur, à partir des mêmes effets
const EVATK={sanglier:[2,'Coup de groin'],singe:[4,'Cloches du marché'],yeti:[5,'Souffle du blizzard'],lion:[0,'Éclats du temple'],lave:[1,'Sauce infernale'],crapaud:[3,'Vapeurs du marais'],kraken:[5,'Eau des abysses'],phenix:[1,'Plumes ardentes'],renard:[3,'Vent d\'automne'],guimauve:[0,'Sirop collant'],vapeur:[2,'Jet de vapeur']};
const ATKR={first:6,every:8.5,charge:2.9,vol:.8,sonne:3,mult:1.5,part:.03,r:96};
// Où se forme la boule, en pixels du jeu depuis le pied du boss
const orbeXY=b=>b.titan?[0,TITANV+titanHaut(-455,130)]:b.lvl?[-215,-415]:[-150,(PATE['b_'+b.boss]||[0,-300])[1]*1.05];
const orbeUV=b=>{const [x,y]=orbeXY(b),u=x/VX;return {u:b.u+u,v:b.v+y+u*VY}};
const atkOf=b=>b.lvl?[dragonForm(b.lvl),ATK[dragonForm(b.lvl)][0]]:EVATK[b.boss]||[0,ATK[0][0]];
const libre=p=>{const k=p.ko;p.ko=null;if(k)emit('libre',{p:p.i,k:k.k})};
function atkStep(dt,b){
  let a=G.atk;const P=G.pandas;
  if(!b||G.mode!=='raid'&&G.mode!=='eveil'&&G.mode!=='titan'){if(a){G.atk=null;for(const p of P)p.ko=null}return}
  if(b.titan&&(!a||a.st==='attend')){for(const p of P)if(p.ko&&(p.ko.t-=dt)<=0)libre(p);return}
  if(!a)a=G.atk={st:'attend',t:ATKR.first,b};
  for(const p of P)if(p.ko&&(p.ko.t-=dt)<=0)libre(p);
  if(a.b!==b){for(const p of P)p.ko=null;G.atk={st:'attend',t:ATKR.first,b};return}
  // Seul un joueur qui dirige sa bande esquive : sans lui, l'attaque suit le panda qu'elle vise
  if(a.st==='vol'){if(G.steer){a.esq=true;for(const m of a.pts)m.l=(m.l||0)+Math.hypot(m.p.vu,m.p.vv)*dt}else if(!a.esq)for(const m of a.pts){const q=pandaAt(m.p);m.u=q.u;m.v=q.v}}
  if((a.t-=dt)>0)return;
  const lv=b.titan?1:b.lvl||EV.rank(G.evb,G.lvl),tour=Math.floor((lv-1)/24);
  if(a.st==='attend'){
    const [k,nom]=atkOf(b),A=ATK[k],n=A[2]===9?P.length:clamp(A[2]+(Math.floor(lv-1)%4>1?1:0)+Math.min(1,tour),1,Math.min(3,Math.max(1,P.length-1))),l=P.filter(p=>eqOf(p.i));
    if(!l.length)return;for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}
    a.dur=a.t=Math.max(2.3,ATKR.charge-.15*tour);Object.assign(a,{st:'charge',k,nom,need:Math.min(12,7+tour*2),tap:0,cible:l.slice(0,n)});G.throws=[];emit('charge',{k});
  }else if(a.st==='charge'){
    a.st='vol';a.dur=a.t=ATKR.vol;a.from=orbeUV(b);a.esq=false;a.pts=a.cible.map(p=>{const q=pandaAt(p);p.hold=ATKR.vol+.1;return {p,u:q.u,v:q.v}});S.atkN=(S.atkN||0)+1;emit('lance',{k:a.k});
  }else if(a.st==='vol'){
    const A=ATK[a.k];
    for(const m of a.pts){const q=pandaAt(m.p);if(!P.includes(m.p))continue;
      if(A[2]!==9&&a.esq&&(Math.hypot(q.u-m.u,q.v-m.v)>55||m.l>120)){if(G.ti){elan(1);G.ti.stats.esquive++}emit('dodge',{u:m.u,v:m.v});continue}
      m.p.ko={k:a.k,t:A[1],d:A[1],n:A[3],at:G.time};m.p.vu=m.p.vv=0;m.p.beam=null;if(G.ti){elan(-1);G.ti.stats.pris++}emit('pris',{p:m.p.i,k:a.k,u:q.u,v:q.v})}
    a.st='attend';a.t=ATKR.every;a.fin=G.time;
  }else{a.st='attend';a.t=ATKR.every}
}
// Un toucher sur la boule ou sur un panda pris. Rend vrai s'il a servi
function atkTap(u,v){
  const a=G.atk;if(!a)return false;
  if(a.st==='charge'){
    const o=orbeUV(a.b);
    if(Math.hypot(o.u-u,o.v-v)<ATKR.r+20){
      a.tap++;a.coup=G.time;emit('fissure',{u:o.u,v:o.v,k:a.k});
      if(a.tap>=a.need){a.st='sonne';a.t=a.b.titan?TITAN.sonneT:ATKR.sonne;a.cible=[];S.atkN=(S.atkN||0)+1;emit('contre',{u:o.u,v:o.v,k:a.k});if(G.ti){elan(3);G.ti.stats.boule++;titanCoup(.06)}else hit(a.b,a.b.max*ATKR.part,true)}
      return true;
    }
  }
  let best=null,d=ATKR.r;for(const p of G.pandas)if(p.ko){const q=pandaAt(p),l=Math.hypot(q.u-u,q.v-45-v);if(l<d){d=l;best=p}}
  if(!best)return false;best.ko.coup=G.time;emit('fissure',{u:best.u,v:best.v-45,k:best.ko.k});if(--best.ko.n<=0)libre(best);return true;
}
