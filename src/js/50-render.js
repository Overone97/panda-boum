// Affichage : tout ce qui bouge est dessiné sur un canvas, à partir d'images préparées
const R={W:660,H:1430,k:1,dpr:1,sp:{},parts:[],texts:[],loot:[],flash:0,amb:[],banner:null,goldPos:[560,130],bossIn:0};
let cv=document.getElementById('c'),cx=null;
// Deux moteurs, mêmes images : la puce graphique (gl) par défaut, le canvas 2D en secours. Le choix reste sur l'appareil
function moteur(k){
  const nu=()=>{const c=document.createElement('canvas');c.id='c';cv.replaceWith(c);cv=c;if(R.brancher)R.brancher(c)};
  if(cx){vider();for(const c in LET){if(cx.oublie)cx.oublie(LET[c].c);delete LET[c]}if(cx.gl){const x=cx.gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}nu();cx=null}
  // Une page ouverte depuis un fichier n'a pas le droit de donner ses images à la puce graphique
  if(location.protocol==='file:')k='2d';
  if(k!=='2d')try{cx=moteurGL(cv,k==='gl')}catch(e){}
  if(cx)cx.retour=()=>{R.sp={}};else{if(k!=='2d')nu();cx=cv.getContext('2d',{alpha:false})}
  R.moteur=cx.gl?'gl':'2d';
}
// Oublie toutes les images, y compris celles gardées par la puce graphique
function vider(){if(cx.oublie)for(const k in R.sp)cx.oublie(R.sp[k].c);R.sp={}}
const garde=c=>{if(!cx.garde)return c;try{return cx.garde(c)}catch(e){setTimeout(()=>{if(cx.gl){moteur('2d');resize()}});return c}};
// Le monde est dessiné à l'échelle Z : les pandas restent petits et le terrain large. WW et R.WH = taille de la vue dans ces unités
const Z=.64,WW=660/Z,OX=WW*.4;
const toX=u=>(u-G.cam)*VX+OX;
const toY=(u,v)=>R.cy-(u-G.cam)*VY+v-G.cv;
const fromXY=(x,y)=>{const u=(x/Z-OX)/VX+G.cam;return {u,v:y/Z-R.cy+(u-G.cam)*VY+G.cv}};

// Une image SVG est convertie une seule fois en petit canvas
function sprite(key,vb,svgFn,scale){
  if(PATE[key])return pate(key);
  let s=R.sp[key];if(s)return s.c?s:null;
  s=R.sp[key]={vb,scale,c:null};
  const img=new Image(),q=scale*R.k*R.dpr*Z*1.15,w=Math.ceil(vb[2]*q),h=Math.ceil(vb[3]*q);
  img.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);s.c=garde(c)};
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(wrap(vb,(a=>defsOf(a)+a)(rich(svgFn()))).replace(/width="\d+" height="\d+">/,`width="${w}" height="${h}">`));
  return null;
}
function draw(s,x,y,sx=1,sy=sx,rot=0,alpha=1){
  if(!s||alpha<=0)return;
  cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);cx.scale(sx*s.scale,sy*s.scale);cx.globalAlpha=alpha;
  cx.drawImage(s.c,s.vb[0],s.vb[1],s.vb[2],s.vb[3]);cx.restore();
}
// Rang d'un décor = numéro de ses images : la mine et la Pagode gardent 5 et 6, les mondes 6 à 8 suivent
const LANDS=[...WORLDS.slice(0,5),CAVE,PAGODA,...WORLDS.slice(5)];
const wi=()=>G.mode==='mine'?5:G.mode==='pagode'?6:LANDS.indexOf(G.mode==='stage'?world():G.mode==='eveil'?WORLDS[G.evb]:G.mode==='arena'?WORLDS[(G.lvl-1)%WORLDS.length]:G.mode==='hunt'||G.mode==='guerre'||G.mode==='titan'||G.mode==='pvp'?WORLDS[1]:WORLDS[4]);
const treeSprite=(i,n=1)=>pate(`tree${i===6?0:i}_${n}`);
// Six formes de bambou par monde : trois touffes droites, un géant coupé, un éventail courbé, une nurserie de pousses. La mine garde ses trois cristaux
const formeB=(t,i)=>1+Math.floor(hash(t.u)*(t.rock||i===5||i===6?3:6));
const pandaSprite=i=>pate('p_'+wearOf(i));
const gunSprite=k=>pate('w_'+k);
const dragonSprite=n=>pate('dg_'+dragonForm(n));
const bossSprite=(b,nuit)=>nuit&&pate('b_'+b+'_n')||pate('b_'+b);
// Le voleur de l'aventure est le petit dragon du monde où l'on se trouve
const thiefSprite=()=>pate('m_'+FOES[WORLDS.indexOf(world())][0]);
// Un boss dans sa boucle de mouvement (douze images) ; l'image fixe en attendant que la planche soit chargée
const allure=k=>PATE[k+'_p']&&pate(k+'_p')||(k.startsWith('b_')?bossSprite(k.slice(2).replace('_n',''),k.endsWith('_n')):pate(k));
const drawBoss=(s,t,x,y,sx,sy,r,o=1)=>{if(s.vb[5]){cx.globalAlpha=o;drawCase(s,Math.floor(t*s.vb[5])%s.vb[5],x,y,sx,sy,r);cx.globalAlpha=1}else draw(s,x,y,sx,sy,r,o)};
const castleSprite=()=>pate('castle');
const allySprite=()=>pate('ally');
const lootSprite=()=>pate('i_bambou');
const jadeSprite=()=>pate('i_jade');
const glow=(k,c)=>{if(R.sp[k])return R.sp[k];const s=document.createElement('canvas');s.width=s.height=128;const g=s.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,c);r.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=r;g.fillRect(0,0,128,128);return R.sp[k]={vb:[-64,-64,128,128],scale:1,c:s}};
// Images du moment : chargées pendant l'écran de démarrage. La suite arrive ensuite, sans bloquer
const needNow=()=>[...[1,2,3].map(n=>`tree${wi()}_${n}`),'sol'+wi(),'i_bambou','o_coton','b_'+world().boss+(nightLap()?'_n':''),...S.eq.flatMap((e,i)=>e?['p_'+wearOf(i),'w_'+e,...fxOf(e)]:[]),...(S.sk?['phx','phx_a','phx_b','at_flamme']:[])];
const fxOf=e=>{const {t,r}=wpn(e);return [...(t==='jaderay'?[]:[shotKey(t,r)]),...[0,1,2,3,4].map(n=>`e_${t}_${n}`),...(BIG[t]?['g_'+t]:[])]};
function preload(){needNow().forEach(pate)}
const preloadNext=()=>{for(const k of ['i_jade','s_coco',...BTN,'o_allumette','o_sequin','o_copeau','o_fil1','o_fil2','sol'+LANDS.indexOf(world(S.s+5))])pate(k)};

