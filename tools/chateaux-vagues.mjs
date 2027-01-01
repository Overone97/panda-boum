// Les vagues sont-elles jouables ? Part d'ennemis battus, ennemis présents sur le chemin et cœurs, par tranche de 10 s, pour un débutant, un joueur ordinaire et un bon joueur.
// node tools/chateaux-vagues.mjs [duels] ; ARMOD : code ajouté aux règles pour un essai
import fs from 'fs';import vm from 'vm';import path from 'path';import {fileURLToPath} from 'url';
const dir=path.join(path.dirname(fileURLToPath(import.meta.url)),'../src/js'),N=+process.argv[2]||80;
vm.runInContext(fs.readFileSync(dir+'/47b-arene.js','utf8')+(process.env.ARMOD||'')+`
let gr=5;const rnd=()=>{gr=(gr*16807)%2147483647;return gr/2147483647},F=Object.keys(PARM),P=Object.keys(PPOW),med=l=>{l.sort((a,b)=>a-b);return l[l.length>>1]};
const bande=()=>({deck:F.map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).slice(0,4).map(x=>x[1]),pow:P[Math.floor(rnd()*4)],st:{am:rnd(),me:rnd(),v:.5}});
for(const ia of (process.env.IA||'0,.3,.7').split(',').map(Number)){
  const T=Array.from({length:12},()=>({k:0,e:0,q:0,n:0,h:0,m:0})),un=[],D=[],H=[];
  for(let i=0;i<${N};i++){const B=pvpNeuf(bande(),bande(),{ia:[ia,ia],graine:Math.floor(rnd()*2e9)});let p=null,z=0;
    while(!B.over){pvpPas(B);const t=T[Math.min(11,Math.floor(B.t/10))];for(const e of B.ev){if(e.k==='ko')t.k++;else if(e.k==='entre')t.e++;if(e.k==='coeur'&&!e.m&&p===null)p=B.t}B.ev.length=0;if(z++%15===0)for(const c of B.c){t.n++;const l=c.e.filter(e=>e.hp>0);t.q+=l.length;t.h+=c.h;t.m+=l.reduce((a,e)=>Math.max(a,e.s),0)}}
    un.push(p??120);D.push(B.over.t);H.push(Math.max(...B.over.h))}
  console.log('adresse '+ia+' | 1er cœur perdu à '+med(un).toFixed(0)+' s | durée '+med(D).toFixed(0)+' (95 % '+D[Math.floor(D.length*.95)].toFixed(0)+') | cœurs du gagnant '+(H.reduce((a,b)=>a+b,0)/H.length).toFixed(1));
  for(const [n,f] of [['battus %',t=>100*t.k/(t.k+t.e)],['présents',t=>t.q/t.n],['avancée %',t=>100*t.m/t.n],['cœurs',t=>t.h/t.n]])console.log('  '+n.padEnd(10)+T.map(t=>t.n?f(t).toFixed(n==='cœurs'?1:0).padStart(5):'    -').join(''));
}
for(const [x,y] of [[.3,.6],[.1,.7]]){let w=0;const D=[],H=[],K=[];for(let i=0;i<${N};i++){const B=pvpNeuf(bande(),bande(),{ia:[x,y],graine:Math.floor(rnd()*2e9)});while(!B.over){pvpPas(B);B.ev.length=0}w+=!B.over.win;D.push(B.over.t);H.push(Math.max(...B.over.h));K.push(Math.min(...B.over.h))}console.log(x+' contre '+y+' : le meilleur gagne '+(100*w/${N}).toFixed(0)+' % | durée '+med(D).toFixed(0)+' (5 % '+D[Math.floor(D.length*.05)].toFixed(0)+', 95 % '+D[Math.floor(D.length*.95)].toFixed(0)+') | cœurs '+(H.reduce((a,b)=>a+b)/H.length).toFixed(1)+' à '+(K.reduce((a,b)=>a+b)/K.length).toFixed(1))}
`,vm.createContext({process,console,Math,Date,clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),mainS:()=>({max:99})}));
