// Duel en direct, sans écran : deux téléphones simulés, retards aléatoires jusqu'à 4 secondes, même fin des deux côtés ?
// Usage : node tools/direct-calcul.mjs
import fs from 'fs';import vm from 'vm';
const js=f=>fs.readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8');
const s=js('47b-arene.js')+"\n"+js('80c-direct.js').split('// ── Inviter ──')[0].replace(/rpc\(/g,'RPC(');
const ctx=vm.createContext({console,clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),emit(){},Math,JSON,Date:{now:()=>ctx.NOW},NOW:0,setTimeout,Promise,$:()=>({}),icon:()=>''});
vm.runInContext(s+`
globalThis.essai=(g,lat)=>{let r=g;const rnd=()=>(r=r*16807%2147483647)/2147483647,bd=()=>({deck:Object.keys(PARM).sort(()=>rnd()-.5).slice(0,4),pow:Object.keys(PPOW)[Math.floor(rnd()*4)]}),X=bd(),Y=bd();NOW=0;
 const mk=h=>({B:pvpNeuf(h?X:Y,h?Y:X,{graine:g,ordre:h?[0,1]:[1,0],ia:[null,null],direct:1}),live:{off:0,go:0,L:[[],[]],J:[0,0],JS:[0,0],env:0,nl:0,ok:0,abs:0},fin:0}),P=[mk(1),mk(0)],S=[{a:[],n:0},{a:[],n:0}],fil=[];let back=0;
 for(;NOW<200000;NOW+=33){for(const i of [0,1]){const a=P[i],B=a.B;a.live.ok=NOW;if(!a.live.sur)dirPas(a);
   // un joueur : les gestes de l'IA, traduits
   if(!B.over&&rnd()<.06){if(B.c[0].choix)arGeste(a,'c',Math.floor(rnd()*3));else if(!(a.t0>0)){const U=B.c[0].u;let f=0;if(B.orb&&rnd()<.5)arGeste(a,'o');for(let x=0;x<12&&!f;x++)for(let y=0;y<12&&!f;y++)if(x!==y&&pvpPeut(B,0,x,y)&&rnd()<.5)f=arGeste(a,'f',x,y);if(!f&&!arGeste(a,'i')&&rnd()<.5)arGeste(a,'u',B.c[0].deck[0]);if(B.c[0].j>=1)arGeste(a,'p');if(B.c[0].e[0]&&rnd()<.1)arGeste(a,'v',B.c[0].e[0].i)}}
   if(rnd()<.12&&!a.att){a.att=1;const l=a.live,n=B.di.k+(B.over?1:0),A=l.L[0].slice(l.env);fil.push([NOW+rnd()*lat,()=>{S[i].a.push(...A.slice(S[i].a.length-l.env));S[i].n=Math.max(S[i].n,n);const o=S[1-i],v=l.L[1].length,R={st:'on',n:o.n,k:S[i].a.length,v,acts:JSON.parse(JSON.stringify(o.a.slice(v)))};fil.push([NOW+rnd()*lat,()=>{l.env=R.k;const av=JSON.stringify(a.B.c[0].u);dirRecu(a,R);if(JSON.stringify(a.B.c[0].u.map(u=>u&&[u.id,u.a,u.n]))!==JSON.stringify(JSON.parse(av).map(u=>u&&[u.id,u.a,u.n])))back++;a.att=0}])}])}
  }for(let q=0;q<fil.length;)if(fil[q][0]<=NOW)fil.splice(q,1)[0][1]();else q++;if(P.every(a=>a.live.sur))break}
 const v=(a,m)=>{const c=a.B.c[m];return JSON.stringify([c.h,c.n.k,c.n.f,c.b,c.u.map(u=>u&&[u.a,u.n,u.id,u.heat]),c.e.map(e=>[e.i,e.hp,e.s])])},[p,q]=P,ok=p.live.sur&&q.live.sur&&v(p,0)===v(q,1)&&v(p,1)===v(q,0)&&p.B.over.win===!q.B.over.win;
 return [ok,+(p.B.t).toFixed(1),p.live.L[0].length,q.live.L[0].length,back,p.B.c[0].n.k]}`,ctx);
let bad=0;const T=[];for(const lat of [100,500,2000])for(let g=1;g<=14;g++){const r=ctx.essai(g*7919,lat);if(!r[0])bad++;T.push(r.join(' '));if(g<3)console.log(lat,r.join(' '))}console.log('désaccords',bad,'/',T.length);
process.exit(bad?1:0);
