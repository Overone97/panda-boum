// Film d'un Duel de châteaux, image par image (sans son) : node tools/film-chateaux.mjs <dossier>. Puis assembler f%05d.jpg à 30 images par seconde
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright');const out=process.argv[2]||'/tmp/fc';mkdirSync(out,{recursive:true});
const url='file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1',b=await chromium.launch(),errs=[];
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1.5,locale:'fr-BE',hasTouch:true});p.on('pageerror',e=>errs.length<4&&errs.push(e.stack.slice(0,300)));
await p.addInitScript(()=>{let s=23;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};let t=0;performance.now=()=>t;window.requestAnimationFrame=f=>{window.F=f;return 1};window.go=k=>{for(let i=0;i<k;i++){t+=1000/60;const f=window.F;f&&f(t)}}});
await p.goto(url);await p.addStyleTag({content:':root{--st:47px!important;--sb:34px!important}*{animation-duration:.001s!important;transition:none!important}'});await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('#boot')?.remove());
await p.evaluate(()=>{const S=T.S;Object.assign(S,{tuto:99,max:70,s:36});S.open=T.NEWS.map(n=>n[0]);S.g={on:0,v:{},n:{}};S.fete.k='';S.skins=Object.keys(T.SKIN);for(const k of T.STEPS)S.tu[k[0]]=1;S.wear=['samourai','ninja','celeste','dragon'];T.startStage();document.querySelector('#modal').classList.remove('on')});
const go=async(n,w=40)=>{for(let k=0;k<n;k+=30){await p.evaluate(k=>go(k),Math.min(30,n-k));await p.waitForTimeout(w)}};await go(60);
await p.evaluate(()=>{const a=T.arMoi();a.d=['sarbacane','patate','jaderay','dragon'];a.p='bombe';a.ap=1;T.arCombat({moi:{...T.arBande(),lg:3},foe:{name:'Yuzu',bot:true,skin:'pirate',skins:['pirate','boba','astro','chef'],pts:1010,lg:3,pow:'gel',deck:['riz','baguettes','fusee','patate']},ia:.62,rang:{id:0},regle:null})});
for(let i=0;i<60&&!await p.evaluate(()=>!!T.G.ar);i++){await go(6);await p.waitForTimeout(60)}await p.waitForTimeout(600);
let n=0;const im=async k=>{for(let i=0;i<k;i++){await p.evaluate(()=>go(2));await p.screenshot({path:join(out,'f'+String(n++).padStart(5,'0')+'.jpg'),type:'jpeg',quality:88})}},prend=()=>p.evaluate(()=>{const c=T.G.ar.B.c[0];if(c.choix){document.querySelector('#pva [data-at="1"]').dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true}))}});
await im(50);await prend();await im(105);await p.evaluate(()=>{T.G.ar.B.c[0].ia=.93});
for(let i=0;i<4000&&!await p.evaluate(()=>!!T.G.ar.B.over);i++)await im(1);await im(50);await p.waitForTimeout(900);await im(70);
console.log(n,errs.join('\n')||'aucune erreur',await p.evaluate(()=>JSON.stringify(T.G.ar.B.over)));await b.close();
