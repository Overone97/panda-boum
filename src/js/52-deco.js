// Dessin des décorations dans le jeu
const bit=(id,x,y,o)=>{const d=DEC[id];part({k:'deco',d:d.s,c:pick(d.c),x,y,s:rand(.7,1.15),r:rand(-.6,.6),...o})};
const drawBit=(p,a)=>draw(once('bi'+p.d+p.c,64,64,g=>{const q=new Path2D(SHAPE[p.d]);g.lineWidth=2.5;g.strokeStyle='rgba(42,22,38,.45)';g.stroke(q);g.fillStyle=p.c;g.fill(q)}),p.x,p.y,p.s,p.s,p.r,Math.min(1,a*6,(1-a)*2.2));
// L'aura est posée au sol, sous le panda ; quelques formes montent doucement
function decoUnder(p,x,y,dt){
  const a=decoOn('aura'),t=decoOn('trace');if(p.foe)return;
  if(a){cx.globalAlpha=.42+.1*Math.sin(G.time*2.4+p.i);cx.fillStyle=a.c[0];cx.beginPath();cx.ellipse(x,y+3,46,15,0,0,7);cx.fill();cx.globalAlpha=.55;cx.strokeStyle=a.c[1];cx.lineWidth=3.5;cx.stroke();cx.globalAlpha=1;
    if((p.au=(p.au||0)-dt)<=0){p.au=S.opt.fx?rand(.28,.5):1;const q=Math.random()*6.3;bit(a.id,x+Math.cos(q)*44,y-10+Math.sin(q)*12,{vy:rand(-70,-40),vx:rand(-10,10),vr:rand(-1,1),life:1.3,s:rand(.65,1)})}}
  if(t&&p.run&&(p.tr=(p.tr||0)-dt)<=0){p.tr=S.opt.fx?.13:.4;bit(t.id,x-p.face*14+rand(-8,8),y-rand(0,16),{vy:rand(-26,-8),vr:rand(-1.5,1.5),life:.75})}
}
const boumFx=(x,y)=>{const d=decoOn('boum');if(d)for(let i=0;i<8;i++)bit(d.id,x+rand(-16,16),y-rand(30,150),{vx:rand(-230,230),vy:rand(-420,-160),g:820,vr:rand(-6,6),life:.9,s:rand(.8,1.4)})};
// Danses : seulement après une victoire, arme rangée, sans jamais bouger l'écran
const DANCE=4.2,startDance=()=>{if(decoOn('danse'))R.dance=DANCE};
// Les vraies danses, pour un panda articulé : elles commencent sur le premier temps, chacun une fraction de seconde après son voisin
const DNOUV={bond:'tambour',balance:'pousse',ola:'pousse',toupie:'wok',salto:'tambour'};
function danceMar(p){
  const d=decoOn('danse'),k=p.wearOf||wearOf(p.i);if(!(R.dance>0)||!d||p.foe||p.stun>0||!marPlanche(k,1))return null;
  const id=R.danse||DNOUV[d.id],t=DANCE-R.dance-p.i*.05;return t<0?null:dansePose(id,Math.min(t*DANSES[id].bpm/60,DANSES[id].n-.3));
}
function danceOf(p){
  const d=decoOn('danse');if(!(R.dance>0)||!d||p.foe||p.stun>0)return null;
  const t=Math.min(1.9,DANCE-R.dance),e=Math.min(1,t*5,(1.9-t)*5),o={y:0,r:0,sx:1};
  if(d.id==='bond')o.y=Math.abs(Math.sin(t*8))*24*e;
  else if(d.id==='balance'){o.r=Math.sin(t*7)*.2*e;o.y=Math.abs(Math.cos(t*7))*7*e}
  else if(d.id==='ola'){const q=clamp((t-p.i*.16)%.95/.45,0,1);o.y=Math.sin(q*Math.PI)*46}
  else if(d.id==='toupie'){o.sx=Math.cos(Math.min(1,t/1.5)*Math.PI*6);o.y=8*e}
  else{const q=clamp((t-.1-p.i*.08)/.8,0,1);o.y=Math.sin(q*Math.PI)*84;o.r=q*q*(3-2*q)*6.2832}
  return o;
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
