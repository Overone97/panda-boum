// Une bande imbattable existe-t-elle ? Les 35 bandes de 4 armes avec un pouvoir donné, contre des bandes tirées au hasard, à adresse égale.
// node tools/chateaux-meta.mjs <bouclier|soin|bombe|gel> [duels par bande]
import fs from 'fs';import vm from 'vm';import path from 'path';import {fileURLToPath} from 'url';
const dir=path.join(path.dirname(fileURLToPath(import.meta.url)),'../src/js'),W=process.argv[2]||'bouclier',N=+process.argv[3]||120;
vm.runInContext(fs.readFileSync(dir+'/47b-arene.js','utf8')+(process.env.ARMOD||'')+`
let gr=11;const rnd=()=>{gr=(gr*16807)%2147483647;return gr/2147483647},F=Object.keys(PARM),P=Object.keys(PPOW),mel=l=>l.map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),C=[];
for(let a=0;a<7;a++)for(let b=a+1;b<7;b++)for(let c=b+1;c<7;c++)for(let d=c+1;d<7;d++)C.push([F[a],F[b],F[c],F[d]]);
const R=C.map(k=>{let w=0;for(let i=0;i<${N};i++){const A={deck:k,pow:'${W}',st:{am:.5,me:.5,v:.5}},D={deck:mel(F).slice(0,4),pow:P[i%4],st:{am:.5,me:.5,v:.5}},X=pvpNeuf(i%2?D:A,i%2?A:D,{ia:[.85,.85],graine:1+i*7919});while(!X.over)pvpPas(X);const v=X.over.nul?.5:+X.over.win;w+=i%2?1-v:v}return [w/${N},k.join(' ')]}).sort((a,b)=>b[0]-a[0]);
const pc=x=>(100*x).toFixed(0)+'%';console.log('${W} moyenne '+pc(R.reduce((a,x)=>a+x[0],0)/R.length)+' | meilleures '+R.slice(0,4).map(x=>pc(x[0])+' '+x[1]).join(' ; ')+' | pires '+R.slice(-2).map(x=>pc(x[0])+' '+x[1]).join(' ; '));
`,vm.createContext({console,Math,Date,clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),mainS:()=>({max:99})}));
