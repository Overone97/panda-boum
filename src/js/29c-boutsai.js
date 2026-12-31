// Boutique de saison : six skins par saison, de la force des tout premiers skins du jeu, payés avec le jade gagné dans la saison. Jamais de tirage, jamais d'argent.
// S.sks : dans la saison, ceux qu'on a achetés ; dans la partie normale, ceux qu'on a gardés. Jamais dans S.skins, qui reste vide en saison (saiPure et le serveur s'en servent).
// S.skq (partie normale) : ce qui a été acheté, saison par saison, pour choisir à la fin même depuis un autre appareil. S.skc : saisons où il reste à choisir. S.sab : ce que la saison a rapporté
const GARDE=3,SKSAI={'2027-01':[['allumette','Allumette',.1,40],['piment','Piment',.2,80],['pompier','Pompier',.3,130],['forgeron','Forgeron',.4,190],['dompteur','Dompteur de feu',.5,260],['oeuf','Petit phénix',.6,350]]};
for(const k in SKSAI)for(const [id,n,b,p] of SKSAI[k])SKIN[id]={id,n,t:1,b,jade:p,seal:0,saison:1,sk:k};
const saiSkins=k=>SKSAI[k]||SKSAI['2027-01'],aSks=id=>(S.sks||[]).includes(id),sksBonus=()=>(S.sks||[]).reduce((a,k)=>a+(SKIN[k]?SKIN[k].b:0),0);
const peutSks=id=>!!S.sk&&!aSks(id)&&S.jade>=SKIN[id].jade;
function prendSks(id){
  if(!peutSks(id))return false;S.jade-=SKIN[id].jade;noteJade('skin');(S.sks||(S.sks=[])).push(id);const k=S.sk;
  if(SAI.on)avecMain(()=>{const q=S.skq||(S.skq={}),l=q[k]||(q[k]=[]);if(!l.includes(id))l.push(id)});return true;
}
// Fin de saison : les plus forts sont proposés d'abord, le joueur décide. Appelé avec la partie normale
const sksChoix=k=>[...((S.skq||{})[k]||[])].filter(x=>SKIN[x]).sort((a,b)=>SKIN[b].b-SKIN[a].b);
function garderSks(k,l){const d=sksChoix(k);l=l.filter(x=>d.includes(x)).slice(0,GARDE);S.sks=[...new Set([...(S.sks||[]),...l])];S.skc=(S.skc||[]).filter(x=>x!==k);delete S.skq[k];return l}
const wearSai=(w,l)=>[0,1,2,3].map(i=>(l||[]).includes((w||[])[i])?w[i]:'classique');
