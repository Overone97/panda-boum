// Pandas articulés : chaque pièce (tête, corps, pieds, bras) est une image sculptée vue sous plusieurs angles, posée sur un squelette 3D.
// Repère du panda, en unités de sculpture (46 = une unité du jeu) : x vers sa gauche, y vers son dos, z vers le haut. yaw = 0 de face, 50° = l'allure du jeu.
const MU=46,MCP=Math.cos(.2443)*MU,MSP=Math.sin(.2443)*MU,MD=Math.PI/180,MYAW=50*MD;
// Dans une fenêtre (cabine d'essai, profil), le dessin se fait sur un petit canvas ordinaire, avec les images telles quelles
let MUI=false,MUQ=1;const UIM={};
function imgUI(u,vb){let s=UIM[u];if(!s){s=UIM[u]={c:null,q:1,scale:1,vb};const i=new Image();i.onload=()=>s.c=i;i.onerror=()=>delete UIM[u];i.src=u}return s.c?s:null}
// Version réduite, pour montrer beaucoup de pandas différents à la fois sans remplir la mémoire
function petiteUI(u,t){const q=MUQ,k=u+'@'+q;let s=UIM[k];if(!s){s=UIM[k]={c:null,q,scale:1};const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=Math.ceil(t[0]*q);c.height=Math.ceil(t[1]*q);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,t[0]*q,t[1]*q);s.c=c};i.onerror=()=>delete UIM[k];i.src=u}return s.c?s:null}
function surToile(g,f,q=1){const a=cx,b=MUI,d=MUQ;cx=g;MUI=true;MUQ=q;try{f()}finally{cx=a;MUI=b;MUQ=d}}
// Planche d'un panda, réduite à la taille de l'écran. dos : les vues de dos, chargées seulement pour danser
function marPlanche(k,dos){
  const M=MAR[k],n='mr_'+k+(dos?'_d':'');if(!M)return null;const t=dos?M.b:M.a;if(MUI)return MUQ<1?petiteUI(`pate/${n}.webp?v=${t[2]}`,t):imgUI(`pate/${n}.webp?v=${t[2]}`);let s=R.sp[n];if(s){s.at=G.time;return s.c?s:null}
  s=R.sp[n]={vb:[0,0,9,9],scale:1,c:null,at:G.time,q:1};const img=new Image();img.decoding='async';
  img.onload=()=>(img.decode?img.decode().catch(()=>{}):Promise.resolve()).then(()=>file(()=>{if(R.sp[n]!==s)return;const q=s.q=Math.min(1,R.k*R.dpr*Z*1.15/1.75),c=document.createElement('canvas');c.width=Math.ceil(t[0]*q);c.height=Math.ceil(t[1]*q);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,t[0]*q,t[1]*q);s.c=garde(c)}));
  img.onerror=()=>{setTimeout(()=>{if(R.sp[n]===s)delete R.sp[n]},4000)};img.src=`pate/${n}.webp?v=${t[2]}`;return null;
}
// Un panda est prêt quand sa planche de marche est là ; sinon l'image fixe le remplace
const marPret=k=>!!MAR[k]&&!!marPlanche(k);
// Pose une pièce : son axe tombe en x, y
function marPiece(k,n,x,y,rot=0,sx=1,sy=1){
  const M=MAR[k];let b=M.A[n],s;if(b)s=marPlanche(k);else{b=M.B[n];s=b&&marPlanche(k,1)}if(!s||!b)return false;const q=s.q;
  cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);if(sx!==1||sy!==1)cx.scale(sx,sy);if(s.p)cx.drawImage(s.p[n],b[4],b[5],b[2]*b[6],b[3]*b[6]);else cx.drawImage(s.c,b[0]*q,b[1]*q,b[2]*q,b[3]*q,b[4],b[5],b[2]*b[6],b[3]*b[6]);cx.restore();return true;
}
// Les skins à longue cape : vus de dos, un pied levé reste dessous
const MCAPE={midas:1,gardien:1,sorcier:1,dompteur:1};
const MVUES={t:[-110,-100,-90,-80,-70,-60,-50,-40,-30,-20,-10,0,10,20,30,40,50,60,70,80,90,100,110,120,140,160,180,200,220,240],p:[-50,-25,0,25,50,90,135,180,225,270]};
// La vue sculptée la plus proche d'un angle, et l'écart qui reste (en radians)
function marVue(t,a){let d=a/MD;d=((d+110)%360+360)%360-110;if(t==='p'&&d<-70)d+=360;let m=0,e=1e9;for(const v of MVUES[t]){const q=Math.abs(v-d);if(q<e){e=q;m=v}}return [((m+110)%360+360)%360-110===m?m:m,(d-m)*MD]}
const marNom=(t,a)=>{const [v,e]=marVue(t==='p'?'p':'t',a);return [t+(t!=='p'&&v>240?v-360:t!=='p'&&v<-50?v+360:v),e]};
// Pose de repos. h : mains, f : pieds (x, y, z, bascule). L = côté gauche du panda (x > 0), R = côté droit
const marRepos=()=>({x:0,y:0,z:0,yaw:0,roll:0,sq:1,lean:0,hy:0,hr:0,hx:0,hz:0,hL:[.72,-.45,.72],hR:[-.72,-.45,.72],fL:[.34,-.14,.16,0],fR:[-.34,-.14,.16,0],rot:0});
// Dessine le squelette en x, y (les pieds). arme : dessinée entre le bras du fond et celui de devant
function marDessine(k,o,x,y,z=1,arme){
  const M=MAR[k],cy=Math.cos(o.yaw),sy=Math.sin(o.yaw),cr=Math.cos(o.roll),sr=Math.sin(o.roll),q=1/Math.sqrt(o.sq);
  // Ombre : elle reste au sol et rétrécit quand il saute
  const e=Math.max(.45,1-o.z*.16)*q;cx.save();cx.translate(x,y-(o.y||0)*MSP);cx.scale(z,z);const al=cx.globalAlpha;if(!o.nuage){cx.globalAlpha=al*Math.max(.35,1-o.z*.25);marPiece(k,'o',o.x*MU,0,0,e,e);cx.globalAlpha=al}
  cx.translate(o.x*MU,-o.z*MCP);if(o.rot){cx.translate(0,-1.35*MU);cx.rotate(o.rot);cx.translate(0,1.35*MU)}
  // Point du corps vers l'écran : penché dans le plan de l'image (roll), tourné (yaw), écrasé (sq)
  const pr=(X,Y,H,pied)=>{const a=(X*cy-Y*sy)*(pied?1:q),b=X*sy+Y*cy;if(pied)return [a*MU,-H*MCP-b*MSP,b];const h=H*o.sq-.3;return [(a*cr+h*sr)*MU,-((h*cr-a*sr)+.3)*MCP-b*MSP,b]};
  const L=[],[tc,ec]=marNom('c',o.yaw),[tt,et]=marNom('t',o.yaw+o.hy);
  for(const s of ['fL','fR']){const f=o[s],p=pr(f[0],f[1],f[2],1),[n]=marNom('p',o.yaw);L.push([MCAPE[k]&&cy<-.1?Math.max(p[2],.03):p[2],()=>marPiece(k,n,p[0],p[1],f[3]*(sy>=0?1:-1))])}
  const c=pr(0,0,.82);L.push([0,()=>marPiece(k,tc,c[0]+ec*10,c[1],o.roll,q,o.sq)]);
  // La tête pivote sur le cou
  const n=pr(0,-.05,M.h-.75),a=o.roll+o.hr,H=.75+o.hz;const pose=m=>marPiece(k,m,n[0]+(Math.sin(a)*H+o.hx)*MU+et*20,n[1]-Math.cos(a)*H*MCP,a);L.push([-.06,()=>{pose(tt);if(o.cligne)pose('l'+tt.slice(1))}]);
  const bras=s=>{
    const g=s==='L'?1:-1,A=[g*.6,-.24,1.28],B=o['h'+s];let d=B.map((v,i)=>v-A[i]),l=Math.hypot(...d)||1;const T=1.06,et=Math.max(1,l/T),a=.5*et,b=.56*et;l=Math.min(l,a+b-.001);
    // Coude : triangle entre l'épaule et la main, pointé vers l'extérieur et le bas
    const t=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-t*t)),D=Math.hypot(...d)||1;d=d.map(v=>v/D);let w=[g*.8,.35,-.6],m=w[0]*d[0]+w[1]*d[1]+w[2]*d[2];w=w.map((v,i)=>v-m*d[i]);const W=Math.hypot(...w)||1;
    const C=A.map((v,i)=>v+d[i]*t+w[i]/W*h),p=pr(...A),c=pr(...C),e=pr(...B);return [(c[2]+e[2])/2,()=>{marOs(k,'m',p,c,M.r);marOs(k,'a',c,e,M.r)}]};
  const bl=bras('L'),bd=bras('R');
  if(arme){const [loin,pres]=bl[0]>bd[0]?[bl,bd]:[bd,bl];L.push([Math.min(loin[0],-.07),loin[1]],[-1.2,arme],[-1.3,pres[1]])}else for(const b of [bl,bd])L.push([b[0]<-.3?Math.min(b[0],-.07):Math.max(b[0],b[0]>.2?.02:-.05),b[1]]);
  L.sort((a,b)=>b[0]-a[0]);for(const l of L)l[1]();cx.restore();
}
// Un os : l'image d'un boudin couché, tournée et allongée entre deux points
function marOs(k,n,a,b,r){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)/MU,f=dx<0?-1:1,s=(l+2*r)/(.6+2*r);marPiece(k,n,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(dy*f,dx*f),s*f,1);
}
// Pose de marche. ph : moment du pas (0 à 1), w : 0 à l'arrêt, 1 en marche ; (dx, dy) : direction du déplacement à l'écran
function marMarche(o,ph,w,dx,dy,vite=0){
  const c=Math.cos(o.yaw),s=Math.sin(o.yaw),gx=dx,gy=-dy*.9,lx=gx*c+gy*s,ly=-gx*s+gy*c,A=(.34+.14*vite)*w,T=2*Math.PI;
  for(const [f,d] of [['fL',0],['fR',.5]]){
    const p=(ph+d)%1,F=o[f];let u,h=0,b=0;
    // Posé, le pied recule avec le sol ; levé, il passe devant, talon d'abord
    if(p<.52)u=1-2*p/.52;else{const q=(p-.52)/.48,e=q*q*(3-2*q);u=-1+2*e;h=Math.sin(Math.PI*q)*(.3+.1*vite);b=Math.sin(T*q)*.5}
    F[0]+=lx*u*A;F[1]+=ly*u*A;F[2]+=h*w;F[3]=b*w*(lx*s*-1+ly*c*-1>=0?1:1);
  }
  const b=Math.sin(T*2*ph-.5);o.z+=0;o.sq*=1+.035*b*w;o.roll+=Math.sin(T*ph+.4)*.075*w+dx*.05*vite*w;o.hz+=.03*Math.sin(T*2*ph-1.5)*w;o.hr-=Math.sin(T*ph-.2)*.06*w;
  return o;
}
function marTient(o,ang,kick=0){
  // Les mains vont chercher l'arme : la plus proche à la poignée, l'autre sous le canon. Pendant le demi-tour, l'arme passe devant lui
  const c=Math.cos(o.yaw),s=Math.sin(o.yaw),S=s/Math.sin(MYAW),co=Math.cos(ang),si=Math.sin(ang),hy=HOLD[1]-(o.sq-1)*40,
    main=(d,pr)=>{const X=(HOLD[0]+co*d)*S/MU,Yp=-(hy+si*d+6),y2=-pr;return [X*c+y2*s,-X*s+y2*c,(Yp-y2*MSP)/MCP/o.sq]},pres=s>=0?'hR':'hL',loin=s>=0?'hL':'hR',a=kick*-9;
  o[pres]=main(-3+a,.98);o[loin]=main(20+a,.86);
  return [S,hy];
}
// Le panda du jeu : il marche dans le sens où il va (en reculant s'il vise derrière lui), se retourne vraiment, et ses mains tiennent l'arme
const MPAS=62;                                          // chemin parcouru en un cycle de deux pas, en unités du jeu
function pandaArticule(p,k,x,y,z,pose,arme){
  const dt=R.dt||0,but=p.face*MYAW;if(p.yaw===undefined)p.yaw=but;
  if(pose)p.yaw=Math.atan2(Math.sin(pose.yaw),Math.cos(pose.yaw));
  else{const d=but-p.yaw,m=dt*11;p.yaw+=Math.abs(d)<m?d:Math.sign(d)*m}
  // Vitesse vue à l'écran, adoucie : elle donne le sens et la longueur des pas
  const vx=(p.vu||0)*VX,vy=(p.vv||0)-(p.vu||0)*VY,e=Math.min(1,dt*9);p.mx=(p.mx||0)+(vx-(p.mx||0))*e;p.my=(p.my||0)+(vy-(p.my||0))*e;
  const v=Math.hypot(p.mx,p.my),w=p.wk||0,vite=clamp((v-190)/220,0,1);p.ph=((p.ph===undefined?p.i*.27:p.ph)+dt*clamp(v/(MPAS*(1+.45*vite)),1.1,4.3)*(w>.05?1:0))%1;
  if(pose){marDessine(k,pose,x,y,z);return}
  const o=marRepos();o.yaw=p.yaw;if(v>1)marMarche(o,p.ph,w,p.mx/v,p.my/v,vite);
  // À l'arrêt : il respire et jette un œil autour de lui
  const r=1-w,t=G.time+p.i*2.3;o.sq*=1+.012*r*Math.sin(t*2.6);o.hz+=.012*r*Math.sin(t*2.6-.7);if(p.stun>0)o.roll+=Math.sin(G.time*4)*.08;
  if(!arme){marDessine(k,o,x,y,z);return}
  const [S,hy]=marTient(o,p.ang,p.kick);
  marDessine(k,o,x,y,z,()=>{cx.save();arme(HOLD[0]*S,hy,Math.abs(S)<.12?(S<0?-.12:.12):S,1);cx.restore()});
}
