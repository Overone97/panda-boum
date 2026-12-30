// La Chasse au Titan, sans affichage : dégâts d'un essai rapportés à l'étalon (1 = bande sans adresse, borne du serveur = 6).
// Usage : node tools/titan.mjs [essais]
import fs from 'fs';import vm from 'vm';import path from 'path';import {fileURLToPath} from 'url';
const dir=path.join(path.dirname(fileURLToPath(import.meta.url)),'../src/js'),N=+process.argv[2]||8;
const code=fs.readdirSync(dir).filter(f=>f<'50').sort().map(f=>fs.readFileSync(`${dir}/${f}`,'utf8')).join('\n');
const run=`
loadState();S.skins=SKINS.slice(0,4).map(s=>s.id);S.wear=S.skins.slice();
// [réaction, réussite des runes, esquive, touchers dans le vide par seconde]
const M={passif:null,doigt:[9,0,0,8],debutant:[.75,.5,.4,1],habitue:[.5,.75,.75,2],expert:[.33,.95,.95,4]};
function joue(eq,weak,m){
  S.inv={};for(const k of eq)S.inv[k]=4;S.eq=eq.slice();S.s=S.max=40;syncSquad();startStage();G.pandas.forEach(p=>p.i);
  const ref=titanTeam()*TITAN.k;startTitan({trial:1,pts:0,goal:1e15,foe_pts:0,best:0,weak,used:0});const T=G.ti,q=M[m];let t=0,next=0,vide=0,fui=null;
  for(;t<40&&!G.over;t+=.05){step(.05);G.events=[];if(!q)continue;const a=G.atk;
    const f=T.poings.find(p=>p.st==='leve');if(f&&f.d-f.t>q[0]){if(f.ok===undefined)f.ok=Math.random()<q[2];if(f.ok){const u=G.mid?G.mid.u:G.cu;f.dir=f.dir||(f.u>G.cu?-1:1);G.steer={u:clamp(f.u+f.dir*330,G.cu-400,G.cu+400),v:f.v}}}else G.steer=null;
    if(t<next)continue;
    if(a&&a.st==='charge'&&a.dur-a.t>q[0]&&q[1]){const o=orbeUV(a.b);next=t+(m==='debutant'?.3:.2);if(Math.random()<.8)tap(o.u,o.v);continue}
    const r=T.runes.find(r=>r.d-r.t>q[0]&&r.ok!==false);if(r){if(r.ok===undefined)r.ok=Math.random()<q[1];if(r.ok){tap(G.cu+r.x,20+r.y);next=t+.2;continue}}
    if(q[3]&&t>=vide){vide=t+1/q[3];tap(G.cu,20)}}
  return [T.dmg/ref,T.max,T.stats];
}
const moy=(eq,w,m)=>{let d=0,e=0;for(let i=0;i<${N};i++){const r=joue(eq,w,m);d+=r[0];e+=r[1]}return (d/${N}).toFixed(2)+' (élan '+(e/${N}).toFixed(0)+')'};
const F={melange:['baguettes_4','patate_4','fusee_4','sarbacane_3']};for(const t of ['sarbacane_2','riz_4','baguettes_4','patate_4','jaderay_4','fusee_5','dragon_8','riz_0','jaderay_9','patate_11','baguettes_11'])F[t]=[t,t,t,t];F.seul=['riz_0'];
for(const k in F){const t=F[k][0].split('_')[0],fa=TFAIBLE.findIndex(x=>x.includes(t)),au=(fa+2)%5;console.log(k.padEnd(14),Object.keys(M).map(m=>m+' '+moy(F[k],k==='melange'?4:au,m)).join(' | '),'| faiblesse, habitué',moy(F[k],k==='melange'?2:fa,'habitue'))}
`;
vm.runInContext(code+run,vm.createContext({console,Math,Date,localStorage:{getItem:()=>null,setItem(){},removeItem(){}}}));
