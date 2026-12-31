// L'ouverture : le film d'Alan (src/web/film), puis l'écran titre du jeu prend sa place image sur image.
// Si le téléphone refuse la lecture, la même histoire est jouée par le jeu : dans la forêt, le panneau du studio tombe du ciel, les pandas s'y agrippent, le panda roux emporte la caméra ; le guide fait un looping sur sa fusée, le titre apparaît, puis la caméra le traverse et descend sur la partie.
// Première visite : langue, puis Google, Discord ou invité. Ensuite : un seul bouton, Jouer. Images : art/ouverture.py et art/foret.py
const OUV={actif:true,mode:0,ph:'',t:0,pret:0};// actif : montrée à tout le monde. Sinon, seulement par ?ouverture=1 (complète) ou ?ouverture=2 (joueur connu)
const OUVFORET=['ov_foret','ov_avant','ov_panneau','ov_roux_p','ov_court0_p','ov_court1_p','ov_pend_p','ov_assis_p'],OUVIMG=['ov_titre','ov_pilote_p','ov_nuage1','ov_nuage2','cite_fond','o_coton','p_classique','p_ninja','p_samourai','p_dragon','p_pirate'];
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
  const charge=l=>{for(const k of l)if(!I[k]){const i=new Image();i.src=pateUrl(k);I[k]=i}};charge(OUVIMG);
  let W,H,D,mort=false;
  const taille=()=>{W=el.clientWidth;H=el.clientHeight;D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D};taille();addEventListener('resize',taille);
  const ok=k=>I[k]&&I[k].complete&&I[k].naturalWidth,larg=k=>PATE[k][2],haut=k=>PATE[k][3];
  // Pose une image par son centre, à la largeur voulue
  const mets=(k,x,y,l,r=0,a=1,f=1)=>{if(!ok(k)||a<=0)return;const h=l*haut(k)/larg(k);g.globalAlpha=Math.min(1,a);g.save();g.translate(x,y);if(r)g.rotate(r);if(f<0)g.scale(-1,1);g.drawImage(I[k],-l/2,-h/2,l,h);g.restore();g.globalAlpha=1};
  const lisse=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},rebond=x=>{x=clamp(x,0,1)-1;return 1+x*x*(2.6*x+1.6)};
  const N=[[-.1,.12,1.1,1],[.95,.2,.8,2],[.2,.42,.55,2],[1.1,.52,1.2,1],[-.15,.62,.9,2],[.62,.08,.5,1],[.75,.7,.6,1]].map(([x,y,s,k])=>({x,y,s,k}));
  let trace=[],vol=null,suivant=5;
  // ── La forêt : repères en largeur d'écran, comptés depuis le bas pour que tout tienne sur un petit téléphone ──
  const POSE=.95,ROUX=4.35,PRISE=5.35,ENVOL=5.6,FIN=7.55;// secondes : le panneau touche le sol, le panda roux arrive, attrape la caméra, décolle, plein ciel
  const seul=(k,x,y,u,r=0,f=1)=>{if(!ok(k))return;const b=PATE[k];g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(f*u,u);g.drawImage(I[k],b[0],b[1],b[2],b[3]);g.restore()};
  // Une case d'une planche, posée par l'origine de son dessin (les pieds), u = points par unité
  const case_=(k,n,x,y,u,r=0,f=1,sx=1,sy=1)=>{if(!ok(k))return;const i=I[k],b=PATE[k],w=i.naturalWidth/4,h=i.naturalHeight/(b[5]/4);n%=b[5];g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(f*sx*u,sy*u);g.drawImage(i,n%4*w,(n>>2)*h,w,h,b[0],b[1],b[2],b[3]);g.restore()};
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
    if(t>.45&&ok('ov_panneau')){const ec=q<0?.03*ch:-.055*Math.exp(-q*7)*Math.cos(q*21),b=PATE.ov_panneau;g.save();g.translate(W/2,py-hs);g.rotate(a+(q<0?.05*(1-ch):0));g.scale((1-ec)*u,(1+ec)*u);g.translate(0,-PIED);g.drawImage(I.ov_panneau,b[0],b[1],b[2],b[3]);g.restore()}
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
  const V=3.5;// durée du numéro
  function chemin(s){
    const R=W*.3,cy=H*.43,bas=cy+R;
    if(s<.3){const a=s/.3;return [W*(-.25+.75*a),bas+H*.06*(1-a)*(1-a),.36+.2*a]}
    if(s<.72){const a=(s-.3)/.42*2*Math.PI;return [W*.5+Math.sin(a)*R,cy+Math.cos(a)*R,.56+.16*(s-.3)/.42]}
    const a=(s-.72)/.28;return [W*(.5+1.15*a),bas-H*.3*a*a,.72+.95*a*a];
  }
  function pilote(s,k=1,f=chemin){
    if(s<0||s>1||!ok('ov_pilote_p'))return;const [x,y,z]=f(s),[x2,y2]=f(Math.min(1,s+.006)),r=Math.atan2(y2-y,x2-x),i=I.ov_pilote_p,b=PATE.ov_pilote_p,n=Math.floor(OUV.t*15)%12,w=i.naturalWidth/4,h=i.naturalHeight/3,l=W*.72*z*k,L=l*b[3]/b[2];
    if(!trace.length||OUV.t-trace[trace.length-1].t>.028)trace.push({x:x-Math.cos(r)*l*.42,y:y-Math.sin(r)*l*.42+l*.08,s:l*.17,t:OUV.t,r:Math.random()*6});
    g.save();g.translate(x,y);g.rotate(r);g.drawImage(i,n%4*w,(n>>2)*h,w,h,-l/2,-L/2,l,L);g.restore();
  }
  function fumee(){trace=trace.filter(p=>OUV.t-p.t<1.5);for(const p of trace){const a=(OUV.t-p.t)/1.5;mets('o_coton',p.x,p.y,p.s*(1+a*1.7),p.r+a,1-a*a)}}
  function dessine(dt){
    const t=OUV.t,ph=OUV.ph,pl=ph==='plonge'?OUV.d:0;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
    // Le ciel, les collines, les nuages. En traversant le titre, chaque chose s'écarte selon sa distance
    const Z=1+3.4*lisse(pl/.62)**1.6,cx0=W/2,cy0=H*.32,P=(x,y,p)=>{const k=1+(Z-1)*p;return [cx0+(x-cx0)*k,cy0+(y-cy0)*k,k]};
    const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#3f93dc');q.addColorStop(.55,'#9fd4f2');q.addColorStop(1,'#fdeccb');g.fillStyle=q;g.fillRect(0,0,W,H);const fo=ph==='foret',mo=fo?monte(t):1;if(fo&&mo<.45){foret(t);roux(t);return}
    const vit=ph==='vol'||fo?.34:.018,m=fo?0:ph==='vol'?lisse((t-V*.62)/1.2):1;
    if(m>0){const l=Math.max(W*1.25,H*.62),[x,y,k]=P(W/2,H*1.02-l*.36+(1-m)*H*.4,.12);mets('cite_fond',x,y,l*k)}
    for(const n of N){n.x-=dt*vit*(.5+n.s*.6);if(n.x<-.75){n.x=1.6;if(ph==='vol')n.y=Math.random()*.75}const [x,y,k]=P(n.x*W,n.y*H,n.s);mets('ov_nuage'+n.k,x,y-(1-mo)*H*(1.2+n.s),W*.62*n.s*k,0,1-lisse((k-2.6)/1.4))}
    if(fo){foret(t);roux(t);return}
    fumee();
    if((ph==='titre'||ph==='plonge')&&!doux){if(vol===null&&t>suivant){vol=t;suivant=t+11}if(vol!==null){const s=(t-vol)/4.6;if(s>1)vol=null;else if(!pl)pilote(s,.5,a=>[W*(-.3+1.6*a),H*(.17-.09*Math.sin(a*Math.PI)),.62])}}
    const te=ph==='vol'?t-V*.7:9;if(te>0){const z=doux?1:rebond(te*1.7),[x,y,k]=P(W/2,H*.3,1);mets('ov_titre',x,y+Math.sin(t*1.6)*W*.006,W*.94*z*k,Math.sin(t*1.1)*.006,1-lisse((k-2)/1.6))}
    // La bande attend sur son nuage
    const be=ph==='vol'?t-V*.86:9;if(be>0){const m2=lisse(be*1.3),y0=H*.665+(1-m2)*H*.5+(fond?(W*.793-H*.365)*(ph==='film'?1:1-lisse((t-9.6)/.8)):0),K=['p_ninja','p_classique','p_dragon','p_samourai'];
      const [nx,ny,nk]=P(W/2,y0+W*.13,.95);K.forEach((k,i)=>{const h=Math.abs(Math.sin(t*2.6+i*1.9)),u=(t*.37+i*.31)%1<.3?h*W*.05:0,[x,y,z]=P(W*(.17+.22*i),y0-u+(i%3?0:W*.02),.95);mets(k,x,y-W*.02*z,W*.27*z*larg(k)/215,0,1-lisse((z-2.4)/1.4),i>1?-1:1)});mets('ov_nuage1',nx,ny,W*1.3*nk,0,1-lisse((nk-2.6)/1.4))}
    if(ph==='vol'){pilote(t/V);if(emporte)roux(FIN+t)}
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
  function titre(){if(OUV.ph==='titre'||OUV.ph==='plonge')return;OUV.ph='titre';OUV.t=9;suivant=13;trace=[];passe.remove();if(son)son.remove();if(film){film.classList.add('fini');setTimeout(()=>{film.pause();film.remove()},650)}mode===1?langue():jouer()}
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
      if((mode===1&&!doux?[...OUVIMG,...OUVFORET]:mode===1?['ov_titre']:['ov_titre','ov_pilote_p']).every(ok)||now-debut>7000){$('#boot').remove();emporte=mode===1&&ok('ov_foret')&&ok('ov_panneau');OUV.ph=emporte?'foret':'vol';OUV.t=0;if(doux)titre();else if(mode===2)passe.style.display=''}return}
    OUV.t+=dt;if(son&&son.style.display&&OUV.ph!=='titre')son.style.display='';if((tic=(tic+1)%6)===0)music();
    if(OUV.ph==='foret'&&OUV.t>=FIN){OUV.t-=FIN;OUV.ph='vol'}
    if(OUV.ph==='vol'&&OUV.t>V+.35){const t=OUV.t;titre();OUV.t=t;suivant=t+6}
    if(OUV.ph==='plonge'){OUV.d+=dt/(doux?.6:2.1);const e=lisse((OUV.d-.4)/.6);if(doux){el.style.opacity=1-OUV.d}else place2(1-e);$('#hud').style.opacity=lisse((OUV.d-.8)*5);
      if(OUV.d>=1){mort=true;removeEventListener('resize',taille);$('#c').style.transform='';$('#hud').style.opacity='';el.remove();$('#app').classList.remove('douv');OUV.ph='';OUV.d=0;return}}
    dessine(dt);
  };
  debut=performance.now();OUV.ph='attente';if(doux)$('#c').style.transform='';requestAnimationFrame(pas);return OUV.fini;
}
Object.assign(EN,{'Passer':'Skip','Son':'Sound','Chargement…':'Loading…','Garde ta partie sur tous tes appareils':'Keep your game on all your devices','Tout est prêt !':'All set!','Continuer avec Google':'Continue with Google','Continuer avec Discord':'Continue with Discord','Jouer en invité':'Play as guest'});
