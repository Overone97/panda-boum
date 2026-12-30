// Ce qui rend les combats vivants : ennemis mous sous les coups, morceaux de pâte, entrée des boss, ligne d'objectif (v0.30).
// L'écran ne tremble jamais : seuls les personnages se déforment
// Trois couleurs de pâte par personnage : ce qui saute quand il éclate
const PATES={bambou:['#6fb23e','#eadf9a','#3f7a2c'],lanterne:['#e0432f','#8a4fb8','#ffd257'],givre:['#f2f6fb','#6f9fd8','#8fdcf2'],pierre:['#8f9486','#c9a868','#3fae86'],braise:['#4a2f3a','#ff7a1e','#ffc83a'],spore:['#7fa04a','#c25b8f','#ead9a0'],corail:['#1f9aa8','#ff8a7a','#ffe0a8'],marron:['#9a5a34','#a8a83e','#d8432f'],sucre:['#6fc8e8','#fff6ea','#e8455c'],sucre2:['#f28fb0','#e8455c','#fff6ea'],rouage:['#cf7f45','#f0c04f','#87979c'],renard:['#e0662c','#fff0d6','#d8432f'],guimauve:['#fbe3ea','#f4a6c0','#6e3c28'],vapeur:['#cf7f45','#f0c04f','#3f3a48'],nuage:['#fff6fb','#b9a4f0','#ff9ec0'],
 sanglier:['#9a6350','#6b4038','#e8c79a'],singe:['#b0703f','#7a4a2a','#d0382f'],yeti:['#f4f7fb','#7fb6dd','#c9dcec'],lion:['#7d8799','#5f9e7e','#e8a838'],lave:['#4a2f3a','#ff7a1e','#ffc83a'],crapaud:['#5f9284','#a56bb5','#e8893a'],kraken:['#8a4f9a','#f0806a','#ffc0a4'],phenix:['#8f7fe0','#ffd75e','#ff9ec0'],gyin:['#3d3350','#8a76c9','#f4eee6'],gyang:['#f4eee6','#e8a838','#d8c4a0'],dragon:['#2ea58c','#d9484f','#f7c948']};
const palette=k=>PATES[(k||'').replace('2','')]||PATES.dragon,TEINTES=[...new Set(Object.values(PATES).flat())];
// Toutes les boulettes sur une seule image, pour ne pas multiplier les envois à la puce graphique. La première case est un œil
const boulettes=()=>once('bouts',352,352,g=>{
  const rond=(r,k)=>{g.beginPath();for(let i=0;i<=24;i++){const a=i/24*6.2832,q=r*(1+.09*Math.sin(a*2+k)+.06*Math.sin(a*3+k*2.3));g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}g.fill()};
  [null,...TEINTES].slice(0,64).forEach((c,i)=>{g.save();g.translate(-154+i%8*44,-154+(i>>3)*44);
    if(!c){g.fillStyle='#d8c9ae';rond(17,0);g.fillStyle='#fffbea';g.translate(-1,-1.5);rond(15.5,0);g.fillStyle='#1c1420';g.beginPath();g.arc(-3,1,7,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-6,-2,2.4,0,7);g.fill()}
    else{g.fillStyle=mix(c,BROWN,.4);rond(18,i);g.fillStyle=c;g.translate(-1.5,-2);rond(16,i);g.fillStyle=lite(c,.3);g.translate(-4,-5);g.scale(1,.7);rond(7,i+1);g.scale(1,1.4);g.translate(5,8);g.strokeStyle=mix(c,BROWN,.18);g.lineWidth=1.2;for(const r of [4,7]){g.beginPath();g.arc(0,0,r,.2,2.4);g.stroke()}}
    g.restore()})});
