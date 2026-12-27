// Ouvre le jeu au format iPhone, joue avec de vrais touchers et fait des captures.
// Usage : node tools/shots.mjs <dossier>
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium,devices}=createRequire('/')('playwright');const out=process.argv[2]||'/tmp/bb';mkdirSync(out,{recursive:true});
const url='file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1';
const b=await chromium.launch(),errs=[];
const c=await b.newContext({...devices['iPhone 13'],locale:'fr-BE',deviceScaleFactor:1.5});const p=await c.newPage();
p.on('pageerror',e=>errs.length<4&&errs.push(e.stack.slice(0,400)));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const shot=n=>p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:85});
await p.goto(url);await p.waitForSelector('#boot',{state:'detached'});await p.waitForTimeout(900);await shot('1-debut');
for(let i=0;i<14;i++){await p.touchscreen.tap(240,330);await p.waitForTimeout(70)}await shot('2-touchers');
const info=await p.evaluate(()=>({taps:T.S.taps,pandas:T.G.pandas.length,gold:T.S.gold}));
await p.waitForTimeout(1500);await p.evaluate(()=>{T.S.gold=Math.max(T.S.gold,60)});await p.touchscreen.tap(70,612);await p.waitForTimeout(200);
info.lvP=await p.evaluate(()=>T.S.lv.p);
// Partie avancée
await p.evaluate(()=>{const S=T.S;Object.assign(S,{s:7,max:22,gold:4e9,jade:5200,seal:80,cut:900,tuto:3,gps:900});S.lv={p:70,v:60,r:50};S.skins=['classique','glouton','chef','sushi','kungfu','lanterne','ninja'];S.wear=['chef','ninja','lanterne','sushi'];
 for(const k of ['riz_2','patate_3','jaderay_2','dragon_9','sarbacane_1','sarbacane_1','baguettes_0','baguettes_0','fusee_4','riz_0'])T.giveWeapon(k);S.eq=['riz_2','patate_3','jaderay_2','fusee_4'];T.G.time=1;T.syncSquad();T.startStage()});
