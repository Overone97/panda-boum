// Le Duel de châteaux, joueur contre joueur : les règles, sans affichage. Les deux camps partent de zéro avec la même suite d'ennemis.
// On invoque, on fusionne, on améliore ; chaque ennemi battu part attaquer l'autre château. Force égale pour tous : l'avancée n'ouvre que du choix.
// Tout l'état tient dans B, en données simples : on peut l'enregistrer et reprendre le duel. Équilibre mesuré par tools/chateaux.mjs
const PVP={pas:1/30,temps:110,orage:65,cases:12,coeurs:5,deck:4,rang:7,pal:2.15,b0:60,c0:10,cp:2.2,rev:2.2,up0:40,upk:1.9,upd:.6,upmax:4,
 hp0:32,hpk:1.045,sp:1/13,ne:2,ne2:1.7,env:.9,envo:1.3,vol:1.1,boss:[20,42,64],bhp:13,ork:.014,recul:.15,foule:12,elan:1.5,jauge:26,jkill:.022,or:[9,19,31,42,53,64,76,88,100],orT:3,orv:26};
// d: dégâts, t: secondes entre deux tirs, w: le dessin de l'arme du palier 1 au dernier, from: étape qui l'ouvre
const PARM={
 sarbacane:{co:'#35b4ff',d:7.4,t:.5,from:0,n:'Sarbacane',x:'Tire vite et ralentit sa cible.'},
 riz:{co:'#a66bff',d:7,t:.9,from:0,n:'Lance-riz',x:'Touche les 3 premiers ennemis à la fois.'},
 baguettes:{co:'#ffd52e',d:10.5,t:.95,from:0,n:'Arbalète',x:'Traverse : touche aussi ceux qui suivent.'},
 patate:{co:'#ff8a1c',d:14.2,t:1.5,from:0,n:'Lance-patate',x:'Explose au milieu des groupes.'},
 jaderay:{co:'#12d6a8',d:0,h0:9,h1:36,t:.25,from:30,n:'Rayon',x:'Chauffe sur la même cible. Le roi contre les boss.'},
 fusee:{co:'#ff6cc0',d:82,t:1.6,from:40,n:'Fusées',x:'Vise toujours l\'ennemi le plus costaud.'},
 dragon:{co:'#ee3a30',d:7.5,t:1.4,from:55,n:'Dragon',x:'Met le feu : la brûlure continue toute seule.'}};
// ch: temps de préparation, dur: durée de l'effet
const PPOW={
 bouclier:{n:'Bouclier',from:0,ch:.2,dur:9,x:'Les ennemis qui touchent ton château repartent chez l\'autre !'},
 soin:{n:'Thé chaud',from:0,ch:.6,dur:8,k:.8,x:'Rend 1 cœur et réveille ta bande : elle tire plus vite.'},
 bombe:{n:'Bombe',from:33,ch:.9,k:.24,x:'Explose sur tout ton chemin. Parfaite quand il est plein.'},
 gel:{n:'Gel',from:45,ch:.3,dur:4,x:'Fige tous les ennemis devant ton château.'}};