function drawBout(p,f){
  const s=boulettes(),q=s.c.width/352,sol=p.fl!==undefined&&p.y>p.fl-2,z=p.s/17*f;
  cx.save();cx.translate(p.x,p.y);if(!sol)cx.rotate(saute(p.r,4));cx.scale(z*(sol?1.2:1),z*(sol?.72:1));cx.drawImage(s.c,p.n%8*44*q,(p.n>>3)*44*q,44*q,44*q,-22,-22,44,44);cx.restore();
}
// Il éclate : boulettes à ses couleurs et ses deux yeux qui roulent
function morceaux(k,x,y,grand){
  const C=palette(k),n=grand?20:R.low>2?4:7,v=grand?620:330;
  for(let i=0;i<n+2;i++){const a=-Math.PI*rand(.08,.92),w=v*rand(.45,1),oeil=i>=n;
    part({k:'bout',n:oeil?0:1+TEINTES.indexOf(C[i%3]),x:x+rand(-22,22)*(grand?3:1),y:y+rand(-20,20)*(grand?3:1),vx:Math.cos(a)*w,vy:Math.sin(a)*w-(oeil?90:30),g:1150,vr:rand(-9,9),r:rand(0,6),s:(oeil?11:rand(13,21))*(grand?1.7:1),fl:y+(grand?120:46)+rand(-14,34),life:rand(.6,.95)+(oeil?.25:0)+(grand?.4:0),t:grand?0:-.06})}
}
// Un coup l'écrase, il rebondit comme de la gelée. Jamais plus de deux fois par seconde, même sous un tir continu
const mou=(t,a)=>{const w=t.ht===undefined?1:(G.time-t.ht)/.36;return w>=1||w<0?0:Math.sin(w*6.2832)*(1-w)*a};
// Entrée d'un boss : tout s'arrête, il arrive, prend la pose, son nom s'affiche. Toucher l'écran passe la scène
function entree(im,a,b,c,d=2.1){
  // Une seule fois par boss, à sa découverte (demande d'Alan). Ensuite le combat démarre tout de suite, la ligne d'objectif suffit
  if(!S.bossVus){S.bossVus=WORLDS.map((w,i)=>i).filter(i=>S.max>i*5+4).map(i=>'b_'+WORLDS[i].boss);if(S.max>WORLDS.length*5)WORLDS.forEach((w,i)=>{if(S.max>(i+WORLDS.length)*5+4)S.bossVus.push('b_'+w.boss+'_n')});for(let n=1;n<Math.min(S.raid,25);n++)S.bossVus.push('dg_'+dragonForm(n))}
  const vus=S.bossVus;if(GOD.on)return;if(vus.includes(im)){if(G.mode==='pagode'||G.mode==='hunt')banner(a,b,c);return}
  if(UI.sheet||VEI.on||document.hidden){banner(a,b,c);return}
  vus.push(im);
  R.banner=null;R.intro={im,a:tr(a),b:tr(b),c,d,t:0};
}
const passe=()=>{const I=R.intro;if(!I)return false;if(I.t>.4)I.t=Math.max(I.t,I.d-.22);return true};
const rayons=()=>once('rayons',390,390,g=>{g.fillStyle='#fff';for(let i=0;i<16;i++){const a=i*.3927;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*195,Math.sin(a)*195);g.lineTo(Math.cos(a+.2)*195,Math.sin(a+.2)*195);g.fill()}g.globalCompositeOperation='destination-in';const r=g.createRadialGradient(0,0,26,0,0,190);r.addColorStop(0,'rgba(0,0,0,1)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(-195,-195,390,390)});
function drawIntro(dt){
  const I=R.intro;I.t+=dt;if(I.t>=I.d||!G.trees.some(t=>(t.boss||t.king)&&t.hp>0)){R.intro=null;return}
  const t=I.t,o=Math.min(1,(I.d-t)/.22),i=Math.min(1,t/.2)*o,sol=R.H*.5,s=allure(I.im);
  cx.globalAlpha=i*.8;cx.fillStyle='#25130f';cx.fillRect(0,0,660,R.H);cx.globalAlpha=1;
  draw(rayons(),330,sol-190,2.9,2.9,t*.12,i*.2);
  if(s){
    // Il arrive d'un bond, se tasse en se posant, puis se dresse
    const e=Math.min(1,t/.36),q=1-Math.pow(1-e,3),l=clamp((t-.36)/.4,0,1),r=clamp((t-I.d*.36)/.5,0,1),tas=e<1?-.06:Math.sin(l*6.2832)*(1-l)*.16,dr=Math.sin(r*Math.PI)*.09;
    const b=PATE[cousin(I.im)]||s.vb,z=Math.min(420/-b[1],560/b[2])*(.92+.08*q)*(.6+.4*o),x=330-(b[0]+b[2]/2)*z+(1-q)*620,y=sol-Math.sin(e*Math.PI)*90;
    cx.globalAlpha=.4*i*q;cx.fillStyle='#120806';cx.beginPath();cx.ellipse(330+(1-q)*620,sol+4,190,26,0,0,7);cx.fill();cx.globalAlpha=1;
    drawBoss(s,t*1.1,x,y,z*(1+tas-dr*.5),z*(1-tas+dr),-dr*.5,o);
  }
  const p=clamp((t-.22)/.25,0,1),h=120*p*o;if(h>1)planche(sol+100,h,I.a,I.b,I.c,1-Math.pow(1-p,3),t);
  if(I.d>1.5&&t>.7)draw(titre(2,tr('Touche pour passer'),22,'#e8d3b0'),330,sol+196,1,1,0,o*Math.min(1,(t-.7)*4));
}
// La petite ligne sous l'étape : ce qui vient, et où on en est
const LEB={sanglier:['le Sanglier','the Boar'],singe:['le Roi des voleurs','the King of Thieves'],yeti:['le Yéti','the Yeti'],lion:['le Gardien','the Guardian'],lave:['le Démon de lave','the Lava Demon'],crapaud:['le Crapaud','the Toad'],kraken:['le Kraken','the Kraken'],phenix:['le Phénix','the Phoenix'],renard:['le Renard','the Fox'],guimauve:['l\'Ogre','the Ogre'],vapeur:['le Taureau','the Bull']};
function objectif(){
  if(G.mode!=='stage'||S.max<2)return '';const b=LEB[world().boss][0],n=4-S.s%5;
  if(!n)return `Bats ${b} !`;
  if(S.farm&&n===1){const f=bandDps()*RULES.bossTime/RULES.bossHp(S.s+1);return f>=1?`Tu es assez fort pour ${b} !`:`Force contre ${b} : ${Math.max(1,Math.floor(f*100))} %`}
  return `Encore ${n} étape${n>1?'s':''} avant ${b}`;
}
for(const [f,e] of Object.values(LEB))Object.assign(EN,{[`Bats ${f} !`]:`Beat ${e}!`,[`Bats ${f}`]:`Beat ${e}`,[`Tu es assez fort pour ${f}`]:`You are strong enough for ${e}`,[`Force contre ${f}`]:`Strength against ${e}`,[`Encore # étapes avant ${f}`]:`# stages until ${e}`,[`Encore # étape avant ${f}`]:`# stage until ${e}`});
Object.assign(EN,{'Touche pour passer':'Tap to skip','Prends un Boost, puis retente le boss':'Grab a Boost, then try the boss again','Un chef arrive !':'A chief is coming!'});
Object.assign(EN,{'Super Renaître':'Super Rebirth','Ultra Renaître':'Ultra Rebirth','Super Renaître ?':'Super Rebirth?','Ultra Renaître ?':'Ultra Rebirth?','Autant de fois que tu veux':'As often as you like','Prêt ! Une fois par jour':'Ready! Once a day','Reviens demain':'Come back tomorrow','Tu en as #':'You have #','Quêtes : # jours sur #':'Quests: # days of #','Quêtes':'Quests','# jours sur #':'# days of #',
 'Finis tes # quêtes du jour pendant # jours dans la semaine : un Ultra Renaître offert.':'Finish your # daily quests on # days in a week: one free Ultra Rebirth.','À l\'unité : # €, bientôt.':'Single purchase: €#, coming soon.','Ton prochain Super Renaître arrive demain':'Your next Super Rebirth arrives tomorrow','Finis tes quêtes # jours dans la semaine pour en gagner un':'Finish your quests on # days this week to earn one',
 'Ton Super Renaître du jour reste prêt : il donnerait # graines.':'Today\'s Super Rebirth stays ready: it would give # seeds.','Tu en as un seul par jour.':'You only get one a day.','Renaître ×#':'Rebirth ×#','Super Renaître ×#':'Super Rebirth ×#','Ultra Renaître ×#':'Ultra Rebirth ×#','Ultra Renaître de la semaine gagné !':'This week\'s Ultra Rebirth earned!','# jours sur # : un Ultra Renaître offert au bout':'# days of #: a free Ultra Rebirth at the end','Ultra Renaître gagné !':'Ultra Rebirth earned!','Voir':'See',
 'Bravo, tu as fini tes quêtes # jours cette semaine. Ta prochaine renaissance peut donner # fois plus de graines. Il reste à toi jusqu\'à ce que tu l\'utilises.':'Well done, you finished your quests on # days this week. Your next rebirth can give # times more seeds. It\'s yours until you use it.'});
Object.assign(EN,{'Ton jade':'Your jade','Mine':'Mine','Mode Jouer':'Play mode','Chasse':'Hunt','Voleur attrapé':'Thief caught','Première victoire':'First win','Mission du jour':'Daily mission','Cadeau':'Gift','Passe':'Pass','Titan des Guildes':'Guild Titan','Équipe du jeu':'Game team','Arme achetée':'Weapon bought','Plat acheté':'Dish bought','Copain invoqué':'Buddy summoned','Skin acheté':'Skin bought','Autre sauvegarde chargée':'Other save loaded','Autre':'Other','À droite : ta réserve après chaque mouvement.':'On the right: your balance after each change.','Tes prochains gains et achats de jade s\'afficheront ici.':'Your next jade gains and purchases will show here.','S\'ouvre quand un boss te résiste':'Opens when a boss beats you','s\'ouvre quand un boss te résiste':'opens when a boss beats you',
 'Ce boss te résiste ? Repars de l\'étape # avec des bonus pour toujours. Tes armes, tes skins et ton jade restent.':'Is this boss too tough? Restart from stage # with bonuses that last forever. You keep your weapons, skins and jade.'});
