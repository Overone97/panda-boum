// Dessin des décorations dans le jeu : de petites pièces sculptées, chacune avec 12 images qui tournent (art/eclats.py), posées devant et derrière le panda.
// Auras : une simple fonction du temps, sans mémoire. Traînées : des marques laissées au sol, qui restent à leur place quand la vue avance.
function eclats(){
  const u='pate/eclats.webp?v='+ECL.v;if(MUI)return imgUI(u);let s=R.sp.eclats;if(s){s.at=G.time;return s.c?s:null}
  s=R.sp.eclats={vb:[0,0,9,9],scale:1,c:null,at:G.time,q:1};const img=new Image();img.decoding='async';
  img.onload=()=>(img.decode?img.decode().catch(()=>{}):Promise.resolve()).then(()=>file(()=>{if(R.sp.eclats!==s)return;const t=Math.max(40,Math.min(ECL.t,Math.round(52*R.k*R.dpr*Z))),c=document.createElement('canvas');s.q=t/ECL.t;c.width=t*ECL.n;c.height=t*Object.keys(ECL.k).length;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,c.width,c.height);s.c=garde(c)}));
  img.onerror=()=>{setTimeout(()=>{if(R.sp.eclats===s)delete R.sp.eclats},4000)};img.src=u;return null;
}
// n : nom, z : largeur de la pièce, f : tours faits (1 = une boucle de 12 images), sol : posée sur son pied plutôt que sur son centre
function ecl(n,x,y,z,f=0,rot=0,al=1,sol=0,sy=1){
  const s=eclats();if(!s||z<1||al<=.02)return;const t=ECL.t*s.q,i=((Math.floor(f*ECL.n)%ECL.n)+ECL.n)%ECL.n,w=z*1.15,a=cx.globalAlpha;
  cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);if(al<1)cx.globalAlpha=a*al;cx.drawImage(s.c,i*t,ECL.k[n]*t,t,t,-w/2,sol?-w*.94*sy:-w/2,w,w*(sol?sy:1));cx.restore();
}
const lisse=q=>q<=0?0:q>=1?1:q*q*(3-2*q),saut=q=>q<=0?0:q>=1?1:1+2.7*Math.pow(q-1,3)+1.7*Math.pow(q-1,2),halD=(c,x,y,rx,ry,al)=>{const a=cx.globalAlpha;cx.globalAlpha=a*al;draw(lueur(c),x,y,rx/40,ry/40);cx.globalAlpha=a};
// Une aura, en deux passages : devant = 0 derrière le panda, 1 devant. T : temps, i : décalage d'un panda à l'autre
function auraDraw(id,x,y,devant,T,i){
  const peu=S.opt.fx&&R.low<3?1:.55,N=n=>Math.max(3,Math.round(n*peu)),tour=(a,r,h)=>{const s=Math.sin(a);return s>=0===!!devant?[x+Math.cos(a)*r,y-h+s*r*.27,1+.16*s]:null};
  if(id==='pluie')for(let k=0,n=N(9);k<n;k++){const q=(T*.24+k/n+i*.13)%1,p=tour(k*2.4+T*1.7+i,48+16*Math.sin(k*3+T),152*(1-q)+4);if(p)ecl(k%3?'feuille_v':'feuille_c',p[0],p[1],33*p[2],T*.8+k*.37,.4*Math.sin(T*2+k),Math.min(1,q*7,(1-q)*7))}
  else if(id==='savon')for(let k=0,n=N(8);k<n;k++){
    const q=(T*(.2+.05*hash(k*7))+k/n+i*.17)%1,p=tour(k*2.4+i*1.3+.5*Math.sin(T+k),40+14*hash(k*3),q*178),z=18+24*hash(k*5+1);if(!p)continue;const X=p[0]+7*Math.sin(T*2.2+k*2);
    if(q<.93)ecl('bulle',X,p[1],z*p[2]*lisse(q*6),T*.7+k*.3);
    else{const e=(q-.93)/.07;for(let d=0;d<6;d++){const a=d*1.047+k;drawBead(X+Math.cos(a)*z*(.45+.5*e),p[1]+Math.sin(a)*z*(.45+.5*e)+e*e*8,3.2*(1-e)+.6,d%2?'#dff6ff':'#8fdcff')}}}
  else if(id==='cerisier'){
    for(let k=0,n=N(5);k<n;k++){const p=tour(k*6.2832/n+T*.7+i,58,5);if(p)ecl('fleur',p[0],p[1],27*p[2],T*.35+k*.2)}
    for(let k=0,n=N(9);k<n;k++){const q=(T*.22+k/n)%1,p=tour(T*2.1+q*7+(k%2)*3.14+i,62-26*q,12+q*158);if(p)ecl('petale',p[0],p[1],22*p[2],T*.9+k*.31,.5*Math.sin(T*2.4+k),Math.min(1,q*8,(1-q)*5))}}
  else if(id==='braises'){
    if(!devant)halD('#ff8a2e',x,y,86,30,.55);
    for(let k=0,n=N(9);k<n;k++){const p=tour(k*6.2832/n+T*.55+i,56,-5),w=1+.16*Math.sin(T*7+k*2.1)+.1*Math.sin(T*11.3+k);if(p)ecl('flamme',p[0],p[1],38*p[2],T*1.5+k*.27,0,1,1,w)}
    for(let k=0,n=N(8);k<n;k++){const q=(T*.55+k/n+i*.1)%1,p=tour(k*2.4+T*.6,50+10*Math.sin(T*3+k),8+q*150);if(p)drawBead(p[0],p[1],4.6*(1-q)+.8,['#ffd75e','#ff8a2e','#ff5a2a'][k%3])}}
  else if(id==='orage'){
    const B=(T*.62+i*.37)%1,Y=y-196+4*Math.sin(T*2+i),X=x+5*Math.sin(T*1.1+i),f=B>.72&&B<.94;
    if(devant){if(f)halD('#ffe66a',X,Y+6,64,40,.7*Math.sin((B-.72)/.22*3.14));
      for(let k=0,n=N(8);k<n;k++){const q=(T*1.7+k*.381)%1,a=X-34+68*hash(k*9+i),b=Y+18+q*62;cx.globalAlpha=.9*Math.min(1,(1-q)*3);cx.fillStyle='#7fc4f5';cx.beginPath();cx.ellipse(a,b,2.4,6.5,0,0,7);cx.fill()}cx.globalAlpha=1;
      ecl('nuage',X,Y,94*(1+(f?.06*Math.sin((B-.72)*60):0)),T*.6)}
    for(let k=0;k<3;k++){const p=tour(k*2.0944-T*2.4+i,62,30+46*k+6*Math.sin(T*3+k));if(p)ecl('eclair',p[0],p[1],29*p[2]*(f?1.3:1),T*1.1+k*.3,.25*Math.sin(T*5+k))}
    if(devant&&f){const q=(B-.72)/.22;ecl('eclair',X+42*(i%2?1:-1),Y+62*Math.min(1,q*2.4),54,T,0,Math.min(1,(1-q)*3))}}
  else if(id==='blizzard'){
    if(!devant)halD('#a8e6ff',x,y,80,26,.4);
    for(let k=0,n=N(6);k<n;k++){const p=tour(k*6.2832/n+.5+i,58,-4),h=.82+.2*Math.sin(T*1.6+k*1.9);if(p)ecl('cristal',p[0],p[1],35*p[2],k*.29,0,1,1,h)}
    for(let k=0,n=N(10);k<n;k++){const q=(T*.3+k/n+i*.1)%1,p=tour(T*3+k*2.4+i,66-14*q,10+q*164);if(p)ecl('flocon',p[0],p[1],(k%3?20:29)*p[2],T*.5+k*.3,0,Math.min(1,q*7,(1-q)*6))}}
  else if(id==='constel'){
    // Un anneau d'étoiles penché, relié par un fil, et sa petite planète
    const n=N(8),H=82,rx=70,pt=a=>{const c=Math.cos(a),s=Math.sin(a);return [x+c*rx,y-H+s*rx*.3+c*20,s]};
    cx.lineCap='round';for(const [c,w,d] of [['#7a5bb8',5,1.5],['#e7d2ff',2.6,0]]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();for(let k=0;k<=14;k++){const q=pt((devant?0:3.1416)+k/14*3.1416);k?cx.lineTo(q[0],q[1]+d):cx.moveTo(q[0],q[1]+d)}cx.stroke()}
    for(let k=0;k<n;k++){const q=pt(k*6.2832/n+T*.8+i);if(q[2]>=0===!!devant)ecl(k===0?'planete':['etoile_j','etoile_v','etoile_b'][k%3],q[0],q[1],(k===0?46:k%2?25:19)*(1+.18*q[2]),T*(k?.5:.25)+k*.17)}
    for(let k=0,m=N(7);k<m;k++){const p=tour(k*2.4+i+T*.15,44+26*hash(k*3),14+150*hash(k*7+2)),b=Math.pow(Math.max(0,Math.sin(T*2.3+k*1.7)),3);if(p&&b>.05)etoile(p[0],p[1],11*b,'#fff6c9',.2,4)}}
}
// ── Traînées ── L : la liste des marques, u et v : où est le panda, pas : chemin depuis la dernière marque
const TRACE={sentier:[34,1.5],flammes:[27,.95],givre:[32,1.5],musique:[46,1.3],coeurs:[36,1.15],hanami:[24,1.5],moisson:[24,1.4],arcenciel:[14,.85]};
function traceSeme(L,id,p,u,v,court){
  const d=TRACE[id];if(!d)return;if(p.tu===undefined||Math.hypot(u-p.tu,v-p.tv)>170){p.tu=u;p.tv=v;return}
  const pas=Math.hypot(u-p.tu,v-p.tv);if(pas<d[0]*(court&&id!=='arcenciel'?2:1))return;p.tu=u;p.tv=v;if(L.length>110)return;const n=p.tn=(p.tn||0)+1,c=n%2?1:-1;
  L.push({id,i:p.i,n,u,v:v+c*(id==='arcenciel'?0:7),t:0,d:d[1]*(court&&id!=='arcenciel'?.8:1),c,h:Math.random()});
}
function traceDraw(L,dt,ou){
  const A={};
  for(const m of L){
    m.t+=dt;const q=m.t/m.d;if(q>=1){m.fin=1;continue}const [x,y]=ou(m),n=m.n,t=m.t,h=m.h,e=Math.min(1,(1-q)*5),nait=saut(t*5.5);
    switch(m.id){
      case 'arcenciel':(A[m.i]=A[m.i]||[]).push([x,y,1-q,n]);break;
      case 'sentier':{const k=n%7===3?'champi':n%5===1?'fleur':'pousse';ecl(k,x,y+3,(k==='fleur'?24:k==='champi'?29:31)*(.8+.35*h)*e,t*.8+h,0,1,1,nait);break}
      case 'flammes':ecl('flamme',x,y+4,(46-20*q)*(.8+.3*h),t*1.9+h,0,1,1,Math.max(.05,nait*Math.min(1,(1-q)*2.2)));if(n%2)drawBead(x+8*Math.sin(t*6+h*6),y-20-90*q,4*(1-q),n%4>1?'#ffd75e':'#ff8a2e');break;
      case 'givre':ecl('cristal',x,y+3,(30+12*h)*e,h,0,1,1,nait);if(n%2)ecl('flocon',x+10*Math.sin(t*2+h*6),y-26-44*q,17*e,t*.5+h,0,e);break;
      case 'musique':ecl(n%3?'note_1':'note_2',x+15*Math.sin(t*4+h*6),y-26-88*lisse(q),(28+10*h)*saut(t*5),t*.9+h,.2*Math.sin(t*5+h*6),e);break;
      case 'coeurs':ecl(n%2?'coeur_r':'coeur_p',x+10*Math.sin(t*3.4+h*6),y-20-76*lisse(q),(20+15*h)*saut(t*5),t*.8+h,.2*Math.sin(t*3+h*6),e);break;
      case 'hanami':{const k=n%5===0,H=60*Math.sin(Math.min(1,q*1.25)*3.1416);ecl(k?'fleur':'petale',x+m.c*16*lisse(q*1.5)+6*Math.sin(t*5+h*6),y-4-H*(.5+.7*h),(k?27:22)*(.85+.3*h),q<.8?t*1.3+h:h,.4*Math.sin(t*4+h*6)*(1-q),e);break}
      case 'moisson':{const H=52*Math.sin(Math.min(1,q*1.5)*3.1416);ecl(['feuille_o','feuille_r','etoile_j'][n%6===0?2:n%2],x+m.c*20*lisse(q*2),y-3-H*(.5+.6*h),n%6===0?19:31,q<.66?t*1.5+h:h,(q<.66?t*3:2)*m.c*.5,e);break}
    }
  }
  // Cinq boudins de pâte, qui se resserrent vers le bout
  for(const k in A){const P=A[k];if(P.length<3)continue;const C=['#ef5b4c','#f79a2c','#ffd84a','#5fbf4a','#4aa3ee'],b=12.5;
    // L'écart entre les bandes suit la pente du chemin : le ruban garde sa largeur, même quand il monte ou descend
    const Q=P.map((q,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1,s=x<0?-1:1,r=Math.sqrt(Math.min(1,q[2]*1.15));return [q[0],q[1]-44,-y/l*s*r,x/l*s*r,r]});
    if(Math.hypot(Q[Q.length-1][0]-Q[0][0],Q[Q.length-1][1]-Q[0][1])<8)continue;
    cx.lineCap='round';cx.lineJoin='round';
    const bande=(c,o,w)=>{cx.strokeStyle=c;for(let i=0;i<Q.length-1;i+=4){cx.lineWidth=Math.max(1,w*Q[Math.min(Q.length-1,i+2)][4]);cx.beginPath();for(let k=i;k<=Math.min(Q.length-1,i+4);k++){const q=Q[k];cx[k===i?'moveTo':'lineTo'](q[0]+q[2]*o,q[1]+q[3]*o)}cx.stroke()}};
    C.forEach((c,i)=>{const o=(i-2)*b;bande(mix(c,BROWN,.28),o+1.2,b+2.5);bande(c,o-.6,b-.5);bande(lite(c,.34),o-3,2.4)});
    for(const q of P)if(q[3]%4===0)ecl(['etoile_j','etoile_r','etoile_b'][q[3]%3],q[0],q[1]-44-46*(1-q[2])*(q[3]%8?1:-.9),21*Math.sqrt(q[2]),G.time*.9+q[3]*.3)}
  let j=0;for(const m of L)if(!m.fin)L[j++]=m;L.length=j;
}
// Dans le jeu : les traces au sol d'abord, puis chaque panda avec son aura autour de lui
const TK=[];
function drawTraces(dt){if(TK.length)traceDraw(TK,dt,m=>[toX(m.u),toY(m.u,m.v)])}
function decoUnder(p,x,y){
  if(p.foe)return;const a=decoOn('aura'),t=decoOn('trace');
  if(t&&p.run)traceSeme(TK,t.id,p,p.u,p.v,!S.opt.fx||R.low>2);
  if(a)auraDraw(a.id,x,y,0,G.time,p.i);
}
const decoOver=(p,x,y)=>{if(p.foe)return;const a=decoOn('aura');if(a)auraDraw(a.id,x,y,1,G.time,p.i)};
// ── Explosions ── Les pièces sautent, rebondissent au sol, ou s'envolent
const BOUM={bonbons:[['bonbon_r','bonbon_b'],30],fleurs:[['fleur','fleur','petale','feuille_c'],30],amour:[['coeur_r','coeur_p'],29],tresor:[['piece'],30],papillons:[['papillon_b','papillon_o'],38],plein:[['etoile_j'],23],galaxie:[['etoile_v','etoile_b','etoile_j'],25]};
function boumLance(id,x,y,jette=part,moins=S.opt.fx&&R.low<3?0:1){
  const B=BOUM[id];if(!B)return;const n=moins?5:9,o=(k,q)=>jette({k:'deco',n:k,f0:Math.random(),fr:rand(.9,1.7),s:B[1]*rand(.8,1.2),...q});
  for(let i=0;i<n;i++){const k=B[0][i%B[0].length],a=i/n*6.2832+rand(-.2,.2);
    if(id==='papillons')o(k,{x:x+rand(-20,20),y:y-rand(30,110),vx:Math.cos(a)*rand(50,130),vy:-rand(60,150),vr:0,r:rand(-.3,.3),mv:'vole',fr:1.5,life:rand(1.3,1.9)});
    else if(id==='galaxie')o(k,{x:x,y:y-80,mv:'spirale',cx:x,cy:y-80,a,life:1.25});
    else if(id==='plein')o(k,{x:x,y:y-90,vx:Math.cos(a)*250,vy:Math.sin(a)*200-60,g:260,life:.95});
    else o(k,{x:x+rand(-16,16),y:y-rand(30,120),vx:rand(-210,210),vy:-rand(230,520),g:1250,fl:y+rand(-8,34),r:rand(-.5,.5),vr:id==='tresor'?0:rand(-3,3),life:rand(1,1.5)})}
  if(id==='plein')o('soleil',{x:x,y:y-90,s:104,fr:.5,mv:'pop',life:1.05});
  if(id==='galaxie')o('planete',{x:x,y:y-80,s:62,fr:.5,mv:'pop',life:1.25});
  if(id==='amour')o('coeur_r',{x:x,y:y-96,s:92,fr:.7,mv:'pop',life:1});
}
const boumFx=(x,y)=>{const d=decoOn('boum');if(d)boumLance(d.id,x,y)};
function drawBit(p,a){
  let x=p.x,y=p.y,z=p.s*Math.min(1,p.t*9,(1-a)*5),r=p.r,f=p.f0+p.t*p.fr;
  if(p.mv==='vole'){x+=14*Math.sin(p.t*5+p.f0*6);y+=9*Math.sin(p.t*8+p.f0*6)}
  else if(p.mv==='spirale'){const q=26+92*Math.sqrt(a),b=p.a+p.t*4.6;x=p.cx+Math.cos(b)*q;y=p.cy+Math.sin(b)*q*.62}
  else if(p.mv==='pop'){z=p.s*saut(Math.min(1,p.t*4))*Math.min(1,(1-a)*4);r=0;if(a<.9)halD(p.n==='soleil'?'#ffd75e':p.n==='planete'?'#b48aff':'#ff7a98',x,y,z*.95,z*.95,.5*(1-a))}
  ecl(p.n,x,y,z,f,r);
}
// ── Château ── Ce qui vit autour du décor sculpté. Repère du château : pied au centre
function decorVie(id,x,y,T){
  if(id==='lanternes')for(const [a,b,z,k] of [[-152,-102,1,0],[-122,-95,1.1,1],[-90,-102,1,2],[-141,-41,1.5,3],[59,-102,1,4],[88,-95,1.1,5],[118,-103,1,6],[107,-41,1.5,7]])halD('#ffb64a',x+a,y+b,44*z,44*z,.42+.2*Math.sin(T*2.1+k*1.7)+.06*Math.sin(T*9+k));
  else if(id==='cerisiers'){for(let k=0;k<12;k++){const q=(T*.2+k*.083)%1,s=k%2?1:-1;ecl('petale',x+s*152-10+(hash(k*5)-.5)*62+s*-24*q+9*Math.sin(T*2+k),y-92+hash(k*3)*26+q*92,15,T*.9+k*.3,.5*Math.sin(T*2+k),Math.min(1,q*8,(1-q)*6))}}
  else if(id==='fanions')for(let k=0;k<10;k++){const q=(T*.24+k*.1)%1;ecl(['etoile_j','etoile_r','etoile_b'][k%3],x-140+280*((k*.381)%1)+10*Math.sin(T*1.7+k),y-150+q*170,15,T*.7+k*.23,0,Math.min(1,q*7,(1-q)*5))}
  else if(id==='statues'){for(const s of [-1,1]){const a=T*.9+s;ecl(s>0?'papillon_b':'papillon_o',x+s*152+34*Math.sin(a),y-78+15*Math.sin(a*2.3),27,T*1.4+s)}
    [[-178,34],[-124,40],[126,40],[176,33]].forEach(([a,b],k)=>ecl(k%2?'pousse':'fleur',x+a,y+b,24,T*.5+k*.2,0,1,1))}
  else if(id==='lucioles'){for(let k=0;k<9;k++){const a=x+Math.sin(T*.5+k*2.2)*150,b=y-95+Math.sin(T*.73+k*1.4)*92,q=.5+.5*Math.sin(T*3+k*1.9);halD('#f6ff9a',a,b,15+13*q,15+13*q,.35+.5*q);drawBead(a,b,3.4,'#fbffc9')}halD('#fff2b0',x+148,y-262,86,86,.3+.07*Math.sin(T*1.3))}
}
// ── Danses ── Seulement après une victoire, arme rangée, sans jamais bouger l'écran
const danseDuree=id=>DANSES[id]?DANSES[id].n*60/DANSES[id].bpm+.35:2.6,startDance=()=>{const d=decoOn('danse');if(d)R.dance=R.danceD=danseDuree(d.id)};
// Elles commencent sur le premier temps, chacun une fraction de seconde après son voisin
function danceMar(p){
  const d=decoOn('danse');if(!d||p.foe)return null;const pret=marPlanche(wearOf(p.i),1);if(!(R.dance>0)||p.stun>0||!pret)return null;
  const id=R.danse||d.id,D=DANSES[id];if(!D)return null;const b=(R.danceD-R.dance)*D.bpm/60-p.i*(D.dec===undefined?.08:D.dec);return b<0||b>=D.n?null:dansePose(id,b);
}
// Le temps que ses images arrivent, un panda saute simplement sur place
function danceOf(p){
  if(!(R.dance>0)||!decoOn('danse')||p.foe||p.stun>0)return null;const t=R.danceD-R.dance,e=Math.min(1,t*5,R.dance*5);return {y:Math.abs(Math.sin(t*6.5))*24*e,r:0,sx:1};
}
const PANDASTONE=()=>`<g transform="scale(.42)" style="filter:none">${P('M-40 60H40V84H-40Z','#8b8598')+P('M0 -62Q44 -60 42 -20Q52 0 44 60H-44Q-52 0 -42 -20Q-44 -60 0 -62Z','#c3bccd')+C(-32,-56,14,'#8f889c')+C(32,-56,14,'#8f889c')+C(-16,-24,9,'#7a7388',0)+C(16,-24,9,'#7a7388',0)+P('M-7 -10H7L0 -2Z','#7a7388',0)+L('M-20 24Q0 44 20 24','#8f889c',6)}</g>`;
const LANT=(x,y,z=1)=>`<g transform="translate(${x},${y}) scale(${z})">${L('M0 -26V-16','#4a2a1a',4)+P('M-17 -12Q0 -22 17 -12Q24 4 17 18Q0 27 -17 18Q-24 4 -17 -12Z','#ff6a4a',4)+P('M-7 -15Q-11 3 -7 21M7 -15Q11 3 7 21','none',2)+P('M-9 -18H9V-12H-9ZM-9 18H9V24H-9Z','#ffd75e',3)+L('M0 25V36','#ffd75e',4)}</g>`;
const DECOSVG={
 lanternes:()=>L('M-150 -128Q-96 -84 -58 -150M58 -150Q96 -84 150 -128','#4a2a1a',4)+[[-132,-82],[-98,-68],[98,-68],[132,-82]].map(([x,y])=>LANT(x,y,.95)).join('')+LANT(-128,-2,1.1)+LANT(128,-2,1.1),
 fanions:()=>L('M-146 -150Q-70 -96 0 -196Q70 -96 146 -150','#4a2a1a',4)+[[-128,-139],[-100,-126],[-68,-128],[-38,-152],[38,-152],[68,-128],[100,-126],[128,-139]].map(([x,y],i)=>P(`M${x-13} ${y}H${x+13}L${x} ${y+30}Z`,['#ff6b5a','#ffe066','#5cc8ff','#7be08a'][i%4],3)).join(''),
 cerisiers:()=>[-138,138].map(x=>`<g transform="translate(${x},8)">${P('M-8 4Q-4 -40 -12 -70L0 -58L10 -74Q4 -36 9 4Z','#7a4a34')+C(-26,-84,27,'#ff9ac0')+C(24,-88,29,'#ffb3d1')+C(0,-112,31,'#ffc7dd')+[[-30,-90],[-6,-120],[18,-82],[30,-100],[2,-94]].map(([a,b])=>C(a,b,5,'#fff0f6',0)).join('')}</g>`).join(''),
 statues:()=>[-136,136].map(x=>`<g transform="translate(${x},-22)">${PANDASTONE()}</g>`).join(''),
 lucioles:()=>`<circle cx="104" cy="-222" r="42" fill="#fff6c9" opacity=".28"/>`+P('M112 -252A32 32 0 1 0 132 -200A25 25 0 0 1 112 -252Z','#fff2b0',4)+[[-132,-40],[-116,-150],[-70,-214],[62,-230],[140,-110],[128,-20],[-44,18],[52,20]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="13" fill="#f6ff9a" opacity=".35"/><circle cx="${x}" cy="${y}" r="5" fill="#fbffc9"/>`).join('')};
const decorSprite=id=>sprite('dc_'+id,[-170,-295,340,340],DECOSVG[id],.98);
