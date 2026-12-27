// Affichage : tout ce qui bouge est dessiné sur un canvas, à partir d'images préparées
const R={W:660,H:1430,k:1,dpr:1,sp:{},parts:[],texts:[],loot:[],flash:0,amb:[],banner:null,goldPos:[560,130],bossIn:0};
const cv=document.getElementById('c'),cx=cv.getContext('2d');
const toX=u=>(u-G.cam)*VX+250;
const toY=(u,v)=>R.cy-(u-G.cam)*VY+v;
const fromXY=(x,y)=>{const u=(x-250)/VX+G.cam;return {u,v:y-R.cy+(u-G.cam)*VY}};

// Une image SVG est convertie une seule fois en petit canvas
function sprite(key,vb,svgFn,scale){
  let s=R.sp[key];if(s)return s.c?s:null;
  s=R.sp[key]={vb,scale,c:null};
  const img=new Image(),q=scale*R.k*R.dpr,w=Math.ceil(vb[2]*q),h=Math.ceil(vb[3]*q);
  img.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);s.c=c};
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(wrap(vb,(a=>defsOf(a)+a)(rich(svgFn()))).replace(/width="\d+" height="\d+">/,`width="${w}" height="${h}">`));
  return null;
}
function draw(s,x,y,sx=1,sy=sx,rot=0,alpha=1){
  if(!s||alpha<=0)return;
  cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);cx.scale(sx*s.scale,sy*s.scale);cx.globalAlpha=alpha;
  cx.drawImage(s.c,s.vb[0],s.vb[1],s.vb[2],s.vb[3]);cx.restore();
}
const wi=()=>WORLDS.indexOf(G.mode==='stage'?world():G.mode==='mine'?WORLDS[2]:G.mode==='hunt'?WORLDS[1]:WORLDS[4]);
const treeSprite=i=>sprite('tree'+i,[-80,-250,160,275],()=>bambooSVG(WORLDS[i].bam,WORLDS[i].ex),1);
const pandaSprite=i=>{const sk=S.wear[i],w=S.eq[i];return sprite('p_'+sk,[-44,-52,290,294],()=>panda({...SK[sk][1],front:sk==='midas'?SK.midas[1].front:'',gun:1}),.66)};
const gunSprite=k=>sprite('w_'+k,[10,90,200,140],()=>weaponArt(k),.86);
const bossSprite=b=>sprite('b_'+b,[-30,-50,300,305],()=>BOSS[b][1],1.15);
const rockSprite=()=>sprite('rock',[-70,-100,140,122],()=>ROCK,1);
const thiefSprite=()=>sprite('thief',[-50,-100,105,115],()=>THIEF,1);
const shotSprite=k=>sprite('s_'+k,[-40,-26,80,52],()=>SHOTS[k],.95);
const lootSprite=()=>sprite('loot',[-16,-32,32,54],()=>SHOOT,.8);
const jadeSprite=()=>sprite('jade',[-30,-30,60,60],()=>ICONS.jade,.8);
const glow=(k,c)=>{if(R.sp[k])return R.sp[k];const s=document.createElement('canvas');s.width=s.height=128;const g=s.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,c);r.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=r;g.fillRect(0,0,128,128);return R.sp[k]={vb:[-64,-64,128,128],scale:1,c:s}};
function preload(){for(const i of [0,wi()])treeSprite(i);S.eq.forEach((e,i)=>{if(e){pandaSprite(i);gunSprite(e)}});lootSprite();thiefSprite();for(const k in SHOTS)shotSprite(k);bossSprite(world().boss)}

