// Bruitages et musique, fabriqués par le navigateur
const A={ctx:null,last:{}};
function audioOn(){
  if(!A.ctx){
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    try{A.ctx=new C()}catch(e){return}
    const c=A.ctx;A.out=c.createDynamicsCompressor();A.out.threshold.value=-16;A.out.connect(c.destination);
    A.sfx=c.createGain();A.mus=c.createGain();A.lp=c.createBiquadFilter();A.lp.type='lowpass';A.lp.frequency.value=15000;A.sfx.connect(A.out);A.mus.connect(A.lp);A.lp.connect(A.out);
    // Un écho court donne de l'espace aux mélodies et aux récompenses, pas aux tirs
    const e=c.createDelay(1),fb=c.createGain(),wet=c.createGain(),cut=c.createBiquadFilter();e.delayTime.value=.27;fb.gain.value=.3;wet.gain.value=.32;cut.type='lowpass';cut.frequency.value=2600;e.connect(cut);cut.connect(fb);fb.connect(e);cut.connect(wet);
    A.musE=c.createGain();A.musE.connect(A.mus);A.musE.connect(e);wet.connect(A.mus);
    const e2=c.createDelay(1),w2=c.createGain(),f2=c.createGain();e2.delayTime.value=.14;w2.gain.value=.25;f2.gain.value=.25;e2.connect(f2);f2.connect(e2);e2.connect(w2);w2.connect(A.sfx);A.sfxE=c.createGain();A.sfxE.connect(A.sfx);A.sfxE.connect(e2);
    A.noise=c.createBuffer(1,c.sampleRate*.6,c.sampleRate);const d=A.noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    volumes();A.next=c.currentTime+.1;A.i=0;
  }
  if(A.ctx.state!=='running')A.ctx.resume().catch(()=>{});
}
function volumes(){if(!A.ctx)return;A.sfx.gain.value=S.opt.snd?.5:0;A.mus.gain.value=S.opt.mus?.2:0}
function tone(f,t,d,{type='triangle',v=.3,to=f,bus=A.sfx,a=.004}={}){const c=A.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.02)}
function hiss(t,d,{f=1800,q=1,v=.25,to=f,bus=A.sfx,type='bandpass'}={}){const c=A.ctx,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=A.noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(Math.max(40,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(g);g.connect(bus);s.start(t,Math.random()*.2);s.stop(t+d+.02)}
const GAP={shot:.055,beam:.08,cut:.06,coin:.045,boom:.09,jade:.06};
const PENTA=[0,2,4,7,9];const note=(n,b=261.6)=>b*Math.pow(2,(PENTA[((n%5)+5)%5]+12*Math.floor(n/5))/12);
function sfx(k,o){
  if(!A.ctx||!S.opt.snd||A.ctx.state!=='running')return;
  const t=A.ctx.currentTime;if(t-(A.last[k]||-9)<(GAP[k]||.03))return;A.last[k]=t;const r=rand(.94,1.06);
  switch(k){
    case 'shot':if(o==='sarbacane')tone(620*r,t,.07,{to:300,v:.12,type:'sine'});else if(o==='riz')hiss(t,.09,{f:900*r,to:2400,v:.1,q:2});else if(o==='baguettes')tone(300*r,t,.06,{to:120,v:.16});else hiss(t,.2,{f:700,to:2600,v:.12});break;
    case 'beam':tone(1250*r,t,.1,{to:760,v:.05,type:'sawtooth'});break;
    case 'boom':tone((130-(o||0)*5)*r,t,.26+(o||0)*.03,{to:36,v:.4,type:'sine'});hiss(t,.2,{f:900,to:200,v:.22,q:.6});break;
    case 'cut':tone(420*r,t,.08,{to:190,v:.22});hiss(t,.07,{f:2600*r,v:.2,q:3});tone(780*r,t+.02,.06,{to:500,v:.1});break;
    case 'coin':A.cn=t-(A.ct||0)<.4?Math.min(12,(A.cn||0)+1):0;A.ct=t;tone(note(5+A.cn%8),t,.09,{type:'sine',v:.09});break;
    case 'jade':tone(note(12),t,.2,{type:'sine',v:.14,bus:A.sfxE});tone(note(14),t+.05,.28,{type:'sine',v:.12,bus:A.sfxE});tone(note(12)*2.76,t,.09,{type:'sine',v:.03});break;
    case 'buy':tone(note(4),t,.07,{v:.18});tone(note(7),t+.05,.12,{v:.18});break;
    case 'no':tone(180,t,.12,{to:130,v:.14,type:'square'});break;
    case 'ui':tone(520,t,.05,{to:700,v:.1,type:'sine'});break;
    case 'merge':for(let i=0;i<5;i++)tone(note(3+i*2),t+i*.055,.26,{v:.18,bus:A.sfxE});tone(120,t,.16,{to:52,v:.32,type:'sine'});hiss(t+.2,.4,{f:5000,to:9000,v:.06,bus:A.sfxE});break;
    case 'clear':[5,7,9].forEach((n,i)=>tone(note(n),t+i*.08,.2,{v:.2}));break;
    case 'win':[3,5,7,8,10].forEach((n,i)=>{tone(note(n),t+i*.1,.42,{v:.22,bus:A.sfxE});tone(note(n-5),t+i*.1,.4,{v:.14});tone(note(n)*2,t+i*.1,.2,{v:.05,type:'sine'})});break;
    case 'fail':[6,4,2].forEach((n,i)=>tone(note(n),t+i*.16,.28,{v:.2}));break;
    case 'boss':tone(82,t,.9,{to:46,v:.5,type:'sawtooth'});hiss(t,.8,{f:400,to:120,v:.3,q:.7});break;
    case 'frenzy':for(let i=0;i<8;i++)tone(note(2+i),t+i*.045,.2,{v:.17,bus:A.sfxE});break;
    case 'ally':hiss(t,1.1,{f:300,to:1500,v:.16,q:1.4});tone(90,t,1,{to:210,v:.12,type:'sawtooth'});[5,8,10].forEach((n,i)=>tone(note(n),t+.45+i*.09,.3,{v:.2,bus:A.sfxE}));break;
    case 'parry':tone(240,t,.12,{to:90,v:.35});hiss(t,.1,{f:3200,v:.25});break;
    case 'stun':tone(300,t,.35,{to:110,v:.25});break;
    case 'thief':tone(700,t,.1,{to:1000,v:.14});tone(800,t+.12,.12,{to:1200,v:.14});break;
    case 'chest':hiss(t,.35,{f:500,to:3000,v:.15});[4,6,8,11].forEach((n,i)=>tone(note(n),t+.25+i*.07,.34,{v:.18,bus:A.sfxE}));break;
  }
}
// Musique : une cithare qui pince la mélodie, une flûte pour le refrain, une nappe, une basse ronde et des bois.
// Forme en 8 mesures (thème, thème, refrain, thème allégé), un ton et un motif par monde. Combats : tambours et tempo plus vif
const MEL=[[7,9,10,9,7,5,4,5,7,7,9,7,5,4,2,4],[5,-9,8,7,5,-9,4,5,7,-9,8,10,8,7,5,4],[10,9,-9,7,9,-9,5,7,4,-9,5,7,-9,9,7,5],[2,4,5,-9,7,5,4,-9,5,7,9,-9,7,5,4,2],[5,5,7,5,8,7,5,4,5,5,7,8,10,8,7,5],[0,-9,3,-9,7,5,-9,3,0,-9,3,5,10,-9,7,-9],[5,-9,5,7,8,-9,7,5,3,-9,5,7,5,3,2,-9]];
const LEAD=[[9,10,12,10],[8,10,9,7],[12,10,9,10],[7,9,10,9],[10,8,10,12],[7,10,8,5],[8,7,10,12]];
const BASE=[261.6,220,293.7,246.9,196,220,207.7];
const ROOT=[0,0,3,2,0,3,1,2];
// Corde pincée : attaque nette, deux harmoniques qui s'éteignent plus vite, un soupçon d'écho
function pluck(f,t,d,v){tone(f,t,d,{v,bus:A.musE,type:'triangle',a:.003});tone(f*2,t,d*.45,{v:v*.35,bus:A.mus,type:'sine',a:.002});tone(f*3,t,d*.18,{v:v*.16,bus:A.mus,type:'sine',a:.001})}
function flute(f,t,d,v){
  const c=A.ctx,o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),m=c.createGain();o.type='sine';o.frequency.setValueAtTime(f*.985,t);o.frequency.linearRampToValueAtTime(f,t+.07);
  l.frequency.value=5.2;m.gain.setValueAtTime(0,t);m.gain.linearRampToValueAtTime(f*.007,t+d*.6);l.connect(m);m.connect(o.frequency);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.07);g.gain.setValueAtTime(v,t+d*.7);g.gain.linearRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(A.musE);o.start(t);l.start(t);o.stop(t+d+.02);l.stop(t+d+.02);hiss(t,.09,{f:f*3,v:v*.12,q:2,bus:A.mus});
}
function pad(f,t,d,v){for(const k of [1,1.004]){const c=A.ctx,o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=f*k;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.35);g.gain.linearRampToValueAtTime(.0001,t+d*1.1);o.connect(g);g.connect(A.mus);o.start(t);o.stop(t+d*1.12)}}
function musicStep(i,t,d,w,boss){
  const s=i%16,bar=Math.floor(i/16)%8,ref=bar===4||bar===5,light=bar>5,b=BASE[w]*(boss?.89:1),root=ROOT[bar],m=MEL[w][s],bus=A.mus;
  if(m>-9&&!(ref&&s%4)&&!(light&&s%2))pluck(note(m-(bar%4===2?2:0),b),t,d*(s%4?2.2:3.4),(s%4?.2:.27)*rand(.9,1.08));
  if(ref&&s%4===0)flute(note(LEAD[w][s/4]-(bar===5&&s===12?2:0),b),t,d*3.7,.17);
  if(s===0){pad(note(root,b/2),t,d*16,.075);pad(note(root+3,b/2),t,d*16,.05)}
  if(s%4===0||s===6||s===14)tone(note(root+(s===6?2:s===14?1:0),b/4),t,d*(s%4?1.4:2.8),{v:s%4?.34:.5,bus,type:'sine',a:.012});
  if(boss?s%4===0||s===6||s===11||s===14:s===0||s===10)tone(boss?96:104,t,.24,{to:44,v:boss?.62:.46,bus,type:'sine',a:.002});
  if(s===4||s===12)tone(980,t,.055,{to:760,v:.1,bus:A.musE,type:'sine',a:.001});
  if(s===7&&bar%2||s===15&&!light)tone(1320,t,.04,{to:1100,v:.06,bus:A.musE,type:'sine',a:.001});
  if(s%2===0||boss)hiss(t,.035,{f:6800,v:(s%4===2?.075:.04)*(boss?1.4:1),bus,type:'highpass'});
  if(boss&&(s===4||s===12))hiss(t,.13,{f:1700,v:.2,bus,q:.7});
  if(s===0&&bar===4)hiss(t,1.4,{f:5200,to:3000,v:.05,bus:A.musE,type:'highpass'});
}
function music(){
  if(!A.ctx||A.ctx.state!=='running'||!S.opt.mus)return;
  const now=A.ctx.currentTime;if(A.next<now-.5)A.next=now+.05;
  // Un panneau ouvert étouffe doucement la musique
  const soft=!!UI.sheet;if(A.soft!==soft){A.soft=soft;A.lp.frequency.setTargetAtTime(soft?1100:15000,now,.18)}
  while(A.next<now+.25){
    const boss=G.mode!=='stage'||isBoss(),d=60/(boss?126:G.frenzy>0?134:100)/2;
    musicStep(A.i++,A.next,d,wi(),boss);A.next+=d;
  }
}