// Cinq crans de qualité : finesse de l'image, nombre de particules
const QUAL=[[2,150],[1.7,120],[1.4,95],[1.2,70],[1,50]];
function resize(){
  const a=document.getElementById('app').getBoundingClientRect();if(!a.width)return;
  const k=a.width/660,d=Math.min(QUAL[R.low||0][0],window.devicePixelRatio||1);
  if(Math.abs(k-R.k)>.001)vider();
  R.k=k;R.dpr=d;R.H=a.height/k;cv.width=Math.round(a.width*d);cv.height=Math.round(a.height*d);
  cv.style.width=a.width+'px';cv.style.height=a.height+'px';
  document.documentElement.style.setProperty('--k',k+'px');
  R.top=130;R.WH=R.H/Z;R.cy=(R.top+(R.H-R.top-230)*.6)/Z;
}
// Fluidité : on mesure la cadence par tranches. Trop lente, l'image s'allège de deux crans d'un coup, car l'écran n'affiche qu'à 60, 30 ou 20 :
// un petit gain ne se verrait pas. Si même le dernier cran n'aide pas, c'est l'appareil qui se limite (chaleur, économie d'énergie) :
// on revient presque à la pleine qualité, un cran plus léger pour l'aider à refroidir, et on n'y touche plus. Le cran trouvé est gardé sur l'appareil, et retenté un peu plus haut au lancement suivant
const Q={n:0,sum:0,was:0,from:0,lock:false};
function qualite(){
  const g=box.get('cran');R.low=g===null?(navigator.deviceMemory&&navigator.deviceMemory<=3||R.moteur==='2d'&&location.protocol!=='file:'?2:0):clamp(g-1,0,4);resize();
}
function pace(ms){
  if(Q.lock||S.opt.eco||UI.sheet||ms>500||G.time<4)return;
  Q.sum+=Math.min(ms,120);if(++Q.n<90)return;const m=Q.sum/Q.n,l=R.low||0;Q.n=Q.sum=0;
  const cran=n=>{if(n!==l){R.low=n;resize()}};
  if(Q.was){
    if(m<Q.was*.85){Q.was=0;box.set('cran',l);if(m<=20)return}
    else if(l<4){cran(4);return}
    else{cran(Math.max(Q.from,1));Q.lock=true;return}
  }
  if(m>20&&l<4){Q.was=m;Q.from=l;cran(Math.min(4,l+2))}
}
const PAS=1200,PLAIN=['#6f9045','#5a5090','#c9d9e6','#c6a771','#73393e','#4f4a74','#2d2140','#4f7f78','#f0dcae','#f3dbe8','#cf9a4e','#bfe6d2','#75858c'];
const hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
// Le couloir : une bande modelée qui se répète sans fin. La puce graphique la pose d'un seul morceau, sans raccord (bande).
// Sans elle, l'image est penchée une seule fois, à la taille de l'écran, avec un peu du morceau suivant au bout : deux morceaux se
// chevauchent sur le même dessin. Sol et bambous suivent la caméra au même point près, jamais arrondis chacun de son côté : sinon ils
// glissent l'un sur l'autre et le décor tremblote comme des pages mal collées
const SUR=6;
function penche(s){
  const q=R.k*R.dpr*Z,m=s.penche;if(m&&m.q===q)return m;const [,y,w,h]=s.vb,dy=PAS*VY,l=PAS*VX,c=m?m.c:document.createElement('canvas');
  c.width=Math.ceil(l*q)+SUR;c.height=Math.ceil((h+dy)*q)+SUR;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.setTransform(q,-VY/VX*q,0,q,0,(dy-y)*q+SUR);g.drawImage(s.c,l,y,w,h);g.drawImage(s.c,0,y,w+.5/q,h);return s.penche={c,q,top:(y-dy)*q-SUR};
}
function ground(i){
  const s=pate('sol'+i);if(cx.aplat)cx.aplat(PLAIN[i]);else{cx.fillStyle=PLAIN[i];cx.fillRect(0,0,WW,R.WH)}if(!s)return;
  const n0=Math.floor((G.cam-OX/VX)/PAS);
  if(cx.gl){const q=R.k*R.dpr*Z,[,y,w,h]=s.vb,x=toX(n0*PAS);cx.save();cx.setTransform(q,-VY/VX*q,0,q,x*q,toY(n0*PAS,0)*q);cx.bande(s.c,-x,WW-x,y,h,w);cx.restore();return}
  const m=penche(s),q=m.q;
  cx.save();cx.setTransform(1,0,0,1,0,0);
  // Safari arrondit au point entier la place donnée à drawImage, jamais celle donnée à translate : passée à drawImage, chaque morceau
  // avançait par sauts, et pas en même temps que son voisin (vidéo d'Alan, 30 décembre 2026). Un seul translate les porte donc tous,
  // et l'écart entre deux morceaux est un nombre entier qui ne change jamais
  const L=n=>Math.round(n*PAS*VX*q),M=n=>Math.round(-n*PAS*VY*q);
  cx.translate(toX(n0*PAS)*q-n0*PAS*VX*q+L(n0),toY(n0*PAS,0)*q+n0*PAS*VY*q+M(n0));
  for(let n=n0;toX(n*PAS)<WW;n++)cx.drawImage(m.c,L(n)-L(n0),M(n)-M(n0)+Math.round(m.top));
  cx.restore();
}
// Arène, château, guerre, Pagode : une galette ronde posée sur l'établi
function clearing(i){
  const e=pate('etabli'),d=pate('rond'+(i===5?0:i)),x=toX(G.cu),y=toY(G.cu,0),z=(G.rad+45)/500;if(cx.aplat)cx.aplat('#8a5a3a');else{cx.fillStyle='#8a5a3a';cx.fillRect(0,0,WW,R.WH)}
  if(e){const q=Math.max(WW/e.vb[2],R.WH/e.vb[3]);cx.drawImage(e.c,(WW-e.vb[2]*q)/2,(R.WH-e.vb[3]*q)/2,e.vb[2]*q,e.vb[3]*q)}
  if(d)draw(d,x,y,z);if(i===6&&G.hard){cx.fillStyle='rgba(60,8,24,.3)';cx.fillRect(0,0,WW,R.WH)}
}
// Feuilles, lucioles, neige, pollen ou braises selon le monde
const AMB=[['#8fcf5a',.5,26],['#ffe08a',-.25,12],['#ffffff',.9,14],['#ffe9b0',.2,9],['#ff9a3a',-.9,10],['#8dffd0',-.18,9],['#ffb3c7',.3,12],['#c8f59a',-.3,11],['#ffffff',-.35,8],['#fff6c8',.25,13],['#e8622e',.6,26],['#ffd0de',.35,13],['#f2d9a0',-.5,9]];
function ambient(i,dt){
  const F=S.fete.k&&FETES.find(f=>S.fete.k.startsWith(f.id)),[c,vy,sz]=F&&i!==5&&i!==6?[F.c[0],.55,1]:AMB[i];
  while(R.amb.length<16)R.amb.push({x:Math.random()*700,y:Math.random()*R.H,p:Math.random()*6,s:rand(.5,1)});
  cx.fillStyle=c;
  for(const a of R.amb){a.p+=dt*2;a.y+=vy*90*dt*a.s;a.x+=(Math.sin(a.p)*22-34-(G.walk?70:0))*dt;if(a.x<-20)a.x=680;if(a.y>R.H)a.y=0;if(a.y<0)a.y=R.H;
    cx.save();cx.globalAlpha=.75;cx.translate(a.x,a.y);if(F&&i!==5&&i!==6){cx.rotate(a.p*.5);cx.scale(a.s*.75,a.s*.75);const k=F.c[a.s>.75?0:1],f=once('fe'+F.s+k,44,48,g=>{const q=new Path2D(SHAPE[F.s]);g.lineJoin='round';g.lineWidth=3.6;g.strokeStyle=mix(k,BROWN,.4);g.stroke(q);g.translate(-.8,-1);g.lineWidth=2.4;g.strokeStyle=g.fillStyle=k;g.stroke(q);g.fill(q)});cx.drawImage(f.c,...f.vb);cx.restore();continue}if(i===0||i===10){cx.rotate(a.p);cx.beginPath();cx.ellipse(0,0,sz*.45*a.s,sz*.18*a.s,0,0,7)}else{cx.beginPath();cx.arc(0,0,sz*.35*a.s,0,7)}cx.fill();cx.restore()}
}

