// Écran de jeu sur plusieurs tailles d'iPhone, encoches comprises : relève tout ce qui se chevauche ou sort de l'écran.
// Usage : node tools/ecran.mjs <dossier>
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright');const out=process.argv[2]||'/tmp/ec';mkdirSync(out,{recursive:true});
const url='file://'+join(dirname(fileURLToPath(import.meta.url)),'../dist/index.html')+'?test=1',b=await chromium.launch(),R={};let bad=0;
for(const [n,w,h,st,sb] of [['se',375,667,20,0],['mini',375,812,50,34],['pro',402,874,62,34],['max',440,956,62,34]])for(const lang of ['fr','en']){
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2,locale:lang==='fr'?'fr-BE':'en-US'}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(url);await p.addStyleTag({content:`:root{--st:${st}px!important;--sb:${sb}px!important}`});await p.waitForSelector('#boot',{state:'detached',timeout:30000});
  await p.evaluate(()=>{const S=T.S;Object.assign(S,{s:38,max:39,farm:true,tuto:99,taps:99,don:1,gold:888.8e6,jade:88888,seal:8888,jadeBuy:0,allyOn:true,allyS:1,crateAt:Date.now()+1e6,autoUp:false});S.lv={p:130,v:128,r:129};S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;S.eq=['patate_6','jaderay_6','fusee_5','riz_6'];for(const k of S.eq)S.inv[k]=1;T.syncSquad();T.startStage();T.RULES.hp=()=>1e6;Object.assign(T.NET,{state:'ok',socAt:1e15,pushAt:1e15,board:[{code:'z',name:'Maximilien le Panda'},{code:'y',name:'Zoé'}]});T.TALK.f={z:9,y:8};T.hud(true);if(!document.querySelector('#bulle.on'))throw new Error('bulle absente')});
  const look=async tag=>{await p.waitForTimeout(tag==='jeu'?2600:700);await p.screenshot({path:join(out,`${n}-${lang}-${tag}.jpg`),type:'jpeg',quality:88});
    const r=await p.evaluate(tag=>{const V=e=>{const s=getComputedStyle(e),q=e.getBoundingClientRect();return s.visibility!=='hidden'&&q.width>0&&q.height>0},L=[...document.querySelectorAll('#hud button,#hud .pill,#sname,#dots,#prog,#but,#fz,#chrono')].filter(V).filter(e=>tag!=='groupe'||e.closest('.grp')),o=[];
      const q=L.map(e=>e.getBoundingClientRect()),N=e=>e.id||e.dataset.k||e.className;
      L.forEach((a,i)=>{if(q[i].left<-9||q[i].right>innerWidth+9||q[i].top<parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--st'))-1||q[i].bottom>innerHeight+1)o.push(N(a)+' sort');for(let j=i+1;j<L.length;j++){const c=L[j];if(a.contains(c)||c.contains(a))continue;const X=Math.min(q[i].right,q[j].right)-Math.max(q[i].left,q[j].left),Y=Math.min(q[i].bottom,q[j].bottom)-Math.max(q[i].top,q[j].top);if(X>4&&Y>4)o.push(N(a)+' × '+N(c))}
        for(const e of a.matches('.sq')?[]:[a,...a.querySelectorAll('span,b,small')])if(e.scrollWidth>e.clientWidth+2&&e.clientWidth&&getComputedStyle(e).display!=='inline'&&getComputedStyle(e).textOverflow!=='ellipsis')o.push(N(a)+' texte coupé')});
      return [L.length,[...new Set(o)]]},tag);R[`${n}-${lang}-${tag}`]=r;bad+=r[1].length};
  await look('jeu');
  if(await p.$('#b-combats')){for(const g of ['combats','menu']){await p.evaluate(g=>document.querySelector('#b-'+g).click(),g);await look('groupe');await p.screenshot({path:join(out,`${n}-${lang}-${g}.jpg`),type:'jpeg',quality:88});await p.evaluate(g=>document.querySelector('#b-'+g).click(),g)}}
  for(const m of ['startRaid','startArena','startHunt'])if(await p.evaluate(m=>!!T[m],m)){await p.evaluate(m=>{T.RULES.raidHp=T.RULES.arenaHp=()=>1e30;T[m]()},m);await look(m);await p.evaluate(()=>T.startStage())}
  if(errs.length){bad++;R[n+lang]=errs.slice(0,2)}await c.close()}
for(const k in R)console.log(k,JSON.stringify(R[k]));console.log(bad?'À CORRIGER : '+bad:'RIEN NE SE SUPERPOSE');await b.close();
