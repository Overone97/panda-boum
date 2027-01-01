// Pâte à modeler : les images sculptées, les tirs et les explosions animées image par image.
// PATE (01-carte.js) donne la boîte de chaque image en unités du jeu ; l'origine est le pied, la main ou le centre de l'objet.
// Charge une image une seule fois, à la taille exacte de l'écran. Rend null tant qu'elle n'est pas prête
const FILE=[];
function file(f){FILE.push(f);if(FILE.length>1)return;const va=()=>{const t0=performance.now();do{const f=FILE[0];try{f()}finally{FILE.shift()}}while(FILE.length&&performance.now()-t0<4);if(FILE.length)setTimeout(va,document.querySelector('#boot')||document.hidden?0:16)};va()}
function pate(k){
  if(MUI){const b=PATE[k];return b?imgUI(pateUrl(k),b):null}let s=R.sp[k];if(s){s.at=G.time;return s.c?s:null}k=cousin(k);s=R.sp[k];if(s){s.at=G.time;return s.c?s:null}const b=PATE[k];if(!b)return null;
  s=R.sp[k]={vb:b,scale:1,c:null,at:G.time};if(b[2]>400||b[5]===12)menage();const img=new Image();img.decoding='async';
  // Le décodage se fait à l'écart, puis une seule grande image par affichage entre dans la puce graphique : pas d'à-coup en plein jeu
  img.onload=()=>(img.decode?img.decode().catch(()=>{}):Promise.resolve()).then(()=>file(()=>{if(R.sp[k]!==s)return;const q=R.k*R.dpr*Z*(b[2]>400?1:1.12),p=b[5]?4:1,w=p*Math.max(1,Math.min(Math.round(img.naturalWidth/p),Math.ceil(b[2]*q))),h=p===4?b[5]/4*Math.max(1,Math.round(w/4*b[3]/b[2])):Math.max(1,Math.round(w*img.naturalHeight/img.naturalWidth)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,h);s.c=garde(c)}));
  // Une image qui n'arrive pas (réseau coupé) est redemandée un peu plus tard
  img.onerror=()=>{s.ko=1;setTimeout(()=>{if(R.sp[k]===s)delete R.sp[k]},4000)};img.src=pateUrl(k);return null;
}
// Une planche de mouvement (4 colonnes, 8 ou 12 images, même cadre) : on n'en pose qu'une case
function drawCase(s,n,x,y,sx,sy,rot){
  const c=s.c,w=c.width/4,h=c.height/(s.vb[5]/4);cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);cx.scale(sx,sy);cx.drawImage(c,n%4*w,(n>>2)*h,w,h,s.vb[0],s.vb[1],s.vb[2],s.vb[3]);cx.restore();
}
// Les grandes images (terrains, boss, arènes) pèsent lourd : on garde les huit dernières utilisées
function menage(){
  const l=Object.keys(R.sp).filter(k=>R.sp[k].c&&(R.sp[k].vb[2]>400||R.sp[k].vb[5]===12)).sort((a,b)=>(R.sp[b].at||0)-(R.sp[a].at||0));
  for(const k of l.slice(7)){const s=R.sp[k];if(G.time-(s.at||0)<2)continue;delete R.sp[k];for(const c of [s.c,s.penche&&s.penche.c])if(c){if(cx.oublie)cx.oublie(c);else c.width=c.height=0}}
}
// Un combat commence quand ses images sont là, une seconde et demie au plus : le chrono ne tourne pas dans le vide
function pret(L,f){
  const ok=()=>L.every(k=>{const s=pate(k);return s||!PATE[k]&&!PATE[cousin(k)]||R.sp[k]&&R.sp[k].ko});if(ok()){f();return}
  if(pret.on)return;pret.on=true;const t0=performance.now(),go=()=>{if(ok()||performance.now()-t0>1500){pret.on=false;f()}else setTimeout(go,30)};setTimeout(go,30);
}
// Les images des combats sont rangées à l'avance dans l'appareil, une par une, quand rien ne presse
async function provision(){
  if(location.protocol==='file:'||navigator.connection&&navigator.connection.saveData)return;
  const L=[...WORLDS.flatMap((w,i)=>S.max>=i*5?['b_'+w.boss,...(evOpen(i)?['b_'+w.boss+'_n','b_'+w.boss+'_n_p']:[]),'b_'+w.boss+'_p','sol'+LANDS.indexOf(w),'rond'+LANDS.indexOf(w)]:[]),...[0,1,2,3,4,5].map(n=>'dg_'+n),...(S.max>=9?[0,1,2,3,4,5].filter(n=>n<=dragonForm(S.raid)).flatMap(n=>['dg_'+n+'_p','dg_'+n+'a_p',...ATKPICS(n)]):[]),'etabli','castle','b_gyin','b_gyang',...foePics()];
  for(const k of new Set(L)){if(!PATE[k]||R.sp[k])continue;while(document.hidden)await new Promise(r=>setTimeout(r,3000));try{await (await fetch(pateUrl(k))).arrayBuffer()}catch(e){return}await new Promise(r=>setTimeout(r,250))}
}
// La planche animée d'un personnage si elle existe, sinon son image fixe
const anim=k=>PATE[k+'_p']?k+'_p':k;
// En aventure, le boss du monde et le terrain suivant sont prêts avant d'arriver
function avance(){
  if(G.mode==='hunt'&&G.wave%10>6)pate(anim('b_'+CHEFS[(Math.ceil(G.wave/10)-1)%CHEFS.length]));if(G.mode==='pagode'&&G.lvl%10>6)pate(anim((G.lvl+9)%20<10?'b_gyang':'b_gyin'));if(G.mode!=='stage')return;
  const b='b_'+world().boss+(nightLap()?'_n':'');pate(S.s%5>1&&!S.farm?anim(b):b);if(!S.farm&&S.s%5>2)pate('sol'+LANDS.indexOf(world(S.s+5)))}
