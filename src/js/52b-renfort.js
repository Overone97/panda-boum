// Le Renfort, image par image (art/renforts.py) : le panda roux sur sa balançoire, ou le bébé phénix pendant la saison.
// Il se retourne en passant par les vues de face, penche dans le sens du vol, et sa boucle ne s'arrête jamais. Il ne tremble pas quand il tire.
const RFE={roux:.95,phx:1},RFV={roux:[1.55,20],phx:[.68,12]};   // taille ; durée de la boucle et nombre d'images
function renfortPlanche(k){
  const M=RENF[k],n='rf_'+k;let s=R.sp[n];if(s){s.at=G.time;return s.c?s:null}
  s=R.sp[n]={vb:[0,0,9,9],scale:1,c:null,at:G.time,q:1};const img=new Image();img.decoding='async';
  img.onload=()=>(img.decode?img.decode().catch(()=>{}):Promise.resolve()).then(()=>file(()=>{if(R.sp[n]!==s)return;const q=s.q=Math.min(1,R.k*R.dpr*Z*RFE[k]*1.1/RENF.r),c=document.createElement('canvas');c.width=Math.ceil(M.t[0]*q);c.height=Math.ceil(M.t[1]*q);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,M.t[0]*q,M.t[1]*q);s.c=garde(c)}));
  img.onerror=()=>{setTimeout(()=>{if(R.sp[n]===s)delete R.sp[n]},4000)};img.src=`pate/${n}.webp?v=${M.t[2]}`;return null;
}
function drawAlly(){
  const a=G.allyPos;if(!a)return;const k=S.sk?'phx':'roux',[x,y]=allyXY(),t=G.allyT,dt=R.dt||0,z=RFE[k];
  if(t&&t.hp>0){const d=toX(t.u)-x;if(d*(a.f||1)<-30)a.f=-(a.f||1)}const f=a.f||1;
  cx.globalAlpha=.2;cx.fillStyle=INK;cx.beginPath();cx.ellipse(x,toY(a.u,a.v)+14,50,14,0,0,7);cx.fill();cx.globalAlpha=1;
  // Demi-tour en un tiers de seconde, et il penche quand il accélère
  if(a.yaw===undefined)a.yaw=50*f;const d=50*f-a.yaw,m=dt*300;a.yaw+=Math.abs(d)<m?d:Math.sign(d)*m;
  const vx=a.px===undefined||!dt?0:(a.u-a.px)*VX/dt;a.px=a.u;a.pen=(a.pen||0)+(clamp(vx/900,-.16,.16)-(a.pen||0))*Math.min(1,dt*4);
  const s=renfortPlanche(k),Y=y+(k==='phx'?62:20);
  if(!s)return;
  const V=RENF.v;let n=0;for(let i=1;i<V.length;i++)if(Math.abs(V[i]-a.yaw)<Math.abs(V[n]-a.yaw))n=i;
  const [T,N]=RFV[k],c=RENF[k].k[n][Math.floor(G.time/T*N)%N],q=s.q,pv=k==='phx'?-80:-225;
  cx.save();cx.translate(x,Y+pv*z);cx.rotate(a.pen);cx.scale(z,z);cx.translate(0,-pv);
  cx.drawImage(s.c,c[0]*q,c[1]*q,c[2]*q,c[3]*q,c[4],c[5],c[2]/RENF.r,c[3]/RENF.r);
  if(k==='roux'){
    // Les hélices tournent sous chaque angle
    const w=V[n]*MD,C=Math.cos(w)*1.58,B=Math.sin(w)*1.58;
    for(const e of [-1,1]){const X=e*C*MU,H=-5.52*MCP-e*B*MSP,l=.5+.5*Math.abs(Math.sin(G.time*31+e));cx.globalAlpha=.45;cx.fillStyle='#fff6e4';cx.beginPath();cx.ellipse(X,H,46,11,0,0,7);cx.fill();cx.globalAlpha=1;cx.strokeStyle=BROWN;cx.lineWidth=6;cx.lineCap='round';cx.beginPath();cx.moveTo(X-44*l,H-3);cx.lineTo(X+44*l,H+3);cx.stroke()}}
  cx.restore();
  if(k==='phx'&&S.opt.fx&&Math.random()<dt*14)part({k:'dot',x:x-50*Math.sin(a.yaw*MD)+rand(-20,20),y:Y-26,vx:rand(-20,20),vy:rand(20,60),g:-40,c:pick(['#ffb340','#ff7a2a','#ffd257']),s:rand(3,5.5),life:.7});
}
// Reparti depuis un moment : sa planche est rendue à la mémoire
function renfortRange(){for(const k in RFE){const s=R.sp['rf_'+k];if(s&&s.c&&G.time-s.at>25){delete R.sp['rf_'+k];if(cx.oublie)cx.oublie(s.c)}}}
