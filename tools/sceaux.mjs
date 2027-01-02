// Sceaux de saison : gagnés contre le gardien, dépensés en étoiles, jamais mêlés à la partie normale. node tools/sceaux.mjs [dossier]
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright'),out=process.argv[2]||'/tmp/sceaux',url='file://'+fileURLToPath(new URL('../dist/index.html',import.meta.url))+'?test=1&saison=1';mkdirSync(out,{recursive:true});
const b=await chromium.launch(),errs=[],R={};let ko=0;const ok=(n,v,x)=>{R[n]=v;if(!v){ko++;console.log('ÉCHEC',n,x??'')}};
const cx=async()=>{const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1.5,locale:'fr-BE'}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,300)));p.on('console',m=>m.type()==='error'&&!/ERR_|CORS|Failed to load/.test(m.text())&&errs.push(m.text().slice(0,200)));return p};
const ready=p=>p.waitForSelector('#boot',{state:'detached',timeout:30000}),shot=(p,n)=>p.screenshot({path:`${out}/${n}.jpg`,type:'jpeg',quality:88});
const ferme=async p=>{for(let i=0;i<9;i++){if(!await p.evaluate(()=>document.querySelector('#modal').classList.contains('on')))return;await p.waitForTimeout(150);await p.evaluate(()=>{const l=[...document.querySelectorAll('#modal [data-i]')];l[l.length-1].click()})}};
const p=await cx();await p.goto(url);await ready(p);
await p.evaluate(()=>{const S=T.S;Object.assign(S,{s:61,max:62,tuto:99,taps:99,don:1,gold:1e9,jade:140,g:{on:0,v:{},n:{}},allyOn:false,cx:4000,cxg:0});S.opt.sansP=true;S.wear=['midas','samourai','ninja','sushi'];S.skins=['classique','midas','samourai','ninja','sushi'];S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;S.eq=['patate_6','jaderay_5','fusee_5','riz_5'];S.inv={};for(const k of S.eq)S.inv[k]=1;T.save()});
await p.evaluate(()=>{T.box.set('ouvu',1);T.box.set('saivu','essai')});await p.reload();await ready(p);await p.waitForTimeout(1200);await ferme(p);const S=f=>p.evaluate(f),w=t=>p.waitForTimeout(t);
await S(()=>T.saisonEntre());await p.waitForFunction(()=>T.SAI.on);await w(400);await ferme(p);await w(1600);
const but=x=>p.locator('#modal button',{hasText:x}),etoile=async()=>{await S(()=>T.openSheet('armes'));await w(400);await p.locator('#sheet .star').first().click();await w(300)},main=()=>S(()=>T.SAI.on?T.SAI.main.seal:T.S.seal);
await S(()=>{T.S.eq=['patate_4','jaderay_4','riz_4','fusee_4'];T.S.inv={};for(const k of T.S.eq)T.S.inv[k]=1;T.startStage();T.ACT.essmiss()});
ok('depart',await S(()=>T.S.seal===0&&T.S.sg===1));const m0=await main();
// Sans sceau : la fenêtre dit où en gagner et y emmène
await etoile();ok('compteur',await S(()=>!!document.querySelector('#ps').offsetWidth));await shot(p,'1-sans-sceau');ok('dit',/Chaque gardien battu donne 10 sceaux/.test(await p.locator('#modal').innerText())&&!/raid/i.test(await p.locator('#modal').innerText()));
await but('Améliorer').click();await w(300);ok('message',/bats le gardien/.test(await S(()=>document.body.innerText)));await shot(p,'1b-message');await etoile();
await but('Voir mes défis').click();await w(500);ok('defis',await S(()=>T.UI.sheet==='saison'));await p.locator('#sheet [data-a=nid]').scrollIntoViewIfNeeded();await shot(p,'2-defis');
await p.locator('#sheet [data-a=nid]').click();await p.waitForFunction(()=>T.G.nid,null,{timeout:15000});await w(2500);await S(()=>T.hitBoss());await p.waitForFunction(()=>T.ROU.on,null,{timeout:60000});await w(700);await shot(p,'3-roue');
ok('gagne',await S(()=>T.S.seal===10),await S(()=>T.S.seal));ok('normalIntact',await main()===m0);
await p.locator('#rtour').click();await p.waitForSelector('.rgain',{timeout:15000});await w(500);await p.locator('.rgain [data-r="0"]').click();await w(600);await ferme(p);
const v0=await S(()=>T.nidVie());await etoile();await but('Améliorer').click();await w(400);await shot(p,'4-etoile');ok('etoile',await S(()=>T.S.star[0]===1&&T.S.seal===0));ok('gardienSuit',await S(()=>T.nidVie())>v0);await ferme(p);
// Une saison commencée avant la 0.78 : les gardiens déjà battus sont payés une seule fois
await S(()=>{T.closeSheet();delete T.S.sg;T.S.nv=4;T.saisonQuitte()});await w(1800);await ferme(p);ok('normal',await S(()=>!T.SAI.on)&&await main()===m0);
await S(()=>T.saisonEntre());await p.waitForFunction(()=>T.SAI.on);await w(1700);for(let i=0;i<4&&!/Des sceaux pour toi/.test(await p.locator('#modal').innerText());i++){await p.locator('#modal button').last().click();await w(300)}
ok('rattrapage',/\+40/.test(await p.locator('#modal').innerText())&&await S(()=>T.S.seal===40));await shot(p,'5-rattrapage');await ferme(p);
await S(()=>T.saisonQuitte());await w(1700);await ferme(p);await S(()=>T.saisonEntre());await p.waitForFunction(()=>T.SAI.on);await w(1500);ok('uneFois',await S(()=>T.S.seal===40));await ferme(p);
// En anglais, rien ne reste en français
const fr=await S(()=>{const l=['Chaque gardien battu donne 10 sceaux, jusqu\'à 3 fois par jour.','Gardien battu : +10 sceaux','+10 sceaux','Pas assez de sceaux : bats le gardien de la saison','Voir mes défis','Chaque victoire donne aussi 10 sceaux, pour les étoiles de tes armes.','Des sceaux pour toi','Le gardien de la saison donne maintenant 10 sceaux à chaque victoire. Ceux que tu as déjà battus comptent aussi.','Ils paient les étoiles, dans l\'écran des armes.','En saison, chaque gardien battu donne 10 sceaux, jusqu\'à 3 fois par jour. Ils paient les étoiles de tes armes. Les gardiens que tu as déjà battus comptent aussi.'];T.setLang('en');const r=l.map(T.tr);T.setLang('fr');return r.filter(x=>/sceau|gardien|défis|étoile/.test(x))});ok('anglais',!fr.length,fr);
ok('erreurs',!errs.length,errs);console.log(JSON.stringify(R));console.log(ko?'ÉCHECS '+ko:'TOUT PASSE');await b.close();process.exit(ko?1:0);
