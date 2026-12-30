// L'ouverture : le studio présente, le guide fait un looping sur sa fusée, le titre apparaît, puis la caméra le traverse et descend sur la partie.
// Première visite : langue, puis Google, Discord ou invité. Ensuite : un seul bouton, Jouer. Images : art/ouverture.py
const OUV={actif:false,mode:0,ph:'',t:0,pret:0};// actif : montrée à tout le monde. Sinon, seulement par ?ouverture=1 (complète) ou ?ouverture=2 (joueur connu)
const OUVIMG=['ov_titre','ov_studio','ov_pilote_p','ov_nuage1','ov_nuage2','cite_fond','o_coton','p_classique','p_ninja','p_samourai','p_dragon','p_pirate'];
function modeOuverture(){
  const q=new URLSearchParams(location.search),n=+q.get('ouverture');if(!PATE.ov_titre)return 0;if(n===1||n===2){OUV.essai=true;return n}
  if(!OUV.actif||q.get('test')==='1'||/[#&?](access_token|error_code|error)=/.test(location.href))return 0;
  // Une mise à jour ou un retour dans la même visite ne rejoue pas l'ouverture
  try{if(sessionStorage.getItem('panda-boum.ouv'))return 0}catch(e){}
  return box.get('ouv')||store.load()?2:1;
}
function ouvre(mode){
  OUV.mode=mode;let fin;OUV.fini=new Promise(r=>fin=r);const el=document.createElement('div');el.id='ouv';el.innerHTML='<canvas></canvas><div class="obas"></div><button class="opasse"></button><div class="oband"></div>';$('#app').append(el);$('#app').classList.add('douv');
  const cv=el.querySelector('canvas'),g=cv.getContext('2d'),I={},doux=matchMedia('(prefers-reduced-motion:reduce)').matches;let W,H,D,mort=false;
  for(const k of OUVIMG){const i=new Image();i.src=pateUrl(k);I[k]=i}
  const taille=()=>{W=el.clientWidth;H=el.clientHeight;D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D};taille();addEventListener('resize',taille);
  const ok=k=>I[k].complete&&I[k].naturalWidth,larg=k=>PATE[k][2],haut=k=>PATE[k][3];
  // Pose une image par son centre, à la largeur voulue
  const mets=(k,x,y,l,r=0,a=1,f=1)=>{if(!ok(k)||a<=0)return;const h=l*haut(k)/larg(k);g.globalAlpha=Math.min(1,a);g.save();g.translate(x,y);if(r)g.rotate(r);if(f<0)g.scale(-1,1);g.drawImage(I[k],-l/2,-h/2,l,h);g.restore();g.globalAlpha=1};
  const lisse=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},rebond=x=>{x=clamp(x,0,1)-1;return 1+x*x*(2.6*x+1.6)};
  const N=[[-.1,.12,1.1,1],[.95,.2,.8,2],[.2,.42,.55,2],[1.1,.52,1.2,1],[-.15,.62,.9,2],[.62,.08,.5,1],[.75,.7,.6,1]].map(([x,y,s,k])=>({x,y,s,k}));
  let trace=[],vol=null,suivant=5;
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
    if(ph==='studio'){
      const q=g.createRadialGradient(W/2,H*.44,10,W/2,H*.44,H*.6);q.addColorStop(0,'#6b4a94');q.addColorStop(1,'#241836');g.fillStyle=q;g.fillRect(0,0,W,H);
      for(let i=0;i<26;i++){const a=i*2.4,r=(.16+.34*((i*37%100)/100))*H,e=lisse((t-.25-i*.012)*1.6);g.globalAlpha=e*(.35+.65*Math.abs(Math.sin(t*2+i)));g.fillStyle=i%3?'#ffd45e':'#fff4d2';g.beginPath();g.arc(W/2+Math.cos(a)*r*.62*e,H*.44+Math.sin(a)*r*e,1.5+i%3,0,7);g.fill()}
      g.globalAlpha=1;const z=doux?1:rebond((t-.12)*1.7);if(z>0)mets('ov_studio',W/2,H*.42,W*.82*z*(1+t*.012));
      g.globalAlpha=lisse((t-.95)*2.4);g.fillStyle='#fff4d2';g.font=`${W*.068}px Lilita`;g.textAlign='center';g.fillText(tr('présente'),W/2,H*.63);g.globalAlpha=1;
      if(t<2.35)return;g.globalAlpha=lisse((t-2.35)*2.2);
    }
    // Le ciel, les collines, les nuages. En traversant le titre, chaque chose s'écarte selon sa distance
    const Z=1+3.4*lisse(pl/.62)**1.6,cx0=W/2,cy0=H*.32,P=(x,y,p)=>{const k=1+(Z-1)*p;return [cx0+(x-cx0)*k,cy0+(y-cy0)*k,k]};
    const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#3f93dc');q.addColorStop(.55,'#9fd4f2');q.addColorStop(1,'#fdeccb');g.fillStyle=q;g.fillRect(0,0,W,H);if(ph==='studio'){g.globalAlpha=1;return}
    const vit=ph==='vol'?.34:.018,m=ph==='vol'?lisse((t-V*.62)/1.2):1;
    if(m>0){const l=Math.max(W*1.25,H*.62),[x,y,k]=P(W/2,H*1.02-l*.36+(1-m)*H*.4,.12);mets('cite_fond',x,y,l*k)}
    for(const n of N){n.x-=dt*vit*(.5+n.s*.6);if(n.x<-.75){n.x=1.6;if(ph==='vol')n.y=Math.random()*.75}const [x,y,k]=P(n.x*W,n.y*H,n.s);mets('ov_nuage'+n.k,x,y,W*.62*n.s*k,0,1-lisse((k-2.6)/1.4))}
    fumee();
    if(ph!=='vol'&&!doux){if(vol===null&&t>suivant){vol=t;suivant=t+11}if(vol!==null){const s=(t-vol)/4.6;if(s>1)vol=null;else if(!pl)pilote(s,.5,a=>[W*(-.3+1.6*a),H*(.17-.09*Math.sin(a*Math.PI)),.62])}}
    const te=ph==='vol'?t-V*.7:9;if(te>0){const z=doux?1:rebond(te*1.7),[x,y,k]=P(W/2,H*.3,1);mets('ov_titre',x,y+Math.sin(t*1.6)*W*.006,W*.94*z*k,Math.sin(t*1.1)*.006,1-lisse((k-2)/1.6))}
    // La bande attend sur son nuage
    const be=ph==='vol'?t-V*.86:9;if(be>0){const m2=lisse(be*1.3),y0=H*.665+(1-m2)*H*.5,K=['p_ninja','p_classique','p_dragon','p_samourai'];
      const [nx,ny,nk]=P(W/2,y0+W*.13,.95);K.forEach((k,i)=>{const h=Math.abs(Math.sin(t*2.6+i*1.9)),u=(t*.37+i*.31)%1<.3?h*W*.05:0,[x,y,z]=P(W*(.17+.22*i),y0-u+(i%3?0:W*.02),.95);mets(k,x,y-W*.02*z,W*.27*z*larg(k)/215,0,1-lisse((z-2.4)/1.4),i>1?-1:1)});mets('ov_nuage1',nx,ny,W*1.3*nk,0,1-lisse((nk-2.6)/1.4))}
    if(ph==='vol')pilote(t/V);
  }
  // ── Boutons ──
  const bas=el.querySelector('.obas'),passe=el.querySelector('.opasse'),B=(l)=>{bas.innerHTML=trHTML(l.map((b,i)=>b[2]?`<button class="btn ${b[1]}" data-i="${i}">${b[0]}</button>`:`<p>${b[0]}</p>`).join(''));bas.classList.remove('la');void bas.offsetWidth;bas.classList.add('la');bas.querySelectorAll('[data-i]').forEach(e=>on(e,()=>l[+e.dataset.i][2](e)))};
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
  function titre(){if(OUV.ph==='titre'||OUV.ph==='plonge')return;OUV.ph='titre';OUV.t=9;suivant=13;trace=[];passe.remove();mode===1?langue():jouer()}
  function plonge(){if(OUV.ph==='plonge')return;OUV.ph='plonge';OUV.d=0;bas.classList.remove('la');bd.classList.add('la');try{sessionStorage.setItem('panda-boum.ouv','1')}catch(e){}$('#hud').style.opacity=0;place2(1);fin()}
  // La caméra bascule : le ciel part vers le haut, la partie monte d'en dessous, une bande de nuages cache la jonction
  function place2(r){$('#c').style.transform=r>0?`translateY(${(r**2.5*55).toFixed(2)}%)`:'';el.style.transform=r<1?`translateY(${(-(1-r)*122).toFixed(2)}%)`:''}
  const bd=el.querySelector('.oband');bd.innerHTML=[[-34,9,0],[28,11,1],[-12,0,1],[48,2,0],[-40,-8,1],[18,-9,0],[58,-7,1]].map(([x,y,k])=>`<img src="${pateUrl('ov_nuage'+(1+k))}" alt="" style="left:${x}%;bottom:${y}%">`).join('');
  let last=performance.now();
  const pas=now=>{
    if(mort)return;requestAnimationFrame(pas);const dt=Math.min(.05,(now-last)/1e3);if(dt<.012)return;last=now;
    if(OUV.ph==='attente'){if(ok('ov_studio')&&ok('ov_titre')||now-debut>4000){$('#boot').remove();OUV.ph=mode===1?'studio':'vol';OUV.t=0;if(doux)titre();else if(mode===2)passe.style.display=''}return}
    OUV.t+=dt;
    if(OUV.ph==='studio'&&OUV.t>2.85){OUV.ph='vol';OUV.t=0}
    if(OUV.ph==='vol'&&OUV.t>V+.35){const t=OUV.t;titre();OUV.t=t;suivant=t+6}
    if(OUV.ph==='plonge'){OUV.d+=dt/(doux?.6:2.1);const e=lisse((OUV.d-.4)/.6);if(doux){el.style.opacity=1-OUV.d}else place2(1-e);$('#hud').style.opacity=lisse((OUV.d-.8)*5);
      if(OUV.d>=1){mort=true;removeEventListener('resize',taille);$('#c').style.transform='';$('#hud').style.opacity='';el.remove();$('#app').classList.remove('douv');OUV.ph='';OUV.d=0;return}}
    dessine(dt);
  };
  const debut=performance.now();OUV.ph='attente';if(doux)$('#c').style.transform='';requestAnimationFrame(pas);return OUV.fini;
}
Object.assign(EN,{'présente':'presents','Passer':'Skip','Chargement…':'Loading…','Garde ta partie sur tous tes appareils':'Keep your game on all your devices','Tout est prêt !':'All set!','Continuer avec Google':'Continue with Google','Continuer avec Discord':'Continue with Discord','Jouer en invité':'Play as guest'});
