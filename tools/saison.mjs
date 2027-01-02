// Simule une saison classée de 30 jours : partie neuve, sans skin, plat, compagnon, boost, guilde ni achat.
// Usage : node tools/saison.mjs minutesParJour visitesParJour [jourDeDépart] ; PHX=0 = sans le Phénix en renfort, SKS=1 = achète d'abord les skins de saison, SCEAUX = sceaux par gardien battu (3 par jour), LOTS=1 = lots de la roue selon le rang, JADE = jade de l'Antre par essai, FORCE = multiplicateur de dégâts
import fs from 'fs';import vm from 'vm';import path from 'path';import {fileURLToPath} from 'url';
const dir=path.join(path.dirname(fileURLToPath(import.meta.url)),'../src/js');
const mpj=+process.argv[2]||60,vis=+process.argv[3]||3,debut=+process.argv[4]||1,JADE=+(process.env.JADE??100),FORCE=+(process.env.FORCE||1),CR=process.env.CREN==='0'?0:1;
const code=fs.readdirSync(dir).filter(f=>f<'50').sort().map(f=>fs.readFileSync(`${dir}/${f}`,'utf8')).join('\n').replace('const hitDamage=(raid)=>5*',`const hitDamage=(raid)=>${5*FORCE}*`);
const run=`
loadState();const _p=perma;S.skins=[];S.wear=['classique','classique','classique','classique'];
let t=0,gap=0,clock0=new Date(2027,0,${debut},8).getTime();Date.now=()=>clock0+(t+gap)*1000;S.last=Date.now();newDay();S.lastJ='';S.sk='2027-01';const CA=${+(process.env.CARTES??1)};if(${process.env.SEM==='0'})SEMR.forEach(x=>{x[3]=[];x[4]=''});const suivi=[];S.allyOn=${process.env.PHX!=='0'};
syncSquad();startStage();const dt=1/12,vis=${vis},len=${mpj}*60/vis;let tap0=0,nx=0,adv=0,pk=-1,fail0=0;const marks=[],process_det=${process.env.DET?1:0};
function mergeAll(){for(let r=0;r<RAR.length-1;r++){for(const w in WTYPES)while(canMerge(w+'_'+r))merge(w+'_'+r);for(;;){const l=Object.keys(WTYPES).map(w=>w+'_'+r).filter(k=>!isYY(k)&&freeCount(k,-1)>0);if(l.length<2)break;merge(l[0],l[1])}}S.eq=[null,null,null,null];fixEquip()}
function manage(){while(CA&&cartesDues()){const o=carteOffre(),pr=['force','vite','double','critd','premier','boss','crit','recolte','foudre','graines','fringale','ricochet','perce','tresor'],l=[0,1,2].filter(i=>cN(o[i])<CMAX);if(CA===2)l.sort((a,b)=>pr.indexOf(o[a])-pr.indexOf(o[b]));else l.sort(()=>Math.random()-.5);if(!cartePrend(l[0]||0))break}for(let i=0;i<60;i++){const k=['p','v','r'].sort((a,b)=>upCost(a)-upCost(b))[0];if(!buyUp(k,1))break}
 if(crateReady())openCrate(true);mergeAll();if(${process.env.SKS==='1'})for(const [id] of saiSkins(S.sk))if(!aSks(id)&&!prendSks(id))return finAchat();
 finAchat()}
function finAchat(){for(let i=0;i<40;i++){const l=[0,1,2,3].filter(i=>S.eq[i]&&S.star[i]<STARS.length).sort((a,b)=>S.star[a]-S.star[b]);if(!l.length||upStar(l[0])===null)break}for(let i=0;i<30&&S.jade>=(${process.env.SKS==='1'}&&(S.sks||[]).length<6?1e9:100);i++){if(openCrate(false)==='plein')break;mergeAll()}
 moment();if(S.farm&&t-fail0>45){fail0=t;challengeBoss()}
 if(${CR}&&G.mode==='stage'&&bonRenaitre()){rebirth(0);pk=-1;startStage()}
 for(let i=0;i<99;i++){const k=['p','v','r'].sort((a,b)=>rbCost(a)-rbCost(b))[0];if(!buyRb(k))break}}
for(let j=${debut};j<=30;j++){for(let v=0;v<vis;v++){
  gap=((j-${debut})*86400+v*50400/vis)-t;newDay();const o=offlineGain();if(o)S.gold+=o.gold;
  if(v===0)S.jade+=3*(${process.env.LOTS==='1'?1:0}?.62*ROUER[roueRang()][1]:${JADE});
  if(v===0)S.seal+=3*${+(process.env.SCEAUX??0)};
  const end=t+len;while(t<end){t+=dt;tap0+=dt*2;while(tap0>1){tap0--;tap(G.cam+300,0)}step(dt);if(G.over){G.over=null;startStage()}G.events=[];if(t>=nx){nx=t+5;manage()}}
  S.last=Date.now()}
 if([1,2,3,5,7,10,14,18,22,26,30].includes(j))marks.push('j'+j+' '+stageName(S.max)+'('+S.max+')');if(process_det)console.log('  j'+j,'max',S.max,'cut',S.cut,'ren',S.rebirths,'palier',Math.max(...Object.keys(S.inv).filter(k=>S.inv[k]>0).map(k=>wpn(k).r+1)),'niv',S.lv.p,'rb',S.rb.p,'dps',bandDps().toExponential(1))}
console.log('${mpj} min/j début j${debut} jade ${JADE} force ${FORCE} cartes '+CA+' :',marks.join(' | '),'| étoiles',S.star.join(''),'| renaissances',S.rebirths,'arme palier',Math.max(...Object.keys(S.inv).filter(k=>S.inv[k]>0).map(k=>wpn(k).r+1)))`;
const ctx=vm.createContext({console,Math,Date:Object.assign(function(...a){return a.length?new Date(...a):new Date(ctx.Date.now())},{now:Date.now,UTC:Date.UTC}),localStorage:{getItem:()=>null,setItem(){},removeItem(){}}});
vm.runInContext(code+run,ctx);
