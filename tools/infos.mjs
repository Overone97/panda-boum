// Page Infos : le Menu, les trois onglets, français et anglais, petit et grand écran, liens. Usage : node tools/build.mjs && node tools/infos.mjs [dossier]
import {createRequire} from 'node:module';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';import {mkdirSync} from 'node:fs';
const {chromium}=createRequire('/')('playwright'),out=process.argv[2]||'/tmp/infos',b=await chromium.launch(),errs=[];mkdirSync(out,{recursive:true});
await Promise.all([['fr',440,956],['fr',375,667],['en',440,956],['en',375,667]].map(async([l,w,h])=>{
  const n=l+w,ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:l==='fr'?'fr-BE':'en-GB'}),p=await ctx.newPage();p.on('pageerror',e=>errs.push(n+' '+e.message));
  await p.goto('file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1');await p.waitForSelector('#boot',{state:'detached',timeout:60000});
  await p.evaluate(()=>{const S=T.S;Object.assign(S,{s:23,max:60,farm:true,tuto:99,taps:99,don:1,hunt:3,huntW:3,crateAt:Date.now()+1e7});S.opt.veille=0;S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;T.syncSquad();T.startStage();window.VA=[];window.open=u=>{VA.push(u)}});
  await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('#modal').classList.remove('on'));
  await p.locator('#b-menu').click({force:true});await p.waitForTimeout(700);
  if(!await p.locator('#b-infos').evaluate(e=>e.classList.contains('dot')))errs.push(n+' pas de point « nouveau »');
  await p.screenshot({path:`${out}/${n}-0menu.png`});await p.locator('#b-infos').click();await p.waitForTimeout(500);
  for(const t of ['nouv','astu','vid']){await p.locator(`[data-a=infot][data-v=${t}]`).click();await p.waitForTimeout(400);await p.screenshot({path:`${out}/${n}-${t}.png`});
    const c=await p.evaluate(()=>{const s=document.querySelector('#sheet .body');const r=[];for(const e of s.querySelectorAll('*'))if(e.scrollWidth>e.clientWidth+2&&e.clientWidth&&!e.closest('svg'))r.push(e.tagName+' '+e.textContent.slice(0,30));return {r,img:[...s.querySelectorAll('img')].map(i=>i.naturalWidth),txt:s.innerText}});
    if(c.r.length)errs.push(n+' déborde '+c.r);if(c.img.some(x=>!x))errs.push(n+' image absente');
    if(t==='vid'&&c.img.length!==2)errs.push(n+' vidéos '+c.img.length);
    if(l==='en'){const f=c.txt.match(/[éèêàç]|\b(les|des|pour|avec)\b/g);if(f)errs.push(n+' '+t+' français : '+f)}
    if(t==='astu'){await p.evaluate(()=>{const s=document.querySelector('#sheet .body');s.scrollTop=1e5});await p.waitForTimeout(200);await p.screenshot({path:`${out}/${n}-astu2.png`})}}
  for(const v of await p.locator('.vid').all())await v.click();if(await p.locator('[data-a=discorde]').count())await p.locator('[data-a=discorde]').click();
  console.log(n,await p.evaluate(()=>VA));
}));
console.log('erreurs :',errs);await b.close();if(errs.length)process.exitCode=1;
