// L'équilibre de l'Arène, mesuré par combats simulés. Usage : node tools/arene.mjs [équipes tirées] [règle 0 à 4]
// Affiche le taux de victoire par arme, par pouvoir et par placement, puis ce que l'adresse du joueur change.
import fs from 'fs';import vm from 'vm';import path from 'path';import {fileURLToPath} from 'url';
const dir=path.join(path.dirname(fileURLToPath(import.meta.url)),'../src/js'),N=+process.argv[2]||130,Q=process.argv[3]===undefined?-1:+process.argv[3];
const code=fs.readFileSync(dir+'/47b-arene.js','utf8');
vm.runInContext(code+`
let gr=7;const rnd=()=>{gr=(gr*16807)%2147483647;return gr/2147483647},tire=l=>l[Math.floor(rnd()*l.length)],F=Object.keys(PARM),P=Object.keys(PPOW);
const equipe=(fam=F,min=8)=>{for(;;){const c=[0,1,2,3,4,5].sort(()=>rnd()-.5).slice(0,4),team=c.map(q=>({a:tire(fam),c:q%3,r:q>2?1:0})),T={team,pow:tire(P)};if(!pvpFaute(team,T.pow)&&pvpPrix(team)>=min)return T}};
const joue=(A,B,ia=[.6,.6],o={})=>{const X=pvpNeuf(A,B,{ia,regle:${Q}<0?null:PREGLE[${Q}],...o});while(!X.over)pvpPas(X);return X};
const L=Array.from({length:${N}},()=>equipe()),W=L.map(()=>0);let n=0,T=0,nul=0,tmp=0,cote=0;
for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const X=joue(L[i],L[j]),s=X.over.nul?.5:+X.over.win;W[i]+=s;W[j]+=1-s;n++;T+=X.over.t;nul+=X.over.nul;tmp+=X.over.temps;cote+=s}
const pc=x=>(100*x).toFixed(1)+'%',moy=f=>{const l=L.map((t,i)=>[f(t),W[i]/(L.length-1)]).filter(x=>x[0]);return l.length?pc(l.reduce((a,x)=>a+x[0]*x[1],0)/l.reduce((a,x)=>a+x[0],0))+' ('+l.length+')':'-'};
console.log(n,'combats, durée moyenne',(T/n).toFixed(1),'s, au temps',pc(tmp/n),'nuls',pc(nul/n),'camp 0 :',pc(cote/n));
console.log('ARMES   ',F.map(a=>a+' '+moy(t=>t.team.filter(f=>f.a===a).length)).join(' | '));
console.log('DEVANT  ',F.map(a=>a+' '+moy(t=>t.team.filter(f=>f.a===a&&f.r===0).length)).join(' | '));
console.log('DERRIÈRE',F.map(a=>a+' '+moy(t=>t.team.filter(f=>f.a===a&&f.r===1).length)).join(' | '));
console.log('POUVOIRS',P.map(a=>a+' '+moy(t=>+(t.pow===a))).join(' | '),'| POINTS',[8,9,10].map(a=>a+' '+moy(t=>+(pvpPrix(t.team)===a))).join(' | '));
console.log('RANGÉE DEVANT',[1,2,3].map(a=>a+' '+moy(t=>+(t.team.filter(f=>!f.r).length===a))).join(' | '));
const S=L.map((t,i)=>[W[i]/(L.length-1),t]).sort((a,b)=>b[0]-a[0]),dit=t=>t.pow+' : devant '+t.team.filter(f=>!f.r).map(f=>f.a+f.c).join(' ')+' / derrière '+t.team.filter(f=>f.r).map(f=>f.a+f.c).join(' ');
for(const [w,t] of S.slice(0,8))console.log(pc(w),dit(t));
// La meilleure équipe a-t-elle un remède ? Pour chacune des 20 premières : combien d'équipes la battent, et la meilleure réponse trouvée
const R=Array.from({length:700},()=>equipe(F,9));console.log('REMÈDES : part de 700 autres équipes qui battent chacune des 6 premières',S.slice(0,6).map(([,t])=>{const l=R.filter(x=>joue(x,t).over.win);return pc(l.length/R.length)}).join(' '));
// Adresse : mêmes équipes face à face, seul le joueur change
for(const a of [0,.3,.6,1])console.log('adresse',a,'contre',[0,.3,.6,1].map(b=>{let w=0;for(let i=0;i<200;i++){const x=L[(i>>1)%L.length],y=L[((i>>1)*7+3)%L.length],X=i%2?joue(x,y,[a,b]):joue(y,x,[a,b]);w+=X.over.nul?.5:+X.over.win}return b+' '+pc(w/200)}).join(' | '));
// Débutant : seulement les armes et les pouvoirs ouverts au départ
{const Fd=F.filter(a=>!PARM[a].from),l=Array.from({length:80},()=>{const t=equipe(Fd,7);t.pow=tire(P.filter(p=>!PPOW[p].from));return t});let w=0,k=0,best=0;for(const t of l){let q=0;for(const x of L){q+=+joue(t,x).over.win;k++}w+=q;best=Math.max(best,q/L.length)}console.log('DÉBUTANT contre tous',pc(w/k),'meilleure équipe de débutant',pc(best))}
`,vm.createContext({console,Math,Date,mainS:()=>({max:99})}));
