// Affichage : tout ce qui bouge est dessiné sur un canvas, à partir d'images préparées
const R={W:660,H:1430,k:1,dpr:1,sp:{},parts:[],texts:[],loot:[],flash:0,amb:[],banner:null,goldPos:[560,130],bossIn:0};
const cv=document.getElementById('c'),cx=cv.getContext('2d');
// Le monde est dessiné à l'échelle Z : les pandas restent petits et le terrain large. WW et R.WH = taille de la vue dans ces unités
const Z=.64,WW=660/Z,OX=WW*.4;
const toX=u=>(u-G.cam)*VX+OX;
const toY=(u,v)=>R.cy-(u-G.cam)*VY+v-G.cv;
const fromXY=(x,y)=>{const u=(x/Z-OX)/VX+G.cam;return {u,v:y/Z-R.cy+(u-G.cam)*VY+G.cv}};

// Une image SVG est convertie une seule fois en petit canvas
function sprite(key,vb,svgFn,scale){
  let s=R.sp[key];if(s)return s.c?s:null;
  s=R.sp[key]={vb,scale,c:null};
  const img=new Image(),q=scale*R.k*R.dpr*Z*1.15,w=Math.ceil(vb[2]*q),h=Math.ceil(vb[3]*q);
  img.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);s.c=c};
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(wrap(vb,(a=>defsOf(a)+a)(rich(svgFn()))).replace(/width="\d+" height="\d+">/,`width="${w}" height="${h}">`));
  return null;
}
function draw(s,x,y,sx=1,sy=sx,rot=0,alpha=1){
  if(!s||alpha<=0)return;
  cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);cx.scale(sx*s.scale,sy*s.scale);cx.globalAlpha=alpha;
  cx.drawImage(s.c,s.vb[0],s.vb[1],s.vb[2],s.vb[3]);cx.restore();
}
const LANDS=[...WORLDS,CAVE,PAGODA];
const CRYSTAL=`<g transform="translate(0,-52) scale(2.1)">${ICONS.mine}</g>`;
const wi=()=>G.mode==='mine'?5:G.mode==='pagode'?6:WORLDS.indexOf(G.mode==='stage'?world():G.mode==='arena'?WORLDS[(G.lvl-1)%5]:G.mode==='hunt'||G.mode==='guerre'?WORLDS[1]:WORLDS[4]);
const treeSprite=i=>sprite('tree'+i,[-80,-250,160,275],()=>bambooSVG(LANDS[i].bam,LANDS[i].ex),1);
const rockSprite=()=>sprite('rock',[-72,-122,144,134],()=>CRYSTAL,1);
const pandaSprite=i=>{const sk=wearOf(i);return sprite('p_'+sk,[-44,-52,290,294],()=>panda({...SK[sk][1],front:sk==='midas'?SK.midas[1].front:'',gun:1}),.66)};
const gunSprite=k=>sprite('w_'+k,[-10,70,250,176],()=>weaponArt(k),.86);
const dragonSprite=n=>sprite('dg_'+dragonForm(n),[-30,-50,300,305],()=>dragonSVG(n),1.15);
const bossSprite=b=>sprite('b_'+b,[-30,-50,300,305],()=>BOSS[b][1],1.15);
const thiefSprite=()=>sprite('thief',[-50,-100,105,115],()=>THIEF,1);
const castleSprite=()=>sprite('castle',[-150,-295,300,340],()=>CASTLE_SVG,.98);
const allySprite=()=>sprite('ally',[-40,-130,290,372],allyArt,.74);
const shotSprite=k=>sprite('s_'+k,[-40,-26,80,52],()=>SHOTS[k],.95);
const lootSprite=()=>sprite('loot',[-16,-32,32,54],()=>SHOOT,.8);
const jadeSprite=()=>sprite('jade',[-30,-30,60,60],()=>ICONS.jade,.8);
const glow=(k,c)=>{if(R.sp[k])return R.sp[k];const s=document.createElement('canvas');s.width=s.height=128;const g=s.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,c);r.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=r;g.fillRect(0,0,128,128);return R.sp[k]={vb:[-64,-64,128,128],scale:1,c:s}};
function preload(){for(const i of [0,wi()])treeSprite(i);S.eq.forEach((e,i)=>{if(e){pandaSprite(i);gunSprite(e)}});lootSprite();thiefSprite();for(const k in SHOTS)shotSprite(k);bossSprite(world().boss)}

