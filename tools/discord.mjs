// Connexion Discord : bouton caché tant que le serveur ne l'accepte pas, aucune partie perdue. Avant : node tools/site.mjs et la base « panda » (voir compte.mjs)
import {HOME,N,sql,mk,errs,br,phone,ready,wire,click,game,out,srv} from './faux-net.mjs';
sql(null,"delete from auth.identities where user_id::text like '00000000-0000-4000-8000-%';delete from auth.users where id::text like '00000000-0000-4000-8000-%'");
const R={},ok=(n,v)=>{R[n]=v;if(!v)errs.push('raté : '+n)},go=async p=>{await p.goto(HOME+'?test=1');await ready(p);await p.evaluate(()=>{T.closeSheet();T.openSheet('reglages')});await p.waitForTimeout(500)},voit=(p,a)=>p.locator(`#sheet [data-a=${a}]`).count(),me=p=>p.evaluate(()=>({id:T.NET.user&&T.NET.user.id,v:T.NET.user&&T.NET.user.identities.map(i=>i.provider).join(),max:T.S.max,etat:T.NET.state}));
const ouvre=async g=>{const p=await phone(g);await wire(p);await go(p);return p},tap=async(p,a)=>{await p.locator(`#sheet [data-a=${a}]`).click();await p.waitForTimeout(3500);await go(p)};
// 1. Éteint sur le serveur : personne ne voit Discord. Allumé : le bouton arrive tout seul
const A=await ouvre(game(12,3));ok('cache',await voit(A,'discord')===0&&await voit(A,'google')===1);N.discord=true;await go(A);ok('apparait',await voit(A,'discord')===1);
await A.locator('#sheet [data-a=discord]').scrollIntoViewIfNeeded();await A.screenshot({path:out+'/discord.jpg',type:'jpeg'});
// 2. Sans compte : Discord crée le compte et emporte la partie de l'appareil
await tap(A,'discord');let a=await me(A);ok('sansCompte',a.v==='discord'&&a.max===12&&a.etat==='ok'&&sql(null,`select data->>'max' from panda_saves where user_id='${a.id}'`)==='12');const dUser=N.gUser;
// 3. Invité : son compte devient Discord, même identifiant, même partie
const inv=async g=>{const p=await ouvre(g);await p.evaluate(()=>T.connect(true));await p.waitForFunction(()=>T.NET.state==='ok');await go(p);return p};
N.gUser=null;const B=await inv(game(9,2)),b0=await me(B);await tap(B,'discord');const b1=await me(B);ok('invite',b0.id===b1.id&&b1.v==='discord'&&b1.max===9);
// 4. Compte Google : Discord s'ajoute au même compte, rien ne bouge
N.gUser=mk(true);N.gUser.email='joueur@exemple.test';const g0=N.gUser.id,C=await ouvre(game(20,5));await tap(C,'google');ok('google',(await me(C)).id===g0);await tap(C,'discord');const c=await me(C);ok('ajout',c.id===g0&&c.v==='google,discord'&&c.max===20&&await voit(C,'discord')===0);
await C.locator('#mail').scrollIntoViewIfNeeded();await C.screenshot({path:out+'/discord2.jpg',type:'jpeg'});
// 5. Compte Google, mais ce Discord a déjà sa partie : rien ne bouge, le jeu l'explique
await A.close();await B.close();N.gUser=mk(true);const D=await ouvre(game(30,6));await tap(D,'google');const d0=await me(D);N.known=true;N.gUser=dUser;await D.locator('#sheet [data-a=discord]').click();await D.waitForSelector('#modal.on h2',{timeout:9000});await D.waitForTimeout(600);
R.texte=await D.locator('#modal h2').innerText();await D.screenshot({path:out+'/discord3.jpg',type:'jpeg'});await go(D);const d1=await me(D);ok('dejaPris',d1.id===d0.id&&d1.max===30&&/Discord/.test(R.texte)&&sql(null,`select data->>'max' from panda_saves where user_id='${dUser.id}'`)==='12');
// 6. Invité, ce Discord a déjà une partie : le jeu demande laquelle garder, l'autre reste en copie
await D.close();const E=await inv(game(5,1));N.gUser=dUser;await E.locator('#sheet [data-a=discord]').click();await E.waitForSelector('#modal.on h2',{timeout:12000});await E.waitForTimeout(600);R.choix=await E.locator('#modal h2').innerText();await click(E,'Celle du compte');await E.waitForTimeout(1200);await go(E);const e=await E.evaluate(()=>[T.NET.user.id,JSON.parse(localStorage.getItem('panda-boum.save')).max,T.box.get('copie').d.max]);ok('choisi',e[0]===dUser.id&&e[1]===12&&e[2]===5);
// 7. Le panneau concepteur ne regarde que Google : la même adresse chez Discord n'ouvre rien
const h=`encode(sha256(convert_to('chef@exemple.test','UTF8')),'hex')`,x=mk(true,'discord').id;sql(null,`insert into panda_admins(h) values(${h}) on conflict do nothing;insert into auth.identities values('9','${x}','discord','{"email":"chef@exemple.test","email_verified":true}')`);ok('concepteurRefuse',sql(null,`select panda_is_admin('${x}')`)==='f');
sql(null,`insert into auth.identities values('9','${x}','google','{"email":"chef@exemple.test","email_verified":true}')`);ok('concepteurGoogle',sql(null,`select panda_is_admin('${x}')`)==='t');sql(null,`delete from panda_admins where h=${h};delete from auth.identities where user_id='${x}'`);
R.manquants=await C.evaluate(()=>{T.setLang('en');T.closeSheet();T.openSheet('reglages');T.ACT.switch();return [...T.MISS]});if(R.manquants.length)errs.push('textes');
console.log(JSON.stringify(R),'erreurs :',errs);await br.close();srv.close();if(errs.length)process.exitCode=1;
