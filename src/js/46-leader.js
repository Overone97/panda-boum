// Panda leader : chaque joueur partage un de ses pandas, et peut appeler celui d'un ami quelques minutes par jour.
// Un ami très avancé ne porte personne : la force de l'invité reste proche de celle du meilleur panda du joueur.
const GUEST={time:900,min:.6,max:1.1,friends:30};
const WKEY=/^(sarbacane|riz|baguettes|patate|jaderay|fusee|dragon|yin|yang)_(\d|1[01])$/;
const eqOf=i=>G.duel?duelF(i).w:i<4?S.eq[i]:G.guest?G.guest.w:null,wearOf=i=>G.duel?duelF(i).s:i<4?S.wear[i]:G.guest?G.guest.skin:'classique';
const guestLeft=()=>Math.max(0,GUEST.time-S.guestT);
const okLead=l=>!!l&&typeof l.w==='string'&&WKEY.test(l.w)&&!!SKIN[l.skin];
// Personnage du jeu, pour essayer sans ami. Il porte une arme du même palier que le joueur
const master=()=>({code:'maitre',name:'Maître Bo',lead:{skin:'kungfu',w:fams(bestTier())[1]+'_'+bestTier()}});
const leadSlot=()=>S.eq[S.lead]?S.lead:Math.max(0,S.eq.findIndex(Boolean));
function callGuest(f){
  if(!guestLeft()||!okLead(f.lead))return false;
  S.guest={code:f.code,name:f.name,skin:f.lead.skin,w:f.lead.w};joinGuest();return true;
}
function joinGuest(){
  G.pandas=G.pandas.filter(p=>p.i<4);G.guest=S.guest&&guestLeft()>0&&okLead(S.guest)?S.guest:null;
  if(G.guest)G.pandas.push({i:4,cd:.5,kick:0,stun:0,born:G.time});
}
function dropGuest(){S.guest=null;joinGuest()}
function guestStep(dt){S.guestT+=dt;if(!guestLeft()){dropGuest();emit('guestEnd',{})}}
function guestMult(){
  const own=Math.max(...S.eq.map((k,i)=>k?weaponPower(k,i):0)),raw=weaponPower(G.guest.w,-1);
  return clamp(raw,own*GUEST.min,own*GUEST.max)/raw;
}