const BROWN='#3a2418';
// Un dessin fait une fois pour toutes, puis posé comme une image. L'origine est au centre
const once=(k,w,h,f)=>R.sp[k]||(R.sp[k]=(()=>{const c=document.createElement('canvas'),q=1.3;c.width=Math.ceil(w*q);c.height=Math.ceil(h*q);const g=c.getContext('2d');g.scale(q,q);g.translate(w/2,h/2);f(g);return {vb:[-w/2,-h/2,w,h],scale:1,c}})());
// Cercle de fil cousu
const cousu=c=>once('fi'+c,232,232,g=>{g.lineCap='round';g.setLineDash([14,16.8]);for(const [k,w,d] of [[mix(c,BROWN,.45),8,2],[c,5,0]]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.arc(0,d,106,0,7);g.stroke()}});
// Textes du combat : chaque lettre est peinte une fois par couleur. Changer la taille d'une police à chaque image coûte très cher sur iPhone
const LET={},LPX=60;
function lettre(ch,c){
  const k=c+ch;let l=LET[k];if(l)return l;const s=document.createElement('canvas'),g=s.getContext('2d');g.font=LPX+'px Lilita';const w=g.measureText(ch).width,m=12;s.width=Math.ceil(w)+m*2;s.height=(LPX+m*2)*2;
  g.font=LPX+'px Lilita';g.lineJoin='round';g.lineWidth=LPX*.25;g.strokeStyle=BROWN;g.fillStyle=c;const y=m+LPX*.8;g.strokeText(ch,m,y);g.fillText(ch,m,y+LPX+m*2);return LET[k]={c:s,w,m,h:LPX+m*2};
}
function ecrit(t,x,y,z,c){
  const L=[...String(t)].map(ch=>lettre(ch,c)),q=z/LPX;let w=0;for(const l of L)w+=l.w;
  for(let n=0;n<2;n++){let X=x-w*q/2;for(const l of L){cx.drawImage(l.c,0,n*l.h,l.c.width,l.h,X-l.m*q,y-(l.m+LPX*.8)*q,l.c.width*q,l.h*q);X+=l.w*q}}
}
// Boulette de pâte : dessinée une fois par couleur, puis posée partout (miettes, traînées, perles)
const bead=c=>{const k='bd'+c;if(R.sp[k])return R.sp[k];const s=document.createElement('canvas');s.width=s.height=48;const g=s.getContext('2d');
  g.fillStyle=mix(c,BROWN,.34);g.beginPath();g.arc(24,24,22,0,7);g.fill();g.save();g.clip();g.fillStyle=c;g.beginPath();g.arc(21.5,21,20.5,0,7);g.fill();g.fillStyle=lite(c,.24);g.beginPath();g.arc(18,16.5,11,0,7);g.fill();
  g.strokeStyle=mix(c,BROWN,.16);g.lineWidth=1.6;for(let i=0;i<5;i++){g.beginPath();g.arc(8,40,10+i*7,-1.2,.1);g.stroke()}g.restore();return R.sp[k]={vb:[-24,-24,48,48],scale:1,c:s}};
