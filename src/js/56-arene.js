// Dessin du Duel de châteaux : le terrain, les pandas sur leurs galets, la file des ennemis, les châteaux, les envois qui traversent la rivière. Rien ne tremble.
const CAMP=['#4fb3e8','#ff6b57'],CHE={n:'bambou',r:'braise',c:'pierre',g:'spore',b1:'b_singe',b2:'b_lion',b3:'b_renard'},CHZ={n:.72,r:.66,c:.86,g:.5};
const CV={k:1,x:0,y:0};
// Le terrain se cale au-dessus des boutons et prend toute la largeur ; sur un petit écran il rétrécit à peine
function chCadre(){
  const e=$('#pvpb'),bas=(e&&e.offsetHeight?e.offsetHeight/R.k:250)/Z,st=(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--st'))||0)/R.k/Z,h=R.WH-bas-st*.8;
  CV.k=Math.min(1,h/1392);CV.x=(WW-1032*CV.k)/2;CV.y=R.WH-bas-1392*CV.k-Math.max(0,(h-1392*CV.k)*.28);
}
const chE=(x,y)=>[CV.x+x*CV.k,CV.y+y*CV.k],chDoigt=(cx_,cy_)=>{const r=cv.getBoundingClientRect();return [((cx_-r.left)/R.k/Z-CV.x)/CV.k,((cy_-r.top)/R.k/Z-CV.y)/CV.k]};
const chSkin=(a,m,f)=>{const T=m?a.foe:a.moi,k=T.skins&&T.skins[T.deck.indexOf(f)];return PATE['p_'+k]?k:'classique'};
const coeur=(c,b)=>once('co'+c,50,46,g=>{const q=new Path2D('M0 19C-22 4 -23 -8 -19 -13C-14 -20 -4 -18 0 -9C4 -18 14 -20 19 -13C23 -8 22 4 0 19Z');g.lineJoin='round';g.lineWidth=9;g.strokeStyle=BROWN;g.stroke(q);g.fillStyle=b;g.fill(q);g.save();g.clip(q);g.translate(-1,-3);g.fillStyle=c;g.fill(q);g.restore();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(-9,-8,5,3.4,-.6,0,7);g.fill()});
// Demande d'Alan, 1er janvier 2027 : voir d'un coup d'œil qui est quoi. La couleur dit l'arme, le grand chiffre dit le niveau
const chPalier=(n,a)=>once('chp'+n+a,54,54,g=>{const c=[0,0,PARM[a].co];g.fillStyle=BROWN;g.beginPath();g.arc(0,1,25,0,7);g.fill();g.fillStyle=c[2];g.beginPath();g.arc(0,0,20,0,7);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(-4,-9,11,6,-.3,0,7);g.fill();g.fillStyle='#fff';g.font='35px Lilita';g.textAlign='center';g.textBaseline='middle';g.strokeStyle=BROWN;g.lineWidth=7;g.lineJoin='round';g.strokeText(n,0,2);g.fillText(n,0,2)});
const chSocle=a=>once('chs'+a,190,100,g=>{const c=PARM[a].co;g.fillStyle=BROWN;g.beginPath();g.ellipse(0,7,80,36,0,0,7);g.fill();g.fillStyle=mix(c,BROWN,.35);g.beginPath();g.ellipse(0,5,75,31,0,0,7);g.fill();g.fillStyle=c;g.beginPath();g.ellipse(0,-2,75,30,0,0,7);g.fill();g.fillStyle=mix(c,BROWN,.14);g.beginPath();g.ellipse(0,-1,58,21,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-34,-17,26,5,-.18,0,7);g.fill()});
const chMain=()=>once('chmain',90,110,g=>{const q=new Path2D('M-8 -40C-8 -50 8 -50 8 -40L8 -8C14 -13 21 -10 21 -4C27 -7 33 -3 32 4L30 22C28 38 20 44 6 44C-8 44 -14 38 -20 26L-31 8C-34 0 -25 -5 -19 1L-8 12Z');g.lineJoin='round';g.lineWidth=11;g.strokeStyle=BROWN;g.stroke(q);g.fillStyle='#fff3dc';g.fill(q);g.strokeStyle='rgba(120,70,40,.35)';g.lineWidth=3;g.beginPath();g.moveTo(8,-6);g.lineTo(8,10);g.moveTo(20,-2);g.lineTo(20,11);g.stroke()});
const chFanion=m=>once('chf'+m,46,62,g=>{g.fillStyle=BROWN;g.fillRect(-15,-28,6,58);g.fillStyle=mix(CAMP[m],BROWN,.4);g.beginPath();g.moveTo(-10,-28);g.lineTo(21,-16);g.lineTo(-10,-2);g.fill();g.fillStyle=CAMP[m];g.beginPath();g.moveTo(-10,-27);g.lineTo(17,-17);g.lineTo(-10,-6);g.fill()});
const chAnneau=c=>once('cha'+c,170,90,g=>{g.lineWidth=9;g.strokeStyle=BROWN;g.beginPath();g.ellipse(0,0,74,34,0,0,7);g.stroke();g.lineWidth=5;g.strokeStyle=c;g.stroke()});
const chOmbre=()=>once('cho',140,60,g=>{const q=g.createRadialGradient(0,0,4,0,0,30);q.addColorStop(0,'rgba(40,20,10,.42)');q.addColorStop(1,'rgba(40,20,10,0)');g.scale(2.1,.85);g.fillStyle=q;g.fillRect(-32,-32,64,64)});
function drawPiste(){
  chCadre();const a=G.ar,B=a.B,s=pate('chateaux'),K=CV.k,dt=R.dt||.016,v=a.v;
  if(cx.aplat)cx.aplat('#86b257');else{cx.fillStyle='#86b257';cx.fillRect(0,0,WW,R.WH)}
  cx.save();cx.translate(CV.x,CV.y);cx.scale(K,K);
  if(s)cx.drawImage(s.c,-4,-350,1040,2000);
  else{cx.lineCap=cx.lineJoin='round';for(const m of [1,0]){cx.strokeStyle='#ecd09a';cx.lineWidth=84*chK(m);cx.beginPath();for(const [x,y] of CHP.Q)cx.lineTo(...chXY(m,x,y));cx.stroke()}}
  const L=[],pair=a.main&&a.main.g?a.main.i:a.sel;
  for(const m of [1,0]){
    const c=B.c[m],k=chK(m),vus={};
    // Les châteaux, à la couleur de la ligue
    const [px,py]=chPorte(m),ch=pate('ch_'+clamp(m?a.foe.lg||0:a.moi.lg||0,0,5));L.push([py-30*k,()=>{const q=v['c'+m]=Math.max(0,(v['c'+m]||0)-dt*2.2),mort=B.over&&c.h<=0?Math.min(1,a.fin/.9):0;if(ch)draw(ch,px,py,.78*k*(1+q*.05),.78*k*(1-q*.07)*(1-mort*.55));if(q>0){cx.globalAlpha=q*.5;draw(lueur('#ff3a2a'),px,py-100*k,4.4*k);cx.globalAlpha=1}if(c.bouc>0)pvpBulle(px,py-95*k,1.45*k*Math.min(1,c.bouc*3,(PPOW.bouclier.dur-c.bouc)*6+.2))}]);
    c.u.forEach((u,i)=>{if(!u)return;vus[u.id]=1;const q=v.u[u.id]=v.u[u.id]||{n:G.time,k:0,ang:m?.3:-.3,f:m?-1:1};q.k=Math.max(0,q.k-dt*7);const tenu=!m&&a.main&&a.main.g&&a.main.i===i,[x,y]=tenu?[a.main.x,a.main.y+62]:chCase(m,i);q.x=x;q.y=y;L.push([y+(tenu?900:0),()=>chPanda(a,m,u,q,x,y,k,tenu,!m&&pair>=0&&pair!==i&&pvpPeut(B,0,pair,i),!m&&pair===i,c)])});
    for(const id in v.u)if(v.u[id].m===m&&!vus[id])delete v.u[id];for(const id in vus)v.u[id].m=m;
    for(const e of c.e)L.push([0,null,e,m,k]);
  }
  const ids={};for(const l of L)if(!l[1]){const [,,e,m,k]=l,c=B.c[m],p=chSur(m,e.s+(c.gel>0||B.over?0:a.acc*e.v*.7)),q=v.e[e.i]=v.e[e.i]||{n:G.time,o:(e.i*37)%17-8,ph:e.i*1.7,f:m?-1:1,boss:e.boss,mal:0};ids[e.i]=1;if(p.f)q.f=p.f;q.x=p.x+(q.f?0:q.o*k);q.y=p.y+q.o*.8*k;q.m=m;q.mal=Math.max(0,q.mal-dt*5);l[0]=q.y;l[1]=()=>chEnnemi(a,e,q,k,c)}
  for(const id in v.e)if(!ids[id]){if(v.e[id].mort===undefined)v.e[id].mort=G.time;if(G.time-v.e[id].mort>1)delete v.e[id]}
  L.sort((x,y)=>x[0]-y[0]);for(const l of L)l[1]();
  // Coups critiques et dégâts des boss, en un seul nombre par ennemi
  for(const id in v.e){const q=v.e[id];if(q.d&&G.time-(q.dt||0)>.28){q.dt=G.time;const [X,Y]=chE(q.x,q.y-90);hurtText({tr:q,d:q.d,crit:q.cr},X,Y+70);q.d=0;q.cr=false}}
  for(const s of a.shots)chTir(a,s);
  for(const o of a.vols)chVol(o);
  chDoree(a);chCoeurs(a);
  // La main du premier duel : elle fait le geste de fusion à la place du joueur, une fois puis encore
  if(a.paire&&!a.main){const [i,j]=a.paire,[x0,y0]=chCase(0,i),[x1,y1]=chCase(0,j),t=(G.time%1.5)/1.5,e=clamp((t-.15)/.6,0,1),f=e*e*(3-2*e),x=x0+(x1-x0)*f,y=y0+(y1-y0)*f-30;draw(chAnneau('#8dff9a'),x1,y1,1.05);draw(chAnneau('#ffe066'),x0,y0,1);cx.globalAlpha=t>.85?(1-t)/.15:1;draw(chMain(),x+14,y+26,1.25);cx.globalAlpha=1}
  cx.restore();
}
function chPanda(a,m,u,q,x,y,k,tenu,va,sel,c){
  const s=pate('p_'+chSkin(a,m,u.a)),g=pate('w_'+chArme(u.a,u.n)),n=Math.min(1,(G.time-q.n)*4.5),z=k*.8*(n<1?.4+.6*n+Math.sin(n*Math.PI)*.28:1),t=a.v.e[q.t],F0=t&&t.mort===undefined?Math.sign(t.x-x)||q.f:q.f;q.f=F0||1;const F=q.f;
  if(va||sel){cx.globalAlpha=sel?1:.75+.25*Math.sin(G.time*8);draw(chAnneau(sel?'#ffe066':'#8dff9a'),x,y,(1+(va?.06*Math.sin(G.time*8):0))*k);cx.globalAlpha=1}if(!tenu){const so=va||sel?1:!m&&(a.main&&a.main.g||a.sel>=0)?.5:1;draw(chSocle(u.a),x,y+2*k,k*(m?.98:.94),k*(m?.98:.94),0,so);draw(chOmbre(),x,y,k*.7)}
  if(!s)return;const voit=!m&&(a.main&&a.main.g||a.sel>=0)&&!va&&!sel&&!tenu;if(voit)cx.globalAlpha=.55;
  const al=voit?.55:1,sk=chSkin(a,m,u.a),Y=y-(tenu?16:0),hx=x+6*F*z,hy=Y-40*z,w=t&&t.mort===undefined?clamp(Math.atan2(t.y-45*k-hy,Math.max(1,(t.x-hx)*F)),-1.35,1.15):-.15;q.ang+=(w-q.ang)*.2;
  // Articulé : il se retourne vraiment, et ses mains tiennent l'arme
  if(g&&marPret(sk)){q.i=u.id%7;q.face=F;q.kick=0;cx.globalAlpha=al;pandaArticule(q,sk,x,Y,z,null,(X,V,S)=>{cx.translate(X-Math.cos(q.ang)*q.k*9*S,V-4-Math.sin(q.ang)*q.k*9);cx.scale(S*1.38,1.38);cx.rotate(q.ang-q.k*.08);cx.drawImage(g.c,...g.vb.slice(0,4))});cx.globalAlpha=1}
  else{const br=1+.012*Math.sin(G.time*3+u.id);draw(s,x,Y,z*F,z*br,0,al);
    if(g){cx.save();cx.globalAlpha=al;cx.translate(hx-Math.cos(q.ang)*q.k*9*F*k,hy-Math.sin(q.ang)*q.k*9*k);cx.scale(F*z*1.38,z*1.38);cx.rotate(q.ang-q.k*.08);cx.drawImage(g.c,...g.vb.slice(0,4));cx.restore()}}
  cx.globalAlpha=1;draw(chPalier(u.n,u.a),x+56*k,y-2*k-(tenu?16:0),k*(m?1.3:1.16));
  if(c.the>0&&Math.random()<.05)part({k:'dot',x:chE(x,y)[0]+rand(-30,30),y:chE(x,y)[1]-60,vy:-90,c:'#7be08a',s:6*k,life:.6});
}
function chEnnemi(a,e,q,k,c){
  const im=CHE[e.t]||'bambou',age=Math.min(1,(G.time-q.n)*4),T=G.time+q.ph,gel=c.gel>0,x=q.x,y=q.y,m=q.m;
  draw(chOmbre(),x,y,k*(e.boss?1.5:.62));
  if(c.foc===e.i)draw(chAnneau(m?'#ffb0a0':'#ff5a3a'),x,y,k*(e.boss?1.35:.9)*(1+.05*Math.sin(G.time*9)));
  const mou_=q.mal*.09*Math.sin(q.mal*6);
  if(e.boss){const s=allure(im),z=.4*k*age;if(s)drawBoss(s,gel?0:T*.9,x,y,-q.f*z*(1+mou_),z*(1-mou_),0);const w=Math.round(150*k);bar(x-w/2,y-215*k,w,Math.round(20*k),e.hp/e.max,'#d9493c')}
  else{const s=pate('m_'+im+'_p'),z=CHZ[e.t]*k*age;if(s)drawCase(s,gel?2:Math.floor(T*13*(e.v/.077))%8,x,y-(gel?0:Math.abs(Math.sin(T*10))*4*k),-q.f*z*(1+mou_),z*(1-mou_),0);else draw(pate('m_'+im),x,y,-q.f*z,z);if(e.env)draw(chFanion(1-m),x+20*q.f*k,y-78*z/.72-8*k,.72*k);if(e.hp<e.max){const w=Math.round(58*k);bar(x-w/2,y-(e.t==='c'?118:96)*k*(CHZ[e.t]/.72),w,Math.round(9*k),e.hp/e.max,e.env?CAMP[1-m]:'#d9493c')}}
  if(gel){cx.globalAlpha=.5;draw(lueur('#9fe4ff'),x,y-44*k,(e.boss?3:1.5)*k);cx.globalAlpha=1}
  if(e.fe>0&&(e.i+Math.floor(G.time*9))%3===0&&Math.random()<.35){const [X,Y]=chE(x,y-50*k);part({k:'dot',x:X+rand(-16,16)*k,y:Y,vy:-120*k,c:pick(['#ff8a2a','#ffd24a','#ff5a2a']),s:rand(4,8)*k,life:.4})}
}
const chBouche=q=>[q.x+(6+62*Math.cos(q.ang))*q.f*.8*chK(q.m),q.y+(-40+62*Math.sin(q.ang))*.8*chK(q.m)];
function chTir(a,s){
  const u=a.B.c[s.m].u[s.i],q=u&&a.v.u[u.id],t=a.v.e[s.e];if(!t||s.q<0||!s.o&&!q)return;if(!s.o)s.o=chBouche(q);const k=chK(s.m),x1=t.x,y1=t.y-(t.boss?90:44)*k,[x0,y0]=s.o,e=Math.min(1,s.q),b=s.bend*k,x=x0+(x1-x0)*e,y=y0+(y1-y0)*e-Math.sin(e*Math.PI)*b;s.x=x1;s.y=y1;
  const an=Math.atan2(y1-y0-Math.cos(e*Math.PI)*b*3,x1-x0);if(!s.m){cx.save();drawShot(s,x,y,an);cx.restore()}else{const im=pate(shotKey(s.w,s.r));if(im)draw(im,x,y,.72,Math.abs(an)>1.57?-.72:.72,an)}
}
// Un ennemi battu traverse la rivière, roulé dans une bulle aux couleurs de celui qui l'envoie
function chVol(o){
  const e=o.q*o.q*(3-2*o.q),[x1,y1]=chTrou(1-o.m),x=o.x+(x1-o.x)*e,y=o.y+(y1-o.y)*e-Math.sin(e*Math.PI)*170,z=(o.boss?1.9:.95)*(.75+.25*Math.sin(e*Math.PI)),s=pate((o.boss?'':'m_')+(CHE[o.t]||'bambou'));
  (o.T=o.T||[]).push(x,y);if(o.T.length>20)o.T.splice(0,2);cx.lineCap='round';cx.strokeStyle=CAMP[o.m];for(let i=0;i+3<o.T.length;i+=2){cx.globalAlpha=i/o.T.length*.6;cx.lineWidth=(4+i*1.1)*z;cx.beginPath();cx.moveTo(o.T[i],o.T[i+1]);cx.lineTo(o.T[i+2],o.T[i+3]);cx.stroke()}cx.globalAlpha=.9;
  draw(lueur(CAMP[o.m]),x,y,1.25*z);cx.globalAlpha=1;if(s)draw(s,x,y+(o.boss?40:24)*z,(o.boss?.16:.42)*z,(o.boss?.16:.42)*z,0);
}
function chDoree(a){
  const o=a.B.orb;if(!o)return;const [x,y0]=chOr(o),y=y0+Math.sin(G.time*5)*6,n=Math.min(1,o.t*5),s=pate('i_bambou'),q=1-o.t/PVP.orT;draw(lueur('#ffd257'),x,y,2.7*n);
  cx.lineCap='round';cx.lineWidth=14;cx.strokeStyle='rgba(58,36,24,.6)';cx.beginPath();cx.arc(x,y,62*n,0,7);cx.stroke();cx.lineWidth=8;cx.strokeStyle='#ffe066';cx.beginPath();cx.arc(x,y,62*n,-1.571,-1.571+6.283*Math.max(.01,q));cx.stroke();if(s)draw(s,x,y,1.75*n,1.75*n,Math.sin(G.time*3)*.12);
}
function chCoeurs(a){
  const B=a.B,n=x=>Math.max(B.g.coeurs,x);
  for(const m of [1,0]){const c=B.c[m],t=n(c.h),w=m?34:42,X=m?600:132,Y=m?64:1038;for(let i=0;i<t;i++){const on=i<c.h,q=i===c.h?a.v['c'+m]||0:0;draw(on?coeur('#ff5a5f','#b82c3a'):coeur('#7a6658','#54443a'),X+(i-(t-1)/2)*w*(t>5?.84:1),Y,(m?.68:.84)*(1+q*.9))}
    const s=pate('i_pv'+c.pow);if(m&&s){const x=600-30,y=118;cx.lineWidth=11;cx.strokeStyle=BROWN;cx.beginPath();cx.arc(x+30,y,26,0,7);cx.stroke();cx.lineWidth=6;cx.strokeStyle=c.j>=1?'#ffe066':'#ff8f80';cx.lineCap='round';cx.beginPath();cx.arc(x+30,y,26,-1.571,-1.571+6.283*Math.max(.01,c.ch?1:c.j));cx.stroke();draw(s,x+30,y,.78)}}
}
// Par-dessus tout : les rayons, qui sont de la lumière
function drawPisteHaut(){
  const a=G.ar,B=a.B;pvpVif();let n=0;cx.save();cx.translate(CV.x,CV.y);cx.scale(CV.k,CV.k);
  for(const m of [1,0])for(const u of B.c[m].u){const q=u&&a.v.u[u.id];if(!q||!(q.las>G.time)||q.x===undefined)continue;const t=a.v.e[q.t];if(!t||t.mort!==undefined)continue;n++;
    const [x0,y0]=chBouche(q),k=chK(m),x1=t.x,y1=t.y-(t.boss?90:44)*k,c=laserC(chR(u.n)),w=(5+u.n*1.3)*k*(.6+.6*(q.h||0))*(1+.1*Math.sin(G.time*31+u.id));cx.lineCap='round';
    for(const [W,A,C] of [[5,.16,c],[3,.3,c],[1.7,1,c],[.75,1,'#ffffff']]){cx.globalAlpha=A;cx.strokeStyle=C;cx.lineWidth=w*W;cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x1,y1);cx.stroke()}cx.globalAlpha=1;
    draw(lueur(c),x0,y0,w*.09);draw(lueur(c),x1,y1,w*.15);etoile(x1,y1,w*2.6,lite(c,.55),G.time*5);if(!m&&Math.random()<.16){const [X,Y]=chE(x1,y1);part({k:'goutte',x:X,y:Y,vx:rand(-220,220),vy:rand(-320,-60),g:980,c,s:rand(4,7),fl:Y+60,life:.5})}}
  cx.restore();
}
function pvpBulle(x,y,k){const s=once('bulle',260,290,g=>{const q=g.createRadialGradient(-30,-40,20,0,0,125);q.addColorStop(0,'rgba(220,246,255,.18)');q.addColorStop(.72,'rgba(127,208,245,.3)');q.addColorStop(1,'rgba(79,179,232,.85)');g.fillStyle=q;g.beginPath();g.ellipse(0,0,108,124,0,0,7);g.fill();g.lineWidth=6;g.strokeStyle='#dff6ff';g.stroke();g.lineCap='round';g.lineWidth=11;g.strokeStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(0,0,86,100,0,3.5,4.3);g.stroke()});draw(s,x,y,k*(1+.015*Math.sin(G.time*6)),k,0,.9)}
// Sons, textes et éclats
const chDit=(m,s,c,z=40,dy=0)=>{const [x,y]=chE(m?440:540,(m?330:1010)+dy);text(x,y,s,c,z)};
function pvpFx(e){
  if(!e.t.startsWith('pvp'))return false;const a=G.ar;if(!a)return true;const v=a.v,q=e.e!==undefined&&typeof e.e!=='object'?v.e[e.e]:null,k=chK(e.m),P=q?chE(q.x,q.y-40*k):null;
  switch(e.t){
    case 'pvpGo':sfx('gong');break;
    case 'pvpCompte':sfx(e.n>0?'ui':'gong');if(e.n===0)banner('À l\'attaque !','Chaque ennemi battu part chez l\'autre','#ffe066');break;
    case 'pvpVise':sfx('ui');break;
    case 'pvpNon':{const [x,y]=chE(...chCase(0,e.i));text(x,y-130,e.max?'Palier maximum':'Il faut le même palier','#ffb0a0',28);sfx('no');break}
    case 'pvpTouche':{if(e.x===undefined)break;const [x,y]=chE(e.x,e.y);if(e.m){if(Math.random()<.5)eclat(e.w,x,y,BIG[e.w]?.42:.24,{life:.24});break}if(BIG[e.w]&&R.parts.length<80){eclat(e.w,x,y,(.72+e.r*.04)*CV.k);miettes(x,y,3+(e.r>>2),CLAYC[e.w],330,.9);if(e.r>5)part({k:'fil',x,y,s:80+e.r*6,c:CLAYC[e.w][1],life:.28})}else eclat(e.w,x,y,(.4+e.r*.03)*CV.k,{life:.26});if(Math.random()<.35)sfx(BIG[e.w]?'boom':'hit',e.r);break}
    case 'pvp_inv':{const [x,y]=chE(...chCase(e.m,e.i));if(e.m)break;for(let i=0;i<5;i++)puff(x+rand(-30,30),y-rand(0,60),14,'#fff',.45);part({k:'ring',x,y:y-40,s:90,c:'#ffe9b0',life:.25});sfx('merge');break}
    case 'pvp_fus':{const [x,y]=chE(...chCase(e.m,e.i)),c=RAR[chR(e.n)][2];if(e.m){part({k:'ring',x,y:y-26,s:60,c,life:.3});break}part({k:'onde',x,y:y-50,s:120,c,life:.4});miettes(x,y-50,12,[c,'#fff0b0','#ffffff'],430);if(e.n>3)for(let i=0;i<8;i++)part({k:'conf',x,y:y-50,vx:rand(-300,300),vy:rand(-420,-80),g:560,vr:rand(-8,8),c:pick(CONF),s:rand(9,14),life:.8});text(x,y-120,'Palier '+e.n+' !',c,e.n>3?44:32);sfx(e.n>4?'win':'merge');break}
    case 'pvp_up':if(e.m)break;a.B.c[0].u.forEach((u,i)=>{if(u&&u.a===e.a){const [x,y]=chE(...chCase(0,i));part({k:'ring',x,y:y-44,s:100,c:'#ffe066',life:.4});for(let n=0;n<4;n++)part({k:'dot',x:x+rand(-36,36),y:y-20,vy:rand(-240,-120),c:'#ffe066',s:7,life:.6})}});sfx('frenzy');break;
    case 'pvp_ko':if(!P)break;if(e.boss){morceaux((CHE[e.t]||'b_lion').slice(2),P[0],P[1],true);R.flash=.18;part({k:'onde',x:P[0],y:P[1],s:220*k,c:'#ffe066',life:.5});sfx('boom',9);if(!e.m)chDit(0,e.env?'Boss renvoyé au tapis !':'Boss battu !','#ffe066',52)}else{if(!e.m){morceaux(CHE[e.t],P[0],P[1]);if(Math.random()<.5)sfx('cut')}else miettes(P[0],P[1],3,palette(CHE[e.t]),200,.6)}break;
    case 'pvp_envoi':if(q&&a.vols.length<(R.low>2?12:26))for(let i=0;i<e.n;i++)a.vols.push({m:e.m,x:q.x+i*26,y:q.y-40*k,t:e.t,q:-i*.2});break;
    case 'pvp_bossvol':a.vols.push({m:e.m,x:e.m?440:560,y:e.m?330:1000,t:'b'+a.B.pre.n,q:-.4,boss:1});chDit(e.m,e.m?'Il te renvoie le boss !':'Le boss part chez lui !',e.m?'#ffb0a0':'#8dff9a',38,90);sfx(e.m?'boss':'win');break;
    case 'pvp_boss':banner('Un boss arrive !','Le premier qui le bat l\'envoie chez l\'autre','#ff8a5a');sfx('boss');break;
    case 'pvp_orage':banner('Dernière ligne droite !','Les ennemis grossissent à vue d\'œil','#ff6b5a');sfx('charge');break;
    case 'pvp_orbeNe':sfx('jade');break;
    case 'pvp_orbe':{const [x,y]=e.x||chE(516,CHF);miettes(x,y,16,['#ffd257','#fff0b0','#e8a02e'],460);text(x,y-70,e.m?'Il a pris le bambou doré !':'+'+e.v+' bambous !',e.m?'#ffb0a0':'#ffe066',38);sfx(e.m?'no':'jade');break}
    case 'pvp_pret':if(!e.m)sfx('win');break;
    case 'pvp_charge':if(!e.m)sfx('charge');break;
    case 'pvp_pouvoir':{const [x,y]=chE(e.m?440:540,e.m?330:1010),z=e.m?.62:1;
      if(e.p==='bouclier'){const [X,Y]=chE(...chPorte(e.m));part({k:'ring',x:X,y:Y-90*z,s:230*z,c:'#8fd8ff',life:.5});sfx('parry')}
      else if(e.p==='soin'){part({k:'ring',x,y,s:480*z,c:'#7be08a',life:.6});if(!e.m)chDit(0,'Bande réveillée !','#7be08a',44);sfx('jade')}
      else if(e.p==='gel'){part({k:'onde',x,y,s:520*z,c:'#bfeaff',life:.5});if(!e.m)R.flash=.15;sfx('fissure',0)}
      else{if(!e.m)R.flash=.3;for(let i=0;i<(e.m?6:12);i++){const p=chSur(e.m,i/(e.m?6:12)+.04),[X,Y]=chE(p.x,p.y-30*z);eclat('patate',X,Y,1.15*z,{t:-i*.025});if(!e.m)miettes(X,Y,3,CLAYC.patate,380)}sfx('boom',9)}
      if(e.m)chDit(1,PPOW[e.p].n+' !','#ffb0a0',34);break}
    case 'pvp_pare':{const [X,Y]=chE(...chPorte(e.m));part({k:'ring',x:X,y:Y-60*k,s:130*k,c:'#bfeaff',life:.25});if(!e.m)text(X+60,Y-190,'Renvoyé !','#bfeaff',32);sfx('parry');break}
    case 'pvp_coeur':{v['c'+e.m]=1;const [X,Y]=chE(...chPorte(e.m));burst(X,Y-70*k,e.m?10:24,['#d8d0de','#a99fb4','#ff8a2a'],e.m?300:520);part({k:'ring',x:X,y:Y-60*k,s:300*k,c:e.m?'#8dff9a':'#ff6b5a',life:.5});text(X+(e.m?-20:70),Y-170*k,e.n>1?'−2 cœurs !':'−1 cœur !',e.m?'#8dff9a':'#ff8f80',e.m?40:48);sfx(e.m?'boom':'fail',6);break}
    case 'pvp_atout':if(e.m){chDit(1,PATOUT[e.a].n,'#ffd0c0',30,-40)}break;
    case 'pvpChute':{const B=a.B;for(const m of [0,1])if(B.c[m].h<=0){const [X,Y]=chE(...chPorte(m));for(let i=0;i<4;i++)eclat('patate',X+rand(-70,70),Y-rand(20,190)*chK(m),1.5*chK(m),{t:-i*.13});burst(X,Y-80,40,['#d8d0de','#a99fb4','#8a5a3a'],620,{life:1.1,s:9});for(let i=0;i<8;i++)puff(X+rand(-90,90),Y-rand(0,90),34,'#e8dfe8',1)}R.flash=.25;sfx('boom',11);break}
    case 'pvpGagne':for(let i=0;i<40;i++)part({k:'conf',x:rand(60,WW-60),y:rand(-60,160),vx:rand(-60,60),vy:rand(180,420),g:200,vr:rand(-8,8),c:pick(CONF),s:rand(9,15),life:1.6});sfx('win');break;
  }
  return true;
}
