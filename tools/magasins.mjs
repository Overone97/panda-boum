// Captures des magasins, de vrais écrans du jeu sous un titre : node tools/magasins.mjs <dossier> [iphone|android] [fr|en] [noms séparés par des virgules]
// iPhone : 1320 x 2868 (grand écran Dynamic Island). Android : 1080 x 1920. Sans format : bannière et icône Google Play.
import {createRequire} from 'node:module';import {mkdirSync,readFileSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright');const root=join(dirname(fileURLToPath(import.meta.url)),'..'),[out='/tmp/mag',F='',L='fr',noms='']=process.argv.slice(2);mkdirSync(out,{recursive:true});
const u=(f,t)=>`data:${t};base64,${readFileSync(join(root,f)).toString('base64')}`,police=`@font-face{font-family:L;src:url(${u('src/lilita.woff2','font/woff2')})}*{margin:0;box-sizing:border-box}body{font-family:L;overflow:hidden;position:relative}`;
const b=await chromium.launch();
if(!F){
  // Bannière au nom des magasins : « Bamboo Brigade » tout court
  const p=await b.newPage({viewport:{width:1024,height:500}}),im=k=>u(`src/pate/${k}.webp`,'image/webp'),P=[['p_glouton',55,262],['p_chef',290,288],['p_samourai',530,288],['p_dragon',765,296]];
  await p.setContent(`<style>${police}img{position:absolute}</style><body style="width:1024px;height:500px;background:#6a9a3f"><img src="${im('sol0')}" style="width:1536px;left:-256px;top:-2205px">${P.map(([k,x,h])=>`<img src="${im(k)}" style="height:${h}px;left:${x}px;bottom:22px">`).join('')}<div style="position:absolute;top:36px;width:100%;text-align:center;font-size:132px;line-height:1;color:#fff6e4;-webkit-text-stroke:18px #3a2418;paint-order:stroke fill">Bamboo Brigade</div>`);await p.waitForTimeout(500);await p.screenshot({path:join(out,'banniere-1024x500.png')});
  await p.setViewportSize({width:512,height:512});await p.setContent(`<style>*{margin:0}</style><img width=512 height=512 src="${u('appli/ios/icone.png','image/png')}">`);await p.waitForTimeout(300);await p.screenshot({path:join(out,'icone-512.png')});
  await b.close();process.exit();
}
const IOS=F==='iphone',V=IOS?{width:440,height:956}:{width:360,height:640},G=IOS?{width:440,height:900}:{width:400,height:690},ST=IOS?54:20,SB=IOS?30:14,en=L==='en';
const TITRES={combat:['Mène ta bande de pandas','Lead your panda squad'],armes:['Fusionne tes armes','Merge your weapons'],boss:['Affronte des boss géants','Fight giant bosses'],duel:['Défends ton château en duel','Defend your castle in duels'],skins:['Compose ton équipe','Build your dream team'],cite:['Bâtis la cité de ta guilde','Grow your guild city']};
const FOND={combat:'#3f7d4a',armes:'#b8662a',boss:'#7a2f3d',duel:'#2f6f9a',skins:'#6a4a9a',cite:'#2f7f78'};
const errs=[],jeu=async()=>{
  const p=await b.newPage({viewport:G,deviceScaleFactor:3,locale:en?'en-US':'fr-BE',hasTouch:true});p.on('pageerror',e=>errs.push(e.message));
  // Date hors fête, hasard fixe et temps avancé image par image : deux passages donnent la même capture
  await p.addInitScript(()=>{window.SORTIE=true;const D=Date,d=new D(2027,1,16,10).getTime()-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+d)}static now(){return D.now()+d}};
    let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};let t=0;performance.now=()=>t;window.requestAnimationFrame=f=>{window.F=f;return 1};window.go=k=>{for(let i=0;i<k;i++){t+=1000/60;const f=window.F;f&&f(t)}}});
  await p.goto('file://'+join(root,'dist/index.html')+'?test=1');await p.addStyleTag({content:`:root{--st:${ST}px!important;--sb:${SB}px!important}#pousse,#bulle,#toast,.toast{display:none!important}`});await p.waitForTimeout(1200);
  await p.evaluate(()=>{document.querySelector('#boot')?.remove();const S=T.S;Object.assign(S,{tuto:99,max:60,s:36,gold:48250,jade:320,seal:45});S.open=T.NEWS.map(n=>n[0]);S.g={on:0,v:{},n:{}};S.fete.k='';S.skins=Object.keys(T.SKIN).slice(0,14);for(const k of T.STEPS)S.tu[k[0]]=1;S.crateAt=Date.now()+1e6;S.lv={p:70,v:60,r:50};S.wear=['dragon','ninja','chef','pirate'];document.querySelectorAll('#modal').forEach(m=>m.classList.remove('on'));T.startStage()});
  return p;
};
const go=async(p,n,w=8)=>{for(let k=0;k<n;k+=20){await p.evaluate(k=>go(k),Math.min(20,n-k));await p.waitForTimeout(w)}},armes=(p,l,s)=>p.evaluate(([l,s])=>{l.forEach(k=>T.giveWeapon(k));const S=T.S;S.eq=l;S.s=s;T.RULES.hp=()=>1e30;T.syncSquad();T.startStage()},[l,s]);
const SCENE={
  async combat(p){await armes(p,['riz_7','fusee_7','patate_7','jaderay_7'],+process.env.ETAPE||2);await go(p,+process.env.PAS||150)},
  async armes(p){await go(p,90);await p.evaluate(()=>{const S=T.S;S.inv={};S.bag=[];for(const k of ['riz_6','patate_7','jaderay_8','fusee_6','sarbacane_2','riz_3','patate_4','fusee_5','jaderay_3','baguettes_2','dragon_4','sarbacane_1','riz_1','baguettes_5','dragon_3'])T.giveWeapon(k);S.eq=['riz_6','patate_7','jaderay_8','fusee_6'];T.syncSquad();T.startStage();T.openSheet('armes')});await go(p,40);await p.waitForTimeout(500)},
  async boss(p){await armes(p,['riz_5','fusee_5','patate_5','jaderay_5'],+process.env.BOSS||39);await go(p,+process.env.PAS||330)},
  async duel(p){await go(p,40);await p.evaluate(()=>{const A=T.arMoi();A.ec=5;A.d=['sarbacane','jaderay','patate','dragon'];A.p='bombe';T.arEcole(3)});for(let i=0;i<60&&!await p.evaluate(()=>!!T.G.ar);i++){await go(p,6);await p.waitForTimeout(60)}
    await p.waitForTimeout(700);await go(p,20);await p.locator('[data-at="1"]').first().dispatchEvent('pointerdown',{button:0});await go(p,60);await p.evaluate(()=>{T.G.ar.B.c[0].ia=.85});
    for(let i=0;i<900&&!await p.evaluate(()=>T.G.ar.B.t>58||T.G.ar.B.over);i++)await go(p,12,2);await go(p,+process.env.PAS||10)},
  async skins(p){await go(p,90);await p.evaluate(()=>T.openSheet('skins'));await go(p,30);await p.locator('#sheet button',{hasText:/^(Guerriers|Warriors)$/}).first().dispatchEvent('click');await go(p,30);await p.waitForTimeout(700)},
  async cite(p){await go(p,90);await p.evaluate(()=>{const N=['Bouba','Li Mei','Tao','Zoé','Kiwi','Yuzu','Sakura','Bao','Miso','Oslo','Zen','Pépin','Nori','Lotus'],K=Object.keys(T.SKIN),W=['riz_3','patate_5','dragon_9','fusee_6','jaderay_7','baguettes_4','sarbacane_2'];T.CIT[5]={id:5,name:T.LANG==='en'?'The Pandas':'Les Pandas',flag:3,force:1500,pos:3,total:20,best:3,at:Date.now(),members:N.map((name,j)=>({name,pid:'x'+j,chief:!j,me:j===2,lead:{skin:K[(j*3+4)%K.length],w:W[j%7]}}))};T.UI.cite=5;T.UI.sheet='cite';document.querySelector('#sheet').classList.add('on');T.drawSheet()});await go(p,30);await p.waitForTimeout(2000)}};
