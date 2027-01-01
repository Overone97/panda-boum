// Film d'un combat d'Arène, image par image (sans son) : node tools/film-arene.mjs <dossier>. Puis assembler f%05d.jpg à 30 images par seconde
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright');const out=process.argv[2]||'/tmp/fa';mkdirSync(out,{recursive:true});
const url='file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1',b=await chromium.launch(),errs=[];
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1.5,locale:'fr-BE',hasTouch:true});p.on('pageerror',e=>errs.length<4&&errs.push(e.stack.slice(0,300)));
await p.addInitScript(()=>{let s=11;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};let t=0;performance.now=()=>t;window.requestAnimationFrame=f=>{window.F=f;return 1};window.go=k=>{for(let i=0;i<k;i++){t+=1000/60;const f=window.F;f&&f(t)}}});
await p.goto(url);await p.addStyleTag({content:':root{--st:47px!important;--sb:34px!important}*{animation-duration:.001s!important;transition:none!important}'});await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('#boot')?.remove());
await p.evaluate(()=>{const S=T.S;Object.assign(S,{tuto:99,max:70,s:36});S.open=T.NEWS.map(n=>n[0]);S.g={on:0,v:{},n:{}};S.fete.k='';S.skins=Object.keys(T.SKIN);for(const k of T.STEPS)S.tu[k[0]]=1;S.wear=['samourai','viking','celeste','dragon'];T.startStage();document.querySelector('#modal').classList.remove('on')});
const go=async(n,w=40)=>{for(let k=0;k<n;k+=30){await p.evaluate(k=>go(k),Math.min(30,n-k));await p.waitForTimeout(w)}};await go(60);
const vrai=[{a:'riz',c:0,r:0,s:'pirate'},{a:'baguettes',c:1,r:0,s:'boba'},{a:'fusee',c:2,r:1,s:'astro'},{a:'patate',c:0,r:1,s:'chef'}],moi={pow:'bombe',team:[{a:'riz',c:0,r:0},{a:'sarbacane',c:2,r:0},{a:'jaderay',c:2,r:1},{a:'dragon',c:1,r:1}]};
await p.evaluate(([v,m])=>{const f={name:'Yuzu',bot:true,skin:'pirate',pts:342,plus:31,moins:14,pow:'soin'};T.arPrepare({moi:{pow:m.pow,team:[m.team[0],m.team[1],m.team[2]]},enjeu:1,foe:{...f,team:v.map((x,i)=>i>1?{c:x.c,r:x.r}:x)},lance(){}});window.LA=()=>T.arCombat({foe:{...f,team:v},moi:m,ia:.55,auto:.95,moiNom:{name:'Alan'}})},[vrai,moi]);
await go(90,120);let n=0;const im=async k=>{for(let i=0;i<k;i++){await p.evaluate(()=>go(2));await p.screenshot({path:join(out,'f'+String(n++).padStart(5,'0')+'.jpg'),type:'jpeg',quality:90})}};
await im(45);await p.evaluate(()=>{const m=T.G.ar.moi;T.G.ar.vu='dragon';m.team.push({a:'dragon',c:1,r:1});T.pvpRange()});await im(75);await p.evaluate(()=>LA());
for(let i=0;i<1100&&!await p.evaluate(()=>!!T.G.over);i++)await im(1);await im(15);await p.waitForTimeout(1300);await im(1);await p.waitForTimeout(300);await im(75);
console.log(n,errs.join('\n')||'aucune erreur',await p.evaluate(()=>JSON.stringify(T.G.over&&{w:T.G.over.win,t:T.G.over.t,sc:T.G.over.sc})));await b.close();
