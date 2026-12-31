// Profils, demandes d'ami, duel amical, classement général et joueurs fictifs, avec les vraies migrations sur Postgres.
// Usage : node tools/site.mjs && node tools/communaute.mjs [dossier]. Remet la communauté à zéro : FICHIER=/chemin/018.sql
import {readFileSync} from 'node:fs';import {out,HOME,sql,mk,lit,errs,br,phone,ready,wire,click,game,srv} from './faux-net.mjs';
const R={};sql(null,'truncate auth.users,panda_guilds cascade;');for(const f of (process.env.FICHIER||'/tmp/018.sql,/tmp/019.sql').split(','))sql(null,readFileSync(f,'utf8'));
const pic=(p,n)=>p.screenshot({path:`${out}/${n}.jpg`,type:'jpeg'}),tab=(p,t,l=0)=>p.evaluate(([t,l])=>{T.UI.by=0;T.UI.ftab=t;T.UI.lad=l;T.closeSheet();T.openSheet('rang');T.loadLadder()},[t,l]),toast=p=>p.locator('#toast').innerText();
const shut=p=>p.evaluate(()=>document.querySelector('#modal').classList.remove('on'));
const save={...game(48,22,['classique','dj','ninja']),inv:{riz_3:1,patate_3:1,dragon_2:1},eq:['riz_3','patate_3','dragon_2'],wear:['dj','ninja','classique'],star:[2,1,0,0]};
const join=async(n)=>{const p=await phone(save);await wire(p);await p.goto(HOME+'?test=1');await ready(p);await tab(p,0);await p.waitForSelector('#nom');await p.fill('#nom','Sal0pe');await click(p,'Valider');await p.waitForTimeout(700);const x=await toast(p);await p.waitForTimeout(200);await shut(p);await p.waitForSelector('#nom');await p.fill('#nom',n);await click(p,'Valider');await p.waitForFunction(()=>T.NET.board&&T.NET.board.length);return [p,x]};
const [[A,nom],[B]]=await Promise.all([join('Alan'),join('Zoé')]);R.nomRefuse=nom;
// Classement général : 100 fictifs, je suis seul à me voir tant que je ne participe pas
await tab(A,1,1);await A.waitForFunction(()=>T.LAD.d);await A.waitForTimeout(500);await pic(A,'general');
R.general=await A.evaluate(()=>[T.LAD.d.total,T.LAD.d.l.length,T.LAD.d.l.filter(r=>r.bot).length,T.LAD.d.l.find(r=>r.me).rk,document.querySelectorAll('#sheet .row.rk .bot').length]);
await tab(B,1,1);await B.waitForFunction(()=>T.LAD.d);R.cache=await B.evaluate(()=>T.LAD.d.l.some(r=>r.name==='Alan'));
await A.locator('[data-a=ladpub]').click();await A.waitForTimeout(700);await B.evaluate(()=>T.loadLadder());await B.waitForTimeout(700);R.visible=await B.evaluate(()=>T.LAD.d.l.some(r=>r.name==='Alan'));R.sansCode=await B.evaluate(()=>JSON.stringify(T.LAD.d).includes(T.NET.board[0].code));
// Le temps passe : le classement bouge sous les yeux du joueur
sql(null,"update panda_bots set until=now()+interval '1 hour',act=.9;update panda_ticks set at=now()-interval '25 minutes'");await A.evaluate(()=>T.loadLadder());await A.waitForTimeout(800);R.bouge=await A.evaluate(()=>[Object.keys(T.LAD.up).length,T.LAD.news.length]);await pic(A,'general-bouge');
// La coupe de l'écran de jeu : ma place par étape, puis les deux classements
R.coupe=await A.evaluate(async()=>{const S=T.S;for(const n of T.NEWS)if(!S.open.includes(n[0]))S.open.push(n[0]);T.closeSheet();T.UI.by=0;await T.loadLadder(0);T.hud(true);return document.querySelector('#b-coupe .o').textContent});await pic(A,'coupe-jeu');
await A.locator('#b-coupe').click();await A.waitForTimeout(900);await pic(A,'etapes');R.etapes=await A.evaluate(()=>{const l=T.LAD.d.l;return [T.UI.ftab,T.UI.lad,l.every((r,i)=>!i||r.stage<=l[i-1].stage),l.find(r=>r.me).rk]});
await A.locator('[data-a=lad][data-v="0"]').click();await A.waitForTimeout(300);await pic(A,'etapes-amis');
await tab(A,1,2);await A.waitForTimeout(600);await pic(A,'ladder-guildes');
// Profil d'un joueur fictif, ami tout de suite, duel amical
await tab(A,1,1);await A.waitForTimeout(500);const pid=await A.evaluate(()=>T.LAD.d.l.find(r=>r.bot&&r.stage>40&&r.stage<70||r.bot).pid);// Entre vrais joueurs : demande, puis accord
const pa=sql(null,"select pid from panda_players where name='Alan'"),uz=sql(null,"select user_id from panda_players where name='Zoé'"),ua=sql(null,"select user_id from panda_players where name='Alan'"),pz=sql(null,"select pid from panda_players where name='Zoé'");
await B.evaluate(x=>T.openProfile(x),pa);await B.waitForSelector('#sheet [data-a=joami]');await B.waitForTimeout(200);await pic(B,'profil-vrai');await B.locator('[data-a=joami]').click();await B.waitForTimeout(600);R.demande=[await toast(B),await B.evaluate(()=>T.NET.board.length)];
R.pasEncore=sql(uz,`select panda_say((select code from (select null::text code) x),'x')`);
await A.evaluate(()=>T.loadTalks());await tab(A,0);await A.waitForTimeout(400);await pic(A,'demande');R.pastille=await A.evaluate(()=>T.unreadAny());await A.locator('[data-a=askyes]').click();await A.waitForTimeout(700);R.accepte=sql(null,`select count(*) from panda_friends where a='${ua}' and b='${uz}'`);await pic(A,'amis');
// Guilde fictive : je la rejoins, la guerre avance toute seule
await tab(A,2);await A.waitForSelector('[data-a=gjoin]');await pic(A,'liste-guildes');R.guildesFictives=await A.locator('#sheet .row.gl .bot').count();await A.locator('[data-a=gjoin]').first().click();await A.waitForFunction(()=>T.GU()&&T.GU().guild);await A.waitForTimeout(600);await pic(A,'guilde');
// La cité : la mienne, vivante, puis celle d'une autre guilde, où un vrai joueur qui ne participe pas reste sans nom
await A.waitForSelector('#sheet .citec .cp',{state:'attached'});await A.locator('#sheet .citec').scrollIntoViewIfNeeded();await A.waitForTimeout(900);await pic(A,'cite-carte');await A.locator('#sheet .citec .btn').click();await A.waitForSelector('#sheet .cite:not(.vue) .cp',{state:'attached'});await A.waitForTimeout(900);await pic(A,'cite');
R.cite=await A.evaluate(()=>{const c=T.CIT.moi;return [c.mine,c.force,T.citeTier(c.force),c.members.length,document.querySelectorAll('#sheet .cp',{state:'attached'}).length,c.members.filter(m=>m.me).length,c.members.every(m=>m.name)]});
await A.locator('[data-a=citeret]').click();await tab(A,1,2);await A.waitForTimeout(700);await A.locator('#sheet .row.gl.rk:not(.done)').first().click();await A.waitForSelector('#sheet .cite .cp',{state:'attached'});await A.waitForTimeout(600);await pic(A,'cite-visite');R.citeVisite=await A.evaluate(()=>{const c=T.CIT[T.UI.cite];return [c.mine,c.members.length,c.members.every(m=>m.bot&&m.name)]});
R.citeVuParZoe=await B.evaluate(async id=>{const {data,error}=await T.NET.sb.rpc('panda_city',{p_id:id});return error?String(error.message):data.members.filter(m=>!m.bot).map(m=>[m.name,m.pid===undefined||m.pid===null])},await A.evaluate(()=>T.CIT.moi.id));await tab(A,2);await A.waitForTimeout(600);
await A.locator('#sheet [data-a=prof]').first().scrollIntoViewIfNeeded();await pic(A,'guilde-membres');{const l=A.locator('#sheet .row.rk:not(.done) [data-a=prof]').first();await l.click()}await A.waitForSelector('#pname');R.membre=(await A.locator('#pname').innerText());await pic(A,'profil-membre');await A.evaluate(()=>T.closeSheet());
// Refus du serveur
const t=(k,q,u=ua)=>{try{R[k]=sql(u,q)}catch(e){R[k]='refus'}},bot=sql(null,"select code from panda_players where bot order by code limit 1"),bp=sql(null,"select pid from panda_players where bot and pid<>'"+pid+"' limit 1");
t('codeFictif',`select panda_add('${bot}')`);t('lesTables','select count(*) from panda_bots');t('leTemps','select panda_tick_do()');t('retirer','select panda_bots_remove()');t('soi',`select panda_spar('${pa}',null)->>'no'`);t('inconnu',`select panda_profile('pxxx') is null`);t('ecrireFictif',`select panda_say((select code from jsonb_to_recordset(panda_board()) x(code text,bot boolean) where bot limit 1),'salut')`);
R.dixFictifs=[];for(const p of sql(null,`select string_agg(pid,',') from (select pid from panda_players where bot and pid<>'${pid}' limit 11) x`).split(','))R.dixFictifs.push(sql(ua,`select panda_ask('${p}')`));R.dixFictifs=R.dixFictifs.join(' ');
sql(ua,`select panda_block('${pz}')`);t('bloque',`select panda_profile('${pa}') is null`,uz);t('bloqueDuel',`select panda_spar('${pa}',null)->>'no'`,uz);t('bloqueAmi',`select panda_ask('${pa}')`,uz);sql(ua,`select panda_unblock('${pz}')`);
sql(null,`insert into panda_flags(author,user_id,txt) select '${uz}',user_id,'[nom] Zoé' from panda_players where bot limit 3`);t('nomCache',`select panda_profile('${pz}')->>'name'`);t('parole',`select panda_muted('${uz}')`,null);
sql(null,'select panda_bots_remove()');R.apresRetrait=sql(null,"select (select count(*) from panda_players)||' joueurs, '||(select count(*) from panda_guilds)||' guilde, chef '||(select bool_or(chief) from panda_members)");
R.manquants=await A.evaluate(async()=>{T.setLang('en');for(const [f,l,y] of [[0,0],[1,0,0],[1,1,0],[1,2],[2,0]]){T.UI.by=y;T.UI.ftab=f;T.UI.lad=l;T.closeSheet();T.openSheet('rang')}return [...T.MISS]});
console.log(JSON.stringify(R,null,1),'erreurs :',errs);await br.close();srv.close();