const drawBead=(x,y,r,c,sq=1,rot=0)=>draw(bead(c),x,y,r/22,r/22*sq,rot);
// Le mouvement saccadé de l'animation en pâte : les rotations changent 14 fois par seconde
const saute=(t,n=14)=>Math.floor(t*n)/n;
// ── Familles de tirs ── couleurs de pâte, objets d'atelier mêlés à la pâte, version du projectile selon le palier
const CLAYC={sarbacane:['#7fb84a','#c8df8a','#fff6d8'],riz:['#f3ead6','#fffaf0','#ffd9a8'],baguettes:['#d94f43','#f2a07a','#fff0d2'],patate:['#e0702e','#f2b53a','#fff0c0'],jaderay:['#2f9a86','#6fd0b0','#e6fff4'],fusee:['#e2487f','#ffd257','#4fa5d8'],dragon:['#c8322a','#f0762e','#ffd84a'],yin:['#5a45b0','#a98cf0','#f3ecff'],yang:['#f0a02e','#ffd257','#fffbe6'],coco:['#7d5234','#9a6a42','#fff0d2']};
const shotKey=(w,r)=>'s_'+w+'_'+(w==='sarbacane'?+(r>1):w==='riz'?+(r>3):w==='baguettes'||w==='patate'?Math.floor(r/4):w==='fusee'?(r>7?2:1):w==='dragon'?2:0);
const BIG={patate:1,fusee:1.12,dragon:1.05,yang:1};
const BTN=['o_boutonr','o_boutonb','o_boutono','o_boutonv'];
// Petits objets qui sautent d'une explosion : ils retombent, rebondissent une fois, puis s'écrasent
const jet=(k,x,y,n,sp,s=1,o={})=>{for(let i=0;i<n;i++){const a=Math.random()*6.3,v=sp*rand(.45,1);part({k:'obj',im:Array.isArray(k)?pick(k):k,x,y,vx:Math.cos(a)*v,vy:-Math.abs(Math.sin(a))*v-sp*.35,g:1150,r:rand(0,6),vr:rand(-9,9),fl:y+rand(50,100),s:s*rand(.8,1.15),life:rand(.6,.85),...o})}};
const miettes=(x,y,n,c,sp,s=1,o={})=>{for(let i=0;i<n;i++){const a=Math.random()*6.3,v=sp*rand(.4,1);part({k:'dot',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,g:1050,c:pick(c),s:s*rand(4,8.5),fl:y+rand(45,95),life:rand(.35,.65),...o})}};
const eclat=(w,x,y,s,o={})=>part({k:'eclat',w,x,y,s,r:Math.random()*6.3,life:.36,...o});
// Départ du tir : une petite fleur de pâte qui s'ouvre au bout du canon
function muzzleFx(e){
  if(e.w==='jaderay')return;
  const [x,y]=muzzle(e.p),p=G.pandas.find(p=>p.i===e.p),a=p?realAim(p):0,big=BIG[e.w],c=CLAYC[e.w],z=1+e.r*.04;
  part({k:'eclat',w:e.w,x,y,s:(big?.5:.32)*z,r:a,life:.13,n:2});
  for(let i=0;i<(big||e.w==='riz'?3:1);i++)part({k:'dot',x,y,vx:Math.cos(a)*rand(160,340)+rand(-60,60),vy:Math.sin(a)*rand(160,340)+rand(-90,30),g:900,c:pick(c),s:rand(3,5.5),life:.3});
  if(big)part({k:'puff',x,y,vx:rand(-20,20),vy:-40,s:11*z,life:.4});
}
// Impact : l'éclat s'ouvre en cinq sculptures, puis chaque famille ajoute sa matière. Le palier ajoute du spectacle
function blast(x,y,r,w,e){
  // Le laser ne sculpte rien : il fait fondre. Une onde de lumière et des gouttes brillantes
  if(w==='jaderay'){const c=r<11?LASER[r]:pick(LASER),n=2+(r>>1);part({k:'onde',x,y,s:44+r*7,c,life:.34});for(let i=0;i<n;i++){const a=rand(-2.8,-.3),v=rand(200,430)+r*12;part({k:'goutte',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:1000,c:pick([c,lite(c,.55),'#ffffff']),s:rand(4,7)+r*.25,fl:y+rand(50,100),life:rand(.4,.75)})}return}
  const big=BIG[w],c=CLAYC[w]||CLAYC.patate,z=(big?big*1.08:.6)*(1+r*.055),v=Math.floor(r/4);
  eclat(w,x,y,z);miettes(x,y,(big?5:1)+(r>>2),c,(big?430:270)+r*14,big?1.15:.8);
  if(w==='sarbacane'&&r>1&&Math.random()<.5)jet('o_fil1',x,y,1,240,.7);
  if(w==='riz')jet(shotKey(w,r),x,y,r>3?2:3,300,.55);
  if(w==='baguettes'){if(Math.random()<.6)jet(v<2?'o_allumette':'o_sequin',x,y,1,330,.75);if(v&&Math.random()<.5)jet('o_copeau',x,y,1,260,.7)}
  if(w==='jaderay'&&Math.random()<.35)jet(r>3?'o_boutonv':'o_copeau',x,y,1,300,.6);
  if(w==='yin'&&Math.random()<.5)jet('o_boutonb',x,y,1,280,.55);
  if(big){
    if(e)scorch(e,46*z,w);
    for(let i=0;i<2;i++)part({k:'puff',x:x+rand(-24,24),y:y-rand(0,26),vx:rand(-26,26),vy:rand(-75,-35),s:19*z,life:.75,t:-.08});
    if(w==='patate')jet(v?BTN:'o_copeau',x,y,v?2+v:2,430,.8);
    // Fusées : un bouquet de petits éclats qui s'allument l'un après l'autre, fils et papiers de couleur
    if(w==='fusee'){const n=r<8?3:5,q=Math.random()*6.3;for(let i=0;i<n;i++){const a=q+i*6.283/n,d=(68+r*4)*z;eclat(['yang','fee','fusee'][i%3],x+Math.cos(a)*d,y+Math.sin(a)*d*.8,.4*z,{t:-.07-i*.045})}
      for(let i=0;i<7;i++)part({k:'conf',x,y,vx:rand(-300,300),vy:rand(-420,-80),g:560,vr:rand(-8,8),c:pick(CONF),s:rand(9,14),life:.8});jet(['o_fil1','o_fil2'],x,y,2,380,.8)}
    // Dragon : une colonne de feu en pâte, étage par étage
    if(w==='dragon')for(let i=1;i<4;i++)eclat('dragon',x+rand(-8,8),y-i*52*z,z*(.78-i*.15),{t:-i*.06});
    if(w==='yang')for(let i=0;i<8;i++){const a=i*.785;part({k:'dot',x,y,vx:Math.cos(a)*400,vy:Math.sin(a)*400,c:c[i%2],s:9,life:.42})}
  }
  if(r>=6)part({k:'fil',x,y,s:(big?120:72)*(1+r*.03),c:c[1],life:.3});
  if(r>=8){const n=big?12:7,d=big?470:300;for(let i=0;i<n;i++){const a=i*6.283/n;part({k:'dot',x,y,vx:Math.cos(a)*d,vy:Math.sin(a)*d*.75,c:i%2?c[1]:RAR[r][2],s:big?9:6,life:.4})}}
  if(r>=9)jet('o_sequin',x,y,big?3:1,450,.75);
  if(r>=10&&big)eclat('yang',x,y,z*1.45,{life:.3});
  if(r>=11)jet(BTN,x,y,big?4:1,560,.9);
  if(big||r>5)sfx('boom',r);
}
// Traces au sol : une galette écrasée, de la couleur du tir
const scorch=(e,s,w)=>{R.marks=R.marks||[];if(R.marks.length>10)R.marks.shift();R.marks.push({u:e.u,v:e.v,s,w,r:Math.random()*6,t:0})};
function drawMarks(dt){
  if(!R.marks)return;
  for(const m of R.marks){m.t+=dt;const a=1-m.t/2.4;if(a<=0)continue;const s=pate('g_'+m.w);if(!s)continue;const z=m.s/40*Math.min(1,.5+m.t*6);cx.save();cx.translate(toX(m.u),toY(m.u,m.v));cx.scale(z,z*.45);cx.rotate(m.r);cx.globalAlpha=Math.min(1,a*2)*.92;cx.drawImage(s.c,...s.vb.slice(0,4));cx.restore()}
  R.marks=R.marks.filter(m=>m.t<2.4);
}
// Projectile : un petit objet modelé, suivi de sa matière. La traînée passe par les vraies positions du tir
function trace(T,w,col,dash){if(T.length<4)return;cx.lineCap='round';cx.lineJoin='round';for(const [c,l,d] of [[mix(col,BROWN,.4),w+3,1.5],[col,w,0]]){cx.strokeStyle=c;cx.lineWidth=l;cx.beginPath();if(dash)for(let i=0;i+3<T.length;i+=2){const a=T[i],b=T[i+1]+d;cx.moveTo(a,b);cx.lineTo(a+(T[i+2]-a)*.5,b+(T[i+3]-T[i+1])*.5)}else for(let i=0;i<T.length;i+=2)cx.lineTo(T[i],T[i+1]+d);cx.stroke()}}
function collier(T,r0,cols,pas=1,ond=0){const m=T.length/2;for(let i=0;i<m-1;i+=pas){const f=(i+1)/m,o=ond?Math.sin(i*.9+G.time*22)*ond*(1-f):0;drawBead(T[i*2],T[i*2+1]+o,r0*(.25+.75*f),cols[i%cols.length])}}
const TLEN={sarbacane:7,riz:4,baguettes:8,patate:8,fusee:10,dragon:13,yin:9,yang:9};
function drawShot(s,x,y,a){
  // Le Phénix crache de petites flammes
  if(s.ally&&S.sk){const q=pate('at_flamme'),T=s.tr=s.tr||[];T.push(x,y);if(T.length>12)T.splice(0,2);trace(T,5,'#ffb340',1);if(q){cx.save();cx.translate(x,y);cx.rotate(a+Math.PI/2);draw(q,0,14,s.crit?1.9:1.5);cx.restore()}return}
  const r=s.r,w=s.w,c=CLAYC[w]||CLAYC.patate,z=(s.crit?1.42:1.2)*(1+r*.045)*(w==='riz'?.9:1),T=s.tr=s.tr||[];T.push(x,y);if(T.length>((TLEN[w]||7)+(r>>1))*2)T.splice(0,2);
  if(w==='sarbacane')trace(T,2.6,'#d94f43');
  else if(w==='baguettes')trace(T,4+r*.3,r<4?'#f2a07a':r<8?'#e6c58c':'#7a55d8',r<8);
  else if(w==='riz'){if(r>3)collier(T,5+r*.3,['#e2487f','#4fb5c8','#ffd257'],2)}
  else if(w==='patate'){if(r>3)collier(T,6+r*.45,['#5a4a72','#eab23f'],2);if(Math.random()<.3)part({k:'dot',x,y,vy:-20,g:700,c:pick(c),s:4.5,life:.35})}
  else if(w==='fusee'){trace(T,3.2,'#fff0d2',1);if(Math.random()<.5)part({k:'puff',x:x-Math.cos(a)*20,y:y-Math.sin(a)*20,vy:-14,s:8+r*.5,life:.42})}
  else if(w==='dragon')collier(T,10+r*.8,['#f0692e','#f2a53a','#f0692e','#c8322a'],1,16);
  else if(w==='yin')trace(T,6,'#7a5cd0',1);
  else if(w==='yang')collier(T,8,['#ffd257','#f0892e'],2);
  const S0=pate(shotKey(w,r));if(!S0)return;const spin=w==='patate'||isYY(w);
  draw(S0,x,y,z,Math.abs(a)>1.57&&!spin?-z:z,spin?saute(G.time*2,9)*5:a);
}
// Le laser est la seule vraie lumière du jeu : un cœur blanc, une gaine colorée, une lueur qui éclaire la pâte autour.
// Il se charge au bout du canon, jaillit, ondule, et des anneaux d'énergie filent vers la cible. Aucun clignotement.
const LASER=['#12d69a','#0fdcc4','#16c4f2','#3a86ff','#7358ff','#b04aff','#ff3fc4','#ff3a62','#ff5526','#ff9417','#ffc414'];
const laserC=r=>{if(r<11)return LASER[r];const t=G.time*1.1,n=Math.floor(t)%10;return mix(LASER[n],LASER[n+1],t%1)};
// Lueur ronde, peinte une fois par couleur
const lueur=c=>{const k='ha'+c;if(R.sp[k])return R.sp[k];const s=document.createElement('canvas');s.width=s.height=96;const g=s.getContext('2d'),d=g.createRadialGradient(48,48,0,48,48,48),h=(a,b)=>c+Math.round(a*255).toString(16).padStart(2,'0');
  d.addColorStop(0,h(.85));d.addColorStop(.25,h(.5));d.addColorStop(.6,h(.14));d.addColorStop(1,h(0));g.fillStyle=d;g.fillRect(0,0,96,96);return R.sp[k]={vb:[-48,-48,96,96],scale:1,c:s}};
