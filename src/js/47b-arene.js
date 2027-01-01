// L'Arène, joueur contre joueur : les règles, sans affichage. Force égale pour tous : l'avancée du joueur n'ouvre que du choix.
// Une équipe : 4 pandas sur 6 cases, {a: famille d'arme, c: colonne 0 à 2, r: 0 devant, 1 derrière, s: skin}, 10 points au plus, et un pouvoir.
// Le combat avance par pas fixes : la même suite de gestes donne toujours le même résultat. Équilibre mesuré par tools/arene.mjs
const PVP={temps:30,pts:10,dup:2,pas:1/30,from:27,jauge:11,orbe:.3,orbes:[5,12,19,26],orbeT:2.4,couvert:.5,fin:20,finK:1.7,prepa:1.6,jour:5};
// c: prix, hp: vie, d: dégâts, t: secondes entre deux tirs, w: le dessin de l'arme, from: étape qui l'ouvre
const PARM={
 sarbacane:{c:1,hp:2850,d:66,t:.5,w:'sarbacane_2',from:0,n:'Sarbacane',x:'Petit prix, grosse santé. Empêche sa cible de se soigner.'},
 riz:{c:2,hp:3000,d:122,t:.8,w:'riz_4',from:0,n:'Lance-riz',x:'Le plus solide. Très fort placé devant, faible derrière.'},
 baguettes:{c:2,hp:2320,d:121,t:.85,w:'baguettes_4',from:0,n:'Arbalète',x:'Traverse : touche aussi le panda de la même colonne.'},
 patate:{c:3,hp:2140,d:160,t:1.25,w:'patate_4',from:0,n:'Lance-patate',x:'Explose : touche aussi les voisins. Punit les bandes serrées.'},
 jaderay:{c:3,hp:2120,d:0,h0:92,h1:256,t:.25,w:'jaderay_4',from:30,n:'Rayon',x:'Chauffe : plus il reste sur la même cible, plus il fait mal.'},
 fusee:{c:3,hp:2240,d:252,t:1.3,w:'fusee_5',from:40,n:'Fusées',x:'Passe au-dessus : vise derrière, sans gêne.'},
 dragon:{c:4,hp:2290,d:166,t:1.2,w:'dragon_8',from:55,n:'Dragon',x:'Traverse et explose à la fois. Cher, mais redoutable.'}};
// dur: durée de l'effet, k: sa force, ch: temps pendant lequel l'adversaire le voit venir
const PPOW={
 bouclier:{n:'Bouclier',from:0,ch:.25,dur:3,k:.36,x:'3 secondes presque sans dégâts. Lance-le quand l\'autre prépare son coup.'},
 soin:{n:'Thé chaud',from:0,ch:.9,k:.32,x:'Rend un tiers de leur vie à tes pandas debout.'},
 bombe:{n:'Bombe',from:33,ch:1.5,k:430,x:'Frappe toute la bande adverse. On la voit venir.'},
 gel:{n:'Gel',from:45,ch:.8,dur:2.7,x:'Fige la bande adverse et arrête le pouvoir qu\'elle prépare.'}};
// La règle de la semaine, la même pour tout le monde : elle change chaque lundi
const PREGLE=[
 {n:'Semaine du souffle',x:'Les pouvoirs se chargent plus vite.',jauge:7.5},
 {n:'Semaine à découvert',x:'Devant ne protège plus derrière.',couvert:1},
 {n:'Semaine des bambous dorés',x:'Deux fois plus de bambous dorés à attraper.',orbes:[4,7.5,11,14.5,18,21.5,25,28]},
 {n:'Semaine des costauds',x:'Tous les pandas ont plus de vie.',vie:1.2},
 {n:'Semaine du sprint',x:'Les dégâts montent dès la 10e seconde.',fin:10}];
