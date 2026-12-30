// Dessin des attaques de boss : la boule qui se charge, son vol, et ce qui arrive aux pandas. Rien ne tremble : tout grossit, tourne ou tombe.
const orbePX=b=>{if(b.titan){const [x,y]=orbeXY(b);return [toX(b.u)+x,toY(b.u,b.v)+y]}const [x,y]=orbeXY(b),X=toX(b.u)+x,Y=toY(b.u,b.v)+y;return [clamp(X,110,WW-110),Math.max((R.top+70)/Z,Y)]};
// Image de l'attaque : il se cabre, tient la pose, puis lance
function poseAtk(a){
  if(a.st==='charge'){const e=a.dur-a.t;return e<.6?Math.floor(e/.1):5+[0,1,2,1][Math.floor((e-.6)*5)%4]}
  if(a.st==='vol'){const e=a.dur-a.t;return e<.09?8:e<.42?9:e<.62?10:11}
  return -1;
}
// Les boss sans planche d'attaque se penchent en arrière, puis vers l'avant : [étirement, inclinaison, avancée]
function elanAtk(a){
  if(a.st==='charge'){const q=Math.min(1,(a.dur-a.t)/.7),s=q*q*(3-2*q);return [.05*s,.11*s,20*s]}
  if(a.st==='vol'){const e=(a.dur-a.t)/a.dur,s=Math.sin(Math.min(1,e*1.25)*Math.PI);return [-.05*s,-.14*s,-46*s]}
  return [0,0,0];
}
function dragonAtk(t,x,y,z,inn){
  const a=G.atk;if(!a||a.b!==t||t.hp<=0)return false;
  if(a.st==='sonne'){const s=allure(t.lvl?'dg_'+dragonForm(t.lvl):'b_'+t.boss+(t.nuit?'_n':''));if(!s)return false;const q=Math.min(1,(ATKR.sonne-a.t)*4,a.t*4);if(s.vb[5])drawCase(s,3,x,y,z*(1+.03*q),z*(1-.05*q),.07*q);else draw(s,x,y,z*(1+.03*q),z*(1-.05*q),.07*q);return true}
  if(a.st==='attend')return false;
  if(t.lvl){const s=PATE['dg_'+dragonForm(t.lvl)+'a_p']&&pate('dg_'+dragonForm(t.lvl)+'a_p');if(s){drawCase(s,poseAtk(a),x,y,z,z*inn,0);return true}}
  const s=allure(t.lvl?'dg_'+dragonForm(t.lvl):'b_'+t.boss+(t.nuit?'_n':'')),[k,r,d]=elanAtk(a);if(!s)return false;
  if(s.vb[5])drawCase(s,3,x+d,y,z*(1-k),z*(1+k)*inn,r);else draw(s,x+d,y,z*(1-k),z*(1+k)*inn,r);return true;
}
// Au sol : un rond cousu de fil sous chaque panda visé
function drawMarques(){
  const a=G.atk;if(!a||a.st!=='charge'&&a.st!=='vol')return;const c=ATK[a.k][4],q=a.st==='charge'?Math.min(1,(a.dur-a.t)*2.5):1;
  const L=a.st==='vol'?a.pts:a.cible.filter(p=>G.pandas.includes(p)).map(p=>pandaAt(p));
  for(const m of L){const x=toX(m.u),y=toY(m.u,m.v)+2,r=(a.st==='vol'?66:62+12*(1-q))*(.7+.3*q);cx.globalAlpha=.3*q;cx.fillStyle=c[0];cx.beginPath();cx.ellipse(x,y,r,r*.42,0,0,7);cx.fill();cx.globalAlpha=q;cx.strokeStyle='#fff4d8';cx.lineWidth=6;cx.lineCap='round';for(let i=0;i<9;i++){const t=G.time*.8+i*.698;cx.beginPath();cx.ellipse(x,y,r,r*.42,0,t%6.283,t%6.283+.38);cx.stroke()}}
  cx.globalAlpha=1;
}
function drawAttaque(){
  const a=G.atk;if(!a)return;for(const p of G.pandas)if(p.ko)drawKoHaut(p);const A=a.k===undefined?null:ATK[a.k];
  if(a.st==='charge'){
    const [x,y]=orbePX(a.b),e=a.dur-a.t,q=e/a.dur,s=pate('at_b'+a.k),h=Math.max(0,1-(G.time-(a.coup||-9))*7),z=(.4+1.05*Math.min(1,q*1.5))*(1-.16*h);
    if(Math.random()<.5){const t=Math.random()*6.283,d=rand(110,170);part({k:'dot',x:x+Math.cos(t)*d,y:y+Math.sin(t)*d,vx:-Math.cos(t)*d*2.4,vy:-Math.sin(t)*d*2.4,c:pick(A[4]),s:rand(5,10),life:.4})}
    cx.lineCap='round';cx.lineWidth=13;cx.strokeStyle='rgba(58,36,24,.55)';cx.beginPath();cx.arc(x,y,88,0,7);cx.stroke();
    cx.lineWidth=9;cx.strokeStyle=q>.7?'#ff5a3a':'#ffd257';cx.beginPath();cx.arc(x,y,88,-1.571,-1.571+6.283*q);cx.stroke();
    if(s)draw(s,x,y,z,z,a.k===4?Math.sin(G.time*5)*.16:G.time*.9);
    // Une perle par coup à donner : elles s'éteignent une à une
    for(let i=0;i<a.need;i++){const t=-1.571+i*6.283/a.need,on=i>=a.tap;cx.fillStyle=BROWN;cx.beginPath();cx.arc(x+Math.cos(t)*112,y+Math.sin(t)*112,on?11:7,0,7);cx.fill();if(on){cx.fillStyle='#fff4d8';cx.beginPath();cx.arc(x+Math.cos(t)*112,y+Math.sin(t)*112,7.5,0,7);cx.fill()}}
    const X=clamp(x,250,WW-250);ecrit(tr(a.nom),X,y+166,40,A[4][1]);if((S.atkN||0)<5)ecrit(tr('Tape la boule pour la casser !'),X,y+204,29,'#ffffff');
  }else if(a.st==='vol'){
    const e=1-a.t/a.dur,s=pate('at_b'+a.k),o=toX(a.from.u),w=toY(a.from.u,a.from.v);
    if(A[2]===9){const h=1-e;if(s)draw(s,o+(WW*.4-o)*e,w-120*Math.sin(e*3.14),1.35+e*.5,1.35+e*.5,0,Math.min(1,h*4))}
    else for(const m of a.pts){const x1=toX(m.u),y1=toY(m.u,m.v)-(a.k===4?230:50),x=o+(x1-o)*e,y=w+(y1-w)*e-Math.sin(e*Math.PI)*120;if(s)draw(s,x,y,1.15-.3*e,1.15-.3*e,a.k===4?-.5*Math.sin(e*3.1):-e*9);if(Math.random()<.7)puff(x,y,13,pick(A[4]),.35)}
    if((S.atkN||0)<5&&A[2]!==9)ecrit(tr('Glisse le doigt pour esquiver !'),WW/2,toY(G.cam,0)+330,32,'#ffffff');
  }else if(a.st==='sonne'){
    const x=toX(a.b.u),y=toY(a.b.u,a.b.v)-(a.b.titan?330:430);for(let i=0;i<4;i++){const t=G.time*3.4+i*1.571;star(x-60+Math.cos(t)*95,y+Math.sin(t)*26,21,'#ffe066',t)}
  }
}
// Derrière ou devant le panda pris. avant = false : avant de dessiner le panda
const koAge=p=>G.time-p.ko.at;
const cloche=p=>p.ko&&p.ko.k===4&&koAge(p)>.16;
function drawKo(p,x,y){
  const k=p.ko,e=koAge(p),h=Math.max(0,1-(G.time-(k.coup||-9))*6),pop=e<.12?.3+e*7:e<.24?1.14-(e-.12)*1.17:1,fin=k.t<.8?.5+.5*Math.min(1,k.t*2):1,z=pop*(1-.07*h),A=ATK[k.k];
  if(k.k===0||k.k===5){const s=pate('at_p'+k.k);if(s)draw(s,x,y+(k.k?8:14),z,z,0,k.k===5?.74*fin:fin)}
  else if(k.k===4){const s=pate('at_p4'),f=e<.16?1-e/.16:0,q=e>.16?Math.max(0,1-(e-.16)*5)*.16:0;if(s)draw(s,x,y+12-f*f*300,(1+q)*(1-.05*h),(1-q)*(1-.05*h),h*.1+(e>.16?Math.max(0,.09-(e-.16)*.16)*Math.sin(e*13):0),fin)}
  else if(k.k===2){const s=pate('at_tour');if(s)draw(s,x,y-146,.78,.34,0,fin);for(let i=0;i<3;i++){const t=G.time*5+i*2.094;star(x+Math.cos(t)*44,y-146+Math.sin(t)*13,14,'#ffe066',t)}
    if(e<.26){const b=pate('at_eclair');if(b)draw(b,x+12,y-190,1.5,1.9,0,Math.min(1,(.26-e)*8))}}
}
// Par-dessus toute la bande : ce qui flotte, le temps qui reste et le conseil
function drawKoHaut(p){
  const k=p.ko,a=pandaAt(p),x=toX(a.u),y=toY(a.u,a.v),A=ATK[k.k];
  if(k.k===3){const s=pate('at_z');if(s)for(let i=0;i<3;i++){const t=(G.time*.55+i/3)%1;draw(s,x-(p.face||1)*70+t*40+Math.sin(t*6+i)*9,y-60-t*105,.9+t*.9,.9+t*.9,Math.sin(t*5+i)*.22,Math.min(1,t*5,(1-t)*3))}}
  else if(k.k===1){const s=pate('at_flamme'),F=p.face||1;if(s)for(let i=0;i<3;i++){const f=1+.16*Math.sin(G.time*17+i*2.4);draw(s,x+(40+i*25)*F,y-66-i*5,1.5-.3*i,(1.9-.35*i)*f,1.4*F)}if(Math.random()<.3)puff(x-10*F,y-128,12,'#d9cfc4',.6)}
  if(k.k!==2){const w=74,Y=y+(k.k===4?34:30);cx.fillStyle='rgba(58,36,24,.75)';rr(x-w/2-3,Y-3,w+6,15,8);cx.fillStyle=A[4][1];rr(x-w/2,Y,Math.max(8,w*k.t/k.d),9,5)}
  if((S.atkN||0)<6&&G.pandas.find(q=>q.ko)===p&&k.k!==2)ecrit(tr('Tape-le pour le libérer !'),clamp(x,200,WW-200),y-(k.k===4?178:190),28,'#ffffff');
}
const ATKPICS=k=>['at_b'+k,...{0:['at_p0'],1:['at_flamme'],2:['at_tour','at_eclair'],3:['at_z'],4:['at_p4'],5:['at_p5']}[k]].filter(n=>PATE[n]);
function atkFx(e){
  const c=ATK[e.k]&&ATK[e.k][4];
  if(e.t==='charge'){sfx('charge',e.k);return true}
  if(e.t==='lance'){sfx('lance',e.k);return true}
  const x=e.u===undefined?0:toX(e.u),y=e.u===undefined?0:toY(e.u,e.v);
  if(e.t==='fissure'){burst(x,y,7,c,330);sfx('fissure',e.k);return true}
  if(e.t==='contre'){burst(x,y,34,c,620,{s:11});part({k:'ring',x,y,s:210,c:c[1],life:.45,w:20});text(x+60,y-40,'Contré !','#7be08a',62);sfx('contre',e.k);return true}
  if(e.t==='pris'){burst(x,y-50,12,c,360);part({k:'ring',x,y,s:105,c:c[1],life:.3});sfx('pris',e.k);return true}
  if(e.t==='libre'){const p=G.pandas.find(q=>q.i===e.p);if(p){const a=pandaAt(p),X=toX(a.u),Y=toY(a.u,a.v)-55;burst(X,Y,18,c,430);if(e.k!==2)text(X,Y-70,'Libre !','#7be08a',34)}sfx('libre',e.k);return true}
  return false;
}
Object.assign(EN,{'Prison de jade':'Jade prison','Piment géant':'Giant chili','Gong du tonnerre':'Thunder gong','Berceuse de minuit':'Midnight lullaby','Cloches d\'or':'Golden bells','Grand gel céleste':'Great sky freeze','Coup de groin':'Snout slam','Cloches du marché':'Market bells','Souffle du blizzard':'Blizzard breath','Éclats du temple':'Temple shards','Sauce infernale':'Hellfire sauce','Vapeurs du marais':'Swamp vapours','Eau des abysses':'Abyssal water','Plumes ardentes':'Burning feathers',
 'Tape la boule pour la casser !':'Tap the orb to break it!','Glisse le doigt pour esquiver !':'Drag your finger to dodge!','Tape-le pour le libérer !':'Tap him to free him!','Contré !':'Countered!','Libre !':'Free!'});
