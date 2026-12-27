// Joue des parties sans affichage pour régler la difficulté.
// Usage : node tools/balance.mjs [minutes] [clics par seconde]
import fs from 'fs';import vm from 'vm';import path from 'path';import {fileURLToPath} from 'url';
const dir=path.join(path.dirname(fileURLToPath(import.meta.url)),'../src/js');
const mins=+process.argv[2]||120,cps=+(process.argv[3]??3);
let code=fs.readdirSync(dir).filter(f=>f<'50').sort().map(f=>f.slice(0,-3)).map(f=>fs.readFileSync(`${dir}/${f}.js`,'utf8')).join('\n');
for(const m of (process.env.SET||'').split(';').filter(Boolean)){const [a,b]=m.split('=>>');code=code.replaceAll(a,b)}
const run=`
loadState();syncSquad();startStage();const out=[];let t=0,clock0=Date.now(),tapAcc=0,fails=0,lastStage=-1;const seen={};
Date.now=()=>clock0+t*1000;const dt=1/20;
// Le robot fusionne tout ce qu'il peut, comme un joueur appliqué
function mergeAll(){for(let r=0;r<RAR.length-1;r++){for(const t in WTYPES)while(canMerge(t+'_'+r))merge(t+'_'+r);for(;;){const l=Object.keys(WTYPES).map(t=>t+'_'+r).filter(k=>freeCount(k,-1)>0);if(l.length<2)break;merge(l[0],l[1])}}S.eq=[null,null,null,null];fixEquip()}
function mergeFood(){for(let i=0;i<S.fish.length;i++)for(let j=i+1;j<S.fish.length;j++)if(mergeDish(i,j)!==null){i=-1;break}}
function manage(){
  for(let i=0;i<40;i++){const k=['p','v','r'].sort((a,b)=>upCost(a)-upCost(b))[0];if(!buyUp(k,1))break}
  if(crateReady())openCrate(true);mergeAll();while(S.fish.length<PANS&&typeof drawDish(false)!=='string');mergeFood();for(let i=0;i<20&&S.jade>=(slots()>squad()?100:200);i++){if(openCrate(false)==='plein')break;mergeAll()}while(S.amber>=100)drawPet('amber');for(let r=0;r<PETS.length-1;r++)while(mergePet(r)!==null);S.petEq=[null,null,null];fixPets();WEEKLY.forEach((_,i)=>claimWeek(i));DAILY.forEach((_,i)=>claimDay(i));claimGift();for(let i=0;i<30;i++){claimPass(i,0);claimPass(i,1)}${process.env.PREMIUM?'S.pass.pay=true;':''}for(let i=0;i<squad();i++)if(S.star[i]<STARS.length&&S.seal>=STARS[S.star[i]][0])upStar(i);
  for(const s of SKINS)if(!S.skins.includes(s.id)){if(!buySkin(s.id,'jade'))buySkin(s.id,'seal');break}
  if(G.mode==='stage'&&S.max>=2&&t-(S._ar??-99)>180)startArena();else if(G.mode==='stage'&&S.arena>1&&S.arenaN<RULES.arenaDay)startArena(S.arena-1);else if(G.mode==='stage'&&S.max>=4&&S.mineN<RULES.mineDay&&t/60>20+S.mineN*200)startMine();else if(G.mode==='stage'&&S.max>=7&&S.huntN<RULES.huntDay)startHunt();else if(G.mode==='stage'&&S.max>=9&&S.raidN<RULES.raidDay)startRaid();
  if(S.farm&&t-(S._f||0)>45){S._f=t;challengeBoss()}
  if(G.mode==='stage'&&S.s>=RULES.rebirthAt+4&&t-(S._adv||0)>300){log('renaissance +'+rebirth());S._adv=t;S._pk=0;startStage()}
  for(let i=0;i<99;i++){const k=['p','v','r'].sort((a,b)=>rbCost(a)-rbCost(b))[0];if(!buyRb(k))break}
}
function log(x){out.push((t/60).toFixed(1).padStart(6)+' min  '+stageName().padEnd(6)+' '+x+'  | jade '+S.jade+' sceaux '+S.seal+' skins '+S.skins.length+' perma x'+fmt(perma())+' or '+fmt(S.gold))}
let nx=0;
while(t<${mins}*60){t+=dt;tapAcc+=dt*${cps};while(tapAcc>1){tapAcc--;tap(G.cam+300,0)}
  step(dt);if(G.over){if(G.over.kind==='raid')log('raid '+(G.over.win?'gagné':'perdu')+' niv '+S.raid);else if(G.over.kind==='mine')S._m=(S._m||'')+' g'+G.over.n+'/+'+G.over.jade+'j/x'+(G.over.gold/(RULES.bossGold(S.s)*goldMult())).toFixed(1)+'boss';log(G.over.kind==='mine'?'mine '+G.over.n:G.over.kind==='hunt'?'chasse '+G.over.amber+' vague '+G.over.wave:'arène '+G.over.n+(G.over.win?' +'+G.over.jade:' ratée, reste '+G.over.left));if(G.over.kind==='arena'){G.over.win?S._tj=(S._tj||0)+G.over.jade:S._ar=t}G.over=null;startStage()}
  for(const e of G.events)if(e.t==='fail')fails++;G.events=[];
  if(t>=nx){nx+=2;manage()}
  if(S.s>(S._pk||-1)){S._pk=S.s;S._adv=t}
  if(S.max>lastStage){lastStage=S.max;if(S.max%5===0)log('monde '+(S.max/5+1)+' (échecs boss '+fails+')')}}
log('fin, bambous '+S.cut);${process.env.RESUME?"out.filter(l=>/monde|fin/.test(l)).map(l=>l.trim().replace(/ +/g,' ').split(' ')).map(l=>[+l[0],l[4]]).filter(l=>[2,4,9,15,20,25,30,35,40,50,60].includes(+l[1])).map(l=>'m'+l[1]+':'+l[0].toFixed(0)).join('  ')+' | fin '+stageName(S.max)+' renaissances '+S.rebirths+' arène '+S.arena+' jade arène '+S._tj+' passe '+passLv()+' mine'+S._m":"out.join('\\n')"}`;
const ctx=vm.createContext({console,Math,Date:Object.assign(function(...a){return a.length?new Date(...a):new Date()},{now:Date.now}),localStorage:{getItem:()=>null,setItem(){},removeItem(){}}});
console.log(vm.runInContext(code+run,ctx));
