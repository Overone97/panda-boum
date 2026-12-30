// Vérifie le film d'ouverture et son passage vers l'écran titre. Usage : node tools/film-ouverture.mjs [dossier] [largeur hauteur]
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {spawn} from 'node:child_process';import {fileURLToPath} from 'node:url';const {chromium}=createRequire('/')('playwright');
const [,,out='/tmp/fo',w='440',h='956']=process.argv;mkdirSync(out,{recursive:true});const port=8100+Math.floor(Math.random()*800),sv=spawn(process.execPath,[fileURLToPath(new URL('serveur.mjs',import.meta.url)),String(port),fileURLToPath(new URL('../dist',import.meta.url))],{stdio:'ignore'});await new Promise(r=>setTimeout(r,900));
const b=await chromium.launch(),errs=[],page=async(prep)=>{const c=await b.newContext({viewport:{width:+w,height:+h},hasTouch:true,isMobile:true,locale:'fr-BE'}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));if(prep)await p.addInitScript(prep);await p.goto(`http://localhost:${port}/?ouverture=1&test=1`);await p.addStyleTag({content:`:root{--st:${+h>800?62:20}px!important;--sb:${+h>800?34:0}px!important}`});await p.waitForFunction(()=>window.T&&T.OUV.ph&&T.OUV.ph!=='attente',null,{timeout:40000});return p},ph=p=>p.evaluate(()=>[T.OUV.ph,T.OUV.film&&+T.OUV.film.currentTime.toFixed(2)]);
const R={};
{// 1. Lecture réelle, bouton son, Passer
 const p=await page();R.depart=await ph(p);await p.waitForTimeout(1500);R.apres=await ph(p);await p.locator('.oson').click();R.son=await p.evaluate(()=>!T.OUV.film.muted);R.boutons=await p.evaluate(()=>[...document.querySelectorAll('.opasse')].map(e=>{const r=e.getBoundingClientRect();return e.textContent+' '+Math.round(r.left)+'-'+Math.round(r.right)}));
 // 2. Le raccord, image par image
 let n=0;const pris=async t=>p.screenshot({path:`${out}/${String(n++).padStart(2,'0')}_${t}.jpg`,type:'jpeg',quality:88});
 await p.evaluate(()=>T.OUV.film.pause());for(const t of [1,4.2,8,11.2,12.6,13.1,13.4,13.7,14,14.4]){await p.evaluate(t=>new Promise(r=>{const v=T.OUV.film;v.onseeked=()=>requestAnimationFrame(()=>requestAnimationFrame(r));v.currentTime=t}),t);await pris(t)}
 await p.evaluate(()=>{T.OUV.film.currentTime=14.45;T.OUV.film.play()});await p.waitForFunction(()=>T.OUV.ph==='titre',null,{polling:10});for(const t of ['f0','f1','f2'])await pris(t);await p.waitForTimeout(900);await pris('titre');R.fin=[await ph(p),await p.locator('#ouv video').count(),await p.locator('.opasse').count()];await p.close()}
{const p=await page();await p.waitForTimeout(800);await p.locator('.opasse:not(.oson)').click();await p.waitForTimeout(800);R.passer=[await ph(p),await p.locator('.obas .btn').allTextContents()];await p.close()}
{// 3. Lecture refusée (mode économie d'énergie de l'iPhone) : la scène du jeu prend le relais
 const p=await page(()=>{HTMLMediaElement.prototype.play=()=>Promise.reject(new Error('refus'))});R.refus=await ph(p);await p.close()}
console.log(JSON.stringify(R),'erreurs',errs);await b.close();sv.kill();