const part=o=>{if(R.parts.length<(S.opt.fx?QUAL[R.low||0][1]:50))R.parts.push({t:0,vx:0,vy:0,g:0,r:0,vr:0,s:10,life:.5,...o})};
const text=(x,y,s,c,z=30)=>{if(R.texts.length>7)R.texts.shift();R.texts.push({x:x+rand(-26,26),y:y+rand(-14,14),s:tr(s),c,z:z*1.3,t:0})};
function burst(x,y,n,cols,sp=260,o={}){for(let i=0;i<n;i++){const a=Math.random()*6.3,v=rand(.3,1)*sp;part({k:'dot',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,g:500,c:pick(cols),s:rand(4,9),life:rand(.3,.7),...o})}}
// L'arme est tenue à hauteur du ventre, pivote vers la cible et recule au tir. Le panda, lui, ne bouge pas.
const HOLD=[6,-36],aimOf=p=>p.ang===undefined?-.2:p.ang;
const targetXY=t=>t.titan?[toX(t.u)+Math.sin(G.time*1.7)*70,toY(t.u,t.v)-60+Math.cos(G.time*1.3)*60]:[toX(t.u),toY(t.u,t.v)-(t.boss?120:t.mob?(t.king?95:(t.foe==='spore'&&t.saut?46+Math.sin(t.saut*Math.PI)*92:t.foe==='lanterne'||t.foe==='nuage'?62:46)):t.rock?52:75)];
// Un panda se tourne vers sa cible : face = 1 à droite, -1 à gauche. aimOf est l'angle dans son repère, realAim celui de l'écran
const realAim=p=>p.face<0?Math.PI-aimOf(p):aimOf(p);
const muzzle=i=>{const p=G.pandas.find(p=>p.i===i);if(!p)return [0,0];const a=pandaAt(p),r=realAim(p);return [toX(a.u)+HOLD[0]*(p.face||1)+Math.cos(r)*70,toY(a.u,a.v)+HOLD[1]+Math.sin(r)*70]};
const CONF=['#ff6b5a','#ffe066','#5cc8ff','#7be08a','#d99bff'];
const puff=(x,y,s,c,l=.5,vx=0)=>part({k:'puff',x:x+rand(-12,12),y:y+rand(-12,12),vx:vx+rand(-50,50),vy:rand(-90,-20),s:s*rand(.7,1.2),life:l*rand(.8,1.2)});
// Les dégâts rapprochés sur une même cible s'additionnent dans un seul nombre, plus lisible
function hurtText(e,x,y){
  if(G.ti&&G.atk&&G.atk.st==='charge')return;
  let n=R.texts.find(t=>t.tr===e.tr&&t.t<.22);
  if(n){n.d+=e.d;n.crit=n.crit||e.crit;n.t=Math.min(n.t,.05);n.z=Math.min(n.crit?42:34,n.z+1.5)}
  else{
    // Jamais deux nombres l'un sur l'autre : quatre au plus à l'écran, et seulement là où il y a la place
    y-=e.boss?rand(100,190):rand(75,125);const here=t=>Math.abs(t.x-x)<118&&Math.abs(t.y-t.t/.75*62-y)<46;
    if(R.texts.filter(t=>t.tr).length>3||R.texts.some(here))return;
    text(x,y,'','#fff',e.crit?29:22);n=R.texts[R.texts.length-1];n.x=x;n.y=y;n.tr=e.tr;n.d=e.d;n.crit=e.crit}
  n.s=fmt(n.d);n.c=n.crit?'#ffc23a':'#fff6e4';
}
// Traduit les événements de la simulation en effets, sons et messages
function onEvent(e){
  if(pvpFx(e)||atkFx(e)||titanFx(e))return;
  const x=e.u===undefined?0:toX(e.u),y=e.u===undefined?0:toY(e.u,e.v);
  switch(e.t){
    case 'fire':muzzleFx(e);sfx('shot',e.w);break;
    case 'burn':{const Y=y-(e.big?120:70);blast(x,Y,e.r,'jaderay');sfx('beam');break}
    case 'hit':{if(e.tr)e.tr.vu=G.time;hurtText(e,x,y);if(Math.random()<.3)miettes(x,y-(e.boss?120:70),1,e.tr&&(e.tr.mob||e.tr.boss)?palette(e.tr.foe||e.tr.boss):LANDS[wi()].bam.slice(0,2),200,.8);break}
    case 'impact':blast(x,y-60,e.r||0,e.w,e);break;
    case 'cut':{const c=LANDS[wi()].bam;for(let i=0;i<6;i++)part({k:'stick',x:x+rand(-30,30),y:y-rand(20,170),vx:rand(-160,220),vy:rand(-420,-120),g:1150,vr:rand(-9,9),r:Math.random()*3,s:rand(14,24),fl:y+rand(-10,46),c:c[i%2?0:2],life:.85});miettes(x,y-60,4,[c[0],c[3],'#c98a52'],330,1.1);puff(x,y-14,17,0,.6);boumFx(x,y);sfx('cut');break}
    case 'orfrappe':doreEclair(e.l);break;
    case 'ally':R.flash=.3;banner('Renfort !',S.sk?'Le Phénix arrive, aussi fort que ta bande':'Le panda roux arrive, aussi fort que ta bande','#ffb35a');sfx('ally');break;
    case 'allyFire':{const [X,Y]=allyXY(),f=G.allyPos.f<0?-1:1;part({k:'eclat',w:S.sk?'dragon':'jaderay',x:X+(S.sk?24:70)*f,y:Y+(S.sk?-55:20),s:.3,r:0,life:.13,n:2});sfx('shot','sarbacane');break}
    case 'duel':banner('À l\'attaque !','Touche l\'écran pour accélérer','#ff8f80');sfx('boss');break;
    case 'ko':puff(x,y-30,30,'#fff',.6);puff(x,y-20,26,'#d9cfe4',.7);part({k:'ring',x,y:y-40,s:110,c:e.foe?'#7be08a':'#ff8f80',life:.3});sfx('stun');break;
    case 'duelWon':startDance();R.flash=.3;burst(toX(G.cu),toY(G.cu,0)-80,46,CONF,760,{life:1.3,s:9});sfx('win');break;
    case 'fail2':sfx('fail');break;
    case 'ultra':modal(`<div class="big">${icon('renaissance',130)}</div><h2>Ultra Renaître gagné !</h2><p>Bravo, tu as fini tes quêtes ${RULES.ultraJours} jours cette semaine. Ta prochaine renaissance peut donner ${RULES.ultraX} fois plus de graines. Il reste à toi jusqu'à ce que tu l'utilises.</p>`,[['Voir','v',()=>openSheetSafe('renaissance')],['Plus tard','']]);sfx('win');break;
    case 'box':toast(`${icon('coffre',30)}Coffre gagné !`);sfx('chest');break;
    case 'guestEnd':banner('À demain !','Le panda de ton ami rentre chez lui','#8fe8ff');break;
    case 'floor':(e.king?(...a)=>entree('b_'+e.king,...a):banner)(e.king?BOSS[e.king][0]:'Étage '+e.n,'Faiblesse : '+WTYPES[pagWeak(e.n)].f,e.king==='gyin'?'#b48aff':'#ffd75e');if(e.king)sfx('boss');break;
    case 'floorWon':R.flash=.22;for(let i=0;i<2;i++)part({k:'ring',x:toX(G.cu),y:toY(G.cu,0),s:260+i*160,c:i?'#ffd75e':'#fff',life:.5+i*.15});sfx('win');break;
    case 'mine':banner('Mine de jade','Descends le plus bas possible !','#7bffb0');sfx('boss');break;
    case 'rock':burst(x,y-50,14,['#45e0a2','#dcfff0','#8d94b3'],420);part({k:'ring',x,y:y-40,s:80,c:'#b8ffdf',life:.22});sfx('cut');break;
    case 'arena':banner('Clairière '+e.n,'Coupe tout avant la fin du temps !','#7bffb0');sfx('boss');break;
    case 'loot':for(let i=0;i<e.n;i++)loot(x,y-rand(10,120),'gold');text(x,y-30,'+'+fmt(e.g),'#ffe066',e.n>5?46:30);break;
    case 'jade':for(let i=0;i<e.n;i++)loot(x,y-30,'jade');break;
    case 'tap':{const X=toX(e.u),Y=toY(e.u,e.v);part({k:'ring',x:X,y:Y,s:46,c:'#fff',life:.25});break}
    case 'parry':burst(x,y,14,['#8a5836','#fff3d6'],380);text(x,y-20,'PAF !','#ffe066',44);sfx('parry');break;
    case 'dodge':burst(x,y+40,8,['#8a5836','#fff3d6'],240);text(x,y-20,'Esquivé !','#7be08a',38);sfx('parry');break;
    case 'ui':sfx('ui');break;
    case 'stun':{const [a,b]=muzzle(e.p);burst(a-50,b,10,['#8a5836','#fff3d6']);text(a-40,b-60,'Aïe !','#ffb0a0',34);sfx('stun');break}
    case 'boss':R.bossIn=1;G.mode==='raid'?(G.won&&(G.lvl-1)%4?banner:(...a)=>entree('dg_'+dragonForm(G.lvl),...a))(DRAGONS[dragonForm(G.lvl)][0],'Niveau '+G.lvl,'#ff6b5a'):G.nid?entree('b_'+WORLDS[G.evb].boss,LeBoss(),'Il garde la Grande Roue','#ffb04a'):G.mode==='eveil'?(G.won?banner:(...a)=>entree('b_'+WORLDS[G.evb].boss+'_n',...a))(BOSS[WORLDS[G.evb].boss][0],'Éveil '+G.lvl,'#f0a03a'):entree('b_'+world().boss+(nightLap()?'_n':''),BOSS[world().boss][0],'Éclate ses noix de coco !','#ff6b5a',S.s>=S.max?2.1:1.1);sfx('boss');break;
    case 'bossdead':startDance();if(e.foe)morceaux(e.foe,x,y-120,true);R.flash=.4;for(let i=0;i<3;i++)part({k:'ring',x,y:y-120,s:140+i*90,c:['#fff','#ffe066','#ff8a2a'][i],life:.4+i*.15});burst(x,y-120,26,CONF,760,{life:1.3,s:9});sfx('win');break;
    case 'clear':if(!e.boss){for(let i=0;i<26;i++)part({k:'conf',x:rand(60,WW-60),y:rand(-60,120),vx:rand(-60,60),vy:rand(180,420),g:200,vr:rand(-8,8),c:pick(CONF),s:rand(8,14),life:1.3});sfx('clear')}break;
    case 'fail':banner('Trop costaud !',isOpen('boost')&&!Object.keys(BOOST).some(boostOn)?'Prends un Boost, puis retente le boss':'Renforce tes pandas, puis retente le boss','#ff8f80');sfx('fail');break;
    case 'world':banner(world().n,'Nouveau monde !','#ffe066');break;
    case 'recruit':banner('Nouveau panda !','Une arme de plus = un panda de plus','#7be08a');sfx('win');break;
    case 'frenzy':R.flash=.5;banner('FRINGALE !','Tir ×3 pendant 8 secondes','#ffe066');sfx('frenzy');break;
    case 'wave':if(e.king){const k=(G.trees.find(t=>t.king)||{}).foe;if(!k)break;entree('b_'+k,BOSS[k][0],'Un chef arrive, protège le château !','#ff6b5a');sfx('boss')}else if(e.neuf){const n=FOEN[e.neuf[0]];banner(n[0],n[1],'#ffd257');sfx('win')}else banner('Vague '+e.n,'Aucun ennemi ne doit toucher le château !','#ffb36b');break;
    case 'coque':part({k:'ring',x,y:y-40,s:80,c:'#c9d2d8',life:.35});miettes(x,y-40,4,['#8f9486','#7fae4a'],240);sfx('cut');break;
    case 'papier':burst(x,y-46,22,['#6fc8e8','#fff6ea','#e8455c'],460);text(x,y-120,'Papier déchiré !','#ffe9b0',30);sfx('cut');break;
    case 'embuscade':banner('Embuscade !',FOEN[e.foe][0],'#ff8a5a');sfx('boss');break;
    case 'scission':burst(x,y-40,14,['#ff7a1e','#ffc83a','#4a2f3a'],360);part({k:'ring',x,y:y-40,s:100,c:'#ff9a3a',life:.35});break;
    case 'soin':part({k:'ring',x,y:y-50,s:190,c:'#7be08a',life:.55});sfx('jade');break;
    case 'shield':R.flash=.35;part({k:'ring',x:toX(G.cu),y:toY(G.cu,0)-60,s:430,c:'#8fd8ff',life:.5,w:22});text(toX(G.cu),toY(G.cu,0)-220,'Bouclier !','#8fd8ff',44);sfx('parry');break;
    case 'breach':burst(x,y-40,26,['#d8d0de','#a99fb4','#ff8a2a'],520);part({k:'ring',x,y:y-40,s:150,c:'#ff8f80',life:.4});sfx('fail');break;
    case 'thiefIn':sfx('thief');break;
    case 'thief':if(!e.mob)burst(x,y-30,20,['#ffd84a','#ffe9a0'],480);morceaux(e.foe||FOES[WORLDS.indexOf(world())][0],x,y-46);if(!e.mob)text(x,y-90,'Butin repris !','#ffe066',38);sfx(e.mob?'cut':'jade');break;
  }
}
const banner=(a,b,c)=>{R.banner={a:tr(a),b:tr(b),c,t:0}};
function loot(x,y,k){if(R.loot.length<45)R.loot.push({k,x,y,vx:rand(-190,190),vy:rand(-460,-160),fl:y+rand(20,90),r:Math.random()*6,t:-rand(0,.35),s:rand(.95,1.35)})}

