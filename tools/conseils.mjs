// Les conseils de Pousse : la bonne chose au bon moment, trois au plus, en français et en anglais. Usage : node tools/conseils.mjs
import {createRequire} from 'node:module';const {chromium}=createRequire('/')('playwright');
const b=await chromium.launch(),p=await (await b.newContext({viewport:{width:440,height:956},locale:'fr-BE',timezoneId:'Europe/Brussels'})).newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date('2027-02-10T10:00:00')});await p.goto(new URL('../dist/index.html?test=1',import.meta.url).href);await p.clock.runFor(4000);await p.waitForSelector('#boot',{state:'detached'});
const pret=o=>p.evaluate(o=>{const S=T.S;Object.assign(S,{s:33,max:34,farm:true,tuto:99,taps:99,don:1,gold:0,jade:0,seal:0,jadeBuy:0,autoUp:false,crateAt:Date.now()+9e6,fishAt:Date.now(),giftN:1,arena:200,mineN:0,raidN:0,seeds:0},o);S.lv={p:90,v:88,r:80};S.open=T.NEWS.map(n=>n[0]);S.bag=[];S.inv={};S.eq=['patate_4','jaderay_4',null,null];for(const k of S.eq)if(k)S.inv[k]=1;T.syncSquad();T.startStage();T.hud(true)},o||{});
const vois=()=>p.evaluate(()=>{T.hud(true);return T.conseils(9).map(x=>x[0])}),R={};
await p.evaluate(()=>{T.S.giftDay=new Date().toDateString()});await pret();await p.evaluate(()=>{T.MO.l=[];T.MO.t=0});
R['au début de la visite']=await vois();await p.evaluate(()=>{T.MO.t=700});R['après dix minutes']=await vois();
await p.evaluate(()=>{T.S.boost.p=Date.now()+9e5});R['boost lancé']=await vois();await p.evaluate(()=>{T.S.mineN=1;T.S.raidN=1;T.MO.l=[1]});R['un essai utilisé, la force monte']=await vois();
await p.clock.setSystemTime(new Date('2027-02-10T22:30:00'));await p.evaluate(()=>{T.S.boost.p=Date.now()+9e5;T.S.crateAt=Date.now()+9e6;T.S.fishAt=Date.now()});R['22 h 30']=await vois();
R.anglais=await p.evaluate(()=>{T.S.jade=500;T.setLang&&T.setLang('en');T.hud(true);return document.querySelector('#suite').textContent});
console.log(JSON.stringify(R,null,1),'erreurs',errs);await b.close();
