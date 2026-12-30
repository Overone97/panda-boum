// Filme la Chasse au Titan image par image, à vitesse exacte, avec un joueur automatique. Usage : node tools/film-titan.mjs dossier début durée [pièces déjà tombées]
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';const {chromium}=createRequire('/')('playwright');
const [,,out,de='0',du='12',pc='0']=process.argv;mkdirSync(out,{recursive:true});
const br=await chromium.launch(),c=await br.newContext({viewport:{width:440,height:956},deviceScaleFactor:1,hasTouch:true,isMobile:true,locale:'fr-BE'});const p=await c.newPage();p.on('pageerror',e=>console.log(e.stack.slice(0,300)));
await p.addInitScript(()=>{const r=window.requestAnimationFrame.bind(window);window.__q=[];window.requestAnimationFrame=f=>window.__t?(window.__q.push(f),0):r(f);window.__pas=(n)=>{for(let i=0;i<n;i++){window.__t+=25;const q=window.__q;window.__q=[];q.forEach(f=>f(window.__t))}}});
await p.goto('file:///home/user/bambou/dist/index.html?test=1');await p.waitForFunction(()=>window.T&&!document.querySelector('#boot'),null,{timeout:30000});
await p.evaluate(pc=>{const S=T.S;S.g.on=0;S.g.skip=1;S.s=30;S.max=45;S.tuto=99;S.feteOff=1;S.open=T.NEWS.map(n=>n[0]);S.inv={riz_4:1,patate_5:1,dragon_8:1,jaderay_4:1};S.eq=Object.keys(S.inv);S.skins=['classique','kungfu','samourai','dragon'];S.wear=S.skins.slice();document.querySelector('#modal').classList.remove('on');T.closeSheet();
 const k=T.titanTeam()*10,g=k*3;T.startTitan({trial:1,pts:Math.round(g*[0,.12,.26,.42,.6,.8,1][pc]),goal:g,foe_pts:Math.round(g*.62),best:0,weak:2,used:0});T.hud(true)},+pc);
await p.waitForTimeout(400);await p.evaluate(()=>{window.__t=performance.now()+20});await p.waitForTimeout(60);
const V=[];let av=-9;await p.evaluate(()=>{window.__joue=()=>{const G=T.G,t=G.ti;if(!t)return;const f=t.poings.find(p=>p.st==='leve'),a=G.atk;
  if(f&&f.d-f.t>.45)G.steer=f.moitie?{u:G.cu-f.s*215-G.cam,v:340}:{u:f.u+(f.u>G.cu?-1:1)*300-G.cam,v:f.v};else if(!f)G.steer=null;
  window.__n=(window.__n||0)+1;if(window.__n%4)return;const r=t.runes.find(r=>r.d-r.t>.45);if(r)return T.titanTap(G.cu+r.x,20+r.y);if(a&&a.st==='charge'&&a.dur-a.t>.5&&window.__n%8===0){const o=T.orbeUV?T.orbeUV(a.b):null;if(o)T.tap(o.u,o.v)}}});
await p.evaluate(n=>{for(let i=0;i<n*40;i++){__joue();__pas(1)}},+de);
for(let i=0;i<+du*20;i++){await p.evaluate(()=>{__joue();__pas(1);__joue();__pas(1)});const c=await p.evaluate(()=>[T.G.ti.hum?T.G.ti.hum.criT:-9,T.G.ti.poings.some(q=>q.st==='pose')]);if(c[0]>av+.1)V.push([i/20,c[0]>1.6?2:c[0]>1?1:0]);av=c[0];if(c[1]&&!V.pose)V.push([i/20,9]);V.pose=c[1];await p.screenshot({path:`${out}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:85})}
console.log(JSON.stringify(V));console.log(await p.evaluate(()=>JSON.stringify([T.R.err,T.G.timer,T.G.ti&&T.G.ti.stats])));await br.close();
