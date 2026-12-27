// Bruitages et musique, fabriqués par le navigateur
const A={ctx:null,last:{}};
function audioOn(){
  if(!A.ctx){
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    try{A.ctx=new C()}catch(e){return}
    const c=A.ctx;A.out=c.createDynamicsCompressor();A.out.threshold.value=-16;A.out.connect(c.destination);
    A.sfx=c.createGain();A.mus=c.createGain();A.sfx.connect(A.out);A.mus.connect(A.out);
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
    case 'jade':tone(note(12),t,.2,{type:'sine',v:.14});tone(note(14),t+.05,.25,{type:'sine',v:.12});break;
    case 'buy':tone(note(4),t,.07,{v:.18});tone(note(7),t+.05,.12,{v:.18});break;
    case 'no':tone(180,t,.12,{to:130,v:.14,type:'square'});break;
    case 'ui':tone(520,t,.05,{to:700,v:.1,type:'sine'});break;
    case 'merge':for(let i=0;i<5;i++)tone(note(3+i*2),t+i*.06,.22,{v:.2});hiss(t+.2,.4,{f:5000,to:9000,v:.07});break;
    case 'clear':[5,7,9].forEach((n,i)=>tone(note(n),t+i*.08,.2,{v:.2}));break;
    case 'win':[3,5,7,8,10].forEach((n,i)=>{tone(note(n),t+i*.1,.35,{v:.24});tone(note(n-5),t+i*.1,.35,{v:.12,type:'square'})});break;
    case 'fail':[6,4,2].forEach((n,i)=>tone(note(n),t+i*.16,.28,{v:.2}));break;
    case 'boss':tone(82,t,.9,{to:46,v:.5,type:'sawtooth'});hiss(t,.8,{f:400,to:120,v:.3,q:.7});break;
    case 'frenzy':for(let i=0;i<8;i++)tone(note(2+i),t+i*.045,.16,{v:.18,type:'square'});break;
    case 'parry':tone(240,t,.12,{to:90,v:.35});hiss(t,.1,{f:3200,v:.25});break;
    case 'stun':tone(300,t,.35,{to:110,v:.25});break;
    case 'thief':tone(700,t,.1,{to:1000,v:.14});tone(800,t+.12,.12,{to:1200,v:.14});break;
    case 'chest':hiss(t,.35,{f:500,to:3000,v:.15});[4,6,8,11].forEach((n,i)=>tone(note(n),t+.25+i*.07,.3,{v:.2}));break;
  }
}
// Petite boucle : basse, percussions et mélodie, un ton et un motif par monde
const MEL=[[7,9,10,9,7,5,4,5,7,7,9,7,5,4,2,4],[5,-9,8,7,5,-9,4,5,7,-9,8,10,8,7,5,4],[10,9,-9,7,9,-9,5,7,4,-9,5,7,-9,9,7,5],[2,4,5,-9,7,5,4,-9,5,7,9,-9,7,5,4,2],[5,5,7,5,8,7,5,4,5,5,7,8,10,8,7,5],[0,-9,3,-9,7,5,-9,3,0,-9,3,5,10,-9,7,-9]];
const BASE=[261.6,220,293.7,246.9,196,220];
function music(){
  if(!A.ctx||A.ctx.state!=='running'||!S.opt.mus)return;
  const now=A.ctx.currentTime;if(A.next<now-.5)A.next=now+.05;
  while(A.next<now+.25){
    const w=wi(),boss=G.mode!=='stage'||isBoss(),fz=G.frenzy>0,d=60/(boss?132:fz?140:106)/2,i=A.i++,b=BASE[w]*(boss?.89:1),t=A.next,bar=Math.floor(i/16)%4,m=MEL[w][i%16];
    if(m>-9&&(bar!==3||i%2===0))tone(note(m-(bar===2?2:0),b),t,d*1.6,{v:.3,bus:A.mus,type:'triangle'});
    if(i%2===0)tone(note([0,0,3,2][bar]-10+(i%8===6?2:0),b),t,d*1.5,{v:.5,bus:A.mus,type:'sine'});
    if(i%4===0)tone(120,t,.12,{to:45,v:.7,bus:A.mus,type:'sine'});
    if(i%4===2||boss)hiss(t,.05,{f:6000,v:.16,bus:A.mus,type:'highpass'});
    if(i%8===4)hiss(t,.12,{f:1900,v:.3,bus:A.mus,q:.8});
    A.next+=d;
  }
}