function resize(){
  const a=document.getElementById('app').getBoundingClientRect();if(!a.width)return;
  const k=a.width/660,d=Math.min(2,window.devicePixelRatio||1);
  if(Math.abs(k-R.k)>.001||d!==R.dpr)R.sp={};
  R.k=k;R.dpr=d;R.H=a.height/k;cv.width=Math.round(a.width*d);cv.height=Math.round(a.height*d);
  cv.style.width=a.width+'px';cv.style.height=a.height+'px';
  document.documentElement.style.setProperty('--k',k+'px');
  R.top=130;R.cy=R.top+(R.H-R.top-300)*.66;R.bg={};
}
// Fond d'un monde : couloir en diagonale, falaise, brume. Dessiné une fois.
function background(i){
  if(R.bg[i])return R.bg[i];
  const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;
  const g=c.getContext('2d'),w=WORLDS[i],q=R.k*R.dpr;g.scale(q,q);
  const line=o=>[[-20,R.cy+o+198*VY/VX],[680,R.cy+o-502*VY/VX]];
  const band=(a,b,f)=>{const [p,p2]=line(a),[r,r2]=line(b);g.beginPath();g.moveTo(...p);g.lineTo(...p2);g.lineTo(...r2);g.lineTo(...r);g.closePath();g.fillStyle=f;g.fill()};
  const stroke=(o,l=6)=>{const [a,b]=line(o);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=INK;g.lineWidth=l;g.stroke()};
  const sky=g.createLinearGradient(0,0,0,R.cy);sky.addColorStop(0,w.bank);sky.addColorStop(1,w.far);g.fillStyle=sky;g.fillRect(0,0,660,R.H);
  band(-240,-170,w.bank);band(-170,215,w.ground);
  const li=g.createLinearGradient(0,R.cy-180,130,R.cy+110);li.addColorStop(0,'rgba(255,255,255,.22)');li.addColorStop(.6,'rgba(255,255,255,0)');li.addColorStop(1,'rgba(42,32,53,.14)');band(-170,215,li);
  stroke(-170,5);band(215,290,w.cliff);band(290,3000,w.low);stroke(215);stroke(290,5);
  const v=g.createLinearGradient(0,R.H-420,0,R.H);v.addColorStop(0,'rgba(42,32,53,0)');v.addColorStop(1,'rgba(42,32,53,.55)');g.fillStyle=v;g.fillRect(0,R.H-420,660,420);
  return R.bg[i]=c;
}
const hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
function scenery(i){
  const w=WORLDS[i],t=treeSprite(i),n0=Math.floor((G.cam-260)/96);
  for(let n=n0+9;n>=n0;n--){const u=n*96;draw(t,toX(u),toY(u,-204-hash(n)*26),.66+hash(n+9)*.1)}
  cx.lineCap='round';cx.lineWidth=5;cx.strokeStyle=w.tuft;
  for(let n=Math.floor((G.cam-260)/44),e=n+21;n<e;n++){
    const u=n*44,v=-140+hash(n)*320,x=toX(u),y=toY(u,v),s=hash(n+3);
    if(s<.75){cx.beginPath();cx.moveTo(x-5,y);cx.quadraticCurveTo(x-6,y-12,x-11,y-17);cx.moveTo(x,y);cx.lineTo(x+1,y-22);cx.moveTo(x+5,y);cx.quadraticCurveTo(x+7,y-10,x+13,y-14);cx.stroke()}
    else{cx.fillStyle=w.tuft;cx.beginPath();cx.ellipse(x,y,17,8,0,0,7);cx.fill()}
  }
  cx.strokeStyle='rgba(42,32,53,.35)';cx.lineWidth=4;
  for(let n=Math.floor((G.cam-260)/70),e=n+14;n<e;n++){const u=n*70,x=toX(u),y=toY(u,222),h=hash(n);cx.beginPath();cx.moveTo(x,y+4);cx.lineTo(x+6*h,y+24);cx.lineTo(x-8+h*10,y+52);if(i===4)cx.strokeStyle='#ff8a2a';cx.stroke()}
}
// Feuilles, lucioles, neige, pollen ou braises selon le monde
const AMB=[['#8fcf5a',.5,26],['#ffe08a',-.25,12],['#ffffff',.9,14],['#ffe9b0',.2,9],['#ff9a3a',-.9,10]];
function ambient(i,dt){
  const [c,vy,sz]=AMB[i];
  while(R.amb.length<16)R.amb.push({x:Math.random()*700,y:Math.random()*R.H,p:Math.random()*6,s:rand(.5,1)});
  cx.fillStyle=c;
  for(const a of R.amb){a.p+=dt*2;a.y+=vy*90*dt*a.s;a.x+=(Math.sin(a.p)*22-34-(G.walk?70:0))*dt;if(a.x<-20)a.x=680;if(a.y>R.H)a.y=0;if(a.y<0)a.y=R.H;
    cx.save();cx.globalAlpha=.75;cx.translate(a.x,a.y);if(i===0){cx.rotate(a.p);cx.beginPath();cx.ellipse(0,0,sz*.45*a.s,sz*.18*a.s,0,0,7)}else{cx.beginPath();cx.arc(0,0,sz*.35*a.s,0,7)}cx.fill();cx.restore()}
}

