// « Donner mon avis » de bout en bout, avec la vraie migration 021 sur un Postgres local. Usage : node tools/site.mjs && node tools/avis.mjs [captures]
import {N,out,HOME,lit,sql,mk,errs,br,phone,ready,wire,game,srv} from './faux-net.mjs';
sql(null,`truncate auth.identities,auth.users,panda_guilds cascade`);
const R={},refus=(u,q)=>{try{sql(u&&u.id,q);return 'PASSE'}catch(e){return 'refusé'}};
const chef=mk(true),tim=mk(false);sql(null,`insert into panda_admins values(encode(sha256(convert_to('chef@exemple.test','UTF8')),'hex')) on conflict do nothing;insert into auth.identities values('1','${chef.id}','google',${lit({email:'Chef@Exemple.test',email_verified:true})})`);
// Droits
R.droits=[refus(tim,'select panda_adm_avis(0)'),refus(tim,`select panda_adm_avis_do('{1}','lu')`),refus(tim,'select * from panda_avis'),refus(null,`set role anon;select panda_avis_send('coucou',1,'x')`)].every(x=>x==='refusé');
// Un joueur sans compte écrit : un compte invité est créé, le message arrive
const L=await phone(game(12,3));await wire(L);await L.goto(HOME+'?test=1');await ready(L);
const ouvre=async()=>{await L.evaluate(()=>{document.querySelector('#modal').classList.remove('on');T.closeSheet();T.openSheet('reglages')});await L.waitForTimeout(500);await L.locator('[data-a=avis]').click();await L.waitForSelector('#avt')};
await ouvre();await L.waitForTimeout(300);await L.screenshot({path:out+'/avis-joueur.jpg',type:'jpeg'});
await L.locator('#modal .btn.g').click();await L.waitForTimeout(400);R.vide=/message/.test(await L.locator('#toast').innerText());
N.offline=true;await ouvre();await L.fill('#avt','<b>Trop bien</b> le guide');await L.locator('#modal .btn.g').click();await L.waitForTimeout(1500);N.offline=false;await ouvre();R.garde=await L.inputValue('#avt')==='<b>Trop bien</b> le guide';
await L.evaluate(()=>{T.NET.state='off'});await L.locator('#modal .btn.g').click();await L.waitForTimeout(2500);
R.recu=sql(null,`select t,stage,ver from panda_avis`).trim();const uid=sql(null,'select user_id from panda_avis limit 1').trim();
R.limite=[1,2,3,4,5].map(i=>sql(uid,`select panda_avis_send('message ${i}',1,'x')`).trim()).join();
R.long=sql(uid,`select panda_avis_send(repeat('a',501),1,'x')`).trim();
// Le concepteur lit, marque, efface
const C=await phone(game(20,3));await wire(C);await C.goto(HOME+'?test=1');await ready(C);N.gUser=chef;await C.evaluate(()=>T.openSheet('reglages'));await C.locator('[data-a=google]').click();await C.waitForTimeout(3000);await C.goto(HOME+'?test=1');await ready(C);await C.waitForTimeout(800);
await C.evaluate(()=>{T.S.open=T.NEWS.map(n=>n[0]);document.querySelector('#modal').classList.remove('on');T.closeSheet();T.openSheet('admin')});await C.waitForSelector('[data-a=avopen]');await C.waitForTimeout(800);R.compteur=await C.locator('[data-a=avopen]').innerText();
await C.evaluate(()=>document.querySelector('[data-a=avopen]').click());await C.waitForSelector('.avis');await C.waitForTimeout(400);await C.screenshot({path:out+'/avis-chef.jpg',type:'jpeg'});
R.texte=await C.evaluate(()=>{const l=[...document.querySelectorAll('.avis')];return l.length===5&&/<b>Trop bien/.test(l.at(-1).innerText)});
await C.evaluate(()=>document.querySelector('[data-a=avlus]').click());await C.waitForTimeout(900);R.lus=sql(null,'select count(*) from panda_avis where lu is null').trim();
await C.evaluate(()=>document.querySelector('[data-a=aveff]').click());await C.waitForTimeout(400);await C.locator('#modal .btn.r').click();await C.waitForTimeout(900);R.restent=sql(null,'select count(*) from panda_avis').trim();
sql(uid,'select panda_forget()');R.oublie=sql(null,'select count(*) from panda_avis').trim();
console.log(JSON.stringify(R,null,1),errs);await br.close();srv.close();
