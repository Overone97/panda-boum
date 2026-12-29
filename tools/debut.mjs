// Joue les premières minutes d'une partie neuve en suivant seulement les conseils affichés. Usage : node tools/debut.mjs [secondes] [dossier d'images]
import {createRequire} from 'module';const {chromium}=createRequire('/')('playwright');
const secs=+process.argv[2]||200,dir=process.argv[3],url=new URL('../dist/index.html?test=1',import.meta.url).href;
const b=await chromium.launch(),c=await b.newContext({viewport:{width:440,height:956},locale:'fr-FR',hasTouch:true}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(url);await p.waitForTimeout(2500);const t0=Date.now(),seen=[];let last='';
const clic=async s=>{const e=p.locator(s).first();if(await e.count())await e.click({timeout:1500,force:true}).catch(()=>{})};
while((Date.now()-t0)/1000<secs){
  const s=await p.evaluate(()=>{const t=document.querySelector('#tip'),q=document.querySelector('#pousse.la p'),m=document.querySelector('#modal');return {m:q?q.textContent:t.style.display==='none'?'':t.textContent,modal:m.classList.contains('on'),sheet:T.UI.sheet,mode:T.G.mode,ps:T.G.pandas.length,s:T.S.s}});
  if(s.modal){await clic('#modal .btn');continue}
  if(s.m&&s.m!==last){last=s.m;seen.push([Math.round((Date.now()-t0)/1000),s.m,'étape '+(Math.floor(s.s/5)+1)+'-'+(s.s%5+1),s.ps+' panda(s)']);if(dir)await p.screenshot({path:`${dir}/debut-${seen.length}.jpg`,type:'jpeg',quality:80})}
  if(s.sheet==='armes'){if(await p.locator('#free.hl').count())await clic('#free');else if(await p.locator('.big1.hl').count())await clic('.big1');else if(await p.evaluate(()=>T.autoMergeStep())===null)await p.evaluate(()=>T.closeSheet());continue}
  if(s.sheet){await p.evaluate(()=>T.closeSheet());continue}
  if(/Tape/.test(s.m))await p.mouse.click(230,330);
  else if(/doigt/.test(s.m)){await p.mouse.move(200,400);await p.mouse.down();await p.waitForTimeout(500);await p.mouse.up()}
  else if(/arène/.test(s.m)){await clic('#b-combats');await clic('#b-arene');await p.waitForTimeout(400);await clic('[data-a=arena]')}
  else if(await p.locator('#bossbtn.hl').count())await clic('#bossbtn');
  else if(await p.locator('.up.hl').count())await clic('.up.hl');
  else if(/panda roux/.test(s.m))await clic('#b-renfort');
  else if(await p.locator('.sq.hl').count())await clic('.sq.hl');
  else{await p.mouse.click(230,330);const u=p.locator('.up.ok');if(await u.count())await u.first().click({timeout:500}).catch(()=>{})}
  await p.waitForTimeout(250);
}
for(const l of seen)console.log(l.join(' | '));
console.log('fin',await p.evaluate(()=>[T.S.s,T.G.pandas.length,T.S.arena,T.S.jade,T.S.tu]),errs);await b.close();
