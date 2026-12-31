// Passer de la partie normale à la saison et revenir, plusieurs fois, avec de vrais touchers : tout doit marcher des deux côtés et rien ne doit passer de l'un à l'autre.
// Puis le côté social ouvert depuis la saison. BASE=nom node tools/passages.mjs [dossier] ; docs/ doit être à jour
import * as F from './faux-net.mjs';const {sql,mk,sess,URL0,out}=F;const R={},ok=(n,v,x)=>{R[n]=!!v;if(!v)console.log('ÉCHEC',n,JSON.stringify(x)??'')};
sql(null,`truncate auth.identities,auth.users,panda_guilds,panda_seasons cascade`);const g=mk(true),z=mk(true);sql(null,`insert into auth.identities values('1','${g.id}','google','{}'),('2','${z.id}','google','{}')`);
sql(null,`insert into panda_seasons values('t1','Saison du Phénix',now()-interval '5 days',now()+interval '10 days','phenix')`);
const base={v:1,flam:{k:'t0',j:'',n:1},max:60,s:60,jade:5000,gold:1e9,cut:900,tuto:99,taps:99,don:1,bal:2,skins:['classique','ninja','sushi'],wear:['ninja','classique','classique','classique'],inv:{riz_5:1,patate_5:1},disc:{riz_5:1,patate_5:1},eq:['riz_5','patate_5'],pets:{1:1},petEq:[1,null,null],crateAt:Date.now()+9e6,last:Date.now(),allyS:3,allyOn:true,g:{on:0,v:{},n:{}},opt:{snd:false,mus:false,fx:true,eco:false,sansP:true},open:['armes','arene','missions','skins','rang','cuisine','chasse','mine','raid','boost','fete','passe','pagode','amis','renaissance','renfort']};
const w=(q,t)=>q.waitForTimeout(t),pic=(q,n)=>q.screenshot({path:`${out}/${n}.jpg`,type:'jpeg'}),E=(q,f,a)=>q.evaluate(f,a);
const ferme=async q=>{for(let i=0;i<9;i++){if(!await E(q,()=>document.querySelector('#modal').classList.contains('on')))return;await E(q,()=>{const l=[...document.querySelectorAll('#modal [data-i]')];l[l.length-1].click()});await w(q,200)}};
const ouvre=async(q,u)=>{await F.wire(q);await q.goto(URL0);await E(q,s=>{localStorage.setItem('panda-boum.auth',s);localStorage.setItem('panda-boum.compte','1');localStorage.setItem('panda-boum.saivu','"t1"');localStorage.setItem('panda-boum.ouvu','1')},JSON.stringify(sess(u)));await charge(q)};
const charge=async q=>{await q.goto(URL0);await q.waitForSelector('#boot',{state:'detached',timeout:30000});await q.waitForFunction(()=>T.NET.state==='ok',null,{timeout:15000})};
const q=await F.phone(base),y=await F.phone({...base,max:40,s:40});await ouvre(y,z);await ouvre(q,g);
for(const [u,n,p] of [[g,'Alan',q],[z,'Zoé',y]]){sql(u.id,`select panda_join('${n}')`);await E(p,async()=>{await T.autoPush();await T.saisonEtat();T.closeSheet()});await ferme(p)}
const cz=sql(null,`select code from panda_players where user_id='${z.id}'`),ca=sql(null,`select code from panda_players where user_id='${g.id}'`);sql(g.id,`select panda_add('${cz}')`);
// Un doigt qui tape l'écran de jeu, comme un joueur
const tape=async(n=130)=>{const e=await q.evaluate(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return [r.left+r.width*.62,r.top+r.height*.45]});let on=false;for(let i=0;i<n&&!on;i++){await q.touchscreen.tap(e[0]+i%5*9,e[1]+i%3*9);await w(q,85);on=i%4===3&&await E(q,()=>T.G.frenzy>0)}return on||await E(q,()=>T.G.frenzy>0)};
const calme=()=>E(q,()=>{T.G.frenzy=0;T.G.gauge=0;T.S.s=T.S.sk?Math.min(T.S.max,3):60;T.S.farm=true});
const etat=()=>E(q,()=>({on:T.SAI.on,sk:T.S.sk,max:T.S.max,jade:T.S.jade,eq:T.S.eq.filter(Boolean).join(),pan:T.G.pandas.length,sq:T.S.eq.filter(Boolean).length,gps:T.S.gps,guest:!!T.G.guest,sais:document.querySelector('#app').classList.contains('sais'),mode:T.G.mode}));
await w(q,2500);await ferme(q);await calme();ok('fringaleAvant',await tape(),await E(q,()=>[T.G.gauge,T.G.time,T.G.mode,T.S.s,T.UI.sheet,T.UI.grp,T.S.taps,document.querySelector('#modal').innerText.slice(0,80),T.G.over]));await pic(q,'avant');
const t0=await etat(),va=async()=>{const o=await E(q,()=>!T.SAI.on);await q.locator('#b-sai').click();await q.waitForFunction(o=>T.SAI.on===o,o,{timeout:15000});await w(q,300);await ferme(q);await w(q,1600)};
await E(q,()=>T.saisonEntre());await q.waitForFunction(()=>T.SAI.on);await w(q,300);await ferme(q);await w(q,1600);
for(let i=1;i<=3;i++){
  const s=await etat();ok('saison'+i,s.sk==='t1'&&s.sais&&s.pan===s.sq&&!s.guest&&s.gps<1e6&&!/riz_5|patate_5/.test(s.eq),s);await calme();ok('fringaleSaison'+i,await tape(),await E(q,()=>[T.G.gauge,T.G.time]));
  // En saison : le niveau d'un achat, la vitesse et la récolte avancent
  if(i===1){ok('ameliore',await E(q,()=>{T.S.gold=1e4;const a=T.S.lv.p;document.querySelector('.up[data-k=p]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));window.dispatchEvent(new PointerEvent('pointerup'));document.querySelector('.up[data-k=p]').dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));return T.S.lv.p>a}));await pic(q,'saison')}
  await va();const n=await etat();ok('normale'+i,!n.sk&&!n.on&&!n.sais&&n.max>=60&&n.jade>=t0.jade&&n.eq===t0.eq&&n.pan===n.sq,n);await calme();ok('fringaleNormale'+i,await tape(),await E(q,()=>[T.G.gauge,T.G.time]));
  if(i===1){
    await E(q,()=>{T.G.ally=0;T.S.allyOn=true;T.S.allyS=3});await w(q,1500);ok('renfort',await E(q,()=>T.G.ally>0||T.S.allyS<3));
    await q.locator('#b-boost').click();await w(q,300);ok('boost',await E(q,()=>T.UI.sheet==='boost'&&!!document.querySelector('#sheet .btn')));await E(q,()=>T.closeSheet());
    for(const k of ['armes','skins','missions','cuisine','amis','raid','pagode','chasse','rang','infos','reglages'])ok('panneau-'+k,await E(q,k=>{T.openSheet(k);const v=T.UI.sheet===k;T.closeSheet();return v},k));
    await E(q,()=>T.startVeille());await w(q,900);ok('veille',await E(q,()=>T.VEI.on));await E(q,()=>T.stopVeille());await w(q,400);await calme();ok('fringaleApresVeille',await tape());await ferme(q)}
  await va()}
// Le renfort en cours ou la fringale en cours ne suivent pas
await va();await E(q,()=>{T.G.frenzy=9;T.G.ally=9});await va();ok('rienNeSuit',await E(q,()=>T.G.frenzy<=0&&!T.G.ally));
// ── Social depuis la saison ──
const main0=await E(q,()=>JSON.stringify([T.mainS().jade,T.mainS().max,T.mainS().last])),sai0=await E(q,()=>JSON.stringify([T.S.jade,T.S.max,T.S.skins]));
await q.locator('#b-menu').click();await w(q,400);ok('menu',await E(q,()=>[...document.querySelectorAll('#g-menu .sq')].filter(e=>e.offsetWidth).map(e=>e.id).join()==='b-profil,b-rang,b-infos'),await E(q,()=>[...document.querySelectorAll('#g-menu .sq')].filter(e=>e.offsetWidth).map(e=>e.id)));await pic(q,'menu');
await q.locator('#b-rang').click();await w(q,1200);ok('amis',/Zoé/.test(await q.locator('#sheet').innerText()));ok('sansAppel',!await q.locator('[data-a=borrow]').count());ok('mesPandas',await E(q,()=>document.querySelectorAll('.leads .card').length===2));await pic(q,'amis');
await q.locator('[data-a=setlead][data-v="1"]').click();await w(q,900);ok('leader',await E(q,()=>T.mainS().lead===1&&T.S.lead!==1&&!!T.S.sk));
await q.locator('[data-a=chat]').first().click();await w(q,700);await q.fill('#say','Salut depuis la saison');await q.locator('[data-a=saymsg]').click();await w(q,900);ok('message',/Salut depuis la saison/.test(await q.locator('#msgs').innerText()));
sql(z.id,`select panda_say('${ca}','Bien reçu')`);await q.waitForFunction(()=>/Bien reçu/.test(document.querySelector('#msgs').innerText),null,{timeout:20000}).catch(()=>{});ok('reponse',/Bien reçu/.test(await q.locator('#msgs').innerText()));await pic(q,'message');await q.locator('[data-a=chatback]').click();await w(q,900);
await q.locator('#sheet [data-a=prof]').first().click();await w(q,900);ok('profil',await E(q,()=>T.UI.sheet==='joueur')&&await q.locator('[data-a=jomsg]').count()===1);await pic(q,'profil');await q.locator('[data-a=jofin]').click();await w(q,300);
await q.locator('[data-a=ftab][data-v="1"]').click();await w(q,1200);ok('classement',await E(q,()=>T.UI.sheet==='rang'));await pic(q,'classement');
await q.locator('[data-a=ftab][data-v="2"]').click();await w(q,600);await q.locator('[data-a=gnew]').click();await w(q,300);await q.fill('#gnom','Les Phénix');await q.locator('#modal button',{hasText:'Créer'}).click();await w(q,1800);ok('guilde',/Les Phénix/.test(await q.locator('#sheet').innerText()));await pic(q,'guilde');
ok('guildeRien',await E(q,()=>T.S.guN===undefined||T.S.guN===1));
await q.locator('[data-a=frappe]').click();await w(q,400);ok('titanPrevient',/partie normale/.test(await q.locator('#modal').innerText())&&await E(q,()=>T.SAI.on));await pic(q,'titan');await q.locator('#modal button',{hasText:'Rester'}).click();await w(q,300);
await E(q,()=>T.closeSheet());for(const k of ['raid','arene','skins','boost','cuisine'])ok('ferme-'+k,await E(q,k=>{T.openSheet(k);const v=!T.UI.sheet;T.closeSheet();return v},k));
await q.locator('#b-menu').click();await q.locator('#b-infos').click();await w(q,300);ok('infos',await E(q,()=>T.UI.sheet==='infos'));await E(q,()=>T.closeSheet());await q.locator('#b-menu').click();await q.locator('#b-profil').click();await w(q,300);ok('monProfil',await E(q,()=>T.UI.sheet==='profil'));await E(q,()=>T.closeSheet());
ok('normaleIntacte',await E(q,()=>JSON.stringify([T.mainS().jade,T.mainS().max,T.mainS().last]))===main0,[main0,await E(q,()=>JSON.stringify([T.mainS().jade,T.mainS().max,T.mainS().last]))]);
ok('saisonIntacte',await E(q,()=>JSON.stringify([T.S.jade,T.S.max,T.S.skins]))===sai0,sai0);await calme();ok('fringaleApresSocial',await tape());
await q.locator('#b-menu').click();await q.locator('#b-rang').click();await w(q,900);await q.locator('[data-a=ftab][data-v="2"]').click();await w(q,900);await q.locator('[data-a=frappe]').click();await w(q,300);await q.locator('#modal button',{hasText:'Y aller'}).click();await w(q,1500);await ferme(q);ok('titanMene',await E(q,()=>!T.SAI.on&&T.UI.sheet==='rang'&&T.UI.ftab===2));await E(q,()=>T.closeSheet());
await w(q,1500);await va();
// Fermer l'appli en pleine saison, la rouvrir une heure plus tard, reprendre
await E(q,()=>{T.S.gps=50;T.S.gold=0;T.S.max=9;T.save()});await charge(q);await E(q,()=>{const r=JSON.parse(localStorage.getItem('panda-boum.saison'));r.d.last=Date.now()-36e5;localStorage.setItem('panda-boum.saison',JSON.stringify(r));T.SAI.mem=r});
ok('demarreNormale',await E(q,()=>!T.S.sk&&T.S.max>=60));await ferme(q).catch(()=>{});await q.waitForFunction(()=>T.SAI.def);await w(q,800);await ferme(q);await E(q,()=>T.saisonEntre());await q.waitForFunction(()=>T.SAI.on,null,{timeout:15000});await w(q,400);
ok('horsLigne',await E(q,()=>T.S.gold>0&&T.S.gold<1e7)&&/Bon retour/.test(await q.locator('#modal').innerText()),await E(q,()=>[T.S.gold,document.querySelector('#modal').innerText]));await ferme(q);await w(q,1500);await calme();ok('fringaleApresFermeture',await tape());
// Une sauvegarde en ligne qui remplace la partie normale ne bloque pas non plus la fringale
await va();await E(q,()=>{T.useSave(JSON.parse(JSON.stringify(T.S)));});await calme();ok('fringaleApresSynchro',await tape());
ok('sansErreur',!F.errs.length,F.errs);console.log(JSON.stringify(R));const ko=Object.keys(R).filter(k=>!R[k]);console.log(ko.length?'ÉCHECS '+ko:`TOUT PASSE (${Object.keys(R).length})`);await F.br.close();process.exit(ko.length?1:0);
