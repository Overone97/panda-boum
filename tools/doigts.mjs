// Touchers à plusieurs doigts : aucun n'arrive au système de l'iPhone, et les boutons répondent toujours
import {createRequire} from 'node:module';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium,devices}=createRequire('/')('playwright'),b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'fr-BE'}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1');await p.waitForSelector('#boot',{state:'detached',timeout:20000});
await p.evaluate(()=>{const S=T.S;Object.assign(S,{tuto:99,max:60,don:1});S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;T.hud(true);window.L=[];window.addEventListener('touchstart',e=>L.push([e.touches.length,e.defaultPrevented]));});
const d=await c.newCDPSession(p),P=(x,y,id)=>({x,y,id}),ev=(type,touchPoints)=>d.send('Input.dispatchTouchEvent',{type,touchPoints}),bx=async s=>{const r=await p.locator(s).boundingBox();return [r.x+r.width/2,r.y+r.height/2]},R={};
const t0=await p.evaluate(()=>T.S.taps);for(let i=0;i<3;i++){await ev('touchStart',[P(150,300,0)]);await ev('touchStart',[P(150,300,0),P(250,320,1)]);await ev('touchStart',[P(150,300,0),P(250,320,1),P(200,420,2)]);await ev('touchEnd',[]);await p.waitForTimeout(60)}
R.jeu=await p.evaluate(t=>[T.S.taps-t,L.every(x=>x[1]),Math.max(...L.map(x=>x[0]))],t0);
const [x,y]=await bx('#b-skins,[data-p=skins]');await p.touchscreen.tap(x,y);await p.waitForTimeout(300);R.unDoigt=await p.evaluate(()=>[T.UI.sheet,L.at(-1)[1]]);await p.evaluate(()=>T.closeSheet());await p.waitForTimeout(500);
await ev('touchStart',[P(200,300,0)]);await ev('touchStart',[P(200,300,0),P(x,y,1)]);await ev('touchEnd',[P(200,300,0)]);await ev('touchEnd',[]);await p.waitForTimeout(400);R.deuxDoigts=await p.evaluate(()=>T.UI.sheet);
await p.waitForTimeout(300);const s0=await p.evaluate(()=>{T.closeSheet();T.openSheet('reglages');return 0});await p.waitForTimeout(400);await ev('touchStart',[P(200,600,0)]);for(let i=1;i<9;i++)await ev('touchMove',[P(200,600-i*30,0)]);await ev('touchEnd',[]);await p.waitForTimeout(300);R.defile=await p.evaluate(()=>document.querySelector('#sheet .body').scrollTop>50);
console.log(JSON.stringify(R),errs);await b.close();
