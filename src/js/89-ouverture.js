// L'ouverture : le film d'Alan (src/web/film), puis l'écran titre du jeu prend sa place image sur image.
// Si le téléphone refuse la lecture, la même histoire est jouée par le jeu : dans la forêt, le panneau du studio tombe du ciel, les pandas s'y agrippent, le panda roux emporte la caméra ; le guide fait un looping sur sa fusée, le titre apparaît, puis la caméra le traverse et descend sur la partie.
// Première visite : langue, puis Google, Discord ou invité. Ensuite : un seul bouton, Jouer. Images : art/ouverture.py et art/foret.py
const OUV={actif:true,mode:0,ph:'',t:0,pret:0};// actif : montrée à tout le monde. Sinon, seulement par ?ouverture=1 (complète) ou ?ouverture=2 (joueur connu)
const OUVFORET=['ov_foret','ov_avant','ov_panneau','ov_roux_p','ov_court0_p','ov_court1_p','ov_pend_p','ov_assis_p'],OUVIMG=['ov_titre','ov_vol','ov_nuage1','ov_nuage2','ov_bouffee1','ov_bouffee2','ov_bouffee3','ov_socle','ov_dossier','cite_fond','o_coton','ov_croisiere'];
// La bande sur son nuage : pandas articulés de 51-marionnette.js, version fine et souriante (art/marionnette.py … ouv)
const OUVBANDE=[{k:'ov_ninja',x:.14,z:.95,y:-.016},{k:'ov_samourai',x:.865,z:.95,y:-.016},{k:'ov_classique',x:.385,z:1.04,y:.02},{k:'ov_dragon',x:.632,z:1.02,y:.016}];
// La trajectoire du numéro en fusée : la même que chemin() dans art/vol.py, à changer ensemble (le panda y est filmé sous le bon angle)
const VOLT=3.9;
function volChemin(t,W,H){
  const R=W*.3,cy=H*.43,bas=cy+R;
  if(t<1.05){const a=t/1.05;return [W*(-.15+.65*(.35*a+.65*a*a)),bas+H*.07*(1-a)*(1-a),.34+.24*a]}
  if(t<2.85){const u=(t-1.05)/1.8,a=2*Math.PI*u+.25*Math.sin(2*Math.PI*u);return [W*.5+Math.sin(a)*R,cy+Math.cos(a)*R,.58+.14*u]}
  const u=(t-2.85)/1.05;return [W*(.5+.95*u+.6*u*u),bas-H*.24*u*u,.72+.3*u+1.6*u*u*u];
}
// Passe d'une pose à l'autre sans à-coup
function poseMele(a,b,w){if(w<=0)return a;const o={};for(const k in a)o[k]=Array.isArray(a[k])?a[k].map((v,i)=>v+(b[k][i]-v)*w):typeof a[k]==='number'?a[k]+(b[k]-a[k])*w:a[k];return o}
const OUVFILM='<video muted playsinline webkit-playsinline preload="auto" disablepictureinpicture disableremoteplayback><source src="film/ouverture.mp4?@@FILM@@" type="video/mp4"><source src="film/ouverture.webm?@@FILM@@" type="video/webm"></video>';
function modeOuverture(){
  const q=new URLSearchParams(location.search),n=+q.get('ouverture');if(!PATE.ov_titre||window.SAISON_ESSAI)return 0;if(n===1||n===2){OUV.essai=true;return n}
  if(!OUV.actif||q.get('test')==='1'||/[#&?](access_token|error_code|error)=/.test(location.href))return 0;
  // Une mise à jour ou un retour dans la même visite ne rejoue pas l'ouverture
  try{if(sessionStorage.getItem('panda-boum.ouv'))return 0}catch(e){}
  return box.get('ouv')||store.load()?2:1;
}
function ouvre(mode){
  OUV.mode=mode;let fin;OUV.fini=new Promise(r=>fin=r);const el=document.createElement('div');el.id='ouv';el.innerHTML=`<canvas></canvas>${mode===1?(+'@@FILM@@'?OUVFILM:'')+'<button class="opasse oson"></button>':''}<div class="obas"></div><button class="opasse"></button><div class="oband"></div>`;$('#app').append(el);$('#app').classList.add('douv');
  const cv=el.querySelector('canvas'),g=cv.getContext('2d'),I={},doux=matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Chaque image est décodée à l'écart, puis recopiée une fois pour toutes sur une toile à la taille de l'écran : rien n'est redécodé pendant le film
  let mort=false;const toile=(u,f,q=1)=>{const i=new Image(),pose=()=>{if(mort)return;const c=document.createElement('canvas'),k=Math.min(1,q);c.width=Math.ceil(i.naturalWidth*k);c.height=Math.ceil(i.naturalHeight*k);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,i.naturalWidth*k,i.naturalHeight*k);f(c,k)};i.onload=()=>i.decode?i.decode().then(pose,pose):pose();i.src=u};
  const fin_=Math.max(.5,Math.min(2,devicePixelRatio||1)*el.clientWidth/880);// les planches de la fusée et de la bande sont prévues pour un écran de 880 points
  const charge=l=>{for(const k of l)if(!I[k]){I[k]={};toile(pateUrl(k),(c,q)=>I[k]={c,q,w:c.width,h:c.height},/^ov_(vol|croisiere)$/.test(k)?fin_:1)}};charge(OUVIMG);
  const planches=OUVBANDE.filter(p=>MAR[p.k]).map(p=>{const u=`pate/mr_${p.k}.webp?v=${MAR[p.k].a[2]}`;toile(u,(c,q)=>{const d={};for(const [n,b] of Object.entries(MAR[p.k].A)){const t=d[n]=document.createElement('canvas');t.width=Math.ceil(b[2]*q);t.height=Math.ceil(b[3]*q);t.getContext('2d').drawImage(c,b[0]*q,b[1]*q,b[2]*q,b[3]*q,0,0,t.width,t.height)}UIM[u]={c,q,scale:1,p:d};c.width=c.height=1},fin_);return u});// chaque pièce sur sa petite toile
  let W,H,D;
  const taille=()=>{W=el.clientWidth;H=el.clientHeight;D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D};taille();addEventListener('resize',taille);
  const ok=k=>I[k]&&I[k].c,larg=k=>PATE[k][2],haut=k=>PATE[k][3];
  // Pose une image par son centre, à la largeur voulue
  const mets=(k,x,y,l,r=0,a=1,f=1)=>{if(!ok(k)||a<=0)return;const h=l*haut(k)/larg(k);g.globalAlpha=Math.min(1,a);g.save();g.translate(x,y);if(r)g.rotate(r);if(f<0)g.scale(-1,1);g.drawImage(I[k].c,-l/2,-h/2,l,h);g.restore();g.globalAlpha=1};
  const lisse=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},rebond=x=>{x=clamp(x,0,1)-1;return 1+x*x*(2.6*x+1.6)};
  const N=[[-.1,.12,1.1,1],[.95,.2,.8,2],[.2,.42,.55,2],[1.1,.52,1.2,1],[-.15,.62,.9,2],[.62,.08,.5,1],[.75,.7,.6,1]].map(([x,y,s,k])=>({x,y,s,k}));
  let trace=[],vol=null,suivant=5,fusee=null,arrive=VOLT*.72;// arrive : quand le nuage de la bande se met à monter
  // ── La forêt : repères en largeur d'écran, comptés depuis le bas pour que tout tienne sur un petit téléphone ──
  const POSE=.95,ROUX=4.35,PRISE=5.35,ENVOL=5.6,FIN=7.55;// secondes : le panneau touche le sol, le panda roux arrive, attrape la caméra, décolle, plein ciel
  const seul=(k,x,y,u,r=0,f=1)=>{if(!ok(k))return;const b=PATE[k];g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(f*u,u);g.drawImage(I[k].c,b[0],b[1],b[2],b[3]);g.restore()};
  // Une case d'une planche, posée par l'origine de son dessin (les pieds), u = points par unité
  const case_=(k,n,x,y,u,r=0,f=1,sx=1,sy=1)=>{if(!ok(k))return;const i=I[k].c,b=PATE[k],w=i.width/4,h=i.height/(b[5]/4);n%=b[5];g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(f*sx*u,sy*u);g.drawImage(i,n%4*w,(n>>2)*h,w,h,b[0],b[1],b[2],b[3]);g.restore()};
  const dessous=k=>PATE[k][1]+PATE[k][3];
  // La bande : départ (x, hauteur, taille), prise sur le panneau (en unités du panneau) ou place au sol, instant du départ
  const BANDE=[{v:0,a:[-.2,.5,1],b:[-225,203],p:'pend',t:1.35},{v:1,a:[1.2,.52,1],b:[262,-300],p:'assis',t:1.6},{v:1,a:[.56,1.12,.32],s:[.63,.4],p:'assis',t:1.75},{v:0,a:[1.25,.42,1],b:[222,203],p:'pend',t:1.95},{v:1,a:[-.25,.44,1],b:[-262,-300],p:'assis',t:2.2},{v:1,a:[.5,1.2,.3],s:[.37,.43],p:'assis',t:2.45}];
  const COURSE=.95,SAUT=.5,UP=.00122,PIED=319;
  let feuilles=null,emporte=false;
  // ── Le film : temps comptés depuis sa fin. Il remplit l'écran, puis, dans le nuage, se cale sur la largeur pour que son titre tombe exactement sur celui du jeu ──
  OUV.mt=()=>film&&film.parentNode?Math.max(0,film.currentTime-1.75):OUV.ph==='foret'?OUV.t:OUV.ph==='vol'&&emporte?FIN+OUV.t:0;
  const film=doux?null:el.querySelector('video'),son=el.querySelector('.oson');let cale=null,panne=!film,fond=false;OUV.film=film;
  if(film){film.muted=true;film.addEventListener('error',()=>panne=true);film.lastElementChild.addEventListener('error',()=>panne=true);film.load()}
  function filme(){
    const d=film.duration||15,reste=d-film.currentTime,e=lisse((2-reste)/1.05),h=W*16/9,plein=Math.max(1,H/h),z=plein+(1-plein)*e,y=(H-h*plein)/2+(H*.3-W*.5457-(H-h*plein)/2)*e;
    film.style.cssText=`width:${W}px;height:${h}px;transform:translate(${W*(1-z)/2}px,${y}px) scale(${z});--m:${(e*7).toFixed(2)}%`;
    if(reste<2.2){if(!fond){fond=true;for(const n of N)n.x-=1.23*(.5+n.s*.6)}dessine(0)}
    if(film.ended||reste<.5)titre();
  }
  const penche=t=>{let a=0;const k=t-POSE;if(k>0)a+=.03*Math.exp(-k*3.2)*Math.sin(k*17);for(const p of BANDE)if(p.b){const q=t-p.t-COURSE-SAUT;if(q>0)a+=(p.b[0]<0?-1:1)*(p.p==='pend'?.022:.016)*Math.exp(-q*2.4)*Math.sin(q*9)}return a+.004*Math.sin(t*1.7)};
  const monte=t=>{const e=clamp((t-ENVOL)/(FIN-ENVOL),0,1);return e*e*(1.9-.9*e)};// 0 au sol, 1 en plein ciel
  function foret(t){
    const m=monte(t),K=W*1.04/1100,tire=t>PRISE?Math.sin(clamp((t-PRISE)/(ENVOL-PRISE),0,1)*Math.PI)*W*.02:0,des=m*W*3.35-tire,y0=H+W*.05,z=1+.05*lisse(t/PRISE),sol=v=>y0-v*W+des;
    g.save();g.translate(W/2,H*.6);g.scale(z,z);g.translate(-W/2,-H*.6);
    seul('ov_foret',W/2,y0+des-dessous('ov_foret')*K,K);
    // Les grandes tiges de devant passent plus vite
    const KA=W*1.14/972*(1+.3*m);seul('ov_avant',W/2+Math.sin(t*.9)*W*.004,H*1.06+m*W*4.6-tire*1.5-dessous('ov_avant')*KA,KA);
    // Le panneau : son ombre grandit, il tombe, il rebondit
    const u=W*.93/880,py=sol(.74),ch=clamp((t-.45)/(POSE-.45),0,1),q=t-POSE,a=penche(t),hs=q<0?(1-ch*ch)*(H*1.05+W*.2):Math.abs(Math.sin(q*9))*Math.exp(-q*6.5)*W*.07;
    if(t>.3){const o=.34*(q<0?ch*ch:1)*(1-m),l=W*(q<0?.2+.28*ch:.5);g.save();g.translate(W/2,py+W*.005);g.scale(1,.13);const G=g.createRadialGradient(0,0,l*.2,0,0,l);G.addColorStop(0,`rgba(38,48,14,${o})`);G.addColorStop(1,'rgba(38,48,14,0)');g.fillStyle=G;g.fillRect(-l,-l,l*2,l*2);g.restore()}
    // Venus du fond, ils passent derrière le panneau ; les autres devant
    const devant=[];for(const p of BANDE)panda(p,t,sol,py,u,a,p.a[2]<1&&t<p.t+COURSE*.62?null:devant);
    if(t>.45&&ok('ov_panneau')){const ec=q<0?.03*ch:-.055*Math.exp(-q*7)*Math.cos(q*21),b=PATE.ov_panneau;g.save();g.translate(W/2,py-hs);g.rotate(a+(q<0?.05*(1-ch):0));g.scale((1-ec)*u,(1+ec)*u);g.translate(0,-PIED);g.drawImage(I.ov_panneau.c,b[0],b[1],b[2],b[3]);g.restore()}
    for(const f of devant)f();
    // Feuilles et poussière soulevées par le choc
    if(q>0&&q<2.4){if(!feuilles)feuilles=Array.from({length:26},(_,i)=>({x:(Math.random()-.5)*.8,vx:(i%2?1:-1)*(.12+Math.random()*.55),vy:.35+Math.random()*.75,r:Math.random()*6,s:.014+Math.random()*.02,c:['#6fae3c','#86bf4a','#4f9a3a','#a3bd5a','#cfa871'][i%5]}));
      for(const f of feuilles){const x=W/2+(f.x+f.vx*(1-Math.exp(-q*2)))*W,y=py-(f.vy*(1-Math.exp(-q*3.4))*.62-q*q*.16)*W;if(y>py+W*.12)continue;g.save();g.globalAlpha=1-lisse((q-1.6)/.8);g.translate(x+Math.sin(q*4+f.r)*W*.012,y);g.rotate(f.r+q*3*Math.sign(f.vx));for(const [c,k,d] of [[f.c,1,0],['rgba(255,255,220,.25)',.5,.14]]){g.fillStyle=c;g.beginPath();g.ellipse(-f.s*W*d,-f.s*W*d,f.s*W*k,f.s*W*.4*k,0,0,7);g.fill()}g.restore()}
      for(let i=0;i<8;i++){const d=(i-3.5)/3.5,e=1-Math.exp(-q*4);mets('o_coton',W/2+d*W*(.36+.16*e),py-W*(.01+.05*(i%3===1))*e+W*.018*(i%2),W*(.075+.03*(i%3)+.1*e),i*2+q,.85*(1-lisse(q/.8)))}}
    g.restore();
    // La jonction entre la forêt et le ciel se cache dans les nuages
    if(m>0){const h=y0+des-PATE.ov_foret[3]*K;for(const [x,y,s,k] of [[.1,-.1,1.1,1],[.85,-.12,1.1,2],[.45,-.02,1.2,1],[0,.08,.95,2],[.95,.08,1,1],[.5,.14,1.1,2]])mets('ov_nuage'+k,x*W,h+y*W,W*.95*s)}
  }
  function panda(p,t,sol,py,u,a,liste){
    const k=t-p.t;if(k<0)return;let f;const [ax,ay,az]=p.a,haute=p.b&&p.b[1]<0;
    const but=p.b?[W/2+(p.b[0]*Math.cos(a)-(p.b[1]-PIED)*Math.sin(a))*u,py+((p.b[1]-PIED)*Math.cos(a)+p.b[0]*Math.sin(a))*u+(p.p==='pend'?200:28)*UP*W]:[p.s[0]*W,sol(p.s[1])];
    // Il court jusqu'à son point d'appel, saute, puis tient sa place
    const ap=p.b?[p.b[0]*u+W/2+(ax<.5?-1:1)*W*.13,sol(.6)]:[but[0]+(ax<but[0]/W?-1:1)*W*.12,but[1]],sens=(k<COURSE?ap[0]-ax*W:but[0]-ap[0])>=0?1:-1,court='ov_court'+p.v+'_p';
    if(k<COURSE){const e=k/COURSE,s=az+(1-az)*e,x=ax*W+(ap[0]-ax*W)*e,y=sol(ay)+(ap[1]-sol(ay))*(az<1?e*e:e);f=()=>case_(court,Math.floor(k*15),x,y,UP*W*s,0,sens)}
    else if(k<COURSE+SAUT){const e=(k-COURSE)/SAUT,h=(haute?.34:.13)*W*4*e*(1-e),x=ap[0]+(but[0]-ap[0])*e,y=ap[1]+(but[1]-ap[1])*e-h,r=sens*(haute?lisse(e)*Math.PI*2:.25*Math.sin(e*Math.PI)),c=85*UP*W;f=()=>{g.save();g.translate(x,y-c);g.rotate(r);case_(court,2,0,c,UP*W,0,sens);g.restore()}}
    else{const q=k-COURSE-SAUT,s=.16*Math.exp(-q*7)*Math.cos(q*20);f=()=>case_('ov_'+p.p+'_p',Math.floor(q*9+p.t*7),but[0],but[1],UP*W,p.b?a*1.5:0,p.b?(p.b[0]<0?-1:1):(p.s[0]<.5?1:-1),1+s,1-s)}
    liste?liste.push(f):f();
  }
  // Le panda roux : il arrive de loin, attrape la caméra, tire, puis nous lâche dans le ciel
  function roux(t){
    if(t<ROUX||t>FIN+1.75)return;const e=clamp((t-ROUX)/(PRISE-ROUX),0,1),s=lisse(e),z=.13+.87*s*s+(t>PRISE?.05*Math.exp(-(t-PRISE)*5)*Math.sin((t-PRISE)*16):0),lache=t-FIN-.75,o=lache>0?lisse(lache):0;
    const x=W*(1.12-.62*lisse(e*1.05)-.12*Math.sin(e*Math.PI))+Math.sin(t*1.9)*W*.012*s-o*W*1.05,y=H*(.12+.28*s)-Math.sin(e*Math.PI)*H*.05+Math.sin(t*4.2)*W*.012-(t>ENVOL?W*.05*lisse((t-ENVOL)*2):0)-o*o*H*.55,L=W*1.27*z*(1-.55*o)/448;
    case_('ov_roux_p',Math.floor(t*16),x,y+196*L,L,Math.sin(t*3.1)*.03*s+(e<1?-.22*Math.sin(e*Math.PI):0)-o*.35);
  }
  const V=VOLT;// durée du numéro
  // La fusée : l'image filmée la plus proche, tournée du petit écart qui reste. Entre deux images, elle glisse donc toujours
  function pilote(sc,n,x,y,z,r){
    if(!ok('ov_'+sc))return;const f=FUSEE[sc][n],u=.0837*W*z,e=f[6]*u;let d=r-f[7];d=Math.atan2(Math.sin(d),Math.cos(d));
    g.save();g.translate(x,y);if(d)g.rotate(-d);const i=I['ov_'+sc],q=i.q;g.drawImage(i.c,f[0]*q,f[1]*q,f[2]*q,f[3]*q,f[4]*u,f[5]*u,f[2]*e,f[3]*e);g.restore();
    // La fumée sort de la tuyère, une bouffée tous les quelques pas, quel que soit le rythme de l'écran
    const bx=x-Math.cos(r)*u*2.5,by=y+Math.sin(r)*u*2.5,p=fusee&&OUV.t-fusee.t<.2?fusee:null,pas=u*.8,l=p?Math.hypot(bx-p.x,by-p.y):0;
    if(!p)fusee={x:bx,y:by,t:OUV.t,n:0};else{let q=pas;for(;q<=l;q+=pas){const k=q/l,i=++p.n,h=Math.sin(i*12.9898)*43758.5,a=h-Math.floor(h);trace.push({x:p.x+(bx-p.x)*k,y:p.y+(by-p.y)*k,s:u*(1.25+.55*a),t:OUV.t,r:a*6,k:1+i%3,vx:(a-.5)*u*.5,vy:(a*7%1-.35)*u*.4})}
      const k=(q-pas)/(l||1);if(q>pas){p.x+=(bx-p.x)*k;p.y+=(by-p.y)*k}p.t=OUV.t}
  }
  function numero(t){if(t<0||t>V)return;const [x,y,z]=volChemin(t,W,H),[x0,y0]=volChemin(Math.max(0,t-.005),W,H),[x1,y1]=volChemin(t+.005,W,H);pilote('vol',Math.min(FUSEE.vol.length-1,Math.round(t*20)),x,y,z,Math.atan2(y0-y1,x1-x0))}
  function fumee(){trace=trace.filter(p=>OUV.t-p.t<1.7);for(const p of trace){const a=(OUV.t-p.t)/1.7,e=1-(1-a)**3;mets('ov_bouffee'+p.k,p.x+p.vx*e,p.y+p.vy*e-a*a*W*.02,p.s*(.5+1.15*e)*(1-a**3),p.r+a*.5,Math.min(1,a*14)*(1-lisse((a-.55)/.45)*.75))}}
  // ── La bande ──
  const RE=marRepos(),pl=(o,c)=>Object.assign({},o,c),bosse=x=>x<=0||x>=1?0:Math.sin(Math.PI*x)**.6;
  function geste(n,i,t){
    // n : 0 salut de la main, 1 saut de joie, 2 balancement à deux mains, 3 la danse du tambour
    const c=OUVBANDE[i].x<.5?1:-1,s=Math.sin(t*10.5),o=pl(RE,{});
    if(n===0){const m=[c*(-1.5-.16*s),-.3,2.3+.12*Math.abs(s)];o[c>0?'hR':'hL']=m;o.roll=c*.07+.02*s;o.hr=c*.1;o.sq=1+.015*s}
    if(n===1){const q=t*1.55%1,h=q<.22?0:(q-.22)/.78;o.z=3.1*h*(1-h);o.sq=q<.22?1-.2*Math.sin(q/.22*Math.PI):1+.07*Math.cos(h*Math.PI*2);o.hL=[1.48,-.25,2.35+.16*s];o.hR=[-1.48,-.25,2.35-.16*s];o.fL=[.44,-.14,.16-.08*h,-.3];o.fR=[-.44,-.14,.16-.08*h,.3];o.hz=.05*Math.sin(q*6.28)}
    if(n===2){const w=Math.sin(t*4.6);o.roll=.17*w;o.hr=.13*w;o.x=.09*w;o.sq=1-.05*Math.cos(t*9.2);o.hL=[1.3,-.4,1.7+.5*w];o.hR=[-1.3,-.4,1.7-.5*w]}
    if(n===3)return dansePose('bond',t*2.1);
    return o;
  }
  function bande(t,ph,y0,P){
    // t : depuis l'arrivée du nuage. Chacun surgit à son tour, puis ils vivent leur vie et suivent la fusée des yeux
    const v=OUV.vise,T=OUV.t;
    OUVBANDE.forEach((p,i)=>{
      const q=t-.28-[.0,.36,.12,.24][i];if(q<0||!MAR[p.k])return;const [x,y,k]=P(W*p.x,y0+W*p.y,.95),u=.00194*W*p.z,sort=Math.min(1,q/.62),e=1-sort;
      // Il bondit hors du nuage, retombe, rebondit un peu
      const haut=sort<1?-.34*e*e*W+Math.sin(sort*Math.PI)*W*.1:0,choc=q>.62?Math.exp(-(q-.62)*7)*Math.cos((q-.62)*19):0;
      let o=pl(RE,{});o.sq=1+.014*Math.sin(T*2.7+i*1.7);o.hz=.014*Math.sin(T*2.7+i*1.7-.7);o.hr=.045*Math.sin(T*1.1+i*2);o.roll=.03*Math.sin(T*1.3+i);o.hL=[.74,-.5,.8+.03*Math.sin(T*2.7+i)];o.hR=[-.74,-.5,.8+.03*Math.sin(T*2.7+i+1)];
      if(ph==='plonge')o=poseMele(o,geste(1,i,OUV.d*2+.14*i),lisse(OUV.d*6));
      else if(q<2.3)o=poseMele(geste(1,i,q*.0+.33),poseMele(geste(0,i,T+i*.4),o,lisse((q-1.8)/.5)),lisse((q-.5)/.25));
      else if(v)o=poseMele(o,geste(0,i,T+i*.5),lisse((T-v[2]-.35-.18*i)*4)*lisse((v[3]-T)*3));
      else{const c=(T*.19+i*.29)%1,n=Math.floor(T*.19+i*.29)+i;o=poseMele(o,geste([2,3,0,1,0,2,3,1][n*3%8],i,T+i*.3),lisse(c*9)*lisse((.52-c)*9))}
      o.nuage=1;o.sq*=1-.16*choc;if(sort<1)o.sq*=1+.12*e;
      // Le regard : la fusée si elle passe, sinon le joueur, avec un coup d'œil au voisin
      const cote=(.5-p.x)*.95,but=v?clamp(Math.atan2(v[0]-x,W*.42),-.82,.82):.35*Math.sin(T*.5+i*2.3)*Math.max(0,Math.sin(T*.23+i));p.h=(p.h||0)+(but-(p.h||0))*.12;o.yaw=clamp(o.yaw+cote*.8,-.85,.85);o.hy=clamp(o.yaw+o.hy+p.h-(v?o.yaw*.8:cote*.4),-.86,.86)-o.yaw;if(v)o.hz+=.03;
      const b=(T*.27+i*.37)%1;o.cligne=b<.035||(b>.07&&b<.1&&i%2===0)||ph==='plonge'&&OUV.d>.12||q>.25&&q<1.15;
      g.globalAlpha=1-lisse((k-2.4)/1.4);if(g.globalAlpha>0)surToile(g,()=>marDessine(p.k,o,x,y-haut*k,u*k));g.globalAlpha=1;
      if(q<.9)for(let j=0;j<4;j++){const d=j-1.5,z=1-Math.exp(-q*5);mets('ov_bouffee'+(1+j%3),x+d*W*(.03+.045*z),y-W*(.02+.05*z*(j%2?1:.5)),W*(.05+.07*z),j*2+q,1-lisse(q/.85))}
    });
  }
  // Le ciel ne change jamais : peint une fois, au quart de la taille
  let cielC=null;function ciel(){
    if(cielC&&cielC.W===W&&cielC.H===H)return cielC;cielC=document.createElement('canvas');cielC.W=W;cielC.H=H;cielC.width=Math.ceil(W/2);cielC.height=Math.ceil(H/2);const c=cielC.getContext('2d');c.scale(cielC.width/W,cielC.height/H);
    const q=c.createLinearGradient(0,0,0,H);q.addColorStop(0,'#3f93dc');q.addColorStop(.55,'#9fd4f2');q.addColorStop(1,'#fdeccb');c.fillStyle=q;c.fillRect(0,0,W,H);
    // Le soleil, hors champ en haut à gauche, comme la lampe de toutes les sculptures
    const so=c.createRadialGradient(W*.04,H*.02,0,W*.04,H*.02,H*.62);so.addColorStop(0,'rgba(255,246,206,.85)');so.addColorStop(.22,'rgba(255,238,190,.38)');so.addColorStop(1,'rgba(255,236,190,0)');c.fillStyle=so;c.fillRect(0,0,W,H);
    return cielC;
  }
  function dessine(dt){
    const t=OUV.t,ph=OUV.ph,pl=ph==='plonge'?OUV.d:0;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
    // Le ciel, les collines, les nuages. En traversant le titre, chaque chose s'écarte selon sa distance
    const Z=1+3.4*lisse(pl/.62)**1.6,cx0=W/2,cy0=H*.32,P=(x,y,p)=>{const k=1+(Z-1)*p;return [cx0+(x-cx0)*k,cy0+(y-cy0)*k,k]};
    g.drawImage(ciel(),0,0,W,H);const fo=ph==='foret',mo=fo?monte(t):1;if(fo&&mo<.45){foret(t);roux(t);return}
    const vit=ph==='vol'||fo?.34:.018,m=fo?0:ph==='vol'?lisse((t-V*.62)/1.2):1;
    if(m>0){const l=Math.max(W*1.25,H*.62),[x,y,k]=P(W/2,H*1.02-l*.36+(1-m)*H*.4,.12);mets('cite_fond',x,y,l*k)}
    for(const n of N){n.x-=dt*vit*(.5+n.s*.6);if(n.x<-.75){n.x=1.6;if(ph==='vol')n.y=Math.random()*.75}const [x,y,k]=P(n.x*W,n.y*H,n.s);mets('ov_nuage'+n.k,x,y-(1-mo)*H*(1.2+n.s),W*.62*n.s*k,0,(1-lisse((k-2.6)/1.4))*Math.min(1,.62+.38*n.s))}
    if(fo){foret(t);roux(t);return}
    fumee();OUV.vise=null;
    if((ph==='titre'||ph==='plonge')&&!doux){if(vol===null&&t>suivant&&!pl){vol=t;suivant=t+11}if(vol!==null){const s=(t-vol)/5;if(s>1)vol=null;else if(!pl){const f=a=>[W*(-.3+1.6*a),H*(.15-.075*Math.sin(a*Math.PI*1.15))-Math.sin(a*19)*W*.012],[x,y]=f(s),[X,Y]=f(s+.002);OUV.vise=[x,y,vol,vol+5];pilote('croisiere',Math.floor(t*13)%FUSEE.croisiere.length,x,y,.5,Math.atan2(y-Y,X-x))}}}
    const te=ph==='vol'?t-V*.7:9;if(te>0){const z=doux?1:rebond(te*1.7),[x,y,k]=P(W/2,H*.3,1);mets('ov_titre',x,y+Math.sin(t*1.6)*W*.006,W*.94*z*k,Math.sin(t*1.1)*.006,1-lisse((k-2)/1.6))}
    // La bande attend sur son nuage
    if(ph==='vol'&&t<V){const [x,y]=volChemin(t,W,H);OUV.vise=[x,y,0,V]}// la bande regarde la fusée : sa place est fixée avant de dessiner les pandas
    const be=t-arrive;if(be>0){const m2=lisse(be*1.25),y0=H*.665+(1-m2)*H*.5+(fond?(W*.793-H*.365)*(ph==='film'?1:1-lisse((t-9.6)/.8)):0),d=Math.sin(t*.8)*W*.008,nu=(k,x,y,l,p)=>{const [a,b,c]=P(x,y,p);mets(k,a,b,l*c,0,1-lisse((c-2.6)/1.4))};
      nu('ov_dossier',W/2-d*1.4,y0+W*.075,W*1.5,.86);bande(be,ph,y0+W*.045,P);nu('ov_socle',W/2+d,y0+W*.165,W*1.42,1)}
    if(ph==='vol'){numero(t);if(emporte)roux(FIN+t)}
  }
  // ── Boutons ──
  const bas=el.querySelector('.obas'),passe=el.querySelector('.opasse:not(.oson)'),B=(l)=>{bas.innerHTML=trHTML(l.map((b,i)=>b[2]?`<button class="btn ${b[1]}" data-i="${i}">${b[0]}</button>`:`<p>${b[0]}</p>`).join(''));bas.classList.remove('la');void bas.offsetWidth;bas.classList.add('la');bas.querySelectorAll('[data-i]').forEach(e=>on(e,()=>l[+e.dataset.i][2](e)))};
  if(son){son.textContent=tr('Son');son.style.display='none';on(son,()=>{audioOn();son.remove();if(film&&film.parentNode){film.muted=false;if(film.paused)film.play().catch(()=>{})}})}
  passe.textContent=tr('Passer');on(passe,()=>{sfx('ui');titre()});
  const va=e=>{audioOn();sfx('win');box.set('ouv',1);plonge()};
  const jouer=()=>{B([[OUV.pret<1?'Chargement…':'Jouer','g play',()=>{if(OUV.pret>=1)va()}]]);if(OUV.pret<1){const a=setInterval(()=>{if(mort||OUV.pret>=1){clearInterval(a);if(!mort&&OUV.ph==='titre')jouer()}},120)}};
  const comptes=()=>{
    let vu='';const pose=()=>{if(mort||OUV.ph!=='titre')return;const L=Object.keys(VIA).filter(viaOn),k=L.join();if(k!==vu||!bas.dataset.c){vu=k;bas.dataset.c=1;
        // Relié à un compte, le joueur revient de la page de connexion directement dans sa partie
        const lien=v=>()=>{audioOn();sfx('ui');if(OUV.essai||isLinked())return va();box.set('ouv',1);try{sessionStorage.setItem('panda-boum.ouv','1')}catch(e){}signVia(v,true)};
        B([[L.length?'Garde ta partie sur tous tes appareils':'Tout est prêt !'],...L.map(v=>[`Continuer avec ${VIA[v]}`,v==='google'?'g':'v',lien(v)]),[L.length?'Jouer en invité':'Jouer',L.length?'':'g play',()=>{if(OUV.pret<1)return jouer();va()}]])}
      askDiscord();setTimeout(pose,300)};pose();
  };
  const langue=()=>B([['Choisis ta langue · Choose your language'],['Français','g',()=>{setLang('fr');sfx('ui');suite()}],['English','v',()=>{setLang('en');sfx('ui');suite()}]]);
  const suite=()=>{buildHud();hud(true);comptes()};
  function titre(fini){if(OUV.ph==='titre'||OUV.ph==='plonge')return;OUV.ph='titre';OUV.t=9;if(fini!==1)arrive=fond||doux?0:8.8;suivant=13;trace=[];fusee=null;passe.remove();if(son)son.remove();if(film){film.classList.add('fini');setTimeout(()=>{film.pause();film.remove()},650)}mode===1?langue():jouer()}
  function plonge(){if(OUV.ph==='plonge')return;OUV.ph='plonge';OUV.d=0;bas.classList.remove('la');bd.classList.add('la');try{sessionStorage.setItem('panda-boum.ouv','1')}catch(e){}$('#hud').style.opacity=0;place2(1);fin()}
  // La caméra bascule : le ciel part vers le haut, la partie monte d'en dessous, une bande de nuages cache la jonction
  function place2(r){$('#c').style.transform=r>0?`translateY(${(r**2.5*55).toFixed(2)}%)`:'';el.style.transform=r<1?`translateY(${(-(1-r)*122).toFixed(2)}%)`:''}
  const bd=el.querySelector('.oband');bd.innerHTML=[[-34,9,0],[28,11,1],[-12,0,1],[48,2,0],[-40,-8,1],[18,-9,0],[58,-7,1]].map(([x,y,k])=>`<img src="${pateUrl('ov_nuage'+(1+k))}" alt="" style="left:${x}%;bottom:${y}%">`).join('');
  let last=performance.now(),debut=0,tic=0;
  const pas=now=>{
    if(mort)return;requestAnimationFrame(pas);const dt=Math.min(.05,(now-last)/1e3);if(dt<.012)return;last=now;
    if(OUV.ph==='film'){// Une coupure du réseau en plein film ne bloque personne
      if(film.currentTime!==cale){cale=film.currentTime;OUV.t=9}else OUV.t+=dt;if(OUV.t>13)return titre();son.style.display='';if((tic=(tic+1)%6)===0)music();filme();return}
    if(OUV.ph==='attente'){
      if(!panne){if(film.readyState>=3&&ok('ov_titre')&&ok('cite_fond')){const lance=()=>{if(OUV.ph!=='attente')return;$('#boot').remove();OUV.ph='film';OUV.t=9;filme()};if(!film.demande){film.demande=1;film.play().then(lance,()=>panne=true)}}
        if(!panne&&now-debut<9000)return;panne=true;if(OUV.ph!=='attente')return}
      if(film&&film.parentNode){film.remove();debut=now}
      if(mode===1&&!doux)charge(OUVFORET);
      if((mode===1&&!doux?[...OUVIMG,...OUVFORET]:mode===1?['ov_titre']:['ov_titre','ov_vol','ov_nuage1','ov_socle']).every(ok)||now-debut>7000){$('#boot').remove();emporte=mode===1&&ok('ov_foret')&&ok('ov_panneau');OUV.ph=emporte?'foret':'vol';OUV.t=0;if(doux)titre();else if(mode===2)passe.style.display=''}return}
    OUV.t+=dt;if(son&&son.style.display&&OUV.ph!=='titre')son.style.display='';if((tic=(tic+1)%6)===0)music();
    if(OUV.ph==='foret'&&OUV.t>=FIN){OUV.t-=FIN;OUV.ph='vol'}
    if(OUV.ph==='vol'&&OUV.t>V+.35){const t=OUV.t,f=trace;titre(1);trace=f;OUV.t=t;suivant=t+4}
    if(OUV.ph==='plonge'){OUV.d+=dt/(doux?.6:2.1);const e=lisse((OUV.d-.4)/.6);if(doux){el.style.opacity=1-OUV.d}else place2(1-e);$('#hud').style.opacity=lisse((OUV.d-.8)*5);
      if(OUV.d>=1){mort=true;for(const u of planches)delete UIM[u];OUV.vise=null;removeEventListener('resize',taille);$('#c').style.transform='';$('#hud').style.opacity='';el.remove();$('#app').classList.remove('douv');OUV.ph='';OUV.d=0;return}}
    dessine(dt);
  };
  debut=performance.now();OUV.ph='attente';if(doux)$('#c').style.transform='';requestAnimationFrame(pas);return OUV.fini;
}
Object.assign(EN,{'Passer':'Skip','Son':'Sound','Chargement…':'Loading…','Garde ta partie sur tous tes appareils':'Keep your game on all your devices','Tout est prêt !':'All set!','Continuer avec Google':'Continue with Google','Continuer avec Discord':'Continue with Discord','Jouer en invité':'Play as guest'});
