// Boutique à blanc : cachée aux joueurs, essai sur une copie, prix, effets, pubs, équilibre. Usage : node tools/build.mjs && node tools/boutique.mjs [dossier] [langue]
import {createRequire} from 'node:module';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';import fs from 'node:fs';
const {chromium}=createRequire('/')('playwright'),b=await chromium.launch(),er=[],R={},out=process.argv[2]||'/tmp/bou',loc=process.argv[3]||'fr-BE';fs.mkdirSync(out,{recursive:true});
const p=await (await b.newContext({viewport:{width:440,height:956},locale:loc,deviceScaleFactor:+process.env.DPR||1})).newPage();p.on('pageerror',e=>er.push(e.message));
await p.goto('file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1&boutique=1');await p.waitForSelector('#boot',{state:'detached',timeout:30000});
const st=(f,a)=>p.evaluate(f,a),vue=async n=>{await p.waitForTimeout(350);await p.screenshot({path:`${out}/${n}.png`})},clic=async s=>{await p.locator(s).first().click({force:true});await p.waitForTimeout(250)};
const btn=i=>clic(`#modal [data-i="${i}"]`);
await st(()=>{const S=T.S;Object.assign(S,{s:23,max:24,farm:true,tuto:99,taps:99,don:1,crateAt:Date.now()+1e7,gps:5e6,gold:1e9,jade:50,seal:3});S.g={...S.g,on:0};S.opt.veille=0;S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;T.syncSquad();T.startStage();T.save()});
let avant=await st(()=>localStorage.getItem('panda-boum.save'));
R.cachee=await st(()=>getComputedStyle(document.querySelector('#b-boutique')).display==='none'&&T.autoMergeOpen()&&!T.sansHasard());
R.pourTous=await st(()=>{const c=JSON.stringify([T.S.inv,T.S.bag,T.S.jade,T.S.disc]),f=T.S.fam;T.S.jade=999;T.S.fam='baguettes';const k=T.openCrate(false),m=(T.giveWeapon('riz_0'),T.giveWeapon('patate_0'),T.merge('riz_0','patate_0'));[T.S.inv,T.S.bag,T.S.jade,T.S.disc]=JSON.parse(c);T.S.fam=f;return k.k==='baguettes_0'&&m==='riz_1'});
await st(()=>T.openSheet('reglages'));await p.waitForTimeout(300);R.entree=await p.locator('[data-a=essaibou]').count()===1;await clic('[data-a=essaibou]');await p.waitForTimeout(600);
// La partie est rangée à l'entrée, puis plus rien n'y est écrit
avant=await st(()=>localStorage.getItem('panda-boum.save'));await vue('1-retour');const or=await st(()=>T.S.gold);R.niveaux=await p.locator('.retour div').count()>0;await btn(0);R.fausse=(await p.locator('#pubn').count())===1;await vue('2-pub');await p.waitForTimeout(5600);await vue('2b-double');await btn(1);R.double=await st(or=>T.S.gold>or*1.0001,or);R.uneFois=await st(()=>T.S.bou.pub.join()==='hors');
await p.waitForTimeout(300);R.ouverte=await st(()=>T.UI.sheet==='boutique');await vue('3-legendes');
// Un skin acheté se porte, son bonus dort, puis s'allume à son étape
const b0=await st(()=>T.skinBonus());await clic('[data-a=btab][data-v="4"]');await vue('4-legendes');await clic('[data-a=bskin][data-v=celeste]');await vue('5-achat');await btn(0);await vue('6-merci');await btn(0);
R.porte=await st(()=>T.S.wear.includes('celeste')&&T.S.skins.includes('celeste'));R.dort=await st(b0=>T.skinBonus()===b0,b0);
R.eveil=await st(()=>{const m=T.S.max;T.S.max=T.EVEILSKIN[4];const x=T.skinBonus();T.S.max=m;return x>=70});
await clic('[data-a=btab][data-v="2"]');await vue('7-aventuriers');await clic('[data-a=btab][data-v="0"]');await vue('8-packs');
// Boost ×4 contre une pub, et pub automatique une partie de « Jouer » sur trois
await st(()=>T.openSheet('boost'));await p.waitForTimeout(300);await vue('14-boost');await clic('[data-a=pub][data-v=x4]');await p.waitForTimeout(5600);R.x4=await st(()=>T.x4On());await vue('15-boost4');
R.auto=[];for(let i=0;i<4;i++){await st(()=>{T.closeSheet();document.querySelector('#modal').classList.remove('on');T.startArena(1);T.G.timer=.01});await p.waitForTimeout(1100);const v=await p.locator('#pubn').count()===1;R.auto.push(v);if(v){await vue('16-pub-auto');await p.waitForTimeout(5200);await btn(0)}await p.waitForTimeout(200);await vue('17-apres');await btn(0)}
R.auto=R.auto.join()==='false,false,true,false';await st(()=>{T.startStage();T.openSheet('boutique')});await p.waitForTimeout(300);
// Doubler le gain : arène gagnée, puis fermer la pub sans la voir (le résultat revient), puis la regarder
R.double={};for(const [k,o,c] of [['arena',{win:true,jade:53,n:1,first:true},{jade:53}],['mine',{win:true,jade:58,gold:1000,n:2},{jade:58,gold:1000}],['raid',{win:true,won:1,lvl:2,seal:2,left:.5},{seal:2}],['hunt',{amber:3,jade:4,wave:3,won:2},{amber:3,jade:4}]]){
  await st(()=>{T.S.bou.conf=false;T.S.bou.parties=0;T.closeSheet()});
  await st(([k,o])=>{T.G.mode==='stage'||T.startStage();window.av={...T.S};T.overModal({kind:k,...o})},[k,o]);await p.waitForTimeout(200);await vue('18-double-'+k);
  if(k==='arena'){await btn(0);await p.waitForTimeout(1200);await btn(0);await p.waitForTimeout(200);R.revient=await p.locator('#modal button.v').count()===1}
  await btn(0);await p.waitForTimeout(5400);const d=await st(c=>Object.entries(c).every(([k,n])=>T.S[k]-window.av[k]>=n&&(k==='gold'||T.S[k]-window.av[k]===n)),c);
  await st(([k,o])=>T.overModal({kind:k,...o}),[k,o]);await p.waitForTimeout(150);const une=await p.locator('#modal button.v').count()===0;R.double[k]=d&&une;await st(()=>{document.querySelector('#modal').classList.remove('on');T.startStage()});
}
R.double=JSON.stringify(R.double)==='{"arena":true,"mine":true,"raid":true,"hunt":true}'||R.double;await st(()=>T.openSheet('boutique'));await p.waitForTimeout(300);
R.fusionFermee=await st(()=>!T.autoMergeOpen());await vue('8-packs');
// Chaque pack : prix annoncé, effet réel, une seule fois. « Zéro pub » coûte moins cher après « Sans pub forcée »
const achatPack=async k=>{await clic(`[data-a=bpack][data-v=${k}]`);await vue('pack-'+k);await btn(0);await btn(0)};
R.autoFermee=await st(()=>!T.autoUpOpen());await st(()=>T.openSheet('auto'));await vue('19-auto');await clic('[data-a=pub][data-v=auto]');await p.waitForTimeout(5600);R.autoPub=await st(()=>T.autoUpOpen()&&T.S.autoUp);await st(()=>{T.S.bou.autoT=0;T.openSheet('auto')});R.auto2=await p.locator('[data-a=pub][data-v=auto]').count()===1;await clic('[data-a=pub][data-v=auto]');await p.waitForTimeout(5600);await st(()=>{T.S.bou.autoT=0;T.openSheet('auto')});R.auto2=R.auto2&&await p.locator('[data-a=pub][data-v=auto]').count()===0;await vue('19-auto-fini');await st(()=>{T.S.bou.autoT=0;T.openSheet('boutique')});
R.prixZero=(await p.locator('[data-a=bpack][data-v=conf]').innerText()).includes('9');await achatPack('force');R.force=await st(()=>{T.S.bou.parties=9;return !T.pubDue()});R.prixSuite=(await p.locator('[data-a=bpack][data-v=conf]').innerText()).replace(',','.').includes('6.99');
await st(()=>{T.S.bou.x4=0});R.x4avant=await st(()=>!T.x4On());await achatPack('x4p');R.x4p=await st(()=>T.x4On()&&T.S.bou.x4===0);await achatPack('autop');R.autop=await st(()=>T.autoUpOpen()&&T.autoMergeOpen());await achatPack('conf');R.zero=await p.locator('[data-a=bpack]').count()===0;

