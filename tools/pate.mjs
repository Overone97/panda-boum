// Captures image par image, sans dépendre de la vitesse de la machine : node tools/pate.mjs <dossier> <scènes>
// scènes : m0 à m4 (monde), t0 t4 t7 t11 (tirs d'un palier), b0 à b4 (boss), raid, mine, arene, chasse, pagode, debut
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright');const out=process.argv[2]||'/tmp/pt',Q=(process.argv[3]||'m0,t0,t4,t7,t11,b0').split(',');mkdirSync(out,{recursive:true});
const url='file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1',b=await chromium.launch(),errs=[];
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'fr-BE'});p.on('pageerror',e=>errs.length<6&&errs.push(e.stack.slice(0,300)));
await p.addInitScript(()=>{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};let t=0;performance.now=()=>t;window.requestAnimationFrame=f=>{window.F=f;return 1};window.go=k=>{for(let i=0;i<k;i++){t+=1000/60;const f=window.F;f&&f(t)}}});
process.on('uncaughtException',e=>{console.log(errs.join('\n'),e.message);process.exit(1)});await p.goto(url);await p.waitForTimeout(1200);await p.evaluate(()=>document.querySelector('#boot')?.remove());
const go=async(n,w=30)=>{for(let k=0;k<n;k+=30){await p.evaluate(k=>go(k),Math.min(30,n-k));await p.waitForTimeout(w)}},shot=n=>p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:88});
if(Q.includes('debut')){await go(90);await shot('debut')}
await p.evaluate(()=>{const S=T.S;Object.assign(S,{tuto:99,max:60,s:1,gold:48250,jade:320,seal:45,hunt:14});S.open=T.NEWS.map(n=>n[0]);S.lv={p:24,v:18,r:15};S.fete.k='';S.skins=Object.keys(T.SKIN);for(const k of T.STEPS)S.tu[k[0]]=1;S.crateAt=Date.now()+1e6;T.HP0=T.RULES.hp;T.RULES.hp=()=>1e30;T.RULES.bossHp=()=>1e30;T.RULES.squadAt=[0,1,2,3]});
const eq=(w,s)=>p.evaluate(([w,s])=>{w.forEach(k=>T.giveWeapon(k));T.S.eq=[...w];T.S.wear=[...s];T.syncSquad()},[w,s]);
const T4=[['classique','glouton','chef','sushi'],['kungfu','lanterne','dj','pirate'],['ninja','samourai','viking','chevalier'],['dragon','cyborg','midas','celeste'],['gardien','boba','astro','sorcier']];
for(const q of Q){
  const k=q[0],n=+q.slice(1);if(q==='debut')continue;
  if(k==='t')await eq((n<4?['sarbacane','riz','patate','jaderay']:n<8?['riz','fusee','baguettes','jaderay']:['baguettes','fusee','dragon','patate']).map(t=>t+'_'+n),T4[n<4?0:n<8?1:n<11?2:3]);
  else await eq(['patate_3','riz_5','jaderay_6','fusee_7'],T4[(n||0)%5]);
  await p.evaluate(([q,k,n])=>{T.closeSheet();const S=T.S;document.querySelectorAll('.modal,#modal').forEach(m=>{m.innerHTML='';m.classList.remove('on','show')});T.G.over=null;S.arena=90;S.arenaN=S.mineN=S.raidN=0;T.startStage();S.s=k==='b'?n*5+4:k==='m'?n*5+1:1;T.RULES.raidHp=()=>1e30;({raid:T.startRaid,mine:T.startMine,arene:T.startArena,chasse:T.startHunt,pagode:T.startPagode}[q]||T.startStage)()},[q,k,n]);
  await go(k==='b'||q==='raid'?260:200,60);await p.waitForTimeout(400);await go(43);await shot(q);await go(29);await shot(q+'b')}
console.log(errs.length?errs.join('\n'):'aucune erreur');await b.close();
