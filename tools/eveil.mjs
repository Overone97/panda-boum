// Mondes 6 à 8 et boss éveillés : images, déblocage, gains uniques, bonus permanent, sauvegarde.
// Usage : node tools/eveil.mjs <dossier>
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium,devices}=createRequire('/')('playwright');const out=process.argv[2]||'/tmp/ev';mkdirSync(out,{recursive:true});
const url='file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1';
const b=await chromium.launch(),errs=[],info={};const c=await b.newContext({...devices['iPhone 13'],locale:'fr-BE',deviceScaleFactor:1.5});const p=await c.newPage();
p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const shot=n=>p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:85});
await p.goto(url);await p.waitForSelector('#boot',{state:'detached'});
// Annonce, une seule fois, quand le boss du monde 5 est tombé ; le bouton des raids reste ouvert avant
info.annonce=await p.evaluate(()=>{const S=T.S;Object.assign(S,{s:23,max:24,tuto:3,taps:99,gold:1e9,jade:500,seal:50,farm:false});S.open=['armes','arene','missions','renfort','skins','cuisine','chasse','mine','raid','boost','pagode','amis','renaissance','rang','passe','fete'];S.eq=['patate_4','jaderay_4','fusee_3','riz_4'];for(const k of S.eq)S.inv[k]=1;T.syncSquad();T.startStage();T.hud(true);return getComputedStyle(document.querySelector('#b-raid')).display!=='none'});
await p.waitForTimeout(400);await p.evaluate(()=>{T.S.max=25;T.S.s=25;T.startStage()});await p.waitForSelector('#modal.on h3',{timeout:15000});await p.waitForTimeout(400);info.titre=await p.evaluate(()=>document.querySelector('#modal.on h3')?.textContent);await shot('annonce');
await p.evaluate(()=>{document.querySelector('#modal .btn:last-child').click();T.RULES.hp=()=>400});
for(const [s,n] of [[26,'marais'],[31,'lagon'],[36,'nuages']]){await p.evaluate(s=>{T.S.s=T.S.max=s;T.startStage()},s);await p.waitForTimeout(1700);await shot(n)}
await p.evaluate(()=>{T.RULES.bossHp=()=>1e12});
for(const [s,n] of [[29,'crapaud'],[34,'kraken'],[39,'phenix'],[44,'tour2']]){await p.evaluate(s=>{T.S.s=T.S.max=s;T.startStage()},s);await p.waitForTimeout(3300);await shot(n)}
await p.evaluate(()=>{T.S.arena=6;T.startArena()});await p.waitForTimeout(2500);await shot('arene');await p.evaluate(()=>T.startStage());
// Combat : on fait tomber les niveaux à la main, puis le temps s'écoule
info.combat=await p.evaluate(()=>{const S=T.S,G=T.G,o=[];S.max=33;S.ev=[];const j=S.jade,q=S.seal,d=T.perma();o.push(T.startEveil(6)===false,T.startEveil(0));
 for(let k=0;k<2;k++){T.hitBoss();for(let i=0;i<200&&!G.trees.some(t=>t.boss&&t.hp>0);i++)T.step(.05)}
 o.push(S.ev.join(''),S.jade-j,S.seal-q,+(T.perma()/d).toFixed(3),G.lvl);return o});
await p.waitForTimeout(1500);await shot('eveil');
info.fin=await p.evaluate(()=>{for(let i=0;i<4000&&!T.G.over;i++)T.step(.05);return [T.G.over.kind,T.G.over.won,T.G.over.win]});await p.waitForTimeout(500);await shot('fin');
await p.evaluate(()=>[...document.querySelectorAll('#modal .btn')].find(x=>/éveillés/.test(x.textContent)).click());await p.waitForTimeout(900);await shot('liste');info.mode=await p.evaluate(()=>T.G.mode);
await p.evaluate(()=>document.querySelector('[data-a=rtab][data-v=raid]').click());await p.waitForTimeout(600);await shot('raid');
// Dixième niveau : terminé, on ne peut plus le relancer
info.dix=await p.evaluate(()=>{const S=T.S;T.closeSheet();S.ev[0]=9;T.startEveil(0);T.hitBoss();const r=[S.ev[0],T.G.over.win];T.G.over=null;T.startStage();return [...r,T.startEveil(0)]});
console.log(JSON.stringify(info),'erreurs :',errs);await b.close();
