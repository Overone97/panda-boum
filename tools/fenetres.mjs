// Une fenêtre ouverte reste ouverte tant que le joueur ne la ferme pas : groupes et panneaux, dans tous les modes. Usage : node tools/build.mjs && node tools/fenetres.mjs
import {createRequire} from 'node:module';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright'),b=await chromium.launch(),errs=[],R={};
const p=await (await b.newContext({viewport:{width:440,height:894},hasTouch:true,isMobile:true,locale:'fr-BE'})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1');await p.waitForSelector('#boot',{state:'detached',timeout:30000});
await p.evaluate(()=>{const S=T.S;Object.assign(S,{s:23,max:60,farm:true,tuto:99,taps:99,don:1,hunt:3,huntW:3,crateAt:Date.now()+1e7});S.opt.veille=0;S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;T.syncSquad()});
const vus=s=>p.evaluate(s=>{const e=document.querySelector(s);return !!e&&e.classList.contains('on')&&getComputedStyle(e).opacity>.9},s);
for(const [m,f] of [['aventure',()=>T.startStage()],['mine',()=>T.startMine()],['raid',()=>T.startRaid()],['arène',()=>T.startArena(1)],['chasse',()=>T.startHunt()],['pagode',()=>T.startPagode(0)],['éveil',()=>T.startEveil(0)]]){
  await p.evaluate(f);await p.evaluate(()=>{document.querySelector('#modal').classList.remove('on');const G=T.G,g=T.step;for(const t of G.trees)t.hp=t.max=1e60;if(G.timer>0)G.timer=60;G.throws=[]});await p.waitForTimeout(300);const o=R[m]={};
  for(const g of ['menu','combats']){if(!await p.locator('#b-'+g).isVisible()){o[g]='bouton absent';continue}
    const mode=await p.evaluate(()=>T.G.mode);await p.evaluate(g=>document.querySelector('#b-'+g).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))||0,g);await p.locator('#b-'+g).click({force:true}).catch(()=>{});
    if(!await p.evaluate(g=>T.UI.grp===g,g))await p.locator('#b-'+g).click({force:true});await p.waitForTimeout(2500);o[g]=await vus('#g-'+g);if(await p.evaluate(()=>T.G.mode)!==mode)o[g]+=' (mode fini)';if(o[g]!==true)errs.push(m+' '+g);await p.evaluate(()=>T.showGroup(null))}
  for(const s of ['armes','skins','cuisine','missions','passe','amis','rang','reglages']){await p.evaluate(s=>{try{T.openSheet(s)}catch(e){}},s);if(!await p.evaluate(()=>T.UI.sheet))continue;await p.waitForTimeout(900);if(!await vus('#sheet'))errs.push(m+' panneau '+s);await p.evaluate(()=>T.closeSheet())}
}
console.log(JSON.stringify(R),'erreurs :',errs);await b.close();if(errs.length)process.exitCode=1;
