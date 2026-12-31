// La partie normale et la partie de saison ne se mélangent jamais, même quand la sauvegarde en ligne arrive en retard (bug du 31 décembre 2026).
// BASE=nom node tools/melange.mjs ; docs/ doit être à jour
import * as F from './faux-net.mjs';const {sql,mk,sess,URL0}=F;const R={},ok=(n,v,x)=>{R[n]=!!v;if(!v)console.log('ÉCHEC',n,x??'')};
sql(null,`truncate auth.identities,auth.users,panda_guilds,panda_seasons cascade`);const g=mk(true);sql(null,`insert into auth.identities values('1','${g.id}','google','{}')`);
sql(null,`insert into panda_seasons values('t1','Saison du Phénix',now()-interval '5 days',now()+interval '10 days','phenix')`);
const base={v:1,flam:{k:'t0',j:'',n:1},max:30,s:30,jade:50,cut:900,tuto:99,taps:99,don:1,bal:2,crateAt:Date.now()+9e6,last:Date.now(),g:{on:0,v:{},n:{}},opt:{snd:false,mus:false,fx:true,eco:false,sansP:true},open:['armes','arene','missions','skins','rang','cuisine','chasse','mine','raid','boost','fete','passe','pagode','amis','renaissance','renfort']};
const ferme=async q=>{for(let i=0;i<9;i++){if(!await q.evaluate(()=>document.querySelector('#modal').classList.contains('on')))return;await q.evaluate(()=>{const l=[...document.querySelectorAll('#modal [data-i]')];l[l.length-1].click()});await q.waitForTimeout(200)}};
const q=await F.phone(base);await F.wire(q);await q.goto(URL0);await q.evaluate(s=>{localStorage.setItem('panda-boum.auth',s);localStorage.setItem('panda-boum.compte','1');localStorage.setItem('panda-boum.saivu','"t1"');localStorage.setItem('panda-boum.ouvu','1')},JSON.stringify(sess(g)));
await q.goto(URL0);await q.waitForSelector('#boot',{state:'detached',timeout:30000});await q.waitForFunction(()=>T.NET.state==='ok',null,{timeout:15000});sql(g.id,`select panda_join('Alan')`);await q.evaluate(()=>T.saisonEtat());await q.waitForFunction(()=>T.SAI.def);await ferme(q);
await q.evaluate(()=>T.saisonEntre());await q.waitForFunction(()=>T.SAI.on);await ferme(q);await q.evaluate(()=>{T.S.max=T.S.s=7;T.save()});await q.waitForTimeout(1200);
// Un autre appareil fait avancer la partie normale ; le jeu est rouvert ici, serveur lent, et le joueur touche tout de suite « Y retourner »
sql(null,`update panda_saves set data=jsonb_set(data,'{max}','90'),rev=rev+1 where user_id='${g.id}'`);
await q.context().route(F.SB+'/rest/v1/panda_saves**',async r=>{await new Promise(x=>setTimeout(x,3000));r.fallback()});
await q.goto(URL0);await q.waitForSelector('#boot',{state:'detached',timeout:30000});await q.locator('#modal button',{hasText:'Y retourner'}).click();
await q.waitForTimeout(9000);
ok('normaleArrivee',await q.evaluate(()=>T.mainS().max===90)||await q.locator('#modal').innerText().then(t=>t.includes('Quelle partie')),await q.evaluate(()=>[T.SAI.on,T.S.max]));
ok('saisonIntacte',await q.evaluate(()=>{const r=JSON.parse(localStorage.getItem('panda-boum.saison'));return r.d.max===7&&r.d.sk==='t1'&&(!T.SAI.on||T.S.sk==='t1'&&T.S.max===7)}));
await ferme(q);await q.waitForTimeout(500);if(!await q.evaluate(()=>T.SAI.on)){await q.evaluate(()=>T.saisonEntre());await q.waitForFunction(()=>T.SAI.on,null,{timeout:15000});await ferme(q)}
// Forcé : une sauvegarde qui arrive pendant la saison ne prend jamais sa place, dans aucun sens
await q.evaluate(async()=>{await T.syncSave();T.useSave({v:1,max:99,skins:['classique','midas']});T.save()});ok('force',await q.evaluate(()=>T.S.sk==='t1'&&T.S.max===7&&!T.SAI.main.sk));
await q.evaluate(()=>T.saisonQuitte());await q.waitForTimeout(1500);await ferme(q);ok('sortie',await q.evaluate(()=>{const m=JSON.parse(localStorage.getItem('panda-boum.save'));return !T.S.sk&&!m.sk&&T.S.max>=30}));
ok('serveurNormal',sql(null,`select data ? 'sk' from panda_saves where user_id='${g.id}'`)==='f');
ok('serveurRefuse',(()=>{try{sql(g.id,`select panda_push('{"v":1,"sk":"t1","max":3}'::jsonb,(select rev from panda_saves where user_id='${g.id}'))`);return false}catch(e){return true}})());
// Un téléphone déjà touché : la partie mélangée est écartée, la saison revient du serveur
sql(null,`update panda_season_runs set data=jsonb_set(data,'{max}','8'),stage=8,rev=rev+1 where user_id='${g.id}'`);
await q.evaluate(()=>{const r=JSON.parse(localStorage.getItem('panda-boum.saison')),m=JSON.parse(localStorage.getItem('panda-boum.save'));r.d={...m,max:120,cx:500,rebirths:9};r.end=Date.now()/1000+9e5;localStorage.setItem('panda-boum.saison',JSON.stringify(r))});
await q.goto(URL0);await q.waitForSelector('#boot',{state:'detached',timeout:30000});await q.waitForTimeout(1000);ok('copieGardee',await q.evaluate(()=>JSON.parse(localStorage.getItem('panda-boum.copie')||'{"d":{}}').d.max===120&&localStorage.getItem('panda-boum.saison')===null));
await q.waitForFunction(()=>T.NET.state==='ok',null,{timeout:20000});await ferme(q);await q.evaluate(()=>T.saisonEtat());await q.waitForFunction(()=>T.SAI.def&&T.SAI.run);await ferme(q);await q.evaluate(()=>T.saisonEntre());await q.waitForFunction(()=>T.SAI.on,null,{timeout:15000});
// La vitesse de récolte de la partie normale n'entre pas dans la saison : ni par le compteur en cours, ni par une ancienne partie
await ferme(q);await q.evaluate(()=>T.saisonQuitte());await ferme(q);await q.waitForTimeout(500);await q.evaluate(()=>{T.S.gps=1e30;T.G.earn=1e30;T.G.earnT=19;const r=JSON.parse(localStorage.getItem('panda-boum.saison'));r.d.gps=1e30;delete r.d.gv;r.d.gold=0;r.d.last=Date.now()-36e5;localStorage.setItem('panda-boum.saison',JSON.stringify(r));T.SAI.mem=r});
await q.evaluate(()=>T.saisonEntre());await q.waitForFunction(()=>T.SAI.on,null,{timeout:15000});await ferme(q);await q.evaluate(()=>{for(let i=0;i<900;i++)T.step(.05)});ok('recolte',await q.evaluate(()=>T.S.gold<1e15&&T.S.gps<1e15),await q.evaluate(()=>[T.S.gold,T.S.gps]));
ok('repare',await q.evaluate(()=>T.S.sk==='t1'&&T.S.max===8&&T.S.skins.length===1),await q.evaluate(()=>[T.S.sk,T.S.max]));
// Une partie remise à zéro par le serveur ne revient pas par le téléphone, et la normale reste entière
const norm=await q.evaluate(()=>{T.S.max=T.S.s=76;T.save();return T.mainS().max});sql(null,`delete from panda_season_runs where user_id='${g.id}'`);await q.evaluate(()=>T.saisonPush());await q.waitForTimeout(800);ok('repart',await q.evaluate(n=>!T.SAI.on&&T.S.max===n,norm),await q.evaluate(()=>[T.SAI.on,T.S.max]));
ok('pasRevenue',sql(null,`select count(*) from panda_season_runs where user_id='${g.id}'`)==='0');await ferme(q);await q.evaluate(()=>T.saisonEntre());await q.waitForFunction(()=>T.SAI.on,null,{timeout:15000});ok('zero',await q.evaluate(()=>T.S.max===0&&/repart à zéro/.test(document.querySelector('#modal').innerText)),await q.evaluate(()=>[T.S.max,document.querySelector('#modal').innerText]));
await ferme(q);await q.evaluate(()=>T.saisonPush());await q.waitForTimeout(600);ok('nouvelleEnvoyee',sql(null,`select stage||' '||faux from panda_season_runs where user_id='${g.id}'`)==='0 false',sql(null,`select stage||' '||faux from panda_season_runs where user_id='${g.id}'`));
ok('erreurs',!F.errs.length,F.errs);
console.log(JSON.stringify(R));await F.br.close();F.srv.close();process.exit(Object.values(R).every(Boolean)?0:1);
