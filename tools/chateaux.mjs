// L'équilibre du Duel de châteaux, mesuré par duels simulés. node tools/chateaux.mjs [duels par mesure] [règle 0 à 4] ; ARMOD : code ajouté aux règles pour un essai
import fs from 'fs';import vm from 'vm';import path from 'path';import {fileURLToPath} from 'url';
const dir=path.join(path.dirname(fileURLToPath(import.meta.url)),'../src/js'),N=+process.argv[2]||300,Q=+(process.argv[3]??-1);
vm.runInContext(fs.readFileSync(dir+'/47b-arene.js','utf8')+(process.env.ARMOD||'')+`
let gr=7;const rnd=()=>{gr=(gr*16807)%2147483647;return gr/2147483647},tire=l=>l[Math.floor(rnd()*l.length)],F=Object.keys(PARM),P=Object.keys(PPOW),pc=x=>(100*x).toFixed(0)+'%',mel=l=>l.map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const bande=o=>({deck:mel(F).slice(0,4),pow:tire(P),st:{am:rnd(),me:rnd(),v:.5},...o});
const joue=(A,B,ia=[.7,.7],g)=>{const X=pvpNeuf(A,B,{ia,graine:g??Math.floor(rnd()*2e9),regle:${Q}<0?null:PREGLE[${Q}]});while(!X.over)pvpPas(X);return X},pt=X=>X.over.nul?.5:+X.over.win;
let t0=Date.now();const D=[],S={};const note=(k,w)=>{const s=S[k]=S[k]||[0,0];s[0]+=w;s[1]++};let R=[],camp=0,mx=0,mv=0;
for(let i=0;i<${N}*3;i++){const A=bande(),B=bande(),X=joue(A,B),w=pt(X);D.push(X.over.t);camp+=w;R.push(X);
 for(const [T,v,c] of [[A,w,X.c[0]],[B,1-w,X.c[1]]]){T.deck.forEach(a=>note('a '+a,v));note('p '+T.pow,v);for(const b in c.bon)note('t '+b,v);note('am '+Math.floor(T.st.am*4),v);note('me '+Math.floor(T.st.me*4),v)}}
D.sort((a,b)=>a-b);const q=x=>D[Math.floor(D.length*x)].toFixed(0),moy=f=>(R.reduce((a,X)=>a+f(X.c[0])+f(X.c[1]),0)/R.length/2).toFixed(1);
console.log('durée 5% '+q(.05)+' médiane '+q(.5)+' 95% '+q(.95)+' | camp 0 '+pc(camp/R.length)+' | '+((Date.now()-t0)/R.length).toFixed(1)+' ms/duel');
console.log('par camp : invocations '+moy(c=>c.n.i)+' fusions '+moy(c=>c.n.f)+' améliorations '+moy(c=>c.n.u)+' pouvoirs '+moy(c=>c.n.p)+' dorés '+moy(c=>c.n.or)+' battus '+moy(c=>c.n.k)+' atouts '+moy(c=>Object.keys(c.bon).length)+' palier max '+moy(c=>Math.max(0,...c.u.filter(Boolean).map(x=>x.n)))+' bambous restants '+moy(c=>c.b)+' | vainqueur intact '+pc(R.filter(X=>Math.max(...X.over.h)>=5).length/R.length));
for(const p of ['a ','p ','t ','am ','me '])console.log({'a ':'ARMES','p ':'POUVOIRS','t ':'ATOUTS','am ':'AMÉLIORE','me ':'FUSIONNE PAREIL'}[p],Object.keys(S).filter(k=>k.startsWith(p)).sort().map(k=>k.slice(p.length)+' '+pc(S[k][0]/S[k][1])).join(' | '));
for(const a of [.1,.4,.7,1])console.log('adresse',a,'contre',[.1,.4,.7,1].map(b=>{let w=0;for(let i=0;i<${N}/3;i++)w+=pt(joue(bande(),bande(),[a,b]));return b+' '+pc(w/(${N}/3))}).join(' | '));
`,vm.createContext({console,Math,Date,clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),mainS:()=>({max:99})}));