// Une erreur dans un dessin ne doit jamais figer l'écran : on saute l'élément fautif, on finit l'image, et on note l'erreur pour les Réglages
const faute=e=>{R.nf=(R.nf||0)+1;R.err=((e&&e.message||e)+'').replace(/[<>&]/g,'').slice(0,90)};
function render(dt){
  if(cx.perdu&&cx.perdu())return;const n=R.nf||0;let fini=false;
  try{scene(dt);fini=true}catch(e){faute(e)}
  if(cx.fin)try{cx.fin()}catch(e){faute(e);fini=false}
  if((R.nf||0)>n){if(!cx.gl)for(let i=0;i<40;i++)cx.restore();cx.globalAlpha=1}
  // La puce graphique échoue image après image : l'ancien dessin prend le relais
  R.rate=fini?0:(R.rate||0)+1;if(R.rate>60&&cx.gl){R.rate=0;moteur('2d');resize()}
}
function scene(dt){
  R.dt=dt;R.dance=Math.max(0,(R.dance||0)-dt);
  const q=R.k*R.dpr,i=wi();
  // L'écran ne tremble et ne zoome jamais : cela donne la nausée (demande d'Alan)
  R.flash=Math.max(0,R.flash-dt*1.8);
  cx.setTransform(q*Z,0,0,q*Z,0,0);if(G.ti)drawSalle();else if(G.ar)drawPiste();else if(G.round)clearing(i);else ground(i);
  drawMarks(dt);drawTraces(dt);
  const L=[];
  // Barres de vie : seulement les quatre bambous touchés les plus entamés
  R.bars=G.trees.filter(t=>!t.boss&&!t.mob&&t.hp>0&&t.hp<t.max&&G.time-(t.vu||0)<.8).sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,4);
  // En embuscade, un dragon passe devant les bambous voisins : sa morsure doit se voir
  for(const t of G.trees)L.push([toY(t.u,t.v)+(t.mob&&G.mode==='stage'?30:0),()=>drawTree(t,i)]);
  for(const p of G.pandas){const a=pandaAt(p);L.push([toY(a.u,a.v),()=>drawPanda(p,a)])}
