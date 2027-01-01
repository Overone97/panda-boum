// Saison : arbre des cartes, route du Phénix, rival, règle de la semaine, textes anglais. node tools/cartes.mjs [dossier]
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright'),out=process.argv[2]||'/tmp/cartes',url='file://'+fileURLToPath(new URL('../dist/index.html',import.meta.url))+'?test=1&saison=1';mkdirSync(out,{recursive:true});
const b=await chromium.launch(),errs=[],R={};let ko=0;const ok=(n,v,x)=>{R[n]=!!v;if(!v){ko++;console.log('ÉCHEC',n,JSON.stringify(x)??'')}};
const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1.5,locale:'fr-BE'}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,300)));
const E=(f,a)=>p.evaluate(f,a),s=n=>p.screenshot({path:`${out}/${n}.jpg`,type:'jpeg',quality:88});
await p.goto(url);await p.waitForSelector('#boot',{state:'detached',timeout:30000});
await E(()=>{const S=T.S;Object.assign(S,{s:61,max:62,tuto:99,taps:99,don:1,gold:1e9,jade:140,g:{on:0,v:{},n:{}},allyOn:false,cx:4000,cxg:20});S.opt.sansP=true;S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;S.eq=['patate_6','jaderay_5','fusee_5','riz_5'];S.inv={};for(const k of S.eq)S.inv[k]=S.disc[k]=1;T.save()});
const ferme=async()=>{for(let i=0;i<9;i++){if(!await E(()=>document.querySelector('#modal').classList.contains('on')))return;await p.waitForTimeout(700);await E(()=>{const l=[...document.querySelectorAll('#modal [data-i]')];l[l.length-1].click()})}};
await p.waitForTimeout(500);await ferme();await E(()=>{T.openSheet('saison');T.ACT.cartes()});await s('0-avant');const pn=await E(()=>T.perma());await E(()=>T.closeSheet());
await E(()=>T.saisonEntre());await p.waitForTimeout(800);await ferme();
ok('pasDeCarte',await E(()=>T.cartesDues()===0&&T.UI.sheet===null));
// Les règles de l'arbre : le même pour tous, 12 cartes tous les 4 mondes, autre saison = autre arbre
ok('arbre',await E(()=>{const l=[0,1,2,3].flatMap(n=>T.arbre(n,'x'));return new Set(l).size===12&&T.arbre(5,'x').join()===T.arbre(5,'x').join()&&[0,1,2,3].flatMap(n=>T.arbre(n,'y')).join()!==l.join()}));
// Un joueur déjà au monde 7 reçoit ses 6 cartes, proposées d'elles-mêmes
await E(()=>{Object.assign(T.S,{max:33,cut:2000,nv:2,rebirths:1});T.S.disc.patate_3=1});await p.waitForFunction(()=>T.UI.sheet==='cartes',null,{timeout:15000});await p.waitForTimeout(1200);await s('1-choix');
ok('rattrapage',await E(()=>T.cartesDues()===6));const o0=await E(()=>T.carteOffre());
for(let i=0;i<6;i++){await p.locator('.chc').nth([1,0,2,1,2,0][i]).click();await p.waitForTimeout(600)}
ok('choix',await E(o=>T.S.cl==='102120'&&T.cartesDues()===0&&T.UI.sheet===null&&T.S.ct[o[1]]===1,o0),await E(()=>[T.S.cl,T.UI.sheet,T.S.ct]));
ok('rival',await E(()=>T.rivFaits()===1&&T.S.jade>=150));
ok('plafond',await E(()=>{const S=T.S,cl=S.cl,ct=S.ct,m=S.max;S.ct={};const k=T.arbre(6)[0];S.max=35;S.ct[k]=5;const r=T.cartePrend(0)===false;for(const x of T.arbre(6))S.ct[x]=5;const j=S.jade,q=T.cartePrend(0)&&S.jade===j+100&&S.cl.endsWith('x');Object.assign(S,{cl,ct,max:m});return r&&q}));
await E(()=>{T.closeSheet();T.openSheet('saison')});await p.waitForTimeout(3500);await s('2-saison');
await p.locator('[data-a=route],[data-a=routep]').first().click();await E(()=>T.ACT.route());await p.waitForTimeout(500);await s('3-route');
for(let i=0;i<9;i++){await E(()=>T.ACT.routep());await p.waitForTimeout(100);if(i===3)await s('4-cadeau')}await ferme();
ok('route',await E(()=>T.S.ro===10&&T.S.cx2===2&&T.SAI.main.box>=2&&T.reprises()===2),await E(()=>[T.S.ro,T.S.cx2,T.SAI.main.box,T.S.rebirths]));
await E(()=>T.ACT.cartes());await p.waitForTimeout(400);await s('5-reprise');await p.locator('.ct.rep').first().click();await p.waitForTimeout(300);await s('6-detail');await p.locator('#modal .btn.g').click();
ok('reprise',await E(()=>T.S.cr.length===1&&T.reprises()===1&&Object.values(T.S.ct).reduce((a,b)=>a+b)===7),await E(()=>T.S.ct));
await E(()=>{T.ACT.versai();T.ACT.saiclass();T.ACT.sait('1')});await p.waitForTimeout(500);await p.locator('.row.cl').first().click();await p.waitForTimeout(400);await s('7-ami');ok('arbreAmi',await p.locator('.ct.pris').count()>3);
await E(()=>{T.ACT.versai()});
// La partie normale ne gagne aucune force ; les semaines
await E(()=>{T.closeSheet();T.saisonQuitte()});await p.waitForTimeout(700);await ferme();ok('normale',await E(v=>T.perma()===v&&T.cN('force')===0,pn));
ok('ouverture',await E(()=>{const S=T.S,k={m:S.max,f:S.flam,a:S.sai,r:T.SAI.run,x:S.mxAt,g:S.farm};S.flam=null;S.sai={};T.SAI.run=null;S.max=44;const a=!T.saiDroit();S.max=45;const d=T.saiDroit();S.farm=true;S.mxAt=Date.now()-1e6;const e=!T.stagne();S.mxAt=Date.now()-8e6;const f=T.stagne();Object.assign(S,{max:k.m,flam:k.f,sai:k.a,mxAt:k.x,farm:k.g});T.SAI.run=k.r;return a&&d&&e&&f}));
ok('semaines',await E(()=>T.semDe(-1)===null&&T.semDe(0)[0].includes('explosions')&&T.semDe(5)===T.semDe(0)&&T.SEMR.length===5));
await E(()=>T.saisonEntre());await p.waitForTimeout(700);await ferme();ok('retour',await E(()=>T.S.cl==='102120'&&T.S.cr.length===1));
// Un seul bouton, au même endroit, pour changer de partie ; la coupe reste le classement
{const pos=()=>E(()=>{const e=document.querySelector('#b-sai');return [e.offsetLeft,e.offsetTop].join()}),a=await pos();await p.locator('#b-coupe').click();await p.waitForTimeout(300);ok('coupeSaison',await E(()=>T.UI.sheet==='saiclass'));await E(()=>T.closeSheet());
await p.locator('#b-sai').click();await p.waitForTimeout(1900);await ferme();ok('versNormale',await E(()=>!T.SAI.on)&&Math.abs((await pos()).split(',')[1]-a.split(',')[1])<4,[a,await pos(),await E(()=>[T.SAI.on,T.G.mode,document.querySelector('#modal').innerText.slice(0,80)])]);await E(()=>T.showGroup('menu'));await p.locator('#b-rang').click();await p.waitForTimeout(300);await p.locator('[data-a=ftab][data-v="1"]').click();await p.waitForTimeout(300);ok('coupeNormale',await E(()=>T.UI.sheet==='rang'));await ferme();await E(()=>T.closeSheet());
await p.locator('#b-sai').click();await p.waitForTimeout(1900);await ferme();ok('versSaison',await E(()=>T.SAI.on))}
// Combat avec toutes les cartes au maximum : aucune erreur
await E(()=>{const S=T.S;for(const k in T.CARTES)S.ct[k]=5;S.eq=['patate_5','sarbacane_5','baguettes_5','fusee_5'];for(const k of S.eq)S.inv[k]=S.disc[k]=1;S.max=S.s=33;S.lv={p:90,v:90,r:90};T.syncSquad&&T.syncSquad();T.startStage()});await p.waitForTimeout(9000);await s('8-combat');
// Anglais
await E(()=>{T.closeSheet();T.setLang('en');T.MISS.clear();T.hud(true);T.openSheet('saiclass');T.S.ct=T.niveaux(T.S.cl,T.S.cr);T.openSheet('saison')});await p.waitForTimeout(400);await s('9-anglais');
await E(()=>{T.ACT.route();T.ACT.cartes();T.ACT.arbt();for(const k in T.CARTES)T.ACT.carten(k+'.2');T.ACT.arbreami('1');T.ACT.cartes();T.ACT.carte('0.0.1');T.S.max=55;T.ACT.cartes()});await p.waitForTimeout(300);await s('9b-anglais');await ferme();
await E(()=>{T.S.rv={p:1,st:60};T.S.rvw=0;T.openSheet('saison');T.S.max=61;T.routeTick();T.S.rvw=3;T.openSheet('saison');T.S.ro=29;T.S.max=90;T.ACT.route();T.ACT.routep();T.openSheet('saison');T.openSheet('cartes')});await p.waitForTimeout(300);await ferme();
await E(()=>{T.S.ro=3;T.ACT.routep();T.S.ro=0;T.UI.rouV=-1;T.S.cl='1021201201201201';T.closeSheet()});await p.waitForTimeout(1600);await ferme();await E(()=>{const n=Date.now;for(let i=0;i<5;i++){const t=1799017200e3+i*604800e3+1e7;Date.now=()=>t;T.openSheet('saison')}Date.now=n;T.ACT.saiferme();T.saisonQuitte();T.ACT.ouq();T.openSheet('infos');T.UI.info='astu';T.openSheet('infos')});await p.waitForTimeout(400);
R.manquants=await E(()=>[...T.MISS]);ok('anglais',!R.manquants.length);ok('erreurs',!errs.length,errs);
console.log(JSON.stringify(R,null,1));await b.close();process.exit(ko?1:0);