await Promise.all((noms?noms.split(','):Object.keys(TITRES)).map(async(n)=>{
  const p=await jeu();await SCENE[n](p);const im=(await p.screenshot({type:'png'})).toString('base64');await p.close();
  const q=await b.newPage({viewport:V,deviceScaleFactor:3}),h=IOS?150:92,t=TITRES[n][en?1:0],i=Object.keys(TITRES).indexOf(n)+1;
  const w=IOS?396:Math.round((V.height-h-12)*G.width/G.height);
  await q.setContent(`<style>${police}</style><body style="width:${V.width}px;height:${V.height}px;background:radial-gradient(circle at 50% 12%,#ffffff55,transparent 55%),${FOND[n]}">
  <div style="height:${h}px;display:flex;align-items:center;justify-content:center;text-align:center;padding:${IOS?'18px 26px 0':'0 20px'};font-size:${IOS?43:33}px;line-height:1.05;color:#fff6e4;-webkit-text-stroke:${IOS?9:7}px #3a2418;paint-order:stroke fill;text-wrap:balance">${t}</div>
  <img src="data:image/png;base64,${im}" style="display:block;margin:0 auto;width:${w}px;border-radius:26px;border:5px solid #3a2418;box-shadow:0 10px 30px #0006">`);
  await q.waitForTimeout(400);await q.screenshot({path:join(out,`${i}-${n}.jpg`),type:'jpeg',quality:92});await q.close();
}));
console.log(F,L,errs.length?errs.slice(0,5).join('\n'):'aucune erreur');await b.close();
