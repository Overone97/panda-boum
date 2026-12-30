// Passe de combat : 30 niveaux, une saison par mois. Récompenses fixes, visibles d'avance, sans tirage au hasard.
// La voie payante n'est PAS achetable (aucun paiement branché). Elle ne donne ni jade, ni sceaux, ni ambre, qui servent à des tirages :
// des décorations fixes, des armes, des plats et des compagnons, tous gagnables aussi en jouant.
const PASS={xp:500,day:100,arena:60,replay:30,raid:40,hunt:15,huntDay:40,mine:40};
const PASSF=[['jade',20],['arme','sarbacane_0'],['ambre',30],['jade',20],['arme','riz_1'],['sceau',5],['plat',1],['jade',25],['arme','patate_0'],['pet',1],
 ['jade',25],['arme','baguettes_0'],['ambre',40],['sceau',6],['arme','jaderay_1'],['jade',30],['plat',2],['arme','riz_0'],['ambre',50],['pet',2],
 ['jade',30],['arme','patate_1'],['sceau',8],['jade',35],['arme','baguettes_2'],['ambre',60],['plat',3],['jade',40],['sceau',12],['arme','jaderay_3']];
const PASSP=[['arme','patate_0'],['deco',0],['plat',1],['deco',1],['pet',1],['deco',2],['arme','riz_0'],['plat',1],['deco',3],['arme','jaderay_1'],
 ['deco',4],['plat',1],['pet',1],['deco',5],['arme','baguettes_1'],['deco',6],['plat',2],['deco',7],['arme','patate_2'],['pet',2],
 ['deco',8],['plat',2],['deco',9],['arme','riz_2'],['deco',10],['plat',3],['pet',3],['deco',11],['arme','patate_3'],['pet',4]];
const seasonKey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)};
const seasonLeft=()=>{const d=new Date(),e=new Date(d.getFullYear(),d.getMonth()+1,1);return Math.ceil((e-d)/864e5)};
const passLv=()=>Math.min(PASSF.length,Math.floor(S.pass.xp/PASS.xp));
const passXp=n=>{feteXp(n);S.pass.xp=Math.min(PASS.xp*PASSF.length,S.pass.xp+n)};
const passCan=(i,pay)=>i<passLv()&&!S.pass[pay?'p':'f'].includes(i)&&(!pay||S.pass.pay);
const passReady=()=>PASSF.some((_,i)=>passCan(i,0)||passCan(i,1));
function givePass([t,v],pay){
  if(t==='jade'){S.jade+=v;noteJade('passe')}else if(t==='deco')giveDeco(passDeco(v));else if(t==='ambre')S.amber+=v;else if(t==='sceau')S.seal+=v;
  else if(t==='arme')giveWeapon(v);else if(t==='pet'){S.pets[v]=(S.pets[v]||0)+1;S.petDisc[v]=1;fixPets()}else{S.fish.push(v);S.fishDisc[v]=1}
}
function claimPass(i,pay){
  if(!passCan(i,pay))return 'non';const g=(pay?PASSP:PASSF)[i];
  if(g[0]==='arme'&&bagFull())return 'sac';if(g[0]==='plat'&&S.fish.length>=PANS)return 'cuisine';
  givePass(g,pay);S.pass[pay?'p':'f'].push(i);return g;
}
// Nouvelle saison : ce qui était gagné mais pas encore pris est donné, rien n'est perdu
function newSeason(){
  const k=seasonKey();if(S.pass.k===k)return;
  if(S.pass.k)PASSF.forEach((g,i)=>{for(const pay of [0,1])if(passCan(i,pay)){const r=(pay?PASSP:PASSF)[i];if(r[0]!=='plat'||S.fish.length<PANS)givePass(r,pay)}});
  S.pass={k,xp:0,f:[],p:[],pay:false};
}
