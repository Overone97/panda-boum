// Joue des parties sans affichage pour régler la difficulté.
// Usage : node tools/balance.mjs [minutes] [clics par seconde]
import fs from 'fs';import vm from 'vm';import path from 'path';import {fileURLToPath} from 'url';
const dir=path.join(path.dirname(fileURLToPath(import.meta.url)),'../src/js');
const mins=+process.argv[2]||120,cps=+(process.argv[3]??3);
let code=fs.readdirSync(dir).filter(f=>f<'50').sort().map(f=>f.slice(0,-3)).map(f=>fs.readFileSync(`${dir}/${f}.js`,'utf8')).join('\n');
for(const m of (process.env.SET||'').split(';').filter(Boolean)){const [a,b]=m.split('=>>');code=code.replaceAll(a,b)}
const run=`
const CONS=${process.env.CONSEIL==="ren"?0:process.env.CONSEIL?1:0},CREN=${process.env.CONSEIL==="ren"||process.env.CONSEIL==="1"?1:0};const process_ren=${+process.env.REN||0},process_sans=${process.env.SANS?1:0};loadState();syncSquad();startStage();const out=[];let t=0,clock0=Date.now(),tapAcc=0,fails=0,lastStage=-1;const seen={};
let gap=0;Date.now=()=>clock0+(t+gap)*1000;
// EPARGNE=1 : il met son jade de côté pour le prochain skin.
// REN=1 : utilise le Super Renaître du jour, REN=2 : aussi l'Ultra.
// CONSEIL=1 : suit les conseils de Pousse (45-moment.js) pour la mine, le raid et la renaissance, au lieu de tout faire dès que possible.
// SEMAINE=1 : un joueur normal. 2 h d'affilée, 1 h le soir, puis 3 fois 20 minutes par jour. Compte tout le jade gagné
const WK=${process.env.SEMAINE?1:0},marks={120:'2 heures',180:'1 jour',540:'1 semaine'};let earned=0,amb=0,sea=0,next=120,ns=0;
if(WK){clock0=new Date(2026,0,5,9).getTime();newDay();for(const [k,f] of [['jade',v=>earned+=v],['amber',v=>amb+=v],['seal',v=>sea+=v]]){let val=S[k];Object.defineProperty(S,k,{get:()=>val,set(v){if(v>val)f(v-val);val=v}})}}
function week(){
  const m=Math.round(t/60);if(m<next)return;
  if(marks[m])console.log(marks[m].padEnd(10),'jade gagné',Math.round(earned),'| éveils',(S.ev||[]).join('.'),'| ambre',amb,'| sceaux',sea,'| raid',S.raid,'| étage',S.pagMax.join('/'),'| étoiles',S.star.join(''),'| force permanente x'+fmt(perma()),'| bambou',fmt(S.gold),'| étape',stageName(S.max),'| arène',S.arena,'| vague',S.hunt,'| skins',S.skins.length+'/21','| meilleure arme palier',Math.max(...Object.keys(S.inv).filter(k=>S.inv[k]>0).map(k=>wpn(k).r+1)),'| passe',passLv());
  S.last=Date.now();ns++;gap+=m===120?8*3600:m===180?12*3600:ns%3===2?14*3600:5*3600-1200;next=m===120?180:m+20;newDay();const o=offlineGain();if(o)S.gold+=o.gold}
const dt=1/20;
// Le robot fusionne tout ce qu'il peut, comme un joueur appliqué
function mergeAll(){for(let r=0;r<RAR.length-1;r++){for(const t in WTYPES)while(canMerge(t+'_'+r))merge(t+'_'+r);for(;;){const l=Object.keys(WTYPES).map(t=>t+'_'+r).filter(k=>!isYY(k)&&freeCount(k,-1)>0);if(l.length<2)break;merge(l[0],l[1])}}S.eq=[null,null,null,null];fixEquip()}
function mergeFood(){for(let i=0;i<S.fish.length;i++)for(let j=i+1;j<S.fish.length;j++)if(mergeDish(i,j)!==null){i=-1;break}}
function manage(){
  for(let i=0;i<40;i++){const k=['p','v','r'].sort((a,b)=>upCost(a)-upCost(b))[0];if(!buyUp(k,1))break}
  if(crateReady())openCrate(true);mergeAll();while(S.fish.length<PANS&&typeof drawDish(false)!=='string');mergeFood();const nxs=SKINS.find(s=>!S.skins.includes(s.id)),keep=nxs&&nxs.t>2?nxs.seal:0,hold=nxs&&S.seal>=nxs.seal&&S.max>=(${process.env.EPARGNE?20:60})&&(nxs.t>2||${process.env.EPARGNE?1:0})?nxs.jade:0;
  for(let i=0;i<20&&S.jade>=(slots()>squad()?100:200)+hold;i++){if(${process.env.FAM==='tour'?1:0})S.fam=fams(0)[(S._fi=(S._fi||0)+1)%5];if(openCrate(false)==='plein')break;mergeAll()}while(S.amber>=100)drawPet('amber');for(let r=0;r<PETS.length-1;r++)while(mergePet(r)!==null);S.petEq=[null,null,null];fixPets();WEEKLY.forEach((_,i)=>claimWeek(i));DAILY.forEach((_,i)=>claimDay(i));claimGift();for(const y of YYS)while(upYY(y));for(let i=0;i<30;i++){claimPass(i,0);claimPass(i,1)}${process.env.PREMIUM?'S.pass.pay=true;':''}for(let i=0;i<squad();i++)if(S.star[i]<STARS.length&&S.seal>=STARS[S.star[i]][0]+keep)upStar(i);
  for(const s of SKINS)if(!S.skins.includes(s.id)){buySkin(s.id);break}
  if(G.mode==='stage'&&S.max>=2&&t-(S._ar??-99)>180)startArena();else if(G.mode==='stage'&&S.arena>1&&S.arenaN<RULES.arenaDay)startArena(S.arena-1);else if(G.mode==='stage'&&S.max>=4&&S.mineN<RULES.mineDay&&(CONS?bonMoment(RULES.mineDay-S.mineN,RULES.mineDay):WK?1:t/60>20+S.mineN*200))startMine();else if(G.mode==='stage'&&S.max>=7&&t-(S._h??-9999)>900){S._h=t;startHunt()}else if(G.mode==='stage'&&S.max>=PAG.from&&pagDone(0)<100&&t-(S._p??-9999)>900&&!${process.env.SANSPAG?1:0}){S._p=t;startPagode(0)}else if(G.mode==='stage'&&S.max>=EV.from&&t-(S._e??-9999)>900){S._e=t;const c=WORLDS.map((_,i)=>i).filter(i=>evOpen(i)&&evLv(i)<EV.top).sort((a,b)=>EV.hp(a,evLv(a)+1)-EV.hp(b,evLv(b)+1))[0];if(c!==undefined)startEveil(c)}else if(G.mode==='stage'&&S.max>=9&&S.raidN<RULES.raidDay&&(!CONS||bonMoment(RULES.raidDay-S.raidN,RULES.raidDay)))startRaid();
  if(isBoss()&&G.mode==='stage'&&!process_sans)callAlly();
  if(S.farm&&t-(S._f||0)>45){S._f=t;challengeBoss()}
  moment();
  if(G.mode==='stage'&&S.s>=RULES.rebirthAt+4&&(CREN?bonRenaitre():t-(S._adv||0)>300)){log('renaissance +'+rebirth(process_ren>1&&S.ultra?2:process_ren&&superPret()?1:0));S._adv=t;S._pk=0;startStage()}
  for(let i=0;i<99;i++){const k=['p','v','r'].sort((a,b)=>rbCost(a)-rbCost(b))[0];if(!buyRb(k))break}
}
function log(x){out.push((t/60).toFixed(1).padStart(6)+' min  '+stageName().padEnd(6)+' '+x+'  | jade '+S.jade+' sceaux '+S.seal+' skins '+S.skins.length+' perma x'+fmt(perma())+' or '+fmt(S.gold))}
let nx=0;
while(t<${mins}*60){t+=dt;tapAcc+=dt*${cps};while(tapAcc>1){tapAcc--;tap(G.cam+300,0)}
  step(dt);if(G.over){if(G.over.kind==='raid')log('raid '+(G.over.win?'gagné':'perdu')+' niv '+S.raid);else if(G.over.kind==='mine')S._m=(S._m||'')+' g'+G.over.n+'/+'+G.over.jade+'j/x'+(G.over.gold/(RULES.bossGold(S.s)*goldMult())).toFixed(1)+'boss';log(G.over.kind==='pagode'?'pagode '+G.over.lvl:G.over.kind==='mine'?'mine '+G.over.n:G.over.kind==='hunt'?'chasse '+G.over.amber+' vague '+G.over.wave:'arène '+G.over.n+(G.over.win?' +'+G.over.jade:' ratée, reste '+G.over.left));if(G.over.kind==='arena'){G.over.win?S._tj=(S._tj||0)+G.over.jade:S._ar=t}G.over=null;startStage()}
  for(const e of G.events)if(e.t==='fail')fails++;G.events=[];
  if(t>=nx){nx+=WK?15:2;manage()}if(WK)week();
  if(S.s>(S._pk||-1)){S._pk=S.s;S._adv=t}
  if(S.max>lastStage){lastStage=S.max;if(S.max%5===0)log('monde '+(S.max/5+1)+' (échecs boss '+fails+')')}}
log('fin, bambous '+S.cut);${process.env.RESUME?"out.filter(l=>/monde|fin/.test(l)).map(l=>l.trim().replace(/ +/g,' ').split(' ')).map(l=>[+l[0],l[4]]).filter(l=>[2,4,9,15,20,25,30,35,40,50,60].includes(+l[1])).map(l=>'m'+l[1]+':'+l[0].toFixed(0)).join('  ')+' | fin '+stageName(S.max)+' renaissances '+S.rebirths+' arène '+S.arena+' jade arène '+S._tj+' passe '+passLv()+' mine'+S._m+' vague '+S.hunt":"out.join('\\n')"}`;
const ctx=vm.createContext({console,Math,Date:Object.assign(function(...a){return a.length?new Date(...a):new Date(ctx.Date.now())},{now:Date.now}),localStorage:{getItem:()=>null,setItem(){},removeItem(){}}});
console.log(vm.runInContext(code+run,ctx));
