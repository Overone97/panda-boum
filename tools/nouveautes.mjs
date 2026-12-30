// Vérifie que les nouveautés ne se bousculent pas : une partie qui file à toute vitesse, puis une partie lente. Usage : node tools/nouveautes.mjs
import {createRequire} from 'node:module';const {chromium}=createRequire('/')('playwright'),b=await chromium.launch(),E=[];
for(const [nom,sec] of [['rapide',20],['lente',200]]){const p=await (await b.newContext({viewport:{width:440,height:956},hasTouch:true,isMobile:true,locale:'fr-BE'})).newPage();p.on('pageerror',e=>E.push(e.message));
 await p.goto(new URL('../dist/index.html?test=1',import.meta.url).href);await p.waitForSelector('#boot',{state:'detached',timeout:30000});
 const L=await p.evaluate(sec=>{const S=T.S,M=document.querySelector('#modal'),L=[],d0=Date.now();let t=0;const vrai=Date.now;Date.now=()=>d0+t*1000;S.taps=20;S.tuto=5;S.g.on=0;S.g.skip=1;
  for(;t<Math.max(4500,sec*45);t++){const m=Math.min(44,Math.floor(t/sec));if(m>S.max)S.max=S.s=m;if(S.s%5===4)S.s--;T.startStage();T.closeSheet();T.hud(true);if(M.classList.contains('on')){L.push([M.querySelector('h3')?.textContent||M.innerText.slice(0,30),S.max,t]);M.classList.remove('on')}}
  Date.now=vrai;return [L,S.open.length]},sec);
 console.log(nom,'|',L[0].map((l,i)=>`${l[0]} ${Math.floor(l[1]/5)+1}-${l[1]%5+1} à ${Math.round(l[2]/60)} min`).join(' | '),'| écart minimal',Math.min(...L[0].slice(1).map((l,i)=>l[2]-L[0][i][2])),'s |',L[1],'ouvertes')}
console.log('erreurs',E);await b.close();
