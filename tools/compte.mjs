// Essaie la sauvegarde en ligne et le classement avec la vraie migration SQL sur un Postgres local.
// Seule la connexion (invité, Google) est simulée. Avant : base « panda » créée avec les migrations 013 et suivantes.
// Usage : node tools/site.mjs && node tools/compte.mjs [dossier de captures]
import {createRequire} from 'node:module';import {createServer} from 'node:http';import {readFileSync,existsSync,mkdirSync} from 'node:fs';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {join,extname} from 'node:path';
const {chromium}=createRequire('/')('playwright'),docs=fileURLToPath(new URL('../docs/',import.meta.url)),out=process.argv[2]||'/tmp/compte';mkdirSync(out,{recursive:true});
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=createServer((q,r)=>{const f=join(docs,new URL(q.url,'http://x').pathname.replace(/\/$/,'/index.html').slice(1));if(!f.startsWith(docs)||!existsSync(f)){r.writeHead(404).end();return}r.writeHead(200,{'content-type':TY[extname(f)]||'text/plain'}).end(readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));const HOME=`http://localhost:${srv.address().port}/`,SB='https://faux.supabase.co',URL0=HOME+'?test=1&api='+SB;
const lit=v=>Array.isArray(v)?`'{${v}}'`:v===null||v===undefined?'null':`'${(typeof v==='object'?JSON.stringify(v):String(v)).replace(/'/g,"''")}'`;
const sql=(uid,q)=>{const s=`${uid?`set role authenticated;select set_config('request.jwt.claim.sub','${uid}',false) \\g /dev/null\n`:''}${q}`;return execFileSync('su',['postgres','-c',`psql -q -d ${process.env.BASE||'panda'} -tA -v ON_ERROR_STOP=1`],{input:s,stdio:['pipe','pipe','pipe']}).toString().trim()};
sql(null,'truncate auth.users,panda_guilds cascade;');
const users={},b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');let seq=1,offline=false;const calls=[];
const mk=(google)=>{const id=`00000000-0000-4000-8000-${String(seq++).padStart(12,'0')}`;users[id]={id,aud:'authenticated',role:'authenticated',is_anonymous:!google,identities:google?[{id:'1',provider:'google',identity_data:{}}]:[],app_metadata:{},user_metadata:{},created_at:new Date().toISOString()};sql(null,`insert into auth.users values('${id}',${!google});`);return users[id]};
const sess=u=>({access_token:`${b64({alg:'HS256',typ:'JWT'})}.${b64({sub:u.id,role:'authenticated',aud:'authenticated',exp:Math.floor(Date.now()/1000)+3600})}.c2ln`,token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:'r-'+u.id,user:u});
const classement=p=>p.evaluate(()=>{T.UI.ftab=1;T.closeSheet();T.openSheet('rang')});
const uidOf=q=>{try{return JSON.parse(Buffer.from(q.headers().authorization.split(' ')[1].split('.')[1],'base64url')).sub}catch{return null}};
let demande='',gUser=null,known=false;// compte Google de l'essai ; known : déjà utilisé dans un autre jeu
async function api(rt){
  const q=rt.request(),u=new URL(q.url()),m=q.method(),H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
  const json=(b,s=200)=>rt.fulfill({status:s,contentType:'application/json',headers:H,body:b===undefined?'':JSON.stringify(b)}),go=l=>rt.fulfill({contentType:'text/html',body:`<script>location.replace(${JSON.stringify(l)})</script>`});
  if(offline)return rt.abort();if(m==='OPTIONS')return json(undefined,204);
  const body=q.postData()?JSON.parse(q.postData()):{},uid=uidOf(q);
  if(u.pathname==='/auth/v1/signup')return json(sess(mk(false)));
  if(u.pathname==='/auth/v1/user')return users[uid]?json(users[uid]):json({msg:'non'},401);
  if(u.pathname==='/auth/v1/logout')return json(undefined,204);
  if(u.pathname==='/auth/v1/token')return json(sess(users[body.refresh_token.slice(2)]));
  if(u.pathname==='/auth/v1/user/identities/authorize')return json({url:SB+'/lien?u='+uid+'&redirect_to='+encodeURIComponent(u.searchParams.get('redirect_to'))});
  if(u.pathname==='/lien'){const back=u.searchParams.get('redirect_to');if(known)return go(back+'#error=server_error&error_code=identity_already_exists&error_description=x');
    const x=users[u.searchParams.get('u')];x.is_anonymous=false;x.identities=[{id:'1',provider:'google',identity_data:{}}];gUser=x;const s=sess(x);return go(`${back}#access_token=${s.access_token}&refresh_token=${s.refresh_token}&expires_in=3600&token_type=bearer`)}
  if(u.pathname==='/auth/v1/authorize'){demande=u.searchParams.get('prompt');const s=sess(gUser=gUser||mk(true));return go(`${u.searchParams.get('redirect_to')}#access_token=${s.access_token}&refresh_token=${s.refresh_token}&expires_in=3600&token_type=bearer`)}
  try{
    if(u.pathname.startsWith('/rest/v1/rpc/')){const f=u.pathname.slice(13);calls.push(f);const r=sql(uid,`select to_jsonb(${f}(${Object.entries(body).map(([k,v])=>`${k}=>${lit(v)}`).join(',')}));`);return json(r===''?null:JSON.parse(r))}
    if(u.pathname==='/rest/v1/panda_saves'){const r=sql(uid,`select coalesce(jsonb_agg(jsonb_build_object('data',data,'rev',rev,'updated_at',updated_at)),'[]') from panda_saves where user_id='${u.searchParams.get('user_id').slice(3)}';`);return json(JSON.parse(r))}
  }catch(e){return json({message:String(e.stderr||e)},400)}
  return json({},404);
}
const errs=[],br=await chromium.launch();
const phone=async(save)=>{const c=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,locale:'fr-BE'});await c.route(SB+'/**',api);
  if(save)await c.addInitScript(s=>{if(location.hostname==='localhost'&&!localStorage.getItem('panda-boum.save'))localStorage.setItem('panda-boum.save',JSON.stringify(s))},save);
  c.setDefaultTimeout(9000);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/Bamboo Brigade en ligne/.test(m.text()))errs.push(m.text())});return p};
