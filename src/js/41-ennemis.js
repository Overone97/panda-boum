// Les petits dragons de la Chasse et de la Pagode : un par monde, chacun son geste. Les chefs restent les vrais boss.
// [dessin, points de vie, vitesse, première vague]. Les nouveaux arrivent un par un, pour qu'on apprenne à les connaître
const FOES=[['bambou',1,54,1],['lanterne',.8,68,3],['givre',2,42,6],['pierre',1.35,50,10],['braise',1.35,64,14],['spore',1.4,64,18],['corail',1.15,66,23],['nuage',1.15,66,28]];
const FOEN={bambou:['Croque-Pousse','Il prend son élan, puis fonce'],lanterne:['Lampion Farceur','Il zigzague en volant'],givre:['Grêlin','Il glisse de plus en plus vite. Chaque coup le ralentit'],pierre:['Galet Têtu','Blessé, il rentre dans sa carapace'],braise:['Double-Tison','Il se sépare en deux quand il tombe'],spore:['Bondichampi','Il avance par grands bonds'],corail:['Pince-Vague','Il plonge et devient intouchable un instant'],nuage:['Nuagin','Sa clochette soigne ses voisins']};
// Démarche : longueur d'un cycle de huit images, en unités du jeu, pour que les pieds suivent le sol. Négatif : cycles par seconde (ailes, onde)
const ALLURE={bambou:66,givre:105,pierre:58,braise:54,braise2:40,lanterne:-1.9,corail:-1,nuage:-1.3};
// Images à préparer avant un combat : les dragons déjà apparus à la vague w
const foePics=(w=S.hunt+1)=>FOES.filter(f=>w>=f[3]).flatMap(f=>f[0]==='braise'?['m_braise_p','m_braise2_p']:f[0]==='pierre'?['m_pierre_p','m_pierre2']:['m_'+f[0]+'_p']);
// Case de la planche à montrer maintenant
function foulee(t,dt){
  if(t.foe==='spore'){const s=t.saut||0,c=(t.age||0)%1.15;return s?s<.12?3:s<.42?4:s<.64?5:s<.9?6:7:c<.09?7:c>.34?2:t.age*3.4&1}
  const a=ALLURE[t.foe],d=t.pu===undefined?0:Math.hypot(t.u-t.pu,t.v-t.pv);t.pu=t.u;t.pv=t.v;if(t.ph===undefined)t.ph=hash(t.v+t.u);
  if(a<0)t.ph+=dt*-a*(t.foe==='nuage'&&t.soin>2.7?2:1);
  // Croque-Pousse gratte le sol avant de foncer. À l'arrêt, chacun finit son pas et se pose
  else if(t.elan===-1)t.ph+=dt*3;
  else if(d>dt*5)t.ph+=Math.min(d,60)/a;
  else{const r=Math.ceil(t.ph*2-.02)/2;t.ph=Math.min(r,t.ph+dt*1.2)}
  return Math.floor((t.ph%1)*8+.01)%8;
}
// Chefs de la Chasse, toutes les dix vagues : [boss, taille]
const CHEFS=['singe','sanglier','yeti','lion','lave','crapaud','kraken','phenix'];
// Un pas d'ennemi vers sa cible, à la distance d. Rend [vitesse, écart de côté]. En moyenne, chacun garde la vitesse de son tableau
function geste(t,dt,d){
  const a=t.age=(t.age===undefined?Math.random()*3:t.age)+dt;t.cache=t.abri=0;
  switch(t.foe){
    case 'bambou':{const c=a%2.6;t.elan=c>1.7?c<2.05?-1:1:0;return [c<1.7?.72:c<2.05?-.15:2.6,0]}
    case 'lanterne':return [.92,Math.cos(a*3.4)*1.7*Math.min(1,d/260)];
    case 'givre':t.el=Math.min(1.7,(t.el===undefined?.55:t.el)+dt*.17);return [t.el,0];
    case 'pierre':if(!t.coq&&t.hp<t.max*.7||t.coq===1&&t.hp<t.max*.35){t.coq=(t.coq||0)+1;t.coqT=1.5;emit('coque',{u:t.u,v:t.v})}
      if(t.coqT>0){t.coqT-=dt;t.abri=1;return [0,0]}return [1,0];
    case 'spore':{const c=a%1.15;t.saut=c>.5?(c-.5)/.65:0;return [t.saut?1.77:0,0]}
    case 'corail':{const c=a%4.6;t.cache=c>3.4&&d>190?1:0;t.fond=c>3.4&&d>190?Math.min(1,(c-3.4)*5,(4.6-c)*5):0;return [1,0]}
    case 'nuage':if((t.soin=(t.soin===undefined?2:t.soin)-dt)<=0){t.soin=3.2;const l=alive().filter(x=>x!==t&&!x.king&&x.hp<x.max&&Math.hypot(x.u-t.u,x.v-t.v)<190);for(const x of l){x.hp=Math.min(x.max,x.hp+x.max*.12);x.vert=1}if(l.length)emit('soin',{u:t.u,v:t.v,l:l.map(x=>[x.u,x.v])})}return [1,0];
  }
  return [1,0];
}
// Coup reçu : la carapace encaisse, la boule de neige perd son élan
function encaisse(t,d){if(t.abri)return d*.3;if(t.foe==='givre'&&t.el)t.el=Math.max(.5,t.el-.16);return d}
// Le Double-Tison se sépare : deux petits, plus vifs
function scission(t){
  if(t.foe!=='braise')return;
  for(const s of [-1,1])addTree(t.u+s*34,t.v+s*12,t.max*.22,{mob:true,foe:'braise2',sp:t.sp*1.15,z:t.z,cd:rand(.6,1.6),r:t.r});G.total+=2;emit('scission',{u:t.u,v:t.v});
}
Object.assign(EN,{'Croque-Pousse':'Shoot Muncher','Il prend son élan, puis fonce':'Winds up, then charges','Lampion Farceur':'Tricky Lantern','Il zigzague en volant':'Zigzags through the air','Grêlin':'Hailie','Il glisse de plus en plus vite. Chaque coup le ralentit':'Slides faster and faster. Every hit slows it down','Galet Têtu':'Stubborn Pebble','Blessé, il rentre dans sa carapace':'Hides in its shell when hurt',
 'Double-Tison':'Twin Ember','Il se sépare en deux quand il tombe':'Splits in two when it falls','Bondichampi':'Shroomhopper','Il avance par grands bonds':'Moves in big leaps','Pince-Vague':'Wave Diver','Il plonge et devient intouchable un instant':'Dives and cannot be hit for a moment','Nuagin':'Cloudlet','Sa clochette soigne ses voisins':'Its bell heals nearby friends','Tes ennemis':'Your enemies','Pas encore rencontré':'Not met yet'});
