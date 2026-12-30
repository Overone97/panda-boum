// Les petits dragons de la Chasse et de la Pagode : un par monde, chacun son geste. Les chefs restent les vrais boss.
// [dessin, points de vie, vitesse, première vague]. Les nouveaux arrivent un par un, pour qu'on apprenne à les connaître
const FOES=[['bambou',1,54,1],['lanterne',.8,68,3],['givre',2,42,6],['pierre',1.35,50,10],['braise',1.35,64,14],['spore',1.4,64,18],['corail',1.15,66,23],['nuage',1.15,66,28],['marron',1.25,60,33],['sucre',1.1,62,38],['rouage',1.4,64,44]];
const FOEN={bambou:['Croque-Pousse','Il prend son élan, puis fonce'],lanterne:['Lampion Farceur','Il zigzague en volant'],givre:['Grêlin','Il glisse de plus en plus vite. Chaque coup le ralentit'],pierre:['Galet Têtu','Blessé, il rentre dans sa carapace'],braise:['Double-Tison','Il se sépare en deux quand il tombe'],spore:['Bondichampi','Il avance par grands bonds'],corail:['Pince-Vague','Il plonge et devient intouchable un instant'],nuage:['Nuagin','Sa clochette soigne ses voisins'],marron:['Roule-Marron','Il se met en boule et roule très vite'],sucre:['Papillotin','Son papier encaisse les premiers coups'],rouage:['Tic-Tac','Il file, ralentit, puis remonte son ressort']};
// Démarche : longueur d'un cycle de huit images, en unités du jeu, pour que les pieds suivent le sol. Négatif : cycles par seconde (ailes, onde)
const ALLURE={bambou:66,givre:105,pierre:58,braise:54,braise2:40,lanterne:-1.3,corail:-1,nuage:-1.3,marron:58,sucre:60,sucre2:52,rouage:54};
// Images à préparer avant un combat : les dragons déjà apparus à la vague w
const foePics=(w=S.hunt+1)=>FOES.filter(f=>w>=f[3]).flatMap(f=>f[0]==='braise'?['m_braise_p','m_braise2_p']:f[0]==='pierre'?['m_pierre_p','m_pierre2']:f[0]==='marron'?['m_marron_p','m_marron2']:f[0]==='sucre'?['m_sucre_p','m_sucre2_p']:['m_'+f[0]+'_p']).flatMap(k=>k.endsWith('_p')?[k,k.replace(/_p$/,'_a_p')]:[k]);
// Morsure : le dragon se ramasse, bondit, mord à mi-course, puis se remet. Rend vrai tant qu'elle dure ; f est appelé quand les crocs se ferment
const MORD=.66;
function mord(t,dt,f){
  if(t.att===undefined)return false;const a=t.att;t.att+=dt/(t.king?1.25:1);if(a<.34&&t.att>=.34)f();if(t.att>=MORD)t.att=undefined;return true;
}
const mordCase=t=>Math.min(7,Math.floor(t.att/MORD*8));
// Case de la planche à montrer maintenant
function foulee(t,dt){
  if(t.foe==='spore'){const s=t.saut||0,c=(t.age||0)%1.15;return s?s<.12?3:s<.42?4:s<.64?5:s<.9?6:7:c<.09?7:c>.34?2:t.age*3.4&1}
  const a=ALLURE[t.foe],d=t.pu===undefined?0:Math.hypot(t.u-t.pu,t.v-t.pv);t.pu=t.u;t.pv=t.v;if(t.ph===undefined)t.ph=hash(t.v+t.u);
  if(a<0)t.ph+=dt*-a*1;
  // Croque-Pousse gratte le sol avant de foncer. À l'arrêt, chacun finit son pas et se pose
  else if(t.elan===-1)t.ph+=dt*3;
  else if(d>dt*5)t.ph+=Math.min(d,60)/a;
  else{const r=Math.ceil(t.ph*2-.02)/2;t.ph=Math.min(r,t.ph+dt*1.2)}
  return Math.floor((t.ph%1)*8+.01)%8;
}
// Embuscade : à la troisième étape de chaque monde (dès le deuxième), des dragons du monde sortent des bambous et foncent sur la bande.
// Ils prennent la place de quelques bambous, avec les mêmes points de vie : l'étape dure aussi longtemps, et leur morsure étourdit à peine
const EMB={from:7,n:4,bite:.5};
const embuscade=(s=S.s)=>s>=EMB.from&&s%5===2;
function moveEmbuscade(dt){
  const nb=G.pandas.filter(x=>x.u!==undefined).length;
  for(const t of alive()){
    if(!t.mob)continue;
    // Chacun choisit sa proie, la moins entourée d'abord : quatre dragons ne s'empilent pas sur le même panda
    let p=G.pandas.find(x=>x.i===t.proie),d=1e9;if(!p||p.u===undefined||t.nb!==nb){p=null;t.nb=nb;t.proie=undefined;for(const x of G.pandas)if(x.u!==undefined){const l=Math.hypot(x.u-t.u,x.v-t.v)+400*alive().filter(o=>o!==t&&o.mob&&o.proie===x.i).length;if(l<d){d=l;p=x}}if(p)t.proie=p.i}if(p)d=Math.hypot(p.u-t.u,p.v-t.v);if(!p||t.u-G.cam>900)continue;
    if(mord(t,dt,()=>{if(d<170&&!(p.stun>0)){p.stun=EMB.bite;emit('stun',{p:p.i})}}))continue;
    t.cd-=dt;const [gv,gc]=geste(t,dt,d),v=t.sp*dt*gv,c=t.sp*dt*gc,du=(p.u-t.u)/(d||1),dv=(p.v-t.v)/(d||1);
    for(const o of alive())if(o!==t&&o.mob){const a=t.u-o.u,b=t.v-o.v,l=Math.hypot(a,b)||1;if(l<125){const k=(1-l/125)*260*dt;t.u+=a/l*k;t.v=clamp(t.v+(b/l||.5)*k,-200,310)}}
    if(d>112){t.u+=du*v-dv*c;t.v=clamp(t.v+dv*v+du*c,-200,310)}else if(t.cd<=0&&!t.cache&&!t.abri&&!t.roule){t.att=0;t.cd=rand(2.2,3.2)}
  }
}
// Chefs de la Chasse, toutes les dix vagues : [boss, taille]
const CHEFS=['singe','sanglier','yeti','lion','lave','crapaud','kraken','phenix','renard','guimauve','vapeur'];
// Un pas d'ennemi vers sa cible, à la distance d. Rend [vitesse, écart de côté]. En moyenne, chacun garde la vitesse de son tableau
function geste(t,dt,d){
  const a=t.age=(t.age===undefined?Math.random()*3:t.age)+dt;t.cache=t.abri=0;
  switch(t.foe){
    case 'bambou':{const c=a%2.6;t.elan=c>1.7?c<2.05?-1:1:0;return [c<1.7?.72:c<2.05?-.15:2.6,0]}
    case 'lanterne':return [.92,Math.cos(a*1.5)*.85*Math.min(1,d/260)*Math.min(1,68/t.sp)];
    case 'givre':t.el=Math.min(1.7,(t.el===undefined?.55:t.el)+dt*.17);return [t.el,0];
    case 'pierre':if(!t.coq&&t.hp<t.max*.7||t.coq===1&&t.hp<t.max*.35){t.coq=(t.coq||0)+1;t.coqT=1.5;emit('coque',{u:t.u,v:t.v})}
      if(t.coqT>0){t.coqT-=dt;t.abri=1;return [0,0]}return [1,0];
    case 'spore':{const c=a%1.15;t.saut=c>.5?(c-.5)/.65:0;return [t.saut?1.77:0,0]}
    case 'corail':{const c=a%4.6;t.cache=c>3.4&&d>190?1:0;t.fond=c>3.4&&d>190?Math.min(1,(c-3.4)*5,(4.6-c)*5):0;return [1,0]}
    case 'nuage':if((t.soin=(t.soin===undefined?2:t.soin)-dt)<=0){t.soin=3.2;const l=alive().filter(x=>x!==t&&!x.king&&x.hp<x.max&&Math.hypot(x.u-t.u,x.v-t.v)<190);for(const x of l){x.hp=Math.min(x.max,x.hp+x.max*.12);x.vert=1}if(l.length)emit('soin',{u:t.u,v:t.v,l:l.map(x=>[x.u,x.v])})}return [1,0];
    // En boule : il file tout droit, puis se déroule et marche
    case 'marron':{const c=a%3.4,e=Math.min(1,Math.max(0,c-1.9)*4,(3.4-c)*4);t.roule=c>1.9&&d>140;t.tr=c-1.9;return [.42+1.45*e,0]}
    // Le ressort : à fond, puis de moins en moins vite, puis un arrêt pour le remonter
    case 'rouage':{const c=a%2.6;t.remonte=c>2;return [c>2?0:2.2*(1-c*.36)*Math.min(1,c*4,(2-c)*6),0]}
  }
  return [1,0];
}
// Coup reçu : la carapace encaisse, la boule de neige perd son élan
function encaisse(t,d){if(t.abri)return d*.3;if(t.foe==='givre'&&t.el)t.el=Math.max(.5,t.el-.16);
  // Le papier du bonbon : il absorbe jusqu'à un tiers des points de vie, puis se déchire et le dragon accélère
  if(t.foe==='sucre'){if(t.pap===undefined)t.pap=t.max*.33;t.pap-=d;if(t.pap>0)return 0;d=-t.pap;t.foe='sucre2';t.sp*=1.35;emit('papier',{u:t.u,v:t.v})}
  return d}