const part=o=>{if(R.parts.length<(S.opt.fx?210:70))R.parts.push({t:0,vx:0,vy:0,g:0,r:0,vr:0,s:10,life:.5,...o})};
const text=(x,y,s,c,z=30)=>{if(R.texts.length>22)R.texts.shift();R.texts.push({x:x+rand(-20,20),y:y+rand(-10,10),s:tr(s),c,z,t:0})};
function burst(x,y,n,cols,sp=260,o={}){for(let i=0;i<n;i++){const a=Math.random()*6.3,v=rand(.3,1)*sp;part({k:'dot',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,g:500,c:pick(cols),s:rand(4,9),life:rand(.3,.7),...o})}}
// L'arme est tenue à hauteur du ventre, pivote vers la cible et recule au tir. Le panda, lui, ne bouge pas.
const HOLD=[6,-38],aimOf=p=>p.ang===undefined?-.2:p.ang;
const targetXY=t=>[toX(t.u),toY(t.u,t.v)-(t.boss?120:t.rock||t.mob?42:75)];
const muzzle=i=>{const p=G.pandas.find(p=>p.i===i);if(!p)return [0,0];const a=pandaAt(p),r=aimOf(p);return [toX(a.u)+HOLD[0]+Math.cos(r)*82,toY(a.u,a.v)+HOLD[1]+Math.sin(r)*82]};
const CONF=['#ff6b5a','#ffe066','#5cc8ff','#7be08a','#d99bff'];
const puff=(x,y,s,c,l=.5,vx=0)=>part({k:'puff',x:x+rand(-12,12),y:y+rand(-12,12),vx:vx+rand(-50,50),vy:rand(-90,-20),s:s*rand(.7,1.2),c,life:l*rand(.8,1.2)});
// Impact d'un tir. Plus la matière est haute, plus ça explose : étincelle, puis souffle, fumée, éclair et onde de choc
function blast(x,y,r,w){
  const big=w==='patate'||w==='fusee'||w==='dragon',R0=RAR[r],p=(big?1:.45)+r*.13;
  part({k:'star',x:x+rand(-14,14),y:y+rand(-16,16),s:rand(24,34)*(1+r*.09),life:.12,r:Math.random()*3});
  if(big||r>2)part({k:'ring',x,y,s:95*p,c:r>3?R0[3]:'#ffd23f',life:.28});
  if(big&&r<4){burst(x,y,w==='patate'?7:9,w==='patate'?['#d9a45b','#f5d09a','#fff3d6']:CONF,340);puff(x,y,30,'#fff',.4)}
  if(r>=4){for(let i=0;i<2+(r>7);i++)puff(x+rand(-30,30)*p,y+rand(-24,24)*p,26*p+10,i%2?R0[2]:'#ffffff',.55);burst(x,y,5,[R0[2],R0[3],'#fff'],300+r*30)}
  if(r>=6)part({k:'nova',x,y,s:70*p,c:R0[2],life:.2});
  if(r>=9)part({k:'rays',x,y,s:150*p,c:R0[3],life:.22,r:Math.random()*3});
  if(big||r>5)sfx('boom',r)
}
// Traduit les événements de la simulation en effets, sons et messages
function onEvent(e){
  const x=e.u===undefined?0:toX(e.u),y=e.u===undefined?0:toY(e.u,e.v);
  switch(e.t){
    case 'fire':{const [a,b]=muzzle(e.p),z=1+e.r*.16;part({k:'flash',x:a,y:b,s:rand(20,30)*z,life:.09,r:Math.random(),c:e.r>3?RAR[e.r][2]:0});if(e.r>5)for(let i=0;i<2;i++)puff(a-20,b,16+e.r*1.6,'#fff',.35,-160);sfx('shot',e.w);break}
    case 'burn':{const Y=y-(e.big?120:70);part({k:'star',x:x+rand(-16,16),y:Y+rand(-16,16),s:24+e.r*3,life:.12,r:Math.random()*3});if(e.r>4)blast(x,Y,e.r-3,'jaderay');sfx('beam');break}
    case 'hit':{const h=e.boss?rand(80,190):rand(60,130);text(x,y-h,(e.crit?'CRIT ':'')+fmt(e.d),e.crit?'#ff6b5a':'#fff',e.crit?40:28);if(Math.random()<.5)burst(x,y-h*.7,2,WORLDS[wi()].bam.slice(0,2),200);break}
    case 'impact':blast(x,y-60,e.r||0,e.w);break;
    case 'cut':{const c=WORLDS[wi()].bam;for(let i=0;i<5;i++)part({k:'stick',x:x+rand(-30,30),y:y-rand(20,170),vx:rand(-120,220),vy:rand(-420,-120),g:1100,vr:rand(-9,9),r:Math.random()*3,s:rand(16,26),c:c[i%2?0:2],life:.8});part({k:'ring',x,y,s:70,c:'#fff',life:.22});sfx('cut');break}
    case 'rock':burst(x,y-40,12,['#8b8fa6','#3fd68f','#b9ffdc'],360);for(let i=0;i<3;i++)loot(x,y-30,'jade');text(x,y-100,'+3','#5ff0a8',38);sfx('cut');sfx('jade');break;
    case 'loot':for(let i=0;i<e.n;i++)loot(x,y-rand(10,120),'gold');text(x,y-30,'+'+fmt(e.g),'#ffe066',e.n>5?46:30);break;
    case 'jade':for(let i=0;i<e.n;i++)loot(x,y-30,'jade');break;
    case 'tap':{const X=toX(e.u),Y=toY(e.u,e.v);part({k:'ring',x:X,y:Y,s:46,c:'#fff',life:.25});break}
    case 'parry':burst(x,y,14,['#8a5836','#fff3d6'],380);text(x,y-20,'PAF !','#ffe066',44);sfx('parry');break;
    case 'dodge':burst(x,y+40,8,['#8a5836','#fff3d6'],240);text(x,y-20,'Esquivé !','#7be08a',38);sfx('parry');break;
    case 'stun':{const [a,b]=muzzle(e.p);burst(a-50,b,10,['#8a5836','#fff3d6']);text(a-40,b-60,'Aïe !','#ffb0a0',34);sfx('stun');break}
    case 'boss':R.bossIn=1;banner(G.mode==='raid'?'Raid : dragon ancien':BOSS[world().boss][0],'Éclate ses noix de coco !','#ff6b5a');sfx('boss');break;
    case 'bossdead':R.flash=.4;for(let i=0;i<3;i++)part({k:'ring',x,y:y-120,s:140+i*90,c:['#fff','#ffe066','#ff8a2a'][i],life:.4+i*.15});burst(x,y-120,46,CONF,760,{life:1.3,s:9});sfx('win');break;
    case 'clear':if(!e.boss){for(let i=0;i<26;i++)part({k:'conf',x:rand(60,600),y:rand(-60,120),vx:rand(-60,60),vy:rand(180,420),g:200,vr:rand(-8,8),c:pick(CONF),s:rand(8,14),life:1.3});sfx('clear')}break;
    case 'fail':banner('Trop costaud !','Renforce tes pandas, puis retente le boss','#ff8f80');sfx('fail');break;
    case 'world':banner(world().n,'Nouveau monde !','#ffe066');break;
    case 'recruit':banner('Nouveau panda !','Une arme de plus = un panda de plus','#7be08a');sfx('win');break;
    case 'frenzy':R.flash=.5;banner('FRINGALE !','Tir ×3 pendant 8 secondes','#ffe066');sfx('frenzy');break;
    case 'wave':banner('Vague '+e.n,'Ne laisse passer aucun voleur !','#ffb36b');break;
    case 'thiefIn':sfx('thief');break;
    case 'thief':burst(x,y-30,20,['#ffd84a','#ffe9a0'],480);if(!e.mob)text(x,y-90,'Butin repris !','#ffe066',38);sfx(e.mob?'cut':'jade');break;
  }
}
const banner=(a,b,c)=>{R.banner={a:tr(a),b:tr(b),c,t:0}};
function loot(x,y,k){if(R.loot.length<90)R.loot.push({k,x,y,vx:rand(-190,190),vy:rand(-460,-160),fl:y+rand(20,90),r:Math.random()*6,t:-rand(0,.35),s:rand(.75,1.1)})}

