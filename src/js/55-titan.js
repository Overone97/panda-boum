// Le Titan à l'écran : une marionnette de pâte. Chaque morceau tourne autour de son articulation, les poings partent frapper seuls.
const TOUT_TITAN=['salle',...TPIECES.map(p=>'tt_i_'+p[0]),'salle_av',...['halo','dos','torse','tete','cri','brasg','brasd','avantg','avantd'].map(k=>'tt_'+k),...TPIECES.map(p=>'tt_p_'+p[0])];
// Repère fils : on tourne de r autour du point (px, py), puis on décale
const fils=(m,px,py,r=0,dx=0,dy=0,k=1)=>{const c=Math.cos(r)*k,s=Math.sin(r)*k,x=px+dx-(px*c-py*s),y=py+dy-(px*s+py*c),C=Math.cos(m.r)*m.s,Q=Math.sin(m.r)*m.s;return {x:m.x+x*C-y*Q,y:m.y+x*Q+y*C,r:m.r+r,s:m.s*k}};
const piece=(k,m,a=1)=>{const s=pate('tt_'+k);if(s)draw(s,m.x,m.y,m.s,m.s,m.r,a)};
const FB=[295,34];                                     // le dessous du poing droit, depuis le pied
const doux=q=>q<=0?0:q>=1?1:q*q*(3-2*q);
// Où est l'avant-bras s (-1 ou 1) : posé, levé, abattu ou de retour
function poingPose(m,s){
  const T=G.ti,p=T.poings.find(o=>o.s===s);if(!p){const a=G.atk&&G.atk.st==='charge'?1:0,r=T.leve=((T.leve||0)+(a-(T.leve||0))*Math.min(1,R.dt*5));const H=T.hum,c=H&&H.cogne&&H.cogne.s===s?H.cogne.t:0,w=c<.75?doux(c/.75):1-Math.pow((c-.75)/.25,2),k=H?H.cri*(1-r):0;return fils(m,s*FB[0],FB[1],-s*(.05*r+.05*w+.06*k),s*(8*r+10*k),-46*r-58*w-30*k)}
  const X=toX(p.u)-m.x-s*FB[0],Y=toY(p.u,p.v)-m.y-FB[1],e=1-p.t/p.d,K=p.moitie?.52:.24;let q,h,k=1;
  if(p.st==='leve'){q=doux(e*2.1);const E=p.moitie?.88:.84;h=e<E?doux(e*1.7)*560:560*(1-Math.pow((e-E)/(1-E),2));k=1+K*q}
  else if(p.st==='pose'){q=1;h=0;k=(1+K)*(1+.05*Math.max(0,1-e*9))}
  else{q=1-doux(e);h=Math.sin(e*Math.PI)*170;k=1+K*q}
  return {...fils(m,s*FB[0],FB[1],s*.16*Math.sin(Math.min(1,h/560)*1.57),X*q,Y*q-h,k),q,h};
}
function ombre(x,y,rx,a){cx.globalAlpha=a;cx.fillStyle='#120a1e';cx.beginPath();cx.ellipse(x,y,rx,rx*.36,0,0,7);cx.fill();cx.globalAlpha=1}
function drawSalle(){
  const y=toY(G.cu,20),x=toX(G.cu),s=pate('salle'),q=Math.max(1,WW/1040);if(cx.aplat)cx.aplat('#1c1430');else{cx.fillStyle='#1c1430';cx.fillRect(0,0,WW,R.WH)}
  if(s){const v=s.vb,h=Math.max(1,(R.WH-y)/(v[3]+v[1]),y/-v[1]);cx.drawImage(s.c,x+v[0]*q,y+v[1]*h,v[2]*q,v[3]*h)}
}
// Le corps, dessiné avant les pandas ; un poing en train de frapper est trié avec eux
function drawTitan(t){
  const T=G.ti;if(!T)return;titanHumeur(T,t);const x=toX(t.u),y=toY(t.u,20);T.haut=($('#chrono').offsetTop+$('#chrono').offsetHeight)/R.k-y;const a=G.atk,st=a&&a.st,g=G.time,age=g-t.born,son=st==='sonne',ch=st==='charge',R_=T.pose=T.pose||{t:0,c:0};
  R_.t+=((son?1:0)-R_.t)*Math.min(1,R.dt*7);R_.c+=((ch?1:0)-R_.c)*Math.min(1,R.dt*5);const mo=mou(t,.01),z=1,H=T.hum,rg=H.rage,so=Math.sin(H.souffle),cri=H.cri,bat=H.abat;
  const fin=T.mort?Math.min(1,(g-T.mort)/1.7):0,m={x:x+(fin?Math.sin(g*38)*7*(1-fin):0),y:y+fin*fin*760,r:fin*fin*.1,s:z},o=n=>n>=T.p,P=(k,q)=>{const i=TPIECES.findIndex(p=>p[0]===k);if(o(i))piece('p_'+k,q)};
  const inn=Math.max(0,1-age/.9),torse=fils(m,0,-90,Math.sin(g*1.1)*.012+R_.t*.03*Math.sin(g*2)+H.look*.022+H.vers*.05,H.look*8+H.vers*16,so*(5+4*rg)+R_.t*20-R_.c*16-cri*20+bat*26+inn*inn*420,1+mo*.6+so*.006+cri*.02);
  const halo=fils(torse,0,-560,Math.sin(g*.5)*.05+R_.t*.12,0,Math.sin(g*1.3+1)*6-R_.c*22-cri*16);
  piece('halo',halo);piece('dos',fils(torse,0,-300,Math.sin(g*1.1+.6)*.012));piece('torse',torse);P('plastron',torse);
  // Le cœur d'ambre bat quand le plastron est tombé, et s'emballe quand il est sonné
  if(!o(4)||son){const b=.5+.5*Math.sin(g*(son?14:5)),h=fils(torse,0,-345,0);cx.globalAlpha=.25+.3*b;cx.fillStyle='#ffb84a';cx.beginPath();cx.arc(h.x,h.y-4,52+16*b,0,7);cx.fill();cx.globalAlpha=1}
  const tete=fils(torse,0,-425,Math.sin(g*.9)*.018+R_.t*(.13+.05*Math.sin(g*3))-H.look*.05-cri*.03*Math.sin(g*5),R_.t*14+H.look*22,Math.sin(H.souffle+.6)*4+R_.t*26-R_.c*12-cri*16+bat*18+rg*6,1+cri*.05);
  const av=pate('salle_av');
  for(const s of [-1,1]){const n=s<0?'g':'d',bras=fils(torse,s*242,-398,-s*(.014*so+.05*R_.c+.07*cri)+s*R_.t*.03-(H.leve===s?s*.1*H.haut:0),0,-so*(3+3*rg)-(H.leve===s?26*H.haut:0));piece('bras'+n,bras);P('epaule'+n,bras)}
  piece(ch||son||cri>.15||H.haut>.55?'cri':'tete',tete);P('casque',tete);if(!son)regard(tete,rg,cri,g);
  if(av)draw(av,x,y);if(fin>.75)return;
  for(const s of [-1,1]){const p=T.poings.find(p=>p.s===s);if(p)continue;const q=poingPose(m,s);if(!fin)ombre(x+s*FB[0],y+FB[1]-6,135,.42);else cx.globalAlpha=1;avantBras(q,s)}
}
// Son humeur : il suit la bande des yeux, souffle plus fort à chaque pièce perdue, rugit, et frappe le sol d'impatience
function titanHumeur(T,b){
  const H=T.hum=T.hum||{souffle:0,look:0,vers:0,rage:0,cri:0,criT:0,abat:0,haut:0,leve:0,impat:3,vap:1.5},d=Math.min(.05,R.dt),v=k=>Math.min(1,d*k),a=G.atk,son=a&&a.st==='sonne';
  const fin=G.over?0:G.timer<8?.25:0,rage=Math.min(1,T.p/6*.8+fin);H.rage+=(rage-H.rage)*v(1.5);
  H.souffle+=d*(2.1+2.4*H.rage);H.look+=((son||!G.mid?0:clamp((G.mid.u-G.cu)/260,-1,1))-H.look)*v(3.5);
  if(!H.vu&&G.time-b.born>.95){H.vu=true;H.criT=2.1;sfx('hurle',2)}
  H.criT-=d;H.cri+=((H.criT>0&&!son?1:0)-H.cri)*v(H.criT>0?11:5);H.abat+=(0-H.abat)*v(5);
  const p=T.poings.find(p=>p.st==='leve'),e=p?1-p.t/p.d:0;if(p)H.leve=p.s;H.haut+=((p&&e<.86?doux(e*1.7):0)-H.haut)*v(p?9:14);H.vers+=((p?(e<.86?-.6:1)*p.s:0)-H.vers)*v(e>.86?16:5);
  // Le rugissement part de la bouche, en anneaux
  const X=toX(b.u)+H.look*28,Y=toY(b.u,20)-330;if(H.cri>.5&&(H.onde=(H.onde||0)-d)<0){H.onde=.17;part({k:'ring',x:X,y:Y,s:330,c:H.rage>.5?'#ff9a5c':'#ffe9c4',life:.55,w:9})}
  // La vapeur sort du nez, de plus en plus souvent
  if((H.vap-=d)<0&&!son){H.vap=2.4-1.7*H.rage;for(const s of [-1,1])for(let i=0;i<2;i++)puff(X+s*(34+i*16),Y-4+i*8,13+6*H.rage,H.rage>.5?'#ffcfae':'#e6dcf2',.6)}
  // Au repos, un poing cogne le sol : juste de la poussière, sans danger
  if(!T.poings.length&&!a&&!G.over&&(H.impat-=d)<0){H.impat=2.6-1.2*H.rage;H.cogne={s:Math.random()<.5?-1:1,t:0}}
  if(H.cogne){const c=H.cogne;c.t+=d/.5;if(T.poings.length||a)H.cogne=null;else if(c.t>=1){const x=toX(b.u)+c.s*FB[0],y=toY(b.u,20)+FB[1];for(let i=0;i<5;i++)puff(x+rand(-110,110),y-6,20,'#8d82a8',.55);H.cogne=null}}
}
// Des braises dans les yeux : ambre au calme, rouge quand il enrage
function regard(m,rg,cri,g){
  const c=rg>.5?'#ff4a1e':'#ffa62e';for(const s of [-1,1]){const h=fils(m,s*46,-373),b=.5+.5*Math.sin(g*(3+6*rg)+s*.4);cx.fillStyle=c;cx.globalAlpha=(.14+.2*rg+.14*cri)*(.7+.3*b);cx.beginPath();cx.arc(h.x,h.y,30+12*rg+10*cri,0,7);cx.fill();cx.globalAlpha*=1.7;cx.beginPath();cx.arc(h.x,h.y,16+5*rg,0,7);cx.fill()}cx.globalAlpha=1;
}
function avantBras(q,s){const n=s<0?'g':'d';piece('avant'+n,q);if(TPIECES.findIndex(p=>p[0]==='gant'+n)>=G.ti.p)piece('p_gant'+n,q)}
// La moitié de salle visée rougit depuis le bord, et des chevrons montrent le côté sûr
function drawMoitie(p,e){
  const c=toX(G.cu),s=p.s,y0=toY(G.cu,20)+165,y1=y0+470,w=WW/2+30;
  if(p.st!=='leve'){if(p.st==='pose')ombre(toX(p.u),toY(p.u,p.v),235,.5);return}
  const q=Math.min(1,e*5),a=q*(.2+.06*Math.sin(G.time*10));cx.save();cx.globalAlpha=a;cx.fillStyle='#ff3a1e';cx.fillRect(s<0?c-w:c,y0,w,y1-y0);
  cx.globalAlpha=q*.24;const f=w*Math.min(1,e*1.08);cx.fillRect(s<0?c-w:c+w-f,y0,f,y1-y0);
  cx.globalAlpha=q;cx.strokeStyle=e>.6?'#ff6a4a':'#fff4d8';cx.lineWidth=9;cx.lineCap='round';for(let y=y0+8;y<y1;y+=52){cx.beginPath();cx.moveTo(c,y);cx.lineTo(c,Math.min(y1,y+28));cx.stroke()}
  cx.strokeStyle='#fff4d8';cx.lineWidth=13;const t=(G.time*1.7)%1;for(let i=0;i<3;i++){const x=c-s*(56+((i+t)%3)*62),y=(y0+y1)/2;cx.globalAlpha=q*.85*Math.sin(((i+t)%3)/3*Math.PI);cx.beginPath();cx.moveTo(x+s*20,y-42);cx.lineTo(x-s*20,y);cx.lineTo(x+s*20,y+42);cx.stroke()}
  cx.restore();cx.globalAlpha=1;ombre(toX(p.u),toY(p.u,p.v),110+120*e,.2+.3*e);
}
// Le rond au sol prévient où le poing va tomber ; il se remplit jusqu'à l'impact
function drawCible(p){
  const x=toX(p.u),y=toY(p.u,p.v),e=1-p.t/p.d,r=TITAN.rayon;if(p.moitie){drawMoitie(p,e);return}
  if(p.st==='leve'){const q=Math.min(1,e*4);cx.globalAlpha=.3*q;cx.fillStyle='#ff4a2e';cx.beginPath();cx.ellipse(x,y,r*e,r*.8*e,0,0,7);cx.fill();cx.globalAlpha=q;cx.strokeStyle=e>.6?'#ff6a4a':'#fff4d8';cx.lineWidth=9;cx.lineCap='round';for(let i=0;i<12;i++){const t=G.time*.9+i*.5236;cx.beginPath();cx.ellipse(x,y,r,r*.8,0,t%6.283,t%6.283+.3);cx.stroke()}cx.globalAlpha=1;ombre(x,y,90+90*e,.25+.3*e)}
  else if(p.st==='pose')ombre(x,y,190,.5);
}
function drawPoing(p){const m={x:toX(G.cu),y:toY(G.cu,20),r:0,s:1};avantBras(poingPose(m,p.s),p.s)}
// Par-dessus tout : les runes à toucher et les pièces d'armure qui tombent
function drawTitanHaut(){
  const T=G.ti;if(!T)return;const X=toX(G.cu),Y=toY(G.cu,20);
  for(const f of T.fall){const q=G.time-f.at;if(q>2.6)continue;const P=TCHUTE[f.k],y0=Y+P[1],sol=Y+150,v=-360,t=Math.min(q,2);let y=y0+v*t+900*t*t,rb=0;if(y>sol){const t1=(360+Math.sqrt(129600+3600*(sol-y0)))/1800,u=t-t1;rb=1;y=u<.5?sol-Math.max(0,300*u-600*u*u):sol}
    const s=pate('tt_i_'+f.k),b=PATE['tt_i_'+f.k];if(!s)continue;const cxp=b[0]+b[2]/2,cyp=b[1]+b[3]/2,ro=(P[0]<0?-1:1)*Math.min(q,.9)*1.1,x=X+cxp+(P[0]<0?-1:P[0]>0?1:.4)*Math.min(q,1)*70,c=Math.cos(ro),i=Math.sin(ro);
    draw(s,x-(cxp*c-cyp*i),y-(cxp*i+cyp*c),1,1,ro,Math.min(1,(2.6-q)*2.5))}
  for(const r of T.runes){
    const e=1-r.t/r.d,z=(e<.12?.4+e*5:1+.05*Math.sin(G.time*9))*(r.gros?1.25:1),x=X+r.x,y=Y+r.y,a=Math.min(1,r.t*5);
    cx.globalAlpha=a;cx.fillStyle='rgba(28,14,40,.55)';cx.beginPath();cx.arc(x,y,62*z,0,7);cx.fill();
    drawBead(x,y,46*z,r.gros?'#ffb02e':'#35c9a0');cx.globalAlpha=a;star(x,y,27*z,'#fffbe8',G.time*1.4,4,.38);
    // L'anneau se resserre : il reste ce temps-là pour toucher
    cx.strokeStyle=r.gros?'#ffe08a':'#c9ffe9';cx.lineWidth=8;cx.beginPath();cx.arc(x,y,(58+56*(1-e))*z,0,7);cx.stroke();cx.globalAlpha=1;
  }
  if(!T.poings.some(p=>p.st==='leve')&&S.titN<2&&T.runes[0])ecrit(tr('Touche les runes !'),WW/2,Y+120,38,'#ffffff');
  const p=T.poings.find(p=>p.st==='leve');if(p&&S.titN<3)ecrit(tr(p.moitie?'Change de côté !':'Glisse le doigt pour esquiver !'),WW/2,Y+120,36,'#ffffff');
}
const TCHUTE={gantg:[-300,-150],gantd:[300,-150],epauleg:[-250,-430],epauled:[250,-430],plastron:[0,-340],casque:[0,-600]};
function titanFx(e){
  if(!G.ti&&e.t!=='titanFin')return false;const x=e.u===undefined?0:toX(e.u),y=e.u===undefined?0:toY(e.u,e.v),X=toX(G.cu),Y=toY(G.cu,20);
  switch(e.t){
    case 'titan':banner(G.ti.w.trial?'Le Titan des Guildes':'Titan niveau '+G.ti.w.lv,'Faiblesse : '+TFAIBLE[G.ti.w.weak].map(t=>WTYPES[t].f).join(', '),'#ffd257');sfx('boss');return true;
    case 'rune':sfx('ui');return true;
    case 'runeOk':burst(x,y,24,e.gros?['#ffb02e','#fff0b0']:['#35c9a0','#c9ffe9','#ffffff'],560,{s:9});part({k:'ring',x,y,s:150,c:e.gros?'#ffe08a':'#c9ffe9',life:.35,w:14});sfx('jade');return true;
    case 'leve':if(e.moitie&&G.ti.hum)G.ti.hum.criT=.55;sfx('charge');sfx('hurle',0);return true;
    case 'ecrase':if(G.ti.hum){G.ti.hum.abat=e.moitie?1:.6;if(e.n){G.ti.hum.criT=.8;sfx('hurle',0)}}if(e.moitie){for(let i=0;i<14;i++)puff(x+rand(-170,170),y+rand(-150,150),40,'#8d82a8',.9);part({k:'ring',x,y,s:520,c:'#ffb27a',life:.5,w:22})}burst(x,y-10,34,['#8a97a8','#66718a','#cfc4ff','#e8a838'],760,{s:12,life:.8});for(let i=0;i<9;i++)puff(x+rand(-150,150),y+rand(-20,30),34,'#8d82a8',.8);for(let i=0;i<2;i++)part({k:'ring',x,y,s:230+i*120,c:i?'#ffd9a0':'#fff',life:.35+i*.12,w:16});sfx('boom',9);sfx('stun');return true;
    case 'piece':{const [,n]=TPIECES.find(p=>p[0]===e.k),P=TCHUTE[e.k];if(G.ti.hum)G.ti.hum.criT=e.n===6?2.1:1.4;sfx('hurle',e.n===6?2:1);burst(X+P[0],Y+P[1],46,['#ffd873','#e8a838','#fff6d8','#66718a'],820,{s:12,life:1});part({k:'ring',x:X+P[0],y:Y+P[1],s:260,c:'#ffe08a',life:.5,w:20});G.ti.dit=[tr(n+(/^[ÉC]/.test(n)?' brisée !':' brisé !')),G.time];sfx('contre',0);sfx('win');return true}
    case 'titanMort':{if(G.ti.hum)G.ti.hum.criT=2.2;sfx('hurle',2);sfx('boom',9);banner('Titan vaincu !','','#ffd257');for(let i=0;i<4;i++){burst(X+rand(-260,260),Y-rand(100,560),40,['#8a97a8','#66718a','#ffd873','#fff6d8'],900,{s:13,life:1.2});part({k:'ring',x:X,y:Y-300,s:300+i*160,c:i%2?'#ffe08a':'#fff',life:.5+i*.15,w:20})}for(let i=0;i<16;i++)puff(X+rand(-330,330),Y+rand(-40,60),46,'#8d82a8',1.2);return true}
    case 'titanFin':sfx('win');startDance();return true;
  }
  return false;
}
// Bandeau du combat : la vie qui reste au Titan, mes dégâts, mon élan, les pièces d'armure
function titanHud(){
  const T=G.ti,e=$('#titan');if(!T)return;const w=T.w,vie=1-guildeEnDirect()/w.hp;
  if(e._w!==w){e._w=w;e.innerHTML=trHTML(`<div class="tnom o">${w.trial?'Combat d\'essai':'Titan niveau '+w.lv}</div><div class="tb pv">${icon('titan')}<div><i></i>${TPIECES.map(()=>'<em></em>').join('')}</div><b></b></div>
    <div class="tdeg"><b class="o"></b><small class="o">Tes dégâts</small></div><div class="telan"><b class="o"></b><i></i></div>`)}
  const q=s=>e.querySelector(s);q('.pv i').style.transform=`scaleX(${vie})`;set(q('.pv b'),fmt(Math.round(w.hp*vie)));set(q('.tdeg b'),fmt(Math.round(T.dmg)));
  // Les repères des pièces d'armure sur la barre, et l'annonce d'une pièce brisée sous mes dégâts : rien ne passe devant le Titan
  e.querySelectorAll('.pv em').forEach((m,i)=>{m.style.left=(1-TPIECES[i][2])*100+'%';cls(m,'ko',i<T.p)});const dit=T.dit&&G.time-T.dit[1]<2.2;set(q('.tdeg small'),dit?T.dit[0]:tr('Tes dégâts'));cls(q('.tdeg small'),'dit',!!dit);
  set(q('.telan b'),'Élan ×'+vir(elanMult().toFixed(1)));q('.telan i').style.transform=`scaleX(${T.elan/TITAN.elan})`;cls(q('.telan'),'fort',T.elan>6);
}
const pieceIco=k=>{const b=PATE['tt_i_'+k];return b?`<img src="${pateUrl('tt_i_'+k)}" alt="" draggable="false">`:''};
Object.assign(EN,{'Titan vaincu !':'Titan defeated!','Titan niveau #':'Titan level #','Le Titan des Guildes':'The Guild Titan','Touche les runes !':'Tap the runes!','Colère du Titan':'Titan\'s wrath','Tes dégâts':'Your damage','Élan ×#':'Momentum ×#','Un cadeau pour toute la guilde !':'A gift for the whole guild!','En vraie chasse : un cadeau pour toute la guilde':'In a real hunt: a gift for the whole guild',
 'Gantelet gauche':'Left gauntlet','Gantelet droit':'Right gauntlet','Épaulière gauche':'Left pauldron','Épaulière droite':'Right pauldron','Plastron':'Breastplate','Couronne':'Crown',
 'Change de côté !':'Switch sides!','Gantelet gauche brisé !':'Left gauntlet broken!','Gantelet droit brisé !':'Right gauntlet broken!','Épaulière gauche brisée !':'Left pauldron broken!','Épaulière droite brisée !':'Right pauldron broken!','Plastron brisé !':'Breastplate broken!','Couronne brisée !':'Crown broken!'});
