// Filme les plans du Short à pas fixe (60 images par seconde), sur de vraies scènes du jeu. Usage : node tools/short.mjs plan langue dossier [durée en s] [1 image sur n]
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {spawn} from 'node:child_process';import {fileURLToPath} from 'node:url';const {chromium}=createRequire('/')('playwright');
const [,,plan,lang='fr',out='/tmp/sh',duree='2',pas='1']=process.argv;mkdirSync(out,{recursive:true});const port=8100+Math.floor(Math.random()*1800),sv=spawn(process.execPath,[fileURLToPath(new URL('serveur.mjs',import.meta.url)),String(port),fileURLToPath(new URL('../dist',import.meta.url))],{stdio:'ignore'});await new Promise(r=>setTimeout(r,800));
const W=+(process.env.LARG||440),b=await chromium.launch(),c=await b.newContext({viewport:{width:W,height:Math.round(W*16/9)},deviceScaleFactor:+(process.env.PX||1080)/W,locale:lang==='fr'?'fr-BE':'en-US'}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};const RQ=requestAnimationFrame.bind(window),N=performance.now.bind(performance);let v=0,Q=[];window.fige=()=>{if(!v)v=N()};performance.now=()=>v||N();window.requestAnimationFrame=f=>v?Q.push(f):RQ(t=>v?Q.push(f):f(t));
  window.avance=ms=>{v+=ms;for(const a of document.getAnimations()){try{a.pause();a.currentTime=(+a.currentTime||0)+ms;const e=a.effect&&a.effect.getComputedTiming();if(e&&e.iterations!==Infinity&&a.currentTime>=e.endTime)a.finish()}catch(e){}}const q=Q;Q=[];for(const f of q)f(v)}});
await p.goto(`http://localhost:${port}/?test=1`);await p.waitForFunction(()=>window.T&&!document.querySelector('#boot'),null,{timeout:40000});
await p.addStyleTag({content:(plan==='fusion'?'#hud .side,#hud .top,#pousse,#suite,#toast{display:none!important}':'#hud,#pousse,#suite,#toast,#sheet,#tip,#modal{display:none!important}')});
const FORT=['dragon_11','jaderay_10','patate_9','fusee_10'];
await p.evaluate(([l,plan,FORT])=>{T.setLang(l);const S=T.S;S.g.on=0;S.g.skip=1;Object.assign(S,{s:30,max:54,tuto:99,taps:99,don:1,feteOff:1,farm:false,gold:4.2e6,jade:3400});S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;S.lv={p:90,v:70,r:60};
 const seul=plan==='seul';S.inv={};S.bag=[];S.eq=seul?['sarbacane_0',null,null,null]:FORT.slice();for(const k of S.eq)if(k)S.inv[k]=1;S.skins=['classique','kungfu','samourai','dragon'];S.titN=9;S.wear=seul?['classique']:plan==='brigade'?['classique','kungfu','samourai','dragon']:['dragon','samourai','kungfu','classique'];if(seul)S.lv={p:1,v:1,r:1};document.querySelector('#modal').classList.remove('on');T.closeSheet();T.syncSquad();T.hud(true);T.R.banner=null;Object.defineProperty(T.R,'banner',{get:()=>null,set(){}});
 const L=window.__sons=[],P=()=>({value:1,cancelScheduledValues(){},setTargetAtTime(){}});S.opt.mus=false;S.opt.snd=true;T.A.buf=new Proxy({},{get:(_,k)=>({k})});T.A.lp={frequency:P()};T.A.mus={gain:P()};T.A.sfx={gain:P()};T.A.ctx={state:'running',resume:()=>Promise.resolve(),suspend:()=>Promise.resolve(),get currentTime(){return window.__n0===undefined?performance.now()/1000:(performance.now()-window.__n0)/1000},createGain:()=>({gain:P(),connect(){}}),createBufferSource(){const s={buffer:null,playbackRate:P(),connect(g){s.g=g},start(t){if(window.__n0!==undefined&&t>=0)L.push([s.buffer.k,+s.g.gain.value.toFixed(3),+s.playbackRate.value.toFixed(3),+t.toFixed(3)])}};return s}}},[lang,plan,FORT]);
