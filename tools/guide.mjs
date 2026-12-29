// Pousse, le guide : débutant qui passe tout, débutant qui finit, joueur avancé, et place à l'écran sur 4 iPhone. Usage : node tools/guide.mjs
import {createRequire} from 'module';const {chromium}=createRequire('/')('playwright');
const url=new URL('../dist/index.html?test=1',import.meta.url).href,b=await chromium.launch(),R={},er=[];
const ouvre=async(w=440,h=956,l='fr-FR',save)=>{const c=await b.newContext({viewport:{width:w,height:h},locale:l,hasTouch:true}),p=await c.newPage();p.on('pageerror',e=>er.push(e.message));if(save)await p.addInitScript(s=>{if(!sessionStorage.vu){sessionStorage.vu=1;for(const k in s)localStorage.setItem(k,s[k])}},save);await p.goto(url);await p.waitForTimeout(3000);return p};
const dit=p=>p.evaluate(()=>document.querySelector('#pousse.la p')?.textContent||'');
// 1. « Je connais déjà » : il part et ne revient plus, même quand il aurait quelque chose à dire
let p=await ouvre();R.accueil=/Pousse/.test(await dit(p));
await p.locator('#pousse .btn').click({force:true});await p.waitForTimeout(7000);
await p.evaluate(()=>{T.S.gold=1e5;T.S.max=9;T.PO.calme=-1e9;T.PO.hideAt=-1e9});await p.waitForTimeout(6500);
R.passe=(await dit(p))===''&&await p.evaluate(()=>document.querySelector('#tip').style.display==='none');
// Rappel depuis les réglages
await p.evaluate(()=>T.ACT.grappel());R.rappel=await p.evaluate(()=>T.S.g.on===1&&!T.S.g.skip);
// 2. Partie avancée d'avant le guide : rien n'apparaît
const save=await p.evaluate(()=>{const s={};for(const k of Object.keys(localStorage)){let v=localStorage[k];try{const o=JSON.parse(v);if(o&&o.lv&&o.bag){delete o.g;o.max=30;o.s=30;v=JSON.stringify(o)}}catch{}s[k]=v}return s});
p=await ouvre(440,956,'fr-FR',save);R.avance=(await dit(p))===''&&await p.evaluate(()=>T.S.g.fin===1&&!T.S.g.on)||await p.evaluate(()=>[T.S.g,T.S.max]);
// 3. Place : la bulle et Pousse ne touchent aucun bouton, pour chaque phrase, FR et EN
const pb=[];
for(const [w,h] of [[320,568],[375,667],[390,844],[440,956]])for(const l of ['fr-FR','en-US']){
  p=await ouvre(w,h,l);
  await p.evaluate(()=>{const S=T.S;for(const s of ['tir','force','but','coffre','vitesse','recolte','doigt','arene','invoque','fusion','bande','renfort','skin','ami','echec','auto','renaitre'])S.tu[s]=1;S.max=20;S.open=['armes','arene','missions','renfort','skins','cuisine','chasse','mine','raid','boost','pagode','amis','renaissance','rang','passe','fete','eveil'];S.g.hi=1;S.gold=1});
  const N=await p.evaluate(()=>T.DECOUV.map(d=>d[0]));
  for(const k of [N[3],N[9],N[13],N[15],N[16]]){
    await p.evaluate(k=>{T.S.g.v={};T.PO.nudge=k;T.PO.nudgeAt=performance.now()},k);await p.waitForTimeout(1300);
    pb.push(...await p.evaluate(([k,w,l])=>{const q=[...document.querySelectorAll('#pousse .bul,#pousse .pp')].map(e=>e.getBoundingClientRect()),o=[];if(!document.querySelector('#pousse.la'))return [[w,l,k,'absent']];
      for(const e of document.querySelectorAll('.sq,.up,#auto,#mult,#fury,#gear')){const r=e.getBoundingClientRect();if(r.width&&getComputedStyle(e).visibility!=='hidden')for(const a of q)if(Math.min(r.right,a.right)-Math.max(r.left,a.left)>3&&Math.min(r.bottom,a.bottom)-Math.max(r.top,a.top)>3)o.push([w,l,k,e.id||e.className])}return o},[k,w,l]));
  }
  // Dans chaque panneau, la bulle reste dans l'écran
  for(const k of ['skins','renaissance','amis','passe']){await p.evaluate(k=>{T.PO.nudge='';T.S.g.v={};T.openSheet(k)},k);await p.waitForTimeout(1200);
    pb.push(...await p.evaluate(([k,w,l])=>{const e=document.querySelector('#pousse.la .bul');if(!e)return [[w,l,k,'muet']];const r=e.getBoundingClientRect();return r.top<0||r.left<0||r.right>innerWidth?[[w,l,k,'dehors',r.top|0]]:[]},[k,w,l]))}
  const m=await p.evaluate(()=>[...T.MISS]);if(l==='en-US'&&m.length)pb.push(m);await p.context().close();
}
R.place=pb.length?pb:true;console.log(R,er);await b.close();process.exit(er.length||Object.values(R).some(v=>v!==true)?1:0);
