// Le décor tremble-t-il ? Mesure image par image la caméra (retours, arrêts, temps passé à ramper) et la hauteur des bambous sous les tirs.
// Usage : node tools/decor.mjs [dossier dist]
import {createRequire} from 'node:module';const {chromium}=createRequire('/')('playwright');const d=process.argv[2]||process.cwd()+'/dist';
const b=await chromium.launch(),p=await b.newPage({viewport:{width:440,height:956}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(`file://${d}/index.html?test=1`);await p.waitForSelector('#boot',{state:'detached'});
for(const [nom,s,pv] of [['joueur très fort',12,.02],['joueur moyen',12,1.5],['joueur en difficulté',12,25]]){
  const r=await p.evaluate(async([s,pv])=>{const {S,G}=T;document.querySelector('#modal').classList.remove('on');S.max=S.s=s;S.farm=true;S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)S.tu[k[0]]=1;
    ['patate_4','riz_4','fusee_4','sarbacane_4'].forEach(T.giveWeapon);S.eq=['patate_4','riz_4','fusee_4','sarbacane_4'];
    const D=CanvasRenderingContext2D.prototype,C=[],H=[];let av=new Map();
    for(let i=0;i<60*60;i++){for(const t of G.trees)if(!t.vu1){t.vu1=1;t.hp=t.max=T.RULES.hp(s)*pv}T.step(1/60);G.events.length=0;C.push(G.cam);
      const m=new Map();for(const t of G.trees)if(t.hp>0&&G.time-t.born>.5){const h=240*(t.pli===undefined?1-t.shake*.03:1-t.pli*.025);m.set(t,h);if(av.has(t))H.push(Math.abs(h-av.get(t)))}av=m;}
    const V=C.slice(300).map((x,i,a)=>i?(x-a[i-1])*60:0);let inv=0,last=0;for(const v of V){const g=Math.abs(v)<1?0:Math.sign(v);if(g&&last&&g!==last)inv++;if(g)last=g}
    let acc=0;V.forEach((v,i)=>{if(i)acc=Math.max(acc,Math.abs(v-V[i-1]))});
    H.sort((a,b)=>a-b);const bouge=V.filter(v=>Math.abs(v)>.05).length;
    return {demiTours:inv,rampe:Math.round(100*V.filter(v=>Math.abs(v)>.05&&Math.abs(v)<12).length/V.length)+' % du temps',mouvement:Math.round(100*bouge/V.length)+' %',vitesseMax:Math.round(Math.max(...V.map(Math.abs))),aCoupMax:+acc.toFixed(1),sautBambouMax:+H[H.length-1].toFixed(2),sautBambou95:+H[Math.floor(H.length*.95)].toFixed(2)}},[s,pv]);
  console.log(nom.padEnd(22),JSON.stringify(r))}
console.log('erreurs :',errs);await b.close();
