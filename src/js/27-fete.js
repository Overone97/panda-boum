// Fêtes de saison : tout ce qui fait avancer le passe donne aussi des points de fête. Récompenses fixes, sans hasard ni achat.
// La décoration de la fête se trouve aussi dans les coffres et avec des éclats : un joueur absent ne la perd jamais.
const FETES=[
 {id:'neige',n:'Fête de la neige',from:[12,20],to:[1,10],s:'flocon',c:['#a8e6ff','#ffffff'],bg:['#4a7fc4','#20325f'],deco:'blizzard',pt:'flocons'},
 {id:'fleurs',n:'Fête des cerisiers',from:[3,20],to:[4,10],s:'petale',c:['#ffb3d1','#ffe0ee'],bg:['#e58ab4','#7a3566'],deco:'hanami',pt:'pétales'},
 {id:'soleil',n:'Fête du soleil',from:[7,1],to:[7,21],s:'etoile',c:['#ffd23f','#fff3b0'],bg:['#f59a3c','#a23a3a'],deco:'plein',pt:'étoiles'},
 {id:'moisson',n:'Fête de la moisson',from:[9,20],to:[10,10],s:'feuille',c:['#ff9a3a','#ffd27a'],bg:['#b8632a','#5a2436'],deco:'moisson',pt:'feuilles'}];
const FSTEP=60,FPRIZE=[['jade',30],['shard',20],['box',1],['amber',60],['jade',50],['shard',40],['box',1],['seal',20],['jade',80],['deco',1]];
const mdOf=d=>(d.getMonth()+1)*100+d.getDate();
function feteNow(){const m=mdOf(new Date());return FETES.find(f=>{const a=f.from[0]*100+f.from[1],b=f.to[0]*100+f.to[1];return a<=b?m>=a&&m<=b:m>=a||m<=b})||null}
function feteLeft(f){const d=new Date(),e=new Date(d.getFullYear(),f.to[0]-1,f.to[1]+1);if(e<=d)e.setFullYear(e.getFullYear()+1);return Math.ceil((e-d)/864e5)}
// Une fête à cheval sur deux années garde la clé de son début
const feteKey=f=>{const d=new Date();return f.id+(d.getFullYear()-(f.from[0]>f.to[0]&&d.getMonth()+1<=f.to[0]?1:0))};
function giveFete(i,f){
  let [k,v]=FPRIZE[i];if(k==='deco'&&S.deco.includes(f.deco)){k='shard';v=RARE[2][4]}
  if(k==='box')giveBox(v);else if(k==='deco'){S.deco.push(f.deco);S.decoOn[DEC[f.deco].k]=f.deco}else S[k]+=v;return [k,v];
}
// À la fin, ce qui était gagné mais pas pris est donné
function newFete(){
  const f=feteNow(),k=f?feteKey(f):'';if(S.fete.k===k)return;
  const old=FETES.find(x=>S.fete.k.startsWith(x.id));if(old)FPRIZE.forEach((_,i)=>{if(feteCan(i))giveFete(i,old)});
  S.fete={k,p:0,g:[]};
}
const fetePts=()=>Math.floor(S.fete.p/10),feteCan=i=>!!S.fete.k&&fetePts()>=(i+1)*FSTEP&&!S.fete.g.includes(i);
const feteXp=n=>{if(S.fete.k)S.fete.p=Math.min(FPRIZE.length*FSTEP*10,S.fete.p+n)};
function claimFete(i){const f=feteNow();if(!f||!feteCan(i))return null;S.fete.g.push(i);return giveFete(i,f)}
