// Profil des autres joueurs avec les vraies migrations sur Postgres : ajout en ami, limites, blocage, fictifs, saison visible ou non.
// Usage : node tools/site.mjs && BASE=panda node tools/profil-serveur.mjs [dossier]
import {out,HOME,sql,errs,br,phone,ready,wire,game,srv} from './faux-net.mjs';
const R={},ok=(n,v,x)=>{R[n]=!!v;if(!v)console.log('ÉCHEC',n,JSON.stringify(x??''))},pic=(p,n)=>p.screenshot({path:`${out}/${n}.png`}),toast=p=>p.locator('#toast').innerText();
sql(null,"delete from auth.users u where not exists(select 1 from panda_bots b where b.user_id=u.id);update panda_seasons set start_at=now()-interval '3 days',end_at=now()+interval '20 days'");
const save={...game(70,22,['classique','dj','ninja']),inv:{riz_3:1,patate_3:1,dragon_2:1},eq:['riz_3','patate_3','dragon_2'],wear:['dj','ninja','classique'],star:[2,1,0,0],cx:3000,cxg:20,tenue:'phenix',ten:['phenix']};
const join=async n=>{const p=await phone(save);await wire(p);await p.goto(HOME+'?test=1');await ready(p);await p.evaluate(()=>{for(const s of T.STEPS)T.S.tu[s[0]]=1;T.openSheet('rang')});await p.waitForSelector('#nom');await p.fill('#nom',n);await p.locator('#modal button:has-text("Valider")').click();await p.waitForFunction(()=>T.NET.board&&T.NET.board.length);await p.waitForTimeout(400);return p};
const ferme=async p=>{for(let i=0;i<8;i++){if(!await p.evaluate(()=>document.querySelector('#modal').classList.contains('on')))return;await p.waitForTimeout(120);await p.evaluate(()=>{const l=[...document.querySelectorAll('#modal [data-i]')];l[l.length-1].click()})}};
const [A,B]=await Promise.all([join('Alan'),join('Zoé')]),id=n=>sql(null,`select pid from panda_players where name='${n}'`),u=n=>sql(null,`select user_id from panda_players where name='${n}'`),pa=id('Alan'),pz=id('Zoé'),ua=u('Alan'),uz=u('Zoé');
const k=sql(null,'select k from panda_seasons order by start_at desc limit 1');
sql(null,`insert into panda_season_runs(k,user_id,data,stage) values('${k}','${uz}','{"v":1,"cl":"01201","cr":[]}',27)`);
const lit=(q,n)=>JSON.parse(sql(q,`select panda_profile('${n}')`)||'null');
const voir=async(p,x)=>{await ferme(p);await p.evaluate(x=>T.openProfile(x),x);await p.waitForSelector('#pname');await p.waitForTimeout(450)};
// Inconnu qui ne se montre pas : sa saison reste cachée
ok('saisonCachee',lit(ua,pz).sai===null&&lit(ua,pz).code===null,lit(ua,pz));
await voir(A,pz);await pic(A,'inconnu');ok('equipe',await A.locator('#sheet .pban .card').count()===3);
await A.locator('[data-a=joami]').click();await A.waitForSelector('[data-a=jono]');ok('demande',/envoyée/.test(await toast(A)));
await voir(B,pa);ok('accepter',/Accepter/.test(await B.locator('[data-a=joami]').innerText()));await B.locator('[data-a=joami]').click();await B.waitForSelector('.pami');
ok('amis',sql(null,`select count(*) from panda_friends where a='${ua}' and b='${uz}'`)==='1');
await A.evaluate(()=>T.saisonEtat());await voir(A,pz);await pic(A,'ami');const d=lit(ua,pz);ok('saisonAmi',d.sai&&d.sai.stage===27&&d.sai.cl==='01201'&&d.cx===3000&&d.ten==='phenix',d);
ok('carteSaison',await A.locator('.psai b').innerText()==='6-3');if(await A.locator('[data-a=joarb]').count()){await A.locator('[data-a=joarb]').click();await A.waitForTimeout(400);await pic(A,'arbre');await A.locator('[data-a=jorev]').click();ok('retourArbre',await A.locator('#pname').count()===1)}else ok('arbre',false);
// Soi-même
await A.evaluate(x=>T.openProfile(x),pa);ok('soi',await A.evaluate(()=>T.UI.sheet==='profil'));await A.waitForTimeout(400);await pic(A,'moi');
// Fictif : accepte tout de suite, dix au plus
const bots=sql(null,"select string_agg(pid,',') from (select pid from panda_players where bot order by pid limit 11) x").split(',');
await voir(A,bots[0]);await pic(A,'fictif');ok('fictifMarque',await A.locator('#sheet .bot').count()===1);await A.locator('[data-a=joami]').click();await A.waitForSelector('.pami');
for(const x of bots.slice(1,10))sql(ua,`select panda_ask('${x}')`);await voir(A,bots[10]);await A.locator('[data-a=joami]').click();await A.waitForTimeout(600);ok('dixFictifs',/10 amis fictifs/.test(await toast(A))&&await A.locator('.pami').count()===0,await toast(A));
// Cinquante amis au plus
sql(null,`delete from panda_friends where a='${ua}' or b='${ua}';insert into panda_friends(a,b) select '${ua}',user_id from panda_players where bot limit 50`);await voir(A,pz);await A.locator('[data-a=joami]').click();await A.waitForTimeout(600);ok('cinquante',/50 amis/.test(await toast(A)),await toast(A));
// Bloqué : ni profil ni demande
sql(null,`delete from panda_friends where a='${ua}'`);sql(uz,`select panda_block('${pa}')`);await ferme(A);await A.evaluate(()=>T.closeSheet());await A.evaluate(x=>T.openProfile(x),pz);await A.waitForTimeout(500);ok('bloque',/plus là/.test(await toast(A))&&await A.locator('#sheet.on').count()===0&&sql(ua,`select panda_ask('${pz}')`)==='inconnu');
let anon='';try{sql(null,`set role anon;select panda_profile('${pz}')`)}catch(e){anon=String(e.stderr)}ok('anonyme',/permission denied/.test(anon));
await B.evaluate(()=>{T.setLang('en');T.MISS.clear()});await voir(B,bots[0]);await voir(B,pa);const m=await B.evaluate(()=>[...T.MISS]);ok('anglais',!m.length,m);ok('erreurs',!errs.length,errs);
console.log(JSON.stringify(R));await br.close();srv.close();process.exit(Object.values(R).every(Boolean)?0:1);