await clic('[data-a=bultra]');await btn(0);await btn(0);R.ultra=await st(()=>T.S.ultra===1);R.unParSemaine=await p.locator('[data-a=bultra]').count()===0;
await clic('[data-a=bpasse]');await btn(0);await btn(0);R.passe=await st(()=>T.S.pass.pay);await vue('9-packs-achetes');
R.sansJade=await st(()=>!T.PASSP.some(([t])=>['jade','ambre','sceau'].includes(t)));
await st(()=>{T.S.pass.xp=1e5;T.openSheet('passe')});await vue('10-passe');
R.deco=await st(()=>{const n=T.S.deco.length+T.S.shard;const i=T.PASSP.findIndex(x=>x[0]==='deco');T.ACT.pass(i+',1');return T.S.deco.length+T.S.shard>n});
for(const [k,c,max] of [['mine','mineN',2],['raid','raidN',3],['arene','arenaN',3]]){await st(([c,m])=>{T.S[c]=m;T.S.arena=4;T.S.bou.conf=false},[c,max]);await st(k=>T.openSheet(k),k);await vue('pub-'+k);
  await st(()=>{T.S.bou.conf=true});await st(k=>T.ACT.pub(k),k);R['pub_'+k]=await st(([c,m])=>T.S[c]===m-1,[c,max])&&await p.locator('[data-a=pub]').count()===0}
