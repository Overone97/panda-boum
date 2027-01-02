// Ajouter un ami par son pseudo ou son code, entre deux téléphones, avec les vraies migrations sur Postgres (039 comprise).
// Usage : node tools/build.mjs && node tools/site.mjs && BASE=panda node tools/ajout.mjs [dossier]
import {out,HOME,sql,errs,br,phone,ready,wire,game,srv} from './faux-net.mjs';
const R={},ok=(n,v,x)=>{R[n]=!!v;if(!v)console.log('ÉCHEC',n,JSON.stringify(x??''))},pic=(p,n)=>p.screenshot({path:`${out}/${n}.png`}),toast=p=>p.locator('#toast').innerText();
sql(null,"delete from auth.users u where not exists(select 1 from panda_bots b where b.user_id=u.id)");
const save={...game(70,22,['classique','dj','ninja']),inv:{riz_3:1,patate_3:1,dragon_2:1},eq:['riz_3','patate_3','dragon_2'],wear:['dj','ninja','classique'],star:[2,1,0,0]};
const join=async n=>{const p=await phone(save);await wire(p);await p.goto(HOME+'?test=1');await ready(p);await p.evaluate(()=>{for(const s of T.STEPS)T.S.tu[s[0]]=1;T.openSheet('rang')});await p.waitForSelector('#nom');await p.fill('#nom',n);await p.locator('#modal button:has-text("Valider")').click();await p.waitForFunction(()=>T.NET.board&&T.NET.board.length);await p.waitForTimeout(400);await p.evaluate(()=>{document.querySelector('#modal').classList.remove('on');T.UI.ftab=0;T.openSheet('rang')});return p};
const A=await join('Alan'),B=await join('Zoé du Nord'),C=await join('Zoé du Sud'),u=n=>sql(null,`select user_id from panda_players where name='${n}'`),ua=u('Alan'),uz=u('Zoé du Nord'),us=u('Zoé du Sud');
const trouve=(q,w=ua)=>JSON.parse(sql(w,`select panda_find('${q}')`)),noms=(q,w)=>trouve(q,w).map(p=>p.name).join();
// Serveur
ok('entier',noms('zoe  DU nord')==='Zoé du Nord',trouve('zoe du nord'));ok('debutCache',noms('zoé')==='',noms('zoé'));
sql(null,`update panda_players set pub=true where user_id='${us}'`);ok('debutPublic',noms('zoé')==='Zoé du Sud',noms('zoé'));
ok('sansCode',!JSON.stringify(trouve('zoe du nord')).includes(sql(null,`select code from panda_players where user_id='${uz}'`)));ok('vide',noms('')===''&&noms('%%%')===''&&noms('z')==='');
ok('pasDeFictif',noms(sql(null,'select name from panda_players where bot limit 1').replace(/'/g,"''"))==='');ok('inconnuSansFiche',sql('00000000-0000-4000-8000-999999999999',"select panda_find('Alan')")==='[]');
sql(uz,`select panda_block((select pid from jsonb_to_recordset(panda_find('Alan')) x(pid text)))`);ok('bloque',noms('zoe du nord')==='');sql(uz,`select panda_unblock('${sql(null,`select pid from panda_players where user_id='${ua}'`)}')`);
// Écran : pseudo, demande, accord
await A.locator('[data-a=addcode]').first().click();await A.waitForTimeout(400);await pic(A,'1-vide');
await A.fill('#ajq','personne');await A.locator('[data-a=ajgo]').click();await A.waitForTimeout(600);ok('aucun',/Aucun joueur/.test(await A.locator('#sheet').innerText()));ok('texteGarde',await A.inputValue('#ajq')==='personne');
await A.fill('#ajq','zoé du nord');await A.press('#ajq','Enter');await A.waitForSelector('[data-a=ajdem]');await A.waitForTimeout(300);await pic(A,'2-trouve');
await A.locator('[data-a=ajdem]').click();await A.waitForSelector('#sheet [data-a=jono]');ok('demande',/Demande envoyée/.test(await toast(A)));await pic(A,'3-demande');
await B.evaluate(async()=>{await T.loadTalks();T.openSheet('rang')});await B.waitForSelector('[data-a=askyes]');await B.waitForTimeout(300);await pic(B,'4-recu');await B.locator('[data-a=askyes]').click();await B.waitForTimeout(700);
ok('amis',sql(null,`select count(*) from panda_friends where a='${ua}' and b='${uz}'`)==='1');
// Code : ami tout de suite, puis retour à la liste
await A.fill('#ajq',sql(null,`select code from panda_players where user_id='${us}'`).toLowerCase());await A.locator('[data-a=ajgo]').click();await A.waitForFunction(()=>T.UI.sheet==='rang');await A.waitForTimeout(300);
ok('code',/Ami ajouté/.test(await toast(A))&&sql(null,`select count(*) from panda_friends where a='${ua}' and b='${us}'`)==='1',await toast(A));await pic(A,'5-amis');
// Un pseudo de 6 lettres n'est pas pris pour un code faux ; profil puis retour
const D=await join('Mochis');await A.locator('[data-a=addcode]').first().click();await A.fill('#ajq','mochis');await A.locator('[data-a=ajgo]').click();await A.waitForSelector('[data-a=ajdem]');ok('sixLettres',true);
await A.locator('#sheet .ld [data-a=prof]').click();await A.waitForSelector('#pname');await A.locator('[data-a=jofin]').click();await A.waitForTimeout(300);ok('retourProfil',await A.evaluate(()=>T.UI.sheet)==='ajout'&&await A.locator('[data-a=ajdem]').count()===1);
// Depuis la fiche du concepteur
await A.evaluate(id=>{T.NET.adm=true;T.ADM.p={id,name:'Mochis',live:true,since:1,stage:3,rebirths:0,best:0,skins:1,jade:0,seal:0,amber:0,todo:0,flags:[],log:[]};T.UI.view='p';T.UI.sheet='admin';T.drawSheet()},u('Mochis')).catch(e=>ok('fiche',false,e.message));
await A.waitForTimeout(300);await pic(A,'6-fiche');await A.locator('[data-a=admami]').click();await A.waitForSelector('[data-a=ajdem]');ok('fiche',true);await A.locator('[data-a=ajfin]').click();ok('retourFiche',await A.locator('[data-a=admami]').count()===1);
R.manquants=await A.evaluate(()=>{T.setLang('en');T.closeSheet();T.openSheet('rang');document.querySelector('[data-a=addcode]').click();return [...T.MISS]});await A.waitForTimeout(300);await pic(A,'7-anglais');
console.log(JSON.stringify(R),'erreurs :',errs);await br.close();srv.close();
