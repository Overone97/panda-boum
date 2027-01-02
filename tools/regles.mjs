// Règles du jeu en ligne, « Supprimer mon compte » (migration 022) et version des magasins. Usage : node tools/build.mjs && node tools/site.mjs && node tools/regles.mjs [captures]
import {N,out,HOME,sql,mk,errs,br,phone,ready,wire,game,srv} from './faux-net.mjs';import {execFileSync} from 'node:child_process';import {readFileSync} from 'node:fs';
sql(null,`truncate auth.identities,auth.users,panda_guilds cascade;drop table if exists public.autre_jeu;create table public.autre_jeu(id uuid)`);
const R={},existe=u=>sql(null,`select (select count(*) from auth.users where id='${u.id}')||'/'||(select count(*) from panda_players where user_id='${u.id}')||'/'||(select count(*) from panda_saves where user_id='${u.id}')`),fin=u=>sql(u.id,'select panda_account_end()');
// Serveur
const fiche=(u,n)=>sql(u.id,`select panda_join('${n}')`);
const a=mk(true),b=mk(true),c=mk(true),d=mk(true);[[a,'Ana'],[b,'Bob'],[c,'Cyr'],[d,'Dan']].forEach(x=>fiche(...x));
sql(null,`insert into autre_jeu values('${b.id}');insert into panda_marks(user_id,ban_at,ban_why) values('${c.id}',now(),'triche')`);
R.seul=[fin(a),existe(a)];R.autreJeu=[fin(b),existe(b),sql(null,'select count(*) from autre_jeu')];R.banni=[fin(c),existe(c),sql(null,`select ban_why from panda_marks where user_id='${c.id}'`)];R.voisin=existe(d);
try{sql(null,'set role anon;select panda_account_end()');R.anonyme='PASSE'}catch(e){R.anonyme='refusé'}
// Jeu : règles demandées une seule fois, avant le nom
N.regles=false;const L=await phone(game(12,3));await wire(L);await L.goto(HOME+'?test=1');await ready(L);
const h2=()=>L.locator('#modal h2').innerText(),btn=t=>L.locator('#modal .btn',{hasText:t}).click();
await L.evaluate(()=>{document.querySelector('#modal').classList.remove('on');T.ACT.join()});await L.waitForTimeout(300);R.regles=[await h2(),await L.locator('#modal .regl').count()===1];await L.screenshot({path:out+'/regles.jpg',type:'jpeg'});
await btn('Plus tard');R.refus=await L.evaluate(()=>document.querySelector('#modal').classList.contains('on'));
await L.evaluate(()=>T.ACT.join());await L.fill('#nom','Lou');await btn('Valider');await L.waitForTimeout(1500);
await L.evaluate(()=>{document.querySelector('#modal').classList.remove('on');T.ACT.join()});R.uneFois=[await h2(),await L.locator('#modal .regl').count()===0];await btn('Fermer');await L.evaluate(()=>T.openSheet('reglages'));await L.locator('#sheet [data-a=join]').scrollIntoViewIfNeeded();await L.screenshot({path:out+'/pseudo-reglages.jpg',type:'jpeg'});await L.locator('#sheet [data-a=join]').click();await L.fill('#nom','Loulou');await btn('Valider');await L.waitForTimeout(1200);R.change=[await L.locator('#toast').innerText(),(await L.locator('#sheet').innerText()).includes('Loulou'),await L.evaluate(()=>T.UI.sheet)];await L.evaluate(()=>T.ACT.join());
await L.evaluate(()=>{document.querySelector('#modal').classList.remove('on');T.openSheet('reglages')});await L.waitForTimeout(400);await L.locator('[data-a=forget]').scrollIntoViewIfNeeded();await L.screenshot({path:out+'/reglages.jpg',type:'jpeg'});
await L.locator('[data-a=forget]').click();await L.waitForTimeout(300);await L.screenshot({path:out+'/suppr.jpg',type:'jpeg'});await btn('Supprimer');await L.waitForTimeout(1200);R.toast=await L.locator('#toast').innerText();R.lou=sql(null,`select count(*) from panda_players where name like 'Lou%'`);
R.mode=await L.locator('[data-a=dieu]').count();
R.manque=await L.evaluate(()=>{T.setLang('en');T.box.set('regles',null);T.openSheet('reglages');T.ACT.join();document.querySelector('#modal').classList.remove('on');T.ACT.forget();document.querySelector('#modal').classList.remove('on');return [...T.MISS]});
// Liens des pages
for(const p of ['regles.html','suppression.html','confidentialite.html','contact.html'])R[p]=(await L.request.get(HOME+p)).status();
await L.setViewportSize({width:390,height:844});await L.goto(HOME+'suppression.html');await L.screenshot({path:out+'/page.jpg',type:'jpeg'});
// Version des magasins : ni mode test, ni « bientôt »
execFileSync('node',['tools/site.mjs'],{env:{...process.env,SORTIE:'1',OUT:'/tmp/sortie'}});
const M=await phone(game(12,3));await M.route(HOME+'?test=1',r=>r.fulfill({contentType:'text/html',body:readFileSync('/tmp/sortie/index.html','utf8')}));await M.goto(HOME+'?test=1');await ready(M);
R.magasin=await M.evaluate(()=>{const o=[];for(const k of ['reglages','renaissance','passe']){T.closeSheet();T.openSheet(k);o.push(/bientôt|Premium/i.test(document.querySelector('#sheet').textContent))}return [window.SORTIE,!!document.querySelector('[data-a=dieu]'),...o]});await M.waitForTimeout(400);await M.screenshot({path:out+'/passe-magasin.jpg',type:'jpeg'});
sql(null,'drop table public.autre_jeu');console.log(JSON.stringify(R,null,1),errs);await br.close();srv.close();