function etoile(x,y,r,c,rot,n=8){cx.fillStyle=c;cx.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,q=i%2?r*.2:r*(i%4?.55:1);cx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}cx.closePath();cx.fill()}
function drawBeams(){
  const T=G.time,dt=Math.min(.05,Math.max(0,T-(R.bT||0)));R.bT=T;
  for(const p of G.pandas){
    const b=p.beam,on=b&&b.till>=T&&!(p.stun>0);p.bz=clamp((p.bz||0)+(on?dt/.16:-dt/.12),0,1);if(!b||p.bz<=0)continue;
    const r=b.r,[x0,y0]=muzzle(p.i),[tx,ty]=on||!p.bxy?p.bxy=targetXY(b.t):p.bxy,n=Math.hypot(tx-x0,ty-y0)||1,a=Math.atan2(ty-y0,tx-x0),z=p.bz,e=z*z*(3-2*z),L=Math.max(n+90,560)*(.25+.75*e),
      c=laserC(r),hc=r<11?c:LASER[Math.floor(T*2)%11],dk=mix(c,'#1a0f3a',.35),li=lite(c,.55),w=(10+r*1.5)*e*(1+.09*Math.sin(T*31)+.06*Math.sin(T*47));
    // La forme : fine au canon, pleine au milieu, effilée au bout, avec une onde qui court
    const gaine=(k,o=0)=>{const U=[],D=[];for(let i=0;i<=20;i++){const q=i/20,X=L*q,f=(.42+.58*Math.min(1,X/70))*(q>.72?Math.sqrt(Math.max(0,(1-q)/.28)):1)*(1+.2*Math.sin(X*.05-T*26)),m=Math.sin(X*.021-T*13)*2.2+o;U.push([X,m-w*k*f/2]);D.push([X,m+w*k*f/2])}
      if(cx.ruban){cx.ruban(U,D);return}cx.beginPath();for(const v of U)cx.lineTo(v[0],v[1]);for(const v of D.reverse())cx.lineTo(v[0],v[1]);cx.closePath();cx.fill()};
    cx.save();cx.translate(x0,y0);
    // Reflet coloré sur le sol, sous le rayon
    cx.save();cx.translate(0,62);cx.rotate(a);cx.fillStyle=c;for(const [k,o] of [[6.4,.09],[3.2,.13]]){cx.globalAlpha=o;gaine(k)}cx.restore();
    cx.rotate(a);cx.lineCap='round';cx.lineJoin='round';cx.fillStyle=c;for(const [k,o] of [[5,.15],[3.4,.24],[2.4,.34]]){cx.globalAlpha=o;gaine(k)}
    cx.globalAlpha=1;
    // Deux brins de lumière s'enroulent autour du rayon : l'un passe derrière, l'autre devant
    const brin=(s,k,q)=>{cx.strokeStyle=k;cx.lineWidth=q;cx.beginPath();for(let X=0;X<=L*.94;X+=12)cx.lineTo(X,Math.sin(X*.036-T*15+s)*w*(1.05+r*.03)*Math.min(1,X/60)*Math.min(1,(L-X)/120));cx.stroke()};
    if(r>=3){brin(0,dk,w*.3);if(r>=7)brin(2.1,dk,w*.3)}
    cx.fillStyle=dk;gaine(2.05);cx.fillStyle=c;gaine(1.75);cx.fillStyle=li;gaine(1.05);cx.fillStyle='#ffffff';gaine(.62);
    if(r>=3){brin(3.14,li,w*.26);if(r>=7)brin(5.24,r>=10?'#fff3b0':li,w*.24)}
    // Paquets d'énergie qui filent dans le cœur, puis anneaux aux hauts paliers
    const st=170-r*4;for(let X=(T*1150)%st;X<L*.86;X+=st){cx.fillStyle=li;cx.beginPath();cx.ellipse(X,0,46+r*2,w*.66,0,0,7);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.ellipse(X+5,0,36+r*1.5,w*.42,0,0,7);cx.fill()}
    if(r>=5)for(let X=(T*620)%130+30;X<L*.85;X+=130){const h=w*(1.5+.5*Math.sin(X*.02));cx.lineWidth=w*.3;cx.strokeStyle=dk;cx.beginPath();cx.ellipse(X+2,2,h*.34,h,0,0,7);cx.stroke();cx.lineWidth=w*.2;cx.strokeStyle='#fff';cx.beginPath();cx.ellipse(X,0,h*.34,h,0,0,7);cx.stroke()}
    // Petits éclairs qui s'échappent de la gaine
    if(r>=1){const g=Math.floor(T*18);cx.strokeStyle=li;cx.lineWidth=2.4;for(let i=0;i<1+(r>>2);i++){let X=hash(g*3.7+i*9+p.i)*L*.6+40,Y=0;const sg=i%2?1:-1;cx.beginPath();cx.moveTo(X,0);for(let q=0;q<4;q++){X+=16+hash(g+q+i)*12;Y+=sg*(q<2?1:-.6)*(w*.6+hash(g*1.3+q*5+i)*12);cx.lineTo(X,Y)}cx.stroke()}}
    cx.restore();
    // Bouche du canon : la charge, plus grosse au départ du tir
    const m=w*(3.4+(1-e)*4)+16*z;cx.globalAlpha=.9;draw(lueur(hc),x0,y0,m/40);cx.globalAlpha=1;etoile(x0,y0,w*2.3+8*z,li,T*5);cx.fillStyle='#fff';cx.beginPath();cx.arc(x0,y0,w*.72,0,7);cx.fill();
    // Impact : la matière fond, coule en gouttes brillantes et fume
    if(z>.6){
      const q=w*(5+.5*Math.sin(T*23));draw(lueur(hc),tx,ty,q/40);etoile(tx,ty,w*3.3,c,-T*3.2,10);etoile(tx,ty,w*2.4,li,T*4.4);cx.fillStyle='#fff';cx.beginPath();cx.arc(tx,ty,w*.95,0,7);cx.fill();
      if(on&&Math.random()<dt*(26+r*3)){const v=a+Math.PI+rand(-1.25,1.25),k=rand(160,420);part({k:'goutte',x:tx,y:ty,vx:Math.cos(v)*k,vy:Math.sin(v)*k-130,g:980,c:pick([hc,li,'#ffffff']),s:rand(4,7.5)+r*.25,fl:ty+rand(55,100),life:rand(.45,.8)})}
      if(on&&Math.random()<dt*7)part({k:'puff',x:tx+rand(-12,12),y:ty-10,vx:rand(-20,20),vy:-70,s:13+r*.6,life:.6});
    }
  }
}
// ── Particules ── tout est en pâte, en bouton, en fil ou en coton. Une particule peut attendre son tour (t négatif)
function drawParts(dt){
  for(const p of R.parts){
    p.t+=dt;if(p.t<0)continue;const a=p.t/p.life;if(a>=1)continue;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
    if(p.fl!==undefined&&p.y>p.fl&&p.vy>0){p.y=p.fl;p.vy*=-.38;p.vx*=.5;p.vr*=.4}
    const f=a>.75?(1-a)*4:1;
    switch(p.k){
      case 'bout':drawBout(p,f);break;
      case 'deco':drawBit(p,a);break;
      case 'dot':case 'spark':drawBead(p.x,p.y,p.s*(p.k==='dot'?1:.9)*f,p.c);break;
      case 'onde':{const q=p.s*(.25+.75*Math.sqrt(a));cx.globalAlpha=1-a;draw(lueur(p.c),p.x,p.y,q/36);cx.lineWidth=7*(1-a)+1;cx.strokeStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,q,0,7);cx.stroke();cx.lineWidth=3*(1-a)+.5;cx.strokeStyle='#fff';cx.beginPath();cx.arc(p.x,p.y,q,0,7);cx.stroke();cx.globalAlpha=1;break}
      case 'goutte':{const v=Math.min(1.9,1+Math.hypot(p.vx,p.vy)/500),q=Math.atan2(p.vy,p.vx);draw(lueur(p.c),p.x,p.y,p.s*f/14);cx.fillStyle=p.c;cx.beginPath();cx.ellipse(p.x,p.y,p.s*f*v,p.s*f/v,q,0,7);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.ellipse(p.x,p.y,p.s*f*v*.5,p.s*f/v*.5,q,0,7);cx.fill();break}
      case 'eclat':{const s=pate('e_'+p.w+'_'+Math.min(4,Math.floor(a*(p.n||5))));if(s)draw(s,p.x,p.y,p.s,p.s,p.r);break}
      case 'obj':{const s=pate(p.im);if(s)draw(s,p.x,p.y,p.s*f,p.s*f,saute(p.r,3));break}
      case 'puff':{const s=pate('o_coton');if(s)draw(s,p.x,p.y,p.s/30*(.6+a*.7),undefined,p.x%6,a<.5?.95:(1-a)*1.9);break}
      case 'fil':case 'ring':draw(cousu(p.c.length===7?p.c:'#ffffff'),p.x,p.y,p.s*(.3+.7*Math.sqrt(a))/106,undefined,p.x%6,Math.min(1,(1-a)*2));break;
      case 'conf':cx.save();cx.translate(p.x,p.y);cx.rotate(saute(p.r,4));cx.fillStyle=p.c;cx.fillRect(-p.s/2,-p.s/4*Math.cos(saute(p.t)*9),p.s,p.s/2*Math.cos(saute(p.t)*9)+1);cx.restore();break;
      case 'stick':cx.save();cx.translate(p.x,p.y);cx.rotate(saute(p.r,5));cx.scale(f,f);cx.fillStyle=mix(p.c,BROWN,.4);rr(-p.s,-7,p.s*2,17,7);cx.fillStyle=p.c;rr(-p.s,-8.5,p.s*2,15,7);cx.fillStyle=lite(p.c,.28);rr(-p.s+3,-6.5,p.s*2-8,5,3);cx.fillStyle=lite(p.c,.4);rr(-3,-10.5,6,19,3);cx.restore();
    }
  }
  R.parts=R.parts.filter(p=>p.t<p.life);
}
// Barre de vie : un boudin rouge dans une gouttière en bois
function bar(x,y,w,h,f,c){
  const W=w+14,H=h+16,b=once('ba'+w+'_'+h,W,H,g=>{g.translate(-w/2,-h/2);const q=(a,b,c,d,e)=>{g.beginPath();g.roundRect?g.roundRect(a,b,c,d,e):g.rect(a,b,c,d);g.fill()};
    g.fillStyle='rgba(40,22,12,.3)';q(-5,0,w+10,h+7,h*.6);g.fillStyle='#6e4429';q(-5,-5,w+10,h+10,h*.6);g.fillStyle='#8f5f3a';q(-4,-5,w+8,h*.5,h*.4);g.fillStyle='#3a2418';q(0,0,w,h,h*.45)});
  cx.drawImage(b.c,x+w/2-W/2,y+h/2-H/2,W,H);if(f<=0)return;
  const v=once('bv'+w+'_'+h+c,w,h,g=>{g.translate(-w/2,-h/2);const q=(a,b,c,d,e)=>{g.beginPath();g.roundRect?g.roundRect(a,b,c,d,e):g.rect(a,b,c,d);g.fill()};g.fillStyle=mix(c,BROWN,.3);q(0,0,w,h,h*.45);g.fillStyle=c;q(0,0,w,h*.78,h*.4);g.fillStyle=lite(c,.35);q(h*.3,h*.14,w-h*.6,h*.22,h*.11)}),u=clamp(Math.max(h*.8/w,f),0,1);
  cx.drawImage(v.c,0,0,Math.max(1,v.c.width*u),v.c.height,x,y,w*u,h);
}