const pvpSem=(d=Date.now())=>Math.floor((d/864e5+3)/7),pvpRegle=(w=pvpSem())=>PREGLE[((w-2976)%PREGLE.length+PREGLE.length)%PREGLE.length];
// Les ligues : nom, points pour y entrer, couleur, cadeau donné une seule fois, jade de fin de mois
const PLIG=[['Bambou',0,'#6fae45',null,40],['Grue',300,'#5fa9cf',{jade:100},80],['Tigre',600,'#e2892f',{deco:'ligtigre'},130],['Lion',900,'#e0b02e',{jade:200,box:1},190],['Phénix',1200,'#d9493c',{deco:'ligphenix'},260],['Dragon',1500,'#7a5cc0',{deco:'ligdragon',jade:300},350]];
const ligDe=p=>PLIG.reduce((a,l,i)=>p>=l[1]?i:a,0);
// Trois marches par ligue, de III à I ; la dernière ligue n'en a pas
const ligNom=p=>{const i=ligDe(p);return PLIG[i][0]+(i<PLIG.length-1?' '+['III','II','I'][Math.min(2,Math.floor((p-PLIG[i][1])/100))]:'')};
const pvpOuvre=(k,max=mainS().max)=>max>=(PARM[k]||PPOW[k]).from;
const pvpPrix=l=>l.reduce((a,f)=>a+PARM[f.a].c,0);
// Pourquoi une équipe ne peut pas combattre, ou rien
function pvpFaute(l,pow){
  if(!Array.isArray(l)||l.length!==4)return 'nombre';if(new Set(l.map(f=>f.c+3*f.r)).size!==4)return 'case';
  if(l.some(f=>!PARM[f.a]||l.filter(q=>q.a===f.a).length>PVP.dup))return 'double';if(pvpPrix(l)>PVP.pts)return 'points';if(!PPOW[pow])return 'pouvoir';return '';
}