// Les ennemis du chemin. h: vie, v: vitesse, b: bambous donnés
const PENN={n:{h:1,v:1,b:7},r:{h:.6,v:1.55,b:6},c:{h:2.7,v:.72,b:15},g:{h:.42,v:1.1,b:3}};
// Les atouts : un au départ, un après chaque boss, à choisir parmi trois. C'est ce qui rend chaque duel différent
const PATOUT={
 pluie:{n:'Pluie de bambous',x:'Une grosse poignée de bambous, tout de suite.',i:'bambou'},
 solde:{n:'Petits prix',x:'Invoquer coûte 25 % moins cher.',i:'armes'},
 chance:{n:'Coup de chance',x:'1 invocation sur 4 arrive au palier 2.',i:'etoile'},
 vite:{n:'Doigts agiles',x:'Toute ta bande tire 12 % plus vite.',i:'vitesse'},
 crit:{n:'Coup critique',x:'1 tir sur 8 fait triple dégâts.',i:'puissance'},
 course:{n:'Bottes de course',x:'Tes envois courent 25 % plus vite.',i:'boost',a:1},
 dur:{n:'Armures',x:'Tes envois ont 45 % de vie en plus.',i:'combats',a:1},
 double:{n:'Deux pour un',x:'1 envoi sur 3 part en double.',i:'renfort',a:1},
 charge:{n:'Grand souffle',x:'Ton pouvoir se charge 40 % plus vite.',i:'pvsoin'},
 coeur:{n:'Muraille',x:'1 cœur de plus pour ton château.',i:'pvbouclier'},
 boss:{n:'Chasseur de boss',x:'Double dégâts contre les boss.',i:'boss'},
 fusion:{n:'Belle fusion',x:'Chaque fusion te rend des bambous.',i:'synergie'}};
// La règle de la semaine, la même pour tout le monde : elle change chaque lundi
const PREGLE=[
 {n:'Semaine du souffle',x:'Les pouvoirs se chargent plus vite.',jauge:18},
 {n:'Semaine des coureurs',x:'Tous les ennemis courent plus vite.',sp:1/11},
 {n:'Semaine dorée',x:'Tu commences avec deux fois plus de bambous.',b0:120},
 {n:'Semaine des murailles',x:'Chaque château a 6 cœurs.',coeurs:6},
 {n:'Semaine des géants',x:'Les boss arrivent plus tôt.',boss:[14,34,56]}];
const pvpSem=(d=Date.now())=>Math.floor((d/864e5+3)/7),pvpRegle=(w=pvpSem())=>PREGLE[((w-2976)%PREGLE.length+PREGLE.length)%PREGLE.length];
// Les ligues : nom, points pour y entrer, couleur, cadeau donné une seule fois, jade de fin de mois
const PLIG=[['Bambou',0,'#6fae45',null,40],['Grue',300,'#5fa9cf',{jade:100},80],['Tigre',600,'#e2892f',{deco:'ligtigre'},130],['Lion',900,'#e0b02e',{jade:200,box:1},190],['Phénix',1200,'#d9493c',{deco:'ligphenix'},260],['Dragon',1500,'#7a5cc0',{deco:'ligdragon',jade:300},350]];
const ligDe=p=>PLIG.reduce((a,l,i)=>p>=l[1]?i:a,0);
// Trois marches par ligue, de III à I ; la dernière ligue n'en a pas
const ligNom=p=>{const i=ligDe(p);return PLIG[i][0]+(i<PLIG.length-1?' '+['III','II','I'][Math.min(2,Math.floor((p-PLIG[i][1])/100))]:'')};
const pvpOuvre=(k,max=mainS().max)=>max>=(PARM[k]||PPOW[k]).from;
// Pourquoi une bande ne peut pas combattre, ou rien
const pvpFaute=(d,pow)=>!Array.isArray(d)||d.length!==PVP.deck||new Set(d).size!==d.length?'nombre':d.some(a=>!PARM[a])?'arme':!PPOW[pow]?'pouvoir':'';

