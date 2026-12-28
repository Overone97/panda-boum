// Pâte à modeler : les images sculptées, les tirs et les explosions animées image par image.
// PATE (01-carte.js) donne la boîte de chaque image en unités du jeu ; l'origine est le pied, la main ou le centre de l'objet.
// Charge une image une seule fois, à la taille exacte de l'écran. Rend null tant qu'elle n'est pas prête
function pate(k){
  let s=R.sp[k];if(s)return s.c?s:null;k=cousin(k);s=R.sp[k];if(s)return s.c?s:null;const b=PATE[k];if(!b)return null;
  s=R.sp[k]={vb:b,scale:1,c:null};const img=new Image();img.decoding='async';
  img.onload=()=>{const q=R.k*R.dpr*Z*(b[2]>400?1:1.12),w=Math.max(1,Math.min(img.naturalWidth,Math.ceil(b[2]*q))),h=Math.max(1,Math.round(w*img.naturalHeight/img.naturalWidth)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,h);s.c=c};
  // Une image qui n'arrive pas (réseau coupé) est redemandée un peu plus tard
  img.onerror=()=>{s.ko=1;setTimeout(()=>{if(R.sp[k]===s)delete R.sp[k]},4000)};img.src=pateUrl(k);return null;
}
const BROWN='#3a2418';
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
  const [x,y]=muzzle(e.p),p=G.pandas.find(p=>p.i===e.p),a=p?realAim(p):0,big=BIG[e.w],c=CLAYC[e.w],z=1+e.r*.04;
  part({k:'eclat',w:e.w,x,y,s:(big?.5:.32)*z,r:a,life:.13,n:2});
  for(let i=0;i<(big||e.w==='riz'?3:1);i++)part({k:'dot',x,y,vx:Math.cos(a)*rand(160,340)+rand(-60,60),vy:Math.sin(a)*rand(160,340)+rand(-90,30),g:900,c:pick(c),s:rand(3,5.5),life:.3});
  if(big)part({k:'puff',x,y,vx:rand(-20,20),vy:-40,s:11*z,life:.4});
}
// Impact : l'éclat s'ouvre en cinq sculptures, puis chaque famille ajoute sa matière. Le palier ajoute du spectacle
function blast(x,y,r,w,e){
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
function trace(T,w,col,dash){if(T.length<4)return;cx.lineCap='round';cx.lineJoin='round';for(const [c,l,d] of [[mix(col,BROWN,.4),w+3,1.5],[col,w,0]]){cx.strokeStyle=c;cx.lineWidth=l;cx.setLineDash(dash||[]);cx.beginPath();for(let i=0;i<T.length;i+=2)cx.lineTo(T[i],T[i+1]+d);cx.stroke()}cx.setLineDash([])}
function collier(T,r0,cols,pas=1,ond=0){const m=T.length/2;for(let i=0;i<m-1;i+=pas){const f=(i+1)/m,o=ond?Math.sin(i*.9+G.time*22)*ond*(1-f):0;drawBead(T[i*2],T[i*2+1]+o,r0*(.25+.75*f),cols[i%cols.length])}}
const TLEN={sarbacane:7,riz:4,baguettes:8,patate:8,fusee:10,dragon:13,yin:9,yang:9};
function drawShot(s,x,y,a){
  const r=s.r,w=s.w,c=CLAYC[w]||CLAYC.patate,z=(s.crit?1.42:1.2)*(1+r*.045)*(w==='riz'?.9:1),T=s.tr=s.tr||[];T.push(x,y);if(T.length>((TLEN[w]||7)+(r>>1))*2)T.splice(0,2);
  if(w==='sarbacane')trace(T,2.6,'#d94f43');
  else if(w==='baguettes')trace(T,4+r*.3,r<4?'#f2a07a':r<8?'#e6c58c':'#7a55d8',r<8?[10,9]:null);
  else if(w==='riz'){if(r>3)collier(T,5+r*.3,['#e2487f','#4fb5c8','#ffd257'],2)}
  else if(w==='patate'){if(r>3)collier(T,6+r*.45,['#5a4a72','#eab23f'],2);if(Math.random()<.3)part({k:'dot',x,y,vy:-20,g:700,c:pick(c),s:4.5,life:.35})}
  else if(w==='fusee'){trace(T,3.2,'#fff0d2',[8,8]);if(Math.random()<.5)part({k:'puff',x:x-Math.cos(a)*20,y:y-Math.sin(a)*20,vy:-14,s:8+r*.5,life:.42})}
  else if(w==='dragon')collier(T,10+r*.8,['#f0692e','#f2a53a','#f0692e','#c8322a'],1,16);
  else if(w==='yin')trace(T,6,'#7a5cd0',[2,11]);
  else if(w==='yang')collier(T,8,['#ffd257','#f0892e'],2);
  const S0=pate(shotKey(w,r));if(!S0)return;const spin=w==='patate'||isYY(w);
  draw(S0,x,y,z,Math.abs(a)>1.57&&!spin?-z:z,spin?saute(G.time*2,9)*5:a);
}
// Rayon de jade : un boudin de pâte torsadé. Les paliers ajoutent un second brin, puis des perles qui filent dessus
function drawBeams(){
  for(const p of G.pandas){
    const b=p.beam;if(!b||b.till<G.time||p.stun>0)continue;
    const [x0,y0]=muzzle(p.i),t=b.t,[x1,y1]=targetXY(t),n=Math.hypot(x1-x0,y1-y0)||1,L=Math.max(n,560),a=Math.atan2(y1-y0,x1-x0);
    const M=b.r?RAR[b.r][2]:'#4fb5a2',[c0,c1,c2]=[mix(M,BROWN,.42),b.r?M:'#4fb5a2',lite(M,.45)],w=11+b.r*1.9,q=saute(G.time),ph=q*150;
    cx.save();cx.translate(x0,y0);cx.rotate(a);cx.lineCap='round';cx.lineJoin='round';
    const way=(o,k=1)=>{cx.beginPath();for(let i=0;i<=28;i++){const X=L*i/28;cx.lineTo(X,o+Math.sin(i*2.1+q*17)*1.7*k)}cx.stroke()};
    cx.strokeStyle='rgba(40,22,12,.24)';cx.lineWidth=w*1.1;way(w*.75+6);
    cx.strokeStyle=c0;cx.lineWidth=w*1.5;way(1.5);cx.strokeStyle=c1;cx.lineWidth=w*1.18;way(-.8);
    // Torsade : de courtes bandes en biais qui avancent
    const st=w*1.5;cx.strokeStyle=c2;cx.lineWidth=w*.3;cx.beginPath();for(let X=ph%st;X<L;X+=st){cx.moveTo(X-w*.3,w*.42);cx.lineTo(X+w*.34,-w*.45)}cx.stroke();
    if(b.r>=4){const br=(s,c)=>{cx.strokeStyle=c;cx.lineWidth=w*.34;cx.beginPath();for(let X=0;X<=L;X+=9)cx.lineTo(X,Math.sin(X*.045+ph*.06+s)*w*1.05);cx.stroke()};br(0,c0);br(3.14,c2)}
    if(b.r>=8)for(let X=(ph*2.2)%74;X<L;X+=74)drawBead(X,0,w*.62,'#ffd257');
    cx.restore();drawBead(x0,y0,w*.85,c2);drawBead(x1,y1,w*1.05+Math.sin(q*20)*2,c1);
  }
}
// ── Particules ── tout est en pâte, en bouton, en fil ou en coton. Une particule peut attendre son tour (t négatif)
function drawParts(dt){
  for(const p of R.parts){
    p.t+=dt;if(p.t<0)continue;const a=p.t/p.life;if(a>=1)continue;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
    if(p.fl!==undefined&&p.y>p.fl&&p.vy>0){p.y=p.fl;p.vy*=-.38;p.vx*=.5;p.vr*=.4}
    const f=a>.75?(1-a)*4:1;
    switch(p.k){
      case 'deco':drawBit(p,a);break;
      case 'dot':case 'spark':drawBead(p.x,p.y,p.s*(p.k==='dot'?1:.9)*f,p.c);break;
      case 'eclat':{const s=pate('e_'+p.w+'_'+Math.min(4,Math.floor(a*(p.n||5))));if(s)draw(s,p.x,p.y,p.s,p.s,p.r);break}
      case 'obj':{const s=pate(p.im);if(s)draw(s,p.x,p.y,p.s*f,p.s*f,saute(p.r,3));break}
      case 'puff':{const s=pate('o_coton');if(s)draw(s,p.x,p.y,p.s/30*(.6+a*.7),undefined,p.x%6,a<.5?.95:(1-a)*1.9);break}
      case 'fil':case 'ring':{const R0=p.s*(.3+.7*Math.sqrt(a)),l=Math.max(8,R0*.13);cx.globalAlpha=Math.min(1,(1-a)*2);cx.lineCap='round';cx.setLineDash([l,l*1.15]);for(const [c,w,d] of [[mix(p.c.length===7?p.c:'#ffffff',BROWN,.45),7,2],[p.c,4.5,0]]){cx.strokeStyle=c;cx.lineWidth=w*(1-a*.5);cx.beginPath();cx.arc(p.x,p.y+d,R0,p.x%6,p.x%6+6.283);cx.stroke()}cx.setLineDash([]);cx.globalAlpha=1;break}
      case 'conf':cx.save();cx.translate(p.x,p.y);cx.rotate(saute(p.r,4));cx.fillStyle=p.c;cx.fillRect(-p.s/2,-p.s/4*Math.cos(saute(p.t)*9),p.s,p.s/2*Math.cos(saute(p.t)*9)+1);cx.restore();break;
      case 'stick':cx.save();cx.translate(p.x,p.y);cx.rotate(saute(p.r,5));cx.scale(f,f);cx.fillStyle=mix(p.c,BROWN,.4);rr(-p.s,-7,p.s*2,17,7);cx.fillStyle=p.c;rr(-p.s,-8.5,p.s*2,15,7);cx.fillStyle=lite(p.c,.28);rr(-p.s+3,-6.5,p.s*2-8,5,3);cx.fillStyle=lite(p.c,.4);rr(-3,-10.5,6,19,3);cx.restore();
    }
  }
  R.parts=R.parts.filter(p=>p.t<p.life);
}
// Barre de vie : un boudin rouge dans une gouttière en bois
function bar(x,y,w,h,f,c){cx.fillStyle='rgba(40,22,12,.3)';rr(x-5,y,w+10,h+7,h*.6);cx.fillStyle='#6e4429';rr(x-5,y-5,w+10,h+10,h*.6);cx.fillStyle='#8f5f3a';rr(x-4,y-5,w+8,h*.5,h*.4);cx.fillStyle='#3a2418';rr(x,y,w,h,h*.45);if(f>0){const W=Math.max(h*.8,w*f);cx.fillStyle=mix(c,BROWN,.3);rr(x,y,W,h,h*.45);cx.fillStyle=c;rr(x,y,W,h*.78,h*.4);cx.fillStyle=lite(c,.35);rr(x+h*.3,y+h*.14,Math.max(1,W-h*.6),h*.22,h*.11)}}
