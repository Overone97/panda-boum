// Bulle de message sur l'écran de jeu, avec la vraie base : arrivée, ouverture directe, retour au jeu, disparition, saison, combat, guilde, petits écrans.
// Usage : BASE=<base Postgres d'essai> node tools/bulle.mjs <dossier>   (après build et site)
import {out,URL0,lit,sql,errs,br,phone,ready,wire,game,classement,click} from './faux-net.mjs';
sql(null,'truncate auth.users,panda_guilds cascade;');const R={},ok=(n,v,x)=>{R[n]=!!v;if(!v)console.log('ÉCHEC',n,JSON.stringify(x))};
const A=await phone(game(50,5)),B=await phone(game(50,4));
const pret=async(p,nom)=>{await wire(p);await p.goto(URL0);await ready(p);await p.evaluate(()=>{const S=T.S;S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;document.querySelector('#modal').classList.remove('on')});
  await classement(p);await p.waitForSelector('#nom');await p.fill('#nom',nom);await click(p,'Valider');await p.waitForFunction(()=>T.NET.board&&T.NET.board.length,null,{timeout:15000});await p.evaluate(()=>{document.querySelector('#modal').classList.remove('on');T.UI.ftab=0;T.closeSheet()})};
// « Armes » : un pseudo qui est aussi un mot du jeu
await Promise.all([pret(A,'Alan'),pret(B,'Armes')]);
const id=n=>sql(null,`select user_id from panda_players where name='${n}'`),a=id('Alan'),b=id('Armes'),code=n=>sql(null,`select code from panda_players where name='${n}'`);
sql(null,`insert into panda_friends(a,b) values('${a}','${b}'),('${b}','${a}') on conflict do nothing`);
const dit=(de,a,t)=>sql(de,`select panda_say(${a?lit(code(a)):'null'},${lit(t)})`),vu=p=>p.evaluate(()=>{T.hud(true);const e=document.querySelector('#bulle');return e&&e.offsetWidth?[e.querySelector('b').textContent,e.querySelector('i').textContent]:null}),lis=p=>p.evaluate(async()=>{await T.loadTalks()});
const shot=async(p,n)=>{for(let i=0;i<4;i++){await p.evaluate(()=>document.querySelector('#modal').classList.remove('on'));await p.waitForTimeout(350)}return p.screenshot({path:`${out}/${n}.jpg`,type:'jpeg',quality:88})};
// Une fenêtre du jeu (cadeau, nouveauté) peut s'ouvrir pendant l'essai : on la note et on la ferme avant de toucher la bulle
const touche=async()=>{for(let i=0;i<9;i++){const m=await A.evaluate(()=>{const e=document.querySelector('#modal.on');if(!e)return '';const t=e.innerText.slice(0,80);e.classList.remove('on');return t});if(!m)break;console.log('fenêtre fermée :',m.replace(/\n/g,' | '));await A.waitForTimeout(100)}await A.locator('#bulle').tap()};
await lis(A);ok('rienAuDebut',await vu(A)===null);
// Le tableau d'amis du téléphone est ancien : le nom doit quand même arriver. Lecture automatique, sans aide, en moins de 35 s
ok('envoi',dit(b,'Alan','Tu viens au Titan ?')==='ok');await A.waitForFunction(()=>document.querySelector('#bulle.on'),null,{timeout:36000});ok('nom',(await vu(A))?.[0]==='Armes',await vu(A));await A.waitForTimeout(500);await shot(A,'bulle-normale');
await A.evaluate(()=>{T.setLang('en');T.hud(true)});ok('nomPasTraduit',(await vu(A))?.[0]==='Armes');await A.evaluate(()=>{T.setLang('fr');T.hud(true)});
await A.evaluate(()=>{T.startArena&&T.startArena()});ok('cacheeEnCombat',await vu(A)===null);await A.evaluate(()=>T.startStage());ok('revient',await vu(A));
await touche();await A.waitForFunction(()=>document.querySelectorAll('#msgs .msg').length===1,null,{timeout:5000});await shot(A,'bulle-conversation');ok('conversation',await A.evaluate(()=>document.querySelector('#sheet h2').textContent)==='Armes');
await A.locator('[data-a=chatback]').tap();await A.waitForTimeout(300);ok('retourAuJeu',await A.evaluate(()=>!T.UI.sheet));ok('disparait',await vu(A)===null);await lis(A);ok('resteParti',await vu(A)===null);
// Guilde et ami en même temps : l'ami d'abord, puis la guilde
sql(null,`insert into panda_guilds(code,name) values('BULLE','Les Bambous')`);const g=sql(null,`select id from panda_guilds where name='Les Bambous'`);sql(null,`insert into panda_members(user_id,guild_id,joined_at) values('${a}','${g}',now()-interval '1 day'),('${b}','${g}',now()-interval '1 day')`);
await B.waitForTimeout(3000);dit(b,'Alan','Encore moi');await B.waitForTimeout(3000);ok('ditGuilde',dit(b,null,'Salut la guilde')==='ok');await lis(A);ok('deux',JSON.stringify(await vu(A))==='["Armes","+1"]',await vu(A));
await touche();await A.waitForTimeout(900);await A.locator('[data-a=chatback]').tap();await A.waitForTimeout(300);ok('puisGuilde',(await vu(A))?.[1]===''&&(await vu(A))[0]!=='Armes',await vu(A));await touche();await A.waitForTimeout(900);ok('guildeOuverte',await A.evaluate(()=>/Salut la guilde/.test(document.querySelector('#msgs').innerText)));await A.locator('[data-a=chatback]').tap();await A.waitForTimeout(300);ok('toutLu',await vu(A)===null);
// Depuis la liste des amis, « Retour » ramène toujours à la liste
await A.evaluate(()=>{T.UI.ftab=0;T.openSheet('rang')});await A.waitForTimeout(700);await A.locator('[data-a=chat]').first().tap();await A.waitForTimeout(600);await A.locator('[data-a=chatback]').tap();ok('retourListe',await A.evaluate(()=>T.UI.sheet==='rang'));await A.evaluate(()=>T.closeSheet());
// Saison
await A.evaluate(()=>T.saisonEntre());await A.waitForFunction(()=>T.SAI.on,null,{timeout:20000});await A.evaluate(()=>{document.querySelector('#modal').classList.remove('on');T.closeSheet()});dit(b,'Alan','Bravo pour la saison');await lis(A);ok('saison',(await vu(A))?.[0]==='Armes',await vu(A));await A.waitForTimeout(3500);await shot(A,'bulle-saison');
await touche();await A.waitForTimeout(900);ok('saisonConversation',await A.evaluate(()=>/Bravo pour la saison/.test(document.querySelector('#msgs').innerText)));await A.locator('[data-a=chatback]').tap();await A.waitForTimeout(300);ok('saisonDisparait',await vu(A)===null&&await A.evaluate(()=>T.SAI.on&&!T.UI.sheet));
ok('erreurs',!errs.length,errs);console.log(JSON.stringify(R));await br.close();process.exit(Object.values(R).every(Boolean)?0:1);
