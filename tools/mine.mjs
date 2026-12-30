// La première mine, jouée par les vrais boutons : le jade annoncé est-il bien dans la réserve, à l'écran et dans la sauvegarde ? Usage : node tools/mine.mjs [dossier]
import {createRequire} from 'node:module';const {chromium}=createRequire('/')('playwright'),b=await chromium.launch(),out=process.argv[2]||'/tmp',E=[];
const p=await (await b.newContext({viewport:{width:1366,height:650},locale:'fr-BE'})).newPage();p.on('pageerror',e=>E.push(e.message));
await p.goto(new URL('../dist/index.html?test=1',import.meta.url).href);await p.waitForSelector('#boot',{state:'detached',timeout:30000});
await p.evaluate(()=>{const S=T.S;S.g.skip=1;S.g.on=0;S.tuto=5;S.jade=S.jv=37;S.s=S.max=10;S.lv={p:40,v:20,r:9};S.open=T.NEWS.filter(n=>n[1]<=10).map(n=>n[0]);S.nwT=0;for(const k of T.STEPS)S.tu[k[0]]=1;T.startStage()});await p.waitForTimeout(800);
const lu=()=>p.evaluate(()=>({mode:T.G.mode,S:T.S.jade,gagne:T.G.dug,ecran:document.querySelector('#pj span').textContent,visible:document.querySelector('#pj').offsetWidth>0,garde:JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/"jade"/.test(localStorage.getItem(k)))||'x')||'{}').jade}));
console.log('avant',await lu());await p.evaluate(()=>T.openSheet('mine'));await p.waitForTimeout(500);await p.click('[data-a=mine]');
for(let i=0;i<6;i++){await p.waitForTimeout(5000);console.log((i+1)*5+' s',await lu())}await p.screenshot({path:out+'/mine1.png'});
await p.waitForFunction(()=>T.G.over,null,{timeout:120000});await p.waitForTimeout(1600);console.log('fin',await lu());await p.screenshot({path:out+'/mine2.png'});
await p.locator('#modal.on .btn').last().click();await p.waitForTimeout(1200);console.log('retour',await lu());await p.screenshot({path:out+'/mine3.png'});
await p.reload();await p.waitForSelector('#boot',{state:'detached',timeout:30000});await p.waitForTimeout(800);console.log('après rechargement',await lu(),E);
await p.evaluate(()=>{T.S.jade+=100;T.S.jv+=100;T.S.crateAt=Date.now()+1e6;T.openSheet('armes')});await p.waitForTimeout(400);await p.click('[data-a=crate]');await p.waitForTimeout(500);await p.screenshot({path:out+'/mine4.png'});await p.waitForTimeout(500);
await p.evaluate(()=>T.closeSheet());await p.click('#pj');await p.waitForTimeout(500);await p.screenshot({path:out+'/mine5.png'});const J=await p.evaluate(()=>T.S.jl.map(l=>l.slice(1)));console.log(JSON.stringify(J));
if(!J.some(l=>l[1]==='mine'&&l[0]>50)||!J.some(l=>l[1]==='arme'&&l[0]===-100))E.push('historique');
await p.evaluate(()=>{document.querySelector('#modal').classList.remove('on');T.setLang('en');for(const w of ['jouer','chasse','voleur','boss','mission','cadeau','passe','titan','pagode','eveil','equipe','plat','copain','skin','echange','autre'])T.S.jl.push([Date.now(),1,w,1]);document.querySelector('#pj').click()});await p.waitForTimeout(400);await p.screenshot({path:out+'/mine6.png'});console.log('textes manquants',await p.evaluate(()=>[...T.MISS]),E);if(E.length)process.exitCode=1;await b.close();