const film=async(n,av)=>{await p.evaluate(()=>{window.__n0=performance.now();T.A.last={}});for(let i=0;i<n;i++){if(av)await av(i);await p.evaluate(()=>avance(1000/60));if(i%+pas===0)await p.screenshot({path:`${out}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:93})}},saute=n=>p.evaluate(n=>{for(let i=0;i<n;i++)avance(1000/60)},n);
const N=Math.round(+duree*60),av=+(process.env.AVANT||0);
if(plan==='seul'||plan==='titan'){
  // Le Titan des Guildes : un panda débutant, ou la bande au complet qui le fait tomber
  await p.evaluate(()=>{T.startTitan({trial:1,lv:5,dealt:0,hp:1e30,weak:2,used:0});T.hud(true)});
  await p.waitForTimeout(1500);await p.evaluate(()=>fige());await saute(100);await p.evaluate(()=>{const t=T.G.ti;t.t=1e9;t.runes=[];t.poings=[];T.R.banner=null;T.G.steer=null});await saute(40);
  if(plan==='seul')await film(N,i=>i===0&&p.evaluate(()=>{const G=T.G,m=G.pandas[0],c=(m.u||0)<G.cu?-1:1;G.ti.poings.push({s:c,moitie:true,u:G.cu+c*175,v:345,t:1.15,d:1.15,st:'leve'})}));
  else{const tot=await p.evaluate(()=>{const t=T.G.ti;t.dmg=0;t.p=0;t.fall=[];return t.w.hp=T.titanTeam()*400});
    // Chaque coup d'éclat fait sauter une pièce d'armure ; le dernier l'abat
    const C={8:.14,22:.15,36:.17,50:.17,62:.17,74:.3};await film(N,async i=>{await p.evaluate(()=>{T.R.banner=null});if(C[i])await p.evaluate(([q,x])=>{const G=T.G;T.titanBlesse(q,true,G.cu+x,20-300);G.ti.runes=[]},[tot*C[i],(i%3-1)*110])})}
}else if(plan.startsWith('monde')){
  const m=+plan.slice(5);await p.evaluate(s=>{T.S.s=s;const S=T.S;S.s=s;S.max=Math.max(s,54);S.eq=['sarbacane_5','patate_4','jaderay_4','fusee_4'];S.inv={};for(const k of S.eq)S.inv[k]=1;T.syncSquad();T.startStage();for(const t of T.G.trees){t.max=1e30;t.hp=.3e30}},m*5+4);
  await p.waitForTimeout(1500);await p.evaluate(()=>fige());await saute(av||150);await p.evaluate(()=>{T.R.banner=null;T.G.atk=null});await film(N,i=>i===15&&p.evaluate(()=>T.hitBoss()));
}else if(plan==='cite'){
  // La cité de guilde (NIV = palier), plein écran, avec tous les pandas aux remparts
  await p.addStyleTag({content:'#sheet{display:block!important;position:fixed!important;inset:0!important;height:auto!important;max-height:none!important;transform:none!important;background:#a582d8!important;border:0!important;overflow:hidden!important}#sheet>*{padding:0!important;margin:0!important}#sheet .cite{position:fixed!important;width:122vw!important;left:-11vw!important;top:0!important;border-radius:0!important;box-shadow:none!important;z-index:9}.cp b,.cp span,.cp em{visibility:'+(process.env.NOMS?'visible':'hidden')+'}'});
  await p.evaluate(n=>{const N=['Bouba','Li Mei','Tao','Gourmand','Zoé','Ninja','Pépin','Kiwi','Moka','Yuzu','Sakura','Bao','Pandi','Croc','Miso','Oslo','Tigrou','Pousse','Zen','Nori'],K=Object.keys(T.SKIN),W=['riz_3','patate_5','dragon_9','fusee_6','jaderay_7','baguettes_4','sarbacane_2'],F=[60,200,500,900,1500,2600],C=[4,6,9,14,20,20];
    T.CIT[n]={id:n,name:'Les Pandas',flag:n-1,force:F[n-1],pos:[11,8,4,2,3,1][n-1],total:20,best:3,at:Date.now(),members:N.slice(0,C[n-1]).map((name,j)=>({name,pid:'x'+j,chief:!j,me:false,lead:{skin:K[(j*5+20)%K.length],w:W[j%7]}}))};T.UI.cite=n;T.UI.sheet='cite';document.querySelector('#sheet').classList.add('on');T.drawSheet()},+(process.env.NIV||6));
  await p.waitForTimeout(2500);await p.evaluate(()=>fige());await saute(60);await film(N);
}else if(plan==='niv'){
  // Une seule famille d'arme, un palier (NIV) par monde (MONDE), contre un mur de bambous
  const niv=+process.env.NIV,m=+(process.env.MONDE||niv),fam=process.env.FAM||'patate',bande=+(process.env.BANDE||1);
  await p.evaluate(([niv,m,fam,bande])=>{const S=T.S;S.s=m*5-5;S.max=54;S.eq=[0,1,2,3].map(i=>i<bande?fam+'_'+(niv-1):null);S.inv={[fam+'_'+(niv-1)]:bande};S.bag=[];S.lv={p:1,v:1,r:1};S.wear=[['classique','glouton','chef','sushi','kungfu','pirate','dj','ninja','viking','samourai','gardien','midas'][niv-1],'dragon','astro','celeste'];S.skins=S.wear.slice();T.syncSquad();T.startStage();T.G.trees=[];const c=T.G.cam;for(let i=0;i<48;i++)T.addTree(c+300+(i%8)*66+(i%2)*20,-190+Math.floor(i/8)*88+(i%3)*14,1)},[niv,m,fam,bande]);
  // Chaque palier abat davantage de bambous à la fois : les dégâts affichés restent ceux du jeu
  await p.evaluate(n=>{for(const t of T.G.trees)t.hp=t.max=1e-9+(n<3?1e30:1e-3)},niv);
  await p.waitForTimeout(1300);await p.evaluate(()=>fige());await saute(av||70);await film(N,()=>p.evaluate(()=>{T.R.banner=null}));
}else if(plan==='raid'){
  // Raid : RAID = numéro du dragon, FAIBLE=1 pour l'équipe du début
  await p.evaluate(([r,f])=>{const S=T.S;S.raid=r+3;S.raidN=0;S.eq=f?['sarbacane_2','riz_2','baguettes_2','patate_2']:['dragon_11','jaderay_11','patate_11','fusee_11'];S.inv={};for(const k of S.eq)S.inv[k]=1;S.wear=f?['classique','glouton','chef','sushi']:['gardien','midas','celeste','cyborg'];S.skins=S.wear.slice();T.syncSquad();T.startRaid();T.G.lvl=r;const t=T.G.trees[0];t.lvl=r;t.max=1e30;t.hp=1e30*(f?.0095:1)},[+(process.env.RAID||5),!!process.env.FAIBLE]);
  await p.waitForTimeout(1500);await p.evaluate(()=>fige());await saute(av||120);const KO=+(process.env.MORT||0);
  await film(N,async i=>{await p.evaluate(()=>{T.R.banner=null});if(KO&&i<KO)await p.evaluate(q=>{const b=T.G.trees[0];b.hp=b.max*q},1-i/KO*.97);if(KO&&i===KO)await p.evaluate(()=>T.hitBoss())});
}else if(plan==='chasse'){
  await p.evaluate(()=>{const S=T.S;S.hunt=S.huntW=38;S.eq=['dragon_9','jaderay_9','patate_8','fusee_9'];S.inv={};for(const k of S.eq)S.inv[k]=1;S.wear=['pirate','viking','ninja','sorcier'];S.skins=S.wear.slice();S.castle=S.castle||{};T.syncSquad();T.startHunt()});
  await p.waitForTimeout(1500);await p.evaluate(()=>fige());await saute(av||240);await film(N,()=>p.evaluate(()=>{T.R.banner=null}));
}else if(plan==='mine'||plan==='arene'){
  await p.evaluate(m=>{const S=T.S;S.mine=6;S.mineN=0;S.eq=['fusee_7','jaderay_7','patate_7','riz_7'];S.inv={};for(const k of S.eq)S.inv[k]=1;S.wear=['kungfu','pirate','ninja','dj'];S.skins=S.wear.slice();S.lv={p:120,v:90,r:80};T.syncSquad();if(m)T.startMine();else T.startArena(12)},plan==='mine');
  await p.waitForTimeout(1500);await p.evaluate(()=>fige());await saute(av||60);await film(N,()=>p.evaluate(()=>{T.R.banner=null;if(T.G.timer<20)T.G.timer=50}));
}else if(plan==='brigade'){
  // La bande s'agrandit d'un panda par demi-temps, en pleine forêt
  await p.evaluate(()=>{const S=T.S;S.s=S.max=2;S.max=54;S.eq=['sarbacane_3',null,null,null];S.inv={sarbacane_3:1};S.bag=[];T.syncSquad();T.startStage();const c=T.G.cam;for(let i=0;i<54;i++)T.addTree(c+230+(i%9)*62+(i%2)*20,-190+Math.floor(i/9)*92+(i%3)*14,1);for(const t of T.G.trees)t.hp=t.max=1e30});
  await p.waitForTimeout(1500);await p.evaluate(()=>fige());await saute(170);const pv=+(process.env.PV||0);
  await film(N,async i=>{await p.evaluate(()=>{T.R.banner=null});const k=[12,30,48].indexOf(i);if(k>=0||i===60)await p.evaluate(([k,F])=>{const S=T.S;const w=k>=0?F[k+1]:F[0];S.inv[w]=1;S.eq[k+1]=w;if(k<0)delete S.inv.sarbacane_3;T.syncSquad();T.R.banner=null},[k,FORT]);if(i>=16&&i%3===0)await p.evaluate(()=>{const G=T.G,m=G.mid||{u:G.cam,v:0},l=G.trees.filter(t=>t.hp>0).sort((a,b)=>a.u-b.u);if(l[0])T.hit(l[0],1e99)});await p.evaluate(()=>{T.R.banner=null})});
}else if(plan==='fusion'){
  // Une chaîne de fusions, glissées à la main, de plus en plus vite
  await p.evaluate(()=>{const S=T.S,b=['patate_1','patate_1','patate_2','patate_3','patate_4','patate_5','patate_6','patate_7','patate_8','patate_9'],o=[0,1,2,3,7,6,5,4,8,9];S.eq=['sarbacane_0','riz_0','baguettes_0','fusee_0'];S.inv={sarbacane_0:1,riz_0:1,baguettes_0:1,fusee_0:1};const B=Array(16).fill(null);b.forEach((k,i)=>{B[o[i]]=k;S.inv[k]=(S.inv[k]||0)+1});S.bag=B;T.syncSquad();T.openSheet('armes')});await p.waitForTimeout(1200);
  await p.addStyleTag({content:'#doigt{position:fixed;z-index:99999;left:0;top:0;width:40px;height:40px;margin:2px 0 0 14px;border-radius:50%;background:radial-gradient(#fffc,#fff8 55%,#fff2 72%);box-shadow:0 0 0 3px #fff,0 4px 14px #0006;pointer-events:none}'});
  const pos=await p.evaluate(()=>{const d=document.createElement('div');d.id='doigt';document.body.append(d);return [...document.querySelectorAll('#sheet .cell')].map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})});
  const o=[0,1,2,3,7,6,5,4,8,9],T0=[0];const D=[30,30,24,18,15,12,12,12,12];for(const d of D)T0.push(T0[T0.length-1]+d);const suivi=[];await p.evaluate(()=>fige());let bas=false;
  await film(N,async i=>{let k=T0.findIndex((t,j)=>i>=t&&i<(T0[j+1]??-1));if(k<0||k>=D.length){await p.evaluate(()=>document.querySelector('#doigt').style.opacity=0);return}
    const a=pos[o[k]],b=pos[o[k+1]],q=(i-T0[k]+1)/D[k],f=q<.15?0:Math.min(1,(q-.15)/.6),e=f*f*(3-2*f),x=a[0]+(b[0]-a[0])*e,y=a[1]+(b[1]-a[1])*e-Math.sin(e*3.14)*14;
    suivi[i]=[x,y];await p.evaluate(([x,y,s])=>{document.querySelector('#doigt').style.transform=`translate(${x}px,${y}px) scale(${s})`},[x,y,bas?.85:1]);await p.mouse.move(x,y);if(i===T0[k]){await p.mouse.down();bas=true}if(bas&&q>=.8){await p.mouse.up();bas=false}});
  (await import('node:fs')).writeFileSync(out+'/suivi.json',JSON.stringify({W,suivi,T0}));
}
(await import('node:fs')).writeFileSync(out+'/sons.json',JSON.stringify(await p.evaluate(()=>window.__sons)));
console.log(plan,errs,await p.evaluate(()=>[T.R.err,T.G.mode]));await b.close();sv.kill();