// ── Le combat ── A : le joueur (camp 0), B : l'adversaire (camp 1). ia : adresse du camp joué par le jeu, de 0 à 1, ou null si un doigt le dirige
function pvpNeuf(A,B,o={}){
  const g={...PVP,vie:1,...(o.regle||{})};
  const u=[A,B].flatMap((T,m)=>T.team.map((f,n)=>({i:m*10+n,m,n,a:f.a,c:f.c,r:f.r,s:f.s,max:Math.round(PARM[f.a].hp*g.vie),hp:Math.round(PARM[f.a].hp*g.vie),cd:.25+.09*((n*3+m*0)%4),heat:0,foc:null,nosoin:0,gel:0,dmg:0})));
  const h=T=>T.team.reduce((a,f)=>a*31%9973+f.c*7+f.r*3+f.a.length,T.pow.length);
  // pile : à adresse égale, qui attrape le premier bambou doré. Le tirage suit les équipes, pas le camp
  return {g,pile:+(h(A)>h(B)),t:0,u,ev:[],orb:null,on:0,over:null,sc:[0,0],c:[A,B].map((T,m)=>({pow:T.pow,j:0,ch:null,bouc:0,foc:null,focT:0,ia:(o.ia||[null,.5])[m],vu:0,n:0,or:0}))};
}
const pvpVifs=(B,m)=>B.u.filter(x=>x.m===m&&x.hp>0);
const pvpCouvert=(B,x)=>x.r===1&&B.u.some(y=>y.m===x.m&&y.c===x.c&&y.r===0&&y.hp>0);
// Sans ordre du joueur : devant d'abord, au plus près de sa colonne. Les fusées commencent par derrière
function pvpCible(B,x){
  const L=pvpVifs(B,1-x.m);if(!L.length)return null;const f=B.c[x.m].foc;if(f!==null){const t=L.find(y=>y.i===f);if(t)return t}
  const v=x.a==='fusee'?1:0;return L.sort((a,b)=>(a.r===v?0:10)+Math.abs(a.c-x.c)+a.c*.01-(b.r===v?0:10)-Math.abs(b.c-x.c)-b.c*.01)[0];
}
function pvpMal(B,x,y,d,o={}){
  if(y.hp<=0)return 0;const c=B.c[y.m];if(!o.perce&&pvpCouvert(B,y))d*=B.g.couvert;if(c.bouc>0)d*=PPOW.bouclier.k;if(B.t>=B.g.fin)d*=B.g.finK;
  d=Math.min(y.hp,Math.round(d));y.hp-=d;if(x)x.dmg+=d;B.ev.push({k:'mal',de:x?x.i:-1,a:y.i,d,laser:o.laser,bouc:c.bouc>0});
  if(y.hp<=0){B.c[1-y.m].j=Math.min(1,B.c[1-y.m].j+.08);B.ev.push({k:'ko',a:y.i});for(const q of B.c)if(q.foc===y.i)q.foc=null}return d;
}
function pvpTir(B,x,y){
  const p=PARM[x.a],L=pvpVifs(B,y.m),col=L.filter(z=>z!==y&&z.c===y.c),pres=L.filter(z=>z!==y&&Math.abs(z.c-y.c)<2);
  if(x.a==='jaderay'){if(x.sur!==y.i){x.sur=y.i;x.heat=0}x.heat=Math.min(1,x.heat+p.t/4.5);B.ev.push({k:'laser',de:x.i,a:y.i,h:x.heat});pvpMal(B,x,y,(p.h0+p.h1*x.heat)*p.t,{laser:1});return}
  B.ev.push({k:'tir',de:x.i,a:y.i,w:p.w});
  if(x.a==='sarbacane'){pvpMal(B,x,y,p.d);y.nosoin=3}
  else if(x.a==='riz')pvpMal(B,x,y,p.d*(x.r===0&&y.r===0?1.1:x.r===1?.85:1));
  else if(x.a==='baguettes'){pvpMal(B,x,y,p.d,{perce:1});for(const z of col)pvpMal(B,x,z,p.d*.8,{perce:1})}
  else if(x.a==='patate'){pvpMal(B,x,y,p.d);for(const z of pres)pvpMal(B,x,z,p.d*.5,{perce:1})}
  else if(x.a==='fusee')pvpMal(B,x,y,p.d,{perce:1});
  else{pvpMal(B,x,y,p.d,{perce:1});for(const z of pres)pvpMal(B,x,z,p.d*(z.c===y.c?.7:.35),{perce:1})}
}
// Gestes du joueur : viser, lancer son pouvoir, attraper le bambou doré
function pvpVise(B,m,i){const y=B.u.find(x=>x.i===i);if(!y||y.hp<=0||y.m===m)return false;B.c[m].foc=i;B.c[m].focT=B.t;return true}
function pvpLance(B,m){const c=B.c[m];if(c.j<1||c.ch||B.over||B.t<B.g.prepa)return false;c.j=0;c.n++;c.ch={k:c.pow,t:PPOW[c.pow].ch,d:PPOW[c.pow].ch};B.ev.push({k:'charge',m,p:c.pow});return true}
function pvpOrbe(B,m){if(!B.orb)return false;B.orb=null;const c=B.c[m];c.or++;c.j=Math.min(1,c.j+B.g.orbe);B.ev.push({k:'orbe',m});return true}
function pvpEffet(B,m,k){
  const p=PPOW[k],c=B.c[m],e=B.c[1-m];B.ev.push({k:'pouvoir',m,p:k});
  if(k==='bouclier')c.bouc=p.dur;
  else if(k==='soin')for(const x of pvpVifs(B,m)){if(x.nosoin>0&&x.hp<x.max){B.ev.push({k:'nosoin',a:x.i});continue}const d=Math.min(x.max-x.hp,Math.round(x.max*p.k));x.hp+=d;if(d)B.ev.push({k:'soin',a:x.i,d})}
  else if(k==='bombe')for(const x of pvpVifs(B,1-m))pvpMal(B,null,x,p.k,{perce:1});
  else if(e.bouc>0)B.ev.push({k:'bloque',m:1-m});
  else{for(const x of pvpVifs(B,1-m))x.gel=p.dur;if(e.ch){e.ch=null;B.ev.push({k:'coupe',m:1-m})}}
}
// Le camp joué par le jeu. s : adresse, de 0 (lent, sans calcul) à 1 (vif et malin)
function pvpIA(B,m,s){
  const c=B.c[m],e=B.c[1-m],moi=pvpVifs(B,m),eux=pvpVifs(B,1-m),reac=1-.65*s;
  if(B.orb&&B.orb.t>1.75-.95*s+((B.on+m+B.pile)%2)*.12)pvpOrbe(B,m);
  if(s>.3&&(c.foc===null||B.t-c.focT>5)&&B.t>B.g.prepa+reac){const v=y=>y.hp*(pvpCouvert(B,y)?1/B.g.couvert:1)/(s>.6?PARM[y.a].c+2:1),t=eux.slice().sort((a,b)=>v(a)-v(b))[0];if(t&&t.i!==c.foc)pvpVise(B,m,t.i);c.focT=B.t}
  if(c.j<1){c.vu=0;return}
  const perdu=1-moi.reduce((a,x)=>a+x.hp,0)/moi.reduce((a,x)=>a+x.max,0),menace=e.ch&&(e.ch.k==='bombe'||e.ch.k==='gel');c.vu+=B.g.pas;
  const veut=c.pow==='bombe'?c.vu>reac&&e.bouc<=0:c.pow==='gel'?c.vu>reac&&(e.ch||c.vu>2):c.pow==='soin'?perdu>.3&&c.vu>reac:menace&&e.ch.d-e.ch.t>reac*.9||c.vu>4||B.t>25;
  if(veut)pvpLance(B,m);
}
function pvpPas(B){
  if(B.over)return;const dt=B.g.pas;B.t+=dt;
  if(B.on<B.g.orbes.length&&B.t>=B.g.orbes[B.on]){B.on++;B.orb={t:0,x:[-1,1,0][B.on%3]};B.ev.push({k:'orbeNe'})}else if(B.orb&&(B.orb.t+=dt)>PVP.orbeT)B.orb=null;
  if(B.t>=B.g.prepa){
    for(const c of B.c){if(!c.ch){const a=c.j;c.j=Math.min(1,c.j+dt/B.g.jauge);if(a<1&&c.j>=1)B.ev.push({k:'pret',m:B.c.indexOf(c)})}c.bouc=Math.max(0,c.bouc-dt)}
    // L'ordre change à chaque pas : aucun avantage de place
    const o=Math.round(B.t/dt)%2;
    for(const m of [o,1-o]){const c=B.c[m];if(c.ia!==null&&c.ia!==undefined)pvpIA(B,m,c.ia)}
    // Deux pouvoirs qui partent au même instant ont lieu tous les deux, le bouclier d'abord
    const K=[o,1-o].filter(m=>B.c[m].ch&&(B.c[m].ch.t-=dt)<=0).map(m=>{const k=B.c[m].ch.k;B.c[m].ch=null;return [m,k]});for(const [m,k] of K.sort((a,b)=>(b[1]==='bouclier')-(a[1]==='bouclier')))pvpEffet(B,m,k);
    const F=[];
    for(const x of o?[...B.u].reverse():B.u){if(x.hp<=0)continue;x.nosoin=Math.max(0,x.nosoin-dt);if(x.gel>0){x.gel-=dt;continue}x.cd-=dt;if(x.cd>0)continue;const y=pvpCible(B,x);if(y){x.cd+=PARM[x.a].t;F.push([x,y])}}
    for(const [x,y] of F)if(y.hp>0)pvpTir(B,x,y);else x.cd=.1;
  }
  const v=[0,1].map(m=>B.u.filter(x=>x.m===m).reduce((a,x)=>a+x.hp/x.max,0)/4);B.sc=v;
  if(v[0]<=0||v[1]<=0||B.t>=B.g.temps)B.over={win:v[0]>v[1],nul:v[0]===v[1],t:B.t,sc:v,temps:v[0]>0&&v[1]>0};
}
