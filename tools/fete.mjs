import {createRequire} from 'node:module';const {chromium}=createRequire('/')('playwright');
const b=await chromium.launch(),E=[],r={};
const mk=async d=>{const c=await b.newContext({viewport:{width:390,height:844},locale:'fr-BE'});const p=await c.newPage();p.on('pageerror',e=>E.push(e.stack.slice(0,250)));await p.clock.install({time:new Date(d)});await p.goto(new URL('../dist/index.html?test=1',import.meta.url).href);await p.clock.runFor(4000);await p.waitForFunction(()=>window.T&&!document.querySelector('#boot'));return p};
const p=await mk('2026-12-27T12:00:00');
await p.evaluate(()=>{const S=T.S;Object.assign(S,{max:12,s:10,tuto:9});for(const k of T.STEPS)S.tu[k[0]]=1;T.feteXp(8000);T.syncSquad()});await p.clock.runFor(3500);await p.screenshot({path:'/tmp/f1.jpg',type:'jpeg'});
await p.evaluate(()=>{T.openSheet('fete')});await p.clock.runFor(600);await p.screenshot({path:'/tmp/f2.jpg',type:'jpeg'});
r.prises=await p.evaluate(()=>[...T.FPRIZE.map((_,i)=>T.claimFete(i)),T.claimFete(0)]);r.etat=await p.evaluate(()=>[T.S.deco,T.S.box,T.S.jade,T.feteLeft(T.feteNow()),T.S.fete.k]);
r.en=await p.evaluate(()=>{T.setLang('en');T.closeSheet();T.openSheet('fete');return [...T.MISS]});
r.nouvelAn=await p.evaluate(()=>{T.S.fete.g=[0,1];T.S.jade=0;return T.S.fete.k});await p.clock.setSystemTime(new Date('2027-01-05T12:00:00'));r.janvier=await p.evaluate(()=>{T.newDay();return [T.S.fete.k,T.S.fete.g.length,T.feteLeft(T.feteNow())]});
await p.clock.setSystemTime(new Date('2027-01-11T00:01:00'));r.fini=await p.evaluate(()=>{T.newDay();return [T.S.fete,T.S.jade,T.feteNow()]});await p.clock.runFor(500);r.bouton=await p.locator('[data-v=fete]').isVisible();
r.dates=await p.evaluate(()=>1);for(const d of ['2027-03-20T00:01','2027-04-11T00:01','2027-07-21T23:59','2027-09-20T01:00','2027-12-19T23:00']){await p.clock.setSystemTime(new Date(d));r[d]=await p.evaluate(()=>{const f=T.feteNow();return f&&[f.id,T.feteKey(f),T.feteLeft(f)]})}
console.log(JSON.stringify(r),E);await b.close();
