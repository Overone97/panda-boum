import {createRequire} from 'node:module';const {chromium}=createRequire('/')('playwright');
const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844},locale:'fr-BE'}),E=[];p.on('pageerror',e=>E.push(e.message));
await p.goto(new URL('../dist/index.html?test=1',import.meta.url).href);await p.waitForFunction(()=>window.T&&!document.querySelector('#boot'));const r={};
await p.evaluate(()=>{const S=T.S;Object.assign(S,{max:20,s:20,tuto:9});for(const k of T.STEPS)S.tu[k[0]]=1;for(const k of ['riz_4','patate_4','fusee_4','jaderay_4'])T.giveWeapon(k);S.eq=['riz_4','patate_4','fusee_4','jaderay_4'];T.syncSquad();T.openSheet('rang')});await p.waitForTimeout(400);await p.screenshot({path:'/tmp/l1.jpg',type:'jpeg'});
r.force=await p.evaluate(()=>['dragon_11','sarbacane_0','riz_4'].map(w=>{T.callGuest({code:'x',name:'Zed',lead:{skin:'cyborg',w}});return T.guestMult()}));
r.refus=await p.evaluate(()=>[T.callGuest({code:'x',name:'n',lead:{skin:'faux',w:'riz_1'}}),T.callGuest({code:'x',name:'n',lead:{skin:'dj',w:'riz_99'}})]);
await p.evaluate(()=>{T.callGuest({code:'x',name:'Karim',lead:{skin:'samourai',w:'dragon_9'}});T.closeSheet()});await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/l2.jpg',type:'jpeg'});
r.modes=[];for(const m of ['startRaid','startArena','startMine','startHunt','startPagode','startStage']){await p.evaluate(m=>T[m](),m);await p.waitForTimeout(500);r.modes.push(await p.evaluate(()=>[T.G.mode,T.G.pandas.length]))}
await p.evaluate(()=>{T.S.gT={x:T.GUEST.time-.1}});await p.waitForTimeout(700);r.fin=await p.evaluate(()=>[T.G.pandas.length,T.S.guest,T.callGuest({code:'x',name:'Zed',lead:{skin:'kungfu',w:'riz_2'}})]);
r.demain=await p.evaluate(()=>{T.S.day='x';T.newDay();return [T.callGuest({code:'x',name:'Zed',lead:{skin:'kungfu',w:'riz_2'}}),T.G.pandas.length]});
await p.evaluate(()=>dispatchEvent(new Event('pagehide')));await p.reload();await p.waitForFunction(()=>window.T&&!document.querySelector('#boot'));await p.waitForTimeout(400);r.recharge=await p.evaluate(()=>[T.G.pandas.length,T.G.guest&&T.G.guest.name]);
console.log(JSON.stringify(r),E);await b.close();
