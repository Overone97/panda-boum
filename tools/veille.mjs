// Mode veille : lancement (Menu, tout seul), aucun dessin, gains comparés au jeu affiché, retour en glissant, résumé, FR et EN.
// Usage : node tools/build.mjs && node tools/veille.mjs [dossier]
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright'),out=process.argv[2]||'/tmp/veille';mkdirSync(out,{recursive:true});
const url='file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1',b=await chromium.launch(),R={},errs=[];
const c=await b.newContext({viewport:{width:440,height:956},hasTouch:true,isMobile:true,deviceScaleFactor:2,locale:'fr-BE'}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(url);await p.waitForSelector('#boot',{state:'detached',timeout:30000});
const etat=()=>p.evaluate(()=>{const S=T.S;Object.assign(S,{s:13,max:23,farm:true,tuto:99,taps:99,don:1,gold:1e4,jade:100,crateAt:Date.now()+1e7,autoUp:false,allyOn:false,gps:0});S.lv={p:60,v:40,r:40};S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;S.eq=['patate_2','riz_2','fusee_1','riz_2'];for(const k of S.eq)S.inv[k]=1;T.syncSquad();T.startStage();T.hud(true)});
await etat();
// Les mêmes 20 minutes : jeu affiché (60 pas par seconde) puis veille
R.gains=await p.evaluate(()=>{const S=T.S,go=f=>{T.startStage();const c=S.cut,g=S.gold;f();return [S.cut-c,Math.round(S.gold-g)]},a=go(()=>{for(let i=0;i<72000;i++){T.step(1/60);T.G.events.length=0}});T.VEI.got={gold:0,jade:0,seal:0};const t=performance.now(),v=go(()=>{for(let i=0;i<72000;i++)T.veilleStep(1/60)});return {affiche:a,veille:v,ecart:((v[1]/a[1]-1)*100).toFixed(1)+' %',calculPour1s:((performance.now()-t)/1200).toFixed(3)+' ms'}});
await etat();await p.waitForTimeout(400);
await p.evaluate(()=>{document.querySelector('#b-menu').click()});await p.waitForTimeout(300);await p.screenshot({path:join(out,'menu.jpg'),type:'jpeg'});await p.evaluate(()=>document.querySelector('#b-veille').click());
await p.waitForTimeout(500);const G0=await p.evaluate(()=>({t:T.G.time,g:T.S.gold,cut:T.S.cut}));let dessins=await p.evaluate(()=>{const x=document.querySelector('#c').getContext('2d'),d=x.drawImage;window.N=0;x.drawImage=function(...a){N++;return d.apply(this,a)};return 0});
await p.waitForTimeout(6000);R.veille=await p.evaluate(g=>({on:T.VEI.on,titre:document.title,temps:+(T.G.time-g.t).toFixed(1),coupes:T.S.cut-g.cut,dessins:N,texte:document.querySelector('#veille').innerText,verrou:!!T.VEI.lock}),G0);await p.screenshot({path:join(out,'veille.jpg'),type:'jpeg'});
await p.touchscreen.tap(200,500);await p.waitForTimeout(400);R.appuiSimple=await p.evaluate(()=>T.VEI.on);await p.screenshot({path:join(out,'consigne.jpg'),type:'jpeg'});
await p.evaluate(()=>{T.VEI.at-=3725e3});await p.mouse.move(100,500);await p.mouse.down();await p.mouse.move(180,500,{steps:3});await p.mouse.move(330,500,{steps:6});await p.mouse.up();await p.waitForTimeout(600);
R.retour=await p.evaluate(()=>[T.VEI.on,document.title,document.querySelector('#modal').innerText.replace(/\n+/g,' | ')]);await p.screenshot({path:join(out,'resume.jpg'),type:'jpeg'});
await p.locator('#modal button').click();const n0=await p.evaluate(()=>[N,T.G.time]);await p.waitForTimeout(1000);R.reprise=await p.evaluate(a=>[N>a[0],+(T.G.time-a[1]).toFixed(1)],n0);
// Toute seule après le délai, pas dans une arène, jamais si on l'a coupée
R.auto=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),o=performance.now.bind(performance);let d=0;performance.now=()=>o()+d;d=100000;await w(300);const a=T.VEI.on;d=125000;await w(400);const x=T.VEI.on;T.stopVeille();T.startArena();d+=200000;await w(400);const ar=T.VEI.on;T.startStage();await w(200);const st=T.VEI.on;T.stopVeille();T.S.opt.veille=0;d+=9e6;await w(400);return {avantLeDelai:a,apres:x,arene:ar,retourAventure:st,coupee:T.VEI.on}});
R.manquants=await p.evaluate(()=>{T.setLang('en');T.openSheet('reglages');T.closeSheet();T.startVeille();const t=document.querySelector('#veille').innerText;T.VEI.at-=9e6;T.VEI.from-=3;T.stopVeille();return [[...T.MISS],t]});
console.log(JSON.stringify(R,null,1),'erreurs :',errs);await b.close();
