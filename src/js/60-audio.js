// Bruitages et musiques : enregistrements CC0 (src/snd/LICENCE.md), préparés par tools/sons.py.
// Les bruitages sont dans la page ; les musiques sont chargées à la première écoute.
const A={ctx:null,last:{},buf:{},mbuf:{},cur:null};
const SND=/*@@SND@@*/{};
function audioOn(){
  if(!A.ctx){
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    try{A.ctx=new C()}catch(e){return}
    const c=A.ctx;A.out=c.createDynamicsCompressor();A.out.threshold.value=-12;A.out.ratio.value=6;A.out.connect(c.destination);
    A.sfx=c.createGain();A.mus=c.createGain();A.lp=c.createBiquadFilter();A.lp.type='lowpass';A.lp.frequency.value=18000;A.sfx.connect(A.out);A.mus.connect(A.lp);A.lp.connect(A.out);
    volumes();
    for(const k in SND){const s=atob(SND[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);decode(u.buffer).then(b=>{A.buf[k]=b}).catch(()=>{})}
  }
  if(A.ctx.state!=='running')A.ctx.resume().catch(()=>{});
}
// Forme à rappels : la seule que connaissent les vieux Safari
const decode=b=>new Promise((ok,ko)=>A.ctx.decodeAudioData(b,ok,ko));
function volumes(){if(!A.ctx)return;A.mus.gain.cancelScheduledValues(0);A.sfx.gain.value=S.opt.snd?.8:0;A.mus.gain.value=S.opt.mus?.6:0}
// Joue un fichier : volume, vitesse (1 = normale), retard en secondes
function hear(n,v=1,rate=1,at=0){
  const b=A.buf[n];if(!b)return;const c=A.ctx,s=c.createBufferSource(),g=c.createGain();
  s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);g.connect(A.sfx);s.start(c.currentTime+at);
}
const one=(...l)=>{let n;do n=l[Math.random()*l.length|0];while(l.length>1&&n===A.pk);A.pk=n;return n};// jamais deux fois le même de suite
const semi=n=>Math.pow(2,n/12);
// Les sons qui reviennent sans arrêt sont espacés et restent très bas
const GAP={shot:.09,beam:.16,cut:.075,coin:.07,boom:.12,jade:.09,ui:.05};
function sfx(k,o){
  if(!A.ctx||!S.opt.snd||A.ctx.state!=='running')return;
  const t=A.ctx.currentTime;if(t-(A.last[k]||-9)<(GAP[k]||.05))return;A.last[k]=t;const r=rand(.94,1.06),low=1-(o>5?.2:0);
  switch(k){
    case 'shot':
      if(o==='sarbacane')hear(one('pop1','pop2','pop3'),.16,1.25*r);
      else if(o==='riz')hear(one('riz1','riz2'),.17,1.2*r);
      else if(o==='baguettes')hear(one('bam1','bam2','bam3'),.3,1.3*r);
      else if(o==='patate')hear('bois4',.2,.75*r);
      else if(o==='dragon')hear('feu',.17,1.15*r);
      else if(o==='yin'||o==='yang')hear('magie',.14,1.2*r);
      else hear('fuite',.14,1.25*r);break;
    case 'beam':hear('jade2',.1,.8*r);break;
    case 'boom':hear(o>8?one('boum4','boum3'):o>4?one('boum3','boum2'):one('boum1','boum2'),.24+Math.min(.14,(o||0)*.012),r*low);if(o>6)hear('fusee',.1,r,.06);break;
    case 'cut':hear(one('bois1','bois2','bois3','bois5'),.32,1.1*r);if(Math.random()<.4)hear(one('craque1','craque2'),.12,r);break;
    case 'coin':A.cn=t-(A.ct||0)<.5?Math.min(12,(A.cn||0)+1):0;A.ct=t;hear(one('jeton1','jeton2'),.12,semi(A.cn*.5));break;
    case 'jade':hear('jade1',.3,semi(2));hear('gemme',.25,r,.03);hear('jade1',.22,semi(9),.08);break;
    case 'buy':hear('valide',.32,r);hear('jeton2',.2,1,.05);break;
    case 'no':hear('non',.28,.9);break;
    case 'ui':hear('goutte',.24,r);break;
    case 'merge':hear('bois4',.35);hear('j_fusion',.42,1.12,.04);hear('magie',.22,1.1,.08);break;
    case 'clear':hear('j_pas',.34,1.12);break;
    case 'roue':hear('bois5',.2,1.5*r);break;
    case 'gong':hear('gong2',.5,.8);hear('magie',.4,.8,.2);break;
    case 'orfrappe':hear('magie',.16,1.5*r);break;
    case 'win':hear('j_gagne',.5);hear('j_gagne2',.3);hear('gong2',.16);break;
    case 'fail':hear('j_perdu',.42,.92);break;
    case 'boss':hear('gong1',.5,.8);hear('rugit',.5,.9,.25);break;
    case 'frenzy':hear('j_fete',.34,1.15);hear('magie',.25);break;
    case 'ally':if(!S.sk)hear('drone',.22,1.3);hear('j_arrive',.4,1.05,.35);break;
    case 'parry':hear('metal',.28,.85*r);hear('bois4',.4,.8);break;
    case 'stun':hear('ressort',.25,.8);break;
    // La voix du Titan : 0 grogne, 1 s'énerve, 2 hurle. La musique s'efface un instant derrière lui
    case 'hurle':if(t<(A.hu||0)&&!(o>(A.ho||0)))break;A.hu=t+[1,1.5,2.4][o];A.ho=o;hear(['grogne','hurle2','hurle1'][o],[.6,.85,.95][o],rand(.95,1.03));
      if(S.opt.mus){const g=A.mus.gain;g.cancelScheduledValues(t);g.setTargetAtTime(.6*(o?.3:.55),t,.06);g.setTargetAtTime(.6,t+[.8,1.4,2.3][o],.35)}break;
    // Attaques des boss : un son grave qui monte, puis un son propre à chaque matière
    case 'charge':hear('gong1',.32,.62);hear('rugit',.34,.72,.1);hear('magie',.2,.55,.5);break;
    case 'lance':hear('rugit',.42,1.12);hear('fusee',.2,.7);break;
    case 'fissure':hear(o===2||o===3?'tissu':'metal',.2,1.25*r);hear('bois4',.26,1.2*r);break;
    case 'contre':hear('boum2',.4,.9);hear('metal',.34,.7);hear('j_arrive',.34,1.2,.1);break;
    case 'pris':if(o===1)hear('feu',.3,.9);else if(o===2){hear('gong2',.36,1.1);hear('boum3',.3,1.1)}else if(o===3)hear('magie',.34,.7);else if(o===4)hear('gong1',.4,1.5);else{hear('jade2',.34,.8);hear('craque1',.3,.7)}break;
    case 'libre':hear('craque2',.34,1.1);hear('pop1',.3,1.1,.05);break;
    case 'thief':hear('j_voleur',.36,1.15);hear('tissu',.3);break;
    case 'chest':hear('coffre',.5);hear('pieces',.3,1,.16);hear('j_grand',.4,1.08,.22);break;
  }
}
// Durée exacte de chaque boucle. Le fichier déborde de 0,1 s des deux côtés : la reprise tombe au milieu du son
const MUS=/*@@MUS@@*/{};
// [début joué une seule fois, durée de la boucle], ou la durée seule
const musN=n=>Array.isArray(MUS[n])?MUS[n]:[0,MUS[n]],musAt=(n,p)=>{const [d,l]=musN(n);return p<d+l?p:d+(p-d)%l};
const track=()=>OUV.ph?'brigade':G.mode==='titan'?'antre':G.ar&&G.ar.ph==='combat'||G.duel||G.mode==='raid'||G.mode==='eveil'?'combat':G.mode==='pagode'?'pagode':G.mode!=='stage'?'action':isBoss()?'boss':['brigade','aventure','clairiere','voyage'][wi()%4];
function loadMus(n){
  if(A.mbuf[n]!==undefined||location.protocol==='file:')return;A.mbuf[n]=null;
  fetch('mus/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(decode).then(b=>{A.mbuf[n]=b}).catch(()=>{setTimeout(()=>{delete A.mbuf[n]},30000)});
}
function music(){
  if(!A.ctx||A.ctx.state!=='running')return;
  const c=A.ctx,now=c.currentTime,n=S.opt.mus?track():null;
  // Un panneau ouvert étouffe doucement la musique
  const soft=!!UI.sheet;if(A.soft!==soft){A.soft=soft;A.lp.frequency.setTargetAtTime(soft?1600:18000,now,.18)}
  if(n)loadMus(n);
  if(A.cur&&A.cur.n===n||n&&!A.mbuf[n]&&A.cur)return;
  if(A.cur){const o=A.cur;A.cur=null;A.pos=A.pos||{};A.pos[o.n]=musAt(o.n,now-o.t0+o.at);o.g.gain.setTargetAtTime(0,now,.3);o.s.stop(now+2)}
  // Une seule musique reste en mémoire en plus de celle qui joue
  if(!n||!A.mbuf[n])return;for(const k in A.mbuf)if(k!==n&&k!==A.prev&&A.mbuf[k])delete A.mbuf[k];A.prev=n;
  const s=c.createBufferSource(),g=c.createGain(),at=OUV.ph&&OUV.mt?musAt(n,OUV.mt()):(A.pos&&A.pos[n])||0,[d,l]=musN(n);s.buffer=A.mbuf[n];s.loop=true;s.loopStart=.05+d;s.loopEnd=.05+d+l;
  g.gain.setValueAtTime(0,now);g.gain.setTargetAtTime(1,now,at?.35:.08);s.connect(g);g.connect(A.mus);s.start(now,at+.1);A.cur={n,s,g,t0:now,at};
}
