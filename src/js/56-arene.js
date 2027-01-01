// Dessin de l'Arène : la piste, les cases, la cible, les pouvoirs, le bambou doré. Rien ne tremble.
const CAMP=['#4fb3e8','#ff6b57'];
// La piste est une grande image : elle couvre le haut de l'écran, et la rangée du fond reste au-dessus des boutons
function pvpCadre(){
  const e=$('#pvpb'),bas=e&&e.offsetHeight?e.offsetHeight/R.k:200,y=(R.H-bas-(G.ar.ph==='prepa'?34:26))/Z;G.cv=0;const c=Math.max(0,toY(G.cu,20)-1250,toY(G.cu,PVV[0][1])-y);G.cv=G.ar.cv===undefined?c:G.ar.cv+(c-G.ar.cv)*Math.min(1,(R.dt||.016)*9);G.ar.cv=G.cv;
}
function drawPiste(){
  pvpCadre();const s=pate('arene'),x=toX(G.cu),y=toY(G.cu,20);if(cx.aplat)cx.aplat('#6f9a42');else{cx.fillStyle='#6f9a42';cx.fillRect(0,0,WW,R.WH)}
  if(s)cx.drawImage(s.c,x-520,y-1250,1040,2500);
  const a=G.ar;if(a.ph==='prepa'){
    // Cases libres, case visée par le doigt, panda choisi
    const d=a.drag!==null&&pvpP(a.drag),b=d&&pvpPres(d.u,d.v-60);
    for(let c=0;c<3;c++)for(let r=0;r<2;r++){const q=pvpXY(0,c,r),j=pvpEn(c,r),on=b?b.c===c&&b.r===r&&b.d<230:j>=0&&j===a.sel,X=toX(q.u),Y=toY(q.u,q.v);if(on)pvpRond(X,Y,'#ffe066',1);else if(j<0&&(a.sel>=0||b||a.moi.team.length<4)){cx.globalAlpha=.55+.25*Math.sin(G.time*4);pvpPlus(X,Y-6);cx.globalAlpha=1}}
    if(a.foe)for(const f of a.foe.team)if(!pvpFoeVu(f)){const q=pvpXY(1,f.c,f.r),k=pate('ar_cache');if(k)draw(k,toX(q.u),toY(q.u,q.v)+22,.86)}
    return;
  }
  const B=a.B,f=B.c[0].foc;
  if(f!==null){const p=pvpP(f);if(p&&p.hp>0)pvpRond(toX(p.u),toY(p.u,p.v),'#ff5a3a',1,1)}
  // Le coup qui se prépare se voit au sol, du côté qui va le recevoir
  for(const m of [0,1]){const c=B.c[m].ch;if(!c||c.k!=='bombe'&&c.k!=='gel')continue;const q=1-c.t/c.d;for(const p of G.pandas)if(p.foe===1-m&&p.hp>0){const X=toX(p.u),Y=toY(p.u,p.v);cx.globalAlpha=.34;cx.fillStyle=c.k==='gel'?'#7fd4f5':'#ff4a2a';cx.beginPath();cx.ellipse(X,Y,92*q,44*q,0,0,7);cx.fill();cx.globalAlpha=1}}
}
function pvpPlus(x,y){cx.fillStyle='#fff8e6';rr(x-26,y-6,52,12,6);rr(x-6,y-24,12,48,6)}
function pvpRond(x,y,c,z,vise){
  const t=G.time*(vise?1.5:.7);cx.lineCap='round';for(const [k,w] of [[BROWN,14],[c,8]]){cx.strokeStyle=k;cx.lineWidth=w;for(let i=0;i<(vise?4:7);i++){const s=t+i*6.283/(vise?4:7);cx.beginPath();cx.ellipse(x,y,104*z,50*z,0,s%6.283,s%6.283+(vise?.95:.5));cx.stroke()}}
}
// Par-dessus les pandas
function drawPisteHaut(){
  const a=G.ar;if(a.ph==='prepa'){
    for(const f of a.moi.team){const q=pvpXY(0,f.c,f.r);if(a.drag===null)pvpPrixRond(toX(q.u)+62,toY(q.u,q.v)-8,PARM[f.a].c)}return}
  const B=a.B;
  for(const m of [0,1]){
    const c=B.c[m];if(c.bouc>0){const k=Math.min(1,c.bouc*3,(PPOW.bouclier.dur-c.bouc)*6+.2);for(const p of G.pandas)if(p.foe===m&&p.hp>0)pvpBulle(toX(p.u),toY(p.u,p.v)-72,k)}
    if(c.ch){const q=1-c.ch.t/c.ch.d,x=toX(G.cu),y=toY(G.cu,m?-430:250)-150,s=pate('i_pv'+c.ch.k);
      if(c.ch.k==='bombe'){const Y=toY(G.cu,m?250:-430)-90-(1-q*q)*420;if(s)draw(s,x,Y,2+q*1.6,2+q*1.6,Math.sin(G.time*9)*.1)}
      else if(s&&q<1)draw(s,x,y,1.4+q*1.9,1.4+q*1.9,0,.95)}
  }
  if(B.orb){const o=B.orb,x=toX(G.cu+o.x*PVX),y=toY(G.cu,-100)-22+Math.sin(G.time*5)*7,n=Math.min(1,o.t*5),s=pate('i_bambou'),q=1-o.t/PVP.orbeT;draw(lueur('#ffd257'),x,y,3.1*n);
    cx.lineCap='round';cx.lineWidth=15;cx.strokeStyle='rgba(58,36,24,.6)';cx.beginPath();cx.arc(x,y,76*n,0,7);cx.stroke();cx.lineWidth=9;cx.strokeStyle='#ffe066';cx.beginPath();cx.arc(x,y,76*n,-1.571,-1.571+6.283*Math.max(.01,q));cx.stroke();if(s)draw(s,x,y,2.1*n,2.1*n,Math.sin(G.time*3)*.12)}
}
function pvpPrixRond(x,y,n){draw(once('prix'+n,54,54,g=>{g.fillStyle=BROWN;g.beginPath();g.arc(0,1,25,0,7);g.fill();g.fillStyle='#eab23f';g.beginPath();g.arc(0,0,20,0,7);g.fill();g.fillStyle='#fff8e6';g.font='30px Lilita';g.textAlign='center';g.textBaseline='middle';g.strokeStyle=BROWN;g.lineWidth=7;g.lineJoin='round';g.strokeText(n,0,2);g.fillText(n,0,2)}),x,y)}
function pvpBulle(x,y,k){const s=once('bulle',260,290,g=>{const q=g.createRadialGradient(-30,-40,20,0,0,125);q.addColorStop(0,'rgba(220,246,255,.18)');q.addColorStop(.72,'rgba(127,208,245,.3)');q.addColorStop(1,'rgba(79,179,232,.85)');g.fillStyle=q;g.beginPath();g.ellipse(0,0,108,124,0,0,7);g.fill();g.lineWidth=6;g.strokeStyle='#dff6ff';g.stroke();g.lineCap='round';g.lineWidth=11;g.strokeStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(0,0,86,100,0,3.5,4.3);g.stroke()});draw(s,x,y,k*(1+.015*Math.sin(G.time*6)),k,0,.9)}
// Sons, textes et éclats
function pvpFx(e){
  if(!e.t.startsWith('pvp'))return false;const x=e.u===undefined?0:toX(e.u),y=e.u===undefined?0:toY(e.u,e.v),mi=m=>toY(G.cu,m?-430:250);
  switch(e.t){
    case 'pvpGo':banner('À l\'attaque !','Touche un adversaire pour le viser','#ff8f80');sfx('gong');break;
    case 'pvpPose':sfx('ui');break;
    case 'pvpDit':toast(e.s);break;
    case 'pvpVise':part({k:'ring',x,y:y-60,s:120,c:'#ff5a3a',life:.3});sfx('ui');break;
    case 'pvpPare':part({k:'ring',x,y:y-72,s:96,c:'#bfeaff',life:.22});sfx('parry');break;
    case 'pvpSoin':for(let i=0;i<5;i++)part({k:'dot',x:x+rand(-46,46),y:y-rand(20,110),vx:0,vy:rand(-170,-80),c:pick(['#7be08a','#ff8fa6','#e9ffe0']),s:rand(8,13),life:.8});text(x,y-120,'+'+e.d,'#7be08a',34);break;
    case 'pvpNon':text(x,y-120,'Soin bloqué !','#ffb0a0',28);break;
    case 'pvp_orbeNe':sfx('jade');break;
    case 'pvp_orbe':{const X=toX(G.cu),Y=toY(G.cu,-100);miettes(X,Y,16,['#ffd257','#fff0b0','#e8a02e'],460);text(X,Y-50,e.m?'Il a pris le bambou !':'Pouvoir +30 % !',e.m?'#ffb0a0':'#ffe066',38);sfx(e.m?'no':'frenzy');break}
    case 'pvp_pret':if(!e.m)sfx('win');break;
    case 'pvp_charge':sfx('charge');if(G.ar.hudDit)G.ar.hudDit(e);break;
    case 'pvp_coupe':text(toX(G.cu),mi(e.m)-170,'Pouvoir arrêté !','#8fe8ff',46);sfx('fissure',0);break;
    case 'pvp_bloque':text(toX(G.cu),mi(e.m)-170,'Bloqué !','#bfeaff',54);sfx('parry');break;
    case 'pvpPouvoir':{const X=toX(G.cu),moi=mi(e.m),lui=mi(1-e.m),b=G.ar.B.c[1-e.m].bouc>0;
      if(e.p==='bouclier'){part({k:'ring',x:X,y:moi-70,s:430,c:'#8fd8ff',life:.5});sfx('parry')}
      else if(e.p==='soin'){part({k:'ring',x:X,y:moi-70,s:400,c:'#7be08a',life:.6});sfx('jade')}
      else if(e.p==='gel'){if(b)break;part({k:'ring',x:X,y:lui-70,s:440,c:'#bfeaff',life:.5});R.flash=.2;sfx('fissure',0)}
      else{R.flash=.34;for(const p of G.pandas)if(p.foe===1-e.m&&p.hp>0)blast(toX(p.u),toY(p.u,p.v)-50,7,'patate',{u:p.u,v:p.v});blast(X,lui-60,11,'patate');if(b)text(X,lui-190,'Bien paré !','#bfeaff',56);sfx('boom',9)}break}
    case 'pvpGagne':startDance();for(let i=0;i<30;i++)part({k:'conf',x:rand(60,WW-60),y:rand(-60,160),vx:rand(-60,60),vy:rand(180,420),g:200,vr:rand(-8,8),c:pick(CONF),s:rand(9,15),life:1.5});sfx('win');break;
  }
  return true;
}