await st(()=>{T.S.bou.conf=false;T.openSheet('renaissance')});await vue('11-renaitre');await st(()=>T.closeSheet());await vue('12-jeu');await st(()=>T.showGroup('menu'));await vue('13-menu');
// Sans hasard : la famille choisie est celle reçue, la fusion garde la première, plats et compagnons en jade ont un palier fixe, le jade s'achète
await st(()=>{T.S.jade=9999;T.S.fish=[];T.S.inv={sarbacane_0:1};T.S.bag=[];T.UI.view='inv';T.openSheet('armes')});await p.waitForTimeout(300);await vue('20-armes');await clic('[data-a=view][data-v=fam]');await vue('21-familles');await clic('[data-a=fam][data-v=riz]');
R.choix=await st(()=>{let ok=true;for(let i=0;i<8;i++)ok=T.openCrate(false).k==='riz_0'&&ok;return ok&&T.S.inv.riz_0===8});
R.fusion=await st(()=>{let ok=true;for(let i=0;i<4;i++){T.giveWeapon('patate_0');T.giveWeapon('riz_0');ok=T.merge('patate_0','riz_0')==='patate_1'&&ok}return ok});
R.fixe=await st(()=>{let ok=true;for(let i=0;i<12;i++)ok=T.drawDish(true).r===1&&T.drawPet('jade').r===0&&ok;return ok});await vue('22-arme-choisie');
await st(()=>{T.UI.bt=1;T.openSheet('boutique')});await vue('23-jade');const j0=await st(()=>T.S.jade);await clic('[data-a=bjade][data-v=j2]');await btn(0);await btn(0);R.jade=await st(j=>T.S.jade===j+700,j0);await st(()=>T.openSheet('cuisine'));await vue('24-cuisine');await st(()=>T.openSheet('amis'));await vue('25-compagnons');
R.copie=await st(a=>localStorage.getItem('panda-boum.save')===a,avant);R.textes=(await st(()=>[...T.MISS])).join(' / ')||true;
await clic('#bouq');await p.waitForTimeout(800);await p.waitForSelector('#boot',{state:'detached',timeout:30000});R.sortie=await st(()=>!T.S.skins.includes('celeste')&&!T.S.pass.pay&&!T.BOU.on);
console.log(R,er);await b.close();process.exit(er.length||Object.values(R).some(v=>v!==true)?1:0);
