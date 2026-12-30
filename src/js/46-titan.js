// La Chasse au Titan : règles du combat de 30 secondes. Le géant suit une partition : runes à toucher, poings à esquiver, boule à casser.
// Les dégâts ne dépendent que des pandas (arme, étoiles, skin) et de l'adresse du joueur : la même échelle pour toute la guilde, vérifiée par le serveur (migrations 023 et 025)
const TITAN={time:30,tries:3,k:10,weak:1.5,sonne:2,sonneT:3.4,elan:10,rune:.028,poing:2.2,rayon:205,main:2.15,mainKo:1.9,tapS:5,tapK:.15,npc:.55};
// Niveaux : 60 000 points de vie, puis 10 % de plus par niveau (la même échelle que le serveur, migration 025)
const TNIV={pv:60000,pas:1.1,bonus:.02,max:20},titanPV=l=>Math.round(TNIV.pv*TNIV.pas**(l-1));
// Pièces d'armure : elles tombent quand il a perdu cette part de ses points de vie, et chacune est un cadeau pour toute la guilde
const TPIECES=[['gantg','Gantelet gauche',.12,{jade:10}],['epauled','Épaulière droite',.26,{jade:10,seal:2}],['gantd','Gantelet droit',.42,{jade:15}],['epauleg','Épaulière gauche',.58,{jade:15,seal:3}],['plastron','Plastron',.75,{jade:20}],['casque','Couronne',.9,{jade:30,seal:5}]];
const TPRIX={vaincu:{jade:100,box:1},jour:{jade:40}};
// Ancienne chasse de 24 heures : ses derniers cadeaux restent dus jusqu'à fin janvier 2027
const TVIEUX=[[.1,15,0,0],[.24,15,2,0],[.4,20,0,0],[.58,20,3,0],[.78,30,0,0],[1,40,5,1]],TVPRIX={win:{jade:150,box:1},draw:{jade:110},lose:{jade:80},npcwin:{jade:100,box:1},npclose:{jade:60}};
const piecesTombees=(pts,pv)=>TPIECES.filter(p=>pts>=p[2]*pv).length;
// Bonus de guilde : 2 % de récolte par niveau gagné, 40 % au plus
const guildBonus=()=>Math.min(TNIV.max,Math.max(0,(S.guN||1)-1))*TNIV.bonus;
// Une faiblesse par jour. Deux familles comptent ensemble quand l'une devient l'autre aux paliers plus élevés
const TFAIBLE=[['jaderay'],['patate'],['sarbacane','fusee'],['baguettes'],['riz','dragon']];
const faibleDuJour=()=>Math.floor(Date.now()/864e5)%5;
const faibleArme=n=>TFAIBLE[n].find(t=>fams(bestTier()).includes(t))||TFAIBLE[n][0];
const TPARTITION=[['runes',4],['main',1],['boule',7],['runes',4],['poing',2],['main',2],['boule',9],['runes',6],['main',2],['runes',8]];
// Endroits où une rune s'allume, en pixels depuis le pied du Titan
const TRUNES=[[0,-335],[-242,-440],[242,-440],[0,-560],[-300,-150],[300,-150],[-110,-250],[110,-250],[0,-140],[-150,-520],[150,-520]];
const TITANV=320;                                      // le centre du Titan est à 320 pixels au-dessus de son pied
// Rien à toucher sous l'affichage du haut : sur un écran court, la boule et les runes descendent. haut est mesuré par le dessin
const titanHaut=(y,r)=>Math.max(y,G.ti&&G.ti.haut!==undefined?G.ti.haut+r:-9999);
const titanTeam=()=>myTeam().reduce((a,f)=>a+duelPow(f.l),0);
// Ce que la bande ferait en une seconde, sans toucher l'écran : sert d'étalon
const titanDps=()=>S.eq.reduce((a,k,i)=>{if(!k)return a;const w=wpn(k),T=WTYPES[w.t];return a+hitDamage(true)*wMult(w.r)*T.k*RULES.baseRate*T.rate*wRate(w.r)*(1+starBonus(S.star[i]))*yyMult(w.t)*(w.t==='riz'?5:1)},0)*(1+critRate()*(critMult()-1));
// o : le Titan de la guilde (lv, hp, dealt, weak) ou rien pour l'essai
function startTitan(o){
  view(true);const ref=titanTeam()*TITAN.k,w=o||{trial:1,lv:0,dealt:0,hp:ref*6,weak:faibleDuJour(),used:0};
  Object.assign(G,{mode:'titan',trees:[],shots:[],throws:[],thief:null,timer:TITAN.time,clearT:0,over:null,atk:null,guest:null,cu:G.cam+MIDU,rad:2000,done:0,total:1,frenzy:0,gauge:0,steer:null,aim:null,aimT:0});
  G.pandas=G.pandas.filter(p=>p.i<4);
  const p0=piecesTombees(w.dealt,w.hp);
  G.ti={w,ref,k:ref/(titanDps()*TITAN.time),dmg:0,elan:0,max:0,at:0,t:1.6,st:'pause',runes:[],poings:[],p0,p:p0,fall:[],stats:{rune:0,esquive:0,boule:0,pris:0},b:addTree(G.cu,20-TITANV,1e300,{boss:'titan',titan:true,r:60})};
  emit('titan',{});
}
const guildeEnDirect=()=>{const T=G.ti;return Math.min(T.w.hp,Math.round(T.w.dealt+T.dmg))};
const elanMult=()=>1+G.ti.elan/TITAN.elan;
function elan(n){const T=G.ti;T.elan=clamp(T.elan+n,0,TITAN.elan);T.max=Math.max(T.max,T.elan)}
function titanBlesse(d,crit,u,v){
  const T=G.ti;if(T.mort)return;d*=elanMult()*(G.atk&&G.atk.st==='sonne'?TITAN.sonne:1);T.dmg+=d;T.b.shake=1;emit('hit',{u:u===undefined?T.b.u:u,v:v===undefined?T.b.v:v,d,crit,boss:true,tr:T.b});
  while(T.p<TPIECES.length&&guildeEnDirect()>=TPIECES[T.p][2]*T.w.hp){const k=TPIECES[T.p][0];T.p++;T.fall.push({k,at:G.time});emit('piece',{k,n:T.p})}
  // Plus un point de vie : il s'effondre, et l'essai s'arrête là
  if(!T.mort&&guildeEnDirect()>=T.w.hp){T.dmg=T.w.hp-T.w.dealt;T.mort=G.time;T.runes=[];T.poings=[];T.fini=1.9;G.atk=null;for(const p of G.pandas)p.ko=null;emit('titanMort',{})}
}
// Un coup réussi du joueur : une part fixe de l'étalon
const titanCoup=(q,u,v)=>titanBlesse(G.ti.ref*q,true,u,v);
function runeNeuve(xy,t=1.35){
  const T=G.ti,L=TRUNES.filter(r=>titanHaut(r[1],80)===r[1]&&!T.runes.some(o=>o.x===r[0]&&o.y===r[1])&&(!T.last||r!==T.last)),r=xy||pick(L);T.last=r;T.runes.push({x:r[0],y:r[1],t,d:t,gros:!!xy});emit('rune',{});
}
function poingNeuf(){
  const T=G.ti,m=G.mid||{u:G.cu,v:330},c=T.poings.length?T.poings[T.poings.length-1].s*-1:m.u<G.cu?-1:1;
  // Le poing vise la bande : il faut l'emmener ailleurs, du doigt
  T.poings.push({s:c,u:G.cu+clamp(m.u-G.cu,-250,250),v:clamp(m.v,250,430),t:1.55,d:1.55,st:'leve'});emit('leve',{});
}
// La grande frappe : toute une moitié de la salle, celle où se trouve la bande. Il faut passer de l'autre côté
function mainNeuve(){
  const T=G.ti,m=G.mid||{u:G.cu},der=T.poings.length?T.poings[T.poings.length-1]:null,c=der?-der.s:m.u<G.cu?-1:1;
  T.poings.push({s:c,moitie:true,u:G.cu+c*175,v:345,t:TITAN.main,d:TITAN.main,st:'leve'});emit('leve',{moitie:true});
}
// Un panda à cheval sur la ligne est sauvé : 30 pixels de marge pour le joueur
const sousPoing=(p,x)=>p.moitie?(x.u-G.cu)*p.s>30:Math.hypot(x.u-p.u,(x.v-p.v)*1.25)<TITAN.rayon;
function titanStep(dt){
  const T=G.ti,a=G.atk;if(T.mort){if(T.fini>0&&(T.fini-=dt)<=0)titanEnd();return}T.t-=dt;
  for(const r of T.runes)r.t-=dt;T.runes=T.runes.filter(r=>r.t>0);
  for(const p of T.poings){
    p.t-=dt;if(p.t>0)continue;
    if(p.st==='leve'){
      p.st='pose';p.t=p.d=1.5;let n=0;for(const q of G.pandas){const x=pandaAt(q);if(sousPoing(p,x)){n++;const d=p.moitie?TITAN.mainKo:TITAN.poing;q.ko={k:2,t:d,d,n:3,at:G.time};q.vu=q.vv=0;q.beam=null;emit('pris',{p:q.i,k:2,u:x.u,v:x.v})}}
      emit('ecrase',{u:p.u,v:p.v,moitie:p.moitie,n});
      if(n){elan(-3);T.stats.pris+=n}else{elan(2);T.stats.esquive++;emit('dodge',{u:p.u,v:p.v-60});if(!p.moitie||!T.poings.some(o=>o!==p&&o.st==='leve'))runeNeuve([p.u-G.cu,p.v-20-90],1.4)}
    }else if(p.st==='pose'){p.st='rentre';p.t=p.d=.45}else p.fin=true;
  }
  T.poings=T.poings.filter(p=>!p.fin);
  if(a&&a.st==='attend'&&T.st==='boule'){if(T.libre!==a){T.libre=a;T.st='pause';T.t=.5}a.t=1e9}
  if(T.t>0)return;
  if(T.st==='pause'){
    const [k,n]=TPARTITION[T.at++%TPARTITION.length];T.st=k;T.n=n;T.t=0;
    if(k==='boule'){
      const l=G.pandas.filter(p=>eqOf(p.i)).sort(()=>Math.random()-.5),t=2.9;T.t=1e9;T.libre=null;
      G.atk={st:'charge',b:T.b,k:pick([0,1,3,5]),nom:'Colère du Titan',dur:t,t,need:n,tap:0,cible:l.slice(0,Math.max(1,l.length-1)),esq:false};emit('charge',{k:G.atk.k});return;
    }
  }
  if(T.st==='runes'){if(T.n-->0){runeNeuve();T.t=.72}else{T.st='pause';T.t=.7}}
  else if(T.st==='main'){if(T.n-->0){mainNeuve();T.t=1.75}else{T.st='pause';T.t=1.4}}
  else if(T.st==='poing'){if(T.n-->0){poingNeuf();T.t=1.25}else{T.st='pause';T.t=1.5}}
}
// Un toucher pendant la chasse : rune, sinon une petite salve, limitée pour que l'adresse compte plus que la vitesse du doigt
function titanTap(u,v){
  const T=G.ti,x=u-G.cu,y=v-20,r=T.runes.map(r=>[Math.hypot(r.x-x,r.y-y),r]).sort((a,b)=>a[0]-b[0])[0];
  if(r&&r[0]<105){
    T.runes=T.runes.filter(o=>o!==r[1]);T.stats.rune++;elan(1);emit('runeOk',{u:G.cu+r[1].x,v:20+r[1].y,gros:r[1].gros});titanCoup(TITAN.rune*(r[1].gros?2:1),G.cu+r[1].x,20+r[1].y+40);return;
  }
  tapWin=tapWin.filter(t=>G.time-t<1);emit('tap',{u,v});if(tapWin.length>=TITAN.tapS)return;tapWin.push(G.time);for(const p of G.pandas)fire(p,true);
}
function titanEnd(tot){
  const T=G.ti;if(G.over)return;G.atk=null;for(const p of G.pandas)p.ko=null;G.steer=null;
  G.over={kind:'titan',win:true,dmg:Math.round(T.dmg),w:T.w,p0:T.p0,p:T.p,mort:!!T.mort,elan:T.max,stats:T.stats,stop:!!tot};emit('titanFin',{});
}
function endTitan(){G.ti=null;G.atk=null;G.pandas=[];G.shots=[];syncSquad()}