function resize(){
  const a=document.getElementById('app').getBoundingClientRect();if(!a.width)return;
  const k=a.width/660,d=Math.min([2,1.5,1.2][R.low||0],window.devicePixelRatio||1);
  if(Math.abs(k-R.k)>.001||d!==R.dpr)R.sp={};
  R.k=k;R.dpr=d;R.H=a.height/k;cv.width=Math.round(a.width*d);cv.height=Math.round(a.height*d);
  cv.style.width=a.width+'px';cv.style.height=a.height+'px';
  document.documentElement.style.setProperty('--k',k+'px');
  R.top=130;R.WH=R.H/Z;R.cy=(R.top+(R.H-R.top-230)*.6)/Z;R.bg={};
}
// Fluidité : on mesure la cadence sur 2 secondes. Trop lente, l'image s'allège d'un cran ; si cela n'aide pas, c'est l'appareil
// qui se limite lui-même (économie d'énergie), alors on rend la qualité et on n'y touche plus
const Q={n:0,sum:0,was:0,lock:false};
function pace(ms){
  if(Q.lock||S.opt.eco||UI.sheet||ms>120||G.time<4)return;
  Q.sum+=ms;if(++Q.n<120)return;const m=Q.sum/Q.n;Q.n=Q.sum=0;
  if(Q.was){if(m>Q.was*.88){R.low--;Q.lock=true;resize()}Q.was=0;return}
  if(m>21&&(R.low||0)<2){Q.was=m;R.low=(R.low||0)+1;resize()}
}
const EDGE0=-275,EDGE1=345;                              // bords du terrain
// Fond d'un monde : couloir en diagonale, falaise, brume. Dessiné une fois.
function background(i){
  if(R.bg[i])return R.bg[i];
  const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;
  const g=c.getContext('2d'),w=LANDS[i],q=R.k*R.dpr*Z;g.scale(q,q);
  const line=o=>[-30,WW+30].map(x=>[x,R.cy+o-(x-OX)*VY/VX]);
  const band=(a,b,f)=>{const [p,p2]=line(a),[r,r2]=line(b);g.beginPath();g.moveTo(...p);g.lineTo(...p2);g.lineTo(...r2);g.lineTo(...r);g.closePath();g.fillStyle=f;g.fill()};
  const stroke=(o,l=6)=>{const [a,b]=line(o);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=INK;g.lineWidth=l;g.stroke()};
  const sky=g.createLinearGradient(0,0,0,R.cy);sky.addColorStop(0,w.bank);sky.addColorStop(1,w.far);g.fillStyle=sky;g.fillRect(0,0,WW,R.WH);
  band(EDGE0-80,EDGE0,w.bank);band(EDGE0,EDGE1,w.ground);
  const li=g.createLinearGradient(0,R.cy-260,200,R.cy+190);li.addColorStop(0,'rgba(255,255,255,.22)');li.addColorStop(.6,'rgba(255,255,255,0)');li.addColorStop(1,'rgba(42,32,53,.14)');band(EDGE0,EDGE1,li);
  stroke(EDGE0,5);band(EDGE1,EDGE1+90,w.cliff);band(EDGE1+90,4000,w.low);stroke(EDGE1);stroke(EDGE1+90,5);
  const v=g.createLinearGradient(0,R.WH-560,0,R.WH);v.addColorStop(0,'rgba(42,32,53,0)');v.addColorStop(1,'rgba(42,32,53,.5)');g.fillStyle=v;g.fillRect(0,R.WH-560,WW,560);
  return R.bg[i]=c;
}
const hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
function scenery(i){
  const w=LANDS[i],t=i===5?rockSprite():treeSprite(i),n0=Math.floor((G.cam-600)/96);
  for(let n=n0+16;n>=n0;n--){const u=n*96;draw(t,toX(u),toY(u,EDGE0-34-hash(n)*30),.66+hash(n+9)*.1)}
  cx.lineCap='round';cx.lineWidth=5;cx.strokeStyle=w.tuft;
  for(let n=Math.floor((G.cam-560)/40),e=n+37;n<e;n++){
    const u=n*40,v=EDGE0+35+hash(n)*560,x=toX(u),y=toY(u,v),s=hash(n+3);
    if(s<.75){cx.beginPath();cx.moveTo(x-5,y);cx.quadraticCurveTo(x-6,y-12,x-11,y-17);cx.moveTo(x,y);cx.lineTo(x+1,y-22);cx.moveTo(x+5,y);cx.quadraticCurveTo(x+7,y-10,x+13,y-14);cx.stroke()}
    else{cx.fillStyle=w.tuft;cx.beginPath();cx.ellipse(x,y,17,8,0,0,7);cx.fill()}
  }
  cx.strokeStyle='rgba(42,32,53,.35)';cx.lineWidth=4;
  for(let n=Math.floor((G.cam-560)/70),e=n+22;n<e;n++){const u=n*70,x=toX(u),y=toY(u,EDGE1+8),h=hash(n);cx.beginPath();cx.moveTo(x,y+4);cx.lineTo(x+6*h,y+24);cx.lineTo(x-8+h*10,y+52);if(i===4)cx.strokeStyle='#ff8a2a';cx.stroke()}
}
// Arène : une clairière ronde posée dans l'ombre, avec son talus
function clearing(i){
  const w=LANDS[i],x=toX(G.cu),y=toY(G.cu,0),r=G.rad+45,disc=(dy,q,f,l)=>{cx.beginPath();cx.arc(x,y+dy,q,0,7);cx.fillStyle=f;cx.fill();if(l){cx.lineWidth=l;cx.strokeStyle=INK;cx.stroke()}};
  cx.fillStyle=mix(w.bank,'#1d1026',.62);cx.fillRect(0,0,WW,R.WH);
  disc(70,r,w.cliff,6);disc(0,r,w.ground,6);disc(0,r-16,lite(w.ground,.14));disc(0,r-60,w.ground);
  cx.lineCap='round';cx.lineWidth=5;cx.strokeStyle=cx.fillStyle=w.tuft;
  for(let n=0;n<46;n++){const a=n*2.4,d=(r-50)*Math.sqrt((n+.5)/46),X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;
    if(hash(n)<.72){cx.beginPath();cx.moveTo(X-5,Y);cx.quadraticCurveTo(X-6,Y-12,X-11,Y-17);cx.moveTo(X,Y);cx.lineTo(X+1,Y-22);cx.moveTo(X+5,Y);cx.quadraticCurveTo(X+7,Y-10,X+13,Y-14);cx.stroke()}
    else{cx.beginPath();cx.ellipse(X,Y,17,8,0,0,7);cx.fill()}}
}
// Étage de la Pagode : plancher laqué, bord rouge et grand symbole yin et yang
function pagodaFloor(){
  const x=toX(G.cu),y=toY(G.cu,0),r=G.rad+45,disc=(dy,q,f,l)=>{cx.beginPath();cx.arc(x,y+dy,q,0,7);cx.fillStyle=f;cx.fill();if(l){cx.lineWidth=l;cx.strokeStyle=INK;cx.stroke()}},h=G.hard;
  cx.fillStyle=h?'#1d0a18':'#1a1230';cx.fillRect(0,0,WW,R.WH);
  disc(84,r,h?'#3a0d18':'#5c1622',6);disc(38,r,h?'#5c1622':'#8f2331',6);disc(0,r,'#c8323f',6);disc(0,r-22,'#f0b93c');disc(0,r-30,h?'#8a5a48':'#d9a066',4);
  cx.save();cx.beginPath();cx.arc(x,y,r-32,0,7);cx.clip();cx.strokeStyle='rgba(70,30,20,.2)';cx.lineWidth=4;for(let i=-9;i<10;i++){cx.beginPath();cx.moveTo(x+i*56,y-r);cx.lineTo(x+i*56,y+r);cx.stroke()}cx.restore();
  // Lanternes sur le bord
  for(let i=0;i<8;i++){const a=i*.785+.39,X=x+Math.cos(a)*(r-10),Y=y+Math.sin(a)*(r-10);draw(glow('lt','#ffb347'),X,Y-8,.9+Math.sin(G.time*2+i)*.06,undefined,0,.8);cx.fillStyle='#ffe08a';cx.strokeStyle=INK;cx.lineWidth=4;cx.beginPath();cx.ellipse(X,Y-8,13,16,0,0,7);cx.fill();cx.stroke()}
  const q=r*.5;cx.save();cx.translate(x,y);cx.rotate(G.time*.05);cx.globalAlpha=.34;cx.fillStyle='#fff6e4';cx.beginPath();cx.arc(0,0,q,0,7);cx.fill();
  cx.fillStyle='#2a1a3a';cx.beginPath();cx.arc(0,0,q,-1.571,1.571);cx.arc(0,q/2,q/2,1.571,-1.571);cx.arc(0,-q/2,q/2,1.571,-1.571,true);cx.fill();
  cx.beginPath();cx.arc(0,-q/2,q*.14,0,7);cx.fill();cx.fillStyle='#fff6e4';cx.beginPath();cx.arc(0,q/2,q*.14,0,7);cx.fill();cx.restore();
}
// Feuilles, lucioles, neige, pollen ou braises selon le monde
const AMB=[['#8fcf5a',.5,26],['#ffe08a',-.25,12],['#ffffff',.9,14],['#ffe9b0',.2,9],['#ff9a3a',-.9,10],['#8dffd0',-.18,9],['#ffb3c7',.3,12]];
function ambient(i,dt){
  const F=S.fete.k&&FETES.find(f=>S.fete.k.startsWith(f.id)),[c,vy,sz]=F&&i<5?[F.c[0],.55,1]:AMB[i];
  while(R.amb.length<16)R.amb.push({x:Math.random()*700,y:Math.random()*R.H,p:Math.random()*6,s:rand(.5,1)});
  cx.fillStyle=c;
  for(const a of R.amb){a.p+=dt*2;a.y+=vy*90*dt*a.s;a.x+=(Math.sin(a.p)*22-34-(G.walk?70:0))*dt;if(a.x<-20)a.x=680;if(a.y>R.H)a.y=0;if(a.y<0)a.y=R.H;
    cx.save();cx.globalAlpha=.75;cx.translate(a.x,a.y);if(F&&i<5){cx.rotate(a.p*.5);cx.scale(a.s*.75,a.s*.75);cx.fillStyle=F.c[a.s>.75?0:1];const q=shapeP[F.s]=shapeP[F.s]||new Path2D(SHAPE[F.s]);cx.fill(q);cx.restore();continue}if(i===0){cx.rotate(a.p);cx.beginPath();cx.ellipse(0,0,sz*.45*a.s,sz*.18*a.s,0,0,7)}else{cx.beginPath();cx.arc(0,0,sz*.35*a.s,0,7)}cx.fill();cx.restore()}
}

