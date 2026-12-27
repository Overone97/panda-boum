// Cuisine, compagnons, chasse et boosts. Ouvre le jeu au format iPhone, joue avec de vrais touchers et fait des captures.
// Usage : node tools/shots2.mjs <dossier>
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium,devices}=createRequire('/')('playwright');const out=process.argv[2]||'/tmp/bb';mkdirSync(out,{recursive:true});
const url='file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1';
const b=await chromium.launch(),errs=[];
const c=await b.newContext({...devices['iPhone 13'],locale:'fr-BE',deviceScaleFactor:1.5});const p=await c.newPage();
p.on('pageerror',e=>errs.length<4&&errs.push(e.stack.slice(0,400)));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const shot=n=>p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:85});
await p.goto(url);await p.waitForSelector('#boot',{state:'detached'});const info={};
await p.evaluate(()=>{const S=T.S;Object.assign(S,{s:12,max:25,gold:5e5,jade:600,amber:400,tuto:3,taps:99});S.lv={p:40,v:30,r:30};S.fish=[0,0,1,2,3,4,6,9,12,15];S.fish.forEach(r=>S.fishDisc[r]=1);S.pets={5:1,10:1,7:1,0:2,3:1};S.petEq=[5,10,7];['riz_2','patate_3','fusee_4'].forEach(T.giveWeapon);T.syncSquad();T.startStage()});
await p.waitForTimeout(2200);await shot('b1-jeu');
for(const k of ['cuisine','amis','chasse','boost','skins']){await p.evaluate(k=>{T.closeSheet();T.openSheet(k)},k);await p.waitForTimeout(500);await shot('b2-'+k)}
const tap=async s=>{const e=p.locator(s).first();await e.scrollIntoViewIfNeeded();await e.tap();await p.waitForTimeout(250)};
await p.evaluate(()=>{T.closeSheet();T.openSheet('boost')});await p.waitForTimeout(300);for(const k of ['p','v','r'])await tap(`[data-a=boost][data-v=${k}]`);await shot('b3-boosts');info.boosts=await p.evaluate(()=>Object.values(T.S.boost).every(x=>x>Date.now()));
await p.evaluate(()=>{T.closeSheet();T.openSheet('cuisine')});await p.waitForTimeout(400);
info.avant=await p.evaluate(()=>T.S.fish.length);
const pos=await p.evaluate(()=>{const f=[...document.querySelectorAll('.dish')].slice(0,2);return f.map(e=>{e.style.zIndex=5;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})});
await p.mouse.move(...pos[0]);await p.mouse.down();await p.mouse.move(...pos[1],{steps:4});await p.mouse.up();await p.waitForTimeout(200);info.apresFusion=await p.evaluate(()=>T.S.fish.length);
// Livre de recettes : la page défile dans les deux sens, même le doigt posé sur une carte
await tap('[data-a=view]');info.defile=await p.evaluate(()=>[...document.querySelectorAll('#sheet .body *')].every(e=>getComputedStyle(e).touchAction!=='none')&&document.querySelector('#sheet .body').scrollHeight>document.querySelector('#sheet .body').clientHeight);
{const cdp=await c.newCDPSession(p),y=()=>p.evaluate(()=>Math.round(document.querySelector('#sheet .body').scrollTop)),t=(type,Y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:120,y:Y}]});
 const glisse=async(y0,d)=>{await t('touchStart',y0);for(let i=1;i<=12;i++){await t('touchMove',y0+d*i/12);await p.waitForTimeout(16)}await t('touchEnd');await p.waitForTimeout(500);return y()};
 info.defile=[info.defile,await glisse(450,-200)>50,await glisse(320,260)===0]}await tap('[data-a=view]');