// ── Le duel ── A : le joueur (camp 0), D : l'adversaire (camp 1), {deck, pow, st}. ia : adresse du camp joué par le jeu, de 0 à 1, ou null
// st, la façon de jouer relevée sur les vraies parties du joueur : am (goût des améliorations), me (fusions pareilles), v (vitesse)
// Chaque camp a ses propres tirages : gi pour ses gestes, gr pour ses tirs, gb pour ses atouts. Un geste de l'un ne change donc jamais ce que l'autre va tirer
const pvpDe=(o,k)=>(o[k]=(o[k]*16807)%2147483647)/2147483647,pvpHas=(B,m)=>pvpDe(B.c[m],'gr'),pvpTire=(B,l,m)=>l[Math.floor((m===undefined?pvpDe(B,'gr'):pvpDe(B.c[m],'gi'))*l.length)];
// Une puissance au même résultat sur tous les téléphones : Math.pow peut différer d'un navigateur à l'autre, et deux amis doivent voir le même duel
const pvpPui=(b,x)=>{let r=1,n=Math.floor(x);for(let i=0;i<n;i++)r*=b;return r*(1+(b-1)*(x-n))};
// Les numéros : chacun les siens, pour que ceux d'un camp ne dépendent jamais de l'autre. B.o : l'ordre des camps, le même sur les deux téléphones d'un duel en direct
const pvpNum=(B,m,k)=>{const c=B.c[m];return (B.o[m]+1)*1e6+k*3e5+(c.id[k]=(c.id[k]||0)+1)};
// Un duel gardé avant la 0.77 reçoit ce qui lui manque
function pvpRemet(B){B.g={...PVP,...B.g};if(!B.o)B.o=[0,1];B.c.forEach((c,m)=>{if(!c.gr){c.gr=1+(B.gr+m*7919)%2147483645;c.gi=1+(B.gr+m*104729+31)%2147483645}if(!c.gb)c.gb=1+(B.gr+m*15485863+77)%2147483645;if(!c.id)c.id=[B.id,B.id,B.id]});return B}
function pvpNeuf(A,D,o={}){
  const g={...PVP,...(o.regle||{})};delete g.n;delete g.x;const gr=1+(o.graine===undefined?Math.floor(Math.random()*2e9):o.graine)%2147483645;
  const gc=k=>1+(gr*(k+2)*69621)%2147483645,O=o.ordre||[0,1],B={g,gr,ge:(gr*48271)%2147483647,o:O,t:0,ev:[],nx:.5,bs:0,on:0,orb:null,pre:null,over:null,
   c:[A,D].map((T,m)=>({deck:[...T.deck],pow:T.pow,gr:gc(O[m]),gi:gc(O[m]+2),gb:gc(O[m]+4),id:[],ia:(o.ia||[null,.5])[m],st:{am:.5,me:.5,v:.5,...(T.st||{})},h:g.coeurs,b:g.b0,ni:0,u:Array(g.cases).fill(null),up:{},e:[],arr:[],j:0,ch:null,bouc:0,gel:0,the:0,foc:null,bon:{},choix:null,at:.6,
    n:{k:0,or:0,i:0,f:0,fp:0,u:0,p:0,en:0,d:0,du:{}}}))};
  if(o.direct)B.di={k:0,pz:0,cw:0};for(const m of B.o)pvpChoix(B,m);return B;
}
const pvpPrixInv=(B,m)=>{const c=B.c[m];return Math.round((B.g.c0+c.ni*B.g.cp)*(c.bon.solde?.75:1))};
const pvpPrixUp=(B,m,a)=>{const n=B.c[m].up[a]||0;return n>=B.g.upmax?null:Math.round(B.g.up0*pvpPui(B.g.upk,n))};
const pvpVieN=B=>B.g.hp0*pvpPui(B.g.hpk,B.t)*(B.t>B.g.orage?1+(B.t-B.g.orage)*(B.t-B.g.orage)*B.g.ork:1);
const pvpForce=(B,m,x)=>pvpPui(B.g.pal,x.n-1)*(1+B.g.upd*(B.c[m].up[x.a]||0));
// ── Gestes ──
function pvpInv(B,m){
  const c=B.c[m],p=pvpPrixInv(B,m),L=c.u.map((x,i)=>x?-1:i).filter(i=>i>=0);if(B.over||c.choix||!L.length||c.b<p)return -1;
  c.b-=p;c.ni++;c.n.i++;const i=pvpTire(B,L,m);c.u[i]={id:pvpNum(B,m,0),a:pvpTire(B,c.deck,m),n:c.bon.chance&&pvpDe(c,'gi')<.25?2:1,cd:.25,heat:0,sur:null};B.ev.push({k:'inv',m,i});return i;
}
const pvpPeut=(B,m,i,j)=>{const c=B.c[m],x=c.u[i],y=c.u[j];return i!==j&&!!x&&!!y&&x.n===y.n&&x.n<B.g.rang};
// Deux pandas du même palier en donnent un plus fort. Même arme : on la garde. Armes différentes : surprise parmi les quatre
function pvpFus(B,m,i,j){
  if(B.over||!pvpPeut(B,m,i,j))return false;const c=B.c[m],x=c.u[i],y=c.u[j],pa=x.a===y.a;c.u[i]=null;c.u[j]={id:pvpNum(B,m,0),a:pa?x.a:pvpTire(B,c.deck,m),n:x.n+1,cd:.15,heat:0,sur:null};
  c.n.f++;c.n.fp+=pa;c.j=Math.min(1,c.j+.05);if(c.bon.fusion)c.b+=5+4*x.n;B.ev.push({k:'fus',m,i:j,de:i,pa,n:x.n+1});return true;
}
function pvpUp(B,m,a){const c=B.c[m],p=pvpPrixUp(B,m,a);if(B.over||c.choix||!c.deck.includes(a)||p===null||c.b<p)return false;c.b-=p;c.up[a]=(c.up[a]||0)+1;c.n.u++;B.ev.push({k:'up',m,a,n:c.up[a]});return true}
function pvpVise(B,m,id){const c=B.c[m];if(!c.e.some(e=>e.i===id))return false;c.foc=c.foc===id?null:id;return true}
function pvpLance(B,m){const c=B.c[m];if(c.j<1||c.ch||B.over)return false;c.j=0;c.n.p++;c.ch={k:c.pow,t:PPOW[c.pow].ch,d:PPOW[c.pow].ch};B.ev.push({k:'charge',m,p:c.pow});return true}
// Le bambou doré tombe entre les deux châteaux : le premier qui le touche le garde
function pvpOrbe(B,m){if(!B.orb||B.over)return false;const c=B.c[m],v=Math.round(B.g.orv+B.t*.5);B.orb=null;c.b+=v;c.n.or++;B.ev.push({k:'orbe',m,v});return true}
function pvpChoix(B,m){
  const c=B.c[m],L=Object.keys(PATOUT).filter(k=>!c.bon[k]||k==='pluie'),r=[];if(!B.t)L.splice(L.indexOf('coeur'),1);while(r.length<3){const k=L[Math.floor(pvpDe(c,'gb')*L.length)];if(!r.includes(k))r.push(k)}c.choix=r;B.ev.push({k:'choix',m});
}
function pvpPrend(B,m,n){
  const c=B.c[m],k=c.choix&&c.choix[n];if(!k)return false;c.choix=null;c.bon[k]=(c.bon[k]||0)+1;
  if(k==='pluie')c.b+=Math.round(65+B.t*1.6);else if(k==='coeur')c.h++;B.ev.push({k:'atout',m,a:k});return true;
}
// ── Ennemis ──
function pvpNait(B,m,t,o={}){
  const T=PENN[t]||PENN.n,c=B.c[m],h=Math.round(pvpVieN(B)*(o.h||T.h));const e={i:pvpNum(B,m,o.env?2:1),t,s:o.s||0,v:B.g.sp*(o.v||T.v),hp:h,max:h,b:o.b===undefined?T.b:o.b,env:!!o.env,boss:!!o.boss,q:o.q||0,sl:0,fe:0,fd:0};c.e.push(e);return e;
}
function pvpEnvoi(B,m,e,f=1){
  const c=B.c[m],n=c.bon.double&&pvpHas(B,m)<.34?2:1;
  for(let k=0;k<n;k++){B.c[1-m].arr.push({t:e.t,d:B.g.vol+k*.25,h:(PENN[e.t]||PENN.n).h*(B.t>B.g.orage?B.g.envo:B.g.env)*f*(1+B.g.elan*(.45-Math.min(1,Math.max(0,e.s))))*(c.bon.dur?1.45:1),v:(PENN[e.t]||PENN.n).v*1.1*(c.bon.course?1.25:1)});c.n.en++}
  B.ev.push({k:'envoi',m,e:e.i,s:e.s,t:e.t,n});
}
function pvpMort(B,m,e){
  const c=B.c[m];e.hp=0;c.n.k++;c.b+=e.b;c.j=Math.min(1,c.j+B.g.jkill*(c.bon.charge?1.4:1)*(e.env?.5:1));B.ev.push({k:'ko',m,e:e.i,s:e.s,t:e.t,b:e.b,boss:e.boss,env:e.env});if(c.foc===e.i)c.foc=null;
  if(e.boss){if(!e.env){pvpBossFin(B,m);if(B.pre===null||B.pre.n!==e.q){B.pre={n:e.q,m};B.c[1-m].arr.push({t:e.t,d:B.g.vol*1.6,h:B.g.bhp*.45,v:.62,boss:1});B.ev.push({k:'bossvol',m})}}}
  else if(!e.env)pvpEnvoi(B,m,e);
}
const pvpBossFin=(B,m)=>{if(!B.c[m].choix)pvpChoix(B,m)};
function pvpMal(B,m,x,e,d){
  if(!e||e.hp<=0)return;const c=B.c[m];let cr=false;if(x){if(e.boss&&c.bon.boss)d*=2;if(c.bon.crit&&x.a!=='jaderay'&&pvpHas(B,m)<.125){d*=3;cr=true}}
  d=Math.min(e.hp,d);e.hp-=d;c.n.d+=d;if(x)c.n.du[x.a]=(c.n.du[x.a]||0)+d;B.ev.push({k:'mal',m,e:e.i,d,cr,a:x&&x.a});if(e.hp<=.01)pvpMort(B,m,e);
}
function pvpTir(B,m,x,i){
  const c=B.c[m],L=c.e,p=PARM[x.a],f=pvpForce(B,m,x);let t=null;
  if(c.foc!==null)t=L.find(e=>e.i===c.foc&&e.hp>0);
  if(!t)for(const e of L)if(e.hp>0&&(!t||(x.a==='fusee'?e.hp>t.hp:e.s>t.s)))t=e;
  if(!t)return false;
  if(x.a==='jaderay'){if(x.sur!==t.i){x.sur=t.i;x.heat*=.25}x.heat=Math.min(1,x.heat+p.t/3.5);B.ev.push({k:'laser',m,i,e:t.i,h:x.heat});pvpMal(B,m,x,t,(p.h0+p.h1*x.heat)*p.t*f);return true}
  B.ev.push({k:'tir',m,i,e:t.i,a:x.a,n:x.n});const s=t.s;
  if(x.a==='sarbacane'){t.sl=1.2;pvpMal(B,m,x,t,p.d*f)}
  else if(x.a==='riz'){const r=L.filter(e=>e.hp>0&&e!==t).sort((a,b)=>b.s-a.s).slice(0,2);for(const e of [t,...r])pvpMal(B,m,x,e,p.d*f)}
  else if(x.a==='baguettes'){const r=L.filter(e=>e.hp>0&&e!==t&&e.s<=s&&e.s>s-.3).sort((a,b)=>b.s-a.s).slice(0,2);pvpMal(B,m,x,t,p.d*f);r.forEach((e,k)=>pvpMal(B,m,x,e,p.d*f*(k?.45:.7)))}
  else if(x.a==='patate'){for(const e of L.filter(e=>e.hp>0&&Math.abs(e.s-s)<.075))pvpMal(B,m,x,e,p.d*f*(e===t?1:.75))}
  else if(x.a==='dragon'){for(const e of L.filter(e=>e.hp>0&&Math.abs(e.s-s)<.05)){const fd=p.d*f*.8;e.fd=e.fe>0?Math.max(e.fd,fd)+Math.min(e.fd,fd)*.3:fd;e.fe=2.5;pvpMal(B,m,x,e,p.d*f)}}
  else pvpMal(B,m,x,t,p.d*f);
  return true;
}
function pvpCoeur(B,m,n){
  const c=B.c[m];c.h-=n;B.ev.push({k:'coeur',m,n});
  // Le château touché souffle tout le chemin : on perd un cœur, pas la partie
  for(const e of c.e)if(e.hp>0)e.s=Math.max(0,e.s-(e.boss?.12:B.g.recul));c.b+=18;
}
function pvpEffet(B,m,k){
  const p=PPOW[k],c=B.c[m];B.ev.push({k:'pouvoir',m,p:k});
  if(k==='bouclier')c.bouc=p.dur;else if(k==='gel')c.gel=p.dur;else if(k==='soin'){if(c.h<B.g.coeurs)c.h++;c.the=p.dur}
  else{const d=pvpVieN(B)*p.k;for(const e of [...c.e])pvpMal(B,m,null,e,d)}
}
// Le camp joué par le jeu : il fait les mêmes gestes qu'un doigt, l'un après l'autre. s : adresse, st : façon de jouer
function pvpIA(B,m,s,dt){
  const c=B.c[m];if(B.orb&&B.orb.v[m]===undefined)B.orb.v[m]=2.9-2.1*s+(pvpHas(B,m)-.5)*.9;if(B.orb&&B.orb.t>B.orb.v[m]){pvpOrbe(B,m);return}if((c.at-=dt)>0)return;const pre=c.e.reduce((a,e)=>Math.max(a,e.s),0),st=c.st;
  c.at=(2.9-2.3*s)*(1.2-.4*st.v)*(.8+.4*pvpHas(B,m));
  if(c.choix){let n=Math.floor(pvpHas(B,m)*3);if(st.at)for(const k of st.at)if(c.choix.includes(k)){n=c.choix.indexOf(k);break}pvpPrend(B,m,n);return}
  // Le pouvoir : au bon moment pour un bon joueur, au hasard pour un débutant
  if(c.j>=1&&!c.ch){const q=c.e.length,bon=c.pow==='bouclier'?pre>.9:c.pow==='bombe'?q>=6||pre>.85:c.pow==='gel'?pre>.75:c.h<B.g.coeurs||q>=7;if(bon||pvpHas(B,m)<.16*(1-s)){pvpLance(B,m);return}}
  const boss=c.e.find(e=>e.boss&&e.hp>0);if(s>.5&&boss&&c.foc!==boss.i&&pre<.6&&c.e.length<6){c.foc=boss.i;return}if(boss&&c.foc===boss.i&&pre>.8&&boss.s<pre)c.foc=null;
  const U=c.u.map((x,i)=>x&&{x,i}).filter(Boolean),li=c.u.length-U.length,pi=pvpPrixInv(B,m),val=a=>U.filter(q=>q.x.a===a).reduce((z,q)=>z+Math.pow(B.g.pal,q.x.n-1),0);
  // Fusionner : deux pareils de préférence, sinon quand la place manque
  const P=[];for(const a of U)for(const b of U)if(a.i<b.i&&a.x.n===b.x.n&&a.x.n<B.g.rang)P.push([a.i,b.i,a.x.a===b.x.a,a.x.n]);
  const pa=P.filter(p=>p[2]).sort((a,b)=>a[3]-b[3]);
  const fus=()=>{const l=pa.length&&pvpHas(B,m)<.35+.65*Math.max(s,st.me)?pa:P;if(!l.length)return false;const p=l.sort((a,b)=>a[3]-b[3]||val(c.u[a[0]].a)-val(c.u[b[0]].a))[0];return pvpFus(B,m,p[0],p[1])};
  if(pa.length&&(li<=7-4*(1-st.me)||c.b<pi)&&fus())return;if(li<=(st.me>.6?0:1+Math.round(2*(1-st.me)))&&fus())return;
  // Améliorer l'arme la plus présente, selon le goût du joueur
  const best=c.deck.slice().sort((a,b)=>val(b)-val(a))[0],pu=pvpPrixUp(B,m,best),tot=c.deck.reduce((z,a)=>z+val(a),0);
  if(pu!==null&&st.am>0&&tot>0){const gain=val(best)/tot*B.g.upd/(1+B.g.upd*(c.up[best]||0))/pu,gi=1/(tot+1)/pi;if(gain*st.am*2.6>gi||!li){if(c.b>=pu){pvpUp(B,m,best);return}if(pre<.55&&gain*st.am*2>gi)return}}
  if(li&&c.b>=pi)pvpInv(B,m);else if(!li)fus();
}
const pvpVague=B=>{const r=()=>(B.ge=(B.ge*16807)%2147483647)/2147483647,z=r();return B.t<7?'n':z<.5?'n':z<.68?'r':z<.84?'c':'g'};
function pvpPas(B){
  if(B.over)return;const dt=B.g.pas,g=B.g,D=B.di;
  // En direct, le temps ne se fige jamais longtemps : sans réponse, le premier atout est pris. Puis un court décompte
  if(D){D.k++;if(B.c.some(c=>c.choix)){D.cw+=dt;D.pz=B.t?.8:3;if(D.cw<(B.t?8:15))return;for(const m of B.o)if(B.c[m].choix)pvpPrend(B,m,0)}D.cw=0;if(D.pz>0){D.pz-=dt;return}}
  // Un atout à choisir arrête le temps pour tout le monde
  for(const m of B.o)if(B.c[m].choix&&B.c[m].ia!==null){B.c[m].at=0;pvpIA(B,m,B.c[m].ia,dt)}if(B.c.some(c=>c.choix))return;
  const t0=B.t;B.t+=dt;
  // La même suite d'ennemis des deux côtés
  if(B.t>=B.nx){const t=pvpVague(B);for(let k=0;k<(t==='g'?3:1);k++)for(const m of B.o)pvpNait(B,m,t,{s:-k*.03});const q=Math.min(1,B.t/g.orage);B.nx=B.t+(g.ne+(g.ne2-g.ne)*q)*(t==='g'||t==='c'?1.25:1)}
  if(B.bs<g.boss.length&&B.t>=g.boss[B.bs]){B.bs++;for(const m of B.o)pvpNait(B,m,'b'+B.bs,{h:g.bhp,v:.5,b:45,boss:1,q:B.bs});B.ev.push({k:'boss',n:B.bs})}
  if(B.on<g.or.length&&B.t>=g.or[B.on]){B.on++;B.orb={t:0,x:pvpTire(B,[-1,-.5,0,.5,1]),v:{}};B.ev.push({k:'orbeNe'})}else if(B.orb&&(B.orb.t+=dt)>g.orT)B.orb=null;
  if(t0<g.orage&&B.t>=g.orage)B.ev.push({k:'orage'});
  const o=Math.round(B.t/dt)%2;
  for(const m of [B.o[o],B.o[1-o]]){
    const c=B.c[m];if(c.ia!==null&&c.ia!==undefined)pvpIA(B,m,c.ia,dt);
    if(!c.ch){const a=c.j;c.j=Math.min(1,c.j+dt/g.jauge*(c.bon.charge?1.4:1));if(a<1&&c.j>=1)B.ev.push({k:'pret',m})}else if((c.ch.t-=dt)<=0){const k=c.ch.k;c.ch=null;pvpEffet(B,m,k)}
    c.b+=g.rev*dt;c.bouc=Math.max(0,c.bouc-dt);c.gel=Math.max(0,c.gel-dt);c.the=Math.max(0,c.the-dt);
    let pl=g.foule-c.e.length;for(const a of c.arr)if((a.d-=dt)<=0&&(a.boss||pl-->0)){a.ok=1;pvpNait(B,m,a.t,{h:a.h,v:a.v,b:a.boss?25:2,env:1,boss:a.boss})}c.arr=c.arr.filter(a=>!a.ok);
    const vit=(c.bon.vite?1.12:1)*(c.the>0?1+PPOW.soin.k:1);
    c.u.forEach((x,i)=>{if(!x)return;x.cd-=dt*vit;if(x.cd<=0)x.cd=pvpTir(B,m,x,i)?x.cd+PARM[x.a].t:.08});
    for(const e of c.e){
      if(e.hp<=0)continue;if(e.fe>0){e.fe-=dt;e.hp-=Math.min(e.hp,e.fd*dt);c.n.d+=e.fd*dt;c.n.du.dragon=(c.n.du.dragon||0)+e.fd*dt;if(e.hp<=.01){pvpMort(B,m,e);continue}}
      if(c.gel>0)continue;e.sl=Math.max(0,e.sl-dt);e.s+=e.v*dt*(e.sl>0?e.boss?.9:.77:1);
      if(e.s>=1){
        if(c.bouc>0){if(e.boss){e.s=.72;B.ev.push({k:'pare',m,boss:1})}else{e.hp=0;B.ev.push({k:'pare',m,e:e.i});pvpEnvoi(B,m,e,3)}continue}
        e.hp=0;B.ev.push({k:'entre',m,e:e.i});if(c.foc===e.i)c.foc=null;if(e.boss&&!e.env)pvpBossFin(B,m);pvpCoeur(B,m,e.boss?2:1);
      }
    }
    c.e=c.e.filter(e=>e.hp>0);
  }
  const [a,b]=B.c;if(a.h<=0||b.h<=0||B.t>=g.temps){const s=c=>Math.max(0,c.h)*1e6+c.n.k*1e3+Math.min(999,c.n.d/1e3),x=s(a),y=s(b);B.over={win:x>y,nul:x===y,t:B.t,h:[Math.max(0,a.h),Math.max(0,b.h)],temps:a.h>0&&b.h>0}}
}
// La façon de jouer d'un joueur, relevée sur son duel : elle guidera son double quand d'autres l'affronteront
function pvpStyle(B,m=0){const n=B.c[m].n,a=(n.i+n.f+n.u)/Math.max(20,B.t);return {am:+Math.min(1,n.u/Math.max(4,n.i)*3).toFixed(2),me:+(n.f?n.fp/n.f:.5).toFixed(2),v:+clamp((a-.35)/.7,0,1).toFixed(2)}}
// ── Les gestes datés d'un duel en direct ── [moment, geste, …]. Rien de ce qui vient de l'autre téléphone n'est cru sans contrôle
function pvpActe(B,m,A){
  const [,k,x,y]=A,ca=i=>Number.isInteger(i)&&i>=0&&i<B.g.cases;
  if(k==='i')return pvpInv(B,m)>=0;if(k==='f')return ca(x)&&ca(y)&&pvpFus(B,m,x,y);if(k==='u')return typeof x==='string'&&pvpUp(B,m,x);if(k==='v')return pvpVise(B,m,x);
  if(k==='p')return pvpLance(B,m);if(k==='o')return pvpOrbe(B,m);if(k==='c')return Number.isInteger(x)&&pvpPrend(B,m,x);
  if(k==='q'&&!B.over){const h=[B.c[0].h,B.c[1].h];h[m]=0;B.over={win:m===1,nul:false,t:B.t,h,temps:false,parti:m};return true}return false;
}
// Avance S jusqu'au moment K avec les gestes des deux camps, L : [les miens, les siens], à partir de J. Toujours dans le même ordre des deux côtés
function pvpVers(S,K,L,J,f){
  while(S.di.k<K&&!S.over){for(const m of S.o)while(J[m]<L[m].length&&L[m][J[m]][0]<=S.di.k){const n=S.ev.length;pvpActe(S,m,L[m][J[m]++]);if(f)f(m,S.ev.slice(n),J[m])}pvpPas(S)}
  return S;
}
