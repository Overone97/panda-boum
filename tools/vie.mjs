// Combats vivants : écrasement, morceaux, entrée des boss, objectif, appel du Boost. Usage : node tools/build.mjs && node tools/vie.mjs [dossier]
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright'),out=process.argv[2]||'/tmp/vie';mkdirSync(out,{recursive:true});const b=await chromium.launch(),errs=[],R={};
const p=await (await b.newContext({viewport:{width:440,height:894},hasTouch:true,isMobile:true,deviceScaleFactor:1.5,locale:'fr-BE'})).newPage();p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.goto('file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1');await p.waitForSelector('#boot',{state:'detached',timeout:30000});
const ok=(n,v)=>{R[n]=v;if(!v)errs.push('raté : '+n)},pic=n=>p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:85});
await p.evaluate(()=>{const S=T.S;Object.assign(S,{s:33,max:34,farm:true,tuto:99,taps:99,don:1,hunt:10,huntW:10,crateAt:Date.now()+1e7});S.opt.veille=0;S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;S.eq=['patate_4','riz_4'];for(const k of S.eq)S.inv[k]=1;T.syncSquad();T.RULES.bossHp=()=>1e9;T.RULES.raidHp=()=>1e9;T.startStage();document.querySelector('#modal').classList.remove('on')});
await p.evaluate(()=>{T.S.bossVus=[]});await p.waitForTimeout(900);ok('force',/^Force contre le Kraken : \d+ %$/.test(await p.textContent('#but')));ok('fusee',await p.evaluate(()=>document.querySelector('#b-boost').classList.contains('fort')));
await p.evaluate(()=>{T.S.boost.p=Date.now()+1e5;T.hud(true)});ok('fuseeCalme',await p.evaluate(()=>!document.querySelector('#b-boost').classList.contains('appel')));
// L'entrée arrête le combat, puis le rend intact
await p.click('#bossbtn');await p.waitForTimeout(1300);await pic('entree');const a=await p.evaluate(()=>[!!T.R.intro,T.G.timer,T.G.trees[0].hp===T.G.trees[0].max]);ok('entree',a[0]&&a[1]>29.8&&a[2]);await p.waitForTimeout(1600);ok('entreeFinie',await p.evaluate(()=>!T.R.intro));
// Toucher passe la scène, sans compter comme un tir
await p.evaluate(()=>{T.S.bossVus=[];T.R.banner=null;T.startStage()});await p.waitForTimeout(700);const taps=await p.evaluate(()=>T.S.taps);await p.touchscreen.tap(220,560);await p.waitForTimeout(450);ok('passer',await p.evaluate(n=>!T.R.intro&&T.S.taps===n,taps));
// Une seule fois par boss ; un joueur avancé ne revoit pas ceux qu'il a déjà battus
await p.evaluate(()=>{T.R.banner=null;T.startStage()});await p.waitForTimeout(300);ok('uneFois',await p.evaluate(()=>!T.R.intro&&!T.R.banner));
ok('dejaVus',await p.evaluate(async()=>{delete T.S.bossVus;T.S.s=29;T.S.farm=false;T.startStage();await new Promise(r=>setTimeout(r,300));return !T.R.intro&&T.S.bossVus.length>=6&&!T.S.bossVus.includes('b_kraken')}));
for(const [k,f] of [['raid',"T.startRaid()"],['eveil',"T.startEveil(2)"],['chasse',"T.startHunt()"],['pagode',"T.S.pag.n=19;T.startPagode(0)"]]){await p.evaluate(f=>{T.S.bossVus=[];T.R.intro=null;(0,eval)(f)},f);await p.waitForTimeout(1200);ok('entree_'+k,await p.evaluate(()=>!!T.R.intro));await pic(k)}
await p.evaluate(()=>{T.R.intro=null;T.startStage();T.openSheet('skins')});await p.waitForTimeout(300);ok('panneauOuvert',await p.evaluate(()=>!T.R.intro));await p.evaluate(()=>T.closeSheet());
// Écrasement : au plus deux par seconde sous un tir continu ; morceaux à la mort
ok('gelee',await p.evaluate(()=>{T.startHunt();const G=T.G;G.trees.length=0;const t=T.addTree(G.cu+400,0,1e9,{mob:true,foe:'bambou',sp:0}),s=new Set();T.addTree(G.cu+4000,0,1e9,{mob:true,foe:'bambou',sp:0});for(let i=0;i<120;i++){T.hit(t,1);s.add(t.ht);T.step(1/60)}return s.size<=5&&s.size>=4}));
ok('morceaux',await p.evaluate(()=>{T.R.intro=null;T.G.events.length=0;T.R.parts.length=0;T.onEvent({t:'thief',u:T.G.cu,v:0,mob:1,foe:'spore'});const n=T.R.parts.filter(p=>p.k==='bout');return n.length>=6&&n.every(p=>p.n>=0&&p.n<64)}));
// Tous les objectifs, en anglais
await p.evaluate(()=>T.setLang('en'));R.en=[];for(let s=2;s<40;s++){await p.evaluate(s=>{T.S.s=s;T.S.max=40;T.S.farm=s%5===3&&s%2>0;T.R.intro=null;T.startStage();T.hud(true)},s);if(s>35||s<5)R.en.push(await p.textContent('#but'))}
R.manquants=await p.evaluate(()=>[...T.MISS]);if(R.manquants.length)errs.push('textes');console.log(JSON.stringify(R),'erreurs :',errs);await b.close();if(errs.length)process.exitCode=1;
