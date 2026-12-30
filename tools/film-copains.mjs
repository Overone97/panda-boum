// Les compagnons sur le terrain : suite d'images et mesures. node tools/film-copains.mjs [a,b,c]
import {createRequire} from 'node:module';const {chromium}=createRequire('/')('playwright');const b=await chromium.launch();
const c=await b.newContext({viewport:{width:440,height:956},hasTouch:true,isMobile:true,locale:'fr-BE'}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(`file://${process.cwd()}/dist/index.html?test=1`);await p.waitForSelector('#boot',{state:'detached',timeout:30000});
const eq=(process.argv[2]||'0,4,7').split(',').map(Number);
await p.evaluate(eq=>{const S=T.S;S.max=S.s=12;S.farm=true;S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;for(const r of eq)S.pets[r]=1;S.petEq=eq;document.querySelector('#modal').classList.remove('on')},eq);
const R=[];for(let i=0;i<14;i++){await p.waitForTimeout(260);R.push(await p.evaluate(()=>T.G.pets.map(q=>[Math.round(q.u),Math.round(q.v),q.run?1:0,q.face||1,+(q.pas||0).toFixed(2)].join('/')).join('  ')));await p.screenshot({path:`/tmp/fc${i}.jpg`,type:'jpeg',clip:{x:0,y:180,width:440,height:460}})}
console.log(R.join('\n'),errs);await b.close();
