// Écrans de l'Arène, image par image : node tools/arene-ecran.mjs <dossier> [largeur] [hauteur] [haut] [bas] [en]
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright');const [out='/tmp/ar',W=390,H=844,ST=47,SB=34,LG='fr']=process.argv.slice(2);mkdirSync(out,{recursive:true});
const url='file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1',b=await chromium.launch(),errs=[];
const p=await b.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:1.5,locale:LG==='en'?'en-US':'fr-BE',hasTouch:true});p.on('pageerror',e=>errs.length<6&&errs.push(e.stack.slice(0,400)));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed/.test(m.text())&&errs.length<6&&errs.push(m.text().slice(0,400)));
await p.addInitScript(()=>{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};let t=0;performance.now=()=>t;window.requestAnimationFrame=f=>{window.F=f;return 1};window.go=k=>{for(let i=0;i<k;i++){t+=1000/60;const f=window.F;f&&f(t)}}});
await p.goto(url);await p.addStyleTag({content:`:root{--st:${ST}px!important;--sb:${SB}px!important}`});await p.waitForTimeout(1200);await p.evaluate(()=>document.querySelector('#boot')?.remove());
const go=async(n,w=12)=>{for(let k=0;k<n;k+=30){await p.evaluate(k=>go(k),Math.min(30,n-k));await p.waitForTimeout(w)}},shot=n=>p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:86}),tap=async s=>{await p.locator(s).first().dispatchEvent('pointerdown',{button:0});await go(6)},clic=async s=>{await p.evaluate(s=>document.querySelector(s).click(),s);await go(6,30)};
await p.evaluate(()=>{const S=T.S;Object.assign(S,{tuto:99,max:60,s:36,gold:48250,jade:320,seal:45});S.open=T.NEWS.map(n=>n[0]);S.g={on:0,v:{},n:{}};S.fete.k='';S.skins=Object.keys(T.SKIN);for(const k of T.STEPS)S.tu[k[0]]=1;S.crateAt=Date.now()+1e6;S.wear=['dragon','ninja','chef','pirate'];T.startStage()});await go(60);
await p.evaluate(()=>{document.querySelectorAll('#modal').forEach(m=>m.classList.remove('on'))});
await clic('#b-combats');await go(30);await shot('0-menu');await clic('#b-duel');await p.waitForTimeout(400);await go(30);await shot('1-accueil');
for(const i of [1,3]){await clic(`[data-a=arv][data-v="${i}"]`);await shot('1-onglet'+i)}await clic('[data-a=arv][data-v="0"]');
await p.evaluate(()=>{T.arMoi().ec=5});await p.evaluate(()=>T.arEcole(4));await go(30,60);await p.waitForTimeout(500);await go(20);await shot('2-prepa');
await p.evaluate(()=>{const m=T.G.ar.moi;m.team=[{a:'riz',c:1,r:0},{a:'baguettes',c:0,r:0},{a:'dragon',c:1,r:1}];T.G.ar.neuf=true});await tap('[data-pa=sarbacane]');await shot('3-prepa');
await p.evaluate(()=>{const A=T.G.ar;A.moi.team=[{a:'riz',c:0,r:0},{a:'riz',c:2,r:0},{a:'patate',c:0,r:1},{a:'jaderay',c:2,r:1}];A.moi.pow='bombe'});await tap('[data-pp=bombe]');
await tap('[data-po=oui]');await go(40);await shot('4-debut');await go(120);await p.evaluate(()=>{T.pvpVise(T.G.ar.B,0,11)});await go(30);await shot('5-vise');
let n=0;for(let i=0;i<300&&!await p.evaluate(()=>!!T.G.ar.B.orb);i++)await go(6,2);await go(14);await shot('6-orbe');await p.evaluate(()=>T.pvpOrbe(T.G.ar.B,0));await go(8);await shot('6b-pris');
for(let i=0;i<200&&!await p.evaluate(()=>T.G.ar.B.c[0].j>=1);i++)await go(6,2);await go(6);await shot('7-pret');await tap('.pvbig');await go(50);await shot('8-bombe');await go(34);await shot('9-boum');
for(let i=0;i<400&&!await p.evaluate(()=>!!T.G.ar.B.over);i++){await go(12,2);if(i===40)await shot('10-suite')}
await go(110);await p.waitForTimeout(1200);await go(30);await shot('11-fin');
console.log(errs.length?errs.join('\n'):'aucune erreur');console.log('sans traduction',await p.evaluate(()=>JSON.stringify([...(T.MISS||[])].slice(0,80))));await b.close();