function render(dt){
  const q=R.k*R.dpr,i=wi();
  // L'écran ne tremble et ne zoome jamais : cela donne la nausée (demande d'Alan)
  R.flash=Math.max(0,R.flash-dt*1.8);G.wk=(G.wk||0)+((G.walk?1:0)-(G.wk||0))*Math.min(1,dt*7);
  cx.setTransform(1,0,0,1,0,0);cx.drawImage(background(i),0,0);
  cx.setTransform(q,0,0,q,0,0);
  scenery(i);
  const L=[];
  for(const t of G.trees)L.push([toY(t.u,t.v),()=>drawTree(t,i)]);
  for(const p of G.pandas){const a=pandaAt(p);L.push([toY(a.u,a.v),()=>drawPanda(p,a)])}
  S.petEq.forEach((r,i)=>{if(r===null)return;const [du,dv]=[[-118,58],[-66,128],[18,122]][i],ld=G.pandas[Math.min(i,G.pandas.length-1)]||{},u=G.cam+du+(ld.ox||0)*.9,v=dv+(ld.oy||0)*.8,s=sprite('pet'+r,[-82,-108,164,122],()=>petSVG(r),.62),b=Math.abs(Math.sin(G.time*8+i*2))*G.wk*9;L.push([toY(u,v),()=>draw(s,toX(u),toY(u,v)-b,1,1,0)])});
  if(G.thief){const m=G.thief;L.push([toY(m.u,m.v),()=>{const b=Math.abs(Math.sin(G.time*13));draw(thiefSprite(),toX(m.u),toY(m.u,m.v)-b*13,-1-m.hurt*.15,1-m.hurt*.15,Math.sin(G.time*13)*.09)}])}
  L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
  drawBeams();
  for(const s of G.shots){if(!s.m){const m=muzzle(s.p);s.m=[m[0]-toX(s.a.u),m[1]-toY(s.a.u,s.a.v)]}const x0=toX(s.a.u)+s.m[0],y0=toY(s.a.u,s.a.v)+s.m[1],[x1,y1]=targetXY(s.t),e=Math.min(1,s.q),x=x0+(x1-x0)*e,y=y0+(y1-y0)*e-Math.sin(e*Math.PI)*s.bend;if(e>0)drawShot(s,x,y,Math.atan2(y1-y0-Math.cos(e*Math.PI)*s.bend*3,x1-x0))}
  for(const c of G.throws){const x=toX(c.u),y=toY(c.u,c.v),z=1+.12*Math.sin(G.time*16);cx.strokeStyle='#fff';cx.lineWidth=5;cx.beginPath();cx.arc(x,y,40*z,0,7);cx.stroke();draw(shotSprite('coco'),x,y,1.5,1.5,G.time*8)}
  drawParts(dt);drawLoot(dt);
  const au=G.steer?G.cam+G.steer.u:G.aim&&G.aim.u,av=G.steer?G.steer.v:G.aim&&G.aim.v;
  if(G.steer||G.aimT>0&&G.aim){const x=toX(au),y=toY(au,av);cx.globalAlpha=G.steer?1:clamp(G.aimT,0,1);cx.strokeStyle=G.steer?'#ffe066':'#fff';cx.lineWidth=5;cx.beginPath();cx.arc(x,y,22,0,7);for(let a=0;a<4;a++){const c=Math.cos(a*1.571+G.time),s=Math.sin(a*1.571+G.time);cx.moveTo(x+c*15,y+s*15);cx.lineTo(x+c*31,y+s*31)}cx.stroke();cx.globalAlpha=1}
  cx.textAlign='center';cx.lineJoin='round';
  for(const t of R.texts){t.t+=dt;const a=t.t/.75;if(a>=1)continue;const z=t.z*(a<.12?.6+a*4:1.08-a*.12);cx.globalAlpha=a>.65?(1-a)/.35:1;cx.font=`${z}px Lilita`;cx.lineWidth=z*.24;cx.strokeStyle=INK;cx.strokeText(t.s,t.x,t.y-a*62);cx.fillStyle=t.c;cx.fillText(t.s,t.x,t.y-a*62)}
  cx.globalAlpha=1;R.texts=R.texts.filter(t=>t.t<.75);
  ambient(i,dt);
  if(G.frenzy>0)drawFrenzy();
  cx.setTransform(q,0,0,q,0,0);
  if(R.flash>0){cx.fillStyle=`rgba(255,250,220,${R.flash})`;cx.fillRect(0,0,660,R.H)}
  if(R.banner)drawBanner(dt);
}
// Projectile : reconnaissable au début, puis en feu, puis simple boule d'énergie
function drawShot(s,x,y,a){
  const r=s.r,c=RAR[r],z=(s.crit?1.35:1)*(s.w==='riz'?.75:1),len=(r-2)*17*z,wd=(9+r*1.7)*z;
  if(r>=3){
    cx.save();cx.translate(x,y);cx.rotate(a);cx.globalCompositeOperation='lighter';
    draw(glow('g'+r,c[2]),0,0,.32*z+r*.05,undefined,0,.85);cx.globalCompositeOperation='source-over';
    cx.globalAlpha=.85;cx.fillStyle=c[2];cx.beginPath();cx.moveTo(8,-wd);cx.quadraticCurveTo(-len*.5,-wd*.9,-len-Math.random()*22,0);cx.quadraticCurveTo(-len*.5,wd*.9,8,wd);cx.arc(8,0,wd,Math.PI/2,-Math.PI/2,true);cx.fill();
    cx.globalAlpha=1;cx.fillStyle=r>=7?'#fff':c[3];cx.beginPath();cx.moveTo(8,-wd*.55);cx.lineTo(-len*.6,0);cx.lineTo(8,wd*.55);cx.arc(8,0,wd*.55,Math.PI/2,-Math.PI/2,true);cx.fill();cx.restore();
    if(r>=5&&Math.random()<.3)puff(x,y,10+r*1.6,Math.random()<.5?c[2]:'#fff',.35);
  }
  if(r<7)draw(shotSprite(s.w),x,y,z,z,s.w==='patate'?G.time*14:a,r<5?1:.55);
}
function drawBeams(){
  for(const p of G.pandas){
    const b=p.beam;if(!b||b.till<G.time||p.stun>0)continue;
    const [x0,y0]=muzzle(p.i),t=b.t,x1=toX(t.u),y1=toY(t.u,t.v)-(t.boss?120:t.rock||t.mob?42:75),n=Math.hypot(x1-x0,y1-y0)||1,go=G.mode==='mine'?n:Math.max(n,560),x2=x0+(x1-x0)/n*go,y2=y0+(y1-y0)/n*go;
    const c=b.r?RAR[b.r]:[0,0,'#2fb87a','#a4ffd3'],w=(12+b.r*3.4)*(1+Math.sin(G.time*50)*.14);
    cx.lineCap='round';for(const [col,z,al] of [[c[2],2.1,.35],[c[2],1.15,1],[c[3],.7,1],['#fff',.3,1]]){cx.globalAlpha=al;cx.strokeStyle=col;cx.lineWidth=w*z;cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x2,y2);cx.stroke()}
    if(b.r>=6){cx.globalAlpha=.9;cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();for(let i=0;i<=16;i++){const q=i/16,o=Math.sin(i*1.7+G.time*40)*w*.95;cx.lineTo(x0+(x2-x0)*q-(y1-y0)/n*o,y0+(y2-y0)*q+(x1-x0)/n*o)}cx.stroke()}
    cx.globalAlpha=1;draw(glow('bm'+b.r,c[3]),x0,y0,.5+b.r*.05);
  }
}
function drawTree(t,i){
  const x=toX(t.u),y=toY(t.u,t.v);if(x>800||x<-120)return;
  const age=G.time-t.born,sh=0,dead=t.hp<=0?(G.time-t.dead)/.5:0;
  if(t.boss){
    const s=bossSprite(t.boss),b=Math.sin(G.time*3.2),inn=Math.min(1,age*2.2),z=1-dead;
    if(s){cx.save();cx.translate(x+sh,y);cx.rotate(Math.sin(G.time*1.7)*.03+dead*.9);cx.scale(1.3*z*(1-b*.02+t.shake*.03),1.3*z*(1+b*.025-t.shake*.05)*inn);cx.drawImage(s.c,-150,-291,300,305);cx.restore()}
    if(!dead){const w=250,X=Math.min(x,515),Y=Math.max(272,y-405);bar(X-w/2,Y,w,26,t.hp/t.max,'#ff5d5d');label(X,Y+21,Math.ceil(t.hp/t.max*100)+' %',22)}
    return;
  }
  if(dead)return;
  if(t.mob){const b=Math.abs(Math.sin(G.time*12+t.sp));draw(thiefSprite(),x+sh,y-b*12,-1.25,1.25,Math.sin(G.time*12+t.sp)*.08);if(t.hp<t.max)bar(x-36,y-142,72,12,t.hp/t.max,'#ff5d5d');return}
  const pop=age<.35?1+Math.sin(age/.35*Math.PI)*.12:1,s=t.rock?rockSprite():treeSprite(i),z=t.rock?1:.98;
  draw(s,x,y,z*(pop+t.shake*.025),z*(pop-t.shake*.03),sh*.006+(t.rock?0:Math.sin(G.time*1.5+t.u)*.014));
  if(t.hp<t.max)bar(x-42,y-(t.rock?112:244),84,14,t.hp/t.max,t.rock?'#5ff0a8':'#ff5d5d');
}
function bar(x,y,w,h,f,c){cx.fillStyle=INK;rr(x-4,y-4,w+8,h+8,8);cx.fillStyle='#5a4d6b';rr(x,y,w,h,5);cx.fillStyle=c;if(f>0)rr(x,y,Math.max(5,w*f),h,5);cx.fillStyle='rgba(255,255,255,.35)';if(f>.04)rr(x+2,y+2,w*f-4,h*.3,2)}
function rr(x,y,w,h,r){cx.beginPath();cx.roundRect?cx.roundRect(x,y,w,h,r):cx.rect(x,y,w,h);cx.fill()}
function label(x,y,s,z,c='#fff'){cx.textAlign='center';cx.font=z+'px Lilita';cx.lineWidth=z*.26;cx.lineJoin='round';cx.strokeStyle=INK;cx.strokeText(s,x,y);cx.fillStyle=c;cx.fillText(s,x,y)}
function drawPanda(p,a){
  const s=pandaSprite(p.i);let x=toX(a.u),y=toY(a.u,a.v);if(!s)return;
  p.wk=(p.wk||0)+((G.walk||p.run?1:0)-(p.wk||0))*.12;const ph=G.time*8+p.i*1.7,hop=Math.abs(Math.sin(ph))*8*p.wk,k=p.kick,born=Math.min(1,(G.time-(p.born||0))*3);
  if(SKIN[S.wear[p.i]].t===4)draw(glow('gl','#ffd84a'),x,y-60,1.7+Math.sin(G.time*4)*.12,undefined,0,.75);
  cx.save();cx.translate(x,y-hop);cx.rotate(p.stun>0?Math.sin(G.time*4)*.08:0);
  const f=G.frenzy>0?1.12:1;cx.scale(.66*f*born,.66*f*born);cx.drawImage(s.c,-144,-276,290,294);cx.restore();
  // Arme : vise en douceur, recule dans son axe
  const g=S.eq[p.i]&&gunSprite(S.eq[p.i]),t=p.tgt&&p.tgt.hp>0?p.tgt:null,hx=x+HOLD[0],hy=y-hop+HOLD[1];
  const want=t?(([X,Y])=>clamp(Math.atan2(Y-hy,X-hx),-1.15,.7))(targetXY(t)):aimOf(p);p.ang=aimOf(p)+(want-aimOf(p))*.16;
  if(g){cx.save();cx.translate(hx-Math.cos(p.ang)*k*11,hy-Math.sin(p.ang)*k*11);cx.rotate(p.ang+.22-k*.07);cx.scale(.86*f*born,.86*f*born);cx.drawImage(g.c,-94,-78,200,140);cx.restore()}
  if(p.stun>0)for(let i=0;i<3;i++){const t=G.time*5+i*2.1;star(x+Math.cos(t)*42,y-160+Math.sin(t)*12,13,'#ffe066',t)}
}
function star(x,y,r,c,rot=0,n=5,inn=.45){cx.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,q=i%2?r*inn:r;cx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}cx.closePath();cx.fillStyle=c;cx.fill();cx.strokeStyle=INK;cx.lineWidth=Math.min(4,r*.2);cx.stroke()}
function drawParts(dt){
  for(const p of R.parts){
    p.t+=dt;const a=p.t/p.life;if(a>=1)continue;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
    switch(p.k){
      case 'dot':cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.s*(1-a),0,7);cx.fill();break;
      case 'flash':star(p.x,p.y,p.s,p.c||'#ffb52e',p.r,7,.5);star(p.x,p.y,p.s*.5,'#fff6c9',p.r,7,.5);break;
      case 'star':star(p.x,p.y,p.s*(1-a*.4),'#fff',p.r,6,.4);break;
      case 'ring':cx.globalAlpha=1-a;cx.strokeStyle=p.c;cx.lineWidth=12*(1-a)+1;cx.beginPath();cx.arc(p.x,p.y,p.s*(.25+.75*Math.sqrt(a)),0,7);cx.stroke();cx.globalAlpha=1;break;
      case 'puff':cx.globalAlpha=(1-a)*.6;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.s*(.5+a*.8),0,7);cx.fill();cx.globalAlpha=(1-a)*.35;cx.fillStyle='#fff';cx.beginPath();cx.arc(p.x-p.s*.2,p.y-p.s*.25,p.s*(.25+a*.4),0,7);cx.fill();cx.globalAlpha=1;break;
      case 'nova':cx.globalAlpha=(1-a)*.75;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.s*(.5+a*.6),0,7);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(p.x,p.y,p.s*.62*(1-a*.5),0,7);cx.fill();cx.globalAlpha=1;break;
      case 'rays':cx.save();cx.globalAlpha=(1-a)*.8;cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;for(let i=0;i<7;i++){cx.rotate(.9);cx.beginPath();cx.moveTo(0,-9);cx.lineTo(p.s*(.5+a*.6),0);cx.lineTo(0,9);cx.fill()}cx.restore();break;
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
    else{const a=(l.t-T)/.42,e=a*a,g=l.k==='jade'?R.jadePos||R.goldPos:R.goldPos;l.x=l.x0+(g[0]-l.x0)*e;l.y=l.y0+(g[1]-l.y0)*e-Math.sin(a*3.14)*50;if(a>=1){l.done=1;bump(l.k);sfx(l.k==='jade'?'jade':'coin')}}
    draw(l.k==='jade'?jadeSprite():lootSprite(),l.x,l.y,l.s,l.s,l.r);
  }
  R.loot=R.loot.filter(l=>!l.done);
}
function drawFrenzy(){
  const t=G.time;cx.save();cx.globalAlpha=.16;cx.fillStyle='#ffe066';cx.translate(330,R.cy-120);cx.rotate(t*.6);
  for(let i=0;i<12;i++){cx.rotate(Math.PI/6);cx.beginPath();cx.moveTo(0,0);cx.lineTo(1500,-110);cx.lineTo(1500,110);cx.fill()}cx.restore();
}
function drawBanner(dt){
  const b=R.banner;b.t+=dt;const T=1.9;if(b.t>T){R.banner=null;return}
  const i=Math.min(1,b.t*6),o=b.t>T-.25?(T-b.t)/.25:1,y=300,h=112*i*o,e=1-Math.pow(1-i,3);
  cx.save();cx.fillStyle=INK;cx.fillRect(0,y-h/2-6,660,h+12);cx.fillStyle='#4a3a66';cx.fillRect(0,y-h/2,660,h);
  cx.beginPath();cx.rect(0,y-h/2,660,h);cx.clip();cx.fillStyle='rgba(255,255,255,.07)';for(let k=-2;k<14;k++){cx.save();cx.translate(k*70+(b.t*60)%70,0);cx.transform(1,0,-.4,1,0,0);cx.fillRect(y*.4,y-70,34,140);cx.restore()}
  label(330+(1-e)*-420,y+2,b.a,b.a.length>18?42:52,b.c);label(330+(1-e)*420,y+38,b.b,24,'#fff');cx.restore();
}
