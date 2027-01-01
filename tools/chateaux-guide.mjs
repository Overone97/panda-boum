// Le duel guidé joué honnêtement, en ne suivant que les conseils affichés, sur plusieurs tirages : chaque conseil doit être faisable. node tools/build.mjs && node tools/chateaux-guide.mjs
import {createRequire} from 'node:module';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright'),url='file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1',b=await chromium.launch();let mal=0;
await Promise.all([3,11,29,57].map(async g=>{
  const p=await b.newPage({viewport:{width:390,height:844},locale:'fr-BE'}),errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(g=>{let s=g;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};let t=0;performance.now=()=>t;window.requestAnimationFrame=f=>{window.F=f;return 1};window.go=k=>{for(let i=0;i<k;i++){t+=1000/60;const f=window.F;f&&f(t)}}},g);
  await p.goto(url);await p.waitForTimeout(1200);await p.evaluate(()=>{document.querySelector('#boot')?.remove();const S=T.S;Object.assign(S,{s:38,max:39,tuto:99});S.open=T.NEWS.map(n=>n[0]);S.g={on:0,v:{},n:{}};for(const k of T.STEPS)S.tu[k[0]]=1;S.fete.k='';document.querySelector('#modal').classList.remove('on');T.startStage();T.arEcole(0)});
  for(let i=0;i<50&&!await p.evaluate(()=>{go(6);return !!T.G.ar});i++)await p.waitForTimeout(50);
  const r=await p.evaluate(()=>{const vus={},D=(s)=>{const e=document.querySelector(s);e&&e.dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true}))};let fige=0,pire=0,a=T.G.ar;
    for(let i=0;i<1500&&!a.B.over;i++){go(6);if(a.B.c[0].choix){go(30);D('#pva [data-at="0"]');continue}const k=a.aide;if(a.fige){fige+=.1;pire=Math.max(pire,fige)}else fige=0;if(!k){if(a.B.t>40)break;continue}vus[k]=(vus[k]||0)+1;if(vus[k]%5)continue;
      if(k==='inv')D('.dui');else if(k==='pow')D('.dup');else if(k==='up')D('.duc .ok');else if(k==='coul'||k==='envoi')D('#pvc button');else if(k==='fus')T.pvpFus(a.B,0,...a.paire);else if(k==='or'&&a.B.orb&&a.B.orb.t>.3)T.pvpDoigt('d',...T.chOr(a.B.orb))}
    return {vus:Object.keys(vus).join(),pire:+pire.toFixed(1),t:+a.B.t.toFixed(1),n:a.B.c[0].n.or}});
  const bon=r.pire<6&&r.t>35&&/coul/.test(r.vus)&&/fus/.test(r.vus)&&/,or/.test(r.vus)&&/pow/.test(r.vus)&&!errs.length;if(!bon)mal++;console.log(bon?'ok':'ÉCHEC',g,JSON.stringify(r),errs);
}));await b.close();process.exit(mal?1:0);