const ready=async p=>{await p.waitForFunction(()=>window.T&&!document.querySelector('#boot')&&T.NET.cfg&&T.NET.state!=='attente',null,{timeout:20000});await p.waitForTimeout(300)};
// Google renvoie sans les paramètres d'essai : on les remet en gardant la réponse
const wire=p=>p.context().route(u=>u.origin+'/'===HOME&&u.pathname==='/online-config.json',r=>r.fulfill({json:{url:SB,key:'test',google:true}}));
const click=(p,t)=>p.locator(`#modal button:has-text("${t}")`).click(),st=p=>p.evaluate(()=>({etat:T.NET.state,max:T.S.max,huntW:T.S.huntW,rang:T.NET.board&&T.NET.board.map(r=>[r.name,r.wave,r.me])}));
const week=(()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()})();
const game=(max,h,skins=['classique'])=>({v:1,bal:2,castle:{t:0,p:0,b:0},max,s:max,hunt:h+1,huntW:h,week,skins,cut:max*20,last:Date.now(),tuto:9,tu:{tir:1,force:1,coffre:1,doigt:1,arene:1,invoque:1,fusion:1,renfort:1,skin:1,chateau:1,mine:1,renaitre:1}});
const R={};
// 1. Alan rejoint le classement en invité
const A=await phone(game(32,17,['classique','glouton','chef']));await wire(A);await A.goto(HOME+'?test=1');await ready(A);R.sansCompte=[await st(A),calls.length];
await classement(A);await A.waitForTimeout(400);await A.screenshot({path:out+'/rang-vide.jpg',type:'jpeg'});
await A.locator('[data-a=join]').click();await A.fill('#nom','A');await click(A,'Valider');await A.waitForTimeout(200);await A.fill('#nom','Alan <b>');await click(A,'Valider');await A.waitForTimeout(200);await A.fill('#nom','Alan');await click(A,'Valider');
await A.waitForFunction(()=>T.NET.board&&T.NET.board.length);R.alan=await st(A);const code=await A.evaluate(()=>T.NET.board[0].code);
// 2. Une amie arrive par le lien d'invitation, toute nouvelle
const B=await phone();await wire(B);await B.goto(HOME+'?test=1&ami='+code);await ready(B);R.lienNettoye=await B.evaluate(()=>location.search);await B.waitForSelector('#modal.on');await B.screenshot({path:out+'/invitation.jpg',type:'jpeg'});
await click(B,'Rejoindre');await B.waitForTimeout(200);await B.fill('#nom','Zoé');await click(B,'Valider');await B.waitForFunction(()=>T.NET.board&&T.NET.board.length===2);R.zoe=await st(B);
for(const [n,h,m,k,w] of [['Karim',23,41,'samourai','dragon_9'],['Lucie',9,14,'dj','riz_3']]){const u=mk(false);sql(u.id,`select panda_push(${lit({...game(m,h),eq:[k&&w],wear:[k],decoOn:{cadre:'or',titre:'empereur'}})},0);select panda_join('${n}');select panda_add('${code}');`)}
await classement(A);await A.waitForFunction(()=>T.NET.board.length===4);await A.waitForTimeout(500);await A.screenshot({path:out+'/rang.jpg',type:'jpeg'});R.tableau=(await st(A)).rang;
R.noms=await A.locator('#sheet [data-n]').allTextContents();
await A.evaluate(()=>{T.UI.ftab=0;T.drawSheet()});await A.locator('[data-v="'+await A.evaluate(()=>T.NET.board.find(r=>r.name==='Karim').code)+'"][data-a=borrow]').click();await A.waitForTimeout(500);await A.screenshot({path:out+'/pandas.jpg',type:'jpeg'});R.leader=await A.evaluate(()=>[T.G.pandas.length,T.S.guest,T.guestMult(),T.NET.board.map(r=>r.lead)]);
// 2 bis. Guildes : Alan crée la sienne, Zoé arrive par le lien, un autre groupe est défié
const guilde=p=>p.evaluate(()=>{T.UI.ftab=2;T.closeSheet();T.openSheet('rang')}),gu=p=>p.evaluate(()=>{const g=T.GU();return g.guild?[g.guild.name,g.guild.members.length,g.war&&[g.war.pts,g.war.foe_pts,g.war.used,g.war.max]]:null});
await guilde(A);await A.waitForSelector('[data-a=gnew]');await A.locator('[data-a=gnew]').click();await A.fill('#gnom','Les putain');await click(A,'Créer');await A.waitForTimeout(500);R.nomRefuse=await A.locator('#toast').innerText();
await A.locator('[data-a=gnew]').click();await A.fill('#gnom','Bambous <3');await click(A,'Créer');await A.waitForTimeout(200);await A.fill('#gnom','Les Violets');await A.locator('#modal [data-f="4"]').click();await A.screenshot({path:out+'/guilde-creer.jpg',type:'jpeg'});await click(A,'Créer');await A.waitForFunction(()=>T.GU()&&T.GU().guild);
const gcode=await A.evaluate(()=>T.GU().guild.code);await B.goto(HOME+'?test=1&guilde='+gcode);await ready(B);await B.waitForTimeout(500);await guilde(B);await B.waitForFunction(()=>T.GU()&&T.GU().guild);R.zoeGuilde=await gu(B);
{const l=[];for(const n of ['Tom','Mia','Noé']){const u=mk(false);l.push(u.id);sql(u.id,`select panda_push(${lit({...game(30,5,['classique','dj']),inv:{riz_1:2,patate_0:1},eq:['riz_1','riz_1','patate_0'],wear:['dj','classique','classique']})},0);select panda_join('${n}');`)}
 sql(l[0],`select panda_guild_new('Les Rivaux',2)`);const c=sql(null,`select code from panda_guilds where name='Les Rivaux'`);for(const x of l.slice(1))sql(x,`select panda_guild_join('${c}')`);for(const x of l)sql(x,'select panda_guild()');
 await guilde(A);await A.waitForSelector(`[data-a=gwar][data-v="${c}"]`);await A.waitForTimeout(300);await A.screenshot({path:out+'/guilde.jpg',type:'jpeg'});await A.locator(`[data-a=gwar][data-v="${c}"]`).click();await A.waitForFunction(()=>T.GU().war);
 sql(l[0],'select panda_attack(0,0,null)');}
