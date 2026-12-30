// Parrainage à deux joueurs, avec la vraie migration 024 : lien, étapes, quête à deux, skin. Usage : node tools/site.mjs && node tools/parrain.mjs [dossier]
import {out,HOME,lit,sql,mk,errs,br,phone,ready,wire,click,game,srv} from './faux-net.mjs';
sql(null,'truncate auth.users,panda_guilds cascade;');const R={},bad=[],ok=(n,v)=>{R[n]=v;if(!v)bad.push(n)};
const lier=n=>sql(null,`insert into auth.identities(id,user_id,provider,identity_data) select 'x'||user_id,user_id,'google','{}' from panda_players where name='${n}';`);
const nom=async(p,n)=>{await p.fill('#nom',n);await click(p,'Valider')},jade=p=>p.evaluate(()=>T.S.jade),shot=(p,n)=>p.screenshot({path:`${out}/${n}.jpg`,type:'jpeg'});
const vide=p=>p.evaluate(()=>{T.S.open=T.NEWS.map(n=>n[0]);document.querySelector('#modal').classList.remove('on')}),ouvre=async p=>{await vide(p);await p.evaluate(()=>{T.UI.ftab=0;T.closeSheet();T.openSheet('rang')});await p.locator('[data-a=parrain]').click();await p.waitForFunction(()=>T.NET.sp);await p.waitForTimeout(500)};
// Le maître choisit son nom et copie son lien
const A=await phone(game(32,17,['classique','glouton']));await wire(A);await A.goto(HOME+'?test=1');await ready(A);await vide(A);
await A.evaluate(()=>{T.UI.ftab=0;T.openSheet('rang')});if(await A.locator('[data-a=parrain]').count())await A.locator('[data-a=parrain]').click();await A.locator('[data-a=join]').first().click();await nom(A,'Alan');await A.waitForFunction(()=>T.NET.board&&T.NET.board.length);
await ouvre(A);await shot(A,'maitre-seul');const code=await A.evaluate(()=>T.NET.board.find(r=>r.me).code);
await A.evaluate(()=>{navigator.share=undefined;Object.defineProperty(navigator,'share',{value:o=>{window.PARTAGE=o;return Promise.resolve()},configurable:true})});await A.locator('[data-a=spinvite]').click();ok('lien',(await A.evaluate(()=>window.PARTAGE.url)).endsWith('?maitre='+code));
// Le disciple arrive, tout neuf
const B=await phone();await wire(B);await B.goto(HOME+'?test=1&maitre='+code);await ready(B);await B.waitForSelector('#modal.on');await shot(B,'invitation');await click(B,'Accepter');await nom(B,'Zoé');
await B.waitForFunction(()=>/disciple/.test(document.querySelector('#modal.on')?.innerText||''));await shot(B,'bienvenue');ok('bienvenue 200',await jade(B)===200);ok('amis',await B.evaluate(()=>T.NET.board.length)===2);
await ouvre(B);await shot(B,'disciple');ok('panda 30 min',await B.evaluate(c=>T.guestLeft(c),code)===1800);
// Un deuxième essai ne redonne rien
await B.goto(HOME+'?test=1&maitre='+code);await ready(B);await B.waitForTimeout(1500);ok('pas deux fois',sql(null,"select count(*) from panda_orders where t='parrain'")==='1');
// Étapes : rien sans compte relié, rien trop tôt
const zid=sql(null,"select user_id from panda_players where name='Zoé'"),aid=sql(null,"select user_id from panda_players where name='Alan'"),zc=sql(null,"select code from panda_players where name='Zoé'");
sql(null,`update panda_players set stage=26,rebirths=1 where user_id='${zid}'`);const take=(u,c,i)=>+sql(u,`select panda_sponsor_take('${c}',${i})`);
ok('rien sans compte',take(aid,zc,0)===0);lier('Alan');ok('rien si disciple non relié',take(aid,zc,0)===0);await ouvre(A);await shot(A,'a-relier');lier('Zoé');ok('rien trop tôt',take(aid,zc,0)===0);
sql(null,"update panda_sponsors set at=at-interval '1 hour',days=7");await ouvre(A);await shot(A,'etapes');ok('point rouge',await A.evaluate(()=>T.spPret())===4);
const j0=await jade(A);for(const i of [0,1,2,3]){await A.locator(`[data-a=sptake][data-v="${zc},${i}"]`).click();await A.waitForFunction(()=>/parrainage/.test(document.querySelector('#modal.on')?.innerText||''));if(!i)await shot(A,'cadeau');await vide(A);await A.waitForTimeout(500)}
ok('500 jades',await jade(A)-j0===500);ok('pas deux fois une étape',take(aid,zc,0)===0);
// Quête à deux : les boss comptent par la vraie sauvegarde
const push=(u,n)=>{const r=JSON.parse(sql(u,`select jsonb_build_object('d',data,'r',rev) from panda_saves where user_id='${u}'`));sql(u,`select panda_push(${lit({...r.d,bk:(r.d.bk||0)+n})},${r.r})`)};
push(zid,12);await ouvre(A);ok('pas seul',await A.evaluate(()=>T.NET.sp.l[0].lui===12&&T.spPret()===0));ok('quête refusée seule',take(aid,zc,4)===0);
await A.evaluate(()=>{T.daily('boss',9)});ok('compteur',await A.evaluate(()=>T.S.bk)>=9);await A.evaluate(()=>{T.NET.pushAt=0;T.autoPush()});await A.waitForTimeout(1500);await ouvre(A);await shot(A,'quete');
const j1=await jade(A);await A.locator(`[data-a=sptake][data-v="${zc},4"]`).click();await A.waitForTimeout(1200);ok('quête 60',await jade(A)-j1===60);await vide(A);ok('quête disciple',take(zid,code,4)===60);ok('une seule fois',take(aid,zc,4)===0&&take(zid,code,4)===0);
// Skin : trois disciples au monde 6
await ouvre(A);await A.locator('[data-a=spskin]').click();ok('skin refusé',!await A.evaluate(()=>T.S.skins.includes('maitre')));sql(null,"update panda_masters set act=3,n=10");await ouvre(A);await shot(A,'plein');await A.locator('[data-a=spskin]').click();ok('skin pris',await A.evaluate(()=>T.S.skins.includes('maitre')));await shot(A,'skin');
await vide(A);await A.evaluate(()=>{T.UI.tier=2;T.closeSheet();T.openSheet('skins')});await A.waitForTimeout(400);await shot(A,'skins');
// Onzième disciple : refusé ; joueur avancé : ami seulement ; soi-même : non
{const u=mk(true);sql(u.id,`select panda_push(${lit(game(1,0))},0);select panda_join('Tom');`);ok('onzième lié',sql(u.id,`select panda_sponsor('${code}')`)==='ok');lier('Tom');sql(null,`update panda_players set stage=26 where name='Tom';update panda_sponsors set at=at-interval '1 hour'`);ok('onzième',take(aid,sql(null,"select code from panda_players where name='Tom'"),0)===-1);
 const v=mk(true);sql(v.id,`select panda_push(${lit(game(1,0))},0);select panda_join('Vieux');`);sql(null,`update panda_players set stage=40 where name='Vieux'`);ok('ancien',sql(v.id,`select panda_sponsor('${code}')`)==='ancien');ok('soi',sql(aid,`select panda_sponsor('${code}')`)==='soi')}
sql(zid,'select panda_forget()');ok('effacement',sql(null,`select count(*) from panda_sponsors where pupil='${zid}'`)==='0');
// Anglais : aucun texte oublié
await ouvre(A);ok('textes',(R.manquants=await A.evaluate(async()=>{T.setLang('en');T.closeSheet();T.openSheet('rang');T.ACT.parrain();await new Promise(r=>setTimeout(r,700));T.skinModal&&T.skinModal('maitre');return [...T.MISS]})).length===0);await A.evaluate(()=>document.querySelector('#modal').classList.remove('on'));await shot(A,'anglais');
const C=await phone();await wire(C);await C.goto(HOME+'?test=1&maitre='+code);await ready(C);await C.evaluate(()=>{T.setLang('en')});await C.waitForTimeout(300);R.enC=await C.evaluate(()=>[...T.MISS]);
console.log(JSON.stringify(R,null,1),'\nRATÉS',bad,'ERREURS',errs);await br.close();srv.close();process.exit(bad.length||errs.length?1:0);