await p.waitForTimeout(2600);await shot('3-marche');
// Tirs des hautes matières
for(const r of [0,4,7,11]){await p.evaluate(r=>{const l=r<4?['sarbacane','riz','patate','jaderay']:r<8?['riz','fusee','patate','jaderay']:['baguettes','fusee','dragon','jaderay'];l.forEach(t=>T.giveWeapon(t+'_'+r));T.S.eq=l.map(t=>t+'_'+r);T.S.s=5;T.RULES.hp0=T.RULES.hp0||T.RULES.hp;T.RULES.hp=()=>1e30;T.syncSquad();T.startStage()},r);await p.waitForTimeout(2300);await shot('tir-'+r)}
info.fpsMax=await p.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t>2000?r(n/2):requestAnimationFrame(f)};f()}));
await p.evaluate(()=>{T.RULES.hp=T.RULES.hp0;T.S.s=7;T.startStage()});await p.waitForTimeout(500);
await p.evaluate(()=>{T.G.gauge=.99});await p.touchscreen.tap(280,300);await p.waitForTimeout(700);await shot('4-fringale');
await p.evaluate(()=>{T.S.s=19;T.S.lv.p=36;T.startStage()});await p.waitForTimeout(1200);await shot('5a-boss');await p.waitForTimeout(3200);await shot('5-boss');
for(const k of ['armes','skins','synergie','raid','arene','renaissance','missions','reglages']){await p.evaluate(k=>{T.closeSheet();T.startStage();T.openSheet(k)},k);await p.waitForTimeout(400);await shot('6-'+k)}
// Fusion par glisser-déposer
await p.evaluate(()=>{T.closeSheet();T.openSheet('armes')});await p.evaluate(()=>{T.giveWeapon('sarbacane_1');T.giveWeapon('sarbacane_1');T.drawSheet()});await p.waitForTimeout(350);
const drag=await p.evaluate(()=>{const l=[...document.querySelectorAll('.grid.w .wc[data-k=sarbacane_1]')].slice(0,2);l[1].scrollIntoView({block:'center'});return l.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})});info.avant=await p.evaluate(()=>T.S.inv.sarbacane_1);
info.drag=await p.evaluate(d=>d.map(([x,y])=>{const e=document.elementFromPoint(x,y),c=e&&e.closest('.wc,.foot,#toast');return c?c.dataset.k||c.className:e&&e.tagName}),drag);if(drag.length>1){await p.mouse.move(...drag[0]);await p.mouse.down();await p.mouse.move(drag[0][0]+20,drag[0][1]+5,{steps:3});await p.mouse.move(...drag[1],{steps:5});await p.mouse.up();await p.waitForTimeout(250)}
info.fusion=await p.evaluate(()=>[T.S.inv.sarbacane_1,T.S.inv.sarbacane_2]);await shot('7-fusion');
// Règles de fusion : familles différentes acceptées au même palier, paliers différents refusés, famille gardée si identiques
info.regles=await p.evaluate(()=>{const inv=T.S.inv,o={...inv},e=[...T.S.eq];Object.assign(inv,{sarbacane_0:5,riz_0:5,riz_1:5});const a=T.merge('sarbacane_0','riz_0'),b=T.merge('riz_0','riz_1'),c=T.merge('riz_0');for(const k in inv)delete inv[k];Object.assign(inv,o);T.S.eq=e;return [/_1$/.test(a),b,c]});
await p.evaluate(()=>{document.querySelector('[data-a=crate][data-v="10"]').click()});await p.waitForTimeout(1300);await shot('8-coffre');
await p.evaluate(()=>{document.querySelector('#modal .btn').click();T.UI.tier=2;T.openSheet('skins');document.querySelector('[data-a=skin][data-v=dj]').click()});await p.waitForTimeout(400);await shot('9-skin');
await p.evaluate(()=>document.querySelector('#modal .btn').click());await p.waitForTimeout(400);await shot('9b-achat');info.skins=await p.evaluate(()=>T.S.skins.length);
await p.evaluate(()=>{document.querySelector('#modal .btn').click();T.closeSheet();T.startRaid()});await p.waitForTimeout(3500);await shot('10-raid');
await p.evaluate(()=>{T.G.timer=.05});await p.waitForTimeout(900);await shot('11-raid-fin');await p.evaluate(()=>{document.querySelector('#modal .btn').click();T.startArena(2)});await p.waitForTimeout(2500);await shot('12-arene');
await p.evaluate(()=>{T.startStage();T.S.seal=500;T.openSheet('armes');document.querySelector('[data-a=star]').click()});await p.waitForTimeout(400);await shot('13-etoile');
await p.evaluate(()=>document.querySelector('#modal .btn').click());await p.waitForTimeout(400);info.etoile=await p.evaluate(()=>[T.S.star[0],T.S.seal]);
await p.evaluate(()=>{document.querySelector('#modal .btn:last-child').click();T.openSheet('missions');document.querySelector('[data-a=gift]').click()});info.cadeau=await p.evaluate(()=>T.S.giftN);
await p.evaluate(()=>{document.querySelector('#modal .btn').click();T.S.s=20;T.S.gold=999;T.startStage();T.openSheet('renaissance');document.querySelector('[data-a=reborn]').click();document.querySelector('#modal .btn').click()});await p.waitForTimeout(400);info.renaissance=await p.evaluate(()=>[T.S.s,T.S.seeds>0,T.S.lv.p,T.S.rebirths]);
await p.evaluate(()=>{T.closeSheet();T.S.s=4;T.S.eq=['patate_1','riz_2',null,null];T.syncSquad();T.RULES.bossHp=()=>1e30;T.startStage()});await p.waitForTimeout(6200);await shot('14-boss');
await p.waitForFunction(()=>T.G.throws.length>0,{timeout:9000});info.coco=await p.evaluate(()=>{const c=T.G.throws[0];if(!c)return 'aucune';T.tap(c.u,c.v);return c.gone===true});await p.evaluate(()=>{T.G.timer=.01});await p.waitForTimeout(300);info.echecBoss=await p.evaluate(()=>[T.S.farm,T.S.s,document.querySelector('#bossbtn').style.display]);
info.fps=await p.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t>2000?r(n/2):requestAnimationFrame(f)};f()}));
await p.evaluate(()=>T.S.gold=12345);await p.waitForTimeout(100);await p.reload();await p.waitForSelector('#boot',{state:'detached'});info.garde=await p.evaluate(()=>[T.S.skins.length,T.S.gold>=12345]);
for(const [n,w,h] of [['grand',430,932],['petit',360,640],['pc',1280,800]]){const q=await b.newPage({viewport:{width:w,height:h}});q.on('pageerror',e=>errs.push(n+e.message));await q.goto(url);await q.waitForSelector('#boot',{state:'detached'});await q.waitForTimeout(1500);await q.screenshot({path:join(out,'taille-'+n+'.jpg'),type:'jpeg',quality:85})}
console.log(JSON.stringify(info),'erreurs :',errs);await b.close();