const part=o=>{if(R.parts.length<(S.opt.fx?[210,130,70][R.low||0]:70))R.parts.push({t:0,vx:0,vy:0,g:0,r:0,vr:0,s:10,life:.5,...o})};
const text=(x,y,s,c,z=30)=>{if(R.texts.length>14)R.texts.shift();R.texts.push({x:x+rand(-26,26),y:y+rand(-14,14),s:tr(s),c,z:z*1.3,t:0})};
function burst(x,y,n,cols,sp=260,o={}){for(let i=0;i<n;i++){const a=Math.random()*6.3,v=rand(.3,1)*sp;part({k:'dot',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,g:500,c:pick(cols),s:rand(4,9),life:rand(.3,.7),...o})}}
// L'arme est tenue à hauteur du ventre, pivote vers la cible et recule au tir. Le panda, lui, ne bouge pas.
const HOLD=[6,-38],aimOf=p=>p.ang===undefined?-.2:p.ang;
const targetXY=t=>[toX(t.u),toY(t.u,t.v)-(t.boss?120:t.mob?(t.king?95:46):t.rock?52:75)];
// Un panda se tourne vers sa cible : face = 1 à droite, -1 à gauche. aimOf est l'angle dans son repère, realAim celui de l'écran
const realAim=p=>p.face<0?Math.PI-aimOf(p):aimOf(p);
const muzzle=i=>{const p=G.pandas.find(p=>p.i===i);if(!p)return [0,0];const a=pandaAt(p),r=realAim(p);return [toX(a.u)+HOLD[0]*(p.face||1)+Math.cos(r)*82,toY(a.u,a.v)+HOLD[1]+Math.sin(r)*82]};
const CONF=['#ff6b5a','#ffe066','#5cc8ff','#7be08a','#d99bff'];
const puff=(x,y,s,c,l=.5,vx=0)=>part({k:'puff',x:x+rand(-12,12),y:y+rand(-12,12),vx:vx+rand(-50,50),vy:rand(-90,-20),s:s*rand(.7,1.2),c,life:l*rand(.8,1.2)});
// ── Tirs ── chaque famille a sa couleur et sa signature ; chaque palier ajoute de la lumière, puis des éclairs
const FAMC={sarbacane:['#ffe9a0','#fffbe0'],riz:['#fff0c9','#ffffff'],baguettes:['#ff8a5a','#ffe2c4'],patate:['#ffa63d','#fff0b0'],jaderay:['#3fe0a0','#d6ffec'],fusee:['#ff5fa8','#ffe066'],dragon:['#ff6a1f','#ffe066'],yin:['#9a5cff','#e6d0ff'],yang:['#ffc93a','#fffbe6']};
const tint=(w,r)=>r<4||isYY(w)?FAMC[w]:[RAR[r][2],RAR[r][3]];
const BOOM={yang:1,patate:1,fusee:1.15,dragon:1};
const sparks=(x,y,n,c,sp,a0=0,sw=6.3,o={})=>{for(let i=0;i<n;i++){const a=a0+(Math.random()-.5)*sw,v=sp*rand(.45,1);part({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:520,c:pick(c),s:rand(2.5,4.5),life:rand(.18,.38),...o})}};
// Marques au sol laissées par les explosions
const scorch=(e,s,c)=>{R.marks=R.marks||[];if(R.marks.length>12)R.marks.shift();R.marks.push({u:e.u,v:e.v,s,c,t:0})};
function muzzleFx(e){
  const [x,y]=muzzle(e.p),p=G.pandas.find(p=>p.i===e.p),a=p?realAim(p):0,z=1+e.r*.1,[c,c2]=tint(e.w,e.r),big=BOOM[e.w];
  part({k:'glow',x,y,s:(big?58:42)*z,c,life:.1});part({k:'jet',x,y,s:(big?46:e.w==='riz'?40:34)*z,wd:(e.w==='riz'?20:big?16:9)*z,r:a,c,c2,life:.075});
  if(e.w!=='sarbacane')sparks(x,y,e.w==='riz'?4:2,[c,c2],420,a,1);
  if(big)puff(x,y,13*z,'#efe6dc',.4,60);
  if(e.r>5)part({k:'ring',x,y,s:38*z,c:c2,life:.16,w:5});
}
// Impact : éclair doux et étincelles pour tous ; boule de feu, fumée et trace au sol pour les explosifs
function blast(x,y,r,w,e){
  const big=BOOM[w],[c,c2]=tint(w,r),p=(big||.5)*(1+r*.085);
  part({k:'glow',x,y,s:105*p,c,life:.16});part({k:'core',x,y,s:24*p,c:c2,life:.1});
  sparks(x,y,(big?7:3)+(r>>1),[c,c2,'#fff'],330+r*28);
  if(w==='riz')for(let i=0;i<3;i++)part({k:'dot',x,y,vx:rand(-190,190),vy:rand(-300,-90),g:900,c:r<4?'#fff':c2,s:4.5,life:.45});
  if(w==='baguettes'){part({k:'slash',x,y,s:80*p+20,r:-.52,c:c2,life:.16});if(r>2)part({k:'slash',x,y,s:60*p+20,r:.6,c,life:.2})}
  if(w==='sarbacane'&&r>3)part({k:'slash',x,y,s:60*p+16,r:rand(-.9,-.2),c:c2,life:.14});
  if(big){
    for(let i=0;i<4;i++){const a=Math.random()*6.3,d=rand(6,26)*p;part({k:'fire',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:Math.cos(a)*70,vy:Math.sin(a)*70-40,s:rand(26,40)*p,c,c2,life:rand(.22,.36)})}
    for(let i=0;i<2;i++)puff(x+rand(-22,22),y-rand(0,24),23*p,'#5b4d5f',.75);
    part({k:'ring',x,y,s:100*p,c:c2,life:.24,w:6});if(e)scorch(e,46*p,r<4?'#3a2430':c);
    if(w==='patate'&&r<4)for(let i=0;i<5;i++)part({k:'chip',x,y,vx:rand(-260,260),vy:rand(-420,-130),g:1100,r:rand(0,3),vr:rand(-12,12),c:i%2?'#f3cf82':'#d9a45b',s:rand(7,11),life:.6});
    // Bouquet d'artifice : branches régulières qui retombent en scintillant
    if(w==='fusee'){const n=r<4?10:14,q=Math.random();for(let i=0;i<n;i++){const a=q+i*6.283/n;part({k:'spark',x,y,vx:Math.cos(a)*(300+r*22),vy:Math.sin(a)*(300+r*22),g:330,drag:2.4,c:r<4?CONF[i%5]:i%2?c:c2,s:4.5,life:.62})}}
    // Le dragon laisse une colonne de flammes
    if(w==='dragon')for(let i=0;i<4;i++)part({k:'fire',x:x+rand(-14,14),y:y+20-i*22*p,vy:-190,s:(30-i*5)*p,c,c2,life:.3+i*.07});
  }
  if(r>=6)for(let i=0;i<(r>8?3:2);i++)part({k:'bolt',x,y,r:Math.random()*6.3,s:rand(70,110)*Math.max(.8,p*.8),c:c2,life:.13,q:Math.random()*99});
  if(r>=9)part({k:'pillar',x,y:y+50,s:(big?44:24)*(1+(r-9)*.2),c,c2,life:.26});
  if(r>=11)for(let i=0;i<4;i++)part({k:'spark',x:x+rand(-50,50),y:y+rand(-20,40),vy:rand(-260,-120),vx:0,g:0,c:'#ffe58a',s:4,life:.6});
  if(big||r>5)sfx('boom',r);
}
// Les dégâts rapprochés sur une même cible s'additionnent dans un seul nombre, plus lisible
function hurtText(e,x,y){
  const o=R.texts.find(t=>t.tr===e.tr&&t.t<.22);
  if(o){o.d+=e.d;o.crit=o.crit||e.crit;o.t=Math.min(o.t,.05);o.z=Math.min(o.crit?54:44,o.z+1.5)}
  else{const h=e.boss?rand(100,190):rand(75,125);text(x,y-h,'','#fff',e.crit?38:27);const n=R.texts[R.texts.length-1];n.tr=e.tr;n.d=e.d;n.crit=e.crit}
  const n=o||R.texts[R.texts.length-1];n.s=(n.crit&&!G.duel?'CRIT ':'')+fmt(n.d);n.c=n.crit?'#ffb03a':'#fff';
}
// Traduit les événements de la simulation en effets, sons et messages
function onEvent(e){
  const x=e.u===undefined?0:toX(e.u),y=e.u===undefined?0:toY(e.u,e.v);
  switch(e.t){
    case 'fire':muzzleFx(e);sfx('shot',e.w);break;
    case 'burn':{const Y=y-(e.big?120:70);blast(x,Y,e.r,'jaderay');sfx('beam');break}
    case 'hit':{hurtText(e,x,y);if(Math.random()<.4)burst(x,y-(e.boss?120:70),2,LANDS[wi()].bam.slice(0,2),200);break}
    case 'impact':blast(x,y-60,e.r||0,e.w,e);break;
    case 'cut':{const c=LANDS[wi()].bam;for(let i=0;i<5;i++)part({k:'stick',x:x+rand(-30,30),y:y-rand(20,170),vx:rand(-120,220),vy:rand(-420,-120),g:1100,vr:rand(-9,9),r:Math.random()*3,s:rand(16,26),c:c[i%2?0:2],life:.8});part({k:'ring',x,y,s:70,c:'#fff',life:.22});boumFx(x,y);sfx('cut');break}
    case 'ally':R.flash=.3;banner('Renfort !','Le panda roux arrive, aussi fort que ta bande','#ffb35a');sfx('ally');break;
    case 'allyFire':{const [X,Y]=allyXY(),f=G.allyPos.f<0?-1:1;part({k:'glow',x:X+70*f,y:Y+20,s:52,c:'#ff9a3a',life:.1});sfx('shot','sarbacane');break}
    case 'duel':banner('À l\'attaque !','Touche l\'écran pour accélérer','#ff8f80');sfx('boss');break;
    case 'ko':puff(x,y-30,30,'#fff',.6);puff(x,y-20,26,'#d9cfe4',.7);part({k:'ring',x,y:y-40,s:110,c:e.foe?'#7be08a':'#ff8f80',life:.3});sfx('stun');break;
    case 'duelWon':startDance();R.flash=.3;burst(toX(G.cu),toY(G.cu,0)-80,46,CONF,760,{life:1.3,s:9});sfx('win');break;
    case 'fail2':sfx('fail');break;
    case 'box':toast(`${icon('coffre',30)}Coffre gagné !`);sfx('chest');break;
    case 'guestEnd':banner('À demain !','Le panda de ton ami rentre chez lui','#8fe8ff');break;
    case 'floor':banner(e.king?BOSS[e.king][0]:'Étage '+e.n,'Faiblesse : '+WTYPES[pagWeak(e.n)].f,e.king==='gyin'?'#b48aff':'#ffd75e');if(e.king)sfx('boss');break;
    case 'floorWon':R.flash=.22;for(let i=0;i<2;i++)part({k:'ring',x:toX(G.cu),y:toY(G.cu,0),s:260+i*160,c:i?'#ffd75e':'#fff',life:.5+i*.15});sfx('win');break;
    case 'mine':banner('Mine de jade','Descends le plus bas possible !','#7bffb0');sfx('boss');break;
    case 'rock':burst(x,y-50,14,['#45e0a2','#dcfff0','#8d94b3'],420);part({k:'ring',x,y:y-40,s:80,c:'#b8ffdf',life:.22});sfx('cut');break;
    case 'arena':banner('Arène '+e.n,'Coupe tout avant la fin du temps !','#7bffb0');sfx('boss');break;
    case 'loot':for(let i=0;i<e.n;i++)loot(x,y-rand(10,120),'gold');text(x,y-30,'+'+fmt(e.g),'#ffe066',e.n>5?46:30);break;
    case 'jade':for(let i=0;i<e.n;i++)loot(x,y-30,'jade');break;
    case 'tap':{const X=toX(e.u),Y=toY(e.u,e.v);part({k:'ring',x:X,y:Y,s:46,c:'#fff',life:.25});break}
    case 'parry':burst(x,y,14,['#8a5836','#fff3d6'],380);text(x,y-20,'PAF !','#ffe066',44);sfx('parry');break;
    case 'dodge':burst(x,y+40,8,['#8a5836','#fff3d6'],240);text(x,y-20,'Esquivé !','#7be08a',38);sfx('parry');break;
    case 'stun':{const [a,b]=muzzle(e.p);burst(a-50,b,10,['#8a5836','#fff3d6']);text(a-40,b-60,'Aïe !','#ffb0a0',34);sfx('stun');break}
    case 'boss':R.bossIn=1;G.mode==='raid'?banner(DRAGONS[dragonForm(G.lvl)][0],'Niveau '+G.lvl,'#ff6b5a'):banner(BOSS[world().boss][0],'Éclate ses noix de coco !','#ff6b5a');sfx('boss');break;
    case 'bossdead':startDance();R.flash=.4;for(let i=0;i<3;i++)part({k:'ring',x,y:y-120,s:140+i*90,c:['#fff','#ffe066','#ff8a2a'][i],life:.4+i*.15});burst(x,y-120,46,CONF,760,{life:1.3,s:9});sfx('win');break;
    case 'clear':if(!e.boss){for(let i=0;i<26;i++)part({k:'conf',x:rand(60,WW-60),y:rand(-60,120),vx:rand(-60,60),vy:rand(180,420),g:200,vr:rand(-8,8),c:pick(CONF),s:rand(8,14),life:1.3});sfx('clear')}break;
    case 'fail':banner('Trop costaud !','Renforce tes pandas, puis retente le boss','#ff8f80');sfx('fail');break;
    case 'world':banner(world().n,'Nouveau monde !','#ffe066');break;
    case 'recruit':banner('Nouveau panda !','Une arme de plus = un panda de plus','#7be08a');sfx('win');break;
    case 'frenzy':R.flash=.5;banner('FRINGALE !','Tir ×3 pendant 8 secondes','#ffe066');sfx('frenzy');break;
    case 'wave':if(e.king){banner('Vague '+e.n,'Un chef arrive, protège le château !','#ff6b5a');sfx('boss')}else banner('Vague '+e.n,'Aucun ennemi ne doit toucher le château !','#ffb36b');break;
    case 'shield':R.flash=.35;part({k:'ring',x:toX(G.cu),y:toY(G.cu,0)-60,s:430,c:'#8fd8ff',life:.5,w:22});text(toX(G.cu),toY(G.cu,0)-220,'Bouclier !','#8fd8ff',44);sfx('parry');break;
    case 'breach':burst(x,y-40,26,['#d8d0de','#a99fb4','#ff8a2a'],520);part({k:'ring',x,y:y-40,s:150,c:'#ff8f80',life:.4});sfx('fail');break;
    case 'thiefIn':sfx('thief');break;
    case 'thief':burst(x,y-30,20,['#ffd84a','#ffe9a0'],480);if(!e.mob)text(x,y-90,'Butin repris !','#ffe066',38);sfx(e.mob?'cut':'jade');break;
  }
}
const banner=(a,b,c)=>{R.banner={a:tr(a),b:tr(b),c,t:0}};
function loot(x,y,k){if(R.loot.length<90)R.loot.push({k,x,y,vx:rand(-190,190),vy:rand(-460,-160),fl:y+rand(20,90),r:Math.random()*6,t:-rand(0,.35),s:rand(.95,1.35)})}

