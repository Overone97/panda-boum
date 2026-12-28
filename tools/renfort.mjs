// Renfort : activé, il vient 30 s toutes les 10 minutes ; coupé, il s'accumule en stock (3 au plus)
import {createRequire} from 'node:module';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright'),b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'fr-BE'}),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{let o=0;const D=Date.now.bind(Date);Date.now=()=>D()+o;window.plus=s=>o+=s*1000});
await p.goto('file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1');await p.waitForSelector('#boot',{state:'detached',timeout:20000});
const r=await p.evaluate(async()=>{const {S,G}=T,w=n=>{for(let i=0;i<n*30;i++)T.step(1/30)},L=()=>document.querySelector('#b-renfort span').textContent,out={};
  Object.assign(S,{tuto:99,max:20,s:10,allyAt:Date.now()+3e6,allyS:1,allyOn:null,allyN:0});T.RULES.hp=()=>1e30;T.startStage();w(1);out.auDepart=[S.allyOn,S.allyS,G.ally];out.borne=S.allyAt-Date.now()<=600000;
  T.toggleAlly();out.active=[S.allyOn,S.allyS,Math.round(G.ally)];w(31);out.fini=[S.allyS,G.ally>0];plus(601);w(.5);out.revient=[S.allyS,Math.round(G.ally)];
  w(10);T.toggleAlly();out.coupe=[Math.round(S.allyLeft),G.ally<=.7];w(2);plus(6000);w(1);out.stock=[S.allyS,G.ally>0];T.hud(true);out.texte=L();
  T.toggleAlly();out.reprend=[S.allyS,Math.round(G.ally)];w(23);out.enchaine=[S.allyS,G.ally>0];T.hud(true);return out});
console.log(JSON.stringify(r),errs);await p.waitForTimeout(600);await p.screenshot({path:'/tmp/pt/renfort.png',clip:{x:0,y:60,width:195,height:200}});
await p.evaluate(()=>{T.toggleAlly();T.hud(true)});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/pt/renfort2.png',clip:{x:0,y:60,width:195,height:200}});await b.close();
