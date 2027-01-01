// Écrans du Duel de châteaux, image par image : node tools/chateaux-ecran.mjs <dossier> [largeur] [hauteur] [haut] [bas] [en]
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright');const [out='/tmp/ch',W=390,H=844,ST=47,SB=34,LG='fr']=process.argv.slice(2);mkdirSync(out,{recursive:true});
const url='file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1',b=await chromium.launch(),errs=[];
const p=await b.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:1.5,locale:LG==='en'?'en-US':'fr-BE',hasTouch:true});p.on('pageerror',e=>errs.length<6&&errs.push(e.stack.slice(0,400)));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed/.test(m.text())&&errs.length<6&&errs.push(m.text().slice(0,300)));
await p.addInitScript(()=>{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};let t=0;performance.now=()=>t;window.requestAnimationFrame=f=>{window.F=f;return 1};window.go=k=>{for(let i=0;i<k;i++){t+=1000/60;const f=window.F;f&&f(t)}}});
await p.goto(url);await p.addStyleTag({content:`:root{--st:${ST}px!important;--sb:${SB}px!important}`});await p.waitForTimeout(1200);await p.evaluate(()=>document.querySelector('#boot')?.remove());
const go=async(n,w=6)=>{for(let k=0;k<n;k+=30){await p.evaluate(k=>go(k),Math.min(30,n-k));await p.waitForTimeout(w)}},shot=n=>p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:86}),clic=async s=>{await p.locator(s).first().dispatchEvent('click');await go(6)},tap=async s=>{await p.locator(s).first().dispatchEvent('pointerdown',{button:0});await go(6)};
await p.evaluate(()=>{const S=T.S;Object.assign(S,{tuto:99,max:60,s:36,gold:48250,jade:320,seal:45});S.open=T.NEWS.map(n=>n[0]);S.g={on:0,v:{},n:{}};S.fete.k='';S.skins=Object.keys(T.SKIN);for(const k of T.STEPS)S.tu[k[0]]=1;S.crateAt=Date.now()+1e6;S.wear=['dragon','ninja','chef','pirate'];T.startStage()});await go(40);
await p.evaluate(()=>{document.querySelectorAll('#modal').forEach(m=>m.classList.remove('on'))});
await clic('#b-combats');await clic('#b-duel');await p.waitForTimeout(400);await go(30);await shot('1-accueil');
for(const i of [1,3]){await clic(`[data-a=arv][data-v="${i}"]`);await shot('1-onglet'+i)}
await p.evaluate(()=>{T.arMoi().ec=5;T.arMoi().d=['sarbacane','jaderay','patate','dragon'];T.arMoi().p='bombe';T.arEcole(3)});for(let i=0;i<60&&!await p.evaluate(()=>!!T.G.ar);i++){await go(6);await p.waitForTimeout(60)}
await p.waitForTimeout(700);await go(20);await shot('2-atout');await tap('[data-at="1"]');await go(40);await shot('3-compte');await go(170);await shot('4-debut');
await p.evaluate(()=>{T.G.ar.B.c[0].ia=.85});const vu={};
for(let i=0;i<900&&!await p.evaluate(()=>!!T.G.ar.B.over);i++){await go(12,2);const s=await p.evaluate(()=>{const B=T.G.ar.B;return {t:B.t,or:!!B.orb,boss:B.c[0].e.some(e=>e.boss&&e.s>.2),vol:T.G.ar.vols.some(v=>v.boss),p:B.c[0].n.p}});
  for(const q of [15,30,60,80])if(s.t>q&&!vu[q]){vu[q]=1;await shot('5-t'+q)}if(s.or&&s.t>8&&!vu.or){vu.or=1;await go(8);await shot('6-dore')}if(s.boss&&!vu.boss){vu.boss=1;await shot('7-boss')}if(s.vol&&!vu.vol){vu.vol=1;await go(18);await shot('7-vol')}if(s.p&&!vu.p){vu.p=1;await go(60);await shot('8-bombe')}}
await go(30);await shot('9-chute');await go(90);await p.waitForTimeout(500);await go(20);await shot('9-fin');console.log(await p.evaluate(()=>JSON.stringify(T.G.ar.B.over)));
console.log(errs.length?errs.join('\n'):'aucune erreur');console.log('sans traduction',await p.evaluate(()=>JSON.stringify([...(T.MISS||[])].slice(0,80))));await b.close();