await A.waitForTimeout(400);await guilde(A);await A.waitForTimeout(500);await A.screenshot({path:out+'/guerre.jpg',type:'jpeg'});
await A.locator('.zone').nth(0).click();await A.locator('[data-go]').first().click();await click(A,'Attaquer');await A.waitForFunction(()=>T.G.duel,null,{timeout:8000});await A.waitForTimeout(3000);await A.mouse.click(200,400);await A.waitForSelector('#modal.on',{timeout:40000});await A.locator('#modal button').click();await A.waitForTimeout(700);R.guerre=await gu(A);
sql(null,`update panda_wars set ends=now()-interval '1 second'`);await guilde(A);await A.waitForSelector('#modal.on');R.finGuerre=[await A.locator('#modal').innerText(),await A.evaluate(()=>[T.S.jade,T.S.warGot])];await A.locator('#modal button').click();await guilde(A);await A.waitForTimeout(500);R.pasDeuxFois=await A.evaluate(()=>[T.S.jade,document.querySelector('#modal').classList.contains('on')]);await A.evaluate(()=>T.closeSheet());
// 2 ter. Messages : entre amis, dans la guilde, refus, signalement, blocage
{const amis=p=>p.evaluate(()=>{T.UI.ftab=0;T.closeSheet();T.openSheet('rang')}),say=async(p,t)=>{await p.fill('#say',t);await p.locator('#say').press('Enter');await p.waitForTimeout(1300)},msgs=p=>p.locator('#msgs .msg>span').allTextContents(),M=R.messages={};
const zoe=await A.evaluate(()=>T.NET.board.find(r=>r.name==='Zoé').code);await A.evaluate(()=>{T.closeSheet();document.querySelector('#modal').classList.remove('on')});await amis(A);await A.waitForTimeout(500);await A.screenshot({path:out+'/amis.jpg',type:'jpeg'});
await A.locator(`[data-a=chat][data-v="${zoe}"]`).click();await A.waitForTimeout(300);await say(A,'Salut Zoé <b>!</b>');await say(A,'viens sur www.piege.com');M.lien=[await A.locator('#toast').innerText(),await A.inputValue('#say')];await say(A,'Tu me prêtes ton panda ?');M.alan=await msgs(A);
await B.evaluate(()=>{T.S.max=Math.max(T.S.max,8);T.closeSheet()});await B.evaluate(()=>T.loadTalks());M.pastille=await B.evaluate(()=>[T.unreadAny(),document.querySelector('#b-rang').classList.contains('dot')]);await amis(B);await B.waitForTimeout(500);await B.locator(`[data-a=chat][data-v="${code}"]`).click();await B.waitForTimeout(600);M.zoe=await msgs(B);await say(B,'Oui, connard, prends-le !');M.lu=await B.evaluate(()=>T.unreadAny());
await B.fill('#say','en cours');await B.evaluate(()=>{T.drawSheet();T.hud&&T.hud(true)});M.brouillon=await B.inputValue('#say');await A.waitForTimeout(3500);M.direct=await msgs(A);await A.fill('#say','');await A.waitForTimeout(2500);await A.screenshot({path:out+'/messages.jpg',type:'jpeg'});
await A.locator('[data-a=chatback]').click();await guilde(A);await A.waitForSelector('[data-a=gchat]');await A.locator('[data-a=gchat]').click();await say(A,'On attaque le temple ce soir');await B.locator('[data-a=chatback]').click();await guilde(B);await B.waitForSelector('[data-a=gchat]');await B.locator('[data-a=gchat]').click();await B.waitForTimeout(700);M.guilde=await msgs(B);await B.screenshot({path:out+'/messages-guilde.jpg',type:'jpeg'});
await B.locator('button.msg').first().click();await click(B,'Signaler');await B.waitForTimeout(200);await click(B,'Signaler');await B.waitForTimeout(500);M.signale=sql(null,'select count(*) from panda_flags');
const id=n=>sql(null,`select user_id from panda_players where name='${n}'`),al=id('Alan'),zo=id('Zoé'),ka=id('Karim'),cz=sql(null,`select code from panda_players where name='Zoé'`),mid=sql(null,`select max(id) from panda_msgs where b='${zo}'`);
M.tiers=[sql(ka,`select panda_chat('${cz}',0) is null`),sql(ka,`select panda_say('${cz}','coucou')`),sql(ka,`select panda_say(null,'coucou')`),sql(ka,`select panda_flag(${mid})`),sql(null,`select count(*) from panda_flags where user_id='${ka}'`)];
try{sql(ka,'select * from panda_msgs');M.table='LISIBLE'}catch(e){M.table='refusée'}
await B.locator('button.msg').first().click();await click(B,'Bloquer');await B.waitForTimeout(200);await click(B,'Bloquer');await B.waitForTimeout(900);M.bloque=[await msgs(B),await B.evaluate(()=>T.NET.board.length),sql(al,`select panda_add('${cz}')`),sql(al,`select panda_say('${cz}','et là ?')`)];
await classement(B);await B.waitForTimeout(400);await B.locator('[data-a=blocked]').click();await B.locator('[data-u]').click();await B.waitForTimeout(400);await click(B,'Fermer');M.debloque=sql(al,`select panda_add('${cz}')`);
sql(null,`insert into panda_flags(author,user_id,txt) select '${al}',user_id,'x' from panda_players where name in ('Karim','Lucie','Zoé') on conflict do nothing`);M.muet=sql(al,`select panda_say('${cz}','encore')`);sql(null,'delete from panda_flags');
await A.evaluate(()=>T.closeSheet());await A.evaluate(c=>{T.S.gT={[c]:899.5};T.dropGuest&&T.dropGuest()},zoe);await amis(A);await A.evaluate(()=>T.S.guest=null)}
// 3. Alan relie Google, déjà connu dans un autre jeu : sa fiche et ses amis suivent
known=true;gUser=mk(true);gUser.email='mauvais@exemple.test';await A.evaluate(()=>T.openSheet('reglages'));await A.waitForTimeout(300);await A.locator('#sheet .body').evaluate(e=>e.scrollTop=9999);await A.screenshot({path:out+'/compte.jpg',type:'jpeg'});
await A.locator('[data-a=google]').click();await A.waitForTimeout(4000);await A.goto(HOME+'?test=1');await ready(A);
R.guildeSuit=sql(null,`select count(*) from panda_members m join panda_players p using(user_id) where p.name='Alan' and m.chief`);R.messagesSuivent=sql(null,`select count(*) from panda_msgs m join panda_players p on p.user_id=m.a where p.name='Alan'`);R.google=[await st(A),await A.evaluate(()=>T.NET.user.identities.length),sql(null,`select count(*) from panda_players where name='Alan'`),await A.evaluate(()=>T.NET.board.find(r=>r.me).code)===code];
// 3 bis. Mauvais compte Google : Alan en change, sa partie, son nom et ses amis suivent ; annuler ne perd rien
{const old=gUser,box=()=>A.evaluate(()=>T.openSheet('reglages'));gUser=mk(true);gUser.email='bon@exemple.test';const f0=await A.evaluate(()=>T.NET.board.length),m0=await A.evaluate(()=>T.S.max);
await A.goto(HOME+'?test=1');await ready(A);await box();R.adresse=await A.locator('#mail').innerText();await A.locator('#mail').scrollIntoViewIfNeeded();await A.screenshot({path:out+'/changer.jpg',type:'jpeg'});
gUser=[old,R.bon=gUser][0];await A.locator('[data-a=switch]').click();await click(A,'Choisir un compte');await A.waitForTimeout(3000);await A.goto(HOME+'?test=1');await ready(A);R.memeCompte=await A.evaluate(()=>[T.NET.user.email,T.NET.board.length]);
gUser=R.bon;delete R.bon;await box();await A.locator('[data-a=switch]').click();await click(A,'Choisir un compte');await A.waitForTimeout(4000);await A.goto(HOME+'?test=1');await ready(A);
R.change=await A.evaluate(([f,m])=>[T.NET.user.email,T.NET.board.length===f,T.S.max===m,document.querySelector('#modal').classList.contains('on')],[f0,m0]);R.changeCode=await A.evaluate(()=>T.NET.board.find(r=>r.me).code)===code;R.ancien=sql(null,`select (select count(*) from panda_saves where user_id='${old.id}')+(select count(*) from panda_players where user_id='${old.id}')`);R.choixDemande=demande}
// 4. Deuxième téléphone, déjà bien joué : le joueur choisit
known=false;const C=await phone(game(12,3));await wire(C);await C.goto(HOME+'?test=1');await ready(C);await C.evaluate(()=>{T.openSheet('reglages')});await C.locator('[data-a=google]').click();await C.waitForSelector('#modal.on',{timeout:15000});await C.waitForTimeout(400);await C.screenshot({path:out+'/choix.jpg',type:'jpeg'});
await click(C,'Celle du compte');await C.waitForTimeout(1200);R.choix=await C.evaluate(()=>[JSON.parse(localStorage.getItem('panda-boum.save')).max,document.querySelector('#modal').classList.contains('on')]);
await C.goto(HOME+'?test=1');await ready(C);R.apresChoix=await st(C);
// 5. Le deuxième téléphone avance, le premier n'a pas bougé : reprise sans question
await C.evaluate(()=>{T.S.max=T.S.s=36;T.S.cut+=50});await C.evaluate(()=>T.openSheet('rang'));await C.waitForTimeout(1500);
await A.evaluate(()=>{const m=JSON.parse(localStorage.getItem('panda-boum.sync')),s=JSON.parse(localStorage.getItem('panda-boum.save'));m.cut=s.cut=T.S.cut;localStorage.setItem('panda-boum.sync',JSON.stringify(m));window.addEventListener('pagehide',()=>localStorage.setItem('panda-boum.save',JSON.stringify(s)))});await A.goto(HOME+'?test=1');await ready(A);R.reprise=await st(A);R.question=await A.evaluate(()=>document.querySelector('#modal').classList.contains('on')&&document.querySelector('#modal').textContent);
// 6. Sans réseau, puis effacement
offline=true;await C.goto(HOME+'?test=1');await ready(C);R.coupure=(await st(C)).etat;errs.length&&(R.coupureMsg=errs.splice(0));offline=false;
await C.evaluate(()=>T.openSheet('reglages'));await C.locator('[data-a=retry]').click();await C.waitForFunction(()=>T.NET.state==='ok');await C.locator('[data-a=forget]').click();await click(C,'Supprimer');await C.waitForTimeout(1200);R.efface=[(await st(C)).etat,sql(null,`select count(*) from panda_players where name='Alan'`),sql(null,`select count(*) from panda_saves where user_id='${gUser.id}'`)];
// 7. Anglais : aucun texte oublié
R.manquants=await C.evaluate(()=>{T.setLang('en');for(const [k,t] of [['rang',0],['rang',1],['rang',2],['reglages',0]]){T.UI.ftab=t;T.closeSheet();T.openSheet(k)}T.openChat(null,'x');T.newTrial();T.UI.trial=true;T.UI.ftab=2;T.closeSheet();T.openSheet('rang');for(let z=0;z<5;z++){T.zoneModal(z);document.querySelector('#modal').classList.remove('on')}T.attackModal(T.trial().theirs[0]);return [...T.MISS]});
console.log(JSON.stringify(R,null,1),'erreurs :',errs);await br.close();srv.close();