(G.pets||[]).forEach((q,i)=>{const r=S.petEq[i];if(r===null||r===undefined||q.u===undefined)return;const s=sprite('pet'+r,[-82,-108,164,122],()=>petSVG(r),.62);q.wk=(q.wk||0)+((q.run?1:0)-(q.wk||0))*.12;const w=pate('pet'+r+'_p'),f=q.face||1;
    L.push([toY(q.u,q.v),()=>{const x=toX(q.u),y=toY(q.u,q.v);if(q.run&&w)drawCase(w,Math.floor((q.pas||0)*8)%8,x,y,f,1,0);
      else{const e=Math.sin(G.time*2.3+i*2)*.014;draw(s,x,y-(w?0:Math.abs(Math.sin(G.time*9+i*2))*q.wk*9),f*(1-e),1+e)}}])});
  doreDraw(L,dt);
  if(G.mode==='hunt')L.push([toY(G.cu,0)+30,()=>drawCastle()]);
  if(G.thief){const m=G.thief;L.push([toY(m.u,m.v),()=>{const w=pate('m_'+FOES[WORLDS.indexOf(world())][0]+'_p'),X=toX(m.u),Y=toY(m.u,m.v);if(w)drawCase(w,Math.floor(G.time*17)%8,X,Y-Math.abs(Math.sin(G.time*13.4))*5,1+m.hurt*.05,1-m.hurt*.05,-.06);else draw(thiefSprite(),X,Y,1+m.hurt*.05,1-m.hurt*.05)}])}
  if(G.ti)for(const p of G.ti.poings){drawCible(p);L.push([toY(p.u,p.v)+30,()=>drawPoing(p)])}
  drawMarques();L.sort((a,b)=>a[0]-b[0]);for(const l of L)try{l[1]()}catch(e){faute(e);cx.setTransform(q*Z,0,0,q*Z,0,0);cx.globalAlpha=1}
  if(G.ar)drawPisteHaut();drawBeams();
  for(const s of G.shots){if(!s.m){const m=muzzle(s.p);s.m=[m[0]-toX(s.a.u),m[1]-toY(s.a.u,s.a.v)]}const x0=toX(s.a.u)+s.m[0],y0=toY(s.a.u,s.a.v)+s.m[1],[x1,y1]=targetXY(s.t),e=Math.min(1,s.q),x=x0+(x1-x0)*e,y=y0+(y1-y0)*e-Math.sin(e*Math.PI)*s.bend;if(e>0)drawShot(s,x,y,Math.atan2(y1-y0-Math.cos(e*Math.PI)*s.bend*3,x1-x0))}
  if(!G.ti)drawAttaque();
  for(const c of G.throws){const x=toX(c.u),y=toY(c.u,c.v),z=1+.12*Math.sin(G.time*16);cx.strokeStyle='#fff';cx.lineWidth=5;cx.beginPath();cx.arc(x,y,54*z,0,7);cx.stroke();draw(pate('s_coco'),x,y,2,2,saute(G.time)*8)}
  if(G.ally>0&&G.mode==='stage')drawAlly();
  doreEclairDraw(dt);drawParts(dt);drawLoot(dt);
  const au=G.steer?G.cam+G.steer.u:G.aim&&G.aim.u,av=G.steer?G.steer.v:G.aim&&G.aim.v;
  if(G.steer||G.aimT>0&&G.aim){const x=toX(au),y=toY(au,av);cx.globalAlpha=G.steer?1:clamp(G.aimT,0,1);cx.strokeStyle=G.steer?'#ffe066':'#fff';cx.lineWidth=5;cx.beginPath();cx.arc(x,y,22,0,7);for(let a=0;a<4;a++){const c=Math.cos(a*1.571+G.time),s=Math.sin(a*1.571+G.time);cx.moveTo(x+c*15,y+s*15);cx.lineTo(x+c*31,y+s*31)}cx.stroke();cx.globalAlpha=1}
  cx.textAlign='center';cx.lineJoin='round';
  for(const t of R.texts){t.t+=dt;const a=t.t/.75;if(a>=1)continue;const z=t.z*(a<.12?.6+a*4:1.08-a*.12);cx.globalAlpha=a>.65?(1-a)/.35:1;ecrit(t.s,t.x,t.y-a*62,z,t.c)}
  // Face au Titan, ce qu'il faut toucher passe devant les effets et les chiffres
  cx.globalAlpha=1;if(G.ti){drawAttaque();drawTitanHaut()}
  cx.globalAlpha=1;R.texts=R.texts.filter(t=>t.t<.75);
  cx.setTransform(q,0,0,q,0,0);ambient(i,dt);
  if(G.frenzy>0)drawFrenzy();
  cx.setTransform(q,0,0,q,0,0);
  if(R.flash>0){cx.fillStyle=`rgba(255,250,220,${R.flash})`;cx.fillRect(0,0,660,R.H)}
  if(R.intro)drawIntro(dt);else if(R.banner)drawBanner(dt);
}
function drawTree(t,i){
  const x=toX(t.u),y=toY(t.u,t.v);if(x>WW+110||x<-120)return;
  const age=G.time-t.born,sh=0,dead=t.hp<=0?(G.time-t.dead)/.5:0;
  if(t.titan){const m=G.ti&&G.ti.mort;if(m){cx.save();cx.beginPath();cx.rect(0,-3000,WW,3000+toY(t.u,20)+55);cx.clip()}drawTitan(t);if(m)cx.restore();return}
  if(t.boss){
    const s=allure(t.lvl?'dg_'+dragonForm(t.lvl):'b_'+t.boss+(t.nuit?'_n':'')),b=Math.sin(G.time*3.2)*(s&&s.vb[5]?.35:1),inn=Math.min(1,age*2.2),z=1-dead;
    if(!dragonAtk(t,x,y,1.24*(1-b*.004),inn)&&s)drawBoss(s,G.time*(t.hp<t.max*.3?1.25:.9),x+sh,y,1.24*z*(1-b*.012+mou(t,.05)),1.24*z*(1+b*.016-mou(t,.05))*inn,(s.vb[5]?0:Math.sin(G.time*1.7)*.015)+dead*.9);
    if(!dead){const w=300,X=Math.min(x,WW-170),Y=Math.max(300/Z,y-(s?-(PATE[t.lvl?'dg_'+dragonForm(t.lvl):'b_'+t.boss]||s.vb)[1]:330)*1.24-34);bar(X-w/2,Y,w,30,t.hp/t.max,'#d9493c');ecrit(Math.ceil(t.hp/t.max*100)+' %',X,Y+25,31,'#ffffff')}
    return;
  }
  if(dead&&!(t.mob&&!t.king&&dead<.22))return;
  if(t.mob&&!t.king&&FOEN[t.foe.replace('2','')]){drawEnnemi(t,x,y,age);return}
  if(t.mob){
    // Un chef est lourd : il passe d'une patte sur l'autre, s'étire en montant et se tasse à chaque appui
    const m=G.time*3.4+t.sp,b=Math.abs(Math.sin(m)),q=Math.cos(m*2)*.022,f=cote(t),H=260,s=allure('b_'+t.foe);
    if(s){const e=s.vb[5]?0:1,z=H/-PATE['b_'+t.foe][1];drawBoss(s,G.time*.8,x+Math.sin(m)*5*e,y-b*9*e,-z*f*(1+q*e+mou(t,.07)),z*(1-q*e-mou(t,.07)),Math.sin(m)*.055*e)}
    if(t.hp<t.max)bar(x-75,y-H-26,150,20,t.hp/t.max,'#d9493c');return}
  const pop=age<.35?1+Math.sin(age/.35*Math.PI)*.12:1,s=treeSprite(t.rock?5:i,formeB(t,i)),z=1;
  draw(s,x,y,z*(pop+t.shake*.025),z*(pop-t.shake*.03),t.rock?0:Math.sin(G.time*1.5+t.u)*.014);
  if(R.bars.includes(t))bar(x-34,y-(t.rock?146:240),68,10,t.hp/t.max,'#d9493c');
}
// De quel côté du centre il se trouve : il ne se retourne qu'une fois franchement passé, sinon un zigzag le ferait pivoter sans cesse
const cote=t=>{const d=t.u-(G.mode==='stage'&&G.mid?G.mid.u:G.cu);if(!t.cote||Math.abs(d)>70)t.cote=d<0?1:-1;return t.cote};
// Un petit dragon, animé selon son geste : élan, vol, glissade, carapace, bond, plongeon
// Le décalage d'un balancement est tiré une fois pour toutes (t.dec) : pris sur sa position, il change à chaque pas et le dragon tremble
function drawEnnemi(t,x,y,age){
  const K=G.mode==='stage'?1.38:1.14;if(t.dec===undefined)t.dec=Math.random()*9;const T=G.time+1e3+t.dec,boule=t.roule&&t.att===undefined,mo=t.att!==undefined&&t.hp>0?pate('m_'+t.foe+'_a_p'):null,w=t.abri||boule?null:mo||pate('m_'+t.foe+'_p'),s=w||pate('m_'+(t.abri?'pierre2':boule?'marron2':t.foe)),n=t.abri?0:mo?mordCase(t):foulee(t,R.dt),pose=w?(X,Y,sx,sy,r)=>drawCase(w,n,X,Y,sx,sy,r):(X,Y,sx,sy,r)=>{if(s)draw(s,X,Y,sx,sy,r)},f=-cote(t),k=mou(t,t.abri?.06:.2),mort=t.hp<=0?Math.min(1,(G.time-t.dead)/.11):0,pop=Math.min(1,.4+age*3);let sx=1,sy=1,dy=0,rot=0;t.gele=t.vert>0?(t.vert-=R.dt*1.6):0;
  if(t.saut){const h=Math.sin(t.saut*Math.PI);cx.globalAlpha=.24;cx.fillStyle=BROWN;cx.beginPath();cx.ellipse(x,y+4,40-h*12,12-h*4,0,0,7);cx.fill();cx.globalAlpha=1;dy=-h*92;rot=(t.saut-.5)*.16*f}
  else if(t.att!==undefined&&!mort)rot=0;
  else if(boule){
    // En boule, il tourne sur son centre ; son ombre reste au sol
    rot=-t.tr*12.566*f;dy=-8*Math.sin(t.tr*4.189)**2;cx.globalAlpha=.26;cx.fillStyle=BROWN;cx.beginPath();cx.ellipse(x+6,y+2,44+dy,13+dy*.4,0,0,7);cx.fill();cx.globalAlpha=1;
    if(Math.random()<.3)part({k:'puff',x:x+f*30,y:y-6,vx:f*50,vy:-15,s:9,life:.35});
    t.py=y+dy;t.px=x;const h=46*K,z=pop*K;if(s)draw(s,x-h*Math.sin(rot),y+dy-h+h*Math.cos(rot),f*z*(1+k)*(1+mort*.5),z*(1-k)*(1-mort*.8),rot);if(!mort&&t.hp<t.max)bar(x-34,y-122,68,11,t.hp/t.max,'#d9493c');return;
  }
  else if(t.remonte)rot=Math.sin(T*22)*.012;
  else switch(t.foe){
    case 'bambou':if(t.elan===-1){sx=1.06;sy=.92;rot=.1*f}else if(t.elan){rot=-.16*f;if(Math.random()<.35)part({k:'puff',x:x+f*42,y:y-8,vx:f*60,vy:-20,s:11,life:.4})}break;
    case 'lanterne':dy=-16+Math.sin(T*1.7)*6;break;
    case 'givre':rot=-.05*f*(t.el||1);if((t.el||0)>1&&Math.random()<.3)part({k:'dot',x:x+f*40,y:y-6,vx:f*rand(30,120),vy:-rand(30,110),g:500,c:'#f2f8fd',s:rand(3,6),life:.4});break;
    case 'corail':break;
    case 'nuage':dy=-14+Math.sin(T*1.8)*6;break;
  }
  if(t.foe==='corail'&&t.fond>0){
    // Sous l'eau : il ne reste qu'un remous
    const q=1-t.fond;cx.fillStyle='#2f9aa8';cx.globalAlpha=.55*t.fond;cx.beginPath();cx.ellipse(x,y-2,58,19,0,0,7);cx.fill();cx.lineWidth=4;cx.strokeStyle='#d8f5f0';for(const e of [(T*1.2)%1,(T*1.2+.5)%1]){cx.globalAlpha=t.fond*(1-e);cx.beginPath();cx.ellipse(x,y-2,26+e*48,9+e*16,0,0,7);cx.stroke()}cx.globalAlpha=1;
    if(q>.05&&s){cx.save();cx.beginPath();cx.rect(x-110,y-200,220,206);cx.clip();pose(x,y+t.fond*150,f*K,K,rot);cx.restore()}return;
  }
  t.py=y+dy;t.px=x;pose(x,y+dy,f*sx*pop*K*(1+k)*(1+mort*.5),sy*pop*K*(1-k)*(1-mort*.8),rot);if(mort)return;
  if(t.gele>0){cx.globalAlpha=t.gele;ecrit('+',x,y-(s?-s.vb[1]:110)-26-(1-t.gele)*22,46,'#7be08a');cx.globalAlpha=1}
  if(t.hp<t.max)bar(x-34,y+Math.min(dy,0)-(s?-s.vb[1]*1.14:110)-12,68,11,t.hp/t.max,t.abri?'#9aa3a8':'#d9493c');
}
// Le renfort descend du ciel, plane doucement, puis remonte. Lui non plus ne tremble pas quand il tire
function allyXY(){
  const a=G.allyPos||{u:G.cam,v:0},i=clamp(1-G.allyAge/.8,0,1),o=clamp(1-G.ally/.7,0,1);
  return [toX(a.u),toY(a.u,a.v)-265+Math.sin(G.time*1.8)*7-i*i*900-o*o*900];
}
function drawAlly(){
  const s=S.sk?pate('phx'):allySprite(),a=G.allyPos;if(!s||!a)return;const [x,y]=allyXY(),t=G.allyT;
  if(t&&t.hp>0){const d=toX(t.u)-x;if(d*(a.f||1)<-30)a.f=-(a.f||1)}const f=a.f||1;
  cx.globalAlpha=.2;cx.fillStyle=INK;cx.beginPath();cx.ellipse(x,toY(a.u,a.v)+14,46,13,0,0,7);cx.fill();cx.globalAlpha=1;
  if(S.sk){// Le Phénix : deux ailes de pâte qui battent autour de l'épaule, sans secouer le corps, et quelques braises
    cx.save();cx.translate(x,y+52);cx.scale(f,1);const b=Math.sin(G.time*8);for(const [k,px,s] of [['phx_b',-36,-1],['phx_a',28,1]]){const w=pate(k);if(!w)continue;cx.save();cx.translate(px,-70);cx.rotate(s*(.1+.34*b));cx.scale(1,1-.14*b);draw(w,-px,70);cx.restore()}cx.restore();
    draw(s,x,y+52,f,1);if(S.opt.fx&&Math.random()<.18)part({k:'dot',x:x-30*f+rand(-22,22),y:y+66,vx:rand(-20,20),vy:rand(20,60),g:-40,c:pick(['#ffb340','#ff7a2a','#ffd257']),s:rand(3,5.5),life:.7});return}
  draw(s,x,y+52,f,1);
  for(const X0 of [-63,63]){const X=x+X0*f,Y=y-143,w=.55+.45*Math.abs(Math.sin(G.time*31+X0));cx.globalAlpha=.5;cx.fillStyle='#fff6e4';cx.beginPath();cx.ellipse(X,Y,44,8,0,0,7);cx.fill();cx.globalAlpha=1;cx.strokeStyle=BROWN;cx.lineWidth=6;cx.lineCap='round';cx.beginPath();cx.moveTo(X-42*w,Y-2);cx.lineTo(X+42*w,Y+2);cx.stroke()}
}
function drawCastle(){
  const x=toX(G.cu),y=toY(G.cu,0),d=decoOn('decor');
  draw(castleSprite(),x,y+34,1);if(d){draw(decorSprite(d.id),x,y+34,1);decorVie(d.id,x,y+34,G.time)}
  if(G.shield>0){cx.save();cx.translate(x,y-70);cx.globalAlpha=.2+.05*Math.sin(G.time*2);cx.fillStyle='#8fd8ff';cx.beginPath();cx.arc(0,0,172,0,7);cx.fill();cx.globalAlpha=.8;cx.strokeStyle='#dff4ff';cx.lineWidth=6;cx.stroke();cx.restore();for(let i=0;i<G.shield;i++)star(x+(i-(G.shield-1)/2)*34,y-268,14,'#8fd8ff')}
}
function rr(x,y,w,h,r){cx.beginPath();cx.roundRect?cx.roundRect(x,y,w,h,r):cx.rect(x,y,w,h);cx.fill()}
function drawPanda(p,a){
  if(p.max&&p.hp<=0){const q=(G.time-p.dead)/.5;const s=pandaSprite(p.i),z=1-q*.5;if(q<1&&s){cx.save();cx.globalAlpha=1-q;cx.translate(toX(p.u),toY(p.u,p.v)-q*40);cx.scale(z*p.face,z);cx.drawImage(s.c,...s.vb.slice(0,4));cx.restore()}return}
  const s=pandaSprite(p.i);let x=toX(a.u),y=toY(a.u,a.v);if(!s)return;
  p.wk=(p.wk||0)+((p.run?1:0)-(p.wk||0))*.12;const ph=G.time*8+p.i*1.7,hop=Math.abs(Math.sin(ph))*8*p.wk,k=p.kick,born=Math.min(1,(G.time-(p.born||0))*3);
  const T0=p.tgt&&p.tgt.hp>0?targetXY(p.tgt)[0]-x:p.run?p.vu:0;if(!p.face)p.face=1;if(T0*p.face<-24)p.face=-p.face;const F=p.face;
  if(p.ko&&cloche(p)){drawKo(p,x,y);return}const dodo=p.ko&&p.ko.k===3?Math.min(1,koAge(p)*3.5):0;
  decoUnder(p,x,y);const sk=wearOf(p.i),ar=!dodo&&marPret(sk),dn=p.ko?null:ar?danceMar(p):danceOf(p);
  const f=(G.frenzy>0?1.12:1)*born,g=eqOf(p.i)&&gunSprite(eqOf(p.i)),t=p.tgt&&p.tgt.hp>0?p.tgt:null,hp=ar?0:hop,hx=x+HOLD[0]*F,hy=y-hp+HOLD[1];
  // Arme : vise en douceur, recule dans son axe
  if(p.i===4&&G.guest)ecrit(G.guest.name,x,y+34,22,'#8fe8ff');
  const want=t?(([X,Y])=>clamp(Math.atan2(Y-hy,Math.max(1,(X-hx)*F)),-1.3,1))(targetXY(t)):-.12;p.ang=aimOf(p)+(want-aimOf(p))*(t?.16:.05);
  const arme=(X,Y,w=F,z=f)=>{cx.save();cx.translate(X-Math.cos(p.ang)*k*11*w,Y-Math.sin(p.ang)*k*11);cx.scale(w,1);cx.rotate(p.ang-k*.07);cx.scale(z,z);cx.drawImage(g.c,...g.vb.slice(0,4));cx.restore()};
  if(ar)pandaArticule(p,sk,x,y,f,dn,g?arme:null);
  else{
    cx.save();cx.translate(x,y-hop);cx.rotate(dodo?-1.32*dodo*F:p.stun>0?Math.sin(G.time*4)*.08:0);if(dodo)cx.translate(14*dodo*F,0);if(dn){cx.translate(0,-62-dn.y);cx.rotate(dn.r);cx.scale(dn.sx,1);cx.translate(0,62)}
    cx.scale(f*F,f);cx.drawImage(s.c,...s.vb.slice(0,4));cx.restore();if(g&&!dn&&!dodo)arme(hx,hy)}
  decoOver(p,x,y);
  if(p.max){const X=x-38,Y=y-186;G.ar?bar(X-12,Y-6,100,17,p.hp/p.max,p.foe?'#ff5a44':'#58b8f0'):bar(X,Y,76,12,p.hp/p.max,p.foe?'#d9493c':'#5fd46a');if(!G.ar)clsBadge(X-13,Y+6,clsOf(eqOf(p.i)))}
  if(p.ko)drawKo(p,x,y);
  if(p.stun>0&&!p.ko)for(let i=0;i<3;i++){const t=G.time*5+i*2.1;star(x+Math.cos(t)*42,y-160+Math.sin(t)*12,13,'#ffe066',t)}
}
// Pastille de famille en combat de guilde : éclair, flèche ou explosion
const CLSC=['#3fa9f5','#a35cf0','#ff7a2e'];
const CLSD=['M3 -14L-9 3H-1L-4 14L10 -4H1Z','M-12 3V-3H1V-10L13 0L1 10V3Z','M0 -14L4 -5L13 -8L8 0L14 7L5 6L2 14L-3 6L-12 9L-8 1L-14 -5L-4 -5Z'];
function clsBadge(x,y,c){draw(once('cl'+c,36,36,g=>{g.fillStyle=INK;g.beginPath();g.arc(0,0,17,0,7);g.fill();g.fillStyle=CLSC[c];g.beginPath();g.arc(0,0,14,0,7);g.fill();g.scale(.8,.8);g.fillStyle='#fff';g.fill(new Path2D(CLSD[c]))}),x,y)}
function star(x,y,r,c,rot=0,n=5,inn=.45){cx.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,q=i%2?r*inn:r;cx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}cx.closePath();cx.fillStyle=c;cx.fill()}
function drawLoot(dt){
  for(const l of R.loot){
    l.t+=dt;const T=.55;
    if(l.t<T){l.vy+=1500*dt;l.x+=l.vx*dt;l.y+=l.vy*dt;if(l.y>l.fl){l.y=l.fl;l.vy*=-.4;l.vx*=.6}l.r+=l.vx*dt*.03;l.x0=l.x;l.y0=l.y}
    else{const a=(l.t-T)/.42,e=a*a,g=l.k==='jade'?R.jadePos||R.goldPos:R.goldPos;l.x=l.x0+(g[0]/Z-l.x0)*e;l.y=l.y0+(g[1]/Z-l.y0)*e-Math.sin(a*3.14)*50;if(a>=1){l.done=1;bump(l.k);sfx(l.k==='jade'?'jade':'coin')}}
    draw(l.k==='jade'?jadeSprite():lootSprite(),l.x,l.y,l.s,l.s,l.r);
  }
  R.loot=R.loot.filter(l=>!l.done);
}
function drawFrenzy(){
  const t=G.time;cx.save();cx.globalAlpha=.16;cx.fillStyle='#ffe066';cx.translate(330,R.cy*Z-80);cx.rotate(t*.6);
  cx.beginPath();for(let i=0;i<12;i++){const a=i*Math.PI/6;cx.moveTo(0,0);cx.lineTo(Math.cos(a-.073)*1500,Math.sin(a-.073)*1500);cx.lineTo(Math.cos(a+.073)*1500,Math.sin(a+.073)*1500)}cx.fill();cx.restore();
}
function drawBanner(dt){
  const b=R.banner;b.t+=dt;const T=1.9;if(b.t>T){R.banner=null;return}
  const i=Math.min(1,b.t*6),o=b.t>T-.25?(T-b.t)/.25:1,y=G.ti?318:462;planche(y,112*i*o,b.a,b.b,b.c,1-Math.pow(1-i,3),b.t);
}
// Une planche de bois cousue : titre et sous-titre glissent chacun d'un côté
function planche(y,h,a,b,c,e,t){
  cx.save();cx.fillStyle='#5f3c27';cx.fillRect(0,y-h/2-6,660,h+12);
  const p=once('planche',660,112,g=>{g.fillStyle='#8a5a3a';g.fillRect(-330,-56,660,112);g.strokeStyle='rgba(70,38,20,.35)';g.lineWidth=2;for(let k=0;k<5;k++){g.beginPath();g.moveTo(-330,-40+k*21);g.bezierCurveTo(-130,-48+k*21,90,-30+k*21,330,-42+k*22);g.stroke()}});
  cx.beginPath();cx.rect(0,y-h/2,660,h);cx.clip();draw(p,330,y);
  cx.fillStyle='#d0382f';for(const d of [-h/2+9,h/2-9])for(let X=-(t*50)%29;X<660;X+=29)rr(X-2.5,y+d-2.5,21,5,2.5);
  draw(titre(0,a,a.length>18?42:52,c),330+(1-e)*-420,y-10);draw(titre(1,b,24,'#ffffff'),330+(1-e)*420,y+31);cx.restore();
}
// Les deux lignes d'une annonce, peintes une fois
function titre(n,s,z,c){
  const k='bt'+n,q=R.sp[k];if(q&&q.txt===s+c)return q;if(q&&cx.oublie)cx.oublie(q.c);delete R.sp[k];
  const o=once(k,660,z*1.7,g=>{g.textAlign='center';g.font=z+'px Lilita';g.lineWidth=z*.26;g.lineJoin='round';g.strokeStyle=BROWN;g.strokeText(s,0,z*.3);g.fillStyle=c;g.fillText(s,0,z*.3)});o.txt=s+c;return o;
}
