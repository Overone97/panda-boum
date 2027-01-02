// Saison classée : entrée, sortie, sauvegardes séparées, rangs, Nid du Phénix, Panda Doré, niveau, textes anglais. node tools/classee.mjs [dossier]
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright'),out=process.argv[2]||'/tmp/classee',url='file://'+fileURLToPath(new URL('../dist/index.html',import.meta.url))+'?test=1&saison=1';mkdirSync(out,{recursive:true});
const b=await chromium.launch(),errs=[],R={};let ko=0;const ok=(n,v,x)=>{R[n]=v;if(!v){ko++;console.log('ÉCHEC',n,x??'')}};
const cx=async()=>{const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1.5,locale:'fr-BE'}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,300)));p.on('console',m=>m.type()==='error'&&!/ERR_|CORS|Failed to load/.test(m.text())&&errs.push(m.text().slice(0,200)));return p};
const ready=p=>p.waitForSelector('#boot',{state:'detached',timeout:30000}),shot=(p,n)=>p.screenshot({path:`${out}/${n}.jpg`,type:'jpeg',quality:88});
const ferme=async p=>{for(let i=0;i<9;i++){if(!await p.evaluate(()=>document.querySelector('#modal').classList.contains('on')))return;await p.waitForTimeout(150);await p.evaluate(()=>{const l=[...document.querySelectorAll('#modal [data-i]')];l[l.length-1].click()})}};
const p=await cx();await p.goto(url);await ready(p);
await p.evaluate(()=>{const S=T.S;Object.assign(S,{s:61,max:62,tuto:99,taps:99,don:1,gold:1e9,jade:140,g:{on:0,v:{},n:{}},allyOn:false,cx:4000,cxg:0});S.opt.sansP=true;S.wear=['midas','samourai','ninja','sushi'];S.skins=['classique','midas','samourai','ninja','sushi'];S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;S.eq=['patate_6','jaderay_5','fusee_5','riz_5'];S.inv={};for(const k of S.eq)S.inv[k]=1;T.save()});
await p.evaluate(()=>T.box.set('ouvu',1));await p.reload();await ready(p);await p.waitForSelector('#modal.on',{timeout:15000});await p.waitForTimeout(500);ok('niveauDepart',(await p.locator('#modal').innerText()).includes('niveau de compte'));await shot(p,'0-niveau');await ferme(p);
await p.locator('#b-sai').click();await p.waitForTimeout(700);await shot(p,'1-saison-avant');
const av=await p.evaluate(()=>JSON.stringify([T.S.max,T.S.eq,T.S.jade,T.S.gold>0]));
await p.locator('[data-a=saientre]').click();await p.waitForTimeout(900);await shot(p,'2-debut');await ferme(p);
ok('partieNeuve',await p.evaluate(()=>T.SAI.on&&T.S.max===0&&T.S.jade===0&&T.S.eq[1]===null&&T.perma()<1.6),await p.evaluate(()=>[T.S.max,T.S.jade,T.perma()]));
ok('normaleIntacte',av===await p.evaluate(()=>{const m=JSON.parse(localStorage.getItem('panda-boum.save'));return JSON.stringify([m.max,m.eq,m.jade,m.gold>0])}));
await p.waitForTimeout(6500);await shot(p,'3-jeu');
ok('boutons',await p.evaluate(()=>['#b-combats','#b-boost','#suite'].every(s=>!document.querySelector(s).offsetWidth)&&['#b-nid','#b-menu','#b-renfort'].every(s=>!!document.querySelector(s).offsetWidth)));
ok('raidFerme',await p.evaluate(()=>{T.openSheet('raid');return T.UI.sheet===null}));
await p.evaluate(()=>T.openSheet('armes'));await p.waitForTimeout(500);await shot(p,'4-armes');await p.evaluate(()=>T.closeSheet());
ok('brigadeDeBase',await p.evaluate(()=>T.S.wear.every(w=>w==='classique')&&T.SAI.main.wear[0]==='midas'));
// Gardien sans tour, puis avec
await p.evaluate(()=>{T.openSheet('saison')});await p.waitForTimeout(300);await p.evaluate(()=>T.ACT.nid());ok('gardienFerme',await p.evaluate(()=>T.G.mode==='stage'));
await p.evaluate(()=>T.ACT.essrang());await p.waitForTimeout(1000);await shot(p,'5-bronze');ok('bronze',await p.evaluate(()=>T.SAI.main.jade===240&&T.S.jade%50===0),await p.evaluate(()=>[T.SAI.main.jade,T.S.jade]));await ferme(p);
await p.evaluate(()=>T.ACT.essrang());await p.waitForTimeout(500);await ferme(p);await p.evaluate(()=>T.ACT.essrang());await p.waitForTimeout(1200);await shot(p,'6-or');await ferme(p);
ok('tenue',await p.evaluate(()=>T.SAI.main.ten.includes('phenix')&&T.S.tenue==='phenix'&&T.SAI.main.deco.includes('saison')));
await p.evaluate(()=>{T.S.eq=['patate_4','jaderay_4','riz_4','fusee_4'];T.S.inv={};for(const k of T.S.eq)T.S.inv[k]=1;T.startStage();T.ACT.essmiss();T.openSheet('saison')});await p.waitForTimeout(700);await shot(p,'7-saison');
ok('tours',await p.evaluate(()=>T.toursM().n===3&&T.toursM().l.length===3));await p.locator('[data-a=roueinfo]').first().click();await p.waitForTimeout(400);await shot(p,'7b-chances');await ferme(p);
await p.locator('[data-a=nid]').click();await p.waitForTimeout(3500);await shot(p,'8-gardien');ok('gardien',await p.evaluate(()=>T.G.nid&&T.toursM().n===3));
const vie=await p.evaluate(()=>T.nidVie());await p.evaluate(()=>document.querySelector('#exit').click());await p.waitForTimeout(700);await shot(p,'8b-defaite');ok('defaite',await p.evaluate(v=>T.toursM().n===3&&Math.abs(T.nidVie()/v-.7)<.01,vie));await ferme(p);await p.waitForTimeout(500);
const t0=Date.now(),j0=await p.evaluate(()=>T.S.jade);await p.evaluate(()=>T.ACT.nid());await p.waitForFunction(()=>T.ROU.on,null,{timeout:60000});R.dureeGardien=Math.round((Date.now()-t0)/1000);await p.waitForTimeout(700);await shot(p,'9-roue');
ok('tourDepense',await p.evaluate(j=>T.toursM().n===2&&!!T.toursM().sp&&T.S.jade===j+50&&T.S.seal===10,j0));
await p.locator('#rtour').click();await p.waitForTimeout(2200);await shot(p,'9b-tourne');await p.waitForSelector('.rgain',{timeout:12000});await p.waitForTimeout(500);await shot(p,'9c-lot');
ok('lot',await p.evaluate(()=>{const d=(((-T.ROU.a)%360)+360)%360,w=43,c=T.partA(T.ROU.i);return T.ROU.i>=0&&T.ROU.i<8&&Math.abs(d-c)<w/2&&T.toursM().sp===null}),await p.evaluate(()=>[T.ROU.a,T.ROU.i]));
await p.locator('.rgain [data-r="0"]').click();ok('roueFermee',await p.locator('#roue').count()===0);
await p.evaluate(()=>{T.ACT.essdore();T.ACT.nid()});await p.waitForTimeout(3500);await p.evaluate(()=>{T.G.nid&&T.hitBoss()});await p.waitForFunction(()=>T.ROU.on);await p.waitForTimeout(400);await p.locator('#rtour').click();await p.waitForSelector('#roue.lum',{timeout:15000});await p.waitForTimeout(3200);await shot(p,'10-dore');
ok('dore',await p.evaluate(()=>!!T.SAI.main.dore&&T.S.orS===true));await p.locator('#roue button').click();await p.waitForTimeout(3500);await shot(p,'11-suivi');
await p.waitForFunction(()=>{const R=T.R||0;return !R||R.orT>.1},null,{timeout:15000}).catch(()=>{});await shot(p,'11b-eclair');
await p.evaluate(()=>T.ACT.essann());await p.waitForTimeout(900);await shot(p,'12-annonce');ok('annonce',await p.locator('#ann').count()===1);
// Fermé en pleine saison : reprise proposée
await p.evaluate(()=>T.save());const mx=await p.evaluate(()=>T.S.max);await p.reload();await ready(p);await p.waitForTimeout(800);ok('retourNormal',await p.evaluate(()=>!T.SAI.on&&T.S.max===62));await shot(p,'13-reprendre');
await p.locator('#modal button',{hasText:'Y retourner'}).click();await p.waitForTimeout(900);await ferme(p);ok('reprise',await p.evaluate(m=>T.SAI.on&&T.S.max===m,mx));
await p.evaluate(()=>T.openSheet('chef'));await p.waitForTimeout(600);await shot(p,'14-chef');
await p.evaluate(()=>T.openSheet('renaissance'));await p.waitForTimeout(500);await shot(p,'15-renaitre');await p.evaluate(()=>T.closeSheet());
await p.evaluate(()=>T.saisonQuitte());await p.waitForTimeout(700);await ferme(p);ok('quitte',await p.evaluate(()=>!T.SAI.on&&T.S.max===62&&T.S.tenue==='phenix'&&!!document.querySelector('#b-menu').offsetWidth));await p.waitForTimeout(3000);await shot(p,'16-normal');
// Fin de saison
await p.evaluate(()=>{const r=T.box.get('saison');r.end=Date.now()/1000-5;r.k=r.d.sk='vieille';T.box.set('saison',r)});await p.reload();await ready(p);await p.waitForTimeout(700);ok('bilan',(await p.locator('#modal').innerText()).includes('terminée')&&await p.evaluate(()=>T.S.rel.vieille>=2&&T.relBonus()>.3),await p.evaluate(()=>T.S.rel));await shot(p,'17-bilan');await ferme(p);ok('bilanUneFois',await p.evaluate(()=>T.box.get('saison')===null));
// Anglais
await p.evaluate(()=>{T.setLang('en');T.MISS.clear();T.openSheet('saison');T.openSheet('chef');T.ACT.rangs()});await p.waitForTimeout(400);await ferme(p);await p.evaluate(()=>{window.__m=T.S.max});for(const m of [3,60,300]){await p.evaluate(m=>{T.S.max=m;T.ACT.roueinfo()},m);await p.waitForTimeout(250);await shot(p,'7c-lots-rang'+m);await ferme(p)}await p.evaluate(()=>{T.S.max=window.__m});
await p.evaluate(async()=>{T.openSheet('saison');T.saisonEntre()});await p.waitForTimeout(800);await ferme(p);
for(let i=0;i<7;i++){await p.evaluate(()=>T.ACT.essrang());await p.waitForTimeout(250);await ferme(p)}
await p.evaluate(()=>{T.ACT.essmiss();T.openSheet('saison');T.openSheet('chef');T.openSheet('renaissance');T.openSheet('reglages');T.hud(true)});await p.waitForTimeout(400);
await p.evaluate(()=>{T.closeSheet();T.SAI.main.dore=null;T.ACT.essdore();T.ACT.nid()});await p.waitForTimeout(3000);await p.evaluate(()=>{T.hud(true);T.hitBoss()});await p.waitForFunction(()=>T.ROU.on);await p.waitForTimeout(300);await shot(p,'18-anglais');await p.locator('#rtour').click();await p.waitForSelector('#roue.lum',{timeout:15000});await p.locator('#roue button').click();await p.waitForTimeout(400);await p.evaluate(()=>{T.ACT.essfin()});await p.waitForTimeout(500);await shot(p,'19-relique');await ferme(p);
R.manquants=await p.evaluate(()=>[...T.MISS]);ok('anglais',!R.manquants.length);ok('erreurs',!errs.length,errs);
console.log(JSON.stringify(R,null,1),errs);await b.close();process.exit(ko?1:0);
