// Saison classée côté serveur (migration 028) et jeu relié. Base : BASE=nom node tools/saison-serveur.mjs ; docs/ doit être à jour (node tools/site.mjs)
import * as F from './faux-net.mjs';const {sql,mk,sess,lit,N}=F;
const R={},ok=(n,v,x)=>{R[n]=!!v;if(!v)console.log('ÉCHEC',n,x??'')},J=(u,q)=>{const r=sql(u&&u.id,`select to_jsonb(${q})`);return r?JSON.parse(r):null},refus=(u,q)=>{try{sql(u&&u.id,q);return false}catch(e){return String(e.stderr)}};
sql(null,`truncate auth.identities,auth.users,panda_guilds,panda_seasons cascade`);
const lien=u=>sql(null,`insert into auth.identities values('1','${u.id}','google','{}')`),run=(m,k='t1',x={})=>`panda_season_push('${k}',${lit({v:1,sk:k,max:m,...x})}::jsonb,`;
const [a,b,c,d]=[1,1,1,0].map(x=>mk(!!x));for(const u of [a,b,c])lien(u);
[a,b,c,d].forEach((u,i)=>{sql(u.id,`select panda_join('Joueur${i}')`);sql(u.id,`select panda_push(${lit({v:1,max:20,cx:1000*i,wear:['ninja'],tenue:i===1?'phenix':''})}::jsonb,0)`)});sql(null,`update panda_players set pub=true where not bot`);
ok('sansSaison',!J(a,'panda_season()').k&&J(a,run(5)+'0)').no==='saison'&&J(a,'panda_season_top(true)').length===0);
sql(null,`insert into panda_seasons values('t1','Saison du Phénix',now()-interval '5 days',now()+interval '10 days','phenix'),('vieux','x',now()-interval '40 days',now()-interval '10 days','yeti')`);
ok('ouverte',J(a,'panda_season()').k==='t1'&&J(a,'panda_season()').lien===true&&J(d,'panda_season()').lien===false);
ok('sansPartie',J(a,`panda_season_spin('t1','abcdef')`).no==='saison');
ok('envoi',J(a,run(12)+'0)').rev===1&&J(a,run(14)+'1)').rev===2);const cf=J(a,run(13)+'1)');ok('conflit',cf.rev===null&&cf.srv===2&&cf.data.max===14);
ok('autreSaison',/sauvegarde/.test(refus(a,`select panda_season_push('t1','{"v":1,"sk":"vieux","max":3}'::jsonb,2)`))&&J(a,`panda_season_push('vieux','{"v":1,"sk":"vieux","max":3}'::jsonb,0)`).no==='saison');
J(b,run(20)+'0)');J(d,run(30)+'0)');J(c,run(10)+'0)');J(c,run(400)+'1)');
const top=J(a,'panda_season_top(true)');ok('classement',top.map(r=>r.name).join()==='Joueur1,Joueur0'&&top[0].skin==='phenix'&&top[0].cx===1000&&top[1].me,top);
ok('amisSeuls',J(a,'panda_season_top(false)').length===1);sql(a.id,`select panda_add('${sql(null,`select code from panda_players where user_id='${b.id}'`)}')`);ok('amis',J(a,'panda_season_top(false)').length===2);
sql(null,`update panda_season_runs set start_at=now()-interval '4 days' where user_id='${b.id}'`);J(b,run(200)+'1)');ok('honnete',J(a,'panda_season_top(true)')[0].stage===200);
const sp=(u,i)=>J(u,`panda_season_spin('t1','tour-${i}')`),t=Array.from({length:9},(_,i)=>sp(a,i));ok('tours',t.every((x,i)=>x.n===i+1&&x.i>=0&&x.i<8)&&sp(a,9).no==='essais',t);
ok('memeTour',JSON.stringify(sp(a,8))===JSON.stringify(t[8])&&/tour/.test(refus(a,`select panda_season_spin('t1','x')`)));
sql(null,`update panda_season_runs set start_at=start_at-interval '1 day' where user_id='${a.id}'`);ok('lendemain',[10,11,12].every(i=>sp(a,i).n)&&sp(a,13).no==='essais');
sql(null,`update panda_season_runs set start_at=start_at-interval '1 day' where user_id='${a.id}';update panda_season_luck set n=90000 where user_id='${a.id}'`);const w=sp(a,14),w2=sp(a,15);ok('trouve',w.i===8&&w.n===90001&&w2.i<8,[w,w2]);
sql(null,`insert into panda_season_runs(k,user_id,data,stage) values('vieux','${a.id}','{}',58)`);const ps=J(a,'panda_season()').past;ok('relique',ps.length===1&&ps[0].k==='vieux'&&ps[0].stage===58&&!J(b,'panda_season()').past.length,ps);sql(null,`delete from panda_season_runs where k='vieux'`);
const fb=J(b,'panda_season()').finds;ok('annonce',fb.length===1&&fb[0].n==='Joueur0'&&fb[0].e===90001&&!fb[0].me&&J(a,'panda_season()').finds[0].me,fb);
// Le hasard du serveur suit bien la chance annoncée
sql(null,`update panda_season_runs set start_at=now()-interval '900000 days' where user_id='${a.id}'`);sql(null,`update panda_season_luck set found_at=now()-interval '3 days' where user_id='${a.id}'`);
const h=sql(a.id,`with x as materialized (select panda_season_spin('t1','hasard-'||g) r from generate_series(1,20000) g) select string_agg(c::text,',' order by i) from (select (r->>'i')::int i,count(*) c from x group by 1) y`).split(',').map(Number);ok('hasard',h.length===8&&h.every((c,i)=>Math.abs(c/200-[4,26,10,22,16,12,8,2][i])<1.3),h);
sql(null,`update panda_season_luck set found_at=null,found_n=null,n=0,last=null where user_id='${a.id}'`);sql(null,`update panda_season_runs set spins=0 where user_id='${a.id}'`);sp(a,'fin5');
ok('fermé',['panda_seasons','panda_season_runs','panda_season_luck'].every(x=>/permission denied/.test(refus(a,`select * from ${x}`)))&&/permission denied/.test(refus(a,`update panda_season_luck set n=9`)));
sql(null,`insert into panda_marks(user_id,ban_at) values('${b.id}',now()) on conflict(user_id) do update set ban_at=now()`);ok('banni',/banni/.test(refus(b,`select ${run(201)}2)`))&&!J(a,'panda_season_top(true)').some(r=>r.name==='Joueur1'));
sql(null,`update panda_seasons set end_at=now()-interval '2 hours' where k='t1'`);ok('finie',!J(a,'panda_season()').k&&J(a,'panda_season()').past[0].stage===14&&J(a,run(15)+'2)').no==='saison');sql(null,`update panda_seasons set end_at=now()+interval '9 days' where k='t1'`);
// Changement de compte puis effacement
const e=mk(true);const mv=sql(a.id,`select panda_move_out()`);sql(e.id,`select panda_move_in('${mv}')`);ok('deplace',J(e,'panda_season()').l.n===1&&J(e,'panda_season()').run.stage===14);sql(e.id,'select panda_forget()');ok('efface',sql(null,`select (select count(*) from panda_season_runs where user_id='${e.id}')+(select count(*) from panda_season_luck where user_id='${e.id}')`)==='0');
// Le vrai jeu, relié : il entre, envoie, tente, et retrouve sa saison sur un autre téléphone
const g=N.gUser=mk(true),st=JSON.stringify({user:g});lien(g);const {br,HOME,URL0,errs}=F,out='/tmp/saison-serveur';
export {R,ok,J,sql,g};
if(F.phone){
 const base={v:1,max:30,s:30,jade:50,cut:900,tuto:99,taps:99,don:1,bal:2,crateAt:Date.now()+9e6,last:Date.now(),g:{on:0,v:{},n:{}},opt:{snd:false,mus:false,fx:true,eco:false,sansP:true},open:['armes','arene','missions','skins','rang','cuisine','chasse','mine','raid','boost','fete','passe','pagode','amis','renaissance','renfort']};
 const tel=async()=>{const q=await F.phone(base);await F.wire(q);await q.goto(URL0);await q.evaluate(s=>{localStorage.setItem('panda-boum.auth',s);localStorage.setItem('panda-boum.compte','1');localStorage.setItem('panda-boum.saivu','"t1"')},JSON.stringify(sess(g)));await q.goto(URL0);await q.waitForSelector('#boot',{state:'detached',timeout:30000});return q};
 const ferme=async q=>{for(let i=0;i<9;i++){if(!await q.evaluate(()=>document.querySelector('#modal').classList.contains('on')))return;await q.evaluate(()=>{const l=[...document.querySelectorAll('#modal [data-i]')];l[l.length-1].click()});await q.waitForTimeout(200)}};
 const A=await tel();await A.waitForFunction(()=>T.NET.state==='ok',null,{timeout:15000});sql(g.id,`select panda_join('Alan')`);await A.evaluate(()=>T.saisonEtat());await A.waitForFunction(()=>T.SAI.def,null,{timeout:9000});await ferme(A);
 await A.evaluate(()=>T.saisonEntre());await A.waitForFunction(()=>T.SAI.on);await ferme(A);await A.evaluate(()=>{T.S.max=T.S.s=11;T.gagneXp(0);T.S.dn={cut:300,boss:3};T.toursPrend();T.startStage();T.save()});
 await A.evaluate(()=>T.ACT.nid());await A.waitForFunction(()=>T.G.nid,null,{timeout:9000});await A.evaluate(()=>T.hitBoss());await A.waitForFunction(()=>T.ROU.on,null,{timeout:9000});await A.waitForTimeout(300);await A.evaluate(()=>document.querySelector('#rtour').click());await A.waitForSelector('.rgain',{timeout:15000});ok('jeuTourne',sql(null,`select n from panda_season_luck where user_id='${g.id}'`)==='1');
 ok('jeuEnvoi',+sql(null,`select stage from panda_season_runs where user_id='${g.id}'`)===11);ok('normaleEnLigne',+sql(null,`select (data->>'max')::int from panda_saves where user_id='${g.id}'`)===30);
 await A.evaluate(()=>{T.roueFerme();T.S.max=T.S.s=12;T.S.jade=777;T.saisonQuitte()});await A.waitForTimeout(1500);
 const B=await tel();await B.waitForFunction(()=>T.NET.state==='ok'&&T.SAI.run||document.querySelector('#modal.on'),null,{timeout:15000});await ferme(B);await B.evaluate(()=>T.saisonEtat());await B.waitForFunction(()=>T.SAI.run);await B.evaluate(()=>T.saisonEntre());await B.waitForFunction(()=>T.SAI.on);
 ok('autreTelephone',await B.evaluate(()=>T.S.max===12&&T.S.jade===777&&T.SAI.rev>1),await B.evaluate(()=>[T.S.max,T.S.jade,T.SAI.rev]));
 sql(null,`update panda_season_luck set found_at=now(),found_n=9 where user_id='${g.id}'`);await B.evaluate(()=>T.saisonEtat());await B.waitForTimeout(800);ok('doreRetrouve',await B.evaluate(()=>T.SAI.main.dore&&T.SAI.main.dore.n===9));
 await B.evaluate(()=>T.saisonQuitte());await B.waitForTimeout(800);await ferme(B);sql(null,`update panda_seasons set end_at=now()-interval '1 minute' where k='t1'`);const C=await tel();await C.waitForFunction(()=>T.NET.state==='ok'||document.querySelector('#modal.on'),null,{timeout:15000});await ferme(C);await C.waitForFunction(()=>T.S.rel.t1!==undefined,null,{timeout:15000});ok('reliqueAilleurs',await C.evaluate(()=>T.S.rel.t1===0&&T.relBonus()===.1));
 ok('erreurs',!errs.length,errs);
}
console.log(JSON.stringify(R));await br.close();F.srv.close();process.exit(Object.values(R).every(Boolean)?0:1);