// Le Double-Tison se sépare : deux petits, plus vifs
function scission(t){
  if(t.foe!=='braise')return;
  for(const s of [-1,1])addTree(t.u+s*34,t.v+s*12,t.max*.22,{mob:true,foe:'braise2',sp:t.sp*1.15,z:t.z,cd:rand(.6,1.6),r:t.r});G.total+=2;emit('scission',{u:t.u,v:t.v});
}
Object.assign(EN,{'Croque-Pousse':'Shoot Muncher','Il prend son élan, puis fonce':'Winds up, then charges','Lampion Farceur':'Tricky Lantern','Il zigzague en volant':'Zigzags through the air','Grêlin':'Hailie','Il glisse de plus en plus vite. Chaque coup le ralentit':'Slides faster and faster. Every hit slows it down','Galet Têtu':'Stubborn Pebble','Blessé, il rentre dans sa carapace':'Hides in its shell when hurt',
 'Double-Tison':'Twin Ember','Il se sépare en deux quand il tombe':'Splits in two when it falls','Bondichampi':'Shroomhopper','Il avance par grands bonds':'Moves in big leaps','Pince-Vague':'Wave Diver','Il plonge et devient intouchable un instant':'Dives and cannot be hit for a moment','Nuagin':'Cloudlet','Sa clochette soigne ses voisins':'Its bell heals nearby friends','Roule-Marron':'Rolling Burr','Il se met en boule et roule très vite':'Curls into a ball and rolls very fast','Papillotin':'Candy Wrapper','Son papier encaisse les premiers coups':'Its wrapper takes the first hits','Tic-Tac':'Tick-Tock','Il file, ralentit, puis remonte son ressort':'Dashes, slows down, then winds its spring again','Vallée d\'automne':'Autumn Valley','Royaume des sucreries':'Candy Kingdom','Cité mécanique':'Clockwork City','Tes ennemis':'Your enemies','Pas encore rencontré':'Not met yet'});
