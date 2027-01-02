// Le duel amical en direct, avec la vraie migration 038 : deux téléphones, invitation, refus, duel complet, abandon, coupure, droits.
// Usage : node tools/site.mjs && BASE=panda node tools/chateaux-direct.mjs [dossier]   (seul sur la base)
import {out,HOME,sql,errs,br,phone,ready,wire,game,srv} from './faux-net.mjs';
const R={},ok=(n,v,x)=>{R[n]=!!v;if(!v)console.log('ÉCHEC',n,JSON.stringify(x??''))},pic=(p,n)=>p.screenshot({path:`${out}/${n}.png`}),dort=ms=>new Promise(r=>setTimeout(r,ms));
sql(null,"delete from auth.users u where not exists(select 1 from panda_bots b where b.user_id=u.id)");
const join=async(n,w)=>{const s={...game(60,22,['classique','dj','ninja']),wear:w},p=await phone(s);await wire(p);await p.goto(HOME+'?test=1');await ready(p);await p.evaluate(()=>{for(const s of T.STEPS)T.S.tu[s[0]]=1;T.openSheet('rang')});await p.waitForSelector('#nom');await p.fill('#nom',n);await p.locator('#modal button:has-text("Valider")').click();await p.waitForFunction(()=>T.NET.board&&T.NET.board.some(r=>r.me),null,{polling:200});return p};
const ferme=async p=>{for(let i=0;i<8;i++){if(!await p.evaluate(()=>document.querySelector('#modal').classList.contains('on')))return;await p.evaluate(()=>{const l=[...document.querySelectorAll('#modal [data-i]')];l[l.length-1].click()});await dort(120)}};
const [A,B]=await Promise.all([join('Alan',['dj','ninja','classique','classique']),join('Zoé',['ninja','dj','classique','classique'])]),u=n=>sql(null,`select user_id from panda_players where name='${n}'`),ua=u('Alan'),uz=u('Zoé'),J=(q,s)=>JSON.parse(sql(q,`select to_jsonb(${s})`)||'null');
const D=`'["sarbacane","riz","baguettes","patate"]'::jsonb,'bouclier','[]'::jsonb`,pz=sql(null,`select pid from panda_players where name='Zoé'`);
ok('pasAmis',J(ua,`panda_live_ask('${pz}',${D},'0.1')`).no==='lien');
sql(null,`insert into panda_friends values ('${ua}','${uz}'),('${uz}','${ua}')`);
for(const p of [A,B]){await ferme(p);await p.evaluate(async()=>{T.arMoi().ap=T.arMoi().tu=1;T.closeSheet();T.NET.socAt=0});await p.waitForTimeout(100)}
// L'annonce de la saison passe d'abord : elle n'est pas le sujet de cet essai
for(const p of [A,B]){await p.evaluate(()=>T.closeSheet());for(let i=0;i<60;i++){if(await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>/saivu$/.test(k));return !!k&&document.querySelector('#modal').classList.contains('on')}))break;await dort(300)}await ferme(p)}
const invite=async()=>{await A.evaluate(()=>{T.openSheet('duel');T.ACT.aramis()});await A.waitForSelector('[data-a=arinv]');await dort(400)};
// 1. L'écran, l'invitation, le refus
await B.evaluate(()=>{T.ACT.ftab;T.openSheet('duel');T.ACT.aramis()});await B.waitForSelector('[data-a=arinv]');await B.evaluate(()=>T.closeSheet());await invite();await pic(A,'amis');await A.locator('[data-a=arinv]').first().click();await A.waitForSelector('#modal .dirv');await pic(A,'invitation');
await B.evaluate(()=>{T.DIR.at=0});ok('recue',await B.waitForSelector('#modal .dirv',{timeout:12000}).then(()=>1,()=>0));await dort(700);await pic(B,'recue');await B.locator('#modal button:has-text("Plus tard")').click();
ok('refus',await A.waitForFunction(()=>/ne peut pas jouer/.test(document.querySelector('#modal').innerText),null,{timeout:6000}).then(()=>1,()=>0));await pic(A,'refus');await ferme(A);
// 2. Accepté : le même duel des deux côtés
const lance=async()=>{await invite();await A.locator('[data-a=arinv]').first().click();await B.evaluate(()=>{T.DIR.at=0});await B.waitForSelector('#modal .dirv',{timeout:12000});await dort(600);await B.locator('#modal button:has-text("Accepter")').click();await Promise.all([A,B].map(p=>p.waitForSelector('#pva .ata',{timeout:15000})))};
await lance();ok('noms',await A.evaluate(()=>T.G.ar.foe.name)==='Zoé'&&await B.evaluate(()=>T.G.ar.foe.name)==='Alan');
const main=p=>p.evaluate(()=>{window.J=setInterval(()=>{const a=T.G.ar;if(!a||!a.live||a.live.sur||a.B.over){return}const B=a.B,c=B.c[0];if(c.choix){document.querySelector('#pva .ata')?.dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true}));return}if(a.t0>0)return;if(B.orb&&Math.random()<.4)T.arGeste(a,'o');for(let i=0;i<12;i++)for(let j=0;j<12;j++)if(i!==j&&T.pvpPeut(B,0,i,j)&&Math.random()<.4){T.arGeste(a,'f',i,j);return}if(c.j>=1)T.arGeste(a,'p');if(!T.arGeste(a,'i')&&Math.random()<.3)T.arGeste(a,'u',c.deck[0])},350)});
await dort(500);await pic(A,'atout');await main(A);ok('attendAmi',await A.waitForFunction(()=>/choisit un atout/.test(document.querySelector('#pvc.on')?.innerText||''),null,{timeout:6000}).then(()=>1,()=>0));await pic(A,'attend');await main(B);
await A.waitForFunction(()=>T.G.ar.B.t>25,null,{timeout:60000});
const vue=(p,K)=>p.evaluate(K=>{const l=T.G.ar.live,S=T.copieB(l.S);return [l.S.di.k,l.L[1].length,l.L[0].length,l.rtt]},K);await dort(200);await Promise.all([pic(A,'enjeu-a'),pic(B,'enjeu-b')]);console.log('en jeu',await vue(A),await vue(B));
await Promise.all([A,B].map(p=>p.waitForFunction(()=>T.G.over,null,{timeout:+(process.env.MS||130000),polling:200})));
const f=p=>p.evaluate(()=>{const B=T.G.over.a.B,v=c=>[c.h,c.n.k,c.n.f,c.n.i,Math.round(c.n.d)];return {o:[B.over.win,B.over.t,B.over.h],moi:v(B.c[0]),lui:v(B.c[1])}}),fa=await f(A),fb=await f(B);
ok('memeFin',fa.o[0]!==fb.o[0]&&fa.o[1]===fb.o[1]&&fa.moi.join()===fb.lui.join()&&fa.lui.join()===fb.moi.join(),[fa,fb]);console.log(JSON.stringify([fa,fb]));
await Promise.all([A,B].map(p=>p.waitForSelector('#modal.on .pvres')));await Promise.all([pic(A,'fin-a'),pic(B,'fin-b')]);ok('sansPoints',sql(null,`select count(*) from panda_arena_fights`)==='0');
// 3. Revanche demandée par les deux à la fois, puis abandon
await dort(700);await Promise.all([A,B].map(p=>p.locator('#modal button:has-text("Revanche")').click()));ok('revanche',await Promise.all([A,B].map(p=>p.waitForSelector('#pva .ata',{timeout:15000}))).then(()=>1,()=>0));await dort(5000);
await A.locator('.dux').click();await A.locator('#modal button:has-text("Abandonner")').click();await Promise.all([A,B].map(p=>p.waitForSelector('#modal.on .pvres',{timeout:15000})));ok('abandon',await B.evaluate(()=>T.G.over.win)&&!await A.evaluate(()=>T.G.over.win)&&/a quitté/.test(await B.locator('#modal').innerText()));await pic(B,'parti');
await Promise.all([A,B].map(async p=>{await dort(600);await p.locator('#modal button:has-text("Retour")').click()}));await dort(300);ok('retour',await A.evaluate(()=>T.G.mode==='stage'&&!T.G.ar));
// 4. Coupure : l'un disparaît, l'autre gagne au bout de 20 secondes
await B.evaluate(()=>T.closeSheet());await lance();await dort(4500);const t0=Date.now();await B.close();ok('motAttente',await A.waitForFunction(()=>/attend ton ami/.test(document.querySelector('#pvc.on')?.innerText||''),null,{timeout:15000}).then(()=>1,()=>0));ok('coupure',await A.waitForFunction(()=>T.G.over,null,{timeout:32000}).then(()=>1,()=>0)&&await A.evaluate(()=>T.G.over.win));console.log('coupure après',(Date.now()-t0)/1000);
// 5. Droits et gestes douteux
const id=sql(null,`select max(id) from panda_live`),refus=(q,s)=>{try{sql(q,s);return false}catch(e){return /permission denied/.test(String(e.stderr))}};
ok('droits',refus(null,`set role anon;select panda_live_look()`)&&refus(ua,`select * from panda_live`)&&refus(ua,`select panda_live_lien('${ua}','${uz}')`));
sql(null,`update panda_live set st='on',aa='[]' where id=${id}`);J(ua,`panda_live_sync(${id},5,0,'[[1,"i"],"x",[2],[3,"${'z'.repeat(80)}"]]',0)`);ok('gestesTries',sql(null,`select aa from panda_live where id=${id}`)==='[[1, "i"]]');
J(ua,`panda_live_sync(${id},6,0,'[[1,"i"],[4,"p"]]',0)`);ok('pasDeDouble',sql(null,`select aa from panda_live where id=${id}`)==='[[1, "i"], [4, "p"]]');
sql(null,`update panda_live set st='non'`);const pa=sql(null,`select pid from panda_players where name='Alan'`);sql(uz,`select panda_block('${pa}')`);ok('bloque',J(ua,`panda_live_ask('${pz}',${D},'0.1')`).no==='lien');
ok('erreurs',!errs.length,errs);console.log(JSON.stringify(R));await br.close();srv.close();process.exit(Object.values(R).every(Boolean)?0:1);
