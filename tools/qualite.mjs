// Qualité automatique, sans vrai téléphone : on simule un appareil limité par les pixels, puis un appareil plafonné à 30 quoi qu'on fasse
import {createRequire} from 'node:module';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright'),b=await chromium.launch(),p=await b.newPage({viewport:{width:440,height:894},deviceScaleFactor:2}),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1');await p.waitForSelector('#boot',{state:'detached',timeout:40000});
console.log(await p.evaluate(()=>{T.UI.sheet=null;T.G.time=9;const R=T.R,o={};const run=(f,l=0)=>{Object.assign(T.Q,{n:0,sum:0,was:0,lock:false});R.low=l;T.resize();const s=[];for(let i=0;i<900;i++){T.pace(f());if(s[s.length-1]!==R.low)s.push(R.low)}return [s.join('>'),T.Q.lock]};
  const v=x=>Math.ceil(x/16.67)*16.67;o.rapide=run(()=>v(9));o.moyen=run(()=>v(26*(R.dpr/2)**2));o.lent=run(()=>v(48*(R.dpr/2)**2));o.plafond=run(()=>33.3);o.tresLent=run(()=>v(20+60*(R.dpr/2)**2));return o}),'erreurs :',errs);await b.close();
