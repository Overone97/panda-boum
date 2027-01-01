// node film.mjs dossier scene secondes [echelle] ; scènes : marche, danse:<id>, avant
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';const {chromium}=createRequire('/')('playwright');
const [,,out,sc,du='4',ech='1',pas='1']=process.argv;mkdirSync(out,{recursive:true});
const br=await chromium.launch(),c=await br.newContext({viewport:{width:440,height:956},deviceScaleFactor:+ech,hasTouch:true,isMobile:true,locale:'fr-BE'}),p=await c.newPage();p.on('pageerror',e=>console.log(e.stack.slice(0,400)));
await p.addInitScript(()=>{const r=window.requestAnimationFrame.bind(window);window.__q=[];window.requestAnimationFrame=f=>window.__t?(window.__q.push(f),0):r(f);window.__pas=()=>{window.__t+=1000/60;const q=window.__q;window.__q=[];q.forEach(f=>f(window.__t))};let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}});
await p.goto('http://localhost:8123/index.html?test=1');await p.waitForFunction(()=>window.T&&!document.querySelector('#boot'),null,{timeout:30000});
await p.evaluate(sc=>{const t=T,S=t.S;t.moteur('2d');t.resize&&t.resize();S.g&&(S.g.on=0,S.g.skip=1);S.s=3;S.max=12;S.farm=true;S.feteOff=1;S.open=t.NEWS.map(n=>n[0]);for(const k of t.STEPS)S.tu[k[0]]=1;S.inv={riz_2:1,patate_2:1,sarbacane_3:1,baguettes_3:1};S.eq=Object.keys(S.inv);S.skins=['classique','samourai'];S.wear=['classique','samourai','classique','samourai'];
 if(sc==='avant')for(const k in t.MAR)delete t.MAR[k];document.querySelector('#modal').classList.remove('on');t.closeSheet();
 if(1){const s=document.createElement('style');s.textContent='*{visibility:hidden}#c{visibility:visible!important}';document.head.append(s)}},sc);
await p.waitForTimeout(1500);await p.evaluate(()=>{for(const k in T.MAR){T.marPlanche(k);T.marPlanche(k,1)}});await p.waitForTimeout(800);
await p.evaluate(()=>{window.__t=performance.now()+20});await p.waitForTimeout(60);await p.evaluate(()=>{for(let i=0;i<60;i++)__pas()});
const [CW,CH]=sc==='combat'?[250,250*16/9]:[220,220*16/9];
await p.evaluate(sc=>{const t=T,G=t.G,S=t.S;let n=0;window.__joue=()=>{n++;document.querySelector('#modal').classList.remove('on');
  if(sc==='combat')return;G.trees.length=0;G.thief=null;
  if(sc.startsWith('danse:')){if(!window.__P)window.__P=[[-150,-73],[0,0],[150,73]].map(([a,b])=>[G.cam+150+a,b+60]);G.pandas.forEach((q,i)=>{[q.u,q.v]=__P[i%3];q.vu=q.vv=0;q.run=false;q.face=1});if(n===20){S.deco=['bond'];S.decoOn.danse='bond';t.R.danse=sc.slice(6);t.R.dance=4.2}}
  else{const a=n/60;G.steer={u:240+Math.sin(a*1.5)*260,v:60+Math.sin(a*3)*120}}}},sc);
let X=null,Y=null;
for(let i=0;i<du*60/pas;i++){
  const m=await p.evaluate(n=>{for(let i=0;i<n;i++){__joue();__pas()}const P=T.G.pandas,r=document.querySelector('#c').getBoundingClientRect(),k=r.width/660,Z=.64;let x=0,y=0;for(const q of P){const [a,b]=T.ecranDe(q);x+=a;y+=b}return [r.left+x/P.length*Z*k,r.top+(y/P.length-60)*Z*k]},+pas);
  const e=X===null?1:1-Math.pow(.93,+pas);X=(X??0)+(m[0]-(X??0))*e;Y=(Y??0)+(m[1]-(Y??0))*e;
  const x=Math.max(0,Math.min(440-CW,X-CW/2)),y=Math.max(0,Math.min(956-CH,Y-CH*.52));
  await p.screenshot({path:`${out}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:93,clip:{x,y,width:CW,height:CH}})}
console.log(sc,await p.evaluate(()=>JSON.stringify([T.R.err,T.G.pandas.length])));await br.close();
