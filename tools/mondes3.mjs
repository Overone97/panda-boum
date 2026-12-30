// Vérifie les mondes 9 à 11, les embuscades et la morsure des dragons ; garde des captures.
// Usage : node tools/mondes3.mjs [dossier de sortie]
import {createRequire} from 'node:module';import {spawn} from 'node:child_process';import {mkdirSync} from 'node:fs';const {chromium}=createRequire('/')('playwright');
const out=process.argv[2]||'/tmp/m3';mkdirSync(out,{recursive:true});const port=8900+Math.floor(Math.random()*90),sv=spawn('python3',['-m','http.server',String(port),'-d','dist'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,900));
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),errs=[],p=await b.newPage({viewport:{width:440,height:956},deviceScaleFactor:1.5});p.on('pageerror',e=>errs.push(e.message));
await p.goto(`http://localhost:${port}/index.html?test=1`);await p.waitForSelector('#boot',{state:'detached',timeout:60000});
await p.evaluate(()=>{const S=T.S;T.moteur('gl');T.resize();S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;['patate_4','riz_4','fusee_4','sarbacane_4'].forEach(T.giveWeapon);S.eq=['patate_4','riz_4','fusee_4','sarbacane_4'];document.querySelector('#modal').classList.remove('on')});
const va=(s,pv)=>p.evaluate(([s,pv])=>{T.S.s=T.S.max=s;T.S.farm=false;T.startStage();for(const t of T.G.trees)t.hp=t.max=T.RULES.hp(s)*0+pv},[s,pv]);
const R={};
for(const [s,n] of [[40,'automne'],[45,'sucre'],[50,'rouages']]){
  await va(s,1e30);await p.waitForTimeout(4500);await p.screenshot({path:`${out}/${n}.png`});
  await va(s+2,1e30);R[n]=await p.evaluate(async()=>{const G=T.G;let mords=0,stun=0,min=1e9;for(let i=0;i<60*16;i++){for(const t of G.trees)t.hp=t.max;const av=G.trees.filter(t=>t.att!==undefined).length;T.step(1/60);if(G.trees.filter(t=>t.att!==undefined).length>av)mords++;stun+=G.events.filter(e=>e.t==='stun').length;G.events.length=0}return {dragons:G.trees.filter(t=>t.mob).length,morsures:mords,touches:stun,camera:Math.round(G.cam)}});
  for(let i=0;i<4;i++){await p.waitForTimeout(700);await p.screenshot({path:`${out}/${n}_emb${i}.png`})}
  await va(s+4,1e30);await p.waitForTimeout(4200);await p.screenshot({path:`${out}/${n}_boss.png`})}
console.log(R,'erreurs :',errs,'manquants :',await p.evaluate(()=>T.MISS?[...T.MISS]:0));await b.close();sv.kill();