function render(dt){
  R.dt=dt;R.dance=Math.max(0,(R.dance||0)-dt);
  const q=R.k*R.dpr,i=wi();
  // L'écran ne tremble et ne zoome jamais : cela donne la nausée (demande d'Alan)
  R.flash=Math.max(0,R.flash-dt*1.8);
  cx.setTransform(1,0,0,1,0,0);if(!G.round)cx.drawImage(background(i),0,0);
  cx.setTransform(q*Z,0,0,q*Z,0,0);
  if(i===6)pagodaFloor();else if(G.round)clearing(i);else scenery(i);
  drawMarks(dt);
  const L=[];
  for(const t of G.trees)L.push([toY(t.u,t.v),()=>drawTree(t,i)]);
  for(const p of G.pandas){const a=pandaAt(p);L.push([toY(a.u,a.v),()=>drawPanda(p,a)])}
(G.pets||[]).forEach((q,i)=>{const r=S.petEq[i];if(r===null||r===undefined||q.u===undefined)return;const s=sprite('pet'+r,[-82,-108,164,122],()=>petSVG(r),.62);q.wk=(q.wk||0)+((q.run?1:0)-(q.wk||0))*.12;const b=Math.abs(Math.sin(G.time*9+i*2))*q.wk*9;L.push([toY(q.u,q.v),()=>draw(s,toX(q.u),toY(q.u,q.v)-b)])});
  if(G.mode==='hunt')L.push([toY(G.cu,0)+30,()=>drawCastle()]);
  if(G.thief){const m=G.thief;L.push([toY(m.u,m.v),()=>{const b=Math.abs(Math.sin(G.time*13));draw(thiefSprite(),toX(m.u),toY(m.u,m.v)-b*13,-1-m.hurt*.15,1-m.hurt*.15,Math.sin(G.time*13)*.09)}])}
  L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
  drawBeams();
  for(const s of G.shots){if(!s.m){const m=muzzle(s.p);s.m=[m[0]-toX(s.a.u),m[1]-toY(s.a.u,s.a.v)]}const x0=toX(s.a.u)+s.m[0],y0=toY(s.a.u,s.a.v)+s.m[1],[x1,y1]=targetXY(s.t),e=Math.min(1,s.q),x=x0+(x1-x0)*e,y=y0+(y1-y0)*e-Math.sin(e*Math.PI)*s.bend;if(e>0)drawShot(s,x,y,Math.atan2(y1-y0-Math.cos(e*Math.PI)*s.bend*3,x1-x0))}
  for(const c of G.throws){const x=toX(c.u),y=toY(c.u,c.v),z=1+.12*Math.sin(G.time*16);cx.strokeStyle='#fff';cx.lineWidth=5;cx.beginPath();cx.arc(x,y,54*z,0,7);cx.stroke();draw(shotSprite('coco'),x,y,2,2,G.time*8)}
  if(G.ally>0&&G.mode==='stage')drawAlly();
  drawParts(dt);drawLoot(dt);
  const au=G.steer?G.cam+G.steer.u:G.aim&&G.aim.u,av=G.steer?G.steer.v:G.aim&&G.aim.v;
  if(G.steer||G.aimT>0&&G.aim){const x=toX(au),y=toY(au,av);cx.globalAlpha=G.steer?1:clamp(G.aimT,0,1);cx.strokeStyle=G.steer?'#ffe066':'#fff';cx.lineWidth=5;cx.beginPath();cx.arc(x,y,22,0,7);for(let a=0;a<4;a++){const c=Math.cos(a*1.571+G.time),s=Math.sin(a*1.571+G.time);cx.moveTo(x+c*15,y+s*15);cx.lineTo(x+c*31,y+s*31)}cx.stroke();cx.globalAlpha=1}
  cx.textAlign='center';cx.lineJoin='round';
  for(const t of R.texts){t.t+=dt;const a=t.t/.75;if(a>=1)continue;const z=t.z*(a<.12?.6+a*4:1.08-a*.12);cx.globalAlpha=a>.65?(1-a)/.35:1;cx.font=`${z}px Lilita`;cx.lineWidth=z*.24;cx.strokeStyle=INK;cx.strokeText(t.s,t.x,t.y-a*62);cx.fillStyle=t.c;cx.fillText(t.s,t.x,t.y-a*62)}
  cx.globalAlpha=1;R.texts=R.texts.filter(t=>t.t<.75);
  cx.setTransform(q,0,0,q,0,0);ambient(i,dt);
  if(G.frenzy>0)drawFrenzy();
  cx.setTransform(q,0,0,q,0,0);
  if(R.flash>0){cx.fillStyle=`rgba(255,250,220,${R.flash})`;cx.fillRect(0,0,660,R.H)}
  if(R.banner)drawBanner(dt);
}
// Projectile : l'objet se reconnaît aux premiers paliers, s'enflamme ensuite, puis devient pure énergie.
// La traînée suit les vraies positions passées du tir.
const TRAIL={sarbacane:[7,5],riz:[5,5],baguettes:[8,7],patate:[9,13],fusee:[11,12],dragon:[13,15],yin:[10,8],yang:[9,10]};
function drawShot(s,x,y,a){
  const r=s.r,w=s.w,[c,c2]=tint(w,r),z=(s.crit?1.25:1)*(w==='riz'?.72:1),[n,wd0]=TRAIL[w]||[7,8],wd=wd0*z*(1+r*.13);
  const T=s.tr=s.tr||[];T.push(x,y);if(T.length>(n+r)*2)T.splice(0,2);
  const add=S.opt.fx;
  if(T.length>4){
    const ribbon=(k,col,al)=>{const m=T.length/2,L=[],Q=[];for(let i=0;i<m;i++){const X=T[i*2],Y=T[i*2+1],j=Math.min(m-1,i+1),h=j===i?i-1:i,dx=T[(h+1)*2]-T[h*2],dy=T[(h+1)*2+1]-T[h*2+1],l=Math.hypot(dx,dy)||1,f=i/(m-1),o=w==='dragon'?Math.sin(i*1.1+G.time*26)*wd*.45*(1-f):0,q=wd*k*Math.pow(f,.8),px=-dy/l,py=dx/l;L.push([X+px*(o+q),Y+py*(o+q)]);Q.push([X+px*(o-q),Y+py*(o-q)])}
      cx.globalAlpha=al;cx.fillStyle=col;cx.beginPath();for(const p of L)cx.lineTo(p[0],p[1]);for(const p of Q.reverse())cx.lineTo(p[0],p[1]);cx.closePath();cx.fill()};
    if(r<3&&!BOOM[w])ribbon(.7,c2,.6);else{ribbon(1.05,c,.6);ribbon(.5,c2,.95)}cx.globalAlpha=1;
  }
  if(r>1||BOOM[w]){cx.globalCompositeOperation=add?'lighter':'source-over';draw(glow('g'+c,c),x,y,(.3+r*.055)*z*(BOOM[w]?1.25:1),undefined,0,.8);cx.globalCompositeOperation='source-over'}
  if(r<6||isYY(w))draw(shotSprite(w),x,y,z*(1+r*.05),undefined,w==='patate'||isYY(w)?G.time*14:a,r<4?1:.8);
  if(r>=4&&!isYY(w)){
    cx.save();cx.translate(x,y);cx.rotate(a);const h=wd*(BOOM[w]?.95:1.1),blade=(L,H,o)=>{cx.beginPath();cx.moveTo(L,o);cx.quadraticCurveTo(0,o-H,-L*.8,o);cx.quadraticCurveTo(0,o+H,L,o);cx.fill()};
    for(const [q,col] of [[1,c],[.55,'#fff']]){cx.fillStyle=col;
      if(w==='sarbacane')blade(30*q+r*2,h*1.5*q,0);else if(w==='baguettes'){blade(38*q+r*2,h*.9*q,-h*.7);blade(38*q+r*2,h*.9*q,h*.7)}
      else if(w==='fusee'){cx.rotate(G.time*9);star(0,0,h*2*q,col,0,4,.35);cx.rotate(-G.time*9)}
      else if(w==='dragon'){cx.beginPath();cx.moveTo(h*1.9*q,0);cx.quadraticCurveTo(h*.8*q,-h*1.5*q,-h*1.5*q,-h*1.7*q);cx.lineTo(-h*.5*q,0);cx.lineTo(-h*1.5*q,h*1.7*q);cx.quadraticCurveTo(h*.8*q,h*1.5*q,h*1.9*q,0);cx.fill()}
      else{cx.beginPath();cx.arc(0,0,h*(1+.08*Math.sin(G.time*30))*q,0,7);cx.fill()}}
    if(w==='patate'){cx.strokeStyle=c2;cx.lineWidth=3;cx.beginPath();cx.ellipse(0,0,h*1.7,h*.55,G.time*5,0,7);cx.stroke()}
    cx.restore();
  }
  if(BOOM[w]&&Math.random()<.45)puff(x,y,8+r,r<4?'#e6dcd4':c2,.32);
  if(r>=3&&Math.random()<.35)part({k:'spark',x,y,vx:rand(-60,60),vy:rand(-60,60),g:200,c:c2,s:3,life:.25});
}
function drawMarks(dt){
  if(!R.marks)return;
  for(const m of R.marks){m.t+=dt;const a=1-m.t/2.2;if(a<=0)continue;cx.globalAlpha=a*.38;cx.fillStyle=m.c;cx.beginPath();cx.ellipse(toX(m.u),toY(m.u,m.v),m.s,m.s*.42,-.3,0,7);cx.fill()}
  cx.globalAlpha=1;R.marks=R.marks.filter(m=>m.t<2.2);
}
function drawBeams(){
  for(const p of G.pandas){
    const b=p.beam;if(!b||b.till<G.time||p.stun>0)continue;
    const [x0,y0]=muzzle(p.i),t=b.t,x1=toX(t.u),y1=toY(t.u,t.v)-(t.boss?120:t.mob?(t.king?95:46):t.rock?52:75),n=Math.hypot(x1-x0,y1-y0)||1,go=Math.max(n,560),x2=x0+(x1-x0)/n*go,y2=y0+(y1-y0)/n*go;
    const c=b.r?RAR[b.r]:[0,0,'#2fb87a','#a4ffd3'],w=(12+b.r*3.4)*(1+Math.sin(G.time*50)*.14);
    cx.lineCap='round';for(const [col,z,al] of [[c[2],2.1,.35],[c[2],1.15,1],[c[3],.7,1],['#fff',.3,1]]){cx.globalAlpha=al;cx.strokeStyle=col;cx.lineWidth=w*z;cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x2,y2);cx.stroke()}
    if(b.r>=6){cx.globalAlpha=.9;cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();for(let i=0;i<=16;i++){const q=i/16,o=Math.sin(i*1.7+G.time*40)*w*.95;cx.lineTo(x0+(x2-x0)*q-(y1-y0)/n*o,y0+(y2-y0)*q+(x1-x0)/n*o)}cx.stroke()}
    cx.globalAlpha=1;cx.globalCompositeOperation='lighter';draw(glow('bm'+b.r,c[3]),x0,y0,.5+b.r*.05);draw(glow('bm'+b.r,c[3]),x1,y1,.9+b.r*.08+Math.sin(G.time*30)*.08,undefined,0,.8);cx.globalCompositeOperation='source-over';
  }
}
function drawTree(t,i){
  const x=toX(t.u),y=toY(t.u,t.v);if(x>WW+110||x<-120)return;
  const age=G.time-t.born,sh=0,dead=t.hp<=0?(G.time-t.dead)/.5:0;
  if(t.boss){
    const s=t.lvl?dragonSprite(t.lvl):bossSprite(t.boss),b=Math.sin(G.time*3.2),inn=Math.min(1,age*2.2),z=1-dead;
    if(s){cx.save();cx.translate(x+sh,y);cx.rotate(Math.sin(G.time*1.7)*.03+dead*.9);cx.scale(1.3*z*(1-b*.02+t.shake*.03),1.3*z*(1+b*.025-t.shake*.05)*inn);cx.drawImage(s.c,-150,-291,300,305);cx.restore()}
    if(!dead){const w=300,X=Math.min(x,WW-170),Y=Math.max(300/Z,y-405);bar(X-w/2,Y,w,34,t.hp/t.max,'#ff5d5d');label(X,Y+27,Math.ceil(t.hp/t.max*100)+' %',31)}
    return;
  }
  if(dead)return;
  if(t.mob){
    const b=Math.abs(Math.sin(G.time*(t.king?5:9)+t.sp)),f=t.u<G.cu?1:-1,H=t.king?250:112;
    if(t.foe==='singe'&&!t.king)draw(thiefSprite(),x,y-b*11,1.2*f*(1+t.shake*.03),1.2*(1-t.shake*.04),Math.sin(G.time*9+t.sp)*.06);
    else{const s=bossSprite(t.foe),z=t.king?1.02:t.z;if(s){cx.save();cx.translate(x,y-b*(t.king?6:9));cx.scale(z*f*(1+t.shake*.02),z*(1-t.shake*.03));cx.drawImage(s.c,-150,-291,300,305);cx.restore()}}
    if(t.hp<t.max)t.king?bar(x-75,y-H-26,150,20,t.hp/t.max,'#ff5d5d'):bar(x-34,y-H-14,68,11,t.hp/t.max,'#ff5d5d');return}
  const pop=age<.35?1+Math.sin(age/.35*Math.PI)*.12:1,s=t.rock?rockSprite():treeSprite(i),z=t.rock?1.05:.98;
  draw(s,x,y,z*(pop+t.shake*.025),z*(pop-t.shake*.03),t.rock?0:Math.sin(G.time*1.5+t.u)*.014);
  if(t.hp<t.max)bar(x-42,y-(t.rock?146:244),84,14,t.hp/t.max,'#ff5d5d');
}
// Le renfort descend du ciel, plane doucement, puis remonte. Lui non plus ne tremble pas quand il tire
function allyXY(){
  const a=G.allyPos||{u:G.cam,v:0},i=clamp(1-G.allyAge/.8,0,1),o=clamp(1-G.ally/.7,0,1);
  return [toX(a.u),toY(a.u,a.v)-265+Math.sin(G.time*1.8)*7-i*i*900-o*o*900];
}
function drawAlly(){
  const s=allySprite(),a=G.allyPos;if(!s||!a)return;const [x,y]=allyXY(),t=G.allyT;
  if(t&&t.hp>0){const d=toX(t.u)-x;if(d*(a.f||1)<-30)a.f=-(a.f||1)}const f=a.f||1;
  cx.globalAlpha=.2;cx.fillStyle=INK;cx.beginPath();cx.ellipse(x,toY(a.u,a.v)+14,46,13,0,0,7);cx.fill();cx.globalAlpha=1;
  draw(glow('gr','#ffb35a'),x,y-60,2,undefined,0,.35);
  cx.save();cx.translate(x,y);cx.scale(f*.9,.9);cx.drawImage(s.c,(-40-100)*.74,(-130-150)*.74,290*.74,372*.74);
  for(const [rx,ry] of ROTORS){const X=(rx-100)*.74,Y=(ry-150)*.74,w=.55+.45*Math.abs(Math.sin(G.time*31+rx));cx.globalAlpha=.35;cx.fillStyle='#e8f4ff';cx.beginPath();cx.ellipse(X,Y,48,9,0,0,7);cx.fill();cx.globalAlpha=.9;cx.strokeStyle='#2a2035';cx.lineWidth=5;cx.lineCap='round';cx.beginPath();cx.moveTo(X-46*w,Y-2);cx.lineTo(X+46*w,Y+2);cx.stroke()}
  cx.restore();cx.globalAlpha=1;
}
function drawCastle(){
  const x=toX(G.cu),y=toY(G.cu,0),d=decoOn('decor');
  draw(castleSprite(),x,y+34,1);if(d)draw(decorSprite(d.id),x,y+34,1);
  if(G.shield>0){cx.save();cx.translate(x,y-70);cx.globalAlpha=.2+.05*Math.sin(G.time*2);cx.fillStyle='#8fd8ff';cx.beginPath();cx.arc(0,0,172,0,7);cx.fill();cx.globalAlpha=.8;cx.strokeStyle='#dff4ff';cx.lineWidth=6;cx.stroke();cx.restore();for(let i=0;i<G.shield;i++)star(x+(i-(G.shield-1)/2)*34,y-268,14,'#8fd8ff')}
}
function bar(x,y,w,h,f,c){cx.fillStyle=INK;rr(x-4,y-4,w+8,h+8,8);cx.fillStyle='#5a4d6b';rr(x,y,w,h,5);cx.fillStyle=c;if(f>0)rr(x,y,Math.max(5,w*f),h,5);cx.fillStyle='rgba(255,255,255,.35)';if(f>.04)rr(x+2,y+2,w*f-4,h*.3,2)}
function rr(x,y,w,h,r){cx.beginPath();cx.roundRect?cx.roundRect(x,y,w,h,r):cx.rect(x,y,w,h);cx.fill()}
function label(x,y,s,z,c='#fff'){cx.textAlign='center';cx.font=z+'px Lilita';cx.lineWidth=z*.26;cx.lineJoin='round';cx.strokeStyle=INK;cx.strokeText(s,x,y);cx.fillStyle=c;cx.fillText(s,x,y)}
function drawPanda(p,a){
  if(p.max&&p.hp<=0){const q=(G.time-p.dead)/.5;const s=pandaSprite(p.i),z=.66*(1-q*.5);if(q<1&&s){cx.save();cx.globalAlpha=1-q;cx.translate(toX(p.u),toY(p.u,p.v)-q*40);cx.scale(z*p.face,z);cx.drawImage(s.c,-144,-276,290,294);cx.restore()}return}
  const s=pandaSprite(p.i);let x=toX(a.u),y=toY(a.u,a.v);if(!s)return;
  p.wk=(p.wk||0)+((p.run?1:0)-(p.wk||0))*.12;const ph=G.time*8+p.i*1.7,hop=Math.abs(Math.sin(ph))*8*p.wk,k=p.kick,born=Math.min(1,(G.time-(p.born||0))*3);
  if(SKIN[wearOf(p.i)].t===4)draw(glow('gl','#ffd84a'),x,y-60,1.7+Math.sin(G.time*4)*.12,undefined,0,.75);
  const T0=p.tgt&&p.tgt.hp>0?targetXY(p.tgt)[0]-x:p.run?p.vu:0;if(!p.face)p.face=1;if(T0*p.face<-24)p.face=-p.face;const F=p.face;
  decoUnder(p,x,y,R.dt);const dn=danceOf(p);
  cx.save();cx.translate(x,y-hop);cx.rotate(p.stun>0?Math.sin(G.time*4)*.08:0);if(dn){cx.translate(0,-62-dn.y);cx.rotate(dn.r);cx.scale(dn.sx,1);cx.translate(0,62)}
  const f=G.frenzy>0?1.12:1;cx.scale(.66*f*born*F,.66*f*born);cx.drawImage(s.c,-144,-276,290,294);cx.restore();
  // Arme : vise en douceur, recule dans son axe
  if(p.i===4)label(x,y+34,G.guest.name,22,'#8fe8ff');const g=eqOf(p.i)&&gunSprite(eqOf(p.i)),t=p.tgt&&p.tgt.hp>0?p.tgt:null,hx=x+HOLD[0]*F,hy=y-hop+HOLD[1];
  const want=t?(([X,Y])=>clamp(Math.atan2(Y-hy,Math.max(1,(X-hx)*F)),-1.3,1))(targetXY(t)):aimOf(p);p.ang=aimOf(p)+(want-aimOf(p))*.16;
  if(g&&!dn){cx.save();cx.translate(hx-Math.cos(p.ang)*k*11*F,hy-Math.sin(p.ang)*k*11);cx.scale(F,1);cx.rotate(p.ang+.22-k*.07);cx.scale(.86*f*born,.86*f*born);cx.drawImage(g.c,-110,-98,250,176);cx.restore()}
  if(p.max){const X=x-38,Y=y-168;bar(X,Y,76,12,p.hp/p.max,p.foe?'#ff5d5d':'#5fd46a');clsBadge(X-13,Y+6,clsOf(eqOf(p.i)))}
  if(p.stun>0)for(let i=0;i<3;i++){const t=G.time*5+i*2.1;star(x+Math.cos(t)*42,y-160+Math.sin(t)*12,13,'#ffe066',t)}
}
// Pastille de famille en combat de guilde : éclair, flèche ou explosion
const CLSC=['#3fa9f5','#a35cf0','#ff7a2e'];
const CLSD=['M3 -14L-9 3H-1L-4 14L10 -4H1Z','M-12 3V-3H1V-10L13 0L1 10V3Z','M0 -14L4 -5L13 -8L8 0L14 7L5 6L2 14L-3 6L-12 9L-8 1L-14 -5L-4 -5Z'];
function clsBadge(x,y,c){cx.fillStyle=INK;cx.beginPath();cx.arc(x,y,17,0,7);cx.fill();cx.fillStyle=CLSC[c];cx.beginPath();cx.arc(x,y,14,0,7);cx.fill();cx.save();cx.translate(x,y);cx.scale(.8,.8);cx.fillStyle='#fff';cx.fill(new Path2D(CLSD[c]));cx.restore()}
function star(x,y,r,c,rot=0,n=5,inn=.45){cx.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,q=i%2?r*inn:r;cx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}cx.closePath();cx.fillStyle=c;cx.fill()}
function drawParts(dt){
  for(const p of R.parts){
    p.t+=dt;const a=p.t/p.life;if(a>=1)continue;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
    switch(p.k){
      case 'deco':drawBit(p,a);break;
      case 'dot':cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.s*(1-a),0,7);cx.fill();break;
      case 'glow':cx.globalCompositeOperation='lighter';draw(glow('g'+p.c,p.c),p.x,p.y,p.s/64*(.7+a*.5),undefined,0,(1-a)*.85);cx.globalCompositeOperation='source-over';break;
      case 'core':cx.globalAlpha=1-a;cx.fillStyle='#fff';cx.beginPath();cx.arc(p.x,p.y,p.s*(1-a*.6),0,7);cx.fill();cx.globalAlpha=1;break;
      case 'jet':cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.globalAlpha=1-a*.6;for(const [q,c] of [[1,p.c],[.58,'#fff']]){const l=p.s*q*(.7+a*.5),h=p.wd*q*(1-a*.5);cx.fillStyle=c;cx.beginPath();cx.moveTo(-6,0);cx.quadraticCurveTo(l*.25,-h*1.5,l,0);cx.quadraticCurveTo(l*.25,h*1.5,-6,0);cx.fill()}cx.restore();break;
      case 'spark':{if(p.drag){const d=Math.exp(-p.drag*dt);p.vx*=d;p.vy*=d}const l=Math.hypot(p.vx,p.vy)||1,k=Math.min(34,l*.055)/l;cx.globalAlpha=Math.min(1,(1-a)*1.8);cx.strokeStyle=p.c;cx.lineWidth=p.s*(1-a*.6);cx.lineCap='round';cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*k,p.y-p.vy*k);cx.stroke();cx.globalAlpha=1;break}
      case 'fire':{const q=p.s*(.7+Math.sqrt(a)*.75)/64*1.5;draw(glow('g'+p.c,p.c),p.x,p.y,q,undefined,0,1-a*a);cx.globalCompositeOperation='lighter';draw(glow('g'+p.c2,p.c2),p.x,p.y+q*6,q*.72*(1-a*.4),undefined,0,(1-a)*.9);draw(glow('g#ffffff','#ffffff'),p.x,p.y+q*8,q*.45*(1-a),undefined,0,1-a);cx.globalCompositeOperation='source-over';break}
      case 'slash':cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.globalAlpha=1-a*a;for(const [q,c] of [[1,p.c],[.5,'#fff']]){cx.fillStyle=c;const l=p.s*(.6+a*.5),h=9*(1-a)*q+1;cx.beginPath();cx.moveTo(-l,0);cx.quadraticCurveTo(0,-h,l,0);cx.quadraticCurveTo(0,h,-l,0);cx.fill()}cx.restore();break;
      case 'bolt':{cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.lineCap='round';cx.lineJoin='round';for(const [l,c] of [[8,p.c],[3,'#fff']]){cx.globalAlpha=(1-a)*(l>5?.6:1);cx.strokeStyle=c;cx.lineWidth=l;cx.beginPath();cx.moveTo(0,0);for(let i=1;i<6;i++)cx.lineTo(p.s*i/5,(hash(p.q+i)-.5)*34*(i<5?1:.3));cx.stroke()}cx.restore();break}
      case 'pillar':cx.globalAlpha=(1-a)*.8;for(const [q,c] of [[1,p.c],[.5,'#ffffff']]){const h=p.s*(1-a)*q,g=cx.createLinearGradient(0,p.y-420,0,p.y);g.addColorStop(0,c+'00');g.addColorStop(1,c);cx.fillStyle=g;cx.fillRect(p.x-h/2,p.y-420,h,420)}cx.globalAlpha=1;break;
      case 'chip':cx.save();cx.globalAlpha=a>.7?(1-a)/.3:1;cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle='#8a5a28';rr(-p.s-1.5,-p.s*.45-1.5,p.s*2+3,p.s*.9+3,4);cx.fillStyle=p.c;rr(-p.s,-p.s*.45,p.s*2,p.s*.9,3);cx.restore();break;
      case 'ring':cx.globalAlpha=(1-a)*.8;cx.strokeStyle=p.c;cx.lineWidth=(p.w||12)*(1-a)+1;cx.beginPath();cx.arc(p.x,p.y,p.s*(.25+.75*Math.sqrt(a)),0,7);cx.stroke();cx.globalAlpha=1;break;
      case 'puff':cx.globalAlpha=(1-a)*.6;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.s*(.5+a*.8),0,7);cx.fill();cx.globalAlpha=(1-a)*.35;cx.fillStyle='#fff';cx.beginPath();cx.arc(p.x-p.s*.2,p.y-p.s*.25,p.s*(.25+a*.4),0,7);cx.fill();cx.globalAlpha=1;break;
      case 'conf':cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.s/2,-p.s/4*Math.cos(p.t*9),p.s,p.s/2*Math.cos(p.t*9)+1);cx.restore();break;
      case 'stick':cx.save();cx.globalAlpha=a>.7?(1-a)/.3:1;cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=INK;rr(-p.s-4,-12,p.s*2+8,24,6);cx.fillStyle=p.c;rr(-p.s,-8,p.s*2,16,4);cx.restore();
    }
  }
  R.parts=R.parts.filter(p=>p.t<p.life);
}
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
  for(let i=0;i<12;i++){cx.rotate(Math.PI/6);cx.beginPath();cx.moveTo(0,0);cx.lineTo(1500,-110);cx.lineTo(1500,110);cx.fill()}cx.restore();
}
function drawBanner(dt){
  const b=R.banner;b.t+=dt;const T=1.9;if(b.t>T){R.banner=null;return}
  const i=Math.min(1,b.t*6),o=b.t>T-.25?(T-b.t)/.25:1,y=300,h=112*i*o,e=1-Math.pow(1-i,3);
  cx.save();cx.fillStyle=INK;cx.fillRect(0,y-h/2-6,660,h+12);cx.fillStyle='#4a3a66';cx.fillRect(0,y-h/2,660,h);
  cx.beginPath();cx.rect(0,y-h/2,660,h);cx.clip();cx.fillStyle='rgba(255,255,255,.07)';for(let k=-2;k<14;k++){cx.save();cx.translate(k*70+(b.t*60)%70,0);cx.transform(1,0,-.4,1,0,0);cx.fillRect(y*.4,y-70,34,140);cx.restore()}
  label(330+(1-e)*-420,y+2,b.a,b.a.length>18?42:52,b.c);label(330+(1-e)*420,y+38,b.b,24,'#fff');cx.restore();
}