await tap('#ff');await shot('b4-plat');await tap('#modal .btn');info.apresTirage=await p.evaluate(()=>T.S.fish.length);
await p.evaluate(()=>{T.closeSheet();T.openSheet('amis')});await p.waitForTimeout(400);await tap('[data-a=pet][data-v=amber]');await shot('b5-compagnon');await tap('#modal .btn');info.pets=await p.evaluate(()=>[T.S.pets,T.S.amber]);
await p.evaluate(()=>{T.closeSheet();T.S.gold=1e5;window.lv=T.S.lv.p});await tap('#auto');await p.waitForTimeout(900);info.auto=await p.evaluate(()=>T.S.lv.p>lv);
await p.evaluate(()=>{T.S.hunt=1;T.startHunt()});await p.waitForTimeout(3500);await shot('b6-chasse');info.chasse=await p.evaluate(()=>[T.G.mode,T.G.wave,T.G.amber]);
await p.evaluate(()=>{T.G.trees.push({...T.G.trees[0],hp:1e30,max:1e30,u:T.G.cam+60})});await p.waitForTimeout(900);await shot('b7-fin');info.fin=await p.evaluate(()=>T.G.over&&T.G.over.kind);await tap('#modal .btn');info.retour=await p.evaluate(()=>T.G.mode);
// Diriger la bande : le chef suit le doigt, puis revient seul
await p.evaluate(()=>{T.RULES.hp=()=>1e30;T.S.s=5;T.startStage()});await p.waitForTimeout(2600);
const off=()=>p.evaluate(()=>{const x=T.G.pandas[0];return [Math.round(x.u-T.G.cam),Math.round(x.v)]});
info.avantDoigt=await off();await p.mouse.move(240,470);await p.mouse.down();await p.waitForTimeout(900);info.doigtTenu=await off();await shot('b8-diriger');
await p.mouse.move(110,330,{steps:4});await p.waitForTimeout(900);info.doigtGlisse=await off();await p.mouse.up();await p.waitForTimeout(1200);info.relache=await off();
// Noix de coco esquivée
await p.evaluate(()=>{T.S.s=9;T.RULES.bossHp=()=>1e30;T.startStage();T.G.throwIn=.1});await p.waitForTimeout(2500);
await p.evaluate(()=>{T.G.throws=[];const q=T.G.pandas[0];q.stun=0;const a={u:q.u,v:q.v};q.hold=3;T.G.throwIn=9;T.G.throws.push({p:q,q:0,su:a.u+300,sv:-60,tu:a.u,tv:a.v-40,u:0,v:0})});
const loin=await p.evaluate(()=>T.G.pandas[0].v>30);await p.mouse.move(150,loin?300:480);await p.mouse.down();await p.waitForTimeout(2000);info.esquive=await p.evaluate(()=>T.G.pandas[0].stun===0);await p.mouse.up();
// Anglais : ouvre tout et relève les textes non traduits
await p.evaluate(()=>{T.closeSheet();T.openSheet('reglages');document.querySelector('[data-v=en]').click();T.closeSheet();Object.assign(T.S,{max:60,seeds:1e6,seal:900,jade:9000,skins:['classique','glouton','chef']});T.S.dc=[];T.S.farm=true;T.startStage()});
for(const k of ['armes','skins','synergie','cuisine','amis','raid','arene','chasse','renaissance','missions','boost','reglages']){await p.evaluate(k=>{T.closeSheet();T.startStage();T.openSheet(k)},k);await p.waitForTimeout(250);
 if(['armes','skins','cuisine','raid','reglages'].includes(k))await shot('en-'+k);
 const acts=await p.evaluate(()=>[...new Set([...document.querySelectorAll('#sheet [data-a]')].map(e=>e.dataset.a))]);
 for(const a of acts){if(['lang','hunt','raid','arena'].includes(a))continue;await p.evaluate(([k,a])=>{const M=document.querySelector('#modal');for(let i=0;i<6&&M.classList.contains('on');i++)M.querySelector('.btn:last-child').click();if(T.UI.sheet!==k)T.openSheet(k);const e=document.querySelector(`#sheet [data-a="${a}"]`);if(e)e.click()},[k,a]);await p.waitForTimeout(40)}
 await p.evaluate(()=>{const M=document.querySelector('#modal');for(let i=0;i<8&&M.classList.contains('on');i++)M.querySelector('.btn:last-child').click()})}
await p.evaluate(()=>{T.closeSheet();T.startStage()});await p.waitForTimeout(500);await shot('en-jeu');
info.manquants=await p.evaluate(()=>[...T.MISS]);
// Arène : réussie puis ratée ; seul le jade bouge en cas de réussite
info.arene=await p.evaluate(()=>{const S=T.S,G=T.G,out=[];T.closeSheet();S.arena=1;S.arenaN=0;S.jade=0;T.RULES.arenaHp=()=>1;T.startArena();for(let i=0;i<900&&!G.over;i++)T.step(.05);out.push(G.over.win,S.jade,S.arena);G.over=null;T.RULES.arenaHp=()=>1e40;T.startArena();for(let i=0;i<1300&&!G.over;i++)T.step(.05);out.push(G.over.win,S.jade,S.arena,G.over.left);G.over=null;
 // Boss de l'aventure : jade et arme à la première victoire, puis seulement du bambou doré
 T.RULES.bossHp=()=>1;const n=()=>Object.values(S.inv).reduce((a,b)=>a+b,0),boss=max=>{S.farm=false;S.s=4;S.max=max;const j=S.jade,w=n(),g=S.gold;T.startStage();for(let i=0;i<200&&S.s===4;i++)T.step(.05);return [S.jade-j,n()-w,S.gold>g]};out.push(boss(4),boss(20));return out});
console.log(JSON.stringify(info),'erreurs :',errs);await b.close();
