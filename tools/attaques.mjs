// Force réelle de la bande face aux boss qui attaquent, sans affichage : joueur passif, joueur qui réagit, et sans attaques.
// Usage : node tools/attaques.mjs [essais]. Donne la part des dégâts gardée par rapport à un boss sans attaque
import fs from 'fs';import vm from 'vm';import path from 'path';import {fileURLToPath} from 'url';
const dir=path.join(path.dirname(fileURLToPath(import.meta.url)),'../src/js'),N=+process.argv[2]||12;
const code=fs.readdirSync(dir).filter(f=>f<'50').sort().map(f=>fs.readFileSync(`${dir}/${f}`,'utf8')).join('\n');
const run=`
loadState();S.inv={baguettes_4:1,patate_4:1,fusee_4:1,sarbacane_4:1};S.eq=Object.keys(S.inv);S.s=S.max=40;syncSquad();startStage();let VIE=1e12;RULES.raidHp=()=>VIE;
const vrai=atkStep;
function joue(lvl,mode){
  atkStep=mode==='sans'?()=>{G.atk=null}:vrai;S.raid=lvl+3;S.raidN=0;S.atkN=9;startRaid();G.lvl=lvl;G.trees=[];raidBoss();let t=0,next=0,casse=0,tot=0;const b=G.trees.find(x=>x.boss),was=G.atk;
  for(;t<60&&!G.over;t+=.05){step(.05);G.events=[];const a=G.atk;
    if(mode==='agit'&&a&&t>=next){
      // Un joueur correct : il touche 5 fois par seconde, réagit après une demi-seconde, et rate un coup sur quatre
      if(a.st==='charge'&&a.dur-a.t>.6){const o=orbeUV(b);next=t+.2;if(Math.random()<.75)tap(o.u,o.v)}
      else{const p=G.pandas.find(p=>p.ko&&p.ko.d-p.ko.t>.5);if(p){next=t+.25;if(Math.random()<.75)tap(p.u,p.v-45)}}
    }
    if(a&&a.st==='sonne'&&!a.vu){a.vu=1;casse++}if(a&&a.st!=='sonne')a.vu=0}
  return [b.max-b.hp,casse];
}
for(let k=0;k<6;k++){const lvl=k*4+3,R={};VIE=1e12;for(const m of ['sans','passif','agit']){let d=0,c=0;for(let i=0;i<${N};i++){const r=joue(lvl,m);d+=r[0];c+=r[1]}R[m]=[d/${N},c/${N}];if(m==='sans')VIE=R.sans[0]*1.4}
 console.log(ATK[k][0].padEnd(20),'passif',(R.passif[0]/R.sans[0]*100).toFixed(0)+' %','| réagit',(R.agit[0]/R.sans[0]*100).toFixed(0)+' %, boules cassées',R.agit[1].toFixed(1))}
`;
vm.runInContext(code+run,vm.createContext({console,Math,Date,localStorage:{getItem:()=>null,setItem(){},removeItem(){}}}));
