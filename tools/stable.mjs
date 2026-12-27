// Vérifie que l'écran ne bouge pas et que les pandas se déplacent sans à-coups pendant le tir.
// Usage : node tools/stable.mjs <dossier>
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium,devices}=createRequire('/')('playwright');const out=process.argv[2]||'/tmp/bb3';mkdirSync(out,{recursive:true});
const url='file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1';
const b=await chromium.launch(),errs=[],c=await b.newContext({...devices['iPhone 13'],locale:'fr-BE',deviceScaleFactor:1.5}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(url);await p.waitForSelector('#boot',{state:'detached'});
await p.evaluate(()=>{const S=T.S;Object.assign(S,{s:21,max:25,tuto:3,taps:99,tuto4:1});['riz_5','patate_7','fusee_9','sarbacane_3'].forEach(T.giveWeapon);S.eq=['patate_7','riz_5','fusee_9','sarbacane_3'];S.wear=['classique','chef','ninja','gardien'];S.pets={5:1,10:1,7:1};S.petEq=[5,10,7];T.RULES.hp=()=>1e30;T.syncSquad();T.startStage();T.G.thiefIn=999});
await p.waitForTimeout(6500);
const r=await p.evaluate(async()=>{
  const D=CanvasRenderingContext2D.prototype,sT=D.setTransform,log={mats:new Set(),pos:{},ang:new Set()},cv=document.querySelector('#c');
  D.setTransform=function(...a){if(this.canvas===cv)log.mats.add(a.map(x=>Math.round(x*100)/100).join());return sT.apply(this,a)};
  const dI=D.drawImage;D.drawImage=function(...a){if(this.canvas===cv&&a.length===5&&(a[1]===-144||a[1]===-110)){const m=this.getTransform();if(a[1]===-144){const k=[...T.G.pandas].map(x=>x.i).length;(log.pos[a[0].id||(a[0].id='p'+Math.random())]??=[]).push([m.e,m.f,m.b])}else log.ang.add(Math.round(m.b*1000))}return dI.apply(this,a)};
  await new Promise(r=>setTimeout(r,2500));D.setTransform=sT;D.drawImage=dI;
  // Déplacement total (la bande vit) et à-coups d'une image à l'autre (elle ne tremble pas), en points d'écran
  const k=T.R.dpr,q=Object.values(log.pos),span=l=>(Math.max(...l)-Math.min(...l))/k;
  const saut=l=>{const v=l.slice(1).map((x,i)=>Math.hypot(x[0]-l[i][0],x[1]-l[i][1])/k).sort((a,b)=>a-b);return +v[Math.floor(v.length*.98)].toFixed(2)};
  return {matricesEcran:log.mats.size,trajet:q.map(l=>[0,1].map(i=>Math.round(span(l.map(x=>x[i]))))),sautMax98:q.map(saut),inclinaison:q.map(l=>+span(l.map(x=>x[2])).toFixed(3)),anglesArmes:log.ang.size};
});
for(let i=0;i<4;i++,await p.waitForTimeout(900))await p.screenshot({path:join(out,'s'+i+'.jpg'),type:'jpeg',quality:88});
console.log(JSON.stringify(r),'erreurs :',errs);await b.close();
